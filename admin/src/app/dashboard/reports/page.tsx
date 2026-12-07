'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  FileBarChart2,
  Building2,
  Grid3X3,
  Flame,
  BookOpenCheck,
  LayoutGrid,
  Table2,
  IndianRupee,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent } from '@/components/ui/card';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatStrip } from '@/components/ui/stat-strip';
import { apiFetch } from '@/lib/api';
import { getUnitTileMeta } from '@/lib/unit-tile';
import { cn } from '@/lib/utils';

interface SummaryReport {
  kpis: {
    totalProperties: number;
    totalTowers: number;
    totalPlots: number;
    availablePlots: number;
    bookedPlots: number;
    totalEnquiries: number;
    hotEnquiries: number;
    totalAgents: number;
    totalCustomers: number;
  };
}

interface PlotRow {
  id: number;
  plotName: string;
  status: string;
  costPer: string;
  property: { projectName: string } | null;
  tower: { towerName: string } | null;
  unitCategory: { name: string; superArea: string; totalCost: string } | null;
}

export default function ReportsPage() {
  const [summary, setSummary] = useState<SummaryReport | null>(null);
  const [plots, setPlots] = useState<PlotRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  useEffect(() => {
    Promise.all([
      apiFetch<SummaryReport>('/dashboard/summary'),
      apiFetch<PlotRow[]>('/plots'),
    ]).then(([s, p]) => {
      setSummary(s);
      setPlots(p);
    });
  }, []);

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = { All: plots.length };
    for (const p of plots) {
      map[p.status] = (map[p.status] || 0) + 1;
    }
    return map;
  }, [plots]);

  const statusKeys = useMemo(() => {
    const keys = Object.keys(statusCounts).filter((k) => k !== 'All');
    return ['All', ...keys.sort()];
  }, [statusCounts]);

  const filteredPlots = useMemo(() => {
    if (statusFilter === 'All') return plots;
    return plots.filter((p) => p.status === statusFilter);
  }, [plots, statusFilter]);

  const filteredValueCr = useMemo(() => {
    const total = filteredPlots.reduce(
      (sum, p) => sum + Number(p.unitCategory?.totalCost || 0),
      0
    );
    return (total / 10000000).toFixed(2);
  }, [filteredPlots]);

  const columns: DataTableColumn<PlotRow>[] = [
    {
      key: 'plotName',
      header: 'Unit #',
      sortable: true,
      sortValue: (r) => r.plotName,
      exportValue: (r) => r.plotName,
      render: (r) => {
        const tile = getUnitTileMeta(r.status);
        return (
          <div className="flex items-center gap-2">
            <span className={cn('h-2 w-2 rounded-full shrink-0', tile.dot)} />
            <span className="font-bold text-black dark:text-white">{r.plotName}</span>
          </div>
        );
      },
    },
    {
      key: 'property',
      header: 'Project',
      sortable: true,
      sortValue: (r) => r.property?.projectName || '',
      exportValue: (r) => r.property?.projectName || '',
      render: (r) => (
        <span className="font-semibold text-black dark:text-white">
          {r.property?.projectName || '\u2014'}
        </span>
      ),
    },
    {
      key: 'tower',
      header: 'Tower',
      exportValue: (r) => r.tower?.towerName || '',
      render: (r) => (
        <span className="text-black/85 dark:text-slate-200">{r.tower?.towerName || '\u2014'}</span>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      exportValue: (r) => r.unitCategory?.name || '',
      render: (r) => (
        <span className="font-medium text-black dark:text-white">
          {r.unitCategory?.name || '\u2014'}
        </span>
      ),
    },
    {
      key: 'superArea',
      header: 'Super Area',
      exportValue: (r) => r.unitCategory?.superArea || '',
      render: (r) => (
        <span className="tabular-nums text-black dark:text-white">
          {r.unitCategory?.superArea || '\u2014'} Sq.Ft
        </span>
      ),
    },
    {
      key: 'totalCost',
      header: 'Total Value',
      sortable: true,
      sortValue: (r) => Number(r.unitCategory?.totalCost || 0),
      exportValue: (r) => r.unitCategory?.totalCost || '0',
      render: (r) => (
        <span className="font-bold tabular-nums text-black dark:text-white">
          {'\u20B9'}
          {Number(r.unitCategory?.totalCost || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Sale Status',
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
  ];

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="rounded-lg border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-md bg-[#142746] text-[#F28C00] flex items-center justify-center shrink-0">
              <FileBarChart2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[#142746] dark:text-white">
                CRM Analytics & Reports
              </h1>
              <p className="text-xs font-medium text-[#24569A] dark:text-sky-300">
                Exportable inventory valuation, booking status, and lead conversion reports
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-[4px] border border-[#142746]/20 bg-[#EEF2F7] dark:bg-slate-900 dark:border-slate-700 px-3 py-1.5 flex items-center gap-2">
              <IndianRupee className="h-3.5 w-3.5 text-[#142746] dark:text-[#F28C00]" />
              <div className="leading-tight">
                <p className="text-[9px] font-bold uppercase tracking-wider text-black/70 dark:text-slate-300">
                  Filtered Valuation
                </p>
                <p className="text-xs font-extrabold text-black dark:text-white tabular-nums">
                  {'\u20B9'}
                  {filteredValueCr} Cr
                </p>
              </div>
            </div>

            <div className="inline-flex items-center rounded-md border border-border bg-[#F5F7FB] dark:bg-muted/40 p-0.5">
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
            </div>
          </div>
        </div>

        {summary && (
          <StatStrip
            items={[
              {
                label: 'Active Projects',
                value: summary.kpis.totalProperties,
                sub: `${summary.kpis.totalTowers} Towers`,
                icon: Building2,
                tone: 'orange',
              },
              {
                label: 'Available Inventory',
                value: summary.kpis.availablePlots,
                sub: `Out of ${summary.kpis.totalPlots} units`,
                icon: Grid3X3,
                tone: 'emerald',
              },
              {
                label: 'Booked Units',
                value: summary.kpis.bookedPlots,
                sub: `${summary.kpis.totalCustomers} Customers`,
                icon: BookOpenCheck,
                tone: 'royal',
              },
              {
                label: 'Hot Leads',
                value: summary.kpis.hotEnquiries,
                sub: `Of ${summary.kpis.totalEnquiries} Enquiries`,
                icon: Flame,
                tone: 'rose',
              },
            ]}
          />
        )}

        <Card>
          <CardContent className="p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-border pb-3.5">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-[#142746] dark:text-white">
                  Complete Unit Inventory Report
                </h2>
                <span className="rounded bg-[#EEF2F7] dark:bg-muted px-2 py-0.5 text-[11px] font-bold text-[#142746] dark:text-white tabular-nums">
                  {filteredPlots.length} Units
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {statusKeys.map((key) => {
                  const active = statusFilter === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStatusFilter(key)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-[3px] px-2.5 py-1 text-[11px] font-semibold border transition-colors',
                        active
                          ? 'bg-[#142746] text-white border-[#142746]'
                          : 'bg-[#F5F7FB] text-black border-border hover:bg-[#EEF2F7] dark:bg-muted/40 dark:text-white'
                      )}
                    >
                      <span>{key}</span>
                      <span className="text-[10px] opacity-85 tabular-nums">
                        ({statusCounts[key] || 0})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {viewMode === 'table' ? (
              <DataTable
                data={filteredPlots}
                columns={columns}
                exportFilename="bhumione-inventory-report"
                searchPlaceholder="Filter by project, tower, status..."
              />
            ) : filteredPlots.length === 0 ? (
              <p className="py-10 text-center text-xs font-medium text-black dark:text-white">
                No units found for this status.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {filteredPlots.map((r) => {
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
                        <div className="flex items-center justify-between gap-2">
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
                        <p className="text-[11px] font-semibold text-black dark:text-white truncate">
                          {r.property?.projectName || '\u2014'}
                        </p>
                        <p className="text-[11px] font-medium text-black dark:text-white truncate">
                          {r.tower?.towerName || '\u2014'}
                        </p>
                      </div>

                      <div
                        className={cn(
                          'pt-2 border-t flex items-center justify-between gap-2 text-[11px]',
                          tile.divider
                        )}
                      >
                        <span className="font-medium text-black dark:text-white truncate">
                          {r.unitCategory?.name || 'Unit'}
                          {r.unitCategory?.superArea
                            ? ` • ${r.unitCategory.superArea} Sq.Ft`
                            : ''}
                        </span>
                        <span className="font-extrabold text-black dark:text-white tabular-nums shrink-0">
                          {'\u20B9'}
                          {Number(r.unitCategory?.totalCost || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
