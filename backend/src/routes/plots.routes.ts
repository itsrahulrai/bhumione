import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { invalidateCache } from '../config/redis';
import { authenticate } from '../middlewares/auth.middleware';
import { asyncHandler } from '../middlewares/error.middleware';
import { validate } from '../middlewares/validate.middleware';
import { enqueueCrmJob } from '../services/queue.service';

const router = Router();

const plotSchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  towerId: z.coerce.number().int().positive().optional(),
  floorId: z.coerce.number().int().positive().optional(),
  unitCategoryId: z.coerce.number().int().positive(),
  plotName: z.string().min(1),
  plotNumber: z.string().min(1),
  costPer: z.string().min(1),
  type: z.string().default('Residential'),
  seriesType: z.enum(['alphabetNumeric', 'numeric']).optional(),
  status: z
    .enum([
      'Available',
      'Hold',
      'Booked',
      'Blocked',
      'Agreement',
      'Posession',
      'Transferred',
      'Cancelled',
      'NotForSale',
      'OwnerFlat',
      'Registered',
    ])
    .default('Available'),
  customerStatus: z
    .enum([
      'Available',
      'Hold',
      'Booked',
      'Blocked',
      'Agreement',
      'Posession',
      'Transferred',
      'Cancelled',
      'NotForSale',
      'OwnerFlat',
      'Registered',
    ])
    .optional(),
});

/**
 * @openapi
 * /plots:
 *   get:
 *     tags: [Plots]
 *     summary: List all flats/plots with property, tower, floor, and unit category
 */
router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const propertyId = req.query.propertyId ? Number(req.query.propertyId) : undefined;
    const status = req.query.status as string | undefined;

    const plots = await prisma.plot.findMany({
      where: {
        ...(propertyId ? { propertyId } : {}),
        ...(status ? { status: status as never } : {}),
      },
      include: {
        property: { select: { id: true, projectName: true } },
        tower: { select: { id: true, towerName: true } },
        floor: { select: { id: true, floorNumber: true, floorName: true } },
        unitCategory: { select: { id: true, name: true, type: true, superArea: true, totalCost: true } },
      },
      orderBy: { id: 'desc' },
    });

    res.json({ success: true, data: plots });
  })
);

router.post(
  '/',
  authenticate,
  validate(plotSchema),
  asyncHandler(async (req, res) => {
    const plot = await prisma.plot.create({
      data: {
        ...req.body,
        customerStatus: req.body.status,
      },
    });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: plot });
  })
);

router.patch(
  '/:id/status',
  authenticate,
  validate(
    z.object({
      status: z.enum([
        'Available',
        'Hold',
        'Booked',
        'Blocked',
        'Agreement',
        'Posession',
        'Transferred',
        'Cancelled',
        'NotForSale',
        'OwnerFlat',
        'Registered',
      ]),
    })
  ),
  asyncHandler(async (req, res) => {
    const plot = await prisma.plot.update({
      where: { id: Number(req.params.id) },
      data: { status: req.body.status, customerStatus: req.body.status },
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: plot });
  })
);

router.post(
  '/bulk-generate',
  authenticate,
  validate(
    z.object({
      propertyId: z.coerce.number().int().positive(),
      towerId: z.coerce.number().int().positive(),
      floorId: z.coerce.number().int().positive(),
      floorNumber: z.coerce.number().int(),
      unitCategoryId: z.coerce.number().int().positive(),
      count: z.coerce.number().int().min(1).max(50),
      seriesType: z.enum(['alphabetNumeric', 'numeric']),
      costPer: z.string().default('5000'),
    })
  ),
  asyncHandler(async (req, res) => {
    const { propertyId, towerId, floorId, floorNumber, unitCategoryId, count, seriesType, costPer } = req.body;
    const prefix = floorNumber <= 0 ? `B-${Math.abs(floorNumber)}` : `${floorNumber}`;

    const items = Array.from({ length: count }, (_, idx) => {
      const suffix =
        seriesType === 'alphabetNumeric'
          ? String.fromCharCode(65 + idx)
          : String(idx + 1).padStart(2, '0');
      const plotNumber = `${prefix}${suffix}`;
      return {
        propertyId,
        towerId,
        floorId,
        unitCategoryId,
        plotName: `Flat ${plotNumber}`,
        plotNumber,
        costPer,
        type: 'Residential',
        seriesType,
        status: 'Available' as const,
        customerStatus: 'Available' as const,
      };
    });

    const created = await prisma.plot.createMany({ data: items });
    await enqueueCrmJob({ type: 'bulk_flats_generate', data: { propertyId, count: created.count } });
    await invalidateCache('bhumione:*');

    res.status(201).json({ success: true, data: { inserted: created.count } });
  })
);

router.put(
  '/:id',
  authenticate,
  validate(plotSchema.partial()),
  asyncHandler(async (req, res) => {
    const plot = await prisma.plot.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: plot });
  })
);

router.post(
  '/bulk-multi',
  authenticate,
  validate(
    z.object({
      propertyId: z.coerce.number().int().positive(),
      towerId: z.coerce.number().int().positive(),
      unitCategoryId: z.coerce.number().int().positive(),
      floors: z.array(
        z.object({
          floorId: z.coerce.number().int().positive(),
          floorNumber: z.coerce.number().int(),
        })
      ).min(1),
      countPerFloor: z.coerce.number().int().min(1).max(50).default(4),
      seriesType: z.enum(['alphabetNumeric', 'numeric']),
      costPer: z.string().default('4800'),
      type: z.string().default('Residential'),
    })
  ),
  asyncHandler(async (req, res) => {
    const { propertyId, towerId, unitCategoryId, floors, countPerFloor, seriesType, costPer, type } = req.body;

    const items = floors.flatMap((fl: { floorId: number; floorNumber: number }) => {
      const prefix = fl.floorNumber <= 0 ? `B${Math.abs(fl.floorNumber)}` : `${fl.floorNumber}`;
      return Array.from({ length: countPerFloor }, (_, idx) => {
        const suffix =
          seriesType === 'alphabetNumeric'
            ? String.fromCharCode(65 + idx)
            : String(idx + 1).padStart(2, '0');
        const plotNumber = `${prefix}${suffix}`;
        return {
          propertyId,
          towerId,
          floorId: fl.floorId,
          unitCategoryId,
          plotName: `Flat ${plotNumber}`,
          plotNumber,
          costPer,
          type,
          seriesType,
          status: 'Available' as const,
          customerStatus: 'Available' as const,
        };
      });
    });

    const created = await prisma.plot.createMany({ data: items });
    await enqueueCrmJob({ type: 'bulk_flats_generate', data: { propertyId, count: created.count } });
    await invalidateCache('bhumione:*');

    res.status(201).json({ success: true, data: { inserted: created.count } });
  })
);

router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.plot.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Plot deleted' });
  })
);

export default router;
