-- CreateEnum
CREATE TYPE "CompanionVerificationStatus" AS ENUM ('PENDING', 'VERIFIED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "CompanionVisitStage" AS ENUM ('SCHEDULED', 'MET_AT_GATE', 'AT_OPD_LAB', 'RETURNED_SAFELY');

-- CreateEnum
CREATE TYPE "CompanionVisitStatus" AS ENUM ('UPCOMING', 'COMPLETED', 'CANCELLED');

-- CreateTable
CREATE TABLE "patient_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bloodGroup" TEXT,
    "emergencyContactName" TEXT,
    "emergencyContactPhone" TEXT,
    "preferredLanguage" TEXT NOT NULL DEFAULT 'en',
    "audioSlowMode" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "patient_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "companion_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "nameEn" TEXT NOT NULL,
    "nameNe" TEXT NOT NULL,
    "initials" TEXT NOT NULL,
    "avatarBg" TEXT NOT NULL DEFAULT '#E6F2EB',
    "avatarText" TEXT NOT NULL DEFAULT '#075D30',
    "cityEn" TEXT NOT NULL,
    "cityNe" TEXT NOT NULL,
    "hospitalAreas" TEXT[],
    "familiarHospitalsEn" TEXT[],
    "familiarHospitalsNe" TEXT[],
    "languagesEn" TEXT[],
    "languagesNe" TEXT[],
    "supportSkills" TEXT[],
    "completedVisits" INTEGER NOT NULL DEFAULT 0,
    "verificationStatus" "CompanionVerificationStatus" NOT NULL DEFAULT 'PENDING',
    "nationalIdVerified" BOOLEAN NOT NULL DEFAULT false,
    "backgroundCheckedAt" TIMESTAMP(3),
    "verifiedByAdminId" TEXT,
    "availabilityEn" TEXT NOT NULL,
    "availabilityNe" TEXT NOT NULL,
    "bioEn" TEXT NOT NULL,
    "bioNe" TEXT NOT NULL,
    "credentialsEn" TEXT[],
    "credentialsNe" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "companion_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "companion_visit_requests" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "companionId" TEXT NOT NULL,
    "hospitalEn" TEXT NOT NULL,
    "hospitalNe" TEXT NOT NULL,
    "visitDate" TEXT NOT NULL,
    "timeSlotEn" TEXT NOT NULL,
    "timeSlotNe" TEXT NOT NULL,
    "meetingPoint" TEXT NOT NULL,
    "supportNeeds" TEXT[],
    "gateCode" TEXT NOT NULL,
    "stage" "CompanionVisitStage" NOT NULL DEFAULT 'SCHEDULED',
    "shareStatusWithFamily" BOOLEAN NOT NULL DEFAULT true,
    "status" "CompanionVisitStatus" NOT NULL DEFAULT 'UPCOMING',
    "nonMedicalConsentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "companion_visit_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "patient_profiles_userId_key" ON "patient_profiles"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "companion_profiles_userId_key" ON "companion_profiles"("userId");

-- CreateIndex
CREATE INDEX "companion_profiles_verificationStatus_idx" ON "companion_profiles"("verificationStatus");

-- CreateIndex
CREATE INDEX "companion_visit_requests_patientId_idx" ON "companion_visit_requests"("patientId");

-- CreateIndex
CREATE INDEX "companion_visit_requests_companionId_idx" ON "companion_visit_requests"("companionId");

-- CreateIndex
CREATE INDEX "companion_visit_requests_status_idx" ON "companion_visit_requests"("status");

-- AddForeignKey
ALTER TABLE "patient_profiles" ADD CONSTRAINT "patient_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "companion_profiles" ADD CONSTRAINT "companion_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "companion_visit_requests" ADD CONSTRAINT "companion_visit_requests_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "companion_visit_requests" ADD CONSTRAINT "companion_visit_requests_companionId_fkey" FOREIGN KEY ("companionId") REFERENCES "companion_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
