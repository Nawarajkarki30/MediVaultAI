import React, { useState, useEffect, useRef } from 'react';
import { X, Users, CheckCircle2, AlertCircle } from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';

interface InviteFamilyModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: DashboardLanguage;
}

export const InviteFamilyModal: React.FC<InviteFamilyModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const t = TRANSLATIONS[language];

  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
      setName('');
      setRelationship('');
      setSentSuccess(false);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSentSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#DCE5DF] overflow-hidden z-10 flex flex-col text-left">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E7EFEA] bg-[#FAFDFB]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#EAF5EC] border border-[#CFE3D6] flex items-center justify-center text-[#075D30]">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 id="invite-modal-title" className="text-base font-bold text-[#1E272B]">
                {t.inviteFamilyTitle}
              </h3>
              <p className="text-xs text-[#64737B]">{t.inviteFamilySubtitle}</p>
            </div>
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="px-3.5 py-2.5 rounded-xl bg-[#F4F8F5] border border-[#DCE8E0] flex items-start gap-2.5 text-xs text-[#44545B]">
            <AlertCircle className="w-4 h-4 text-[#076839] shrink-0 mt-0.5" />
            <p className="text-[11.5px] leading-relaxed">
              Quick preview invitation dialog. Visit Family Sharing for full per-document
              permissions, expiry dates, and revocation controls.
            </p>
          </div>

          <div>
            <label htmlFor="fam-name" className="block text-xs font-semibold text-[#2D3A40] mb-1">
              {t.inviteNameLabel}
            </label>
            <input
              id="fam-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Maya Sharma"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DFD7] text-xs text-[#1E272B] focus:outline-none focus:ring-2 focus:ring-[#078353]/25 focus:border-[#078353] bg-white"
            />
          </div>

          <div>
            <label htmlFor="fam-rel" className="block text-xs font-semibold text-[#2D3A40] mb-1">
              {t.inviteRelationLabel}
            </label>
            <input
              id="fam-rel"
              type="text"
              required
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              placeholder="e.g. Mother / आमा"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DFD7] text-xs text-[#1E272B] focus:outline-none focus:ring-2 focus:ring-[#078353]/25 focus:border-[#078353] bg-white"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#2D3A40] mb-1">
              Access Permissions
            </span>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FAFDFB] border border-[#E2EAE5] flex items-center justify-between text-xs">
              <span className="font-medium text-[#252D31]">View Shared Reports Only</span>
              <span className="text-[11px] font-semibold text-[#076839]">Default</span>
            </div>
          </div>

          {sentSuccess && (
            <div className="p-3 rounded-xl bg-[#EAF5EC] border border-[#CFE3D6] text-[#075D30] text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#076839] shrink-0" />
              <span>Simulated invitation sent to {name}.</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-10 rounded-xl text-xs font-semibold text-[#53616A] hover:bg-[#EFF5F1] transition-colors"
            >
              {t.closeModal}
            </button>
            <button
              type="submit"
              disabled={sentSuccess}
              className="px-5 h-10 rounded-xl text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054B26] transition-colors disabled:opacity-60 shadow-sm"
            >
              {t.inviteSubmit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
