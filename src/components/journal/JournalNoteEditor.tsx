import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  Link2,
  Loader2,
  Pin,
  PinOff,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  fetchPublished,
  getTypeLabel,
  type ContentItem,
} from '../../lib/content';
import {
  createJournalNote,
  deleteJournalNote,
  formatJournalDate,
  MAX_NOTE_BODY,
  MAX_NOTE_TITLE,
  updateJournalNote,
  type JournalLinkedItem,
  type JournalNote,
} from '../../lib/journal';
import { ConfirmDialog } from '../admin/ConfirmDialog';

type SaveStatus = 'idle' | 'dirty' | 'saving' | 'saved' | 'error';

export interface JournalNoteEditorProps {
  open: boolean;
  note: JournalNote | null;
  initialTitle?: string;
  initialLinkedItem?: JournalLinkedItem | null;
  onClose: () => void;
  onSaved: (note: JournalNote) => void;
  onDeleted?: (noteId: string) => void;
}

interface DraftSnapshot {
  title: string;
  body: string;
  item_id: string | null;
  pinned: boolean;
}

function snapshotsEqual(a: DraftSnapshot, b: DraftSnapshot): boolean {
  return (
    a.title === b.title &&
    a.body === b.body &&
    a.item_id === b.item_id &&
    a.pinned === b.pinned
  );
}

export function JournalNoteEditor({
  open,
  note,
  initialTitle = '',
  initialLinkedItem = null,
  onClose,
  onSaved,
  onDeleted,
}: JournalNoteEditorProps) {
  const headingId = useId();
  const titleInputId = useId();
  const bodyInputId = useId();

  const [savedNote, setSavedNote] = useState<JournalNote | null>(note);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [linkedItem, setLinkedItem] = useState<JournalLinkedItem | null>(null);
  const [pinned, setPinned] = useState(false);

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [saveErrorText, setSaveErrorText] = useState<string | null>(null);
  const [closingBusy, setClosingBusy] = useState(false);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Searchable "Link to a title" dropdown state
  const [linkMenuOpen, setLinkMenuOpen] = useState(false);
  const [linkSearch, setLinkSearch] = useState('');
  const [catalogItems, setCatalogItems] = useState<ContentItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null);
  const linkMenuRef = useRef<HTMLDivElement>(null);
  const linkSearchInputRef = useRef<HTMLInputElement>(null);

  // Refs for race-free serialized autosave
  const savedNoteRef = useRef<JournalNote | null>(note);
  const draftRef = useRef<DraftSnapshot>({
    title: '',
    body: '',
    item_id: null,
    pinned: false,
  });
  const lastSavedRef = useRef<DraftSnapshot>({
    title: '',
    body: '',
    item_id: null,
    pinned: false,
  });
  const saveTimerRef = useRef<number | null>(null);
  const inFlightPromiseRef = useRef<Promise<boolean> | null>(null);
  const queuedSaveRef = useRef(false);
  const mountedRef = useRef(true);

  const onSavedRef = useRef(onSaved);
  onSavedRef.current = onSaved;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const resizeTextarea = useCallback(() => {
    const el = bodyTextareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(220, el.scrollHeight)}px`;
  }, []);

  // Initialize editor state whenever opened or switched to a different note
  useEffect(() => {
    if (!open) {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      setLinkMenuOpen(false);
      setConfirmDeleteOpen(false);
      return;
    }

    const startTitle = note ? note.title : initialTitle.slice(0, MAX_NOTE_TITLE);
    const startBody = note ? note.body : '';
    const startLinked = note ? note.linked_item : initialLinkedItem;
    const startPinned = note ? note.pinned : false;

    const initialSnapshot: DraftSnapshot = {
      title: startTitle,
      body: startBody,
      item_id: startLinked?.id ?? null,
      pinned: startPinned,
    };

    setSavedNote(note);
    savedNoteRef.current = note;
    setTitle(startTitle);
    setBody(startBody);
    setLinkedItem(startLinked);
    setPinned(startPinned);

    draftRef.current = initialSnapshot;
    lastSavedRef.current = note
      ? initialSnapshot
      : { title: '', body: '', item_id: null, pinned: false };

    setSaveStatus(note ? 'saved' : 'idle');
    setSaveErrorText(null);
    setDeleteError(null);
    setConfirmDeleteOpen(false);
    setLinkMenuOpen(false);
    setLinkSearch('');
    queuedSaveRef.current = false;

    const focusTimer = window.setTimeout(() => {
      resizeTextarea();
      if (note || initialTitle) {
        bodyTextareaRef.current?.focus();
      } else {
        titleInputRef.current?.focus();
      }
    }, 30);

    return () => window.clearTimeout(focusTimer);
  }, [open, note, initialTitle, initialLinkedItem, resizeTextarea]);

  useEffect(() => {
    if (open) {
      resizeTextarea();
    }
  }, [body, open, resizeTextarea]);

  // Load published titles for "Link to a title" dropdown when editor opens
  useEffect(() => {
    if (!open || catalogItems.length > 0) return;

    let cancelled = false;
    setCatalogLoading(true);
    setCatalogError(false);

    fetchPublished().then(({ data, error }) => {
      if (cancelled) return;
      if (error) {
        setCatalogError(true);
      } else {
        setCatalogItems(data);
      }
      setCatalogLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [open, catalogItems.length]);

  // Close link dropdown on outside click
  useEffect(() => {
    if (!linkMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        linkMenuRef.current &&
        !linkMenuRef.current.contains(event.target as Node)
      ) {
        setLinkMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [linkMenuOpen]);

  useEffect(() => {
    if (linkMenuOpen) {
      window.setTimeout(() => linkSearchInputRef.current?.focus(), 20);
    }
  }, [linkMenuOpen]);

  const clearSaveTimer = useCallback(() => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
  }, []);

  const performSaveLoop = useCallback(async (): Promise<boolean> => {
    if (inFlightPromiseRef.current) {
      queuedSaveRef.current = true;
      return inFlightPromiseRef.current;
    }

    const run = async (): Promise<boolean> => {
      let lastSuccess = true;

      do {
        queuedSaveRef.current = false;
        const snapshot = { ...draftRef.current };
        const existing = savedNoteRef.current;
        const hasText = Boolean(snapshot.title.trim() || snapshot.body.trim());

        // Never save an empty note
        if (!hasText) {
          if (!existing && mountedRef.current) {
            setSaveStatus('idle');
            setSaveErrorText(null);
          }
          lastSuccess = true;
          continue;
        }

        if (existing && snapshotsEqual(snapshot, lastSavedRef.current)) {
          if (mountedRef.current) {
            setSaveStatus('saved');
            setSaveErrorText(null);
          }
          lastSuccess = true;
          continue;
        }

        if (mountedRef.current) {
          setSaveStatus('saving');
          setSaveErrorText(null);
        }

        const result = existing
          ? await updateJournalNote(existing.id, {
              title: snapshot.title,
              body: snapshot.body,
              item_id: snapshot.item_id,
              pinned: snapshot.pinned,
            })
          : await createJournalNote({
              title: snapshot.title,
              body: snapshot.body,
              item_id: snapshot.item_id,
              pinned: snapshot.pinned,
            });

        if (result.error || !result.data) {
          lastSuccess = false;
          if (mountedRef.current) {
            setSaveStatus('error');
            setSaveErrorText(
              result.error?.message ?? 'Unable to save note right now.'
            );
          }
          break;
        }

        savedNoteRef.current = result.data;
        lastSavedRef.current = snapshot;

        if (mountedRef.current) {
          setSavedNote(result.data);
          onSavedRef.current(result.data);
          if (!queuedSaveRef.current && snapshotsEqual(draftRef.current, snapshot)) {
            setSaveStatus('saved');
            setSaveErrorText(null);
          }
        }
        lastSuccess = true;
      } while (queuedSaveRef.current);

      return lastSuccess;
    };

    const promise = run().finally(() => {
      inFlightPromiseRef.current = null;
    });
    inFlightPromiseRef.current = promise;
    return promise;
  }, []);

  const scheduleAutosave = useCallback(
    (nextDraft: DraftSnapshot, immediate = false) => {
      draftRef.current = nextDraft;
      clearSaveTimer();

      const hasText = Boolean(nextDraft.title.trim() || nextDraft.body.trim());
      if (!hasText) {
        if (!savedNoteRef.current) {
          setSaveStatus('idle');
          setSaveErrorText(null);
        }
        return;
      }

      if (
        savedNoteRef.current &&
        snapshotsEqual(nextDraft, lastSavedRef.current)
      ) {
        setSaveStatus('saved');
        setSaveErrorText(null);
        return;
      }

      setSaveStatus('dirty');
      setSaveErrorText(null);

      if (immediate) {
        void performSaveLoop();
        return;
      }

      saveTimerRef.current = window.setTimeout(() => {
        saveTimerRef.current = null;
        void performSaveLoop();
      }, 1500);
    },
    [clearSaveTimer, performSaveLoop]
  );

  const handleCloseAttempt = useCallback(async () => {
    if (deleteBusy || closingBusy) return;
    clearSaveTimer();

    const draft = draftRef.current;
    const hasText = Boolean(draft.title.trim() || draft.body.trim());
    const needsSave =
      hasText &&
      (!savedNoteRef.current || !snapshotsEqual(draft, lastSavedRef.current));

    if (needsSave || inFlightPromiseRef.current) {
      setClosingBusy(true);
      const ok = await performSaveLoop();
      if (!mountedRef.current) return;
      setClosingBusy(false);
      if (!ok) {
        // Keep editor open with error + retry so unsaved text is never discarded
        return;
      }
    }

    onClose();
  }, [clearSaveTimer, closingBusy, deleteBusy, onClose, performSaveLoop]);

  // Escape key closes editor (unless confirm dialog or delete in flight)
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !confirmDeleteOpen && !deleteBusy) {
        if (linkMenuOpen) {
          event.preventDefault();
          setLinkMenuOpen(false);
          return;
        }
        event.preventDefault();
        void handleCloseAttempt();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, confirmDeleteOpen, deleteBusy, linkMenuOpen, handleCloseAttempt]);

  const handleTitleChange = (value: string) => {
    const trimmedToMax = value.slice(0, MAX_NOTE_TITLE);
    setTitle(trimmedToMax);
    scheduleAutosave({
      ...draftRef.current,
      title: trimmedToMax,
    });
  };

  const handleBodyChange = (value: string) => {
    const trimmedToMax = value.slice(0, MAX_NOTE_BODY);
    setBody(trimmedToMax);
    scheduleAutosave({
      ...draftRef.current,
      body: trimmedToMax,
    });
  };

  const handleTogglePin = () => {
    const nextPinned = !pinned;
    setPinned(nextPinned);
    scheduleAutosave(
      {
        ...draftRef.current,
        pinned: nextPinned,
      },
      true
    );
  };

  const handleSelectLinkedItem = (item: ContentItem | null) => {
    const nextLinked: JournalLinkedItem | null = item
      ? {
          id: item.id,
          title: item.title,
          slug: item.slug,
          type: item.type,
        }
      : null;

    setLinkedItem(nextLinked);
    setLinkMenuOpen(false);
    setLinkSearch('');
    scheduleAutosave(
      {
        ...draftRef.current,
        item_id: nextLinked?.id ?? null,
      },
      true
    );
  };

  const handleConfirmDelete = async () => {
    const target = savedNoteRef.current;
    if (!target || deleteBusy) return;

    clearSaveTimer();
    setDeleteBusy(true);
    setDeleteError(null);

    const { error } = await deleteJournalNote(target.id);
    if (!mountedRef.current) return;

    setDeleteBusy(false);
    if (error) {
      setConfirmDeleteOpen(false);
      setDeleteError('Unable to delete this note right now. Please try again.');
      return;
    }

    setConfirmDeleteOpen(false);
    onDeleted?.(target.id);
    onClose();
  };

  const filteredCatalog = useMemo(() => {
    const q = linkSearch.trim().toLowerCase();
    if (!q) return catalogItems;
    return catalogItems.filter((item) => {
      const typeLabel = getTypeLabel(item.type).toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        typeLabel.includes(q) ||
        (item.author ?? '').toLowerCase().includes(q)
      );
    });
  }, [catalogItems, linkSearch]);

  if (!open) return null;

  const bodyCharCount = body.length;
  const nearLimit = bodyCharCount >= 9000;
  const atLimit = bodyCharCount >= MAX_NOTE_BODY;
  const hasAnyText = Boolean(title.trim() || body.trim());
  const updatedLabel = savedNote?.updated_at
    ? formatJournalDate(savedNote.updated_at)
    : '';

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex justify-end bg-[color-mix(in_srgb,var(--ink)_45%,transparent)] backdrop-blur-[2px]"
        onMouseDown={(event) => {
          if (
            event.target === event.currentTarget &&
            !confirmDeleteOpen &&
            !deleteBusy
          ) {
            void handleCloseAttempt();
          }
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={headingId}
          className="flex h-full w-full flex-col bg-[var(--white)] text-[var(--ink)] shadow-[-16px_0_48px_color-mix(in_srgb,var(--ink)_18%,transparent)] md:max-w-[580px] md:rounded-l-[24px] md:border-l md:border-[var(--border-ink)]"
        >
          {/* Top toolbar */}
          <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-ink)] px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <h2 id={headingId} className="sr-only">
                {savedNote ? 'Edit journal note' : 'New journal note'}
              </h2>

              <div aria-live="polite" className="flex items-center gap-2 text-[13px] font-semibold">
                {saveStatus === 'saving' || closingBusy ? (
                  <span className="inline-flex items-center gap-1.5 text-[var(--ink-soft)]">
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    <span>Saving...</span>
                  </span>
                ) : saveStatus === 'error' ? (
                  <span className="inline-flex items-center gap-2 text-red-700">
                    <span>Not saved.</span>
                    <button
                      type="button"
                      onClick={() => void performSaveLoop()}
                      className="underline underline-offset-4 hover:opacity-80 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                    >
                      Retry
                    </button>
                  </span>
                ) : saveStatus === 'saved' ? (
                  <span className="inline-flex items-center gap-1.5 text-[var(--mint-deep)]">
                    <Check className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
                    <span>Saved</span>
                  </span>
                ) : saveStatus === 'dirty' && hasAnyText ? (
                  <span className="text-[var(--ink-soft)]">Saving shortly...</span>
                ) : (
                  <span className="text-[var(--ink-soft)]">Private note</span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleTogglePin}
                aria-pressed={pinned}
                aria-label={pinned ? 'Unpin note' : 'Pin note'}
                title={pinned ? 'Unpin note' : 'Pin note'}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 py-2 font-heading text-[13px] font-bold transition-colors duration-[var(--dur-fast)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${
                  pinned
                    ? 'border-[var(--mint-deep)] bg-[var(--mint-tint)] text-[var(--mint-deep)]'
                    : 'border-[var(--border-ink)] bg-[var(--white)] text-[var(--ink-soft)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                }`}
              >
                {pinned ? (
                  <PinOff className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                ) : (
                  <Pin className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{pinned ? 'Pinned' : 'Pin'}</span>
              </button>

              {savedNote && (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteOpen(true)}
                  disabled={deleteBusy}
                  aria-label="Delete note"
                  title="Delete note"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--border-ink)] bg-[var(--white)] text-[var(--ink-soft)] transition-colors duration-[var(--dur-fast)] hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                >
                  <Trash2 className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={() => void handleCloseAttempt()}
                disabled={closingBusy || deleteBusy}
                aria-label="Close editor"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--border-ink)] bg-[var(--white)] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:bg-[var(--mint-surface)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
              >
                <X className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Scrollable editor body */}
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
            {(deleteError || (saveStatus === 'error' && saveErrorText)) && (
              <div
                role="alert"
                className="mb-4 flex items-center justify-between gap-3 rounded-[14px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-[13px] font-semibold text-red-700"
              >
                <span>
                  {deleteError ||
                    `Could not save your changes (${saveErrorText}). Your text is still here.`}
                </span>
                {saveStatus === 'error' && !deleteError && (
                  <button
                    type="button"
                    onClick={() => void performSaveLoop()}
                    className="shrink-0 rounded-full bg-red-700 px-3 py-1 font-heading text-[12px] font-bold text-white hover:bg-red-800 cursor-pointer"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

            {/* Metadata row: Link to a title */}
            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              <div ref={linkMenuRef} className="relative">
                {linkedItem ? (
                  <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--mint-deep)] bg-[var(--mint-tint)] py-1 pl-3 pr-1.5 text-[var(--ink)]">
                    <button
                      type="button"
                      onClick={() => setLinkMenuOpen((prev) => !prev)}
                      className="inline-flex min-w-0 items-center gap-1.5 text-left font-sans text-[13px] font-bold text-[var(--ink)] hover:text-[var(--mint-deep)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                    >
                      <BookOpen
                        className="h-3.5 w-3.5 shrink-0 stroke-[2] text-[var(--mint-deep)]"
                        aria-hidden="true"
                      />
                      <span className="truncate max-w-[240px] sm:max-w-[320px]">
                        {linkedItem.title}
                      </span>
                      <span className="shrink-0 font-normal text-[var(--ink-soft)]">
                        · {getTypeLabel(linkedItem.type)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectLinkedItem(null)}
                      aria-label={`Unlink ${linkedItem.title}`}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--ink-soft)] transition-colors hover:bg-[var(--white)] hover:text-[var(--ink)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]"
                    >
                      <X className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-expanded={linkMenuOpen}
                    onClick={() => setLinkMenuOpen((prev) => !prev)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--border-ink)] bg-[var(--mint-surface)] px-3.5 py-1.5 font-sans text-[13px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--mint-tint)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                  >
                    <Link2
                      className="h-3.5 w-3.5 stroke-[2] text-[var(--mint-deep)]"
                      aria-hidden="true"
                    />
                    <span>Link to a title</span>
                    <ChevronDown
                      className="h-3.5 w-3.5 stroke-[2] text-[var(--ink-soft)]"
                      aria-hidden="true"
                    />
                  </button>
                )}

                {linkMenuOpen && (
                  <div className="absolute left-0 top-full z-30 mt-2 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-[16px] border border-[var(--border-ink)] bg-[var(--white)] shadow-[0_16px_40px_color-mix(in_srgb,var(--ink)_14%,transparent)]">
                    <div className="border-b border-[var(--border-ink)] p-2.5">
                      <div className="relative flex items-center">
                        <Search
                          className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--ink-soft)]"
                          aria-hidden="true"
                        />
                        <input
                          ref={linkSearchInputRef}
                          type="search"
                          value={linkSearch}
                          onChange={(e) => setLinkSearch(e.target.value)}
                          placeholder="Search books, audio, courses..."
                          aria-label="Search titles to link"
                          className="w-full rounded-full border border-[var(--border-ink)] bg-[var(--mint-surface)] py-2 pl-9 pr-3 font-sans text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-soft)] focus:border-[var(--mint-deep)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="max-h-60 overflow-y-auto p-1.5">
                      {linkedItem && (
                        <button
                          type="button"
                          onClick={() => handleSelectLinkedItem(null)}
                          className="flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left font-sans text-[13px] font-semibold text-[var(--ink-soft)] hover:bg-[var(--mint-surface)] hover:text-[var(--ink)] cursor-pointer"
                        >
                          <span>No linked title</span>
                        </button>
                      )}

                      {catalogLoading ? (
                        <div className="flex items-center justify-center gap-2 py-6 font-sans text-[13px] text-[var(--ink-soft)]">
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Loading titles...</span>
                        </div>
                      ) : catalogError ? (
                        <p className="px-3 py-4 text-center font-sans text-[13px] text-[var(--ink-soft)]">
                          Unable to load library titles.
                        </p>
                      ) : filteredCatalog.length === 0 ? (
                        <p className="px-3 py-4 text-center font-sans text-[13px] text-[var(--ink-soft)]">
                          No matching titles found.
                        </p>
                      ) : (
                        filteredCatalog.map((item) => {
                          const isSelected = linkedItem?.id === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSelectLinkedItem(item)}
                              className={`flex w-full items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[var(--mint-tint)] text-[var(--ink)]'
                                  : 'text-[var(--ink)] hover:bg-[var(--mint-surface)]'
                              }`}
                            >
                              <span className="min-w-0 truncate font-sans text-[13px] font-semibold">
                                {item.title}
                              </span>
                              <span className="shrink-0 rounded-full bg-[var(--mint-surface)] px-2 py-0.5 font-heading text-[10px] font-bold uppercase tracking-[0.04em] text-[var(--ink-soft)]">
                                {getTypeLabel(item.type)}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {updatedLabel && (
                <span className="font-sans text-[12px] text-[var(--ink-soft)]">
                  Updated {updatedLabel}
                </span>
              )}
            </div>

            {/* Title field */}
            <div>
              <label htmlFor={titleInputId} className="sr-only">
                Note title
              </label>
              <input
                ref={titleInputRef}
                id={titleInputId}
                type="text"
                value={title}
                maxLength={MAX_NOTE_TITLE}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Note title"
                className="w-full border-0 bg-transparent p-0 font-heading text-[22px] sm:text-[24px] font-bold leading-tight tracking-[-0.02em] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink-soft)_65%,transparent)] focus:outline-none"
              />
            </div>

            {/* Auto-growing Body field */}
            <div className="mt-4">
              <label htmlFor={bodyInputId} className="sr-only">
                Note body
              </label>
              <textarea
                ref={bodyTextareaRef}
                id={bodyInputId}
                value={body}
                maxLength={MAX_NOTE_BODY}
                onChange={(e) => handleBodyChange(e.target.value)}
                placeholder="Write what stood out, how you'll apply it, or a question to revisit..."
                rows={8}
                className="w-full resize-none border-0 bg-transparent p-0 font-sans text-[15px] sm:text-[16px] leading-[1.7] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink-soft)_65%,transparent)] focus:outline-none"
              />
            </div>
          </div>

          {/* Footer counter & helper */}
          <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--border-ink)] bg-[var(--mint-surface)] px-4 py-3 sm:px-6">
            <p className="font-sans text-[12px] text-[var(--ink-soft)]">
              Notes autosave while you type.
            </p>
            <p
              className={`font-sans text-[12px] font-semibold tabular-nums ${
                atLimit
                  ? 'text-red-700'
                  : nearLimit
                    ? 'text-amber-700'
                    : 'text-[var(--ink-soft)]'
              }`}
            >
              {bodyCharCount.toLocaleString()} / {MAX_NOTE_BODY.toLocaleString()}
            </p>
          </footer>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete this note?"
        description="Delete this note? This cannot be undone."
        confirmLabel="Delete"
        danger
        busy={deleteBusy}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </>
  );
}
