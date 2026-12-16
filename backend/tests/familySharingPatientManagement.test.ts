// backend/tests/familySharingPatientManagement.test.ts
// MediVault AI — Family Sharing Management Checkpoint A: Patient Control & Security Hardening Suite
// Verifies all 25 mandated integration & adversarial security scenarios against real Express & PostgreSQL 16.

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import crypto from 'crypto';
import { createApp } from '../src/app';
import {
  prisma,
  Role,
  DocumentCategory,
  DocumentStatus,
  SharingPermissionLevel,
  SharingInvitationStatus,
  SharingGrantStatus,
  SharingAuditEventType,
} from '@medivault/database';
import { setAuthRepository, PrismaAuthRepository } from '../src/repositories/auth.repository';
import { hashPassword } from '../src/utils/security';
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from '../src/middleware/csrf';
import { resetAllRateLimiters } from '../src/middleware/rateLimiter';
import { EmailService } from '../src/services/email.service';

interface TestUser {
  id: string;
  fullName: string;
  email: string;
  cookies: string[];
  csrfToken: string;
}

describe.sequential(
  'MediVault AI — Family Sharing Management Checkpoint A: Backend Patient Control & Security Hardening',
  { timeout: 60000 },
  () => {
    let app: ReturnType<typeof createApp>;
    let patientA: TestUser;
    let patientB: TestUser;
    let unverifiedPatient: TestUser;
    let recipient1: TestUser;
    let recipient2: TestUser;

    const createdUserIds: string[] = [];

    let docA1Id: string;
    let docA2Id: string;
    let docA3Id: string;
    let docB1Id: string;

    const samplePdf = Buffer.from(
      '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000010 00000 n \ntrailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n100\n%%EOF\nCONFIDENTIAL CLINICAL BODY: HBA1C 6.8% CREATININE 1.1 MG/DL'
    );

    async function createTestUser(
      fullName: string,
      emailPrefix: string,
      emailVerified = true
    ): Promise<TestUser> {
      const password = 'VaultPatientMgmt123!';
      const passwordHash = await hashPassword(password);
      const email = `${emailPrefix}.${Date.now()}.${crypto.randomBytes(4).toString('hex')}@example.com`.toLowerCase();

      const user = await prisma.user.create({
        data: {
          fullName,
          email,
          passwordHash,
          role: Role.PATIENT,
          emailVerifiedAt: new Date(),
        },
      });

      createdUserIds.push(user.id);

      const loginRes = await request(app).post('/api/auth/login').send({
        email,
        password,
      });

      const cookies = (loginRes.headers['set-cookie'] as unknown as string[]) || [];
      let csrfToken = '';
      for (const cookie of cookies) {
        if (cookie.startsWith(`${CSRF_COOKIE_NAME}=`)) {
          csrfToken = cookie.split(';')[0].split('=')[1];
        }
      }

      if (!emailVerified) {
        await prisma.user.update({
          where: { id: user.id },
          data: { emailVerifiedAt: null },
        });
      }

      return { id: user.id, fullName, email, cookies, csrfToken };
    }

    async function createAndAcceptGrant(params: {
      patient: TestUser;
      recipient: TestUser;
      documentIds: string[];
      permissionLevel: SharingPermissionLevel;
      grantDurationDays?: number;
      relationship?: string;
    }): Promise<{ invitationId: string; grantId: string; rawToken: string }> {
      const invRes = await request(app)
        .post('/api/v1/sharing/invitations')
        .set('Cookie', params.patient.cookies)
        .set(CSRF_HEADER_NAME, params.patient.csrfToken)
        .send({
          recipientEmail: params.recipient.email,
          relationship: params.relationship || 'Brother',
          invitationNote: 'Sharing medical reports for family review.',
          documentIds: params.documentIds,
          permissionLevel: params.permissionLevel,
          grantDurationDays: params.grantDurationDays || 30,
          patientConsent: true,
        });

      expect(invRes.status).toBe(201);
      const rawToken = invRes.body.rawTokenForDev as string;
      const invitationId = invRes.body.invitation.id as string;

      const acceptRes = await request(app)
        .post('/api/v1/sharing/accept')
        .set('Cookie', params.recipient.cookies)
        .set(CSRF_HEADER_NAME, params.recipient.csrfToken)
        .send({ token: rawToken });

      expect(acceptRes.status).toBe(200);
      return {
        invitationId,
        grantId: acceptRes.body.grant.id as string,
        rawToken,
      };
    }

    beforeAll(async () => {
      setAuthRepository(new PrismaAuthRepository());
      app = createApp();
      resetAllRateLimiters();

      patientA = await createTestUser('Suman Poudel', 'cp.a.patient.a', true);
      patientB = await createTestUser('Anita Sharma', 'cp.a.patient.b', true);
      unverifiedPatient = await createTestUser('Unverified Patient', 'cp.a.unverified', false);
      recipient1 = await createTestUser('Bipul Poudel', 'cp.a.recipient.1', true);
      recipient2 = await createTestUser('Rita Poudel', 'cp.a.recipient.2', true);

      // Upload 3 documents for Patient A
      const up1 = await request(app)
        .post('/api/vault/upload')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .attach('file', samplePdf, 'cbc_report.pdf')
        .field('title', 'Complete Blood Count (CBC)')
        .field('category', DocumentCategory.LABORATORY_REPORT);
      expect(up1.status).toBe(201);
      docA1Id = up1.body.document.id;

      const up2 = await request(app)
        .post('/api/vault/upload')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .attach('file', samplePdf, 'chest_xray.pdf')
        .field('title', 'Chest X-Ray (PA View)')
        .field('category', DocumentCategory.IMAGING_REPORT);
      expect(up2.status).toBe(201);
      docA2Id = up2.body.document.id;

      const up3 = await request(app)
        .post('/api/vault/upload')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .attach('file', samplePdf, 'discharge_summary.pdf')
        .field('title', 'Hospital Discharge Summary')
        .field('category', DocumentCategory.DISCHARGE_SUMMARY);
      expect(up3.status).toBe(201);
      docA3Id = up3.body.document.id;

      // Upload 1 document for Patient B
      const upB = await request(app)
        .post('/api/vault/upload')
        .set('Cookie', patientB.cookies)
        .set(CSRF_HEADER_NAME, patientB.csrfToken)
        .attach('file', samplePdf, 'patient_b_rx.pdf')
        .field('title', 'Patient B Private Prescription')
        .field('category', DocumentCategory.PRESCRIPTION);
      expect(upB.status).toBe(201);
      docB1Id = upB.body.document.id;
    }, 60000);

    beforeEach(async () => {
      resetAllRateLimiters();
      EmailService.clearOutbox();
      if (createdUserIds.length > 0) {
        await prisma.familySharingAuditLog.deleteMany({
          where: { patientId: { in: createdUserIds } },
        });
        await prisma.familySharingDocumentGrant.deleteMany({
          where: { grant: { patientId: { in: createdUserIds } } },
        });
        await prisma.familySharingGrant.deleteMany({
          where: { patientId: { in: createdUserIds } },
        });
        await prisma.familySharingInvitationDocument.deleteMany({
          where: { invitation: { patientId: { in: createdUserIds } } },
        });
        await prisma.familySharingInvitation.deleteMany({
          where: { patientId: { in: createdUserIds } },
        });
      }
      // Ensure Patient A's documents are restored to ACTIVE if any test soft-deleted one
      const docIds = [docA1Id, docA2Id, docA3Id, docB1Id].filter(Boolean);
      if (docIds.length > 0) {
        await prisma.medicalDocument.updateMany({
          where: { id: { in: docIds } },
          data: { deletedAt: null, status: DocumentStatus.ACTIVE },
        });
      }
    });

    afterAll(async () => {
      if (createdUserIds.length > 0) {
        await prisma.familySharingAuditLog.deleteMany({
          where: { patientId: { in: createdUserIds } },
        });
        await prisma.familySharingDocumentGrant.deleteMany({
          where: { grant: { patientId: { in: createdUserIds } } },
        });
        await prisma.familySharingGrant.deleteMany({
          where: { patientId: { in: createdUserIds } },
        });
        await prisma.familySharingInvitationDocument.deleteMany({
          where: { invitation: { patientId: { in: createdUserIds } } },
        });
        await prisma.familySharingInvitation.deleteMany({
          where: { patientId: { in: createdUserIds } },
        });
        await prisma.documentStorageMetadata.deleteMany({
          where: { document: { ownerId: { in: createdUserIds } } },
        });
        await prisma.medicalDocument.deleteMany({
          where: { ownerId: { in: createdUserIds } },
        });
        await prisma.session.deleteMany({
          where: { userId: { in: createdUserIds } },
        });
        await prisma.user.deleteMany({
          where: { id: { in: createdUserIds } },
        });
      }
      await prisma.$disconnect();
    }, 60000);

    // =========================================================================
    // 01–05: PATIENT GRANT LISTING, HYDRATION, MULTI-GRANT & EXPIRATION
    // =========================================================================

    it('01. Patient lists their actual sharing grants', async () => {
      const { grantId } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        relationship: 'Brother',
      });

      const res = await request(app)
        .get('/api/v1/sharing/grants')
        .set('Cookie', patientA.cookies);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.grants).toHaveLength(1);
      expect(res.body.grants[0].id).toBe(grantId);
      expect(res.body.summary.activeGrantsCount).toBe(1);
      expect(res.body.pagination).toEqual({
        page: 1,
        limit: 20,
        total: 1,
        totalPages: 1,
      });
    });

    it('02. Another patient’s grants are never returned', async () => {
      await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
      });

      const { grantId: grantBId } = await createAndAcceptGrant({
        patient: patientB,
        recipient: recipient2,
        documentIds: [docB1Id],
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
      });

      const resA = await request(app)
        .get('/api/v1/sharing/grants')
        .set('Cookie', patientA.cookies);

      expect(resA.status).toBe(200);
      const returnedIds = resA.body.grants.map((g: { id: string }) => g.id);
      expect(returnedIds).not.toContain(grantBId);
      expect(resA.body.grants.every((g: { patientId: string }) => g.patientId === patientA.id)).toBe(true);
    });

    it('03. Recipient names and authorized documents are hydrated correctly', async () => {
      const { grantId } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id, docA2Id],
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        grantDurationDays: 30,
        relationship: 'Brother',
      });

      const res = await request(app)
        .get('/api/v1/sharing/grants')
        .set('Cookie', patientA.cookies);

      expect(res.status).toBe(200);
      const grant = res.body.grants.find((g: { id: string }) => g.id === grantId);
      expect(grant).toBeDefined();
      expect(grant.recipientUserId).toBe(recipient1.id);
      expect(grant.recipientName).toBe('Bipul Poudel');
      expect(grant.recipientEmail).toBe(recipient1.email);
      expect(grant.relationship).toBe('Brother');
      expect(grant.documentCount).toBe(2);
      expect(grant.documents).toHaveLength(2);
      expect(grant.documents.map((d: { title: string }) => d.title).sort()).toEqual([
        'Chest X-Ray (PA View)',
        'Complete Blood Count (CBC)',
      ]);
      expect(grant.availableActions).toEqual([
        'VIEW_ACCESS',
        'UPDATE_PERMISSION',
        'UPDATE_EXPIRATION',
        'REVOKE_GRANT',
      ]);
      expect(grant.actions.targetGrantId).toBe(grantId);
    });

    it('04. Independent grants for the same recipient remain distinct and are not flattened into one permission', async () => {
      const { grantId: grant1Id } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 90,
        relationship: 'Brother',
      });

      const { grantId: grant2Id } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id, docA2Id],
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        grantDurationDays: 7,
        relationship: 'Brother',
      });

      const res = await request(app)
        .get('/api/v1/sharing/grants')
        .set('Cookie', patientA.cookies);

      expect(res.status).toBe(200);
      expect(res.body.grants).toHaveLength(2);
      expect(res.body.recipients).toHaveLength(1);

      const recipientGroup = res.body.recipients[0];
      expect(recipientGroup.recipientUserId).toBe(recipient1.id);
      expect(recipientGroup.activeGrantsCount).toBe(2);
      expect(recipientGroup.totalGrantsCount).toBe(2);
      expect(recipientGroup.grants).toHaveLength(2);

      const g1 = recipientGroup.grants.find((g: { id: string }) => g.id === grant1Id);
      const g2 = recipientGroup.grants.find((g: { id: string }) => g.id === grant2Id);
      expect(g1.permissionLevel).toBe('VIEW_ONLY');
      expect(g1.actions.targetGrantId).toBe(grant1Id);
      expect(g2.permissionLevel).toBe('VIEW_AND_DOWNLOAD');
      expect(g2.actions.targetGrantId).toBe(grant2Id);
    });

    it('05. Expired grants cannot appear effectively active and are materialized to EXPIRED without recipient endpoint trigger', async () => {
      const { grantId } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 7,
      });

      // Backdate expiresAt in DB while leaving status = ACTIVE
      await prisma.familySharingGrant.update({
        where: { id: grantId },
        data: {
          status: SharingGrantStatus.ACTIVE,
          expiresAt: new Date(Date.now() - 60 * 1000),
        },
      });

      // Patient calls GET /api/v1/sharing/grants directly (without recipient opening Screen 06)
      const res = await request(app)
        .get('/api/v1/sharing/grants')
        .set('Cookie', patientA.cookies);

      expect(res.status).toBe(200);
      const grant = res.body.grants.find((g: { id: string }) => g.id === grantId);
      expect(grant).toBeDefined();
      expect(grant.status).toBe('EXPIRED');
      expect(grant.effectiveStatus).toBe('EXPIRED');
      expect(grant.persistedStatus).toBe('EXPIRED');
      expect(grant.isCurrentlyActive).toBe(false);
      expect(grant.availableActions).toEqual(['VIEW_ACCESS']);
      expect(grant.actions.canRevoke).toBe(false);
      expect(grant.actions.canUpdatePermission).toBe(false);

      // Verify PostgreSQL row was also updated to EXPIRED
      const dbGrant = await prisma.familySharingGrant.findUnique({ where: { id: grantId } });
      expect(dbGrant?.status).toBe(SharingGrantStatus.EXPIRED);
    });

    // =========================================================================
    // 06–09: INVITATION LISTING & CANCELLATION
    // =========================================================================

    it('06. Pending invitations list correctly with hydrated documents and zero active access', async () => {
      const pendingRes = await request(app)
        .post('/api/v1/sharing/invitations')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          recipientEmail: 'pending.cousin@example.com',
          relationship: 'Cousin',
          documentIds: [docA1Id],
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          grantDurationDays: 14,
          patientConsent: true,
        });
      expect(pendingRes.status).toBe(201);
      const pendingId = pendingRes.body.invitation.id;

      const listRes = await request(app)
        .get('/api/v1/sharing/invitations')
        .set('Cookie', patientA.cookies);

      expect(listRes.status).toBe(200);
      expect(listRes.body.success).toBe(true);
      expect(listRes.body.invitations).toHaveLength(1);

      const pendingItem = listRes.body.invitations.find((i: { id: string }) => i.id === pendingId);
      expect(pendingItem.status).toBe('PENDING');
      expect(pendingItem.isActiveAccess).toBe(false);
      expect(pendingItem.documents).toHaveLength(1);
      expect(pendingItem.documents[0].title).toBe('Complete Blood Count (CBC)');
      expect(pendingItem.availableActions).toEqual(['CANCEL_INVITATION', 'RESEND_INVITATION']);
    });

    it('07. Declined, cancelled, and expired invitations are represented correctly with decline metadata', async () => {
      // 1. Declined invitation
      const decInvRes = await request(app)
        .post('/api/v1/sharing/invitations')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          recipientEmail: recipient1.email,
          relationship: 'Brother',
          documentIds: [docA2Id],
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
          grantDurationDays: 30,
          patientConsent: true,
        });
      expect(decInvRes.status).toBe(201);
      const declinedId = decInvRes.body.invitation.id;

      await request(app)
        .post('/api/v1/sharing/decline')
        .set('Cookie', recipient1.cookies)
        .set(CSRF_HEADER_NAME, recipient1.csrfToken)
        .send({
          token: decInvRes.body.rawTokenForDev,
          reason: 'Already reviewed printed copy.',
        });

      // 2. Cancelled invitation
      const cancelInvRes = await request(app)
        .post('/api/v1/sharing/invitations')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          recipientEmail: 'cancelled.uncle@example.com',
          relationship: 'Uncle',
          documentIds: [docA1Id],
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          grantDurationDays: 14,
          patientConsent: true,
        });
      expect(cancelInvRes.status).toBe(201);
      const cancelledId = cancelInvRes.body.invitation.id;

      await request(app)
        .delete(`/api/v1/sharing/invitations/${cancelledId}`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken);

      // 3. Expired invitation
      const expInvRes = await request(app)
        .post('/api/v1/sharing/invitations')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          recipientEmail: 'expired.aunt@example.com',
          relationship: 'Aunt',
          documentIds: [docA3Id],
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          grantDurationDays: 30,
          patientConsent: true,
        });
      expect(expInvRes.status).toBe(201);
      const expiredId = expInvRes.body.invitation.id;

      await prisma.familySharingInvitation.update({
        where: { id: expiredId },
        data: { tokenExpiresAt: new Date(Date.now() - 3600 * 1000) },
      });

      const listRes = await request(app)
        .get('/api/v1/sharing/invitations')
        .set('Cookie', patientA.cookies);

      expect(listRes.status).toBe(200);
      expect(listRes.body.summary).toEqual({
        totalInvitations: 3,
        pendingCount: 0,
        acceptedCount: 0,
        declinedCount: 1,
        cancelledCount: 1,
        expiredCount: 1,
      });

      const declinedItem = listRes.body.invitations.find((i: { id: string }) => i.id === declinedId);
      expect(declinedItem.status).toBe('DECLINED');
      expect(declinedItem.recipientName).toBe('Bipul Poudel');
      expect(declinedItem.declineReason).toBe('Already reviewed printed copy.');
      expect(declinedItem.declinedAt).toBeTruthy();
      expect(declinedItem.isActiveAccess).toBe(false);
      expect(declinedItem.availableActions).toEqual([]);

      const cancelledItem = listRes.body.invitations.find((i: { id: string }) => i.id === cancelledId);
      expect(cancelledItem.status).toBe('CANCELLED');
      expect(cancelledItem.isActiveAccess).toBe(false);

      const expiredItem = listRes.body.invitations.find((i: { id: string }) => i.id === expiredId);
      expect(expiredItem.status).toBe('EXPIRED');
      expect(expiredItem.isActiveAccess).toBe(false);
      expect(expiredItem.availableActions).toEqual([]);
    });

    it('08. Patient can cancel their own pending invitation', async () => {
      const invRes = await request(app)
        .post('/api/v1/sharing/invitations')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          recipientEmail: recipient1.email,
          documentIds: [docA1Id],
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          grantDurationDays: 30,
          patientConsent: true,
        });
      expect(invRes.status).toBe(201);
      const invId = invRes.body.invitation.id;

      const selfCancel = await request(app)
        .delete(`/api/v1/sharing/invitations/${invId}`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken);
      expect(selfCancel.status).toBe(200);
      expect(selfCancel.body.success).toBe(true);

      const dbInv = await prisma.familySharingInvitation.findUnique({ where: { id: invId } });
      expect(dbInv?.status).toBe(SharingInvitationStatus.CANCELLED);
    });

    it('09. Unauthorized patient cannot cancel another patient’s invitation', async () => {
      const invRes = await request(app)
        .post('/api/v1/sharing/invitations')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          recipientEmail: recipient1.email,
          documentIds: [docA1Id],
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          grantDurationDays: 30,
          patientConsent: true,
        });
      expect(invRes.status).toBe(201);
      const invId = invRes.body.invitation.id;

      const crossCancel = await request(app)
        .delete(`/api/v1/sharing/invitations/${invId}`)
        .set('Cookie', patientB.cookies)
        .set(CSRF_HEADER_NAME, patientB.csrfToken);
      expect(crossCancel.status).toBe(404);

      const dbInv = await prisma.familySharingInvitation.findUnique({ where: { id: invId } });
      expect(dbInv?.status).toBe(SharingInvitationStatus.PENDING);
    });

    // =========================================================================
    // 10 & 11: GRANT REVOCATION & MULTI-GRANT ISOLATION
    // =========================================================================

    it('10. Patient can revoke a specific grant while cross-patient revocation is denied', async () => {
      const { grantId } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id],
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        grantDurationDays: 7,
      });

      const unauthorizedRevoke = await request(app)
        .post(`/api/v1/sharing/grants/${grantId}/revoke`)
        .set('Cookie', patientB.cookies)
        .set(CSRF_HEADER_NAME, patientB.csrfToken)
        .send({ reason: 'Unauthorized attempt' });
      expect(unauthorizedRevoke.status).toBe(404);

      const revokeRes = await request(app)
        .post(`/api/v1/sharing/grants/${grantId}/revoke`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({ reason: 'Consultation completed' });
      expect(revokeRes.status).toBe(200);

      const metaRes = await request(app)
        .get(`/api/v1/sharing/documents/${docA1Id}/metadata`)
        .set('Cookie', recipient1.cookies);
      expect(metaRes.status).toBe(403);
      expect(metaRes.body.error.code).toBe('SHARING_GRANT_REVOKED');
    });

    it('11. Revoking one grant preserves another independent valid grant for the same recipient', async () => {
      const { grantId: grant1Id } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id],
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        grantDurationDays: 7,
      });

      const { grantId: grant2Id } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 90,
      });

      const revokeRes = await request(app)
        .post(`/api/v1/sharing/grants/${grant1Id}/revoke`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({ reason: 'Removing download privilege' });
      expect(revokeRes.status).toBe(200);

      const listRes = await request(app)
        .get('/api/v1/sharing/grants')
        .set('Cookie', patientA.cookies);
      const g1 = listRes.body.grants.find((g: { id: string }) => g.id === grant1Id);
      const g2 = listRes.body.grants.find((g: { id: string }) => g.id === grant2Id);
      expect(g1.status).toBe('REVOKED');
      expect(g2.status).toBe('ACTIVE');

      const metaRes = await request(app)
        .get(`/api/v1/sharing/documents/${docA1Id}/metadata`)
        .set('Cookie', recipient1.cookies);
      expect(metaRes.status).toBe(200);
      expect(metaRes.body.document.canDownload).toBe(false);

      const dlRes = await request(app)
        .get(`/api/v1/sharing/documents/${docA1Id}/download`)
        .set('Cookie', recipient1.cookies);
      expect(dlRes.status).toBe(403);
      expect(dlRes.body.error.code).toBe('SHARING_PERMISSION_DENIED');
    });

    // =========================================================================
    // 12 & 13: PATIENT SHARING HISTORY & CROSS-PATIENT ISOLATION
    // =========================================================================

    it('12. Patient can review authorized sharing history with verified hash-chain continuity', async () => {
      const { grantId } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id],
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
      });

      await request(app)
        .get(`/api/v1/sharing/documents/${docA1Id}/metadata`)
        .set('Cookie', recipient1.cookies);

      const histResA = await request(app)
        .get('/api/v1/sharing/history')
        .set('Cookie', patientA.cookies);

      expect(histResA.status).toBe(200);
      expect(histResA.body.success).toBe(true);
      expect(histResA.body.chainIntegrity.verified).toBe(true);
      expect(histResA.body.chainIntegrity.verificationNote).toContain('external protected checkpoint');
      expect(histResA.body.events.length).toBeGreaterThanOrEqual(4);

      const actions = histResA.body.events.map((e: { action: string }) => e.action);
      expect(actions).toContain(SharingAuditEventType.INVITATION_CREATED);
      expect(actions).toContain(SharingAuditEventType.INVITATION_ACCEPTED);
      expect(actions).toContain(SharingAuditEventType.GRANT_ACTIVATED);
      expect(actions).toContain(SharingAuditEventType.DOCUMENT_ACCESSED);

      const ownGrantHistRes = await request(app)
        .get(`/api/v1/sharing/history?grantId=${grantId}`)
        .set('Cookie', patientA.cookies);
      expect(ownGrantHistRes.status).toBe(200);
      expect(ownGrantHistRes.body.events.length).toBeGreaterThanOrEqual(3);
    });

    it('13. Cross-patient history access is strictly denied', async () => {
      const { grantId: grantBId } = await createAndAcceptGrant({
        patient: patientB,
        recipient: recipient2,
        documentIds: [docB1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
      });

      const crossHistRes = await request(app)
        .get(`/api/v1/sharing/history?grantId=${grantBId}`)
        .set('Cookie', patientA.cookies);
      expect(crossHistRes.status).toBe(200);
      expect(crossHistRes.body.events).toHaveLength(0);
    });

    // =========================================================================
    // 14–17: GRANT MODIFICATIONS (PATCH /api/v1/sharing/grants/:id)
    // =========================================================================

    it('14. Permission downgrade (VIEW_AND_DOWNLOAD -> VIEW_ONLY) immediately blocks further downloads', async () => {
      const { grantId } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id],
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
      });

      // Download succeeds before downgrade
      const dlBefore = await request(app)
        .get(`/api/v1/sharing/documents/${docA1Id}/download`)
        .set('Cookie', recipient1.cookies);
      expect(dlBefore.status).toBe(200);

      // Patient downgrades grant to VIEW_ONLY
      const patchRes = await request(app)
        .patch(`/api/v1/sharing/grants/${grantId}`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          reason: 'Restricting to view-only after initial download.',
        });

      expect(patchRes.status).toBe(200);
      expect(patchRes.body.grant.permissionLevel).toBe('VIEW_ONLY');

      // Download is now immediately blocked (403 SHARING_PERMISSION_DENIED)
      const dlAfter = await request(app)
        .get(`/api/v1/sharing/documents/${docA1Id}/download`)
        .set('Cookie', recipient1.cookies);
      expect(dlAfter.status).toBe(403);
      expect(dlAfter.body.error.code).toBe('SHARING_PERMISSION_DENIED');

      // Metadata view remains allowed
      const metaAfter = await request(app)
        .get(`/api/v1/sharing/documents/${docA1Id}/metadata`)
        .set('Cookie', recipient1.cookies);
      expect(metaAfter.status).toBe(200);
      expect(metaAfter.body.document.canDownload).toBe(false);
    });

    it('15. Permission escalation requires valid ownership and explicit confirmExpansion: true policy', async () => {
      const { grantId } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
      });

      // 1. Cross-patient attempt rejected with 404
      const crossPatch = await request(app)
        .patch(`/api/v1/sharing/grants/${grantId}`)
        .set('Cookie', patientB.cookies)
        .set(CSRF_HEADER_NAME, patientB.csrfToken)
        .send({
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
          confirmExpansion: true,
        });
      expect(crossPatch.status).toBe(404);

      // 2. Escalation without confirmExpansion: true rejected with 400
      const unconfirmedUpgrade = await request(app)
        .patch(`/api/v1/sharing/grants/${grantId}`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        });
      expect(unconfirmedUpgrade.status).toBe(400);
      expect(unconfirmedUpgrade.body.error.code).toBe('SHARING_EXPANSION_CONFIRMATION_REQUIRED');

      // 3. Escalation with confirmExpansion: true succeeds and enables download
      const confirmedUpgrade = await request(app)
        .patch(`/api/v1/sharing/grants/${grantId}`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
          confirmExpansion: true,
          reason: 'Doctor requested printed copy.',
        });
      expect(confirmedUpgrade.status).toBe(200);
      expect(confirmedUpgrade.body.grant.permissionLevel).toBe('VIEW_AND_DOWNLOAD');

      const dlRes = await request(app)
        .get(`/api/v1/sharing/documents/${docA1Id}/download`)
        .set('Cookie', recipient1.cookies);
      expect(dlRes.status).toBe(200);
    });

    it('16. Expiration changes and forbidden field tampering are strictly validated', async () => {
      const { grantId } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
      });

      // 1. Past expiration rejected
      const pastExp = await request(app)
        .patch(`/api/v1/sharing/grants/${grantId}`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          expiresAt: new Date(Date.now() - 86400 * 1000).toISOString(),
        });
      expect(pastExp.status).toBe(400);
      expect(pastExp.body.error.code).toBe('SHARING_INVALID_EXPIRATION');

      // 2. Expiration > 365 days rejected
      const excessiveExp = await request(app)
        .patch(`/api/v1/sharing/grants/${grantId}`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          expiresAt: new Date(Date.now() + 400 * 86400 * 1000).toISOString(),
          confirmExpansion: true,
        });
      expect(excessiveExp.status).toBe(400);
      expect(excessiveExp.body.error.code).toBe('SHARING_INVALID_EXPIRATION');

      // 3. Attempting to alter recipientUserId or documentIds rejected by strict Zod schema
      const tamperAttempt = await request(app)
        .patch(`/api/v1/sharing/grants/${grantId}`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          recipientUserId: recipient2.id,
        });
      expect(tamperAttempt.status).toBe(400);

      // 4. Extending expiration with confirmExpansion: true succeeds
      const newFutureDate = new Date(Date.now() + 60 * 86400 * 1000).toISOString();
      const validExtend = await request(app)
        .patch(`/api/v1/sharing/grants/${grantId}`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          expiresAt: newFutureDate,
          confirmExpansion: true,
        });
      expect(validExtend.status).toBe(200);
      expect(validExtend.body.grant.expiresAt).toBe(newFutureDate);
    });

    it('17. Expired or revoked grants cannot silently reactivate via PATCH /grants/:id', async () => {
      const { grantId: revokedGrantId } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
      });

      await request(app)
        .post(`/api/v1/sharing/grants/${revokedGrantId}/revoke`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({ reason: 'Revoked' });

      const patchRevoked = await request(app)
        .patch(`/api/v1/sharing/grants/${revokedGrantId}`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          expiresAt: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
          confirmExpansion: true,
        });
      expect(patchRevoked.status).toBe(400);
      expect(patchRevoked.body.error.code).toBe('SHARING_GRANT_NOT_ACTIVE');

      // Expired grant
      const { grantId: expiredGrantId } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient2,
        documentIds: [docA2Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
      });
      await prisma.familySharingGrant.update({
        where: { id: expiredGrantId },
        data: { expiresAt: new Date(Date.now() - 3600 * 1000) },
      });

      const patchExpired = await request(app)
        .patch(`/api/v1/sharing/grants/${expiredGrantId}`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          expiresAt: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
          confirmExpansion: true,
        });
      expect(patchExpired.status).toBe(400);
      expect(patchExpired.body.error.code).toBe('SHARING_GRANT_NOT_ACTIVE');
    });

    // =========================================================================
    // 18 & 19: INVITATION RESEND (POST /api/v1/sharing/invitations/:id/resend)
    // =========================================================================

    it('18. Resend rotates tokenHash, invalidates previous token, and rejects non-pending invitations', async () => {
      const invRes = await request(app)
        .post('/api/v1/sharing/invitations')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          recipientEmail: recipient1.email,
          documentIds: [docA1Id],
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          grantDurationDays: 30,
          patientConsent: true,
        });
      expect(invRes.status).toBe(201);
      const invId = invRes.body.invitation.id;
      const oldToken = invRes.body.rawTokenForDev;

      // Patient resends invitation
      const resendRes = await request(app)
        .post(`/api/v1/sharing/invitations/${invId}/resend`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken);

      expect(resendRes.status).toBe(200);
      expect(resendRes.body.success).toBe(true);
      expect(resendRes.body.deliveryMode).toBe('DEV_OUTBOX_ONLY');
      const newToken = resendRes.body.rawTokenForDev;
      expect(newToken).toBeDefined();
      expect(newToken).not.toBe(oldToken);

      // Old token is immediately invalidated (400 SHARING_TOKEN_INVALID_OR_EXPIRED)
      const reviewOld = await request(app)
        .post('/api/v1/sharing/review')
        .set('Cookie', recipient1.cookies)
        .set(CSRF_HEADER_NAME, recipient1.csrfToken)
        .send({ token: oldToken });
      expect(reviewOld.status).toBe(400);
      expect(reviewOld.body.error.code).toBe('SHARING_TOKEN_INVALID_OR_EXPIRED');

      // New token works for review and acceptance
      const reviewNew = await request(app)
        .post('/api/v1/sharing/review')
        .set('Cookie', recipient1.cookies)
        .set(CSRF_HEADER_NAME, recipient1.csrfToken)
        .send({ token: newToken });
      expect(reviewNew.status).toBe(200);

      // Cancel invitation and verify cancelled invitation cannot be resent
      await request(app)
        .delete(`/api/v1/sharing/invitations/${invId}`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken);

      const resendCancelled = await request(app)
        .post(`/api/v1/sharing/invitations/${invId}/resend`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken);
      expect(resendCancelled.status).toBe(400);
      expect(resendCancelled.body.error.code).toBe('INVITATION_CANNOT_BE_RESENT');
    });

    it('19. Resend is rate-limited (max 3 per 15 min) and creates zero grants', async () => {
      const invRes = await request(app)
        .post('/api/v1/sharing/invitations')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          recipientEmail: recipient1.email,
          documentIds: [docA1Id],
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          grantDurationDays: 30,
          patientConsent: true,
        });
      expect(invRes.status).toBe(201);
      const invId = invRes.body.invitation.id;

      // 3 resends succeed
      for (let i = 1; i <= 3; i++) {
        const r = await request(app)
          .post(`/api/v1/sharing/invitations/${invId}/resend`)
          .set('Cookie', patientA.cookies)
          .set(CSRF_HEADER_NAME, patientA.csrfToken);
        expect(r.status).toBe(200);
      }

      // 4th resend is blocked by rate limiter (429)
      const fourth = await request(app)
        .post(`/api/v1/sharing/invitations/${invId}/resend`)
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken);
      expect(fourth.status).toBe(429);
      expect(fourth.body.error.code).toBe('SHARING_RESEND_RATE_LIMIT_EXCEEDED');

      // Zero grants created by resending
      const grantCount = await prisma.familySharingGrant.count({
        where: { invitationId: invId },
      });
      expect(grantCount).toBe(0);
    });

    // =========================================================================
    // 20: EMAIL VERIFICATION HARDENING (GAP-09)
    // =========================================================================

    it('20. Email verification checks are enforced consistently across all patient sharing endpoints', async () => {
      const endpoints: Array<{
        method: 'get' | 'post' | 'patch' | 'delete';
        path: string;
        body?: Record<string, unknown>;
      }> = [
        { method: 'get', path: '/api/v1/sharing/documents' },
        {
          method: 'post',
          path: '/api/v1/sharing/invitations',
          body: {
            recipientEmail: recipient1.email,
            documentIds: [docA1Id],
            permissionLevel: 'VIEW_ONLY',
            grantDurationDays: 30,
            patientConsent: true,
          },
        },
        { method: 'get', path: '/api/v1/sharing/invitations' },
        { method: 'post', path: `/api/v1/sharing/invitations/${crypto.randomUUID()}/resend` },
        { method: 'delete', path: `/api/v1/sharing/invitations/${crypto.randomUUID()}` },
        { method: 'get', path: '/api/v1/sharing/grants' },
        {
          method: 'patch',
          path: `/api/v1/sharing/grants/${crypto.randomUUID()}`,
          body: { permissionLevel: 'VIEW_ONLY' },
        },
        {
          method: 'post',
          path: `/api/v1/sharing/grants/${crypto.randomUUID()}/revoke`,
          body: { reason: 'Test' },
        },
        { method: 'get', path: '/api/v1/sharing/history' },
      ];

      for (const ep of endpoints) {
        let reqBuilder = request(app)[ep.method](ep.path).set('Cookie', unverifiedPatient.cookies);
        if (ep.method !== 'get') {
          reqBuilder = reqBuilder.set(CSRF_HEADER_NAME, unverifiedPatient.csrfToken);
        }
        if (ep.body) {
          reqBuilder = reqBuilder.send(ep.body);
        }
        const res = await reqBuilder;
        expect(res.status).toBe(403);
        expect(res.body.error.code).toBe('AUTH_EMAIL_UNVERIFIED');
      }
    });

    // =========================================================================
    // 21 & 22: INVITATION ACCEPTANCE DOCUMENT REVALIDATION (GAP-10)
    // =========================================================================

    it('21. Deleted document cannot be accepted through an old invitation; zero partial grants created', async () => {
      // Patient creates invitation sharing 2 documents (docA1Id and docA2Id)
      const invRes = await request(app)
        .post('/api/v1/sharing/invitations')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          recipientEmail: recipient1.email,
          documentIds: [docA1Id, docA2Id],
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          grantDurationDays: 30,
          patientConsent: true,
        });
      expect(invRes.status).toBe(201);
      const invId = invRes.body.invitation.id;
      const rawToken = invRes.body.rawTokenForDev;

      // Patient soft-deletes ONE of the two documents (docA2Id) before acceptance
      await prisma.medicalDocument.update({
        where: { id: docA2Id },
        data: {
          deletedAt: new Date(),
          status: DocumentStatus.DELETED,
        },
      });

      // Recipient attempts to accept the invitation -> rejected with 400 SHARING_DOCUMENTS_UNAVAILABLE
      const acceptRes = await request(app)
        .post('/api/v1/sharing/accept')
        .set('Cookie', recipient1.cookies)
        .set(CSRF_HEADER_NAME, recipient1.csrfToken)
        .send({ token: rawToken });

      expect(acceptRes.status).toBe(400);
      expect(acceptRes.body.error.code).toBe('SHARING_DOCUMENTS_UNAVAILABLE');

      // Zero grants created (no partial activation!)
      const grantCount = await prisma.familySharingGrant.count({
        where: { invitationId: invId },
      });
      expect(grantCount).toBe(0);

      // Invitation status rolled back to PENDING
      const dbInv = await prisma.familySharingInvitation.findUnique({ where: { id: invId } });
      expect(dbInv?.status).toBe(SharingInvitationStatus.PENDING);
    });

    it('22. Concurrent acceptance and document soft-deletion is race-safe', async () => {
      const invRes = await request(app)
        .post('/api/v1/sharing/invitations')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          recipientEmail: recipient1.email,
          documentIds: [docA3Id],
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
          grantDurationDays: 30,
          patientConsent: true,
        });
      expect(invRes.status).toBe(201);
      const rawToken = invRes.body.rawTokenForDev;

      // Fire document soft-deletion and invitation acceptance concurrently
      const [, acceptRes] = await Promise.all([
        prisma.medicalDocument.update({
          where: { id: docA3Id },
          data: {
            deletedAt: new Date(),
            status: DocumentStatus.DELETED,
          },
        }),
        request(app)
          .post('/api/v1/sharing/accept')
          .set('Cookie', recipient1.cookies)
          .set(CSRF_HEADER_NAME, recipient1.csrfToken)
          .send({ token: rawToken }),
      ]);

      // Regardless of whether soft-delete won before or right after accept, recipient MUST NOT have access to deleted docA3Id
      if (acceptRes.status === 400) {
        expect(acceptRes.body.error.code).toBe('SHARING_DOCUMENTS_UNAVAILABLE');
      } else {
        expect(acceptRes.status).toBe(200);
      }

      const metaRes = await request(app)
        .get(`/api/v1/sharing/documents/${docA3Id}/metadata`)
        .set('Cookie', recipient1.cookies);
      expect(metaRes.status).toBe(404);
      expect(metaRes.body.error.code).toBe('SHARING_DOCUMENT_UNAVAILABLE');
    });

    // =========================================================================
    // 23–25: AUTHENTICATION, CSRF & ZERO SECRET/PHI LEAKAGE
    // =========================================================================

    it('23. Missing authentication is denied (401)', async () => {
      const unauthGrants = await request(app).get('/api/v1/sharing/grants');
      expect(unauthGrants.status).toBe(401);

      const unauthInvitations = await request(app).get('/api/v1/sharing/invitations');
      expect(unauthInvitations.status).toBe(401);

      const unauthHistory = await request(app).get('/api/v1/sharing/history');
      expect(unauthHistory.status).toBe(401);

      const unauthPatch = await request(app)
        .patch(`/api/v1/sharing/grants/${crypto.randomUUID()}`)
        .send({ permissionLevel: 'VIEW_ONLY' });
      expect(unauthPatch.status).toBe(401);
    });

    it('24. Missing CSRF is denied for mutations (403)', async () => {
      const noCsrfResend = await request(app)
        .post(`/api/v1/sharing/invitations/${crypto.randomUUID()}/resend`)
        .set('Cookie', patientA.cookies);
      expect(noCsrfResend.status).toBe(403);

      const noCsrfPatch = await request(app)
        .patch(`/api/v1/sharing/grants/${crypto.randomUUID()}`)
        .set('Cookie', patientA.cookies)
        .send({ permissionLevel: 'VIEW_ONLY' });
      expect(noCsrfPatch.status).toBe(403);

      const noCsrfRevoke = await request(app)
        .post(`/api/v1/sharing/grants/${crypto.randomUUID()}/revoke`)
        .set('Cookie', patientA.cookies);
      expect(noCsrfRevoke.status).toBe(403);
    });

    it('25. No sensitive medical data, encryption keys, storage keys, or token hashes leak through patient management DTOs', async () => {
      const { rawToken } = await createAndAcceptGrant({
        patient: patientA,
        recipient: recipient1,
        documentIds: [docA1Id],
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
      });

      const [grantsRes, invRes, histRes] = await Promise.all([
        request(app).get('/api/v1/sharing/grants').set('Cookie', patientA.cookies),
        request(app).get('/api/v1/sharing/invitations').set('Cookie', patientA.cookies),
        request(app).get('/api/v1/sharing/history').set('Cookie', patientA.cookies),
      ]);

      const combinedPayload = JSON.stringify({
        grants: grantsRes.body,
        invitations: invRes.body,
        history: histRes.body,
      });

      expect(combinedPayload).not.toContain('CONFIDENTIAL CLINICAL BODY');
      expect(combinedPayload).not.toContain('HBA1C 6.8%');
      expect(combinedPayload).not.toContain(rawToken);
      expect(combinedPayload).not.toContain('tokenHash');
      expect(combinedPayload).not.toContain('encryptedDek');
      expect(combinedPayload).not.toContain('dekNonce');
      expect(combinedPayload).not.toContain('fileAuthTag');
      expect(combinedPayload).not.toContain('storageKey');
      expect(combinedPayload).not.toContain('passwordHash');
    });
  }
);
