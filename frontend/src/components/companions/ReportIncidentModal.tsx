// frontend/src/components/companions/ReportIncidentModal.tsx
// MediVault AI — Structured Companion Misconduct / Theft / Out-of-Contact Reporting Sheet

import React, { useState, useEffect } from 'react';
import { X, Flag, CheckCircle2, Loader2, AlertCircle, ShieldAlert } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import {
  CompanionVisit,
  CompanionIncidentCategory,
  SafetyIncidentResult,
} from '../../types/companions';

interface ReportIncidentModalProps {
  visit: CompanionVisit | null;
  language: DashboardLanguage;
  onClose: () => void;
  onSubmitReport: (
    visit: CompanionVisit,
    payload: {
      category: CompanionIncidentCategory;
      description: string;
      blockCompanion: boolean;
    }
  ) => Promise<SafetyIncidentResult>;
}

const INCIDENT_CATEGORIES: Array<{
  id: CompanionIncidentCategory;
  en: string;
  ne: string;
  critical?: boolean;
}> = [
  {
    id: 'THEFT_OR_MISSING_VALUABLES',
    en: 'Theft / missing wallet or valuables',
    ne: 'चोरी / पर्स वा सामान हराएको',
    critical: true,
  },
  {
    id: 'WENT_OUT_OF_CONTACT',
    en: 'Companion went out of contact / disappeared',
    ne: 'सहयोगी सम्पर्कविहीन भएको',
    critical: true,
  },
  {
    id: 'PHYSICAL_OR_VERBAL_THREAT',
    en: 'Unsafe, harassing, or threatening behavior',
    ne: 'असुरक्षित वा दुर्व्यवहारजन्य आचरण',
    critical: true,
  },
  {
    id: 'ABANDONED_PATIENT',
    en: 'Left patient alone before safe return',
    ne: 'बिरामीलाई अस्पतालमा एक्लै छोडेको',
    critical: true,
  },
  {
    id: 'FINANCIAL_FRAUD_OR_COERCION',
    en: 'Demanded extra cash or touched ATM/cards',
    ne: 'थप नगद मागेको वा एटीएम/पैसा छोएको',
    critical: true,
  },
  {
    id: 'UNAUTHORIZED_MEDICAL_ADVICE',
    en: 'Gave unauthorized medical or medicine advice',
    ne: 'चिकित्सकीय वा औषधि सल्लाह दिएको',
  },
  {
    id: 'PRIVACY_BOUNDARY_VIOLATION',
    en: 'Asked to view/photo private medical reports',
    ne: 'निजी मेडिकल रिपोर्ट हेर्न वा फोटो खिच्न खोजेको',
  },
  {
    id: 'LATE_OR_NO_SHOW',
    en: 'Arrived late or did not show up at gate',
    ne: 'ढिलो आएको वा गेटमा नआएको',
  },
];

export const ReportIncidentModal: React.FC<ReportIncidentModalProps> = ({
  visit,
  language,
  onClose,
  onSubmitReport,
}) => {
  const isEn = language === 'en';
  const [category, setCategory] = useState<CompanionIncidentCategory>('THEFT_OR_MISSING_VALUABLES');
  const [description, setDescription] = useState('');
  const [blockCompanion, setBlockCompanion] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SafetyIncidentResult | null>(null);

  useEffect(() => {
    if (visit) {
      setCategory('THEFT_OR_MISSING_VALUABLES');
      setDescription('');
      setBlockCompanion(true);
      setIsSubmitting(false);
      setErrorMsg(null);
      setResult(null);
    }
  }, [visit]);

  if (!visit) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (description.trim().length < 8) {
      setErrorMsg(
        isEn
          ? 'Please describe briefly what happened (at least 8 characters).'
          : 'कृपया के भयो छोटो विवरण लेख्नुहोस् (कम्तीमा ८ अक्षर)।'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await onSubmitReport(visit, {
        category,
        description: description.trim(),
        blockCompanion,
      });
      setResult(res);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit incident report right now.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 bg-[#16201B]/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-incident-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E5E9E4] overflow-hidden z-10 max-h-[90vh] flex flex-col pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#EEF1EC] bg-[#FAF9F5]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FDF2F2] border border-[#EBCACA] text-[#A83232] flex items-center justify-center shrink-0">
              <Flag className="w-4 h-4" />
            </div>
            <div>
              <h3 id="report-incident-title" className="text-[15.5px] font-bold text-[#1E2629]">
                {isEn ? 'Report Misconduct or Safety Issue' : 'दुर्व्यवहार वा सुरक्षा उजुरी'}
              </h3>
              <p className="text-xs text-[#64737A]">
                {isEn ? visit.companionNameEn : visit.companionNameNe} ·{' '}
                {isEn ? visit.hospitalEn : visit.hospitalNe}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'बन्द गर्नुहोस्'}
            className="p-2 rounded-xl text-[#687880] hover:bg-[#EFEFE9]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto">
          {result ? (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-[#F3FAF5] border border-[#CFE3D6] text-[#075D30] space-y-1.5">
                <p className="font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {result.autoSuspendedCompanion
                      ? isEn
                        ? 'Report Logged — Companion Account Automatically Suspended'
                        : 'उजुरी दर्ता भयो — सहयोगी खाता स्वतः निलम्बन गरियो'
                      : isEn
                        ? 'Safety Report Logged for MediVault Review'
                        : 'सुरक्षा उजुरी मेडिभल्ट समीक्षाका लागि दर्ता भयो'}
                  </span>
                </p>
                <p className="text-[#354349] leading-relaxed">
                  {isEn
                    ? 'Verified legal identity records (Citizenship ID & OPCR clearance) remain preserved on our server for investigation and Nepal Police (100) coordination if needed.'
                    : 'आवश्यक परेमा नेपाल प्रहरी (१००) सँग समन्वय गर्न प्रमाणित परिचय विवरण सुरक्षित राखिएको छ।'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] space-y-1 tabular-nums text-[#1E2629]">
                <p>
                  <strong>Reference ID:</strong> {result.policeEvidenceSummary.referenceId}
                </p>
                <p>
                  <strong>Severity:</strong> {result.severity}
                </p>
                <p>
                  <strong>Companion ID:</strong>{' '}
                  {result.policeEvidenceSummary.companionBadgeCode || 'On file'}
                </p>
                <p>
                  <strong>Nepal Police Emergency:</strong>{' '}
                  <a href="tel:100" className="text-[#A83232] font-bold underline">
                    100
                  </a>
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full h-10 rounded-xl bg-[#075D30] text-white font-semibold"
              >
                {isEn ? 'Done' : 'सम्पन्न'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="incident-category"
                  className="block text-xs font-semibold text-[#2A3438]"
                >
                  {isEn ? 'What happened?' : 'के समस्या भयो?'}
                </label>
                <select
                  id="incident-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CompanionIncidentCategory)}
                  className="w-full h-10 px-3 rounded-xl border border-[#D4DDD7] bg-white text-xs text-[#1E2629] focus:outline-none focus:border-[#075D30]"
                >
                  {INCIDENT_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {isEn ? cat.en : cat.ne}
                    </option>
                  ))}
                </select>
                {INCIDENT_CATEGORIES.find((c) => c.id === category)?.critical && (
                  <p className="text-[11px] text-[#A83232] flex items-center gap-1 pt-0.5">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isEn
                        ? 'Critical safety report: automatically suspends this companion account immediately.'
                        : 'गम्भीर सुरक्षा उजुरी: यो सहयोगीको खाता तुरुन्त स्वतः निलम्बन हुनेछ।'}
                    </span>
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="incident-desc"
                  className="block text-xs font-semibold text-[#2A3438]"
                >
                  {isEn ? 'Details (time, place, what happened)' : 'विवरण (समय, स्थान र घटना)'}
                </label>
                <textarea
                  id="incident-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Describe what occurred so our Trust & Safety team and authorities have clear facts...'
                      : 'के भयो स्पष्ट विवरण लेख्नुहोस्...'
                  }
                  className="w-full p-3 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] focus:outline-none focus:border-[#075D30]"
                />
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] cursor-pointer text-xs text-[#354349]">
                <input
                  type="checkbox"
                  checked={blockCompanion}
                  onChange={(e) => setBlockCompanion(e.target.checked)}
                  className="mt-0.5 rounded accent-[#075D30]"
                />
                <span>
                  {isEn
                    ? 'Never match me with this companion again'
                    : 'मलाई यो सहयोगीसँग कहिल्यै नजोड्नुहोस्'}
                </span>
              </label>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-[#FDF2F2] border border-[#EBCACA] text-[#A83232] text-xs flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 h-10 rounded-xl text-xs font-medium text-[#5C6B72] hover:bg-[#F3F5F1]"
                >
                  {isEn ? 'Cancel' : 'रद्द'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 h-10 rounded-xl bg-[#A83232] hover:bg-[#8E2828] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isEn ? 'Submit Safety Report' : 'सुरक्षा उजुरी पठाउनुहोस्'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
