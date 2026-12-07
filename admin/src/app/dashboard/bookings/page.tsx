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
            onClick={() => setSelectedBooking(r)}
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
                                onClick={() => setSelectedBooking(r)}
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
        onClose={() => setSelectedBooking(null)}
        title={selectedBooking ? `Booking #${selectedBooking.id} — ${selectedBooking.name}` : 'Booking Details'}
        subtitle="Complete customer KYC, unit allotment, and deal details"
        size="lg"
        footer={
          <Button type="button" variant="outline" onClick={() => setSelectedBooking(null)}>
            Close
          </Button>
        }
      >
        {selectedBooking && (
          <div className="space-y-4">
            {/* Top Summary Strip */}
            <div className="rounded-[4px] bg-[#142746] text-white p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  Allotted Unit
                </p>
                <p className="text-sm font-extrabold text-[#F28C00] mt-0.5">
                  {selectedBooking.plot?.plotName || `Unit #${selectedBooking.plotNumber}`}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  Deal Value
                </p>
                <p className="text-sm font-extrabold text-white mt-0.5 tabular-nums">
                  {selectedBooking.plot?.unitCategory?.totalCost
                    ? `\u20B9${Number(selectedBooking.plot.unitCategory.totalCost).toLocaleString('en-IN')}`
                    : '\u2014'}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  Channel Partner
                </p>
                <p className="text-xs font-bold text-white mt-1">
                  {selectedBooking.agentname || 'Direct'}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  Booking Date
                </p>
                <p className="text-xs font-bold text-white mt-1 tabular-nums">
                  {selectedBooking.createdAt
                    ? new Date(selectedBooking.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : '\u2014'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Customer & KYC Details */}
              <div className="rounded-[4px] border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900/50 p-3.5 space-y-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#142746] dark:text-[#F28C00] border-b border-slate-200 dark:border-slate-700 pb-1.5">
                  Customer & KYC Details
                </h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">Full Name</p>
                    <p className="font-bold text-black dark:text-white">{selectedBooking.name}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">Mobile</p>
                    <p className="font-bold text-black dark:text-white tabular-nums">{selectedBooking.mobile}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">Email</p>
                    <p className="font-semibold text-black dark:text-white break-all">{selectedBooking.email || '\u2014'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">PAN Number</p>
                    <p className="font-bold text-black dark:text-white tabular-nums">{selectedBooking.panno || '\u2014'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">Date of Birth</p>
                    <p className="font-semibold text-black dark:text-white tabular-nums">{selectedBooking.dob || '\u2014'}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">Address</p>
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
              </div>

              {/* Unit & Property Details */}
              <div className="rounded-[4px] border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900/50 p-3.5 space-y-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#142746] dark:text-[#F28C00] border-b border-slate-200 dark:border-slate-700 pb-1.5">
                  Unit & Property Details
                </h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">Project</p>
                    <p className="font-bold text-black dark:text-white">
                      {selectedBooking.plot?.property?.projectName || '\u2014'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">Tower / Floor</p>
                    <p className="font-semibold text-black dark:text-white">
                      {selectedBooking.plot?.tower?.towerName || '\u2014'}
                      {selectedBooking.plot?.floor?.floorNumber
                        ? ` \u2022 Floor ${selectedBooking.plot.floor.floorNumber}`
                        : ''}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">Category</p>
                    <p className="font-bold text-black dark:text-white">
                      {selectedBooking.plot?.unitCategory?.name || '\u2014'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">Super Area</p>
                    <p className="font-semibold text-black dark:text-white tabular-nums">
                      {selectedBooking.plot?.unitCategory?.superArea
                        ? `${selectedBooking.plot.unitCategory.superArea} Sq.Ft`
                        : '\u2014'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">Rate / Sq.Ft</p>
                    <p className="font-bold text-black dark:text-white tabular-nums">
                      {selectedBooking.plot?.costPer
                        ? `\u20B9${selectedBooking.plot.costPer}/Sq.Ft`
                        : '\u2014'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-black/60 dark:text-slate-400">Unit Status</p>
                    <p className="font-bold text-emerald-700 dark:text-emerald-400">
                      {selectedBooking.plot?.status || 'Booked'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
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
