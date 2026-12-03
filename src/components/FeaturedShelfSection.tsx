import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { Button } from './Button';
import { Container } from './Container';

const SHELF_ITEMS = [
  { id: '01', category: 'Books', to: '/books' },
  { id: '02', category: 'Teachings', to: '/library' },
  { id: '03', category: 'Books', to: '/books' },
  { id: '04', category: 'Courses', to: '/courses' },
];

const COVER_VARIANTS = [
  {
    cover: 'bg-[var(--mint)] text-[var(--ink)]',
    spine:
      'bg-[color-mix(in_srgb,var(--ink)_10%,transparent)] border-r border-[color-mix(in_srgb,var(--ink)_18%,transparent)]',
  },
  {
    cover: 'bg-[var(--mint-tint)] text-[var(--ink)]',
    spine:
      'bg-[color-mix(in_srgb,var(--ink)_7%,transparent)] border-r border-[color-mix(in_srgb,var(--ink)_15%,transparent)]',
  },
  {
    cover: 'bg-[var(--white)] text-[var(--ink)]',
    spine:
      'bg-[color-mix(in_srgb,var(--ink)_6%,transparent)] border-r border-[color-mix(in_srgb,var(--ink)_14%,transparent)]',
  },
  {
    cover: 'bg-[var(--mint-deep)] text-[var(--white)]',
    spine:
      'bg-[color-mix(in_srgb,var(--ink)_18%,transparent)] border-r border-[color-mix(in_srgb,var(--white)_22%,transparent)]',
  },
];

export function FeaturedShelfSection() {
  const [sectionRef, isVisible] = useInViewOnce<HTMLElement>(0.15);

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
            to="/books"
            className="self-start sm:self-auto focus-visible:outline-[var(--mint)]"
          >
            <span>View all books</span>
            <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SHELF_ITEMS.map(({ id, category, to }, index) => {
            const variant = COVER_VARIANTS[index % COVER_VARIANTS.length];
            return (
              <div
                key={id}
                className={`reveal-fade-up-28 ${
                  isVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-7'
                }`}
                style={{
                  transitionDelay: isVisible ? `${(index + 1) * 80}ms` : '0ms',
                }}
              >
                <Link
                  to={to}
                  className="group block h-full rounded-[20px] border border-[color-mix(in_srgb,var(--white)_12%,transparent)] bg-[color-mix(in_srgb,var(--white)_6%,transparent)] p-5 transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:-translate-y-1.5 hover:rotate-2 active:scale-[0.98] motion-reduce:transform-none motion-reduce:hover:translate-y-0 motion-reduce:hover:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--mint)]"
                >
                  <div
                    className={`relative aspect-[3/4] w-full overflow-hidden rounded-[14px] ${variant.cover} flex items-center justify-center pl-6 pr-4 py-4 text-center shadow-[0_6px_18px_color-mix(in_srgb,var(--ink)_40%,transparent)] transition-shadow duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:shadow-[0_18px_36px_color-mix(in_srgb,var(--mint)_24%,transparent)] motion-reduce:transition-none`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 w-[10px] ${variant.spine}`}
                    />
                    <span className="font-heading text-sm font-bold">
                      Cover coming soon
                    </span>
                  </div>

                  <h3 className="mt-4 font-heading text-[17px] font-bold leading-snug text-[var(--white)]">
                    Book title
                  </h3>
                  <p className="mt-1 font-sans text-[14px] leading-snug text-[color-mix(in_srgb,var(--white)_75%,transparent)]">
                    Author name
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[color-mix(in_srgb,var(--white)_12%,transparent)] pt-3">
                    <span className="font-sans text-[12px] font-bold uppercase tracking-[0.12em] text-[color-mix(in_srgb,var(--white)_80%,transparent)]">
                      {category}
                    </span>
                    <ArrowRight
                      className="h-4 w-4 stroke-[2] text-[var(--mint)] transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-1 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
