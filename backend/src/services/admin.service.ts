// backend/src/services/admin.service.ts
// MediVault AI — Zero-PHI Trust & Safety Admin Service (Role.ADMIN)
// Strictly decoupled from MedicalDocument & clinical tables; seals every decision with SHA-256 HMAC.

import crypto from 'crypto';
import {
  prisma,
  PrismaClient,
  CompanionIncidentSeverity,
  CompanionIncidentStatus,
  CompanionVerificationStatus,
  CompanionVisitStatus,
} from '@medivault/database';
import { AppError } from '../utils/appError';

export interface VerifyCompanionInput {
  decision: 'APPROVE' | 'SUSPEND';
  citizenshipVerified?: boolean;
  opcrCleared?: boolean;
  justification: string;
}

export interface ResolveIncidentInput {
  status: 'UNDER_REVIEW' | 'RESOLVED_BAN' | 'RESOLVED_DISMISSED';
  resolutionNote: string;
  reinstateCompanion?: boolean;
}

const SEVERITY_RANK: Record<CompanionIncidentSeverity, number> = {
  [CompanionIncidentSeverity.CRITICAL]: 0,
  [CompanionIncidentSeverity.HIGH]: 1,
  [CompanionIncidentSeverity.MEDIUM]: 2,
};

function computeIntegrityHash(payload: {
  actorAdminId: string;
  action: string;
  targetType: string;
  targetId: string;
  justification: string;
  timestampIso: string;
}): string {
  const secret = process.env.JWT_SECRET || 'medivault-admin-audit-seal-v1';
  return crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');
}

export class AdminService {
  private readonly db: PrismaClient;

  constructor(dbClient: PrismaClient = prisma) {
    this.db = dbClient;
  }

  /**
   * Strictly non-PHI aggregate platform metrics.
   */
  async getPlatformOverview() {
    const [
      pendingCompanions,
      verifiedCompanions,
      suspendedCompanions,
      openIncidents,
      criticalIncidents,
      completedVisits,
      totalUsers,
    ] = await Promise.all([
      this.db.companionProfile.count({
        where: { verificationStatus: CompanionVerificationStatus.PENDING },
      }),
      this.db.companionProfile.count({
        where: { verificationStatus: CompanionVerificationStatus.VERIFIED },
      }),
      this.db.companionProfile.count({
        where: { verificationStatus: CompanionVerificationStatus.SUSPENDED },
      }),
      this.db.companionSafetyIncident.count({
        where: {
          status: { in: [CompanionIncidentStatus.OPEN, CompanionIncidentStatus.UNDER_REVIEW] },
        },
      }),
      this.db.companionSafetyIncident.count({
        where: {
          severity: CompanionIncidentSeverity.CRITICAL,
          status: { in: [CompanionIncidentStatus.OPEN, CompanionIncidentStatus.UNDER_REVIEW] },
        },
      }),
      this.db.companionVisitRequest.count({
        where: { status: CompanionVisitStatus.COMPLETED },
      }),
      this.db.user.count(),
    ]);

    return {
      pendingCompanions,
      verifiedCompanions,
      suspendedCompanions,
      openIncidents,
      criticalIncidents,
      completedVisits,
      totalUsers,
    };
  }

  /**
   * Lists companion profiles for KYC / OPCR verification review.
   */
  async listCompanions(filters?: { status?: string; search?: string }) {
    const whereStatus =
      filters?.status &&
      filters.status !== 'ALL' &&
      Object.values(CompanionVerificationStatus).includes(
        filters.status as CompanionVerificationStatus
      )
        ? { verificationStatus: filters.status as CompanionVerificationStatus }
        : {};

    const rows = await this.db.companionProfile.findMany({
      where: whereStatus,
      orderBy: [{ createdAt: 'desc' }],
    });

    const query = filters?.search?.trim().toLowerCase() || '';

    return rows
      .filter((c) => {
        if (!query) return true;
        return (
          c.nameEn.toLowerCase().includes(query) ||
          c.badgeCode.toLowerCase().includes(query) ||
          c.cityEn.toLowerCase().includes(query) ||
          (c.citizenshipNumber || '').toLowerCase().includes(query) ||
          (c.opcrReference || '').toLowerCase().includes(query)
        );
      })
      .map((c) => ({
        id: c.id,
        badgeCode: c.badgeCode,
        nameEn: c.nameEn,
        nameNe: c.nameNe,
        phoneNumber: c.phoneNumber || '',
        citizenshipNumber: c.citizenshipNumber || '',
        opcrReference: c.opcrReference || '',
        optionalCredentialRef: c.optionalCredentialRef ?? null,
        gender: c.gender,
        initials: c.initials,
        cityEn: c.cityEn,
        cityNe: c.cityNe,
        serviceRadiusKm: c.serviceRadiusKm,
        isOnline: c.isOnline,
        fixedFeeNpr: c.fixedFeeNpr,
        familiarHospitalsEn: c.familiarHospitalsEn,
        languagesEn: c.languagesEn,
        supportSkills: c.supportSkills,
        completedVisits: c.completedVisits,
        verificationStatus: c.verificationStatus,
        nationalIdVerified: c.nationalIdVerified,
        backgroundCheckedAt: c.backgroundCheckedAt ? c.backgroundCheckedAt.toISOString() : null,
        safetyFlagCount: c.safetyFlagCount,
        suspensionReason: c.suspensionReason,
        bioEn: c.bioEn,
        createdAt: c.createdAt.toISOString(),
      }));
  }

  /**
   * Checklist-gated companion verification (APPROVE requires Citizenship + OPCR ticks)
   * or suspension (SUSPEND requires written justification). Writes SHA-256 sealed audit event.
   */
  async verifyOrSuspendCompanion(
    adminId: string,
    companionId: string,
    input: VerifyCompanionInput
  ) {
    const existing = await this.db.companionProfile.findUnique({
      where: { id: companionId },
    });

    if (!existing) {
      throw new AppError('Companion profile not found.', 404);
    }

    const justification = input.justification.trim();
    if (justification.length < 6) {
      throw new AppError('A written audit justification (at least 6 characters) is required.', 400);
    }

    if (input.decision === 'APPROVE') {
      if (!input.citizenshipVerified || !input.opcrCleared) {
        throw new AppError(
          'Both Nepal Citizenship ID and Nepal Police OPCR clearance must be confirmed before approval.',
          400
        );
      }
    }

    const now = new Date();
    const action =
      input.decision === 'APPROVE' ? 'COMPANION_APPROVED' : 'COMPANION_SUSPENDED';

    const integrityHash = computeIntegrityHash({
      actorAdminId: adminId,
      action,
      targetType: 'COMPANION_PROFILE',
      targetId: existing.id,
      justification,
      timestampIso: now.toISOString(),
    });

    const result = await this.db.$transaction(async (tx) => {
      const updated = await tx.companionProfile.update({
        where: { id: existing.id },
        data:
          input.decision === 'APPROVE'
            ? {
                verificationStatus: CompanionVerificationStatus.VERIFIED,
                nationalIdVerified: true,
                backgroundCheckedAt: now,
                verifiedByAdminId: adminId,
                suspensionReason: null,
                verificationTagEn: 'MediVault Citizenship & OPCR Police Cleared',
                verificationTagNe: 'मेडिभल्ट नागरिकता र प्रहरी रिपोर्ट प्रमाणित',
                credentialsEn: [
                  'National Citizenship ID Verified by MediVault',
                  'Nepal Police OPCR Clearance Verified',
                  'Zero Health Vault Access & Zero Cash Handling Policy',
                ],
                credentialsNe: [
                  'मेडिभल्टद्वारा राष्ट्रिय नागरिकता प्रमाणित',
                  'नेपाल प्रहरी OPCR चारित्रिक प्रमाणपत्र रुजु',
                  'मेडिकल रिपोर्ट र नगदमा शून्य पहुँच नीति लागू',
                ],
              }
            : {
                verificationStatus: CompanionVerificationStatus.SUSPENDED,
                isOnline: false,
                suspensionReason: justification,
              },
      });

      const auditEvent = await tx.adminAuditEvent.create({
        data: {
          actorAdminId: adminId,
          action,
          targetType: 'COMPANION_PROFILE',
          targetId: existing.id,
          targetLabel: `${existing.nameEn} (${existing.badgeCode})`,
          justification,
          integrityHash,
          createdAt: now,
        },
      });

      return { updated, auditEvent };
    });

    return {
      companion: {
        id: result.updated.id,
        badgeCode: result.updated.badgeCode,
        nameEn: result.updated.nameEn,
        verificationStatus: result.updated.verificationStatus,
        nationalIdVerified: result.updated.nationalIdVerified,
        suspensionReason: result.updated.suspensionReason,
      },
      auditEvent: {
        id: result.auditEvent.id,
        action: result.auditEvent.action,
        targetLabel: result.auditEvent.targetLabel,
        justification: result.auditEvent.justification,
        integrityHash: result.auditEvent.integrityHash,
        createdAt: result.auditEvent.createdAt.toISOString(),
      },
    };
  }

  /**
   * Lists CompanionSafetyIncident cases sorted CRITICAL -> HIGH -> MEDIUM, strictly Zero-PHI.
   */
  async listSafetyIncidents(filters?: { status?: string }) {
    const whereStatus =
      filters?.status &&
      filters.status !== 'ALL' &&
      Object.values(CompanionIncidentStatus).includes(
        filters.status as CompanionIncidentStatus
      )
        ? { status: filters.status as CompanionIncidentStatus }
        : {};

    const rows = await this.db.companionSafetyIncident.findMany({
      where: whereStatus,
      include: {
        companion: {
          select: { id: true, nameEn: true, badgeCode: true, verificationStatus: true },
        },
        visit: {
          select: {
            id: true,
            hospitalEn: true,
            meetingPoint: true,
            visitDate: true,
            verifiedAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    rows.sort((a, b) => {
      const rankDiff = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
      if (rankDiff !== 0) return rankDiff;
      return b.createdAt.getTime() - a.createdAt.getTime();
    });

    return rows.map((inc) => ({
      id: inc.id,
      referenceId: `MV-INC-${inc.id.slice(0, 8).toUpperCase()}`,
      visitId: inc.visitId,
      companionId: inc.companionId,
      companionName: inc.companion?.nameEn ?? 'Unassigned',
      companionBadgeCode: inc.companion?.badgeCode ?? null,
      companionStatus: inc.companion?.verificationStatus ?? null,
      hospitalEn: inc.visit.hospitalEn,
      meetingPoint: inc.visit.meetingPoint,
      visitDate: inc.visit.visitDate,
      gateVerifiedAt: inc.visit.verifiedAt ? inc.visit.verifiedAt.toISOString() : null,
      category: inc.category,
      severity: inc.severity,
      description: inc.description,
      isSosTrigger: inc.isSosTrigger,
      autoSuspendedCompanion: inc.autoSuspendedCompanion,
      status: inc.status,
      resolvedAt: inc.resolvedAt ? inc.resolvedAt.toISOString() : null,
      createdAt: inc.createdAt.toISOString(),
    }));
  }

  /**
   * Adjudicates a reported safety/theft incident and appends a SHA-256 sealed AdminAuditEvent.
   */
  async resolveSafetyIncident(
    adminId: string,
    incidentId: string,
    input: ResolveIncidentInput
  ) {
    const existing = await this.db.companionSafetyIncident.findUnique({
      where: { id: incidentId },
      include: { companion: true },
    });

    if (!existing) {
      throw new AppError('Safety incident not found.', 404);
    }

    const resolutionNote = input.resolutionNote.trim();
    if (resolutionNote.length < 8) {
      throw new AppError('A written resolution note (at least 8 characters) is required.', 400);
    }

    const now = new Date();
    const statusMap: Record<ResolveIncidentInput['status'], CompanionIncidentStatus> = {
      UNDER_REVIEW: CompanionIncidentStatus.UNDER_REVIEW,
      RESOLVED_BAN: CompanionIncidentStatus.RESOLVED_BAN,
      RESOLVED_DISMISSED: CompanionIncidentStatus.RESOLVED_DISMISSED,
    };
    const nextStatus = statusMap[input.status];
    const action = `INCIDENT_${input.status}`;
    const targetLabel = `MV-INC-${existing.id.slice(0, 8).toUpperCase()} (${existing.companion?.badgeCode || 'Unassigned'})`;

    const integrityHash = computeIntegrityHash({
      actorAdminId: adminId,
      action,
      targetType: 'SAFETY_INCIDENT',
      targetId: existing.id,
      justification: resolutionNote,
      timestampIso: now.toISOString(),
    });

    const result = await this.db.$transaction(async (tx) => {
      const updatedIncident = await tx.companionSafetyIncident.update({
        where: { id: existing.id },
        data: {
          status: nextStatus,
          resolvedByAdminId: adminId,
          resolvedAt: nextStatus === CompanionIncidentStatus.UNDER_REVIEW ? null : now,
        },
      });

      if (existing.companionId) {
        if (nextStatus === CompanionIncidentStatus.RESOLVED_BAN) {
          await tx.companionProfile.update({
            where: { id: existing.companionId },
            data: {
              verificationStatus: CompanionVerificationStatus.SUSPENDED,
              isOnline: false,
              suspensionReason: `Permanent safety suspension (${targetLabel}): ${resolutionNote}`,
            },
          });
        } else if (
          nextStatus === CompanionIncidentStatus.RESOLVED_DISMISSED &&
          input.reinstateCompanion
        ) {
          await tx.companionProfile.update({
            where: { id: existing.companionId },
            data: {
              verificationStatus: CompanionVerificationStatus.VERIFIED,
              suspensionReason: null,
            },
          });
        }
      }

      const auditEvent = await tx.adminAuditEvent.create({
        data: {
          actorAdminId: adminId,
          action,
          targetType: 'SAFETY_INCIDENT',
          targetId: existing.id,
          targetLabel,
          justification: resolutionNote,
          integrityHash,
          createdAt: now,
        },
      });

      return { updatedIncident, auditEvent };
    });

    return {
      incident: {
        id: result.updatedIncident.id,
        status: result.updatedIncident.status,
        resolvedAt: result.updatedIncident.resolvedAt
          ? result.updatedIncident.resolvedAt.toISOString()
          : null,
      },
      auditEvent: {
        id: result.auditEvent.id,
        action: result.auditEvent.action,
        targetLabel: result.auditEvent.targetLabel,
        justification: result.auditEvent.justification,
        integrityHash: result.auditEvent.integrityHash,
        createdAt: result.auditEvent.createdAt.toISOString(),
      },
    };
  }

  /**
   * Lists append-only SHA-256 sealed AdminAuditEvent compliance feed.
   */
  async listAuditEvents(limit = 50) {
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const events = await this.db.adminAuditEvent.findMany({
      orderBy: { createdAt: 'desc' },
      take: safeLimit,
    });

    return events.map((ev) => ({
      id: ev.id,
      actorAdminId: ev.actorAdminId,
      action: ev.action,
      targetType: ev.targetType,
      targetId: ev.targetId,
      targetLabel: ev.targetLabel,
      justification: ev.justification,
      integrityHash: ev.integrityHash,
      createdAt: ev.createdAt.toISOString(),
    }));
  }
}

export const adminService = new AdminService();
