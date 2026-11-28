"use client";

import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";

const SOURCE_ROI = [
  { source: "99acres", leads: 64, closed: 9 },
  { source: "Referral", leads: 41, closed: 11 },
  { source: "Website", leads: 38, closed: 6 },
  { source: "Meta Ads", leads: 52, closed: 4 },
  { source: "MagicBricks", leads: 29, closed: 5 },
];

const CITY_SALES = [
  { city: "Gurugram", revenueCr: 18.4 },
  { city: "Mumbai", revenueCr: 24.2 },
  { city: "Bengaluru", revenueCr: 15.8 },
  { city: "Pune", revenueCr: 9.6 },
  { city: "Noida", revenueCr: 7.4 },
];

export function AnalyticsView() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Business Intelligence"
        title="Analytics & Reports"
        description="Analyze lead source ROI, city-wise sales velocity, and conversion performance."
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <div className="px-5 pt-5">
            <h2 className="text-sm font-semibold text-slate-900">Lead Source ROI</h2>
            <p className="mt-0.5 text-xs text-slate-400">Total inquiries vs. closed deals</p>
          </div>
          <CardContent className="h-[290px] pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SOURCE_ROI} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#edf1f5" vertical={false} />
                <XAxis dataKey="source" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
                <Bar dataKey="leads" name="Leads" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="closed" name="Closed Won" fill="#1e5a91" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <div className="px-5 pt-5">
            <h2 className="text-sm font-semibold text-slate-900">City-wise Sales (₹ Cr)</h2>
            <p className="mt-0.5 text-xs text-slate-400">Closed &amp; booked inventory value by region</p>
          </div>
          <CardContent className="h-[290px] pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CITY_SALES} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#edf1f5" vertical={false} />
                <XAxis dataKey="city" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
                <Bar dataKey="revenueCr" name="Sales (₹ Cr)" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
