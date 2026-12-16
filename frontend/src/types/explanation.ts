// frontend/src/types/explanation.ts
// MediVault AI — Screen 02: AI Explanation Detail Type Definitions
// Supports Dual-Mode Presentation: Interactive 3D Body + Normal Explanation (List View)

export type ExplanationMode = '3d-body' | 'normal';

export type ExplanationTab = 'overview' | 'test-results' | 'source-safety';

export type OrganSystemId =
  'liver' | 'kidneys' | 'thyroid' | 'heart' | 'hematologic' | 'skeletal' | 'brain' | 'whole-body';

export type ExplanationReviewState =
  | 'approved-demo'
  | 'source-reviewed'
  | 'review-required'
  | 'explanation-unavailable'
  | 'unsupported-category'
  | 'unknown-mapping'
  | 'source-unavailable'
  | '3d-unavailable'
  | 'webgl-unsupported'
  | 'loading'
  | 'api-error'
  | 'empty-fields';

export type AnalyteRangeStatus = 'within-range' | 'above-range' | 'below-range' | 'not-specified';

export interface AnalyteResult {
  id: string;
  testCode: string;
  testName: string;
  testNameNe: string;
  extractedValue: string;
  numericValue: number | null;
  unit: string;
  referenceRange: string;
  rangeLow: number | null;
  rangeHigh: number | null;
  status: AnalyteRangeStatus;
  statusLabelEn: string;
  statusLabelNe: string;
  educationalMeaningEn: string;
  educationalMeaningNe: string;
  doctorQuestionsEn: string[];
  doctorQuestionsNe: string[];
  sourcePage: number;
  sourceRow: number;
  citationSource: string;
}

export interface OrganMetadata {
  id: OrganSystemId;
  nameEn: string;
  nameNe: string;
  subtitleEn: string;
  subtitleNe: string;
  descriptionEn: string;
  descriptionNe: string;
  biologicalRoleEn: string;
  biologicalRoleNe: string;
  relatedTestsEn: string[];
  relatedTestsNe: string[];
  position3D: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
  colorHighlight: string;
}

export interface ReportExplanationData {
  documentId: string;
  documentTitle: string;
  documentCategory: string;
  documentCategoryNe: string;
  documentDate: string;
  documentDateDisplay: string;
  totalResultsCount: number;
  reviewState: ExplanationReviewState;
  patientConfirmedAt?: string;
  primaryOrgan: OrganSystemId;
  aboutTitleEn: string;
  aboutTitleNe: string;
  aboutTextEn: string;
  aboutTextNe: string;
  simpleTermsEn: string;
  simpleTermsNe: string;
  analytes: AnalyteResult[];
  disclaimerEn: string;
  disclaimerNe: string;
  sourceNoticeEn: string;
  sourceNoticeNe: string;
  medlinePlusTopicUrl?: string;
}
