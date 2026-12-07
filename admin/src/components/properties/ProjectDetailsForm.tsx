'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UploadCloud, CheckCircle2, XCircle, Building2, Ruler, MapPin, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';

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

  const labelCls = 'block text-xs font-semibold text-[#142746] dark:text-slate-200 mb-1.5';
  const selectCls =
    'flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24569A]';
  const textareaCls =
    'flex min-h-[76px] w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24569A]';
  const sectionCls =
    'rounded-md border border-border bg-[#F5F7FB]/50 dark:bg-muted/20 p-4 space-y-4';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="rounded-md bg-[#142746] border-b-2 border-[#F28C00] px-5 py-3 text-white font-bold text-sm flex items-center justify-between">
        <span>{form.id ? `Edit Project — ${form.projectName}` : 'Add New Project'}</span>
        <span className="text-[11px] font-medium text-slate-300">All * fields are required</span>
      </div>

      {/* Section 1: Identity & Timeline */}
      <div className={sectionCls}>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#24569A] dark:text-sky-400">
          <Building2 className="h-3.5 w-3.5" />
          01. Project Identity & Timeline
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
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#24569A] dark:text-sky-400">
          <Ruler className="h-3.5 w-3.5" />
          02. Area, Towers & Valuation Metrics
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
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#24569A] dark:text-sky-400">
          <MapPin className="h-3.5 w-3.5" />
          03. Location, Road Width & RERA Compliance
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
            <label className={labelCls}>City *</label>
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
      </div>

      {/* Section 4: Amenities & Cover Media */}
      <div className={sectionCls}>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#24569A] dark:text-sky-400">
          <Sparkles className="h-3.5 w-3.5" />
          04. Amenities, Features & Cover Image
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Project Amenities</label>
            <textarea
              className={textareaCls}
              placeholder="Clubhouse, Swimming Pool, Gym, 24x7 Security..."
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
