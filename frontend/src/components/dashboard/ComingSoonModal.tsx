import React, { useEffect, useRef } from 'react';
import { HeartHandshake, ShieldCheck, X } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface ComingSoonModalProps {
  featureName: string | null;
  onClose: () => void;
  language: DashboardLanguage;
}

export const ComingSoonModal: React.FC<ComingSoonModalProps> = ({
  featureName,
  onClose,
  language,
}) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (featureName) {
      closeButtonRef.current?.focus();
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [featureName, onClose]);

  if (!featureName) return null;

  const isCompanions =
    /companion|अस्पताल सहयोगी/i.test(featureName);

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 bg-[#16201B]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#E5E9E4] overflow-hidden z-10 flex flex-col p-6 text-left space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F3F8F5] border border-[#D4E6DC] text-[11px] font-semibold text-[#075D30]">
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Upcoming Service' : 'आगामी सेवा'}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="p-1.5 rounded-full text-[#687880] hover:text-[#1E272B] hover:bg-[#EFF5F1] transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <h3 id="coming-soon-title" className="text-lg font-semibold text-[#1E2629]">
            {featureName}
          </h3>
          <p className="text-xs sm:text-[13px] text-[#526066] leading-relaxed">
            {isCompanions
              ? language === 'en'
                ? 'Verified non-medical Patient Support Assistants will help elders and families navigate hospital registration counters, queues, lab collection desks, and follow-up visits.'
                : 'प्रमाणित गैर-चिकित्सकीय अस्पताल सहयोगीहरूले ज्येष्ठ नागरिक र परिवारलाई अस्पतालको दर्ता काउन्टर, लाइन, प्रयोगशाला र फलो-अपमा सहयोग पुर्‍याउनेछन्।'
              : t.comingSoonDesc}
          </p>
        </div>

        {isCompanions && (
          <div className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E9E4] flex items-start gap-2.5 text-[11.5px] text-[#526066] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#075D30] shrink-0 mt-0.5" />
            <p>
              {language === 'en'
                ? 'Strictly non-clinical logistics support — companions never give medical advice, prescribe medicines, or replace healthcare professionals.'
                : 'पूर्ण रूपमा गैर-चिकित्सकीय सहयोग मात्र — सहयोगीहरूले कहिल्यै चिकित्सा सल्लाह वा औषधि सिफारिस गर्दैनन्।'}
            </p>
          </div>
        )}

        <div className="pt-1 flex justify-end">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 h-10 rounded-full text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors"
          >
            {t.comingSoonClose}
          </button>
        </div>
      </div>
    </div>
  );
};
