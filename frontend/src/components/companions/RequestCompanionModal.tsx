// frontend/src/components/companions/RequestCompanionModal.tsx
// MediVault AI — 2-Step Elder-Friendly Hospital Companion Request Sheet
// Generates a 4-digit Secure Handshake Gate Code upon non-medical scope confirmation.

import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { HospitalCompanion, CompanionVisit, SupportNeedId } from '../../types/companions';
import { DEMO_COMPANIONS, HOSPITAL_AREAS, SUPPORT_NEED_LABELS } from '../../data/demoCompanions';
import { formatVisitDate } from '../../lib/nepaliDate';

const CUSTOM_SELECT_CLASS =
  "w-full h-10 pl-3 pr-9 rounded-xl bg-[#FAF9F5] border border-[#DCE2DC] text-[#1E2629] focus:outline-hidden focus:bg-white focus:border-[#075D30] focus:ring-2 focus:ring-[#075D30]/15 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2214%22%20height%3D%2214%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%235C6B72%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:14px_14px] bg-[right_12px_center] bg-no-repeat";

interface RequestCompanionModalProps {
  isOpen: boolean;
  preselectedCompanion: HospitalCompanion | null;
  language: 'en' | 'ne';
  onClose: () => void;
  onConfirmVisit: (visit: CompanionVisit) => void;
}

const TIME_SLOTS = [
  {
    id: 'morning',
    en: 'Morning · 7:30 AM – 11:30 AM',
    ne: 'बिहान · ७:३० – ११:३० बजे',
  },
  {
    id: 'midday',
    en: 'Midday · 11:30 AM – 3:30 PM',
    ne: 'दिउँसो · ११:३० – ३:३० बजे',
  },
] as const;

const ALL_SUPPORT_IDS: SupportNeedId[] = [
  'opd-registration',
  'lab-xray-escort',
  'wheelchair-mobility',
  'pharmacy-line',
  'elder-wait-support',
];

function generateGateCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export const RequestCompanionModal: React.FC<RequestCompanionModalProps> = ({
  isOpen,
  preselectedCompanion,
  language,
  onClose,
  onConfirmVisit,
}) => {
  const isEn = language === 'en';
  const [step, setStep] = useState<1 | 2>(1);
  const [companionId, setCompanionId] = useState<string>(
    preselectedCompanion?.id || DEMO_COMPANIONS[0].id
  );
  const [hospitalId, setHospitalId] = useState<string>('tuth');
  const [visitDate, setVisitDate] = useState<string>(
    () => new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [timeSlotId, setTimeSlotId] = useState<'morning' | 'midday'>('morning');
  const [selectedNeeds, setSelectedNeeds] = useState<SupportNeedId[]>([
    'opd-registration',
    'lab-xray-escort',
  ]);
  const [meetingPoint, setMeetingPoint] = useState<string>('Main Hospital Gate');
  const [shareWithFamily, setShareWithFamily] = useState<boolean>(true);
  const [acknowledgedBoundary, setAcknowledgedBoundary] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setCompanionId(preselectedCompanion?.id || DEMO_COMPANIONS[0].id);
      if (preselectedCompanion?.hospitalAreas[0]) {
        setHospitalId(preselectedCompanion.hospitalAreas[0]);
      }
      setAcknowledgedBoundary(false);
    }
  }, [isOpen, preselectedCompanion]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedCompanion =
    DEMO_COMPANIONS.find((c) => c.id === companionId) || DEMO_COMPANIONS[0];
  const hospitalOptions = HOSPITAL_AREAS.filter((h) => h.id !== 'all');
  const selectedHospital =
    hospitalOptions.find((h) => h.id === hospitalId) || hospitalOptions[0];
  const selectedSlot = TIME_SLOTS.find((s) => s.id === timeSlotId) || TIME_SLOTS[0];

  const toggleNeed = (need: SupportNeedId) => {
    setSelectedNeeds((prev) =>
      prev.includes(need) ? prev.filter((item) => item !== need) : [...prev, need]
    );
  };

  const handleConfirm = () => {
    if (!acknowledgedBoundary) return;
    const newVisit: CompanionVisit = {
      id: `visit-${Date.now()}`,
      companionId: selectedCompanion.id,
      companionNameEn: selectedCompanion.nameEn,
      companionNameNe: selectedCompanion.nameNe,
      companionInitials: selectedCompanion.initials,
      companionBadgeCode: selectedCompanion.badgeCode,
      fixedFeeNpr: selectedCompanion.fixedFeeNpr || 500,
      hospitalEn: selectedHospital.fullNameEn,
      hospitalNe: selectedHospital.fullNameNe,
      dateDisplayEn: visitDate,
      dateDisplayNe: visitDate,
      timeSlotEn: selectedSlot.en,
      timeSlotNe: selectedSlot.ne,
      meetingPoint: meetingPoint.trim() || 'Main Hospital Gate',
      supportNeeds: selectedNeeds.length > 0 ? selectedNeeds : ['opd-registration'],
      gateCode: generateGateCode(),
      stage: 'scheduled',
      shareStatusWithFamily: shareWithFamily,
      status: 'upcoming',
    };
    onConfirmVisit(newVisit);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 !mt-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 bg-[#16201B]/45 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-companion-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg max-h-[88dvh] bg-white rounded-t-3xl sm:rounded-3xl border border-[#E5E9E4] shadow-2xl flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)]">
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-2.5 flex justify-center shrink-0" aria-hidden="true">
          <span className="w-9 h-1 rounded-full bg-[#DCE2DC]" />
        </div>

        {/* Pinned Header */}
        <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-3.5 sm:pt-5 pb-3.5 border-b border-[#ECEFE9] shrink-0">
          <div>
            <p className="text-[11px] font-semibold text-[#075D30]">
              {isEn ? `Step ${step} of 2` : `चरण ${step} / २`}
            </p>
            <h3 id="request-companion-title" className="text-lg font-semibold text-[#1E2629]">
              {step === 1
                ? isEn
                  ? 'Request a Hospital Companion'
                  : 'अस्पताल सहयोगी अनुरोध गर्नुहोस्'
                : isEn
                  ? 'Confirm Visit & Safety Boundary'
                  : 'भेट र सुरक्षा सीमा पुष्टि गर्नुहोस्'}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close request dialog' : 'बन्द गर्नुहोस्'}
            className="w-9 h-9 rounded-full bg-[#FAF9F5] hover:bg-[#EFEFE9] text-[#64737A] hover:text-[#1E2629] flex items-center justify-center shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4">
        {/* STEP 1: VISIT DETAILS */}
        {step === 1 ? (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label htmlFor="req-companion" className="block font-medium text-[#35444A]">
                  {isEn ? 'Verified Companion' : 'प्रमाणित सहयोगी'}
                </label>
                <select
                  id="req-companion"
                  value={companionId}
                  onChange={(e) => setCompanionId(e.target.value)}
                  className={CUSTOM_SELECT_CLASS}
                >
                  {DEMO_COMPANIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isEn ? c.nameEn : c.nameNe}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="req-hospital" className="block font-medium text-[#35444A]">
                  {isEn ? 'Hospital' : 'अस्पताल'}
                </label>
                <select
                  id="req-hospital"
                  value={hospitalId}
                  onChange={(e) => setHospitalId(e.target.value)}
                  className={CUSTOM_SELECT_CLASS}
                >
                  {hospitalOptions.map((h) => (
                    <option key={h.id} value={h.id}>
                      {isEn ? h.labelEn : h.labelNe}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label htmlFor="req-date" className="block font-medium text-[#35444A]">
                  {isEn ? 'Visit Date' : 'मिति'}
                </label>
                <input
                  id="req-date"
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF9F5] border border-[#DCE2DC] text-[#1E2629] tabular-nums focus:outline-hidden focus:bg-white focus:border-[#075D30]"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block font-medium text-[#35444A]">
                  {isEn ? 'Time Slot' : 'समय'}
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setTimeSlotId(slot.id)}
                      className={`h-10 px-2 rounded-xl border text-[11px] font-semibold transition-colors ${
                        timeSlotId === slot.id
                          ? 'bg-[#EAF4EE] border-[#075D30] text-[#075D30]'
                          : 'bg-[#FAF9F5] border-[#DCE2DC] text-[#526066] hover:bg-white'
                      }`}
                    >
                      {slot.id === 'morning'
                        ? isEn
                          ? 'Morning'
                          : 'बिहान'
                        : isEn
                          ? 'Midday'
                          : 'दिउँसो'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Non-Medical Support Checklist */}
            <div className="space-y-2">
              <span className="block font-medium text-[#35444A]">
                {isEn ? 'Support needed (non-medical)' : 'चाहिएको सहयोग (गैर-चिकित्सकीय)'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {ALL_SUPPORT_IDS.map((need) => {
                  const active = selectedNeeds.includes(need);
                  return (
                    <button
                      key={need}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleNeed(need)}
                      className={`px-3 py-1.5 rounded-full text-[11.5px] font-medium border transition-colors inline-flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#075D30] border-[#075D30] text-white'
                          : 'bg-white border-[#DCE2DC] text-[#35444A] hover:bg-[#FAF9F5]'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      <span>
                        {isEn ? SUPPORT_NEED_LABELS[need].en : SUPPORT_NEED_LABELS[need].ne}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Meeting Point (Zero-PHI guidance) */}
            <div className="space-y-1.5">
              <label htmlFor="req-meeting-point" className="block font-medium text-[#35444A]">
                {isEn ? 'Hospital meeting point' : 'अस्पतालमा भेट्ने स्थान'}
              </label>
              <input
                id="req-meeting-point"
                type="text"
                value={meetingPoint}
                onChange={(e) => setMeetingPoint(e.target.value)}
                placeholder={
                  isEn ? 'e.g. Main OPD Gate near pharmacy' : 'जस्तै: मुख्य ओपीडी गेट नजिक'
                }
                className="w-full h-10 px-3 rounded-xl bg-[#FAF9F5] border border-[#DCE2DC] text-[#1E2629] focus:outline-hidden focus:bg-white focus:border-[#075D30]"
              />
              <p className="text-[11px] text-[#7D8C92]">
                {isEn
                  ? 'Please share only the meeting location—never enter diagnoses or private medical details.'
                  : 'कृपया भेट्ने स्थान मात्र लेख्नुहोस्—कुनै रोग वा गोप्य मेडिकल विवरण नलेख्नुहोस्।'}
              </p>
            </div>
          </div>
        ) : (
          /* STEP 2: REVIEW & NON-MEDICAL BOUNDARY CONSENT */
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E5E9E4] space-y-2.5">
              <div className="flex justify-between gap-2">
                <span className="text-[#64737A]">{isEn ? 'Companion' : 'सहयोगी'}</span>
                <span className="font-semibold text-[#1E2629]">
                  {isEn ? selectedCompanion.nameEn : selectedCompanion.nameNe}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64737A]">{isEn ? 'Hospital' : 'अस्पताल'}</span>
                <span className="font-semibold text-[#1E2629] text-right">
                  {isEn ? selectedHospital.fullNameEn : selectedHospital.fullNameNe}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64737A]">{isEn ? 'Schedule' : 'मिति र समय'}</span>
                <span className="font-medium text-[#1E2629] text-right tabular-nums">
                  {formatVisitDate(visitDate, language)} · {isEn ? selectedSlot.en : selectedSlot.ne}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64737A]">{isEn ? 'Meeting point' : 'भेट्ने स्थान'}</span>
                <span className="font-medium text-[#1E2629] text-right">{meetingPoint}</span>
              </div>
            </div>

            {/* Family Check-In Share Option */}
            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#E5E9E4] cursor-pointer">
              <input
                type="checkbox"
                checked={shareWithFamily}
                onChange={(e) => setShareWithFamily(e.target.checked)}
                className="mt-0.5 rounded accent-[#075D30]"
              />
              <span className="text-[#35444A] leading-relaxed">
                {isEn
                  ? 'Share live arrival & safe-return check-in updates with my connected family members.'
                  : 'अस्पताल पुगेको र सुरक्षित फर्किएको जानकारी मेरो परिवारका सदस्यहरूसँग साझा गर्नुहोस्।'}
              </span>
            </label>

            {/* Mandatory Non-Medical Safety Boundary Checkbox */}
            <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F3F8F5] border border-[#D4E6DC] cursor-pointer">
              <input
                type="checkbox"
                checked={acknowledgedBoundary}
                onChange={(e) => setAcknowledgedBoundary(e.target.checked)}
                className="mt-0.5 rounded accent-[#075D30]"
                data-testid="companion-boundary-checkbox"
              />
              <span className="text-[#224234] leading-relaxed">
                <strong className="font-semibold text-[#075D30] inline-flex items-center gap-1 mr-1">
                  <ShieldCheck className="w-3.5 h-3.5 inline" />
                  {isEn ? 'Non-medical support confirmation:' : 'गैर-चिकित्सकीय पुष्टि:'}
                </strong>
                {isEn
                  ? 'I understand this companion assists only with hospital navigation, queues, and accompaniment, does not provide medical advice, and has zero access to my Health Vault.'
                  : 'म बुझ्छु कि यो सहयोगीले केवल अस्पताल दर्ता, लाइन र सुरक्षित साथ दिन्छन्, कुनै चिकित्सा सल्लाह दिँदैनन् र मेरो हेल्थ भल्टमा पहुँच पाउँदैनन्।'}
              </span>
            </label>
          </div>
        )}
        </div>

        {/* Pinned Bottom Footer — Always Visible on Mobile */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[#ECEFE9] bg-white shrink-0">
          {step === 1 ? (
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-full border border-[#DCE2DC] text-xs font-semibold text-[#526066] hover:bg-[#FAF9F5]"
              >
                {isEn ? 'Cancel' : 'रद्द गर्नुहोस्'}
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors"
              >
                <span>{isEn ? 'Continue to Review' : 'समीक्षा गर्नुहोस्'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-full border border-[#DCE2DC] text-xs font-semibold text-[#526066] hover:text-[#1E2629]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{isEn ? 'Back' : 'पछाडि'}</span>
              </button>

              <button
                type="button"
                disabled={!acknowledgedBoundary}
                onClick={handleConfirm}
                data-testid="confirm-companion-visit-btn"
                className="px-5 py-2.5 rounded-full bg-[#075D30] hover:bg-[#054A26] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors"
              >
                {isEn ? 'Confirm Visit Request' : 'भेट अनुरोध पुष्टि गर्नुहोस्'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
