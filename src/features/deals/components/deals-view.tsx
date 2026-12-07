"use client";

import { useState } from "react";
import { Plus, Handshake } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/layout/page-header";
import { INITIAL_DEALS } from "../data/deals-data";
import type { Deal, DealStatus } from "@/types/real-estate";
import { formatINRCompact } from "@/lib/formatters";

const STATUS_BADGE: Record<DealStatus, "success" | "warning" | "info" | "danger"> = {
  Registered: "success",
  "Agreement Signed": "info",
  "Loan Processing": "warning",
  "Token Paid": "warning",
  Cancelled: "danger",
};

export function DealsView() {
  const [deals, setDeals] = useState<Deal[]>(INITIAL_DEALS);
  const [open, setOpen] = useState(false);
  const [propertyTitle, setPropertyTitle] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [dealCrores, setDealCrores] = useState("2.5");
  const [tokenLakhs, setTokenLakhs] = useState("10");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyTitle.trim() || !buyerName.trim()) return;
    const token = Number(tokenLakhs || 5) * 100_000;
    const newDeal: Deal = {
      id: `DL-${900 + deals.length + 1}`,
      propertyTitle: propertyTitle.trim(),
      propertyId: "PROP-NEW",
      buyerName: buyerName.trim(),
      buyerPhone: "+91 98100 00000",
      agentName: "Priya Nair",
      dealValue: Number(dealCrores || 1) * 10_000_000,
      tokenPaid: token,
      collectedAmount: token,
      status: "Token Paid",
      closingDate: "30 Dec 2026",
    };
    setDeals([newDeal, ...deals]);
    setPropertyTitle("");
    setBuyerName("");
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Bookings & Closings"
        title="Deals & Agreements"
        description="Monitor token amounts, payment collection progress, and registration timelines."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus size={15} /> New Booking
          </Button>
        }
      />

      <Card>
        <div className="overflow-x-auto p-5">
          <table className="w-full min-w-[780px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="pb-3">Deal ID &amp; Property</th>
                <th className="pb-3">Buyer</th>
                <th className="pb-3">Deal Value</th>
                <th className="pb-3">Collection Progress</th>
                <th className="pb-3">Closing Date</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {deals.map((d) => {
                const pct = Math.min(100, Math.round((d.collectedAmount / d.dealValue) * 100));
                return (
                  <tr key={d.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-[#1e5a91]">
                          <Handshake size={15} />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-slate-900">
                            {d.propertyTitle}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {d.id} · Agent: {d.agentName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="text-xs text-slate-700">
                      <div className="font-medium">{d.buyerName}</div>
                      <div className="text-[11px] text-slate-400">{d.buyerPhone}</div>
                    </td>
                    <td className="text-xs font-bold text-slate-900">
                      {formatINRCompact(d.dealValue)}
                    </td>
                    <td className="w-48 pr-4">
                      <div className="mb-1 flex justify-between text-[11px]">
                        <span className="font-medium text-slate-700">
                          {formatINRCompact(d.collectedAmount)}
                        </span>
                        <span className="text-slate-400">{pct}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td className="text-xs text-slate-600">{d.closingDate}</td>
                    <td>
                      <Badge variant={STATUS_BADGE[d.status]}>{d.status}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Create New Booking"
        subtitle="Record a token booking for a property unit"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Property Unit *
            </label>
            <Input
              required
              value={propertyTitle}
              onChange={(e) => setPropertyTitle(e.target.value)}
              placeholder="e.g. Aurelia Crest · 3 BHK Sky Deck"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Buyer Name *
            </label>
            <Input
              required
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="Buyer full name"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Deal Value (₹ Cr)
              </label>
              <Input
                type="number"
                step="0.1"
                value={dealCrores}
                onChange={(e) => setDealCrores(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Token Paid (₹ Lakhs)
              </label>
              <Input
                type="number"
                value={tokenLakhs}
                onChange={(e) => setTokenLakhs(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Booking</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
