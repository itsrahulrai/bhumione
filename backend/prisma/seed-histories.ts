import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function parseInquiryDate(dateStr: string): Date {
  const parsed = new Date(`${dateStr}T10:30:00`);
  if (!Number.isNaN(parsed.getTime())) return parsed;
  const d = new Date();
  d.setDate(d.getDate() - 7);
  return d;
}

function addHours(base: Date, hours: number): Date {
  return new Date(base.getTime() + hours * 60 * 60 * 1000);
}

async function main() {
  const enquiries = await prisma.enquiry.findMany({
    include: {
      property: { select: { projectName: true } },
      flat: { select: { plotName: true } },
      city: { select: { city: true } },
      assignee: { select: { id: true, firstName: true, lastName: true } },
      _count: { select: { histories: true } },
    },
    orderBy: { id: 'asc' },
  });

  let seededCount = 0;

  for (const lead of enquiries) {
    // Skip leads that already have multiple real activities logged
    if (lead._count.histories > 1) continue;

    const baseDate = parseInquiryDate(lead.inquiryDate);
    const project = lead.property?.projectName || 'BhumiOne Project';
    const unit = lead.flat?.plotName || 'Unit';
    const ownerName = lead.assignee
      ? `${lead.assignee.firstName} ${lead.assignee.lastName}`.trim()
      : 'Sales Executive';
    const budgetFormatted = Number(lead.budget || 0).toLocaleString('en-IN');
    const cityName = lead.city?.city || 'Local';

    const entries: Array<{
      enquiryId: number;
      userId: number | null;
      actorName: string;
      actionType: string;
      title: string;
      description: string | null;
      oldValue?: string | null;
      newValue?: string | null;
      nextFollowUp?: Date | null;
      createdAt: Date;
    }> = [];

    // 1. Lead Created
    entries.push({
      enquiryId: lead.id,
      userId: lead.assignId,
      actorName: 'BhumiOne CRM',
      actionType: 'created',
      title: 'Lead Created',
      description: `Captured via ${lead.sourceOfInquiry} from ${cityName} for ${project} (${unit}). Budget: ₹${budgetFormatted}.`,
      newValue: `${lead.status} / pending`,
      createdAt: baseDate,
    });

    // 2. Initial Qualification Call
    const callDate = addHours(baseDate, 3);
    entries.push({
      enquiryId: lead.id,
      userId: lead.assignId,
      actorName: ownerName,
      actionType: 'call',
      title:
        lead.status === 'cold'
          ? 'Introductory Call - Exploring Options'
          : 'Called - Interested in Project',
      description:
        lead.status === 'cold'
          ? `Spoke with ${lead.firstName} regarding ${project}. Currently comparing options around ₹${budgetFormatted}.`
          : `Connected with ${lead.firstName} ${lead.lastName}. Confirmed interest in ${unit} at ${project} within ₹${budgetFormatted} budget.`,
      nextFollowUp: lead.salesStatus === 'pending' ? addHours(callDate, 48) : null,
      createdAt: callDate,
    });

    // 3. Brochure & Floor Plan shared on WhatsApp
    const waDate = addHours(baseDate, 6);
    entries.push({
      enquiryId: lead.id,
      userId: lead.assignId,
      actorName: ownerName,
      actionType: 'whatsapp',
      title: 'Shared Brochure & Price Sheet',
      description: `Sent ${project} e-brochure, ${unit} floor plan, and payment schedule on WhatsApp (${lead.mobile}).`,
      createdAt: waDate,
    });

    // 4. Stage-specific progression
    if (lead.salesStatus === 'visited' || lead.salesStatus === 'booked') {
      const visitDate = addHours(baseDate, 52);
      entries.push({
        enquiryId: lead.id,
        userId: lead.assignId,
        actorName: ownerName,
        actionType: 'site_visit',
        title: `Site Visit Completed — ${project}`,
        description: `${lead.firstName} visited ${project} with family and inspected ${unit}. Liked the layout and connectivity.`,
        createdAt: visitDate,
      });

      entries.push({
        enquiryId: lead.id,
        userId: lead.assignId,
        actorName: ownerName,
        actionType: 'stage_change',
        title: 'Sales Stage Updated',
        description: `Moved ${lead.firstName}'s enquiry after physical site visit.`,
        oldValue: 'pending',
        newValue: 'visited',
        nextFollowUp: lead.salesStatus === 'visited' ? addHours(visitDate, 72) : null,
        createdAt: addHours(visitDate, 1),
      });
    }

    if (lead.salesStatus === 'booked') {
      const bookDate = addHours(baseDate, 120);
      entries.push({
        enquiryId: lead.id,
        userId: lead.assignId,
        actorName: ownerName,
        actionType: 'stage_change',
        title: 'Unit Booked & Token Received',
        description: `${lead.firstName} confirmed booking for ${unit} at ${project} (₹${budgetFormatted}). Documentation in progress.`,
        oldValue: 'visited',
        newValue: 'booked',
        createdAt: bookDate,
      });
    } else if (lead.salesStatus === 'pending') {
      const followDate = addHours(baseDate, 28);
      entries.push({
        enquiryId: lead.id,
        userId: lead.assignId,
        actorName: ownerName,
        actionType: 'follow_up',
        title:
          lead.lead === 'rejected'
            ? 'Follow-Up - Lead Disqualified'
            : 'Follow-Up Scheduled for Site Visit',
        description:
          lead.lead === 'rejected'
            ? `Client postponed purchase plan for ${project}; marked as rejected.`
            : `Scheduled follow-up call with ${lead.firstName} to finalize weekend site visit for ${unit}.`,
        nextFollowUp: lead.lead === 'rejected' ? null : addHours(followDate, 48),
        createdAt: followDate,
      });
    }

    await prisma.enquiryHistory.createMany({ data: entries });
    seededCount++;
  }

  console.log(`Seeded dynamic histories for ${seededCount} enquiries (total checked: ${enquiries.length}).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
