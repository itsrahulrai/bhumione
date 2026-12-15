'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Plus,
  Save,
  Loader2,
  Lock,
  Eye,
  Trash2,
  Users,
  Layers,
  Sliders,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { StatStrip } from '@/components/ui/stat-strip';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import { cn } from '@/lib/utils';

type BaseRole = 'superadmin' | 'admin' | 'salescrm' | 'crmuser' | 'guest';

interface RolePermissionDTO {
  role: string;
  baseRole: BaseRole;
  level: number;
  isSystem: boolean;
  label: string;
  description: string;
  dataScope: 'all' | 'own';
  modules: Record<string, boolean>;
  widgets: Record<string, boolean>;
  actions: Record<string, boolean>;
}

const MODULE_ITEMS = [
  { key: 'dashboard', label: 'Dashboard Overview', desc: 'Main workspace & KPIs' },
  { key: 'leads', label: 'Sales Inquiry / Leads', desc: 'View & follow up leads' },
  { key: 'leadsBulkUpload', label: 'Bulk Leads Upload', desc: 'CSV/Excel lead import' },
  { key: 'leadsAutomation', label: 'Leads Automation', desc: 'Auto-assign & escalation rules' },
  { key: 'customers', label: 'Customers', desc: 'Converted buyer records' },
  { key: 'booking', label: 'Booking & Allotment', desc: 'Unit booking & payments' },
  { key: 'plots', label: 'Flats & Plots Inventory', desc: 'Unit stacking & availability' },
  { key: 'projects', label: 'Projects', desc: 'Towers, floors & unit setup' },
  { key: 'agents', label: 'Channel Partners', desc: 'Brokers & commission tracking' },
  { key: 'masters', label: 'Masters', desc: 'Unit types, amenities, statuses' },
  { key: 'settings', label: 'Settings & Web Settings', desc: 'GST, payment plans, branding' },
  { key: 'users', label: 'Users & Role Management', desc: 'Staff accounts & permissions' },
  { key: 'reports', label: 'Reports', desc: 'Sales & financial reports' },
];

const ACTION_ITEMS = [
  { key: 'createLeads', label: 'Create / Add Leads', desc: 'Add new customer inquiries' },
  { key: 'editLeads', label: 'Edit Leads & Follow-ups', desc: 'Update status, notes & visits' },
  { key: 'deleteLeads', label: 'Delete Leads', desc: 'Remove inquiry records' },
  { key: 'assignLeads', label: 'Assign / Transfer Leads', desc: 'Reassign leads to executives' },
  { key: 'exportData', label: 'Export CSV / Excel / PDF', desc: 'Download tables & reports' },
  { key: 'createQuotation', label: 'Generate Quotations', desc: 'Create & email PDF quotes' },
  { key: 'approveBooking', label: 'Approve / Cancel Bookings', desc: 'Finalize unit allotments' },
  { key: 'managePayments', label: 'Record & Edit Payments', desc: 'Manage customer receipts' },
  { key: 'manageGst', label: 'Manage GST & Tax Rules', desc: 'Configure GST & cost sheets' },
  { key: 'manageProjects', label: 'Manage Projects & Towers', desc: 'Create or edit projects' },
  { key: 'manageUnits', label: 'Manage Unit Status & Price', desc: 'Update flat/plot pricing' },
  { key: 'manageUsers', label: 'Manage Staff Accounts', desc: 'Create/edit users & roles' },
];

const WIDGET_ITEMS = [
  { key: 'showValuation', label: 'Portfolio Valuation Card', desc: 'Show total ₹ Cr valuation KPI' },
  { key: 'showInventoryChart', label: 'Inventory Absorption Chart', desc: 'Monthly available vs booked chart' },
  { key: 'showUnitStacking', label: 'Live Unit Stacking Plan', desc: 'Interactive tower/unit grid' },
  { key: 'canAddProject', label: 'Add Project Quick Button', desc: 'Show Add Project on dashboard' },
  { key: 'canCreateBooking', label: 'New Booking Quick Button', desc: 'Show New Booking on dashboard' },
];

function SwitchBtn({
  checked,
  disabled,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-45',
        checked ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200',
          checked ? 'translate-x-5' : 'translate-x-0'
        )}
      />
    </button>
  );
}

export default function RolesPermissionsPage() {
  const { toast } = useToast();
  const [myRole, setMyRole] = useState<RolePermissionDTO | null>(null);
  const [roles, setRoles] = useState<RolePermissionDTO[]>([]);
  const [roleCounts, setRoleCounts] = useState<Record<string, { total: number; active: number }>>({});
  const [totalUsers, setTotalUsers] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [selectedRole, setSelectedRole] = useState<string>('salescrm');
  const [saving, setSaving] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newForm, setNewForm] = useState({
    label: '',
    description: '',
    baseRole: 'salescrm' as BaseRole,
    level: '50',
    dataScope: 'own' as 'all' | 'own',
  });

  async function load() {
    try {
      const res = await apiFetch<{
        myRole: RolePermissionDTO;
        canManage: boolean;
        roles: RolePermissionDTO[];
        userCountsByRole: Record<string, { total: number; active: number }>;
        totalUsers: number;
        activeUsers: number;
      }>('/settings/role-permissions');
      if (res?.myRole) setMyRole(res.myRole);
      if (Array.isArray(res?.roles) && res.roles.length > 0) {
        setRoles(res.roles);
        if (!res.roles.some((r) => r.role === selectedRole)) {
          setSelectedRole(res.roles[0].role);
        }
      }
      if (res?.userCountsByRole) setRoleCounts(res.userCountsByRole);
      setTotalUsers(res?.totalUsers ?? 0);
      setActiveUsers(res?.activeUsers ?? 0);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    load();
  }, []);

  const current = useMemo(
    () => roles.find((r) => r.role === selectedRole) || null,
    [roles, selectedRole]
  );

  const isActorSuperAdmin = myRole?.role === 'superadmin';
  const actorLevel = myRole?.level ?? 0;
  const canEditSelected = Boolean(
    current && (isActorSuperAdmin || actorLevel > current.level)
  );

  function actorHas(group: 'modules' | 'actions' | 'widgets', key: string): boolean {
    if (isActorSuperAdmin || !myRole) return true;
    return Boolean(myRole[group]?.[key]);
  }

  function togglePerm(group: 'modules' | 'actions' | 'widgets', key: string) {
    if (!canEditSelected || !actorHas(group, key)) return;
    setRoles((prev) =>
      prev.map((r) =>
        r.role === selectedRole
          ? { ...r, [group]: { ...r[group], [key]: !r[group]?.[key] } }
          : r
      )
    );
  }

  function setGroupAll(group: 'modules' | 'actions' | 'widgets', keys: string[], val: boolean) {
    if (!canEditSelected) return;
    setRoles((prev) =>
      prev.map((r) => {
        if (r.role !== selectedRole) return r;
        const next = { ...r[group] };
        for (const k of keys) {
          if (r.role === 'superadmin' && ['dashboard', 'users', 'settings', 'manageUsers'].includes(k)) {
            next[k] = true;
          } else if (val && !actorHas(group, k)) {
            next[k] = false;
          } else {
            next[k] = val;
          }
        }
        return { ...r, [group]: next };
      })
    );
  }

  async function handleSave() {
    if (!current || !canEditSelected) return;
    setSaving(true);
    try {
      const updated = await apiFetch<RolePermissionDTO>(
        `/settings/role-permissions/${current.role}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            dataScope: current.dataScope,
            modules: current.modules,
            actions: current.actions,
            widgets: current.widgets,
          }),
        }
      );
      setRoles((prev) => prev.map((r) => (r.role === current.role ? updated : r)));
      window.dispatchEvent(new Event('bhumione-role-permissions-updated'));
      toast({
        title: 'Permissions Saved',
        description: `${current.label} permissions updated & applied live.`,
      });
    } catch (err) {
      toast({
        title: 'Save Failed',
        description: err instanceof Error ? err.message : 'Unable to save permissions.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateRole(e: React.FormEvent) {
    e.preventDefault();
    if (!newForm.label.trim()) return;
    setCreating(true);
    try {
      const created = await apiFetch<RolePermissionDTO>('/settings/role-permissions', {
        method: 'POST',
        body: JSON.stringify({
          label: newForm.label.trim(),
          description: newForm.description.trim() || undefined,
          baseRole: newForm.baseRole,
          level: Number(newForm.level) || 50,
          dataScope: newForm.dataScope,
        }),
      });
      setCreateOpen(false);
      setNewForm({ label: '', description: '', baseRole: 'salescrm', level: '50', dataScope: 'own' });
      await load();
      if (created?.role) setSelectedRole(created.role);
      toast({
        title: 'Custom Role Created',
        description: `${created.label} is ready. Configure switches and save.`,
      });
    } catch (err) {
      toast({
        title: 'Create Failed',
        description: err instanceof Error ? err.message : 'Unable to create role.',
        type: 'error',
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteRole(roleKey: string, label: string) {
    if (!confirm(`Delete custom role "${label}"? Users on this role will fall back to their base role.`)) {
      return;
    }
    try {
      await apiFetch(`/settings/role-permissions/${roleKey}`, { method: 'DELETE' });
      toast({ title: 'Role Deleted', description: `${label} removed.` });
      await load();
    } catch (err) {
      toast({
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : 'Unable to delete role.',
        type: 'error',
      });
    }
  }

  const customCount = roles.filter((r) => !r.isSystem).length;

  return (
    <AdminShell>
      <div className="space-y-5">
        {/* Header */}
        <div className="rounded-xl border border-border bg-card px-5 py-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-[#142746] text-[#F28C00] flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-[#0F172A] dark:text-white">
                Roles &amp; Permissions Matrix
              </h1>
              <p className="text-xs text-muted-foreground">
                Create custom roles, control module visibility, granular actions, and data scope by hierarchy
              </p>
            </div>
          </div>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Create New Role
          </Button>
        </div>

        <StatStrip
          items={[
            { label: 'Total Roles', value: roles.length, sub: `${customCount} custom role(s)`, icon: Layers, tone: 'navy' },
            { label: 'Active Logins', value: activeUsers, sub: `${totalUsers} total staff`, icon: Users, tone: 'emerald' },
            { label: 'Your Role', value: myRole?.label || '—', sub: `Hierarchy Lv.${actorLevel}`, icon: ShieldCheck, tone: 'orange' },
            {
              label: 'Delegation Rule',
              value: isActorSuperAdmin ? 'Full Control' : 'Below Lv.' + actorLevel,
              sub: isActorSuperAdmin ? 'Manage all roles' : 'Only granted perms',
              icon: Sliders,
              tone: 'royal',
            },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Roles List */}
          <Card className="lg:col-span-4 h-fit">
            <CardContent className="p-4 space-y-2.5">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div>
                  <h2 className="text-sm font-extrabold text-[#142746] dark:text-white">System &amp; Custom Roles</h2>
                  <p className="text-[11px] text-muted-foreground">Sorted by hierarchy level</p>
                </div>
              </div>
              {roles.map((rp) => {
                const cnt = roleCounts[rp.role] || { total: 0, active: 0 };
                const isSelected = rp.role === selectedRole;
                const canDelete = !rp.isSystem && (isActorSuperAdmin || actorLevel > rp.level);
                return (
                  <div
                    key={rp.role}
                    onClick={() => setSelectedRole(rp.role)}
                    className={cn(
                      'w-full cursor-pointer rounded-xl border p-3 transition-all',
                      isSelected
                        ? 'border-[#142746] bg-[#142746]/5 dark:border-amber-400 dark:bg-amber-950/20 shadow-xs'
                        : 'border-border bg-card hover:bg-muted/40'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-xs font-extrabold text-[#142746] dark:text-white truncate">
                          {rp.label}
                        </span>
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[9.5px] font-bold text-slate-600 dark:text-slate-300">
                          Lv.{rp.level}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Badge variant={rp.dataScope === 'all' ? 'amber' : 'info'}>
                          {rp.dataScope === 'all' ? 'All Data' : 'Own Data'}
                        </Badge>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteRole(rp.role, rp.label);
                            }}
                            className="p-1 rounded hover:bg-rose-50 text-rose-500"
                            title="Delete custom role"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">{rp.description}</p>
                    <div className="flex items-center justify-between mt-2 text-[10px] font-semibold text-muted-foreground">
                      <span>{cnt.active} active / {cnt.total} user(s)</span>
                      <span>{rp.isSystem ? 'System Role' : 'Custom Role'}</span>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Right: Permission Matrix */}
          {current && (
            <Card className="lg:col-span-8">
              <CardContent className="p-5 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-extrabold text-[#142746] dark:text-white">
                        {current.label} — Permissions
                      </h2>
                      {!canEditSelected && (
                        <Badge variant="amber">
                          <Lock className="h-3 w-3 mr-1" />
                          View Only (Managed by Super Admin)
                        </Badge>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{current.description}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    disabled={saving || !canEditSelected}
                    onClick={handleSave}
                  >
                    {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    {saving ? 'Saving...' : 'Save Permissions'}
                  </Button>
                </div>

                {/* Data Scope */}
                <div className="space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5" />
                    Data Visibility Scope
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={!canEditSelected || current.role === 'superadmin'}
                      onClick={() =>
                        setRoles((prev) =>
                          prev.map((r) => (r.role === current.role ? { ...r, dataScope: 'own' } : r))
                        )
                      }
                      className={cn(
                        'rounded-xl border p-3 text-left transition-all disabled:opacity-60',
                        current.dataScope === 'own'
                          ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/30'
                          : 'border-border bg-card'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-extrabold text-[#142746] dark:text-white">
                          Own / Assigned Data Only
                        </p>
                        {current.dataScope === 'own' && <CheckCircle2 className="h-4 w-4 text-sky-600" />}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        User sees only leads &amp; conversion funnel assigned to them
                      </p>
                    </button>
                    <button
                      type="button"
                      disabled={
                        !canEditSelected ||
                        current.role === 'superadmin' ||
                        (!isActorSuperAdmin && myRole?.dataScope === 'own')
                      }
                      onClick={() =>
                        setRoles((prev) =>
                          prev.map((r) => (r.role === current.role ? { ...r, dataScope: 'all' } : r))
                        )
                      }
                      className={cn(
                        'rounded-xl border p-3 text-left transition-all disabled:opacity-60',
                        current.dataScope === 'all'
                          ? 'border-amber-600 bg-amber-50/70 dark:bg-amber-950/30'
                          : 'border-border bg-card'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-extrabold text-[#142746] dark:text-white">
                          All Company Data
                        </p>
                        {current.dataScope === 'all' && <CheckCircle2 className="h-4 w-4 text-amber-600" />}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Full visibility across all team leads, projects &amp; company KPIs
                      </p>
                    </button>
                  </div>
                </div>

                {/* Section 1: Sidebar & Modules */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
                      Sidebar &amp; Module Access ({MODULE_ITEMS.filter((m) => current.modules?.[m.key]).length}/{MODULE_ITEMS.length})
                    </p>
                    {canEditSelected && (
                      <div className="flex items-center gap-2 text-[11px] font-bold">
                        <button
                          type="button"
                          onClick={() => setGroupAll('modules', MODULE_ITEMS.map((m) => m.key), true)}
                          className="text-emerald-600 hover:underline"
                        >
                          Enable All
                        </button>
                        <span className="text-muted-foreground">•</span>
                        <button
                          type="button"
                          onClick={() => setGroupAll('modules', MODULE_ITEMS.map((m) => m.key), false)}
                          className="text-slate-500 hover:underline"
                        >
                          Disable All
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {MODULE_ITEMS.map((m) => {
                      const enabled = Boolean(current.modules?.[m.key]);
                      const allowedByActor = actorHas('modules', m.key);
                      const locked =
                        !canEditSelected ||
                        !allowedByActor ||
                        (current.role === 'superadmin' && ['dashboard', 'users', 'settings'].includes(m.key));
                      return (
                        <div
                          key={m.key}
                          className={cn(
                            'flex items-center justify-between gap-3 rounded-xl border border-border px-3.5 py-2.5 transition-colors',
                            enabled ? 'bg-card' : 'bg-muted/35 opacity-80'
                          )}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#142746] dark:text-white flex items-center gap-1.5">
                              {m.label}
                              {!allowedByActor && <Lock className="h-3 w-3 text-amber-600" />}
                            </p>
                            <p className="text-[10.5px] text-muted-foreground">{m.desc}</p>
                          </div>
                          <SwitchBtn
                            checked={enabled}
                            disabled={locked}
                            onChange={() => togglePerm('modules', m.key)}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Section 2: Granular Actions */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
                      Granular Operations &amp; Actions ({ACTION_ITEMS.filter((a) => current.actions?.[a.key]).length}/{ACTION_ITEMS.length})
                    </p>
                    {canEditSelected && (
                      <div className="flex items-center gap-2 text-[11px] font-bold">
                        <button
                          type="button"
                          onClick={() => setGroupAll('actions', ACTION_ITEMS.map((a) => a.key), true)}
                          className="text-emerald-600 hover:underline"
                        >
                          Enable All
                        </button>
                        <span className="text-muted-foreground">•</span>
                        <button
                          type="button"
                          onClick={() => setGroupAll('actions', ACTION_ITEMS.map((a) => a.key), false)}
                          className="text-slate-500 hover:underline"
                        >
                          Disable All
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ACTION_ITEMS.map((a) => {
                      const enabled = Boolean(current.actions?.[a.key]);
                      const allowedByActor = actorHas('actions', a.key);
                      const locked =
                        !canEditSelected ||
                        !allowedByActor ||
                        (current.role === 'superadmin' && a.key === 'manageUsers');
                      return (
                        <div
                          key={a.key}
                          className={cn(
                            'flex items-center justify-between gap-3 rounded-xl border border-border px-3.5 py-2.5 transition-colors',
                            enabled ? 'bg-card' : 'bg-muted/35 opacity-80'
                          )}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#142746] dark:text-white flex items-center gap-1.5">
                              {a.label}
                              {!allowedByActor && <Lock className="h-3 w-3 text-amber-600" />}
                            </p>
                            <p className="text-[10.5px] text-muted-foreground">{a.desc}</p>
                          </div>
                          <SwitchBtn
                            checked={enabled}
                            disabled={locked}
                            onChange={() => togglePerm('actions', a.key)}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Section 3: Dashboard Widgets */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
                      Dashboard Widgets &amp; Quick Buttons ({WIDGET_ITEMS.filter((w) => current.widgets?.[w.key]).length}/{WIDGET_ITEMS.length})
                    </p>
                    {canEditSelected && (
                      <div className="flex items-center gap-2 text-[11px] font-bold">
                        <button
                          type="button"
                          onClick={() => setGroupAll('widgets', WIDGET_ITEMS.map((w) => w.key), true)}
                          className="text-emerald-600 hover:underline"
                        >
                          Enable All
                        </button>
                        <span className="text-muted-foreground">•</span>
                        <button
                          type="button"
                          onClick={() => setGroupAll('widgets', WIDGET_ITEMS.map((w) => w.key), false)}
                          className="text-slate-500 hover:underline"
                        >
                          Disable All
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {WIDGET_ITEMS.map((w) => {
                      const enabled = Boolean(current.widgets?.[w.key]);
                      const allowedByActor = actorHas('widgets', w.key);
                      const locked = !canEditSelected || !allowedByActor;
                      return (
                        <div
                          key={w.key}
                          className={cn(
                            'flex items-center justify-between gap-3 rounded-xl border border-border px-3.5 py-2.5 transition-colors',
                            enabled ? 'bg-card' : 'bg-muted/35 opacity-80'
                          )}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#142746] dark:text-white flex items-center gap-1.5">
                              {w.label}
                              {!allowedByActor && <Lock className="h-3 w-3 text-amber-600" />}
                            </p>
                            <p className="text-[10.5px] text-muted-foreground">{w.desc}</p>
                          </div>
                          <SwitchBtn
                            checked={enabled}
                            disabled={locked}
                            onChange={() => togglePerm('widgets', w.key)}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Create Custom Role Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Custom Role"
        subtitle="Define a new role with template permissions and hierarchy level"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="create-role-form" disabled={creating}>
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {creating ? 'Creating...' : 'Create Role'}
            </Button>
          </div>
        }
      >
        <form id="create-role-form" onSubmit={handleCreateRole} className="space-y-4">
          <div>
            <label className="text-xs font-bold block mb-1">Role Name *</label>
            <Input
              required
              placeholder="e.g., Sales Manager, Accounts Officer, Site Visit Exec"
              value={newForm.label}
              onChange={(e) => setNewForm((f) => ({ ...f, label: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs font-bold block mb-1">Description</label>
            <Input
              placeholder="Short summary of what this role handles..."
              value={newForm.description}
              onChange={(e) => setNewForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold block mb-1">Base Template</label>
              <select
                value={newForm.baseRole}
                onChange={(e) => setNewForm((f) => ({ ...f, baseRole: e.target.value as BaseRole }))}
                className="w-full h-9 rounded-md border border-input bg-card px-2.5 text-xs font-semibold"
              >
                {isActorSuperAdmin && <option value="admin">Admin Template</option>}
                <option value="salescrm">Sales Executive Template</option>
                <option value="crmuser">CRM User Template</option>
                <option value="guest">Guest / Viewer Template</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold block mb-1">Hierarchy Level (5–{Math.max(10, actorLevel - 5)})</label>
              <Input
                type="number"
                min={5}
                max={Math.max(10, actorLevel - 5)}
                value={newForm.level}
                onChange={(e) => setNewForm((f) => ({ ...f, level: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold block mb-1">Initial Data Visibility</label>
            <select
              value={newForm.dataScope}
              onChange={(e) => setNewForm((f) => ({ ...f, dataScope: e.target.value as 'all' | 'own' }))}
              className="w-full h-9 rounded-md border border-input bg-card px-2.5 text-xs font-semibold"
            >
              <option value="own">Own / Assigned Data Only</option>
              {(isActorSuperAdmin || myRole?.dataScope === 'all') && (
                <option value="all">All Company Data</option>
              )}
            </select>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
