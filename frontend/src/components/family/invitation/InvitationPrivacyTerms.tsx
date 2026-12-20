// frontend/src/components/family/invitation/InvitationPrivacyTerms.tsx
// MediVault AI — Calm Emerald Privacy Boundary Disclosures & Consent Checkbox

import React from 'react';
import { ShieldCheck, Check } from 'lucide-react';
import { TranslationDictionary } from '../../../lib/translations';

interface InvitationPrivacyTermsProps {
  consentChecked: boolean;
  onConsentChange: (checked: boolean) => void;
  t: TranslationDictionary;
  error?: string | null;
}

export const InvitationPrivacyTerms: React.FC<InvitationPrivacyTermsProps> = ({
  consentChecked,
  onConsentChange,
  t,
  error,
}) => {
  return (
    <div className="space-y-3.5">
      <div className="bg-[#FAF9F5] border border-[#E5E9E4] rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#075D30] shrink-0" aria-hidden="true" />
          <h4 className="text-xs font-bold text-[#1E2629]">{t.screen05DisclosuresTitle}</h4>
        </div>

        <ul className="list-disc pl-5 space-y-1 text-xs text-[#5B6970] leading-relaxed">
          <li>{t.screen05DisclosureOwnership}</li>
          <li>{t.screen05DisclosureRevocation}</li>
          <li>{t.screen05DisclosureScreenshots}</li>
        </ul>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="recipient-sharing-consent"
          className={`flex items-start gap-3 cursor-pointer select-none p-3.5 rounded-2xl border transition-colors ${
            consentChecked
              ? 'bg-[#F5FAF7] border-[#075D30]'
              : 'bg-[#FAF9F5] border-[#DCE2DC] hover:border-[#BFC9C2]'
          }`}
        >
          <div className="relative flex items-center justify-center shrink-0 mt-0.5">
            <input
              id="recipient-sharing-consent"
              data-testid="recipient-consent-checkbox"
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => onConsentChange(e.target.checked)}
              className="peer sr-only"
            />
            <div className="w-5 h-5 rounded-md border-2 border-[#BFC9C2] bg-white peer-checked:bg-[#075D30] peer-checked:border-[#075D30] peer-focus-visible:ring-2 peer-focus-visible:ring-[#075D30]/35 peer-focus-visible:ring-offset-2 transition-all flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-white stroke-[3] opacity-0 peer-checked:opacity-100 transition-opacity" />
            </div>
          </div>
          <span className="text-xs sm:text-[13px] text-[#1E2629] font-medium leading-snug">
            {t.screen05ConsentCheckbox}
          </span>
        </label>

        {error && (
          <p
            data-testid="consent-error-message"
            className="text-xs text-[#C23B3B] font-semibold pl-1"
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
};
