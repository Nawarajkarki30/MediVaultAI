// backend/src/services/companionPortal.service.ts
// MediVault AI — Hospital Companion Portal Service (Role.COMPANION)
// Supports 3 km Haversine hyperlocal nearby-request dispatch, atomic first-accept-wins locking,
// instant Online/Offline duty control, and strict Zero-PHI + SUSPENDED account lockout.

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
import { haversineDistanceKm, estimateNepalTravelMinutes } from '../utils/geo';

export type ClientVisitStage = 'scheduled' | 'met-at-gate' | 'at-opd' | 'completed';

export interface CompanionApplicationInput {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
  citizenshipNumber?: string;
  opcrReference?: string;
  optionalCredentialRef?: string;
  gender?: 'female' | 'male' | 'other';
  cityEn: string;
  cityNe?: string;
  baseLat?: number;
  baseLng?: number;
  serviceRadiusKm?: number;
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
  isOnline?: boolean;
  phoneNumber?: string;
  cityEn?: string;
  cityNe?: string;
  baseLat?: number;
  baseLng?: number;
  serviceRadiusKm?: number;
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

export interface CompanionEmergencySosInput {
  reason: 'PATIENT_MEDICAL_EMERGENCY' | 'COMPANION_UNSAFE' | 'PATIENT_NO_SHOW';
  note?: string;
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

function maskPatientNameForOpenBroadcast(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return parts[0] || 'Patient';
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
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
   * Public application to join as a MediVault-verified non-medical Hospital Companion.
   * Creates Role.COMPANION user + CompanionProfile in PENDING verification status.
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
    const badgeNum = crypto.randomInt(100, 999);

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
          badgeCode: `MV-COMP-${badgeNum}`,
          nameEn: input.fullName.trim(),
          nameNe: input.fullName.trim(),
          phoneNumber: (input.phoneNumber || '').trim(),
          citizenshipNumber: (input.citizenshipNumber || '').trim(),
          opcrReference: (input.opcrReference || '').trim(),
          optionalCredentialRef: input.optionalCredentialRef?.trim() || null,
          gender: input.gender || 'female',
          initials,
          avatarBg: '#E6F2EB',
          avatarText: '#075D30',
          cityEn: input.cityEn.trim(),
          cityNe: (input.cityNe || input.cityEn).trim(),
          baseLat: input.baseLat ?? null,
          baseLng: input.baseLng ?? null,
          serviceRadiusKm: input.serviceRadiusKm ?? 3.0,
          isOnline: false,
          fixedFeeNpr: 450,
          verificationTagEn: 'Pending MediVault Citizenship & OPCR Review',
          verificationTagNe: 'मेडिभल्ट नागरिकता र प्रहरी रिपोर्ट जाँच बाँकी',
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
            'Non-Medical & Zero-Cash Boundary Pledge Signed',
            'Zero Health Vault Access Enforced',
          ],
          credentialsNe: [
            'गैर-चिकित्सकीय र नगद-रहित सहयोग प्रतिबद्धता हस्ताक्षरित',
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

  private assertNotSuspended(profile: {
    verificationStatus: CompanionVerificationStatus;
    suspensionReason?: string | null;
  }) {
    if (profile.verificationStatus === CompanionVerificationStatus.SUSPENDED) {
      throw new AppError(
        'Your companion account is suspended pending a MediVault safety review.',
        403
      );
    }
  }

  private toSafeProfileDto(profile: {
    id: string;
    badgeCode?: string;
    nameEn: string;
    nameNe: string;
    phoneNumber?: string;
    citizenshipNumber?: string;
    opcrReference?: string;
    optionalCredentialRef?: string | null;
    gender?: string;
    initials: string;
    avatarBg: string;
    avatarText: string;
    cityEn: string;
    cityNe: string;
    baseLat?: number | null;
    baseLng?: number | null;
    serviceRadiusKm?: number;
    isOnline?: boolean;
    fixedFeeNpr?: number;
    verificationTagEn?: string;
    verificationTagNe?: string;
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
    suspensionReason?: string | null;
    availabilityEn: string;
    availabilityNe: string;
    bioEn: string;
    bioNe: string;
    credentialsEn: string[];
    credentialsNe: string[];
  }) {
    return {
      id: profile.id,
      badgeCode: profile.badgeCode || 'MV-COMP-001',
      nameEn: profile.nameEn,
      nameNe: profile.nameNe,
      phoneNumber: profile.phoneNumber || '',
      citizenshipNumber: profile.citizenshipNumber || '',
      opcrReference: profile.opcrReference || '',
      optionalCredentialRef: profile.optionalCredentialRef ?? null,
      gender: profile.gender || 'female',
      initials: profile.initials,
      avatarBg: profile.avatarBg,
      avatarText: profile.avatarText,
      cityEn: profile.cityEn,
      cityNe: profile.cityNe,
      baseLat: profile.baseLat ?? null,
      baseLng: profile.baseLng ?? null,
      serviceRadiusKm: profile.serviceRadiusKm ?? 3.0,
      isOnline: profile.isOnline ?? true,
      fixedFeeNpr: profile.fixedFeeNpr ?? 500,
      verificationTagEn:
        profile.verificationTagEn || 'MediVault Citizenship & OPCR Police Cleared',
      verificationTagNe:
        profile.verificationTagNe || 'मेडिभल्ट नागरिकता र प्रहरी रिपोर्ट प्रमाणित',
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
      suspensionReason: profile.suspensionReason ?? null,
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
   * NEVER includes `gateCode`, patient email, or any MedicalDocument reference.
   * Only exposes visit-day `patientContactPhone` once the visit is accepted (status === UPCOMING).
   */
  private toSafeVisitDto(
    visit: {
      id: string;
      cityEn?: string;
      cityNe?: string;
      pickupLat?: number | null;
      pickupLng?: number | null;
      searchRadiusKm?: number;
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
      patient: {
        fullName: string;
        patientProfile?: {
          emergencyContactPhone?: string | null;
          emergencyContactName?: string | null;
        } | null;
      };
    },
    extra?: { distanceKm?: number | null; etaMinutes?: number | null; maskName?: boolean }
  ) {
    const canShowContact = !extra?.maskName && visit.status === CompanionVisitStatus.UPCOMING;
    return {
      id: visit.id,
      patientName: extra?.maskName
        ? maskPatientNameForOpenBroadcast(visit.patient.fullName)
        : visit.patient.fullName,
      patientContactPhone: canShowContact
        ? visit.patient.patientProfile?.emergencyContactPhone || null
        : null,
      patientEmergencyContactName: canShowContact
        ? visit.patient.patientProfile?.emergencyContactName || null
        : null,
      cityEn: visit.cityEn || 'Kathmandu',
      cityNe: visit.cityNe || 'काठमाडौं',
      pickupLat: visit.pickupLat ?? null,
      pickupLng: visit.pickupLng ?? null,
      searchRadiusKm: visit.searchRadiusKm ?? 3.0,
      distanceKm: extra?.distanceKm ?? null,
      etaMinutes: extra?.etaMinutes ?? null,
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
        visit.status === CompanionVisitStatus.OPEN
          ? ('open' as const)
          : visit.status === CompanionVisitStatus.COMPLETED
            ? ('completed' as const)
            : visit.status === CompanionVisitStatus.CANCELLED
              ? ('cancelled' as const)
              : ('upcoming' as const),
      verifiedAt: visit.verifiedAt ? visit.verifiedAt.toISOString() : null,
      completedAt: visit.completedAt ? visit.completedAt.toISOString() : null,
      createdAt: visit.createdAt.toISOString(),
    };
  }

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

  async updateMyProfile(userId: string, input: CompanionProfileUpdateInput) {
    const profile = await this.requireCompanionProfile(userId);
    this.assertNotSuspended(profile);

    const updated = await this.db.companionProfile.update({
      where: { id: profile.id },
      data: {
        ...(input.isOnline !== undefined ? { isOnline: input.isOnline } : {}),
        ...(input.phoneNumber !== undefined ? { phoneNumber: input.phoneNumber.trim() } : {}),
        ...(input.cityEn !== undefined ? { cityEn: input.cityEn } : {}),
        ...(input.cityNe !== undefined ? { cityNe: input.cityNe } : {}),
        ...(input.baseLat !== undefined ? { baseLat: input.baseLat } : {}),
        ...(input.baseLng !== undefined ? { baseLng: input.baseLng } : {}),
        ...(input.serviceRadiusKm !== undefined
          ? { serviceRadiusKm: input.serviceRadiusKm }
          : {}),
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
   * Lists OPEN patient visit requests within the companion's hyperlocal Haversine radius (default 3 km).
   * Strictly omits gateCode, masks patient last name, and excludes patients who blocked this companion.
   */
  async listNearbyOpenRequests(
    userId: string,
    overrideCoords?: { lat?: number; lng?: number; radiusKm?: number }
  ) {
    const profile = await this.requireCompanionProfile(userId);
    this.assertNotSuspended(profile);

    if (profile.verificationStatus !== CompanionVerificationStatus.VERIFIED) {
      return [];
    }
    if (!profile.isOnline) {
      return [];
    }

    const compLat = overrideCoords?.lat ?? profile.baseLat;
    const compLng = overrideCoords?.lng ?? profile.baseLng;
    const compRadius = overrideCoords?.radiusKm ?? profile.serviceRadiusKm ?? 3.0;

    const blockedByPatients = new Set(
      (
        await this.db.patientBlockedCompanion.findMany({
          where: { companionId: profile.id },
          select: { patientId: true },
        })
      ).map((b) => b.patientId)
    );

    const openVisits = await this.db.companionVisitRequest.findMany({
      where: {
        status: CompanionVisitStatus.OPEN,
        companionId: null,
      },
      include: {
        patient: { select: { fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const matched = openVisits
      .filter((v) => !blockedByPatients.has(v.patientId))
      .map((v) => {
        if (
          typeof compLat === 'number' &&
          typeof compLng === 'number' &&
          typeof v.pickupLat === 'number' &&
          typeof v.pickupLng === 'number'
        ) {
          const distanceKm = haversineDistanceKm(compLat, compLng, v.pickupLat, v.pickupLng);
          const effectiveRadius = Math.min(compRadius, v.searchRadiusKm || 3.0);
          if (distanceKm > effectiveRadius) return null;
          return this.toSafeVisitDto(v, {
            distanceKm,
            etaMinutes: estimateNepalTravelMinutes(distanceKm),
            maskName: true,
          });
        }

        // City fallback if coordinates are not yet attached
        if (
          v.cityEn &&
          profile.cityEn.toLowerCase().includes(v.cityEn.toLowerCase())
        ) {
          return this.toSafeVisitDto(v, {
            distanceKm: 1.5,
            etaMinutes: 8,
            maskName: true,
          });
        }

        return null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    matched.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    return matched;
  }

  /**
   * Atomic first-accept-wins claim of an OPEN nearby request within 3 km.
   * Prevents double-booking via conditional `updateMany WHERE status = OPEN AND companionId IS NULL`.
   */
  async acceptNearbyRequest(userId: string, visitId: string) {
    const profile = await this.requireCompanionProfile(userId);
    this.assertNotSuspended(profile);

    if (profile.verificationStatus !== CompanionVerificationStatus.VERIFIED) {
      throw new AppError(
        'Your companion profile must be verified by MediVault before accepting nearby requests.',
        403
      );
    }

    if (!profile.isOnline) {
      throw new AppError('Switch to Online duty mode before accepting nearby requests.', 400);
    }

    const candidate = await this.db.companionVisitRequest.findUnique({
      where: { id: visitId },
    });

    if (!candidate) {
      throw new AppError('Nearby request not found.', 404);
    }

    const isBlocked = await this.db.patientBlockedCompanion.findFirst({
      where: { patientId: candidate.patientId, companionId: profile.id },
    });
    if (isBlocked) {
      throw new AppError('You cannot accept this request.', 403);
    }

    if (
      typeof profile.baseLat === 'number' &&
      typeof profile.baseLng === 'number' &&
      typeof candidate.pickupLat === 'number' &&
      typeof candidate.pickupLng === 'number'
    ) {
      const distanceKm = haversineDistanceKm(
        profile.baseLat,
        profile.baseLng,
        candidate.pickupLat,
        candidate.pickupLng
      );
      const allowedKm = Math.max(profile.serviceRadiusKm, candidate.searchRadiusKm || 3.0);
      if (distanceKm > allowedKm) {
        throw new AppError(
          `This request is ${distanceKm} km away, outside your ${allowedKm} km service radius.`,
          400
        );
      }
    }

    const acceptedVisit = await this.db.$transaction(async (tx) => {
      const claimed = await tx.companionVisitRequest.updateMany({
        where: {
          id: visitId,
          status: CompanionVisitStatus.OPEN,
          companionId: null,
        },
        data: {
          companionId: profile.id,
          status: CompanionVisitStatus.UPCOMING,
          acceptedAt: new Date(),
        },
      });

      if (claimed.count === 0) {
        throw new AppError(
          'This nearby request was already accepted by another verified companion.',
          409
        );
      }

      return tx.companionVisitRequest.findUniqueOrThrow({
        where: { id: visitId },
        include: {
          patient: {
            select: {
              fullName: true,
              patientProfile: {
                select: { emergencyContactPhone: true, emergencyContactName: true },
              },
            },
          },
        },
      });
    });

    const distanceKm =
      typeof profile.baseLat === 'number' &&
      typeof profile.baseLng === 'number' &&
      typeof acceptedVisit.pickupLat === 'number' &&
      typeof acceptedVisit.pickupLng === 'number'
        ? haversineDistanceKm(
            profile.baseLat,
            profile.baseLng,
            acceptedVisit.pickupLat,
            acceptedVisit.pickupLng
          )
        : null;

    return this.toSafeVisitDto(acceptedVisit, {
      distanceKm,
      etaMinutes: distanceKm !== null ? estimateNepalTravelMinutes(distanceKm) : null,
    });
  }

  async listAssignedVisits(userId: string) {
    const profile = await this.requireCompanionProfile(userId);

    const visits = await this.db.companionVisitRequest.findMany({
      where: { companionId: profile.id },
      include: {
        patient: {
          select: {
            fullName: true,
            patientProfile: {
              select: { emergencyContactPhone: true, emergencyContactName: true },
            },
          },
        },
      },
      orderBy: [{ createdAt: 'desc' }],
    });

    return visits.map((v) => {
      const distanceKm =
        typeof profile.baseLat === 'number' &&
        typeof profile.baseLng === 'number' &&
        typeof v.pickupLat === 'number' &&
        typeof v.pickupLng === 'number'
          ? haversineDistanceKm(profile.baseLat, profile.baseLng, v.pickupLat, v.pickupLng)
          : null;
      return this.toSafeVisitDto(v, {
        distanceKm,
        etaMinutes: distanceKm !== null ? estimateNepalTravelMinutes(distanceKm) : null,
      });
    });
  }

  async verifyGateHandshake(userId: string, visitId: string, submittedGateCode: string) {
    const profile = await this.requireCompanionProfile(userId);
    this.assertNotSuspended(profile);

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

  async advanceVisitStage(userId: string, visitId: string, input: AdvanceStageInput) {
    const profile = await this.requireCompanionProfile(userId);
    this.assertNotSuspended(profile);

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

  /**
   * Companion-initiated emergency alert during an active hospital visit
   * (e.g., patient fainted / medical emergency, companion feels unsafe, or patient no-show).
   * Returns Nepal emergency numbers (102 Ambulance, 100 Police, 1145 Women's Helpline) & reference code.
   */
  async triggerCompanionEmergencySos(
    userId: string,
    visitId: string,
    input: CompanionEmergencySosInput
  ) {
    const profile = await this.requireCompanionProfile(userId);
    this.assertNotSuspended(profile);

    const visit = await this.db.companionVisitRequest.findFirst({
      where: { id: visitId, companionId: profile.id },
      include: {
        patient: {
          select: {
            fullName: true,
            patientProfile: {
              select: { emergencyContactName: true, emergencyContactPhone: true },
            },
          },
        },
      },
    });

    if (!visit) {
      throw new AppError('Assigned visit not found.', 404);
    }

    if (visit.status !== CompanionVisitStatus.UPCOMING) {
      throw new AppError('Emergency alerts can only be triggered during an active visit.', 400);
    }

    const referenceCode = `MV-CSOS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    return {
      referenceCode,
      visitId: visit.id,
      reason: input.reason,
      loggedAt: new Date().toISOString(),
      patientName: visit.patient.fullName,
      hospitalEn: visit.hospitalEn,
      emergencyContactName: visit.patient.patientProfile?.emergencyContactName || null,
      emergencyContactPhone: visit.patient.patientProfile?.emergencyContactPhone || null,
      nepalEmergencyNumbers: {
        ambulance: '102',
        police: '100',
        womensHelpline: '1145',
      },
      note: input.note?.trim() || null,
    };
  }
}

export const companionPortalService = new CompanionPortalService();
