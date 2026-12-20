// frontend/src/components/family/invitation/DeclineConfirmModal.tsx
// MediVault AI — Warm Stationery Accessible Decline Confirmation Dialog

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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#1E2629]/45 backdrop-blur-[2px] animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="decline-modal-title"
      aria-describedby="decline-modal-desc"
      data-testid="decline-confirm-modal"
    >
      <div
        className="fixed inset-0"
        onClick={() => {
          if (!isDeclining) onClose();
        }}
        aria-hidden="true"
      />

      <div className="relative w-full sm:max-w-lg bg-[#FAF9F5] rounded-t-[28px] sm:rounded-[26px] shadow-2xl border border-[#E0E5DF] overflow-hidden z-10 flex flex-col animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        <div className="sm:hidden pt-3 flex justify-center" aria-hidden="true">
          <div className="w-9 h-1 rounded-full bg-[#D3DAD4]" />
        </div>

        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 pt-3 sm:pt-4 pb-4 border-b border-[#E5E9E4]">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-[#FDF2F2] border border-[#F3D4D4] flex items-center justify-center text-[#C23B3B] shrink-0">
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3
                id="decline-modal-title"
                className="text-sm sm:text-base font-bold text-[#1E2629] tracking-tight truncate"
              >
                {t.screen05DeclineModalTitle}
              </h3>
              <p className="text-xs text-[#64737A] truncate">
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
            className="p-2 rounded-xl text-[#64737A] hover:text-[#1E2629] hover:bg-[#EFEFE9] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/35 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FDF6EA] border border-[#F2DFBA] text-[#7D500C] text-xs leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-[#C9851A] shrink-0 mt-0.5" aria-hidden="true" />
            <p id="decline-modal-desc">{t.screen05DeclineModalWarning}</p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="decline-reason-input"
                className="text-xs font-semibold text-[#1E2629]"
              >
                {t.screen05DeclineReasonLabel}
              </label>
              <span className="text-[11px] text-[#7B8990] tabular-nums">{reason.length}/250</span>
            </div>

            <textarea
              id="decline-reason-input"
              data-testid="decline-reason-input"
              value={reason}
              onChange={(e) => setReason(e.target.value.slice(0, 250))}
              disabled={isDeclining}
              placeholder={t.screen05DeclineReasonPlaceholder}
              rows={3}
              className="w-full text-xs rounded-xl border border-[#DCE2DC] bg-white p-3 text-[#1E2629] placeholder:text-[#8A979E] focus:outline-none focus:ring-2 focus:ring-[#075D30]/15 focus:border-[#075D30] transition-all resize-none"
            />

            <p className="text-[11px] text-[#64737A]">{t.screen05DeclineReasonDisclaimer}</p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 px-5 sm:px-6 py-4 bg-white border-t border-[#E5E9E4]">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeclining}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[#DCE2DC] text-[#1E2629] hover:bg-[#FAF9F5] text-xs font-semibold transition-colors min-h-[44px] cursor-pointer"
          >
            {t.screen05DeclineKeepBtn}
          </button>

          <button
            type="button"
            data-testid="confirm-decline-button"
            onClick={handleConfirm}
            disabled={isDeclining}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#C23B3B] hover:bg-[#A63030] text-white text-xs font-semibold transition-colors disabled:opacity-50 min-h-[44px] cursor-pointer"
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
