import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { fetchPublished, type ContentItem } from '../lib/content';
import { Button } from './Button';
import { Container } from './Container';
import { ContentCard } from './ContentCard';

function ShelfSkeletonRow() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading featured titles"
      className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
    >
      {[0, 1, 2, 3].map((slot) => (
        <div
          key={slot}
          className="flex flex-col rounded-[20px] border border-[color-mix(in_srgb,var(--white)_12%,transparent)] bg-[color-mix(in_srgb,var(--white)_6%,transparent)] p-5"
        >
          <div className="aspect-[2/3] w-full rounded-[14px] bg-[color-mix(in_srgb,var(--white)_10%,transparent)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-4 h-5 w-4/5 rounded bg-[color-mix(in_srgb,var(--white)_14%,transparent)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-2 h-4 w-1/2 rounded bg-[color-mix(in_srgb,var(--white)_10%,transparent)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-4 flex items-center justify-between border-t border-[color-mix(in_srgb,var(--white)_12%,transparent)] pt-3">
            <div className="h-4 w-20 rounded bg-[color-mix(in_srgb,var(--white)_12%,transparent)] animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-4 rounded bg-[color-mix(in_srgb,var(--white)_12%,transparent)] animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FeaturedShelfSection() {
  const [sectionRef, isVisible] = useInViewOnce<HTMLElement>(0.15);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadShelf() {
      setLoading(true);
      setLoadError(false);

      const featuredResult = await fetchPublished({
        featured: true,
        limit: 8,
      });

      if (cancelled) return;

      if (featuredResult.error) {
        setLoadError(true);
        setItems([]);
        setLoading(false);
        return;
      }

      if (featuredResult.data.length > 0) {
        setItems(featuredResult.data);
        setLoading(false);
        return;
      }

      const recentResult = await fetchPublished({ limit: 8 });

      if (cancelled) return;

      if (recentResult.error) {
        setLoadError(true);
        setItems([]);
      } else {
        setItems(recentResult.data);
      }
      setLoading(false);
    }

    void loadShelf();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="featured-shelf"
      aria-labelledby="featured-shelf-heading"
      className="scroll-mt-[var(--nav-height)] overflow-x-clip bg-[var(--ink)] text-[var(--white)]"
    >
      <Container className="py-16 sm:py-20 lg:py-24">
        <div
          className={`flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between reveal-fade-up-28 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
          }`}
        >
          <div className="max-w-[640px]">
            <p className="font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--mint)]">
              FEATURED SHELF
            </p>
            <h2
              id="featured-shelf-heading"
              className="mt-4 font-heading text-[2rem] leading-[1.08] sm:text-[2.5rem] lg:text-[2.85rem] font-bold tracking-[-0.025em] text-[var(--white)] text-balance"
            >
              Featured library shelf.
            </h2>
          </div>

          <Button
            variant="secondaryOnInk"
            size="lg"
            to="/library"
            className="self-start sm:self-auto focus-visible:outline-[var(--mint)]"
          >
            <span>View all titles</span>
            <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
          </Button>
        </div>

        {loading ? (
          <ShelfSkeletonRow />
        ) : loadError ? (
          <div
            role="status"
            className="mt-12 rounded-[20px] border border-[color-mix(in_srgb,var(--white)_12%,transparent)] bg-[color-mix(in_srgb,var(--white)_6%,transparent)] p-8 text-center"
          >
            <p className="font-sans text-[16px] text-[color-mix(in_srgb,var(--white)_80%,transparent)]">
              Unable to load titles right now.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-12 rounded-[20px] border border-[color-mix(in_srgb,var(--white)_12%,transparent)] bg-[color-mix(in_srgb,var(--white)_6%,transparent)] p-8 sm:p-10 text-center">
            <p className="font-heading text-[18px] sm:text-[20px] font-bold text-[var(--white)]">
              New titles are coming soon.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, index) => (
              <div
                key={item.id}
                className={`reveal-fade-up-28 ${
                  isVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-7'
                }`}
                style={{
                  transitionDelay: isVisible ? `${(index + 1) * 60}ms` : '0ms',
                }}
              >
                <ContentCard item={item} surface="ink" />
              </div>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
