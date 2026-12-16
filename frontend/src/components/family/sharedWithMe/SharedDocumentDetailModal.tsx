// frontend/src/components/family/sharedWithMe/SharedDocumentDetailModal.tsx
// MediVault AI — Screen 06 Checkpoint 4: Accessible Document Details & Authorized File Downloads
// Implements live metadata revalidation, honest VIEW_ONLY disclosure, server-authorized VIEW_AND_DOWNLOAD streaming,
// immediate stale-data clearing on revocation/expiration, WCAG 2.2 AA focus trap/restoration, and mobile bottom-sheet support.

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  FileText,
  Eye,
  Download,
  Calendar,
  Shield,
  User,
  Clock,
  AlertTriangle,
  Lock,
  CheckCircle2,
  Loader2,
  AlertCircle,
  LogIn,
} from 'lucide-react';
import {
  SharedDocumentItem,
  SharedDocumentDetailMetadata,
  DownloadStatusState,
  DetailAuthorizationLossReason,
} from '../../../types/sharedWithMe';
import { familySharingApi } from '../../../services/familySharing.api';
import { TranslationDictionary } from '../../../lib/translations';

export type DemoDetailModalPreset =
  | 'default'
  | 'downloading'
  | 'initiated'
  | 'permission-denied'
  | 'expired'
  | 'revoked'
  | 'unavailable'
  | 'session-expired';

interface SharedDocumentDetailModalProps {
  document: SharedDocumentItem | null;
  onClose: () => void;
  onAuthorizationLost?: (documentId: string, reason: DetailAuthorizationLossReason) => void;
  onPermissionDowngraded?: (documentId: string) => void;
  onSignInRedirect?: () => void;
  isDemo?: boolean;
  demoPreset?: DemoDetailModalPreset;
  t: TranslationDictionary;
}

function buildMetadataFromListItem(doc: SharedDocumentItem): SharedDocumentDetailMetadata {
  return {
    id: doc.documentId,
    title: doc.title,
    originalFileName: doc.originalFileName,
    mimeType: doc.mimeType,
    category: doc.category,
    fileSize: doc.fileSize,
    documentDate: doc.documentDate,
    createdAt: doc.createdAt,
    permissionLevel: doc.effectivePermission,
    grantExpiresAt: doc.metadataExpiresAt,
    patientName: doc.patientName,
    grantId: doc.authorizingGrantId,
    relationship: doc.relationship,
    effectivePermission: doc.effectivePermission,
    effectiveStatus: doc.effectiveStatus,
    canDownload: doc.canDownload && doc.effectivePermission === 'VIEW_AND_DOWNLOAD',
    metadataExpiresAt: doc.metadataExpiresAt,
    downloadExpiresAt: doc.downloadExpiresAt,
    nextPermissionTransition: doc.nextPermissionTransition,
    restrictions: {
      viewOnlyBlocksDownload: true,
      viewOnlyDoesNotPreventScreenshots: true,
      revocationCannotRecallDownloadedFiles: true,
      patientCanRevokeAnytime: true,
    },
  };
}

export const SharedDocumentDetailModal: React.FC<SharedDocumentDetailModalProps> = ({
  document: doc,
  onClose,
  onAuthorizationLost,
  onPermissionDowngraded,
  onSignInRedirect,
  isDemo = false,
  demoPreset = 'default',
  t,
}) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const triggerElementRef = useRef<HTMLElement | null>(null);

  const [isRevalidating, setIsRevalidating] = useState(false);
  const [liveMetadata, setLiveMetadata] = useState<SharedDocumentDetailMetadata | null>(null);
  const [authLossReason, setAuthLossReason] = useState<DetailAuthorizationLossReason | null>(null);
  const [downloadState, setDownloadState] = useState<DownloadStatusState>('idle');
  const [downloadErrorMsg, setDownloadErrorMsg] = useState<string | null>(null);

  // Format file size in KB or MB
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Format date string cleanly
  const formatDate = (iso: string | null | undefined) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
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
        return category
          .replace(/_/g, ' ')
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase());
    }
  };

  // Handle modal close with focus restoration
  const handleClose = useCallback(() => {
    const triggerEl = triggerElementRef.current;
    onClose();
    if (triggerEl && typeof triggerEl.focus === 'function') {
      setTimeout(() => {
        triggerEl.focus();
      }, 0);
    }
  }, [onClose]);

  // Capture triggering element & focus close button when modal opens
  useEffect(() => {
    if (doc) {
      triggerElementRef.current = document.activeElement as HTMLElement | null;
      setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 10);
    }
  }, [doc]);

  // Keyboard Escape & Focus Trap (WCAG 2.2 AA)
  useEffect(() => {
    if (!doc) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [doc, handleClose]);

  // Live metadata revalidation when opening a document
  useEffect(() => {
    if (!doc) {
      setLiveMetadata(null);
      setAuthLossReason(null);
      setDownloadState('idle');
      setDownloadErrorMsg(null);
      setIsRevalidating(false);
      return;
    }

    // Reset transient download states
    setDownloadState('idle');
    setDownloadErrorMsg(null);

    // Handle visual QA / demo presets
    if (isDemo && demoPreset !== 'default') {
      if (demoPreset === 'expired') {
        setLiveMetadata(null);
        setAuthLossReason('expired');
        return;
      }
      if (demoPreset === 'revoked') {
        setLiveMetadata(null);
        setAuthLossReason('revoked');
        return;
      }
      if (demoPreset === 'unavailable') {
        setLiveMetadata(null);
        setAuthLossReason('unavailable');
        return;
      }
      if (demoPreset === 'session-expired') {
        setLiveMetadata(null);
        setAuthLossReason('session_expired');
        return;
      }
      const baseMeta = buildMetadataFromListItem(doc);
      if (demoPreset === 'downloading') {
        setLiveMetadata(baseMeta);
        setAuthLossReason(null);
        setDownloadState('preparing');
        return;
      }
      if (demoPreset === 'initiated') {
        setLiveMetadata(baseMeta);
        setAuthLossReason(null);
        setDownloadState('initiated');
        return;
      }
      if (demoPreset === 'permission-denied') {
        setLiveMetadata({
          ...baseMeta,
          permissionLevel: 'VIEW_ONLY',
          effectivePermission: 'VIEW_ONLY',
          canDownload: false,
        });
        setAuthLossReason(null);
        setDownloadState('permission_denied');
        return;
      }
    }

    // Check if document item is already known to be non-active or unavailable
    if (doc.isUnavailable) {
      setLiveMetadata(null);
      setAuthLossReason('unavailable');
      return;
    }
    if (doc.effectiveStatus === 'REVOKED') {
      setLiveMetadata(null);
      setAuthLossReason('revoked');
      return;
    }
    if (doc.effectiveStatus === 'EXPIRED') {
      setLiveMetadata(null);
      setAuthLossReason('expired');
      return;
    }

    // Seed initial safe metadata from list item while revalidating
    const initialMeta = buildMetadataFromListItem(doc);
    setLiveMetadata(initialMeta);
    setAuthLossReason(null);

    if (isDemo) {
      setIsRevalidating(false);
      return;
    }

    let isCancelled = false;
    setIsRevalidating(true);

    familySharingApi
      .getSharedDocumentMetadata(doc.documentId)
      .then((res) => {
        if (isCancelled) return;
        const serverDoc = res.document;
        const effectivePerm = serverDoc.effectivePermission || serverDoc.permissionLevel;
        const canDl =
          serverDoc.canDownload !== undefined
            ? serverDoc.canDownload
            : effectivePerm === 'VIEW_AND_DOWNLOAD';

        setLiveMetadata({
          ...initialMeta,
          ...serverDoc,
          patientName: serverDoc.patientName || doc.patientName,
          relationship:
            serverDoc.relationship !== undefined ? serverDoc.relationship : doc.relationship,
          effectivePermission: effectivePerm,
          canDownload: canDl,
          metadataExpiresAt: serverDoc.metadataExpiresAt || serverDoc.grantExpiresAt,
          downloadExpiresAt:
            serverDoc.downloadExpiresAt !== undefined
              ? serverDoc.downloadExpiresAt
              : canDl
                ? serverDoc.grantExpiresAt
                : null,
          nextPermissionTransition:
            serverDoc.nextPermissionTransition !== undefined
              ? serverDoc.nextPermissionTransition
              : doc.nextPermissionTransition,
        });
        setAuthLossReason(null);
      })
      .catch((err: unknown) => {
        if (isCancelled) return;
        const apiErr = err as { code?: string; status?: number; message?: string };

        // Clear stale sensitive metadata immediately on authorization loss
        if (apiErr.status === 401 || apiErr.code === 'AUTH_REQUIRED') {
          setLiveMetadata(null);
          setAuthLossReason('session_expired');
          onAuthorizationLost?.(doc.documentId, 'session_expired');
        } else if (apiErr.code === 'SHARING_GRANT_REVOKED') {
          setLiveMetadata(null);
          setAuthLossReason('revoked');
          onAuthorizationLost?.(doc.documentId, 'revoked');
        } else if (apiErr.code === 'SHARING_GRANT_EXPIRED') {
          setLiveMetadata(null);
          setAuthLossReason('expired');
          onAuthorizationLost?.(doc.documentId, 'expired');
        } else if (
          apiErr.status === 404 ||
          apiErr.code === 'SHARING_DOCUMENT_UNAVAILABLE' ||
          apiErr.code === 'SHARING_UNAUTHORIZED_DOCUMENT'
        ) {
          setLiveMetadata(null);
          setAuthLossReason('unavailable');
          onAuthorizationLost?.(doc.documentId, 'unavailable');
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsRevalidating(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [doc, isDemo, demoPreset, onAuthorizationLost]);

  // Authorized file download handler
  const handleDownloadOriginal = async () => {
    if (!doc || !liveMetadata) return;
    if (downloadState === 'preparing') return; // Prevent duplicate concurrent clicks

    const effectivePerm = liveMetadata.effectivePermission || liveMetadata.permissionLevel;
    const isDownloadAllowed =
      liveMetadata.canDownload !== false && effectivePerm === 'VIEW_AND_DOWNLOAD';

    if (!isDownloadAllowed) {
      setDownloadState('permission_denied');
      return;
    }

    setDownloadState('preparing');
    setDownloadErrorMsg(null);

    if (isDemo) {
      // Synthetic demo mode: trigger a safe synthetic PDF blob download cleanly
      const syntheticPdfBytes = new Blob(
        [
          `%PDF-1.4\n% MediVault AI Synthetic Demonstration File: ${liveMetadata.originalFileName}\n`,
        ],
        { type: 'application/pdf' }
      );
      const url = window.URL.createObjectURL(syntheticPdfBytes);
      try {
        const a = document.createElement('a');
        a.href = url;
        a.download = liveMetadata.originalFileName || 'demo-document.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } finally {
        window.URL.revokeObjectURL(url);
      }
      setDownloadState('initiated');
      return;
    }

    try {
      await familySharingApi.downloadSharedDocument(
        doc.documentId,
        liveMetadata.originalFileName || 'shared-document.pdf'
      );
      setDownloadState('initiated');
    } catch (err: unknown) {
      const apiErr = err as { code?: string; status?: number; message?: string };

      if (apiErr.status === 401 || apiErr.code === 'AUTH_REQUIRED') {
        setLiveMetadata(null);
        setAuthLossReason('session_expired');
        onAuthorizationLost?.(doc.documentId, 'session_expired');
        return;
      }

      if (apiErr.code === 'SHARING_PERMISSION_DENIED') {
        // Download window expired or grant is VIEW_ONLY: downgrade modal to VIEW_ONLY
        setDownloadState('permission_denied');
        setLiveMetadata((prev) =>
          prev
            ? {
                ...prev,
                permissionLevel: 'VIEW_ONLY',
                effectivePermission: 'VIEW_ONLY',
                canDownload: false,
                downloadExpiresAt: null,
              }
            : null
        );
        onPermissionDowngraded?.(doc.documentId);
        return;
      }

      if (apiErr.code === 'SHARING_GRANT_REVOKED') {
        setDownloadState('revoked');
        setLiveMetadata(null);
        setAuthLossReason('revoked');
        onAuthorizationLost?.(doc.documentId, 'revoked');
        return;
      }

      if (apiErr.code === 'SHARING_GRANT_EXPIRED') {
        setDownloadState('expired');
        setLiveMetadata(null);
        setAuthLossReason('expired');
        onAuthorizationLost?.(doc.documentId, 'expired');
        return;
      }

      if (
        apiErr.status === 404 ||
        apiErr.code === 'SHARING_DOCUMENT_UNAVAILABLE' ||
        apiErr.code === 'SHARING_UNAUTHORIZED_DOCUMENT'
      ) {
        setDownloadState('unavailable');
        setLiveMetadata(null);
        setAuthLossReason('unavailable');
        onAuthorizationLost?.(doc.documentId, 'unavailable');
        return;
      }

      if (apiErr.status && apiErr.status >= 500) {
        setDownloadState('server_error');
        setDownloadErrorMsg(apiErr.message || t.screen06DetailDownloadServerError);
        return;
      }

      setDownloadState('network_error');
      setDownloadErrorMsg(apiErr.message || t.screen06DetailDownloadNetworkError);
    }
  };

  if (!doc) return null;

  const effectivePermission =
    liveMetadata?.effectivePermission || liveMetadata?.permissionLevel || 'VIEW_ONLY';
  const canDownload =
    !authLossReason &&
    Boolean(liveMetadata) &&
    liveMetadata?.canDownload !== false &&
    effectivePermission === 'VIEW_AND_DOWNLOAD';

  // Calculate remaining days for metadata access
  const daysRemaining = (() => {
    const expIso = liveMetadata?.metadataExpiresAt || liveMetadata?.grantExpiresAt;
    if (!expIso) return null;
    const diff = Math.ceil((new Date(expIso).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  })();

  // Calculate remaining days for download transition if applicable
  const downloadTransitionDays = (() => {
    const transIso = liveMetadata?.nextPermissionTransition?.transitionAt;
    if (!transIso || liveMetadata?.nextPermissionTransition?.transitionTo !== 'VIEW_ONLY') {
      return null;
    }
    const diff = Math.ceil((new Date(transIso).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  })();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shared-doc-detail-title"
      data-testid="shared-document-detail-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 overflow-x-hidden"
    >
      {/* Backdrop */}
      <div
        data-testid="detail-modal-backdrop"
        onClick={handleClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      {/* Responsive Modal (Desktop) / Bottom Sheet (Mobile) */}
      <div
        ref={dialogRef}
        className="relative z-10 bg-white w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200"
      >
        {/* Mobile drag handle indicator */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-slate-200" />
        </div>

        {/* Sticky Modal Header */}
        <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 flex items-start justify-between gap-3 shrink-0 bg-white">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-100 flex flex-col items-center justify-center text-rose-600 shrink-0 shadow-2xs">
              <FileText className="w-5 h-5 text-rose-500" />
              <span className="text-[9px] font-black uppercase tracking-tight text-rose-700 leading-none mt-0.5">
                PDF
              </span>
            </div>
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-brand-600">
                <Shield className="w-3 h-3" />
                {t.screen06DetailModalTitle}
              </span>
              <h2
                id="shared-doc-detail-title"
                className="text-base sm:text-lg font-extrabold text-navy-950 tracking-tight break-words leading-snug mt-0.5"
              >
                {authLossReason ? t.screen06DetailModalTitle : liveMetadata?.title || doc.title}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.screen06DetailModalSubtitle}</p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label={t.screen06DetailCloseBtn}
            data-testid="detail-modal-close-icon-btn"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 min-w-0">
          {/* Live Revalidation Indicator */}
          {isRevalidating && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50/80 border border-blue-100 text-xs text-brand-700 font-medium"
            >
              <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-600 shrink-0" />
              <span>{t.screen06DetailRevalidating}</span>
            </div>
          )}

          {/* CASE A: Authorization Lost (Expired, Revoked, Deleted/Unavailable, or Session Expired) */}
          {authLossReason ? (
            <div
              role="alert"
              aria-live="assertive"
              data-testid={`detail-auth-loss-${authLossReason}`}
              className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 sm:p-6 text-center space-y-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-100 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
                {authLossReason === 'session_expired' ? (
                  <LogIn className="w-6 h-6" />
                ) : (
                  <Lock className="w-6 h-6" />
                )}
              </div>

              <h3 className="text-base font-bold text-rose-950">
                {authLossReason === 'expired' && t.screen06DetailExpiredTitle}
                {authLossReason === 'revoked' && t.screen06DetailRevokedTitle}
                {authLossReason === 'unavailable' && t.screen06DetailUnavailableTitle}
                {authLossReason === 'session_expired' && t.screen06DetailSessionExpiredTitle}
              </h3>

              <p className="text-xs sm:text-sm text-rose-800 max-w-md mx-auto leading-relaxed">
                {authLossReason === 'expired' && t.screen06DetailExpiredDesc}
                {authLossReason === 'revoked' && t.screen06DetailRevokedDesc}
                {authLossReason === 'unavailable' && t.screen06DetailUnavailableDesc}
                {authLossReason === 'session_expired' && t.screen06DetailSessionExpiredDesc}
              </p>

              {authLossReason === 'session_expired' && onSignInRedirect && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onSignInRedirect}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-blue-700 text-white text-xs font-semibold min-h-[44px] transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{t.screen06DetailSignInBtn}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* CASE B: Authorized Metadata View */
            liveMetadata && (
              <>
                {/* Status & Effective Permission Chips */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    {t.screen06StatusActive}
                  </span>

                  {canDownload ? (
                    <span
                      data-testid="detail-permission-badge"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200"
                    >
                      <Download className="w-3.5 h-3.5 text-indigo-600" />
                      {t.screen06PermViewDownload}
                    </span>
                  ) : (
                    <span
                      data-testid="detail-permission-badge"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-brand-700 border border-blue-200"
                    >
                      <Eye className="w-3.5 h-3.5 text-brand-600" />
                      {t.screen06PermViewOnly}
                    </span>
                  )}

                  {daysRemaining !== null && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      {t.screen06ExpiresInDays.replace('{days}', String(daysRemaining))}
                    </span>
                  )}
                </div>

                {/* Download Status Feedback Banner (Initiated / Permission Denied / Error) — Placed prominently at top */}
                {downloadState === 'initiated' && (
                  <div
                    role="status"
                    aria-live="polite"
                    data-testid="download-initiated-banner"
                    className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-center gap-2.5 text-xs font-semibold text-emerald-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{t.screen06DetailDownloadInitiated}</span>
                  </div>
                )}

                {downloadState === 'permission_denied' && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    data-testid="download-permission-denied-banner"
                    className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-start gap-3 text-xs text-amber-950"
                  >
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">{t.screen06DetailPermDeniedTitle}</p>
                      <p className="mt-0.5 text-amber-900 leading-relaxed">
                        {t.screen06DetailPermDeniedDesc}
                      </p>
                    </div>
                  </div>
                )}

                {(downloadState === 'network_error' || downloadState === 'server_error') && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    data-testid="download-error-banner"
                    className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 flex items-start gap-2.5 text-xs text-rose-800"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{downloadErrorMsg}</span>
                  </div>
                )}

                {/* Multi-Grant Permission Transition Notice (if download expires before view-only) */}
                {downloadTransitionDays !== null && (
                  <div
                    data-testid="detail-transition-banner"
                    className="rounded-2xl bg-amber-50/90 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900"
                  >
                    <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">
                        {t.screen06TransitionNotice.replace('{days}', String(downloadTransitionDays))}
                      </p>
                      <p className="text-amber-800 mt-0.5">
                        {t.screen06DetailLabelDownloadExpiry}:{' '}
                        <span className="font-semibold">
                          {formatDate(liveMetadata.downloadExpiresAt)}
                        </span>{' '}
                        • {t.screen06DetailLabelMetadataExpiry}:{' '}
                        <span className="font-semibold">
                          {formatDate(liveMetadata.metadataExpiresAt || liveMetadata.grantExpiresAt)}
                        </span>
                      </p>
                    </div>
                  </div>
                )}

                {/* Section 1: Document Information */}
                <section
                  aria-label={t.screen06DetailSectionDocument}
                  className="bg-slate-50/80 rounded-2xl border border-slate-200/80 p-4 space-y-3"
                >
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-brand-600" />
                    {t.screen06DetailSectionDocument}
                  </h3>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="sm:col-span-2 min-w-0">
                      <dt className="text-slate-500 font-medium">{t.screen06DetailLabelFileName}</dt>
                      <dd
                        data-testid="detail-original-filename"
                        className="font-semibold text-slate-900 mt-0.5 break-all"
                      >
                        {liveMetadata.originalFileName}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-slate-500 font-medium">{t.screen06DetailLabelCategory}</dt>
                      <dd className="font-semibold text-slate-900 mt-0.5">
                        {getCategoryLabel(liveMetadata.category)}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-slate-500 font-medium">{t.screen06DetailLabelFileSize}</dt>
                      <dd className="font-semibold text-slate-900 mt-0.5">
                        {formatFileSize(liveMetadata.fileSize)}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-slate-500 font-medium">{t.screen06DetailLabelMimeType}</dt>
                      <dd className="font-semibold text-slate-900 mt-0.5">
                        {liveMetadata.mimeType === 'application/pdf'
                          ? 'PDF Document (application/pdf)'
                          : liveMetadata.mimeType}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-slate-500 font-medium">
                        {liveMetadata.documentDate
                          ? t.screen06DetailLabelDocDate
                          : t.screen06DetailLabelSharedDate}
                      </dt>
                      <dd className="font-semibold text-slate-900 mt-0.5">
                        {formatDate(liveMetadata.documentDate || liveMetadata.createdAt)}
                      </dd>
                    </div>
                  </dl>
                </section>

                {/* Section 2: Sharing & Provenance */}
                <section
                  aria-label={t.screen06DetailSectionProvenance}
                  className="bg-slate-50/80 rounded-2xl border border-slate-200/80 p-4 space-y-3"
                >
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-brand-600" />
                    {t.screen06DetailSectionProvenance}
                  </h3>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-slate-500 font-medium">{t.screen06DetailLabelSharedBy}</dt>
                      <dd
                        data-testid="detail-shared-by"
                        className="font-semibold text-slate-900 mt-0.5"
                      >
                        {liveMetadata.patientName || doc.patientName}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-slate-500 font-medium">
                        {t.screen06DetailLabelRelationship}
                      </dt>
                      <dd className="font-semibold text-slate-900 mt-0.5">
                        {liveMetadata.relationship || t.screen06DetailRelationshipUnspecified}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-slate-500 font-medium">
                        {t.screen06DetailLabelMetadataExpiry}
                      </dt>
                      <dd className="font-semibold text-slate-900 mt-0.5">
                        {formatDate(
                          liveMetadata.metadataExpiresAt || liveMetadata.grantExpiresAt
                        )}
                      </dd>
                    </div>

                    {canDownload && liveMetadata.downloadExpiresAt && (
                      <div>
                        <dt className="text-slate-500 font-medium">
                          {t.screen06DetailLabelDownloadExpiry}
                        </dt>
                        <dd className="font-semibold text-indigo-700 mt-0.5">
                          {formatDate(liveMetadata.downloadExpiresAt)}
                        </dd>
                      </div>
                    )}
                  </dl>
                </section>

                {/* Section 3: Honest Permission & Privacy Boundary Disclosure */}
                {!canDownload ? (
                  /* VIEW_ONLY Disclosure Card */
                  <section
                    data-testid="detail-view-only-disclosure"
                    aria-label={t.screen06DetailViewOnlyHeading}
                    className="rounded-2xl bg-blue-50/80 border border-blue-200 p-4 space-y-2 text-xs text-slate-800"
                  >
                    <div className="flex items-center gap-2 font-bold text-brand-800">
                      <Eye className="w-4 h-4 text-brand-600 shrink-0" />
                      <span>{t.screen06DetailViewOnlyHeading}</span>
                    </div>
                    <p className="leading-relaxed font-medium text-slate-800">
                      {t.screen06DetailViewOnlyExactNotice}
                    </p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      • {t.screen06DetailViewOnlyScreenshotNotice}
                    </p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      • {t.screen06DetailPatientRevokeNotice}
                    </p>
                  </section>
                ) : (
                  /* VIEW_AND_DOWNLOAD Disclosure Card */
                  <section
                    data-testid="detail-download-authorized-disclosure"
                    aria-label={t.screen06DetailDownloadHeading}
                    className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-4 space-y-2 text-xs text-slate-800"
                  >
                    <div className="flex items-center gap-2 font-bold text-indigo-900">
                      <Download className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span>{t.screen06DetailDownloadHeading}</span>
                    </div>
                    <p className="leading-relaxed text-slate-700">
                      {t.screen06DetailDownloadNotice}
                    </p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      • {t.screen06DetailPatientRevokeNotice}
                    </p>
                  </section>
                )}
              </>
            )
          )}
        </div>

        {/* Sticky Modal Footer Actions */}
        <div className="px-5 py-4 sm:px-6 sm:py-4 border-t border-slate-100 bg-slate-50/70 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleClose}
            data-testid="detail-modal-close-btn"
            className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold min-h-[44px] flex items-center justify-center transition-colors"
          >
            {t.screen06DetailCloseBtn}
          </button>

          {canDownload && (
            <button
              type="button"
              onClick={handleDownloadOriginal}
              disabled={downloadState === 'preparing'}
              data-testid="download-original-btn"
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-xs min-h-[44px] flex items-center justify-center gap-2 transition-colors"
            >
              {downloadState === 'preparing' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.screen06DetailDownloadPreparing}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>{t.screen06DetailDownloadBtn}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
export default SharedDocumentDetailModal;

