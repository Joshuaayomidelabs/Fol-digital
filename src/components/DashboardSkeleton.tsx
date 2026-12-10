export function DashboardSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading dashboard"
      className="min-h-[calc(100vh-var(--nav-height))] bg-[var(--page)] text-[var(--ink)]"
    >
      {/* Mobile horizontal nav placeholder */}
      <div className="flex items-center gap-2 overflow-hidden border-b border-[var(--border-ink)] bg-[var(--white)] px-4 py-3 md:hidden">
        {[0, 1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="h-9 w-24 shrink-0 rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
          />
        ))}
      </div>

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
        <div className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">
          <div className="mx-auto max-w-[1240px] space-y-6">
            {/* Welcome band skeleton */}
            <div className="rounded-[24px] border border-[var(--border-ink)] bg-[var(--white)] p-6 sm:p-8 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]">
              <div className="max-w-[600px]">
                <div className="h-3.5 w-24 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-3 h-10 w-72 sm:w-96 max-w-full rounded-xl bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-3 h-5 w-full max-w-[460px] rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-6 h-[52px] w-full max-w-[560px] rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
              </div>
            </div>

            {/* Grid matching desktop & mobile sections */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
              {/* Two cards row */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:col-span-8 xl:row-start-1">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className="min-h-[210px] rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]"
                  >
                    <div className="h-6 w-44 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                    <div className="mt-5 flex gap-4">
                      <div className="h-28 w-20 shrink-0 rounded-[10px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                      <div className="flex-1 space-y-3">
                        <div className="h-5 w-3/4 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                        <div className="h-4 w-1/2 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                        <div className="h-10 w-36 rounded-full bg-[var(--mint-tint)] animate-pulse motion-reduce:animate-none" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Learning Journey panel */}
              <div className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)] xl:col-span-4 xl:col-start-9 xl:row-start-1 xl:row-span-2">
                <div className="h-6 w-48 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-5 grid grid-cols-2 gap-3">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="h-24 rounded-[16px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
                    />
                  ))}
                </div>
                <div className="mt-6 h-40 rounded-[16px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
              </div>

              {/* Explore the Library 4 cards */}
              <div className="xl:col-span-8 xl:row-start-2">
                <div className="h-7 w-48 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="h-48 rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-4 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]"
                    >
                      <div className="h-24 rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                      <div className="mt-3 h-5 w-20 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                      <div className="mt-2 h-4 w-full rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended + Study Journal bottom row */}
              <div className="h-52 rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)] xl:col-span-7 xl:row-start-3">
                <div className="h-6 w-44 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-4 h-28 rounded-[16px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
              </div>

              <div className="h-52 rounded-[20px] bg-[var(--mint-tint)] p-6 xl:col-span-5 xl:col-start-8 xl:row-start-3">
                <div className="h-6 w-36 rounded bg-[color-mix(in_srgb,var(--white)_70%,transparent)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-3 h-12 w-full rounded bg-[color-mix(in_srgb,var(--white)_70%,transparent)] animate-pulse motion-reduce:animate-none" />
                <div className="mt-5 h-8 w-28 rounded-full bg-[color-mix(in_srgb,var(--white)_70%,transparent)] animate-pulse motion-reduce:animate-none" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
