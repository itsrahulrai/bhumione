'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  UserCheck,
  IndianRupee,
  ShieldCheck,
  Search,
  Building2,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  LayoutGrid,
  Table2,
  Sparkles,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatStrip } from '@/components/ui/stat-strip';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { apiFetch } from '@/lib/api';
import { cn } from '@/lib/utils';

interface CustomerItem {
  id: number;
  name: string;
  mobile: string;
  email: string;
  address?: string;
  city: string;
  state: string;
  pincode?: string;
  dob?: string;
  agentname: string;
  panno: string;
  plotNumber: number;
  createdAt: string;
  plot: {
    id: number;
    plotName: string;
    status: string;
    property: { projectName: string } | null;
    tower: { towerName: string } | null;
    unitCategory: { name: string; totalCost: string; superArea?: string } | null;
  } | null;
  enquiry?: {
    id: number;
    sourceOfInquiry: string;
    budget: string;
    histories?: Array<{ id: number }>;
  } | null;
}

export default function CustomersPage() {
  const router = useRouter();
  const [items, setItems] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'leads' | 'direct' | 'kyc_pending'>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  useEffect(() => {
    apiFetch<CustomerItem[]>('/bookings')
      .then((data) => setItems(data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((c) => {
      if (filter === 'leads' && !c.enquiry) return false;
      if (filter === 'direct' && !!c.enquiry) return false;
      if (filter === 'kyc_pending' && !!(c.panno && c.dob)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.mobile.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q) ||
        (c.plot?.plotName || '').toLowerCase().includes(q) ||
        (c.plot?.property?.projectName || '').toLowerCase().includes(q)
      );
    });
  }, [items, search, filter]);

  const totalDealValue = useMemo(
    () =>
      items.reduce(
        (sum, c) =>
          sum + Number(c.plot?.unitCategory?.totalCost || c.enquiry?.budget || 0),
        0
      ),
    [items]
  );

  const kycCompleteCount = useMemo(
    () => items.filter((c) => Boolean(c.panno && c.dob)).length,
    [items]
  );

  const convertedCount = useMemo(
    () => items.filter((c) => Boolean(c.enquiry)).length,
    [items]
  );

  const columns: DataTableColumn<CustomerItem>[] = [
    {
      key: 'name',
      header: 'Customer',
      sortable: true,
      sortValue: (r) => r.name,
      render: (r) => (
        <div>
          <Link
            href={`/dashboard/customers/${r.id}`}
            className="font-bold text-[#142746] dark:text-white hover:text-[#F28C00] transition-colors"
          >
            {r.name}
          </Link>
          <p className="text-[11px] text-black dark:text-slate-300 tabular-nums">
            {r.mobile} · {r.email}
          </p>
        </div>
      ),
    },
    {
      key: 'unit',
      header: 'Allotted Unit',
      render: (r) => (
        <div>
          <p className="font-bold text-[#142746] dark:text-[#F28C00]">
            {r.plot?.plotName || `Unit #${r.plotNumber}`}
          </p>
          <p className="text-[11px] text-black dark:text-slate-300">
            {r.plot?.property?.projectName || '\u2014'}
          </p>
        </div>
      ),
    },
    {
      key: 'value',
      header: 'Deal Value',
      sortable: true,
      sortValue: (r) => Number(r.plot?.unitCategory?.totalCost || r.enquiry?.budget || 0),
      render: (r) => (
        <span className="font-extrabold text-black dark:text-white tabular-nums">
          {'\u20B9'}
          {Number(r.plot?.unitCategory?.totalCost || r.enquiry?.budget || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'kyc',
      header: 'KYC Status',
      render: (r) =>
        r.panno && r.dob ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            Verified
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
            Pending
          </span>
        ),
    },
    {
      key: 'actions',
      header: 'Profile',
      render: (r) => (
        <Button size="sm" variant="outline" onClick={() => router.push(`/dashboard/customers/${r.id}`)}>
          Open 360°
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  return (
    <AdminShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#142746] dark:text-white">
              Customers
            </h1>
            <p className="text-xs text-black dark:text-slate-300 mt-0.5">
              Dedicated 360° customer workspace — info, KYC, payments, ledger & lead history
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition-colors',
                  viewMode === 'cards' ? 'bg-[#142746] text-white' : 'text-black dark:text-white'
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Cards
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition-colors',
                  viewMode === 'table' ? 'bg-[#142746] text-white' : 'text-black dark:text-white'
                )}
              >
                <Table2 className="h-3.5 w-3.5" />
                Table
              </button>
            </div>
            <Link href="/dashboard/enquiries">
              <Button size="sm" variant="outline">
                Convert from Leads
              </Button>
            </Link>
          </div>
        </div>

        <StatStrip
          items={[
            { label: 'Total Customers', value: items.length, sub: 'Active buyers', icon: Users, tone: 'navy' },
            {
              label: 'Total Deal Value',
              value: `\u20B9${(totalDealValue / 100000).toFixed(1)} L`,
              sub: 'Booked portfolio',
              icon: IndianRupee,
              tone: 'emerald',
            },
            {
              label: 'From Leads',
              value: convertedCount,
              sub: 'CRM converted',
              icon: Sparkles,
              tone: 'orange',
            },
            {
              label: 'KYC Complete',
              value: `${kycCompleteCount}/${items.length}`,
              sub: 'PAN & DOB verified',
              icon: ShieldCheck,
              tone: 'navy',
            },
          ]}
        />

        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search customer name, mobile, project, unit..."
                  className="pl-9 h-9 text-xs"
                />
              </div>

              <div className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-800 p-1">
                {(
                  [
                    { key: 'all', label: `All (${items.length})` },
                    { key: 'leads', label: `Converted Leads (${convertedCount})` },
                    { key: 'direct', label: `Direct (${items.length - convertedCount})` },
                    { key: 'kyc_pending', label: `KYC Pending (${items.length - kycCompleteCount})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setFilter(t.key)}
                    className={cn(
                      'rounded-md px-2.5 py-1 text-[11px] font-bold transition-all',
                      filter === t.key
                        ? 'bg-[#142746] text-white shadow-xs'
                        : 'text-black hover:bg-white dark:text-white'
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="py-12 text-center text-xs font-semibold text-black dark:text-white">
                Loading customers...
              </div>
            ) : viewMode === 'table' ? (
              <DataTable
                data={filtered}
                columns={columns}
                exportFilename="bhumione-customers"
                searchPlaceholder="Filter table..."
              />
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center text-xs font-semibold text-black dark:text-white border border-dashed border-slate-200 rounded-lg">
                No customers match your filter. Convert a lead from Sales Inquiry to see them here.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filtered.map((c) => {
                  const initials = c.name
                    .split(' ')
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase();
                  const dealVal = Number(c.plot?.unitCategory?.totalCost || c.enquiry?.budget || 0);
                  const kycReady = Boolean(c.panno && c.dob);

                  return (
                    <div
                      key={c.id}
                      onClick={() => router.push(`/dashboard/customers/${c.id}`)}
                      className="group cursor-pointer rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 hover:border-[#142746] hover:shadow-md transition-all space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-[#142746] to-[#24569A] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                            {initials || 'C'}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-extrabold text-black dark:text-white truncate group-hover:text-[#24569A]">
                              {c.name}
                            </h3>
                            <p className="text-[11px] font-semibold text-black dark:text-slate-300">
                              Customer #{c.id}
                              {c.enquiry ? ` · Lead #${c.enquiry.id}` : ''}
                            </p>
                          </div>
                        </div>
                        <span
                          className={cn(
                            'rounded-full border px-2 py-0.5 text-[10px] font-bold shrink-0',
                            kycReady
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                          )}
                        >
                          {kycReady ? 'KYC Ready' : 'KYC Pending'}
                        </span>
                      </div>

                      <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 px-3 py-2 flex items-center justify-between text-xs">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase text-black dark:text-slate-300 flex items-center gap-1">
                            <Building2 className="h-3 w-3 text-[#F28C00]" />
                            {c.plot?.property?.projectName || 'Project'}
                          </p>
                          <p className="font-bold text-black dark:text-white truncate">
                            {c.plot?.plotName || `Unit #${c.plotNumber}`}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[10px] font-bold uppercase text-black dark:text-slate-300">
                            Deal Value
                          </p>
                          <p className="font-extrabold text-black dark:text-white tabular-nums">
                            {dealVal ? `\u20B9${dealVal.toLocaleString('en-IN')}` : '\u2014'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1 text-[11px] font-medium text-black dark:text-slate-200">
                        <p className="flex items-center gap-1.5 tabular-nums">
                          <Phone className="h-3 w-3 text-emerald-600" />
                          {c.mobile}
                        </p>
                        <p className="flex items-center gap-1.5 truncate">
                          <Mail className="h-3 w-3 text-[#24569A]" />
                          {c.email || '\u2014'}
                        </p>
                        <p className="flex items-center gap-1.5 truncate">
                          <MapPin className="h-3 w-3 text-[#F28C00]" />
                          {[c.city, c.state].filter(Boolean).join(', ') || '\u2014'}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-bold text-[#142746] dark:text-[#F28C00]">
                        <span className="flex items-center gap-1">
                          <UserCheck className="h-3.5 w-3.5" />
                          {c.agentname || 'Direct'}
                        </span>
                        <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                          Open Full Profile <ArrowRight className="h-3.5 w-3.5" />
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
