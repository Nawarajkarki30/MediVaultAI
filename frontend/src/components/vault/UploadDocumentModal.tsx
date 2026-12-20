import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Upload,
  FileText,
  AlertCircle,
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

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [successNotice, setSuccessNotice] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (isOpen) {
      closeBtnRef.current?.focus();
      setSelectedFile(null);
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
            title: selectedFile.name,
          });
          onUploadSuccess?.();
        } catch (apiErr) {
          const err = apiErr as Error;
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
      className="fixed inset-0 !mt-0 z-[70] flex items-center justify-center p-4 bg-[#16201B]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-heading"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-lg bg-white rounded-[22px] shadow-2xl border border-[#DCE5DF] overflow-hidden z-10 flex flex-col p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EFF4F1] pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF5EC] border border-[#D4E9DA] flex items-center justify-center text-[#075D30]">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 id="upload-modal-heading" className="text-base font-bold text-[#1E2629]">
                {t.uploadModalTitle}
              </h2>
              <p className="text-xs text-[#64737B]">{t.uploadModalSubtitle}</p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="p-1.5 rounded-full text-[#7A8990] hover:text-[#1E2629] hover:bg-[#F2F6F3] min-h-[36px] min-w-[36px] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#076839]/40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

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

        {/* Quiet Prototype Notice */}
        <div className="p-3.5 rounded-xl bg-[#F5F7F5] border border-[#E2E9E4] flex items-start gap-2.5 text-xs text-[#4A5960]">
          <AlertCircle className="w-4 h-4 text-[#076839] shrink-0 mt-0.5" />
          <p className="text-[11.5px] leading-relaxed">{t.uploadNoticePrototype}</p>
        </div>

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
            className="px-4 h-10 rounded-full text-xs font-semibold text-[#53616A] hover:bg-[#F2F6F3] transition-colors"
          >
            {t.cancelBtn}
          </button>

          <button
            type="button"
            onClick={handleContinueUpload}
            disabled={!selectedFile || isProcessing || successNotice}
            className="inline-flex items-center gap-2 px-5 h-10 rounded-full text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors disabled:opacity-50"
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
  );
};
