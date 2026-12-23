// backend/src/services/patientProfile.service.ts
// MediVault AI — Persistent Patient Profile & Accessibility Preferences Service

import { prisma, PrismaClient } from '@medivault/database';

export interface PatientProfileDTO {
  bloodGroup: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  preferredLanguage: 'en' | 'ne';
  audioSlowMode: boolean;
  updatedAt: string | null;
}

export interface UpdatePatientProfileInput {
  bloodGroup?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  preferredLanguage?: 'en' | 'ne';
  audioSlowMode?: boolean;
}

export class PatientProfileService {
  private readonly db: PrismaClient;

  constructor(db: PrismaClient = prisma) {
    this.db = db;
  }

  async getProfile(userId: string): Promise<PatientProfileDTO> {
    const profile = await this.db.patientProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return {
        bloodGroup: 'O+',
        emergencyContactName: '',
        emergencyContactPhone: '',
        preferredLanguage: 'en',
        audioSlowMode: false,
        updatedAt: null,
      };
    }

    return {
      bloodGroup: profile.bloodGroup || 'Not sure',
      emergencyContactName: profile.emergencyContactName || '',
      emergencyContactPhone: profile.emergencyContactPhone || '',
      preferredLanguage: profile.preferredLanguage === 'ne' ? 'ne' : 'en',
      audioSlowMode: profile.audioSlowMode,
      updatedAt: profile.updatedAt.toISOString(),
    };
  }

  async upsertProfile(
    userId: string,
    input: UpdatePatientProfileInput
  ): Promise<PatientProfileDTO> {
    const sanitizedBlood = input.bloodGroup?.trim().slice(0, 16) || null;
    const sanitizedName = input.emergencyContactName?.trim().slice(0, 100) || null;
    const sanitizedPhone = input.emergencyContactPhone?.trim().slice(0, 32) || null;
    const lang = input.preferredLanguage === 'ne' ? 'ne' : 'en';
    const slow = Boolean(input.audioSlowMode);

    const saved = await this.db.patientProfile.upsert({
      where: { userId },
      create: {
        userId,
        bloodGroup: sanitizedBlood,
        emergencyContactName: sanitizedName,
        emergencyContactPhone: sanitizedPhone,
        preferredLanguage: lang,
        audioSlowMode: slow,
      },
      update: {
        ...(input.bloodGroup !== undefined ? { bloodGroup: sanitizedBlood } : {}),
        ...(input.emergencyContactName !== undefined
          ? { emergencyContactName: sanitizedName }
          : {}),
        ...(input.emergencyContactPhone !== undefined
          ? { emergencyContactPhone: sanitizedPhone }
          : {}),
        ...(input.preferredLanguage !== undefined ? { preferredLanguage: lang } : {}),
        ...(input.audioSlowMode !== undefined ? { audioSlowMode: slow } : {}),
      },
    });

    return {
      bloodGroup: saved.bloodGroup || 'Not sure',
      emergencyContactName: saved.emergencyContactName || '',
      emergencyContactPhone: saved.emergencyContactPhone || '',
      preferredLanguage: saved.preferredLanguage === 'ne' ? 'ne' : 'en',
      audioSlowMode: saved.audioSlowMode,
      updatedAt: saved.updatedAt.toISOString(),
    };
  }
}

export const patientProfileService = new PatientProfileService();
