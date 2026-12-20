// frontend/src/components/intelligence/SourceReference.tsx
// MediVault AI — Quiet Typographic Source Page Link

import React from 'react';
import { SourceReferenceLocation } from '../../types/documentIntelligence';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface SourceReferenceProps {
  source: SourceReferenceLocation;
  language?: DashboardLanguage;
  onNavigateToPage?: (page: number) => void;
  className?: string;
}

export const SourceReference: React.FC<SourceReferenceProps> = ({
  source,
  language = 'en',
  onNavigateToPage,
  className = '',
}) => {
  const t = TRANSLATIONS[language];

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onNavigateToPage) {
      onNavigateToPage(source.page);
    }
  };

  const displayText = `${t.pageLabel} ${source.page}`;

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center text-[11px] font-medium text-[#64736A] hover:text-[#075D30] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/25 rounded px-1 py-0.5 transition-colors whitespace-nowrap tabular-nums ${className}`}
      title={`${displayText}${source.table ? ` (${source.table})` : ''} — View in original document`}
      aria-label={`View source in document at ${displayText}`}
      data-testid={`source-ref-page-${source.page}`}
    >
      {displayText}
    </button>
  );
};
