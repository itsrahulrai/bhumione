import { Router } from 'express';
import { prisma } from '../config/prisma';
import { getOrSetCache, invalidateCache } from '../config/redis';
import { authenticate } from '../middlewares/auth.middleware';
import { asyncHandler, AppError } from '../middlewares/error.middleware';
import {
  createCustomRole,
  deleteCustomRole,
  getAllRolePermissions,
  getEffectiveUserRolePermission,
  updateRolePermission,
  type BaseRoleKey,
} from '../services/role-permissions.service';
import { seedIndiaStatesAndCities } from '../data/india-states-cities';
import {
  getPublicStorageConfig,
  migrateAllMediaToActiveDriver,
  saveStorageConfig,
  testStorageConnection,
  type StorageDriver,
} from '../services/storage.service';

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

router.get(
  '/role-permissions',
  authenticate,
  asyncHandler(async (req, res) => {
    const myRole = await getEffectiveUserRolePermission(req.user?.id, req.user?.role);
    const canManage =
      myRole.role === 'superadmin' ||
      myRole.role === 'admin' ||
      myRole.baseRole === 'admin' ||
      myRole.modules.users;

    const [roles, users] = await Promise.all([
      canManage ? getAllRolePermissions() : Promise.resolve([]),
      canManage
        ? prisma.user.findMany({ select: { id: true, role: true, customRole: true, status: true } })
        : Promise.resolve([]),
    ]);

    const userCountsByRole: Record<string, { total: number; active: number }> = {};
    for (const r of roles) userCountsByRole[r.role] = { total: 0, active: 0 };
    for (const u of users) {
      const effectiveKey = u.customRole || u.role;
      const entry = userCountsByRole[effectiveKey] || { total: 0, active: 0 };
      entry.total += 1;
      if (u.status === 'active') entry.active += 1;
      userCountsByRole[effectiveKey] = entry;
    }

    res.json({
      success: true,
      data: {
        myRole,
        canManage,
        roles,
        userCountsByRole,
        totalUsers: users.length,
        activeUsers: users.filter((u) => u.status === 'active').length,
      },
    });
  })
);

router.post(
  '/role-permissions',
  authenticate,
  asyncHandler(async (req, res) => {
    const actorPerms = await getEffectiveUserRolePermission(req.user?.id, req.user?.role);
    if (actorPerms.role !== 'superadmin' && actorPerms.baseRole !== 'admin' && !actorPerms.actions.manageUsers) {
      throw new AppError('You do not have permission to create roles', 403);
    }
    const created = await createCustomRole(actorPerms, {
      label: String(req.body?.label || ''),
      description: req.body?.description ? String(req.body.description) : undefined,
      baseRole: req.body?.baseRole as BaseRoleKey | undefined,
      level: req.body?.level !== undefined ? Number(req.body.level) : undefined,
      dataScope: req.body?.dataScope === 'all' ? 'all' : 'own',
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.put(
  '/role-permissions/:role',
  authenticate,
  asyncHandler(async (req, res) => {
    const actorPerms = await getEffectiveUserRolePermission(req.user?.id, req.user?.role);
    if (actorPerms.role !== 'superadmin' && actorPerms.baseRole !== 'admin' && !actorPerms.actions.manageUsers) {
      throw new AppError('Only Super Admin or Admin can manage role permissions', 403);
    }
    const updated = await updateRolePermission(actorPerms, String(req.params.role), req.body || {});
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/role-permissions/:role',
  authenticate,
  asyncHandler(async (req, res) => {
    const actorPerms = await getEffectiveUserRolePermission(req.user?.id, req.user?.role);
    if (actorPerms.role !== 'superadmin' && actorPerms.baseRole !== 'admin' && !actorPerms.actions.manageUsers) {
      throw new AppError('You do not have permission to delete roles', 403);
    }
    await deleteCustomRole(actorPerms, String(req.params.role));
    res.json({ success: true, message: 'Custom role deleted successfully' });
  })
);

router.post(
  '/masters/states',
  authenticate,
  asyncHandler(async (req, res) => {
    const name = String(req.body?.name || '').trim();
    if (!name) throw new AppError('State name is required', 400);

    const existing = await prisma.state.findMany();
    const dup = existing.find((s) => s.name.trim().toLowerCase() === name.toLowerCase());
    if (dup) throw new AppError(`State "${dup.name}" already exists`, 409);

    const created = await prisma.state.create({ data: { name } });
    await invalidateCache('bhumione:masters');
    res.status(201).json({ success: true, data: created });
  })
);

router.delete(
  '/masters/states/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!id) throw new AppError('Invalid state ID', 400);

    const [propCount, enqCount] = await Promise.all([
      prisma.property.count({ where: { stateId: id } }),
      prisma.enquiry.count({ where: { stateId: id } }),
    ]);
    if (propCount > 0 || enqCount > 0) {
      throw new AppError('Cannot delete state because it is linked to existing projects or leads', 400);
    }

    await prisma.city.deleteMany({ where: { stateId: id } });
    await prisma.state.delete({ where: { id } });
    await invalidateCache('bhumione:masters');
    res.json({ success: true, message: 'State deleted' });
  })
);

router.post(
  '/masters/cities',
  authenticate,
  asyncHandler(async (req, res) => {
    const city = String(req.body?.city || '').trim();
    const stateId = Number(req.body?.stateId || 0);
    if (!city) throw new AppError('City name is required', 400);
    if (!stateId) throw new AppError('State is required', 400);

    const state = await prisma.state.findUnique({ where: { id: stateId } });
    if (!state) throw new AppError('Selected state not found', 404);

    const existing = await prisma.city.findMany({ where: { stateId } });
    const dup = existing.find((c) => c.city.trim().toLowerCase() === city.toLowerCase());
    if (dup) throw new AppError(`City "${dup.city}" already exists in ${state.name}`, 409);

    const created = await prisma.city.create({
      data: { city, stateId },
      include: { state: true },
    });
    await invalidateCache('bhumione:masters');
    res.status(201).json({ success: true, data: created });
  })
);

router.delete(
  '/masters/cities/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!id) throw new AppError('Invalid city ID', 400);

    const [propCount, enqCount] = await Promise.all([
      prisma.property.count({ where: { cityId: id } }),
      prisma.enquiry.count({ where: { cityId: id } }),
    ]);
    if (propCount > 0 || enqCount > 0) {
      throw new AppError('Cannot delete city because it is linked to existing projects or leads', 400);
    }

    await prisma.city.delete({ where: { id } });
    await invalidateCache('bhumione:masters');
    res.json({ success: true, message: 'City deleted' });
  })
);

router.post(
  '/masters/seed-india',
  authenticate,
  asyncHandler(async (_req, res) => {
    const result = await seedIndiaStatesAndCities(prisma);
    await invalidateCache('bhumione:masters');
    res.json({ success: true, data: result });
  })
);

router.get(
  '/storage',
  authenticate,
  asyncHandler(async (_req, res) => {
    res.json({ success: true, data: getPublicStorageConfig() });
  })
);

router.put(
  '/storage',
  authenticate,
  asyncHandler(async (req, res) => {
    const updated = saveStorageConfig(req.body || {});
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/storage/test',
  authenticate,
  asyncHandler(async (req, res) => {
    const driver = (req.body?.driver || getPublicStorageConfig().activeDriver) as StorageDriver;
    const result = await testStorageConnection(driver);
    res.json({ success: true, data: result });
  })
);

router.post(
  '/storage/migrate',
  authenticate,
  asyncHandler(async (_req, res) => {
    const result = await migrateAllMediaToActiveDriver();
    res.json({ success: true, data: result });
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
