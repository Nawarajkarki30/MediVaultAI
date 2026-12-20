// frontend/src/components/family/SharingGuidanceCard.tsx
// MediVault AI — Calm 4-Step How Family Sharing Works Card (Zero Cartoon Filler)

import React from 'react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface SharingGuidanceCardProps {
  language: DashboardLanguage;
}

export const SharingGuidanceCard: React.FC<SharingGuidanceCardProps> = ({ language }) => {
  const t = TRANSLATIONS[language];

  const steps = [
    { num: 1, title: t.step1Title, desc: t.step1Desc },
    { num: 2, title: t.step2Title, desc: t.step2Desc },
    { num: 3, title: t.step3Title, desc: t.step3Desc },
    { num: 4, title: t.step4Title, desc: t.step4Desc },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#E5E9E4] p-4 sm:p-5 flex flex-col justify-between">
      <div>
        <h3 className="text-[14px] sm:text-[15px] font-bold text-[#1E2629] tracking-tight mb-3">
          {t.howItWorksTitle}
        </h3>

        <ol className="space-y-2.5">
          {steps.map((step) => (
            <li key={step.num} className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#EEF5F0] text-[#075D30] font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                {step.num}
              </span>
              <div className="min-w-0">
                <span className="text-xs font-semibold text-[#1E2629] block leading-snug">
                  {step.title}
                </span>
                <p className="text-[11px] text-[#64737A] leading-relaxed mt-0.5">{step.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};
