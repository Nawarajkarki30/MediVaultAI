// frontend/src/components/intelligence/FieldCorrectionDialog.tsx
// MediVault AI — Field Correction Modal Dialog with Safety Guarantees

import React, { useState, useEffect } from 'react';
import { Pencil, X, Info, AlertTriangle } from 'lucide-react';
import { ConfidenceLevel, SourceReferenceLocation } from '../../types/documentIntelligence';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import { ConfidencePill } from './UncertaintyNotice';

export interface FieldToEdit {
  id: string;
  testName: string;
  originalValue: string;
  currentValue: string;
  unit?: string;
  referenceRange?: string;
  source: SourceReferenceLocation;
  confidence: ConfidenceLevel;
}

interface FieldCorrectionDialogProps {
  isOpen: boolean;
  field: FieldToEdit | null;
  language: DashboardLanguage;
  onSave: (fieldId: string, newValue: string, reason?: string) => void;
  onClose: () => void;
}

export const FieldCorrectionDialog: React.FC<FieldCorrectionDialogProps> = ({
  isOpen,
  field,
  language,
  onSave,
  onClose,
}) => {
  const t = TRANSLATIONS[language];
  const [value, setValue] = useState('');
  const [reason, setReason] = useState('');
  const [showConfirmDiscard, setShowConfirmDiscard] = useState(false);

  useEffect(() => {
    if (field) {
      setValue(field.currentValue || field.originalValue || '');
      setReason('');
      setShowConfirmDiscard(false);
    }
  }, [field]);

  if (!isOpen || !field) return null;

  const hasUnsavedChanges =
    value !== (field.currentValue || field.originalValue) || reason.trim().length > 0;

  const handleRequestClose = () => {
    if (hasUnsavedChanges) {
      setShowConfirmDiscard(true);
    } else {
      onClose();
    }
  };

  const handleConfirmDiscard = () => {
    setShowConfirmDiscard(false);
    onClose();
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;
    onSave(field.id, value.trim(), reason.trim() || undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] overflow-y-auto bg-[#16201B]/45 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="correction-dialog-title"
      data-testid="field-correction-dialog"
    >
      <div className="relative w-full sm:max-w-lg bg-[#FFFFFF] rounded-t-3xl sm:rounded-2xl shadow-xl border border-[#E6EAE6] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EDF0ED] bg-[#FAFBF9]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EBF4EE] flex items-center justify-center text-[#075D30]">
              <Pencil className="w-4 h-4" />
            </div>
            <h3
              id="correction-dialog-title"
              className="text-sm font-semibold text-[#16201B] tracking-tight"
            >
              {t.editFieldModalTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleRequestClose}
            className="text-[#64736A] hover:text-[#16201B] p-1.5 rounded-lg hover:bg-[#EEF2EE] transition-colors"
            aria-label="Close dialog"
            data-testid="close-correction-dialog-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-5 space-y-4">
          {/* Field Metadata Reference */}
          <div className="bg-[#FAFBF9] rounded-xl p-3.5 border border-[#E6EAE6] space-y-2 text-xs">
            <div className="flex justify-between items-center text-[#64736A]">
              <span>{t.fieldTestName}</span>
              <span className="font-semibold text-[#16201B]">{field.testName}</span>
            </div>
            <div className="flex justify-between items-center text-[#64736A]">
              <span>{t.originalExtractedValue}</span>
              <span className="font-semibold text-[#2F3E36] tabular-nums">
                {field.originalValue} {field.unit || ''}
              </span>
            </div>
            {field.referenceRange && (
              <div className="flex justify-between items-center text-[#64736A]">
                <span>{t.referenceRangeLabel}</span>
                <span className="text-[#4C5C53] font-mono text-[11px]">
                  {field.referenceRange} {field.unit || ''}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center text-[#64736A]">
              <span>{t.sourceLocationLabel}</span>
              <span className="text-[#2F3E36]">
                {t.pageLabel} {field.source.page}
                {field.source.table ? `, ${field.source.table}` : ''}
              </span>
            </div>
            <div className="flex justify-between items-center text-[#64736A] pt-2 border-t border-[#E6EAE6]">
              <span>{t.fieldConfidence}</span>
              <ConfidencePill confidence={field.confidence} language={language} showExplanation />
            </div>
          </div>

          {/* Edit Value Input */}
          <div>
            <label
              htmlFor="corrected-field-value"
              className="block text-xs font-semibold text-[#16201B] mb-1.5"
            >
              {t.editValueLabel}{' '}
              {field.unit && <span className="font-normal text-[#64736A]">({field.unit})</span>}
            </label>
            <div className="relative">
              <input
                id="corrected-field-value"
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD6] bg-[#FFFFFF] text-[#16201B] font-medium text-sm focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30] focus:outline-none pr-14 transition-colors tabular-nums"
                placeholder="Enter verified value"
                data-testid="edit-field-input"
              />
              {field.unit && (
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-xs font-medium text-[#7A8880]">
                  {field.unit}
                </div>
              )}
            </div>
          </div>

          {/* Reason for Correction */}
          <div>
            <label
              htmlFor="corrected-field-reason"
              className="block text-xs font-medium text-[#4C5C53] mb-1.5"
            >
              {t.reasonOptional}
            </label>
            <textarea
              id="corrected-field-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t.reasonPlaceholder}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D4DDD6] bg-[#FFFFFF] text-[#16201B] text-xs focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30] focus:outline-none transition-colors resize-none"
              data-testid="edit-field-reason-input"
            />
          </div>

          {/* Verification Note */}
          <div className="flex items-start gap-2 p-3 rounded-xl bg-[#F4F7F4] border border-[#DCE5DE] text-xs text-[#3C4B42]">
            <Info className="w-4 h-4 text-[#075D30] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-snug">{t.demoCorrectionDisclaimer}</p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleRequestClose}
              className="px-4 py-2 text-xs font-medium text-[#4C5C53] hover:text-[#16201B] hover:bg-[#F3F6F4] rounded-xl transition-colors"
              data-testid="cancel-correction-btn"
            >
              {t.cancelCorrectionBtn}
            </button>
            <button
              type="submit"
              disabled={!value.trim()}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] active:bg-[#043C1F] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors"
              data-testid="save-correction-btn"
            >
              {t.saveCorrectionModalBtn}
            </button>
          </div>
        </form>

        {/* Confirmation Discard Sub-Modal */}
        {showConfirmDiscard && (
          <div
            className="absolute inset-0 bg-[#FFFFFF]/95 backdrop-blur-sm p-6 flex flex-col justify-center items-center text-center z-20 space-y-4"
            data-testid="confirm-discard-dialog"
          >
            <div className="w-11 h-11 rounded-full bg-[#FDF8EE] border border-[#EDE0C4] text-[#B4690E] flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#16201B]">{t.unsavedChangesTitle}</h4>
              <p className="text-xs text-[#5A6760] mt-1 max-w-xs leading-relaxed">
                {t.unsavedChangesMessage}
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowConfirmDiscard(false)}
                className="px-4 py-2 text-xs font-medium text-[#2F3E36] bg-[#F3F6F4] hover:bg-[#E7ECE8] rounded-xl transition-colors"
                data-testid="keep-editing-btn"
              >
                {t.keepEditingBtn}
              </button>
              <button
                type="button"
                onClick={handleConfirmDiscard}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#B83232] hover:bg-[#9E2828] rounded-xl transition-colors"
                data-testid="discard-changes-btn"
              >
                {t.discardBtn}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
