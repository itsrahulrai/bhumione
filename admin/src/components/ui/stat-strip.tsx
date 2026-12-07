import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface StatStripItem {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: 'navy' | 'royal' | 'orange' | 'emerald' | 'rose';
}

const toneMap: Record<NonNullable<StatStripItem['tone']>, string> = {
  navy: 'bg-white/10 text-[#F28C00] border-white/15',
  royal: 'bg-white/15 text-white border-white/25',
  orange: 'bg-white/15 text-white border-white/25',
  emerald: 'bg-white/15 text-white border-white/25',
  rose: 'bg-white/15 text-white border-white/25',
};

const toneCard: Record<NonNullable<StatStripItem['tone']>, string> = {
  navy: 'bg-[#142746] border-[#0F1E36] text-white hover:bg-[#193158]',
  royal: 'bg-[#24569A] border-[#1B4278] text-white hover:bg-[#2A62AD]',
  orange: 'bg-[#D97706] border-[#B45309] text-white hover:bg-[#C86B05]',
  emerald: 'bg-emerald-600 border-emerald-700 text-white hover:bg-emerald-700',
  rose: 'bg-rose-600 border-rose-700 text-white hover:bg-rose-700',
};

export function StatStrip({ items }: { items: StatStripItem[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {items.map((item) => {
        const Icon = item.icon;
        const toneKey = item.tone || 'royal';
        const tone = toneMap[toneKey];
        return (
          <Card
            key={item.label}
            className={cn(
              'rounded-[4px] border shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-150',
              toneCard[toneKey]
            )}
          >
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/85">
                  {item.label}
                </p>
                <p className="text-2xl font-extrabold text-white mt-0.5 tabular-nums truncate">
                  {item.value}
                </p>
                {item.sub && (
                  <p className="text-[11px] font-medium text-white/80 mt-0.5 truncate">
                    {item.sub}
                  </p>
                )}
              </div>
              <div className={cn('h-10 w-10 rounded-[4px] flex items-center justify-center shrink-0 border', tone)}>
                <Icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
