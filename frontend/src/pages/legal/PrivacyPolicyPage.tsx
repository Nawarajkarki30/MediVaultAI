// frontend/src/pages/legal/PrivacyPolicyPage.tsx
// MediVault AI — Calm Editorial Bilingual Privacy Policy (/privacy)

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { Logo } from '../../components/common/Logo';
import { DashboardLanguage } from '../../types/dashboard';

const LANG_KEY = 'medivault_dashboard_lang';

const SECTIONS = [
  {
    id: 'encryption',
    titleEn: '1. AES-256-GCM Envelope Encryption',
    titleNe: '१. AES-256-GCM इन्क्रिप्सन सुरक्षा',
    bodyEn:
      'Every medical report, prescription, and scan you upload is encrypted using AES-256-GCM with per-document data encryption keys (DEKs) wrapped by a master key before being written to storage. No plaintext medical file is stored in PostgreSQL or exposed to unauthenticated routes.',
    bodyNe:
      'तपाईंले अपलोड गर्नुभएका हरेक ल्याब रिपोर्ट, प्रेस्क्रिप्सन र एक्सरे सुरक्षित भण्डारण हुनुअघि AES-256-GCM र छुट्टाछुट्टै इन्क्रिप्सन साँचो (DEK) बाट इन्क्रिप्ट गरिन्छ। डाटाबेसमा कुनै पनि मेडिकल फाइल खुला (plaintext) रूपमा राखिँदैन।',
  },
  {
    id: 'zero-phi',
    titleEn: '2. Strict Zero-PHI Role Isolation',
    titleNe: '२. शून्य मेडिकल पहुँच (Zero-PHI) विभाजन',
    bodyEn:
      'MediVault AI enforces role-based access control at the API layer. Neither Hospital Companions nor Trust & Safety Administrators can access your Health Vault or AI Explanations — any request from those roles to /api/vault/* is blocked with HTTP 403 Forbidden. Companions only receive your hospital gate, visit slot, and visit-day contact once a visit is confirmed.',
    bodyNe:
      'MediVault AI मा भूमिका अनुसार कडा पहुँच नियन्त्रण लागू छ। अस्पताल सहयोगी वा सुरक्षा एडमिन कसैले पनि तपाईंको हेल्थ भल्ट वा रिपोर्ट व्याख्या खोल्न सक्दैनन् (HTTP 403 बाट रोकिन्छ)। सहयोगीले निश्चित भएको भ्रमणमा अस्पताल गेट, समय र सम्पर्क नम्बर मात्र देख्छन्।',
  },
  {
    id: 'family-sharing',
    titleEn: '3. Granular, Time-Limited Family Sharing',
    titleNe: '३. सीमित अवधिको पारिवारिक साझेदारी',
    bodyEn:
      'When you invite a family member, they can only view the exact documents you selected, under the permission you chose (View Only or View & Download), until the expiry date. Every view, download, or revocation is logged in your Family Sharing History.',
    bodyNe:
      'परिवारका सदस्यलाई निमन्त्रणा गर्दा उनीहरूले तपाईंले छान्नुभएका कागजात मात्र तोकिएको अवधिसम्म हेर्न पाउँछन्। प्रत्येक हेराइ, डाउनलोड र पहुँच फिर्ताको अभिलेख तपाईंको साझेदारी इतिहासमा सुरक्षित रहन्छ।',
  },
  {
    id: 'audio-and-ai',
    titleEn: '4. On-Device Voice Read-Aloud & Review Gate',
    titleNe: '४. उपकरणभित्रै अडियो पठन र प्रमाणिकरण सुरक्षा',
    bodyEn:
      'Plain-language voice read-aloud runs directly inside your browser using on-device speech synthesis, so your report summaries are not sent to third-party voice trackers. Document Intelligence requires your explicit confirmation of extracted values before generating plain-language explanations.',
    bodyNe:
      'सरल भाषाको अडियो पठन सिधै तपाईंको उपकरणभित्रै चल्छ र तेस्रो पक्षमा पठाइँदैन। कागजातबाट निकालिएका मानहरू तपाईं आफैंले रुजु नगरेसम्म व्याख्या तयार गरिँदैन।',
  },
  {
    id: 'control-and-deletion',
    titleEn: '5. Your Rights, Deletion & Tamper-Evident Logs',
    titleNe: '५. तपाईंको अधिकार, फाइल हटाउने र अडिट अभिलेख',
    bodyEn:
      'You can download or permanently delete any document from your Health Vault at any time, update or clear your emergency contact in Profile & Settings, and sign out cleanly (clearing HttpOnly session cookies). Administrative safety actions are sealed with SHA-256 integrity hashes without storing patient clinical content.',
    bodyNe:
      'तपाईंले जुनसुकै बेला आफ्नो भल्टबाट कागजात डाउनलोड वा स्थायी रूपमा हटाउन, आपतकालीन सम्पर्क सच्याउन र सुरक्षित रूपमा लग-आउट गर्न सक्नुहुन्छ। एडमिनका सुरक्षा निर्णयहरू बिरामीको स्वास्थ्य विवरण बिना SHA-256 ह्याससहित सुरक्षित राखिन्छन्।',
  },
] as const;

export const PrivacyPolicyPage: React.FC = () => {
  const [language, setLanguage] = useState<DashboardLanguage>(() => {
    if (typeof window === 'undefined') return 'en';
    return window.localStorage.getItem(LANG_KEY) === 'ne' ? 'ne' : 'en';
  });
  const isEn = language === 'en';

  const handleToggleLanguage = () => {
    const next: DashboardLanguage = isEn ? 'ne' : 'en';
    setLanguage(next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#1E2629] flex flex-col">
      {/* Slim Header */}
      <header className="sticky top-0 z-20 bg-[#FAF9F5]/95 backdrop-blur-sm border-b border-[#E5E9E4]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <Logo variant="emerald" size="sm" />

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleLanguage}
              className="px-2.5 py-1 rounded-full bg-[#EFEFE9] border border-[#DCE2DC] text-[11.5px] font-semibold text-[#1E2629] hover:border-[#075D30]/40 transition-colors"
              aria-label="Toggle language"
            >
              {isEn ? 'EN · ने' : 'ने · EN'}
            </button>
            <Link
              to="/terms"
              className="text-xs font-medium text-[#075D30] hover:underline whitespace-nowrap"
            >
              {isEn ? 'Terms of Service' : 'सेवाका सर्तहरू'}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-10 space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526066] hover:text-[#075D30] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isEn ? 'Back to MediVault AI' : 'MediVault AI मा फर्कनुहोस्'}</span>
        </Link>

        {/* Single Double-Bezel Editorial Hero Sheet */}
        <section className="p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF]">
          <article className="bg-white rounded-[20px] border border-[#E5E9E4] p-5 sm:p-8 space-y-6">
            <header className="space-y-2 pb-5 border-b border-[#ECEFE9]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EAF4EE] text-[#075D30] text-[11px] font-semibold">
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>{isEn ? 'Private by Default · Zero-PHI Isolation' : 'पूर्वनिर्धारित रूपमा गोप्य · Zero-PHI'}</span>
              </span>
              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1E2629]">
                {isEn ? 'Privacy Policy' : 'गोपनीयता नीति'}
              </h1>
              <p className="text-xs sm:text-[13.5px] text-[#526066] leading-relaxed">
                {isEn
                  ? 'How MediVault AI encrypts, isolates, and protects your family health records — in plain language.'
                  : 'MediVault AI ले तपाईं र तपाईंको परिवारको स्वास्थ्य विवरण कसरी इन्क्रिप्ट र सुरक्षित राख्छ भन्ने सरल जानकारी।'}
              </p>
            </header>

            <div className="space-y-5">
              {SECTIONS.map((sec) => (
                <section key={sec.id} className="space-y-1.5">
                  <h2 className="text-sm sm:text-[15.5px] font-semibold text-[#1E2629]">
                    {isEn ? sec.titleEn : sec.titleNe}
                  </h2>
                  <p className="text-xs sm:text-[13.5px] text-[#455359] leading-[1.7]">
                    {isEn ? sec.bodyEn : sec.bodyNe}
                  </p>
                </section>
              ))}
            </div>

            <footer className="pt-5 border-t border-[#ECEFE9] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64737A]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#075D30]" aria-hidden="true" />
                <span>
                  {isEn
                    ? 'AES-256-GCM Encrypted Personal Health Vault'
                    : 'AES-256-GCM इन्क्रिप्टेड व्यक्तिगत हेल्थ भल्ट'}
                </span>
              </span>
              <Link
                to="/terms"
                className="font-semibold text-[#075D30] hover:underline whitespace-nowrap"
              >
                {isEn ? 'Read Terms of Service →' : 'सेवाका सर्तहरू पढ्नुहोस् →'}
              </Link>
            </footer>
          </article>
        </section>
      </main>
    </div>
  );
};

export default PrivacyPolicyPage;
