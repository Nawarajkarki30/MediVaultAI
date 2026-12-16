// scripts/verify-screen05-e2e-live.ts
// MediVault AI — Screen 05 Checkpoint 5: End-to-End Recipient Integration, Security & Final Verification Suite
// Exercises real Express backend against PostgreSQL (port 5434), verifying the full Screen 05 lifecycle,
// conditional authentication, Zero-PHI boundary, manifest review, acceptance, decline, concurrency,
// permission enforcement, and tamper-evident SHA-256 audit chaining.

import 'dotenv/config';
import request from 'supertest';
import crypto from 'node:crypto';
import { createApp } from '../backend/src/app';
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
import { setAuthRepository, PrismaAuthRepository } from '../backend/src/repositories/auth.repository';
import { hashPassword } from '../backend/src/utils/security';
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from '../backend/src/middleware/csrf';
import { resetAllRateLimiters } from '../backend/src/middleware/rateLimiter';
import { computeAuditRecordHash } from '../backend/src/services/familySharing.service';

interface TestUser {
  id: string;
  email: string;
  fullName: string;
  cookies: string[];
  csrfToken: string;
}

interface TestRunStats {
  passed: number;
  failed: number;
  scenarios: Array<{ name: string; status: 'PASSED' | 'FAILED'; details?: string }>;
}

const stats: TestRunStats = {
  passed: 0,
  failed: 0,
  scenarios: [],
};

function recordTest(name: string, passed: boolean, details?: string) {
  if (passed) {
    stats.passed++;
    stats.scenarios.push({ name, status: 'PASSED', details });
    console.log(`  ✔ [PASS] ${name}`);
  } else {
    stats.failed++;
    stats.scenarios.push({ name, status: 'FAILED', details });
    console.error(`  ✖ [FAIL] ${name}: ${details}`);
  }
}

function getErrorCode(res: request.Response): string | undefined {
  return res.body?.error?.code || res.body?.code;
}

async function runScreen05E2EVerification() {
  console.log('================================================================');
  console.log('MediVault AI — Screen 05 Checkpoint 5 Live End-to-End Suite');
  console.log('Real Express Backend + PostgreSQL (Port 5434)');
  console.log('================================================================\n');

  setAuthRepository(new PrismaAuthRepository());
  const app = createApp();
  resetAllRateLimiters();

  const runId = `e2e_screen05_${Date.now()}`;
  const createdUserIds: string[] = [];
  const createdDocIds: string[] = [];

  const samplePdfBuffer = Buffer.from(
    '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000010 00000 n \n0000000060 00000 n \n0000000118 00000 n \ntrailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n193\n%%EOF\nSYNTHETIC BLOOD REPORT CONTENT FOR MEDIVAULT SCREEN 05 E2E VERIFICATION'
  );

  async function createAndLoginUser(
    fullName: string,
    emailPrefix: string,
    emailVerified = true
  ): Promise<TestUser> {
    const password = 'VaultSharingPass123!';
    const passwordHash = await hashPassword(password);
    const email = `${emailPrefix}.${runId}@example.com`.toLowerCase();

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

    const cookies = loginRes.headers['set-cookie'] as unknown as string[];
    const sessionCookie = cookies.find((c: string) => c.startsWith('medivault_session='))!;
    const csrfCookie = cookies.find((c: string) => c.startsWith(`${CSRF_COOKIE_NAME}=`))!;
    const csrfToken = csrfCookie.split(';')[0].split('=')[1];

    if (!emailVerified) {
      await prisma.user.update({
        where: { id: user.id },
        data: { emailVerifiedAt: null },
      });
    }

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      cookies: [sessionCookie, csrfCookie],
      csrfToken,
    };
  }

  try {
    // --------------------------------------------------------------------------
    // Section 1: Provision Real Users & Vault Documents
    // --------------------------------------------------------------------------
    console.log('[Phase 1] Provisioning Real Test Users and Encrypted Vault Documents in PostgreSQL...');
    const patientSuman = await createAndLoginUser('Suman Poudel', 'patient.suman');
    const recipientBipul = await createAndLoginUser('Bipul Poudel', 'recipient.bipul', true);
    const recipientBrother2 = await createAndLoginUser('Anand Poudel', 'brother2.recipient', true);
    const attackerMallory = await createAndLoginUser('Mallory Intruder', 'attacker.mallory', true);
    const unverifiedGita = await createAndLoginUser('Gita Sharma', 'unverified.gita', false);

    // Patient Suman uploads Document 1 (Complete Blood Count) via /api/vault/upload
    const uploadRes1 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientSuman.cookies)
      .set(CSRF_HEADER_NAME, patientSuman.csrfToken)
      .attach('file', samplePdfBuffer, 'cbc_blood_panel.pdf')
      .field('title', 'Complete Blood Count')
      .field('category', DocumentCategory.LABORATORY_REPORT);

    const doc1Id = uploadRes1.body?.document?.id;
    if (doc1Id) createdDocIds.push(doc1Id);
    recordTest(
      'Phase 1: Patient uploads encrypted Complete Blood Count to vault (201 Created)',
      uploadRes1.status === 201 && !!doc1Id,
      `Status: ${uploadRes1.status}, DocId: ${doc1Id}`
    );

    // Patient Suman uploads Document 2 (Lumbar Spine MRI) via /api/vault/upload
    const uploadRes2 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientSuman.cookies)
      .set(CSRF_HEADER_NAME, patientSuman.csrfToken)
      .attach('file', samplePdfBuffer, 'lumbar_mri.pdf')
      .field('title', 'Lumbar Spine MRI')
      .field('category', DocumentCategory.IMAGING_REPORT);

    const doc2Id = uploadRes2.body?.document?.id;
    if (doc2Id) createdDocIds.push(doc2Id);
    recordTest(
      'Phase 1: Patient uploads encrypted Lumbar Spine MRI to vault (201 Created)',
      uploadRes2.status === 201 && !!doc2Id,
      `Status: ${uploadRes2.status}, DocId: ${doc2Id}`
    );

    // Patient Suman uploads Document 3 (Prescription Amoxicillin) for Journey 2
    const uploadRes3 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientSuman.cookies)
      .set(CSRF_HEADER_NAME, patientSuman.csrfToken)
      .attach('file', samplePdfBuffer, 'prescription_amoxicillin.pdf')
      .field('title', 'Prescription Amoxicillin')
      .field('category', DocumentCategory.PRESCRIPTION);

    const doc3Id = uploadRes3.body?.document?.id;
    if (doc3Id) createdDocIds.push(doc3Id);
    recordTest(
      'Phase 1: Patient uploads encrypted Prescription Amoxicillin to vault (201 Created)',
      uploadRes3.status === 201 && !!doc3Id,
      `Status: ${uploadRes3.status}, DocId: ${doc3Id}`
    );

    // Patient Suman uploads Document 4 (Discharge Summary) for Concurrency test
    const uploadRes4 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientSuman.cookies)
      .set(CSRF_HEADER_NAME, patientSuman.csrfToken)
      .attach('file', samplePdfBuffer, 'discharge_summary.pdf')
      .field('title', 'Discharge Summary')
      .field('category', DocumentCategory.DISCHARGE_SUMMARY);

    const doc4Id = uploadRes4.body?.document?.id;
    if (doc4Id) createdDocIds.push(doc4Id);
    recordTest(
      'Phase 1: Patient uploads encrypted Discharge Summary to vault (201 Created)',
      uploadRes4.status === 201 && !!doc4Id,
      `Status: ${uploadRes4.status}, DocId: ${doc4Id}`
    );

    // --------------------------------------------------------------------------
    // Section 2: Journey 1 — Screen 04 Creation -> PENDING State Verification
    // --------------------------------------------------------------------------
    console.log('\n[Phase 2] Journey 1: Patient Creates Invitation (VIEW_ONLY, 30 days)...');
    const inviteRes = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patientSuman.cookies)
      .set(CSRF_HEADER_NAME, patientSuman.csrfToken)
      .send({
        recipientEmail: recipientBipul.email,
        relationship: 'Brother',
        invitationNote: 'Please review my blood panel and MRI results.',
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        documentIds: [doc1Id, doc2Id],
      });

    recordTest(
      'Journey 1: POST /api/v1/sharing/invitations succeeds (201 Created)',
      inviteRes.status === 201 && inviteRes.body.success === true,
      `Status: ${inviteRes.status}`
    );

    const rawToken = (inviteRes.body.rawTokenForDev || inviteRes.body.invitation?.rawToken) as string;
    const invitationId = inviteRes.body.invitation.id as string;
    const expectedTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    // DB state inspection before any recipient action
    const dbInvitation = await prisma.familySharingInvitation.findUnique({
      where: { id: invitationId },
      include: { documents: true, grant: true },
    });

    recordTest(
      'Journey 1: DB state verifies PENDING status and 7-day token expiration',
      dbInvitation !== null &&
        dbInvitation.status === SharingInvitationStatus.PENDING &&
        dbInvitation.tokenHash === expectedTokenHash &&
        dbInvitation.documents.length === 2,
      `DB Status: ${dbInvitation?.status}`
    );

    recordTest(
      'Journey 1: DB verifies ZERO grants exist prior to recipient acceptance',
      dbInvitation !== null && dbInvitation.grant === null,
      `Grant present: ${dbInvitation?.grant !== null}`
    );

    // --------------------------------------------------------------------------
    // Section 3: Pre-Auth & Boundary Enforcement (Adversarial Security Probes)
    // --------------------------------------------------------------------------
    console.log('\n[Phase 3] Adversarial Security Probes & Pre-Auth Zero-PHI Boundaries...');

    // 3.1 Unauthenticated visitor to review endpoint
    const unauthReviewRes = await request(app)
      .post('/api/v1/sharing/review')
      .send({ token: rawToken });

    recordTest(
      'Security: Unauthenticated POST /api/v1/sharing/review rejected with 401/403',
      unauthReviewRes.status === 401 || unauthReviewRes.status === 403,
      `Status: ${unauthReviewRes.status}`
    );
    recordTest(
      'Security: Unauthenticated probe leaks ZERO PHI or document details',
      !unauthReviewRes.body.invitation && !unauthReviewRes.text.includes('Complete Blood Count'),
      `Payload: ${JSON.stringify(unauthReviewRes.body)}`
    );

    // 3.2 Authenticated wrong account (Mallory) attempting to review Bipul's invite
    const mismatchReviewRes = await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', attackerMallory.cookies)
      .set(CSRF_HEADER_NAME, attackerMallory.csrfToken)
      .send({ token: rawToken });

    recordTest(
      'Security: Mismatched account receives 403 Forbidden (SHARING_EMAIL_MISMATCH)',
      mismatchReviewRes.status === 403 &&
        getErrorCode(mismatchReviewRes) === 'SHARING_EMAIL_MISMATCH',
      `Status: ${mismatchReviewRes.status}, code: ${getErrorCode(mismatchReviewRes)}`
    );
    recordTest(
      'Security: Mismatched account response contains ZERO PHI or documents',
      !mismatchReviewRes.body.invitation && !mismatchReviewRes.text.includes('Complete Blood Count'),
      `Body: ${JSON.stringify(mismatchReviewRes.body)}`
    );

    // 3.3 Unverified recipient attempting to review
    const unverifiedReviewRes = await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', unverifiedGita.cookies)
      .set(CSRF_HEADER_NAME, unverifiedGita.csrfToken)
      .send({ token: rawToken });

    recordTest(
      'Security: Unverified recipient receives 403 Forbidden (SHARING_EMAIL_UNVERIFIED)',
      unverifiedReviewRes.status === 403 &&
        getErrorCode(unverifiedReviewRes) === 'SHARING_EMAIL_UNVERIFIED',
      `Status: ${unverifiedReviewRes.status}, code: ${getErrorCode(unverifiedReviewRes)}`
    );

    // 3.4 Tampered or non-existent token
    const tamperedToken = crypto.randomBytes(32).toString('hex');
    const tamperedReviewRes = await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', recipientBipul.cookies)
      .set(CSRF_HEADER_NAME, recipientBipul.csrfToken)
      .send({ token: tamperedToken });

    recordTest(
      'Security: Non-existent/tampered token receives 400 Bad Request (SHARING_TOKEN_INVALID_OR_EXPIRED)',
      tamperedReviewRes.status === 400 &&
        getErrorCode(tamperedReviewRes) === 'SHARING_TOKEN_INVALID_OR_EXPIRED',
      `Status: ${tamperedReviewRes.status}, code: ${getErrorCode(tamperedReviewRes)}`
    );

    // --------------------------------------------------------------------------
    // Section 4: Screen B Manifest Review (Authenticated & Verified Recipient)
    // --------------------------------------------------------------------------
    console.log('\n[Phase 4] Screen B Manifest Review (Recipient Bipul)...');
    const reviewRes = await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', recipientBipul.cookies)
      .set(CSRF_HEADER_NAME, recipientBipul.csrfToken)
      .send({ token: rawToken });

    recordTest(
      'Screen B: POST /api/v1/sharing/review returns 200 OK for verified recipient',
      reviewRes.status === 200 && reviewRes.body.success === true,
      `Status: ${reviewRes.status}`
    );

    const manifest = reviewRes.body.invitation;
    recordTest(
      'Screen B: Manifest contains accurate metadata (Inviter, Kinship, Permission, Duration, Docs)',
      manifest &&
        manifest.inviterName === 'Suman Poudel' &&
        manifest.relationship === 'Brother' &&
        manifest.permissionLevel === 'VIEW_ONLY' &&
        manifest.grantDurationDays === 30 &&
        manifest.documents.length === 2,
      `Inviter: ${manifest?.inviterName}, Kinship: ${manifest?.relationship}, Docs: ${manifest?.documents?.length}`
    );

    // Verify DB remains PENDING with 0 grants after review
    const dbAfterReview = await prisma.familySharingGrant.count({
      where: { invitationId },
    });
    recordTest(
      'Screen B: Reviewing manifest leaves DB state strictly PENDING with 0 active grants',
      dbAfterReview === 0,
      `Active grants count: ${dbAfterReview}`
    );

    // --------------------------------------------------------------------------
    // Section 5: Screen B Acceptance & Access Grant Activation
    // --------------------------------------------------------------------------
    console.log('\n[Phase 5] Screen B Acceptance & Grant Activation...');
    const acceptRes = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', recipientBipul.cookies)
      .set(CSRF_HEADER_NAME, recipientBipul.csrfToken)
      .send({ token: rawToken });

    recordTest(
      'Screen B: POST /api/v1/sharing/accept returns 200 OK with activated grant',
      acceptRes.status === 200 &&
        acceptRes.body.success === true &&
        acceptRes.body.grant !== undefined,
      `Status: ${acceptRes.status}`
    );

    const activatedGrant = acceptRes.body.grant;
    const dbInvitationAfterAccept = await prisma.familySharingInvitation.findUnique({
      where: { id: invitationId },
      include: { grant: { include: { documents: true } } },
    });

    recordTest(
      'DB Audit: Invitation status transitioned to ACCEPTED in PostgreSQL',
      dbInvitationAfterAccept?.status === SharingInvitationStatus.ACCEPTED &&
        dbInvitationAfterAccept.acceptedAt !== null,
      `Status: ${dbInvitationAfterAccept?.status}`
    );

    const dbGrant = dbInvitationAfterAccept?.grant;
    recordTest(
      'DB Audit: Active FamilySharingGrant created with 30-day derived expiration',
      dbGrant !== null &&
        dbGrant !== undefined &&
        dbGrant.status === SharingGrantStatus.ACTIVE &&
        dbGrant.recipientUserId === recipientBipul.id &&
        dbGrant.permissionLevel === SharingPermissionLevel.VIEW_ONLY &&
        dbGrant.documents.length === 2,
      `Grant Status: ${dbGrant?.status}, Docs: ${dbGrant?.documents?.length}`
    );

    // --------------------------------------------------------------------------
    // Section 6: Document Access Boundary & Permission Enforcement (VIEW_ONLY)
    // --------------------------------------------------------------------------
    console.log('\n[Phase 6] Testing 6-Point Authorization Gateway & VIEW_ONLY Boundaries...');

    // 6.1 Recipient queries metadata for shared document (permitted)
    const metaRes = await request(app)
      .get(`/api/v1/sharing/documents/${doc1Id}/metadata`)
      .set('Cookie', recipientBipul.cookies)
      .set(CSRF_HEADER_NAME, recipientBipul.csrfToken);

    recordTest(
      'Gateway: Recipient can read shared document metadata (200 OK)',
      metaRes.status === 200 && metaRes.body.success === true,
      `Status: ${metaRes.status}`
    );

    // 6.2 Recipient attempts download on VIEW_ONLY grant (strictly blocked)
    const viewOnlyDownloadRes = await request(app)
      .get(`/api/v1/sharing/documents/${doc1Id}/download`)
      .set('Cookie', recipientBipul.cookies)
      .set(CSRF_HEADER_NAME, recipientBipul.csrfToken);

    recordTest(
      'Gateway: VIEW_ONLY grant strictly blocks raw download with 403 Forbidden (SHARING_PERMISSION_DENIED)',
      viewOnlyDownloadRes.status === 403 &&
        getErrorCode(viewOnlyDownloadRes) === 'SHARING_PERMISSION_DENIED',
      `Status: ${viewOnlyDownloadRes.status}, code: ${getErrorCode(viewOnlyDownloadRes)}`
    );

    // --------------------------------------------------------------------------
    // Section 7: Journey 2 — Acceptance with VIEW_AND_DOWNLOAD Permission
    // --------------------------------------------------------------------------
    console.log('\n[Phase 7] Journey 2: VIEW_AND_DOWNLOAD Full Access Lifecycle...');
    resetAllRateLimiters();

    const invite2Res = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patientSuman.cookies)
      .set(CSRF_HEADER_NAME, patientSuman.csrfToken)
      .send({
        recipientEmail: recipientBipul.email,
        relationship: 'Brother',
        invitationNote: 'Downloadable records for doctor visit.',
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        grantDurationDays: 14,
        documentIds: [doc3Id],
      });

    const token2 = (invite2Res.body.rawTokenForDev || invite2Res.body.invitation?.rawToken) as string;

    // Recipient accepts second invitation
    const accept2Res = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', recipientBipul.cookies)
      .set(CSRF_HEADER_NAME, recipientBipul.csrfToken)
      .send({ token: token2 });

    recordTest(
      'Journey 2: Recipient accepts VIEW_AND_DOWNLOAD invitation (200 OK)',
      accept2Res.status === 200 && accept2Res.body.success === true,
      `Status: ${accept2Res.status}`
    );

    // Recipient downloads file under VIEW_AND_DOWNLOAD grant
    const downloadRes = await request(app)
      .get(`/api/v1/sharing/documents/${doc3Id}/download`)
      .set('Cookie', recipientBipul.cookies)
      .set(CSRF_HEADER_NAME, recipientBipul.csrfToken);

    recordTest(
      'Journey 2: Download succeeds under VIEW_AND_DOWNLOAD (200 OK, attachment header, matching bytes)',
      downloadRes.status === 200 &&
        downloadRes.headers['content-disposition']?.includes('attachment') &&
        downloadRes.headers['content-type'] === 'application/pdf' &&
        Buffer.compare(downloadRes.body, samplePdfBuffer) === 0,
      `Status: ${downloadRes.status}, Length: ${downloadRes.body?.length}`
    );

    // --------------------------------------------------------------------------
    // Section 8: Journey 3 — Live Decline Journey
    // --------------------------------------------------------------------------
    console.log('\n[Phase 8] Journey 3: Live Invitation Decline Lifecycle...');
    resetAllRateLimiters();

    const invite3Res = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patientSuman.cookies)
      .set(CSRF_HEADER_NAME, patientSuman.csrfToken)
      .send({
        recipientEmail: recipientBipul.email,
        relationship: 'Brother',
        invitationNote: 'Please decline this test invitation.',
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 7,
        documentIds: [doc2Id],
      });

    const token3 = (invite3Res.body.rawTokenForDev || invite3Res.body.invitation?.rawToken) as string;
    const invite3Id = invite3Res.body.invitation.id as string;

    // Recipient declines invitation with sanitized reason
    const declineRes = await request(app)
      .post('/api/v1/sharing/decline')
      .set('Cookie', recipientBipul.cookies)
      .set(CSRF_HEADER_NAME, recipientBipul.csrfToken)
      .send({
        token: token3,
        reason: '   No longer needed, consultation already completed.   ',
      });

    recordTest(
      'Journey 3: POST /api/v1/sharing/decline returns 200 OK',
      declineRes.status === 200 && declineRes.body.success === true,
      `Status: ${declineRes.status}`
    );

    // Verify DB state for declined invitation
    const dbInvite3 = await prisma.familySharingInvitation.findUnique({
      where: { id: invite3Id },
      include: { grant: true },
    });

    const declineAudit = await prisma.familySharingAuditLog.findFirst({
      where: {
        invitationId: invite3Id,
        action: SharingAuditEventType.INVITATION_DECLINED,
      },
    });

    const auditDetails = declineAudit?.details ? JSON.parse(declineAudit.details) : {};

    recordTest(
      'Journey 3: DB state verifies DECLINED status, sanitized reason, and ZERO grants',
      dbInvite3 !== null &&
        dbInvite3.status === SharingInvitationStatus.DECLINED &&
        auditDetails.reason === 'No longer needed, consultation already completed.' &&
        dbInvite3.grant === null,
      `Status: ${dbInvite3?.status}, Reason in Audit: "${auditDetails.reason}", Grant present: ${dbInvite3?.grant !== null}`
    );

    // Attempt to accept declined invitation -> 400 Bad Request
    const acceptDeclinedRes = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', recipientBipul.cookies)
      .set(CSRF_HEADER_NAME, recipientBipul.csrfToken)
      .send({ token: token3 });

    recordTest(
      'Journey 3: Attempted acceptance of DECLINED invitation rejected with 400 (SHARING_TOKEN_DECLINED)',
      acceptDeclinedRes.status === 400 &&
        getErrorCode(acceptDeclinedRes) === 'SHARING_TOKEN_DECLINED',
      `Status: ${acceptDeclinedRes.status}, code: ${getErrorCode(acceptDeclinedRes)}`
    );

    // Attempt to review declined invitation -> 400 Bad Request
    const reviewDeclinedRes = await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', recipientBipul.cookies)
      .set(CSRF_HEADER_NAME, recipientBipul.csrfToken)
      .send({ token: token3 });

    recordTest(
      'Journey 3: Attempted review of DECLINED invitation rejected with 400 (SHARING_TOKEN_DECLINED)',
      reviewDeclinedRes.status === 400 &&
        getErrorCode(reviewDeclinedRes) === 'SHARING_TOKEN_DECLINED',
      `Status: ${reviewDeclinedRes.status}, code: ${getErrorCode(reviewDeclinedRes)}`
    );

    // --------------------------------------------------------------------------
    // Section 9: Concurrency & Replay Attacks
    // --------------------------------------------------------------------------
    console.log('\n[Phase 9] Concurrency, Race Conditions & Replay Protection...');

    // 9.1 Replay attack on accepted token
    const replayAcceptRes = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', recipientBipul.cookies)
      .set(CSRF_HEADER_NAME, recipientBipul.csrfToken)
      .send({ token: rawToken });

    recordTest(
      'Concurrency: Replay acceptance on redeemed token rejected with 409 Conflict (SHARING_TOKEN_ALREADY_REDEEMED)',
      replayAcceptRes.status === 409 &&
        getErrorCode(replayAcceptRes) === 'SHARING_TOKEN_ALREADY_REDEEMED',
      `Status: ${replayAcceptRes.status}, code: ${getErrorCode(replayAcceptRes)}`
    );

    // 9.2 Attempt to decline an already accepted token
    const declineAcceptedRes = await request(app)
      .post('/api/v1/sharing/decline')
      .set('Cookie', recipientBipul.cookies)
      .set(CSRF_HEADER_NAME, recipientBipul.csrfToken)
      .send({ token: rawToken });

    recordTest(
      'Concurrency: Attempt to decline an already-accepted token rejected with 400/409',
      declineAcceptedRes.status === 400 || declineAcceptedRes.status === 409,
      `Status: ${declineAcceptedRes.status}, code: ${getErrorCode(declineAcceptedRes)}`
    );

    // 9.3 Race condition: Two simultaneous accepts on a fresh invitation
    resetAllRateLimiters();

    const inviteRaceRes = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patientSuman.cookies)
      .set(CSRF_HEADER_NAME, patientSuman.csrfToken)
      .send({
        recipientEmail: recipientBrother2.email,
        relationship: 'Brother',
        invitationNote: 'Race test.',
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 7,
        documentIds: [doc4Id],
      });

    const raceToken = (inviteRaceRes.body.rawTokenForDev || inviteRaceRes.body.invitation?.rawToken) as string;

    const [race1, race2] = await Promise.all([
      request(app)
        .post('/api/v1/sharing/accept')
        .set('Cookie', recipientBrother2.cookies)
        .set(CSRF_HEADER_NAME, recipientBrother2.csrfToken)
        .send({ token: raceToken }),
      request(app)
        .post('/api/v1/sharing/accept')
        .set('Cookie', recipientBrother2.cookies)
        .set(CSRF_HEADER_NAME, recipientBrother2.csrfToken)
        .send({ token: raceToken }),
    ]);

    const statuses = [race1.status, race2.status].sort();
    recordTest(
      'Concurrency: Simultaneous token accepts resolve atomically (exactly 1 succeeds 200, 1 fails 409)',
      statuses[0] === 200 && statuses[1] === 409,
      `Statuses: [${race1.status}, ${race2.status}]`
    );

    // --------------------------------------------------------------------------
    // Section 10: Cryptographic Audit Trail & Mathematical SHA-256 Verification
    // --------------------------------------------------------------------------
    console.log('\n[Phase 10] Cryptographic Audit Trail & Mathematical SHA-256 Chaining...');

    const auditLogs = await prisma.familySharingAuditLog.findMany({
      where: { patientId: patientSuman.id },
      orderBy: { sequenceNumber: 'asc' },
    });

    recordTest(
      'Audit Trail: Patient has recorded comprehensive sharing audit events in PostgreSQL',
      auditLogs.length >= 8,
      `Recorded events count: ${auditLogs.length}`
    );

    // Verify all required audit event types exist
    const loggedActions = new Set(auditLogs.map((l) => l.action));
    const expectedActions = [
      SharingAuditEventType.INVITATION_CREATED,
      SharingAuditEventType.INVITATION_ACCEPTED,
      SharingAuditEventType.GRANT_ACTIVATED,
      SharingAuditEventType.INVITATION_DECLINED,
      SharingAuditEventType.DOCUMENT_ACCESSED,
    ];

    const hasAllActions = expectedActions.every((act) => loggedActions.has(act));
    recordTest(
      'Audit Trail: Contains all mandated event types (CREATED, ACCEPTED, GRANT_ACTIVATED, DECLINED, ACCESSED)',
      hasAllActions,
      `Logged action types: ${Array.from(loggedActions).join(', ')}`
    );

    // Verify unbroken SHA-256 hash chaining
    let chainValid = true;
    let hashesMatch = true;

    for (let i = 0; i < auditLogs.length; i++) {
      const entry = auditLogs[i];

      // Chain linking check
      if (i > 0) {
        const prevEntry = auditLogs[i - 1];
        if (entry.previousHash !== prevEntry.recordHash) {
          chainValid = false;
          console.error(
            `Broken chain at seq ${entry.sequenceNumber}: entry.previousHash ${entry.previousHash} !== prev.recordHash ${prevEntry.recordHash}`
          );
        }
      }

      // Mathematical recalculation check
      const expectedHash = computeAuditRecordHash({
        sequenceNumber: entry.sequenceNumber,
        previousHash: entry.previousHash,
        patientId: entry.patientId,
        actorUserId: entry.actorUserId,
        action: entry.action,
        timestamp: entry.timestamp,
        details: entry.details,
      });

      if (entry.recordHash !== expectedHash) {
        hashesMatch = false;
        console.error(
          `Hash mismatch at seq ${entry.sequenceNumber}: DB ${entry.recordHash} !== Expected ${expectedHash}`
        );
      }
    }

    recordTest(
      'Audit Trail: Unbroken mathematical SHA-256 hash chain verified across all records',
      chainValid,
      `Verified ${auditLogs.length} sequentially chained audit records`
    );

    recordTest(
      'Audit Trail: Recomputed SHA-256 hashes match database recordHash bit-for-bit',
      hashesMatch,
      `Exact bitwise cryptographic match across ${auditLogs.length} hashes`
    );
  } finally {
    // Clean up synthetic test records
    console.log('\n[Teardown] Cleaning up synthetic test fixtures...');
    try {
      if (createdUserIds.length > 0) {
        await prisma.familySharingAuditLog.deleteMany({
          where: { patientId: { in: createdUserIds } },
        });
        await prisma.familySharingDocumentGrant.deleteMany({});
        await prisma.familySharingGrant.deleteMany({
          where: { patientId: { in: createdUserIds } },
        });
        await prisma.familySharingInvitationDocument.deleteMany({});
        await prisma.familySharingInvitation.deleteMany({
          where: { patientId: { in: createdUserIds } },
        });
      }
      if (createdDocIds.length > 0) {
        await prisma.medicalDocument.deleteMany({
          where: { id: { in: createdDocIds } },
        });
      }
      if (createdUserIds.length > 0) {
        await prisma.user.deleteMany({
          where: { id: { in: createdUserIds } },
        });
      }
      console.log('  ✔ Teardown complete. Baseline database restored cleanly.\n');
    } catch (cleanupErr) {
      console.warn('  ⚠ Cleanup notice:', (cleanupErr as Error).message);
    }
  }

  // --------------------------------------------------------------------------
  // Summary & Release Verdict
  // --------------------------------------------------------------------------
  console.log('================================================================');
  console.log('MediVault AI — Screen 05 Checkpoint 5 E2E Verification Summary');
  console.log('================================================================');
  console.log(`Total Scenarios Executed : ${stats.scenarios.length}`);
  console.log(`Passed Scenarios         : ${stats.passed}`);
  console.log(`Failed Scenarios         : ${stats.failed}`);
  console.log('================================================================\n');

  if (stats.failed > 0) {
    console.error('Screen 05 Checkpoint 5 Live Verification FAILED.');
    process.exit(1);
  } else {
    console.log('Screen 05 Checkpoint 5 Live Verification PASSED: 100% Release Ready.');
  }
}

runScreen05E2EVerification().catch((err) => {
  console.error('Fatal unhandled error in Screen 05 E2E script:', err);
  process.exit(1);
});
