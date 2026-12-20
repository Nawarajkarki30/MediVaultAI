// frontend/src/components/family/invite/DiscardWizardDialog.tsx
// MediVault AI — Warm Stationery Discard Confirmation Sheet / Modal

import React, { useEffect, useRef } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { DashboardLanguage } from '../../../types/dashboard';
import { TRANSLATIONS } from '../../../lib/translations';

interface DiscardWizardDialogProps {
  isOpen: boolean;
  onKeepEditing: () => void;
  onConfirmDiscard: () => void;
  language: DashboardLanguage;
}

export const DiscardWizardDialog: React.FC<DiscardWizardDialogProps> = ({
  isOpen,
  onKeepEditing,
  onConfirmDiscard,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const keepBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    keepBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onKeepEditing();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onKeepEditing]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="discard-dialog-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#1E2629]/45 backdrop-blur-[2px] animate-in fade-in duration-150"
    >
      <div className="fixed inset-0" onClick={onKeepEditing} aria-hidden="true" />

      <div className="relative z-10 w-full sm:max-w-md bg-[#FAF9F5] rounded-t-[28px] sm:rounded-[26px] border border-[#E0E5DF] shadow-2xl p-6 space-y-5 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        <div className="flex items-start justify-between">
          <div className="w-10 h-10 rounded-2xl bg-[#FDF6EA] border border-[#F2DFBA] flex items-center justify-center text-[#C9851A] shrink-0">
            <AlertCircle className="w-5 h-5" aria-hidden="true" />
          </div>

          <button
            type="button"
            onClick={onKeepEditing}
            className="p-2 rounded-xl text-[#64737A] hover:text-[#1E2629] hover:bg-[#EFEFE9] transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h2 id="discard-dialog-title" className="text-base sm:text-lg font-bold text-[#1E2629] tracking-tight">
            {t.wizardDiscardModalTitle}
          </h2>
          <p className="text-xs sm:text-[13px] text-[#64737A] mt-1.5 leading-relaxed">
            {t.wizardDiscardModalMessage}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            ref={keepBtnRef}
            type="button"
            onClick={onKeepEditing}
            className="px-4 py-2.5 rounded-xl border border-[#DCE2DC] bg-white text-xs font-semibold text-[#1E2629] hover:bg-[#F3F5F1] transition-colors min-h-[42px] cursor-pointer"
          >
            {t.wizardDiscardKeepEditing}
          </button>

          <button
            type="button"
            onClick={onConfirmDiscard}
            className="px-4 py-2.5 rounded-xl bg-[#C23B3B] text-white text-xs font-semibold hover:bg-[#A63030] transition-colors min-h-[42px] cursor-pointer"
          >
            {t.wizardDiscardConfirm}
          </button>
        </div>
      </div>
    </div>
  );
};
