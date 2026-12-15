'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Zap,
  BellRing,
  Users,
  Save,
  RotateCcw,
  Clock,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Sparkles,
  ArrowRight,
  Send,
  RefreshCw,
  Flame,
  History,
  Bell,
  Loader2,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { apiFetch } from '@/lib/api';
import { cn } from '@/lib/utils';

interface ExecConfig {
  userId: number;
  available: boolean;
  maxCap: number;
  managerId?: number | null;
  projectIds: number[];
}

interface AutomationSettings {
  assignmentMode: 'auto' | 'manual' | 'hybrid';
  distributionStrategy: 'workload_performance' | 'lowest_workload' | 'round_robin';
  hybridStartTime: string;
  hybridEndTime: string;
  maxLeadsPerExecutive: number;
  followUpAlertEnabled: boolean;
  reminderBeforeMinutes: number;
  missedAlertAfterMinutes: number;
  escalateToManager: boolean;
  autoReassignInactive: boolean;
  autoPriorityEnabled: boolean;
  executiveConfigs: ExecConfig[];
}

interface ExecPerf {
  id: number;
  name: string;
  role: string;
  designation: string;
  userStatus: string;
  available: boolean;
  maxCap: number;
  managerId: number | null;
  projectIds: number[];
  totalAssigned: number;
  activeLeads: number;
  bookedLeads: number;
  conversionRate: number;
  pendingFollowUps: number;
  missedFollowUps: number;
  avgResponseMins: number;
}

interface LeadRow {
  id: number;
  firstName: string;
  lastName: string;
  mobile: string;
  sourceOfInquiry: string;
  status: 'hot' | 'warm' | 'cold';
  salesStatus: 'booked' | 'visited' | 'pending';
  assignId: number;
  assignee?: { id: number; firstName: string; lastName: string } | null;
  property?: { id: number; projectName: string } | null;
}

interface PropertyRow {
  id: number;
  projectName: string;
}

interface NotificationRow {
  id: number;
  userId: number;
  enquiryId: number | null;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface ActivityLogRow {
  id: number;
  enquiryId: number;
  actorName: string;
  actionType: string;
  title: string;
  description: string | null;
  createdAt: string;
  enquiry?: { id: number; firstName: string; lastName: string; mobile: string } | null;
}

const DEFAULT_SETTINGS: AutomationSettings = {
  assignmentMode: 'auto',
  distributionStrategy: 'workload_performance',
  hybridStartTime: '09:30',
  hybridEndTime: '19:00',
  maxLeadsPerExecutive: 25,
  followUpAlertEnabled: true,
  reminderBeforeMinutes: 30,
  missedAlertAfterMinutes: 30,
  escalateToManager: true,
  autoReassignInactive: true,
  autoPriorityEnabled: true,
  executiveConfigs: [],
};

function SwitchRow({
  title,
  desc,
  checked,
  onChange,
}: {
  title: string;
  desc: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-white/70 dark:bg-slate-900/40 px-4 py-3">
      <div className="min-w-0">
        <p className="text-xs font-extrabold text-[#0F172A] dark:text-white">{title}</p>
        <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors',
          checked ? 'bg-[var(--theme-accent)]' : 'bg-slate-300 dark:bg-slate-700'
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition',
            checked ? 'translate-x-5' : 'translate-x-0'
          )}
        />
      </button>
    </div>
  );
}

export default function LeadsAutomationPage() {
  const { toast } = useToast();
  const [cfg, setCfg] = useState<AutomationSettings>(DEFAULT_SETTINGS);
  const [perf, setPerf] = useState<ExecPerf[]>([]);
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [logs, setLogs] = useState<ActivityLogRow[]>([]);
  const [selectedLeadIds, setSelectedLeadIds] = useState<number[]>([]);
  const [bulkExecId, setBulkExecId] = useState<string>('');
  const [busy, setBusy] = useState<string | null>(null);
  const [processStatus, setProcessStatus] = useState<{
    title: string;
    detail: string;
    state: 'running' | 'done' | 'error';
  } | null>(null);
  const [activeTab, setActiveTab] = useState<'automation' | 'manual' | 'logs'>('automation');

  async function loadAll() {
    try {
      const [sRes, pRes, lRes, propRes, nRes, logRes] = await Promise.all([
        apiFetch<AutomationSettings>('/lead-automation/settings'),
        apiFetch<ExecPerf[]>('/lead-automation/performance'),
        apiFetch<LeadRow[]>('/enquiries'),
        apiFetch<PropertyRow[]>('/properties').catch(() => [] as PropertyRow[]),
        apiFetch<NotificationRow[]>('/lead-automation/notifications').catch(() => [] as NotificationRow[]),
        apiFetch<ActivityLogRow[]>('/lead-automation/activity-logs').catch(() => [] as ActivityLogRow[]),
      ]);
      if (sRes) setCfg(sRes);
      if (Array.isArray(pRes)) setPerf(pRes);
      if (Array.isArray(lRes)) setLeads(lRes);
      if (Array.isArray(propRes)) setProperties(propRes);
      if (Array.isArray(nRes)) setNotifications(nRes);
      if (Array.isArray(logRes)) setLogs(logRes);
    } catch {
      // ignore if unauthenticated or loading
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function saveSettings(patch: Partial<AutomationSettings>, notifyMsg?: string) {
    const next = { ...cfg, ...patch };
    setCfg(next);
    try {
      const saved = await apiFetch<AutomationSettings>('/lead-automation/settings', {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
      if (saved) setCfg(saved);
      if (notifyMsg) toast({ title: 'Automation Settings Saved', description: notifyMsg });
      loadAll();
    } catch (err) {
      toast({
        title: 'Permission / Save Error',
        description: err instanceof Error ? err.message : 'Unable to save settings.',
        type: 'error',
      });
    }
  }

  function updateExecConfig(userId: number, patch: Partial<ExecConfig>) {
    const existing = cfg.executiveConfigs.find((c) => c.userId === userId) || {
      userId,
      available: true,
      maxCap: cfg.maxLeadsPerExecutive,
      managerId: null,
      projectIds: [],
    };
    const nextList = [
      ...cfg.executiveConfigs.filter((c) => c.userId !== userId),
      { ...existing, ...patch },
    ];
    saveSettings({ executiveConfigs: nextList });
  }

  const ACTION_LABELS: Record<string, string> = {
    distribute: 'Distributing unassigned leads & sending executive email/dashboard notifications...',
    scan: 'Scanning scheduled & missed follow-ups and dispatching alerts...',
    reassign: 'Checking inactive/paused executives and reassigning pending leads...',
    priority: 'Recalculating Hot / Warm / Cold lead priority scores...',
    bulk: 'Transferring selected leads & notifying executive...',
  };

  async function runAction(
    key: string,
    endpoint: string,
    body: Record<string, unknown> | undefined,
    successTitle: string,
    getDesc: (res: Record<string, unknown>) => string
  ) {
    setBusy(key);
    setProcessStatus({
      title: 'Processing Automation...',
      detail: ACTION_LABELS[key] || 'Executing request, please wait...',
      state: 'running',
    });
    try {
      const res = await apiFetch<Record<string, unknown>>(endpoint, {
        method: 'POST',
        body: body ? JSON.stringify(body) : undefined,
      });
      const desc = getDesc(res || {});
      toast({ title: successTitle, description: desc });
      setProcessStatus({ title: successTitle, detail: desc, state: 'done' });
      await loadAll();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Request failed.';
      toast({
        title: 'Action Failed',
        description: msg,
        type: 'error',
      });
      setProcessStatus({ title: 'Action Failed', detail: msg, state: 'error' });
    } finally {
      setBusy(null);
    }
  }

  async function handleManualAssign(enquiryId: number, assignId: number) {
    if (!assignId) return;
    const key = `manual-${enquiryId}`;
    setBusy(key);
    setProcessStatus({
      title: `Assigning Lead #${enquiryId}...`,
      detail: 'Updating executive assignment and sending dashboard & email notification...',
      state: 'running',
    });
    try {
      await apiFetch(`/enquiries/${enquiryId}/assign`, {
        method: 'PATCH',
        body: JSON.stringify({ assignId, mode: 'manual' }),
      });
      const msg = `Lead #${enquiryId} assigned, logged in history & notification sent.`;
      toast({ title: 'Lead Assigned', description: msg });
      setProcessStatus({ title: 'Lead Assigned', detail: msg, state: 'done' });
      await loadAll();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Assignment failed.';
      toast({ title: 'Assignment Failed', description: msg, type: 'error' });
      setProcessStatus({ title: 'Assignment Failed', detail: msg, state: 'error' });
    } finally {
      setBusy(null);
    }
  }

  async function handleBulkAssign() {
    if (selectedLeadIds.length === 0 || !bulkExecId) {
      toast({
        title: 'Select Leads & Executive',
        description: 'Please select at least 1 lead and a target executive.',
        type: 'error',
      });
      return;
    }
    await runAction(
      'bulk',
      '/lead-automation/bulk-assign',
      { enquiryIds: selectedLeadIds, assignId: Number(bulkExecId), mode: 'transfer' },
      'Bulk Transfer Complete',
      (r) => `Updated ${r.updated ?? selectedLeadIds.length} lead(s).`
    );
    setSelectedLeadIds([]);
  }

  async function markNotificationRead(id: number) {
    await apiFetch(`/lead-automation/notifications/${id}/read`, { method: 'PATCH' });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }

  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);
  const totalMissed = useMemo(() => perf.reduce((s, p) => s + p.missedFollowUps, 0), [perf]);
  const totalPendingFu = useMemo(() => perf.reduce((s, p) => s + p.pendingFollowUps, 0), [perf]);

  return (
    <AdminShell>
      <div className="space-y-5">
        {/* Header */}
        <div className="rounded-xl border border-border bg-card px-5 py-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-[var(--theme-primary)] text-[var(--theme-accent)] flex items-center justify-center shrink-0">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-[#0F172A] dark:text-white">
                Smart Lead Automation &amp; Distribution
              </h1>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Workload &amp; Performance Distribution, Follow-up Escalation, Inactive Reassignment &amp; Activity Logs
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/dashboard/enquiries"
              className="inline-flex items-center gap-1.5 h-9 rounded-md border border-border bg-white dark:bg-slate-900 px-3 text-xs font-bold text-[#0F172A] dark:text-white hover:bg-slate-50"
            >
              All Leads
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => saveSettings(DEFAULT_SETTINGS, 'Default automation rules restored.')}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => saveSettings({}, 'Automation rules persisted to database.')}
            >
              <Save className="h-3.5 w-3.5" />
              Save Rules
            </Button>
          </div>
        </div>

        {/* Quick Action Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Button
            type="button"
            variant="outline"
            className={cn(
              'h-auto py-3 px-4 justify-start gap-2.5 bg-card transition-all',
              busy === 'distribute' && 'border-[var(--theme-accent)] bg-amber-50/50 dark:bg-amber-950/20'
            )}
            disabled={busy !== null}
            onClick={() =>
              runAction(
                'distribute',
                '/lead-automation/distribute',
                {},
                'Smart Distribution Complete',
                (r) => `Auto-assigned ${r.assignedCount ?? 0} of ${r.processed ?? 0} pending lead(s).`
              )
            }
          >
            {busy === 'distribute' ? (
              <Loader2 className="h-4 w-4 animate-spin text-[var(--theme-accent)] shrink-0" />
            ) : (
              <Sparkles className="h-4 w-4 text-[var(--theme-accent)] shrink-0" />
            )}
            <div className="text-left">
              <p className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                {busy === 'distribute' ? 'Distributing Leads...' : 'Auto-Distribute Leads'}
              </p>
              <p className="text-[10px] text-slate-500">
                {busy === 'distribute' ? 'Assigning & sending alerts...' : 'By workload & performance'}
              </p>
            </div>
          </Button>

          <Button
            type="button"
            variant="outline"
            className={cn(
              'h-auto py-3 px-4 justify-start gap-2.5 bg-card transition-all',
              busy === 'scan' && 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20'
            )}
            disabled={busy !== null}
            onClick={() =>
              runAction(
                'scan',
                '/lead-automation/run-followup-scan',
                undefined,
                'Follow-up Scan Complete',
                (r) =>
                  `Sent ${r.remindersSent ?? 0} reminder(s) & ${r.escalationsSent ?? 0} manager escalation(s).`
              )
            }
          >
            {busy === 'scan' ? (
              <Loader2 className="h-4 w-4 animate-spin text-amber-600 shrink-0" />
            ) : (
              <Send className="h-4 w-4 text-amber-600 shrink-0" />
            )}
            <div className="text-left">
              <p className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                {busy === 'scan' ? 'Scanning Follow-ups...' : `Run Follow-up Alerts (${totalMissed} Missed)`}
              </p>
              <p className="text-[10px] text-slate-500">
                {busy === 'scan' ? 'Dispatching reminders...' : `${totalPendingFu} scheduled upcoming`}
              </p>
            </div>
          </Button>

          <Button
            type="button"
            variant="outline"
            className={cn(
              'h-auto py-3 px-4 justify-start gap-2.5 bg-card transition-all',
              busy === 'reassign' && 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
            )}
            disabled={busy !== null}
            onClick={() =>
              runAction(
                'reassign',
                '/lead-automation/reassign-inactive',
                undefined,
                'Inactive Reassignment Done',
                (r) => `Reassigned ${r.reassignedCount ?? 0} lead(s) from inactive/paused executives.`
              )
            }
          >
            {busy === 'reassign' ? (
              <Loader2 className="h-4 w-4 animate-spin text-blue-600 shrink-0" />
            ) : (
              <RefreshCw className="h-4 w-4 text-blue-600 shrink-0" />
            )}
            <div className="text-left">
              <p className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                {busy === 'reassign' ? 'Reassigning Leads...' : 'Reassign Inactive Leads'}
              </p>
              <p className="text-[10px] text-slate-500">
                {busy === 'reassign' ? 'Checking executive status...' : 'Auto-transfer paused exec leads'}
              </p>
            </div>
          </Button>

          <Button
            type="button"
            variant="outline"
            className={cn(
              'h-auto py-3 px-4 justify-start gap-2.5 bg-card transition-all',
              busy === 'priority' && 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/20'
            )}
            disabled={busy !== null}
            onClick={() =>
              runAction(
                'priority',
                '/lead-automation/recalculate-priorities',
                undefined,
                'Priorities Recalculated',
                (r) => `Evaluated ${r.evaluated ?? 0} leads into Hot / Warm / Cold.`
              )
            }
          >
            {busy === 'priority' ? (
              <Loader2 className="h-4 w-4 animate-spin text-rose-600 shrink-0" />
            ) : (
              <Flame className="h-4 w-4 text-rose-600 shrink-0" />
            )}
            <div className="text-left">
              <p className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                {busy === 'priority' ? 'Syncing Priorities...' : 'Sync Hot/Warm/Cold'}
              </p>
              <p className="text-[10px] text-slate-500">
                {busy === 'priority' ? 'Scoring engagement...' : 'Score engagement & visits'}
              </p>
            </div>
          </Button>
        </div>

        {/* Live Process Status Banner */}
        {processStatus && (
          <div
            className={cn(
              'flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs transition-all',
              processStatus.state === 'running'
                ? 'border-blue-300 bg-blue-50/80 text-blue-900 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-100'
                : processStatus.state === 'done'
                  ? 'border-emerald-300 bg-emerald-50/80 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100'
                  : 'border-rose-300 bg-rose-50/80 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100'
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {processStatus.state === 'running' ? (
                <Loader2 className="h-4 w-4 animate-spin shrink-0 text-blue-600 dark:text-blue-400" />
              ) : processStatus.state === 'done' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
              <div className="min-w-0">
                <span className="font-extrabold mr-1.5">{processStatus.title}</span>
                <span className="opacity-90">{processStatus.detail}</span>
              </div>
            </div>
            {processStatus.state !== 'running' && (
              <button
                type="button"
                onClick={() => setProcessStatus(null)}
                className="text-[11px] font-bold opacity-70 hover:opacity-100 shrink-0"
              >
                Dismiss
              </button>
            )}
          </div>
        )}

        {/* Underline Tabs */}
        <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
          {(
            [
              { id: 'automation', label: 'Automation Rules & Performance', icon: Zap },
              { id: 'manual', label: `Manual & Bulk Assignment (${leads.length})`, icon: UserCheck },
              {
                id: 'logs',
                label: `Alerts & Activity Logs (${unreadCount} Unread)`,
                icon: History,
              },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap',
                  active
                    ? 'border-[var(--theme-accent)] text-[#0F172A] dark:text-white'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0F172A]'
                )}
              >
                <Icon className={cn('h-3.5 w-3.5', active && 'text-[var(--theme-accent)]')} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: AUTOMATION SETTINGS & EXECUTIVE PERFORMANCE */}
        {activeTab === 'automation' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* Follow-up & Priority Automation */}
              <Card className="xl:col-span-5">
                <CardHeader className="pb-3 border-b border-border">
                  <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                    <BellRing className="h-4 w-4 text-[var(--theme-accent)]" />
                    Follow-up, Escalation &amp; Priority Rules
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-3 text-xs">
                  <SwitchRow
                    title="Enable Smart Follow-up Reminders & Alerts"
                    desc="Remind executives before due time and alert on missed follow-ups."
                    checked={cfg.followUpAlertEnabled}
                    onChange={(val) => saveSettings({ followUpAlertEnabled: val })}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-[#0F172A] dark:text-white mb-1">
                        Remind Before (Mins)
                      </label>
                      <select
                        value={cfg.reminderBeforeMinutes}
                        onChange={(e) => saveSettings({ reminderBeforeMinutes: Number(e.target.value) })}
                        className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-bold"
                      >
                        <option value={15}>15 Minutes Before</option>
                        <option value={30}>30 Minutes Before</option>
                        <option value={60}>1 Hour Before</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-[#0F172A] dark:text-white mb-1">
                        Missed Escalation (Mins)
                      </label>
                      <select
                        value={cfg.missedAlertAfterMinutes}
                        onChange={(e) => saveSettings({ missedAlertAfterMinutes: Number(e.target.value) })}
                        className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-bold"
                      >
                        <option value={15}>After 15 Mins</option>
                        <option value={30}>After 30 Mins</option>
                        <option value={60}>After 1 Hour</option>
                        <option value={120}>After 2 Hours</option>
                      </select>
                    </div>
                  </div>
                  <SwitchRow
                    title="Escalate Missed Follow-ups to Manager"
                    desc="Notify both assigned executive and reporting manager when missed."
                    checked={cfg.escalateToManager}
                    onChange={(val) => saveSettings({ escalateToManager: val })}
                  />
                  <SwitchRow
                    title="Auto-Reassign Inactive / Unavailable Executives"
                    desc="Automatically redistribute pending leads when an executive is paused or inactive."
                    checked={cfg.autoReassignInactive}
                    onChange={(val) => saveSettings({ autoReassignInactive: val })}
                  />
                  <SwitchRow
                    title="Auto-Categorize Lead Priority (Hot / Warm / Cold)"
                    desc="Score leads automatically from site visits, calls, and activity."
                    checked={cfg.autoPriorityEnabled}
                    onChange={(val) => saveSettings({ autoPriorityEnabled: val })}
                  />
                </CardContent>
              </Card>

              {/* Smart Distribution Mode & Strategy */}
              <Card className="xl:col-span-7">
                <CardHeader className="pb-3 border-b border-border">
                  <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                    <Users className="h-4 w-4 text-[var(--theme-accent)]" />
                    Lead Distribution Mode (Auto vs Manual Control)
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        id: 'auto' as const,
                        title: 'Full Automatic',
                        desc: 'New leads auto-assign to best executive immediately.',
                      },
                      {
                        id: 'manual' as const,
                        title: 'Full Manual',
                        desc: 'Admin/Manager assigns leads manually from pool.',
                      },
                      {
                        id: 'hybrid' as const,
                        title: 'Hybrid Schedule',
                        desc: 'Auto-assign in working hours; manual outside.',
                      },
                    ].map((mode) => {
                      const active = cfg.assignmentMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => saveSettings({ assignmentMode: mode.id })}
                          className={cn(
                            'text-left rounded-xl border p-3 transition-all',
                            active
                              ? 'border-[var(--theme-accent)] bg-amber-50/70 dark:bg-amber-950/20 ring-1 ring-[var(--theme-accent)]'
                              : 'border-border bg-white dark:bg-slate-900/50 hover:bg-slate-50'
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-[#0F172A] dark:text-white">{mode.title}</span>
                            {active && <CheckCircle2 className="h-3.5 w-3.5 text-[var(--theme-accent)]" />}
                          </div>
                          <p className="text-[10.5px] text-slate-600 dark:text-slate-300 mt-1">{mode.desc}</p>
                        </button>
                      );
                    })}
                  </div>

                  {cfg.assignmentMode === 'hybrid' && (
                    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-slate-50/80 dark:bg-slate-900/40 p-3">
                      <Clock className="h-4 w-4 text-[var(--theme-accent)]" />
                      <span className="font-bold">Auto-Assign Window:</span>
                      <Input
                        type="time"
                        value={cfg.hybridStartTime}
                        onChange={(e) => saveSettings({ hybridStartTime: e.target.value })}
                        className="h-8 w-32 text-xs font-bold"
                      />
                      <span>to</span>
                      <Input
                        type="time"
                        value={cfg.hybridEndTime}
                        onChange={(e) => saveSettings({ hybridEndTime: e.target.value })}
                        className="h-8 w-32 text-xs font-bold"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-[#0F172A] dark:text-white mb-1">
                        Distribution Algorithm
                      </label>
                      <select
                        value={cfg.distributionStrategy}
                        onChange={(e) =>
                          saveSettings({
                            distributionStrategy: e.target.value as AutomationSettings['distributionStrategy'],
                          })
                        }
                        className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs font-bold"
                      >
                        <option value="workload_performance">Workload + Performance Balanced</option>
                        <option value="lowest_workload">Lowest Active Workload First</option>
                        <option value="round_robin">Round Robin Rotation</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-[#0F172A] dark:text-white mb-1">
                        Default Max Active Leads / Executive
                      </label>
                      <Input
                        type="number"
                        min={1}
                        max={500}
                        value={cfg.maxLeadsPerExecutive}
                        onChange={(e) => saveSettings({ maxLeadsPerExecutive: Number(e.target.value) || 25 })}
                        className="h-9 text-xs font-bold"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Executive Performance, Workload, Project Allocation & Availability Table */}
            <Card>
              <CardHeader className="pb-3 border-b border-border">
                <CardTitle className="text-sm font-extrabold">
                  Executive Performance, Response Time, Project Allocation &amp; Availability
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-border text-[10px] font-extrabold uppercase text-[#0F172A] dark:text-white">
                      <th className="py-2.5 px-4">Executive</th>
                      <th className="py-2.5 px-3">Assigned / Active</th>
                      <th className="py-2.5 px-3">Booked (Conv %)</th>
                      <th className="py-2.5 px-3">Pending / Missed FU</th>
                      <th className="py-2.5 px-3">Avg Response</th>
                      <th className="py-2.5 px-3">Project Allocation</th>
                      <th className="py-2.5 px-4 text-right">Availability</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {perf.map((ex) => (
                      <tr key={ex.id} className="bg-white dark:bg-slate-900/40">
                        <td className="py-2.5 px-4">
                          <p className="font-bold text-[#0F172A] dark:text-white">{ex.name}</p>
                          <p className="text-[10px] text-slate-500">
                            {ex.designation} · {ex.role}
                          </p>
                        </td>
                        <td className="py-2.5 px-3 font-bold tabular-nums">
                          {ex.totalAssigned} / <span className="text-blue-700">{ex.activeLeads}</span>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[#16A34A] tabular-nums">
                          {ex.bookedLeads} ({ex.conversionRate}%)
                        </td>
                        <td className="py-2.5 px-3 font-bold tabular-nums">
                          <span>{ex.pendingFollowUps}</span> /{' '}
                          <span className={ex.missedFollowUps > 0 ? 'text-rose-600 font-extrabold' : 'text-slate-500'}>
                            {ex.missedFollowUps}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-semibold tabular-nums">
                          {ex.avgResponseMins > 0 ? `${ex.avgResponseMins} min` : '—'}
                        </td>
                        <td className="py-2.5 px-3">
                          <select
                            value={ex.projectIds[0] || ''}
                            onChange={(e) =>
                              updateExecConfig(ex.id, {
                                projectIds: e.target.value ? [Number(e.target.value)] : [],
                              })
                            }
                            className="h-8 rounded-md border border-input bg-card px-2 text-[11px] font-semibold"
                          >
                            <option value="">All Projects</option>
                            {properties.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.projectName}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => updateExecConfig(ex.id, { available: !ex.available })}
                            className={cn(
                              'rounded-md px-2.5 py-1 text-[10px] font-extrabold border',
                              ex.available
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-rose-50 text-rose-800 border-rose-200'
                            )}
                          >
                            {ex.available ? 'Available' : 'Unavailable'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 2: MANUAL & BULK ASSIGNMENT */}
        {activeTab === 'manual' && (
          <Card>
            <CardHeader className="pb-3 border-b border-border flex flex-wrap flex-row items-center justify-between gap-3">
              <CardTitle className="text-sm font-extrabold">
                Manual, Transfer &amp; Bulk Lead Assignment ({selectedLeadIds.length} selected)
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={bulkExecId}
                  onChange={(e) => setBulkExecId(e.target.value)}
                  className="h-9 rounded-md border border-input bg-card px-2.5 text-xs font-bold"
                >
                  <option value="">Select Executive...</option>
                  {perf.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name} ({ex.activeLeads} active)
                    </option>
                  ))}
                </select>
                <Button type="button" size="sm" disabled={busy !== null} onClick={handleBulkAssign}>
                  {busy === 'bulk' ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                      Transferring...
                    </>
                  ) : (
                    'Bulk Transfer Selected'
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-border text-[10px] font-extrabold uppercase text-[#0F172A] dark:text-white">
                    <th className="py-2.5 px-4 w-10">
                      <input
                        type="checkbox"
                        checked={leads.length > 0 && selectedLeadIds.length === leads.length}
                        onChange={(e) =>
                          setSelectedLeadIds(e.target.checked ? leads.map((l) => l.id) : [])
                        }
                      />
                    </th>
                    <th className="py-2.5 px-3">Lead</th>
                    <th className="py-2.5 px-3">Project &amp; Source</th>
                    <th className="py-2.5 px-3">Priority</th>
                    <th className="py-2.5 px-4 text-right">Assigned Executive</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {leads.map((l) => (
                    <tr key={l.id} className="bg-white dark:bg-slate-900/40">
                      <td className="py-2 px-4">
                        <input
                          type="checkbox"
                          checked={selectedLeadIds.includes(l.id)}
                          onChange={(e) =>
                            setSelectedLeadIds((prev) =>
                              e.target.checked ? [...prev, l.id] : prev.filter((id) => id !== l.id)
                            )
                          }
                        />
                      </td>
                      <td className="py-2 px-3">
                        <p className="font-bold text-[#0F172A] dark:text-white">
                          {l.firstName} {l.lastName}
                        </p>
                        <p className="text-[10.5px] text-slate-500">{l.mobile}</p>
                      </td>
                      <td className="py-2 px-3">
                        <p className="font-semibold">{l.property?.projectName || '—'}</p>
                        <p className="text-[10.5px] text-slate-500">{l.sourceOfInquiry}</p>
                      </td>
                      <td className="py-2 px-3">
                        <span
                          className={cn(
                            'rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase',
                            l.status === 'hot'
                              ? 'bg-rose-100 text-rose-800'
                              : l.status === 'warm'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-sky-100 text-sky-800'
                          )}
                        >
                          {l.status}
                        </span>
                      </td>
                      <td className="py-2 px-4 text-right">
                        <div className="inline-flex items-center gap-2 justify-end">
                          {busy === `manual-${l.id}` && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                          )}
                          <select
                            value={l.assignId || ''}
                            disabled={busy !== null}
                            onChange={(e) => handleManualAssign(l.id, Number(e.target.value))}
                            className="h-8 rounded-md border border-input bg-card px-2 text-xs font-bold disabled:opacity-60"
                          >
                            {perf.map((ex) => (
                              <option key={ex.id} value={ex.id}>
                                {ex.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        {/* TAB 3: NOTIFICATIONS & ACTIVITY LOGS */}
        {activeTab === 'logs' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <Card>
              <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[var(--theme-accent)]" />
                  Notifications &amp; Escalation Alerts ({unreadCount} Unread)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-border/70 max-h-[460px] overflow-y-auto thin-scrollbar">
                {notifications.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-500">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={cn(
                        'px-4 py-3 flex items-start justify-between gap-3 text-xs',
                        !n.isRead && 'bg-amber-50/40 dark:bg-amber-950/10'
                      )}
                    >
                      <div className="min-w-0">
                        <p className="font-extrabold text-[#0F172A] dark:text-white">{n.title}</p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          {new Date(n.createdAt).toLocaleString('en-IN')} · {n.type}
                        </p>
                      </div>
                      {!n.isRead && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 text-[10px] shrink-0"
                          onClick={() => markNotificationRead(n.id)}
                        >
                          Mark Read
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3 border-b border-border">
                <CardTitle className="text-sm font-extrabold flex items-center gap-2">
                  <History className="h-4 w-4 text-[var(--theme-accent)]" />
                  Assignment, Transfer &amp; Escalation Activity Logs
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-border/70 max-h-[460px] overflow-y-auto thin-scrollbar">
                {logs.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-500">No activity logs yet.</p>
                ) : (
                  logs.map((log) => (
                    <div key={log.id} className="px-4 py-3 text-xs space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-[#0F172A] dark:text-white">{log.title}</span>
                        <span className="text-[10px] text-slate-500 shrink-0">
                          {new Date(log.createdAt).toLocaleString('en-IN')}
                        </span>
                      </div>
                      {log.description && (
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">{log.description}</p>
                      )}
                      <p className="text-[10px] font-semibold text-slate-500">
                        Lead: {log.enquiry ? `${log.enquiry.firstName} ${log.enquiry.lastName}` : `#${log.enquiryId}`} · By {log.actorName}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
