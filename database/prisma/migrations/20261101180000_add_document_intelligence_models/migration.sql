-- AlterEnum
ALTER TYPE "DocumentAuditEventType" ADD VALUE IF NOT EXISTS 'INTELLIGENCE_REQUESTED';
ALTER TYPE "DocumentAuditEventType" ADD VALUE IF NOT EXISTS 'INTELLIGENCE_COMPLETED';
ALTER TYPE "DocumentAuditEventType" ADD VALUE IF NOT EXISTS 'INTELLIGENCE_FAILED';
ALTER TYPE "DocumentAuditEventType" ADD VALUE IF NOT EXISTS 'INTELLIGENCE_CANCELLED';
ALTER TYPE "DocumentAuditEventType" ADD VALUE IF NOT EXISTS 'INTELLIGENCE_REVIEW_SAVED';

-- CreateEnum
CREATE TYPE "IntelligenceJobStatus" AS ENUM ('NOT_REQUESTED', 'QUEUED', 'PROCESSING', 'REVIEW_REQUIRED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "IntelligenceEngine" AS ENUM ('LOCAL_HYBRID_V1');

-- CreateTable
CREATE TABLE "document_intelligence_jobs" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "status" "IntelligenceJobStatus" NOT NULL DEFAULT 'NOT_REQUESTED',
    "engine" "IntelligenceEngine" NOT NULL DEFAULT 'LOCAL_HYBRID_V1',
    "errorMessage" TEXT,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "document_intelligence_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_intelligence_results" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "schemaVersion" INTEGER NOT NULL DEFAULT 1,
    "encryptedPayload" TEXT NOT NULL,
    "encryptedDek" TEXT NOT NULL,
    "dekNonce" TEXT NOT NULL,
    "dekAuthTag" TEXT NOT NULL,
    "payloadNonce" TEXT NOT NULL,
    "payloadAuthTag" TEXT NOT NULL,
    "summaryJson" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "document_intelligence_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_review_revisions" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "revisionNumber" INTEGER NOT NULL,
    "editorId" TEXT NOT NULL,
    "encryptedChanges" TEXT NOT NULL,
    "encryptedDek" TEXT NOT NULL,
    "dekNonce" TEXT NOT NULL,
    "dekAuthTag" TEXT NOT NULL,
    "payloadNonce" TEXT NOT NULL,
    "payloadAuthTag" TEXT NOT NULL,
    "changeSummaryJson" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_review_revisions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "document_intelligence_jobs_documentId_idx" ON "document_intelligence_jobs"("documentId");

-- CreateIndex
CREATE INDEX "document_intelligence_jobs_status_idx" ON "document_intelligence_jobs"("status");

-- CreateIndex
CREATE UNIQUE INDEX "document_intelligence_results_jobId_key" ON "document_intelligence_results"("jobId");

-- CreateIndex
CREATE INDEX "document_intelligence_results_documentId_idx" ON "document_intelligence_results"("documentId");

-- CreateIndex
CREATE INDEX "document_review_revisions_documentId_idx" ON "document_review_revisions"("documentId");

-- CreateIndex
CREATE UNIQUE INDEX "document_review_revisions_documentId_revisionNumber_key" ON "document_review_revisions"("documentId", "revisionNumber");

-- AddForeignKey
ALTER TABLE "document_intelligence_jobs" ADD CONSTRAINT "document_intelligence_jobs_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "medical_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_intelligence_results" ADD CONSTRAINT "document_intelligence_results_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "document_intelligence_jobs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_intelligence_results" ADD CONSTRAINT "document_intelligence_results_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "medical_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_review_revisions" ADD CONSTRAINT "document_review_revisions_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "medical_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

