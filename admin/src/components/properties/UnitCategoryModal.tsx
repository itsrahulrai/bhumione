'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import type { TowerRef } from './BulkFlatsModal';

export interface UnitCategoryFull {
  id?: number;
  propertyId: number;
  towerId: string;
  startFloor: string;
  endFloor: string;
  name: string;
  carpetArea: string;
  builtUpArea: string;
  superArea: string;
  balconyArea: string;
  commonArea: string;
  wallMeasurement: string;
  type: string;
  northFacing: string;
  southFacing: string;
  eastFacing: string;
  westFacing: string;
  totalFlats: string;
  totalWashrooms: string;
  unitType: string;
  maxUnitRate: string;
  studyRoom: string;
  servantRoom: string;
  unitCost: string;
  otherCost: string;
  totalCost: string;
  groundFloor: string;
  amenitiesUnit: string;
}

const emptyCat = (propertyId: number): UnitCategoryFull => ({
  propertyId,
  towerId: '',
  startFloor: '1',
  endFloor: '10',
  name: '',
  carpetArea: '',
  builtUpArea: '',
  superArea: '',
  balconyArea: '',
  commonArea: '',
  wallMeasurement: '',
  type: 'Residential',
  northFacing: '',
  southFacing: '',
  eastFacing: '',
  westFacing: '',
  totalFlats: '',
  totalWashrooms: '2',
  unitType: '2BHK',
  maxUnitRate: '',
  studyRoom: 'No',
  servantRoom: 'No',
  unitCost: '',
  otherCost: '0',
  totalCost: '',
  groundFloor: 'No',
  amenitiesUnit: 'No',
});

export function UnitCategoryModal({
  open,
  onClose,
  propertyId,
  propertyName,
  towers,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  propertyId: number;
  propertyName: string;
  towers: TowerRef[];
  initial: Partial<UnitCategoryFull> | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState<UnitCategoryFull>(emptyCat(propertyId));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      ...emptyCat(propertyId),
      ...initial,
      towerId: initial?.towerId ? String(initial.towerId) : towers[0] ? String(towers[0].id) : '',
    });
  }, [open, initial, propertyId, towers]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        propertyId,
        towerId: form.towerId ? Number(form.towerId) : undefined,
      };
      if (form.id) {
        await apiFetch(`/unit-categories/${form.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        toast({ title: 'Category Updated', description: `${form.name} updated.` });
      } else {
        await apiFetch('/unit-categories', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        toast({ title: 'Category Created', description: `${form.name} added.` });
      }
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Save Failed', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  const labelCls = 'block text-xs font-semibold text-foreground mb-1';
  const selectCls =
    'flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={form.id ? `Edit Category — ${form.name}` : 'Create Category'}
      subtitle={`Project: ${propertyName}`}
      size="2xl"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            <XCircle className="h-4 w-4 text-rose-500" />
            Cancel
          </Button>
          <Button type="submit" form="unit-cat-form" disabled={saving}>
            <CheckCircle2 className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Category'}
          </Button>
        </>
      }
    >
      <form id="unit-cat-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className={labelCls}>Project</label>
            <Input value={propertyName} disabled />
          </div>
          <div>
            <label className={labelCls}>Select Tower</label>
            <select
              className={selectCls}
              value={form.towerId}
              onChange={(e) => setForm({ ...form, towerId: e.target.value })}
            >
              <option value="">Select Tower</option>
              {towers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.towerName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Start Floor</label>
            <Input
              value={form.startFloor}
              onChange={(e) => setForm({ ...form, startFloor: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>End Floor</label>
            <Input
              value={form.endFloor}
              onChange={(e) => setForm({ ...form, endFloor: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className={labelCls}>Unit Name *</label>
            <Input
              required
              placeholder="e.g. 2BHK Series 1"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>RERA Carpet Area</label>
            <Input
              placeholder="e.g. 760"
              value={form.carpetArea}
              onChange={(e) => setForm({ ...form, carpetArea: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Built Up Area</label>
            <Input
              placeholder="e.g. 920"
              value={form.builtUpArea}
              onChange={(e) => setForm({ ...form, builtUpArea: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Super Area</label>
            <Input
              placeholder="e.g. 1060"
              value={form.superArea}
              onChange={(e) => setForm({ ...form, superArea: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className={labelCls}>Balcony Area</label>
            <Input
              value={form.balconyArea}
              onChange={(e) => setForm({ ...form, balconyArea: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Common Area</label>
            <Input
              value={form.commonArea}
              onChange={(e) => setForm({ ...form, commonArea: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Wall Measurement</label>
            <Input
              value={form.wallMeasurement}
              onChange={(e) => setForm({ ...form, wallMeasurement: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Flat / Plot / Shop Type</label>
            <select
              className={selectCls}
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="Residential">Residential</option>
              <option value="Commercial">Commercial</option>
              <option value="Plot">Plot</option>
              <option value="Shop">Shop</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className={labelCls}>North Facing</label>
            <Input
              placeholder="Facing description"
              value={form.northFacing}
              onChange={(e) => setForm({ ...form, northFacing: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>South Facing</label>
            <Input
              placeholder="Facing description"
              value={form.southFacing}
              onChange={(e) => setForm({ ...form, southFacing: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>East Facing</label>
            <Input
              placeholder="Facing description"
              value={form.eastFacing}
              onChange={(e) => setForm({ ...form, eastFacing: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>West Facing</label>
            <Input
              placeholder="Facing description"
              value={form.westFacing}
              onChange={(e) => setForm({ ...form, westFacing: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className={labelCls}>Total Flats/Shops</label>
            <Input
              value={form.totalFlats}
              onChange={(e) => setForm({ ...form, totalFlats: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Total Washrooms</label>
            <Input
              value={form.totalWashrooms}
              onChange={(e) => setForm({ ...form, totalWashrooms: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Unit Type</label>
            <select
              className={selectCls}
              value={form.unitType}
              onChange={(e) => setForm({ ...form, unitType: e.target.value })}
            >
              <option value="1BHK">1BHK</option>
              <option value="2BHK">2BHK</option>
              <option value="3BHK">3BHK</option>
              <option value="4BHK">4BHK</option>
              <option value="Penthouse">Penthouse</option>
              <option value="Shop">Shop</option>
              <option value="Office">Office</option>
              <option value="Plot">Plot</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Max Unit Rate (₹/Sq.Ft)</label>
            <Input
              value={form.maxUnitRate}
              onChange={(e) => setForm({ ...form, maxUnitRate: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className={labelCls}>Unit Cost (₹)</label>
            <Input
              value={form.unitCost}
              onChange={(e) => setForm({ ...form, unitCost: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Other Cost (₹)</label>
            <Input
              value={form.otherCost}
              onChange={(e) => setForm({ ...form, otherCost: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Total Cost (₹)</label>
            <Input
              value={form.totalCost}
              onChange={(e) => setForm({ ...form, totalCost: e.target.value })}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 pt-1 text-xs font-medium">
          {(
            [
              ['studyRoom', 'Study Room Included'],
              ['servantRoom', 'Servant Room Included'],
              ['groundFloor', 'Ground Floor'],
              ['amenitiesUnit', 'Amenities Unit'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form[key] === 'Yes'}
                onChange={(e) => setForm({ ...form, [key]: e.target.checked ? 'Yes' : 'No' })}
                className="rounded accent-amber-600"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </form>
    </Modal>
  );
}
