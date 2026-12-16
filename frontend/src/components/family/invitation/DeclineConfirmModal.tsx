// frontend/src/components/family/invitation/DeclineConfirmModal.tsx
// MediVault AI — Screen 05: Accessible Decline Confirmation Dialog
// Confirms irreversible decline action with optional sanitized reason input (max 250 chars).

import React, { useState, useEffect, useRef } from 'react';
import { X, ShieldAlert, AlertTriangle, Loader2 } from 'lucide-react';
import { TranslationDictionary } from '../../../lib/translations';

interface DeclineConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmDecline: (reason?: string) => Promise<void>;
  inviterName: string;
  documentCount: number;
  isDeclining: boolean;
  t: TranslationDictionary;
}

export const DeclineConfirmModal: React.FC<DeclineConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirmDecline,
  inviterName,
  documentCount,
  isDeclining,
  t,
}) => {
  const [reason, setReason] = useState('');
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      setReason('');
      closeBtnRef.current?.focus();
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && !isDeclining) {
          onClose();
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, isDeclining, onClose]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    const sanitizedReason = reason.trim().slice(0, 250);
    await onConfirmDecline(sanitizedReason || undefined);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="decline-modal-title"
      aria-describedby="decline-modal-desc"
      data-testid="decline-confirm-modal"
    >
      {/* Backdrop click */}
      <div
        className="fixed inset-0"
        onClick={() => {
          if (!isDeclining) onClose();
        }}
        aria-hidden="true"
      />

      {/* Modal Surface */}
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-red-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-100 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3
                id="decline-modal-title"
                className="text-base font-bold text-slate-900 tracking-tight"
              >
                {t.screen05DeclineModalTitle}
              </h3>
              <p className="text-xs text-slate-500">
                Invitation from {inviterName} ({documentCount} documents)
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            disabled={isDeclining}
            aria-label="Close dialog"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-hidden focus:ring-2 focus:ring-brand-500 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p id="decline-modal-desc">
              {t.screen05DeclineModalWarning}
            </p>
          </div>

          {/* Optional Reason Textarea */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="decline-reason-input"
                className="text-xs font-semibold text-slate-700"
              >
                {t.screen05DeclineReasonLabel}
              </label>
              <span className="text-[11px] text-slate-400 font-mono">
                {reason.length}/250
              </span>
            </div>

            <textarea
              id="decline-reason-input"
              data-testid="decline-reason-input"
              value={reason}
              onChange={(e) => setReason(e.target.value.slice(0, 250))}
              disabled={isDeclining}
              placeholder={t.screen05DeclineReasonPlaceholder}
              rows={3}
              className="w-full text-xs rounded-xl border border-slate-200 p-3 text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all resize-none"
            />

            <p className="text-[11px] text-slate-500">
              ℹ️ {t.screen05DeclineReasonDisclaimer}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeclining}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-colors min-h-[44px]"
          >
            {t.screen05DeclineKeepBtn}
          </button>

          <button
            type="button"
            data-testid="confirm-decline-button"
            onClick={handleConfirm}
            disabled={isDeclining}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors shadow-xs disabled:opacity-50 min-h-[44px]"
          >
            {isDeclining ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{t.screen05BtnDeclining}</span>
              </>
            ) : (
              <span>{t.screen05DeclineConfirmBtn}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

