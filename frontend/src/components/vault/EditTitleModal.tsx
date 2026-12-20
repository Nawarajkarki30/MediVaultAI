import React, { useState, useEffect, useRef } from 'react';
import { X, Edit3, Check } from 'lucide-react';
import { VaultDocument } from '../../types/vault';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface EditTitleModalProps {
  document: VaultDocument | null;
  onClose: () => void;
  language: DashboardLanguage;
  onSave: (id: string, newTitle: string) => void;
}

export const EditTitleModal: React.FC<EditTitleModalProps> = ({
  document,
  onClose,
  language,
  onSave,
}) => {
  const t = TRANSLATIONS[language];
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (document) {
      setTitle(document.title);
      inputRef.current?.focus();
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [document, onClose]);

  if (!document) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onSave(document.id, title.trim());
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-center justify-center p-4 bg-[#16201B]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-title-heading"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-md bg-white rounded-[22px] shadow-2xl border border-[#DCE5DF] overflow-hidden z-10 flex flex-col p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#EFF4F1] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EAF5EC] text-[#075D30] flex items-center justify-center">
              <Edit3 className="w-4 h-4" />
            </div>
            <h2 id="edit-title-heading" className="text-sm font-bold text-[#1E2629]">
              {t.editTitle}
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="doc-title-input"
              className="block text-xs font-medium text-[#2A3438] mb-1.5"
            >
              Document Name
            </label>
            <input
              ref={inputRef}
              id="doc-title-input"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 h-10 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] bg-[#FCFDFC] focus:bg-white focus:outline-none focus:border-[#076839] focus:ring-2 focus:ring-[#076839]/15"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-9 rounded-full text-xs font-semibold text-[#53616A] hover:bg-[#F2F6F3]"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 h-9 rounded-full text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26]"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
