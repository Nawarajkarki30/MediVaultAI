// frontend/src/components/family/SharingPrivacyStrip.tsx
// MediVault AI — Calm Bottom Hairline Trust Strip (Placed Below Core Family Data)

import React from 'react';
import { ShieldCheck, Lock, UserCheck } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface SharingPrivacyStripProps {
  language: DashboardLanguage;
}

export const SharingPrivacyStrip: React.FC<SharingPrivacyStripProps> = ({ language }) => {
  const t = TRANSLATIONS[language];

  const items = [
    {
      id: 'control',
      icon: ShieldCheck,
      title: t.privacyYourControlTitle,
      description: t.privacyYourControlDesc,
    },
    {
      id: 'secure',
      icon: Lock,
      title: t.privacySecureSharingTitle,
      description: t.privacySecureSharingDesc,
    },
    {
      id: 'trusted',
      icon: UserCheck,
      title: t.privacyTrustedAccessTitle,
      description: t.privacyTrustedAccessDesc,
    },
  ];

  return (
    <section
      role="region"
      aria-label="Privacy and Security Standards"
      className="border-t border-[#E5E9E4] pt-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.id} className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#EEF5F0] text-[#075D30] flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-semibold text-[#1E2629] leading-snug">
                  {item.title}
                </h4>
                <p className="text-[11px] text-[#64737A] leading-relaxed mt-0.5">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
