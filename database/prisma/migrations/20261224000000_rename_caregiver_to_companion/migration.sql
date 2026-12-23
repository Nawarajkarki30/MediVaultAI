-- Rename Role enum value CAREGIVER -> COMPANION for strict non-medical clarity
-- and add Gate Handshake verification + Safe Return completion audit timestamps.

ALTER TYPE "Role" RENAME VALUE 'CAREGIVER' TO 'COMPANION';

ALTER TABLE "companion_visit_requests"
  ADD COLUMN IF NOT EXISTS "verifiedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP(3);
