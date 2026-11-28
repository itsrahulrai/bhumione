"use client";

import { FileCheck2, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import type { DocumentItem } from "@/types/real-estate";

const DOCUMENTS: DocumentItem[] = [
  {
    id: "DOC-01",
    title: "HARERA Registration Certificate",
    category: "RERA Approval",
    linkedTo: "Skyview Residency · Tower A",
    expiryDate: "31 Dec 2028",
    status: "Verified",
  },
  {
    id: "DOC-02",
    title: "Exclusive Sales Mandate (Signed)",
    category: "Ownership Mandate",
    linkedTo: "Emerald Greens · Villa 14",
    expiryDate: "15 Dec 2026",
    status: "Expiring Soon",
  },
  {
    id: "DOC-03",
    title: "Buyer KYC & PAN/Aadhaar Consent",
    category: "KYC",
    linkedTo: "Rajesh Sharma (DL-901)",
    expiryDate: "DPDP Retained",
    status: "Verified",
  },
  {
    id: "DOC-04",
    title: "Commercial Lease Agreement Draft",
    category: "Sale Agreement",
    linkedTo: "One Horizon Suite 904",
    expiryDate: "Pending Sign",
    status: "Pending",
  },
];

export function DocumentsView() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Legal, RERA & DPDP"
        title="Documents, KYC & Compliance"
        description="Versioned legal documents, RERA approvals, mandate expiry alerts, and DPDP consent records."
      />

      <Card>
        <div className="overflow-x-auto p-5">
          <table className="w-full min-w-[700px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="pb-3">Document</th>
                <th className="pb-3">Category</th>
                <th className="pb-3">Linked Record</th>
                <th className="pb-3">Validity / Expiry</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {DOCUMENTS.map((doc) => (
                <tr key={doc.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                        <FileCheck2 size={15} />
                      </div>
                      <span className="text-xs font-semibold text-slate-900">{doc.title}</span>
                    </div>
                  </td>
                  <td className="text-xs text-slate-600">{doc.category}</td>
                  <td className="text-xs text-slate-700">{doc.linkedTo}</td>
                  <td className="text-xs text-slate-500">{doc.expiryDate}</td>
                  <td>
                    <Badge
                      variant={
                        doc.status === "Verified"
                          ? "success"
                          : doc.status === "Expiring Soon"
                          ? "warning"
                          : "info"
                      }
                    >
                      {doc.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="flex items-center gap-3 p-4">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-[#1e5a91]">
          <ShieldCheck size={18} />
        </div>
        <div className="text-xs text-slate-600">
          <strong className="text-slate-900">Indian DPDP &amp; RERA Guardrails:</strong> Private
          S3-compatible bucket with signed URLs, download audit logs, and explicit consent tracking.
        </div>
      </Card>
    </div>
  );
}
