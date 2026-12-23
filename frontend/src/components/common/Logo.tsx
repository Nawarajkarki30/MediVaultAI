import React, { useId } from 'react';
import { Link } from 'react-router-dom';

interface LogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showLink?: boolean;
  variant?: 'default' | 'emerald';
  tagline?: string;
  iconOnly?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  showLink = true,
  variant = 'default',
  tagline,
  iconOnly = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const leftGradId = `mv-emerald-left-${uid}`;
  const rightGradId = `mv-emerald-right-${uid}`;
  const iconSizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
  };

  const textSizeClasses = {
    xs: 'text-[15px]',
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  const iconInnerClasses = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const emeraldShieldDimensions = {
    xs: 'w-6 h-7',
    sm: 'w-7 h-8',
    md: 'w-8 h-9',
    lg: 'w-10 h-11',
  };

  const content =
    variant === 'emerald' ? (
      <div className={`inline-flex items-center gap-2.5 select-none group ${className}`}>
        {/* Faceted Emerald Shield + Medical Cross matching reference */}
        <svg
          viewBox="0 0 36 40"
          className={`${emeraldShieldDimensions[size]} flex-shrink-0 drop-shadow-[0_2px_4px_rgba(7,93,48,0.22)] transition-transform duration-200 group-hover:scale-[1.03]`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={leftGradId} x1="4" y1="2" x2="20" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1DB968" />
              <stop offset="100%" stopColor="#0A7C45" />
            </linearGradient>
            <linearGradient id={rightGradId} x1="18" y1="2" x2="34" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#129955" />
              <stop offset="100%" stopColor="#065D30" />
            </linearGradient>
          </defs>
          {/* Full Shield Base */}
          <path
            d="M18 2.2L4.2 8.2v11.1c0 8.9 5.85 16.85 13.8 19.3 7.95-2.45 13.8-10.4 13.8-19.3V8.2L18 2.2z"
            fill={`url(#${leftGradId})`}
          />
          {/* Right Shield Facet for subtle depth */}
          <path
            d="M18 2.2v36.4c7.95-2.45 13.8-10.4 13.8-19.3V8.2L18 2.2z"
            fill={`url(#${rightGradId})`}
          />
          {/* Crisp Medical Cross */}
          <path
            d="M15.6 12.2c0-.66.54-1.2 1.2-1.2h2.4c.66 0 1.2.54 1.2 1.2v4.4h4.4c.66 0 1.2.54 1.2 1.2v2.4c0 .66-.54 1.2-1.2 1.2h-4.4v4.4c0 .66-.54 1.2-1.2 1.2h-2.4c-.66 0-1.2-.54-1.2-1.2v-4.4h-4.4c-.66 0-1.2-.54-1.2-1.2v-2.4c0-.66.54-1.2 1.2-1.2h4.4v-4.4z"
            fill="#FFFFFF"
          />
        </svg>

        {/* Wordmark: MediVault AI */}
        {iconOnly ? (
          <span className="sr-only">MediVault AI</span>
        ) : (
          <span
            className={`font-extrabold tracking-[-0.02em] text-[#252D31] whitespace-nowrap ${textSizeClasses[size]}`}
          >
            MediVault <span className="text-[#078353]">AI</span>
          </span>
        )}

        {tagline && (
          <>
            <span
              aria-hidden="true"
              className="hidden min-[1360px]:inline-block h-5 w-px bg-[#D7E0DA] mx-1.5"
            />
            <span className="hidden min-[1360px]:inline-block text-[13px] font-normal text-[#53616A] whitespace-nowrap">
              {tagline}
            </span>
          </>
        )}
      </div>
    ) : (
      <div className={`inline-flex items-center gap-2.5 select-none group ${className}`}>
        {/* Default Blue Shield + Medical Cross for authenticated screens */}
        <div
          className={`${iconSizeClasses[size]} bg-gradient-to-br from-brand-500 to-brand-600 rounded-xl flex items-center justify-center text-white shadow-sm shadow-brand-500/25 ring-1 ring-inset ring-white/20 flex-shrink-0 transition-transform duration-200 group-hover:scale-105`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            className={iconInnerClasses[size]}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 2.6L4.75 5.75v5.35c0 4.88 3.1 9.22 7.25 10.55 4.15-1.33 7.25-5.67 7.25-10.55V5.75L12 2.6z"
              fill="white"
              fillOpacity="0.16"
              stroke="white"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path
              d="M11.1 8.4a.9.9 0 0 1 1.8 0v2.2h2.2a.9.9 0 1 1 0 1.8h-2.2v2.2a.9.9 0 1 1-1.8 0v-2.2H8.9a.9.9 0 1 1 0-1.8h2.2V8.4z"
              fill="white"
            />
          </svg>
        </div>

        <span className={`font-bold tracking-tight text-brand-navy ${textSizeClasses[size]}`}>
          MediVault <span className="text-brand-500 font-extrabold">AI</span>
        </span>
      </div>
    );

  if (showLink) {
    return (
      <Link
        to="/"
        className={`rounded-lg inline-block ${
          variant === 'emerald'
            ? 'focus-visible:outline-[#078353]'
            : 'focus-visible:outline-brand-500'
        }`}
        aria-label="MediVault AI Homepage"
      >
        {content}
      </Link>
    );
  }

  return content;
};
