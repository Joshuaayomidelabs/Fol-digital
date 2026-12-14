export function DashboardSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading dashboard"
      className="min-h-[calc(100vh-var(--nav-height))] bg-[var(--page)] text-[var(--ink)]"
    >
      <div className="flex flex-col md:flex-row">
        {/* Tablet icon rail / Desktop sidebar placeholder */}
        <aside
          aria-hidden="true"
          className="hidden md:flex md:w-[76px] lg:w-[252px] shrink-0 flex-col justify-between p-4 lg:p-6"
          style={{
            background:
              'linear-gradient(180deg, color-mix(in srgb, var(--mint-deep) 28%, var(--ink)) 0%, var(--ink) 100%)',
          }}
        >
          <div className="space-y-6">
            <div className="h-9 w-10 lg:w-32 rounded-lg bg-[rgba(255,255,255,0.12)] animate-pulse motion-reduce:animate-none" />
            <div className="space-y-2.5">
              {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="h-11 w-full rounded-[12px] bg-[rgba(255,255,255,0.08)] animate-pulse motion-reduce:animate-none"
                />
              ))}
            </div>
          </div>
          <div className="hidden lg:block space-y-2 pt-8">
            <div className="h-4 w-44 rounded bg-[rgba(255,255,255,0.1)] animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-36 rounded bg-[rgba(255,255,255,0.1)] animate-pulse motion-reduce:animate-none" />
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="min-w-0 flex-1 px-4 pt-4 pb-24 md:px-6 md:py-8 lg:px-8 xl:px-10">
          <div className="mx-auto max-w-[1240px] space-y-4 md:space-y-6">
            {/* Welcome band skeleton */}
            <div className="rounded-[24px] border border-[var(--border-ink)] bg-[var(--white)] p-5 md:p-8 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]">
              <div className="max-w-[600px]">
                <div className="h-3.5 w-24 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-3 h-9 md:h-10 w-64 md:w-96 max-w-full rounded-xl bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-3 h-4 md:h-5 w-full max-w-[460px] rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-5 md:mt-6 h-[48px] md:h-[52px] w-full max-w-[560px] rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
              </div>
            </div>

            {/* Grid matching desktop & mobile sections */}
            <div className="grid grid-cols-1 gap-4 md:gap-6 xl:grid-cols-12 xl:items-start">
              {/* Two cards row */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:col-span-8 xl:row-start-1">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className="min-h-[180px] md:min-h-[210px] rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-4 md:p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]"
                  >
                    <div className="h-6 w-44 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                    <div className="mt-4 flex gap-4">
                      <div className="h-24 md:h-28 w-[72px] md:w-20 shrink-0 rounded-[10px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                      <div className="flex-1 space-y-2.5">
                        <div className="h-5 w-3/4 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                        <div className="h-4 w-1/2 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                        <div className="h-10 w-36 rounded-full bg-[var(--mint-tint)] animate-pulse motion-reduce:animate-none" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Learning Journey panel */}
              <div className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-4 md:p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)] xl:col-span-4 xl:col-start-9 xl:row-start-1 xl:row-span-2">
                <div className="h-6 w-48 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-3 h-28 rounded-[16px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="h-24 rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
                    />
                  ))}
                  <div className="col-span-2 h-16 rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                </div>
                <div className="mt-5 h-20 rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-5 h-36 rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
              </div>

              {/* Explore the Library 4 cards */}
              <div className="xl:col-span-8 xl:row-start-2">
                <div className="h-7 w-48 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-4 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="h-44 md:h-48 rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-3.5 md:p-4 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]"
                    >
                      <div className="h-[72px] md:h-24 rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                      <div className="mt-3 h-5 w-20 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                      <div className="mt-2 h-4 w-full rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended + Study Journal bottom row */}
              <div className="h-52 rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-4 md:p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)] xl:col-span-7 xl:row-start-3">
                <div className="h-6 w-44 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-4 h-28 rounded-[16px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
              </div>

              <div className="h-44 md:h-52 rounded-[20px] bg-[var(--mint-tint)] p-4 md:p-6 xl:col-span-5 xl:col-start-8 xl:row-start-3">
                <div className="h-6 w-36 rounded bg-[color-mix(in_srgb,var(--white)_70%,transparent)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-3 h-12 w-full rounded bg-[color-mix(in_srgb,var(--white)_70%,transparent)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-5 h-8 w-28 rounded-full bg-[color-mix(in_srgb,var(--white)_70%,transparent)] animate-pulse motion-reduce:animate-none" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed bottom tab bar placeholder on mobile */}
      <div
        aria-hidden="true"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-ink)] bg-[var(--white)] md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="grid h-16 grid-cols-5 items-center px-2">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div key={idx} className="flex flex-col items-center gap-1.5">
              <div className="h-6 w-9 rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
              <div className="h-2.5 w-9 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
