// frontend/src/pages/patient/PatientCompanionsPage.tsx
// MediVault AI — Hospital Companions (Non-Medical Patient Support Assistants)
// Calm 2027 editorial workspace: Nepal hospital directory, verified credentials sheet,
// 4-digit Secure Handshake gate code, live visit progress, and zero-PHI isolation.

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  MapPin,
  Globe,
  Plus,
  CheckCircle2,
  KeyRound,
  Users,
  Calendar,
  Clock,
  Lock,
  Radio,
  ShieldAlert,
  Flag,
  WifiOff,
  RotateCcw,
  PhoneCall,
} from 'lucide-react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { useDashboardData } from '../../hooks/useDashboardData';
import {
  HospitalAreaId,
  HospitalCompanion,
  CompanionVisit,
  VisitStage,
  CompanionIncidentCategory,
  SafetyIncidentResult,
} from '../../types/companions';
import {
  COMPANION_LANGUAGE_FILTERS,
  DEMO_COMPANIONS,
  HOSPITAL_AREAS,
  INITIAL_COMPANION_VISITS,
  SUPPORT_NEED_LABELS,
} from '../../data/demoCompanions';
import { NEPAL_HOSPITAL_HUBS, haversineKm, estimateEtaMinutes } from '../../data/nepalLocations';
import { CompanionProfileModal } from '../../components/companions/CompanionProfileModal';
import { RequestCompanionModal } from '../../components/companions/RequestCompanionModal';
import { SafetySosModal } from '../../components/companions/SafetySosModal';
import { ReportIncidentModal } from '../../components/companions/ReportIncidentModal';
import { formatLocalizedNumber } from '../../components/explanation/BiomarkerRangeTrack';
import { companionsApi } from '../../services/companions.api';

type CompanionTab = 'find' | 'visits';

const VISIT_STAGES: Array<{ id: VisitStage; en: string; ne: string }> = [
  { id: 'scheduled', en: 'Confirmed', ne: 'निश्चित' },
  { id: 'met-at-gate', en: 'Met at Gate', ne: 'गेटमा भेट' },
  { id: 'at-opd-lab', en: 'At OPD / Lab', ne: 'ओपीडी / ल्याब' },
  { id: 'returned-safely', en: 'Returned Safely', ne: 'सुरक्षित फिर्ता' },
];

export const PatientCompanionsPage: React.FC = () => {
  const dashboard = useDashboardData();
  const { language } = dashboard;
  const isEn = language === 'en';

  useEffect(() => {
    if (dashboard.activeNavTab !== 'caregivers') {
      dashboard.setActiveNavTab('caregivers');
    }
  }, [dashboard]);

  const isLiveSession =
    typeof window !== 'undefined' &&
    window.localStorage.getItem('medivault_live_session') === 'true' &&
    !window.location.pathname.startsWith('/demo');

  const [activeTab, setActiveTab] = useState<CompanionTab>('find');
  const [selectedHospitalArea, setSelectedHospitalArea] = useState<HospitalAreaId>('all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [femaleOnly, setFemaleOnly] = useState<boolean>(false);
  const [radiusKm, setRadiusKm] = useState<number>(3);
  const [companions, setCompanions] = useState<HospitalCompanion[]>(
    isLiveSession ? [] : DEMO_COMPANIONS
  );
  const [visits, setVisits] = useState<CompanionVisit[]>(
    isLiveSession ? [] : INITIAL_COMPANION_VISITS
  );
  const [isLiveBacked, setIsLiveBacked] = useState<boolean>(false);
  const [isLoadingLive, setIsLoadingLive] = useState<boolean>(isLiveSession);
  const [connectionError, setConnectionError] = useState<boolean>(false);

  const [profileCompanion, setProfileCompanion] = useState<HospitalCompanion | null>(null);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState<boolean>(false);
  const [preselectedCompanion, setPreselectedCompanion] = useState<HospitalCompanion | null>(null);
  const [sosModalVisit, setSosModalVisit] = useState<CompanionVisit | null>(null);
  const [reportModalVisit, setReportModalVisit] = useState<CompanionVisit | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Hydrate verified companions & patient visits from PostgreSQL when a live session is active
  const loadLiveCompanions = useCallback(() => {
    if (!isLiveSession) return;
    setIsLoadingLive(true);
    setConnectionError(false);

    Promise.all([companionsApi.listCompanions(), companionsApi.listVisits()])
      .then(([compRes, visitsRes]) => {
        setCompanions(compRes.companions);
        setVisits(visitsRes.visits);
        setIsLiveBacked(true);
      })
      .catch(() => {
        setCompanions([]);
        setVisits([]);
        setConnectionError(true);
      })
      .finally(() => {
        setIsLoadingLive(false);
      });
  }, [isLiveSession]);

  useEffect(() => {
    loadLiveCompanions();
  }, [loadLiveCompanions]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const activeVisits = useMemo(
    () => visits.filter((v) => v.status === 'upcoming' || v.status === 'open'),
    [visits]
  );

  const selectedAreaCoords = useMemo(() => {
    if (selectedHospitalArea === 'biratnagar') return { lat: 26.459, lng: 87.2852 };
    if (selectedHospitalArea === 'tuth') return { lat: 27.7379, lng: 85.3319 };
    if (selectedHospitalArea === 'patan') return { lat: 27.7115, lng: 85.2896 };
    if (selectedHospitalArea === 'bir') return { lat: 27.7056, lng: 85.3137 };
    if (selectedHospitalArea === 'pokhara') return { lat: 28.2128, lng: 83.9983 };
    return null;
  }, [selectedHospitalArea]);

  const filteredCompanions = useMemo(() => {
    return companions
      .map((c) => {
        if (
          selectedAreaCoords &&
          typeof c.baseLat === 'number' &&
          typeof c.baseLng === 'number'
        ) {
          const km = haversineKm(
            selectedAreaCoords.lat,
            selectedAreaCoords.lng,
            c.baseLat,
            c.baseLng
          );
          return { ...c, distanceKm: km, etaMinutes: estimateEtaMinutes(km) };
        }
        return c;
      })
      .filter((c) => {
        const matchesArea =
          selectedHospitalArea === 'all' || c.hospitalAreas.includes(selectedHospitalArea);
        const matchesLang =
          selectedLanguage === 'all' || c.languagesEn.includes(selectedLanguage);
        const matchesGender = !femaleOnly || c.gender === 'female';
        const matchesRadius =
          !selectedAreaCoords ||
          c.distanceKm === null ||
          c.distanceKm === undefined ||
          c.distanceKm <= radiusKm;
        return matchesArea && matchesLang && matchesGender && matchesRadius;
      })
      .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
  }, [companions, selectedHospitalArea, selectedLanguage, femaleOnly, selectedAreaCoords, radiusKm]);

  const handleBroadcastNearby3Km = async () => {
    const hub =
      selectedHospitalArea === 'biratnagar'
        ? NEPAL_HOSPITAL_HUBS[0]
        : selectedHospitalArea === 'patan'
          ? NEPAL_HOSPITAL_HUBS[4]
          : selectedHospitalArea === 'pokhara'
            ? NEPAL_HOSPITAL_HUBS[5]
            : NEPAL_HOSPITAL_HUBS[2];

    if (isLiveBacked) {
      try {
        const res = await companionsApi.createVisit({
          dispatchMode: 'NEARBY_RADIUS',
          cityEn: hub.cityEn,
          cityNe: hub.cityNe,
          pickupLat: hub.lat,
          pickupLng: hub.lng,
          searchRadiusKm: radiusKm,
          hospitalEn: hub.hospitalEn,
          hospitalNe: hub.hospitalNe,
          visitDate: 'Today',
          timeSlotEn: 'Next available (within 30 min)',
          timeSlotNe: 'अर्को उपलब्ध समय (३० मिनेट भित्र)',
          meetingPoint: hub.defaultGate,
          supportNeeds: ['opd-registration', 'elder-wait-support'],
          shareStatusWithFamily: true,
          acknowledgedNonMedicalBoundary: true,
        });
        setVisits((prev) => [res.visit, ...prev]);
        setActiveTab('visits');
        showToast(
          isEn
            ? `Broadcasted to verified companions within ${radiusKm} km of ${hub.cityEn}. Gate Code: ${res.visit.gateCode}`
            : `${hub.cityNe} को ${radiusKm} किमी भित्रका प्रमाणित सहयोगीहरूलाई अनुरोध पठाइयो।`
        );
        return;
      } catch (err) {
        showToast((err as Error).message);
        return;
      }
    }

    const randomCode = String(Math.floor(1000 + Math.random() * 9000));
    const openVisit: CompanionVisit = {
      id: `visit-open-${Date.now()}`,
      companionId: null,
      companionNameEn: `Finding nearest verified companion (${radiusKm} km)...`,
      companionNameNe: `${formatLocalizedNumber(radiusKm, 'ne')} किमी भित्रका सहयोगी खोजिँदैछ...`,
      companionInitials: `${radiusKm}K`,
      cityEn: hub.cityEn,
      cityNe: hub.cityNe,
      searchRadiusKm: radiusKm,
      hospitalEn: hub.hospitalEn,
      hospitalNe: hub.hospitalNe,
      dateDisplayEn: 'Today',
      dateDisplayNe: 'आज',
      timeSlotEn: 'Nearest available · Priority dispatch',
      timeSlotNe: 'नजिकको उपलब्ध · द्रुत सहयोग',
      meetingPoint: hub.defaultGate,
      supportNeeds: ['opd-registration', 'elder-wait-support'],
      gateCode: randomCode,
      stage: 'scheduled',
      shareStatusWithFamily: true,
      status: 'open',
    };
    setVisits((prev) => [openVisit, ...prev]);
    setActiveTab('visits');
    showToast(
      isEn
        ? `Request sent to verified online companions within ${radiusKm} km of ${hub.cityEn}.`
        : `${hub.cityNe} को ${formatLocalizedNumber(radiusKm, 'ne')} किमी भित्रका अनलाइन सहयोगीलाई अनुरोध पठाइयो।`
    );
  };

  const handleConfirmSafeReturn = async (visitId: string) => {
    const nowIso = new Date().toISOString();
    setVisits((prev) =>
      prev.map((v) =>
        v.id === visitId ? { ...v, patientSafeConfirmedAt: nowIso } : v
      )
    );
    if (isLiveBacked) {
      await companionsApi.updateVisit(visitId, { action: 'confirm-safe' }).catch(() => {});
    }
    showToast(
      isEn
        ? 'Thank you — safe return confirmed for your family check-in record.'
        : 'धन्यवाद — सुरक्षित फिर्ती पुष्टि भयो।'
    );
  };

  const handleTriggerSos = async (
    visit: CompanionVisit,
    reason: string
  ): Promise<SafetyIncidentResult> => {
    if (isLiveBacked) {
      const res = await companionsApi.triggerSos(visit.id, {
        category: 'PHYSICAL_OR_VERBAL_THREAT',
        description: reason,
      });
      setVisits((prev) =>
        prev.map((v) => (v.id === visit.id ? { ...v, status: 'cancelled' } : v))
      );
      if (visit.companionId) {
        setCompanions((prev) => prev.filter((c) => c.id !== visit.companionId));
      }
      return res.report;
    }

    setVisits((prev) =>
      prev.map((v) => (v.id === visit.id ? { ...v, status: 'cancelled' } : v))
    );
    if (visit.companionId) {
      setCompanions((prev) => prev.filter((c) => c.id !== visit.companionId));
    }
    return {
      incidentId: `sos-${Date.now()}`,
      visitId: visit.id,
      category: 'PHYSICAL_OR_VERBAL_THREAT',
      severity: 'CRITICAL',
      autoSuspendedCompanion: true,
      visitCancelled: true,
      createdAt: new Date().toISOString(),
      policeEvidenceSummary: {
        referenceId: `MV-SOS-${String(Date.now()).slice(-6)}`,
        companionName: visit.companionNameEn,
        companionBadgeCode: visit.companionBadgeCode || 'MV-COMP-042',
        hospitalEn: visit.hospitalEn,
        meetingPoint: visit.meetingPoint,
        visitDate: visit.dateDisplayEn,
        gateVerifiedAt: null,
        nepalEmergencyContacts: {
          police: '100',
          ambulance: '102',
          womenSeniorHelpline: '1145',
        },
      },
    };
  };

  const handleReportIncident = async (
    visit: CompanionVisit,
    payload: {
      category: CompanionIncidentCategory;
      description: string;
      blockCompanion: boolean;
    }
  ): Promise<SafetyIncidentResult> => {
    if (isLiveBacked) {
      const res = await companionsApi.reportIncident(visit.id, payload);
      if (res.report.visitCancelled) {
        setVisits((prev) =>
          prev.map((v) => (v.id === visit.id ? { ...v, status: 'cancelled' } : v))
        );
      }
      if (payload.blockCompanion && visit.companionId) {
        setCompanions((prev) => prev.filter((c) => c.id !== visit.companionId));
      }
      return res.report;
    }

    const isCritical = [
      'THEFT_OR_MISSING_VALUABLES',
      'WENT_OUT_OF_CONTACT',
      'PHYSICAL_OR_VERBAL_THREAT',
      'ABANDONED_PATIENT',
      'FINANCIAL_FRAUD_OR_COERCION',
    ].includes(payload.category);

    if (isCritical) {
      setVisits((prev) =>
        prev.map((v) => (v.id === visit.id ? { ...v, status: 'cancelled' } : v))
      );
    }
    if ((payload.blockCompanion || isCritical) && visit.companionId) {
      setCompanions((prev) => prev.filter((c) => c.id !== visit.companionId));
    }

    return {
      incidentId: `inc-${Date.now()}`,
      visitId: visit.id,
      category: payload.category,
      severity: isCritical ? 'CRITICAL' : 'HIGH',
      autoSuspendedCompanion: isCritical,
      visitCancelled: isCritical,
      createdAt: new Date().toISOString(),
      policeEvidenceSummary: {
        referenceId: `MV-INC-${String(Date.now()).slice(-6)}`,
        companionName: visit.companionNameEn,
        companionBadgeCode: visit.companionBadgeCode || 'MV-COMP-042',
        hospitalEn: visit.hospitalEn,
        meetingPoint: visit.meetingPoint,
        visitDate: visit.dateDisplayEn,
        gateVerifiedAt: null,
        nepalEmergencyContacts: {
          police: '100',
          ambulance: '102',
          womenSeniorHelpline: '1145',
        },
      },
    };
  };

  const handleOpenRequestModal = (companion: HospitalCompanion | null = null) => {
    setPreselectedCompanion(companion);
    setIsRequestModalOpen(true);
  };

  const handleConfirmVisit = async (newVisit: CompanionVisit) => {
    if (isLiveBacked) {
      try {
        const res = await companionsApi.createVisit({
          dispatchMode: newVisit.companionId ? 'DIRECT' : 'NEARBY_RADIUS',
          companionId: newVisit.companionId || undefined,
          hospitalEn: newVisit.hospitalEn,
          hospitalNe: newVisit.hospitalNe,
          visitDate: newVisit.dateDisplayEn,
          timeSlotEn: newVisit.timeSlotEn,
          timeSlotNe: newVisit.timeSlotNe,
          meetingPoint: newVisit.meetingPoint,
          supportNeeds: newVisit.supportNeeds,
          shareStatusWithFamily: newVisit.shareStatusWithFamily,
          acknowledgedNonMedicalBoundary: true,
        });
        setVisits((prev) => [res.visit, ...prev]);
        setActiveTab('visits');
        showToast(
          isEn
            ? `Visit scheduled with ${res.visit.companionNameEn}. Gate Code: ${res.visit.gateCode}`
            : `${res.visit.companionNameNe} सँग भेट निश्चित भयो। गेट कोड: ${formatLocalizedNumber(res.visit.gateCode, 'ne')}`
        );
        return;
      } catch (err) {
        showToast((err as Error).message);
        return;
      }
    }

    setVisits((prev) => [newVisit, ...prev]);
    setActiveTab('visits');
    showToast(
      isEn
        ? `Visit scheduled with ${newVisit.companionNameEn}. Gate Code: ${newVisit.gateCode}`
        : `${newVisit.companionNameNe} सँग भेट निश्चित भयो। गेट कोड: ${formatLocalizedNumber(newVisit.gateCode, 'ne')}`
    );
  };

  const handleToggleFamilyShare = async (visitId: string) => {
    const target = visits.find((v) => v.id === visitId);
    const nextShare = target ? !target.shareStatusWithFamily : true;
    setVisits((prev) =>
      prev.map((v) =>
        v.id === visitId ? { ...v, shareStatusWithFamily: nextShare } : v
      )
    );
    if (isLiveBacked) {
      try {
        await companionsApi.updateVisit(visitId, { shareStatusWithFamily: nextShare });
      } catch {
        // revert silently if network error
      }
    }
  };

  const handleCancelVisit = async (visitId: string) => {
    if (isLiveBacked) {
      try {
        await companionsApi.updateVisit(visitId, { action: 'cancel' });
      } catch (err) {
        showToast((err as Error).message);
        return;
      }
    }
    setVisits((prev) =>
      prev.map((v) => (v.id === visitId ? { ...v, status: 'cancelled' } : v))
    );
    showToast(
      isEn ? 'Visit request cancelled.' : 'अस्पताल सहयोगी अनुरोध रद्द गरियो।'
    );
  };

  return (
    <DashboardLayout dashboard={dashboard}>
      <div className="space-y-5 pb-6 animate-in fade-in-50 duration-200">
        {/* ================================================================= */}
        {/* 1. COMPACT EDITORIAL HEADER + INLINE SAFEGUARDS + TAB/CTA ROW */}
        {/* ================================================================= */}
        <header className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-semibold text-[#1E2629] tracking-tight">
                {isEn ? 'Hospital Companions' : 'अस्पताल सहयोगी'}
              </h1>
              <p className="text-xs sm:text-[13px] text-[#526066]">
                {isEn
                  ? 'Verified non-medical support for hospital counters, queues, and safe accompaniment.'
                  : 'अस्पताल दर्ता काउन्टर, लाइन र सुरक्षित साथका लागि प्रमाणित गैर-चिकित्सकीय सहयोगी।'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleOpenRequestModal(null)}
              data-testid="request-companion-cta"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isEn ? 'Request Visit' : 'सहयोगी अनुरोध'}</span>
            </button>
          </div>

          {/* Compact Single-Line Scrollable/Wrapping Safeguard Strip (Reclaims mobile fold space) */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#526066]">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#075D30] shrink-0" />
              <span>
                {isEn ? 'National ID & Background Verified' : 'नागरिकता र सुरक्षा प्रमाणित'}
              </span>
            </span>
            <span className="text-[#CBD4CE] hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-[#075D30] shrink-0" />
              <span>
                {isEn ? 'Zero Access to Medical Records' : 'मेडिकल रिपोर्टमा शून्य पहुँच'}
              </span>
            </span>
            <span className="text-[#CBD4CE] hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#075D30] shrink-0" />
              <span>{isEn ? 'Non-Medical Only' : 'गैर-चिकित्सकीय मात्र'}</span>
            </span>
          </div>

          {/* Recessed 2-Tab Bar + Compact Mobile "+ Request" Pill on Same Row */}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div
              className="inline-flex items-center p-1 rounded-full bg-[#EFEFE9] border border-[#E0E5DF]"
              role="tablist"
              aria-label={isEn ? 'Hospital companions sections' : 'अस्पताल सहयोगी खण्डहरू'}
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'find'}
                onClick={() => setActiveTab('find')}
                className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                  activeTab === 'find'
                    ? 'bg-white text-[#075D30] shadow-2xs'
                    : 'text-[#526066] hover:text-[#1E2629]'
                }`}
              >
                {isEn ? 'Find Companion' : 'सहयोगी खोज्नुहोस्'}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'visits'}
                onClick={() => setActiveTab('visits')}
                className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all inline-flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === 'visits'
                    ? 'bg-white text-[#075D30] shadow-2xs'
                    : 'text-[#526066] hover:text-[#1E2629]'
                }`}
              >
                <span>{isEn ? 'My Visits' : 'मेरा भेटहरू'}</span>
                {activeVisits.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#EAF4EE] text-[#075D30] text-[10.5px] font-bold leading-none tabular-nums">
                    {formatLocalizedNumber(activeVisits.length, language)}
                  </span>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleOpenRequestModal(null)}
              className="sm:hidden inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isEn ? 'Request' : 'अनुरोध'}</span>
            </button>
          </div>
        </header>

        {/* Live Feedback Toast */}
        {toastMessage && (
          <div
            role="status"
            className="px-4 py-2.5 rounded-2xl bg-[#F3F8F5] border border-[#CBE2D4] text-xs font-medium text-[#075D30] flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Honest Live Connection Error Banner */}
        {isLiveSession && connectionError && (
          <div
            role="alert"
            className="bg-white rounded-2xl border border-[#E8D6D6] p-6 text-center space-y-3"
          >
            <div className="w-10 h-10 mx-auto rounded-full bg-[#FDF3F3] text-[#A83232] flex items-center justify-center">
              <WifiOff className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#1E2629]">
                {isEn
                  ? "Couldn't load verified companions"
                  : 'प्रमाणित सहयोगीहरू लोड गर्न सकिएन'}
              </p>
              <p className="text-xs text-[#64737A] max-w-sm mx-auto">
                {isEn
                  ? 'We could not connect to the MediVault server right now. Check your connection and try again.'
                  : 'अहिले मेडिभल्ट सर्भरसँग जडान हुन सकेन। इन्टरनेट जाँच गरेर पुनः प्रयास गर्नुहोस्।'}
              </p>
            </div>
            <button
              type="button"
              onClick={loadLiveCompanions}
              className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEn ? 'Try Again' : 'पुनः प्रयास गर्नुहोस्'}</span>
            </button>
          </div>
        )}

        {isLiveSession && isLoadingLive && !connectionError && (
          <div className="bg-white rounded-2xl border border-[#E5E9E4] p-8 text-center text-xs text-[#64737A]">
            {isEn ? 'Loading verified hospital companions…' : 'प्रमाणित अस्पताल सहयोगीहरू लोड हुँदैछन्…'}
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 1: FIND COMPANION DIRECTORY */}
        {/* ================================================================= */}
        {activeTab === 'find' && !(isLiveSession && (isLoadingLive || connectionError)) && (
          <div className="space-y-4" role="tabpanel">
            {/* Compact Upcoming Visit Quick-Jump Strip if a visit is already booked */}
            {activeVisits.length > 0 && (
              <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E5E9E4] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#EAF4EE] text-[#075D30] flex items-center justify-center shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1E2629] truncate">
                      {isEn
                        ? `Upcoming: ${activeVisits[0].hospitalEn}`
                        : `आगामी भेट: ${activeVisits[0].hospitalNe}`}
                    </p>
                    <p className="text-[11px] text-[#64737A] truncate">
                      {isEn ? activeVisits[0].companionNameEn : activeVisits[0].companionNameNe} ·{' '}
                      {isEn ? activeVisits[0].dateDisplayEn : activeVisits[0].dateDisplayNe} ·{' '}
                      <span className="font-semibold text-[#075D30] tabular-nums">
                        {isEn
                          ? `Gate Code ${activeVisits[0].gateCode}`
                          : `गेट कोड ${formatLocalizedNumber(activeVisits[0].gateCode, 'ne')}`}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('visits')}
                  className="text-xs font-semibold text-[#075D30] hover:text-[#054A26] whitespace-nowrap"
                >
                  {isEn ? 'View visit →' : 'विवरण हेर्नुहोस् →'}
                </button>
              </div>
            )}

            {/* Clean 2-Tier Filter Bar (Full-Width Hospital Chips Row + Compact Secondary Filter Row) */}
            <div className="space-y-2.5">
              <div
                className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                role="group"
                aria-label={isEn ? 'Filter by hospital' : 'अस्पताल अनुसार छान्नुहोस्'}
              >
                {HOSPITAL_AREAS.map((area) => {
                  const isActive = selectedHospitalArea === area.id;
                  return (
                    <button
                      key={area.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedHospitalArea(area.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#075D30] text-white'
                          : 'bg-white border border-[#E5E9E4] text-[#35444A] hover:bg-[#F3F6F3]'
                      }`}
                    >
                      {isEn ? area.labelEn : area.labelNe}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="relative shrink-0">
                    <label htmlFor="companion-lang-filter" className="sr-only">
                      {isEn ? 'Filter by spoken language' : 'भाषा अनुसार छान्नुहोस्'}
                    </label>
                    <select
                      id="companion-lang-filter"
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                      className="appearance-none h-8 pl-3 pr-7 rounded-full bg-white border border-[#E0E5DF] text-[11.5px] font-medium text-[#35444A] focus:outline-hidden focus:border-[#075D30] bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2214%22%20height%3D%2214%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%235C6B72%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:13px_13px] bg-[right_9px_center] bg-no-repeat"
                    >
                      {COMPANION_LANGUAGE_FILTERS.map((lang) => (
                        <option key={lang.id} value={lang.id}>
                          {isEn ? lang.labelEn : lang.labelNe}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    aria-pressed={femaleOnly}
                    onClick={() => setFemaleOnly((prev) => !prev)}
                    className={`px-3 h-8 rounded-full border text-[11.5px] font-medium transition-colors ${
                      femaleOnly
                        ? 'bg-[#EBF4EE] border-[#075D30] text-[#075D30] font-semibold'
                        : 'bg-white border-[#E0E5DF] text-[#526066] hover:border-[#BFD6C6]'
                    }`}
                  >
                    {isEn ? 'Female only' : 'महिला मात्र'}
                  </button>

                  <div className="relative inline-flex items-center">
                    <Radio
                      className="w-3 h-3 text-[#075D30] absolute left-2.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <select
                      aria-label={isEn ? 'Nearby dispatch radius' : 'नजिकको दूरी दायरा'}
                      value={radiusKm}
                      onChange={(e) => setRadiusKm(Number(e.target.value))}
                      className="appearance-none h-8 pl-7 pr-7 rounded-full bg-white border border-[#E0E5DF] text-[11.5px] font-semibold text-[#1E2629] focus:outline-none focus:border-[#075D30] bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2214%22%20height%3D%2214%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%235C6B72%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:13px_13px] bg-[right_9px_center] bg-no-repeat"
                    >
                      <option value={3}>{isEn ? '3 km' : '३ किमी'}</option>
                      <option value={5}>{isEn ? '5 km' : '५ किमी'}</option>
                      <option value={10}>{isEn ? '10 km' : '१० किमी'}</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void handleBroadcastNearby3Km();
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 h-8 rounded-full bg-[#EBF4EE] hover:bg-[#DCECE1] text-[#075D30] text-[11.5px] font-semibold transition-colors"
                >
                  <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {isEn
                      ? `Find Nearest Within ${radiusKm} km`
                      : `${formatLocalizedNumber(radiusKm, 'ne')} किमी भित्र नजिकको खोज्नुहोस्`}
                  </span>
                </button>
              </div>
            </div>

            {/* Single Clean Hairline-Divided Directory Sheet */}
            <section className="bg-white rounded-3xl border border-[#E5E9E4] divide-y divide-[#ECEFE9] overflow-hidden">
              {filteredCompanions.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#1E2629]">
                    {isEn
                      ? 'No companions match these filters'
                      : 'यो छनोट अनुसार कुनै सहयोगी भेटिएनन्'}
                  </p>
                  <p className="text-xs text-[#64737A]">
                    {isEn
                      ? 'Try selecting All Hospitals or All languages to see available assistants.'
                      : 'उपलब्ध सहयोगीहरू हेर्न सबै अस्पताल वा सबै भाषा छान्नुहोस्।'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedHospitalArea('all');
                      setSelectedLanguage('all');
                    }}
                    className="mt-2 px-4 py-2 rounded-full bg-[#FAF9F5] border border-[#DCE2DC] text-xs font-semibold text-[#075D30]"
                  >
                    {isEn ? 'Reset filters' : 'फिल्टर हटाउनुहोस्'}
                  </button>
                </div>
              ) : (
                filteredCompanions.map((companion) => (
                  <article
                    key={companion.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF9F5]/60 transition-colors"
                  >
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <div
                        className="w-11 h-11 rounded-2xl flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5"
                        style={{ backgroundColor: companion.avatarBg, color: companion.avatarText }}
                        aria-hidden="true"
                      >
                        {companion.initials}
                      </div>

                      <div className="min-w-0 space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-sm sm:text-[15px] font-semibold text-[#1E2629]">
                            {isEn ? companion.nameEn : companion.nameNe}
                          </h2>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EAF4EE] text-[#075D30] text-[10.5px] font-semibold">
                            <ShieldCheck className="w-3 h-3" />
                            <span>{isEn ? 'ID Verified' : 'प्रमाणित'}</span>
                          </span>
                          {companion.badgeCode && (
                            <span className="text-[10.5px] font-medium text-[#64737A] tabular-nums">
                              {companion.badgeCode}
                            </span>
                          )}
                          {companion.distanceKm !== null && companion.distanceKm !== undefined && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FAF9F5] border border-[#DCE5DF] text-[10.5px] font-semibold text-[#075D30] tabular-nums">
                              {companion.distanceKm} km · ~{companion.etaMinutes || 6} min
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#526066]">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#7D8C92]" />
                            <span>
                              {(isEn
                                ? companion.familiarHospitalsEn
                                : companion.familiarHospitalsNe
                              ).join(' · ')}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Globe className="w-3.5 h-3.5 text-[#7D8C92]" />
                            <span>
                              {(isEn ? companion.languagesEn : companion.languagesNe).join(', ')}
                            </span>
                          </span>
                        </div>

                        {/* Calm Single-Line Support Summary (Full pills live inside Profile sheet) */}
                        <p className="text-[11.5px] text-[#4B5B62] leading-relaxed">
                          {companion.supportSkills
                            .slice(0, 3)
                            .map((skill) =>
                              isEn ? SUPPORT_NEED_LABELS[skill].en : SUPPORT_NEED_LABELS[skill].ne
                            )
                            .join(' · ')}
                        </p>

                        <p className="text-[11px] text-[#7D8C92] tabular-nums">
                          {isEn
                            ? `${companion.completedVisits} visits completed · Rs. ${companion.fixedFeeNpr || 500}/visit fixed · ${companion.availabilityEn}`
                            : `${formatLocalizedNumber(companion.completedVisits, 'ne')} सफल भेट · रू ${formatLocalizedNumber(companion.fixedFeeNpr || 500, 'ne')}/भेट · ${companion.availabilityNe}`}
                        </p>
                      </div>
                    </div>

                    {/* Row Actions (Symmetric Full-Width 2-Column on Mobile, Compact on Desktop) */}
                    <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 shrink-0 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => setProfileCompanion(companion)}
                        className="px-3.5 py-2.5 sm:py-2 rounded-full border border-[#DCE2DC] bg-white hover:bg-[#FAF9F5] text-xs font-semibold text-[#35444A] transition-colors whitespace-nowrap text-center"
                      >
                        {isEn ? 'Profile' : 'प्रोफाइल'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenRequestModal(companion)}
                        className="px-4 py-2.5 sm:py-2 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors whitespace-nowrap text-center"
                      >
                        {isEn ? 'Request' : 'अनुरोध'}
                      </button>
                    </div>
                  </article>
                ))
              )}
            </section>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: MY VISITS + SECURE HANDSHAKE GATE CODE HERO */}
        {/* ================================================================= */}
        {activeTab === 'visits' && !(isLiveSession && (isLoadingLive || connectionError)) && (
          <div className="space-y-4" role="tabpanel">
            {activeVisits.length === 0 ? (
              <div className="p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF]">
                <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-8 text-center space-y-3">
                  <p className="text-base font-semibold text-[#1E2629]">
                    {isEn ? 'No upcoming companion visits' : 'कुनै आगामी अस्पताल भेट छैन'}
                  </p>
                  <p className="text-xs text-[#64737A] max-w-sm mx-auto leading-relaxed">
                    {isEn
                      ? 'Request a verified non-medical assistant whenever you or an older family member needs help with hospital counters and queues.'
                      : 'अस्पतालको टिकट काउन्टर वा लाइनमा सहयोग चाहिँदा प्रमाणित गैर-चिकित्सकीय सहयोगी अनुरोध गर्नुहोस्।'}
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('find')}
                      className="px-5 py-2.5 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors"
                    >
                      {isEn ? 'Browse Verified Companions' : 'प्रमाणित सहयोगी हेर्नुहोस्'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              activeVisits.map((visit, index) => {
                const currentStageIndex = VISIT_STAGES.findIndex((s) => s.id === visit.stage);
                const CardInner = (
                  <div className="bg-white rounded-[20px] border border-[#E5E9E4] p-5 sm:p-6 space-y-5">
                    {/* Top Row: Hospital + 4-Digit Secure Handshake Code */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#ECEFE9]">
                      <div className="space-y-1.5 min-w-0">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAF4EE] text-[#075D30] text-[11px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{isEn ? 'Confirmed Visit' : 'निश्चित भएको भेट'}</span>
                        </span>
                        <h2 className="text-base sm:text-lg font-semibold text-[#1E2629]">
                          {isEn ? visit.hospitalEn : visit.hospitalNe}
                        </h2>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#526066]">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#7D8C92]" />
                            <span>{isEn ? visit.dateDisplayEn : visit.dateDisplayNe}</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#7D8C92]" />
                            <span>{isEn ? visit.timeSlotEn : visit.timeSlotNe}</span>
                          </span>
                        </div>
                      </div>

                      {/* 4-Digit Secure Handshake Arrival Code */}
                      <div
                        className="px-4 py-3 rounded-2xl bg-[#F3F8F5] border border-[#CBE2D4] text-left sm:text-right shrink-0"
                        data-testid={`visit-gate-code-${visit.id}`}
                      >
                        <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#075D30] inline-flex items-center gap-1">
                          <KeyRound className="w-3 h-3" />
                          <span>{isEn ? 'Gate Handshake Code' : 'गेट पहिचान कोड'}</span>
                        </p>
                        <p className="text-2xl font-bold tracking-[0.2em] text-[#1E2629] tabular-nums mt-0.5">
                          {formatLocalizedNumber(visit.gateCode, language)}
                        </p>
                        <p className="text-[10.5px] text-[#526066] mt-0.5 max-w-[210px] sm:ml-auto">
                          {isEn
                            ? 'Match face & MediVault ID first. Keep cash & valuables with yourself.'
                            : 'पहिले अनुहार र परिचयपत्र मिलाउनुहोस्। नगद र सामान आफैंसँग राख्नुहोस्।'}
                        </p>
                      </div>
                    </div>

                    {/* Companion & Meeting Point Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E9E4] flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#E6F2EB] text-[#075D30] font-semibold flex items-center justify-center shrink-0">
                            {visit.companionInitials}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] text-[#64737A]">
                              {isEn ? 'Assigned Companion' : 'तोकिएको सहयोगी'}
                            </p>
                            <p className="font-semibold text-[#1E2629] truncate">
                              {isEn ? visit.companionNameEn : visit.companionNameNe}
                            </p>
                          </div>
                        </div>
                        {visit.status === 'upcoming' && visit.companionPhone && (
                          <a
                            href={`tel:${visit.companionPhone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-white border border-[#CBE2D4] text-[11.5px] font-semibold text-[#075D30] hover:bg-[#EAF4EE] transition-colors shrink-0 whitespace-nowrap"
                          >
                            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isEn ? 'Call' : 'कल'}</span>
                          </a>
                        )}
                      </div>

                      <div className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E9E4] flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white border border-[#E5E9E4] text-[#075D30] flex items-center justify-center shrink-0">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] text-[#64737A]">
                            {isEn ? 'Meeting Point' : 'भेट्ने स्थान'}
                          </p>
                          <p className="font-semibold text-[#1E2629] leading-snug">
                            {visit.meetingPoint}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Requested Support Summary */}
                    {visit.supportNeeds.length > 0 && (
                      <p className="text-xs text-[#526066] leading-relaxed">
                        <span className="font-semibold text-[#1E2629]">
                          {isEn ? 'Help requested: ' : 'अनुरोध गरिएको सहयोग: '}
                        </span>
                        {visit.supportNeeds
                          .map((need) =>
                            isEn ? SUPPORT_NEED_LABELS[need].en : SUPPORT_NEED_LABELS[need].ne
                          )
                          .join(' · ')}
                      </p>
                    )}

                    {/* 4-Step Visit Progress Timeline */}
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64737A]">
                        {isEn ? 'Live Visit Progress' : 'भेटको अवस्था'}
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {VISIT_STAGES.map((stage, stageIdx) => {
                          const isCompletedOrCurrent = stageIdx <= currentStageIndex;
                          return (
                            <div
                              key={stage.id}
                              className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-2 ${
                                isCompletedOrCurrent
                                  ? 'bg-[#F3F8F5] border-[#CBE2D4] text-[#075D30] font-semibold'
                                  : 'bg-[#FAF9F5] border-[#ECEFE9] text-[#7D8C92]'
                              }`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full shrink-0 ${
                                  isCompletedOrCurrent ? 'bg-[#075D30]' : 'bg-[#CBD4CE]'
                                }`}
                              />
                              <span className="truncate">{isEn ? stage.en : stage.ne}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Family Status Toggle + Clean Balanced Safety & Actions Bar */}
                    <div className="pt-3 border-t border-[#ECEFE9] space-y-3 text-xs">
                      <label className="inline-flex items-center gap-2 text-[#35444A] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={visit.shareStatusWithFamily}
                          onChange={() => handleToggleFamilyShare(visit.id)}
                          className="rounded accent-[#075D30]"
                        />
                        <Users className="w-3.5 h-3.5 text-[#075D30]" />
                        <span>
                          {isEn
                            ? 'Share arrival & safe-return check-in with family'
                            : 'परिवारलाई अस्पताल पुगेको जानकारी पठाउनुहोस्'}
                        </span>
                      </label>

                      <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
                        {visit.patientSafeConfirmedAt ? (
                          <span className="inline-flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl bg-[#EAF4EE] text-[#075D30] text-xs font-semibold whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>{isEn ? 'Safe confirmed' : 'सुरक्षित पुष्टि'}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              void handleConfirmSafeReturn(visit.id);
                            }}
                            className="inline-flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl bg-[#EBF4EE] hover:bg-[#DCECE1] text-[#075D30] text-xs font-semibold transition-colors whitespace-nowrap"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>{isEn ? "Confirm I'm Safe" : 'म सुरक्षित छु'}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setSosModalVisit(visit)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl bg-[#FDF2F2] hover:bg-[#F9E2E2] border border-[#EBCACA] text-[#A83232] text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                          <span>{isEn ? 'Safety & SOS' : 'सुरक्षा र SOS'}</span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-1.5 border-t border-[#F2F4F0] text-[11.5px]">
                        <button
                          type="button"
                          onClick={() => setReportModalVisit(visit)}
                          className="inline-flex items-center gap-1 text-[#526066] hover:text-[#1E2629] font-medium hover:underline"
                        >
                          <Flag className="w-3 h-3" />
                          <span>{isEn ? 'Report issue or theft' : 'उजुरी वा चोरी रिपोर्ट'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCancelVisit(visit.id)}
                          className="font-semibold text-[#A83232] hover:underline whitespace-nowrap"
                        >
                          {isEn ? 'Cancel request' : 'अनुरोध रद्द गर्नुहोस्'}
                        </button>
                      </div>
                    </div>
                  </div>
                );

                // Signature single double-bezel hero frame on the primary active visit
                return index === 0 ? (
                  <div
                    key={visit.id}
                    className="p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF]"
                  >
                    {CardInner}
                  </div>
                ) : (
                  <div key={visit.id}>{CardInner}</div>
                );
              })
            )}
          </div>
        )}

        {/* Quiet Non-Medical Scope Footnote */}
        <footer className="pt-3 border-t border-[#E5E9E4] text-[11px] text-[#64737A] leading-relaxed">
          {isEn
            ? 'Hospital Companions provide strictly non-medical logistics support (counters, queues, mobility, and accompaniment), never handle patient cash or valuables, and have zero access to your Health Vault.'
            : 'अस्पताल सहयोगीहरूले पूर्ण रूपमा गैर-चिकित्सकीय सहयोग मात्र प्रदान गर्छन्, नगद वा सामान छुँदैनन्, र तपाईंको हेल्थ भल्टमा शून्य पहुँच हुन्छ।'}
        </footer>

        {/* Modals */}
        <CompanionProfileModal
          companion={profileCompanion}
          isOpen={!!profileCompanion}
          onClose={() => setProfileCompanion(null)}
          onRequestVisit={(comp) => handleOpenRequestModal(comp)}
          language={language}
        />

        <RequestCompanionModal
          isOpen={isRequestModalOpen}
          preselectedCompanion={preselectedCompanion}
          language={language}
          onClose={() => setIsRequestModalOpen(false)}
          onConfirmVisit={handleConfirmVisit}
        />

        <SafetySosModal
          visit={sosModalVisit}
          language={language}
          onClose={() => setSosModalVisit(null)}
          onTriggerSos={handleTriggerSos}
        />

        <ReportIncidentModal
          visit={reportModalVisit}
          language={language}
          onClose={() => setReportModalVisit(null)}
          onSubmitReport={handleReportIncident}
        />
      </div>
    </DashboardLayout>
  );
};

export default PatientCompanionsPage;
