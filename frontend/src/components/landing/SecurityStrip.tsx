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
        return <ShieldCheck className="w-5 h-5 text-[#077A45] stroke-[2]" />;
      case 'sharing':
        return <Layers className="w-5 h-5 text-[#077A45] stroke-[2]" />;
      case 'nepal':
        return (
          <svg
            viewBox="0 0 24 28"
            className="w-5 h-6 shrink-0"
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
        <div className="rounded-[18px] bg-[#ECF5EE] border border-[#D7E9DC] px-5 py-3.5 sm:px-6 lg:px-7">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Left Heading */}
            <div className="flex items-center gap-3 lg:border-r lg:border-[#CBE0D0] lg:pr-6 shrink-0">
              <div
                aria-hidden="true"
                className="w-9 h-9 rounded-xl bg-white/85 border border-[#CFE4D5] flex items-center justify-center shrink-0"
              >
                <Lock className="w-4 h-4 text-[#076839] stroke-[2.2]" />
              </div>
              <h2 className="text-[15.5px] sm:text-[16.5px] font-extrabold text-[#075D30] leading-tight whitespace-nowrap">
                {security.heading}
              </h2>
            </div>

            {/* 4 Assurance Items (Compact 2x2 grid on mobile, 4-col bar on desktop) */}
            <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 lg:gap-4">
              {security.items.map((item, idx) => {
                const isLast = idx === security.items.length - 1;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2.5 p-2.5 sm:p-0 rounded-xl sm:rounded-none bg-white/60 sm:bg-transparent border border-[#D6E8DB]/80 sm:border-0 ${
                      !isLast ? 'lg:border-r lg:border-[#CBE0D0] lg:pr-3' : ''
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="w-8 h-8 rounded-lg bg-white/90 sm:bg-white/80 border border-[#D4E7DA] flex items-center justify-center shrink-0"
                    >
                      {renderAssuranceIcon(item.id)}
                    </div>
                    <div className="min-w-0 text-left">
                      <p className="text-[12.5px] sm:text-[13px] font-bold text-[#252D31] leading-tight">
                        {item.title}
                      </p>
                      <p className="text-[11px] sm:text-[11.5px] text-[#53616A] leading-tight mt-0.5">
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
