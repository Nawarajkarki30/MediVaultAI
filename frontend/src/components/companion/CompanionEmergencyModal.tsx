// frontend/src/components/companion/CompanionEmergencyModal.tsx
// MediVault AI — Companion-Side Active Visit Emergency Sheet (102 Ambulance, 100 Police, 1145 Women's Helpline)

import React, { useState, useEffect } from 'react';
import {
  X,
  PhoneCall,
  ShieldAlert,
  CheckCircle2,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import {
  CompanionAssignedVisit,
  CompanionEmergencyReason,
  CompanionEmergencyAlertResult,
} from '../../services/companionPortal.api';
import { NEPAL_EMERGENCY_NUMBERS } from '../../data/nepalLocations';

interface CompanionEmergencyModalProps {
  visit: CompanionAssignedVisit | null;
  language: DashboardLanguage;
  onClose: () => void;
  onSubmitAlert: (
    visit: CompanionAssignedVisit,
    reason: CompanionEmergencyReason,
    note: string
  ) => Promise<CompanionEmergencyAlertResult>;
}

const REASONS: Array<{ id: CompanionEmergencyReason; en: string; ne: string }> = [
  {
    id: 'PATIENT_MEDICAL_EMERGENCY',
    en: 'Patient fainted or needs urgent medical help',
    ne: 'बिरामी बेहोस भएमा वा तत्काल स्वास्थ्य सहायता चाहिएमा',
  },
  {
    id: 'COMPANION_UNSAFE',
    en: 'I feel unsafe or need immediate Trust & Safety help',
    ne: 'मलाई असुरक्षित महसुस भयो वा सुरक्षा सहयोग चाहियो',
  },
  {
    id: 'PATIENT_NO_SHOW',
    en: 'Patient unreachable at hospital gate',
    ne: 'बिरामी अस्पताल गेटमा सम्पर्कविहीन',
  },
];

export const CompanionEmergencyModal: React.FC<CompanionEmergencyModalProps> = ({
  visit,
  language,
  onClose,
  onSubmitAlert,
}) => {
  const isEn = language === 'en';
  const [reason, setReason] = useState<CompanionEmergencyReason>('PATIENT_MEDICAL_EMERGENCY');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<CompanionEmergencyAlertResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visit) {
      setReason('PATIENT_MEDICAL_EMERGENCY');
      setNote('');
      setIsSubmitting(false);
      setResult(null);
      setError(null);
    }
  }, [visit]);

  if (!visit) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await onSubmitAlert(visit, reason, note.trim());
      setResult(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Could not log emergency alert. Please call 102 or 100 directly.'
            : 'आपतकालीन सूचना दर्ता गर्न सकिएन। कृपया सिधै १०२ वा १०० मा कल गर्नुहोस्।'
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
      aria-labelledby="companion-emergency-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#EBCACA] overflow-hidden z-10 pb-[env(safe-area-inset-bottom)]">
        <div className="sm:hidden pt-2.5 flex justify-center" aria-hidden="true">
          <span className="w-9 h-1 rounded-full bg-[#EBCACA]" />
        </div>

        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#F3D8D8] bg-[#FDF6F6]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#A83232] text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3 id="companion-emergency-title" className="text-[15.5px] font-bold text-[#7F1D1D]">
                {isEn ? 'Visit Emergency & Safety' : 'भ्रमण आपतकालीन सहायता'}
              </h3>
              <p className="text-xs text-[#882B2B]">
                {visit.patientName} · {isEn ? visit.hospitalEn : visit.hospitalNe}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'बन्द गर्नुहोस्'}
            className="p-2 rounded-xl text-[#882B2B] hover:bg-[#F7E4E4]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* 1-Tap Nepal Emergency Dialers (102 Ambulance Primary for Patient Collapse) */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64737A]">
              {isEn ? 'Nepal 24/7 Emergency Dial' : 'नेपाल २४/७ आपतकालीन कल'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <a
                href={`tel:${NEPAL_EMERGENCY_NUMBERS.ambulance}`}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#A83232] hover:bg-[#8E2828] text-white text-center transition-colors"
              >
                <PhoneCall className="w-4 h-4 mb-1" />
                <span className="text-sm font-bold tabular-nums">102</span>
                <span className="text-[10.5px] opacity-95">
                  {isEn ? 'Ambulance' : 'एम्बुलेन्स'}
                </span>
              </a>

              <a
                href={`tel:${NEPAL_EMERGENCY_NUMBERS.police}`}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#FAF9F5] border border-[#DCE2DC] hover:border-[#A83232] text-[#1E2629] text-center transition-colors"
              >
                <PhoneCall className="w-4 h-4 mb-1 text-[#A83232]" />
                <span className="text-sm font-bold tabular-nums">100</span>
                <span className="text-[10.5px] text-[#526066]">
                  {isEn ? 'Police' : 'प्रहरी'}
                </span>
              </a>

              <a
                href={`tel:${NEPAL_EMERGENCY_NUMBERS.womenSeniorHelpline}`}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#FAF9F5] border border-[#DCE2DC] hover:border-[#A83232] text-[#1E2629] text-center transition-colors"
              >
                <PhoneCall className="w-4 h-4 mb-1 text-[#A83232]" />
                <span className="text-sm font-bold tabular-nums">1145</span>
                <span className="text-[10px] leading-tight text-[#526066]">
                  {isEn ? "Women's Helpline" : 'महिला हेल्पलाइन'}
                </span>
              </a>
            </div>
          </div>

          {visit.patientContactPhone && (
            <a
              href={`tel:${visit.patientContactPhone.replace(/\s+/g, '')}`}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3F8F5] border border-[#CBE2D4] text-xs font-semibold text-[#075D30] hover:bg-[#E5F2EA] flex items-center justify-between gap-2 transition-colors"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {isEn
                    ? `Call Family Contact${visit.patientEmergencyContactName ? ` (${visit.patientEmergencyContactName})` : ''}`
                    : `परिवारलाई कल गर्नुहोस्${visit.patientEmergencyContactName ? ` (${visit.patientEmergencyContactName})` : ''}`}
                </span>
              </span>
              <span className="tabular-nums shrink-0">{visit.patientContactPhone}</span>
            </a>
          )}

          {result ? (
            <div className="p-4 rounded-xl bg-[#FDF2F2] border border-[#EBCACA] space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-[#7F1D1D]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {isEn ? 'Emergency Alert Logged' : 'आपतकालीन सूचना दर्ता भयो'}
                </span>
              </div>
              <p className="text-[#5C2626] leading-relaxed">
                {isEn
                  ? 'MediVault Trust & Safety has recorded this incident with timestamp. Alert hospital staff nearby or dial 102 / 100 immediately if urgent.'
                  : 'मेडिभल्ट सुरक्षा टोलीमा समयसहित यो सूचना दर्ता भएको छ। तत्काल सहायताका लागि अस्पताल कर्मचारी वा १०२ / १०० मा सम्पर्क गर्नुहोस्।'}
              </p>
              <p className="font-mono text-[11px] font-semibold text-[#1E2629] bg-white px-2.5 py-1.5 rounded-lg border border-[#EBCACA]">
                Ref: {result.referenceCode}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 pt-2 border-t border-[#EEF1EC]">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64737A]">
                {isEn ? 'Log Incident With MediVault Safety' : 'मेडिभल्ट सुरक्षामा सूचना दर्ता'}
              </p>

              <div className="space-y-1.5">
                {REASONS.map((item) => (
                  <label
                    key={item.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                      reason === item.id
                        ? 'bg-[#FDF6F6] border-[#E0B3B3] text-[#1E2629] font-medium'
                        : 'bg-[#FAF9F5] border-[#E5E9E4] text-[#526066]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="companion-emergency-reason"
                      checked={reason === item.id}
                      onChange={() => setReason(item.id)}
                      className="mt-0.5 accent-[#A83232]"
                    />
                    <span>{isEn ? item.en : item.ne}</span>
                  </label>
                ))}
              </div>

              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  isEn
                    ? 'Brief note (e.g. near OPD counter 2, called nurse)'
                    : 'छोटो विवरण (जस्तै: ओपीडी काउन्टर २ नजिक)'
                }
                className="w-full px-3 h-10 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] focus:outline-none focus:border-[#A83232]"
              />

              {error && (
                <div className="flex items-start gap-2 text-xs text-[#A83232]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 rounded-xl bg-[#A83232] hover:bg-[#8E2828] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldAlert className="w-4 h-4" />
                )}
                <span>
                  {isEn ? 'Log Emergency Alert' : 'आपतकालीन सूचना पठाउनुहोस्'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
