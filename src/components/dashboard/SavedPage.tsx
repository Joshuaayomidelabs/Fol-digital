import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, BookmarkMinus, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchSavedItems,
  toggleSaved,
  type SavedItemEntry,
} from '../../lib/dashboard';
import { Button } from '../Button';
import { ContentCard } from '../ContentCard';

function SavedGridSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading saved resources"
      className="mt-6 md:mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6 lg:grid-cols-4"
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="flex min-w-0 flex-col rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-3.5 sm:p-5 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]"
        >
          <div className="aspect-[2/3] w-full rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-4 h-5 w-4/5 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-2 h-4 w-1/2 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-4 h-8 w-24 rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}

export function SavedPage() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? '';

  const [entries, setEntries] = useState<SavedItemEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [removingIds, setRemovingIds] = useState<Record<string, boolean>>({});
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Saved | FOL Digital Library';
    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    if (robotsMeta?.getAttribute('content') === 'noindex') {
      robotsMeta.remove();
    }
  }, []);

  const loadSaved = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setLoadError(false);
    setActionError(null);
    const { data, error } = await fetchSavedItems(userId);
    setEntries(data);
    setLoadError(Boolean(error));
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    if (authLoading || !userId) return;
    void loadSaved();
  }, [authLoading, userId, loadSaved]);

  const handleRemove = async (entry: SavedItemEntry) => {
    const itemId = entry.item.id;
    if (!userId || removingIds[itemId]) return;

    const previousEntries = entries;
    setActionError(null);
    setRemovingIds((prev) => ({ ...prev, [itemId]: true }));
    setEntries((prev) => prev.filter((e) => e.item.id !== itemId));

    try {
      const { saved, error } = await toggleSaved(userId, itemId);
      if (error || saved) {
        setEntries(previousEntries);
        setActionError('Unable to remove this title right now. Please try again.');
      }
    } catch {
      setEntries(previousEntries);
      setActionError('Unable to remove this title right now. Please try again.');
    } finally {
      setRemovingIds((prev) => {
        const next = { ...prev };
        delete next[itemId];
        return next;
      });
    }
  };

  return (
    <section
      aria-labelledby="saved-page-heading"
      className="text-[var(--ink)]"
    >
      <div className="max-w-[680px]">
        <p className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
          YOUR LIBRARY
        </p>
        <h1
          id="saved-page-heading"
          className="mt-2 font-heading text-[1.85rem] leading-[1.1] sm:text-[2.25rem] lg:text-[2.5rem] font-bold tracking-[-0.025em] text-[var(--ink)] text-balance"
        >
          Saved
        </h1>
        <p className="mt-2.5 font-sans text-[15px] sm:text-[16px] leading-[1.6] text-[var(--ink-soft)]">
          Your saved books and resources.
        </p>
      </div>

      {actionError && (
        <div
          role="alert"
          className="mt-6 max-w-[540px] rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-[14px] font-semibold text-red-700"
        >
          {actionError}
        </div>
      )}

      {loading || authLoading ? (
        <SavedGridSkeleton />
      ) : loadError ? (
        <div
          role="status"
          className="mt-6 md:mt-8 rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-5 md:p-10 text-center"
        >
          <p className="font-sans text-[16px] text-[var(--ink)]">
            Unable to load your saved titles right now.
          </p>
          <div className="mt-5 flex justify-center">
            <Button type="button" variant="secondary" size="md" onClick={loadSaved}>
              <RefreshCw className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              <span>Retry</span>
            </Button>
          </div>
        </div>
      ) : entries.length === 0 ? (
        <div className="mt-6 md:mt-8 rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-5 md:p-10 text-center">
          <p className="font-heading text-[18px] sm:text-[20px] font-bold text-[var(--ink)]">
            Your library is waiting to be filled.
          </p>
          <div className="mt-5 flex justify-center">
            <Button
              variant="primary"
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
        <div className="mt-6 md:mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {entries.map((entry) => {
            const isRemoving = Boolean(removingIds[entry.item.id]);
            return (
              <div key={entry.item.id} className="flex min-w-0 flex-col gap-2">
                <div className="flex-1">
                  <ContentCard item={entry.item} surface="light" />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(entry)}
                  disabled={isRemoving}
                  aria-label={`Remove ${entry.item.title} from saved`}
                  className="inline-flex min-h-[44px] w-fit items-center gap-1.5 rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-3.5 py-2 font-sans text-[12px] font-semibold text-[var(--ink-soft)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--ink)] hover:bg-[var(--mint-surface)] hover:text-[var(--ink)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                >
                  <BookmarkMinus className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
