import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { asyncHandler } from '../middlewares/error.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  captureAdLead,
  connectAdPlatform,
  createAdCampaign,
  createSiteVisit,
  deleteAdCampaign,
  disconnectAdPlatform,
  getAdsManagerOverview,
  ingestWebhookLead,
  qualifyAndRouteLead,
  seedSampleAdsData,
  syncAdPlatform,
  updateAdCampaign,
  updateNegotiationAndBooking,
  updateSiteVisit,
} from '../services/ads-manager.service';

const router = Router();

const campaignSchema = z.object({
  name: z.string().min(2).max(160),
  channel: z.enum(['meta_ads', 'google_ads', 'youtube', 'portal', 'landing_page', 'organic']),
  objective: z.enum(['lead_generation', 'site_visit', 'brand_awareness', 'project_launch']).default('lead_generation'),
  status: z.enum(['active', 'paused', 'draft', 'completed']).optional(),
  propertyId: z.coerce.number().int().positive().nullable().optional(),
  budget: z.coerce.number().min(0),
  spent: z.coerce.number().min(0).optional(),
  impressions: z.coerce.number().int().min(0).optional(),
  clicks: z.coerce.number().int().min(0).optional(),
  utmSource: z.string().max(80).optional(),
  utmMedium: z.string().max(80).optional(),
  utmCampaign: z.string().max(120).optional(),
  landingUrl: z.string().max(500).optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  autoAssign: z.boolean().optional(),
});

const captureLeadSchema = z.object({
  campaignId: z.coerce.number().int().positive().nullable().optional(),
  firstName: z.string().min(1).max(80),
  lastName: z.string().max(80).optional(),
  mobile: z.string().min(7).max(20),
  email: z.string().email().optional().or(z.literal('')),
  budget: z.string().max(80).optional(),
  preferredLocation: z.string().max(120).optional(),
  preferredConfig: z.string().max(60).optional(),
  buyingIntent: z.enum(['high', 'medium', 'low']).optional(),
  propertyId: z.coerce.number().int().positive().nullable().optional(),
  assignId: z.coerce.number().int().positive().nullable().optional(),
  remarks: z.string().max(500).optional(),
});

const qualifySchema = z.object({
  qualificationScore: z.coerce.number().int().min(0).max(100).optional(),
  buyingIntent: z.enum(['high', 'medium', 'low']).optional(),
  budget: z.string().max(80).optional(),
  preferredLocation: z.string().max(120).optional(),
  preferredConfig: z.string().max(60).optional(),
  journeyStage: z.string().max(40).optional(),
  assignId: z.coerce.number().int().positive().nullable().optional(),
  autoAssign: z.boolean().optional(),
  nextFollowUp: z.string().nullable().optional(),
  followUpNote: z.string().max(500).optional(),
});

const siteVisitSchema = z.object({
  enquiryId: z.coerce.number().int().positive(),
  propertyId: z.coerce.number().int().positive().nullable().optional(),
  executiveId: z.coerce.number().int().positive().nullable().optional(),
  scheduledAt: z.string().min(8),
  pickupRequired: z.boolean().optional(),
  feedback: z.string().max(500).optional(),
});

const updateVisitSchema = z.object({
  status: z.enum(['scheduled', 'confirmed', 'completed', 'no_show', 'rescheduled', 'cancelled']).optional(),
  attendance: z.enum(['pending', 'attended', 'missed']).optional(),
  feedback: z.string().max(1000).optional(),
  interestRating: z.coerce.number().int().min(1).max(5).optional(),
});

const negotiationSchema = z.object({
  journeyStage: z.enum(['negotiation', 'booked']),
  quotedAmount: z.coerce.number().min(0).optional(),
  negotiatedAmount: z.coerce.number().min(0).optional(),
  bookedAmount: z.coerce.number().min(0).optional(),
  negotiationNotes: z.string().max(1000).optional(),
});

const connectPlatformSchema = z.object({
  platform: z.enum(['meta_ads', 'google_ads', 'youtube']),
  accountName: z.string().min(2).max(120),
  adAccountId: z.string().min(2).max(120),
  pageId: z.string().max(120).optional(),
  accessToken: z.string().max(2000).optional(),
});

router.get(
  '/overview',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await getAdsManagerOverview({
      userId: req.user!.id,
      role: req.user!.role,
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/campaigns',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  validate(campaignSchema),
  asyncHandler(async (req, res) => {
    const created = await createAdCampaign(req.body, req.user!.id);
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/campaigns/:id',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  validate(campaignSchema.partial()),
  asyncHandler(async (req, res) => {
    const updated = await updateAdCampaign(Number(req.params.id), req.body);
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/campaigns/:id',
  authenticate,
  authorize('superadmin', 'admin'),
  asyncHandler(async (req, res) => {
    await deleteAdCampaign(Number(req.params.id));
    res.json({ success: true, message: 'Campaign deleted' });
  })
);

router.post(
  '/capture-lead',
  authenticate,
  validate(captureLeadSchema),
  asyncHandler(async (req, res) => {
    const lead = await captureAdLead(req.body, req.user!.id);
    res.status(201).json({ success: true, data: lead });
  })
);

router.patch(
  '/leads/:id/qualify',
  authenticate,
  validate(qualifySchema),
  asyncHandler(async (req, res) => {
    const updated = await qualifyAndRouteLead(
      Number(req.params.id),
      req.body,
      req.user?.email || 'CRM User'
    );
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/site-visits',
  authenticate,
  validate(siteVisitSchema),
  asyncHandler(async (req, res) => {
    const visit = await createSiteVisit(req.body, req.user?.email || 'CRM User');
    res.status(201).json({ success: true, data: visit });
  })
);

router.patch(
  '/site-visits/:id',
  authenticate,
  validate(updateVisitSchema),
  asyncHandler(async (req, res) => {
    const visit = await updateSiteVisit(
      Number(req.params.id),
      req.body,
      req.user?.email || 'CRM User'
    );
    res.json({ success: true, data: visit });
  })
);

router.patch(
  '/leads/:id/negotiation',
  authenticate,
  validate(negotiationSchema),
  asyncHandler(async (req, res) => {
    const updated = await updateNegotiationAndBooking(
      Number(req.params.id),
      req.body,
      req.user?.email || 'CRM User'
    );
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/seed-demo',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  asyncHandler(async (req, res) => {
    const result = await seedSampleAdsData(req.user!.id);
    res.json({ success: true, data: result });
  })
);

router.post(
  '/integrations/connect',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  validate(connectPlatformSchema),
  asyncHandler(async (req, res) => {
    const saved = await connectAdPlatform(req.body, req.user!.id);
    res.json({ success: true, data: saved });
  })
);

router.post(
  '/integrations/:platform/disconnect',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  asyncHandler(async (req, res) => {
    const result = await disconnectAdPlatform(String(req.params.platform));
    res.json({ success: true, data: result });
  })
);

router.post(
  '/integrations/:platform/sync',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  asyncHandler(async (req, res) => {
    const platform = req.params.platform as 'meta_ads' | 'google_ads' | 'youtube';
    const result = await syncAdPlatform(platform, req.user!.id);
    res.json({ success: true, data: result });
  })
);

// Public webhook for Facebook Lead Ads / Instagram Lead Forms / Zapier / Google Lead Forms
router.post(
  '/webhook/:platform/:secret',
  asyncHandler(async (req, res) => {
    const lead = await ingestWebhookLead(String(req.params.platform), String(req.params.secret), req.body || {});
    res.status(201).json({ success: true, data: { enquiryId: lead.id } });
  })
);

export default router;
