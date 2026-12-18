import { Router } from 'express';
import { prisma } from '../config/prisma';
import { getOrSetCache } from '../config/redis';
import { authenticate } from '../middlewares/auth.middleware';
import { asyncHandler } from '../middlewares/error.middleware';
import { getEffectiveUserRolePermission } from '../services/role-permissions.service';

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
  asyncHandler(async (req, res) => {
    const rolePerms = await getEffectiveUserRolePermission(req.user?.id, req.user?.role);
    const ownOnly = rolePerms.dataScope === 'own' && Boolean(req.user?.id);
    const cacheKey = ownOnly
      ? `bhumione:dashboard:summary:user:${req.user!.id}`
      : 'bhumione:dashboard:summary:all';

    const summary = await getOrSetCache(cacheKey, 60, async () => {
      const enquiryWhere = ownOnly ? { assignId: req.user!.id } : undefined;
      const [
        totalProperties,
        totalTowers,
        totalPlots,
        availablePlots,
        bookedPlots,
        totalEnquiries,
        hotEnquiries,
        visitedEnquiries,
        bookedEnquiries,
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
        prisma.enquiry.count({ where: enquiryWhere }),
        prisma.enquiry.count({ where: { ...(enquiryWhere || {}), status: 'hot' } }),
        prisma.enquiry.count({ where: { ...(enquiryWhere || {}), salesStatus: 'visited' } }),
        prisma.enquiry.count({ where: { ...(enquiryWhere || {}), salesStatus: 'booked' } }),
        prisma.agent.count(),
        prisma.customerInformation.count(),
        prisma.property.findMany({
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: { city: true, state: true },
        }),
        prisma.enquiry.findMany({
          where: enquiryWhere,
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
        funnel: {
          total: totalEnquiries,
          hot: hotEnquiries,
          visited: visitedEnquiries,
          booked: bookedEnquiries,
        },
        roleScope: {
          role: rolePerms.role,
          label: rolePerms.label,
          dataScope: rolePerms.dataScope,
          modules: rolePerms.modules,
          widgets: rolePerms.widgets,
        },
        recentProperties,
        recentEnquiries,
      };
    });

    res.json({ success: true, data: summary });
  })
);

export default router;
