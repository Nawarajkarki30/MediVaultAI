// backend/src/services/intelligence/intelligence.service.ts
// MediVault AI — Local Document Intelligence Orchestrator & Review Service
// Strictly enforces 100% offline local processing, zero auto-acceptance, and envelope encryption.

import {
  DocumentStatus,
  IntelligenceJobStatus,
  IntelligenceEngine,
  DocumentAuditEventType,
  DocumentIntelligenceJob,
} from '@medivault/database';
import { vaultRepository, VaultRepository } from '../../repositories/vault.repository';
import { vaultStorageService, IStorageService } from '../storage.service';
import {
  decryptDocumentVerified,
  getMasterKek,
  vaultCryptoSemaphore,
} from '../../utils/vaultCrypto';
import {
  intelligenceWorkerManager,
  IntelligenceWorkerManager,
  WorkerOutputResponse,
} from './intelligence.worker';
import { intelligenceRepository, IntelligenceRepository } from './intelligence.repository';
import { encryptIntelligencePayload, decryptIntelligencePayload } from './intelligence.crypto';
import { AppError } from '../../utils/appError';
import { logger } from '../../utils/logger';

export interface SubmitReviewInput {
  expectedRevisionNumber: number;
  corrections: {
    patientInfo?: Record<string, unknown>;
    reportInfo?: Record<string, unknown>;
    labResults?: Array<Record<string, unknown>>;
    medications?: Array<Record<string, unknown>>;
    notes?: string;
  };
  summary?: {
    fieldsEditedCount: number;
  };
  ipAddress?: string;
  userAgent?: string;
}

export class IntelligenceService {
  private isWorkerBusy: boolean = false;
  private readonly maxQueueCapacity: number = 2;

  constructor(
    private readonly repository: IntelligenceRepository = intelligenceRepository,
    private readonly vaultRepo: VaultRepository = vaultRepository,
    private readonly storage: IStorageService = vaultStorageService,
    private readonly workerManager: IntelligenceWorkerManager = intelligenceWorkerManager
  ) {}

  /**
   * Request document intelligence extraction.
   * Validates ownership, checks concurrency/queue bounds, creates QUEUED job,
   * and triggers background extraction.
   */
  async requestExtraction(
    documentId: string,
    userId: string,
    meta?: { ipAddress?: string; userAgent?: string }
  ): Promise<DocumentIntelligenceJob> {
    // 1. Verify document ownership and active state
    const doc = await this.vaultRepo.findDocumentByIdAndOwner(documentId, userId);
    if (!doc || doc.deletedAt !== null) {
      throw new AppError('Document not found or access denied', 404, 'NOT_FOUND');
    }

    if (doc.status !== DocumentStatus.ACTIVE) {
      throw new AppError(
        `Document cannot be processed in status: ${doc.status}`,
        400,
        'INVALID_DOCUMENT_STATUS'
      );
    }

    // 2. Check for existing active job or already completed result
    const existingActiveJob = await this.repository.findActiveJobByDocumentId(documentId);
    if (existingActiveJob) {
      logger.info(
        `[IntelligenceService] Active job ${existingActiveJob.id} already exists for doc=${documentId}`
      );
      return existingActiveJob;
    }

    const latestJob = await this.repository.findLatestJobByDocumentId(documentId);
    if (latestJob && latestJob.status === IntelligenceJobStatus.REVIEW_REQUIRED) {
      logger.info(
        `[IntelligenceService] Completed job ${latestJob.id} already exists for doc=${documentId}`
      );
      return latestJob;
    }

    // 3. Check queue capacity
    const activeJobsCount = await this.repository.countActiveJobs();
    if (activeJobsCount >= this.maxQueueCapacity + 1) {
      throw new AppError(
        'Document intelligence queue is currently at maximum capacity. Please retry shortly.',
        429,
        'QUEUE_CAPACITY_EXCEEDED'
      );
    }

    // 4. Create QUEUED job record
    const job = await this.repository.createJob({
      documentId,
      engine: IntelligenceEngine.LOCAL_HYBRID_V1,
    });

    await this.repository.logAuditEvent({
      documentId,
      userId,
      eventType: DocumentAuditEventType.INTELLIGENCE_REQUESTED,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
      details: JSON.stringify({ jobId: job.id }),
    });

    // 5. Trigger asynchronous processing
    setImmediate(() => {
      this.processQueue().catch((err) => {
        logger.error(`[IntelligenceService] Background queue runner error: ${err.message}`);
      });
    });

    return job;
  }

  /**
   * Sequential background worker queue processor.
   * Guarantees single-worker concurrency on CPU/ONNX.
   */
  private async processQueue(): Promise<void> {
    if (this.isWorkerBusy) {
      return;
    }

    this.isWorkerBusy = true;
    try {
      // Execute the next queued job
      await this.processNextQueuedJob();
    } finally {
      this.isWorkerBusy = false;
    }
  }

  private async processNextQueuedJob(): Promise<void> {
    const queuedJob = await this.repository.findNextQueuedJob();
    if (!queuedJob) return;

    const { id: jobId, documentId } = queuedJob;
    const doc = await this.vaultRepo.findDocumentById(documentId);
    if (!doc || !doc.storageMetadata || doc.deletedAt !== null) {
      await this.repository.updateJobStatus(jobId, IntelligenceJobStatus.FAILED, {
        errorMessage: 'Associated document or storage metadata not found.',
        completedAt: new Date(),
      });
      return;
    }

    // Transition to PROCESSING
    await this.repository.updateJobStatus(jobId, IntelligenceJobStatus.PROCESSING, {
      startedAt: new Date(),
    });

    const masterKek = getMasterKek();
    const releaseSemaphore = await vaultCryptoSemaphore.acquire();
    let plaintextBuffer: Buffer | null = null;

    try {
      // 1. Read encrypted ciphertext blob from disk
      const ciphertext = await this.storage.readEncryptedBlob(doc.storageMetadata.storageKey);

      // 2. Authenticated decryption into ephemeral memory
      plaintextBuffer = decryptDocumentVerified({
        ciphertextBuffer: ciphertext,
        fileNonceB64: doc.storageMetadata.fileNonce,
        fileAuthTagB64: doc.storageMetadata.fileAuthTag,
        encryptedDekB64: doc.storageMetadata.encryptedDek,
        dekNonceB64: doc.storageMetadata.dekNonce,
        dekAuthTagB64: doc.storageMetadata.dekAuthTag,
        documentId: doc.id,
        ownerId: doc.ownerId,
        masterKek,
        expectedSha256: doc.storageMetadata.sha256Checksum,
        storageVersion: doc.storageMetadata.storageVersion,
      });
    } finally {
      releaseSemaphore();
    }

    if (!plaintextBuffer) {
      await this.repository.updateJobStatus(jobId, IntelligenceJobStatus.FAILED, {
        errorMessage: 'Decryption failed for document.',
        completedAt: new Date(),
      });
      return;
    }

    try {
      // 3. Base64 encode for subprocess stdin transmission
      const fileBase64 = plaintextBuffer.toString('base64');

      // 4. SCRUB plaintext memory buffer immediately
      plaintextBuffer.fill(0);
      plaintextBuffer = null;

      // 5. Invoke local Python worker
      const response: WorkerOutputResponse = await this.workerManager.execute({
        protocolVersion: 'v1',
        documentId: doc.id,
        mimeType: doc.mimeType,
        fileBase64,
        options: {
          maxPages: 10,
          ocrDpi: 150,
          timeoutMs: 55000,
        },
      });

      if (response.status === 'SUCCESS' && response.data) {
        // Enforce fail-closed medical rule: ensure verificationStatus is unverified
        this.enforceUnverifiedDefaults(response.data);

        // Encrypt extracted structured clinical data
        const envelope = encryptIntelligencePayload(response.data, doc.id, doc.ownerId);

        // Non-sensitive summary metrics (NO PHI)
        const summaryJson = JSON.stringify({
          engine: response.engine,
          durationMs: response.executionMetrics?.extractionDurationMs || 0,
          totalPages: response.executionMetrics?.totalPages || 1,
          routing: response.executionMetrics?.routingDecision || [],
        });

        // Save encrypted result
        await this.repository.saveEncryptedResult({
          jobId,
          documentId: doc.id,
          schemaVersion: 1,
          encryptedPayload: envelope.encryptedPayload,
          encryptedDek: envelope.encryptedDek,
          dekNonce: envelope.dekNonce,
          dekAuthTag: envelope.dekAuthTag,
          payloadNonce: envelope.payloadNonce,
          payloadAuthTag: envelope.payloadAuthTag,
          summaryJson,
        });

        // Transition job to REVIEW_REQUIRED
        await this.repository.updateJobStatus(jobId, IntelligenceJobStatus.REVIEW_REQUIRED, {
          completedAt: new Date(),
        });

        await this.repository.logAuditEvent({
          documentId: doc.id,
          userId: doc.ownerId,
          eventType: DocumentAuditEventType.INTELLIGENCE_COMPLETED,
          details: JSON.stringify({ jobId }),
        });
      } else {
        const errorMsg = response.errorMessage || 'Extraction failed';
        await this.repository.updateJobStatus(jobId, IntelligenceJobStatus.FAILED, {
          errorMessage: errorMsg,
          completedAt: new Date(),
        });

        await this.repository.logAuditEvent({
          documentId: doc.id,
          userId: doc.ownerId,
          eventType: DocumentAuditEventType.INTELLIGENCE_FAILED,
          details: JSON.stringify({ jobId, error: errorMsg }),
        });
      }
    } catch (workerErr: unknown) {
      logger.error(
        `[IntelligenceService] Subprocess execution failed: ${(workerErr as Error).message}`
      );
      await this.repository.updateJobStatus(jobId, IntelligenceJobStatus.FAILED, {
        errorMessage: (workerErr as Error).message,
        completedAt: new Date(),
      });
      await this.repository.logAuditEvent({
        documentId: doc.id,
        userId: doc.ownerId,
        eventType: DocumentAuditEventType.INTELLIGENCE_FAILED,
        details: JSON.stringify({ jobId, error: (workerErr as Error).message }),
      });
    } finally {
      if (plaintextBuffer) {
        plaintextBuffer.fill(0);
      }
    }
  }

  /**
   * Retrieve extracted intelligence results for patient review.
   * Decrypts AES-256-GCM envelope in memory and overlays patient review revisions.
   */
  async getIntelligenceResult(
    documentId: string,
    userId: string
  ): Promise<{
    jobStatus: IntelligenceJobStatus;
    data: Record<string, unknown> | null;
    revisionNumber: number;
    reviewedAt?: string;
  }> {
    const doc = await this.vaultRepo.findDocumentByIdAndOwner(documentId, userId);
    if (!doc || doc.deletedAt !== null) {
      throw new AppError('Document not found or access denied', 404, 'NOT_FOUND');
    }

    const latestJob = await this.repository.findLatestJobByDocumentId(documentId);
    if (!latestJob) {
      return {
        jobStatus: IntelligenceJobStatus.NOT_REQUESTED,
        data: null,
        revisionNumber: 0,
      };
    }

    if (
      latestJob.status === IntelligenceJobStatus.QUEUED ||
      latestJob.status === IntelligenceJobStatus.PROCESSING
    ) {
      return {
        jobStatus: latestJob.status,
        data: null,
        revisionNumber: 0,
      };
    }

    if (latestJob.status === IntelligenceJobStatus.FAILED) {
      return {
        jobStatus: IntelligenceJobStatus.FAILED,
        data: null,
        revisionNumber: 0,
      };
    }

    const result = await this.repository.findLatestResultByDocumentId(documentId);
    if (!result) {
      return {
        jobStatus: latestJob.status,
        data: null,
        revisionNumber: 0,
      };
    }

    // Decrypt intelligence payload
    const decryptedData = decryptIntelligencePayload<Record<string, unknown>>(
      {
        encryptedPayload: result.encryptedPayload,
        encryptedDek: result.encryptedDek,
        dekNonce: result.dekNonce,
        dekAuthTag: result.dekAuthTag,
        payloadNonce: result.payloadNonce,
        payloadAuthTag: result.payloadAuthTag,
      },
      documentId,
      userId
    );

    // Check for patient review revisions
    const latestRevision = await this.repository.getLatestReviewRevision(documentId);
    let currentRevisionNumber = 0;
    let reviewedAt: string | undefined = undefined;

    if (latestRevision) {
      currentRevisionNumber = latestRevision.revisionNumber;
      reviewedAt = latestRevision.createdAt.toISOString();

      // Decrypt revision changes and merge
      const revisionChanges = decryptIntelligencePayload<Record<string, unknown>>(
        {
          encryptedPayload: latestRevision.encryptedChanges,
          encryptedDek: latestRevision.encryptedDek,
          dekNonce: latestRevision.dekNonce,
          dekAuthTag: latestRevision.dekAuthTag,
          payloadNonce: latestRevision.payloadNonce,
          payloadAuthTag: latestRevision.payloadAuthTag,
        },
        documentId,
        userId
      );

      this.overlayReviewRevisions(decryptedData, revisionChanges);
      decryptedData.status = 'patient-reviewed';
    }

    return {
      jobStatus: latestJob.status,
      data: decryptedData,
      revisionNumber: currentRevisionNumber,
      reviewedAt,
    };
  }

  /**
   * Submit patient review corrections with optimistic concurrency control.
   */
  async submitReview(
    documentId: string,
    userId: string,
    input: SubmitReviewInput
  ): Promise<{ success: boolean; revisionNumber: number }> {
    const doc = await this.vaultRepo.findDocumentByIdAndOwner(documentId, userId);
    if (!doc || doc.deletedAt !== null) {
      throw new AppError('Document not found or access denied', 404, 'NOT_FOUND');
    }

    const latestRevision = await this.repository.getLatestReviewRevision(documentId);
    const currentRevisionNumber = latestRevision ? latestRevision.revisionNumber : 0;

    // Optimistic Concurrency Control
    if (input.expectedRevisionNumber !== currentRevisionNumber) {
      throw new AppError(
        `Review conflict: Document was modified by another session (expected revision ${input.expectedRevisionNumber}, current is ${currentRevisionNumber}). Please reload.`,
        409,
        'REVISION_CONFLICT'
      );
    }

    const nextRevisionNumber = currentRevisionNumber + 1;

    // Encrypt patient modifications at rest
    const envelope = encryptIntelligencePayload(input.corrections, documentId, userId);

    const changeSummaryJson = JSON.stringify({
      fieldsEditedCount: input.summary?.fieldsEditedCount || 1,
      savedAt: new Date().toISOString(),
    });

    await this.repository.saveReviewRevision({
      documentId,
      revisionNumber: nextRevisionNumber,
      editorId: userId,
      encryptedChanges: envelope.encryptedPayload,
      encryptedDek: envelope.encryptedDek,
      dekNonce: envelope.dekNonce,
      dekAuthTag: envelope.dekAuthTag,
      payloadNonce: envelope.payloadNonce,
      payloadAuthTag: envelope.payloadAuthTag,
      changeSummaryJson,
    });

    await this.repository.logAuditEvent({
      documentId,
      userId,
      eventType: DocumentAuditEventType.INTELLIGENCE_REVIEW_SAVED,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
      details: JSON.stringify({ revisionNumber: nextRevisionNumber }),
    });

    return {
      success: true,
      revisionNumber: nextRevisionNumber,
    };
  }

  /**
   * Cancel queued or processing extraction job.
   */
  async cancelJob(
    documentId: string,
    userId: string,
    meta?: { ipAddress?: string; userAgent?: string }
  ): Promise<void> {
    const doc = await this.vaultRepo.findDocumentByIdAndOwner(documentId, userId);
    if (!doc || doc.deletedAt !== null) {
      throw new AppError('Document not found or access denied', 404, 'NOT_FOUND');
    }

    const activeJob = await this.repository.findActiveJobByDocumentId(documentId);
    if (!activeJob) {
      throw new AppError('No active job found to cancel', 400, 'NO_ACTIVE_JOB');
    }

    await this.repository.updateJobStatus(activeJob.id, IntelligenceJobStatus.CANCELLED, {
      errorMessage: 'Cancelled by patient.',
      completedAt: new Date(),
    });

    await this.repository.logAuditEvent({
      documentId,
      userId,
      eventType: DocumentAuditEventType.INTELLIGENCE_CANCELLED,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
      details: JSON.stringify({ jobId: activeJob.id }),
    });
  }

  private enforceUnverifiedDefaults(data: Record<string, unknown>): void {
    const patientInfo = data.patientInfo as
      Record<string, { verificationStatus?: string }> | undefined;
    if (patientInfo) {
      for (const field of Object.values(patientInfo)) {
        if (field && typeof field === 'object') {
          field.verificationStatus = 'unverified';
        }
      }
    }

    const reportInfo = data.reportInfo as
      Record<string, { verificationStatus?: string }> | undefined;
    if (reportInfo) {
      for (const field of Object.values(reportInfo)) {
        if (field && typeof field === 'object') {
          field.verificationStatus = 'unverified';
        }
      }
    }

    const labResults = data.labResults as Array<{ verificationStatus?: string }> | undefined;
    if (Array.isArray(labResults)) {
      for (const lab of labResults) {
        lab.verificationStatus = 'unverified';
      }
    }

    const medications = data.medications as Array<{ verificationStatus?: string }> | undefined;
    if (Array.isArray(medications)) {
      for (const med of medications) {
        med.verificationStatus = 'unverified';
      }
    }
  }

  private overlayReviewRevisions(
    baseData: Record<string, unknown>,
    revisionChanges: Record<string, unknown>
  ): void {
    if (revisionChanges.patientInfo && typeof revisionChanges.patientInfo === 'object') {
      baseData.patientInfo = {
        ...(baseData.patientInfo as Record<string, unknown>),
        ...(revisionChanges.patientInfo as Record<string, unknown>),
      };
    }

    if (revisionChanges.reportInfo && typeof revisionChanges.reportInfo === 'object') {
      baseData.reportInfo = {
        ...(baseData.reportInfo as Record<string, unknown>),
        ...(revisionChanges.reportInfo as Record<string, unknown>),
      };
    }

    if (Array.isArray(revisionChanges.labResults)) {
      baseData.labResults = revisionChanges.labResults;
    }

    if (Array.isArray(revisionChanges.medications)) {
      baseData.medications = revisionChanges.medications;
    }

    if (typeof revisionChanges.notes === 'string') {
      baseData.generalNotes = revisionChanges.notes;
    }
  }
}

export const intelligenceService = new IntelligenceService();
