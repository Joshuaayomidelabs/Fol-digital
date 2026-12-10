import { useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CalendarCheck,
  Headphones,
  RefreshCw,
} from 'lucide-react';
import type { DashboardStats } from '../../lib/dashboard';
import { Button } from '../Button';

interface LearningJourneyCardProps {
  stats: DashboardStats;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}

export function LearningJourneyCard({
  stats,
  loading,
  error,
  onRetry,
}: LearningJourneyCardProps) {
  const [hoveredDayKey, setHoveredDayKey] = useState<string | null>(null);

  const statTiles = [
    {
      label: 'Saved Resources',
      value: stats.savedResources,
      icon: Bookmark,
    },
    {
      label: 'Titles Opened',
      value: stats.titlesOpened,
      icon: BookOpen,
    },
    {
      label: 'Audio Sessions',
      value: stats.audioSessions,
      icon: Headphones,
    },
    {
      label: 'Active Days This Week',
      value: stats.activeDaysThisWeek,
      icon: CalendarCheck,
    },
  ];

  const maxDailyCount = Math.max(
    1,
    ...stats.weeklyActivity.map((day) => day.count)
  );
  const totalWeeklyCount = stats.weeklyActivity.reduce(
    (sum, day) => sum + day.count,
    0
  );

  return (
    <section
      aria-labelledby="learning-journey-heading"
      className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="learning-journey-heading"
          className="font-heading text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
        >
          Your Learning Journey
        </h2>
      </div>

      {loading ? (
        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-24 rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
              />
            ))}
          </div>
          <div className="h-36 rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
        </div>
      ) : error ? (
        <div className="mt-5 rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-5 text-center">
          <p className="font-sans text-[14px] text-[var(--ink)]">
            Unable to load your learning activity right now.
          </p>
          <div className="mt-4 flex justify-center">
            <Button type="button" variant="secondary" size="md" onClick={onRetry}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* 2x2 Real Stat Tiles */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            {statTiles.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="rounded-[14px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-3.5"
              >
                <Icon
                  className="h-4 w-4 stroke-[2] text-[var(--mint-deep)]"
                  aria-hidden="true"
                />
                <p className="mt-2 font-heading text-[24px] font-bold leading-none tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                  {value}
                </p>
                <p className="mt-1.5 font-sans text-[12px] font-semibold leading-snug text-[var(--ink-soft)]">
                  {label}
                </p>
              </div>
            ))}
          </div>

          {/* Weekly Activity Bar Chart */}
          <div className="mt-6 border-t border-[var(--border-ink)] pt-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-heading text-[15px] font-bold text-[var(--ink)]">
                Weekly Activity
              </h3>
              <span className="font-sans text-[12px] font-semibold text-[var(--ink-soft)] tabular-nums">
                Last 7 days
              </span>
            </div>

            {totalWeeklyCount === 0 ? (
              <div className="mt-4 flex h-32 items-center justify-center rounded-[14px] border border-dashed border-[var(--border-ink)] bg-[var(--mint-surface)] px-4 text-center">
                <p className="font-sans text-[13px] leading-relaxed text-[var(--ink-soft)]">
                  Your activity will appear here as you read and listen.
                </p>
              </div>
            ) : (
              <div className="mt-4">
                <p className="sr-only">
                  Weekly activity over the last 7 days:{' '}
                  {stats.weeklyActivity
                    .map((day) => `${day.fullDateLabel}: ${day.count}`)
                    .join(', ')}
                  .
                </p>

                <div
                  className="grid grid-cols-7 items-end gap-2 pt-7"
                  role="list"
                  aria-label="Daily activity counts for the last 7 days"
                >
                  {stats.weeklyActivity.map((day) => {
                    const ratio = day.count / maxDailyCount;
                    const barHeightPx =
                      day.count === 0 ? 6 : Math.max(16, Math.round(ratio * 84));
                    const isTooltipVisible = hoveredDayKey === day.dateKey;

                    return (
                      <div
                        key={day.dateKey}
                        role="listitem"
                        className="relative flex flex-col items-center gap-2"
                      >
                        {isTooltipVisible && (
                          <div
                            role="tooltip"
                            className="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--ink)] px-2 py-1 font-sans text-[11px] font-bold text-[var(--white)] shadow-sm tabular-nums"
                          >
                            {day.count} {day.count === 1 ? 'event' : 'events'}
                          </div>
                        )}

                        <button
                          type="button"
                          onMouseEnter={() => setHoveredDayKey(day.dateKey)}
                          onMouseLeave={() => setHoveredDayKey(null)}
                          onFocus={() => setHoveredDayKey(day.dateKey)}
                          onBlur={() => setHoveredDayKey(null)}
                          aria-label={`${day.fullDateLabel}: ${day.count} ${
                            day.count === 1 ? 'activity' : 'activities'
                          }`}
                          className="group flex h-[92px] w-full items-end justify-center rounded-md px-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                        >
                          <span
                            className={`block w-full max-w-[26px] rounded-t-[7px] transition-opacity duration-[var(--dur-fast)] ${
                              day.count > 0
                                ? 'bg-gradient-to-t from-[var(--mint-deep)] to-[var(--mint)] group-hover:opacity-85'
                                : 'bg-[var(--mint-tint)] opacity-70'
                            }`}
                            style={{ height: `${barHeightPx}px` }}
                          />
                        </button>

                        <span className="font-sans text-[11px] font-semibold text-[var(--ink-soft)]">
                          {day.dayLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
