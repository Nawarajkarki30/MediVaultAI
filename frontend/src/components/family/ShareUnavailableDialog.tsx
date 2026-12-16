// frontend/src/components/family/ShareUnavailableDialog.tsx
// MediVault AI — Screen 03: Accessible Modal for "+ Share Documents" CTA
// Explains that invitation creation (Screen 04) is scheduled for Phase 3 without misleading confirmation.

import React, { useEffect, useRef } from 'react';
import { X, Share2, ShieldAlert, Check } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface ShareUnavailableDialogProps {
  isOpen: boolean;
  onClose: () => void;
  language: DashboardLanguage;
}

export const ShareUnavailableDialog: React.FC<ShareUnavailableDialogProps> = ({
  isOpen,
  onClose,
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

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-unavailable-title"
      aria-describedby="share-unavailable-desc"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="share-unavailable-title"
                className="text-sm sm:text-base font-bold text-navy-950"
              >
                {t.shareUnavailableModalTitle}
              </h3>
              <p className="text-[11px] text-slate-500">MediVault AI Architecture Roadmap</p>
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
          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-xs text-blue-950 leading-relaxed space-y-1">
              <p className="font-semibold">Patient Privacy Governance Boundary</p>
              <p id="share-unavailable-desc" className="text-slate-600">
                {t.shareUnavailableModalText}
              </p>
            </div>
          </div>

          <div className="border border-slate-200/80 rounded-2xl p-4 bg-slate-50/50 space-y-2 text-xs">
            <span className="font-bold text-slate-800 block">Upcoming Screen 04 Features:</span>
            <ul className="space-y-1.5 text-slate-600 list-disc list-inside">
              <li>Granular multi-document selection from Health Vault</li>
              <li>Recipient email/phone verification with cryptographic invitation tokens</li>
              <li>Strict permission boundaries: View Only vs View &amp; Download</li>
              <li>Optional access expiration dates (e.g., 7 days, 30 days)</li>
              <li>Immutable tamper-evident audit logging for every access event</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors focus:outline-hidden focus:ring-2 focus:ring-brand-500 min-h-[44px]"
          >
            <Check className="w-4 h-4" />
            <span>{t.closeDialogBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
