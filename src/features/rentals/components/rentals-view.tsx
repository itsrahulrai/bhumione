"use client";

import { KeyRound, Wrench } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import type { LeaseRecord, MaintenanceTicket } from "@/types/real-estate";
import { formatINRFull } from "@/lib/formatters";

const LEASES: LeaseRecord[] = [
  {
    id: "LSE-01",
    propertyTitle: "One Horizon Suite 904",
    tenantName: "Apex FinTech Pvt Ltd",
    landlordName: "HBS Commercial Trust",
    monthlyRent: 325000,
    deposit: 1950000,
    endDate: "31 Mar 2028",
    rentStatus: "Paid",
  },
  {
    id: "LSE-02",
    propertyTitle: "Lotus Boulevard · Shop 12",
    tenantName: "Brew & Bean Cafe",
    landlordName: "Aarav Holdings",
    monthlyRent: 145000,
    deposit: 725000,
    endDate: "15 Aug 2027",
    rentStatus: "Due Soon",
  },
];

const TICKETS: MaintenanceTicket[] = [
  {
    id: "MNT-11",
    propertyTitle: "One Horizon Suite 904",
    issue: "HVAC chiller pressure check",
    vendor: "CoolTech Services",
    priority: "Urgent",
    status: "In Progress",
  },
  {
    id: "MNT-12",
    propertyTitle: "Lotus Boulevard · Shop 12",
    issue: "Smart meter calibration",
    vendor: "Metro Electricals",
    priority: "Normal",
    status: "Open",
  },
];

export function RentalsView() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Property Management"
        title="Rentals, Leases & Maintenance"
        description="Manage active lease agreements, rent schedules, security deposits, and vendor maintenance tickets."
      />

      <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <Card>
          <CardContent className="p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <KeyRound size={16} className="text-[#1e5a91]" /> Active Leases
            </h2>
            <div className="space-y-3">
              {LEASES.map((l) => (
                <div
                  key={l.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900">{l.propertyTitle}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      Tenant: {l.tenantName} · Ends: {l.endDate}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-[#1e5a91]">
                      {formatINRFull(l.monthlyRent)} / mo
                    </div>
                    <Badge variant={l.rentStatus === "Paid" ? "success" : "warning"} className="mt-1">
                      {l.rentStatus}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Wrench size={16} className="text-amber-600" /> Maintenance Tickets
            </h2>
            <div className="space-y-3">
              {TICKETS.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold text-slate-900">{t.issue}</div>
                    <Badge variant={t.priority === "Urgent" ? "danger" : "info"}>
                      {t.priority}
                    </Badge>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    {t.propertyTitle} · Vendor: {t.vendor}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
