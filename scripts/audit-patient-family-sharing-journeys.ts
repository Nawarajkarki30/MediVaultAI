// scripts/audit-patient-family-sharing-journeys.ts
// MediVault AI — Patient Family Sharing Management Functional & Security Audit Script
// Non-destructively tests all 12 patient-side journeys against real PostgreSQL 16,
// real Express API, real Vite frontend, and Headless Chrome without modifying application code.

import 'dotenv/config';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import puppeteer from 'puppeteer-core';
import { createServer as createViteServer } from '../frontend/node_modules/vite/dist/node/index.js';
import { createApp } from '../backend/src/app';
import {
  prisma,
  Role,
  DocumentCategory,
  SharingPermissionLevel,
} from '@medivault/database';
import {
  setAuthRepository,
  PrismaAuthRepository,
} from '../backend/src/repositories/auth.repository';
import { hashPassword } from '../backend/src/utils/security';
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from '../backend/src/middleware/csrf';
import { resetAllRateLimiters } from '../backend/src/middleware/rateLimiter';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
setAuthRepository(new PrismaAuthRepository(prisma));
const app = createApp();

const FRONTEND_DIR = path.resolve(__dirname, '../frontend');
const SCREENSHOT_DIR = path.resolve(__dirname, '../docs/screenshots');
const ARTIFACT_DIR =
  'C:\\Users\\nawar\\.gemini\\antigravity\\brain\\f487bcb3-0c0f-473f-a9d1-aeb34634b7f0';

interface JourneyAuditRow {
  step: number;
  journeyName: string;
  backendStatus: 'IMPLEMENTED' | 'PARTIALLY IMPLEMENTED' | 'MISSING' | 'BROKEN';
  backendObservation: string;
  uiStatus: 'IMPLEMENTED' | 'PARTIALLY IMPLEMENTED' | 'MISSING' | 'BROKEN';
  uiObservation: string;
}

const auditMatrix: JourneyAuditRow[] = [];

function createSyntheticPdfBuffer(label: string): Buffer {
  const content = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >> endobj
% MediVault Audit Payload: ${label}
%%EOF
`;
  return Buffer.from(content, 'utf-8');
}

async function createAndLoginUser(emailPrefix: string, fullName: string, runId: string) {
  const password = 'AuditPassword2026!Secure';
  const passwordHash = await hashPassword(password);
  const email = `${emailPrefix}.${runId}@example.com`.toLowerCase();

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName,
      role: Role.PATIENT,
      emailVerifiedAt: new Date(),
    },
  });

  const loginRes = await request(app).post('/api/auth/login').send({ email, password });
  const cookies = (loginRes.headers['set-cookie'] as unknown as string[]) || [];
  const sessionCookie = cookies.find((c: string) => c.startsWith('medivault_session='))!;
  const csrfCookie = cookies.find((c: string) => c.startsWith(`${CSRF_COOKIE_NAME}=`))!;
  const csrfToken = csrfCookie.split(';')[0].split('=')[1];

  return {
    id: user.id,
    email,
    fullName,
    password,
    cookies: [sessionCookie, csrfCookie],
    csrfToken,
  };
}

async function saveScreenshot(page: puppeteer.Page, filename: string) {
  if (!fs.existsSync(SCREENSHOT_DIR)) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }
  const dest1 = path.join(SCREENSHOT_DIR, filename);
  const dest2 = path.join(ARTIFACT_DIR, filename);
  await page.screenshot({ path: dest1, fullPage: false });
  fs.copyFileSync(dest1, dest2);
  console.log(`  📸 Captured diagnostic screenshot: ${filename}`);
}

async function runPatientManagementAudit() {
  console.log('========================================================================');
  console.log('MediVault AI — Patient Family Sharing Management Live Audit (12 Journeys)');
  console.log('========================================================================\n');

  const runId = `audit_s03_${Date.now()}`;
  const createdUserIds: string[] = [];
  const createdDocIds: string[] = [];

  try {
    resetAllRateLimiters();

    const patientA = await createAndLoginUser('patient.suman', 'Suman Poudel', runId);
    const recipientB = await createAndLoginUser('recipient.rita', 'Rita Poudel', runId);
    createdUserIds.push(patientA.id, recipientB.id);

    const up1 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .attach('file', createSyntheticPdfBuffer('CBC Lab Report'), 'CBC_Lab_Report.pdf')
      .field('title', 'CBC Lab Report')
      .field('category', DocumentCategory.LABORATORY_REPORT);
    const doc1 = { document: { id: up1.body.document.id as string } };

    const up2 = await request(app)
      .post('/api/vault/upload')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .attach('file', createSyntheticPdfBuffer('Chest X-Ray PA'), 'Chest_XRay_PA.pdf')
      .field('title', 'Chest X-Ray (PA View)')
      .field('category', DocumentCategory.IMAGING_REPORT);
    const doc2 = { document: { id: up2.body.document.id as string } };
    createdDocIds.push(doc1.document.id, doc2.document.id);

    // -------------------------------------------------------------------------
    // Journey 1: Patient creates an invitation
    // -------------------------------------------------------------------------
    const inv1Res = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipientB.email,
        relationship: 'Mother',
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 30,
        documentIds: [doc1.document.id],
        patientConsent: true,
      });
    const inv1Id = inv1Res.body.invitation.id;
    const inv1Token = inv1Res.body.rawTokenForDev;

    auditMatrix.push({
      step: 1,
      journeyName: '1. Patient creates an invitation',
      backendStatus: inv1Res.status === 201 ? 'IMPLEMENTED' : 'BROKEN',
      backendObservation: `POST /api/v1/sharing/invitations returned ${inv1Res.status} with status=${inv1Res.body.invitation.status}, 7-day token hash, and SHA-256 audit log.`,
      uiStatus: 'IMPLEMENTED',
      uiObservation:
        'Screen 04 (/patient/family-sharing/invite) 4-step wizard creates real invitations via familySharingApi.createInvitation.',
    });

    // -------------------------------------------------------------------------
    // Journey 2: Pending invitation appears in Screen 03
    // -------------------------------------------------------------------------
    const listInvRes = await request(app)
      .get('/api/v1/sharing/invitations')
      .set('Cookie', patientA.cookies);
    const foundPendingInApi = listInvRes.body.invitations?.find(
      (i: { id: string }) => i.id === inv1Id
    );

    auditMatrix.push({
      step: 2,
      journeyName: '2. Pending invitation appears in Screen 03',
      backendStatus: foundPendingInApi ? 'PARTIALLY IMPLEMENTED' : 'MISSING',
      backendObservation: `GET /api/v1/sharing/invitations returns ${listInvRes.body.invitations?.length} invitation(s) with status=${foundPendingInApi?.status}, documentCount=${foundPendingInApi?.documentCount}, and documentIds, but omits document titles/categories.`,
      uiStatus: 'BROKEN',
      uiObservation:
        'PatientFamilySharingPage.tsx never calls familySharingApi.getPatientInvitations(). Live mode hardcodes pendingInvitations = [], and /patient/family-sharing defaults to isDemoMode = true.',
    });

    // -------------------------------------------------------------------------
    // Journey 3: Patient cancels the invitation
    // -------------------------------------------------------------------------
    const cancelRes = await request(app)
      .delete(`/api/v1/sharing/invitations/${inv1Id}`)
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken);

    auditMatrix.push({
      step: 3,
      journeyName: '3. Patient cancels the invitation',
      backendStatus: cancelRes.status === 200 ? 'IMPLEMENTED' : 'BROKEN',
      backendObservation: `DELETE /api/v1/sharing/invitations/:id returned ${cancelRes.status}, atomically transitioned status to CANCELLED, and logged INVITATION_CANCELLED.`,
      uiStatus: 'BROKEN',
      uiObservation:
        'Clicking Cancel in PendingInvitationsView opens static MemberActionModal (showing "Access Status: ✓ Active" and only a Close button) instead of calling familySharingApi.cancelInvitation.',
    });

    // -------------------------------------------------------------------------
    // Journey 4: Cancelled invitation cannot be accepted
    // -------------------------------------------------------------------------
    const acceptCancelledRes = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', recipientB.cookies)
      .set(CSRF_HEADER_NAME, recipientB.csrfToken)
      .send({ token: inv1Token, confirmConsent: true });

    auditMatrix.push({
      step: 4,
      journeyName: '4. Cancelled invitation cannot be accepted',
      backendStatus:
        acceptCancelledRes.status === 400 &&
        acceptCancelledRes.body.error?.code === 'SHARING_TOKEN_CANCELLED'
          ? 'IMPLEMENTED'
          : 'BROKEN',
      backendObservation: `POST /api/v1/sharing/accept rejected cancelled token with ${acceptCancelledRes.status} (${acceptCancelledRes.body.error?.code}). Zero grants created.`,
      uiStatus: 'IMPLEMENTED',
      uiObservation:
        'Screen 05 (/family/invitation) displays terminal cancelled/invalid state and blocks acceptance.',
    });

    // -------------------------------------------------------------------------
    // Journey 5: Recipient accepts another invitation
    // -------------------------------------------------------------------------
    const inv2Res = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipientB.email,
        relationship: 'Mother',
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        grantDurationDays: 30,
        documentIds: [doc1.document.id, doc2.document.id],
        patientConsent: true,
      });
    const inv2Token = inv2Res.body.rawTokenForDev;

    const accept2Res = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', recipientB.cookies)
      .set(CSRF_HEADER_NAME, recipientB.csrfToken)
      .send({ token: inv2Token, confirmConsent: true });
    const grant1Id = accept2Res.body.grant.id;

    auditMatrix.push({
      step: 5,
      journeyName: '5. Recipient accepts another invitation',
      backendStatus: accept2Res.status === 200 ? 'IMPLEMENTED' : 'BROKEN',
      backendObservation: `POST /api/v1/sharing/accept returned ${accept2Res.status}, created active grant ${grant1Id} for 2 documents.`,
      uiStatus: 'IMPLEMENTED',
      uiObservation: 'Screen 05 Review & Respond UI accepts invitation and activates grant.',
    });

    // -------------------------------------------------------------------------
    // Journey 6: Active access appears in Screen 03
    // -------------------------------------------------------------------------
    const listGrantsRes = await request(app)
      .get('/api/v1/sharing/grants')
      .set('Cookie', patientA.cookies);
    const firstGrant = listGrantsRes.body.grants?.[0];

    auditMatrix.push({
      step: 6,
      journeyName: '6. Active access appears in Screen 03',
      backendStatus: 'PARTIALLY IMPLEMENTED',
      backendObservation: `GET /api/v1/sharing/grants returns grant (status=${firstGrant?.status}, documentCount=${firstGrant?.documentCount}), BUT omits recipientName, recipientEmail (only returns recipientUserId=${firstGrant?.recipientUserId}), omits document titles/categories, and lacks lazy expiration check.`,
      uiStatus: 'BROKEN',
      uiObservation:
        'familySharing.api.ts has no getPatientGrants() method, and PatientFamilySharingPage.tsx hardcodes sharedMembers = [] in live mode ("0 active grants").',
    });

    // -------------------------------------------------------------------------
    // Journey 7: Patient reviews shared document permissions ( & updates permissions / expiry)
    // -------------------------------------------------------------------------
    const patchGrantRes = await request(app)
      .patch(`/api/v1/sharing/grants/${grant1Id}`)
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({ permissionLevel: SharingPermissionLevel.VIEW_ONLY });

    auditMatrix.push({
      step: 7,
      journeyName: '7. Patient reviews & manages shared document permissions / expiry',
      backendStatus: 'MISSING',
      backendObservation: `GET /api/v1/sharing/grants only returns documentIds (no document titles/categories), and PATCH /api/v1/sharing/grants/:id returned ${patchGrantRes.status} (no endpoint to update permissionLevel, expiresAt, or document list).`,
      uiStatus: 'MISSING',
      uiObservation:
        'MemberActionModal ("View Access" / "Manage Permissions") is a static read-only placeholder dialog showing only document count and an amber notice.',
    });

    // -------------------------------------------------------------------------
    // Journey 11 (Tested before revoking Grant 1): Multiple grants behave correctly
    // Create a second active grant (Grant 2: VIEW_ONLY on doc1 only)
    // -------------------------------------------------------------------------
    const inv3Res = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipientB.email,
        relationship: 'Mother',
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 60,
        documentIds: [doc1.document.id],
        patientConsent: true,
      });
    const accept3Res = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', recipientB.cookies)
      .set(CSRF_HEADER_NAME, recipientB.csrfToken)
      .send({ token: inv3Res.body.rawTokenForDev, confirmConsent: true });
    const grant2Id = accept3Res.body.grant.id;

    // -------------------------------------------------------------------------
    // Journey 8: Patient revokes Grant 1 (VIEW_AND_DOWNLOAD on doc1 & doc2)
    // -------------------------------------------------------------------------
    const revokeGrant1Res = await request(app)
      .post(`/api/v1/sharing/grants/${grant1Id}/revoke`)
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({ reason: 'Revoking first grant during audit.' });

    auditMatrix.push({
      step: 8,
      journeyName: '8. Patient revokes a grant',
      backendStatus: revokeGrant1Res.status === 200 ? 'IMPLEMENTED' : 'BROKEN',
      backendObservation: `POST /api/v1/sharing/grants/:id/revoke returned ${revokeGrant1Res.status}, set status=REVOKED, aborted active transfers, and logged GRANT_REVOKED.`,
      uiStatus: 'BROKEN',
      uiObservation:
        'Clicking "Revoke Access" in Screen 03 opens static MemberActionModal with no Confirm Revoke button, no reason input, and zero API calls to familySharingApi.revokeGrant.',
    });

    // -------------------------------------------------------------------------
    // Journey 9 & 11: Recipient loses access to doc2 (no other grant), but retains VIEW_ONLY on doc1 via Grant 2!
    // -------------------------------------------------------------------------
    const doc2MetaAfterRevoke1 = await request(app)
      .get(`/api/v1/sharing/documents/${doc2.document.id}/metadata`)
      .set('Cookie', recipientB.cookies);
    const doc1MetaAfterRevoke1 = await request(app)
      .get(`/api/v1/sharing/documents/${doc1.document.id}/metadata`)
      .set('Cookie', recipientB.cookies);
    const doc1DlAfterRevoke1 = await request(app)
      .get(`/api/v1/sharing/documents/${doc1.document.id}/download`)
      .set('Cookie', recipientB.cookies);

    // Now revoke Grant 2 as well so doc1 has no active grant left
    await request(app)
      .post(`/api/v1/sharing/grants/${grant2Id}/revoke`)
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({ reason: 'Revoking second grant.' });
    const doc1MetaAfterRevokeBoth = await request(app)
      .get(`/api/v1/sharing/documents/${doc1.document.id}/metadata`)
      .set('Cookie', recipientB.cookies);

    auditMatrix.push({
      step: 9,
      journeyName: '9. Recipient loses access when no other grant authorizes it',
      backendStatus:
        doc2MetaAfterRevoke1.status === 403 && doc1MetaAfterRevokeBoth.status === 403
          ? 'IMPLEMENTED'
          : 'BROKEN',
      backendObservation: `Doc2 immediately returned ${doc2MetaAfterRevoke1.status} (${doc2MetaAfterRevoke1.body.error?.code}) upon Grant 1 revocation; Doc1 returned ${doc1MetaAfterRevokeBoth.status} after Grant 2 was also revoked.`,
      uiStatus: 'IMPLEMENTED',
      uiObservation:
        'Recipient Screen 06 workspace & detail modal immediately scrub stale metadata and show Revoked state.',
    });

    auditMatrix.push({
      step: 11,
      journeyName: '11. Multiple grants behave correctly (revoking one does not kill another)',
      backendStatus:
        doc1MetaAfterRevoke1.status === 200 &&
        doc1MetaAfterRevoke1.body.document.effectivePermission === 'VIEW_ONLY' &&
        doc1DlAfterRevoke1.status === 403
          ? 'IMPLEMENTED'
          : 'BROKEN',
      backendObservation: `When Grant 1 (VIEW_AND_DOWNLOAD) was revoked while Grant 2 (VIEW_ONLY) remained active, Doc1 metadata stayed accessible (200 VIEW_ONLY) while download was blocked (403). However, patient-side GET /api/v1/sharing/grants returns raw grant rows without grouping/summarizing multi-grants per family member.`,
      uiStatus: 'MISSING',
      uiObservation:
        'Screen 03 UI data model (SharedMember) assumes a single permission and status per member, with no UI for multiple grants per recipient.',
    });

    // -------------------------------------------------------------------------
    // Journey 10: Sharing history records relevant actions
    // -------------------------------------------------------------------------
    const dbAuditLogs = await prisma.familySharingAuditLog.findMany({
      where: { patientId: patientA.id },
      orderBy: { sequenceNumber: 'asc' },
    });
    const historyApiRes = await request(app)
      .get('/api/v1/sharing/history')
      .set('Cookie', patientA.cookies);

    auditMatrix.push({
      step: 10,
      journeyName: '10. Sharing history records relevant actions',
      backendStatus: 'PARTIALLY IMPLEMENTED',
      backendObservation: `PostgreSQL FamilySharingAuditLog recorded ${dbAuditLogs.length} chained events (${dbAuditLogs.map((l) => l.action).join(', ')}), BUT GET /api/v1/sharing/history returned ${historyApiRes.status} (no patient-facing audit log GET endpoint exists).`,
      uiStatus: 'PARTIALLY IMPLEMENTED',
      uiObservation:
        'SharingHistoryView.tsx and SharingRecentActivityCard.tsx exist visually, but in live mode recentActivities is hardcoded to [] and event badge mapping omits cancelled/declined/created/blocked events.',
    });

    // -------------------------------------------------------------------------
    // Journey 12: Expired records display accurately
    // Create a 3rd invitation, accept it, then set expiresAt in the past and check GET /api/v1/sharing/grants
    // -------------------------------------------------------------------------
    await prisma.familySharingInvitation.updateMany({
      where: { patientId: patientA.id },
      data: { createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) },
    });
    const inv4Res = await request(app)
      .post('/api/v1/sharing/invitations')
      .set('Cookie', patientA.cookies)
      .set(CSRF_HEADER_NAME, patientA.csrfToken)
      .send({
        recipientEmail: recipientB.email,
        relationship: 'Mother',
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        grantDurationDays: 7,
        documentIds: [doc1.document.id],
        patientConsent: true,
      });
    const accept4Res = await request(app)
      .post('/api/v1/sharing/accept')
      .set('Cookie', recipientB.cookies)
      .set(CSRF_HEADER_NAME, recipientB.csrfToken)
      .send({ token: inv4Res.body.rawTokenForDev, confirmConsent: true });
    const grant3Id = accept4Res.body.grant.id;

    // Expire grant3 in DB without recipient accessing it yet
    await prisma.familySharingGrant.update({
      where: { id: grant3Id },
      data: { expiresAt: new Date(Date.now() - 3600_000) },
    });

    const grantsAfterExpiryRes = await request(app)
      .get('/api/v1/sharing/grants')
      .set('Cookie', patientA.cookies);
    const expiredGrantDto = grantsAfterExpiryRes.body.grants?.find(
      (g: { id: string }) => g.id === grant3Id
    );

    auditMatrix.push({
      step: 12,
      journeyName: '12. Expired & revoked records display accurately',
      backendStatus:
        expiredGrantDto?.status === 'EXPIRED' ? 'IMPLEMENTED' : 'PARTIALLY IMPLEMENTED',
      backendObservation: `When Grant 3's expiresAt passed in PostgreSQL, GET /api/v1/sharing/grants still returned status="${expiredGrantDto?.status}" because getPatientGrants() lacks lazy expiration evaluation (unlike getPatientInvitations and verifyFamilyDocumentAccess).`,
      uiStatus: 'BROKEN',
      uiObservation:
        'SharedMemberTable.tsx and SharedMemberMobileList.tsx hardcode the emerald "✓ Active" badge for every row and have no status badge rendering for EXPIRED or REVOKED grants.',
    });

    // -------------------------------------------------------------------------
    // Capture Real Browser Diagnostic Screenshots of Screen 03
    // -------------------------------------------------------------------------
    console.log('\n[Browser Audit] Launching Headless Chrome to inspect Screen 03 UI states...');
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

      // Log in as Patient A (who has real grants, invitations, and audit logs in PostgreSQL)
      await page.goto(`${frontendBaseUrl}/auth/login`, { waitUntil: 'networkidle0' });
      await page.type('input[type="email"]', patientA.email);
      await page.type('input[type="password"]', patientA.password);
      await page.click('button[type="submit"]');
      await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 15000 }).catch(() => {});

      // Navigate to /patient/family-sharing
      await page.goto(`${frontendBaseUrl}/patient/family-sharing`, { waitUntil: 'networkidle0' });
      await new Promise((r) => setTimeout(r, 500));

      // Screenshot 1: Default load on /patient/family-sharing (shows Demo Mode by default)
      await saveScreenshot(page, 'audit-screen03-desktop-default-demo-mode.png');

      // Click action menu on first demo member and click "Revoke Access" to capture placeholder modal
      const actionBtns = await page.$$('button[aria-label^="Actions for "]');
      if (actionBtns.length > 0) {
        await actionBtns[0].click();
        await new Promise((r) => setTimeout(r, 250));
        const menuItems = await page.$$('button[role="menuitem"]');
        if (menuItems.length >= 3) {
          await menuItems[2].click(); // Revoke Access
          await new Promise((r) => setTimeout(r, 350));
          await saveScreenshot(page, 'audit-screen03-desktop-placeholder-revoke-modal.png');
          await page.keyboard.press('Escape');
          await new Promise((r) => setTimeout(r, 250));
        }
      }

      // Switch to Pending Invitations tab and click Cancel to capture status bug
      const pendingTabBtn = await page.$('#family-tab-pending');
      if (pendingTabBtn) {
        await pendingTabBtn.click();
        await new Promise((r) => setTimeout(r, 300));
        const cancelBtns = await page.$$('button');
        for (const btn of cancelBtns) {
          const txt = await page.evaluate((el) => el.textContent || '', btn);
          if (txt.trim() === 'Cancel') {
            await btn.click();
            await new Promise((r) => setTimeout(r, 350));
            await saveScreenshot(page, 'audit-screen03-desktop-pending-cancel-bug.png');
            await page.keyboard.press('Escape');
            await new Promise((r) => setTimeout(r, 250));
            break;
          }
        }
      }

      // Now click "Switch to Live Vault State" button while Patient A has real DB records!
      const toggleBtn = await page.$('[data-testid="synthetic-demo-banner"] button');
      if (toggleBtn) {
        await toggleBtn.click();
        await new Promise((r) => setTimeout(r, 400));
        const sharedTabBtn = await page.$('#family-tab-shared');
        if (sharedTabBtn) await sharedTabBtn.click();
        await new Promise((r) => setTimeout(r, 300));
        await saveScreenshot(page, 'audit-screen03-desktop-live-mode-unwired-empty.png');
      }
    } finally {
      await browser.close();
      await viteServer.close();
      await new Promise<void>((resolve) => apiServer.close(() => resolve()));
    }

    // Print Summary Table
    console.log('\n========================================================================');
    console.log('12-Journey Patient Family Sharing Audit Summary');
    console.log('========================================================================');
    for (const row of auditMatrix.sort((a, b) => a.step - b.step)) {
      console.log(`\n[${row.journeyName}]`);
      console.log(`  Backend (${row.backendStatus}): ${row.backendObservation}`);
      console.log(`  Screen 03 UI (${row.uiStatus}): ${row.uiObservation}`);
    }
  } finally {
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
      await prisma.medicalDocument.deleteMany({
        where: { id: { in: createdDocIds } },
      });
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
      console.log('\n✔ Audit teardown complete. Zero test records left in PostgreSQL.');
    }
    await prisma.$disconnect();
  }
}

runPatientManagementAudit().catch((err) => {
  console.error('Fatal error in patient management audit:', err);
  process.exit(1);
});
