// backend/src/routes/intelligence.routes.ts
// MediVault AI — Document Intelligence Routes
// Protected by Session Authentication, CSRF, Rate Limiting, and Patient Role Verification.

import { Router } from 'express';
import { Role } from '@medivault/database';
import { intelligenceController } from '../controllers/intelligence.controller';
import { authenticate, requireRole, requireVerifiedEmail } from '../middleware/authenticate';
import { csrfProtection } from '../middleware/csrf';
import { intelligenceRateLimiter } from '../middleware/rateLimiter';

const router = Router({ mergeParams: true });

// All document intelligence routes strictly require an authenticated, verified PATIENT session
router.use(authenticate);
router.use(requireRole(Role.PATIENT));
router.use(requireVerifiedEmail);

// POST /api/vault/:documentId/intelligence (Request extraction)
router.post('/', intelligenceRateLimiter, csrfProtection, (req, res, next) =>
  intelligenceController.requestExtraction(req, res, next)
);

// GET /api/vault/:documentId/intelligence (Get decrypted results & revisions)
router.get('/', (req, res, next) => intelligenceController.getIntelligenceResult(req, res, next));

// GET /api/vault/:documentId/intelligence/jobs/:jobId (Job status polling)
router.get('/jobs/:jobId', (req, res, next) => intelligenceController.getJobStatus(req, res, next));

// POST /api/vault/:documentId/intelligence/cancel (Cancel job)
router.post('/cancel', csrfProtection, (req, res, next) =>
  intelligenceController.cancelJob(req, res, next)
);

// PATCH /api/vault/:documentId/intelligence/review (Submit patient corrections)
router.patch('/review', csrfProtection, (req, res, next) =>
  intelligenceController.submitReview(req, res, next)
);

export default router;
