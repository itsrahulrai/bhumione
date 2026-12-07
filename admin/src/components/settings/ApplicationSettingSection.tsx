'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';

export interface BuilderItem {
  id: number;
  propertyId: number | null;
  builderName: string;
  gstNo: string;
  address: string;
  property: { projectName: string } | null;
}

export interface BankItem {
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

export interface ReminderItem {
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

export interface ProjectSettingRaw {
  id: number;
  propertyId: number | null;
  name: string;
  value: string;
  description: string;
  property: { projectName: string } | null;
}

interface PropertyOpt {
  id: number;
  projectName: string;
}

export function ApplicationSettingSection({
  builders,
  bankDetails,
  reminders,
  letterTerms,
  projectSettings,
  properties,
  onReload,
}: {
  builders: BuilderItem[];
  bankDetails: BankItem[];
  reminders: ReminderItem[];
  letterTerms: LetterTermItem[];
  projectSettings: ProjectSettingRaw[];
  properties: PropertyOpt[];
  onReload: () => void;
}) {
  const { toast } = useToast();

  const [builderModal, setBuilderModal] = useState<{ open: boolean; item: BuilderItem | null }>({
    open: false,
    item: null,
  });
  const [bankModal, setBankModal] = useState<{ open: boolean; item: BankItem | null }>({
    open: false,
    item: null,
  });
  const [emailModal, setEmailModal] = useState<{ open: boolean; item: ProjectSettingRaw | null }>({
    open: false,
    item: null,
  });
  const [reminderModal, setReminderModal] = useState<{ open: boolean; item: ReminderItem | null }>({
    open: false,
    item: null,
  });
  const [letterModal, setLetterModal] = useState<{ open: boolean; item: LetterTermItem | null }>({
    open: false,
    item: null,
  });

  const emailConfigs = projectSettings.filter((s) => s.name === 'EMAIL_CONFIG');

  return (
    <div className="space-y-6">
      {/* Global Application Setting */}
      <Card className="overflow-hidden">
        <div className="bg-amber-500 px-5 py-3.5 text-white flex items-center gap-4">
          <h2 className="text-sm font-bold">Global Application Setting</h2>
          <span className="text-xs text-amber-50/90">
            All the Settings will apply globally on application level
          </span>
        </div>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-border bg-muted/40 text-[11px] font-bold uppercase text-muted-foreground">
              <tr>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              <tr>
                <td className="py-3 px-4 font-semibold">Area Measurement Unit</td>
                <td className="py-3 px-4 text-xs text-muted-foreground">
                  This setting applies globally and measurement units are measured in Sq.Ft by default
                </td>
                <td className="py-3 px-4 font-bold">Sq.Ft</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold">Default Currency</td>
                <td className="py-3 px-4 text-xs text-muted-foreground">
                  Default Currency is INR across the whole application
                </td>
                <td className="py-3 px-4 font-bold">INR</td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* 1. Builder / Company Details */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-bold">Builder Company Details ({builders.length})</h3>
          <Button
            variant="teal"
            size="sm"
            onClick={() => setBuilderModal({ open: true, item: null })}
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-border bg-muted/40 text-[11px] font-bold uppercase text-muted-foreground">
              <tr>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Company Name</th>
                <th className="py-3 px-4">Address</th>
                <th className="py-3 px-4">GST No</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {builders.map((b) => (
                <tr key={b.id} className="hover:bg-muted/30">
                  <td className="py-3 px-4 font-semibold">{b.property?.projectName || 'All'}</td>
                  <td className="py-3 px-4 font-semibold">{b.builderName}</td>
                  <td className="py-3 px-4 text-xs">{b.address}</td>
                  <td className="py-3 px-4 font-mono text-xs">{b.gstNo}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="icon"
                        variant="default"
                        onClick={() => setBuilderModal({ open: true, item: b })}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={async () => {
                          if (!confirm(`Delete ${b.builderName}?`)) return;
                          await apiFetch(`/builders/${b.id}`, { method: 'DELETE' });
                          toast({ title: 'Company Deleted' });
                          onReload();
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* 2. Bank Account Details */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-bold">Bank Account Details ({bankDetails.length})</h3>
          <Button variant="teal" size="sm" onClick={() => setBankModal({ open: true, item: null })}>
            <Plus className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-border bg-muted/40 text-[11px] font-bold uppercase text-muted-foreground">
              <tr>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Bank Name</th>
                <th className="py-3 px-4">Account Holder</th>
                <th className="py-3 px-4">Account No</th>
                <th className="py-3 px-4">IFSC / Branch</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {bankDetails.map((b) => (
                <tr key={b.id} className="hover:bg-muted/30">
                  <td className="py-3 px-4 font-semibold">{b.property?.projectName}</td>
                  <td className="py-3 px-4 font-semibold">{b.bankName}</td>
                  <td className="py-3 px-4 text-xs">{b.accountHolder}</td>
                  <td className="py-3 px-4 font-mono text-xs">{b.accountNo}</td>
                  <td className="py-3 px-4 text-xs">
                    {b.ifscCode} • {b.branchName} ({b.city})
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="icon"
                        variant="default"
                        onClick={() => setBankModal({ open: true, item: b })}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={async () => {
                          if (!confirm(`Delete bank account ${b.accountNo}?`)) return;
                          await apiFetch(`/bank-details/${b.id}`, { method: 'DELETE' });
                          toast({ title: 'Bank Account Deleted' });
                          onReload();
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* 3. Email Configuration Details */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-bold">Email Configuration Details ({emailConfigs.length})</h3>
          <Button
            variant="teal"
            size="sm"
            onClick={() => setEmailModal({ open: true, item: null })}
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-border bg-muted/40 text-[11px] font-bold uppercase text-muted-foreground">
              <tr>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Sender Email</th>
                <th className="py-3 px-4">Host / Port</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {emailConfigs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-xs text-muted-foreground">
                    No SMTP email configurations added yet.
                  </td>
                </tr>
              ) : (
                emailConfigs.map((ec) => {
                  let parsed: Record<string, string> = {};
                  try {
                    parsed = JSON.parse(ec.description || '{}');
                  } catch {
                    // ignore
                  }
                  return (
                    <tr key={ec.id} className="hover:bg-muted/30">
                      <td className="py-3 px-4 font-semibold">{ec.property?.projectName || 'Global'}</td>
                      <td className="py-3 px-4">{ec.value}</td>
                      <td className="py-3 px-4 text-xs">
                        {parsed.host || 'smtp'} : {parsed.port || '587'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="icon"
                            variant="default"
                            onClick={() => setEmailModal({ open: true, item: ec })}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="destructive"
                            onClick={async () => {
                              await apiFetch(`/project-settings/${ec.id}`, { method: 'DELETE' });
                              toast({ title: 'Email Config Deleted' });
                              onReload();
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* 4. Reminder Details */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-bold">Reminder Details ({reminders.length})</h3>
          <Button
            variant="teal"
            size="sm"
            onClick={() => setReminderModal({ open: true, item: null })}
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-border bg-muted/40 text-[11px] font-bold uppercase text-muted-foreground">
              <tr>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Reminder Type</th>
                <th className="py-3 px-4">Job Type</th>
                <th className="py-3 px-4">Start / Repeat Days</th>
                <th className="py-3 px-4">SMS</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {reminders.map((r) => (
                <tr key={r.id} className="hover:bg-muted/30">
                  <td className="py-3 px-4 font-semibold">{r.property?.projectName || 'All'}</td>
                  <td className="py-3 px-4">{r.reminderType || '—'}</td>
                  <td className="py-3 px-4">{r.jobType || '—'}</td>
                  <td className="py-3 px-4 text-xs">
                    Start: {r.startDay || '1'} • Repeat: {r.repeatDays || '7'}
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={r.enableSms === 'active' ? 'success' : 'default'}>
                      {r.enableSms}
                    </Badge>
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={r.status === 'active' ? 'success' : 'danger'}>{r.status}</Badge>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="icon"
                        variant="default"
                        onClick={() => setReminderModal({ open: true, item: r })}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={async () => {
                          await apiFetch(`/call-reminders/${r.id}`, { method: 'DELETE' });
                          toast({ title: 'Reminder Deleted' });
                          onReload();
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* 5. Letter Terms */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-bold">Letter Terms ({letterTerms.length})</h3>
          <Button
            variant="teal"
            size="sm"
            onClick={() => setLetterModal({ open: true, item: null })}
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-border bg-muted/40 text-[11px] font-bold uppercase text-muted-foreground">
              <tr>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Letter Name</th>
                <th className="py-3 px-4">Terms and Conditions</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {letterTerms.map((l) => (
                <tr key={l.id} className="hover:bg-muted/30">
                  <td className="py-3 px-4 font-semibold">{l.property?.projectName || 'All'}</td>
                  <td className="py-3 px-4 font-semibold">{l.name}</td>
                  <td className="py-3 px-4 text-xs text-muted-foreground max-w-md truncate">
                    {l.termsAndConditions}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="icon"
                        variant="default"
                        onClick={() => setLetterModal({ open: true, item: l })}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={async () => {
                          await apiFetch(`/letter-terms/${l.id}`, { method: 'DELETE' });
                          toast({ title: 'Letter Terms Deleted' });
                          onReload();
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* MODALS */}
      <BuilderModal
        open={builderModal.open}
        onClose={() => setBuilderModal({ open: false, item: null })}
        properties={properties}
        initial={builderModal.item}
        onSaved={onReload}
      />
      <BankModal
        open={bankModal.open}
        onClose={() => setBankModal({ open: false, item: null })}
        properties={properties}
        initial={bankModal.item}
        onSaved={onReload}
      />
      <EmailConfigModal
        open={emailModal.open}
        onClose={() => setEmailModal({ open: false, item: null })}
        properties={properties}
        initial={emailModal.item}
        onSaved={onReload}
      />
      <ReminderModal
        open={reminderModal.open}
        onClose={() => setReminderModal({ open: false, item: null })}
        properties={properties}
        initial={reminderModal.item}
        onSaved={onReload}
      />
      <LetterModal
        open={letterModal.open}
        onClose={() => setLetterModal({ open: false, item: null })}
        properties={properties}
        initial={letterModal.item}
        onSaved={onReload}
      />
    </div>
  );
}

function BuilderModal({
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
        toast({ title: 'Builder Company Updated' });
      } else {
        await apiFetch('/builders', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Builder Company Added' });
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
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="builder-modal-form" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </>
      }
    >
      <form id="builder-modal-form" onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Select Project</label>
          <select
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
          >
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.projectName}
              </option>
            ))}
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
          <textarea
            required
            className="flex min-h-[72px] w-full rounded-md border border-input bg-card px-3 py-2 text-sm"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
}

function BankModal({
  open,
  onClose,
  properties,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  properties: PropertyOpt[];
  initial: BankItem | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    propertyId: '',
    bankName: '',
    accountNo: '',
    accountHolder: '',
    branchName: '',
    ifscCode: '',
    city: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      propertyId: initial?.propertyId ? String(initial.propertyId) : properties[0] ? String(properties[0].id) : '',
      bankName: initial?.bankName || '',
      accountNo: initial?.accountNo || '',
      accountHolder: initial?.accountHolder || '',
      branchName: initial?.branchName || '',
      ifscCode: initial?.ifscCode || '',
      city: initial?.city || '',
    });
  }, [open, initial, properties]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, propertyId: Number(form.propertyId) };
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
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="bank-modal-form" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </>
      }
    >
      <form id="bank-modal-form" onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Select Project *</label>
            <select
              required
              value={form.propertyId}
              onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.projectName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Bank Name *</label>
            <Input required value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Account No *</label>
            <Input required value={form.accountNo} onChange={(e) => setForm({ ...form, accountNo: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Account Holder *</label>
            <Input required value={form.accountHolder} onChange={(e) => setForm({ ...form, accountHolder: e.target.value })} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Branch Name *</label>
            <Input required value={form.branchName} onChange={(e) => setForm({ ...form, branchName: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">IFSC Code *</label>
            <Input required value={form.ifscCode} onChange={(e) => setForm({ ...form, ifscCode: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">City *</label>
            <Input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
        </div>
      </form>
    </Modal>
  );
}

function EmailConfigModal({
  open,
  onClose,
  properties,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  properties: PropertyOpt[];
  initial: ProjectSettingRaw | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    propertyId: '',
    emailAddress: '',
    displayName: '',
    port: '587',
    username: '',
    password: '',
    ccEmail: '',
    requireSsl: true,
    active: true,
    mailer: 'smtp',
    host: '',
    appUrl: '',
    securityKey: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    let parsed: Record<string, unknown> = {};
    if (initial?.description) {
      try {
        parsed = JSON.parse(initial.description);
      } catch {
        // ignore
      }
    }
    setForm({
      propertyId: initial?.propertyId ? String(initial.propertyId) : properties[0] ? String(properties[0].id) : '',
      emailAddress: initial?.value || '',
      displayName: String(parsed.displayName || ''),
      port: String(parsed.port || '587'),
      username: String(parsed.username || ''),
      password: String(parsed.password || ''),
      ccEmail: String(parsed.ccEmail || ''),
      requireSsl: Boolean(parsed.requireSsl ?? true),
      active: Boolean(parsed.active ?? true),
      mailer: String(parsed.mailer || 'smtp'),
      host: String(parsed.host || ''),
      appUrl: String(parsed.appUrl || ''),
      securityKey: String(parsed.securityKey || ''),
    });
  }, [open, initial, properties]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        propertyId: form.propertyId ? Number(form.propertyId) : undefined,
        name: 'EMAIL_CONFIG',
        value: form.emailAddress,
        description: JSON.stringify(form),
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
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="email-modal-form" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </>
      }
    >
      <form id="email-modal-form" onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Select Project</label>
            <select
              value={form.propertyId}
              onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.projectName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Project Email Address *</label>
            <Input required type="email" value={form.emailAddress} onChange={(e) => setForm({ ...form, emailAddress: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email Display Name</label>
            <Input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Port Number</label>
            <Input value={form.port} onChange={(e) => setForm({ ...form, port: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Username</label>
            <Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Password</label>
            <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Default CC Email</label>
            <Input value={form.ccEmail} onChange={(e) => setForm({ ...form, ccEmail: e.target.value })} />
          </div>
          <div className="flex items-center gap-4 pt-5 text-xs font-semibold">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.requireSsl}
                onChange={(e) => setForm({ ...form, requireSsl: e.target.checked })}
                className="accent-amber-600"
              />
              Require SSL
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="accent-amber-600"
              />
              Active
            </label>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Mailer</label>
            <Input value={form.mailer} onChange={(e) => setForm({ ...form, mailer: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Host</label>
            <Input value={form.host} onChange={(e) => setForm({ ...form, host: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Application URL</label>
            <Input value={form.appUrl} onChange={(e) => setForm({ ...form, appUrl: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Your Security Key</label>
            <Input value={form.securityKey} onChange={(e) => setForm({ ...form, securityKey: e.target.value })} />
          </div>
        </div>
      </form>
    </Modal>
  );
}

function ReminderModal({
  open,
  onClose,
  properties,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  properties: PropertyOpt[];
  initial: ReminderItem | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    propertyId: '',
    reminderType: '',
    jobType: '',
    startDay: '1',
    repeatDays: '7',
    status: 'active' as 'active' | 'inactive',
    enableSms: 'active' as 'active' | 'inactive',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      propertyId: initial?.propertyId ? String(initial.propertyId) : properties[0] ? String(properties[0].id) : '',
      reminderType: initial?.reminderType || '',
      jobType: initial?.jobType || '',
      startDay: initial?.startDay || '1',
      repeatDays: initial?.repeatDays || '7',
      status: initial?.status || 'active',
      enableSms: initial?.enableSms || 'active',
    });
  }, [open, initial, properties]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        propertyId: form.propertyId ? Number(form.propertyId) : undefined,
      };
      if (initial?.id) {
        await apiFetch(`/call-reminders/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Reminder Updated' });
      } else {
        await apiFetch('/call-reminders', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Reminder Created' });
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
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="reminder-modal-form" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </>
      }
    >
      <form id="reminder-modal-form" onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Select Project</label>
          <select
            value={form.propertyId}
            onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
            className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
          >
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.projectName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Reminder Type</label>
          <Input placeholder="Payment Due / Followup" value={form.reminderType} onChange={(e) => setForm({ ...form, reminderType: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Job Type</label>
          <Input placeholder="Auto / Cron" value={form.jobType} onChange={(e) => setForm({ ...form, jobType: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Start Day</label>
          <Input type="number" value={form.startDay} onChange={(e) => setForm({ ...form, startDay: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Repeat Day</label>
          <Input type="number" value={form.repeatDays} onChange={(e) => setForm({ ...form, repeatDays: e.target.value })} />
        </div>
        <div className="flex items-center gap-4 pt-5 text-xs font-semibold">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.status === 'active'}
              onChange={(e) => setForm({ ...form, status: e.target.checked ? 'active' : 'inactive' })}
              className="accent-amber-600"
            />
            Active Status
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.enableSms === 'active'}
              onChange={(e) => setForm({ ...form, enableSms: e.target.checked ? 'active' : 'inactive' })}
              className="accent-amber-600"
            />
            Enable SMS
          </label>
        </div>
      </form>
    </Modal>
  );
}

function LetterModal({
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
      const payload = {
        propertyId: propertyId ? Number(propertyId) : undefined,
        name,
        termsAndConditions,
      };
      if (initial?.id) {
        await apiFetch(`/letter-terms/${initial.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Letter Terms Updated' });
      } else {
        await apiFetch('/letter-terms', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Letter Terms Saved' });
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
      size="md"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="letter-modal-form" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </>
      }
    >
      <form id="letter-modal-form" onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Select Project</label>
          <select
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
          >
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.projectName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Select Letter Type</label>
          <select
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
          >
            <option value="BL | Booking Letter">BL | Booking Letter</option>
            <option value="DL | Demand Letter">DL | Demand Letter</option>
            <option value="PR | Payment Receipt">PR | Payment Receipt</option>
            <option value="PS | Payment Schedule">PS | Payment Schedule</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Terms and Conditions *</label>
          <textarea
            required
            className="flex min-h-[100px] w-full rounded-md border border-input bg-card px-3 py-2 text-sm"
            placeholder="All payments must be made via cheque/RTGS/NEFT..."
            value={termsAndConditions}
            onChange={(e) => setTermsAndConditions(e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
}
