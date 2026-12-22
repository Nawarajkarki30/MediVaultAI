// frontend/src/components/explanation/OrganDetailsModal.tsx
// MediVault AI — Screen 02: Warm Editorial Organ Details Sheet (Mobile Bottom Sheet / Desktop Dialog)

import React, { useEffect, useRef } from 'react';
import { X, CheckCircle2, ShieldCheck } from 'lucide-react';
import { OrganMetadata } from '../../types/explanation';

interface OrganDetailsModalProps {
  organ: OrganMetadata | null;
  isOpen: boolean;
  onClose: () => void;
  language: 'en' | 'ne';
}

export const OrganDetailsModal: React.FC<OrganDetailsModalProps> = ({
  organ,
  isOpen,
  onClose,
  language,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !organ) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#1E2629]/45 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="organ-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="relative w-full sm:max-w-lg max-h-[88vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#E5E9E4] p-5 sm:p-6 space-y-5"
      >
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: `${organ.colorHighlight}16`,
                borderColor: `${organ.colorHighlight}40`,
              }}
              aria-hidden="true"
            >
              <span
                className="w-3.5 h-3.5 rounded-full"
                style={{ backgroundColor: organ.colorHighlight }}
              />
            </div>
            <div className="min-w-0">
              <h3 id="organ-modal-title" className="text-lg font-semibold text-[#1E2629] truncate">
                {language === 'en' ? organ.nameEn : organ.nameNe}
              </h3>
              <p className="text-xs text-[#64737A]">
                {language === 'en' ? organ.subtitleEn : organ.subtitleNe}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#FAF9F5] hover:bg-[#EFEFE9] text-[#64737A] hover:text-[#1E2629] flex items-center justify-center shrink-0 transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/40"
            aria-label="Close organ details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Plain-Language Overview */}
        <div className="space-y-1.5">
          <h4 className="text-xs font-semibold text-[#526066]">
            {language === 'en' ? 'What it does in your body' : 'शरीरमा यसको काम के हो?'}
          </h4>
          <p className="text-xs sm:text-[13px] text-[#35444A] leading-relaxed bg-[#FAF9F5] p-3.5 rounded-2xl border border-[#E5E9E4]">
            {language === 'en' ? organ.descriptionEn : organ.descriptionNe}
          </p>
        </div>

        {/* Core Biological Role */}
        <div className="space-y-1">
          <h4 className="text-xs font-semibold text-[#526066]">
            {language === 'en' ? 'Why doctors check it' : 'डाक्टरले किन जाँच गर्छन्'}
          </h4>
          <p className="text-xs text-[#526066] leading-relaxed">
            {language === 'en' ? organ.biologicalRoleEn : organ.biologicalRoleNe}
          </p>
        </div>

        {/* Common Related Tests (Calm Emerald Chips) */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-[#526066]">
            {language === 'en' ? 'Common tests for this organ' : 'यस अङ्गका मुख्य परीक्षणहरू'}
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {(language === 'en' ? organ.relatedTestsEn : organ.relatedTestsNe).map(
              (testName, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-full bg-[#F3F8F5] text-[#075D30] border border-[#D4E6DC] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  <span>{testName}</span>
                </span>
              )
            )}
          </div>
        </div>

        {/* Calm Educational Note */}
        <div className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E9E4] flex items-start gap-2.5 text-[#526066] text-xs">
          <ShieldCheck className="w-4 h-4 text-[#075D30] shrink-0 mt-0.5" />
          <div className="space-y-1 leading-relaxed">
            <p>
              {language === 'en'
                ? 'Educational Note: Highlighting this organ indicates that the laboratory test in your report measures its physiological functions. Highlighting does not signify illness, damage, or disease.'
                : 'शैक्षिक जानकारी: यो अङ्ग चिन्हित हुनुको अर्थ तपाईंको रिपोर्टमा भएका परीक्षणहरू यसका कार्यहरूसँग सम्बन्धित छन् भन्ने मात्र हो। यसले कुनै रोग वा खराबी भएको संकेत गर्दैन।'}
            </p>
            <p className="text-[11px] text-[#7D8C92]">
              {language === 'en'
                ? 'This 3D visual is a simplified educational guide — not a scan of your own body.'
                : 'यो ३D दृश्य एक सरल शैक्षिक गाइड मात्र हो — तपाईंको आफ्नै शरीरको स्क्यान होइन।'}
            </p>
          </div>
        </div>

        {/* Emerald Footer CTA */}
        <div className="pt-1 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/40"
          >
            {language === 'en' ? 'Close Details' : 'बन्द गर्नुहोस्'}
          </button>
        </div>
      </div>
    </div>
  );
};
