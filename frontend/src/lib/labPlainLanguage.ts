// frontend/src/lib/labPlainLanguage.ts
// MediVault AI — Plain-Language Lab Explanations & Reference-Range Geometry
// Helps non-technical patients understand what each hospital test measures in everyday language.

import { DashboardLanguage } from '../types/dashboard';

export interface PlainLabMeta {
  groupEn: string;
  groupNe: string;
  meaningEn: string;
  meaningNe: string;
}

const LAB_DICTIONARY: Record<string, PlainLabMeta> = {
  hemoglobin: {
    groupEn: 'Blood Count (CBC)',
    groupNe: 'रक्त गणना (CBC)',
    meaningEn: 'Carries oxygen through your blood',
    meaningNe: 'रगतमा अक्सिजन पुर्‍याउने प्रोटिन',
  },
  hematocrit: {
    groupEn: 'Blood Count (CBC)',
    groupNe: 'रक्त गणना (CBC)',
    meaningEn: 'Share of red blood cells in your blood',
    meaningNe: 'रगतमा रातो रक्तकोषको मात्रा',
  },
  wbc: {
    groupEn: 'Blood Count (CBC)',
    groupNe: 'रक्त गणना (CBC)',
    meaningEn: 'White blood cells that fight infection',
    meaningNe: 'संक्रमणसँग लड्ने सेतो रक्तकोष',
  },
  platelets: {
    groupEn: 'Blood Count (CBC)',
    groupNe: 'रक्त गणना (CBC)',
    meaningEn: 'Helps your blood clot and stop bleeding',
    meaningNe: 'रगत जम्न र रक्तस्राव रोक्न मद्दत गर्छ',
  },
  'total cholesterol': {
    groupEn: 'Cholesterol (Heart Health)',
    groupNe: 'कोलेस्ट्रोल (मुटुको स्वास्थ्य)',
    meaningEn: 'Overall cholesterol level in your blood',
    meaningNe: 'रगतमा रहेको जम्मा कोलेस्ट्रोलको मात्रा',
  },
  ldl: {
    groupEn: 'Cholesterol (Heart Health)',
    groupNe: 'कोलेस्ट्रोल (मुटुको स्वास्थ्य)',
    meaningEn: '"Bad" cholesterol — lower is healthier',
    meaningNe: 'हानिकारक कोलेस्ट्रोल — कम हुनु राम्रो मानिन्छ',
  },
  hdl: {
    groupEn: 'Cholesterol (Heart Health)',
    groupNe: 'कोलेस्ट्रोल (मुटुको स्वास्थ्य)',
    meaningEn: '"Good" cholesterol that protects your heart',
    meaningNe: 'मुटु जोगाउने लाभदायक कोलेस्ट्रोल',
  },
  triglycerides: {
    groupEn: 'Cholesterol (Heart Health)',
    groupNe: 'कोलेस्ट्रोल (मुटुको स्वास्थ्य)',
    meaningEn: 'Common blood fats from food energy',
    meaningNe: 'रगतमा रहेको बोसोको मात्रा',
  },
  'vitamin d': {
    groupEn: 'Vitamins & Minerals',
    groupNe: 'भिटामिन र खनिज',
    meaningEn: 'Supports bone strength and immunity',
    meaningNe: 'हाड बलियो बनाउन र रोग प्रतिरोधमा मद्दत गर्छ',
  },
  hba1c: {
    groupEn: 'Blood Sugar',
    groupNe: 'रगतमा चिनी (सुगर)',
    meaningEn: '3-month average blood sugar level',
    meaningNe: '३ महिनाको औसत रगतमा चिनीको स्तर',
  },
  tsh: {
    groupEn: 'Thyroid Function',
    groupNe: 'थाइराइड परीक्षण',
    meaningEn: 'Controls how fast your body uses energy',
    meaningNe: 'शरीरको ऊर्जा र मेटाबोलिजम नियन्त्रण गर्छ',
  },
};

export function getPlainLabMeta(testName: string): PlainLabMeta {
  const key = testName.trim().toLowerCase();
  if (LAB_DICTIONARY[key]) {
    return LAB_DICTIONARY[key];
  }
  const matchedKey = Object.keys(LAB_DICTIONARY).find((k) => key.includes(k));
  if (matchedKey) {
    return LAB_DICTIONARY[matchedKey];
  }
  return {
    groupEn: 'Lab Results',
    groupNe: 'प्रयोगशाला नतिजा',
    meaningEn: 'Measured from your hospital lab report',
    meaningNe: 'अस्पतालको प्रयोगशाला रिपोर्टबाट लिइएको',
  };
}

export interface LabRangeEvaluation {
  percent: number;
  status: 'normal' | 'high' | 'low' | 'unknown';
  outOfRange: boolean;
  label: string;
}

/**
 * Evaluates a lab value against its printed reference range to power both
 * the uniform visual range bar (normal band: 22%..78%) and plain-language status.
 */
export function evaluateLabRange(
  valueStr: string,
  rangeStr: string | undefined,
  language: DashboardLanguage = 'en'
): LabRangeEvaluation {
  const isEn = language === 'en';
  const val = parseFloat(valueStr);

  if (Number.isNaN(val) || !rangeStr) {
    return {
      percent: 50,
      status: 'unknown',
      outOfRange: false,
      label: isEn ? 'Recorded' : 'दर्ता भएको',
    };
  }

  const betweenMatch = rangeStr.match(/([\d.]+)\s*[-–—]\s*([\d.]+)/);
  if (betweenMatch) {
    const low = parseFloat(betweenMatch[1]);
    const high = parseFloat(betweenMatch[2]);
    if (high > low) {
      if (val < low) {
        return {
          percent: Math.max(8, Math.round(22 - ((low - val) / (high - low)) * 18)),
          status: 'low',
          outOfRange: true,
          label: isEn ? 'Below normal' : 'सामान्यभन्दा कम',
        };
      }
      if (val > high) {
        return {
          percent: Math.min(92, Math.round(78 + ((val - high) / (high - low)) * 18)),
          status: 'high',
          outOfRange: true,
          label: isEn ? 'Above normal' : 'सामान्यभन्दा बढी',
        };
      }
      const ratio = (val - low) / (high - low);
      return {
        percent: Math.round(24 + ratio * 52),
        status: 'normal',
        outOfRange: false,
        label: isEn ? 'In normal range' : 'सामान्य दायरामा',
      };
    }
  }

  const lessMatch = rangeStr.match(/<\s*([\d.]+)/);
  if (lessMatch) {
    const max = parseFloat(lessMatch[1]);
    if (max > 0) {
      if (val >= max) {
        return {
          percent: 88,
          status: 'high',
          outOfRange: true,
          label: isEn ? 'Above normal' : 'सामान्यभन्दा बढी',
        };
      }
      return {
        percent: Math.round(24 + (val / max) * 50),
        status: 'normal',
        outOfRange: false,
        label: isEn ? 'In normal range' : 'सामान्य दायरामा',
      };
    }
  }

  const greaterMatch = rangeStr.match(/>\s*([\d.]+)/);
  if (greaterMatch) {
    const min = parseFloat(greaterMatch[1]);
    if (min > 0) {
      if (val <= min) {
        return {
          percent: 14,
          status: 'low',
          outOfRange: true,
          label: isEn ? 'Below normal' : 'सामान्यभन्दा कम',
        };
      }
      return {
        percent: 56,
        status: 'normal',
        outOfRange: false,
        label: isEn ? 'In normal range' : 'सामान्य दायरामा',
      };
    }
  }

  return {
    percent: 50,
    status: 'normal',
    outOfRange: false,
    label: isEn ? 'In normal range' : 'सामान्य दायरामा',
  };
}
