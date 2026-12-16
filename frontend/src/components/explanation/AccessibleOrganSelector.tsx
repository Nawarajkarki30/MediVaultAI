// frontend/src/components/explanation/AccessibleOrganSelector.tsx
// MediVault AI — Screen 02: Accessible Keyboard Organ Navigator
// Fulfills WCAG 2.2 AA non-visual alternative to direct 3D mouse/touch interaction.

import React from 'react';
import { Info } from 'lucide-react';
import { OrganSystemId, OrganMetadata } from '../../types/explanation';
import { ORGAN_METADATA_MAP } from '../../data/demoExplanation';

interface AccessibleOrganSelectorProps {
  selectedOrganId: OrganSystemId;
  highlightedOrganId: OrganSystemId;
  onSelectOrgan: (organId: OrganSystemId) => void;
  onOpenOrganDetails?: (organId: OrganSystemId) => void;
  language: 'en' | 'ne';
  className?: string;
}

export const AccessibleOrganSelector: React.FC<AccessibleOrganSelectorProps> = ({
  selectedOrganId,
  highlightedOrganId,
  onSelectOrgan,
  onOpenOrganDetails,
  language,
  className = '',
}) => {
  const organKeys: OrganSystemId[] = [
    'liver',
    'brain',
    'skeletal',
    'kidneys',
    'thyroid',
    'heart',
    'hematologic',
  ];

  return (
    <div
      className={`p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 ${className}`}
      role="region"
      aria-label="Accessible Organ System Selector"
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          {language === 'en'
            ? 'Organ System Navigator (Accessible Alternative)'
            : 'अङ्ग प्रणाली नेभिगेटर (पहुँचयोग्य विकल्प)'}
        </span>
        {onOpenOrganDetails && (
          <button
            type="button"
            onClick={() => onOpenOrganDetails(selectedOrganId)}
            className="text-[11px] font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 focus:ring-2 focus:ring-brand-500 rounded px-1.5 py-0.5"
            title="View Organ Details"
            aria-label="View Organ Details"
          >
            <Info className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Organ Info' : 'अङ्ग जानकारी'}</span>
          </button>
        )}
      </div>

      <div
        className="flex flex-wrap gap-1.5"
        role="radiogroup"
        aria-label="Human body organ systems"
      >
        {organKeys.map((key) => {
          const organ: OrganMetadata = ORGAN_METADATA_MAP[key];
          const isSelected = selectedOrganId === key;
          const isHighlighted = highlightedOrganId === key;

          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectOrgan(key)}
              className={`px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[36px] rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-xs ring-2 ring-brand-500'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              } focus:outline-hidden focus:ring-2 focus:ring-brand-500`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: organ.colorHighlight }}
                aria-hidden="true"
              />
              <span>{language === 'en' ? organ.nameEn : organ.nameNe}</span>
              {isHighlighted && (
                <span className="text-[9px] uppercase px-1 py-0.2 rounded bg-amber-100 text-amber-800 font-bold ml-1">
                  {language === 'en' ? 'Report Focus' : 'रिपोर्ट'}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
