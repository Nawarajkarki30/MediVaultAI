// frontend/src/components/family/invite/Step2ChooseRecipient.tsx
// MediVault AI — Screen 04: Step 2 Choose Recipient Component
// Captures recipient email, optional relationship, and privacy-safe personal note.

import React from 'react';
import { Mail, Heart, AlertTriangle, ShieldCheck } from 'lucide-react';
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

  const maxNoteLength = 250;
  const currentNoteLength = invitationNote.length;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-navy-950 tracking-tight">
          {t.wizardStep2Heading}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
          {t.wizardStep2Desc}
        </p>
      </div>

      {/* Recipient Email Field */}
      <div className="space-y-1.5">
        <label
          htmlFor="wizard-recipient-email"
          className="block text-xs font-bold text-slate-700 tracking-tight"
        >
          {t.wizardRecipientEmailLabel} <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <Mail
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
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
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-navy-950 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all ${
              error
                ? 'border-rose-300 bg-rose-50/20 focus:border-rose-500'
                : 'border-slate-200 bg-slate-50/50 focus:border-brand-500'
            }`}
          />
        </div>
        {error ? (
          <p className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        ) : (
          <p className="text-[11px] text-slate-500 leading-relaxed">
            {t.wizardRecipientEmailHelp}
          </p>
        )}
      </div>

      {/* Relationship Selector */}
      <div className="space-y-1.5">
        <label
          htmlFor="wizard-recipient-relationship"
          className="block text-xs font-bold text-slate-700 tracking-tight"
        >
          {t.wizardRelationshipLabel}
        </label>
        <div className="relative">
          <Heart
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
            aria-hidden="true"
          />
          <select
            id="wizard-recipient-relationship"
            value={relationship}
            onChange={(e) => onRelationshipChange(e.target.value)}
            className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-navy-950 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all appearance-none cursor-pointer"
          >
            {RELATIONSHIP_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div
            className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
            aria-hidden="true"
          >
            ▼
          </div>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          {t.wizardRelationshipNotice}
        </p>
      </div>

      {/* Personal Note Field */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="wizard-personal-note"
            className="block text-xs font-bold text-slate-700 tracking-tight"
          >
            {t.wizardPersonalNoteLabel}
          </label>
          <span className="text-[11px] text-slate-400 font-mono">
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
          className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-navy-950 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all resize-none"
        />
        <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">{t.wizardPersonalNoteWarning}</p>
        </div>
      </div>

      {/* Identity Binding Security Disclosure */}
      <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-950 flex items-start gap-3">
        <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-0.5 leading-relaxed">
          <p className="font-bold text-blue-900">Cryptographic Identity Binding</p>
          <p className="text-blue-800/90 text-[11px]">
            To protect your privacy, documents will strictly be accessible only after the recipient logs in and verifies ownership of <span className="font-semibold underline">{recipientEmail || 'the entered email'}</span>. The system never discloses whether this user already has an account.
          </p>
        </div>
      </div>
    </div>
  );
};
