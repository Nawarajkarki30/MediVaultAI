import React, { useEffect, useRef } from 'react';
import { Clock, X } from 'lucide-react';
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

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-center justify-center p-4 bg-[#16201B]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#E5E9E4] overflow-hidden z-10 flex flex-col p-6 text-left space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#076839]">
            <Clock className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'In Development' : 'विकासको क्रममा'}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="p-1.5 rounded-xl text-[#687880] hover:text-[#1E272B] hover:bg-[#EFF5F1] transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5">
          <h3 id="coming-soon-title" className="text-lg font-bold text-[#1E272B]">
            {featureName}
          </h3>
          <p className="text-xs text-[#53616A] leading-relaxed">{t.comingSoonDesc}</p>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="px-5 h-10 rounded-xl text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054B26] transition-colors shadow-sm"
          >
            {t.comingSoonClose}
          </button>
        </div>
      </div>
    </div>
  );
};
