// frontend/src/components/intelligence/IntelligenceReviewLayout.tsx
// MediVault AI — Triage-First Mobile & Desktop Review Layout

import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  AttentionItem,
  DocumentIntelligenceData,
  IntelligenceTab,
  MobileIntelligenceView,
  ReviewChecklistItem,
} from '../../types/documentIntelligence';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { OriginalDocumentPanel } from './OriginalDocumentPanel';
import { ExtractedFieldsPanel } from './ExtractedFieldsPanel';
import { ReviewSummary } from './ReviewSummary';
import { MobileReviewTabs } from './MobileReviewTabs';
import { FieldToEdit } from './FieldCorrectionDialog';

interface IntelligenceReviewLayoutProps {
  data: DocumentIntelligenceData;
  language: DashboardLanguage;
  activePage: number;
  onPageChange: (page: number) => void;
  activeTab: IntelligenceTab;
  onTabChange: (tab: IntelligenceTab) => void;
  mobileView: MobileIntelligenceView;
  onMobileViewChange: (view: MobileIntelligenceView) => void;
  checklist: ReviewChecklistItem[];
  onToggleChecklistItem: (itemId: string) => void;
  onSelectAttentionItem?: (item: AttentionItem) => void;
  onEditField: (field: FieldToEdit) => void;
  onDownloadOriginal: () => void;
  onViewInVault: () => void;
  onShareDocument?: () => void;
  onExplainSimply?: () => void;
  onSaveCorrectionsDemo: () => void;
  onCancelCorrections: () => void;
}

export const IntelligenceReviewLayout: React.FC<IntelligenceReviewLayoutProps> = ({
  data,
  language,
  activePage,
  onPageChange,
  activeTab,
  onTabChange,
  mobileView,
  onMobileViewChange,
  checklist,
  onToggleChecklistItem,
  onSelectAttentionItem,
  onEditField,
  onDownloadOriginal,
  onViewInVault,
  onShareDocument,
  onExplainSimply,
  onSaveCorrectionsDemo,
  onCancelCorrections,
}) => {
  const t = TRANSLATIONS[language];

  const handleAttentionClick = (item: AttentionItem) => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      onPageChange(item.targetSection === 'medication' ? 2 : 1);
      onMobileViewChange('original');
      return;
    }
    onSelectAttentionItem?.(item);
  };

  const handleNavigateToPage = (page: number) => {
    onPageChange(page);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      onMobileViewChange('original');
    }
  };

  return (
    <div className="flex flex-col space-y-4" data-testid="intelligence-review-layout">
      {/* Single-Layer Mobile Segmented Switcher (< lg) */}
      <MobileReviewTabs
        currentView={mobileView}
        onViewChange={onMobileViewChange}
        data={data}
        language={language}
      />

      {/* Unified Single-DOM Responsive Grid: Sticky Paper Desk Left (lg) + Triage-First Extracted Sheet Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        {/* Left Column: Original Paper Sheet */}
        <div
          className={`${
            mobileView === 'original' ? 'block' : 'hidden'
          } lg:block lg:col-span-5 lg:sticky lg:top-6 space-y-3`}
          data-testid={mobileView === 'original' ? 'mobile-screen-original' : undefined}
        >
          <OriginalDocumentPanel
            data={data}
            language={language}
            activePage={activePage}
            onPageChange={onPageChange}
            onDownloadOriginal={onDownloadOriginal}
          />

          <button
            type="button"
            onClick={() => onMobileViewChange('extracted')}
            className="lg:hidden w-full py-2.5 px-4 bg-[#075D30] hover:bg-[#054A26] text-white font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
            data-testid="mobile-view-extracted-btn"
          >
            <span>{t.mobileViewExtractedCTA}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right Column: Triage Spotlight + Double-Bezel Extracted Sheet + Checklist */}
        <div
          className={`${
            mobileView === 'original' ? 'hidden' : 'block'
          } lg:block lg:col-span-7 space-y-3.5 lg:space-y-4 pb-6 lg:pb-8`}
        >
          {/* 1. Top Spotlight Triage Card (Visible Immediately Above the Fold!) */}
          <div className={`${mobileView === 'extracted' ? 'block' : 'hidden'} lg:block`}>
            <ReviewSummary
              data={data}
              language={language}
              checklist={checklist}
              onToggleChecklistItem={onToggleChecklistItem}
              onSelectAttentionItem={handleAttentionClick}
              onDownloadOriginal={onDownloadOriginal}
              onViewInVault={onViewInVault}
              onShareDocument={onShareDocument}
              onExplainSimply={onExplainSimply}
              part="triage"
              includeTestIds={true}
            />
          </div>

          {/* 2. Signature Double-Bezel Extracted Data Sheet */}
          <div
            className={`${mobileView === 'extracted' ? 'block' : 'hidden'} lg:block`}
            data-testid={mobileView === 'extracted' ? 'mobile-screen-extracted' : undefined}
          >
            <ExtractedFieldsPanel
              data={data}
              language={language}
              activeTab={activeTab}
              onTabChange={onTabChange}
              onEditField={onEditField}
              onNavigateToPage={handleNavigateToPage}
              onSaveCorrectionsDemo={onSaveCorrectionsDemo}
              onCancelCorrections={onCancelCorrections}
            />
          </div>

          {/* 3. Verification Checklist & Helpful Escape Actions */}
          <div
            className={`${mobileView === 'review' ? 'block' : 'hidden'} lg:block`}
            data-testid={mobileView === 'review' ? 'mobile-screen-review' : undefined}
          >
            <ReviewSummary
              data={data}
              language={language}
              checklist={checklist}
              onToggleChecklistItem={onToggleChecklistItem}
              onSelectAttentionItem={handleAttentionClick}
              onDownloadOriginal={onDownloadOriginal}
              onViewInVault={onViewInVault}
              onShareDocument={onShareDocument}
              part="checklist"
              includeTestIds={true}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
