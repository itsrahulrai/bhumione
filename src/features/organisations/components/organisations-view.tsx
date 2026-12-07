"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import { INITIAL_ORGANISATIONS } from "@/features/agents/data/agents-data";
import { formatINRFull } from "@/lib/formatters";

export function OrganisationsView() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Multi-Tenant SaaS"
        title="Organisations & Branches"
        description="Manage onboarded builders, real estate agencies, subscriptions, and seat usage."
      />

      <Card>
        <div className="overflow-x-auto p-5">
          <table className="w-full min-w-[740px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="pb-3">Organisation</th>
                <th className="pb-3">City</th>
                <th className="pb-3">Plan</th>
                <th className="pb-3">Users</th>
                <th className="pb-3">Properties</th>
                <th className="pb-3">MRR</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {INITIAL_ORGANISATIONS.map((org) => (
                <tr key={org.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`grid h-9 w-9 place-items-center rounded-lg text-[10px] font-bold ${org.color}`}
                      >
                        {org.initials}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-900">{org.name}</div>
                        <div className="text-[11px] text-slate-400">{org.type}</div>
                      </div>
                    </div>
                  </td>
                  <td className="text-xs text-slate-600">{org.city}</td>
                  <td className="text-xs font-medium text-slate-700">{org.plan}</td>
                  <td className="text-xs text-slate-600">{org.users}</td>
                  <td className="text-xs text-slate-600">{org.properties}</td>
                  <td className="text-xs font-semibold text-slate-900">
                    {formatINRFull(org.mrr)}
                  </td>
                  <td>
                    <Badge
                      variant={
                        org.status === "Active"
                          ? "success"
                          : org.status === "Trial"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {org.status}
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
