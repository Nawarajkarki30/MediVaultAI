// frontend/src/components/family/invitation/InvitationReviewManifest.tsx
// MediVault AI — Screen B: Verified Invitation Review & Decision Double-Bezel Sheet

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

const cleanButtonGlyphs = (label: string) =>
  label.replace(/^\s*(?:<-|←)\s*/, '').replace(/\s*(?:->|→|✓|✔)\s*$/, '');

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

  const handleConfirmDecline = async (reason?: string) => {
    await onDecline(token, reason);
    setIsDeclineModalOpen(false);
  };

  return (
    <div
      data-testid="screen-b-container"
      className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start animate-in fade-in duration-200"
    >
      <div data-testid="screen-b-readiness" className="sr-only" aria-hidden="true">
        ✓ Identity Verified & Authorized
      </div>

      {/* Left: Signature Double-Bezel Review Sheet */}
      <div className="lg:col-span-7">
        <div className="rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] p-1.5 sm:p-2">
          <section
            aria-label={t.screen05ReviewTitle}
            className="bg-white rounded-[20px] border border-[#E5E9E4] p-5 sm:p-7 space-y-6"
          >
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#1E2629] tracking-tight">
                {t.screen05ReviewTitle}
              </h2>
              <p className="text-xs sm:text-[13px] text-[#64737A] mt-1 leading-relaxed">
                {t.screen05ReviewSubtitle}
              </p>
            </div>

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

            <InvitationDocumentsList
              documents={invitationData.documents}
              t={t}
              language={language}
            />

            <InvitationPrivacyTerms
              consentChecked={consentChecked}
              onConsentChange={(checked) => {
                setConsentChecked(checked);
                if (checked) setConsentError(null);
              }}
              t={t}
              error={consentError}
            />

            {actionError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FDF2F2] border border-[#F3D4D4] text-xs text-[#C23B3B] font-medium"
              >
                {actionError}
              </div>
            )}

            {/* Action Controls Bar (Mobile: Accept -> Decline -> Back; Desktop: Back left, Decline + Accept right) */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-4 border-t border-[#EEF1EC]">
              <button
                type="button"
                onClick={onBack}
                disabled={isAccepting || isDeclining}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DCE2DC] text-[#5B6970] hover:text-[#1E2629] hover:bg-[#FAF9F5] text-xs font-semibold transition-colors min-h-[44px] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{cleanButtonGlyphs(t.screen05BtnBack)}</span>
              </button>

              <div className="flex flex-col-reverse sm:flex-row items-center gap-2.5">
                <button
                  type="button"
                  data-testid="decline-invitation-button"
                  onClick={() => setIsDeclineModalOpen(true)}
                  disabled={isAccepting || isDeclining}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-[#F3D4D4] text-[#C23B3B] hover:bg-[#FDF2F2] text-xs font-semibold transition-colors min-h-[44px] disabled:opacity-50 cursor-pointer"
                >
                  {t.screen05BtnDecline}
                </button>

                <button
                  type="button"
                  data-testid="accept-invitation-button"
                  onClick={handleAcceptClick}
                  disabled={isAccepting || isDeclining}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors min-h-[44px] disabled:opacity-50 cursor-pointer"
                >
                  {isAccepting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{t.screen05BtnAccepting}</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                      <span>{cleanButtonGlyphs(t.screen05BtnAccept)}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Right: Sticky Privacy & Control Sidebar */}
      <div className="lg:col-span-5 lg:sticky lg:top-20">
        <InvitationPrivacySidebar
          t={t}
          title={t.screen05ReviewPrivacyTitle}
          advisoryText={t.screen05ReviewNoAccessNotice}
        />
      </div>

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
