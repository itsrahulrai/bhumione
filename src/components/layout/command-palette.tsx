"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Building2,
  Building,
  Users,
  Handshake,
  CalendarClock,
  IndianRupee,
  View,
  Video,
  MessageSquare,
  KeyRound,
  Network,
  FileCheck2,
  Workflow,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useKeydown } from "@/hooks/use-keydown";

const QUICK_ACTIONS = [
  { label: "Executive Dashboard", hint: "Overview & KPIs", href: "/dashboard", icon: Building2 },
  { label: "My Tasks & SLA", hint: "Follow-ups & reminders", href: "/tasks", icon: CalendarClock },
  { label: "Properties & Inventory", hint: "View all listings & units", href: "/properties", icon: Building2 },
  { label: "Projects, Towers & Units", hint: "Builder inventory matrix", href: "/projects", icon: Building },
  { label: "360° Virtual Tours", hint: "Interactive panoramic tours", href: "/tours", icon: View },
  { label: "Live Virtual Visits", hint: "WebRTC live video walkthroughs", href: "/live-visits", icon: Video },
  { label: "Leads & CRM Pipeline", hint: "Manage buyer inquiries", href: "/leads", icon: Users },
  { label: "Deals & Bookings", hint: "Track agreements & tokens", href: "/deals", icon: Handshake },
  { label: "Communication Hub", hint: "WhatsApp, Email, SMS & Calls", href: "/communications", icon: MessageSquare },
  { label: "Site Visits Schedule", hint: "Upcoming client visits", href: "/visits", icon: CalendarClock },
  { label: "Payments & Ledger", hint: "Collections & milestones", href: "/payments", icon: IndianRupee },
  { label: "Rentals & Leases", hint: "Tenants & maintenance tickets", href: "/rentals", icon: KeyRound },
  { label: "Channel Partners", hint: "Broker KYC & commissions", href: "/partners", icon: Network },
  { label: "Documents & KYC", hint: "RERA, mandates & DPDP", href: "/documents", icon: FileCheck2 },
  { label: "Automation & AI", hint: "Workflow rules & AI co-pilot", href: "/automation", icon: Workflow },
  { label: "RBAC & Platform Admin", hint: "Roles, billing, integrations & audit", href: "/admin", icon: ShieldAlert },
];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const filtered = QUICK_ACTIONS.filter(
    (a) =>
      a.label.toLowerCase().includes(query.toLowerCase()) ||
      a.hint.toLowerCase().includes(query.toLowerCase())
  );

  const navigate = useCallback(
    (href: string) => {
      onClose();
      setQuery("");
      router.push(href);
    },
    [onClose, router]
  );

  useKeydown(
    "k",
    (e) => {
      e.preventDefault();
      if (open) onClose();
    },
    { metaOrCtrl: true }
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Quick Command"
      subtitle="Jump to any BHUMI ONE module or workflow"
      maxWidthClass="max-w-md"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <Search size={16} className="text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a module name..."
            className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
          {filtered.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.href}
                onClick={() => navigate(item.href)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-100"
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-8 w-8 place-items-center rounded-lg bg-sky-50 text-[#1e5a91]">
                    <Icon size={16} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-800">{item.label}</div>
                    <div className="text-[11px] text-slate-400">{item.hint}</div>
                  </div>
                </div>
                <ArrowRight size={14} className="text-slate-400" />
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-6 text-center text-xs text-slate-400">
              No matching modules found.
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
