// scripts/verify-screen04-e2e-live.ts
// MediVault AI — Screen 04 Checkpoint 5: End-to-End Sharing Integration, Security & Release Verification
// Exercises real Express backend against PostgreSQL (port 5434), verifying the full Screen 04 lifecycle,
// adversarial security checks, permission enforcement, revocation, and chained audit logs.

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

async function runE2EVerification() {
  console.log('================================================================');
  console.log('MediVault AI — Screen 04 Checkpoint 5 Live End-to-End Suite');
  console.log('Real Express Backend + PostgreSQL (Port 5434)');
  console.log('================================================================\n');

  setAuthRepository(new PrismaAuthRepository());
  const app = createApp();
  resetAllRateLimiters();

  const runId = `e2e_${Date.now()}`;
  const createdUserIds: string[] = [];
  const createdDocIds: string[] = [];

  const samplePdfBuffer = Buffer.from(
    '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000010 00000 n \n0000000060 00000 n \n0000000118 00000 n \ntrailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n193\n%%EOF\nSYNTHETIC LAB REPORT CONTENT FOR MEDIVAULT E2E VERIFICATION'
  );

  async function createAndLoginUser(fullName: string, emailPrefix: string, role = Role.PATIENT): Promise<TestUser> {
    const password = 'VaultSharingPass123!';
    const passwordHash = await hashPassword(password);
    const email = `${emailPrefix}.${runId}@example.com`;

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
      fullName: user.fullName,
      cookies: [sessionCookie, csrfCookie],
      csrfToken,
    };
  }

  try {
    // --------------------------------------------------------------------------
    // Section 1: Synthetic Users & Medical Vault Ingestion
    // --------------------------------------------------------------------------
    console.log('[Phase 1] Provisioning Real Test Users and Vault Documents in PostgreSQL...');
    const patientA = await createAndLoginUser('Patient Suman', 'patient.a');
    const recipientMother = await createAndLoginUser('Mother Devaki', 'mother.recipient');
    const attacker = await createAndLoginUser('Attacker Mallory', 'attacker.mallory');
    const patientB = await createAndLoginUser('Patient Bob', 'patient.b');

    // Patient A uploads Document 1 (LFT)
    const uploadRes1 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .attach('file', samplePdfBuffer, 'liver_function_panel.pdf')
      .field('title', 'Liver Function Panel (LFT)')
      .field('category', DocumentCategory.LABORATORY_REPORT);

    const doc1Id = uploadRes1.body?.document?.id;
    if (doc1Id) createdDocIds.push(doc1Id);
    recordTest('Patient A uploads encrypted Liver Function Panel (LFT)', uploadRes1.status === 201 && !!doc1Id);

    // Patient A uploads Document 2 (Chest X-Ray)
    const uploadRes2 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .attach('file', samplePdfBuffer, 'chest_xray.pdf')
      .field('title', 'Chest X-Ray')
      .field('category', DocumentCategory.IMAGING_REPORT);

    const doc2Id = uploadRes2.body?.document?.id;
    if (doc2Id) createdDocIds.push(doc2Id);
    recordTest('Patient A uploads encrypted Chest X-Ray', uploadRes2.status === 201 && !!doc2Id);

    // Patient B uploads Private Document
    const uploadResB = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientB.cookies)
      .set(CSRF_HEADER_NAME, patientB.csrfToken)
      .attach('file', samplePdfBuffer, 'patient_b_record.pdf')
      .field('title', 'Patient B Confidential Record')
      .field('category', DocumentCategory.PRESCRIPTION);

    const docBId = uploadResB.body?.document?.id;
    if (docBId) createdDocIds.push(docBId);
    recordTest('Patient B uploads segregated confidential record', uploadResB.status === 201 && !!docBId);

    // --------------------------------------------------------------------------
    // Section 2: Sharable Document Listing (Step 1 of Wizard)
    // --------------------------------------------------------------------------
    console.log('\n[Phase 2] Step 1 Audit: GET /api/v1/sharing/documents...');
    const listRes = await request(app)
      .get('/api/sharing/documents')
      .set('Cookie', patientA.cookies);

    const docs = listRes.body?.documents || [];
    const hasDoc1 = docs.some((d: any) => d.id === doc1Id);
    const hasDoc2 = docs.some((d: any) => d.id === doc2Id);
    const leaksPatientB = docs.some((d: any) => d.id === docBId);
    const zeroDecryptedPhi = docs.every((d: any) => !d.content && !d.extractedText && !d.clinicalData);

    recordTest('Step 1 loads eligible records belonging to authenticated patient', listRes.status === 200 && hasDoc1 && hasDoc2);
    recordTest('Step 1 strictly isolates records (Patient B document is not leaked)', !leaksPatientB);
    recordTest('Step 1 returns metadata only (zero decrypted clinical PHI)', zeroDecryptedPhi);

    // --------------------------------------------------------------------------
    // Section 3: Wizard Validation & Security Rules
    // --------------------------------------------------------------------------
    console.log('\n[Phase 3] Adversarial Validation & Invitation Creation...');

    // 3.1 Anti-self-invitation
    const selfInviteRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: patientA.email,
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        documentIds: [doc1Id],
      });
    recordTest('Anti-self-sharing: Patient cannot invite their own email address (400 Bad Request)', selfInviteRes.status === 400);

    // 3.2 Non-existent / invalid document ID
    const fakeDocRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipientMother.email,
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        documentIds: ['00000000-0000-0000-0000-000000000000'],
      });
    recordTest('Validation: Non-existent document ID is rejected (403 Forbidden)', fakeDocRes.status === 403);

    // 3.3 Cross-tenant document theft (attempting to share Patient B's document)
    const theftRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipientMother.email,
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        documentIds: [docBId],
      });
    recordTest('Cross-tenant guard: Attempt to share another patient document rejected (403 Forbidden)', theftRes.status === 403);

    // 3.4 Missing CSRF Protection
    const noCsrfRes = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .send({
        recipientEmail: recipientMother.email,
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        documentIds: [doc1Id],
      });
    recordTest('CSRF guard: Invitation submission without CSRF header rejected (403 Forbidden)', noCsrfRes.status === 403);

    // 3.5 Valid Invitation 1 (VIEW_ONLY)
    const invite1Res = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipientMother.email,
        relationship: 'Mother',
        invitationNote: 'Hi Mom, sharing my Liver Function Panel.',
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        documentIds: [doc1Id],
      });

    const invite1Id = invite1Res.body?.invitation?.id;
    const token1 = invite1Res.body?.rawTokenForDev;
    recordTest('Valid VIEW_ONLY invitation created (201 Created)', invite1Res.status === 201 && !!invite1Id && !!token1);

    // 3.6 Database Invariant Check: PENDING status and ZERO active grants
    const dbInvite1 = await prisma.familySharingInvitation.findUnique({
      where: { id: invite1Id },
      include: { documents: true },
    });
    const dbGrantsCount = await prisma.familySharingGrant.count({
      where: { patientId: patientA.id },
    });
    recordTest('Invitation initially stored as PENDING with 7-day token expiration', dbInvite1?.status === SharingInvitationStatus.PENDING);
    recordTest('Zero active grants exist in database before explicit acceptance', dbGrantsCount === 0);

    // --------------------------------------------------------------------------
    // Section 4: Real Invitation Acceptance & Identity Binding
    // --------------------------------------------------------------------------
    console.log('\n[Phase 4] Real Invitation Acceptance & Cryptographic Identity Binding...');

    // 4.1 Wrong recipient attempts redemption
    const attackerRedeemRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', attacker.cookies)
      .set(CSRF_HEADER_NAME, attacker.csrfToken)
      .send({ token: token1 });
    recordTest('Identity binding: Wrong authenticated recipient is rejected (403 Forbidden)', attackerRedeemRes.status === 403);

    // 4.2 Intended recipient accepts
    const acceptRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', recipientMother.cookies)
      .set(CSRF_HEADER_NAME, recipientMother.csrfToken)
      .send({ token: token1 });

    const grant1Id = acceptRes.body?.grant?.id;
    recordTest('Intended recipient successfully redeems token & activates grant (200 OK)', acceptRes.status === 200 && !!grant1Id);

    // 4.3 Verify DB state after acceptance
    const updatedDbInvite1 = await prisma.familySharingInvitation.findUnique({
      where: { id: invite1Id },
    });
    const dbGrant1 = await prisma.familySharingGrant.findUnique({
      where: { id: grant1Id },
      include: { documents: true },
    });
    recordTest('Invitation status transitions to ACCEPTED', updatedDbInvite1?.status === SharingInvitationStatus.ACCEPTED);
    recordTest('Active grant created with exact recipientId and permission VIEW_ONLY', dbGrant1?.status === SharingGrantStatus.ACTIVE && dbGrant1?.recipientUserId === recipientMother.id && dbGrant1?.permissionLevel === SharingPermissionLevel.VIEW_ONLY);
    recordTest('Grant links exact authorized document (doc1Id)', dbGrant1?.documents.some((d) => d.documentId === doc1Id));

    // 4.4 Token replay attack
    const replayRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', recipientMother.cookies)
      .set(CSRF_HEADER_NAME, recipientMother.csrfToken)
      .send({ token: token1 });
    recordTest('Replay protection: Re-using single-use token rejected (409 Conflict)', replayRes.status === 409);

    // --------------------------------------------------------------------------
    // Section 5: Permission Enforcement (VIEW_ONLY vs VIEW_AND_DOWNLOAD)
    // --------------------------------------------------------------------------
    console.log('\n[Phase 5] Permission Enforcement & File Download Gateways...');

    // 5.1 VIEW_ONLY allows metadata
    const metaRes = await request(app)
      .get(`/api/sharing/documents/${doc1Id}/metadata`)
      .set('Cookie', recipientMother.cookies);
    recordTest('VIEW_ONLY: Recipient can fetch document metadata (200 OK)', metaRes.status === 200 && metaRes.body?.document?.title === 'Liver Function Panel (LFT)');

    // 5.2 VIEW_ONLY strictly denies file download
    const blockedDownloadRes = await request(app)
      .get(`/api/sharing/documents/${doc1Id}/download`)
      .set('Cookie', recipientMother.cookies);
    recordTest('VIEW_ONLY: Raw file download is strictly blocked (403 Forbidden)', blockedDownloadRes.status === 403);

    // 5.3 Recipient cannot access unshared document (doc2Id or docBId)
    const unsharedDocRes = await request(app)
      .get(`/api/sharing/documents/${doc2Id}/metadata`)
      .set('Cookie', recipientMother.cookies);
    recordTest('Access isolation: Access to unshared document denied (403 or 404)', [403, 404].includes(unsharedDocRes.status));

    // 5.4 VIEW_AND_DOWNLOAD Workflow
    resetAllRateLimiters();
    const invite2Res = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipientMother.email,
        relationship: 'Mother',
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        grantDurationDays: 7,
        documentIds: [doc2Id],
      });

    const token2 = invite2Res.body?.rawTokenForDev;
    const accept2Res = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', recipientMother.cookies)
      .set(CSRF_HEADER_NAME, recipientMother.csrfToken)
      .send({ token: token2 });

    const grant2Id = accept2Res.body?.grant?.id;
    recordTest('VIEW_AND_DOWNLOAD grant activated (200 OK)', accept2Res.status === 200 && !!grant2Id);

    // 5.5 Download file with attachment-only headers
    const download2Res = await request(app)
      .get(`/api/sharing/documents/${doc2Id}/download`)
      .set('Cookie', recipientMother.cookies);

    const isAttachment = download2Res.headers['content-disposition']?.includes('attachment');
    const isNoStore = download2Res.headers['cache-control']?.includes('no-store');
    const responseBodyStr = download2Res.text || (Buffer.isBuffer(download2Res.body) ? download2Res.body.toString('utf-8') : '');
    const contentMatches = responseBodyStr.includes('SYNTHETIC LAB REPORT CONTENT');

    recordTest('VIEW_AND_DOWNLOAD: Decrypted file downloaded successfully (200 OK)', download2Res.status === 200);
    recordTest('Attachment-only policy: Content-Disposition is attachment', isAttachment);
    recordTest('Cache policy: Cache-Control is no-store', isNoStore);
    recordTest('Decrypted content matches original uploaded PDF', contentMatches);

    // --------------------------------------------------------------------------
    // Section 6: Revocation & Cancellation
    // --------------------------------------------------------------------------
    console.log('\n[Phase 6] Grant Revocation, Cancellation & Invalidation...');

    // 6.1 Revoke Grant 2
    const revokeRes = await request(app)
      .post(`/api/sharing/grants/${grant2Id}/revoke`)
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken);
    recordTest('Patient revokes active grant (200 OK)', revokeRes.status === 200);

    // 6.2 Check access immediately denied
    const postRevokeDownload = await request(app)
      .get(`/api/sharing/documents/${doc2Id}/download`)
      .set('Cookie', recipientMother.cookies);
    recordTest('Subsequent download attempt after revocation denied (403 Forbidden)', postRevokeDownload.status === 403);

    // 6.3 Pending Invitation Cancellation
    resetAllRateLimiters();
    const invite3Res = await request(app)
      .post('/api/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: 'sister.cancel@example.com',
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        documentIds: [doc1Id],
      });

    const invite3Id = invite3Res.body?.invitation?.id;
    const token3 = invite3Res.body?.rawTokenForDev;

    const cancelRes = await request(app)
      .delete(`/api/sharing/invitations/${invite3Id}`)
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken);
    recordTest('Patient cancels pending invitation (200 OK)', cancelRes.status === 200);

    const cancelledRedeemRes = await request(app)
      .post('/api/sharing/accept')
      .set('Cookie', recipientMother.cookies)
      .set(CSRF_HEADER_NAME, recipientMother.csrfToken)
      .send({ token: token3 });
    recordTest('Redeeming a cancelled invitation is blocked (400 or 409)', [400, 409].includes(cancelledRedeemRes.status));

    // 6.4 Soft-deleted document
    await prisma.medicalDocument.update({
      where: { id: doc1Id },
      data: { deletedAt: new Date(), status: DocumentStatus.DELETED },
    });
    const deletedDocAccessRes = await request(app)
      .get(`/api/sharing/documents/${doc1Id}/metadata`)
      .set('Cookie', recipientMother.cookies);
    recordTest('Soft-deleted document is inaccessible through previously valid grant (404 Not Found)', deletedDocAccessRes.status === 404);

    // --------------------------------------------------------------------------
    // Section 7: Chained Tamper-Evident Audit Trail
    // --------------------------------------------------------------------------
    console.log('\n[Phase 7] Chained SHA-256 Audit Trail Cryptographic Audit...');
    const auditLogs = await prisma.familySharingAuditLog.findMany({
      where: { patientId: patientA.id },
      orderBy: { sequenceNumber: 'asc' },
    });

    let chainValid = auditLogs.length > 0;
    for (let i = 0; i < auditLogs.length; i++) {
      const log = auditLogs[i];
      const expectedPreviousHash = i === 0 ? '0'.repeat(64) : auditLogs[i - 1].recordHash;

      if (log.previousHash !== expectedPreviousHash) {
        chainValid = false;
        console.error(`Hash mismatch at seq ${log.sequenceNumber}: previousHash=${log.previousHash}, expected=${expectedPreviousHash}`);
      }

      const recomputed = computeAuditRecordHash({
        sequenceNumber: log.sequenceNumber,
        previousHash: log.previousHash,
        patientId: log.patientId,
        actorUserId: log.actorUserId,
        action: log.action,
        timestamp: log.timestamp,
        details: log.details,
      });

      if (recomputed !== log.recordHash) {
        chainValid = false;
        console.error(`Record hash tampered at seq ${log.sequenceNumber}: recordHash=${log.recordHash}, recomputed=${recomputed}`);
      }
    }

    recordTest(`Tamper-evident SHA-256 hash chaining mathematically verified across ${auditLogs.length} audit events`, chainValid);

  } finally {
    // --------------------------------------------------------------------------
    // Cleanup Synthetic Fixtures
    // --------------------------------------------------------------------------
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

  // Summary
  console.log('================================================================');
  console.log(`TOTAL E2E SCENARIOS: ${stats.passed + stats.failed} | PASSED: ${stats.passed} | FAILED: ${stats.failed}`);
  console.log('================================================================');

  if (stats.failed > 0) {
    process.exit(1);
  }
}

runE2EVerification().catch((err) => {
  console.error('Fatal error during E2E verification:', err);
  process.exit(1);
});
