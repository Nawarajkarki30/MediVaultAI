// frontend/src/components/intelligence/UncertaintyNotice.tsx
// MediVault AI — Clinical Uncertainty & Confidence Visual Indicators
// Quiet by default for High confidence; highlights only Medium/Low items needing review.

import React from 'react';
import { Info } from 'lucide-react';
import { ConfidenceLevel } from '../../types/documentIntelligence';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface ConfidencePillProps {
  confidence: ConfidenceLevel;
  language?: DashboardLanguage;
  showExplanation?: boolean;
}

export const ConfidencePill: React.FC<ConfidencePillProps> = ({
  confidence,
  language = 'en',
  showExplanation = false,
}) => {
  const t = TRANSLATIONS[language];

  if (confidence === 'high') {
    return (
      <span
        className="inline-flex items-center text-[11px] font-medium text-[#76847B] whitespace-nowrap"
        title={
          showExplanation
            ? `Extraction confidence: ${t.confidenceHigh}. Indicates OCR match agreement only, not clinical verification.`
            : undefined
        }
        data-testid="confidence-pill-high"
      >
        {t.confidenceHigh}
      </span>
    );
  }

  const isLow = confidence === 'low';
  const label = isLow ? t.confidenceLow : t.confidenceMedium;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${
        isLow
          ? 'bg-[#FCEEEE] text-[#9E2B2B]'
          : 'bg-[#FAF3E3] text-[#8A5A12]'
      }`}
      title={
        showExplanation
          ? `Extraction confidence: ${label}. Indicates OCR match agreement only, not clinical verification.`
          : undefined
      }
      data-testid={`confidence-pill-${confidence}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${isLow ? 'bg-[#C23B3B]' : 'bg-[#C9851A]'}`}
        aria-hidden="true"
      />
      {label}
    </span>
  );
};

interface MedicationWarningAlertProps {
  language?: DashboardLanguage;
  customMessage?: string;
}

export const MedicationWarningAlert: React.FC<MedicationWarningAlertProps> = ({
  language = 'en',
  customMessage,
}) => {
  const t = TRANSLATIONS[language];
  const isEn = language === 'en';

  return (
    <div
      role="note"
      className="flex items-center gap-1.5 text-[#728079] text-[11px] leading-snug"
      data-testid="medication-warning-alert"
    >
      <Info className="w-3.5 h-3.5 text-[#9AA69F] shrink-0" aria-hidden="true" />
      <span>
        {customMessage
          ? customMessage
          : isEn
            ? 'Handwriting scan — confirm dose on paper'
            : 'हस्तलिखित पुर्जा — मूल कागजातमा मात्रा रुजु गर्नुहोस्'}
      </span>
      <span className="sr-only">{customMessage || t.medicationWarningAlert}</span>
    </div>
  );
};
