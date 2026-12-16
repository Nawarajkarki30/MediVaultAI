// frontend/src/components/family/invitation/InvitationReviewManifest.tsx
// MediVault AI — Screen 05: Screen B Review Invitation & Decision Controls
// Matches the approved modern 2026 wireframe (media_1793684474601_d84e2828.jpg).

import React, { useState } from 'react';
import { ArrowLeft, Loader2, Check } from 'lucide-react';
import { InvitationReviewDTO } from '../../../types/familySharingInvite';
import { TranslationDictionary } from '../../../lib/translations';
import { DashboardLanguage } from '../../../types/dashboard';
import { InvitationDetailsCard } from './InvitationDetailsCard';
import { InvitationDocumentsList } from './InvitationDocumentsList';
import { InvitationPrivacyTerms } from './InvitationPrivacyTerms';
import { InvitationPrivacySidebar } from './InvitationPrivacySidebar';
import { DeclineConfirmModal } from './DeclineConfirmModal';

interface InvitationReviewManifestProps {
  invitationData: InvitationReviewDTO;
  token: string;
  t: TranslationDictionary;
  language: DashboardLanguage;
  onAccept: (token: string) => Promise<void>;
  onDecline: (token: string, reason?: string) => Promise<void>;
  onBack: () => void;
  isAccepting: boolean;
  isDeclining: boolean;
  actionError?: string | null;
}

export const InvitationReviewManifest: React.FC<InvitationReviewManifestProps> = ({
  invitationData,
  token,
  t,
  language,
  onAccept,
  onDecline,
  onBack,
  isAccepting,
  isDeclining,
  actionError,
}) => {
  const [consentChecked, setConsentChecked] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [isDeclineModalOpen, setIsDeclineModalOpen] = useState(false);

  // Handle Accept click
  const handleAcceptClick = async () => {
    if (!consentChecked) {
      setConsentError(
        language === 'ne'
          ? 'कृपया जारी राख्न सर्तहरू र गोपनीयता सीमाहरू स्वीकार गर्नुहोस्।'
          : 'Please acknowledge and accept the privacy disclosures before proceeding.'
      );
      return;
    }
    setConsentError(null);
    await onAccept(token);
  };

  // Handle Decline confirm
  const handleConfirmDecline = async (reason?: string) => {
    await onDecline(token, reason);
    setIsDeclineModalOpen(false);
  };

  return (
    <div
      data-testid="screen-b-container"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start animate-in fade-in duration-200"
    >
      <div data-testid="screen-b-readiness" className="sr-only" aria-hidden="true">
        ✓ Identity Verified & Authorized
      </div>
      {/* Left: Main Review Card (7 cols) */}
      <div className="lg:col-span-7">
        <section
          aria-label={t.screen05ReviewTitle}
          className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-xs space-y-6"
        >
          {/* Card Title & Explanatory Subtitle */}
          <div>
            <span className="text-[11px] font-bold tracking-wider text-brand-600 uppercase block mb-1">
              Screen 05 — Step 2
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-navy-950 tracking-tight">
              {t.screen05ReviewTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
              {t.screen05ReviewSubtitle}
            </p>
          </div>

          {/* 1. Invitation Details Group */}
          <InvitationDetailsCard
            inviterName={invitationData.inviterName}
            relationship={invitationData.relationship}
            permissionLevel={invitationData.permissionLevel}
            grantDurationDays={invitationData.grantDurationDays}
            tokenExpiresAt={invitationData.tokenExpiresAt}
            invitationNote={invitationData.invitationNote}
            language={language}
            t={t}
          />

          {/* 2. Selected Documents Manifest */}
          <InvitationDocumentsList
            documents={invitationData.documents}
            t={t}
            language={language}
          />

          {/* 3. Plain-Language Privacy Terms & Consent Checkbox */}
          <InvitationPrivacyTerms
            consentChecked={consentChecked}
            onConsentChange={(checked) => {
              setConsentChecked(checked);
              if (checked) setConsentError(null);
            }}
            t={t}
            error={consentError}
          />

          {/* Global Action Error Notice if submission failed */}
          {actionError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium"
            >
              {actionError}
            </div>
          )}

          {/* 4. Action Controls Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
            {/* Left: Back button */}
            <button
              type="button"
              onClick={onBack}
              disabled={isAccepting || isDeclining}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-semibold transition-colors min-h-[44px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.screen05BtnBack}</span>
            </button>

            {/* Right: Decision Buttons */}
            <div className="flex flex-col-reverse sm:flex-row items-center gap-3">
              <button
                type="button"
                data-testid="decline-invitation-button"
                onClick={() => setIsDeclineModalOpen(true)}
                disabled={isAccepting || isDeclining}
                className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:text-red-700 hover:border-red-300 hover:bg-red-50/50 text-xs font-semibold transition-colors min-h-[44px] disabled:opacity-50"
              >
                {t.screen05BtnDecline}
              </button>

              <button
                type="button"
                data-testid="accept-invitation-button"
                onClick={handleAcceptClick}
                disabled={isAccepting || isDeclining}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors min-h-[44px] disabled:opacity-50"
              >
                {isAccepting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>{t.screen05BtnAccepting}</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                    <span>{t.screen05BtnAccept}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Right: Privacy & Control Sidebar (5 cols) */}
      <div className="lg:col-span-5">
        <InvitationPrivacySidebar
          t={t}
          title={t.screen05ReviewPrivacyTitle}
          advisoryText={t.screen05ReviewNoAccessNotice}
        />
      </div>

      {/* Accessible Decline Confirmation Dialog */}
      <DeclineConfirmModal
        isOpen={isDeclineModalOpen}
        onClose={() => setIsDeclineModalOpen(false)}
        onConfirmDecline={handleConfirmDecline}
        inviterName={invitationData.inviterName}
        documentCount={invitationData.documents.length}
        isDeclining={isDeclining}
        t={t}
      />
    </div>
  );
};
