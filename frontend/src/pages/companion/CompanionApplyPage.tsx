// frontend/src/pages/companion/CompanionApplyPage.tsx
// MediVault AI — Self-Service Non-Medical Hospital Companion Application (/companion/apply)

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Loader2, ShieldCheck, ArrowRight } from 'lucide-react';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { HOSPITAL_AREAS, SUPPORT_NEED_LABELS } from '../../data/demoCompanions';
import { NEPAL_CITIES } from '../../data/nepalLocations';
import { SupportNeedId } from '../../types/companions';
import { companionPortalApi } from '../../services/companionPortal.api';

const LANGUAGE_CHOICES = ['Nepali', 'English', 'Maithili', 'Newari', 'Gurung', 'Tamang'];
const SKILL_IDS = Object.keys(SUPPORT_NEED_LABELS) as SupportNeedId[];

export const CompanionApplyPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [citizenshipNumber, setCitizenshipNumber] = useState('');
  const [opcrReference, setOpcrReference] = useState('');
  const [optionalCredentialRef, setOptionalCredentialRef] = useState('');
  const [password, setPassword] = useState('');
  const [cityId, setCityId] = useState('biratnagar');
  const [gender, setGender] = useState<'female' | 'male' | 'other'>('female');
  const [radiusKm, setRadiusKm] = useState<number>(3);
  const [selectedAreas, setSelectedAreas] = useState<string[]>(['biratnagar']);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['Nepali', 'English']);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    'opd-registration',
    'elder-wait-support',
  ]);
  const [bio, setBio] = useState('');
  const [nonMedicalPledge, setNonMedicalPledge] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedProfileName, setSubmittedProfileName] = useState<string | null>(null);

  const toggleItem = (
    item: string,
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (fullName.trim().length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }
    if (phoneNumber.replace(/[^\d]/g, '').length < 10) {
      setErrorMessage('Please enter a valid 10-digit Nepal mobile number (e.g. +977 98XXXXXXXX).');
      return;
    }
    if (citizenshipNumber.trim().length < 5) {
      setErrorMessage('Please enter your Nepal Citizenship Certificate number (नागरिकता नं.).');
      return;
    }
    if (opcrReference.trim().length < 5) {
      setErrorMessage(
        'Please enter your Nepal Police OPCR Clearance reference number (from opcr.nepalpolice.gov.np).'
      );
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }
    if (selectedAreas.length === 0) {
      setErrorMessage('Select at least one familiar hospital area.');
      return;
    }
    if (selectedLanguages.length === 0) {
      setErrorMessage('Select at least one spoken language.');
      return;
    }
    if (bio.trim().length < 15) {
      setErrorMessage('Please write a brief introduction (at least 15 characters).');
      return;
    }
    if (!nonMedicalPledge) {
      setErrorMessage(
        'You must agree to the non-medical hospital accompaniment boundary before applying.'
      );
      return;
    }

    const familiarHospitalsEn = HOSPITAL_AREAS.filter((a) => selectedAreas.includes(a.id)).map(
      (a) => a.fullNameEn
    );
    const familiarHospitalsNe = HOSPITAL_AREAS.filter((a) => selectedAreas.includes(a.id)).map(
      (a) => a.fullNameNe
    );

    const selectedCityHub = NEPAL_CITIES.find((c) => c.id === cityId) || NEPAL_CITIES[0];

    setIsSubmitting(true);
    try {
      await companionPortalApi.apply({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phoneNumber: phoneNumber.trim(),
        citizenshipNumber: citizenshipNumber.trim(),
        opcrReference: opcrReference.trim(),
        optionalCredentialRef: optionalCredentialRef.trim() || undefined,
        password,
        gender,
        cityEn: selectedCityHub.nameEn,
        cityNe: selectedCityHub.nameNe,
        baseLat: selectedCityHub.lat,
        baseLng: selectedCityHub.lng,
        serviceRadiusKm: radiusKm,
        hospitalAreas: selectedAreas,
        familiarHospitalsEn,
        familiarHospitalsNe,
        languagesEn: selectedLanguages,
        supportSkills: selectedSkills.length > 0 ? selectedSkills : ['opd-registration'],
        availabilityEn: `Available · ${selectedCityHub.nameEn} (${radiusKm} km)`,
        availabilityNe: `उपलब्ध · ${selectedCityHub.nameNe} (${radiusKm} किमी)`,
        bioEn: bio.trim(),
        acknowledgedNonMedicalPledge: true,
      });
      setSubmittedProfileName(fullName.trim());
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to submit your application right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClasses =
    'w-full px-3.5 h-10 rounded-[11px] border border-[#D4DDD7] bg-[#FCFDFC] focus:bg-white text-[#1E2629] text-sm placeholder:text-[#8E9CA3] focus:outline-none focus:border-[#076839] focus:ring-2 focus:ring-[#076839]/15 transition-all';

  const selectClasses =
    "w-full pl-3.5 pr-9 h-10 rounded-[11px] border border-[#D4DDD7] bg-[#FCFDFC] focus:bg-white text-[#1E2629] text-sm focus:outline-none focus:border-[#076839] focus:ring-2 focus:ring-[#076839]/15 transition-all appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2214%22%20height%3D%2214%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%235C6B72%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-[length:14px_14px] bg-[right_12px_center] bg-no-repeat";

  return (
    <AuthLayout
      footer={
        <>
          Already registered as a companion?{' '}
          <Link to="/auth/login" className="font-semibold text-[#075D30] hover:underline">
            Log in
          </Link>
        </>
      }
    >
      {submittedProfileName ? (
        <div className="space-y-4 text-left">
          <div className="w-11 h-11 rounded-2xl bg-[#EBF4EE] text-[#075D30] flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-[21px] font-bold text-[#1C2427] tracking-tight">
              Application received
            </h1>
            <p className="text-[13px] text-[#5C6A71] leading-relaxed">
              Thank you, <strong className="text-[#1C2427]">{submittedProfileName}</strong>. Your
              Hospital Companion profile is now{' '}
              <strong className="text-[#075D30]">Pending Verification</strong> while our team
              completes citizenship ID and background safety checks.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] text-xs text-[#526066] space-y-1">
            <p className="font-semibold text-[#1E2629]">What happens next?</p>
            <p>
              You can sign in now to view your verification status and keep your hospital coverage
              ready. Live patient bookings unlock automatically once approved.
            </p>
          </div>
          <Link
            to="/auth/login"
            className="w-full h-11 px-5 rounded-[11px] bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <span>Sign in to Companion Portal</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4 text-left">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#075D30] bg-[#EBF4EE] px-2.5 py-0.5 rounded-md mb-2">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Non-Medical Patient Support
            </span>
            <h1 className="text-[21px] sm:text-[22px] font-bold text-[#1C2427] tracking-tight">
              Apply as a Hospital Companion
            </h1>
            <p className="text-[13px] text-[#5C6A71] mt-1">
              Help elderly and unaccompanied visitors navigate hospital counters, queues, and safe
              return.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            <div className="space-y-1">
              <label htmlFor="comp-name" className="block text-xs font-medium text-[#2A3438]">
                Full name
              </label>
              <input
                id="comp-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Kiran Thapa"
                className={inputClasses}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="comp-email" className="block text-xs font-medium text-[#2A3438]">
                  Email address
                </label>
                <input
                  id="comp-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className={inputClasses}
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="comp-phone" className="block text-xs font-medium text-[#2A3438]">
                  Nepal mobile number
                </label>
                <input
                  id="comp-phone"
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+977 98XX-XXXXXX"
                  className={`${inputClasses} tabular-nums`}
                />
              </div>
            </div>

            {/* MediVault Identity & Police Clearance Details */}
            <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] space-y-3">
              <div className="space-y-0.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#075D30]">
                  MediVault Identity & Safety Verification
                </p>
                <p className="text-[11px] text-[#5C6B72]">
                  Used strictly by MediVault Trust & Safety to verify your identity before unlocking
                  live 3 km dispatch.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="comp-citizenship"
                    className="block text-xs font-medium text-[#2A3438]"
                  >
                    Citizenship Certificate No. (नागरिकता)
                  </label>
                  <input
                    id="comp-citizenship"
                    type="text"
                    required
                    value={citizenshipNumber}
                    onChange={(e) => setCitizenshipNumber(e.target.value)}
                    placeholder="e.g. 14-01-75-01234"
                    className={`${inputClasses} tabular-nums`}
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="comp-opcr" className="block text-xs font-medium text-[#2A3438]">
                    Nepal Police OPCR Ref.
                  </label>
                  <input
                    id="comp-opcr"
                    type="text"
                    required
                    value={opcrReference}
                    onChange={(e) => setOpcrReference(e.target.value)}
                    placeholder="e.g. OPCR-2026-88412"
                    className={`${inputClasses} tabular-nums`}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="comp-optional-cred"
                  className="block text-xs font-medium text-[#2A3438]"
                >
                  Nursing Student / Red Cross ID{' '}
                  <span className="text-[#7B8990] font-normal">(optional)</span>
                </label>
                <input
                  id="comp-optional-cred"
                  type="text"
                  value={optionalCredentialRef}
                  onChange={(e) => setOptionalCredentialRef(e.target.value)}
                  placeholder="e.g. Nepal Red Cross Morang #RC-119"
                  className={inputClasses}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="comp-city" className="block text-xs font-medium text-[#2A3438]">
                  Nepal city hub
                </label>
                <select
                  id="comp-city"
                  value={cityId}
                  onChange={(e) => setCityId(e.target.value)}
                  className={selectClasses}
                >
                  {NEPAL_CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="comp-gender" className="block text-xs font-medium text-[#2A3438]">
                  Gender
                </label>
                <select
                  id="comp-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value as 'female' | 'male' | 'other')}
                  className={selectClasses}
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other / Prefer not to say</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="comp-radius" className="block text-xs font-medium text-[#2A3438]">
                  Service radius
                </label>
                <select
                  id="comp-radius"
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className={selectClasses}
                >
                  <option value={3}>Within 3 km (fastest)</option>
                  <option value={5}>Within 5 km</option>
                  <option value={10}>Within 10 km</option>
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="comp-password" className="block text-xs font-medium text-[#2A3438]">
                  Password (min 8 characters)
                </label>
                <input
                  id="comp-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a secure password"
                  className={inputClasses}
                />
              </div>
            </div>

            {/* Hospital Areas */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#2A3438]">
                Familiar hospital areas
              </span>
              <div className="flex flex-wrap gap-1.5">
                {HOSPITAL_AREAS.filter((a) => a.id !== 'all').map((area) => {
                  const active = selectedAreas.includes(area.id);
                  return (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => toggleItem(area.id, selectedAreas, setSelectedAreas)}
                      className={`px-2.5 py-1 rounded-lg border text-[11.5px] font-medium transition-colors ${
                        active
                          ? 'bg-[#075D30] border-[#075D30] text-white'
                          : 'bg-white border-[#D8E0DA] text-[#3C4B52] hover:bg-[#F4F7F4]'
                      }`}
                    >
                      {area.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Spoken Languages */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#2A3438]">Spoken languages</span>
              <div className="flex flex-wrap gap-1.5">
                {LANGUAGE_CHOICES.map((lang) => {
                  const active = selectedLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleItem(lang, selectedLanguages, setSelectedLanguages)}
                      className={`px-2.5 py-1 rounded-lg border text-[11.5px] font-medium transition-colors ${
                        active
                          ? 'bg-[#EBF4EE] border-[#075D30] text-[#075D30] font-semibold'
                          : 'bg-white border-[#D8E0DA] text-[#3C4B52] hover:bg-[#F4F7F4]'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Support Skills */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#2A3438]">
                Non-medical support offered
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SKILL_IDS.map((skillId) => {
                  const active = selectedSkills.includes(skillId);
                  return (
                    <button
                      key={skillId}
                      type="button"
                      onClick={() => toggleItem(skillId, selectedSkills, setSelectedSkills)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors ${
                        active
                          ? 'bg-[#EBF4EE] border-[#075D30] text-[#075D30] font-semibold'
                          : 'bg-white border-[#D8E0DA] text-[#526066]'
                      }`}
                    >
                      {SUPPORT_NEED_LABELS[skillId].en}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Short Bio */}
            <div className="space-y-1">
              <label htmlFor="comp-bio" className="block text-xs font-medium text-[#2A3438]">
                Brief introduction
              </label>
              <textarea
                id="comp-bio"
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your familiarity with hospital counters, wheelchair support, or elder assistance..."
                className="w-full p-3 rounded-[11px] border border-[#D4DDD7] bg-[#FCFDFC] focus:bg-white text-[#1E2629] text-xs placeholder:text-[#8E9CA3] focus:outline-none focus:border-[#076839] focus:ring-2 focus:ring-[#076839]/15"
              />
            </div>

            {/* Mandatory Non-Medical Boundary Pledge */}
            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E9E4] cursor-pointer">
              <input
                type="checkbox"
                checked={nonMedicalPledge}
                onChange={(e) => setNonMedicalPledge(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-[#B8C7BE] text-[#075D30] focus:ring-[#075D30]"
              />
              <span className="text-[11.5px] text-[#354349] leading-relaxed">
                I understand Hospital Companions provide{' '}
                <strong className="font-semibold text-[#1E2629]">
                  non-medical logistical assistance only
                </strong>{' '}
                (zero clinical advice, zero medication administration, and zero access to patient
                medical vaults).
              </span>
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 px-5 rounded-[11px] bg-[#075D30] hover:bg-[#054A26] disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting application...</span>
                </>
              ) : (
                <span>Submit Companion Application</span>
              )}
            </button>
          </form>
        </div>
      )}
    </AuthLayout>
  );
};

export default CompanionApplyPage;
