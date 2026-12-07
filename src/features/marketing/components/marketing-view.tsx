"use client";

import { useState } from "react";
import { Megaphone } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import type { CampaignItem } from "@/types/real-estate";
import { formatINRFull } from "@/lib/formatters";

const INITIAL_CAMPAIGNS: CampaignItem[] = [
  { id: "CMP-01", name: "Gurugram Luxury Launch Q4", channel: "Meta Ads", budget: 250000, leads: 142, conversions: 9, status: "Active" },
  { id: "CMP-02", name: "99acres Featured Skyview", channel: "99acres", budget: 180000, leads: 96, conversions: 11, status: "Active" },
  { id: "CMP-03", name: "Noida Expressway Search", channel: "Google Search", budget: 120000, leads: 64, conversions: 5, status: "Active" },
  { id: "CMP-04", name: "Diwali Investor Broadcast", channel: "WhatsApp", budget: 45000, leads: 58, conversions: 7, status: "Paused" },
];

export function MarketingView() {
  const [campaigns] = useState<CampaignItem[]>(INITIAL_CAMPAIGNS);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lead Generation & UTM"
        title="Marketing & Campaigns"
        description="Track portal listings, Meta/Google ad spend, cost per lead (CPL), and conversion attribution."
      />

      <Card>
        <div className="overflow-x-auto p-5">
          <table className="w-full min-w-[740px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="pb-3">Campaign</th>
                <th className="pb-3">Channel</th>
                <th className="pb-3">Budget</th>
                <th className="pb-3">Leads</th>
                <th className="pb-3">Cost / Lead</th>
                <th className="pb-3">Closed</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-amber-600">
                        <Megaphone size={15} />
                      </div>
                      <span className="text-xs font-semibold text-slate-900">{c.name}</span>
                    </div>
                  </td>
                  <td className="text-xs text-slate-600">{c.channel}</td>
                  <td className="text-xs font-semibold text-slate-800">{formatINRFull(c.budget)}</td>
                  <td className="text-xs text-slate-700">{c.leads}</td>
                  <td className="text-xs text-slate-600">
                    {formatINRFull(Math.round(c.budget / c.leads))}
                  </td>
                  <td className="text-xs font-bold text-emerald-700">{c.conversions}</td>
                  <td>
                    <Badge variant={c.status === "Active" ? "success" : "neutral"}>
                      {c.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
