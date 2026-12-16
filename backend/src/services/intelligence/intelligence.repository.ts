// backend/src/services/intelligence/intelligence.repository.ts
// MediVault AI — Database Repository for Document Intelligence Jobs, Results & Revisions

import {
  prisma,
  IntelligenceJobStatus,
  IntelligenceEngine,
  DocumentAuditEventType,
  DocumentIntelligenceJob,
  DocumentIntelligenceResult,
  DocumentReviewRevision,
} from '@medivault/database';
import { logger } from '../../utils/logger';

export interface CreateJobInput {
  documentId: string;
  engine?: IntelligenceEngine;
}

export interface SaveEncryptedResultInput {
  jobId: string;
  documentId: string;
  schemaVersion?: number;
  encryptedPayload: string;
  encryptedDek: string;
  dekNonce: string;
  dekAuthTag: string;
  payloadNonce: string;
  payloadAuthTag: string;
  summaryJson: string;
}

export interface SaveReviewRevisionInput {
  documentId: string;
  revisionNumber: number;
  editorId: string;
  encryptedChanges: string;
  encryptedDek: string;
  dekNonce: string;
  dekAuthTag: string;
  payloadNonce: string;
  payloadAuthTag: string;
  changeSummaryJson: string;
}

export interface LogAuditEventInput {
  documentId?: string;
  userId: string;
  eventType: DocumentAuditEventType;
  ipAddress?: string;
  userAgent?: string;
  details?: string;
}

export class IntelligenceRepository {
  async createJob(input: CreateJobInput): Promise<DocumentIntelligenceJob> {
    return prisma.documentIntelligenceJob.create({
      data: {
        documentId: input.documentId,
        engine: input.engine || IntelligenceEngine.LOCAL_HYBRID_V1,
        status: IntelligenceJobStatus.QUEUED,
      },
    });
  }

  async updateJobStatus(
    jobId: string,
    status: IntelligenceJobStatus,
    options?: {
      errorMessage?: string;
      startedAt?: Date;
      completedAt?: Date;
    }
  ): Promise<DocumentIntelligenceJob> {
    return prisma.documentIntelligenceJob.update({
      where: { id: jobId },
      data: {
        status,
        errorMessage: options?.errorMessage,
        startedAt: options?.startedAt,
        completedAt: options?.completedAt,
      },
    });
  }

  async findJobById(jobId: string): Promise<DocumentIntelligenceJob | null> {
    return prisma.documentIntelligenceJob.findUnique({
      where: { id: jobId },
      include: { document: true },
    });
  }

  async findLatestJobByDocumentId(documentId: string): Promise<DocumentIntelligenceJob | null> {
    return prisma.documentIntelligenceJob.findFirst({
      where: { documentId },
      orderBy: { createdAt: 'desc' },
      include: { result: true },
    });
  }

  async findActiveJobByDocumentId(documentId: string): Promise<DocumentIntelligenceJob | null> {
    return prisma.documentIntelligenceJob.findFirst({
      where: {
        documentId,
        status: {
          in: [IntelligenceJobStatus.QUEUED, IntelligenceJobStatus.PROCESSING],
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findNextQueuedJob(): Promise<DocumentIntelligenceJob | null> {
    return prisma.documentIntelligenceJob.findFirst({
      where: {
        status: IntelligenceJobStatus.QUEUED,
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async countActiveJobs(): Promise<number> {
    return prisma.documentIntelligenceJob.count({
      where: {
        status: {
          in: [IntelligenceJobStatus.QUEUED, IntelligenceJobStatus.PROCESSING],
        },
      },
    });
  }

  async saveEncryptedResult(input: SaveEncryptedResultInput): Promise<DocumentIntelligenceResult> {
    return prisma.documentIntelligenceResult.upsert({
      where: { jobId: input.jobId },
      create: {
        jobId: input.jobId,
        documentId: input.documentId,
        schemaVersion: input.schemaVersion || 1,
        encryptedPayload: input.encryptedPayload,
        encryptedDek: input.encryptedDek,
        dekNonce: input.dekNonce,
        dekAuthTag: input.dekAuthTag,
        payloadNonce: input.payloadNonce,
        payloadAuthTag: input.payloadAuthTag,
        summaryJson: input.summaryJson,
      },
      update: {
        encryptedPayload: input.encryptedPayload,
        encryptedDek: input.encryptedDek,
        dekNonce: input.dekNonce,
        dekAuthTag: input.dekAuthTag,
        payloadNonce: input.payloadNonce,
        payloadAuthTag: input.payloadAuthTag,
        summaryJson: input.summaryJson,
      },
    });
  }

  async findLatestResultByDocumentId(
    documentId: string
  ): Promise<DocumentIntelligenceResult | null> {
    return prisma.documentIntelligenceResult.findFirst({
      where: { documentId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async saveReviewRevision(input: SaveReviewRevisionInput): Promise<DocumentReviewRevision> {
    return prisma.documentReviewRevision.create({
      data: {
        documentId: input.documentId,
        revisionNumber: input.revisionNumber,
        editorId: input.editorId,
        encryptedChanges: input.encryptedChanges,
        encryptedDek: input.encryptedDek,
        dekNonce: input.dekNonce,
        dekAuthTag: input.dekAuthTag,
        payloadNonce: input.payloadNonce,
        payloadAuthTag: input.payloadAuthTag,
        changeSummaryJson: input.changeSummaryJson,
      },
    });
  }

  async getLatestReviewRevision(documentId: string): Promise<DocumentReviewRevision | null> {
    return prisma.documentReviewRevision.findFirst({
      where: { documentId },
      orderBy: { revisionNumber: 'desc' },
    });
  }

  async listReviewRevisions(documentId: string): Promise<DocumentReviewRevision[]> {
    return prisma.documentReviewRevision.findMany({
      where: { documentId },
      orderBy: { revisionNumber: 'asc' },
    });
  }

  async logAuditEvent(input: LogAuditEventInput): Promise<void> {
    try {
      await prisma.documentAuditEvent.create({
        data: {
          documentId: input.documentId,
          userId: input.userId,
          eventType: input.eventType,
          ipAddress: input.ipAddress,
          userAgent: input.userAgent,
          details: input.details,
        },
      });
    } catch (err) {
      logger.error(
        `[IntelligenceRepository] Failed to write audit event: ${(err as Error).message}`
      );
    }
  }
}

export const intelligenceRepository = new IntelligenceRepository();
