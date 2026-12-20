// frontend/src/components/intelligence/ReviewStatusBadge.tsx
// MediVault AI — Minimal Dot + Label Status Indicator

import React from 'react';
import { IntelligenceReviewStatus } from '../../types/documentIntelligence';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface ReviewStatusBadgeProps {
  status: IntelligenceReviewStatus;
  language?: DashboardLanguage;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  testId?: string;
}

export const ReviewStatusBadge: React.FC<ReviewStatusBadgeProps> = ({
  status,
  language = 'en',
  size = 'md',
  className = '',
  testId = 'review-status-badge',
}) => {
  const t = TRANSLATIONS[language];

  const config: Record<
    IntelligenceReviewStatus,
    { label: string; text: string; dot: string }
  > = {
    'not-processed': {
      label: t.statusNotProcessed,
      text: 'text-[#5A6760]',
      dot: 'bg-[#8A9790]',
    },
    'extraction-available': {
      label: t.statusExtractionAvailable,
      text: 'text-[#075D30]',
      dot: 'bg-[#075D30]',
    },
    'needs-review': {
      label: t.statusNeedsReview,
      text: 'text-[#8A5A12]',
      dot: 'bg-[#C9851A]',
    },
    'patient-reviewed': {
      label: t.statusPatientReviewed,
      text: 'text-[#075D30]',
      dot: 'bg-[#0B7A41]',
    },
    'qualified-review-required': {
      label: t.statusQualifiedReview,
      text: 'text-[#9E2B2B]',
      dot: 'bg-[#C23B3B]',
    },
    'unable-to-read': {
      label: t.statusUnableToRead,
      text: 'text-[#9E2B2B]',
      dot: 'bg-[#C23B3B]',
    },
  };

  const item = config[status] || config['needs-review'];

  const sizeClasses = {
    sm: 'text-[11px] gap-1.5 font-medium',
    md: 'text-xs gap-1.5 font-medium',
    lg: 'text-xs sm:text-sm gap-2 font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap ${item.text} ${sizeClasses[size]} ${className}`}
      data-testid={testId}
      data-status={status}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${item.dot}`} aria-hidden="true" />
      <span>{item.label}</span>
    </span>
  );
};
