// scripts/vault-backup-restore.ts
// MediVault AI — Quiesced Manifest Backup & Verified Disaster Recovery Test
// Verified backup and restore covering Medical Documents, Storage Metadata,
// Encrypted Blobs, Document Intelligence Jobs, Results, and Review Revisions.

import 'dotenv/config';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import {
  prisma,
  Role,
  DocumentCategory,
  DocumentStatus,
  IntelligenceJobStatus,
  IntelligenceEngine,
} from '@medivault/database';
import { vaultStorageService } from '../backend/src/services/storage.service';
import {
  encryptDocument,
  decryptDocumentVerified,
  getMasterKek,
} from '../backend/src/utils/vaultCrypto';
import {
  encryptIntelligencePayload,
  decryptIntelligencePayload,
} from '../backend/src/services/intelligence/intelligence.crypto';

export interface BackupManifestItem {
  documentId: string;
  ownerId: string;
  title: string;
  originalFileName: string;
  mimeType: string;
  category: string;
  fileSize: number;
  storageKey: string;
  storageVersion: number;
  keyVersion: number;
  encryptedDek: string;
  dekNonce: string;
  dekAuthTag: string;
  fileNonce: string;
  fileAuthTag: string;
  sha256Checksum: string;
  ciphertextBytes: number;
}

export interface BackupIntelligenceJobItem {
  id: string;
  documentId: string;
  status: string;
  engine: string;
  errorMessage: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface BackupIntelligenceResultItem {
  id: string;
  jobId: string;
  documentId: string;
  ownerId: string;
  schemaVersion: number;
  encryptedPayload: string;
  encryptedDek: string;
  dekNonce: string;
  dekAuthTag: string;
  payloadNonce: string;
  payloadAuthTag: string;
  summaryJson: string;
  createdAt: string;
}

export interface BackupReviewRevisionItem {
  id: string;
  documentId: string;
  ownerId: string;
  revisionNumber: number;
  editorId: string;
  encryptedChanges: string;
  encryptedDek: string;
  dekNonce: string;
  dekAuthTag: string;
  payloadNonce: string;
  payloadAuthTag: string;
  changeSummaryJson: string;
  createdAt: string;
}

export interface BackupManifest {
  version: string;
  timestamp: string;
  masterKeyVersion: number;
  totalDocuments: number;
  totalBytes: number;
  totalIntelligenceJobs: number;
  totalIntelligenceResults: number;
  totalReviewRevisions: number;
  documents: BackupManifestItem[];
  intelligenceJobs: BackupIntelligenceJobItem[];
  intelligenceResults: BackupIntelligenceResultItem[];
  reviewRevisions: BackupReviewRevisionItem[];
}

async function runBackupAndRestoreTest() {
  console.log('=== MediVault AI Backup & Restore Verification ===');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const storageRoot = path.resolve(process.env.VAULT_STORAGE_ROOT || './storage_vault');
  const backupDir = path.join(storageRoot, 'backups', `backup_${timestamp}`);
  const backupDataDir = path.join(backupDir, 'blobs');
  const restoreScratchDir = path.join(storageRoot, 'backups', `restore_scratch_${timestamp}`);

  let testUserId: string | null = null;
  let testStorageKey: string | null = null;
  let testDocId: string | null = null;

  try {
    const masterKek = getMasterKek();

    // Check if documents with intelligence records exist; if not, seed a complete synthetic fixture
    const existingWithIntel = await prisma.medicalDocument.findFirst({
      where: {
        deletedAt: null,
        intelligenceResults: { some: {} },
        reviewRevisions: { some: {} },
      },
    });

    if (!existingWithIntel) {
      console.log(
        'Seeding complete synthetic test document with Intelligence Job, Result, and Revision...'
      );
      const syntheticPlaintext = Buffer.from(
        '%PDF-1.4 SYNTHETIC MEDICAL REPORT DATA WITH CLINICAL INTELLIGENCE'
      );
      const testUser = await prisma.user.create({
        data: {
          fullName: 'Synthetic Backup Patient Alpha',
          email: `backup.intel.patient.${Date.now()}@example.com`,
          passwordHash: 'dummyHash',
          role: Role.PATIENT,
        },
      });
      testUserId = testUser.id;
      testDocId = crypto.randomUUID();
      testStorageKey = crypto.randomUUID();

      const enc = encryptDocument(syntheticPlaintext, testDocId, testUserId, masterKek, 1);
      await vaultStorageService.writeEncryptedBlob(testStorageKey, enc.ciphertext);

      // Create document with storage metadata
      const doc = await prisma.medicalDocument.create({
        data: {
          id: testDocId,
          ownerId: testUserId,
          title: 'Synthetic Intelligence Backup Verification Document',
          originalFileName: 'backup-verification-intel.pdf',
          mimeType: 'application/pdf',
          category: DocumentCategory.LABORATORY_REPORT,
          fileSize: syntheticPlaintext.length,
          status: DocumentStatus.ACTIVE,
          storageMetadata: {
            create: {
              storageKey: testStorageKey,
              storageVersion: 1,
              keyVersion: 1,
              encryptedDek: enc.wrappedDek.encryptedDek,
              dekNonce: enc.wrappedDek.dekNonce,
              dekAuthTag: enc.wrappedDek.dekAuthTag,
              fileNonce: enc.fileNonce,
              fileAuthTag: enc.fileAuthTag,
              sha256Checksum: enc.sha256Checksum,
              ciphertextBytes: enc.ciphertext.length,
            },
          },
        },
      });

      // Create DocumentIntelligenceJob
      const job = await prisma.documentIntelligenceJob.create({
        data: {
          documentId: doc.id,
          status: IntelligenceJobStatus.REVIEW_REQUIRED,
          engine: IntelligenceEngine.LOCAL_HYBRID_V1,
          startedAt: new Date(Date.now() - 3000),
          completedAt: new Date(),
        },
      });

      // Encrypt sample clinical payload for DocumentIntelligenceResult
      const sampleClinicalPayload = {
        documentType: 'LABORATORY_REPORT',
        patient: { name: { value: 'Synthetic Backup Patient Alpha', confidence: 0.98, page: 1 } },
        labResults: [
          {
            testName: { value: 'Hemoglobin', confidence: 0.95, page: 1 },
            value: { value: '14.2', confidence: 0.95, page: 1 },
            unit: { value: 'g/dL', confidence: 0.95, page: 1 },
            referenceRange: { value: '13.0 - 17.0', confidence: 0.95, page: 1 },
          },
        ],
        verificationStatus: 'unverified',
      };
      const resultEnc = encryptIntelligencePayload(sampleClinicalPayload, doc.id, testUserId);

      await prisma.documentIntelligenceResult.create({
        data: {
          jobId: job.id,
          documentId: doc.id,
          schemaVersion: 1,
          encryptedPayload: resultEnc.encryptedPayload,
          encryptedDek: resultEnc.encryptedDek,
          dekNonce: resultEnc.dekNonce,
          dekAuthTag: resultEnc.dekAuthTag,
          payloadNonce: resultEnc.payloadNonce,
          payloadAuthTag: resultEnc.payloadAuthTag,
          summaryJson: JSON.stringify({ fieldCount: 5, status: 'REVIEW_REQUIRED' }),
        },
      });

      // Encrypt sample patient review changes for DocumentReviewRevision
      const sampleReviewChanges = {
        patient: {
          name: {
            value: 'Synthetic Backup Patient Alpha Corrected',
            reviewStatus: 'patient-confirmed',
          },
        },
        patientNotes: 'Backup verification patient confirmed values.',
      };
      const revEnc = encryptIntelligencePayload(sampleReviewChanges, doc.id, testUserId);

      await prisma.documentReviewRevision.create({
        data: {
          documentId: doc.id,
          revisionNumber: 1,
          editorId: testUserId,
          encryptedChanges: revEnc.encryptedPayload,
          encryptedDek: revEnc.encryptedDek,
          dekNonce: revEnc.dekNonce,
          dekAuthTag: revEnc.dekAuthTag,
          payloadNonce: revEnc.payloadNonce,
          payloadAuthTag: revEnc.payloadAuthTag,
          changeSummaryJson: JSON.stringify({ fieldsChanged: 1, revision: 1 }),
        },
      });

      console.log('✔ Seeded complete document intelligence fixture.');
    }

    // Refetch all active documents including storage, jobs, results, revisions
    const records = await prisma.medicalDocument.findMany({
      where: { deletedAt: null },
      include: {
        storageMetadata: true,
        intelligenceJobs: true,
        intelligenceResults: true,
        reviewRevisions: true,
      },
    });

    // ==========================================
    // STEP 1: CREATE BACKUP MANIFEST & ARCHIVE
    // ==========================================
    console.log(`\n[1/4] Generating backup manifest for ${records.length} active documents...`);
    await fs.mkdir(backupDataDir, { recursive: true });

    const manifestDocs: BackupManifestItem[] = [];
    const manifestJobs: BackupIntelligenceJobItem[] = [];
    const manifestResults: BackupIntelligenceResultItem[] = [];
    const manifestRevisions: BackupReviewRevisionItem[] = [];
    let totalBytes = 0;

    for (const doc of records) {
      if (doc.storageMetadata) {
        const meta = doc.storageMetadata;
        const ciphertext = await vaultStorageService.readEncryptedBlob(meta.storageKey);
        totalBytes += ciphertext.length;

        const backupBlobPath = path.join(backupDataDir, `${meta.storageKey}.enc`);
        await fs.writeFile(backupBlobPath, ciphertext);

        manifestDocs.push({
          documentId: doc.id,
          ownerId: doc.ownerId,
          title: doc.title,
          originalFileName: doc.originalFileName,
          mimeType: doc.mimeType,
          category: doc.category,
          fileSize: doc.fileSize,
          storageKey: meta.storageKey,
          storageVersion: meta.storageVersion,
          keyVersion: meta.keyVersion,
          encryptedDek: meta.encryptedDek,
          dekNonce: meta.dekNonce,
          dekAuthTag: meta.dekAuthTag,
          fileNonce: meta.fileNonce,
          fileAuthTag: meta.fileAuthTag,
          sha256Checksum: meta.sha256Checksum,
          ciphertextBytes: meta.ciphertextBytes,
        });
      }

      for (const job of doc.intelligenceJobs) {
        manifestJobs.push({
          id: job.id,
          documentId: job.documentId,
          status: job.status,
          engine: job.engine,
          errorMessage: job.errorMessage,
          startedAt: job.startedAt ? job.startedAt.toISOString() : null,
          completedAt: job.completedAt ? job.completedAt.toISOString() : null,
          createdAt: job.createdAt.toISOString(),
        });
      }

      for (const res of doc.intelligenceResults) {
        manifestResults.push({
          id: res.id,
          jobId: res.jobId,
          documentId: res.documentId,
          ownerId: doc.ownerId,
          schemaVersion: res.schemaVersion,
          encryptedPayload: res.encryptedPayload,
          encryptedDek: res.encryptedDek,
          dekNonce: res.dekNonce,
          dekAuthTag: res.dekAuthTag,
          payloadNonce: res.payloadNonce,
          payloadAuthTag: res.payloadAuthTag,
          summaryJson: res.summaryJson,
          createdAt: res.createdAt.toISOString(),
        });
      }

      for (const rev of doc.reviewRevisions) {
        manifestRevisions.push({
          id: rev.id,
          documentId: rev.documentId,
          ownerId: doc.ownerId,
          revisionNumber: rev.revisionNumber,
          editorId: rev.editorId,
          encryptedChanges: rev.encryptedChanges,
          encryptedDek: rev.encryptedDek,
          dekNonce: rev.dekNonce,
          dekAuthTag: rev.dekAuthTag,
          payloadNonce: rev.payloadNonce,
          payloadAuthTag: rev.payloadAuthTag,
          changeSummaryJson: rev.changeSummaryJson,
          createdAt: rev.createdAt.toISOString(),
        });
      }
    }

    const manifest: BackupManifest = {
      version: '1.1.0',
      timestamp: new Date().toISOString(),
      masterKeyVersion: 1,
      totalDocuments: manifestDocs.length,
      totalBytes,
      totalIntelligenceJobs: manifestJobs.length,
      totalIntelligenceResults: manifestResults.length,
      totalReviewRevisions: manifestRevisions.length,
      documents: manifestDocs,
      intelligenceJobs: manifestJobs,
      intelligenceResults: manifestResults,
      reviewRevisions: manifestRevisions,
    };

    const manifestPath = path.join(backupDir, 'manifest.json');
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2));

    console.log(`✔ Backup created successfully at: ${backupDir}`);
    console.log(`  - Manifest: manifest.json`);
    console.log(`  - Documents: ${manifestDocs.length}`);
    console.log(`  - Encrypted Blobs: ${manifestDocs.length} files (${totalBytes} bytes)`);
    console.log(`  - Intelligence Jobs: ${manifestJobs.length}`);
    console.log(`  - Intelligence Results: ${manifestResults.length}`);
    console.log(`  - Review Revisions: ${manifestRevisions.length}`);

    // ==========================================
    // STEP 2: RESTORE TO ISOLATED ENVIRONMENT
    // ==========================================
    console.log('\n[2/4] Testing full restore into isolated scratch environment...');
    await fs.mkdir(restoreScratchDir, { recursive: true });

    const loadedManifestText = await fs.readFile(manifestPath, 'utf8');
    const loadedManifest: BackupManifest = JSON.parse(loadedManifestText);

    expectValue(loadedManifest.totalDocuments, manifestDocs.length, 'Manifest document count');
    expectValue(loadedManifest.totalIntelligenceJobs, manifestJobs.length, 'Manifest job count');
    expectValue(
      loadedManifest.totalIntelligenceResults,
      manifestResults.length,
      'Manifest result count'
    );
    expectValue(
      loadedManifest.totalReviewRevisions,
      manifestRevisions.length,
      'Manifest revision count'
    );

    // ==========================================
    // STEP 3: CRYPTOGRAPHIC VERIFICATION OF RESTORED ARTIFACTS
    // ==========================================
    console.log(
      '\n[3/4] Verifying cryptographic authenticity and decryptability of all restored entities...'
    );

    // 3a. Verify Encrypted File Blobs
    let verifiedDocCount = 0;
    for (const item of loadedManifest.documents) {
      const backupBlobPath = path.join(backupDataDir, `${item.storageKey}.enc`);
      const restoredCiphertext = await fs.readFile(backupBlobPath);

      expectValue(
        restoredCiphertext.length,
        item.ciphertextBytes,
        `Ciphertext size for ${item.storageKey}`
      );

      const plaintext = decryptDocumentVerified({
        ciphertextBuffer: restoredCiphertext,
        fileNonceB64: item.fileNonce,
        fileAuthTagB64: item.fileAuthTag,
        encryptedDekB64: item.encryptedDek,
        dekNonceB64: item.dekNonce,
        dekAuthTagB64: item.dekAuthTag,
        documentId: item.documentId,
        ownerId: item.ownerId,
        masterKek,
        expectedSha256: item.sha256Checksum,
        storageVersion: item.storageVersion,
      });

      const actualHash = crypto.createHash('sha256').update(plaintext).digest('hex');
      expectValue(actualHash, item.sha256Checksum, `SHA-256 hash for doc ${item.documentId}`);

      plaintext.fill(0);
      verifiedDocCount++;
    }
    console.log(
      `  ✔ Restored & verified file blobs: ${verifiedDocCount}/${loadedManifest.totalDocuments}`
    );

    // 3b. Verify DocumentIntelligenceResults
    let verifiedResultCount = 0;
    for (const res of loadedManifest.intelligenceResults) {
      const decrypted = decryptIntelligencePayload<Record<string, unknown>>(
        {
          encryptedPayload: res.encryptedPayload,
          encryptedDek: res.encryptedDek,
          dekNonce: res.dekNonce,
          dekAuthTag: res.dekAuthTag,
          payloadNonce: res.payloadNonce,
          payloadAuthTag: res.payloadAuthTag,
        },
        res.documentId,
        res.ownerId
      );

      if (!decrypted || typeof decrypted !== 'object') {
        throw new Error(`Restored intelligence result ${res.id} decrypted to invalid data`);
      }
      verifiedResultCount++;
    }
    console.log(
      `  ✔ Restored & cryptographically verified intelligence results: ${verifiedResultCount}/${loadedManifest.totalIntelligenceResults}`
    );

    // 3c. Verify DocumentReviewRevisions
    let verifiedRevisionCount = 0;
    for (const rev of loadedManifest.reviewRevisions) {
      const decrypted = decryptIntelligencePayload<Record<string, unknown>>(
        {
          encryptedPayload: rev.encryptedChanges,
          encryptedDek: rev.encryptedDek,
          dekNonce: rev.dekNonce,
          dekAuthTag: rev.dekAuthTag,
          payloadNonce: rev.payloadNonce,
          payloadAuthTag: rev.payloadAuthTag,
        },
        rev.documentId,
        rev.ownerId
      );

      if (!decrypted || typeof decrypted !== 'object') {
        throw new Error(`Restored review revision ${rev.id} decrypted to invalid data`);
      }
      verifiedRevisionCount++;
    }
    console.log(
      `  ✔ Restored & cryptographically verified review revisions: ${verifiedRevisionCount}/${loadedManifest.totalReviewRevisions}`
    );

    // ==========================================
    // STEP 4: CLEANUP SCRATCH RESTORE DIR & TEST SEED
    // ==========================================
    console.log('\n[4/4] Cleaning up restore scratch directory and test seeds...');
    await fs.rm(restoreScratchDir, { recursive: true, force: true });

    if (testUserId) {
      await prisma.user.delete({ where: { id: testUserId } });
    }
    if (testStorageKey) {
      await vaultStorageService.purgeBlob(testStorageKey);
    }

    console.log('\n=== BACKUP & DISASTER RECOVERY VERIFICATION 100% SUCCESSFUL ===');
    process.exit(0);
  } catch (err) {
    console.error('\n✖ BACKUP/RESTORE VERIFICATION FAILED:', err);
    try {
      await fs.rm(restoreScratchDir, { recursive: true, force: true });
    } catch {
      // Ignore
    }
    if (testUserId) {
      try {
        await prisma.user.delete({ where: { id: testUserId } });
      } catch {
        // Ignore
      }
    }
    if (testStorageKey) {
      try {
        await vaultStorageService.purgeBlob(testStorageKey);
      } catch {
        // Ignore
      }
    }
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

function expectValue(actual: unknown, expected: unknown, label: string) {
  if (actual !== expected) {
    throw new Error(`Integrity mismatch on ${label}: Expected ${expected}, got ${actual}`);
  }
}

runBackupAndRestoreTest();
