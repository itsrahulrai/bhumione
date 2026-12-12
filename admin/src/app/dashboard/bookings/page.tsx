'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  BookOpenCheck,
  IndianRupee,
  Users,
  Building2,
  Search,
  LayoutGrid,
  Table2,
  Phone,
  MapPin,
  Calendar,
  Eye,
  Mail,
  MessageCircle,
  Copy,
  Edit3,
  Save,
  Clock,
  CheckCircle2,
  UserCheck,
  PhoneCall,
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

interface PlotDetail {
  id: number;
  plotName: string;
  plotNumber?: string | number;
  costPer?: string;
  status: string;
  property: { projectName: string } | null;
  tower: { towerName: string } | null;
  floor?: { floorNumber: string; floorName?: string | null } | null;
  unitCategory: {
    name: string;
    type?: string;
    superArea?: string;
    totalCost: string;
  } | null;
}

interface LinkedEnquiryHistory {
  id: number;
  actorName: string | null;
  actionType: string;
  title: string;
  description: string | null;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
}

interface LinkedEnquiry {
  id: number;
  sourceOfInquiry: string;
  status: string;
  salesStatus: string;
  budget: string;
  inquiryDate: string;
  remarks?: string | null;
  assignee?: { firstName: string; lastName: string } | null;
  histories?: LinkedEnquiryHistory[];
}

interface BookingItem {
  id: number;
  name: string;
  mobile: string;
  email: string;
  address?: string;
  city: string;
  state: string;
  pincode?: string;
  dob?: string;
  agentname: string;
  panno: string;
  plotNumber: number;
  createdAt: string;
  plot: PlotDetail | null;
  enquiry?: LinkedEnquiry | null;
}

export default function BookingsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<BookingItem[]>([]);
  const [allPlots, setAllPlots] = useState<PlotDetail[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [search, setSearch] = useState('');
  const [partnerFilter, setPartnerFilter] = useState<'all' | 'partner' | 'direct'>('all');
  const [selectedBooking, setSelectedBooking] = useState<BookingItem | null>(null);
  const [editingKyc, setEditingKyc] = useState(false);
  const [savingKyc, setSavingKyc] = useState(false);
  const [kycForm, setKycForm] = useState({
    name: '',
    mobile: '',
    email: '',
    panno: '',
    dob: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    agentname: '',
  });

  function openCustomerDetail(booking: BookingItem) {
    setSelectedBooking(booking);
    setEditingKyc(false);
    setKycForm({
      name: booking.name || '',
      mobile: booking.mobile || '',
      email: booking.email || '',
      panno: booking.panno || '',
      dob: booking.dob || '',
      address: booking.address || '',
      city: booking.city || '',
      state: booking.state || '',
      pincode: booking.pincode || '',
      agentname: booking.agentname || 'Direct',
    });
  }

  async function handleSaveKyc(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBooking) return;
    setSavingKyc(true);
    try {
      await apiFetch(`/bookings/${selectedBooking.id}`, {
        method: 'PATCH',
        body: JSON.stringify(kycForm),
      });
      toast({ title: 'Customer Updated', description: 'KYC & customer details saved.' });
      setEditingKyc(false);
      await load();
      setSelectedBooking((prev) => (prev ? { ...prev, ...kycForm } : null));
    } catch (err) {
      toast({ title: 'Error', description: (err as Error).message, type: 'error' });
    } finally {
      setSavingKyc(false);
    }
  }

  const [form, setForm] = useState({
    plotNumber: '',
    name: '',
    mobile: '',
    email: '',
    address: '',
    state: 'Rajasthan',
    city: 'Jaipur',
    pincode: '',
    dob: '',
    agentname: 'Direct',
    panno: '',
  });

  async function load() {
    const [bookings, plots] = await Promise.all([
      apiFetch<BookingItem[]>('/bookings'),
      apiFetch<PlotDetail[]>('/plots'),
    ]);
    setItems(bookings);
    setAllPlots(plots);
  }

  useEffect(() => {
    load();
  }, []);

  const availablePlots = useMemo(
    () => allPlots.filter((p) => p.status === 'Available'),
    [allPlots]
  );

  const plotLookup = useMemo(() => {
    const map = new Map<string, PlotDetail>();
    for (const p of allPlots) {
      map.set(String(p.id), p);
      if (p.plotNumber !== undefined && p.plotNumber !== null) {
        map.set(String(p.plotNumber), p);
      }
    }
    return map;
  }, [allPlots]);

  const enrichedItems = useMemo(() => {
    return items.map((b) => ({
      ...b,
      plot: b.plot || plotLookup.get(String(b.plotNumber)) || null,
    }));
  }, [items, plotLookup]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedItems.filter((r) => {
      const isDirect = !r.agentname || r.agentname === 'Direct';
      if (partnerFilter === 'direct' && !isDirect) return false;
      if (partnerFilter === 'partner' && isDirect) return false;
      if (!q) return true;
      const haystack = [
        r.name,
        r.mobile,
        r.email,
        r.city,
        r.agentname,
        r.plot?.plotName,
        r.plot?.property?.projectName,
        `#${r.id}`,
        `Unit #${r.plotNumber}`,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [enrichedItems, search, partnerFilter]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify({ ...form, plotNumber: Number(form.plotNumber) }),
      });
      toast({ title: 'Booking Confirmed', description: `Unit allotted to ${form.name}.` });
      setModalOpen(false);
      setForm({
        plotNumber: '',
        name: '',
        mobile: '',
        email: '',
        address: '',
        state: 'Rajasthan',
        city: 'Jaipur',
        pincode: '',
        dob: '',
        agentname: 'Direct',
        panno: '',
      });
      load();
    } catch (e) {
      toast({ title: 'Booking Failed', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  async function deleteBooking(r: BookingItem) {
    if (!confirm(`Delete booking for ${r.name}?`)) return;
    await apiFetch(`/bookings/${r.id}`, { method: 'DELETE' });
    toast({ title: 'Booking Removed' });
    load();
  }

  function renderPartnerTag(agentname?: string) {
    const label = agentname?.trim() || 'Direct';
    const direct = label === 'Direct';
    const initials = direct
      ? 'DR'
      : label
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() || '')
          .join('');

    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-[3px] border px-1.5 py-0.5 text-[11px] font-bold max-w-full',
          direct
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-200'
            : 'bg-[#F8FAFC] border-slate-200 text-black dark:bg-slate-800 dark:border-slate-700 dark:text-white'
        )}
      >
        <span
          className={cn(
            'h-4 w-4 rounded-[2px] text-[9px] font-extrabold text-white flex items-center justify-center shrink-0',
            direct ? 'bg-emerald-600' : 'bg-[#142746] dark:bg-[#24569A]'
          )}
        >
          {initials}
        </span>
        <span className="truncate">{label}</span>
      </span>
    );
  }

  const columns: DataTableColumn<BookingItem>[] = [
    {
      key: 'id',
      header: 'ID',
      sortable: true,
      sortValue: (r) => r.id,
      render: (r) => (
        <span className="font-bold text-black dark:text-white tabular-nums">#{r.id}</span>
      ),
    },
    {
      key: 'name',
      header: 'Customer',
      sortable: true,
      sortValue: (r) => r.name,
      exportValue: (r) => r.name,
      render: (r) => (
        <div>
          <p className="font-bold text-black dark:text-white">{r.name}</p>
          <p className="text-xs font-medium text-black dark:text-slate-200">{r.email}</p>
        </div>
      ),
    },
    {
      key: 'mobile',
      header: 'Mobile',
      exportValue: (r) => r.mobile,
      render: (r) => (
        <span className="font-semibold text-black dark:text-white tabular-nums">{r.mobile}</span>
      ),
    },
    {
      key: 'unit',
      header: 'Project & Unit',
      exportValue: (r) =>
        `${r.plot?.property?.projectName || ''} ${r.plot?.plotName || r.plotNumber}`,
      render: (r) => (
        <div>
          <p className="font-bold text-black dark:text-white">
            {r.plot?.plotName || `Unit #${r.plotNumber}`}
          </p>
          <p className="text-xs font-medium text-black dark:text-slate-200">
            {r.plot?.property?.projectName || '\u2014'}{' '}
            {r.plot?.tower ? `\u2022 ${r.plot.tower.towerName}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'cost',
      header: 'Deal Value',
      render: (r) =>
        r.plot?.unitCategory?.totalCost ? (
          <span className="font-bold tabular-nums text-black dark:text-white">
            {'\u20B9'}
            {Number(r.plot.unitCategory.totalCost).toLocaleString('en-IN')}
          </span>
        ) : (
          '\u2014'
        ),
    },
    {
      key: 'agentname',
      header: 'Channel Partner',
      exportValue: (r) => r.agentname || 'Direct',
      render: (r) => renderPartnerTag(r.agentname),
    },
    {
      key: 'city',
      header: 'City',
      exportValue: (r) => r.city,
      render: (r) => <span className="font-semibold text-black dark:text-white">{r.city}</span>,
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="icon"
            variant="outline"
            title={`View details for ${r.name}`}
            onClick={() => openCustomerDetail(r)}
          >
            <Eye className="h-3.5 w-3.5 text-[#142746] dark:text-white" />
          </Button>
          <Button size="icon" variant="destructive" onClick={() => deleteBooking(r)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  const totalDealValue = useMemo(
    () =>
      enrichedItems.reduce((s, b) => s + Number(b.plot?.unitCategory?.totalCost || 0), 0),
    [enrichedItems]
  );

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="rounded-lg border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-md bg-[#142746] text-[#F28C00] flex items-center justify-center shrink-0">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[#142746] dark:text-white">
                Unit Bookings & Allotments
              </h1>
              <p className="text-xs font-medium text-[#24569A] dark:text-sky-300">
                Manage customer unit bookings, PAN KYC details, and channel partner attribution
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-md border border-border bg-[#F5F7FB] dark:bg-muted/40 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-2.5 h-8 text-xs font-semibold transition-colors',
                  viewMode === 'cards'
                    ? 'bg-[#142746] text-white shadow-xs'
                    : 'text-[#142746] dark:text-slate-200 hover:bg-white dark:hover:bg-muted'
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Register
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-2.5 h-8 text-xs font-semibold transition-colors',
                  viewMode === 'table'
                    ? 'bg-[#142746] text-white shadow-xs'
                    : 'text-[#142746] dark:text-slate-200 hover:bg-white dark:hover:bg-muted'
                )}
              >
                <Table2 className="h-3.5 w-3.5" />
                Table
              </button>
            </div>

            <Button size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              New Booking
            </Button>
          </div>
        </div>

        <StatStrip
          items={[
            {
              label: 'Total Bookings',
              value: enrichedItems.length,
              sub: 'Allotted units',
              icon: BookOpenCheck,
              tone: 'navy',
            },
            {
              label: 'Total Deal Value',
              value: `\u20B9${totalDealValue.toLocaleString('en-IN')}`,
              sub: 'Booked inventory',
              icon: IndianRupee,
              tone: 'orange',
            },
            {
              label: 'Available Units',
              value: availablePlots.length,
              sub: 'Ready to book',
              icon: Building2,
              tone: 'emerald',
            },
            {
              label: 'Partner Bookings',
              value: enrichedItems.filter((b) => b.agentname && b.agentname !== 'Direct').length,
              sub: 'Via channel partners',
              icon: Users,
              tone: 'royal',
            },
          ]}
        />

        <Card>
          <CardContent className="p-5 space-y-4">
            {viewMode === 'cards' ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border pb-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-full sm:w-64">
                      <Search className="h-3.5 w-3.5 text-[#142746] dark:text-slate-300 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search customer, mobile, unit..."
                        className="h-9 w-full rounded-md border border-input bg-[#F5F7FB] dark:bg-card pl-8 pr-3 text-xs font-medium text-black dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[#24569A]"
                      />
                    </div>

                    <div className="inline-flex items-center gap-1 rounded-md bg-[#F5F7FB] dark:bg-muted/40 p-1 border border-border">
                      {(
                        [
                          { key: 'all', label: 'All' },
                          { key: 'partner', label: 'Channel Partner' },
                          { key: 'direct', label: 'Direct' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setPartnerFilter(tab.key)}
                          className={cn(
                            'rounded px-2.5 py-1 text-[11px] font-semibold transition-colors',
                            partnerFilter === tab.key
                              ? 'bg-[#142746] text-white'
                              : 'text-black dark:text-slate-200 hover:bg-white dark:hover:bg-muted'
                          )}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <span className="rounded bg-[#EEF2F7] dark:bg-muted px-2.5 py-1 text-[11px] font-bold text-[#142746] dark:text-white tabular-nums self-start sm:self-auto">
                    {filteredItems.length} Bookings
                  </span>
                </div>

                {filteredItems.length === 0 ? (
                  <p className="py-10 text-center text-xs font-medium text-black dark:text-white">
                    No bookings found for this selection.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {filteredItems.map((r) => {
                      const dealCost = r.plot?.unitCategory?.totalCost;
                      return (
                        <div
                          key={r.id}
                          className="rounded-[4px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-card hover:border-[#24569A]/50 hover:shadow-sm transition-all duration-150 overflow-hidden flex flex-col lg:flex-row lg:items-stretch"
                        >
                          {/* Left Navy Booking Stub */}
                          <div className="bg-[#142746] border-l-[4px] border-l-[#F28C00] text-white px-3.5 py-2.5 lg:w-32 shrink-0 flex lg:flex-col justify-between items-center lg:items-start gap-1.5">
                            <div>
                              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-300 leading-none">
                                Booking
                              </p>
                              <p className="text-base font-extrabold text-[#F28C00] tabular-nums leading-tight mt-0.5">
                                #{r.id}
                              </p>
                            </div>
                            <span className="inline-flex items-center gap-1 rounded-[2px] bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-100 tabular-nums">
                              <Calendar className="h-2.5 w-2.5 text-[#F28C00]" />
                              {r.createdAt
                                ? new Date(r.createdAt).toLocaleDateString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                  })
                                : '\u2014'}
                            </span>
                          </div>

                          {/* Customer & Contact Details */}
                          <div className="flex-1 px-4 py-2.5 flex flex-col justify-center min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-bold text-black dark:text-white truncate">
                                {r.name}
                              </h3>
                              {r.panno && (
                                <span className="rounded-[2px] bg-[#EEF2F7] dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-[#142746] dark:text-slate-200 tabular-nums">
                                  PAN: {r.panno}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 mt-1 text-[11px] font-medium text-black/80 dark:text-slate-300">
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Phone className="h-3 w-3 text-[#24569A] dark:text-sky-300" />
                                {r.mobile}
                              </span>
                              <span className="truncate">{r.email}</span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-[#24569A] dark:text-sky-300" />
                                {r.city}
                              </span>
                            </div>
                          </div>

                          {/* Allotted Unit & Project */}
                          <div className="lg:w-64 px-4 py-2.5 bg-[#F8FAFC] dark:bg-slate-900/50 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-700 flex flex-col justify-center shrink-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-black/60 dark:text-slate-400">
                              Allotted Unit
                            </p>
                            <p className="text-xs font-extrabold text-[#142746] dark:text-white truncate mt-0.5">
                              {r.plot?.plotName || `Unit #${r.plotNumber}`}
                            </p>
                            <p className="text-[11px] font-medium text-black/80 dark:text-slate-300 truncate">
                              {r.plot?.property?.projectName || 'Project'}
                              {r.plot?.tower?.towerName ? ` \u2022 ${r.plot.tower.towerName}` : ''}
                            </p>
                          </div>

                          {/* Deal Value, Partner & Delete */}
                          <div className="lg:w-64 px-4 py-2.5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 shrink-0">
                            <div className="min-w-0">
                              <p className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                {dealCost
                                  ? `\u20B9${Number(dealCost).toLocaleString('en-IN')}`
                                  : '\u2014'}
                              </p>
                              <div className="mt-1 max-w-[175px]">
                                {renderPartnerTag(r.agentname)}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                title={`View full details for ${r.name}`}
                                onClick={() => openCustomerDetail(r)}
                                className="h-7 w-7 rounded-[3px] bg-[#EEF2F7] hover:bg-[#142746] text-[#142746] hover:text-white border border-slate-300 flex items-center justify-center transition-colors dark:bg-slate-800 dark:text-white dark:border-slate-600"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                title={`Delete booking for ${r.name}`}
                                onClick={() => deleteBooking(r)}
                                className="h-7 w-7 rounded-[3px] bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 flex items-center justify-center transition-colors dark:bg-slate-900 dark:border-rose-800"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <DataTable
                data={filteredItems}
                columns={columns}
                exportFilename="bhumione-bookings"
                searchPlaceholder="Search customer, mobile, unit..."
              />
            )}
          </CardContent>
        </Card>
      </div>

      <Modal
        open={!!selectedBooking}
        onClose={() => {
          setSelectedBooking(null);
          setEditingKyc(false);
        }}
        title={selectedBooking ? `Customer #${selectedBooking.id} — ${selectedBooking.name}` : 'Customer Details'}
        subtitle="Complete 360° customer profile, KYC, unit allotment, deal details & lead history"
        size="3xl"
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] text-black dark:text-white">
              {selectedBooking?.enquiry
                ? `Converted from Lead #${selectedBooking.enquiry.id}`
                : 'Direct Customer Booking'}
            </span>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSelectedBooking(null);
                setEditingKyc(false);
              }}
            >
              Close
            </Button>
          </div>
        }
      >
        {selectedBooking && (() => {
          const cleanMobile = (selectedBooking.mobile || '').replace(/\D/g, '');
          const waNumber = cleanMobile.length === 10 ? `91${cleanMobile}` : cleanMobile;
          const initials =
            selectedBooking.name
              .split(' ')
              .map((w) => w[0])
              .slice(0, 2)
              .join('')
              .toUpperCase() || 'C';
          const linkedHistories = selectedBooking.enquiry?.histories || [];

          return (
            <div className="space-y-4">
              {/* Executive Customer Header Card */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                <div className="px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#142746] to-[#24569A] text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm ring-2 ring-emerald-500/30">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[15px] font-extrabold text-black dark:text-white truncate">
                          {selectedBooking.name}
                        </h3>
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
                          <CheckCircle2 className="h-2.5 w-2.5" />
                          Booked Customer
                        </span>
                        {selectedBooking.enquiry && (
                          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-black dark:bg-slate-800 dark:text-white dark:border-slate-700">
                            Lead #{selectedBooking.enquiry.id}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-black dark:text-white">
                        <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                          <PhoneCall className="h-3 w-3" />
                          {selectedBooking.mobile}
                        </span>
                        <span className="inline-flex items-center gap-1 truncate">
                          <Mail className="h-3 w-3 shrink-0" />
                          {selectedBooking.email || '\u2014'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {[selectedBooking.city, selectedBooking.state].filter(Boolean).join(', ') || '\u2014'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Contact & Edit KYC */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <a
                      href={`tel:${selectedBooking.mobile}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </a>
                    <a
                      href={`https://wa.me/${waNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                    <a
                      href={`mailto:${selectedBooking.email}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#24569A] hover:bg-[#1E4882] px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Email
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(selectedBooking.mobile);
                        toast({ title: 'Copied', description: `${selectedBooking.mobile} copied.` });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-black dark:text-white transition-colors"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingKyc((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#142746] hover:bg-[#1E3A6E] px-3 py-1.5 text-xs font-bold text-white transition-colors"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      {editingKyc ? 'Cancel Edit' : 'Edit KYC'}
                    </button>
                  </div>
                </div>

                {/* Deal & Unit Snapshot Footer Band */}
                <div className="px-4 py-2.5 bg-slate-50/90 dark:bg-slate-800/40 border-t border-slate-200/80 dark:border-slate-700/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-white block">
                      Allotted Unit
                    </span>
                    <span className="font-extrabold text-[#142746] dark:text-[#F28C00]">
                      {selectedBooking.plot?.plotName || `Unit #${selectedBooking.plotNumber}`}
                    </span>
                    <span className="text-[11px] text-black dark:text-slate-300 block">
                      {selectedBooking.plot?.property?.projectName || '\u2014'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-white block">
                      Deal Value
                    </span>
                    <span className="font-extrabold text-black dark:text-white tabular-nums text-sm">
                      {selectedBooking.plot?.unitCategory?.totalCost
                        ? `\u20B9${Number(selectedBooking.plot.unitCategory.totalCost).toLocaleString('en-IN')}`
                        : selectedBooking.enquiry?.budget
                        ? `\u20B9${Number(selectedBooking.enquiry.budget).toLocaleString('en-IN')}`
                        : '\u2014'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-white block">
                      Channel Partner / Source
                    </span>
                    <span className="font-bold text-black dark:text-white">
                      {selectedBooking.agentname || 'Direct'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black dark:text-white block">
                      Booking Date
                    </span>
                    <span className="font-bold text-black dark:text-white tabular-nums">
                      {selectedBooking.createdAt
                        ? new Date(selectedBooking.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '\u2014'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* Left Column (6 cols): Customer KYC + Unit & Lead Attribution */}
                <div className="lg:col-span-6 space-y-3">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-card p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#142746] dark:text-[#F28C00]">
                        Customer & KYC Details
                      </h4>
                      {!editingKyc && (
                        <span className="text-[10px] font-bold text-black dark:text-white">
                          ID #{selectedBooking.id}
                        </span>
                      )}
                    </div>

                    {editingKyc ? (
                      <form onSubmit={handleSaveKyc} className="grid grid-cols-2 gap-2.5 text-xs">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Full Name</label>
                          <Input required value={kycForm.name} onChange={(e) => setKycForm({ ...kycForm, name: e.target.value })} className="h-8 text-xs" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Mobile</label>
                          <Input required value={kycForm.mobile} onChange={(e) => setKycForm({ ...kycForm, mobile: e.target.value })} className="h-8 text-xs" />
                        </div>
                        <div className="col-span-2">
                          <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Email</label>
                          <Input type="email" required value={kycForm.email} onChange={(e) => setKycForm({ ...kycForm, email: e.target.value })} className="h-8 text-xs" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">PAN Number</label>
                          <Input value={kycForm.panno} onChange={(e) => setKycForm({ ...kycForm, panno: e.target.value.toUpperCase() })} placeholder="ABCDE1234F" className="h-8 text-xs" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Date of Birth</label>
                          <Input type="date" value={kycForm.dob} onChange={(e) => setKycForm({ ...kycForm, dob: e.target.value })} className="h-8 text-xs" />
                        </div>
                        <div className="col-span-2">
                          <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Address</label>
                          <Input value={kycForm.address} onChange={(e) => setKycForm({ ...kycForm, address: e.target.value })} className="h-8 text-xs" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">City</label>
                          <Input value={kycForm.city} onChange={(e) => setKycForm({ ...kycForm, city: e.target.value })} className="h-8 text-xs" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">State</label>
                          <Input value={kycForm.state} onChange={(e) => setKycForm({ ...kycForm, state: e.target.value })} className="h-8 text-xs" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Pincode</label>
                          <Input value={kycForm.pincode} onChange={(e) => setKycForm({ ...kycForm, pincode: e.target.value })} className="h-8 text-xs" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Agent / Source</label>
                          <Input value={kycForm.agentname} onChange={(e) => setKycForm({ ...kycForm, agentname: e.target.value })} className="h-8 text-xs" />
                        </div>
                        <div className="col-span-2 pt-1 flex justify-end gap-2">
                          <Button type="button" variant="outline" size="sm" onClick={() => setEditingKyc(false)}>Cancel</Button>
                          <Button type="submit" size="sm" disabled={savingKyc}>
                            <Save className="h-3.5 w-3.5" />
                            {savingKyc ? 'Saving...' : 'Save KYC'}
                          </Button>
                        </div>
                      </form>
                    ) : (
                      <div className="grid grid-cols-2 gap-2.5 text-xs">
                        <div>
                          <p className="text-[10px] font-semibold text-black dark:text-slate-300">Full Name</p>
                          <p className="font-bold text-black dark:text-white">{selectedBooking.name}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold text-black dark:text-slate-300">Mobile</p>
                          <p className="font-bold text-black dark:text-white tabular-nums">{selectedBooking.mobile}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-[10px] font-semibold text-black dark:text-slate-300">Email</p>
                          <p className="font-semibold text-black dark:text-white break-all">{selectedBooking.email || '\u2014'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold text-black dark:text-slate-300">PAN Number</p>
                          <p className="font-bold text-black dark:text-white tabular-nums">{selectedBooking.panno || 'Not Provided'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold text-black dark:text-slate-300">Date of Birth</p>
                          <p className="font-semibold text-black dark:text-white tabular-nums">{selectedBooking.dob || 'Not Provided'}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-[10px] font-semibold text-black dark:text-slate-300">Full Address</p>
                          <p className="font-medium text-black dark:text-white">
                            {[
                              selectedBooking.address,
                              selectedBooking.city,
                              selectedBooking.state,
                              selectedBooking.pincode,
                            ]
                              .filter(Boolean)
                              .join(', ') || '\u2014'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Unit & Property Details + Lead Attribution */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-card p-4 space-y-2.5">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#142746] dark:text-[#F28C00] border-b border-slate-200 dark:border-slate-700 pb-2">
                      Unit, Property & Sales Attribution
                    </h4>
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div>
                        <p className="text-[10px] font-semibold text-black dark:text-slate-300">Project</p>
                        <p className="font-bold text-black dark:text-white">
                          {selectedBooking.plot?.property?.projectName || '\u2014'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-black dark:text-slate-300">Tower / Floor</p>
                        <p className="font-semibold text-black dark:text-white">
                          {selectedBooking.plot?.tower?.towerName || '\u2014'}
                          {selectedBooking.plot?.floor?.floorNumber
                            ? ` \u2022 Floor ${selectedBooking.plot.floor.floorNumber}`
                            : ''}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-black dark:text-slate-300">Category & Area</p>
                        <p className="font-bold text-black dark:text-white">
                          {selectedBooking.plot?.unitCategory?.name || '\u2014'}
                          {selectedBooking.plot?.unitCategory?.superArea
                            ? ` (${selectedBooking.plot.unitCategory.superArea} Sq.Ft)`
                            : ''}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-black dark:text-slate-300">Rate / Unit Status</p>
                        <p className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {selectedBooking.plot?.costPer ? `\u20B9${selectedBooking.plot.costPer}/Sq.Ft · ` : ''}
                          {selectedBooking.plot?.status || 'Booked'}
                        </p>
                      </div>
                      {selectedBooking.enquiry && (
                        <>
                          <div>
                            <p className="text-[10px] font-semibold text-black dark:text-slate-300">Sales Executive</p>
                            <p className="font-bold text-black dark:text-white flex items-center gap-1">
                              <UserCheck className="h-3 w-3 text-[#24569A]" />
                              {selectedBooking.enquiry.assignee
                                ? `${selectedBooking.enquiry.assignee.firstName} ${selectedBooking.enquiry.assignee.lastName}`
                                : 'Assigned'}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-black dark:text-slate-300">Enquiry Source & Date</p>
                            <p className="font-bold text-black dark:text-white">
                              {selectedBooking.enquiry.sourceOfInquiry} ({selectedBooking.enquiry.inquiryDate})
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column (6 cols): Complete Lead-to-Customer Activity History */}
                <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-card p-4 flex flex-col min-h-[380px]">
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-slate-700">
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#142746] dark:text-white">
                        Complete Customer & Lead Journey ({linkedHistories.length})
                      </h4>
                      <p className="text-[11px] text-black dark:text-slate-300">
                        All calls, site visits, follow-ups & booking conversion logs
                      </p>
                    </div>
                  </div>

                  {selectedBooking.enquiry?.remarks && (
                    <div className="mt-2.5 rounded border-l-2 border-[#F28C00] bg-slate-50 dark:bg-slate-900/40 px-2.5 py-1.5 text-[11px] text-black dark:text-white">
                      <span className="font-bold mr-1">Initial Note:</span>
                      {selectedBooking.enquiry.remarks}
                    </div>
                  )}

                  <div className="mt-3 flex-1 max-h-[360px] overflow-y-auto space-y-2.5 pr-1">
                    {linkedHistories.length === 0 ? (
                      <div className="py-12 px-4 text-center border border-dashed border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50/50 dark:bg-slate-900/30">
                        <Clock className="h-6 w-6 text-slate-400 mx-auto mb-2" />
                        <p className="text-xs font-bold text-black dark:text-white">
                          Direct Booking — No prior lead logs
                        </p>
                        <p className="text-[11px] text-black dark:text-slate-300 mt-0.5">
                          Leads converted from the Sales Enquiries panel automatically show their full history here.
                        </p>
                      </div>
                    ) : (
                      linkedHistories.map((h) => (
                        <div
                          key={h.id}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 p-3 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-black dark:text-white">{h.title}</p>
                            <span className="text-[10px] font-semibold text-black dark:text-slate-300 tabular-nums shrink-0">
                              {new Date(h.createdAt).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          {h.description && (
                            <p className="text-xs text-black dark:text-slate-200 leading-relaxed">
                              {h.description}
                            </p>
                          )}
                          <p className="text-[10px] font-semibold text-black dark:text-slate-400">
                            By {h.actorName || 'Admin'}
                          </p>
                        </div>
                      ))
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
        title="New Unit Booking"
        subtitle="Select an available flat/plot and allot it to a customer"
        size="lg"
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="booking-form" disabled={saving}>
              {saving ? 'Confirming...' : 'Confirm Booking'}
            </Button>
          </>
        }
      >
        <form id="booking-form" onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">Select Available Unit *</label>
            <select
              required
              value={form.plotNumber}
              onChange={(e) => setForm({ ...form, plotNumber: e.target.value })}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              <option value="">Choose Available Flat / Plot</option>
              {availablePlots.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.plotName} — {p.property?.projectName} ({p.tower?.towerName})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Customer Full Name *</label>
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Mobile *</label>
            <Input required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email *</label>
            <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">PAN Number</label>
            <Input value={form.panno} onChange={(e) => setForm({ ...form, panno: e.target.value.toUpperCase() })} placeholder="ABCDE1234F" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">Address *</label>
            <Input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">City *</label>
            <Input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Channel Partner / Agent</label>
            <Input value={form.agentname} onChange={(e) => setForm({ ...form, agentname: e.target.value })} />
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
