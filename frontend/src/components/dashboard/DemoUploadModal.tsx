import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, FileText, CheckCircle2, Lock, Loader2, AlertCircle } from 'lucide-react';
import { DashboardLanguage, ReportCategory } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { vaultApi } from '../../services/vault.api';

interface DemoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: DashboardLanguage;
  onUploadSuccess?: () => void;
}

const mapCategoryToApi = (cat: ReportCategory): string => {
  switch (cat) {
    case 'blood-test':
      return 'LABORATORY_REPORT';
    case 'x-ray':
      return 'IMAGING_REPORT';
    case 'prescription':
      return 'PRESCRIPTION';
    default:
      return 'CONSULTATION_NOTE';
  }
};

export const DemoUploadModal: React.FC<DemoUploadModalProps> = ({
  isOpen,
  onClose,
  language,
  onUploadSuccess,
}) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = TRANSLATIONS[language];
  const isEn = language === 'en';

  const [documentName, setDocumentName] = useState('');
  const [category, setCategory] = useState<ReportCategory>('blood-test');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [selectedFileObj, setSelectedFileObj] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
      setDocumentName('');
      setSelectedFile(null);
      setSelectedFileObj(null);
      setIsUploading(false);
      setUploadSuccess(false);
      setUploadError(null);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file.name);
      setSelectedFileObj(file);
      setUploadError(null);
      if (!documentName.trim()) {
        setDocumentName(file.name.replace(/\.[^.]+$/, ''));
      }
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);

    const isLive =
      typeof window !== 'undefined' &&
      window.localStorage.getItem('medivault_live_session') === 'true';

    if (isLive) {
      if (!selectedFileObj) {
        setUploadError(
          isEn
            ? 'Please choose a PDF or image file to encrypt and upload.'
            : 'कृपया अपलोड गर्न PDF वा फोटो फाइल छान्नुहोस्।'
        );
        return;
      }

      setIsUploading(true);
      try {
        await vaultApi.uploadDocument(selectedFileObj, {
          title: documentName.trim() || selectedFileObj.name.replace(/\.[^.]+$/, ''),
          category: mapCategoryToApi(category),
        });
        setUploadSuccess(true);
        onUploadSuccess?.();
        window.setTimeout(() => {
          onClose();
        }, 1200);
      } catch (err) {
        setUploadError(
          err instanceof Error
            ? err.message
            : isEn
              ? 'Unable to upload report. Please try again.'
              : 'रिपोर्ट अपलोड गर्न सकिएन। कृपया पुनः प्रयास गर्नुहोस्।'
        );
      } finally {
        setIsUploading(false);
      }
      return;
    }

    setIsUploading(true);
    window.setTimeout(() => {
      setIsUploading(false);
      setUploadSuccess(true);
      window.setTimeout(() => {
        onClose();
      }, 1500);
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 bg-[#16201B]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E5E9E4] overflow-hidden z-10 flex flex-col text-left pb-[env(safe-area-inset-bottom)]">
        {/* Native Mobile Grabber */}
        <div className="sm:hidden pt-2.5 flex justify-center" aria-hidden="true">
          <span className="w-9 h-1 rounded-full bg-[#DCE2DC]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#EEF1ED] bg-[#FAF9F5]">
          <div>
            <h3 id="upload-modal-title" className="text-[15.5px] font-bold text-[#1E2629]">
              {t.demoUploadTitle}
            </h3>
            <p className="text-xs text-[#64737A] mt-0.5">{t.demoUploadSubtitle}</p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="p-2 rounded-xl text-[#687880] hover:text-[#1E2629] hover:bg-[#EFEFE9] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/35 min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleUploadSubmit} className="p-5 sm:p-6 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* File Picker Dropzone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`border border-dashed rounded-2xl p-5 text-center cursor-pointer transition-colors ${
              selectedFile
                ? 'border-[#075D30] bg-[#F3FAF5]'
                : 'border-[#CFD9D2] hover:border-[#075D30] bg-[#FAF9F5] hover:bg-[#F3F6F2]'
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  selectedFile ? 'bg-[#E6F4EA] text-[#075D30]' : 'bg-white border border-[#E5E9E4] text-[#075D30]'
                }`}
              >
                {selectedFile ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <FileText className="w-5 h-5" />
                )}
              </div>
              <p className="text-xs font-semibold text-[#1E2629] truncate max-w-full px-2">
                {selectedFile ? selectedFile : t.demoUploadDropzone}
              </p>
              <span className="text-[11px] text-[#68777E]">{t.demoUploadSupported}</span>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-3">
            <div>
              <label htmlFor="doc-name" className="block text-xs font-medium text-[#2A3438] mb-1">
                {t.thDocumentName}
              </label>
              <input
                id="doc-name"
                type="text"
                value={documentName}
                onChange={(e) => setDocumentName(e.target.value)}
                placeholder={isEn ? 'e.g. Complete Blood Count (CBC)' : 'जस्तै: रक्त परीक्षण रिपोर्ट'}
                className="w-full px-3.5 h-10 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] focus:outline-none focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30] bg-white"
              />
            </div>

            <div>
              <label htmlFor="doc-cat" className="block text-xs font-medium text-[#2A3438] mb-1">
                {t.thCategory}
              </label>
              <select
                id="doc-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ReportCategory)}
                className="w-full pl-3.5 pr-9 h-10 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] focus:outline-none focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30] bg-white appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2214%22%20height%3D%2214%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%235C6B72%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:14px_14px] bg-[right_12px_center] bg-no-repeat"
              >
                <option value="blood-test">{t.filterBloodTests}</option>
                <option value="x-ray">{t.filterXRay}</option>
                <option value="prescription">{t.filterPrescription}</option>
                <option value="checkup">{t.filterCheckup}</option>
              </select>
            </div>
          </div>

          {/* Quiet Encryption Reassurance */}
          <p className="inline-flex items-center gap-1.5 text-[11px] text-[#68777E]">
            <Lock className="w-3 h-3 text-[#075D30] shrink-0" />
            <span>
              {isEn
                ? 'Encrypted with AES-256-GCM before saving to your private vault.'
                : 'तपाईंको निजी भल्टमा सुरक्षित राख्नुअघि AES-256-GCM द्वारा इन्क्रिप्ट गरिन्छ।'}
            </span>
          </p>

          {/* Error Notification */}
          {uploadError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#FDF2F2] border border-[#EBCACA] text-[#A83232] text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Success Notification */}
          {uploadSuccess && (
            <div className="p-3 rounded-xl bg-[#EAF5EC] border border-[#CFE3D6] text-[#075D30] text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#075D30] shrink-0" />
              <span>
                {isEn
                  ? 'Report added securely to your Health Vault.'
                  : 'रिपोर्ट तपाईंको स्वास्थ्य भल्टमा सुरक्षित रूपमा थपियो।'}
              </span>
            </div>
          )}

          {/* Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="px-4 h-10 rounded-xl text-xs font-medium text-[#5C6B72] hover:bg-[#F3F5F1] transition-colors"
            >
              {t.closeModal}
            </button>
            <button
              type="submit"
              disabled={isUploading || uploadSuccess}
              className="inline-flex items-center gap-2 px-5 h-10 rounded-xl text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors disabled:opacity-60 shadow-sm"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{isEn ? 'Saving...' : 'सुरक्षित हुँदैछ...'}</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t.demoUploadSubmit}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
