export interface UnitTileMeta {
  card: string;
  divider: string;
  dot: string;
  badge: string;
  tableBadge: string;
}

export function getUnitTileMeta(status: string): UnitTileMeta {
  switch (status) {
    case 'Available':
      return {
        card: 'bg-emerald-50/85 hover:bg-emerald-100/70 border-emerald-200 border-l-[3px] border-l-emerald-600 hover:border-emerald-400 dark:bg-emerald-950/35 dark:hover:bg-emerald-950/55 dark:border-emerald-800/60 dark:border-l-emerald-400',
        divider: 'border-emerald-200/80 dark:border-emerald-800/50',
        dot: 'bg-emerald-500',
        badge:
          'bg-white text-emerald-800 ring-1 ring-inset ring-emerald-600/25 dark:bg-emerald-950/80 dark:text-emerald-200 dark:ring-emerald-500/35',
        tableBadge:
          'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700/60',
      };
    case 'Hold':
      return {
        card: 'bg-yellow-50/90 hover:bg-yellow-100/75 border-yellow-200 border-l-[3px] border-l-yellow-500 hover:border-yellow-400 dark:bg-yellow-950/35 dark:hover:bg-yellow-950/55 dark:border-yellow-800/60 dark:border-l-yellow-400',
        divider: 'border-yellow-200/80 dark:border-yellow-800/50',
        dot: 'bg-yellow-500',
        badge:
          'bg-white text-yellow-800 ring-1 ring-inset ring-yellow-500/35 dark:bg-yellow-950/80 dark:text-yellow-200 dark:ring-yellow-500/35',
        tableBadge:
          'bg-yellow-50 text-yellow-900 border border-yellow-200 dark:bg-yellow-950/60 dark:text-yellow-200 dark:border-yellow-700/60',
      };
    case 'Blocked':
      return {
        card: 'bg-slate-100/90 hover:bg-slate-200/75 border-slate-300 border-l-[3px] border-l-slate-700 hover:border-slate-400 dark:bg-slate-800/60 dark:hover:bg-slate-800/80 dark:border-slate-700 dark:border-l-slate-400',
        divider: 'border-slate-300/80 dark:border-slate-700/60',
        dot: 'bg-slate-700 dark:bg-slate-400',
        badge:
          'bg-white text-slate-900 ring-1 ring-inset ring-slate-600/25 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-500/40',
        tableBadge:
          'bg-slate-100 text-slate-900 border border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600',
      };
    case 'Agreement':
      return {
        card: 'bg-teal-50/90 hover:bg-teal-100/75 border-teal-200 border-l-[3px] border-l-teal-600 hover:border-teal-400 dark:bg-teal-950/35 dark:hover:bg-teal-950/55 dark:border-teal-800/60 dark:border-l-teal-400',
        divider: 'border-teal-200/80 dark:border-teal-800/50',
        dot: 'bg-teal-600 dark:bg-teal-400',
        badge:
          'bg-white text-teal-800 ring-1 ring-inset ring-teal-600/30 dark:bg-teal-950/80 dark:text-teal-200 dark:ring-teal-500/35',
        tableBadge:
          'bg-teal-50 text-teal-900 border border-teal-200 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-700/60',
      };
    case 'Booked':
      return {
        card: 'bg-amber-50/85 hover:bg-amber-100/70 border-amber-200 border-l-[3px] border-l-[#F28C00] hover:border-amber-400 dark:bg-amber-950/35 dark:hover:bg-amber-950/55 dark:border-amber-800/60 dark:border-l-[#F28C00]',
        divider: 'border-amber-200/80 dark:border-amber-800/50',
        dot: 'bg-[#F28C00]',
        badge:
          'bg-white text-[#9A3412] ring-1 ring-inset ring-[#F28C00]/35 dark:bg-amber-950/80 dark:text-amber-200 dark:ring-amber-500/35',
        tableBadge:
          'bg-amber-50 text-[#9A3412] border border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700/60',
      };
    case 'Registered':
      return {
        card: 'bg-sky-50/85 hover:bg-sky-100/70 border-sky-200 border-l-[3px] border-l-[#24569A] hover:border-sky-400 dark:bg-sky-950/35 dark:hover:bg-sky-950/55 dark:border-sky-800/60 dark:border-l-sky-400',
        divider: 'border-sky-200/80 dark:border-sky-800/50',
        dot: 'bg-[#24569A] dark:bg-sky-400',
        badge:
          'bg-white text-[#142746] ring-1 ring-inset ring-[#24569A]/30 dark:bg-sky-950/80 dark:text-sky-200 dark:ring-sky-500/35',
        tableBadge:
          'bg-sky-50 text-[#142746] border border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-700/60',
      };
    case 'Posession':
      return {
        card: 'bg-cyan-50/85 hover:bg-cyan-100/70 border-cyan-200 border-l-[3px] border-l-cyan-600 hover:border-cyan-400 dark:bg-cyan-950/35 dark:hover:bg-cyan-950/55 dark:border-cyan-800/60 dark:border-l-cyan-400',
        divider: 'border-cyan-200/80 dark:border-cyan-800/50',
        dot: 'bg-cyan-600 dark:bg-cyan-400',
        badge:
          'bg-white text-cyan-800 ring-1 ring-inset ring-cyan-600/25 dark:bg-cyan-950/80 dark:text-cyan-200 dark:ring-cyan-500/35',
        tableBadge:
          'bg-cyan-50 text-cyan-900 border border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-200 dark:border-cyan-700/60',
      };
    case 'OwnerFlat':
      return {
        card: 'bg-indigo-50/85 hover:bg-indigo-100/70 border-indigo-200 border-l-[3px] border-l-indigo-600 hover:border-indigo-400 dark:bg-indigo-950/35 dark:hover:bg-indigo-950/55 dark:border-indigo-800/60 dark:border-l-indigo-400',
        divider: 'border-indigo-200/80 dark:border-indigo-800/50',
        dot: 'bg-indigo-600 dark:bg-indigo-400',
        badge:
          'bg-white text-indigo-800 ring-1 ring-inset ring-indigo-500/30 dark:bg-indigo-950/80 dark:text-indigo-200 dark:ring-indigo-500/35',
        tableBadge:
          'bg-indigo-50 text-indigo-800 border border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-700/60',
      };
    case 'Transferred':
      return {
        card: 'bg-violet-50/85 hover:bg-violet-100/70 border-violet-200 border-l-[3px] border-l-violet-600 hover:border-violet-400 dark:bg-violet-950/35 dark:hover:bg-violet-950/55 dark:border-violet-800/60 dark:border-l-violet-400',
        divider: 'border-violet-200/80 dark:border-violet-800/50',
        dot: 'bg-violet-600 dark:bg-violet-400',
        badge:
          'bg-white text-violet-800 ring-1 ring-inset ring-violet-500/30 dark:bg-violet-950/80 dark:text-violet-200 dark:ring-violet-500/35',
        tableBadge:
          'bg-violet-50 text-violet-800 border border-violet-200 dark:bg-violet-950/60 dark:text-violet-200 dark:border-violet-700/60',
      };
    case 'Cancelled':
      return {
        card: 'bg-rose-50/85 hover:bg-rose-100/70 border-rose-200 border-l-[3px] border-l-rose-600 hover:border-rose-400 dark:bg-rose-950/35 dark:hover:bg-rose-950/55 dark:border-rose-800/60 dark:border-l-rose-400',
        divider: 'border-rose-200/80 dark:border-rose-800/50',
        dot: 'bg-rose-600 dark:bg-rose-400',
        badge:
          'bg-white text-rose-800 ring-1 ring-inset ring-rose-500/30 dark:bg-rose-950/80 dark:text-rose-200 dark:ring-rose-500/35',
        tableBadge:
          'bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-700/60',
      };
    default:
      return {
        card: 'bg-[#EEF2F7] hover:bg-[#E4EAF2] border-[#CBD5E1] border-l-[3px] border-l-[#142746] hover:border-[#94A3B8] dark:bg-slate-900/60 dark:hover:bg-slate-900/80 dark:border-slate-700 dark:border-l-slate-400',
        divider: 'border-[#CBD5E1]/80 dark:border-slate-700/60',
        dot: 'bg-[#142746] dark:bg-slate-400',
        badge:
          'bg-white text-[#142746] ring-1 ring-inset ring-[#142746]/20 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-600/50',
        tableBadge:
          'bg-slate-100 text-[#142746] border border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600',
      };
  }
}
