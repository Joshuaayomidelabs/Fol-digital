import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { useLibraryBase } from '../../hooks/useLibraryBase';
import type { Category, ContentItem } from '../../lib/content';
import { Button } from '../Button';
import { DashboardCover } from './DashboardCover';

interface RecommendedCarouselProps {
  items: ContentItem[];
  categories: Category[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}

export function RecommendedCarousel({
  items,
  categories,
  loading,
  error,
  onRetry,
}: RecommendedCarouselProps) {
  const libraryBase = useLibraryBase();
  const [activeIndex, setActiveIndex] = useState(0);
  const mobileTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveIndex(0);
    if (mobileTrackRef.current) {
      mobileTrackRef.current.scrollLeft = 0;
    }
  }, [items.length]);

  const count = items.length;
  const safeIndex = count > 0 ? Math.min(activeIndex, count - 1) : 0;
  const currentItem = count > 0 ? items[safeIndex] : null;

  const resolveCategoryName = (categoryId: string | null | undefined) => {
    if (!categoryId) return null;
    return categories.find((cat) => cat.id === categoryId)?.name ?? null;
  };

  const handlePrev = () => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = () => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const handleMobileScroll = () => {
    const track = mobileTrackRef.current;
    if (!track || count <= 1) return;
    const firstCard = track.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 12 : track.clientWidth * 0.85;
    if (step <= 0) return;
    const nextIndex = Math.max(
      0,
      Math.min(count - 1, Math.round(track.scrollLeft / step))
    );
    if (nextIndex !== activeIndex) {
      setActiveIndex(nextIndex);
    }
  };

  const handleDotClick = (idx: number) => {
    setActiveIndex(idx);
    const track = mobileTrackRef.current;
    if (track && track.children[idx]) {
      const target = track.children[idx] as HTMLElement;
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      track.scrollTo({
        left: target.offsetLeft,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  const renderCard = (item: ContentItem) => {
    const categoryName = resolveCategoryName(item.category_id);
    return (
      <div className="rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-4 sm:p-5 h-full">
        <div className="flex flex-row items-center gap-3.5 sm:gap-4">
          <DashboardCover
            coverPath={item.cover_path}
            title={item.title}
            className="w-[74px] md:w-[82px] shrink-0 shadow-[0_6px_16px_color-mix(in_srgb,var(--ink)_10%,transparent)]"
          />

          <div className="min-w-0 flex-1">
            {categoryName && (
              <p className="truncate font-sans text-[11px] md:text-[12px] font-bold uppercase tracking-[0.12em] text-[var(--mint-deep)]">
                {categoryName}
              </p>
            )}

            <h3 className="mt-1 truncate font-heading text-[16px] md:text-[18px] font-bold tracking-[-0.015em] text-[var(--ink)]">
              {item.title}
            </h3>

            {item.summary && (
              <p className="mt-1 line-clamp-1 font-sans text-[13px] md:text-[14px] text-[var(--ink-soft)]">
                {item.summary}
              </p>
            )}

            <div className="mt-3 md:mt-4">
              <Button
                variant="primary"
                size="md"
                to={`${libraryBase}/${item.slug}`}
              >
                <span>Explore</span>
                <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      aria-labelledby="recommended-heading"
      className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-4 md:p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="recommended-heading"
          className="font-heading text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
        >
          Recommended for You
        </h2>
        <span className="font-sans text-[13px] font-semibold text-[var(--ink-soft)]">
          Featured in the library
        </span>
      </div>

      {loading ? (
        <div className="mt-4 md:mt-5 flex gap-4 rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-4">
          <div className="h-24 md:h-28 w-[74px] md:w-20 shrink-0 rounded-[10px] bg-[var(--mint-tint)] animate-pulse motion-reduce:animate-none" />
          <div className="flex-1 space-y-2.5">
            <div className="h-5 w-2/3 rounded bg-[var(--mint-tint)] animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-full rounded bg-[var(--mint-tint)] animate-pulse motion-reduce:animate-none" />
            <div className="h-10 w-32 rounded-full bg-[var(--mint-tint)] animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
      ) : error ? (
        <div className="mt-4 md:mt-5 rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-5 text-center">
          <p className="font-sans text-[14px] text-[var(--ink)]">
            Unable to load featured recommendations right now.
          </p>
          <div className="mt-4 flex justify-center">
            <Button type="button" variant="secondary" size="md" onClick={onRetry}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </Button>
          </div>
        </div>
      ) : !currentItem ? (
        <div className="mt-4 md:mt-5 rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-5 text-center">
          <p className="font-sans text-[14px] text-[var(--ink-soft)]">
            Explore the full FOL catalog to discover more titles.
          </p>
          <div className="mt-4 flex justify-center">
            <Button variant="primary" size="md" to={libraryBase}>
              <span>Browse the Library</span>
              <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4">
          {/* Mobile (< md): Scroll-snap carousel, 85% card width with next card peeking, no arrow buttons */}
          <div
            ref={mobileTrackRef}
            onScroll={handleMobileScroll}
            className="flex gap-3 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:hidden"
          >
            {items.map((item) => (
              <div
                key={item.id}
                className="w-[85%] shrink-0 snap-start"
              >
                {renderCard(item)}
              </div>
            ))}
          </div>

          {/* Tablet/Desktop (md+): Single active card with prev/next arrow buttons */}
          <div className="hidden md:flex items-center gap-3">
            {count > 1 && (
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous recommendation"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-ink)] bg-[var(--white)] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:bg-[var(--mint-tint)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
              >
                <ChevronLeft className="h-5 w-5 stroke-[2]" aria-hidden="true" />
              </button>
            )}

            <div className="min-w-0 flex-1">{renderCard(currentItem)}</div>

            {count > 1 && (
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next recommendation"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-ink)] bg-[var(--white)] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:bg-[var(--mint-tint)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
              >
                <ChevronRight
                  className="h-5 w-5 stroke-[2]"
                  aria-hidden="true"
                />
              </button>
            )}
          </div>

          {count > 1 && (
            <div
              className="mt-3 flex flex-wrap items-center justify-center gap-1"
              role="tablist"
              aria-label="Recommendations"
            >
              {items.map((item, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`Show recommendation ${idx + 1}: ${item.title}`}
                    onClick={() => handleDotClick(idx)}
                    className="inline-flex h-11 min-w-[44px] md:min-w-0 md:w-8 items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]"
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-2 rounded-full transition-all duration-[var(--dur-fast)] ${
                        isSelected
                          ? 'w-5 bg-[var(--mint-deep)]'
                          : 'w-2 bg-[var(--border-ink)] hover:bg-[var(--ink-soft)]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
