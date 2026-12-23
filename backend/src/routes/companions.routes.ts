// backend/src/routes/companions.routes.ts
// MediVault AI — Hospital Companions (Non-Medical Patient Support Assistants) Routes

import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role } from '@medivault/database';
import { authenticate, requireRole } from '../middleware/authenticate';
import { csrfProtection } from '../middleware/csrf';
import { requestTimeout } from '../middleware/requestTimeout';
import { companionsService } from '../services/companions.service';
import { AppError } from '../utils/appError';

const createVisitSchema = z.object({
  companionId: z.string().trim().min(1).max(80),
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
  action: z.enum(['cancel']).optional(),
});

const router = Router();
router.use(requestTimeout());
router.use(authenticate);

// Directory of verified non-medical hospital companions
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hospitalArea =
      typeof req.query.hospitalArea === 'string' ? req.query.hospitalArea : undefined;
    const language = typeof req.query.language === 'string' ? req.query.language : undefined;

    const companions = await companionsService.listVerifiedCompanions({
      hospitalArea,
      language,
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

// Create a new non-medical hospital companion visit request
router.post(
  '/visits',
  requireRole(Role.PATIENT),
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

// Update family check-in preference or cancel a visit
router.patch(
  '/visits/:id',
  requireRole(Role.PATIENT),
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

export default router;
