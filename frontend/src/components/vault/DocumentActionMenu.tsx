import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Eye, Edit3, Tag, Download, Share2, FileSearch, Trash2 } from 'lucide-react';
import { VaultDocument } from '../../types/vault';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { vaultApi } from '../../services/vault.api';

interface DocumentActionMenuProps {
  document: VaultDocument | null;
  onClose: () => void;
  language: DashboardLanguage;
  onEditTitle: (doc: VaultDocument) => void;
  onChangeCategory: (doc: VaultDocument) => void;
  onDelete: (doc: VaultDocument) => void;
  onComingSoon: (featureName: string) => void;
}

export const DocumentActionMenu: React.FC<DocumentActionMenuProps> = ({
  document,
  onClose,
  language,
  onEditTitle,
  onChangeCategory,
  onDelete,
}) => {
  const navigate = useNavigate();
  const t = TRANSLATIONS[language];
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (document) {
      closeBtnRef.current?.focus();
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [document, onClose]);

  if (!document) return null;

  const handleDownload = async () => {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      document.id
    );
    if (isUuid) {
      try {
        await vaultApi.downloadDocument(
          document.id,
          `${document.title.replace(/\s+/g, '_')}.${document.fileType.toLowerCase()}`
        );
        onClose();
        return;
      } catch (err) {
        console.error('Download error:', err);
      }
    }

    const element = window.document.createElement('a');
    const fileContent = `MEDIVAULT AI — MEDICAL DOCUMENT RECORD\n\nDocument: ${document.title}\nFacility: ${document.facility}\nDate: ${document.documentDateDisplay}\nCategory: ${document.categoryLabelEn}\nStatus: ${document.status}\n\nSummary:\n${document.summaryEn || 'Stored privately in your encrypted MediVault.'}\n\nNotes:\n${document.notes || 'None'}\n\nNotice: MediVault AI is an informational tool and does not provide medical advice.`;
    const file = new Blob([fileContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${document.title.replace(/\s+/g, '_')}.txt`;
    window.document.body.appendChild(element);
    element.click();
    window.document.body.removeChild(element);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-center justify-center p-4 bg-[#16201B]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="actions-menu-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-sm bg-white rounded-[22px] shadow-2xl border border-[#DCE5DF] overflow-hidden z-10 flex flex-col p-4 space-y-2.5">
        <div className="flex items-center justify-between border-b border-[#EFF4F1] pb-2.5 px-2">
          <div className="min-w-0 pr-2">
            <h3 id="actions-menu-title" className="text-[13px] font-bold text-[#1E2629] truncate">
              {document.title}
            </h3>
            <p className="text-[11px] text-[#6E7D84] truncate">{document.facility}</p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="p-1.5 rounded-full text-[#7A8990] hover:text-[#1E2629] hover:bg-[#F2F6F3] min-h-[34px] min-w-[34px] flex items-center justify-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#076839]/40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(`/patient/vault/${document.id}/intelligence`);
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-[#075D30] bg-[#EAF5EC] hover:bg-[#DCF0E0] transition-colors text-left"
            data-testid="menu-doc-intelligence-btn"
          >
            <div className="flex items-center gap-3">
              <FileSearch className="w-4 h-4 text-[#076839]" />
              <span>{t.intelligenceTitle}</span>
            </div>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-white text-[#075D30]">
              {t.betaBadge}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(`/patient/vault/${document.id}`);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-[#1E2629] hover:bg-[#F3F7F4] transition-colors text-left"
          >
            <Eye className="w-4 h-4 text-[#6E7D84]" />
            <span>{t.viewDocument}</span>
          </button>

          <button
            type="button"
            onClick={() => onEditTitle(document)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-[#1E2629] hover:bg-[#F3F7F4] transition-colors text-left"
          >
            <Edit3 className="w-4 h-4 text-[#6E7D84]" />
            <span>{t.editTitle}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeCategory(document)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-[#1E2629] hover:bg-[#F3F7F4] transition-colors text-left"
          >
            <Tag className="w-4 h-4 text-[#6E7D84]" />
            <span>{t.changeCategory}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-[#1E2629] hover:bg-[#F3F7F4] transition-colors text-left"
          >
            <Download className="w-4 h-4 text-[#6E7D84]" />
            <span>{t.downloadBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              navigate('/patient/family-sharing/invite');
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-[#1E2629] hover:bg-[#F3F7F4] transition-colors text-left"
          >
            <Share2 className="w-4 h-4 text-[#6E7D84]" />
            <span>{t.shareFamilyComingSoon}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(`/patient/explanations/${document.id}`);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-[#1E2629] hover:bg-[#F3F7F4] transition-colors text-left"
          >
            <FileSearch className="w-4 h-4 text-[#6E7D84]" />
            <span>{t.explainAIComingSoon}</span>
          </button>

          <div className="pt-1 border-t border-[#EFF4F1]">
            <button
              type="button"
              onClick={() => onDelete(document)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors text-left"
            >
              <Trash2 className="w-4 h-4 text-rose-600" />
              <span>{t.deleteDocument}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
