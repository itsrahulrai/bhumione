import { Router } from 'express';
import { prisma } from '../config/prisma';
import { getOrSetCache } from '../config/redis';
import { authenticate } from '../middlewares/auth.middleware';
import { asyncHandler } from '../middlewares/error.middleware';

const router = Router();

/**
 * @openapi
 * /dashboard/summary:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get BhumiOne CRM dashboard KPIs and recent records (Redis cached)
 *     responses:
 *       200: { description: Dashboard summary }
 */
router.get(
  '/summary',
  authenticate,
  asyncHandler(async (_req, res) => {
    const summary = await getOrSetCache('bhumione:dashboard:summary', 60, async () => {
      const [
        totalProperties,
        totalTowers,
        totalPlots,
        availablePlots,
        bookedPlots,
        totalEnquiries,
        hotEnquiries,
        totalAgents,
        totalCustomers,
        recentProperties,
        recentEnquiries,
      ] = await Promise.all([
        prisma.property.count(),
        prisma.tower.count(),
        prisma.plot.count(),
        prisma.plot.count({ where: { status: 'Available' } }),
        prisma.plot.count({ where: { status: 'Booked' } }),
        prisma.enquiry.count(),
        prisma.enquiry.count({ where: { status: 'hot' } }),
        prisma.agent.count(),
        prisma.customerInformation.count(),
        prisma.property.findMany({
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: { city: true, state: true },
        }),
        prisma.enquiry.findMany({
          take: 6,
          orderBy: { createdAt: 'desc' },
          include: { property: { select: { projectName: true } } },
        }),
      ]);

      return {
        kpis: {
          totalProperties,
          totalTowers,
          totalPlots,
          availablePlots,
          bookedPlots,
          totalEnquiries,
          hotEnquiries,
          totalAgents,
          totalCustomers,
        },
        recentProperties,
        recentEnquiries,
      };
    });

    res.json({ success: true, data: summary });
  })
);

export default router;
