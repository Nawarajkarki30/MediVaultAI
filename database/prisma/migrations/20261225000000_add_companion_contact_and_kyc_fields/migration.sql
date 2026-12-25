-- Add verified companion phone number, Nepal Citizenship ID number, Nepal Police OPCR reference,
-- and optional Nursing Student / Red Cross credential reference to companion_profiles.

ALTER TABLE "companion_profiles"
  ADD COLUMN IF NOT EXISTS "phoneNumber" TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS "citizenshipNumber" TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS "opcrReference" TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS "optionalCredentialRef" TEXT;
