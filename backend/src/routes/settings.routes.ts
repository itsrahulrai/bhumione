import { Router } from 'express';
import { prisma } from '../config/prisma';
import { getOrSetCache, invalidateCache } from '../config/redis';
import { authenticate } from '../middlewares/auth.middleware';
import { asyncHandler } from '../middlewares/error.middleware';

const router = Router();

router.get(
  '/masters',
  authenticate,
  asyncHandler(async (_req, res) => {
    const data = await getOrSetCache('bhumione:masters', 300, async () => {
      const [states, cities, users, towers, floors, unitCategories] = await Promise.all([
        prisma.state.findMany({ orderBy: { name: 'asc' } }),
        prisma.city.findMany({ include: { state: true }, orderBy: { city: 'asc' } }),
        prisma.user.findMany({
          select: { id: true, firstName: true, lastName: true, email: true, role: true, designation: true },
        }),
        prisma.tower.findMany({ include: { property: { select: { projectName: true } } } }),
        prisma.floor.findMany(),
        prisma.unitCategory.findMany(),
      ]);
      return { states, cities, users, towers, floors, unitCategories };
    });

    res.json({ success: true, data });
  })
);

router.get(
  '/application',
  authenticate,
  asyncHandler(async (_req, res) => {
    const [paymentPlans, builders, bankDetails, projectSettings, letterTerms, callReminders, customers] =
      await Promise.all([
        prisma.paymentPlan.findMany({ include: { property: { select: { projectName: true } }, stages: true } }),
        prisma.builder.findMany({ include: { property: { select: { projectName: true } } } }),
        prisma.bankDetail.findMany({ include: { property: { select: { projectName: true } } } }),
        prisma.projectSetting.findMany({
          include: {
            property: { select: { projectName: true } },
            tower: { select: { towerName: true } },
          },
          orderBy: { id: 'desc' },
        }),
        prisma.letterTerm.findMany({ include: { property: { select: { projectName: true } } } }),
        prisma.callReminder.findMany({ include: { property: { select: { projectName: true } } } }),
        prisma.customerInformation.findMany({ orderBy: { createdAt: 'desc' } }),
      ]);

    res.json({
      success: true,
      data: { paymentPlans, builders, bankDetails, projectSettings, letterTerms, callReminders, customers },
    });
  })
);

router.post(
  '/cache-clear',
  authenticate,
  asyncHandler(async (_req, res) => {
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'All CRM caches cleared successfully' });
  })
);

export default router;
