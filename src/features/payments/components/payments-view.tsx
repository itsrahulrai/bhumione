"use client";

import { useState } from "react";
import { Download, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { INITIAL_PAYMENTS } from "../data/payments-data";
import type { PaymentRecord, PaymentStatus } from "@/types/real-estate";
import { exportToCSV, formatINRCompact } from "@/lib/formatters";

const PAY_BADGE: Record<PaymentStatus, "success" | "warning" | "danger"> = {
  Paid: "success",
  Pending: "warning",
  Overdue: "danger",
};

export function PaymentsView() {
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const filtered = payments.filter(
    (p) => statusFilter === "All" || p.status === statusFilter
  );

  const markPaid = (id: string) => {
    setPayments((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, status: "Paid", paidDate: "Today" } : p
      )
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Billing & Milestones"
        title="Payments & Invoices"
        description="Track booking tokens, construction-linked milestones, and overdue collections."
        actions={
          <Button
            variant="outline"
            onClick={() =>
              exportToCSV(
                filtered.map((p) => ({
                  Invoice: p.invoiceNo,
                  Client: p.clientName,
                  Property: p.propertyTitle,
                  Milestone: p.milestone,
                  Amount_INR: p.amount,
                  Due_Date: p.dueDate,
                  Status: p.status,
                })),
                "bhumi-one-payments"
              )
            }
          >
            <Download size={14} /> Export Ledger
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {["All", "Paid", "Pending", "Overdue"].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              statusFilter === st
                ? "bg-[#0f233c] text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <Card>
        <div className="overflow-x-auto p-5">
          <table className="w-full min-w-[780px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="pb-3">Invoice</th>
                <th className="pb-3">Client &amp; Property</th>
                <th className="pb-3">Milestone</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Due Date</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-3.5 text-xs font-semibold text-slate-900">
                    {p.invoiceNo}
                    <div className="text-[10px] font-normal text-slate-400">{p.method}</div>
                  </td>
                  <td>
                    <div className="text-xs font-semibold text-slate-800">{p.clientName}</div>
                    <div className="text-[11px] text-slate-400">{p.propertyTitle}</div>
                  </td>
                  <td className="text-xs text-slate-600">{p.milestone}</td>
                  <td className="text-xs font-bold text-slate-900">
                    {formatINRCompact(p.amount)}
                  </td>
                  <td className="text-xs text-slate-500">{p.dueDate}</td>
                  <td>
                    <Badge variant={PAY_BADGE[p.status]}>{p.status}</Badge>
                  </td>
                  <td className="text-right">
                    {p.status !== "Paid" ? (
                      <Button size="sm" variant="outline" onClick={() => markPaid(p.id)}>
                        <CheckCircle2 size={13} /> Mark Paid
                      </Button>
                    ) : (
                      <span className="text-[11px] text-slate-400">Settled {p.paidDate}</span>
                    )}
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
