import React from 'react';
import { Lock } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface VaultPrivacyNoticeProps {
  language: DashboardLanguage;
}

export const VaultPrivacyNotice: React.FC<VaultPrivacyNoticeProps> = ({ language }) => {
  const t = TRANSLATIONS[language];

  return (
    <footer
      aria-label="Privacy & Security Safeguards"
      className="pt-4 border-t border-[#E6ECE8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11.5px] text-[#75848B]"
    >
      <div className="inline-flex items-center gap-1.5">
        <Lock className="w-3.5 h-3.5 text-[#076839] shrink-0" aria-hidden="true" />
        <span>
          <strong className="font-medium text-[#46555C]">Private by default</strong> · Granular
          sharing · Revocable permissions
        </span>
      </div>

      <p className="text-[11px] text-[#8A989F]">{t.privacyNoticeNote}</p>
    </footer>
  );
};
