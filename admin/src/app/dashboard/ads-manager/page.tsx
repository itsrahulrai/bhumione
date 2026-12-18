'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  Megaphone,
  TrendingUp,
  Users,
  CalendarCheck2,
  IndianRupee,
  Plus,
  Copy,
  CheckCircle2,
  Zap,
  Sparkles,
  Pause,
  Play,
  MapPin,
  Star,
  RefreshCw,
  Target,
  PhoneCall,
  Link2,
  Unplug,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { apiFetch } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import {
  AdAccountsSection,
  AdsManagerSection,
  AutomationRulesSection,
  CampaignsSection,
  ExecutionHistorySection,
  FollowUpAutomationSection,
  LeadAttributionSection,
  OverviewSection,
  WorkflowBuilderSection,
  type GrowthData,
} from '@/components/growth-engine/GrowthEngineSections';

type TabId = 'connect' | 'campaigns' | 'leads' | 'roi';
type PlatformId = 'meta_ads' | 'google_ads' | 'youtube';

interface IntegrationItem {
  id: number;
  platform: PlatformId;
  accountName: string;
  adAccountId: string;
  pageId: string | null;
  hasToken: boolean;
  tokenPreview: string | null;
  webhookSecret: string;
  status: string;
  lastSyncedAt: string | null;
  lastSyncMessage: string | null;
}

interface OverviewData {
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
    costPerVisit: number;
    costPerBooking: number;
    overallRoiPct: number;
    overallRoas: number;
  };
  journeyStages: Array<{ key: string; label: string; count: number }>;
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
    objective: string;
    status: string;
    propertyId: number | null;
    propertyName: string;
    budget: number;
    spent: number;
    impressions: number;
    clicks: number;
    ctr: number;
    utmSource: string | null;
    utmMedium: string | null;
    utmCampaign: string | null;
    landingUrl: string | null;
    autoAssign: boolean;
    leadsCount: number;
    qualifiedCount: number;
    visitsCount: number;
    attendedVisits: number;
    bookingsCount: number;
    revenue: number;
    cpl: number;
    cpb: number;
    roiPct: number;
    roas: number;
  }>;
  leads: Array<{
    id: number;
    name: string;
    mobile: string;
    email: string;
    sourceOfInquiry: string;
    campaignId: number | null;
    utmSource: string | null;
    utmCampaign: string | null;
    status: string;
    salesStatus: string;
    budget: string;
    qualificationScore: number;
    buyingIntent: string;
    preferredLocation: string;
    preferredConfig: string;
    journeyStage: string;
    quotedAmount: number;
    negotiatedAmount: number;
    bookedAmount: number;
    negotiationNotes: string | null;
    propertyId: number;
    propertyName: string;
    flatNumber: string;
    assignId: number;
    assigneeName: string;
    nextFollowUp: string | null;
    siteVisitsCount: number;
    createdAt: string;
  }>;
  siteVisits: Array<{
    id: number;
    enquiryId: number;
    leadName: string;
    leadMobile: string;
    leadBudget: string;
    campaignId: number | null;
    campaignName: string;
    propertyId: number | null;
    propertyName: string;
    executiveId: number | null;
    executiveName: string;
    scheduledAt: string;
    status: string;
    attendance: string;
    pickupRequired: boolean;
    feedback: string | null;
    interestRating: number | null;
  }>;
  properties: Array<{ id: number; name: string }>;
  executives: Array<{ id: number; name: string; email: string; role: string }>;
  integrations: IntegrationItem[];
}

const CHANNEL_LABEL: Record<string, string> = {
  meta_ads: 'Facebook & Instagram (Meta)',
  google_ads: 'Google Ads',
  youtube: 'YouTube Video Ads',
  portal: 'Property Portals',
  landing_page: 'Landing Page',
  organic: 'Organic / Direct',
};

const PLATFORM_META: Array<{
  id: PlatformId;
  title: string;
  subtitle: string;
  badge: string;
  accent: string;
  idPlaceholder: string;
  idLabel: string;
  pageLabel?: string;
}> = [
  {
    id: 'meta_ads',
    title: 'Facebook & Instagram (Meta Ads)',
    subtitle: 'Connect Meta Ad Account to sync live campaigns, spend, clicks & capture FB/IG Lead Forms automatically.',
    badge: 'Meta Business',
    accent: 'bg-blue-600',
    idLabel: 'Meta Ad Account ID',
    idPlaceholder: 'act_123456789012345',
    pageLabel: 'FB Page / Instagram Account ID (Optional)',
  },
  {
    id: 'google_ads',
    title: 'Google Search & Display Ads',
    subtitle: 'Connect Google Ads Customer ID to track search campaigns, cost-per-lead & booking ROAS.',
    badge: 'Google Ads',
    accent: 'bg-emerald-600',
    idLabel: 'Google Ads Customer ID',
    idPlaceholder: '123-456-7890',
  },
  {
    id: 'youtube',
    title: 'YouTube Video Campaigns',
    subtitle: 'Track project walkthrough video ads, impressions, enquiries & site visit conversions.',
    badge: 'YouTube Ads',
    accent: 'bg-rose-600',
    idLabel: 'YouTube / Google Video Account ID',
    idPlaceholder: 'UC_xxxxxxxxxxxx',
  },
];

const STAGE_BADGE: Record<string, string> = {
  lead_generated: 'bg-slate-100 text-slate-700',
  qualified: 'bg-sky-50 text-sky-700 border border-sky-200',
  assigned: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  follow_up: 'bg-amber-50 text-amber-800 border border-amber-200',
  site_visit: 'bg-purple-50 text-purple-700 border border-purple-200',
  negotiation: 'bg-orange-50 text-orange-800 border border-orange-200',
  booked: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

function fmtInr(n: number) {
  if (!n) return '₹0';
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export default function AdsManagerPage() {
  const { toast } = useToast();
  const pathname = usePathname();
  const initialTab: TabId = pathname.endsWith('/campaigns')
    ? 'campaigns'
    : pathname.endsWith('/ad-accounts')
    ? 'connect'
    : pathname.endsWith('/lead-attribution') ||
      pathname.endsWith('/workflow-builder') ||
      pathname.endsWith('/automation-rules') ||
      pathname.endsWith('/follow-up-automation') ||
      pathname.endsWith('/execution-history')
    ? 'leads'
    : pathname === '/dashboard/growth-engine'
    ? 'roi'
    : 'connect';
  const [tab, setTab] = useState<TabId>(initialTab);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [data, setData] = useState<OverviewData | null>(null);

  // Connect Account Modal
  const [connectPlatform, setConnectPlatform] = useState<PlatformId | null>(null);
  const [connectForm, setConnectForm] = useState({
    accountName: '',
    adAccountId: '',
    pageId: '',
    accessToken: '',
  });
  const [syncingPlatform, setSyncingPlatform] = useState<string | null>(null);

  // Action Modals
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [qualifyTarget, setQualifyTarget] = useState<GrowthData['leads'][number] | null>(null);
  const [negTarget, setNegTarget] = useState<GrowthData['leads'][number] | null>(null);

  // Filters
  const [channelFilter, setChannelFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');

  // Forms
  const [campStep, setCampStep] = useState<1 | 2 | 3>(1);
  const [campForm, setCampForm] = useState({
    name: '',
    channel: 'meta_ads',
    objective: 'lead_generation',
    propertyId: '',
    budgetType: 'lifetime',
    budget: '100000',
    spent: '0',
    startDate: '',
    endDate: '',
    targetLocation: 'Delhi NCR, Noida, Gurgaon',
    ageGroup: '25 - 55',
    propertyType: '2 & 3 BHK Flats',
    placements: ['Facebook Feed', 'Instagram Reels & Stories'],
    adHeadline: '',
    adPrimaryText: '',
    ctaLabel: 'Book Site Visit',
    landingUrl: '',
    utmCampaign: '',
    impressions: '0',
    clicks: '0',
    autoAssign: true,
  });

  const [leadForm, setLeadForm] = useState({
    campaignId: '',
    firstName: '',
    lastName: '',
    mobile: '',
    email: '',
    budget: '50-80 Lakhs',
    preferredLocation: '',
    preferredConfig: '2 BHK',
    buyingIntent: 'high',
    propertyId: '',
    assignId: '',
    remarks: '',
  });

  const [visitForm, setVisitForm] = useState({
    enquiryId: '',
    scheduledAt: '',
    pickupRequired: false,
    feedback: '',
  });

  const [qualifyForm, setQualifyForm] = useState({
    qualificationScore: 75,
    buyingIntent: 'high',
    budget: '',
    preferredLocation: '',
    preferredConfig: '2 BHK',
    assignId: '',
    autoAssign: false,
    nextFollowUp: '',
    followUpNote: '',
  });

  const [negForm, setNegForm] = useState({
    journeyStage: 'negotiation' as 'negotiation' | 'booked',
    quotedAmount: '',
    negotiatedAmount: '',
    bookedAmount: '',
    negotiationNotes: '',
  });

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const overview = await apiFetch<OverviewData>('/ads-manager/overview');
      setData(overview);
      // If user already has connected accounts or campaigns, default to Live Campaigns if on first load
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Ads Manager API';
      setLoadError(msg);
      toast({
        title: 'Failed to load Ads Manager',
        description: msg,
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const integrationByPlatform = useMemo(() => {
    const map = new Map<string, IntegrationItem>();
    for (const item of data?.integrations || []) {
      map.set(item.platform, item);
    }
    return map;
  }, [data]);

  const filteredCampaigns = useMemo(() => {
    if (!data) return [];
    if (channelFilter === 'all') return data.campaigns;
    return data.campaigns.filter((c) => c.channel === channelFilter);
  }, [data, channelFilter]);

  const filteredLeads = useMemo(() => {
    if (!data) return [];
    if (stageFilter === 'all') return data.leads;
    return data.leads.filter((l) => l.journeyStage === stageFilter);
  }, [data, stageFilter]);

  function openConnectModal(platform: PlatformId) {
    const existing = integrationByPlatform.get(platform);
    setConnectPlatform(platform);
    setConnectForm({
      accountName: existing?.accountName || '',
      adAccountId: existing?.adAccountId || '',
      pageId: existing?.pageId || '',
      accessToken: '',
    });
  }

  async function handleConnectSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!connectPlatform) return;
    try {
      await apiFetch('/ads-manager/integrations/connect', {
        method: 'POST',
        body: JSON.stringify({
          platform: connectPlatform,
          ...connectForm,
        }),
      });
      toast({ title: 'Ad account connected successfully', type: 'success' });
      setConnectPlatform(null);
      loadOverview();
    } catch (err) {
      toast({
        title: 'Connection failed',
        description: err instanceof Error ? err.message : 'Error',
        type: 'error',
      });
    }
  }

  async function handleSyncPlatform(platform: PlatformId) {
    setSyncingPlatform(platform);
    try {
      const res = await apiFetch<{ syncedCount: number; message: string }>(
        `/ads-manager/integrations/${platform}/sync`,
        { method: 'POST' }
      );
      toast({ title: 'Sync completed', description: res.message, type: 'success' });
      loadOverview();
    } catch (err) {
      toast({
        title: 'Sync failed',
        description: err instanceof Error ? err.message : 'Error',
        type: 'error',
      });
    } finally {
      setSyncingPlatform(null);
    }
  }

  async function handleDisconnectPlatform(platform: PlatformId) {
    try {
      await apiFetch(`/ads-manager/integrations/${platform}/disconnect`, { method: 'POST' });
      toast({ title: 'Account disconnected', type: 'success' });
      loadOverview();
    } catch (err) {
      toast({
        title: 'Disconnect failed',
        description: err instanceof Error ? err.message : 'Error',
        type: 'error',
      });
    }
  }

  async function handleSeedDemo() {
    try {
      await apiFetch('/ads-manager/seed-demo', { method: 'POST' });
      toast({ title: 'Sample campaigns & attribution loaded', type: 'success' });
      loadOverview();
    } catch (err) {
      toast({
        title: 'Could not load sample data',
        description: err instanceof Error ? err.message : 'Error',
        type: 'error',
      });
    }
  }

  async function handleCreateCampaign(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/ads-manager/campaigns', {
        method: 'POST',
        body: JSON.stringify({
          name: campForm.name,
          channel: campForm.channel,
          objective: campForm.objective,
          propertyId: campForm.propertyId ? Number(campForm.propertyId) : null,
          budget: Number(campForm.budget),
          spent: Number(campForm.spent),
          impressions: Number(campForm.impressions),
          clicks: Number(campForm.clicks),
          utmCampaign: campForm.utmCampaign || undefined,
          landingUrl: campForm.landingUrl || undefined,
          startDate: campForm.startDate || null,
          endDate: campForm.endDate || null,
          autoAssign: campForm.autoAssign,
        }),
      });
      toast({ title: 'Marketing campaign launched!', type: 'success' });
      setCampaignModalOpen(false);
      setCampStep(1);
      setCampForm({
        name: '',
        channel: 'meta_ads',
        objective: 'lead_generation',
        propertyId: '',
        budgetType: 'lifetime',
        budget: '100000',
        spent: '0',
        startDate: '',
        endDate: '',
        targetLocation: 'Delhi NCR, Noida, Gurgaon',
        ageGroup: '25 - 55',
        propertyType: '2 & 3 BHK Flats',
        placements: ['Facebook Feed', 'Instagram Reels & Stories'],
        adHeadline: '',
        adPrimaryText: '',
        ctaLabel: 'Book Site Visit',
        landingUrl: '',
        utmCampaign: '',
        impressions: '0',
        clicks: '0',
        autoAssign: true,
      });
      loadOverview();
    } catch (err) {
      toast({
        title: 'Failed to create campaign',
        description: err instanceof Error ? err.message : 'Error',
        type: 'error',
      });
    }
  }

  async function handleToggleCampaignStatus(id: number, currentStatus: string) {
    const next = currentStatus === 'active' ? 'paused' : 'active';
    try {
      await apiFetch(`/ads-manager/campaigns/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: next }),
      });
      toast({ title: `Campaign ${next}`, type: 'success' });
      loadOverview();
    } catch {
      toast({ title: 'Failed to update campaign status', type: 'error' });
    }
  }

  async function handleCaptureLead(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/ads-manager/capture-lead', {
        method: 'POST',
        body: JSON.stringify({
          ...leadForm,
          campaignId: leadForm.campaignId ? Number(leadForm.campaignId) : null,
          propertyId: leadForm.propertyId ? Number(leadForm.propertyId) : null,
          assignId: leadForm.assignId ? Number(leadForm.assignId) : null,
        }),
      });
      toast({ title: 'Lead captured & routed to executive!', type: 'success' });
      setLeadModalOpen(false);
      setLeadForm({
        campaignId: '',
        firstName: '',
        lastName: '',
        mobile: '',
        email: '',
        budget: '50-80 Lakhs',
        preferredLocation: '',
        preferredConfig: '2 BHK',
        buyingIntent: 'high',
        propertyId: '',
        assignId: '',
        remarks: '',
      });
      loadOverview();
    } catch (err) {
      toast({
        title: 'Could not capture lead',
        description: err instanceof Error ? err.message : 'Error',
        type: 'error',
      });
    }
  }

  async function handleQualifySave(e: React.FormEvent) {
    e.preventDefault();
    if (!qualifyTarget) return;
    try {
      await apiFetch(`/ads-manager/leads/${qualifyTarget.id}/qualify`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...qualifyForm,
          assignId: qualifyForm.assignId ? Number(qualifyForm.assignId) : null,
          nextFollowUp: qualifyForm.nextFollowUp || null,
        }),
      });
      toast({ title: 'Lead qualified & follow-up saved', type: 'success' });
      setQualifyTarget(null);
      loadOverview();
    } catch (err) {
      toast({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Error',
        type: 'error',
      });
    }
  }

  async function handleScheduleVisit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/ads-manager/site-visits', {
        method: 'POST',
        body: JSON.stringify({
          enquiryId: Number(visitForm.enquiryId),
          scheduledAt: visitForm.scheduledAt,
          pickupRequired: visitForm.pickupRequired,
          feedback: visitForm.feedback,
        }),
      });
      toast({ title: 'Site visit scheduled', type: 'success' });
      setVisitModalOpen(false);
      setVisitForm({ enquiryId: '', scheduledAt: '', pickupRequired: false, feedback: '' });
      loadOverview();
    } catch (err) {
      toast({
        title: 'Failed to schedule visit',
        description: err instanceof Error ? err.message : 'Error',
        type: 'error',
      });
    }
  }

  async function handleMarkVisitAttended(visitId: number) {
    try {
      await apiFetch(`/ads-manager/site-visits/${visitId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed', attendance: 'attended', interestRating: 5 }),
      });
      toast({ title: 'Site visit marked attended', type: 'success' });
      loadOverview();
    } catch {
      toast({ title: 'Could not update visit', type: 'error' });
    }
  }

  async function handleNegSave(e: React.FormEvent) {
    e.preventDefault();
    if (!negTarget) return;
    try {
      await apiFetch(`/ads-manager/leads/${negTarget.id}/negotiation`, {
        method: 'PATCH',
        body: JSON.stringify({
          journeyStage: negForm.journeyStage,
          quotedAmount: negForm.quotedAmount ? Number(negForm.quotedAmount) : undefined,
          negotiatedAmount: negForm.negotiatedAmount ? Number(negForm.negotiatedAmount) : undefined,
          bookedAmount: negForm.bookedAmount ? Number(negForm.bookedAmount) : undefined,
          negotiationNotes: negForm.negotiationNotes,
        }),
      });
      toast({
        title: negForm.journeyStage === 'booked' ? 'Property booked & ROI updated!' : 'Negotiation updated',
        type: 'success',
      });
      setNegTarget(null);
      loadOverview();
    } catch (err) {
      toast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Error',
        type: 'error',
      });
    }
  }

  const summary = data?.summary;
  const connectedCount = (data?.integrations || []).filter((i) => i.status === 'connected').length;

  function getWebhookUrl(item?: IntegrationItem) {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://bhumione.com';
    if (!item) return '';
    return `${base}/api/v1/ads-manager/webhook/${item.platform}/${item.webhookSecret}`;
  }

  const sectionKey = pathname.endsWith('/campaigns')
    ? 'campaigns'
    : pathname.endsWith('/ad-accounts')
    ? 'ad_accounts'
    : pathname.endsWith('/lead-attribution')
    ? 'lead_attribution'
    : pathname.endsWith('/workflow-builder')
    ? 'workflow_builder'
    : pathname.endsWith('/automation-rules')
    ? 'automation_rules'
    : pathname.endsWith('/follow-up-automation')
    ? 'follow_up_automation'
    : pathname.endsWith('/execution-history')
    ? 'execution_history'
    : pathname === '/dashboard/growth-engine'
    ? 'overview'
    : 'ads_manager';

  const SECTION_HEADER: Record<string, { title: string; subtitle: string }> = {
    overview: {
      title: 'Growth Engine',
      subtitle: 'Track, automate and grow your real estate business across ads, social & follow-ups.',
    },
    ads_manager: {
      title: 'Ads Manager',
      subtitle: 'Track and optimize your advertising performance across Meta, Google & YouTube.',
    },
    campaigns: {
      title: 'Campaigns',
      subtitle: 'Manage all your real estate ad campaigns, budgets, leads & CTR.',
    },
    ad_accounts: {
      title: 'Ad Accounts',
      subtitle: 'Manage your connected Meta, Google & YouTube advertising accounts.',
    },
    lead_attribution: {
      title: 'Lead Attribution',
      subtitle: 'Track lead sources, buying intent, executive routing & conversions.',
    },
    workflow_builder: {
      title: 'Workflow Builder',
      subtitle: 'Create automated marketing-to-sales workflows visually.',
    },
    automation_rules: {
      title: 'Automation Rules',
      subtitle: 'Set smart triggers for new leads, inactive alerts & site visit reminders.',
    },
    follow_up_automation: {
      title: 'Follow-up Automation',
      subtitle: 'Automate customer follow-ups from first inquiry to booking.',
    },
    execution_history: {
      title: 'Execution History',
      subtitle: 'Workflow and automation execution logs across your team.',
    },
  };
  const headerInfo = SECTION_HEADER[sectionKey] || SECTION_HEADER.ads_manager;

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Clean Executive Section Header */}
        {sectionKey !== 'overview' && sectionKey !== 'campaigns' && sectionKey !== 'ad_accounts' && sectionKey !== 'execution_history' && (
          <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#142746] bg-white px-5 py-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#142746] to-[#1e3a66] text-white shadow-xs">
                {sectionKey === 'lead_attribution' ? (
                  <Target className="h-5 w-5 text-amber-300" />
                ) : sectionKey === 'workflow_builder' ? (
                  <Zap className="h-5 w-5 text-amber-300" />
                ) : (
                  <Megaphone className="h-5 w-5 text-amber-300" />
                )}
              </span>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#142746] tracking-tight leading-tight">
                  {headerInfo.title}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">{headerInfo.subtitle}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {data && data.campaigns.length === 0 && (
                <Button variant="outline" size="sm" className="h-9 border-slate-200" onClick={handleSeedDemo}>
                  <Sparkles className="h-3.5 w-3.5 mr-1.5 text-amber-500" />
                  Load Sample Data
                </Button>
              )}
              <Button variant="outline" size="sm" className="h-9 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold" onClick={() => setVisitModalOpen(true)}>
                <CalendarCheck2 className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
                Schedule Visit
              </Button>
              <Button size="sm" className="h-9 bg-[#142746] text-white hover:bg-[#1e3a66] font-semibold shadow-xs" onClick={() => setCampaignModalOpen(true)}>
                <Plus className="h-3.5 w-3.5 mr-1.5 text-amber-300" />
                New Campaign
              </Button>
              <Button variant="outline" size="sm" className="h-9 w-9 p-0 border-slate-200 bg-white hover:bg-slate-50 text-slate-600" onClick={loadOverview} disabled={loading} title="Refresh">
                <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
              </Button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && !data && (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-[#142746] mx-auto mb-2" />
            <div className="text-sm font-bold text-[#142746]">Loading {headerInfo.title}...</div>
          </div>
        )}

        {/* Error State */}
        {!loading && loadError && !data && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-rose-600 mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-rose-900">Backend API Connection Issue</h3>
                <p className="text-xs text-rose-700 mt-0.5">{loadError}</p>
              </div>
            </div>
            <Button size="sm" onClick={loadOverview} className="bg-rose-700 text-white hover:bg-rose-800 shrink-0">
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
              Retry Now
            </Button>
          </div>
        )}

        {/* Dedicated Route Views */}
        {data && sectionKey === 'overview' && (
          <OverviewSection data={data} onNewCampaign={() => setCampaignModalOpen(true)} />
        )}
        {data && sectionKey === 'ads_manager' && <AdsManagerSection data={data} />}
        {data && sectionKey === 'campaigns' && (
          <CampaignsSection
            campaigns={data.campaigns}
            channelFilter={channelFilter}
            setChannelFilter={setChannelFilter}
            onNewCampaign={() => setCampaignModalOpen(true)}
            onToggleStatus={handleToggleCampaignStatus}
          />
        )}
        {data && sectionKey === 'ad_accounts' && (
          <AdAccountsSection
            integrations={data.integrations}
            syncingPlatform={syncingPlatform}
            onConnect={openConnectModal}
            onSync={handleSyncPlatform}
            onDisconnect={handleDisconnectPlatform}
          />
        )}
        {data && sectionKey === 'lead_attribution' && (
          <LeadAttributionSection
            data={data}
            onAddLead={() => setLeadModalOpen(true)}
            onQualify={(l) => {
              setQualifyTarget(l);
              setQualifyForm({
                qualificationScore: l.qualificationScore,
                buyingIntent: l.buyingIntent,
                budget: l.budget,
                preferredLocation: l.preferredLocation,
                preferredConfig: l.preferredConfig,
                assignId: l.assignId ? String(l.assignId) : '',
                autoAssign: false,
                nextFollowUp: '',
                followUpNote: '',
              });
            }}
            onDeal={(l) => {
              setNegTarget(l);
              setNegForm({
                journeyStage: l.journeyStage === 'booked' ? 'booked' : 'negotiation',
                quotedAmount: String(l.quotedAmount || ''),
                negotiatedAmount: String(l.negotiatedAmount || ''),
                bookedAmount: String(l.bookedAmount || ''),
                negotiationNotes: l.negotiationNotes || '',
              });
            }}
          />
        )}
        {data && sectionKey === 'workflow_builder' && <WorkflowBuilderSection />}
        {data && sectionKey === 'automation_rules' && <AutomationRulesSection />}
        {data && sectionKey === 'follow_up_automation' && <FollowUpAutomationSection />}
        {data && sectionKey === 'execution_history' && <ExecutionHistorySection data={data} />}
      </div>

      {/* MODAL: Connect Ad Platform */}
      {connectPlatform && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleConnectSubmit} className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#142746]">
                Connect {CHANNEL_LABEL[connectPlatform]}
              </h3>
              <button type="button" onClick={() => setConnectPlatform(null)} className="text-slate-400 hover:text-slate-700 text-sm">
                ✕
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Account / Business Name *</label>
                <input
                  required
                  value={connectForm.accountName}
                  onChange={(e) => setConnectForm({ ...connectForm, accountName: e.target.value })}
                  placeholder="e.g., BhumiOne Builders Official"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {PLATFORM_META.find((p) => p.id === connectPlatform)?.idLabel} *
                </label>
                <input
                  required
                  value={connectForm.adAccountId}
                  onChange={(e) => setConnectForm({ ...connectForm, adAccountId: e.target.value })}
                  placeholder={PLATFORM_META.find((p) => p.id === connectPlatform)?.idPlaceholder}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                />
              </div>
              {connectPlatform === 'meta_ads' && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">FB Page / Instagram Account ID (Optional)</label>
                  <input
                    value={connectForm.pageId}
                    onChange={(e) => setConnectForm({ ...connectForm, pageId: e.target.value })}
                    placeholder="e.g., 104928374610"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                </div>
              )}
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Access Token (Optional — for live campaign sync)
                </label>
                <textarea
                  rows={2}
                  value={connectForm.accessToken}
                  onChange={(e) => setConnectForm({ ...connectForm, accessToken: e.target.value })}
                  placeholder="Paste Meta Graph API / Google Ads Access Token (or leave blank to use Instant Lead Form Webhook)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setConnectPlatform(null)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#142746] text-white">
                Save &amp; Connect
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: 3-Step Professional Campaign Builder */}
      {campaignModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreateCampaign} className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-200">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#142746]">Create Marketing Campaign</h3>
                <p className="text-xs text-slate-600">Configure objective, budget, audience &amp; ad creative</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCampaignModalOpen(false);
                  setCampStep(1);
                }}
                className="h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 flex items-center justify-center text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* 3-Step Progress Bar */}
            <div className="px-6 pt-4 pb-3 border-b border-slate-100 grid grid-cols-3 gap-2 text-xs">
              {[
                { step: 1 as const, label: '1. Campaign & Objective' },
                { step: 2 as const, label: '2. Budget & Audience' },
                { step: 3 as const, label: '3. Creative & Tracking' },
              ].map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setCampStep(s.step)}
                  className={cn(
                    'rounded-lg px-3 py-2 font-bold text-left border transition',
                    campStep === s.step
                      ? 'bg-[#142746] text-white border-[#142746]'
                      : campStep > s.step
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Step Body */}
            <div className="p-6 space-y-4 text-xs max-h-[65vh] overflow-y-auto">
              {campStep === 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1">Campaign Name *</label>
                    <input
                      required
                      value={campForm.name}
                      onChange={(e) => setCampForm({ ...campForm, name: e.target.value })}
                      placeholder="e.g., Skyline Towers — Meta 3 BHK Launch"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-800 focus:outline-none focus:border-[#142746]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Ad Platform</label>
                    <select
                      value={campForm.channel}
                      onChange={(e) => setCampForm({ ...campForm, channel: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 bg-white"
                    >
                      <option value="meta_ads">Facebook &amp; Instagram (Meta)</option>
                      <option value="google_ads">Google Search &amp; Display Ads</option>
                      <option value="youtube">YouTube Video Ads</option>
                      <option value="portal">Property Portals (99acres / MagicBricks)</option>
                      <option value="landing_page">Landing Page / Website</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Campaign Objective</label>
                    <select
                      value={campForm.objective}
                      onChange={(e) => setCampForm({ ...campForm, objective: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 bg-white"
                    >
                      <option value="lead_generation">Lead Generation (Instant Form)</option>
                      <option value="site_visit">Site Visit Bookings</option>
                      <option value="project_launch">New Project Launch</option>
                      <option value="brand_awareness">Brand Awareness / Reach</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1">Target Real Estate Project</label>
                    <select
                      value={campForm.propertyId}
                      onChange={(e) => setCampForm({ ...campForm, propertyId: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 bg-white"
                    >
                      <option value="">All Projects</option>
                      {data?.properties.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {campStep === 2 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Budget Type</label>
                    <select
                      value={campForm.budgetType}
                      onChange={(e) => setCampForm({ ...campForm, budgetType: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 bg-white"
                    >
                      <option value="lifetime">Lifetime Budget</option>
                      <option value="daily">Daily Budget</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Total Budget (₹) *</label>
                    <input
                      type="number"
                      required
                      value={campForm.budget}
                      onChange={(e) => setCampForm({ ...campForm, budget: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Start Date</label>
                    <input
                      type="date"
                      value={campForm.startDate}
                      onChange={(e) => setCampForm({ ...campForm, startDate: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">End Date</label>
                    <input
                      type="date"
                      value={campForm.endDate}
                      onChange={(e) => setCampForm({ ...campForm, endDate: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1">Target Cities / Locations</label>
                    <input
                      value={campForm.targetLocation}
                      onChange={(e) => setCampForm({ ...campForm, targetLocation: e.target.value })}
                      placeholder="e.g., Noida Sector 62, Gurgaon, South Delhi"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Buyer Age Group</label>
                    <input
                      value={campForm.ageGroup}
                      onChange={(e) => setCampForm({ ...campForm, ageGroup: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Property Segment</label>
                    <input
                      value={campForm.propertyType}
                      onChange={(e) => setCampForm({ ...campForm, propertyType: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1.5">Ad Placements</label>
                    <div className="flex flex-wrap gap-2">
                      {['Facebook Feed', 'Instagram Reels & Stories', 'WhatsApp Click-to-Chat', 'Google Search'].map((pl) => {
                        const active = campForm.placements.includes(pl);
                        return (
                          <button
                            key={pl}
                            type="button"
                            onClick={() =>
                              setCampForm((prev) => ({
                                ...prev,
                                placements: active
                                  ? prev.placements.filter((x) => x !== pl)
                                  : [...prev.placements, pl],
                              }))
                            }
                            className={cn(
                              'rounded-lg px-3 py-1.5 font-semibold border transition',
                              active
                                ? 'bg-blue-50 border-blue-300 text-blue-800'
                                : 'bg-white border-slate-200 text-slate-600'
                            )}
                          >
                            {pl}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {campStep === 3 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1">Ad Headline</label>
                    <input
                      value={campForm.adHeadline}
                      onChange={(e) => setCampForm({ ...campForm, adHeadline: e.target.value })}
                      placeholder="e.g., Luxury 3 BHK Residences Starting ₹85L*"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1">Primary Ad Copy</label>
                    <textarea
                      rows={2}
                      value={campForm.adPrimaryText}
                      onChange={(e) => setCampForm({ ...campForm, adPrimaryText: e.target.value })}
                      placeholder="RERA approved gated township with clubhouse & metro connectivity. Book your free site visit today."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Call-to-Action (CTA)</label>
                    <select
                      value={campForm.ctaLabel}
                      onChange={(e) => setCampForm({ ...campForm, ctaLabel: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 bg-white"
                    >
                      <option value="Book Site Visit">Book Site Visit</option>
                      <option value="Enquire Now">Enquire Now</option>
                      <option value="Download Brochure">Download Brochure</option>
                      <option value="Get Price Sheet">Get Price Sheet</option>
                      <option value="WhatsApp Us">WhatsApp Us</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">UTM Campaign Tag</label>
                    <input
                      value={campForm.utmCampaign}
                      onChange={(e) => setCampForm({ ...campForm, utmCampaign: e.target.value })}
                      placeholder="Auto-generated if blank"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1">Landing Page URL (Optional)</label>
                    <input
                      value={campForm.landingUrl}
                      onChange={(e) => setCampForm({ ...campForm, landingUrl: e.target.value })}
                      placeholder="https://bhumione.com/book?project=skyline"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono"
                    />
                  </div>
                  <label className="sm:col-span-2 flex items-center gap-2 font-bold text-[#142746] bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <input
                      type="checkbox"
                      checked={campForm.autoAssign}
                      onChange={(e) => setCampForm({ ...campForm, autoAssign: e.target.checked })}
                    />
                    Auto-assign incoming leads to Sales Executives (Smart Routing)
                  </label>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (campStep > 1) setCampStep((s) => (s === 3 ? 2 : 1));
                  else setCampaignModalOpen(false);
                }}
              >
                {campStep > 1 ? '← Back' : 'Cancel'}
              </Button>
              {campStep < 3 ? (
                <Button
                  type="button"
                  size="sm"
                  className="bg-[#142746] hover:bg-[#1e3a6d] text-white font-bold px-5"
                  onClick={() => {
                    if (campStep === 1 && !campForm.name.trim()) {
                      toast({ title: 'Please enter a Campaign Name', type: 'error' });
                      return;
                    }
                    setCampStep((s) => (s === 1 ? 2 : 3));
                  }}
                >
                  Next Step →
                </Button>
              ) : (
                <Button type="submit" size="sm" className="bg-[#142746] hover:bg-[#1e3a6d] text-white font-bold px-5">
                  Launch Campaign
                </Button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Capture Ad Lead */}
      {leadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleCaptureLead} className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#142746]">Add Ad Lead</h3>
              <button type="button" onClick={() => setLeadModalOpen(false)} className="text-slate-400 hover:text-slate-700 text-sm">
                ✕
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Source Campaign</label>
                <select
                  value={leadForm.campaignId}
                  onChange={(e) => setLeadForm({ ...leadForm, campaignId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="">Direct / Organic</option>
                  {data?.campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">First Name *</label>
                <input
                  required
                  value={leadForm.firstName}
                  onChange={(e) => setLeadForm({ ...leadForm, firstName: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Mobile *</label>
                <input
                  required
                  value={leadForm.mobile}
                  onChange={(e) => setLeadForm({ ...leadForm, mobile: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Budget</label>
                <input
                  value={leadForm.budget}
                  onChange={(e) => setLeadForm({ ...leadForm, budget: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Assign Executive</label>
                <select
                  value={leadForm.assignId}
                  onChange={(e) => setLeadForm({ ...leadForm, assignId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="">Auto Smart Assign</option>
                  {data?.executives.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setLeadModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#142746] text-white">
                Save &amp; Route Lead
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Qualify & Route */}
      {qualifyTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleQualifySave} className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#142746]">Qualify &amp; Follow-up: {qualifyTarget.name}</h3>
              <button type="button" onClick={() => setQualifyTarget(null)} className="text-slate-400 hover:text-slate-700 text-sm">
                ✕
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Score (0-100)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={qualifyForm.qualificationScore}
                  onChange={(e) => setQualifyForm({ ...qualifyForm, qualificationScore: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Buying Intent</label>
                <select
                  value={qualifyForm.buyingIntent}
                  onChange={(e) => setQualifyForm({ ...qualifyForm, buyingIntent: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Assign Executive</label>
                <select
                  value={qualifyForm.assignId}
                  onChange={(e) => setQualifyForm({ ...qualifyForm, assignId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="">Keep Current</option>
                  {data?.executives.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Next Follow-up</label>
                <input
                  type="datetime-local"
                  value={qualifyForm.nextFollowUp}
                  onChange={(e) => setQualifyForm({ ...qualifyForm, nextFollowUp: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Follow-up Note</label>
                <input
                  value={qualifyForm.followUpNote}
                  onChange={(e) => setQualifyForm({ ...qualifyForm, followUpNote: e.target.value })}
                  placeholder="e.g., Send 3 BHK brochure on WhatsApp"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setQualifyTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#142746] text-white">
                Save Update
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Schedule Site Visit */}
      {visitModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleScheduleVisit} className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#142746]">Schedule Site Visit</h3>
              <button type="button" onClick={() => setVisitModalOpen(false)} className="text-slate-400 hover:text-slate-700 text-sm">
                ✕
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Select Lead *</label>
                <select
                  required
                  value={visitForm.enquiryId}
                  onChange={(e) => setVisitForm({ ...visitForm, enquiryId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="">Choose Lead...</option>
                  {data?.leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.mobile})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Visit Date &amp; Time *</label>
                <input
                  required
                  type="datetime-local"
                  value={visitForm.scheduledAt}
                  onChange={(e) => setVisitForm({ ...visitForm, scheduledAt: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <label className="flex items-center gap-2 font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={visitForm.pickupRequired}
                  onChange={(e) => setVisitForm({ ...visitForm, pickupRequired: e.target.checked })}
                />
                Cab / Site Pickup Required
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setVisitModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#142746] text-white">
                Confirm Visit
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Negotiation & Booking */}
      {negTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleNegSave} className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#142746]">Deal &amp; Booking: {negTarget.name}</h3>
              <button type="button" onClick={() => setNegTarget(null)} className="text-slate-400 hover:text-slate-700 text-sm">
                ✕
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Stage</label>
                <select
                  value={negForm.journeyStage}
                  onChange={(e) => setNegForm({ ...negForm, journeyStage: e.target.value as 'negotiation' | 'booked' })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="negotiation">In Negotiation</option>
                  <option value="booked">Booked / Closed Won</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Booked / Deal Amount (₹)</label>
                <input
                  type="number"
                  value={negForm.bookedAmount}
                  onChange={(e) => setNegForm({ ...negForm, bookedAmount: e.target.value })}
                  placeholder="e.g., 6500000"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={negForm.negotiationNotes}
                  onChange={(e) => setNegForm({ ...negForm, negotiationNotes: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setNegTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-700 text-white hover:bg-emerald-800">
                Save Deal
              </Button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
