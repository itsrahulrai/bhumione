"use client";

import { useState, useMemo } from "react";
import { Plus, Search, Phone, ArrowRight, Kanban, List, Upload, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/layout/page-header";
import { INITIAL_LEADS } from "../data/leads-data";
import { exportToCSV } from "@/lib/formatters";
import type { Lead, LeadPriority, LeadStage } from "@/types/real-estate";

const STAGES: LeadStage[] = ["New", "Contacted", "Site Visit", "Negotiation", "Closed Won"];

const PRIORITY_BADGE: Record<LeadPriority, "danger" | "warning" | "info"> = {
  Hot: "danger",
  Warm: "warning",
  Cold: "info",
};

export function LeadsView() {
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");
  const [addOpen, setAddOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkCount, setBulkCount] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [interestedIn, setInterestedIn] = useState("");
  const [budgetLakhs, setBudgetLakhs] = useState("250");
  const [priority, setPriority] = useState<LeadPriority>("Hot");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return leads.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.interestedIn.toLowerCase().includes(q) ||
        l.assignedAgent.toLowerCase().includes(q)
    );
  }, [leads, search]);

  const advanceStage = (id: string) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== id) return lead;
        const idx = STAGES.indexOf(lead.stage);
        if (idx === -1 || idx >= STAGES.length - 1) return lead;
        return { ...lead, stage: STAGES[idx + 1] };
      })
    );
  };

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    const newLead: Lead = {
      id: `LD-${400 + leads.length + 1}`,
      name: name.trim(),
      phone: phone.trim(),
      email: "client@example.com",
      interestedIn: interestedIn.trim() || "Skyview Residency · 4 BHK",
      budgetLakhs: Number(budgetLakhs || 200),
      source: "Website",
      stage: "New",
      priority,
      assignedAgent: "Priya Nair",
      nextFollowUp: "Tomorrow, 11:00 AM",
      createdAt: "Today",
    };
    setLeads([newLead, ...leads]);
    setName("");
    setPhone("");
    setInterestedIn("");
    setAddOpen(false);
  };

  const handleBulkCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      const dataRows = lines.slice(1);
      const imported: Lead[] = dataRows.map((line, i) => {
        const [n, ph, prop, bud] = line.split(",").map((s) => s.replace(/^"|"$/g, "").trim());
        return {
          id: `LD-BULK-${leads.length + i + 1}`,
          name: n || `Imported Lead ${i + 1}`,
          phone: ph || "+91 98100 00000",
          email: "imported@example.com",
          interestedIn: prop || "Skyview Residency",
          budgetLakhs: Number(bud) || 200,
          source: "Website",
          stage: "New",
          priority: "Warm",
          assignedAgent: "Priya Nair",
          nextFollowUp: "Tomorrow",
          createdAt: "Imported",
        };
      });
      if (imported.length > 0) {
        setLeads((prev) => [...imported, ...prev]);
        setBulkCount(imported.length);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="CRM Pipeline"
        title="Leads & Buyer Inquiries"
        description="Track buyer interest from initial inquiry through site visits, negotiation, and closing."
        actions={
          <>
            <Button variant="outline" onClick={() => { setBulkCount(null); setBulkOpen(true); }}>
              <Upload size={14} /> Bulk Upload CSV
            </Button>
            <Button onClick={() => setAddOpen(true)}>
              <Plus size={15} /> Add Lead
            </Button>
          </>
        }
      />

      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm flex-1">
            <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search buyer, property, or agent..."
              className="pl-9"
            />
          </div>
          <div className="inline-flex self-start rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              onClick={() => setViewMode("kanban")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                viewMode === "kanban" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
              }`}
            >
              <Kanban size={14} /> Pipeline
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                viewMode === "table" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
              }`}
            >
              <List size={14} /> Table
            </button>
          </div>
        </div>
      </Card>

      {viewMode === "kanban" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {STAGES.map((stage) => {
            const items = filtered.filter((l) => l.stage === stage);
            return (
              <div key={stage} className="rounded-2xl border border-slate-200/80 bg-slate-100/60 p-3">
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-slate-800">{stage}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 shadow-sm">
                    {items.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {items.map((lead) => (
                    <Card key={lead.id} className="p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs font-bold text-slate-900">{lead.name}</div>
                        <Badge variant={PRIORITY_BADGE[lead.priority]}>{lead.priority}</Badge>
                      </div>
                      <div className="mt-1 text-[11px] font-medium text-[#1e5a91]">
                        {lead.interestedIn}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                        <span>Budget: ₹{lead.budgetLakhs}L</span>
                        <span>{lead.source}</span>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Phone size={10} /> {lead.assignedAgent}
                        </span>
                        {stage !== "Closed Won" && (
                          <button
                            onClick={() => advanceStage(lead.id)}
                            className="inline-flex items-center gap-0.5 font-semibold text-[#1e5a91] hover:underline"
                          >
                            Next <ArrowRight size={10} />
                          </button>
                        )}
                      </div>
                    </Card>
                  ))}
                  {items.length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-[11px] text-slate-400">
                      No leads
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="overflow-x-auto p-5">
            <table className="w-full min-w-[740px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-3">Lead</th>
                  <th className="pb-3">Requirement</th>
                  <th className="pb-3">Budget</th>
                  <th className="pb-3">Source</th>
                  <th className="pb-3">Stage</th>
                  <th className="pb-3">Priority</th>
                  <th className="pb-3">Follow-up</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((lead) => (
                  <tr key={lead.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3">
                      <div className="text-xs font-semibold text-slate-900">{lead.name}</div>
                      <div className="text-[11px] text-slate-400">{lead.phone}</div>
                    </td>
                    <td className="text-xs text-slate-700">{lead.interestedIn}</td>
                    <td className="text-xs font-semibold text-slate-800">₹{lead.budgetLakhs}L</td>
                    <td className="text-xs text-slate-500">{lead.source}</td>
                    <td>
                      <Badge variant="info">{lead.stage}</Badge>
                    </td>
                    <td>
                      <Badge variant={PRIORITY_BADGE[lead.priority]}>{lead.priority}</Badge>
                    </td>
                    <td className="text-xs text-slate-500">{lead.nextFollowUp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Lead"
        subtitle="Capture a new buyer or investor inquiry"
      >
        <form onSubmit={handleAddLead} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Client Name *
              </label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Phone *</label>
              <Input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98xxx xxxxx"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Interested Property
            </label>
            <Input
              value={interestedIn}
              onChange={(e) => setInterestedIn(e.target.value)}
              placeholder="e.g. Emerald Greens · Villa"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Budget (₹ Lakhs)
              </label>
              <Input
                type="number"
                value={budgetLakhs}
                onChange={(e) => setBudgetLakhs(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Priority</label>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value as LeadPriority)}
              >
                <option value="Hot">Hot</option>
                <option value="Warm">Warm</option>
                <option value="Cold">Cold</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Lead</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        title="Bulk Leads Upload (CSV)"
        subtitle="Import multiple buyer leads in one click"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
            <span className="text-slate-600">Need a template? Download sample CSV</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                exportToCSV(
                  [{ Name: "Amit Verma", Phone: "+91 98111 00001", Property: "Skyview 4 BHK", BudgetLakhs: 350 }],
                  "bhumi-one-leads-template"
                )
              }
            >
              <Download size={13} /> Sample CSV
            </Button>
          </div>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 p-6 text-center hover:border-[#1e5a91]">
            <Upload size={22} className="text-[#1e5a91]" />
            <span className="mt-2 font-semibold text-slate-700">Choose CSV file to import</span>
            <input type="file" accept=".csv" className="hidden" onChange={handleBulkCSV} />
          </label>
          {bulkCount !== null && (
            <div className="rounded-xl bg-emerald-50 p-3 font-semibold text-emerald-700">
              Successfully imported {bulkCount} leads into the New stage!
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
