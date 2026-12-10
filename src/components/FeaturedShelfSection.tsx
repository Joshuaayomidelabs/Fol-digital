import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { FALLBACK_TITLES } from '../config/featuredFallback';
import { coverUrl, fetchPublished } from '../lib/content';
import { Container } from './Container';

interface ShelfBook {
  id: string;
  title: string;
  slug: string | null;
  coverSrc: string | null;
  width: number;
  height: number;
}

type ViewportTier = 'mobile' | 'tablet' | 'desktop';

function getViewportTier(): ViewportTier {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth < 640) return 'mobile';
  if (window.innerWidth < 1024) return 'tablet';
  return 'desktop';
}

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  let offset = index - activeIndex;
  if (total > 1) {
    const half = total / 2;
    if (offset > half) offset -= total;
    if (offset < -half) offset += total;
  }
  return offset;
}

function getStageTransform(
  offset: number,
  tier: ViewportTier
): {
  transform: string;
  transformOrigin: string;
  opacity: number;
  zIndex: number;
  pointerEvents?: 'none';
} {
  const absOffset = Math.abs(offset);

  if (tier === 'mobile') {
    const translateX = offset * 130;
    const translateY = -absOffset * 8;
    const translateZ = -absOffset * 60;
    const rotateY = offset * -4;
    const scale = absOffset === 0 ? 1 : Math.pow(0.78, absOffset);
    const opacity = absOffset === 0 ? 1 : absOffset === 1 ? 0.55 : 0;
    return {
      transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
      transformOrigin: 'center bottom',
      opacity,
      zIndex: 30 - absOffset * 5,
      ...(opacity === 0 ? { pointerEvents: 'none' } : {}),
    };
  }

  if (tier === 'tablet') {
    const translateX = offset * 220;
    const translateY = -absOffset * 10;
    const translateZ = -absOffset * 80;
    const rotateY = offset * -4;
    const scale = Math.max(0.55, 1 - absOffset * 0.16);
    const opacity = absOffset > 2 ? 0 : Math.max(0, 1 - absOffset * 0.15);
    return {
      transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
      transformOrigin: 'center bottom',
      opacity,
      zIndex: 30 - absOffset * 5,
      ...(opacity === 0 ? { pointerEvents: 'none' } : {}),
    };
  }

  const translateX = offset * 300;
  const translateY = -absOffset * 12;
  const translateZ = -absOffset * 90;
  const rotateY = offset * -6;
  const scale = Math.max(0.55, 1 - absOffset * 0.16);
  const opacity = absOffset > 2 ? 0 : Math.max(0, 1 - absOffset * 0.15);

  return {
    transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
    transformOrigin: 'center bottom',
    opacity,
    zIndex: 30 - absOffset * 5,
    ...(opacity === 0 ? { pointerEvents: 'none' } : {}),
  };
}

function ShelfBookCover({
  book,
  isActive,
}: {
  book: ShelfBook;
  isActive: boolean;
}) {
  const [imageError, setImageError] = useState(false);
  const hasImage = Boolean(book.coverSrc) && !imageError;

  return (
    <div className="relative flex w-full flex-col items-center">
      <div className={`relative z-10 w-full ${isActive ? 'shelf-active-float' : ''}`}>
        <div className="shelf-active-lift relative flex w-full flex-col items-center">
          {/* Upright transparent 3D book image */}
          <div className="relative aspect-[2/3] w-full">
            {hasImage && book.coverSrc ? (
              <img
                src={book.coverSrc}
                alt={book.title}
                width={book.width}
                height={book.height}
                loading={isActive ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className={`h-full w-full select-none object-contain object-bottom ${
                  isActive
                    ? 'shelf-active-cover'
                    : 'drop-shadow-[0_12px_18px_rgba(0,0,0,0.35)]'
                }`}
                draggable={false}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-[12px] border border-[color-mix(in_srgb,var(--mint)_25%,transparent)] bg-[color-mix(in_srgb,var(--mint)_8%,transparent)] p-5 text-center">
                <span className="font-heading text-[16px] font-bold leading-snug text-[var(--white)]">
                  {book.title}
                </span>
              </div>
            )}

            {/* Small "View book" pill fading in on active book hover/focus */}
            {isActive && (
              <span
                aria-hidden="true"
                className="shelf-view-pill pointer-events-none absolute -bottom-3.5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--mint)] px-3.5 py-1 font-heading text-[12px] font-bold text-[var(--ink)] shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
              >
                View book
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyGhostShelf({ tier }: { tier: ViewportTier }) {
  const ghostOffsets = [-1, 0, 1];

  return (
    <div className="mt-10 sm:mt-14">
      <div
        aria-hidden="true"
        className="relative mx-auto flex h-[350px] w-full max-w-[960px] items-center justify-center sm:h-[420px] lg:h-[480px]"
        style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
      >
        {ghostOffsets.map((offset) => {
          const style = getStageTransform(offset, tier);
          return (
            <div
              key={offset}
              className="absolute w-[220px] sm:w-[240px] lg:w-[300px]"
              style={style}
            >
              <div className="shelf-ghost-shimmer aspect-[2/3] w-full rounded-[14px] border border-[color-mix(in_srgb,var(--mint)_25%,transparent)]" />
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-center font-heading text-[18px] sm:text-[20px] font-bold text-[var(--white)]">
        New titles are coming soon.
      </p>
    </div>
  );
}

export function FeaturedShelfSection() {
  const navigate = useNavigate();
  const [catalogBooks, setCatalogBooks] = useState<ShelfBook[] | null>(null);
  const [tier, setTier] = useState<ViewportTier>(getViewportTier);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.floor(FALLBACK_TITLES.length / 2)
  );

  const pointerStartXRef = useRef<number | null>(null);
  const swipedRef = useRef(false);

  useEffect(() => {
    const updateTier = () => setTier(getViewportTier());
    updateTier();
    window.addEventListener('resize', updateTier, { passive: true });
    return () => window.removeEventListener('resize', updateTier);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadShelf() {
      const result = await fetchPublished({
        type: 'book',
        featured: true,
        limit: 12,
      });

      if (cancelled) return;

      if (!result.error && result.data.length > 0) {
        const mapped: ShelfBook[] = result.data.map((item) => ({
          id: item.id,
          title: item.title,
          slug: item.slug,
          coverSrc: coverUrl(item.cover_path),
          width: 500,
          height: 800,
        }));
        setCatalogBooks(mapped);
      } else {
        setCatalogBooks([]);
      }
    }

    void loadShelf();

    return () => {
      cancelled = true;
    };
  }, []);

  const books = useMemo<ShelfBook[]>(() => {
    if (catalogBooks && catalogBooks.length > 0) {
      return [...catalogBooks].sort((a, b) => a.title.localeCompare(b.title));
    }

    const fallbackMapped: ShelfBook[] = FALLBACK_TITLES.map((item) => ({
      id: item.id,
      title: item.title,
      slug: null,
      coverSrc: item.coverSrc,
      width: item.width,
      height: item.height,
    }));
    return fallbackMapped.sort((a, b) => a.title.localeCompare(b.title));
  }, [catalogBooks]);

  useEffect(() => {
    setActiveIndex(Math.floor(books.length / 2));
  }, [books.length]);

  const total = books.length;
  const activeBook = books[activeIndex] ?? null;
  const showControls = total >= 2;

  const goPrev = () => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleStageKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pointerStartXRef.current = event.clientX;
    swipedRef.current = false;
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerStartXRef.current === null) return;
    const deltaX = event.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;

    if (Math.abs(deltaX) >= 40) {
      swipedRef.current = true;
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const handlePointerCancel = () => {
    pointerStartXRef.current = null;
    swipedRef.current = false;
  };

  const handleBookClick = (book: ShelfBook, index: number) => {
    if (swipedRef.current) {
      swipedRef.current = false;
      return;
    }

    if (index !== activeIndex) {
      setActiveIndex(index);
      return;
    }

    if (book.slug) {
      navigate(`/library/${book.slug}`);
    } else {
      navigate('/library');
    }
  };

  return (
    <section
      id="featured-shelf"
      aria-labelledby="featured-shelf-heading"
      className="relative scroll-mt-[var(--nav-height)] overflow-x-hidden text-[var(--white)]"
      style={{
        background:
          'linear-gradient(180deg, var(--ink) 0%, color-mix(in srgb, var(--mint-deep) 40%, var(--ink)) 100%)',
      }}
    >
      {/* Two soft diagonal light beams (--mint at 10% opacity, blurred) + radial glow behind centre book */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-24 left-[18%] h-[520px] w-[220px] -rotate-[24deg] blur-3xl"
          style={{
            background:
              'linear-gradient(180deg, color-mix(in srgb, var(--mint) 10%, transparent) 0%, transparent 100%)',
          }}
        />
        <div
          className="absolute -top-16 right-[16%] h-[520px] w-[240px] rotate-[22deg] blur-3xl"
          style={{
            background:
              'linear-gradient(180deg, color-mix(in srgb, var(--mint) 10%, transparent) 0%, transparent 100%)',
          }}
        />
        <div
          className="absolute left-1/2 top-[58%] h-[460px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(circle, color-mix(in srgb, var(--mint) 18%, transparent) 0%, transparent 68%)',
          }}
        />
      </div>

      <Container className="relative z-10 py-14 sm:py-20 lg:py-24">
        {/* Centred Header */}
        <div className="mx-auto max-w-[680px] text-center">
          <div className="flex items-center justify-center gap-3.5">
            <span
              aria-hidden="true"
              className="h-[2px] w-[40px] bg-[var(--mint)]"
            />
            <p className="font-heading text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-[var(--mint)]">
              FEATURED SHELF
            </p>
            <span
              aria-hidden="true"
              className="h-[2px] w-[40px] bg-[var(--mint)]"
            />
          </div>

          <h2
            id="featured-shelf-heading"
            className="mt-4 font-heading text-[clamp(2rem,5vw,3.75rem)] font-bold leading-[1.05] tracking-[-0.03em] text-[var(--white)] text-balance"
          >
            Featured Library Shelf.
          </h2>

          <p className="mx-auto mt-4 max-w-[560px] font-sans text-[1.0625rem] leading-[1.6] text-[rgba(255,255,255,0.7)]">
            Discover handpicked books and resources designed to inspire growth,
            leadership and purposeful living.
          </p>

          <div className="mt-7 flex justify-center">
            <Link
              to="/library"
              className="group inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-full bg-[var(--mint)] px-7 py-3 font-heading text-[0.9375rem] font-bold tracking-[0.01em] text-[var(--ink)] transition-transform duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--white)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--mint)] motion-reduce:transform-none motion-reduce:hover:translate-y-0 sm:w-auto"
            >
              <span>View all titles</span>
              <ArrowRight
                className="h-4 w-4 stroke-[2.25] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Interactive 3D Bookshelf */}
        {total === 0 ? (
          <EmptyGhostShelf tier={tier} />
        ) : (
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured titles"
            tabIndex={0}
            onKeyDown={handleStageKeyDown}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            className="mt-8 select-none touch-pan-y rounded-[20px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--white)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--mint)] sm:mt-12"
          >
            <div className="relative mx-auto flex items-center justify-center">
              {/* Previous Arrow */}
              {showControls && (
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous title"
                  className="absolute left-0 top-1/2 z-40 inline-flex h-[40px] w-[40px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-[var(--mint)] bg-[color-mix(in_srgb,var(--ink)_55%,transparent)] text-[var(--white)] transition-transform duration-200 hover:scale-105 hover:bg-[color-mix(in_srgb,var(--mint)_18%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--white)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--mint)] motion-reduce:transform-none sm:h-[48px] sm:w-[48px]"
                >
                  <ChevronLeft className="h-5 w-5 stroke-[2.25]" aria-hidden="true" />
                </button>
              )}

              {/* 3D Perspective Stage */}
              <div
                className="relative flex h-[390px] w-full items-end justify-center sm:h-[450px] lg:h-[520px]"
                style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
              >
                {/* Soft mint radial light glow behind and slightly below the books */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-[10px] left-1/2 z-0 h-[160px] w-[70%] -translate-x-1/2 rounded-full blur-[30px]"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(39,195,147,0.18) 0%, transparent 70%)',
                  }}
                />

                {/* Books aligned to the same baseline (side books slightly higher for depth) */}
                {books.map((book, index) => {
                  const offset = getCircularOffset(index, activeIndex, total);
                  const isActive = index === activeIndex;
                  const stageStyle = getStageTransform(offset, tier);

                  return (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => handleBookClick(book, index)}
                      aria-label={`${book.title}, ${index + 1} of ${total}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`shelf-item-transition absolute bottom-[52px] w-[220px] cursor-pointer rounded-[12px] bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--white)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--mint)] sm:bottom-[64px] sm:w-[240px] lg:bottom-[70px] lg:w-[300px] ${
                        isActive ? 'shelf-active-book' : ''
                      }`}
                      style={stageStyle}
                    >
                      <ShelfBookCover book={book} isActive={isActive} />
                    </button>
                  );
                })}
              </div>

              {/* Next Arrow */}
              {showControls && (
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next title"
                  className="absolute right-0 top-1/2 z-40 inline-flex h-[40px] w-[40px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-[var(--mint)] bg-[color-mix(in_srgb,var(--ink)_55%,transparent)] text-[var(--white)] transition-transform duration-200 hover:scale-105 hover:bg-[color-mix(in_srgb,var(--mint)_18%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--white)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--mint)] motion-reduce:transform-none sm:h-[48px] sm:w-[48px]"
                >
                  <ChevronRight className="h-5 w-5 stroke-[2.25]" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Active Title Caption Only */}
            {activeBook && (
              <div
                key={activeBook.id}
                className="shelf-caption-fade mx-auto mt-3 max-w-[440px] text-center"
              >
                <p className="font-heading text-[1.25rem] font-bold leading-snug text-[var(--white)] sm:text-[1.5rem]">
                  {activeBook.title}
                </p>
              </div>
            )}

            {/* Pagination Dots */}
            {showControls && (
              <div className="mt-5 flex items-center justify-center gap-2.5">
                {books.map((book, index) => {
                  const isCurrent = index === activeIndex;
                  return (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-label={`Show ${book.title}`}
                      aria-current={isCurrent ? 'true' : undefined}
                      className={`h-2.5 cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--white)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--mint)] motion-reduce:transition-none ${
                        isCurrent
                          ? 'w-7 bg-[var(--mint)]'
                          : 'w-2.5 bg-[rgba(255,255,255,0.35)] hover:bg-[rgba(255,255,255,0.6)]'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Container>
    </section>
  );
}
