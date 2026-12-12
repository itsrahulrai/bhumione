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
  Building2,
  Globe,
  Check,
  ArrowRight,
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
  const [convertingLead, setConvertingLead] = useState(false);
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

  async function handleConvertToCustomer() {
    if (!activeLead) return;
    setConvertingLead(true);
    try {
      const res = await apiFetch<{ id: number; name: string }>(`/enquiries/${activeLead.id}/convert`, {
        method: 'POST',
      });
      toast({
        title: 'Converted to Customer',
        description: `${res.name || activeLead.firstName} is now available in the Customers / Bookings panel.`,
      });
      await Promise.all([openLeadHistory(activeLead), load(statusFilter)]);
    } catch (err) {
      toast({ title: 'Conversion Failed', description: (err as Error).message, type: 'error' });
    } finally {
      setConvertingLead(false);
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
        subtitle="360° Enterprise Lead Workspace · Profile, pipeline stage, quick outreach & audit timeline"
        size="3xl"
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] text-black dark:text-white">
              Press <kbd className="rounded border border-slate-300 dark:border-slate-600 px-1.5 py-0.5 text-[10px] font-semibold">Esc</kbd> to close
            </span>
            <Button type="button" variant="outline" onClick={() => setActiveLead(null)}>
              Close
            </Button>
          </div>
        }
      >
        {activeLead && (() => {
          const countAll = histories.length;
          const countInteractions = histories.filter((h) =>
            ['call', 'site_visit', 'whatsapp', 'email', 'note'].includes(h.actionType)
          ).length;
          const countFollowUps = histories.filter(
            (h) => h.actionType === 'follow_up' || !!h.nextFollowUp
          ).length;
          const countChanges = histories.filter((h) =>
            ['created', 'status_change', 'stage_change', 'assigned'].includes(h.actionType)
          ).length;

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
          const initials = `${activeLead.firstName?.[0] || ''}${activeLead.lastName?.[0] || ''}`.toUpperCase() || 'L';

          const tempBadge =
            activeLead.status === 'hot'
              ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800'
              : activeLead.status === 'warm'
              ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
              : 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800';

          const approvalBadge =
            activeLead.lead === 'accepted'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
              : activeLead.lead === 'rejected'
              ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800'
              : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

          const stages = [
            { key: 'pending', label: 'New / Pending' },
            { key: 'visited', label: 'Site Visited' },
            { key: 'booked', label: 'Booked / Closed' },
          ] as const;
          const activeStageIdx = Math.max(
            0,
            stages.findIndex((s) => s.key === activeLead.salesStatus)
          );

          const upcomingFollowUp = histories.find((h) => h.nextFollowUp)?.nextFollowUp;

          const setQuickFollowUp = (daysAhead: number, hour: number) => {
            const d = new Date();
            d.setDate(d.getDate() + daysAhead);
            d.setHours(hour, 0, 0, 0);
            const pad = (n: number) => String(n).padStart(2, '0');
            const formatted = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
              d.getHours()
            )}:${pad(d.getMinutes())}`;
            setActivityForm((prev) => ({ ...prev, nextFollowUp: formatted }));
          };

          return (
            <div className="space-y-3">
              {/* Top Lead Summary Card (Executive Header + Deal & Stage Footer Band) */}
              <div className="rounded-xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                {/* Upper Identity & Quick Outreach Row */}
                <div className="px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#142746] to-[#24569A] text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm ring-2 ring-[#F28C00]/25">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[15px] font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                          {activeLead.firstName} {activeLead.lastName}
                        </h3>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                            tempBadge
                          )}
                        >
                          {activeLead.status === 'hot' && <Flame className="h-2.5 w-2.5" />}
                          {activeLead.status === 'warm' && <Sun className="h-2.5 w-2.5" />}
                          {activeLead.status}
                        </span>
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold capitalize',
                            approvalBadge
                          )}
                        >
                          {activeLead.lead}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-black dark:text-white font-medium">
                        <span className="inline-flex items-center gap-1 font-semibold text-black dark:text-white tabular-nums">
                          <PhoneCall className="h-3 w-3 text-black dark:text-white" />
                          {activeLead.mobile}
                        </span>
                        <span className="inline-flex items-center gap-1 truncate text-black dark:text-white">
                          <Mail className="h-3 w-3 text-black dark:text-white shrink-0" />
                          {activeLead.email}
                        </span>
                        <span className="inline-flex items-center gap-1 text-black dark:text-white">
                          <MapPin className="h-3 w-3 text-black dark:text-white shrink-0" />
                          {activeLead.city?.city || '\u2014'}
                          {activeLead.state?.name ? `, ${activeLead.state.name}` : ''}
                        </span>
                        <span className="inline-flex items-center gap-1 text-black dark:text-white">
                          <Globe className="h-3 w-3 text-black dark:text-white shrink-0" />
                          {activeLead.sourceOfInquiry} · {activeLead.inquiryDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Contact Toolbar */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <a
                      href={`tel:${activeLead.mobile}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      Call
                    </a>
                    <a
                      href={`https://wa.me/${waNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                    <a
                      href={`mailto:${activeLead.email}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#24569A] hover:bg-[#1E4882] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Email
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(activeLead.mobile);
                        toast({ title: 'Copied', description: `${activeLead.mobile} copied.` });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 px-2.5 py-1.5 text-xs font-semibold text-black dark:text-white transition-colors"
                      title="Copy mobile number"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </button>
                    <button
                      type="button"
                      disabled={convertingLead}
                      onClick={handleConvertToCustomer}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition-colors disabled:opacity-60',
                        activeLead.salesStatus === 'booked'
                          ? 'bg-[#142746] hover:bg-[#1E3A6E]'
                          : 'bg-[#F28C00] hover:bg-[#D97706]'
                      )}
                      title="Convert this lead into a booked customer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {convertingLead
                        ? 'Converting...'
                        : activeLead.salesStatus === 'booked'
                        ? 'Customer ✓'
                        : 'Convert to Customer'}
                    </button>
                  </div>
                </div>

                {/* Lower Tinted Deal Snapshot + Pipeline Stage Band */}
                <div className="px-4 py-2.5 bg-slate-50/90 dark:bg-slate-800/40 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="h-6 w-6 rounded-md bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0">
                        <Building2 className="h-3.5 w-3.5 text-[#142746] dark:text-[#F28C00]" />
                      </span>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-white mr-1.5">
                          Property
                        </span>
                        <span className="font-bold text-black dark:text-white">
                          {activeLead.property?.projectName || '\u2014'}
                        </span>
                        {activeLead.flat?.plotName && (
                          <span className="text-black dark:text-white font-semibold">
                            {' '}· {activeLead.flat.plotName}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />

                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-white">
                        Budget
                      </span>
                      <span className="font-extrabold text-black dark:text-white tabular-nums text-[13px]">
                        {'\u20B9'}
                        {Number(activeLead.budget || 0).toLocaleString('en-IN')}
                      </span>
                    </div>

                    {upcomingFollowUp && (
                      <>
                        <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />
                        <div className="inline-flex items-center gap-1 rounded-md border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-2 py-0.5 text-[11px] font-bold">
                          <CalendarClock className="h-3 w-3" />
                          Next:{' '}
                          {new Date(upcomingFollowUp).toLocaleString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Clean Segmented Pipeline Stage Bar */}
                  <div className="inline-flex items-center gap-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-1 shadow-2xs shrink-0">
                    {stages.map((st, idx) => {
                      const isDone = idx < activeStageIdx;
                      const isCurrent = idx === activeStageIdx;
                      return (
                        <React.Fragment key={st.key}>
                          <div
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-bold transition-all',
                              isCurrent
                                ? 'bg-[#142746] text-white shadow-xs'
                                : isDone
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                                : 'bg-slate-100 text-black dark:bg-slate-800 dark:text-slate-300'
                            )}
                          >
                            <span
                              className={cn(
                                'h-4 w-4 rounded-full flex items-center justify-center text-[9px] font-extrabold shrink-0 leading-none',
                                isCurrent
                                  ? 'bg-[#F28C00] text-white'
                                  : isDone
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-300 text-black dark:bg-slate-600 dark:text-white'
                              )}
                            >
                              {isDone ? <Check className="h-2.5 w-2.5" /> : idx + 1}
                            </span>
                            <span className="whitespace-nowrap">{st.label}</span>
                          </div>
                          {idx < stages.length - 1 && (
                            <ArrowRight
                              className={cn(
                                'h-3 w-3 shrink-0',
                                idx < activeStageIdx
                                  ? 'text-emerald-600'
                                  : 'text-slate-400 dark:text-slate-500'
                              )}
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 2-Column Workspace (Fits comfortably without scrolling) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
                {/* Left Column (5 cols): Quick Owner Controls + Simple Activity Logger */}
                <div className="lg:col-span-5 space-y-3">
                  {/* Slim Owner & Approval Bar */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-card px-3 py-2 grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-black dark:text-white mb-0.5">
                        Assigned To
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
                        className="h-7 w-full rounded border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#24569A]/30 dark:bg-slate-900 dark:text-white dark:border-slate-700"
                      >
                        {masters?.users.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.firstName} {u.lastName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-black dark:text-white mb-0.5">
                        Lead Approval
                      </label>
                      <select
                        value={activeLead.lead}
                        onChange={async (e) => {
                          await apiFetch(`/enquiries/${activeLead.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ lead: e.target.value }),
                          });
                          toast({ title: 'Lead Approval Updated' });
                          await Promise.all([openLeadHistory(activeLead), load(statusFilter)]);
                        }}
                        className="h-7 w-full rounded border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-900 capitalize focus:outline-none focus:ring-2 focus:ring-[#24569A]/30 dark:bg-slate-900 dark:text-white dark:border-slate-700"
                      >
                        <option value="pending">Pending</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                  </div>

                  {/* Simple, Easy-to-Use Activity Logger */}
                  <form
                    onSubmit={handleAddHistory}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-card p-4 space-y-3.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <h4 className="text-xs font-extrabold text-[#142746] dark:text-[#F28C00] flex items-center gap-1.5">
                        <Plus className="h-3.5 w-3.5 text-[#F28C00]" />
                        Add Update / Follow-Up
                      </h4>
                      <span className="text-[11px] font-semibold text-black dark:text-white">
                        Quick log
                      </span>
                    </div>

                    {/* Segmented Activity Type Selector */}
                    <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-slate-200 bg-slate-100/90 p-1.5 dark:border-slate-700 dark:bg-slate-800">
                      {(
                        [
                          { key: 'call', label: 'Phone Call', icon: PhoneCall },
                          { key: 'site_visit', label: 'Site Visit', icon: MapPin },
                          { key: 'follow_up', label: 'Follow-Up', icon: CalendarClock },
                          { key: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
                          { key: 'email', label: 'Email', icon: Mail },
                          { key: 'note', label: 'Note', icon: StickyNote },
                        ] as const
                      ).map((t) => {
                        const Icon = t.icon;
                        const active = activityForm.actionType === t.key;
                        return (
                          <button
                            key={t.key}
                            type="button"
                            onClick={() => setActivityForm({ ...activityForm, actionType: t.key })}
                            className={cn(
                              'inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-bold transition-all',
                              active
                                ? 'bg-[#142746] text-white shadow-xs'
                                : 'text-black hover:bg-white/90 dark:text-white dark:hover:bg-slate-700'
                            )}
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0" />
                            {t.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Quick 1-Click Templates */}
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        'Called - Interested',
                        'Site Visit Scheduled',
                        'Shared Brochure & Price',
                        'No Answer - Retry',
                        'Token Discussion',
                      ].map((tpl) => {
                        const isPicked = activityForm.title === tpl;
                        return (
                          <button
                            key={tpl}
                            type="button"
                            onClick={() => setActivityForm({ ...activityForm, title: tpl })}
                            className={cn(
                              'rounded-full border px-2.5 py-1 text-[10px] font-semibold transition-colors',
                              isPicked
                                ? 'border-[#142746] bg-[#142746] text-white'
                                : 'border-slate-200 bg-slate-50 text-black hover:border-[#142746]/40 hover:bg-[#EEF2F7] dark:border-slate-700 dark:bg-slate-800 dark:text-white'
                            )}
                          >
                            + {tpl}
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-2.5">
                      <Input
                        required
                        placeholder="What happened? (or pick a quick option above)"
                        value={activityForm.title}
                        onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })}
                        className="h-9 text-xs text-black dark:text-white placeholder:text-slate-500"
                      />

                      <textarea
                        rows={2}
                        placeholder="Extra notes (optional)..."
                        value={activityForm.description}
                        onChange={(e) =>
                          setActivityForm({ ...activityForm, description: e.target.value })
                        }
                        className="w-full min-h-[56px] rounded-md border border-input bg-card px-3 py-2 text-xs text-black dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#24569A]/30"
                      />
                    </div>

                    {/* Next Follow-Up, Mood & Stage with Clear Labels */}
                    <div className="grid grid-cols-12 gap-2.5 pt-1">
                      <div className="col-span-6">
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-white">
                            Follow-Up
                          </label>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setQuickFollowUp(1, 11)}
                              className="rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold text-black dark:text-white hover:bg-slate-100"
                            >
                              Tmrw 11a
                            </button>
                            <button
                              type="button"
                              onClick={() => setQuickFollowUp(2, 11)}
                              className="rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold text-black dark:text-white hover:bg-slate-100"
                            >
                              +2d
                            </button>
                          </div>
                        </div>
                        <input
                          type="datetime-local"
                          value={activityForm.nextFollowUp}
                          onChange={(e) =>
                            setActivityForm({ ...activityForm, nextFollowUp: e.target.value })
                          }
                          className="h-9 w-full rounded-md border border-input bg-card px-2 text-[11px] font-semibold text-black dark:text-white"
                        />
                      </div>

                      <div className="col-span-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-black dark:text-white mb-1.5">
                          Mood
                        </label>
                        <select
                          aria-label="Lead Temperature"
                          value={activityForm.status}
                          onChange={(e) =>
                            setActivityForm({
                              ...activityForm,
                              status: e.target.value as 'hot' | 'warm' | 'cold',
                            })
                          }
                          className="h-9 w-full rounded-md border border-input bg-card px-2 text-xs font-semibold text-black dark:text-white"
                        >
                          <option value="hot">Hot</option>
                          <option value="warm">Warm</option>
                          <option value="cold">Cold</option>
                        </select>
                      </div>

                      <div className="col-span-3">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-black dark:text-white mb-1.5">
                          Stage
                        </label>
                        <select
                          aria-label="Sales Stage"
                          value={activityForm.salesStatus}
                          onChange={(e) =>
                            setActivityForm({
                              ...activityForm,
                              salesStatus: e.target.value as 'booked' | 'visited' | 'pending',
                            })
                          }
                          className="h-9 w-full rounded-md border border-input bg-card px-2 text-xs font-semibold text-black dark:text-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="visited">Visited</option>
                          <option value="booked">Booked</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-1">
                      <Button type="submit" size="sm" className="w-full h-10 font-bold" disabled={loggingActivity}>
                        <Send className="h-3.5 w-3.5" />
                        {loggingActivity ? 'Saving...' : 'Save Update'}
                      </Button>
                    </div>
                  </form>
                </div>

                {/* Right Column (7 cols): Clean Lead History */}
                <div className="lg:col-span-7 flex flex-col rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-card p-3.5 min-h-[410px]">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-700">
                    <h4 className="text-xs font-extrabold text-[#142746] dark:text-white">
                      Lead History
                    </h4>

                    <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/90 p-1 dark:border-slate-700 dark:bg-slate-800">
                      {(
                        [
                          { key: 'all', label: 'All', count: countAll },
                          { key: 'interactions', label: 'Calls & Visits', count: countInteractions },
                          { key: 'follow_ups', label: 'Follow-Ups', count: countFollowUps },
                          { key: 'changes', label: 'Updates', count: countChanges },
                        ] as const
                      ).map((tab) => {
                        const isActive = timelineFilter === tab.key;
                        return (
                          <button
                            key={tab.key}
                            type="button"
                            onClick={() => setTimelineFilter(tab.key)}
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-bold transition-all',
                              isActive
                                ? 'bg-[#142746] text-white shadow-xs'
                                : 'text-black hover:bg-white/90 dark:text-white dark:hover:bg-slate-700'
                            )}
                          >
                            <span>{tab.label}</span>
                            <span
                              className={cn(
                                'rounded-full px-1.5 py-0.2 text-[10px] font-extrabold tabular-nums',
                                isActive
                                  ? 'bg-white/20 text-white'
                                  : 'bg-white border border-slate-200 text-black dark:bg-slate-900 dark:border-slate-600 dark:text-white'
                              )}
                            >
                              {tab.count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {activeLead.remarks && (
                    <div className="mt-2.5 rounded border-l-2 border-[#F28C00] bg-slate-50 dark:bg-slate-900/40 px-2.5 py-1.5 text-[11px] text-black dark:text-white">
                      <span className="font-bold text-black dark:text-white mr-1.5">
                        Initial Note:
                      </span>
                      {activeLead.remarks}
                    </div>
                  )}

                  <div className="mt-3 flex-1 max-h-[365px] overflow-y-auto pr-1">
                    {historyLoading ? (
                      <div className="py-16 text-center text-xs text-slate-500 dark:text-slate-400">
                        Loading lead history...
                      </div>
                    ) : filteredHistories.length === 0 ? (
                      <div className="py-14 px-6 text-center border border-dashed border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50/50 dark:bg-slate-900/30">
                        <Clock className="h-7 w-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          No matching activity logged yet
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Use the activity logger on the left to record calls, site visits, or follow-ups.
                        </p>
                      </div>
                    ) : (
                      <div className="relative pl-6 space-y-3 before:content-[''] before:absolute before:left-[13px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-700">
                        {filteredHistories.map((h) => {
                          const meta =
                            h.actionType === 'call'
                              ? {
                                  icon: <PhoneCall className="h-3.5 w-3.5 text-emerald-600" />,
                                  ring: 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950',
                                  badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
                                  label: 'Phone Call',
                                }
                              : h.actionType === 'site_visit'
                              ? {
                                  icon: <MapPin className="h-3.5 w-3.5 text-[#24569A]" />,
                                  ring: 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950',
                                  badge: 'bg-blue-50 text-[#24569A] dark:bg-blue-950/60 dark:text-blue-300',
                                  label: 'Site Visit',
                                }
                              : h.actionType === 'follow_up'
                              ? {
                                  icon: <CalendarClock className="h-3.5 w-3.5 text-amber-600" />,
                                  ring: 'border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950',
                                  badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
                                  label: 'Follow-Up',
                                }
                              : h.actionType === 'whatsapp'
                              ? {
                                  icon: <MessageCircle className="h-3.5 w-3.5 text-[#1EBE5D]" />,
                                  ring: 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950',
                                  badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
                                  label: 'WhatsApp',
                                }
                              : h.actionType === 'email'
                              ? {
                                  icon: <Mail className="h-3.5 w-3.5 text-indigo-600" />,
                                  ring: 'border-indigo-200 bg-indigo-50 dark:border-indigo-800 dark:bg-indigo-950',
                                  badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
                                  label: 'Email',
                                }
                              : h.actionType === 'status_change' || h.actionType === 'stage_change'
                              ? {
                                  icon: <RefreshCw className="h-3.5 w-3.5 text-violet-600" />,
                                  ring: 'border-violet-200 bg-violet-50 dark:border-violet-800 dark:bg-violet-950',
                                  badge: 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
                                  label: 'Stage Update',
                                }
                              : h.actionType === 'assigned'
                              ? {
                                  icon: <UserCheck className="h-3.5 w-3.5 text-cyan-600" />,
                                  ring: 'border-cyan-200 bg-cyan-50 dark:border-cyan-800 dark:bg-cyan-950',
                                  badge: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300',
                                  label: 'Reassigned',
                                }
                              : {
                                  icon: <StickyNote className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />,
                                  ring: 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800',
                                  badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
                                  label: 'Note',
                                };

                          return (
                            <div key={h.id} className="relative">
                              <div
                                className={cn(
                                  'absolute -left-6 top-2.5 h-7 w-7 rounded-full border flex items-center justify-center shadow-2xs z-10',
                                  meta.ring
                                )}
                              >
                                {meta.icon}
                              </div>

                              <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 p-3 hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-bold', meta.badge)}>
                                      {meta.label}
                                    </span>
                                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                      {h.title}
                                    </p>
                                  </div>
                                  <span className="text-[10px] font-semibold text-black dark:text-white tabular-nums shrink-0">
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
                                  <div className="flex items-center gap-1.5 mt-2 text-[11px] font-bold">
                                    {h.oldValue && (
                                      <span className="rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 px-2 py-0.5 capitalize">
                                        {h.oldValue}
                                      </span>
                                    )}
                                    {h.oldValue && h.newValue && (
                                      <ArrowRight className="h-3 w-3 text-slate-400" />
                                    )}
                                    {h.newValue && (
                                      <span className="rounded bg-[#142746] text-white px-2 py-0.5 capitalize">
                                        {h.newValue}
                                      </span>
                                    )}
                                  </div>
                                )}

                                {h.description && (
                                  <p className="text-xs text-black dark:text-white mt-1.5 leading-relaxed">
                                    {h.description}
                                  </p>
                                )}

                                <div className="flex flex-wrap items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[10px] font-semibold text-black dark:text-white">
                                  <span>Logged by <strong className="text-black dark:text-white">{h.actorName || 'Admin'}</strong></span>
                                  {h.nextFollowUp && (
                                    <span className="inline-flex items-center gap-1 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 px-2 py-0.5 font-bold tabular-nums">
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
                        })}
                      </div>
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
