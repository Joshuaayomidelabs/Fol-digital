import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Headphones,
  Heart,
  PenLine,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Container } from './Container';

const FEATURES_LIST = [
  {
    title: 'Continue Reading',
    icon: BookOpen,
  },
  {
    title: 'Save Favorites',
    icon: Heart,
  },
  {
    title: 'Study Journal',
    icon: PenLine,
  },
  {
    title: 'Secure Account',
    icon: ShieldCheck,
  },
];

const MINI_CATEGORIES = [
  { label: 'Books', icon: BookOpen },
  { label: 'Audio', icon: Headphones },
  { label: 'Courses', icon: GraduationCap },
];

const MINI_COVER_SLOTS = ['01', '02', '03'];

export function FeaturesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    );
  });

  useEffect(() => {
    if (isVisible) return;
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <section
      ref={sectionRef}
      id="features"
      aria-labelledby="features-heading"
      className="scroll-mt-[var(--nav-height)] overflow-x-clip bg-[var(--cream)] text-[var(--ink)]"
    >
      <Container
        className={`py-16 sm:py-20 lg:py-28 transition-opacity duration-[550ms] ease-[var(--ease-editorial)] motion-reduce:transition-none motion-reduce:opacity-100 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-12 xl:gap-14">
          {/* Right Column on Desktop / First on Mobile: Editorial Copy, 2x2 Feature Cards & CTA */}
          <div className="order-1 lg:order-2 lg:col-span-6 min-w-0">
            <p className="font-sans text-[12px] font-medium uppercase tracking-[0.22em] text-[color-mix(in_srgb,var(--ink)_60%,transparent)]">
              FEATURES
            </p>

            <h2
              id="features-heading"
              className="mt-4 font-serif text-[2rem] leading-[1.12] sm:text-[2.5rem] lg:text-[2.85rem] font-normal tracking-[-0.01em] text-[var(--ink)] text-balance"
            >
              Built for the way you read and learn.
            </h2>

            <p className="mt-4 font-sans text-[16px] sm:text-[17px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_80%,transparent)] max-w-[490px]">
              Read, listen and study in one calm place, designed to help you return to it every day.
            </p>

            {/* 2x2 Grid of Feature Cards */}
            <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-4">
              {FEATURES_LIST.map(({ title, icon: Icon }) => (
                <div
                  key={title}
                  className="feature-light-card flex min-w-0 flex-col items-start gap-3.5 rounded-[16px] p-4 sm:p-5"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--cream-soft)] text-[var(--ink)]"
                  >
                    <Icon className="h-[18px] w-[18px] stroke-[1.5]" />
                  </span>

                  <h3 className="font-serif text-[17px] sm:text-[19px] font-normal leading-snug tracking-[-0.01em] text-[var(--ink)]">
                    {title}
                  </h3>
                </div>
              ))}
            </div>

            {/* Primary Dark Pill CTA */}
            <div className="mt-8">
              <Link
                to="/library"
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[var(--ink)] border border-[var(--ink)] px-7 py-3 font-sans text-sm font-medium tracking-[0.02em] text-[var(--cream)] whitespace-nowrap shrink-0 transition-colors duration-[180ms] ease-[var(--ease-editorial)] hover:bg-[color-mix(in_srgb,var(--ink)_88%,transparent)] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
              >
                <span>Explore the Library</span>
                <ArrowRight className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Left Column on Desktop / Second on Mobile: Two Side-by-Side CSS Phone Mockups */}
          <div
            aria-hidden="true"
            className="order-2 lg:order-1 lg:col-span-6 min-w-0"
          >
            <div className="mx-auto grid max-w-[520px] grid-cols-2 items-start gap-2.5 sm:gap-5">
              {/* Left Phone: Library Screen */}
              <div className="w-full rounded-[24px] sm:rounded-[32px] bg-[var(--ink)] p-1.5 sm:p-2.5 feature-phone-shadow">
                <div className="mx-auto mb-1.5 sm:mb-2 h-1 sm:h-1.5 w-10 sm:w-12 rounded-full bg-[color-mix(in_srgb,var(--cream)_20%,transparent)]" />
                <div className="rounded-[18px] sm:rounded-[24px] bg-[var(--cream)] p-2.5 sm:p-3.5 text-[var(--ink)]">
                  {/* Greeting Header (no photos of people) */}
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="min-w-0">
                      <p className="font-sans text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.14em] text-[color-mix(in_srgb,var(--ink)_70%,transparent)] truncate">
                        FOL Library
                      </p>
                      <p className="mt-0.5 font-serif text-[13px] sm:text-[16px] leading-tight text-[var(--ink)] truncate">
                        Good morning
                      </p>
                    </div>
                    <img
                      src="/assets/aistudio/fol-logo-transparent_fdd00e78.png"
                      alt=""
                      className="mt-0.5 h-4 sm:h-5 w-auto shrink-0 object-contain brightness-0 select-none"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Search Field */}
                  <div className="mt-2.5 sm:mt-3 flex items-center gap-1.5 sm:gap-2 rounded-full border border-[color-mix(in_srgb,var(--ink)_14%,transparent)] bg-[var(--cream-soft)] px-2 sm:px-2.5 py-1.5">
                    <Search className="h-3 w-3 shrink-0 stroke-[1.75] text-[color-mix(in_srgb,var(--ink)_65%,transparent)]" />
                    <span className="truncate font-sans text-[10px] sm:text-[11px] text-[color-mix(in_srgb,var(--ink)_65%,transparent)]">
                      Search library...
                    </span>
                  </div>

                  {/* Three Category Icons */}
                  <div className="mt-2.5 sm:mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
                    {MINI_CATEGORIES.map(({ label, icon: Icon }) => (
                      <div
                        key={label}
                        className="flex flex-col items-center gap-1 text-center"
                      >
                        <span className="inline-flex h-7 sm:h-8 w-full items-center justify-center rounded-lg border border-[color-mix(in_srgb,var(--ink)_12%,transparent)] bg-[var(--cream-soft)]">
                          <Icon className="h-3.5 w-3.5 stroke-[1.5] text-[var(--ink)]" />
                        </span>
                        <span className="font-sans text-[9px] sm:text-[10px] font-medium leading-tight text-[var(--ink)]">
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Three Cover Coming Soon Slots */}
                  <div className="mt-2.5 sm:mt-3 border-t border-[color-mix(in_srgb,var(--ink)_12%,transparent)] pt-2.5 sm:pt-3">
                    <p className="font-sans text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.12em] text-[color-mix(in_srgb,var(--ink)_70%,transparent)]">
                      Shelf
                    </p>
                    <div className="mt-1.5 sm:mt-2 grid grid-cols-3 gap-1 sm:gap-1.5">
                      {MINI_COVER_SLOTS.map((slot) => (
                        <div
                          key={slot}
                          className="aspect-[3/4] rounded-[5px] sm:rounded-md border border-[color-mix(in_srgb,var(--ink)_14%,transparent)] bg-[var(--cream-soft)] flex items-center justify-center p-0.5 sm:p-1 text-center"
                        >
                          <span className="font-sans text-[8.5px] sm:text-[10px] font-medium leading-[1.15] text-[var(--ink)]">
                            Cover coming soon
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Phone: Reader Screen (placed slightly lower than the left) */}
              <div className="mt-6 sm:mt-8 w-full rounded-[24px] sm:rounded-[32px] bg-[var(--ink)] p-1.5 sm:p-2.5 feature-phone-shadow">
                <div className="mx-auto mb-1.5 sm:mb-2 h-1 sm:h-1.5 w-10 sm:w-12 rounded-full bg-[color-mix(in_srgb,var(--cream)_20%,transparent)]" />
                <div className="rounded-[18px] sm:rounded-[24px] bg-[var(--cream)] p-2.5 sm:p-3.5 text-[var(--ink)]">
                  {/* Reader Top Bar */}
                  <div className="flex items-center justify-between border-b border-[color-mix(in_srgb,var(--ink)_12%,transparent)] pb-2">
                    <span className="font-sans text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--ink)]">
                      Reader
                    </span>
                    <span className="font-serif text-[11px] sm:text-xs text-[color-mix(in_srgb,var(--ink)_75%,transparent)]">
                      Aa
                    </span>
                  </div>

                  {/* Chapter Heading & Text Lines */}
                  <div className="mt-2.5 sm:mt-3">
                    <p className="font-sans text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.14em] text-[color-mix(in_srgb,var(--ink)_65%,transparent)]">
                      Chapter I
                    </p>
                    <p className="mt-0.5 font-serif text-[13px] sm:text-[16px] leading-snug text-[var(--ink)]">
                      Chapter title
                    </p>

                    <div className="mt-2.5 sm:mt-3 space-y-1.5 sm:space-y-2">
                      <div className="h-1.5 w-full rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
                      <div className="h-1.5 w-11/12 rounded-full bg-[color-mix(in_srgb,var(--ink)_15%,transparent)]" />
                      <div className="h-1.5 w-full rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
                      <div className="h-1.5 w-9/12 rounded-full bg-[color-mix(in_srgb,var(--ink)_15%,transparent)]" />
                    </div>

                    <div className="mt-2.5 sm:mt-3 space-y-1.5 sm:space-y-2">
                      <div className="h-1.5 w-full rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
                      <div className="h-1.5 w-10/12 rounded-full bg-[color-mix(in_srgb,var(--ink)_15%,transparent)]" />
                      <div className="h-1.5 w-full rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
                      <div className="h-1.5 w-8/12 rounded-full bg-[color-mix(in_srgb,var(--ink)_15%,transparent)]" />
                    </div>

                    <div className="mt-2.5 sm:mt-3 space-y-1.5 sm:space-y-2">
                      <div className="h-1.5 w-full rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
                      <div className="h-1.5 w-10/12 rounded-full bg-[color-mix(in_srgb,var(--ink)_15%,transparent)]" />
                    </div>
                  </div>

                  {/* Reading Progress Bar */}
                  <div className="mt-3 sm:mt-4 border-t border-[color-mix(in_srgb,var(--ink)_12%,transparent)] pt-2.5 sm:pt-3">
                    <p className="mb-1.5 font-sans text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.12em] text-[color-mix(in_srgb,var(--ink)_70%,transparent)]">
                      Reading Progress
                    </p>
                    <div className="h-1.5 w-full rounded-full bg-[color-mix(in_srgb,var(--ink)_15%,transparent)]">
                      <div className="h-1.5 w-3/5 rounded-full bg-[var(--ink)]" />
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
