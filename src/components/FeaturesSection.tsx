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
import { useInViewOnce } from '../hooks/useInViewOnce';
import { Button } from './Button';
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
  const [sectionRef, isVisible] = useInViewOnce<HTMLElement>(0.15);

  return (
    <section
      ref={sectionRef}
      id="features"
      aria-labelledby="features-heading"
      className="relative scroll-mt-[var(--nav-height)] overflow-hidden bg-[var(--yellow)] text-[var(--ink)]"
    >
      {/* Decorative overlapping circles and quarter-circles drifting slowly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="anim-drift-a absolute -left-24 top-12 h-[260px] w-[260px] rounded-tr-[140px] rounded-br-[140px] bg-[var(--yellow-mid)]" />
        <div className="anim-drift-b absolute -left-12 -bottom-24 h-[280px] w-[280px] rounded-full bg-[var(--amber)] opacity-80" />
      </div>

      <Container className="relative z-10 py-16 sm:py-20 lg:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-12 xl:gap-14">
          {/* Right Column on Desktop / First on Mobile: Editorial Copy, 2x2 Feature Cards & CTA */}
          <div className="order-1 lg:order-2 lg:col-span-6 min-w-0">
            <div
              className={`reveal-fade-up-28 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
              }`}
            >
              <p className="font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]">
                FEATURES
              </p>

              <h2
                id="features-heading"
                className="mt-4 font-heading text-[2rem] leading-[1.08] sm:text-[2.5rem] lg:text-[2.85rem] font-extrabold tracking-[-0.03em] text-[var(--ink)] text-balance"
              >
                Built for the way you read and learn.
              </h2>

              <p className="mt-4 font-sans text-[16px] sm:text-[17px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_85%,transparent)] max-w-[490px]">
                Read, listen and study in one calm place, designed to help you return to it every day.
              </p>
            </div>

            {/* 2x2 Grid of Feature Cards popping in sequentially (scale 0.96 to 1) */}
            <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-4">
              {FEATURES_LIST.map(({ title, icon: Icon }, index) => (
                <div
                  key={title}
                  className={`reveal-pop-96 ${
                    isVisible
                      ? 'opacity-100 scale-100'
                      : 'opacity-0 scale-[0.96]'
                  }`}
                  style={{
                    transitionDelay: isVisible ? `${(index + 1) * 80}ms` : '0ms',
                  }}
                >
                  <div className="brand-card flex h-full min-w-0 flex-col items-start gap-3.5 p-4 sm:p-5">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--yellow)] text-[var(--ink)]"
                    >
                      <Icon className="h-[18px] w-[18px] stroke-[1.75]" />
                    </span>

                    <h3 className="font-heading text-[16px] sm:text-[18px] font-bold leading-snug tracking-[-0.02em] text-[var(--ink)]">
                      {title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>

            {/* Primary Dark Pill CTA */}
            <div
              className={`mt-8 reveal-fade-up-28 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
              }`}
              style={{ transitionDelay: isVisible ? '320ms' : '0ms' }}
            >
              <Button variant="primary" size="lg" to="/library">
                <span>Explore the Library</span>
                <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {/* Left Column on Desktop / Second on Mobile: Two Side-by-Side Phones Sliding In (40px) */}
          <div
            aria-hidden="true"
            className="order-2 lg:order-1 lg:col-span-6 min-w-0"
          >
            <div className="relative mx-auto max-w-[520px]">
              {/* Decorative white circle (~120px) partly cropped at top-right edge behind the phones */}
              <div className="anim-drift-c pointer-events-none absolute -right-4 -top-6 sm:-right-7 sm:-top-7 z-0 h-[120px] w-[120px] rounded-full bg-[var(--white)]" />

              <div className="relative z-10 grid grid-cols-2 items-start gap-2.5 sm:gap-5">
                {/* Left Phone: Slides in 40px from left with fade */}
                <div
                  className={`reveal-slide-x-40 w-full rounded-[24px] sm:rounded-[32px] bg-[var(--ink)] p-1.5 sm:p-2.5 phone-shadow ${
                    isVisible
                      ? 'opacity-100 translate-x-0'
                      : 'opacity-0 -translate-x-10'
                  }`}
                >
                  <div className="mx-auto mb-1.5 sm:mb-2 h-1 sm:h-1.5 w-10 sm:w-12 rounded-full bg-[color-mix(in_srgb,var(--white)_20%,transparent)]" />
                  <div className="rounded-[18px] sm:rounded-[24px] bg-[var(--white)] p-2.5 sm:p-3.5 text-[var(--ink)]">
                    {/* Greeting Header */}
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="min-w-0">
                        <p className="font-sans text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-soft)] truncate">
                          FOL Library
                        </p>
                        <p className="mt-0.5 font-heading text-[12px] sm:text-[15px] font-bold leading-tight text-[var(--ink)] truncate">
                          Good morning
                        </p>
                      </div>
                      <span className="inline-flex h-6 sm:h-7 min-w-[44px] shrink-0 items-center justify-center rounded-full bg-[var(--ink)] px-2 font-heading text-[11px] font-extrabold tracking-[0.06em] text-[var(--white)]">
                        FOL
                      </span>
                    </div>

                    {/* Search Field */}
                    <div className="mt-2.5 sm:mt-3 flex items-center gap-1.5 sm:gap-2 rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-2 sm:px-2.5 py-1.5">
                      <Search className="h-3 w-3 shrink-0 stroke-[1.75] text-[var(--ink-soft)]" />
                      <span className="truncate font-sans text-[10px] sm:text-[11px] text-[var(--ink-soft)]">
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
                          <span className="inline-flex h-7 sm:h-8 w-full items-center justify-center rounded-lg bg-[var(--yellow)]">
                            <Icon className="h-3.5 w-3.5 stroke-[1.75] text-[var(--ink)]" />
                          </span>
                          <span className="font-sans text-[9px] sm:text-[10px] font-semibold leading-tight text-[var(--ink)]">
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Three Cover Coming Soon Slots */}
                    <div className="mt-2.5 sm:mt-3 border-t border-[var(--border-ink)] pt-2.5 sm:pt-3">
                      <p className="font-sans text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
                        Shelf
                      </p>
                      <div className="mt-1.5 sm:mt-2 grid grid-cols-3 gap-1 sm:gap-1.5">
                        {MINI_COVER_SLOTS.map((slot) => (
                          <div
                            key={slot}
                            className="aspect-[3/4] rounded-[5px] sm:rounded-md bg-[var(--yellow)] flex items-center justify-center p-0.5 sm:p-1 text-center"
                          >
                            <span className="font-sans text-[8.5px] sm:text-[10px] font-semibold leading-[1.15] text-[var(--ink)]">
                              Cover coming soon
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Phone: Slides in 40px from right with fade */}
                <div
                  className={`reveal-slide-x-40 mt-6 sm:mt-8 w-full rounded-[24px] sm:rounded-[32px] bg-[var(--ink)] p-1.5 sm:p-2.5 phone-shadow ${
                    isVisible
                      ? 'opacity-100 translate-x-0'
                      : 'opacity-0 translate-x-10'
                  }`}
                  style={{ transitionDelay: isVisible ? '100ms' : '0ms' }}
                >
                  <div className="mx-auto mb-1.5 sm:mb-2 h-1 sm:h-1.5 w-10 sm:w-12 rounded-full bg-[color-mix(in_srgb,var(--white)_20%,transparent)]" />
                  <div className="rounded-[18px] sm:rounded-[24px] bg-[var(--white)] p-2.5 sm:p-3.5 text-[var(--ink)]">
                    {/* Reader Top Bar */}
                    <div className="flex items-center justify-between border-b border-[var(--border-ink)] pb-2">
                      <span className="font-sans text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink)]">
                        Reader
                      </span>
                      <span className="font-heading text-[10px] sm:text-xs font-bold text-[var(--ink-soft)]">
                        Aa
                      </span>
                    </div>

                    {/* Chapter Heading & Text Lines */}
                    <div className="mt-2.5 sm:mt-3">
                      <p className="font-sans text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                        Chapter I
                      </p>
                      <p className="mt-0.5 font-heading text-[12px] sm:text-[15px] font-bold leading-snug text-[var(--ink)]">
                        Chapter title
                      </p>

                      <div className="mt-2.5 sm:mt-3 space-y-1.5 sm:space-y-2">
                        <div className="h-1.5 w-full rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-11/12 rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-full rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-9/12 rounded-full bg-[var(--border-ink)]" />
                      </div>

                      <div className="mt-2.5 sm:mt-3 space-y-1.5 sm:space-y-2">
                        <div className="h-1.5 w-full rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-10/12 rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-full rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-8/12 rounded-full bg-[var(--border-ink)]" />
                      </div>

                      <div className="mt-2.5 sm:mt-3 space-y-1.5 sm:space-y-2">
                        <div className="h-1.5 w-full rounded-full bg-[var(--border-ink)]" />
                        <div className="h-1.5 w-10/12 rounded-full bg-[var(--border-ink)]" />
                      </div>
                    </div>

                    {/* Reading Progress Bar */}
                    <div className="mt-3 sm:mt-4 border-t border-[var(--border-ink)] pt-2.5 sm:pt-3">
                      <p className="mb-1.5 font-sans text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
                        Reading Progress
                      </p>
                      <div className="h-1.5 w-full rounded-full bg-[var(--border-ink)]">
                        <div className="h-1.5 w-3/5 rounded-full bg-[var(--ink)]" />
                      </div>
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
