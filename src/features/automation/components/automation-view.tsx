"use client";

import { useState } from "react";
import { Workflow, Sparkles, Power } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import type { AutomationRule } from "@/types/real-estate";

const INITIAL_RULES: AutomationRule[] = [
  {
    id: "AUT-01",
    name: "Round-Robin Lead Assignment",
    trigger: "New Lead Created (99acres / Meta)",
    condition: "City = Gurugram & Budget >= ₹1.5 Cr",
    action: "Assign to Gurugram Luxury team + WhatsApp Welcome",
    runsCount: 418,
    enabled: true,
  },
  {
    id: "AUT-02",
    name: "15-Min SLA Escalation Alert",
    trigger: "Lead Stage = New for 15 mins",
    condition: "No outbound call/message logged",
    action: "Notify Branch Manager + High Priority Task",
    runsCount: 92,
    enabled: true,
  },
  {
    id: "AUT-03",
    name: "Post-Visit AI Summary & Follow-up",
    trigger: "Site Visit Marked Completed",
    condition: "Interest Score >= 4/5",
    action: "Generate AI summary & schedule 48h follow-up",
    runsCount: 164,
    enabled: true,
  },
  {
    id: "AUT-04",
    name: "Overdue Milestone Reminder",
    trigger: "Invoice Past Due by 3 Days",
    condition: "Amount > ₹1,00,000",
    action: "Send Email + WhatsApp payment link",
    runsCount: 37,
    enabled: false,
  },
];

export function AutomationView() {
  const [rules, setRules] = useState<AutomationRule[]>(INITIAL_RULES);

  const toggleRule = (id: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workflows & AI Assistant"
        title="Workflow Automation & AI"
        description="Trigger-condition-action automation, SLA alerts, and permission-safe AI lead summaries."
      />

      <Card className="border-sky-200 bg-gradient-to-r from-sky-50/80 to-white p-5">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#1e5a91] text-white">
            <Sparkles size={18} />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">
              AI Co-Pilot Guardrails Enabled
            </div>
            <p className="mt-1 text-xs text-slate-600">
              AI generates lead summaries, next-best-action suggestions, and explainable property
              matches while strictly enforcing tenant_id &amp; RBAC permissions (never auto-approving
              financial actions).
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {rules.map((rule) => (
          <Card key={rule.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-[#1e5a91]">
                    <Workflow size={17} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{rule.name}</div>
                    <div className="text-[11px] text-slate-400">{rule.runsCount} executions</div>
                  </div>
                </div>
                <button
                  onClick={() => toggleRule(rule.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    rule.enabled
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <Power size={12} /> {rule.enabled ? "Active" : "Paused"}
                </button>
              </div>

              <div className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-3 text-[11px]">
                <div>
                  <span className="font-semibold text-slate-500">WHEN:</span>{" "}
                  <span className="text-slate-800">{rule.trigger}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-500">IF:</span>{" "}
                  <span className="text-slate-800">{rule.condition}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-500">THEN:</span>{" "}
                  <span className="font-medium text-[#1e5a91]">{rule.action}</span>
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <Badge variant="neutral">{rule.id}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
