// frontend/src/components/intelligence/MobileReviewTabs.tsx
// MediVault AI — Single-Layer Mobile Segmented Switcher (Zero Double Tab Bars!)

import React from 'react';
import { DocumentIntelligenceData, MobileIntelligenceView } from '../../types/documentIntelligence';
import { DashboardLanguage } from '../../types/dashboard';

interface MobileReviewTabsProps {
  currentView: MobileIntelligenceView;
  onViewChange: (view: MobileIntelligenceView) => void;
  data: DocumentIntelligenceData;
  language: DashboardLanguage;
}

export const MobileReviewTabs: React.FC<MobileReviewTabsProps> = ({
  currentView,
  onViewChange,
  data,
  language,
}) => {
  const isEn = language === 'en';
  const totalPages = data.totalPages || 3;

  return (
    <div
      className="lg:hidden grid grid-cols-3 p-1 bg-[#EFEFE9] border border-[#E2E6E0] rounded-xl"
      role="tablist"
      data-testid="mobile-review-tabs"
    >
      <button
        type="button"
        role="tab"
        aria-selected={currentView === 'extracted'}
        onClick={() => onViewChange('extracted')}
        className={`py-2 text-center text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
          currentView === 'extracted'
            ? 'bg-white text-[#1E2629] shadow-sm'
            : 'text-[#5C6B72] hover:text-[#1E2629]'
        }`}
        data-testid="mobile-tab-extracted"
      >
        <span>{isEn ? 'Summary' : 'सारांश'}</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={currentView === 'original'}
        onClick={() => onViewChange('original')}
        className={`py-2 text-center text-xs font-semibold rounded-lg transition-all ${
          currentView === 'original'
            ? 'bg-white text-[#1E2629] shadow-sm'
            : 'text-[#5C6B72] hover:text-[#1E2629]'
        }`}
        data-testid="mobile-tab-original"
      >
        {isEn ? `Original (${totalPages}p)` : `मूल रिपोर्ट (${totalPages})`}
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={currentView === 'review'}
        onClick={() => onViewChange('review')}
        className={`py-2 text-center text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
          currentView === 'review'
            ? 'bg-white text-[#1E2629] shadow-sm'
            : 'text-[#5C6B72] hover:text-[#1E2629]'
        }`}
        data-testid="mobile-tab-review"
      >
        <span>{isEn ? 'Verify' : 'जाँच'}</span>
      </button>
    </div>
  );
};
