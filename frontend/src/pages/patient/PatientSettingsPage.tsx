// frontend/src/pages/patient/PatientSettingsPage.tsx
// MediVault AI — Calm Editorial Patient Profile & Settings Workspace (/patient/settings)
// Real settings for personal health profile, live EN/नेपाली language, elder audio pace, and vault security.

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ShieldCheck,
  Users,
  KeyRound,
  LogOut,
  Volume2,
  Globe,
  Check,
  ChevronRight,
} from 'lucide-react';
import { DashboardLayout } from '../../components/dashboard/DashboardLayout';
import { useDashboardData } from '../../hooks/useDashboardData';
import { useAuth } from '../../contexts/AuthContext';
import { AUDIO_SLOW_STORAGE_KEY } from '../../components/explanation/BiomarkerRangeTrack';
import { patientProfileApi } from '../../services/patientProfile.api';

const PROFILE_PREFS_KEY = 'medivault_patient_profile_prefs';

interface ProfilePrefs {
  bloodGroup: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
}

const DEFAULT_DEMO_PREFS: ProfilePrefs = {
  bloodGroup: 'O+',
  emergencyContactName: 'Ramesh Karki (Father)',
  emergencyContactPhone: '+977 9841-000000',
};

const EMPTY_LIVE_PREFS: ProfilePrefs = {
  bloodGroup: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
};

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Not sure'];

export const PatientSettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const dashboard = useDashboardData();
  const { language, setLanguage } = dashboard;

  const isLiveSession =
    typeof window !== 'undefined' &&
    window.localStorage.getItem('medivault_live_session') === 'true' &&
    !window.location.pathname.startsWith('/demo');

  useEffect(() => {
    if (dashboard.activeNavTab !== 'settings') {
      dashboard.setActiveNavTab('settings');
    }
  }, [dashboard]);

  const [prefs, setPrefs] = useState<ProfilePrefs>(() => {
    const fallback = isLiveSession ? EMPTY_LIVE_PREFS : DEFAULT_DEMO_PREFS;
    if (typeof window === 'undefined') return fallback;
    try {
      const raw = window.localStorage.getItem(PROFILE_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProfilePrefs>;
        return {
          bloodGroup: parsed.bloodGroup ?? fallback.bloodGroup,
          emergencyContactName: parsed.emergencyContactName ?? fallback.emergencyContactName,
          emergencyContactPhone:
            parsed.emergencyContactPhone ?? fallback.emergencyContactPhone,
        };
      }
    } catch {
      // fallback cleanly
    }
    return fallback;
  });

  const [slowAudio, setSlowAudio] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(AUDIO_SLOW_STORAGE_KEY) === 'true';
  });

  const [savedFeedback, setSavedFeedback] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Hydrate persistent profile from PostgreSQL when a live session is active
  useEffect(() => {
    if (!isLiveSession) {
      return;
    }

    let cancelled = false;
    patientProfileApi
      .getProfile()
      .then((res) => {
        if (cancelled || !res.profile) return;
        setPrefs({
          bloodGroup: res.profile.bloodGroup || '',
          emergencyContactName: res.profile.emergencyContactName || '',
          emergencyContactPhone: res.profile.emergencyContactPhone || '',
        });
        setSlowAudio(res.profile.audioSlowMode);
        try {
          window.localStorage.setItem(
            AUDIO_SLOW_STORAGE_KEY,
            res.profile.audioSlowMode ? 'true' : 'false'
          );
        } catch {
          // ignore
        }
      })
      .catch(() => {
        // Keep empty/local state if backend is unreachable
      });

    return () => {
      cancelled = true;
    };
  }, [isLiveSession]);

  const displayName = user?.fullName || (isLiveSession ? 'Patient Account' : 'Nawaraj Karki');
  const displayEmail = user?.email || (isLiveSession ? '' : 'nawaraj@medivault.ai');
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSavePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveError(null);
    setSavedFeedback(false);
    try {
      window.localStorage.setItem(PROFILE_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }

    if (isLiveSession) {
      try {
        await patientProfileApi.updateProfile({
          bloodGroup: prefs.bloodGroup,
          emergencyContactName: prefs.emergencyContactName,
          emergencyContactPhone: prefs.emergencyContactPhone,
          preferredLanguage: language,
          audioSlowMode: slowAudio,
        });
      } catch {
        setIsSaving(false);
        setSaveError(
          language === 'en'
            ? "Couldn't sync with server right now. Please try again."
            : 'अहिले सर्भरमा सेभ हुन सकेन। कृपया पुनः प्रयास गर्नुहोस्।'
        );
        return;
      }
    }

    setIsSaving(false);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2600);
  };

  const handleLanguageSwitch = (nextLang: 'en' | 'ne') => {
    setLanguage(nextLang);
    if (
      typeof window !== 'undefined' &&
      window.localStorage.getItem('medivault_live_session') === 'true'
    ) {
      void patientProfileApi.updateProfile({ preferredLanguage: nextLang }).catch(() => {});
    }
  };

  const handleAudioSpeedChange = (isSlow: boolean) => {
    setSlowAudio(isSlow);
    try {
      window.localStorage.setItem(AUDIO_SLOW_STORAGE_KEY, isSlow ? 'true' : 'false');
    } catch {
      // ignore storage errors
    }
    if (
      typeof window !== 'undefined' &&
      window.localStorage.getItem('medivault_live_session') === 'true'
    ) {
      void patientProfileApi.updateProfile({ audioSlowMode: isSlow }).catch(() => {});
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/auth/login', { replace: true });
    }
  };

  return (
    <DashboardLayout dashboard={dashboard}>
      <div className="max-w-3xl mx-auto space-y-5 pb-6 animate-in fade-in-50 duration-200">
        {/* Clean Editorial Header */}
        <header className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-semibold text-[#1E2629] tracking-tight">
            {language === 'en' ? 'Profile & Settings' : 'प्रोफाइल र सेटिङहरू'}
          </h1>
          <p className="text-xs sm:text-[13px] text-[#526066]">
            {language === 'en'
              ? 'Manage your account details, reading language, voice speed, and vault security.'
              : 'आफ्नो व्यक्तिगत विवरण, भाषा, सुन्ने गति र भल्ट सुरक्षा व्यवस्थापन गर्नुहोस्।'}
          </p>
        </header>

        {/* 1. Identity & Personal Health Preferences (Single Calm Editorial Sheet) */}
        <section className="p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF]">
          <form
            onSubmit={handleSavePrefs}
            className="bg-white rounded-[20px] border border-[#E5E9E4] p-5 sm:p-6 space-y-5"
          >
            {/* Account Header Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECEFE9]">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#075D30] text-white font-semibold text-sm flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-[#1E2629] truncate">
                      {displayName}
                    </h2>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EAF4EE] text-[#075D30] text-[11px] font-semibold">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{language === 'en' ? 'Verified' : 'प्रमाणित'}</span>
                    </span>
                  </div>
                  <p className="text-xs text-[#64737A] truncate mt-0.5">{displayEmail}</p>
                </div>
              </div>

              <span className="text-[11px] font-medium text-[#526066] bg-[#FAF9F5] border border-[#E5E9E4] px-2.5 py-1 rounded-full">
                {language === 'en' ? 'Patient Account' : 'बिरामी खाता'}
              </span>
            </div>

            {/* Emergency & Blood Group Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="settings-blood-group"
                  className="block text-xs font-medium text-[#35444A]"
                >
                  {language === 'en' ? 'Blood Group' : 'रक्त समूह'}
                </label>
                <select
                  id="settings-blood-group"
                  value={prefs.bloodGroup}
                  onChange={(e) => setPrefs((p) => ({ ...p, bloodGroup: e.target.value }))}
                  className="w-full h-10 pl-3 pr-9 rounded-xl bg-[#FAF9F5] border border-[#DCE2DC] text-xs sm:text-[13px] text-[#1E2629] focus:outline-hidden focus:bg-white focus:border-[#075D30] focus:ring-2 focus:ring-[#075D30]/15 transition-all appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2214%22%20height%3D%2214%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%235C6B72%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:14px_14px] bg-[right_12px_center] bg-no-repeat"
                >
                  <option value="">
                    {language === 'en' ? 'Select blood group' : 'रक्त समूह छान्नुहोस्'}
                  </option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-emergency-name"
                  className="block text-xs font-medium text-[#35444A]"
                >
                  {language === 'en' ? 'Emergency Contact' : 'आपतकालीन सम्पर्क व्यक्ति'}
                </label>
                <input
                  id="settings-emergency-name"
                  type="text"
                  placeholder={language === 'en' ? 'e.g. Ramesh Karki (Father)' : 'जस्तै: रमेश कार्की (बुबा)'}
                  value={prefs.emergencyContactName}
                  onChange={(e) =>
                    setPrefs((p) => ({ ...p, emergencyContactName: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF9F5] border border-[#DCE2DC] text-xs sm:text-[13px] text-[#1E2629] placeholder:text-[#96A2A8] focus:outline-hidden focus:bg-white focus:border-[#075D30] focus:ring-2 focus:ring-[#075D30]/15 transition-all"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label
                  htmlFor="settings-emergency-phone"
                  className="block text-xs font-medium text-[#35444A]"
                >
                  {language === 'en' ? 'Emergency Phone Number' : 'आपतकालीन फोन नम्बर'}
                </label>
                <input
                  id="settings-emergency-phone"
                  type="tel"
                  placeholder="+977 98XX-XXXXXX"
                  value={prefs.emergencyContactPhone}
                  onChange={(e) =>
                    setPrefs((p) => ({ ...p, emergencyContactPhone: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF9F5] border border-[#DCE2DC] text-xs sm:text-[13px] text-[#1E2629] placeholder:text-[#96A2A8] tabular-nums focus:outline-hidden focus:bg-white focus:border-[#075D30] focus:ring-2 focus:ring-[#075D30]/15 transition-all"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#ECEFE9]">
              <p className="text-[11px] text-[#64737A]">
                {language === 'en'
                  ? 'Encrypted and synced to your MediVault account for hospital visits and SOS.'
                  : 'अस्पताल भ्रमण र आपतकालीन SOS का लागि तपाईंको सुरक्षित मेडिभल्ट खातामा सेभ रहन्छ।'}
              </p>

              <div className="flex items-center gap-3">
                {saveError && (
                  <span role="alert" className="text-xs font-medium text-[#A83232]">
                    {saveError}
                  </span>
                )}
                {savedFeedback && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#075D30]"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{language === 'en' ? 'Saved' : 'सुरक्षित भयो'}</span>
                  </span>
                )}
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 rounded-full bg-[#075D30] hover:bg-[#054A26] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
                >
                  {isSaving
                    ? language === 'en'
                      ? 'Saving…'
                      : 'सेभ हुँदैछ…'
                    : language === 'en'
                      ? 'Save Details'
                      : 'विवरण सेभ गर्नुहोस्'}
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* 2. Language & Elder Reading Comfort */}
        <section className="bg-white rounded-3xl border border-[#E5E9E4] divide-y divide-[#ECEFE9]">
          {/* App Language */}
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Globe className="w-4 h-4 text-[#075D30] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-[#1E2629]">
                  {language === 'en' ? 'App & Report Language' : 'एप र रिपोर्टको भाषा'}
                </h3>
                <p className="text-xs text-[#64737A]">
                  {language === 'en'
                    ? 'Applies across your dashboard, vault, family sharing, and plain-language explanations.'
                    : 'ड्यासबोर्ड, हेल्थ भल्ट, परिवार साझेदारी र सरल व्याख्या सबैतिर लागू हुन्छ।'}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center p-1 rounded-full bg-[#EFEFE9] border border-[#E0E5DF] self-start sm:self-center shrink-0">
              <button
                type="button"
                onClick={() => handleLanguageSwitch('en')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  language === 'en'
                    ? 'bg-white text-[#075D30] shadow-2xs'
                    : 'text-[#526066] hover:text-[#1E2629]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => handleLanguageSwitch('ne')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  language === 'ne'
                    ? 'bg-white text-[#075D30] shadow-2xs'
                    : 'text-[#526066] hover:text-[#1E2629]'
                }`}
              >
                नेपाली
              </button>
            </div>
          </div>

          {/* Audio Read-Aloud Speed */}
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Volume2 className="w-4 h-4 text-[#075D30] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-[#1E2629]">
                  {language === 'en' ? 'Audio Summary Voice Speed' : 'अडियो सुन्ने गति'}
                </h3>
                <p className="text-xs text-[#64737A]">
                  {language === 'en'
                    ? 'Choose a gentler reading pace for older family members when listening to reports.'
                    : 'रिपोर्ट सुन्दा ज्येष्ठ नागरिकका लागि बिस्तारै र स्पष्ट पढ्ने गति छान्नुहोस्।'}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center p-1 rounded-full bg-[#EFEFE9] border border-[#E0E5DF] self-start sm:self-center shrink-0">
              <button
                type="button"
                onClick={() => handleAudioSpeedChange(false)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                  !slowAudio
                    ? 'bg-white text-[#075D30] shadow-2xs'
                    : 'text-[#526066] hover:text-[#1E2629]'
                }`}
              >
                {language === 'en' ? '1× Normal' : '१× सामान्य'}
              </button>
              <button
                type="button"
                onClick={() => handleAudioSpeedChange(true)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                  slowAudio
                    ? 'bg-white text-[#075D30] shadow-2xs'
                    : 'text-[#526066] hover:text-[#1E2629]'
                }`}
              >
                {language === 'en' ? '0.8× Slow' : '०.८× बिस्तारै'}
              </button>
            </div>
          </div>
        </section>

        {/* 3. Privacy, Vault Security & Account Actions */}
        <section className="bg-white rounded-3xl border border-[#E5E9E4] divide-y divide-[#ECEFE9]">
          <div className="p-5 sm:p-6 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-[#075D30] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#1E2629]">
                {language === 'en' ? 'Privacy & Vault Encryption' : 'गोपनीयता र भल्ट सुरक्षा'}
              </h3>
              <p className="text-xs text-[#526066] leading-relaxed">
                {language === 'en'
                  ? 'Your medical files are protected with AES-256-GCM encryption and revocable family permissions. Plain-language audio reading runs directly on your device.'
                  : 'तपाईंका मेडिकल कागजातहरू AES-256-GCM इन्क्रिप्सन र फिर्ता लिन मिल्ने पारिवारिक अनुमतिद्वारा सुरक्षित छन्।'}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-medium text-[#075D30]">
                <Link to="/privacy" className="hover:underline">
                  {language === 'en' ? 'Privacy Policy' : 'गोपनीयता नीति'}
                </Link>
                <span aria-hidden="true" className="text-[#CBD4CE]">
                  ·
                </span>
                <Link to="/terms" className="hover:underline">
                  {language === 'en' ? 'Terms of Service' : 'सेवाका सर्तहरू'}
                </Link>
              </div>
            </div>
          </div>

          <Link
            to="/patient/family-sharing"
            className="px-5 sm:px-6 py-4 flex items-center justify-between gap-3 hover:bg-[#FAF9F5] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Users className="w-4 h-4 text-[#526066] shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#1E2629]">
                  {language === 'en' ? 'Manage Family Access' : 'पारिवारिक पहुँच व्यवस्थापन'}
                </p>
                <p className="text-xs text-[#64737A]">
                  {language === 'en'
                    ? 'Review who can view your shared reports or revoke access anytime'
                    : 'कसले तपाईंका रिपोर्ट हेर्न पाउँछन् हेर्नुहोस् वा पहुँच हटाउनुहोस्'}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#88969C] shrink-0" />
          </Link>

          <Link
            to="/auth/forgot-password"
            className="px-5 sm:px-6 py-4 flex items-center justify-between gap-3 hover:bg-[#FAF9F5] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <KeyRound className="w-4 h-4 text-[#526066] shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#1E2629]">
                  {language === 'en' ? 'Reset Account Password' : 'पासवर्ड परिवर्तन गर्नुहोस्'}
                </p>
                <p className="text-xs text-[#64737A]">
                  {language === 'en'
                    ? 'Send a secure password reset link to your verified email'
                    : 'तपाईंको प्रमाणित इमेलमा पासवर्ड रिसेट लिङ्क पठाउनुहोस्'}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#88969C] shrink-0" />
          </Link>

          <div className="px-5 sm:px-6 py-4 flex items-center justify-between gap-3">
            <p className="text-xs text-[#64737A]">
              {language === 'en'
                ? 'Sign out of MediVault AI on this browser'
                : 'यो ब्राउजरबाट MediVault AI लग आउट गर्नुहोस्'}
            </p>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E8D0D0] bg-[#FDF5F5] hover:bg-[#FCEAEA] text-[#A83232] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'Log out' : 'लग आउट'}</span>
            </button>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default PatientSettingsPage;
