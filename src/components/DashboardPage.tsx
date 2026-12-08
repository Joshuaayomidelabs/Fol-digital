import { useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  GraduationCap,
  Headphones,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { Button } from './Button';
import { Container } from './Container';

const EXPLORE_TILES = [
  { title: 'Books', to: '/books', icon: BookOpen },
  { title: 'Teachings', to: '/library', icon: FileText },
  { title: 'Audio', to: '/media', icon: Headphones },
  { title: 'Courses', to: '/courses', icon: GraduationCap },
];

export function DashboardSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading dashboard"
      className="relative overflow-hidden bg-[var(--white)] text-[var(--ink)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -right-24 -top-24 h-[340px] w-[340px] rounded-full bg-[var(--mint-tint)] opacity-60" />
      </div>

      <Container className="relative z-10 py-12 sm:py-16 lg:py-20">
        {/* Header skeleton */}
        <div className="max-w-[640px]">
          <div className="h-4 w-28 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-4 h-10 w-72 sm:w-96 rounded-xl bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-4 h-5 w-80 max-w-full rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
        </div>

        {/* Two large white cards skeleton */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {[0, 1].map((key) => (
            <div
              key={key}
              className="flex min-h-[196px] flex-col justify-between rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-6 sm:p-8 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_8%,transparent)]"
            >
              <div>
                <div className="h-6 w-40 rounded-lg bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-3 h-5 w-64 max-w-full rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
              </div>
              <div className="mt-6 h-[44px] w-44 rounded-full bg-[var(--mint-tint)] animate-pulse motion-reduce:animate-none" />
            </div>
          ))}
        </div>

        {/* Explore 4-tile grid skeleton */}
        <div className="mt-12">
          <div className="h-7 w-28 rounded-lg bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {[0, 1, 2, 3].map((key) => (
              <div
                key={key}
                className="flex min-h-[144px] flex-col justify-between rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-5 sm:p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_8%,transparent)]"
              >
                <div className="h-11 w-11 rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-5 flex items-center justify-between gap-2">
                  <div className="h-5 w-20 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                  <div className="h-4 w-4 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Wide Study journal card skeleton */}
        <div className="mt-12 rounded-[20px] bg-[var(--mint-tint)] p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="h-6 w-36 rounded-lg bg-[color-mix(in_srgb,var(--white)_70%,transparent)] animate-pulse motion-reduce:animate-none" />
              <div className="mt-2.5 h-5 w-72 max-w-full rounded bg-[color-mix(in_srgb,var(--white)_70%,transparent)] animate-pulse motion-reduce:animate-none" />
            </div>
            <div className="h-7 w-28 rounded-full bg-[color-mix(in_srgb,var(--white)_70%,transparent)] animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
      </Container>
    </section>
  );
}

export function DashboardPage() {
  const { user, profile, loading } = useAuth();
  const [sectionRef, isVisible] = useInViewOnce<HTMLElement>(0.15);

  useEffect(() => {
    document.title = 'Dashboard | FOL Digital Library';
    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    if (robotsMeta?.getAttribute('content') === 'noindex') {
      robotsMeta.remove();
    }
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  const rawName = (
    profile?.full_name ||
    (typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : '')
  ).trim();
  const firstName = rawName ? rawName.split(/\s+/)[0] : '';

  return (
    <section
      ref={sectionRef}
      aria-labelledby="dashboard-heading"
      className="relative overflow-hidden bg-[var(--white)] text-[var(--ink)]"
    >
      {/* Very soft --mint-tint circle cropped at one corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="anim-drift-a absolute -right-24 -top-24 h-[340px] w-[340px] rounded-full bg-[var(--mint-tint)] opacity-60" />
      </div>

      <Container className="relative z-10 py-12 sm:py-16 lg:py-20">
        {/* 1. Header */}
        <div
          className={`max-w-[680px] reveal-fade-up-28 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
          }`}
        >
          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]">
            DASHBOARD
          </p>
          <h1
            id="dashboard-heading"
            className="mt-3 font-heading text-[2rem] leading-[1.08] sm:text-[2.5rem] lg:text-[2.85rem] font-bold tracking-[-0.025em] text-[var(--ink)] text-balance"
          >
            {firstName ? `Welcome back, ${firstName}.` : 'Welcome back.'}
          </h1>
          <p className="mt-3 font-sans text-[16px] sm:text-[17px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
            Pick up where you left off, or explore something new.
          </p>
        </div>

        {/* 2. Row of two large white cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div
            className={`reveal-fade-up-28 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
            }`}
            style={{ transitionDelay: isVisible ? '60ms' : '0ms' }}
          >
            <div className="flex h-full min-h-[196px] flex-col justify-between rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-6 sm:p-8 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_8%,transparent)]">
              <div>
                <h2 className="font-heading text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                  Continue reading
                </h2>
                <p className="mt-2 font-sans text-[15px] sm:text-[16px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
                  You haven&apos;t started anything yet.
                </p>
              </div>
              <div className="mt-6">
                <Button variant="primary" size="md" to="/library">
                  <span>Browse the Library</span>
                  <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>

          <div
            className={`reveal-fade-up-28 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
            }`}
            style={{ transitionDelay: isVisible ? '120ms' : '0ms' }}
          >
            <div className="flex h-full min-h-[196px] flex-col justify-between rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-6 sm:p-8 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_8%,transparent)]">
              <div>
                <h2 className="font-heading text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                  My library
                </h2>
                <p className="mt-2 font-sans text-[15px] sm:text-[16px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
                  Titles you save will appear here.
                </p>
              </div>
              <div className="mt-6">
                <Button variant="secondary" size="md" to="/books">
                  <span>Explore books</span>
                  <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Section Explore: four white tiles */}
        <div
          className={`mt-12 reveal-fade-up-28 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
          }`}
          style={{ transitionDelay: isVisible ? '180ms' : '0ms' }}
        >
          <h2 className="font-heading text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-[var(--ink)]">
            Explore
          </h2>

          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {EXPLORE_TILES.map(({ title, to, icon: Icon }) => (
              <Link
                key={title}
                to={to}
                className="brand-card group flex min-h-[144px] flex-col justify-between p-5 sm:p-6 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--mint-tint)] text-[var(--mint-deep)] transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:bg-[var(--ink)] group-hover:text-[var(--white)] motion-reduce:transition-none"
                >
                  <Icon className="h-5 w-5 stroke-[1.75]" />
                </span>

                <div className="mt-5 flex min-h-[44px] items-center justify-between gap-2">
                  <span className="font-heading text-[18px] font-bold tracking-[-0.015em] text-[var(--ink)]">
                    {title}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 stroke-[2] text-[var(--mint-deep)] transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-1 motion-reduce:transform-none"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* 4. Wide card on --mint-tint: Study journal (not a link) */}
        <div
          className={`mt-12 reveal-fade-up-28 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
          }`}
          style={{ transitionDelay: isVisible ? '240ms' : '0ms' }}
        >
          <div className="flex flex-col gap-4 rounded-[20px] bg-[var(--mint-tint)] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 className="font-heading text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                Study journal
              </h2>
              <p className="mt-1.5 font-sans text-[15px] sm:text-[16px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
                A private place for your notes and reflections.
              </p>
            </div>
            <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-3.5 py-1.5 font-heading text-[12px] font-bold uppercase tracking-[0.12em] text-[var(--ink)]">
              Coming soon
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
}
