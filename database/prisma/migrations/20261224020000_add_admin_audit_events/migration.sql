-- Append-only tamper-evident audit log for MediVault Trust & Safety Admin decisions (Zero PHI).

CREATE TABLE IF NOT EXISTS "admin_audit_events" (
  "id" TEXT NOT NULL,
  "actorAdminId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "targetType" TEXT NOT NULL,
  "targetId" TEXT NOT NULL,
  "targetLabel" TEXT NOT NULL,
  "justification" TEXT NOT NULL,
  "integrityHash" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "admin_audit_events_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "admin_audit_events_actorAdminId_idx" ON "admin_audit_events"("actorAdminId");
CREATE INDEX IF NOT EXISTS "admin_audit_events_targetId_idx" ON "admin_audit_events"("targetId");
CREATE INDEX IF NOT EXISTS "admin_audit_events_createdAt_idx" ON "admin_audit_events"("createdAt");
