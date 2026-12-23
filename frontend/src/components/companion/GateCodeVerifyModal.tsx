// frontend/src/components/companion/GateCodeVerifyModal.tsx
// MediVault AI — 4-Digit Hospital Gate Handshake PIN Verification Sheet

import React, { useState, useEffect, useRef } from 'react';
import { X, ShieldCheck, MapPin, AlertCircle, Loader2 } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { CompanionAssignedVisit } from '../../services/companionPortal.api';

interface GateCodeVerifyModalProps {
  visit: CompanionAssignedVisit | null;
  language: DashboardLanguage;
  onClose: () => void;
  onVerify: (visitId: string, gateCode: string) => Promise<void>;
}

export const GateCodeVerifyModal: React.FC<GateCodeVerifyModalProps> = ({
  visit,
  language,
  onClose,
  onVerify,
}) => {
  const isEn = language === 'en';
  const [digits, setDigits] = useState<string[]>(['', '', '', '']);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (visit) {
      setDigits(['', '', '', '']);
      setErrorMessage(null);
      setIsSubmitting(false);
      window.setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 60);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && !isSubmitting) onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [visit, onClose, isSubmitting]);

  if (!visit) return null;

  const combinedCode = digits.join('');

  const handleDigitChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, '');
    setErrorMessage(null);

    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 4).split('');
      const next = ['', '', '', ''];
      pasted.forEach((char, idx) => {
        next[idx] = char;
      });
      setDigits(next);
      const focusIdx = Math.min(pasted.length, 3);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);

    if (cleaned && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (combinedCode.length !== 4) {
      setErrorMessage(
        isEn
          ? 'Please enter all 4 digits shown on the patient’s screen.'
          : 'कृपया बिरामीको स्क्रिनमा देखिएको ४-अंकको कोड राख्नुहोस्।'
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await onVerify(visit.id, combinedCode);
      onClose();
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Incorrect 4-digit Gate Handshake Code. Please confirm with the patient.'
            : '४-अंकको गेट कोड मिलेन। कृपया बिरामीसँग पुनः पुष्टि गर्नुहोस्।'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 bg-[#16201B]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-code-modal-title"
    >
      <div
        className="fixed inset-0"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
        aria-hidden="true"
      />

      <div className="relative w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E5E9E4] overflow-hidden z-10 pb-[env(safe-area-inset-bottom)]">
        {/* Mobile Sheet Handle */}
        <div className="sm:hidden pt-2.5 flex justify-center" aria-hidden="true">
          <span className="w-9 h-1 rounded-full bg-[#DCE2DC]" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 sm:px-6 py-4 border-b border-[#EEF1ED] bg-[#FAF9F5]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#EBF4EE] border border-[#D4E6DA] text-[#075D30] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 id="gate-code-modal-title" className="text-[15.5px] font-bold text-[#1E2629]">
                {isEn ? 'Verify 4-Digit Gate Code' : '४-अंकको गेट कोड रुजु गर्नुहोस्'}
              </h3>
              <p className="text-xs text-[#64737A] mt-0.5 truncate">
                {visit.patientName} · {isEn ? visit.hospitalEn : visit.hospitalNe}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label={isEn ? 'Close' : 'बन्द गर्नुहोस्'}
            className="p-2 rounded-xl text-[#687880] hover:text-[#1E2629] hover:bg-[#EFEFE9] transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {/* Meeting Point Context Strip */}
          <div className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] flex items-center gap-2 text-xs text-[#3C4B52]">
            <MapPin className="w-3.5 h-3.5 text-[#075D30] shrink-0" aria-hidden="true" />
            <span className="truncate">
              <strong className="font-semibold text-[#1E2629]">
                {isEn ? 'Gate:' : 'भेट्ने स्थान:'}
              </strong>{' '}
              {visit.meetingPoint}
            </span>
          </div>

          <p className="text-xs text-[#526066] leading-relaxed">
            {isEn
              ? 'Ask the patient at the hospital entrance for their 4-digit MediVault Gate Handshake Code to confirm you have met safely.'
              : 'सुरक्षित रूपमा भेट भएको पुष्टि गर्न अस्पताल गेटमा बिरामीको स्क्रिनमा देखिएको ४-अंकको कोड मागेर तल राख्नुहोस्।'}
          </p>

          {/* 4 Individual High-Contrast PIN Inputs */}
          <div className="flex items-center justify-center gap-3">
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={4}
                aria-label={isEn ? `Gate code digit ${index + 1}` : `गेट कोड अंक ${index + 1}`}
                value={digit}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-14 h-[58px] text-center text-2xl font-bold tabular-nums rounded-xl border-2 border-[#D4DDD7] bg-[#FCFDFC] text-[#1E2629] focus:outline-none focus:border-[#075D30] focus:bg-white focus:ring-2 focus:ring-[#075D30]/20 transition-all"
              />
            ))}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#FDF2F2] border border-[#EBCACA] text-[#A83232] text-xs flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-snug">{errorMessage}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 h-12 rounded-xl text-xs font-medium text-[#5C6B72] hover:bg-[#F3F5F1] transition-colors"
            >
              {isEn ? 'Cancel' : 'रद्द'}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || combinedCode.length !== 4}
              className="flex-1 inline-flex items-center justify-center gap-2 h-12 rounded-xl text-sm font-semibold text-white bg-[#075D30] hover:bg-[#054A26] disabled:opacity-50 transition-colors shadow-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isEn ? 'Verifying...' : 'रुजु हुँदैछ...'}</span>
                </>
              ) : (
                <span>{isEn ? 'Confirm Gate Handshake' : 'गेट भेट पुष्टि गर्नुहोस्'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
