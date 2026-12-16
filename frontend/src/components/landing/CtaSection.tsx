import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LayoutDashboard } from 'lucide-react';
import { AuthContext } from '../../contexts/AuthContext';
import { LandingCopy } from '../../data/landingTranslations';

interface CtaSectionProps {
  copy: LandingCopy['cta'];
}

export const CtaSection: React.FC<CtaSectionProps> = ({ copy }) => {
  const auth = useContext(AuthContext);
  const isAuthenticated = Boolean(auth?.isAuthenticated && auth?.user);
  const dashboardPath =
    auth?.user?.role === 'FAMILY_MEMBER' ? '/family/shared-with-me' : '/patient/dashboard';

  return (
    <section className="py-14 sm:py-20 bg-[#FEFDFB]" aria-label="Call to Action">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="rounded-[20px] bg-gradient-to-br from-[#075D30] via-[#06522A] to-[#054422] text-white p-8 sm:p-10 lg:p-12 shadow-[0_14px_32px_-12px_rgba(7,93,48,0.24)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl text-left space-y-2.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {copy.heading}
            </h2>
            <p className="text-sm sm:text-base text-[#D9EDE1] leading-relaxed">{copy.body}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 shrink-0">
            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                className="rounded-full bg-white hover:bg-[#F1F8F3] text-[#075D30] font-bold text-[15px] px-7 py-3.5 min-h-[48px] inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>{copy.primaryAuthed}</span>
              </Link>
            ) : (
              <Link
                to="/auth/register"
                className="rounded-full bg-white hover:bg-[#F1F8F3] text-[#075D30] font-bold text-[15px] px-7 py-3.5 min-h-[48px] inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <span>{copy.primary}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <a
              href="#how-it-works"
              className="rounded-full border border-white/35 hover:bg-white/10 text-white font-semibold text-[15px] px-6 py-3.5 min-h-[48px] inline-flex items-center justify-center transition-colors"
            >
              {copy.secondary}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
