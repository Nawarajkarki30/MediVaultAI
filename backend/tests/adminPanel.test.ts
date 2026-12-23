// backend/tests/adminPanel.test.ts
// MediVault AI — Zero-PHI Trust & Safety Admin Backend Security & Workflow Tests

import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import {
  CompanionIncidentCategory,
  CompanionIncidentSeverity,
  CompanionIncidentStatus,
  CompanionVerificationStatus,
  PrismaClient,
} from '@medivault/database';
import { createApp } from '../src/app';
import { AdminService } from '../src/services/admin.service';

describe('MediVault AI — Zero-PHI Trust & Safety Admin Backend Suite', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('HTTP Route Fail-Closed Auth Guards', () => {
    it('rejects unauthenticated GET /api/v1/admin/overview with 401', async () => {
      const res = await request(app).get('/api/v1/admin/overview');
      expect(res.status).toBe(401);
    });

    it('rejects unauthenticated GET /api/v1/admin/companions with 401', async () => {
      const res = await request(app).get('/api/v1/admin/companions');
      expect(res.status).toBe(401);
    });

    it('rejects unauthenticated GET /api/v1/admin/incidents with 401', async () => {
      const res = await request(app).get('/api/v1/admin/incidents');
      expect(res.status).toBe(401);
    });

    it('rejects unauthenticated PATCH /api/v1/admin/companions/c1/verify with 401', async () => {
      const res = await request(app).patch('/api/v1/admin/companions/c1/verify').send({});
      expect(res.status).toBe(401);
    });
  });

  describe('AdminService Verification, Adjudication & Audit Integrity', () => {
    const pendingCompanion = {
      id: 'comp-pending-01',
      badgeCode: 'MV-COMP-108',
      nameEn: 'Kiran Thapa',
      nameNe: 'किरण थापा',
      verificationStatus: CompanionVerificationStatus.PENDING,
      nationalIdVerified: false,
      backgroundCheckedAt: null,
      suspensionReason: null,
    };

    it('blocks approving a companion unless BOTH Citizenship ID and OPCR Police Clearance are confirmed', async () => {
      const mockDb = {
        companionProfile: { findUnique: vi.fn().mockResolvedValue(pendingCompanion) },
      } as unknown as PrismaClient;

      const svc = new AdminService(mockDb);
      await expect(
        svc.verifyOrSuspendCompanion('admin-1', 'comp-pending-01', {
          decision: 'APPROVE',
          citizenshipVerified: true,
          opcrCleared: false,
          justification: 'Checked citizenship only',
        })
      ).rejects.toThrow(/Citizenship ID and Nepal Police OPCR clearance/i);
    });

    it('approves a PENDING companion and creates a SHA-256 sealed AdminAuditEvent', async () => {
      const mockTx = {
        companionProfile: {
          update: vi.fn().mockResolvedValue({
            ...pendingCompanion,
            verificationStatus: CompanionVerificationStatus.VERIFIED,
            nationalIdVerified: true,
          }),
        },
        adminAuditEvent: {
          create: vi.fn().mockImplementation(async ({ data }) => ({
            id: 'aud-1',
            ...data,
          })),
        },
      };

      const mockDb = {
        companionProfile: { findUnique: vi.fn().mockResolvedValue(pendingCompanion) },
        $transaction: vi.fn().mockImplementation(async (cb: (tx: typeof mockTx) => unknown) => cb(mockTx)),
      } as unknown as PrismaClient;

      const svc = new AdminService(mockDb);
      const res = await svc.verifyOrSuspendCompanion('admin-1', 'comp-pending-01', {
        decision: 'APPROVE',
        citizenshipVerified: true,
        opcrCleared: true,
        justification: 'Verified Morang Citizenship #4219 and Nepal Police OPCR #99201.',
      });

      expect(res.companion.verificationStatus).toBe(CompanionVerificationStatus.VERIFIED);
      expect(res.auditEvent.action).toBe('COMPANION_APPROVED');
      expect(res.auditEvent.integrityHash).toMatch(/^[a-f0-9]{64}$/);
    });

    it('suspends a companion with mandatory written justification and forces isOnline=false', async () => {
      const mockTx = {
        companionProfile: {
          update: vi.fn().mockResolvedValue({
            ...pendingCompanion,
            verificationStatus: CompanionVerificationStatus.SUSPENDED,
            suspensionReason: 'OPCR document mismatch',
          }),
        },
        adminAuditEvent: {
          create: vi.fn().mockImplementation(async ({ data }) => ({
            id: 'aud-2',
            ...data,
          })),
        },
      };

      const mockDb = {
        companionProfile: { findUnique: vi.fn().mockResolvedValue(pendingCompanion) },
        $transaction: vi.fn().mockImplementation(async (cb: (tx: typeof mockTx) => unknown) => cb(mockTx)),
      } as unknown as PrismaClient;

      const svc = new AdminService(mockDb);
      const res = await svc.verifyOrSuspendCompanion('admin-1', 'comp-pending-01', {
        decision: 'SUSPEND',
        justification: 'OPCR document reference could not be verified.',
      });

      expect(res.companion.verificationStatus).toBe(CompanionVerificationStatus.SUSPENDED);
      expect(mockTx.companionProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ isOnline: false }),
        })
      );
    });

    it('sorts safety incidents CRITICAL -> HIGH -> MEDIUM and strips PHI', async () => {
      const mockDb = {
        companionSafetyIncident: {
          findMany: vi.fn().mockResolvedValue([
            {
              id: 'inc-med-1',
              visitId: 'v1',
              companionId: 'c1',
              category: CompanionIncidentCategory.LATE_OR_NO_SHOW,
              severity: CompanionIncidentSeverity.MEDIUM,
              description: 'Arrived 20 minutes late.',
              isSosTrigger: false,
              autoSuspendedCompanion: false,
              status: CompanionIncidentStatus.OPEN,
              resolvedAt: null,
              createdAt: new Date('2026-12-23T12:00:00Z'),
              companion: { id: 'c1', nameEn: 'Bikash', badgeCode: 'MV-COMP-031', verificationStatus: 'VERIFIED' },
              visit: { id: 'v1', hospitalEn: 'Patan Hospital', meetingPoint: 'Main Gate', visitDate: '2026-12-23', verifiedAt: null },
            },
            {
              id: 'inc-crit-1',
              visitId: 'v2',
              companionId: 'c2',
              category: CompanionIncidentCategory.THEFT_OR_MISSING_VALUABLES,
              severity: CompanionIncidentSeverity.CRITICAL,
              description: 'Wallet missing and phone switched off.',
              isSosTrigger: true,
              autoSuspendedCompanion: true,
              status: CompanionIncidentStatus.OPEN,
              resolvedAt: null,
              createdAt: new Date('2026-12-23T10:00:00Z'),
              companion: { id: 'c2', nameEn: 'Prakash', badgeCode: 'MV-COMP-019', verificationStatus: 'SUSPENDED' },
              visit: { id: 'v2', hospitalEn: 'Koshi Hospital', meetingPoint: 'OPD Gate', visitDate: '2026-12-23', verifiedAt: new Date() },
            },
          ]),
        },
      } as unknown as PrismaClient;

      const svc = new AdminService(mockDb);
      const list = await svc.listSafetyIncidents();

      expect(list).toHaveLength(2);
      expect(list[0].severity).toBe(CompanionIncidentSeverity.CRITICAL);
      expect(list[1].severity).toBe(CompanionIncidentSeverity.MEDIUM);
      expect('documents' in list[0]).toBe(false);
    });

    it('adjudicates CRITICAL incident with RESOLVED_BAN and logs SHA-256 audit event', async () => {
      const mockTx = {
        companionSafetyIncident: {
          update: vi.fn().mockResolvedValue({
            id: 'inc-crit-1',
            status: CompanionIncidentStatus.RESOLVED_BAN,
            resolvedAt: new Date(),
          }),
        },
        companionProfile: { update: vi.fn().mockResolvedValue({}) },
        adminAuditEvent: {
          create: vi.fn().mockImplementation(async ({ data }) => ({
            id: 'aud-ban-1',
            ...data,
          })),
        },
      };

      const mockDb = {
        companionSafetyIncident: {
          findUnique: vi.fn().mockResolvedValue({
            id: 'inc-crit-1',
            companionId: 'c2',
            companion: { id: 'c2', badgeCode: 'MV-COMP-019' },
          }),
        },
        $transaction: vi.fn().mockImplementation(async (cb: (tx: typeof mockTx) => unknown) => cb(mockTx)),
      } as unknown as PrismaClient;

      const svc = new AdminService(mockDb);
      const res = await svc.resolveSafetyIncident('admin-1', 'inc-crit-1', {
        status: 'RESOLVED_BAN',
        resolutionNote: 'Confirmed theft report escalated to Nepal Police Morang desk.',
      });

      expect(res.incident.status).toBe(CompanionIncidentStatus.RESOLVED_BAN);
      expect(res.auditEvent.action).toBe('INCIDENT_RESOLVED_BAN');
      expect(res.auditEvent.integrityHash).toMatch(/^[a-f0-9]{64}$/);
      expect(mockTx.companionProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'c2' },
          data: expect.objectContaining({
            verificationStatus: CompanionVerificationStatus.SUSPENDED,
            isOnline: false,
          }),
        })
      );
    });
  });
});
