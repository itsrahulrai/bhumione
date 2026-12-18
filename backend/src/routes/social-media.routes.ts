import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { z } from 'zod';
import { env } from '../config/env';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { asyncHandler } from '../middlewares/error.middleware';
import { validate } from '../middlewares/validate.middleware';
import { verifyMetaWebhookSignature } from '../services/social-crypto.service';
import {
  associateSocialWithAdAccount,
  disconnectSocialAccount,
  getDiscoveredAccounts,
  getSocialOAuthConfigStatus,
  getSocialOAuthUrl,
  handleSocialOAuthCallback,
  listSocialAccounts,
  saveSelectedDiscoveredAccounts,
  type OAuthProvider,
} from '../services/social-oauth.service';
import {
  createOrUpdateSocialPost,
  createSocialMediaAsset,
  deleteSocialMediaAsset,
  getSocialDashboardData,
  publishPostToTargets,
  rescheduleSocialPost,
  syncSocialAnalytics,
} from '../services/social-media.service';

const router = Router();

const socialUploadDir = path.join(process.cwd(), 'uploads', 'social');
if (!fs.existsSync(socialUploadDir)) {
  fs.mkdirSync(socialUploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, socialUploadDir),
    filename: (_req, file, cb) => {
      const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
      cb(null, `${Date.now()}_${safe}`);
    },
  }),
  limits: { fileSize: 100 * 1024 * 1024 },
});

function getTenantId(req: { user?: { id: number } }) {
  // Single-tenant workspace isolation key; extend here if multi-tenant orgId is added to User
  return 1 || req.user?.id || 1;
}

// OAuth Config & Flows
router.get(
  '/oauth/config-status',
  authenticate,
  asyncHandler(async (_req, res) => {
    res.json({ success: true, data: getSocialOAuthConfigStatus() });
  })
);

router.get(
  '/oauth/:provider/url',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  asyncHandler(async (req, res) => {
    const provider = String(req.params.provider) as OAuthProvider;
    if (!['meta', 'linkedin', 'youtube'].includes(provider)) {
      res.status(400).json({ success: false, message: 'Unsupported OAuth provider' });
      return;
    }
    const data = getSocialOAuthUrl(provider, getTenantId(req), req.user!.id);
    res.json({ success: true, data });
  })
);

router.get(
  '/oauth/:provider/callback',
  asyncHandler(async (req, res) => {
    const provider = String(req.params.provider) as OAuthProvider;
    const code = String(req.query.code || '');
    const state = String(req.query.state || '');
    const errorDesc = String(req.query.error_description || req.query.error || '');

    const targetBase = `${env.ADMIN_PUBLIC_URL}/dashboard/growth-engine/social-media`;
    if (errorDesc) {
      res.redirect(`${targetBase}?oauthError=${encodeURIComponent(errorDesc)}`);
      return;
    }
    try {
      const result = await handleSocialOAuthCallback(provider, code, state);
      res.redirect(`${targetBase}?discoveryKey=${encodeURIComponent(result.discoveryKey)}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'OAuth callback failed';
      res.redirect(`${targetBase}?oauthError=${encodeURIComponent(msg)}`);
    }
  })
);

router.get(
  '/oauth/discovered/:discoveryKey',
  authenticate,
  asyncHandler(async (req, res) => {
    const accounts = getDiscoveredAccounts(String(req.params.discoveryKey), getTenantId(req));
    res.json({ success: true, data: accounts });
  })
);

router.post(
  '/accounts/select',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  validate(
    z.object({
      discoveryKey: z.string().min(8),
      externalAccountIds: z.array(z.string().min(1)).min(1),
    })
  ),
  asyncHandler(async (req, res) => {
    const saved = await saveSelectedDiscoveredAccounts(
      req.body.discoveryKey,
      req.body.externalAccountIds,
      getTenantId(req),
      req.user!.id
    );
    res.json({ success: true, data: saved });
  })
);

router.get(
  '/accounts',
  authenticate,
  asyncHandler(async (req, res) => {
    const accounts = await listSocialAccounts(getTenantId(req));
    res.json({ success: true, data: accounts });
  })
);

router.post(
  '/accounts/:id/disconnect',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  asyncHandler(async (req, res) => {
    const result = await disconnectSocialAccount(Number(req.params.id), getTenantId(req));
    res.json({ success: true, data: result });
  })
);

router.patch(
  '/accounts/:id/associate-ad',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  validate(
    z.object({
      adIntegrationId: z.coerce.number().int().positive().nullable(),
      metaBusinessId: z.string().max(120).nullable().optional(),
    })
  ),
  asyncHandler(async (req, res) => {
    const updated = await associateSocialWithAdAccount(
      Number(req.params.id),
      req.body.adIntegrationId,
      req.body.metaBusinessId || null,
      getTenantId(req)
    );
    res.json({ success: true, data: updated });
  })
);

// Dashboard, Calendar & Analytics
router.get(
  '/dashboard',
  authenticate,
  asyncHandler(async (req, res) => {
    const data = await getSocialDashboardData(getTenantId(req));
    res.json({ success: true, data });
  })
);

router.post(
  '/analytics/sync',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  asyncHandler(async (req, res) => {
    const result = await syncSocialAnalytics(getTenantId(req));
    res.json({ success: true, data: result });
  })
);

// Media Library
router.post(
  '/media/upload',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No media file uploaded' });
      return;
    }
    const isVideo = req.file.mimetype.startsWith('video/');
    const asset = await createSocialMediaAsset({
      tenantId: getTenantId(req),
      propertyId: req.body.propertyId ? Number(req.body.propertyId) : null,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      mediaType: isVideo ? 'video' : 'image',
      url: `/uploads/social/${req.file.filename}`,
      sizeBytes: req.file.size,
      createdBy: req.user!.id,
    });
    res.status(201).json({ success: true, data: asset });
  })
);

router.delete(
  '/media/:id',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  asyncHandler(async (req, res) => {
    const result = await deleteSocialMediaAsset(Number(req.params.id), getTenantId(req));
    res.json({ success: true, data: result });
  })
);

// Publishing & Calendar
router.post(
  '/posts',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  validate(
    z.object({
      id: z.coerce.number().int().positive().optional(),
      propertyId: z.coerce.number().int().positive().nullable().optional(),
      caption: z.string().min(1).max(60000),
      hashtags: z.string().max(2000).optional(),
      mediaAssetIds: z.array(z.coerce.number().int().positive()).optional(),
      accountIds: z.array(z.coerce.number().int().positive()).min(1),
      mode: z.enum(['draft', 'schedule', 'publish_now']),
      scheduledAt: z.string().nullable().optional(),
    })
  ),
  asyncHandler(async (req, res) => {
    const post = await createOrUpdateSocialPost({
      ...req.body,
      tenantId: getTenantId(req),
      createdBy: req.user!.id,
    });
    res.status(201).json({ success: true, data: post });
  })
);

router.patch(
  '/posts/:id',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  validate(
    z.object({
      scheduledAt: z.string().nullable().optional(),
      caption: z.string().min(1).max(60000).optional(),
      hashtags: z.string().max(2000).optional(),
      status: z.enum(['draft', 'scheduled']).optional(),
    })
  ),
  asyncHandler(async (req, res) => {
    const updated = await rescheduleSocialPost(Number(req.params.id), getTenantId(req), req.body);
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/posts/:id/publish',
  authenticate,
  authorize('superadmin', 'admin', 'salescrm'),
  asyncHandler(async (req, res) => {
    const result = await publishPostToTargets(Number(req.params.id), getTenantId(req));
    res.json({ success: true, data: result });
  })
);

// Meta Webhook Verification & Event Receiver
router.get('/webhooks/meta', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  if (mode === 'subscribe' && env.META_WEBHOOK_VERIFY_TOKEN && token === env.META_WEBHOOK_VERIFY_TOKEN) {
    res.status(200).send(String(challenge || ''));
    return;
  }
  res.sendStatus(403);
});

router.post('/webhooks/meta', (req, res) => {
  const sig = req.header('x-hub-signature-256');
  const raw = JSON.stringify(req.body || {});
  if (!verifyMetaWebhookSignature(raw, sig)) {
    res.sendStatus(401);
    return;
  }
  res.sendStatus(200);
});

export default router;
