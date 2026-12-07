'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Grid3X3,
  Trash2,
  CheckCircle2,
  BookOpenCheck,
  Lock,
  Search,
  LayoutGrid,
  Table2,
  Building2,
  Plus,
  ShieldAlert,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatStrip } from '@/components/ui/stat-strip';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import { getUnitTileMeta } from '@/lib/unit-tile';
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

const STATUSES = [
  'Available',
  'Booked',
  'Blocked',
  'Registered',
  'Posession',
  'OwnerFlat',
  'Transferred',
];

const STATUS_DOT: Record<string, string> = {
  Available: 'bg-emerald-500',
  Booked: 'bg-[#F28C00]',
  Blocked: 'bg-[#142746]',
  Registered: 'bg-[#24569A]',
  Posession: 'bg-cyan-600',
  OwnerFlat: 'bg-indigo-600',
  Transferred: 'bg-violet-600',
};

const STATUS_BADGE_VARIANT: Record<string, React.ComponentProps<typeof Badge>['variant']> = {
  Available: 'success',
  Booked: 'info',
  Blocked: 'warning',
  Registered: 'info',
  Posession: 'info',
  OwnerFlat: 'purple',
  Transferred: 'purple',
};

function statusVariant(status: string) {
  return STATUS_BADGE_VARIANT[status] ?? 'default';
}

export default function PlotsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<PlotItem[]>([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  async function load(status = '') {
    const data = await apiFetch<PlotItem[]>(
      `/plots${status ? `?status=${encodeURIComponent(status)}` : ''}`
    );
    setItems(data);
  }

  useEffect(() => {
    load(filterStatus);
  }, [filterStatus]);

  async function updateStatus(id: number, status: string) {
    await apiFetch(`/plots/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    toast({ title: 'Unit Status Updated', description: `Marked as ${status}.` });
    load(filterStatus);
  }

  async function deletePlot(r: PlotItem) {
    if (!confirm(`Delete ${r.plotName}?`)) return;
    await apiFetch(`/plots/${r.id}`, { method: 'DELETE' });
    toast({ title: 'Unit Deleted' });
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
    for (const s of STATUSES) counts[s] = 0;
    counts['All'] = items.length;
    for (const r of items) {
      counts[r.status] = (counts[r.status] || 0) + 1;
    }
    return counts;
  }, [items]);

  const columns: DataTableColumn<PlotItem>[] = [
    {
      key: 'plotName',
      header: 'Unit',
      sortable: true,
      sortValue: (r) => r.plotName,
      exportValue: (r) => r.plotName,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className={cn('h-2 w-2 rounded-full', STATUS_DOT[r.status] ?? 'bg-slate-400')} />
          <span className="font-bold text-black dark:text-white">{r.plotName}</span>
        </div>
      ),
    },
    {
      key: 'property',
      header: 'Project',
      sortable: true,
      sortValue: (r) => r.property?.projectName || '',
      exportValue: (r) => r.property?.projectName || '',
      render: (r) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-semibold text-black dark:text-white">{r.property?.projectName || '—'}</span>
          {r.tower?.towerName && (
            <span className="text-xs font-medium text-black dark:text-slate-200">{r.tower.towerName}</span>
          )}
        </div>
      ),
    },
    {
      key: 'towerFloor',
      header: 'Tower / Floor',
      exportValue: (r) => `${r.tower?.towerName || ''} Floor ${r.floor?.floorNumber || ''}`,
      render: (r) => (
        <span className="text-xs font-medium text-black dark:text-slate-200">
          {r.tower?.towerName || '—'} • Floor {r.floor?.floorNumber || '—'}
        </span>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      exportValue: (r) => r.unitCategory?.name || '',
      render: (r) => (
        <span className="text-xs font-medium text-black dark:text-white">
          {r.unitCategory?.name} ({r.unitCategory?.superArea} Sq.Ft)
        </span>
      ),
    },
    {
      key: 'costPer',
      header: 'Rate / Sq.Ft',
      exportValue: (r) => r.costPer,
      render: (r) => <span className="font-bold tabular-nums text-black dark:text-white">{'\u20B9'}{r.costPer}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      exportValue: (r) => r.status,
      render: (r) => {
        const tile = getUnitTileMeta(r.status);
        return (
          <span
            className={cn(
              'inline-flex items-center gap-2 rounded-[4px] px-2.5 py-1 text-[11px] font-bold tracking-wide leading-none whitespace-nowrap',
              tile.tableBadge
            )}
          >
            <span className={cn('h-2 w-2 rounded-full shrink-0', tile.dot)} />
            {r.status}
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
          className="h-8 rounded-[3px] border border-black/20 bg-white px-2 text-xs font-bold text-black focus:outline-none focus:ring-1 focus:ring-[#24569A] dark:bg-slate-900 dark:text-white dark:border-white/20"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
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

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="rounded-lg border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-md bg-[#142746] text-[#F28C00] flex items-center justify-center shrink-0">
              <Grid3X3 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[#142746] dark:text-white">
                Flats & Plots Inventory
              </h1>
              <p className="text-xs font-medium text-[#24569A] dark:text-sky-300">
                Real-time unit availability, pricing, and instant booking status control
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="h-9 rounded-md border border-input bg-[#F5F7FB] dark:bg-card px-3 text-xs font-semibold text-black dark:text-white focus:outline-none"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center rounded-md border border-border bg-[#F5F7FB] dark:bg-muted/40 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-2.5 h-8 text-xs font-semibold transition-colors',
                  viewMode === 'cards'
                    ? 'bg-[#142746] text-white shadow-xs'
                    : 'text-[#142746] dark:text-slate-200 hover:bg-white dark:hover:bg-muted'
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Cards
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-2.5 h-8 text-xs font-semibold transition-colors',
                  viewMode === 'table'
                    ? 'bg-[#142746] text-white shadow-xs'
                    : 'text-[#142746] dark:text-slate-200 hover:bg-white dark:hover:bg-muted'
                )}
              >
                <Table2 className="h-3.5 w-3.5" />
                Table
              </button>
            </div>
          </div>
        </div>

        <StatStrip
          items={[
            {
              label: 'Total Units',
              value: filteredItems.length,
              sub: 'In current view',
              icon: Grid3X3,
              tone: 'navy',
            },
            {
              label: 'Available',
              value: filteredItems.filter((i) => i.status === 'Available').length,
              sub: 'Open for sale',
              icon: CheckCircle2,
              tone: 'emerald',
            },
            {
              label: 'Booked',
              value: filteredItems.filter((i) => i.status === 'Booked').length,
              sub: 'Allotted',
              icon: BookOpenCheck,
              tone: 'orange',
            },
            {
              label: 'Registered / Hold',
              value: filteredItems.filter(
                (i) => i.status !== 'Available' && i.status !== 'Booked'
              ).length,
              sub: 'Blocked / Registered',
              icon: Lock,
              tone: 'royal',
            },
          ]}
        />

        <Card>
          <CardContent className="p-5 space-y-4">
            {viewMode === 'cards' ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border pb-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-full sm:w-64">
                      <Search className="h-3.5 w-3.5 text-[#142746] dark:text-slate-300 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search unit, project, tower..."
                        className="h-9 w-full rounded-md border border-input bg-[#F5F7FB] dark:bg-card pl-8 pr-3 text-xs font-medium text-black dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[#24569A]"
                      />
                    </div>

                    <div className="inline-flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-[#24569A] dark:text-sky-300" />
                      <select
                        value={filterProject}
                        onChange={(e) => setFilterProject(e.target.value)}
                        className="h-9 rounded-md border border-input bg-[#F5F7FB] dark:bg-card px-2.5 text-xs font-semibold text-black dark:text-white focus:outline-none"
                      >
                        <option value="">All Projects</option>
                        {projectNames.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <span className="rounded bg-[#EEF2F7] dark:bg-muted px-2.5 py-1 text-[11px] font-semibold text-[#142746] dark:text-white tabular-nums self-start sm:self-auto">
                    Showing {filteredItems.length} of {items.length} Units
                  </span>
                </div>

                {filteredItems.length === 0 ? (
                  <p className="py-10 text-center text-xs font-medium text-black dark:text-white">
                    No units found for this selection.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {filteredItems.map((r) => {
                      const tile = getUnitTileMeta(r.status);
                      return (
                        <div
                          key={r.id}
                          className={cn(
                            'rounded-[4px] border p-3 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm flex flex-col justify-between gap-2',
                            tile.card
                          )}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h3 className="text-sm font-bold tracking-tight text-black dark:text-white truncate">
                                    {r.plotName}
                                  </h3>
                                  <span
                                    className={cn(
                                      'inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide leading-none shrink-0',
                                      tile.badge
                                    )}
                                  >
                                    <span className={cn('h-1.5 w-1.5 rounded-full', tile.dot)} />
                                    {r.status}
                                  </span>
                                </div>
                                <p className="text-xs font-semibold text-black dark:text-white truncate">
                                  {r.property?.projectName || '—'}
                                </p>
                              </div>

                              <button
                                type="button"
                                title={`Delete ${r.plotName}`}
                                onClick={() => deletePlot(r)}
                                className="h-6 w-6 rounded-[3px] bg-white/90 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200/80 flex items-center justify-center transition-colors shrink-0 dark:bg-slate-900 dark:border-rose-800/60"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>

                            <p className="text-[11px] font-medium text-black dark:text-white truncate">
                              {r.tower?.towerName || '—'} • Floor {r.floor?.floorNumber || '—'}
                            </p>

                            <div className="rounded-[3px] bg-white/80 dark:bg-black/25 border border-black/[0.08] dark:border-white/10 px-2 py-1.5 flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-bold text-black dark:text-white truncate">
                                {r.unitCategory?.name || 'Unit'}
                              </span>
                              <span className="text-black dark:text-white tabular-nums shrink-0">
                                {r.unitCategory?.superArea ? (
                                  <>
                                    <span className="font-medium">{r.unitCategory.superArea} Sq.Ft</span>
                                    <span className="mx-1 text-black/40 dark:text-white/40">|</span>
                                  </>
                                ) : null}
                                <span className="font-extrabold">
                                  {'\u20B9'}{r.costPer}/Sq.Ft
                                </span>
                              </span>
                            </div>
                          </div>

                          <div
                            className={cn(
                              'pt-2 border-t flex items-center justify-between gap-2',
                              tile.divider
                            )}
                          >
                            <span className="text-[11px] font-semibold text-black/80 dark:text-slate-200">
                              Status
                            </span>

                            <select
                              aria-label={`Update status for ${r.plotName}`}
                              value={r.status}
                              onChange={(e) => updateStatus(r.id, e.target.value)}
                              className="h-7 rounded-[3px] border border-black/20 bg-white px-2 text-[11px] font-bold text-black focus:outline-none focus:ring-1 focus:ring-[#24569A] dark:bg-slate-900 dark:text-white dark:border-white/20"
                            >
                              {STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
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
    </AdminShell>
  );
}


