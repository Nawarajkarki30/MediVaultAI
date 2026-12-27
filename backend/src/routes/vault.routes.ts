// backend/src/routes/vault.routes.ts
// MediVault AI — Medical Vault Route Definitions

import { Router } from 'express';
import { Role } from '@medivault/database';
import { vaultController } from '../controllers/vault.controller';
import { authenticate, requireRole, requireVerifiedEmail } from '../middleware/authenticate';
import { csrfProtection } from '../middleware/csrf';
import { requestTimeout } from '../middleware/requestTimeout';
import { uploadRateLimiter } from '../middleware/rateLimiter';
import intelligenceRouter from './intelligence.routes';

const router = Router();

// Apply request timeout guard across all vault operations
router.use(requestTimeout());

// All medical vault routes strictly require an authenticated, verified PATIENT session
router.use(authenticate);
router.use(requireRole(Role.PATIENT));
router.use(requireVerifiedEmail);

// Document Intelligence routes (supporting both /:documentId/intelligence and /documents/:documentId/intelligence)
router.use('/:documentId/intelligence', intelligenceRouter);
router.use('/documents/:documentId/intelligence', intelligenceRouter);

// Document upload (rate-limited, requires valid CSRF token on state change)
router.post('/upload', uploadRateLimiter, csrfProtection, (req, res, next) =>
  vaultController.upload(req, res, next)
);

// Document listing and single metadata retrieval
router.get('/documents', (req, res, next) => vaultController.list(req, res, next));
router.get('/documents/:id', (req, res, next) => vaultController.getById(req, res, next));

// Secure attachment-only verified download
router.get('/documents/:id/download', (req, res, next) => vaultController.download(req, res, next));

// Metadata update and soft-deletion (require CSRF protection)
router.patch('/documents/:id', csrfProtection, (req, res, next) =>
  vaultController.update(req, res, next)
);
router.delete('/documents/:id', csrfProtection, (req, res, next) =>
  vaultController.delete(req, res, next)
);

export default router;
