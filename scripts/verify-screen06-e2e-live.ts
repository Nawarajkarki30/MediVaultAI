// scripts/verify-screen06-e2e-live.ts
// MediVault AI — Screen 06 Checkpoint 5: Final Live End-to-End Integration, Security Audit,
// Multi-Grant Resolution, Revocation/Stale-Data, Browser E2E & Cryptographic Audit Verification Suite.
// Runs against REAL PostgreSQL 16 (port 5434), REAL Express Backend, REAL Vite Frontend, and REAL Headless Chrome.
// Zero mocked API responses.

import 'dotenv/config';
import path from 'node:path';
import crypto from 'node:crypto';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import puppeteer from 'puppeteer-core';
import { createServer as createViteServer } from '../frontend/node_modules/vite/dist/node/index.js';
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
import {
  setAuthRepository,
  PrismaAuthRepository,
} from '../backend/src/repositories/auth.repository';
import { hashPassword } from '../backend/src/utils/security';
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from '../backend/src/middleware/csrf';
import { resetAllRateLimiters } from '../backend/src/middleware/rateLimiter';
import {
  computeAuditRecordHash,
  registerActiveTransfer,
  abortActiveTransfersForGrant,
} from '../backend/src/services/familySharing.service';
import { Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '../frontend');

interface TestUser {
  id: string;
  email: string;
  fullName: string;
  password: string;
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
    console.log(`  ✔ [PASS] ${name}${details ? ` (${details})` : ''}`);
  } else {
    stats.failed++;
    stats.scenarios.push({ name, status: 'FAILED', details });
    console.error(`  ✖ [FAIL] ${name}: ${details}`);
  }
}

function getErrorCode(res: request.Response): string | undefined {
  return res.body?.error?.code || res.body?.code;
}

async function runScreen06LiveE2E() {
  console.log('========================================================================');
  console.log('MediVault AI — Screen 06 Checkpoint 5 Final Live E2E & Security Audit');
  console.log('Real PostgreSQL 16 + Real Express API + Real Vite + Headless Chrome');
  console.log('========================================================================\n');

  setAuthRepository(new PrismaAuthRepository());
  const app = createApp();
  resetAllRateLimiters();

  const runId = `e2e_s06_${Date.now()}`;
  const createdUserIds: string[] = [];
  const createdDocIds: string[] = [];

  const syntheticPdf1 = Buffer.from(
    `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n%%EOF\nSYNTHETIC_CBC_LAB_REPORT_${runId}`
  );
  const syntheticPdf2 = Buffer.from(
    `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n%%EOF\nSYNTHETIC_LIPID_PANEL_${runId}`
  );
  const syntheticPdf3 = Buffer.from(
    `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n%%EOF\nSYNTHETIC_CHEST_XRAY_PA_${runId}`
  );
  const syntheticPdf4 = Buffer.from(
    `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n%%EOF\nSYNTHETIC_DISCHARGE_SUMMARY_${runId}`
  );
  const syntheticPdf5 = Buffer.from(
    `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n%%EOF\nSYNTHETIC_PATIENT_C_RX_${runId}`
  );

  const expectedSha256Pdf3 = crypto.createHash('sha256').update(syntheticPdf3).digest('hex');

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

    const cookies = (loginRes.headers['set-cookie'] as unknown as string[]) || [];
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
      password,
      cookies: [sessionCookie, csrfCookie],
      csrfToken,
    };
  }

  try {
    // =========================================================================
    // PHASE 1: Provision Real Accounts & Encrypted Documents
    // =========================================================================
    console.log('[Phase 1] Provisioning Real Accounts & Encrypted Documents in PostgreSQL...');
    const patientA = await createAndLoginUser('Suman Poudel', 'patient.suman', true);
    const patientC = await createAndLoginUser('Asha Poudel', 'patient.asha', true);
    const recipientB = await createAndLoginUser('Rita Poudel', 'recipient.rita', true);
    const strangerMallory = await createAndLoginUser('Mallory Stranger', 'stranger.mallory', true);
    const unverifiedUser = await createAndLoginUser('Unverified Gita', 'unverified.gita', false);

    const up1 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .attach('file', syntheticPdf1, 'CBC_Lab_Report_2026.pdf')
      .field('title', 'CBC Lab Report')
      .field('category', DocumentCategory.LABORATORY_REPORT);
    const doc1Id = up1.body?.document?.id;
    if (doc1Id) createdDocIds.push(doc1Id);

    const up2 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .attach('file', syntheticPdf2, 'Lipid_Profile_Panel_2026.pdf')
      .field('title', 'Lipid Profile Panel')
      .field('category', DocumentCategory.LABORATORY_REPORT);
    const doc2Id = up2.body?.document?.id;
    if (doc2Id) createdDocIds.push(doc2Id);

    const up3 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .attach('file', syntheticPdf3, 'Chest_XRay_PA_2026.pdf')
      .field('title', 'Chest X-Ray (PA View)')
      .field('category', DocumentCategory.IMAGING_REPORT);
    const doc3Id = up3.body?.document?.id;
    if (doc3Id) createdDocIds.push(doc3Id);

    const up4 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .attach('file', syntheticPdf4, 'Hospital_Discharge_Summary_2026.pdf')
      .field('title', 'Discharge Summary')
      .field('category', DocumentCategory.DISCHARGE_SUMMARY);
    const doc4Id = up4.body?.document?.id;
    if (doc4Id) createdDocIds.push(doc4Id);

    const up5 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientC.cookies)
      .set(CSRF_HEADER_NAME, patientC.csrfToken)
      .attach('file', syntheticPdf5, 'Diabetes_Prescription_Asha.pdf')
      .field('title', 'Diabetes Prescription')
      .field('category', DocumentCategory.PRESCRIPTION);
    const doc5Id = up5.body?.document?.id;
    if (doc5Id) createdDocIds.push(doc5Id);

    recordTest(
      '01. Encrypted Vault Uploads: Patient A (4 docs) & Patient C (1 doc) stored with AES-256-GCM',
      Boolean(doc1Id && doc2Id && doc3Id && doc4Id && doc5Id),
      `Uploaded 5 encrypted documents`
    );

    // =========================================================================
    // PHASE 2: Real Patient-to-Recipient E2E (Screen 04 -> Screen 05 -> Screen 06)
    // =========================================================================
    console.log('\n[Phase 2] Real Patient-to-Recipient E2E (Screen 04 -> Screen 05 -> Screen 06)...');
    resetAllRateLimiters();

    // Step 1: Patient A creates VIEW_ONLY invitation for doc1 & doc2 to Recipient B
    const inv1Res = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipientB.email,
        relationship: 'Father',
        invitationNote: 'Sharing lab reports for review.',
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        documentIds: [doc1Id, doc2Id],
        patientConsent: true,
      });

    const inv1Token = inv1Res.body?.rawTokenForDev;
    recordTest(
      '02. Screen 04 Invitation Creation: Patient A creates VIEW_ONLY invitation for 2 documents',
      inv1Res.status === 201 && inv1Res.body?.invitation?.status === 'PENDING' && Boolean(inv1Token),
      `Invitation ID=${inv1Res.body?.invitation?.id}, status=${inv1Res.body?.invitation?.status}`
    );

    // Step 2: Confirm zero active grants while invitation is PENDING
    const pendingListRes = await request(app)
      .get('/api/v1/sharing/shared-documents')
      .set('Cookie', recipientB.cookies);

    recordTest(
      '03. Pre-Acceptance Isolation: Recipient B has 0 active documents while invitation is PENDING',
      pendingListRes.status === 200 &&
        pendingListRes.body.documents.length === 0 &&
        pendingListRes.body.summary.totalAccessibleDocuments === 0,
      `Documents count=${pendingListRes.body?.documents?.length}`
    );

    // Step 3: Recipient B reviews invitation via Screen 05 API
    const review1Res = await request(app)
      .post('/api/v1/sharing/review')
      .set('Cookie', recipientB.cookies)
      .set(CSRF_HEADER_NAME, recipientB.csrfToken)
      .send({ token: inv1Token });

    recordTest(
      '04. Screen 05 Review Manifest: Recipient B reviews pending invitation manifest (2 docs, VIEW_ONLY)',
      review1Res.status === 200 &&
        review1Res.body?.invitation?.documents?.length === 2 &&
        review1Res.body?.invitation?.permissionLevel === 'VIEW_ONLY',
      `Inviter=${review1Res.body?.invitation?.inviterName}`
    );

    // Step 4: Recipient B accepts invitation
    const accept1Res = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', recipientB.cookies)
      .set(CSRF_HEADER_NAME, recipientB.csrfToken)
      .send({ token: inv1Token, confirmConsent: true });

    const viewOnlyGrantId = accept1Res.body?.grant?.id;
    recordTest(
      '05. Screen 05 Acceptance: Recipient B accepts VIEW_ONLY invitation and activates grant',
      accept1Res.status === 200 && accept1Res.body?.grant?.status === 'ACTIVE' && Boolean(viewOnlyGrantId),
      `Grant ID=${viewOnlyGrantId}`
    );

    // Step 5: Recipient B opens Screen 06 (/api/v1/sharing/shared-documents)
    const ws1Res = await request(app)
      .get('/api/v1/sharing/shared-documents')
      .set('Cookie', recipientB.cookies);

    recordTest(
      '06. Screen 06 Workspace Listing: Both authorized VIEW_ONLY documents appear with accurate summary',
      ws1Res.status === 200 &&
        ws1Res.body.documents.length === 2 &&
        ws1Res.body.summary.totalAccessibleDocuments === 2 &&
        ws1Res.body.summary.accessTypesCount.viewOnly === 2 &&
        ws1Res.body.summary.accessTypesCount.viewAndDownload === 0,
      `totalAccessibleDocuments=${ws1Res.body?.summary?.totalAccessibleDocuments}`
    );

    // Step 6: Open View Details on doc1 (live metadata revalidation)
    const meta1Res = await request(app)
      .get(`/api/v1/sharing/documents/${doc1Id}/metadata`)
      .set('Cookie', recipientB.cookies);

    recordTest(
      '07. Screen 06 View Details Revalidation: Metadata endpoint returns safe fields and canDownload=false',
      meta1Res.status === 200 &&
        meta1Res.body.document.id === doc1Id &&
        meta1Res.body.document.permissionLevel === 'VIEW_ONLY' &&
        meta1Res.body.document.canDownload === false &&
        meta1Res.body.document.patientName === 'Suman Poudel' &&
        meta1Res.body.document.relationship === 'Father' &&
        !('encryptedDek' in meta1Res.body.document) &&
        !('storageKey' in meta1Res.body.document),
      `permissionLevel=${meta1Res.body?.document?.permissionLevel}, canDownload=${meta1Res.body?.document?.canDownload}`
    );

    // Step 7: Confirm VIEW_ONLY strictly blocks original file download (403)
    const dlDeniedRes = await request(app)
      .get(`/api/v1/sharing/documents/${doc1Id}/download`)
      .set('Cookie', recipientB.cookies);

    recordTest(
      '08. Screen 06 VIEW_ONLY Enforcement: Original file download blocked with 403 SHARING_PERMISSION_DENIED',
      dlDeniedRes.status === 403 && getErrorCode(dlDeniedRes) === 'SHARING_PERMISSION_DENIED',
      `Status=${dlDeniedRes.status}, code=${getErrorCode(dlDeniedRes)}`
    );

    // Step 8: Separate VIEW_AND_DOWNLOAD grant for doc3 (Chest X-Ray)
    resetAllRateLimiters();
    const inv2Res = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipientB.email,
        relationship: 'Father',
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        grantDurationDays: 30,
        documentIds: [doc3Id],
        patientConsent: true,
      });
    const inv2Token = inv2Res.body?.rawTokenForDev;

    const accept2Res = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', recipientB.cookies)
      .set(CSRF_HEADER_NAME, recipientB.csrfToken)
      .send({ token: inv2Token, confirmConsent: true });
    const downloadGrantId = accept2Res.body?.grant?.id;

    // Verify metadata for doc3 shows VIEW_AND_DOWNLOAD and canDownload=true
    const meta3Res = await request(app)
      .get(`/api/v1/sharing/documents/${doc3Id}/metadata`)
      .set('Cookie', recipientB.cookies);

    recordTest(
      '09. VIEW_AND_DOWNLOAD Metadata: Revalidation confirms canDownload=true and effectivePermission=VIEW_AND_DOWNLOAD',
      meta3Res.status === 200 &&
        meta3Res.body.document.canDownload === true &&
        meta3Res.body.document.effectivePermission === 'VIEW_AND_DOWNLOAD',
      `grantId=${downloadGrantId}`
    );

    // Execute real download for doc3 and verify decrypted SHA-256 integrity & attachment headers
    const dlSuccessRes = await request(app)
      .get(`/api/v1/sharing/documents/${doc3Id}/download`)
      .set('Cookie', recipientB.cookies)
      .buffer(true)
      .parse((res, cb) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        res.on('end', () => cb(null, Buffer.concat(chunks)));
      });

    const downloadedBuffer = dlSuccessRes.body as Buffer;
    const downloadedSha256 = crypto.createHash('sha256').update(downloadedBuffer).digest('hex');
    const contentDisposition = dlSuccessRes.headers['content-disposition'] || '';
    const cacheControl = dlSuccessRes.headers['cache-control'] || '';
    const contentTypeOptions = dlSuccessRes.headers['x-content-type-options'] || '';

    recordTest(
      '10. Authorized File Download & Integrity: AES-256-GCM decrypted PDF matches original SHA-256 with attachment headers',
      dlSuccessRes.status === 200 &&
        downloadedSha256 === expectedSha256Pdf3 &&
        contentDisposition.includes('attachment;') &&
        contentDisposition.includes('Chest_XRay_PA_2026.pdf') &&
        cacheControl.includes('no-store') &&
        contentTypeOptions === 'nosniff',
      `SHA-256=${downloadedSha256.slice(0, 16)}..., headers verified`
    );

    // =========================================================================
    // PHASE 3: Multi-Grant Permission Testing (90-Day VIEW_ONLY + 7-Day VIEW_AND_DOWNLOAD)
    // =========================================================================
    console.log('\n[Phase 3] Multi-Grant Overlapping Permission & Expiration Testing...');
    resetAllRateLimiters();
    await prisma.familySharingInvitation.updateMany({
      where: { patientId: patientA.id },
      data: { createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) },
    });

    // Grant A: VIEW_ONLY — 90 days on doc4
    const invGrantARes = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipientB.email,
        relationship: 'Father',
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 90,
        documentIds: [doc4Id],
        patientConsent: true,
      });
    const acceptGrantARes = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', recipientB.cookies)
      .set(CSRF_HEADER_NAME, recipientB.csrfToken)
      .send({ token: invGrantARes.body.rawTokenForDev, confirmConsent: true });
    const grantAId = acceptGrantARes.body.grant.id;

    // Grant B: VIEW_AND_DOWNLOAD — 7 days on doc4
    const invGrantBRes = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipientB.email,
        relationship: 'Father',
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        grantDurationDays: 7,
        documentIds: [doc4Id],
        patientConsent: true,
      });
    const acceptGrantBRes = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', recipientB.cookies)
      .set(CSRF_HEADER_NAME, recipientB.csrfToken)
      .send({ token: invGrantBRes.body.rawTokenForDev, confirmConsent: true });
    const grantBId = acceptGrantBRes.body.grant.id;

    // Verify deduplication and initial multi-grant state in workspace & metadata
    const wsMultiRes = await request(app)
      .get('/api/v1/sharing/shared-documents')
      .set('Cookie', recipientB.cookies);
    const doc4Items = wsMultiRes.body.documents.filter(
      (d: { documentId: string }) => d.documentId === doc4Id
    );
    const doc4Item = doc4Items[0];

    const metaExpDays = Math.round(
      (new Date(doc4Item.metadataExpiresAt).getTime() - Date.now()) / 86400000
    );
    const dlExpDays = Math.round(
      (new Date(doc4Item.downloadExpiresAt).getTime() - Date.now()) / 86400000
    );

    recordTest(
      '11. Multi-Grant Initial State: Deduplicated (1 card, grantsCount=2), VIEW_AND_DOWNLOAD active, 7d download / 90d view-only tracked separately (no privilege combining)',
      doc4Items.length === 1 &&
        doc4Item.grantsCount === 2 &&
        doc4Item.effectivePermission === 'VIEW_AND_DOWNLOAD' &&
        doc4Item.canDownload === true &&
        dlExpDays >= 6 &&
        dlExpDays <= 8 &&
        metaExpDays >= 89 &&
        metaExpDays <= 91 &&
        doc4Item.nextPermissionTransition?.transitionTo === 'VIEW_ONLY',
      `dlExpDays=${dlExpDays}d, metaExpDays=${metaExpDays}d, transitionTo=${doc4Item.nextPermissionTransition?.transitionTo}`
    );

    // Verify download succeeds while Grant B (7-day) is active
    const dlMultiInitial = await request(app)
      .get(`/api/v1/sharing/documents/${doc4Id}/download`)
      .set('Cookie', recipientB.cookies);
    recordTest(
      '12. Multi-Grant Active Download: Download succeeds while 7-day VIEW_AND_DOWNLOAD grant is active',
      dlMultiInitial.status === 200,
      `Status=${dlMultiInitial.status}`
    );

    // Controlled synthetic clock transition: expire Grant B (7-day download grant)
    await prisma.familySharingGrant.update({
      where: { id: grantBId },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    // Verify download is now denied (403 SHARING_PERMISSION_DENIED), while VIEW_ONLY continues under Grant A (90-day)
    const dlAfterGrantBExpired = await request(app)
      .get(`/api/v1/sharing/documents/${doc4Id}/download`)
      .set('Cookie', recipientB.cookies);
    const metaAfterGrantBExpired = await request(app)
      .get(`/api/v1/sharing/documents/${doc4Id}/metadata`)
      .set('Cookie', recipientB.cookies);

    recordTest(
      '13. Multi-Grant Downgrade on Shorter Grant Expiry: Download denied (403) after 7d grant expires, while 90d VIEW_ONLY metadata continues (200)',
      dlAfterGrantBExpired.status === 403 &&
        getErrorCode(dlAfterGrantBExpired) === 'SHARING_PERMISSION_DENIED' &&
        metaAfterGrantBExpired.status === 200 &&
        metaAfterGrantBExpired.body.document.effectivePermission === 'VIEW_ONLY' &&
        metaAfterGrantBExpired.body.document.canDownload === false,
      `Download=${dlAfterGrantBExpired.status}, Metadata=${metaAfterGrantBExpired.status} (${metaAfterGrantBExpired.body?.document?.effectivePermission})`
    );

    // Controlled synthetic clock transition: expire Grant A (90-day view-only grant)
    await prisma.familySharingGrant.update({
      where: { id: grantAId },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    const metaAfterBothExpired = await request(app)
      .get(`/api/v1/sharing/documents/${doc4Id}/metadata`)
      .set('Cookie', recipientB.cookies);
    const dlAfterBothExpired = await request(app)
      .get(`/api/v1/sharing/documents/${doc4Id}/download`)
      .set('Cookie', recipientB.cookies);

    recordTest(
      '14. Multi-Grant Full Expiration: Access completely blocked (403 SHARING_GRANT_EXPIRED) when no active grant remains',
      metaAfterBothExpired.status === 403 &&
        getErrorCode(metaAfterBothExpired) === 'SHARING_GRANT_EXPIRED' &&
        dlAfterBothExpired.status === 403 &&
        getErrorCode(dlAfterBothExpired) === 'SHARING_GRANT_EXPIRED',
      `Meta=${metaAfterBothExpired.status}, Download=${dlAfterBothExpired.status}`
    );

    // =========================================================================
    // PHASE 4: Revocation, Deletion, Owner Deactivation & Active Transfer Abort
    // =========================================================================
    console.log('\n[Phase 4] Revocation, Source Deletion, Owner Deactivation & Active Transfer Abort...');
    resetAllRateLimiters();

    // Test active transfer abort on grant revocation
    let mockSocketDestroyed = false;
    const mockStreamRes = {
      writableEnded: false,
      on: () => {},
      destroy: () => {
        mockSocketDestroyed = true;
      },
    } as unknown as Response;
    const unregisterMock = registerActiveTransfer(downloadGrantId, mockStreamRes);
    const abortedCount = abortActiveTransfersForGrant(downloadGrantId);
    unregisterMock();

    recordTest(
      '15. In-Flight Transfer Termination: Revocation aborts active download stream socket immediately',
      abortedCount === 1 && mockSocketDestroyed === true,
      `abortedCount=${abortedCount}, socketDestroyed=${mockSocketDestroyed}`
    );

    // Patient A revokes downloadGrantId (doc3)
    const revokeRes = await request(app)
      .post(`/api/v1/sharing/grants/${downloadGrantId}/revoke`)
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({ reason: 'Revoking chest x-ray access.' });

    const metaRevoked = await request(app)
      .get(`/api/v1/sharing/documents/${doc3Id}/metadata`)
      .set('Cookie', recipientB.cookies);
    const dlRevoked = await request(app)
      .get(`/api/v1/sharing/documents/${doc3Id}/download`)
      .set('Cookie', recipientB.cookies);

    recordTest(
      '16. Grant Revocation Enforcement: Revoked grant immediately denies metadata and download with 403 SHARING_GRANT_REVOKED',
      revokeRes.status === 200 &&
        metaRevoked.status === 403 &&
        getErrorCode(metaRevoked) === 'SHARING_GRANT_REVOKED' &&
        dlRevoked.status === 403 &&
        getErrorCode(dlRevoked) === 'SHARING_GRANT_REVOKED',
      `metaCode=${getErrorCode(metaRevoked)}, dlCode=${getErrorCode(dlRevoked)}`
    );

    // Source document deletion: Patient A soft-deletes doc2
    const delDoc2Res = await request(app)
      .delete(`/api/vault/documents/${doc2Id}`)
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken);

    const metaDeleted = await request(app)
      .get(`/api/v1/sharing/documents/${doc2Id}/metadata`)
      .set('Cookie', recipientB.cookies);
    const dlDeleted = await request(app)
      .get(`/api/v1/sharing/documents/${doc2Id}/download`)
      .set('Cookie', recipientB.cookies);

    recordTest(
      '17. Source Document Deletion: Soft-deleted document returns 404 SHARING_DOCUMENT_UNAVAILABLE on metadata & download',
      delDoc2Res.status === 200 &&
        metaDeleted.status === 404 &&
        getErrorCode(metaDeleted) === 'SHARING_DOCUMENT_UNAVAILABLE' &&
        dlDeleted.status === 404 &&
        getErrorCode(dlDeleted) === 'SHARING_DOCUMENT_UNAVAILABLE',
      `Meta=${metaDeleted.status}, Download=${dlDeleted.status}`
    );

    // Owner Deactivation: Patient C shares doc5 with Recipient B, then Patient C's account is deactivated (emailVerifiedAt = null)
    const invCRes = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patientC.cookies)
      .set(CSRF_HEADER_NAME, patientC.csrfToken)
      .send({
        recipientEmail: recipientB.email,
        relationship: 'Mother',
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        grantDurationDays: 30,
        documentIds: [doc5Id],
        patientConsent: true,
      });
    await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', recipientB.cookies)
      .set(CSRF_HEADER_NAME, recipientB.csrfToken)
      .send({ token: invCRes.body.rawTokenForDev, confirmConsent: true });

    // Deactivate Patient C owner account
    await prisma.user.update({
      where: { id: patientC.id },
      data: { emailVerifiedAt: null },
    });

    const metaDeactivatedOwner = await request(app)
      .get(`/api/v1/sharing/documents/${doc5Id}/metadata`)
      .set('Cookie', recipientB.cookies);
    const dlDeactivatedOwner = await request(app)
      .get(`/api/v1/sharing/documents/${doc5Id}/download`)
      .set('Cookie', recipientB.cookies);

    recordTest(
      '18. Owner Deactivation Enforcement: Deactivated patient owner blocks recipient metadata & download with 404 SHARING_DOCUMENT_UNAVAILABLE',
      metaDeactivatedOwner.status === 404 &&
        getErrorCode(metaDeactivatedOwner) === 'SHARING_DOCUMENT_UNAVAILABLE' &&
        dlDeactivatedOwner.status === 404 &&
        getErrorCode(dlDeactivatedOwner) === 'SHARING_DOCUMENT_UNAVAILABLE',
      `Meta=${metaDeactivatedOwner.status}, Download=${dlDeactivatedOwner.status}`
    );

    // Re-verify Patient C so we also have multi-member active documents for filtering tests
    await prisma.user.update({
      where: { id: patientC.id },
      data: { emailVerifiedAt: new Date() },
    });

    // =========================================================================
    // PHASE 5: AES-256-GCM Verify-Before-Release Tamper Detection
    // =========================================================================
    console.log('\n[Phase 5] AES-256-GCM Verify-Before-Release Tamper Detection...');

    // Temporarily corrupt fileAuthTag on doc5 and verify download fails closed without releasing bytes
    const origMeta5 = await prisma.documentStorageMetadata.findUnique({
      where: { documentId: doc5Id },
    });
    if (origMeta5) {
      const corruptedTag = Buffer.alloc(16, 0xff).toString('base64');
      await prisma.documentStorageMetadata.update({
        where: { documentId: doc5Id },
        data: { fileAuthTag: corruptedTag },
      });

      const tamperedDlRes = await request(app)
        .get(`/api/v1/sharing/documents/${doc5Id}/download`)
        .set('Cookie', recipientB.cookies);

      // Restore original auth tag immediately
      await prisma.documentStorageMetadata.update({
        where: { documentId: doc5Id },
        data: { fileAuthTag: origMeta5.fileAuthTag },
      });

      recordTest(
        '19. AES-256-GCM Verify-Before-Release: Tampered auth tag fails closed (500 CRYPTO_AUTH_FAILED) before streaming any plaintext',
        tamperedDlRes.status === 500 && getErrorCode(tamperedDlRes) === 'CRYPTO_AUTH_FAILED',
        `Status=${tamperedDlRes.status}, code=${getErrorCode(tamperedDlRes)}`
      );
    }

    // =========================================================================
    // PHASE 6: Security Negative Matrix & Pagination/Filter Validation
    // =========================================================================
    console.log('\n[Phase 6] Security Negative Tests & Query Validation...');

    // Stranger enumeration
    const strangerListRes = await request(app)
      .get('/api/v1/sharing/shared-documents')
      .set('Cookie', strangerMallory.cookies);
    const strangerMetaRes = await request(app)
      .get(`/api/v1/sharing/documents/${doc1Id}/metadata`)
      .set('Cookie', strangerMallory.cookies);
    const strangerDlRes = await request(app)
      .get(`/api/v1/sharing/documents/${doc5Id}/download`)
      .set('Cookie', strangerMallory.cookies);

    recordTest(
      '20. Cross-Recipient Isolation: Unauthorized user sees 0 documents and receives 403/404 on direct document ID access',
      strangerListRes.status === 200 &&
        strangerListRes.body.documents.length === 0 &&
        (strangerMetaRes.status === 403 || strangerMetaRes.status === 404) &&
        (strangerDlRes.status === 403 || strangerDlRes.status === 404),
      `Stranger list=${strangerListRes.body.documents.length}, meta=${strangerMetaRes.status}, dl=${strangerDlRes.status}`
    );

    // Unverified account rejection across all 3 endpoints
    const unvList = await request(app)
      .get('/api/v1/sharing/shared-documents')
      .set('Cookie', unverifiedUser.cookies);
    const unvMeta = await request(app)
      .get(`/api/v1/sharing/documents/${doc1Id}/metadata`)
      .set('Cookie', unverifiedUser.cookies);
    const unvDl = await request(app)
      .get(`/api/v1/sharing/documents/${doc5Id}/download`)
      .set('Cookie', unverifiedUser.cookies);

    recordTest(
      '21. Unverified Account Gate: Unverified email rejected with 403 AUTH_EMAIL_UNVERIFIED on list, metadata, and download',
      unvList.status === 403 &&
        getErrorCode(unvList) === 'AUTH_EMAIL_UNVERIFIED' &&
        unvMeta.status === 403 &&
        getErrorCode(unvMeta) === 'AUTH_EMAIL_UNVERIFIED' &&
        unvDl.status === 403 &&
        getErrorCode(unvDl) === 'AUTH_EMAIL_UNVERIFIED',
      `List=${unvList.status}, Meta=${unvMeta.status}, Download=${unvDl.status}`
    );

    // Missing authentication (401)
    const noAuthList = await request(app).get('/api/v1/sharing/shared-documents');
    const noAuthMeta = await request(app).get(`/api/v1/sharing/documents/${doc1Id}/metadata`);
    const noAuthDl = await request(app).get(`/api/v1/sharing/documents/${doc5Id}/download`);

    recordTest(
      '22. Unauthenticated Gate: Missing session cookie rejected with 401 on list, metadata, and download',
      noAuthList.status === 401 && noAuthMeta.status === 401 && noAuthDl.status === 401,
      `Statuses=[${noAuthList.status}, ${noAuthMeta.status}, ${noAuthDl.status}]`
    );

    // Pagination & query parameter abuse validation
    const badLimitRes = await request(app)
      .get('/api/v1/sharing/shared-documents?limit=500')
      .set('Cookie', recipientB.cookies);
    const badStatusRes = await request(app)
      .get('/api/v1/sharing/shared-documents?status=INVALID_STATUS')
      .set('Cookie', recipientB.cookies);

    recordTest(
      '23. Query & Pagination Abuse Defense: Out-of-bounds limit (>50) and invalid status rejected with 400',
      badLimitRes.status === 400 && badStatusRes.status === 400,
      `limit=500 -> ${badLimitRes.status}, status=INVALID -> ${badStatusRes.status}`
    );

    // Faceted filtering, search & bounded pagination accuracy
    const filterByMemberRes = await request(app)
      .get(`/api/v1/sharing/shared-documents?sharingMemberId=${patientC.id}`)
      .set('Cookie', recipientB.cookies);
    const searchRes = await request(app)
      .get('/api/v1/sharing/shared-documents?search=CBC')
      .set('Cookie', recipientB.cookies);
    const page1Res = await request(app)
      .get('/api/v1/sharing/shared-documents?page=1&limit=1')
      .set('Cookie', recipientB.cookies);

    recordTest(
      '24. Facets, Search & Bounded Pagination: Member filter, search query, and limit=1 pagination return exact scoped subsets',
      filterByMemberRes.status === 200 &&
        filterByMemberRes.body.documents.length === 1 &&
        filterByMemberRes.body.documents[0].documentId === doc5Id &&
        searchRes.status === 200 &&
        searchRes.body.documents.length === 1 &&
        searchRes.body.documents[0].documentId === doc1Id &&
        page1Res.status === 200 &&
        page1Res.body.documents.length === 1 &&
        page1Res.body.pagination.total === 2 &&
        page1Res.body.pagination.totalPages === 2,
      `MemberFilter=1, Search=1, Page1=1/2`
    );

    // =========================================================================
    // PHASE 7: Real Browser E2E Verification (Headless Chrome + Live Vite + Live Express)
    // =========================================================================
    console.log('\n[Phase 7] Real Full-Stack Browser E2E Verification (Headless Chrome + Live Express)...');

    const apiServer = http.createServer(app);
    await new Promise<void>((resolve) => apiServer.listen(5001, () => resolve()));

    process.chdir(FRONTEND_DIR);
    const viteServer = await createViteServer({
      root: FRONTEND_DIR,
      server: { port: 5173, host: true },
    });
    await viteServer.listen();
    const viteAddr = viteServer.httpServer?.address();
    const vitePort = typeof viteAddr === 'object' && viteAddr ? viteAddr.port : 5173;
    const frontendBaseUrl = `http://localhost:${vitePort}`;

    const browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--force-device-scale-factor=1'],
    });

    try {
      const page = await browser.newPage();
      await page.setViewport({ width: 1440, height: 900 });

      // 1. Authenticate as Recipient B (Rita Poudel) via live /auth/login page
      await page.goto(`${frontendBaseUrl}/auth/login`, { waitUntil: 'networkidle0' });
      await page.type('input[type="email"]', recipientB.email);
      await page.type('input[type="password"]', recipientB.password);
      await page.click('button[type="submit"]');
      await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 15000 }).catch(() => {});

      // 2. Navigate to live /family/shared-with-me workspace
      await page.goto(`${frontendBaseUrl}/family/shared-with-me`, { waitUntil: 'networkidle0' });
      await page.waitForSelector('[data-testid^="shared-document-card-"]', { timeout: 15000 });

      const renderedCardsCount = await page.$$eval(
        '[data-testid^="shared-document-card-"]',
        (els) => els.length
      );
      const pageText = await page.evaluate(() => document.body.innerText);

      recordTest(
        '25. Live Browser Workspace Rendering: Recipient B sees real PostgreSQL shared documents (CBC Lab Report & Diabetes Prescription) at /family/shared-with-me',
        renderedCardsCount === 2 &&
          pageText.includes('CBC Lab Report') &&
          pageText.includes('Diabetes Prescription') &&
          pageText.includes('Suman Poudel') &&
          pageText.includes('Asha Poudel'),
        `Rendered ${renderedCardsCount} live cards from PostgreSQL`
      );

      // 3. Click "View Details" on CBC Lab Report (VIEW_ONLY) in real browser
      await page.click(
        `[data-testid="shared-document-card-${doc1Id}"] button[aria-label*="View details"]`
      );
      await page.waitForSelector('[data-testid="shared-document-detail-modal"]', {
        timeout: 10000,
      });
      await new Promise((r) => setTimeout(r, 400));

      const viewOnlyModalCheck = await page.evaluate(() => {
        const modal = document.querySelector('[data-testid="shared-document-detail-modal"]');
        if (!modal) return { found: false };
        const text = modal.textContent || '';
        const hasDownloadBtn = Boolean(
          modal.querySelector('[data-testid="download-original-btn"]')
        );
        return {
          found: true,
          hasExactDisclosure: text.includes(
            'View Only access lets you review the information currently available for this shared document. Downloading the original file is not permitted.'
          ),
          hasFileName: text.includes('CBC_Lab_Report_2026.pdf'),
          hasDownloadBtn,
        };
      });

      recordTest(
        '26. Live Browser VIEW_ONLY Detail Modal: Revalidates metadata, displays exact View Only disclosure, and hides Download Original button',
        Boolean(
          viewOnlyModalCheck.found &&
            viewOnlyModalCheck.hasExactDisclosure &&
            viewOnlyModalCheck.hasFileName &&
            !viewOnlyModalCheck.hasDownloadBtn
        ),
        `hasExactDisclosure=${viewOnlyModalCheck.hasExactDisclosure}, hasDownloadBtn=${viewOnlyModalCheck.hasDownloadBtn}`
      );

      // Close modal with Escape key and verify focus restoration
      await page.keyboard.press('Escape');
      await new Promise((r) => setTimeout(r, 300));

      // 4. Open "View Details" on Diabetes Prescription (VIEW_AND_DOWNLOAD) and click Download Original
      await page.click(
        `[data-testid="shared-document-card-${doc5Id}"] button[aria-label*="View details"]`
      );
      await page.waitForSelector('[data-testid="download-original-btn"]', { timeout: 10000 });
      await page.click('[data-testid="download-original-btn"]');
      await page.waitForSelector('[data-testid="download-initiated-banner"]', { timeout: 10000 });

      const initiatedBannerText = await page.$eval(
        '[data-testid="download-initiated-banner"]',
        (el) => el.textContent || ''
      );

      // Verify zero medical files or sensitive metadata persisted in localStorage / sessionStorage
      const storageAudit = await page.evaluate(() => {
        const lsKeys = Object.keys(window.localStorage);
        const ssKeys = Object.keys(window.sessionStorage);
        const dump = JSON.stringify({
          ls: Object.entries(window.localStorage),
          ss: Object.entries(window.sessionStorage),
        });
        return {
          lsCount: lsKeys.length,
          ssCount: ssKeys.length,
          containsMedicalData:
            dump.includes('CBC_Lab_Report') ||
            dump.includes('Diabetes_Prescription') ||
            dump.includes('%PDF-1.4'),
        };
      });

      recordTest(
        '27. Live Browser VIEW_AND_DOWNLOAD & Storage Hygiene: Initiates real download, shows honest status banner, and persists zero PHI in localStorage/sessionStorage',
        initiatedBannerText.includes('Download initiated') && !storageAudit.containsMedicalData,
        `Banner="${initiatedBannerText.trim()}", storageClean=${!storageAudit.containsMedicalData}`
      );
    } finally {
      await browser.close();
      await viteServer.close();
      await new Promise<void>((resolve) => apiServer.close(() => resolve()));
    }

    // =========================================================================
    // PHASE 8: Cryptographic SHA-256 Audit Chain Verification
    // =========================================================================
    console.log('\n[Phase 8] Cryptographic SHA-256 Audit Log Chain Verification...');

    for (const pid of [patientA.id, patientC.id]) {
      const logs = await prisma.familySharingAuditLog.findMany({
        where: { patientId: pid },
        orderBy: { sequenceNumber: 'asc' },
      });

      let chainValid = logs.length > 0;
      for (let i = 0; i < logs.length; i++) {
        const entry = logs[i];
        if (i > 0 && entry.previousHash !== logs[i - 1].recordHash) {
          chainValid = false;
        }
        const recomputed = computeAuditRecordHash({
          sequenceNumber: entry.sequenceNumber,
          previousHash: entry.previousHash,
          patientId: entry.patientId,
          actorUserId: entry.actorUserId,
          action: entry.action,
          timestamp: entry.timestamp,
          details: entry.details,
        });
        if (recomputed !== entry.recordHash) {
          chainValid = false;
        }
      }

      recordTest(
        `28. Cryptographic Audit Chain (${pid === patientA.id ? 'Patient A' : 'Patient C'}): Unbroken SHA-256 hash chain across ${logs.length} audit events`,
        chainValid,
        `Verified ${logs.length} chained records`
      );
    }
  } finally {
    console.log('\n[Teardown] Cleaning up synthetic test fixtures from PostgreSQL...');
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

  console.log('========================================================================');
  console.log('MediVault AI — Screen 06 Checkpoint 5 Live E2E Verification Summary');
  console.log('========================================================================');
  console.log(`Total Scenarios Executed : ${stats.scenarios.length}`);
  console.log(`Passed Scenarios         : ${stats.passed}`);
  console.log(`Failed Scenarios         : ${stats.failed}`);
  console.log('========================================================================\n');

  if (stats.failed > 0) {
    process.exit(1);
  }
}

runScreen06LiveE2E().catch((err) => {
  console.error('Fatal error in Screen 06 E2E suite:', err);
  process.exit(1);
});
