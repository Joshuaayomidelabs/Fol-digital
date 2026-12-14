import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Headphones,
  HelpCircle,
  NotebookPen,
  RefreshCw,
} from 'lucide-react';
import { useGrowth } from '../../context/GrowthContext';
import type { DashboardStats } from '../../lib/dashboard';
import { BADGE_LIST } from '../../lib/growth';
import { Button } from '../Button';
import { BadgeMedallion } from '../growth/BadgeMedallion';
import { LevelBadge } from '../growth/LevelBadge';
import { LevelsInfoModal } from '../growth/LevelsInfoModal';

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
  const [levelsModalOpen, setLevelsModalOpen] = useState(false);

  const {
    progress,
    loading: growthLoading,
    error: growthError,
    hasBadge,
    refreshProgress,
  } = useGrowth();

  const completedTitlesCount = progress?.completed_item_ids.length ?? 0;

  const statTiles = [
    {
      label: 'Titles Completed',
      value: completedTitlesCount,
      icon: CheckCircle2,
    },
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
  ];

  const maxDailyCount = Math.max(
    1,
    ...stats.weeklyActivity.map((day) => day.count)
  );
  const totalWeeklyCount = stats.weeklyActivity.reduce(
    (sum, day) => sum + day.count,
    0
  );

  // Compute progress percentage toward next level
  const progressPercent = (() => {
    if (!progress) return 0;
    if (!progress.next_level) return 100;
    const currentMin = progress.level.min_points;
    const nextMin = progress.next_level.min_points;
    const span = Math.max(1, nextMin - currentMin);
    const earnedInSpan = Math.max(0, progress.total_points - currentMin);
    return Math.min(100, Math.round((earnedInSpan / span) * 100));
  })();

  const pointsToNext =
    progress?.next_level
      ? Math.max(0, progress.next_level.min_points - progress.total_points)
      : 0;

  const handleRetryAll = () => {
    onRetry();
    if (growthError) {
      void refreshProgress();
    }
  };

  return (
    <section
      id="learning-journey"
      aria-labelledby="learning-journey-heading"
      className="scroll-mt-[calc(var(--nav-height)+16px)] rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-4 md:p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="learning-journey-heading"
          className="font-heading text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
        >
          Your Learning Journey
        </h2>

        <button
          type="button"
          onClick={() => setLevelsModalOpen(true)}
          className="inline-flex min-h-[44px] items-center gap-1.5 font-heading text-[12px] font-bold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
        >
          <HelpCircle className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
          <span>How levels work</span>
        </button>
      </div>

      {loading ? (
        <div className="mt-4 space-y-5">
          <div className="h-28 rounded-[16px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-24 rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
              />
            ))}
          </div>
          <div className="h-20 rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="h-36 rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
        </div>
      ) : error ? (
        <div className="mt-5 rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-5 text-center">
          <p className="font-sans text-[14px] text-[var(--ink)]">
            Unable to load your learning activity right now.
          </p>
          <div className="mt-4 flex justify-center">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleRetryAll}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Level, Growth Points & Progress Bar */}
          <div className="mt-3 rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-4">
            {growthLoading && !progress ? (
              <div className="space-y-3">
                <div className="h-12 w-40 rounded-[12px] bg-[var(--white)] animate-pulse motion-reduce:animate-none" />
                <div className="h-2.5 w-full rounded-full bg-[var(--white)] animate-pulse motion-reduce:animate-none" />
              </div>
            ) : progress ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <LevelBadge level={progress.level} size="md" />
                  <div className="text-left sm:text-right">
                    <p className="font-heading text-[20px] font-bold leading-none text-[var(--ink)] tabular-nums">
                      {progress.total_points}
                    </p>
                    <p className="mt-1 font-sans text-[12px] font-semibold text-[var(--ink-soft)]">
                      Growth Points
                    </p>
                  </div>
                </div>

                <div className="mt-3.5">
                  <div
                    className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--white)] border border-[var(--border-ink)]"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPercent}
                    aria-label={
                      progress.next_level
                        ? `${progressPercent}% progress toward ${progress.next_level.name}`
                        : "You've reached the highest level"
                    }
                  >
                    <div
                      className="h-full rounded-full bg-[var(--mint-deep)] transition-[width] duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>

                  <p className="mt-2 font-sans text-[12px] font-semibold text-[var(--ink-soft)] tabular-nums">
                    {progress.next_level
                      ? `${pointsToNext} more ${
                          pointsToNext === 1 ? 'point' : 'points'
                        } to ${progress.next_level.name}`
                      : "You've reached the highest level"}
                  </p>

                  {progress.total_points === 0 && (
                    <p className="mt-1.5 font-sans text-[12px] leading-snug text-[var(--ink-soft)]">
                      Finish a title and pass its quiz to start earning Growth
                      Points.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <p className="font-sans text-[13px] leading-relaxed text-[var(--ink-soft)]">
                Finish a title and pass its quiz to start earning Growth Points.
              </p>
            )}
          </div>

          {/* 2x2 Real Stat Tiles + Notes link tile */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 md:gap-3">
            {statTiles.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="rounded-[14px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-3 md:p-3.5"
              >
                <Icon
                  className="h-4 w-4 stroke-[2] text-[var(--mint-deep)]"
                  aria-hidden="true"
                />
                <p className="mt-2 font-heading text-[22px] md:text-[24px] font-bold leading-none tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                  {value}
                </p>
                <p className="mt-1.5 font-sans text-[12px] font-semibold leading-snug text-[var(--ink-soft)]">
                  {label}
                </p>
              </div>
            ))}

            <Link
              to="/dashboard/journal"
              className="group col-span-2 flex items-center justify-between gap-3 rounded-[14px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-3 md:p-3.5 transition-colors duration-[var(--dur-fast)] hover:border-[var(--mint-deep)] hover:bg-[var(--mint-tint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--white)] border border-[var(--border-ink)] text-[var(--mint-deep)]">
                  <NotebookPen className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-heading text-[20px] md:text-[22px] font-bold leading-none tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                    {stats.notesCount}
                  </p>
                  <p className="mt-1 font-sans text-[12px] font-semibold leading-snug text-[var(--ink-soft)]">
                    Notes
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 font-heading text-[12px] font-bold text-[var(--mint-deep)]">
                <span>Journal</span>
                <ArrowRight
                  className="h-3.5 w-3.5 stroke-[2] transition-transform duration-[var(--dur-fast)] group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </div>

          {/* Your Badges Row */}
          <div className="mt-5 border-t border-[var(--border-ink)] pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-heading text-[15px] font-bold text-[var(--ink)]">
                Your Badges
              </h3>
              <span className="font-sans text-[12px] font-semibold text-[var(--ink-soft)] tabular-nums">
                {progress?.badges.length ?? 0} / {BADGE_LIST.length}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-1.5 sm:gap-2">
              {BADGE_LIST.map((badge) => (
                <BadgeMedallion
                  key={badge.key}
                  badgeKey={badge.key}
                  earned={hasBadge(badge.key)}
                  compact
                />
              ))}
            </div>
          </div>

          {/* Weekly Activity Bar Chart */}
          <div className="mt-5 border-t border-[var(--border-ink)] pt-5">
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
                  className="grid grid-cols-7 items-end gap-1 md:gap-2 pt-7"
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
                        className="relative flex min-w-0 flex-col items-center gap-1.5 md:gap-2"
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
                            className={`block w-full max-w-[20px] md:max-w-[26px] rounded-t-[6px] md:rounded-t-[7px] transition-opacity duration-[var(--dur-fast)] ${
                              day.count > 0
                                ? 'bg-gradient-to-t from-[var(--mint-deep)] to-[var(--mint)] group-hover:opacity-85'
                                : 'bg-[var(--mint-tint)] opacity-70'
                            }`}
                            style={{ height: `${barHeightPx}px` }}
                          />
                        </button>

                        <span className="font-sans text-[10px] md:text-[11px] font-semibold text-[var(--ink-soft)]">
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

      <LevelsInfoModal
        open={levelsModalOpen}
        currentLevelKey={progress?.level.key}
        onClose={() => setLevelsModalOpen(false)}
      />
    </section>
  );
}
