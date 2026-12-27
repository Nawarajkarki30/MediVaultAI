// backend/src/routes/patientProfile.routes.ts
// MediVault AI — Authenticated Patient Profile & Settings Routes

import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role } from '@medivault/database';
import { authenticate, requireRole, requireVerifiedEmail } from '../middleware/authenticate';
import { csrfProtection } from '../middleware/csrf';
import { requestTimeout } from '../middleware/requestTimeout';
import { patientProfileService } from '../services/patientProfile.service';
import { AppError } from '../utils/appError';

const updateProfileSchema = z.object({
  bloodGroup: z.string().trim().max(16).optional().nullable(),
  emergencyContactName: z.string().trim().max(100).optional().nullable(),
  emergencyContactPhone: z.string().trim().max(32).optional().nullable(),
  preferredLanguage: z.enum(['en', 'ne']).optional(),
  audioSlowMode: z.boolean().optional(),
});

const router = Router();
router.use(requestTimeout());
router.use(authenticate);
router.use(requireRole(Role.PATIENT));
router.use(requireVerifiedEmail);

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    const profile = await patientProfileService.getProfile(req.user.id);
    res.status(200).json({ success: true, profile });
  } catch (err) {
    next(err);
  }
});

router.put('/', csrfProtection, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    const parsed = updateProfileSchema.parse(req.body || {});
    const profile = await patientProfileService.upsertProfile(req.user.id, parsed);
    res.status(200).json({ success: true, profile });
  } catch (err) {
    next(err);
  }
});

export default router;
