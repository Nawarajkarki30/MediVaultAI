// frontend/src/components/family/MemberActionModal.tsx
// MediVault AI — Interactive Native Bottom Sheet / Modal for Viewing, Managing & Revoking Access

import React, { useEffect, useRef, useState } from 'react';
import { X, Eye, Download, Shield, Trash2, FileText, Check } from 'lucide-react';
import { SharedMember, SharingPermission } from '../../types/family';
import { DashboardLanguage } from '../../types/dashboard';
import { TRANSLATIONS } from '../../lib/translations';
import {
  localizeFamilyName,
  localizeRelationship,
  localizeFamilyDocumentTitle,
} from '../../lib/familyLocalization';

interface MemberActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: SharedMember | null;
  actionType: 'view' | 'manage' | 'revoke' | null;
  onUpdatePermission?: (memberId: string, permission: SharingPermission) => void;
  onRevokeAccess?: (member: SharedMember) => void;
  language: DashboardLanguage;
}

export const MemberActionModal: React.FC<MemberActionModalProps> = ({
  isOpen,
  onClose,
  member,
  actionType,
  onUpdatePermission,
  onRevokeAccess,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<'view' | 'manage' | 'revoke'>(actionType || 'view');
  const [selectedPermission, setSelectedPermission] = useState<SharingPermission>(
    member?.permissions || 'view_only'
  );

  useEffect(() => {
    if (isOpen && member) {
      setMode(actionType || 'view');
      setSelectedPermission(member.permissions);
      closeBtnRef.current?.focus();

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, member, actionType, onClose]);

  if (!isOpen || !member) return null;

  const isPending = member.status === 'pending';
  const displayName = localizeFamilyName(member.name, language);
  const displayRelationship = localizeRelationship(member.relationship, language);

  const modalTitle =
    mode === 'revoke'
      ? isPending
        ? language === 'ne'
          ? `आमन्त्रण रद्द गर्नुहोस्: ${displayName}`
          : `Cancel Invitation: ${displayName}`
        : `${t.actionRevokeAccess}: ${displayName}`
      : mode === 'manage'
        ? `${t.actionManagePermissions}: ${displayName}`
        : `${t.actionViewAccess}: ${displayName}`;

  const handleSavePermissions = () => {
    onUpdatePermission?.(member.id, selectedPermission);
    onClose();
  };

  const handleConfirmRevoke = () => {
    onRevokeAccess?.(member);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#1E2629]/45 backdrop-blur-[2px] animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-action-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full sm:max-w-md bg-[#FAF9F5] rounded-t-[28px] sm:rounded-[26px] shadow-2xl border border-[#E0E5DF] overflow-hidden z-10 flex flex-col max-h-[88vh] animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        {/* Mobile drag handle */}
        <div className="sm:hidden pt-3 flex justify-center" aria-hidden="true">
          <div className="w-9 h-1 rounded-full bg-[#D3DAD4]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 pt-3.5 sm:pt-5 pb-3.5 border-b border-[#E5E9E4]">
          <div className="min-w-0 pr-2">
            <h3
              id="member-action-modal-title"
              className="text-[15px] sm:text-base font-bold text-[#1E2629] truncate"
            >
              {modalTitle}
            </h3>
            <p className="text-xs text-[#64737A] truncate mt-0.5">
              {member.email} · {displayRelationship}
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="p-2 rounded-xl text-[#64737A] hover:text-[#1E2629] hover:bg-[#EFEFE9] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075D30]/35 min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          {mode === 'view' && (
            <>
              <div className="bg-white rounded-2xl border border-[#E5E9E4] divide-y divide-[#EEF1EC] text-xs">
                <div className="px-4 py-3 flex items-center justify-between">
                  <span className="text-[#64737A]">
                    {language === 'ne' ? 'हालको अनुमति' : 'Permission'}
                  </span>
                  <span className="font-semibold text-[#1E2629]">
                    {member.permissions === 'view_and_download'
                      ? t.permViewAndDownload
                      : t.permViewOnly}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between">
                  <span className="text-[#64737A]">
                    {language === 'ne' ? 'साझा कागजातहरू' : 'Shared reports'}
                  </span>
                  <span className="font-semibold text-[#1E2629] tabular-nums">
                    {member.sharedDocumentsCount} {t.documentsCountLabel}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between">
                  <span className="text-[#64737A]">
                    {language === 'ne' ? 'स्थिति' : 'Status'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#075D30]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#078353]" aria-hidden="true" />
                    {t.memberStatusActive}
                  </span>
                </div>
              </div>

              {member.documents && member.documents.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[11px] font-semibold uppercase tracking-wide text-[#64737A] px-0.5">
                    {language === 'ne' ? 'साझा गरिएका रिपोर्टहरू' : 'Shared Reports'}
                  </h4>
                  <div className="bg-white rounded-2xl border border-[#E5E9E4] divide-y divide-[#EEF1EC]">
                    {member.documents.map((doc) => (
                      <div key={doc.id} className="px-3.5 py-2.5 flex items-center gap-2.5 text-xs">
                        <FileText className="w-3.5 h-3.5 text-[#075D30] shrink-0" aria-hidden="true" />
                        <span className="font-medium text-[#1E2629] truncate flex-1">
                          {localizeFamilyDocumentTitle(doc.title, language)}
                        </span>
                        <span className="text-[11px] text-[#7B8990] shrink-0">{doc.sharedDate}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {mode === 'manage' && (
            <div className="space-y-3">
              <p className="text-xs text-[#64737A] leading-relaxed">
                {language === 'ne'
                  ? `${member.name} का लागि कागजात पहुँच अनुमति छान्नुहोस्। परिवर्तन तुरुन्तै लागू हुन्छ।`
                  : `Choose what ${member.name} can do with shared reports. Changes apply immediately.`}
              </p>

              <div className="space-y-2.5" role="radiogroup" aria-label={t.actionManagePermissions}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedPermission === 'view_only'}
                  onClick={() => setSelectedPermission('view_only')}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                    selectedPermission === 'view_only'
                      ? 'bg-[#F5FAF7] border-[#075D30] ring-1 ring-[#075D30]/20'
                      : 'bg-white border-[#E5E9E4] hover:border-[#CFD6D0]'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-[#EEF5F0] text-[#075D30] flex items-center justify-center shrink-0 mt-0.5">
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1E2629]">{t.permViewOnly}</span>
                      {selectedPermission === 'view_only' && (
                        <Check className="w-4 h-4 text-[#075D30] shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#64737A] mt-0.5 leading-snug">
                      {language === 'ne'
                        ? 'रिपोर्ट सुरक्षित रूपमा हेर्न मात्र मिल्ने (सिफारिस गरिएको)।'
                        : 'Read-only access inside MediVault AI (recommended).'}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedPermission === 'view_and_download'}
                  onClick={() => setSelectedPermission('view_and_download')}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                    selectedPermission === 'view_and_download'
                      ? 'bg-[#F5FAF7] border-[#075D30] ring-1 ring-[#075D30]/20'
                      : 'bg-white border-[#E5E9E4] hover:border-[#CFD6D0]'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-[#EEF5F0] text-[#075D30] flex items-center justify-center shrink-0 mt-0.5">
                    <Download className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1E2629]">
                        {t.permViewAndDownload}
                      </span>
                      {selectedPermission === 'view_and_download' && (
                        <Check className="w-4 h-4 text-[#075D30] shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#64737A] mt-0.5 leading-snug">
                      {language === 'ne'
                        ? 'रिपोर्ट हेर्न र अस्पतालमा देखाउन PDF डाउनलोड गर्न मिल्ने।'
                        : 'Can view and save PDF copies for doctor visits.'}
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {mode === 'revoke' && (
            <div className="bg-white rounded-2xl border border-[#F3D4D4] p-4 space-y-2">
              <div className="flex items-center gap-2 text-[#C23B3B] font-semibold text-xs">
                <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isPending
                    ? language === 'ne'
                      ? 'यो आमन्त्रण तुरुन्तै रद्द हुनेछ'
                      : 'This invitation will be cancelled immediately'
                    : language === 'ne'
                      ? 'पहुँच तुरुन्तै बन्द हुनेछ'
                      : 'Access will be removed immediately'}
                </span>
              </div>
              <p className="text-xs text-[#64737A] leading-relaxed">
                {isPending
                  ? language === 'ne'
                    ? `${member.name} (${member.email}) ले पठाइएको लिङ्क प्रयोग गरेर कागजात खोल्न सक्नुहुने छैन।`
                    : `${member.name} (${member.email}) will no longer be able to accept this invitation.`
                  : language === 'ne'
                    ? `${member.name} ले अब तपाईंको ${member.sharedDocumentsCount} साझा कागजातहरू हेर्न सक्नुहुने छैन। तपाईं पछि पुनः आमन्त्रण गर्न सक्नुहुन्छ।`
                    : `${member.name} will no longer be able to open your ${member.sharedDocumentsCount} shared reports in MediVault AI. You can always share again later.`}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 bg-white border-t border-[#E5E9E4] flex items-center justify-between gap-2.5">
          {mode === 'view' ? (
            <>
              <button
                type="button"
                onClick={() => setMode('manage')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#DCE2DC] text-xs font-semibold text-[#1E2629] hover:bg-[#FAF9F5] min-h-[44px] cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-[#075D30]" aria-hidden="true" />
                <span>{t.actionManagePermissions}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4.5 py-2.5 rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold min-h-[44px] cursor-pointer"
              >
                {language === 'ne' ? 'बन्द गर्नुहोस्' : 'Done'}
              </button>
            </>
          ) : mode === 'manage' ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[#DCE2DC] text-xs font-semibold text-[#64737A] hover:text-[#1E2629] hover:bg-[#FAF9F5] min-h-[44px] cursor-pointer"
              >
                {language === 'ne' ? 'रद्द गर्नुहोस्' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleSavePermissions}
                className="px-5 py-2.5 rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold min-h-[44px] cursor-pointer"
              >
                {language === 'ne' ? 'परिवर्तन सुरक्षित गर्नुहोस्' : 'Save Changes'}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[#DCE2DC] text-xs font-semibold text-[#64737A] hover:text-[#1E2629] hover:bg-[#FAF9F5] min-h-[44px] cursor-pointer"
              >
                {language === 'ne' ? 'राख्नुहोस्' : 'Keep Access'}
              </button>
              <button
                type="button"
                onClick={handleConfirmRevoke}
                className="px-5 py-2.5 rounded-xl bg-[#C23B3B] hover:bg-[#A63030] text-white text-xs font-semibold min-h-[44px] cursor-pointer"
              >
                {isPending
                  ? language === 'ne'
                    ? 'आमन्त्रण रद्द गर्नुहोस्'
                    : 'Cancel Invitation'
                  : t.actionRevokeAccess}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
