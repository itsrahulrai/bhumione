'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Info, CheckCircle2, ChevronDown } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';

export interface TowerRef {
  id: number;
  towerName: string;
  towerNumber: string;
}

export interface FloorRef {
  id: number;
  towerId: number;
  floorNumber: string;
  floorName: string | null;
}

export interface UnitCategoryRef {
  id: number;
  name: string;
  towerId: number | null;
  maxUnitRate: string;
  type: string;
}

interface BulkFlatsModalProps {
  open: boolean;
  onClose: () => void;
  propertyId: number;
  propertyName: string;
  towers: TowerRef[];
  floors: FloorRef[];
  category: UnitCategoryRef | null;
  onSaved: () => void;
}

type FloorMode = 'all' | 'multi' | 'odd' | 'even';

export function BulkFlatsModal({
  open,
  onClose,
  propertyId,
  propertyName,
  towers,
  floors,
  category,
  onSaved,
}: BulkFlatsModalProps) {
  const { toast } = useToast();
  const [towerId, setTowerId] = useState<string>('');
  const [seriesType, setSeriesType] = useState<'alphabetNumeric' | 'numeric'>('alphabetNumeric');
  const [countPerFloor, setCountPerFloor] = useState('4');
  const [floorMode, setFloorMode] = useState<FloorMode>('multi');
  const [selectedFloorIds, setSelectedFloorIds] = useState<number[]>([]);
  const [floorDropdownOpen, setFloorDropdownOpen] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const defaultTower = category?.towerId
      ? String(category.towerId)
      : towers[0]
      ? String(towers[0].id)
      : '';
    setTowerId(defaultTower);
    setShowPreview(false);
    setSelectedFloorIds([]);
  }, [open, category, towers]);

  const towerFloors = useMemo(
    () =>
      floors
        .filter((f) => String(f.towerId) === towerId)
        .sort((a, b) => Number(a.floorNumber) - Number(b.floorNumber)),
    [floors, towerId]
  );

  function applyFloorMode(mode: FloorMode) {
    setFloorMode(mode);
    if (mode === 'all') {
      setSelectedFloorIds(towerFloors.map((f) => f.id));
    } else if (mode === 'odd') {
      setSelectedFloorIds(
        towerFloors.filter((f) => Math.abs(Number(f.floorNumber)) % 2 === 1).map((f) => f.id)
      );
    } else if (mode === 'even') {
      setSelectedFloorIds(
        towerFloors.filter((f) => Math.abs(Number(f.floorNumber)) % 2 === 0).map((f) => f.id)
      );
    }
  }

  function toggleFloor(id: number) {
    setFloorMode('multi');
    setSelectedFloorIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const previewList = useMemo(() => {
    const count = Math.max(1, Math.min(50, Number(countPerFloor) || 4));
    const chosen = towerFloors.filter((f) => selectedFloorIds.includes(f.id));
    return chosen.flatMap((fl) => {
      const fNum = Number(fl.floorNumber) || 0;
      const prefix = fNum <= 0 ? `B${Math.abs(fNum)}` : `${fNum}`;
      return Array.from({ length: count }, (_, idx) => {
        const suffix =
          seriesType === 'alphabetNumeric'
            ? String.fromCharCode(65 + idx)
            : String(idx + 1).padStart(2, '0');
        const num = `${prefix}${suffix}`;
        return {
          floorId: fl.id,
          floorNumber: fNum,
          plotName: `Flat ${num}`,
          plotNumber: num,
        };
      });
    });
  }, [towerFloors, selectedFloorIds, countPerFloor, seriesType]);

  async function handleSave() {
    if (!category || !towerId || selectedFloorIds.length === 0) {
      toast({
        title: 'Select Tower & Floors',
        description: 'Please select at least one floor before saving.',
        type: 'error',
      });
      return;
    }
    setSaving(true);
    try {
      const chosenFloors = towerFloors
        .filter((f) => selectedFloorIds.includes(f.id))
        .map((f) => ({ floorId: f.id, floorNumber: Number(f.floorNumber) || 0 }));

      const res = await apiFetch<{ inserted: number }>('/plots/bulk-multi', {
        method: 'POST',
        body: JSON.stringify({
          propertyId,
          towerId: Number(towerId),
          unitCategoryId: category.id,
          floors: chosenFloors,
          countPerFloor: Number(countPerFloor) || 4,
          seriesType,
          costPer: category.maxUnitRate || '4800',
          type: category.type || 'Residential',
        }),
      });
      toast({
        title: 'Bulk Flats Generated',
        description: `${res.inserted} flats created for ${category.name}.`,
      });
      onSaved();
      onClose();
    } catch (e) {
      toast({ title: 'Generation Failed', description: (e as Error).message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Add Bulk Flats | ${category?.name || 'Flat'}`}
      subtitle="Auto-generate flat series across multiple floors"
      size="xl"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          {!showPreview ? (
            <Button
              type="button"
              onClick={() => {
                if (selectedFloorIds.length === 0) {
                  toast({
                    title: 'Select Floors',
                    description: 'Choose at least one floor to preview flats.',
                    type: 'error',
                  });
                  return;
                }
                setShowPreview(true);
              }}
            >
              <Eye className="h-4 w-4" />
              Preview ({previewList.length})
            </Button>
          ) : (
            <Button type="button" variant="teal" disabled={saving} onClick={handleSave}>
              <CheckCircle2 className="h-4 w-4" />
              {saving ? 'Saving...' : `Save ${previewList.length} Flats`}
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Project</label>
            <Input value={propertyName} disabled />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Select Tower</label>
            <select
              value={towerId}
              onChange={(e) => {
                setTowerId(e.target.value);
                setSelectedFloorIds([]);
                setShowPreview(false);
              }}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              <option value="">Select Tower</option>
              {towers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.towerName}
                </option>
              ))}
            </select>
          </div>
          <div className="relative">
            <label className="block text-xs font-semibold mb-1.5">Select Floor</label>
            <button
              type="button"
              onClick={() => setFloorDropdownOpen((o) => !o)}
              className="flex h-9 w-full items-center justify-between rounded-md border border-amber-500/40 bg-amber-500 text-white px-3 text-xs font-bold shadow-xs"
            >
              <span>
                {selectedFloorIds.length > 0
                  ? `${selectedFloorIds.length} Floor(s) Selected`
                  : 'Select Floor'}
              </span>
              <ChevronDown className="h-4 w-4" />
            </button>
            {floorDropdownOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setFloorDropdownOpen(false)} />
                <div className="absolute left-0 right-0 top-full mt-1.5 z-40 rounded-xl border border-border bg-card p-3 shadow-2xl space-y-2 max-h-64 overflow-y-auto">
                  <div className="space-y-1.5 border-b border-border pb-2 text-xs">
                    {(
                      [
                        ['all', 'All'],
                        ['multi', 'Multi Select'],
                        ['odd', 'Odd'],
                        ['even', 'Even'],
                      ] as Array<[FloorMode, string]>
                    ).map(([mode, label]) => (
                      <label key={mode} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="floorMode"
                          checked={floorMode === mode}
                          onChange={() => applyFloorMode(mode)}
                          className="accent-amber-600"
                        />
                        <span className="font-medium">{label}</span>
                      </label>
                    ))}
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {towerFloors.length === 0 ? (
                      <p className="text-muted-foreground py-2 text-center">
                        No floors in this tower yet. Add floors in Floor tab.
                      </p>
                    ) : (
                      towerFloors.map((fl) => (
                        <label
                          key={fl.id}
                          className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-muted cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedFloorIds.includes(fl.id)}
                            onChange={() => toggleFloor(fl.id)}
                            className="rounded accent-amber-600"
                          />
                          <span>
                            Floor {fl.floorNumber} {fl.floorName ? `(${fl.floorName})` : ''}
                          </span>
                        </label>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Flats Series</label>
            <select
              value={seriesType}
              onChange={(e) => {
                setSeriesType(e.target.value as 'alphabetNumeric' | 'numeric');
                setShowPreview(false);
              }}
              className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              <option value="alphabetNumeric">Alphabetical Numeric Series (1A, 1B, 1C)</option>
              <option value="numeric">Numeric Series (101, 102, 103)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Flats Per Floor</label>
            <Input
              type="number"
              min={1}
              max={50}
              value={countPerFloor}
              onChange={(e) => {
                setCountPerFloor(e.target.value);
                setShowPreview(false);
              }}
            />
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/60 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 text-xs text-amber-800 dark:text-amber-200">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
          <p>
            <strong>Notes:</strong> If you choose the Alphabetical Series and Floor No. 1, the flat
            names will be (e.g., 1A, 1B, 1C). For the Numeric Series, the flat names will be (e.g.,
            101, 102, 103). Click <strong>Preview</strong> to auto-generate flats before saving.
          </p>
        </div>

        {showPreview && previewList.length > 0 && (
          <div className="rounded-xl border border-border p-4 bg-muted/20 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Preview Generated Flats ({previewList.length})
              </p>
              <Badge variant="success">Ready to Save</Badge>
            </div>
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pt-1">
              {previewList.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold"
                >
                  {item.plotName}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
