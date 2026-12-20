// frontend/src/components/intelligence/FieldReviewCard.tsx
// MediVault AI — Flat Hairline Metadata Section (Zero Nested Card Soup)

import React from 'react';
import { Pencil } from 'lucide-react';
import { ExtractedFieldItem } from '../../types/documentIntelligence';
import { DashboardLanguage } from '../../types/dashboard';
import { SourceReference } from './SourceReference';

interface MetadataFieldRowProps {
  field: ExtractedFieldItem;
  language: DashboardLanguage;
  onEdit?: (field: ExtractedFieldItem) => void;
  onNavigateToPage?: (page: number) => void;
}

export const MetadataFieldRow: React.FC<MetadataFieldRowProps> = ({
  field,
  language,
  onEdit,
  onNavigateToPage,
}) => {
  const label = language === 'ne' ? field.labelNe : field.labelEn;

  return (
    <div
      className="group flex items-center justify-between gap-3 py-2.5 text-sm"
      data-testid={`meta-row-${field.fieldName}`}
    >
      <div className="w-24 sm:w-36 shrink-0 text-xs text-[#64736A]">{label}</div>

      <div className="flex-1 min-w-0 flex items-center gap-2 flex-wrap font-medium text-[#16201B] text-[13px] leading-snug">
        {field.userCorrection ? (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="line-through text-[#94A199] text-xs">
              {field.userCorrection.originalValue}
            </span>
            <span className="text-[#075D30] font-semibold">
              {field.userCorrection.correctedValue}
            </span>
          </div>
        ) : (
          <span>{field.value}</span>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 shrink-0">
        {field.source && onNavigateToPage && (
          <SourceReference
            source={field.source}
            language={language}
            onNavigateToPage={onNavigateToPage}
            className="hidden sm:inline-flex"
          />
        )}
        {onEdit && (
          <button
            type="button"
            onClick={() => onEdit(field)}
            className="text-[#8A9790] sm:opacity-40 sm:group-hover:opacity-100 focus:opacity-100 hover:text-[#075D30] hover:bg-[#EBF4EE] p-1.5 rounded-md transition-all"
            title="Edit extracted field"
            aria-label={`Edit ${label}`}
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

interface FieldSectionCardProps {
  title: string;
  fields: ExtractedFieldItem[];
  language: DashboardLanguage;
  onEditSection?: () => void;
  onEditField?: (field: ExtractedFieldItem) => void;
  onNavigateToPage?: (page: number) => void;
  testId?: string;
}

export const FieldSectionCard: React.FC<FieldSectionCardProps> = ({
  title,
  fields,
  language,
  onEditSection,
  onEditField,
  onNavigateToPage,
  testId,
}) => {
  return (
    <section className="space-y-1" data-testid={testId || 'field-section-card'}>
      <div className="flex items-center justify-between pb-1.5">
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64736A]">
          {title}
        </h4>
        {onEditSection && (
          <button
            type="button"
            onClick={onEditSection}
            className="text-xs font-medium text-[#075D30] hover:underline transition-colors"
            data-testid={`edit-section-${title.toLowerCase().replace(/\s+/g, '-')}`}
          >
            Edit
          </button>
        )}
      </div>

      <div className="divide-y divide-[#EEF1EE] border-y border-[#E6EAE6]">
        {fields.map((f) => (
          <MetadataFieldRow
            key={f.id}
            field={f}
            language={language}
            onEdit={onEditField}
            onNavigateToPage={onNavigateToPage}
          />
        ))}
      </div>
    </section>
  );
};
