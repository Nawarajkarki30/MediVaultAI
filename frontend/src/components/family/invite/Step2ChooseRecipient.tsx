// frontend/src/components/family/invite/Step2ChooseRecipient.tsx
// MediVault AI — Step 2: Choose Recipient Inside Double-Bezel Sheet

import React from 'react';
import { Mail, Heart, AlertTriangle, ShieldCheck, ChevronDown } from 'lucide-react';
import { DashboardLanguage } from '../../../types/dashboard';
import { TRANSLATIONS } from '../../../lib/translations';

interface Step2ChooseRecipientProps {
  recipientEmail: string;
  onRecipientEmailChange: (email: string) => void;
  relationship: string;
  onRelationshipChange: (rel: string) => void;
  invitationNote: string;
  onInvitationNoteChange: (note: string) => void;
  error?: string | null;
  language: DashboardLanguage;
}

export const Step2ChooseRecipient: React.FC<Step2ChooseRecipientProps> = ({
  recipientEmail,
  onRecipientEmailChange,
  relationship,
  onRelationshipChange,
  invitationNote,
  onInvitationNoteChange,
  error = null,
  language,
}) => {
  const t = TRANSLATIONS[language];

  const RELATIONSHIP_OPTIONS = [
    { value: '', label: t.wizardRelationshipPlaceholder },
    { value: 'Mother', label: language === 'ne' ? 'आमा (Mother)' : 'Mother' },
    { value: 'Father', label: language === 'ne' ? 'बुबा (Father)' : 'Father' },
    { value: 'Brother', label: language === 'ne' ? 'दाजु/भाइ (Brother)' : 'Brother' },
    { value: 'Sister', label: language === 'ne' ? 'दिदी/बहिनी (Sister)' : 'Sister' },
    { value: 'Spouse', label: language === 'ne' ? 'श्रीमान्/श्रीमती (Spouse)' : 'Spouse' },
    { value: 'Child', label: language === 'ne' ? 'छोरा/छोरी (Child)' : 'Child' },
    { value: 'Guardian', label: language === 'ne' ? 'अभिभावक (Guardian)' : 'Guardian' },
    { value: 'Other', label: language === 'ne' ? 'अन्य (Other)' : 'Other' },
  ];

  const QUICK_CHIPS = [
    { value: 'Mother', label: language === 'ne' ? 'आमा' : 'Mother' },
    { value: 'Father', label: language === 'ne' ? 'बुबा' : 'Father' },
    { value: 'Spouse', label: language === 'ne' ? 'श्रीमान्/श्रीमती' : 'Spouse' },
    { value: 'Brother', label: language === 'ne' ? 'दाइ/भाइ' : 'Brother' },
    { value: 'Sister', label: language === 'ne' ? 'दिदी/बहिनी' : 'Sister' },
    { value: 'Child', label: language === 'ne' ? 'छोरा/छोरी' : 'Child' },
  ];

  const maxNoteLength = 250;
  const currentNoteLength = invitationNote.length;

  return (
    <section className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2">
      <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-4 sm:p-6 space-y-5">
        <div>
          <h2 className="text-[16px] sm:text-lg font-bold text-[#1E2629] tracking-tight">
            {t.wizardStep2Heading}
          </h2>
          <p className="text-xs sm:text-[13px] text-[#64737A] mt-0.5 leading-snug">
            {t.wizardStep2Desc}
          </p>
        </div>

        {/* Recipient Email */}
        <div className="space-y-1.5">
          <label
            htmlFor="wizard-recipient-email"
            className="block text-xs font-semibold text-[#1E2629]"
          >
            {t.wizardRecipientEmailLabel} <span className="text-[#C23B3B]">*</span>
          </label>
          <div className="relative">
            <Mail
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7B8990]"
              aria-hidden="true"
            />
            <input
              id="wizard-recipient-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={recipientEmail}
              onChange={(e) => onRecipientEmailChange(e.target.value)}
              placeholder={t.wizardRecipientEmailPlaceholder}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#1E2629] placeholder-[#8A979E] focus:outline-hidden focus:ring-2 transition-all ${
                error
                  ? 'border-[#C23B3B] bg-[#FDF2F2]/40 focus:ring-[#C23B3B]/20 focus:border-[#C23B3B]'
                  : 'border-[#DCE2DC] bg-[#FAF9F5] focus:bg-white focus:ring-[#075D30]/20 focus:border-[#075D30]'
              }`}
            />
          </div>
          {error ? (
            <p className="text-xs text-[#C23B3B] font-medium flex items-center gap-1.5 mt-1">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          ) : (
            <p className="text-[11px] text-[#64737A] leading-relaxed">
              {t.wizardRecipientEmailHelp}
            </p>
          )}
        </div>

        {/* Relationship */}
        <div className="space-y-2">
          <label
            htmlFor="wizard-recipient-relationship"
            className="block text-xs font-semibold text-[#1E2629]"
          >
            {t.wizardRelationshipLabel}
          </label>
          <div className="relative">
            <Heart
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7B8990]"
              aria-hidden="true"
            />
            <select
              id="wizard-recipient-relationship"
              value={relationship}
              onChange={(e) => onRelationshipChange(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-[#DCE2DC] bg-[#FAF9F5] text-sm text-[#1E2629] focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30] transition-all appearance-none cursor-pointer"
            >
              {RELATIONSHIP_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-[#7B8990] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-1.5 pt-0.5">
            {QUICK_CHIPS.map((chip) => {
              const active = relationship === chip.value;
              return (
                <button
                  key={chip.value}
                  type="button"
                  onClick={() => onRelationshipChange(active ? '' : chip.value)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors text-center cursor-pointer ${
                    active
                      ? 'bg-[#EEF5F0] text-[#075D30] border border-[#CFE2D5]'
                      : 'bg-[#F4F5F0] text-[#5B6970] border border-transparent hover:bg-[#EAECE6]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[#64737A] leading-relaxed">
            {t.wizardRelationshipNotice}
          </p>
        </div>

        {/* Personal Note */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="wizard-personal-note"
              className="block text-xs font-semibold text-[#1E2629]"
            >
              {t.wizardPersonalNoteLabel}
            </label>
            <span className="text-[11px] text-[#7B8990] tabular-nums">
              {currentNoteLength}/{maxNoteLength}
            </span>
          </div>
          <textarea
            id="wizard-personal-note"
            rows={3}
            maxLength={maxNoteLength}
            value={invitationNote}
            onChange={(e) => onInvitationNoteChange(e.target.value)}
            placeholder={t.wizardPersonalNotePlaceholder}
            className="w-full p-3 rounded-xl border border-[#DCE2DC] bg-[#FAF9F5] focus:bg-white text-sm text-[#1E2629] placeholder-[#8A979E] focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30] transition-all resize-none"
          />
          <p className="text-[11px] text-[#9A630F] leading-relaxed">
            {t.wizardPersonalNoteWarning}
          </p>
        </div>

        {/* Identity Binding Notice */}
        <div className="p-3.5 rounded-2xl bg-[#F5FAF7] border border-[#DCEAE0] text-xs text-[#1E2629] flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#075D30] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5 leading-relaxed">
            <p className="font-semibold text-[#075D30]">
              {language === 'ne' ? 'सुरक्षित पहिचान प्रमाणीकरण' : 'Verified recipient access'}
            </p>
            <p className="text-[#4C5A61] text-[11px]">
              {language === 'ne'
                ? 'कागजातहरू प्राप्तकर्ताले आफ्नो इमेल प्रमाणित गरी लग-इन गरेपछि मात्र खुल्छन्।'
                : `Reports open only after the recipient signs in and verifies ownership of ${recipientEmail || 'the invited email address'}.`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
