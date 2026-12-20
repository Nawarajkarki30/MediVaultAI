import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Users, CheckCircle2, ArrowRight } from 'lucide-react';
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
  const navigate = useNavigate();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const t = TRANSLATIONS[language];
  const isEn = language === 'en';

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
    }, 1500);
  };

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 bg-[#16201B]/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E5E9E4] overflow-hidden z-10 flex flex-col text-left pb-[env(safe-area-inset-bottom)]">
        {/* Native Mobile Grabber */}
        <div className="sm:hidden pt-2.5 flex justify-center" aria-hidden="true">
          <span className="w-9 h-1 rounded-full bg-[#DCE2DC]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#EEF1ED] bg-[#FAF9F5]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#EBF4EE] border border-[#D4E6DA] flex items-center justify-center text-[#075D30]">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 id="invite-modal-title" className="text-[15.5px] font-bold text-[#1E2629]">
                {t.inviteFamilyTitle}
              </h3>
              <p className="text-xs text-[#64737A]">{t.inviteFamilySubtitle}</p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="p-2 rounded-xl text-[#687880] hover:text-[#1E2629] hover:bg-[#EFEFE9] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/35 min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <div>
            <label htmlFor="fam-name" className="block text-xs font-medium text-[#2A3438] mb-1">
              {t.inviteNameLabel}
            </label>
            <input
              id="fam-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isEn ? 'e.g. Maya Sharma' : 'जस्तै: माया शर्मा'}
              className="w-full px-3.5 h-10 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] focus:outline-none focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30] bg-white"
            />
          </div>

          <div>
            <label htmlFor="fam-rel" className="block text-xs font-medium text-[#2A3438] mb-1">
              {t.inviteRelationLabel}
            </label>
            <input
              id="fam-rel"
              type="text"
              required
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              placeholder={isEn ? 'e.g. Mother / आमा' : 'जस्तै: आमा / बुबा'}
              className="w-full px-3.5 h-10 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] focus:outline-none focus:ring-2 focus:ring-[#075D30]/20 focus:border-[#075D30] bg-white"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#2A3438] mb-1">
              {isEn ? 'Default access' : 'प्रारम्भिक अनुमति'}
            </span>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] flex items-center justify-between text-xs">
              <span className="font-medium text-[#1E2629]">
                {isEn ? 'View selected reports only' : 'चुनिएका रिपोर्ट मात्र हेर्न मिल्ने'}
              </span>
              <span className="text-[11px] font-semibold text-[#075D30]">
                {isEn ? 'Revocable' : 'रद्द गर्न मिल्ने'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              navigate('/patient/family-sharing/invite');
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#075D30] hover:underline"
          >
            <span>
              {isEn
                ? 'Choose specific reports & expiry date'
                : 'विशिष्ट रिपोर्ट र म्याद छान्नुहोस्'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {sentSuccess && (
            <div className="p-3 rounded-xl bg-[#EAF5EC] border border-[#CFE3D6] text-[#075D30] text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#075D30] shrink-0" />
              <span>
                {isEn
                  ? `Invitation sent to ${name}. You can adjust or revoke access anytime.`
                  : `${name} लाई निमन्त्रणा पठाइयो।`}
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-10 rounded-xl text-xs font-medium text-[#5C6B72] hover:bg-[#F3F5F1] transition-colors"
            >
              {t.closeModal}
            </button>
            <button
              type="submit"
              disabled={sentSuccess}
              className="px-5 h-10 rounded-xl text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors disabled:opacity-60 shadow-sm"
            >
              {t.inviteSubmit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
