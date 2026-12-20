import React, { useState } from 'react';
import { Edit3, Check, AlertCircle } from 'lucide-react';
import { VaultDocument } from '../../types/vault';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface DocumentDetailProps {
  document: VaultDocument;
  language: DashboardLanguage;
  onEditDetails: () => void;
  onSaveNotes: (newNotes: string) => void;
}

export const DocumentDetail: React.FC<DocumentDetailProps> = ({
  document,
  language,
  onEditDetails,
  onSaveNotes,
}) => {
  const t = TRANSLATIONS[language];
  const [notes, setNotes] = useState(document.notes || '');
  const [isSaved, setIsSaved] = useState(false);

  const handleSaveNotes = () => {
    onSaveNotes(notes);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
    }, 2400);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E5E9E4] p-4 sm:p-5 space-y-5">
      {/* 1. Personal Notes First (What Patients Actually Interact With) */}
      <div className="space-y-2">
        <label
          htmlFor="vault-doc-notes"
          className="text-[13px] font-semibold text-[#1E2629] block"
        >
          {t.notesHeader}
        </label>
        <textarea
          id="vault-doc-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t.notesPlaceholder}
          className="w-full p-3 rounded-xl border border-[#DCE2DD] text-[13px] text-[#1E2629] placeholder:text-[#8A989E] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#075D30] focus:ring-2 focus:ring-[#075D30]/15 transition-colors resize-none"
        />

        <div className="flex items-center justify-between gap-3 pt-0.5">
          {isSaved ? (
            <span className="text-[#075D30] text-xs font-semibold flex items-center gap-1">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              {t.noteSaved}
            </span>
          ) : (
            <span className="text-[11px] text-[#7A888E]">
              {language === 'en'
                ? 'Private notes visible only to you.'
                : 'यो निजी टिपोट तपाईंले मात्र देख्न सक्नुहुन्छ।'}
            </span>
          )}

          <button
            type="button"
            onClick={handleSaveNotes}
            className="px-4 h-9 rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
          >
            {t.saveNoteBtn}
          </button>
        </div>
      </div>

      {/* 2. Quiet Technical File Information Last (Deprioritized for Normal Users) */}
      <div className="space-y-2.5 pt-4 border-t border-[#EEF1EC]">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-[#5C6B72]">{t.documentDetails}</h3>
          <button
            type="button"
            onClick={onEditDetails}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#075D30] hover:underline"
          >
            <Edit3 className="w-3 h-3" aria-hidden="true" />
            <span>{t.editDetailsBtn}</span>
          </button>
        </div>

        <dl className="divide-y divide-[#F1F3EF] text-xs">
          <div className="py-2 flex items-center justify-between gap-4">
            <dt className="text-[#6E7D84]">{t.documentDate}</dt>
            <dd className="font-medium text-[#1E2629] tabular-nums">
              {document.documentDateDisplay}
            </dd>
          </div>
          <div className="py-2 flex items-center justify-between gap-4">
            <dt className="text-[#6E7D84]">{t.addedDate}</dt>
            <dd className="font-medium text-[#1E2629] tabular-nums">{document.addedDateDisplay}</dd>
          </div>
          <div className="py-2 flex items-center justify-between gap-4">
            <dt className="text-[#6E7D84]">{t.fileType}</dt>
            <dd className="font-medium text-[#1E2629] tabular-nums">
              {document.fileType} · {document.fileSize}
            </dd>
          </div>
          <div className="py-2 flex items-center justify-between gap-4">
            <dt className="text-[#6E7D84]">{t.facility}</dt>
            <dd className="font-medium text-[#1E2629] text-right truncate">{document.facility}</dd>
          </div>
          {document.doctorName && (
            <div className="py-2 flex items-center justify-between gap-4">
              <dt className="text-[#6E7D84]">{t.physician}</dt>
              <dd className="font-medium text-[#1E2629] text-right">{document.doctorName}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Quiet Informational Medical Disclaimer */}
      <div className="pt-3 border-t border-[#EEF1EC] text-[11px] text-[#78858C] flex items-start gap-2 leading-relaxed">
        <AlertCircle className="w-3.5 h-3.5 text-[#8E9CA3] shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          MediVault AI is an informational tool and does not provide medical advice. Always consult
          a qualified healthcare professional.
        </span>
      </div>
    </div>
  );
};
