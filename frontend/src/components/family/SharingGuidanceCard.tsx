// frontend/src/components/family/SharingGuidanceCard.tsx
// MediVault AI — Screen 03: "How Family Sharing Works?" Guidance Card
// Renders the 4 numbered educational steps with illustration matching the approved wireframe.

import React from 'react';
import { HelpCircle, FolderCheck, Users, Shield } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface SharingGuidanceCardProps {
  language: DashboardLanguage;
}

export const SharingGuidanceCard: React.FC<SharingGuidanceCardProps> = ({ language }) => {
  const t = TRANSLATIONS[language];

  const steps = [
    {
      num: 1,
      title: t.step1Title,
      desc: t.step1Desc,
    },
    {
      num: 2,
      title: t.step2Title,
      desc: t.step2Desc,
    },
    {
      num: 3,
      title: t.step3Title,
      desc: t.step3Desc,
    },
    {
      num: 4,
      title: t.step4Title,
      desc: t.step4Desc,
    },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center gap-2 text-navy-950 font-bold text-sm sm:text-base mb-4">
          <HelpCircle className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
          <h3>{t.howItWorksTitle}</h3>
        </div>

        {/* Layout: Steps + Soft Graphic */}
        <div className="flex flex-col md:flex-row items-center gap-5">
          {/* Steps List */}
          <div className="space-y-3.5 flex-1 w-full">
            {steps.map((step) => (
              <div key={step.num} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-100 text-[#2563EB] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                  {step.num}
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-navy-950 block leading-tight">
                    {step.title}
                  </span>
                  <p className="text-[11px] text-slate-500 leading-snug mt-0.5">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Soft Graphical Illustration Container (matching wireframe) */}
          <div className="hidden lg:flex flex-col items-center justify-center w-36 h-36 rounded-3xl bg-gradient-to-br from-blue-50/80 to-indigo-50/60 border border-blue-100/60 p-4 shrink-0 shadow-2xs">
            <div className="relative">
              <div className="w-16 h-14 bg-[#2563EB]/10 rounded-2xl border border-[#2563EB]/20 flex items-center justify-center shadow-xs">
                <FolderCheck className="w-8 h-8 text-[#2563EB]" aria-hidden="true" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-white border border-blue-200 shadow-md flex items-center justify-center text-brand-600">
                <Users className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>
            <span className="text-[10px] font-bold text-[#2563EB] mt-3 uppercase tracking-wider">
              Protected
            </span>
          </div>
        </div>
      </div>

      {/* Safety Notice Footnote */}
      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-400">
        <Shield className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
        <span className="truncate">Never shared with third parties or advertisers</span>
      </div>
    </div>
  );
};
