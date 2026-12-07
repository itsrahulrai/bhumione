'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Users, Plus, Pencil, Trash2, UploadCloud, UserCheck, Building2, Briefcase } from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatStrip } from '@/components/ui/stat-strip';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';

interface AgentItem {
  id: number;
  agentId: string | null;
  agentType: 'individual' | 'company' | 'firm';
  agentName: string | null;
  agentFatherName: string | null;
  agentAddress: string | null;
  agentPanNo: string | null;
  agentAdhaarNo: string | null;
  agentPhone: string | null;
  agentEmail: string | null;
  agentGender: string | null;
  agentReraRegistration: string | null;
  companyName: string | null;
  authorizeDirector: string | null;
  companyAddress: string | null;
  companyEmail: string | null;
  companyMobile: string | null;
  companyPan: string | null;
  companyReraRegistration: string | null;
  firmName: string | null;
  firmEmail: string | null;
  firmMobile: string | null;
}

const emptyForm = {
  agentType: 'individual' as 'individual' | 'company' | 'firm',
  agentName: '',
  agentFatherName: '',
  agentAddress: '',
  agentPanNo: '',
  agentAdhaarNo: '',
  agentPhone: '',
  agentEmail: '',
  agentReraRegistration: '',
  agentGender: 'Male',
  companyName: '',
  authorizeDirector: '',
  companyAddress: '',
  companyPan: '',
  companyEmail: '',
  companyMobile: '',
  companyReraRegistration: '',
  firmName: '',
  firmEmail: '',
  firmMobile: '',
};

export default function AgentsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<AgentItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AgentItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  async function load() {
    const data = await apiFetch<AgentItem[]>('/agents');
    setItems(data);
  }

  useEffect(() => {
    load();
  }, []);

  const individuals = useMemo(() => items.filter((a) => a.agentType === 'individual'), [items]);
  const companies = useMemo(() => items.filter((a) => a.agentType === 'company'), [items]);
  const firms = useMemo(() => items.filter((a) => a.agentType === 'firm'), [items]);

  function openNew(type: 'individual' | 'company' | 'firm') {
    setEditing(null);
    setForm({ ...emptyForm, agentType: type });
    setModalOpen(true);
  }

  function openEdit(a: AgentItem) {
    setEditing(a);
    setForm({
      agentType: a.agentType,
      agentName: a.agentName || '',
      agentFatherName: a.agentFatherName || '',
      agentAddress: a.agentAddress || '',
      agentPanNo: a.agentPanNo || '',
      agentAdhaarNo: a.agentAdhaarNo || '',
      agentPhone: a.agentPhone || '',
      agentEmail: a.agentEmail || '',
      agentReraRegistration: a.agentReraRegistration || '',
      agentGender: a.agentGender || 'Male',
      companyName: a.companyName || '',
      authorizeDirector: a.authorizeDirector || '',
      companyAddress: a.companyAddress || '',
      companyPan: a.companyPan || '',
      companyEmail: a.companyEmail || '',
      companyMobile: a.companyMobile || '',
      companyReraRegistration: a.companyReraRegistration || '',
      firmName: a.firmName || '',
      firmEmail: a.firmEmail || '',
      firmMobile: a.firmMobile || '',
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload =
        form.agentType === 'individual'
          ? {
              agentType: 'individual',
              agentName: form.agentName,
              agentFatherName: form.agentFatherName,
              agentAddress: form.agentAddress,
              agentPanNo: form.agentPanNo,
              agentAdhaarNo: form.agentAdhaarNo,
              agentPhone: form.agentPhone,
              agentEmail: form.agentEmail || undefined,
              agentReraRegistration: form.agentReraRegistration,
              agentGender: form.agentGender,
            }
          : form.agentType === 'company'
          ? {
              agentType: 'company',
              companyName: form.companyName,
              authorizeDirector: form.authorizeDirector,
              companyAddress: form.companyAddress,
              companyPan: form.companyPan,
              companyEmail: form.companyEmail || undefined,
              companyMobile: form.companyMobile,
              companyReraRegistration: form.companyReraRegistration,
            }
          : {
              agentType: 'firm',
              firmName: form.firmName,
              firmEmail: form.firmEmail || undefined,
              firmMobile: form.firmMobile,
              companyAddress: form.companyAddress,
              companyPan: form.companyPan,
              authorizeDirector: form.authorizeDirector,
              companyReraRegistration: form.companyReraRegistration,
            };

      if (editing) {
        await apiFetch(`/agents/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        toast({ title: 'Channel Partner Updated' });
      } else {
        await apiFetch('/agents', { method: 'POST', body: JSON.stringify(payload) });
        toast({ title: 'Channel Partner Added' });
      }
      setModalOpen(false);
      load();
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number, label: string) {
    if (!confirm(`Delete ${label}?`)) return;
    await apiFetch(`/agents/${id}`, { method: 'DELETE' });
    toast({ title: 'Partner Deleted' });
    load();
  }

  const individualColumns: DataTableColumn<AgentItem>[] = [
    { key: 'id', header: 'ID', render: (r) => `#${r.id}` },
    { key: 'agentName', header: 'Agent Name', exportValue: (r) => r.agentName || '', render: (r) => <span className="font-bold">{r.agentName}</span> },
    { key: 'agentPanNo', header: 'Agent PAN No', exportValue: (r) => r.agentPanNo || '', render: (r) => <span className="font-mono text-xs">{r.agentPanNo || '—'}</span> },
    { key: 'agentAdhaarNo', header: 'Agent Aadhaar No', exportValue: (r) => r.agentAdhaarNo || '', render: (r) => <span className="font-mono text-xs">{r.agentAdhaarNo || '—'}</span> },
    { key: 'agentPhone', header: 'Phone', exportValue: (r) => r.agentPhone || '', render: (r) => r.agentPhone || '—' },
    { key: 'agentReraRegistration', header: 'RERA Reg No', exportValue: (r) => r.agentReraRegistration || '', render: (r) => <span className="font-mono text-xs">{r.agentReraRegistration || '—'}</span> },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button size="icon" variant="default" onClick={() => openEdit(r)}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button size="icon" variant="destructive" onClick={() => handleDelete(r.id, r.agentName || 'Agent')}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  const companyColumns: DataTableColumn<AgentItem>[] = [
    { key: 'id', header: 'ID', render: (r) => `#${r.id}` },
    { key: 'companyName', header: 'Company Name', exportValue: (r) => r.companyName || '', render: (r) => <span className="font-bold">{r.companyName}</span> },
    { key: 'authorizeDirector', header: 'Authorize Director', exportValue: (r) => r.authorizeDirector || '', render: (r) => r.authorizeDirector || '—' },
    { key: 'companyPan', header: 'Company PAN No', exportValue: (r) => r.companyPan || '', render: (r) => <span className="font-mono text-xs">{r.companyPan || '—'}</span> },
    { key: 'companyMobile', header: 'Mobile', exportValue: (r) => r.companyMobile || '', render: (r) => r.companyMobile || '—' },
    { key: 'companyReraRegistration', header: 'RERA Reg No', exportValue: (r) => r.companyReraRegistration || '', render: (r) => <span className="font-mono text-xs">{r.companyReraRegistration || '—'}</span> },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button size="icon" variant="default" onClick={() => openEdit(r)}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button size="icon" variant="destructive" onClick={() => handleDelete(r.id, r.companyName || 'Company')}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  const firmColumns: DataTableColumn<AgentItem>[] = [
    { key: 'id', header: 'ID', render: (r) => `#${r.id}` },
    { key: 'firmName', header: 'Firm Name', exportValue: (r) => r.firmName || '', render: (r) => <span className="font-bold">{r.firmName}</span> },
    { key: 'companyPan', header: 'Firm PAN No', exportValue: (r) => r.companyPan || '', render: (r) => <span className="font-mono text-xs">{r.companyPan || '—'}</span> },
    { key: 'authorizeDirector', header: 'Partner / Signatory', exportValue: (r) => r.authorizeDirector || '', render: (r) => r.authorizeDirector || '—' },
    { key: 'firmMobile', header: 'Mobile', exportValue: (r) => r.firmMobile || '', render: (r) => r.firmMobile || '—' },
    { key: 'companyAddress', header: 'Firm Address', exportValue: (r) => r.companyAddress || '', render: (r) => r.companyAddress || '—' },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button size="icon" variant="default" onClick={() => openEdit(r)}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button size="icon" variant="destructive" onClick={() => handleDelete(r.id, r.firmName || 'Firm')}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="rounded-lg border border-border bg-card p-5 flex items-center gap-3">
          <div className="h-10 w-10 rounded-md bg-[#142746] text-[#F28C00] flex items-center justify-center shrink-0">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-[#142746] dark:text-white">
              Channel Partners & Agents
            </h1>
            <p className="text-xs text-muted-foreground">
              Individual Brokers, Corporate Companies & Partnership Firms directory
            </p>
          </div>
        </div>

        <StatStrip
          items={[
            { label: 'Total Partners', value: items.length, sub: 'All RERA partners', icon: Users, tone: 'navy' },
            { label: 'Individuals', value: individuals.length, sub: 'Independent brokers', icon: UserCheck, tone: 'royal' },
            { label: 'Companies', value: companies.length, sub: 'Corporate agencies', icon: Building2, tone: 'orange' },
            { label: 'Partnerships', value: firms.length, sub: 'Registered firms', icon: Briefcase, tone: 'emerald' },
          ]}
        />

        {/* 1. Individual List */}
        <Card className="overflow-hidden">
          <div className="bg-[#142746] border-b-2 border-[#F28C00] px-5 py-3 text-white flex items-center justify-between">
            <h2 className="text-sm font-bold">Individual List ({individuals.length})</h2>
            <Button size="sm" onClick={() => openNew('individual')}>
              <Plus className="h-3.5 w-3.5" />
              New Individual
            </Button>
          </div>
          <CardContent className="p-5">
            <DataTable
              data={individuals}
              columns={individualColumns}
              exportFilename="bhumione-individual-agents"
              searchPlaceholder="Search individual agent..."
            />
          </CardContent>
        </Card>

        {/* 2. Company List */}
        <Card className="overflow-hidden">
          <div className="bg-[#142746] border-b-2 border-[#F28C00] px-5 py-3 text-white flex items-center justify-between">
            <h2 className="text-sm font-bold">Company List ({companies.length})</h2>
            <Button size="sm" onClick={() => openNew('company')}>
              <Plus className="h-3.5 w-3.5" />
              New Company
            </Button>
          </div>
          <CardContent className="p-5">
            <DataTable
              data={companies}
              columns={companyColumns}
              exportFilename="bhumione-company-agents"
              searchPlaceholder="Search company partner..."
            />
          </CardContent>
        </Card>

        {/* 3. Partnership List */}
        <Card className="overflow-hidden">
          <div className="bg-[#142746] border-b-2 border-[#F28C00] px-5 py-3 text-white flex items-center justify-between">
            <h2 className="text-sm font-bold">Partnership List ({firms.length})</h2>
            <Button size="sm" onClick={() => openNew('firm')}>
              <Plus className="h-3.5 w-3.5" />
              New Partnership
            </Button>
          </div>
          <CardContent className="p-5">
            <DataTable
              data={firms}
              columns={firmColumns}
              showExportButtons={false}
              searchPlaceholder="Search partnership firm..."
            />
          </CardContent>
        </Card>
      </div>

      {/* Create / Edit Agent Modal (Screenshots 9, 10, 11) */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Agent' : 'Create Agent'}
        size="2xl"
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="agent-form" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update Agent' : 'Save Agent'}
            </Button>
          </>
        }
      >
        <form id="agent-form" onSubmit={handleSave} className="space-y-5">
          <div className="flex flex-wrap items-center gap-6 text-xs font-semibold">
            <span className="text-muted-foreground">Select Agent Type:</span>
            {(
              [
                ['individual', 'Individual'],
                ['company', 'Company'],
                ['firm', 'Partnership Firm'],
              ] as const
            ).map(([val, label]) => (
              <label key={val} className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="agentType"
                  checked={form.agentType === val}
                  onChange={() => setForm({ ...form, agentType: val })}
                  className="accent-amber-600"
                />
                {label}
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border-2 border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              <UploadCloud className="h-6 w-6 text-amber-600 mx-auto mb-1" />
              Profile Image Upload (Optional)
            </div>
            <div className="rounded-xl border-2 border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              <UploadCloud className="h-6 w-6 text-amber-600 mx-auto mb-1" />
              KYC Documents Upload (PAN / Aadhaar / RERA)
            </div>
          </div>

          {form.agentType === 'individual' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Agent Name *</label>
                <Input required value={form.agentName} onChange={(e) => setForm({ ...form, agentName: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Agent Father Name</label>
                <Input value={form.agentFatherName} onChange={(e) => setForm({ ...form, agentFatherName: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Agent Address</label>
                <Input value={form.agentAddress} onChange={(e) => setForm({ ...form, agentAddress: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Agent PAN No</label>
                <Input value={form.agentPanNo} onChange={(e) => setForm({ ...form, agentPanNo: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Agent Aadhaar No</label>
                <Input value={form.agentAdhaarNo} onChange={(e) => setForm({ ...form, agentAdhaarNo: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Agent Phone No *</label>
                <Input required value={form.agentPhone} onChange={(e) => setForm({ ...form, agentPhone: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Agent Email</label>
                <Input type="email" value={form.agentEmail} onChange={(e) => setForm({ ...form, agentEmail: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">RERA Registration No</label>
                <Input value={form.agentReraRegistration} onChange={(e) => setForm({ ...form, agentReraRegistration: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Gender</label>
                <div className="flex gap-4 pt-1.5 text-xs">
                  {['Male', 'Female', 'Other'].map((g) => (
                    <label key={g} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="gender"
                        checked={form.agentGender === g}
                        onChange={() => setForm({ ...form, agentGender: g })}
                        className="accent-amber-600"
                      />
                      {g}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {form.agentType === 'company' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Company Name *</label>
                <Input required value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Authorize Director / Signatory *</label>
                <Input required value={form.authorizeDirector} onChange={(e) => setForm({ ...form, authorizeDirector: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Company Address</label>
                <Input value={form.companyAddress} onChange={(e) => setForm({ ...form, companyAddress: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Company PAN No</label>
                <Input value={form.companyPan} onChange={(e) => setForm({ ...form, companyPan: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Company Email</label>
                <Input type="email" value={form.companyEmail} onChange={(e) => setForm({ ...form, companyEmail: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Company Mobile *</label>
                <Input required value={form.companyMobile} onChange={(e) => setForm({ ...form, companyMobile: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">RERA Registration No</label>
                <Input value={form.companyReraRegistration} onChange={(e) => setForm({ ...form, companyReraRegistration: e.target.value })} />
              </div>
            </div>
          )}

          {form.agentType === 'firm' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Firm Name *</label>
                <Input required value={form.firmName} onChange={(e) => setForm({ ...form, firmName: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Firm Address</label>
                <Input value={form.companyAddress} onChange={(e) => setForm({ ...form, companyAddress: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Firm PAN No</label>
                <Input value={form.companyPan} onChange={(e) => setForm({ ...form, companyPan: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Director / Signatory Name</label>
                <Input value={form.authorizeDirector} onChange={(e) => setForm({ ...form, authorizeDirector: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Firm Email</label>
                <Input type="email" value={form.firmEmail} onChange={(e) => setForm({ ...form, firmEmail: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Firm Mobile No *</label>
                <Input required value={form.firmMobile} onChange={(e) => setForm({ ...form, firmMobile: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">RERA Registration No</label>
                <Input value={form.companyReraRegistration} onChange={(e) => setForm({ ...form, companyReraRegistration: e.target.value })} />
              </div>
            </div>
          )}
        </form>
      </Modal>
    </AdminShell>
  );
}
