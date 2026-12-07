'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Pencil,
  Trash2,
  Layers,
  Building2,
  Grid3X3,
  IndianRupee,
  CheckCircle2,
  Clock,
  Hammer,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatStrip } from '@/components/ui/stat-strip';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import { cn } from '@/lib/utils';

interface PropertyItem {
  id: number;
  projectName: string;
  projectType: string;
  status: string;
  reraNumber: string;
  locality: string;
  totalCost: string;
  totalArea: string;
  totalFlats: string;
  totalTower: string | null;
  city: { city: string };
  state: { name: string };
  _count: { towers: number; plots: number; enquiries: number };
}

export default function PropertiesPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<PropertyItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const data = await apiFetch<PropertyItem[]>('/properties');
      setItems(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Delete "${name}" and all its towers/units?`)) return;
    try {
      await apiFetch(`/properties/${id}`, { method: 'DELETE' });
      toast({ title: 'Project Deleted', description: `${name} was removed.` });
      load();
    } catch (e) {
      toast({ title: 'Delete Failed', description: (e as Error).message, type: 'error' });
    }
  }

  const columns: DataTableColumn<PropertyItem>[] = [
    {
      key: 'id',
      header: 'ID',
      sortable: true,
      sortValue: (r) => r.id,
      exportValue: (r) => r.id,
      render: (r) => <span className="font-mono text-xs font-bold text-black dark:text-white">#{r.id}</span>,
    },
    {
      key: 'projectName',
      header: 'Project Name',
      sortable: true,
      sortValue: (r) => r.projectName,
      exportValue: (r) => r.projectName,
      render: (r) => (
        <div>
          <Link
            href={`/dashboard/properties/${r.id}`}
            className="font-bold text-black dark:text-white hover:text-amber-600 transition-colors"
          >
            {r.projectName}
          </Link>
          <p className="text-xs font-medium text-black dark:text-slate-200">
            {r.locality}, {r.city?.city}
          </p>
        </div>
      ),
    },
    {
      key: 'totalTower',
      header: 'Total Tower',
      sortable: true,
      sortValue: (r) => Number(r.totalTower || r._count?.towers || 0),
      exportValue: (r) => r.totalTower || r._count?.towers || 0,
      render: (r) => (
        <span className="font-bold text-black dark:text-white tabular-nums">
          {r.totalTower || r._count?.towers || 0}
        </span>
      ),
    },
    {
      key: 'projectType',
      header: 'Project Type',
      sortable: true,
      sortValue: (r) => r.projectType,
      exportValue: (r) => r.projectType,
      render: (r) => <span className="font-semibold text-black dark:text-white">{r.projectType}</span>,
    },
    {
      key: 'totalCost',
      header: 'Total Cost',
      sortable: true,
      sortValue: (r) => Number(r.totalCost || 0),
      exportValue: (r) => Number(r.totalCost || 0).toFixed(2),
      render: (r) => (
        <span className="font-bold text-black dark:text-white tabular-nums">
          {'\u20B9'}{Number(r.totalCost || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'totalArea',
      header: 'Total Area',
      sortable: true,
      sortValue: (r) => Number(r.totalArea || 0),
      exportValue: (r) => r.totalArea,
      render: (r) => <span className="font-semibold text-black dark:text-white tabular-nums">{r.totalArea} Sq.Ft</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (r) => r.status,
      exportValue: (r) => r.status,
      render: (r) => {
        const key = r.status;
        const label = key
          .replace(/_/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());

        const meta =
          key === 'completed'
            ? {
                cls: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700/60',
                icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />,
              }
            : key === 'in_progress'
            ? {
                cls: 'bg-amber-50 text-[#9A3412] border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700/60',
                icon: <Clock className="h-3.5 w-3.5 text-[#D97706] dark:text-amber-400 shrink-0" />,
              }
            : {
                cls: 'bg-sky-50 text-[#142746] border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-700/60',
                icon: <Hammer className="h-3.5 w-3.5 text-[#24569A] dark:text-sky-400 shrink-0" />,
              };

        return (
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 text-[11px] font-bold tracking-wide leading-none whitespace-nowrap',
              meta.cls
            )}
          >
            {meta.icon}
            {label}
          </span>
        );
      },
    },
    {
      key: 'totalFlats',
      header: 'Total Flats',
      sortable: true,
      sortValue: (r) => Number(r.totalFlats || 0),
      exportValue: (r) => r.totalFlats,
      render: (r) => <span className="font-semibold tabular-nums">{r.totalFlats}</span>,
    },
    {
      key: 'action',
      header: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Link href={`/dashboard/properties/${r.id}`}>
            <Button size="icon" variant="default" title="Manage Project (7-Tab Workspace)">
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <Button
            size="icon"
            variant="destructive"
            title="Delete Project"
            onClick={() => handleDelete(r.id, r.projectName)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="rounded-lg border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-md bg-[#142746] text-[#F28C00] flex items-center justify-center shrink-0">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[#142746] dark:text-white">
                Property List
              </h1>
              <p className="text-xs text-muted-foreground">
                Manage all real estate projects, towers, unit categories, floors, flats & media
              </p>
            </div>
          </div>
          <Link href="/dashboard/properties/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Create New
            </Button>
          </Link>
        </div>

        <StatStrip
          items={[
            { label: 'Total Projects', value: items.length, sub: 'Active developments', icon: Layers, tone: 'navy' },
            { label: 'Total Towers', value: items.reduce((s, p) => s + (p._count?.towers ?? 0), 0), sub: 'Across projects', icon: Building2, tone: 'royal' },
            { label: 'Total Units', value: items.reduce((s, p) => s + (p._count?.plots ?? 0), 0), sub: 'Flats & Plots', icon: Grid3X3, tone: 'emerald' },
            {
              label: 'Portfolio Value',
              value: `₹${(items.reduce((s, p) => s + Number(p.totalCost || 0), 0) / 10000000).toFixed(1)} Cr`,
              sub: 'Estimated valuation',
              icon: IndianRupee,
              tone: 'orange',
            },
          ]}
        />

        <Card>
          <CardContent className="p-5">
            {loading ? (
              <div className="py-12 text-center text-sm text-muted-foreground">
                Loading projects...
              </div>
            ) : (
              <DataTable
                data={items}
                columns={columns}
                exportFilename="bhumione-properties"
                searchPlaceholder="Search project, locality, type..."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
