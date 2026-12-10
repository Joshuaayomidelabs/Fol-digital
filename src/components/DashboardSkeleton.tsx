import { Container } from './Container';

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
