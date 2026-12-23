-- Add hyperlocal 3 km Haversine dispatch, Nepal trust signals,
-- SOS / misconduct incident audit log, and patient personal blocklist.

ALTER TYPE "CompanionVisitStatus" ADD VALUE IF NOT EXISTS 'OPEN';

CREATE TYPE "CompanionIncidentCategory" AS ENUM (
  'THEFT_OR_MISSING_VALUABLES',
  'WENT_OUT_OF_CONTACT',
  'PHYSICAL_OR_VERBAL_THREAT',
  'ABANDONED_PATIENT',
  'FINANCIAL_FRAUD_OR_COERCION',
  'UNAUTHORIZED_MEDICAL_ADVICE',
  'PRIVACY_BOUNDARY_VIOLATION',
  'LATE_OR_NO_SHOW'
);

CREATE TYPE "CompanionIncidentSeverity" AS ENUM (
  'CRITICAL',
  'HIGH',
  'MEDIUM'
);

CREATE TYPE "CompanionIncidentStatus" AS ENUM (
  'OPEN',
  'UNDER_REVIEW',
  'RESOLVED_BAN',
  'RESOLVED_DISMISSED'
);

ALTER TABLE "companion_profiles"
  ADD COLUMN IF NOT EXISTS "badgeCode" TEXT NOT NULL DEFAULT 'MV-COMP-001',
  ADD COLUMN IF NOT EXISTS "gender" TEXT NOT NULL DEFAULT 'female',
  ADD COLUMN IF NOT EXISTS "baseLat" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "baseLng" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "serviceRadiusKm" DOUBLE PRECISION NOT NULL DEFAULT 3.0,
  ADD COLUMN IF NOT EXISTS "isOnline" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "fixedFeeNpr" INTEGER NOT NULL DEFAULT 500,
  ADD COLUMN IF NOT EXISTS "verificationTagEn" TEXT NOT NULL DEFAULT 'MediVault OPCR & Citizenship Verified',
  ADD COLUMN IF NOT EXISTS "verificationTagNe" TEXT NOT NULL DEFAULT 'मेडिभल्ट नागरिकता र प्रहरी रिपोर्ट प्रमाणित',
  ADD COLUMN IF NOT EXISTS "safetyFlagCount" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "suspensionReason" TEXT;

CREATE INDEX IF NOT EXISTS "companion_profiles_isOnline_idx" ON "companion_profiles"("isOnline");

ALTER TABLE "companion_visit_requests"
  ALTER COLUMN "companionId" DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS "cityEn" TEXT NOT NULL DEFAULT 'Kathmandu',
  ADD COLUMN IF NOT EXISTS "cityNe" TEXT NOT NULL DEFAULT 'काठमाडौं',
  ADD COLUMN IF NOT EXISTS "pickupLat" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "pickupLng" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "searchRadiusKm" DOUBLE PRECISION NOT NULL DEFAULT 3.0,
  ADD COLUMN IF NOT EXISTS "acceptedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "patientSafeConfirmedAt" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "companion_safety_incidents" (
  "id" TEXT NOT NULL,
  "visitId" TEXT NOT NULL,
  "patientId" TEXT NOT NULL,
  "companionId" TEXT,
  "category" "CompanionIncidentCategory" NOT NULL,
  "severity" "CompanionIncidentSeverity" NOT NULL,
  "description" TEXT NOT NULL,
  "isSosTrigger" BOOLEAN NOT NULL DEFAULT false,
  "autoSuspendedCompanion" BOOLEAN NOT NULL DEFAULT false,
  "status" "CompanionIncidentStatus" NOT NULL DEFAULT 'OPEN',
  "resolvedByAdminId" TEXT,
  "resolvedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "companion_safety_incidents_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "companion_safety_incidents_visitId_fkey" FOREIGN KEY ("visitId") REFERENCES "companion_visit_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "companion_safety_incidents_companionId_fkey" FOREIGN KEY ("companionId") REFERENCES "companion_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "companion_safety_incidents_visitId_idx" ON "companion_safety_incidents"("visitId");
CREATE INDEX IF NOT EXISTS "companion_safety_incidents_companionId_idx" ON "companion_safety_incidents"("companionId");
CREATE INDEX IF NOT EXISTS "companion_safety_incidents_status_idx" ON "companion_safety_incidents"("status");

CREATE TABLE IF NOT EXISTS "patient_blocked_companions" (
  "id" TEXT NOT NULL,
  "patientId" TEXT NOT NULL,
  "companionId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "patient_blocked_companions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "patient_blocked_companions_companionId_fkey" FOREIGN KEY ("companionId") REFERENCES "companion_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "patient_blocked_companions_patientId_companionId_key" ON "patient_blocked_companions"("patientId", "companionId");
CREATE INDEX IF NOT EXISTS "patient_blocked_companions_patientId_idx" ON "patient_blocked_companions"("patientId");
