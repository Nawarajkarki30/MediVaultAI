// backend/src/routes/admin.routes.ts
// MediVault AI — Zero-PHI Trust & Safety Admin Routes (Role.ADMIN only)

import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role } from '@medivault/database';
import { authenticate, requireRole } from '../middleware/authenticate';
import { csrfProtection } from '../middleware/csrf';
import { requestTimeout } from '../middleware/requestTimeout';
import { adminService } from '../services/admin.service';
import { AppError } from '../utils/appError';

const verifyCompanionSchema = z.object({
  decision: z.enum(['APPROVE', 'SUSPEND']),
  citizenshipVerified: z.boolean().optional(),
  opcrCleared: z.boolean().optional(),
  justification: z.string().trim().min(6).max(500),
});

const resolveIncidentSchema = z.object({
  status: z.enum(['UNDER_REVIEW', 'RESOLVED_BAN', 'RESOLVED_DISMISSED']),
  resolutionNote: z.string().trim().min(8).max(800),
  reinstateCompanion: z.boolean().optional(),
});

const router = Router();
router.use(requestTimeout());
router.use(authenticate);
router.use(requireRole(Role.ADMIN));

router.get('/overview', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const overview = await adminService.getPlatformOverview();
    res.status(200).json({ success: true, overview });
  } catch (err) {
    next(err);
  }
});

router.get('/companions', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const companions = await adminService.listCompanions({ status, search });
    res.status(200).json({ success: true, companions });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/companions/:id/verify',
  csrfProtection,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required.', 401));
      }
      const companionId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!companionId) {
        return next(new AppError('Companion ID is required.', 400));
      }
      const parsed = verifyCompanionSchema.parse(req.body || {});
      const result = await adminService.verifyOrSuspendCompanion(req.user.id, companionId, parsed);
      res.status(200).json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/incidents', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const incidents = await adminService.listSafetyIncidents({ status });
    res.status(200).json({ success: true, incidents });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/incidents/:id/resolve',
  csrfProtection,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required.', 401));
      }
      const incidentId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      if (!incidentId) {
        return next(new AppError('Incident ID is required.', 400));
      }
      const parsed = resolveIncidentSchema.parse(req.body || {});
      const result = await adminService.resolveSafetyIncident(req.user.id, incidentId, parsed);
      res.status(200).json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/audit-logs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limit =
      typeof req.query.limit === 'string' && !Number.isNaN(Number(req.query.limit))
        ? Number(req.query.limit)
        : 50;
    const events = await adminService.listAuditEvents(limit);
    res.status(200).json({ success: true, events });
  } catch (err) {
    next(err);
  }
});

export default router;
