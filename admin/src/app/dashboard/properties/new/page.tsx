'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  FileText,
  Building2,
  LayoutGrid,
  Layers,
  List,
  CarFront,
  Image as ImageIcon,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent } from '@/components/ui/card';
import { ProjectDetailsForm } from '@/components/properties/ProjectDetailsForm';

const TABS = [
  { label: 'Project Details', icon: FileText },
  { label: 'Tower / Block', icon: Building2 },
  { label: 'Unit Categories', icon: LayoutGrid },
  { label: 'Floor', icon: Layers },
  { label: 'Flats / Plots', icon: List },
  { label: 'Parking', icon: CarFront },
  { label: 'Upload Media', icon: ImageIcon },
];

export default function NewPropertyPage() {
  return (
    <AdminShell>
      <div className="space-y-5">
        {/* Dark Navy Executive Page Header */}
        <div className="rounded-xl bg-gradient-to-r from-[#0F1E36] via-[#142746] to-[#1B355B] px-6 py-5 shadow-sm flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <Link
              href="/dashboard/properties"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors mb-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Property List
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Create New Project
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Fill project details to unlock Towers, Unit Categories, Floors, Flats &amp; Media.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-end shrink-0">
            <span className="inline-flex items-center rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
              Step 1 of 7
            </span>
          </div>
        </div>

        <Card className="overflow-hidden border-slate-200 shadow-2xs rounded-xl bg-white">
          <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-3 flex items-center gap-2 overflow-x-auto">
            {TABS.map((t, i) => {
              const Icon = t.icon;
              const isActive = i === 0;
              return (
                <span
                  key={t.label}
                  className={
                    isActive
                      ? 'px-3.5 py-2 rounded-lg text-xs font-bold bg-[#142746] text-white shadow-xs inline-flex items-center gap-2 whitespace-nowrap'
                      : 'px-3 py-2 rounded-lg text-xs font-medium text-slate-500 bg-white/70 border border-slate-200/70 opacity-70 cursor-not-allowed inline-flex items-center gap-2 whitespace-nowrap'
                  }
                  title={isActive ? undefined : 'Save Project Details first to unlock'}
                >
                  <span
                    className={
                      isActive
                        ? 'flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[#142746] text-[10px] font-extrabold'
                        : 'flex h-4 w-4 items-center justify-center rounded-full bg-slate-200 text-slate-600 text-[10px] font-bold'
                    }
                  >
                    {i + 1}
                  </span>
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </span>
              );
            })}
          </div>

          <CardContent className="p-5 sm:p-6 bg-slate-50/30">
            <ProjectDetailsForm />
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
