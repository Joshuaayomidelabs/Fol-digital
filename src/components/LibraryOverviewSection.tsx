import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  FileText,
  GraduationCap,
  Headphones,
} from 'lucide-react';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { Container } from './Container';

const LIBRARY_ITEMS = [
  {
    title: 'Books',
    description: 'Read and study at your own pace.',
    to: '/library?type=book',
    icon: BookOpen,
  },
  {
    title: 'Teachings',
    description: 'Messages and study notes in one place.',
    to: '/library?type=teaching',
    icon: FileText,
  },
  {
    title: 'Audio',
    description: 'Listen wherever you are.',
    to: '/library?type=audio',
    icon: Headphones,
  },
  {
    title: 'Courses',
    description: 'Structured learning, step by step.',
    to: '/library?type=course',
    icon: GraduationCap,
  },
];

export function LibraryOverviewSection() {
  const [sectionRef, isVisible] = useInViewOnce<HTMLElement>(0.15);

  return (
    <section
      ref={sectionRef}
      id="library-overview"
      aria-labelledby="library-overview-heading"
      className="relative scroll-mt-[var(--nav-height)] overflow-hidden bg-[var(--mint-tint)] text-[var(--ink)]"
    >
      {/* Decorative soft circles cropped along outer edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="anim-drift-a absolute -right-24 -top-24 h-[260px] w-[260px] rounded-full bg-[var(--white)] opacity-75" />
        <div className="anim-drift-b absolute -left-20 -bottom-24 h-[240px] w-[240px] rounded-full bg-[color-mix(in_srgb,var(--mint)_20%,transparent)]" />
      </div>

      <Container className="relative z-10 py-16 sm:py-20 lg:py-28">
        {/* Label and heading fade up together on scroll */}
        <div
          className={`max-w-[720px] reveal-fade-up-28 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
          }`}
        >
          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]">
            THE LIBRARY
          </p>

          <h2
            id="library-overview-heading"
            className="mt-4 font-heading text-[2rem] leading-[1.08] sm:text-[2.5rem] lg:text-[2.85rem] font-bold tracking-[-0.025em] text-[var(--ink)] text-balance"
          >
            Everything you need to read, listen and grow.
          </h2>
        </div>

        {/* Four white cards */}
        <div className="mt-12 sm:mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {LIBRARY_ITEMS.map(({ title, description, to, icon: Icon }, index) => (
            <div
              key={title}
              className={`reveal-fade-up-28 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
              }`}
              style={{
                transitionDelay: isVisible ? `${(index + 1) * 80}ms` : '0ms',
              }}
            >
              <article className="brand-card group flex h-full min-w-0 flex-col justify-between p-7 sm:p-8">
                <div>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--mint-tint)] text-[var(--mint-deep)] transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:bg-[var(--ink)] group-hover:text-[var(--white)]"
                  >
                    <Icon className="h-5 w-5 stroke-[1.75]" />
                  </span>

                  <h3 className="mt-6 font-heading text-[22px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                    {title}
                  </h3>

                  <p className="mt-2.5 font-sans text-[15px] leading-[1.5] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
                    {description}
                  </p>
                </div>

                <div className="mt-7">
                  <Link
                    to={to}
                    className="inline-flex min-h-[44px] items-center gap-2 font-heading text-[14px] font-bold text-[var(--mint-deep)] transition-colors duration-[var(--dur-fast)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                  >
                    <span>Explore</span>
                    <ArrowRight
                      className="h-4 w-4 stroke-[2] transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-1 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
