// backend/src/routes/companionPortal.routes.ts
// MediVault AI — Hospital Companion Portal Routes (Role.COMPANION)
// Supports 3 km hyperlocal nearby requests, atomic first-accept-wins, Online duty toggle & Zero-PHI isolation.

import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role } from '@medivault/database';
import { authenticate, requireRole } from '../middleware/authenticate';
import { csrfProtection } from '../middleware/csrf';
import { registrationRateLimiter } from '../middleware/rateLimiter';
import { requestTimeout } from '../middleware/requestTimeout';
import { companionPortalService } from '../services/companionPortal.service';
import { AppError } from '../utils/appError';

const companionApplySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
  phoneNumber: z.string().trim().min(7).max(32).optional(),
  citizenshipNumber: z.string().trim().min(4).max(64).optional(),
  opcrReference: z.string().trim().min(4).max(64).optional(),
  optionalCredentialRef: z.string().trim().max(120).optional(),
  gender: z.enum(['female', 'male', 'other']).optional(),
  cityEn: z.string().trim().min(2).max(100),
  cityNe: z.string().trim().max(100).optional(),
  baseLat: z.number().min(-90).max(90).optional(),
  baseLng: z.number().min(-180).max(180).optional(),
  serviceRadiusKm: z.number().min(1).max(20).optional(),
  hospitalAreas: z.array(z.string().trim().min(1).max(60)).min(1).max(8),
  familiarHospitalsEn: z.array(z.string().trim().min(2).max(120)).min(1).max(8),
  familiarHospitalsNe: z.array(z.string().trim().min(2).max(120)).max(8).optional(),
  languagesEn: z.array(z.string().trim().min(2).max(40)).min(1).max(6),
  languagesNe: z.array(z.string().trim().min(2).max(40)).max(6).optional(),
  supportSkills: z.array(z.string().trim().min(2).max(60)).min(1).max(8),
  availabilityEn: z.string().trim().min(2).max(100),
  availabilityNe: z.string().trim().max(100).optional(),
  bioEn: z.string().trim().min(15).max(500),
  bioNe: z.string().trim().max(500).optional(),
  acknowledgedNonMedicalPledge: z.literal(true),
});

const updateProfileSchema = z.object({
  isOnline: z.boolean().optional(),
  phoneNumber: z.string().trim().min(7).max(32).optional(),
  cityEn: z.string().trim().min(2).max(100).optional(),
  cityNe: z.string().trim().min(2).max(100).optional(),
  baseLat: z.number().min(-90).max(90).optional(),
  baseLng: z.number().min(-180).max(180).optional(),
  serviceRadiusKm: z.number().min(1).max(20).optional(),
  availabilityEn: z.string().trim().min(2).max(100).optional(),
  availabilityNe: z.string().trim().min(2).max(100).optional(),
  hospitalAreas: z.array(z.string().trim().min(1).max(60)).min(1).max(8).optional(),
  familiarHospitalsEn: z.array(z.string().trim().min(2).max(120)).min(1).max(8).optional(),
  familiarHospitalsNe: z.array(z.string().trim().min(2).max(120)).min(1).max(8).optional(),
  languagesEn: z.array(z.string().trim().min(2).max(40)).min(1).max(6).optional(),
  languagesNe: z.array(z.string().trim().min(2).max(40)).min(1).max(6).optional(),
  supportSkills: z.array(z.string().trim().min(2).max(60)).min(1).max(8).optional(),
  bioEn: z.string().trim().min(15).max(500).optional(),
  bioNe: z.string().trim().min(15).max(500).optional(),
});

const verifyGateSchema = z.object({
  gateCode: z
    .string()
    .trim()
    .regex(/^\d{4}$/, 'Gate Handshake Code must be exactly 4 digits.'),
});

const advanceStageSchema = z.object({
  nextStage: z.enum(['at-opd', 'completed']),
  confirmedSafeHandoff: z.boolean().optional(),
  confirmedNonMedicalBoundary: z.boolean().optional(),
});

const companionEmergencySosSchema = z.object({
  reason: z.enum(['PATIENT_MEDICAL_EMERGENCY', 'COMPANION_UNSAFE', 'PATIENT_NO_SHOW']),
  note: z.string().trim().max(500).optional(),
});

const router = Router();
router.use(requestTimeout());

router.post(
  '/apply',
  registrationRateLimiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = companionApplySchema.parse(req.body || {});
      const result = await companionPortalService.applyAsCompanion(parsed);
      res.status(201).json({
        success: true,
        message: 'Companion application received. Your profile is pending verification.',
        ...result,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.use(authenticate);
router.use(requireRole(Role.COMPANION));

router.get('/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    const data = await companionPortalService.getMyProfile(req.user.id);
    res.status(200).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/profile',
  csrfProtection,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required.', 401));
      }
      const parsed = updateProfileSchema.parse(req.body || {});
      const profile = await companionPortalService.updateMyProfile(req.user.id, parsed);
      res.status(200).json({ success: true, profile });
    } catch (err) {
      next(err);
    }
  }
);

// Nearby OPEN requests within companion's 3 km Haversine radius
router.get('/nearby-requests', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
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

    const requests = await companionPortalService.listNearbyOpenRequests(req.user.id, {
      lat,
      lng,
      radiusKm,
    });
    res.status(200).json({ success: true, requests });
  } catch (err) {
    next(err);
  }
});

// Atomic first-accept-wins for an OPEN nearby request
router.post(
  '/visits/:id/accept',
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
      const visit = await companionPortalService.acceptNearbyRequest(req.user.id, visitId);
      res.status(200).json({ success: true, visit });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/visits', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    const visits = await companionPortalService.listAssignedVisits(req.user.id);
    res.status(200).json({ success: true, visits });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/visits/:id/verify-gate',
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
      const { gateCode } = verifyGateSchema.parse(req.body || {});
      const visit = await companionPortalService.verifyGateHandshake(
        req.user.id,
        visitId,
        gateCode
      );
      res.status(200).json({ success: true, visit });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/visits/:id/stage',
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
      const parsed = advanceStageSchema.parse(req.body || {});
      const visit = await companionPortalService.advanceVisitStage(req.user.id, visitId, parsed);
      res.status(200).json({ success: true, visit });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/visits/:id/sos',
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
      const parsed = companionEmergencySosSchema.parse(req.body || {});
      const alert = await companionPortalService.triggerCompanionEmergencySos(
        req.user.id,
        visitId,
        parsed
      );
      res.status(200).json({ success: true, alert });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
