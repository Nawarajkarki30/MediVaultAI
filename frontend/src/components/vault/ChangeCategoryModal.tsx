import React, { useState, useEffect, useRef } from 'react';
import { X, Tag, Check } from 'lucide-react';
import { VaultDocument, VaultCategory } from '../../types/vault';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface ChangeCategoryModalProps {
  document: VaultDocument | null;
  onClose: () => void;
  language: DashboardLanguage;
  onSave: (id: string, newCategory: VaultCategory, labelEn: string, labelNe: string) => void;
}

export const ChangeCategoryModal: React.FC<ChangeCategoryModalProps> = ({
  document,
  onClose,
  language,
  onSave,
}) => {
  const t = TRANSLATIONS[language];
  const selectRef = useRef<HTMLSelectElement>(null);
  const [selectedCat, setSelectedCat] = useState<VaultCategory>('lab-reports');

  const categories: { id: VaultCategory; labelEn: string; labelNe: string }[] = [
    { id: 'lab-reports', labelEn: 'Laboratory Reports', labelNe: 'प्रयोगशाला रिपोर्ट' },
    { id: 'prescriptions', labelEn: 'Prescriptions', labelNe: 'प्रेस्क्रिप्सन' },
    { id: 'imaging-reports', labelEn: 'Imaging Reports', labelNe: 'इमेजिङ रिपोर्ट' },
    { id: 'discharge-summaries', labelEn: 'Discharge Summaries', labelNe: 'डिस्चार्ज सारांश' },
    { id: 'consultation-notes', labelEn: 'Consultation Notes', labelNe: 'परामर्श टिपोट' },
    { id: 'other', labelEn: 'Other Medical Documents', labelNe: 'अन्य मेडिकल कागजात' },
  ];

  useEffect(() => {
    if (document) {
      setSelectedCat(document.category);
      selectRef.current?.focus();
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
    const match = categories.find((c) => c.id === selectedCat);
    if (match) {
      onSave(document.id, selectedCat, match.labelEn, match.labelNe);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-center justify-center p-4 bg-[#16201B]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-cat-heading"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-md bg-white rounded-[22px] shadow-2xl border border-[#DCE5DF] overflow-hidden z-10 flex flex-col p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#EFF4F1] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EAF5EC] text-[#075D30] flex items-center justify-center">
              <Tag className="w-4 h-4" />
            </div>
            <h2 id="change-cat-heading" className="text-sm font-bold text-[#1E2629]">
              {t.changeCategory}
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
            <label htmlFor="cat-select" className="block text-xs font-medium text-[#2A3438] mb-1.5">
              Select Category
            </label>
            <select
              ref={selectRef}
              id="cat-select"
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value as VaultCategory)}
              className="w-full px-3.5 h-10 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] bg-[#FCFDFC] focus:bg-white focus:outline-none focus:border-[#076839] focus:ring-2 focus:ring-[#076839]/15"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === 'en' ? c.labelEn : c.labelNe}
                </option>
              ))}
            </select>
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
              <span>Apply</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
