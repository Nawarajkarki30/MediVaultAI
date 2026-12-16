// frontend/src/components/family/SharingPrivacyStrip.tsx
// MediVault AI — Screen 03: Privacy Information Strip
// Displays the 3 core healthcare sharing principles with desktop and mobile responsive layout.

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
      mobileTitle: language === 'ne' ? 'नियन्त्रण' : 'Your Control',
      description: t.privacyYourControlDesc,
    },
    {
      id: 'secure',
      icon: Lock,
      title: t.privacySecureSharingTitle,
      mobileTitle: language === 'ne' ? 'सुरक्षित' : 'Secure',
      description: t.privacySecureSharingDesc,
    },
    {
      id: 'trusted',
      icon: UserCheck,
      title: t.privacyTrustedAccessTitle,
      mobileTitle: language === 'ne' ? 'विश्वसनीय' : 'Trusted',
      description: t.privacyTrustedAccessDesc,
    },
  ];

  return (
    <div
      role="region"
      aria-label="Privacy and Security Standards"
      className="bg-blue-50/60 border border-blue-100/90 rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 shadow-2xs"
    >
      {/* Desktop & Tablet View (>= sm) */}
      <div className="hidden sm:grid sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-blue-200/60 gap-4 sm:gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.id} className="flex items-center gap-3.5 px-3">
              <div className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#2563EB] flex items-center justify-center shrink-0">
                <Icon className="w-4.5 h-4.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-navy-950 truncate">{item.title}</h4>
                <p className="text-[11px] text-slate-500 leading-snug truncate">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile Compact View (< sm) matching mobile wireframe */}
      <div className="grid grid-cols-3 gap-2 sm:hidden text-center">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="flex flex-col items-center p-2 rounded-xl bg-white/70 border border-blue-100/60"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-100/80 text-[#2563EB] flex items-center justify-center mb-1">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-[10px] font-bold text-navy-950 truncate max-w-full">
                {item.mobileTitle}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
