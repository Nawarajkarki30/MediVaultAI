// frontend/src/pages/companion/CompanionDashboardPage.tsx
// MediVault AI — Hospital Companion Portal (Role.COMPANION)
// 2027 Mobile-First Editorial Workspace with 3 km Hyperlocal Nearby Request Dispatch,
// 1-Tap Online Duty Bar, Flattened Above-the-Fold Briefing, Gate Handshake PIN & Zero-PHI Isolation.

import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import {
  MapPin,
  Clock,
  CheckCircle2,
  ShieldCheck,
  KeyRound,
  Bell,
  ArrowRight,
  Lock,
  Loader2,
  Save,
  AlertCircle,
  Navigation,
  Radio,
  ShieldAlert,
  LocateFixed,
  PhoneCall,
} from 'lucide-react';
import { DashboardLanguage } from '../../types/dashboard';
import { SupportNeedId } from '../../types/companions';
import { SUPPORT_NEED_LABELS } from '../../data/demoCompanions';
import {
  NEPAL_CITIES,
  buildGoogleMapsDirectionsUrl,
  haversineKm,
  estimateEtaMinutes,
} from '../../data/nepalLocations';
import { formatVisitDate, localizeMeetingPoint } from '../../lib/nepaliDate';
import {
  CompanionLayout,
  CompanionPortalTab,
} from '../../components/companion/CompanionLayout';
import { GateCodeVerifyModal } from '../../components/companion/GateCodeVerifyModal';
import { SafeReturnModal } from '../../components/companion/SafeReturnModal';
import { CompanionEmergencyModal } from '../../components/companion/CompanionEmergencyModal';
import {
  companionPortalApi,
  CompanionPortalProfile,
  CompanionAssignedVisit,
  CompanionEmergencyReason,
  CompanionEmergencyAlertResult,
} from '../../services/companionPortal.api';

const LANG_KEY = 'medivault_dashboard_lang';
const RADIUS_OPTIONS = [3, 5, 10] as const;

const LANGUAGE_OPTIONS = [
  { en: 'Nepali', ne: 'नेपाली' },
  { en: 'English', ne: 'अंग्रेजी' },
  { en: 'Maithili', ne: 'मैथिली' },
  { en: 'Newari', ne: 'नेवारी' },
  { en: 'Gurung', ne: 'गुरुङ' },
  { en: 'Tamang', ne: 'तामाङ' },
] as const;

const SAMPLE_COMPANION_PROFILE: CompanionPortalProfile = {
  id: 'comp-sita-01',
  badgeCode: 'MV-COMP-042',
  nameEn: 'Sita Gurung',
  nameNe: 'सीता गुरुङ',
  gender: 'female',
  initials: 'SG',
  avatarBg: '#E6F2EB',
  avatarText: '#075D30',
  cityEn: 'Biratnagar',
  cityNe: 'विराटनगर',
  baseLat: 26.4565,
  baseLng: 87.2745,
  serviceRadiusKm: 3.0,
  isOnline: true,
  fixedFeeNpr: 450,
  verificationTagEn: 'MediVault Citizenship & OPCR Police Cleared',
  verificationTagNe: 'मेडिभल्ट नागरिकता र प्रहरी रिपोर्ट प्रमाणित',
  hospitalAreas: ['biratnagar', 'tuth'],
  familiarHospitalsEn: ['Koshi Hospital, Biratnagar', 'Nobel Medical College'],
  familiarHospitalsNe: ['कोशी अस्पताल, विराटनगर', 'नोबेल मेडिकल कलेज'],
  languagesEn: ['Nepali', 'Maithili', 'English'],
  languagesNe: ['नेपाली', 'मैथिली', 'अंग्रेजी'],
  supportSkills: ['opd-registration', 'lab-xray-escort', 'wheelchair-mobility', 'elder-wait-support'],
  completedVisits: 42,
  verificationStatus: 'VERIFIED',
  nationalIdVerified: true,
  backgroundCheckedAt: '2026-09-15T00:00:00.000Z',
  suspensionReason: null,
  availabilityEn: 'Online now · Biratnagar (3 km)',
  availabilityNe: 'अहिले अनलाइन · विराटनगर (३ किमी)',
  bioEn:
    'MediVault-verified local companion helping elderly visitors navigate morning OPD counters, wheelchair ramps, and pathology desks calmly.',
  bioNe:
    'ज्येष्ठ नागरिकहरूलाई बिहानको ओपीडी काउन्टर, ह्विलचेयर र ल्याब कक्षमा धैर्यपूर्वक साथ दिने मेडिभल्ट प्रमाणित सहयोगी।',
  credentialsEn: [
    'Nepal Citizenship ID Verified by MediVault',
    'Nepal Police OPCR Clearance Verified (2026)',
    'Zero Health Vault Access & Zero Cash Handling Policy',
  ],
  credentialsNe: [
    'मेडिभल्टद्वारा राष्ट्रिय नागरिकता प्रमाणित',
    'नेपाल प्रहरी OPCR चारित्रिक प्रमाणपत्र रुजु (२०२६)',
    'मेडिकल रिपोर्ट र नगदमा शून्य पहुँच नीति लागू',
  ],
};

const SAMPLE_NEARBY_OPEN_REQUESTS: CompanionAssignedVisit[] = [
  {
    id: 'open-brt-01',
    patientName: 'Hari K.',
    cityEn: 'Biratnagar',
    cityNe: 'विराटनगर',
    pickupLat: 26.459,
    pickupLng: 87.2852,
    searchRadiusKm: 3.0,
    distanceKm: 1.1,
    etaMinutes: 6,
    hospitalEn: 'Koshi Hospital, Biratnagar',
    hospitalNe: 'कोशी अस्पताल, विराटनगर',
    visitDate: '2026-12-26',
    timeSlotEn: 'Morning (8:30 AM – 11:30 AM)',
    timeSlotNe: 'बिहान (८:३० – ११:३० बजे)',
    meetingPoint: 'Koshi Main OPD Gate',
    supportNeeds: ['opd-registration', 'elder-wait-support'],
    stage: 'scheduled',
    shareStatusWithFamily: true,
    status: 'open',
    verifiedAt: null,
    completedAt: null,
    createdAt: '2026-12-23T12:00:00.000Z',
  },
  {
    id: 'open-ktm-02',
    patientName: 'Gita M.',
    cityEn: 'Kathmandu',
    cityNe: 'काठमाडौं',
    pickupLat: 27.7379,
    pickupLng: 85.3319,
    searchRadiusKm: 3.0,
    distanceKm: 1.4,
    etaMinutes: 8,
    hospitalEn: 'TUTH Teaching Hospital, Maharajgunj',
    hospitalNe: 'त्रि.वि. शिक्षण अस्पताल, महाराजगञ्ज',
    visitDate: '2026-12-26',
    timeSlotEn: 'Morning (9:00 AM – 12:00 PM)',
    timeSlotNe: 'बिहान (९:०० – १२:०० बजे)',
    meetingPoint: 'OPD Ticket Counter Gate',
    supportNeeds: ['wheelchair-mobility', 'lab-xray-escort'],
    stage: 'scheduled',
    shareStatusWithFamily: true,
    status: 'open',
    verifiedAt: null,
    completedAt: null,
    createdAt: '2026-12-23T11:30:00.000Z',
  },
];

const SAMPLE_ASSIGNED_VISITS: CompanionAssignedVisit[] = [
  {
    id: 'visit-demo-01',
    patientName: 'Ram Prasad Karki',
    patientContactPhone: '+977 9842-119044',
    patientEmergencyContactName: 'Nawaraj Karki (Son)',
    cityEn: 'Biratnagar',
    cityNe: 'विराटनगर',
    pickupLat: 26.459,
    pickupLng: 87.2852,
    searchRadiusKm: 3.0,
    distanceKm: 1.1,
    etaMinutes: 6,
    hospitalEn: 'Koshi Hospital, Biratnagar',
    hospitalNe: 'कोशी अस्पताल, विराटनगर',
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
    id: 'visit-demo-03',
    patientName: 'Bhim Bahadur Gurung',
    cityEn: 'Biratnagar',
    cityNe: 'विराटनगर',
    pickupLat: 26.49,
    pickupLng: 87.2703,
    hospitalEn: 'Nobel Medical College, Kanchanbari',
    hospitalNe: 'नोबेल मेडिकल कलेज, कञ्चनबारी',
    visitDate: '2026-12-18',
    timeSlotEn: 'Morning (8:00 AM – 11:30 AM)',
    timeSlotNe: 'बिहान (८:०० – ११:३० बजे)',
    meetingPoint: 'Nobel Main Reception Gate',
    supportNeeds: ['opd-registration', 'pharmacy-line'],
    stage: 'completed',
    shareStatusWithFamily: true,
    status: 'completed',
    verifiedAt: '2026-12-18T08:08:00.000Z',
    completedAt: '2026-12-18T11:10:00.000Z',
    createdAt: '2026-12-16T09:00:00.000Z',
  },
];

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
      // ignore storage failure
    }
  };

  const isEn = language === 'en';
  const [activeTab, setActiveTab] = useState<CompanionPortalTab>('visits');
  const [profile, setProfile] = useState<CompanionPortalProfile>(
    initialProfileOverride || SAMPLE_COMPANION_PROFILE
  );
  const [visits, setVisits] = useState<CompanionAssignedVisit[]>(
    initialProfileOverride && initialProfileOverride.verificationStatus !== 'VERIFIED'
      ? []
      : SAMPLE_ASSIGNED_VISITS
  );
  const [nearbyRequests, setNearbyRequests] = useState<CompanionAssignedVisit[]>(
    initialProfileOverride && initialProfileOverride.verificationStatus !== 'VERIFIED'
      ? []
      : SAMPLE_NEARBY_OPEN_REQUESTS
  );
  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const [isLoadingLive, setIsLoadingLive] = useState(false);

  // Modals & Action Feedback
  const [gateModalVisit, setGateModalVisit] = useState<CompanionAssignedVisit | null>(null);
  const [safeReturnVisit, setSafeReturnVisit] = useState<CompanionAssignedVisit | null>(null);
  const [emergencyModalVisit, setEmergencyModalVisit] = useState<CompanionAssignedVisit | null>(
    null
  );
  const [advancingVisitId, setAdvancingVisitId] = useState<string | null>(null);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Editable Profile State
  const [selectedCityId, setSelectedCityId] = useState<string>(() => {
    const match = NEPAL_CITIES.find((c) =>
      profile.cityEn.toLowerCase().includes(c.nameEn.toLowerCase().split(' ')[0])
    );
    return match?.id || 'biratnagar';
  });
  const [radiusKm, setRadiusKm] = useState<number>(profile.serviceRadiusKm || 3);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(profile.languagesEn);
  const [bioText, setBioText] = useState(profile.bioEn);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3400);
  }, []);

  // Hydrate live PostgreSQL profile, assigned visits & 3 km nearby OPEN requests
  useEffect(() => {
    if (!isLiveSession) return;

    let cancelled = false;
    setIsLoadingLive(true);

    Promise.all([
      companionPortalApi.getMe(),
      companionPortalApi.listAssignedVisits(),
      companionPortalApi.listNearbyRequests().catch(() => ({ requests: [] })),
    ])
      .then(([meRes, visitsRes, nearbyRes]) => {
        if (cancelled) return;
        setProfile(meRes.profile);
        setRadiusKm(meRes.profile.serviceRadiusKm || 3);
        setSelectedLanguages(meRes.profile.languagesEn);
        setBioText(meRes.profile.bioEn);
        setVisits(visitsRes.visits);
        setNearbyRequests(nearbyRes.requests);
      })
      .catch(() => {
        // Fallback gently if offline
      })
      .finally(() => {
        if (!cancelled) setIsLoadingLive(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isLiveSession]);

  const isVerified = profile.verificationStatus === 'VERIFIED';
  const isSuspended = profile.verificationStatus === 'SUSPENDED';

  const upcomingVisits = visits.filter((v) => v.status === 'upcoming');
  const historyVisits = visits.filter((v) => v.status === 'completed' || v.status === 'cancelled');
  const primaryVisit = upcomingVisits[0] || null;
  const secondaryUpcoming = upcomingVisits.slice(1);

  // Filter nearby OPEN requests in preview mode using true Haversine against companion's active location & radius
  const visibleNearbyRequests = !isVerified || !profile.isOnline
    ? []
    : nearbyRequests
        .filter((req) => !skippedIds.includes(req.id))
        .map((req) => {
          if (
            typeof profile.baseLat === 'number' &&
            typeof profile.baseLng === 'number' &&
            typeof req.pickupLat === 'number' &&
            typeof req.pickupLng === 'number'
          ) {
            const km = haversineKm(profile.baseLat, profile.baseLng, req.pickupLat, req.pickupLng);
            return { ...req, distanceKm: km, etaMinutes: estimateEtaMinutes(km) };
          }
          return req;
        })
        .filter((req) => {
          if (req.distanceKm === null || req.distanceKm === undefined) return true;
          return req.distanceKm <= (profile.serviceRadiusKm || 3);
        })
        .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));

  const getStageIndex = (stage: CompanionAssignedVisit['stage']) =>
    STAGE_STEPS.findIndex((s) => s.id === stage);

  const renderSupportNeedLabel = (needId: string) => {
    const entry = SUPPORT_NEED_LABELS[needId as SupportNeedId];
    return entry ? (isEn ? entry.en : entry.ne) : needId;
  };

  const handleToggleOnline = async () => {
    if (isSuspended) return;
    const nextOnline = !profile.isOnline;
    setProfile((prev) => ({ ...prev, isOnline: nextOnline }));

    if (isLiveSession) {
      try {
        const res = await companionPortalApi.updateProfile({ isOnline: nextOnline });
        setProfile(res.profile);
        if (nextOnline) {
          const nearby = await companionPortalApi.listNearbyRequests();
          setNearbyRequests(nearby.requests);
        }
      } catch {
        setProfile((prev) => ({ ...prev, isOnline: !nextOnline }));
      }
    }

    showToast(
      nextOnline
        ? isEn
          ? `Online — receiving nearby requests within ${profile.serviceRadiusKm} km.`
          : `अनलाइन — ${profile.serviceRadiusKm} किमी भित्रका अनुरोध देखिनेछन्।`
        : isEn
          ? 'Offline — paused new nearby requests.'
          : 'अफलाइन — नयाँ अनुरोध रोकियो।'
    );
  };

  const handleQuickCitySwitch = async (cityId: string) => {
    const hub = NEPAL_CITIES.find((c) => c.id === cityId);
    if (!hub) return;
    setSelectedCityId(cityId);
    setProfile((prev) => ({
      ...prev,
      cityEn: hub.nameEn,
      cityNe: hub.nameNe,
      baseLat: hub.lat,
      baseLng: hub.lng,
    }));

    if (isLiveSession) {
      try {
        const res = await companionPortalApi.updateProfile({
          cityEn: hub.nameEn,
          cityNe: hub.nameNe,
          baseLat: hub.lat,
          baseLng: hub.lng,
        });
        setProfile(res.profile);
        const nearby = await companionPortalApi.listNearbyRequests({
          lat: hub.lat,
          lng: hub.lng,
          radiusKm: profile.serviceRadiusKm,
        });
        setNearbyRequests(nearby.requests);
      } catch {
        // silent fallback
      }
    }
  };

  const handleUseBrowserGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      showToast(
        isEn
          ? 'GPS is unavailable in this browser. Pick your city hub instead.'
          : 'यो ब्राउजरमा GPS उपलब्ध छैन। कृपया शहर छान्नुहोस्।'
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setProfile((prev) => ({ ...prev, baseLat: lat, baseLng: lng }));
        if (isLiveSession) {
          await companionPortalApi.updateProfile({ baseLat: lat, baseLng: lng }).catch(() => {});
          const nearby = await companionPortalApi
            .listNearbyRequests({ lat, lng, radiusKm: profile.serviceRadiusKm })
            .catch(() => ({ requests: [] }));
          setNearbyRequests(nearby.requests);
        }
        showToast(
          isEn
            ? `GPS location updated (${lat.toFixed(3)}, ${lng.toFixed(3)}).`
            : 'तपाईंको हालको GPS स्थान अद्यावधिक भयो।'
        );
      },
      () => {
        showToast(
          isEn
            ? 'Could not access GPS permission. Select your Nepal city hub instead.'
            : 'GPS अनुमति पाइएन। कृपया शहर छान्नुहोस्।'
        );
      }
    );
  };

  const handleAcceptNearby = async (req: CompanionAssignedVisit) => {
    setAcceptingId(req.id);
    try {
      if (isLiveSession) {
        const res = await companionPortalApi.acceptNearbyRequest(req.id);
        setNearbyRequests((prev) => prev.filter((item) => item.id !== req.id));
        setVisits((prev) => [res.visit, ...prev]);
      } else {
        const accepted: CompanionAssignedVisit = {
          ...req,
          status: 'upcoming',
          stage: 'scheduled',
        };
        setNearbyRequests((prev) => prev.filter((item) => item.id !== req.id));
        setVisits((prev) => [accepted, ...prev]);
      }
      showToast(
        isEn
          ? `Accepted request at ${req.hospitalEn}. Head to the gate to verify the 4-digit PIN.`
          : `${req.hospitalNe} को अनुरोध स्वीकार भयो। गेटमा पुगी ४-अंकको कोड रुजु गर्नुहोस्।`
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : isEn
            ? 'This request was already accepted by another nearby companion.'
            : 'यो अनुरोध अर्को सहयोगीले स्वीकार गरिसक्नुभएको छ।'
      );
    } finally {
      setAcceptingId(null);
    }
  };

  const handleVerifyGate = async (visitId: string, submittedCode: string) => {
    if (isLiveSession) {
      const res = await companionPortalApi.verifyGateCode(visitId, submittedCode);
      setVisits((prev) => prev.map((v) => (v.id === visitId ? res.visit : v)));
      showToast(
        isEn
          ? 'Gate Handshake verified. Status updated to Met at Gate.'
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
        ? 'Gate Handshake verified. Status updated to Met at Gate.'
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
        setVisits((prev) => prev.map((v) => (v.id === visitId ? { ...v, stage: 'at-opd' } : v)));
      }
      showToast(
        isEn ? 'Updated status to At OPD / Lab Counter.' : 'स्थिति "ओपीडी / ल्याब" मा अद्यावधिक गरियो।'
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
            ? { ...v, stage: 'completed', status: 'completed', completedAt: new Date().toISOString() }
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

    if (selectedLanguages.length === 0) {
      setProfileError(
        isEn ? 'Select at least one spoken language.' : 'कृपया कम्तीमा एक भाषा छान्नुहोस्।'
      );
      return;
    }

    const cityHub = NEPAL_CITIES.find((c) => c.id === selectedCityId) || NEPAL_CITIES[0];
    const languagesNe = selectedLanguages.map(
      (lang) => LANGUAGE_OPTIONS.find((opt) => opt.en === lang)?.ne || lang
    );

    setIsSavingProfile(true);
    try {
      const payload = {
        cityEn: cityHub.nameEn,
        cityNe: cityHub.nameNe,
        baseLat: cityHub.lat,
        baseLng: cityHub.lng,
        serviceRadiusKm: radiusKm,
        availabilityEn: `${profile.isOnline ? 'Online' : 'Offline'} · ${cityHub.nameEn} (${radiusKm} km)`,
        availabilityNe: `${profile.isOnline ? 'अनलाइन' : 'अफलाइन'} · ${cityHub.nameNe} (${radiusKm} किमी)`,
        languagesEn: selectedLanguages,
        languagesNe,
        bioEn: bioText.trim(),
      };

      if (isLiveSession) {
        const res = await companionPortalApi.updateProfile(payload);
        setProfile(res.profile);
      } else {
        setProfile((prev) => ({ ...prev, ...payload }));
      }
      showToast(
        isEn
          ? 'Coverage area, radius, and profile saved.'
          : 'सेवा क्षेत्र, दायरा र प्रोफाइल सुरक्षित गरियो।'
      );
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const toggleLanguage = (langEn: string) => {
    setSelectedLanguages((prev) =>
      prev.includes(langEn) ? prev.filter((l) => l !== langEn) : [...prev, langEn]
    );
  };

  const handleTriggerCompanionEmergency = async (
    visit: CompanionAssignedVisit,
    reason: CompanionEmergencyReason,
    note: string
  ): Promise<CompanionEmergencyAlertResult> => {
    if (isLiveSession) {
      const res = await companionPortalApi.triggerEmergencySos(visit.id, { reason, note });
      showToast(
        isEn
          ? `Emergency alert logged (${res.alert.referenceCode}).`
          : `आपतकालीन सूचना दर्ता भयो (${res.alert.referenceCode})।`
      );
      return res.alert;
    }

    const demoAlert: CompanionEmergencyAlertResult = {
      referenceCode: `MV-CSOS-${Date.now().toString(16).slice(-6).toUpperCase()}`,
      visitId: visit.id,
      reason,
      loggedAt: new Date().toISOString(),
      patientName: visit.patientName,
      hospitalEn: visit.hospitalEn,
      emergencyContactName: visit.patientEmergencyContactName || null,
      emergencyContactPhone: visit.patientContactPhone || null,
      nepalEmergencyNumbers: { ambulance: '102', police: '100', womensHelpline: '1145' },
      note: note || null,
    };
    showToast(
      isEn
        ? `Emergency alert logged (${demoAlert.referenceCode}).`
        : `आपतकालीन सूचना दर्ता भयो (${demoAlert.referenceCode})।`
    );
    return demoAlert;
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
      upcomingCount={upcomingVisits.length + visibleNearbyRequests.length}
    >
      {/* Loading Indicator */}
      {isLoadingLive && (
        <div className="p-3.5 rounded-2xl bg-white border border-[#E5E9E4] flex items-center gap-2.5 text-xs text-[#64737A]">
          <Loader2 className="w-4 h-4 animate-spin text-[#075D30]" />
          <span>{isEn ? 'Loading your schedule...' : 'तपाईंको तालिका लोड हुँदैछ...'}</span>
        </div>
      )}

      {/* TAB 1: VISITS & NEARBY 3 KM DISPATCH */}
      {activeTab === 'visits' && (
        <div className="space-y-5">
          {/* Compact Top Greeting + 1-Tap Online Duty & 3 km Location Bar */}
          <header className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-[20px] sm:text-[24px] font-bold text-[#1E2629] tracking-[-0.02em] leading-tight">
                  {isEn ? `Namaste, ${displayName.split(' ')[0]}` : `नमस्ते, ${displayName}`}
                </h1>
                <p className="text-xs text-[#64737A] mt-0.5 tabular-nums">
                  {profile.badgeCode} ·{' '}
                  {isEn
                    ? `${profile.completedVisits} visits completed`
                    : `${profile.completedVisits} भ्रमण पूरा`}
                </p>
              </div>

              {isVerified && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={profile.isOnline}
                  onClick={() => {
                    void handleToggleOnline();
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 h-10 rounded-full text-xs font-semibold border transition-colors ${
                    profile.isOnline
                      ? 'bg-[#075D30] text-white border-[#075D30] shadow-xs'
                      : 'bg-white text-[#526066] border-[#D8E0DA] hover:bg-[#F3F5F1]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full ${
                      profile.isOnline ? 'bg-[#6CE59A]' : 'bg-[#9AA6AC]'
                    }`}
                  />
                  <span>
                    {profile.isOnline
                      ? isEn
                        ? 'Online for Visits'
                        : 'भ्रमणका लागि अनलाइन'
                      : isEn
                        ? 'Offline'
                        : 'अफलाइन'}
                  </span>
                </button>
              )}
            </div>

            {/* Hyperlocal Location & 3 km Radius Strip */}
            {isVerified && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-xl bg-white border border-[#E2E7E1] text-[#1E2629]">
                  <MapPin className="w-3.5 h-3.5 text-[#075D30] shrink-0" aria-hidden="true" />
                  <select
                    aria-label={isEn ? 'Active service city' : 'सक्रिय शहर'}
                    value={selectedCityId}
                    onChange={(e) => {
                      void handleQuickCitySwitch(e.target.value);
                    }}
                    className="bg-transparent font-semibold text-xs text-[#1E2629] focus:outline-none pr-1"
                  >
                    {NEPAL_CITIES.map((city) => (
                      <option key={city.id} value={city.id}>
                        {isEn ? city.nameEn : city.nameNe}
                      </option>
                    ))}
                  </select>
                </div>

                <span className="inline-flex items-center gap-1 px-2.5 h-8 rounded-xl bg-[#EBF4EE] text-[#075D30] font-semibold tabular-nums">
                  <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {isEn ? `Within ${profile.serviceRadiusKm} km` : `${profile.serviceRadiusKm} किमी भित्र`}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={handleUseBrowserGps}
                  className="inline-flex items-center gap-1 px-2.5 h-8 rounded-xl bg-white border border-[#E2E7E1] text-[#526066] hover:text-[#075D30] hover:border-[#BFD6C6] font-medium transition-colors"
                >
                  <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isEn ? 'Use GPS' : 'GPS प्रयोग'}</span>
                </button>
              </div>
            )}
          </header>

          {/* SUSPENDED ACCOUNT LOCKOUT */}
          {isSuspended ? (
            <section
              aria-label="Account Suspended Notice"
              className="p-5 sm:p-6 rounded-2xl bg-[#FDF2F2] border border-[#EBCACA] space-y-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-[#EBCACA] text-[#A83232] flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-[16px] font-bold text-[#7F1D1D]">
                    {isEn
                      ? 'Account Suspended — Under Safety Review'
                      : 'खाता निलम्बित — सुरक्षा समीक्षाको क्रममा'}
                  </h2>
                  <p className="text-xs text-[#882B2B] leading-relaxed">
                    {profile.suspensionReason ||
                      (isEn
                        ? 'A critical safety or misconduct report has temporarily frozen your companion access while MediVault Trust & Safety reviews the incident.'
                        : 'सुरक्षा वा अनुशासनसम्बन्धी गम्भीर उजुरीका कारण समीक्षा पूरा नभएसम्म तपाईंको सहयोगी पहुँच रोकिएको छ।')}
                  </p>
                </div>
              </div>
            </section>
          ) : !isVerified ? (
            /* PENDING VERIFICATION STATUS */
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
                        ? 'MediVault reviews your Nepal Citizenship ID and Nepal Police OPCR clearance before unlocking nearby 3 km hospital requests.'
                        : 'नजिकका ३ किमी भित्रका अस्पताल अनुरोध खोल्नुअघि मेडिभल्टले तपाईंको नागरिकता र नेपाल प्रहरी OPCR रिपोर्ट रुजु गर्दछ।'}
                    </p>
                  </div>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <li className="p-3 rounded-xl bg-[#F4FAF6] border border-[#DCECE1] text-[#075D30] font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Non-Medical Pledge Signed' : 'प्रतिबद्धता हस्ताक्षरित'}</span>
                  </li>
                  <li className="p-3 rounded-xl bg-[#FDFBF5] border border-[#EFE0BC] text-[#8E5B10] font-medium flex items-center gap-2">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Citizenship & OPCR Review' : 'नागरिकता र OPCR जाँच'}</span>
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
                    {isEn ? 'Review Coverage & Profile' : 'सेवा क्षेत्र र प्रोफाइल हेर्नुहोस्'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          ) : (
            <>
              {/* ACTIVE VISIT HERO CARD — FLATTENED FOR IMMEDIATE MOBILE ABOVE-THE-FOLD CTA */}
              {primaryVisit ? (
                <section
                  aria-label="Active Hospital Visit Briefing"
                  className="p-1.5 sm:p-2 rounded-[22px] bg-[#EFEFE9] border border-[#E0E5DF]"
                >
                  <div className="bg-white rounded-[16px] border border-[#E5E9E4] p-4 sm:p-5 space-y-3.5">
                    {/* Row 1: Status Eyebrow + Distance/ETA Pill */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#075D30] bg-[#EBF4EE] px-2.5 py-0.5 rounded-md">
                        {primaryVisit.stage === 'scheduled'
                          ? isEn
                            ? 'Assigned Visit'
                            : 'तोकिएको भ्रमण'
                          : isEn
                            ? 'Visit In Progress'
                            : 'भ्रमण जारी छ'}
                      </span>

                      <div className="flex items-center gap-2 text-xs">
                        {primaryVisit.distanceKm !== null &&
                          primaryVisit.distanceKm !== undefined && (
                            <span className="font-semibold text-[#075D30] tabular-nums">
                              {primaryVisit.distanceKm} km · ~{primaryVisit.etaMinutes || 6} min
                            </span>
                          )}
                        <a
                          href={buildGoogleMapsDirectionsUrl(
                            primaryVisit.pickupLat,
                            primaryVisit.pickupLng,
                            primaryVisit.hospitalEn
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 h-7 rounded-lg bg-[#FAF9F5] border border-[#DCE2DC] text-[11.5px] font-semibold text-[#1E2629] hover:text-[#075D30] hover:border-[#BFD6C6] transition-colors"
                        >
                          <Navigation className="w-3 h-3 text-[#075D30]" aria-hidden="true" />
                          <span>{isEn ? 'Directions' : 'नक्सा'}</span>
                        </a>
                      </div>
                    </div>

                    {/* Row 2: Crisp Compact Briefing (No 3 Stacked Grey Boxes!) */}
                    <div className="space-y-1.5">
                      <h2 className="text-[18px] sm:text-[20px] font-bold text-[#1E2629] tracking-tight leading-snug">
                        {primaryVisit.patientName}
                      </h2>
                      <p className="text-[13px] font-semibold text-[#2A3933] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#075D30] shrink-0" aria-hidden="true" />
                        <span>
                          {isEn ? primaryVisit.hospitalEn : primaryVisit.hospitalNe}
                        </span>
                      </p>
                      <p className="text-xs text-[#5C6B72] pl-5">
                        {localizeMeetingPoint(primaryVisit.meetingPoint, language)} ·{' '}
                        <span className="tabular-nums">
                          {formatVisitDate(primaryVisit.visitDate, language)}
                        </span>{' '}
                        · {isEn ? primaryVisit.timeSlotEn : primaryVisit.timeSlotNe}
                      </p>
                    </div>

                    {/* Row 3: Support Needs + Family Check-In */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {primaryVisit.supportNeeds.map((need) => (
                        <span
                          key={need}
                          className="px-2 py-0.5 rounded-md bg-[#F4F7F4] border border-[#E2EAE4] text-[11.5px] font-medium text-[#2A3933]"
                        >
                          {renderSupportNeedLabel(need)}
                        </span>
                      ))}
                      {primaryVisit.shareStatusWithFamily && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FAF9F5] text-[11px] text-[#526066]">
                          <Bell className="w-3 h-3 text-[#075D30]" aria-hidden="true" />
                          <span>{isEn ? 'Family alerted' : 'परिवार सूचित'}</span>
                        </span>
                      )}
                    </div>

                    {/* Row 4: Compact 4-Step Progress Rail */}
                    <ol
                      aria-label="Visit progress steps"
                      className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
                    >
                      {STAGE_STEPS.map((step, idx) => {
                        const activeIdx = getStageIndex(primaryVisit.stage);
                        const isDone = idx <= activeIdx;
                        const isCurrent = idx === activeIdx;
                        return (
                          <li
                            key={step.id}
                            className={`px-2.5 py-1.5 rounded-xl border text-[11.5px] flex items-center gap-1.5 ${
                              isCurrent
                                ? 'bg-[#EBF4EE] border-[#BFD9C8] text-[#075D30] font-semibold'
                                : isDone
                                  ? 'bg-[#FAF9F5] border-[#DCE5DF] text-[#1E2629] font-medium'
                                  : 'bg-white border-[#ECEFE9] text-[#839096]'
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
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

                    {/* Row 5: Primary One-Handed CTA (Immediately Visible Above the Fold on Mobile!) */}
                    <div className="pt-2 border-t border-[#EEF1EC] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <p className="text-[11.5px] text-[#5C6B72]">
                        {primaryVisit.stage === 'scheduled'
                          ? isEn
                            ? 'Ask the patient for their 4-digit Gate Code when you meet.'
                            : 'गेटमा भेट्दा बिरामीसँग ४-अंकको गेट कोड मागेर चेक-इन गर्नुहोस्।'
                          : primaryVisit.stage === 'met-at-gate'
                            ? isEn
                              ? 'Gate verified. Tap when you reach the OPD or lab desk.'
                              : 'गेट भेट पुष्टि भयो। ओपीडी वा ल्याब पुगेपछि थिच्नुहोस्।'
                            : isEn
                              ? 'Confirm once the patient is safely at exit or with family.'
                              : 'बिरामी सुरक्षित रूपमा निकास वा परिवारसँग पुगेपछि पुष्टि गर्नुहोस्।'}
                      </p>

                      {primaryVisit.stage === 'scheduled' && (
                        <button
                          type="button"
                          onClick={() => setGateModalVisit(primaryVisit)}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl text-sm font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors shadow-sm shrink-0"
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
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl text-sm font-semibold text-white bg-[#075D30] hover:bg-[#054A26] disabled:opacity-60 transition-colors shadow-sm shrink-0"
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
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl text-sm font-semibold text-white bg-[#075D30] hover:bg-[#054A26] transition-colors shadow-sm shrink-0"
                        >
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>
                            {isEn ? 'Confirm Returned Safely' : 'सुरक्षित फिर्ती पुष्टि गर्नुहोस्'}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Visit-Day Contact & Emergency Toolkit (Accepted Visits Only) */}
                    <div className="pt-2 border-t border-[#F1F3EF] flex flex-wrap items-center justify-between gap-2">
                      {primaryVisit.patientContactPhone ? (
                        <a
                          href={`tel:${primaryVisit.patientContactPhone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-[#FAF9F5] border border-[#DCE5DF] text-xs font-semibold text-[#075D30] hover:bg-[#EBF4EE] transition-colors"
                        >
                          <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isEn ? 'Call Patient' : 'बिरामीलाई कल'}</span>
                        </a>
                      ) : (
                        <span className="text-[11px] text-[#7B8990]">
                          {isEn ? 'Visit-day safety tools active' : 'भ्रमण सुरक्षा सुविधा सक्रिय'}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => setEmergencyModalVisit(primaryVisit)}
                        className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-[#FDF4F4] border border-[#EBCACA] text-xs font-semibold text-[#A83232] hover:bg-[#FAE6E6] transition-colors"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isEn ? 'Emergency (102 / 100)' : 'आपतकालीन (१०२ / १००)'}</span>
                      </button>
                    </div>
                  </div>
                </section>
              ) : (
                <section className="bg-white rounded-2xl border border-[#E5E9E4] p-6 text-center space-y-1.5">
                  <p className="text-sm font-semibold text-[#1E2629]">
                    {isEn ? 'No active visit right now' : 'अहिले कुनै सक्रिय भ्रमण छैन'}
                  </p>
                  <p className="text-xs text-[#64737A]">
                    {isEn
                      ? 'Accept a nearby request below or stay online to get notified.'
                      : 'तलका नजिकका अनुरोध स्वीकार गर्नुहोस् वा अनलाइन रहनुहोस्।'}
                  </p>
                </section>
              )}

              {/* NEARBY OPEN REQUESTS WITHIN 3 KM (HYPERLOCAL DISPATCH) */}
              <section aria-label="Nearby Open Requests" className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[14.5px] font-bold text-[#1E2629]">
                      {isEn
                        ? `Nearby Requests (Within ${profile.serviceRadiusKm} km)`
                        : `नजिकका अनुरोध (${profile.serviceRadiusKm} किमी भित्र)`}
                    </h2>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#EBF4EE] text-[#075D30] tabular-nums">
                      {visibleNearbyRequests.length}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#64737A]">
                    {isEn ? profile.cityEn : profile.cityNe}
                  </span>
                </div>

                {!profile.isOnline ? (
                  <div className="bg-white rounded-2xl border border-[#E5E9E4] p-5 text-xs text-[#64737A] flex items-center justify-between gap-3">
                    <span>
                      {isEn
                        ? 'You are currently Offline. Go Online to accept nearby hospital requests.'
                        : 'तपाईं अहिले अफलाइन हुनुहुन्छ। नजिकका अनुरोध हेर्न अनलाइन जानुहोस्।'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        void handleToggleOnline();
                      }}
                      className="px-3.5 h-9 rounded-xl bg-[#075D30] text-white font-semibold shrink-0"
                    >
                      {isEn ? 'Go Online' : 'अनलाइन जानुहोस्'}
                    </button>
                  </div>
                ) : visibleNearbyRequests.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#E5E9E4] p-5 text-xs text-[#64737A] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span>
                      {isEn
                        ? `No open requests within ${profile.serviceRadiusKm} km of ${profile.cityEn} right now.`
                        : `${profile.cityNe} को ${profile.serviceRadiusKm} किमी भित्र अहिले कुनै खुला अनुरोध छैन।`}
                    </span>
                    {profile.serviceRadiusKm < 5 && (
                      <button
                        type="button"
                        onClick={() => {
                          setRadiusKm(5);
                          setProfile((prev) => ({ ...prev, serviceRadiusKm: 5 }));
                        }}
                        className="text-[#075D30] font-semibold hover:underline text-left sm:text-right shrink-0"
                      >
                        {isEn ? 'Expand to 5 km →' : '५ किमी सम्म बढाउनुहोस् →'}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {visibleNearbyRequests.map((req) => (
                      <article
                        key={req.id}
                        className="bg-white rounded-2xl border border-[#DCE5DF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[14px] font-bold text-[#1E2629]">
                              {req.patientName}
                            </span>
                            {req.distanceKm !== null && req.distanceKm !== undefined && (
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#EBF4EE] text-[#075D30] tabular-nums">
                                {req.distanceKm} km · ~{req.etaMinutes || 6} min
                              </span>
                            )}
                            <span className="text-[11px] font-medium text-[#64737A] tabular-nums">
                              Rs. {profile.fixedFeeNpr}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-[#2A3933]">
                            {isEn ? req.hospitalEn : req.hospitalNe} ·{' '}
                            {localizeMeetingPoint(req.meetingPoint, language)}
                          </p>
                          <p className="text-[11.5px] text-[#64737A] tabular-nums">
                            {formatVisitDate(req.visitDate, language)} ·{' '}
                            {isEn ? req.timeSlotEn : req.timeSlotNe}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setSkippedIds((prev) => [...prev, req.id])}
                            className="px-3 h-10 rounded-xl text-xs font-medium text-[#5C6B72] hover:bg-[#F3F5F1] transition-colors"
                          >
                            {isEn ? 'Skip' : 'छोड्नुहोस्'}
                          </button>
                          <button
                            type="button"
                            disabled={acceptingId === req.id}
                            onClick={() => {
                              void handleAcceptNearby(req);
                            }}
                            className="inline-flex items-center justify-center gap-1.5 px-4 h-10 rounded-xl text-xs font-semibold text-white bg-[#075D30] hover:bg-[#054A26] disabled:opacity-60 transition-colors shadow-xs"
                          >
                            {acceptingId === req.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : null}
                            <span>{isEn ? 'Accept Request' : 'अनुरोध स्वीकार्नुहोस्'}</span>
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {/* SECONDARY UPCOMING SCHEDULE */}
              {secondaryUpcoming.length > 0 && (
                <section aria-label="Later Upcoming Visits" className="space-y-2.5">
                  <h2 className="text-[14px] font-semibold text-[#1E2629]">
                    {isEn ? 'Upcoming Schedule' : 'पछिल्ला आगामी भ्रमणहरू'}
                  </h2>
                  <div className="space-y-2">
                    {secondaryUpcoming.map((visit) => (
                      <article
                        key={visit.id}
                        className="bg-white rounded-2xl border border-[#E5E9E4] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-[13.5px] font-semibold text-[#1E2629] truncate">
                            {visit.patientName}
                          </p>
                          <p className="text-xs text-[#526066] truncate">
                            {isEn ? visit.hospitalEn : visit.hospitalNe} ·{' '}
                            {localizeMeetingPoint(visit.meetingPoint, language)}
                          </p>
                          <p className="text-[11.5px] text-[#64737A] tabular-nums">
                            {formatVisitDate(visit.visitDate, language)} ·{' '}
                            {isEn ? visit.timeSlotEn : visit.timeSlotNe}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setGateModalVisit(visit)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-xl text-xs font-semibold text-[#075D30] bg-[#EBF4EE] hover:bg-[#DCECE1] transition-colors shrink-0"
                        >
                          <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isEn ? 'Verify Gate Code' : 'गेट कोड रुजु'}</span>
                        </button>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: VISIT HISTORY (Compact Native Header, Fixed Singular/Plural Grammar) */}
      {activeTab === 'history' && (
        <section aria-label="Completed Visit History" className="space-y-4">
          <header className="flex items-baseline justify-between gap-2 pb-1 border-b border-[#E6EAE4]">
            <div>
              <h1 className="text-[20px] sm:text-[22px] font-bold text-[#1E2629] tracking-tight">
                {isEn ? 'Visit History' : 'भ्रमण इतिहास'}
              </h1>
              <p className="text-xs text-[#64737A] mt-0.5">
                {isEn
                  ? 'Completed and cancelled hospital accompaniments.'
                  : 'पूरा भएका तथा रद्द गरिएका अस्पताल सहयोग भ्रमणहरू।'}
              </p>
            </div>
            <span className="text-xs font-medium text-[#64737A] tabular-nums shrink-0">
              {historyVisits.length}{' '}
              {isEn ? (historyVisits.length === 1 ? 'record' : 'records') : 'अभिलेख'}
            </span>
          </header>

          {historyVisits.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E5E9E4] p-8 text-center text-xs text-[#64737A]">
              {isEn
                ? 'Completed hospital accompaniments will appear here.'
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

      {/* TAB 3: COVERAGE & PROFILE (Compact Native Header + City Hub + 3/5/10 km Radius) */}
      {activeTab === 'profile' && (
        <div className="space-y-4">
          <header className="pb-1 border-b border-[#E6EAE4]">
            <h1 className="text-[20px] sm:text-[22px] font-bold text-[#1E2629] tracking-tight">
              {isEn ? 'Coverage & Availability' : 'सेवा क्षेत्र र उपलब्धता'}
            </h1>
            <p className="text-xs text-[#64737A] mt-0.5">
              {isEn
                ? 'Choose your Nepal city hub and dispatch radius to receive nearby patient requests.'
                : 'नजिकका बिरामी अनुरोध प्राप्त गर्न आफ्नो शहर र सेवा दायरा छान्नुहोस्।'}
            </p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <form
              onSubmit={handleSaveProfile}
              className="lg:col-span-8 bg-white rounded-2xl border border-[#E5E9E4] p-5 sm:p-6 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="profile-city" className="block text-xs font-semibold text-[#2A3438]">
                    {isEn ? 'Base city in Nepal' : 'नेपालको मुख्य शहर'}
                  </label>
                  <select
                    id="profile-city"
                    value={selectedCityId}
                    onChange={(e) => setSelectedCityId(e.target.value)}
                    className="w-full h-10 pl-3 pr-9 rounded-xl border border-[#D4DDD7] bg-white text-xs font-medium text-[#1E2629] focus:outline-none focus:border-[#075D30] appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2214%22%20height%3D%2214%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%235C6B72%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:14px_14px] bg-[right_12px_center] bg-no-repeat"
                  >
                    {NEPAL_CITIES.map((city) => (
                      <option key={city.id} value={city.id}>
                        {isEn ? city.nameEn : city.nameNe}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-[#2A3438]">
                    {isEn ? 'Hyperlocal dispatch radius' : 'सेवा दायरा (दूरी)'}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {RADIUS_OPTIONS.map((km) => (
                      <button
                        key={km}
                        type="button"
                        onClick={() => setRadiusKm(km)}
                        className={`h-10 rounded-xl border text-xs font-semibold tabular-nums transition-colors ${
                          radiusKm === km
                            ? 'bg-[#075D30] border-[#075D30] text-white'
                            : 'bg-[#FAF9F5] border-[#D8E0DA] text-[#3C4B52] hover:border-[#075D30]'
                        }`}
                      >
                        {km} km
                      </button>
                    ))}
                  </div>
                </div>
              </div>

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

              <div className="space-y-1.5">
                <label htmlFor="companion-bio" className="block text-xs font-semibold text-[#2A3438]">
                  {isEn ? 'Short non-medical bio' : 'छोटो परिचय (गैर-चिकित्सकीय)'}
                </label>
                <textarea
                  id="companion-bio"
                  rows={3}
                  value={bioText}
                  onChange={(e) => setBioText(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#D4DDD7] text-xs text-[#1E2629] leading-relaxed focus:outline-none focus:border-[#075D30] bg-[#FCFDFC] focus:bg-white"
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
                  <span>{isEn ? 'Save Coverage & Profile' : 'विवरण सुरक्षित गर्नुहोस्'}</span>
                </button>
              </div>
            </form>

            {/* MediVault Digital ID & Verification Card */}
            <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#E5E9E4] p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EBF4EE] text-[#075D30] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-[14px] font-bold text-[#1E2629]">
                    {isEn ? 'MediVault Verification ID' : 'मेडिभल्ट प्रमाणित परिचय'}
                  </h2>
                  <p className="text-[11.5px] font-semibold text-[#075D30] tabular-nums">
                    {profile.badgeCode} · Rs. {profile.fixedFeeNpr}/visit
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

      <CompanionEmergencyModal
        visit={emergencyModalVisit}
        language={language}
        onClose={() => setEmergencyModalVisit(null)}
        onSubmitAlert={handleTriggerCompanionEmergency}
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
