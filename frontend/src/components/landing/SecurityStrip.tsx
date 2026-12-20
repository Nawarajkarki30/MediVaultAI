import React from 'react';
import { Lock, ShieldCheck, Layers } from 'lucide-react';
import { LandingCopy } from '../../data/landingTranslations';

interface SecurityStripProps {
  security: LandingCopy['securityStrip'];
}

export const SecurityStrip: React.FC<SecurityStripProps> = ({ security }) => {
  const renderAssuranceIcon = (
    id: LandingCopy['securityStrip']['items'][number]['id']
  ) => {
    switch (id) {
      case 'encryption':
      case 'access':
        return <ShieldCheck className="w-[18px] h-[18px] text-[#075D30] stroke-[2]" />;
      case 'sharing':
        return <Layers className="w-[18px] h-[18px] text-[#075D30] stroke-[2]" />;
      case 'nepal':
        return (
          <svg
            viewBox="0 0 24 28"
            className="w-4 h-5 shrink-0"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M3 1.8L20.5 13H9.6L21 25.6H3V1.8Z"
              fill="#DC143C"
              stroke="#003893"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d="M6.3 8.9a2.3 2.3 0 0 0 4.2 0 2.6 2.6 0 0 1-4.2 0Z"
              fill="#FFFFFF"
            />
            <circle cx="8.4" cy="8.1" r="0.9" fill="#FFFFFF" />
            <circle cx="8.8" cy="20.2" r="2.1" fill="#FFFFFF" />
          </svg>
        );
    }
  };

  return (
    <section
      id="security"
      className="pt-2 pb-7 sm:pt-3 sm:pb-9 scroll-mt-20"
      aria-label="Security and Privacy Assurances"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Warm Matte Assurance Strip (Harmonized With #FAF9F5 + #EFEFE9 System) */}
        <div className="rounded-2xl bg-[#F2F4EF] border border-[#E3E7E0] px-4 py-3.5 sm:px-6 lg:px-7">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5 lg:gap-5">
            {/* Left Heading */}
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#DCE2DA] lg:pb-0 lg:border-b-0 lg:border-r lg:border-[#DCE2DA] lg:pr-6 shrink-0">
              <Lock className="w-4 h-4 text-[#075D30] stroke-[2.1] shrink-0" aria-hidden="true" />
              <h2 className="text-[14.5px] sm:text-[15.5px] font-bold text-[#1E2629] leading-tight whitespace-nowrap">
                {security.heading}
              </h2>
            </div>

            {/* 4 Assurance Items (Clean 2x2 mobile grid, 4-col hairline desktop strip) */}
            <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {security.items.map((item, idx) => {
                const isLast = idx === security.items.length - 1;
                return (
                  <div
                    key={item.id}
                    className={`flex items-start sm:items-center gap-2.5 ${
                      !isLast ? 'lg:border-r lg:border-[#DCE2DA] lg:pr-3' : ''
                    }`}
                  >
                    <div aria-hidden="true" className="mt-0.5 sm:mt-0 shrink-0">
                      {renderAssuranceIcon(item.id)}
                    </div>
                    <div className="min-w-0 text-left">
                      <p className="text-[12.5px] sm:text-[13px] font-semibold text-[#1E2629] leading-tight">
                        {item.title}
                      </p>
                      <p className="text-[11px] sm:text-[11.5px] text-[#5D6B72] leading-tight mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
