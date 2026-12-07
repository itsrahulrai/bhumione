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
        {/* Matching Colorful Navy-to-Royal-Blue Header */}
        <div className="rounded-lg bg-gradient-to-r from-[#142746] via-[#1B3A6B] to-[#24569A] border-b-2 border-[#F28C00] p-5 text-white shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <Link
              href="/dashboard/properties"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-[#F28C00] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Property List
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Create New Project
            </h1>
            <p className="text-xs text-slate-200/90">
              Step 1: Fill project details to unlock Towers, Unit Categories, Floors, Flats & Media
            </p>
          </div>
          <span className="inline-flex items-center rounded px-3 py-1 text-xs font-bold bg-[#F28C00] text-white self-start sm:self-center">
            New Development
          </span>
        </div>

        <Card className="overflow-hidden">
          <div className="border-b border-border bg-[#F8FAFC] dark:bg-muted/20 px-4 py-2.5 flex items-center gap-1.5 overflow-x-auto">
            {TABS.map((t, i) => {
              const Icon = t.icon;
              return (
                <span
                  key={t.label}
                  className={
                    i === 0
                      ? 'px-3.5 py-2 rounded-md text-xs font-semibold bg-[#F28C00] text-white shadow-xs inline-flex items-center gap-2 whitespace-nowrap'
                      : 'px-3.5 py-2 rounded-md text-xs font-medium text-muted-foreground opacity-55 cursor-not-allowed inline-flex items-center gap-2 whitespace-nowrap'
                  }
                  title={i === 0 ? undefined : 'Save Project Details first to unlock'}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </span>
              );
            })}
          </div>

          <CardContent className="p-5">
            <ProjectDetailsForm />
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
