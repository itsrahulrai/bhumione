'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Settings, Plus, Pencil, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import { cn } from '@/lib/utils';
import {
  ProjectSettingModal,
  BuilderModal,
  BankDetailModal,
  EmailConfigModal,
  ReminderModal,
  LetterTermModal,
  PaymentPlanModal,
  StageModal,
  type PropertyOpt,
  type TowerOpt,
  type ProjectSettingItem,
  type BuilderItem,
  type BankDetailItem,
  type CallReminderItem,
  type LetterTermItem,
  type PaymentPlanItem,
  type PaymentPlanStageItem,
} from '@/components/settings/SettingsModals';

interface ApplicationSettingsData {
  paymentPlans: PaymentPlanItem[];
  bankDetails: BankDetailItem[];
  builders: BuilderItem[];
  projectSettings: ProjectSettingItem[];
  letterTerms: LetterTermItem[];
  callReminders: CallReminderItem[];
  customers: Array<{
    id: number;
    name: string;
    mobile: string;
    plotNumber: number;
    city: string;
    agentname: string;
  }>;
}

const TABS = [
  { id: 'project', label: 'Project Setting' },
  { id: 'application', label: 'Application Setting' },
  { id: 'payment-plans', label: 'Payment Plan Maintenance' },
  { id: 'banking', label: 'Booked Customers' },
] as const;

type TabId = (typeof TABS)[number]['id'];

function SettingsInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();

  const paramTab = searchParams.get('tab') as TabId | null;
  const activeTab: TabId =
    paramTab && TABS.some((t) => t.id === paramTab) ? paramTab : 'project';

  const [data, setData] = useState<ApplicationSettingsData | null>(null);
  const [properties, setProperties] = useState<PropertyOpt[]>([]);
  const [towers, setTowers] = useState<TowerOpt[]>([]);

  // Modals
  const [psModal, setPsModal] = useState<{ open: boolean; item: ProjectSettingItem | null }>({ open: false, item: null });
  const [builderModal, setBuilderModal] = useState<{ open: boolean; item: BuilderItem | null }>({ open: false, item: null });
  const [bankModal, setBankModal] = useState<{ open: boolean; item: BankDetailItem | null }>({ open: false, item: null });
  const [emailModal, setEmailModal] = useState<{ open: boolean; item: ProjectSettingItem | null }>({ open: false, item: null });
  const [reminderModal, setReminderModal] = useState<{ open: boolean; item: CallReminderItem | null }>({ open: false, item: null });
  const [letterModal, setLetterModal] = useState<{ open: boolean; item: LetterTermItem | null }>({ open: false, item: null });
  const [planModal, setPlanModal] = useState<{ open: boolean; item: PaymentPlanItem | null }>({ open: false, item: null });
  const [stageModal, setStageModal] = useState<{ open: boolean; planId: number | null; item: PaymentPlanStageItem | null }>({
    open: false,
    planId: null,
    item: null,
  });

  async function load() {
    const [app, props, masters] = await Promise.all([
      apiFetch<ApplicationSettingsData>('/settings/application'),
      apiFetch<PropertyOpt[]>('/properties'),
      apiFetch<{ towers: TowerOpt[] }>('/settings/masters'),
    ]);
    setData(app);
    setProperties(props);
    setTowers(masters.towers);
  }

  useEffect(() => {
    load();
  }, []);

  const normalProjectSettings = useMemo(
    () => (data?.projectSettings || []).filter((s) => s.name !== 'EMAIL_CONFIG'),
    [data]
  );

  const emailConfigs = useMemo(
    () => (data?.projectSettings || []).filter((s) => s.name === 'EMAIL_CONFIG'),
    [data]
  );

  const allStages = useMemo(() => {
    return (data?.paymentPlans || []).flatMap((plan) =>
      plan.stages.map((st) => ({
        ...st,
        planName: plan.name,
      }))
    );
  }, [data]);

  const totalStagePercent = useMemo(() => {
    const plans = data?.paymentPlans || [];
    if (plans.length === 0) return 0;
    return plans[0].stages.reduce((sum, s) => sum + Number(s.percent || 0), 0);
  }, [data]);

  const planColumns: DataTableColumn<PaymentPlanItem>[] = [
    { key: 'project', header: 'Project', exportValue: (r) => r.property?.projectName || '', render: (r) => <span className="font-semibold">{r.property?.projectName || 'Global'}</span> },
    { key: 'name', header: 'Name', sortable: true, sortValue: (r) => r.name, exportValue: (r) => r.name, render: (r) => <span className="font-bold">{r.name}</span> },
    { key: 'code', header: 'Code', exportValue: (r) => r.code, render: (r) => <span className="font-mono text-xs">{r.code}</span> },
    {
      key: 'isDefault',
      header: 'Is Default',
      exportValue: (r) => (r.isDefault ? 'Yes' : 'No'),
      render: (r) => <Badge variant={r.isDefault ? 'teal' : 'danger'}>{r.isDefault ? 'Yes' : 'No'}</Badge>,
    },
    {
      key: 'status',
      header: 'Status',
      exportValue: (r) => r.status,
      render: (r) => <Badge variant={r.status === 'active' ? 'success' : 'danger'}>{r.status}</Badge>,
    },
    { key: 'description', header: 'Description', exportValue: (r) => r.description || '', render: (r) => <span className="text-xs text-muted-foreground">{r.description || '—'}</span> },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button size="icon" variant="default" title="Edit Plan" onClick={() => setPlanModal({ open: true, item: r })}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            title="Delete Plan"
            onClick={async () => {
              if (!confirm(`Delete ${r.name}?`)) return;
              await apiFetch(`/payment-plans/${r.id}`, { method: 'DELETE' });
              toast({ title: 'Payment Plan Deleted' });
              load();
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="teal"
            title="Add Stage"
            onClick={() => setStageModal({ open: true, planId: r.id, item: null })}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  const stageColumns: DataTableColumn<PaymentPlanStageItem & { planName: string }>[] = [
    { key: 'planName', header: 'Master Payment', sortable: true, sortValue: (r) => r.planName, render: (r) => <span className="font-semibold">{r.planName}</span> },
    { key: 'stageName', header: 'Stage', sortable: true, sortValue: (r) => r.stageName, render: (r) => <span className="font-bold">{r.stageName}</span> },
    { key: 'description', header: 'Description', render: (r) => <span className="text-xs text-muted-foreground">{r.description || '—'}</span> },
    { key: 'percent', header: 'Percentage', render: (r) => <span className="font-semibold">{r.percent} %</span> },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge variant={r.status === 'active' ? 'info' : 'default'}>{r.status}</Badge>
      ),
    },
    { key: 'startDate', header: 'Active From', render: (r) => (r.startDate ? r.startDate.slice(0, 10) : '—') },
    { key: 'duration', header: 'Duration', render: (r) => `${r.duration} days` },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="icon"
            variant="default"
            onClick={() => setStageModal({ open: true, planId: r.paymentPlanId, item: r })}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            onClick={async () => {
              if (!confirm(`Delete stage ${r.stageName}?`)) return;
              await apiFetch(`/payment-plan-stages/${r.id}`, { method: 'DELETE' });
              toast({ title: 'Stage Deleted' });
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
        <div className="rounded-lg border border-border bg-card p-5 flex items-center gap-3">
          <div className="h-10 w-10 rounded-md bg-[#142746] text-[#F28C00] flex items-center justify-center shrink-0">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-[#142746] dark:text-white">
              Settings & Master Configuration
            </h1>
            <p className="text-xs text-muted-foreground">
              Project charges, global settings, builder GST, bank accounts, email, reminders, letters & payment plans
            </p>
          </div>
        </div>

        {/* Clean SaaS Underline Tabs */}
        <div className="border-b border-border flex flex-wrap gap-6 px-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => router.replace(`/dashboard/settings?tab=${t.id}`)}
              className={cn(
                'py-2.5 text-xs font-semibold border-b-2 transition-colors',
                activeTab === t.id
                  ? 'border-[#F28C00] text-[#142746] dark:text-white'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 1. PROJECT SETTING */}
        {activeTab === 'project' && (
          <Card className="overflow-hidden">
            <div className="bg-[#142746] border-b-2 border-[#F28C00] px-5 py-3 text-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-sm font-bold">Project Settings</h2>
                <span className="text-xs text-amber-50/95">
                  Updated Rates will not be applied on existing bookings. Only new bookings will be created with updated rates.
                </span>
              </div>
              <Button variant="teal" size="sm" onClick={() => setPsModal({ open: true, item: null })}>
                <Plus className="h-3.5 w-3.5" />
                Add
              </Button>
            </div>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-border bg-muted/40 text-[11px] font-bold uppercase text-muted-foreground">
                  <tr>
                    <th className="py-3 px-4">S.No</th>
                    <th className="py-3 px-4">Project</th>
                    <th className="py-3 px-4">Tower</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Descriptions</th>
                    <th className="py-3 px-4">Value</th>
                    <th className="py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {normalProjectSettings.map((s, idx) => (
                    <tr key={s.id} className="hover:bg-muted/30">
                      <td className="py-3 px-4 text-xs">{idx + 1}</td>
                      <td className="py-3 px-4 font-semibold">{s.property?.projectName || 'Global'}</td>
                      <td className="py-3 px-4">{s.tower?.towerName || 'All Towers'}</td>
                      <td className="py-3 px-4 font-semibold">{s.name}</td>
                      <td className="py-3 px-4 text-xs text-muted-foreground">{s.description}</td>
                      <td className="py-3 px-4 font-semibold">{s.value}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <Button size="icon" variant="default" onClick={() => setPsModal({ open: true, item: s })}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="destructive"
                            onClick={async () => {
                              if (!confirm(`Delete ${s.name}?`)) return;
                              await apiFetch(`/project-settings/${s.id}`, { method: 'DELETE' });
                              toast({ title: 'Setting Deleted' });
                              load();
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
        )}

        {/* 2. APPLICATION SETTING (Global + Builders + Bank Accounts + Email + Reminders + Letter Terms) */}
        {activeTab === 'application' && (
          <div className="space-y-6">
            {/* Global Application Setting */}
            <Card className="overflow-hidden">
              <div className="bg-[#142746] border-b-2 border-[#F28C00] px-5 py-3 text-white flex items-center gap-4">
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

            {/* Builder / Company Masters */}
            <Card className="overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold">Builder / Company Details ({data?.builders.length ?? 0})</h2>
                  <p className="text-xs text-muted-foreground">Legal entities & GST numbers mapped to projects</p>
                </div>
                <Button variant="teal" size="sm" onClick={() => setBuilderModal({ open: true, item: null })}>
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
                    {data?.builders.map((b) => (
                      <tr key={b.id} className="hover:bg-muted/30">
                        <td className="py-3 px-4 font-semibold">{b.property?.projectName || 'All'}</td>
                        <td className="py-3 px-4 font-semibold">{b.builderName}</td>
                        <td className="py-3 px-4 text-xs">{b.address}</td>
                        <td className="py-3 px-4 font-mono text-xs">{b.gstNo}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <Button size="icon" variant="default" onClick={() => setBuilderModal({ open: true, item: b })}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="destructive"
                              onClick={async () => {
                                if (!confirm(`Delete ${b.builderName}?`)) return;
                                await apiFetch(`/builders/${b.id}`, { method: 'DELETE' });
                                toast({ title: 'Company Deleted' });
                                load();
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

            {/* Bank Account Details */}
            <Card className="overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold">Bank Account Details ({data?.bankDetails.length ?? 0})</h2>
                  <p className="text-xs text-muted-foreground">Project escrow & collection bank accounts</p>
                </div>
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
                    {data?.bankDetails.map((b) => (
                      <tr key={b.id} className="hover:bg-muted/30">
                        <td className="py-3 px-4 font-semibold">{b.property?.projectName}</td>
                        <td className="py-3 px-4 font-semibold">{b.bankName}</td>
                        <td className="py-3 px-4 text-xs">{b.accountHolder}</td>
                        <td className="py-3 px-4 font-mono text-xs">{b.accountNo}</td>
                        <td className="py-3 px-4 text-xs">
                          <span className="font-mono">{b.ifscCode}</span> • {b.branchName}, {b.city}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <Button size="icon" variant="default" onClick={() => setBankModal({ open: true, item: b })}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="destructive"
                              onClick={async () => {
                                if (!confirm(`Delete ${b.bankName}?`)) return;
                                await apiFetch(`/bank-details/${b.id}`, { method: 'DELETE' });
                                toast({ title: 'Bank Account Deleted' });
                                load();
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

            {/* Email Configuration */}
            <Card className="overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold">Email Configuration Details ({emailConfigs.length})</h2>
                  <p className="text-xs text-muted-foreground">SMTP & automated notification sender per project</p>
                </div>
                <Button variant="teal" size="sm" onClick={() => setEmailModal({ open: true, item: null })}>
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
                          No email configuration added yet.
                        </td>
                      </tr>
                    ) : (
                      emailConfigs.map((ec) => {
                        let parsed: Record<string, string> = {};
                        try {
                          parsed = JSON.parse(ec.description);
                        } catch {
                          // ignore
                        }
                        return (
                          <tr key={ec.id} className="hover:bg-muted/30">
                            <td className="py-3 px-4 font-semibold">{ec.property?.projectName || 'Global'}</td>
                            <td className="py-3 px-4">{ec.value}</td>
                            <td className="py-3 px-4 text-xs font-mono">
                              {parsed.host || 'smtp'} : {parsed.port || '587'}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1.5">
                                <Button size="icon" variant="default" onClick={() => setEmailModal({ open: true, item: ec })}>
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="destructive"
                                  onClick={async () => {
                                    await apiFetch(`/project-settings/${ec.id}`, { method: 'DELETE' });
                                    toast({ title: 'Email Config Deleted' });
                                    load();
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

            {/* Call / SMS Reminders */}
            <Card className="overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold">Call & SMS Reminders ({data?.callReminders.length ?? 0})</h2>
                  <p className="text-xs text-muted-foreground">Automated follow-up & payment reminder schedules</p>
                </div>
                <Button variant="teal" size="sm" onClick={() => setReminderModal({ open: true, item: null })}>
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
                      <th className="py-3 px-4">Start / Repeat</th>
                      <th className="py-3 px-4">SMS</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {data?.callReminders.map((r) => (
                      <tr key={r.id} className="hover:bg-muted/30">
                        <td className="py-3 px-4 font-semibold">{r.property?.projectName || 'Global'}</td>
                        <td className="py-3 px-4">{r.reminderType}</td>
                        <td className="py-3 px-4 text-xs">{r.jobType}</td>
                        <td className="py-3 px-4 text-xs">Day {r.startDay} • Every {r.repeatDays}d</td>
                        <td className="py-3 px-4"><Badge variant={r.enableSms === 'active' ? 'info' : 'default'}>{r.enableSms}</Badge></td>
                        <td className="py-3 px-4"><Badge variant={r.status === 'active' ? 'success' : 'danger'}>{r.status}</Badge></td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <Button size="icon" variant="default" onClick={() => setReminderModal({ open: true, item: r })}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="destructive"
                              onClick={async () => {
                                await apiFetch(`/call-reminders/${r.id}`, { method: 'DELETE' });
                                toast({ title: 'Reminder Deleted' });
                                load();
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

            {/* Letter Terms */}
            <Card className="overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold">Letter Terms & Conditions ({data?.letterTerms.length ?? 0})</h2>
                  <p className="text-xs text-muted-foreground">Booking Letter, Demand Letter, Receipt & Schedule terms</p>
                </div>
                <Button variant="teal" size="sm" onClick={() => setLetterModal({ open: true, item: null })}>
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
                    {data?.letterTerms.map((l) => (
                      <tr key={l.id} className="hover:bg-muted/30">
                        <td className="py-3 px-4 font-semibold">{l.property?.projectName || 'Global'}</td>
                        <td className="py-3 px-4 font-semibold">{l.name}</td>
                        <td className="py-3 px-4 text-xs text-muted-foreground max-w-md truncate">{l.termsAndConditions}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <Button size="icon" variant="default" onClick={() => setLetterModal({ open: true, item: l })}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="destructive"
                              onClick={async () => {
                                await apiFetch(`/letter-terms/${l.id}`, { method: 'DELETE' });
                                toast({ title: 'Letter Terms Deleted' });
                                load();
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
          </div>
        )}

        {/* 3. PAYMENT PLAN MAINTENANCE (Screenshots 8-13) */}
        {activeTab === 'payment-plans' && (
          <div className="space-y-6">
            <Card className="overflow-hidden">
              <div className="bg-[#142746] border-b-2 border-[#F28C00] px-5 py-3 text-white flex items-center justify-between">
                <h2 className="text-sm font-bold">Master Payment Plan ({data?.paymentPlans.length ?? 0})</h2>
                <Button variant="teal" size="sm" onClick={() => setPlanModal({ open: true, item: null })}>
                  <Plus className="h-3.5 w-3.5" />
                  ADD
                </Button>
              </div>
              <CardContent className="p-5">
                <DataTable
                  data={data?.paymentPlans || []}
                  columns={planColumns}
                  exportFilename="bhumione-payment-plans"
                  searchPlaceholder="Search payment plan..."
                />
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <div className="bg-[#142746] border-b-2 border-[#F28C00] px-5 py-3 text-white flex items-center justify-between">
                <h2 className="text-sm font-bold">Associated Payment Stage ({allStages.length})</h2>
                <span className="inline-flex items-center rounded-lg bg-teal-600 px-3 py-1 text-xs font-bold text-white shadow-xs">
                  Total Percent: {totalStagePercent} %
                </span>
              </div>
              <CardContent className="p-5">
                <DataTable
                  data={allStages}
                  columns={stageColumns}
                  showExportButtons={false}
                  searchPlaceholder="Search stage..."
                />
              </CardContent>
            </Card>
          </div>
        )}

        {/* 4. BOOKED CUSTOMERS */}
        {activeTab === 'banking' && (
          <Card>
            <CardHeader>
              <CardTitle>Booked Customers ({data?.customers.length ?? 0})</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {data?.customers.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.mobile} • {c.city}
                    </p>
                  </div>
                  <Badge variant="info">Unit #{c.plotNumber}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* All 8 Settings Modals */}
      <ProjectSettingModal
        open={psModal.open}
        onClose={() => setPsModal({ open: false, item: null })}
        properties={properties}
        towers={towers}
        initial={psModal.item}
        onSaved={load}
      />
      <BuilderModal
        open={builderModal.open}
        onClose={() => setBuilderModal({ open: false, item: null })}
        properties={properties}
        initial={builderModal.item}
        onSaved={load}
      />
      <BankDetailModal
        open={bankModal.open}
        onClose={() => setBankModal({ open: false, item: null })}
        properties={properties}
        initial={bankModal.item}
        onSaved={load}
      />
      <EmailConfigModal
        open={emailModal.open}
        onClose={() => setEmailModal({ open: false, item: null })}
        properties={properties}
        initial={emailModal.item}
        onSaved={load}
      />
      <ReminderModal
        open={reminderModal.open}
        onClose={() => setReminderModal({ open: false, item: null })}
        properties={properties}
        initial={reminderModal.item}
        onSaved={load}
      />
      <LetterTermModal
        open={letterModal.open}
        onClose={() => setLetterModal({ open: false, item: null })}
        properties={properties}
        initial={letterModal.item}
        onSaved={load}
      />
      <PaymentPlanModal
        open={planModal.open}
        onClose={() => setPlanModal({ open: false, item: null })}
        properties={properties}
        initial={planModal.item}
        onSaved={load}
      />
      <StageModal
        open={stageModal.open}
        onClose={() => setStageModal({ open: false, planId: null, item: null })}
        planId={stageModal.planId}
        initial={stageModal.item}
        onSaved={load}
      />
    </AdminShell>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <AdminShell>
          <div className="py-20 text-center text-sm text-muted-foreground">Loading settings...</div>
        </AdminShell>
      }
    >
      <SettingsInner />
    </Suspense>
  );
}
