'use client';

import React, { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';

export interface PropertyOpt {
  id: number;
  projectName: string;
}

export interface TowerOpt {
  id: number;
  propertyId: number;
  towerName: string;
}

export interface ProjectSettingItem {
  id: number;
  propertyId: number | null;
  towerId: number | null;
  name: string;
  value: string;
  description: string;
  property: { projectName: string } | null;
  tower: { towerName: string } | null;
}

export interface BuilderItem {
  id: number;
  propertyId: number | null;
  builderName: string;
  gstNo: string;
  address: string;
  property: { projectName: string } | null;
}

export interface BankDetailItem {
  id: number;
  propertyId: number;
  bankName: string;
  accountNo: string;
  accountHolder: string;
  branchName: string;
  ifscCode: string;
  city: string;
  property: { projectName: string };
}

export interface CallReminderItem {
  id: number;
  propertyId: number | null;
  reminderType: string | null;
  jobType: string | null;
  startDay: string | null;
  repeatDays: string | null;
  status: 'active' | 'inactive';
  enableSms: 'active' | 'inactive';
  property: { projectName: string } | null;
}

export interface LetterTermItem {
  id: number;
  propertyId: number | null;
  name: string;
  termsAndConditions: string;
  property: { projectName: string } | null;
}

export interface PaymentPlanStageItem {
  id: number;
  paymentPlanId: number;
  stageName: string;
  percent: string;
  duration: number;
  startDate: string | null;
  startStage: boolean;
  description: string | null;
  status: 'active' | 'inactive';
}

export interface PaymentPlanItem {
  id: number;
  propertyId: number | null;
  name: string;
  code: string;
  isDefault: boolean;
  status: 'active' | 'inactive';
  description: string | null;
  property: { projectName: string } | null;
  stages: PaymentPlanStageItem[];
}

const selectCls =
  'flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
const textareaCls =
  'flex min-h-[84px] w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

// 1. Project Setting Modal
export function ProjectSettingModal({
  open,
  onClose,
  properties,
  towers,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  properties: PropertyOpt[];
  towers: TowerOpt[];
  initial: ProjectSettingItem | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [propertyId, setPropertyId] = useState('');
  const [towerId, setTowerId] = useState('');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [unit, setUnit] = useState<'Sq.Ft' | 'Lump Sum'>('Sq.Ft');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPropertyId(initial?.propertyId ? String(initial.propertyId) : properties[0] ? String(properties[0].id) : '');
    setTowerId(initial?.towerId ? String(initial.towerId) : '');
    setName(initial?.name || '');
    setDescription(initial?.description || '');
    if (initial?.value) {
      const m = initial.value.match(/(\d+(?:\.\d+)?)/);
      setAmount(m ? m[1] : initial.value);
      setUnit(initial.value.toLowerCase().includes('lump') ? 'Lump Sum' : 'Sq.Ft');
    } else {
      setAmount('');
      setUnit('Sq.Ft');
    }
  }, [open, initial, properties]);

  const filteredTowers = towers.filter((t) => !propertyId || String(t.propertyId) === propertyId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        propertyId: propertyId ? Number(propertyId) : undefined,
        towerId: towerId ? Number(towerId) : undefined,
        name,
        value: `INR. ${amount} / ${unit}`,
        description,
      };
      if (initial?.id) {
        await apiFetch(`/project-settings/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Project Setting Updated' });
      } else {
        await apiFetch('/project-settings', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Project Setting Added' });
      }
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Project Setting"
      size="md"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="ps-form" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        </>
      }
    >
      <form id="ps-form" onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Select Project</label>
          <select value={propertyId} onChange={(e) => { setPropertyId(e.target.value); setTowerId(''); }} className={selectCls}>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.projectName}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Select Tower/Block</label>
          <select value={towerId} onChange={(e) => setTowerId(e.target.value)} className={selectCls}>
            <option value="">All Towers</option>
            {filteredTowers.map((t) => <option key={t.id} value={t.id}>{t.towerName}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Display Name *</label>
          <Input required placeholder="e.g. PLC Charge" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <label className="block text-xs font-semibold mb-1">Value (INR) *</label>
            <Input required type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Unit</label>
            <select value={unit} onChange={(e) => setUnit(e.target.value as 'Sq.Ft' | 'Lump Sum')} className={selectCls}>
              <option value="Sq.Ft">Sq.Ft</option>
              <option value="Lump Sum">Lump Sum</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Description</label>
          <Input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
      </form>
    </Modal>
  );
}

// 2. Maintain Builder Company Details Modal
export function BuilderModal({
  open,
  onClose,
  properties,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  properties: PropertyOpt[];
  initial: BuilderItem | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [propertyId, setPropertyId] = useState('');
  const [builderName, setBuilderName] = useState('');
  const [gstNo, setGstNo] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPropertyId(initial?.propertyId ? String(initial.propertyId) : properties[0] ? String(properties[0].id) : '');
    setBuilderName(initial?.builderName || '');
    setGstNo(initial?.gstNo || '');
    setAddress(initial?.address || '');
  }, [open, initial, properties]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { propertyId: propertyId ? Number(propertyId) : undefined, builderName, gstNo, address };
      if (initial?.id) {
        await apiFetch(`/builders/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Builder Updated' });
      } else {
        await apiFetch('/builders', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Builder Added' });
      }
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Maintain Builder Company Details"
      size="md"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="builder-form" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        </>
      }
    >
      <form id="builder-form" onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Select Project</label>
          <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className={selectCls}>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.projectName}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Company Name *</label>
          <Input required value={builderName} onChange={(e) => setBuilderName(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">GST No *</label>
          <Input required value={gstNo} onChange={(e) => setGstNo(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Company Address *</label>
          <textarea required className={textareaCls} value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
      </form>
    </Modal>
  );
}

// 3. Maintain Bank Account Details Modal
export function BankDetailModal({
  open,
  onClose,
  properties,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  properties: PropertyOpt[];
  initial: BankDetailItem | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [propertyId, setPropertyId] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [branchName, setBranchName] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [city, setCity] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPropertyId(initial?.propertyId ? String(initial.propertyId) : properties[0] ? String(properties[0].id) : '');
    setBankName(initial?.bankName || '');
    setAccountNo(initial?.accountNo || '');
    setAccountHolder(initial?.accountHolder || '');
    setBranchName(initial?.branchName || '');
    setIfscCode(initial?.ifscCode || '');
    setCity(initial?.city || '');
  }, [open, initial, properties]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        propertyId: Number(propertyId),
        bankName,
        accountNo,
        accountHolder,
        branchName,
        ifscCode,
        city,
      };
      if (initial?.id) {
        await apiFetch(`/bank-details/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Bank Account Updated' });
      } else {
        await apiFetch('/bank-details', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Bank Account Added' });
      }
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Maintain Bank Account Details"
      size="lg"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="bank-form" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        </>
      }
    >
      <form id="bank-form" onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Select Project *</label>
            <select required value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className={selectCls}>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.projectName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Bank Name *</label>
            <Input required placeholder="HDFC Bank" value={bankName} onChange={(e) => setBankName(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Account No *</label>
            <Input required value={accountNo} onChange={(e) => setAccountNo(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Account Holder *</label>
            <Input required value={accountHolder} onChange={(e) => setAccountHolder(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Branch Name *</label>
            <Input required value={branchName} onChange={(e) => setBranchName(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">IFSC Code *</label>
            <Input required value={ifscCode} onChange={(e) => setIfscCode(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">City *</label>
            <Input required value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
        </div>
      </form>
    </Modal>
  );
}

// 4. Maintain Email Configuration Details Modal
export function EmailConfigModal({
  open,
  onClose,
  properties,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  properties: PropertyOpt[];
  initial: ProjectSettingItem | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [propertyId, setPropertyId] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [port, setPort] = useState('587');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [ccEmail, setCcEmail] = useState('');
  const [mailer, setMailer] = useState('smtp');
  const [host, setHost] = useState('');
  const [appUrl, setAppUrl] = useState('');
  const [securityKey, setSecurityKey] = useState('');
  const [requireSsl, setRequireSsl] = useState(true);
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPropertyId(initial?.propertyId ? String(initial.propertyId) : properties[0] ? String(properties[0].id) : '');
    setEmail(initial?.value || '');
    if (initial?.description) {
      try {
        const d = JSON.parse(initial.description);
        setDisplayName(d.displayName || '');
        setPort(d.port || '587');
        setUsername(d.username || '');
        setCcEmail(d.ccEmail || '');
        setMailer(d.mailer || 'smtp');
        setHost(d.host || '');
        setAppUrl(d.appUrl || '');
        setRequireSsl(Boolean(d.requireSsl ?? true));
        setActive(Boolean(d.active ?? true));
      } catch {
        // ignore
      }
    }
  }, [open, initial, properties]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        propertyId: propertyId ? Number(propertyId) : undefined,
        name: 'EMAIL_CONFIG',
        value: email,
        description: JSON.stringify({
          displayName,
          port,
          username,
          ccEmail,
          mailer,
          host,
          appUrl,
          requireSsl,
          active,
        }),
      };
      if (initial?.id) {
        await apiFetch(`/project-settings/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Email Configuration Updated' });
      } else {
        await apiFetch('/project-settings', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Email Configuration Saved' });
      }
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Maintain Email Configuration Details"
      size="2xl"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="email-form" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        </>
      }
    >
      <form id="email-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Select Project</label>
            <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className={selectCls}>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.projectName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Project Email Address *</label>
            <Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email Display Name</label>
            <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Port Number</label>
            <Input value={port} onChange={(e) => setPort(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
          <div>
            <label className="block text-xs font-semibold mb-1">Username</label>
            <Input value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Password</label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Default CC Email</label>
            <Input value={ccEmail} onChange={(e) => setCcEmail(e.target.value)} />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold pt-4 cursor-pointer">
            <input type="checkbox" checked={requireSsl} onChange={(e) => setRequireSsl(e.target.checked)} className="accent-amber-600" />
            Email Require SSL
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold pt-4 cursor-pointer">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="accent-amber-600" />
            Set Active Status
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Mailer</label>
            <Input value={mailer} onChange={(e) => setMailer(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Host</label>
            <Input value={host} onChange={(e) => setHost(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Application URL</label>
            <Input value={appUrl} onChange={(e) => setAppUrl(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Your Security Key</label>
            <Input value={securityKey} onChange={(e) => setSecurityKey(e.target.value)} />
          </div>
        </div>
      </form>
    </Modal>
  );
}

// 5. Maintain Reminder Details Modal
export function ReminderModal({
  open,
  onClose,
  properties,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  properties: PropertyOpt[];
  initial: CallReminderItem | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [propertyId, setPropertyId] = useState('');
  const [reminderType, setReminderType] = useState('Payment Due');
  const [jobType, setJobType] = useState('Daily');
  const [startDay, setStartDay] = useState('1');
  const [repeatDays, setRepeatDays] = useState('7');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [enableSms, setEnableSms] = useState<'active' | 'inactive'>('active');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPropertyId(initial?.propertyId ? String(initial.propertyId) : properties[0] ? String(properties[0].id) : '');
    setReminderType(initial?.reminderType || 'Payment Due');
    setJobType(initial?.jobType || 'Daily');
    setStartDay(initial?.startDay || '1');
    setRepeatDays(initial?.repeatDays || '7');
    setStatus(initial?.status || 'active');
    setEnableSms(initial?.enableSms || 'active');
  }, [open, initial, properties]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        propertyId: propertyId ? Number(propertyId) : undefined,
        reminderType,
        jobType,
        startDay,
        repeatDays,
        status,
        enableSms,
      };
      if (initial?.id) {
        await apiFetch(`/call-reminders/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Reminder Updated' });
      } else {
        await apiFetch('/call-reminders', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Reminder Added' });
      }
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Maintain Reminder Details"
      size="lg"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="rem-form" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        </>
      }
    >
      <form id="rem-form" onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Select Project</label>
          <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className={selectCls}>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.projectName}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Reminder Type</label>
          <Input value={reminderType} onChange={(e) => setReminderType(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Job Type</label>
          <Input value={jobType} onChange={(e) => setJobType(e.target.value)} />
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-semibold pt-5 cursor-pointer">
          <input type="checkbox" checked={status === 'active'} onChange={(e) => setStatus(e.target.checked ? 'active' : 'inactive')} className="accent-amber-600" />
          Active Status
        </label>
        <label className="inline-flex items-center gap-2 text-xs font-semibold pt-5 cursor-pointer">
          <input type="checkbox" checked={enableSms === 'active'} onChange={(e) => setEnableSms(e.target.checked ? 'active' : 'inactive')} className="accent-amber-600" />
          Enable SMS
        </label>
        <div>
          <label className="block text-xs font-semibold mb-1">Start Day</label>
          <Input value={startDay} onChange={(e) => setStartDay(e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold mb-1">Repeat Day (must less than start days)</label>
          <Input value={repeatDays} onChange={(e) => setRepeatDays(e.target.value)} />
        </div>
      </form>
    </Modal>
  );
}

// 6. Maintain Letter Terms Modal
export function LetterTermModal({
  open,
  onClose,
  properties,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  properties: PropertyOpt[];
  initial: LetterTermItem | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [propertyId, setPropertyId] = useState('');
  const [name, setName] = useState('BL | Booking Letter');
  const [termsAndConditions, setTermsAndConditions] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPropertyId(initial?.propertyId ? String(initial.propertyId) : properties[0] ? String(properties[0].id) : '');
    setName(initial?.name || 'BL | Booking Letter');
    setTermsAndConditions(initial?.termsAndConditions || '');
  }, [open, initial, properties]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { propertyId: propertyId ? Number(propertyId) : undefined, name, termsAndConditions };
      if (initial?.id) {
        await apiFetch(`/letter-terms/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Letter Terms Updated' });
      } else {
        await apiFetch('/letter-terms', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Letter Terms Added' });
      }
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Maintain Letter Terms"
      size="lg"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="letter-form" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        </>
      }
    >
      <form id="letter-form" onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Select Project</label>
          <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className={selectCls}>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.projectName}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Select Letter Type</label>
          <select value={name} onChange={(e) => setName(e.target.value)} className={selectCls}>
            <option value="BL | Booking Letter">BL | Booking Letter</option>
            <option value="DL | Demand Letter">DL | Demand Letter</option>
            <option value="PR | Payment Receipt">PR | Payment Receipt</option>
            <option value="PS | Payment Schedule">PS | Payment Schedule</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Terms and Conditions *</label>
          <textarea required className={textareaCls} value={termsAndConditions} onChange={(e) => setTermsAndConditions(e.target.value)} />
        </div>
      </form>
    </Modal>
  );
}

// 7. Maintain Master Payment Plan Modal
export function PaymentPlanModal({
  open,
  onClose,
  properties,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  properties: PropertyOpt[];
  initial: PaymentPlanItem | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [propertyId, setPropertyId] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPropertyId(initial?.propertyId ? String(initial.propertyId) : properties[0] ? String(properties[0].id) : '');
    setName(initial?.name || '');
    setCode(initial?.code || '');
    setDescription(initial?.description || '');
    setIsDefault(Boolean(initial?.isDefault));
    setStatus(initial?.status || 'active');
  }, [open, initial, properties]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { propertyId: propertyId ? Number(propertyId) : undefined, name, code, description, isDefault, status };
      if (initial?.id) {
        await apiFetch(`/payment-plans/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Payment Plan Updated' });
      } else {
        await apiFetch('/payment-plans', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Payment Plan Created' });
      }
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Maintain Master Payment Plan"
      size="lg"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="plan-form" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        </>
      }
    >
      <form id="plan-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Select Project</label>
            <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className={selectCls}>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.projectName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Name *</label>
            <Input required placeholder="Enter Name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
          <div>
            <label className="block text-xs font-semibold mb-1">Description</label>
            <textarea className={textareaCls} placeholder="Enter Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Code *</label>
              <Input required placeholder="CLP-2025-01" value={code} onChange={(e) => setCode(e.target.value)} />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} className="accent-amber-600" />
              Default Plan of Project ?
            </label>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')} className={selectCls}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </form>
    </Modal>
  );
}

// 8. Maintain Payment Plan Stage Modal
export function StageModal({
  open,
  onClose,
  planId,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  planId: number | null;
  initial: PaymentPlanStageItem | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [stageName, setStageName] = useState('');
  const [percent, setPercent] = useState('10.00');
  const [duration, setDuration] = useState('0');
  const [startDate, setStartDate] = useState('');
  const [startStage, setStartStage] = useState(false);
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStageName(initial?.stageName || '');
    setPercent(initial?.percent || '10.00');
    setDuration(String(initial?.duration ?? 0));
    setStartDate(initial?.startDate ? initial.startDate.slice(0, 10) : '');
    setStartStage(Boolean(initial?.startStage));
    setDescription(initial?.description || '');
    setStatus(initial?.status || 'active');
  }, [open, initial]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!planId) return;
    setSaving(true);
    try {
      const payload = {
        paymentPlanId: planId,
        stageName,
        percent: Number(percent),
        duration: Number(duration),
        startDate: startDate || undefined,
        startStage,
        description,
        status,
      };
      if (initial?.id) {
        await apiFetch(`/payment-plan-stages/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Stage Updated' });
      } else {
        await apiFetch('/payment-plan-stages', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Stage Added' });
      }
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Maintain Payment Plan Stage"
      size="lg"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="stage-form" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        </>
      }
    >
      <form id="stage-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Stage Name *</label>
            <Input required placeholder="Booking Amount" value={stageName} onChange={(e) => setStageName(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Percent *</label>
            <Input required type="number" step="0.01" value={percent} onChange={(e) => setPercent(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Duration (Days)</label>
            <Input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <div>
            <label className="block text-xs font-semibold mb-1">Start Date</label>
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold pt-4 cursor-pointer">
            <input type="checkbox" checked={startStage} onChange={(e) => setStartStage(e.target.checked)} className="accent-amber-600" />
            Start Stage
          </label>
          <div>
            <label className="block text-xs font-semibold mb-1">Description</label>
            <Input placeholder="Enter Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')} className={selectCls}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </form>
    </Modal>
  );
}

