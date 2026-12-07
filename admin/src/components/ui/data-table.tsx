'use client';

import React, { useMemo, useState } from 'react';
import {
  Search,
  Copy,
  FileSpreadsheet,
  Printer,
  Columns3,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  exportValue?: (row: T) => string | number;
  render: (row: T, index: number) => React.ReactNode;
  className?: string;
  defaultHidden?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  searchPlaceholder?: string;
  searchFilter?: (row: T, query: string) => boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  toolbarExtra?: React.ReactNode;
  exportFilename?: string;
  showExportButtons?: boolean;
}

export function DataTable<T>({
  data,
  columns,
  searchPlaceholder = 'Search...',
  searchFilter,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or create a new record.',
  toolbarExtra,
  exportFilename = 'bhumione-export',
  showExportButtons = true,
}: DataTableProps<T>) {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [hiddenCols, setHiddenCols] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    columns.forEach((c) => {
      if (c.defaultHidden) init[c.key] = true;
    });
    return init;
  });

  const visibleColumns = useMemo(
    () => columns.filter((c) => !hiddenCols[c.key]),
    [columns, hiddenCols]
  );

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase().trim();
    if (searchFilter) return data.filter((r) => searchFilter(r, q));
    return data.filter((row) => JSON.stringify(row).toLowerCase().includes(q));
  }, [data, search, searchFilter]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return filtered;
    const getter = col.sortValue;
    return [...filtered].sort((a, b) => {
      const av = getter(a);
      const bv = getter(b);
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, currentPage, pageSize]);

  function toggleSort(key: string) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }

  function buildRowsForExport() {
    const exportCols = visibleColumns.filter((c) => c.key !== 'action' && c.exportValue);
    const headers = exportCols.map((c) => c.header);
    const rows = sorted.map((r) => exportCols.map((c) => String(c.exportValue?.(r) ?? '')));
    return { headers, rows };
  }

  function handleCopy() {
    const { headers, rows } = buildRowsForExport();
    const text = [headers.join('\t'), ...rows.map((r) => r.join('\t'))].join('\n');
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied to clipboard', description: `${rows.length} rows copied.` });
  }

  function handleCsv() {
    const { headers, rows } = buildRowsForExport();
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exportFilename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Exported CSV / Excel', description: `${rows.length} rows exported.` });
  }

  function handlePrint() {
    window.print();
  }

  const startIdx = sorted.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIdx = Math.min(currentPage * pageSize, sorted.length);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="h-9 rounded-lg border border-input bg-card px-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {[10, 25, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n} rows
              </option>
            ))}
          </select>

          {showExportButtons && (
            <div className="inline-flex items-center rounded-md border border-border bg-[#F5F7FB] dark:bg-muted p-0.5 text-xs font-semibold text-[#142746] dark:text-foreground">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 hover:bg-white dark:hover:bg-card transition-colors"
              >
                <Copy className="h-3.5 w-3.5 text-[#24569A]" />
                Copy
              </button>
              <button
                type="button"
                onClick={handleCsv}
                className="inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 hover:bg-white dark:hover:bg-card transition-colors"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#24569A]" />
                Excel
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 hover:bg-white dark:hover:bg-card transition-colors"
              >
                <Printer className="h-3.5 w-3.5 text-[#24569A]" />
                PDF
              </button>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setColMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 hover:bg-white dark:hover:bg-card transition-colors"
                >
                  <Columns3 className="h-3.5 w-3.5 text-[#24569A]" />
                  Columns
                </button>
                {colMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setColMenuOpen(false)} />
                    <div className="absolute left-0 top-full mt-1.5 z-40 w-48 rounded-xl border border-border bg-card p-2 shadow-xl text-foreground">
                      <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        Toggle Columns
                      </p>
                      {columns.map((c) => (
                        <label
                          key={c.key}
                          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-muted cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={!hiddenCols[c.key]}
                            onChange={() =>
                              setHiddenCols((prev) => ({ ...prev, [c.key]: !prev[c.key] }))
                            }
                            className="rounded border-input accent-amber-600"
                          />
                          <span>{c.header}</span>
                        </label>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {toolbarExtra}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={searchPlaceholder}
            className="h-9 w-full rounded-lg border border-input bg-card pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border border-border overflow-hidden bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-[#F8FAFC] dark:bg-muted/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-muted-foreground">
                {visibleColumns.map((col) => (
                  <th
                    key={col.key}
                    onClick={() => col.sortable && toggleSort(col.key)}
                    className={cn(
                      'py-3 px-4 whitespace-nowrap select-none',
                      col.sortable && 'cursor-pointer hover:text-foreground',
                      col.className
                    )}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {col.header}
                      {col.sortable && (
                        <ArrowUpDown
                          className={cn(
                            'h-3 w-3 opacity-40',
                            sortKey === col.key && 'opacity-100 text-amber-600'
                          )}
                        />
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={visibleColumns.length} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                      <Inbox className="h-8 w-8 opacity-40" />
                      <p className="text-sm font-semibold text-foreground">{emptyTitle}</p>
                      <p className="text-xs max-w-xs">{emptyDescription}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginated.map((row, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-amber-500/[0.03] dark:hover:bg-amber-500/[0.06] transition-colors"
                  >
                    {visibleColumns.map((col) => (
                      <td key={col.key} className={cn('py-2.5 px-4 text-[13px] text-[#142746] dark:text-slate-200', col.className)}>
                        {col.render(row, (currentPage - 1) * pageSize + idx)}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <p>
          Showing <span className="font-semibold text-foreground">{startIdx}</span> to{' '}
          <span className="font-semibold text-foreground">{endIdx}</span> of{' '}
          <span className="font-semibold text-foreground">{sorted.length}</span> entries
        </p>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 font-medium hover:bg-muted disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const p = i + 1;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={cn(
                  'h-8 w-8 rounded-md text-xs font-semibold transition-colors',
                  currentPage === p
                    ? 'bg-[#142746] text-white shadow-xs'
                    : 'border border-border bg-card hover:bg-muted text-foreground'
                )}
              >
                {p}
              </button>
            );
          })}
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 font-medium hover:bg-muted disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
