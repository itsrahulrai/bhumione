'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Layers,
  Tag,
  Share2,
  Sparkles,
  Grid3X3,
  Plus,
  Trash2,
  RotateCcw,
  Save,
  Home,
  Compass,
  ReceiptIndianRupee,
  Landmark,
  Wallet,
  MapPin,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import {
  DEFAULT_AMENITIES,
  DEFAULT_BANK_PARTNERS,
  DEFAULT_CHARGE_HEADS,
  DEFAULT_LEAD_SOURCES,
  DEFAULT_LEAD_STATUSES,
  DEFAULT_PAYMENT_MODES,
  DEFAULT_UNIT_FACINGS,
  DEFAULT_UNIT_TYPES,
  DEFAULT_WEB_SETTINGS,
  loadWebSettings,
  saveWebSettings,
  type AmenityMasterItem,
  type BankPartnerMasterItem,
  type ChargeHeadMasterItem,
  type LeadSourceConfig,
  type LeadStatusConfig,
  type PaymentModeMasterItem,
  type UnitFacingMasterItem,
  type UnitTypeMasterItem,
  type WebSettings,
} from '@/lib/theme';
import { cn } from '@/lib/utils';

type MasterTab =
  | 'lead-status'
  | 'lead-source'
  | 'amenities'
  | 'unit-types'
  | 'facing'
  | 'charges'
  | 'banks'
  | 'payment-modes'
  | 'states-cities';

function SwitchToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors',
        checked ? 'bg-[var(--theme-accent)]' : 'bg-slate-300 dark:bg-slate-700'
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition',
          checked ? 'translate-x-4' : 'translate-x-0'
        )}
      />
    </button>
  );
}

function MastersContent() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const [settings, setSettings] = useState<WebSettings>(DEFAULT_WEB_SETTINGS);
  const [activeTab, setActiveTab] = useState<MasterTab>('lead-status');

  // New item inputs
  const [newStatusName, setNewStatusName] = useState('');
  const [newStatusColor, setNewStatusColor] = useState('#2563EB');
  const [newStatusStage, setNewStatusStage] = useState<'open' | 'won' | 'lost'>('open');

  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceChannel, setNewSourceChannel] = useState<'Digital' | 'Portal' | 'Offline' | 'Referral'>('Digital');

  const [newAmenityName, setNewAmenityName] = useState('');
  const [newAmenityCat, setNewAmenityCat] = useState<
    'Clubhouse' | 'Security' | 'Green & Wellness' | 'Utilities' | 'Sports'
  >('Clubhouse');

  const [newUnitType, setNewUnitType] = useState('');
  const [newUnitTypeCat, setNewUnitTypeCat] = useState<'Residential' | 'Commercial' | 'Land / Plot'>('Residential');

  const [newFacing, setNewFacing] = useState('');
  const [newFacingNote, setNewFacingNote] = useState('');

  const [newChargeName, setNewChargeName] = useState('');
  const [newChargeAmt, setNewChargeAmt] = useState('0');
  const [newChargeTax, setNewChargeTax] = useState<'property' | 'ancillary' | 'exempt'>('property');

  const [newBankName, setNewBankName] = useState('');
  const [newBankApf, setNewBankApf] = useState('');
  const [newBankRoi, setNewBankRoi] = useState('8.50% – 9.00%');

  const [newPayMode, setNewPayMode] = useState('');
  const [newPayRef, setNewPayRef] = useState(true);

  const [dbStates, setDbStates] = useState<Array<{ id: number; name: string }>>([]);
  const [dbCities, setDbCities] = useState<Array<{ id: number; city: string; stateId: number }>>([]);
  const [selectedStateId, setSelectedStateId] = useState<string>('');
  const [newStateName, setNewStateName] = useState('');
  const [newCityName, setNewCityName] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [geoBusy, setGeoBusy] = useState(false);

  async function loadGeoMasters() {
    try {
      const res = await apiFetch<{
        states: Array<{ id: number; name: string }>;
        cities: Array<{ id: number; city: string; stateId: number }>;
      }>('/settings/masters');
      setDbStates(res.states || []);
      setDbCities(res.cities || []);
      if (!selectedStateId && res.states?.length > 0) {
        setSelectedStateId(String(res.states[0].id));
      }
    } catch {
      // Ignore silent load errors
    }
  }

  useEffect(() => {
    setSettings(loadWebSettings());
    loadGeoMasters();
  }, []);

  useEffect(() => {
    const tab = searchParams.get('tab') as MasterTab | null;
    if (
      tab &&
      [
        'lead-status',
        'lead-source',
        'amenities',
        'unit-types',
        'facing',
        'charges',
        'banks',
        'payment-modes',
        'states-cities',
      ].includes(tab)
    ) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  function commit(next: WebSettings, msg?: string) {
    setSettings(next);
    saveWebSettings(next);
    if (msg) toast({ title: 'Master Updated', description: msg });
  }

  function showDuplicateError(label: string, masterTitle: string) {
    toast({
      title: 'Duplicate Not Allowed',
      description: `"${label}" already exists in ${masterTitle}.`,
      type: 'error',
    });
  }

  const leadStatuses = settings.leadStatuses || DEFAULT_LEAD_STATUSES;
  const leadSources = settings.leadSources || DEFAULT_LEAD_SOURCES;
  const amenities = settings.amenitiesMaster || DEFAULT_AMENITIES;
  const unitTypes = settings.unitTypesMaster || DEFAULT_UNIT_TYPES;
  const unitFacings = settings.unitFacingsMaster || DEFAULT_UNIT_FACINGS;
  const chargeHeads = settings.chargeHeadsMaster || DEFAULT_CHARGE_HEADS;
  const bankPartners = settings.bankPartnersMaster || DEFAULT_BANK_PARTNERS;
  const paymentModes = settings.paymentModesMaster || DEFAULT_PAYMENT_MODES;

  return (
    <AdminShell>
      <div className="space-y-5">
        {/* Header */}
        <div className="rounded-xl border border-border bg-card px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-[var(--theme-primary)] text-[var(--theme-accent)] flex items-center justify-center shrink-0">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-black dark:text-white">
                CRM &amp; Real Estate Masters
              </h1>
              <p className="text-xs font-medium text-black/75 dark:text-slate-300">
                Centralized, duplicate-free masters reused across Leads, Units, Quotations, Bookings &amp; Payments
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/dashboard/status-master"
              className="inline-flex items-center gap-1.5 h-9 rounded-md border border-border bg-white dark:bg-slate-900 px-3 text-xs font-bold text-black dark:text-white hover:bg-slate-50"
            >
              <Grid3X3 className="h-3.5 w-3.5 text-[var(--theme-accent)]" />
              Flat Status →
            </Link>
            <Button type="button" size="sm" onClick={() => commit(settings, 'All Master changes saved.')}>
              <Save className="h-3.5 w-3.5" />
              Save Masters
            </Button>
          </div>
        </div>

        {/* Left Vertical Sidebar + Right Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <aside className="lg:col-span-3 rounded-xl border border-border bg-card p-2 space-y-1 shadow-2xs lg:sticky lg:top-4">
            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Master Categories
            </div>
            {(
              [
                { id: 'lead-status', label: 'Lead Status', count: leadStatuses.length, icon: Tag },
                { id: 'lead-source', label: 'Lead Source', count: leadSources.length, icon: Share2 },
                { id: 'amenities', label: 'Amenities', count: amenities.length, icon: Sparkles },
                { id: 'unit-types', label: 'Unit Types', count: unitTypes.length, icon: Home },
                { id: 'facing', label: 'Facing', count: unitFacings.length, icon: Compass },
                { id: 'charges', label: 'Cost Sheet Charges', count: chargeHeads.length, icon: ReceiptIndianRupee },
                { id: 'banks', label: 'Banks & APF', count: bankPartners.length, icon: Landmark },
                { id: 'payment-modes', label: 'Payment Modes', count: paymentModes.length, icon: Wallet },
                { id: 'states-cities', label: 'States & Cities', count: dbStates.length, icon: MapPin },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors text-left',
                    active
                      ? 'bg-[#142746] text-white shadow-2xs'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-amber-300' : 'text-slate-400')} />
                    <span className="truncate">{tab.label}</span>
                  </span>
                  <span
                    className={cn(
                      'rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums shrink-0',
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </aside>

          <div className="lg:col-span-9 min-w-0 space-y-5">

        {/* 1. LEAD STATUS */}
        {activeTab === 'lead-status' && (
          <Card>
            <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-sm font-extrabold">Lead Status Master</CardTitle>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => commit({ ...settings, leadStatuses: DEFAULT_LEAD_STATUSES }, 'Lead Statuses reset.')}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = newStatusName.trim();
                  if (!clean) return;
                  if (leadStatuses.some((s) => s.name.trim().toLowerCase() === clean.toLowerCase())) {
                    return showDuplicateError(clean, 'Lead Status Master');
                  }
                  const item: LeadStatusConfig = {
                    id: `${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
                    name: clean,
                    color: newStatusColor,
                    stage: newStatusStage,
                    enabled: true,
                  };
                  commit({ ...settings, leadStatuses: [...leadStatuses, item] }, `Added "${clean}".`);
                  setNewStatusName('');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-xl border border-border bg-slate-50/70 dark:bg-slate-900/40 p-3"
              >
                <div className="sm:col-span-5">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Status Name</label>
                  <Input value={newStatusName} onChange={(e) => setNewStatusName(e.target.value)} placeholder="e.g. Hot Follow-up" className="h-9 text-xs" />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Stage</label>
                  <select value={newStatusStage} onChange={(e) => setNewStatusStage(e.target.value as 'open' | 'won' | 'lost')} className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-semibold">
                    <option value="open">Open / Active</option>
                    <option value="won">Won / Booked</option>
                    <option value="lost">Lost / Closed</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Color</label>
                  <div className="flex items-center gap-1.5 rounded-md border border-input bg-card px-2 h-9">
                    <input type="color" value={newStatusColor} onChange={(e) => setNewStatusColor(e.target.value)} className="h-5 w-5 rounded cursor-pointer border-0 p-0" />
                    <span className="text-[10.5px] font-mono font-bold uppercase">{newStatusColor}</span>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" size="sm" className="w-full h-9"><Plus className="h-3.5 w-3.5" /> Add</Button>
                </div>
              </form>
              <div className="space-y-2">
                {leadStatuses.map((st, idx) => (
                  <div key={st.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl border border-border bg-white dark:bg-slate-900/50 p-3">
                    <div className="sm:col-span-4 flex items-center gap-2.5">
                      <input type="color" value={st.color} onChange={(e) => { const n = [...leadStatuses]; n[idx] = { ...st, color: e.target.value }; commit({ ...settings, leadStatuses: n }); }} className="h-7 w-7 rounded-md cursor-pointer border border-black/10 p-0 shrink-0" />
                      <Input className="h-8 text-xs font-bold" value={st.name} onChange={(e) => { const n = [...leadStatuses]; n[idx] = { ...st, name: e.target.value }; commit({ ...settings, leadStatuses: n }); }} />
                    </div>
                    <div className="sm:col-span-3">
                      <select value={st.stage} onChange={(e) => { const n = [...leadStatuses]; n[idx] = { ...st, stage: e.target.value as 'open' | 'won' | 'lost' }; commit({ ...settings, leadStatuses: n }); }} className="h-8 w-full rounded-md border border-input bg-card px-2 text-xs font-semibold">
                        <option value="open">Open / Active</option>
                        <option value="won">Won / Booked</option>
                        <option value="lost">Lost / Closed</option>
                      </select>
                    </div>
                    <div className="sm:col-span-3">
                      <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-white" style={{ backgroundColor: st.color }}>{st.name}</span>
                    </div>
                    <div className="sm:col-span-2 flex items-center justify-end gap-2">
                      <SwitchToggle checked={st.enabled} onChange={() => { const n = [...leadStatuses]; n[idx] = { ...st, enabled: !st.enabled }; commit({ ...settings, leadStatuses: n }); }} />
                      <Button type="button" size="icon" variant="destructive" className="h-7 w-7" onClick={() => commit({ ...settings, leadStatuses: leadStatuses.filter((x) => x.id !== st.id) }, `Removed "${st.name}".`)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 2. LEAD SOURCE */}
        {activeTab === 'lead-source' && (
          <Card>
            <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-sm font-extrabold">Lead Source Master</CardTitle>
              <Button type="button" size="sm" variant="outline" onClick={() => commit({ ...settings, leadSources: DEFAULT_LEAD_SOURCES }, 'Lead Sources reset.')}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = newSourceName.trim();
                  if (!clean) return;
                  if (leadSources.some((s) => s.name.trim().toLowerCase() === clean.toLowerCase())) {
                    return showDuplicateError(clean, 'Lead Source Master');
                  }
                  const item: LeadSourceConfig = { id: `${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`, name: clean, channel: newSourceChannel, enabled: true };
                  commit({ ...settings, leadSources: [...leadSources, item] }, `Added "${clean}".`);
                  setNewSourceName('');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-xl border border-border bg-slate-50/70 dark:bg-slate-900/40 p-3"
              >
                <div className="sm:col-span-6">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Source Name</label>
                  <Input value={newSourceName} onChange={(e) => setNewSourceName(e.target.value)} placeholder="e.g. Housing.com / Newspaper Ad" className="h-9 text-xs" />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Channel</label>
                  <select value={newSourceChannel} onChange={(e) => setNewSourceChannel(e.target.value as 'Digital' | 'Portal' | 'Offline' | 'Referral')} className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-semibold">
                    <option value="Digital">Digital Marketing</option>
                    <option value="Portal">Property Portal</option>
                    <option value="Offline">Offline / Walk-in</option>
                    <option value="Referral">Channel Partner / Referral</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" size="sm" className="w-full h-9"><Plus className="h-3.5 w-3.5" /> Add</Button>
                </div>
              </form>
              <div className="space-y-2">
                {leadSources.map((src, idx) => (
                  <div key={src.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl border border-border bg-white dark:bg-slate-900/50 p-3">
                    <div className="sm:col-span-6"><Input className="h-8 text-xs font-bold" value={src.name} onChange={(e) => { const n = [...leadSources]; n[idx] = { ...src, name: e.target.value }; commit({ ...settings, leadSources: n }); }} /></div>
                    <div className="sm:col-span-4">
                      <select value={src.channel} onChange={(e) => { const n = [...leadSources]; n[idx] = { ...src, channel: e.target.value as 'Digital' | 'Portal' | 'Offline' | 'Referral' }; commit({ ...settings, leadSources: n }); }} className="h-8 w-full rounded-md border border-input bg-card px-2 text-xs font-semibold">
                        <option value="Digital">Digital Marketing</option>
                        <option value="Portal">Property Portal</option>
                        <option value="Offline">Offline / Walk-in</option>
                        <option value="Referral">Channel Partner / Referral</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 flex items-center justify-end gap-2">
                      <SwitchToggle checked={src.enabled} onChange={() => { const n = [...leadSources]; n[idx] = { ...src, enabled: !src.enabled }; commit({ ...settings, leadSources: n }); }} />
                      <Button type="button" size="icon" variant="destructive" className="h-7 w-7" onClick={() => commit({ ...settings, leadSources: leadSources.filter((x) => x.id !== src.id) }, `Removed "${src.name}".`)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 3. AMENITIES */}
        {activeTab === 'amenities' && (
          <Card>
            <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-sm font-extrabold">Project Amenities Master</CardTitle>
              <Button type="button" size="sm" variant="outline" onClick={() => commit({ ...settings, amenitiesMaster: DEFAULT_AMENITIES }, 'Amenities reset.')}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = newAmenityName.trim();
                  if (!clean) return;
                  if (amenities.some((a) => a.name.trim().toLowerCase() === clean.toLowerCase())) {
                    return showDuplicateError(clean, 'Amenities Master');
                  }
                  const item: AmenityMasterItem = { id: `${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`, name: clean, category: newAmenityCat, enabled: true };
                  commit({ ...settings, amenitiesMaster: [...amenities, item] }, `Added "${clean}".`);
                  setNewAmenityName('');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-xl border border-border bg-slate-50/70 dark:bg-slate-900/40 p-3"
              >
                <div className="sm:col-span-6">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Amenity Name</label>
                  <Input value={newAmenityName} onChange={(e) => setNewAmenityName(e.target.value)} placeholder="e.g. Rooftop Infinity Pool" className="h-9 text-xs" />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Category</label>
                  <select value={newAmenityCat} onChange={(e) => setNewAmenityCat(e.target.value as 'Clubhouse' | 'Security' | 'Green & Wellness' | 'Utilities' | 'Sports')} className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-semibold">
                    <option value="Clubhouse">Clubhouse</option>
                    <option value="Security">Security</option>
                    <option value="Green & Wellness">Green &amp; Wellness</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Sports">Sports</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" size="sm" className="w-full h-9"><Plus className="h-3.5 w-3.5" /> Add</Button>
                </div>
              </form>
              <div className="space-y-2">
                {amenities.map((am, idx) => (
                  <div key={am.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl border border-border bg-white dark:bg-slate-900/50 p-3">
                    <div className="sm:col-span-6"><Input className="h-8 text-xs font-bold" value={am.name} onChange={(e) => { const n = [...amenities]; n[idx] = { ...am, name: e.target.value }; commit({ ...settings, amenitiesMaster: n }); }} /></div>
                    <div className="sm:col-span-4">
                      <select value={am.category} onChange={(e) => { const n = [...amenities]; n[idx] = { ...am, category: e.target.value as 'Clubhouse' | 'Security' | 'Green & Wellness' | 'Utilities' | 'Sports' }; commit({ ...settings, amenitiesMaster: n }); }} className="h-8 w-full rounded-md border border-input bg-card px-2 text-xs font-semibold">
                        <option value="Clubhouse">Clubhouse</option>
                        <option value="Security">Security</option>
                        <option value="Green & Wellness">Green &amp; Wellness</option>
                        <option value="Utilities">Utilities</option>
                        <option value="Sports">Sports</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 flex items-center justify-end gap-2">
                      <SwitchToggle checked={am.enabled} onChange={() => { const n = [...amenities]; n[idx] = { ...am, enabled: !am.enabled }; commit({ ...settings, amenitiesMaster: n }); }} />
                      <Button type="button" size="icon" variant="destructive" className="h-7 w-7" onClick={() => commit({ ...settings, amenitiesMaster: amenities.filter((x) => x.id !== am.id) }, `Removed "${am.name}".`)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 4. UNIT TYPES */}
        {activeTab === 'unit-types' && (
          <Card>
            <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-sm font-extrabold">Unit Types / Configuration Master (1BHK, 2BHK, Shop, Plot)</CardTitle>
              <Button type="button" size="sm" variant="outline" onClick={() => commit({ ...settings, unitTypesMaster: DEFAULT_UNIT_TYPES }, 'Unit Types reset.')}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = newUnitType.trim();
                  if (!clean) return;
                  if (unitTypes.some((u) => u.name.trim().toLowerCase() === clean.toLowerCase())) {
                    return showDuplicateError(clean, 'Unit Types Master');
                  }
                  const item: UnitTypeMasterItem = { id: `${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`, name: clean, category: newUnitTypeCat, enabled: true };
                  commit({ ...settings, unitTypesMaster: [...unitTypes, item] }, `Added "${clean}".`);
                  setNewUnitType('');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-xl border border-border bg-slate-50/70 dark:bg-slate-900/40 p-3"
              >
                <div className="sm:col-span-6">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Unit Type / Config</label>
                  <Input value={newUnitType} onChange={(e) => setNewUnitType(e.target.value)} placeholder="e.g. 3 BHK + Study / Villa" className="h-9 text-xs" />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Property Segment</label>
                  <select value={newUnitTypeCat} onChange={(e) => setNewUnitTypeCat(e.target.value as 'Residential' | 'Commercial' | 'Land / Plot')} className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-semibold">
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Land / Plot">Land / Plot</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" size="sm" className="w-full h-9"><Plus className="h-3.5 w-3.5" /> Add</Button>
                </div>
              </form>
              <div className="space-y-2">
                {unitTypes.map((ut, idx) => (
                  <div key={ut.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl border border-border bg-white dark:bg-slate-900/50 p-3">
                    <div className="sm:col-span-6"><Input className="h-8 text-xs font-bold" value={ut.name} onChange={(e) => { const n = [...unitTypes]; n[idx] = { ...ut, name: e.target.value }; commit({ ...settings, unitTypesMaster: n }); }} /></div>
                    <div className="sm:col-span-4">
                      <select value={ut.category} onChange={(e) => { const n = [...unitTypes]; n[idx] = { ...ut, category: e.target.value as 'Residential' | 'Commercial' | 'Land / Plot' }; commit({ ...settings, unitTypesMaster: n }); }} className="h-8 w-full rounded-md border border-input bg-card px-2 text-xs font-semibold">
                        <option value="Residential">Residential</option>
                        <option value="Commercial">Commercial</option>
                        <option value="Land / Plot">Land / Plot</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 flex items-center justify-end gap-2">
                      <SwitchToggle checked={ut.enabled} onChange={() => { const n = [...unitTypes]; n[idx] = { ...ut, enabled: !ut.enabled }; commit({ ...settings, unitTypesMaster: n }); }} />
                      <Button type="button" size="icon" variant="destructive" className="h-7 w-7" onClick={() => commit({ ...settings, unitTypesMaster: unitTypes.filter((x) => x.id !== ut.id) }, `Removed "${ut.name}".`)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 5. FACING / DIRECTION */}
        {activeTab === 'facing' && (
          <Card>
            <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-sm font-extrabold">Unit Facing / Vastu Direction Master</CardTitle>
              <Button type="button" size="sm" variant="outline" onClick={() => commit({ ...settings, unitFacingsMaster: DEFAULT_UNIT_FACINGS }, 'Facings reset.')}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = newFacing.trim();
                  if (!clean) return;
                  if (unitFacings.some((f) => f.name.trim().toLowerCase() === clean.toLowerCase())) {
                    return showDuplicateError(clean, 'Facing Master');
                  }
                  const item: UnitFacingMasterItem = { id: `${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`, name: clean, vastuNote: newFacingNote.trim() || 'Standard', enabled: true };
                  commit({ ...settings, unitFacingsMaster: [...unitFacings, item] }, `Added "${clean}".`);
                  setNewFacing('');
                  setNewFacingNote('');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-xl border border-border bg-slate-50/70 dark:bg-slate-900/40 p-3"
              >
                <div className="sm:col-span-5">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Facing / View</label>
                  <Input value={newFacing} onChange={(e) => setNewFacing(e.target.value)} placeholder="e.g. Pool / Main Road Facing" className="h-9 text-xs" />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Vastu / PLC Note</label>
                  <Input value={newFacingNote} onChange={(e) => setNewFacingNote(e.target.value)} placeholder="e.g. Vastu Preferred / +₹200 PLC" className="h-9 text-xs" />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" size="sm" className="w-full h-9"><Plus className="h-3.5 w-3.5" /> Add</Button>
                </div>
              </form>
              <div className="space-y-2">
                {unitFacings.map((fc, idx) => (
                  <div key={fc.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl border border-border bg-white dark:bg-slate-900/50 p-3">
                    <div className="sm:col-span-5"><Input className="h-8 text-xs font-bold" value={fc.name} onChange={(e) => { const n = [...unitFacings]; n[idx] = { ...fc, name: e.target.value }; commit({ ...settings, unitFacingsMaster: n }); }} /></div>
                    <div className="sm:col-span-5"><Input className="h-8 text-xs" value={fc.vastuNote} onChange={(e) => { const n = [...unitFacings]; n[idx] = { ...fc, vastuNote: e.target.value }; commit({ ...settings, unitFacingsMaster: n }); }} /></div>
                    <div className="sm:col-span-2 flex items-center justify-end gap-2">
                      <SwitchToggle checked={fc.enabled} onChange={() => { const n = [...unitFacings]; n[idx] = { ...fc, enabled: !fc.enabled }; commit({ ...settings, unitFacingsMaster: n }); }} />
                      <Button type="button" size="icon" variant="destructive" className="h-7 w-7" onClick={() => commit({ ...settings, unitFacingsMaster: unitFacings.filter((x) => x.id !== fc.id) }, `Removed "${fc.name}".`)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 6. COST SHEET CHARGES */}
        {activeTab === 'charges' && (
          <Card>
            <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-sm font-extrabold">Cost Sheet &amp; Quotation Charge Heads Master</CardTitle>
              <Button type="button" size="sm" variant="outline" onClick={() => commit({ ...settings, chargeHeadsMaster: DEFAULT_CHARGE_HEADS }, 'Charge Heads reset.')}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = newChargeName.trim();
                  if (!clean) return;
                  if (chargeHeads.some((c) => c.name.trim().toLowerCase() === clean.toLowerCase())) {
                    return showDuplicateError(clean, 'Cost Sheet Charges Master');
                  }
                  const item: ChargeHeadMasterItem = {
                    id: `${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
                    name: clean,
                    defaultAmount: Number(newChargeAmt) || 0,
                    taxCategory: newChargeTax,
                    enabled: true,
                  };
                  commit({ ...settings, chargeHeadsMaster: [...chargeHeads, item] }, `Added "${clean}".`);
                  setNewChargeName('');
                  setNewChargeAmt('0');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-xl border border-border bg-slate-50/70 dark:bg-slate-900/40 p-3"
              >
                <div className="sm:col-span-5">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Charge Head Name</label>
                  <Input value={newChargeName} onChange={(e) => setNewChargeName(e.target.value)} placeholder="e.g. Society Corpus Fund" className="h-9 text-xs" />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Default Amount (₹)</label>
                  <Input type="number" value={newChargeAmt} onChange={(e) => setNewChargeAmt(e.target.value)} className="h-9 text-xs font-bold" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">GST Rule</label>
                  <select value={newChargeTax} onChange={(e) => setNewChargeTax(e.target.value as 'property' | 'ancillary' | 'exempt')} className="h-9 w-full rounded-md border border-input bg-card px-2 text-xs font-semibold">
                    <option value="property">Property GST</option>
                    <option value="ancillary">Service 18%</option>
                    <option value="exempt">Govt 0%</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" size="sm" className="w-full h-9"><Plus className="h-3.5 w-3.5" /> Add</Button>
                </div>
              </form>
              <div className="space-y-2">
                {chargeHeads.map((ch, idx) => (
                  <div key={ch.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl border border-border bg-white dark:bg-slate-900/50 p-3">
                    <div className="sm:col-span-5"><Input className="h-8 text-xs font-bold" value={ch.name} onChange={(e) => { const n = [...chargeHeads]; n[idx] = { ...ch, name: e.target.value }; commit({ ...settings, chargeHeadsMaster: n }); }} /></div>
                    <div className="sm:col-span-3"><Input type="number" className="h-8 text-xs font-bold tabular-nums" value={ch.defaultAmount} onChange={(e) => { const n = [...chargeHeads]; n[idx] = { ...ch, defaultAmount: Number(e.target.value) || 0 }; commit({ ...settings, chargeHeadsMaster: n }); }} /></div>
                    <div className="sm:col-span-2">
                      <select value={ch.taxCategory} onChange={(e) => { const n = [...chargeHeads]; n[idx] = { ...ch, taxCategory: e.target.value as 'property' | 'ancillary' | 'exempt' }; commit({ ...settings, chargeHeadsMaster: n }); }} className="h-8 w-full rounded-md border border-input bg-card px-2 text-xs font-semibold">
                        <option value="property">Property GST</option>
                        <option value="ancillary">Service 18%</option>
                        <option value="exempt">Govt 0%</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 flex items-center justify-end gap-2">
                      <SwitchToggle checked={ch.enabled} onChange={() => { const n = [...chargeHeads]; n[idx] = { ...ch, enabled: !ch.enabled }; commit({ ...settings, chargeHeadsMaster: n }); }} />
                      <Button type="button" size="icon" variant="destructive" className="h-7 w-7" onClick={() => commit({ ...settings, chargeHeadsMaster: chargeHeads.filter((x) => x.id !== ch.id) }, `Removed "${ch.name}".`)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 7. BANKS & LOAN PARTNERS */}
        {activeTab === 'banks' && (
          <Card>
            <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-sm font-extrabold">Approved Banks &amp; Home Loan APF Partners Master</CardTitle>
              <Button type="button" size="sm" variant="outline" onClick={() => commit({ ...settings, bankPartnersMaster: DEFAULT_BANK_PARTNERS }, 'Bank Partners reset.')}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = newBankName.trim();
                  if (!clean) return;
                  if (bankPartners.some((b) => b.bankName.trim().toLowerCase() === clean.toLowerCase())) {
                    return showDuplicateError(clean, 'Banks Master');
                  }
                  const item: BankPartnerMasterItem = {
                    id: `${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
                    bankName: clean,
                    apfNumber: newBankApf.trim() || 'APF/PENDING',
                    roiRange: newBankRoi.trim() || '8.50%',
                    enabled: true,
                  };
                  commit({ ...settings, bankPartnersMaster: [...bankPartners, item] }, `Added "${clean}".`);
                  setNewBankName('');
                  setNewBankApf('');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-xl border border-border bg-slate-50/70 dark:bg-slate-900/40 p-3"
              >
                <div className="sm:col-span-4">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Bank / HFC Name</label>
                  <Input value={newBankName} onChange={(e) => setNewBankName(e.target.value)} placeholder="e.g. Bank of Baroda" className="h-9 text-xs" />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">APF Approval No.</label>
                  <Input value={newBankApf} onChange={(e) => setNewBankApf(e.target.value)} placeholder="APF/BOB/2026/01" className="h-9 text-xs" />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">ROI Range</label>
                  <Input value={newBankRoi} onChange={(e) => setNewBankRoi(e.target.value)} placeholder="8.45% – 8.95%" className="h-9 text-xs" />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" size="sm" className="w-full h-9"><Plus className="h-3.5 w-3.5" /> Add</Button>
                </div>
              </form>
              <div className="space-y-2">
                {bankPartners.map((bk, idx) => (
                  <div key={bk.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl border border-border bg-white dark:bg-slate-900/50 p-3">
                    <div className="sm:col-span-4"><Input className="h-8 text-xs font-bold" value={bk.bankName} onChange={(e) => { const n = [...bankPartners]; n[idx] = { ...bk, bankName: e.target.value }; commit({ ...settings, bankPartnersMaster: n }); }} /></div>
                    <div className="sm:col-span-3"><Input className="h-8 text-xs font-mono" value={bk.apfNumber} onChange={(e) => { const n = [...bankPartners]; n[idx] = { ...bk, apfNumber: e.target.value }; commit({ ...settings, bankPartnersMaster: n }); }} /></div>
                    <div className="sm:col-span-3"><Input className="h-8 text-xs" value={bk.roiRange} onChange={(e) => { const n = [...bankPartners]; n[idx] = { ...bk, roiRange: e.target.value }; commit({ ...settings, bankPartnersMaster: n }); }} /></div>
                    <div className="sm:col-span-2 flex items-center justify-end gap-2">
                      <SwitchToggle checked={bk.enabled} onChange={() => { const n = [...bankPartners]; n[idx] = { ...bk, enabled: !bk.enabled }; commit({ ...settings, bankPartnersMaster: n }); }} />
                      <Button type="button" size="icon" variant="destructive" className="h-7 w-7" onClick={() => commit({ ...settings, bankPartnersMaster: bankPartners.filter((x) => x.id !== bk.id) }, `Removed "${bk.bankName}".`)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 8. PAYMENT MODES */}
        {activeTab === 'payment-modes' && (
          <Card>
            <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-sm font-extrabold">Payment Modes Master (Cheque, NEFT, UPI, Loan)</CardTitle>
              <Button type="button" size="sm" variant="outline" onClick={() => commit({ ...settings, paymentModesMaster: DEFAULT_PAYMENT_MODES }, 'Payment Modes reset.')}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = newPayMode.trim();
                  if (!clean) return;
                  if (paymentModes.some((m) => m.name.trim().toLowerCase() === clean.toLowerCase())) {
                    return showDuplicateError(clean, 'Payment Modes Master');
                  }
                  const item: PaymentModeMasterItem = {
                    id: `${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
                    name: clean,
                    requiresRefNo: newPayRef,
                    enabled: true,
                  };
                  commit({ ...settings, paymentModesMaster: [...paymentModes, item] }, `Added "${clean}".`);
                  setNewPayMode('');
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-xl border border-border bg-slate-50/70 dark:bg-slate-900/40 p-3"
              >
                <div className="sm:col-span-6">
                  <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Payment Mode Name</label>
                  <Input value={newPayMode} onChange={(e) => setNewPayMode(e.target.value)} placeholder="e.g. RTGS / Escrow Transfer" className="h-9 text-xs" />
                </div>
                <div className="sm:col-span-4 flex items-center gap-2 h-9">
                  <input id="reqRef" type="checkbox" checked={newPayRef} onChange={(e) => setNewPayRef(e.target.checked)} className="h-4 w-4 accent-[var(--theme-accent)]" />
                  <label htmlFor="reqRef" className="text-xs font-semibold text-black dark:text-white">Requires UTR / Cheque No.</label>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" size="sm" className="w-full h-9"><Plus className="h-3.5 w-3.5" /> Add</Button>
                </div>
              </form>
              <div className="space-y-2">
                {paymentModes.map((pm, idx) => (
                  <div key={pm.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl border border-border bg-white dark:bg-slate-900/50 p-3">
                    <div className="sm:col-span-6"><Input className="h-8 text-xs font-bold" value={pm.name} onChange={(e) => { const n = [...paymentModes]; n[idx] = { ...pm, name: e.target.value }; commit({ ...settings, paymentModesMaster: n }); }} /></div>
                    <div className="sm:col-span-4 flex items-center gap-2">
                      <input type="checkbox" checked={pm.requiresRefNo} onChange={(e) => { const n = [...paymentModes]; n[idx] = { ...pm, requiresRefNo: e.target.checked }; commit({ ...settings, paymentModesMaster: n }); }} className="h-4 w-4 accent-[var(--theme-accent)]" />
                      <span className="text-xs font-medium text-black dark:text-slate-300">Require Ref / UTR No.</span>
                    </div>
                    <div className="sm:col-span-2 flex items-center justify-end gap-2">
                      <SwitchToggle checked={pm.enabled} onChange={() => { const n = [...paymentModes]; n[idx] = { ...pm, enabled: !pm.enabled }; commit({ ...settings, paymentModesMaster: n }); }} />
                      <Button type="button" size="icon" variant="destructive" className="h-7 w-7" onClick={() => commit({ ...settings, paymentModesMaster: paymentModes.filter((x) => x.id !== pm.id) }, `Removed "${pm.name}".`)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 9. STATES & CITIES */}
        {activeTab === 'states-cities' && (
          <Card>
            <CardHeader className="pb-3 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <CardTitle className="text-sm font-extrabold">State &amp; City Master</CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage Indian States and Cities used in Projects, Leads &amp; Customers ({dbStates.length} States, {dbCities.length} Cities).
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={geoBusy}
                onClick={async () => {
                  setGeoBusy(true);
                  try {
                    const res = await apiFetch<{ statesAdded: number; citiesAdded: number }>('/settings/masters/seed-india', {
                      method: 'POST',
                    });
                    await loadGeoMasters();
                    toast({
                      title: 'India Master Synced',
                      description: `Added ${res.statesAdded} states and ${res.citiesAdded} cities.`,
                    });
                  } catch (err) {
                    toast({ title: 'Sync Failed', description: (err as Error).message, type: 'error' });
                  } finally {
                    setGeoBusy(false);
                  }
                }}
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1" /> Sync All India States &amp; Cities
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Add State */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const clean = newStateName.trim();
                    if (!clean) return;
                    setGeoBusy(true);
                    try {
                      const created = await apiFetch<{ id: number; name: string }>('/settings/masters/states', {
                        method: 'POST',
                        body: JSON.stringify({ name: clean }),
                      });
                      setNewStateName('');
                      await loadGeoMasters();
                      setSelectedStateId(String(created.id));
                      toast({ title: 'State Added', description: `"${created.name}" added to master.` });
                    } catch (err) {
                      toast({ title: 'Cannot Add State', description: (err as Error).message, type: 'error' });
                    } finally {
                      setGeoBusy(false);
                    }
                  }}
                  className="flex items-end gap-2 rounded-xl border border-border bg-slate-50/70 dark:bg-slate-900/40 p-3"
                >
                  <div className="flex-1">
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Add New State</label>
                    <Input
                      value={newStateName}
                      onChange={(e) => setNewStateName(e.target.value)}
                      placeholder="e.g. Telangana"
                      className="h-9 text-xs"
                    />
                  </div>
                  <Button type="submit" size="sm" className="h-9" disabled={geoBusy}>
                    <Plus className="h-3.5 w-3.5 mr-1" /> Add State
                  </Button>
                </form>

                {/* Add City */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const clean = newCityName.trim();
                    if (!clean || !selectedStateId) return;
                    setGeoBusy(true);
                    try {
                      const created = await apiFetch<{ id: number; city: string }>('/settings/masters/cities', {
                        method: 'POST',
                        body: JSON.stringify({ city: clean, stateId: Number(selectedStateId) }),
                      });
                      setNewCityName('');
                      await loadGeoMasters();
                      toast({ title: 'City Added', description: `"${created.city}" added.` });
                    } catch (err) {
                      toast({ title: 'Cannot Add City', description: (err as Error).message, type: 'error' });
                    } finally {
                      setGeoBusy(false);
                    }
                  }}
                  className="flex items-end gap-2 rounded-xl border border-border bg-slate-50/70 dark:bg-slate-900/40 p-3"
                >
                  <div className="w-44">
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">State</label>
                    <select
                      value={selectedStateId}
                      onChange={(e) => setSelectedStateId(e.target.value)}
                      className="flex h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-medium"
                    >
                      {dbStates.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="block text-[10px] font-bold uppercase text-black dark:text-white mb-1">Add City</label>
                    <Input
                      value={newCityName}
                      onChange={(e) => setNewCityName(e.target.value)}
                      placeholder="e.g. Bhagalpur"
                      className="h-9 text-xs"
                    />
                  </div>
                  <Button type="submit" size="sm" className="h-9" disabled={geoBusy}>
                    <Plus className="h-3.5 w-3.5 mr-1" /> Add City
                  </Button>
                </form>
              </div>

              {/* Filter & List */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-4 rounded-xl border border-border p-3 space-y-2 max-h-[380px] overflow-y-auto">
                  <div className="text-xs font-bold text-[#142746] dark:text-white px-1 pb-1 border-b border-border">
                    States ({dbStates.length})
                  </div>
                  {dbStates.map((st) => {
                    const count = dbCities.filter((c) => c.stateId === st.id).length;
                    const active = String(st.id) === selectedStateId;
                    return (
                      <div
                        key={st.id}
                        onClick={() => setSelectedStateId(String(st.id))}
                        className={cn(
                          'flex items-center justify-between rounded-lg px-3 py-2 text-xs cursor-pointer transition',
                          active
                            ? 'bg-[#142746] text-white font-semibold'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                        )}
                      >
                        <span className="truncate">{st.name}</span>
                        <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-bold', active ? 'bg-white/20 text-white' : 'bg-slate-200/70 text-slate-600')}>
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="lg:col-span-8 rounded-xl border border-border p-3 space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-border">
                    <div className="text-xs font-bold text-[#142746] dark:text-white">
                      Cities in {dbStates.find((s) => String(s.id) === selectedStateId)?.name || 'Selected State'}
                    </div>
                    <Input
                      value={citySearch}
                      onChange={(e) => setCitySearch(e.target.value)}
                      placeholder="Filter cities..."
                      className="h-8 w-48 text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-[310px] overflow-y-auto">
                    {dbCities
                      .filter(
                        (c) =>
                          String(c.stateId) === selectedStateId &&
                          (!citySearch.trim() || c.city.toLowerCase().includes(citySearch.trim().toLowerCase()))
                      )
                      .map((c) => (
                        <span
                          key={c.id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                        >
                          {c.city}
                          <button
                            type="button"
                            title="Delete City"
                            onClick={async () => {
                              try {
                                await apiFetch(`/settings/masters/cities/${c.id}`, { method: 'DELETE' });
                                await loadGeoMasters();
                                toast({ title: 'City Removed', description: `"${c.city}" deleted.` });
                              } catch (err) {
                                toast({ title: 'Cannot Delete', description: (err as Error).message, type: 'error' });
                              }
                            }}
                            className="text-slate-400 hover:text-rose-600"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

export default function MastersPage() {
  return (
    <Suspense fallback={null}>
      <MastersContent />
    </Suspense>
  );
}
