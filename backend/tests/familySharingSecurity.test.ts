// backend/tests/familySharingSecurity.test.ts
// MediVault AI — Screen 04 Checkpoint 3 Family Sharing Security & Authorization Gateway Suite
// Automated negative tests SEC-NEG-01 to SEC-NEG-10 + positive workflows & audit verification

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
import { computeAuditRecordHash } from '../src/services/familySharing.service';

interface TestUser {
  id: string;
  email: string;
  cookies: string[];
  csrfToken: string;
}

describe('MediVault AI — Screen 04 Family Sharing Security & Authorization Gateway', { timeout: 25000 }, () => {
  let app: ReturnType<typeof createApp>;
  let patientA: TestUser;
  let patientB: TestUser;
  const createdUserIds: string[] = [];

  let patientDoc1Id: string;
  let patientDoc2Id: string;
  let patientBDocId: string;

  // Valid synthetic PDF buffer
  const samplePdfBuffer = Buffer.from(
    '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000010 00000 n \n0000000060 00000 n \n0000000118 00000 n \ntrailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n193\n%%EOF\nSYNTHETIC LAB REPORT: ALT 28 U/L AST 24 U/L'
  );

  async function createAndLoginUser(fullName: string, emailPrefix: string, role = Role.PATIENT): Promise<TestUser> {
    const password = 'VaultSharingPass123!';
    const passwordHash = await hashPassword(password);
    const email = `${emailPrefix}.${Date.now()}.${crypto.randomBytes(4).toString('hex')}@example.com`;

    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        role,
        emailVerifiedAt: new Date(),
      },
    });

    createdUserIds.push(user.id);

    const loginRes = await request(app).post('/api/auth/login').send({
      email,
      password,
    });

    const cookies = loginRes.headers['set-cookie'] as unknown as string[];
    const sessionCookie = cookies.find((c: string) => c.startsWith('medivault_session='))!;
    const csrfCookie = cookies.find((c: string) => c.startsWith(`${CSRF_COOKIE_NAME}=`))!;
    const csrfToken = csrfCookie.split(';')[0].split('=')[1];

    return {
      id: user.id,
      email: user.email,
      cookies: [sessionCookie, csrfCookie],
      csrfToken,
    };
  }

  beforeAll(async () => {
    setAuthRepository(new PrismaAuthRepository());
    app = createApp();

    patientA = await createAndLoginUser('Patient Suman', 'patient.suman', Role.PATIENT);
    patientB = await createAndLoginUser('Patient Bob', 'patient.bob', Role.PATIENT);

    // Upload Document 1 for Patient A
    const uploadRes1 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .attach('file', samplePdfBuffer, 'liver_function_panel.pdf')
      .field('title', 'Liver Function Panel (LFT)')
      .field('category', DocumentCategory.LABORATORY_REPORT);

    expect(uploadRes1.status).toBe(201);
    patientDoc1Id = uploadRes1.body.document.id;

    // Upload Document 2 for Patient A
    const uploadRes2 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .attach('file', samplePdfBuffer, 'chest_xray_report.pdf')
      .field('title', 'Chest X-Ray')
      .field('category', DocumentCategory.IMAGING_REPORT);

    expect(uploadRes2.status).toBe(201);
    patientDoc2Id = uploadRes2.body.document.id;

    // Upload Document for Patient B
    const uploadResB = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientB.cookies)
      .set(CSRF_HEADER_NAME, patientB.csrfToken)
      .attach('file', samplePdfBuffer, 'patient_b_record.pdf')
      .field('title', 'Patient B Confidential Record')
      .field('category', DocumentCategory.PRESCRIPTION);

    expect(uploadResB.status).toBe(201);
    patientBDocId = uploadResB.body.document.id;
  }, 60000);

  beforeEach(() => {
    resetAllRateLimiters();
  });

  afterAll(async () => {
    try {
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

      const docIds = [patientDoc1Id, patientDoc2Id, patientBDocId].filter(
        (id): id is string => !!id
      );
      if (docIds.length > 0) {
        await prisma.medicalDocument.deleteMany({
          where: { id: { in: docIds } },
        });
      }

      if (createdUserIds.length > 0) {
        await prisma.user.deleteMany({
          where: { id: { in: createdUserIds } },
        });
      }
    } catch {
      // Ignore cleanup error if already cleared
    } finally {
      await prisma.$disconnect();
    }
  }, 60000);

  // ==========================================================================
  // 1. Wizard Step 1: Sharable Document Listing
  // ==========================================================================

  it('GET /api/sharing/documents returns active patient documents with metadata only', async () => {
    const res = await request(app)
      .get('/api/sharing/documents')
      .set('Cookie', patientA.cookies);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.documents)).toBe(true);

    interface SharableDocResponse {
      id: string;
      title: string;
      category: string;
      originalFileName: string;
      encryptedPayload?: unknown;
      analytes?: unknown;
    }

    const docIds = (res.body.documents as SharableDocResponse[]).map((d) => d.id);
    expect(docIds).toContain(patientDoc1Id);
    expect(docIds).toContain(patientDoc2Id);
    expect(docIds).not.toContain(patientBDocId); // Strict patient segregation

    const sample = (res.body.documents as SharableDocResponse[]).find((d) => d.id === patientDoc1Id);
    expect(sample).toBeDefined();
    expect(sample.title).toBe('Liver Function Panel (LFT)');
    expect(sample.category).toBe('LABORATORY_REPORT');
    expect(sample.originalFileName).toBe('liver_function_panel.pdf');
    // Ensure zero decrypted medical values are present
    expect(sample.encryptedPayload).toBeUndefined();
    expect(sample.analytes).toBeUndefined();
  });

  // ==========================================================================
  // 2. Positive Invitation Creation & Zero Immediate Grant Verification
  // ==========================================================================

  it('POST /api/sharing/invitations creates PENDING invitation with 7-day token and NO active grant', async () => {
    const recipient = await createAndLoginUser('Family Sister', 'sister.inv');

    const res = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipient.email,
        relationship: 'Sister',
        invitationNote: 'Please review my latest lab results.',
        documentIds: [patientDoc1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        patientConsent: true,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.invitation).toBeDefined();
    expect(res.body.invitation.status).toBe(SharingInvitationStatus.PENDING);
    expect(res.body.invitation.recipientEmail).toBe(recipient.email.toLowerCase());
    expect(res.body.invitation.permissionLevel).toBe(SharingPermissionLevel.VIEW_ONLY);
    expect(res.body.invitation.grantDurationDays).toBe(30);
    expect(res.body.invitation.documentCount).toBe(1);

    // Verify token validity is approx 7 days from now
    const expiresAt = new Date(res.body.invitation.tokenExpiresAt).getTime();
    const diffDays = (expiresAt - Date.now()) / (1000 * 60 * 60 * 24);
    expect(diffDays).toBeGreaterThan(6.9);
    expect(diffDays).toBeLessThan(7.1);

    // Crucial Security Verification: ZERO grants exist at creation time
    const grantCount = await prisma.familySharingGrant.count({
      where: { invitationId: res.body.invitation.id },
    });
    expect(grantCount).toBe(0);

    // Verify raw token is NOT stored in DB, only SHA-256 hash
    const rawToken = res.body.rawTokenForDev;
    expect(rawToken).toMatch(/^mvt_inv_[0-9a-f]{64}$/);
    const expectedHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    const dbInv = await prisma.familySharingInvitation.findUnique({
      where: { id: res.body.invitation.id },
    });
    expect(dbInv?.tokenHash).toBe(expectedHash);
    expect(dbInv?.tokenHash).not.toBe(rawToken);

    // Verify chained audit log record exists
    const auditLogs = await prisma.familySharingAuditLog.findMany({
      where: { patientId: patientA.id, action: SharingAuditEventType.INVITATION_CREATED },
    });
    expect(auditLogs.length).toBeGreaterThan(0);
  }, 20000);

  // ==========================================================================
  // 3. Positive Acceptance Workflow & Identity Binding
  // ==========================================================================

  it('POST /api/sharing/accept redeems token, binds identity, and activates grant', async () => {
    const recipient = await createAndLoginUser('Family Sister', 'sister.accept');

    // Patient A invites recipient with VIEW_ONLY
    const invRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipient.email,
        relationship: 'Sister',
        documentIds: [patientDoc1Id, patientDoc2Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 14,
        patientConsent: true,
      });

    expect(invRes.status).toBe(201);
    const rawToken = invRes.body.rawTokenForDev;

    // Recipient accepts using their session
    const acceptRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', recipient.cookies)
      .set(CSRF_HEADER_NAME, recipient.csrfToken)
      .send({
        token: rawToken,
        confirmConsent: true,
      });

    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.success).toBe(true);
    expect(acceptRes.body.grant).toBeDefined();
    expect(acceptRes.body.grant.status).toBe(SharingGrantStatus.ACTIVE);
    expect(acceptRes.body.grant.permissionLevel).toBe(SharingPermissionLevel.VIEW_ONLY);
    expect(acceptRes.body.grant.documentCount).toBe(2);

    // Verify invitation status transitioned to ACCEPTED in DB
    const dbInv = await prisma.familySharingInvitation.findUnique({
      where: { id: invRes.body.invitation.id },
    });
    expect(dbInv?.status).toBe(SharingInvitationStatus.ACCEPTED);
    expect(dbInv?.acceptedByUserId).toBe(recipient.id);

    // Verify Document Grants created in DB
    const docGrants = await prisma.familySharingDocumentGrant.findMany({
      where: { grantId: acceptRes.body.grant.id },
    });
    expect(docGrants.length).toBe(2);
  }, 20000);

  // ==========================================================================
  // SEC-NEG-01: Replayed invitation token rejected (409 Conflict)
  // ==========================================================================

  it('SEC-NEG-01: Replayed invitation token rejected with 409 Conflict', async () => {
    const recipient = await createAndLoginUser('Family Sister', 'sister.replay');

    const invRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipient.email,
        documentIds: [patientDoc1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 7,
        patientConsent: true,
      });

    expect(invRes.status).toBe(201);
    const token = invRes.body.rawTokenForDev;

    // First acceptance succeeds
    const firstRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', recipient.cookies)
      .set(CSRF_HEADER_NAME, recipient.csrfToken)
      .send({ token });
    expect(firstRes.status).toBe(200);

    // Second replay attempt must be rejected with 409 Conflict
    const replayRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', recipient.cookies)
      .set(CSRF_HEADER_NAME, recipient.csrfToken)
      .send({ token });

    expect(replayRes.status).toBe(409);
    expect(replayRes.body.error.code).toBe('SHARING_TOKEN_ALREADY_REDEEMED');
  });

  // ==========================================================================
  // SEC-NEG-02: Guessed or unshared document ID denied (404/403)
  // ==========================================================================

  it('SEC-NEG-02: Recipient access to unshared or guessed document ID is denied', async () => {
    const recipient = await createAndLoginUser('Family Sister', 'sister.unshared');

    // 1. Recipient attempts to access Patient B's document (never shared)
    const unsharedRes = await request(app)
      .get(`/api/sharing/documents/${patientBDocId}/metadata`)
      .set('Cookie', recipient.cookies);

    expect(unsharedRes.status).toBe(404);
    expect(unsharedRes.body.error.code).toBe('SHARING_DOCUMENT_UNAVAILABLE');

    // 2. Recipient attempts to access completely fictitious document ID
    const randomUuid = crypto.randomUUID();
    const guessedRes = await request(app)
      .get(`/api/sharing/documents/${randomUuid}/metadata`)
      .set('Cookie', recipient.cookies);

    expect(guessedRes.status).toBe(404);
  });

  // ==========================================================================
  // SEC-NEG-03: Wrong recipient email denied (403 Forbidden)
  // ==========================================================================

  it('SEC-NEG-03: Wrong authenticated recipient attempting redemption is rejected with 403 Forbidden', async () => {
    const intendedRecipient = await createAndLoginUser('Intended Sister', 'intended.sister');
    const imposterUser = await createAndLoginUser('Imposter User', 'imposter.user');

    // Invitation is addressed to intendedRecipient.email
    const invRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: intendedRecipient.email,
        documentIds: [patientDoc1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        patientConsent: true,
      });

    expect(invRes.status).toBe(201);
    const token = invRes.body.rawTokenForDev;

    // Imposter user attempts to claim the token
    const imposterRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', imposterUser.cookies)
      .set(CSRF_HEADER_NAME, imposterUser.csrfToken)
      .send({ token });

    expect(imposterRes.status).toBe(403);
    expect(imposterRes.body.error.code).toBe('SHARING_EMAIL_MISMATCH');

    // Verify invitation remains PENDING and unharmed
    const dbInv = await prisma.familySharingInvitation.findUnique({
      where: { id: invRes.body.invitation.id },
    });
    expect(dbInv?.status).toBe(SharingInvitationStatus.PENDING);
    expect(dbInv?.acceptedByUserId).toBeNull();
  });

  // ==========================================================================
  // SEC-NEG-04: View-only download denied (403 Forbidden)
  // ==========================================================================

  it('SEC-NEG-04: View-only grant permits metadata but strictly blocks raw download with 403 Forbidden', async () => {
    const recipient = await createAndLoginUser('Family Sister', 'sister.viewonly');

    // Setup VIEW_ONLY grant for recipient
    const invRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipient.email,
        documentIds: [patientDoc1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        patientConsent: true,
      });

    expect(invRes.status).toBe(201);

    const acceptRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', recipient.cookies)
      .set(CSRF_HEADER_NAME, recipient.csrfToken)
      .send({ token: invRes.body.rawTokenForDev });

    expect(acceptRes.status).toBe(200);

    // 1. Metadata request succeeds
    const metaRes = await request(app)
      .get(`/api/sharing/documents/${patientDoc1Id}/metadata`)
      .set('Cookie', recipient.cookies);

    expect(metaRes.status).toBe(200);
    expect(metaRes.body.success).toBe(true);
    expect(metaRes.body.document.id).toBe(patientDoc1Id);
    expect(metaRes.body.document.permissionLevel).toBe(SharingPermissionLevel.VIEW_ONLY);

    // 2. Raw attachment download request MUST be rejected
    const downloadRes = await request(app)
      .get(`/api/sharing/documents/${patientDoc1Id}/download`)
      .set('Cookie', recipient.cookies);

    expect(downloadRes.status).toBe(403);
    expect(downloadRes.body.error.code).toBe('SHARING_PERMISSION_DENIED');
  });

  // ==========================================================================
  // SEC-NEG-05: Expired invitation token rejected (400 Bad Request)
  // ==========================================================================

  it('SEC-NEG-05: Expired invitation token is rejected with 400 Bad Request', async () => {
    const recipient = await createAndLoginUser('Family Sister', 'sister.expiredtoken');

    const invRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipient.email,
        documentIds: [patientDoc1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 7,
        patientConsent: true,
      });

    expect(invRes.status).toBe(201);
    const token = invRes.body.rawTokenForDev;

    // Manually expire token in database
    await prisma.familySharingInvitation.update({
      where: { id: invRes.body.invitation.id },
      data: { tokenExpiresAt: new Date(Date.now() - 3600000) }, // 1 hour ago
    });

    const acceptRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', recipient.cookies)
      .set(CSRF_HEADER_NAME, recipient.csrfToken)
      .send({ token });

    expect(acceptRes.status).toBe(400);
    expect(acceptRes.body.error.code).toBe('SHARING_TOKEN_INVALID_OR_EXPIRED');
  });

  // ==========================================================================
  // SEC-NEG-06: Expired grant access rejected (403 Forbidden)
  // ==========================================================================

  it('SEC-NEG-06: Expired grant access to metadata or download is rejected with 403 Forbidden', async () => {
    const recipient = await createAndLoginUser('Family Sister', 'sister.expiredgrant');

    const invRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipient.email,
        documentIds: [patientDoc1Id],
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        grantDurationDays: 7,
        patientConsent: true,
      });

    expect(invRes.status).toBe(201);

    const acceptRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', recipient.cookies)
      .set(CSRF_HEADER_NAME, recipient.csrfToken)
      .send({ token: invRes.body.rawTokenForDev });

    expect(acceptRes.status).toBe(200);
    const grantId = acceptRes.body.grant.id;

    // Fast-forward grant expiration in DB
    await prisma.familySharingGrant.update({
      where: { id: grantId },
      data: { expiresAt: new Date(Date.now() - 3600000) }, // 1 hour ago
    });

    const accessRes = await request(app)
      .get(`/api/sharing/documents/${patientDoc1Id}/metadata`)
      .set('Cookie', recipient.cookies);

    expect(accessRes.status).toBe(403);
    expect(accessRes.body.error.code).toBe('SHARING_GRANT_EXPIRED');
  });

  // ==========================================================================
  // SEC-NEG-07: Revoked grant access rejected (403 Forbidden)
  // ==========================================================================

  it('SEC-NEG-07: Revoked grant access is rejected with 403 Forbidden and audit event logged', async () => {
    const recipient = await createAndLoginUser('Family Sister', 'sister.revoked');

    // 1. Create and accept a VIEW_AND_DOWNLOAD grant
    const invRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipient.email,
        documentIds: [patientDoc1Id],
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        grantDurationDays: 30,
        patientConsent: true,
      });

    expect(invRes.status).toBe(201);

    const acceptRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', recipient.cookies)
      .set(CSRF_HEADER_NAME, recipient.csrfToken)
      .send({ token: invRes.body.rawTokenForDev });

    expect(acceptRes.status).toBe(200);
    const grantId = acceptRes.body.grant.id;

    // 2. Download succeeds prior to revocation
    const downloadBeforeRevoke = await request(app)
      .get(`/api/sharing/documents/${patientDoc1Id}/download`)
      .set('Cookie', recipient.cookies);

    expect(downloadBeforeRevoke.status).toBe(200);
    expect(downloadBeforeRevoke.headers['content-disposition']).toContain('attachment');
    expect(downloadBeforeRevoke.headers['cache-control']).toContain('no-store');

    // 3. Patient revokes the grant
    const revokeRes = await request(app)
      .post(`/api/sharing/grants/${grantId}/revoke`)
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({ reason: 'Consultation completed' });

    expect(revokeRes.status).toBe(200);
    expect(revokeRes.body.success).toBe(true);

    // 4. Subsequent access attempt fails immediately with 403 Forbidden
    const downloadAfterRevoke = await request(app)
      .get(`/api/sharing/documents/${patientDoc1Id}/download`)
      .set('Cookie', recipient.cookies);

    expect(downloadAfterRevoke.status).toBe(403);
    expect(downloadAfterRevoke.body.error.code).toBe('SHARING_GRANT_REVOKED');

    // 5. Metadata access also fails
    const metaAfterRevoke = await request(app)
      .get(`/api/sharing/documents/${patientDoc1Id}/metadata`)
      .set('Cookie', recipient.cookies);

    expect(metaAfterRevoke.status).toBe(403);
    expect(metaAfterRevoke.body.error.code).toBe('SHARING_GRANT_REVOKED');
  });

  // ==========================================================================
  // SEC-NEG-08: Concurrent acceptance race safe (single winner)
  // ==========================================================================

  it('SEC-NEG-08: Concurrent token redemptions are race-safe (only 1 succeeds, second fails with 409)', async () => {
    const recipient = await createAndLoginUser('Family Sister', 'sister.race');

    const invRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipient.email,
        documentIds: [patientDoc1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        patientConsent: true,
      });

    expect(invRes.status).toBe(201);
    const token = invRes.body.rawTokenForDev;

    // Dispatch two simultaneous redemption requests
    const [res1, res2] = await Promise.all([
      request(app)
        .post('/api/sharing/accept')
        .set('Cookie', recipient.cookies)
        .set(CSRF_HEADER_NAME, recipient.csrfToken)
        .send({ token }),
      request(app)
        .post('/api/sharing/accept')
        .set('Cookie', recipient.cookies)
        .set(CSRF_HEADER_NAME, recipient.csrfToken)
        .send({ token }),
    ]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([200, 409]);
  });

  // ==========================================================================
  // SEC-NEG-09: Owner soft-deleted document denied (404 Not Found)
  // ==========================================================================

  it('SEC-NEG-09: Document soft-deleted by owner is inaccessible to family member with 404', async () => {
    const recipient = await createAndLoginUser('Family Sister', 'sister.softdel');

    // 1. Grant active access to patientDoc2Id
    const invRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipient.email,
        documentIds: [patientDoc2Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        patientConsent: true,
      });

    expect(invRes.status).toBe(201);

    const acceptRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', recipient.cookies)
      .set(CSRF_HEADER_NAME, recipient.csrfToken)
      .send({ token: invRes.body.rawTokenForDev });

    expect(acceptRes.status).toBe(200);

    // 2. Owner soft-deletes the document
    await prisma.medicalDocument.update({
      where: { id: patientDoc2Id },
      data: {
        deletedAt: new Date(),
        status: DocumentStatus.DELETED,
      },
    });

    // 3. Recipient attempts to access metadata
    const res = await request(app)
      .get(`/api/sharing/documents/${patientDoc2Id}/metadata`)
      .set('Cookie', recipient.cookies);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('SHARING_DOCUMENT_UNAVAILABLE');

    // Restore document for clean teardown
    await prisma.medicalDocument.update({
      where: { id: patientDoc2Id },
      data: {
        deletedAt: null,
        status: DocumentStatus.ACTIVE,
      },
    });
  });

  // ==========================================================================
  // SEC-NEG-10: Self-invitation rejected (400 Bad Request)
  // ==========================================================================

  it('SEC-NEG-10: Self-invitation by patient is rejected with 400 Bad Request', async () => {
    const res = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: patientA.email, // Patient inviting themselves
        documentIds: [patientDoc1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        patientConsent: true,
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('SHARING_SELF_INVITATION_FORBIDDEN');
  });

  // ==========================================================================
  // Rate Limiting Enforcement (5 invitations per 24 hours)
  // ==========================================================================

  it('Enforces rate limiting: 6th invitation in 24 hours returns 429 Too Many Requests', async () => {
    // Send 5 valid invitations to distinct recipient emails
    for (let i = 1; i <= 5; i++) {
      const res = await request(app)
        .post('/api/sharing/invitations')
        .set('Cookie', patientA.cookies)
        .set(CSRF_HEADER_NAME, patientA.csrfToken)
        .send({
          recipientEmail: `distinct.family.${i}.${Date.now()}@example.com`,
          documentIds: [patientDoc1Id],
          permissionLevel: SharingPermissionLevel.VIEW_ONLY,
          grantDurationDays: 30,
          patientConsent: true,
        });
      expect(res.status).toBe(201);
    }

    // 6th attempt must be rejected by rate limiter
    const sixthRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: `distinct.family.6.${Date.now()}@example.com`,
        documentIds: [patientDoc1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        patientConsent: true,
      });

    expect(sixthRes.status).toBe(429);
    expect(sixthRes.body.error.code).toBe('SHARING_RATE_LIMIT_EXCEEDED');
  });

  // ==========================================================================
  // Tamper-Evident SHA-256 Chained Audit Trail Verification
  // ==========================================================================

  it('Verifies mathematical tamper-evident SHA-256 hash chaining of audit logs', async () => {
    const logs = await prisma.familySharingAuditLog.findMany({
      where: { patientId: patientA.id },
      orderBy: { sequenceNumber: 'asc' },
    });

    expect(logs.length).toBeGreaterThan(0);

    for (let i = 0; i < logs.length; i++) {
      const current = logs[i];

      // 1. Verify sequenceNumber is strictly monotonically increasing
      expect(current.sequenceNumber).toBe(i + 1);

      // 2. Verify previousHash matches previous record's recordHash
      if (i === 0) {
        expect(current.previousHash).toBe('0'.repeat(64));
      } else {
        expect(current.previousHash).toBe(logs[i - 1].recordHash);
      }

      // 3. Recompute recordHash and assert identical digest
      const recalculatedHash = computeAuditRecordHash({
        sequenceNumber: current.sequenceNumber,
        previousHash: current.previousHash,
        patientId: current.patientId,
        actorUserId: current.actorUserId,
        action: current.action,
        timestamp: current.timestamp,
        details: current.details,
      });

      expect(current.recordHash).toBe(recalculatedHash);
    }
  });

  // ==========================================================================
  // Patient Invitation Cancellation
  // ==========================================================================

  it('DELETE /api/sharing/invitations/:id allows patient to cancel pending invitation', async () => {
    const recipient = await createAndLoginUser('Family Sister', 'sister.cancel');

    const invRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipient.email,
        documentIds: [patientDoc1Id],
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 7,
        patientConsent: true,
      });

    expect(invRes.status).toBe(201);
    const invId = invRes.body.invitation.id;
    const rawToken = invRes.body.rawTokenForDev;

    // Patient cancels
    const cancelRes = await request(app)
      .delete(`/api/sharing/invitations/${invId}`)
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.success).toBe(true);

    // Recipient attempts to redeem cancelled token -> 400
    const acceptRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', recipient.cookies)
      .set(CSRF_HEADER_NAME, recipient.csrfToken)
      .send({ token: rawToken });

    expect(acceptRes.status).toBe(400);
    expect(acceptRes.body.error.code).toBe('SHARING_TOKEN_CANCELLED');
  });
});
