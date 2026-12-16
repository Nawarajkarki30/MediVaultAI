// frontend/src/data/demoExplanation.ts
// MediVault AI — Screen 02: Approved Synthetic Educational Fixtures
//
// MEDICAL SAFETY & RESEARCH DISCLAIMER:
// All medical explanations, reference ranges, and numerical values contained herein are
// synthetic educational references derived from public MedlinePlus / NIH medical guidelines.
// This interface is an informational personal health literacy tool and DOES NOT provide
// clinical diagnoses, treatment plans, or prescription evaluations.

import { OrganMetadata, OrganSystemId, ReportExplanationData } from '../types/explanation';

export const ORGAN_METADATA_MAP: Record<OrganSystemId, OrganMetadata> = {
  liver: {
    id: 'liver',
    nameEn: 'Liver',
    nameNe: 'कलेजो (Liver)',
    subtitleEn: 'Right Upper Abdomen • Metabolic & Detoxification Center',
    subtitleNe: 'दायाँ माथिल्लो पेट • मेटाबोलिक तथा फिल्टर केन्द्र',
    descriptionEn:
      'The liver is your body’s largest internal organ. It filters toxins from blood, processes digested nutrients, and produces bile to break down fats.',
    descriptionNe:
      'कलेजो मानव शरीरको सबैभन्दा ठूलो आन्तरिक अङ्ग हो। यसले रगतबाट विकारहरू हटाउने, पोषक तत्वहरू प्रशोधन गर्ने र बोसो पचाउन पित्त (bile) उत्पादन गर्ने काम गर्दछ।',
    biologicalRoleEn:
      'Synthesizes essential proteins like albumin, stores glycogen for energy, and regulates blood clotting factors.',
    biologicalRoleNe:
      'एल्ब्युमिन जस्ता अत्यावश्यक प्रोटिन संश्लेषण गर्ने, ग्लुकोज भण्डारण गर्ने र रगत जम्ने प्रक्रियालाई नियन्त्रण गर्ने काम गर्छ।',
    relatedTestsEn: [
      'ALT (SGPT)',
      'AST (SGOT)',
      'Total Bilirubin',
      'Alkaline Phosphatase (ALP)',
      'Albumin',
      'Total Protein',
    ],
    relatedTestsNe: [
      'ALT (SGPT)',
      'AST (SGOT)',
      'कुल बिलिरुबिन',
      'अल्कालाइन फस्फेटेज (ALP)',
      'एल्ब्युमिन',
      'कुल प्रोटिन',
    ],
    position3D: { x: 0.18, y: 0.22, z: 0.12 },
    scale: { x: 0.42, y: 0.28, z: 0.35 },
    colorHighlight: '#f59e0b', // Amber/orange warm glow
  },
  kidneys: {
    id: 'kidneys',
    nameEn: 'Kidneys',
    nameNe: 'मिर्गौला (Kidneys)',
    subtitleEn: 'Posterior Upper Abdomen • Filtration & Fluid Balance',
    subtitleNe: 'ढाडपट्टिको पेट • रगत छान्ने र पानीको सन्तुलन',
    descriptionEn:
      'The kidneys are bean-shaped organs that filter excess fluid, minerals, and metabolic wastes (like urea and creatinine) from your bloodstream into urine.',
    descriptionNe:
      'मिर्गौला सिमीको दाना आकारका दुईवटा अङ्ग हुन् जसले रगतबाट अतिरिक्त पानी, खनिज र विकार पदार्थहरू (जस्तै युरिया र क्रिएटिनिन) छानेर पिसाबको रूपमा बाहिर निकाल्छन्।',
    biologicalRoleEn:
      'Regulates blood pressure via renin, maintains electrolyte balance (sodium, potassium), and produces erythropoietin to stimulate red blood cell production.',
    biologicalRoleNe:
      'रक्तचाप नियन्त्रण गर्ने, इलेक्ट्रोलाइट (सोडियम, पोटासियम) सन्तुलन कायम राख्ने र रातो रक्तकोष बनाउन हर्मोन उत्पादन गर्ने गर्छ।',
    relatedTestsEn: [
      'Serum Creatinine',
      'Blood Urea Nitrogen (BUN)',
      'eGFR',
      'Uric Acid',
      'Potassium',
      'Sodium',
    ],
    relatedTestsNe: [
      'सिरम क्रिएटिनिन',
      'ब्लड युरिया नाइट्रोजन (BUN)',
      'eGFR',
      'युरिक एसिड',
      'पोटासियम',
      'सोडियम',
    ],
    position3D: { x: 0.0, y: 0.15, z: -0.1 },
    scale: { x: 0.38, y: 0.25, z: 0.25 },
    colorHighlight: '#3b82f6', // Medical blue
  },
  thyroid: {
    id: 'thyroid',
    nameEn: 'Thyroid',
    nameNe: 'थाइराइड ग्रन्थि (Thyroid)',
    subtitleEn: 'Anterior Neck • Metabolism & Energy Regulation',
    subtitleNe: 'घाँटीको अगाडिपट्टि • ऊर्जा र मेटाबोलिज्म नियन्त्रण',
    descriptionEn:
      'The thyroid is a butterfly-shaped endocrine gland located at the base of your neck. It produces hormones (T3 and T4) that govern how your body consumes energy.',
    descriptionNe:
      'थाइराइड घाँटीको तल्लो भागमा रहेको पुतली आकारको ग्रन्थि हो। यसले शरीरले ऊर्जा कसरी प्रयोग गर्छ भन्ने कुरा नियन्त्रण गर्ने हर्मोनहरू (T3 र T4) उत्पादन गर्छ।',
    biologicalRoleEn:
      'Regulates heart rate, body temperature, metabolic speed, and cellular growth under the direction of TSH from the pituitary gland.',
    biologicalRoleNe: 'मुटुको धड्कन, शरीरको तापक्रम र पाचन गति नियन्त्रण गर्न मुख्य भूमिका खेल्छ।',
    relatedTestsEn: ['TSH', 'Free T3', 'Free T4', 'Total T3', 'Total T4'],
    relatedTestsNe: ['TSH', 'फ्री T3', 'फ्री T4', 'कुल T3', 'कुल T4'],
    position3D: { x: 0.0, y: 0.72, z: 0.12 },
    scale: { x: 0.22, y: 0.14, z: 0.16 },
    colorHighlight: '#ec4899', // Magenta/pink
  },
  heart: {
    id: 'heart',
    nameEn: 'Heart & Cardiovascular',
    nameNe: 'मुटु तथा रक्तसञ्चार प्रणाली',
    subtitleEn: 'Thoracic Cavity • Circulatory Pump & Oxygen Flow',
    subtitleNe: 'छातीको मध्यभाग • रक्तसञ्चार पम्प र अक्सिजन प्रवाह',
    descriptionEn:
      'The heart is a muscular organ that pumps blood continuously through your circulatory network, delivering oxygen and nutrients to every tissue.',
    descriptionNe:
      'मुटु एक बलियो मांसपेशी अङ्ग हो जसले शरीरभरि रगत पम्प गरी सबै कोषहरूमा अक्सिजन र पोषक तत्व पुर्‍याउँछ।',
    biologicalRoleEn:
      'Maintains systemic arterial perfusion and transports metabolic byproducts to lungs and kidneys for elimination.',
    biologicalRoleNe:
      'शरीरका सम्पूर्ण अंगहरूमा रक्त प्रवाह सन्तुलित राख्ने र फोक्सो तथा मिर्गौलासम्म विकार तत्व पुर्‍याउने गर्छ।',
    relatedTestsEn: ['Lipid Profile (Cholesterol)', 'HDL', 'LDL', 'Triglycerides', 'Troponin'],
    relatedTestsNe: [
      'लिपिड प्रोफाइल (कोलेस्ट्रोल)',
      'HDL (राम्रो)',
      'LDL (खराब)',
      'ट्राइग्लिसराइड्स',
      'ट्रोपोनिन',
    ],
    position3D: { x: -0.08, y: 0.44, z: 0.14 },
    scale: { x: 0.28, y: 0.28, z: 0.28 },
    colorHighlight: '#ef4444', // Heart crimson
  },
  hematologic: {
    id: 'hematologic',
    nameEn: 'Hematologic System',
    nameNe: 'रक्तप्रणाली (Hematologic System)',
    subtitleEn: 'Bone Marrow & Vascular Network • Oxygen, Immunity & Clotting',
    subtitleNe: 'रगत र कोषिका प्रणाली • अक्सिजन, रोग प्रतिरोधात्मक क्षमता र रगत जम्ने',
    descriptionEn:
      'The hematologic system comprises the blood cells produced by bone marrow (red cells, white cells, and platelets) circulating through arteries and veins.',
    descriptionNe:
      'रक्तप्रणालीमा हड्डीको मासी (bone marrow) बाट बन्ने रक्तकोषहरू (रातो रक्तकोष, सेतो रक्तकोष र प्लेटलेट्स) समावेश हुन्छन्।',
    biologicalRoleEn:
      'Red blood cells carry oxygen; white blood cells protect against infections; platelets aggregate to stop bleeding when blood vessels are damaged.',
    biologicalRoleNe:
      'रातो रक्तकोषले अक्सिजन बोक्छ, सेतो रक्तकोषले संक्रमणसँग लड्छ र प्लेटलेट्सले रगत बग्नबाट रोक्छ।',
    relatedTestsEn: [
      'Hemoglobin (Hb)',
      'White Blood Cells (WBC)',
      'Platelet Count',
      'Hematocrit (PCV)',
      'RBC',
      'MCV',
    ],
    relatedTestsNe: [
      'हेमोग्लोबिन (Hb)',
      'सेतो रक्तकोष (WBC)',
      'प्लेटलेट्स संख्या',
      'हेमाटोक्रिट (PCV)',
      'रातो रक्तकोष (RBC)',
      'MCV',
    ],
    position3D: { x: 0.0, y: 0.0, z: 0.0 },
    scale: { x: 0.65, y: 1.4, z: 0.4 },
    colorHighlight: '#8b5cf6', // Indigo/violet network
  },
  'whole-body': {
    id: 'whole-body',
    nameEn: 'General / Whole Body',
    nameNe: 'समग्र शरीर तथा सामान्य स्वास्थ्य',
    subtitleEn: 'Systemic Health • Comprehensive Wellness Evaluation',
    subtitleNe: 'समग्र स्वास्थ्य • सामान्य शारीरिक परीक्षण',
    descriptionEn:
      'This examination evaluates broad metabolic and physiological markers that reflect overall well-being across multiple organ systems.',
    descriptionNe:
      'यस परीक्षणले कुनै एक अङ्गमा मात्र सीमित नभई सम्पूर्ण शरीरको सामान्य स्वास्थ्य र मेटाबोलिक अवस्थालाई जनाउँछ।',
    biologicalRoleEn: 'Assesses multi-organ systemic balance and metabolic homeostasis.',
    biologicalRoleNe: 'शरीरका बहु-अंगहरूको सन्तुलन र समग्र तन्दुरुस्तीको मूल्याङ्कन गर्छ।',
    relatedTestsEn: ['Fasting Glucose', 'HbA1c', 'ESR', 'Electrolytes'],
    relatedTestsNe: ['फास्टिङ ग्लुकोज', 'HbA1c', 'ESR', 'इलेक्ट्रोलाइट्स'],
    position3D: { x: 0.0, y: 0.0, z: 0.0 },
    scale: { x: 0.8, y: 1.6, z: 0.5 },
    colorHighlight: '#06b6d4', // Cyan
  },
  skeletal: {
    id: 'skeletal',
    nameEn: 'Skeletal System (Bones & Joints)',
    nameNe: 'कंकाल तथा हाडजोर्नी प्रणाली',
    subtitleEn: 'Bone Density • Joint Integrity • Structural Support',
    subtitleNe: 'हड्डीको घनत्व • जोर्नीको अवस्था • शारीरिक ढाँचा',
    descriptionEn:
      'The skeletal framework protects internal organs, anchors muscles, stores calcium, and enables bodily motion through articular joints.',
    descriptionNe:
      'कंकाल प्रणालीले भित्री अङ्गहरूको सुरक्षा, मांसपेशीलाई सहारा, क्याल्सियम भण्डारण र जोर्नीमार्फत शरीर चलाउन मद्दत गर्दछ।',
    biologicalRoleEn:
      'Provides structural framework, calcium homeostasis, bone mineral density, and joint articulation.',
    biologicalRoleNe:
      'शारीरिक संरचना, क्याल्सियम सन्तुलन, हड्डीको मजबुती र जोर्नी सञ्चालनमा भूमिका खेल्छ।',
    relatedTestsEn: [
      'X-Ray Radiograph',
      'DEXA T-Score (BMD)',
      'Serum Calcium',
      'Alkaline Phosphatase (ALP)',
      'Vitamin D 25-OH',
    ],
    relatedTestsNe: [
      'डिजिटल एक्सरे',
      'DEXA T-स्कोर (हड्डीको घनत्व)',
      'क्याल्सियम',
      'अल्कालाइन फस्फेटेज (ALP)',
      'भिटामिन डी',
    ],
    position3D: { x: 0.0, y: 0.05, z: 0.0 },
    scale: { x: 0.7, y: 1.4, z: 0.4 },
    colorHighlight: '#f59e0b', // Amber highlight for bone assessment
  },
  brain: {
    id: 'brain',
    nameEn: 'Brain & Nervous System',
    nameNe: 'मस्तिष्क तथा स्नायु प्रणाली (Brain)',
    subtitleEn: 'Cranial Cavity • Central Nervous System & Neuro-Radiology',
    subtitleNe: 'खप्परको भाग • केन्द्रीय स्नायु प्रणाली तथा न्युरो-रेडियोलोजी',
    descriptionEn:
      'The brain is the command center of the human nervous system. It controls thought, memory, motor movement, sensory perception, and autonomic vital functions like breathing and heart rate.',
    descriptionNe:
      'मस्तिष्क मानव स्नायु प्रणालीको मुख्य नियन्त्रण केन्द्र हो। यसले सोचाइ, स्मरणशक्ति, शारीरिक चाल, दृष्टि, स्पर्श र मुटु तथा श्वासप्रश्वास जस्ता अत्यावश्यक प्रक्रियाहरू सञ्चालन गर्दछ।',
    biologicalRoleEn:
      'Processes neural information across cerebral hemispheres, maintains consciousness and cognitive function, and transmits nerve signals via the spinal cord.',
    biologicalRoleNe:
      'मस्तिष्कका दुवै भागहरूबाट स्नायु सन्देशहरू प्रशोधन गर्ने, चेतना कायम राख्ने र मेरुदण्डमार्फत शरीरभरि संकेत पठाउने काम गर्छ।',
    relatedTestsEn: [
      'Brain MRI (with/without Contrast)',
      'Head CT Radiograph',
      'Ventricular System Symmetry',
      'White Matter Integrity (Fazekas Scale)',
      'Intracranial Hemorrhage & Mass Effect',
      'Electroencephalogram (EEG)',
    ],
    relatedTestsNe: [
      'मस्तिष्कको एमआरआई (Brain MRI)',
      'हेड सीटी स्क्यान (Head CT)',
      'भेन्ट्रिकुलर सन्तुलन (CSF प्रवाह)',
      'ह्वाइट म्याटर मूल्याङ्कन',
      'इन्ट्राक्रानियल रक्तस्राव जाँच',
      'ईईजी (EEG - मस्तिष्कको विद्युतीय तरंग)',
    ],
    position3D: { x: 0.0, y: 0.83, z: 0.0 },
    scale: { x: 0.4, y: 0.4, z: 0.4 },
    colorHighlight: '#818cf8', // Electric indigo / neural violet glow
  },
};

/**
 * Deterministic mapping from report title/category keywords to organ system.
 */
export function mapReportToOrgan(title: string, category: string): OrganSystemId {
  const text = `${title} ${category}`.toLowerCase();
  if (
    text.includes('brain') ||
    text.includes('mri') ||
    text.includes('neuro') ||
    text.includes('cranial') ||
    text.includes('head ct') ||
    text.includes('cerebr') ||
    text.includes('eeg')
  ) {
    return 'brain';
  }
  if (
    text.includes('bone') ||
    text.includes('xray') ||
    text.includes('x-ray') ||
    text.includes('fracture') ||
    text.includes('skelet') ||
    text.includes('pelvis') ||
    text.includes('dexa') ||
    text.includes('ortho')
  ) {
    return 'skeletal';
  }
  if (
    text.includes('liver') ||
    text.includes('lft') ||
    text.includes('hepatic') ||
    text.includes('bilirubin')
  ) {
    return 'liver';
  }
  if (
    text.includes('kidney') ||
    text.includes('kft') ||
    text.includes('renal') ||
    text.includes('creatinine') ||
    text.includes('urea')
  ) {
    return 'kidneys';
  }
  if (
    text.includes('thyroid') ||
    text.includes('tsh') ||
    text.includes('t3') ||
    text.includes('t4')
  ) {
    return 'thyroid';
  }
  if (
    text.includes('cardiac') ||
    text.includes('heart') ||
    text.includes('lipid') ||
    text.includes('cholesterol') ||
    text.includes('ecg')
  ) {
    return 'heart';
  }
  if (
    text.includes('blood') ||
    text.includes('cbc') ||
    text.includes('hemoglobin') ||
    text.includes('platelet') ||
    text.includes('leukocyte')
  ) {
    return 'hematologic';
  }
  return 'whole-body';
}

/**
 * PRIMARY SYNTHETIC DEMONSTRATION FIXTURE
 * Exactly matches the approved visual wireframe (Screen 02 — LFT Detail)
 */
export const PRIMARY_LFT_DEMO_EXPLANATION: ReportExplanationData = {
  documentId: 'doc-lft-01',
  documentTitle: 'Liver Function Panel (LFT)',
  documentCategory: 'Lab Report',
  documentCategoryNe: 'प्रयोगशाला रिपोर्ट',
  documentDate: '2026-10-30',
  documentDateDisplay: 'Oct 30, 2026',
  totalResultsCount: 8,
  reviewState: 'source-reviewed',
  patientConfirmedAt: '2026-10-30T10:15:00Z',
  primaryOrgan: 'liver',
  aboutTitleEn: 'About Liver Function Tests',
  aboutTitleNe: 'कलेजो परीक्षण (LFT) को बारेमा',
  aboutTextEn:
    'Liver function tests (LFTs) are a group of blood tests that help check how well your liver is working. They measure certain substances (enzymes, proteins and bilirubin) in your blood.',
  aboutTextNe:
    'कलेजो परीक्षण (LFT) रगत परीक्षणहरूको एक समूह हो जसले तपाईंको कलेजोले कत्तिको राम्रोसँग काम गरिरहेको छ भनी जाँच्न मद्दत गर्दछ। यसले तपाईंको रगतमा निश्चित इन्जाइम, प्रोटिन र बिलिरुबिनको मात्रा मापन गर्छ।',
  simpleTermsEn:
    'These tests give an idea of your liver’s health and how it is processing substances in your body.',
  simpleTermsNe:
    'यी परीक्षणहरूले तपाईंको कलेजोको सामान्य स्वास्थ्य र यसले शरीरमा विभिन्न पदार्थहरू कसरी प्रशोधन गरिरहेको छ भन्ने स्पष्ट जानकारी दिन्छ।',
  analytes: [
    {
      id: 'lft-alt',
      testCode: 'ALT',
      testName: 'ALT (SGPT)',
      testNameNe: 'ALT (SGPT) इन्जाइम',
      extractedValue: '28',
      numericValue: 28,
      unit: 'U/L',
      referenceRange: '7 - 56 U/L',
      rangeLow: 7,
      rangeHigh: 56,
      status: 'within-range',
      statusLabelEn: 'Within typical range',
      statusLabelNe: 'सामान्य दायराभित्र',
      educationalMeaningEn:
        'Alanine Aminotransferase (ALT) is an enzyme found mostly in liver cells. When liver cells are healthy, blood levels of ALT remain within normal limits.',
      educationalMeaningNe:
        'ALT कलेजोको कोषहरूमा पाइने मुख्य इन्जाइम हो। कलेजो स्वस्थ हुँदा रगतमा यसको मात्रा सामान्य सीमाभित्र रहन्छ।',
      doctorQuestionsEn: [
        'Does my ALT level reflect stable liver enzyme activity?',
        'Do any over-the-counter vitamins or pain medications affect ALT?',
      ],
      doctorQuestionsNe: [
        'के मेरो ALT स्तरले कलेजोको सामान्य गतिविधिलाई संकेत गर्छ?',
        'के मैले खाने कुनै भिटामिन वा औषधिले यसलाई असर गर्छ?',
      ],
      sourcePage: 1,
      sourceRow: 1,
      citationSource: 'U.S. National Library of Medicine (MedlinePlus) • LOINC: 1742-6',
    },
    {
      id: 'lft-ast',
      testCode: 'AST',
      testName: 'AST (SGOT)',
      testNameNe: 'AST (SGOT) इन्जाइम',
      extractedValue: '30',
      numericValue: 30,
      unit: 'U/L',
      referenceRange: '10 - 40 U/L',
      rangeLow: 10,
      rangeHigh: 40,
      status: 'within-range',
      statusLabelEn: 'Within typical range',
      statusLabelNe: 'सामान्य दायराभित्र',
      educationalMeaningEn:
        'Aspartate Aminotransferase (AST) is an enzyme found in the liver, heart, and skeletal muscles. Your confirmed level is within standard reference boundaries.',
      educationalMeaningNe:
        'AST कलेजो, मुटु र मांसपेशीमा पाइने अर्को इन्जाइम हो। तपाईंले प्रमाणित गर्नुभएको मान मानक दायराभित्र छ।',
      doctorQuestionsEn: [
        'Is the balance between my ALT and AST values typical?',
        'Should vigorous exercise before the blood draw be considered?',
      ],
      doctorQuestionsNe: [
        'के ALT र AST बीचको अनुपात सामान्य छ?',
        'के परीक्षण अघि गरिएको शारीरिक व्यायामले यसमा असर पार्न सक्छ?',
      ],
      sourcePage: 1,
      sourceRow: 2,
      citationSource: 'U.S. National Library of Medicine (MedlinePlus) • LOINC: 1920-8',
    },
    {
      id: 'lft-bili-tot',
      testCode: 'BILI_TOT',
      testName: 'Bilirubin (Total)',
      testNameNe: 'कुल बिलिरुबिन (Total Bilirubin)',
      extractedValue: '1.4',
      numericValue: 1.4,
      unit: 'mg/dL',
      referenceRange: '0.3 - 1.2 mg/dL',
      rangeLow: 0.3,
      rangeHigh: 1.2,
      status: 'above-range',
      statusLabelEn: 'Slightly higher than the reference range',
      statusLabelNe: 'सामान्य दायराभन्दा केही बढी',
      educationalMeaningEn:
        'Bilirubin is a yellowish byproduct formed when old red blood cells naturally break down. A mild elevation can occur due to fasting, dehydration, stress, or benign physiological variations (such as Gilbert syndrome).',
      educationalMeaningNe:
        'बिलिरुबिन पुरानो रातो रक्तकोषहरू नष्ट हुँदा प्राकृतिक रूपमा बन्ने पहेंलो पदार्थ हो। सामान्य उपवास, पानीको कमी, वा सामान्य शारीरिक अवस्थाले गर्दा यो मान केही बढी देखिन सक्छ।',
      doctorQuestionsEn: [
        'Could this mild elevation be related to mild dehydration or fasting prior to the test?',
        'Would a direct bilirubin or complete blood count check be helpful to evaluate this in context?',
        'Are there any symptoms I should watch for, such as jaundice or unusual fatigue?',
      ],
      doctorQuestionsNe: [
        'के परीक्षण अघि पानी कम पिउनाले वा खाली पेट बस्नाले यो केही बढेको हुन सक्छ?',
        'के यसलाई राम्रोसँग बुझ्न थप प्रत्यक्ष बिलिरुबिन वा रगत जाँच आवश्यक छ?',
        'के मैले आँखा वा छाला पहेंलो हुने जस्ता लक्षणमा ध्यान दिनुपर्छ?',
      ],
      sourcePage: 1,
      sourceRow: 3,
      citationSource: 'U.S. National Library of Medicine (MedlinePlus) • LOINC: 1975-2',
    },
    {
      id: 'lft-alp',
      testCode: 'ALP',
      testName: 'Alkaline Phosphatase (ALP)',
      testNameNe: 'अल्कालाइन फस्फेटेज (ALP)',
      extractedValue: '78',
      numericValue: 78,
      unit: 'U/L',
      referenceRange: '44 - 147 U/L',
      rangeLow: 44,
      rangeHigh: 147,
      status: 'within-range',
      statusLabelEn: 'Within typical range',
      statusLabelNe: 'सामान्य दायराभित्र',
      educationalMeaningEn:
        'ALP is an enzyme connected to the bile ducts in your liver and to bone tissue. Levels within this range suggest clear bile flow.',
      educationalMeaningNe:
        'ALP कलेजोको पित्त नली र हड्डीसँग सम्बन्धित इन्जाइम हो। यो सामान्य सीमाभित्र हुनुले पित्त प्रवाह राम्रो रहेको संकेत गर्छ।',
      doctorQuestionsEn: ['Does my ALP level suggest normal biliary flow?'],
      doctorQuestionsNe: ['के मेरो ALP ले पित्त प्रणाली सामान्य रहेको देखाउँछ?'],
      sourcePage: 1,
      sourceRow: 4,
      citationSource: 'U.S. National Library of Medicine (MedlinePlus) • LOINC: 6768-6',
    },
    {
      id: 'lft-alb',
      testCode: 'ALBUMIN',
      testName: 'Albumin',
      testNameNe: 'एल्ब्युमिन (Albumin)',
      extractedValue: '4.2',
      numericValue: 4.2,
      unit: 'g/dL',
      referenceRange: '3.4 - 5.4 g/dL',
      rangeLow: 3.4,
      rangeHigh: 5.4,
      status: 'within-range',
      statusLabelEn: 'Within typical range',
      statusLabelNe: 'सामान्य दायराभित्र',
      educationalMeaningEn:
        'Albumin is the main protein made by the liver. It keeps fluid from leaking out of blood vessels and transports vitamins and hormones.',
      educationalMeaningNe:
        'एल्ब्युमिन कलेजोले बनाउने मुख्य प्रोटिन हो। यसले रक्तनलीबाट पानी बाहिर चुहिन नदिन र पोषक तत्व ओसारपसार गर्न मद्दत गर्छ।',
      doctorQuestionsEn: ['Does my albumin indicate healthy protein nutrition?'],
      doctorQuestionsNe: ['के मेरो एल्ब्युमिनले राम्रो पोषण अवस्था दर्शाउँछ?'],
      sourcePage: 1,
      sourceRow: 5,
      citationSource: 'U.S. National Library of Medicine (MedlinePlus) • LOINC: 1751-7',
    },
    {
      id: 'lft-tp',
      testCode: 'TOTAL_PROTEIN',
      testName: 'Total Protein',
      testNameNe: 'कुल प्रोटिन (Total Protein)',
      extractedValue: '7.1',
      numericValue: 7.1,
      unit: 'g/dL',
      referenceRange: '6.0 - 8.3 g/dL',
      rangeLow: 6.0,
      rangeHigh: 8.3,
      status: 'within-range',
      statusLabelEn: 'Within typical range',
      statusLabelNe: 'सामान्य दायराभित्र',
      educationalMeaningEn:
        'Measures the sum of albumin and globulin proteins in your blood, reflecting overall immune and nutritional health.',
      educationalMeaningNe:
        'यसले रगतमा भएका कुल प्रोटिन (एल्ब्युमिन र ग्लोब्युलिन) को मापन गर्छ जसले पोषण र रोग प्रतिरोधात्मक क्षमता देखाउँछ।',
      doctorQuestionsEn: ['Is my total protein balance consistent with normal health?'],
      doctorQuestionsNe: ['के मेरो प्रोटिन सन्तुलन स्वस्थ छ?'],
      sourcePage: 1,
      sourceRow: 6,
      citationSource: 'U.S. National Library of Medicine (MedlinePlus) • LOINC: 2885-2',
    },
    {
      id: 'lft-bili-dir',
      testCode: 'BILI_DIR',
      testName: 'Direct Bilirubin (Conjugated)',
      testNameNe: 'प्रत्यक्ष बिलिरुबिन (Direct Bilirubin)',
      extractedValue: '0.3',
      numericValue: 0.3,
      unit: 'mg/dL',
      referenceRange: '0.0 - 0.4 mg/dL',
      rangeLow: 0.0,
      rangeHigh: 0.4,
      status: 'within-range',
      statusLabelEn: 'Within typical range',
      statusLabelNe: 'सामान्य दायराभित्र',
      educationalMeaningEn:
        'Direct bilirubin is bilirubin that has been chemically processed by liver cells and is ready for excretion into bile.',
      educationalMeaningNe:
        'यो कलेजोले प्रशोधन गरिसकेको बिलिरुबिन हो जुन पित्तमार्फत आन्द्रामा जान तयार हुन्छ।',
      doctorQuestionsEn: [
        'Since direct bilirubin is normal, does this suggest the liver processed it properly?',
      ],
      doctorQuestionsNe: [
        'प्रत्यक्ष बिलिरुबिन सामान्य भएकाले के कलेजोले यसलाई राम्ररी प्रशोधन गरेको बुझिन्छ?',
      ],
      sourcePage: 1,
      sourceRow: 7,
      citationSource: 'U.S. National Library of Medicine (MedlinePlus) • LOINC: 1968-7',
    },
    {
      id: 'lft-ggt',
      testCode: 'GGT',
      testName: 'Gamma GT (GGT)',
      testNameNe: 'गामा जीटी (GGT)',
      extractedValue: '25',
      numericValue: 25,
      unit: 'U/L',
      referenceRange: '9 - 48 U/L',
      rangeLow: 9,
      rangeHigh: 48,
      status: 'within-range',
      statusLabelEn: 'Within typical range',
      statusLabelNe: 'सामान्य दायराभित्र',
      educationalMeaningEn:
        'GGT is an enzyme found mostly in liver bile ducts. Normal levels provide reassurance regarding bile duct health.',
      educationalMeaningNe:
        'GGT कलेजोको पित्त नलीमा पाइने इन्जाइम हो। यो सामान्य हुनुले पित्त नली स्वस्थ रहेको देखाउँछ।',
      doctorQuestionsEn: ['Does normal GGT support that my liver bile ducts are healthy?'],
      doctorQuestionsNe: ['के सामान्य GGT ले पित्त नली स्वस्थ रहेको पुष्टि गर्छ?'],
      sourcePage: 1,
      sourceRow: 8,
      citationSource: 'U.S. National Library of Medicine (MedlinePlus) • LOINC: 2324-2',
    },
  ],
  disclaimerEn:
    'Important: This explanation is for educational and personal understanding only. It is not a medical diagnosis. Please consult a qualified healthcare professional for proper interpretation.',
  disclaimerNe:
    'महत्वपूर्ण: यो व्याख्या केवल शैक्षिक जानकारी र व्यक्तिगत बुझाइका लागि हो। यो कुनै चिकित्सकीय निदान (diagnosis) होइन। सही मूल्याङ्कनका लागि कृपया योग्य स्वास्थ्यकर्मी वा चिकित्सकसँग परामर्श गर्नुहोस्।',
  sourceNoticeEn:
    'Data confirmed by patient on Oct 30, 2026 from Page 1 of uploaded report. Educational content referenced from MedlinePlus / U.S. National Library of Medicine.',
  sourceNoticeNe:
    'अपलोड गरिएको रिपोर्टको पृष्ठ १ बाट बिरामीद्वारा २०८३/०७/१४ मा प्रमाणित विवरण। शैक्षिक सामग्री MedlinePlus / अमेरिकी राष्ट्रिय चिकित्सा पुस्तकालयबाट साभार गरिएको हो।',
  medlinePlusTopicUrl: 'https://medlineplus.gov/lab-tests/liver-function-tests/',
};

/**
 * SECONDARY SYNTHETIC FIXTURE: Complete Blood Count (CBC)
 */
export const CBC_DEMO_EXPLANATION: ReportExplanationData = {
  documentId: 'doc-cbc-02',
  documentTitle: 'Complete Blood Count (CBC)',
  documentCategory: 'Lab Report',
  documentCategoryNe: 'प्रयोगशाला रिपोर्ट',
  documentDate: '2026-10-28',
  documentDateDisplay: 'Oct 28, 2026',
  totalResultsCount: 6,
  reviewState: 'source-reviewed',
  patientConfirmedAt: '2026-10-28T14:20:00Z',
  primaryOrgan: 'hematologic',
  aboutTitleEn: 'About Complete Blood Count',
  aboutTitleNe: 'कम्प्लिट ब्लड काउन्ट (CBC) को बारेमा',
  aboutTextEn:
    'A Complete Blood Count (CBC) evaluates the cellular elements of blood, including red blood cells (which deliver oxygen), white blood cells (which fight infections), and platelets (which help clot blood).',
  aboutTextNe:
    'कम्प्लिट ब्लड काउन्ट (CBC) ले रगतका मुख्य कोशिकाहरूको परीक्षण गर्दछ, जसमा अक्सिजन बोक्ने रातो रक्तकोष, संक्रमणसँग लड्ने सेतो रक्तकोष र रगत जमाउने प्लेटलेट्स पर्दछन्।',
  simpleTermsEn:
    'This test provides an overview of your circulating blood cells, immune capacity, and general vitality.',
  simpleTermsNe:
    'यसले तपाईंको रगतको मात्रा, रोग प्रतिरोधात्मक क्षमता र सामान्य शारीरिक ऊर्जाबारे जानकारी दिन्छ।',
  analytes: [
    {
      id: 'cbc-hb',
      testCode: 'HEMOGLOBIN',
      testName: 'Hemoglobin (Hb)',
      testNameNe: 'हेमोग्लोबिन (Hb)',
      extractedValue: '13.8',
      numericValue: 13.8,
      unit: 'g/dL',
      referenceRange: '12.0 - 16.0 g/dL',
      rangeLow: 12.0,
      rangeHigh: 16.0,
      status: 'within-range',
      statusLabelEn: 'Within typical range',
      statusLabelNe: 'सामान्य दायराभित्र',
      educationalMeaningEn:
        'Hemoglobin is the iron-containing protein in red blood cells that transports oxygen from lungs to muscles and organs.',
      educationalMeaningNe:
        'हेमोग्लोबिन रातो रक्तकोषमा पाइने प्रोटिन हो जसले फोक्सोबाट अक्सिजन शरीरभर पुर्‍याउँछ।',
      doctorQuestionsEn: ['Is my hemoglobin level optimal for my physical energy?'],
      doctorQuestionsNe: ['के मेरो हेमोग्लोबिन स्तर सामान्य र सन्तुलित छ?'],
      sourcePage: 1,
      sourceRow: 1,
      citationSource: 'MedlinePlus • LOINC: 718-7',
    },
    {
      id: 'cbc-wbc',
      testCode: 'WBC',
      testName: 'White Blood Cells (WBC)',
      testNameNe: 'सेतो रक्तकोष (WBC)',
      extractedValue: '7,200',
      numericValue: 7200,
      unit: '/uL',
      referenceRange: '4,000 - 11,000 /uL',
      rangeLow: 4000,
      rangeHigh: 11000,
      status: 'within-range',
      statusLabelEn: 'Within typical range',
      statusLabelNe: 'सामान्य दायराभित्र',
      educationalMeaningEn:
        'White blood cells are your immune system defenders that combat viruses, bacteria, and foreign microorganisms.',
      educationalMeaningNe:
        'सेतो रक्तकोषहरू शरीरको प्रतिरक्षा प्रणालीका सुरक्षाकर्मी हुन् जसले रोगका जीवाणुहरूसँग लड्छन्।',
      doctorQuestionsEn: ['Does my WBC indicate normal baseline immunity?'],
      doctorQuestionsNe: ['के मेरो सेतो रक्तकोषले सामान्य रोग प्रतिरोधात्मक क्षमता देखाउँछ?'],
      sourcePage: 1,
      sourceRow: 2,
      citationSource: 'MedlinePlus • LOINC: 6690-2',
    },
    {
      id: 'cbc-plt',
      testCode: 'PLATELETS',
      testName: 'Platelet Count',
      testNameNe: 'प्लेटलेट्स संख्या (Platelets)',
      extractedValue: '245,000',
      numericValue: 245000,
      unit: '/uL',
      referenceRange: '150,000 - 450,000 /uL',
      rangeLow: 150000,
      rangeHigh: 450000,
      status: 'within-range',
      statusLabelEn: 'Within typical range',
      statusLabelNe: 'सामान्य दायराभित्र',
      educationalMeaningEn:
        'Platelets are tiny cell fragments that stick together to form clots and stop bleeding after small injuries.',
      educationalMeaningNe:
        'प्लेटलेट्स साना रक्तकणहरू हुन् जसले चोटपटक लाग्दा रगत बग्न नदिन मद्दत गर्छन्।',
      doctorQuestionsEn: ['Is my platelet count sufficient for healthy clotting?'],
      doctorQuestionsNe: ['के मेरो प्लेटलेट्स संख्या रगत जम्नका लागि पर्याप्त छ?'],
      sourcePage: 1,
      sourceRow: 3,
      citationSource: 'MedlinePlus • LOINC: 777-3',
    },
  ],
  disclaimerEn:
    'Important: This explanation is for educational and personal understanding only. It is not a medical diagnosis. Please consult a qualified healthcare professional for proper interpretation.',
  disclaimerNe:
    'महत्वपूर्ण: यो व्याख्या केवल शैक्षिक जानकारी र व्यक्तिगत बुझाइका लागि हो। यो कुनै चिकित्सकीय निदान होइन। सधैं योग्य चिकित्सकसँग परामर्श गर्नुहोस्।',
  sourceNoticeEn: 'Data confirmed by patient on Oct 28, 2026 from uploaded CBC report.',
  sourceNoticeNe: 'अपलोड गरिएको CBC रिपोर्टबाट बिरामीद्वारा २०८३/०७/१२ मा प्रमाणित विवरण।',
  medlinePlusTopicUrl: 'https://medlineplus.gov/lab-tests/complete-blood-count/',
};

/**
 * UNREVIEWED / PENDING REVIEW FIXTURE
 * Demonstrates the Strict Input Safety Gate (Screen C)
 */
export const UNREVIEWED_DEMO_EXPLANATION: ReportExplanationData = {
  documentId: 'doc-unreviewed-03',
  documentTitle: 'Thyroid Function Test (TFT)',
  documentCategory: 'Lab Report',
  documentCategoryNe: 'प्रयोगशाला रिपोर्ट',
  documentDate: '2026-10-24',
  documentDateDisplay: 'Oct 24, 2026',
  totalResultsCount: 3,
  reviewState: 'review-required',
  primaryOrgan: 'thyroid',
  aboutTitleEn: 'About Thyroid Function Tests',
  aboutTitleNe: 'थाइराइड परीक्षणको बारेमा',
  aboutTextEn:
    'Thyroid tests measure levels of thyroid hormones in your blood to evaluate how well your metabolism is managed.',
  aboutTextNe:
    'थाइराइड परीक्षणले रगतमा थाइराइड हर्मोनको मात्रा मापन गर्छ जसले शरीरको ऊर्जा र मेटाबोलिज्मको अवस्था देखाउँछ।',
  simpleTermsEn:
    'Educational Safe Mode: This document has not yet been reviewed and confirmed by you. AI cannot evaluate unverified computer extractions.',
  simpleTermsNe:
    'शैक्षिक सुरक्षित मोड: यो कागजात अझै तपाईंले समीक्षा र प्रमाणित गर्नुभएको छैन। अप्रमाणित कम्प्युटर डेटाबाट AI व्याख्या गर्न मिल्दैन।',
  analytes: [],
  disclaimerEn:
    'Safety Lock: To protect medical accuracy, MediVault AI does not interpret raw, unverified OCR data. Please verify the extracted values in the Document Intelligence Review UI first.',
  disclaimerNe:
    'सुरक्षा लक: गलत अर्थ नलागोस् भन्नाका लागि MediVault AI ले अप्रमाणित कम्प्युटर डेटाको व्याख्या गर्दैन। कृपया पहिले रिभ्यु इन्टरफेसमा गएर मानहरू रुजु गर्नुहोस्।',
  sourceNoticeEn: 'Unreviewed extraction pending patient confirmation.',
  sourceNoticeNe: 'बिरामीको प्रमाणीकरण बाँकी रहेको कच्चा डेटा।',
  medlinePlusTopicUrl: 'https://medlineplus.gov/lab-tests/thyroid-tests/',
};

/**
 * PRESCRIPTION SHIELD FIXTURE
 * Demonstrates categorical shielding of medication documents
 */
export const PRESCRIPTION_SHIELD_DEMO_EXPLANATION: ReportExplanationData = {
  documentId: 'doc-rx-04',
  documentTitle: 'Prescription - Dr. Sharma',
  documentCategory: 'Prescription',
  documentCategoryNe: 'प्रेस्क्रिप्सन',
  documentDate: '2026-10-15',
  documentDateDisplay: 'Oct 15, 2026',
  totalResultsCount: 2,
  reviewState: 'unsupported-category',
  primaryOrgan: 'whole-body',
  aboutTitleEn: 'Prescription Shield Notice',
  aboutTitleNe: 'औषधि प्रेस्क्रिप्सन सुरक्षा सूचना',
  aboutTextEn:
    'MediVault AI strictly shields prescriptions from automated AI interpretation. Medications, dosages, and administration schedules require licensed clinical evaluation.',
  aboutTextNe:
    'MediVault AI ले औषधि प्रेस्क्रिप्सनको स्वचालित AI व्याख्या गर्दैन। औषधिको नाम, मात्रा र सेवन विधिका लागि केवल आफ्ना डाक्टर वा फार्मासिस्टसँग सम्पर्क गर्नुहोस्।',
  simpleTermsEn:
    'Medication instructions should always come directly from your physician or licensed pharmacist.',
  simpleTermsNe:
    'औषधि सेवनसम्बन्धी सम्पूर्ण जानकारी आफ्ना चिकित्सक वा फार्मासिस्टबाट मात्र लिनुपर्छ।',
  analytes: [],
  disclaimerEn:
    'Never modify, start, or discontinue any medication based on automated software. Consult your prescribing physician immediately with any questions.',
  disclaimerNe:
    'कुनै पनि सफ्टवेयरको भरमा औषधि सुरु गर्ने, बन्द गर्ने वा मात्रा थपघट गर्ने काम कहिल्यै नगर्नुहोस्। आफ्ना डाक्टरसँग तुरुन्तै सल्लाह लिनुहोस्।',
  sourceNoticeEn: 'Prescription category shielded by safety policy.',
  sourceNoticeNe: 'सुरक्षा नीतिका आधारमा प्रेस्क्रिप्सन व्याख्या निषेध गरिएको छ।',
};

/**
 * BONE & SKELETAL X-RAY DEMONSTRATION FIXTURE
 * Demonstrates imaging explanation with pelvic bone & joint assessments and DEXA T-Score
 */
export const BONE_XRAY_DEMO_EXPLANATION: ReportExplanationData = {
  documentId: 'doc-xray-01',
  documentTitle: 'Digital X-Ray — Pelvis & Hip Radiograph',
  documentCategory: 'Radiology / X-Ray',
  documentCategoryNe: 'रेडियोलोजी / एक्सरे',
  documentDate: '2026-10-31',
  documentDateDisplay: 'Oct 31, 2026',
  totalResultsCount: 4,
  reviewState: 'source-reviewed',
  primaryOrgan: 'skeletal',
  aboutTitleEn: 'About Pelvic & Hip Bone X-Rays',
  aboutTitleNe: 'पेल्भिस तथा हिप एक्सरेको बारेमा',
  aboutTextEn:
    'A pelvic radiograph uses low-dose X-ray beams to produce detailed images of the pelvic bones, hip joints, sacrum, and iliac crests to evaluate bone alignment, mineral integrity, and joint spacing.',
  aboutTextNe:
    'पेल्भिक एक्सरेले कम विकिरणको मद्दतले कम्मरको हड्डी, हिप जोर्नी, स्याक्रम र इलियाक भागको विस्तृत तस्बिर खिचेर हड्डीको अवस्था र जोर्नीको दूरी मूल्याङ्कन गर्दछ।',
  simpleTermsEn:
    'This X-ray checks the pelvic bones and hip joints to confirm there are no breaks, dislocations, or joint space thinning.',
  simpleTermsNe:
    'यस एक्सरेले कम्मर तथा हिपको हड्डीमा कुनै भाँच्चिएको, सरेको वा जोर्नी खिइएको छ कि छैन भनेर जाँच गर्दछ।',
  analytes: [
    {
      id: 'xray-femoral-head',
      testCode: 'HIP-R-ALIGN',
      testName: 'Right Femoral Head & Acetabulum',
      testNameNe: 'दायाँ फिमर र हिप जोर्नीको अवस्था',
      extractedValue: 'Normal alignment, intact sphericity',
      numericValue: null,
      unit: '',
      referenceRange: 'Concentric & Intact',
      rangeLow: null,
      rangeHigh: null,
      status: 'within-range',
      statusLabelEn: 'Normal alignment',
      statusLabelNe: 'सामान्य अवस्था',
      educationalMeaningEn:
        'The round top of the thigh bone sits symmetrically and securely inside the hip socket with smooth cartilage borders.',
      educationalMeaningNe:
        'तिघ्राको माथिल्लो गोलो हड्डी हिपको खाल्डोभित्र राम्रोसँग मिलेर बसेको छ।',
      doctorQuestionsEn: ['Does my hip joint spacing show any signs of early wear or arthritis?'],
      doctorQuestionsNe: ['के मेरो हिप जोर्नीमा खिइएको कुनै प्रारम्भिक लक्षण छ?'],
      sourcePage: 1,
      sourceRow: 1,
      citationSource: 'ACR Appropriateness Criteria • RADLEX: RID2858',
    },
    {
      id: 'xray-pubic-ramus',
      testCode: 'PUB-RAMUS',
      testName: 'Superior & Inferior Pubic Rami',
      testNameNe: 'कम्मरको अगाडिको हड्डी (प्युबिक रामी)',
      extractedValue: 'Cortical borders continuous, no fracture',
      numericValue: null,
      unit: '',
      referenceRange: 'Intact cortical margins',
      rangeLow: null,
      rangeHigh: null,
      status: 'within-range',
      statusLabelEn: 'Intact bone margins',
      statusLabelNe: 'हड्डी सकुशल',
      educationalMeaningEn:
        'The bone outlines are smooth, unbroken, and structurally intact with no signs of hairline cracks or traumatic fractures.',
      educationalMeaningNe:
        'हड्डीको बाहिरी भाग सफा र नभाँचिएको छ। कुनै प्रकारको चिरा वा चोट देखिएको छैन।',
      doctorQuestionsEn: ['Is my bone density normal for my age group?'],
      doctorQuestionsNe: ['के मेरो उमेर समूहका लागि हड्डीको मोटाइ सामान्य छ?'],
      sourcePage: 1,
      sourceRow: 2,
      citationSource: 'RadiologyInfo.org • Pelvis Radiography',
    },
    {
      id: 'xray-sacroiliac',
      testCode: 'SI-JOINT',
      testName: 'Sacroiliac (SI) Joint Spaces',
      testNameNe: 'स्याक्रोइलियक (SI) जोर्नीको दूरी',
      extractedValue: 'Symmetrical, no sclerosis or erosion',
      numericValue: null,
      unit: '',
      referenceRange: 'Normal joint width (2-4 mm)',
      rangeLow: 2,
      rangeHigh: 4,
      status: 'within-range',
      statusLabelEn: 'Within typical width',
      statusLabelNe: 'सामान्य दूरीभित्र',
      educationalMeaningEn:
        'The joints connecting your lower spine to the pelvic bones appear balanced, with clear space and no inflammation or bone hardening.',
      educationalMeaningNe:
        'ढाडको तल्लो भागलाई कम्मरसँग जोड्ने जोर्नीहरू सन्तुलित छन् र कुनै सुन्निएको लक्षण छैन।',
      doctorQuestionsEn: ['Could lower back discomfort be related to these SI joints?'],
      doctorQuestionsNe: ['के मेरो कम्मर दुखाइ यी जोर्नीहरूसँग सम्बन्धित हुन सक्छ?'],
      sourcePage: 1,
      sourceRow: 3,
      citationSource: 'MedlinePlus • Sacroiliac Joint Evaluation',
    },
    {
      id: 'dexa-t-score',
      testCode: 'DEXA-BMD-T',
      testName: 'Bone Mineral Density (DEXA T-Score)',
      testNameNe: 'हड्डीको घनत्व (DEXA T-स्कोर)',
      extractedValue: '-1.4 SD',
      numericValue: -1.4,
      unit: 'SD',
      referenceRange: '> -1.0 SD (Normal)',
      rangeLow: -1.0,
      rangeHigh: null,
      status: 'above-range',
      statusLabelEn: 'Mild Osteopenia (Borderline)',
      statusLabelNe: 'सामान्यभन्दा हल्का पातलो (ओस्टियोपेनिया)',
      educationalMeaningEn:
        'A T-score between -1.0 and -2.5 indicates mild bone thinning (osteopenia). The bones are slightly less dense than young adult average, but not osteoporosis.',
      educationalMeaningNe:
        'T-स्कोर -१.० देखि -२.५ बीच हुनु भनेको हड्डी हल्का पातलो हुनु हो। यो अझै ओस्टियोपोरोसिस (गम्भीर कमजोरी) होइन।',
      doctorQuestionsEn: [
        'Should I consider a daily calcium and Vitamin D3 supplement?',
        'What weight-bearing exercises will help strengthen my bone mineral density?',
      ],
      doctorQuestionsNe: [
        'के मैले क्याल्सियम र भिटामिन D3 सप्लिमेन्ट लिनुपर्छ?',
        'हड्डी बलियो बनाउन कस्ता व्यायामहरू सुरक्षित छन्?',
      ],
      sourcePage: 1,
      sourceRow: 4,
      citationSource: 'WHO Criteria • National Osteoporosis Foundation',
    },
  ],
  disclaimerEn:
    'Important: This explanation is for educational and personal understanding only. It is not an orthopedic diagnosis or surgical plan. Please consult an orthopedic surgeon or radiologist for official clinical interpretation.',
  disclaimerNe:
    'महत्वपूर्ण: यो व्याख्या केवल शैक्षिक जानकारी र व्यक्तिगत बुझाइका लागि हो। यो कुनै हाडजोर्नीसम्बन्धी अन्तिम निदान होइन। सधैं विशेषज्ञ चिकित्सकसँग परामर्श गर्नुहोस्।',
  sourceNoticeEn:
    'Data verified by patient on Oct 31, 2026 from uploaded Pelvis X-Ray & DEXA report.',
  sourceNoticeNe:
    'अपलोड गरिएको पेल्भिस एक्सरे र DEXA रिपोर्टबाट बिरामीद्वारा २०८३/०७/१५ मा प्रमाणित विवरण।',
  medlinePlusTopicUrl: 'https://medlineplus.gov/xrays.html',
};

/**
 * BRAIN MRI DEMONSTRATION FIXTURE
 * Demonstrates neuro-radiology imaging explanation with 3D brain visualization.
 */
export const BRAIN_MRI_DEMO_EXPLANATION: ReportExplanationData = {
  documentId: 'doc-demo-brain-01',
  documentTitle: 'Brain MRI (with Contrast) — Neurological Evaluation',
  documentCategory: 'MRI / Neuro-Radiology',
  documentCategoryNe: 'एमआरआई / न्युरो-रेडियोलोजी रिपोर्ट',
  documentDate: '2026-11-01',
  documentDateDisplay: 'Nov 01, 2026',
  totalResultsCount: 4,
  reviewState: 'source-reviewed',
  primaryOrgan: 'brain',
  aboutTitleEn: 'About Brain Magnetic Resonance Imaging (MRI)',
  aboutTitleNe: 'मस्तिष्कको एमआरआई (Brain MRI) सम्बन्धी जानकारी',
  aboutTextEn:
    'A brain MRI uses strong magnetic fields and radio waves to generate high-resolution cross-sectional images of the cerebral hemispheres, brainstem, cerebellum, and cerebrospinal fluid (CSF) ventricles.',
  aboutTextNe:
    'मस्तिष्कको एमआरआईले शक्तिशाली चुम्बकीय क्षेत्र र रेडियो तरंगहरूको प्रयोग गरी मस्तिष्कका दुवै भाग, ब्रेनस्टेम, सेरिबेलम र पानीको थैली (भेन्ट्रिकल्स) को विस्तृत तस्बिर खिच्छ।',
  simpleTermsEn:
    'This scan looks closely inside your head to evaluate brain tissue, fluid drainage pathways, and ensure there is no acute bleeding, swelling, or stroke.',
  simpleTermsNe:
    'यस स्क्यानले टाउकोभित्रको बनावट, मस्तिष्कका कोषहरू र रक्तसञ्चारको अवस्था हेरेर कुनै सुन्निएको, रगत जमेको वा स्ट्रोक छ कि छैन भनेर जाँच गर्छ।',
  analytes: [
    {
      id: 'mri-ventricles',
      testCode: 'VENTRICLES-CSF',
      testName: 'Ventricular System & CSF Pathways',
      testNameNe: 'भेन्ट्रिकुलर प्रणाली (CSF तरल प्रवाह)',
      extractedValue: 'Symmetrical, age-appropriate size, no hydrocephalus',
      numericValue: null,
      unit: '',
      referenceRange: 'Symmetrical & Unobstructed',
      rangeLow: null,
      rangeHigh: null,
      status: 'within-range',
      statusLabelEn: 'Symmetrical & clear',
      statusLabelNe: 'सामान्य तथा सन्तुलित',
      educationalMeaningEn:
        'The fluid-filled chambers inside your brain are balanced and of normal size, meaning cerebrospinal fluid is draining freely without blockage or excess pressure.',
      educationalMeaningNe:
        'मस्तिष्कभित्रका पानीका थैलीहरू सामान्य आकारका र सन्तुलित छन्, जसले तरल पदार्थ बिना रुकावट राम्रोसँग बगिरहेको देखाउँछ।',
      doctorQuestionsEn: ['Are the brain fluid spaces completely normal for my age group?'],
      doctorQuestionsNe: ['के मेरो उमेर अनुसार मस्तिष्कको पानीको थैली सामान्य छ?'],
      sourcePage: 1,
      sourceRow: 1,
      citationSource: 'ACR Appropriateness Criteria • Neuroimaging',
    },
    {
      id: 'mri-cerebral-cortex',
      testCode: 'CORTEX-SULCI',
      testName: 'Cerebral Cortex & Gray-White Differentiation',
      testNameNe: 'सेरेब्रल कोर्टेक्स तथा तन्तुको बनावट',
      extractedValue: 'Preserved cortical ribbon, normal sulcation',
      numericValue: null,
      unit: '',
      referenceRange: 'Intact cortex, no focal atrophy',
      rangeLow: null,
      rangeHigh: null,
      status: 'within-range',
      statusLabelEn: 'Intact cortical architecture',
      statusLabelNe: 'तन्तुको बनावट सामान्य',
      educationalMeaningEn:
        'The outer surface folds of the brain (cortex) are healthy and clearly distinguishable, with no signs of premature shrinking or tissue loss.',
      educationalMeaningNe:
        'दिमागको बाहिरी भागको बनावट स्वस्थ छ र कोषहरू सुक्ने वा खिइने समस्या देखिएको छैन।',
      doctorQuestionsEn: ['Does my brain structure show good cognitive reserve?'],
      doctorQuestionsNe: ['के मेरो मस्तिष्कको संरचना सामान्य र स्वस्थ छ?'],
      sourcePage: 1,
      sourceRow: 2,
      citationSource: 'RadiologyInfo.org • Head MRI Evaluation',
    },
    {
      id: 'mri-white-matter',
      testCode: 'WM-FAZEKAS',
      testName: 'Periventricular White Matter (Fazekas Scale)',
      testNameNe: 'ह्वाइट म्याटर (फाजेकास स्केल ग्रेड १)',
      extractedValue: 'Fazekas Grade 1 (Punctate microvascular foci)',
      numericValue: null,
      unit: '',
      referenceRange: 'Grade 0 - 1 (Expected with age)',
      rangeLow: null,
      rangeHigh: null,
      status: 'within-range',
      statusLabelEn: 'Mild non-specific foci (Fazekas 1)',
      statusLabelNe: 'सामान्य उमेरजन्य स-साना थोप्लाहरू',
      educationalMeaningEn:
        'A few tiny white spots (punctate foci) are visible deep in the brain tissue. These are very common minor microvascular changes that occur naturally as adults age, not indicating acute stroke.',
      educationalMeaningNe:
        'मस्तिष्कको भित्री भागमा साना-साना थोप्लाहरू देखिएका छन्। यो उमेर बढ्दै जाँदा रक्तनलीहरूमा देखिने सामान्य परिवर्तन हो, कुनै गम्भीर स्ट्रोक होइन।',
      doctorQuestionsEn: [
        'Do these Fazekas Grade 1 spots require any blood pressure or cholesterol monitoring?',
        'Are these common for healthy individuals in my age range?',
      ],
      doctorQuestionsNe: [
        'के यी साना थोप्लाहरूका लागि रक्तचाप वा कोलेस्ट्रोल नियन्त्रण आवश्यक छ?',
        'के यो मेरो उमेरमा सामान्य मानिन्छ?',
      ],
      sourcePage: 1,
      sourceRow: 3,
      citationSource: 'Fazekas Scale Guidelines • Neurovascular Journal',
    },
    {
      id: 'mri-mass-effect',
      testCode: 'MASS-EFFECT-MIDLINE',
      testName: 'Midline Shift & Intracranial Mass Effect',
      testNameNe: 'मिडलाइन सन्तुलन तथा दबाबको अवस्था',
      extractedValue: 'None (Midline strictly centered, no hemorrhage)',
      numericValue: null,
      unit: '',
      referenceRange: 'Strictly centered (0 mm shift)',
      rangeLow: null,
      rangeHigh: null,
      status: 'within-range',
      statusLabelEn: 'No shift or mass effect',
      statusLabelNe: 'कुनै दबाब वा रक्तस्राव छैन',
      educationalMeaningEn:
        'The center dividing line of the brain is straight, with no signs of abnormal swelling, tumor pressure, or intracranial bleeding pushing tissue across.',
      educationalMeaningNe:
        'मस्तिष्कको केन्द्र भाग सीधा र सन्तुलित छ। कुनै सुन्निएको, ट्युमर वा रगत जमेर दबाब परेको छैन।',
      doctorQuestionsEn: [
        'Can I be reassured there is no evidence of intracranial bleeding or acute pressure?',
      ],
      doctorQuestionsNe: ['के मस्तिष्कभित्र कुनै असामान्य चाप वा रक्तस्राव नभएको पुष्टि हुन्छ?'],
      sourcePage: 1,
      sourceRow: 4,
      citationSource: 'MedlinePlus • Brain Imaging & Neuro-Radiology',
    },
  ],
  disclaimerEn:
    'Important: This explanation is for educational and personal understanding only. It is not a neurological diagnosis, surgical plan, or emergency clearance. Please consult a neurologist or neuro-radiologist for official clinical interpretation.',
  disclaimerNe:
    'महत्वपूर्ण: यो व्याख्या केवल शैक्षिक जानकारी र व्यक्तिगत बुझाइका लागि हो। यो कुनै न्युरोलोजिकल अन्तिम निदान होइन। सधैं विशेषज्ञ चिकित्सक वा न्युरोलोजिस्टसँग परामर्श गर्नुहोस्।',
  sourceNoticeEn:
    'Data verified by patient on Nov 01, 2026 from uploaded Brain MRI with contrast report.',
  sourceNoticeNe:
    'अपलोड गरिएको कन्ट्रास्ट सहितको ब्रेन एमआरआई रिपोर्टबाट बिरामीद्वारा २०८३/०७/१६ मा प्रमाणित विवरण।',
  medlinePlusTopicUrl: 'https://medlineplus.gov/mriscans.html',
};

/**
 * Helper to fetch explanation data by document ID or return primary demo
 */
export function getExplanationByDocumentId(
  documentId?: string,
  stateOverride?: string
): ReportExplanationData {
  if (stateOverride === 'review-required' || documentId === 'doc-unreviewed-03') {
    return UNREVIEWED_DEMO_EXPLANATION;
  }
  if (
    stateOverride === 'unsupported-category' ||
    documentId === 'doc-03' ||
    documentId === 'doc-rx-04'
  ) {
    return PRESCRIPTION_SHIELD_DEMO_EXPLANATION;
  }
  if (
    stateOverride === 'bone' ||
    stateOverride === 'xray' ||
    documentId?.includes('xray') ||
    documentId?.includes('bone')
  ) {
    return BONE_XRAY_DEMO_EXPLANATION;
  }
  if (
    stateOverride === 'brain' ||
    stateOverride === 'mri' ||
    documentId?.includes('brain') ||
    documentId?.includes('mri')
  ) {
    return BRAIN_MRI_DEMO_EXPLANATION;
  }
  if (stateOverride === 'cbc' || documentId === 'doc-01' || documentId === 'doc-cbc-02') {
    return CBC_DEMO_EXPLANATION;
  }
  // Default to primary LFT demo as seen in approved wireframe
  return PRIMARY_LFT_DEMO_EXPLANATION;
}
