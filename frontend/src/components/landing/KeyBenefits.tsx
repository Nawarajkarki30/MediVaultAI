import React from 'react';
import { Folder, Users } from 'lucide-react';
import { LandingCopy } from '../../data/landingTranslations';

interface KeyBenefitsProps {
  cards: LandingCopy['featureCards'];
}

export const KeyBenefits: React.FC<KeyBenefitsProps> = ({ cards }) => {
  const renderIcon = (id: LandingCopy['featureCards'][number]['id']) => {
    switch (id) {
      case 'vault':
        return <Folder className="w-5 h-5 text-[#075D30] stroke-[1.9]" />;
      case 'ai':
        return (
          <svg
            viewBox="0 0 28 28"
            className="w-5 h-5 text-[#075D30]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M13 7.5a3.5 3.5 0 0 0-6.6 1.5A3.5 3.5 0 0 0 5 15.2a3.5 3.5 0 0 0 2.4 5.8A3.2 3.2 0 0 0 13 20v-12.5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M13 7.5a3.5 3.5 0 0 1 6.6 1.5 3.5 3.5 0 0 1 1.4 6.2 3.5 3.5 0 0 1-2.4 5.8A3.2 3.2 0 0 1 13 20v-12.5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M22.5 4.2v3.6M20.7 6h3.6"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        );
      case 'bilingual':
        return (
          <svg
            viewBox="0 0 28 28"
            className="w-5 h-5 text-[#075D30]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <text
              x="2"
              y="13.5"
              fill="currentColor"
              fontSize="11.5"
              fontWeight="700"
              fontFamily="Inter, sans-serif"
            >
              A
            </text>
            <line
              x1="15.5"
              y1="6"
              x2="10.5"
              y2="22"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <text
              x="14.5"
              y="22.5"
              fill="currentColor"
              fontSize="12"
              fontWeight="700"
              fontFamily="Noto Sans Devanagari, Inter, sans-serif"
            >
              अ
            </text>
          </svg>
        );
      case 'family':
        return <Users className="w-5 h-5 text-[#075D30] stroke-[1.9]" />;
    }
  };

  return (
    <section
      id="features"
      className="py-3 sm:py-4 scroll-mt-20"
      aria-label="Core MediVault AI Features"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Unified Crisp Hairline Feature Strip (Zero Fuzzy-Shadow Mint-Icon-Box SaaS Clutter) */}
        <div className="bg-white rounded-2xl border border-[#E5E9E4] overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#ECEFE9]">
          {cards.map((card, idx) => (
            <a
              key={card.id}
              href={card.href}
              className={`group p-4 sm:p-5 hover:bg-[#FAFBF9] transition-colors flex items-start gap-3.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#078353]/50 ${
                idx >= 2 ? 'sm:border-t lg:border-t-0 border-[#ECEFE9]' : ''
              } ${idx % 2 === 1 ? 'sm:border-l lg:border-l-0 border-[#ECEFE9]' : ''}`}
            >
              <div
                aria-hidden="true"
                className="mt-0.5 text-[#075D30] shrink-0 transition-transform duration-200 group-hover:scale-105"
              >
                {renderIcon(card.id)}
              </div>
              <div className="min-w-0">
                <h2 className="text-[14.5px] sm:text-[15px] font-bold text-[#1E2629] group-hover:text-[#075D30] transition-colors leading-snug mb-0.5">
                  {card.title}
                </h2>
                <p className="text-[12.5px] sm:text-[13px] text-[#5D6B72] leading-[1.48]">
                  {card.description}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
