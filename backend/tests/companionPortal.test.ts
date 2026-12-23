// backend/tests/companionPortal.test.ts
// MediVault AI — Hospital Companion Portal (Role.COMPANION) Security & Workflow Tests

import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import {
  CompanionVerificationStatus,
  CompanionVisitStage,
  CompanionVisitStatus,
  PrismaClient,
  Role,
} from '@medivault/database';
import { createApp } from '../src/app';
import { CompanionPortalService } from '../src/services/companionPortal.service';

describe('MediVault AI — Hospital Companion Portal Backend Suite', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // 1. HTTP Route Fail-Closed Auth & Input Guards
  describe('HTTP Route Security Guards', () => {
    it('rejects unauthenticated GET /api/v1/companion/me with 401', async () => {
      const res = await request(app).get('/api/v1/companion/me');
      expect(res.status).toBe(401);
    });

    it('rejects unauthenticated GET /api/v1/companion/visits with 401', async () => {
      const res = await request(app).get('/api/v1/companion/visits');
      expect(res.status).toBe(401);
    });

    it('rejects unauthenticated POST /api/v1/companion/visits/v1/verify-gate with 401', async () => {
      const res = await request(app)
        .post('/api/v1/companion/visits/v1/verify-gate')
        .send({ gateCode: '4829' });
      expect(res.status).toBe(401);
    });

    it('rejects companion application without acknowledgedNonMedicalPledge: true', async () => {
      const res = await request(app)
        .post('/api/v1/companion/apply')
        .send({
          fullName: 'Sita Gurung',
          email: 'sita.test@example.com',
          password: 'Password123!',
          cityEn: 'Kathmandu',
          hospitalAreas: ['tuth'],
          familiarHospitalsEn: ['TUTH Teaching Hospital'],
          languagesEn: ['Nepali', 'English'],
          supportSkills: ['opd-registration'],
          availabilityEn: 'Available tomorrow morning',
          bioEn: 'Helping elderly visitors navigate hospital registration counters safely.',
          acknowledgedNonMedicalPledge: false,
        });
      expect(res.status).toBe(400);
    });
  });

  // 2. Service Workflow, Zero-PHI & Gate Handshake Security Invariants
  describe('CompanionPortalService', () => {
    const verifiedProfile = {
      id: 'comp-sita-01',
      userId: 'usr-comp-1',
      nameEn: 'Sita Gurung',
      nameNe: 'सीता गुरुङ',
      initials: 'SG',
      avatarBg: '#E6F2EB',
      avatarText: '#075D30',
      cityEn: 'Maharajgunj, Kathmandu',
      cityNe: 'महाराजगञ्ज, काठमाडौं',
      hospitalAreas: ['tuth'],
      familiarHospitalsEn: ['TUTH Teaching Hospital'],
      familiarHospitalsNe: ['त्रि.वि. शिक्षण अस्पताल'],
      languagesEn: ['Nepali', 'English'],
      languagesNe: ['नेपाली', 'अंग्रेजी'],
      supportSkills: ['opd-registration', 'wheelchair-mobility'],
      completedVisits: 42,
      verificationStatus: CompanionVerificationStatus.VERIFIED,
      nationalIdVerified: true,
      backgroundCheckedAt: new Date('2026-09-15T00:00:00Z'),
      availabilityEn: 'Available tomorrow morning',
      availabilityNe: 'भोलि बिहान उपलब्ध',
      bioEn: 'Experienced supporting elderly patients around TUTH counters.',
      bioNe: 'शिक्षण अस्पतालको काउन्टरमा सहयोग गर्ने।',
      credentialsEn: ['National Citizenship ID Verified'],
      credentialsNe: ['राष्ट्रिय नागरिकता रुजु गरिएको'],
    };

    const scheduledVisitRow = {
      id: 'visit-1',
      patientId: 'usr-patient-1',
      companionId: 'comp-sita-01',
      hospitalEn: 'TUTH Teaching Hospital',
      hospitalNe: 'त्रि.वि. शिक्षण अस्पताल',
      visitDate: '2026-12-26',
      timeSlotEn: 'Morning (8:00 AM – 11:30 AM)',
      timeSlotNe: 'बिहान (८:०० – ११:३० बजे)',
      meetingPoint: 'Main Emergency Gate',
      supportNeeds: ['opd-registration', 'wheelchair-mobility'],
      gateCode: '4829',
      stage: CompanionVisitStage.SCHEDULED,
      shareStatusWithFamily: true,
      status: CompanionVisitStatus.UPCOMING,
      verifiedAt: null,
      completedAt: null,
      createdAt: new Date('2026-12-23T08:00:00Z'),
      patient: { fullName: 'Ram Prasad Karki' },
    };

    it('creates a PENDING Role.COMPANION user and CompanionProfile on valid application', async () => {
      const mockTx = {
        user: {
          create: vi.fn().mockResolvedValue({
            id: 'usr-new-comp',
            fullName: 'Kiran Thapa',
            email: 'kiran@example.com',
            role: Role.COMPANION,
            emailVerifiedAt: new Date(),
          }),
        },
        companionProfile: {
          create: vi.fn().mockResolvedValue({
            ...verifiedProfile,
            id: 'comp-kiran-01',
            userId: 'usr-new-comp',
            nameEn: 'Kiran Thapa',
            nameNe: 'Kiran Thapa',
            initials: 'KT',
            completedVisits: 0,
            verificationStatus: CompanionVerificationStatus.PENDING,
            nationalIdVerified: false,
            backgroundCheckedAt: null,
          }),
        },
      };

      const mockDb = {
        user: { findUnique: vi.fn().mockResolvedValue(null) },
        $transaction: vi.fn().mockImplementation(async (cb: (tx: typeof mockTx) => unknown) => cb(mockTx)),
      } as unknown as PrismaClient;

      const svc = new CompanionPortalService(mockDb);
      const res = await svc.applyAsCompanion({
        fullName: 'Kiran Thapa',
        email: 'Kiran@Example.com',
        password: 'StrongPassword123!',
        cityEn: 'Lalitpur',
        hospitalAreas: ['patan'],
        familiarHospitalsEn: ['Patan Hospital'],
        languagesEn: ['Nepali', 'English'],
        supportSkills: ['opd-registration'],
        availabilityEn: 'Available weekdays',
        bioEn: 'Calm local guide familiar with Patan Hospital OPD registration and queues.',
        acknowledgedNonMedicalPledge: true,
      });

      expect(res.user.role).toBe(Role.COMPANION);
      expect(res.profile.verificationStatus).toBe(CompanionVerificationStatus.PENDING);
      expect(mockTx.user.create).toHaveBeenCalledOnce();
    });

    it('omits gateCode and exposes zero medical fields in listAssignedVisits (Zero-PHI)', async () => {
      const mockDb = {
        companionProfile: { findUnique: vi.fn().mockResolvedValue(verifiedProfile) },
        companionVisitRequest: { findMany: vi.fn().mockResolvedValue([scheduledVisitRow]) },
      } as unknown as PrismaClient;

      const svc = new CompanionPortalService(mockDb);
      const visits = await svc.listAssignedVisits('usr-comp-1');

      expect(visits).toHaveLength(1);
      expect(visits[0].patientName).toBe('Ram Prasad Karki');
      expect(visits[0].stage).toBe('scheduled');
      expect('gateCode' in visits[0]).toBe(false);
      expect('documents' in visits[0]).toBe(false);
    });

    it('rejects wrong 4-digit Gate Handshake Code without revealing expected code', async () => {
      const mockDb = {
        companionProfile: { findUnique: vi.fn().mockResolvedValue(verifiedProfile) },
        companionVisitRequest: { findFirst: vi.fn().mockResolvedValue(scheduledVisitRow) },
      } as unknown as PrismaClient;

      const svc = new CompanionPortalService(mockDb);
      await expect(svc.verifyGateHandshake('usr-comp-1', 'visit-1', '1111')).rejects.toThrow(
        /Incorrect 4-digit Gate Handshake Code/i
      );
    });

    it('advances SCHEDULED -> MET_AT_GATE when correct 4-digit Gate Code is submitted', async () => {
      const verifiedRow = {
        ...scheduledVisitRow,
        stage: CompanionVisitStage.MET_AT_GATE,
        verifiedAt: new Date('2026-12-26T08:10:00Z'),
      };
      const mockDb = {
        companionProfile: { findUnique: vi.fn().mockResolvedValue(verifiedProfile) },
        companionVisitRequest: {
          findFirst: vi.fn().mockResolvedValue(scheduledVisitRow),
          update: vi.fn().mockResolvedValue(verifiedRow),
        },
      } as unknown as PrismaClient;

      const svc = new CompanionPortalService(mockDb);
      const result = await svc.verifyGateHandshake('usr-comp-1', 'visit-1', '4829');

      expect(result.stage).toBe('met-at-gate');
      expect(result.verifiedAt).toBeTruthy();
      expect('gateCode' in result).toBe(false);
    });

    it('blocks skipping directly from SCHEDULED to AT_OPD_LAB without Gate Handshake verification', async () => {
      const mockDb = {
        companionProfile: { findUnique: vi.fn().mockResolvedValue(verifiedProfile) },
        companionVisitRequest: { findFirst: vi.fn().mockResolvedValue(scheduledVisitRow) },
      } as unknown as PrismaClient;

      const svc = new CompanionPortalService(mockDb);
      await expect(
        svc.advanceVisitStage('usr-comp-1', 'visit-1', { nextStage: 'at-opd' })
      ).rejects.toThrow(/Gate Handshake Code verification is required/i);
    });

    it('requires safe handoff and non-medical boundary confirmation to mark RETURNED_SAFELY & COMPLETED', async () => {
      const atOpdRow = {
        ...scheduledVisitRow,
        stage: CompanionVisitStage.AT_OPD_LAB,
        verifiedAt: new Date('2026-12-26T08:10:00Z'),
      };
      const completedRow = {
        ...atOpdRow,
        stage: CompanionVisitStage.RETURNED_SAFELY,
        status: CompanionVisitStatus.COMPLETED,
        completedAt: new Date('2026-12-26T11:15:00Z'),
      };

      const mockTx = {
        companionVisitRequest: { update: vi.fn().mockResolvedValue(completedRow) },
        companionProfile: { update: vi.fn().mockResolvedValue({ ...verifiedProfile, completedVisits: 43 }) },
      };

      const mockDb = {
        companionProfile: { findUnique: vi.fn().mockResolvedValue(verifiedProfile) },
        companionVisitRequest: { findFirst: vi.fn().mockResolvedValue(atOpdRow) },
        $transaction: vi.fn().mockImplementation(async (cb: (tx: typeof mockTx) => unknown) => cb(mockTx)),
      } as unknown as PrismaClient;

      const svc = new CompanionPortalService(mockDb);

      await expect(
        svc.advanceVisitStage('usr-comp-1', 'visit-1', {
          nextStage: 'completed',
          confirmedSafeHandoff: true,
          confirmedNonMedicalBoundary: false,
        })
      ).rejects.toThrow(/safe patient handoff/i);

      const completed = await svc.advanceVisitStage('usr-comp-1', 'visit-1', {
        nextStage: 'completed',
        confirmedSafeHandoff: true,
        confirmedNonMedicalBoundary: true,
      });

      expect(completed.stage).toBe('completed');
      expect(completed.status).toBe('completed');
      expect(mockTx.companionProfile.update).toHaveBeenCalledWith({
        where: { id: 'comp-sita-01' },
        data: { completedVisits: { increment: 1 } },
      });
    });

    it('rejects cross-companion access (Anti-IDOR) when visit belongs to another companion', async () => {
      const mockDb = {
        companionProfile: { findUnique: vi.fn().mockResolvedValue(verifiedProfile) },
        companionVisitRequest: { findFirst: vi.fn().mockResolvedValue(null) },
      } as unknown as PrismaClient;

      const svc = new CompanionPortalService(mockDb);
      await expect(svc.verifyGateHandshake('usr-comp-1', 'visit-other', '4829')).rejects.toThrow(
        /Assigned visit not found/i
      );
    });

    it('blocks PENDING (unverified) companions from checking in to visits', async () => {
      const pendingProfile = {
        ...verifiedProfile,
        verificationStatus: CompanionVerificationStatus.PENDING,
      };
      const mockDb = {
        companionProfile: { findUnique: vi.fn().mockResolvedValue(pendingProfile) },
      } as unknown as PrismaClient;

      const svc = new CompanionPortalService(mockDb);
      await expect(svc.verifyGateHandshake('usr-comp-1', 'visit-1', '4829')).rejects.toThrow(
        /must be verified/i
      );
    });
  });
});
