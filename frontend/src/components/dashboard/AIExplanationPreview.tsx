import React from 'react';
import { ArrowRight } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface AIExplanationPreviewProps {
  language: DashboardLanguage;
  aiLanguage: DashboardLanguage;
  onToggleAiLanguage: (lang: DashboardLanguage) => void;
  onExploreAIClick: () => void;
}

export const AIExplanationPreview: React.FC<AIExplanationPreviewProps> = ({
  language,
  aiLanguage,
  onToggleAiLanguage,
  onExploreAIClick,
}) => {
  const t = TRANSLATIONS[language];
  const isAiEn = aiLanguage === 'en';

  const sampleReportTitle = isAiEn ? 'Blood Test Report' : 'रगत परीक्षण रिपोर्ट';

  const sampleExcerpt = isAiEn
    ? 'This report checks important things like your blood sugar, cholesterol, and other health indicators. All key indicators are within healthy ranges, with vitamin D slightly low.'
    : 'यो रिपोर्टले तपाईंको रगतमा चिनीको मात्रा (Blood Sugar), कोलेस्ट्रोल र अन्य स्वास्थ्य सूचकहरू जाँच गर्दछ। सबै मुख्य सूचकहरू सामान्य दायराभित्र छन्, भिटामिन डी केही कम देखिएको छ।';

  return (
    <section
      aria-label="AI Explanation Preview Section"
      className="bg-white rounded-[20px] border border-[#E7EDE9] shadow-landing-card p-5 sm:p-6 space-y-4 text-left"
    >
      {/* Header Row with Soft Pill Language Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[16px] font-bold text-[#252D31] leading-snug">{t.aiPreviewTitle}</h2>

        <div
          role="group"
          aria-label="Explanation preview language"
          className="inline-flex items-center rounded-full border border-[#DCE6DF] bg-[#F3F8F5] p-0.5 shrink-0"
        >
          <button
            type="button"
            aria-pressed={isAiEn}
            onClick={() => onToggleAiLanguage('en')}
            className={`px-3 py-1 rounded-full text-[11.5px] transition-colors min-h-[28px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 ${
              isAiEn
                ? 'bg-white text-[#075D30] font-semibold shadow-sm'
                : 'text-[#53616A] hover:text-[#252D31] font-medium'
            }`}
          >
            English
          </button>

          <button
            type="button"
            aria-pressed={!isAiEn}
            onClick={() => onToggleAiLanguage('ne')}
            className={`px-3 py-1 rounded-full text-[11.5px] transition-colors min-h-[28px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 ${
              !isAiEn
                ? 'bg-white text-[#075D30] font-semibold shadow-sm'
                : 'text-[#53616A] hover:text-[#252D31] font-medium'
            }`}
          >
            नेपाली
          </button>
        </div>
      </div>

      {/* Warm Soft-Sage Reading Surface */}
      <div className="rounded-2xl bg-[#F4FAF6] border border-[#E0EFE5] p-4 space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#075D30]">{sampleReportTitle}</span>
          <span className="text-[11px] text-[#6B7A82]">{t.sampleBadge}</span>
        </div>

        <p
          lang={isAiEn ? 'en' : 'ne'}
          className="text-[13.5px] text-[#252D31] leading-[1.65]"
        >
          {sampleExcerpt}
        </p>
      </div>

      {/* Clean Pill Action CTA */}
      <button
        type="button"
        onClick={onExploreAIClick}
        className="w-full inline-flex items-center justify-center gap-2 px-4 h-10 rounded-full bg-white hover:bg-[#F3F8F5] text-[#075D30] font-semibold text-xs border border-[#CFE3D6] hover:border-[#B4D3BF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40"
      >
        <span>{t.exploreAIBtn}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>

      {/* Quiet Medical Disclaimer */}
      <p className="text-[11px] text-[#6E7D85] leading-relaxed">{t.medicalDisclaimer}</p>
    </section>
  );
};
