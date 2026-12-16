// frontend/src/components/family/invitation/InvitationDocumentsList.tsx
// MediVault AI — Screen 05: Selected Documents Manifest Component
// Renders the authorized document list with PDF tag, title, clinical category pill, and file size.

import React from 'react';
import { FileText } from 'lucide-react';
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
  // Format bytes helper
  const formatBytes = (bytes: number): string => {
    if (!bytes || bytes === 0) return '0 B';
    const mb = bytes / (1024 * 1024);
    if (mb >= 0.1) return `${mb.toFixed(1)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
  };

  // Map backend categories to localized labels and styles
  const getCategoryMeta = (category: string) => {
    switch (category) {
      case 'LABORATORY_REPORT':
        return {
          label: t.screen05CategoryLab,
          className: 'bg-blue-50 text-blue-700 border-blue-200/80',
        };
      case 'IMAGING_REPORT':
        return {
          label: t.screen05CategoryImaging,
          className: 'bg-purple-50 text-purple-700 border-purple-200/80',
        };
      case 'PRESCRIPTION':
        return {
          label: t.screen05CategoryPrescription,
          className: 'bg-amber-50 text-amber-700 border-amber-200/80',
        };
      case 'DISCHARGE_SUMMARY':
        return {
          label: t.screen05CategoryDischarge,
          className: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
        };
      default:
        return {
          label: t.screen05CategoryOther,
          className: 'bg-slate-100 text-slate-700 border-slate-200/80',
        };
    }
  };

  return (
    <div className="space-y-3">
      {/* Manifest Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-navy-950 uppercase tracking-wider">
            {t.screen05SelectedDocuments}{' '}
            <span className="text-slate-400 font-normal">({documents.length})</span>
          </h3>
        </div>
      </div>

      {/* Manifest Items List */}
      {documents.length === 0 ? (
        <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400">
          No documents were attached to this invitation.
        </div>
      ) : (
        <ul
          role="list"
          data-testid="selected-documents-manifest"
          aria-label={t.screen05SelectedDocuments}
          className="space-y-2.5"
        >
          {documents.map((doc) => {
            const cat = getCategoryMeta(doc.category);
            return (
              <li
                key={doc.id}
                data-testid={`document-item-${doc.id}`}
                className="bg-slate-50/60 hover:bg-slate-50 border border-slate-200/80 rounded-xl p-3 sm:p-3.5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4"
              >
                {/* Left: PDF badge + File Name */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    aria-label="PDF Document"
                    className="w-9 h-9 rounded-lg bg-red-50 border border-red-100 flex flex-col items-center justify-center shrink-0"
                  >
                    <span className="text-[10px] font-black tracking-tight text-red-600 uppercase">
                      PDF
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className="text-xs sm:text-sm font-semibold text-slate-900 truncate"
                      title={doc.title}
                    >
                      {doc.title}
                    </p>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {formatBytes(doc.fileSizeBytes)}
                    </span>
                  </div>
                </div>

                {/* Right: Category Badge */}
                <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${cat.className}`}
                  >
                    {cat.label}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
