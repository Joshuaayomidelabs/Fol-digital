import {
  ArrowRight,
  BookOpen,
  FileText,
  GraduationCap,
  Headphones,
  Play,
} from 'lucide-react';
import { Button } from './Button';
import { Container } from './Container';

interface HeroSectionProps {
  onExploreLibrary?: () => void;
  onGetStarted?: () => void;
}

const PHONE_CATEGORIES = [
  { label: 'Books', icon: BookOpen },
  { label: 'Teachings', icon: FileText },
  { label: 'Audio', icon: Headphones },
  { label: 'Courses', icon: GraduationCap },
];

const COVER_SLOTS = ['01', '02', '03'];

export function HeroSection({
  onExploreLibrary,
  onGetStarted,
}: HeroSectionProps) {
  return (
    <section
      aria-labelledby="hero-headline"
      className="relative flex min-h-[calc(100vh-var(--nav-height))] items-center bg-[var(--ink)] text-[var(--cream)]"
    >
      {/* Subtle 6% cream radial glow in the top-left corner */}
      <div
        aria-hidden="true"
        className="hero-top-left-glow pointer-events-none absolute inset-0"
      />

      <Container className="relative z-10 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-8 xl:gap-12">
          {/* Left Column: Editorial Headline & Primary Actions */}
          <div className="min-w-0 lg:col-span-7">
            <span className="fade-in-editorial inline-flex items-center rounded-full border border-[var(--border)] px-4 py-1.5 font-sans text-[12px] font-medium uppercase tracking-[0.22em] text-[var(--muted)]">
              FOL DIGITAL LIBRARY
            </span>

            <h1
              id="hero-headline"
              className="fade-in-editorial fade-in-delay-1 mt-6 font-serif text-[clamp(44px,5vw,74px)] leading-[1.06] font-normal tracking-[-0.01em] text-[var(--cream)]"
            >
              <span className="block lg:whitespace-nowrap">Timeless Wisdom</span>
              <span className="block lg:whitespace-nowrap">
                for the <span className="italic">Modern Mind.</span>
              </span>
            </h1>

            {/* 48px cream accent line under headline */}
            <div
              aria-hidden="true"
              className="fade-in-editorial fade-in-delay-1 mt-6 h-[2px] w-12 bg-[var(--cream)]"
            />

            <p className="fade-in-editorial fade-in-delay-2 mt-6 font-sans text-[17px] sm:text-[18px] leading-[1.65] text-[var(--cream-soft)] max-w-[460px]">
              A curated place to read, listen, study and grow.
            </p>

            {/* Primary & Secondary Pill Buttons */}
            <div className="fade-in-editorial fade-in-delay-3 mt-9 flex w-full flex-col items-stretch gap-3.5 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
              <Button
                variant="primary"
                size="lg"
                onClick={onExploreLibrary}
                className="w-full min-h-[48px] sm:w-auto"
              >
                <span>Explore the Library</span>
                <ArrowRight className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={onGetStarted}
                className="w-full min-h-[48px] sm:w-auto"
              >
                Get Started
              </Button>
            </div>
          </div>

          {/* Right Column: Bright Cream-Screen Phones in Surface Bodies */}
          <div className="fade-in-editorial fade-in-delay-2 relative flex items-center justify-center lg:col-span-5 lg:justify-end min-w-0">
            <div className="relative w-full max-w-[335px] sm:max-w-[520px] xl:max-w-[540px] lg:pb-16">
              {/* Secondary Phone (Recessed Reader screen, clearly visible with no clipped words) */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute right-0 top-20 z-0 w-[62%] rounded-[36px] border border-[var(--border)] bg-[var(--surface)] p-2.5 phone-shadow"
              >
                <div className="mx-auto mb-2 h-1.5 w-14 rounded-full bg-[var(--border)]" />
                <div className="rounded-[28px] bg-[var(--cream)] p-4 text-[var(--ink)]">
                  {/* Reader Top Bar aligned in unobstructed right side */}
                  <div className="flex items-center justify-end gap-3 border-b border-[color-mix(in_srgb,var(--ink)_14%,transparent)] pb-3">
                    <span className="font-sans text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--ink)]">
                      Reader
                    </span>
                    <span className="font-serif text-sm text-[color-mix(in_srgb,var(--ink)_75%,transparent)]">
                      Aa
                    </span>
                  </div>

                  {/* Reader Screen Content positioned cleanly in visible right column */}
                  <div className="mt-4 pl-[48%]">
                    <p className="font-sans text-[12px] font-medium text-[color-mix(in_srgb,var(--ink)_75%,transparent)]">
                      Chapter I
                    </p>
                    <p className="mt-1 font-serif text-[18px] leading-snug text-[var(--ink)]">
                      Reader
                    </p>

                    <div className="mt-4 space-y-2.5">
                      <div className="h-2 w-full rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
                      <div className="h-2 w-11/12 rounded-full bg-[color-mix(in_srgb,var(--ink)_15%,transparent)]" />
                      <div className="h-2 w-full rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
                      <div className="h-2 w-9/12 rounded-full bg-[color-mix(in_srgb,var(--ink)_15%,transparent)]" />
                    </div>

                    <div className="mt-4 space-y-2.5">
                      <div className="h-2 w-full rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
                      <div className="h-2 w-10/12 rounded-full bg-[color-mix(in_srgb,var(--ink)_15%,transparent)]" />
                      <div className="h-2 w-full rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
                      <div className="h-2 w-8/12 rounded-full bg-[color-mix(in_srgb,var(--ink)_15%,transparent)]" />
                    </div>

                    <div className="mt-4 space-y-2.5">
                      <div className="h-2 w-full rounded-full bg-[color-mix(in_srgb,var(--ink)_20%,transparent)]" />
                      <div className="h-2 w-10/12 rounded-full bg-[color-mix(in_srgb,var(--ink)_15%,transparent)]" />
                    </div>
                  </div>

                  {/* Unobstructed Bottom Progress */}
                  <div className="mt-6 border-t border-[color-mix(in_srgb,var(--ink)_14%,transparent)] pt-3.5 pl-[48%]">
                    <p className="mb-2 font-sans text-[12px] text-[color-mix(in_srgb,var(--ink)_75%,transparent)]">
                      Page 14
                    </p>
                    <div className="h-1.5 w-full rounded-full bg-[color-mix(in_srgb,var(--ink)_15%,transparent)]">
                      <div className="h-1.5 w-1/2 rounded-full bg-[var(--ink)]" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Primary Phone (Foreground: Bright Cream App Home Screen) */}
              <div
                aria-label="FOL Digital Library mobile app preview"
                className="relative z-10 w-full sm:w-[64%] rounded-[38px] border border-[var(--border)] bg-[var(--surface)] p-3 phone-shadow"
              >
                <div className="mx-auto mb-2.5 h-1.5 w-16 rounded-full bg-[var(--border)]" />
                <div className="rounded-[28px] bg-[var(--cream)] p-4 sm:p-5 text-[var(--ink)]">
                  {/* App Greeting */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-sans text-[12px] font-medium uppercase tracking-[0.14em] text-[color-mix(in_srgb,var(--ink)_75%,transparent)]">
                        FOL Library
                      </p>
                      <p className="mt-1 font-serif text-[20px] leading-tight text-[var(--ink)]">
                        Welcome back
                      </p>
                    </div>
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--ink)_18%,transparent)] bg-[var(--cream-soft)]">
                      <BookOpen className="h-4 w-4 stroke-[1.5] text-[var(--ink)]" aria-hidden="true" />
                    </span>
                  </div>

                  {/* Featured Teaching Card */}
                  <div className="mt-4 rounded-xl border border-[color-mix(in_srgb,var(--ink)_14%,transparent)] bg-[var(--cream-soft)] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-sans text-[12px] font-medium uppercase tracking-[0.12em] text-[color-mix(in_srgb,var(--ink)_75%,transparent)]">
                          Featured Teaching
                        </p>
                        <p className="mt-1 truncate font-serif text-[16px] text-[var(--ink)]">
                          Teaching Placeholder
                        </p>
                        <p className="mt-0.5 font-sans text-[12px] text-[color-mix(in_srgb,var(--ink)_75%,transparent)]">
                          Audio &amp; Study Notes
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--cream)]"
                      >
                        <Play className="h-4 w-4 stroke-[1.75] ml-0.5" />
                      </span>
                    </div>
                  </div>

                  {/* Four Category Icons inside Phone Mockup */}
                  <div className="mt-4 grid grid-cols-4 gap-2">
                    {PHONE_CATEGORIES.map(({ label, icon: Icon }) => (
                      <div
                        key={label}
                        className="flex flex-col items-center gap-1.5 text-center"
                      >
                        <span className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-[color-mix(in_srgb,var(--ink)_14%,transparent)] bg-[var(--cream-soft)]">
                          <Icon className="h-4 w-4 stroke-[1.5] text-[var(--ink)]" aria-hidden="true" />
                        </span>
                        <span className="font-sans text-[12px] font-medium leading-tight text-[var(--ink)]">
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Three Placeholder Book-Cover Slots */}
                  <div className="mt-4 border-t border-[color-mix(in_srgb,var(--ink)_14%,transparent)] pt-4">
                    <p className="font-sans text-[12px] font-medium uppercase tracking-[0.12em] text-[color-mix(in_srgb,var(--ink)_75%,transparent)]">
                      Library Shelf
                    </p>
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {COVER_SLOTS.map((slot) => (
                        <div
                          key={slot}
                          className="aspect-[3/4] rounded-md border border-[color-mix(in_srgb,var(--ink)_16%,transparent)] bg-[var(--cream-soft)] flex items-center justify-center p-1.5 text-center"
                        >
                          <span className="font-sans text-[12px] font-medium leading-snug text-[var(--ink)]">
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
