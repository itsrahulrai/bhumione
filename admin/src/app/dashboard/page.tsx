'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  ArrowRight,
  Plus,
  Phone,
  CloudUpload,
  ChevronRight,
  MapPin,
  BarChart3,
  Grid3X3,
  Filter,
  IndianRupee,
  CheckCircle2,
  BookOpenCheck,
  Flame,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api';
import {
  DEFAULT_UNIT_STATUSES,
  WEB_SETTINGS_EVENT,
  loadWebSettings,
  type UnitStatusConfig,
  type WebSettings,
} from '@/lib/theme';
import { cn } from '@/lib/utils';

interface SummaryData {
  kpis: {
    totalProperties: number;
    totalTowers: number;
    totalPlots: number;
    availablePlots: number;
    bookedPlots: number;
    totalEnquiries: number;
    hotEnquiries: number;
    totalAgents: number;
    totalCustomers: number;
  };
  funnel?: {
    total: number;
    hot: number;
    visited: number;
    booked: number;
  };
  roleScope?: {
    role: string;
    label: string;
    dataScope: 'all' | 'own';
    modules: Record<string, boolean>;
    widgets: Record<string, boolean>;
  };
  recentProperties: Array<{
    id: number;
    projectName: string;
    projectType: string;
    status: string;
    locality: string;
    totalFlats: string;
    totalCost: string;
    city: { city: string };
  }>;
  recentEnquiries: Array<{
    id: number;
    firstName: string;
    lastName: string;
    mobile: string;
    status: string;
    salesStatus: string;
    budget: string;
    property: { projectName: string };
  }>;
}

interface PlotMini {
  id: number;
  propertyId: number | null;
  plotName: string;
  plotNumber: string;
  costPer: string;
  status: string;
  property: { projectName: string } | null;
  tower: { towerName: string } | null;
}

const CHART_DATA: Record<
  '6M' | '1Y' | 'All',
  Array<{ label: string; avail: number; booked: number }>
> = {
  '6M': [
    { label: 'Jan', avail: 72, booked: 28 },
    { label: 'Feb', avail: 65, booked: 35 },
    { label: 'Mar', avail: 58, booked: 42 },
    { label: 'Apr', avail: 52, booked: 48 },
    { label: 'May', avail: 44, booked: 56 },
    { label: 'Jun', avail: 47, booked: 53 },
  ],
  '1Y': [
    { label: 'Q1', avail: 78, booked: 22 },
    { label: 'Q2', avail: 66, booked: 34 },
    { label: 'Q3', avail: 54, booked: 46 },
    { label: 'Q4', avail: 48, booked: 52 },
    { label: 'Q1+', avail: 40, booked: 60 },
    { label: 'Now', avail: 47, booked: 53 },
  ],
  All: [
    { label: '2022', avail: 82, booked: 18 },
    { label: '2023', avail: 70, booked: 30 },
    { label: '2024', avail: 55, booked: 45 },
    { label: '2025', avail: 42, booked: 58 },
    { label: '2026', avail: 34, booked: 66 },
    { label: 'Live', avail: 47, booked: 53 },
  ],
};

export default function DashboardPage() {
  const [data, setData] = useState<SummaryData | null>(null);
  const [plots, setPlots] = useState<PlotMini[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<
    'All' | 'Available' | 'Booked' | 'Registered' | 'Other'
  >('All');
  const [error, setError] = useState('');
  const [range, setRange] = useState<'6M' | '1Y' | 'All'>('6M');
  const [unitStatuses, setUnitStatuses] = useState<UnitStatusConfig[]>(DEFAULT_UNIT_STATUSES);

  useEffect(() => {
    const syncStatuses = (ws?: WebSettings) => {
      const list = (ws || loadWebSettings()).unitStatuses || DEFAULT_UNIT_STATUSES;
      setUnitStatuses(list);
    };
    syncStatuses();
    const onUpdate = (e: Event) => syncStatuses((e as CustomEvent<WebSettings>).detail);
    window.addEventListener(WEB_SETTINGS_EVENT, onUpdate);
    return () => window.removeEventListener(WEB_SETTINGS_EVENT, onUpdate);
  }, []);

  const statusColorMap = useMemo(() => {
    const m = new Map<string, UnitStatusConfig>();
    for (const s of unitStatuses) m.set(s.key, s);
    return m;
  }, [unitStatuses]);

  useEffect(() => {
    Promise.all([
      apiFetch<SummaryData>('/dashboard/summary'),
      apiFetch<PlotMini[]>('/plots'),
    ])
      .then(([s, p]) => {
        setData(s);
        setPlots(p);
      })
      .catch((e) => setError(e.message));
  }, []);

  const projectPlots = useMemo(() => {
    if (selectedProjectId === 'all') return plots;
    return plots.filter((p) => String(p.propertyId) === selectedProjectId);
  }, [plots, selectedProjectId]);

  const statusCounts = useMemo(() => {
    let available = 0;
    let booked = 0;
    let registered = 0;
    let other = 0;
    for (const p of projectPlots) {
      if (p.status === 'Available') available++;
      else if (p.status === 'Booked') booked++;
      else if (p.status === 'Registered' || p.status === 'Posession') registered++;
      else other++;
    }
    return { all: projectPlots.length, available, booked, registered, other };
  }, [projectPlots]);

  const filteredPlots = useMemo(() => {
    if (statusFilter === 'All') return projectPlots;
    if (statusFilter === 'Available') return projectPlots.filter((p) => p.status === 'Available');
    if (statusFilter === 'Booked') return projectPlots.filter((p) => p.status === 'Booked');
    if (statusFilter === 'Registered') {
      return projectPlots.filter((p) => p.status === 'Registered' || p.status === 'Posession');
    }
    return projectPlots.filter(
      (p) => !['Available', 'Booked', 'Registered', 'Posession'].includes(p.status)
    );
  }, [projectPlots, statusFilter]);

  const totalUnits = data?.kpis.totalPlots || 0;
  const availCount = data?.kpis.availablePlots || 0;
  const bookedCount = data?.kpis.bookedPlots || 0;
  const otherCount = Math.max(0, totalUnits - availCount - bookedCount);

  const availPct = totalUnits > 0 ? Math.round((availCount / totalUnits) * 100) : 0;
  const bookedPct = totalUnits > 0 ? Math.round((bookedCount / totalUnits) * 100) : 0;

  const portfolioCr = data
    ? (
        data.recentProperties.reduce((sum, p) => sum + Number(p.totalCost || 0), 0) / 10000000
      ).toFixed(1)
    : '0.0';

  const totalEnq = data?.funnel?.total ?? data?.kpis.totalEnquiries ?? 0;
  const hotEnq = data?.funnel?.hot ?? data?.kpis.hotEnquiries ?? 0;
  const bookedEnq = data?.funnel?.booked ?? (data?.recentEnquiries.filter((e) => e.salesStatus === 'booked').length || 0);
  const visitedEnq = data?.funnel?.visited ?? (data?.recentEnquiries.filter((e) => e.salesStatus === 'visited').length || 0);

  const roleScope = data?.roleScope;
  const isOwnScope = roleScope?.dataScope === 'own';
  const showValuation = roleScope ? roleScope.widgets?.showValuation !== false : true;
  const showInventoryChart = roleScope ? roleScope.widgets?.showInventoryChart !== false : true;
  const showUnitStacking = roleScope ? roleScope.widgets?.showUnitStacking !== false : true;
  const canReports = roleScope ? roleScope.modules?.reports !== false : true;
  const canImportLeads = roleScope ? roleScope.modules?.leadsBulkUpload !== false : true;
  const canAddProject = roleScope ? roleScope.widgets?.canAddProject !== false : true;
  const canCreateBooking = roleScope ? roleScope.widgets?.canCreateBooking !== false : true;

  const bars = CHART_DATA[range];

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Clean SaaS Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-[#142746] dark:text-white">
                {isOwnScope ? 'My Sales Workspace' : 'Executive Overview'}
              </h1>
              {roleScope && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold border',
                    isOwnScope
                      ? 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800'
                      : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                  )}
                >
                  {roleScope.label} • {isOwnScope ? 'Assigned Data Only' : 'Full Portfolio'}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              {isOwnScope
                ? 'Your assigned leads, conversion funnel, and live unit availability.'
                : 'Real-time portfolio valuation, unit stacking inventory, and sales funnel.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {canReports && (
              <Link href="/dashboard/reports">
                <Button size="sm" variant="outline">
                  <BarChart3 className="h-3.5 w-3.5" />
                  Reports
                </Button>
              </Link>
            )}
            {canImportLeads && (
              <Link href="/dashboard/bulk-leads">
                <Button size="sm" variant="outline">
                  <CloudUpload className="h-3.5 w-3.5" />
                  Import Leads
                </Button>
              </Link>
            )}
            {canAddProject && (
              <Link href="/dashboard/properties/new">
                <Button size="sm" variant="teal">
                  <Building2 className="h-3.5 w-3.5" />
                  Add Project
                </Button>
              </Link>
            )}
            {canCreateBooking && (
              <Link href="/dashboard/bookings">
                <Button size="sm">
                  <Plus className="h-3.5 w-3.5" />
                  New Booking
                </Button>
              </Link>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3.5 text-xs font-medium text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* KPI Cards with Colored Backgrounds, Crisp White Text & High-Contrast Icons */}
        <div
          className={cn(
            'grid grid-cols-1 sm:grid-cols-2 gap-4',
            showValuation ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          )}
        >
          {showValuation && (
          <Card className="border-0 bg-gradient-to-br from-[#142746] to-[#1D355B] text-white shadow-sm ring-1 ring-inset ring-white/10 hover:shadow-md transition-shadow">
            <CardContent className="p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/90">
                    Portfolio Valuation
                  </p>
                  <p className="text-[26px] leading-tight font-semibold tracking-tight text-white tabular-nums">
                    ₹{portfolioCr} Cr
                  </p>
                </div>
                <div className="h-11 w-11 rounded-md bg-white text-[#142746] flex items-center justify-center shrink-0 shadow-sm">
                  <IndianRupee className="h-5 w-5 stroke-[2.25]" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-2.5 border-t border-white/15 text-xs">
                <span className="text-white/90 font-normal">
                  {data?.kpis.totalTowers ?? 0} Active Towers
                </span>
                <span className="rounded bg-white/20 border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {data?.kpis.totalProperties ?? 0} Projects
                </span>
              </div>
            </CardContent>
          </Card>
          )}

          <Card className="border-0 bg-gradient-to-br from-emerald-600 to-emerald-700 text-white shadow-sm ring-1 ring-inset ring-white/10 hover:shadow-md transition-shadow">
            <CardContent className="p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/90">
                    Available Inventory
                  </p>
                  <p className="text-[26px] leading-tight font-semibold tracking-tight text-white tabular-nums">
                    {availCount}{' '}
                    <span className="text-sm font-medium text-white/90">/ {totalUnits}</span>
                  </p>
                </div>
                <div className="h-11 w-11 rounded-md bg-white text-emerald-700 flex items-center justify-center shrink-0 shadow-sm">
                  <CheckCircle2 className="h-5 w-5 stroke-[2.25]" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-2.5 border-t border-white/20 text-xs">
                <span className="text-white/90 font-normal">Ready for allotment</span>
                <span className="rounded bg-white/20 border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {availPct}% Open
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-[#EA8000] to-[#CC6B00] text-white shadow-sm ring-1 ring-inset ring-white/10 hover:shadow-md transition-shadow">
            <CardContent className="p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/95">
                    Booked & Allotted
                  </p>
                  <p className="text-[26px] leading-tight font-semibold tracking-tight text-white tabular-nums">
                    {bookedCount} Units
                  </p>
                </div>
                <div className="h-11 w-11 rounded-md bg-white text-[#D97200] flex items-center justify-center shrink-0 shadow-sm">
                  <BookOpenCheck className="h-5 w-5 stroke-[2.25]" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-2.5 border-t border-white/20 text-xs">
                <span className="text-white/95 font-normal">
                  {data?.kpis.totalCustomers ?? 0} customers • {otherCount} hold
                </span>
                <span className="rounded bg-white/20 border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {bookedPct}% Sold
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-[#24569A] to-[#1B4278] text-white shadow-sm ring-1 ring-inset ring-white/10 hover:shadow-md transition-shadow">
            <CardContent className="p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/90">
                    Sales Pipeline
                  </p>
                  <p className="text-[26px] leading-tight font-semibold tracking-tight text-white tabular-nums">
                    {totalEnq} Leads
                  </p>
                </div>
                <div className="h-11 w-11 rounded-md bg-white text-[#24569A] flex items-center justify-center shrink-0 shadow-sm">
                  <Flame className="h-5 w-5 stroke-[2.25]" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-2.5 border-t border-white/20 text-xs">
                <span className="text-white/90 font-normal">
                  {data?.kpis.totalAgents ?? 0} RERA Partners
                </span>
                <span className="rounded bg-white/20 border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {hotEnq} Hot
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Middle Row: Absorption Chart (7 cols) + Sales Conversion Funnel (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {showInventoryChart && (
          <Card className="lg:col-span-7">
            <CardContent className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#142746] dark:text-white">
                    Inventory Absorption & Bookings
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Monthly Available vs Booked ratio across {totalUnits} total units
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="hidden sm:flex items-center gap-3 text-xs font-medium text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-[#24569A]" />
                      Available
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-[#F28C00]" />
                      Booked
                    </span>
                  </div>
                  <div className="inline-flex rounded-md border border-border bg-[#F5F7FB] dark:bg-muted p-0.5 text-[11px] font-semibold">
                    {(['6M', '1Y', 'All'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRange(r)}
                        className={cn(
                          'px-2.5 py-1 rounded transition-colors',
                          range === r
                            ? 'bg-[#142746] text-white shadow-xs'
                            : 'text-muted-foreground hover:text-foreground'
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative h-52 pt-4">
                <div className="absolute inset-0 flex flex-col justify-between pb-6 pointer-events-none">
                  {['100%', '75%', '50%', '25%', '0%'].map((tick) => (
                    <div key={tick} className="flex items-center gap-2">
                      <span className="w-8 text-[10px] text-muted-foreground text-right tabular-nums">
                        {tick}
                      </span>
                      <div className="flex-1 border-b border-dashed border-border/80" />
                    </div>
                  ))}
                </div>

                <div className="relative h-full pl-10 flex items-end justify-between gap-2 pb-6">
                  {bars.map((b) => (
                    <div key={b.label} className="flex-1 flex flex-col items-center h-full justify-end group">
                      <div className="w-full max-w-[56px] flex items-end justify-center gap-1.5 h-full">
                        <div className="flex flex-col items-center h-full justify-end flex-1">
                          <span className="text-[9px] font-bold text-[#24569A] opacity-0 group-hover:opacity-100 transition-opacity mb-0.5 tabular-nums">
                            {b.avail}%
                          </span>
                          <div
                            className="w-full max-w-[18px] rounded-t-sm bg-[#24569A] group-hover:bg-[#1d4680] transition-all"
                            style={{ height: `${b.avail}%` }}
                          />
                        </div>
                        <div className="flex flex-col items-center h-full justify-end flex-1">
                          <span className="text-[9px] font-bold text-[#F28C00] opacity-0 group-hover:opacity-100 transition-opacity mb-0.5 tabular-nums">
                            {b.booked}%
                          </span>
                          <div
                            className="w-full max-w-[18px] rounded-t-sm bg-[#F28C00] group-hover:bg-[#d97d00] transition-all"
                            style={{ height: `${b.booked}%` }}
                          />
                        </div>
                      </div>
                      <span className="absolute bottom-0 text-[11px] font-semibold text-muted-foreground">
                        {b.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-border text-xs">
                <div className="rounded-md bg-[#EBF3FF] dark:bg-muted/40 px-3 py-2">
                  <span className="text-[11px] font-medium text-[#24569A] dark:text-sky-400">Available</span>
                  <p className="font-bold text-[#142746] dark:text-white tabular-nums">
                    {availCount} Units ({availPct}%)
                  </p>
                </div>
                <div className="rounded-md bg-[#FFF5E6] dark:bg-muted/40 px-3 py-2">
                  <span className="text-[11px] font-medium text-[#B45309] dark:text-[#F28C00]">Booked</span>
                  <p className="font-bold text-[#142746] dark:text-white tabular-nums">
                    {bookedCount} Units ({bookedPct}%)
                  </p>
                </div>
                <div className="rounded-md bg-[#F5F7FB] dark:bg-muted/40 px-3 py-2">
                  <span className="text-[11px] font-medium text-muted-foreground">Hold / Reg.</span>
                  <p className="font-bold text-[#142746] dark:text-white tabular-nums">
                    {otherCount} Units ({Math.max(0, 100 - availPct - bookedPct)}%)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          )}

          {/* Sales Conversion Funnel */}
          <Card className={showInventoryChart ? 'lg:col-span-5' : 'lg:col-span-12'}>
            <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <div>
                    <h2 className="text-sm font-bold text-[#142746] dark:text-white">
                      Lead Conversion Funnel
                    </h2>
                    <p className="text-xs text-muted-foreground">Enquiry to unit allotment</p>
                  </div>
                  <Link
                    href="/dashboard/enquiries"
                    className="text-xs font-bold text-[#24569A] hover:underline"
                  >
                    Open CRM →
                  </Link>
                </div>

                <div className="space-y-3">
                  {[
                    { label: 'Total Enquiries', count: totalEnq, pct: 100, bar: 'bg-[#142746]', pill: 'bg-[#142746]/10 text-[#142746] dark:bg-white/10 dark:text-white' },
                    {
                      label: 'Hot / Priority Leads',
                      count: hotEnq,
                      pct: totalEnq ? Math.round((hotEnq / totalEnq) * 100) : 0,
                      bar: 'bg-[#F28C00]',
                      pill: 'bg-[#F28C00]/15 text-[#B45309] dark:text-[#F28C00]',
                    },
                    {
                      label: 'Site Visited',
                      count: visitedEnq,
                      pct: totalEnq ? Math.round((visitedEnq / totalEnq) * 100) : 0,
                      bar: 'bg-[#24569A]',
                      pill: 'bg-[#24569A]/12 text-[#24569A] dark:text-sky-400',
                    },
                    {
                      label: 'Booked / Closed',
                      count: bookedEnq || bookedCount,
                      pct: totalEnq ? Math.round(((bookedEnq || bookedCount) / totalEnq) * 100) : 0,
                      bar: 'bg-emerald-600',
                      pill: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400',
                    },
                  ].map((stage) => (
                    <div key={stage.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#142746] dark:text-slate-200">
                          {stage.label}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums', stage.pill)}>
                            {stage.pct}%
                          </span>
                          <span className="font-extrabold tabular-nums text-[#142746] dark:text-white w-6 text-right">
                            {stage.count}
                          </span>
                        </div>
                      </div>
                      <div className="h-2 w-full rounded-sm bg-muted overflow-hidden">
                        <div
                          className={cn('h-full rounded-sm transition-all', stage.bar)}
                          style={{ width: `${Math.max(6, stage.pct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-md bg-[#142746] text-white p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium text-slate-300">Overall Conversion Rate</p>
                  <p className="text-lg font-extrabold text-[#F28C00] tabular-nums">
                    {totalEnq ? (((bookedEnq || bookedCount) / totalEnq) * 100).toFixed(1) : '0.0'}%
                  </p>
                </div>
                <Link href="/dashboard/bookings">
                  <Button size="sm">Allot Unit →</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Live Unit Stacking Plan (Real Estate SaaS Signature Widget) */}
        {showUnitStacking && (
        <Card>
          <CardContent className="p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-border pb-3.5">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-md bg-[#142746] text-[#F28C00] flex items-center justify-center shrink-0 shadow-xs">
                  <Grid3X3 className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-[#142746] dark:text-white">
                      Live Unit Stacking Plan
                    </h2>
                    <span className="rounded bg-[#EEF2F7] dark:bg-muted px-2 py-0.5 text-[11px] font-semibold text-[#142746] dark:text-white tabular-nums">
                      {filteredPlots.length} Units
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#24569A] dark:text-sky-300">
                    Real-time flat & plot availability matrix across projects
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Interactive Status Filter Pills */}
                <div className="flex flex-wrap items-center gap-1 rounded-md bg-[#F5F7FB] dark:bg-muted/40 p-1 border border-border">
                  {(
                    [
                      {
                        key: 'All',
                        label: 'All',
                        count: statusCounts.all,
                        dot: 'bg-[#142746]',
                        idle: 'text-[#142746] dark:text-white hover:bg-white dark:hover:bg-muted',
                      },
                      {
                        key: 'Available',
                        label: 'Available',
                        count: statusCounts.available,
                        dot: 'bg-emerald-500',
                        idle: 'text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40',
                      },
                      {
                        key: 'Booked',
                        label: 'Booked',
                        count: statusCounts.booked,
                        dot: 'bg-[#F28C00]',
                        idle: 'text-[#B45309] dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40',
                      },
                      {
                        key: 'Registered',
                        label: 'Registered',
                        count: statusCounts.registered,
                        dot: 'bg-[#24569A]',
                        idle: 'text-[#24569A] dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/40',
                      },
                      {
                        key: 'Other',
                        label: 'Hold',
                        count: statusCounts.other,
                        dot: 'bg-[#142746] dark:bg-slate-300',
                        idle: 'text-[#142746] dark:text-slate-200 hover:bg-white dark:hover:bg-muted',
                      },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setStatusFilter(item.key)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[11px] font-semibold transition-colors',
                        statusFilter === item.key
                          ? 'bg-[#142746] text-white shadow-xs'
                          : item.idle
                      )}
                    >
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          statusFilter === item.key ? 'bg-[#F28C00]' : item.dot
                        )}
                      />
                      <span>{item.label}</span>
                      <span className="text-[10px] font-semibold tabular-nums">({item.count})</span>
                    </button>
                  ))}
                </div>

                <div className="inline-flex items-center gap-1.5">
                  <Filter className="h-3.5 w-3.5 text-[#24569A] dark:text-sky-300" />
                  <select
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="h-8 rounded-md border border-input bg-[#F5F7FB] dark:bg-card px-2.5 text-xs font-medium text-[#142746] dark:text-white focus:outline-none"
                  >
                    <option value="all">All Projects</option>
                    {data?.recentProperties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.projectName}
                      </option>
                    ))}
                  </select>
                </div>

                <Link
                  href="/dashboard/plots"
                  className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 h-8 text-xs font-semibold text-[#24569A] hover:bg-[#F5F7FB] dark:hover:bg-muted transition-colors"
                >
                  Full Grid <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {filteredPlots.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                No units found for this selection.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
                {filteredPlots.slice(0, 16).map((u) => {
                  const stMeta = statusColorMap.get(u.status) || {
                    key: u.status,
                    label: u.status === 'Posession' ? 'Possession' : u.status,
                    color: '#15803D',
                    enabled: true,
                  };
                  return (
                    <Link
                      key={u.id}
                      href="/dashboard/plots"
                      title={`${u.plotName} • ${u.property?.projectName || ''} (${stMeta.label})`}
                      style={{ backgroundColor: stMeta.color }}
                      className="group rounded-lg p-3 text-white shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between gap-2"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[13px] font-extrabold tracking-tight text-white truncate">
                            {u.plotName}
                          </span>
                          <ArrowRight className="h-3 w-3 text-white opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                        </div>
                        <p className="text-[10.5px] font-semibold text-white/90 truncate">
                          {u.property?.projectName || 'Project'}
                        </p>
                        {u.tower?.towerName && (
                          <p className="text-[10px] font-medium text-white/80 truncate">
                            {u.tower.towerName}
                          </p>
                        )}
                      </div>

                      <div className="pt-1.5 border-t border-white/20 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded bg-black/20 px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-white leading-none">
                          {stMeta.label}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
        )}

        {/* Bottom Tables Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="text-sm font-semibold text-[#142746] dark:text-white">
                  Active Projects
                </h2>
                <Link
                  href="/dashboard/properties"
                  className="text-xs font-semibold text-[#24569A] hover:underline inline-flex items-center gap-1"
                >
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-border text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="py-2.5 pr-3">Project</th>
                      <th className="py-2.5 px-3">Location</th>
                      <th className="py-2.5 px-3">Units</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 pl-3 text-right">Workspace</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {data?.recentProperties.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F5F7FB] dark:hover:bg-muted/30">
                        <td className="py-3 pr-3 font-semibold text-[#142746] dark:text-white">
                          {p.projectName}
                        </td>
                        <td className="py-3 px-3 text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {p.locality}, {p.city?.city}
                          </span>
                        </td>
                        <td className="py-3 px-3 tabular-nums font-medium">{p.totalFlats}</td>
                        <td className="py-3 px-3">
                          <Badge
                            variant={
                              p.status === 'completed'
                                ? 'success'
                                : p.status === 'in_progress'
                                ? 'warning'
                                : 'info'
                            }
                          >
                            {p.status.replace(/_/g, ' ')}
                          </Badge>
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <Link
                            href={`/dashboard/properties/${p.id}`}
                            className="inline-flex items-center gap-0.5 font-semibold text-[#24569A] hover:underline"
                          >
                            Open <ChevronRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="text-sm font-semibold text-[#142746] dark:text-white">
                  Recent Sales Enquiries
                </h2>
                <Link
                  href="/dashboard/enquiries"
                  className="text-xs font-semibold text-[#24569A] hover:underline inline-flex items-center gap-1"
                >
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="divide-y divide-border/70">
                {data?.recentEnquiries.slice(0, 5).map((e) => (
                  <div key={e.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#142746] dark:text-white truncate">
                        {e.firstName} {e.lastName}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                        <span className="truncate">{e.property?.projectName}</span>
                        <span>•</span>
                        <a
                          href={`tel:${e.mobile}`}
                          className="inline-flex items-center gap-1 text-[#24569A] hover:underline shrink-0"
                        >
                          <Phone className="h-2.5 w-2.5" />
                          {e.mobile}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Badge
                        variant={
                          e.status === 'hot' ? 'danger' : e.status === 'warm' ? 'warning' : 'info'
                        }
                      >
                        {e.status}
                      </Badge>
                      <Badge variant={e.salesStatus === 'booked' ? 'success' : 'default'}>
                        {e.salesStatus}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminShell>
  );
}
