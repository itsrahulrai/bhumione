import { Role } from '@prisma/client';
import { prisma } from '../config/prisma';
import { invalidateCache } from '../config/redis';

export type BaseRoleKey = 'superadmin' | 'admin' | 'salescrm' | 'crmuser' | 'guest';

export interface ModulePermissions {
  dashboard: boolean;
  customers: boolean;
  booking: boolean;
  plots: boolean;
  leads: boolean;
  leadsBulkUpload: boolean;
  leadsAutomation: boolean;
  projects: boolean;
  agents: boolean;
  masters: boolean;
  settings: boolean;
  users: boolean;
  reports: boolean;
}

export interface WidgetPermissions {
  showValuation: boolean;
  showInventoryChart: boolean;
  showUnitStacking: boolean;
  canAddProject: boolean;
  canCreateBooking: boolean;
}

export interface ActionPermissions {
  createLeads: boolean;
  editLeads: boolean;
  deleteLeads: boolean;
  assignLeads: boolean;
  exportData: boolean;
  createQuotation: boolean;
  approveBooking: boolean;
  managePayments: boolean;
  manageGst: boolean;
  manageProjects: boolean;
  manageUnits: boolean;
  manageUsers: boolean;
}

export interface RolePermissionDTO {
  role: string;
  baseRole: BaseRoleKey;
  level: number;
  isSystem: boolean;
  label: string;
  description: string;
  dataScope: 'all' | 'own';
  modules: ModulePermissions;
  widgets: WidgetPermissions;
  actions: ActionPermissions;
}

export const SYSTEM_ROLE_ORDER: BaseRoleKey[] = ['superadmin', 'admin', 'salescrm', 'crmuser', 'guest'];

export const DEFAULT_ROLE_PERMISSIONS: Record<BaseRoleKey, RolePermissionDTO> = {
  superadmin: {
    role: 'superadmin',
    baseRole: 'superadmin',
    level: 100,
    isSystem: true,
    label: 'Super Admin',
    description: 'Full system control including creating roles, assigning permissions, and company-wide analytics.',
    dataScope: 'all',
    modules: {
      dashboard: true,
      customers: true,
      booking: true,
      plots: true,
      leads: true,
      leadsBulkUpload: true,
      leadsAutomation: true,
      projects: true,
      agents: true,
      masters: true,
      settings: true,
      users: true,
      reports: true,
    },
    widgets: {
      showValuation: true,
      showInventoryChart: true,
      showUnitStacking: true,
      canAddProject: true,
      canCreateBooking: true,
    },
    actions: {
      createLeads: true,
      editLeads: true,
      deleteLeads: true,
      assignLeads: true,
      exportData: true,
      createQuotation: true,
      approveBooking: true,
      managePayments: true,
      manageGst: true,
      manageProjects: true,
      manageUnits: true,
      manageUsers: true,
    },
  },
  admin: {
    role: 'admin',
    baseRole: 'admin',
    level: 80,
    isSystem: true,
    label: 'Admin',
    description: 'Operations & sales management. Can delegate granted permissions to roles below Admin.',
    dataScope: 'all',
    modules: {
      dashboard: true,
      customers: true,
      booking: true,
      plots: true,
      leads: true,
      leadsBulkUpload: true,
      leadsAutomation: true,
      projects: true,
      agents: true,
      masters: true,
      settings: true,
      users: true,
      reports: true,
    },
    widgets: {
      showValuation: true,
      showInventoryChart: true,
      showUnitStacking: true,
      canAddProject: true,
      canCreateBooking: true,
    },
    actions: {
      createLeads: true,
      editLeads: true,
      deleteLeads: true,
      assignLeads: true,
      exportData: true,
      createQuotation: true,
      approveBooking: true,
      managePayments: true,
      manageGst: true,
      manageProjects: true,
      manageUnits: true,
      manageUsers: true,
    },
  },
  salescrm: {
    role: 'salescrm',
    baseRole: 'salescrm',
    level: 40,
    isSystem: true,
    label: 'Sales Executive',
    description: 'Focused sales workspace showing only assigned leads, follow-ups, inventory, and bookings.',
    dataScope: 'own',
    modules: {
      dashboard: true,
      customers: true,
      booking: true,
      plots: true,
      leads: true,
      leadsBulkUpload: false,
      leadsAutomation: false,
      projects: true,
      agents: false,
      masters: false,
      settings: false,
      users: false,
      reports: false,
    },
    widgets: {
      showValuation: false,
      showInventoryChart: true,
      showUnitStacking: true,
      canAddProject: false,
      canCreateBooking: true,
    },
    actions: {
      createLeads: true,
      editLeads: true,
      deleteLeads: false,
      assignLeads: false,
      exportData: false,
      createQuotation: true,
      approveBooking: false,
      managePayments: false,
      manageGst: false,
      manageProjects: false,
      manageUnits: false,
      manageUsers: false,
    },
  },
  crmuser: {
    role: 'crmuser',
    baseRole: 'crmuser',
    level: 30,
    isSystem: true,
    label: 'CRM User',
    description: 'Lead intake & telecalling executive with access to own assigned leads and unit availability.',
    dataScope: 'own',
    modules: {
      dashboard: true,
      customers: false,
      booking: false,
      plots: true,
      leads: true,
      leadsBulkUpload: true,
      leadsAutomation: false,
      projects: true,
      agents: false,
      masters: false,
      settings: false,
      users: false,
      reports: false,
    },
    widgets: {
      showValuation: false,
      showInventoryChart: false,
      showUnitStacking: true,
      canAddProject: false,
      canCreateBooking: false,
    },
    actions: {
      createLeads: true,
      editLeads: true,
      deleteLeads: false,
      assignLeads: false,
      exportData: false,
      createQuotation: false,
      approveBooking: false,
      managePayments: false,
      manageGst: false,
      manageProjects: false,
      manageUnits: false,
      manageUsers: false,
    },
  },
  guest: {
    role: 'guest',
    baseRole: 'guest',
    level: 10,
    isSystem: true,
    label: 'Guest / Viewer',
    description: 'Read-only preview of projects and live unit availability.',
    dataScope: 'own',
    modules: {
      dashboard: true,
      customers: false,
      booking: false,
      plots: true,
      leads: false,
      leadsBulkUpload: false,
      leadsAutomation: false,
      projects: true,
      agents: false,
      masters: false,
      settings: false,
      users: false,
      reports: false,
    },
    widgets: {
      showValuation: false,
      showInventoryChart: false,
      showUnitStacking: true,
      canAddProject: false,
      canCreateBooking: false,
    },
    actions: {
      createLeads: false,
      editLeads: false,
      deleteLeads: false,
      assignLeads: false,
      exportData: false,
      createQuotation: false,
      approveBooking: false,
      managePayments: false,
      manageGst: false,
      manageProjects: false,
      manageUnits: false,
      manageUsers: false,
    },
  },
};

function normalizeRow(
  roleKey: string,
  row?: {
    role: string;
    baseRole: Role;
    level: number;
    isSystem: boolean;
    label: string;
    description: string | null;
    dataScope: string;
    modules: unknown;
    widgets: unknown;
    actions: unknown;
  } | null
): RolePermissionDTO {
  const base: BaseRoleKey = SYSTEM_ROLE_ORDER.includes((row?.baseRole || roleKey) as BaseRoleKey)
    ? ((row?.baseRole || roleKey) as BaseRoleKey)
    : 'crmuser';
  const def = DEFAULT_ROLE_PERMISSIONS[base];

  if (!row) {
    return {
      ...def,
      role: roleKey,
      baseRole: base,
    };
  }

  const modRaw = (row.modules && typeof row.modules === 'object' ? row.modules : {}) as Partial<ModulePermissions>;
  const widRaw = (row.widgets && typeof row.widgets === 'object' ? row.widgets : {}) as Partial<WidgetPermissions>;
  const actRaw = (row.actions && typeof row.actions === 'object' ? row.actions : {}) as Partial<ActionPermissions>;

  const dto: RolePermissionDTO = {
    role: row.role,
    baseRole: base,
    level: row.level ?? def.level,
    isSystem: row.isSystem ?? SYSTEM_ROLE_ORDER.includes(row.role as BaseRoleKey),
    label: row.label || def.label,
    description: row.description || def.description,
    dataScope: row.dataScope === 'all' ? 'all' : 'own',
    modules: { ...def.modules, ...modRaw },
    widgets: { ...def.widgets, ...widRaw },
    actions: { ...def.actions, ...actRaw },
  };

  if (dto.role === 'superadmin') {
    dto.level = 100;
    dto.isSystem = true;
    dto.dataScope = 'all';
    dto.modules.dashboard = true;
    dto.modules.users = true;
    dto.modules.settings = true;
    dto.actions.manageUsers = true;
  }

  return dto;
}

export async function ensureSystemRolesSeeded() {
  const existing = await prisma.rolePermission.findMany();
  const byRole = new Map(existing.map((r) => [r.role, r]));
  const missing = SYSTEM_ROLE_ORDER.filter((r) => !byRole.has(r));

  if (missing.length > 0) {
    await Promise.all(
      missing.map((r) => {
        const def = DEFAULT_ROLE_PERMISSIONS[r];
        return prisma.rolePermission.upsert({
          where: { role: r },
          update: { isSystem: true, baseRole: r as Role, level: def.level },
          create: {
            role: r,
            baseRole: r as Role,
            level: def.level,
            isSystem: true,
            label: def.label,
            description: def.description,
            dataScope: def.dataScope,
            modules: def.modules as unknown as object,
            widgets: def.widgets as unknown as object,
            actions: def.actions as unknown as object,
          },
        });
      })
    );
  }
}

export async function getAllRolePermissions(): Promise<RolePermissionDTO[]> {
  await ensureSystemRolesSeeded();
  const rows = await prisma.rolePermission.findMany({
    orderBy: [{ level: 'desc' }, { id: 'asc' }],
  });
  return rows.map((r) => normalizeRow(r.role, r));
}

export async function getRolePermission(roleInput: string | undefined): Promise<RolePermissionDTO> {
  const role = roleInput || 'crmuser';
  const row = await prisma.rolePermission.findUnique({ where: { role } });
  return normalizeRow(role, row);
}

export async function getEffectiveUserRolePermission(
  userId: number | undefined,
  fallbackRole: string | undefined
): Promise<RolePermissionDTO> {
  if (userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, customRole: true },
    });
    if (user) {
      return getRolePermission(user.customRole || user.role);
    }
  }
  return getRolePermission(fallbackRole);
}

function clampToActor(
  actor: RolePermissionDTO,
  candidate: RolePermissionDTO
): RolePermissionDTO {
  if (actor.role === 'superadmin') return candidate;

  const clampedModules = { ...candidate.modules };
  (Object.keys(clampedModules) as Array<keyof ModulePermissions>).forEach((k) => {
    if (!actor.modules[k]) clampedModules[k] = false;
  });

  const clampedWidgets = { ...candidate.widgets };
  (Object.keys(clampedWidgets) as Array<keyof WidgetPermissions>).forEach((k) => {
    if (!actor.widgets[k]) clampedWidgets[k] = false;
  });

  const clampedActions = { ...candidate.actions };
  (Object.keys(clampedActions) as Array<keyof ActionPermissions>).forEach((k) => {
    if (!actor.actions[k]) clampedActions[k] = false;
  });

  return {
    ...candidate,
    dataScope: actor.dataScope === 'own' ? 'own' : candidate.dataScope,
    modules: clampedModules,
    widgets: clampedWidgets,
    actions: clampedActions,
  };
}

export async function updateRolePermission(
  actorPerms: RolePermissionDTO,
  targetRole: string,
  patch: Partial<Pick<RolePermissionDTO, 'label' | 'description' | 'dataScope' | 'modules' | 'widgets' | 'actions' | 'level'>>
): Promise<RolePermissionDTO> {
  await ensureSystemRolesSeeded();
  const current = await getRolePermission(targetRole);

  if (actorPerms.role !== 'superadmin' && actorPerms.level <= current.level) {
    throw new Error('You can only manage roles below your hierarchy level.');
  }

  let next: RolePermissionDTO = {
    ...current,
    label: patch.label ?? current.label,
    description: patch.description ?? current.description,
    level: targetRole === 'superadmin' ? 100 : patch.level ?? current.level,
    dataScope: targetRole === 'superadmin' ? 'all' : patch.dataScope ?? current.dataScope,
    modules: { ...current.modules, ...(patch.modules || {}) },
    widgets: { ...current.widgets, ...(patch.widgets || {}) },
    actions: { ...current.actions, ...(patch.actions || {}) },
  };

  next = clampToActor(actorPerms, next);

  if (targetRole === 'superadmin') {
    next.modules.dashboard = true;
    next.modules.users = true;
    next.modules.settings = true;
    next.actions.manageUsers = true;
  }

  await prisma.rolePermission.upsert({
    where: { role: targetRole },
    update: {
      label: next.label,
      description: next.description,
      level: next.level,
      dataScope: next.dataScope,
      modules: next.modules as unknown as object,
      widgets: next.widgets as unknown as object,
      actions: next.actions as unknown as object,
    },
    create: {
      role: targetRole,
      baseRole: next.baseRole as Role,
      level: next.level,
      isSystem: next.isSystem,
      label: next.label,
      description: next.description,
      dataScope: next.dataScope,
      modules: next.modules as unknown as object,
      widgets: next.widgets as unknown as object,
      actions: next.actions as unknown as object,
    },
  });

  await invalidateCache('bhumione:*');
  return next;
}

export async function createCustomRole(
  actorPerms: RolePermissionDTO,
  input: {
    label: string;
    description?: string;
    baseRole?: BaseRoleKey;
    level?: number;
    dataScope?: 'all' | 'own';
  }
): Promise<RolePermissionDTO> {
  await ensureSystemRolesSeeded();
  const cleanLabel = input.label.trim();
  if (!cleanLabel) throw new Error('Role name is required');

  const slug = cleanLabel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!slug || SYSTEM_ROLE_ORDER.includes(slug as BaseRoleKey)) {
    throw new Error('Role key already exists or is reserved');
  }

  const existing = await prisma.rolePermission.findUnique({ where: { role: slug } });
  if (existing) throw new Error(`Role "${cleanLabel}" already exists`);

  const baseRole: BaseRoleKey =
    input.baseRole && SYSTEM_ROLE_ORDER.includes(input.baseRole) && input.baseRole !== 'superadmin'
      ? input.baseRole
      : 'salescrm';
  const def = DEFAULT_ROLE_PERMISSIONS[baseRole];

  const requestedLevel = Number(input.level ?? 50);
  const maxAllowedLevel = Math.max(10, actorPerms.level - 5);
  const level = Math.min(Math.max(5, requestedLevel), maxAllowedLevel);

  let dto: RolePermissionDTO = {
    role: slug,
    baseRole,
    level,
    isSystem: false,
    label: cleanLabel,
    description: input.description?.trim() || def.description,
    dataScope: input.dataScope ?? def.dataScope,
    modules: { ...def.modules },
    widgets: { ...def.widgets },
    actions: { ...def.actions },
  };

  dto = clampToActor(actorPerms, dto);

  await prisma.rolePermission.create({
    data: {
      role: dto.role,
      baseRole: dto.baseRole as Role,
      level: dto.level,
      isSystem: false,
      label: dto.label,
      description: dto.description,
      dataScope: dto.dataScope,
      modules: dto.modules as unknown as object,
      widgets: dto.widgets as unknown as object,
      actions: dto.actions as unknown as object,
    },
  });

  await invalidateCache('bhumione:*');
  return dto;
}

export async function deleteCustomRole(actorPerms: RolePermissionDTO, targetRole: string) {
  const row = await prisma.rolePermission.findUnique({ where: { role: targetRole } });
  if (!row) throw new Error('Role not found');
  if (row.isSystem || SYSTEM_ROLE_ORDER.includes(targetRole as BaseRoleKey)) {
    throw new Error('System roles cannot be deleted');
  }
  if (actorPerms.role !== 'superadmin' && actorPerms.level <= row.level) {
    throw new Error('You can only delete roles below your hierarchy level');
  }

  await prisma.user.updateMany({
    where: { customRole: targetRole },
    data: { customRole: null },
  });
  await prisma.rolePermission.delete({ where: { role: targetRole } });
  await invalidateCache('bhumione:*');
}
