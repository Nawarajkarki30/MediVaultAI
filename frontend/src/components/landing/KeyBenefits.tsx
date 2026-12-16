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
        return <Folder className="w-6 h-6 text-[#077A45] stroke-[1.9]" />;
      case 'ai':
        return (
          <svg
            viewBox="0 0 28 28"
            className="w-6 h-6 text-[#077A45]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Clean AI Brain + Sparkle matching reference */}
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
            className="w-6 h-6 text-[#077A45]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Bilingual glyph (A / अ) with consistent stroke weight */}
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
        return <Users className="w-6 h-6 text-[#077A45] stroke-[1.9]" />;
    }
  };

  return (
    <section
      id="features"
      className="py-3 sm:py-4 scroll-mt-20"
      aria-label="Core MediVault AI Features"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-5">
          {cards.map((card) => (
            <a
              key={card.id}
              href={card.href}
              className="group bg-white rounded-[18px] p-5 border border-[#E7EDE9] shadow-landing-card hover:shadow-landing-card-hover hover:border-[#CFE2D5] transition-all duration-200 flex items-start gap-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#078353]/50"
            >
              <div
                aria-hidden="true"
                className="w-12 h-12 rounded-[14px] bg-[#EFF7F1] border border-[#DFEFE3] group-hover:bg-[#E7F4EB] transition-colors flex items-center justify-center shrink-0 mt-0.5"
              >
                {renderIcon(card.id)}
              </div>
              <div className="min-w-0">
                <h2 className="text-[15.5px] font-bold text-[#252D31] group-hover:text-[#075D30] transition-colors leading-snug mb-1">
                  {card.title}
                </h2>
                <p className="text-[13px] text-[#53616A] leading-[1.48]">{card.description}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
