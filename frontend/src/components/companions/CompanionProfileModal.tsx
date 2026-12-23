// frontend/src/components/companions/CompanionProfileModal.tsx
// MediVault AI — Verified Companion Credentials & Non-Medical Scope Sheet

import React, { useEffect } from 'react';
import { X, ShieldCheck, CheckCircle2, Ban, MapPin, Globe } from 'lucide-react';
import { HospitalCompanion } from '../../types/companions';
import { NON_MEDICAL_SCOPE, SUPPORT_NEED_LABELS } from '../../data/demoCompanions';

interface CompanionProfileModalProps {
  companion: HospitalCompanion | null;
  isOpen: boolean;
  onClose: () => void;
  onRequestVisit: (companion: HospitalCompanion) => void;
  language: 'en' | 'ne';
}

export const CompanionProfileModal: React.FC<CompanionProfileModalProps> = ({
  companion,
  isOpen,
  onClose,
  onRequestVisit,
  language,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen || !companion) return null;

  const isEn = language === 'en';

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 bg-[#16201B]/45 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="companion-profile-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg max-h-[88vh] flex flex-col bg-white rounded-t-3xl sm:rounded-3xl border border-[#E5E9E4] shadow-2xl overflow-hidden">
        {/* Scrollable Sheet Body */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-5 flex-1">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-semibold shrink-0"
              style={{ backgroundColor: companion.avatarBg, color: companion.avatarText }}
              aria-hidden="true"
            >
              {companion.initials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="companion-profile-title"
                  className="text-lg font-semibold text-[#1E2629] truncate"
                >
                  {isEn ? companion.nameEn : companion.nameNe}
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EAF4EE] text-[#075D30] text-[11px] font-semibold">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{isEn ? 'ID Verified' : 'पहिचान प्रमाणित'}</span>
                </span>
              </div>
              <p className="text-xs text-[#64737A] mt-0.5 tabular-nums">
                {companion.badgeCode ? `${companion.badgeCode} · ` : ''}
                {isEn ? companion.cityEn : companion.cityNe} ·{' '}
                {isEn
                  ? `${companion.completedVisits} completed visits · Rs. ${companion.fixedFeeNpr || 500}/visit`
                  : `${companion.completedVisits} सफल अस्पताल साथ · रू ${companion.fixedFeeNpr || 500}/भेट`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close companion profile' : 'प्रोफाइल बन्द गर्नुहोस्'}
            className="w-9 h-9 rounded-full bg-[#FAF9F5] hover:bg-[#EFEFE9] text-[#64737A] hover:text-[#1E2629] flex items-center justify-center shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Bio & Logistics Meta */}
        <div className="space-y-3 text-xs">
          <p className="text-[#4B5B62] leading-relaxed">
            {isEn ? companion.bioEn : companion.bioNe}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E9E4]">
            <div className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#075D30] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1E2629]">
                  {isEn ? 'Familiar hospitals' : 'परिचित अस्पतालहरू'}
                </p>
                <p className="text-[#526066] mt-0.5">
                  {(isEn ? companion.familiarHospitalsEn : companion.familiarHospitalsNe).join(
                    ', '
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Globe className="w-3.5 h-3.5 text-[#075D30] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1E2629]">
                  {isEn ? 'Languages spoken' : 'बोलिने भाषाहरू'}
                </p>
                <p className="text-[#526066] mt-0.5">
                  {(isEn ? companion.languagesEn : companion.languagesNe).join(', ')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Support Tags */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-[#526066]">
            {isEn ? 'Hospital support areas' : 'सहयोग गर्ने क्षेत्रहरू'}
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {companion.supportSkills.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 rounded-full bg-[#F3F8F5] border border-[#D4E6DC] text-[#075D30] text-[11px] font-medium"
              >
                {isEn ? SUPPORT_NEED_LABELS[skill].en : SUPPORT_NEED_LABELS[skill].ne}
              </span>
            ))}
          </div>
        </div>

        {/* Verification Credentials */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-[#526066]">
            {isEn ? 'Safety & identity checks' : 'सुरक्षा र पहिचान प्रमाणीकरण'}
          </h4>
          <ul className="space-y-1.5 text-xs text-[#35444A]">
            {(isEn ? companion.credentialsEn : companion.credentialsNe).map((cred, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#075D30] shrink-0" />
                <span>{cred}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Explicit Non-Medical Boundary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3.5 rounded-2xl bg-[#F3F8F5] border border-[#D4E6DC] space-y-1.5 text-[11.5px]">
            <p className="font-semibold text-[#075D30]">
              {isEn ? 'Can help with' : 'सहयोग गर्ने कामहरू'}
            </p>
            <ul className="space-y-1 text-[#2E463B]">
              {(isEn ? NON_MEDICAL_SCOPE.canHelpEn : NON_MEDICAL_SCOPE.canHelpNe).map((item, i) => (
                <li key={i}>· {item}</li>
              ))}
            </ul>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E9E4] space-y-1.5 text-[11.5px]">
            <p className="font-semibold text-[#526066] flex items-center gap-1.5">
              <Ban className="w-3.5 h-3.5 text-[#A83232]" />
              <span>{isEn ? 'Does not provide' : 'नगर्ने कामहरू'}</span>
            </p>
            <ul className="space-y-1 text-[#526066]">
              {(isEn
                ? NON_MEDICAL_SCOPE.doesNotProvideEn
                : NON_MEDICAL_SCOPE.doesNotProvideNe
              ).map((item, i) => (
                <li key={i}>· {item}</li>
              ))}
            </ul>
          </div>
        </div>

        </div>

        {/* Sticky Bottom Actions (Always 1-Tap Reachable on Mobile) */}
        <div className="px-5 py-3.5 sm:px-6 border-t border-[#ECEFE9] bg-white flex flex-col-reverse sm:flex-row sm:justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-full border border-[#DCE2DC] text-xs font-semibold text-[#526066] hover:text-[#1E2629] hover:bg-[#FAF9F5] transition-colors"
          >
            {isEn ? 'Close' : 'बन्द गर्नुहोस्'}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestVisit(companion);
            }}
            className="px-5 py-2.5 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors"
          >
            {isEn ? 'Request This Companion' : 'यो सहयोगी अनुरोध गर्नुहोस्'}
          </button>
        </div>
      </div>
    </div>
  );
};
