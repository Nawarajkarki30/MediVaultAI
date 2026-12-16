// frontend/src/components/explanation/ExplanationModeToggle.tsx
// MediVault AI — Screen 02: Mode Toggle (3D Body vs List View / Normal Explanation)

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
      className={`inline-flex items-center p-1 rounded-2xl bg-slate-100/90 border border-slate-200/80 shadow-2xs ${className}`}
      role="radiogroup"
      aria-label={language === 'en' ? 'Explanation presentation mode' : 'व्याख्या प्रस्तुति मोड'}
    >
      {/* 3D Body Button */}
      <button
        type="button"
        role="radio"
        aria-checked={mode === '3d-body'}
        onClick={() => onChangeMode('3d-body')}
        className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all min-h-[38px] ${
          mode === '3d-body'
            ? 'bg-brand-600 text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
        } focus:outline-hidden focus:ring-2 focus:ring-brand-500`}
        data-testid="toggle-3d-body"
      >
        <Box className="w-4 h-4" />
        <span>{language === 'en' ? '3D Body' : '३D शरीर'}</span>
      </button>

      {/* List View / Normal Explanation Button */}
      <button
        type="button"
        role="radio"
        aria-checked={mode === 'normal'}
        onClick={() => onChangeMode('normal')}
        className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all min-h-[38px] ${
          mode === 'normal'
            ? 'bg-brand-600 text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
        } focus:outline-hidden focus:ring-2 focus:ring-brand-500`}
        data-testid="toggle-list-view"
      >
        <List className="w-4 h-4" />
        <span>{language === 'en' ? 'List View' : 'सूची मोड (List View)'}</span>
      </button>
    </div>
  );
};
