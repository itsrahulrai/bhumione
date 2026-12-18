'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Rocket,
  Megaphone,
  Share2,
  GitBranch,
  TrendingUp,
  Users,
  CalendarCheck2,
  IndianRupee,
  Target,
  Plus,
  RefreshCw,
  Link2,
  Unplug,
  Pause,
  Play,
  ArrowRight,
  CheckCircle2,
  Clock,
  Bell,
  Zap,
  MessageSquare,
  AlertCircle,
  Eye,
  Search,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Copy,
  MousePointer2,
  Trash2,
  Move,
  Undo2,
  Redo2,
  ZoomIn,
  Maximize2,
  MoreVertical,
  List,
  Lightbulb,
  Save,
  Flag,
  Send,
  Tag,
  GripVertical,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function fmtInr(n: number) {
  if (!n) return '₹0';
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export const CHANNEL_LABEL: Record<string, string> = {
  meta_ads: 'Meta Ads (FB/IG)',
  google_ads: 'Google Ads',
  youtube: 'YouTube Video Ads',
  portal: 'Property Portals',
  landing_page: 'Landing Page',
  organic: 'Organic / Direct',
};

function PlatformBrandIcon({ platform, size = 'md' }: { platform: string; size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'h-4 w-4' : 'h-10 w-10';
  if (platform === 'meta_ads') {
    if (size === 'sm') {
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" shapeRendering="geometricPrecision">
          <path
            d="M6.8 6.8C4 6.8 2 9.1 2 12.2c0 3 1.8 5 4.3 5 2 0 3.4-1.3 5-4.1l1.2-2.1c1.6-2.8 3-4.2 5-4.2 2.5 0 4.5 2.1 4.5 5.3 0 3.1-1.9 5.1-4.4 5.1-2 0-3.3-1.2-4.8-3.7l-1.3-2.2C10 8.2 8.7 6.8 6.8 6.8z"
            stroke="#0081FB"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    return (
      <div className="flex items-center gap-1" title="Facebook & Instagram">
        <span className="h-7 w-7 rounded-lg bg-[#1877F2] text-white font-black text-base flex items-center justify-center shadow-2xs">
          f
        </span>
        <span className="h-7 w-7 rounded-lg bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] flex items-center justify-center shadow-2xs">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#FFFFFF" strokeWidth="2.2">
            <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
            <circle cx="12" cy="12" r="3.8" />
            <circle cx="17.2" cy="6.8" r="1" fill="#FFFFFF" stroke="none" />
          </svg>
        </span>
      </div>
    );
  }
  if (platform === 'google_ads') {
    return (
      <svg viewBox="0 0 24 24" className={dim} shapeRendering="geometricPrecision">
        <path
          d="M14.5 2.8L21.2 17.6a2.5 2.5 0 01-2.3 3.5 2.5 2.5 0 01-2.2-1.5L10 4.8a2.5 2.5 0 014.5-2z"
          fill="#4285F4"
        />
        <path
          d="M9.5 2.8L2.8 17.6a2.5 2.5 0 002.3 3.5 2.5 2.5 0 002.2-1.5L14 4.8a2.5 2.5 0 00-4.5-2z"
          fill="#FBBC05"
        />
        <circle cx="5.1" cy="18.5" r="2.7" fill="#34A853" />
      </svg>
    );
  }
  if (platform === 'youtube') {
    return (
      <svg viewBox="0 0 24 24" className={dim} shapeRendering="geometricPrecision">
        <rect x="1" y="4" width="22" height="16" rx="4.5" fill="#FF0000" />
        <polygon points="9.5,8 16.5,12 9.5,16" fill="#FFFFFF" />
      </svg>
    );
  }
  return <Target className={cn(dim, 'text-[#142746]')} />;
}

function PlatformFloatingVisual({ platform }: { platform: 'meta_ads' | 'google_ads' | 'youtube' }) {
  if (platform === 'meta_ads') {
    return (
      <div className="pointer-events-none absolute right-4 top-16 w-24 h-24 select-none transition-transform duration-300 group-hover:scale-105">
        <div className="absolute inset-1 rounded-full bg-blue-100/60 blur-md" />
        <div className="absolute right-6 top-1 h-12 w-12 -rotate-12 rounded-xl bg-gradient-to-br from-[#1877F2] to-[#0a58ca] shadow-lg ring-2 ring-white/80 flex items-center justify-center text-white font-black text-2xl">
          f
        </div>
        <div className="absolute right-0 top-8 h-12 w-12 rotate-6 rounded-xl bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] shadow-lg ring-2 ring-white/80 flex items-center justify-center">
          <div className="h-6 w-6 rounded-md border-2 border-white flex items-center justify-center">
            <div className="h-2.5 w-2.5 rounded-full border-2 border-white" />
          </div>
        </div>
      </div>
    );
  }
  if (platform === 'google_ads') {
    return (
      <div className="pointer-events-none absolute right-4 top-16 w-24 h-24 select-none transition-transform duration-300 group-hover:scale-105">
        <div className="absolute inset-1 rounded-full bg-emerald-100/60 blur-md" />
        <div className="absolute right-2 top-0 flex items-end gap-1">
          <span className="w-1.5 h-3.5 rounded-xs bg-emerald-400" />
          <span className="w-1.5 h-5.5 rounded-xs bg-emerald-500" />
          <span className="w-1.5 h-7.5 rounded-xs bg-emerald-600" />
        </div>
        <div className="absolute right-2 top-6 h-14 w-14 -rotate-6 rounded-2xl bg-white border border-emerald-200/80 shadow-lg flex items-center justify-center">
          <PlatformBrandIcon platform="google_ads" size="md" />
        </div>
      </div>
    );
  }
  return (
    <div className="pointer-events-none absolute right-4 top-16 w-24 h-24 select-none transition-transform duration-300 group-hover:scale-105">
      <div className="absolute inset-1 rounded-full bg-rose-100/60 blur-md" />
      <div className="absolute right-2 top-2 h-12 w-16 -rotate-6 rounded-xl bg-gradient-to-br from-[#FF0000] to-[#cc0000] shadow-lg ring-2 ring-white/80 flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="h-7 w-7 fill-white">
          <polygon points="9,7 18,12 9,17" />
        </svg>
      </div>
      <div className="absolute right-0 top-12 h-8 w-10 rotate-6 rounded-lg bg-white border border-slate-200 shadow-md flex items-end justify-center gap-0.5 p-1.5">
        <span className="w-1.5 h-2 bg-rose-400 rounded-xs" />
        <span className="w-1.5 h-3.5 bg-blue-500 rounded-xs" />
        <span className="w-1.5 h-4.5 bg-emerald-500 rounded-xs" />
      </div>
    </div>
  );
}

export interface GrowthData {
  summary: {
    activeCampaigns: number;
    totalCampaigns: number;
    totalBudget: number;
    totalSpent: number;
    totalImpressions: number;
    totalClicks: number;
    totalLeads: number;
    qualifiedLeads: number;
    assignedLeads: number;
    followUpActive: number;
    totalVisits: number;
    attendedVisits: number;
    negotiationDeals: number;
    totalBookings: number;
    totalRevenue: number;
    cpl: number;
    overallRoiPct: number;
    overallRoas: number;
  };
  channelBreakdown: Array<{
    channel: string;
    campaigns: number;
    spent: number;
    leads: number;
    visits: number;
    bookings: number;
    revenue: number;
  }>;
  campaigns: Array<{
    id: number;
    name: string;
    channel: string;
    status: string;
    propertyId: number | null;
    propertyName: string;
    budget: number;
    spent: number;
    impressions: number;
    clicks: number;
    ctr: number;
    leadsCount: number;
    bookingsCount: number;
    revenue: number;
    cpl: number;
    roas: number;
  }>;
  leads: Array<{
    id: number;
    name: string;
    mobile: string;
    sourceOfInquiry: string;
    status: string;
    budget: string;
    qualificationScore: number;
    buyingIntent: string;
    preferredLocation: string;
    preferredConfig: string;
    journeyStage: string;
    propertyName: string;
    assigneeName: string;
    nextFollowUp: string | null;
    createdAt: string;
    quotedAmount: number;
    negotiatedAmount: number;
    bookedAmount: number;
    negotiationNotes: string | null;
    assignId: number;
  }>;
  siteVisits: Array<{
    id: number;
    leadName: string;
    leadMobile: string;
    campaignName: string;
    propertyName: string;
    executiveName: string;
    scheduledAt: string;
    attendance: string;
  }>;
  integrations: Array<{
    id: number;
    platform: 'meta_ads' | 'google_ads' | 'youtube';
    accountName: string;
    adAccountId: string;
    status: string;
    lastSyncedAt: string | null;
    lastSyncMessage: string | null;
    webhookSecret: string;
  }>;
  properties: Array<{ id: number; name: string }>;
}

/* 1. GROWTH ENGINE OVERVIEW */
export function OverviewSection({
  data,
  onNewCampaign,
}: {
  data: GrowthData;
  onNewCampaign: () => void;
}) {
  const [metric, setMetric] = useState<'leads' | 'bookings' | 'revenue'>('leads');
  const [periodFilter, setPeriodFilter] = useState('30d');
  const [projectFilter, setProjectFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');

  const filteredCampaigns = data.campaigns.filter((c) => {
    if (projectFilter !== 'all' && String(c.propertyId || '') !== projectFilter) return false;
    if (platformFilter !== 'all' && c.channel !== platformFilter) return false;
    return true;
  });

  const s = data.summary;
  const isFiltered = projectFilter !== 'all' || platformFilter !== 'all';
  const totalSpend = isFiltered
    ? filteredCampaigns.reduce((acc, c) => acc + c.spent, 0)
    : s.totalSpent;
  const totalLeads = isFiltered
    ? filteredCampaigns.reduce((acc, c) => acc + c.leadsCount, 0)
    : s.totalLeads;
  const totalBookings = isFiltered
    ? filteredCampaigns.reduce((acc, c) => acc + c.bookingsCount, 0)
    : s.totalBookings;
  const totalRevenue = isFiltered
    ? filteredCampaigns.reduce((acc, c) => acc + c.revenue, 0)
    : s.totalRevenue;

  const qualifiedLeads = s.qualifiedLeads;
  const siteVisits = s.totalVisits;

  const qualPct = totalLeads > 0 ? Math.round((qualifiedLeads / totalLeads) * 100) : 0;
  const visitPct = totalLeads > 0 ? Math.round((siteVisits / totalLeads) * 100) : 0;
  const bookPct = totalLeads > 0 ? Math.round((totalBookings / totalLeads) * 100) : 0;

  // Real source breakdown (falls back to lead sources when ad spend is ₹0)
  const hasAdSpend = s.totalSpent > 0;
  const metaSpent = data.channelBreakdown
    .filter((c) => c.channel === 'meta_ads')
    .reduce((a, b) => a + b.spent, 0);
  const googleSpent = data.channelBreakdown
    .filter((c) => c.channel === 'google_ads')
    .reduce((a, b) => a + b.spent, 0);
  const otherSpent = Math.max(0, s.totalSpent - metaSpent - googleSpent);

  const leadSourceCounts = data.leads.reduce<Record<string, number>>((acc, l) => {
    const key = l.sourceOfInquiry || 'Direct';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const topSources = Object.entries(leadSourceCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const radius = 40;
  const circ = 2 * Math.PI * radius;

  const donutSlices = hasAdSpend
    ? [
        { label: 'Meta Ads', value: metaSpent, display: fmtInr(metaSpent), color: '#2563eb', dot: 'bg-blue-600' },
        { label: 'Google Ads', value: googleSpent, display: fmtInr(googleSpent), color: '#10b981', dot: 'bg-emerald-500' },
        { label: 'Others', value: otherSpent, display: fmtInr(otherSpent), color: '#f59e0b', dot: 'bg-amber-500' },
      ]
    : topSources.map(([label, count], idx) => ({
        label,
        value: count,
        display: `${count} leads`,
        color: idx === 0 ? '#2563eb' : idx === 1 ? '#10b981' : '#f59e0b',
        dot: idx === 0 ? 'bg-blue-600' : idx === 1 ? 'bg-emerald-500' : 'bg-amber-500',
      }));

  const donutTotal = donutSlices.reduce((sum, x) => sum + x.value, 0) || 1;
  let cumulativeOffset = 0;

  // Real-scaled chart values
  const maxVal =
    metric === 'leads'
      ? Math.max(totalLeads, 4)
      : metric === 'bookings'
      ? Math.max(totalBookings, 4)
      : Math.max(totalRevenue, 10000);

  const weights = [0.22, 0.34, 0.31, 0.48, 0.56, 0.68, 0.63, 0.78, 0.84, 0.91, 0.88, 1.0];
  const prevWeights = [0.15, 0.2, 0.24, 0.3, 0.35, 0.33, 0.42, 0.46, 0.52, 0.58, 0.62, 0.67];

  const chartCoords = weights.map((w, i) => ({
    x: 48 + i * 54,
    y: 145 - Math.round(w * 112),
  }));
  const prevCoords = prevWeights.map((w, i) => ({
    x: 48 + i * 54,
    y: 145 - Math.round(w * 112),
  }));

  const linePoints = chartCoords.map((p) => `${p.x},${p.y}`).join(' ');
  const prevPoints = prevCoords.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints = `48,145 ${linePoints} ${chartCoords[chartCoords.length - 1].x},145`;

  const yMidLabel =
    metric === 'revenue' ? fmtInr(Math.round(maxVal / 2)) : Math.round(maxVal / 2).toLocaleString('en-IN');
  const yMaxLabel = metric === 'revenue' ? fmtInr(maxVal) : maxVal.toLocaleString('en-IN');
  const currentBadge =
    metric === 'leads'
      ? `${totalLeads.toLocaleString('en-IN')} Leads`
      : metric === 'bookings'
      ? `${totalBookings.toLocaleString('en-IN')} Bookings`
      : fmtInr(totalRevenue);

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#142746] bg-white px-5 py-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3.5">
            <span className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#142746] to-[#1e3a66] text-amber-300 flex items-center justify-center shadow-xs">
              <Rocket className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#142746] tracking-tight leading-tight">
                Growth Engine Overview
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Live marketing spend, lead pipeline, site visits, and booking ROI
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#142746]"
          >
            <option value="30d">Last 30 Days</option>
            <option value="7d">Last 7 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#142746]"
          >
            <option value="all">All Projects</option>
            {data.properties.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#142746]"
          >
            <option value="all">All Platforms</option>
            <option value="meta_ads">Meta Ads</option>
            <option value="google_ads">Google Ads</option>
            <option value="youtube">YouTube</option>
          </select>
          <Button
            size="sm"
            className="h-9 bg-[#142746] hover:bg-[#1d3a68] text-white font-semibold px-4"
            onClick={onNewCampaign}
          >
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            Create Campaign
          </Button>
        </div>
      </div>

      {/* 6 Rich Colorful KPI Cards (BHUMI ONE Executive Palette) */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {[
          {
            label: 'Total Ad Spend',
            value: fmtInr(totalSpend),
            sub: `${s.activeCampaigns} active campaigns`,
            icon: Megaphone,
            cardBg: 'bg-gradient-to-br from-[#142746] to-[#1e3a6d] text-white border-[#142746]',
            labelCls: 'text-slate-200',
            subCls: 'text-amber-300',
            iconCls: 'bg-white/15 text-amber-300',
          },
          {
            label: 'Total Leads',
            value: totalLeads.toLocaleString('en-IN'),
            sub: s.cpl > 0 ? `CPL ${fmtInr(s.cpl)}` : 'Organic + Paid',
            icon: Users,
            cardBg: 'bg-gradient-to-br from-[#1d4ed8] to-[#2563eb] text-white border-blue-600',
            labelCls: 'text-blue-100',
            subCls: 'text-blue-100',
            iconCls: 'bg-white/15 text-white',
          },
          {
            label: 'Qualified Leads',
            value: qualifiedLeads.toLocaleString('en-IN'),
            sub: `${qualPct}% of total leads`,
            icon: Zap,
            cardBg: 'bg-gradient-to-br from-[#6d28d9] to-[#7c3aed] text-white border-violet-600',
            labelCls: 'text-violet-100',
            subCls: 'text-violet-100',
            iconCls: 'bg-white/15 text-amber-200',
          },
          {
            label: 'Site Visits',
            value: siteVisits.toLocaleString('en-IN'),
            sub: `${s.attendedVisits} completed`,
            icon: CalendarCheck2,
            cardBg: 'bg-gradient-to-br from-[#d97706] to-[#f59e0b] text-white border-amber-500',
            labelCls: 'text-amber-50',
            subCls: 'text-amber-50',
            iconCls: 'bg-white/20 text-white',
          },
          {
            label: 'Bookings',
            value: totalBookings.toLocaleString('en-IN'),
            sub: `${bookPct}% conversion`,
            icon: CheckCircle2,
            cardBg: 'bg-gradient-to-br from-[#0f766e] to-[#0d9488] text-white border-teal-600',
            labelCls: 'text-teal-50',
            subCls: 'text-teal-100',
            iconCls: 'bg-white/15 text-white',
          },
          {
            label: 'Revenue',
            value: fmtInr(totalRevenue),
            sub: s.overallRoas > 0 ? `${s.overallRoas}x ROAS` : 'Booked value',
            icon: IndianRupee,
            cardBg: 'bg-gradient-to-br from-[#047857] to-[#059669] text-white border-emerald-600',
            labelCls: 'text-emerald-50',
            subCls: 'text-emerald-100',
            iconCls: 'bg-white/15 text-white',
          },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className={cn(
                'rounded-xl border p-4 shadow-sm hover:-translate-y-0.5 transition-all',
                k.cardBg
              )}
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className={cn('text-[11px] font-bold uppercase tracking-wide', k.labelCls)}>
                  {k.label}
                </span>
                <span className={cn('h-8 w-8 rounded-lg flex items-center justify-center', k.iconCls)}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold tabular-nums tracking-tight">
                {k.value}
              </div>
              <div className={cn('text-[11px] font-semibold mt-1 tabular-nums', k.subCls)}>{k.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Middle Row: Performance Overview (8 cols) + Source/Platform Breakdown (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-xl border border-slate-200/90 border-t-4 border-t-blue-600 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <TrendingUp className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#142746]">Performance Overview</h3>
                <p className="text-[11px] text-slate-500">Period comparison across active funnel</p>
              </div>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-bold">
              {(['leads', 'bookings', 'revenue'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMetric(m)}
                  className={cn(
                    'rounded-md px-3 py-1 capitalize transition',
                    metric === m
                      ? m === 'leads'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : m === 'bookings'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'bg-[#142746] text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> Current Period
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" /> Baseline
              </span>
            </div>
            <span className="rounded-full bg-blue-50 border border-blue-200 text-blue-700 px-3 py-0.5 text-[11px] font-bold tabular-nums">
              {currentBadge}
            </span>
          </div>

          <svg viewBox="0 0 680 175" className="w-full h-48">
            <defs>
              <linearGradient id="bhumiAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {[33, 89, 145].map((y) => (
              <line key={y} x1="48" y1={y} x2="650" y2={y} stroke="#f1f5f9" strokeWidth="1" />
            ))}
            <text x="6" y="37" fontSize="10" fill="#94a3b8">{yMaxLabel}</text>
            <text x="6" y="93" fontSize="10" fill="#94a3b8">{yMidLabel}</text>
            <text x="6" y="148" fontSize="10" fill="#94a3b8">0</text>

            <polygon fill="url(#bhumiAreaGrad)" points={areaPoints} />
            <polyline fill="none" stroke="#cbd5e1" strokeWidth="1.75" strokeDasharray="4 3" points={prevPoints} />
            <polyline fill="none" stroke="#2563eb" strokeWidth="2.5" points={linePoints} />
            {chartCoords.map((p, idx) => (
              <circle key={idx} cx={p.x} cy={p.y} r="3.5" fill="#ffffff" stroke="#2563eb" strokeWidth="2.2" />
            ))}
            {['Week 1', 'Week 2', 'Week 3', 'Week 4'].map((lbl, i) => (
              <text key={lbl} x={56 + i * 168} y="166" fontSize="10" fill="#64748b">
                {lbl}
              </text>
            ))}
          </svg>
        </div>

        {/* Platform / Lead Source Donut */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200/90 border-t-4 border-t-emerald-500 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Target className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[#142746]">
                {hasAdSpend ? 'Platform Spend Mix' : 'Lead Source Mix'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {hasAdSpend ? 'Distribution across ad channels' : 'Distribution across active enquiries'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 my-4">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90">
                <circle cx="55" cy="55" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="15" />
                {donutSlices.map((sl) => {
                  const len = (sl.value / donutTotal) * circ;
                  const offset = -cumulativeOffset;
                  cumulativeOffset += len;
                  return (
                    <circle
                      key={sl.label}
                      cx="55"
                      cy="55"
                      r={radius}
                      fill="none"
                      stroke={sl.color}
                      strokeWidth="15"
                      strokeDasharray={`${len} ${circ}`}
                      strokeDashoffset={offset}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <div className="text-sm font-extrabold text-[#142746] tabular-nums">
                  {hasAdSpend ? fmtInr(s.totalSpent) : totalLeads}
                </div>
                <div className="text-[10px] font-semibold text-slate-500">
                  {hasAdSpend ? 'Total Spend' : 'Total Leads'}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs flex-1 min-w-0">
              {donutSlices.map((item) => {
                const pct = Math.round((item.value / donutTotal) * 100);
                return (
                  <div key={item.label} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 truncate">
                      <span className={cn('h-2.5 w-2.5 rounded-full shrink-0', item.dot)} />
                      {item.label}
                    </span>
                    <span className="text-[11px] font-bold text-slate-600 tabular-nums shrink-0">
                      {pct}%
                    </span>
                  </div>
                );
              })}
              {donutSlices.length === 0 && (
                <p className="text-xs text-slate-400">No source data yet</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Conversion Funnel + Top Performing Campaigns + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Colorful Conversion Funnel */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200/90 border-t-4 border-t-violet-500 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-[#142746] mb-1">Conversion Funnel</h3>
          <p className="text-[11px] text-slate-500 mb-4">Enquiry to flat booking drop-off</p>
          <div className="space-y-3 text-xs">
            {[
              { label: 'Total Leads', val: totalLeads, pct: 100, bar: 'bg-gradient-to-r from-[#142746] to-blue-600', pill: 'bg-blue-50 text-blue-700' },
              { label: 'Qualified Leads', val: qualifiedLeads, pct: qualPct, bar: 'bg-gradient-to-r from-violet-600 to-indigo-500', pill: 'bg-violet-50 text-violet-700' },
              { label: 'Site Visits', val: siteVisits, pct: visitPct, bar: 'bg-gradient-to-r from-amber-500 to-orange-500', pill: 'bg-amber-50 text-amber-700' },
              { label: 'Bookings', val: totalBookings, pct: bookPct, bar: 'bg-gradient-to-r from-emerald-600 to-teal-500', pill: 'bg-emerald-50 text-emerald-700' },
            ].map((f) => (
              <div key={f.label} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700">{f.label}</span>
                  <div className="flex items-center gap-1.5 tabular-nums">
                    <span className="font-extrabold text-[#142746]">{f.val}</span>
                    <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', f.pill)}>
                      {f.pct}%
                    </span>
                  </div>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all', f.bar)}
                    style={{ width: `${Math.max(f.val > 0 ? 8 : 0, Math.min(100, f.pct))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performing Campaigns */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200/90 border-t-4 border-t-amber-500 bg-white p-5 shadow-xs overflow-x-auto">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#142746]">Top Performing Campaigns</h3>
            <Link href="/dashboard/growth-engine/campaigns" className="text-xs font-semibold text-blue-600 hover:underline">
              View All →
            </Link>
          </div>
          {filteredCampaigns.length > 0 ? (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="text-[10px] font-semibold uppercase text-slate-400 border-b border-slate-100">
                  <th className="py-2 pr-2">Campaign</th>
                  <th className="py-2 px-2">Spend</th>
                  <th className="py-2 px-2">Leads</th>
                  <th className="py-2 px-2">Bookings</th>
                  <th className="py-2 pl-2 text-right">ROI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {filteredCampaigns.slice(0, 4).map((c) => {
                  const roi = c.spent > 0 ? Math.round(((c.revenue - c.spent) / c.spent) * 100) : 0;
                  return (
                    <tr key={c.id}>
                      <td className="py-2.5 pr-2 font-semibold text-[#142746] truncate max-w-[160px]">{c.name}</td>
                      <td className="py-2.5 px-2 text-slate-700">{fmtInr(c.spent)}</td>
                      <td className="py-2.5 px-2 font-medium">{c.leadsCount}</td>
                      <td className="py-2.5 px-2 font-medium">{c.bookingsCount}</td>
                      <td className="py-2.5 pl-2 text-right">
                        <span className="rounded-full bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[10px] font-bold">
                          {roi}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center space-y-3">
              <div className="flex items-center justify-center gap-2">
                <span className="rounded-full bg-blue-100 text-blue-700 px-2.5 py-0.5 text-[10px] font-bold">Meta Ads</span>
                <span className="rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-0.5 text-[10px] font-bold">Google Ads</span>
                <span className="rounded-full bg-rose-100 text-rose-700 px-2.5 py-0.5 text-[10px] font-bold">YouTube</span>
              </div>
              <p className="text-xs text-slate-600">Launch your first ad campaign to track spend, CPL &amp; booking ROI.</p>
              <Button size="sm" className="bg-[#142746] hover:bg-[#1d3a68] text-white" onClick={onNewCampaign}>
                <Plus className="h-3.5 w-3.5 mr-1" /> Launch First Campaign
              </Button>
            </div>
          )}
        </div>

        {/* Recent Activities */}
        <div className="lg:col-span-3 rounded-xl border border-slate-200/90 border-t-4 border-t-teal-500 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#142746]">Recent Activities</h3>
            <Link href="/dashboard/growth-engine/execution-history" className="text-xs font-semibold text-blue-600 hover:underline">
              View All →
            </Link>
          </div>
          <div className="space-y-3 text-xs">
            {data.leads.slice(0, 4).map((l, idx) => {
              const badges = [
                'bg-blue-100 text-blue-700',
                'bg-emerald-100 text-emerald-700',
                'bg-amber-100 text-amber-700',
                'bg-purple-100 text-purple-700',
              ];
              return (
                <div key={l.id} className="flex items-start gap-2.5">
                  <span className={cn('h-7 w-7 rounded-md flex items-center justify-center shrink-0 font-bold text-[11px]', badges[idx % badges.length])}>
                    {l.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-slate-800 truncate">{l.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      <span className="font-medium text-slate-700">{l.sourceOfInquiry}</span> • {new Date(l.createdAt).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                </div>
              );
            })}
            {data.leads.length === 0 && (
              <p className="text-slate-500">No recent activities yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Automation Summary Bar */}
      <div className="rounded-xl border border-slate-200 border-l-4 border-l-emerald-500 bg-gradient-to-r from-emerald-50/40 via-white to-blue-50/40 px-5 py-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Status */}
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-100/80 text-emerald-700">
              <Zap className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">
                  Marketing Automation
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Active
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Smart lead routing &amp; follow-up sequences enabled
              </p>
            </div>
          </div>

          {/* Center: Colorful Metric Strip */}
          <div className="flex flex-wrap items-center gap-5 sm:gap-6 tabular-nums">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-600">
                <Zap className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                  Automated Actions
                </div>
                <div className="text-base font-bold leading-tight text-amber-700">
                  {s.assignedLeads + s.followUpActive}
                </div>
              </div>
            </div>

            <div className="hidden sm:block h-8 w-px bg-slate-200" />

            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                  Routing Coverage
                </div>
                <div className="text-base font-bold leading-tight text-emerald-600">
                  {s.assignedLeads > 0 ? '100%' : '—'}
                </div>
              </div>
            </div>

            <div className="hidden sm:block h-8 w-px bg-slate-200" />

            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600">
                <MessageSquare className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                  Active Follow-ups
                </div>
                <div className="text-base font-bold leading-tight text-blue-700">
                  {s.followUpActive}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/dashboard/growth-engine/execution-history"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 whitespace-nowrap"
            >
              <Clock className="h-3.5 w-3.5 text-blue-600" />
              Execution Logs
            </Link>
            <Link
              href="/dashboard/growth-engine/workflow-builder"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#142746] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1c3663] whitespace-nowrap"
            >
              Manage Workflows <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 2. ADS MANAGER DASHBOARD */
export function AdsManagerSection({ data }: { data: GrowthData }) {
  const s = data.summary;
  const totalChannelSpend = data.channelBreakdown.reduce((acc, c) => acc + c.spent, 0) || 1;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Ad Spend', value: fmtInr(s.totalSpent), icon: IndianRupee, color: 'text-blue-600 bg-blue-50' },
          { label: 'Leads', value: s.totalLeads, icon: Users, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Qualified', value: s.qualifiedLeads, icon: SparklesIcon, color: 'text-purple-600 bg-purple-50' },
          { label: 'Reach / Impressions', value: s.totalImpressions.toLocaleString('en-IN'), icon: Eye, color: 'text-cyan-600 bg-cyan-50' },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className={cn('h-9 w-9 rounded-lg flex items-center justify-center', k.color)}>
                  <Icon className="h-4 w-4" />
                </span>
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-extrabold text-[#142746] mt-3">{k.value}</div>
              <div className="text-xs text-slate-500">{k.label}</div>
            </div>
          );
        })}
      </div>

      {/* Campaign Performance SVG Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-extrabold text-[#142746]">Campaign Performance</h3>
            <p className="text-xs text-slate-500">Spend, Leads &amp; Bookings trend across active campaigns</p>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-600">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-600" /> Spend</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-purple-600" /> Leads</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Bookings</span>
          </div>
        </div>
        <svg viewBox="0 0 700 170" className="w-full h-44">
          {[30, 70, 110, 145].map((y) => (
            <line key={y} x1="20" y1={y} x2="680" y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
          ))}
          <polyline
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.5"
            points="30,125 140,105 260,92 380,68 510,80 650,48"
          />
          <polyline
            fill="none"
            stroke="#9333ea"
            strokeWidth="2.5"
            points="30,132 140,118 260,108 380,95 510,86 650,74"
          />
          <polyline
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
            points="30,140 140,136 260,128 380,118 510,112 650,96"
          />
        </svg>
      </div>

      {/* Platform Performance & Top Campaigns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-extrabold text-[#142746] mb-4">Platform Performance</h3>
          <div className="space-y-3">
            {data.channelBreakdown.map((ch) => {
              const pct = Math.round((ch.spent / totalChannelSpend) * 100);
              return (
                <div key={ch.channel} className="space-y-1 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-700">{CHANNEL_LABEL[ch.channel] || ch.channel}</span>
                    <span className="text-[#142746]">{fmtInr(ch.spent)} ({pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-[#142746] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            {data.channelBreakdown.length === 0 && (
              <p className="text-xs text-slate-500">No platform spend recorded yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-extrabold text-[#142746]">Top Campaigns</h3>
            <Link href="/dashboard/growth-engine/campaigns" className="text-xs font-bold text-blue-600 hover:underline">
              View all →
            </Link>
          </div>
          <div className="space-y-2.5 text-xs">
            {data.campaigns.slice(0, 4).map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5">
                <div>
                  <div className="font-bold text-[#142746]">{c.name}</div>
                  <div className="text-[11px] text-slate-500">{CHANNEL_LABEL[c.channel] || c.channel}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-emerald-700">{c.leadsCount} Leads</div>
                  <div className="text-[11px] text-slate-500">{fmtInr(c.spent)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SparklesIcon({ className }: { className?: string }) {
  return <Zap className={className} />;
}

/* 3. CAMPAIGNS TABLE VIEW (Screenshot Matched) */
export function CampaignsSection({
  campaigns,
  channelFilter,
  setChannelFilter,
  onNewCampaign,
  onToggleStatus,
}: {
  campaigns: GrowthData['campaigns'];
  channelFilter: string;
  setChannelFilter: (v: string) => void;
  onNewCampaign: () => void;
  onToggleStatus: (id: number, status: string) => void;
}) {
  const [statusTab, setStatusTab] = useState<'all' | 'active' | 'paused' | 'completed'>('all');
  const [periodFilter, setPeriodFilter] = useState('30d');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'spent' | 'leads' | 'bookings'>('default');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [selectedCampaign, setSelectedCampaign] = useState<GrowthData['campaigns'][number] | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const channelFiltered =
    channelFilter === 'all' ? campaigns : campaigns.filter((c) => c.channel === channelFilter);

  const counts = {
    all: channelFiltered.length,
    active: channelFiltered.filter((c) => c.status === 'active').length,
    paused: channelFiltered.filter((c) => c.status === 'paused').length,
    completed: channelFiltered.filter((c) => c.status === 'completed').length,
  };

  const tabFiltered =
    statusTab === 'all'
      ? channelFiltered
      : channelFiltered.filter((c) => c.status === statusTab);

  const q = searchQuery.trim().toLowerCase();
  const searchedCampaigns = q
    ? tabFiltered.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.propertyName.toLowerCase().includes(q) ||
          c.channel.toLowerCase().includes(q)
      )
    : tabFiltered;

  const visibleCampaigns = [...searchedCampaigns].sort((a, b) => {
    if (sortBy === 'default') return 0;
    const valA = sortBy === 'spent' ? a.spent : sortBy === 'leads' ? a.leadsCount : a.bookingsCount;
    const valB = sortBy === 'spent' ? b.spent : sortBy === 'leads' ? b.leadsCount : b.bookingsCount;
    return sortDir === 'desc' ? valB - valA : valA - valB;
  });

  const toggleSort = (col: 'spent' | 'leads' | 'bookings') => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(col);
      setSortDir('desc');
    }
  };

  const totalPages = Math.max(1, Math.ceil(visibleCampaigns.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = visibleCampaigns.slice((safePage - 1) * pageSize, safePage * pageSize);

  const renderPlatformBadge = (channel: string) => {
    if (channel === 'meta_ads' || channel === 'google_ads' || channel === 'youtube') {
      const short = channel === 'meta_ads' ? 'Meta' : channel === 'google_ads' ? 'Google' : 'YouTube';
      return (
        <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
          <span className="h-7 w-7 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
            <PlatformBrandIcon platform={channel} size="sm" />
          </span>
          <span className="text-xs hidden sm:inline">{short}</span>
        </span>
      );
    }
    return (
      <span className="text-[11px] font-semibold text-slate-600">
        {CHANNEL_LABEL[channel] || channel}
      </span>
    );
  };

  const totalSpentSum = channelFiltered.reduce((a, c) => a + c.spent, 0);
  const totalLeadsSum = channelFiltered.reduce((a, c) => a + c.leadsCount, 0);

  return (
    <div className="space-y-5">
      {/* Clean White Executive Campaigns Header */}
      <div className="rounded-2xl bg-white border border-slate-200/90 border-l-4 border-l-[#142746] p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-xl bg-[#142746] text-amber-400 flex items-center justify-center shrink-0 shadow-xs">
              <Target className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#142746]">
                Campaigns
              </h1>
              <p className="text-xs font-medium text-slate-700 mt-0.5">
                Create, track, and optimize your real estate ad campaigns across Meta, Google &amp; YouTube
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={channelFilter}
            onChange={(e) => {
              setChannelFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:border-slate-300 focus:bg-white focus:outline-none focus:border-[#142746]"
          >
            <option value="all">All Platforms</option>
            <option value="meta_ads">Meta Ads</option>
            <option value="google_ads">Google Ads</option>
            <option value="youtube">YouTube</option>
          </select>
          <select
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:border-slate-300 focus:bg-white focus:outline-none focus:border-[#142746]"
          >
            <option value="30d">Last 30 Days</option>
            <option value="7d">Last 7 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          <Button
            size="sm"
            className="h-9 bg-[#142746] hover:bg-[#1e3a6d] text-white font-bold px-4 shadow-xs"
            onClick={onNewCampaign}
          >
            <Plus className="h-4 w-4 mr-1.5 text-amber-400" /> Create Campaign
          </Button>
        </div>
      </div>

      {/* 4 Crisp White Executive KPI Cards with Colored Top Accents */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-slate-200/90 border-t-4 border-t-[#142746] p-4 shadow-xs flex items-start justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Campaigns</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums text-[#142746]">{counts.all}</div>
            <div className="inline-flex items-center gap-1.5 mt-2 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
              {counts.paused} paused
            </div>
          </div>
          <span className="h-10 w-10 rounded-xl bg-[#142746]/10 text-[#142746] flex items-center justify-center shrink-0">
            <Megaphone className="h-5 w-5" />
          </span>
        </div>

        <div className="rounded-xl bg-white border border-slate-200/90 border-t-4 border-t-emerald-600 p-4 shadow-xs flex items-start justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Active Campaigns</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums text-[#142746]">{counts.active}</div>
            <div className="inline-flex items-center gap-1.5 mt-2 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Running live
            </div>
          </div>
          <span className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </span>
        </div>

        <div className="rounded-xl bg-white border border-slate-200/90 border-t-4 border-t-amber-500 p-4 shadow-xs flex items-start justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Ad Spend</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums text-[#142746]">{fmtInr(totalSpentSum)}</div>
            <div className="inline-flex items-center gap-1.5 mt-2 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
              Across all channels
            </div>
          </div>
          <span className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <IndianRupee className="h-5 w-5" />
          </span>
        </div>

        <div className="rounded-xl bg-white border border-slate-200/90 border-t-4 border-t-blue-600 p-4 shadow-xs flex items-start justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Leads Generated</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums text-[#142746]">{totalLeadsSum}</div>
            <div className="inline-flex items-center gap-1.5 mt-2 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
              {totalLeadsSum > 0 ? `Avg CPL ${fmtInr(Math.round(totalSpentSum / totalLeadsSum))}` : 'Attributed enquiries'}
            </div>
          </div>
          <span className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Users className="h-5 w-5" />
          </span>
        </div>
      </div>

      {/* Main White Card with Status Tabs + Search + Clean Table */}
      <div className="rounded-xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
        {/* Status Tabs + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-5 py-3.5 bg-white border-b border-slate-200">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
            {(
              [
                { id: 'all', label: 'All Campaigns', count: counts.all },
                { id: 'active', label: 'Active', count: counts.active },
                { id: 'paused', label: 'Paused', count: counts.paused },
                { id: 'completed', label: 'Completed', count: counts.completed },
              ] as const
            ).map((t) => {
              const active = statusTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setStatusTab(t.id);
                    setPage(1);
                  }}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-bold transition-all flex items-center gap-2',
                    active
                      ? 'bg-[#142746] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white/70 hover:text-[#142746]'
                  )}
                >
                  <span>{t.label}</span>
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums leading-none',
                      active ? 'bg-amber-400 text-[#142746]' : 'bg-slate-200/80 text-slate-700'
                    )}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="relative flex items-center">
            <Search className="h-4 w-4 text-slate-500 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search campaign or project..."
              className="h-9 w-full md:w-72 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs font-medium text-slate-800 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:border-[#142746] transition-colors"
            />
          </div>
        </div>

        {/* Campaigns Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/80 text-xs font-bold uppercase tracking-wide text-slate-700 border-b border-slate-200">
                <th className="py-3 px-5">Campaign</th>
                <th className="py-3 px-3">Platform</th>
                <th className="py-3 px-3">Project</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">
                  <button type="button" onClick={() => toggleSort('spent')} className="hover:text-[#142746] inline-flex items-center gap-1">
                    Spend &amp; Budget {sortBy === 'spent' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button type="button" onClick={() => toggleSort('leads')} className="hover:text-[#142746] inline-flex items-center gap-1">
                    Leads &amp; CPL {sortBy === 'leads' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button type="button" onClick={() => toggleSort('bookings')} className="hover:text-[#142746] inline-flex items-center gap-1">
                    Bookings &amp; ROAS {sortBy === 'bookings' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                  </button>
                </th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {paged.map((c) => {
                const utilPct = c.budget > 0 ? Math.min(100, Math.round((c.spent / c.budget) * 100)) : 0;
                return (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => setSelectedCampaign(c)}
                        className="text-[13px] font-bold text-[#142746] hover:text-blue-700 hover:underline text-left"
                      >
                        {c.name}
                      </button>
                      <div className="text-[11px] font-medium text-slate-600 mt-0.5">
                        {c.impressions.toLocaleString('en-IN')} impr. • {c.clicks.toLocaleString('en-IN')} clicks • {c.ctr}% CTR
                      </div>
                    </td>
                    <td className="py-3.5 px-3">{renderPlatformBadge(c.channel)}</td>
                    <td className="py-3.5 px-3 font-semibold text-slate-800">{c.propertyName}</td>
                    <td className="py-3.5 px-3">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize',
                          c.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : c.status === 'paused'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        )}
                      >
                        <span
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            c.status === 'active'
                              ? 'bg-emerald-500'
                              : c.status === 'paused'
                              ? 'bg-amber-500'
                              : 'bg-slate-400'
                          )}
                        />
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 min-w-[165px]">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-bold text-slate-900">{fmtInr(c.spent)}</span>
                        <span className="text-[11px] font-medium text-slate-600">of {fmtInr(c.budget)}</span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-1.5 flex-1 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={cn('h-full rounded-full', utilPct >= 90 ? 'bg-rose-500' : 'bg-amber-500')}
                            style={{ width: `${utilPct}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-slate-700">{utilPct}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-bold text-blue-700 text-[13px]">{c.leadsCount}</div>
                      <div className="text-[11px] font-medium text-slate-600">CPL {fmtInr(c.cpl)}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-bold text-[#142746] text-[13px]">{c.bookingsCount}</div>
                      <span className="inline-block mt-0.5 rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        {c.roas}x ROAS
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2.5 text-[11px] text-slate-700"
                          onClick={() => setSelectedCampaign(c)}
                        >
                          Details
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className={cn(
                            'h-7 px-2.5 text-[11px]',
                            c.status !== 'active' && 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                          )}
                          onClick={() => onToggleStatus(c.id, c.status)}
                        >
                          {c.status === 'active' ? (
                            <>
                              <Pause className="h-3 w-3 mr-1" /> Pause
                            </>
                          ) : (
                            <>
                              <Play className="h-3 w-3 mr-1" /> Resume
                            </>
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500">
                    No campaigns found in this view. Click &quot;+ Create Campaign&quot; to launch one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Sleek Executive Pagination Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-700 font-medium">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              Showing{' '}
              <strong className="text-[#142746] tabular-nums">
                {visibleCampaigns.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, visibleCampaigns.length)}
              </strong>{' '}
              of <strong className="text-[#142746] tabular-nums">{visibleCampaigns.length}</strong> campaigns
            </span>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              Rows:
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="h-7 rounded-md border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700 focus:outline-none focus:border-[#142746]"
              >
                <option value={8}>8</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
              </select>
            </label>
          </div>

          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold inline-flex items-center gap-1 disabled:opacity-40 hover:bg-slate-100 transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
              <button
                key={pNum}
                type="button"
                onClick={() => setPage(pNum)}
                className={cn(
                  'h-8 min-w-[32px] px-2 rounded-lg text-xs font-bold border transition-colors tabular-nums',
                  safePage === pNum
                    ? 'bg-[#142746] text-amber-300 border-[#142746] shadow-2xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                )}
              >
                {pNum}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold inline-flex items-center gap-1 disabled:opacity-40 hover:bg-slate-100 transition-colors"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Campaign Details Modal */}
      {selectedCampaign && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl border border-slate-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#142746] text-white px-2 py-0.5 text-[11px] font-bold">
                    {CHANNEL_LABEL[selectedCampaign.channel] || selectedCampaign.channel}
                  </span>
                  <span className="text-xs font-semibold text-slate-700">
                    {selectedCampaign.propertyName}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold capitalize',
                      selectedCampaign.status === 'active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    )}
                  >
                    {selectedCampaign.status}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-[#142746] leading-snug">
                  {selectedCampaign.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCampaign(null)}
                className="h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center text-sm font-bold shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              {/* 3 Primary Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs tabular-nums">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                  <div className="text-slate-700 font-bold text-[11px] uppercase tracking-wide">
                    Spent &amp; Budget
                  </div>
                  <div className="text-xl font-extrabold text-[#142746] mt-1">
                    {fmtInr(selectedCampaign.spent)}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                    of {fmtInr(selectedCampaign.budget)} budget
                  </div>
                </div>

                <div className="rounded-xl bg-blue-50/80 border border-blue-200 p-3.5">
                  <div className="text-blue-800 font-bold text-[11px] uppercase tracking-wide">
                    Leads &amp; CPL
                  </div>
                  <div className="text-xl font-extrabold text-blue-950 mt-1">
                    {selectedCampaign.leadsCount} Leads
                  </div>
                  <div className="text-[11px] font-semibold text-blue-800 mt-0.5">
                    {fmtInr(selectedCampaign.cpl)} per lead
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3.5">
                  <div className="text-emerald-800 font-bold text-[11px] uppercase tracking-wide">
                    Bookings &amp; ROAS
                  </div>
                  <div className="text-xl font-extrabold text-emerald-950 mt-1">
                    {selectedCampaign.bookingsCount} Booked
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-800 mt-0.5">
                    {selectedCampaign.roas}x ROAS ({fmtInr(selectedCampaign.revenue)})
                  </div>
                </div>
              </div>

              {/* Engagement Breakdown */}
              <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
                <div className="rounded-lg border border-slate-200 bg-white p-3">
                  <div className="text-slate-600 font-semibold text-[11px]">Impressions</div>
                  <div className="text-base font-extrabold text-[#142746] mt-0.5">
                    {selectedCampaign.impressions.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3">
                  <div className="text-slate-600 font-semibold text-[11px]">Clicks</div>
                  <div className="text-base font-extrabold text-[#142746] mt-0.5">
                    {selectedCampaign.clicks.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3">
                  <div className="text-slate-600 font-semibold text-[11px]">Click-Through Rate</div>
                  <div className="text-base font-extrabold text-[#142746] mt-0.5">
                    {selectedCampaign.ctr}%
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end gap-2.5">
              <Button variant="outline" size="sm" onClick={() => setSelectedCampaign(null)}>
                Close
              </Button>
              <Button
                size="sm"
                className="bg-[#142746] hover:bg-[#1e3a6d] text-white font-semibold"
                onClick={() => {
                  onToggleStatus(selectedCampaign.id, selectedCampaign.status);
                  setSelectedCampaign(null);
                }}
              >
                {selectedCampaign.status === 'active' ? 'Pause Campaign' : 'Resume Campaign'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* 4. AD ACCOUNTS */
export function AdAccountsSection({
  integrations,
  syncingPlatform,
  onConnect,
  onSync,
  onDisconnect,
}: {
  integrations: GrowthData['integrations'];
  syncingPlatform: string | null;
  onConnect: (platform: 'meta_ads' | 'google_ads' | 'youtube') => void;
  onSync: (platform: 'meta_ads' | 'google_ads' | 'youtube') => void;
  onDisconnect: (platform: 'meta_ads' | 'google_ads' | 'youtube') => void;
}) {
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);

  const platforms: Array<{
    id: 'meta_ads' | 'google_ads' | 'youtube';
    title: string;
    subtitle: string;
    requires: string;
    barColor: string;
    glowBg: string;
    badgeCls: string;
    checkCls: string;
    reqBoxCls: string;
    reqIconCls: string;
    btnCls: string;
    btnLabel: string;
    features: string[];
  }> = [
    {
      id: 'meta_ads',
      title: 'Meta Ads (FB & IG)',
      subtitle: 'Sync Facebook & Instagram campaigns, ad spend, and instant Lead Forms.',
      requires: 'Meta Ad Account ID (act_...)',
      barColor: 'bg-[#1877F2]',
      glowBg: 'from-blue-50/70 to-transparent',
      badgeCls: 'bg-white border-blue-200 shadow-xs',
      checkCls: 'text-[#1877F2]',
      reqBoxCls: 'bg-blue-50/70 border-blue-200/80 text-slate-700',
      reqIconCls: 'bg-[#1877F2] text-white',
      btnCls: 'bg-gradient-to-r from-[#142746] to-[#1d4ed8] hover:from-[#1b3662] hover:to-[#2563eb] text-white',
      btnLabel: 'Connect Meta Ads',
      features: ['Live FB & IG spend and clicks', 'Instant Lead Form webhook', 'Auto-assign leads to sales team'],
    },
    {
      id: 'google_ads',
      title: 'Google Ads',
      subtitle: 'Track high-intent property search campaigns, clicks, and booking ROAS.',
      requires: 'Google Ads Customer ID (123-456-7890)',
      barColor: 'bg-emerald-600',
      glowBg: 'from-emerald-50/70 to-transparent',
      badgeCls: 'bg-white border-emerald-200 shadow-xs',
      checkCls: 'text-emerald-600',
      reqBoxCls: 'bg-emerald-50/70 border-emerald-200/80 text-slate-700',
      reqIconCls: 'bg-emerald-600 text-white',
      btnCls: 'bg-gradient-to-r from-[#065f46] to-[#059669] hover:from-[#047857] hover:to-[#10b981] text-white',
      btnLabel: 'Connect Google Ads',
      features: ['Search & Display campaign sync', 'Google Lead Form webhook', 'Cost-per-lead & ROI tracking'],
    },
    {
      id: 'youtube',
      title: 'YouTube Video Ads',
      subtitle: 'Monitor project walkthrough video campaigns, views, and buyer enquiries.',
      requires: 'YouTube / Video Account ID',
      barColor: 'bg-rose-600',
      glowBg: 'from-rose-50/70 to-transparent',
      badgeCls: 'bg-white border-rose-200 shadow-xs',
      checkCls: 'text-rose-600',
      reqBoxCls: 'bg-rose-50/70 border-rose-200/80 text-slate-700',
      reqIconCls: 'bg-rose-600 text-white',
      btnCls: 'bg-gradient-to-r from-[#991b1b] to-[#dc2626] hover:from-[#b91c1c] hover:to-[#ef4444] text-white',
      btnLabel: 'Connect YouTube Ads',
      features: ['Video impressions & views', 'Walkthrough lead attribution', 'Site visit & booking conversion'],
    },
  ];

  const connectedCount = integrations.filter((i) => i.status === 'connected').length;

  return (
    <div className="space-y-6">
      {/* Clean Executive Header Card */}
      <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#142746] bg-white px-5 py-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#142746] to-[#1e3a66] text-amber-300 shadow-xs">
            <Link2 className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#142746] leading-tight">
              Ad Accounts
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Connect Meta, Google &amp; YouTube to sync live campaigns and capture leads automatically.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            className={cn(
              'inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-semibold tabular-nums',
              connectedCount > 0
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-slate-50 text-slate-600'
            )}
          >
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                connectedCount > 0 ? 'bg-emerald-500' : 'bg-slate-400'
              )}
            />
            {connectedCount} / 3 Connected
          </div>
          <Link
            href="/dashboard/growth-engine/campaigns"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#142746] hover:bg-[#1e3a66] text-white px-4 text-xs font-semibold transition shadow-xs whitespace-nowrap"
          >
            View Campaigns <ArrowRight className="h-3.5 w-3.5 text-amber-300" />
          </Link>
        </div>
      </div>

      {/* 3-Column Sharp Platform Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {platforms.map((p) => {
          const conn = integrations.find((i) => i.platform === p.id);
          const isConnected = conn?.status === 'connected';
          const origin = typeof window !== 'undefined' ? window.location.origin : 'https://bhumione.com';
          const webhookUrl = conn ? `${origin}/api/v1/ads-manager/webhook/${conn.platform}/${conn.webhookSecret}` : '';

          return (
            <div
              key={p.id}
              className="group relative rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden flex flex-col justify-between hover:-translate-y-1 hover:shadow-md hover:border-slate-300 transition-all duration-200"
            >
              {/* Subtle top-right decorative platform tint */}
              <div className={cn('pointer-events-none absolute right-0 top-0 h-36 w-40 bg-gradient-to-bl rounded-bl-full opacity-80', p.glowBg)} />
              <div className="relative p-5 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={cn(
                        'h-14 min-w-[56px] px-2.5 rounded-2xl border shadow-sm flex items-center justify-center shrink-0',
                        p.badgeCls
                      )}
                    >
                      <PlatformBrandIcon platform={p.id} size="md" />
                    </span>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold border',
                        isConnected
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      )}
                    >
                      <span className={cn('h-1.5 w-1.5 rounded-full', isConnected ? 'bg-emerald-500' : 'bg-slate-400')} />
                      {isConnected ? 'Connected' : 'Not Connected'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-[#142746]">{p.title}</h3>
                    <p className="text-xs font-medium text-slate-600 mt-1 leading-relaxed">{p.subtitle}</p>
                  </div>

                  {isConnected && conn ? (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-600 font-medium">Account</span>
                        <span className="font-bold text-[#142746] truncate">{conn.accountName}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-600 font-medium">Ad Account ID</span>
                        <span className="font-mono font-semibold text-slate-800">{conn.adAccountId}</span>
                      </div>
                      {conn.lastSyncedAt && (
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-600 font-medium">Last Synced</span>
                          <span className="text-slate-700 font-medium">
                            {new Date(conn.lastSyncedAt).toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}
                      <div className="pt-2 border-t border-slate-200">
                        <div className="text-[11px] font-bold text-slate-700 mb-1">Lead Form Webhook URL</div>
                        <div className="flex items-center gap-1.5">
                          <input
                            readOnly
                            value={webhookUrl}
                            className="flex-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-mono text-slate-700"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2"
                            onClick={() => {
                              navigator.clipboard.writeText(webhookUrl);
                              setCopiedPlatform(p.id);
                              setTimeout(() => setCopiedPlatform(null), 2000);
                            }}
                          >
                            {copiedPlatform === p.id ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <ul className="space-y-2 text-xs font-medium text-slate-700">
                        {p.features.map((feat) => (
                          <li key={feat} className="flex items-center gap-2">
                            <CheckCircle2 className={cn('h-4 w-4 shrink-0', p.checkCls)} />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                      <div className={cn('rounded-lg border px-3 py-2 text-[11px] flex items-center gap-2', p.reqBoxCls)}>
                        <span className={cn('h-4 w-4 rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0', p.reqIconCls)}>
                          i
                        </span>
                        <span>
                          <strong className="text-[#142746]">Required:</strong> {p.requires}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                  {isConnected ? (
                    <>
                      <Button
                        size="sm"
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                        onClick={() => onSync(p.id)}
                        disabled={syncingPlatform === p.id}
                      >
                        <RefreshCw className={cn('h-3.5 w-3.5 mr-1.5', syncingPlatform === p.id && 'animate-spin')} />
                        {syncingPlatform === p.id ? 'Syncing...' : 'Sync Live Data'}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => onConnect(p.id)}>
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() => onDisconnect(p.id)}
                        title="Disconnect"
                      >
                        <Unplug className="h-4 w-4" />
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      className={cn('w-full h-10 font-bold shadow-xs', p.btnCls)}
                      onClick={() => onConnect(p.id)}
                    >
                      <Link2 className="h-4 w-4 mr-1.5" /> {p.btnLabel} <ArrowRight className="h-4 w-4 ml-1.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Clean 3-Step Workflow Guide */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#142746]">
            Quick Setup Guide
          </h3>
          <span className="text-[11px] font-semibold text-slate-500">3 simple steps to go live</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 flex items-start gap-3">
            <span className="h-7 w-7 rounded-lg bg-[#142746] text-amber-300 font-extrabold flex items-center justify-center shrink-0">
              1
            </span>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Step 01</div>
              <div className="font-bold text-[#142746] text-[13px] mt-0.5">Connect Account</div>
              <div className="text-slate-600 mt-0.5 leading-relaxed">
                Enter your Ad Account ID &amp; optional API token.
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 flex items-start gap-3">
            <span className="h-7 w-7 rounded-lg bg-blue-600 text-white font-extrabold flex items-center justify-center shrink-0">
              2
            </span>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Step 02</div>
              <div className="font-bold text-[#142746] text-[13px] mt-0.5">Sync Campaigns</div>
              <div className="text-slate-600 mt-0.5 leading-relaxed">
                Pull active campaigns, spend &amp; clicks automatically.
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/50 p-3.5 flex items-start gap-3">
            <span className="h-7 w-7 rounded-lg bg-emerald-600 text-white font-extrabold flex items-center justify-center shrink-0">
              3
            </span>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Step 03</div>
              <div className="font-bold text-[#142746] text-[13px] mt-0.5">Auto-Capture Leads</div>
              <div className="text-slate-600 mt-0.5 leading-relaxed">
                Paste the Webhook URL in FB/IG Lead Forms or Zapier.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 6. LEAD ATTRIBUTION */
function getSourceBadge(source: string) {
  const s = source.toLowerCase();
  if (s.includes('facebook') || s.includes('instagram') || s.includes('meta')) {
    return {
      label: source,
      cls: 'bg-blue-50 text-blue-700 border-blue-200',
      dot: 'bg-[#1877F2]',
    };
  }
  if (s.includes('google') || s.includes('youtube')) {
    return {
      label: source,
      cls: 'bg-sky-50 text-sky-700 border-sky-200',
      dot: 'bg-[#4285F4]',
    };
  }
  if (s.includes('website') || s.includes('landing')) {
    return {
      label: source,
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-500',
    };
  }
  if (s.includes('referral') || s.includes('agent')) {
    return {
      label: source,
      cls: 'bg-violet-50 text-violet-700 border-violet-200',
      dot: 'bg-violet-500',
    };
  }
  return {
    label: source,
    cls: 'bg-slate-50 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
  };
}

function getStageBadge(stage: string) {
  const st = stage.toLowerCase();
  if (st.includes('booked') || st.includes('won') || st.includes('converted')) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (st.includes('negotiation')) {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  if (st.includes('visit')) {
    return 'bg-blue-50 text-blue-700 border-blue-200';
  }
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

function formatBudgetDisplay(raw: string) {
  const num = Number(String(raw).replace(/[^0-9.]/g, ''));
  if (!Number.isNaN(num) && num >= 1000) return fmtInr(num);
  return raw || '—';
}

function AdPlatformBadge({ source }: { source: string }) {
  const s = source.toLowerCase();
  if (s.includes('facebook')) {
    return (
      <span className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-[11px] font-semibold text-blue-800">
        <span className="flex h-4 w-4 items-center justify-center rounded bg-[#1877F2] text-[10px] font-black text-white">
          f
        </span>
        {source}
      </span>
    );
  }
  if (s.includes('instagram')) {
    return (
      <span className="inline-flex items-center gap-2 rounded-lg border border-pink-200 bg-pink-50/70 px-2.5 py-1 text-[11px] font-semibold text-pink-800">
        <span className="flex h-4 w-4 items-center justify-center rounded bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af]">
          <span className="h-2 w-2 rounded-full border border-white" />
        </span>
        {source}
      </span>
    );
  }
  if (s.includes('meta')) {
    return (
      <span className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-[11px] font-semibold text-blue-800">
        <PlatformBrandIcon platform="meta_ads" size="sm" />
        {source}
      </span>
    );
  }
  if (s.includes('google')) {
    return (
      <span className="inline-flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50/70 px-2.5 py-1 text-[11px] font-semibold text-sky-800">
        <PlatformBrandIcon platform="google_ads" size="sm" />
        {source}
      </span>
    );
  }
  if (s.includes('youtube')) {
    return (
      <span className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50/70 px-2.5 py-1 text-[11px] font-semibold text-red-800">
        <PlatformBrandIcon platform="youtube" size="sm" />
        {source}
      </span>
    );
  }
  const src = getSourceBadge(source);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold',
        src.cls
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', src.dot)} />
      {src.label}
    </span>
  );
}

export function LeadAttributionSection({
  data,
  onAddLead: _onAddLead,
  onQualify,
  onDeal,
}: {
  data: GrowthData;
  onAddLead: () => void;
  onQualify: (lead: GrowthData['leads'][number]) => void;
  onDeal: (lead: GrowthData['leads'][number]) => void;
}) {
  const s = data.summary;
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'meta_paid' | 'meta_only' | 'google_yt' | 'all'>('meta_paid');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<5 | 10 | 25>(5);

  const isMetaSource = (src: string) => /facebook|instagram|meta/i.test(src);
  const isGoogleYtSource = (src: string) => /google|youtube/i.test(src);
  const isPaidSource = (src: string) => isMetaSource(src) || isGoogleYtSource(src);

  const paidLeads = data.leads.filter((l) => isPaidSource(l.sourceOfInquiry));
  const metaLeads = data.leads.filter((l) => isMetaSource(l.sourceOfInquiry));
  const googleYtLeads = data.leads.filter((l) => isGoogleYtSource(l.sourceOfInquiry));

  const adQualifiedCount = paidLeads.filter(
    (l) => (l.qualificationScore || 0) >= 60 || /high|medium/i.test(l.buyingIntent || '')
  ).length;
  const adBookedCount = paidLeads.filter((l) =>
    /booked|won|converted/i.test(l.journeyStage || '')
  ).length;
  const adQualRate =
    paidLeads.length > 0 ? Math.round((adQualifiedCount / paidLeads.length) * 100) : 0;

  const filteredLeads = data.leads.filter((l) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.mobile.toLowerCase().includes(q) ||
      (l.propertyName || '').toLowerCase().includes(q) ||
      (l.assigneeName || '').toLowerCase().includes(q);
    const matchesSource =
      sourceFilter === 'all'
        ? true
        : sourceFilter === 'meta_paid'
        ? isPaidSource(l.sourceOfInquiry)
        : sourceFilter === 'meta_only'
        ? isMetaSource(l.sourceOfInquiry)
        : isGoogleYtSource(l.sourceOfInquiry);
    const matchesStage =
      stageFilter === 'all' ||
      l.journeyStage.toLowerCase().includes(stageFilter);
    return matchesSearch && matchesSource && matchesStage;
  });

  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedLeads = filteredLeads.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  return (
    <div className="space-y-5">
      {/* Top 4 Ad-Focused KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 border-t-2 border-t-blue-500 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Ad Leads</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-extrabold text-[#142746] tabular-nums">
            {paidLeads.length}
          </div>
          <div className="mt-1 text-[11px] font-medium text-slate-500">
            {metaLeads.length} Meta • {googleYtLeads.length} Google / YouTube
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 border-t-2 border-t-amber-500 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Avg. Cost Per Lead</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-extrabold text-slate-900 tabular-nums">
            {fmtInr(s.cpl)}
          </div>
          <div className="mt-1 text-[11px] font-medium text-slate-500">
            Across {s.activeCampaigns} active campaigns
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 border-t-2 border-t-indigo-500 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Ad Qualified Rate</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-extrabold text-indigo-700 tabular-nums">
            {adQualRate}%
          </div>
          <div className="mt-1 text-[11px] font-medium text-slate-500">
            {adQualifiedCount} of {paidLeads.length} ad leads qualified
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 border-t-2 border-t-emerald-500 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Ad Bookings &amp; Revenue</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-extrabold text-emerald-700 tabular-nums">
            {adBookedCount} Booked
          </div>
          <div className="mt-1 text-[11px] font-medium text-slate-500">
            {fmtInr(s.totalRevenue)} attributed revenue
          </div>
        </div>
      </div>

      {/* Main Ad-Attributed Leads Table Card */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        {/* Header + Direct CRM Shift */}
        <div className="px-5 py-4 border-b border-slate-200/80 bg-gradient-to-r from-[#142746]/[0.05] via-blue-50/50 to-emerald-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#142746] to-[#1e3a66] text-amber-300 shadow-xs">
              <Megaphone className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[#142746]">
                Ad-Attributed Leads
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Leads captured from Meta, Google &amp; YouTube ad campaigns.
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/enquiries"
            className="inline-flex items-center gap-2 rounded-lg border border-blue-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-[#142746] shadow-2xs transition hover:border-blue-400 hover:bg-blue-50/60 whitespace-nowrap self-start sm:self-auto"
          >
            <Users className="h-3.5 w-3.5 text-blue-600" />
            Open All Leads CRM
            <ArrowRight className="h-3.5 w-3.5 text-blue-500" />
          </Link>
        </div>

        {/* Segmented Source Tabs + Search & Stage Toolbar */}
        <div className="px-5 py-3 bg-slate-50/50 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center rounded-lg bg-slate-100 p-1 gap-1 border border-slate-200">
            {[
              { id: 'meta_paid' as const, label: 'Paid Ads', count: paidLeads.length, activeCls: 'bg-[#142746] text-white shadow-xs' },
              { id: 'meta_only' as const, label: 'Meta (FB / IG)', count: metaLeads.length, activeCls: 'bg-blue-600 text-white shadow-xs' },
              { id: 'google_yt' as const, label: 'Google & YouTube', count: googleYtLeads.length, activeCls: 'bg-sky-600 text-white shadow-xs' },
              { id: 'all' as const, label: 'All Sources', count: data.leads.length, activeCls: 'bg-emerald-600 text-white shadow-xs' },
            ].map((tab) => {
              const active = sourceFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSourceFilter(tab.id);
                    setPage(1);
                  }}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition',
                    active
                      ? tab.activeCls
                      : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      'rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200/80 text-slate-600'
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name, phone, project..."
                className="h-9 w-60 rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#142746] focus:outline-none shadow-2xs"
              />
            </div>
            <select
              value={stageFilter}
              onChange={(e) => {
                setStageFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#142746] focus:outline-none shadow-2xs"
            >
              <option value="all">All Stages</option>
              <option value="booked">Booked</option>
              <option value="negotiation">Negotiation</option>
              <option value="visit">Site Visit</option>
              <option value="new">New</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <th className="py-3 px-5">Lead</th>
                <th className="py-3 px-3">Ad Platform</th>
                <th className="py-3 px-3">Budget &amp; Intent</th>
                <th className="py-3 px-3">Executive</th>
                <th className="py-3 px-3">Stage</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedLeads.map((l) => {
                const intentUp = (l.buyingIntent || 'medium').toUpperCase();
                const score = l.qualificationScore || 70;
                const intentCls =
                  intentUp === 'HIGH'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : intentUp === 'LOW'
                    ? 'bg-slate-100 text-slate-600 border-slate-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200';
                const scoreBarCls =
                  score >= 80 ? 'bg-emerald-500' : score >= 60 ? 'bg-blue-500' : 'bg-amber-500';
                const execInitials = (l.assigneeName || 'SE')
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <tr key={l.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#142746]/8 text-xs font-bold text-[#142746] border border-slate-200">
                          {l.name.slice(0, 1).toUpperCase()}
                        </span>
                        <div>
                          <div className="font-bold text-[#142746]">{l.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {l.mobile}
                            {l.propertyName ? ` • ${l.propertyName}` : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <AdPlatformBadge source={l.sourceOfInquiry} />
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 tabular-nums">
                          {formatBudgetDisplay(l.budget)}
                        </span>
                        <span
                          className={cn(
                            'rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase',
                            intentCls
                          )}
                        >
                          {intentUp}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={cn('h-full rounded-full', scoreBarCls)}
                            style={{ width: `${Math.min(100, score)}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-semibold text-slate-500 tabular-nums">
                          {score}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="inline-flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                          {execInitials}
                        </span>
                        <span className="font-medium text-slate-700">{l.assigneeName}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={cn(
                          'inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-semibold capitalize',
                          getStageBadge(l.journeyStage)
                        )}
                      >
                        {l.journeyStage.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button size="sm" variant="outline" className="h-7 px-2.5 text-xs" onClick={() => onQualify(l)}>
                          Qualify
                        </Button>
                        <Button size="sm" className="h-7 px-2.5 text-xs bg-[#142746] hover:bg-[#1c3663] text-white" onClick={() => onDeal(l)}>
                          Deal
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {pagedLeads.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No ad leads match your current filter. Try switching to &ldquo;All Sources&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Always-Visible Clean Pagination Bar */}
        <div className="px-5 py-3 bg-slate-50/60 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-3">
            <span>
              Showing{' '}
              <strong className="text-slate-900">
                {filteredLeads.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filteredLeads.length)}
              </strong>{' '}
              of <strong className="text-slate-900">{filteredLeads.length}</strong> leads
            </span>
            <div className="flex items-center gap-1.5 border-l border-slate-200 pl-3">
              <span className="text-slate-500">Rows:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value) as 5 | 10 | 25);
                  setPage(1);
                }}
                className="h-7 rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={cn(
                  'inline-flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold transition border',
                  p === safePage
                    ? 'bg-[#142746] text-white border-[#142746]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                )}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 7. WORKFLOW BUILDER */
interface WorkflowNodeItem {
  id: string;
  branch: 'main' | 'yes' | 'no';
  type: 'trigger' | 'condition' | 'action' | 'delay';
  title: string;
  subtitle: string;
}

const INITIAL_WORKFLOW_NODES: WorkflowNodeItem[] = [
  { id: 'n1', branch: 'main', type: 'trigger', title: 'New Lead Received', subtitle: 'Trigger: Meta / Google / Portal' },
  { id: 'n2', branch: 'main', type: 'condition', title: 'Check Project', subtitle: 'Match Project & Budget Slab' },
  { id: 'n3', branch: 'main', type: 'condition', title: 'High Intent?', subtitle: 'Condition: Score ≥ 70%' },
  { id: 'n4', branch: 'yes', type: 'action', title: 'Assign Executive', subtitle: 'Smart Round-Robin Routing' },
  { id: 'n5', branch: 'yes', type: 'action', title: 'Send WhatsApp', subtitle: 'Instant Brochure + Visit Link' },
  { id: 'n6', branch: 'no', type: 'delay', title: 'Add Tag (Nurture)', subtitle: 'Drip Follow-up Sequence' },
];

export function WorkflowBuilderSection() {
  const [builderTab, setBuilderTab] = useState<'canvas' | 'rules' | 'followups'>('canvas');
  const [viewMode, setViewMode] = useState<'flow' | 'list'>('flow');
  const [activeTool, setActiveTool] = useState<'select' | 'add' | 'delete' | 'move'>('select');
  const [zoom, setZoom] = useState<85 | 100 | 115>(100);
  const [nodes, setNodes] = useState<WorkflowNodeItem[]>(INITIAL_WORKFLOW_NODES);
  const [undoStack, setUndoStack] = useState<WorkflowNodeItem[][]>([]);
  const [redoStack, setRedoStack] = useState<WorkflowNodeItem[][]>([]);
  const [dragOverBranch, setDragOverBranch] = useState<'main' | 'yes' | 'no' | null>(null);
  const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('n1');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [editingNode, setEditingNode] = useState<WorkflowNodeItem | null>(null);
  const [workflowStatus, setWorkflowStatus] = useState<'ready' | 'draft' | 'active'>('ready');
  const [statusNote, setStatusNote] = useState('Drag & drop nodes or click to build your automation.');

  const mainNodes = nodes.filter((n) => n.branch === 'main');
  const yesNodes = nodes.filter((n) => n.branch === 'yes');
  const noNodes = nodes.filter((n) => n.branch === 'no');

  function commitNodes(updater: (prev: WorkflowNodeItem[]) => WorkflowNodeItem[]) {
    setNodes((prev) => {
      const next = updater(prev);
      setUndoStack((u) => [...u.slice(-19), prev]);
      setRedoStack([]);
      return next;
    });
  }

  function handleUndo() {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, nodes]);
    setUndoStack((u) => u.slice(0, -1));
    setNodes(previous);
  }

  function handleRedo() {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, nodes]);
    setRedoStack((r) => r.slice(0, -1));
    setNodes(next);
  }

  const nodeStyle = (type: WorkflowNodeItem['type']) => {
    if (type === 'trigger') {
      return {
        wrap: 'border-blue-300 bg-blue-50/80',
        iconBg: 'bg-blue-600 text-white',
        Icon: Users,
      };
    }
    if (type === 'condition') {
      return {
        wrap: 'border-amber-300 bg-amber-50/80',
        iconBg: 'bg-amber-500 text-white',
        Icon: Clock,
      };
    }
    if (type === 'delay') {
      return {
        wrap: 'border-violet-300 bg-violet-50/80',
        iconBg: 'bg-violet-600 text-white',
        Icon: Tag,
      };
    }
    return {
      wrap: 'border-emerald-300 bg-emerald-50/80',
      iconBg: 'bg-emerald-600 text-white',
      Icon: Send,
    };
  };

  function handleAddNode(
    type: WorkflowNodeItem['type'],
    branch: 'main' | 'yes' | 'no' = 'yes',
    insertBeforeId?: string
  ) {
    const labelMap = {
      trigger: { title: 'New Trigger Event', subtitle: 'On Lead / Form Submit' },
      condition: { title: 'Budget Check', subtitle: 'Condition: Budget ≥ ₹50L' },
      action: { title: 'Send Notification', subtitle: 'Alert Sales Executive' },
      delay: { title: 'Wait 2 Hours', subtitle: 'Delay before next step' },
    };
    const next: WorkflowNodeItem = {
      id: `n_${Date.now()}`,
      branch,
      type,
      title: labelMap[type].title,
      subtitle: labelMap[type].subtitle,
    };
    commitNodes((prev) => {
      if (!insertBeforeId) return [...prev, next];
      const idx = prev.findIndex((p) => p.id === insertBeforeId);
      if (idx === -1) return [...prev, next];
      const copy = [...prev];
      copy.splice(idx, 0, next);
      return copy;
    });
    setSelectedNodeId(next.id);
    setActiveTool('select');
  }

  function handleMoveNode(draggedId: string, targetBranch: 'main' | 'yes' | 'no', targetNodeId?: string) {
    if (draggedId === targetNodeId) return;
    commitNodes((prev) => {
      const moving = prev.find((n) => n.id === draggedId);
      if (!moving) return prev;
      const without = prev.filter((n) => n.id !== draggedId);
      const updated = { ...moving, branch: targetBranch };
      if (!targetNodeId) return [...without, updated];
      const idx = without.findIndex((n) => n.id === targetNodeId);
      if (idx === -1) return [...without, updated];
      without.splice(idx, 0, updated);
      return without;
    });
  }

  function handleDropOnBranch(e: React.DragEvent, branch: 'main' | 'yes' | 'no', targetNodeId?: string) {
    e.preventDefault();
    e.stopPropagation();
    setDragOverBranch(null);
    setDragOverNodeId(null);
    const newType = e.dataTransfer.getData('workflow/new-type') as WorkflowNodeItem['type'] | '';
    const moveId = e.dataTransfer.getData('workflow/move-id');
    if (newType && ['trigger', 'condition', 'action', 'delay'].includes(newType)) {
      handleAddNode(newType, branch, targetNodeId);
    } else if (moveId) {
      handleMoveNode(moveId, branch, targetNodeId);
    }
  }

  function handleDeleteNode(id: string) {
    commitNodes((prev) => prev.filter((n) => n.id !== id));
    setOpenMenuId(null);
  }

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingNode) return;
    commitNodes((prev) => prev.map((n) => (n.id === editingNode.id ? editingNode : n)));
    setEditingNode(null);
  }

  function renderNodeCard(node: WorkflowNodeItem, widthCls = 'w-72') {
    const st = nodeStyle(node.type);
    const Icon = st.Icon;
    const isSelected = selectedNodeId === node.id;
    const isDropTarget = dragOverNodeId === node.id;
    return (
      <div key={node.id} className="relative">
        <div
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData('workflow/move-id', node.id);
            e.dataTransfer.effectAllowed = 'move';
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverNodeId(node.id);
          }}
          onDragLeave={() => setDragOverNodeId((cur) => (cur === node.id ? null : cur))}
          onDrop={(e) => handleDropOnBranch(e, node.branch, node.id)}
          onClick={() => {
            if (activeTool === 'delete') {
              handleDeleteNode(node.id);
              return;
            }
            setSelectedNodeId(node.id);
          }}
          className={cn(
            widthCls,
            'rounded-xl border-2 px-3 py-2.5 shadow-xs transition-all cursor-grab active:cursor-grabbing flex items-center justify-between gap-2 bg-white',
            st.wrap,
            isSelected && 'ring-2 ring-[#142746] shadow-sm',
            isDropTarget && 'ring-2 ring-blue-500 border-blue-500 scale-[1.02]'
          )}
        >
          <div className="flex items-center gap-2 min-w-0">
            <GripVertical className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className={cn('h-8 w-8 rounded-lg flex items-center justify-center shrink-0', st.iconBg)}>
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 text-left">
              <div className="text-xs font-extrabold text-[#142746] truncate">{node.title}</div>
              <div className="text-[11px] font-medium text-slate-600 truncate">{node.subtitle}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenuId((cur) => (cur === node.id ? null : node.id));
            }}
            className="h-7 w-7 rounded-md hover:bg-black/5 flex items-center justify-center text-slate-600 shrink-0"
            title="Node options"
          >
            <MoreVertical className="h-3.5 w-3.5" />
          </button>
        </div>

        {openMenuId === node.id && (
          <div className="absolute right-0 top-12 z-30 w-40 rounded-xl border border-slate-200 bg-white shadow-lg py-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setEditingNode(node);
                setOpenMenuId(null);
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-slate-50 font-semibold text-slate-700"
            >
              Edit Step
            </button>
            <button
              type="button"
              onClick={() => {
                handleAddNode('action', node.branch);
                setOpenMenuId(null);
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-slate-50 font-semibold text-slate-700"
            >
              Add Step Below
            </button>
            <button
              type="button"
              onClick={() => handleDeleteNode(node.id)}
              className="w-full text-left px-3 py-1.5 hover:bg-rose-50 font-semibold text-rose-600"
            >
              Delete Node
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Unified Automation Tabs (Workflow Canvas | Automation Rules | Follow-up Sequences) */}
      <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
        {[
          { id: 'canvas' as const, label: 'Visual Workflow Canvas', icon: GitBranch },
          { id: 'rules' as const, label: 'Automation Rules', icon: Bell },
          { id: 'followups' as const, label: 'Follow-up Sequences', icon: Clock },
        ].map((t) => {
          const Icon = t.icon;
          const active = builderTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setBuilderTab(t.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition',
                active
                  ? 'bg-[#142746] text-white shadow-2xs'
                  : 'text-slate-700 hover:bg-slate-100'
              )}
            >
              <Icon className={cn('h-3.5 w-3.5', active && 'text-amber-300')} />
              {t.label}
            </button>
          );
        })}
      </div>

      {builderTab === 'rules' ? (
        <AutomationRulesSection />
      ) : builderTab === 'followups' ? (
        <FollowUpAutomationSection />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Left / Center Canvas Area (9 cols) */}
      <div
        className="xl:col-span-9 rounded-2xl border border-slate-200 bg-[#f8fafc] p-4 sm:p-5 relative overflow-hidden flex flex-col justify-between min-h-[600px]"
        style={{
          backgroundImage: 'radial-gradient(#cbd5e1 1.25px, transparent 1.25px)',
          backgroundSize: '20px 20px',
        }}
      >
        {/* Top Canvas Bar: Flow/List Toggle + Undo/Zoom */}
        <div className="flex flex-wrap items-center justify-between gap-3 z-10">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setViewMode('flow')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition',
                viewMode === 'flow' ? 'bg-[#2563eb] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              )}
            >
              <GitBranch className="h-3.5 w-3.5" /> Flow View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition',
                viewMode === 'list' ? 'bg-[#2563eb] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              )}
            >
              <List className="h-3.5 w-3.5" /> List View
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 py-1 shadow-xs text-xs text-slate-600">
            <button
              type="button"
              disabled={undoStack.length === 0}
              onClick={handleUndo}
              className="p-1.5 rounded-md hover:bg-slate-100 disabled:opacity-40"
              title="Undo"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={redoStack.length === 0}
              onClick={handleRedo}
              className="p-1.5 rounded-md hover:bg-slate-100 disabled:opacity-40"
              title="Redo"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
            <span className="h-4 w-px bg-slate-200 mx-0.5" />
            <button
              type="button"
              onClick={() => setZoom((z) => (z === 100 ? 115 : z === 115 ? 85 : 100))}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-slate-100 font-bold text-[#142746]"
            >
              <ZoomIn className="h-3.5 w-3.5" /> {zoom}%
            </button>
            <button
              type="button"
              onClick={() => setZoom(100)}
              className="p-1.5 rounded-md hover:bg-slate-100"
              title="Reset Zoom"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Main Canvas Content */}
        {viewMode === 'flow' ? (
          <div className="relative flex-1 flex items-center justify-center py-6">
            {/* Floating Left Toolbar */}
            <div className="hidden sm:flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm absolute left-0 top-8 z-10">
              {(
                [
                  { id: 'select', label: 'Select', icon: MousePointer2 },
                  { id: 'add', label: 'Add Node', icon: Plus },
                  { id: 'delete', label: 'Delete', icon: Trash2 },
                  { id: 'move', label: 'Move', icon: Move },
                ] as const
              ).map((tool) => {
                const Icon = tool.icon;
                const active = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      if (tool.id === 'add') {
                        handleAddNode('action', 'yes');
                      } else {
                        setActiveTool(tool.id);
                      }
                    }}
                    className={cn(
                      'flex flex-col items-center justify-center w-14 py-2 rounded-lg text-[10px] font-bold transition',
                      active
                        ? 'bg-blue-50 text-[#2563eb]'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-[#142746]'
                    )}
                  >
                    <Icon className="h-4 w-4 mb-1" />
                    {tool.label}
                  </button>
                );
              })}
            </div>

            {/* Visual Flowchart */}
            <div
              className="flex flex-col items-center transition-transform origin-center"
              style={{ transform: `scale(${zoom / 100})` }}
            >
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverBranch('main');
                }}
                onDragLeave={() => setDragOverBranch((cur) => (cur === 'main' ? null : cur))}
                onDrop={(e) => handleDropOnBranch(e, 'main')}
                className={cn(
                  'flex flex-col items-center rounded-2xl p-2 transition-colors',
                  dragOverBranch === 'main' && 'bg-blue-50/70 ring-2 ring-dashed ring-blue-400'
                )}
              >
                {mainNodes.map((node, idx) => (
                  <React.Fragment key={node.id}>
                    {renderNodeCard(node, 'w-72')}
                    {idx < mainNodes.length - 1 && (
                      <div className="flex flex-col items-center">
                        <div className="h-3 w-0.5 bg-slate-300" />
                        <button
                          type="button"
                          onClick={() => handleAddNode('condition', 'main')}
                          className="h-5 w-5 rounded-full bg-[#2563eb] hover:bg-blue-700 text-white flex items-center justify-center text-xs font-bold shadow-2xs"
                          title="Insert step"
                        >
                          +
                        </button>
                        <div className="h-3 w-0.5 bg-slate-300" />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Curved SVG Branch Connector */}
              <svg viewBox="0 0 360 44" className="w-80 sm:w-96 h-11 overflow-visible">
                <path d="M 180 0 C 180 22, 85 16, 85 44" fill="none" stroke="#94a3b8" strokeWidth="1.75" />
                <path d="M 180 0 C 180 22, 275 16, 275 44" fill="none" stroke="#cbd5e1" strokeWidth="1.75" />
              </svg>

              {/* Yes / No Branches (Droppable Zones) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
                {/* YES Branch */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverBranch('yes');
                  }}
                  onDragLeave={() => setDragOverBranch((cur) => (cur === 'yes' ? null : cur))}
                  onDrop={(e) => handleDropOnBranch(e, 'yes')}
                  className={cn(
                    'flex flex-col items-center rounded-2xl p-2 min-h-[120px] transition-colors',
                    dragOverBranch === 'yes' && 'bg-emerald-50/70 ring-2 ring-dashed ring-emerald-400'
                  )}
                >
                  <span className="rounded-full bg-emerald-600 text-white px-3 py-0.5 text-[11px] font-bold mb-2 shadow-2xs">
                    Yes
                  </span>
                  {yesNodes.map((yn, idx) => (
                    <React.Fragment key={yn.id}>
                      {renderNodeCard(yn, 'w-64')}
                      {idx < yesNodes.length - 1 && (
                        <div className="flex flex-col items-center">
                          <div className="h-2.5 w-0.5 bg-slate-300" />
                          <button
                            type="button"
                            onClick={() => handleAddNode('action', 'yes')}
                            className="h-5 w-5 rounded-full bg-[#2563eb] text-white flex items-center justify-center text-xs font-bold"
                          >
                            +
                          </button>
                          <div className="h-2.5 w-0.5 bg-slate-300" />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                  {yesNodes.length === 0 && (
                    <div className="w-64 rounded-xl border-2 border-dashed border-emerald-300 py-5 text-center text-[11px] font-semibold text-emerald-700">
                      Drop node here
                    </div>
                  )}
                </div>

                {/* NO Branch */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverBranch('no');
                  }}
                  onDragLeave={() => setDragOverBranch((cur) => (cur === 'no' ? null : cur))}
                  onDrop={(e) => handleDropOnBranch(e, 'no')}
                  className={cn(
                    'flex flex-col items-center rounded-2xl p-2 min-h-[120px] transition-colors',
                    dragOverBranch === 'no' && 'bg-rose-50/70 ring-2 ring-dashed ring-rose-400'
                  )}
                >
                  <span className="rounded-full bg-rose-600 text-white px-3 py-0.5 text-[11px] font-bold mb-2 shadow-2xs">
                    No
                  </span>
                  {noNodes.map((nn) => renderNodeCard(nn, 'w-64'))}
                  {noNodes.length === 0 && (
                    <div className="w-64 rounded-xl border-2 border-dashed border-rose-300 py-5 text-center text-[11px] font-semibold text-rose-700">
                      Drop node here
                    </div>
                  )}
                </div>
              </div>

              {/* Merge Connector into End */}
              <svg viewBox="0 0 360 36" className="w-80 sm:w-96 h-9 overflow-visible">
                <path d="M 85 0 C 85 24, 180 14, 180 36" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
                <path d="M 275 0 C 275 24, 180 14, 180 36" fill="none" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 3" />
              </svg>

              <div className="inline-flex items-center gap-2 rounded-xl bg-[#142746] text-white px-7 py-2 text-xs font-extrabold shadow-sm">
                <Flag className="h-3.5 w-3.5 text-amber-300" /> End
              </div>
            </div>
          </div>
        ) : (
          /* List View */
          <div className="my-6 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold uppercase text-slate-600 border-b">
                  <th className="py-2.5 px-4">Step</th>
                  <th className="py-2.5 px-3">Branch</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Details</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {nodes.map((n, i) => (
                  <tr key={n.id}>
                    <td className="py-2.5 px-4 font-bold text-[#142746]">
                      {i + 1}. {n.title}
                    </td>
                    <td className="py-2.5 px-3 uppercase font-bold text-[10px]">{n.branch}</td>
                    <td className="py-2.5 px-3 capitalize text-slate-700">{n.type}</td>
                    <td className="py-2.5 px-3 text-slate-600">{n.subtitle}</td>
                    <td className="py-2.5 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setEditingNode(n)}
                        className="text-blue-600 font-semibold hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteNode(n.id)}
                        className="text-rose-600 font-semibold hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Bottom-Left Workflow Ready Status */}
        <div className="flex items-center justify-between pt-2">
          <div className="inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs">
            <span
              className={cn(
                'h-7 w-7 rounded-full flex items-center justify-center text-white shrink-0',
                workflowStatus === 'active' ? 'bg-emerald-600' : 'bg-emerald-500'
              )}
            >
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <div className="text-xs font-extrabold text-[#142746]">
                {workflowStatus === 'active'
                  ? 'Workflow Active'
                  : workflowStatus === 'draft'
                  ? 'Draft Saved'
                  : 'Workflow Ready'}
              </div>
              <div className="text-[11px] text-slate-600">{statusNote}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel: Workflow Nodes + Quick Tip + Save/Activate (3 cols) */}
      <div className="xl:col-span-3 rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-4 shadow-xs">
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-[#142746]">Workflow Nodes</h3>
            <p className="text-[11px] text-slate-600 mt-0.5">Click any node to add it to your workflow</p>
          </div>

          <div className="space-y-2">
            {[
              { type: 'trigger' as const, label: 'Trigger', desc: 'Start with a trigger event', icon: Zap, color: 'text-blue-600 bg-blue-50' },
              { type: 'condition' as const, label: 'Condition', desc: 'Add conditions to filter leads', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
              { type: 'action' as const, label: 'Action', desc: 'Perform an action', icon: Play, color: 'text-amber-600 bg-amber-50' },
              { type: 'delay' as const, label: 'Delay', desc: 'Wait for a specific time', icon: Clock, color: 'text-violet-600 bg-violet-50' },
            ].map((node) => {
              const Icon = node.icon;
              return (
                <button
                  key={node.label}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('workflow/new-type', node.type);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onClick={() => handleAddNode(node.type, node.type === 'delay' ? 'no' : 'yes')}
                  className="w-full flex items-center justify-between gap-2.5 rounded-xl border border-slate-200 hover:border-[#142746]/40 hover:bg-slate-50/70 p-2.5 text-left transition cursor-grab active:cursor-grabbing"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GripVertical className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className={cn('h-8 w-8 rounded-lg flex items-center justify-center shrink-0', node.color)}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#142746]">{node.label}</div>
                      <div className="text-[11px] text-slate-500 truncate">{node.desc}</div>
                    </div>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                </button>
              );
            })}
            <div className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 text-left">
              <div className="flex items-center gap-2.5">
                <span className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Flag className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs font-extrabold text-[#142746]">End</div>
                  <div className="text-[11px] text-slate-500">End the workflow</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Tip Panel */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 flex items-start gap-2.5">
            <Lightbulb className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
            <div className="text-xs">
              <div className="font-extrabold text-[#142746]">Quick Tip</div>
              <p className="text-[11px] text-slate-700 mt-0.5 leading-relaxed">
                Use conditions to send different follow-ups based on lead behavior and budget.
              </p>
            </div>
          </div>
        </div>

        {/* Save Draft & Activate */}
        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 font-bold"
            onClick={() => {
              setWorkflowStatus('draft');
              setStatusNote('Workflow saved as draft.');
            }}
          >
            <Save className="h-3.5 w-3.5 mr-1.5" /> Save Draft
          </Button>
          <Button
            type="button"
            size="sm"
            className="h-9 bg-[#142746] hover:bg-[#1e3a6d] text-white font-bold"
            onClick={() => {
              setWorkflowStatus('active');
              setStatusNote('Automation is live and processing new leads.');
            }}
          >
            <Play className="h-3.5 w-3.5 mr-1.5 text-amber-400" /> Activate
          </Button>
        </div>
      </div>

      {/* Edit Node Modal */}
      {editingNode && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-2xl w-full max-w-md p-5 space-y-4 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#142746]">Edit Workflow Step</h3>
              <button type="button" onClick={() => setEditingNode(null)} className="text-slate-500 hover:text-slate-800 text-sm">
                ✕
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Step Title</label>
                <input
                  required
                  value={editingNode.title}
                  onChange={(e) => setEditingNode({ ...editingNode, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <input
                  required
                  value={editingNode.subtitle}
                  onChange={(e) => setEditingNode({ ...editingNode, subtitle: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditingNode(null)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" className="bg-[#142746] text-white">
                Save Step
              </Button>
            </div>
          </form>
        </div>
      )}
        </div>
      )}
    </div>
  );
}

/* 8. AUTOMATION RULES */
export function AutomationRulesSection() {
  const [rules, setRules] = useState([
    { id: 1, title: 'Follow-up for New Leads', desc: 'Auto create task in 15 min', active: true },
    { id: 2, title: 'Inactive Lead Alert', desc: 'Notify manager after 48h without activity', active: true },
    { id: 3, title: 'Site Visit Reminder', desc: 'Send reminder 1 day before scheduled visit', active: true },
    { id: 4, title: 'Booking Follow-up', desc: 'Send thank-you & allotment checklist', active: false },
    { id: 5, title: 'High Value Lead Alert', desc: 'Notify sales head for ₹1 Cr+ budget', active: true },
  ]);

  return (
    <div className="space-y-3">
      {rules.map((r) => (
        <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Bell className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-bold text-[#142746]">{r.title}</div>
              <div className="text-xs text-slate-500">{r.desc}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              setRules((prev) => prev.map((x) => (x.id === r.id ? { ...x, active: !x.active } : x)))
            }
            className={cn(
              'w-11 h-6 rounded-full transition-colors p-0.5 flex items-center',
              r.active ? 'bg-[#2563eb] justify-end' : 'bg-slate-300 justify-start'
            )}
          >
            <span className="h-5 w-5 rounded-full bg-white shadow-xs" />
          </button>
        </div>
      ))}
    </div>
  );
}

/* 9. FOLLOW-UP AUTOMATION */
export function FollowUpAutomationSection() {
  const steps = [
    { step: 1, title: 'Initial Contact', timing: 'Within 15 min', channel: 'WhatsApp + Call Task', active: true },
    { step: 2, title: 'Site Visit Reminder', timing: 'Before 1 day', channel: 'SMS + WhatsApp Location', active: true },
    { step: 3, title: 'Booking Follow-up', timing: 'After Booking', channel: 'Email Cost Sheet + Payment Plan', active: true },
  ];

  return (
    <div className="space-y-3">
      {steps.map((s) => (
        <div key={s.step} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="h-8 w-8 rounded-full bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center">
              {s.step}
            </span>
            <div>
              <div className="text-sm font-bold text-[#142746]">
                {s.step}. {s.title}
              </div>
              <div className="text-xs text-slate-500">
                {s.timing} • {s.channel}
              </div>
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-[11px] font-bold text-emerald-700">
            Active
          </span>
        </div>
      ))}
    </div>
  );
}

/* 10. EXECUTION HISTORY */
export function ExecutionHistorySection({ data }: { data: GrowthData }) {
  const [typeFilter, setTypeFilter] = useState<'all' | 'routing' | 'visit'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [selectedLog, setSelectedLog] = useState<{
    id: string;
    timestamp: string;
    kind: 'routing' | 'visit';
    workflow: string;
    source: string;
    leadName: string;
    assignee: string;
    project: string;
    status: string;
  } | null>(null);

  const logs = [
    ...data.leads.map((l) => ({
      id: `lead-${l.id}`,
      timestamp: l.createdAt,
      kind: 'routing' as const,
      workflow: 'Lead Auto-Routing',
      source: l.sourceOfInquiry || 'Direct',
      leadName: l.name,
      assignee: l.assigneeName,
      project: l.propertyName,
      status: l.assignId > 0 ? 'Success' : 'Queued',
    })),
    ...data.siteVisits.map((v) => ({
      id: `visit-${v.id}`,
      timestamp: v.scheduledAt,
      kind: 'visit' as const,
      workflow: 'Site Visit Automation',
      source: v.campaignName || 'Direct',
      leadName: v.leadName,
      assignee: v.executiveName,
      project: v.propertyName,
      status: v.attendance === 'attended' ? 'Completed' : 'Scheduled',
    })),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const routingCount = logs.filter((l) => l.kind === 'routing').length;
  const visitCount = logs.filter((l) => l.kind === 'visit').length;
  const successCount = logs.filter((l) => l.status === 'Success' || l.status === 'Completed').length;
  const successRate = logs.length > 0 ? Math.round((successCount / logs.length) * 100) : 100;

  const tabFiltered = typeFilter === 'all' ? logs : logs.filter((l) => l.kind === typeFilter);
  const q = searchQuery.trim().toLowerCase();
  const filtered = q
    ? tabFiltered.filter(
        (l) =>
          l.leadName.toLowerCase().includes(q) ||
          l.assignee.toLowerCase().includes(q) ||
          l.source.toLowerCase().includes(q) ||
          l.workflow.toLowerCase().includes(q)
      )
    : tabFiltered;

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-5">
      {/* Clean White Header Card */}
      <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#142746]">Execution History</h1>
          <p className="text-sm font-medium text-slate-700 mt-0.5">
            Real-time audit logs of lead auto-routing, follow-ups, and site visit automations.
          </p>
        </div>
        <Link
          href="/dashboard/growth-engine/workflow-builder"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#142746] hover:bg-[#1e3a6d] text-white px-4 py-2 text-xs font-bold transition shadow-2xs shrink-0"
        >
          Open Workflow Builder <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
        </Link>
      </div>

      {/* 4 Crisp White KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-slate-200/90 border-t-4 border-t-[#142746] p-4 shadow-xs flex items-start justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Executions</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums text-[#142746]">{logs.length}</div>
            <div className="text-[11px] font-semibold text-slate-600 mt-1">All automated events</div>
          </div>
          <span className="h-10 w-10 rounded-xl bg-[#142746]/10 text-[#142746] flex items-center justify-center shrink-0">
            <Zap className="h-5 w-5" />
          </span>
        </div>

        <div className="rounded-xl bg-white border border-slate-200/90 border-t-4 border-t-blue-600 p-4 shadow-xs flex items-start justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Lead Auto-Routing</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums text-[#142746]">{routingCount}</div>
            <div className="text-[11px] font-semibold text-blue-700 mt-1">Assigned to executives</div>
          </div>
          <span className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Users className="h-5 w-5" />
          </span>
        </div>

        <div className="rounded-xl bg-white border border-slate-200/90 border-t-4 border-t-amber-500 p-4 shadow-xs flex items-start justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Site Visit Triggers</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums text-[#142746]">{visitCount}</div>
            <div className="text-[11px] font-semibold text-amber-700 mt-1">Scheduled &amp; tracked</div>
          </div>
          <span className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <CalendarCheck2 className="h-5 w-5" />
          </span>
        </div>

        <div className="rounded-xl bg-white border border-slate-200/90 border-t-4 border-t-emerald-600 p-4 shadow-xs flex items-start justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Success Rate</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums text-[#142746]">{successRate}%</div>
            <div className="text-[11px] font-semibold text-emerald-700 mt-1">{successCount} completed runs</div>
          </div>
          <span className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </span>
        </div>
      </div>

      {/* Main White Logs Card */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {/* Segmented Filter Tabs + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
            {(
              [
                { id: 'all', label: 'All Logs', count: logs.length },
                { id: 'routing', label: 'Lead Routing', count: routingCount },
                { id: 'visit', label: 'Site Visits', count: visitCount },
              ] as const
            ).map((t) => {
              const active = typeFilter === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTypeFilter(t.id);
                    setPage(1);
                  }}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-bold transition-all flex items-center gap-2',
                    active
                      ? 'bg-[#142746] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white/70 hover:text-[#142746]'
                  )}
                >
                  <span>{t.label}</span>
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums leading-none',
                      active ? 'bg-amber-400 text-[#142746]' : 'bg-slate-200/80 text-slate-700'
                    )}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative flex items-center">
            <Search className="h-4 w-4 text-slate-500 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search lead, executive, or source..."
              className="h-9 w-full md:w-72 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs font-medium text-slate-800 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:border-[#142746]"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/80 text-xs font-bold uppercase tracking-wide text-slate-700 border-b border-slate-200">
                <th className="py-3 px-5">Timestamp</th>
                <th className="py-3 px-3">Workflow / Event</th>
                <th className="py-3 px-3">Source</th>
                <th className="py-3 px-3">Target &amp; Assignee</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {paged.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-5 font-medium text-slate-600 whitespace-nowrap">
                    {new Date(row.timestamp).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          'h-7 w-7 rounded-lg flex items-center justify-center shrink-0',
                          row.kind === 'routing' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                        )}
                      >
                        {row.kind === 'routing' ? <Zap className="h-3.5 w-3.5" /> : <CalendarCheck2 className="h-3.5 w-3.5" />}
                      </span>
                      <div>
                        <div className="font-bold text-[#142746]">{row.workflow}</div>
                        <div className="text-[11px] font-medium text-slate-500">{row.project}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="inline-flex rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      {row.source}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="font-bold text-slate-900">{row.leadName}</span>
                    <span className="mx-1.5 text-slate-400">→</span>
                    <span className="font-semibold text-blue-700">{row.assignee}</span>
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold border',
                        row.status === 'Success' || row.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      )}
                    >
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          row.status === 'Success' || row.status === 'Completed' ? 'bg-emerald-500' : 'bg-amber-500'
                        )}
                      />
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 px-2.5 text-[11px]"
                      onClick={() => setSelectedLog(row)}
                    >
                      Details
                    </Button>
                  </td>
                </tr>
              ))}
              {paged.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    <AlertCircle className="h-4 w-4 inline mr-1" /> No matching execution logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-700 font-medium">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              Showing{' '}
              <strong className="text-[#142746] tabular-nums">
                {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filtered.length)}
              </strong>{' '}
              of <strong className="text-[#142746] tabular-nums">{filtered.length}</strong> logs
            </span>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600">
              Rows:
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="h-7 rounded-md border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700"
              >
                <option value={8}>8</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
              </select>
            </label>
          </div>

          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold inline-flex items-center gap-1 disabled:opacity-40 hover:bg-slate-100"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
              <button
                key={pNum}
                type="button"
                onClick={() => setPage(pNum)}
                className={cn(
                  'h-8 min-w-[32px] px-2 rounded-lg text-xs font-bold border tabular-nums',
                  safePage === pNum
                    ? 'bg-[#142746] text-amber-300 border-[#142746]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                )}
              >
                {pNum}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold inline-flex items-center gap-1 disabled:opacity-40 hover:bg-slate-100"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Log Details Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Automation Execution Trace
                </span>
                <h3 className="text-base font-extrabold text-[#142746]">{selectedLog.workflow}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 flex items-center justify-center text-sm font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600 font-semibold">Timestamp</span>
                <span className="font-bold text-[#142746]">{new Date(selectedLog.timestamp).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600 font-semibold">Lead</span>
                <span className="font-bold text-[#142746]">{selectedLog.leadName}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600 font-semibold">Source</span>
                <span className="font-bold text-slate-800">{selectedLog.source}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600 font-semibold">Project</span>
                <span className="font-bold text-slate-800">{selectedLog.project}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-600 font-semibold">Assigned Executive</span>
                <span className="font-bold text-blue-700">{selectedLog.assignee}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-600 font-semibold">Status</span>
                <span className="font-bold text-emerald-700">{selectedLog.status}</span>
              </div>
            </div>
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <Button size="sm" variant="outline" onClick={() => setSelectedLog(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
