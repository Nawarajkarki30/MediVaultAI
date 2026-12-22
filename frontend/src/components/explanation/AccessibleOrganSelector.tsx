// frontend/src/components/explanation/AccessibleOrganSelector.tsx
// MediVault AI — Screen 02: Restrained Editorial Body Systems Selector (WCAG 2.2 AA)
// Zero rainbow dot clutter; single horizontal scroll rail on mobile, calm wrap on desktop.

import React from 'react';
import { Info } from 'lucide-react';
import { OrganSystemId } from '../../types/explanation';

interface AccessibleOrganSelectorProps {
  selectedOrganId: OrganSystemId;
  highlightedOrganId: OrganSystemId;
  onSelectOrgan: (organId: OrganSystemId) => void;
  onOpenOrganDetails?: (organId: OrganSystemId) => void;
  language: 'en' | 'ne';
  className?: string;
}

const SHORT_ORGAN_LABELS: Record<OrganSystemId, { en: string; ne: string }> = {
  liver: { en: 'Liver', ne: 'कलेजो' },
  brain: { en: 'Brain', ne: 'मस्तिष्क' },
  skeletal: { en: 'Bones', ne: 'हाडजोर्नी' },
  kidneys: { en: 'Kidneys', ne: 'मिर्गौला' },
  thyroid: { en: 'Thyroid', ne: 'थाइराइड' },
  heart: { en: 'Heart', ne: 'मुटु' },
  hematologic: { en: 'Blood', ne: 'रगत' },
  'whole-body': { en: 'Whole Body', ne: 'समग्र शरीर' },
};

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
      className={`space-y-2 ${className}`}
      role="region"
      aria-label="Accessible Organ System Selector"
    >
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className="text-xs font-medium text-[#64737A]">
          {language === 'en' ? 'Explore body systems' : 'शरीरका अङ्गहरू हेर्नुहोस्'}
        </span>
        {onOpenOrganDetails && (
          <button
            type="button"
            onClick={() => onOpenOrganDetails(selectedOrganId)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#075D30] hover:text-[#054A26] transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/35 rounded-full px-1.5 py-0.5"
            title="View Organ Details"
            aria-label="View Organ Details"
          >
            <Info className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Organ info' : 'अङ्ग जानकारी'}</span>
          </button>
        )}
      </div>

      {/* Single clean scrollable rail on mobile, quiet wrap on desktop */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap pb-1 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="radiogroup"
        aria-label="Human body organ systems"
      >
        {organKeys.map((key) => {
          const label = SHORT_ORGAN_LABELS[key];
          const isSelected = selectedOrganId === key;
          const isHighlighted = highlightedOrganId === key;

          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectOrgan(key)}
              className={`px-3 py-1.5 min-h-[34px] rounded-full text-xs font-medium transition-all inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                isSelected
                  ? 'bg-[#075D30] text-white'
                  : 'bg-white text-[#35444A] hover:bg-[#F3F6F3] hover:text-[#1E2629] border border-[#E5E9E4]'
              } focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/35`}
            >
              {isHighlighted && (
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isSelected ? 'bg-[#A7F3D0]' : 'bg-[#C9851A]'
                  }`}
                  aria-hidden="true"
                />
              )}
              <span>{language === 'en' ? label.en : label.ne}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
