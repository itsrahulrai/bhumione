'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UploadCloud, CheckCircle2, XCircle, Building2, Ruler, MapPin, Sparkles, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import {
  DEFAULT_AMENITIES,
  WEB_SETTINGS_EVENT,
  loadWebSettings,
  type AmenityMasterItem,
  type WebSettings,
} from '@/lib/theme';
import { cn } from '@/lib/utils';
import { PropertyMapPicker } from './PropertyMapPicker';

export interface StateOption {
  id: number;
  name: string;
}

export interface CityOption {
  id: number;
  city: string;
  stateId: number;
}

export interface PropertyFormData {
  id?: number;
  projectName: string;
  totalTower: string;
  projectType: string;
  startDate: string;
  endDate: string;
  totalCost: string;
  totalArea: string;
  openArea: string;
  builtUpArea: string;
  roadSize: string;
  status: 'under_construction' | 'in_progress' | 'completed';
  totalFlats: string;
  reraNumber: string;
  address: string;
  stateId: string;
  cityId: string;
  locality: string;
  projectAmenities: string;
  projectFeatures: string;
  image: string;
}

const emptyForm: PropertyFormData = {
  projectName: '',
  totalTower: '1',
  projectType: 'Residential',
  startDate: '',
  endDate: '',
  totalCost: '',
  totalArea: '',
  openArea: '',
  builtUpArea: '',
  roadSize: '',
  status: 'under_construction',
  totalFlats: '',
  reraNumber: '',
  address: '',
  stateId: '',
  cityId: '',
  locality: '',
  projectAmenities: '',
  projectFeatures: '',
  image: '/bhumi-one.png',
};

export function ProjectDetailsForm({
  initialData,
  onSaved,
}: {
  initialData?: Partial<PropertyFormData>;
  onSaved?: (savedId: number) => void;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<PropertyFormData>({ ...emptyForm, ...initialData });
  const [states, setStates] = useState<StateOption[]>([]);
  const [cities, setCities] = useState<CityOption[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [masterAmenities, setMasterAmenities] = useState<AmenityMasterItem[]>(DEFAULT_AMENITIES);

  useEffect(() => {
    const syncAmenities = (ws?: WebSettings) => {
      const list = (ws || loadWebSettings()).amenitiesMaster || DEFAULT_AMENITIES;
      setMasterAmenities(list.filter((a) => a.enabled !== false));
    };
    syncAmenities();
    const onUpdate = (e: Event) => {
      syncAmenities((e as CustomEvent<WebSettings>).detail);
    };
    window.addEventListener(WEB_SETTINGS_EVENT, onUpdate);
    return () => window.removeEventListener(WEB_SETTINGS_EVENT, onUpdate);
  }, []);

  const selectedAmenities = form.projectAmenities
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  function toggleMasterAmenity(name: string) {
    const lower = name.trim().toLowerCase();
    const exists = selectedAmenities.some((s) => s.toLowerCase() === lower);
    const next = exists
      ? selectedAmenities.filter((s) => s.toLowerCase() !== lower)
      : [...selectedAmenities, name.trim()];
    setForm((prev) => ({ ...prev, projectAmenities: next.join(', ') }));
  }

  useEffect(() => {
    apiFetch<{ states: StateOption[]; cities: CityOption[] }>('/settings/masters')
      .then((res) => {
        setStates(res.states);
        setCities(res.cities);
        if (!form.stateId && res.states.length > 0) {
          const firstState = res.states[0];
          const firstCity = res.cities.find((c) => c.stateId === firstState.id);
          setForm((prev) => ({
            ...prev,
            stateId: String(firstState.id),
            cityId: firstCity ? String(firstCity.id) : '',
          }));
        }
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    if (initialData) {
      setForm((prev) => ({ ...prev, ...initialData }));
    }
  }, [initialData]);

  const filteredCities = cities.filter((c) => String(c.stateId) === String(form.stateId));

  async function handleImageUpload(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiFetch<{ url: string }>('/properties/upload', {
        method: 'POST',
        body: fd,
      });
      setForm((prev) => ({ ...prev, image: res.url }));
      toast({ title: 'Image Uploaded', description: 'Project cover image updated.' });
    } catch (e) {
      toast({ title: 'Upload Failed', description: (e as Error).message, type: 'error' });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        totalCost: Number(form.totalCost || 0),
        stateId: Number(form.stateId),
        cityId: Number(form.cityId),
      };
      if (form.id) {
        const updated = await apiFetch<{ id: number }>(`/properties/${form.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        toast({ title: 'Project Updated', description: `${form.projectName} saved.` });
        onSaved?.(updated.id);
      } else {
        const created = await apiFetch<{ id: number }>('/properties', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        toast({ title: 'Project Created', description: `${form.projectName} created.` });
        if (onSaved) {
          onSaved(created.id);
        } else {
          router.push(`/dashboard/properties/${created.id}`);
        }
      }
    } catch (e) {
      toast({ title: 'Save Failed', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  const labelCls = 'block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5';
  const selectCls =
    'flex h-9 w-full rounded-lg border border-slate-200 bg-white px-3 py-1 text-sm shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142746]/30 focus-visible:border-[#142746]';
  const textareaCls =
    'flex min-h-[76px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142746]/30 focus-visible:border-[#142746]';
  const sectionCls =
    'rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center justify-between px-1">
        <div className="text-xs font-semibold text-slate-600">
          {form.id ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-blue-700">
              Editing Project: <strong>{form.projectName}</strong>
            </span>
          ) : (
            <span>Complete the project profile below to proceed to Tower &amp; Unit setup.</span>
          )}
        </div>
        <span className="text-[11px] font-medium text-slate-400">
          Fields marked <span className="text-rose-500 font-bold">*</span> are required
        </span>
      </div>

      {/* Section 1: Identity & Timeline */}
      <div className={sectionCls}>
        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
            <Building2 className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-xs font-bold text-[#142746]">
              01. Project Identity &amp; Timeline
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2">
            <label className={labelCls}>Project Name *</label>
            <Input
              required
              placeholder="e.g. BhumiOne Residency"
              value={form.projectName}
              onChange={(e) => setForm({ ...form, projectName: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Project Type *</label>
            <select
              className={selectCls}
              value={form.projectType}
              onChange={(e) => setForm({ ...form, projectType: e.target.value })}
            >
              <option value="Residential">Residential</option>
              <option value="Commercial">Commercial</option>
              <option value="Residential & Commercial">Residential & Commercial</option>
              <option value="Plotting & Villas">Plotting & Villas</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Project Start Date *</label>
            <Input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Project End Date *</label>
            <Input
              type="date"
              required
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Section 2: Area & Valuation */}
      <div className={sectionCls}>
        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 border border-amber-100">
            <Ruler className="h-3.5 w-3.5" />
          </span>
          <div className="text-xs font-bold text-[#142746]">
            02. Area, Towers &amp; Valuation Metrics
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div>
            <label className={labelCls}>Total Cost (₹) *</label>
            <Input
              type="number"
              required
              placeholder="85000000"
              value={form.totalCost}
              onChange={(e) => setForm({ ...form, totalCost: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Total Area (Sq.Ft) *</label>
            <Input
              required
              placeholder="30000"
              value={form.totalArea}
              onChange={(e) => setForm({ ...form, totalArea: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Open Area (Sq.Ft) *</label>
            <Input
              required
              placeholder="12000"
              value={form.openArea}
              onChange={(e) => setForm({ ...form, openArea: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Built Up Area *</label>
            <Input
              required
              placeholder="18000"
              value={form.builtUpArea}
              onChange={(e) => setForm({ ...form, builtUpArea: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Total Tower</label>
            <Input
              placeholder="2"
              value={form.totalTower}
              onChange={(e) => setForm({ ...form, totalTower: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Total Flats *</label>
            <Input
              required
              placeholder="60"
              value={form.totalFlats}
              onChange={(e) => setForm({ ...form, totalFlats: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Section 3: Location & RERA */}
      <div className={sectionCls}>
        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100">
            <MapPin className="h-3.5 w-3.5" />
          </span>
          <div className="text-xs font-bold text-[#142746]">
            03. Location, Road Width &amp; RERA Compliance
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className={labelCls}>Construction Status *</label>
            <select
              className={selectCls}
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as PropertyFormData['status'],
                })
              }
            >
              <option value="under_construction">Under Construction</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>RERA Number *</label>
            <Input
              required
              placeholder="BRERAP00123-1"
              value={form.reraNumber}
              onChange={(e) => setForm({ ...form, reraNumber: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Road Size (Ft.) *</label>
            <Input
              required
              placeholder="40"
              value={form.roadSize}
              onChange={(e) => setForm({ ...form, roadSize: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Site Address *</label>
            <Input
              required
              placeholder="Site Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>State *</label>
            <select
              required
              className={selectCls}
              value={form.stateId}
              onChange={(e) => {
                const sid = e.target.value;
                const firstCity = cities.find((c) => String(c.stateId) === sid);
                setForm({
                  ...form,
                  stateId: sid,
                  cityId: firstCity ? String(firstCity.id) : '',
                });
              }}
            >
              <option value="">Choose State</option>
              {states.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">City *</label>
              <Link
                href="/dashboard/masters?tab=states-cities"
                className="text-[11px] font-semibold text-blue-600 hover:underline"
              >
                + State/City Master
              </Link>
            </div>
            <select
              required
              className={selectCls}
              value={form.cityId}
              onChange={(e) => setForm({ ...form, cityId: e.target.value })}
            >
              <option value="">Choose City</option>
              {filteredCities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.city}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Locality *</label>
            <Input
              required
              placeholder="Locality / Sector"
              value={form.locality}
              onChange={(e) => setForm({ ...form, locality: e.target.value })}
            />
          </div>
        </div>

        <PropertyMapPicker
          address={form.address}
          locality={form.locality}
          onLocationPicked={(loc) => {
            setForm((prev) => ({
              ...prev,
              address: loc.address || prev.address,
              locality: loc.locality || prev.locality,
            }));
          }}
        />
      </div>

      {/* Section 4: Amenities & Cover Media */}
      <div className={sectionCls}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#24569A] dark:text-sky-400">
            <Sparkles className="h-3.5 w-3.5" />
            04. Amenities, Features &amp; Cover Image
          </div>
          <Link
            href="/dashboard/masters?tab=amenities"
            className="text-[11px] font-bold text-[#142746] dark:text-sky-400 hover:underline"
          >
            + Manage Amenities in Masters &rarr;
          </Link>
        </div>

        {/* Master Amenities Picker */}
        <div className="rounded-lg border border-border bg-card p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#142746] dark:text-white">
              Select from Master Amenities ({selectedAmenities.length} selected)
            </p>
            <div className="flex items-center gap-2 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => {
                  const merged = [...selectedAmenities];
                  for (const am of masterAmenities) {
                    if (!merged.some((x) => x.toLowerCase() === am.name.trim().toLowerCase())) {
                      merged.push(am.name.trim());
                    }
                  }
                  setForm((prev) => ({ ...prev, projectAmenities: merged.join(', ') }));
                }}
                className="text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                Select All
              </button>
              <span className="text-muted-foreground">&bull;</span>
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, projectAmenities: '' }))}
                className="text-slate-500 hover:underline"
              >
                Clear
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {masterAmenities.map((am) => {
              const active = selectedAmenities.some(
                (s) => s.toLowerCase() === am.name.trim().toLowerCase()
              );
              return (
                <button
                  key={am.id}
                  type="button"
                  title={`${am.name} (${am.category})`}
                  onClick={() => toggleMasterAmenity(am.name)}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-all cursor-pointer',
                    active
                      ? 'bg-[#142746] text-white border-[#142746] shadow-2xs'
                      : 'bg-slate-50/70 text-[#0F172A] border-slate-200 hover:bg-white hover:border-[#142746]/40 dark:bg-slate-900/40 dark:text-slate-100 dark:border-slate-700'
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-semibold truncate">{am.name}</p>
                    <p
                      className={cn(
                        'text-[9.5px] font-medium truncate',
                        active ? 'text-[#FCD34D]' : 'text-slate-500 dark:text-slate-400'
                      )}
                    >
                      {am.category}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'h-4 w-4 rounded-full flex items-center justify-center shrink-0 border transition-colors',
                      active
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
                    )}
                  >
                    {active && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Project Amenities (Selected + Custom)</label>
            <textarea
              className={textareaCls}
              placeholder="Click master chips above or type custom amenities..."
              value={form.projectAmenities}
              onChange={(e) => setForm({ ...form, projectAmenities: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Project Features</label>
            <textarea
              className={textareaCls}
              placeholder="Vastu Compliant, Rainwater Harvesting, EV Charging..."
              value={form.projectFeatures}
              onChange={(e) => setForm({ ...form, projectFeatures: e.target.value })}
            />
          </div>
        </div>

        <label className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-border bg-card p-5 cursor-pointer hover:border-[#24569A] transition-colors">
          <UploadCloud className="h-7 w-7 text-[#24569A] mb-1.5" />
          <span className="text-xs font-semibold text-foreground">
            {uploading ? 'Uploading...' : 'Click to upload project cover image (PNG, JPG, WebP)'}
          </span>
          <span className="text-[11px] text-muted-foreground mt-0.5">Current: {form.image}</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImageUpload(f);
            }}
          />
        </label>
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
        <Button type="button" variant="outline" onClick={() => router.push('/dashboard/properties')}>
          <XCircle className="h-4 w-4 text-rose-500" />
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          <CheckCircle2 className="h-4 w-4" />
          {saving ? 'Saving...' : form.id ? 'Update Project' : 'Submit & Continue'}
        </Button>
      </div>
    </form>
  );
}
