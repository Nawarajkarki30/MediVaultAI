import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { DashboardLanguage, ReportCategory } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface DemoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: DashboardLanguage;
}

export const DemoUploadModal: React.FC<DemoUploadModalProps> = ({ isOpen, onClose, language }) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const t = TRANSLATIONS[language];

  const [documentName, setDocumentName] = useState('');
  const [category, setCategory] = useState<ReportCategory>('blood-test');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
      setDocumentName('');
      setSelectedFile(null);
      setIsUploading(false);
      setUploadSuccess(false);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSimulatedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setUploadSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1800);
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#DCE5DF] overflow-hidden z-10 flex flex-col text-left">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E7EFEA] bg-[#FAFDFB]">
          <div>
            <h3 id="upload-modal-title" className="text-base font-bold text-[#1E272B]">
              {t.demoUploadTitle}
            </h3>
            <p className="text-xs text-[#64737B] mt-0.5">{t.demoUploadSubtitle}</p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="p-2 rounded-xl text-[#687880] hover:text-[#1E272B] hover:bg-[#EFF5F1] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/40 min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSimulatedSubmit} className="p-6 space-y-5">
          {/* Demo Boundary Notice */}
          <div className="px-3.5 py-2.5 rounded-xl bg-[#F4F8F5] border border-[#DCE8E0] flex items-start gap-2.5 text-xs text-[#44545B]">
            <AlertCircle className="w-4 h-4 text-[#076839] shrink-0 mt-0.5" />
            <p className="text-[11.5px] leading-relaxed">{t.demoUploadNotice}</p>
          </div>

          {/* Drag & Drop Box */}
          <div
            onClick={() => setSelectedFile('Simulated_Medical_Record_Oct2026.pdf')}
            className={`border border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
              selectedFile
                ? 'border-[#078353] bg-[#F2F9F4]'
                : 'border-[#C6D6CC] hover:border-[#078353] bg-[#FAFDFB] hover:bg-[#F3F8F5]'
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  selectedFile
                    ? 'bg-[#EAF5EC] text-[#075D30]'
                    : 'bg-[#EFF5F1] text-[#076839]'
                }`}
              >
                {selectedFile ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <FileText className="w-5 h-5" />
                )}
              </div>
              <p className="text-xs font-semibold text-[#1E272B]">
                {selectedFile ? selectedFile : t.demoUploadDropzone}
              </p>
              <span className="text-[11px] text-[#6B7A82]">{t.demoUploadSupported}</span>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-3">
            <div>
              <label htmlFor="doc-name" className="block text-xs font-semibold text-[#2D3A40] mb-1">
                {t.thDocumentName}
              </label>
              <input
                id="doc-name"
                type="text"
                value={documentName}
                onChange={(e) => setDocumentName(e.target.value)}
                placeholder="e.g. Complete Blood Count (CBC)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DFD7] text-xs text-[#1E272B] focus:outline-none focus:ring-2 focus:ring-[#078353]/25 focus:border-[#078353] bg-white"
              />
            </div>

            <div>
              <label htmlFor="doc-cat" className="block text-xs font-semibold text-[#2D3A40] mb-1">
                {t.thCategory}
              </label>
              <select
                id="doc-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ReportCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DFD7] text-xs text-[#1E272B] focus:outline-none focus:ring-2 focus:ring-[#078353]/25 focus:border-[#078353] bg-white"
              >
                <option value="blood-test">{t.filterBloodTests}</option>
                <option value="x-ray">{t.filterXRay}</option>
                <option value="prescription">{t.filterPrescription}</option>
                <option value="checkup">{t.filterCheckup}</option>
              </select>
            </div>
          </div>

          {/* Success Notification */}
          {uploadSuccess && (
            <div className="p-3 rounded-xl bg-[#EAF5EC] border border-[#CFE3D6] text-[#075D30] text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#076839] shrink-0" />
              <span>Simulated upload successful. Document queued for processing.</span>
            </div>
          )}

          {/* Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="px-4 h-10 rounded-xl text-xs font-semibold text-[#53616A] hover:bg-[#EFF5F1] transition-colors"
            >
              {t.closeModal}
            </button>
            <button
              type="submit"
              disabled={isUploading || uploadSuccess}
              className="inline-flex items-center gap-2 px-5 h-10 rounded-xl text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054B26] transition-colors disabled:opacity-60 shadow-sm"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing...</span>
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
