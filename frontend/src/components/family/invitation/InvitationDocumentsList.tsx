// frontend/src/components/family/invitation/InvitationDocumentsList.tsx
// MediVault AI — Calm Stationery Selected Documents Manifest

import React from 'react';
import { InvitationReviewDocumentDTO } from '../../../types/familySharingInvite';
import { TranslationDictionary } from '../../../lib/translations';
import { DashboardLanguage } from '../../../types/dashboard';

interface InvitationDocumentsListProps {
  documents: InvitationReviewDocumentDTO[];
  t: TranslationDictionary;
  language?: DashboardLanguage;
}

export const InvitationDocumentsList: React.FC<InvitationDocumentsListProps> = ({
  documents,
  t,
}) => {
  const formatBytes = (bytes: number): string => {
    if (!bytes || bytes === 0) return '0 B';
    const mb = bytes / (1024 * 1024);
    if (mb >= 0.1) return `${mb.toFixed(1)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'LABORATORY_REPORT':
        return t.screen05CategoryLab;
      case 'IMAGING_REPORT':
        return t.screen05CategoryImaging;
      case 'PRESCRIPTION':
        return t.screen05CategoryPrescription;
      case 'DISCHARGE_SUMMARY':
        return t.screen05CategoryDischarge;
      default:
        return t.screen05CategoryOther;
    }
  };

  return (
    <div className="space-y-2.5">
      <h3 className="text-xs font-bold text-[#64737A] uppercase tracking-wider">
        {t.screen05SelectedDocuments}{' '}
        <span className="text-[#8A979E] font-medium">({documents.length})</span>
      </h3>

      {documents.length === 0 ? (
        <div className="p-4 rounded-xl border border-dashed border-[#DCE2DC] text-center text-xs text-[#64737A]">
          No documents were attached to this invitation.
        </div>
      ) : (
        <ul
          role="list"
          data-testid="selected-documents-manifest"
          aria-label={t.screen05SelectedDocuments}
          className="space-y-2"
        >
          {documents.map((doc) => (
            <li
              key={doc.id}
              data-testid={`document-item-${doc.id}`}
              className="bg-[#FAF9F5] border border-[#E5E9E4] rounded-xl px-3.5 py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div
                  aria-label="PDF Document"
                  className="w-9 h-9 rounded-lg bg-[#FDF2F2] border border-[#F3D4D4] flex items-center justify-center shrink-0"
                >
                  <span className="text-[10px] font-bold tracking-tight text-[#C23B3B] uppercase">
                    PDF
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className="text-xs sm:text-[13px] font-semibold text-[#1E2629] truncate"
                    title={doc.title}
                  >
                    {doc.title}
                  </p>
                  <span className="text-[11px] text-[#64737A] tabular-nums">
                    {formatBytes(doc.fileSizeBytes)}
                  </span>
                </div>
              </div>

              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white text-[#4C5A61] border border-[#DCE2DC] shrink-0">
                {getCategoryLabel(doc.category)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
