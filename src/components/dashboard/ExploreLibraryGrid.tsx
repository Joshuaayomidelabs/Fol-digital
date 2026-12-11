import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Headphones,
  PlayCircle,
} from 'lucide-react';
import coverBeNotConformed from '../../assets/covers/cover-be-not-conformed.webp';
import coverLeadership from '../../assets/covers/cover-leadership-with-purpose.webp';
import coverWordOfFaith from '../../assets/covers/cover-word-of-faith.webp';
import type { ExploreFormatType, LibraryTypeCounts } from '../../lib/dashboard';

interface ExploreItem {
  type: ExploreFormatType;
  title: string;
  description: string;
  to: string;
  icon: ComponentType<{ className?: string }>;
  isBooksFanned?: boolean;
}

const EXPLORE_ITEMS: ExploreItem[] = [
  {
    type: 'book',
    title: 'Books',
    description: 'Explore publications for deeper insights.',
    to: '/dashboard/books',
    icon: BookOpen,
    isBooksFanned: true,
  },
  {
    type: 'teaching',
    title: 'Teachings',
    description: 'Discover messages and key life principles.',
    to: '/dashboard/library?type=teaching',
    icon: PlayCircle,
  },
  {
    type: 'audio',
    title: 'Audio',
    description: 'Listen and learn on the go.',
    to: '/dashboard/media',
    icon: Headphones,
  },
  {
    type: 'course',
    title: 'Courses',
    description: 'Structured learning for lasting growth.',
    to: '/dashboard/courses',
    icon: GraduationCap,
  },
];

interface ExploreLibraryGridProps {
  counts: LibraryTypeCounts | null;
  loadingCounts: boolean;
}

export function ExploreLibraryGrid({
  counts,
  loadingCounts,
}: ExploreLibraryGridProps) {
  return (
    <section aria-labelledby="explore-library-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="explore-library-heading"
            className="font-heading text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] text-[var(--ink)]"
          >
            Explore the Library
          </h2>
          <p className="mt-1 font-sans text-[14px] sm:text-[15px] text-[var(--ink-soft)]">
            Discover content across different formats.
          </p>
        </div>

        <Link
          to="/dashboard/library"
          className="inline-flex min-h-[44px] items-center gap-1.5 font-heading text-[14px] font-bold text-[var(--mint-deep)] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
        >
          <span>View All</span>
          <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-3 md:mt-4 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {EXPLORE_ITEMS.map(
          ({ type, title, description, to, icon: Icon, isBooksFanned }) => {
            const count = !loadingCounts && counts ? counts[type] : null;
            const countLabel =
              count !== null
                ? `${count} ${count === 1 ? 'title' : 'titles'}`
                : null;

            return (
              <Link
                key={type}
                to={to}
                className="group flex min-w-0 flex-col justify-between overflow-hidden rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-4 md:p-3.5 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)] transition-[transform,border-color,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--mint-deep)_45%,transparent)] hover:shadow-[0_14px_32px_color-mix(in_srgb,var(--ink)_10%,transparent)] motion-reduce:transform-none motion-reduce:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
              >
                <div>
                  {/* Visual Panel */}
                  <div
                    aria-hidden="true"
                    className="relative flex h-[72px] md:h-[108px] items-center justify-center overflow-hidden rounded-[14px]"
                    style={{
                      background:
                        'linear-gradient(135deg, color-mix(in srgb, var(--mint-deep) 24%, var(--ink)) 0%, color-mix(in srgb, var(--mint) 48%, var(--mint-deep)) 100%)',
                    }}
                  >
                    {isBooksFanned ? (
                      <div className="relative flex h-full w-full items-center justify-center pt-1.5 md:pt-2 transition-transform duration-200 ease-[var(--ease-out)] group-hover:scale-105 motion-reduce:transform-none">
                        <img
                          src={coverWordOfFaith}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-[52px] md:h-[78px] w-auto -mr-2.5 md:-mr-3 -rotate-6 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.38)]"
                        />
                        <img
                          src={coverLeadership}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="relative z-10 h-[58px] md:h-[86px] w-auto object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
                        />
                        <img
                          src={coverBeNotConformed}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-[52px] md:h-[78px] w-auto -ml-2.5 md:-ml-3 rotate-6 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.38)]"
                        />
                      </div>
                    ) : (
                      <div className="relative flex h-full w-full items-center justify-center transition-transform duration-200 ease-[var(--ease-out)] group-hover:scale-105 motion-reduce:transform-none">
                        <div className="absolute h-14 w-14 md:h-20 md:w-20 rounded-full bg-[color-mix(in_srgb,var(--mint)_24%,transparent)] blur-lg" />
                        <Icon className="relative h-7 w-7 md:h-11 md:w-11 stroke-[1.5] text-[var(--mint-tint)] opacity-90" />
                      </div>
                    )}
                  </div>

                  {/* Text Details */}
                  <div className="pt-3 md:px-1 md:pt-3.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-heading text-[15px] md:text-[16px] font-bold tracking-[-0.01em] text-[var(--ink)]">
                        {title}
                      </h3>
                      {countLabel && (
                        <span className="hidden md:inline font-sans text-[12px] font-semibold text-[var(--mint-deep)] tabular-nums whitespace-nowrap">
                          {countLabel}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 font-sans text-[12px] md:text-[13px] leading-[1.45] text-[var(--ink-soft)]">
                      {description}
                    </p>
                  </div>
                </div>

                <div
                  className={`mt-3 flex items-center gap-1.5 pt-1 md:px-1 ${
                    countLabel ? 'justify-between md:justify-end' : 'justify-end'
                  }`}
                >
                  {countLabel && (
                    <span className="md:hidden font-sans text-[12px] font-semibold text-[var(--mint-deep)] tabular-nums whitespace-nowrap">
                      {countLabel}
                    </span>
                  )}
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--mint-surface)] text-[var(--mint-deep)] transition-colors duration-[var(--dur-fast)] group-hover:bg-[var(--mint)] group-hover:text-[var(--ink)]">
                    <ArrowRight
                      className="h-4 w-4 stroke-[2] transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-0.5 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            );
          }
        )}
      </div>
    </section>
  );
}
