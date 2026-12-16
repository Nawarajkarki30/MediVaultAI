// backend/src/controllers/familySharing.controller.ts
// MediVault AI — Family Sharing & Authorization Controller

import { Request, Response, NextFunction } from 'express';
import { DocumentCategory } from '@medivault/database';
import { familySharingService } from '../services/familySharing.service';
import {
  createInvitationSchema,
  acceptInvitationSchema,
  reviewInvitationSchema,
  declineInvitationSchema,
  revokeGrantSchema,
  updateGrantSchema,
  listPatientGrantsQuerySchema,
  listPatientInvitationsQuerySchema,
  listSharingHistoryQuerySchema,
  listSharedDocumentsQuerySchema,
} from '../types/familySharing';
import { SafeUser } from '../types/auth';
import { AppError } from '../utils/appError';
import { getClientIp } from '../middleware/rateLimiter';

function getParamId(req: Request, paramName = 'id'): string {
  const val = req.params[paramName];
  return Array.isArray(val) ? val[0] : val;
}

function ensureVerifiedUser(user: SafeUser | undefined, contextMessage: string): SafeUser {
  if (!user) {
    throw new AppError('Authentication required', 401);
  }
  if (!user.emailVerified) {
    throw new AppError(contextMessage, 403, 'AUTH_EMAIL_UNVERIFIED');
  }
  return user;
}

export class FamilySharingController {
  /**
   * POST /api/v1/sharing/invitations
   * Creates an invitation with validated document ownership and 256-bit PRNG token.
   */
  async createInvitation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ensureVerifiedUser(
        req.user,
        'Your email address must be verified before creating family sharing invitations.'
      );

      const parsed = createInvitationSchema.parse(req.body);

      const result = await familySharingService.createInvitation(user, parsed, {
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent'],
      });

      res.status(201).json({
        success: true,
        message: 'Family sharing invitation created successfully.',
        invitation: result.invitation,
        rawTokenForDev: result.rawTokenForDev,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/sharing/invitations
   * Lists invitations dispatched by the authenticated patient.
   */
  async listInvitations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ensureVerifiedUser(
        req.user,
        'Your email address must be verified to view family sharing invitations.'
      );

      const query = listPatientInvitationsQuerySchema.parse(req.query);
      const result = await familySharingService.getPatientInvitations(user.id, query);

      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/sharing/invitations/:id/resend
   * Rotates token for a pending invitation, invalidates old token, refreshes 7-day expiry,
   * and queues in development outbox.
   */
  async resendInvitation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ensureVerifiedUser(
        req.user,
        'Your email address must be verified before resending family sharing invitations.'
      );

      const id = getParamId(req, 'id');
      const result = await familySharingService.resendInvitation(user, id, {
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent'],
      });

      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/v1/sharing/invitations/:id
   * Cancels a pending invitation dispatched by the authenticated patient.
   */
  async cancelInvitation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ensureVerifiedUser(
        req.user,
        'Your email address must be verified before cancelling family sharing invitations.'
      );

      const id = getParamId(req, 'id');
      await familySharingService.cancelInvitation(user.id, id, {
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent'],
      });

      res.status(200).json({
        success: true,
        message: 'Invitation cancelled successfully.',
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/sharing/accept
   * Redeems an invitation token for the authenticated recipient.
   */
  async acceptInvitation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required to accept an invitation.', 401));
      }

      const parsed = acceptInvitationSchema.parse(req.body);

      const result = await familySharingService.acceptInvitation(req.user, parsed.token, {
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent'],
      });

      res.status(200).json({
        success: true,
        message: 'Invitation accepted successfully. Access granted.',
        grant: result.grant,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/sharing/review
   * Previews invitation manifest for an authenticated, verified recipient.
   */
  async reviewInvitation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required to review an invitation.', 401));
      }

      const parsed = reviewInvitationSchema.parse(req.body);

      const result = await familySharingService.reviewInvitation(req.user, parsed.token, {
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent'],
      });

      res.status(200).json({
        success: true,
        invitation: result,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/sharing/decline
   * Declines an invitation for an authenticated, verified recipient.
   */
  async declineInvitation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required to decline an invitation.', 401));
      }

      const parsed = declineInvitationSchema.parse(req.body);

      const result = await familySharingService.declineInvitation(
        req.user,
        parsed.token,
        parsed.reason,
        {
          ipAddress: getClientIp(req),
          userAgent: req.headers['user-agent'],
        }
      );

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/sharing/grants
   * Lists active, expired, and revoked grants managed by the authenticated patient.
   */
  async listGrants(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ensureVerifiedUser(
        req.user,
        'Your email address must be verified to view family sharing grants.'
      );

      const query = listPatientGrantsQuerySchema.parse(req.query);
      const result = await familySharingService.getPatientGrants(user.id, query);

      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * PATCH /api/v1/sharing/grants/:id
   * Modifies an active sharing grant's permission level or expiration timestamp.
   */
  async updateGrant(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ensureVerifiedUser(
        req.user,
        'Your email address must be verified before modifying family sharing grants.'
      );

      const grantId = getParamId(req, 'id');
      const parsed = updateGrantSchema.parse(req.body || {});

      const result = await familySharingService.updateGrant(user.id, grantId, parsed, {
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent'],
      });

      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/sharing/grants/:id/revoke
   * Revokes an active sharing grant.
   */
  async revokeGrant(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ensureVerifiedUser(
        req.user,
        'Your email address must be verified before revoking family sharing grants.'
      );

      const grantId = getParamId(req, 'id');
      const parsed = revokeGrantSchema.parse(req.body || {});

      const result = await familySharingService.revokeGrant(
        user.id,
        grantId,
        parsed.reason || undefined,
        {
          ipAddress: getClientIp(req),
          userAgent: req.headers['user-agent'],
        }
      );

      res.status(200).json({
        success: true,
        message: 'Sharing grant revoked successfully.',
        abortedTransfersCount: result.abortedTransfersCount,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/sharing/history
   * Lists the authenticated patient's sharing audit history.
   */
  async listHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ensureVerifiedUser(
        req.user,
        'Your email address must be verified to view family sharing history.'
      );

      const query = listSharingHistoryQuerySchema.parse(req.query);
      const result = await familySharingService.getPatientSharingHistory(user.id, query);

      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/sharing/shared-with-me
   * Lists active grants and documents shared with the authenticated recipient (legacy).
   */
  async listSharedWithMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ensureVerifiedUser(
        req.user,
        'Your email address must be verified to view shared health records.'
      );

      const grants = await familySharingService.getSharedWithMe(user.id);

      res.status(200).json({
        success: true,
        grants,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/sharing/shared-documents
   * Lists medical documents explicitly shared with the authenticated recipient.
   * Strictly derives recipient identity from server session (req.user.id).
   * Enforces multi-grant conflict resolution, server-authoritative expiration, and bounded pagination.
   */
  async listSharedDocuments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required to view shared documents.', 401));
      }

      if (!req.user.emailVerified) {
        return next(
          new AppError(
            'Your email address must be verified to view shared health records.',
            403,
            'AUTH_EMAIL_UNVERIFIED'
          )
        );
      }

      const query = listSharedDocumentsQuerySchema.parse(req.query);

      const result = await familySharingService.getSharedDocumentsForRecipient(
        req.user.id,
        query,
        {
          ipAddress: getClientIp(req),
          userAgent: req.headers['user-agent'],
        }
      );

      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/sharing/documents
   * Lists active patient documents available for the Step 1 selector table.
   */
  async listSharableDocuments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = ensureVerifiedUser(
        req.user,
        'Your email address must be verified to share health documents.'
      );

      const categoryParam = req.query.category as string | undefined;
      let category: DocumentCategory | undefined = undefined;
      if (categoryParam && Object.values(DocumentCategory).includes(categoryParam as DocumentCategory)) {
        category = categoryParam as DocumentCategory;
      }

      const searchParam = req.query.search as string | undefined;

      const documents = await familySharingService.getSharableDocuments(user.id, {
        category,
        search: searchParam,
      });

      res.status(200).json({
        success: true,
        documents,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/sharing/documents/:id/metadata
   * Retrieves safe metadata for a document shared with the recipient.
   */
  async getDocumentMetadata(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required', 401));
      }

      if (!req.user.emailVerified) {
        return next(
          new AppError(
            'Your email address must be verified to view shared health records.',
            403,
            'AUTH_EMAIL_UNVERIFIED'
          )
        );
      }

      const documentId = getParamId(req, 'id');
      const document = await familySharingService.getSharedDocumentMetadata(
        req.user.id,
        documentId,
        {
          ipAddress: getClientIp(req),
          userAgent: req.headers['user-agent'],
        }
      );

      res.status(200).json({
        success: true,
        document,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/sharing/documents/:id/download
   * Enforces Gate Check 3 (VIEW_AND_DOWNLOAD) and streams decrypted attachment.
   */
  async downloadDocument(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        return next(new AppError('Authentication required', 401));
      }

      if (!req.user.emailVerified) {
        return next(
          new AppError(
            'Your email address must be verified to download shared health records.',
            403,
            'AUTH_EMAIL_UNVERIFIED'
          )
        );
      }

      const documentId = getParamId(req, 'id');
      await familySharingService.downloadSharedDocument(req.user.id, documentId, res, {
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent'],
      });
    } catch (err) {
      if (!res.headersSent) {
        next(err);
      }
    }
  }
}

export const familySharingController = new FamilySharingController();

