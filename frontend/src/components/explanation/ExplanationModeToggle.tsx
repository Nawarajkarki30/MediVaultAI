// frontend/src/components/explanation/ExplanationModeToggle.tsx
// MediVault AI — Screen 02: Recessed Tactile Mode Toggle (3D Body vs List View)

import React from 'react';
import { Box, List } from 'lucide-react';
import { ExplanationMode } from '../../types/explanation';

interface ExplanationModeToggleProps {
  mode: ExplanationMode;
  onChangeMode: (mode: ExplanationMode) => void;
  language: 'en' | 'ne';
  className?: string;
}

export const ExplanationModeToggle: React.FC<ExplanationModeToggleProps> = ({
  mode,
  onChangeMode,
  language,
  className = '',
}) => {
  return (
    <div
      className={`inline-flex items-center p-1 rounded-full bg-[#EFEFE9] border border-[#E0E5DF] ${className}`}
      role="radiogroup"
      aria-label={language === 'en' ? 'Explanation presentation mode' : 'व्याख्या प्रस्तुति मोड'}
    >
      <button
        type="button"
        role="radio"
        aria-checked={mode === '3d-body'}
        onClick={() => onChangeMode('3d-body')}
        className={`flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all min-h-[34px] whitespace-nowrap ${
          mode === '3d-body'
            ? 'bg-[#075D30] text-white shadow-xs'
            : 'text-[#526066] hover:text-[#1E2629]'
        } focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/40`}
        data-testid="toggle-3d-body"
      >
        <Box className="w-3.5 h-3.5" />
        <span>{language === 'en' ? '3D Body' : '३D शरीर'}</span>
      </button>

      <button
        type="button"
        role="radio"
        aria-checked={mode === 'normal'}
        onClick={() => onChangeMode('normal')}
        className={`flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all min-h-[34px] whitespace-nowrap ${
          mode === 'normal'
            ? 'bg-[#075D30] text-white shadow-xs'
            : 'text-[#526066] hover:text-[#1E2629]'
        } focus:outline-hidden focus:ring-2 focus:ring-[#075D30]/40`}
        data-testid="toggle-list-view"
      >
        <List className="w-3.5 h-3.5" />
        <span>{language === 'en' ? 'List View' : 'सरल सूची'}</span>
      </button>
    </div>
  );
};
