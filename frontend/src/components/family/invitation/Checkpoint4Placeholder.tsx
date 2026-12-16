// frontend/src/components/family/invitation/Checkpoint4Placeholder.tsx
// MediVault AI — Checkpoint 4 Readiness Boundary (Screen B Placeholder)

import React from 'react';
import { ShieldCheck, Clock } from 'lucide-react';
import { TranslationDictionary } from '../../../lib/translations';
import { InvitationReviewDTO } from '../../../types/familySharingInvite';

interface Checkpoint4PlaceholderProps {
  t: TranslationDictionary;
  recipientEmail: string;
  invitationData?: InvitationReviewDTO | null;
}

export const Checkpoint4Placeholder: React.FC<Checkpoint4PlaceholderProps> = ({
  t,
  recipientEmail,
  invitationData,
}) => {
  return (
    <div
      data-testid="screen-b-container"
      className="bg-white rounded-2xl border border-blue-200/90 p-6 sm:p-8 shadow-xs max-w-xl mx-auto text-center animate-in fade-in duration-200"
    >
      <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto mb-4">
        <ShieldCheck className="w-8 h-8 text-emerald-600" />
      </div>

      <div
        data-testid="screen-b-readiness"
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-3"
      >
        <span>✓ Identity Verified & Authorized</span>
      </div>

      <h2 className="text-xl sm:text-2xl font-bold text-navy-950 tracking-tight mb-2">
        {t.screen05VerifiedReadyTitle}
      </h2>

      <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto mb-4">
        Signed in as <strong className="font-semibold text-slate-800">{recipientEmail}</strong>. You have successfully passed the authentication gate.
      </p>

      {invitationData && (
        <div className="inline-block px-3 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-xs font-medium mb-6">
          {invitationData.documents.length} document{invitationData.documents.length === 1 ? '' : 's'} staged for review
        </div>
      )}

      {/* Checkpoint boundary disclosure card */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left text-xs space-y-2 mb-6">
        <div className="flex items-center gap-2 font-bold text-slate-800">
          <Clock className="w-4 h-4 text-brand-600" />
          <span>Checkpoint 3 Scope Invariant Enforced</span>
        </div>
        <p className="text-slate-600 leading-relaxed">
          The two-screen conditional workflow has successfully bypassed Screen A. In strict adherence to our engineering roadmap:
        </p>
        <ul className="list-disc pl-5 space-y-1 text-slate-500">
          <li>Zero document access grants have been created.</li>
          <li>Invitation status remains safely <span className="font-semibold text-brand-600">PENDING</span>.</li>
          <li>Screen B (Review Manifest & Accept/Decline decision controls) is scheduled for implementation in <strong>Checkpoint 4</strong>.</li>
        </ul>
      </div>

      <div className="text-[11px] text-slate-400">
        MediVault AI — Phase 3: Screen 05 (Family Invitation Acceptance)
      </div>
    </div>
  );
};
