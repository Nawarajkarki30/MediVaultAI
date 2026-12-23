// frontend/src/components/companion/SafeReturnModal.tsx
// MediVault AI — Mandatory Post-Visit Safe Return & Non-Medical Wrap-Up Sheet

import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { CompanionAssignedVisit } from '../../services/companionPortal.api';

interface SafeReturnModalProps {
  visit: CompanionAssignedVisit | null;
  language: DashboardLanguage;
  onClose: () => void;
  onConfirmComplete: (visitId: string) => Promise<void>;
}

export const SafeReturnModal: React.FC<SafeReturnModalProps> = ({
  visit,
  language,
  onClose,
  onConfirmComplete,
}) => {
  const isEn = language === 'en';
  const [safeHandoff, setSafeHandoff] = useState(false);
  const [nonMedicalOnly, setNonMedicalOnly] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (visit) {
      setSafeHandoff(false);
      setNonMedicalOnly(false);
      setIsSubmitting(false);
      setErrorMsg(null);
    }
  }, [visit]);

  if (!visit) return null;

  const canComplete = safeHandoff && nonMedicalOnly && !isSubmitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canComplete) return;

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await onConfirmComplete(visit.id);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Unable to complete visit right now.'
            : 'अहिले भ्रमण पूरा गर्न सकिएन।'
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
      aria-labelledby="safe-return-title"
    >
      <div
        className="fixed inset-0"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
        aria-hidden="true"
      />

      <div className="relative w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E5E9E4] overflow-hidden z-10 pb-[env(safe-area-inset-bottom)]">
        <div className="sm:hidden pt-2.5 flex justify-center" aria-hidden="true">
          <span className="w-9 h-1 rounded-full bg-[#DCE2DC]" />
        </div>

        <div className="flex items-start justify-between gap-3 px-5 sm:px-6 py-4 border-b border-[#EEF1ED] bg-[#FAF9F5]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#EBF4EE] border border-[#D4E6DA] text-[#075D30] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 id="safe-return-title" className="text-[15.5px] font-bold text-[#1E2629]">
                {isEn ? 'Confirm Safe Return' : 'सुरक्षित फिर्ती पुष्टि गर्नुहोस्'}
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

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <p className="text-xs text-[#526066] leading-relaxed">
            {isEn
              ? 'Before closing this accompaniment visit, please confirm both safety checks below.'
              : 'यो अस्पताल सहयोग भ्रमण पूरा गर्नुअघि कृपया तलका दुवै सुरक्षा बुँदा पुष्टि गर्नुहोस्।'}
          </p>

          <div className="space-y-2.5">
            <label className="flex items-start gap-3 p-3.5 rounded-xl border border-[#E5E9E4] bg-[#FAF9F5] cursor-pointer hover:border-[#BFD6C6] transition-colors">
              <input
                type="checkbox"
                checked={safeHandoff}
                onChange={(e) => setSafeHandoff(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-[#B8C7BE] text-[#075D30] focus:ring-[#075D30]"
              />
              <span className="text-xs text-[#1E2629] leading-relaxed">
                {isEn
                  ? 'Patient has safely reached the hospital exit, pickup transport, or family member.'
                  : 'बिरामी सुरक्षित रूपमा अस्पतालको निकास, सवारी साधन वा परिवारसँग पुगिसक्नुभएको छ।'}
              </span>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-xl border border-[#E5E9E4] bg-[#FAF9F5] cursor-pointer hover:border-[#BFD6C6] transition-colors">
              <input
                type="checkbox"
                checked={nonMedicalOnly}
                onChange={(e) => setNonMedicalOnly(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-[#B8C7BE] text-[#075D30] focus:ring-[#075D30]"
              />
              <span className="text-xs text-[#1E2629] leading-relaxed">
                {isEn
                  ? 'I provided non-medical hospital navigation only and gave zero clinical or medication advice.'
                  : 'मैले गैर-चिकित्सकीय अस्पताल सहयोग मात्र गरें र कुनै चिकित्सकीय वा औषधि सल्लाह दिइनँ।'}
              </span>
            </label>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#FDF2F2] border border-[#EBCACA] text-[#A83232] text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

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
              disabled={!canComplete}
              className="flex-1 inline-flex items-center justify-center gap-2 h-12 rounded-xl text-sm font-semibold text-white bg-[#075D30] hover:bg-[#054A26] disabled:opacity-50 transition-colors shadow-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isEn ? 'Completing...' : 'पूरा हुँदैछ...'}</span>
                </>
              ) : (
                <span>{isEn ? 'Complete Visit' : 'भ्रमण पूरा गर्नुहोस्'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
