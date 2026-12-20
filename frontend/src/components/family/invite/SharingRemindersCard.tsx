// frontend/src/components/family/invite/SharingRemindersCard.tsx
// MediVault AI — Calm 3-Point Privacy Reminders Card (Zero Cartoon Padlock Graphic)

import React from 'react';
import { ShieldCheck, Check } from 'lucide-react';
import { DashboardLanguage } from '../../../types/dashboard';
import { TRANSLATIONS } from '../../../lib/translations';

interface SharingRemindersCardProps {
  language: DashboardLanguage;
}

export const SharingRemindersCard: React.FC<SharingRemindersCardProps> = ({ language }) => {
  const t = TRANSLATIONS[language];

  const reminders = [t.wizardReminder1, t.wizardReminder2, t.wizardReminder3];

  return (
    <aside className="bg-white rounded-2xl border border-[#E5E9E4] p-5 space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-[#EEF5F0] text-[#075D30] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
        </div>
        <h3 className="text-sm font-bold text-[#1E2629] tracking-tight">
          {t.wizardRemindersTitle}
        </h3>
      </div>

      <ul className="space-y-3 text-xs text-[#5B6970]">
        {reminders.map((text, idx) => (
          <li key={idx} className="flex items-start gap-2.5">
            <span className="w-4 h-4 rounded-full bg-[#EEF5F0] text-[#075D30] flex items-center justify-center shrink-0 mt-0.5">
              <Check className="w-2.5 h-2.5 stroke-[2.5]" aria-hidden="true" />
            </span>
            <span className="leading-relaxed">{text}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
};
