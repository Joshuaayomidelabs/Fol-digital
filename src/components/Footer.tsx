import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import folWhiteLogo from '../assets/fol-logo-transparent.png';
import { SOCIAL_LINKS, SUPPORT_EMAIL, type SocialLinks } from '../config/site';

interface SocialPlatform {
  key: keyof SocialLinks;
  label: string;
  icon: ReactNode;
}

const SOCIAL_PLATFORMS: SocialPlatform[] = [
  {
    key: 'x',
    label: 'X',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 4l16 16" />
        <path d="M20 4L4 20" />
      </svg>
    ),
  },
  {
    key: 'tiktok',
    label: 'TikTok',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
      </svg>
    ),
  },
  {
    key: 'instagram',
    label: 'Instagram',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    key: 'youtube',
    label: 'YouTube',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2.5" y="5" width="19" height="14" rx="4" />
        <polygon points="10 9.5 15.5 12 10 14.5 10 9.5" />
      </svg>
    ),
  },
];

const linkClassName =
  'inline-flex w-fit items-center font-sans text-[1rem] leading-[1.45] text-[rgba(255,255,255,0.75)] transition-colors duration-200 hover:text-[var(--mint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint)]';

const socialBoxBaseClass =
  'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[rgba(255,255,255,0.2)] bg-[rgba(255,255,255,0.06)] text-[var(--white)]';

export function Footer() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isDashboard = pathname.startsWith('/dashboard');

  const scrollToHomeSection = (sectionId: string) => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const behavior = prefersReducedMotion ? 'auto' : 'smooth';

    const performScroll = () => {
      const target = document.getElementById(sectionId);
      target?.scrollIntoView({ behavior });
    };

    if (pathname === '/') {
      performScroll();
    } else {
      navigate('/');
      window.setTimeout(performScroll, 80);
    }
  };

  return (
    <footer
      className="relative overflow-x-hidden text-[var(--white)]"
      style={{
        background:
          'linear-gradient(180deg, color-mix(in srgb, var(--mint-deep) 28%, var(--ink)) 0%, var(--ink) 100%)',
      }}
    >
      {/* Decorative curved SVG lines + soft --mint glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Top-left curved SVG line */}
        <svg
          width="420"
          height="320"
          viewBox="0 0 420 320"
          fill="none"
          className="absolute -left-16 -top-12 h-[260px] w-[360px] sm:h-[320px] sm:w-[420px]"
        >
          <path
            d="M-40 280C55 245 145 155 190 40C208 -6 226 -30 250 -45"
            stroke="var(--mint)"
            strokeOpacity="0.16"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M-20 310C90 265 180 175 235 55"
            stroke="var(--mint)"
            strokeOpacity="0.12"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>

        {/* Bottom-right soft --mint glow (12%) */}
        <div
          className="absolute -bottom-28 -right-24 h-[420px] w-[420px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, color-mix(in srgb, var(--mint) 12%, transparent) 0%, transparent 70%)',
          }}
        />

        {/* Bottom-right curved SVG line */}
        <svg
          width="520"
          height="320"
          viewBox="0 0 520 320"
          fill="none"
          className="absolute -bottom-10 -right-14 h-[240px] w-[420px] sm:h-[320px] sm:w-[520px]"
        >
          <path
            d="M20 320C140 245 265 170 435 120C485 105 520 92 560 72"
            stroke="var(--mint)"
            strokeOpacity="0.16"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M90 330C215 265 340 200 540 155"
            stroke="var(--mint)"
            strokeOpacity="0.12"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div
        className={`relative z-10 mx-auto w-full max-w-[1240px] px-5 ${
          isDashboard
            ? 'pt-8 pb-[calc(88px+env(safe-area-inset-bottom))] md:pt-16 md:pb-12'
            : 'pt-12 pb-10 sm:pt-16 sm:pb-12'
        } sm:px-8`}
      >
        {/* 1. Closing CTA Banner (hidden on /dashboard routes) */}
        {!isDashboard && (
          <Link
            to="/library"
            aria-label="Explore the library"
            className="footer-cta-banner group block rounded-[28px] px-[24px] py-[28px] text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--ink)] lg:px-[48px] lg:py-[40px]"
            style={{
              background:
                'linear-gradient(100deg, var(--mint) 0%, color-mix(in srgb, var(--mint) 65%, white) 100%)',
            }}
          >
            <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
              <h2 className="shrink-0 font-heading text-[clamp(1.75rem,3.4vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)]">
                Let&apos;s Explore
                <br />
                The Library Together
              </h2>

              <div
                aria-hidden="true"
                className="hidden h-[68px] w-px shrink-0 bg-[rgba(14,13,28,0.25)] lg:block"
              />

              <p className="max-w-[360px] font-sans text-[1.0625rem] leading-[1.55] text-[rgba(14,13,28,0.85)]">
                Discover books, courses and resources for growth, leadership and
                purposeful living.
              </p>

              <span
                aria-hidden="true"
                className="footer-cta-square inline-flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-[18px] border-[1.5px] border-[var(--ink)] text-[var(--ink)]"
              >
                <ArrowUpRight className="footer-cta-arrow h-7 w-7 stroke-[2]" />
              </span>
            </div>
          </Link>
        )}

        {/* 2. Main Footer */}
        <div
          className={`${
            isDashboard ? 'gap-y-8 ' : 'mt-16 gap-y-10 '
          }grid grid-cols-1 md:gap-y-12 lg:grid-cols-[32%_1px_1fr] lg:items-start lg:gap-x-10`}
        >
          {/* Brand Column */}
          <div>
            <Link
              to="/"
              aria-label="FOL Digital Library — Home"
              className="inline-flex w-fit items-center focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--mint)]"
            >
              <img
                src={folWhiteLogo}
                alt="FOL Digital Library"
                width={844}
                height={445}
                loading="lazy"
                decoding="async"
                className="h-auto w-[200px] select-none object-contain"
              />
            </Link>

            <p className="mt-4 max-w-[280px] font-sans text-[1rem] leading-[1.6] text-[rgba(255,255,255,0.7)]">
              Timeless wisdom for the modern mind.
            </p>

            <div className="mt-6 flex flex-nowrap items-center justify-start gap-3">
              {SOCIAL_PLATFORMS.map((platform) => {
                const url = SOCIAL_LINKS[platform.key].trim();

                if (url.length > 0) {
                  return (
                    <a
                      key={platform.key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`FOL on ${platform.label}`}
                      className={`${socialBoxBaseClass} opacity-100 transition-colors duration-200 hover:border-[var(--mint)] hover:text-[var(--mint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint)]`}
                    >
                      {platform.icon}
                    </a>
                  );
                }

                return (
                  <span
                    key={platform.key}
                    aria-hidden="true"
                    className={`${socialBoxBaseClass} cursor-default opacity-[0.45]`}
                  >
                    {platform.icon}
                  </span>
                );
              })}
            </div>
          </div>

          {/* 1px Vertical Divider (desktop only) */}
          <div
            aria-hidden="true"
            className="hidden h-full min-h-[180px] w-px bg-[rgba(255,255,255,0.12)] lg:block"
          />

          {/* 3 Link Columns (mobile: 2-column grid with 3rd wrapping full width; tablet & desktop: 3 equal columns) */}
          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3"
          >
            {/* Column 1: Explore */}
            <div>
              <h3 className="font-heading text-[1rem] font-bold leading-none text-[var(--white)]">
                Explore
              </h3>
              <div
                aria-hidden="true"
                className="mt-2.5 h-[3px] w-[28px] rounded-full bg-[var(--mint)]"
              />
              <ul className="mt-5 flex flex-col gap-[10px]">
                <li>
                  <Link to="/" className={linkClassName}>
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/library" className={linkClassName}>
                    Library
                  </Link>
                </li>
                <li>
                  <Link to="/books" className={linkClassName}>
                    Books
                  </Link>
                </li>
                <li>
                  <Link to="/media" className={linkClassName}>
                    Media
                  </Link>
                </li>
                <li>
                  <Link to="/courses" className={linkClassName}>
                    Courses
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 2: About */}
            <div>
              <h3 className="font-heading text-[1rem] font-bold leading-none text-[var(--white)]">
                About
              </h3>
              <div
                aria-hidden="true"
                className="mt-2.5 h-[3px] w-[28px] rounded-full bg-[var(--mint)]"
              />
              <ul className="mt-5 flex flex-col gap-[10px]">
                <li>
                  <Link to="/about" className={linkClassName}>
                    About
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToHomeSection('meet-the-guide')}
                    className={`${linkClassName} cursor-pointer bg-transparent p-0 text-left`}
                  >
                    Meet the Guide
                  </button>
                </li>
                <li>
                  <Link to="/mentorship" className={linkClassName}>
                    Mentorship
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Support (full width below 2 columns on mobile, 3rd column on tablet/desktop) */}
            <div className="col-span-2 md:col-span-1">
              <h3 className="font-heading text-[1rem] font-bold leading-none text-[var(--white)]">
                Support
              </h3>
              <div
                aria-hidden="true"
                className="mt-2.5 h-[3px] w-[28px] rounded-full bg-[var(--mint)]"
              />
              <ul className="mt-5 flex flex-col gap-[10px]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToHomeSection('faq')}
                    className={`${linkClassName} cursor-pointer bg-transparent p-0 text-left`}
                  >
                    FAQs
                  </button>
                </li>
                <li>
                  <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClassName}>
                    Email support
                  </a>
                </li>
                <li>
                  <Link to="/delete-account" className={linkClassName}>
                    Delete account
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        {/* 3. Bottom Bar */}
        <div
          className={`${
            isDashboard ? 'mt-8 md:mt-14 ' : 'mt-14 '
          }flex flex-col gap-[12px] border-t border-[rgba(255,255,255,0.12)] pt-6 font-sans text-[0.875rem] text-[rgba(255,255,255,0.65)] sm:flex-row sm:items-center sm:justify-between`}
        >
          <p>
            © {new Date().getFullYear()} FOL Digital Library. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <Link
              to="/terms"
              className="transition-colors duration-200 hover:text-[var(--mint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint)]"
            >
              Terms of Use
            </Link>
            <Link
              to="/privacy"
              className="transition-colors duration-200 hover:text-[var(--mint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint)]"
            >
              Privacy Policy
            </Link>
            <Link
              to="/delete-account"
              className="transition-colors duration-200 hover:text-[var(--mint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint)]"
            >
              Delete account
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
