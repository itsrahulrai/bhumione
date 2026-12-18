'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Share2,
  Users,
  Send,
  Eye,
  Heart,
  TrendingUp,
  Calendar as CalendarIcon,
  Image as ImageIcon,
  BarChart3,
  Link2,
  Unplug,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Upload,
  Trash2,
  Sparkles,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Building2,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { apiFetch, getTokens } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';

type SocialTab = 'dashboard' | 'accounts' | 'publish' | 'calendar' | 'media' | 'analytics';

interface SocialAccount {
  id: number;
  platform: 'facebook_page' | 'instagram_business' | 'linkedin_page' | 'youtube_channel';
  externalAccountId: string;
  accountName: string;
  username: string | null;
  avatarUrl: string | null;
  category: string | null;
  followersCount: number;
  tokenExpiresAt: string | null;
  grantedScopes: string[];
  capabilities: {
    canPublishImage?: boolean;
    canPublishVideo?: boolean;
    canReadInsights?: boolean;
    requiresMedia?: boolean;
    requiresVideo?: boolean;
  };
  status: 'connected' | 'expired' | 'error' | 'disconnected';
  lastError: string | null;
  lastSyncedAt: string | null;
  adIntegrationId: number | null;
  metaBusinessId: string | null;
}

interface MediaAsset {
  id: number;
  propertyId: number | null;
  propertyName: string;
  fileName: string;
  mimeType: string;
  mediaType: 'image' | 'video';
  url: string;
  sizeBytes: number;
  createdAt: string;
}

interface SocialPost {
  id: number;
  propertyId: number | null;
  propertyName: string;
  caption: string;
  hashtags: string | null;
  mediaAssetIds: number[];
  status: string;
  scheduledAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  targets: Array<{
    id: number;
    socialAccountId: number;
    platform: string;
    externalPostId: string | null;
    status: string;
    errorMessage: string | null;
    reach: number;
    impressions: number;
    likes: number;
    comments: number;
    shares: number;
    socialAccount: { id: number; accountName: string; platform: string };
  }>;
}

interface SocialDashboardPayload {
  summary: {
    connectedAccounts: number;
    totalAccounts: number;
    totalFollowers: number;
    publishedPosts: number;
    totalPosts: number;
    totalReach: number;
    totalImpressions: number;
    totalLikes: number;
    totalComments: number;
    totalShares: number;
    totalEngagement: number;
    engagementRate: number;
  };
  accounts: SocialAccount[];
  posts: SocialPost[];
  mediaAssets: MediaAsset[];
  properties: Array<{ id: number; name: string }>;
  activities: Array<{
    id: number;
    action: string;
    status: string;
    details: string | null;
    createdAt: string;
    socialAccount: { accountName: string; platform: string } | null;
  }>;
  platformAnalytics: Array<{
    platform: string;
    accounts: number;
    followers: number;
    posts: number;
    reach: number;
    impressions: number;
    engagement: number;
  }>;
  projectAnalytics: Array<{
    propertyId: number;
    projectName: string;
    posts: number;
    reach: number;
    engagement: number;
  }>;
  adIntegrations: Array<{
    id: number;
    platform: string;
    accountName: string;
    adAccountId: string;
    status: string;
  }>;
}

interface OAuthConfigStatus {
  meta: { configured: boolean; missingEnv: string[] };
  linkedin: { configured: boolean; missingEnv: string[] };
  youtube: { configured: boolean; missingEnv: string[] };
}

interface DiscoveredAccount {
  platform: SocialAccount['platform'];
  externalAccountId: string;
  accountName: string;
  username: string | null;
  category: string | null;
  followersCount: number;
  grantedScopes: string[];
}

const PLATFORM_LABEL: Record<string, string> = {
  facebook_page: 'Facebook Page',
  instagram_business: 'Instagram Professional',
  linkedin_page: 'LinkedIn Company Page',
  youtube_channel: 'YouTube Channel',
};

const PLATFORM_BADGE: Record<string, string> = {
  facebook_page: 'bg-blue-600 text-white',
  instagram_business: 'bg-pink-600 text-white',
  linkedin_page: 'bg-sky-700 text-white',
  youtube_channel: 'bg-rose-600 text-white',
};

export default function SocialMediaPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState<SocialTab>('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<SocialDashboardPayload | null>(null);
  const [oauthConfig, setOauthConfig] = useState<OAuthConfigStatus | null>(null);

  // OAuth Discovery Modal
  const [discoveryKey, setDiscoveryKey] = useState<string | null>(null);
  const [discoveredAccounts, setDiscoveredAccounts] = useState<DiscoveredAccount[]>([]);
  const [selectedDiscoveredIds, setSelectedDiscoveredIds] = useState<string[]>([]);

  // Composer State
  const [postPropertyId, setPostPropertyId] = useState('');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('#BhumiOne #RealEstate #DreamHome');
  const [selectedAccountIds, setSelectedAccountIds] = useState<number[]>([]);
  const [selectedMediaIds, setSelectedMediaIds] = useState<number[]>([]);
  const [scheduledAt, setScheduledAt] = useState('');
  const [publishing, setPublishing] = useState(false);

  // Calendar State
  const [calendarView, setCalendarView] = useState<'month' | 'week'>('month');
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [editPost, setEditPost] = useState<SocialPost | null>(null);
  const [editScheduledAt, setEditScheduledAt] = useState('');
  const [editCaption, setEditCaption] = useState('');

  // Media Filter & Upload
  const [mediaProjectFilter, setMediaProjectFilter] = useState('all');
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Ad Association Modal
  const [assocAccount, setAssocAccount] = useState<SocialAccount | null>(null);
  const [assocAdId, setAssocAdId] = useState('');
  const [assocBusinessId, setAssocBusinessId] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashRes, cfgRes] = await Promise.all([
        apiFetch<SocialDashboardPayload>('/social/dashboard'),
        apiFetch<OAuthConfigStatus>('/social/oauth/config-status'),
      ]);
      setData(dashRes);
      setOauthConfig(cfgRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Social Media module');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Handle OAuth redirect callback query params
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const dk = params.get('discoveryKey');
    const oauthErr = params.get('oauthError');
    if (oauthErr) {
      toast({ title: 'OAuth Authorization Error', description: oauthErr, type: 'error' });
      setTab('accounts');
    }
    if (dk) {
      setDiscoveryKey(dk);
      setTab('accounts');
      apiFetch<DiscoveredAccount[]>(`/social/oauth/discovered/${dk}`)
        .then((res) => {
          setDiscoveredAccounts(res);
          setSelectedDiscoveredIds(res.map((a) => a.externalAccountId));
        })
        .catch((e) => {
          toast({ title: 'Could not load discovered accounts', description: (e as Error).message, type: 'error' });
        });
    }
  }, [toast]);

  async function startOAuth(provider: 'meta' | 'linkedin' | 'youtube') {
    try {
      const res = await apiFetch<{ url: string }>(`/social/oauth/${provider}/url`);
      window.location.href = res.url;
    } catch (err) {
      toast({
        title: 'OAuth Not Configured',
        description: err instanceof Error ? err.message : 'Missing OAuth credentials',
        type: 'error',
      });
    }
  }

  async function handleSaveDiscoveredAccounts() {
    if (!discoveryKey || selectedDiscoveredIds.length === 0) return;
    try {
      await apiFetch('/social/accounts/select', {
        method: 'POST',
        body: JSON.stringify({ discoveryKey, externalAccountIds: selectedDiscoveredIds }),
      });
      toast({ title: 'Social accounts connected!', type: 'success' });
      setDiscoveryKey(null);
      setDiscoveredAccounts([]);
      window.history.replaceState({}, '', '/dashboard/growth-engine/social-media');
      loadAll();
    } catch (err) {
      toast({ title: 'Failed to save accounts', description: (err as Error).message, type: 'error' });
    }
  }

  async function handleDisconnect(id: number) {
    try {
      await apiFetch(`/social/accounts/${id}/disconnect`, { method: 'POST' });
      toast({ title: 'Account disconnected', type: 'success' });
      loadAll();
    } catch (err) {
      toast({ title: 'Disconnect failed', description: (err as Error).message, type: 'error' });
    }
  }

  async function handleSaveAdAssociation(e: React.FormEvent) {
    e.preventDefault();
    if (!assocAccount) return;
    try {
      await apiFetch(`/social/accounts/${assocAccount.id}/associate-ad`, {
        method: 'PATCH',
        body: JSON.stringify({
          adIntegrationId: assocAdId ? Number(assocAdId) : null,
          metaBusinessId: assocBusinessId || null,
        }),
      });
      toast({ title: 'Ad account association saved', type: 'success' });
      setAssocAccount(null);
      loadAll();
    } catch (err) {
      toast({ title: 'Failed to associate ad account', description: (err as Error).message, type: 'error' });
    }
  }

  async function handleMediaUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      if (mediaProjectFilter !== 'all') fd.append('propertyId', mediaProjectFilter);
      const tokens = getTokens();
      const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const resp = await fetch(`${base}/social/media/upload`, {
        method: 'POST',
        headers: tokens?.accessToken ? { Authorization: `Bearer ${tokens.accessToken}` } : undefined,
        body: fd,
      });
      const json = await resp.json();
      if (!resp.ok) throw new Error(json.message || 'Upload failed');
      toast({ title: 'Media uploaded to library', type: 'success' });
      loadAll();
    } catch (err) {
      toast({ title: 'Upload failed', description: (err as Error).message, type: 'error' });
    } finally {
      setUploadingMedia(false);
      e.target.value = '';
    }
  }

  async function handleDeleteMedia(id: number) {
    try {
      await apiFetch(`/social/media/${id}`, { method: 'DELETE' });
      toast({ title: 'Media deleted', type: 'success' });
      loadAll();
    } catch (err) {
      toast({ title: 'Delete failed', description: (err as Error).message, type: 'error' });
    }
  }

  async function handleSubmitPost(mode: 'draft' | 'schedule' | 'publish_now') {
    if (!caption.trim()) {
      toast({ title: 'Please enter a caption', type: 'error' });
      return;
    }
    if (selectedAccountIds.length === 0) {
      toast({ title: 'Select at least one connected account', type: 'error' });
      return;
    }
    if (mode === 'schedule' && !scheduledAt) {
      toast({ title: 'Choose a schedule date & time', type: 'error' });
      return;
    }
    setPublishing(true);
    try {
      await apiFetch('/social/posts', {
        method: 'POST',
        body: JSON.stringify({
          propertyId: postPropertyId ? Number(postPropertyId) : null,
          caption,
          hashtags,
          mediaAssetIds: selectedMediaIds,
          accountIds: selectedAccountIds,
          mode,
          scheduledAt: mode === 'schedule' ? scheduledAt : null,
        }),
      });
      toast({
        title:
          mode === 'draft'
            ? 'Post saved as draft'
            : mode === 'schedule'
            ? 'Post scheduled on Content Calendar'
            : 'Publishing request processed',
        type: 'success',
      });
      setCaption('');
      setSelectedMediaIds([]);
      loadAll();
    } catch (err) {
      toast({ title: 'Publishing error', description: (err as Error).message, type: 'error' });
    } finally {
      setPublishing(false);
    }
  }

  async function handleRescheduleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editPost) return;
    try {
      await apiFetch(`/social/posts/${editPost.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          caption: editCaption,
          scheduledAt: editScheduledAt || null,
          status: editScheduledAt ? 'scheduled' : 'draft',
        }),
      });
      toast({ title: 'Post updated & rescheduled', type: 'success' });
      setEditPost(null);
      loadAll();
    } catch (err) {
      toast({ title: 'Update failed', description: (err as Error).message, type: 'error' });
    }
  }

  async function handleSyncAnalytics() {
    try {
      const res = await apiFetch<{ syncedTargets: number }>('/social/analytics/sync', {
        method: 'POST',
      });
      toast({ title: `Synced analytics for ${res.syncedTargets} published posts`, type: 'success' });
      loadAll();
    } catch (err) {
      toast({ title: 'Analytics sync failed', description: (err as Error).message, type: 'error' });
    }
  }

  const filteredMedia = useMemo(() => {
    if (!data) return [];
    if (mediaProjectFilter === 'all') return data.mediaAssets;
    return data.mediaAssets.filter((m) => String(m.propertyId || '') === mediaProjectFilter);
  }, [data, mediaProjectFilter]);

  const calendarDays = useMemo(() => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    if (calendarView === 'week') {
      const start = new Date(calendarDate);
      start.setDate(start.getDate() - start.getDay());
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return d;
      });
    }
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const days: Date[] = [];
    for (let i = 1; i <= last.getDate(); i++) {
      days.push(new Date(year, month, i));
    }
    void first;
    return days;
  }, [calendarDate, calendarView]);

  const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(/\/api\/v1$/, '');

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-3 py-0.5 text-[11px] font-bold text-amber-800 mb-1.5">
              <Share2 className="h-3.5 w-3.5" />
              BHUMI ONE Growth Engine • Social Media Integration
            </div>
            <h1 className="text-2xl font-extrabold text-[#142746] tracking-tight">
              Social Media Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Connect Facebook Pages, Instagram Professional, LinkedIn &amp; YouTube via OAuth, schedule posts, manage project media &amp; track organic analytics.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setTab('accounts')}>
              <Link2 className="h-3.5 w-3.5 mr-1.5" />
              Connect Accounts
            </Button>
            <Button size="sm" className="bg-[#142746] text-white" onClick={() => setTab('publish')}>
              <Send className="h-3.5 w-3.5 mr-1.5" />
              Create Post
            </Button>
            <Button variant="ghost" size="sm" onClick={loadAll} disabled={loading}>
              <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
            </Button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-xl p-1.5 shadow-xs">
          {[
            { id: 'dashboard' as SocialTab, label: 'Dashboard', icon: Sparkles },
            { id: 'accounts' as SocialTab, label: 'Social Accounts (OAuth)', icon: Link2 },
            { id: 'publish' as SocialTab, label: 'Publish Post', icon: Send },
            { id: 'calendar' as SocialTab, label: 'Content Calendar', icon: CalendarIcon },
            { id: 'media' as SocialTab, label: 'Media Library', icon: ImageIcon },
            { id: 'analytics' as SocialTab, label: 'Analytics & Ads Link', icon: BarChart3 },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all',
                  tab === t.id ? 'bg-[#142746] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {loading && !data && (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-[#142746] mx-auto mb-2" />
            <div className="text-sm font-bold text-[#142746]">Loading Social Media Hub...</div>
          </div>
        )}

        {!loading && error && !data && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-rose-600 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-rose-900">Unable to reach Social Media API</h3>
                <p className="text-xs text-rose-700 mt-0.5">{error}</p>
              </div>
            </div>
            <Button size="sm" onClick={loadAll} className="bg-rose-700 text-white">
              Retry
            </Button>
          </div>
        )}

        {/* TAB 1: DASHBOARD */}
        {data && tab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              {[
                { label: 'Connected Accounts', value: data.summary.connectedAccounts, icon: Link2 },
                { label: 'Total Followers', value: data.summary.totalFollowers.toLocaleString('en-IN'), icon: Users },
                { label: 'Published Posts', value: data.summary.publishedPosts, icon: Send },
                { label: 'Total Reach', value: data.summary.totalReach.toLocaleString('en-IN'), icon: Eye },
                { label: 'Total Engagement', value: data.summary.totalEngagement.toLocaleString('en-IN'), icon: Heart },
                { label: 'Engagement Rate', value: `${data.summary.engagementRate}%`, icon: TrendingUp },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div key={kpi.label} className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                      <span>{kpi.label}</span>
                      <Icon className="h-4 w-4 text-slate-400" />
                    </div>
                    <div className="text-2xl font-extrabold text-[#142746] mt-1.5">{kpi.value}</div>
                  </div>
                );
              })}
            </div>

            {/* Performance Overview Chart */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-sm font-extrabold text-[#142746]">Performance Overview</h3>
                  <p className="text-xs text-slate-500">Organic Reach &amp; Engagement trend</p>
                </div>
                <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-600">
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-600" /> Reach</span>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-purple-600" /> Engagement</span>
                </div>
              </div>
              <svg viewBox="0 0 700 150" className="w-full h-36">
                {[30, 65, 100, 130].map((y) => (
                  <line key={y} x1="20" y1={y} x2="680" y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                ))}
                <polyline fill="none" stroke="#2563eb" strokeWidth="2.5" points="30,115 150,95 280,82 410,60 540,70 660,42" />
                <polyline fill="none" stroke="#9333ea" strokeWidth="2.5" points="30,124 150,112 280,104 410,88 540,94 660,74" />
              </svg>
            </div>

            {/* Connected Accounts 4-Card Strip */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#142746]">Connected Accounts</h3>
                <button onClick={() => setTab('accounts')} className="text-xs font-bold text-blue-600 hover:underline">
                  Manage Accounts →
                </button>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {(['facebook_page', 'instagram_business', 'linkedin_page', 'youtube_channel'] as const).map((plat) => {
                  const matched = data.accounts.find((a) => a.platform === plat && a.status === 'connected');
                  return (
                    <div key={plat} className="rounded-xl border border-slate-200 bg-white p-4 text-center space-y-1.5">
                      <span className={cn('inline-block rounded-lg px-2.5 py-1 text-[10px] font-bold', PLATFORM_BADGE[plat])}>
                        {PLATFORM_LABEL[plat]}
                      </span>
                      <div className="text-xs font-bold text-[#142746] truncate">
                        {matched ? matched.accountName : 'Not Connected'}
                      </div>
                      <div
                        className={cn(
                          'text-[11px] font-semibold',
                          matched ? 'text-emerald-600' : 'text-slate-400'
                        )}
                      >
                        {matched ? '● Connected' : '○ Disconnected'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-extrabold text-[#142746] mb-3">Recent Social Activities</h3>
              <div className="space-y-2.5">
                {data.activities.map((a) => (
                  <div key={a.id} className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                    <div>
                      <span className="font-bold text-slate-800">{a.socialAccount?.accountName || 'System'}</span>{' '}
                      <span className="text-slate-600">— {a.details || a.action}</span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {new Date(a.createdAt).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
                {data.activities.length === 0 && (
                  <p className="text-xs text-slate-500">
                    No social activity yet. Connect your Facebook, Instagram, LinkedIn, or YouTube account to begin.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SOCIAL ACCOUNTS (OAUTH) */}
        {data && tab === 'accounts' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  key: 'meta' as const,
                  title: 'Meta Business (Facebook + Instagram)',
                  desc: 'Connect Facebook Pages & Instagram Professional Accounts via official Meta OAuth.',
                  badge: 'FB Pages + IG Pro',
                  configured: oauthConfig?.meta.configured,
                  missing: oauthConfig?.meta.missingEnv || [],
                },
                {
                  key: 'linkedin' as const,
                  title: 'LinkedIn Company Pages',
                  desc: 'Publish real estate launches & corporate updates to LinkedIn Organization Pages.',
                  badge: 'LinkedIn Org',
                  configured: oauthConfig?.linkedin.configured,
                  missing: oauthConfig?.linkedin.missingEnv || [],
                },
                {
                  key: 'youtube' as const,
                  title: 'YouTube Channels',
                  desc: 'Connect YouTube Channels for project walkthrough video management & insights.',
                  badge: 'YouTube',
                  configured: oauthConfig?.youtube.configured,
                  missing: oauthConfig?.youtube.missingEnv || [],
                },
              ].map((p) => (
                <div key={p.key} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#142746]">
                        {p.badge}
                      </span>
                      <span
                        className={cn(
                          'text-[10px] font-bold px-2 py-0.5 rounded-full',
                          p.configured ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
                        )}
                      >
                        {p.configured ? 'OAuth Ready' : 'Env Setup Required'}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#142746]">{p.title}</h3>
                    <p className="text-xs text-slate-600 mt-1">{p.desc}</p>
                    {!p.configured && p.missing.length > 0 && (
                      <p className="text-[11px] text-amber-700 mt-2 font-mono">
                        Missing .env: {p.missing.join(', ')}
                      </p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    className="w-full bg-[#142746] text-white"
                    onClick={() => startOAuth(p.key)}
                  >
                    <Link2 className="h-3.5 w-3.5 mr-1.5" />
                    Connect via OAuth
                  </Button>
                </div>
              ))}
            </div>

            {/* Connected Accounts Table */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#142746]">Connected Social Profiles ({data.accounts.length})</h3>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200">
                    <th className="py-3 px-4">Account</th>
                    <th className="py-3 px-3">Platform</th>
                    <th className="py-3 px-3">Followers</th>
                    <th className="py-3 px-3">Capabilities &amp; Scopes</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {data.accounts.map((acc) => (
                    <tr key={acc.id}>
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#142746]">{acc.accountName}</div>
                        <div className="text-[11px] text-slate-500">{acc.username || acc.externalAccountId}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className={cn('rounded-full px-2.5 py-0.5 text-[10px] font-bold', PLATFORM_BADGE[acc.platform])}>
                          {PLATFORM_LABEL[acc.platform] || acc.platform}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold">{acc.followersCount.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap gap-1">
                          {acc.capabilities.canPublishImage && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px]">Image Post</span>
                          )}
                          {acc.capabilities.canPublishVideo && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px]">Video Post</span>
                          )}
                          {acc.capabilities.canReadInsights && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px]">Insights</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase',
                            acc.status === 'connected'
                              ? 'bg-emerald-50 text-emerald-700'
                              : acc.status === 'expired'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-rose-50 text-rose-700'
                          )}
                        >
                          {acc.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {(acc.platform === 'facebook_page' || acc.platform === 'instagram_business') && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setAssocAccount(acc);
                                setAssocAdId(acc.adIntegrationId ? String(acc.adIntegrationId) : '');
                                setAssocBusinessId(acc.metaBusinessId || '');
                              }}
                            >
                              Link Ad Account
                            </Button>
                          )}
                          {acc.status !== 'disconnected' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-rose-600"
                              onClick={() => handleDisconnect(acc.id)}
                            >
                              <Unplug className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {data.accounts.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No social accounts connected yet. Click &quot;Connect via OAuth&quot; above after configuring your platform App credentials.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: PUBLISH POST */}
        {data && tab === 'publish' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <h3 className="text-sm font-extrabold text-[#142746]">Create &amp; Publish Social Post</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Project / Property (Optional)</label>
                  <select
                    value={postPropertyId}
                    onChange={(e) => setPostPropertyId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  >
                    <option value="">All Projects</option>
                    {data.properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Schedule Date &amp; Time (For Scheduling)</label>
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>
              <div className="text-xs">
                <label className="font-bold text-slate-700 block mb-1">Caption *</label>
                <textarea
                  rows={4}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Write your real estate announcement, site visit invite, or project highlight..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div className="text-xs">
                <label className="font-bold text-slate-700 block mb-1">Hashtags</label>
                <input
                  value={hashtags}
                  onChange={(e) => setHashtags(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="text-xs">
                <label className="font-bold text-slate-700 block mb-1.5">Attach Media from Library ({selectedMediaIds.length} selected)</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-40 overflow-y-auto p-1">
                  {data.mediaAssets.map((m) => {
                    const checked = selectedMediaIds.includes(m.id);
                    return (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() =>
                          setSelectedMediaIds((prev) =>
                            checked ? prev.filter((x) => x !== m.id) : [...prev, m.id]
                          )
                        }
                        className={cn(
                          'rounded-lg border overflow-hidden text-left p-1',
                          checked ? 'border-[#142746] ring-2 ring-[#142746]/30' : 'border-slate-200'
                        )}
                      >
                        <div className="h-14 bg-slate-100 rounded flex items-center justify-center overflow-hidden">
                          {m.mediaType === 'image' ? (
                            <img src={`${apiOrigin}${m.url}`} alt={m.fileName} className="h-full w-full object-cover" />
                          ) : (
                            <span className="text-[10px] font-bold text-slate-600">VIDEO</span>
                          )}
                        </div>
                        <div className="truncate text-[10px] mt-1">{m.fileName}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button variant="outline" size="sm" disabled={publishing} onClick={() => handleSubmitPost('draft')}>
                  Save Draft
                </Button>
                <Button variant="outline" size="sm" disabled={publishing} onClick={() => handleSubmitPost('schedule')}>
                  <Clock className="h-3.5 w-3.5 mr-1.5" />
                  Schedule Post
                </Button>
                <Button
                  size="sm"
                  className="bg-[#142746] text-white"
                  disabled={publishing}
                  onClick={() => handleSubmitPost('publish_now')}
                >
                  <Send className="h-3.5 w-3.5 mr-1.5" />
                  {publishing ? 'Publishing...' : 'Publish Immediately'}
                </Button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#142746]">Select Target Accounts</h3>
              <div className="space-y-2 text-xs">
                {data.accounts
                  .filter((a) => a.status === 'connected')
                  .map((a) => {
                    const checked = selectedAccountIds.includes(a.id);
                    return (
                      <label
                        key={a.id}
                        className={cn(
                          'flex items-center justify-between rounded-lg border p-2.5 cursor-pointer',
                          checked ? 'border-[#142746] bg-slate-50' : 'border-slate-200'
                        )}
                      >
                        <div>
                          <div className="font-bold text-slate-800">{a.accountName}</div>
                          <div className="text-[10px] text-slate-500">{PLATFORM_LABEL[a.platform]}</div>
                        </div>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedAccountIds((prev) =>
                              checked ? prev.filter((x) => x !== a.id) : [...prev, a.id]
                            )
                          }
                        />
                      </label>
                    );
                  })}
                {data.accounts.filter((a) => a.status === 'connected').length === 0 && (
                  <p className="text-xs text-slate-500">
                    No active connected accounts. Go to &quot;Social Accounts (OAuth)&quot; to connect an account first.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CONTENT CALENDAR */}
        {data && tab === 'calendar' && (
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const d = new Date(calendarDate);
                    d.setMonth(d.getMonth() - (calendarView === 'month' ? 1 : 0));
                    d.setDate(d.getDate() - (calendarView === 'week' ? 7 : 0));
                    setCalendarDate(d);
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm font-extrabold text-[#142746]">
                  {calendarDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const d = new Date(calendarDate);
                    d.setMonth(d.getMonth() + (calendarView === 'month' ? 1 : 0));
                    d.setDate(d.getDate() + (calendarView === 'week' ? 7 : 0));
                    setCalendarDate(d);
                  }}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={calendarView === 'month' ? 'default' : 'outline'}
                  onClick={() => setCalendarView('month')}
                >
                  Monthly
                </Button>
                <Button
                  size="sm"
                  variant={calendarView === 'week' ? 'default' : 'outline'}
                  onClick={() => setCalendarView('week')}
                >
                  Weekly
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {calendarDays.map((day) => {
                const dayKey = day.toISOString().slice(0, 10);
                const dayPosts = data.posts.filter((p) => {
                  const ref = p.scheduledAt || p.publishedAt || p.createdAt;
                  return ref.slice(0, 10) === dayKey;
                });
                return (
                  <div key={dayKey} className="min-h-[110px] rounded-lg border border-slate-200 p-2 bg-slate-50/40">
                    <div className="text-[11px] font-bold text-slate-600 mb-1">
                      {day.getDate()} {day.toLocaleDateString('en-IN', { weekday: 'short' })}
                    </div>
                    <div className="space-y-1">
                      {dayPosts.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => {
                            setEditPost(p);
                            setEditCaption(p.caption);
                            setEditScheduledAt(p.scheduledAt ? p.scheduledAt.slice(0, 16) : '');
                          }}
                          className={cn(
                            'w-full text-left rounded px-1.5 py-1 text-[10px] font-semibold truncate border',
                            p.status === 'published'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : p.status === 'scheduled'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : p.status === 'failed' || p.status === 'partially_failed'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          )}
                        >
                          [{p.status}] {p.caption}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: MEDIA LIBRARY */}
        {data && tab === 'media' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs">
                <Building2 className="h-4 w-4 text-slate-500" />
                <select
                  value={mediaProjectFilter}
                  onChange={(e) => setMediaProjectFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold"
                >
                  <option value="all">All Projects</option>
                  {data.properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <label className="inline-flex items-center gap-2 rounded-lg bg-[#142746] text-white px-3.5 py-2 text-xs font-bold cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {uploadingMedia ? 'Uploading...' : 'Upload Image / Video'}
                <input type="file" accept="image/*,video/*" className="hidden" onChange={handleMediaUpload} />
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredMedia.map((m) => (
                <div key={m.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <div className="h-36 bg-slate-100 flex items-center justify-center overflow-hidden">
                    {m.mediaType === 'image' ? (
                      <img src={`${apiOrigin}${m.url}`} alt={m.fileName} className="h-full w-full object-cover" />
                    ) : (
                      <video src={`${apiOrigin}${m.url}`} controls className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="p-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 truncate">{m.fileName}</div>
                      <div className="text-[10px] text-slate-500">{m.propertyName}</div>
                    </div>
                    <button onClick={() => handleDeleteMedia(m.id)} className="text-rose-600 hover:text-rose-800">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: ANALYTICS & ADS MANAGER LINK */}
        {data && tab === 'analytics' && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <Button size="sm" variant="outline" onClick={handleSyncAnalytics}>
                <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                Sync Platform Insights
              </Button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
              <div className="p-4 border-b border-slate-100">
                <h3 className="text-sm font-extrabold text-[#142746]">Platform-wise Organic Performance</h3>
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b">
                    <th className="py-2.5 px-4">Platform</th>
                    <th className="py-2.5 px-3">Accounts</th>
                    <th className="py-2.5 px-3">Followers</th>
                    <th className="py-2.5 px-3">Posts</th>
                    <th className="py-2.5 px-3">Reach</th>
                    <th className="py-2.5 px-3">Impressions</th>
                    <th className="py-2.5 px-4">Engagement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.platformAnalytics.map((p) => (
                    <tr key={p.platform}>
                      <td className="py-2.5 px-4 font-bold">{PLATFORM_LABEL[p.platform] || p.platform}</td>
                      <td className="py-2.5 px-3">{p.accounts}</td>
                      <td className="py-2.5 px-3">{p.followers.toLocaleString('en-IN')}</td>
                      <td className="py-2.5 px-3">{p.posts}</td>
                      <td className="py-2.5 px-3">{p.reach.toLocaleString('en-IN')}</td>
                      <td className="py-2.5 px-3">{p.impressions.toLocaleString('en-IN')}</td>
                      <td className="py-2.5 px-4 font-bold text-emerald-700">{p.engagement.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
              <div className="p-4 border-b border-slate-100">
                <h3 className="text-sm font-extrabold text-[#142746]">Project-wise Content Performance</h3>
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b">
                    <th className="py-2.5 px-4">Project</th>
                    <th className="py-2.5 px-3">Posts</th>
                    <th className="py-2.5 px-3">Reach</th>
                    <th className="py-2.5 px-4">Engagement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.projectAnalytics.map((pr) => (
                    <tr key={pr.propertyId}>
                      <td className="py-2.5 px-4 font-bold">{pr.projectName}</td>
                      <td className="py-2.5 px-3">{pr.posts}</td>
                      <td className="py-2.5 px-3">{pr.reach.toLocaleString('en-IN')}</td>
                      <td className="py-2.5 px-4 font-bold text-emerald-700">{pr.engagement.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                  {data.projectAnalytics.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-500">
                        Tag posts with a Project while publishing to view project-wise social analytics.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: Select OAuth Discovered Accounts */}
      {discoveryKey && discoveredAccounts.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-extrabold text-[#142746]">Select Accounts to Connect</h3>
            <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
              {discoveredAccounts.map((acc) => {
                const checked = selectedDiscoveredIds.includes(acc.externalAccountId);
                return (
                  <label
                    key={acc.externalAccountId}
                    className="flex items-center justify-between rounded-lg border border-slate-200 p-3 cursor-pointer"
                  >
                    <div>
                      <div className="font-bold text-slate-800">{acc.accountName}</div>
                      <div className="text-[11px] text-slate-500">
                        {PLATFORM_LABEL[acc.platform]} • {acc.followersCount.toLocaleString('en-IN')} followers
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedDiscoveredIds((prev) =>
                          checked ? prev.filter((x) => x !== acc.externalAccountId) : [...prev, acc.externalAccountId]
                        )
                      }
                    />
                  </label>
                );
              })}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDiscoveryKey(null)}>
                Cancel
              </Button>
              <Button className="bg-[#142746] text-white" onClick={handleSaveDiscoveredAccounts}>
                Connect Selected
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Associate Social Account with Ads Manager */}
      {assocAccount && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveAdAssociation} className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-extrabold text-[#142746]">
              Associate {assocAccount.accountName} with Ads Manager
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Ads Manager Account</label>
                <select
                  value={assocAdId}
                  onChange={(e) => setAssocAdId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="">None</option>
                  {data?.adIntegrations.map((ad) => (
                    <option key={ad.id} value={ad.id}>
                      {ad.accountName} ({ad.adAccountId})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Meta Business Asset ID (Optional)</label>
                <input
                  value={assocBusinessId}
                  onChange={(e) => setAssocBusinessId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAssocAccount(null)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#142746] text-white">
                Save Link
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Edit / Reschedule Post */}
      {editPost && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleRescheduleSave} className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-extrabold text-[#142746]">Edit / Reschedule Post</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Caption</label>
                <textarea
                  rows={3}
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Scheduled Time</label>
                <input
                  type="datetime-local"
                  value={editScheduledAt}
                  onChange={(e) => setEditScheduledAt(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditPost(null)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#142746] text-white">
                Save Changes
              </Button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
