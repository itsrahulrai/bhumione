"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Users,
  Handshake,
  IndianRupee,
  Download,
  ArrowRight,
  CheckCircle2,
  CalendarClock,
  ShieldCheck,
  Activity,
  MapPin,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import {
  OVERVIEW_KPIS,
  REVENUE_SERIES,
  INVENTORY_MIX,
  LEAD_FUNNEL,
  type DateRangeKey,
} from "../data/overview-data";
import { exportToCSV, formatINRCompact } from "@/lib/formatters";
import { INITIAL_DEALS } from "@/features/deals/data/deals-data";
import { INITIAL_VISITS } from "@/features/visits/data/visits-data";

interface KpiCardProps {
  title: string;
  value: string;
  change: string;
  note: string;
  icon: React.ElementType;
  tone: string;
}

function KpiCard({ title, value, change, note, icon: Icon, tone }: KpiCardProps) {
  return (
    <Card className="hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
            <Icon size={19} />
          </div>
          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
            <ArrowUpRight size={13} />
            {change}
          </span>
        </div>
        <div className="mt-4 text-xs font-medium text-slate-500">{title}</div>
        <div className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          {value}
        </div>
        <div className="mt-1 text-[11px] text-slate-400">{note}</div>
      </CardContent>
    </Card>
  );
}

export function OverviewClient() {
  const [range, setRange] = useState<DateRangeKey>("30D");
  const [chartType, setChartType] = useState<"area" | "bar">("area");

  const kpi = OVERVIEW_KPIS[range];
  const chartData = REVENUE_SERIES[range];

  const handleExport = () => {
    exportToCSV(
      chartData.map((row) => ({
        Period: row.period,
        Bookings_Cr: row.bookingsCr,
        Collections_Cr: row.collectionsCr,
      })),
      `bhumi-one-summary-${range.toLowerCase()}`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Saturday, 28 November 2026"
        title="Executive Real Estate Overview"
        description="Monitor portfolio inventory, active deals, site visits, and collections across BHUMI ONE."
        actions={
          <>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
              {(["7D", "30D", "90D", "1Y"] as DateRangeKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setRange(key)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    range === key
                      ? "bg-[#0f233c] text-white"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
            <Button variant="outline" onClick={handleExport}>
              <Download size={14} />
              Export CSV
            </Button>
          </>
        }
      />

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Portfolio Inventory"
          value={kpi.inventoryValue}
          change={kpi.inventoryChange}
          note={kpi.inventoryCount}
          icon={Building2}
          tone="bg-blue-50 text-[#1e5a91]"
        />
        <KpiCard
          title="Active Deals Pipeline"
          value={kpi.pipelineValue}
          change={kpi.pipelineChange}
          note={kpi.pipelineDeals}
          icon={Handshake}
          tone="bg-violet-50 text-violet-700"
        />
        <KpiCard
          title="Revenue Collections"
          value={kpi.collections}
          change={kpi.collectionsChange}
          note={`Verified inflows (${range})`}
          icon={IndianRupee}
          tone="bg-emerald-50 text-emerald-700"
        />
        <KpiCard
          title="Qualified Leads"
          value={kpi.leadsCount}
          change={kpi.leadsChange}
          note={kpi.visitsCount}
          icon={Users}
          tone="bg-amber-50 text-amber-700"
        />
      </div>

      {/* Charts & Inventory Mix */}
      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Bookings vs. Collections (₹ Cr)
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Deal booking value compared against realized milestone collections
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
                <button
                  onClick={() => setChartType("area")}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    chartType === "area" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                  }`}
                >
                  Area
                </button>
                <button
                  onClick={() => setChartType("bar")}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    chartType === "bar" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                  }`}
                >
                  Bar
                </button>
              </div>
            </div>
          </div>

          <CardContent className="h-[290px] p-3 pt-4 sm:p-5">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "area" ? (
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="bookingsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1e5a91" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#1e5a91" stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="collectionsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#edf1f5" vertical={false} />
                  <XAxis
                    dataKey="period"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #e2e8f0",
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="bookingsCr"
                    name="Bookings (₹ Cr)"
                    stroke="#1e5a91"
                    strokeWidth={2.5}
                    fill="url(#bookingsFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="collectionsCr"
                    name="Collections (₹ Cr)"
                    stroke="#10b981"
                    strokeWidth={2.2}
                    fill="url(#collectionsFill)"
                  />
                </AreaChart>
              ) : (
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke="#edf1f5" vertical={false} />
                  <XAxis
                    dataKey="period"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #e2e8f0",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="bookingsCr" name="Bookings (₹ Cr)" fill="#1e5a91" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="collectionsCr" name="Collections (₹ Cr)" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <div className="flex items-center justify-between px-5 pt-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Inventory Mix</h2>
              <p className="mt-0.5 text-xs text-slate-400">248 units across 4 asset classes</p>
            </div>
            <Link href="/properties" className="text-xs font-semibold text-[#1e5a91] hover:underline">
              Manage
            </Link>
          </div>
          <CardContent className="space-y-4 pt-5">
            {INVENTORY_MIX.map((item) => (
              <div key={item.label}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{item.label}</span>
                  <span className="text-slate-500">
                    <strong className="text-slate-800">{item.units}</strong> ({item.value})
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">78.4%</span> of total inventory is
              RERA-verified &amp; ready for booking.
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Deals + Lead Funnel + Upcoming Visits */}
      <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <Card>
          <div className="flex items-center justify-between px-5 pt-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Recent Deals &amp; Bookings</h2>
              <p className="mt-0.5 text-xs text-slate-400">Latest unit reservations and agreements</p>
            </div>
            <Link
              href="/deals"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e5a91] hover:underline"
            >
              View all <ArrowRight size={13} />
            </Link>
          </div>
          <div className="overflow-x-auto px-5 pb-4 pt-4">
            <table className="w-full min-w-[580px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-3">Property &amp; Buyer</th>
                  <th className="pb-3">Deal Value</th>
                  <th className="pb-3">Collected</th>
                  <th className="pb-3">Stage</th>
                </tr>
              </thead>
              <tbody>
                {INITIAL_DEALS.slice(0, 4).map((deal) => (
                  <tr key={deal.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3">
                      <div className="text-xs font-semibold text-slate-800">{deal.propertyTitle}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {deal.buyerName} · Agent: {deal.agentName}
                      </div>
                    </td>
                    <td className="text-xs font-semibold text-slate-800">
                      {formatINRCompact(deal.dealValue)}
                    </td>
                    <td className="text-xs text-slate-600">
                      {formatINRCompact(deal.collectedAmount)}
                    </td>
                    <td>
                      <Badge
                        variant={
                          deal.status === "Registered"
                            ? "success"
                            : deal.status === "Cancelled"
                            ? "danger"
                            : "info"
                        }
                      >
                        {deal.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between px-5 pt-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Lead Conversion Funnel</h2>
                <p className="mt-0.5 text-xs text-slate-400">Pipeline stage drop-off</p>
              </div>
              <Link href="/leads" className="text-xs font-semibold text-[#1e5a91] hover:underline">
                Open CRM
              </Link>
            </div>
            <CardContent className="space-y-3 pt-4">
              {LEAD_FUNNEL.map((step) => (
                <div key={step.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">{step.stage}</span>
                    <span className="font-semibold text-slate-800">
                      {step.count} <span className="text-slate-400">({step.pct}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${step.color}`}
                      style={{ width: `${step.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <div className="flex items-center justify-between px-5 pt-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Upcoming Site Visits</h2>
                <p className="mt-0.5 text-xs text-slate-400">Next scheduled client tours</p>
              </div>
              <Link href="/visits" className="text-xs font-semibold text-[#1e5a91] hover:underline">
                Schedule
              </Link>
            </div>
            <CardContent className="space-y-3 pt-4">
              {INITIAL_VISITS.slice(0, 3).map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-slate-800">
                      {v.clientName} · {v.propertyTitle}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={11} />
                        {v.location}
                      </span>
                      <span>· {v.time}</span>
                    </div>
                  </div>
                  <Badge variant={v.status === "Completed" ? "success" : "warning"}>
                    {v.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Status Strip */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="flex items-center gap-3.5 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck size={19} />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-800">RERA &amp; Compliance Verified</div>
            <div className="mt-0.5 text-[11px] text-slate-400">All 248 active units audited</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600">
            <CalendarClock size={19} />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-800">9 Site Visits Today</div>
            <div className="mt-0.5 text-[11px] text-slate-400">6 confirmed · 3 pending call</div>
          </div>
        </Card>
        <Card className="flex items-center gap-3.5 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-[#1e5a91]">
            <Activity size={19} />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-800">Platform Uptime · 99.98%</div>
            <div className="mt-0.5 text-[11px] text-slate-400">CRM, Payment &amp; Portal sync healthy</div>
          </div>
        </Card>
      </div>
    </div>
  );
}
