'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  LayoutDashboard,
  Grid3X3,
  MessageSquareMore,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  BookOpenCheck,
  CloudUpload,
  UserCog,
  FileBarChart2,
  RefreshCw,
  Moon,
  Sun,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  UserCheck,
  Palette,
  Layers,
  Tag,
  Share2,
  Sparkles,
  Rocket,
} from 'lucide-react';
import { apiFetch, getTokens, setTokens } from '@/lib/api';
import {
  DEFAULT_WEB_SETTINGS,
  WEB_SETTINGS_EVENT,
  applyThemePalette,
  loadWebSettings,
  type WebSettings,
} from '@/lib/theme';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';

interface NavGroup {
  title?: string;
  items: Array<{
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}

const navGroups: NavGroup[] = [
  {
    items: [{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'SALES FEATURES',
    items: [
      { href: '/dashboard/customers', label: 'Customers', icon: UserCheck },
      { href: '/dashboard/bookings', label: 'Booking', icon: BookOpenCheck },
      { href: '/dashboard/plots', label: 'Flats & Plots', icon: Grid3X3 },
    ],
  },
  {
    title: 'CRM FEATURES',
    items: [
      { href: '/dashboard/enquiries', label: 'Leads', icon: MessageSquareMore },
      { href: '/dashboard/growth-engine', label: 'Growth Engine', icon: Rocket },
      { href: '/dashboard/properties', label: 'Projects', icon: Building2 },
      { href: '/dashboard/agents', label: 'Channel Partners', icon: Users },
    ],
  },
  {
    title: 'MASTERS',
    items: [
      { href: '/dashboard/masters', label: 'Masters', icon: Layers },
    ],
  },
  {
    title: 'ADMINISTRATOR',
    items: [
      { href: '/dashboard/settings', label: 'Settings', icon: Settings },
      { href: '/dashboard/users', label: 'Users Management', icon: UserCog },
      { href: '/dashboard/reports', label: 'Reports', icon: FileBarChart2 },
    ],
  },
];

const growthEngineSubmenus: Array<{
  href: string;
  label: string;
  modKey: string;
  exact?: boolean;
}> = [
  { href: '/dashboard/growth-engine', label: 'Overview', modKey: 'ads_manager', exact: true },
  { href: '/dashboard/growth-engine/campaigns', label: 'Campaigns', modKey: 'ads_manager' },
  { href: '/dashboard/growth-engine/ad-accounts', label: 'Ad Accounts', modKey: 'ads_manager' },
  { href: '/dashboard/growth-engine/lead-attribution', label: 'Lead Attribution', modKey: 'ads_manager' },
  { href: '/dashboard/growth-engine/workflow-builder', label: 'Workflow Builder', modKey: 'leadsAutomation' },
  { href: '/dashboard/growth-engine/execution-history', label: 'Execution History', modKey: 'leadsAutomation' },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<
    Array<{ id: number; title: string; message: string; isRead: boolean; createdAt: string }>
  >([]);
  const [leadsOpen, setLeadsOpen] = useState(
    pathname.startsWith('/dashboard/enquiries') ||
      pathname.startsWith('/dashboard/bulk-leads') ||
      pathname.startsWith('/dashboard/leads-automation')
  );
  const isGrowthEnginePath =
    pathname.startsWith('/dashboard/growth-engine') || pathname.startsWith('/dashboard/ads-manager');
  const [growthEngineOpen, setGrowthEngineOpen] = useState(isGrowthEnginePath);
  const [settingsOpen, setSettingsOpen] = useState(
    pathname.startsWith('/dashboard/settings') || pathname.startsWith('/dashboard/web-settings')
  );
  const [mastersOpen, setMastersOpen] = useState(
    pathname.startsWith('/dashboard/masters') || pathname.startsWith('/dashboard/status-master')
  );
  const [usersOpen, setUsersOpen] = useState(
    pathname.startsWith('/dashboard/users') || pathname.startsWith('/dashboard/roles')
  );
  const [clearingCache, setClearingCache] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [userName, setUserName] = useState('Super Admin');
  const [userRole, setUserRole] = useState('Managing Director');
  const [roleModules, setRoleModules] = useState<Record<string, boolean> | null>(null);
  const [webSettings, setWebSettings] = useState<WebSettings>(DEFAULT_WEB_SETTINGS);

  useEffect(() => {
    if (isGrowthEnginePath) setGrowthEngineOpen(true);
  }, [isGrowthEnginePath]);

  useEffect(() => {
    const initial = loadWebSettings();
    setWebSettings(initial);
    applyThemePalette(initial.palette);

    const onWebSettingsUpdate = (e: Event) => {
      const custom = e as CustomEvent<WebSettings>;
      if (custom.detail) {
        setWebSettings(custom.detail);
        applyThemePalette(custom.detail.palette);
      }
    };
    window.addEventListener(WEB_SETTINGS_EVENT, onWebSettingsUpdate);
    return () => {
      window.removeEventListener(WEB_SETTINGS_EVENT, onWebSettingsUpdate);
    };
  }, []);

  useEffect(() => {
    const tokens = getTokens();
    if (!tokens?.accessToken) {
      router.replace('/login');
      return;
    }
    const cachedUser = localStorage.getItem('bhumione_user');
    if (cachedUser) {
      try {
        const u = JSON.parse(cachedUser);
        setUserName(`${u.firstName || 'Super'} ${u.lastName || 'Admin'}`.trim());
        setUserRole(u.designation || u.role || 'Administrator');
      } catch {
        // ignore
      }
    }
    const savedTheme = localStorage.getItem('bhumione_theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
      setDarkMode(true);
    }

    apiFetch<Array<{ id: number; title: string; message: string; isRead: boolean; createdAt: string }>>(
      '/lead-automation/notifications'
    )
      .then((res) => {
        if (Array.isArray(res)) setNotifications(res);
      })
      .catch(() => {});

    const fetchRolePerms = () => {
      apiFetch<{ myRole?: { modules?: Record<string, boolean>; label?: string } }>(
        '/settings/role-permissions'
      )
        .then((res) => {
          if (res?.myRole?.modules) setRoleModules(res.myRole.modules);
        })
        .catch(() => {});
    };
    fetchRolePerms();
    window.addEventListener('bhumione-role-permissions-updated', fetchRolePerms);
    return () => {
      window.removeEventListener('bhumione-role-permissions-updated', fetchRolePerms);
    };
  }, [router]);

  function toggleTheme() {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('bhumione_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('bhumione_theme', 'light');
    }
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => null);
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => null);
      setIsFullscreen(false);
    }
  }

  function handleQuickSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = quickQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes('cust')) router.push('/dashboard/customers');
    else if (q.includes('book')) router.push('/dashboard/bookings');
    else if (q.includes('lead') || q.includes('enq')) router.push('/dashboard/enquiries');
    else if (q.includes('plot') || q.includes('flat')) router.push('/dashboard/plots');
    else if (q.includes('agent') || q.includes('partner')) router.push('/dashboard/agents');
    else if (q.includes('user')) router.push('/dashboard/users');
    else if (q.includes('set')) router.push('/dashboard/settings');
    else router.push('/dashboard/properties');
  }

  async function handleCacheClear() {
    setClearingCache(true);
    try {
      await apiFetch('/settings/cache-clear', { method: 'POST' });
      toast({
        title: 'Cache Cleared',
        description: 'Redis & CRM application caches have been refreshed.',
        type: 'success',
      });
    } catch (e) {
      toast({
        title: 'Cache Clear Failed',
        description: (e as Error).message,
        type: 'error',
      });
    } finally {
      setClearingCache(false);
    }
  }

  async function handleLogout() {
    const tokens = getTokens();
    if (tokens?.refreshToken) {
      try {
        await apiFetch('/auth/logout', {
          method: 'POST',
          body: JSON.stringify({ refreshToken: tokens.refreshToken }),
        });
      } catch {
        // ignore
      }
    }
    setTokens(null);
    router.replace('/login');
  }

  const activeGrowthSub = growthEngineSubmenus.find((sub) =>
    sub.exact ? pathname === sub.href : pathname === sub.href || pathname.startsWith(`${sub.href}/`)
  );

  const activeLabel =
    activeGrowthSub?.label ||
    navGroups
      .flatMap((g) => g.items)
      .find((i) => (i.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(i.href)))
      ?.label ||
    'Dashboard';

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex bg-background text-foreground">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Navy Blue Sidebar (#142746) */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 bg-[#142746] text-slate-300 border-r border-white/10 flex flex-col transition-all duration-200 lg:static lg:h-screen lg:translate-x-0 shrink-0',
          collapsed ? 'lg:w-[76px]' : 'w-64',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand Logo Header */}
        <div className="px-4 py-4 flex items-center justify-between border-b border-white/10">
          <Link href="/dashboard" className="flex flex-col items-start gap-2 w-full overflow-hidden">
            <div className={cn('rounded-md bg-white shadow-xs flex items-center justify-center', collapsed ? 'p-1.5 w-10 h-10' : 'px-3 py-2 w-full')}>
              <img
                src={webSettings.logoUrl || '/bhumi-one.png'}
                alt={webSettings.brandName || 'BhumiOne'}
                className={cn('object-contain transition-all', collapsed ? 'h-7 w-7' : 'h-11 w-full')}
              />
            </div>
            {!collapsed && (
              <p className="text-[10px] font-semibold tracking-widest text-slate-300 uppercase pl-0.5">
                {webSettings.tagline || 'Build • Sell • Grow'}
              </p>
            )}
          </Link>
          <button
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 text-slate-300"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups
            .map((group) => {
              const moduleByHref: Record<string, string> = {
                '/dashboard': 'dashboard',
                '/dashboard/customers': 'customers',
                '/dashboard/bookings': 'booking',
                '/dashboard/plots': 'plots',
                '/dashboard/enquiries': 'leads',
                '/dashboard/ads-manager': 'ads_manager',
                '/dashboard/properties': 'projects',
                '/dashboard/agents': 'agents',
                '/dashboard/masters': 'masters',
                '/dashboard/settings': 'settings',
                '/dashboard/users': 'users',
                '/dashboard/reports': 'reports',
              };
              const visibleItems = roleModules
                ? group.items.filter((it) => {
                    if (it.href === '/dashboard/growth-engine') {
                      return growthEngineSubmenus.some((sub) => roleModules[sub.modKey] !== false);
                    }
                    const key = moduleByHref[it.href];
                    return key ? roleModules[key] !== false : true;
                  })
                : group.items;
              return { ...group, items: visibleItems };
            })
            .filter((g) => g.items.length > 0)
            .map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              {group.title && !collapsed && (
                <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  {group.title}
                </p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/dashboard'
                    ? pathname === '/dashboard'
                    : item.href === '/dashboard/enquiries'
                    ? pathname.startsWith('/dashboard/enquiries') ||
                      pathname.startsWith('/dashboard/bulk-leads') ||
                      pathname.startsWith('/dashboard/leads-automation')
                    : item.href === '/dashboard/growth-engine'
                    ? isGrowthEnginePath
                    : item.href === '/dashboard/masters'
                    ? pathname.startsWith('/dashboard/masters') ||
                      pathname.startsWith('/dashboard/status-master')
                    : item.href === '/dashboard/settings'
                    ? pathname.startsWith('/dashboard/settings') ||
                      pathname.startsWith('/dashboard/web-settings')
                    : item.href === '/dashboard/users'
                    ? pathname.startsWith('/dashboard/users') ||
                      pathname.startsWith('/dashboard/roles')
                    : pathname.startsWith(item.href);

                if (item.href === '/dashboard/enquiries') {
                  return (
                    <div key={item.href} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setLeadsOpen((o) => !o)}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          'w-full group flex items-center justify-between gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-colors',
                          collapsed && 'justify-center px-2',
                          active
                            ? 'bg-[#24569A]/50 text-white border-l-2 border-[#F28C00]'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        )}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0',
                              active ? 'text-white' : 'text-slate-400 group-hover:text-orange-400'
                            )}
                          />
                          {!collapsed && <span className="truncate">Leads</span>}
                        </span>
                        {!collapsed && (
                          <ChevronDown
                            className={cn(
                              'h-3.5 w-3.5 transition-transform',
                              leadsOpen && 'rotate-180'
                            )}
                          />
                        )}
                      </button>

                      {leadsOpen && !collapsed && (
                        <div className="pl-7 space-y-1">
                          {[
                            { href: '/dashboard/enquiries', label: 'All Leads', modKey: 'leads' },
                            { href: '/dashboard/bulk-leads', label: 'Bulk Leads Upload', modKey: 'leadsBulkUpload' },
                            { href: '/dashboard/leads-automation', label: 'Leads Automation', modKey: 'leadsAutomation' },
                          ]
                            .filter((sub) => (!roleModules ? true : roleModules[sub.modKey] !== false))
                            .map((sub) => {
                            const subActive = pathname.startsWith(sub.href);
                            return (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                onClick={() => setSidebarOpen(false)}
                                className={cn(
                                  'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                                  subActive
                                    ? 'bg-white/10 text-orange-400 font-semibold'
                                    : 'text-slate-400 hover:bg-white/5 hover:text-orange-400'
                                )}
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-orange-400/80" />
                                {sub.label}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                if (item.href === '/dashboard/growth-engine') {
                  const visibleGrowthSubs = growthEngineSubmenus.filter((sub) =>
                    !roleModules ? true : roleModules[sub.modKey] !== false
                  );
                  return (
                    <div key={item.href} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setGrowthEngineOpen((o) => !o)}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          'w-full group flex items-center justify-between gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-colors',
                          collapsed && 'justify-center px-2',
                          active
                            ? 'bg-[#24569A]/50 text-white border-l-2 border-[#F28C00]'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        )}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0',
                              active ? 'text-white' : 'text-slate-400 group-hover:text-orange-400'
                            )}
                          />
                          {!collapsed && <span className="truncate">Growth Engine</span>}
                        </span>
                        {!collapsed && (
                          <ChevronDown
                            className={cn(
                              'h-3.5 w-3.5 transition-transform',
                              growthEngineOpen && 'rotate-180'
                            )}
                          />
                        )}
                      </button>

                      {growthEngineOpen && !collapsed && (
                        <div className="pl-7 space-y-1">
                          {visibleGrowthSubs.map((sub) => {
                            const subActive = sub.exact
                              ? pathname === sub.href
                              : pathname === sub.href || pathname.startsWith(`${sub.href}/`);
                            return (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                onClick={() => setSidebarOpen(false)}
                                className={cn(
                                  'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                                  subActive
                                    ? 'bg-white/10 text-orange-400 font-semibold'
                                    : 'text-slate-400 hover:bg-white/5 hover:text-orange-400'
                                )}
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-orange-400/80" />
                                {sub.label}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                if (item.href === '/dashboard/masters') {
                  return (
                    <div key={item.href} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setMastersOpen((o) => !o)}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          'w-full group flex items-center justify-between gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-colors',
                          collapsed && 'justify-center px-2',
                          active
                            ? 'bg-[#24569A]/50 text-white border-l-2 border-[#F28C00]'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        )}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0',
                              active ? 'text-white' : 'text-slate-400 group-hover:text-orange-400'
                            )}
                          />
                          {!collapsed && <span className="truncate">Masters</span>}
                        </span>
                        {!collapsed && (
                          <ChevronDown
                            className={cn(
                              'h-3.5 w-3.5 transition-transform',
                              mastersOpen && 'rotate-180'
                            )}
                          />
                        )}
                      </button>

                      {mastersOpen && !collapsed && (
                        <div className="pl-7 space-y-1">
                          {[
                            { href: '/dashboard/status-master', label: 'Flat Status' },
                            { href: '/dashboard/masters?tab=unit-types', label: 'Unit Types' },
                            { href: '/dashboard/masters?tab=amenities', label: 'Project Amenities' },
                            { href: '/dashboard/settings?tab=payment-plans', label: 'Payment Plans' },
                            { href: '/dashboard/masters?tab=charges', label: 'Cost Sheet Charges' },
                            { href: '/dashboard/masters?tab=lead-status', label: 'Lead Status' },
                            { href: '/dashboard/masters?tab=lead-source', label: 'Lead Source' },
                          ].map((sub) => {
                            const subActive =
                              sub.href === '/dashboard/status-master'
                                ? pathname === '/dashboard/status-master'
                                : false;
                            return (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                onClick={() => setSidebarOpen(false)}
                                className={cn(
                                  'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                                  subActive
                                    ? 'bg-white/10 text-orange-400 font-semibold'
                                    : 'text-slate-400 hover:bg-white/5 hover:text-orange-400'
                                )}
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-orange-400/80" />
                                {sub.label}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                if (item.href === '/dashboard/settings') {
                  const activeGrowthSub = growthEngineSubmenus.find((sub) =>
    sub.exact ? pathname === sub.href : pathname === sub.href || pathname.startsWith(`${sub.href}/`)
  );

  const activeLabel =
    activeGrowthSub?.label ||
    navGroups
      .flatMap((g) => g.items)
      .find((i) => (i.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(i.href)))
      ?.label ||
    'Dashboard';

  return (
                    <div key={item.href} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setSettingsOpen((o) => !o)}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          'w-full group flex items-center justify-between gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-colors',
                          collapsed && 'justify-center px-2',
                          active
                            ? 'bg-[#24569A]/50 text-white border-l-2 border-[#F28C00]'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        )}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0',
                              active ? 'text-white' : 'text-slate-400 group-hover:text-orange-400'
                            )}
                          />
                          {!collapsed && <span className="truncate">Settings</span>}
                        </span>
                        {!collapsed && (
                          <ChevronDown
                            className={cn(
                              'h-3.5 w-3.5 transition-transform',
                              settingsOpen && 'rotate-180'
                            )}
                          />
                        )}
                      </button>

                      {settingsOpen && !collapsed && (
                        <div className="pl-7 space-y-1">
                          {[
                            { href: '/dashboard/settings?tab=project', label: 'Project Setting' },
                            { href: '/dashboard/settings?tab=application', label: 'Application Setting' },
                            { href: '/dashboard/web-settings', label: 'Web Settings' },
                          ].map((sub) => {
                            const subActive =
                              sub.href === '/dashboard/web-settings' &&
                              pathname.startsWith('/dashboard/web-settings');
                            return (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                onClick={() => setSidebarOpen(false)}
                                className={cn(
                                  'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                                  subActive
                                    ? 'bg-white/10 text-orange-400 font-semibold'
                                    : 'text-slate-400 hover:bg-white/5 hover:text-orange-400'
                                )}
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-orange-400/80" />
                                {sub.label}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                if (item.href === '/dashboard/users') {
                  return (
                    <div key={item.href} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setUsersOpen((o) => !o)}
                        title={collapsed ? 'Users & Roles' : undefined}
                        className={cn(
                          'w-full group flex items-center justify-between gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-colors',
                          collapsed && 'justify-center px-2',
                          active
                            ? 'bg-[#24569A]/50 text-white border-l-2 border-[#F28C00]'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        )}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0',
                              active ? 'text-white' : 'text-slate-400 group-hover:text-orange-400'
                            )}
                          />
                          {!collapsed && <span className="truncate">Users &amp; Roles</span>}
                        </span>
                        {!collapsed && (
                          <ChevronDown
                            className={cn(
                              'h-3.5 w-3.5 transition-transform',
                              usersOpen && 'rotate-180'
                            )}
                          />
                        )}
                      </button>

                      {usersOpen && !collapsed && (
                        <div className="pl-7 space-y-1">
                          {[
                            { href: '/dashboard/users', label: 'Staff Accounts' },
                            { href: '/dashboard/roles', label: 'Roles & Permissions' },
                          ].map((sub) => {
                            const subActive = pathname.startsWith(sub.href);
                            return (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                onClick={() => setSidebarOpen(false)}
                                className={cn(
                                  'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                                  subActive
                                    ? 'bg-white/10 text-orange-400 font-semibold'
                                    : 'text-slate-400 hover:bg-white/5 hover:text-orange-400'
                                )}
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-orange-400/80" />
                                {sub.label}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                const activeGrowthSub = growthEngineSubmenus.find((sub) =>
    sub.exact ? pathname === sub.href : pathname === sub.href || pathname.startsWith(`${sub.href}/`)
  );

  const activeLabel =
    activeGrowthSub?.label ||
    navGroups
      .flatMap((g) => g.items)
      .find((i) => (i.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(i.href)))
      ?.label ||
    'Dashboard';

  return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      'group flex items-center gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-colors',
                      collapsed && 'justify-center px-2',
                      active
                        ? 'bg-[#24569A]/50 text-white border-l-2 border-[#F28C00]'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0 transition-transform group-hover:scale-105',
                        active ? 'text-white' : 'text-slate-400 group-hover:text-orange-400'
                      )}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}

          {/* Cache Clear */}
          <div className="space-y-1 pt-2 border-t border-white/10">
            {!collapsed && (
              <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                SYSTEM
              </p>
            )}
            <button
              type="button"
              onClick={handleCacheClear}
              disabled={clearingCache}
              title={collapsed ? 'Cache Clear' : undefined}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-slate-300 hover:bg-white/5 hover:text-orange-400 transition-colors',
                collapsed && 'justify-center px-2'
              )}
            >
              <RefreshCw className={cn('h-4 w-4 shrink-0', clearingCache && 'animate-spin')} />
              {!collapsed && <span>{clearingCache ? 'Clearing...' : 'Cache Clear'}</span>}
            </button>
          </div>
        </nav>

        {/* Bottom Brand Card + Logout */}
        <div className="p-3 border-t border-white/10 space-y-2">
          <button
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors',
              collapsed && 'justify-center px-2'
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
          {!collapsed && (
            <p className="px-3 text-[10px] text-slate-500">© 2026 BhumiOne CRM v2.0</p>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:h-screen lg:overflow-y-auto">
        <header className="h-16 bg-card/90 backdrop-blur-md border-b border-border/80 px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-muted text-muted-foreground"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              className="hidden lg:inline-flex p-2 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setCollapsed((c) => !c)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <form onSubmit={handleQuickSearch} className="relative flex-1 hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search projects, leads, or customers..."
                className="h-9 w-full rounded-md border border-border bg-[#F5F7FB] dark:bg-muted/40 pl-9 pr-14 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#24569A]/40"
              />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                Enter
              </span>
            </form>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="hidden sm:inline-flex p-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="Toggle fullscreen"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                title="Lead Notifications & Alerts"
              >
                <Bell className="h-4 w-4" />
                {notifications.some((n) => !n.isRead) && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-orange-500 text-white text-[9px] font-extrabold flex items-center justify-center">
                    {notifications.filter((n) => !n.isRead).length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card shadow-xl z-40 overflow-hidden">
                    <div className="px-3.5 py-2.5 border-b border-border flex items-center justify-between">
                      <span className="text-xs font-extrabold text-foreground">
                        Notifications ({notifications.filter((n) => !n.isRead).length} Unread)
                      </span>
                      <Link
                        href="/dashboard/leads-automation"
                        onClick={() => setNotifOpen(false)}
                        className="text-[10px] font-bold text-[var(--theme-accent)] hover:underline"
                      >
                        Automation →
                      </Link>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-border/70">
                      {notifications.length === 0 ? (
                        <p className="py-6 text-center text-xs text-muted-foreground">No notifications yet.</p>
                      ) : (
                        notifications.slice(0, 10).map((n) => (
                          <div
                            key={n.id}
                            onClick={async () => {
                              if (!n.isRead) {
                                await apiFetch(`/lead-automation/notifications/${n.id}/read`, {
                                  method: 'PATCH',
                                }).catch(() => {});
                                setNotifications((prev) =>
                                  prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x))
                                );
                              }
                            }}
                            className={cn(
                              'px-3.5 py-2.5 cursor-pointer hover:bg-muted/50 text-xs',
                              !n.isRead && 'bg-amber-50/50 dark:bg-amber-950/15'
                            )}
                          >
                            <p className="font-bold text-foreground">{n.title}</p>
                            <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="relative ml-1">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((o) => !o)}
                className="flex items-center gap-2.5 rounded-md border border-border bg-[#F5F7FB] dark:bg-background/60 px-2.5 py-1.5 hover:bg-muted transition-colors"
              >
                <div className="h-7 w-7 rounded-md bg-[#142746] text-[#F28C00] font-bold flex items-center justify-center text-xs">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-bold text-foreground leading-none">{userName}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 capitalize">{userRole}</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </button>

              {profileMenuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setProfileMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 z-40 w-48 rounded-xl border border-border bg-card p-1.5 shadow-xl">
                    {(!roleModules || roleModules.settings !== false) && (
                      <Link
                        href="/dashboard/settings"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium hover:bg-muted"
                      >
                        <Settings className="h-3.5 w-3.5 text-muted-foreground" />
                        Settings & Plans
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">
          {/* Sleek Dashboard Area Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-4 inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200/80 dark:border-border bg-white/90 dark:bg-card px-3.5 py-2 text-xs shadow-2xs"
          >
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 font-semibold text-[#142746] dark:text-white hover:text-[#24569A] transition-colors"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-amber-500" />
              <span>BhumiOne</span>
            </Link>
            {activeGrowthSub && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                <Link
                  href="/dashboard/growth-engine"
                  className="font-medium text-slate-600 dark:text-slate-300 hover:text-[#142746] transition-colors"
                >
                  Growth Engine
                </Link>
              </>
            )}
            {!activeGrowthSub &&
              (pathname.startsWith('/dashboard/enquiries') ||
                pathname.startsWith('/dashboard/bulk-leads') ||
                pathname.startsWith('/dashboard/leads-automation')) && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  <Link
                    href="/dashboard/enquiries"
                    className="font-medium text-slate-600 dark:text-slate-300 hover:text-[#142746] transition-colors"
                  >
                    Leads
                  </Link>
                </>
              )}
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#142746]/8 dark:bg-sky-500/15 px-2 py-0.5 font-semibold text-[#142746] dark:text-sky-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {activeLabel}
            </span>
          </nav>

          {children}
        </main>
      </div>
    </div>
  );
}
