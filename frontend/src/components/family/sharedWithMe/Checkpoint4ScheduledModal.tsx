// frontend/src/components/family/sharedWithMe/Checkpoint4ScheduledModal.tsx
// MediVault AI — Screen 06: Honest Checkpoint 4 Modal
// Explains that document detail preview and download execution are scheduled for Checkpoint 4.

import React, { useEffect } from 'react';
import { X, CalendarClock, Shield, Eye, Download, Check } from 'lucide-react';
import { SharedDocumentItem } from '../../../types/sharedWithMe';
import { TranslationDictionary } from '../../../lib/translations';

interface Checkpoint4ScheduledModalProps {
  document: SharedDocumentItem | null;
  onClose: () => void;
  t: TranslationDictionary;
}

export const Checkpoint4ScheduledModal: React.FC<Checkpoint4ScheduledModalProps> = ({
  document: doc,
  onClose,
  t,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && doc) {
        onClose();
      }
    };
    if (doc) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [doc, onClose]);

  if (!doc) return null;

  const isViewOnly = doc.effectivePermission === 'VIEW_ONLY';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.screen06Checkpoint4ModalTitle}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      {/* Modal Dialog Card */}
      <div className="relative z-10 bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-brand-600">
            <CalendarClock className="w-6 h-6 text-brand-600" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 min-h-[40px] min-w-[40px] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-brand-700 text-xs font-bold border border-blue-200 mb-1.5">
            Screen 06 • Checkpoint 4
          </span>
          <h3 className="text-lg font-bold text-navy-950 tracking-tight">
            {t.screen06Checkpoint4ModalTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {t.screen06Checkpoint4ModalNotice}
          </p>
        </div>

        {/* Selected Document Summary Card */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2 text-xs">
          <p className="font-bold text-slate-900 truncate">{doc.title}</p>
          <div className="flex items-center gap-2 text-slate-600 flex-wrap">
            <span>{doc.patientName}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              {isViewOnly ? (
                <>
                  <Eye className="w-3 h-3 text-brand-600" />
                  {t.screen06PermViewOnly}
                </>
              ) : (
                <>
                  <Download className="w-3 h-3 text-indigo-600" />
                  {t.screen06PermViewDownload}
                </>
              )}
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            File: {doc.originalFileName} ({Math.round(doc.fileSize / 1024)} KB)
          </p>
        </div>

        {/* Informational callout */}
        <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-brand-950 leading-relaxed">
          <p className="font-semibold mb-1 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-brand-600" />
            Security & Authorization Active
          </p>
          <p className="text-slate-600">
            Multi-grant conflict resolution, Active Supremacy, and server-authoritative expiration are fully operational on the backend. Document viewing modal and streaming decryption downloads will connect here in Checkpoint 4.
          </p>
        </div>

        {/* Close Button */}
        <div className="pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs min-h-[44px] transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>Got it</span>
          </button>
        </div>
      </div>
    </div>
  );
};

