// frontend/src/data/demoCompanions.ts
// MediVault AI — Nepal Hospital Companions (Non-Medical Patient Support Assistants) Fixtures
// Strictly non-medical logistical support: ticket counters, queues, mobility, and safe escort.

import {
  HospitalAreaId,
  HospitalCompanion,
  CompanionVisit,
  SupportNeedId,
} from '../types/companions';

export const HOSPITAL_AREAS: Array<{
  id: HospitalAreaId;
  labelEn: string;
  labelNe: string;
  fullNameEn: string;
  fullNameNe: string;
}> = [
  {
    id: 'all',
    labelEn: 'All Hospitals',
    labelNe: 'सबै अस्पताल',
    fullNameEn: 'All Partner Hospitals',
    fullNameNe: 'सबै अस्पतालहरू',
  },
  {
    id: 'biratnagar',
    labelEn: 'Biratnagar',
    labelNe: 'विराटनगर',
    fullNameEn: 'Koshi Hospital & Nobel Medical College, Biratnagar',
    fullNameNe: 'कोशी अस्पताल र नोबेल मेडिकल कलेज, विराटनगर',
  },
  {
    id: 'tuth',
    labelEn: 'TUTH Maharajgunj',
    labelNe: 'शिक्षण अस्पताल (TUTH)',
    fullNameEn: 'TUTH Teaching Hospital, Maharajgunj',
    fullNameNe: 'त्रि.वि. शिक्षण अस्पताल, महाराजगञ्ज',
  },
  {
    id: 'patan',
    labelEn: 'Patan Hospital',
    labelNe: 'पाटन अस्पताल',
    fullNameEn: 'Patan Hospital, Lagankhel',
    fullNameNe: 'पाटन अस्पताल, लगनखेल',
  },
  {
    id: 'bir',
    labelEn: 'Bir Hospital',
    labelNe: 'वीर अस्पताल',
    fullNameEn: 'Bir Hospital, Ratnapark',
    fullNameNe: 'वीर अस्पताल, रत्नपार्क',
  },
  {
    id: 'norvic-grande',
    labelEn: 'Norvic / Grande',
    labelNe: 'नर्भिक / ग्राण्डी',
    fullNameEn: 'Norvic & Grande International Hospital',
    fullNameNe: 'नर्भिक तथा ग्राण्डी अस्पताल',
  },
  {
    id: 'pokhara',
    labelEn: 'Pokhara',
    labelNe: 'पोखरा',
    fullNameEn: 'Manipal & Western Regional Hospital, Pokhara',
    fullNameNe: 'मणिपाल तथा पश्चिमाञ्चल अस्पताल, पोखरा',
  },
];

export const SUPPORT_NEED_LABELS: Record<SupportNeedId, { en: string; ne: string }> = {
  'opd-registration': {
    en: 'OPD ticket & registration',
    ne: 'ओपीडी टिकट र दर्ता सहयोग',
  },
  'lab-xray-escort': {
    en: 'Lab & X-ray desk escort',
    ne: 'प्रयोगशाला र एक्सरे कक्ष साथ',
  },
  'wheelchair-mobility': {
    en: 'Wheelchair & walking support',
    ne: 'ह्विलचेयर र हिँडडुल सहयोग',
  },
  'pharmacy-line': {
    en: 'Pharmacy queue & pickup',
    ne: 'फार्मेसी लाइन र औषधि लिने सहयोग',
  },
  'elder-wait-support': {
    en: 'Elder waiting-room company',
    ne: 'ज्येष्ठ नागरिक प्रतीक्षा साथ',
  },
};

export const COMPANION_LANGUAGE_FILTERS = [
  { id: 'all', labelEn: 'All languages', labelNe: 'सबै भाषा' },
  { id: 'Nepali', labelEn: 'Nepali', labelNe: 'नेपाली' },
  { id: 'English', labelEn: 'English', labelNe: 'अंग्रेजी' },
  { id: 'Newari', labelEn: 'Newari', labelNe: 'नेवारी' },
  { id: 'Maithili', labelEn: 'Maithili', labelNe: 'मैथिली' },
  { id: 'Gurung', labelEn: 'Gurung', labelNe: 'गुरुङ' },
] as const;

export const DEMO_COMPANIONS: HospitalCompanion[] = [
  {
    id: 'comp-sita-01',
    badgeCode: 'MV-COMP-042',
    nameEn: 'Sita Gurung',
    nameNe: 'सीता गुरुङ',
    gender: 'female',
    initials: 'SG',
    avatarBg: '#E6F2EB',
    avatarText: '#075D30',
    cityEn: 'Maharajgunj, Kathmandu',
    cityNe: 'महाराजगञ्ज, काठमाडौं',
    baseLat: 27.7379,
    baseLng: 85.3319,
    serviceRadiusKm: 3,
    isOnline: true,
    fixedFeeNpr: 500,
    verificationTagEn: 'MediVault Citizenship & OPCR Police Cleared',
    verificationTagNe: 'मेडिभल्ट नागरिकता र प्रहरी रिपोर्ट प्रमाणित',
    hospitalAreas: ['tuth', 'norvic-grande'],
    familiarHospitalsEn: ['TUTH Teaching Hospital', 'Grande International Hospital'],
    familiarHospitalsNe: ['त्रि.वि. शिक्षण अस्पताल', 'ग्राण्डी अन्तर्राष्ट्रिय अस्पताल'],
    languagesEn: ['Nepali', 'English', 'Gurung'],
    languagesNe: ['नेपाली', 'अंग्रेजी', 'गुरुङ'],
    supportSkills: ['opd-registration', 'lab-xray-escort', 'wheelchair-mobility', 'elder-wait-support'],
    completedVisits: 42,
    verifiedYear: 2026,
    availabilityEn: 'Online now · 3 km',
    availabilityNe: 'अहिले अनलाइन · ३ किमी',
    bioEn:
      'Experienced supporting elderly parents through TUTH morning OPD queues, pathology sample counters, and radiology blocks with patience and calm care.',
    bioNe:
      'शिक्षण अस्पतालको बिहानको ओपीडी लाइन, रगत जाँच काउन्टर र एक्सरे विभागमा ज्येष्ठ नागरिकहरूलाई धैर्यपूर्वक साथ दिने अनुभवी सहयोगी।',
    credentialsEn: [
      'National Citizenship ID Verified by MediVault',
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
    gender: 'female',
    initials: 'SR',
    avatarBg: '#E6F2EB',
    avatarText: '#075D30',
    cityEn: 'Traffic Chowk, Biratnagar',
    cityNe: 'ट्राफिक चोक, विराटनगर',
    baseLat: 26.4565,
    baseLng: 87.2745,
    serviceRadiusKm: 3,
    isOnline: true,
    fixedFeeNpr: 450,
    verificationTagEn: 'Nursing Student ID & OPCR Cleared by MediVault',
    verificationTagNe: 'नर्सिङ विद्यार्थी र प्रहरी रिपोर्ट प्रमाणित',
    hospitalAreas: ['biratnagar'],
    familiarHospitalsEn: ['Koshi Hospital', 'Nobel Medical College'],
    familiarHospitalsNe: ['कोशी अस्पताल', 'नोबेल मेडिकल कलेज'],
    languagesEn: ['Nepali', 'Maithili', 'English'],
    languagesNe: ['नेपाली', 'मैथिली', 'अंग्रेजी'],
    supportSkills: ['opd-registration', 'lab-xray-escort', 'elder-wait-support', 'pharmacy-line'],
    completedVisits: 28,
    verifiedYear: 2026,
    availabilityEn: 'Online now · Biratnagar (3 km)',
    availabilityNe: 'अहिले अनलाइन · विराटनगर (३ किमी)',
    bioEn:
      'Based near Traffic Chowk, Biratnagar. Fluent in Nepali and Maithili, helping senior citizens navigate Koshi Hospital OPD tickets and lab counters calmly.',
    bioNe:
      'विराटनगर ट्राफिक चोक नजिकै। नेपाली र मैथिली भाषामा दक्ष, कोशी अस्पतालको ओपीडी टिकट र ल्याब काउन्टरमा ज्येष्ठ नागरिकलाई सहयोग गर्ने।',
    credentialsEn: [
      'National Citizenship ID Verified by MediVault',
      'Nepal Police OPCR Clearance Verified (2026)',
      'Nursing Student ID Verified by MediVault (Non-Medical Role)',
      'Zero Health Vault Access & Zero Cash Handling Policy',
    ],
    credentialsNe: [
      'मेडिभल्टद्वारा राष्ट्रिय नागरिकता प्रमाणित',
      'नेपाल प्रहरी OPCR चारित्रिक प्रमाणपत्र रुजु (२०२६)',
      'नर्सिङ विद्यार्थी परिचयपत्र रुजु (गैर-चिकित्सकीय मात्र)',
      'मेडिकल रिपोर्ट र नगदमा शून्य पहुँच नीति लागू',
    ],
  },
  {
    id: 'comp-prakash-brt-06',
    badgeCode: 'MV-COMP-019',
    nameEn: 'Prakash Dahal',
    nameNe: 'प्रकाश दाहाल',
    gender: 'male',
    initials: 'PD',
    avatarBg: '#EDF1F4',
    avatarText: '#2A4352',
    cityEn: 'Kanchanbari, Biratnagar',
    cityNe: 'कञ्चनबारी, विराटनगर',
    baseLat: 26.484,
    baseLng: 87.271,
    serviceRadiusKm: 3,
    isOnline: true,
    fixedFeeNpr: 450,
    verificationTagEn: 'Red Cross Volunteer & OPCR Cleared by MediVault',
    verificationTagNe: 'रेडक्रस स्वयंसेवक र प्रहरी रिपोर्ट प्रमाणित',
    hospitalAreas: ['biratnagar'],
    familiarHospitalsEn: ['Nobel Medical College', 'Koshi Hospital'],
    familiarHospitalsNe: ['नोबेल मेडिकल कलेज', 'कोशी अस्पताल'],
    languagesEn: ['Nepali', 'Maithili', 'English'],
    languagesNe: ['नेपाली', 'मैथिली', 'अंग्रेजी'],
    supportSkills: ['wheelchair-mobility', 'opd-registration', 'pharmacy-line'],
    completedVisits: 34,
    verifiedYear: 2026,
    availabilityEn: 'Online now · Kanchanbari (3 km)',
    availabilityNe: 'अहिले अनलाइन · कञ्चनबारी (३ किमी)',
    bioEn:
      'Morang Red Cross volunteer familiar with Nobel Medical College and Koshi Hospital wheelchair ramps, billing desks, and diagnostic blocks.',
    bioNe:
      'मोरङ रेडक्रस स्वयंसेवक, नोबेल मेडिकल कलेज र कोशी अस्पतालको ह्विलचेयर, बिलिङ र जाँच कक्षमा सुरक्षित सहयोग पुर्‍याउने।',
    credentialsEn: [
      'National Citizenship ID Verified by MediVault',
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
    serviceRadiusKm: 3,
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
    verifiedYear: 2026,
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
    serviceRadiusKm: 3,
    isOnline: true,
    fixedFeeNpr: 500,
    verificationTagEn: 'MediVault Citizenship & OPCR Police Cleared',
    verificationTagNe: 'मेडिभल्ट नागरिकता र प्रहरी रिपोर्ट प्रमाणित',
    hospitalAreas: ['bir', 'norvic-grande', 'patan'],
    familiarHospitalsEn: ['Norvic International', 'Bir Hospital', 'Patan Hospital'],
    familiarHospitalsNe: ['नर्भिक अस्पताल', 'वीर अस्पताल', 'पाटन अस्पताल'],
    languagesEn: ['Nepali', 'Maithili', 'English'],
    languagesNe: ['नेपाली', 'मैथिली', 'अंग्रेजी'],
    supportSkills: ['opd-registration', 'lab-xray-escort', 'elder-wait-support', 'pharmacy-line'],
    completedVisits: 27,
    verifiedYear: 2026,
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
    badgeCode: 'MV-COMP-018',
    nameEn: 'Rajan Adhikari',
    nameNe: 'राजन अधिकारी',
    gender: 'male',
    initials: 'RA',
    avatarBg: '#ECEEE9',
    avatarText: '#394D41',
    cityEn: 'Lakeside, Pokhara',
    cityNe: 'लेकसाइड, पोखरा',
    baseLat: 28.2128,
    baseLng: 83.9983,
    serviceRadiusKm: 3,
    isOnline: true,
    fixedFeeNpr: 450,
    verificationTagEn: 'MediVault Citizenship & OPCR Police Cleared',
    verificationTagNe: 'मेडिभल्ट नागरिकता र प्रहरी रिपोर्ट प्रमाणित',
    hospitalAreas: ['pokhara'],
    familiarHospitalsEn: ['Manipal Teaching Hospital', 'Western Regional Hospital'],
    familiarHospitalsNe: ['मणिपाल शिक्षण अस्पताल', 'पश्चिमाञ्चल क्षेत्रीय अस्पताल'],
    languagesEn: ['Nepali', 'English'],
    languagesNe: ['नेपाली', 'अंग्रेजी'],
    supportSkills: ['opd-registration', 'lab-xray-escort', 'wheelchair-mobility'],
    completedVisits: 19,
    verifiedYear: 2026,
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

const formatTomorrowVisitDates = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const en = `Tomorrow, ${tomorrow.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  const ne = `भोलि, ${tomorrow.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  return { en, ne };
};

const TOMORROW_DATES = formatTomorrowVisitDates();

export const INITIAL_COMPANION_VISITS: CompanionVisit[] = [
  {
    id: 'visit-demo-01',
    companionId: 'comp-sita-01',
    companionNameEn: 'Sita Gurung',
    companionNameNe: 'सीता गुरुङ',
    companionInitials: 'SG',
    companionBadgeCode: 'MV-COMP-042',
    companionPhone: '+977 9841-224108',
    fixedFeeNpr: 500,
    hospitalEn: 'TUTH Teaching Hospital, Maharajgunj',
    hospitalNe: 'त्रि.वि. शिक्षण अस्पताल, महाराजगञ्ज',
    dateDisplayEn: TOMORROW_DATES.en,
    dateDisplayNe: TOMORROW_DATES.ne,
    timeSlotEn: 'Morning · 8:00 AM – 11:30 AM',
    timeSlotNe: 'बिहान · ८:०० – ११:३० बजे',
    meetingPoint: 'Main OPD Gate (near registration desk)',
    supportNeeds: ['opd-registration', 'lab-xray-escort', 'elder-wait-support'],
    gateCode: '4829',
    stage: 'scheduled',
    shareStatusWithFamily: true,
    status: 'upcoming',
  },
];

export const NON_MEDICAL_SCOPE = {
  canHelpEn: [
    'OPD ticket counter & registration queues',
    'Escorting to lab, X-ray, and pharmacy desks',
    'Wheelchair assistance & patient waiting company',
    'Live arrival check-in updates for family',
  ],
  canHelpNe: [
    'ओपीडी टिकट काउन्टर र दर्ता लाइन सहयोग',
    'प्रयोगशाला, एक्सरे र फार्मेसी कक्षसम्म साथ',
    'ह्विलचेयर सहयोग र प्रतीक्षा कक्षमा साथ',
    'परिवारलाई अस्पताल पुगेको सुरक्षित जानकारी',
  ],
  doesNotProvideEn: [
    'Medical advice, diagnoses, or clinical opinions',
    'Medication dosing or injection administration',
    'Emergency ambulance or trauma dispatch',
    'Viewing your private Health Vault documents',
  ],
  doesNotProvideNe: [
    'कुनै पनि चिकित्सा सल्लाह वा रोग निदान',
    'औषधिको मात्रा तोक्ने वा सुई लगाउने काम',
    'आकस्मिक एम्बुलेन्स वा आपतकालीन उपचार',
    'तपाईंको निजी हेल्थ भल्ट कागजात हेर्ने अधिकार',
  ],
};
