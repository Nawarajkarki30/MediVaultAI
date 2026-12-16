// frontend/src/components/family/invite/SharingRemindersCard.tsx
// MediVault AI — Screen 04: Sharing Reminders Privacy Sidebar Card
// Matches approved wireframe with padlock illustration and core security principles.

import React from 'react';
import { ShieldCheck, Check, Lock, FileText, Folder } from 'lucide-react';
import { DashboardLanguage } from '../../../types/dashboard';
import { TRANSLATIONS } from '../../../lib/translations';

interface SharingRemindersCardProps {
  language: DashboardLanguage;
}

export const SharingRemindersCard: React.FC<SharingRemindersCardProps> = ({ language }) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-6">
      {/* Title */}
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB] shrink-0">
          <ShieldCheck className="w-5 h-5" aria-hidden="true" />
        </div>
        <h3 className="text-base font-bold text-navy-950 tracking-tight">
          {t.wizardRemindersTitle}
        </h3>
      </div>

      {/* 3 Principles */}
      <ul className="space-y-3.5 text-xs text-slate-600">
        <li className="flex items-start gap-2.5">
          <div className="w-4 h-4 rounded-full bg-blue-100 text-[#2563EB] flex items-center justify-center shrink-0 mt-0.5">
            <Check className="w-2.5 h-2.5 stroke-3" />
          </div>
          <span className="leading-relaxed">{t.wizardReminder1}</span>
        </li>
        <li className="flex items-start gap-2.5">
          <div className="w-4 h-4 rounded-full bg-blue-100 text-[#2563EB] flex items-center justify-center shrink-0 mt-0.5">
            <Check className="w-2.5 h-2.5 stroke-3" />
          </div>
          <span className="leading-relaxed">{t.wizardReminder2}</span>
        </li>
        <li className="flex items-start gap-2.5">
          <div className="w-4 h-4 rounded-full bg-blue-100 text-[#2563EB] flex items-center justify-center shrink-0 mt-0.5">
            <Check className="w-2.5 h-2.5 stroke-3" />
          </div>
          <span className="leading-relaxed">{t.wizardReminder3}</span>
        </li>
      </ul>

      {/* Visual Graphic Representation (Folder + Document + Padlock) */}
      <div className="pt-2">
        <div className="w-full py-6 px-4 rounded-2xl bg-gradient-to-b from-blue-50/60 to-indigo-50/40 border border-blue-100/80 flex items-center justify-center">
          <div className="relative flex items-center justify-center">
            {/* Folder base */}
            <div className="w-24 h-18 rounded-2xl bg-blue-200/60 border border-blue-300/80 flex items-center justify-center shadow-xs">
              <Folder className="w-12 h-12 text-[#2563EB]/40" />
            </div>

            {/* Document sheet */}
            <div className="absolute -top-3 w-16 h-18 rounded-xl bg-white border border-slate-200/90 shadow-md p-2 flex flex-col justify-between transform -rotate-3">
              <div className="space-y-1">
                <div className="w-6 h-1 rounded bg-blue-400" />
                <div className="w-10 h-1 rounded bg-slate-200" />
                <div className="w-8 h-1 rounded bg-slate-200" />
              </div>
              <FileText className="w-4 h-4 text-slate-300 self-end" />
            </div>

            {/* Padlock badge */}
            <div className="absolute -bottom-2 -right-3 w-9 h-9 rounded-xl bg-[#2563EB] border-2 border-white shadow-md flex items-center justify-center text-white">
              <Lock className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

