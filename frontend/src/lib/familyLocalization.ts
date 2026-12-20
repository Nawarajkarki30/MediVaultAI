// frontend/src/lib/familyLocalization.ts
// MediVault AI — Clean bilingual display helpers for Family Sharing names, relationships, and report titles.

import { DashboardLanguage } from '../types/dashboard';

const NAME_NE_MAP: Record<string, string> = {
  Mother: 'आमा',
  Father: 'बुबा',
  Brother: 'दाइ/भाइ',
  Sister: 'दिदी/बहिनी',
  Spouse: 'श्रीमान्/श्रीमती',
  Child: 'छोरा/छोरी',
  Guardian: 'अभिभावक',
  Family: 'परिवार',
};

const DOC_TITLE_NE_MAP: Record<string, string> = {
  'Lab Report (LFT)': 'ल्याब रिपोर्ट (LFT)',
  'Liver Function Panel (LFT)': 'कलेजो परीक्षण (LFT)',
  'Complete Blood Count (CBC)': 'पूर्ण रक्त परीक्षण (CBC)',
  'Lipid Profile Report': 'कोलेस्टेरोल रिपोर्ट',
  'Thyroid Function Test (TSH)': 'थाइरोइड परीक्षण (TSH)',
  'Chest X-Ray PA View': 'छातीको एक्स-रे',
  'Chest X-Ray': 'छातीको एक्स-रे',
  Prescription: 'औषधि पुर्जा',
  'Cardiology Prescription Note': 'मुटु रोग औषधि पुर्जा',
  'Discharge Summary': 'डिस्चार्ज सारांश',
  'Post-Surgery Discharge Summary': 'शल्यक्रियापछिको डिस्चार्ज सारांश',
  '3 Shared Documents': '३ साझा कागजातहरू',
};

export function localizeFamilyName(name: string, language: DashboardLanguage): string {
  if (language !== 'ne') return name;
  return NAME_NE_MAP[name] ?? name;
}

export function localizeRelationship(relationship: string, language: DashboardLanguage): string {
  if (language !== 'ne') return relationship;
  return NAME_NE_MAP[relationship] ?? relationship;
}

export function localizeFamilyDocumentTitle(title: string, language: DashboardLanguage): string {
  if (language !== 'ne') return title;
  return DOC_TITLE_NE_MAP[title] ?? title;
}
