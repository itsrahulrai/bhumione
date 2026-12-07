'use client';

import React, { useEffect, useState } from 'react';
import {
  MessageSquareMore,
  Plus,
  Trash2,
  Flame,
  Sun,
  CheckCircle2,
  Clock,
  Eye,
  PhoneCall,
  MapPin,
  CalendarClock,
  StickyNote,
  Mail,
  RefreshCw,
  UserCheck,
  Send,
  Copy,
  MessageCircle,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatStrip } from '@/components/ui/stat-strip';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import { cn } from '@/lib/utils';

interface EnquiryHistoryItem {
  id: number;
  enquiryId: number;
  actorName: string | null;
  actionType: string;
  title: string;
  description: string | null;
  oldValue: string | null;
  newValue: string | null;
  nextFollowUp: string | null;
  createdAt: string;
}

interface EnquiryItem {
  id: number;
  assignId?: number;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  street?: string;
  town?: string;
  sourceOfInquiry: string;
  status: string;
  lead: string;
  salesStatus: string;
  budget: string;
  remarks?: string | null;
  inquiryDate: string;
  property: { projectName: string };
  tower?: { towerName: string } | null;
  flat?: { plotName: string; plotNumber: string } | null;
  city: { city: string };
  state?: { name: string } | null;
  assignee: { firstName: string; lastName: string };
  _count?: { histories: number };
  histories?: Array<{
    id: number;
    actionType: string;
    title: string;
    nextFollowUp: string | null;
    createdAt: string;
  }>;
}

export default function EnquiriesPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<EnquiryItem[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [activeLead, setActiveLead] = useState<EnquiryItem | null>(null);
  const [histories, setHistories] = useState<EnquiryHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [loggingActivity, setLoggingActivity] = useState(false);
  const [timelineFilter, setTimelineFilter] = useState<
    'all' | 'interactions' | 'follow_ups' | 'changes'
  >('all');
  const [activityForm, setActivityForm] = useState({
    actionType: 'call' as 'call' | 'site_visit' | 'follow_up' | 'whatsapp' | 'email' | 'note',
    title: '',
    description: '',
    nextFollowUp: '',
    status: '' as '' | 'hot' | 'warm' | 'cold',
    salesStatus: '' as '' | 'booked' | 'visited' | 'pending',
  });

  const [masters, setMasters] = useState<{
    users: Array<{ id: number; firstName: string; lastName: string }>;
    states: Array<{ id: number; name: string }>;
    cities: Array<{ id: number; city: string }>;
  } | null>(null);
  const [properties, setProperties] = useState<Array<{ id: number; projectName: string }>>([]);
  const [plots, setPlots] = useState<
    Array<{ id: number; propertyId: number | null; towerId: number | null; plotName: string }>
  >([]);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobile: '',
    sourceOfInquiry: 'Website',
    status: 'warm',
    budget: '5500000',
    propertyId: '',
    assignId: '',
    remarks: '',
  });

  async function load(status = '') {
    const data = await apiFetch<EnquiryItem[]>(`/enquiries${status ? `?status=${status}` : ''}`);
    setItems(data);
  }

  async function openLeadHistory(enquiry: EnquiryItem) {
    setActiveLead(enquiry);
    setActivityForm({
      actionType: 'call',
      title: '',
      description: '',
      nextFollowUp: '',
      status: enquiry.status as 'hot' | 'warm' | 'cold',
      salesStatus: enquiry.salesStatus as 'booked' | 'visited' | 'pending',
    });
    setHistoryLoading(true);
    try {
      const res = await apiFetch<{ enquiry: EnquiryItem; histories: EnquiryHistoryItem[] }>(
        `/enquiries/${enquiry.id}/history`
      );
      setActiveLead(res.enquiry);
      setHistories(res.histories);
    } catch {
      setHistories([]);
    } finally {
      setHistoryLoading(false);
    }
  }

  async function handleAddHistory(e: React.FormEvent) {
    e.preventDefault();
    if (!activeLead) return;
    setLoggingActivity(true);
    try {
      await apiFetch(`/enquiries/${activeLead.id}/history`, {
        method: 'POST',
        body: JSON.stringify({
          actionType: activityForm.actionType,
          title: activityForm.title,
          description: activityForm.description || undefined,
          nextFollowUp: activityForm.nextFollowUp || null,
          status: activityForm.status || undefined,
          salesStatus: activityForm.salesStatus || undefined,
        }),
      });
      toast({ title: 'Activity Logged', description: 'Lead history updated.' });
      setActivityForm((prev) => ({
        ...prev,
        title: '',
        description: '',
        nextFollowUp: '',
      }));
      await Promise.all([openLeadHistory(activeLead), load(statusFilter)]);
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message, type: 'error' });
    } finally {
      setLoggingActivity(false);
    }
  }

  useEffect(() => {
    load(statusFilter);
  }, [statusFilter]);

  useEffect(() => {
    Promise.all([
      apiFetch<typeof masters>('/settings/masters'),
      apiFetch<typeof properties>('/properties'),
      apiFetch<typeof plots>('/plots'),
    ])
      .then(([m, props, plts]) => {
        setMasters(m);
        setProperties(props);
        setPlots(plts);
        setForm((prev) => ({
          ...prev,
          propertyId: props[0] ? String(props[0].id) : '',
          assignId: m?.users[0] ? String(m.users[0].id) : '',
        }));
      })
      .catch(() => null);
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const targetPlot = plots.find((p) => String(p.propertyId) === form.propertyId) || plots[0];
    if (!targetPlot || !targetPlot.towerId || !masters) {
      toast({
        title: 'Missing Project Unit',
        description: 'Selected project needs at least one tower and unit.',
        type: 'error',
      });
      return;
    }
    setSaving(true);
    try {
      await apiFetch('/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          assignId: Number(form.assignId),
          propertyId: Number(form.propertyId),
          towerId: targetPlot.towerId,
          floorId: '1',
          flatId: targetPlot.id,
          street: 'NA',
          town: 'NA',
          stateId: masters.states[0]?.id || 1,
          cityId: masters.cities[0]?.id || 1,
          inquiryDate: new Date().toISOString().slice(0, 10),
        }),
      });
      toast({ title: 'Enquiry Created' });
      setModalOpen(false);
      load(statusFilter);
    } catch (e) {
      toast({ title: 'Error', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  const columns: DataTableColumn<EnquiryItem>[] = [
    {
      key: 'name',
      header: 'Lead Name',
      sortable: true,
      sortValue: (r) => r.firstName,
      exportValue: (r) => `${r.firstName} ${r.lastName}`,
      render: (r) => (
        <div>
          <p className="font-bold text-black dark:text-white">
            {r.firstName} {r.lastName}
          </p>
          <p className="text-xs font-medium text-black/80 dark:text-slate-200">
            Assigned: {r.assignee?.firstName} {r.assignee?.lastName}
          </p>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      exportValue: (r) => `${r.mobile} / ${r.email}`,
      render: (r) => (
        <div>
          <p className="font-semibold text-black dark:text-white tabular-nums">{r.mobile}</p>
          <p className="text-xs font-medium text-black dark:text-slate-200">{r.email}</p>
        </div>
      ),
    },
    {
      key: 'property',
      header: 'Project',
      exportValue: (r) => r.property?.projectName || '',
      render: (r) => (
        <span className="font-semibold text-black dark:text-white">
          {r.property?.projectName || '\u2014'} ({r.city?.city || '\u2014'})
        </span>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      exportValue: (r) => r.sourceOfInquiry,
      render: (r) => (
        <span className="inline-flex items-center rounded-[3px] border border-slate-200 bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-semibold text-[#142746] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200">
          {r.sourceOfInquiry}
        </span>
      ),
    },
    {
      key: 'budget',
      header: 'Budget',
      exportValue: (r) => r.budget,
      render: (r) => (
        <span className="font-bold text-black dark:text-white tabular-nums">
          {'\u20B9'}{Number(r.budget || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Temperature',
      exportValue: (r) => r.status,
      render: (r) => (
        <select
          value={r.status}
          onChange={async (e) => {
            await apiFetch(`/enquiries/${r.id}`, {
              method: 'PATCH',
              body: JSON.stringify({ status: e.target.value }),
            });
            toast({ title: 'Lead Updated' });
            load(statusFilter);
          }}
          className={cn(
            'h-7 rounded-[3px] border px-2 text-xs font-bold capitalize focus:outline-none',
            r.status === 'hot'
              ? 'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-700'
              : r.status === 'warm'
              ? 'bg-amber-50 text-[#9A3412] border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700'
              : 'bg-sky-50 text-[#142746] border-sky-300 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-700'
          )}
        >
          <option value="hot">Hot</option>
          <option value="warm">Warm</option>
          <option value="cold">Cold</option>
        </select>
      ),
    },
    {
      key: 'salesStatus',
      header: 'Sales Stage',
      exportValue: (r) => r.salesStatus,
      render: (r) => {
        const stage = r.salesStatus?.toLowerCase() || 'pending';
        const label = stage.charAt(0).toUpperCase() + stage.slice(1);
        const cls =
          stage === 'booked'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700/60'
            : stage === 'visited'
            ? 'bg-sky-50 text-[#142746] border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-700/60'
            : 'bg-amber-50 text-[#9A3412] border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700/60';
        const dot =
          stage === 'booked'
            ? 'bg-emerald-500'
            : stage === 'visited'
            ? 'bg-[#24569A]'
            : 'bg-[#F28C00]';
        return (
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 text-[11px] font-bold tracking-wide leading-none whitespace-nowrap',
              cls
            )}
          >
            {stage === 'booked' ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : stage === 'pending' ? (
              <Clock className="h-3.5 w-3.5 text-[#D97706] dark:text-amber-400 shrink-0" />
            ) : (
              <span className={cn('h-2 w-2 rounded-full shrink-0', dot)} />
            )}
            {label}
          </span>
        );
      },
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="icon"
            variant="outline"
            title="View Lead Details & Activity History"
            onClick={() => openLeadHistory(r)}
          >
            <Eye className="h-3.5 w-3.5 text-[#142746] dark:text-white" />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            onClick={async () => {
              if (!confirm(`Delete enquiry from ${r.firstName}?`)) return;
              await apiFetch(`/enquiries/${r.id}`, { method: 'DELETE' });
              toast({ title: 'Enquiry Deleted' });
              load(statusFilter);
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
              <MessageSquareMore className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[#142746] dark:text-white">
                Sales Inquiry & Leads
              </h1>
              <p className="text-xs font-medium text-[#24569A] dark:text-sky-300">
                Track hot, warm & cold leads, assign executives, and monitor conversions
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-md border border-input bg-[#F5F7FB] dark:bg-card px-3 text-xs font-semibold text-foreground focus:outline-none"
            >
              <option value="">All Temperatures</option>
              <option value="hot">Hot</option>
              <option value="warm">Warm</option>
              <option value="cold">Cold</option>
            </select>
            <Button size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              New Enquiry
            </Button>
          </div>
        </div>

        <StatStrip
          items={[
            { label: 'Total Enquiries', value: items.length, sub: 'All leads', icon: MessageSquareMore, tone: 'navy' },
            { label: 'Hot Leads', value: items.filter((e) => e.status === 'hot').length, sub: 'High priority', icon: Flame, tone: 'rose' },
            { label: 'Warm Leads', value: items.filter((e) => e.status === 'warm').length, sub: 'In follow-up', icon: Sun, tone: 'orange' },
            { label: 'Booked', value: items.filter((e) => e.salesStatus === 'booked').length, sub: 'Converted', icon: CheckCircle2, tone: 'emerald' },
          ]}
        />

        <Card>
          <CardContent className="p-5">
            <DataTable
              data={items}
              columns={columns}
              exportFilename="bhumione-enquiries"
              searchPlaceholder="Search lead, mobile, project..."
            />
          </CardContent>
        </Card>
      </div>

      <Modal
        open={!!activeLead}
        onClose={() => setActiveLead(null)}
        title={
          activeLead
            ? `Lead #${activeLead.id} — ${activeLead.firstName} ${activeLead.lastName}`
            : 'Lead History'
        }
        subtitle="Complete 360° lead profile, quick actions, follow-ups, and chronological activity history"
        size="2xl"
        footer={
          <Button type="button" variant="outline" onClick={() => setActiveLead(null)}>
            Close
          </Button>
        }
      >
        {activeLead && (() => {
          const filteredHistories = histories.filter((h) => {
            if (timelineFilter === 'all') return true;
            if (timelineFilter === 'interactions') {
              return ['call', 'site_visit', 'whatsapp', 'email', 'note'].includes(h.actionType);
            }
            if (timelineFilter === 'follow_ups') {
              return h.actionType === 'follow_up' || !!h.nextFollowUp;
            }
            return ['created', 'status_change', 'stage_change', 'assigned'].includes(h.actionType);
          });

          const cleanMobile = activeLead.mobile.replace(/\D/g, '');
          const waNumber = cleanMobile.length === 10 ? `91${cleanMobile}` : cleanMobile;

          return (
            <div className="space-y-4">
              {/* Top Lead Summary Strip + Quick Contact Actions */}
              <div className="rounded-[4px] bg-[#142746] text-white p-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                      Interested In
                    </p>
                    <p className="text-xs font-extrabold text-[#F28C00] mt-0.5 truncate">
                      {activeLead.property?.projectName || '\u2014'}
                    </p>
                    <p className="text-[11px] text-slate-200 truncate">
                      {activeLead.flat?.plotName || '\u2014'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                      Budget
                    </p>
                    <p className="text-sm font-extrabold text-white mt-0.5 tabular-nums">
                      {'\u20B9'}
                      {Number(activeLead.budget || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                      Temp / Stage
                    </p>
                    <p className="text-xs font-bold text-white mt-1 capitalize">
                      {activeLead.status} / {activeLead.salesStatus}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                      Assigned To
                    </p>
                    <p className="text-xs font-bold text-white mt-1 truncate">
                      {activeLead.assignee?.firstName} {activeLead.assignee?.lastName}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <a
                    href={`tel:${activeLead.mobile}`}
                    className="inline-flex items-center gap-1 rounded-[3px] bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors"
                  >
                    <PhoneCall className="h-3 w-3" />
                    Call
                  </a>
                  <a
                    href={`https://wa.me/${waNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-[3px] bg-[#25D366] hover:bg-[#1EBE5D] px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors"
                  >
                    <MessageCircle className="h-3 w-3" />
                    WhatsApp
                  </a>
                  <a
                    href={`mailto:${activeLead.email}`}
                    className="inline-flex items-center gap-1 rounded-[3px] bg-[#24569A] hover:bg-[#1E4882] px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors"
                  >
                    <Mail className="h-3 w-3" />
                    Email
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(activeLead.mobile);
                      toast({ title: 'Copied', description: `${activeLead.mobile} copied.` });
                    }}
                    className="inline-flex items-center gap-1 rounded-[3px] bg-white/15 hover:bg-white/25 px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors"
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left Column: Profile + Assignment + Log Activity Form */}
                <div className="lg:col-span-6 space-y-3">
                  {/* Lead Profile + Quick Reassign */}
                  <div className="rounded-[4px] border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900/50 p-3 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div>
                        <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">
                          Mobile
                        </p>
                        <p className="font-bold text-black dark:text-white tabular-nums">
                          {activeLead.mobile}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">
                          Email
                        </p>
                        <p className="font-semibold text-black dark:text-white break-all">
                          {activeLead.email}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">
                          Source & Date
                        </p>
                        <p className="font-bold text-black dark:text-white">
                          {activeLead.sourceOfInquiry} ({activeLead.inquiryDate})
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">
                          City / Location
                        </p>
                        <p className="font-semibold text-black dark:text-white">
                          {activeLead.city?.city || '\u2014'}
                          {activeLead.state?.name ? `, ${activeLead.state.name}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-black/70 dark:text-slate-300 mb-1">
                          Reassign Executive
                        </label>
                        <select
                          value={activeLead.assignId ? String(activeLead.assignId) : ''}
                          onChange={async (e) => {
                            const newAssignId = Number(e.target.value);
                            if (!newAssignId) return;
                            await apiFetch(`/enquiries/${activeLead.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ assignId: newAssignId }),
                            });
                            toast({ title: 'Executive Reassigned' });
                            await Promise.all([openLeadHistory(activeLead), load(statusFilter)]);
                          }}
                          className="h-8 w-full rounded-[3px] border border-slate-300 bg-white px-2 text-xs font-semibold text-black dark:bg-slate-900 dark:text-white dark:border-slate-700"
                        >
                          {masters?.users.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.firstName} {u.lastName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-black/70 dark:text-slate-300 mb-1">
                          Lead Approval
                        </label>
                        <select
                          value={activeLead.lead}
                          onChange={async (e) => {
                            await apiFetch(`/enquiries/${activeLead.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ lead: e.target.value }),
                            });
                            toast({ title: 'Lead Qualification Updated' });
                            await Promise.all([openLeadHistory(activeLead), load(statusFilter)]);
                          }}
                          className="h-8 w-full rounded-[3px] border border-slate-300 bg-white px-2 text-xs font-semibold text-black capitalize dark:bg-slate-900 dark:text-white dark:border-slate-700"
                        >
                          <option value="pending">Pending</option>
                          <option value="accepted">Accepted</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Log New Activity Form */}
                  <form
                    onSubmit={handleAddHistory}
                    className="rounded-[4px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-card p-3.5 space-y-2.5"
                  >
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#142746] dark:text-[#F28C00]">
                      Log New Activity / Follow-Up
                    </h4>

                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { key: 'call', label: 'Phone Call' },
                          { key: 'site_visit', label: 'Site Visit' },
                          { key: 'follow_up', label: 'Follow-Up' },
                          { key: 'whatsapp', label: 'WhatsApp' },
                          { key: 'email', label: 'Email' },
                          { key: 'note', label: 'Note' },
                        ] as const
                      ).map((t) => (
                        <button
                          key={t.key}
                          type="button"
                          onClick={() => setActivityForm({ ...activityForm, actionType: t.key })}
                          className={cn(
                            'rounded-[3px] px-2.5 py-1 text-[11px] font-semibold border transition-colors',
                            activityForm.actionType === t.key
                              ? 'bg-[#142746] text-white border-[#142746]'
                              : 'bg-[#F8FAFC] text-black border-slate-200 hover:bg-[#EEF2F7] dark:bg-slate-800 dark:text-white dark:border-slate-700'
                          )}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    {/* Quick 1-Click Templates */}
                    <div className="flex flex-wrap gap-1">
                      {[
                        'Called - Interested',
                        'Site Visit Scheduled',
                        'Shared Brochure & Price',
                        'No Answer - Retry',
                        'Token Discussion',
                      ].map((tpl) => (
                        <button
                          key={tpl}
                          type="button"
                          onClick={() => setActivityForm({ ...activityForm, title: tpl })}
                          className="rounded-[2px] bg-[#EEF2F7] hover:bg-[#DCE4F0] text-[#142746] px-2 py-0.5 text-[10px] font-semibold transition-colors dark:bg-slate-800 dark:text-slate-200"
                        >
                          + {tpl}
                        </button>
                      ))}
                    </div>

                    <Input
                      required
                      placeholder="Activity summary (or pick a quick template above)..."
                      value={activityForm.title}
                      onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })}
                    />

                    <textarea
                      rows={2}
                      placeholder="Detailed notes / client feedback (optional)..."
                      value={activityForm.description}
                      onChange={(e) =>
                        setActivityForm({ ...activityForm, description: e.target.value })
                      }
                      className="w-full rounded-md border border-input bg-card px-3 py-2 text-xs text-black dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[#24569A]"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-black/70 dark:text-slate-300 mb-1">
                          Next Follow-Up
                        </label>
                        <input
                          type="datetime-local"
                          value={activityForm.nextFollowUp}
                          onChange={(e) =>
                            setActivityForm({ ...activityForm, nextFollowUp: e.target.value })
                          }
                          className="h-8 w-full rounded-md border border-input bg-card px-2 text-[11px] font-medium text-black dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-black/70 dark:text-slate-300 mb-1">
                          Temperature
                        </label>
                        <select
                          value={activityForm.status}
                          onChange={(e) =>
                            setActivityForm({
                              ...activityForm,
                              status: e.target.value as 'hot' | 'warm' | 'cold',
                            })
                          }
                          className="h-8 w-full rounded-md border border-input bg-card px-2 text-xs font-semibold text-black dark:text-white"
                        >
                          <option value="hot">Hot</option>
                          <option value="warm">Warm</option>
                          <option value="cold">Cold</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-black/70 dark:text-slate-300 mb-1">
                          Sales Stage
                        </label>
                        <select
                          value={activityForm.salesStatus}
                          onChange={(e) =>
                            setActivityForm({
                              ...activityForm,
                              salesStatus: e.target.value as 'booked' | 'visited' | 'pending',
                            })
                          }
                          className="h-8 w-full rounded-md border border-input bg-card px-2 text-xs font-semibold text-black dark:text-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="visited">Visited</option>
                          <option value="booked">Booked</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <Button type="submit" size="sm" disabled={loggingActivity}>
                        <Send className="h-3.5 w-3.5" />
                        {loggingActivity ? 'Saving...' : 'Save Activity'}
                      </Button>
                    </div>
                  </form>
                </div>

                {/* Right Column: Full Chronological Activity Timeline */}
                <div className="lg:col-span-6 flex flex-col rounded-[4px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-card p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-700">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#142746] dark:text-white">
                      Activity Timeline ({filteredHistories.length})
                    </h4>

                    <div className="flex flex-wrap gap-1">
                      {(
                        [
                          { key: 'all', label: 'All' },
                          { key: 'interactions', label: 'Calls & Visits' },
                          { key: 'follow_ups', label: 'Follow-Ups' },
                          { key: 'changes', label: 'Stage Logs' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setTimelineFilter(tab.key)}
                          className={cn(
                            'rounded-[3px] px-2 py-0.5 text-[10px] font-semibold border transition-colors',
                            timelineFilter === tab.key
                              ? 'bg-[#142746] text-white border-[#142746]'
                              : 'bg-[#F8FAFC] text-black border-slate-200 hover:bg-[#EEF2F7] dark:bg-slate-800 dark:text-white dark:border-slate-700'
                          )}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 flex-1 max-h-[430px] overflow-y-auto space-y-2 pr-1">
                    {historyLoading ? (
                      <p className="py-10 text-center text-xs text-black/70 dark:text-slate-300">
                        Loading lead history...
                      </p>
                    ) : filteredHistories.length === 0 ? (
                      <p className="py-10 text-center text-xs text-black/70 dark:text-slate-300 border border-dashed border-slate-200 rounded-[4px]">
                        No matching activity logged yet. Use the form on the left to log a call,
                        site visit, or note.
                      </p>
                    ) : (
                      filteredHistories.map((h) => {
                        const icon =
                          h.actionType === 'call' ? (
                            <PhoneCall className="h-3.5 w-3.5 text-emerald-600" />
                          ) : h.actionType === 'site_visit' ? (
                            <MapPin className="h-3.5 w-3.5 text-[#24569A]" />
                          ) : h.actionType === 'follow_up' ? (
                            <CalendarClock className="h-3.5 w-3.5 text-[#D97706]" />
                          ) : h.actionType === 'email' ? (
                            <Mail className="h-3.5 w-3.5 text-indigo-600" />
                          ) : h.actionType === 'status_change' || h.actionType === 'stage_change' ? (
                            <RefreshCw className="h-3.5 w-3.5 text-violet-600" />
                          ) : h.actionType === 'assigned' ? (
                            <UserCheck className="h-3.5 w-3.5 text-cyan-600" />
                          ) : (
                            <StickyNote className="h-3.5 w-3.5 text-[#142746] dark:text-slate-200" />
                          );

                        return (
                          <div
                            key={h.id}
                            className="rounded-[4px] border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900/50 p-3 flex items-start gap-3"
                          >
                            <div className="h-7 w-7 rounded-[3px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                              {icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-bold text-black dark:text-white">
                                  {h.title}
                                </p>
                                <span className="text-[10px] font-semibold text-black/65 dark:text-slate-300 tabular-nums">
                                  {new Date(h.createdAt).toLocaleString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>

                              {(h.oldValue || h.newValue) && (
                                <div className="flex items-center gap-1.5 mt-1 text-[11px] font-bold">
                                  {h.oldValue && (
                                    <span className="rounded-[2px] bg-slate-200 text-black px-1.5 py-0.5 capitalize">
                                      {h.oldValue}
                                    </span>
                                  )}
                                  {h.oldValue && h.newValue && <span>{'\u2192'}</span>}
                                  {h.newValue && (
                                    <span className="rounded-[2px] bg-[#142746] text-white px-1.5 py-0.5 capitalize">
                                      {h.newValue}
                                    </span>
                                  )}
                                </div>
                              )}

                              {h.description && (
                                <p className="text-xs text-black/85 dark:text-slate-200 mt-1">
                                  {h.description}
                                </p>
                              )}

                              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[10px] font-semibold text-black/65 dark:text-slate-400">
                                <span>By {h.actorName || 'Admin'}</span>
                                {h.nextFollowUp && (
                                  <span className="inline-flex items-center gap-1 rounded-[2px] bg-amber-100 text-[#9A3412] px-1.5 py-0.5 font-bold tabular-nums">
                                    <CalendarClock className="h-2.5 w-2.5" />
                                    Next Follow-Up:{' '}
                                    {new Date(h.nextFollowUp).toLocaleString('en-IN', {
                                      day: '2-digit',
                                      month: 'short',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New Sales Enquiry"
        size="md"
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="enq-form" disabled={saving}>
              {saving ? 'Saving...' : 'Save Enquiry'}
            </Button>
          </>
        }
      >
        <form id="enq-form" onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">First Name *</label>
            <Input
              required
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Last Name *</label>
            <Input
              required
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Mobile *</label>
            <Input
              required
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email *</label>
            <Input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Project</label>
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
            <label className="block text-xs font-semibold mb-1">Budget (₹)</label>
            <Input
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Source</label>
            <Input
              value={form.sourceOfInquiry}
              onChange={(e) => setForm({ ...form, sourceOfInquiry: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Lead Temperature</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              <option value="hot">Hot</option>
              <option value="warm">Warm</option>
              <option value="cold">Cold</option>
            </select>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
