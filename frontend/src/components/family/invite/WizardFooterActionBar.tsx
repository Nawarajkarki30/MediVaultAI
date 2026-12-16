// frontend/src/components/family/invite/WizardFooterActionBar.tsx
// MediVault AI — Screen 04: Wizard Footer Action Bar Component
// Responsive action bar with desktop bottom card and mobile sticky bar.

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
  language: DashboardLanguage;
}

export const WizardFooterActionBar: React.FC<WizardFooterActionBarProps> = ({
  currentStep,
  onCancel,
  onBack,
  onNext,
  isNextDisabled = false,
  isSubmitting = false,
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
      {/* Desktop & Tablet Bottom Action Bar (Card) */}
      <div className="hidden sm:flex items-center justify-between p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors min-h-[42px] cursor-pointer"
        >
          {t.wizardBtnCancel}
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            disabled={currentStep === 1 || isSubmitting}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold min-h-[42px] transition-colors ${
              currentStep === 1 || isSubmitting
                ? 'opacity-40 cursor-not-allowed text-slate-400 bg-slate-50'
                : 'text-slate-700 hover:bg-slate-50 cursor-pointer'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.wizardBtnBack}</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={isNextDisabled || isSubmitting}
            className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold min-h-[42px] transition-all shadow-xs ${
              isNextDisabled || isSubmitting
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-[#2563EB] text-white hover:bg-blue-700 cursor-pointer'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.wizardSendingInvite}</span>
              </>
            ) : currentStep === 4 ? (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>{getNextLabel()}</span>
              </>
            ) : (
              <>
                <span>{getNextLabel()}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 p-3 shadow-lg">
        <div className="flex items-center justify-between gap-2 max-w-lg mx-auto">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 min-h-[42px]"
          >
            {t.wizardBtnCancel}
          </button>

          <div className="flex items-center gap-2">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={onBack}
                disabled={isSubmitting}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 min-h-[42px]"
              >
                {t.wizardBtnBack}
              </button>
            )}

            <button
              type="button"
              onClick={onNext}
              disabled={isNextDisabled || isSubmitting}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold min-h-[42px] transition-all ${
                isNextDisabled || isSubmitting
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-[#2563EB] text-white hover:bg-blue-700 cursor-pointer shadow-xs'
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
      </div>
    </>
  );
};

