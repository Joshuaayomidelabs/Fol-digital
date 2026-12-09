import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Headphones,
  Play,
  PlayCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import heroBooksImg from '../assets/hero-books.webp';
import heroGuideImg from '../assets/hero-guide.webp';
import { useInViewOnce } from '../hooks/useInViewOnce';

const WAVEFORM_BARS = [
  24, 38, 56, 40, 72, 52, 82, 46, 62, 34, 28, 34, 62, 46, 82, 52, 72, 40, 56,
  38, 24,
];

interface LibraryCardMeta {
  key: 'books' | 'teachings' | 'audio' | 'courses';
  title: string;
  description: string;
  cta: string;
  to: string;
}

const LIBRARY_CARDS: LibraryCardMeta[] = [
  {
    key: 'books',
    title: 'Books',
    description: 'Read and explore books at your own pace.',
    cta: 'Explore Books',
    to: '/books',
  },
  {
    key: 'teachings',
    title: 'Teachings',
    description: 'Explore messages, insights and study notes.',
    cta: 'Browse Teachings',
    to: '/library?type=teaching',
  },
  {
    key: 'audio',
    title: 'Audio',
    description: 'Listen to selected teachings wherever you are.',
    cta: 'Explore Audio',
    to: '/media',
  },
  {
    key: 'courses',
    title: 'Courses',
    description: 'Follow structured learning experiences, step by step.',
    cta: 'View Courses',
    to: '/courses',
  },
];

function CardIcon({ cardKey }: { cardKey: LibraryCardMeta['key'] }) {
  const iconClass = 'h-5 w-5 stroke-[1.85] text-[var(--mint-deep)]';
  switch (cardKey) {
    case 'books':
      return <BookOpen className={iconClass} aria-hidden="true" />;
    case 'teachings':
      return <PlayCircle className={iconClass} aria-hidden="true" />;
    case 'audio':
      return <Headphones className={iconClass} aria-hidden="true" />;
    case 'courses':
      return <GraduationCap className={iconClass} aria-hidden="true" />;
  }
}

function CardVisual({ cardKey }: { cardKey: LibraryCardMeta['key'] }) {
  switch (cardKey) {
    case 'books':
      return (
        <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-[linear-gradient(180deg,var(--mint-tint)_0%,var(--white)_100%)]">
          <div className="library-card-visual flex h-full w-full items-center justify-center p-3">
            <img
              src={heroBooksImg}
              alt="Three FOL book covers: Be Not Conformed, Leadership with Purpose, Word of Faith"
              width={1033}
              height={585}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="max-h-[88%] max-w-[92%] select-none object-contain drop-shadow-[0_12px_18px_rgba(14,13,28,0.20)]"
            />
          </div>
        </div>
      );

    case 'teachings':
      return (
        <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-[var(--mint-deep)]">
          {/* Subtle lighter radial glow behind portrait */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,color-mix(in_srgb,var(--mint)_38%,transparent)_0%,transparent_72%)]"
          />

          <div className="library-card-visual flex h-full w-full items-end justify-center pt-2">
            <img
              src={heroGuideImg}
              alt="Farouq Olusola Lawson"
              width={640}
              height={802}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-[94%] w-auto select-none object-contain object-bottom"
            />
          </div>

          {/* Decorative 36px white circular play button at lower-right */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--white)] text-[var(--ink)] shadow-[0_6px_16px_rgba(14,13,28,0.22)]"
          >
            <Play className="h-4 w-4 fill-current ml-0.5" />
          </span>
        </div>
      );

    case 'audio':
      return (
        <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-[var(--mint-tint)]">
          <div className="library-card-visual relative flex h-full w-full items-center justify-center px-3 sm:px-4">
            {/* 21 vertical rounded waveform bars across both sides */}
            <div
              aria-hidden="true"
              className="flex h-[54%] w-full items-center justify-between"
            >
              {WAVEFORM_BARS.map((heightPct, index) => {
                const isCenterBand = index >= 8 && index <= 12;
                return (
                  <span
                    key={index}
                    className={`library-wave-bar w-[3.5px] sm:w-[4px] xl:w-[5px] rounded-full bg-[var(--mint)] ${
                      isCenterBand ? 'opacity-45' : 'opacity-90'
                    }`}
                    style={{
                      height: `${heightPct}%`,
                      animationDelay: `${(index % 7) * 140}ms`,
                    }}
                  />
                );
              })}
            </div>

            {/* Large centered 96px Headphones icon */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <Headphones
                className="h-24 w-24 text-[var(--mint-deep)] drop-shadow-[0_6px_14px_rgba(215,240,234,0.9)]"
                strokeWidth={1.5}
              />
            </div>
          </div>
        </div>
      );

    case 'courses':
      return (
        <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-[var(--mint-tint)]">
          <div className="library-card-visual flex h-full w-full items-center justify-center p-4">
            {/* Minimal white lesson player illustration */}
            <div
              aria-hidden="true"
              className="w-[82%] max-w-[230px] rounded-[14px] bg-[var(--white)] p-2.5 shadow-[0_10px_24px_rgba(14,13,28,0.10)]"
            >
              <div className="flex aspect-video w-full items-center justify-center rounded-[9px] bg-[var(--mint-deep)]">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--white)] text-[var(--ink)] shadow-sm">
                  <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                </span>
              </div>

              <div className="mt-2.5 space-y-1.5">
                <div className="h-2 w-[78%] rounded-full bg-[color-mix(in_srgb,var(--ink)_14%,transparent)]" />
                <div className="h-2 w-[56%] rounded-full bg-[color-mix(in_srgb,var(--ink)_11%,transparent)]" />
                <div className="h-2 w-[66%] rounded-full bg-[color-mix(in_srgb,var(--ink)_9%,transparent)]" />
              </div>

              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--ink)_10%,transparent)]">
                <div className="h-full w-[40%] rounded-full bg-[var(--mint)]" />
              </div>
            </div>
          </div>
        </div>
      );
  }
}

export function LibraryOverviewSection() {
  const [sectionRef, isVisible] = useInViewOnce<HTMLElement>(0.15);

  return (
    <section
      ref={sectionRef}
      id="library-overview"
      aria-labelledby="library-overview-heading"
      className="relative scroll-mt-[var(--nav-height)] overflow-x-hidden bg-[linear-gradient(180deg,color-mix(in_srgb,var(--mint-tint)_45%,var(--white))_0%,var(--white)_100%)] text-[var(--ink)]"
    >
      {/* Understated organic curved shapes at top-right and bottom-left (--mint at 12–18% opacity) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 900 560"
          preserveAspectRatio="none"
          fill="none"
          className="absolute right-0 top-0 h-[520px] w-[72%] max-w-[920px] opacity-100"
        >
          <path
            d="M900 0H420C485 118 415 210 260 272C125 326 42 428 0 560H900V0Z"
            fill="var(--mint)"
            fillOpacity="0.12"
          />
          <path
            d="M900 60C760 120 675 215 540 280C410 342 300 432 230 560H900V60Z"
            fill="var(--mint)"
            fillOpacity="0.16"
          />
        </svg>

        <svg
          viewBox="0 0 540 280"
          preserveAspectRatio="none"
          fill="none"
          className="absolute bottom-0 left-0 h-[240px] w-[420px] max-w-[85vw]"
        >
          <path
            d="M0 40C105 56 175 142 295 190C390 228 468 250 540 280H0V40Z"
            fill="var(--mint)"
            fillOpacity="0.15"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1240px] px-[24px] py-16 sm:py-20 lg:px-[40px] lg:py-24">
        {/* Left-Aligned Header */}
        <div
          className={`reveal-fade-up-16 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div className="flex items-center gap-4">
            <p className="font-heading text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-[var(--ink)]">
              THE FOL DIGITAL LIBRARY
            </p>
            <span
              aria-hidden="true"
              className="h-[2px] w-[56px] shrink-0 bg-[var(--mint-deep)]"
            />
          </div>

          <h2
            id="library-overview-heading"
            className="mt-4 font-heading text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.04] font-bold tracking-[-0.03em] text-[var(--ink)]"
          >
            <span className="block">Everything you need to</span>
            <span className="block text-[var(--mint-deep)]">
              read, listen and grow.
            </span>
          </h2>

          <p className="mt-5 max-w-[620px] font-sans text-[1.125rem] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_70%,transparent)]">
            A curated library of books, teachings and learning resources
            designed to inspire transformation and purposeful living.
          </p>
        </div>

        {/* Four Feature Cards */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {LIBRARY_CARDS.map((card, index) => (
            <div
              key={card.key}
              className={`reveal-fade-up-16 h-full ${
                isVisible
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-4'
              }`}
              style={{
                transitionDelay: isVisible ? `${(index + 1) * 70}ms` : '0ms',
              }}
            >
              <Link
                to={card.to}
                className="library-feature-card group flex h-full w-full flex-col rounded-[24px] border border-[color-mix(in_srgb,var(--ink)_6%,transparent)] bg-[var(--white)] p-[12px] shadow-[0_12px_32px_rgba(14,13,28,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint-deep)]"
              >
                <CardVisual cardKey={card.key} />

                <div className="flex flex-1 flex-col justify-between px-2.5 pt-4 pb-2">
                  <div>
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[12px] bg-[var(--mint-tint)]"
                      >
                        <CardIcon cardKey={card.key} />
                      </span>

                      <h3 className="font-heading text-[1.375rem] font-bold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
                        {card.title}
                      </h3>
                    </div>

                    <p className="mt-3 font-sans text-[15px] leading-[1.55] text-[color-mix(in_srgb,var(--ink)_70%,transparent)]">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-4 inline-flex min-h-[44px] items-center gap-2 font-heading text-[15px] font-bold text-[var(--mint-deep)]">
                    <span>{card.cta}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="library-card-arrow h-4 w-4 stroke-[2.2]"
                    />
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
