// frontend/src/components/family/sharedWithMe/SharedDocumentCard.tsx
// MediVault AI — Screen 06: Stacked Document Card
// Displays red PDF thumbnail, title, metadata line, status chip, permission chip, expiration, transition notice, and "View Details >".

import React from 'react';
import { FileText, Eye, Download, Calendar, ChevronRight, AlertCircle, Clock } from 'lucide-react';
import { SharedDocumentItem } from '../../../types/sharedWithMe';
import { TranslationDictionary } from '../../../lib/translations';

interface SharedDocumentCardProps {
  document: SharedDocumentItem;
  onViewDetails: (doc: SharedDocumentItem) => void;
  t: TranslationDictionary;
}

export const SharedDocumentCard: React.FC<SharedDocumentCardProps> = ({
  document: doc,
  onViewDetails,
  t,
}) => {
  // Format file size in KB or MB
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Format category label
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
        return category.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
    }
  };

  // Calculate days remaining until metadata expires
  const daysUntilExpiry = React.useMemo(() => {
    if (!doc.metadataExpiresAt) return null;
    const expiryTime = new Date(doc.metadataExpiresAt).getTime();
    const nowTime = Date.now();
    const diff = Math.ceil((expiryTime - nowTime) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [doc.metadataExpiresAt]);

  // Days until download transition if applicable
  const daysUntilDownloadTransition = React.useMemo(() => {
    if (!doc.nextPermissionTransition?.transitionAt) return null;
    const transTime = new Date(doc.nextPermissionTransition.transitionAt).getTime();
    const nowTime = Date.now();
    const diff = Math.ceil((transTime - nowTime) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [doc.nextPermissionTransition]);

  const isViewOnly = doc.effectivePermission === 'VIEW_ONLY';
  const isActive = doc.effectiveStatus === 'ACTIVE';
  const isExpired = doc.effectiveStatus === 'EXPIRED';
  const isRevoked = doc.effectiveStatus === 'REVOKED';

  return (
    <div
      data-testid={`shared-document-card-${doc.documentId}`}
      className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs hover:shadow-xs hover:border-blue-200 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      {/* Left side: Thumbnail & Main Document Info */}
      <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
        {/* Red PDF Icon Badge */}
        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-rose-50 border border-rose-100 flex flex-col items-center justify-center text-rose-600 shrink-0 shadow-2xs">
          <FileText className="w-5 h-5 text-rose-500" />
          <span className="text-[9px] font-black uppercase tracking-tight text-rose-700 leading-none mt-0.5">
            PDF
          </span>
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          {/* Title & Badges */}
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="text-sm sm:text-base font-bold text-navy-950 truncate max-w-full">
              {doc.title}
            </h3>

            {/* Status Badge */}
            {isActive && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {t.screen06StatusActive}
              </span>
            )}
            {isExpired && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                {t.screen06StatusExpired}
              </span>
            )}
            {isRevoked && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                {t.screen06StatusRevoked}
              </span>
            )}

            {/* Permission Badge */}
            {isViewOnly ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-brand-700 border border-blue-200">
                <Eye className="w-3 h-3 text-brand-600" />
                {t.screen06PermViewOnly}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Download className="w-3 h-3 text-indigo-600" />
                {t.screen06PermViewDownload}
              </span>
            )}
          </div>

          {/* Metadata Line */}
          <p className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-slate-700">{getCategoryLabel(doc.category)}</span>
            <span className="text-slate-300">•</span>
            <span>{formatFileSize(doc.fileSize)}</span>
            <span className="text-slate-300">•</span>
            <span>
              {t.screen06SharedBy.replace('{name}', doc.patientName)}
              {doc.relationship ? ` (${doc.relationship})` : ''}
            </span>
          </p>

          {/* Expiration line & Permission Transition */}
          <div className="mt-2 flex items-center gap-3 text-xs text-slate-500 flex-wrap">
            {isActive && daysUntilExpiry !== null && (
              <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {t.screen06ExpiresInDays.replace('{days}', String(daysUntilExpiry))}
              </span>
            )}

            {/* Multi-Grant Next Permission Transition Notification */}
            {doc.nextPermissionTransition && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">
                <Clock className="w-3 h-3 text-amber-600 shrink-0" />
                {t.screen06TransitionNotice.replace(
                  '{days}',
                  String(daysUntilDownloadTransition ?? 0)
                )}
              </span>
            )}

            {/* Document Unavailable Notice */}
            {doc.isUnavailable && (
              <span className="inline-flex items-center gap-1 text-amber-600 text-[11px] font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {t.screen06UnavailableNotice}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right side: View Details Action Button */}
      <div className="sm:shrink-0 flex items-center justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
        <button
          type="button"
          onClick={() => onViewDetails(doc)}
          aria-label={`View details for ${doc.title}`}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl text-xs font-semibold text-brand-600 hover:text-brand-700 hover:bg-blue-50 border border-transparent hover:border-blue-200 min-h-[44px] transition-colors"
        >
          <span>{t.screen06ViewDetails}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

