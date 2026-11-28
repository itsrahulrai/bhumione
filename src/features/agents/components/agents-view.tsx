"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import { INITIAL_AGENTS } from "../data/agents-data";
import { formatINRCompact } from "@/lib/formatters";

export function AgentsView() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Team & Brokerage"
        title="Agents & Sales Team"
        description="Track agent listings, deal closures, conversion rates, and branch performance."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {INITIAL_AGENTS.map((agent) => (
          <Card key={agent.id} className="hover:shadow-md">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-[#e3edf7] text-xs font-bold text-[#1e5a91]">
                    {agent.initials}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{agent.name}</div>
                    <div className="text-[11px] text-slate-400">{agent.role}</div>
                  </div>
                </div>
                <Badge variant={agent.status === "Active" ? "success" : "warning"}>
                  {agent.status}
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <div className="text-[10px] text-slate-400">REVENUE</div>
                  <div className="mt-0.5 font-bold text-[#1e5a91]">
                    {formatINRCompact(agent.revenueGenerated)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">CONVERSION</div>
                  <div className="mt-0.5 font-bold text-slate-900">{agent.conversionRate}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">DEALS CLOSED</div>
                  <div className="mt-0.5 font-semibold text-slate-800">{agent.dealsClosed}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">LISTINGS</div>
                  <div className="mt-0.5 font-semibold text-slate-800">{agent.activeListings}</div>
                </div>
              </div>

              <div className="mt-3 text-[11px] text-slate-500">
                Branch: <span className="font-medium text-slate-700">{agent.branch}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
