// frontend/src/pages/companion/CompanionDashboardPage.tsx
// MediVault AI — Hospital Companion Portal (Role.COMPANION)
// Calm 2027 mobile-first editorial workspace with 4-digit Gate Handshake verification & strict Zero-PHI isolation.

import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
  Bell,
  ArrowRight,
  Lock,
  Loader2,
  Save,
  AlertCircle,
} from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { SupportNeedId } from '../../types/companions';
import { HOSPITAL_AREAS, SUPPORT_NEED_LABELS } from '../../data/demoCompanions';
import {
  CompanionLayout,
  CompanionPortalTab,
} from '../../components/companion/CompanionLayout';
import { GateCodeVerifyModal } from '../../components/companion/GateCodeVerifyModal';
import { SafeReturnModal } from '../../components/companion/SafeReturnModal';
import {
  companionPortalApi,
  CompanionPortalProfile,
  CompanionAssignedVisit,
} from '../../services/companionPortal.api';

const LANG_KEY = 'medivault_dashboard_lang';

const AVAILABILITY_PRESETS = [
  {
    en: 'Available today & tomorrow',
    ne: 'आज र भोलि उपलब्ध',
  },
  {
    en: 'Available tomorrow morning',
    ne: 'भोलि बिहान उपलब्ध',
  },
  {
    en: 'Available this week',
    ne: 'यो हप्ता उपलब्ध',
  },
  {
    en: 'Temporarily off-duty',
    ne: 'अस्थायी रूपमा अनुपलब्ध',
  },
] as const;

const LANGUAGE_OPTIONS = [
  { en: 'Nepali', ne: 'नेपाली' },
  { en: 'English', ne: 'अंग्रेजी' },
  { en: 'Newari', ne: 'नेवारी' },
  { en: 'Maithili', ne: 'मैथिली' },
  { en: 'Gurung', ne: 'गुरुङ' },
  { en: 'Tamang', ne: 'तामाङ' },
] as const;

const SAMPLE_COMPANION_PROFILE: CompanionPortalProfile = {
  id: 'comp-sita-01',
  nameEn: 'Sita Gurung',
  nameNe: 'सीता गुरुङ',
  initials: 'SG',
  avatarBg: '#E6F2EB',
  avatarText: '#075D30',
  cityEn: 'Maharajgunj, Kathmandu',
  cityNe: 'महाराजगञ्ज, काठमाडौं',
  hospitalAreas: ['tuth', 'norvic-grande'],
  familiarHospitalsEn: ['TUTH Teaching Hospital', 'Grande International Hospital'],
  familiarHospitalsNe: ['त्रि.वि. शिक्षण अस्पताल', 'ग्राण्डी अन्तर्राष्ट्रिय अस्पताल'],
  languagesEn: ['Nepali', 'English', 'Gurung'],
  languagesNe: ['नेपाली', 'अंग्रेजी', 'गुरुङ'],
  supportSkills: [
    'opd-registration',
    'lab-xray-escort',
    'wheelchair-mobility',
    'elder-wait-support',
  ],
  completedVisits: 42,
  verificationStatus: 'VERIFIED',
  nationalIdVerified: true,
  backgroundCheckedAt: '2026-09-15T00:00:00.000Z',
  availabilityEn: 'Available tomorrow morning',
  availabilityNe: 'भोलि बिहान उपलब्ध',
  bioEn:
    'Experienced supporting elderly parents through TUTH morning OPD queues, pathology sample counters, and radiology blocks with patience and calm care.',
  bioNe:
    'शिक्षण अस्पतालको बिहानको ओपीडी लाइन, रगत जाँच काउन्टर र एक्सरे विभागमा ज्येष्ठ नागरिकहरूलाई धैर्यपूर्वक साथ दिने अनुभवी सहयोगी।',
  credentialsEn: [
    'National Citizenship ID Verified',
    'Police & Background Check Cleared (2026)',
    'Non-Medical Hospital Navigation Orientation',
    'Zero Health Vault Access Enforced',
  ],
  credentialsNe: [
    'राष्ट्रिय नागरिकता प्रमाणपत्र रुजु गरिएको',
    'पृष्ठभूमि तथा सुरक्षा जाँच प्रमाणित (२०२६)',
    'गैर-चिकित्सकीय अस्पताल मार्गदर्शन तालिम प्राप्त',
    'मेडिकल रिपोर्टमा शून्य पहुँच नीति लागू',
  ],
};

const SAMPLE_ASSIGNED_VISITS: CompanionAssignedVisit[] = [
  {
    id: 'visit-demo-01',
    patientName: 'Ram Prasad Karki',
    hospitalEn: 'TUTH Teaching Hospital, Maharajgunj',
    hospitalNe: 'त्रि.वि. शिक्षण अस्पताल, महाराजगञ्ज',
    visitDate: '2026-12-26',
    timeSlotEn: 'Morning (8:00 AM – 11:30 AM)',
    timeSlotNe: 'बिहान (८:०० – ११:३० बजे)',
    meetingPoint: 'Main OPD Registration Gate',
    supportNeeds: ['opd-registration', 'wheelchair-mobility', 'lab-xray-escort'],
    stage: 'scheduled',
    shareStatusWithFamily: true,
    status: 'upcoming',
    verifiedAt: null,
    completedAt: null,
    createdAt: '2026-12-23T08:00:00.000Z',
  },
  {
    id: 'visit-demo-02',
    patientName: 'Maya Devi Adhikari',
    hospitalEn: 'Grande International Hospital',
    hospitalNe: 'ग्राण्डी अन्तर्राष्ट्रिय अस्पताल',
    visitDate: '2026-12-28',
    timeSlotEn: 'Midday (11:30 AM – 3:00 PM)',
    timeSlotNe: 'दिउँसो (११:३० – ३:०० बजे)',
    meetingPoint: 'Ground Floor Reception Desk',
    supportNeeds: ['elder-wait-support', 'pharmacy-line'],
    stage: 'scheduled',
    shareStatusWithFamily: true,
    status: 'upcoming',
    verifiedAt: null,
    completedAt: null,
    createdAt: '2026-12-22T14:00:00.000Z',
  },
  {
    id: 'visit-demo-03',
    patientName: 'Bhim Bahadur Gurung',
    hospitalEn: 'TUTH Teaching Hospital, Maharajgunj',
    hospitalNe: 'त्रि.वि. शिक्षण अस्पताल, महाराजगञ्ज',
    visitDate: '2026-12-18',
    timeSlotEn: 'Morning (8:00 AM – 11:30 AM)',
    timeSlotNe: 'बिहान (८:०० – ११:३० बजे)',
    meetingPoint: 'Emergency Side Drop-off Ramp',
    supportNeeds: ['opd-registration', 'pharmacy-line'],
    stage: 'completed',
    shareStatusWithFamily: true,
    status: 'completed',
    verifiedAt: '2026-12-18T08:08:00.000Z',
    completedAt: '2026-12-18T11:10:00.000Z',
    createdAt: '2026-12-16T09:00:00.000Z',
  },
];

// Preview-mode gate code matching PatientCompanionsPage sample visit (4829)
const DEMO_GATE_CODE = '4829';

const STAGE_STEPS = [
  { id: 'scheduled', en: 'Confirmed', ne: 'निश्चित' },
  { id: 'met-at-gate', en: 'Met at Gate', ne: 'गेटमा भेट' },
  { id: 'at-opd', en: 'At OPD / Lab', ne: 'ओपीडी / ल्याब' },
  { id: 'completed', en: 'Returned Safely', ne: 'सुरक्षित फिर्ती' },
] as const;

interface CompanionDashboardPageProps {
  isDemo?: boolean;
  initialProfileOverride?: CompanionPortalProfile;
}

export const CompanionDashboardPage: React.FC<CompanionDashboardPageProps> = ({
  isDemo = false,
  initialProfileOverride,
}) => {
  const location = useLocation();
  const isPreviewRoute = isDemo || location.pathname.startsWith('/demo');
  const isLiveSession =
    !isPreviewRoute &&
    typeof window !== 'undefined' &&
    window.localStorage.getItem('medivault_live_session') === 'true';

  const [language, setLanguageState] = useState<DashboardLanguage>(() => {
    if (typeof window === 'undefined') return 'en';
    return window.localStorage.getItem(LANG_KEY) === 'ne' ? 'ne' : 'en';
  });

  const setLanguage = (lang: DashboardLanguage) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore storage error
    }
  };

  const isEn = language === 'en';
  const [activeTab, setActiveTab] = useState<CompanionPortalTab>('visits');
  const [profile, setProfile] = useState<CompanionPortalProfile>(
    initialProfileOverride || SAMPLE_COMPANION_PROFILE
  );
  const [visits, setVisits] = useState<CompanionAssignedVisit[]>(
    initialProfileOverride?.verificationStatus === 'PENDING' ? [] : SAMPLE_ASSIGNED_VISITS
  );
  const [isLoadingLive, setIsLoadingLive] = useState(false);

  // Modals & Action Feedback
  const [gateModalVisit, setGateModalVisit] = useState<CompanionAssignedVisit | null>(null);
  const [safeReturnVisit, setSafeReturnVisit] = useState<CompanionAssignedVisit | null>(null);
  const [advancingVisitId, setAdvancingVisitId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Editable Profile State
  const [availabilityEn, setAvailabilityEn] = useState(profile.availabilityEn);
  const [availabilityNe, setAvailabilityNe] = useState(profile.availabilityNe);
  const [selectedAreas, setSelectedAreas] = useState<string[]>(profile.hospitalAreas);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(profile.languagesEn);
  const [bioText, setBioText] = useState(profile.bioEn);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3400);
  }, []);

  // Hydrate live PostgreSQL profile & visits when signed in as Role.COMPANION
  useEffect(() => {
    if (!isLiveSession) return;

    let cancelled = false;
    setIsLoadingLive(true);

    Promise.all([companionPortalApi.getMe(), companionPortalApi.listAssignedVisits()])
      .then(([meRes, visitsRes]) => {
        if (cancelled) return;
        setProfile(meRes.profile);
        setAvailabilityEn(meRes.profile.availabilityEn);
        setAvailabilityNe(meRes.profile.availabilityNe);
        setSelectedAreas(meRes.profile.hospitalAreas);
        setSelectedLanguages(meRes.profile.languagesEn);
        setBioText(meRes.profile.bioEn);
        setVisits(visitsRes.visits);
      })
      .catch(() => {
        // Fallback gently if backend offline
      })
      .finally(() => {
        if (!cancelled) setIsLoadingLive(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isLiveSession]);

  const upcomingVisits = visits.filter((v) => v.status === 'upcoming');
  const historyVisits = visits.filter((v) => v.status !== 'upcoming');
  const primaryVisit = upcomingVisits[0] || null;
  const secondaryUpcoming = upcomingVisits.slice(1);
  const isVerified = profile.verificationStatus === 'VERIFIED';

  const getStageIndex = (stage: CompanionAssignedVisit['stage']) => {
    return STAGE_STEPS.findIndex((s) => s.id === stage);
  };

  const renderSupportNeedLabel = (needId: string) => {
    const entry = SUPPORT_NEED_LABELS[needId as SupportNeedId];
    if (!entry) return needId;
    return isEn ? entry.en : entry.ne;
  };

  const handleVerifyGate = async (visitId: string, submittedCode: string) => {
    if (isLiveSession) {
      const res = await companionPortalApi.verifyGateCode(visitId, submittedCode);
      setVisits((prev) => prev.map((v) => (v.id === visitId ? res.visit : v)));
      showToast(
        isEn
          ? 'Gate Handshake verified. Visit status updated to Met at Gate.'
          : 'गेट कोड रुजु भयो। स्थिति "गेटमा भेट" मा अद्यावधिक गरियो।'
      );
      return;
    }

    if (submittedCode !== DEMO_GATE_CODE) {
      throw new Error(
        isEn
          ? 'Incorrect 4-digit Gate Handshake Code. Ask the patient to confirm (preview code: 4829).'
          : '४-अंकको गेट कोड मिलेन। बिरामीसँग पुष्टि गर्नुहोस् (नमुना कोड: 4829)।'
      );
    }

    setVisits((prev) =>
      prev.map((v) =>
        v.id === visitId
          ? { ...v, stage: 'met-at-gate', verifiedAt: new Date().toISOString() }
          : v
      )
    );
    showToast(
      isEn
        ? 'Gate Handshake verified. Visit status updated to Met at Gate.'
        : 'गेट कोड रुजु भयो। स्थिति "गेटमा भेट" मा अद्यावधिक गरियो।'
    );
  };

  const handleMarkAtOpd = async (visitId: string) => {
    setAdvancingVisitId(visitId);
    try {
      if (isLiveSession) {
        const res = await companionPortalApi.advanceStage(visitId, { nextStage: 'at-opd' });
        setVisits((prev) => prev.map((v) => (v.id === visitId ? res.visit : v)));
      } else {
        setVisits((prev) =>
          prev.map((v) => (v.id === visitId ? { ...v, stage: 'at-opd' } : v))
        );
      }
      showToast(
        isEn
          ? 'Updated status to At OPD / Lab Counter.'
          : 'स्थिति "ओपीडी / ल्याब" मा अद्यावधिक गरियो।'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update stage.');
    } finally {
      setAdvancingVisitId(null);
    }
  };

  const handleConfirmSafeReturn = async (visitId: string) => {
    if (isLiveSession) {
      const res = await companionPortalApi.advanceStage(visitId, {
        nextStage: 'completed',
        confirmedSafeHandoff: true,
        confirmedNonMedicalBoundary: true,
      });
      setVisits((prev) => prev.map((v) => (v.id === visitId ? res.visit : v)));
      setProfile((prev) => ({ ...prev, completedVisits: prev.completedVisits + 1 }));
    } else {
      setVisits((prev) =>
        prev.map((v) =>
          v.id === visitId
            ? {
                ...v,
                stage: 'completed',
                status: 'completed',
                completedAt: new Date().toISOString(),
              }
            : v
        )
      );
      setProfile((prev) => ({ ...prev, completedVisits: prev.completedVisits + 1 }));
    }

    showToast(
      isEn
        ? 'Visit completed safely and archived to Visit History.'
        : 'भ्रमण सुरक्षित रूपमा पूरा भई इतिहासमा सुरक्षित गरियो।'
    );
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);

    if (selectedAreas.length === 0 || selectedLanguages.length === 0) {
      setProfileError(
        isEn
          ? 'Select at least one hospital area and one spoken language.'
          : 'कृपया कम्तीमा एक अस्पताल क्षेत्र र एक भाषा छान्नुहोस्।'
      );
      return;
    }

    const familiarHospitalsEn = HOSPITAL_AREAS.filter((a) => selectedAreas.includes(a.id)).map(
      (a) => a.fullNameEn
    );
    const familiarHospitalsNe = HOSPITAL_AREAS.filter((a) => selectedAreas.includes(a.id)).map(
      (a) => a.fullNameNe
    );
    const languagesNe = selectedLanguages.map(
      (lang) => LANGUAGE_OPTIONS.find((opt) => opt.en === lang)?.ne || lang
    );

    setIsSavingProfile(true);
    try {
      if (isLiveSession) {
        const res = await companionPortalApi.updateProfile({
          availabilityEn,
          availabilityNe,
          hospitalAreas: selectedAreas,
          familiarHospitalsEn,
          familiarHospitalsNe,
          languagesEn: selectedLanguages,
          languagesNe,
          bioEn: bioText.trim(),
        });
        setProfile(res.profile);
      } else {
        setProfile((prev) => ({
          ...prev,
          availabilityEn,
          availabilityNe,
          hospitalAreas: selectedAreas,
          familiarHospitalsEn,
          familiarHospitalsNe,
          languagesEn: selectedLanguages,
          languagesNe,
          bioEn: bioText.trim(),
        }));
      }
      showToast(
        isEn
          ? 'Availability and coverage profile updated.'
          : 'उपलब्धता र सेवा विवरण अद्यावधिक गरियो।'
      );
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Unable to save profile right now.'
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const toggleArea = (areaId: string) => {
    setSelectedAreas((prev) =>
      prev.includes(areaId) ? prev.filter((id) => id !== areaId) : [...prev, areaId]
    );
  };

  const toggleLanguage = (langEn: string) => {
    setSelectedLanguages((prev) =>
      prev.includes(langEn) ? prev.filter((l) => l !== langEn) : [...prev, langEn]
    );
  };

  const displayName = isEn ? profile.nameEn : profile.nameNe;

  return (
    <CompanionLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      language={language}
      onLanguageChange={setLanguage}
      companionName={displayName}
      companionInitials={profile.initials}
      isVerified={isVerified}
      upcomingCount={upcomingVisits.length}
    >
      {/* Top Calm Editorial Greeting & Status Strip */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1">
        <div>
          <p className="text-xs font-semibold text-[#075D30] tracking-wide uppercase">
            {isEn ? 'Hospital Companion Workspace' : 'अस्पताल सहयोगी कार्यक्षेत्र'}
          </p>
          <h1 className="text-[22px] sm:text-[26px] font-bold text-[#1E2629] tracking-[-0.02em] mt-0.5">
            {isEn ? `Namaste, ${displayName.split(' ')[0]}` : `नमस्ते, ${displayName}`}
          </h1>
          <p className="text-[13px] text-[#64737A] mt-0.5">
            {isEn
              ? 'In-person hospital navigation & accompaniment — zero medical advice.'
              : 'अस्पताल मार्गदर्शन र साथ सहयोग — चिकित्सकीय सल्लाह बिना।'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
              isVerified
                ? 'bg-[#EBF4EE] text-[#075D30] border-[#CFE3D6]'
                : 'bg-[#FDF8EC] text-[#9A600C] border-[#EFE0BC]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isVerified
                ? isEn
                  ? 'Verified Companion'
                  : 'प्रमाणित सहयोगी'
                : isEn
                  ? 'Verification Pending'
                  : 'प्रमाणीकरण बाँकी'}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white text-[#526066] border border-[#E5E9E4] tabular-nums">
            <span>
              {isEn
                ? `${profile.completedVisits} visits completed`
                : `${profile.completedVisits} भ्रमण पूरा`}
            </span>
          </span>
        </div>
      </header>

      {/* Loading Indicator */}
      {isLoadingLive && (
        <div className="p-4 rounded-2xl bg-white border border-[#E5E9E4] flex items-center gap-2.5 text-xs text-[#64737A]">
          <Loader2 className="w-4 h-4 animate-spin text-[#075D30]" />
          <span>{isEn ? 'Loading your companion schedule...' : 'तपाईंको तालिका लोड हुँदैछ...'}</span>
        </div>
      )}

      {/* TAB 1: ASSIGNED VISITS */}
      {activeTab === 'visits' && (
        <div className="space-y-5">
          {/* Verification Pending Notice */}
          {!isVerified ? (
            <section
              aria-label="Verification Pending Status"
              className="p-2 rounded-[22px] bg-[#EFEFE9] border border-[#E0E5DF]"
            >
              <div className="bg-white rounded-[16px] border border-[#E5E9E4] p-5 sm:p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FDF8EC] border border-[#EFE0BC] text-[#9A600C] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-[16px] font-bold text-[#1E2629]">
                      {isEn
                        ? 'Your Companion Profile Is Under Review'
                        : 'तपाईंको सहयोगी प्रोफाइल जाँचको क्रममा छ'}
                    </h2>
                    <p className="text-xs sm:text-[13px] text-[#5C6B72] leading-relaxed">
                      {isEn
                        ? 'Our verification team reviews national citizenship ID and background safety checks before enabling live hospital visit assignments.'
                        : 'प्रत्यक्ष अस्पताल भ्रमण सुरु गर्नुअघि हाम्रो टोलीले राष्ट्रिय नागरिकता र सुरक्षा पृष्ठभूमि जाँच गर्दछ।'}
                    </p>
                  </div>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <li className="p-3 rounded-xl bg-[#F4FAF6] border border-[#DCECE1] text-[#075D30] font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Non-Medical Pledge Signed' : 'प्रतिबद्धता हस्ताक्षरित'}</span>
                  </li>
                  <li className="p-3 rounded-xl bg-[#FDFBF5] border border-[#EFE0BC] text-[#8E5B10] font-medium flex items-center gap-2">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Citizenship ID Review' : 'नागरिकता रुजु बाँकी'}</span>
                  </li>
                  <li className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] text-[#64737A] font-medium flex items-center gap-2">
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Zero Health Vault Access' : 'शून्य मेडिकल पहुँच'}</span>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl text-xs font-semibold text-[#075D30] bg-[#EBF4EE] hover:bg-[#DCECE1] transition-colors"
                >
                  <span>
                    {isEn ? 'Review Availability & Coverage Profile' : 'उपलब्धता र प्रोफाइल हेर्नुहोस्'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          ) : primaryVisit ? (
            /* SIGNATURE DOUBLE-BEZEL HERO BRIEFING CARD (Max 1 per screen) */
            <section
              aria-label="Active Hospital Visit Briefing"
              className="p-2 rounded-[22px] bg-[#EFEFE9] border border-[#E0E5DF]"
            >
              <div className="bg-white rounded-[16px] border border-[#E5E9E4] p-5 sm:p-6 space-y-5">
                {/* Top Eyebrow + Family Sync Indicator */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#075D30] bg-[#EBF4EE] px-2.5 py-1 rounded-md">
                    {primaryVisit.stage === 'scheduled'
                      ? isEn
                        ? 'Next Assigned Visit'
                        : 'आगामी तोकिएको भ्रमण'
                      : isEn
                        ? 'Visit In Progress'
                        : 'भ्रमण जारी छ'}
                  </span>

                  {primaryVisit.shareStatusWithFamily && (
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#526066]">
                      <Bell className="w-3.5 h-3.5 text-[#075D30]" aria-hidden="true" />
                      <span>
                        {isEn ? 'Family check-in alerts active' : 'परिवारलाई अपडेट पठाइँदैछ'}
                      </span>
                    </span>
                  )}
                </div>

                {/* Patient & Hospital Logistics Briefing */}
                <div className="space-y-2.5">
                  <h2 className="text-[19px] sm:text-[21px] font-bold text-[#1E2629] tracking-tight">
                    {primaryVisit.patientName}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                    <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#EAECE7] space-y-0.5">
                      <span className="text-[11px] text-[#64737A] flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#075D30]" aria-hidden="true" />
                        {isEn ? 'Hospital & Gate' : 'अस्पताल र गेट'}
                      </span>
                      <p className="font-semibold text-[#1E2629] leading-snug">
                        {isEn ? primaryVisit.hospitalEn : primaryVisit.hospitalNe}
                      </p>
                      <p className="text-[11.5px] text-[#526066]">{primaryVisit.meetingPoint}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#EAECE7] space-y-0.5">
                      <span className="text-[11px] text-[#64737A] flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#075D30]" aria-hidden="true" />
                        {isEn ? 'Date & Time Slot' : 'मिति र समय'}
                      </span>
                      <p className="font-semibold text-[#1E2629] tabular-nums">
                        {primaryVisit.visitDate}
                      </p>
                      <p className="text-[11.5px] text-[#526066]">
                        {isEn ? primaryVisit.timeSlotEn : primaryVisit.timeSlotNe}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#EAECE7] space-y-0.5">
                      <span className="text-[11px] text-[#64737A] flex items-center gap-1">
                        <Lock className="w-3 h-3 text-[#075D30]" aria-hidden="true" />
                        {isEn ? 'Privacy Scope' : 'गोपनीयता सीमा'}
                      </span>
                      <p className="font-semibold text-[#1E2629]">
                        {isEn ? 'Zero Health Vault Access' : 'मेडिकल फाइल शून्य पहुँच'}
                      </p>
                      <p className="text-[11.5px] text-[#526066]">
                        {isEn ? 'Logistics & queue support only' : 'लाइन र मार्गदर्शन सहयोग मात्र'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Non-Medical Support Needs Chips */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-[#64737A] uppercase tracking-wide">
                    {isEn ? 'Requested Support' : 'माग गरिएको सहयोग'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {primaryVisit.supportNeeds.map((need) => (
                      <span
                        key={need}
                        className="px-2.5 py-1 rounded-lg bg-[#F4F7F4] border border-[#E2EAE4] text-xs font-medium text-[#2A3933]"
                      >
                        {renderSupportNeedLabel(need)}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 4-Step Live Progress Rail (Synced With Patient Portal) */}
                <div className="pt-1">
                  <ol
                    aria-label="Visit progress steps"
                    className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                  >
                    {STAGE_STEPS.map((step, idx) => {
                      const activeIdx = getStageIndex(primaryVisit.stage);
                      const isDone = idx <= activeIdx;
                      const isCurrent = idx === activeIdx;
                      return (
                        <li
                          key={step.id}
                          className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-2 ${
                            isCurrent
                              ? 'bg-[#EBF4EE] border-[#BFD9C8] text-[#075D30] font-semibold'
                              : isDone
                                ? 'bg-[#FAF9F5] border-[#DCE5DF] text-[#1E2629] font-medium'
                                : 'bg-white border-[#ECEFE9] text-[#839096]'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                              isDone
                                ? 'bg-[#075D30] text-white'
                                : 'bg-[#EFEFE9] text-[#64737A]'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="truncate">{isEn ? step.en : step.ne}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Single Oversized One-Handed Primary CTA */}
                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#EEF1EC]">
                  <p className="text-xs text-[#5C6B72]">
                    {primaryVisit.stage === 'scheduled'
                      ? isEn
                        ? 'Ask the patient for their 4-digit Gate Code when you meet at the entrance.'
                        : 'गेटमा भेट्दा बिरामीसँग ४-अंकको गेट कोड मागेर चेक-इन गर्नुहोस्।'
                      : primaryVisit.stage === 'met-at-gate'
                        ? isEn
                          ? 'Gate verified. Tap when you reach the OPD registration or lab counter.'
                          : 'गेट भेट पुष्टि भयो। ओपीडी वा ल्याब काउन्टर पुगेपछि अद्यावधिक गर्नुहोस्।'
                        : isEn
                          ? 'Tap below once the patient has safely reached their exit or pickup.'
                          : 'बिरामी सुरक्षित रूपमा निकास वा सवारीमा पुगेपछि तल पुष्टि गर्नुहोस्।'}
                  </p>

                  {primaryVisit.stage === 'scheduled' && (
                    <button
                      type="button"
                      onClick={() => setGateModalVisit(primaryVisit)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 h-12 rounded-xl text-sm font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors shadow-sm shrink-0"
                    >
                      <KeyRound className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {isEn ? 'Enter 4-Digit Gate Code' : '४-अंकको गेट कोड राख्नुहोस्'}
                      </span>
                    </button>
                  )}

                  {primaryVisit.stage === 'met-at-gate' && (
                    <button
                      type="button"
                      disabled={advancingVisitId === primaryVisit.id}
                      onClick={() => {
                        void handleMarkAtOpd(primaryVisit.id);
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 h-12 rounded-xl text-sm font-semibold text-white bg-[#075D30] hover:bg-[#054A26] disabled:opacity-60 transition-colors shadow-sm shrink-0"
                    >
                      {advancingVisitId === primaryVisit.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>
                        {isEn ? 'Mark Arrived at OPD / Lab' : 'ओपीडी / ल्याब पुगेको जनाउनुहोस्'}
                      </span>
                    </button>
                  )}

                  {primaryVisit.stage === 'at-opd' && (
                    <button
                      type="button"
                      onClick={() => setSafeReturnVisit(primaryVisit)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 h-12 rounded-xl text-sm font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors shadow-sm shrink-0"
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {isEn ? 'Confirm Returned Safely' : 'सुरक्षित फिर्ती पुष्टि गर्नुहोस्'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </section>
          ) : (
            /* Clean Empty Upcoming State */
            <section className="bg-white rounded-2xl border border-[#E5E9E4] p-8 text-center space-y-2">
              <div className="w-11 h-11 rounded-2xl bg-[#EBF4EE] text-[#075D30] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h2 className="text-[15.5px] font-bold text-[#1E2629]">
                {isEn ? 'No upcoming visits right now' : 'अहिले कुनै आगामी भ्रमण छैन'}
              </h2>
              <p className="text-xs text-[#64737A] max-w-sm mx-auto leading-relaxed">
                {isEn
                  ? 'Keep your availability and covered hospital areas up to date so patients can book you when needed.'
                  : 'बिरामीहरूले समयमा अनुरोध गर्न सकून् भनेर आफ्नो उपलब्धता अद्यावधिक राख्नुहोस्।'}
              </p>
            </section>
          )}

          {/* Secondary Upcoming Queue (Quiet Hairline Cards) */}
          {isVerified && secondaryUpcoming.length > 0 && (
            <section aria-label="Later Upcoming Visits" className="space-y-3">
              <h2 className="text-[14px] font-semibold text-[#1E2629]">
                {isEn ? 'Upcoming Schedule' : 'पछिल्ला आगामी भ्रमणहरू'}
              </h2>
              <div className="space-y-2.5">
                {secondaryUpcoming.map((visit) => (
                  <article
                    key={visit.id}
                    className="bg-white rounded-2xl border border-[#E5E9E4] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-[14px] font-semibold text-[#1E2629] truncate">
                        {visit.patientName}
                      </p>
                      <p className="text-xs text-[#526066] truncate">
                        {isEn ? visit.hospitalEn : visit.hospitalNe} · {visit.meetingPoint}
                      </p>
                      <p className="text-[11.5px] text-[#64737A] tabular-nums">
                        {visit.visitDate} · {isEn ? visit.timeSlotEn : visit.timeSlotNe}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setGateModalVisit(visit)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 h-10 rounded-xl text-xs font-semibold text-[#075D30] bg-[#EBF4EE] hover:bg-[#DCECE1] transition-colors shrink-0"
                    >
                      <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isEn ? 'Verify Gate Code' : 'गेट कोड रुजु'}</span>
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 2: VISIT HISTORY */}
      {activeTab === 'history' && (
        <section aria-label="Completed Visit History" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[15.5px] font-bold text-[#1E2629]">
              {isEn ? 'Completed & Past Visits' : 'पूरा भएका भ्रमणहरू'}
            </h2>
            <span className="text-xs text-[#64737A] tabular-nums">
              {historyVisits.length} {isEn ? 'records' : 'अभिलेख'}
            </span>
          </div>

          {historyVisits.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E5E9E4] p-8 text-center text-xs text-[#64737A]">
              {isEn
                ? 'Completed hospital accompaniments will appear here once closed.'
                : 'पूरा भएका अस्पताल सहयोग भ्रमणहरू यहाँ देखिनेछन्।'}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#E5E9E4] divide-y divide-[#EEF1EC] overflow-hidden">
              {historyVisits.map((visit) => (
                <div
                  key={visit.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-[14px] font-semibold text-[#1E2629] truncate">
                        {visit.patientName}
                      </p>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                          visit.status === 'completed'
                            ? 'bg-[#EBF4EE] text-[#075D30]'
                            : 'bg-[#F3F4F6] text-[#64737A]'
                        }`}
                      >
                        {visit.status === 'completed'
                          ? isEn
                            ? 'Returned Safely'
                            : 'सुरक्षित फिर्ती'
                          : isEn
                            ? 'Cancelled'
                            : 'रद्द'}
                      </span>
                    </div>
                    <p className="text-xs text-[#526066]">
                      {isEn ? visit.hospitalEn : visit.hospitalNe}
                    </p>
                    <p className="text-[11.5px] text-[#64737A] tabular-nums">
                      {visit.visitDate} · {isEn ? visit.timeSlotEn : visit.timeSlotNe}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 sm:justify-end">
                    {visit.supportNeeds.map((need) => (
                      <span
                        key={need}
                        className="px-2 py-0.5 rounded-md bg-[#FAF9F5] border border-[#E5E9E4] text-[11px] text-[#526066]"
                      >
                        {renderSupportNeedLabel(need)}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: AVAILABILITY & PROFILE */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-8 bg-white rounded-2xl border border-[#E5E9E4] p-5 sm:p-6 space-y-5"
          >
            <div>
              <h2 className="text-[16px] font-bold text-[#1E2629]">
                {isEn ? 'Availability & Hospital Coverage' : 'उपलब्धता र अस्पताल क्षेत्र'}
              </h2>
              <p className="text-xs text-[#64737A] mt-0.5">
                {isEn
                  ? 'Patients see this availability when choosing a verified hospital companion.'
                  : 'बिरामीहरूले सहयोगी छान्दा यो उपलब्धता र अस्पताल क्षेत्र देख्छन्।'}
              </p>
            </div>

            {/* Availability Status Presets */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#2A3438]">
                {isEn ? 'Current availability' : 'हालको उपलब्धता'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {AVAILABILITY_PRESETS.map((preset) => {
                  const selected = availabilityEn === preset.en;
                  return (
                    <button
                      key={preset.en}
                      type="button"
                      onClick={() => {
                        setAvailabilityEn(preset.en);
                        setAvailabilityNe(preset.ne);
                      }}
                      className={`px-3.5 py-2.5 rounded-xl border text-left text-xs font-medium transition-colors ${
                        selected
                          ? 'bg-[#EBF4EE] border-[#075D30] text-[#075D30] font-semibold'
                          : 'bg-[#FAF9F5] border-[#E5E9E4] text-[#3C4B52] hover:border-[#BFD6C6]'
                      }`}
                    >
                      {isEn ? preset.en : preset.ne}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Covered Nepal Hospital Areas */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#2A3438]">
                {isEn ? 'Familiar hospital areas' : 'परिचित अस्पताल क्षेत्रहरू'}
              </label>
              <div className="flex flex-wrap gap-2">
                {HOSPITAL_AREAS.filter((a) => a.id !== 'all').map((area) => {
                  const active = selectedAreas.includes(area.id);
                  return (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => toggleArea(area.id)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#075D30] border-[#075D30] text-white'
                          : 'bg-white border-[#D8E0DA] text-[#3C4B52] hover:bg-[#F4F7F4]'
                      }`}
                    >
                      {isEn ? area.labelEn : area.labelNe}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Spoken Languages */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#2A3438]">
                {isEn ? 'Languages you speak' : 'बोल्ने भाषाहरू'}
              </label>
              <div className="flex flex-wrap gap-2">
                {LANGUAGE_OPTIONS.map((lang) => {
                  const active = selectedLanguages.includes(lang.en);
                  return (
                    <button
                      key={lang.en}
                      type="button"
                      onClick={() => toggleLanguage(lang.en)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#EBF4EE] border-[#075D30] text-[#075D30] font-semibold'
                          : 'bg-white border-[#D8E0DA] text-[#3C4B52] hover:bg-[#F4F7F4]'
                      }`}
                    >
                      {isEn ? lang.en : lang.ne}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Short Non-Medical Bio */}
            <div className="space-y-1.5">
              <label htmlFor="companion-bio" className="block text-xs font-semibold text-[#2A3438]">
                {isEn ? 'Short non-medical bio' : 'छोटो परिचय (गैर-चिकित्सकीय)'}
              </label>
              <textarea
                id="companion-bio"
                rows={3}
                value={bioText}
                onChange={(e) => setBioText(e.target.value)}
                className="w-full p-3 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] leading-relaxed focus:outline-none focus:border-[#075D30] focus:ring-2 focus:ring-[#075D30]/15 bg-[#FCFDFC] focus:bg-white"
              />
            </div>

            {profileError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-[#FDF2F2] border border-[#EBCACA] text-[#A83232] text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{profileError}</span>
              </div>
            )}

            <div className="pt-1 flex justify-end">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] disabled:opacity-60 transition-colors shadow-sm"
              >
                {isSavingProfile ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{isEn ? 'Save Profile Changes' : 'परिवर्तन सुरक्षित गर्नुहोस्'}</span>
              </button>
            </div>
          </form>

          {/* Read-Only Verification & Safeguards Card */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#E5E9E4] p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#EBF4EE] text-[#075D30] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-[14px] font-bold text-[#1E2629]">
                  {isEn ? 'Verification & Scope' : 'प्रमाणीकरण र सीमा'}
                </h3>
                <p className="text-[11.5px] text-[#64737A]">
                  {isEn ? profile.cityEn : profile.cityNe}
                </p>
              </div>
            </div>

            <ul className="space-y-2 text-xs text-[#354349]">
              {(isEn ? profile.credentialsEn : profile.credentialsNe).map((cred) => (
                <li key={cred} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#075D30] shrink-0 mt-0.5" />
                  <span className="leading-snug">{cred}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}

      {/* Modals */}
      <GateCodeVerifyModal
        visit={gateModalVisit}
        language={language}
        onClose={() => setGateModalVisit(null)}
        onVerify={handleVerifyGate}
      />

      <SafeReturnModal
        visit={safeReturnVisit}
        language={language}
        onClose={() => setSafeReturnVisit(null)}
        onConfirmComplete={handleConfirmSafeReturn}
      />

      {/* Quiet Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm bg-[#16201B] text-[#FAF9F5] text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg border border-[#2C3A33] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#4EC47F] shrink-0" aria-hidden="true" />
          <span className="leading-snug">{toastMessage}</span>
        </div>
      )}
    </CompanionLayout>
  );
};

export default CompanionDashboardPage;
