// frontend/src/components/family/sharedWithMe/SharedDocumentCard.tsx
// MediVault AI — Clean Stationery Shared Document Row (Zero Dangling Mobile Dots)

import React from 'react';
import { Eye, Download, Calendar, ChevronRight, AlertCircle, Clock } from 'lucide-react';
import { SharedDocumentItem } from '../../../types/sharedWithMe';
import { DashboardLanguage } from '../../../types/dashboard';
import { TranslationDictionary } from '../../../lib/translations';
import { localizeRelationship } from '../../../lib/familyLocalization';

interface SharedDocumentCardProps {
  document: SharedDocumentItem;
  onViewDetails: (doc: SharedDocumentItem) => void;
  t: TranslationDictionary;
  language?: DashboardLanguage;
}

export const SharedDocumentCard: React.FC<SharedDocumentCardProps> = ({
  document: doc,
  onViewDetails,
  t,
  language = 'en',
}) => {
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'LABORATORY_REPORT':
        return t.screen05CategoryLab || 'Lab Report';
      case 'IMAGING_REPORT':
        return t.screen05CategoryImaging || 'Imaging';
      case 'PRESCRIPTION':
        return t.screen05CategoryPrescription || 'Prescription';
      case 'DISCHARGE_SUMMARY':
        return t.screen05CategoryDischarge || 'Discharge Summary';
      default:
        return category
          .replace(/_/g, ' ')
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase());
    }
  };

  const daysUntilExpiry = React.useMemo(() => {
    if (!doc.metadataExpiresAt) return null;
    const expiryTime = new Date(doc.metadataExpiresAt).getTime();
    const diff = Math.ceil((expiryTime - Date.now()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [doc.metadataExpiresAt]);

  const daysUntilDownloadTransition = React.useMemo(() => {
    if (!doc.nextPermissionTransition?.transitionAt) return null;
    const transTime = new Date(doc.nextPermissionTransition.transitionAt).getTime();
    const diff = Math.ceil((transTime - Date.now()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [doc.nextPermissionTransition]);

  const isViewOnly = doc.effectivePermission === 'VIEW_ONLY';
  const isActive = doc.effectiveStatus === 'ACTIVE';
  const isExpired = doc.effectiveStatus === 'EXPIRED';
  const isRevoked = doc.effectiveStatus === 'REVOKED';

  return (
    <article
      data-testid={`shared-document-card-${doc.documentId}`}
      className="px-4 py-3.5 sm:px-5 sm:py-4 hover:bg-[#FAF9F5]/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        {/* Crisp Soft-Rose PDF Stamp */}
        <div className="w-10 h-10 rounded-xl bg-[#FDF2F2] border border-[#F3D4D4] flex items-center justify-center shrink-0 mt-0.5">
          <span className="text-[10px] font-bold uppercase tracking-tight text-[#C23B3B]">
            PDF
          </span>
        </div>

        <div className="min-w-0 flex-1">
          {/* Title + Status + Permission */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3 className="text-[14px] sm:text-[15px] font-bold text-[#1E2629] leading-snug mr-1">
              {doc.title}
            </h3>

            {isActive && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EEF5F0] text-[#075D30]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#078353]" aria-hidden="true" />
                {t.screen06StatusActive}
              </span>
            )}
            {isExpired && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FDF6EA] text-[#9A630F]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9851A]" aria-hidden="true" />
                {t.screen06StatusExpired}
              </span>
            )}
            {isRevoked && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FDF2F2] text-[#C23B3B]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C23B3B]" aria-hidden="true" />
                {t.screen06StatusRevoked}
              </span>
            )}

            {isViewOnly ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F4F5F0] text-[#4C5A61] border border-[#E5E9E4]">
                <Eye className="w-3 h-3 text-[#64737A]" aria-hidden="true" />
                {t.screen06PermViewOnly}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EEF5F0] text-[#075D30] border border-[#CFE2D5]">
                <Download className="w-3 h-3 text-[#075D30]" aria-hidden="true" />
                {t.screen06PermViewDownload}
              </span>
            )}
          </div>

          {/* Clean Stacked / Inline Metadata (Zero Dangling Mobile Bullet) */}
          <div className="mt-1 flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 text-xs text-[#64737A]">
            <span>
              <strong className="font-semibold text-[#3B4A50]">
                {getCategoryLabel(doc.category)}
              </strong>{' '}
              · {formatFileSize(doc.fileSize)}
            </span>
            <span className="hidden sm:inline text-[#C8D0CA]" aria-hidden="true">
              ·
            </span>
            <span>
              {t.screen06SharedBy.replace('{name}', doc.patientName)}
              {doc.relationship ? ` (${localizeRelationship(doc.relationship, language)})` : ''}
            </span>
          </div>

          {/* Expiry + Transition Notice */}
          <div className="mt-1.5 flex items-center gap-2.5 text-[11px] text-[#64737A] flex-wrap">
            {isActive && daysUntilExpiry !== null && (
              <span className="inline-flex items-center gap-1 font-medium text-[#5B6970]">
                <Calendar className="w-3 h-3 text-[#7B8990]" aria-hidden="true" />
                {t.screen06ExpiresInDays.replace('{days}', String(daysUntilExpiry))}
              </span>
            )}

            {doc.nextPermissionTransition && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FDF6EA] text-[#9A630F] border border-[#F2DFBA] text-[11px] font-semibold">
                <Clock className="w-3 h-3 text-[#C9851A] shrink-0" aria-hidden="true" />
                {t.screen06TransitionNotice.replace(
                  '{days}',
                  String(daysUntilDownloadTransition ?? 0)
                )}
              </span>
            )}

            {doc.isUnavailable && (
              <span className="inline-flex items-center gap-1 text-[#C9851A] font-medium">
                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                {t.screen06UnavailableNotice}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* View Details CTA */}
      <div className="sm:shrink-0 flex items-center justify-end">
        <button
          type="button"
          onClick={() => onViewDetails(doc)}
          aria-label={`View details for ${doc.title}`}
          className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#075D30] bg-[#F5FAF7] sm:bg-transparent hover:bg-[#EEF5F0] border border-[#DCEAE0] sm:border-transparent hover:border-[#CFE2D5] min-h-[40px] w-full sm:w-auto transition-colors cursor-pointer"
        >
          <span>{t.screen06ViewDetails}</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
