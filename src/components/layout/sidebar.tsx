"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, Home, LogOut, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { SIDEBAR_NAV, WORKSPACES } from "@/config/navigation";

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [wsOpen, setWsOpen] = useState(false);
  const [activeWs, setActiveWs] = useState(WORKSPACES[0]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-lg border border-slate-200 bg-white p-2 text-slate-700 shadow-sm lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      {open && (
        <button
          aria-label="Close menu overlay"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[262px] flex-col bg-[#0f233c] text-slate-300 transition-transform duration-200 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand */}
        <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-white text-[#0f233c] shadow-sm">
              <Home size={20} strokeWidth={2.6} />
            </div>
            <div>
              <div className="text-[16px] font-bold tracking-wide text-white">
                BHUMI ONE
              </div>
              <div className="text-[9.5px] font-medium tracking-[0.2em] text-sky-300/80">
                REAL ESTATE OS
              </div>
            </div>
          </Link>
          <button
            className="rounded-lg p-1 text-slate-400 hover:text-white lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Workspace Switcher */}
        <div className="relative px-4 pt-4 pb-2">
          <button
            onClick={() => setWsOpen((v) => !v)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-left transition hover:bg-white/[0.1]"
          >
            <div className="text-[9.5px] font-semibold tracking-[0.16em] text-slate-400">
              ACTIVE WORKSPACE
            </div>
            <div className="mt-1 flex items-center justify-between text-xs font-semibold text-white">
              <span className="truncate">{activeWs.name}</span>
              <ChevronDown
                size={14}
                className={cn("text-slate-400 transition-transform", wsOpen && "rotate-180")}
              />
            </div>
          </button>

          {wsOpen && (
            <div className="absolute left-4 right-4 top-[82px] z-20 rounded-xl border border-white/15 bg-[#152e4d] p-1.5 shadow-xl">
              {WORKSPACES.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => {
                    setActiveWs(ws);
                    setWsOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/10"
                >
                  <div>
                    <div className="font-medium text-white">{ws.name}</div>
                    <div className="text-[10px] text-slate-400">{ws.role}</div>
                  </div>
                  {activeWs.id === ws.id && <Check size={14} className="text-sky-400" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
          {SIDEBAR_NAV.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-3 text-[10px] font-semibold tracking-[0.18em] text-slate-500">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/dashboard" && pathname.startsWith(item.href));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex h-10 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition",
                        isActive
                          ? "bg-[#1e5a91] text-white shadow-sm"
                          : "text-slate-400 hover:bg-white/[0.07] hover:text-white"
                      )}
                    >
                      <Icon size={17} strokeWidth={1.9} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge && (
                        <span
                          className={cn(
                            "rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-white/10 text-slate-300"
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User Card */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.06] p-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sky-200 text-xs font-bold text-[#0f233c]">
              HA
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-white">HBS Admin</div>
              <div className="truncate text-[10px] text-slate-400">Super Administrator</div>
            </div>
            <button
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
