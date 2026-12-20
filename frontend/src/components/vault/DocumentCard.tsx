import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreHorizontal } from 'lucide-react';
import { VaultDocument, VaultProcessingStatus } from '../../types/vault';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface DocumentCardProps {
  document: VaultDocument;
  language: DashboardLanguage;
  onOpenActionMenu: (doc: VaultDocument) => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  language,
  onOpenActionMenu,
}) => {
  const navigate = useNavigate();
  const t = TRANSLATIONS[language];

  const renderStatusDot = (status: VaultProcessingStatus) => {
    switch (status) {
      case 'reviewed':
        return (
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#24322B] truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-[#077A45] shrink-0" aria-hidden="true" />
            <span className="truncate">{t.statusReviewed}</span>
          </span>
        );
      case 'pending-review':
        return (
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#7A5114] truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C7831B] shrink-0" aria-hidden="true" />
            <span className="truncate">{t.statusPendingReview}</span>
          </span>
        );
      case 'uploaded':
        return (
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#53616A] truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8D9BA2] shrink-0" aria-hidden="true" />
            <span className="truncate">{t.statusUploaded}</span>
          </span>
        );
      case 'not-available':
        return (
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#76848B] truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-[#BAC4C9] shrink-0" aria-hidden="true" />
            <span className="truncate">{t.statusNotAvailable}</span>
          </span>
        );
    }
  };

  /* Tactile Miniature Paper-Sheet Preview Stage (Zero Cartoon Icons or Black Boxes) */
  const renderMiniPaperPreview = () => {
    if (document.previewType === 'imaging') {
      return (
        <div className="w-[74%] h-[88%] bg-white rounded-t-md border border-b-0 border-[#DCE3DE] shadow-[0_-2px_8px_rgba(20,36,26,0.04)] p-2 flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="h-1 w-10 rounded-full bg-[#CBD5CF]" />
            <span className="text-[7px] font-semibold uppercase tracking-wider text-[#7A8990]">
              SCAN
            </span>
          </div>
          <div className="flex-1 rounded-[4px] bg-[#E8ECEA] border border-[#D8DFDB] flex items-center justify-center">
            <div className="w-8 h-6 rounded-full border border-[#96A59E]/70 flex items-center justify-center">
              <div className="w-3.5 h-3.5 rounded-full border border-[#96A59E]/50" />
            </div>
          </div>
        </div>
      );
    }

    if (document.previewType === 'prescription') {
      return (
        <div className="w-[74%] h-[88%] bg-white rounded-t-md border border-b-0 border-[#DCE3DE] shadow-[0_-2px_8px_rgba(20,36,26,0.04)] p-2.5 flex flex-col gap-1.5">
          <div className="flex items-center justify-between border-b border-[#EAF0EC] pb-1">
            <span className="text-[10px] font-serif font-bold text-[#075D30] leading-none">Rx</span>
            <span className="h-1 w-9 rounded-full bg-[#D8E1DC]" />
          </div>
          <div className="space-y-1 pt-0.5">
            <span className="block h-1.5 w-4/5 rounded-full bg-[#D5DFD9]" />
            <span className="block h-1 w-3/5 rounded-full bg-[#E8EEEA]" />
            <span className="block h-1.5 w-3/4 rounded-full bg-[#D5DFD9] mt-1.5" />
            <span className="block h-1 w-1/2 rounded-full bg-[#E8EEEA]" />
          </div>
        </div>
      );
    }

    // Lab report / structured clinical document sheet
    return (
      <div className="w-[74%] h-[88%] bg-white rounded-t-md border border-b-0 border-[#DCE3DE] shadow-[0_-2px_8px_rgba(20,36,26,0.04)] p-2.5 flex flex-col gap-1.5">
        <div className="flex items-center justify-between border-b border-[#075D30]/35 pb-1">
          <span className="h-1.5 w-12 rounded-full bg-[#BAC8C0]" />
          <span className="h-1 w-6 rounded-full bg-[#DCE4DF]" />
        </div>
        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="h-1 w-14 rounded-full bg-[#D7E0DA]" />
            <span className="h-1 w-5 rounded-full bg-[#077A45]/45" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="h-1 w-12 rounded-full bg-[#E3EAE6]" />
            <span className="h-1 w-6 rounded-full bg-[#077A45]/45" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="h-1 w-16 rounded-full bg-[#D7E0DA]" />
            <span className="h-1 w-4 rounded-full bg-[#C7831B]/55" />
          </div>
        </div>
      </div>
    );
  };

  const handleCardClick = () => {
    navigate(`/patient/vault/${document.id}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group relative bg-white rounded-xl border border-[#E4EAE6] hover:border-[#BFD2C6] hover:shadow-[0_10px_24px_-14px_rgba(14,38,24,0.12)] transition-all duration-200 cursor-pointer overflow-hidden flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#076839]/40"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
      aria-label={`View ${document.title}`}
    >
      {/* Upper Tactile Paper-Sheet Preview Stage */}
      <div className="relative h-28 bg-[#F2F4F1] border-b border-[#E9EFEA] pt-3.5 px-3 flex items-end justify-center overflow-hidden">
        {/* Subtle Corner File Type Label */}
        <span className="absolute top-2.5 left-2.5 text-[9.5px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded bg-white/90 text-[#53616A] border border-[#E2E8E3]">
          {document.fileType}
        </span>

        {/* Action Menu Trigger */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenActionMenu(document);
          }}
          aria-label={`Options for ${document.title}`}
          className="absolute top-2 right-2 p-1.5 rounded-lg text-[#6E7D84] hover:text-[#1D2427] bg-white/80 hover:bg-white border border-transparent hover:border-[#DDE5DF] transition-colors min-h-[30px] min-w-[30px] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#076839]/40"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>

        {renderMiniPaperPreview()}
      </div>

      {/* Lower Quiet Metadata Area */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-0.5">
          <h3 className="text-[13.5px] font-semibold text-[#1D2427] group-hover:text-[#075D30] transition-colors line-clamp-1">
            {document.title}
          </h3>
          <p className="text-[12px] text-[#73828A] line-clamp-1">{document.facility}</p>
        </div>

        <div className="pt-2 border-t border-[#EFF3F0] flex items-center justify-between gap-2">
          {renderStatusDot(document.status)}
          <span className="text-[11px] text-[#839198] tabular-nums shrink-0">
            {document.documentDateDisplay}
          </span>
        </div>
      </div>
    </div>
  );
};
