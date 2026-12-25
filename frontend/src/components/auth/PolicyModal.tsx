import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { X, Shield, FileText } from 'lucide-react';

interface PolicyModalProps {
  isOpen: boolean;
  type: 'terms' | 'privacy';
  onClose: () => void;
}

export const PolicyModal: React.FC<PolicyModalProps> = ({ isOpen, type, onClose }) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      const previouslyFocused = document.activeElement as HTMLElement | null;
      closeBtnRef.current?.focus();

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
          return;
        }

        if (e.key === 'Tab' && dialogCardRef.current) {
          const focusable = Array.from(
            dialogCardRef.current.querySelectorAll<HTMLElement>(
              'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
            )
          );
          if (focusable.length === 0) return;

          const first = focusable[0];
          const last = focusable[focusable.length - 1];

          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        previouslyFocused?.focus?.();
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isTerms = type === 'terms';

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-center justify-center p-4 bg-[#16201B]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogCardRef}
        className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-[#E5E9E4] max-h-[85vh] flex flex-col text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E9F0EB] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF5EC] border border-[#CFE3D6] text-[#075D30] flex items-center justify-center">
              {isTerms ? <FileText className="w-5 h-5" /> : <Shield className="w-5 h-5" />}
            </div>
            <div>
              <h3 id="policy-modal-title" className="text-xl font-bold text-[#252D31]">
                {isTerms ? 'Terms of Service' : 'Privacy Policy'}
              </h3>
              <p className="text-xs text-[#64737B]">Effective Date: December 2026</p>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            onClick={onClose}
            aria-label="Close dialog"
            className="w-10 h-10 rounded-full text-[#687880] hover:text-[#252D31] hover:bg-[#EFF5F1] flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto py-6 space-y-4 text-sm text-[#53616A] leading-relaxed pr-2">
          {isTerms ? (
            <>
              <h4 className="font-bold text-[#252D31] text-base">
                1. Informational Health Service Notice
              </h4>
              <p>
                MediVault AI provides an AI-assisted health document organization and explanation
                platform. The explanations, summaries, and translations provided are strictly
                informational and educational in nature and{' '}
                <strong className="text-[#252D31]">do not constitute medical advice</strong>,
                diagnosis, or treatment. Always consult a qualified medical professional for health
                concerns.
              </p>

              <h4 className="font-bold text-[#252D31] text-base">
                2. Patient Account Responsibilities
              </h4>
              <p>
                You are responsible for maintaining the confidentiality of your account credentials
                and for all activities that occur under your account. You agree to immediately
                notify MediVault AI of any unauthorized access or security breach.
              </p>

              <h4 className="font-bold text-[#252D31] text-base">3. Acceptable Use</h4>
              <p>
                You agree not to upload fraudulent medical records, malicious files, or materials
                that infringe upon the intellectual property or privacy rights of any third party.
              </p>
            </>
          ) : (
            <>
              <h4 className="font-bold text-[#252D31] text-base">
                1. Health Data Protection Commitment
              </h4>
              <p>
                MediVault AI treats personal health information with rigorous confidentiality. We do
                not sell, monetize, or disclose your health reports to advertisers or unauthorized
                third parties.
              </p>

              <h4 className="font-bold text-[#252D31] text-base">
                2. Encryption &amp; Security Controls
              </h4>
              <p>
                All data in transit is protected using TLS 1.3 encryption. Passwords and session
                tokens are hashed with Argon2id and SHA-256 algorithms, and medical documents are
                encrypted with AES-256-GCM before storage.
              </p>

              <h4 className="font-bold text-[#252D31] text-base">3. Sharing Permissions</h4>
              <p>
                You retain complete ownership over your health documents. Information is shared with
                family members only upon your explicit authorization and invitation, and can be
                revoked at any time.
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[#E9F0EB] flex items-center justify-between gap-3 shrink-0">
          <Link
            to={isTerms ? '/terms' : '/privacy'}
            onClick={onClose}
            className="text-xs font-semibold text-[#075D30] hover:underline"
          >
            Read full page →
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="px-6 h-10 rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/50"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
