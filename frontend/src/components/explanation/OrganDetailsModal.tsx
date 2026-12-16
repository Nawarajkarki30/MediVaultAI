// frontend/src/components/explanation/OrganDetailsModal.tsx
// MediVault AI — Screen 02: Organ Anatomical & Clinical Details Modal

import React, { useEffect, useRef } from 'react';
import { X, Layers, CheckCircle2, AlertCircle } from 'lucide-react';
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

  // Close on Escape key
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="organ-modal-title"
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden space-y-5 p-6 sm:p-7"
      >
        {/* Header Row */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center border shadow-xs"
              style={{
                backgroundColor: `${organ.colorHighlight}15`,
                borderColor: `${organ.colorHighlight}40`,
                color: organ.colorHighlight,
              }}
            >
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h3 id="organ-modal-title" className="text-lg font-bold text-slate-900">
                {language === 'en' ? organ.nameEn : organ.nameNe}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {language === 'en' ? organ.subtitleEn : organ.subtitleNe}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors focus:ring-2 focus:ring-brand-500"
            aria-label="Close organ details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Anatomical Overview */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {language === 'en' ? 'What It Does in Your Body' : 'शरीरमा यसको काम के हो?'}
          </h4>
          <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60">
            {language === 'en' ? organ.descriptionEn : organ.descriptionNe}
          </p>
        </div>

        {/* Biological Role */}
        <div className="space-y-1.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {language === 'en' ? 'Core Biological Role' : 'मुख्य जैविक भूमिका'}
          </h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            {language === 'en' ? organ.biologicalRoleEn : organ.biologicalRoleNe}
          </p>
        </div>

        {/* Common Clinical Tests */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {language === 'en' ? 'Tests Evaluating This Organ' : 'यस अङ्गसँग सम्बन्धित परीक्षणहरू'}
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {(language === 'en' ? organ.relatedTestsEn : organ.relatedTestsNe).map(
              (testName, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3 h-3 text-blue-600" />
                  {testName}
                </span>
              )
            )}
          </div>
        </div>

        {/* Highlighting Safety Clarification */}
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-start gap-3 text-amber-900 text-xs">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="leading-relaxed font-medium">
              {language === 'en'
                ? 'Educational Note: Highlighting this organ indicates that the laboratory test in your report measures its physiological functions. Highlighting does not signify illness, damage, or disease.'
                : 'शैक्षिक जानकारी: यो अङ्ग चिन्हित हुनुको अर्थ तपाईंको रिपोर्टमा भएका परीक्षणहरू यसका कार्यहरूसँग सम्बन्धित छन् भन्ने मात्र हो। यसले कुनै रोग वा खराबी भएको संकेत गर्दैन।'}
            </p>
            <p className="text-[11px] text-amber-800/90 leading-relaxed">
              {language === 'en'
                ? 'Model Limitation: This 3D representation is a simplified educational guide. It is strictly non-diagnostic and not an individualized radiological or surgical reconstruction.'
                : 'मोडल सीमा: यो ३D दृश्य एक सरलीकृत शैक्षिक गाइड हो। यो पूर्ण रूपमा गैर-निदानात्मक हो र व्यक्तिगत शल्यक्रिया वा रेडियोलोजिकल पुनर्निर्माण होइन।'}
            </p>
          </div>
        </div>

        {/* Footer Close */}
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors focus:ring-2 focus:ring-brand-500"
          >
            {language === 'en' ? 'Close Details' : 'बन्द गर्नुहोस्'}
          </button>
        </div>
      </div>
    </div>
  );
};
