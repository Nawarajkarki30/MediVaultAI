// frontend/src/components/family/invite/WizardFooterActionBar.tsx
// MediVault AI — Emerald Desktop Bar & Above-Nav Mobile Sticky Action Bar

import React from 'react';
import { ArrowLeft, ArrowRight, Send, Loader2 } from 'lucide-react';
import { SharingWizardStep } from '../../../types/familySharingInvite';
import { DashboardLanguage } from '../../../types/dashboard';
import { TRANSLATIONS } from '../../../lib/translations';

interface WizardFooterActionBarProps {
  currentStep: SharingWizardStep;
  onCancel: () => void;
  onBack: () => void;
  onNext: () => void;
  isNextDisabled?: boolean;
  isSubmitting?: boolean;
  selectedCount?: number;
  language: DashboardLanguage;
}

export const WizardFooterActionBar: React.FC<WizardFooterActionBarProps> = ({
  currentStep,
  onCancel,
  onBack,
  onNext,
  isNextDisabled = false,
  isSubmitting = false,
  selectedCount = 0,
  language,
}) => {
  const t = TRANSLATIONS[language];

  const getNextLabel = () => {
    switch (currentStep) {
      case 1:
        return t.wizardBtnNextRecipient;
      case 2:
        return t.wizardBtnNextPermissions;
      case 3:
        return t.wizardBtnNextReview;
      case 4:
        return t.wizardBtnSendInvite;
      default:
        return t.wizardBtnNext;
    }
  };

  const getMobileNextLabel = () => {
    if (currentStep === 4) return t.wizardBtnSendInvite;
    return `${t.wizardBtnNext} →`;
  };

  return (
    <>
      {/* Desktop & Tablet Action Bar */}
      <div className="hidden sm:flex items-center justify-between px-5 py-4 rounded-2xl bg-white border border-[#E5E9E4]">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-4 py-2.5 rounded-xl border border-[#DCE2DC] text-xs font-semibold text-[#5B6970] hover:text-[#1E2629] hover:bg-[#FAF9F5] transition-colors min-h-[42px] cursor-pointer"
        >
          {t.wizardBtnCancel}
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            disabled={currentStep === 1 || isSubmitting}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DCE2DC] text-xs font-semibold min-h-[42px] transition-colors ${
              currentStep === 1 || isSubmitting
                ? 'opacity-40 cursor-not-allowed text-[#8A979E] bg-[#FAF9F5]'
                : 'text-[#1E2629] hover:bg-[#FAF9F5] cursor-pointer'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.wizardBtnBack}</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={isNextDisabled || isSubmitting}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold min-h-[42px] transition-colors ${
              isNextDisabled || isSubmitting
                ? 'bg-[#E5E8E2] text-[#8A979E] cursor-not-allowed'
                : 'bg-[#075D30] text-white hover:bg-[#054A26] cursor-pointer'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.wizardSendingInvite}</span>
              </>
            ) : currentStep === 4 ? (
              <>
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{getNextLabel()}</span>
              </>
            ) : (
              <>
                <span>{getNextLabel()}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar (Positioned cleanly above MobileBottomNav) */}
      <div className="sm:hidden fixed bottom-[64px] inset-x-0 z-30 bg-[#FAF9F5]/95 backdrop-blur-md border-t border-[#E0E5DF] px-4 py-2.5">
        <div className="flex items-center justify-between gap-2 max-w-lg mx-auto">
          <div className="flex items-center gap-2">
            {currentStep === 1 ? (
              <span className="text-xs font-semibold text-[#4C5A61] tabular-nums">
                {language === 'ne' ? `${selectedCount} छानिएको` : `${selectedCount} selected`}
              </span>
            ) : (
              <button
                type="button"
                onClick={onBack}
                disabled={isSubmitting}
                className="px-3.5 py-2.5 rounded-xl border border-[#DCE2DC] bg-white text-xs font-semibold text-[#1E2629] min-h-[44px]"
              >
                {t.wizardBtnBack}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onNext}
            disabled={isNextDisabled || isSubmitting}
            className={`inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold min-h-[44px] transition-colors ${
              isNextDisabled || isSubmitting
                ? 'bg-[#E5E8E2] text-[#8A979E] cursor-not-allowed'
                : 'bg-[#075D30] text-white hover:bg-[#054A26] cursor-pointer'
            }`}
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span>{getMobileNextLabel()}</span>
            )}
          </button>
        </div>
      </div>
    </>
  );
};
