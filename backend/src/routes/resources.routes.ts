import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { invalidateCache } from '../config/redis';
import { authenticate } from '../middlewares/auth.middleware';
import { asyncHandler } from '../middlewares/error.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

// --- TOWERS ---
const towerSchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  towerName: z.string().min(1),
  towerNumber: z.string().min(1),
  startFloors: z.coerce.number().int().optional(),
  endFloors: z.coerce.number().int().optional(),
  totalTower: z.coerce.number().int().optional(),
});

router.post(
  '/towers',
  authenticate,
  validate(towerSchema),
  asyncHandler(async (req, res) => {
    const tower = await prisma.tower.create({ data: req.body });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: tower });
  })
);

router.put(
  '/towers/:id',
  authenticate,
  validate(towerSchema.partial()),
  asyncHandler(async (req, res) => {
    const tower = await prisma.tower.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: tower });
  })
);

router.delete(
  '/towers/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.tower.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Tower deleted' });
  })
);

// --- UNIT CATEGORIES ---
const unitCategorySchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  towerId: z.coerce.number().int().positive().optional(),
  name: z.string().min(1),
  carpetArea: z.string().default('0'),
  builtUpArea: z.string().default('0'),
  superArea: z.string().default('0'),
  balconyArea: z.string().default('0'),
  commonArea: z.string().default('0'),
  wallMeasurement: z.string().default('0'),
  type: z.string().default('Residential'),
  northFacing: z.string().optional(),
  eastFacing: z.string().optional(),
  southFacing: z.string().optional(),
  westFacing: z.string().optional(),
  totalFlats: z.string().default('0'),
  totalWashrooms: z.string().default('1'),
  unitType: z.string().default('2BHK'),
  image: z.string().optional(),
  startFloor: z.string().default('1'),
  endFloor: z.string().default('10'),
  maxUnitRate: z.string().default('0'),
  unitCost: z.string().default('0'),
  otherCost: z.string().default('0'),
  totalCost: z.string().default('0'),
  studyRoom: z.string().default('No'),
  servantRoom: z.string().default('No'),
  groundFloor: z.string().default('No'),
  amenitiesUnit: z.string().default('No'),
});

router.post(
  '/unit-categories',
  authenticate,
  validate(unitCategorySchema),
  asyncHandler(async (req, res) => {
    const category = await prisma.unitCategory.create({ data: req.body });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: category });
  })
);

router.put(
  '/unit-categories/:id',
  authenticate,
  validate(unitCategorySchema.partial()),
  asyncHandler(async (req, res) => {
    const category = await prisma.unitCategory.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: category });
  })
);

router.delete(
  '/unit-categories/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.unitCategory.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Unit category deleted' });
  })
);

// --- FLOORS ---
const floorSchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  towerId: z.coerce.number().int().positive(),
  floorNumber: z.string().min(1),
  floorName: z.string().optional(),
  totalFlats: z.string().default('0'),
  floorType: z.string().default('Residential'),
});

router.post(
  '/floors',
  authenticate,
  validate(floorSchema),
  asyncHandler(async (req, res) => {
    const floor = await prisma.floor.create({ data: req.body });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: floor });
  })
);

router.put(
  '/floors/:id',
  authenticate,
  validate(floorSchema.partial()),
  asyncHandler(async (req, res) => {
    const floor = await prisma.floor.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: floor });
  })
);

router.delete(
  '/floors/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.floor.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Floor deleted' });
  })
);

// --- PARKINGS ---
const parkingSchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  towerId: z.coerce.number().int().positive().optional(),
  type: z.enum(['open', 'cover']).optional(),
  floorNumber: z.coerce.number().int().optional(),
  parkingName: z.string().min(1),
  parkingType: z.enum(['mixed', 'specific']).optional(),
  carSpaces: z.coerce.number().int().min(0).optional(),
  bikeSpaces: z.coerce.number().int().min(0).optional(),
  status: z.enum(['active', 'inactive']).default('active'),
});

router.post(
  '/parkings',
  authenticate,
  validate(parkingSchema),
  asyncHandler(async (req, res) => {
    const parking = await prisma.parking.create({ data: req.body });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: parking });
  })
);

router.put(
  '/parkings/:id',
  authenticate,
  validate(parkingSchema.partial()),
  asyncHandler(async (req, res) => {
    const parking = await prisma.parking.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: parking });
  })
);

router.delete(
  '/parkings/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.parking.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Parking deleted' });
  })
);

// --- MEDIA ---
const mediaSchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  mediaName: z.string().min(1),
  description: z.string().optional(),
  fileUrl: z.string().optional(),
  onlineUrl: z.string().optional(),
});

router.post(
  '/media',
  authenticate,
  validate(mediaSchema),
  asyncHandler(async (req, res) => {
    const media = await prisma.media.create({ data: req.body });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: media });
  })
);

router.delete(
  '/media/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.media.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Media deleted' });
  })
);

// --- USERS MANAGEMENT ---
const userSchema = z.object({
  empcode: z.string().optional(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
  mobile: z.string().optional(),
  designation: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6).optional(),
  role: z.enum(['superadmin', 'admin', 'salescrm', 'crmuser', 'guest']).default('crmuser'),
  status: z.enum(['active', 'inactive']).default('active'),
});

router.get(
  '/users',
  authenticate,
  asyncHandler(async (_req, res) => {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        empcode: true,
        firstName: true,
        lastName: true,
        phone: true,
        mobile: true,
        designation: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: users });
  })
);

router.post(
  '/users',
  authenticate,
  validate(userSchema),
  asyncHandler(async (req, res) => {
    const hashedPassword = await bcrypt.hash(req.body.password || 'Bhumi@123', 10);
    const user = await prisma.user.create({
      data: {
        ...req.body,
        password: hashedPassword,
        empcode: req.body.empcode || `EMP-${Date.now().toString().slice(-4)}`,
      },
      select: {
        id: true,
        empcode: true,
        firstName: true,
        lastName: true,
        email: true,
        designation: true,
        role: true,
        status: true,
      },
    });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: user });
  })
);

router.patch(
  '/users/:id',
  authenticate,
  validate(userSchema.partial()),
  asyncHandler(async (req, res) => {
    const data = { ...req.body };
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    const user = await prisma.user.update({
      where: { id: Number(req.params.id) },
      data,
      select: {
        id: true,
        empcode: true,
        firstName: true,
        lastName: true,
        email: true,
        designation: true,
        role: true,
        status: true,
      },
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: user });
  })
);

router.delete(
  '/users/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.user.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'User deleted' });
  })
);

// --- BOOKINGS / CUSTOMERS ---
const bookingSchema = z.object({
  userId: z.coerce.number().int().positive().default(1),
  plotNumber: z.coerce.number().int().positive(),
  name: z.string().min(2),
  mobile: z.string().min(8),
  email: z.string().email(),
  address: z.string().default(''),
  state: z.string().default(''),
  city: z.string().default(''),
  pincode: z.string().default(''),
  dob: z.string().default(''),
  agentname: z.string().default('Direct'),
  panno: z.string().default(''),
});

router.get(
  '/bookings',
  authenticate,
  asyncHandler(async (_req, res) => {
    const [customers, plots] = await Promise.all([
      prisma.customerInformation.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.plot.findMany({
        include: {
          property: { select: { id: true, projectName: true } },
          tower: { select: { id: true, towerName: true } },
          floor: { select: { id: true, floorNumber: true } },
          unitCategory: { select: { id: true, name: true, totalCost: true, superArea: true } },
        },
      }),
    ]);

    const plotMap = new Map(plots.map((p) => [p.id, p]));
    const enriched = customers.map((c) => ({
      ...c,
      plot: plotMap.get(c.plotNumber) || null,
    }));

    res.json({ success: true, data: enriched });
  })
);

router.post(
  '/bookings',
  authenticate,
  validate(bookingSchema),
  asyncHandler(async (req, res) => {
    const customer = await prisma.customerInformation.create({ data: req.body });
    await prisma.plot
      .update({
        where: { id: req.body.plotNumber },
        data: { status: 'Booked', customerStatus: 'Booked' },
      })
      .catch(() => null);
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: customer });
  })
);

router.delete(
  '/bookings/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.customerInformation.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Booking deleted' });
  })
);

// --- PROJECT SETTINGS ---
const projectSettingSchema = z.object({
  propertyId: z.coerce.number().int().positive().optional(),
  towerId: z.coerce.number().int().positive().optional(),
  name: z.string().min(1),
  value: z.string().min(1),
  description: z.string().default(''),
});

router.post(
  '/project-settings',
  authenticate,
  validate(projectSettingSchema),
  asyncHandler(async (req, res) => {
    const setting = await prisma.projectSetting.create({ data: req.body });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: setting });
  })
);

router.put(
  '/project-settings/:id',
  authenticate,
  validate(projectSettingSchema.partial()),
  asyncHandler(async (req, res) => {
    const setting = await prisma.projectSetting.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: setting });
  })
);

router.delete(
  '/project-settings/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.projectSetting.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Project setting deleted' });
  })
);

// --- BUILDERS / COMPANIES ---
const builderSchema = z.object({
  propertyId: z.coerce.number().int().positive().optional(),
  builderName: z.string().min(1),
  gstNo: z.string().min(1),
  address: z.string().min(1),
});

router.post(
  '/builders',
  authenticate,
  validate(builderSchema),
  asyncHandler(async (req, res) => {
    const builder = await prisma.builder.create({ data: req.body });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: builder });
  })
);

router.put(
  '/builders/:id',
  authenticate,
  validate(builderSchema.partial()),
  asyncHandler(async (req, res) => {
    const builder = await prisma.builder.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: builder });
  })
);

router.delete(
  '/builders/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.builder.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Builder deleted' });
  })
);

// --- PAYMENT PLANS & STAGES ---
const paymentPlanSchema = z.object({
  propertyId: z.coerce.number().int().positive().optional(),
  name: z.string().min(1),
  code: z.string().min(1),
  status: z.enum(['active', 'inactive']).default('active'),
  isDefault: z.boolean().default(false),
  description: z.string().optional(),
});

router.post(
  '/payment-plans',
  authenticate,
  validate(paymentPlanSchema),
  asyncHandler(async (req, res) => {
    const plan = await prisma.paymentPlan.create({ data: req.body });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: plan });
  })
);

router.put(
  '/payment-plans/:id',
  authenticate,
  validate(paymentPlanSchema.partial()),
  asyncHandler(async (req, res) => {
    const plan = await prisma.paymentPlan.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: plan });
  })
);

router.delete(
  '/payment-plans/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.paymentPlan.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Payment plan deleted' });
  })
);

const stageSchema = z.object({
  paymentPlanId: z.coerce.number().int().positive(),
  stageName: z.string().min(1),
  percent: z.coerce.number().positive(),
  duration: z.coerce.number().int().min(0).default(30),
  startDate: z.string().optional(),
  startStage: z.boolean().default(false),
  status: z.enum(['active', 'inactive']).default('active'),
  description: z.string().optional(),
});

router.post(
  '/payment-plan-stages',
  authenticate,
  validate(stageSchema),
  asyncHandler(async (req, res) => {
    const data = {
      ...req.body,
      startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
    };
    const stage = await prisma.paymentPlanStage.create({ data });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: stage });
  })
);

router.put(
  '/payment-plan-stages/:id',
  authenticate,
  validate(stageSchema.partial()),
  asyncHandler(async (req, res) => {
    const data = {
      ...req.body,
      startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
    };
    const stage = await prisma.paymentPlanStage.update({
      where: { id: Number(req.params.id) },
      data,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: stage });
  })
);

router.delete(
  '/payment-plan-stages/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.paymentPlanStage.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Stage deleted' });
  })
);

// --- BANK DETAILS ---
const bankDetailSchema = z.object({
  propertyId: z.coerce.number().int().positive(),
  bankName: z.string().min(1),
  accountNo: z.string().min(1),
  accountHolder: z.string().min(1),
  branchName: z.string().min(1),
  ifscCode: z.string().min(1),
  city: z.string().min(1),
});

router.post(
  '/bank-details',
  authenticate,
  validate(bankDetailSchema),
  asyncHandler(async (req, res) => {
    const bank = await prisma.bankDetail.create({ data: req.body });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: bank });
  })
);

router.put(
  '/bank-details/:id',
  authenticate,
  validate(bankDetailSchema.partial()),
  asyncHandler(async (req, res) => {
    const bank = await prisma.bankDetail.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: bank });
  })
);

router.delete(
  '/bank-details/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.bankDetail.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Bank detail deleted' });
  })
);

// --- CALL REMINDERS ---
const callReminderSchema = z.object({
  propertyId: z.coerce.number().int().positive().optional(),
  reminderType: z.string().optional(),
  jobType: z.string().optional(),
  startDay: z.string().optional(),
  repeatDays: z.string().optional(),
  status: z.enum(['active', 'inactive']).default('active'),
  enableSms: z.enum(['active', 'inactive']).default('active'),
});

router.post(
  '/call-reminders',
  authenticate,
  validate(callReminderSchema),
  asyncHandler(async (req, res) => {
    const reminder = await prisma.callReminder.create({ data: req.body });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: reminder });
  })
);

router.put(
  '/call-reminders/:id',
  authenticate,
  validate(callReminderSchema.partial()),
  asyncHandler(async (req, res) => {
    const reminder = await prisma.callReminder.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: reminder });
  })
);

router.delete(
  '/call-reminders/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.callReminder.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Reminder deleted' });
  })
);

// --- LETTER TERMS ---
const letterTermSchema = z.object({
  propertyId: z.coerce.number().int().positive().optional(),
  name: z.string().min(1),
  termsAndConditions: z.string().min(1),
});

router.post(
  '/letter-terms',
  authenticate,
  validate(letterTermSchema),
  asyncHandler(async (req, res) => {
    const term = await prisma.letterTerm.create({ data: req.body });
    await invalidateCache('bhumione:*');
    res.status(201).json({ success: true, data: term });
  })
);

router.put(
  '/letter-terms/:id',
  authenticate,
  validate(letterTermSchema.partial()),
  asyncHandler(async (req, res) => {
    const term = await prisma.letterTerm.update({
      where: { id: Number(req.params.id) },
      data: req.body,
    });
    await invalidateCache('bhumione:*');
    res.json({ success: true, data: term });
  })
);

router.delete(
  '/letter-terms/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.letterTerm.delete({ where: { id: Number(req.params.id) } });
    await invalidateCache('bhumione:*');
    res.json({ success: true, message: 'Letter term deleted' });
  })
);

export default router;
