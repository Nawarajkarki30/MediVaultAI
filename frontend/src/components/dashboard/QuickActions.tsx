import React from 'react';
import {
  Upload,
  FileText,
  FileSearch,
  Users,
  HeartHandshake,
  ChevronRight,
} from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface QuickActionsProps {
  language: DashboardLanguage;
  onUploadClick: () => void;
  onViewReportsClick: () => void;
  onAIExplanationClick: () => void;
  onManageFamilyClick: () => void;
  onFindCaregiverClick: () => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  language,
  onUploadClick,
  onViewReportsClick,
  onAIExplanationClick,
  onManageFamilyClick,
  onFindCaregiverClick,
}) => {
  const t = TRANSLATIONS[language];
  const isEn = language === 'en';

  const actions = [
    {
      id: 'upload',
      title: t.qaUploadReport,
      description: isEn
        ? 'Add PDF or photo of lab tests, scans, or prescriptions'
        : 'ल्याब रिपोर्ट, स्क्यान वा प्रेस्क्रिप्सन अपलोड गर्नुहोस्',
      icon: Upload,
      onClick: onUploadClick,
    },
    {
      id: 'view',
      title: t.qaViewReports,
      description: isEn
        ? 'Browse, filter, and organize your personal Health Vault'
        : 'तपाईंको व्यक्तिगत स्वास्थ्य भल्ट खोल्नुहोस् र व्यवस्थित गर्नुहोस्',
      icon: FileText,
      onClick: onViewReportsClick,
    },
    {
      id: 'ai',
      title: t.qaAIExplanation,
      description: isEn
        ? 'Read plain-language summaries in English or नेपाली'
        : 'अंग्रेजी वा नेपालीमा सरल भाषामा रिपोर्ट बुझ्नुहोस्',
      icon: FileSearch,
      onClick: onAIExplanationClick,
    },
    {
      id: 'family',
      title: t.qaManageFamily,
      description: isEn
        ? 'Control document permissions, expiry dates, and revocations'
        : 'कागजात अनुमति, म्याद र पहुँच नियन्त्रण व्यवस्थापन गर्नुहोस्',
      icon: Users,
      onClick: onManageFamilyClick,
    },
    {
      id: 'caregiver',
      title: t.qaFindCaregiver,
      description: isEn
        ? 'Non-medical OPD queue & hospital visit logistics · Roadmap'
        : 'गैर-चिकित्सकीय ओपीडी र अस्पताल सहयोग · आगामी सेवा',
      icon: HeartHandshake,
      onClick: onFindCaregiverClick,
      isFullWidth: true,
    },
  ];

  return (
    <section
      aria-label="Quick Actions"
      className="bg-white rounded-2xl border border-[#DCE5DF] shadow-[0_1px_2px_rgba(16,36,26,0.03)] overflow-hidden text-left"
    >
      <div className="px-5 py-4 border-b border-[#E7EFEA]">
        <h2 className="text-[15.5px] sm:text-base font-bold text-[#1E272B]">
          {t.quickActionsTitle}
        </h2>
        <p className="text-xs text-[#64737B] mt-0.5">
          {isEn
            ? 'Direct shortcuts to your core vault and care workflows.'
            : 'तपाईंको भल्ट र स्वास्थ्य सेवाका मुख्य कार्यहरूमा छिटो पहुँच।'}
        </p>
      </div>

      {/* Structured 2-Column Clinical Action List (Zero Rainbow Pastel Squares) */}
      <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.id}
              type="button"
              aria-label={act.title}
              onClick={act.onClick}
              className={`group flex items-start justify-between gap-3 px-3.5 py-3 rounded-xl border border-transparent hover:border-[#DCE8E0] hover:bg-[#F5FAF7] transition-colors text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 ${
                act.isFullWidth ? 'sm:col-span-2 border-t-[#EEF3F0]' : ''
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <Icon
                  aria-hidden="true"
                  className="w-4 h-4 text-[#076839] shrink-0 mt-0.5"
                />
                <div className="min-w-0">
                  <span className="text-[13px] font-semibold text-[#1E272B] group-hover:text-[#075D30] transition-colors block leading-snug">
                    {act.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-[11.5px] text-[#64737B] block mt-0.5 leading-snug"
                  >
                    {act.description}
                  </span>
                </div>
              </div>

              <ChevronRight
                aria-hidden="true"
                className="w-4 h-4 text-[#A4B3AA] group-hover:text-[#075D30] group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5"
              />
            </button>
          );
        })}
      </div>
    </section>
  );
};
