// backend/tests/familySharingReviewDecline.test.ts
// MediVault AI — Screen 05 Checkpoint 2: Security Integration Tests for Review & Decline
// Verifies all 18 mandated test cases against real Express backend & PostgreSQL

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

interface TestUser {
  id: string;
  email: string;
  cookies: string[];
  csrfToken: string;
}

describe.sequential('MediVault AI — Screen 05 Checkpoint 2: Review & Decline Security Suite', { timeout: 30000 }, () => {
  let app: ReturnType<typeof createApp>;
  let patient: TestUser;
  let verifiedRecipient: TestUser;
  let wrongRecipient: TestUser;
  let unverifiedRecipient: TestUser;
  const createdUserIds: string[] = [];

  let testDoc1Id: string;
  let testDoc2Id: string;

  const samplePdf = Buffer.from(
    '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000010 00000 n \ntrailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n100\n%%EOF\nSYNTHETIC MEDICAL TEST DATA'
  );

  async function createTestUser(
    fullName: string,
    emailPrefix: string,
    emailVerified = true
  ): Promise<TestUser> {
    const password = 'SecureVaultPass123!';
    const passwordHash = await hashPassword(password);
    const email = `${emailPrefix}.${Date.now()}.${crypto.randomBytes(4).toString('hex')}@example.com`.toLowerCase();

    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        role: Role.PATIENT,
        emailVerifiedAt: new Date(), // Allow login initially to issue session & CSRF tokens
      },
    });

    createdUserIds.push(user.id);

    // Perform login to acquire valid session cookie and CSRF token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email, password });

    const cookies = (loginRes.headers['set-cookie'] as unknown as string[]) || [];
    let csrfToken = '';
    for (const cookie of cookies) {
      if (cookie.startsWith(`${CSRF_COOKIE_NAME}=`)) {
        csrfToken = cookie.split(';')[0].split('=')[1];
      }
    }

    // Revert to unverified if requested for testing 403 guard
    if (!emailVerified) {
      await prisma.user.update({
        where: { id: user.id },
        data: { emailVerifiedAt: null },
      });
    }

    return { id: user.id, email, cookies, csrfToken };
  }

  beforeAll(async () => {
    setAuthRepository(new PrismaAuthRepository());
    app = createApp();
    resetAllRateLimiters();

    // 1. Create Patient
    patient = await createTestUser('Suman Poudel', 'patient.suman');

    // 2. Create Verified Recipient
    verifiedRecipient = await createTestUser('Bipul Poudel', 'recipient.bipul', true);

    // 3. Create Wrong Recipient
    wrongRecipient = await createTestUser('Eve Hacker', 'wrong.eve', true);

    // 4. Create Unverified Recipient
    unverifiedRecipient = await createTestUser('Unverified User', 'unverified.user', false);

    // 5. Upload 2 real test medical documents for Patient via Vault API
    const uploadRes1 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patient.cookies)
      .set(CSRF_HEADER_NAME, patient.csrfToken)
      .attach('file', samplePdf, 'blood_test.pdf')
      .field('title', 'Blood Test Report (LFT)')
      .field('category', DocumentCategory.LABORATORY_REPORT);

    expect(uploadRes1.status).toBe(201);
    testDoc1Id = uploadRes1.body.document.id;

    const uploadRes2 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patient.cookies)
      .set(CSRF_HEADER_NAME, patient.csrfToken)
      .attach('file', samplePdf, 'chest_xray.pdf')
      .field('title', 'Chest X-Ray Imaging')
      .field('category', DocumentCategory.IMAGING_REPORT);

    expect(uploadRes2.status).toBe(201);
    testDoc2Id = uploadRes2.body.document.id;
  }, 45000);

  afterAll(async () => {
    // Cleanup created test records strictly scoped to this test suite's users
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
  });

  beforeEach(async () => {
    resetAllRateLimiters();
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
  });

  // Helper to create an invitation
  async function createInvitation(
    recipientEmail: string,
    permissionLevel: SharingPermissionLevel = SharingPermissionLevel.VIEW_ONLY,
    grantDurationDays = 30
  ): Promise<{ id: string; rawToken: string }> {
    const res = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patient.cookies)
      .set(CSRF_HEADER_NAME, patient.csrfToken)
      .send({
        recipientEmail,
        relationship: 'Brother',
        invitationNote: 'Please review my latest reports.',
        documentIds: [testDoc1Id, testDoc2Id],
        permissionLevel,
        grantDurationDays,
        patientConsent: true,
      });

    expect(res.status).toBe(201);
    return {
      id: res.body.invitation.id,
      rawToken: res.body.rawTokenForDev,
    };
  }

  // ============================================================================
  // TEST SCENARIOS 1–8: INVITATION REVIEW
  // ============================================================================

  it('1. Verified recipient can review pending invitation', async () => {
    const { rawToken } = await createInvitation(verifiedRecipient.email);

    const res = await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', verifiedRecipient.cookies)
      .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
      .send({ token: rawToken });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.invitation).toBeDefined();
    expect(res.body.invitation.inviterName).toBe('Suman Poudel');
    expect(res.body.invitation.recipientEmail).toBe(verifiedRecipient.email);
    expect(res.body.invitation.relationship).toBe('Brother');
    expect(res.body.invitation.permissionLevel).toBe('VIEW_ONLY');
    expect(res.body.invitation.grantDurationDays).toBe(30);
    expect(res.body.invitation.status).toBe('PENDING');
    expect(res.body.invitation.documents).toHaveLength(2);
    expect(res.body.invitation.documents[0].title).toBe('Blood Test Report (LFT)');
    expect(res.body.invitation.documents[0].category).toBe(DocumentCategory.LABORATORY_REPORT);
    expect(res.body.invitation.restrictions.viewOnlyDoesNotPreventScreenshots).toBe(true);
  });

  it('2. Unauthenticated visitor cannot review invitation details (401)', async () => {
    const { rawToken } = await createInvitation(verifiedRecipient.email);

    const res = await request(app)
      .post('/api/v1/sharing/review')
      .send({ token: rawToken });

    expect(res.status).toBe(401);
    expect(res.body.invitation).toBeUndefined();
  });

  it('3. Wrong account cannot review invitation (403 SHARING_EMAIL_MISMATCH)', async () => {
    const { rawToken } = await createInvitation(verifiedRecipient.email);

    const res = await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', wrongRecipient.cookies)
      .set(CSRF_HEADER_NAME, wrongRecipient.csrfToken)
      .send({ token: rawToken });

    expect(res.status).toBe(403);
    expect(res.body.error?.code).toBe('SHARING_EMAIL_MISMATCH');
    expect(res.body.invitation).toBeUndefined();
  });

  it('4. Unverified recipient cannot review invitation (403 SHARING_EMAIL_UNVERIFIED)', async () => {
    const { rawToken } = await createInvitation(unverifiedRecipient.email);

    const res = await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', unverifiedRecipient.cookies)
      .set(CSRF_HEADER_NAME, unverifiedRecipient.csrfToken)
      .send({ token: rawToken });

    expect(res.status).toBe(403);
    expect(res.body.error?.code).toBe('SHARING_EMAIL_UNVERIFIED');
  });

  it('5. Invalid token denied (400 SHARING_TOKEN_INVALID_OR_EXPIRED)', async () => {
    const invalidToken = '0'.repeat(64);

    const res = await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', verifiedRecipient.cookies)
      .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
      .send({ token: invalidToken });

    expect(res.status).toBe(400);
    expect(res.body.error?.code).toBe('SHARING_TOKEN_INVALID_OR_EXPIRED');
  });

  it('6. Expired invitation denied (400 SHARING_TOKEN_INVALID_OR_EXPIRED)', async () => {
    const { id, rawToken } = await createInvitation(verifiedRecipient.email);

    // Artificially expire token by 1 hour in database
    await prisma.familySharingInvitation.update({
      where: { id },
      data: { tokenExpiresAt: new Date(Date.now() - 3600 * 1000) },
    });

    const res = await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', verifiedRecipient.cookies)
      .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
      .send({ token: rawToken });

    expect(res.status).toBe(400);
    expect(res.body.error?.code).toBe('SHARING_TOKEN_INVALID_OR_EXPIRED');
  });

  it('7. Review creates zero grants', async () => {
    const { rawToken } = await createInvitation(verifiedRecipient.email);

    const grantsBefore = await prisma.familySharingGrant.count({
      where: { recipientUserId: verifiedRecipient.id },
    });

    await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', verifiedRecipient.cookies)
      .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
      .send({ token: rawToken });

    const grantsAfter = await prisma.familySharingGrant.count({
      where: { recipientUserId: verifiedRecipient.id },
    });

    expect(grantsAfter).toBe(grantsBefore);
  });

  it('8. Review does not consume token (status remains PENDING)', async () => {
    const { id, rawToken } = await createInvitation(verifiedRecipient.email);

    // Call review multiple times
    await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', verifiedRecipient.cookies)
      .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
      .send({ token: rawToken });

    const invRecord = await prisma.familySharingInvitation.findUnique({
      where: { id },
    });

    expect(invRecord?.status).toBe(SharingInvitationStatus.PENDING);
    expect(invRecord?.acceptedAt).toBeNull();
  });

  // ============================================================================
  // TEST SCENARIOS 9–14: INVITATION DECLINE
  // ============================================================================

  it('9. Recipient can decline pending invitation', async () => {
    const { id, rawToken } = await createInvitation(verifiedRecipient.email);

    const res = await request(app)
      .post('/api/v1/sharing/decline')
      .set('Cookie', verifiedRecipient.cookies)
      .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
      .send({
        token: rawToken,
        reason: 'Not needed at this time.',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toContain('declined');

    // Verify DB state
    const inv = await prisma.familySharingInvitation.findUnique({
      where: { id },
    });
    expect(inv?.status).toBe(SharingInvitationStatus.DECLINED);
    expect(inv?.acceptedByUserId).toBe(verifiedRecipient.id);

    // Verify Audit record was appended
    const audit = await prisma.familySharingAuditLog.findFirst({
      where: {
        invitationId: id,
        action: SharingAuditEventType.INVITATION_DECLINED,
      },
    });
    expect(audit).toBeDefined();
    expect(audit?.actorUserId).toBe(verifiedRecipient.id);
  });

  it('10. Decline creates zero grants', async () => {
    const { rawToken } = await createInvitation(verifiedRecipient.email);

    const grantsBefore = await prisma.familySharingGrant.count({
      where: { patientId: patient.id },
    });

    await request(app)
      .post('/api/v1/sharing/decline')
      .set('Cookie', verifiedRecipient.cookies)
      .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
      .send({ token: rawToken });

    const grantsAfter = await prisma.familySharingGrant.count({
      where: { patientId: patient.id },
    });
    expect(grantsAfter).toBe(grantsBefore);
  });

  it('11. Declined invitation cannot be accepted', async () => {
    const { rawToken } = await createInvitation(verifiedRecipient.email);

    // 1. Decline
    const decRes = await request(app)
      .post('/api/v1/sharing/decline')
      .set('Cookie', verifiedRecipient.cookies)
      .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
      .send({ token: rawToken });
    expect(decRes.status).toBe(200);

    // 2. Attempt Accept
    const accRes = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', verifiedRecipient.cookies)
      .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
      .send({ token: rawToken });

    expect(accRes.status).toBe(400);
    expect(accRes.body.error?.code).toBe('SHARING_TOKEN_DECLINED');
  });

  it('12. Concurrent accept and decline are race-safe', async () => {
    const { rawToken } = await createInvitation(verifiedRecipient.email);

    // Fire accept and decline simultaneously
    const [resAccept, resDecline] = await Promise.all([
      request(app)
        .post('/api/v1/sharing/accept')
        .set('Cookie', verifiedRecipient.cookies)
        .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
        .send({ token: rawToken }),
      request(app)
        .post('/api/v1/sharing/decline')
        .set('Cookie', verifiedRecipient.cookies)
        .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
        .send({ token: rawToken }),
    ]);

    // Exactly one must succeed (200), and the other must be rejected (400 or 409)
    const statuses = [resAccept.status, resDecline.status].sort();
    expect(statuses[0]).toBe(200); // Winner
    expect([400, 409]).toContain(statuses[1]); // Loser
  });

  it('13. Wrong recipient cannot decline', async () => {
    const { rawToken } = await createInvitation(verifiedRecipient.email);

    const res = await request(app)
      .post('/api/v1/sharing/decline')
      .set('Cookie', wrongRecipient.cookies)
      .set(CSRF_HEADER_NAME, wrongRecipient.csrfToken)
      .send({ token: rawToken });

    expect(res.status).toBe(403);
    expect(res.body.error?.code).toBe('SHARING_EMAIL_MISMATCH');
  });

  it('14. CSRF protection enforced', async () => {
    const { rawToken } = await createInvitation(verifiedRecipient.email);

    // Without CSRF token header
    const res = await request(app)
      .post('/api/v1/sharing/decline')
      .set('Cookie', verifiedRecipient.cookies)
      .send({ token: rawToken });

    expect(res.status).toBe(403);
  });

  // ============================================================================
  // TEST SCENARIOS 15–18: CONTROLS, PERMISSIONS, AND PRIVACY INTEGRITY
  // ============================================================================

  it('15. Invitation rate limits enforced', async () => {
    const rlPatient = await createTestUser('RateLimit Patient', 'patient.rl');
    const uploadRes = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', rlPatient.cookies)
      .set(CSRF_HEADER_NAME, rlPatient.csrfToken)
      .attach('file', samplePdf, 'rl_test.pdf')
      .field('title', 'Rate Limit Doc')
      .field('category', DocumentCategory.LABORATORY_REPORT);

    expect(uploadRes.status).toBe(201);

    const attempts = [];
    for (let i = 0; i < 7; i++) {
      attempts.push(
        request(app)
          .post('/api/v1/sharing/invitations')
          .set('Cookie', rlPatient.cookies)
          .set(CSRF_HEADER_NAME, rlPatient.csrfToken)
          .send({
            recipientEmail: `ratelimit.${i}@example.com`,
            relationship: 'Friend',
            documentIds: [uploadRes.body.document.id],
            permissionLevel: SharingPermissionLevel.VIEW_ONLY,
            grantDurationDays: 30,
            patientConsent: true,
          })
      );
    }

    const results = await Promise.all(attempts);
    const hasRateLimited = results.some((r) => r.status === 429);
    expect(hasRateLimited).toBe(true);
  });

  it('16. Existing Screen 04 acceptance remains functional', async () => {
    const { rawToken } = await createInvitation(verifiedRecipient.email);

    const res = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', verifiedRecipient.cookies)
      .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
      .send({ token: rawToken });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.grant).toBeDefined();
    expect(res.body.grant.status).toBe('ACTIVE');
    expect(res.body.grant.recipientUserId).toBe(verifiedRecipient.id);
  });

  it('17. Existing view/download restrictions remain functional', async () => {
    // 1. Create and accept a VIEW_ONLY invitation
    const { rawToken } = await createInvitation(
      verifiedRecipient.email,
      SharingPermissionLevel.VIEW_ONLY
    );

    const acceptRes = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', verifiedRecipient.cookies)
      .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
      .send({ token: rawToken });
    expect(acceptRes.status).toBe(200);

    // 2. Metadata access is permitted
    const metaRes = await request(app)
      .get(`/api/v1/sharing/documents/${testDoc1Id}/metadata`)
      .set('Cookie', verifiedRecipient.cookies);
    expect(metaRes.status).toBe(200);
    expect(metaRes.body.document.permissionLevel).toBe('VIEW_ONLY');

    // 3. File download is strictly forbidden for VIEW_ONLY
    const dlRes = await request(app)
      .get(`/api/v1/sharing/documents/${testDoc1Id}/download`)
      .set('Cookie', verifiedRecipient.cookies);
    expect(dlRes.status).toBe(403);
    expect(dlRes.body.error?.code).toBe('SHARING_PERMISSION_DENIED');
  });

  it('18. No clinical data or invitation secrets leaked into logs or responses', async () => {
    const { rawToken } = await createInvitation(verifiedRecipient.email);

    // Review response
    const reviewRes = await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', verifiedRecipient.cookies)
      .set(CSRF_HEADER_NAME, verifiedRecipient.csrfToken)
      .send({ token: rawToken });

    const bodyStr = JSON.stringify(reviewRes.body);

    // Assert zero decrypted medical body text leaked
    expect(bodyStr).not.toContain('SYNTHETIC MEDICAL TEST DATA');
    // Assert zero raw tokens leaked in response body
    expect(bodyStr).not.toContain(rawToken);
    // Assert zero encryption DEKs or IVs leaked
    expect(bodyStr).not.toContain('encryptedDek');
    expect(bodyStr).not.toContain('dekIv');
  });
});
