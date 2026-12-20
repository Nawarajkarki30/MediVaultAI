import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';
import { LandingCopy } from '../../data/landingTranslations';

interface FooterProps {
  copy: LandingCopy['footer'];
  navCopy: LandingCopy['nav'];
  onOpenPolicy?: (type: 'privacy' | 'terms') => void;
}

export const Footer: React.FC<FooterProps> = ({ copy, navCopy, onOpenPolicy }) => {
  const currentYear = new Date().getFullYear();

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      className="bg-[#F3F5F1] border-t border-[#E4E9E3] text-[#1E2629]"
      aria-label="Site Footer"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-14">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 mb-10">
          {/* Brand Summary (Clean Prose, No Status Pill Clutter) */}
          <div className="col-span-2 lg:col-span-5 text-left space-y-3.5">
            <Logo variant="emerald" size="md" />
            <p className="text-[13.5px] sm:text-sm text-[#53616A] max-w-md leading-[1.65]">
              {copy.description}
            </p>
          </div>

          {/* Column 1: Navigate */}
          <div className="col-span-1 lg:col-span-2 text-left space-y-3">
            <h3 className="text-xs font-semibold text-[#252D31] tracking-wide">
              {copy.colNav}
            </h3>
            <ul className="space-y-2 text-sm text-[#53616A]">
              <li>
                <a href="#home" className="hover:text-[#075D30] transition-colors">
                  {navCopy.home}
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-[#075D30] transition-colors">
                  {navCopy.features}
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-[#075D30] transition-colors">
                  {navCopy.howItWorks}
                </a>
              </li>
              <li>
                <a href="#security" className="hover:text-[#075D30] transition-colors">
                  {navCopy.security}
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#075D30] transition-colors">
                  {navCopy.about}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: Capabilities */}
          <div className="col-span-1 lg:col-span-3 text-left space-y-3">
            <h3 className="text-xs font-semibold text-[#252D31] tracking-wide">
              {copy.colCapabilities}
            </h3>
            <ul className="space-y-2 text-sm text-[#53616A]">
              {copy.capabilities.map((item) => (
                <li key={item.label}>
                  <a href={item.href} className="hover:text-[#075D30] transition-colors">
                    {item.label}
                  </a>
                  {item.note && (
                    <span className="text-xs text-[#78878E] ml-1.5">({item.note})</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Account & Legal */}
          <div className="col-span-2 sm:col-span-1 lg:col-span-2 text-left space-y-3">
            <h3 className="text-xs font-semibold text-[#252D31] tracking-wide">
              {copy.colLegal}
            </h3>
            <ul className="space-y-2 text-sm text-[#53616A]">
              <li>
                <Link to="/auth/login" className="hover:text-[#075D30] transition-colors">
                  {copy.signIn}
                </Link>
              </li>
              <li>
                <Link to="/auth/register" className="hover:text-[#075D30] transition-colors">
                  {copy.createAccount}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy?.('privacy')}
                  className="text-left hover:text-[#075D30] transition-colors cursor-pointer"
                >
                  {copy.privacyPolicy}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy?.('terms')}
                  className="text-left hover:text-[#075D30] transition-colors cursor-pointer"
                >
                  {copy.termsOfService}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Calm Plain-Text Medical Disclaimer */}
        <div className="border-t border-[#E8EFEA] pt-6 pb-5 text-left">
          <p className="text-xs text-[#64737B] leading-relaxed max-w-5xl">
            <strong className="font-semibold text-[#3C484E]">{copy.disclaimerStrong}</strong>{' '}
            {copy.disclaimerBody}
          </p>
        </div>

        {/* Bottom Copyright & Back to Top */}
        <div className="border-t border-[#EEF3EF] pt-5 flex flex-col sm:flex-row items-center justify-between text-xs text-[#64737B] gap-3">
          <p>
            &copy; {currentYear} {copy.copyright}
          </p>
          <button
            type="button"
            onClick={handleBackToTop}
            className="text-[#53616A] hover:text-[#075D30] font-medium transition-colors cursor-pointer"
          >
            {copy.backToTop}
          </button>
        </div>
      </div>
    </footer>
  );
};
