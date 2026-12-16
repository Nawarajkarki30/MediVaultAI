// frontend/src/components/family/invitation/InvitationPrivacySidebar.tsx
// MediVault AI — Privacy & Security Sidebar for Screen 05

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

  return (
    <aside
      aria-label={displayTitle}
      className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-xs flex flex-col justify-between space-y-6"
    >
      <div>
        {/* Header */}
        <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
          <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-brand-600 shrink-0">
            <Shield className="w-4 h-4 text-brand-600" />
          </div>
          <h2 className="text-base font-bold text-navy-950 tracking-tight">
            {displayTitle}
          </h2>
        </div>

        {/* 3 Privacy Pillars */}
        <div className="space-y-4">
          {/* Pillar 1: Secure & Private */}
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-blue-50/80 flex items-center justify-center text-brand-600 shrink-0 mt-0.5">
              <Lock className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-slate-900 mb-0.5">
                {t.screen05Pillar1Title}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {t.screen05Pillar1Desc}
              </p>
            </div>
          </div>

          {/* Pillar 2: Time-Limited */}
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-blue-50/80 flex items-center justify-center text-brand-600 shrink-0 mt-0.5">
              <Clock className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-slate-900 mb-0.5">
                {t.screen05Pillar2Title}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {t.screen05Pillar2Desc}
              </p>
            </div>
          </div>

          {/* Pillar 3: Patient Controlled */}
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-blue-50/80 flex items-center justify-center text-brand-600 shrink-0 mt-0.5">
              <UserCheck className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-slate-900 mb-0.5">
                {t.screen05Pillar3Title}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {t.screen05Pillar3Desc}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Advisory Callout */}
      <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-3.5 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
        <p className="text-xs text-brand-900 leading-relaxed font-medium">
          {displayAdvisory}
        </p>
      </div>
    </aside>
  );
};

