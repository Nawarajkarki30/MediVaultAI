import React, { useState, useEffect, useRef, useContext } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  ArrowRight,
  LayoutDashboard,
  LogOut,
  Globe,
  ChevronDown,
  Check,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { AuthContext } from '../../contexts/AuthContext';
import {
  LANDING_TRANSLATIONS,
  LandingLanguage,
} from '../../data/landingTranslations';

interface NavbarProps {
  variant?: 'landing' | 'auth';
  language?: LandingLanguage;
  onLanguageChange?: (lang: LandingLanguage) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  variant = 'landing',
  language = 'en',
  onLanguageChange,
}) => {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = Boolean(auth?.isAuthenticated && auth?.user);
  const dashboardPath =
    auth?.user?.role === 'FAMILY_MEMBER' ? '/family/shared-with-me' : '/patient/dashboard';

  const [isScrolled, setIsScrolled] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState<string>('#home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const langTriggerRef = useRef<HTMLButtonElement>(null);
  const langOptionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const copy = LANDING_TRANSLATIONS[language];
  const isAuthVariant = variant === 'auth';

  const landingNavItems = [
    { id: '#home', label: copy.nav.home, href: '#home' },
    { id: '#features', label: copy.nav.features, href: '#features' },
    { id: '#how-it-works', label: copy.nav.howItWorks, href: '#how-it-works' },
    { id: '#security', label: copy.nav.security, href: '#security' },
    { id: '#about', label: copy.nav.about, href: '#about' },
  ];

  const resolveHref = (anchorHref: string) =>
    location.pathname === '/' ? anchorHref : `/${anchorHref}`;

  // Scroll tracking for sticky header treatment and active section underline (in true DOM order)
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);

      if (location.pathname !== '/' || isAuthVariant) return;

      if (window.scrollY < 24) {
        setActiveAnchor('#home');
        return;
      }

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 48
      ) {
        setActiveAnchor('#about');
        return;
      }

      // Reverse visual order on the page: Hero (#home) -> Features (#features) -> Security (#security) -> How It Works (#how-it-works) -> About (#about)
      const orderedSectionIds = ['about', 'how-it-works', 'security', 'features', 'home'];
      const activationLine = 148;
      for (const id of orderedSectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= activationLine) {
          setActiveAnchor(`#${id}`);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname, isAuthVariant]);

  // Close language dropdown on outside click or Escape
  useEffect(() => {
    if (!isLangMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        langDropdownRef.current &&
        !langDropdownRef.current.contains(event.target as Node)
      ) {
        setIsLangMenuOpen(false);
      }
    };

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsLangMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isLangMenuOpen]);

  // Focus management, Tab trap, and Escape dismissal when mobile drawer is open
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Esc') {
        event.preventDefault();
        setIsMobileMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key === 'Tab' && mobileMenuRef.current) {
        const focusable = Array.from(
          mobileMenuRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const handleLogout = async () => {
    setIsMobileMenuOpen(false);
    if (auth?.logout) {
      await auth.logout();
    }
    navigate('/auth/login', { replace: true });
  };

  // Unified Warm Ivory + Deep Emerald Public & Auth Header
  const mobileDrawer =
    isMobileMenuOpen && typeof document !== 'undefined'
      ? createPortal(
          <div className="lg:hidden landing-theme">
            <div
              className="fixed inset-0 z-40 bg-[#1B2620]/40 backdrop-blur-sm animate-fade-in"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div
              ref={mobileMenuRef}
              className="fixed top-0 right-0 bottom-0 z-50 h-dvh min-h-screen w-[84%] max-w-sm bg-[#FAF9F5] p-6 shadow-2xl flex flex-col justify-between overflow-y-auto border-l border-[#E4E9E4]"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation"
            >
              <div>
                {/* Drawer Header */}
                <div className="flex items-center justify-between pb-5 border-b border-[#E5EBE7]">
                  <Logo variant="emerald" size="sm" />
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      menuButtonRef.current?.focus();
                    }}
                    className="p-2 text-[#53616A] hover:text-[#252D31] rounded-full hover:bg-[#EAF5EC] min-h-[44px] min-w-[44px] flex items-center justify-center"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Drawer Links */}
                <nav className="flex flex-col gap-1 pt-5" aria-label="Mobile Menu Links">
                  {landingNavItems.map((item) => {
                    const isCurrent = activeAnchor === item.id;
                    return (
                      <a
                        key={item.id}
                        href={resolveHref(item.href)}
                        onClick={() => {
                          setActiveAnchor(item.id);
                          setIsMobileMenuOpen(false);
                        }}
                        className={`px-4 py-3 text-[15px] rounded-xl transition-colors min-h-[44px] flex items-center justify-between ${
                          isCurrent
                            ? 'bg-[#EAF5EC] text-[#075D30] font-semibold'
                            : 'text-[#252D31] font-medium hover:bg-[#F2F7F3] hover:text-[#075D30]'
                        }`}
                      >
                        <span>{item.label}</span>
                      </a>
                    );
                  })}
                </nav>

                {/* Mobile Language Switcher */}
                {onLanguageChange && (
                  <div className="mt-6 pt-5 border-t border-[#E5EBE7]">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#53616A] mb-2.5 px-1">
                      Language / भाषा
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onLanguageChange('en')}
                        className={`py-2.5 px-3 rounded-full text-xs font-semibold border min-h-[42px] transition-colors ${
                          language === 'en'
                            ? 'bg-[#EAF5EC] border-[#078353] text-[#075D30]'
                            : 'bg-white border-[#D7E0DA] text-[#53616A]'
                        }`}
                      >
                        English (EN)
                      </button>
                      <button
                        type="button"
                        onClick={() => onLanguageChange('ne')}
                        className={`py-2.5 px-3 rounded-full text-xs font-semibold border min-h-[42px] transition-colors ${
                          language === 'ne'
                            ? 'bg-[#EAF5EC] border-[#078353] text-[#075D30]'
                            : 'bg-white border-[#D7E0DA] text-[#53616A]'
                        }`}
                      >
                        नेपाली (NP)
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Auth Actions */}
              <div className="pt-5 border-t border-[#E5EBE7] flex flex-col gap-3">
                {isAuthenticated ? (
                  <>
                    <Link
                      to={dashboardPath}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-sm py-3 px-5 min-h-[46px] flex items-center justify-center gap-2 shadow-[0_1px_2px_rgba(6,40,22,0.2)] transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>{copy.nav.dashboard}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full rounded-xl border border-[#D4DDD7] bg-white text-[#1E2629] font-semibold text-sm py-3 px-5 min-h-[46px] flex items-center justify-center gap-2 hover:bg-[#F3F6F2] transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{copy.nav.logOut}</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/auth/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full rounded-xl border border-[#D4DDD7] bg-white text-[#1E2629] font-semibold text-sm py-3 px-5 min-h-[46px] flex items-center justify-center hover:bg-[#F3F6F2] transition-colors"
                    >
                      {copy.nav.logIn}
                    </Link>
                    <Link
                      to="/auth/register"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full rounded-xl bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-sm py-3 px-5 min-h-[46px] flex items-center justify-center gap-2 shadow-[0_1px_2px_rgba(6,40,22,0.2)] transition-colors"
                    >
                      <span>{copy.nav.createAccount}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 relative ${
          isScrolled
            ? 'py-2 border-b border-[#E5EAE5] shadow-[0_1px_10px_rgba(14,38,24,0.03)]'
            : 'py-2.5 lg:py-3.5 border-b border-transparent'
        }`}
      >
        {/* Dedicated background layer so fixed-position portal/children are never trapped */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 -z-10 transition-all duration-200 ${
            isScrolled ? 'bg-[#FAF9F5]/95 backdrop-blur-md' : 'bg-[#FAF9F5]/90 backdrop-blur-sm'
          }`}
        />

        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <nav className="flex items-center justify-between gap-4" aria-label="Main Navigation">
            {/* Left: Brand Logo + Personal Health Companion Tagline */}
            <div className="flex-shrink-0">
              <Logo variant="emerald" size="md" tagline={copy.tagline} />
            </div>

            {/* Center: Horizontal Navigation Links */}
            <div className="hidden lg:flex items-center gap-5 xl:gap-8">
              {landingNavItems.map((item) => {
                const isActive = !isAuthVariant && activeAnchor === item.id;
                return (
                  <a
                    key={item.id}
                    href={resolveHref(item.href)}
                    onClick={() => {
                      if (!isAuthVariant) setActiveAnchor(item.id);
                    }}
                    className={`relative py-2 text-[14.5px] transition-colors whitespace-nowrap min-h-[40px] inline-flex items-center ${
                      isActive
                        ? 'text-[#075D30] font-semibold'
                        : 'text-[#2B3438] hover:text-[#075D30] font-medium'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0.5 left-0 right-0 h-[2.5px] rounded-full bg-[#076839]"
                      />
                    )}
                  </a>
                );
              })}
            </div>

            {/* Right: EN / NP Language Selector (Landing) + Log In + Create Free Account */}
            <div className="hidden lg:flex items-center gap-2.5 xl:gap-3 shrink-0">
              {/* Language Selector Pill (Only shown when onLanguageChange is provided) */}
              {onLanguageChange && (
                <div ref={langDropdownRef} className="relative">
                  <button
                    ref={langTriggerRef}
                    type="button"
                    onClick={() => {
                      setIsLangMenuOpen((prev) => !prev);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        setIsLangMenuOpen(true);
                        requestAnimationFrame(() => {
                          const targetIdx = language === 'ne' ? 1 : 0;
                          langOptionRefs.current[targetIdx]?.focus();
                        });
                      }
                    }}
                  aria-haspopup="listbox"
                  aria-expanded={isLangMenuOpen}
                  aria-label={copy.nav.languageLabel}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE3DE] bg-white hover:border-[#B6C7BD] px-3 py-1.5 text-[12.5px] font-semibold text-[#1E2629] transition-colors min-h-[38px]"
                >
                  <Globe className="w-3.5 h-3.5 text-[#5A686F]" />
                  <span>
                    <span className={language === 'en' ? 'text-[#075D30] font-bold' : 'text-[#6A787F]'}>
                      EN
                    </span>
                    <span className="text-[#A0ACA6] mx-1">·</span>
                    <span className={language === 'ne' ? 'text-[#075D30] font-bold' : 'text-[#6A787F]'}>
                      ने
                    </span>
                  </span>
                  <ChevronDown className="w-3 h-3 text-[#6A787F]" />
                </button>

                {isLangMenuOpen && (
                  <div
                    role="listbox"
                    aria-label={copy.nav.languageLabel}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        langOptionRefs.current[1]?.focus();
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        langOptionRefs.current[0]?.focus();
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        setIsLangMenuOpen(false);
                        langTriggerRef.current?.focus();
                      }
                    }}
                    className="absolute right-0 mt-2 w-44 rounded-2xl bg-white border border-[#DCE5DF] shadow-lg py-1.5 z-50"
                  >
                    <button
                      ref={(el) => {
                        langOptionRefs.current[0] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={language === 'en'}
                      onClick={() => {
                        onLanguageChange('en');
                        setIsLangMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                        language === 'en'
                          ? 'bg-[#EAF5EC] text-[#075D30]'
                          : 'text-[#252D31] hover:bg-[#F5F9F6]'
                      }`}
                    >
                      <span>English (EN)</span>
                      {language === 'en' && <Check className="w-3.5 h-3.5 text-[#076839]" />}
                    </button>
                    <button
                      ref={(el) => {
                        langOptionRefs.current[1] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={language === 'ne'}
                      onClick={() => {
                        onLanguageChange('ne');
                        setIsLangMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                        language === 'ne'
                          ? 'bg-[#EAF5EC] text-[#075D30]'
                          : 'text-[#252D31] hover:bg-[#F5F9F6]'
                      }`}
                    >
                      <span>नेपाली (NP)</span>
                      {language === 'ne' && <Check className="w-3.5 h-3.5 text-[#076839]" />}
                    </button>
                  </div>
                )}
              </div>
              )}

              {isAuthenticated ? (
                <>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-full border border-[#D4DDD7] bg-white hover:bg-[#F2F6F3] text-[#1E2629] font-semibold text-[13.5px] px-4 py-2 min-h-[38px] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{copy.nav.logOut}</span>
                  </button>
                  <Link
                    to={dashboardPath}
                    className="rounded-full bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-[13.5px] px-5 py-2 min-h-[38px] shadow-[0_1px_2px_rgba(6,40,22,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] inline-flex items-center gap-1.5 transition-all whitespace-nowrap"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>{copy.nav.dashboard}</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/auth/login"
                    className="rounded-full border border-[#D4DDD7] bg-white hover:bg-[#F2F6F3] text-[#1E2629] font-semibold text-[13.5px] px-4 py-2 min-h-[38px] inline-flex items-center justify-center transition-colors whitespace-nowrap"
                  >
                    {copy.nav.logIn}
                  </Link>
                  <Link
                    to="/auth/register"
                    className="rounded-full bg-[#075D30] hover:bg-[#054A26] text-white font-semibold text-[13.5px] px-5 py-2 min-h-[38px] shadow-[0_1px_2px_rgba(6,40,22,0.2),inset_0_1px_0_rgba(255,255,255,0.14)] inline-flex items-center justify-center transition-all whitespace-nowrap"
                  >
                    {copy.nav.createAccount}
                  </Link>
                </>
              )}
            </div>

            {/* Mobile & Tablet Menu Toggle */}
            <div className="flex items-center gap-1.5 lg:hidden">
              {onLanguageChange && (
                <button
                  type="button"
                  onClick={() => onLanguageChange(language === 'en' ? 'ne' : 'en')}
                  aria-label={copy.nav.languageLabel}
                  className="inline-flex items-center gap-1 rounded-full bg-[#EFEFE9] hover:bg-[#E5E8E2] px-3 py-1.5 text-[12px] font-semibold text-[#1E2629] min-h-[34px] transition-colors"
                >
                  <span className={language === 'en' ? 'text-[#075D30] font-bold' : 'text-[#68767D]'}>
                    EN
                  </span>
                  <span className="text-[#9AA6A0]">·</span>
                  <span className={language === 'ne' ? 'text-[#075D30] font-bold' : 'text-[#68767D]'}>
                    ने
                  </span>
                </button>
              )}
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 text-[#252D31] hover:text-[#075D30] rounded-full hover:bg-[#EAF5EC] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center focus:outline-none focus-visible:outline-2 focus-visible:outline-[#078353]"
                aria-expanded={isMobileMenuOpen}
                aria-label={isMobileMenuOpen ? 'Close main menu' : 'Open main menu'}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </nav>
        </div>
      </header>

      {mobileDrawer}
    </>
  );
};
