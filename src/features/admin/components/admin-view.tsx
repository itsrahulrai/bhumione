"use client";

import { useState } from "react";
import { ShieldAlert, CreditCard, PlugZap, FileText, Headset } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";

type AdminTab = "rbac" | "billing" | "integrations" | "audit" | "support";

const ROLES = [
  { role: "Superadmin", scope: "Global", access: "Full privileges; assigns roles & permissions; accesses all menus, bookings, bulk leads & reports" },
  { role: "Admin", scope: "Tenant", access: "Broad access to manage users, view reports & admin tasks (cannot manage roles/permissions)" },
  { role: "SalesCRM", scope: "Sales", access: "Customer management, sales tracking, bookings & related reports per Superadmin permissions" },
  { role: "CRMUser", scope: "Assigned", access: "Specific CRM sections & assigned leads/tasks based on Superadmin permissions" },
  { role: "Guest", scope: "Public", access: "Limited access to public property listings, 360° tours & shared brochures" },
  { role: "Branch / Sales Manager", scope: "Branch", access: "Branch operations, lead assignment, inventory & targets" },
  { role: "Finance User", scope: "Tenant", access: "Invoices, receipts, expenses, commissions & GST exports" },
  { role: "Property Manager", scope: "Branch", access: "Leases, tenants, maintenance & service requests" },
  { role: "Channel Partner", scope: "Partner", access: "Permitted inventory, referrals, lead registration & payouts" },
];

const PLANS = [
  { name: "Starter", price: "₹4,999/mo", seats: "5 seats", features: "Core CRM, limited inventory, basic reports" },
  { name: "Growth", price: "₹14,999/mo", seats: "20 seats", features: "Multi-branch, automation, campaigns & customer portal" },
  { name: "Professional", price: "₹29,999/mo", seats: "50 seats", features: "Projects/Units, channel partners, 360° tours & analytics" },
  { name: "Enterprise", price: "Custom", seats: "Unlimited", features: "SSO, white-label, REST APIs, webhooks & SLA" },
];

const INTEGRATIONS = [
  { name: "WhatsApp Business API", category: "Messaging", status: "Connected" },
  { name: "Razorpay Payments & Webhooks", category: "Billing", status: "Connected" },
  { name: "99acres & MagicBricks Lead Sync", category: "Portals", status: "Connected" },
  { name: "WebRTC Managed SFU (Live Visits)", category: "Video", status: "Connected" },
  { name: "S3 Object Storage + CDN", category: "Media & 360°", status: "Connected" },
];

const AUDIT_LOGS = [
  { time: "Today, 14:40", actor: "HBS Admin", action: "Exported Properties CSV", ip: "103.42.19.88" },
  { time: "Today, 13:15", actor: "Priya Nair", action: "Updated Unit A-1202 status to Booked", ip: "103.42.19.91" },
  { time: "Yesterday", actor: "System Webhook", action: "Verified Razorpay payment INV-2026-0891", ip: "52.66.14.10" },
];

const TICKETS = [
  { id: "TKT-301", tenant: "Aarav Developers", subject: "Custom domain SSL verification", priority: "High", status: "In Progress" },
  { id: "TKT-302", tenant: "Urban Nest Properties", subject: "Bulk CSV lead import mapping help", priority: "Normal", status: "Open" },
];

export function AdminView() {
  const [tab, setTab] = useState<AdminTab>("rbac");

  const tabs: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: "rbac", label: "Roles & RBAC", icon: ShieldAlert },
    { id: "billing", label: "Plans & Billing", icon: CreditCard },
    { id: "integrations", label: "Integrations", icon: PlugZap },
    { id: "audit", label: "Audit Trail", icon: FileText },
    { id: "support", label: "Support Desk", icon: Headset },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Enterprise Governance"
        title="RBAC, Subscriptions, Integrations & Audit"
        description="Server-enforced multi-tenant access control, SaaS packaging, APIs/webhooks, and audit logs."
      />

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? "bg-[#0f233c] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === "rbac" && (
        <Card>
          <div className="overflow-x-auto p-5">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-3">Role</th>
                  <th className="pb-3">Record Scope</th>
                  <th className="pb-3">Permissions &amp; Responsibilities</th>
                </tr>
              </thead>
              <tbody>
                {ROLES.map((r) => (
                  <tr key={r.role} className="border-b border-slate-50 last:border-0">
                    <td className="py-3 text-xs font-bold text-slate-900">{r.role}</td>
                    <td>
                      <Badge variant="info">{r.scope}</Badge>
                    </td>
                    <td className="text-xs text-slate-600">{r.access}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "billing" && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((p) => (
            <Card key={p.name}>
              <CardContent className="p-5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#1e5a91]">
                  {p.name}
                </div>
                <div className="mt-2 text-2xl font-bold text-slate-900">{p.price}</div>
                <div className="mt-1 text-xs font-semibold text-slate-500">{p.seats}</div>
                <p className="mt-3 text-xs text-slate-600">{p.features}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === "integrations" && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {INTEGRATIONS.map((intg) => (
            <Card key={intg.name}>
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <div className="text-xs font-bold text-slate-900">{intg.name}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{intg.category}</div>
                </div>
                <Badge variant="success">{intg.status}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === "audit" && (
        <Card>
          <div className="overflow-x-auto p-5">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-3">Timestamp</th>
                  <th className="pb-3">Actor</th>
                  <th className="pb-3">Action</th>
                  <th className="pb-3">IP Address</th>
                </tr>
              </thead>
              <tbody>
                {AUDIT_LOGS.map((log) => (
                  <tr key={log.action} className="border-b border-slate-50 last:border-0">
                    <td className="py-3 text-xs text-slate-500">{log.time}</td>
                    <td className="text-xs font-semibold text-slate-900">{log.actor}</td>
                    <td className="text-xs text-slate-700">{log.action}</td>
                    <td className="text-xs font-mono text-slate-400">{log.ip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "support" && (
        <Card>
          <div className="overflow-x-auto p-5">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-3">Ticket</th>
                  <th className="pb-3">Tenant</th>
                  <th className="pb-3">Subject</th>
                  <th className="pb-3">Priority</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {TICKETS.map((t) => (
                  <tr key={t.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3 text-xs font-bold text-slate-900">{t.id}</td>
                    <td className="text-xs text-slate-700">{t.tenant}</td>
                    <td className="text-xs text-slate-600">{t.subject}</td>
                    <td>
                      <Badge variant={t.priority === "High" ? "danger" : "info"}>
                        {t.priority}
                      </Badge>
                    </td>
                    <td>
                      <Badge variant="warning">{t.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
