// backend/src/services/companionPortal.service.ts
// MediVault AI — Hospital Companion Portal Service (Role.COMPANION)
// Strict Zero-PHI boundary: never queries MedicalDocument tables and never exposes gateCode to companions.

import crypto from 'crypto';
import {
  prisma,
  PrismaClient,
  Role,
  CompanionVerificationStatus,
  CompanionVisitStage,
  CompanionVisitStatus,
} from '@medivault/database';
import { hashPassword } from '../utils/security';
import { AppError } from '../utils/appError';

export type ClientVisitStage = 'scheduled' | 'met-at-gate' | 'at-opd' | 'completed';

export interface CompanionApplicationInput {
  fullName: string;
  email: string;
  password: string;
  cityEn: string;
  cityNe?: string;
  hospitalAreas: string[];
  familiarHospitalsEn: string[];
  familiarHospitalsNe?: string[];
  languagesEn: string[];
  languagesNe?: string[];
  supportSkills: string[];
  availabilityEn: string;
  availabilityNe?: string;
  bioEn: string;
  bioNe?: string;
  acknowledgedNonMedicalPledge: true;
}

export interface CompanionProfileUpdateInput {
  availabilityEn?: string;
  availabilityNe?: string;
  hospitalAreas?: string[];
  familiarHospitalsEn?: string[];
  familiarHospitalsNe?: string[];
  languagesEn?: string[];
  languagesNe?: string[];
  supportSkills?: string[];
  bioEn?: string;
  bioNe?: string;
}

export interface AdvanceStageInput {
  nextStage: 'at-opd' | 'completed';
  confirmedSafeHandoff?: boolean;
  confirmedNonMedicalBoundary?: boolean;
}

function mapStageToClient(stage: CompanionVisitStage): ClientVisitStage {
  switch (stage) {
    case CompanionVisitStage.MET_AT_GATE:
      return 'met-at-gate';
    case CompanionVisitStage.AT_OPD_LAB:
      return 'at-opd';
    case CompanionVisitStage.RETURNED_SAFELY:
      return 'completed';
    default:
      return 'scheduled';
  }
}

function computeInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'HC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function safeEqualGateCode(expected: string, provided: string): boolean {
  const a = Buffer.from(expected.trim(), 'utf8');
  const b = Buffer.from(provided.trim(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export class CompanionPortalService {
  private readonly db: PrismaClient;

  constructor(dbClient: PrismaClient = prisma) {
    this.db = dbClient;
  }

  /**
   * Public application to join as a verified non-medical Hospital Companion.
   * Creates a User with Role.COMPANION and a CompanionProfile in PENDING verification state.
   */
  async applyAsCompanion(input: CompanionApplicationInput) {
    if (!input.acknowledgedNonMedicalPledge) {
      throw new AppError(
        'You must agree to the non-medical hospital accompaniment boundary before applying.',
        400
      );
    }

    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = await this.db.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      throw new AppError('An account with this email address already exists. Please log in.', 409);
    }

    const passwordHash = await hashPassword(input.password);
    const initials = computeInitials(input.fullName);

    const created = await this.db.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          fullName: input.fullName.trim(),
          email: normalizedEmail,
          passwordHash,
          role: Role.COMPANION,
          emailVerifiedAt: new Date(),
        },
      });

      const profile = await tx.companionProfile.create({
        data: {
          userId: user.id,
          nameEn: input.fullName.trim(),
          nameNe: input.fullName.trim(),
          initials,
          avatarBg: '#E6F2EB',
          avatarText: '#075D30',
          cityEn: input.cityEn.trim(),
          cityNe: (input.cityNe || input.cityEn).trim(),
          hospitalAreas: input.hospitalAreas,
          familiarHospitalsEn: input.familiarHospitalsEn,
          familiarHospitalsNe: input.familiarHospitalsNe?.length
            ? input.familiarHospitalsNe
            : input.familiarHospitalsEn,
          languagesEn: input.languagesEn,
          languagesNe: input.languagesNe?.length ? input.languagesNe : input.languagesEn,
          supportSkills: input.supportSkills,
          completedVisits: 0,
          verificationStatus: CompanionVerificationStatus.PENDING,
          nationalIdVerified: false,
          availabilityEn: input.availabilityEn.trim(),
          availabilityNe: (input.availabilityNe || input.availabilityEn).trim(),
          bioEn: input.bioEn.trim(),
          bioNe: (input.bioNe || input.bioEn).trim(),
          credentialsEn: [
            'Non-Medical Hospital Accompaniment Pledge Signed',
            'Zero Health Vault Access Enforced',
          ],
          credentialsNe: [
            'गैर-चिकित्सकीय अस्पताल सहयोग प्रतिबद्धता हस्ताक्षरित',
            'मेडिकल रिपोर्टमा शून्य पहुँच नीति लागू',
          ],
        },
      });

      return { user, profile };
    });

    return {
      user: {
        id: created.user.id,
        fullName: created.user.fullName,
        email: created.user.email,
        role: created.user.role,
        emailVerified: true,
      },
      profile: this.toSafeProfileDto(created.profile),
    };
  }

  private async requireCompanionProfile(userId: string) {
    const profile = await this.db.companionProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      throw new AppError(
        'No Hospital Companion profile is linked to this account yet.',
        404
      );
    }
    return profile;
  }

  private toSafeProfileDto(profile: {
    id: string;
    nameEn: string;
    nameNe: string;
    initials: string;
    avatarBg: string;
    avatarText: string;
    cityEn: string;
    cityNe: string;
    hospitalAreas: string[];
    familiarHospitalsEn: string[];
    familiarHospitalsNe: string[];
    languagesEn: string[];
    languagesNe: string[];
    supportSkills: string[];
    completedVisits: number;
    verificationStatus: CompanionVerificationStatus;
    nationalIdVerified: boolean;
    backgroundCheckedAt: Date | null;
    availabilityEn: string;
    availabilityNe: string;
    bioEn: string;
    bioNe: string;
    credentialsEn: string[];
    credentialsNe: string[];
  }) {
    return {
      id: profile.id,
      nameEn: profile.nameEn,
      nameNe: profile.nameNe,
      initials: profile.initials,
      avatarBg: profile.avatarBg,
      avatarText: profile.avatarText,
      cityEn: profile.cityEn,
      cityNe: profile.cityNe,
      hospitalAreas: profile.hospitalAreas,
      familiarHospitalsEn: profile.familiarHospitalsEn,
      familiarHospitalsNe: profile.familiarHospitalsNe,
      languagesEn: profile.languagesEn,
      languagesNe: profile.languagesNe,
      supportSkills: profile.supportSkills,
      completedVisits: profile.completedVisits,
      verificationStatus: profile.verificationStatus,
      nationalIdVerified: profile.nationalIdVerified,
      backgroundCheckedAt: profile.backgroundCheckedAt
        ? profile.backgroundCheckedAt.toISOString()
        : null,
      availabilityEn: profile.availabilityEn,
      availabilityNe: profile.availabilityNe,
      bioEn: profile.bioEn,
      bioNe: profile.bioNe,
      credentialsEn: profile.credentialsEn,
      credentialsNe: profile.credentialsNe,
    };
  }

  /**
   * Safe Zero-PHI visit DTO for the Hospital Companion Portal.
   * NEVER includes `gateCode`, patient email/phone, or any MedicalDocument reference.
   */
  private toSafeVisitDto(visit: {
    id: string;
    hospitalEn: string;
    hospitalNe: string;
    visitDate: string;
    timeSlotEn: string;
    timeSlotNe: string;
    meetingPoint: string;
    supportNeeds: string[];
    stage: CompanionVisitStage;
    shareStatusWithFamily: boolean;
    status: CompanionVisitStatus;
    verifiedAt: Date | null;
    completedAt: Date | null;
    createdAt: Date;
    patient: { fullName: string };
  }) {
    return {
      id: visit.id,
      patientName: visit.patient.fullName,
      hospitalEn: visit.hospitalEn,
      hospitalNe: visit.hospitalNe,
      visitDate: visit.visitDate,
      timeSlotEn: visit.timeSlotEn,
      timeSlotNe: visit.timeSlotNe,
      meetingPoint: visit.meetingPoint,
      supportNeeds: visit.supportNeeds,
      stage: mapStageToClient(visit.stage),
      shareStatusWithFamily: visit.shareStatusWithFamily,
      status:
        visit.status === CompanionVisitStatus.COMPLETED
          ? ('completed' as const)
          : visit.status === CompanionVisitStatus.CANCELLED
            ? ('cancelled' as const)
            : ('upcoming' as const),
      verifiedAt: visit.verifiedAt ? visit.verifiedAt.toISOString() : null,
      completedAt: visit.completedAt ? visit.completedAt.toISOString() : null,
      createdAt: visit.createdAt.toISOString(),
    };
  }

  /**
   * Fetch authenticated companion's profile and non-PHI assignment counters.
   */
  async getMyProfile(userId: string) {
    const profile = await this.requireCompanionProfile(userId);
    const [upcomingCount, completedCount] = await Promise.all([
      this.db.companionVisitRequest.count({
        where: { companionId: profile.id, status: CompanionVisitStatus.UPCOMING },
      }),
      this.db.companionVisitRequest.count({
        where: { companionId: profile.id, status: CompanionVisitStatus.COMPLETED },
      }),
    ]);

    return {
      profile: this.toSafeProfileDto(profile),
      stats: {
        upcomingCount,
        completedCount: Math.max(completedCount, profile.completedVisits),
      },
    };
  }

  /**
   * Update companion availability, covered hospital areas, languages, and non-medical bio.
   */
  async updateMyProfile(userId: string, input: CompanionProfileUpdateInput) {
    const profile = await this.requireCompanionProfile(userId);

    const updated = await this.db.companionProfile.update({
      where: { id: profile.id },
      data: {
        ...(input.availabilityEn !== undefined ? { availabilityEn: input.availabilityEn } : {}),
        ...(input.availabilityNe !== undefined ? { availabilityNe: input.availabilityNe } : {}),
        ...(input.hospitalAreas !== undefined ? { hospitalAreas: input.hospitalAreas } : {}),
        ...(input.familiarHospitalsEn !== undefined
          ? { familiarHospitalsEn: input.familiarHospitalsEn }
          : {}),
        ...(input.familiarHospitalsNe !== undefined
          ? { familiarHospitalsNe: input.familiarHospitalsNe }
          : {}),
        ...(input.languagesEn !== undefined ? { languagesEn: input.languagesEn } : {}),
        ...(input.languagesNe !== undefined ? { languagesNe: input.languagesNe } : {}),
        ...(input.supportSkills !== undefined ? { supportSkills: input.supportSkills } : {}),
        ...(input.bioEn !== undefined ? { bioEn: input.bioEn } : {}),
        ...(input.bioNe !== undefined ? { bioNe: input.bioNe } : {}),
      },
    });

    return this.toSafeProfileDto(updated);
  }

  /**
   * List visits strictly assigned to the authenticated companion.
   * Zero `gateCode` exposure and zero PHI.
   */
  async listAssignedVisits(userId: string) {
    const profile = await this.requireCompanionProfile(userId);

    const visits = await this.db.companionVisitRequest.findMany({
      where: { companionId: profile.id },
      include: {
        patient: {
          select: { fullName: true },
        },
      },
      orderBy: [{ createdAt: 'desc' }],
    });

    return visits.map((v) => this.toSafeVisitDto(v));
  }

  /**
   * Verify the 4-digit Gate Handshake Code provided by the patient at the hospital entrance.
   * Transitions SCHEDULED -> MET_AT_GATE with constant-time code comparison.
   */
  async verifyGateHandshake(userId: string, visitId: string, submittedGateCode: string) {
    const profile = await this.requireCompanionProfile(userId);

    if (profile.verificationStatus !== CompanionVerificationStatus.VERIFIED) {
      throw new AppError(
        'Your companion profile must be verified before checking in to live hospital visits.',
        403
      );
    }

    const visit = await this.db.companionVisitRequest.findFirst({
      where: { id: visitId, companionId: profile.id },
      include: { patient: { select: { fullName: true } } },
    });

    if (!visit) {
      throw new AppError('Assigned visit not found.', 404);
    }

    if (visit.status !== CompanionVisitStatus.UPCOMING) {
      throw new AppError('Only active upcoming visits can verify a Gate Handshake Code.', 400);
    }

    if (visit.stage !== CompanionVisitStage.SCHEDULED) {
      throw new AppError('Gate Handshake Code has already been verified for this visit.', 400);
    }

    if (!safeEqualGateCode(visit.gateCode, submittedGateCode)) {
      throw new AppError(
        'Incorrect 4-digit Gate Handshake Code. Please ask the patient to confirm their code.',
        400
      );
    }

    const updated = await this.db.companionVisitRequest.update({
      where: { id: visit.id },
      data: {
        stage: CompanionVisitStage.MET_AT_GATE,
        verifiedAt: new Date(),
      },
      include: { patient: { select: { fullName: true } } },
    });

    return this.toSafeVisitDto(updated);
  }

  /**
   * Advance visit progress strictly forward after Gate Handshake verification:
   * MET_AT_GATE -> AT_OPD_LAB -> RETURNED_SAFELY (marks COMPLETED & increments completedVisits).
   */
  async advanceVisitStage(userId: string, visitId: string, input: AdvanceStageInput) {
    const profile = await this.requireCompanionProfile(userId);

    if (profile.verificationStatus !== CompanionVerificationStatus.VERIFIED) {
      throw new AppError('Verified companion status is required to update visit stages.', 403);
    }

    const visit = await this.db.companionVisitRequest.findFirst({
      where: { id: visitId, companionId: profile.id },
      include: { patient: { select: { fullName: true } } },
    });

    if (!visit) {
      throw new AppError('Assigned visit not found.', 404);
    }

    if (visit.status !== CompanionVisitStatus.UPCOMING) {
      throw new AppError('This visit is already closed and cannot be modified.', 400);
    }

    if (visit.stage === CompanionVisitStage.SCHEDULED) {
      throw new AppError(
        'Gate Handshake Code verification is required before advancing visit stages.',
        400
      );
    }

    if (input.nextStage === 'at-opd') {
      if (visit.stage !== CompanionVisitStage.MET_AT_GATE) {
        throw new AppError('Invalid stage transition. Expected stage: Met at Gate.', 400);
      }

      const updated = await this.db.companionVisitRequest.update({
        where: { id: visit.id },
        data: { stage: CompanionVisitStage.AT_OPD_LAB },
        include: { patient: { select: { fullName: true } } },
      });

      return this.toSafeVisitDto(updated);
    }

    // Transition: AT_OPD_LAB -> RETURNED_SAFELY + COMPLETED
    if (visit.stage !== CompanionVisitStage.AT_OPD_LAB) {
      throw new AppError(
        'Visit must be marked At OPD / Lab before confirming safe return.',
        400
      );
    }

    if (!input.confirmedSafeHandoff || !input.confirmedNonMedicalBoundary) {
      throw new AppError(
        'Please confirm both safe patient handoff and the non-medical accompaniment boundary.',
        400
      );
    }

    const completedVisit = await this.db.$transaction(async (tx) => {
      const updated = await tx.companionVisitRequest.update({
        where: { id: visit.id },
        data: {
          stage: CompanionVisitStage.RETURNED_SAFELY,
          status: CompanionVisitStatus.COMPLETED,
          completedAt: new Date(),
        },
        include: { patient: { select: { fullName: true } } },
      });

      await tx.companionProfile.update({
        where: { id: profile.id },
        data: { completedVisits: { increment: 1 } },
      });

      return updated;
    });

    return this.toSafeVisitDto(completedVisit);
  }
}

export const companionPortalService = new CompanionPortalService();
