import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Upload,
  FileText,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { vaultApi } from '../../services/vault.api';

interface UploadDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: DashboardLanguage;
  onUploadSuccess?: () => void;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
const ALLOWED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg'];

export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({
  isOpen,
  onClose,
  language,
  onUploadSuccess,
}) => {
  const t = TRANSLATIONS[language];
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<{
    file?: File;
    name: string;
    sizeDisplay: string;
    typeDisplay: string;
  } | null>(null);

  const [documentTitle, setDocumentTitle] = useState('');
  const [documentCategory, setDocumentCategory] = useState('LABORATORY_REPORT');
  const [documentDate, setDocumentDate] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [successNotice, setSuccessNotice] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const isEn = language === 'en';
  const isLiveSession =
    typeof window !== 'undefined' &&
    window.localStorage.getItem('medivault_live_session') === 'true' &&
    !window.location.pathname.startsWith('/demo');

  useEffect(() => {
    if (isOpen) {
      closeBtnRef.current?.focus();
      setSelectedFile(null);
      setDocumentTitle('');
      setDocumentCategory('LABORATORY_REPORT');
      setDocumentDate('');
      setErrorMessage(null);
      setIsProcessing(false);
      setSuccessNotice(false);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validateAndSelectFile = (file: File) => {
    setErrorMessage(null);
    setSuccessNotice(false);

    if (file.size > MAX_FILE_SIZE_BYTES) {
      const actualMb = (file.size / (1024 * 1024)).toFixed(1);
      setErrorMessage(`${t.fileSizeError} ${actualMb} MB).`);
      setSelectedFile(null);
      return;
    }

    const hasValidType = ALLOWED_TYPES.includes(file.type);
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext));

    if (!hasValidType && !hasValidExt) {
      setErrorMessage(t.fileTypeError);
      setSelectedFile(null);
      return;
    }

    const sizeDisplay =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round(file.size / 1024)} KB`;

    const typeDisplay = file.name.split('.').pop()?.toUpperCase() || 'PDF';

    setSelectedFile({
      file,
      name: file.name,
      sizeDisplay,
      typeDisplay,
    });
    if (!documentTitle.trim()) {
      setDocumentTitle(file.name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSelectFile(file);
    }
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndSelectFile(file);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setErrorMessage(null);
  };

  const handleContinueUpload = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      if (selectedFile.file && selectedFile.file.size > 0) {
        try {
          await vaultApi.uploadDocument(selectedFile.file, {
            title: documentTitle.trim() || selectedFile.name.replace(/\.[^.]+$/, ''),
            category: documentCategory,
            documentDate: documentDate || undefined,
          });
          onUploadSuccess?.();
        } catch (apiErr) {
          const err = apiErr as Error;
          if (isLiveSession) {
            throw new Error(
              err.message && !err.message.includes('Failed to fetch')
                ? err.message
                : isEn
                  ? "Couldn't upload to the MediVault server right now. Please check your connection and try again."
                  : 'अहिले मेडिभल्ट सर्भरमा अपलोड गर्न सकिएन। कृपया इन्टरनेट जाँच गरी पुनः प्रयास गर्नुहोस्।'
            );
          }
          if (err.message && !err.message.includes('Failed to fetch')) {
            throw err;
          }
        }
      }

      setIsProcessing(false);
      setSuccessNotice(true);
      setTimeout(() => {
        setSelectedFile(null);
        setSuccessNotice(false);
        onClose();
      }, 1500);
    } catch (err) {
      setIsProcessing(false);
      const msg = err instanceof Error ? err.message : 'Upload failed';
      setErrorMessage(msg);
    }
  };

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 bg-[#16201B]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-heading"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E5E9E4] overflow-hidden z-10 flex flex-col pb-[env(safe-area-inset-bottom)]">
        {/* Native Mobile Grabber */}
        <div className="sm:hidden pt-2.5 flex justify-center" aria-hidden="true">
          <span className="w-9 h-1 rounded-full bg-[#DCE2DC]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#EEF1ED] bg-[#FAF9F5]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#EBF4EE] border border-[#D4E6DA] flex items-center justify-center text-[#075D30]">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h2 id="upload-modal-heading" className="text-[15.5px] font-bold text-[#1E2629]">
                {t.uploadModalTitle}
              </h2>
              <p className="text-xs text-[#64737A]">{t.uploadModalSubtitle}</p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="p-2 rounded-xl text-[#687880] hover:text-[#1E2629] hover:bg-[#EFEFE9] min-h-[40px] min-w-[40px] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/35"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
          onChange={handleFileInputChange}
          className="hidden"
          data-testid="vault-file-input"
        />

        {/* Drag & Drop Canvas */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-[#076839] bg-[#EAF5EC]/70'
              : 'border-[#CFDCD4] hover:border-[#077A45] bg-[#FAFBF9] hover:bg-[#F3F8F5]'
          }`}
        >
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="w-11 h-11 rounded-full bg-[#EAF5EC] text-[#075D30] flex items-center justify-center border border-[#D4E9DA]">
              <Upload className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-semibold text-[#1E2629]">{t.dragDropNotice}</p>
              <button
                type="button"
                className="text-xs font-semibold text-[#075D30] hover:underline inline-block"
              >
                {t.orBrowseFiles}
              </button>
            </div>
            <p className="text-[11px] text-[#6E7D84] pt-1">{t.supportedFiles}</p>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {selectedFile && (
          <div className="p-3.5 rounded-xl bg-[#F6FAF7] border border-[#DCEAE0] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#EAF5EC] text-[#075D30] flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1E2629] truncate">{selectedFile.name}</p>
                <p className="text-[11px] text-[#64737B]">
                  {selectedFile.sizeDisplay} · {selectedFile.typeDisplay}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRemoveFile}
              aria-label="Remove selected file"
              className="p-1.5 rounded-lg text-[#7A8990] hover:text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Document Title, Category & Optional Date */}
        <div className="space-y-3">
          <div>
            <label htmlFor="vault-upload-title" className="block text-xs font-medium text-[#2A3438] mb-1">
              {isEn ? 'Document Name' : 'कागजातको नाम'}
            </label>
            <input
              id="vault-upload-title"
              type="text"
              value={documentTitle}
              onChange={(e) => setDocumentTitle(e.target.value)}
              placeholder={isEn ? 'e.g. Koshi Hospital Blood Sugar Report' : 'जस्तै: रक्त परीक्षण रिपोर्ट'}
              className="w-full px-3.5 h-10 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] placeholder:text-[#8E9CA3] focus:outline-none focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30] bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="vault-upload-category" className="block text-xs font-medium text-[#2A3438] mb-1">
                {isEn ? 'Category' : 'वर्ग'}
              </label>
              <select
                id="vault-upload-category"
                value={documentCategory}
                onChange={(e) => setDocumentCategory(e.target.value)}
                className="w-full pl-3.5 pr-9 h-10 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] focus:outline-none focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30] bg-white appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2214%22%20height%3D%2214%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%235C6B72%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:14px_14px] bg-[right_12px_center] bg-no-repeat"
              >
                <option value="LABORATORY_REPORT">{t.catLabReports}</option>
                <option value="PRESCRIPTION">{t.catPrescriptions}</option>
                <option value="IMAGING_REPORT">{t.catImaging}</option>
                <option value="DISCHARGE_SUMMARY">{t.catDischarge}</option>
                <option value="CONSULTATION_NOTE">{t.catConsultation}</option>
                <option value="OTHER">{t.catOther}</option>
              </select>
            </div>

            <div>
              <label htmlFor="vault-upload-date" className="block text-xs font-medium text-[#2A3438] mb-1">
                {isEn ? 'Report Date (optional)' : 'रिपोर्ट मिति (ऐच्छिक)'}
              </label>
              <input
                id="vault-upload-date"
                type="date"
                value={documentDate}
                onChange={(e) => setDocumentDate(e.target.value)}
                className="w-full px-3 h-10 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30] bg-white"
              />
            </div>
          </div>
        </div>

        {/* Quiet 1-Line Lock Caption (Matches Login & Dashboard — Zero Boxy Gray Container) */}
        <p className="flex items-start gap-2 text-[11.5px] text-[#64737A] leading-snug px-0.5">
          <Lock className="w-3.5 h-3.5 text-[#075D30] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t.uploadNoticePrototype}</span>
        </p>

        {successNotice && (
          <div className="p-3 rounded-xl bg-[#EAF5EC] border border-[#CFE3D6] text-[#075D30] text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#077A45] shrink-0" />
            <span>{t.uploadSuccessMessage}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="px-4 h-10 rounded-xl text-xs font-medium text-[#5C6B72] hover:bg-[#F3F5F1] transition-colors"
          >
            {t.cancelBtn}
          </button>

          <button
            type="button"
            onClick={handleContinueUpload}
            disabled={!selectedFile || isProcessing || successNotice}
            className="inline-flex items-center gap-2 px-5 h-10 rounded-xl text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors disabled:opacity-50 shadow-sm"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Validating...</span>
              </>
            ) : (
              <span>{t.continueUploadDemo}</span>
            )}
          </button>
        </div>
        </div>
      </div>
    </div>
  );
};
