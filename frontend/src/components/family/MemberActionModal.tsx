// frontend/src/components/family/MemberActionModal.tsx
// MediVault AI — Screen 03: Accessible Modal for Member Actions
// Discloses that actual permission revocation or adjustments are server-side functions in Phase 3.

import React, { useEffect, useRef } from 'react';
import { X, Users, AlertCircle } from 'lucide-react';
import { SharedMember } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface MemberActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: SharedMember | null;
  actionType: 'view' | 'manage' | 'revoke' | null;
  language: DashboardLanguage;
}

export const MemberActionModal: React.FC<MemberActionModalProps> = ({
  isOpen,
  onClose,
  member,
  actionType,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      closeBtnRef.current?.focus();
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen || !member) return null;

  const actionTitle =
    actionType === 'revoke'
      ? `${t.actionRevokeAccess}: ${member.name}`
      : actionType === 'manage'
        ? `${t.actionManagePermissions}: ${member.name}`
        : `${t.actionViewAccess}: ${member.name}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-action-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="member-action-modal-title"
                className="text-sm sm:text-base font-bold text-navy-950"
              >
                {actionTitle}
              </h3>
              <p className="text-[11px] text-slate-500">{member.email}</p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="p-2 rounded-xl text-slate-400 hover:text-navy-950 hover:bg-slate-100 transition-colors focus:outline-hidden focus:ring-2 focus:ring-brand-500 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 leading-relaxed space-y-1">
              <p className="font-semibold">{t.memberActionModalTitle}</p>
              <p className="text-slate-600">{t.memberActionModalText}</p>
            </div>
          </div>

          <div className="border border-slate-200/80 rounded-2xl p-4 bg-slate-50/40 space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Member:</span>
              <span className="font-semibold text-slate-800">
                {member.name} ({member.relationship})
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Current Permission:</span>
              <span className="font-semibold text-slate-800">
                {member.permissions === 'view_and_download'
                  ? t.permViewAndDownload
                  : t.permViewOnly}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Shared Documents:</span>
              <span className="font-semibold text-slate-800">
                {member.sharedDocumentsCount} {t.documentsCountLabel}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Access Status:</span>
              <span className="font-semibold text-emerald-700">{t.memberStatusActive}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold shadow-xs transition-colors focus:outline-hidden focus:ring-2 focus:ring-slate-500 min-h-[44px]"
          >
            {t.closeDialogBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
