import React, { useEffect, useRef } from 'react';
import { X, AlertTriangle, Trash2 } from 'lucide-react';
import { VaultDocument } from '../../types/vault';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface DeleteConfirmModalProps {
  document: VaultDocument | null;
  onClose: () => void;
  language: DashboardLanguage;
  onConfirm: (id: string) => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  document,
  onClose,
  language,
  onConfirm,
}) => {
  const t = TRANSLATIONS[language];
  const deleteBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (document) {
      deleteBtnRef.current?.focus();
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [document, onClose]);

  if (!document) return null;

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-center justify-center p-4 bg-[#16201B]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-heading"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-md bg-white rounded-[22px] shadow-2xl border border-[#DCE5DF] overflow-hidden z-10 flex flex-col p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#EFF4F1] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h2 id="delete-confirm-heading" className="text-sm font-bold text-[#1E2629]">
              {t.deleteConfirmTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="p-1.5 rounded-full text-[#7A8990] hover:text-[#1E2629] hover:bg-[#F2F6F3]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs text-[#53616A] leading-relaxed">{t.deleteConfirmDesc}</p>
          <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4ECE7] text-xs font-semibold text-[#1E2629]">
            {document.title} ({document.facility} · {document.documentDateDisplay})
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-9 rounded-full text-xs font-semibold text-[#53616A] hover:bg-[#F2F6F3]"
          >
            {t.cancelBtn}
          </button>
          <button
            ref={deleteBtnRef}
            type="button"
            onClick={() => {
              onConfirm(document.id);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-5 h-9 rounded-full text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.confirmDeleteBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
