import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { getOrSetCache, invalidateCache } from '../config/redis';
import { authenticate } from '../middlewares/auth.middleware';
import { asyncHandler } from '../middlewares/error.middleware';
import { validate } from '../middlewares/validate.middleware';
import { uploadFile } from '../services/storage.service';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const createPropertySchema = z.object({
  projectName: z.string().min(2),
  totalTower: z.string().optional(),
  projectType: z.string().min(2),
  startDate: z.string(),
  endDate: z.string(),
  totalCost: z.coerce.number().positive(),
  totalArea: z.string(),
  openArea: z.string(),
  builtUpArea: z.string(),
  roadSize: z.string(),
  status: z.enum(['in_progress', 'completed', 'under_construction']).default('under_construction'),
  totalFlats: z.string(),
  reraNumber: z.string(),
  address: z.string(),
  stateId: z.coerce.number().int().positive(),
  cityId: z.coerce.number().int().positive(),
  locality: z.string(),
  projectAmenities: z.string().default(''),
  projectFeatures: z.string().default(''),
  image: z.string().default('/bhumi-one.png'),
});

/**
 * @openapi
 * /properties:
 *   get:
 *     tags: [Properties]
 *     summary: List all properties with towers and unit counts
 */
router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const search = (req.query.search as string) || '';
    const cacheKey = `bhumione:properties:list:${search}`;

    const properties = await getOrSetCache(cacheKey, 30, async () =>
      prisma.property.findMany({
        where: search
          ? {
              OR: [
                { projectName: { contains: search } },
                { locality: { contains: search } },
                { reraNumber: { contains: search } },
              ],
            }
          : undefined,
        include: {
          state: true,
          city: true,
          _count: { select: { towers: true, plots: true, enquiries: true } },
        },
        orderBy: { createdAt: 'desc' },
      })
    );

    res.json({ success: true, data: properties });
  })
);

router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const property = await prisma.property.findUniqueOrThrow({
      where: { id },
      include: {
        state: true,
        city: true,
        towers: { orderBy: { id: 'asc' } },
        unitCategories: {
          include: {
            tower: { select: { id: true, towerName: true } },
            _count: { select: { plots: true } },
          },
          orderBy: { id: 'asc' },
        },
        floors: {
          include: { tower: { select: { id: true, towerName: true } } },
          orderBy: { id: 'asc' },
        },
        plots: {
          include: {
            tower: { select: { id: true, towerName: true } },
            floor: { select: { id: true, floorNumber: true, floorName: true } },
            unitCategory: true,
          },
          orderBy: { id: 'asc' },
        },
        parkings: {
          include: { tower: { select: { id: true, towerName: true } } },
          orderBy: { id: 'asc' },
        },
        media: { orderBy: { id: 'desc' } },
        paymentPlans: { include: { stages: true } },
      },
    });
    res.json({ success: true, data: property });
  })
);

router.post(
  '/',
  authenticate,
  validate(createPropertySchema),
  asyncHandler(async (req, res) => {
    const slug =
      req.body.projectName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now().toString().slice(-4);

    const property = await prisma.property.create({
      data: { ...req.body, slug },
    });

    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: property });
  })
);

router.put(
  '/:id',
  authenticate,
  validate(createPropertySchema.partial()),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const property = await prisma.property.update({
      where: { id },
      data: req.body,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: property });
  })
);

router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.property.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Property deleted' });
  })
);

router.post(
  '/upload',
  authenticate,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'File is required' });
      return;
    }
    const result = await uploadFile(req.file, 'properties');
    res.status(201).json({ success: true, data: result });
  })
);

export default router;
