'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Grid3X3, RotateCcw, Save, ArrowLeft, Check } from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import {
  DEFAULT_UNIT_STATUSES,
  DEFAULT_WEB_SETTINGS,
  loadWebSettings,
  saveWebSettings,
  type UnitStatusConfig,
  type WebSettings,
} from '@/lib/theme';
import { cn } from '@/lib/utils';

const QUICK_SWATCHES = [
  '#16A34A',
  '#D97706',
  '#7C5836',
  '#2563EB',
  '#6D28D9',
  '#1E3A8A',
  '#0F766E',
  '#64748B',
  '#DC2626',
  '#0D9488',
];

export default function UnitStatusMasterPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<WebSettings>(DEFAULT_WEB_SETTINGS);
  const [statuses, setStatuses] = useState<UnitStatusConfig[]>(DEFAULT_UNIT_STATUSES);

  useEffect(() => {
    const ws = loadWebSettings();
    setSettings(ws);
    setStatuses(ws.unitStatuses || DEFAULT_UNIT_STATUSES);
  }, []);

  function persist(nextList: UnitStatusConfig[], notify = false) {
    setStatuses(nextList);
    const nextSettings: WebSettings = { ...settings, unitStatuses: nextList };
    setSettings(nextSettings);
    saveWebSettings(nextSettings);
    if (notify) {
      toast({
        title: 'Unit Status Master Saved',
        description: 'Status labels and colors updated across Flats & Plots Inventory.',
      });
    }
  }

  function handleReset() {
    persist(DEFAULT_UNIT_STATUSES, false);
    toast({
      title: 'Defaults Restored',
      description: 'All unit status labels and colors reset to default.',
    });
  }

  return (
    <AdminShell>
      <div className="space-y-5">
        {/* Header */}
        <div className="rounded-xl border border-border bg-card px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-[var(--theme-primary)] text-[var(--theme-accent)] flex items-center justify-center shrink-0">
              <Grid3X3 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-black dark:text-white">
                Flat Status Master
              </h1>
              <p className="text-xs font-medium text-black/75 dark:text-slate-300">
                Manage inventory statuses, display labels, tile colors &amp; visibility for Building / Wing / Floor views
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/dashboard/plots"
              className="inline-flex items-center gap-1.5 h-9 rounded-md border border-border bg-white dark:bg-slate-900 px-3 text-xs font-bold text-black dark:text-white hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Inventory
            </Link>
            <Button type="button" variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </Button>
            <Button type="button" size="sm" onClick={() => persist(statuses, true)}>
              <Save className="h-3.5 w-3.5" />
              Save Master
            </Button>
          </div>
        </div>

        {/* Live Legend Preview */}
        <Card>
          <CardHeader className="pb-2.5 border-b border-border">
            <CardTitle className="text-xs font-extrabold uppercase tracking-wider text-black dark:text-white">
              Live Inventory Legend &amp; Tile Preview
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 flex flex-wrap items-center gap-3">
            {statuses
              .filter((s) => s.enabled)
              .map((st) => (
                <div
                  key={st.key}
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-white dark:bg-slate-900 px-3 py-1.5 shadow-2xs"
                >
                  <span
                    className="h-5 w-8 rounded-md text-[9px] font-extrabold text-white flex items-center justify-center"
                    style={{ backgroundColor: st.color }}
                  >
                    101
                  </span>
                  <span className="text-xs font-bold text-black dark:text-white">{st.label}</span>
                </div>
              ))}
          </CardContent>
        </Card>

        {/* Master Rows */}
        <Card>
          <CardContent className="p-4 space-y-2.5">
            {statuses.map((st, idx) => (
              <div
                key={st.key}
                className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center rounded-xl border border-border bg-white dark:bg-slate-900/50 p-3.5"
              >
                <div className="lg:col-span-3 flex items-center gap-3">
                  <span
                    className="h-9 w-9 rounded-lg shrink-0 shadow-xs border border-black/10 flex items-center justify-center text-white text-[10px] font-extrabold"
                    style={{ backgroundColor: st.color }}
                  >
                    {st.enabled ? <Check className="h-4 w-4" /> : 'OFF'}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-black dark:text-white truncate">{st.key}</p>
                    <p className="text-[10.5px] font-medium text-slate-500">System Key</p>
                  </div>
                </div>

                <div className="lg:col-span-3">
                  <label className="block text-[9.5px] font-bold uppercase text-slate-500 mb-1">
                    Display Label
                  </label>
                  <Input
                    className="h-8.5 text-xs font-semibold"
                    value={st.label}
                    onChange={(e) => {
                      const next = [...statuses];
                      next[idx] = { ...st, label: e.target.value };
                      persist(next);
                    }}
                  />
                </div>

                <div className="lg:col-span-5 space-y-1">
                  <label className="block text-[9.5px] font-bold uppercase text-slate-500">
                    Tile Color &amp; Quick Swatches
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 rounded-md border border-input bg-card px-2 h-8.5">
                      <input
                        type="color"
                        value={st.color}
                        onChange={(e) => {
                          const next = [...statuses];
                          next[idx] = { ...st, color: e.target.value };
                          persist(next);
                        }}
                        className="h-5 w-5 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                      />
                      <span className="text-[11px] font-mono font-bold uppercase text-black dark:text-white">
                        {st.color}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {QUICK_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => {
                            const next = [...statuses];
                            next[idx] = { ...st, color: hex };
                            persist(next);
                          }}
                          className={cn(
                            'h-5 w-5 rounded-full border transition-transform hover:scale-110',
                            st.color.toUpperCase() === hex ? 'ring-2 ring-black ring-offset-1' : 'border-black/15'
                          )}
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-1 flex items-center justify-between lg:justify-end gap-2">
                  <span className="text-[11px] font-bold text-black dark:text-white lg:hidden">Active</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={st.enabled}
                    onClick={() => {
                      const next = [...statuses];
                      next[idx] = { ...st, enabled: !st.enabled };
                      persist(next);
                    }}
                    className={cn(
                      'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors',
                      st.enabled ? 'bg-[var(--theme-accent)]' : 'bg-slate-300 dark:bg-slate-700'
                    )}
                  >
                    <span
                      className={cn(
                        'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition',
                        st.enabled ? 'translate-x-5' : 'translate-x-0'
                      )}
                    />
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
