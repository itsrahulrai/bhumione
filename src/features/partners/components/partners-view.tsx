"use client";

import { Network } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import type { ChannelPartner } from "@/types/real-estate";
import { formatINRFull } from "@/lib/formatters";

const PARTNERS: ChannelPartner[] = [
  {
    id: "CP-01",
    name: "Suresh Kapoor",
    firm: "Kapoor Estates NCR",
    referralCode: "BHUMI-KAP01",
    kycStatus: "Verified",
    leadsRegistered: 28,
    commissionSlab: "2.0% Flat",
    payoutPending: 420000,
  },
  {
    id: "CP-02",
    name: "Nidhi Agarwal",
    firm: "PropBridge Advisors",
    referralCode: "BHUMI-PRB09",
    kycStatus: "Verified",
    leadsRegistered: 19,
    commissionSlab: "2.5% Tier-2",
    payoutPending: 285000,
  },
  {
    id: "CP-03",
    name: "Manish Tiwari",
    firm: "Tiwari Realty Partners",
    referralCode: "BHUMI-TIW04",
    kycStatus: "Pending",
    leadsRegistered: 7,
    commissionSlab: "1.5% Starter",
    payoutPending: 0,
  },
];

export function PartnersView() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Broker Network"
        title="Channel Partners & Commissions"
        description="Manage partner KYC, referral codes, lead protection, commission slabs, and payouts."
      />

      <Card>
        <div className="overflow-x-auto p-5">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="pb-3">Partner &amp; Firm</th>
                <th className="pb-3">Referral Code</th>
                <th className="pb-3">KYC</th>
                <th className="pb-3">Leads</th>
                <th className="pb-3">Commission Slab</th>
                <th className="pb-3">Pending Payout</th>
              </tr>
            </thead>
            <tbody>
              {PARTNERS.map((p) => (
                <tr key={p.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="grid h-8 w-8 place-items-center rounded-lg bg-violet-50 text-violet-700">
                        <Network size={15} />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-900">{p.name}</div>
                        <div className="text-[11px] text-slate-400">{p.firm}</div>
                      </div>
                    </div>
                  </td>
                  <td className="text-xs font-mono font-semibold text-slate-700">
                    {p.referralCode}
                  </td>
                  <td>
                    <Badge variant={p.kycStatus === "Verified" ? "success" : "warning"}>
                      {p.kycStatus}
                    </Badge>
                  </td>
                  <td className="text-xs text-slate-700">{p.leadsRegistered}</td>
                  <td className="text-xs text-slate-600">{p.commissionSlab}</td>
                  <td className="text-xs font-bold text-[#1e5a91]">
                    {formatINRFull(p.payoutPending)}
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
