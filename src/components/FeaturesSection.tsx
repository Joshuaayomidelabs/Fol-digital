import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Headphones,
  Heart,
  Home,
  PenLine,
  PlayCircle,
  Search,
  User,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import coverBeNotConformed from '../assets/covers/cover-be-not-conformed.webp';
import coverLeadershipWithPurpose from '../assets/covers/cover-leadership-with-purpose.webp';
import coverWordOfFaith from '../assets/covers/cover-word-of-faith.webp';
import folDarkLogo from '../assets/fol-logo-dark-transparent.png';
import { useAuth } from '../context/AuthContext';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { PhoneFrame } from './PhoneFrame';

interface FeatureItem {
  title: string;
  description: string;
  icon: typeof BookOpen;
  to: string;
}

const FEATURES_LIST: FeatureItem[] = [
  {
    title: 'Continue Reading',
    description: 'Pick up from where you last stopped.',
    icon: BookOpen,
    to: '/dashboard#continue-reading',
  },
  {
    title: 'Save Favorites',
    description: 'Keep your favourite resources close.',
    icon: Heart,
    to: '/dashboard/saved',
  },
  {
    title: 'Study Journal',
    description: 'Capture reflections and key insights.',
    icon: PenLine,
    to: '/dashboard/journal',
  },
  {
    title: 'Growth Journey',
    description: 'Take short quizzes, earn points and rise from Learner to Mentor.',
    icon: Award,
    to: '/dashboard#learning-journey',
  },
];

const PHONE_CATEGORIES = [
  { label: 'Books', icon: BookOpen },
  { label: 'Audio', icon: Headphones },
  { label: 'Courses', icon: GraduationCap },
];

const FEATURED_COVERS = [
  { src: coverBeNotConformed, width: 496, height: 800 },
  { src: coverLeadershipWithPurpose, width: 530, height: 800 },
  { src: coverWordOfFaith, width: 478, height: 800 },
];

const READER_SKELETON_LINES = [
  'w-full',
  'w-[92%]',
  'w-[96%]',
  'w-[84%]',
  'w-[68%]',
  'w-full',
  'w-[90%]',
  'w-[95%]',
  'w-[78%]',
  'w-[60%]',
];

export function FeaturesSection() {
  const [sectionRef, isVisible] = useInViewOnce<HTMLElement>(0.15);
  const { user } = useAuth();

  return (
    <section
      ref={sectionRef}
      id="features"
      aria-labelledby="features-heading"
      className="relative scroll-mt-[var(--nav-height)] overflow-x-hidden bg-[var(--page)] text-[var(--ink)]"
    >
      <div className="mx-auto w-full max-w-[1240px] px-5 py-16 sm:px-8 sm:py-20 lg:py-28">
        <div className="grid grid-cols-1 items-center gap-12 min-[900px]:grid-cols-[45%_55%] min-[900px]:gap-8 lg:gap-12">
          {/* Left Column (First on Mobile): Two Overlapping React/CSS Phones */}
          <div className="flex min-w-0 justify-center">
            <div
              role="img"
              aria-label="Preview of the FOL Digital Library on a phone"
              className="relative flex items-center justify-center"
            >
              {/* Two soft organic --mint-tint blobs behind the phones */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-10 bottom-8 h-[240px] w-[240px] rounded-[58%_42%_64%_36%/48%_56%_44%_52%] bg-[var(--mint-tint)] opacity-75 sm:-left-12 sm:h-[280px] sm:w-[280px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 top-2 h-[200px] w-[200px] rounded-[42%_58%_46%_54%/60%_40%_60%_40%] bg-[var(--mint-tint)] opacity-80 sm:-right-6 sm:h-[240px] sm:w-[240px]"
              />

              {/* Responsive scaled stage matching 416x592 desktop canvas */}
              <div
                aria-hidden="true"
                className="relative z-10 h-[438px] w-[308px] min-[375px]:h-[462px] min-[375px]:w-[325px] sm:h-[503px] sm:w-[354px] min-[900px]:h-[503px] min-[900px]:w-[354px] min-[1140px]:h-[592px] min-[1140px]:w-[416px]"
              >
                <div className="h-[592px] w-[416px] origin-top-left scale-[0.74] min-[375px]:scale-[0.78] sm:scale-[0.85] min-[900px]:scale-[0.85] min-[1140px]:scale-100">
                  {/* Back Phone (Reader Screen): behind to the right, 48px higher, tilted 7deg clockwise, 90% brightness */}
                  <div className="features-phone-float-back absolute bottom-[48px] left-[134px] z-10">
                    <PhoneFrame variant="back" className="rotate-[7deg]">
                      {/* Reader Top Row */}
                      <div className="flex items-center justify-between px-4 pt-2.5 text-[var(--ink)]">
                        <ArrowLeft className="h-3.5 w-3.5 stroke-[2]" />
                        <div className="flex items-center gap-2.5">
                          <span className="font-heading text-[11px] font-bold tracking-[-0.02em]">
                            Aa
                          </span>
                          <Bookmark className="h-3.5 w-3.5 stroke-[1.75]" />
                        </div>
                      </div>

                      {/* Book Title & Chapter */}
                      <div className="mt-4 px-4">
                        <p className="font-heading text-[14px] font-bold leading-tight tracking-[-0.01em] text-[var(--ink)]">
                          Be Not Conformed
                        </p>
                        <p className="mt-1 font-heading text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--mint-deep)]">
                          Chapter 1
                        </p>
                      </div>

                      {/* 10 Skeleton Text Lines */}
                      <div className="mt-5 px-4">
                        <div className="space-y-2.5">
                          {READER_SKELETON_LINES.slice(0, 5).map(
                            (widthClass, idx) => (
                              <div
                                key={`p1-${idx}`}
                                className={`h-[7px] rounded-full bg-[rgba(14,13,28,0.09)] ${widthClass}`}
                              />
                            )
                          )}
                        </div>
                        <div className="mt-5 space-y-2.5">
                          {READER_SKELETON_LINES.slice(5).map(
                            (widthClass, idx) => (
                              <div
                                key={`p2-${idx}`}
                                className={`h-[7px] rounded-full bg-[rgba(14,13,28,0.09)] ${widthClass}`}
                              />
                            )
                          )}
                        </div>
                      </div>

                      {/* Progress Bar (~40% with handle) + Prev/Next Buttons */}
                      <div className="mt-auto px-4 pt-3 pb-4">
                        <div className="relative h-[5px] w-full rounded-full bg-[rgba(14,13,28,0.1)]">
                          <div className="h-full w-[40%] rounded-full bg-[var(--mint)]" />
                          <span className="absolute top-1/2 left-[40%] h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--white)] bg-[var(--mint-deep)] shadow-sm" />
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[rgba(14,13,28,0.12)] bg-[var(--white)] text-[var(--ink)]">
                            <ChevronLeft className="h-3.5 w-3.5 stroke-[2]" />
                          </span>
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[rgba(14,13,28,0.12)] bg-[var(--white)] text-[var(--ink)]">
                            <ChevronRight className="h-3.5 w-3.5 stroke-[2]" />
                          </span>
                        </div>
                      </div>
                    </PhoneFrame>
                  </div>

                  {/* Front Phone (Home Screen) */}
                  <div className="features-phone-float-front absolute bottom-0 left-0 z-20">
                    <PhoneFrame variant="front">
                      {/* Header: Official FOL Logo + Circular Mint Avatar */}
                      <div className="flex items-center justify-between px-3.5 pt-2.5">
                        <img
                          src={folDarkLogo}
                          alt=""
                          width={844}
                          height={445}
                          loading="lazy"
                          className="h-auto w-[56px]"
                        />
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--mint)] text-[var(--ink)]">
                          <User className="h-3.5 w-3.5 stroke-[2]" />
                        </span>
                      </div>

                      {/* Greeting */}
                      <div className="mt-3.5 px-3.5">
                        <p className="font-heading text-[1.25rem] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--ink)]">
                          Good morning
                        </p>
                        <p className="mt-0.5 font-sans text-[11px] leading-[1.35] text-[rgba(14,13,28,0.62)]">
                          Continue your learning journey.
                        </p>
                      </div>

                      {/* Search Pill */}
                      <div className="mx-3.5 mt-3.5 flex items-center gap-1.5 rounded-full border border-[rgba(14,13,28,0.12)] bg-[var(--white)] px-3 py-1.5 shadow-[0_2px_8px_rgba(14,13,28,0.04)]">
                        <Search className="h-3 w-3 shrink-0 stroke-[2] text-[rgba(14,13,28,0.5)]" />
                        <span className="truncate font-sans text-[9.5px] text-[rgba(14,13,28,0.55)]">
                          Search books, teachings and more...
                        </span>
                      </div>

                      {/* 3 Mint-Tint Category Tiles */}
                      <div className="mt-4 grid grid-cols-3 gap-2 px-3.5">
                        {PHONE_CATEGORIES.map(({ label, icon: Icon }) => (
                          <div
                            key={label}
                            className="flex flex-col items-center gap-1.5 text-center"
                          >
                            <span className="inline-flex h-10 w-full items-center justify-center rounded-[12px] bg-[var(--mint-tint)] text-[var(--mint-deep)]">
                              <Icon className="h-4 w-4 stroke-[1.85]" />
                            </span>
                            <span className="font-heading text-[10px] font-semibold leading-none text-[var(--ink)]">
                              {label}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Featured Books Header + 3 Real Book Covers */}
                      <div className="mt-5 px-[10px]">
                        <div className="flex items-center justify-between px-1">
                          <span className="font-heading text-[11px] font-bold text-[var(--ink)]">
                            Featured Books
                          </span>
                          <span className="font-heading text-[10px] font-semibold text-[var(--mint-deep)]">
                            View all
                          </span>
                        </div>

                        <div className="mt-2.5 flex items-end justify-between gap-[6px]">
                          {FEATURED_COVERS.map((cover, idx) => (
                            <div
                              key={idx}
                              className="flex h-[118px] w-[74px] shrink-0 items-center justify-center rounded-[8px] bg-[rgba(14,13,28,0.02)]"
                            >
                              <img
                                src={cover.src}
                                alt=""
                                width={cover.width}
                                height={cover.height}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full rounded-[8px] object-contain drop-shadow-[0_6px_12px_rgba(14,13,28,0.16)]"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Bottom Nav */}
                      <div className="mt-auto grid grid-cols-4 gap-1 border-t border-[rgba(14,13,28,0.08)] bg-[var(--white)] px-2.5 pt-2.5 pb-3">
                        <div className="flex flex-col items-center gap-0.5 text-[var(--mint-deep)]">
                          <Home className="h-4 w-4 stroke-[2]" />
                          <span className="font-heading text-[9px] font-bold leading-none">
                            Home
                          </span>
                        </div>
                        <div className="flex flex-col items-center gap-0.5 text-[rgba(14,13,28,0.52)]">
                          <BookOpen className="h-4 w-4 stroke-[1.75]" />
                          <span className="font-sans text-[9px] font-semibold leading-none">
                            Library
                          </span>
                        </div>
                        <div className="flex flex-col items-center gap-0.5 text-[rgba(14,13,28,0.52)]">
                          <PlayCircle className="h-4 w-4 stroke-[1.75]" />
                          <span className="font-sans text-[9px] font-semibold leading-none">
                            Teachings
                          </span>
                        </div>
                        <div className="flex flex-col items-center gap-0.5 text-[rgba(14,13,28,0.52)]">
                          <User className="h-4 w-4 stroke-[1.75]" />
                          <span className="font-sans text-[9px] font-semibold leading-none">
                            Account
                          </span>
                        </div>
                      </div>
                    </PhoneFrame>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Eyebrow, Headline, Paragraph, 2x2 Cards & CTA */}
          <div className="min-w-0">
            <div className="flex items-center gap-3.5">
              <p className="font-heading text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-[var(--mint-deep)]">
                FEATURES
              </p>
              <span
                aria-hidden="true"
                className="h-[2px] w-[56px] bg-[var(--mint-deep)]"
              />
            </div>

            <h2
              id="features-heading"
              className="mt-4 font-heading text-[clamp(2.25rem,4.4vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)]"
            >
              A better way to learn,{' '}
              <span className="text-[var(--mint-deep)]">
                reflect and grow.
              </span>
            </h2>

            <p className="mt-5 max-w-[520px] font-sans text-[1.0625rem] leading-[1.6] text-[rgba(14,13,28,0.7)]">
              Everything you need to deepen your knowledge, revisit valuable
              teachings and build a consistent learning journey.
            </p>

            {/* 2x2 Feature Cards */}
            <div className="mt-8 grid auto-rows-fr grid-cols-1 gap-4 min-[480px]:grid-cols-2">
              {FEATURES_LIST.map(({ title, description, icon: Icon, to }, index) => {
                const target = user
                  ? to
                  : `/login?redirect=${encodeURIComponent(to)}`;
                const linkState = user ? undefined : { from: to };

                return (
                  <div
                    key={title}
                    className={`reveal-fade-up-16 h-full ${
                      isVisible
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-4 opacity-0'
                    }`}
                    style={{
                      transitionDelay: isVisible ? `${index * 80}ms` : '0ms',
                    }}
                  >
                    <Link
                      to={target}
                      state={linkState}
                      className="group features-showcase-card relative flex h-full flex-col rounded-[18px] border border-[rgba(14,13,28,0.06)] bg-[var(--white)] p-[20px] shadow-[0_8px_24px_rgba(14,13,28,0.05)] hover:border-[color-mix(in_srgb,var(--mint-deep)_28%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--mint-deep)]"
                    >
                      <ArrowRight
                        aria-hidden="true"
                        className="absolute top-[20px] right-[20px] h-4 w-4 stroke-[2] text-[var(--mint-deep)] opacity-0 -translate-x-1 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transform-none"
                      />

                      <span
                        aria-hidden="true"
                        className="features-showcase-icon inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[12px] bg-[var(--mint-tint)] text-[var(--mint-deep)]"
                      >
                        <Icon className="h-5 w-5 stroke-[1.85]" />
                      </span>

                      <h3 className="mt-4 pr-6 font-heading text-[1.0625rem] font-bold leading-snug tracking-[-0.015em] text-[var(--ink)]">
                        {title}
                      </h3>

                      <p className="mt-1 font-sans text-[0.9375rem] leading-[1.5] text-[rgba(14,13,28,0.68)]">
                        {description}
                      </p>
                    </Link>
                  </div>
                );
              })}
            </div>

            {/* CTA */}
            <div className="mt-8">
              <Link
                to="/library"
                className="group inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-full bg-[var(--mint)] px-7 py-3 font-heading text-[0.9375rem] font-bold tracking-[0.01em] text-[var(--ink)] shadow-[0_10px_24px_rgba(39,195,147,0.22)] transition-transform duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--mint-deep)] motion-reduce:transform-none motion-reduce:hover:translate-y-0 md:w-auto"
              >
                <span>Explore the Library</span>
                <ArrowRight
                  className="h-4 w-4 stroke-[2.25] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
