import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  GraduationCap,
  Headphones,
} from 'lucide-react';
import { Container } from './Container';

interface LibraryOverviewSectionProps {
  onSelectCategory?: (category: string) => void;
}

const LIBRARY_ITEMS = [
  {
    title: 'Books',
    description: 'Read and study at your own pace.',
    href: '#books',
    navLabel: 'Books',
    icon: BookOpen,
  },
  {
    title: 'Teachings',
    description: 'Messages and study notes in one place.',
    href: '#teachings',
    navLabel: 'Library',
    icon: FileText,
  },
  {
    title: 'Audio',
    description: 'Listen wherever you are.',
    href: '#audio',
    navLabel: 'Media',
    icon: Headphones,
  },
  {
    title: 'Courses',
    description: 'Structured learning, step by step.',
    href: '#courses',
    navLabel: 'Courses',
    icon: GraduationCap,
  },
];

export function LibraryOverviewSection({
  onSelectCategory,
}: LibraryOverviewSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    );
  });

  useEffect(() => {
    if (isVisible) return;
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <section
      ref={sectionRef}
      id="library-overview"
      aria-labelledby="library-overview-heading"
      className="scroll-mt-[var(--nav-height)] overflow-x-clip bg-[var(--surface)] text-[var(--cream)]"
    >
      <Container
        className={`py-16 sm:py-20 lg:py-28 transition-opacity duration-[550ms] ease-[var(--ease-editorial)] motion-reduce:transition-none motion-reduce:opacity-100 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="max-w-[720px]">
          <p className="font-sans text-[12px] font-medium uppercase tracking-[0.22em] text-[var(--muted)]">
            THE LIBRARY
          </p>

          <h2
            id="library-overview-heading"
            className="mt-4 font-serif text-[2rem] leading-[1.12] sm:text-[2.5rem] lg:text-[3rem] font-normal tracking-[-0.01em] text-[var(--cream)] text-balance"
          >
            Everything you need to read, listen and grow.
          </h2>
        </div>

        <div className="relative mt-12 sm:mt-14">
          {/* Large soft radial cream glow at 8% opacity behind the glass card grid */}
          <div
            aria-hidden="true"
            className="library-grid-glow pointer-events-none absolute -inset-x-10 -inset-y-16 z-0"
          />

          <div className="relative z-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {LIBRARY_ITEMS.map(({ title, description, href, navLabel, icon: Icon }) => (
              <article
                key={title}
                className="library-glass-card group flex min-w-0 flex-col justify-between rounded-xl p-7 sm:p-8"
              >
                <div>
                  <Icon
                    className="h-6 w-6 stroke-[1.5] text-[var(--cream)]"
                    aria-hidden="true"
                  />

                  <h3 className="mt-6 font-serif text-2xl font-normal tracking-[-0.01em] text-[var(--cream)]">
                    {title}
                  </h3>

                  <p className="mt-2.5 font-sans text-[15px] leading-[1.5] text-[color-mix(in_srgb,var(--cream)_75%,transparent)]">
                    {description}
                  </p>
                </div>

                <div className="mt-7">
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectCategory?.(navLabel);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-medium text-[var(--cream)] transition-colors duration-[180ms] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--cream)]"
                  >
                    <span>Explore</span>
                    <ArrowRight
                      className="h-4 w-4 stroke-[1.75] transition-transform duration-[180ms] ease-[var(--ease-editorial)] group-hover:translate-x-1 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
