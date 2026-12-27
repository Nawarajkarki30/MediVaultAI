// backend/src/routes/companions.routes.ts
// MediVault AI — Hospital Companions Directory, 3 km Hyperlocal Dispatch & Safety SOS Routes

import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { CompanionIncidentCategory, Role } from '@medivault/database';
import { authenticate, requireRole, requireVerifiedEmail } from '../middleware/authenticate';
import { csrfProtection } from '../middleware/csrf';
import { companionActionRateLimiter } from '../middleware/rateLimiter';
import { requestTimeout } from '../middleware/requestTimeout';
import { companionsService } from '../services/companions.service';
import { AppError } from '../utils/appError';

const createVisitSchema = z.object({
  dispatchMode: z.enum(['DIRECT', 'NEARBY_RADIUS']).optional(),
  companionId: z.string().trim().min(1).max(80).optional(),
  cityEn: z.string().trim().min(2).max(80).optional(),
  cityNe: z.string().trim().min(2).max(80).optional(),
  pickupLat: z.number().min(-90).max(90).optional(),
  pickupLng: z.number().min(-180).max(180).optional(),
  searchRadiusKm: z.number().min(1).max(25).optional(),
  hospitalEn: z.string().trim().min(2).max(140),
  hospitalNe: z.string().trim().min(2).max(140),
  visitDate: z.string().trim().min(4).max(40),
  timeSlotEn: z.string().trim().min(2).max(80),
  timeSlotNe: z.string().trim().min(2).max(80),
  meetingPoint: z.string().trim().min(2).max(160),
  supportNeeds: z.array(z.string().trim().min(1).max(60)).min(1).max(8),
  shareStatusWithFamily: z.boolean().default(true),
  acknowledgedNonMedicalBoundary: z.literal(true),
});

const updateVisitSchema = z.object({
  shareStatusWithFamily: z.boolean().optional(),
  action: z.enum(['cancel', 'confirm-safe']).optional(),
});

const reportIncidentSchema = z.object({
  category: z.nativeEnum(CompanionIncidentCategory),
  description: z.string().trim().min(8).max(1000),
  blockCompanion: z.boolean().optional(),
});

const sosTriggerSchema = z.object({
  category: z
    .nativeEnum(CompanionIncidentCategory)
    .default(CompanionIncidentCategory.PHYSICAL_OR_VERBAL_THREAT),
  description: z
    .string()
    .trim()
    .min(4)
    .max(1000)
    .default('Emergency SOS triggered by patient during companion visit.'),
});

const router = Router();
router.use(requestTimeout());
router.use(authenticate);

// Directory of MediVault-verified non-medical hospital companions (supports 3 km Haversine radius)
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hospitalArea =
      typeof req.query.hospitalArea === 'string' ? req.query.hospitalArea : undefined;
    const language = typeof req.query.language === 'string' ? req.query.language : undefined;
    const gender = typeof req.query.gender === 'string' ? req.query.gender : undefined;
    const city = typeof req.query.city === 'string' ? req.query.city : undefined;
    const lat =
      typeof req.query.lat === 'string' && !Number.isNaN(Number(req.query.lat))
        ? Number(req.query.lat)
        : undefined;
    const lng =
      typeof req.query.lng === 'string' && !Number.isNaN(Number(req.query.lng))
        ? Number(req.query.lng)
        : undefined;
    const radiusKm =
      typeof req.query.radiusKm === 'string' && !Number.isNaN(Number(req.query.radiusKm))
        ? Number(req.query.radiusKm)
        : undefined;

    const companions = await companionsService.listVerifiedCompanions({
      hospitalArea,
      language,
      gender,
      city,
      lat,
      lng,
      radiusKm,
      patientId: req.user?.id,
    });
    res.status(200).json({ success: true, companions });
  } catch (err) {
    next(err);
  }
});

// Patient's companion visit requests
router.get(
  '/visits',
  requireRole(Role.PATIENT),
  requireVerifiedEmail,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required.', 401));
      }
      const visits = await companionsService.listPatientVisits(req.user.id);
      res.status(200).json({ success: true, visits });
    } catch (err) {
      next(err);
    }
  }
);

// Create a direct or 3 km nearby-radius hospital companion visit request
router.post(
  '/visits',
  requireRole(Role.PATIENT),
  requireVerifiedEmail,
  companionActionRateLimiter,
  csrfProtection,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required.', 401));
      }
      const parsed = createVisitSchema.parse(req.body || {});
      const visit = await companionsService.createVisitRequest(req.user.id, parsed);
      res.status(201).json({ success: true, visit });
    } catch (err) {
      next(err);
    }
  }
);

// Update family check-in preference, confirm safe return, or cancel a visit
router.patch(
  '/visits/:id',
  requireRole(Role.PATIENT),
  requireVerifiedEmail,
  companionActionRateLimiter,
  csrfProtection,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required.', 401));
      }
      const visitId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!visitId) {
        return next(new AppError('Visit ID is required.', 400));
      }
      const parsed = updateVisitSchema.parse(req.body || {});
      const visit = await companionsService.updatePatientVisit(req.user.id, visitId, parsed);
      res.status(200).json({ success: true, visit });
    } catch (err) {
      next(err);
    }
  }
);

// Trigger live emergency SOS (immediately cancels active visit & auto-suspends companion)
router.post(
  '/visits/:id/sos',
  requireRole(Role.PATIENT),
  requireVerifiedEmail,
  companionActionRateLimiter,
  csrfProtection,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required.', 401));
      }
      const visitId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!visitId) {
        return next(new AppError('Visit ID is required.', 400));
      }
      const parsed = sosTriggerSchema.parse(req.body || {});
      const report = await companionsService.reportSafetyIncident(req.user.id, visitId, {
        category: parsed.category,
        description: parsed.description,
        isSosTrigger: true,
        blockCompanion: true,
      });
      res.status(201).json({ success: true, report });
    } catch (err) {
      next(err);
    }
  }
);

// File structured misconduct / theft / out-of-contact report with automatic freeze on critical incidents
router.post(
  '/visits/:id/report',
  requireRole(Role.PATIENT),
  requireVerifiedEmail,
  companionActionRateLimiter,
  csrfProtection,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required.', 401));
      }
      const visitId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!visitId) {
        return next(new AppError('Visit ID is required.', 400));
      }
      const parsed = reportIncidentSchema.parse(req.body || {});
      const report = await companionsService.reportSafetyIncident(req.user.id, visitId, {
        category: parsed.category,
        description: parsed.description,
        isSosTrigger: false,
        blockCompanion: parsed.blockCompanion,
      });
      res.status(201).json({ success: true, report });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
