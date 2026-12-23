// backend/tests/hyperlocalAndSafety.test.ts
// MediVault AI — 3 km Haversine Hyperlocal Dispatch, Atomic Accept & 4-Layer Safety Auto-Freeze Tests

import { describe, it, expect, vi } from 'vitest';
import {
  CompanionIncidentCategory,
  CompanionIncidentSeverity,
  CompanionVerificationStatus,
  CompanionVisitStage,
  CompanionVisitStatus,
  PrismaClient,
} from '@medivault/database';
import { haversineDistanceKm, estimateNepalTravelMinutes } from '../src/utils/geo';
import { CompanionPortalService } from '../src/services/companionPortal.service';
import { CompanionsService } from '../src/services/companions.service';

describe('MediVault AI — 3 km Hyperlocal Dispatch & 4-Layer Safety Safeguards Suite', () => {
  it('1. computes accurate Haversine distance for Biratnagar (1.1 km) vs Kathmandu (240+ km)', () => {
    // Traffic Chowk Biratnagar -> Koshi Hospital Biratnagar
    const brtDist = haversineDistanceKm(26.4565, 87.2745, 26.459, 87.2852);
    expect(brtDist).toBeGreaterThan(0.5);
    expect(brtDist).toBeLessThan(2.0);
    expect(estimateNepalTravelMinutes(brtDist)).toBeLessThanOrEqual(10);

    // Biratnagar -> TUTH Kathmandu
    const ktmDist = haversineDistanceKm(26.4565, 87.2745, 27.7379, 85.3319);
    expect(ktmDist).toBeGreaterThan(200);
  });

  it('2. filters OPEN nearby requests strictly within 3 km in Biratnagar, omits gateCode, and masks patient surname', async () => {
    const biratnagarCompanion = {
      id: 'comp-sunita-brt-05',
      userId: 'usr-sunita',
      badgeCode: 'MV-COMP-024',
      nameEn: 'Sunita Rajbanshi',
      nameNe: 'सुनिता राजवंशी',
      gender: 'female',
      initials: 'SR',
      avatarBg: '#E6F2EB',
      avatarText: '#075D30',
      cityEn: 'Traffic Chowk, Biratnagar',
      cityNe: 'ट्राफिक चोक, विराटनगर',
      baseLat: 26.4565,
      baseLng: 87.2745,
      serviceRadiusKm: 3.0,
      isOnline: true,
      fixedFeeNpr: 450,
      verificationTagEn: 'MediVault OPCR Cleared',
      verificationTagNe: 'मेडिभल्ट प्रमाणित',
      hospitalAreas: ['biratnagar'],
      familiarHospitalsEn: ['Koshi Hospital'],
      familiarHospitalsNe: ['कोशी अस्पताल'],
      languagesEn: ['Nepali', 'Maithili'],
      languagesNe: ['नेपाली', 'मैथिली'],
      supportSkills: ['opd-registration'],
      completedVisits: 28,
      verificationStatus: CompanionVerificationStatus.VERIFIED,
      nationalIdVerified: true,
      backgroundCheckedAt: new Date(),
      availabilityEn: 'Online now',
      availabilityNe: 'अहिले अनलाइन',
      bioEn: 'Local Biratnagar companion',
      bioNe: 'विराटनगर सहयोगी',
      credentialsEn: [],
      credentialsNe: [],
    };

    const openKoshiVisit = {
      id: 'visit-brt-1',
      patientId: 'pat-1',
      companionId: null,
      cityEn: 'Biratnagar',
      cityNe: 'विराटनगर',
      pickupLat: 26.459,
      pickupLng: 87.2852,
      searchRadiusKm: 3.0,
      hospitalEn: 'Koshi Hospital, Biratnagar',
      hospitalNe: 'कोशी अस्पताल, विराटनगर',
      visitDate: '2026-12-26',
      timeSlotEn: 'Morning (8:00 AM – 11:30 AM)',
      timeSlotNe: 'बिहान (८:०० – ११:३० बजे)',
      meetingPoint: 'Koshi Main OPD Gate',
      supportNeeds: ['opd-registration'],
      gateCode: '9182',
      stage: CompanionVisitStage.SCHEDULED,
      shareStatusWithFamily: true,
      status: CompanionVisitStatus.OPEN,
      verifiedAt: null,
      completedAt: null,
      createdAt: new Date(),
      patient: { fullName: 'Hari Prasad Koirala' },
    };

    const openKathmanduVisit = {
      ...openKoshiVisit,
      id: 'visit-ktm-1',
      cityEn: 'Kathmandu',
      pickupLat: 27.7379,
      pickupLng: 85.3319,
      hospitalEn: 'TUTH Teaching Hospital',
    };

    const mockDb = {
      companionProfile: { findUnique: vi.fn().mockResolvedValue(biratnagarCompanion) },
      patientBlockedCompanion: { findMany: vi.fn().mockResolvedValue([]) },
      companionVisitRequest: {
        findMany: vi.fn().mockResolvedValue([openKoshiVisit, openKathmanduVisit]),
      },
    } as unknown as PrismaClient;

    const svc = new CompanionPortalService(mockDb);
    const nearby = await svc.listNearbyOpenRequests('usr-sunita');

    expect(nearby).toHaveLength(1);
    expect(nearby[0].id).toBe('visit-brt-1');
    expect(nearby[0].patientName).toBe('Hari K.');
    expect(nearby[0].distanceKm).toBeLessThanOrEqual(3.0);
    expect('gateCode' in nearby[0]).toBe(false);
  });

  it('3. enforces atomic first-accept-wins (throws 409 Conflict if another companion already accepted)', async () => {
    const companion = {
      id: 'comp-sunita-brt-05',
      userId: 'usr-sunita',
      baseLat: 26.4565,
      baseLng: 87.2745,
      serviceRadiusKm: 3.0,
      isOnline: true,
      verificationStatus: CompanionVerificationStatus.VERIFIED,
    };

    const mockTx = {
      companionVisitRequest: {
        updateMany: vi.fn().mockResolvedValue({ count: 0 }),
      },
    };

    const mockDb = {
      companionProfile: { findUnique: vi.fn().mockResolvedValue(companion) },
      companionVisitRequest: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'visit-brt-1',
          patientId: 'pat-1',
          pickupLat: 26.459,
          pickupLng: 87.2852,
          searchRadiusKm: 3.0,
        }),
      },
      patientBlockedCompanion: { findFirst: vi.fn().mockResolvedValue(null) },
      $transaction: vi.fn().mockImplementation(async (cb: (tx: typeof mockTx) => unknown) => cb(mockTx)),
    } as unknown as PrismaClient;

    const svc = new CompanionPortalService(mockDb);
    await expect(svc.acceptNearbyRequest('usr-sunita', 'visit-brt-1')).rejects.toThrow(
      /already accepted/i
    );
  });

  it('4. immediately auto-suspends companion (SUSPENDED + offline), cancels active visit, blocks future matching, and returns Nepal Police 100 evidence summary on THEFT report', async () => {
    const visitWithCompanion = {
      id: 'visit-brt-99',
      patientId: 'pat-1',
      companionId: 'comp-prakash-brt-06',
      hospitalEn: 'Koshi Hospital, Biratnagar',
      meetingPoint: 'Main OPD Gate',
      visitDate: '2026-12-26',
      status: CompanionVisitStatus.UPCOMING,
      verifiedAt: new Date('2026-12-26T08:15:00Z'),
      companion: {
        id: 'comp-prakash-brt-06',
        nameEn: 'Prakash Dahal',
        badgeCode: 'MV-COMP-019',
        safetyFlagCount: 0,
      },
    };

    const mockTx = {
      companionProfile: { update: vi.fn().mockResolvedValue({}) },
      patientBlockedCompanion: { upsert: vi.fn().mockResolvedValue({}) },
      companionVisitRequest: { update: vi.fn().mockResolvedValue({}) },
      companionSafetyIncident: {
        create: vi.fn().mockResolvedValue({
          id: 'inc-theft-12345678',
          category: CompanionIncidentCategory.THEFT_OR_MISSING_VALUABLES,
          severity: CompanionIncidentSeverity.CRITICAL,
          createdAt: new Date('2026-12-26T11:45:00Z'),
        }),
      },
    };

    const mockDb = {
      companionVisitRequest: { findFirst: vi.fn().mockResolvedValue(visitWithCompanion) },
      $transaction: vi.fn().mockImplementation(async (cb: (tx: typeof mockTx) => unknown) => cb(mockTx)),
    } as unknown as PrismaClient;

    const svc = new CompanionsService(mockDb);
    const report = await svc.reportSafetyIncident('pat-1', 'visit-brt-99', {
      category: CompanionIncidentCategory.THEFT_OR_MISSING_VALUABLES,
      description: 'Companion took my wallet on the way back and switched off phone.',
      isSosTrigger: false,
      blockCompanion: true,
    });

    expect(report.severity).toBe(CompanionIncidentSeverity.CRITICAL);
    expect(report.autoSuspendedCompanion).toBe(true);
    expect(report.visitCancelled).toBe(true);
    expect(report.policeEvidenceSummary.nepalEmergencyContacts.police).toBe('100');
    expect(report.policeEvidenceSummary.companionBadgeCode).toBe('MV-COMP-019');
    expect(mockTx.companionProfile.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'comp-prakash-brt-06' },
        data: expect.objectContaining({
          verificationStatus: CompanionVerificationStatus.SUSPENDED,
          isOnline: false,
        }),
      })
    );
    expect(mockTx.patientBlockedCompanion.upsert).toHaveBeenCalledOnce();
  });

  it('5. locks out SUSPENDED companions from viewing or accepting nearby requests (403)', async () => {
    const suspendedProfile = {
      id: 'comp-bad-1',
      userId: 'usr-bad',
      verificationStatus: CompanionVerificationStatus.SUSPENDED,
      isOnline: false,
      suspensionReason: 'Auto-suspended due to THEFT_OR_MISSING_VALUABLES safety report.',
    };

    const mockDb = {
      companionProfile: { findUnique: vi.fn().mockResolvedValue(suspendedProfile) },
    } as unknown as PrismaClient;

    const svc = new CompanionPortalService(mockDb);
    await expect(svc.listNearbyOpenRequests('usr-bad')).rejects.toThrow(/suspended/i);
    await expect(svc.acceptNearbyRequest('usr-bad', 'visit-brt-1')).rejects.toThrow(/suspended/i);
  });
});
