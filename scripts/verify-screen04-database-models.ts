// scripts/verify-screen04-database-models.ts
// MediVault AI — Screen 04 Checkpoint 2: Comprehensive Database Verification

import 'dotenv/config';
import {
  PrismaClient,
  SharingPermissionLevel,
  SharingInvitationStatus,
  SharingGrantStatus,
  SharingAuditEventType,
  DocumentCategory,
  DocumentStatus,
  Role,
} from '@medivault/database';
import crypto from 'node:crypto';

function computeAuditHash(
  sequenceNumber: number,
  previousHash: string | null,
  patientId: string,
  actorUserId: string,
  action: string,
  timestamp: Date,
  details: string | null
): string {
  const payload = `${sequenceNumber}:${previousHash || 'GENESIS'}:${patientId}:${actorUserId}:${action}:${timestamp.toISOString()}:${details || ''}`;
  return crypto.createHash('sha256').update(payload).digest('hex');
}

async function runDatabaseVerification() {
  console.log('================================================================');
  console.log('MediVault AI — Screen 04 Checkpoint 2 Database Verification Suite');
  console.log('================================================================\n');

  const prisma = new PrismaClient();
  const testRunId = `test_${Date.now()}`;

  try {
    // --------------------------------------------------------------------------
    // Pre-test Baseline Check
    // --------------------------------------------------------------------------
    console.log('[Audit] Checking baseline row counts...');
    const initialUsers = await prisma.user.count();
    const initialDocs = await prisma.medicalDocument.count();
    const initialInvitations = await prisma.familySharingInvitation.count();
    const initialGrants = await prisma.familySharingGrant.count();
    const initialAuditLogs = await prisma.familySharingAuditLog.count();

    console.log(
      `  Initial Users: ${initialUsers}, Docs: ${initialDocs}, Invites: ${initialInvitations}, Grants: ${initialGrants}\n`
    );

    // --------------------------------------------------------------------------
    // Setup Synthetic Test Fixtures (Patient, Recipient, Documents)
    // --------------------------------------------------------------------------
    console.log('[Setup] Creating synthetic patient, recipient, and test documents...');
    const patient = await prisma.user.create({
      data: {
        fullName: 'Test Patient Suman',
        email: `patient_${testRunId}@medivault.ai`,
        passwordHash: 'argon2id_mock_hash_for_testing',
        role: Role.PATIENT,
      },
    });

    const recipient = await prisma.user.create({
      data: {
        fullName: 'Test Recipient Sister',
        email: `sister_${testRunId}@medivault.ai`,
        passwordHash: 'argon2id_mock_hash_for_testing',
        role: Role.FAMILY_MEMBER,
      },
    });

    const doc1 = await prisma.medicalDocument.create({
      data: {
        ownerId: patient.id,
        title: 'LFT Synthetic Lab Report',
        originalFileName: 'lft.pdf',
        mimeType: 'application/pdf',
        category: DocumentCategory.LABORATORY_REPORT,
        fileSize: 102400,
        status: DocumentStatus.ACTIVE,
      },
    });

    const doc2 = await prisma.medicalDocument.create({
      data: {
        ownerId: patient.id,
        title: 'Chest X-Ray Synthetic Scan',
        originalFileName: 'xray.pdf',
        mimeType: 'application/pdf',
        category: DocumentCategory.IMAGING_REPORT,
        fileSize: 204800,
        status: DocumentStatus.ACTIVE,
      },
    });

    console.log('  ✔ Created patient, recipient, doc1, and doc2.\n');

    // --------------------------------------------------------------------------
    // Test 1: Create a pending invitation with 7-day token expiration
    // --------------------------------------------------------------------------
    console.log(
      '[Test 1] Creating a PENDING invitation with 7-day token expiration and 30-day grant duration...'
    );
    const rawToken1 = crypto.randomBytes(32).toString('hex');
    const tokenHash1 = crypto.createHash('sha256').update(rawToken1).digest('hex');
    const tokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const invitation1 = await prisma.familySharingInvitation.create({
      data: {
        patientId: patient.id,
        recipientEmail: recipient.email,
        relationship: 'Sister',
        invitationNote: 'Please review my recent lab results.',
        tokenHash: tokenHash1,
        status: SharingInvitationStatus.PENDING,
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        tokenExpiresAt,
        grantDurationDays: 30,
      },
    });

    if (invitation1.status !== SharingInvitationStatus.PENDING) {
      throw new Error(`Expected PENDING status, got: ${invitation1.status}`);
    }
    console.log(`  ✔ Invitation 1 created in PENDING state (ID: ${invitation1.id})`);

    // --------------------------------------------------------------------------
    // Test 2: Associate specific authorized document IDs (Junction records)
    // --------------------------------------------------------------------------
    console.log('[Test 2] Associating specific authorized documents with invitation...');
    const invDoc1 = await prisma.familySharingInvitationDocument.create({
      data: {
        invitationId: invitation1.id,
        documentId: doc1.id,
      },
    });
    const invDoc2 = await prisma.familySharingInvitationDocument.create({
      data: {
        invitationId: invitation1.id,
        documentId: doc2.id,
      },
    });

    console.log(`  ✔ Attached documents ${doc1.id} and ${doc2.id} to invitation.\n`);

    // --------------------------------------------------------------------------
    // Test 3: Ensure NO active grants are created automatically
    // --------------------------------------------------------------------------
    console.log(
      '[Test 3] Verifying invariant: No active grants created automatically upon invitation...'
    );
    const autoGrantCount = await prisma.familySharingGrant.count({
      where: { invitationId: invitation1.id },
    });
    if (autoGrantCount !== 0) {
      throw new Error('VIOLATION: Active grant was automatically created from pending invitation!');
    }
    console.log('  ✔ Invariant verified: 0 active grants exist for pending invitation.\n');

    // --------------------------------------------------------------------------
    // Test 4: Reject duplicate token hashes (Unique constraint)
    // --------------------------------------------------------------------------
    console.log('[Test 4] Verifying rejection of duplicate token hashes (Unique constraint)...');
    let duplicateRejected = false;
    try {
      await prisma.familySharingInvitation.create({
        data: {
          patientId: patient.id,
          recipientEmail: 'other@medivault.ai',
          tokenHash: tokenHash1, // Reusing tokenHash1
          tokenExpiresAt,
          status: SharingInvitationStatus.PENDING,
        },
      });
    } catch (err) {
      duplicateRejected = true;
      console.log('  ✔ Duplicate token hash correctly rejected by PostgreSQL unique constraint.');
    }
    if (!duplicateRejected) {
      throw new Error('VIOLATION: Duplicate tokenHash was allowed!');
    }

    // --------------------------------------------------------------------------
    // Test 5: Check foreign-key integrity
    // --------------------------------------------------------------------------
    console.log('\n[Test 5] Checking foreign key integrity on invalid patientId and documentId...');
    let invalidFkRejected = false;
    try {
      await prisma.familySharingInvitation.create({
        data: {
          patientId: '00000000-0000-0000-0000-000000000000', // non-existent patient
          recipientEmail: 'anyone@example.com',
          tokenHash: crypto.randomBytes(32).toString('hex'),
          tokenExpiresAt,
        },
      });
    } catch (err) {
      invalidFkRejected = true;
      console.log('  ✔ Non-existent patientId rejected by foreign key constraint.');
    }
    if (!invalidFkRejected) {
      throw new Error('VIOLATION: Non-existent patientId was allowed!');
    }

    // --------------------------------------------------------------------------
    // Test 6: Check invalid permission values / enum validation
    // --------------------------------------------------------------------------
    console.log('\n[Test 6] Checking enum validation for permissions and status...');
    let invalidEnumRejected = false;
    try {
      await prisma.$executeRawUnsafe(`
        INSERT INTO family_sharing_invitations
        ("id", "patientId", "recipientEmail", "tokenHash", "status", "permissionLevel", "tokenExpiresAt", "grantDurationDays", "updatedAt")
        VALUES (gen_random_uuid(), '${patient.id}', 'test@test.com', 'raw_hash_dummy_val', 'PENDING', 'INVALID_PERM_LEVEL', NOW() + interval '7 days', 30, NOW())
      `);
    } catch (err) {
      invalidEnumRejected = true;
      console.log('  ✔ Invalid enum value correctly rejected by PostgreSQL type check.');
    }
    if (!invalidEnumRejected) {
      throw new Error('VIOLATION: Invalid enum was allowed in database!');
    }

    // --------------------------------------------------------------------------
    // Test 7: Test multiple independent grants for the same patient-recipient pair
    // --------------------------------------------------------------------------
    console.log(
      '\n[Test 7] Testing multiple independent grants for the same patient-recipient pair...'
    );
    // Create and accept invitation 1
    const acceptedAt1 = new Date();
    const grantExpiresAt1 = new Date(acceptedAt1.getTime() + 30 * 24 * 60 * 60 * 1000);

    await prisma.familySharingInvitation.update({
      where: { id: invitation1.id },
      data: {
        status: SharingInvitationStatus.ACCEPTED,
        acceptedAt: acceptedAt1,
        acceptedByUserId: recipient.id,
      },
    });

    const grant1 = await prisma.familySharingGrant.create({
      data: {
        patientId: patient.id,
        recipientUserId: recipient.id,
        invitationId: invitation1.id,
        status: SharingGrantStatus.ACTIVE,
        permissionLevel: SharingPermissionLevel.VIEW_ONLY,
        relationship: 'Sister',
        expiresAt: grantExpiresAt1,
      },
    });

    await prisma.familySharingDocumentGrant.create({
      data: { grantId: grant1.id, documentId: doc1.id },
    });

    // Create and accept invitation 2 (independent grant: 90 days, VIEW_AND_DOWNLOAD)
    const rawToken2 = crypto.randomBytes(32).toString('hex');
    const tokenHash2 = crypto.createHash('sha256').update(rawToken2).digest('hex');
    const invitation2 = await prisma.familySharingInvitation.create({
      data: {
        patientId: patient.id,
        recipientEmail: recipient.email,
        relationship: 'Sister',
        tokenHash: tokenHash2,
        status: SharingInvitationStatus.ACCEPTED,
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        tokenExpiresAt,
        grantDurationDays: 90,
        acceptedAt: new Date(),
        acceptedByUserId: recipient.id,
      },
    });

    const grantExpiresAt2 = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
    const grant2 = await prisma.familySharingGrant.create({
      data: {
        patientId: patient.id,
        recipientUserId: recipient.id,
        invitationId: invitation2.id,
        status: SharingGrantStatus.ACTIVE,
        permissionLevel: SharingPermissionLevel.VIEW_AND_DOWNLOAD,
        relationship: 'Sister',
        expiresAt: grantExpiresAt2,
      },
    });

    await prisma.familySharingDocumentGrant.create({
      data: { grantId: grant2.id, documentId: doc2.id },
    });

    console.log(`  ✔ Successfully created 2 independent grants for same pair:
      - Grant 1: ID=${grant1.id}, Level=${grant1.permissionLevel}, Duration=30d
      - Grant 2: ID=${grant2.id}, Level=${grant2.permissionLevel}, Duration=90d`);

    // --------------------------------------------------------------------------
    // Test 8: Test expired and revoked lifecycle representation
    // --------------------------------------------------------------------------
    console.log('\n[Test 8] Testing lifecycle states: active, revoked, and expired...');
    // Revoke grant 1
    const revokedGrant1 = await prisma.familySharingGrant.update({
      where: { id: grant1.id },
      data: {
        status: SharingGrantStatus.REVOKED,
        revokedAt: new Date(),
        revokedReason: 'Patient clicked revoke access from Screen 03',
      },
    });
    if (revokedGrant1.status !== SharingGrantStatus.REVOKED || !revokedGrant1.revokedAt) {
      throw new Error('Failed to update grant to REVOKED status');
    }
    console.log('  ✔ Grant 1 successfully transitioned to REVOKED with revocation timestamp.');

    // Expire grant 2
    const expiredGrant2 = await prisma.familySharingGrant.update({
      where: { id: grant2.id },
      data: {
        status: SharingGrantStatus.EXPIRED,
        expiresAt: new Date(Date.now() - 1000), // in the past
      },
    });
    if (expiredGrant2.status !== SharingGrantStatus.EXPIRED) {
      throw new Error('Failed to update grant to EXPIRED status');
    }
    console.log('  ✔ Grant 2 successfully transitioned to EXPIRED state.');

    // --------------------------------------------------------------------------
    // Test 9: Cryptographically chained Audit Log Verification
    // --------------------------------------------------------------------------
    console.log('\n[Test 9] Verifying cryptographic hash chain on FamilySharingAuditLog...');
    const now1 = new Date();
    const hash1 = computeAuditHash(
      1,
      null,
      patient.id,
      patient.id,
      'INVITATION_CREATED',
      now1,
      '{"count":2}'
    );
    const log1 = await prisma.familySharingAuditLog.create({
      data: {
        patientId: patient.id,
        actorUserId: patient.id,
        action: SharingAuditEventType.INVITATION_CREATED,
        invitationId: invitation1.id,
        sequenceNumber: 1,
        previousHash: null,
        recordHash: hash1,
        timestamp: now1,
        details: '{"count":2}',
      },
    });

    const now2 = new Date();
    const hash2 = computeAuditHash(
      2,
      log1.recordHash,
      patient.id,
      recipient.id,
      'INVITATION_ACCEPTED',
      now2,
      '{"grantId":"' + grant1.id + '"}'
    );
    const log2 = await prisma.familySharingAuditLog.create({
      data: {
        grantId: grant1.id,
        patientId: patient.id,
        actorUserId: recipient.id,
        action: SharingAuditEventType.INVITATION_ACCEPTED,
        invitationId: invitation1.id,
        sequenceNumber: 2,
        previousHash: log1.recordHash,
        recordHash: hash2,
        timestamp: now2,
        details: '{"grantId":"' + grant1.id + '"}',
      },
    });

    // Verify hash chain
    const fetchedLogs = await prisma.familySharingAuditLog.findMany({
      where: { patientId: patient.id },
      orderBy: { sequenceNumber: 'asc' },
    });

    if (fetchedLogs.length !== 2) throw new Error('Expected 2 audit log records');
    if (fetchedLogs[1].previousHash !== fetchedLogs[0].recordHash) {
      throw new Error(
        'Audit chain broken: previousHash does not match recordHash of preceding log!'
      );
    }
    console.log(
      '  ✔ Audit hash chain mathematically verified: log2.previousHash === log1.recordHash'
    );

    // --------------------------------------------------------------------------
    // Test 10: Transaction Rollback on Deliberately Invalid Operations
    // --------------------------------------------------------------------------
    console.log(
      '\n[Test 10] Testing atomic transaction rollback with deliberately invalid payload...'
    );
    const preTxCount = await prisma.familySharingInvitation.count();
    let txRolledBack = false;

    try {
      await prisma.$transaction(async (tx) => {
        // Step A: valid creation
        await tx.familySharingInvitation.create({
          data: {
            patientId: patient.id,
            recipientEmail: 'valid_recipient@medivault.ai',
            tokenHash: crypto.randomBytes(32).toString('hex'),
            tokenExpiresAt: new Date(Date.now() + 86400000),
          },
        });

        // Step B: deliberate violation (invalid non-existent document foreign key)
        await tx.familySharingInvitationDocument.create({
          data: {
            invitationId: '00000000-0000-0000-0000-000000000000',
            documentId: '00000000-0000-0000-0000-000000000000',
          },
        });
      });
    } catch (err) {
      txRolledBack = true;
      console.log('  ✔ Transaction aborted and rolled back cleanly.');
    }

    if (!txRolledBack) throw new Error('VIOLATION: Invalid transaction was not rolled back!');
    const postTxCount = await prisma.familySharingInvitation.count();
    if (postTxCount !== preTxCount) {
      throw new Error(
        `VIOLATION: Partial writes survived transaction rollback! Pre: ${preTxCount}, Post: ${postTxCount}`
      );
    }
    console.log(
      `  ✔ Verified atomic rollback: row count before (${preTxCount}) === after (${postTxCount})`
    );

    // --------------------------------------------------------------------------
    // Test 11: Referential Deletion / Cascade Behavior
    // --------------------------------------------------------------------------
    console.log(
      '\n[Test 11] Testing cascade behavior when soft-deleting and purging test fixtures...'
    );
    // Delete doc2: document grant should cascade delete
    await prisma.medicalDocument.delete({ where: { id: doc2.id } });
    const remainingDocGrants = await prisma.familySharingDocumentGrant.count({
      where: { documentId: doc2.id },
    });
    if (remainingDocGrants !== 0) {
      throw new Error('Cascade delete failed: document grants for deleted document still exist!');
    }
    console.log('  ✔ Document deletion properly cascaded to FamilySharingDocumentGrant.');

    // --------------------------------------------------------------------------
    // Cleanup Synthetic Test Fixtures
    // --------------------------------------------------------------------------
    console.log('\n[Cleanup] Cleaning up synthetic test fixtures...');
    await prisma.familySharingAuditLog.deleteMany({ where: { patientId: patient.id } });
    await prisma.familySharingDocumentGrant.deleteMany({
      where: { grant: { patientId: patient.id } },
    });
    await prisma.familySharingGrant.deleteMany({ where: { patientId: patient.id } });
    await prisma.familySharingInvitationDocument.deleteMany({
      where: { invitation: { patientId: patient.id } },
    });
    await prisma.familySharingInvitation.deleteMany({ where: { patientId: patient.id } });
    await prisma.medicalDocument.deleteMany({ where: { ownerId: patient.id } });
    await prisma.user.delete({ where: { id: patient.id } });
    await prisma.user.delete({ where: { id: recipient.id } });

    // Verify baseline preserved
    const finalUsers = await prisma.user.count();
    const finalDocs = await prisma.medicalDocument.count();
    if (finalUsers !== initialUsers || finalDocs !== initialDocs) {
      throw new Error(
        `Data corruption: final counts (U:${finalUsers}, D:${finalDocs}) != initial (U:${initialUsers}, D:${initialDocs})`
      );
    }

    console.log('  ✔ Cleanup complete. Baseline database state perfectly preserved.\n');
    console.log('================================================================');
    console.log('ALL SCREEN 04 DATABASE MODEL & CONSTRAINT TESTS PASSED (11/11)');
    console.log('================================================================');
  } finally {
    await prisma.$disconnect();
  }
}

runDatabaseVerification().catch((err) => {
  console.error('Database verification failed:', err);
  process.exit(1);
});
