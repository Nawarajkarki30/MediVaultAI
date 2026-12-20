// frontend/src/components/family/invitation/InvitationPrivacySidebar.tsx
// MediVault AI — Calm Emerald Privacy & Security Sidebar

import React from 'react';
import { Shield, Lock, Clock, UserCheck, Info } from 'lucide-react';
import { TranslationDictionary } from '../../../lib/translations';

interface InvitationPrivacySidebarProps {
  t: TranslationDictionary;
  title?: string;
  advisoryText?: string;
}

export const InvitationPrivacySidebar: React.FC<InvitationPrivacySidebarProps> = ({
  t,
  title,
  advisoryText,
}) => {
  const displayTitle = title || t.screen05PrivacyTitle;
  const displayAdvisory = advisoryText || t.screen05AdvisoryNotice;

  const pillars = [
    { icon: Lock, title: t.screen05Pillar1Title, desc: t.screen05Pillar1Desc },
    { icon: Clock, title: t.screen05Pillar2Title, desc: t.screen05Pillar2Desc },
    { icon: UserCheck, title: t.screen05Pillar3Title, desc: t.screen05Pillar3Desc },
  ];

  return (
    <aside
      aria-label={displayTitle}
      className="bg-white rounded-2xl border border-[#E5E9E4] p-5 sm:p-6 flex flex-col justify-between space-y-5"
    >
      <div>
        <div className="flex items-center gap-2.5 pb-3.5 mb-4 border-b border-[#EEF1EC]">
          <div className="w-8 h-8 rounded-xl bg-[#EEF5F0] flex items-center justify-center text-[#075D30] shrink-0">
            <Shield className="w-4 h-4" aria-hidden="true" />
          </div>
          <h2 className="text-sm sm:text-[15px] font-bold text-[#1E2629] tracking-tight">
            {displayTitle}
          </h2>
        </div>

        <div className="space-y-4">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div key={idx} className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-[#F5FAF7] border border-[#DCEAE0] flex items-center justify-center text-[#075D30] shrink-0 mt-0.5">
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-[13px] font-semibold text-[#1E2629] mb-0.5">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-[#64737A] leading-relaxed">{pillar.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl bg-[#F5FAF7] border border-[#DCEAE0] p-3.5 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#075D30] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-[#2D4739] leading-relaxed font-medium">{displayAdvisory}</p>
      </div>
    </aside>
  );
};
