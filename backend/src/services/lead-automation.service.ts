import nodemailer from 'nodemailer';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { invalidateCache } from '../config/redis';
import { enqueueCrmJob } from './queue.service';

async function sendLeadEmail(to: string | null | undefined, subject: string, html: string) {
  if (!to) return;
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT || 587);

  if (!host || !user || !pass) {
    console.log(`[Email:Preview] To: ${to} | Subject: ${subject}`);
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"BhumiOne CRM" <${user}>`,
      to,
      subject,
      html,
    });
    console.log(`[Email:Sent] To: ${to} | Subject: ${subject}`);
  } catch (err) {
    console.error(`[Email:Failed] To: ${to}`, err);
  }
}

export interface ExecutiveAutomationConfig {
  userId: number;
  available: boolean;
  maxCap: number;
  managerId?: number | null;
  projectIds: number[];
}

export interface AutomationSettingsDTO {
  assignmentMode: 'auto' | 'manual' | 'hybrid';
  distributionStrategy: 'workload_performance' | 'lowest_workload' | 'round_robin';
  hybridStartTime: string;
  hybridEndTime: string;
  maxLeadsPerExecutive: number;
  roundRobinCursor: number;
  followUpAlertEnabled: boolean;
  reminderBeforeMinutes: number;
  missedAlertAfterMinutes: number;
  escalateToManager: boolean;
  autoReassignInactive: boolean;
  autoPriorityEnabled: boolean;
  executiveConfigs: ExecutiveAutomationConfig[];
}

function parseExecConfigs(raw: unknown): ExecutiveAutomationConfig[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      userId: Number(item.userId),
      available: item.available !== false,
      maxCap: Number(item.maxCap) > 0 ? Number(item.maxCap) : 25,
      managerId: item.managerId ? Number(item.managerId) : null,
      projectIds: Array.isArray(item.projectIds) ? item.projectIds.map(Number).filter(Boolean) : [],
    }))
    .filter((item) => item.userId > 0);
}

export async function getAutomationSettings(): Promise<AutomationSettingsDTO> {
  const row = await prisma.leadAutomationSetting.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  return {
    assignmentMode: (row.assignmentMode as AutomationSettingsDTO['assignmentMode']) || 'auto',
    distributionStrategy:
      (row.distributionStrategy as AutomationSettingsDTO['distributionStrategy']) || 'workload_performance',
    hybridStartTime: row.hybridStartTime,
    hybridEndTime: row.hybridEndTime,
    maxLeadsPerExecutive: row.maxLeadsPerExecutive,
    roundRobinCursor: row.roundRobinCursor,
    followUpAlertEnabled: row.followUpAlertEnabled,
    reminderBeforeMinutes: row.reminderBeforeMinutes,
    missedAlertAfterMinutes: row.missedAlertAfterMinutes,
    escalateToManager: row.escalateToManager,
    autoReassignInactive: row.autoReassignInactive,
    autoPriorityEnabled: row.autoPriorityEnabled,
    executiveConfigs: parseExecConfigs(row.executiveConfigsJson),
  };
}

export async function saveAutomationSettings(
  patch: Partial<AutomationSettingsDTO>
): Promise<AutomationSettingsDTO> {
  const current = await getAutomationSettings();
  const nextExecConfigs = patch.executiveConfigs ?? current.executiveConfigs;

  const updated = await prisma.leadAutomationSetting.upsert({
    where: { id: 1 },
    update: {
      assignmentMode: patch.assignmentMode ?? current.assignmentMode,
      distributionStrategy: patch.distributionStrategy ?? current.distributionStrategy,
      hybridStartTime: patch.hybridStartTime ?? current.hybridStartTime,
      hybridEndTime: patch.hybridEndTime ?? current.hybridEndTime,
      maxLeadsPerExecutive: patch.maxLeadsPerExecutive ?? current.maxLeadsPerExecutive,
      followUpAlertEnabled: patch.followUpAlertEnabled ?? current.followUpAlertEnabled,
      reminderBeforeMinutes: patch.reminderBeforeMinutes ?? current.reminderBeforeMinutes,
      missedAlertAfterMinutes: patch.missedAlertAfterMinutes ?? current.missedAlertAfterMinutes,
      escalateToManager: patch.escalateToManager ?? current.escalateToManager,
      autoReassignInactive: patch.autoReassignInactive ?? current.autoReassignInactive,
      autoPriorityEnabled: patch.autoPriorityEnabled ?? current.autoPriorityEnabled,
      executiveConfigsJson: nextExecConfigs as unknown as Prisma.InputJsonValue,
    },
    create: {
      id: 1,
      assignmentMode: patch.assignmentMode ?? current.assignmentMode,
      distributionStrategy: patch.distributionStrategy ?? current.distributionStrategy,
      hybridStartTime: patch.hybridStartTime ?? current.hybridStartTime,
      hybridEndTime: patch.hybridEndTime ?? current.hybridEndTime,
      maxLeadsPerExecutive: patch.maxLeadsPerExecutive ?? current.maxLeadsPerExecutive,
      followUpAlertEnabled: patch.followUpAlertEnabled ?? current.followUpAlertEnabled,
      reminderBeforeMinutes: patch.reminderBeforeMinutes ?? current.reminderBeforeMinutes,
      missedAlertAfterMinutes: patch.missedAlertAfterMinutes ?? current.missedAlertAfterMinutes,
      escalateToManager: patch.escalateToManager ?? current.escalateToManager,
      autoReassignInactive: patch.autoReassignInactive ?? current.autoReassignInactive,
      autoPriorityEnabled: patch.autoPriorityEnabled ?? current.autoPriorityEnabled,
      executiveConfigsJson: nextExecConfigs as unknown as Prisma.InputJsonValue,
    },
  });

  return {
    ...current,
    ...patch,
    roundRobinCursor: updated.roundRobinCursor,
    executiveConfigs: parseExecConfigs(updated.executiveConfigsJson),
  };
}

export function shouldAutoAssignNow(settings: AutomationSettingsDTO): boolean {
  if (settings.assignmentMode === 'auto') return true;
  if (settings.assignmentMode === 'manual') return false;

  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return hhmm >= settings.hybridStartTime && hhmm <= settings.hybridEndTime;
}

async function getActorName(userId?: number): Promise<string> {
  if (!userId) return 'System Automation';
  const u = await prisma.user.findUnique({
    where: { id: userId },
    select: { firstName: true, lastName: true },
  });
  return u ? `${u.firstName} ${u.lastName}`.trim() : 'Admin';
}

export async function getExecutivePerformance() {
  const settings = await getAutomationSettings();
  const cfgMap = new Map<number, ExecutiveAutomationConfig>();
  for (const c of settings.executiveConfigs) cfgMap.set(c.userId, c);

  const [users, leads] = await Promise.all([
    prisma.user.findMany({
      select: { id: true, firstName: true, lastName: true, role: true, designation: true, status: true },
      orderBy: { id: 'asc' },
    }),
    prisma.enquiry.findMany({
      select: {
        id: true,
        assignId: true,
        propertyId: true,
        salesStatus: true,
        status: true,
        createdAt: true,
        histories: {
          orderBy: { createdAt: 'asc' },
          select: { createdAt: true, nextFollowUp: true },
        },
      },
    }),
  ]);

  const now = Date.now();
  const statsMap = new Map<
    number,
    {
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
      pendingFollowUps: number;
      missedFollowUps: number;
      responseMinutesSum: number;
      responseCount: number;
    }
  >();

  for (const u of users) {
    const cfg = cfgMap.get(u.id);
    statsMap.set(u.id, {
      id: u.id,
      name: `${u.firstName} ${u.lastName}`.trim(),
      role: u.role,
      designation: u.designation,
      userStatus: u.status,
      available: u.status === 'active' && (cfg ? cfg.available : true),
      maxCap: cfg?.maxCap ?? settings.maxLeadsPerExecutive,
      managerId: cfg?.managerId ?? null,
      projectIds: cfg?.projectIds ?? [],
      totalAssigned: 0,
      activeLeads: 0,
      bookedLeads: 0,
      pendingFollowUps: 0,
      missedFollowUps: 0,
      responseMinutesSum: 0,
      responseCount: 0,
    });
  }

  for (const l of leads) {
    const st = statsMap.get(l.assignId);
    if (!st) continue;
    st.totalAssigned += 1;
    if (l.salesStatus === 'booked') {
      st.bookedLeads += 1;
    } else {
      st.activeLeads += 1;
    }

    if (l.histories.length > 0) {
      const firstActionMs = l.histories[0].createdAt.getTime() - l.createdAt.getTime();
      if (firstActionMs >= 0) {
        st.responseMinutesSum += Math.round(firstActionMs / 60000);
        st.responseCount += 1;
      }
      const latestFu = l.histories[l.histories.length - 1]?.nextFollowUp;
      if (latestFu && l.salesStatus !== 'booked') {
        if (latestFu.getTime() < now) st.missedFollowUps += 1;
        else st.pendingFollowUps += 1;
      }
    }
  }

  return Array.from(statsMap.values()).map((s) => ({
    id: s.id,
    name: s.name,
    role: s.role,
    designation: s.designation,
    userStatus: s.userStatus,
    available: s.available,
    maxCap: s.maxCap,
    managerId: s.managerId,
    projectIds: s.projectIds,
    totalAssigned: s.totalAssigned,
    activeLeads: s.activeLeads,
    bookedLeads: s.bookedLeads,
    conversionRate: s.totalAssigned > 0 ? Math.round((s.bookedLeads / s.totalAssigned) * 100) : 0,
    pendingFollowUps: s.pendingFollowUps,
    missedFollowUps: s.missedFollowUps,
    avgResponseMins: s.responseCount > 0 ? Math.round(s.responseMinutesSum / s.responseCount) : 0,
  }));
}

export async function pickSmartExecutive(propertyId?: number): Promise<number | null> {
  const settings = await getAutomationSettings();
  const perf = await getExecutivePerformance();

  let candidates = perf.filter(
    (e) =>
      e.userStatus === 'active' &&
      e.available &&
      e.activeLeads < e.maxCap &&
      ['salescrm', 'crmuser', 'admin'].includes(e.role)
  );

  const dedicatedExecs = candidates.filter((e) => ['salescrm', 'crmuser'].includes(e.role));
  if (dedicatedExecs.length > 0) candidates = dedicatedExecs;

  if (propertyId) {
    const projectMatched = candidates.filter(
      (e) => e.projectIds.length === 0 || e.projectIds.includes(propertyId)
    );
    if (projectMatched.length > 0) candidates = projectMatched;
  }

  if (candidates.length === 0) return null;

  if (settings.distributionStrategy === 'round_robin') {
    const idx = settings.roundRobinCursor % candidates.length;
    const chosen = candidates[idx];
    await prisma.leadAutomationSetting.update({
      where: { id: 1 },
      data: { roundRobinCursor: settings.roundRobinCursor + 1 },
    });
    return chosen.id;
  }

  if (settings.distributionStrategy === 'lowest_workload') {
    candidates.sort((a, b) => a.activeLeads - b.activeLeads || b.conversionRate - a.conversionRate);
    return candidates[0].id;
  }

  // workload_performance: balance active workload fairly while breaking ties by conversion rate
  candidates.sort((a, b) => {
    const scoreA = a.conversionRate * 0.5 - a.activeLeads * 10;
    const scoreB = b.conversionRate * 0.5 - b.activeLeads * 10;
    return scoreB - scoreA;
  });
  return candidates[0].id;
}

interface AssignmentEmailItem {
  assignId: number;
  execName: string;
  execEmail?: string | null;
  mode: 'manual' | 'auto' | 'transfer' | 'reassignment';
  title: string;
  reason: string;
  leadId: number;
  leadName: string;
  mobile: string;
  email: string;
  projectName: string;
  sourceOfInquiry: string;
  priority: string;
}

const MODE_LABEL_MAP: Record<string, { badge: string; bg: string; fg: string }> = {
  auto: { badge: 'SMART AUTO-ASSIGNED', bg: '#DCFCE7', fg: '#166534' },
  manual: { badge: 'MANUALLY ASSIGNED', bg: '#DBEAFE', fg: '#1E40AF' },
  transfer: { badge: 'LEAD TRANSFERRED', bg: '#FEF3C7', fg: '#92400E' },
  reassignment: { badge: 'AUTO-REASSIGNED', bg: '#FCE7F3', fg: '#9D174D' },
};

function priorityBadgeColors(priority: string) {
  const p = priority.toUpperCase();
  return p === 'HOT'
    ? { bg: '#FEE2E2', fg: '#B91C1C', label: 'HOT' }
    : p === 'WARM'
      ? { bg: '#FEF3C7', fg: '#B45309', label: 'WARM' }
      : { bg: '#E0F2FE', fg: '#0369A1', label: 'COLD' };
}

const EMAIL_HEAD_STYLES = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  @media only screen and (max-width: 620px) {
    .email-outer { padding: 12px 8px !important; }
    .email-card { width: 100% !important; border-radius: 10px !important; }
    .email-pad { padding: 18px 16px !important; }
    .header-pad { padding: 18px 16px !important; }
    .header-col { display: block !important; width: 100% !important; text-align: left !important; }
    .header-badge-wrap { padding-top: 10px !important; text-align: left !important; }
    .kv-cell { display: block !important; width: 100% !important; box-sizing: border-box !important; }
    .kv-label { padding: 10px 14px 2px !important; border-bottom: none !important; }
    .kv-val { padding: 2px 14px 10px !important; }
    .cta-btn { display: block !important; width: 100% !important; box-sizing: border-box !important; text-align: center !important; margin: 0 0 10px 0 !important; }
  }
</style>`;

async function sendSingleAssignmentEmail(item: AssignmentEmailItem) {
  const modeMeta = MODE_LABEL_MAP[item.mode] || MODE_LABEL_MAP.manual;
  const pCol = priorityBadgeColors(item.priority);
  const dashboardUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard/sales-inquiry`;
  const hasPhone = item.mobile && item.mobile !== '—';
  const hasEmail = item.email && item.email !== '—';

  await sendLeadEmail(
    item.execEmail,
    `${item.title}: ${item.leadName}`,
    `<!DOCTYPE html>
<html>
<head>${EMAIL_HEAD_STYLES}</head>
<body style="margin:0;padding:0;background-color:#EEF2F6;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;-webkit-text-size-adjust:100%;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="email-outer" style="padding:24px 12px;background-color:#EEF2F6;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="email-card" style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;box-shadow:0 4px 16px rgba(15,23,42,0.06);">
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#D4AF37,#F59E0B,#D4AF37);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td class="header-pad" style="background:#182C4E;padding:22px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td class="header-col" style="vertical-align:middle;">
                    <div style="font-size:11px;letter-spacing:1.5px;font-weight:800;color:#FCD34D;text-transform:uppercase;">BhumiOne Real Estate CRM</div>
                    <div style="font-size:20px;font-weight:800;color:#FFFFFF;margin-top:4px;line-height:1.25;">New Lead Assigned to You</div>
                  </td>
                  <td class="header-col header-badge-wrap" align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;background:${modeMeta.bg};color:${modeMeta.fg};font-size:10px;font-weight:800;padding:6px 11px;border-radius:999px;letter-spacing:0.6px;white-space:nowrap;">${modeMeta.badge}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="email-pad" style="padding:24px;">
              <p style="margin:0 0 8px;font-size:15px;color:#0F172A;">Hello <strong>${item.execName}</strong>,</p>
              <p style="margin:0 0 18px;font-size:13.5px;line-height:1.55;color:#475569;">
                A new lead has been assigned to your pipeline. Review the lead card below and reach out promptly to maximize conversion.
              </p>

              <!-- Highlight Lead Banner -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F8FAFC;border:1px solid #CBD5E1;border-radius:12px;overflow:hidden;margin-bottom:18px;">
                <tr>
                  <td style="padding:14px 16px;background:#F1F5F9;border-bottom:1px solid #E2E8F0;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="font-size:15px;font-weight:800;color:#0F172A;">
                          ${item.leadName} <span style="font-size:12px;font-weight:700;color:#64748B;">#${item.leadId}</span>
                        </td>
                        <td align="right">
                          <span style="display:inline-block;background:${pCol.bg};color:${pCol.fg};font-size:10.5px;font-weight:800;padding:3px 9px;border-radius:6px;letter-spacing:0.4px;">${pCol.label}</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:0;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
                      <tr>
                        <td class="kv-cell kv-label" style="padding:11px 16px;border-bottom:1px solid #E2E8F0;font-size:12px;font-weight:600;color:#64748B;width:34%;">Phone</td>
                        <td class="kv-cell kv-val" style="padding:11px 16px;border-bottom:1px solid #E2E8F0;font-size:13.5px;font-weight:700;color:#0F172A;">
                          ${hasPhone ? `<a href="tel:${item.mobile}" style="color:#1D4ED8;text-decoration:none;">${item.mobile}</a>` : '—'}
                        </td>
                      </tr>
                      <tr>
                        <td class="kv-cell kv-label" style="padding:11px 16px;border-bottom:1px solid #E2E8F0;font-size:12px;font-weight:600;color:#64748B;">Email</td>
                        <td class="kv-cell kv-val" style="padding:11px 16px;border-bottom:1px solid #E2E8F0;font-size:13px;color:#0F172A;">
                          ${hasEmail ? `<a href="mailto:${item.email}" style="color:#1D4ED8;text-decoration:none;">${item.email}</a>` : '—'}
                        </td>
                      </tr>
                      <tr>
                        <td class="kv-cell kv-label" style="padding:11px 16px;border-bottom:1px solid #E2E8F0;font-size:12px;font-weight:600;color:#64748B;">Project</td>
                        <td class="kv-cell kv-val" style="padding:11px 16px;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:700;color:#0F172A;">${item.projectName}</td>
                      </tr>
                      <tr>
                        <td class="kv-cell kv-label" style="padding:11px 16px;border-bottom:1px solid #E2E8F0;font-size:12px;font-weight:600;color:#64748B;">Lead Source</td>
                        <td class="kv-cell kv-val" style="padding:11px 16px;border-bottom:1px solid #E2E8F0;font-size:13px;color:#334155;">${item.sourceOfInquiry}</td>
                      </tr>
                      <tr>
                        <td class="kv-cell kv-label" style="padding:11px 16px;font-size:12px;font-weight:600;color:#64748B;">Note</td>
                        <td class="kv-cell kv-val" style="padding:11px 16px;font-size:12.5px;color:#475569;">${item.reason}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <div style="text-align:center;margin-top:20px;">
                ${hasPhone ? `<a href="tel:${item.mobile}" class="cta-btn" style="display:inline-block;background:#0F766E;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:700;padding:12px 20px;border-radius:8px;margin-right:8px;">Call Lead Now</a>` : ''}
                <a href="${dashboardUrl}" class="cta-btn" style="display:inline-block;background:#182C4E;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:700;padding:12px 22px;border-radius:8px;">
                  Open in Dashboard &rarr;
                </a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background:#F8FAFC;padding:14px 20px;border-top:1px solid #E2E8F0;text-align:center;font-size:11px;color:#64748B;">
              Automated notification from <strong>BhumiOne Smart Lead Automation</strong>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
  );
}

async function dispatchBatchAssignmentEmails(items: AssignmentEmailItem[]) {
  const byExec = new Map<number, AssignmentEmailItem[]>();
  for (const item of items) {
    const arr = byExec.get(item.assignId) || [];
    arr.push(item);
    byExec.set(item.assignId, arr);
  }

  const dashboardUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard/sales-inquiry`;

  for (const group of byExec.values()) {
    if (group.length === 1) {
      await sendSingleAssignmentEmail(group[0]);
      continue;
    }

    const first = group[0];
    const modeMeta = MODE_LABEL_MAP[first.mode] || MODE_LABEL_MAP.auto;
    const cardsHtml = group
      .map((item) => {
        const pCol = priorityBadgeColors(item.priority);
        const hasPhone = item.mobile && item.mobile !== '—';
        return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;margin-bottom:10px;">
          <tr>
            <td style="padding:12px 14px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="font-size:14px;font-weight:800;color:#0F172A;">
                    ${item.leadName} <span style="font-size:11.5px;font-weight:700;color:#64748B;">#${item.leadId}</span>
                  </td>
                  <td align="right">
                    <span style="display:inline-block;background:${pCol.bg};color:${pCol.fg};font-size:10px;font-weight:800;padding:3px 8px;border-radius:6px;">${pCol.label}</span>
                  </td>
                </tr>
              </table>
              <div style="margin-top:8px;font-size:12.5px;color:#334155;line-height:1.6;">
                <strong>Phone:</strong> ${hasPhone ? `<a href="tel:${item.mobile}" style="color:#1D4ED8;font-weight:700;text-decoration:none;">${item.mobile}</a>` : '—'}
                &nbsp;&bull;&nbsp;
                <strong>Project:</strong> ${item.projectName}
                <br/>
                <strong>Source:</strong> ${item.sourceOfInquiry}
              </div>
            </td>
          </tr>
        </table>`;
      })
      .join('');

    await sendLeadEmail(
      first.execEmail,
      `${group.length} Leads Assigned to You (${first.mode.toUpperCase()})`,
      `<!DOCTYPE html>
<html>
<head>${EMAIL_HEAD_STYLES}</head>
<body style="margin:0;padding:0;background-color:#EEF2F6;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;-webkit-text-size-adjust:100%;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="email-outer" style="padding:24px 12px;background-color:#EEF2F6;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="email-card" style="max-width:620px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;box-shadow:0 4px 16px rgba(15,23,42,0.06);">
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#D4AF37,#F59E0B,#D4AF37);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td class="header-pad" style="background:#182C4E;padding:22px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td class="header-col" style="vertical-align:middle;">
                    <div style="font-size:11px;letter-spacing:1.5px;font-weight:800;color:#FCD34D;text-transform:uppercase;">BhumiOne Real Estate CRM</div>
                    <div style="font-size:20px;font-weight:800;color:#FFFFFF;margin-top:4px;line-height:1.25;">${group.length} New Leads Assigned to You</div>
                  </td>
                  <td class="header-col header-badge-wrap" align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;background:${modeMeta.bg};color:${modeMeta.fg};font-size:10px;font-weight:800;padding:6px 11px;border-radius:999px;letter-spacing:0.6px;white-space:nowrap;">${modeMeta.badge}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="email-pad" style="padding:24px;">
              <p style="margin:0 0 8px;font-size:15px;color:#0F172A;">Hello <strong>${first.execName}</strong>,</p>
              <p style="margin:0 0 18px;font-size:13.5px;line-height:1.55;color:#475569;">
                <strong>${group.length} leads</strong> have been assigned to your pipeline. Tap any phone number below to call directly, or open your CRM dashboard:
              </p>
              ${cardsHtml}
              <div style="margin-top:20px;text-align:center;">
                <a href="${dashboardUrl}" class="cta-btn" style="display:inline-block;background:#182C4E;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:700;padding:12px 24px;border-radius:8px;">
                  View All ${group.length} Leads in Dashboard &rarr;
                </a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background:#F8FAFC;padding:14px 20px;border-top:1px solid #E2E8F0;text-align:center;font-size:11px;color:#64748B;">
              Automated summary from <strong>BhumiOne Smart Lead Automation</strong>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
    );
  }
}

export async function assignLeadWithLog(params: {
  enquiryId: number;
  assignId: number;
  mode: 'manual' | 'auto' | 'transfer' | 'reassignment';
  actorUserId?: number;
  reason?: string;
  onEmailPayload?: (item: AssignmentEmailItem) => void;
}) {
  const [existing, assignee, actorName] = await Promise.all([
    prisma.enquiry.findUnique({
      where: { id: params.enquiryId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        mobile: true,
        email: true,
        sourceOfInquiry: true,
        status: true,
        assignId: true,
        property: { select: { projectName: true } },
      },
    }),
    prisma.user.findUnique({
      where: { id: params.assignId },
      select: { id: true, firstName: true, lastName: true, email: true },
    }),
    getActorName(params.actorUserId),
  ]);

  if (!existing) throw new Error(`Enquiry #${params.enquiryId} not found`);
  const execName = assignee ? `${assignee.firstName} ${assignee.lastName}`.trim() : `Exec #${params.assignId}`;
  const leadName = `${existing.firstName} ${existing.lastName}`.trim();

  const updated = await prisma.enquiry.update({
    where: { id: params.enquiryId },
    data: { assignId: params.assignId },
    include: { assignee: { select: { id: true, firstName: true, lastName: true } } },
  });

  const titleByMode: Record<string, string> = {
    auto: `Smart Auto-Assigned to ${execName}`,
    manual: `Manually Assigned to ${execName}`,
    transfer: `Lead Transferred to ${execName}`,
    reassignment: `Auto-Reassigned to ${execName}`,
  };

  await Promise.all([
    prisma.enquiryHistory.create({
      data: {
        enquiryId: params.enquiryId,
        userId: params.actorUserId ?? null,
        actorName,
        actionType: 'note',
        title: titleByMode[params.mode] || `Assigned to ${execName}`,
        description: params.reason || `Lead ${leadName} assigned via ${params.mode} workflow.`,
        oldValue: existing.assignId ? String(existing.assignId) : null,
        newValue: String(params.assignId),
      },
    }),
    prisma.leadNotification.create({
      data: {
        userId: params.assignId,
        enquiryId: params.enquiryId,
        type: params.mode === 'reassignment' ? 'reassignment' : 'assignment',
        title: titleByMode[params.mode] || `New Lead Assigned`,
        message: `Lead "${leadName}" (#${params.enquiryId}) has been assigned to you.`,
      },
    }),
  ]);

  const emailItem: AssignmentEmailItem = {
    assignId: params.assignId,
    execName,
    execEmail: assignee?.email,
    mode: params.mode,
    title: titleByMode[params.mode] || 'New Lead Assigned',
    reason: params.reason || `Assigned by ${actorName} via ${params.mode} workflow.`,
    leadId: params.enquiryId,
    leadName,
    mobile: existing.mobile || '—',
    email: existing.email || '—',
    projectName: existing.property?.projectName || 'General Inquiry',
    sourceOfInquiry: existing.sourceOfInquiry || 'Direct',
    priority: existing.status || 'warm',
  };

  if (params.onEmailPayload) {
    params.onEmailPayload(emailItem);
  } else {
    await sendSingleAssignmentEmail(emailItem);
  }

  await enqueueCrmJob({
    type: 'enquiry_notification',
    data: { enquiryId: params.enquiryId, assignId: params.assignId, mode: params.mode },
  });

  await invalidateCache('bhumione:*');
  return updated;
}

export async function bulkAssignLeads(
  enquiryIds: number[],
  assignId: number,
  mode: 'manual' | 'transfer' | 'auto',
  actorUserId?: number
) {
  const results = [];
  const emailQueue: AssignmentEmailItem[] = [];
  for (const id of enquiryIds) {
    const u = await assignLeadWithLog({
      enquiryId: id,
      assignId,
      mode,
      actorUserId,
      onEmailPayload: (item) => emailQueue.push(item),
    });
    results.push(u);
  }
  await dispatchBatchAssignmentEmails(emailQueue);
  return results;
}

export async function distributePendingLeads(
  enquiryIds?: number[],
  actorUserId?: number
) {
  const targetLeads = enquiryIds?.length
    ? await prisma.enquiry.findMany({ where: { id: { in: enquiryIds } }, select: { id: true, propertyId: true } })
    : await prisma.enquiry.findMany({
        where: { salesStatus: 'pending' },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: { id: true, propertyId: true },
      });

  let assignedCount = 0;
  const emailQueue: AssignmentEmailItem[] = [];
  for (const lead of targetLeads) {
    const execId = await pickSmartExecutive(lead.propertyId);
    if (!execId) break;
    await assignLeadWithLog({
      enquiryId: lead.id,
      assignId: execId,
      mode: 'auto',
      actorUserId,
      reason: 'Distributed by Smart Lead Automation engine.',
      onEmailPayload: (item) => emailQueue.push(item),
    });
    assignedCount += 1;
  }
  await dispatchBatchAssignmentEmails(emailQueue);

  return { processed: targetLeads.length, assignedCount };
}

export async function reassignInactiveExecutiveLeads(actorUserId?: number) {
  const perf = await getExecutivePerformance();
  const inactiveExecIds = perf
    .filter((e) => e.userStatus === 'inactive' || !e.available)
    .map((e) => e.id);

  if (inactiveExecIds.length === 0) {
    return { reassignedCount: 0, message: 'All executives are currently active & available.' };
  }

  const strandedLeads = await prisma.enquiry.findMany({
    where: {
      assignId: { in: inactiveExecIds },
      salesStatus: { not: 'booked' },
    },
    select: { id: true, propertyId: true, assignId: true },
  });

  let reassignedCount = 0;
  const emailQueue: AssignmentEmailItem[] = [];
  for (const lead of strandedLeads) {
    const nextExecId = await pickSmartExecutive(lead.propertyId);
    if (!nextExecId || nextExecId === lead.assignId) continue;
    await assignLeadWithLog({
      enquiryId: lead.id,
      assignId: nextExecId,
      mode: 'reassignment',
      actorUserId,
      reason: `Previous executive #${lead.assignId} marked inactive/unavailable.`,
      onEmailPayload: (item) => emailQueue.push(item),
    });
    reassignedCount += 1;
  }
  await dispatchBatchAssignmentEmails(emailQueue);

  await enqueueCrmJob({
    type: 'lead_auto_reassign',
    data: { inactiveExecIds, reassignedCount },
  });

  return { reassignedCount, checkedLeads: strandedLeads.length };
}

export async function evaluateLeadPriority(enquiryId: number): Promise<'hot' | 'warm' | 'cold'> {
  const lead = await prisma.enquiry.findUnique({
    where: { id: enquiryId },
    include: {
      histories: { orderBy: { createdAt: 'desc' }, take: 10 },
    },
  });
  if (!lead) return 'warm';

  let score = 0;
  if (lead.salesStatus === 'visited' || lead.histories.some((h) => h.actionType === 'site_visit')) score += 45;
  score += Math.min(30, lead.histories.length * 8);
  const daysOld = Math.max(0, (Date.now() - lead.createdAt.getTime()) / 86400000);
  if (daysOld <= 3) score += 20;
  else if (daysOld > 21 && lead.histories.length === 0) score -= 20;

  const nextStatus: 'hot' | 'warm' | 'cold' = score >= 50 ? 'hot' : score >= 20 ? 'warm' : 'cold';
  if (lead.status !== nextStatus) {
    await prisma.enquiry.update({
      where: { id: enquiryId },
      data: { status: nextStatus },
    });
  }
  return nextStatus;
}

export async function recalculateAllPriorities() {
  const leads = await prisma.enquiry.findMany({
    where: { salesStatus: { not: 'booked' } },
    select: { id: true },
  });
  let updated = 0;
  for (const l of leads) {
    await evaluateLeadPriority(l.id);
    updated += 1;
  }
  await invalidateCache('bhumione:*');
  return { evaluated: updated };
}

export async function scanFollowUpsAndEscalate() {
  const settings = await getAutomationSettings();
  if (!settings.followUpAlertEnabled) {
    return { remindersSent: 0, escalationsSent: 0, disabled: true };
  }

  const now = Date.now();
  const reminderWindowMs = settings.reminderBeforeMinutes * 60000;
  const missedGraceMs = settings.missedAlertAfterMinutes * 60000;
  const dedupeSince = new Date(now - 4 * 3600 * 1000);

  const leads = await prisma.enquiry.findMany({
    where: { salesStatus: { not: 'booked' } },
    include: {
      assignee: { select: { id: true, firstName: true, lastName: true } },
      histories: {
        where: { nextFollowUp: { not: null } },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  });

  const managers = await prisma.user.findMany({
    where: { status: 'active', role: { in: ['superadmin', 'admin'] } },
    select: { id: true },
  });
  const cfgMap = new Map<number, ExecutiveAutomationConfig>();
  for (const c of settings.executiveConfigs) cfgMap.set(c.userId, c);

  let remindersSent = 0;
  let escalationsSent = 0;

  for (const lead of leads) {
    const fu = lead.histories[0]?.nextFollowUp;
    if (!fu) continue;
    const diffMs = fu.getTime() - now;
    const leadName = `${lead.firstName} ${lead.lastName}`.trim();

    if (diffMs > 0 && diffMs <= reminderWindowMs) {
      const exists = await prisma.leadNotification.findFirst({
        where: {
          enquiryId: lead.id,
          type: 'followup_reminder',
          createdAt: { gte: dedupeSince },
        },
      });
      if (!exists) {
        await prisma.leadNotification.create({
          data: {
            userId: lead.assignId,
            enquiryId: lead.id,
            type: 'followup_reminder',
            title: `Upcoming Follow-up: ${leadName}`,
            message: `Scheduled follow-up due in ${Math.max(1, Math.round(diffMs / 60000))} mins.`,
          },
        });
        await enqueueCrmJob({
          type: 'call_reminder',
          data: { enquiryId: lead.id, assignId: lead.assignId, dueAt: fu.toISOString() },
        });
        remindersSent += 1;
      }
    } else if (diffMs < -missedGraceMs) {
      const exists = await prisma.leadNotification.findFirst({
        where: {
          enquiryId: lead.id,
          type: 'missed_followup',
          createdAt: { gte: dedupeSince },
        },
      });
      if (!exists) {
        await prisma.leadNotification.create({
          data: {
            userId: lead.assignId,
            enquiryId: lead.id,
            type: 'missed_followup',
            title: `Missed Follow-up Alert: ${leadName}`,
            message: `Follow-up was due at ${fu.toLocaleString('en-IN')}. Please contact immediately.`,
          },
        });

        if (settings.escalateToManager) {
          const customMgrId = cfgMap.get(lead.assignId)?.managerId;
          const mgrIds = customMgrId ? [customMgrId] : managers.map((m) => m.id);
          const execName = lead.assignee
            ? `${lead.assignee.firstName} ${lead.assignee.lastName}`.trim()
            : `Exec #${lead.assignId}`;
          for (const mgrId of mgrIds) {
            await prisma.leadNotification.create({
              data: {
                userId: mgrId,
                enquiryId: lead.id,
                type: 'escalation',
                title: `Escalation: Missed Follow-up by ${execName}`,
                message: `Lead "${leadName}" (#${lead.id}) follow-up missed by ${execName}.`,
              },
            });
          }
        }

        await prisma.enquiryHistory.create({
          data: {
            enquiryId: lead.id,
            actorName: 'Smart Follow-up Bot',
            actionType: 'note',
            title: 'Missed Follow-up Escalation Triggered',
            description: `Alert sent to assigned executive${settings.escalateToManager ? ' & reporting manager' : ''}.`,
          },
        });
        await enqueueCrmJob({
          type: 'lead_escalation',
          data: { enquiryId: lead.id, assignId: lead.assignId },
        });
        escalationsSent += 1;
      }
    }
  }

  return { remindersSent, escalationsSent };
}
