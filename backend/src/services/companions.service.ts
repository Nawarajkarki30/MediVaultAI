// backend/src/services/companions.service.ts
// MediVault AI — Non-Medical Hospital Companions Directory, 3 km Hyperlocal Dispatch & Safety Service
// Strictly isolated from MedicalDocument tables (Zero-PHI boundary).

import crypto from 'crypto';
import {
  prisma,
  PrismaClient,
  CompanionIncidentCategory,
  CompanionIncidentSeverity,
  CompanionVerificationStatus,
  CompanionVisitStage,
  CompanionVisitStatus,
} from '@medivault/database';
import { AppError } from '../utils/appError';
import { haversineDistanceKm, estimateNepalTravelMinutes } from '../utils/geo';

const CRITICAL_CATEGORIES = new Set<CompanionIncidentCategory>([
  CompanionIncidentCategory.THEFT_OR_MISSING_VALUABLES,
  CompanionIncidentCategory.WENT_OUT_OF_CONTACT,
  CompanionIncidentCategory.PHYSICAL_OR_VERBAL_THREAT,
  CompanionIncidentCategory.ABANDONED_PATIENT,
  CompanionIncidentCategory.FINANCIAL_FRAUD_OR_COERCION,
]);

const HIGH_CATEGORIES = new Set<CompanionIncidentCategory>([
  CompanionIncidentCategory.UNAUTHORIZED_MEDICAL_ADVICE,
  CompanionIncidentCategory.PRIVACY_BOUNDARY_VIOLATION,
]);

const DEFAULT_NEPAL_COMPANIONS = [
  {
    id: 'comp-sita-01',
    badgeCode: 'MV-COMP-042',
    nameEn: 'Sita Gurung',
    nameNe: 'सीता गुरुङ',
    phoneNumber: '+977 9841-224108',
    citizenshipNumber: '27-01-74-04218',
    opcrReference: 'OPCR-2026-88412',
    gender: 'female',
    initials: 'SG',
    avatarBg: '#E6F2EB',
    avatarText: '#075D30',
    cityEn: 'Maharajgunj, Kathmandu',
    cityNe: 'महाराजगञ्ज, काठमाडौं',
    baseLat: 27.7379,
    baseLng: 85.3319,
    serviceRadiusKm: 3.0,
    isOnline: true,
    fixedFeeNpr: 500,
    verificationTagEn: 'MediVault Citizenship & OPCR Police Cleared',
    verificationTagNe: 'मेडिभल्ट नागरिकता र प्रहरी रिपोर्ट प्रमाणित',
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
    availabilityEn: 'Online now · Maharajgunj (3 km)',
    availabilityNe: 'अहिले अनलाइन · महाराजगञ्ज (३ किमी)',
    bioEn:
      'Experienced supporting elderly parents through TUTH morning OPD queues, pathology sample counters, and radiology blocks with patience and calm care.',
    bioNe:
      'शिक्षण अस्पतालको बिहानको ओपीडी लाइन, रगत जाँच काउन्टर र एक्सरे विभागमा ज्येष्ठ नागरिकहरूलाई धैर्यपूर्वक साथ दिने अनुभवी सहयोगी।',
    credentialsEn: [
      'Nepal Citizenship ID Verified by MediVault',
      'Nepal Police OPCR Clearance Verified (2026)',
      'Non-Medical Hospital Navigation Orientation',
      'Zero Health Vault Access & Zero Cash Handling Policy',
    ],
    credentialsNe: [
      'मेडिभल्टद्वारा राष्ट्रिय नागरिकता प्रमाणित',
      'नेपाल प्रहरी OPCR चारित्रिक प्रमाणपत्र रुजु (२०२६)',
      'गैर-चिकित्सकीय अस्पताल मार्गदर्शन तालिम प्राप्त',
      'मेडिकल रिपोर्ट र नगदमा शून्य पहुँच नीति लागू',
    ],
  },
  {
    id: 'comp-sunita-brt-05',
    badgeCode: 'MV-COMP-024',
    nameEn: 'Sunita Rajbanshi',
    nameNe: 'सुनिता राजवंशी',
    phoneNumber: '+977 9812-304912',
    citizenshipNumber: '14-01-77-01924',
    opcrReference: 'OPCR-2026-91204',
    optionalCredentialRef: 'B.Sc. Nursing Student ID #NR-2026-41',
    gender: 'female',
    initials: 'SR',
    avatarBg: '#E6F2EB',
    avatarText: '#075D30',
    cityEn: 'Traffic Chowk, Biratnagar',
    cityNe: 'ट्राफिक चोक, विराटनगर',
    baseLat: 26.4565,
    baseLng: 87.2745,
    serviceRadiusKm: 3.0,
    isOnline: true,
    fixedFeeNpr: 450,
    verificationTagEn: 'B.Sc. Nursing Student · OPCR Cleared by MediVault',
    verificationTagNe: 'नर्सिङ विद्यार्थी · मेडिभल्ट प्रहरी रिपोर्ट प्रमाणित',
    hospitalAreas: ['biratnagar', 'koshi', 'nobel'],
    familiarHospitalsEn: ['Koshi Hospital', 'Nobel Medical College'],
    familiarHospitalsNe: ['कोशी अस्पताल', 'नोबेल मेडिकल कलेज'],
    languagesEn: ['Nepali', 'Maithili', 'English'],
    languagesNe: ['नेपाली', 'मैथिली', 'अंग्रेजी'],
    supportSkills: [
      'opd-registration',
      'lab-xray-escort',
      'elder-wait-support',
      'pharmacy-line',
    ],
    completedVisits: 28,
    verificationStatus: CompanionVerificationStatus.VERIFIED,
    nationalIdVerified: true,
    backgroundCheckedAt: new Date('2026-10-12T00:00:00Z'),
    availabilityEn: 'Online now · Biratnagar (3 km)',
    availabilityNe: 'अहिले अनलाइन · विराटनगर (३ किमी)',
    bioEn:
      'Based near Traffic Chowk, Biratnagar. Fluent in Nepali and Maithili, helping senior citizens navigate Koshi Hospital OPD tickets and lab counters calmly.',
    bioNe:
      'विराटनगर ट्राफिक चोक नजिकै। नेपाली र मैथिली भाषामा दक्ष, कोशी अस्पतालको ओपीडी टिकट र ल्याब काउन्टरमा ज्येष्ठ नागरिकलाई सहयोग गर्ने।',
    credentialsEn: [
      'Nepal Citizenship ID Verified by MediVault',
      'Nepal Police OPCR Clearance Verified (2026)',
      'Nursing Student ID Verified by MediVault (Non-Medical Role)',
      'Zero Health Vault Access & Zero Cash Handling Policy',
    ],
    credentialsNe: [
      'मेडिभल्टद्वारा राष्ट्रिय नागरिकता प्रमाणित',
      'नेपाल प्रहरी OPCR चारित्रिक प्रमाणपत्र रुजु (२०२६)',
      'नर्सिङ विद्यार्थी परिचयपत्र रुजु (गैर-चिकित्सकीय सहयोग मात्र)',
      'मेडिकल रिपोर्ट र नगदमा शून्य पहुँच नीति लागू',
    ],
  },
  {
    id: 'comp-prakash-brt-06',
    badgeCode: 'MV-COMP-019',
    nameEn: 'Prakash Dahal',
    nameNe: 'प्रकाश दाहाल',
    phoneNumber: '+977 9852-041982',
    citizenshipNumber: '14-01-73-08819',
    opcrReference: 'OPCR-2026-90511',
    optionalCredentialRef: 'Nepal Red Cross Morang #RC-MRG-119',
    gender: 'male',
    initials: 'PD',
    avatarBg: '#EDF1F4',
    avatarText: '#2A4352',
    cityEn: 'Kanchanbari, Biratnagar',
    cityNe: 'कञ्चनबारी, विराटनगर',
    baseLat: 26.484,
    baseLng: 87.271,
    serviceRadiusKm: 3.0,
    isOnline: true,
    fixedFeeNpr: 450,
    verificationTagEn: 'Red Cross Volunteer · OPCR Cleared by MediVault',
    verificationTagNe: 'रेडक्रस स्वयंसेवक · मेडिभल्ट प्रहरी रिपोर्ट प्रमाणित',
    hospitalAreas: ['biratnagar', 'nobel', 'koshi'],
    familiarHospitalsEn: ['Nobel Medical College', 'Koshi Hospital'],
    familiarHospitalsNe: ['नोबेल मेडिकल कलेज', 'कोशी अस्पताल'],
    languagesEn: ['Nepali', 'Maithili', 'English'],
    languagesNe: ['नेपाली', 'मैथिली', 'अंग्रेजी'],
    supportSkills: ['wheelchair-mobility', 'opd-registration', 'pharmacy-line'],
    completedVisits: 34,
    verificationStatus: CompanionVerificationStatus.VERIFIED,
    nationalIdVerified: true,
    backgroundCheckedAt: new Date('2026-10-05T00:00:00Z'),
    availabilityEn: 'Online now · Kanchanbari, Biratnagar (3 km)',
    availabilityNe: 'अहिले अनलाइन · कञ्चनबारी, विराटनगर (३ किमी)',
    bioEn:
      'Active Morang Red Cross volunteer familiar with Nobel Medical College and Koshi Hospital wheelchair ramps, billing desks, and diagnostic wings.',
    bioNe:
      'मोरङ रेडक्रस स्वयंसेवक, नोबेल मेडिकल कलेज र कोशी अस्पतालको ह्विलचेयर, बिलिङ र जाँच कक्षमा सुरक्षित सहयोग पुर्‍याउने।',
    credentialsEn: [
      'Nepal Citizenship ID Verified by MediVault',
      'Nepal Police OPCR Clearance Verified (2026)',
      'Nepal Red Cross Volunteer ID Verified by MediVault',
      'Zero Health Vault Access & Zero Cash Handling Policy',
    ],
    credentialsNe: [
      'मेडिभल्टद्वारा राष्ट्रिय नागरिकता प्रमाणित',
      'नेपाल प्रहरी OPCR चारित्रिक प्रमाणपत्र रुजु (२०२६)',
      'नेपाल रेडक्रस स्वयंसेवक परिचयपत्र प्रमाणित',
      'मेडिकल रिपोर्ट र नगदमा शून्य पहुँच नीति लागू',
    ],
  },
  {
    id: 'comp-bikash-02',
    badgeCode: 'MV-COMP-031',
    nameEn: 'Bikash Shrestha',
    nameNe: 'विकास श्रेष्ठ',
    gender: 'male',
    initials: 'BS',
    avatarBg: '#EDF1F4',
    avatarText: '#2A4352',
    cityEn: 'Lagankhel, Lalitpur',
    cityNe: 'लगनखेल, ललितपुर',
    baseLat: 27.7115,
    baseLng: 85.2896,
    serviceRadiusKm: 3.0,
    isOnline: true,
    fixedFeeNpr: 500,
    verificationTagEn: 'MediVault Citizenship & OPCR Police Cleared',
    verificationTagNe: 'मेडिभल्ट नागरिकता र प्रहरी रिपोर्ट प्रमाणित',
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
    availabilityEn: 'Online now · Lagankhel (3 km)',
    availabilityNe: 'अहिले अनलाइन · लगनखेल (३ किमी)',
    bioEn:
      'Fluent in Newari and Nepali, regularly helping senior citizens around Patan Hospital counters, wheelchair ramps, and pharmacy billing desks.',
    bioNe:
      'नेवारी र नेपाली भाषामा दक्ष, पाटन र वीर अस्पतालको दर्ता काउन्टर, ह्विलचेयर र फार्मेसी लाइनमा नियमित सहयोग पुर्‍याउने।',
    credentialsEn: [
      'Nepal Citizenship ID Verified by MediVault',
      'Nepal Police OPCR Clearance Verified (2026)',
      'Mobility & Wheelchair Safety Orientation',
      'Zero Health Vault Access & Zero Cash Handling Policy',
    ],
    credentialsNe: [
      'मेडिभल्टद्वारा राष्ट्रिय नागरिकता प्रमाणित',
      'नेपाल प्रहरी OPCR चारित्रिक प्रमाणपत्र रुजु (२०२६)',
      'ह्विलचेयर तथा सुरक्षित हिँडडुल तालिम प्राप्त',
      'मेडिकल रिपोर्ट र नगदमा शून्य पहुँच नीति लागू',
    ],
  },
  {
    id: 'comp-meena-03',
    badgeCode: 'MV-COMP-027',
    nameEn: 'Meena Jha',
    nameNe: 'मीना झा',
    gender: 'female',
    initials: 'MJ',
    avatarBg: '#F4EFE8',
    avatarText: '#6F4E24',
    cityEn: 'Thapathali, Kathmandu',
    cityNe: 'थापाथली, काठमाडौं',
    baseLat: 27.6946,
    baseLng: 85.3195,
    serviceRadiusKm: 3.0,
    isOnline: true,
    fixedFeeNpr: 500,
    verificationTagEn: 'MediVault Citizenship & OPCR Police Cleared',
    verificationTagNe: 'मेडिभल्ट नागरिकता र प्रहरी रिपोर्ट प्रमाणित',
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
    availabilityEn: 'Online now · Thapathali (3 km)',
    availabilityNe: 'अहिले अनलाइन · थापाथली (३ किमी)',
    bioEn:
      'Calm, patient accompaniment for mothers and elderly visitors navigating Norvic and Bir Hospital diagnostic blocks and medicine counters.',
    bioNe:
      'आमाबुबा तथा ज्येष्ठ नागरिकहरूलाई नर्भिक र वीर अस्पतालको परीक्षण कक्ष र फार्मेसी काउन्टरमा शान्त र सम्मानजनक सहयोग।',
    credentialsEn: [
      'Nepal Citizenship ID Verified by MediVault',
      'Nepal Police OPCR Clearance Verified (2026)',
      'Non-Medical Hospital Navigation Orientation',
      'Zero Health Vault Access & Zero Cash Handling Policy',
    ],
    credentialsNe: [
      'मेडिभल्टद्वारा राष्ट्रिय नागरिकता प्रमाणित',
      'नेपाल प्रहरी OPCR चारित्रिक प्रमाणपत्र रुजु (२०२६)',
      'गैर-चिकित्सकीय अस्पताल मार्गदर्शन तालिम प्राप्त',
      'मेडिकल रिपोर्ट र नगदमा शून्य पहुँच नीति लागू',
    ],
  },
  {
    id: 'comp-ramesh-04',
    badgeCode: 'MV-COMP-018',
    nameEn: 'Ramesh Adhikari',
    nameNe: 'रमेश अधिकारी',
    gender: 'male',
    initials: 'RA',
    avatarBg: '#EBF0EC',
    avatarText: '#1F4B38',
    cityEn: 'Pokhara-8, Kaski',
    cityNe: 'पोखरा-८, कास्की',
    baseLat: 28.2128,
    baseLng: 83.9983,
    serviceRadiusKm: 3.0,
    isOnline: true,
    fixedFeeNpr: 450,
    verificationTagEn: 'MediVault Citizenship & OPCR Police Cleared',
    verificationTagNe: 'मेडिभल्ट नागरिकता र प्रहरी रिपोर्ट प्रमाणित',
    hospitalAreas: ['pokhara'],
    familiarHospitalsEn: ['Western Regional Hospital', 'Manipal Teaching Hospital'],
    familiarHospitalsNe: ['पश्चिमाञ्चल क्षेत्रीय अस्पताल', 'मणिपाल शिक्षण अस्पताल'],
    languagesEn: ['Nepali', 'English'],
    languagesNe: ['नेपाली', 'अंग्रेजी'],
    supportSkills: [
      'opd-registration',
      'lab-xray-escort',
      'wheelchair-mobility',
      'elder-wait-support',
    ],
    completedVisits: 19,
    verificationStatus: CompanionVerificationStatus.VERIFIED,
    nationalIdVerified: true,
    backgroundCheckedAt: new Date('2026-10-08T00:00:00Z'),
    availabilityEn: 'Online now · Pokhara (3 km)',
    availabilityNe: 'अहिले अनलाइन · पोखरा (३ किमी)',
    bioEn:
      'Local Pokhara resident familiar with Western Regional Hospital and Manipal blocks, supporting elderly patients from gate arrival through safe exit.',
    bioNe:
      'पोखराका स्थानीय निवासी, पश्चिमाञ्चल र मणिपाल अस्पतालमा ज्येष्ठ नागरिकहरूलाई गेटदेखि सुरक्षित फिर्तीसम्म साथ दिने।',
    credentialsEn: [
      'Nepal Citizenship ID Verified by MediVault',
      'Nepal Police OPCR Clearance Verified (2026)',
      'Non-Medical Hospital Navigation Orientation',
      'Zero Health Vault Access & Zero Cash Handling Policy',
    ],
    credentialsNe: [
      'मेडिभल्टद्वारा राष्ट्रिय नागरिकता प्रमाणित',
      'नेपाल प्रहरी OPCR चारित्रिक प्रमाणपत्र रुजु (२०२६)',
      'गैर-चिकित्सकीय अस्पताल मार्गदर्शन तालिम प्राप्त',
      'मेडिकल रिपोर्ट र नगदमा शून्य पहुँच नीति लागू',
    ],
  },
];

export interface CreateCompanionVisitInput {
  dispatchMode?: 'DIRECT' | 'NEARBY_RADIUS';
  companionId?: string;
  cityEn?: string;
  cityNe?: string;
  pickupLat?: number;
  pickupLng?: number;
  searchRadiusKm?: number;
  hospitalEn: string;
  hospitalNe: string;
  visitDate: string;
  timeSlotEn: string;
  timeSlotNe: string;
  meetingPoint: string;
  supportNeeds: string[];
  shareStatusWithFamily: boolean;
  acknowledgedNonMedicalBoundary: true;
}

export interface ReportIncidentInput {
  category: CompanionIncidentCategory;
  description: string;
  isSosTrigger?: boolean;
  blockCompanion?: boolean;
}

function mapStageToClient(stage: CompanionVisitStage): 'scheduled' | 'met-at-gate' | 'at-opd' | 'completed' {
  switch (stage) {
    case CompanionVisitStage.MET_AT_GATE:
      return 'met-at-gate';
    case CompanionVisitStage.AT_OPD_LAB:
      return 'at-opd';
    case CompanionVisitStage.RETURNED_SAFELY:
      return 'completed';
    default:
      return 'scheduled';
  }
}

function mapStatusToClient(
  status: CompanionVisitStatus
): 'open' | 'upcoming' | 'completed' | 'cancelled' {
  switch (status) {
    case CompanionVisitStatus.OPEN:
      return 'open';
    case CompanionVisitStatus.COMPLETED:
      return 'completed';
    case CompanionVisitStatus.CANCELLED:
      return 'cancelled';
    default:
      return 'upcoming';
  }
}

function classifyIncidentSeverity(
  category: CompanionIncidentCategory,
  isSosTrigger?: boolean
): CompanionIncidentSeverity {
  if (isSosTrigger || CRITICAL_CATEGORIES.has(category)) {
    return CompanionIncidentSeverity.CRITICAL;
  }
  if (HIGH_CATEGORIES.has(category)) {
    return CompanionIncidentSeverity.HIGH;
  }
  return CompanionIncidentSeverity.MEDIUM;
}

export class CompanionsService {
  private readonly db: PrismaClient;

  constructor(dbClient: PrismaClient = prisma) {
    this.db = dbClient;
  }

  /**
   * Idempotently ensures baseline MediVault-verified Nepal companions (including Biratnagar, Kathmandu, Lalitpur, Pokhara).
   */
  async ensureSeededCompanions(): Promise<void> {
    const count = await this.db.companionProfile.count();
    if (count > 0) return;

    for (const comp of DEFAULT_NEPAL_COMPANIONS) {
      await this.db.companionProfile.upsert({
        where: { id: comp.id },
        update: {},
        create: comp,
      });
    }
  }

  async listVerifiedCompanions(filters?: {
    hospitalArea?: string;
    language?: string;
    gender?: string;
    city?: string;
    lat?: number;
    lng?: number;
    radiusKm?: number;
    patientId?: string;
  }) {
    await this.ensureSeededCompanions();

    const blockedIds = filters?.patientId
      ? new Set(
          (
            await this.db.patientBlockedCompanion.findMany({
              where: { patientId: filters.patientId },
              select: { companionId: true },
            })
          ).map((b) => b.companionId)
        )
      : new Set<string>();

    const rows = await this.db.companionProfile.findMany({
      where: {
        verificationStatus: CompanionVerificationStatus.VERIFIED,
      },
      orderBy: [{ isOnline: 'desc' }, { completedVisits: 'desc' }],
    });

    const filtered = rows
      .filter((c) => !blockedIds.has(c.id))
      .map((c) => {
        const hasCoords =
          typeof filters?.lat === 'number' &&
          typeof filters?.lng === 'number' &&
          typeof c.baseLat === 'number' &&
          typeof c.baseLng === 'number';

        const distanceKm = hasCoords
          ? haversineDistanceKm(filters!.lat!, filters!.lng!, c.baseLat!, c.baseLng!)
          : null;
        const etaMinutes =
          distanceKm !== null ? estimateNepalTravelMinutes(distanceKm) : null;

        return {
          id: c.id,
          badgeCode: c.badgeCode,
          nameEn: c.nameEn,
          nameNe: c.nameNe,
          gender: c.gender,
          initials: c.initials,
          avatarBg: c.avatarBg,
          avatarText: c.avatarText,
          cityEn: c.cityEn,
          cityNe: c.cityNe,
          baseLat: c.baseLat,
          baseLng: c.baseLng,
          serviceRadiusKm: c.serviceRadiusKm,
          isOnline: c.isOnline,
          fixedFeeNpr: c.fixedFeeNpr,
          verificationTagEn: c.verificationTagEn,
          verificationTagNe: c.verificationTagNe,
          hospitalAreas: c.hospitalAreas,
          familiarHospitalsEn: c.familiarHospitalsEn,
          familiarHospitalsNe: c.familiarHospitalsNe,
          languagesEn: c.languagesEn,
          languagesNe: c.languagesNe,
          supportSkills: c.supportSkills,
          completedVisits: c.completedVisits,
          verifiedId: c.nationalIdVerified,
          availabilityEn: c.availabilityEn,
          availabilityNe: c.availabilityNe,
          bioEn: c.bioEn,
          bioNe: c.bioNe,
          credentialsEn: c.credentialsEn,
          credentialsNe: c.credentialsNe,
          distanceKm,
          etaMinutes,
        };
      })
      .filter((c) => {
        if (filters?.hospitalArea && filters.hospitalArea !== 'all') {
          if (!c.hospitalAreas.includes(filters.hospitalArea)) return false;
        }
        if (filters?.language && filters.language !== 'all') {
          if (!c.languagesEn.includes(filters.language)) return false;
        }
        if (filters?.gender && filters.gender !== 'all') {
          if (c.gender !== filters.gender) return false;
        }
        if (filters?.city && filters.city !== 'all') {
          if (!c.cityEn.toLowerCase().includes(filters.city.toLowerCase())) return false;
        }
        if (typeof filters?.radiusKm === 'number' && c.distanceKm !== null) {
          if (c.distanceKm > filters.radiusKm) return false;
        }
        return true;
      });

    if (typeof filters?.lat === 'number' && typeof filters?.lng === 'number') {
      filtered.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
    }

    return filtered;
  }

  private mapVisitDto(v: {
    id: string;
    companionId: string | null;
    cityEn: string;
    cityNe: string;
    pickupLat: number | null;
    pickupLng: number | null;
    searchRadiusKm: number;
    hospitalEn: string;
    hospitalNe: string;
    visitDate: string;
    timeSlotEn: string;
    timeSlotNe: string;
    meetingPoint: string;
    supportNeeds: string[];
    gateCode: string;
    stage: CompanionVisitStage;
    shareStatusWithFamily: boolean;
    status: CompanionVisitStatus;
    acceptedAt: Date | null;
    verifiedAt: Date | null;
    completedAt: Date | null;
    patientSafeConfirmedAt: Date | null;
    companion: {
      nameEn: string;
      nameNe: string;
      initials: string;
      badgeCode: string;
      fixedFeeNpr: number;
      phoneNumber?: string;
    } | null;
  }) {
    const canShareCompanionPhone =
      v.status === CompanionVisitStatus.UPCOMING && Boolean(v.companion?.phoneNumber);
    return {
      id: v.id,
      companionId: v.companionId,
      companionNameEn: v.companion?.nameEn ?? 'Matching nearby verified companion...',
      companionNameNe: v.companion?.nameNe ?? 'नजिकको प्रमाणित सहयोगी खोजिँदैछ...',
      companionInitials: v.companion?.initials ?? '3K',
      companionBadgeCode: v.companion?.badgeCode ?? null,
      companionPhone: canShareCompanionPhone ? v.companion?.phoneNumber || null : null,
      fixedFeeNpr: v.companion?.fixedFeeNpr ?? 450,
      cityEn: v.cityEn,
      cityNe: v.cityNe,
      pickupLat: v.pickupLat,
      pickupLng: v.pickupLng,
      searchRadiusKm: v.searchRadiusKm,
      hospitalEn: v.hospitalEn,
      hospitalNe: v.hospitalNe,
      visitDate: v.visitDate,
      timeSlotEn: v.timeSlotEn,
      timeSlotNe: v.timeSlotNe,
      meetingPoint: v.meetingPoint,
      supportNeeds: v.supportNeeds,
      gateCode: v.gateCode,
      stage: mapStageToClient(v.stage),
      shareStatusWithFamily: v.shareStatusWithFamily,
      status: mapStatusToClient(v.status),
      acceptedAt: v.acceptedAt ? v.acceptedAt.toISOString() : null,
      verifiedAt: v.verifiedAt ? v.verifiedAt.toISOString() : null,
      completedAt: v.completedAt ? v.completedAt.toISOString() : null,
      patientSafeConfirmedAt: v.patientSafeConfirmedAt
        ? v.patientSafeConfirmedAt.toISOString()
        : null,
    };
  }

  async listPatientVisits(patientId: string) {
    const visits = await this.db.companionVisitRequest.findMany({
      where: { patientId },
      include: { companion: true },
      orderBy: { createdAt: 'desc' },
    });

    return visits.map((v) => this.mapVisitDto(v));
  }

  async createVisitRequest(patientId: string, input: CreateCompanionVisitInput) {
    if (!input.acknowledgedNonMedicalBoundary) {
      throw new AppError(
        'Explicit acknowledgement of the non-medical support boundary is required before booking.',
        400
      );
    }

    await this.ensureSeededCompanions();

    const isNearbyBroadcast =
      input.dispatchMode === 'NEARBY_RADIUS' || !input.companionId;

    if (!isNearbyBroadcast && input.companionId) {
      const companion = await this.db.companionProfile.findUnique({
        where: { id: input.companionId },
      });
      if (!companion || companion.verificationStatus !== CompanionVerificationStatus.VERIFIED) {
        throw new AppError('Selected companion is not available or verified.', 404);
      }
    }

    // Cryptographically random 4-digit Gate Handshake Code (1000–9999)
    const gateCode = String(crypto.randomInt(1000, 10000));

    const created = await this.db.companionVisitRequest.create({
      data: {
        patientId,
        companionId: isNearbyBroadcast ? null : input.companionId!,
        cityEn: input.cityEn?.trim() || 'Kathmandu',
        cityNe: input.cityNe?.trim() || input.cityEn?.trim() || 'काठमाडौं',
        pickupLat: input.pickupLat ?? null,
        pickupLng: input.pickupLng ?? null,
        searchRadiusKm: input.searchRadiusKm ?? 3.0,
        hospitalEn: input.hospitalEn.trim(),
        hospitalNe: input.hospitalNe.trim(),
        visitDate: input.visitDate.trim(),
        timeSlotEn: input.timeSlotEn.trim(),
        timeSlotNe: input.timeSlotNe.trim(),
        meetingPoint: input.meetingPoint.trim(),
        supportNeeds: input.supportNeeds,
        gateCode,
        stage: CompanionVisitStage.SCHEDULED,
        shareStatusWithFamily: input.shareStatusWithFamily,
        status: isNearbyBroadcast
          ? CompanionVisitStatus.OPEN
          : CompanionVisitStatus.UPCOMING,
        nonMedicalConsentAt: new Date(),
      },
      include: { companion: true },
    });

    return this.mapVisitDto(created);
  }

  async updatePatientVisit(
    patientId: string,
    visitId: string,
    updates: {
      shareStatusWithFamily?: boolean;
      action?: 'cancel' | 'confirm-safe';
    }
  ) {
    const existing = await this.db.companionVisitRequest.findUnique({
      where: { id: visitId },
    });

    if (!existing || existing.patientId !== patientId) {
      throw new AppError('Companion visit request not found.', 404);
    }

    const updated = await this.db.companionVisitRequest.update({
      where: { id: existing.id },
      data: {
        ...(updates.shareStatusWithFamily !== undefined
          ? { shareStatusWithFamily: updates.shareStatusWithFamily }
          : {}),
        ...(updates.action === 'cancel'
          ? {
              status: CompanionVisitStatus.CANCELLED,
              cancelledAt: new Date(),
            }
          : {}),
        ...(updates.action === 'confirm-safe'
          ? {
              patientSafeConfirmedAt: new Date(),
            }
          : {}),
      },
      include: { companion: true },
    });

    return this.mapVisitDto(updated);
  }

  /**
   * File a structured safety incident or trigger live SOS for an active/completed visit.
   * CRITICAL incidents (theft, went out of contact, threat, abandonment, fraud) or SOS triggers
   * immediately auto-suspend the companion account (SUSPENDED + isOnline: false) and generate
   * a Police Evidence Summary for Nepal Police (100).
   */
  async reportSafetyIncident(
    patientId: string,
    visitId: string,
    input: ReportIncidentInput
  ) {
    const visit = await this.db.companionVisitRequest.findFirst({
      where: { id: visitId, patientId },
      include: { companion: true },
    });

    if (!visit) {
      throw new AppError('Companion visit request not found.', 404);
    }

    const severity = classifyIncidentSeverity(input.category, input.isSosTrigger);
    const shouldCancelActiveVisit =
      (Boolean(input.isSosTrigger) || severity === CompanionIncidentSeverity.CRITICAL) &&
      (visit.status === CompanionVisitStatus.UPCOMING ||
        visit.status === CompanionVisitStatus.OPEN);

    const result = await this.db.$transaction(async (tx) => {
      let autoSuspendedCompanion = false;

      if (visit.companionId && visit.companion) {
        const nextFlagCount = visit.companion.safetyFlagCount + 1;
        const shouldAutoSuspend =
          severity === CompanionIncidentSeverity.CRITICAL ||
          (severity === CompanionIncidentSeverity.HIGH && nextFlagCount >= 2);

        if (shouldAutoSuspend) {
          autoSuspendedCompanion = true;
          await tx.companionProfile.update({
            where: { id: visit.companionId },
            data: {
              verificationStatus: CompanionVerificationStatus.SUSPENDED,
              isOnline: false,
              safetyFlagCount: nextFlagCount,
              suspensionReason: `Auto-suspended due to ${input.category} safety report (Visit ${visit.id}).`,
            },
          });
        } else {
          await tx.companionProfile.update({
            where: { id: visit.companionId },
            data: { safetyFlagCount: nextFlagCount },
          });
        }

        if (input.blockCompanion || severity === CompanionIncidentSeverity.CRITICAL) {
          await tx.patientBlockedCompanion.upsert({
            where: {
              patientId_companionId: {
                patientId,
                companionId: visit.companionId,
              },
            },
            update: {},
            create: {
              patientId,
              companionId: visit.companionId,
            },
          });
        }
      }

      if (shouldCancelActiveVisit) {
        await tx.companionVisitRequest.update({
          where: { id: visit.id },
          data: {
            status: CompanionVisitStatus.CANCELLED,
            cancelledAt: new Date(),
          },
        });
      }

      const incident = await tx.companionSafetyIncident.create({
        data: {
          visitId: visit.id,
          patientId,
          companionId: visit.companionId,
          category: input.category,
          severity,
          description: input.description.trim(),
          isSosTrigger: Boolean(input.isSosTrigger),
          autoSuspendedCompanion,
        },
      });

      return { incident, autoSuspendedCompanion };
    });

    return {
      incidentId: result.incident.id,
      visitId: visit.id,
      category: result.incident.category,
      severity: result.incident.severity,
      autoSuspendedCompanion: result.autoSuspendedCompanion,
      visitCancelled: shouldCancelActiveVisit,
      createdAt: result.incident.createdAt.toISOString(),
      policeEvidenceSummary: {
        referenceId: `MV-INC-${result.incident.id.slice(0, 8).toUpperCase()}`,
        companionName: visit.companion?.nameEn ?? 'Unassigned',
        companionBadgeCode: visit.companion?.badgeCode ?? null,
        hospitalEn: visit.hospitalEn,
        meetingPoint: visit.meetingPoint,
        visitDate: visit.visitDate,
        gateVerifiedAt: visit.verifiedAt ? visit.verifiedAt.toISOString() : null,
        nepalEmergencyContacts: {
          police: '100',
          ambulance: '102',
          womenSeniorHelpline: '1145',
        },
      },
    };
  }
}

export const companionsService = new CompanionsService();
