import { prisma } from '../config/prisma';
import { assignLeadWithLog, pickSmartExecutive } from './lead-automation.service';

export interface AdsManagerScope {
  userId: number;
  role: string;
}

const ADMIN_ROLES = new Set(['superadmin', 'admin', 'salescrm']);

function computeJourneyStage(enq: {
  salesStatus: string;
  journeyStage: string;
  assignId: number;
  qualificationScore: number;
  bookedAmount: unknown;
  negotiatedAmount: unknown;
  quotedAmount: unknown;
  siteVisitCount: number;
  followUpCount: number;
}): string {
  if (enq.salesStatus === 'booked' || Number(enq.bookedAmount || 0) > 0 || enq.journeyStage === 'booked') {
    return 'booked';
  }
  if (
    enq.journeyStage === 'negotiation' ||
    Number(enq.negotiatedAmount || 0) > 0 ||
    Number(enq.quotedAmount || 0) > 0
  ) {
    return 'negotiation';
  }
  if (enq.salesStatus === 'visited' || enq.siteVisitCount > 0 || enq.journeyStage === 'site_visit') {
    return 'site_visit';
  }
  if (enq.followUpCount > 0 || enq.journeyStage === 'follow_up') {
    return 'follow_up';
  }
  if (enq.assignId > 0 || enq.journeyStage === 'assigned') {
    return 'assigned';
  }
  if (enq.qualificationScore >= 60 || enq.journeyStage === 'qualified') {
    return 'qualified';
  }
  return 'lead_generated';
}

export async function getAdsManagerOverview(scope: AdsManagerScope) {
  const isAll = ADMIN_ROLES.has(scope.role);
  const enquiryWhere = isAll ? {} : { assignId: scope.userId };
  const visitWhere = isAll ? {} : { executiveId: scope.userId };

  const [campaigns, enquiries, siteVisits, properties, executives, integrations] = await Promise.all([
    prisma.adCampaign.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.enquiry.findMany({
      where: enquiryWhere,
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true, email: true } },
        property: { select: { id: true, projectName: true } },
        flat: { select: { id: true, plotNumber: true, costPer: true, status: true } },
        histories: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: { id: true, actionType: true, title: true, nextFollowUp: true, createdAt: true },
        },
        siteVisits: {
          orderBy: { scheduledAt: 'desc' },
          take: 3,
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 250,
    }),
    prisma.siteVisit.findMany({
      where: visitWhere,
      include: {
        enquiry: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            mobile: true,
            budget: true,
            status: true,
            propertyId: true,
          },
        },
        campaign: { select: { id: true, name: true, channel: true } },
      },
      orderBy: { scheduledAt: 'desc' },
      take: 150,
    }),
    prisma.property.findMany({ select: { id: true, projectName: true }, orderBy: { projectName: 'asc' } }),
    prisma.user.findMany({
      where: { status: 'active', role: { in: ['salescrm', 'crmuser', 'admin'] } },
      select: { id: true, firstName: true, lastName: true, email: true, role: true },
      orderBy: { firstName: 'asc' },
    }),
    prisma.adIntegration.findMany({ orderBy: { platform: 'asc' } }),
  ]);

  const propMap = new Map(properties.map((p) => [p.id, p.projectName]));
  const execMap = new Map(executives.map((u) => [u.id, `${u.firstName} ${u.lastName}`.trim()]));

  // Normalize leads with computed journey stage & revenue
  const normalizedLeads = enquiries.map((e) => {
    const flatCost = Number(String(e.flat?.costPer || 0).replace(/[^0-9.]/g, '')) || 0;
    const bookedVal = Number(e.bookedAmount || (e.salesStatus === 'booked' ? flatCost : 0));
    const quotedVal = Number(e.quotedAmount || flatCost);
    const negotiatedVal = Number(e.negotiatedAmount || 0);
    const followUpCount = e.histories.filter((h) => h.nextFollowUp || h.actionType.includes('follow')).length;
    const stage = computeJourneyStage({
      salesStatus: e.salesStatus,
      journeyStage: e.journeyStage,
      assignId: e.assignId,
      qualificationScore: e.qualificationScore,
      bookedAmount: bookedVal,
      negotiatedAmount: negotiatedVal,
      quotedAmount: quotedVal,
      siteVisitCount: e.siteVisits.length,
      followUpCount,
    });

    return {
      id: e.id,
      name: `${e.firstName} ${e.lastName}`.trim(),
      mobile: e.mobile,
      email: e.email,
      sourceOfInquiry: e.sourceOfInquiry,
      campaignId: e.campaignId,
      utmSource: e.utmSource,
      utmCampaign: e.utmCampaign,
      status: e.status,
      salesStatus: e.salesStatus,
      budget: e.budget,
      qualificationScore: e.qualificationScore,
      buyingIntent: e.buyingIntent,
      preferredLocation: e.preferredLocation || e.town,
      preferredConfig: e.preferredConfig || '2 BHK',
      journeyStage: stage,
      quotedAmount: quotedVal,
      negotiatedAmount: negotiatedVal,
      bookedAmount: bookedVal,
      negotiationNotes: e.negotiationNotes,
      propertyId: e.propertyId,
      propertyName: e.property?.projectName || '-',
      flatNumber: e.flat?.plotNumber || '-',
      assignId: e.assignId,
      assigneeName: e.assignee ? `${e.assignee.firstName} ${e.assignee.lastName}`.trim() : 'Unassigned',
      nextFollowUp: e.histories.find((h) => h.nextFollowUp)?.nextFollowUp || null,
      siteVisitsCount: e.siteVisits.length,
      createdAt: e.createdAt,
    };
  });

  // Per-campaign ROI & Funnel attribution
  const enrichedCampaigns = campaigns.map((c) => {
    const campLeads = normalizedLeads.filter(
      (l) => l.campaignId === c.id || (c.utmCampaign && l.utmCampaign === c.utmCampaign)
    );
    const qualifiedCount = campLeads.filter((l) => l.qualificationScore >= 60 || l.status === 'hot').length;
    const campVisits = siteVisits.filter((v) => v.campaignId === c.id);
    const attendedVisits = campVisits.filter((v) => v.attendance === 'attended' || v.status === 'completed').length;
    const bookedLeads = campLeads.filter((l) => l.journeyStage === 'booked');
    const revenue = bookedLeads.reduce((acc, l) => acc + l.bookedAmount, 0);
    const spent = Number(c.spent);
    const budget = Number(c.budget);
    const cpl = campLeads.length > 0 ? Math.round(spent / campLeads.length) : 0;
    const cpb = bookedLeads.length > 0 ? Math.round(spent / bookedLeads.length) : 0;
    const roiPct = spent > 0 ? Math.round(((revenue - spent) / spent) * 100) : 0;
    const roas = spent > 0 ? Number((revenue / spent).toFixed(1)) : 0;
    const ctr = c.impressions > 0 ? Number(((c.clicks / c.impressions) * 100).toFixed(2)) : 0;

    return {
      id: c.id,
      name: c.name,
      channel: c.channel,
      objective: c.objective,
      status: c.status,
      propertyId: c.propertyId,
      propertyName: c.propertyId ? propMap.get(c.propertyId) || 'All Projects' : 'All Projects',
      budget,
      spent,
      impressions: c.impressions,
      clicks: c.clicks,
      ctr,
      utmSource: c.utmSource,
      utmMedium: c.utmMedium,
      utmCampaign: c.utmCampaign,
      landingUrl: c.landingUrl,
      autoAssign: c.autoAssign,
      leadsCount: campLeads.length,
      qualifiedCount,
      visitsCount: campVisits.length,
      attendedVisits,
      bookingsCount: bookedLeads.length,
      revenue,
      cpl,
      cpb,
      roiPct,
      roas,
      createdAt: c.createdAt,
    };
  });

  // Channel-wise rollup
  const channelMap = new Map<
    string,
    { channel: string; campaigns: number; spent: number; leads: number; visits: number; bookings: number; revenue: number }
  >();
  for (const c of enrichedCampaigns) {
    const existing = channelMap.get(c.channel) || {
      channel: c.channel,
      campaigns: 0,
      spent: 0,
      leads: 0,
      visits: 0,
      bookings: 0,
      revenue: 0,
    };
    existing.campaigns += 1;
    existing.spent += c.spent;
    existing.leads += c.leadsCount;
    existing.visits += c.visitsCount;
    existing.bookings += c.bookingsCount;
    existing.revenue += c.revenue;
    channelMap.set(c.channel, existing);
  }

  const totalSpent = enrichedCampaigns.reduce((s, c) => s + c.spent, 0);
  const totalBudget = enrichedCampaigns.reduce((s, c) => s + c.budget, 0);
  const totalImpressions = enrichedCampaigns.reduce((s, c) => s + c.impressions, 0);
  const totalClicks = enrichedCampaigns.reduce((s, c) => s + c.clicks, 0);
  const totalLeads = normalizedLeads.length;
  const qualifiedLeads = normalizedLeads.filter((l) => l.qualificationScore >= 60 || l.status === 'hot').length;
  const assignedLeads = normalizedLeads.filter((l) => l.assignId > 0).length;
  const followUpActive = normalizedLeads.filter((l) => l.nextFollowUp !== null || l.journeyStage === 'follow_up').length;
  const totalVisits = siteVisits.length;
  const attendedVisits = siteVisits.filter((v) => v.attendance === 'attended' || v.status === 'completed').length;
  const negotiationDeals = normalizedLeads.filter((l) => l.journeyStage === 'negotiation').length;
  const bookedDeals = normalizedLeads.filter((l) => l.journeyStage === 'booked');
  const totalRevenue = bookedDeals.reduce((s, l) => s + l.bookedAmount, 0);
  const overallRoiPct = totalSpent > 0 ? Math.round(((totalRevenue - totalSpent) / totalSpent) * 100) : 0;
  const overallRoas = totalSpent > 0 ? Number((totalRevenue / totalSpent).toFixed(1)) : 0;

  return {
    summary: {
      activeCampaigns: enrichedCampaigns.filter((c) => c.status === 'active').length,
      totalCampaigns: enrichedCampaigns.length,
      totalBudget,
      totalSpent,
      totalImpressions,
      totalClicks,
      totalLeads,
      qualifiedLeads,
      assignedLeads,
      followUpActive,
      totalVisits,
      attendedVisits,
      negotiationDeals,
      totalBookings: bookedDeals.length,
      totalRevenue,
      cpl: totalLeads > 0 ? Math.round(totalSpent / totalLeads) : 0,
      costPerVisit: totalVisits > 0 ? Math.round(totalSpent / totalVisits) : 0,
      costPerBooking: bookedDeals.length > 0 ? Math.round(totalSpent / bookedDeals.length) : 0,
      overallRoiPct,
      overallRoas,
    },
    journeyStages: [
      { key: 'campaigns', label: '1. Campaigns Active', count: enrichedCampaigns.filter((c) => c.status === 'active').length },
      { key: 'lead_generated', label: '2. Leads Generated', count: totalLeads },
      { key: 'qualified', label: '3. Qualified Prospects', count: qualifiedLeads },
      { key: 'assigned', label: '4. Smart Assigned', count: assignedLeads },
      { key: 'follow_up', label: '5. Follow-up Active', count: followUpActive },
      { key: 'site_visit', label: '6. Site Visits', count: totalVisits },
      { key: 'negotiation', label: '7. In Negotiation', count: negotiationDeals },
      { key: 'booked', label: '8. Booked & Revenue', count: bookedDeals.length },
    ],
    channelBreakdown: Array.from(channelMap.values()),
    campaigns: enrichedCampaigns,
    leads: normalizedLeads,
    siteVisits: siteVisits.map((v) => ({
      id: v.id,
      enquiryId: v.enquiryId,
      leadName: v.enquiry ? `${v.enquiry.firstName} ${v.enquiry.lastName}`.trim() : '-',
      leadMobile: v.enquiry?.mobile || '-',
      leadBudget: v.enquiry?.budget || '-',
      campaignId: v.campaignId,
      campaignName: v.campaign?.name || 'Direct / Organic',
      propertyId: v.propertyId || v.enquiry?.propertyId || null,
      propertyName:
        (v.propertyId && propMap.get(v.propertyId)) ||
        (v.enquiry?.propertyId && propMap.get(v.enquiry.propertyId)) ||
        '-',
      executiveId: v.executiveId,
      executiveName: v.executiveId ? execMap.get(v.executiveId) || 'Executive' : 'Unassigned',
      scheduledAt: v.scheduledAt,
      status: v.status,
      attendance: v.attendance,
      pickupRequired: v.pickupRequired,
      feedback: v.feedback,
      interestRating: v.interestRating,
    })),
    properties: properties.map((p) => ({ id: p.id, name: p.projectName })),
    executives: executives.map((u) => ({
      id: u.id,
      name: `${u.firstName} ${u.lastName}`.trim(),
      email: u.email,
      role: u.role,
    })),
    integrations: integrations.map((i) => ({
      id: i.id,
      platform: i.platform,
      accountName: i.accountName,
      adAccountId: i.adAccountId,
      pageId: i.pageId,
      hasToken: Boolean(i.accessToken && i.accessToken.length > 0),
      tokenPreview: i.accessToken
        ? i.accessToken.length > 10
          ? `${i.accessToken.slice(0, 6)}...${i.accessToken.slice(-4)}`
          : '••••••'
        : null,
      webhookSecret: i.webhookSecret,
      status: i.status,
      lastSyncedAt: i.lastSyncedAt,
      lastSyncMessage: i.lastSyncMessage,
    })),
  };
}

export async function createAdCampaign(
  data: {
    name: string;
    channel: string;
    objective: string;
    status?: string;
    propertyId?: number | null;
    budget: number;
    spent?: number;
    impressions?: number;
    clicks?: number;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    landingUrl?: string;
    startDate?: string | null;
    endDate?: string | null;
    autoAssign?: boolean;
  },
  createdBy: number
) {
  const slug = data.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 40);
  const utmCampaign = data.utmCampaign || `${slug}_${Date.now().toString().slice(-4)}`;
  const utmSource = data.utmSource || data.channel;
  const utmMedium = data.utmMedium || (data.channel === 'organic' ? 'organic' : 'cpc');

  return prisma.adCampaign.create({
    data: {
      name: data.name,
      channel: data.channel,
      objective: data.objective,
      status: data.status || 'active',
      propertyId: data.propertyId || null,
      budget: data.budget,
      spent: data.spent || 0,
      impressions: data.impressions || 0,
      clicks: data.clicks || 0,
      utmSource,
      utmMedium,
      utmCampaign,
      landingUrl: data.landingUrl || `https://bhumione.com/book?utm_source=${utmSource}&utm_campaign=${utmCampaign}`,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      autoAssign: data.autoAssign ?? true,
      createdBy,
    },
  });
}

export async function updateAdCampaign(
  id: number,
  data: Partial<{
    name: string;
    channel: string;
    objective: string;
    status: string;
    propertyId: number | null;
    budget: number;
    spent: number;
    impressions: number;
    clicks: number;
    autoAssign: boolean;
  }>
) {
  return prisma.adCampaign.update({
    where: { id },
    data,
  });
}

export async function deleteAdCampaign(id: number) {
  return prisma.adCampaign.delete({ where: { id } });
}

export async function captureAdLead(
  input: {
    campaignId?: number | null;
    firstName: string;
    lastName?: string;
    mobile: string;
    email?: string;
    budget?: string;
    preferredLocation?: string;
    preferredConfig?: string;
    buyingIntent?: string;
    propertyId?: number | null;
    assignId?: number | null;
    remarks?: string;
  },
  actorUserId: number
) {
  const campaign = input.campaignId
    ? await prisma.adCampaign.findUnique({ where: { id: input.campaignId } })
    : null;

  // Pick a valid property, tower, plot, state, city fallback so Enquiry FKs succeed cleanly
  const propertyId =
    input.propertyId ||
    campaign?.propertyId ||
    (await prisma.property.findFirst({ select: { id: true } }))?.id;
  if (!propertyId) throw new Error('Please create at least one Project/Property first.');

  let plot = await prisma.plot.findFirst({
    where: { propertyId },
    select: { id: true, towerId: true, floorId: true, costPer: true },
  });
  if (!plot) {
    plot = await prisma.plot.findFirst({
      select: { id: true, towerId: true, floorId: true, costPer: true },
    });
  }
  if (!plot) throw new Error('Please add at least one Flat/Unit in Inventory first.');

  const prop = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { stateId: true, cityId: true },
  });
  const stateId = prop?.stateId || (await prisma.state.findFirst({ select: { id: true } }))?.id || 1;
  const cityId = prop?.cityId || (await prisma.city.findFirst({ select: { id: true } }))?.id || 1;

  // Smart assignment if autoAssign enabled and no manual assignId provided
  let targetExecId = input.assignId || null;
  if (!targetExecId && (campaign?.autoAssign ?? true)) {
    targetExecId = await pickSmartExecutive(propertyId);
  }
  if (!targetExecId) targetExecId = actorUserId;

  const intent = input.buyingIntent || 'high';
  const score = intent === 'high' ? 85 : intent === 'medium' ? 65 : 35;
  const status = intent === 'high' ? 'hot' : intent === 'medium' ? 'warm' : 'cold';

  const now = new Date();
  const created = await prisma.enquiry.create({
    data: {
      assignId: targetExecId,
      firstName: input.firstName.trim(),
      lastName: (input.lastName || '').trim() || 'Buyer',
      email: input.email?.trim() || `${input.mobile.replace(/\D/g, '').slice(-10)}@lead.bhumione.in`,
      mobile: input.mobile.trim(),
      street: input.preferredLocation || 'Ad Lead Inquiry',
      town: input.preferredLocation || 'City Center',
      stateId,
      cityId,
      sourceOfInquiry: campaign ? `${campaign.channel.replace('_', ' ')} (${campaign.name})` : 'Ads Manager',
      status,
      lead: 'accepted',
      salesStatus: 'pending',
      inquiryDate: now.toISOString().slice(0, 10),
      inquiryTime: now.toTimeString().slice(0, 5),
      propertyId,
      towerId: plot.towerId ?? 1,
      floorId: String(plot.floorId ?? 1),
      flatId: plot.id,
      budget: input.budget || '50-80 Lakhs',
      remarks: input.remarks || 'Captured via Ads Manager',
      campaignId: campaign?.id || null,
      utmSource: campaign?.utmSource || 'ads_manager',
      utmMedium: campaign?.utmMedium || 'cpc',
      utmCampaign: campaign?.utmCampaign || null,
      qualificationScore: score,
      buyingIntent: intent,
      preferredLocation: input.preferredLocation || null,
      preferredConfig: input.preferredConfig || '2 BHK',
      journeyStage: targetExecId ? 'assigned' : 'qualified',
      quotedAmount: Number(String(plot.costPer || 0).replace(/[^0-9.]/g, '')) || 0,
    },
  });

  if (targetExecId) {
    await assignLeadWithLog({
      enquiryId: created.id,
      assignId: targetExecId,
      mode: input.assignId ? 'manual' : 'auto',
      actorUserId,
      reason: campaign ? `Campaign: ${campaign.name}` : 'Direct Ad Capture',
    });
  }

  return created;
}

export async function qualifyAndRouteLead(
  enquiryId: number,
  data: {
    qualificationScore?: number;
    buyingIntent?: string;
    budget?: string;
    preferredLocation?: string;
    preferredConfig?: string;
    journeyStage?: string;
    assignId?: number | null;
    autoAssign?: boolean;
    nextFollowUp?: string | null;
    followUpNote?: string;
  },
  actorName: string
) {
  const existing = await prisma.enquiry.findUnique({ where: { id: enquiryId } });
  if (!existing) throw new Error('Lead not found');

  const score = data.qualificationScore ?? existing.qualificationScore;
  const intent = data.buyingIntent ?? existing.buyingIntent;
  const status = score >= 75 || intent === 'high' ? 'hot' : score >= 45 || intent === 'medium' ? 'warm' : 'cold';

  let nextAssignId = existing.assignId;
  if (data.autoAssign) {
    const picked = await pickSmartExecutive(existing.propertyId);
    if (picked) nextAssignId = picked;
  } else if (data.assignId) {
    nextAssignId = data.assignId;
  }

  const updated = await prisma.enquiry.update({
    where: { id: enquiryId },
    data: {
      qualificationScore: score,
      buyingIntent: intent,
      status,
      budget: data.budget ?? existing.budget,
      preferredLocation: data.preferredLocation ?? existing.preferredLocation,
      preferredConfig: data.preferredConfig ?? existing.preferredConfig,
      journeyStage: data.journeyStage ?? (data.nextFollowUp ? 'follow_up' : 'qualified'),
    },
  });

  if (nextAssignId && nextAssignId !== existing.assignId) {
    await assignLeadWithLog({
      enquiryId,
      assignId: nextAssignId,
      mode: data.autoAssign ? 'auto' : 'manual',
      reason: `Updated via Ads Manager Qualification (${actorName})`,
    });
  }

  if (data.nextFollowUp || data.followUpNote) {
    await prisma.enquiryHistory.create({
      data: {
        enquiryId,
        actorName,
        actionType: 'follow_up_scheduled',
        title: 'Follow-up Scheduled via Ads Manager',
        description: data.followUpNote || 'Scheduled call / WhatsApp follow-up',
        nextFollowUp: data.nextFollowUp ? new Date(data.nextFollowUp) : null,
      },
    });
  }

  return updated;
}

export async function createSiteVisit(
  data: {
    enquiryId: number;
    propertyId?: number | null;
    executiveId?: number | null;
    scheduledAt: string;
    pickupRequired?: boolean;
    feedback?: string;
  },
  actorName: string
) {
  const enq = await prisma.enquiry.findUnique({ where: { id: data.enquiryId } });
  if (!enq) throw new Error('Lead not found');

  const visit = await prisma.siteVisit.create({
    data: {
      enquiryId: enq.id,
      campaignId: enq.campaignId,
      propertyId: data.propertyId || enq.propertyId,
      executiveId: data.executiveId || enq.assignId,
      scheduledAt: new Date(data.scheduledAt),
      status: 'scheduled',
      attendance: 'pending',
      pickupRequired: Boolean(data.pickupRequired),
      feedback: data.feedback || null,
    },
  });

  await prisma.enquiry.update({
    where: { id: enq.id },
    data: { journeyStage: 'site_visit' },
  });

  await prisma.enquiryHistory.create({
    data: {
      enquiryId: enq.id,
      actorName,
      actionType: 'site_visit_scheduled',
      title: 'Site Visit Scheduled',
      description: `Scheduled for ${new Date(data.scheduledAt).toLocaleString('en-IN')}`,
    },
  });

  return visit;
}

export async function updateSiteVisit(
  visitId: number,
  data: {
    status?: string;
    attendance?: string;
    feedback?: string;
    interestRating?: number;
  },
  actorName: string
) {
  const visit = await prisma.siteVisit.update({
    where: { id: visitId },
    data,
  });

  if (data.attendance === 'attended' || data.status === 'completed') {
    await prisma.enquiry.update({
      where: { id: visit.enquiryId },
      data: { salesStatus: 'visited', journeyStage: 'site_visit' },
    });
    await prisma.enquiryHistory.create({
      data: {
        enquiryId: visit.enquiryId,
        actorName,
        actionType: 'site_visit_completed',
        title: 'Site Visit Completed',
        description: data.feedback || `Buyer attended site visit (Rating: ${data.interestRating || '-'}/5)`,
      },
    });
  }

  return visit;
}

export async function updateNegotiationAndBooking(
  enquiryId: number,
  data: {
    journeyStage: 'negotiation' | 'booked';
    quotedAmount?: number;
    negotiatedAmount?: number;
    bookedAmount?: number;
    negotiationNotes?: string;
  },
  actorName: string
) {
  const isBooked = data.journeyStage === 'booked';
  const updated = await prisma.enquiry.update({
    where: { id: enquiryId },
    data: {
      journeyStage: data.journeyStage,
      salesStatus: isBooked ? 'booked' : undefined,
      quotedAmount: data.quotedAmount,
      negotiatedAmount: data.negotiatedAmount,
      bookedAmount: data.bookedAmount ?? (isBooked ? data.negotiatedAmount || data.quotedAmount : undefined),
      negotiationNotes: data.negotiationNotes,
    },
  });

  await prisma.enquiryHistory.create({
    data: {
      enquiryId,
      actorName,
      actionType: isBooked ? 'deal_booked' : 'negotiation_update',
      title: isBooked ? 'Property Booked via Marketing Funnel' : 'Negotiation Updated',
      description:
        data.negotiationNotes ||
        `Amount: ₹${Number(data.bookedAmount || data.negotiatedAmount || data.quotedAmount || 0).toLocaleString('en-IN')}`,
    },
  });

  return updated;
}

export async function seedSampleAdsData(actorUserId: number) {
  const existingCount = await prisma.adCampaign.count();
  if (existingCount > 0) {
    return { seeded: false, message: 'Campaigns already exist.' };
  }

  const prop = await prisma.property.findFirst({ select: { id: true, projectName: true } });
  const c1 = await createAdCampaign(
    {
      name: 'Skyline Residences — Meta 2/3 BHK Launch',
      channel: 'meta_ads',
      objective: 'lead_generation',
      status: 'active',
      propertyId: prop?.id || null,
      budget: 150000,
      spent: 94000,
      impressions: 185000,
      clicks: 4620,
      utmSource: 'facebook',
      utmMedium: 'paid_social',
      utmCampaign: 'skyline_2_3bhk_meta',
      autoAssign: true,
    },
    actorUserId
  );

  const c2 = await createAdCampaign(
    {
      name: 'Luxury Flats Near Highway — Google Search',
      channel: 'google_ads',
      objective: 'site_visit',
      status: 'active',
      propertyId: prop?.id || null,
      budget: 120000,
      spent: 78500,
      impressions: 92000,
      clicks: 3890,
      utmSource: 'google',
      utmMedium: 'cpc',
      utmCampaign: 'luxury_flats_search',
      autoAssign: true,
    },
    actorUserId
  );

  const c3 = await createAdCampaign(
    {
      name: 'Project Walkthrough Video — YouTube Ads',
      channel: 'youtube',
      objective: 'project_launch',
      status: 'active',
      propertyId: prop?.id || null,
      budget: 80000,
      spent: 42000,
      impressions: 240000,
      clicks: 2940,
      utmSource: 'youtube',
      utmMedium: 'video',
      utmCampaign: 'walkthrough_yt',
      autoAssign: true,
    },
    actorUserId
  );

  // Link any existing enquiries without campaignId across these campaigns so ROI renders immediately
  const unlinked = await prisma.enquiry.findMany({
    where: { campaignId: null },
    select: { id: true, salesStatus: true, flat: { select: { costPer: true } } },
    take: 12,
  });

  const campIds = [c1.id, c2.id, c3.id];
  for (let i = 0; i < unlinked.length; i++) {
    const enq = unlinked[i];
    const cid = campIds[i % campIds.length];
    const totalCost = Number(String(enq.flat?.costPer || 0).replace(/[^0-9.]/g, '')) || 5800000;
    await prisma.enquiry.update({
      where: { id: enq.id },
      data: {
        campaignId: cid,
        qualificationScore: enq.salesStatus === 'booked' ? 95 : 70,
        buyingIntent: enq.salesStatus === 'booked' ? 'high' : 'medium',
        quotedAmount: totalCost,
        bookedAmount: enq.salesStatus === 'booked' ? totalCost : null,
        journeyStage: enq.salesStatus === 'booked' ? 'booked' : enq.salesStatus === 'visited' ? 'site_visit' : 'assigned',
      },
    });
  }

  return { seeded: true, count: 3 };
}

export async function connectAdPlatform(
  data: {
    platform: 'meta_ads' | 'google_ads' | 'youtube';
    accountName: string;
    adAccountId: string;
    pageId?: string;
    accessToken?: string;
  },
  userId: number
) {
  const existing = await prisma.adIntegration.findUnique({ where: { platform: data.platform } });
  const webhookSecret =
    existing?.webhookSecret || `bhumi_${data.platform}_${Math.random().toString(36).slice(2, 12)}`;

  const saved = await prisma.adIntegration.upsert({
    where: { platform: data.platform },
    update: {
      accountName: data.accountName.trim(),
      adAccountId: data.adAccountId.trim(),
      pageId: data.pageId?.trim() || null,
      accessToken: data.accessToken?.trim() || existing?.accessToken || null,
      status: 'connected',
      lastSyncMessage: 'Account connected. Click "Sync Live Data" to fetch campaigns.',
    },
    create: {
      platform: data.platform,
      accountName: data.accountName.trim(),
      adAccountId: data.adAccountId.trim(),
      pageId: data.pageId?.trim() || null,
      accessToken: data.accessToken?.trim() || null,
      webhookSecret,
      status: 'connected',
      lastSyncMessage: 'Account connected. Click "Sync Live Data" to fetch campaigns.',
      createdBy: userId,
    },
  });

  return saved;
}

export async function disconnectAdPlatform(platform: string) {
  const existing = await prisma.adIntegration.findUnique({ where: { platform } });
  if (!existing) return { disconnected: true };
  await prisma.adIntegration.update({
    where: { platform },
    data: {
      status: 'disconnected',
      accessToken: null,
      lastSyncMessage: 'Disconnected by admin.',
    },
  });
  return { disconnected: true };
}

export async function syncAdPlatform(platform: 'meta_ads' | 'google_ads' | 'youtube', actorUserId: number) {
  const integration = await prisma.adIntegration.findUnique({ where: { platform } });
  if (!integration || integration.status !== 'connected') {
    throw new Error(`Please connect your ${platform.replace('_', ' ')} account first.`);
  }

  let syncedCount = 0;
  let message = '';

  if (platform === 'meta_ads' && integration.accessToken && !integration.accessToken.startsWith('demo')) {
    const cleanActId = integration.adAccountId.replace(/^act_/, '');
    const url = `https://graph.facebook.com/v19.0/act_${encodeURIComponent(
      cleanActId
    )}/campaigns?fields=id,name,status,objective,daily_budget,lifetime_budget,insights{spend,impressions,clicks}&limit=25&access_token=${encodeURIComponent(
      integration.accessToken
    )}`;

    const resp = await fetch(url);
    const json = (await resp.json()) as {
      data?: Array<{
        id: string;
        name: string;
        status?: string;
        objective?: string;
        daily_budget?: string;
        lifetime_budget?: string;
        insights?: { data?: Array<{ spend?: string; impressions?: string; clicks?: string }> };
      }>;
      error?: { message?: string };
    };

    if (!resp.ok || json.error) {
      const errMsg = json.error?.message || `Meta Graph API returned HTTP ${resp.status}`;
      await prisma.adIntegration.update({
        where: { platform },
        data: { lastSyncedAt: new Date(), lastSyncMessage: `Sync error: ${errMsg}` },
      });
      throw new Error(errMsg);
    }

    const items = json.data || [];
    for (const c of items) {
      const insight = c.insights?.data?.[0];
      const spent = Number(insight?.spend || 0);
      const impressions = Number(insight?.impressions || 0);
      const clicks = Number(insight?.clicks || 0);
      const budget = Number(c.lifetime_budget || c.daily_budget || 0) / 100 || 50000;
      const status = c.status === 'ACTIVE' ? 'active' : c.status === 'PAUSED' ? 'paused' : 'draft';

      const existingCamp = await prisma.adCampaign.findFirst({ where: { externalCampaignId: c.id } });
      if (existingCamp) {
        await prisma.adCampaign.update({
          where: { id: existingCamp.id },
          data: { name: c.name, status, budget, spent, impressions, clicks },
        });
      } else {
        await prisma.adCampaign.create({
          data: {
            externalCampaignId: c.id,
            name: c.name,
            channel: 'meta_ads',
            objective: 'lead_generation',
            status,
            budget,
            spent,
            impressions,
            clicks,
            utmSource: 'facebook',
            utmMedium: 'paid_social',
            utmCampaign: `meta_${c.id}`,
            autoAssign: true,
            createdBy: actorUserId,
          },
        });
      }
      syncedCount++;
    }
    message = `Synced ${syncedCount} live Meta (FB/IG) campaigns from act_${cleanActId}.`;
  } else {
    // Non-token / Google / YouTube / Sandbox connection: verify webhook & existing campaigns
    const count = await prisma.adCampaign.count({ where: { channel: platform } });
    syncedCount = count;
    message =
      platform === 'meta_ads'
        ? `Webhook & account active (${count} Meta campaigns). Add a live Meta Access Token to pull Graph API spend/clicks.`
        : `Account ${integration.adAccountId} active (${count} ${platform.replace('_', ' ')} campaigns tracked).`;
  }

  await prisma.adIntegration.update({
    where: { platform },
    data: {
      lastSyncedAt: new Date(),
      lastSyncMessage: message,
    },
  });

  return { syncedCount, message };
}

export async function ingestWebhookLead(
  platform: string,
  secret: string,
  payload: Record<string, unknown>
) {
  const integration = await prisma.adIntegration.findUnique({ where: { platform } });
  if (!integration || integration.webhookSecret !== secret) {
    throw new Error('Invalid webhook secret or platform not connected');
  }

  const fullName = String(payload.full_name || payload.name || payload.firstName || 'Ad Lead').trim();
  const parts = fullName.split(/\s+/);
  const firstName = String(payload.first_name || payload.firstName || parts[0] || 'Buyer');
  const lastName = String(payload.last_name || payload.lastName || parts.slice(1).join(' ') || 'Lead');
  const mobile = String(payload.phone_number || payload.phone || payload.mobile || '').trim();
  if (!mobile) throw new Error('Webhook payload must include phone / phone_number / mobile');

  const utmCamp = payload.utm_campaign ? String(payload.utm_campaign) : undefined;
  const camp = utmCamp
    ? await prisma.adCampaign.findFirst({ where: { utmCampaign: utmCamp } })
    : await prisma.adCampaign.findFirst({ where: { channel: platform }, orderBy: { createdAt: 'desc' } });

  return captureAdLead(
    {
      campaignId: camp?.id || null,
      firstName,
      lastName,
      mobile,
      email: payload.email ? String(payload.email) : undefined,
      budget: payload.budget ? String(payload.budget) : '50-80 Lakhs',
      preferredLocation: payload.city || payload.location ? String(payload.city || payload.location) : undefined,
      preferredConfig: payload.config || payload.bhk ? String(payload.config || payload.bhk) : '2 BHK',
      buyingIntent: 'high',
      remarks: `Auto-captured from ${platform} webhook`,
    },
    integration.createdBy || 1
  );
}
