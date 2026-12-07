"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { Bell, Search, Plus, ChevronDown, CheckCircle2, Clock3, Building2 } from "lucide-react";
import { CommandPalette } from "./command-palette";
import { useKeydown } from "@/hooks/use-keydown";

const NOTIFICATIONS = [
  {
    id: "n1",
    title: "Token received · Skyview Residency 4BHK",
    detail: "₹5,00,000 paid via RTGS by Rajesh Sharma",
    time: "8 min ago",
    unread: true,
    icon: CheckCircle2,
    tone: "bg-emerald-50 text-emerald-600",
  },
  {
    id: "n2",
    title: "Site visit scheduled for today 4:30 PM",
    detail: "Green Valley Villa · Agent: Priya Nair",
    time: "35 min ago",
    unread: true,
    icon: Clock3,
    tone: "bg-amber-50 text-amber-600",
  },
  {
    id: "n3",
    title: "New builder organisation onboarded",
    detail: "Aarav Developers activated Professional plan",
    time: "2 hours ago",
    unread: false,
    icon: Building2,
    tone: "bg-blue-50 text-blue-600",
  },
];

export function Topbar() {
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const openCmd = useCallback((e: KeyboardEvent) => {
    e.preventDefault();
    setCmdOpen(true);
  }, []);

  useKeydown("k", openCmd, { metaOrCtrl: true });

  return (
    <>
      <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-md md:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-4 pl-11 lg:pl-0">
          <button
            onClick={() => setCmdOpen(true)}
            className="hidden h-10 w-full max-w-[420px] items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 text-left transition hover:border-slate-300 hover:bg-slate-100/70 md:flex"
          >
            <span className="flex items-center gap-2.5 text-xs text-slate-400">
              <Search size={16} />
              Search properties, leads, deals, invoices...
            </span>
            <kbd className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
              ⌘ K
            </kbd>
          </button>
          <span className="text-xs font-semibold text-slate-500 md:hidden">BHUMI ONE</span>
        </div>

        <div className="flex items-center gap-2.5 md:gap-3.5">
          <Link
            href="/properties"
            className="hidden items-center gap-1.5 rounded-xl bg-[#1e5a91] px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#174a79] sm:inline-flex"
          >
            <Plus size={15} />
            Add Property
          </Link>

          <div className="relative">
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="relative rounded-xl border border-transparent p-2 text-slate-500 transition hover:border-slate-200 hover:bg-slate-50 hover:text-slate-800"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 z-40 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <span className="text-xs font-semibold text-slate-900">Notifications</span>
                  <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600">
                    2 new
                  </span>
                </div>
                <div className="mt-2 space-y-2">
                  {NOTIFICATIONS.map((n) => {
                    const Icon = n.icon;
                    return (
                      <div
                        key={n.id}
                        className="flex gap-2.5 rounded-xl p-2 transition hover:bg-slate-50"
                      >
                        <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${n.tone}`}>
                          <Icon size={15} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-slate-800">{n.title}</div>
                          <div className="mt-0.5 text-[11px] text-slate-500">{n.detail}</div>
                          <div className="mt-1 text-[10px] text-slate-400">{n.time}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="hidden h-7 w-px bg-slate-200 sm:block" />

          <Link
            href="/settings"
            className="flex items-center gap-2.5 rounded-xl p-1.5 transition hover:bg-slate-50"
          >
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#e3edf7] text-xs font-bold text-[#1e5a91]">
              HA
            </div>
            <div className="hidden text-left sm:block">
              <div className="text-xs font-semibold text-slate-800">HBS Admin</div>
              <div className="text-[10px] text-slate-400">Super Admin</div>
            </div>
            <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
          </Link>
        </div>
      </header>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </>
  );
}
