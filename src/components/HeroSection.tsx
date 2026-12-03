import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  FileText,
  GraduationCap,
  Headphones,
  Play,
} from 'lucide-react';
import { Container } from './Container';

const BASE_WORDS = ['Timeless', 'Wisdom', 'for', 'the'];

const PHONE_CATEGORIES = [
  { label: 'Books', icon: BookOpen },
  { label: 'Teachings', icon: FileText },
  { label: 'Audio', icon: Headphones },
  { label: 'Courses', icon: GraduationCap },
];

const COVER_SLOTS = ['01', '02', '03'];

export function HeroSection() {
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (
      typeof window === 'undefined' ||
      window.innerWidth < 1024 ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

    setMouseOffset({
      x: Math.max(-10, Math.min(10, nx * 10)),
      y: Math.max(-10, Math.min(10, ny * 10)),
    });
  };

  const handleMouseLeave = () => {
    setMouseOffset({ x: 0, y: 0 });
  };

  return (
    <section
      aria-labelledby="hero-headline"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-[calc(100vh-var(--nav-height))] items-center overflow-hidden bg-[var(--white)] text-[var(--ink)]"
    >
      {/* Decorative soft circles in --mint-tint and 20% --mint cropped at edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="anim-drift-a absolute -right-24 -top-16 h-[320px] w-[320px] sm:h-[420px] sm:w-[420px] rounded-full bg-[var(--mint-tint)]" />
        <div className="anim-drift-b absolute -right-12 -bottom-24 h-[280px] w-[280px] sm:h-[360px] sm:w-[360px] rounded-full bg-[color-mix(in_srgb,var(--mint)_20%,transparent)]" />
        <div className="anim-drift-c hidden sm:block absolute -left-36 -bottom-28 h-[160px] w-[160px] rounded-full bg-[var(--mint-tint)]" />
      </div>

      <Container className="relative z-10 py-10 sm:py-12 lg:py-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-8">
          {/* Left Column: Staggered Rising Headline & Two Side-by-Side Action Cards */}
          <div className="min-w-0 lg:col-span-7">
            <p className="anim-rise-24 inline-flex items-center font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]">
              FOL DIGITAL LIBRARY
            </p>

            <h1
              id="hero-headline"
              className="mt-4 sm:mt-5 max-w-[640px] font-heading text-[clamp(38px,4.4vw,60px)] leading-[1.06] font-bold tracking-[-0.025em] text-[var(--ink)] text-balance"
            >
              {BASE_WORDS.map((word, index) => (
                <span key={word}>
                  <span
                    className="anim-rise-24 inline-block"
                    style={{ animationDelay: `${index * 60}ms` }}
                  >
                    {word}
                  </span>{' '}
                </span>
              ))}
              <span
                className="anim-rise-24 inline-block text-[var(--mint-deep)]"
                style={{ animationDelay: `${BASE_WORDS.length * 60}ms` }}
              >
                Modern
              </span>{' '}
              <span
                className="anim-rise-24 inline-block text-[var(--mint-deep)]"
                style={{ animationDelay: `${(BASE_WORDS.length + 1) * 60}ms` }}
              >
                Mind.
              </span>
            </h1>

            {/* 48px wide, 3px tall mint accent underline under hero headline */}
            <div
              aria-hidden="true"
              className="anim-rise-24 mt-5 h-[3px] w-12 bg-[var(--mint)]"
              style={{ animationDelay: '340ms' }}
            />

            <p
              className="anim-rise-24 mt-5 font-sans text-[17px] sm:text-[19px] font-normal leading-[1.6] text-[var(--ink-soft)] max-w-[490px]"
              style={{ animationDelay: '380ms' }}
            >
              A curated place to read, listen, study and grow.
            </p>

            {/* Two Large White Cards Side by Side */}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 max-w-[580px]">
              <div
                className="anim-rise-24"
                style={{ animationDelay: '440ms' }}
              >
                <Link
                  to="/library"
                  className="brand-card group flex h-full min-h-[132px] flex-col justify-between p-6 text-left active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                >
                  <div>
                    <h2 className="font-heading text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                      Start reading
                    </h2>
                    <p className="mt-1.5 font-sans text-[15px] leading-[1.45] text-[var(--ink-soft)]">
                      Browse books and teachings
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between">
                    <ArrowRight
                      className="h-5 w-5 stroke-[2] text-[var(--mint-deep)] transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-1 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                    <span
                      aria-hidden="true"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--mint-tint)] text-[var(--mint-deep)] transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:bg-[var(--mint)] group-hover:text-[var(--ink)]"
                    >
                      <BookOpen className="h-5 w-5 stroke-[1.75]" />
                    </span>
                  </div>
                </Link>
              </div>

              <div
                className="anim-rise-24"
                style={{ animationDelay: '520ms' }}
              >
                <Link
                  to="/courses"
                  className="brand-card group flex h-full min-h-[132px] flex-col justify-between p-6 text-left active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                >
                  <div>
                    <h2 className="font-heading text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                      Explore courses
                    </h2>
                    <p className="mt-1.5 font-sans text-[15px] leading-[1.45] text-[var(--ink-soft)]">
                      Learn step by step
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between">
                    <ArrowRight
                      className="h-5 w-5 stroke-[2] text-[var(--mint-deep)] transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-1 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                    <span
                      aria-hidden="true"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--mint-tint)] text-[var(--mint-deep)] transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:bg-[var(--mint)] group-hover:text-[var(--ink)]"
                    >
                      <GraduationCap className="h-5 w-5 stroke-[1.75]" />
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Dual Floating Phone Mockups (Ink Bodies, White Screens, Mint Accents) */}
          <div
            className="anim-rise-24 relative flex items-center justify-center lg:col-span-5 lg:justify-end min-w-0"
            style={{ animationDelay: '220ms' }}
          >
            <div className="relative w-full max-w-[310px] sm:max-w-[460px] xl:max-w-[485px] sm:pb-10">
              {/* Secondary Phone Wrapper (24px further right + Desktop Mouse Shift up to 10px) */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -right-6 top-10 z-0 w-[60%] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transform-none"
                style={{
                  transform: `translate3d(${mouseOffset.x}px, ${mouseOffset.y}px, 0)`,
                }}
              >
                <div className="anim-phone-float-offset rounded-[32px] bg-[var(--ink)] p-2 phone-shadow">
                  <div className="mx-auto mb-1.5 h-1 w-12 rounded-full bg-[color-mix(in_srgb,var(--white)_20%,transparent)]" />
                  <div className="rounded-[24px] bg-[var(--white)] p-3.5 text-[var(--ink)]">
                    <div className="flex items-center justify-end gap-3 border-b border-[var(--border-ink)] pb-2.5">
                      <span className="font-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--ink)]">
                        Reader
                      </span>
                      <span className="font-heading text-xs font-bold text-[var(--mint-deep)]">
                        Aa
                      </span>
                    </div>

                    <div className="mt-3 pl-[48%]">
                      <p className="font-sans text-[12px] font-semibold text-[var(--mint-deep)]">
                        Chapter I
                      </p>
                      <p className="mt-1 font-heading text-[15px] font-bold leading-snug text-[var(--ink)]">
                        Reader
                      </p>

                      <div className="mt-3 space-y-2">
                        <div className="h-1.5 w-full rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-11/12 rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-full rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-9/12 rounded-full bg-[var(--border-ink)]" />
                      </div>

                      <div className="mt-3 space-y-2">
                        <div className="h-1.5 w-full rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-10/12 rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-full rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-8/12 rounded-full bg-[var(--border-ink)]" />
                      </div>

                      <div className="mt-3 space-y-2">
                        <div className="h-1.5 w-full rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-10/12 rounded-full bg-[var(--border-ink)]" />
                      </div>
                    </div>

                    <div className="mt-4 border-t border-[var(--border-ink)] pt-3 pl-[48%]">
                      <p className="mb-1.5 font-sans text-[12px] text-[var(--ink-soft)]">
                        Page 14
                      </p>
                      <div className="h-1.5 w-full rounded-full bg-[var(--border-ink)]">
                        <div className="h-1.5 w-1/2 rounded-full bg-[var(--mint)]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Primary Phone (Foreground: Gentle Float 8px over 6s) */}
              <div
                aria-label="FOL Digital Library mobile app preview"
                className="anim-phone-float relative z-10 w-full sm:w-[62%] rounded-[34px] bg-[var(--ink)] p-2.5 phone-shadow"
              >
                <div className="mx-auto mb-2 h-1.5 w-14 rounded-full bg-[color-mix(in_srgb,var(--white)_20%,transparent)]" />
                <div className="rounded-[26px] bg-[var(--white)] p-3.5 sm:p-4 text-[var(--ink)]">
                  {/* App Greeting */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--mint-deep)]">
                        FOL Library
                      </p>
                      <p className="mt-0.5 font-heading text-[17px] font-bold leading-tight text-[var(--ink)]">
                        Welcome back
                      </p>
                    </div>
                    <span className="inline-flex h-8 min-w-[44px] shrink-0 items-center justify-center rounded-full bg-[var(--mint)] px-2.5 font-heading text-[12px] font-bold tracking-[0.06em] text-[var(--ink)]">
                      FOL
                    </span>
                  </div>

                  {/* Featured Teaching Card */}
                  <div className="mt-3 rounded-xl bg-[var(--mint-tint)] p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink)]">
                          Featured Teaching
                        </p>
                        <p className="mt-0.5 font-heading text-[14px] font-bold text-[var(--ink)]">
                          Teaching title
                        </p>
                        <p className="mt-0.5 font-sans text-[12px] text-[var(--ink-soft)]">
                          Audio &amp; Study Notes
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--mint)] text-[var(--ink)]"
                      >
                        <Play className="h-3.5 w-3.5 stroke-[2] ml-0.5" />
                      </span>
                    </div>
                  </div>

                  {/* Four Category Icons inside Phone Mockup */}
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {PHONE_CATEGORIES.map(({ label, icon: Icon }) => (
                      <div
                        key={label}
                        className="flex flex-col items-center gap-1 text-center"
                      >
                        <span className="inline-flex h-9 w-full items-center justify-center rounded-lg bg-[var(--mint-tint)]">
                          <Icon className="h-4 w-4 stroke-[1.75] text-[var(--mint-deep)]" aria-hidden="true" />
                        </span>
                        <span className="font-sans text-[11px] font-semibold leading-tight text-[var(--ink)]">
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Three Placeholder Book-Cover Slots */}
                  <div className="mt-3 border-t border-[var(--border-ink)] pt-3">
                    <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
                      Library Shelf
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {COVER_SLOTS.map((slot) => (
                        <div
                          key={slot}
                          className="aspect-[3/4] rounded-md bg-[var(--mint-tint)] flex items-center justify-center p-1 text-center"
                        >
                          <span className="font-sans text-[11px] font-semibold leading-tight text-[var(--ink)]">
                            Cover coming soon
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
