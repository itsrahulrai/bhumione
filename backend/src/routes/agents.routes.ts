import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { invalidateCache } from '../config/redis';
import { authenticate } from '../middlewares/auth.middleware';
import { asyncHandler } from '../middlewares/error.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

const agentSchema = z.object({
  agentId: z.string().optional(),
  agentType: z.enum(['individual', 'company', 'firm']).default('individual'),
  agentName: z.string().optional(),
  agentFatherName: z.string().optional(),
  agentPhone: z.string().optional(),
  agentEmail: z.string().email().optional(),
  agentAddress: z.string().optional(),
  agentPanNo: z.string().optional(),
  agentAdhaarNo: z.string().optional(),
  agentGender: z.string().optional(),
  agentReraRegistration: z.string().optional(),
  companyName: z.string().optional(),
  authorizeDirector: z.string().optional(),
  companyMobile: z.string().optional(),
  companyEmail: z.string().email().optional(),
  companyAddress: z.string().optional(),
  companyPan: z.string().optional(),
  companyReraRegistration: z.string().optional(),
  firmName: z.string().optional(),
  firmEmail: z.string().email().optional(),
  firmMobile: z.string().optional(),
});

/**
 * @openapi
 * /agents:
 *   get:
 *     tags: [Agents]
 *     summary: List all channel partners / agents
 */
router.get(
  '/',
  authenticate,
  asyncHandler(async (_req, res) => {
    const agents = await prisma.agent.findMany({
      include: { documents: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: agents });
  })
);

router.post(
  '/',
  authenticate,
  validate(agentSchema),
  asyncHandler(async (req, res) => {
    const agent = await prisma.agent.create({
      data: {
        ...req.body,
        agentId: req.body.agentId || `AGT-${Date.now().toString().slice(-4)}`,
      },
    });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: agent });
  })
);

router.put(
  '/:id',
  authenticate,
  validate(agentSchema.partial()),
  asyncHandler(async (req, res) => {
    const agent = await prisma.agent.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: agent });
  })
);

router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.agent.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Agent deleted' });
  })
);

export default router;
