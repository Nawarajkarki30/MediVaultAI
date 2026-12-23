// backend/src/services/companions.service.ts
// MediVault AI — Non-Medical Hospital Companions Directory & Booking Service
// Strictly isolated from MedicalDocument tables (Zero-PHI boundary).

import crypto from 'crypto';
import {
  prisma,
  PrismaClient,
  CompanionVerificationStatus,
  CompanionVisitStage,
  CompanionVisitStatus,
} from '@medivault/database';
import { AppError } from '../utils/appError';

const DEFAULT_NEPAL_COMPANIONS = [
  {
    id: 'comp-sita-01',
    nameEn: 'Sita Gurung',
    nameNe: 'सीता गुरुङ',
    initials: 'SG',
    avatarBg: '#E6F2EB',
    avatarText: '#075D30',
    cityEn: 'Maharajgunj, Kathmandu',
    cityNe: 'महाराजगञ्ज, काठमाडौं',
    hospitalAreas: ['tuth', 'norvic-grande'],
    familiarHospitalsEn: ['TUTH Teaching Hospital', 'Grande International Hospital'],
    familiarHospitalsNe: ['त्रि.वि. शिक्षण अस्पताल', 'ग्राण्डी अन्तर्राष्ट्रिय अस्पताल'],
    languagesEn: ['Nepali', 'English', 'Gurung'],
    languagesNe: ['नेपाली', 'अंग्रेजी', 'गुरुङ'],
    supportSkills: [
      'opd-registration',
      'lab-xray-escort',
      'wheelchair-mobility',
      'elder-wait-support',
    ],
    completedVisits: 42,
    verificationStatus: CompanionVerificationStatus.VERIFIED,
    nationalIdVerified: true,
    backgroundCheckedAt: new Date('2026-09-15T00:00:00Z'),
    availabilityEn: 'Available tomorrow morning',
    availabilityNe: 'भोलि बिहान उपलब्ध',
    bioEn:
      'Experienced supporting elderly parents through TUTH morning OPD queues, pathology sample counters, and radiology blocks with patience and calm care.',
    bioNe:
      'शिक्षण अस्पतालको बिहानको ओपीडी लाइन, रगत जाँच काउन्टर र एक्सरे विभागमा ज्येष्ठ नागरिकहरूलाई धैर्यपूर्वक साथ दिने अनुभवी सहयोगी।',
    credentialsEn: [
      'National Citizenship ID Verified',
      'Police & Background Check Cleared (2026)',
      'Non-Medical Hospital Navigation Orientation',
      'Zero Health Vault Access Enforced',
    ],
    credentialsNe: [
      'राष्ट्रिय नागरिकता प्रमाणपत्र रुजु गरिएको',
      'पृष्ठभूमि तथा सुरक्षा जाँच प्रमाणित (२०२६)',
      'गैर-चिकित्सकीय अस्पताल मार्गदर्शन तालिम प्राप्त',
      'मेडिकल रिपोर्टमा शून्य पहुँच नीति लागू',
    ],
  },
  {
    id: 'comp-bikash-02',
    nameEn: 'Bikash Shrestha',
    nameNe: 'विकास श्रेष्ठ',
    initials: 'BS',
    avatarBg: '#EDF1F4',
    avatarText: '#2A4352',
    cityEn: 'Lagankhel, Lalitpur',
    cityNe: 'लगनखेल, ललितपुर',
    hospitalAreas: ['patan', 'bir'],
    familiarHospitalsEn: ['Patan Hospital', 'Bir Hospital'],
    familiarHospitalsNe: ['पाटन अस्पताल', 'वीर अस्पताल'],
    languagesEn: ['Nepali', 'Newari', 'English'],
    languagesNe: ['नेपाली', 'नेवारी', 'अंग्रेजी'],
    supportSkills: ['opd-registration', 'wheelchair-mobility', 'pharmacy-line'],
    completedVisits: 31,
    verificationStatus: CompanionVerificationStatus.VERIFIED,
    nationalIdVerified: true,
    backgroundCheckedAt: new Date('2026-09-20T00:00:00Z'),
    availabilityEn: 'Available today & tomorrow',
    availabilityNe: 'आज र भोलि उपलब्ध',
    bioEn:
      'Fluent in Newari and Nepali, regularly helping senior citizens around Patan Hospital counters, wheelchair ramps, and pharmacy billing desks.',
    bioNe:
      'नेवारी र नेपाली भाषामा दक्ष, पाटन र वीर अस्पतालको दर्ता काउन्टर, ह्विलचेयर र फार्मेसी लाइनमा नियमित सहयोग पुर्‍याउने।',
    credentialsEn: [
      'National Citizenship ID Verified',
      'Police & Background Check Cleared (2026)',
      'Mobility & Wheelchair Safety Orientation',
      'Zero Health Vault Access Enforced',
    ],
    credentialsNe: [
      'राष्ट्रिय नागरिकता प्रमाणपत्र रुजु गरिएको',
      'पृष्ठभूमि तथा सुरक्षा जाँच प्रमाणित (२०२६)',
      'ह्विलचेयर तथा सुरक्षित हिँडडुल तालिम प्राप्त',
      'मेडिकल रिपोर्टमा शून्य पहुँच नीति लागू',
    ],
  },
  {
    id: 'comp-meena-03',
    nameEn: 'Meena Jha',
    nameNe: 'मीना झा',
    initials: 'MJ',
    avatarBg: '#F4EFE8',
    avatarText: '#6F4E24',
    cityEn: 'Thapathali, Kathmandu',
    cityNe: 'थापाथली, काठमाडौं',
    hospitalAreas: ['bir', 'norvic-grande', 'patan'],
    familiarHospitalsEn: ['Norvic International', 'Bir Hospital', 'Patan Hospital'],
    familiarHospitalsNe: ['नर्भिक अस्पताल', 'वीर अस्पताल', 'पाटन अस्पताल'],
    languagesEn: ['Nepali', 'Maithili', 'English'],
    languagesNe: ['नेपाली', 'मैथिली', 'अंग्रेजी'],
    supportSkills: [
      'opd-registration',
      'lab-xray-escort',
      'elder-wait-support',
      'pharmacy-line',
    ],
    completedVisits: 27,
    verificationStatus: CompanionVerificationStatus.VERIFIED,
    nationalIdVerified: true,
    backgroundCheckedAt: new Date('2026-10-01T00:00:00Z'),
    availabilityEn: 'Available Wed – Sun',
    availabilityNe: 'बुधबार – आइतबार उपलब्ध',
    bioEn:
      'Helps mothers and visiting relatives from outside Kathmandu Valley navigate diagnostic desks, waiting areas, and safe taxi drop-offs.',
    bioNe:
      'उपत्यका बाहिरबाट उपचारका लागि आएका आमाबुबा तथा बिरामीहरूलाई अस्पतालका विभाग खोज्न र सुरक्षित फर्किन सहयोग गर्ने।',
    credentialsEn: [
      'National Citizenship ID Verified',
      'Police & Background Check Cleared (2026)',
      'Elder Communication & Patience Training',
      'Zero Health Vault Access Enforced',
    ],
    credentialsNe: [
      'राष्ट्रिय नागरिकता प्रमाणपत्र रुजु गरिएको',
      'पृष्ठभूमि तथा सुरक्षा जाँच प्रमाणित (२०२६)',
      'ज्येष्ठ नागरिक मैत्री संवाद तालिम प्राप्त',
      'मेडिकल रिपोर्टमा शून्य पहुँच नीति लागू',
    ],
  },
  {
    id: 'comp-rajan-04',
    nameEn: 'Rajan Adhikari',
    nameNe: 'राजन अधिकारी',
    initials: 'RA',
    avatarBg: '#ECEEE9',
    avatarText: '#394D41',
    cityEn: 'Lakeside, Pokhara',
    cityNe: 'लेकसाइड, पोखरा',
    hospitalAreas: ['pokhara'],
    familiarHospitalsEn: ['Manipal Teaching Hospital', 'Western Regional Hospital'],
    familiarHospitalsNe: ['मणिपाल शिक्षण अस्पताल', 'पश्चिमाञ्चल क्षेत्रीय अस्पताल'],
    languagesEn: ['Nepali', 'English'],
    languagesNe: ['नेपाली', 'अंग्रेजी'],
    supportSkills: ['opd-registration', 'lab-xray-escort', 'wheelchair-mobility'],
    completedVisits: 19,
    verificationStatus: CompanionVerificationStatus.VERIFIED,
    nationalIdVerified: true,
    backgroundCheckedAt: new Date('2026-10-10T00:00:00Z'),
    availabilityEn: 'Available mornings (7 AM – 1 PM)',
    availabilityNe: 'बिहान ७ – दिउँसो १ बजे उपलब्ध',
    bioEn:
      'Assists families in Pokhara with early-morning ticket registration, fasting blood test queues, and coordinating safe return rides home.',
    bioNe:
      'पोखराका अस्पतालहरूमा बिहानको टिकट दर्ता, खाली पेट रगत परीक्षण लाइन र सुरक्षित घर फर्किने समन्वयमा सहयोग।',
    credentialsEn: [
      'National Citizenship ID Verified',
      'Police & Background Check Cleared (2026)',
      'Non-Medical Hospital Navigation Orientation',
      'Zero Health Vault Access Enforced',
    ],
    credentialsNe: [
      'राष्ट्रिय नागरिकता प्रमाणपत्र रुजु गरिएको',
      'पृष्ठभूमि तथा सुरक्षा जाँच प्रमाणित (२०२६)',
      'गैर-चिकित्सकीय अस्पताल मार्गदर्शन तालिम प्राप्त',
      'मेडिकल रिपोर्टमा शून्य पहुँच नीति लागू',
    ],
  },
];

export interface CreateCompanionVisitInput {
  companionId: string;
  hospitalEn: string;
  hospitalNe: string;
  visitDate: string;
  timeSlotEn: string;
  timeSlotNe: string;
  meetingPoint: string;
  supportNeeds: string[];
  shareStatusWithFamily: boolean;
  acknowledgedNonMedicalBoundary: boolean;
}

function mapStageToClient(stage: CompanionVisitStage): string {
  switch (stage) {
    case CompanionVisitStage.MET_AT_GATE:
      return 'met-at-gate';
    case CompanionVisitStage.AT_OPD_LAB:
      return 'at-opd-lab';
    case CompanionVisitStage.RETURNED_SAFELY:
      return 'returned-safely';
    default:
      return 'scheduled';
  }
}

export class CompanionsService {
  private readonly db: PrismaClient;

  constructor(db: PrismaClient = prisma) {
    this.db = db;
  }

  /**
   * Idempotently ensures baseline verified Nepal companions exist in PostgreSQL.
   */
  async ensureSeededCompanions(): Promise<void> {
    const count = await this.db.companionProfile.count();
    if (count > 0) return;

    for (const comp of DEFAULT_NEPAL_COMPANIONS) {
      await this.db.companionProfile.upsert({
        where: { id: comp.id },
        create: comp,
        update: {},
      });
    }
  }

  async listVerifiedCompanions(filters?: { hospitalArea?: string; language?: string }) {
    await this.ensureSeededCompanions();

    const rows = await this.db.companionProfile.findMany({
      where: {
        verificationStatus: CompanionVerificationStatus.VERIFIED,
      },
      orderBy: { completedVisits: 'desc' },
    });

    const filtered = rows.filter((c) => {
      const areaOk =
        !filters?.hospitalArea ||
        filters.hospitalArea === 'all' ||
        c.hospitalAreas.includes(filters.hospitalArea);
      const langOk =
        !filters?.language ||
        filters.language === 'all' ||
        c.languagesEn.includes(filters.language);
      return areaOk && langOk;
    });

    return filtered.map((c) => ({
      id: c.id,
      nameEn: c.nameEn,
      nameNe: c.nameNe,
      initials: c.initials,
      avatarBg: c.avatarBg,
      avatarText: c.avatarText,
      cityEn: c.cityEn,
      cityNe: c.cityNe,
      hospitalAreas: c.hospitalAreas,
      familiarHospitalsEn: c.familiarHospitalsEn,
      familiarHospitalsNe: c.familiarHospitalsNe,
      languagesEn: c.languagesEn,
      languagesNe: c.languagesNe,
      supportSkills: c.supportSkills,
      completedVisits: c.completedVisits,
      verifiedYear: c.backgroundCheckedAt ? c.backgroundCheckedAt.getUTCFullYear() : 2026,
      availabilityEn: c.availabilityEn,
      availabilityNe: c.availabilityNe,
      bioEn: c.bioEn,
      bioNe: c.bioNe,
      credentialsEn: c.credentialsEn,
      credentialsNe: c.credentialsNe,
    }));
  }

  async listPatientVisits(patientId: string) {
    const visits = await this.db.companionVisitRequest.findMany({
      where: { patientId },
      include: {
        companion: {
          select: {
            id: true,
            nameEn: true,
            nameNe: true,
            initials: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return visits.map((v) => ({
      id: v.id,
      companionId: v.companionId,
      companionNameEn: v.companion.nameEn,
      companionNameNe: v.companion.nameNe,
      companionInitials: v.companion.initials,
      hospitalEn: v.hospitalEn,
      hospitalNe: v.hospitalNe,
      dateDisplayEn: v.visitDate,
      dateDisplayNe: v.visitDate,
      timeSlotEn: v.timeSlotEn,
      timeSlotNe: v.timeSlotNe,
      meetingPoint: v.meetingPoint,
      supportNeeds: v.supportNeeds,
      gateCode: v.gateCode,
      stage: mapStageToClient(v.stage),
      shareStatusWithFamily: v.shareStatusWithFamily,
      status: v.status === CompanionVisitStatus.CANCELLED ? 'cancelled' : 'upcoming',
    }));
  }

  async createVisitRequest(patientId: string, input: CreateCompanionVisitInput) {
    if (!input.acknowledgedNonMedicalBoundary) {
      throw new AppError(
        'Explicit non-medical support boundary acknowledgement is required.',
        400
      );
    }

    await this.ensureSeededCompanions();

    const companion = await this.db.companionProfile.findUnique({
      where: { id: input.companionId },
    });

    if (!companion || companion.verificationStatus !== CompanionVerificationStatus.VERIFIED) {
      throw new AppError('Selected hospital companion is not available or verified.', 404);
    }

    // Cryptographically strong 4-digit Secure Handshake Gate Code
    const gateCode = String(crypto.randomInt(1000, 10000));

    const created = await this.db.companionVisitRequest.create({
      data: {
        patientId,
        companionId: companion.id,
        hospitalEn: input.hospitalEn.trim().slice(0, 140),
        hospitalNe: input.hospitalNe.trim().slice(0, 140),
        visitDate: input.visitDate.trim().slice(0, 40),
        timeSlotEn: input.timeSlotEn.trim().slice(0, 80),
        timeSlotNe: input.timeSlotNe.trim().slice(0, 80),
        meetingPoint: input.meetingPoint.trim().slice(0, 160),
        supportNeeds: input.supportNeeds.slice(0, 8),
        gateCode,
        stage: CompanionVisitStage.SCHEDULED,
        shareStatusWithFamily: input.shareStatusWithFamily,
        status: CompanionVisitStatus.UPCOMING,
        nonMedicalConsentAt: new Date(),
      },
      include: {
        companion: {
          select: { id: true, nameEn: true, nameNe: true, initials: true },
        },
      },
    });

    return {
      id: created.id,
      companionId: created.companionId,
      companionNameEn: created.companion.nameEn,
      companionNameNe: created.companion.nameNe,
      companionInitials: created.companion.initials,
      hospitalEn: created.hospitalEn,
      hospitalNe: created.hospitalNe,
      dateDisplayEn: created.visitDate,
      dateDisplayNe: created.visitDate,
      timeSlotEn: created.timeSlotEn,
      timeSlotNe: created.timeSlotNe,
      meetingPoint: created.meetingPoint,
      supportNeeds: created.supportNeeds,
      gateCode: created.gateCode,
      stage: mapStageToClient(created.stage),
      shareStatusWithFamily: created.shareStatusWithFamily,
      status: 'upcoming' as const,
    };
  }

  async updatePatientVisit(
    patientId: string,
    visitId: string,
    updates: { shareStatusWithFamily?: boolean; action?: 'cancel' }
  ) {
    const existing = await this.db.companionVisitRequest.findUnique({
      where: { id: visitId },
    });

    if (!existing || existing.patientId !== patientId) {
      throw new AppError('Companion visit request not found.', 404);
    }

    const updated = await this.db.companionVisitRequest.update({
      where: { id: visitId },
      data: {
        ...(updates.shareStatusWithFamily !== undefined
          ? { shareStatusWithFamily: updates.shareStatusWithFamily }
          : {}),
        ...(updates.action === 'cancel'
          ? { status: CompanionVisitStatus.CANCELLED, cancelledAt: new Date() }
          : {}),
      },
      include: {
        companion: {
          select: { id: true, nameEn: true, nameNe: true, initials: true },
        },
      },
    });

    return {
      id: updated.id,
      companionId: updated.companionId,
      companionNameEn: updated.companion.nameEn,
      companionNameNe: updated.companion.nameNe,
      companionInitials: updated.companion.initials,
      hospitalEn: updated.hospitalEn,
      hospitalNe: updated.hospitalNe,
      dateDisplayEn: updated.visitDate,
      dateDisplayNe: updated.visitDate,
      timeSlotEn: updated.timeSlotEn,
      timeSlotNe: updated.timeSlotNe,
      meetingPoint: updated.meetingPoint,
      supportNeeds: updated.supportNeeds,
      gateCode: updated.gateCode,
      stage: mapStageToClient(updated.stage),
      shareStatusWithFamily: updated.shareStatusWithFamily,
      status: updated.status === CompanionVisitStatus.CANCELLED ? 'cancelled' : 'upcoming',
    };
  }
}

export const companionsService = new CompanionsService();
