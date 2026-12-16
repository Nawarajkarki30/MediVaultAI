// backend/src/services/familySharing.service.ts
// MediVault AI — Secure Family Sharing Service & 6-Point Authorization Gateway

import crypto from 'crypto';
import { Response } from 'express';
import {
  prisma,
  Prisma,
  SharingPermissionLevel,
  SharingInvitationStatus,
  SharingGrantStatus,
  SharingAuditEventType,
  DocumentStatus,
  MedicalDocument,
  FamilySharingGrant,
  FamilySharingAuditLog,
  DocumentCategory,
} from '@medivault/database';
import { vaultStorageService, IStorageService } from './storage.service';
import { emailService } from './email.service';
import {
  decryptDocumentVerified,
  getMasterKek,
  vaultCryptoSemaphore,
} from '../utils/vaultCrypto';
import { AppError } from '../utils/appError';
import { logger } from '../utils/logger';
import { SafeUser } from '../types/auth';
import {
  CreateInvitationInput,
  UpdateGrantInput,
  ListPatientGrantsQueryInput,
  ListPatientInvitationsQueryInput,
  ListSharingHistoryQueryInput,
  InvitationDTO,
  GrantDTO,
  GrantSharedDocumentDTO,
  PatientGrantAvailableAction,
  PatientInvitationAvailableAction,
  PatientRecipientSharingGroupDTO,
  PatientGrantsResponseDTO,
  PatientInvitationsResponseDTO,
  SharingHistoryEventDTO,
  PatientSharingHistoryResponseDTO,
  SharedDocumentMetadataDTO,
  SharableDocumentDTO,
  InvitationReviewDTO,
  ListSharedDocumentsQueryInput,
  SharedDocumentItemDTO,
  SharedDocumentsSummaryDTO,
  SharedDocumentsResponseDTO,
} from '../types/familySharing';

export interface RequestMeta {
  ipAddress?: string;
  userAgent?: string;
}

export interface AuthorizationResult {
  grant: FamilySharingGrant;
  activeGrants?: FamilySharingGrant[];
  document: MedicalDocument & {
    storageMetadata?: {
      storageKey: string;
      storageVersion: number;
      keyVersion: number;
      encryptedDek: string;
      dekNonce: string;
      dekAuthTag: string;
      fileNonce: string;
      fileAuthTag: string;
      sha256Checksum: string;
      ciphertextBytes: number;
    } | null;
  };
}

// ============================================================================
// In-Progress Transfer Abort Registry
// ============================================================================

const activeTransfersByGrant = new Map<string, Set<Response>>();

export function registerActiveTransfer(grantId: string, res: Response): () => void {
  if (!activeTransfersByGrant.has(grantId)) {
    activeTransfersByGrant.set(grantId, new Set());
  }
  const set = activeTransfersByGrant.get(grantId)!;
  set.add(res);

  const cleanup = () => {
    set.delete(res);
    if (set.size === 0) {
      activeTransfersByGrant.delete(grantId);
    }
  };

  res.on('finish', cleanup);
  res.on('close', cleanup);
  res.on('error', cleanup);
  return cleanup;
}

export function abortActiveTransfersForGrant(grantId: string): number {
  const set = activeTransfersByGrant.get(grantId);
  if (!set || set.size === 0) return 0;
  let count = 0;
  for (const res of set) {
    if (!res.writableEnded) {
      try {
        res.destroy(new Error('Sharing grant was revoked by document owner'));
        count++;
      } catch (err) {
        logger.warn('Failed to destroy socket during grant revocation abort', {
          grantId,
          error: (err as Error).message,
        });
      }
    }
  }
  activeTransfersByGrant.delete(grantId);
  return count;
}

// ============================================================================
// Tamper-Evident SHA-256 Chained Audit Logger
// ============================================================================

export function computeAuditRecordHash(params: {
  sequenceNumber: number;
  previousHash: string | null;
  patientId: string;
  actorUserId: string;
  action: SharingAuditEventType;
  timestamp: Date;
  details?: string | null;
}): string {
  const payload = [
    params.sequenceNumber,
    params.previousHash || 'GENESIS',
    params.patientId,
    params.actorUserId,
    params.action,
    params.timestamp.toISOString(),
    params.details || '',
  ].join(':');

  return crypto.createHash('sha256').update(payload).digest('hex');
}

export async function logSharingAuditEvent(
  tx: Prisma.TransactionClient | typeof prisma,
  params: {
    patientId: string;
    actorUserId: string;
    action: SharingAuditEventType;
    grantId?: string | null;
    invitationId?: string | null;
    documentId?: string | null;
    ipAddress?: string | null;
    userAgent?: string | null;
    details?: string | null;
  }
): Promise<FamilySharingAuditLog> {
  const lastLog = await tx.familySharingAuditLog.findFirst({
    where: { patientId: params.patientId },
    orderBy: { sequenceNumber: 'desc' },
  });

  const sequenceNumber = (lastLog?.sequenceNumber ?? 0) + 1;
  const previousHash = lastLog ? lastLog.recordHash : '0'.repeat(64);
  const timestamp = new Date();

  const recordHash = computeAuditRecordHash({
    sequenceNumber,
    previousHash,
    patientId: params.patientId,
    actorUserId: params.actorUserId,
    action: params.action,
    timestamp,
    details: params.details,
  });

  return tx.familySharingAuditLog.create({
    data: {
      patientId: params.patientId,
      actorUserId: params.actorUserId,
      action: params.action,
      grantId: params.grantId,
      invitationId: params.invitationId,
      documentId: params.documentId,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      details: params.details,
      sequenceNumber,
      previousHash,
      recordHash,
      timestamp,
    },
  });
}

// ============================================================================
// Family Sharing Service
// ============================================================================

export class FamilySharingService {
  constructor(
    private readonly db: typeof prisma = prisma,
    private readonly storage: IStorageService = vaultStorageService
  ) {}

  /**
   * Hashes raw invitation token with SHA-256 for secure storage & lookup.
   */
  hashToken(rawToken: string): string {
    return crypto.createHash('sha256').update(rawToken.trim()).digest('hex');
  }

  /**
   * Generates a 256-bit cryptographically secure pseudorandom token.
   */
  generateInvitationToken(): string {
    return `mvt_inv_${crypto.randomBytes(32).toString('hex')}`;
  }

  /**
   * POST /api/v1/sharing/invitations
   * Creates a new pending invitation with cryptographic token hashing,
   * document ownership validation, anti-self-invite check, and chained audit logging.
   */
  async createInvitation(
    patient: SafeUser,
    input: CreateInvitationInput,
    meta?: RequestMeta
  ): Promise<{ invitation: InvitationDTO; rawTokenForDev?: string }> {
    const normalizedRecipientEmail = input.recipientEmail.trim().toLowerCase();

    // 1. Anti-self-invitation check
    if (patient.email.trim().toLowerCase() === normalizedRecipientEmail) {
      throw new AppError(
        'You cannot send a sharing invitation to your own email address.',
        400,
        'SHARING_SELF_INVITATION_FORBIDDEN'
      );
    }

    // 2. Anti-harassment: max 3 invitations to the same recipient in 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentToRecipient = await this.db.familySharingInvitation.count({
      where: {
        patientId: patient.id,
        recipientEmail: normalizedRecipientEmail,
        createdAt: { gte: sevenDaysAgo },
      },
    });

    if (recentToRecipient >= 3) {
      throw new AppError(
        'Too many invitations sent to this email address recently. Please wait before sending another.',
        429,
        'SHARING_RECIPIENT_INVITE_LIMIT_EXCEEDED'
      );
    }

    // 3. Document ownership and active status validation
    const uniqueDocumentIds = Array.from(new Set(input.documentIds));
    const ownedDocuments = await this.db.medicalDocument.findMany({
      where: {
        id: { in: uniqueDocumentIds },
        ownerId: patient.id,
        deletedAt: null,
        status: DocumentStatus.ACTIVE,
      },
      select: { id: true },
    });

    if (ownedDocuments.length !== uniqueDocumentIds.length) {
      throw new AppError(
        'One or more selected documents do not belong to your Health Vault or are unavailable.',
        403,
        'SHARING_UNAUTHORIZED_DOCUMENTS'
      );
    }

    // 4. Generate 256-bit token & hash
    const rawToken = this.generateInvitationToken();
    const tokenHash = this.hashToken(rawToken);

    // Strict 7-day token expiration
    const tokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // 5. Transactional record creation (status = PENDING; ZERO active grants created)
    const invitation = await this.db.$transaction(async (tx) => {
      const created = await tx.familySharingInvitation.create({
        data: {
          patientId: patient.id,
          recipientEmail: normalizedRecipientEmail,
          relationship: input.relationship?.trim() || null,
          invitationNote: input.invitationNote?.trim() || null,
          tokenHash,
          status: SharingInvitationStatus.PENDING,
          permissionLevel: input.permissionLevel,
          tokenExpiresAt,
          grantDurationDays: input.grantDurationDays,
          documents: {
            create: uniqueDocumentIds.map((docId) => ({
              documentId: docId,
            })),
          },
        },
        include: {
          documents: true,
        },
      });

      // Audit log creation with chained hash
      await logSharingAuditEvent(tx, {
        patientId: patient.id,
        actorUserId: patient.id,
        action: SharingAuditEventType.INVITATION_CREATED,
        invitationId: created.id,
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent,
        details: JSON.stringify({
          recipientEmail: normalizedRecipientEmail,
          permissionLevel: input.permissionLevel,
          grantDurationDays: input.grantDurationDays,
          documentCount: uniqueDocumentIds.length,
        }),
      });

      return created;
    });

    logger.info('Family sharing invitation created', {
      invitationId: invitation.id,
      patientId: patient.id,
      recipientEmail: normalizedRecipientEmail,
      permissionLevel: input.permissionLevel,
      documentCount: uniqueDocumentIds.length,
    });

    const dto: InvitationDTO = {
      id: invitation.id,
      recipientEmail: invitation.recipientEmail,
      relationship: invitation.relationship,
      invitationNote: invitation.invitationNote,
      status: invitation.status,
      permissionLevel: invitation.permissionLevel,
      tokenExpiresAt: invitation.tokenExpiresAt.toISOString(),
      grantDurationDays: invitation.grantDurationDays,
      documentCount: uniqueDocumentIds.length,
      documentIds: uniqueDocumentIds,
      createdAt: invitation.createdAt.toISOString(),
      updatedAt: invitation.updatedAt.toISOString(),
    };

    return {
      invitation: dto,
      // Provide raw token only in non-production environments to allow automated tests/local preview
      rawTokenForDev: process.env.NODE_ENV !== 'production' ? rawToken : undefined,
    };
  }

    /**
   * GET /api/v1/sharing/invitations
   * Retrieves invitations dispatched by the authenticated patient with safe document hydration,
   * lazy expiration materialization, decline metadata, and bounded pagination.
   */
  async getPatientInvitations(
    patientId: string,
    query?: Partial<ListPatientInvitationsQueryInput>
  ): Promise<PatientInvitationsResponseDTO> {
    const invitations = await this.db.familySharingInvitation.findMany({
      where: { patientId },
      include: {
        acceptedByUser: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        grant: {
          select: {
            id: true,
            status: true,
            expiresAt: true,
            revokedAt: true,
          },
        },
        documents: {
          include: {
            document: {
              select: {
                id: true,
                ownerId: true,
                title: true,
                originalFileName: true,
                category: true,
                mimeType: true,
                fileSize: true,
                status: true,
                documentDate: true,
                createdAt: true,
                deletedAt: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const now = new Date();

    // 1. Materialize expired PENDING invitations in PostgreSQL
    const expiredInvitationIds = invitations
      .filter(
        (inv) =>
          inv.status === SharingInvitationStatus.PENDING &&
          inv.tokenExpiresAt.getTime() <= now.getTime()
      )
      .map((inv) => inv.id);

    if (expiredInvitationIds.length > 0) {
      await this.db.familySharingInvitation
        .updateMany({
          where: {
            id: { in: expiredInvitationIds },
            patientId,
            status: SharingInvitationStatus.PENDING,
          },
          data: {
            status: SharingInvitationStatus.EXPIRED,
          },
        })
        .catch(() => {});
    }

    // 2. Hydrate decline metadata for DECLINED invitations from patient audit logs
    const declinedInvitationIds = invitations
      .filter((inv) => inv.status === SharingInvitationStatus.DECLINED)
      .map((inv) => inv.id);

    const declineMetaMap = new Map<
      string,
      { declinedAt: string; declineReason: string | null }
    >();

    if (declinedInvitationIds.length > 0) {
      const declineLogs = await this.db.familySharingAuditLog.findMany({
        where: {
          patientId,
          action: SharingAuditEventType.INVITATION_DECLINED,
          invitationId: { in: declinedInvitationIds },
        },
        orderBy: { sequenceNumber: 'desc' },
      });

      for (const log of declineLogs) {
        if (log.invitationId && !declineMetaMap.has(log.invitationId)) {
          let parsedReason: string | null = null;
          if (log.details) {
            try {
              const parsed = JSON.parse(log.details);
              if (typeof parsed.reason === 'string') {
                parsedReason = parsed.reason;
              }
            } catch {
              parsedReason = null;
            }
          }
          declineMetaMap.set(log.invitationId, {
            declinedAt: log.timestamp.toISOString(),
            declineReason: parsedReason,
          });
        }
      }
    }

    // 3. Map all invitations to safe DTOs (never expose tokenHash or rawToken)
    const allMapped: InvitationDTO[] = invitations.map((inv) => {
      const isExpiredNow =
        inv.status === SharingInvitationStatus.PENDING &&
        inv.tokenExpiresAt.getTime() <= now.getTime();
      const effectiveStatus = isExpiredNow
        ? SharingInvitationStatus.EXPIRED
        : inv.status;
      const persistedStatus = isExpiredNow
        ? SharingInvitationStatus.EXPIRED
        : inv.status;

      const validDocuments: GrantSharedDocumentDTO[] = inv.documents
        .map((d) => d.document)
        .filter(
          (doc) =>
            doc.ownerId === patientId &&
            doc.deletedAt === null &&
            doc.status === DocumentStatus.ACTIVE
        )
        .map((doc) => ({
          id: doc.id,
          title: doc.title,
          originalFileName: doc.originalFileName,
          category: doc.category,
          mimeType: doc.mimeType,
          fileSize: doc.fileSize,
          documentDate: doc.documentDate ? doc.documentDate.toISOString() : null,
          createdAt: doc.createdAt.toISOString(),
        }));

      const declineMeta =
        effectiveStatus === SharingInvitationStatus.DECLINED
          ? declineMetaMap.get(inv.id) || {
              declinedAt: inv.updatedAt.toISOString(),
              declineReason: null,
            }
          : null;

      const isActiveAccess =
        effectiveStatus === SharingInvitationStatus.ACCEPTED &&
        inv.grant !== null &&
        inv.grant.status === SharingGrantStatus.ACTIVE &&
        inv.grant.revokedAt === null &&
        inv.grant.expiresAt.getTime() > now.getTime();

      const availableActions: PatientInvitationAvailableAction[] =
        effectiveStatus === SharingInvitationStatus.PENDING && validDocuments.length > 0
          ? ['CANCEL_INVITATION', 'RESEND_INVITATION']
          : effectiveStatus === SharingInvitationStatus.PENDING
            ? ['CANCEL_INVITATION']
            : [];

      return {
        id: inv.id,
        recipientName: inv.acceptedByUser?.fullName || null,
        recipientEmail: inv.recipientEmail,
        relationship: inv.relationship,
        invitationNote: inv.invitationNote,
        status: effectiveStatus,
        persistedStatus,
        effectiveStatus,
        isActiveAccess,
        permissionLevel: inv.permissionLevel,
        tokenExpiresAt: inv.tokenExpiresAt.toISOString(),
        grantDurationDays: inv.grantDurationDays,
        acceptedAt: inv.acceptedAt ? inv.acceptedAt.toISOString() : null,
        declinedAt: declineMeta ? declineMeta.declinedAt : null,
        declineReason: declineMeta ? declineMeta.declineReason : null,
        documentCount: validDocuments.length,
        documentIds: validDocuments.map((d) => d.id),
        documents: validDocuments,
        availableActions,
        createdAt: inv.createdAt.toISOString(),
        updatedAt: inv.updatedAt.toISOString(),
      };
    });

    // 4. Compute summary counts across all patient invitations
    const summary = {
      totalInvitations: allMapped.length,
      pendingCount: allMapped.filter((i) => i.effectiveStatus === SharingInvitationStatus.PENDING).length,
      acceptedCount: allMapped.filter((i) => i.effectiveStatus === SharingInvitationStatus.ACCEPTED).length,
      declinedCount: allMapped.filter((i) => i.effectiveStatus === SharingInvitationStatus.DECLINED).length,
      cancelledCount: allMapped.filter((i) => i.effectiveStatus === SharingInvitationStatus.CANCELLED).length,
      expiredCount: allMapped.filter((i) => i.effectiveStatus === SharingInvitationStatus.EXPIRED).length,
    };

    // 5. Apply filters & bounded pagination
    let filtered = [...allMapped];
    if (query?.status && query.status !== 'ALL') {
      filtered = filtered.filter((i) => i.effectiveStatus === query.status);
    }

    if (query?.search && query.search.trim().length > 0) {
      const q = query.search.trim().toLowerCase();
      filtered = filtered.filter(
        (i) =>
          i.recipientEmail.toLowerCase().includes(q) ||
          (i.recipientName && i.recipientName.toLowerCase().includes(q)) ||
          (i.relationship && i.relationship.toLowerCase().includes(q))
      );
    }

    const page = Math.max(1, query?.page || 1);
    const limit = Math.min(50, Math.max(1, query?.limit || 20));
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    const paginated = filtered.slice(offset, offset + limit);

    return {
      success: true,
      invitations: paginated,
      summary,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * DELETE /api/v1/sharing/invitations/:id
   * Cancels a pending invitation dispatched by the patient.
   */
  async cancelInvitation(
    patientId: string,
    invitationId: string,
    meta?: RequestMeta
  ): Promise<{ success: boolean; id: string }> {
    const invitation = await this.db.familySharingInvitation.findFirst({
      where: { id: invitationId, patientId },
    });

    if (!invitation) {
      throw new AppError('Invitation not found', 404, 'INVITATION_NOT_FOUND');
    }

    const now = new Date();
    if (
      invitation.status === SharingInvitationStatus.PENDING &&
      invitation.tokenExpiresAt.getTime() <= now.getTime()
    ) {
      await this.db.familySharingInvitation
        .update({
          where: { id: invitation.id },
          data: { status: SharingInvitationStatus.EXPIRED },
        })
        .catch(() => {});
      throw new AppError(
        'Cannot cancel an invitation that has already expired.',
        400,
        'INVITATION_CANNOT_BE_CANCELLED'
      );
    }

    if (invitation.status !== SharingInvitationStatus.PENDING) {
      throw new AppError(
        `Cannot cancel an invitation with status ${invitation.status}.`,
        400,
        'INVITATION_CANNOT_BE_CANCELLED'
      );
    }

    await this.db.$transaction(async (tx) => {
      await tx.familySharingInvitation.update({
        where: { id: invitationId },
        data: { status: SharingInvitationStatus.CANCELLED },
      });

      await logSharingAuditEvent(tx, {
        patientId,
        actorUserId: patientId,
        action: SharingAuditEventType.INVITATION_CANCELLED,
        invitationId,
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent,
      });
    });

    return { success: true, id: invitationId };
  }

  /**
   * POST /api/v1/sharing/invitations/:id/resend
   * Rotates the token for an eligible PENDING invitation, invalidates the previous token,
   * refreshes the 7-day acceptance deadline, records an audit event, and queues in dev outbox.
   * Creates zero grants and never reactivates cancelled, accepted, declined, or expired invitations.
   */
  async resendInvitation(
    patient: SafeUser,
    invitationId: string,
    meta?: RequestMeta
  ): Promise<{
    success: boolean;
    message: string;
    deliveryMode: 'DEV_OUTBOX_ONLY';
    invitation: InvitationDTO;
    rawTokenForDev?: string;
  }> {
    if (
      process.env.NODE_ENV === 'production' &&
      !emailService.isProductionTransportConfigured()
    ) {
      throw new AppError(
        'External production email delivery transport is not configured; invitation resend is restricted to non-production environments.',
        503,
        'SHARING_DELIVERY_UNAVAILABLE'
      );
    }

    const invitation = await this.db.familySharingInvitation.findFirst({
      where: { id: invitationId, patientId: patient.id },
      include: {
        documents: {
          include: {
            document: {
              select: {
                id: true,
                ownerId: true,
                title: true,
                originalFileName: true,
                category: true,
                mimeType: true,
                fileSize: true,
                status: true,
                documentDate: true,
                createdAt: true,
                deletedAt: true,
              },
            },
          },
        },
      },
    });

    if (!invitation) {
      throw new AppError('Invitation not found', 404, 'INVITATION_NOT_FOUND');
    }

    const now = new Date();
    if (
      invitation.status === SharingInvitationStatus.PENDING &&
      invitation.tokenExpiresAt.getTime() <= now.getTime()
    ) {
      await this.db.familySharingInvitation
        .update({
          where: { id: invitation.id },
          data: { status: SharingInvitationStatus.EXPIRED },
        })
        .catch(() => {});

      throw new AppError(
        'Cannot resend an expired invitation. Please create a new invitation.',
        400,
        'INVITATION_CANNOT_BE_RESENT'
      );
    }

    if (invitation.status !== SharingInvitationStatus.PENDING) {
      throw new AppError(
        `Cannot resend an invitation with status ${invitation.status}. Only pending invitations can be resent.`,
        400,
        'INVITATION_CANNOT_BE_RESENT'
      );
    }

    // Verify all bound documents remain active and owned by the patient
    const validDocuments = invitation.documents
      .map((d) => d.document)
      .filter(
        (doc) =>
          doc.ownerId === patient.id &&
          doc.deletedAt === null &&
          doc.status === DocumentStatus.ACTIVE
      );

    if (validDocuments.length === 0 || validDocuments.length !== invitation.documents.length) {
      throw new AppError(
        'One or more documents in this invitation are no longer available in your Health Vault.',
        400,
        'SHARING_DOCUMENTS_UNAVAILABLE'
      );
    }

    const rawToken = this.generateInvitationToken();
    const newTokenHash = this.hashToken(rawToken);
    const newTokenExpiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const updated = await this.db.$transaction(async (tx) => {
      const updateResult = await tx.familySharingInvitation.updateMany({
        where: {
          id: invitation.id,
          patientId: patient.id,
          status: SharingInvitationStatus.PENDING,
        },
        data: {
          tokenHash: newTokenHash,
          tokenExpiresAt: newTokenExpiresAt,
        },
      });

      if (updateResult.count === 0) {
        throw new AppError(
          'Invitation status changed concurrently and cannot be resent.',
          409,
          'SHARING_CONCURRENT_CONFLICT'
        );
      }

      const refreshed = await tx.familySharingInvitation.findUniqueOrThrow({
        where: { id: invitation.id },
      });

      await logSharingAuditEvent(tx, {
        patientId: patient.id,
        actorUserId: patient.id,
        action: SharingAuditEventType.INVITATION_CREATED,
        invitationId: invitation.id,
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent,
        details: JSON.stringify({
          eventSubtype: 'INVITATION_RESENT',
          recipientEmail: invitation.recipientEmail,
          previousTokenInvalidated: true,
          tokenExpiresAt: newTokenExpiresAt.toISOString(),
          documentCount: validDocuments.length,
        }),
      });

      return refreshed;
    });

    await emailService.sendFamilySharingInvitationEmail(
      invitation.recipientEmail,
      patient.fullName,
      rawToken
    );

    logger.info('Family sharing invitation token rotated for resend', {
      invitationId: invitation.id,
      patientId: patient.id,
      deliveryMode: 'DEV_OUTBOX_ONLY',
    });

    const dto: InvitationDTO = {
      id: updated.id,
      recipientName: null,
      recipientEmail: updated.recipientEmail,
      relationship: updated.relationship,
      invitationNote: updated.invitationNote,
      status: updated.status,
      persistedStatus: updated.status,
      effectiveStatus: updated.status,
      isActiveAccess: false,
      permissionLevel: updated.permissionLevel,
      tokenExpiresAt: updated.tokenExpiresAt.toISOString(),
      grantDurationDays: updated.grantDurationDays,
      acceptedAt: null,
      declinedAt: null,
      declineReason: null,
      documentCount: validDocuments.length,
      documentIds: validDocuments.map((d) => d.id),
      documents: validDocuments.map((doc) => ({
        id: doc.id,
        title: doc.title,
        originalFileName: doc.originalFileName,
        category: doc.category,
        mimeType: doc.mimeType,
        fileSize: doc.fileSize,
        documentDate: doc.documentDate ? doc.documentDate.toISOString() : null,
        createdAt: doc.createdAt.toISOString(),
      })),
      availableActions: ['CANCEL_INVITATION', 'RESEND_INVITATION'],
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };

    return {
      success: true,
      message:
        'Invitation token rotated and queued in development outbox (development-only delivery; no external production email transport configured).',
      deliveryMode: 'DEV_OUTBOX_ONLY',
      invitation: dto,
      rawTokenForDev: process.env.NODE_ENV !== 'production' ? rawToken : undefined,
    };
  }

  /**
   * POST /api/v1/sharing/accept
   * Redeems an invitation token, verifies recipient identity binding,
   * revalidates every selected source document and patient eligibility inside
   * the transaction, and creates the active grant atomically.
   */
  async acceptInvitation(
    recipientUser: SafeUser,
    rawToken: string,
    meta?: RequestMeta
  ): Promise<{ success: boolean; grant: GrantDTO }> {
    const tokenHash = this.hashToken(rawToken);

    // 1. Find invitation by token hash
    const invitation = await this.db.familySharingInvitation.findUnique({
      where: { tokenHash },
      include: {
        documents: true,
      },
    });

    if (!invitation) {
      throw new AppError(
        'This invitation link is invalid or has expired.',
        400,
        'SHARING_TOKEN_INVALID_OR_EXPIRED'
      );
    }

    // 2. Validate current status
    if (invitation.status === SharingInvitationStatus.CANCELLED) {
      throw new AppError(
        'This invitation has been cancelled by the patient.',
        400,
        'SHARING_TOKEN_CANCELLED'
      );
    }

    if (invitation.status === SharingInvitationStatus.ACCEPTED) {
      throw new AppError(
        'This invitation token has already been redeemed.',
        409,
        'SHARING_TOKEN_ALREADY_REDEEMED'
      );
    }

    if (invitation.status === SharingInvitationStatus.DECLINED) {
      throw new AppError(
        'This invitation has been declined and cannot be accepted.',
        400,
        'SHARING_TOKEN_DECLINED'
      );
    }

    const now = new Date();
    if (
      invitation.status === SharingInvitationStatus.EXPIRED ||
      now.getTime() >= invitation.tokenExpiresAt.getTime()
    ) {
      // Lazily update status to EXPIRED
      if (invitation.status === SharingInvitationStatus.PENDING) {
        await this.db.familySharingInvitation
          .update({
            where: { id: invitation.id },
            data: { status: SharingInvitationStatus.EXPIRED },
          })
          .catch(() => {});
      }
      throw new AppError(
        'This invitation link is invalid or has expired (7-day window lapsed).',
        400,
        'SHARING_TOKEN_INVALID_OR_EXPIRED'
      );
    }

    if (invitation.status !== SharingInvitationStatus.PENDING) {
      throw new AppError(
        'This invitation is no longer valid.',
        400,
        'SHARING_TOKEN_INVALID'
      );
    }

    // 3. Email verification requirement
    if (!recipientUser.emailVerified) {
      throw new AppError(
        'Please verify your email address before accepting this invitation.',
        403,
        'SHARING_EMAIL_UNVERIFIED'
      );
    }

    // 4. Enforce Identity Binding: Verified session email must match recipientEmail
    if (recipientUser.email.trim().toLowerCase() !== invitation.recipientEmail.trim().toLowerCase()) {
      throw new AppError(
        'You are logged in with an email that does not match this invitation.',
        403,
        'SHARING_EMAIL_MISMATCH'
      );
    }

    const initialManifestDocIds = Array.from(
      new Set(invitation.documents.map((d) => d.documentId))
    );

    if (initialManifestDocIds.length === 0) {
      throw new AppError(
        'This invitation does not contain any valid documents to share.',
        400,
        'SHARING_DOCUMENTS_UNAVAILABLE'
      );
    }

    // 5. Atomic transaction with optimistic concurrency guard & full document revalidation (GAP-10)
    const grant = await this.db.$transaction(async (tx) => {
      // 5a. Concurrency protection: atomically claim PENDING invitation
      const updateResult = await tx.familySharingInvitation.updateMany({
        where: {
          id: invitation.id,
          status: SharingInvitationStatus.PENDING,
        },
        data: {
          status: SharingInvitationStatus.ACCEPTED,
          acceptedAt: now,
          acceptedByUserId: recipientUser.id,
        },
      });

      if (updateResult.count === 0) {
        throw new AppError(
          'This invitation token has already been redeemed.',
          409,
          'SHARING_TOKEN_ALREADY_REDEEMED'
        );
      }

      // 5b. Verify owning patient remains eligible (verified email & PATIENT role)
      const owningPatient = await tx.user.findUnique({
        where: { id: invitation.patientId },
        select: {
          id: true,
          role: true,
          emailVerifiedAt: true,
        },
      });

      if (
        !owningPatient ||
        owningPatient.role !== 'PATIENT' ||
        owningPatient.emailVerifiedAt === null
      ) {
        throw new AppError(
          'The inviting patient account is no longer eligible to share documents.',
          400,
          'SHARING_PATIENT_INELIGIBLE'
        );
      }

      // 5c. Re-verify invitation manifest inside transaction to prevent manifest tampering
      const currentManifestRows = await tx.familySharingInvitationDocument.findMany({
        where: { invitationId: invitation.id },
        select: { documentId: true },
      });

      const currentManifestDocIds = Array.from(
        new Set(currentManifestRows.map((r) => r.documentId))
      );

      if (
        currentManifestDocIds.length !== initialManifestDocIds.length ||
        !currentManifestDocIds.every((id) => initialManifestDocIds.includes(id))
      ) {
        throw new AppError(
          'Invitation document manifest integrity check failed.',
          400,
          'SHARING_MANIFEST_INVALID'
        );
      }

      // 5d. Revalidate every selected source document (exists, not soft-deleted, ACTIVE, owned by patient)
      const eligibleDocuments = await tx.medicalDocument.findMany({
        where: {
          id: { in: currentManifestDocIds },
          ownerId: invitation.patientId,
          deletedAt: null,
          status: DocumentStatus.ACTIVE,
        },
        select: { id: true },
      });

      if (eligibleDocuments.length !== currentManifestDocIds.length) {
        throw new AppError(
          'One or more documents in this invitation are no longer available or have been deleted by the patient.',
          400,
          'SHARING_DOCUMENTS_UNAVAILABLE'
        );
      }

      // 5e. Calculate grant expiration
      const grantExpiresAt = new Date(
        now.getTime() + invitation.grantDurationDays * 24 * 60 * 60 * 1000
      );

      // 5f. Create active grant only when 100% of manifest documents are valid
      const newGrant = await tx.familySharingGrant.create({
        data: {
          patientId: invitation.patientId,
          recipientUserId: recipientUser.id,
          invitationId: invitation.id,
          status: SharingGrantStatus.ACTIVE,
          permissionLevel: invitation.permissionLevel,
          relationship: invitation.relationship,
          expiresAt: grantExpiresAt,
          documents: {
            create: currentManifestDocIds.map((docId) => ({
              documentId: docId,
            })),
          },
        },
        include: {
          documents: true,
        },
      });

      // 5g. Post-create re-check inside transaction to guard against concurrent soft-deletion under READ COMMITTED
      const postCreateValidCount = await tx.medicalDocument.count({
        where: {
          id: { in: currentManifestDocIds },
          ownerId: invitation.patientId,
          deletedAt: null,
          status: DocumentStatus.ACTIVE,
        },
      });

      if (postCreateValidCount !== currentManifestDocIds.length) {
        throw new AppError(
          'One or more documents in this invitation became unavailable during acceptance.',
          400,
          'SHARING_DOCUMENTS_UNAVAILABLE'
        );
      }

      // 5h. Audit logs: INVITATION_ACCEPTED and GRANT_ACTIVATED
      await logSharingAuditEvent(tx, {
        patientId: invitation.patientId,
        actorUserId: recipientUser.id,
        action: SharingAuditEventType.INVITATION_ACCEPTED,
        invitationId: invitation.id,
        grantId: newGrant.id,
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent,
      });

      await logSharingAuditEvent(tx, {
        patientId: invitation.patientId,
        actorUserId: recipientUser.id,
        action: SharingAuditEventType.GRANT_ACTIVATED,
        invitationId: invitation.id,
        grantId: newGrant.id,
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent,
        details: JSON.stringify({
          permissionLevel: invitation.permissionLevel,
          expiresAt: grantExpiresAt.toISOString(),
          documentCount: currentManifestDocIds.length,
        }),
      });

      return newGrant;
    });

    logger.info('Family sharing invitation redeemed and grant activated', {
      invitationId: invitation.id,
      grantId: grant.id,
      recipientUserId: recipientUser.id,
      patientId: invitation.patientId,
    });

    const grantDto: GrantDTO = {
      id: grant.id,
      patientId: grant.patientId,
      recipientUserId: grant.recipientUserId,
      invitationId: grant.invitationId,
      status: grant.status,
      persistedStatus: grant.status,
      effectiveStatus: grant.status,
      isCurrentlyActive: true,
      permissionLevel: grant.permissionLevel,
      relationship: grant.relationship,
      expiresAt: grant.expiresAt.toISOString(),
      revokedAt: grant.revokedAt ? grant.revokedAt.toISOString() : null,
      revokedReason: grant.revokedReason,
      createdAt: grant.createdAt.toISOString(),
      updatedAt: grant.updatedAt.toISOString(),
      documentCount: grant.documents.length,
      documentIds: grant.documents.map((d) => d.documentId),
    };

    return {
      success: true,
      grant: grantDto,
    };
  }

  /**
   * POST /api/v1/sharing/review
   * Allows an authenticated, verified recipient to preview an invitation manifest
   * without activating grants or consuming the token.
   * Zero decrypted PHI or DEKs returned.
   */
  async reviewInvitation(
    recipientUser: SafeUser,
    rawToken: string,
    meta?: RequestMeta
  ): Promise<InvitationReviewDTO> {
    const tokenHash = this.hashToken(rawToken);

    // 1. Find invitation by token hash including patient and documents
    const invitation = await this.db.familySharingInvitation.findUnique({
      where: { tokenHash },
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
            email: true,
            emailVerifiedAt: true,
          },
        },
        documents: {
          include: {
            document: {
              select: {
                id: true,
                title: true,
                originalFileName: true,
                category: true,
                mimeType: true,
                fileSize: true,
                status: true,
                documentDate: true,
                createdAt: true,
                deletedAt: true,
              },
            },
          },
        },
      },
    });

    if (!invitation) {
      throw new AppError(
        'This invitation link is invalid or has expired.',
        400,
        'SHARING_TOKEN_INVALID_OR_EXPIRED'
      );
    }

    // 2. Validate current status
    if (invitation.status === SharingInvitationStatus.CANCELLED) {
      throw new AppError(
        'This invitation has been cancelled by the patient.',
        400,
        'SHARING_TOKEN_CANCELLED'
      );
    }

    if (invitation.status === SharingInvitationStatus.ACCEPTED) {
      throw new AppError(
        'This invitation token has already been redeemed.',
        409,
        'SHARING_TOKEN_ALREADY_REDEEMED'
      );
    }

    if (invitation.status === SharingInvitationStatus.DECLINED) {
      throw new AppError(
        'This invitation has been declined.',
        400,
        'SHARING_TOKEN_DECLINED'
      );
    }

    const now = new Date();
    if (invitation.status === SharingInvitationStatus.EXPIRED || now > invitation.tokenExpiresAt) {
      if (invitation.status === SharingInvitationStatus.PENDING) {
        await this.db.familySharingInvitation.update({
          where: { id: invitation.id },
          data: { status: SharingInvitationStatus.EXPIRED },
        }).catch(() => {});
      }
      throw new AppError(
        'This invitation link is invalid or has expired (7-day window lapsed).',
        400,
        'SHARING_TOKEN_INVALID_OR_EXPIRED'
      );
    }

    if (invitation.status !== SharingInvitationStatus.PENDING) {
      throw new AppError(
        'This invitation is no longer valid.',
        400,
        'SHARING_TOKEN_INVALID'
      );
    }

    // 3. Email verification requirement
    if (!recipientUser.emailVerified) {
      throw new AppError(
        'Please verify your email address before reviewing this invitation.',
        403,
        'SHARING_EMAIL_UNVERIFIED'
      );
    }

    // 4. Enforce Identity Binding: Session email must match recipientEmail
    if (recipientUser.email.trim().toLowerCase() !== invitation.recipientEmail.trim().toLowerCase()) {
      throw new AppError(
        'You are logged in with an email that does not match this invitation.',
        403,
        'SHARING_EMAIL_MISMATCH'
      );
    }

    // 5. Filter only active, non-deleted documents
    const validDocuments = invitation.documents
      .map((d) => d.document)
      .filter((doc) => !doc.deletedAt && doc.status === DocumentStatus.ACTIVE);

    if (validDocuments.length === 0) {
      throw new AppError(
        'None of the shared documents are currently available.',
        400,
        'SHARING_DOCUMENTS_UNAVAILABLE'
      );
    }

    return {
      id: invitation.id,
      inviterName: invitation.patient.fullName,
      recipientEmail: invitation.recipientEmail,
      relationship: invitation.relationship,
      invitationNote: invitation.invitationNote,
      permissionLevel: invitation.permissionLevel,
      grantDurationDays: invitation.grantDurationDays,
      tokenExpiresAt: invitation.tokenExpiresAt.toISOString(),
      status: invitation.status,
      documents: validDocuments.map((doc) => ({
        id: doc.id,
        title: doc.title,
        originalFileName: doc.originalFileName,
        category: doc.category,
        mimeType: doc.mimeType,
        fileSize: doc.fileSize,
        documentDate: doc.documentDate ? doc.documentDate.toISOString() : null,
        createdAt: doc.createdAt.toISOString(),
      })),
      restrictions: {
        viewOnlyDoesNotPreventScreenshots: true,
        revocationCannotRecallDownloadedFiles: true,
        patientCanRevokeAnytime: true,
      },
    };
  }

  /**
   * POST /api/v1/sharing/decline
   * Allows an authenticated, verified recipient to decline an invitation.
   * Atomically transitions status to DECLINED and logs audit event.
   * Creates zero grants. Race-safe against accept.
   */
  async declineInvitation(
    recipientUser: SafeUser,
    rawToken: string,
    reason?: string | null,
    meta?: RequestMeta
  ): Promise<{ success: boolean; message: string }> {
    const tokenHash = this.hashToken(rawToken);

    // 1. Find invitation by token hash
    const invitation = await this.db.familySharingInvitation.findUnique({
      where: { tokenHash },
    });

    if (!invitation) {
      throw new AppError(
        'This invitation link is invalid or has expired.',
        400,
        'SHARING_TOKEN_INVALID_OR_EXPIRED'
      );
    }

    // 2. Validate current status
    if (invitation.status === SharingInvitationStatus.CANCELLED) {
      throw new AppError(
        'This invitation has been cancelled by the patient.',
        400,
        'SHARING_TOKEN_CANCELLED'
      );
    }

    if (invitation.status === SharingInvitationStatus.ACCEPTED) {
      throw new AppError(
        'This invitation token has already been redeemed.',
        409,
        'SHARING_TOKEN_ALREADY_REDEEMED'
      );
    }

    if (invitation.status === SharingInvitationStatus.DECLINED) {
      throw new AppError(
        'This invitation has already been declined.',
        400,
        'SHARING_TOKEN_ALREADY_DECLINED'
      );
    }

    const now = new Date();
    if (invitation.status === SharingInvitationStatus.EXPIRED || now > invitation.tokenExpiresAt) {
      if (invitation.status === SharingInvitationStatus.PENDING) {
        await this.db.familySharingInvitation.update({
          where: { id: invitation.id },
          data: { status: SharingInvitationStatus.EXPIRED },
        }).catch(() => {});
      }
      throw new AppError(
        'This invitation link is invalid or has expired (7-day window lapsed).',
        400,
        'SHARING_TOKEN_INVALID_OR_EXPIRED'
      );
    }

    if (invitation.status !== SharingInvitationStatus.PENDING) {
      throw new AppError(
        'This invitation is no longer valid.',
        400,
        'SHARING_TOKEN_INVALID'
      );
    }

    // 3. Email verification requirement
    if (!recipientUser.emailVerified) {
      throw new AppError(
        'Please verify your email address before declining this invitation.',
        403,
        'SHARING_EMAIL_UNVERIFIED'
      );
    }

    // 4. Enforce Identity Binding: Session email must match recipientEmail
    if (recipientUser.email.trim().toLowerCase() !== invitation.recipientEmail.trim().toLowerCase()) {
      throw new AppError(
        'You are logged in with an email that does not match this invitation.',
        403,
        'SHARING_EMAIL_MISMATCH'
      );
    }

    // 5. Atomic transaction with optimistic concurrency guard
    await this.db.$transaction(async (tx) => {
      // Concurrency protection: atomically claim PENDING invitation
      const updateResult = await tx.familySharingInvitation.updateMany({
        where: {
          id: invitation.id,
          status: SharingInvitationStatus.PENDING,
        },
        data: {
          status: SharingInvitationStatus.DECLINED,
          acceptedByUserId: recipientUser.id,
        },
      });

      if (updateResult.count === 0) {
        throw new AppError(
          'This invitation has already been processed.',
          409,
          'SHARING_CONCURRENT_CONFLICT'
        );
      }

      // Append chained audit log: INVITATION_DECLINED
      await logSharingAuditEvent(tx, {
        invitationId: invitation.id,
        patientId: invitation.patientId,
        actorUserId: recipientUser.id,
        action: SharingAuditEventType.INVITATION_DECLINED,
        details: JSON.stringify({
          action: 'DECLINE_INVITATION',
          reason: reason ? reason.slice(0, 250) : 'Declined by recipient',
        }),
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent,
      });
    });

    logger.info('Family sharing invitation declined', {
      invitationId: invitation.id,
      recipientUserId: recipientUser.id,
      patientId: invitation.patientId,
    });

    return {
      success: true,
      message: 'Invitation declined successfully. No access has been granted.',
    };
  }

  /**
   * POST /api/v1/sharing/grants/:id/revoke
   * Revokes an active grant, updates state atomically, triggers socket abort on
   * in-progress downloads, and logs chained audit event.
   */
  async revokeGrant(
    patientId: string,
    grantId: string,
    reason?: string,
    meta?: RequestMeta
  ): Promise<{ success: boolean; grantId: string; abortedTransfersCount: number }> {
    const grant = await this.db.familySharingGrant.findFirst({
      where: { id: grantId, patientId },
    });

    if (!grant) {
      throw new AppError('Sharing grant not found', 404, 'GRANT_NOT_FOUND');
    }

    if (grant.status === SharingGrantStatus.REVOKED) {
      return { success: true, grantId, abortedTransfersCount: 0 };
    }

    const now = new Date();

    await this.db.$transaction(async (tx) => {
      await tx.familySharingGrant.update({
        where: { id: grantId },
        data: {
          status: SharingGrantStatus.REVOKED,
          revokedAt: now,
          revokedReason: reason?.trim() || 'Revoked by patient',
        },
      });

      await logSharingAuditEvent(tx, {
        patientId,
        actorUserId: patientId,
        action: SharingAuditEventType.GRANT_REVOKED,
        grantId,
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent,
        details: JSON.stringify({
          reason: reason?.trim() || 'Revoked by patient',
        }),
      });
    });

    // Terminate any active in-flight transfer sockets immediately
    const abortedTransfersCount = abortActiveTransfersForGrant(grantId);

    logger.info('Family sharing grant revoked by patient', {
      grantId,
      patientId,
      abortedTransfersCount,
    });

    return {
      success: true,
      grantId,
      abortedTransfersCount,
    };
  }

  /**
   * GET /api/v1/sharing/grants
   * Retrieves grants managed by the authenticated patient with hydrated recipient identity,
   * safe shared document summaries, server-authoritative expiration consistency,
   * per-grant available management actions, multi-grant recipient grouping, and bounded pagination.
   */
  async getPatientGrants(
    patientId: string,
    query?: Partial<ListPatientGrantsQueryInput>
  ): Promise<PatientGrantsResponseDTO> {
    const grants = await this.db.familySharingGrant.findMany({
      where: { patientId },
      include: {
        recipientUser: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        documents: {
          include: {
            document: {
              select: {
                id: true,
                ownerId: true,
                title: true,
                originalFileName: true,
                category: true,
                mimeType: true,
                fileSize: true,
                status: true,
                documentDate: true,
                createdAt: true,
                deletedAt: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const now = new Date();

    // 1. Materialize expired ACTIVE grants in PostgreSQL so expiration does not depend on recipient endpoints
    const expiredGrantIds = grants
      .filter(
        (g) =>
          g.status === SharingGrantStatus.ACTIVE &&
          g.revokedAt === null &&
          g.expiresAt.getTime() <= now.getTime()
      )
      .map((g) => g.id);

    if (expiredGrantIds.length > 0) {
      await this.db.familySharingGrant
        .updateMany({
          where: {
            id: { in: expiredGrantIds },
            patientId,
            status: SharingGrantStatus.ACTIVE,
          },
          data: {
            status: SharingGrantStatus.EXPIRED,
          },
        })
        .catch(() => {});
    }

    // 2. Map each independent grant with persisted vs effective status and safe document metadata
    const allMappedGrants: GrantDTO[] = grants.map((g) => {
      const validDocuments: GrantSharedDocumentDTO[] = g.documents
        .map((d) => d.document)
        .filter(
          (doc) =>
            doc.ownerId === patientId &&
            doc.deletedAt === null &&
            doc.status === DocumentStatus.ACTIVE
        )
        .map((doc) => ({
          id: doc.id,
          title: doc.title,
          originalFileName: doc.originalFileName,
          category: doc.category,
          mimeType: doc.mimeType,
          fileSize: doc.fileSize,
          documentDate: doc.documentDate ? doc.documentDate.toISOString() : null,
          createdAt: doc.createdAt.toISOString(),
        }));

      const isTimeExpired = g.expiresAt.getTime() <= now.getTime();
      const isRevoked = g.status === SharingGrantStatus.REVOKED || g.revokedAt !== null;

      // Persisted lifecycle state in PostgreSQL (after materializing time-expired ACTIVE grants)
      const persistedStatus: SharingGrantStatus = isRevoked
        ? SharingGrantStatus.REVOKED
        : isTimeExpired || g.status === SharingGrantStatus.EXPIRED
          ? SharingGrantStatus.EXPIRED
          : SharingGrantStatus.ACTIVE;

      // Effective server-authoritative access status (never ACTIVE if expired, revoked, or 0 valid docs remain)
      const effectiveStatus: SharingGrantStatus = isRevoked
        ? SharingGrantStatus.REVOKED
        : isTimeExpired ||
            g.status === SharingGrantStatus.EXPIRED ||
            validDocuments.length === 0
          ? SharingGrantStatus.EXPIRED
          : SharingGrantStatus.ACTIVE;

      const isCurrentlyActive = effectiveStatus === SharingGrantStatus.ACTIVE;

      const availableActions: PatientGrantAvailableAction[] = isCurrentlyActive
        ? ['VIEW_ACCESS', 'UPDATE_PERMISSION', 'UPDATE_EXPIRATION', 'REVOKE_GRANT']
        : ['VIEW_ACCESS'];

      return {
        id: g.id,
        patientId: g.patientId,
        recipientUserId: g.recipientUserId,
        recipientName: g.recipientUser.fullName,
        recipientEmail: g.recipientUser.email,
        invitationId: g.invitationId,
        status: effectiveStatus,
        persistedStatus,
        effectiveStatus,
        isCurrentlyActive,
        permissionLevel: g.permissionLevel,
        relationship: g.relationship,
        expiresAt: g.expiresAt.toISOString(),
        revokedAt: g.revokedAt ? g.revokedAt.toISOString() : null,
        revokedReason: g.revokedReason,
        createdAt: g.createdAt.toISOString(),
        updatedAt: g.updatedAt.toISOString(),
        documentCount: validDocuments.length,
        documentIds: validDocuments.map((d) => d.id),
        documents: validDocuments,
        availableActions,
        actions: {
          targetGrantId: g.id,
          canRevoke: isCurrentlyActive,
          canUpdatePermission: isCurrentlyActive,
          canUpdateExpiration: isCurrentlyActive,
        },
      };
    });

    // 3. Compute overall summary across all patient grants
    const activeRecipientIds = new Set(
      allMappedGrants
        .filter((g) => g.effectiveStatus === SharingGrantStatus.ACTIVE)
        .map((g) => g.recipientUserId)
    );

    const summary = {
      totalGrants: allMappedGrants.length,
      activeGrantsCount: allMappedGrants.filter(
        (g) => g.effectiveStatus === SharingGrantStatus.ACTIVE
      ).length,
      expiredGrantsCount: allMappedGrants.filter(
        (g) => g.effectiveStatus === SharingGrantStatus.EXPIRED
      ).length,
      revokedGrantsCount: allMappedGrants.filter(
        (g) => g.effectiveStatus === SharingGrantStatus.REVOKED
      ).length,
      activeRecipientsCount: activeRecipientIds.size,
    };

    // 4. Filter grants by optional query parameters
    let filtered = [...allMappedGrants];
    if (query?.status && query.status !== 'ALL') {
      filtered = filtered.filter((g) => g.effectiveStatus === query.status);
    }

    if (query?.recipientUserId) {
      filtered = filtered.filter((g) => g.recipientUserId === query.recipientUserId);
    }

    if (query?.search && query.search.trim().length > 0) {
      const q = query.search.trim().toLowerCase();
      filtered = filtered.filter(
        (g) =>
          (g.recipientName && g.recipientName.toLowerCase().includes(q)) ||
          (g.recipientEmail && g.recipientEmail.toLowerCase().includes(q)) ||
          (g.relationship && g.relationship.toLowerCase().includes(q)) ||
          (g.documents && g.documents.some((d) => d.title.toLowerCase().includes(q)))
      );
    }

    // 5. Group independent grants by recipient without flattening permissions
    const recipientGroupMap = new Map<string, PatientRecipientSharingGroupDTO>();
    for (const grant of filtered) {
      if (!recipientGroupMap.has(grant.recipientUserId)) {
        recipientGroupMap.set(grant.recipientUserId, {
          recipientUserId: grant.recipientUserId,
          recipientName: grant.recipientName || 'Unknown Recipient',
          recipientEmail: grant.recipientEmail || '',
          relationship: grant.relationship,
          activeGrantsCount: 0,
          totalGrantsCount: 0,
          grants: [],
        });
      }
      const group = recipientGroupMap.get(grant.recipientUserId)!;
      group.grants.push(grant);
      group.totalGrantsCount += 1;
      if (grant.effectiveStatus === SharingGrantStatus.ACTIVE) {
        group.activeGrantsCount += 1;
      }
      if (!group.relationship && grant.relationship) {
        group.relationship = grant.relationship;
      }
    }

    const recipients = Array.from(recipientGroupMap.values());

    // 6. Bounded pagination on grants list
    const page = Math.max(1, query?.page || 1);
    const limit = Math.min(50, Math.max(1, query?.limit || 20));
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    const paginatedGrants = filtered.slice(offset, offset + limit);

    return {
      success: true,
      grants: paginatedGrants,
      recipients,
      summary,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * PATCH /api/v1/sharing/grants/:id
   * Updates an active sharing grant's permissionLevel (VIEW_ONLY <-> VIEW_AND_DOWNLOAD)
   * and/or access expiration timestamp.
   * - Requires exact patient ownership and active grant status (never reactivates expired/revoked grants).
   * - Requires explicit patient confirmation (confirmExpansion: true) when expanding access
   *   (upgrading VIEW_ONLY -> VIEW_AND_DOWNLOAD or extending expiresAt).
   * - Immediately aborts active transfer sockets on permission downgrade (VIEW_AND_DOWNLOAD -> VIEW_ONLY).
   * - Appends a chained SHA-256 PERMISSIONS_UPDATED audit event.
   */
  async updateGrant(
    patientId: string,
    grantId: string,
    input: UpdateGrantInput,
    meta?: RequestMeta
  ): Promise<{
    success: boolean;
    message: string;
    grant: GrantDTO;
    abortedTransfersCount: number;
  }> {
    const grant = await this.db.familySharingGrant.findFirst({
      where: { id: grantId, patientId },
      include: {
        recipientUser: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        documents: {
          include: {
            document: {
              select: {
                id: true,
                ownerId: true,
                title: true,
                originalFileName: true,
                category: true,
                mimeType: true,
                fileSize: true,
                status: true,
                documentDate: true,
                createdAt: true,
                deletedAt: true,
              },
            },
          },
        },
      },
    });

    if (!grant) {
      throw new AppError('Sharing grant not found', 404, 'GRANT_NOT_FOUND');
    }

    const now = new Date();

    // 1. Reject revoked or expired grants (never silently reactivate)
    if (grant.status === SharingGrantStatus.REVOKED || grant.revokedAt !== null) {
      throw new AppError(
        'Cannot modify or reactivate a revoked sharing grant. Create a new invitation instead.',
        400,
        'SHARING_GRANT_NOT_ACTIVE'
      );
    }

    if (
      grant.status === SharingGrantStatus.EXPIRED ||
      grant.expiresAt.getTime() <= now.getTime()
    ) {
      if (grant.status === SharingGrantStatus.ACTIVE) {
        await this.db.familySharingGrant
          .update({
            where: { id: grant.id },
            data: { status: SharingGrantStatus.EXPIRED },
          })
          .catch(() => {});
      }
      throw new AppError(
        'Cannot modify or reactivate an expired sharing grant. Create a new invitation instead.',
        400,
        'SHARING_GRANT_NOT_ACTIVE'
      );
    }

    // 2. Validate expiration input
    if (input.expiresAt !== undefined && input.extendDays !== undefined) {
      throw new AppError(
        'Provide either expiresAt or extendDays, not both.',
        400,
        'SHARING_INVALID_EXPIRATION'
      );
    }

    let targetExpiresAt = grant.expiresAt;
    if (input.expiresAt !== undefined) {
      targetExpiresAt = new Date(input.expiresAt);
    } else if (input.extendDays !== undefined) {
      targetExpiresAt = new Date(
        grant.expiresAt.getTime() + input.extendDays * 24 * 60 * 60 * 1000
      );
    }

    if (isNaN(targetExpiresAt.getTime()) || targetExpiresAt.getTime() <= now.getTime()) {
      throw new AppError(
        'Updated grant expiration must be in the future. Use grant revocation to terminate access immediately.',
        400,
        'SHARING_INVALID_EXPIRATION'
      );
    }

    const maxAllowedExpiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
    if (targetExpiresAt.getTime() > maxAllowedExpiresAt.getTime()) {
      throw new AppError(
        'Grant expiration cannot exceed 365 days from the current server time.',
        400,
        'SHARING_INVALID_EXPIRATION'
      );
    }

    const targetPermissionLevel = input.permissionLevel ?? grant.permissionLevel;

    // 3. Enforce explicit patient confirmation for access expansion
    const isPermissionUpgrade =
      grant.permissionLevel === SharingPermissionLevel.VIEW_ONLY &&
      targetPermissionLevel === SharingPermissionLevel.VIEW_AND_DOWNLOAD;
    const isExpirationExtension = targetExpiresAt.getTime() > grant.expiresAt.getTime();

    if ((isPermissionUpgrade || isExpirationExtension) && input.confirmExpansion !== true) {
      throw new AppError(
        'Expanding grant permissions to VIEW_AND_DOWNLOAD or extending access expiration requires explicit patient confirmation (confirmExpansion: true).',
        400,
        'SHARING_EXPANSION_CONFIRMATION_REQUIRED'
      );
    }

    const isPermissionDowngrade =
      grant.permissionLevel === SharingPermissionLevel.VIEW_AND_DOWNLOAD &&
      targetPermissionLevel === SharingPermissionLevel.VIEW_ONLY;

    // 4. Transactional update + chained SHA-256 audit log
    const updatedGrant = await this.db.$transaction(async (tx) => {
      const updateResult = await tx.familySharingGrant.updateMany({
        where: {
          id: grant.id,
          patientId,
          status: SharingGrantStatus.ACTIVE,
          revokedAt: null,
        },
        data: {
          permissionLevel: targetPermissionLevel,
          expiresAt: targetExpiresAt,
        },
      });

      if (updateResult.count === 0) {
        throw new AppError(
          'Sharing grant is no longer active and cannot be modified.',
          409,
          'SHARING_GRANT_NOT_ACTIVE'
        );
      }

      const refreshed = await tx.familySharingGrant.findUniqueOrThrow({
        where: { id: grant.id },
      });

      const eventSubtype = isPermissionDowngrade
        ? 'PERMISSION_DOWNGRADED'
        : isPermissionUpgrade
          ? 'PERMISSION_UPGRADED'
          : 'EXPIRATION_UPDATED';

      await logSharingAuditEvent(tx, {
        patientId,
        actorUserId: patientId,
        action: SharingAuditEventType.PERMISSIONS_UPDATED,
        grantId: grant.id,
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent,
        details: JSON.stringify({
          eventSubtype,
          previousPermissionLevel: grant.permissionLevel,
          newPermissionLevel: targetPermissionLevel,
          previousExpiresAt: grant.expiresAt.toISOString(),
          newExpiresAt: targetExpiresAt.toISOString(),
          confirmExpansion: Boolean(input.confirmExpansion),
          reason: input.reason?.trim() || null,
        }),
      });

      return refreshed;
    });

    // 5. On permission downgrade, immediately abort any active download transfers for this grant
    let abortedTransfersCount = 0;
    if (isPermissionDowngrade) {
      abortedTransfersCount = abortActiveTransfersForGrant(grant.id);
    }

    logger.info('Family sharing grant updated by patient', {
      grantId: grant.id,
      patientId,
      previousPermissionLevel: grant.permissionLevel,
      newPermissionLevel: targetPermissionLevel,
      abortedTransfersCount,
    });

    const validDocuments: GrantSharedDocumentDTO[] = grant.documents
      .map((d) => d.document)
      .filter(
        (doc) =>
          doc.ownerId === patientId &&
          doc.deletedAt === null &&
          doc.status === DocumentStatus.ACTIVE
      )
      .map((doc) => ({
        id: doc.id,
        title: doc.title,
        originalFileName: doc.originalFileName,
        category: doc.category,
        mimeType: doc.mimeType,
        fileSize: doc.fileSize,
        documentDate: doc.documentDate ? doc.documentDate.toISOString() : null,
        createdAt: doc.createdAt.toISOString(),
      }));

    const dto: GrantDTO = {
      id: updatedGrant.id,
      patientId: updatedGrant.patientId,
      recipientUserId: updatedGrant.recipientUserId,
      recipientName: grant.recipientUser.fullName,
      recipientEmail: grant.recipientUser.email,
      invitationId: updatedGrant.invitationId,
      status: SharingGrantStatus.ACTIVE,
      persistedStatus: SharingGrantStatus.ACTIVE,
      effectiveStatus: SharingGrantStatus.ACTIVE,
      isCurrentlyActive: true,
      permissionLevel: updatedGrant.permissionLevel,
      relationship: updatedGrant.relationship,
      expiresAt: updatedGrant.expiresAt.toISOString(),
      revokedAt: null,
      revokedReason: null,
      createdAt: updatedGrant.createdAt.toISOString(),
      updatedAt: updatedGrant.updatedAt.toISOString(),
      documentCount: validDocuments.length,
      documentIds: validDocuments.map((d) => d.id),
      documents: validDocuments,
      availableActions: [
        'VIEW_ACCESS',
        'UPDATE_PERMISSION',
        'UPDATE_EXPIRATION',
        'REVOKE_GRANT',
      ],
      actions: {
        targetGrantId: updatedGrant.id,
        canRevoke: true,
        canUpdatePermission: true,
        canUpdateExpiration: true,
      },
    };

    return {
      success: true,
      message: 'Sharing grant updated successfully.',
      grant: dto,
      abortedTransfersCount,
    };
  }

  /**
   * GET /api/v1/sharing/history
   * Retrieves the authenticated patient's sharing audit history with strict ownership
   * filtering, server-side sorting, bounded pagination, safe actor/document hydration,
   * and SHA-256 hash-chain continuity verification.
   */
  async getPatientSharingHistory(
    patientId: string,
    query?: Partial<ListSharingHistoryQueryInput>
  ): Promise<PatientSharingHistoryResponseDTO> {
    // 1. Fetch all patient audit logs in sequence order to verify chain continuity
    const allPatientLogs = await this.db.familySharingAuditLog.findMany({
      where: { patientId },
      orderBy: { sequenceNumber: 'asc' },
    });

    let chainVerified = true;
    for (let i = 0; i < allPatientLogs.length; i++) {
      const current = allPatientLogs[i];
      const expectedPrev = i === 0 ? '0'.repeat(64) : allPatientLogs[i - 1].recordHash;
      if (current.sequenceNumber !== i + 1 || current.previousHash !== expectedPrev) {
        chainVerified = false;
        break;
      }
      const recomputed = computeAuditRecordHash({
        sequenceNumber: current.sequenceNumber,
        previousHash: current.previousHash,
        patientId: current.patientId,
        actorUserId: current.actorUserId,
        action: current.action,
        timestamp: current.timestamp,
        details: current.details,
      });
      if (recomputed !== current.recordHash) {
        chainVerified = false;
        break;
      }
    }

    // 2. Apply query filters (strictly within patientId logs)
    let filtered = [...allPatientLogs];
    if (query?.action && query.action !== 'ALL') {
      filtered = filtered.filter((l) => l.action === query.action);
    }
    if (query?.grantId) {
      filtered = filtered.filter((l) => l.grantId === query.grantId);
    }
    if (query?.invitationId) {
      filtered = filtered.filter((l) => l.invitationId === query.invitationId);
    }

    const sortOrder = query?.sortOrder === 'asc' ? 'asc' : 'desc';
    filtered.sort((a, b) =>
      sortOrder === 'asc'
        ? a.sequenceNumber - b.sequenceNumber
        : b.sequenceNumber - a.sequenceNumber
    );

    // 3. Bounded pagination
    const page = Math.max(1, query?.page || 1);
    const limit = Math.min(50, Math.max(1, query?.limit || 20));
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    const pageLogs = filtered.slice(offset, offset + limit);

    // 4. Batch-hydrate actor display names, document titles, and grant/invitation context without N+1 queries
    const actorIds = Array.from(new Set(pageLogs.map((l) => l.actorUserId)));
    const docIds = Array.from(
      new Set(pageLogs.map((l) => l.documentId).filter((id): id is string => !!id))
    );
    const grantIds = Array.from(
      new Set(pageLogs.map((l) => l.grantId).filter((id): id is string => !!id))
    );
    const invitationIds = Array.from(
      new Set(pageLogs.map((l) => l.invitationId).filter((id): id is string => !!id))
    );

    const [actors, docs, grants, invitations] = await Promise.all([
      actorIds.length > 0
        ? this.db.user.findMany({
            where: { id: { in: actorIds } },
            select: { id: true, fullName: true },
          })
        : Promise.resolve([]),
      docIds.length > 0
        ? this.db.medicalDocument.findMany({
            where: { id: { in: docIds }, ownerId: patientId },
            select: { id: true, title: true, category: true },
          })
        : Promise.resolve([]),
      grantIds.length > 0
        ? this.db.familySharingGrant.findMany({
            where: { id: { in: grantIds }, patientId },
            include: {
              recipientUser: { select: { fullName: true, email: true } },
            },
          })
        : Promise.resolve([]),
      invitationIds.length > 0
        ? this.db.familySharingInvitation.findMany({
            where: { id: { in: invitationIds }, patientId },
            select: { id: true, recipientEmail: true, relationship: true },
          })
        : Promise.resolve([]),
    ]);

    const actorMap = new Map(actors.map((a) => [a.id, a.fullName]));
    const docMap = new Map(docs.map((d) => [d.id, d]));
    const grantMap = new Map(grants.map((g) => [g.id, g]));
    const invMap = new Map(invitations.map((inv) => [inv.id, inv]));

    const SAFE_METADATA_KEYS = new Set([
      'recipientEmail',
      'permissionLevel',
      'previousPermissionLevel',
      'newPermissionLevel',
      'grantDurationDays',
      'documentCount',
      'expiresAt',
      'previousExpiresAt',
      'newExpiresAt',
      'tokenExpiresAt',
      'reason',
      'action',
      'eventSubtype',
      'previousTokenInvalidated',
      'returnedCount',
      'totalAccessible',
      'fileSize',
    ]);

    // 5. Format events into safe DTOs (never expose raw tokens, hashes, keys, or storage paths)
    const events: SharingHistoryEventDTO[] = pageLogs.map((log) => {
      const isPatientActor = log.actorUserId === patientId;
      const actorDisplayName = actorMap.get(log.actorUserId) || (isPatientActor ? 'Patient' : 'Family Member');
      const doc = log.documentId ? docMap.get(log.documentId) || null : null;
      const grant = log.grantId ? grantMap.get(log.grantId) || null : null;
      const inv = log.invitationId ? invMap.get(log.invitationId) || null : null;

      const safeMetadata: Record<string, string | number | boolean | null> = {};
      let eventSubtype: string | null = null;

      if (log.details) {
        try {
          const parsed = JSON.parse(log.details);
          if (parsed && typeof parsed === 'object') {
            for (const [k, v] of Object.entries(parsed)) {
              if (
                SAFE_METADATA_KEYS.has(k) &&
                (typeof v === 'string' ||
                  typeof v === 'number' ||
                  typeof v === 'boolean' ||
                  v === null)
              ) {
                safeMetadata[k] = v;
              }
            }
            if (typeof parsed.eventSubtype === 'string') {
              eventSubtype = parsed.eventSubtype;
            } else if (typeof parsed.action === 'string') {
              eventSubtype = parsed.action;
            }
          }
        } catch {
          // Ignore non-JSON details
        }
      }

      const recipientLabel =
        grant?.recipientUser.fullName ||
        inv?.recipientEmail ||
        (typeof safeMetadata.recipientEmail === 'string' ? safeMetadata.recipientEmail : 'family member');

      let description = '';
      switch (log.action) {
        case SharingAuditEventType.INVITATION_CREATED:
          if (eventSubtype === 'INVITATION_RESENT') {
            description = `Sharing invitation resent to ${recipientLabel} (previous token invalidated).`;
          } else {
            description = `Sharing invitation created for ${recipientLabel}.`;
          }
          break;
        case SharingAuditEventType.INVITATION_CANCELLED:
          description = `Pending sharing invitation for ${recipientLabel} cancelled by patient.`;
          break;
        case SharingAuditEventType.INVITATION_EXPIRED:
          description = `Sharing invitation for ${recipientLabel} expired.`;
          break;
        case SharingAuditEventType.INVITATION_ACCEPTED:
          description = `Sharing invitation accepted by ${actorDisplayName}.`;
          break;
        case SharingAuditEventType.INVITATION_DECLINED:
          description = `Sharing invitation declined by ${actorDisplayName}.`;
          break;
        case SharingAuditEventType.GRANT_ACTIVATED:
          description = `Access grant activated for ${recipientLabel}.`;
          break;
        case SharingAuditEventType.PERMISSIONS_UPDATED:
          if (eventSubtype === 'PERMISSION_DOWNGRADED') {
            description = `Grant permission downgraded to View Only for ${recipientLabel}.`;
          } else if (eventSubtype === 'PERMISSION_UPGRADED') {
            description = `Grant permission upgraded to View & Download for ${recipientLabel}.`;
          } else {
            description = `Grant access permissions or expiration updated for ${recipientLabel}.`;
          }
          break;
        case SharingAuditEventType.GRANT_REVOKED:
          description = `Access grant for ${recipientLabel} revoked by patient.`;
          break;
        case SharingAuditEventType.DOCUMENT_ACCESSED:
          if (eventSubtype === 'DOCUMENT_DOWNLOADED') {
            description = doc
              ? `Shared document "${doc.title}" downloaded by ${actorDisplayName}.`
              : `Shared document downloaded by ${actorDisplayName}.`;
          } else if (eventSubtype === 'METADATA_ACCESSED') {
            description = doc
              ? `Shared document "${doc.title}" details viewed by ${actorDisplayName}.`
              : `Shared document details viewed by ${actorDisplayName}.`;
          } else {
            description = `Shared documents workspace viewed by ${actorDisplayName}.`;
          }
          break;
        default:
          description = `Sharing event (${log.action}) recorded.`;
      }

      return {
        id: log.id,
        sequenceNumber: log.sequenceNumber,
        action: log.action,
        eventSubtype,
        description,
        timestamp: log.timestamp.toISOString(),
        actor: {
          id: log.actorUserId,
          displayName: actorDisplayName,
          role: isPatientActor ? 'PATIENT' : 'RECIPIENT',
        },
        grantId: log.grantId,
        invitationId: log.invitationId,
        document: doc
          ? {
              id: doc.id,
              title: doc.title,
              category: doc.category,
            }
          : null,
        metadata: safeMetadata,
      };
    });

    return {
      success: true,
      events,
      chainIntegrity: {
        verified: chainVerified,
        totalPatientEvents: allPatientLogs.length,
        verificationNote:
          'Hash chain continuity verified within PostgreSQL; an external protected checkpoint is required for independent tamper-proof assurance.',
      },
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * GET /api/v1/sharing/shared-with-me
   * Retrieves documents and grants shared with the authenticated recipient.
   */
  async getSharedWithMe(recipientUserId: string): Promise<GrantDTO[]> {
    const grants = await this.db.familySharingGrant.findMany({
      where: {
        recipientUserId,
        status: SharingGrantStatus.ACTIVE,
        expiresAt: { gt: new Date() },
      },
      include: {
        patient: { select: { fullName: true } },
        documents: { select: { documentId: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return grants.map((g) => ({
      id: g.id,
      patientId: g.patientId,
      patientName: g.patient.fullName,
      recipientUserId: g.recipientUserId,
      invitationId: g.invitationId,
      status: g.status,
      permissionLevel: g.permissionLevel,
      relationship: g.relationship,
      expiresAt: g.expiresAt.toISOString(),
      revokedAt: g.revokedAt ? g.revokedAt.toISOString() : null,
      revokedReason: g.revokedReason,
      createdAt: g.createdAt.toISOString(),
      documentCount: g.documents.length,
      documentIds: g.documents.map((d) => d.documentId),
    }));
  }

  /**
   * GET /api/v1/sharing/documents
   * Returns patient's active non-deleted documents for the Step 1 selector table.
   * Emits metadata only — zero clinical values or decrypted PHI.
   */
  async getSharableDocuments(
    patientId: string,
    query?: { search?: string; category?: DocumentCategory }
  ): Promise<SharableDocumentDTO[]> {
    const whereClause: Prisma.MedicalDocumentWhereInput = {
      ownerId: patientId,
      deletedAt: null,
      status: DocumentStatus.ACTIVE,
    };

    if (query?.category) {
      whereClause.category = query.category;
    }

    if (query?.search && query.search.trim().length > 0) {
      whereClause.title = {
        contains: query.search.trim(),
        mode: 'insensitive',
      };
    }

    const documents = await this.db.medicalDocument.findMany({
      where: whereClause,
      select: {
        id: true,
        title: true,
        originalFileName: true,
        category: true,
        mimeType: true,
        fileSize: true,
        documentDate: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return documents.map((doc) => ({
      id: doc.id,
      title: doc.title,
      originalFileName: doc.originalFileName,
      category: doc.category,
      mimeType: doc.mimeType,
      fileSize: doc.fileSize,
      documentDate: doc.documentDate ? doc.documentDate.toISOString() : null,
      createdAt: doc.createdAt.toISOString(),
    }));
  }

  /**
   * Reusable 6-Point Authorization Gateway Check with Multi-Grant Resolution
   * 1. Recipient session matches grant recipient
   * 2. Document ID belongs to grant documents
   * 3. Requested action permitted by permissionLevel (VIEW_ONLY blocks raw download)
   * 4. Grant expiration has not lapsed
   * 5. Grant is not revoked
   * 6. Document owner still authorizes it and document is active (not deleted or quarantined)
   *
   * Multi-Grant Conflict Resolution:
   * - Evaluates all grants associating this recipient and document.
   * - Active Supremacy: Active non-revoked grants prevail over expired/revoked grants.
   * - Privilege Maximization: When downloading, selects active VIEW_AND_DOWNLOAD grant with furthest expiration.
   * - Attributing Grant: Identifies and returns the exact authorizing grant.
   */
  async verifyFamilyDocumentAccess(params: {
    recipientUserId: string;
    documentId: string;
    requiredLevel: SharingPermissionLevel;
  }): Promise<AuthorizationResult> {
    const { recipientUserId, documentId, requiredLevel } = params;

    // 1. Fetch ALL document-grant linkages for this recipient and document
    const grantDocs = await this.db.familySharingDocumentGrant.findMany({
      where: {
        documentId,
        grant: {
          recipientUserId,
        },
      },
      include: {
        grant: {
          include: {
            patient: {
              select: {
                id: true,
                emailVerifiedAt: true,
              },
            },
          },
        },
        document: {
          include: {
            storageMetadata: true,
          },
        },
      },
    });

    if (!grantDocs || grantDocs.length === 0) {
      // Check if recipient has any grants at all
      const anyGrantForUser = await this.db.familySharingGrant.findFirst({
        where: { recipientUserId },
      });

      if (!anyGrantForUser) {
        throw new AppError(
          "This document is no longer available in the patient's Health Vault.",
          404,
          'SHARING_DOCUMENT_UNAVAILABLE'
        );
      }

      throw new AppError(
        'This document is not shared with you or does not exist.',
        403,
        'SHARING_UNAUTHORIZED_DOCUMENT'
      );
    }

    // All links point to the same medical document record
    const document = grantDocs[0].document;
    const isOwnerDeactivated = grantDocs.every((gd) => gd.grant.patient?.emailVerifiedAt === null);

    // Check 6: Owner & Document active state check
    if (
      document.deletedAt !== null ||
      document.status !== DocumentStatus.ACTIVE ||
      isOwnerDeactivated
    ) {
      throw new AppError(
        "This document is no longer available in the patient's Health Vault.",
        404,
        'SHARING_DOCUMENT_UNAVAILABLE'
      );
    }

    const now = new Date();
    const grants = grantDocs.map((gd) => gd.grant);

    // Lazily update any active grants whose expiration time has lapsed
    for (const g of grants) {
      if (g.status === SharingGrantStatus.ACTIVE && now >= g.expiresAt) {
        await this.db.familySharingGrant
          .update({
            where: { id: g.id },
            data: { status: SharingGrantStatus.EXPIRED },
          })
          .catch(() => {});
        g.status = SharingGrantStatus.EXPIRED;
      }
    }

    // Filter valid active grants: ACTIVE status, no revocation, not expired, owner matches
    const activeGrants = grants.filter(
      (g) =>
        g.status === SharingGrantStatus.ACTIVE &&
        g.revokedAt === null &&
        now < g.expiresAt &&
        document.ownerId === g.patientId &&
        g.recipientUserId === recipientUserId
    );

    // CASE 1: VIEW_AND_DOWNLOAD requested (e.g. original attachment download)
    if (requiredLevel === SharingPermissionLevel.VIEW_AND_DOWNLOAD) {
      const activeDownloadGrants = activeGrants.filter(
        (g) => g.permissionLevel === SharingPermissionLevel.VIEW_AND_DOWNLOAD
      );

      if (activeDownloadGrants.length > 0) {
        // Multi-grant resolution: pick active download grant with furthest expiration
        activeDownloadGrants.sort((a, b) => b.expiresAt.getTime() - a.expiresAt.getTime());
        return { grant: activeDownloadGrants[0], activeGrants, document };
      }

      // If no active download grant, determine exact failure reason:
      // A. If an active VIEW_ONLY grant exists, deny download with permission error
      if (activeGrants.length > 0) {
        throw new AppError(
          'You do not have permission to download this document (View Only grant).',
          403,
          'SHARING_PERMISSION_DENIED'
        );
      }

      // B. If any grant was revoked by patient, prioritize revocation signal
      const revokedGrants = grants.filter(
        (g) => g.status === SharingGrantStatus.REVOKED || g.revokedAt !== null
      );
      if (revokedGrants.length > 0) {
        throw new AppError(
          'Document access under this sharing grant has been revoked by the patient.',
          403,
          'SHARING_GRANT_REVOKED'
        );
      }

      // C. Expired grant default
      throw new AppError(
        'Document access under this sharing grant has expired.',
        403,
        'SHARING_GRANT_EXPIRED'
      );
    }

    // CASE 2: VIEW_ONLY requested (e.g. metadata inspection)
    if (activeGrants.length > 0) {
      // Prioritize VIEW_AND_DOWNLOAD over VIEW_ONLY, then sort by furthest expiration
      activeGrants.sort((a, b) => {
        if (a.permissionLevel !== b.permissionLevel) {
          return a.permissionLevel === SharingPermissionLevel.VIEW_AND_DOWNLOAD ? -1 : 1;
        }
        return b.expiresAt.getTime() - a.expiresAt.getTime();
      });
      return { grant: activeGrants[0], activeGrants, document };
    }

    // No active grants for metadata inspection: determine revoked vs expired
    const revokedGrants = grants.filter(
      (g) => g.status === SharingGrantStatus.REVOKED || g.revokedAt !== null
    );
    if (revokedGrants.length > 0) {
      throw new AppError(
        'Document access under this sharing grant has been revoked by the patient.',
        403,
        'SHARING_GRANT_REVOKED'
      );
    }

    throw new AppError(
      'Document access under this sharing grant has expired.',
      403,
      'SHARING_GRANT_EXPIRED'
    );
  }

  /**
   * GET /api/v1/sharing/shared-documents
   * High-performance, deduplicated workspace document listing for authenticated recipients.
   * Scoped strictly to req.user.id. Computes summary metrics, filter facets, and
   * deterministic multi-grant effective permissions without N+1 queries.
   */
  async getSharedDocumentsForRecipient(
    recipientUserId: string,
    query: ListSharedDocumentsQueryInput,
    meta?: RequestMeta
  ): Promise<SharedDocumentsResponseDTO> {
    const now = new Date();

    // 1. Fetch all grants for this recipient with patient and document details
    const grants = await this.db.familySharingGrant.findMany({
      where: {
        recipientUserId,
      },
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
            email: true,
            emailVerifiedAt: true,
          },
        },
        documents: {
          include: {
            document: {
              select: {
                id: true,
                ownerId: true,
                title: true,
                originalFileName: true,
                category: true,
                mimeType: true,
                fileSize: true,
                status: true,
                notes: true,
                documentDate: true,
                createdAt: true,
                deletedAt: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // 2. Lazily expire any active grants whose expiration timestamp has passed
    for (const g of grants) {
      if (g.status === SharingGrantStatus.ACTIVE && now >= g.expiresAt) {
        await this.db.familySharingGrant
          .update({
            where: { id: g.id },
            data: { status: SharingGrantStatus.EXPIRED },
          })
          .catch(() => {});
        g.status = SharingGrantStatus.EXPIRED;
      }
    }

    // 3. Deduplicate and group all document grants by unique documentId
    type GrantDocType = (typeof grants)[0]['documents'][0]['document'];
    const docMap = new Map<
      string,
      {
        document: GrantDocType;
        grantLinks: Array<{
          grant: (typeof grants)[0];
          patient: (typeof grants)[0]['patient'];
        }>;
      }
    >();

    for (const g of grants) {
      for (const dg of g.documents) {
        const doc = dg.document;
        // Verify document owner matches grant patient
        if (doc.ownerId !== g.patientId) continue;

        if (!docMap.has(doc.id)) {
          docMap.set(doc.id, {
            document: doc,
            grantLinks: [],
          });
        }
        docMap.get(doc.id)!.grantLinks.push({
          grant: g,
          patient: g.patient,
        });
      }
    }

    // 4. Resolve effective permissions, expiration, and status per unique document
    const allResolvedDocs: SharedDocumentItemDTO[] = [];

    for (const [, { document, grantLinks }] of docMap.entries()) {
      const isOwnerDeactivated = grantLinks.every((gl) => gl.patient.emailVerifiedAt === null);
      const isDocDeleted =
        document.deletedAt !== null ||
        document.status !== DocumentStatus.ACTIVE ||
        isOwnerDeactivated;

      const activeGrants = grantLinks
        .map((gl) => gl.grant)
        .filter(
          (g) =>
            g.status === SharingGrantStatus.ACTIVE &&
            g.revokedAt === null &&
            now < g.expiresAt &&
            document.ownerId === g.patientId &&
            g.recipientUserId === recipientUserId
        );

      const expiredGrants = grantLinks
        .map((gl) => gl.grant)
        .filter(
          (g) => g.revokedAt === null && (g.status === SharingGrantStatus.EXPIRED || now >= g.expiresAt)
        );

      const revokedGrants = grantLinks
        .map((gl) => gl.grant)
        .filter((g) => g.status === SharingGrantStatus.REVOKED || g.revokedAt !== null);

      let effectiveStatus: SharingGrantStatus;
      if (isDocDeleted) {
        effectiveStatus = SharingGrantStatus.EXPIRED;
      } else if (activeGrants.length > 0) {
        effectiveStatus = SharingGrantStatus.ACTIVE;
      } else if (expiredGrants.length > 0) {
        effectiveStatus = SharingGrantStatus.EXPIRED;
      } else if (revokedGrants.length > 0) {
        effectiveStatus = SharingGrantStatus.REVOKED;
      } else {
        effectiveStatus = SharingGrantStatus.EXPIRED;
      }

      const activeDownloadGrants = activeGrants.filter(
        (g) => g.permissionLevel === SharingPermissionLevel.VIEW_AND_DOWNLOAD
      );

      let effectivePermission: SharingPermissionLevel;
      let downloadExpiresAt: string | null = null;
      let metadataExpiresAt: string;
      let authorizingGrantId: string;
      let downloadGrantId: string | null = null;
      let canDownload = false;
      let nextPermissionTransition: {
        transitionTo: 'VIEW_ONLY' | 'EXPIRED';
        transitionAt: string;
      } | null = null;

      let primaryPatient = grantLinks[0].patient;
      let primaryRelationship = grantLinks[0].grant.relationship;

      if (activeGrants.length > 0 && !isDocDeleted) {
        // Max metadata expiration among active grants
        const maxMetaGrant = [...activeGrants].sort(
          (a, b) => b.expiresAt.getTime() - a.expiresAt.getTime()
        )[0];
        metadataExpiresAt = maxMetaGrant.expiresAt.toISOString();

        if (activeDownloadGrants.length > 0) {
          effectivePermission = SharingPermissionLevel.VIEW_AND_DOWNLOAD;
          const maxDownloadGrant = [...activeDownloadGrants].sort(
            (a, b) => b.expiresAt.getTime() - a.expiresAt.getTime()
          )[0];
          downloadExpiresAt = maxDownloadGrant.expiresAt.toISOString();
          downloadGrantId = maxDownloadGrant.id;
          authorizingGrantId = maxDownloadGrant.id;
          canDownload = true;

          const dlLink = grantLinks.find((gl) => gl.grant.id === maxDownloadGrant.id);
          if (dlLink) {
            primaryPatient = dlLink.patient;
            primaryRelationship = dlLink.grant.relationship;
          }

          // Transition calculation:
          // If metadata duration outlives download duration, next transition is VIEW_ONLY
          if (maxMetaGrant.expiresAt.getTime() > maxDownloadGrant.expiresAt.getTime()) {
            nextPermissionTransition = {
              transitionTo: 'VIEW_ONLY',
              transitionAt: maxDownloadGrant.expiresAt.toISOString(),
            };
          } else {
            nextPermissionTransition = {
              transitionTo: 'EXPIRED',
              transitionAt: maxMetaGrant.expiresAt.toISOString(),
            };
          }
        } else {
          // View Only only
          effectivePermission = SharingPermissionLevel.VIEW_ONLY;
          authorizingGrantId = maxMetaGrant.id;
          canDownload = false;
          downloadExpiresAt = null;
          downloadGrantId = null;

          const metaLink = grantLinks.find((gl) => gl.grant.id === maxMetaGrant.id);
          if (metaLink) {
            primaryPatient = metaLink.patient;
            primaryRelationship = metaLink.grant.relationship;
          }

          nextPermissionTransition = {
            transitionTo: 'EXPIRED',
            transitionAt: maxMetaGrant.expiresAt.toISOString(),
          };
        }
      } else {
        // Expired or Revoked
        canDownload = false;
        effectivePermission = SharingPermissionLevel.VIEW_ONLY;
        downloadExpiresAt = null;
        downloadGrantId = null;
        nextPermissionTransition = null;

        const latestGrant = [...grantLinks].sort(
          (a, b) => b.grant.createdAt.getTime() - a.grant.createdAt.getTime()
        )[0];
        authorizingGrantId = latestGrant.grant.id;
        metadataExpiresAt = latestGrant.grant.expiresAt.toISOString();
        primaryPatient = latestGrant.patient;
        primaryRelationship = latestGrant.grant.relationship;
      }

      allResolvedDocs.push({
        documentId: document.id,
        title: document.title,
        originalFileName: document.originalFileName,
        mimeType: document.mimeType,
        category: document.category,
        fileSize: document.fileSize,
        documentDate: document.documentDate ? document.documentDate.toISOString() : null,
        createdAt: document.createdAt.toISOString(),
        patientId: primaryPatient.id,
        patientName: primaryPatient.fullName,
        relationship: primaryRelationship,
        effectivePermission,
        effectiveStatus,
        metadataExpiresAt,
        downloadExpiresAt,
        nextPermissionTransition,
        canDownload,
        authorizingGrantId,
        downloadGrantId,
        isUnavailable: isDocDeleted,
        grantsCount: grantLinks.length,
      });
    }

    // 5. Aggregate summary metrics across all accessible active documents
    const activeDocs = allResolvedDocs.filter(
      (d) => d.effectiveStatus === SharingGrantStatus.ACTIVE && !d.isUnavailable
    );

    const totalAccessibleDocuments = activeDocs.length;

    // Unique sharing members
    const memberMap = new Map<string, { patientId: string; patientName: string; documentCount: number }>();
    for (const d of activeDocs) {
      if (!memberMap.has(d.patientId)) {
        memberMap.set(d.patientId, {
          patientId: d.patientId,
          patientName: d.patientName,
          documentCount: 0,
        });
      }
      memberMap.get(d.patientId)!.documentCount++;
    }
    const sharingMembers = Array.from(memberMap.values());
    const totalSharingMembers = sharingMembers.length;

    // Access types count
    let viewOnlyCount = 0;
    let viewAndDownloadCount = 0;
    for (const d of activeDocs) {
      if (d.effectivePermission === SharingPermissionLevel.VIEW_AND_DOWNLOAD) {
        viewAndDownloadCount++;
      } else {
        viewOnlyCount++;
      }
    }

    // Earliest upcoming expiration calculation
    let earliestExpiresAt: string | null = null;
    let earliestExpiryDays: number | null = null;

    if (activeDocs.length > 0) {
      const sortedByExpiry = [...activeDocs].sort(
        (a, b) => new Date(a.metadataExpiresAt).getTime() - new Date(b.metadataExpiresAt).getTime()
      );
      earliestExpiresAt = sortedByExpiry[0].metadataExpiresAt;
      const msRemaining = new Date(earliestExpiresAt).getTime() - now.getTime();
      earliestExpiryDays = Math.max(0, Math.ceil(msRemaining / (1000 * 60 * 60 * 24)));
    }

    // Category facets
    const categoryMap = new Map<DocumentCategory, number>();
    for (const d of activeDocs) {
      categoryMap.set(d.category, (categoryMap.get(d.category) || 0) + 1);
    }
    const categories = Array.from(categoryMap.entries()).map(([category, count]) => ({
      category,
      count,
    }));

    // 6. Apply filters to the document list
    let filtered = [...allResolvedDocs];

    // Status filter
    if (query.status && query.status !== 'ALL') {
      filtered = filtered.filter((d) => d.effectiveStatus === query.status);
    }

    // Category filter
    if (query.category && query.category !== 'ALL') {
      filtered = filtered.filter((d) => d.category === query.category);
    }

    // Sharing member filter
    if (query.sharingMemberId) {
      filtered = filtered.filter((d) => d.patientId === query.sharingMemberId);
    }

    // Permission filter
    if (query.permission) {
      filtered = filtered.filter((d) => d.effectivePermission === query.permission);
    }

    // Search query filter (case-insensitive title or originalFileName)
    if (query.search && query.search.trim().length > 0) {
      const q = query.search.trim().toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.originalFileName.toLowerCase().includes(q)
      );
    }

    // 7. Sort
    filtered.sort((a, b) => {
      let cmp = 0;
      switch (query.sortBy) {
        case 'newest':
          cmp = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          break;
        case 'oldest':
          cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'title':
          cmp = a.title.localeCompare(b.title);
          break;
        case 'expiry':
          cmp = new Date(a.metadataExpiresAt).getTime() - new Date(b.metadataExpiresAt).getTime();
          break;
        default:
          cmp = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return query.sortOrder === 'asc' ? cmp : -cmp;
    });

    // 8. Bounded pagination
    const total = filtered.length;
    const page = query.page || 1;
    const limit = query.limit || 20;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    const paginatedDocs = filtered.slice(offset, offset + limit);

    // 9. Append chained audit log entry: DOCUMENT_ACCESSED
    if (paginatedDocs.length > 0) {
      const patientId = paginatedDocs[0].patientId;
      await logSharingAuditEvent(this.db, {
        patientId,
        actorUserId: recipientUserId,
        action: SharingAuditEventType.DOCUMENT_ACCESSED,
        details: JSON.stringify({
          action: 'SHARED_DOCUMENTS_LIST_ACCESSED',
          page,
          limit,
          returnedCount: paginatedDocs.length,
          totalAccessible: totalAccessibleDocuments,
        }),
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent,
      }).catch((err) => {
        logger.warn('Failed to log audit event for shared documents list', { error: err.message });
      });
    }

    return {
      success: true,
      summary: {
        totalAccessibleDocuments,
        totalSharingMembers,
        accessTypesCount: {
          viewOnly: viewOnlyCount,
          viewAndDownload: viewAndDownloadCount,
        },
        earliestExpiresAt,
        earliestExpiryDays,
      },
      sharingMembers,
      categories,
      documents: paginatedDocs,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }


  /**
   * GET /api/v1/sharing/documents/:id/metadata
   * Retrieves safe metadata for a shared document under the 6-point gateway.
   */
  async getSharedDocumentMetadata(
    recipientUserId: string,
    documentId: string,
    meta?: RequestMeta
  ): Promise<SharedDocumentMetadataDTO> {
    const { grant, activeGrants = [grant], document } = await this.verifyFamilyDocumentAccess({
      recipientUserId,
      documentId,
      requiredLevel: SharingPermissionLevel.VIEW_ONLY,
    });

    const patient = await this.db.user.findUnique({
      where: { id: grant.patientId },
      select: { fullName: true },
    });

    // Multi-grant effective expiration and permission transition calculation
    const maxMetaGrant = [...activeGrants].sort(
      (a, b) => b.expiresAt.getTime() - a.expiresAt.getTime()
    )[0] || grant;
    const metadataExpiresAt = maxMetaGrant.expiresAt.toISOString();

    const activeDownloadGrants = activeGrants.filter(
      (g) => g.permissionLevel === SharingPermissionLevel.VIEW_AND_DOWNLOAD
    );
    const canDownload = activeDownloadGrants.length > 0;
    let downloadExpiresAt: string | null = null;
    let nextPermissionTransition: {
      transitionTo: 'VIEW_ONLY' | 'EXPIRED';
      transitionAt: string;
    } | null = null;

    if (canDownload) {
      const maxDownloadGrant = [...activeDownloadGrants].sort(
        (a, b) => b.expiresAt.getTime() - a.expiresAt.getTime()
      )[0];
      downloadExpiresAt = maxDownloadGrant.expiresAt.toISOString();
      if (maxMetaGrant.expiresAt.getTime() > maxDownloadGrant.expiresAt.getTime()) {
        nextPermissionTransition = {
          transitionTo: 'VIEW_ONLY',
          transitionAt: maxDownloadGrant.expiresAt.toISOString(),
        };
      } else {
        nextPermissionTransition = {
          transitionTo: 'EXPIRED',
          transitionAt: maxMetaGrant.expiresAt.toISOString(),
        };
      }
    } else {
      nextPermissionTransition = {
        transitionTo: 'EXPIRED',
        transitionAt: maxMetaGrant.expiresAt.toISOString(),
      };
    }

    // Chained audit event
    await logSharingAuditEvent(this.db, {
      patientId: grant.patientId,
      actorUserId: recipientUserId,
      action: SharingAuditEventType.DOCUMENT_ACCESSED,
      grantId: grant.id,
      documentId: document.id,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
      details: JSON.stringify({ action: 'METADATA_ACCESSED' }),
    });

    return {
      id: document.id,
      title: document.title,
      originalFileName: document.originalFileName,
      mimeType: document.mimeType,
      category: document.category,
      fileSize: document.fileSize,
      documentDate: document.documentDate ? document.documentDate.toISOString() : null,
      createdAt: document.createdAt.toISOString(),
      permissionLevel: grant.permissionLevel,
      grantExpiresAt: grant.expiresAt.toISOString(),
      patientName: patient?.fullName,
      grantId: grant.id,
      relationship: grant.relationship,
      effectivePermission: grant.permissionLevel,
      effectiveStatus: SharingGrantStatus.ACTIVE,
      canDownload,
      metadataExpiresAt,
      downloadExpiresAt,
      nextPermissionTransition,
      restrictions: {
        viewOnlyBlocksDownload: true,
        viewOnlyDoesNotPreventScreenshots: true,
        revocationCannotRecallDownloadedFiles: true,
        patientCanRevokeAnytime: true,
      },
    };
  }

  /**
   * GET /api/v1/sharing/documents/:id/download
   * Secure attachment-only download with verify-before-release in-memory decryption.
   * Enforces Gate Check 3 (VIEW_ONLY returns 403).
   * Registers socket in activeTransfers for instant revocation abort.
   * Master KEK and DEKs are never exposed to the recipient.
   */
  async downloadSharedDocument(
    recipientUserId: string,
    documentId: string,
    res: Response,
    meta?: RequestMeta
  ): Promise<void> {
    const { grant, document } = await this.verifyFamilyDocumentAccess({
      recipientUserId,
      documentId,
      requiredLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
    });

    const storageMetadata = document.storageMetadata;
    if (!storageMetadata) {
      throw new AppError(
        'Document encrypted storage metadata is missing.',
        500,
        'STORAGE_METADATA_MISSING'
      );
    }

    // Register active transfer before starting decryption/streaming
    const unregisterTransfer = registerActiveTransfer(grant.id, res);

    try {
      // 1. Read ciphertext from storage
      const ciphertext = await this.storage.readEncryptedBlob(storageMetadata.storageKey);
      const masterKek = getMasterKek();

      // 2. In-memory decryption with verify-before-release
      const releaseSemaphore = await vaultCryptoSemaphore.acquire();
      let plaintextBuffer: Buffer;
      try {
        plaintextBuffer = decryptDocumentVerified({
          ciphertextBuffer: ciphertext,
          fileNonceB64: storageMetadata.fileNonce,
          fileAuthTagB64: storageMetadata.fileAuthTag,
          encryptedDekB64: storageMetadata.encryptedDek,
          dekNonceB64: storageMetadata.dekNonce,
          dekAuthTagB64: storageMetadata.dekAuthTag,
          documentId: document.id,
          ownerId: document.ownerId,
          masterKek,
          expectedSha256: storageMetadata.sha256Checksum,
          storageVersion: storageMetadata.storageVersion,
        });
      } finally {
        releaseSemaphore();
      }

      // Check if client disconnected or socket was destroyed during decryption
      if (res.writableEnded || res.destroyed) {
        plaintextBuffer.fill(0);
        return;
      }

      // 3. Set strict security and attachment headers (preserves attachment-only policy)
      res.setHeader('Content-Type', document.mimeType);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${encodeURIComponent(document.originalFileName)}"`
      );
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Content-Length', plaintextBuffer.length);

      // 4. Log audit event
      await logSharingAuditEvent(this.db, {
        patientId: grant.patientId,
        actorUserId: recipientUserId,
        action: SharingAuditEventType.DOCUMENT_ACCESSED,
        grantId: grant.id,
        documentId: document.id,
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent,
        details: JSON.stringify({
          action: 'DOCUMENT_DOWNLOADED',
          fileSize: plaintextBuffer.length,
        }),
      });

      // 5. Stream and scrub plaintext from memory
      res.end(plaintextBuffer, () => {
        plaintextBuffer.fill(0);
      });
    } finally {
      unregisterTransfer();
    }
  }
}

export const familySharingService = new FamilySharingService();

