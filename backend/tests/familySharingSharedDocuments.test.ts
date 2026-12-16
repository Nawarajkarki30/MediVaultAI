// backend/tests/familySharingSharedDocuments.test.ts
// MediVault AI — Screen 06 Checkpoint 2: Recipient Shared Documents & Multi-Grant Gateway Suite
// 20 Comprehensive Security & Integration Scenarios

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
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

interface TestUser {
  id: string;
  email: string;
  fullName: string;
  cookies: string[];
  csrfToken: string;
}

describe.sequential(
  'MediVault AI — Screen 06 Checkpoint 2: Shared Documents & Multi-Grant Gateway',
  { timeout: 35000 },
  () => {
    let app: ReturnType<typeof createApp>;
    let patientA: TestUser;
    let patientB: TestUser;
    let recipient: TestUser;
    let otherRecipient: TestUser;
    let unverifiedRecipient: TestUser;
    const createdUserIds: string[] = [];

    let patientADoc1Id: string; // CBC Lab Report
    let patientADoc2Id: string; // Chest X-Ray
    let patientADoc3Id: string; // Discharge Summary
    let patientBDoc1Id: string; // Patient B private document

    let activeViewOnlyGrantId: string;
    let activeDownloadGrantId: string;
    let multiGrantDocId: string;

    const samplePdf = Buffer.from(
      '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000010 00000 n \ntrailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n100\n%%EOF\nSYNTHETIC MEDICAL TEST DATA FOR SCREEN 06'
    );

    async function createTestUser(
      fullName: string,
      emailPrefix: string,
      emailVerified = true
    ): Promise<TestUser> {
      const password = 'SharedVaultPass123!';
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

      const loginRes = await request(app).post('/api/auth/login').send({ email, password });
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

      return { id: user.id, email, fullName, cookies, csrfToken };
    }

    beforeAll(async () => {
      setAuthRepository(new PrismaAuthRepository());
      app = createApp();
      resetAllRateLimiters();

      // 1. Create Patient A and Patient B
      patientA = await createTestUser('Suman Poudel', 'patient.a');
      patientB = await createTestUser('Asha Poudel', 'patient.b');

      // 2. Create Recipients
      recipient = await createTestUser('Rita Poudel', 'recipient.rita', true);
      otherRecipient = await createTestUser('Other Stranger', 'stranger.other', true);
      unverifiedRecipient = await createTestUser('Unverified Recipient', 'recipient.unverified', false);

      // 3. Upload Patient A documents
      const up1 = await request(app)
        .post('/api/vault/upload')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .attach('file', samplePdf, 'cbc_lab_report.pdf')
        .field('title', 'CBC Lab Report')
        .field('category', DocumentCategory.LABORATORY_REPORT);
      expect(up1.status).toBe(201);
      patientADoc1Id = up1.body.document.id;

      const up2 = await request(app)
        .post('/api/vault/upload')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .attach('file', samplePdf, 'chest_xray_pa.pdf')
        .field('title', 'Chest X-Ray (PA View)')
        .field('category', DocumentCategory.IMAGING_REPORT);
      expect(up2.status).toBe(201);
      patientADoc2Id = up2.body.document.id;

      const up3 = await request(app)
        .post('/api/vault/upload')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .attach('file', samplePdf, 'discharge_summary.pdf')
        .field('title', 'Discharge Summary')
        .field('category', DocumentCategory.DISCHARGE_SUMMARY);
      expect(up3.status).toBe(201);
      patientADoc3Id = up3.body.document.id;

      // 4. Upload Patient B private document
      const upB = await request(app)
        .post('/api/vault/upload')
        .set('Cookie', patientB.cookies)
        .set(CSRF_HEADER_NAME, patientB.csrfToken)
        .attach('file', samplePdf, 'patient_b_oncology.pdf')
        .field('title', 'Patient B Oncology Scan')
        .field('category', DocumentCategory.IMAGING_REPORT);
      expect(upB.status).toBe(201);
      patientBDoc1Id = upB.body.document.id;

      // 5. Establish baseline grants for recipient:
      // Grant 1: Patient A shares Doc 1 (CBC Lab Report) with VIEW_ONLY for 30 days
      const inv1 = await prisma.familySharingInvitation.create({
        data: {
          patientId: patientA.id,
          recipientEmail: recipient.email,
          relationship: 'Brother',
          tokenHash: crypto.createHash('sha256').update(`token1_${Date.now()}`).digest('hex'),
          tokenExpiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
          grantDurationDays: 30,
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          status: SharingInvitationStatus.ACCEPTED,
          acceptedAt: new Date(),
          acceptedByUserId: recipient.id,
          documents: {
            create: [{ documentId: patientADoc1Id }],
          },
        },
      });

      const g1 = await prisma.familySharingGrant.create({
        data: {
          patientId: patientA.id,
          recipientUserId: recipient.id,
          invitationId: inv1.id,
          status: SharingGrantStatus.ACTIVE,
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          relationship: 'Brother',
          expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000),
          documents: {
            create: [{ documentId: patientADoc1Id }],
          },
        },
      });
      activeViewOnlyGrantId = g1.id;

      // Grant 2: Patient A shares Doc 2 (Chest X-Ray) with VIEW_AND_DOWNLOAD for 24 days
      const inv2 = await prisma.familySharingInvitation.create({
        data: {
          patientId: patientA.id,
          recipientEmail: recipient.email,
          relationship: 'Brother',
          tokenHash: crypto.createHash('sha256').update(`token2_${Date.now()}`).digest('hex'),
          tokenExpiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
          grantDurationDays: 24,
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
          status: SharingInvitationStatus.ACCEPTED,
          acceptedAt: new Date(),
          acceptedByUserId: recipient.id,
          documents: {
            create: [{ documentId: patientADoc2Id }],
          },
        },
      });

      const g2 = await prisma.familySharingGrant.create({
        data: {
          patientId: patientA.id,
          recipientUserId: recipient.id,
          invitationId: inv2.id,
          status: SharingGrantStatus.ACTIVE,
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
          relationship: 'Brother',
          expiresAt: new Date(Date.now() + 24 * 24 * 3600 * 1000),
          documents: {
            create: [{ documentId: patientADoc2Id }],
          },
        },
      });
      activeDownloadGrantId = g2.id;
    }, 45000);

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
    });

    // --------------------------------------------------------------------------
    // 01. Recipient sees only authorized documents
    // --------------------------------------------------------------------------
    it('01. should return only explicitly authorized shared documents for the recipient', async () => {
      const res = await request(app)
        .get('/api/v1/sharing/shared-documents')
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.documents).toBeInstanceOf(Array);
      expect(res.body.documents.length).toBe(2);

      const docIds = res.body.documents.map((d: any) => d.documentId);
      expect(docIds).toContain(patientADoc1Id);
      expect(docIds).toContain(patientADoc2Id);
    });

    // --------------------------------------------------------------------------
    // 02. Other patients' documents are absent
    // --------------------------------------------------------------------------
    it("02. should never expose other patients' private unshared documents", async () => {
      const res = await request(app)
        .get('/api/v1/sharing/shared-documents')
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(200);
      const docIds = res.body.documents.map((d: any) => d.documentId);
      expect(docIds).not.toContain(patientBDoc1Id);
      expect(docIds).not.toContain(patientADoc3Id); // Doc 3 unshared
    });

    // --------------------------------------------------------------------------
    // 03. Unauthenticated requests denied
    // --------------------------------------------------------------------------
    it('03. should reject unauthenticated requests with 401 Unauthorized', async () => {
      const res = await request(app).get('/api/v1/sharing/shared-documents');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    // --------------------------------------------------------------------------
    // 04. Client-supplied recipient identity ignored
    // --------------------------------------------------------------------------
    it('04. should strictly derive recipient from server session and ignore client-supplied recipient IDs', async () => {
      const res = await request(app)
        .get(`/api/v1/sharing/shared-documents?recipientUserId=${otherRecipient.id}&recipientId=${otherRecipient.id}`)
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(200);
      // Documents still belong to logged-in recipient, not otherRecipient
      const docIds = res.body.documents.map((d: any) => d.documentId);
      expect(docIds).toContain(patientADoc1Id);
    });

    // --------------------------------------------------------------------------
    // 05. View-only download denied
    // --------------------------------------------------------------------------
    it('05. should deny download when grant permission is VIEW_ONLY with 403 SHARING_PERMISSION_DENIED', async () => {
      const res = await request(app)
        .get(`/api/v1/sharing/documents/${patientADoc1Id}/download`)
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(403);
      const errCode = res.body?.error?.code || res.body?.code;
      expect(errCode).toBe('SHARING_PERMISSION_DENIED');
    });

    // --------------------------------------------------------------------------
    // 06. View-and-download permitted
    // --------------------------------------------------------------------------
    it('06. should permit verified attachment download when grant permission is VIEW_AND_DOWNLOAD', async () => {
      const res = await request(app)
        .get(`/api/v1/sharing/documents/${patientADoc2Id}/download`)
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(200);
      expect(res.headers['content-disposition']).toContain('attachment');
      expect(res.body).toBeDefined();
    });

    // --------------------------------------------------------------------------
    // 07. Expired grant denied
    // --------------------------------------------------------------------------
    it('07. should deny access when grant has expired with 403 SHARING_GRANT_EXPIRED', async () => {
      // Create an expired grant for patientADoc3Id
      const invExpired = await prisma.familySharingInvitation.create({
        data: {
          patientId: patientA.id,
          recipientEmail: recipient.email,
          tokenHash: crypto.createHash('sha256').update(`token_exp_${Date.now()}`).digest('hex'),
          tokenExpiresAt: new Date(Date.now() - 24 * 3600 * 1000),
          grantDurationDays: 1,
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
          status: SharingInvitationStatus.ACCEPTED,
          acceptedAt: new Date(Date.now() - 48 * 3600 * 1000),
          acceptedByUserId: recipient.id,
          documents: { create: [{ documentId: patientADoc3Id }] },
        },
      });

      await prisma.familySharingGrant.create({
        data: {
          patientId: patientA.id,
          recipientUserId: recipient.id,
          invitationId: invExpired.id,
          status: SharingGrantStatus.EXPIRED,
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
          expiresAt: new Date(Date.now() - 24 * 3600 * 1000), // Expired yesterday
          documents: { create: [{ documentId: patientADoc3Id }] },
        },
      });

      const res = await request(app)
        .get(`/api/v1/sharing/documents/${patientADoc3Id}/download`)
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(403);
      const errCode = res.body?.error?.code || res.body?.code;
      expect(errCode).toBe('SHARING_GRANT_EXPIRED');
    });

    // --------------------------------------------------------------------------
    // 08. Revoked grant denied
    // --------------------------------------------------------------------------
    it('08. should deny access when grant has been revoked with 403 SHARING_GRANT_REVOKED', async () => {
      // Create a revoked grant
      const invRev = await prisma.familySharingInvitation.create({
        data: {
          patientId: patientA.id,
          recipientEmail: recipient.email,
          tokenHash: crypto.createHash('sha256').update(`token_rev_${Date.now()}`).digest('hex'),
          tokenExpiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
          grantDurationDays: 30,
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
          status: SharingInvitationStatus.ACCEPTED,
          acceptedAt: new Date(),
          acceptedByUserId: recipient.id,
          documents: { create: [{ documentId: patientADoc3Id }] },
        },
      });

      const revokedGrant = await prisma.familySharingGrant.create({
        data: {
          patientId: patientA.id,
          recipientUserId: recipient.id,
          invitationId: invRev.id,
          status: SharingGrantStatus.REVOKED,
          revokedAt: new Date(),
          revokedReason: 'Testing revocation',
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
          expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000),
          documents: { create: [{ documentId: patientADoc3Id }] },
        },
      });

      const res = await request(app)
        .get(`/api/v1/sharing/documents/${patientADoc3Id}/download`)
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(403);
      const errCode = res.body?.error?.code || res.body?.code;
      expect(errCode).toBe('SHARING_GRANT_REVOKED');

      // Cleanup this temporary grant
      await prisma.familySharingDocumentGrant.deleteMany({ where: { grantId: revokedGrant.id } });
      await prisma.familySharingGrant.delete({ where: { id: revokedGrant.id } });
    });

    // --------------------------------------------------------------------------
    // 09. Deleted document unavailable
    // --------------------------------------------------------------------------
    it('09. should return 404 SHARING_DOCUMENT_UNAVAILABLE when patient soft-deletes the document', async () => {
      // Temporarily soft-delete patientADoc1Id
      await prisma.medicalDocument.update({
        where: { id: patientADoc1Id },
        data: { deletedAt: new Date() },
      });

      const res = await request(app)
        .get(`/api/v1/sharing/documents/${patientADoc1Id}/metadata`)
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(404);
      const errCode = res.body?.error?.code || res.body?.code;
      expect(errCode).toBe('SHARING_DOCUMENT_UNAVAILABLE');

      // Restore document
      await prisma.medicalDocument.update({
        where: { id: patientADoc1Id },
        data: { deletedAt: null },
      });
    });

    // --------------------------------------------------------------------------
    // 10. Multi-grant: Active grant overrides unrelated expired grant false denial
    // --------------------------------------------------------------------------
    it('10. should allow active grant to override unrelated expired grant and prevent false denial', async () => {
      // Patient A re-shares patientADoc3Id with active VIEW_ONLY grant for 15 days
      const invActive = await prisma.familySharingInvitation.create({
        data: {
          patientId: patientA.id,
          recipientEmail: recipient.email,
          tokenHash: crypto.createHash('sha256').update(`token_ovr_${Date.now()}`).digest('hex'),
          tokenExpiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
          grantDurationDays: 15,
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          status: SharingInvitationStatus.ACCEPTED,
          acceptedAt: new Date(),
          acceptedByUserId: recipient.id,
          documents: { create: [{ documentId: patientADoc3Id }] },
        },
      });

      await prisma.familySharingGrant.create({
        data: {
          patientId: patientA.id,
          recipientUserId: recipient.id,
          invitationId: invActive.id,
          status: SharingGrantStatus.ACTIVE,
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          expiresAt: new Date(Date.now() + 15 * 24 * 3600 * 1000),
          documents: { create: [{ documentId: patientADoc3Id }] },
        },
      });

      // Metadata request should succeed under active grant despite the expired grant existing for patientADoc3Id
      const res = await request(app)
        .get(`/api/v1/sharing/documents/${patientADoc3Id}/metadata`)
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.document.id).toBe(patientADoc3Id);
    });

    // --------------------------------------------------------------------------
    // 11. Multi-grant: Active download grant authorizes download when view-only coexists
    // --------------------------------------------------------------------------
    it('11. should allow independent active download grant to authorize download when view-only grant coexists', async () => {
      // Add a VIEW_AND_DOWNLOAD grant for patientADoc1Id (which already has an active VIEW_ONLY grant)
      const invDl = await prisma.familySharingInvitation.create({
        data: {
          patientId: patientA.id,
          recipientEmail: recipient.email,
          tokenHash: crypto.createHash('sha256').update(`token_dl_${Date.now()}`).digest('hex'),
          tokenExpiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
          grantDurationDays: 10,
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
          status: SharingInvitationStatus.ACCEPTED,
          acceptedAt: new Date(),
          acceptedByUserId: recipient.id,
          documents: { create: [{ documentId: patientADoc1Id }] },
        },
      });

      await prisma.familySharingGrant.create({
        data: {
          patientId: patientA.id,
          recipientUserId: recipient.id,
          invitationId: invDl.id,
          status: SharingGrantStatus.ACTIVE,
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
          expiresAt: new Date(Date.now() + 10 * 24 * 3600 * 1000),
          documents: { create: [{ documentId: patientADoc1Id }] },
        },
      });

      // Even though Grant 1 is VIEW_ONLY, the new Grant authorizes download!
      const res = await request(app)
        .get(`/api/v1/sharing/documents/${patientADoc1Id}/download`)
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(200);
      expect(res.headers['content-disposition']).toContain('attachment');
    });

    // --------------------------------------------------------------------------
    // 12. Permission transition & nextPermissionTransition calculation
    // --------------------------------------------------------------------------
    it('12. should calculate accurate permission downgrade and transition info when download expires before view-only', async () => {
      // PatientADoc1Id has:
      // Grant 1: VIEW_ONLY for 30 days
      // Grant 3: VIEW_AND_DOWNLOAD for 10 days
      const res = await request(app)
        .get('/api/v1/sharing/shared-documents')
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(200);
      const doc1 = res.body.documents.find((d: any) => d.documentId === patientADoc1Id);
      expect(doc1).toBeDefined();
      expect(doc1.effectivePermission).toBe('VIEW_AND_DOWNLOAD');
      expect(doc1.canDownload).toBe(true);
      expect(doc1.nextPermissionTransition).toBeDefined();
      expect(doc1.nextPermissionTransition.transitionTo).toBe('VIEW_ONLY');
      expect(new Date(doc1.nextPermissionTransition.transitionAt).getTime()).toBeLessThan(
        new Date(doc1.metadataExpiresAt).getTime()
      );
    });

    // --------------------------------------------------------------------------
    // 13. Revocation of one grant preserves another independent valid grant
    // --------------------------------------------------------------------------
    it('13. should preserve access when one grant is revoked but another independent grant remains valid', async () => {
      // Patient A revokes the 10-day VIEW_AND_DOWNLOAD grant for patientADoc1Id
      const dlGrant = await prisma.familySharingGrant.findFirst({
        where: {
          recipientUserId: recipient.id,
          permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
          documents: { some: { documentId: patientADoc1Id } },
        },
      });
      expect(dlGrant).toBeDefined();

      await prisma.familySharingGrant.update({
        where: { id: dlGrant!.id },
        data: { status: SharingGrantStatus.REVOKED, revokedAt: new Date() },
      });

      // Download should now be denied
      const dlRes = await request(app)
        .get(`/api/v1/sharing/documents/${patientADoc1Id}/download`)
        .set('Cookie', recipient.cookies);
      expect(dlRes.status).toBe(403);
      expect(dlRes.body?.error?.code || dlRes.body?.code).toBe('SHARING_PERMISSION_DENIED');

      // BUT metadata access should still succeed under the 30-day VIEW_ONLY grant!
      const metaRes = await request(app)
        .get(`/api/v1/sharing/documents/${patientADoc1Id}/metadata`)
        .set('Cookie', recipient.cookies);
      expect(metaRes.status).toBe(200);
      expect(metaRes.body.document.id).toBe(patientADoc1Id);
    });

    // --------------------------------------------------------------------------
    // 14. No privilege or expiration combining
    // --------------------------------------------------------------------------
    it('14. should never combine privileges and expirations across grants into unauthorized combinations', async () => {
      // Ensure that for patientADoc1Id (now active VIEW_ONLY for 30d), download is strictly forbidden
      const res = await request(app)
        .get('/api/v1/sharing/shared-documents')
        .set('Cookie', recipient.cookies);

      const doc1 = res.body.documents.find((d: any) => d.documentId === patientADoc1Id);
      expect(doc1.effectivePermission).toBe('VIEW_ONLY');
      expect(doc1.canDownload).toBe(false);
      expect(doc1.downloadExpiresAt).toBeNull();
    });

    // --------------------------------------------------------------------------
    // 15. Search/filter cannot enumerate unauthorized documents
    // --------------------------------------------------------------------------
    it('15. should prevent search or filter parameters from enumerating unauthorized records', async () => {
      // Search for Patient B's Oncology keyword
      const res = await request(app)
        .get('/api/v1/sharing/shared-documents?search=Oncology')
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(200);
      expect(res.body.documents.length).toBe(0);
      expect(res.body.pagination.total).toBe(0);
    });

    // --------------------------------------------------------------------------
    // 16. Summary metrics exclude unauthorized data
    // --------------------------------------------------------------------------
    it('16. should calculate accurate summary metrics excluding unauthorized or unrelated data', async () => {
      const res = await request(app)
        .get('/api/v1/sharing/shared-documents')
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(200);
      expect(res.body.summary).toBeDefined();
      expect(res.body.summary.totalAccessibleDocuments).toBe(3); // Doc 1, Doc 2, Doc 3
      expect(res.body.summary.totalSharingMembers).toBe(1); // Patient A
      expect(res.body.sharingMembers[0].patientName).toBe(patientA.fullName);
      expect(res.body.summary.accessTypesCount.viewOnly).toBeGreaterThanOrEqual(1);
      expect(res.body.summary.earliestExpiryDays).toBeGreaterThan(0);
    });

    // --------------------------------------------------------------------------
    // 17. Pagination and invalid parameters handled safely
    // --------------------------------------------------------------------------
    it('17. should reject invalid pagination and filter parameters with 400 Bad Request', async () => {
      const resInvalidStatus = await request(app)
        .get('/api/v1/sharing/shared-documents?status=INVALID_STATUS')
        .set('Cookie', recipient.cookies);
      expect(resInvalidStatus.status).toBe(400);

      const resInvalidLimit = await request(app)
        .get('/api/v1/sharing/shared-documents?limit=100') // max is 50
        .set('Cookie', recipient.cookies);
      expect(resInvalidLimit.status).toBe(400);
    });

    // --------------------------------------------------------------------------
    // 18. No encryption keys or clinical content exposed in list responses
    // --------------------------------------------------------------------------
    it('18. should never expose cryptographic keys, raw nonces, or decrypted clinical content in list responses', async () => {
      const res = await request(app)
        .get('/api/v1/sharing/shared-documents')
        .set('Cookie', recipient.cookies);

      expect(res.status).toBe(200);
      const strResponse = JSON.stringify(res.body);

      expect(strResponse).not.toContain('encryptedDek');
      expect(strResponse).not.toContain('dekNonce');
      expect(strResponse).not.toContain('dekAuthTag');
      expect(strResponse).not.toContain('fileNonce');
      expect(strResponse).not.toContain('fileAuthTag');
      expect(strResponse).not.toContain('masterKek');
      expect(strResponse).not.toContain('SYNTHETIC MEDICAL TEST DATA');
    });

    // --------------------------------------------------------------------------
    // 19. Download audit identifies actual authorizing grant
    // --------------------------------------------------------------------------
    it('19. should record the exact authorizing grant ID in chained audit logs upon document access', async () => {
      // Download patientADoc2Id (authorized by activeDownloadGrantId)
      const res = await request(app)
        .get(`/api/v1/sharing/documents/${patientADoc2Id}/download`)
        .set('Cookie', recipient.cookies);
      expect(res.status).toBe(200);

      // Verify audit log has grantId = activeDownloadGrantId
      const auditLog = await prisma.familySharingAuditLog.findFirst({
        where: {
          patientId: patientA.id,
          actorUserId: recipient.id,
          documentId: patientADoc2Id,
          action: SharingAuditEventType.DOCUMENT_ACCESSED,
        },
        orderBy: { timestamp: 'desc' },
      });

      expect(auditLog).toBeDefined();
      expect(auditLog!.grantId).toBe(activeDownloadGrantId);
    });

    // --------------------------------------------------------------------------
    // 20. Existing Screens 04 and 05 remain operational (regression)
    // --------------------------------------------------------------------------
    it('20. should verify existing Screens 04 and 05 endpoints remain 100% operational', async () => {
      // Step 1: Patient A creates invitation for unverifiedRecipient (Screen 04)
      const createRes = await request(app)
        .post('/api/v1/sharing/invitations')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          recipientEmail: unverifiedRecipient.email,
          relationship: 'Friend',
          documentIds: [patientADoc1Id],
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          grantDurationDays: 14,
          patientConsent: true,
        });

      expect(createRes.status).toBe(201);
      const rawToken = createRes.body.rawTokenForDev;
      expect(rawToken).toBeDefined();

      // Step 2: Unverified recipient attempts review -> blocked with 403 (Screen 05 Checkpoint 2)
      const reviewUnverified = await request(app)
        .post('/api/v1/sharing/review')
        .set('Cookie', unverifiedRecipient.cookies)
        .set(CSRF_HEADER_NAME, unverifiedRecipient.csrfToken)
        .send({ token: rawToken });
      expect(reviewUnverified.status).toBe(403);

      // Verify email and retry review -> 200 OK
      await prisma.user.update({
        where: { id: unverifiedRecipient.id },
        data: { emailVerifiedAt: new Date() },
      });

      const reviewVerified = await request(app)
        .post('/api/v1/sharing/review')
        .set('Cookie', unverifiedRecipient.cookies)
        .set(CSRF_HEADER_NAME, unverifiedRecipient.csrfToken)
        .send({ token: rawToken });
      expect(reviewVerified.status).toBe(200);
      expect(reviewVerified.body.invitation.inviterName).toBe(patientA.fullName);
    });
  }
);

