// frontend/src/components/family/invitation/InvitationPrivacyTerms.tsx
// MediVault AI — Screen 05: Privacy Boundary Disclosures & Consent Checkbox
// Plain-language software boundary disclosures per Security Spec v2.0.0.

import React from 'react';
import { ShieldAlert, Check } from 'lucide-react';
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
    <div className="space-y-4">
      {/* Informational Disclosures Box */}
      <div className="bg-blue-50/60 border border-blue-200/80 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
          <h4 className="text-xs sm:text-sm font-bold text-navy-950">
            {t.screen05DisclosuresTitle}
          </h4>
        </div>

        <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 leading-relaxed">
          <li>{t.screen05DisclosureOwnership}</li>
          <li>{t.screen05DisclosureRevocation}</li>
          <li>{t.screen05DisclosureScreenshots}</li>
        </ul>
      </div>

      {/* Mandatory Recipient Consent Checkbox */}
      <div className="space-y-1">
        <label
          htmlFor="recipient-sharing-consent"
          className="flex items-start gap-3 cursor-pointer group select-none p-2 rounded-xl hover:bg-slate-50 transition-colors"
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
            <div className="w-5 h-5 rounded-md border-2 border-slate-300 bg-white peer-checked:bg-[#2563EB] peer-checked:border-[#2563EB] peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 peer-focus-visible:ring-offset-2 transition-all flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-white stroke-[3] opacity-0 peer-checked:opacity-100 transition-opacity" />
            </div>
          </div>
          <span className="text-xs sm:text-sm text-slate-700 font-medium leading-snug">
            {t.screen05ConsentCheckbox}
          </span>
        </label>

        {error && (
          <p
            data-testid="consent-error-message"
            className="text-xs text-red-600 font-semibold pl-10"
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
};

