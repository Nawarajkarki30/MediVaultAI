import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { Logo } from '../common/Logo';

interface AuthLayoutProps {
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, footer }) => {
  return (
    <div className="landing-theme relative min-h-screen bg-[#FAF9F5] text-[#1E2629] flex flex-col overflow-x-hidden selection:bg-[#078353]/15 selection:text-[#075D30]">
      {/* Subtle Warm Botanical Ambient Wash (Non-distracting atmospheric depth) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{
          background:
            'radial-gradient(680px circle at 50% 0%, rgba(7, 104, 57, 0.055), rgba(250, 249, 245, 0) 72%)',
        }}
      />

      {/* Quiet Top-Left Escape Link */}
      <header className="relative z-10 w-full max-w-[1200px] mx-auto px-4 sm:px-8 pt-4 sm:pt-6 flex items-center justify-between shrink-0">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#53616A] hover:text-[#075D30] transition-colors py-1.5 px-3 -ml-2 rounded-full hover:bg-[#EDEFE9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/30"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to home</span>
        </Link>
      </header>

      {/* Centered Focal Composition: Brand Mark + Tactile Double-Bezel Card + Recessed Footer Tray */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pt-3 pb-10 sm:py-8">
        {/* Centered Brand Anchor */}
        <div className="mb-5 sm:mb-6">
          <Logo variant="emerald" size="md" />
        </div>

        {/* Tactile Double-Bezel Stationery Frame */}
        <div className="w-full max-w-[424px] rounded-[24px] bg-[#EFEFE9]/90 border border-[#E0E5DF] p-1.5 shadow-[0_20px_48px_-20px_rgba(14,38,24,0.10),0_2px_8px_rgba(14,38,24,0.03)]">
          {/* Crisp Inner White Card */}
          <div className="bg-white rounded-[19px] border border-[#E6ECE7] px-6 py-6 sm:px-8 sm:py-7 text-left shadow-[0_1px_2px_rgba(14,38,24,0.03)]">
            {children}
          </div>

          {/* Recessed Matte Footer Tray */}
          {footer && (
            <div className="px-4 py-3 text-center text-[13px] text-[#53616A]">{footer}</div>
          )}
        </div>

        {/* Quiet Encrypted & Non-Diagnostic Footnote */}
        <div className="mt-6 max-w-[390px] text-center space-y-1 px-2">
          <p className="inline-flex items-center justify-center gap-1.5 text-[11.5px] font-medium text-[#5C6B72]">
            <Lock className="w-3 h-3 text-[#076839]" aria-hidden="true" />
            <span>AES-256-GCM encrypted personal health vault</span>
          </p>
          <p className="text-[11px] text-[#7D8B92] leading-relaxed">
            MediVault AI is an informational tool and does not provide medical advice. Always
            consult a qualified healthcare professional.
          </p>
        </div>
      </main>
    </div>
  );
};
