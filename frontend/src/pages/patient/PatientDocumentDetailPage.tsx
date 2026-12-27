import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Share2,
  MoreHorizontal,
  FileSearch,
  CheckCircle2,
} from 'lucide-react';
import { useDashboardData } from '../../hooks/useDashboardData';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { DocumentPreview } from '../../components/vault/DocumentPreview';
import { DocumentDetail } from '../../components/vault/DocumentDetail';
import { DocumentActionMenu } from '../../components/vault/DocumentActionMenu';
import { EditTitleModal } from '../../components/vault/EditTitleModal';
import { ChangeCategoryModal } from '../../components/vault/ChangeCategoryModal';
import { DeleteConfirmModal } from '../../components/vault/DeleteConfirmModal';
import { DEMO_VAULT_DOCUMENTS } from '../../data/demoVault';
import { VaultDocument, VaultCategory } from '../../types/vault';
import { TRANSLATIONS } from '../../lib/translations';
import { vaultApi } from '../../services/vault.api';

const CATEGORY_META: Record<
  string,
  { cat: VaultCategory; en: string; ne: string; api: string }
> = {
  LABORATORY_REPORT: {
    cat: 'lab-reports',
    en: 'Laboratory Report',
    ne: 'प्रयोगशाला रिपोर्ट',
    api: 'LABORATORY_REPORT',
  },
  PRESCRIPTION: {
    cat: 'prescriptions',
    en: 'Prescription',
    ne: 'प्रेस्क्रिप्सन',
    api: 'PRESCRIPTION',
  },
  IMAGING_REPORT: {
    cat: 'imaging-reports',
    en: 'Imaging Report',
    ne: 'इमेजिङ रिपोर्ट',
    api: 'IMAGING_REPORT',
  },
  DISCHARGE_SUMMARY: {
    cat: 'discharge-summaries',
    en: 'Discharge Summary',
    ne: 'डिस्चार्ज सारांश',
    api: 'DISCHARGE_SUMMARY',
  },
  CONSULTATION_NOTE: {
    cat: 'consultation-notes',
    en: 'Consultation Note',
    ne: 'परामर्श नोट',
    api: 'CONSULTATION_NOTE',
  },
  OTHER: {
    cat: 'other',
    en: 'Other Document',
    ne: 'अन्य कागजात',
    api: 'OTHER',
  },
};

const VAULT_TO_API_CATEGORY: Record<VaultCategory, string> = {
  all: 'OTHER',
  'lab-reports': 'LABORATORY_REPORT',
  prescriptions: 'PRESCRIPTION',
  'imaging-reports': 'IMAGING_REPORT',
  'discharge-summaries': 'DISCHARGE_SUMMARY',
  'consultation-notes': 'CONSULTATION_NOTE',
  other: 'OTHER',
};

export const PatientDocumentDetailPage: React.FC = () => {
  const { documentId } = useParams<{ documentId: string }>();
  const navigate = useNavigate();
  const dashboard = useDashboardData();
  const { language } = dashboard;
  const t = TRANSLATIONS[language];
  const isEn = language === 'en';

  const isLiveSession =
    typeof window !== 'undefined' &&
    window.localStorage.getItem('medivault_live_session') === 'true' &&
    !window.location.pathname.startsWith('/demo');

  const initialDoc = isLiveSession
    ? null
    : DEMO_VAULT_DOCUMENTS.find((d) => d.id === documentId) || null;
  const [document, setDocument] = useState<VaultDocument | null>(initialDoc);
  const [isLoadingDoc, setIsLoadingDoc] = useState<boolean>(isLiveSession && !!documentId);
  const [loadError, setLoadError] = useState<boolean>(false);

  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const [isEditTitleOpen, setIsEditTitleOpen] = useState(false);
  const [isChangeCatOpen, setIsChangeCatOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    if (!initialDoc && documentId) {
      let cancelled = false;
      setIsLoadingDoc(true);
      setLoadError(false);
      vaultApi
        .listDocuments()
        .then((res) => {
          if (cancelled) return;
          const found = res.documents.find((d) => d.id === documentId);
          if (found) {
            const ext = found.originalFileName.split('.').pop()?.toUpperCase();
            const fileType: 'PDF' | 'JPG' | 'PNG' =
              ext === 'PNG' ? 'PNG' : ext === 'JPG' || ext === 'JPEG' ? 'JPG' : 'PDF';
            const sizeMb = (found.fileSize / (1024 * 1024)).toFixed(1);
            const sizeDisplay =
              found.fileSize >= 1024 * 1024
                ? `${sizeMb} MB`
                : `${Math.round(found.fileSize / 1024)} KB`;

            const dateObj = found.documentDate
              ? new Date(found.documentDate)
              : new Date(found.createdAt);
            const dateStr = dateObj.toISOString().split('T')[0];
            const dateDisplay = dateObj.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            const catMeta = CATEGORY_META[found.category] || CATEGORY_META.OTHER;

            setDocument({
              id: found.id,
              title: found.title,
              category: catMeta.cat,
              categoryLabelEn: catMeta.en,
              categoryLabelNe: catMeta.ne,
              facility: 'Personal Health Vault',
              documentDate: dateStr,
              documentDateDisplay: dateDisplay,
              addedDate: found.createdAt.split('T')[0],
              addedDateDisplay: dateDisplay,
              fileType,
              fileSize: sizeDisplay,
              status: 'reviewed',
              notes: found.notes || undefined,
              previewType: fileType === 'PDF' ? 'table' : 'imaging',
            });
          }
        })
        .catch(() => {
          if (!cancelled) setLoadError(true);
        })
        .finally(() => {
          if (!cancelled) setIsLoadingDoc(false);
        });
      return () => {
        cancelled = true;
      };
    }
  }, [documentId, initialDoc]);

  if (isLoadingDoc) {
    return (
      <DashboardLayout dashboard={dashboard}>
        <div className="bg-white rounded-2xl border border-[#E5E9E4] p-10 text-center text-xs text-[#64737B]">
          {isEn ? 'Loading encrypted document…' : 'सुरक्षित कागजात लोड हुँदैछ…'}
        </div>
      </DashboardLayout>
    );
  }

  if (!document) {
    return (
      <DashboardLayout dashboard={dashboard}>
        <div className="bg-white rounded-2xl border border-[#E5E9E4] p-10 text-center space-y-3">
          <h2 className="text-lg font-bold text-[#1E2629]">
            {loadError
              ? isEn
                ? "Couldn't load document"
                : 'कागजात लोड गर्न सकिएन'
              : isEn
                ? 'Document Not Found'
                : 'कागजात भेटिएन'}
          </h2>
          <p className="text-xs text-[#64737B] max-w-sm mx-auto leading-relaxed">
            {loadError
              ? isEn
                ? 'We could not connect to your encrypted vault. Please check your connection and try again.'
                : 'तपाईंको सुरक्षित भल्टसँग जडान हुन सकेन। कृपया पुनः प्रयास गर्नुहोस्।'
              : isEn
                ? 'The requested medical document could not be found in your health vault.'
                : 'खोजिएको मेडिकल कागजात तपाईंको हेल्थ भल्टमा भेटिएन।'}
          </p>
          <div className="flex items-center justify-center gap-2.5 pt-1">
            {loadError && (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 px-4 h-10 rounded-xl text-xs font-semibold text-[#075D30] bg-[#EAF4EE] hover:bg-[#DCECE1] transition-colors"
              >
                {isEn ? 'Try Again' : 'पुनः प्रयास'}
              </button>
            )}
            <Link
              to="/patient/vault"
              className="inline-flex items-center gap-2 px-4 h-10 rounded-xl text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backToVault}</span>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const categoryLabel = isEn ? document.categoryLabelEn : document.categoryLabelNe;
  const summary = isEn ? document.summaryEn : document.summaryNe;

  const renderStatusBadge = () => {
    switch (document.status) {
      case 'reviewed':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24322B]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#077A45]" aria-hidden="true" />
            <span>{t.statusReviewed}</span>
          </span>
        );
      case 'pending-review':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#855410]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9851A]" aria-hidden="true" />
            <span>{t.statusPendingReview}</span>
          </span>
        );
      case 'uploaded':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6B72]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8D9BA2]" aria-hidden="true" />
            <span>{t.statusUploaded}</span>
          </span>
        );
      case 'not-available':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#76848B]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#BAC4C9]" aria-hidden="true" />
            <span>{t.statusNotAvailable}</span>
          </span>
        );
    }
  };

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
        showToast(isEn ? 'Document downloaded securely.' : 'कागजात सुरक्षित रूपमा डाउनलोड भयो।');
        return;
      } catch (err) {
        showToast((err as Error).message);
        return;
      }
    }

    const element = window.document.createElement('a');
    const fileContent = `MEDIVAULT AI — MEDICAL DOCUMENT RECORD\n\nTitle: ${document.title}\nFacility: ${document.facility}\nDate: ${document.documentDateDisplay}\nCategory: ${document.categoryLabelEn}\nStatus: ${document.status}\n\nSummary:\n${document.summaryEn || 'Stored privately in your encrypted MediVault.'}\n\nNotes:\n${document.notes || 'None'}\n\nNotice: MediVault AI is an informational tool and does not provide medical advice.`;
    const file = new Blob([fileContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${document.title.replace(/\s+/g, '_')}.txt`;
    window.document.body.appendChild(element);
    element.click();
    window.document.body.removeChild(element);
    showToast(isEn ? 'Document downloaded.' : 'कागजात डाउनलोड भयो।');
  };

  const handleSaveNotes = async (newNotes: string) => {
    const previousNotes = document.notes;
    setDocument((prev) => (prev ? { ...prev, notes: newNotes } : null));
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      document.id
    );
    if (isUuid) {
      try {
        await vaultApi.updateDocument(document.id, { notes: newNotes });
        showToast(isEn ? 'Notes saved to your encrypted vault.' : 'नोट सुरक्षित गरियो।');
      } catch {
        setDocument((prev) => (prev ? { ...prev, notes: previousNotes } : null));
        showToast(
          isEn
            ? "Couldn't save notes right now. Please try again."
            : 'नोट सेभ गर्न सकिएन। कृपया पुनः प्रयास गर्नुहोस्।'
        );
      }
    }
  };

  const handleEditTitle = async (newTitle: string) => {
    const previousTitle = document.title;
    setDocument((prev) => (prev ? { ...prev, title: newTitle } : null));
    setIsEditTitleOpen(false);

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      document.id
    );
    if (isUuid) {
      try {
        await vaultApi.updateDocument(document.id, { title: newTitle });
        showToast(isEn ? 'Title updated.' : 'शीर्षक अद्यावधिक भयो।');
      } catch {
        setDocument((prev) => (prev ? { ...prev, title: previousTitle } : null));
        showToast(
          isEn
            ? "Couldn't update title right now. Please try again."
            : 'शीर्षक अद्यावधिक गर्न सकिएन। कृपया पुनः प्रयास गर्नुहोस्।'
        );
      }
    } else {
      showToast(isEn ? 'Title updated.' : 'शीर्षक अद्यावधिक भयो।');
    }
  };

  const handleChangeCategory = async (
    _id: string,
    newCategory: VaultCategory,
    labelEn: string,
    labelNe: string
  ) => {
    const previousDoc = document;
    setDocument((prev) =>
      prev
        ? {
            ...prev,
            category: newCategory,
            categoryLabelEn: labelEn,
            categoryLabelNe: labelNe,
          }
        : null
    );
    setIsChangeCatOpen(false);

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      document.id
    );
    if (isUuid) {
      try {
        await vaultApi.updateDocument(document.id, {
          category: VAULT_TO_API_CATEGORY[newCategory] || 'OTHER',
        });
        showToast(isEn ? 'Category updated.' : 'वर्ग अद्यावधिक भयो।');
      } catch {
        setDocument(previousDoc);
        showToast(
          isEn
            ? "Couldn't update category right now. Please try again."
            : 'वर्ग अद्यावधिक गर्न सकिएन। कृपया पुनः प्रयास गर्नुहोस्।'
        );
      }
    } else {
      showToast(isEn ? 'Category updated.' : 'वर्ग अद्यावधिक भयो।');
    }
  };

  const handleDelete = async () => {
    setIsDeleteOpen(false);
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      document.id
    );
    if (isUuid) {
      try {
        await vaultApi.deleteDocument(document.id);
      } catch {
        showToast(
          isEn
            ? "Couldn't delete document right now. Please try again."
            : 'कागजात हटाउन सकिएन। कृपया पुनः प्रयास गर्नुहोस्।'
        );
        return;
      }
    }
    navigate('/patient/vault');
  };

  return (
    <DashboardLayout dashboard={dashboard}>
      <div className="space-y-3.5 sm:space-y-5">
        {/* 1. Compact Native-App Header (Back Button + Title Left · Clean Actions Right · Metadata Below) */}
        <header className="space-y-1.5 pb-3 border-b border-[#E6EAE5]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Link
                to="/patient/vault"
                aria-label={t.backToVault}
                className="w-8 h-8 rounded-xl bg-white border border-[#E2E6E1] hover:bg-[#F3F6F2] text-[#354349] hover:text-[#075D30] flex items-center justify-center shrink-0 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </Link>

              <h1 className="text-[18.5px] sm:text-[22px] font-bold text-[#1E2629] tracking-[-0.02em] leading-tight truncate">
                {document.title}
              </h1>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleDownload}
                aria-label={t.downloadBtn}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-8 sm:h-9 rounded-xl text-xs font-medium text-[#1E2629] bg-white border border-[#DCE2DD] hover:bg-[#F5F7F4] transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#075D30]" aria-hidden="true" />
                <span className="hidden sm:inline">{t.downloadBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/patient/family-sharing/invite')}
                aria-label={t.shareFamilyComingSoon}
                title={t.shareFamilyComingSoon}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-8 sm:h-9 rounded-xl text-xs font-medium text-[#1E2629] bg-white border border-[#DCE2DD] hover:bg-[#F5F7F4] transition-colors"
              >
                <Share2 className="w-3.5 h-3.5 text-[#5C6B72]" aria-hidden="true" />
                <span className="hidden sm:inline">{isEn ? 'Share' : 'साझा'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsActionMenuOpen(true)}
                aria-label="Document options"
                className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl text-[#5C6B72] hover:text-[#1E2629] bg-white border border-[#DCE2DD] hover:bg-[#F5F7F4] transition-colors flex items-center justify-center"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="pl-[42px] flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-y-1 sm:gap-x-2 text-xs text-[#64737A] tabular-nums">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#EBF4EE] text-[#075D30]">
                {categoryLabel}
              </span>
              {renderStatusBadge()}
            </div>
            <span aria-hidden="true" className="hidden sm:inline text-[#BCC7C0]">
              ·
            </span>
            <div className="flex flex-wrap items-center gap-x-1.5">
              <span>{document.facility}</span>
              <span aria-hidden="true" className="text-[#BCC7C0]">
                ·
              </span>
              <span>{document.documentDateDisplay}</span>
              {document.doctorName && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline text-[#BCC7C0]">
                    ·
                  </span>
                  <span className="hidden sm:inline">{document.doctorName}</span>
                </>
              )}
            </div>
          </div>
        </header>

        {/* 3. Meaning-First Progressive-Disclosure Grid (Mobile: Summary -> Paper -> Notes; Desktop: Paper Left, Summary & Notes Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Block A: Plain-Language Summary & Clear Human Actions (First on Mobile, Top-Right on Desktop) */}
          <section
            aria-label={t.summaryHeader}
            className="lg:col-span-5 lg:col-start-8 lg:row-start-1 bg-white rounded-2xl border border-[#E5E9E4] p-4 sm:p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-semibold text-[#1E2629] tracking-tight">
                {isEn ? 'What This Report Says' : 'रिपोर्टको मुख्य सारांश'}
              </h2>
              {/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
                document.id
              ) ? (
                <span className="text-[11px] font-medium text-[#075D30]">
                  {isEn ? 'Encrypted Vault' : 'सुरक्षित भल्ट'}
                </span>
              ) : (
                <span className="text-[11px] text-[#78858C]">{t.sampleBadge}</span>
              )}
            </div>

            {summary ? (
              <p className="text-[13px] text-[#283338] leading-[1.6] border-l-2 border-[#075D30]/40 pl-3">
                {summary}
              </p>
            ) : (
              <p className="text-[13px] text-[#5C6B72] leading-relaxed">
                {isEn
                  ? 'Open AI Explanation to read a simple breakdown of this medical record in English or नेपाली.'
                  : 'यो स्वास्थ्य कागजातको सरल व्याख्या पढ्न तलको बटन थिच्नुहोस्।'}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => navigate(`/patient/explanations/${document.id}`)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-xl text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors"
              >
                <span>{isEn ? 'Explain Simply with AI' : 'सरल AI व्याख्या'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => navigate(`/patient/vault/${document.id}/intelligence`)}
                data-testid="doc-detail-intelligence-btn"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-xl text-xs font-medium text-[#1E2629] hover:text-[#075D30] bg-[#FAF9F5] hover:bg-[#EBF4EE] border border-[#E2E6E1] hover:border-[#CBE0D2] transition-colors"
              >
                <FileSearch className="w-3.5 h-3.5 text-[#5C6B72]" aria-hidden="true" />
                <span>{isEn ? 'Report Breakdown' : 'रिपोर्ट विवरण'}</span>
              </button>
            </div>
          </section>

          {/* Block B: Physical Paper-Desk Viewer (Second on Mobile, Left 7-Col Stage on Desktop) */}
          <div className="lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:row-span-2">
            <DocumentPreview
              document={document}
              language={language}
              onDownload={() => {
                void handleDownload();
              }}
            />
          </div>

          {/* Block C: Personal Notes & File Information (Third on Mobile, Bottom-Right on Desktop) */}
          <div className="lg:col-span-5 lg:col-start-8 lg:row-start-2">
            <DocumentDetail
              document={document}
              language={language}
              onSaveNotes={handleSaveNotes}
              onEditDetails={() => setIsEditTitleOpen(true)}
            />
          </div>
        </div>

        {/* Floating Feedback Toast */}
        {toastMessage && (
          <div
            role="status"
            className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#16201B] text-[#FAF9F5] text-xs font-medium shadow-lg border border-[#2C3A33]"
          >
            <CheckCircle2 className="w-4 h-4 text-[#4EC47F] shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <DocumentActionMenu
          document={isActionMenuOpen ? document : null}
          onClose={() => setIsActionMenuOpen(false)}
          language={language}
          onEditTitle={() => {
            setIsActionMenuOpen(false);
            setIsEditTitleOpen(true);
          }}
          onChangeCategory={() => {
            setIsActionMenuOpen(false);
            setIsChangeCatOpen(true);
          }}
          onDelete={() => {
            setIsActionMenuOpen(false);
            setIsDeleteOpen(true);
          }}
        />

        <EditTitleModal
          document={isEditTitleOpen ? document : null}
          onClose={() => setIsEditTitleOpen(false)}
          language={language}
          onSave={handleEditTitle}
        />

        <ChangeCategoryModal
          document={isChangeCatOpen ? document : null}
          onClose={() => setIsChangeCatOpen(false)}
          language={language}
          onSave={handleChangeCategory}
        />

        <DeleteConfirmModal
          document={isDeleteOpen ? document : null}
          onClose={() => setIsDeleteOpen(false)}
          language={language}
          onConfirm={handleDelete}
        />
      </div>
    </DashboardLayout>
  );
};
