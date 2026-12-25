import React from 'react';
import { ArrowRight, Upload } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface AIExplanationPreviewProps {
  language: DashboardLanguage;
  aiLanguage: DashboardLanguage;
  onToggleAiLanguage: (lang: DashboardLanguage) => void;
  onExploreAIClick: () => void;
  onUploadClick?: () => void;
  latestReportTitle?: string;
  latestReportSummary?: string;
  isLiveSession?: boolean;
  hasReports?: boolean;
}

export const AIExplanationPreview: React.FC<AIExplanationPreviewProps> = ({
  language,
  aiLanguage,
  onToggleAiLanguage,
  onExploreAIClick,
  onUploadClick,
  latestReportTitle,
  latestReportSummary,
  isLiveSession = false,
  hasReports = true,
}) => {
  const t = TRANSLATIONS[language];
  const isAiEn = aiLanguage === 'en';
  const showEmptyLiveState = isLiveSession && !hasReports;

  const reportTitle =
    latestReportTitle || (isAiEn ? 'Blood Test Report' : 'रगत परीक्षण रिपोर्ट');

  const excerpt =
    isLiveSession && latestReportSummary
      ? latestReportSummary
      : isAiEn
        ? 'This report checks important things like your blood sugar, cholesterol, and other health indicators. All key indicators are within healthy ranges, with vitamin D slightly low.'
        : 'यो रिपोर्टले तपाईंको रगतमा चिनीको मात्रा (Blood Sugar), कोलेस्ट्रोल र अन्य स्वास्थ्य सूचकहरू जाँच गर्दछ। सबै मुख्य सूचकहरू सामान्य दायराभित्र छन्, भिटामिन डी केही कम देखिएको छ।';

  return (
    <section
      aria-label="AI Explanation Preview Section"
      className="bg-white rounded-2xl border border-[#E5E9E4] p-4 sm:p-5 space-y-3.5 text-left"
    >
      {/* Clean Hairline Header + Segmented Language Toggle */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[14.5px] font-semibold text-[#1E2629] tracking-tight">
          {t.aiPreviewTitle}
        </h2>

        <div
          role="group"
          aria-label="Explanation preview language"
          className="inline-flex items-center rounded-lg bg-[#EFEFE9] p-0.5 shrink-0"
        >
          <button
            type="button"
            aria-pressed={isAiEn}
            onClick={() => onToggleAiLanguage('en')}
            className={`px-2 py-0.5 rounded-md text-[11px] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/35 ${
              isAiEn
                ? 'bg-white text-[#1E2629] font-semibold shadow-sm'
                : 'text-[#5C6B72] hover:text-[#1E2629] font-medium'
            }`}
          >
            English
          </button>

          <button
            type="button"
            aria-pressed={!isAiEn}
            onClick={() => onToggleAiLanguage('ne')}
            className={`px-2 py-0.5 rounded-md text-[11px] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/35 ${
              !isAiEn
                ? 'bg-white text-[#1E2629] font-semibold shadow-sm'
                : 'text-[#5C6B72] hover:text-[#1E2629] font-medium'
            }`}
          >
            नेपाली
          </button>
        </div>
      </div>

      {showEmptyLiveState ? (
        <div className="space-y-3">
          <p
            lang={isAiEn ? 'en' : 'ne'}
            className="text-[13px] text-[#526066] leading-[1.6] border-l-2 border-[#DCE5DF] pl-3"
          >
            {isAiEn
              ? 'No report summaries yet. Upload a lab report or imaging scan to read clear, plain-language explanations in English or नेपाली.'
              : 'अहिलेसम्म कुनै रिपोर्ट व्याख्या छैन। अंग्रेजी वा नेपालीमा सरल व्याख्या पढ्न पहिले आफ्नो ल्याब रिपोर्ट वा एक्सरे अपलोड गर्नुहोस्।'}
          </p>

          <button
            type="button"
            onClick={onUploadClick || onExploreAIClick}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 h-9 rounded-xl bg-[#FAF9F5] hover:bg-[#EBF4EE] text-[#1E2629] hover:text-[#075D30] font-medium text-xs border border-[#E3E8E2] hover:border-[#CBE0D2] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/30"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isAiEn ? 'Upload Report to Explain' : 'व्याख्याका लागि रिपोर्ट अपलोड गर्नुहोस्'}</span>
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#075D30] truncate">{reportTitle}</span>
              <span className="text-[11px] text-[#78858C] shrink-0">
                {isLiveSession
                  ? isAiEn
                    ? 'Latest Report'
                    : 'पछिल्लो रिपोर्ट'
                  : t.sampleBadge}
              </span>
            </div>

            <p
              lang={isAiEn ? 'en' : 'ne'}
              className="text-[13px] text-[#283338] leading-[1.6] border-l-2 border-[#075D30]/35 pl-3"
            >
              {excerpt}
            </p>
          </div>

          <button
            type="button"
            onClick={onExploreAIClick}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 h-9 rounded-xl bg-[#FAF9F5] hover:bg-[#EBF4EE] text-[#1E2629] hover:text-[#075D30] font-medium text-xs border border-[#E3E8E2] hover:border-[#CBE0D2] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/30"
          >
            <span>{t.exploreAIBtn}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </>
      )}

      <p className="text-[11px] text-[#728086] leading-snug pt-0.5 border-t border-[#F1F3EF]">
        {t.medicalDisclaimer}
      </p>
    </section>
  );
};
