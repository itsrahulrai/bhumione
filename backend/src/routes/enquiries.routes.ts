import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { invalidateCache } from '../config/redis';
import { authenticate } from '../middlewares/auth.middleware';
import { asyncHandler } from '../middlewares/error.middleware';
import { validate } from '../middlewares/validate.middleware';
import { enqueueCrmJob } from '../services/queue.service';
import {
  assignLeadWithLog,
  evaluateLeadPriority,
  getAutomationSettings,
  pickSmartExecutive,
  shouldAutoAssignNow,
} from '../services/lead-automation.service';
import { getEffectiveUserRolePermission } from '../services/role-permissions.service';

const router = Router();

const enquirySchema = z.object({
  assignId: z.coerce.number().int().positive(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  profession: z.string().optional(),
  mobile: z.string().min(8),
  phone: z.string().optional(),
  age: z.coerce.number().int().optional(),
  street: z.string(),
  town: z.string(),
  stateId: z.coerce.number().int().positive(),
  cityId: z.coerce.number().int().positive(),
  pincode: z.string().optional(),
  sourceOfInquiry: z.string(),
  status: z.enum(['hot', 'warm', 'cold']).default('warm'),
  lead: z.enum(['accepted', 'rejected', 'pending']).default('pending'),
  salesStatus: z.enum(['booked', 'visited', 'pending']).default('pending'),
  inquiryDate: z.string(),
  inquiryTime: z.string().optional(),
  propertyId: z.coerce.number().int().positive(),
  towerId: z.coerce.number().int().positive(),
  floorId: z.string(),
  flatId: z.coerce.number().int().positive(),
  budget: z.string(),
  remarks: z.string().optional(),
});

const historyEntrySchema = z.object({
  actionType: z.enum(['call', 'site_visit', 'follow_up', 'whatsapp', 'email', 'note']),
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  nextFollowUp: z.string().optional().nullable(),
  status: z.enum(['hot', 'warm', 'cold']).optional(),
  salesStatus: z.enum(['booked', 'visited', 'pending']).optional(),
});

async function getActorName(userId?: number): Promise<string> {
  if (!userId) return 'Admin';
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { firstName: true, lastName: true },
  });
  return user ? `${user.firstName} ${user.lastName}`.trim() : 'Admin';
}

/**
 * @openapi
 * /enquiries:
 *   get:
 *     tags: [Enquiries]
 *     summary: List all CRM enquiries and leads
 */
router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const status = req.query.status as string | undefined;
    const rolePerms = await getEffectiveUserRolePermission(req.user?.id, req.user?.role);
    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (rolePerms.dataScope === 'own' && req.user?.id) {
      where.assignId = req.user.id;
    }

    const enquiries = await prisma.enquiry.findMany({
      where: Object.keys(where).length > 0 ? (where as never) : undefined,
      include: {
        property: { select: { id: true, projectName: true } },
        tower: { select: { id: true, towerName: true } },
        flat: { select: { id: true, plotName: true, plotNumber: true } },
        city: true,
        state: true,
        assignee: { select: { id: true, firstName: true, lastName: true } },
        _count: { select: { histories: true } },
        histories: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            actionType: true,
            title: true,
            nextFollowUp: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: enquiries });
  })
);

router.get(
  '/:id/history',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const [enquiry, histories] = await Promise.all([
      prisma.enquiry.findUnique({
        where: { id },
        include: {
          property: { select: { id: true, projectName: true } },
          tower: { select: { id: true, towerName: true } },
          flat: { select: { id: true, plotName: true, plotNumber: true } },
          city: true,
          state: true,
          assignee: { select: { id: true, firstName: true, lastName: true } },
        },
      }),
      prisma.enquiryHistory.findMany({
        where: { enquiryId: id },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    if (!enquiry) {
      res.status(404).json({ success: false, message: 'Enquiry not found' });
      return;
    }

    res.json({ success: true, data: { enquiry, histories } });
  })
);

async function convertEnquiryToCustomer(
  enquiryId: number,
  actorUserId?: number,
  extra?: { panno?: string; dob?: string; pincode?: string; address?: string }
) {
  const enquiry = await prisma.enquiry.findUnique({
    where: { id: enquiryId },
    include: {
      property: { select: { projectName: true } },
      flat: { select: { id: true, plotName: true } },
      city: true,
      state: true,
    },
  });
  if (!enquiry) return null;

  const fullName = `${enquiry.firstName} ${enquiry.lastName}`.trim();
  const existingCustomer = await prisma.customerInformation.findFirst({
    where: {
      OR: [
        { mobile: enquiry.mobile },
        { email: enquiry.email },
        { plotNumber: enquiry.flatId },
      ],
    },
  });

  if (existingCustomer) {
    return { customer: existingCustomer, enquiry, alreadyExisted: true };
  }

  const address =
    extra?.address?.trim() ||
    [enquiry.street, enquiry.town].filter(Boolean).join(', ') ||
    enquiry.city?.city ||
    '';

  const customer = await prisma.customerInformation.create({
    data: {
      userId: enquiry.assignId || actorUserId || 1,
      plotNumber: enquiry.flatId,
      name: fullName,
      mobile: enquiry.mobile,
      email: enquiry.email,
      address,
      state: enquiry.state?.name || '',
      city: enquiry.city?.city || '',
      pincode: extra?.pincode || '',
      dob: extra?.dob || '',
      agentname: enquiry.sourceOfInquiry || 'Direct',
      panno: extra?.panno || '',
    },
  });

  await prisma.plot
    .update({
      where: { id: enquiry.flatId },
      data: { status: 'Booked', customerStatus: 'Booked' },
    })
    .catch(() => null);

  const actorName = await getActorName(actorUserId);
  const needsUpdate = enquiry.salesStatus !== 'booked' || enquiry.lead !== 'accepted';
  if (needsUpdate) {
    await prisma.enquiry.update({
      where: { id: enquiryId },
      data: { salesStatus: 'booked', lead: 'accepted' },
    });
  }

  await prisma.enquiryHistory.create({
    data: {
      enquiryId,
      userId: actorUserId ?? null,
      actorName,
      actionType: 'stage_change',
      title: 'Converted to Customer',
      description: `Customer profile #${customer.id} created for ${enquiry.property?.projectName || 'Project'} (${enquiry.flat?.plotName || `Unit #${enquiry.flatId}`}).`,
      oldValue: enquiry.salesStatus,
      newValue: 'booked',
    },
  });

  return { customer, enquiry, alreadyExisted: false };
}

router.post(
  '/:id/convert',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const result = await convertEnquiryToCustomer(id, req.user?.id, req.body);
    if (!result) {
      res.status(404).json({ success: false, message: 'Enquiry not found' });
      return;
    }
    await invalidateCache('bhumione:*');
    res.status(result.alreadyExisted ? 200 : 201).json({
      success: true,
      data: result.customer,
      alreadyExisted: result.alreadyExisted,
    });
  })
);

router.post(
  '/:id/history',
  authenticate,
  validate(historyEntrySchema),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await prisma.enquiry.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Enquiry not found' });
      return;
    }

    const actorName = await getActorName(req.user?.id);
    const { actionType, title, description, nextFollowUp, status, salesStatus } = req.body;

    const entry = await prisma.enquiryHistory.create({
      data: {
        enquiryId: id,
        userId: req.user?.id ?? null,
        actorName,
        actionType,
        title,
        description: description || null,
        nextFollowUp: nextFollowUp ? new Date(nextFollowUp) : null,
      },
    });

    const updates: Record<string, unknown> = {};
    if (status && status !== existing.status) {
      updates.status = status;
      await prisma.enquiryHistory.create({
        data: {
          enquiryId: id,
          userId: req.user?.id ?? null,
          actorName,
          actionType: 'status_change',
          title: 'Lead Temperature Updated',
          oldValue: existing.status,
          newValue: status,
        },
      });
    }
    if (salesStatus && salesStatus !== existing.salesStatus) {
      updates.salesStatus = salesStatus;
      await prisma.enquiryHistory.create({
        data: {
          enquiryId: id,
          userId: req.user?.id ?? null,
          actorName,
          actionType: 'stage_change',
          title: 'Sales Stage Updated',
          oldValue: existing.salesStatus,
          newValue: salesStatus,
        },
      });
    }

    if (Object.keys(updates).length > 0) {
      await prisma.enquiry.update({ where: { id }, data: updates });
      if (updates.salesStatus === 'booked') {
        await convertEnquiryToCustomer(id, req.user?.id).catch(() => null);
      }
      await invalidateCache('bhumione:*');
    }

    res.status(201).json({ success: true, data: entry });
  })
);

router.post(
  '/',
  authenticate,
  validate(enquirySchema),
  asyncHandler(async (req, res) => {
    const settings = await getAutomationSettings();
    let targetAssignId = Number(req.body.assignId);
    let wasAutoAssigned = false;

    if (shouldAutoAssignNow(settings)) {
      const smartExecId = await pickSmartExecutive(Number(req.body.propertyId));
      if (smartExecId) {
        targetAssignId = smartExecId;
        wasAutoAssigned = true;
      }
    }

    const enquiry = await prisma.enquiry.create({
      data: { ...req.body, assignId: targetAssignId },
    });
    const actorName = await getActorName(req.user?.id);
    await prisma.enquiryHistory.create({
      data: {
        enquiryId: enquiry.id,
        userId: req.user?.id ?? null,
        actorName,
        actionType: 'created',
        title: wasAutoAssigned ? 'Lead Created & Smart Auto-Assigned' : 'Lead Created',
        description: `Source: ${enquiry.sourceOfInquiry} | Budget: ₹${Number(enquiry.budget || 0).toLocaleString('en-IN')}${enquiry.remarks ? ` | Note: ${enquiry.remarks}` : ''}`,
        newValue: `${enquiry.status} / ${enquiry.salesStatus}`,
      },
    });
    if (settings.autoPriorityEnabled) {
      await evaluateLeadPriority(enquiry.id);
    }
    await enqueueCrmJob({
      type: 'enquiry_notification',
      data: { enquiryId: enquiry.id, email: enquiry.email, assignId: targetAssignId },
    });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: enquiry });
  })
);

router.patch(
  '/:id',
  authenticate,
  validate(enquirySchema.partial()),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const existing = await prisma.enquiry.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Enquiry not found' });
      return;
    }

    const enquiry = await prisma.enquiry.update({
      where: { id },
      data: req.body,
    });

    const actorName = await getActorName(req.user?.id);
    const logs: Array<{
      enquiryId: number;
      userId: number | null;
      actorName: string;
      actionType: string;
      title: string;
      oldValue?: string;
      newValue?: string;
      description?: string;
    }> = [];

    if (req.body.status && req.body.status !== existing.status) {
      logs.push({
        enquiryId: id,
        userId: req.user?.id ?? null,
        actorName,
        actionType: 'status_change',
        title: 'Lead Temperature Updated',
        oldValue: existing.status,
        newValue: req.body.status,
      });
    }
    if (req.body.salesStatus && req.body.salesStatus !== existing.salesStatus) {
      logs.push({
        enquiryId: id,
        userId: req.user?.id ?? null,
        actorName,
        actionType: 'stage_change',
        title: 'Sales Stage Updated',
        oldValue: existing.salesStatus,
        newValue: req.body.salesStatus,
      });
    }
    if (req.body.assignId && req.body.assignId !== existing.assignId) {
      logs.push({
        enquiryId: id,
        userId: req.user?.id ?? null,
        actorName,
        actionType: 'assigned',
        title: 'Executive Reassigned',
        oldValue: `User #${existing.assignId}`,
        newValue: `User #${req.body.assignId}`,
      });
    }
    if (req.body.remarks && req.body.remarks !== existing.remarks) {
      logs.push({
        enquiryId: id,
        userId: req.user?.id ?? null,
        actorName,
        actionType: 'note',
        title: 'Remarks Updated',
        description: req.body.remarks,
      });
    }

    if (logs.length > 0) {
      await prisma.enquiryHistory.createMany({ data: logs });
    }

    if (req.body.salesStatus === 'booked') {
      await convertEnquiryToCustomer(id, req.user?.id).catch(() => null);
    }

    await invalidateCache('bhumione:*');
    res.json({ success: true, data: enquiry });
  })
);

router.post(
  '/bulk',
  authenticate,
  validate(
    z.object({
      leads: z.array(enquirySchema).min(1).max(500),
    })
  ),
  asyncHandler(async (req, res) => {
    const created = await prisma.enquiry.createMany({ data: req.body.leads });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: { inserted: created.count } });
  })
);

router.patch(
  '/:id/assign',
  authenticate,
  validate(
    z.object({
      assignId: z.coerce.number().int().positive(),
      mode: z.enum(['manual', 'auto', 'transfer', 'reassignment']).default('manual'),
      reason: z.string().optional(),
    })
  ),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const updated = await assignLeadWithLog({
      enquiryId: id,
      assignId: Number(req.body.assignId),
      mode: req.body.mode,
      actorUserId: req.user?.id,
      reason: req.body.reason,
    });
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.enquiry.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Enquiry deleted' });
  })
);

export default router;
