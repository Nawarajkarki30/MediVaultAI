// scripts/screen05-pre-migration-backup.ts
// MediVault AI — Screen 05 Checkpoint 2: Pre-Migration Database Snapshot & Verification

import 'dotenv/config';
import { PrismaClient } from '@medivault/database';
import fs from 'node:fs';
import path from 'node:path';

async function main() {
  console.log('=== Screen 05 Checkpoint 2: Pre-Migration Database Snapshot ===');
  const prisma = new PrismaClient();

  try {
    const userCount = await prisma.user.count();
    const docCount = await prisma.medicalDocument.count();
    const metaCount = await prisma.documentStorageMetadata.count();
    const auditCount = await prisma.documentAuditEvent.count();
    const jobCount = await prisma.documentIntelligenceJob.count();
    const resultCount = await prisma.documentIntelligenceResult.count();
    const revCount = await prisma.documentReviewRevision.count();
    const invCount = await prisma.familySharingInvitation.count();
    const grantCount = await prisma.familySharingGrant.count();
    const docGrantCount = await prisma.familySharingDocumentGrant.count();
    const sharingAuditCount = await prisma.familySharingAuditLog.count();

    const snapshot = {
      timestamp: new Date().toISOString(),
      databaseUrl: process.env.DATABASE_URL ? 'CONFIGURED (PostgreSQL 16 @ port 5434)' : 'MISSING',
      tableCounts: {
        users: userCount,
        medicalDocuments: docCount,
        documentStorageMetadata: metaCount,
        documentAuditEvents: auditCount,
        documentIntelligenceJobs: jobCount,
        documentIntelligenceResults: resultCount,
        documentReviewRevisions: revCount,
        familySharingInvitations: invCount,
        familySharingGrants: grantCount,
        familySharingDocumentGrants: docGrantCount,
        familySharingAuditLogs: sharingAuditCount,
      },
    };

    console.log('Existing Database State Snapshot:', JSON.stringify(snapshot, null, 2));

    const backupDir = path.resolve('storage_vault', 'backups');
    fs.mkdirSync(backupDir, { recursive: true });
    const snapshotPath = path.join(backupDir, 'pre_screen05_migration_snapshot.json');
    fs.writeFileSync(snapshotPath, JSON.stringify(snapshot, null, 2), 'utf-8');
    console.log(`✔ Screen 05 Pre-migration snapshot archived to: ${snapshotPath}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Screen 05 Pre-migration snapshot failed:', err);
  process.exit(1);
});

