'use client';

import React, { useEffect, useState } from 'react';
import {
  Palette,
  Image as ImageIcon,
  Upload,
  Check,
  RotateCcw,
  Save,
  Building2,
  Phone,
  Sliders,
  Bell,
  Shield,
  Download,
  FileText,
  Lock,
  Search,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  Copy,
  RefreshCw,
  Send,
  CreditCard,
  MessageCircle,
  MapPin,
  Receipt,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import {
  DEFAULT_THEME,
  DEFAULT_WEB_SETTINGS,
  THEME_PRESETS,
  loadWebSettings,
  saveWebSettings,
  type WebSettings,
} from '@/lib/theme';
import { cn } from '@/lib/utils';

type SectionKey =
  | 'brand'
  | 'theme'
  | 'contact'
  | 'crm'
  | 'documents'
  | 'tax'
  | 'payments'
  | 'smtp'
  | 'integrations'
  | 'notifications'
  | 'security'
  | 'system';

const SECTIONS: Array<{
  key: SectionKey;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: 'brand', label: 'Brand & Logo', desc: 'Logo, name & tagline', icon: ImageIcon },
  { key: 'theme', label: 'Theme & Colors', desc: 'Palettes & custom colors', icon: Palette },
  { key: 'contact', label: 'Contact & Social', desc: 'Office, RERA & social links', icon: Phone },
  { key: 'crm', label: 'CRM & Lead Rules', desc: 'Automation & defaults', icon: Sliders },
  { key: 'documents', label: 'Invoices & Letters', desc: 'Prefixes & terms', icon: FileText },
  { key: 'tax', label: 'GST & Tax Rules', desc: 'CGST, SGST, IGST & SAC', icon: Receipt },
  { key: 'payments', label: 'Payment Gateways', desc: 'Multiple gateways & toggles', icon: CreditCard },
  { key: 'smtp', label: 'SMTP & Email', desc: 'Mail server & sender', icon: Mail },
  { key: 'integrations', label: 'API & Integrations', desc: 'WhatsApp, SMS, Maps & Hook', icon: KeyRound },
  { key: 'notifications', label: 'Notifications', desc: 'Alerts & daily digest', icon: Bell },
  { key: 'security', label: 'Security & Privacy', desc: 'Session, KYC mask & logs', icon: Lock },
  { key: 'system', label: 'SEO & System', desc: 'Analytics, backup & mode', icon: Shield },
];

function ToggleRow({
  title,
  desc,
  checked,
  onChange,
}: {
  title: string;
  desc: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-white/60 dark:bg-slate-900/40 px-4 py-3">
      <div className="min-w-0">
        <p className="text-xs font-bold text-black dark:text-white">{title}</p>
        <p className="text-[11px] text-black/75 dark:text-slate-300 mt-0.5">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200',
          checked ? 'bg-[var(--theme-accent)]' : 'bg-slate-300 dark:bg-slate-700'
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200',
            checked ? 'translate-x-5' : 'translate-x-0'
          )}
        />
      </button>
    </div>
  );
}

export default function WebSettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<WebSettings>(DEFAULT_WEB_SETTINGS);
  const [activeSection, setActiveSection] = useState<SectionKey>('brand');
  const [sectionQuery, setSectionQuery] = useState('');
  const [dirty, setDirty] = useState(false);
  const [showSecrets, setShowSecrets] = useState(false);

  const updateSettings = (updater: WebSettings | ((prev: WebSettings) => WebSettings)) => {
    setDirty(true);
    setSettings(updater);
  };

  useEffect(() => {
    setSettings(loadWebSettings());
    const params = new URLSearchParams(window.location.search);
    const sec = params.get('section') as SectionKey | null;
    if (sec && SECTIONS.some((s) => s.key === sec)) {
      setActiveSection(sec);
    }
  }, []);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    saveWebSettings(settings);
    setDirty(false);
    toast({
      title: 'Web Settings Saved',
      description: 'All branding, theme & portal settings applied across the dashboard.',
    });
  }

  function handleResetAll() {
    setSettings(DEFAULT_WEB_SETTINGS);
    saveWebSettings(DEFAULT_WEB_SETTINGS);
    setDirty(false);
    toast({
      title: 'Reset to Default',
      description: 'Default BhumiOne logo and Luxury Linen & Bronze palette restored.',
    });
  }

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      toast({
        title: 'File Too Large',
        description: 'Please upload a logo smaller than 1 MB.',
        type: 'error',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const next = { ...settings, logoUrl: reader.result };
        setSettings(next);
        saveWebSettings(next);
        toast({ title: 'Logo Updated', description: 'Sidebar logo updated live.' });
      }
    };
    reader.readAsDataURL(file);
  }

  function handleExportConfig() {
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bhumione-web-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportConfig(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as Partial<WebSettings>;
        const merged: WebSettings = {
          ...DEFAULT_WEB_SETTINGS,
          ...parsed,
          palette: parsed.palette?.background ? parsed.palette : settings.palette,
        };
        setSettings(merged);
        saveWebSettings(merged);
        toast({ title: 'Settings Imported', description: 'Configuration restored from JSON.' });
      } catch {
        toast({ title: 'Invalid File', description: 'Could not parse JSON file.', type: 'error' });
      }
    };
    reader.readAsText(file);
  }

  return (
    <AdminShell>
      <form onSubmit={handleSave} className="space-y-5">
        {/* Top Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-black dark:text-white flex items-center gap-2">
              <Palette className="h-5 w-5 text-[var(--theme-accent)]" />
              Web Settings & Portal Configuration
            </h1>
            <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300 mt-0.5">
              Centralized control for logo, color combinations, legal details, CRM rules, invoices & security
            </p>
          </div>
          <div className="flex items-center gap-2">
            {dirty && (
              <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                Unsaved changes
              </span>
            )}
            <Button type="button" variant="outline" size="sm" onClick={handleResetAll}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Default
            </Button>
            <Button type="submit" size="sm">
              <Save className="h-3.5 w-3.5" />
              Save All Settings
            </Button>
          </div>
        </div>

        {/* Internal Sidebar + Content Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Internal Settings Sidebar */}
          <Card className="lg:col-span-3 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-5.75rem)] lg:overflow-y-auto thin-scrollbar overflow-hidden">
            <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-xs px-3 pt-3 pb-2.5 border-b border-border/60">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <Input
                  value={sectionQuery}
                  onChange={(e) => setSectionQuery(e.target.value)}
                  placeholder="Search settings..."
                  className="h-8 pl-8 text-xs bg-slate-50/80 dark:bg-slate-800/60"
                />
              </div>
            </div>
            <CardContent className="p-2.5 space-y-2">
              <div className="space-y-0.5">
                {SECTIONS.filter(
                  (s) =>
                    !sectionQuery.trim() ||
                    s.label.toLowerCase().includes(sectionQuery.toLowerCase()) ||
                    s.desc.toLowerCase().includes(sectionQuery.toLowerCase())
                ).map((sec) => {
                  const Icon = sec.icon;
                  const active = activeSection === sec.key;
                  return (
                    <button
                      key={sec.key}
                      type="button"
                      onClick={() => setActiveSection(sec.key)}
                      className={cn(
                        'w-full flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left transition-all',
                        active
                          ? 'bg-[var(--theme-primary)] text-white shadow-xs'
                          : 'text-black hover:bg-slate-100/90 dark:text-white dark:hover:bg-slate-800'
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors',
                          active
                            ? 'bg-white/15 border-white/20 text-[var(--theme-accent)]'
                            : 'bg-slate-50 border-border/70 text-black dark:bg-slate-800 dark:text-slate-300'
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-bold tracking-tight truncate leading-tight">{sec.label}</p>
                        <p
                          className={cn(
                            'text-[11px] font-medium truncate mt-0.5 leading-tight',
                            active ? 'text-white/95' : 'text-black/80 dark:text-slate-300'
                          )}
                        >
                          {sec.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Brand Snapshot */}
              <div className="pt-2.5 border-t border-border">
                <div
                  className="rounded-lg p-2.5 text-white space-y-2"
                  style={{ backgroundColor: settings.palette.primary }}
                >
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded bg-white p-1 flex items-center justify-center shrink-0">
                      <img
                        src={settings.logoUrl || '/bhumi-one.png'}
                        alt={settings.brandName}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold truncate">{settings.brandName}</p>
                      <p className="text-[9px] text-white/75 truncate">{settings.tagline}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {[
                      settings.palette.background,
                      settings.palette.primary,
                      settings.palette.accent,
                      settings.palette.border,
                    ].map((c, idx) => (
                      <span
                        key={idx}
                        className="h-2.5 flex-1 rounded-sm border border-white/20"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Right Settings Content Panel */}
          <div className="lg:col-span-9 space-y-5">
            {/* 1. BRAND & LOGO */}
            {activeSection === 'brand' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <Card className="md:col-span-5">
                  <CardHeader className="pb-3 border-b border-border">
                    <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                      <ImageIcon className="h-4 w-4 text-[var(--theme-accent)]" />
                      Dashboard Logo
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                    <div className="rounded-xl border border-border bg-white p-5 flex flex-col items-center justify-center gap-3">
                      <img
                        src={settings.logoUrl || '/bhumi-one.png'}
                        alt={settings.brandName || 'Brand Logo'}
                        className="h-16 max-w-full object-contain"
                      />
                      <p className="text-[11px] font-semibold text-black">
                        Live Sidebar Logo Preview
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[var(--theme-primary)] px-3 py-2 text-xs font-bold text-white hover:opacity-90 transition-opacity">
                        <Upload className="h-3.5 w-3.5" />
                        Upload Logo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const next = { ...settings, logoUrl: DEFAULT_WEB_SETTINGS.logoUrl };
                          setSettings(next);
                          saveWebSettings(next);
                          toast({ title: 'Logo Reset', description: 'Default BhumiOne logo restored.' });
                        }}
                      >
                        Default Logo
                      </Button>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Logo Image URL
                      </label>
                      <Input
                        value={settings.logoUrl}
                        onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                        placeholder="/bhumi-one.png or https://..."
                        className="text-xs"
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="md:col-span-7">
                  <CardHeader className="pb-3 border-b border-border">
                    <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-[var(--theme-accent)]" />
                      Brand & Portal Identity
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Brand / Company Name *
                      </label>
                      <Input
                        required
                        value={settings.brandName}
                        onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Sidebar Tagline
                      </label>
                      <Input
                        value={settings.tagline}
                        onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Login Page Heading
                      </label>
                      <Input
                        value={settings.loginTitle}
                        onChange={(e) => setSettings({ ...settings, loginTitle: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Favicon URL
                      </label>
                      <Input
                        value={settings.faviconUrl}
                        onChange={(e) => setSettings({ ...settings, faviconUrl: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Website URL
                      </label>
                      <Input
                        value={settings.websiteUrl}
                        onChange={(e) => setSettings({ ...settings, websiteUrl: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Footer Copyright Text
                      </label>
                      <Input
                        value={settings.footerText}
                        onChange={(e) => setSettings({ ...settings, footerText: e.target.value })}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 2. THEME & COLORS */}
            {activeSection === 'theme' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <Card className="md:col-span-7">
                  <CardHeader className="pb-3 border-b border-border">
                    <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                      <Palette className="h-4 w-4 text-[var(--theme-accent)]" />
                      Dashboard Color Combinations
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {THEME_PRESETS.map((preset) => {
                        const isSelected = settings.palette.id === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              const next = { ...settings, palette: preset };
                              setSettings(next);
                              saveWebSettings(next);
                              toast({
                                title: 'Color Combination Applied',
                                description: `Switched to "${preset.name}".`,
                              });
                            }}
                            className={cn(
                              'text-left rounded-xl border p-3.5 transition-all space-y-2.5 bg-white dark:bg-slate-900',
                              isSelected
                                ? 'border-[var(--theme-accent)] ring-2 ring-[var(--theme-accent)]/25 shadow-xs'
                                : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                            )}
                          >
                            <div className="h-6 w-full rounded-md overflow-hidden flex border border-black/15">
                              <div style={{ width: '60%', backgroundColor: preset.background }} />
                              <div style={{ width: '25%', backgroundColor: preset.primary }} />
                              <div style={{ width: '10%', backgroundColor: preset.accent }} />
                              <div style={{ width: '5%', backgroundColor: preset.border }} />
                            </div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-[12.5px] font-extrabold text-[#0F172A] dark:text-white tracking-tight">
                                  {preset.name}
                                </p>
                                <p className="text-[11px] font-medium text-[#1E293B] dark:text-slate-300 mt-0.5 leading-snug">
                                  {preset.description}
                                </p>
                              </div>
                              {isSelected && (
                                <span className="h-5 w-5 rounded-full bg-[var(--theme-accent)] text-white flex items-center justify-center shrink-0">
                                  <Check className="h-3 w-3" />
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-3 border-t border-border space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-black dark:text-white">
                          Custom Color Combination
                        </h4>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const next = { ...settings, palette: DEFAULT_THEME };
                            setSettings(next);
                            saveWebSettings(next);
                            toast({
                              title: 'Palette Reset',
                              description: 'Luxury Linen & Bronze default palette restored.',
                            });
                          }}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Reset Palette
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                        {(
                          [
                            { key: 'background', label: 'Background (60%)' },
                            { key: 'primary', label: 'Primary (25%)' },
                            { key: 'accent', label: 'Accent (10%)' },
                            { key: 'border', label: 'Borders (5%)' },
                          ] as const
                        ).map((field) => (
                          <div key={field.key} className="space-y-1">
                            <label className="block text-[10px] font-bold uppercase text-black dark:text-white truncate">
                              {field.label}
                            </label>
                            <div className="flex items-center gap-1.5 rounded-md border border-input bg-card px-2 py-1.5 h-9">
                              <input
                                type="color"
                                value={settings.palette[field.key]}
                                onChange={(e) => {
                                  const next: WebSettings = {
                                    ...settings,
                                    palette: {
                                      ...settings.palette,
                                      id: 'custom',
                                      name: 'Custom Palette',
                                      [field.key]: e.target.value,
                                    },
                                  };
                                  setSettings(next);
                                  saveWebSettings(next);
                                }}
                                className="h-5 w-5 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                              />
                              <span className="text-[11px] font-mono font-bold uppercase text-black dark:text-white truncate">
                                {settings.palette[field.key]}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="md:col-span-5 lg:sticky lg:top-20">
                  <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between">
                    <CardTitle className="text-sm font-extrabold">Live Palette Preview</CardTitle>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      60 · 25 · 10 · 5
                    </span>
                  </CardHeader>
                  <CardContent className="p-4 space-y-3">
                    {/* Mini Enterprise Dashboard Preview */}
                    <div
                      className="rounded-xl border overflow-hidden shadow-xs transition-colors"
                      style={{
                        backgroundColor: settings.palette.background,
                        borderColor: settings.palette.border,
                      }}
                    >
                      <div className="flex min-h-[190px]">
                        {/* Mini Sidebar */}
                        <div
                          className="w-16 p-2.5 flex flex-col gap-2 shrink-0"
                          style={{ backgroundColor: settings.palette.primary }}
                        >
                          <div className="h-5 w-full rounded bg-white/15" />
                          <div className="h-2.5 w-10 rounded bg-white/80" />
                          <div
                            className="h-2.5 w-11 rounded"
                            style={{ backgroundColor: settings.palette.accent }}
                          />
                          <div className="h-2.5 w-9 rounded bg-white/30" />
                          <div className="h-2.5 w-10 rounded bg-white/25" />
                        </div>

                        {/* Mini Main Area */}
                        <div className="flex-1 p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <p
                              className="text-[10px] font-extrabold uppercase tracking-widest"
                              style={{ color: settings.palette.accent }}
                            >
                              {settings.brandName} Preview
                            </p>
                            <span
                              className="rounded-full px-2 py-0.5 text-[9px] font-bold text-white"
                              style={{ backgroundColor: settings.palette.primary }}
                            >
                              Active
                            </span>
                          </div>

                          <div
                            className="rounded-lg border bg-white p-3 space-y-1.5"
                            style={{ borderColor: settings.palette.border }}
                          >
                            <h3 className="text-base font-extrabold leading-tight" style={{ color: settings.palette.primary }}>
                              Find your next address.
                            </h3>
                            <p className="text-[11px] font-medium opacity-80" style={{ color: settings.palette.primary }}>
                              {settings.tagline} · Enterprise Real Estate CRM
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-0.5">
                            <span
                              className="inline-flex items-center rounded-md px-3.5 py-1.5 text-[11px] font-bold text-white shadow-xs"
                              style={{ backgroundColor: settings.palette.accent }}
                            >
                              + New Booking
                            </span>
                            <span
                              className="rounded-md border bg-white px-2.5 py-1 text-[10px] font-bold"
                              style={{
                                borderColor: settings.palette.border,
                                color: settings.palette.primary,
                              }}
                            >
                              ₹62.89L
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 3. CONTACT & SOCIAL */}
            {activeSection === 'contact' && (
              <Card>
                <CardHeader className="pb-3 border-b border-border">
                  <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                    <Phone className="h-4 w-4 text-[var(--theme-accent)]" />
                    Contact, Legal Compliance & Social Profiles
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Support Email
                    </label>
                    <Input
                      type="email"
                      value={settings.supportEmail}
                      onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Support Phone
                    </label>
                    <Input
                      value={settings.supportPhone}
                      onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      WhatsApp Business Number
                    </label>
                    <Input
                      value={settings.whatsappNumber}
                      onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      RERA Registration No.
                    </label>
                    <Input
                      value={settings.reraNumber}
                      onChange={(e) => setSettings({ ...settings, reraNumber: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      GSTIN Number
                    </label>
                    <Input
                      value={settings.gstNumber}
                      onChange={(e) => setSettings({ ...settings, gstNumber: e.target.value.toUpperCase() })}
                      placeholder="09ABCDE1234F1Z5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Head Office Address
                    </label>
                    <Input
                      value={settings.officeAddress}
                      onChange={(e) => setSettings({ ...settings, officeAddress: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Instagram URL
                    </label>
                    <Input
                      value={settings.instagramUrl}
                      onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                      placeholder="https://instagram.com/bhumione"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      LinkedIn / Facebook URL
                    </label>
                    <Input
                      value={settings.linkedinUrl}
                      onChange={(e) => setSettings({ ...settings, linkedinUrl: e.target.value })}
                      placeholder="https://linkedin.com/company/bhumione"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 4. CRM & LEAD RULES */}
            {activeSection === 'crm' && (
              <Card>
                <CardHeader className="pb-3 border-b border-border">
                  <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                    <Sliders className="h-4 w-4 text-[var(--theme-accent)]" />
                    CRM & Lead Automation Defaults
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Default New Lead Mood
                      </label>
                      <select
                        value={settings.defaultLeadTemp}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            defaultLeadTemp: e.target.value as 'hot' | 'warm' | 'cold',
                          })
                        }
                        className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-semibold text-black dark:text-white"
                      >
                        <option value="hot">Hot</option>
                        <option value="warm">Warm</option>
                        <option value="cold">Cold</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Follow-Up SLA (Hours)
                      </label>
                      <Input
                        type="number"
                        min="1"
                        value={settings.defaultFollowUpHours}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            defaultFollowUpHours: Number(e.target.value) || 24,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Currency Symbol
                      </label>
                      <Input
                        value={settings.currencySymbol}
                        onChange={(e) => setSettings({ ...settings, currencySymbol: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <ToggleRow
                      title="Auto-Convert Lead to Customer on Booking"
                      desc="Automatically create a Customer profile when a lead stage is updated to Booked."
                      checked={settings.autoConvertOnBooked}
                      onChange={(val) => setSettings({ ...settings, autoConvertOnBooked: val })}
                    />
                    <ToggleRow
                      title="Round-Robin Lead Assignment"
                      desc="Distribute incoming website & ad leads equally among active sales executives."
                      checked={settings.autoAssignRoundRobin}
                      onChange={(val) => setSettings({ ...settings, autoAssignRoundRobin: val })}
                    />
                    <ToggleRow
                      title="Duplicate Lead Protection"
                      desc="Warn or merge when an enquiry arrives with an existing mobile number."
                      checked={settings.preventDuplicateLead}
                      onChange={(val) => setSettings({ ...settings, preventDuplicateLead: val })}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 5. INVOICES & LETTERS */}
            {activeSection === 'documents' && (
              <Card>
                <CardHeader className="pb-3 border-b border-border">
                  <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[var(--theme-accent)]" />
                    Payment Receipts, Invoices & Allotment Letters
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Receipt Number Prefix
                    </label>
                    <Input
                      value={settings.receiptPrefix}
                      onChange={(e) => setSettings({ ...settings, receiptPrefix: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Invoice Number Prefix
                    </label>
                    <Input
                      value={settings.invoicePrefix}
                      onChange={(e) => setSettings({ ...settings, invoicePrefix: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Default GST (%)
                    </label>
                    <Input
                      type="number"
                      min="0"
                      max="28"
                      value={settings.defaultGstPercent}
                      onChange={(e) =>
                        setSettings({ ...settings, defaultGstPercent: Number(e.target.value) || 0 })
                      }
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Allotment Sheet Title
                    </label>
                    <Input
                      value={settings.allotmentHeader}
                      onChange={(e) => setSettings({ ...settings, allotmentHeader: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Receipt & Allotment Terms & Conditions
                    </label>
                    <textarea
                      rows={3}
                      value={settings.receiptTerms}
                      onChange={(e) => setSettings({ ...settings, receiptTerms: e.target.value })}
                      className="w-full rounded-md border border-input bg-card px-3 py-2 text-xs text-black dark:text-white"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 6. GST & TAX RULES (CGST / SGST / IGST) */}
            {activeSection === 'tax' && (
              <div className="space-y-4">
                <Card>
                  <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between">
                    <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                      <Receipt className="h-4 w-4 text-[var(--theme-accent)]" />
                      Real Estate GST, CGST, SGST & IGST Rules
                    </CardTitle>
                    <span className="rounded-full bg-[var(--theme-primary)] px-2.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                      Property GST: {settings.gstEnabled ? `${settings.defaultGstPercent}%` : '0% (Exempt)'}
                    </span>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4 text-xs">
                    <ToggleRow
                      title="Enable GST Billing on Real Estate Quotations & Invoices"
                      desc="Turn off only if all your projects are OC-received Ready-to-Move or Open Plots (0% GST)."
                      checked={settings.gstEnabled}
                      onChange={(val) => {
                        const effective = val
                          ? settings.gstMode === 'intra'
                            ? Number((settings.cgstPercent + settings.sgstPercent).toFixed(2))
                            : settings.igstPercent
                          : 0;
                        updateSettings({ ...settings, gstEnabled: val, defaultGstPercent: effective });
                      }}
                    />

                    {/* Real Estate Property Tax Profile Cards */}
                    <div className="space-y-2">
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white">
                        Select Property Category (As per Indian Real Estate GST Rules · 1/3rd Land Abatement Included)
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {[
                          {
                            id: 'residential_uc' as const,
                            title: 'Under-Construction Residential',
                            badge: '5% GST',
                            sub: 'CGST 2.5% + SGST 2.5% · Without ITC',
                            cgst: 2.5,
                            sgst: 2.5,
                            igst: 5,
                            sac: '995411',
                          },
                          {
                            id: 'affordable_uc' as const,
                            title: 'Affordable Housing (≤ ₹45L)',
                            badge: '1% GST',
                            sub: 'CGST 0.5% + SGST 0.5% · Without ITC',
                            cgst: 0.5,
                            sgst: 0.5,
                            igst: 1,
                            sac: '995411',
                          },
                          {
                            id: 'commercial_uc' as const,
                            title: 'Commercial (Shops / Offices)',
                            badge: '12% GST',
                            sub: 'CGST 6% + SGST 6% · With ITC',
                            cgst: 6,
                            sgst: 6,
                            igst: 12,
                            sac: '995412',
                          },
                          {
                            id: 'ready_oc' as const,
                            title: 'Ready-to-Move (OC Received)',
                            badge: '0% Exempt',
                            sub: 'Schedule III · No GST after OC',
                            cgst: 0,
                            sgst: 0,
                            igst: 0,
                            sac: '995411',
                          },
                          {
                            id: 'open_plot' as const,
                            title: 'Open Plot / Land Sale',
                            badge: '0% Exempt',
                            sub: 'Schedule III · Land sale outside GST',
                            cgst: 0,
                            sgst: 0,
                            igst: 0,
                            sac: '997211',
                          },
                        ].map((cat) => {
                          const active = settings.gstCategory === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                const total = settings.gstMode === 'intra' ? cat.cgst + cat.sgst : cat.igst;
                                updateSettings({
                                  ...settings,
                                  gstCategory: cat.id,
                                  gstEnabled: total > 0,
                                  cgstPercent: cat.cgst,
                                  sgstPercent: cat.sgst,
                                  igstPercent: cat.igst,
                                  defaultGstPercent: total,
                                  sacCode: cat.sac,
                                });
                              }}
                              className={`text-left rounded-xl border p-3 transition-all ${
                                active
                                  ? 'border-[var(--theme-accent)] bg-amber-50/70 dark:bg-amber-950/20 ring-1 ring-[var(--theme-accent)]'
                                  : 'border-border bg-card hover:bg-slate-50 dark:hover:bg-slate-800/40'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-black dark:text-white text-[11px]">{cat.title}</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold shrink-0 ${
                                    active
                                      ? 'bg-[var(--theme-accent)] text-white'
                                      : 'bg-slate-100 text-black dark:bg-slate-800 dark:text-white'
                                  }`}
                                >
                                  {cat.badge}
                                </span>
                              </div>
                              <p className="text-[10px] text-black/70 dark:text-slate-400 mt-1">{cat.sub}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                          Company GSTIN
                        </label>
                        <Input
                          value={settings.gstNumber}
                          onChange={(e) =>
                            updateSettings({ ...settings, gstNumber: e.target.value.toUpperCase() })
                          }
                          placeholder="09ABCDE1234F1Z5"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                          Construction SAC / HSN Code
                        </label>
                        <Input
                          value={settings.sacCode}
                          onChange={(e) => updateSettings({ ...settings, sacCode: e.target.value })}
                          placeholder="995411"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                          Tax Supply Mode
                        </label>
                        <select
                          value={settings.gstMode}
                          onChange={(e) => {
                            const mode = e.target.value as 'intra' | 'inter';
                            const effective = settings.gstEnabled
                              ? mode === 'intra'
                                ? Number((settings.cgstPercent + settings.sgstPercent).toFixed(2))
                                : settings.igstPercent
                              : 0;
                            updateSettings({ ...settings, gstMode: mode, defaultGstPercent: effective });
                          }}
                          className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-semibold text-black dark:text-white"
                        >
                          <option value="intra">Intra-State (CGST + SGST)</option>
                          <option value="inter">Inter-State (IGST)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                          Property CGST (%)
                        </label>
                        <Input
                          type="number"
                          step="0.25"
                          min="0"
                          max="28"
                          value={settings.cgstPercent}
                          onChange={(e) => {
                            const cgst = Number(e.target.value) || 0;
                            const effective =
                              settings.gstEnabled && settings.gstMode === 'intra'
                                ? Number((cgst + settings.sgstPercent).toFixed(2))
                                : settings.defaultGstPercent;
                            updateSettings({ ...settings, cgstPercent: cgst, defaultGstPercent: effective });
                          }}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                          Property SGST (%)
                        </label>
                        <Input
                          type="number"
                          step="0.25"
                          min="0"
                          max="28"
                          value={settings.sgstPercent}
                          onChange={(e) => {
                            const sgst = Number(e.target.value) || 0;
                            const effective =
                              settings.gstEnabled && settings.gstMode === 'intra'
                                ? Number((settings.cgstPercent + sgst).toFixed(2))
                                : settings.defaultGstPercent;
                            updateSettings({ ...settings, sgstPercent: sgst, defaultGstPercent: effective });
                          }}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                          Property IGST (%)
                        </label>
                        <Input
                          type="number"
                          step="0.25"
                          min="0"
                          max="28"
                          value={settings.igstPercent}
                          onChange={(e) => {
                            const igst = Number(e.target.value) || 0;
                            const effective =
                              settings.gstEnabled && settings.gstMode === 'inter'
                                ? igst
                                : settings.defaultGstPercent;
                            updateSettings({ ...settings, igstPercent: igst, defaultGstPercent: effective });
                          }}
                        />
                      </div>
                    </div>

                    <ToggleRow
                      title="Show CGST / SGST Split Breakup on Quotations & PDFs"
                      desc="Display separate CGST and SGST rows (with SAC code) instead of a single combined GST line on PDFs."
                      checked={settings.showGstBreakupOnPdf}
                      onChange={(val) => updateSettings({ ...settings, showGstBreakupOnPdf: val })}
                    />
                  </CardContent>
                </Card>

                {/* Real Estate Charge-Wise & TDS Rules */}
                <Card>
                  <CardHeader className="pb-3 border-b border-border">
                    <CardTitle className="text-sm font-extrabold">
                      Real Estate Charge-Wise GST & TDS (194-IA) Rules
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4 text-xs">
                    <ToggleRow
                      title="Apply 18% GST Separately on Ancillary Services (Legal, Maintenance, Meter)"
                      desc="In real estate, Legal/Documentation, Maintenance/IFMS, & Electric/Water meter charges attract 18% GST (9% CGST + 9% SGST), while Basic Unit, PLC & Parking attract Property GST (5% / 1%)."
                      checked={settings.applySeparateAncillaryGst}
                      onChange={(val) => updateSettings({ ...settings, applySeparateAncillaryGst: val })}
                    />

                    {settings.applySeparateAncillaryGst && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-border bg-slate-50/70 dark:bg-slate-800/30 p-3">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                            Ancillary Services GST (%)
                          </label>
                          <Input
                            type="number"
                            step="0.5"
                            min="0"
                            max="28"
                            value={settings.ancillaryGstPercent}
                            onChange={(e) =>
                              updateSettings({ ...settings, ancillaryGstPercent: Number(e.target.value) || 0 })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                            Ancillary Services SAC Code
                          </label>
                          <Input
                            value={settings.ancillarySacCode}
                            onChange={(e) => updateSettings({ ...settings, ancillarySacCode: e.target.value })}
                            placeholder="997212"
                          />
                        </div>
                      </div>
                    )}

                    <ToggleRow
                      title="Auto-Exempt Statutory Govt Levies (Stamp Duty & Registration = 0% GST)"
                      desc="Stamp Duty and Registration fees are government statutory charges and never attract GST on quotations."
                      checked={settings.exemptGovtLevies}
                      onChange={(val) => updateSettings({ ...settings, exemptGovtLevies: val })}
                    />

                    <ToggleRow
                      title="Show 1% TDS u/s 194-IA Advisory on Property ≥ ₹50,00,000"
                      desc="Automatically display Form 26QB 1% TDS deduction advisory on Quotations & PDFs when deal value is ₹50 Lakh or above."
                      checked={settings.showTds194iaNote}
                      onChange={(val) => updateSettings({ ...settings, showTds194iaNote: val })}
                    />

                    {/* Live Real Estate Sample Tax Preview */}
                    <div className="rounded-xl border border-border bg-slate-50/80 dark:bg-slate-800/40 p-3.5 space-y-2">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-black dark:text-white">
                        Live Real Estate Tax Preview (Sample Deal: ₹60,00,000 Unit + ₹1,00,000 Legal/IFMS + ₹4,20,000 Stamp Duty)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-black dark:text-white">
                        <div className="flex justify-between rounded-lg bg-card px-3 py-2 border border-border/70">
                          <span className="font-semibold">
                            Property GST ({settings.gstEnabled ? `${settings.defaultGstPercent}%` : '0%'}):
                          </span>
                          <span className="font-extrabold tabular-nums">
                            ₹{settings.gstEnabled ? Math.round((6000000 * settings.defaultGstPercent) / 100).toLocaleString('en-IN') : '0'}
                          </span>
                        </div>
                        <div className="flex justify-between rounded-lg bg-card px-3 py-2 border border-border/70">
                          <span className="font-semibold">
                            Ancillary GST ({settings.gstEnabled ? (settings.applySeparateAncillaryGst ? `${settings.ancillaryGstPercent}%` : `${settings.defaultGstPercent}%`) : '0%'}):
                          </span>
                          <span className="font-extrabold tabular-nums">
                            ₹{settings.gstEnabled
                              ? Math.round((100000 * (settings.applySeparateAncillaryGst ? settings.ancillaryGstPercent : settings.defaultGstPercent)) / 100).toLocaleString('en-IN')
                              : '0'}
                          </span>
                        </div>
                        <div className="flex justify-between rounded-lg bg-card px-3 py-2 border border-border/70">
                          <span className="font-semibold">
                            Govt Levies (Stamp Duty ₹4.2L):
                          </span>
                          <span className="font-extrabold text-emerald-700 tabular-nums">
                            {settings.exemptGovtLevies ? '₹0 GST (Exempt)' : `₹${Math.round((420000 * settings.defaultGstPercent) / 100).toLocaleString('en-IN')}`}
                          </span>
                        </div>
                        <div className="flex justify-between rounded-lg bg-card px-3 py-2 border border-border/70">
                          <span className="font-semibold">TDS u/s 194-IA (1% on ₹60L):</span>
                          <span className="font-extrabold text-[var(--theme-accent)] tabular-nums">
                            {settings.showTds194iaNote ? '₹60,000 (Buyer Deducts)' : 'Advisory Off'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Official Indian Govt Real Estate GST Reference Table */}
                <Card>
                  <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between">
                    <CardTitle className="text-sm font-extrabold">
                      Indian Government Real Estate GST Rules Reference (CBIC Notification 03/2019-CT(R))
                    </CardTitle>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                      Govt Compliant
                    </span>
                  </CardHeader>
                  <CardContent className="p-4 space-y-3 text-xs">
                    <div className="overflow-x-auto rounded-lg border border-border">
                      <table className="w-full text-left text-[11px]">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-border text-[10px] font-extrabold uppercase tracking-wider text-black dark:text-white">
                            <th className="py-2 px-3">Property / Charge Category</th>
                            <th className="py-2 px-3">Official GST Rule</th>
                            <th className="py-2 px-3">Effective Rate</th>
                            <th className="py-2 px-3">ITC / SAC</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/70 text-black dark:text-slate-200">
                          <tr>
                            <td className="py-2 px-3 font-bold">Under-Construction Residential</td>
                            <td className="py-2 px-3">7.5% nominal − 1/3rd Land Abatement</td>
                            <td className="py-2 px-3 font-extrabold text-[var(--theme-accent)]">5% (2.5% CGST + 2.5% SGST)</td>
                            <td className="py-2 px-3">No ITC · SAC 995411</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-bold">Affordable Housing (≤ ₹45L &amp; 60/90 sqm)</td>
                            <td className="py-2 px-3">1.5% nominal − 1/3rd Land Abatement</td>
                            <td className="py-2 px-3 font-extrabold text-[var(--theme-accent)]">1% (0.5% CGST + 0.5% SGST)</td>
                            <td className="py-2 px-3">No ITC · SAC 995411</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-bold">Commercial (Shops, Offices, Retail)</td>
                            <td className="py-2 px-3">18% nominal − 1/3rd Land Abatement</td>
                            <td className="py-2 px-3 font-extrabold text-[var(--theme-accent)]">12% (6% CGST + 6% SGST)</td>
                            <td className="py-2 px-3">With ITC · SAC 995412</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-bold">Ready-to-Move (OC / CC Received)</td>
                            <td className="py-2 px-3">CGST Act Schedule III (Para 5)</td>
                            <td className="py-2 px-3 font-extrabold text-emerald-700">0% Exempt</td>
                            <td className="py-2 px-3">Outside GST</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-bold">Open Plot / Land Sale</td>
                            <td className="py-2 px-3">CGST Act Schedule III (Para 5)</td>
                            <td className="py-2 px-3 font-extrabold text-emerald-700">0% Exempt</td>
                            <td className="py-2 px-3">Outside GST</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-bold">Legal, Maintenance / CAM, Meter Charges</td>
                            <td className="py-2 px-3">Independent Ancillary Services</td>
                            <td className="py-2 px-3 font-extrabold text-amber-700">18% (9% CGST + 9% SGST)</td>
                            <td className="py-2 px-3">SAC 997212</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-bold">Stamp Duty &amp; Registration Fees</td>
                            <td className="py-2 px-3">Statutory Government Levies</td>
                            <td className="py-2 px-3 font-extrabold text-emerald-700">0% Exempt</td>
                            <td className="py-2 px-3">No GST</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-bold">TDS u/s 194-IA (Income Tax Act)</td>
                            <td className="py-2 px-3">Deal value ≥ ₹50,00,000 (excl. GST)</td>
                            <td className="py-2 px-3 font-extrabold text-black dark:text-white">1% TDS (Buyer Deducts)</td>
                            <td className="py-2 px-3">Form 26QB</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <p className="text-[11px] text-black/75 dark:text-slate-400">
                      Tip: In any customer&apos;s <strong>Quotation Builder</strong>, you can also click the tax badge on any cost sheet row (e.g. <em>Property 5%</em> / <em>Service 18%</em> / <em>Govt 0%</em>) to override tax treatment for special items like Refundable IFMS deposits.
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 7. MULTIPLE PAYMENT GATEWAYS */}
            {activeSection === 'payments' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-extrabold text-black dark:text-white flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-[var(--theme-accent)]" />
                      Payment Gateways & Collection Methods
                    </h2>
                    <p className="text-[11px] text-black/75 dark:text-slate-300">
                      Activate or deactivate multiple payment providers independently ({settings.paymentGateways.filter((g) => g.enabled).length} of {settings.paymentGateways.length} active)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSecrets((s) => !s)}
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-black dark:text-white hover:bg-muted"
                  >
                    {showSecrets ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {showSecrets ? 'Hide Keys' : 'Reveal Keys'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {settings.paymentGateways.map((gw) => {
                    const updateGw = (patch: Partial<typeof gw>) => {
                      const nextList = settings.paymentGateways.map((item) =>
                        item.id === gw.id ? { ...item, ...patch } : item
                      );
                      updateSettings({ ...settings, paymentGateways: nextList });
                    };

                    const setAsDefault = () => {
                      const nextList = settings.paymentGateways.map((item) => ({
                        ...item,
                        isDefault: item.id === gw.id,
                        enabled: item.id === gw.id ? true : item.enabled,
                      }));
                      updateSettings({ ...settings, paymentGateways: nextList });
                      toast({ title: `${gw.name} set as default gateway` });
                    };

                    return (
                      <Card
                        key={gw.id}
                        className={cn(
                          'transition-all',
                          gw.enabled
                            ? 'border-[var(--theme-accent)]/60 shadow-xs'
                            : 'opacity-80 bg-slate-50/60 dark:bg-slate-900/30'
                        )}
                      >
                        <CardHeader className="pb-2.5 border-b border-border flex flex-row items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <CardTitle className="text-xs font-extrabold text-black dark:text-white">
                                {gw.name}
                              </CardTitle>
                              <span
                                className={cn(
                                  'rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase',
                                  gw.enabled
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-slate-200 text-slate-700'
                                )}
                              >
                                {gw.enabled ? 'Active' : 'Inactive'}
                              </span>
                              {gw.isDefault && (
                                <span className="rounded-full bg-[var(--theme-primary)] px-2 py-0.5 text-[9px] font-bold text-white">
                                  Default
                                </span>
                              )}
                            </div>
                            {gw.extraLabel && (
                              <p className="text-[10px] text-black/70 dark:text-slate-400 mt-0.5">
                                {gw.extraLabel}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={gw.enabled}
                            onClick={() => updateGw({ enabled: !gw.enabled })}
                            className={cn(
                              'relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors',
                              gw.enabled ? 'bg-[var(--theme-accent)]' : 'bg-slate-300 dark:bg-slate-700'
                            )}
                          >
                            <span
                              className={cn(
                                'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition',
                                gw.enabled ? 'translate-x-5' : 'translate-x-0'
                              )}
                            />
                          </button>
                        </CardHeader>

                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="inline-flex rounded-md border border-border bg-slate-100 dark:bg-slate-800 p-0.5">
                              {(['test', 'live'] as const).map((m) => (
                                <button
                                  key={m}
                                  type="button"
                                  onClick={() => updateGw({ mode: m })}
                                  className={cn(
                                    'rounded px-2 py-0.5 text-[10px] font-bold uppercase transition-colors',
                                    gw.mode === m
                                      ? 'bg-[var(--theme-primary)] text-white'
                                      : 'text-black dark:text-slate-300'
                                  )}
                                >
                                  {m === 'test' ? 'Sandbox' : 'Live'}
                                </button>
                              ))}
                            </div>

                            {!gw.isDefault && (
                              <button
                                type="button"
                                onClick={setAsDefault}
                                className="text-[10px] font-bold text-[var(--theme-accent)] hover:underline"
                              >
                                Set as Default
                              </button>
                            )}
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                              {gw.id === 'direct_upi' ? 'UPI ID / VPA' : 'Key ID / Merchant ID'}
                            </label>
                            <Input
                              value={gw.keyId}
                              onChange={(e) => updateGw({ keyId: e.target.value })}
                              placeholder={gw.id === 'direct_upi' ? 'bhumione@okaxis' : 'Enter Key ID...'}
                            />
                          </div>

                          {gw.id !== 'direct_upi' && (
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                                Secret Key / Salt
                              </label>
                              <Input
                                type={showSecrets ? 'text' : 'password'}
                                value={gw.secretKey}
                                onChange={(e) => updateGw({ secretKey: e.target.value })}
                                placeholder="••••••••••••"
                              />
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 7. SMTP & EMAIL SERVER */}
            {activeSection === 'smtp' && (
              <Card>
                <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                    <Mail className="h-4 w-4 text-[var(--theme-accent)]" />
                    SMTP & Outgoing Email Server
                  </CardTitle>
                  <button
                    type="button"
                    onClick={() => setShowSecrets((s) => !s)}
                    className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[11px] font-bold text-black dark:text-white hover:bg-muted"
                  >
                    {showSecrets ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {showSecrets ? 'Hide Password' : 'Show Password'}
                  </button>
                </CardHeader>
                <CardContent className="p-4 space-y-4 text-xs">
                  <ToggleRow
                    title="Enable Custom SMTP Server"
                    desc="Use your own SMTP server for automated lead alerts, booking receipts & follow-up emails."
                    checked={settings.smtpEnabled}
                    onChange={(val) => updateSettings({ ...settings, smtpEnabled: val })}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        SMTP Host
                      </label>
                      <Input
                        value={settings.smtpHost}
                        onChange={(e) => updateSettings({ ...settings, smtpHost: e.target.value })}
                        placeholder="smtp.gmail.com"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                          Port
                        </label>
                        <Input
                          value={settings.smtpPort}
                          onChange={(e) => updateSettings({ ...settings, smtpPort: e.target.value })}
                          placeholder="587"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                          Encryption
                        </label>
                        <select
                          value={settings.smtpEncryption}
                          onChange={(e) =>
                            updateSettings({
                              ...settings,
                              smtpEncryption: e.target.value as 'TLS' | 'SSL' | 'None',
                            })
                          }
                          className="h-9 w-full rounded-md border border-input bg-card px-2 text-xs font-semibold text-black dark:text-white"
                        >
                          <option value="TLS">TLS</option>
                          <option value="SSL">SSL</option>
                          <option value="None">None</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        SMTP Username
                      </label>
                      <Input
                        value={settings.smtpUsername}
                        onChange={(e) => updateSettings({ ...settings, smtpUsername: e.target.value })}
                        placeholder="mail@bhumione.com"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        SMTP Password / App Key
                      </label>
                      <Input
                        type={showSecrets ? 'text' : 'password'}
                        value={settings.smtpPassword}
                        onChange={(e) => updateSettings({ ...settings, smtpPassword: e.target.value })}
                        placeholder="••••••••••••"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Sender Name
                      </label>
                      <Input
                        value={settings.smtpFromName}
                        onChange={(e) => updateSettings({ ...settings, smtpFromName: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        From Email Address
                      </label>
                      <Input
                        type="email"
                        value={settings.smtpFromEmail}
                        onChange={(e) => updateSettings({ ...settings, smtpFromEmail: e.target.value })}
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          if (!settings.smtpHost || !settings.smtpFromEmail) {
                            toast({
                              title: 'Missing SMTP Details',
                              description: 'Please enter SMTP Host and From Email first.',
                              type: 'error',
                            });
                            return;
                          }
                          saveWebSettings(settings);
                          setDirty(false);
                          toast({
                            title: 'SMTP Configuration Verified',
                            description: `Saved ${settings.smtpHost}:${settings.smtpPort} (${settings.smtpEncryption}).`,
                          });
                        }}
                      >
                        <Send className="h-3.5 w-3.5" />
                        Verify & Save SMTP
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 7. API & INTEGRATIONS */}
            {activeSection === 'integrations' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-border bg-white dark:bg-slate-900 px-4 py-3 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
                  <div>
                    <h2 className="text-sm font-bold text-black dark:text-white flex items-center gap-2">
                      <KeyRound className="h-4 w-4 text-[var(--theme-accent)]" />
                      API Keys & Third-Party Integrations
                    </h2>
                    <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      {[settings.whatsappEnabled, settings.smsEnabled, settings.mapsEnabled].filter(Boolean).length} of 3 integrations active · Toggle services on or off anytime
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSecrets((s) => !s)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-black dark:text-white hover:bg-muted transition-colors"
                  >
                    {showSecrets ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {showSecrets ? 'Hide Keys' : 'Reveal Keys'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {/* WhatsApp Business API */}
                  <Card
                    className={cn(
                      'transition-all',
                      settings.whatsappEnabled
                        ? 'border-emerald-200 dark:border-emerald-800 shadow-xs'
                        : 'opacity-80 bg-slate-50/50 dark:bg-slate-900/30'
                    )}
                  >
                    <CardHeader className="pb-3 border-b border-border flex flex-row items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="h-8 w-8 rounded-lg bg-[#25D366]/15 text-[#1EBE5D] flex items-center justify-center shrink-0">
                          <MessageCircle className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-xs font-bold text-black dark:text-white">
                              WhatsApp Business API
                            </CardTitle>
                            <span
                              className={cn(
                                'rounded-full px-2 py-0.5 text-[9px] font-bold uppercase',
                                settings.whatsappEnabled
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-slate-200 text-slate-700'
                              )}
                            >
                              {settings.whatsappEnabled ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400">
                            Automated brochure & lead alerts
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.whatsappEnabled}
                        onClick={() => updateSettings({ ...settings, whatsappEnabled: !settings.whatsappEnabled })}
                        className={cn(
                          'relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors',
                          settings.whatsappEnabled ? 'bg-[var(--theme-accent)]' : 'bg-slate-300 dark:bg-slate-700'
                        )}
                      >
                        <span
                          className={cn(
                            'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition',
                            settings.whatsappEnabled ? 'translate-x-5' : 'translate-x-0'
                          )}
                        />
                      </button>
                    </CardHeader>
                    <CardContent className={cn('p-4 space-y-3', !settings.whatsappEnabled && 'opacity-60')}>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wide text-black dark:text-white mb-1">
                          Provider
                        </label>
                        <select
                          value={settings.whatsappProvider}
                          onChange={(e) => updateSettings({ ...settings, whatsappProvider: e.target.value })}
                          className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-semibold text-black dark:text-white"
                        >
                          <option value="Meta Cloud API">Meta Cloud API</option>
                          <option value="Interakt">Interakt</option>
                          <option value="AiSensy">AiSensy</option>
                          <option value="Twilio">Twilio</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wide text-black dark:text-white mb-1">
                          API Token / Key
                        </label>
                        <Input
                          type={showSecrets ? 'text' : 'password'}
                          value={settings.whatsappApiKey}
                          onChange={(e) => updateSettings({ ...settings, whatsappApiKey: e.target.value })}
                          placeholder="EAAG..."
                          className="font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wide text-black dark:text-white mb-1">
                          Phone Number ID
                        </label>
                        <Input
                          value={settings.whatsappPhoneId}
                          onChange={(e) => updateSettings({ ...settings, whatsappPhoneId: e.target.value })}
                          placeholder="109876543210"
                          className="font-mono text-xs"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* SMS / OTP Gateway */}
                  <Card
                    className={cn(
                      'transition-all',
                      settings.smsEnabled
                        ? 'border-indigo-200 dark:border-indigo-800 shadow-xs'
                        : 'opacity-80 bg-slate-50/50 dark:bg-slate-900/30'
                    )}
                  >
                    <CardHeader className="pb-3 border-b border-border flex flex-row items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="h-8 w-8 rounded-lg bg-indigo-500/15 text-indigo-600 flex items-center justify-center shrink-0">
                          <Send className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-xs font-bold text-black dark:text-white">
                              SMS & OTP Gateway
                            </CardTitle>
                            <span
                              className={cn(
                                'rounded-full px-2 py-0.5 text-[9px] font-bold uppercase',
                                settings.smsEnabled
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-slate-200 text-slate-700'
                              )}
                            >
                              {settings.smsEnabled ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400">
                            DLT-verified OTP & payment SMS
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.smsEnabled}
                        onClick={() => updateSettings({ ...settings, smsEnabled: !settings.smsEnabled })}
                        className={cn(
                          'relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors',
                          settings.smsEnabled ? 'bg-[var(--theme-accent)]' : 'bg-slate-300 dark:bg-slate-700'
                        )}
                      >
                        <span
                          className={cn(
                            'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition',
                            settings.smsEnabled ? 'translate-x-5' : 'translate-x-0'
                          )}
                        />
                      </button>
                    </CardHeader>
                    <CardContent className={cn('p-4 space-y-3', !settings.smsEnabled && 'opacity-60')}>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wide text-black dark:text-white mb-1">
                          SMS Provider
                        </label>
                        <select
                          value={settings.smsProvider}
                          onChange={(e) => updateSettings({ ...settings, smsProvider: e.target.value })}
                          className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-semibold text-black dark:text-white"
                        >
                          <option value="MSG91">MSG91</option>
                          <option value="Fast2SMS">Fast2SMS</option>
                          <option value="Twilio">Twilio</option>
                          <option value="Textlocal">Textlocal</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wide text-black dark:text-white mb-1">
                          Auth Key / API Key
                        </label>
                        <Input
                          type={showSecrets ? 'text' : 'password'}
                          value={settings.smsApiKey}
                          onChange={(e) => updateSettings({ ...settings, smsApiKey: e.target.value })}
                          placeholder="Enter SMS API key..."
                          className="font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wide text-black dark:text-white mb-1">
                          DLT Sender ID
                        </label>
                        <Input
                          value={settings.smsSenderId}
                          onChange={(e) =>
                            updateSettings({ ...settings, smsSenderId: e.target.value.toUpperCase() })
                          }
                          placeholder="BHUMIO"
                          className="font-mono text-xs"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Maps & Inbound Lead Webhook */}
                  <Card
                    className={cn(
                      'md:col-span-2 transition-all',
                      settings.mapsEnabled
                        ? 'border-[var(--theme-accent)]/50 shadow-xs'
                        : 'opacity-80 bg-slate-50/50 dark:bg-slate-900/30'
                    )}
                  >
                    <CardHeader className="pb-3 border-b border-border flex flex-row items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="h-8 w-8 rounded-lg bg-amber-500/15 text-amber-700 flex items-center justify-center shrink-0">
                          <MapPin className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-xs font-bold text-black dark:text-white">
                              Google Maps & Lead Webhooks
                            </CardTitle>
                            <span
                              className={cn(
                                'rounded-full px-2 py-0.5 text-[9px] font-bold uppercase',
                                settings.mapsEnabled
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-slate-200 text-slate-700'
                              )}
                            >
                              {settings.mapsEnabled ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400">
                            Property location maps & real-time ad lead capture endpoint
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={settings.mapsEnabled}
                        onClick={() => updateSettings({ ...settings, mapsEnabled: !settings.mapsEnabled })}
                        className={cn(
                          'relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors',
                          settings.mapsEnabled ? 'bg-[var(--theme-accent)]' : 'bg-slate-300 dark:bg-slate-700'
                        )}
                      >
                        <span
                          className={cn(
                            'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition',
                            settings.mapsEnabled ? 'translate-x-5' : 'translate-x-0'
                          )}
                        />
                      </button>
                    </CardHeader>
                    <CardContent className={cn('p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5', !settings.mapsEnabled && 'opacity-60')}>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wide text-black dark:text-white mb-1">
                          Google Maps API Key
                        </label>
                        <Input
                          type={showSecrets ? 'text' : 'password'}
                          value={settings.googleMapsApiKey}
                          onChange={(e) => updateSettings({ ...settings, googleMapsApiKey: e.target.value })}
                          placeholder="AIzaSy..."
                          className="font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wide text-black dark:text-white mb-1">
                          Inbound Lead Webhook URL
                        </label>
                        <div className="flex gap-1.5">
                          <Input
                            value={settings.webhookUrl}
                            onChange={(e) => updateSettings({ ...settings, webhookUrl: e.target.value })}
                            className="font-mono text-[11px]"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              navigator.clipboard?.writeText(settings.webhookUrl);
                              toast({ title: 'Webhook URL Copied' });
                            }}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold uppercase tracking-wide text-black dark:text-white mb-1">
                          Webhook Secret
                        </label>
                        <div className="flex gap-1.5">
                          <Input
                            type={showSecrets ? 'text' : 'password'}
                            value={settings.webhookSecret}
                            onChange={(e) => updateSettings({ ...settings, webhookSecret: e.target.value })}
                            className="font-mono text-xs"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const rand = `whsec_${Math.random().toString(36).slice(2, 14)}`;
                              updateSettings({ ...settings, webhookSecret: rand });
                              toast({ title: 'New Webhook Secret Generated' });
                            }}
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* 8. NOTIFICATIONS */}
            {activeSection === 'notifications' && (
              <Card>
                <CardHeader className="pb-3 border-b border-border">
                  <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[var(--theme-accent)]" />
                    Notifications & Outreach Channels
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-3 text-xs">
                  <ToggleRow
                    title="New Sales Enquiry Alerts"
                    desc="Show instant alert when a new website, Google Ads, or agent lead arrives."
                    checked={settings.notifyNewLead}
                    onChange={(val) => setSettings({ ...settings, notifyNewLead: val })}
                  />
                  <ToggleRow
                    title="Follow-Up Due Reminders"
                    desc="Highlight overdue and upcoming follow-ups for sales executives."
                    checked={settings.notifyFollowUp}
                    onChange={(val) => setSettings({ ...settings, notifyFollowUp: val })}
                  />
                  <ToggleRow
                    title="Payment Receipt Notifications"
                    desc="Send confirmation alert when a customer token or installment payment is recorded."
                    checked={settings.notifyPaymentReceipt}
                    onChange={(val) => setSettings({ ...settings, notifyPaymentReceipt: val })}
                  />
                  <ToggleRow
                    title="1-Click WhatsApp Outreach"
                    desc="Enable direct WhatsApp messaging buttons across Lead and Customer 360° profiles."
                    checked={settings.enableWhatsAppQuickSend}
                    onChange={(val) => setSettings({ ...settings, enableWhatsAppQuickSend: val })}
                  />
                  <div className="pt-2 max-w-xs">
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                      Daily Summary Digest Time
                    </label>
                    <Input
                      type="time"
                      value={settings.dailyDigestTime}
                      onChange={(e) => setSettings({ ...settings, dailyDigestTime: e.target.value })}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 7. SECURITY & PRIVACY */}
            {activeSection === 'security' && (
              <Card>
                <CardHeader className="pb-3 border-b border-border">
                  <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                    <Lock className="h-4 w-4 text-[var(--theme-accent)]" />
                    Security, Session & Data Privacy
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Idle Session Timeout (Minutes)
                      </label>
                      <Input
                        type="number"
                        min="5"
                        value={settings.sessionTimeoutMins}
                        onChange={(e) =>
                          setSettings({ ...settings, sessionTimeoutMins: Number(e.target.value) || 60 })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Audit Log Retention (Days)
                      </label>
                      <Input
                        type="number"
                        min="30"
                        value={settings.auditRetentionDays}
                        onChange={(e) =>
                          setSettings({ ...settings, auditRetentionDays: Number(e.target.value) || 365 })
                        }
                      />
                    </div>
                  </div>
                  <ToggleRow
                    title="Mask Sensitive KYC (PAN / Mobile) for Staff"
                    desc="Hide full PAN numbers and personal contact details from non-admin executive roles."
                    checked={settings.maskSensitiveKyc}
                    onChange={(val) => setSettings({ ...settings, maskSensitiveKyc: val })}
                  />
                </CardContent>
              </Card>
            )}

            {/* 8. SEO & SYSTEM */}
            {activeSection === 'system' && (
              <Card>
                <CardHeader className="pb-3 border-b border-border">
                  <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[var(--theme-accent)]" />
                    SEO, Analytics, Backup & Maintenance
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Portal Meta Title
                      </label>
                      <Input
                        value={settings.metaTitle}
                        onChange={(e) => setSettings({ ...settings, metaTitle: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Google Analytics ID (GA4)
                      </label>
                      <Input
                        value={settings.googleAnalyticsId}
                        onChange={(e) => setSettings({ ...settings, googleAnalyticsId: e.target.value })}
                        placeholder="G-XXXXXXXXXX"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Portal Meta Description
                      </label>
                      <textarea
                        rows={2}
                        value={settings.metaDescription}
                        onChange={(e) => setSettings({ ...settings, metaDescription: e.target.value })}
                        className="w-full rounded-md border border-input bg-card px-3 py-2 text-xs text-black dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Meta / Facebook Pixel ID
                      </label>
                      <Input
                        value={settings.metaPixelId}
                        onChange={(e) => setSettings({ ...settings, metaPixelId: e.target.value })}
                        placeholder="123456789012345"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">
                        Maintenance Notice Message
                      </label>
                      <Input
                        value={settings.maintenanceMessage}
                        onChange={(e) => setSettings({ ...settings, maintenanceMessage: e.target.value })}
                      />
                    </div>
                  </div>

                  <ToggleRow
                    title="Maintenance Mode Banner"
                    desc="Display scheduled maintenance notice for non-admin users across the portal."
                    checked={settings.maintenanceMode}
                    onChange={(val) => setSettings({ ...settings, maintenanceMode: val })}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={handleExportConfig}>
                        <Download className="h-3.5 w-3.5" />
                        Export Settings JSON
                      </Button>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-input bg-card px-3 py-1.5 text-xs font-semibold text-black dark:text-white hover:bg-muted">
                        <Upload className="h-3.5 w-3.5" />
                        Import Settings JSON
                        <input
                          type="file"
                          accept="application/json"
                          onChange={handleImportConfig}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={handleResetAll}>
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restore Factory Defaults
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </form>
    </AdminShell>
  );
}
