// frontend/src/components/common/AppErrorBoundary.tsx
// MediVault AI — Calm Global React Error Boundary (prevents blank white screens on unexpected runtime errors)

import React from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

interface State {
  hasError: boolean;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[MediVault AI] Unhandled UI error:', error, info.componentStack);
  }

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#FAF9F5] text-[#1E2629] flex items-center justify-center p-4">
        <div className="max-w-md w-full p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF]">
          <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-7 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FDF3F3] text-[#A83232] flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-semibold text-[#1E2629]">Something went wrong</h1>
              <p className="text-xs text-[#526066] leading-relaxed">
                Your encrypted health records are safe. Reload the page or return to the homepage to
                continue.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reload Page</span>
              </button>
              <a
                href="/"
                className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#FAF9F5] border border-[#DCE2DC] hover:bg-[#EFEFE9] text-[#1E2629] text-xs font-semibold transition-colors"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Homepage</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
