// backend/src/routes/familySharing.routes.ts
// MediVault AI — Family Sharing Route Definitions

import { Router } from 'express';
import { Role } from '@medivault/database';
import { familySharingController } from '../controllers/familySharing.controller';
import { authenticate, requireRole } from '../middleware/authenticate';
import { csrfProtection } from '../middleware/csrf';
import {
  sharingInviteRateLimiter,
  sharingResendRateLimiter,
} from '../middleware/rateLimiter';
import { requestTimeout } from '../middleware/requestTimeout';

const router = Router();

// Apply request timeout guard across sharing operations
router.use(requestTimeout());

// All sharing endpoints require active session authentication
router.use(authenticate);

// ============================================================================
// Recipient Endpoints (Available to any authenticated recipient)
// ============================================================================

// Review invitation manifest (pre-consent metadata inspection; zero grants created)
router.post('/review', csrfProtection, (req, res, next) =>
  familySharingController.reviewInvitation(req, res, next)
);

// Decline invitation (status -> DECLINED; zero grants created)
router.post('/decline', csrfProtection, (req, res, next) =>
  familySharingController.declineInvitation(req, res, next)
);

// Accept invitation token (redemption)
router.post('/accept', csrfProtection, (req, res, next) =>
  familySharingController.acceptInvitation(req, res, next)
);

// List grants and documents shared with current user (legacy)
router.get('/shared-with-me', (req, res, next) =>
  familySharingController.listSharedWithMe(req, res, next)
);

// List shared documents workspace API (Screen 06: multi-grant resolution, metrics, filters)
router.get('/shared-documents', (req, res, next) =>
  familySharingController.listSharedDocuments(req, res, next)
);

// Shared document metadata retrieval (Gate Check 3: View Only or View & Download)
router.get('/documents/:id/metadata', (req, res, next) =>
  familySharingController.getDocumentMetadata(req, res, next)
);
router.get('/documents/:documentId/metadata', (req, res, next) =>
  familySharingController.getDocumentMetadata(req, res, next)
);

// Shared document decrypted attachment download (Gate Check 3: View & Download only)
router.get('/documents/:id/download', (req, res, next) =>
  familySharingController.downloadDocument(req, res, next)
);
router.get('/documents/:documentId/download', (req, res, next) =>
  familySharingController.downloadDocument(req, res, next)
);

// ============================================================================
// Patient Management Endpoints (Strictly require Role.PATIENT)
// ============================================================================

// Sharable document listing for Step 1 of the sharing wizard
router.get('/documents', requireRole(Role.PATIENT), (req, res, next) =>
  familySharingController.listSharableDocuments(req, res, next)
);

// Invitation creation (rate-limited to 5 per 24 hours, CSRF protected)
router.post(
  '/invitations',
  requireRole(Role.PATIENT),
  sharingInviteRateLimiter,
  csrfProtection,
  (req, res, next) => familySharingController.createInvitation(req, res, next)
);

// List invitations dispatched by the patient
router.get('/invitations', requireRole(Role.PATIENT), (req, res, next) =>
  familySharingController.listInvitations(req, res, next)
);

// Resend a pending invitation (rate-limited, CSRF protected, rotates tokenHash)
router.post(
  '/invitations/:id/resend',
  requireRole(Role.PATIENT),
  sharingResendRateLimiter,
  csrfProtection,
  (req, res, next) => familySharingController.resendInvitation(req, res, next)
);

// Cancel a pending invitation
router.delete('/invitations/:id', requireRole(Role.PATIENT), csrfProtection, (req, res, next) =>
  familySharingController.cancelInvitation(req, res, next)
);

// List grants managed by the patient
router.get('/grants', requireRole(Role.PATIENT), (req, res, next) =>
  familySharingController.listGrants(req, res, next)
);

// Update an active grant's permission level or expiration timestamp
router.patch('/grants/:id', requireRole(Role.PATIENT), csrfProtection, (req, res, next) =>
  familySharingController.updateGrant(req, res, next)
);

// Revoke an active grant
router.post('/grants/:id/revoke', requireRole(Role.PATIENT), csrfProtection, (req, res, next) =>
  familySharingController.revokeGrant(req, res, next)
);

// List patient sharing history / audit events
router.get('/history', requireRole(Role.PATIENT), (req, res, next) =>
  familySharingController.listHistory(req, res, next)
);

export default router;

