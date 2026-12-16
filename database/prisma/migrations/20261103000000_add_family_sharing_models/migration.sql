-- AlterEnum
-- CreateEnum
CREATE TYPE "SharingPermissionLevel" AS ENUM ('VIEW_ONLY', 'VIEW_AND_DOWNLOAD');

-- CreateEnum
CREATE TYPE "SharingInvitationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'CANCELLED', 'EXPIRED', 'REVOKED');

-- CreateEnum
CREATE TYPE "SharingGrantStatus" AS ENUM ('ACTIVE', 'REVOKED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "SharingAuditEventType" AS ENUM ('INVITATION_CREATED', 'INVITATION_CANCELLED', 'INVITATION_EXPIRED', 'INVITATION_ACCEPTED', 'GRANT_ACTIVATED', 'PERMISSIONS_UPDATED', 'GRANT_REVOKED', 'DOCUMENT_ACCESSED');

-- CreateTable
CREATE TABLE "family_sharing_invitations" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "recipientEmail" TEXT NOT NULL,
    "relationship" TEXT,
    "invitationNote" TEXT,
    "tokenHash" TEXT NOT NULL,
    "status" "SharingInvitationStatus" NOT NULL DEFAULT 'PENDING',
    "permissionLevel" "SharingPermissionLevel" NOT NULL DEFAULT 'VIEW_ONLY',
    "tokenExpiresAt" TIMESTAMP(3) NOT NULL,
    "grantDurationDays" INTEGER NOT NULL DEFAULT 30,
    "acceptedAt" TIMESTAMP(3),
    "acceptedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "family_sharing_invitations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "family_sharing_invitation_documents" (
    "id" TEXT NOT NULL,
    "invitationId" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "family_sharing_invitation_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "family_sharing_grants" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "recipientUserId" TEXT NOT NULL,
    "invitationId" TEXT NOT NULL,
    "status" "SharingGrantStatus" NOT NULL DEFAULT 'ACTIVE',
    "permissionLevel" "SharingPermissionLevel" NOT NULL DEFAULT 'VIEW_ONLY',
    "relationship" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "revokedReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "family_sharing_grants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "family_sharing_document_grants" (
    "id" TEXT NOT NULL,
    "grantId" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "family_sharing_document_grants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "family_sharing_audit_logs" (
    "id" TEXT NOT NULL,
    "grantId" TEXT,
    "invitationId" TEXT,
    "patientId" TEXT NOT NULL,
    "actorUserId" TEXT NOT NULL,
    "action" "SharingAuditEventType" NOT NULL,
    "documentId" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "details" TEXT,
    "sequenceNumber" INTEGER NOT NULL,
    "previousHash" TEXT,
    "recordHash" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "family_sharing_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "family_sharing_invitations_tokenHash_key" ON "family_sharing_invitations"("tokenHash");

-- CreateIndex
CREATE INDEX "family_sharing_invitations_patientId_idx" ON "family_sharing_invitations"("patientId");

-- CreateIndex
CREATE INDEX "family_sharing_invitations_recipientEmail_idx" ON "family_sharing_invitations"("recipientEmail");

-- CreateIndex
CREATE INDEX "family_sharing_invitations_tokenHash_idx" ON "family_sharing_invitations"("tokenHash");

-- CreateIndex
CREATE INDEX "family_sharing_invitations_status_idx" ON "family_sharing_invitations"("status");

-- CreateIndex
CREATE INDEX "family_sharing_invitations_tokenExpiresAt_idx" ON "family_sharing_invitations"("tokenExpiresAt");

-- CreateIndex
CREATE INDEX "family_sharing_invitation_documents_invitationId_idx" ON "family_sharing_invitation_documents"("invitationId");

-- CreateIndex
CREATE INDEX "family_sharing_invitation_documents_documentId_idx" ON "family_sharing_invitation_documents"("documentId");

-- CreateIndex
CREATE UNIQUE INDEX "family_sharing_invitation_documents_invitationId_documentId_key" ON "family_sharing_invitation_documents"("invitationId", "documentId");

-- CreateIndex
CREATE UNIQUE INDEX "family_sharing_grants_invitationId_key" ON "family_sharing_grants"("invitationId");

-- CreateIndex
CREATE INDEX "family_sharing_grants_patientId_idx" ON "family_sharing_grants"("patientId");

-- CreateIndex
CREATE INDEX "family_sharing_grants_recipientUserId_idx" ON "family_sharing_grants"("recipientUserId");

-- CreateIndex
CREATE INDEX "family_sharing_grants_status_idx" ON "family_sharing_grants"("status");

-- CreateIndex
CREATE INDEX "family_sharing_grants_expiresAt_idx" ON "family_sharing_grants"("expiresAt");

-- CreateIndex
CREATE INDEX "family_sharing_grants_patientId_recipientUserId_status_idx" ON "family_sharing_grants"("patientId", "recipientUserId", "status");

-- CreateIndex
CREATE INDEX "family_sharing_document_grants_grantId_idx" ON "family_sharing_document_grants"("grantId");

-- CreateIndex
CREATE INDEX "family_sharing_document_grants_documentId_idx" ON "family_sharing_document_grants"("documentId");

-- CreateIndex
CREATE UNIQUE INDEX "family_sharing_document_grants_grantId_documentId_key" ON "family_sharing_document_grants"("grantId", "documentId");

-- CreateIndex
CREATE INDEX "family_sharing_audit_logs_patientId_idx" ON "family_sharing_audit_logs"("patientId");

-- CreateIndex
CREATE INDEX "family_sharing_audit_logs_actorUserId_idx" ON "family_sharing_audit_logs"("actorUserId");

-- CreateIndex
CREATE INDEX "family_sharing_audit_logs_grantId_idx" ON "family_sharing_audit_logs"("grantId");

-- CreateIndex
CREATE INDEX "family_sharing_audit_logs_invitationId_idx" ON "family_sharing_audit_logs"("invitationId");

-- CreateIndex
CREATE INDEX "family_sharing_audit_logs_action_idx" ON "family_sharing_audit_logs"("action");

-- CreateIndex
CREATE INDEX "family_sharing_audit_logs_timestamp_idx" ON "family_sharing_audit_logs"("timestamp");

-- AddForeignKey
ALTER TABLE "family_sharing_invitations" ADD CONSTRAINT "family_sharing_invitations_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "family_sharing_invitations" ADD CONSTRAINT "family_sharing_invitations_acceptedByUserId_fkey" FOREIGN KEY ("acceptedByUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "family_sharing_invitation_documents" ADD CONSTRAINT "family_sharing_invitation_documents_invitationId_fkey" FOREIGN KEY ("invitationId") REFERENCES "family_sharing_invitations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "family_sharing_invitation_documents" ADD CONSTRAINT "family_sharing_invitation_documents_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "medical_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "family_sharing_grants" ADD CONSTRAINT "family_sharing_grants_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "family_sharing_grants" ADD CONSTRAINT "family_sharing_grants_recipientUserId_fkey" FOREIGN KEY ("recipientUserId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "family_sharing_grants" ADD CONSTRAINT "family_sharing_grants_invitationId_fkey" FOREIGN KEY ("invitationId") REFERENCES "family_sharing_invitations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "family_sharing_document_grants" ADD CONSTRAINT "family_sharing_document_grants_grantId_fkey" FOREIGN KEY ("grantId") REFERENCES "family_sharing_grants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "family_sharing_document_grants" ADD CONSTRAINT "family_sharing_document_grants_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "medical_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "family_sharing_audit_logs" ADD CONSTRAINT "family_sharing_audit_logs_grantId_fkey" FOREIGN KEY ("grantId") REFERENCES "family_sharing_grants"("id") ON DELETE SET NULL ON UPDATE CASCADE;

