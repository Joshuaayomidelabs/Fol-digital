import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Download,
  NotebookPen,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  deleteJournalNote,
  fetchJournalNotes,
  formatJournalDate,
  formatNotesAsTxt,
  sortJournalNotes,
  updateJournalNote,
  type JournalNote,
} from '../../lib/journal';
import { Button } from '../Button';
import { ConfirmDialog } from '../admin/ConfirmDialog';
import { JournalNoteEditor } from '../journal/JournalNoteEditor';

type JournalFilter = 'all' | 'pinned' | 'linked';

const JOURNAL_PROMPTS = [
  'What stood out to me most?',
  'One thing I will apply this week',
  'A question I still have',
] as const;

function JournalListSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading journal notes"
      className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      {[0, 1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-5 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="h-5 w-3/5 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-8 w-16 rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          </div>
          <div className="mt-3 space-y-2">
            <div className="h-4 w-full rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-4/5 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          </div>
          <div className="mt-5 flex items-center justify-between">
            <div className="h-6 w-28 rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-20 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function JournalPage() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? '';

  const [notes, setNotes] = useState<JournalNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<JournalFilter>('all');

  // Editor drawer state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<JournalNote | null>(null);
  const [newInitialTitle, setNewInitialTitle] = useState('');

  // Quick pin/delete state
  const [pinningIds, setPinningIds] = useState<Record<string, boolean>>({});
  const [deleteTarget, setDeleteTarget] = useState<JournalNote | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    document.title = 'Study Journal | FOL Digital Library';
    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    if (robotsMeta?.getAttribute('content') === 'noindex') {
      robotsMeta.remove();
    }
  }, []);

  const loadNotes = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setLoadError(false);
    setActionError(null);
    const { data, error } = await fetchJournalNotes();
    setNotes(data);
    setLoadError(Boolean(error));
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    if (authLoading || !userId) return;
    void loadNotes();
  }, [authLoading, userId, loadNotes]);

  const openNewNote = (promptTitle = '') => {
    setEditingNote(null);
    setNewInitialTitle(promptTitle);
    setEditorOpen(true);
  };

  const openExistingNote = (note: JournalNote) => {
    setEditingNote(note);
    setNewInitialTitle('');
    setEditorOpen(true);
  };

  const handleNoteSaved = useCallback((saved: JournalNote) => {
    setNotes((prev) => {
      const exists = prev.some((n) => n.id === saved.id);
      const updated = exists
        ? prev.map((n) => (n.id === saved.id ? saved : n))
        : [saved, ...prev];
      return sortJournalNotes(updated);
    });
    setEditingNote(saved);
  }, []);

  const handleNoteDeleted = useCallback((noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  }, []);

  const handleTogglePin = async (note: JournalNote) => {
    if (pinningIds[note.id]) return;

    const nextPinned = !note.pinned;
    const previous = notes;
    setActionError(null);
    setPinningIds((prev) => ({ ...prev, [note.id]: true }));

    setNotes((prev) =>
      sortJournalNotes(
        prev.map((n) => (n.id === note.id ? { ...n, pinned: nextPinned } : n))
      )
    );

    const { data, error } = await updateJournalNote(note.id, {
      pinned: nextPinned,
    });

    setPinningIds((prev) => {
      const next = { ...prev };
      delete next[note.id];
      return next;
    });

    if (error || !data) {
      setNotes(previous);
      setActionError('Unable to update pin status right now. Please try again.');
      return;
    }

    setNotes((prev) =>
      sortJournalNotes(prev.map((n) => (n.id === data.id ? data : n)))
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleteBusy) return;

    setDeleteBusy(true);
    setActionError(null);

    const { error } = await deleteJournalNote(deleteTarget.id);
    setDeleteBusy(false);

    if (error) {
      setDeleteTarget(null);
      setActionError('Unable to delete this note right now. Please try again.');
      return;
    }

    const removedId = deleteTarget.id;
    setDeleteTarget(null);
    setNotes((prev) => prev.filter((n) => n.id !== removedId));
  };

  const handleDownloadNotes = () => {
    if (notes.length === 0) return;

    const text = formatNotesAsTxt(notes);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    anchor.href = url;
    anchor.download = `fol-study-journal-${dateStamp}.txt`;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((note) => {
      if (activeFilter === 'pinned' && !note.pinned) return false;
      if (activeFilter === 'linked' && !note.item_id) return false;
      if (q) {
        const matchesTitle = note.title.toLowerCase().includes(q);
        const matchesBody = note.body.toLowerCase().includes(q);
        if (!matchesTitle && !matchesBody) return false;
      }
      return true;
    });
  }, [notes, searchQuery, activeFilter]);

  const filterChips: { id: JournalFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'pinned', label: 'Pinned' },
    { id: 'linked', label: 'Linked to a title' },
  ];

  const hasActiveFilters = Boolean(searchQuery.trim()) || activeFilter !== 'all';

  return (
    <section
      aria-labelledby="study-journal-page-heading"
      className="text-[var(--ink)]"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-[640px]">
          <p className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
            PERSONAL REFLECTIONS
          </p>
          <h1
            id="study-journal-page-heading"
            className="mt-2 font-heading text-[1.85rem] leading-[1.1] sm:text-[2.25rem] lg:text-[2.5rem] font-bold tracking-[-0.025em] text-[var(--ink)] text-balance"
          >
            Study Journal
          </h1>
          <p className="mt-2.5 font-sans text-[15px] sm:text-[16px] leading-[1.6] text-[var(--ink-soft)]">
            Capture what you learn and how you will apply it.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {notes.length > 0 && (
            <button
              type="button"
              onClick={handleDownloadNotes}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-2 font-heading text-[13px] font-bold text-[var(--mint-deep)] underline underline-offset-4 transition-opacity hover:opacity-80 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
            >
              <Download className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              <span>Download my notes</span>
            </button>
          )}

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => openNewNote('')}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
            <span>New note</span>
          </Button>
        </div>
      </div>

      {/* Toolbar (shown when user has at least 1 note) */}
      {!loading && !authLoading && !loadError && notes.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-3.5 sm:p-4 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_5%,transparent)] md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-[380px]">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-soft)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes..."
              aria-label="Search journal notes"
              className="min-h-[44px] w-full rounded-full border border-[var(--border-ink)] bg-[var(--mint-surface)] py-2 pl-10 pr-9 font-sans text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-soft)] focus:border-[var(--mint-deep)] focus:bg-[var(--white)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--ink-soft)] hover:bg-[var(--mint-tint)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter journal notes"
            className="flex flex-wrap items-center gap-2"
          >
            {filterChips.map((chip) => {
              const selected = activeFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveFilter(chip.id)}
                  className={`inline-flex min-h-[40px] items-center rounded-full border px-4 py-1.5 font-heading text-[13px] font-bold transition-colors duration-[var(--dur-fast)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${
                    selected
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--white)]'
                      : 'border-[var(--border-ink)] bg-[var(--mint-surface)] text-[var(--ink-soft)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="mt-5 max-w-[540px] rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-[14px] font-semibold text-red-700"
        >
          {actionError}
        </div>
      )}

      {/* States */}
      {loading || authLoading ? (
        <JournalListSkeleton />
      ) : loadError ? (
        <div
          role="status"
          className="mt-6 md:mt-8 rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-6 md:p-10 text-center"
        >
          <p className="font-sans text-[16px] text-[var(--ink)]">
            Unable to load your journal notes right now.
          </p>
          <div className="mt-5 flex justify-center">
            <Button type="button" variant="secondary" size="md" onClick={loadNotes}>
              <RefreshCw className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              <span>Retry</span>
            </Button>
          </div>
        </div>
      ) : notes.length === 0 ? (
        <div className="mt-6 md:mt-8 rounded-[24px] border border-[var(--border-ink)] bg-[var(--white)] px-5 py-10 sm:px-8 sm:py-12 text-center shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]">
          <div
            aria-hidden="true"
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[color-mix(in_srgb,var(--mint-deep)_20%,transparent)] bg-[var(--mint-tint)] text-[var(--mint-deep)]"
          >
            <NotebookPen className="h-8 w-8 stroke-[1.75]" />
          </div>

          <h2 className="mt-5 font-heading text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-[var(--ink)]">
            Your journal is empty
          </h2>
          <p className="mx-auto mt-2 max-w-[44ch] font-sans text-[15px] leading-[1.6] text-[var(--ink-soft)]">
            Write one thing you learned today.
          </p>

          <div className="mt-6 flex justify-center">
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={() => openNewNote('')}
            >
              <Plus className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
              <span>Start writing</span>
            </Button>
          </div>

          <div className="mx-auto mt-8 max-w-[600px] border-t border-[var(--border-ink)] pt-6">
            <p className="inline-flex items-center gap-1.5 font-sans text-[12px] font-bold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--mint-deep)]" aria-hidden="true" />
              <span>Or start from a prompt</span>
            </p>
            <div className="mt-3.5 flex flex-wrap justify-center gap-2.5">
              {JOURNAL_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => openNewNote(prompt)}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-ink)] bg-[var(--mint-surface)] px-4 py-2 font-sans text-[13px] font-semibold text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--mint-deep)] hover:bg-[var(--mint-tint)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="mt-6 md:mt-8 rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-6 md:p-10 text-center">
          <p className="font-heading text-[18px] font-bold text-[var(--ink)]">
            No matching notes
          </p>
          <p className="mt-1.5 font-sans text-[14px] text-[var(--ink-soft)]">
            Try a different search term or switch your filter.
          </p>
          {hasActiveFilters && (
            <div className="mt-5 flex justify-center">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredNotes.map((note) => {
            const displayTitle = note.title.trim() || 'Untitled note';
            const updatedLabel = formatJournalDate(
              note.updated_at || note.created_at
            );
            const isPinning = Boolean(pinningIds[note.id]);

            return (
              <article
                key={note.id}
                className={`group relative flex flex-col justify-between rounded-[20px] border bg-[var(--white)] p-4 sm:p-5 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)] transition-colors duration-[var(--dur-fast)] ${
                  note.pinned
                    ? 'border-[color-mix(in_srgb,var(--mint-deep)_45%,transparent)] bg-[color-mix(in_srgb,var(--mint-tint)_26%,var(--white))]'
                    : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_28%,transparent)]'
                }`}
              >
                {/* Top row: clickable title + preview button, plus sibling pin/delete actions */}
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openExistingNote(note)}
                    className="min-w-0 flex-1 rounded-[12px] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                  >
                    <h2 className="line-clamp-1 font-heading text-[17px] sm:text-[18px] font-bold leading-snug text-[var(--ink)] group-hover:text-[var(--mint-deep)] transition-colors">
                      {displayTitle}
                    </h2>
                    <p className="mt-2 line-clamp-2 whitespace-pre-line font-sans text-[14px] leading-[1.6] text-[var(--ink-soft)]">
                      {note.body.trim() || 'No additional text.'}
                    </p>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void handleTogglePin(note)}
                      disabled={isPinning}
                      aria-pressed={note.pinned}
                      aria-label={
                        note.pinned
                          ? `Unpin ${displayTitle}`
                          : `Pin ${displayTitle}`
                      }
                      title={note.pinned ? 'Unpin note' : 'Pin note'}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${
                        note.pinned
                          ? 'border-[var(--mint-deep)] bg-[var(--mint-tint)] text-[var(--mint-deep)]'
                          : 'border-transparent bg-transparent text-[var(--ink-soft)] hover:border-[var(--border-ink)] hover:bg-[var(--mint-surface)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {note.pinned ? (
                        <PinOff className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                      ) : (
                        <Pin className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(note)}
                      aria-label={`Delete ${displayTitle}`}
                      title="Delete note"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-transparent text-[var(--ink-soft)] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                    >
                      <Trash2 className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Bottom row: linked title chip + updated date */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-ink)] pt-3">
                  <div className="min-w-0">
                    {note.linked_item ? (
                      <Link
                        to={`/dashboard/library/${note.linked_item.slug}`}
                        className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[var(--border-ink)] bg-[var(--mint-surface)] px-3 py-1 font-sans text-[12px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--mint-deep)] hover:bg-[var(--mint-tint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                      >
                        <BookOpen
                          className="h-3.5 w-3.5 shrink-0 stroke-[2] text-[var(--mint-deep)]"
                          aria-hidden="true"
                        />
                        <span className="truncate max-w-[210px]">
                          {note.linked_item.title}
                        </span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openExistingNote(note)}
                        className="font-heading text-[12px] font-bold text-[var(--mint-deep)] hover:underline underline-offset-4 cursor-pointer"
                      >
                        Open note
                      </button>
                    )}
                  </div>

                  {updatedLabel && (
                    <time
                      dateTime={note.updated_at || note.created_at}
                      className="font-sans text-[12px] font-semibold text-[var(--ink-soft)]"
                    >
                      {updatedLabel}
                    </time>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <JournalNoteEditor
        open={editorOpen}
        note={editingNote}
        initialTitle={newInitialTitle}
        onClose={() => {
          setEditorOpen(false);
          setNewInitialTitle('');
        }}
        onSaved={handleNoteSaved}
        onDeleted={handleNoteDeleted}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this note?"
        description="Delete this note? This cannot be undone."
        confirmLabel="Delete"
        danger
        busy={deleteBusy}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
