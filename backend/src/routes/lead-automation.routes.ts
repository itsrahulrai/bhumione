import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { asyncHandler } from '../middlewares/error.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  bulkAssignLeads,
  distributePendingLeads,
  getAutomationSettings,
  getExecutivePerformance,
  recalculateAllPriorities,
  reassignInactiveExecutiveLeads,
  saveAutomationSettings,
  scanFollowUpsAndEscalate,
} from '../services/lead-automation.service';

const router = Router();

const settingsSchema = z.object({
  assignmentMode: z.enum(['auto', 'manual', 'hybrid']).optional(),
  distributionStrategy: z.enum(['workload_performance', 'lowest_workload', 'round_robin']).optional(),
  hybridStartTime: z.string().min(4).max(5).optional(),
  hybridEndTime: z.string().min(4).max(5).optional(),
  maxLeadsPerExecutive: z.coerce.number().int().min(1).max(500).optional(),
  followUpAlertEnabled: z.boolean().optional(),
  reminderBeforeMinutes: z.coerce.number().int().min(5).max(1440).optional(),
  missedAlertAfterMinutes: z.coerce.number().int().min(5).max(1440).optional(),
  escalateToManager: z.boolean().optional(),
  autoReassignInactive: z.boolean().optional(),
  autoPriorityEnabled: z.boolean().optional(),
  executiveConfigs: z
    .array(
      z.object({
        userId: z.coerce.number().int().positive(),
        available: z.boolean(),
        maxCap: z.coerce.number().int().min(1).max(500),
        managerId: z.coerce.number().int().positive().nullable().optional(),
        projectIds: z.array(z.coerce.number().int().positive()),
      })
    )
    .optional(),
});

router.get(
  '/settings',
  authenticate,
  asyncHandler(async (_req, res) => {
    const data = await getAutomationSettings();
    res.json({ success: true, data });
  })
);

router.put(
  '/settings',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  validate(settingsSchema),
  asyncHandler(async (req, res) => {
    const data = await saveAutomationSettings(req.body);
    res.json({ success: true, data });
  })
);

router.get(
  '/performance',
  authenticate,
  asyncHandler(async (req, res) => {
    const all = await getExecutivePerformance();
    if (req.user?.role === 'crmuser') {
      res.json({ success: true, data: all.filter((e) => e.id === req.user?.id) });
      return;
    }
    res.json({ success: true, data: all });
  })
);

router.get(
  '/notifications',
  authenticate,
  asyncHandler(async (req, res) => {
    const isAdmin = req.user && ['superadmin', 'admin', 'salescrm'].includes(req.user.role);
    const items = await prisma.leadNotification.findMany({
      where: isAdmin ? undefined : { userId: req.user?.id },
      orderBy: { createdAt: 'desc' },
      take: 40,
    });
    res.json({ success: true, data: items });
  })
);

router.patch(
  '/notifications/:id/read',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const updated = await prisma.leadNotification.update({
      where: { id },
      data: { isRead: true },
    });
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/distribute',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  validate(
    z.object({
      enquiryIds: z.array(z.coerce.number().int().positive()).optional(),
    })
  ),
  asyncHandler(async (req, res) => {
    const result = await distributePendingLeads(req.body.enquiryIds, req.user?.id);
    res.json({ success: true, data: result });
  })
);

router.post(
  '/bulk-assign',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  validate(
    z.object({
      enquiryIds: z.array(z.coerce.number().int().positive()).min(1),
      assignId: z.coerce.number().int().positive(),
      mode: z.enum(['manual', 'transfer', 'auto']).default('manual'),
    })
  ),
  asyncHandler(async (req, res) => {
    const results = await bulkAssignLeads(
      req.body.enquiryIds,
      req.body.assignId,
      req.body.mode,
      req.user?.id
    );
    res.json({ success: true, data: { updated: results.length } });
  })
);

router.post(
  '/reassign-inactive',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  asyncHandler(async (req, res) => {
    const result = await reassignInactiveExecutiveLeads(req.user?.id);
    res.json({ success: true, data: result });
  })
);

router.post(
  '/run-followup-scan',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  asyncHandler(async (_req, res) => {
    const result = await scanFollowUpsAndEscalate();
    res.json({ success: true, data: result });
  })
);

router.post(
  '/recalculate-priorities',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  asyncHandler(async (_req, res) => {
    const result = await recalculateAllPriorities();
    res.json({ success: true, data: result });
  })
);

router.get(
  '/activity-logs',
  authenticate,
  asyncHandler(async (_req, res) => {
    const logs = await prisma.enquiryHistory.findMany({
      orderBy: { createdAt: 'desc' },
      take: 40,
      include: {
        enquiry: { select: { id: true, firstName: true, lastName: true, mobile: true } },
      },
    });
    res.json({ success: true, data: logs });
  })
);

export default router;
