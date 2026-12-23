// backend/tests/patientProfileAndCompanions.test.ts
// MediVault AI — Option 1 Milestones B2 & B3 Backend Service & Route Security Tests

import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import {
  CompanionVerificationStatus,
  CompanionVisitStage,
  CompanionVisitStatus,
  PrismaClient,
} from '@medivault/database';
import { createApp } from '../src/app';
import { PatientProfileService } from '../src/services/patientProfile.service';
import { CompanionsService } from '../src/services/companions.service';

describe('MediVault AI — Patient Profile & Hospital Companions Backend Suite', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // 1. Route Auth Guards (Fail-Closed 401 Unauthenticated)
  describe('HTTP Route Security Guards', () => {
    it('rejects unauthenticated GET /api/v1/patient/profile with 401', async () => {
      const res = await request(app).get('/api/v1/patient/profile');
      expect(res.status).toBe(401);
    });

    it('rejects unauthenticated PUT /api/v1/patient/profile with 401', async () => {
      const res = await request(app)
        .put('/api/v1/patient/profile')
        .send({ bloodGroup: 'A+' });
      expect(res.status).toBe(401);
    });

    it('rejects unauthenticated GET /api/v1/companions with 401', async () => {
      const res = await request(app).get('/api/v1/companions');
      expect(res.status).toBe(401);
    });

    it('rejects unauthenticated POST /api/v1/companions/visits with 401', async () => {
      const res = await request(app).post('/api/v1/companions/visits').send({});
      expect(res.status).toBe(401);
    });
  });

  // 2. PatientProfileService Logic
  describe('PatientProfileService', () => {
    it('returns safe default preferences when no DB row exists yet', async () => {
      const mockDb = {
        patientProfile: {
          findUnique: vi.fn().mockResolvedValue(null),
        },
      } as unknown as PrismaClient;

      const svc = new PatientProfileService(mockDb);
      const profile = await svc.getProfile('usr-1');

      expect(profile.preferredLanguage).toBe('en');
      expect(profile.audioSlowMode).toBe(false);
      expect(profile.updatedAt).toBeNull();
    });

    it('upserts blood group, emergency contact, Nepali language, and elder slow audio mode', async () => {
      const now = new Date('2026-12-23T12:00:00Z');
      const mockDb = {
        patientProfile: {
          upsert: vi.fn().mockResolvedValue({
            bloodGroup: 'B+',
            emergencyContactName: 'Ramesh Karki',
            emergencyContactPhone: '+977 9841000000',
            preferredLanguage: 'ne',
            audioSlowMode: true,
            updatedAt: now,
          }),
        },
      } as unknown as PrismaClient;

      const svc = new PatientProfileService(mockDb);
      const saved = await svc.upsertProfile('usr-1', {
        bloodGroup: ' B+ ',
        emergencyContactName: ' Ramesh Karki ',
        emergencyContactPhone: ' +977 9841000000 ',
        preferredLanguage: 'ne',
        audioSlowMode: true,
      });

      expect(saved.bloodGroup).toBe('B+');
      expect(saved.preferredLanguage).toBe('ne');
      expect(saved.audioSlowMode).toBe(true);
      expect(saved.updatedAt).toBe(now.toISOString());
    });
  });

  // 3. CompanionsService Logic & Safety Boundaries
  describe('CompanionsService', () => {
    it('strictly blocks creating a visit without explicit non-medical boundary acknowledgement', async () => {
      const mockDb = {} as unknown as PrismaClient;
      const svc = new CompanionsService(mockDb);

      await expect(
        svc.createVisitRequest('pat-1', {
          companionId: 'comp-sita-01',
          hospitalEn: 'TUTH Teaching Hospital',
          hospitalNe: 'त्रि.वि. शिक्षण अस्पताल',
          visitDate: '2026-11-02',
          timeSlotEn: 'Morning',
          timeSlotNe: 'बिहान',
          meetingPoint: 'Main Gate',
          supportNeeds: ['opd-registration'],
          shareStatusWithFamily: true,
          acknowledgedNonMedicalBoundary: false,
        })
      ).rejects.toThrow(/non-medical support boundary/i);
    });

    it('rejects booking an unverified or suspended companion', async () => {
      const mockDb = {
        companionProfile: {
          count: vi.fn().mockResolvedValue(1),
          findUnique: vi.fn().mockResolvedValue({
            id: 'comp-pending',
            verificationStatus: CompanionVerificationStatus.PENDING,
          }),
        },
      } as unknown as PrismaClient;

      const svc = new CompanionsService(mockDb);

      await expect(
        svc.createVisitRequest('pat-1', {
          companionId: 'comp-pending',
          hospitalEn: 'TUTH Teaching Hospital',
          hospitalNe: 'त्रि.वि. शिक्षण अस्पताल',
          visitDate: '2026-11-02',
          timeSlotEn: 'Morning',
          timeSlotNe: 'बिहान',
          meetingPoint: 'Main Gate',
          supportNeeds: ['opd-registration'],
          shareStatusWithFamily: true,
          acknowledgedNonMedicalBoundary: true,
        })
      ).rejects.toThrow(/not available or verified/i);
    });

    it('creates a visit with a server-generated 4-digit Gate Handshake Code', async () => {
      const mockCreate = vi.fn().mockImplementation(async ({ data }) => ({
        id: 'visit-101',
        ...data,
        companion: {
          id: 'comp-sita-01',
          nameEn: 'Sita Gurung',
          nameNe: 'सीता गुरुङ',
          initials: 'SG',
        },
      }));

      const mockDb = {
        companionProfile: {
          count: vi.fn().mockResolvedValue(4),
          findUnique: vi.fn().mockResolvedValue({
            id: 'comp-sita-01',
            verificationStatus: CompanionVerificationStatus.VERIFIED,
          }),
        },
        companionVisitRequest: {
          create: mockCreate,
        },
      } as unknown as PrismaClient;

      const svc = new CompanionsService(mockDb);
      const visit = await svc.createVisitRequest('pat-1', {
        companionId: 'comp-sita-01',
        hospitalEn: 'TUTH Teaching Hospital',
        hospitalNe: 'त्रि.वि. शिक्षण अस्पताल',
        visitDate: '2026-11-02',
        timeSlotEn: 'Morning',
        timeSlotNe: 'बिहान',
        meetingPoint: 'Main OPD Gate',
        supportNeeds: ['opd-registration'],
        shareStatusWithFamily: true,
        acknowledgedNonMedicalBoundary: true,
      });

      expect(visit.gateCode).toMatch(/^\d{4}$/);
      expect(visit.stage).toBe('scheduled');
      expect(visit.status).toBe('upcoming');
    });

    it('denies cross-patient modification of another patient visit (IDOR protection)', async () => {
      const mockDb = {
        companionVisitRequest: {
          findUnique: vi.fn().mockResolvedValue({
            id: 'visit-101',
            patientId: 'pat-other',
            status: CompanionVisitStatus.UPCOMING,
            stage: CompanionVisitStage.SCHEDULED,
          }),
        },
      } as unknown as PrismaClient;

      const svc = new CompanionsService(mockDb);
      await expect(
        svc.updatePatientVisit('pat-attacker', 'visit-101', { action: 'cancel' })
      ).rejects.toThrow(/not found/i);
    });
  });
});
