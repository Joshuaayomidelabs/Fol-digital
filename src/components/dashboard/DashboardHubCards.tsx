import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Library,
  NotebookPen,
  RefreshCw,
} from 'lucide-react';
import { useLibraryBase } from '../../hooks/useLibraryBase';
import { getTypeLabel } from '../../lib/content';
import {
  formatRelativeTime,
  type ActivityEventEntry,
  type SavedItemEntry,
} from '../../lib/dashboard';
import { Button } from '../Button';
import { DashboardCover } from './DashboardCover';

interface ContinueCardProps {
  entry: ActivityEventEntry | null;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}

export function ContinueCard({
  entry,
  loading,
  error,
  onRetry,
}: ContinueCardProps) {
  const libraryBase = useLibraryBase();
  const item = entry?.item ?? null;

  return (
    <section
      id="continue-reading"
      aria-labelledby="continue-card-heading"
      className="scroll-mt-[calc(var(--nav-height)+16px)] flex h-full flex-col justify-between rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-4 md:p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]"
    >
      <div className="flex items-center gap-2.5">
        <BookOpen
          className="h-5 w-5 shrink-0 stroke-[2] text-[var(--mint-deep)]"
          aria-hidden="true"
        />
        <h2
          id="continue-card-heading"
          className="font-heading text-[18px] sm:text-[19px] font-bold tracking-[-0.02em] text-[var(--ink)]"
        >
          Continue where you left off
        </h2>
      </div>

      {loading ? (
        <div className="mt-4 md:mt-5 flex gap-3.5 md:gap-4">
          <div className="h-24 md:h-28 w-[72px] md:w-20 shrink-0 rounded-[10px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="flex-1 space-y-2.5">
            <div className="h-4 w-16 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-5 w-3/4 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-1/2 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-10 w-32 rounded-full bg-[var(--mint-tint)] animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
      ) : error ? (
        <div className="mt-4 md:mt-5 rounded-[14px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-4">
          <p className="font-sans text-[14px] text-[var(--ink)]">
            Unable to load your recent reading activity.
          </p>
          <div className="mt-3">
            <Button type="button" variant="secondary" size="md" onClick={onRetry}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </Button>
          </div>
        </div>
      ) : !item || !entry ? (
        <div className="mt-4 flex flex-1 flex-col justify-between">
          <div>
            <p className="font-heading text-[16px] font-bold text-[var(--ink)]">
              Your reading journey starts here.
            </p>
            <p className="mt-1.5 font-sans text-[14px] leading-[1.55] text-[var(--ink-soft)]">
              Explore the FOL library and discover your first title.
            </p>
          </div>
          <div className="mt-4 md:mt-5">
            <Button
              variant="primary"
              size="md"
              to={libraryBase}
              className="w-full md:w-auto"
            >
              <span>Browse the Library</span>
              <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 md:mt-5 flex flex-1 flex-row items-center gap-3.5 md:gap-4">
          <DashboardCover
            coverPath={item.cover_path}
            title={item.title}
            className="w-[72px] md:w-[82px] shrink-0 shadow-[0_6px_16px_color-mix(in_srgb,var(--ink)_10%,transparent)]"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-sans text-[12px] font-bold text-[var(--mint-deep)]">
              <span>{getTypeLabel(item.type)}</span>
              <span aria-hidden="true" className="text-[var(--ink-soft)]">
                ·
              </span>
              <span className="font-semibold text-[var(--ink-soft)]">
                Last opened {formatRelativeTime(entry.createdAt)}
              </span>
            </div>

            <h3 className="mt-1 line-clamp-2 font-heading text-[16px] md:text-[17px] font-bold leading-snug text-[var(--ink)]">
              {item.title}
            </h3>

            <div className="mt-3 md:mt-4">
              <Button variant="primary" size="md" to={`${libraryBase}/${item.slug}`}>
                <span>Open again</span>
                <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

interface YourLibraryCardProps {
  items: SavedItemEntry[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}

export function YourLibraryCard({
  items,
  loading,
  error,
  onRetry,
}: YourLibraryCardProps) {
  const libraryBase = useLibraryBase();
  const hasOverflow = items.length > 6;
  const visibleItems = hasOverflow ? items.slice(0, 6) : items;
  const remainingCount = items.length - 6;

  return (
    <section
      id="your-library"
      aria-labelledby="your-library-heading"
      className="flex h-full flex-col justify-between rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-4 md:p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Library
              className="h-5 w-5 shrink-0 stroke-[2] text-[var(--mint-deep)]"
              aria-hidden="true"
            />
            <h2
              id="your-library-heading"
              className="font-heading text-[18px] sm:text-[19px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              Your Library
            </h2>
          </div>

          <Link
            to="/dashboard/saved"
            className="inline-flex min-h-[44px] -my-2 md:my-0 md:min-h-[32px] shrink-0 items-center gap-1 font-heading text-[13px] font-bold text-[var(--mint-deep)] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
          </Link>
        </div>

        <p className="mt-1 font-sans text-[14px] text-[var(--ink-soft)]">
          Your saved books and resources.
        </p>
      </div>

      {loading ? (
        <div className="mt-4 md:mt-5 flex items-center gap-3 overflow-hidden">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="aspect-[2/3] w-[96px] md:w-[76px] shrink-0 rounded-[10px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : error ? (
        <div className="mt-4 md:mt-5 rounded-[14px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-4">
          <p className="font-sans text-[14px] text-[var(--ink)]">
            Unable to load your saved titles right now.
          </p>
          <div className="mt-3">
            <Button type="button" variant="secondary" size="md" onClick={onRetry}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </Button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-4 flex flex-1 flex-col justify-between">
          <p className="font-sans text-[14px] leading-[1.55] text-[var(--ink-soft)]">
            Your library is waiting to be filled.
          </p>
          <div className="mt-4 md:mt-5">
            <Button
              variant="secondary"
              size="md"
              to="/dashboard/books"
              className="w-full md:w-auto"
            >
              <span>Explore Books</span>
              <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="relative mt-4 md:mt-5">
          <div className="flex items-center gap-3 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-1 pr-6 md:pr-0">
            {visibleItems.map(({ item }) => (
              <Link
                key={item.id}
                to={`${libraryBase}/${item.slug}`}
                title={item.title}
                aria-label={`${item.title} (saved)`}
                className="group relative block w-[96px] md:w-[76px] shrink-0 snap-start rounded-[12px] transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:-translate-y-1 motion-reduce:transform-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
              >
                <DashboardCover
                  coverPath={item.cover_path}
                  title={item.title}
                  compact
                  className="w-full shadow-[0_6px_14px_color-mix(in_srgb,var(--ink)_10%,transparent)]"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--white)] text-[var(--mint-deep)] shadow-sm"
                >
                  <Bookmark className="h-3 w-3 fill-current stroke-[2]" />
                </span>
              </Link>
            ))}

            {hasOverflow && (
              <Link
                to="/dashboard/saved"
                aria-label={`View all ${items.length} saved resources`}
                className="flex aspect-[2/3] w-[96px] md:w-[76px] shrink-0 snap-start flex-col items-center justify-center rounded-[12px] border border-[var(--border-ink)] bg-[var(--mint-tint)] font-heading text-[16px] font-bold text-[var(--mint-deep)] transition-colors duration-[var(--dur-fast)] hover:bg-[var(--mint)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] tabular-nums"
              >
                +{remainingCount}
              </Link>
            )}
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[var(--white)] to-transparent md:hidden"
          />
        </div>
      )}
    </section>
  );
}

export function StudyJournalCard({ notesCount = 0 }: { notesCount?: number }) {
  return (
    <section
      aria-labelledby="study-journal-heading"
      className="relative overflow-hidden rounded-[20px] border border-[color-mix(in_srgb,var(--mint-deep)_16%,transparent)] p-4 md:p-6"
      style={{
        background:
          'linear-gradient(125deg, var(--mint-tint) 0%, color-mix(in srgb, var(--mint) 26%, var(--mint-tint)) 100%)',
      }}
    >
      <div className="flex flex-col items-start gap-3.5 md:flex-row md:items-center md:gap-5">
        {/* Notebook-style visual panel */}
        <div
          aria-hidden="true"
          className="relative flex h-14 w-14 md:h-[112px] md:w-[96px] shrink-0 items-center justify-center rounded-[14px] border border-[color-mix(in_srgb,var(--ink)_15%,transparent)] shadow-[0_10px_22px_color-mix(in_srgb,var(--ink)_12%,transparent)]"
          style={{
            background:
              'linear-gradient(155deg, color-mix(in srgb, var(--mint-deep) 45%, var(--ink)) 0%, var(--ink) 100%)',
          }}
        >
          <span className="hidden md:block absolute inset-y-2 left-2.5 w-[2px] rounded-full bg-[color-mix(in_srgb,var(--mint)_55%,transparent)]" />
          <div className="flex flex-col items-center gap-1.5 md:pl-1.5 text-[var(--mint)]">
            <NotebookPen className="h-6 w-6 md:h-8 md:w-8 stroke-[1.6]" />
            <span className="hidden md:inline font-heading text-[10px] font-bold tracking-[0.14em] text-[var(--mint-tint)]">
              FOL
            </span>
          </div>
        </div>

        {/* Copy + Open Study Journal link */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="study-journal-heading"
              className="font-heading text-[18px] md:text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              Study Journal
            </h2>
            {notesCount > 0 && (
              <span className="font-sans text-[12px] font-bold text-[var(--mint-deep)] tabular-nums">
                {notesCount} {notesCount === 1 ? 'note' : 'notes'}
              </span>
            )}
          </div>
          <p className="mt-1.5 font-sans text-[14px] sm:text-[15px] leading-[1.55] text-[color-mix(in_srgb,var(--ink)_82%,transparent)]">
            A private space for your notes, reflections and key takeaways.
          </p>
          <div className="mt-3.5 md:mt-4">
            <Button
              variant="secondary"
              size="md"
              to="/dashboard/journal"
              className="w-full md:w-auto bg-[var(--white)]"
            >
              <span>Open Study Journal</span>
              <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
