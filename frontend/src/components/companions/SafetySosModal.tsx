// frontend/src/components/companions/SafetySosModal.tsx
// MediVault AI — Live Visit Nepal Safety & SOS Toolkit (100 Police, 102 Ambulance, 1145 Helpline & Auto-Suspend)

import React, { useState, useEffect } from 'react';
import {
  X,
  PhoneCall,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Copy,
} from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { CompanionVisit, SafetyIncidentResult } from '../../types/companions';
import { NEPAL_EMERGENCY_NUMBERS } from '../../data/nepalLocations';

interface SafetySosModalProps {
  visit: CompanionVisit | null;
  language: DashboardLanguage;
  onClose: () => void;
  onTriggerSos: (visit: CompanionVisit, reason: string) => Promise<SafetyIncidentResult>;
}

export const SafetySosModal: React.FC<SafetySosModalProps> = ({
  visit,
  language,
  onClose,
  onTriggerSos,
}) => {
  const isEn = language === 'en';
  const [reason, setReason] = useState('');
  const [isTriggering, setIsTriggering] = useState(false);
  const [result, setResult] = useState<SafetyIncidentResult | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (visit) {
      setReason('');
      setIsTriggering(false);
      setResult(null);
      setCopied(false);
    }
  }, [visit]);

  if (!visit) return null;

  const handleEmergencyEnd = async () => {
    setIsTriggering(true);
    try {
      const res = await onTriggerSos(
        visit,
        reason.trim() || 'Emergency SOS triggered during hospital companion visit.'
      );
      setResult(res);
    } finally {
      setIsTriggering(false);
    }
  };

  const handleCopyEvidence = () => {
    if (!result) return;
    const ev = result.policeEvidenceSummary;
    const text = `MediVault AI Safety Incident ${ev.referenceId}\nCompanion: ${ev.companionName} (${ev.companionBadgeCode || 'Unassigned'})\nHospital: ${ev.hospitalEn} (${ev.meetingPoint})\nDate: ${ev.visitDate}\nNepal Police: 100 | Ambulance: 102`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 bg-[#16201B]/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-modal-title"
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
              <h3 id="sos-modal-title" className="text-[15.5px] font-bold text-[#7F1D1D]">
                {isEn ? 'Safety & Emergency SOS' : 'सुरक्षा र आपतकालीन SOS'}
              </h3>
              <p className="text-xs text-[#882B2B]">
                {isEn ? visit.hospitalEn : visit.hospitalNe}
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
          {/* 24/7 Nepal Emergency Direct Dialers */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64737A]">
              {isEn ? 'Nepal 24/7 Emergency Helplines' : 'नेपाल २४/७ आपतकालीन नम्बरहरू'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <a
                href={`tel:${NEPAL_EMERGENCY_NUMBERS.police}`}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#A83232] hover:bg-[#8E2828] text-white text-center transition-colors"
              >
                <PhoneCall className="w-4 h-4 mb-1" />
                <span className="text-sm font-bold tabular-nums">100</span>
                <span className="text-[10.5px] opacity-90">{isEn ? 'Police' : 'प्रहरी'}</span>
              </a>

              <a
                href={`tel:${NEPAL_EMERGENCY_NUMBERS.ambulance}`}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-[#FAF9F5] border border-[#DCE2DC] hover:border-[#A83232] text-[#1E2629] text-center transition-colors"
              >
                <PhoneCall className="w-4 h-4 mb-1 text-[#A83232]" />
                <span className="text-sm font-bold tabular-nums">102</span>
                <span className="text-[10.5px] text-[#526066]">
                  {isEn ? 'Ambulance' : 'एम्बुलेन्स'}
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

          {result ? (
            <div className="p-4 rounded-xl bg-[#FDF2F2] border border-[#EBCACA] space-y-2.5 text-xs">
              <div className="flex items-center gap-2 font-bold text-[#7F1D1D]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {isEn
                    ? 'SOS Logged & Companion Account Auto-Frozen'
                    : 'SOS दर्ता भयो र सहयोगी खाता तुरुन्त निलम्बन गरियो'}
                </span>
              </div>
              <p className="text-[#5C2626] leading-relaxed">
                {isEn
                  ? 'The visit has been cancelled, the companion is immediately blocked from accepting any future visits, and your verified identity dossier is ready for Nepal Police (100).'
                  : 'भेट रद्द गरिएको छ, सहयोगीको खाता तुरुन्त रोक्का गरिएको छ, र नेपाल प्रहरी (१००) का लागि प्रमाण विवरण तयार छ।'}
              </p>
              <div className="p-3 rounded-lg bg-white border border-[#EBCACA] space-y-1 text-[11.5px] text-[#1E2629] tabular-nums">
                <p>
                  <strong>Ref:</strong> {result.policeEvidenceSummary.referenceId}
                </p>
                <p>
                  <strong>Companion:</strong> {result.policeEvidenceSummary.companionName}{' '}
                  {result.policeEvidenceSummary.companionBadgeCode
                    ? `(${result.policeEvidenceSummary.companionBadgeCode})`
                    : ''}
                </p>
                <p>
                  <strong>Hospital:</strong> {result.policeEvidenceSummary.hospitalEn}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyEvidence}
                className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-white border border-[#D4DDD7] text-xs font-semibold text-[#1E2629] hover:bg-[#FAF9F5]"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? (isEn ? 'Copied!' : 'कपी भयो!') : isEn ? 'Copy Police Summary' : 'प्रहरी विवरण कपी गर्नुहोस्'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-2 border-t border-[#EEF1EC]">
              <div className="flex items-start gap-2 text-xs text-[#526066]">
                <AlertTriangle className="w-4 h-4 text-[#A83232] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {isEn
                    ? 'If you feel unsafe, lost valuables, or the companion went out of contact, trigger SOS below to immediately freeze their account and generate a Police Evidence Summary.'
                    : 'असुरक्षित महसुस भएमा, सामान हराएमा वा सहयोगी सम्पर्कविहीन भएमा तल SOS थिच्नुहोस् — खाता तुरुन्त रोक्का हुनेछ।'}
                </p>
              </div>

              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={
                  isEn
                    ? 'Optional quick note (e.g. companion left early / unsafe behavior)'
                    : 'छोटो विवरण (ऐच्छिक)'
                }
                className="w-full px-3 h-10 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] focus:outline-none focus:border-[#A83232]"
              />

              <button
                type="button"
                disabled={isTriggering}
                onClick={() => {
                  void handleEmergencyEnd();
                }}
                className="w-full h-11 rounded-xl bg-[#A83232] hover:bg-[#8E2828] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                {isTriggering ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldAlert className="w-4 h-4" />
                )}
                <span>
                  {isEn
                    ? 'End Visit & Freeze Companion Account (SOS)'
                    : 'भेट रद्द गरी सहयोगी खाता रोक्का गर्नुहोस् (SOS)'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
