import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { coverUrl, fetchPublished, type ContentItem } from '../lib/content';
import { Button } from './Button';
import { Container } from './Container';

type ViewportTier = 'mobile' | 'tablet' | 'desktop';

function getViewportTier(): ViewportTier {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth < 640) return 'mobile';
  if (window.innerWidth < 1024) return 'tablet';
  return 'desktop';
}

function getCurveStyle(offset: number, tier: ViewportTier) {
  const absOffset = Math.abs(offset);

  if (tier === 'mobile') {
    const translateX = offset * 120;
    const translateZ = -absOffset * 80;
    const rotateY = offset * -8;
    const scale = Math.max(0.55, 1 - absOffset * 0.2);
    const opacity =
      absOffset === 0 ? 1 : absOffset === 1 ? 0.6 : Math.max(0, 0.6 - (absOffset - 1) * 0.4);
    return {
      transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
      opacity,
      zIndex: 20 - absOffset,
    };
  }

  if (tier === 'tablet') {
    const translateX = offset * 150;
    const translateZ = -absOffset * 100;
    const rotateY = offset * -10;
    const scale = Math.max(0.6, 1 - absOffset * 0.14);
    const opacity = Math.max(0, 1 - absOffset * 0.2);
    return {
      transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
      opacity,
      zIndex: 20 - absOffset,
    };
  }

  const translateX = offset * 190;
  const translateZ = -absOffset * 120;
  const rotateY = offset * -14;
  const scale = Math.max(0.6, 1 - absOffset * 0.14);
  const opacity = Math.max(0, 1 - absOffset * 0.2);
  return {
    transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
    opacity,
    zIndex: 20 - absOffset,
  };
}

function ShelfCover({
  item,
  isActive,
}: {
  item: ContentItem;
  isActive: boolean;
}) {
  const [imageError, setImageError] = useState(false);
  const publicCover = coverUrl(item.cover_path);
  const hasImage = Boolean(publicCover) && !imageError;

  return (
    <div className="shelf-active-book-lift relative flex w-full flex-col items-center">
      {/* Main upright book cover (transparent object-contain, no frame) */}
      <div className="relative aspect-[2/3] w-full">
        {hasImage && publicCover ? (
          <img
            src={publicCover}
            alt={item.title}
            width={300}
            height={450}
            loading={isActive ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full select-none object-contain object-bottom drop-shadow-[0_18px_30px_rgba(0,0,0,0.45)]"
            draggable={false}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-[12px] border border-[color-mix(in_srgb,var(--mint)_25%,transparent)] bg-[color-mix(in_srgb,var(--mint)_8%,transparent)] p-5 text-center">
            <span className="font-heading text-[16px] font-bold leading-snug text-[var(--white)]">
              {item.title}
            </span>
          </div>
        )}
      </div>

      {/* Soft elliptical --mint shadow at 18% opacity */}
      <div
        aria-hidden="true"
        className="pointer-events-none mx-auto -mt-1.5 h-3.5 w-[76%] rounded-full bg-[color-mix(in_srgb,var(--mint)_18%,transparent)] blur-md"
      />

      {/* Faded vertically flipped reflection (~30% cover height) */}
      {hasImage && publicCover && (
        <div
          aria-hidden="true"
          className="pointer-events-none relative mt-0.5 aspect-[2/0.9] w-full overflow-hidden opacity-25"
          style={{
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(0,0,0,0.5), transparent 60%)',
            maskImage:
              'linear-gradient(to bottom, rgba(0,0,0,0.5), transparent 60%)',
          }}
        >
          <img
            src={publicCover}
            alt=""
            width={300}
            height={450}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-[333%] w-full -translate-y-0 scale-y-[-1] select-none object-contain object-bottom"
          />
        </div>
      )}
    </div>
  );
}

function CurvedGhostShelf({
  tier,
  message,
}: {
  tier: ViewportTier;
  message: string;
}) {
  const ghostOffsets = [-1, 0, 1];

  return (
    <div className="mt-10 sm:mt-14">
      <div
        aria-hidden="true"
        className="relative mx-auto flex h-[310px] w-full max-w-[960px] items-center justify-center sm:h-[340px] lg:h-[400px]"
        style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
      >
        {ghostOffsets.map((offset) => {
          const curveStyle = getCurveStyle(offset, tier);
          return (
            <div
              key={offset}
              className="shelf-item-transition absolute flex w-[220px] flex-col items-center sm:w-[240px] lg:w-[300px]"
              style={curveStyle}
            >
              <div className="shelf-ghost-shimmer aspect-[2/3] w-full rounded-[16px] border border-[color-mix(in_srgb,var(--mint)_25%,transparent)] bg-[color-mix(in_srgb,var(--mint)_6%,transparent)]" />
              <div className="mx-auto mt-2 h-3.5 w-[74%] rounded-full bg-[color-mix(in_srgb,var(--mint)_14%,transparent)] blur-md" />
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-center font-heading text-[18px] sm:text-[20px] font-bold text-[var(--white)]">
        {message}
      </p>
    </div>
  );
}

export function FeaturedShelfSection() {
  const navigate = useNavigate();
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [tier, setTier] = useState<ViewportTier>(getViewportTier);
  const [activeIndex, setActiveIndex] = useState(0);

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
      setLoading(true);
      setLoadError(false);

      const featuredResult = await fetchPublished({
        type: 'book',
        featured: true,
        limit: 12,
      });

      if (cancelled) return;

      if (featuredResult.error) {
        setLoadError(true);
        setItems([]);
      } else {
        setItems(featuredResult.data);
      }
      setLoading(false);
    }

    void loadShelf();

    return () => {
      cancelled = true;
    };
  }, []);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => a.title.localeCompare(b.title));
  }, [items]);

  useEffect(() => {
    setActiveIndex(Math.floor(sortedItems.length / 2));
  }, [sortedItems.length]);

  const total = sortedItems.length;
  const activeItem = sortedItems[activeIndex] ?? null;
  const showControls = total > 3;

  const goPrev = () => {
    if (total === 0) return;
    setActiveIndex((prev) => Math.max(0, prev - 1));
  };

  const goNext = () => {
    if (total === 0) return;
    setActiveIndex((prev) => Math.min(total - 1, prev + 1));
  };

  const handleShelfKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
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

  const handleItemClick = (item: ContentItem, index: number) => {
    if (swipedRef.current) {
      swipedRef.current = false;
      return;
    }

    if (index !== activeIndex) {
      setActiveIndex(index);
      return;
    }

    if (item.slug) {
      navigate(`/library/${item.slug}`);
    } else {
      navigate(`/library?title=${encodeURIComponent(item.id)}`);
    }
  };

  return (
    <section
      id="featured-shelf"
      aria-labelledby="featured-shelf-heading"
      className="relative scroll-mt-[var(--nav-height)] overflow-x-hidden border-t border-[color-mix(in_srgb,var(--mint)_20%,transparent)] bg-[var(--ink)] text-[var(--white)]"
    >
      {/* Soft radial glow of --mint at 14% opacity behind center book */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[60%] h-[460px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--mint)_14%,transparent)_0%,transparent_70%)]"
      />

      <Container className="relative z-10 pt-14 pb-16 sm:pt-[96px] sm:pb-20 lg:pb-24">
        {/* Centered Header Block */}
        <div className="mx-auto max-w-[680px] text-center">
          <p className="font-heading text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-[var(--mint)]">
            FEATURED SHELF
          </p>

          <h2
            id="featured-shelf-heading"
            className="mt-3.5 font-heading text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05] font-bold tracking-[-0.03em] text-[var(--white)] text-balance"
          >
            Featured library shelf.
          </h2>

          <p className="mx-auto mt-4 max-w-[560px] font-sans text-[1.0625rem] leading-[1.6] text-[color-mix(in_srgb,var(--white)_70%,transparent)]">
            Discover handpicked books and resources designed to inspire growth,
            leadership and purposeful living.
          </p>

          <div className="mt-7 flex justify-center">
            <Button
              variant="primary"
              size="lg"
              to="/library"
              className="w-full sm:w-auto focus-visible:!outline-2 focus-visible:!outline-offset-2 focus-visible:!outline-[var(--mint)]"
            >
              <span>View all titles</span>
              <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {/* Shelf Body */}
        {loading ? (
          <CurvedGhostShelf tier={tier} message="Loading featured titles..." />
        ) : loadError ? (
          <CurvedGhostShelf
            tier={tier}
            message="Unable to load titles right now."
          />
        ) : total === 0 ? (
          <CurvedGhostShelf
            tier={tier}
            message="New titles are coming soon."
          />
        ) : (
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured titles"
            onKeyDown={handleShelfKeyDown}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            className="mt-10 sm:mt-14 select-none touch-pan-y"
          >
            <div className="relative mx-auto flex items-center justify-center">
              {showControls && (
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={activeIndex === 0}
                  aria-label="Previous featured title"
                  className="hidden sm:inline-flex absolute left-0 z-30 h-11 w-11 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--white)_10%,transparent)] text-[var(--white)] transition-colors hover:bg-[color-mix(in_srgb,var(--white)_18%,transparent)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint)]"
                >
                  <ArrowLeft className="h-5 w-5 stroke-[2]" aria-hidden="true" />
                </button>
              )}

              {/* 3D Curved Perspective Track */}
              <div
                className="relative flex h-[390px] w-full items-start justify-center pt-2 sm:h-[440px] lg:h-[520px]"
                style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
              >
                {sortedItems.map((item, index) => {
                  const offset = index - activeIndex;
                  const isActive = index === activeIndex;
                  const curveStyle = getCurveStyle(offset, tier);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleItemClick(item, index)}
                      aria-label={`${item.title}, ${index + 1} of ${total}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`shelf-item-transition absolute w-[220px] sm:w-[240px] lg:w-[300px] cursor-pointer rounded-[12px] bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mint)] ${
                        isActive ? 'shelf-active-book' : ''
                      }`}
                      style={curveStyle}
                    >
                      <ShelfCover item={item} isActive={isActive} />
                    </button>
                  );
                })}
              </div>

              {showControls && (
                <button
                  type="button"
                  onClick={goNext}
                  disabled={activeIndex === total - 1}
                  aria-label="Next featured title"
                  className="hidden sm:inline-flex absolute right-0 z-30 h-11 w-11 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--white)_10%,transparent)] text-[var(--white)] transition-colors hover:bg-[color-mix(in_srgb,var(--white)_18%,transparent)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint)]"
                >
                  <ArrowRight className="h-5 w-5 stroke-[2]" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Active Book Caption (Title, Author if present, Book tag) */}
            {activeItem && (
              <div
                key={activeItem.id}
                className="shelf-caption-fade mx-auto mt-2 max-w-[440px] text-center"
              >
                <div className="flex items-center justify-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-[var(--mint)] px-2.5 py-0.5 font-heading text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
                    Book
                  </span>
                </div>

                <h3 className="mt-2.5 font-heading text-[1.25rem] sm:text-[1.375rem] font-bold leading-snug text-[var(--white)]">
                  {activeItem.title}
                </h3>

                {activeItem.author && (
                  <p className="mt-1 font-sans text-[15px] text-[color-mix(in_srgb,var(--white)_75%,transparent)]">
                    {activeItem.author}
                  </p>
                )}
              </div>
            )}

            {/* Pagination Dots + Mobile Prev/Next when more than 3 items */}
            {showControls && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={activeIndex === 0}
                  aria-label="Previous featured title"
                  className="inline-flex sm:hidden h-11 w-11 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--white)_10%,transparent)] text-[var(--white)] disabled:opacity-35 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint)]"
                >
                  <ArrowLeft className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                </button>

                <div className="flex items-center gap-2">
                  {sortedItems.map((item, index) => {
                    const isCurrent = index === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIndex(index)}
                        aria-label={`Show ${item.title}`}
                        aria-current={isCurrent ? 'true' : undefined}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint)] ${
                          isCurrent
                            ? 'w-6 bg-[var(--mint)]'
                            : 'w-2 bg-[color-mix(in_srgb,var(--white)_35%,transparent)] hover:bg-[color-mix(in_srgb,var(--white)_60%,transparent)]'
                        }`}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={goNext}
                  disabled={activeIndex === total - 1}
                  aria-label="Next featured title"
                  className="inline-flex sm:hidden h-11 w-11 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--white)_10%,transparent)] text-[var(--white)] disabled:opacity-35 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint)]"
                >
                  <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </Container>
    </section>
  );
}
