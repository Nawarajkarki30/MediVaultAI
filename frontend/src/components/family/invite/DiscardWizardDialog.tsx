// frontend/src/components/family/invite/DiscardWizardDialog.tsx
// MediVault AI — Screen 04: Discard Wizard Confirmation Modal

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
  const dialogRef = useRef<HTMLDivElement>(null);
  const keepBtnRef = useRef<HTMLButtonElement>(null);

  // Focus trap & Escape key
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/40 backdrop-blur-xs animate-in fade-in-50 duration-200"
    >
      <div
        ref={dialogRef}
        className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-7 space-y-5 animate-in zoom-in-95 duration-200"
      >
        <div className="flex items-start justify-between">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600 shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>

          <button
            type="button"
            onClick={onKeepEditing}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h2 id="discard-dialog-title" className="text-lg font-bold text-navy-950 tracking-tight">
            {t.wizardDiscardModalTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
            {t.wizardDiscardModalMessage}
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            ref={keepBtnRef}
            type="button"
            onClick={onKeepEditing}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors min-h-[38px] cursor-pointer"
          >
            {t.wizardDiscardKeepEditing}
          </button>

          <button
            type="button"
            onClick={onConfirmDiscard}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors shadow-xs min-h-[38px] cursor-pointer"
          >
            {t.wizardDiscardConfirm}
          </button>
        </div>
      </div>
    </div>
  );
};

