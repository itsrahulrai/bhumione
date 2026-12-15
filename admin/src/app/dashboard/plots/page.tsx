'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Grid3X3,
  Trash2,
  Search,
  Table2,
  Building2,
  Layers,
  Columns3,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import {
  DEFAULT_UNIT_STATUSES,
  loadWebSettings,
  WEB_SETTINGS_EVENT,
  type UnitStatusConfig,
  type WebSettings,
} from '@/lib/theme';
import { cn } from '@/lib/utils';

interface PlotItem {
  id: number;
  plotName: string;
  plotNumber: string;
  costPer: string;
  status: string;
  property: { projectName: string } | null;
  tower: { towerName: string } | null;
  floor: { floorNumber: string; floorName: string | null } | null;
  unitCategory: { name: string; type: string; superArea: string; totalCost: string } | null;
}

type ViewMode = 'building' | 'wing' | 'floor' | 'table';

function getShortUnitCode(r: PlotItem): string {
  const num = (r.plotNumber || '').trim();
  if (num) return num;
  const parts = (r.plotName || '').trim().split(/\s+/);
  return parts[parts.length - 1] || r.plotName;
}

function getShortType(r: PlotItem): string {
  const name = (r.unitCategory?.name || '').trim();
  if (!name) return 'Unit';
  const match = name.match(/(\d+\s*BHK|Shop|Office|Villa|Plot)/i);
  return match ? match[1].toUpperCase() : name.slice(0, 10);
}

function formatTotalPrice(r: PlotItem): string {
  const totalCost = Number(r.unitCategory?.totalCost || 0);
  if (totalCost > 0) return `₹${totalCost.toLocaleString('en-IN')}`;
  const area = Number(r.unitCategory?.superArea || 0);
  const rate = Number(r.costPer || 0);
  if (area > 0 && rate > 0) return `₹${Math.round(area * rate).toLocaleString('en-IN')}`;
  return `₹${r.costPer}/Sq.Ft`;
}

export default function PlotsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<PlotItem[]>([]);
  const [statusConfigs, setStatusConfigs] = useState<UnitStatusConfig[]>(DEFAULT_UNIT_STATUSES);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('building');

  // Wing & Floor View selection state
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedFloor, setSelectedFloor] = useState<string>('');

  // Quick-action modal state when clicking a unit tile
  const [activeUnit, setActiveUnit] = useState<PlotItem | null>(null);

  useEffect(() => {
    const ws = loadWebSettings();
    setStatusConfigs(ws.unitStatuses || DEFAULT_UNIT_STATUSES);
    const onUpdate = (e: Event) => {
      const detail = (e as CustomEvent<WebSettings>).detail;
      if (detail?.unitStatuses) setStatusConfigs(detail.unitStatuses);
    };
    window.addEventListener(WEB_SETTINGS_EVENT, onUpdate);
    return () => window.removeEventListener(WEB_SETTINGS_EVENT, onUpdate);
  }, []);

  async function load(status = '') {
    const data = await apiFetch<PlotItem[]>(
      `/plots${status ? `?status=${encodeURIComponent(status)}` : ''}`
    );
    setItems(data);
  }

  useEffect(() => {
    load(filterStatus);
  }, [filterStatus]);

  const activeStatuses = useMemo(
    () => statusConfigs.filter((s) => s.enabled),
    [statusConfigs]
  );

  const statusMap = useMemo(() => {
    const m = new Map<string, UnitStatusConfig>();
    for (const s of statusConfigs) m.set(s.key, s);
    return m;
  }, [statusConfigs]);

  function getStatusMeta(statusKey: string): UnitStatusConfig {
    return (
      statusMap.get(statusKey) || {
        key: statusKey,
        label: statusKey === 'Posession' ? 'Possession' : statusKey,
        color: '#64748B',
        enabled: true,
      }
    );
  }

  async function updateStatus(id: number, status: string) {
    await apiFetch(`/plots/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    const meta = getStatusMeta(status);
    toast({ title: 'Unit Status Updated', description: `Marked as ${meta.label}.` });
    if (activeUnit && activeUnit.id === id) {
      setActiveUnit({ ...activeUnit, status });
    }
    load(filterStatus);
  }

  async function deletePlot(r: PlotItem) {
    if (!confirm(`Delete ${r.plotName}?`)) return;
    await apiFetch(`/plots/${r.id}`, { method: 'DELETE' });
    toast({ title: 'Unit Deleted' });
    if (activeUnit?.id === r.id) setActiveUnit(null);
    load(filterStatus);
  }

  const projectNames = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (item.property?.projectName) set.add(item.property.projectName);
    }
    return Array.from(set).sort();
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((r) => {
      if (filterProject && r.property?.projectName !== filterProject) return false;
      if (!q) return true;
      const haystack = [
        r.plotName,
        r.plotNumber,
        r.property?.projectName,
        r.tower?.towerName,
        r.floor?.floorNumber ? `Floor ${r.floor.floorNumber}` : '',
        r.unitCategory?.name,
        r.status,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [items, filterProject, search]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of items) {
      counts[r.status] = (counts[r.status] || 0) + 1;
    }
    return counts;
  }, [items]);

  // Group: Building -> Wing -> Floors (descending)
  const buildingHierarchy = useMemo(() => {
    const bMap = new Map<
      string,
      Map<string, Map<string, { floorNum: number; shortLabel: string; units: PlotItem[] }>>
    >();

    for (const item of filteredItems) {
      const bName = item.property?.projectName || 'Unassigned Project';
      const wName = item.tower?.towerName || 'Main Wing';
      const rawNum = item.floor?.floorNumber || '0';
      const floorNum = Number(rawNum) || 0;
      const fKey = rawNum || '0';
      const shortLabel = rawNum ? `F${rawNum}` : 'GF';

      if (!bMap.has(bName)) bMap.set(bName, new Map());
      const wMap = bMap.get(bName)!;
      if (!wMap.has(wName)) wMap.set(wName, new Map());
      const fMap = wMap.get(wName)!;
      if (!fMap.has(fKey)) fMap.set(fKey, { floorNum, shortLabel, units: [] });
      fMap.get(fKey)!.units.push(item);
    }

    return Array.from(bMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([buildingName, wMap]) => ({
        buildingName,
        wings: Array.from(wMap.entries())
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([wingName, fMap]) => ({
            wingName,
            floors: Array.from(fMap.values())
              .sort((a, b) => b.floorNum - a.floorNum)
              .map((fl) => ({
                ...fl,
                units: [...fl.units].sort((a, b) => a.plotName.localeCompare(b.plotName)),
              })),
          })),
      }));
  }, [filteredItems]);

  // All Wings flat list for Wing View & Floor View
  const allWings = useMemo(() => {
    const set = new Set<string>();
    for (const item of filteredItems) {
      set.add(item.tower?.towerName || 'Main Wing');
    }
    return Array.from(set).sort();
  }, [filteredItems]);

  // Auto-select first wing & floor when switching to Floor View
  const effectiveWing = selectedWing && allWings.includes(selectedWing) ? selectedWing : allWings[0] || '';

  const floorsForSelectedWing = useMemo(() => {
    const map = new Map<string, { floorNum: number; label: string; units: PlotItem[] }>();
    for (const item of filteredItems) {
      const wName = item.tower?.towerName || 'Main Wing';
      if (effectiveWing && wName !== effectiveWing) continue;
      const rawNum = item.floor?.floorNumber || '0';
      const floorNum = Number(rawNum) || 0;
      const label = item.floor?.floorName || (rawNum ? `Floor ${rawNum}` : 'Ground Floor');
      if (!map.has(label)) map.set(label, { floorNum, label, units: [] });
      map.get(label)!.units.push(item);
    }
    return Array.from(map.values()).sort((a, b) => a.floorNum - b.floorNum);
  }, [filteredItems, effectiveWing]);

  const effectiveFloor =
    selectedFloor && floorsForSelectedWing.some((f) => f.label === selectedFloor)
      ? selectedFloor
      : floorsForSelectedWing[0]?.label || '';

  const floorUnits = useMemo(() => {
    return floorsForSelectedWing.find((f) => f.label === effectiveFloor)?.units || [];
  }, [floorsForSelectedWing, effectiveFloor]);

  const columns: DataTableColumn<PlotItem>[] = [
    {
      key: 'plotName',
      header: 'Unit',
      sortable: true,
      sortValue: (r) => r.plotName,
      exportValue: (r) => r.plotName,
      render: (r) => {
        const meta = getStatusMeta(r.status);
        return (
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-[3px] shrink-0" style={{ backgroundColor: meta.color }} />
            <span className="font-bold text-black dark:text-white">{r.plotName}</span>
          </div>
        );
      },
    },
    {
      key: 'property',
      header: 'Project / Building',
      sortable: true,
      sortValue: (r) => r.property?.projectName || '',
      exportValue: (r) => r.property?.projectName || '',
      render: (r) => (
        <span className="font-semibold text-black dark:text-white">{r.property?.projectName || '—'}</span>
      ),
    },
    {
      key: 'towerFloor',
      header: 'Wing / Floor',
      exportValue: (r) => `${r.tower?.towerName || ''} Floor ${r.floor?.floorNumber || ''}`,
      render: (r) => (
        <span className="text-xs font-medium text-black dark:text-slate-200">
          {r.tower?.towerName || '—'} · Floor {r.floor?.floorNumber || '—'}
        </span>
      ),
    },
    {
      key: 'category',
      header: 'Configuration',
      exportValue: (r) => r.unitCategory?.name || '',
      render: (r) => (
        <span className="text-xs font-medium text-black dark:text-white">
          {r.unitCategory?.name} ({r.unitCategory?.superArea} Sq.Ft)
        </span>
      ),
    },
    {
      key: 'costPer',
      header: 'Price / Rate',
      exportValue: (r) => formatTotalPrice(r),
      render: (r) => (
        <div className="tabular-nums">
          <p className="text-xs font-extrabold text-black dark:text-white">{formatTotalPrice(r)}</p>
          <p className="text-[10px] text-slate-600 dark:text-slate-400">₹{r.costPer}/Sq.Ft</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      exportValue: (r) => getStatusMeta(r.status).label,
      render: (r) => {
        const meta = getStatusMeta(r.status);
        return (
          <span
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-bold text-white whitespace-nowrap shadow-xs"
            style={{ backgroundColor: meta.color }}
          >
            {meta.label}
          </span>
        );
      },
    },
    {
      key: 'quickUpdate',
      header: 'Quick Update',
      className: 'min-w-[150px]',
      render: (r) => (
        <select
          value={r.status}
          onChange={(e) => updateStatus(r.id, e.target.value)}
          className="h-8 rounded-md border border-input bg-card px-2 text-xs font-bold text-black dark:text-white focus:outline-none"
        >
          {activeStatuses.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <Button size="icon" variant="destructive" onClick={() => deletePlot(r)}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  function renderWingStack(wing: {
    wingName: string;
    floors: Array<{ floorNum: number; shortLabel: string; units: PlotItem[] }>;
  }) {
    return (
      <div
        key={wing.wingName}
        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 overflow-hidden shadow-2xs"
      >
        <div className="bg-[#F8FAFC] dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-[#0F172A] dark:text-white px-3 py-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold tracking-tight">
            <span className="h-2 w-2 rounded-full bg-[var(--theme-accent)] shrink-0" />
            {wing.wingName}
          </span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 px-2 py-0.5 text-[10px] font-bold text-[#0F172A] dark:text-slate-200 tabular-nums">
            {wing.floors.reduce((s, f) => s + f.units.length, 0)} Units
          </span>
        </div>
        <div className="p-2.5 space-y-1">
          {wing.floors.map((fl) => (
            <div key={fl.shortLabel} className="flex items-center gap-1.5">
              <span className="w-7 text-right text-[11.5px] font-extrabold text-[#0F172A] dark:text-white shrink-0 tabular-nums">
                {fl.shortLabel}
              </span>
              <div className="flex flex-wrap gap-1">
                {fl.units.map((u) => {
                  const meta = getStatusMeta(u.status);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setActiveUnit(u)}
                      title={`${u.plotName} · ${meta.label} · ${formatTotalPrice(u)}`}
                      className="w-[64px] h-[42px] rounded-md text-white flex flex-col items-center justify-center px-1 shadow-xs transition-transform duration-150 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-1"
                      style={{ backgroundColor: meta.color }}
                    >
                      <span className="text-[11px] font-extrabold leading-tight tracking-tight truncate max-w-[58px]">
                        {getShortUnitCode(u)}
                      </span>
                      <span className="text-[8.5px] font-semibold text-white/95 leading-tight mt-0.5 truncate max-w-[58px]">
                        {getShortType(u)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <AdminShell>
      <div className="space-y-4">
        {/* Compact Top Header + Controls */}
        <div className="rounded-xl border border-border bg-card px-4 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-[var(--theme-primary)] text-[var(--theme-accent)] flex items-center justify-center shrink-0">
              <Grid3X3 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-black dark:text-white">
                Flats &amp; Plots Inventory
              </h1>
              <p className="text-[11px] font-medium text-black/75 dark:text-slate-300">
                Building, Wing &amp; Floor stacking matrix with live status control
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-48 sm:w-56">
              <Search className="h-3.5 w-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search unit, project..."
                className="h-9 w-full rounded-md border border-input bg-slate-50/80 dark:bg-slate-900 pl-8 pr-3 text-xs font-medium text-black dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[var(--theme-accent)]"
              />
            </div>

            <select
              value={filterProject}
              onChange={(e) => setFilterProject(e.target.value)}
              className="h-9 rounded-md border border-input bg-slate-50/80 dark:bg-slate-900 px-3 text-xs font-semibold text-black dark:text-white focus:outline-none"
            >
              <option value="">All Projects ({items.length})</option>
              {projectNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Underline View Tabs + Master Color Legend */}
        {/* Unified View Tabs + Master Color Legend Bar */}
        <div className="rounded-xl border border-border bg-card shadow-2xs overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 pt-1">
            <div className="flex items-center gap-1 overflow-x-auto">
              {(
                [
                  { id: 'building', label: 'Building View', icon: Building2 },
                  { id: 'wing', label: 'Wing View', icon: Columns3 },
                  { id: 'floor', label: 'Floor View', icon: Layers },
                  { id: 'table', label: 'Table', icon: Table2 },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setViewMode(tab.id)}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-extrabold border-b-2 transition-colors whitespace-nowrap',
                      active
                        ? 'border-[var(--theme-accent)] text-[#0F172A] dark:text-white'
                        : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                    )}
                  >
                    <Icon className={cn('h-3.5 w-3.5', active && 'text-[var(--theme-accent)]')} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 border border-border px-2.5 py-0.5 text-[11px] font-bold text-[#0F172A] dark:text-slate-200 tabular-nums mb-1">
              Showing {filteredItems.length} of {items.length} Units
            </span>
          </div>

          {/* Master Color Legend Bar (Clickable Color-Coded Pills) */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-50/60 dark:bg-slate-900/30 px-4 py-2.5">
            <button
              type="button"
              onClick={() => setFilterStatus('')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide transition-all',
                filterStatus === ''
                  ? 'bg-[var(--theme-primary)] text-white border-[var(--theme-primary)] shadow-xs'
                  : 'bg-white text-[#0F172A] border-slate-200 hover:border-slate-400 dark:bg-slate-900 dark:text-white dark:border-slate-700'
              )}
            >
              All ({items.length})
            </button>
            {activeStatuses
              .filter(
                (st) =>
                  !['OwnerFlat', 'Transferred'].includes(st.key) || (statusCounts[st.key] || 0) > 0
              )
              .map((st) => {
                const count = statusCounts[st.key] || 0;
                const isSelected = filterStatus === st.key;
                return (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => setFilterStatus(isSelected ? '' : st.key)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide transition-all',
                      isSelected
                        ? 'text-white shadow-xs'
                        : 'bg-white text-[#0F172A] border-slate-200 hover:border-slate-400 dark:bg-slate-900 dark:text-white dark:border-slate-700'
                    )}
                    style={
                      isSelected
                        ? { backgroundColor: st.color, borderColor: st.color }
                        : { borderLeftWidth: '3px', borderLeftColor: st.color }
                    }
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-[2px] shrink-0"
                      style={{ backgroundColor: isSelected ? '#FFFFFF' : st.color }}
                    />
                    <span>
                      {st.label}{' '}
                      <span className={isSelected ? 'text-white/90' : 'text-slate-600 dark:text-slate-300'}>
                        ({count})
                      </span>
                    </span>
                  </button>
                );
              })}
            {filterStatus && (
              <button
                type="button"
                onClick={() => setFilterStatus('')}
                className="ml-1 text-[11px] font-bold text-[var(--theme-accent)] hover:underline"
              >
                Clear Filter
              </button>
            )}
          </div>
        </div>

        {/* Main Workspace */}
        <Card>
          <CardContent className="p-4 sm:p-5">
            {filteredItems.length === 0 && viewMode !== 'table' ? (
              <p className="py-12 text-center text-xs font-semibold text-black dark:text-white">
                No units found for this selection.
              </p>
            ) : viewMode === 'building' ? (
              <div
                className={cn(
                  buildingHierarchy.length > 1
                    ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start'
                    : 'space-y-5'
                )}
              >
                {buildingHierarchy.map((b) => {
                  const allUnits = b.wings.flatMap((w) => w.floors.flatMap((f) => f.units));
                  const availCount = allUnits.filter((u) => u.status === 'Available').length;
                  return (
                    <div
                      key={b.buildingName}
                      className={cn(
                        'rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 overflow-hidden shadow-xs',
                        b.wings.length >= 2 && buildingHierarchy.length > 1 && 'md:col-span-2 xl:col-span-3'
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--theme-primary)] text-white border-b border-black/15 px-4 py-2.5">
                        <h2 className="text-[13px] font-extrabold text-white flex items-center gap-2 truncate tracking-tight">
                          <span className="h-6 w-6 rounded-md bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                            <Building2 className="h-3.5 w-3.5 text-white" />
                          </span>
                          <span className="truncate">{b.buildingName}</span>
                        </h2>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={cn(
                              'rounded-md px-2 py-0.5 text-[10px] font-extrabold tabular-nums shadow-2xs',
                              availCount > 0
                                ? 'bg-[#16A34A] text-white'
                                : 'bg-white/20 text-white border border-white/25'
                            )}
                          >
                            {availCount} Avail
                          </span>
                          <span className="rounded-md bg-white text-[#0F172A] px-2 py-0.5 text-[10px] font-extrabold tabular-nums shadow-2xs">
                            {allUnits.length} Units · {b.wings.length} Wing(s)
                          </span>
                        </div>
                      </div>
                      <div className="p-3.5 flex flex-wrap gap-3 items-start">
                        {b.wings.map((wing) => renderWingStack(wing))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : viewMode === 'wing' ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedWing('')}
                    className={cn(
                      'rounded-md px-3 py-1.5 text-xs font-bold border transition-colors',
                      !selectedWing
                        ? 'bg-[var(--theme-primary)] text-white border-[var(--theme-primary)]'
                        : 'bg-white text-black border-border hover:bg-slate-50 dark:bg-slate-900 dark:text-white'
                    )}
                  >
                    All Wings ({allWings.length})
                  </button>
                  {allWings.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setSelectedWing(w)}
                      className={cn(
                        'rounded-md px-3 py-1.5 text-xs font-bold border transition-colors',
                        selectedWing === w
                          ? 'bg-[var(--theme-primary)] text-white border-[var(--theme-primary)]'
                          : 'bg-white text-black border-border hover:bg-slate-50 dark:bg-slate-900 dark:text-white'
                      )}
                    >
                      {w}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-4 items-start">
                  {buildingHierarchy
                    .flatMap((b) => b.wings)
                    .filter((w) => !selectedWing || w.wingName === selectedWing)
                    .map((wing) => renderWingStack(wing))}
                </div>
              </div>
            ) : viewMode === 'floor' ? (
              <div className="space-y-4">
                {/* Wing Pills | Floor Pills */}
                <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-border">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {allWings.map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => {
                          setSelectedWing(w);
                          setSelectedFloor('');
                        }}
                        className={cn(
                          'rounded-md px-3 py-1.5 text-xs font-bold transition-colors',
                          effectiveWing === w
                            ? 'bg-[var(--theme-primary)] text-white shadow-xs'
                            : 'bg-slate-100 text-black hover:bg-slate-200 dark:bg-slate-800 dark:text-white'
                        )}
                      >
                        {w}
                      </button>
                    ))}
                  </div>

                  <span className="text-slate-300 dark:text-slate-700 font-bold hidden sm:inline">|</span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {floorsForSelectedWing.map((fl) => (
                      <button
                        key={fl.label}
                        type="button"
                        onClick={() => setSelectedFloor(fl.label)}
                        className={cn(
                          'rounded-md border px-3 py-1.5 text-xs font-bold transition-colors',
                          effectiveFloor === fl.label
                            ? 'bg-[var(--theme-primary)] text-white border-[var(--theme-primary)] shadow-xs'
                            : 'bg-white text-black border-border hover:bg-slate-50 dark:bg-slate-900 dark:text-white'
                        )}
                      >
                        {fl.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Floor Units Cards (4-col clean cards with top color bar) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {floorUnits.map((u) => {
                    const meta = getStatusMeta(u.status);
                    return (
                      <div
                        key={u.id}
                        onClick={() => setActiveUnit(u)}
                        className="cursor-pointer rounded-xl border border-border bg-white dark:bg-slate-900/60 overflow-hidden shadow-xs hover:shadow-md transition-all"
                      >
                        <div className="h-1.5 w-full" style={{ backgroundColor: meta.color }} />
                        <div className="p-4 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="text-sm font-extrabold text-black dark:text-white truncate">
                                {u.plotName}
                              </h3>
                              <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate mt-0.5">
                                {u.unitCategory?.name || 'Unit'} · {u.unitCategory?.superArea || '—'} sq ft
                              </p>
                            </div>
                            <span
                              className="rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase text-white shrink-0"
                              style={{ backgroundColor: meta.color }}
                            >
                              {meta.label}
                            </span>
                          </div>

                          <div className="pt-1 flex items-baseline justify-between gap-2">
                            <span className="text-base font-extrabold text-black dark:text-white tabular-nums">
                              {formatTotalPrice(u)}
                            </span>
                            <span className="text-[10.5px] font-semibold text-slate-500">
                              ₹{u.costPer}/sq ft
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <DataTable
                data={filteredItems}
                columns={columns}
                exportFilename="bhumione-flats-plots"
                searchPlaceholder="Search unit, project, tower..."
              />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Unit Quick-Action & Status Modal */}
      {activeUnit && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveUnit(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="h-2 w-full"
              style={{ backgroundColor: getStatusMeta(activeUnit.status).color }}
            />
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-black dark:text-white">
                    {activeUnit.plotName}
                  </h3>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5">
                    {activeUnit.property?.projectName || '—'} · {activeUnit.tower?.towerName || '—'} · Floor{' '}
                    {activeUnit.floor?.floorNumber || '—'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveUnit(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-slate-50/80 dark:bg-slate-900/40 p-3 text-xs">
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-500">Type</p>
                  <p className="font-bold text-black dark:text-white mt-0.5">
                    {activeUnit.unitCategory?.name || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-500">Area</p>
                  <p className="font-bold text-black dark:text-white mt-0.5 tabular-nums">
                    {activeUnit.unitCategory?.superArea || '—'} Sq.Ft
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-500">List Value</p>
                  <p className="font-extrabold text-[var(--theme-accent)] mt-0.5 tabular-nums">
                    {formatTotalPrice(activeUnit)}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-black dark:text-white">
                  Change Unit Status (1-Click)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeStatuses.map((st) => {
                    const isCurrent = activeUnit.status === st.key;
                    return (
                      <button
                        key={st.key}
                        type="button"
                        onClick={() => updateStatus(activeUnit.id, st.key)}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-all border',
                          isCurrent
                            ? 'text-white shadow-xs ring-2 ring-offset-1'
                            : 'bg-white text-black border-border hover:bg-slate-50 dark:bg-slate-900 dark:text-white'
                        )}
                        style={
                          isCurrent
                            ? { backgroundColor: st.color, borderColor: st.color }
                            : undefined
                        }
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-[2px] shrink-0"
                          style={{ backgroundColor: isCurrent ? '#FFFFFF' : st.color }}
                        />
                        {st.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => deletePlot(activeUnit)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Unit
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setActiveUnit(null)}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
