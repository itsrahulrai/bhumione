'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Pencil,
  Trash2,
  UserCog,
  UploadCloud,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Users,
  ShieldCheck,
  Briefcase,
  Lock,
  Eye,
  Save,
  Loader2,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatStrip } from '@/components/ui/stat-strip';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import { cn } from '@/lib/utils';

interface UserItem {
  id: number;
  empcode: string | null;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string | null;
  designation: string;
  role: 'superadmin' | 'admin' | 'salescrm' | 'crmuser' | 'guest';
  customRole?: string | null;
  status: 'active' | 'inactive';
}

interface MastersData {
  states: Array<{ id: number; name: string }>;
  cities: Array<{ id: number; city: string; stateId: number }>;
}

interface RolePermissionDTO {
  role: string;
  baseRole: UserItem['role'];
  isSystem?: boolean;
  label: string;
  description: string;
  dataScope: 'all' | 'own';
  modules: Record<string, boolean>;
  widgets: Record<string, boolean>;
}

const MODULE_LABELS: Array<{ key: string; label: string; desc: string }> = [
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

const WIDGET_LABELS: Array<{ key: string; label: string; desc: string }> = [
  { key: 'showValuation', label: 'Portfolio Valuation Card', desc: 'Show total ₹ Cr valuation KPI' },
  { key: 'showInventoryChart', label: 'Inventory Absorption Chart', desc: 'Monthly available vs booked chart' },
  { key: 'showUnitStacking', label: 'Live Unit Stacking Plan', desc: 'Interactive tower/unit grid' },
  { key: 'canAddProject', label: 'Add Project Quick Button', desc: 'Show Add Project on dashboard' },
  { key: 'canCreateBooking', label: 'New Booking Quick Button', desc: 'Show New Booking on dashboard' },
];

const STEPS = ['Employee Details', 'User Address', 'Roles', 'Create Password'] as const;

export default function UsersPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<UserItem[]>([]);
  const [masters, setMasters] = useState<MastersData | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<UserItem | null>(null);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users');
  const [rolePerms, setRolePerms] = useState<RolePermissionDTO[]>([]);
  const [roleCounts, setRoleCounts] = useState<Record<string, { total: number; active: number }>>({});
  const [selectedRole, setSelectedRole] = useState<string>('salescrm');
  const [savingRole, setSavingRole] = useState(false);
  const [canManageRoles, setCanManageRoles] = useState(false);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobile: '',
    designation: 'Sales Executive',
    empcode: '',
    image: '',
    street: '',
    town: '',
    addressType: 'Residential',
    ownerType: 'LandOwner',
    stateId: '',
    cityId: '',
    pincode: '',
    role: 'salescrm' as UserItem['role'],
    customRole: '' as string,
    status: 'active' as UserItem['status'],
    password: '',
    confirmPassword: '',
  });

  async function load() {
    const [usersData, m, rp] = await Promise.all([
      apiFetch<UserItem[]>('/users'),
      apiFetch<MastersData>('/settings/masters').catch(() => null),
      apiFetch<{
        canManage: boolean;
        roles: RolePermissionDTO[];
        userCountsByRole: Record<string, { total: number; active: number }>;
      }>('/settings/role-permissions').catch(() => null),
    ]);
    setItems(usersData);
    if (m) setMasters(m);
    if (rp) {
      setCanManageRoles(Boolean(rp.canManage));
      if (Array.isArray(rp.roles)) setRolePerms(rp.roles);
      if (rp.userCountsByRole) setRoleCounts(rp.userCountsByRole);
    }
  }

  async function handleSaveRolePermissions() {
    const current = rolePerms.find((r) => r.role === selectedRole);
    if (!current) return;
    setSavingRole(true);
    try {
      const updated = await apiFetch<RolePermissionDTO>(`/settings/role-permissions/${selectedRole}`, {
        method: 'PUT',
        body: JSON.stringify({
          dataScope: current.dataScope,
          modules: current.modules,
          widgets: current.widgets,
        }),
      });
      setRolePerms((prev) => prev.map((r) => (r.role === selectedRole ? updated : r)));
      window.dispatchEvent(new Event('bhumione-role-permissions-updated'));
      toast({
        title: 'Role Permissions Updated',
        description: `${current.label} permissions saved and applied live.`,
      });
    } catch (err) {
      toast({
        title: 'Save Failed',
        description: err instanceof Error ? err.message : 'Unable to update role permissions.',
        type: 'error',
      });
    } finally {
      setSavingRole(false);
    }
  }

  function toggleRoleModule(key: string) {
    setRolePerms((prev) =>
      prev.map((r) =>
        r.role === selectedRole
          ? { ...r, modules: { ...r.modules, [key]: !r.modules[key] } }
          : r
      )
    );
  }

  function toggleRoleWidget(key: string) {
    setRolePerms((prev) =>
      prev.map((r) =>
        r.role === selectedRole
          ? { ...r, widgets: { ...r.widgets, [key]: !r.widgets[key] } }
          : r
      )
    );
  }

  function setRoleDataScope(scope: 'all' | 'own') {
    setRolePerms((prev) =>
      prev.map((r) => (r.role === selectedRole ? { ...r, dataScope: scope } : r))
    );
  }

  useEffect(() => {
    load();
  }, []);

  function openNew() {
    setEditing(null);
    setStep(0);
    setForm({
      firstName: '',
      lastName: '',
      email: '',
      mobile: '',
      designation: 'Sales Executive',
      empcode: '',
      image: '',
      street: '',
      town: '',
      addressType: 'Residential',
      ownerType: 'LandOwner',
      stateId: masters?.states[0] ? String(masters.states[0].id) : '',
      cityId: masters?.cities[0] ? String(masters.cities[0].id) : '',
      pincode: '',
      role: 'salescrm',
      customRole: '',
      status: 'active',
      password: '',
      confirmPassword: '',
    });
    setModalOpen(true);
  }

  function openEdit(u: UserItem) {
    setEditing(u);
    setStep(0);
    setForm((prev) => ({
      ...prev,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      mobile: u.mobile || '',
      designation: u.designation,
      empcode: u.empcode || '',
      role: u.role,
      customRole: u.customRole || '',
      status: u.status,
      password: '',
      confirmPassword: '',
    }));
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (form.password && form.password !== form.confirmPassword) {
      toast({
        title: 'Password Mismatch',
        description: 'Password and Confirm Password must match.',
        type: 'error',
      });
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        mobile: form.mobile,
        designation: form.designation,
        empcode: form.empcode || undefined,
        role: form.role,
        customRole: form.customRole || null,
        status: form.status,
      };
      if (form.password) payload.password = form.password;

      if (editing) {
        await apiFetch(`/users/${editing.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
        toast({ title: 'User Updated' });
      } else {
        await apiFetch('/users', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'User Created' });
      }
      setModalOpen(false);
      load();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  const filteredCities =
    masters?.cities.filter((c) => !form.stateId || String(c.stateId) === form.stateId) || [];

  const columns: DataTableColumn<UserItem>[] = [
    {
      key: 'empcode',
      header: 'Emp Code',
      exportValue: (r) => r.empcode || '',
      render: (r) => <span className="font-mono text-xs">{r.empcode || `#${r.id}`}</span>,
    },
    {
      key: 'name',
      header: 'Name',
      sortable: true,
      sortValue: (r) => r.firstName,
      exportValue: (r) => `${r.firstName} ${r.lastName}`,
      render: (r) => (
        <div>
          <p className="font-bold text-foreground">
            {r.firstName} {r.lastName}
          </p>
          <p className="text-[11px] text-muted-foreground">{r.email}</p>
        </div>
      ),
    },
    {
      key: 'designation',
      header: 'Designation',
      exportValue: (r) => r.designation,
      render: (r) => r.designation,
    },
    {
      key: 'role',
      header: 'Role',
      exportValue: (r) => r.role,
      render: (r) => <Badge variant="info">{r.role}</Badge>,
    },
    {
      key: 'status',
      header: 'Status',
      exportValue: (r) => r.status,
      render: (r) => (
        <Badge variant={r.status === 'active' ? 'success' : 'danger'}>{r.status}</Badge>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button size="icon" variant="default" onClick={() => openEdit(r)}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            onClick={async () => {
              if (!confirm(`Delete user ${r.firstName} ${r.lastName}?`)) return;
              await apiFetch(`/users/${r.id}`, { method: 'DELETE' });
              toast({ title: 'User Deleted' });
              load();
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="rounded-lg border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-md bg-[#142746] text-[#F28C00] flex items-center justify-center shrink-0">
              <UserCog className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[#142746] dark:text-white">
                Users Management
              </h1>
              <p className="text-xs text-muted-foreground">
                Manage CRM administrators, sales executives, roles, and access credentials
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {canManageRoles && (
              <Link href="/dashboard/roles">
                <Button size="sm" variant="outline">
                  <Lock className="h-3.5 w-3.5" />
                  Roles &amp; Permissions
                </Button>
              </Link>
            )}
            <Button size="sm" onClick={openNew}>
              <Plus className="h-4 w-4" />
              Create User
            </Button>
          </div>
        </div>

        <StatStrip
          items={[
            { label: 'Total Users', value: items.length, sub: 'CRM staff accounts', icon: Users, tone: 'navy' },
            { label: 'Active Accounts', value: items.filter((u) => u.status === 'active').length, sub: 'Enabled access', icon: CheckCircle2, tone: 'emerald' },
            { label: 'Administrators', value: items.filter((u) => u.role === 'superadmin' || u.role === 'admin').length, sub: 'Admin & SuperAdmin', icon: ShieldCheck, tone: 'orange' },
            { label: 'Sales & CRM', value: items.filter((u) => u.role === 'salescrm' || u.role === 'crmuser').length, sub: 'Sales team', icon: Briefcase, tone: 'royal' },
          ]}
        />

        <Card>
          <CardContent className="p-5 space-y-4">
            {rolePerms.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/30 px-3.5 py-2.5 text-xs">
                <span className="font-bold text-muted-foreground mr-1">Logins by Role:</span>
                {rolePerms.map((rp) => {
                  const cnt = roleCounts[rp.role] || { total: 0, active: 0 };
                  return (
                    <span
                      key={rp.role}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 font-semibold"
                    >
                      <span>{rp.label}:</span>
                      <span className="font-extrabold text-[#142746] dark:text-white">{cnt.active}</span>
                      <span className="text-[10px] text-muted-foreground">/ {cnt.total}</span>
                    </span>
                  );
                })}
              </div>
            )}
            <DataTable
              data={items}
              columns={columns}
              exportFilename="bhumione-users"
              searchPlaceholder="Search user, email, role..."
            />
          </CardContent>
        </Card>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit User — ${editing.firstName} ${editing.lastName}` : 'Create User'}
        subtitle="4-Step Employee Onboarding & Role Assignment"
        size="xl"
        footer={
          <div className="w-full flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </Button>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              {step < STEPS.length - 1 ? (
                <Button type="button" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" form="user-wizard-form" disabled={saving}>
                  <CheckCircle2 className="h-4 w-4" />
                  {saving ? 'Saving...' : editing ? 'Update User' : 'Submit User'}
                </Button>
              )}
            </div>
          </div>
        }
      >
        {/* 4-Step Stepper */}
        <div className="mb-6 flex items-center justify-between gap-2 border-b border-border pb-4 overflow-x-auto">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className="flex items-center gap-2 text-xs font-semibold shrink-0"
            >
              <span
                className={cn(
                  'h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors',
                  step === idx
                    ? 'bg-amber-500 text-white shadow-xs'
                    : step > idx
                    ? 'bg-emerald-500 text-white'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {idx + 1}
              </span>
              <span className={step === idx ? 'text-foreground font-bold' : 'text-muted-foreground'}>
                {label}
              </span>
            </button>
          ))}
        </div>

        <form id="user-wizard-form" onSubmit={handleSave} className="space-y-4">
          {step === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
              <label className="md:row-span-2 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-6 cursor-pointer hover:border-amber-500 text-center h-full min-h-[140px]">
                <UploadCloud className="h-7 w-7 text-amber-600 mb-1.5" />
                <span className="text-xs font-semibold">
                  {form.image ? 'Photo Selected' : 'Drag & drop photo or click'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const fd = new FormData();
                    fd.append('file', f);
                    const res = await apiFetch<{ url: string }>('/properties/upload', {
                      method: 'POST',
                      body: fd,
                    }).catch(() => null);
                    if (res?.url) setForm((prev) => ({ ...prev, image: res.url }));
                  }}
                />
              </label>

              <div>
                <label className="block text-xs font-semibold mb-1">First Name *</label>
                <Input
                  required
                  placeholder="First Name"
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Last Name *</label>
                <Input
                  required
                  placeholder="Last Name"
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Mobile *</label>
                <Input
                  required
                  placeholder="Mobile"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email *</label>
                <Input
                  type="email"
                  required
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Designation *</label>
                <Input
                  required
                  placeholder="Designation"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Employee Code</label>
                <Input
                  placeholder="EMP-001"
                  value={form.empcode}
                  onChange={(e) => setForm({ ...form, empcode: e.target.value })}
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">House No and Street</label>
                <Input
                  placeholder="Enter street"
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Sector / Town</label>
                <Input
                  placeholder="Enter town"
                  value={form.town}
                  onChange={(e) => setForm({ ...form, town: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Address Type</label>
                <select
                  value={form.addressType}
                  onChange={(e) => setForm({ ...form, addressType: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                >
                  <option value="Residential">Residential</option>
                  <option value="Office">Office</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Owner Type</label>
                <select
                  value={form.ownerType}
                  onChange={(e) => setForm({ ...form, ownerType: e.target.value })}
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                >
                  <option value="LandOwner">LandOwner</option>
                  <option value="Tenant">Tenant</option>
                </select>
              </div>
              <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">State</label>
                  <select
                    value={form.stateId}
                    onChange={(e) => setForm({ ...form, stateId: e.target.value, cityId: '' })}
                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                  >
                    <option value="">Select State</option>
                    {masters?.states.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">City</label>
                  <select
                    value={form.cityId}
                    onChange={(e) => setForm({ ...form, cityId: e.target.value })}
                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                  >
                    <option value="">Select City</option>
                    {filteredCities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.city}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Pincode</label>
                  <Input
                    placeholder="Enter pincode"
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Select Role *</label>
                <select
                  value={form.customRole || form.role}
                  onChange={(e) => {
                    const val = e.target.value;
                    const found = rolePerms.find((rp) => rp.role === val);
                    if (found) {
                      setForm({
                        ...form,
                        role: found.baseRole || (val as UserItem['role']),
                        customRole: found.isSystem === false ? found.role : '',
                      });
                    } else {
                      setForm({
                        ...form,
                        role: val as UserItem['role'],
                        customRole: '',
                      });
                    }
                  }}
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                >
                  {rolePerms.length > 0 ? (
                    rolePerms.map((rp) => (
                      <option key={rp.role} value={rp.role}>
                        {rp.label} {rp.isSystem === false ? '(Custom)' : ''}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="superadmin">Super Admin</option>
                      <option value="admin">Admin</option>
                      <option value="salescrm">Sales Executive</option>
                      <option value="crmuser">CRM User</option>
                      <option value="guest">Guest</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Account Status</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as UserItem['status'] })
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  {editing ? 'New Password (optional)' : 'Password (default: Bhumi@123)'}
                </label>
                <Input
                  type="password"
                  placeholder="Enter password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Confirm Password</label>
                <Input
                  type="password"
                  placeholder="Confirm password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                />
              </div>
            </div>
          )}
        </form>
      </Modal>
    </AdminShell>
  );
}
