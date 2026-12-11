import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ChevronDown,
  Edit3,
  Globe,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteAdminTitleRow,
  fetchAdminTitles,
  fetchQuizCountsByItem,
  formatAdminDate,
  getAdminErrorMessage,
  removeStorageObject,
  updateAdminTitleStatus,
  type AdminContentItem,
  type AdminContentStatus,
} from '../../lib/admin';
import {
  coverUrl,
  getTypeLabel,
  TYPE_LABELS,
  type ContentType,
} from '../../lib/content';
import { Button } from '../Button';
import { ConfirmDialog } from './ConfirmDialog';

const PAGE_SIZE = 20;

const STATUS_OPTIONS: Array<{ value: '' | AdminContentStatus; label: string }> = [
  { value: '', label: 'All statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' },
];

const TYPE_OPTIONS: Array<{ value: '' | ContentType; label: string }> = [
  { value: '', label: 'All types' },
  { value: 'book', label: TYPE_LABELS.book },
  { value: 'audio', label: TYPE_LABELS.audio },
  { value: 'journal', label: TYPE_LABELS.journal },
  { value: 'teaching', label: TYPE_LABELS.teaching },
  { value: 'course', label: TYPE_LABELS.course },
];

function formatStatusLabel(status: AdminContentStatus): string {
  if (status === 'published') return 'Published';
  if (status === 'archived') return 'Archived';
  return 'Draft';
}

function formatAccessLabel(access: string): string {
  if (access === 'paid') return 'Paid';
  if (access === 'members') return 'Members';
  return 'Free';
}

function CoverThumbnail({
  coverPath,
  title,
}: {
  coverPath: string | null;
  title: string;
}) {
  const [imgError, setImgError] = useState(false);
  const src = coverUrl(coverPath);

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="h-14 w-10 shrink-0 rounded-[8px] border border-[var(--border-ink)] object-cover bg-[var(--mint-surface)]"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-14 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border-ink)] bg-[var(--mint-tint)] font-heading text-[10px] font-bold tracking-[0.12em] text-[var(--ink)]"
    >
      FOL
    </div>
  );
}

function TitlesSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading titles"
      className="mt-6 space-y-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-[76px] w-full rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
        />
      ))}
    </div>
  );
}

export function AdminTitlesTab() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'' | AdminContentStatus>('');
  const [typeFilter, setTypeFilter] = useState<'' | ContentType>('');

  const [items, setItems] = useState<AdminContentItem[]>([]);
  const [quizCounts, setQuizCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const [pendingDelete, setPendingDelete] = useState<AdminContentItem | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = window.setTimeout(() => {
      setDebouncedSearch(trimmed);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      setLoading(true);
      setLoadError(null);

      const [titlesRes, quizCountsRes] = await Promise.all([
        fetchAdminTitles({
          search: debouncedSearch || undefined,
          status: statusFilter || undefined,
          type: typeFilter || undefined,
          limit: PAGE_SIZE + 1,
          offset: 0,
        }),
        fetchQuizCountsByItem(),
      ]);

      if (cancelled) return;

      if (titlesRes.errorKind) {
        setLoadError(getAdminErrorMessage(titlesRes.errorKind));
        setItems([]);
        setHasMore(false);
      } else {
        setHasMore(titlesRes.data.length > PAGE_SIZE);
        setItems(titlesRes.data.slice(0, PAGE_SIZE));
        if (!quizCountsRes.errorKind) {
          setQuizCounts(quizCountsRes.data);
        }
      }
      setLoading(false);
    }

    void loadInitial();

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, statusFilter, typeFilter, retryToken]);

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setActionError(null);

    const { data, errorKind } = await fetchAdminTitles({
      search: debouncedSearch || undefined,
      status: statusFilter || undefined,
      type: typeFilter || undefined,
      limit: PAGE_SIZE + 1,
      offset: items.length,
    });

    if (errorKind) {
      setActionError(getAdminErrorMessage(errorKind));
    } else {
      setHasMore(data.length > PAGE_SIZE);
      setItems((prev) => [...prev, ...data.slice(0, PAGE_SIZE)]);
    }
    setLoadingMore(false);
  };

  const handleStatusChange = async (
    item: AdminContentItem,
    nextStatus: AdminContentStatus
  ) => {
    if (busyItemId || deleting) return;
    setActionError(null);
    setActionSuccess(null);
    setStorageWarning(null);
    setBusyItemId(item.id);

    const { data, errorKind } = await updateAdminTitleStatus(
      item.id,
      nextStatus
    );

    setBusyItemId(null);

    if (errorKind || !data) {
      setActionError(getAdminErrorMessage(errorKind));
      return;
    }

    setItems((prev) => {
      if (statusFilter && data.status !== statusFilter) {
        return prev.filter((row) => row.id !== data.id);
      }
      return prev.map((row) => (row.id === data.id ? data : row));
    });

    const verb =
      nextStatus === 'published'
        ? 'published'
        : nextStatus === 'archived'
          ? 'archived'
          : 'moved to draft';
    setActionSuccess(`"${data.title}" ${verb}.`);
  };

  const handleConfirmDelete = useCallback(async () => {
    if (!pendingDelete || deleting) return;
    const target = pendingDelete;

    setDeleting(true);
    setActionError(null);
    setActionSuccess(null);
    setStorageWarning(null);

    const { data: deleted, errorKind } = await deleteAdminTitleRow(target.id);

    if (errorKind || !deleted) {
      setDeleting(false);
      setPendingDelete(null);
      setActionError(getAdminErrorMessage(errorKind));
      return;
    }

    // DB row succeeded — remove from visible list
    setItems((prev) => prev.filter((row) => row.id !== target.id));
    setDeleting(false);
    setPendingDelete(null);
    setActionSuccess(`Deleted "${target.title}".`);

    // Best-effort storage cleanup
    const [coverOk, fileOk] = await Promise.all([
      removeStorageObject('covers', target.cover_path),
      removeStorageObject('content-files', target.file_path),
    ]);

    if (!coverOk || !fileOk) {
      setStorageWarning(
        'The title record was deleted, but some old files could not be removed from storage.'
      );
    }
  }, [pendingDelete, deleting]);

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('');
    setTypeFilter('');
  };

  const hasFilters = Boolean(debouncedSearch || statusFilter || typeFilter);

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative w-full sm:w-[260px]">
            <label htmlFor="admin-title-search" className="sr-only">
              Search by title
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 stroke-[2] text-[var(--ink-soft)]"
              aria-hidden="true"
            />
            <input
              id="admin-title-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title"
              className="min-h-[44px] w-full rounded-full border border-[var(--border-ink)] bg-[var(--white)] pl-10 pr-10 py-2 font-sans text-[15px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_50%,transparent)] transition-colors duration-[var(--dur-fast)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setDebouncedSearch('');
                }}
                aria-label="Clear title search"
                className="absolute right-0.5 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
              >
                <X className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
            <div className="relative sm:w-[165px]">
              <label htmlFor="admin-status-filter" className="sr-only">
                Filter by status
              </label>
              <select
                id="admin-status-filter"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as '' | AdminContentStatus)
                }
                className="min-h-[44px] w-full appearance-none rounded-full border border-[var(--border-ink)] bg-[var(--white)] pl-4 pr-9 py-2 font-sans text-[14px] font-semibold text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 stroke-[2] text-[var(--ink)]"
                aria-hidden="true"
              />
            </div>

            <div className="relative sm:w-[165px]">
              <label htmlFor="admin-type-filter" className="sr-only">
                Filter by type
              </label>
              <select
                id="admin-type-filter"
                value={typeFilter}
                onChange={(e) =>
                  setTypeFilter(e.target.value as '' | ContentType)
                }
                className="min-h-[44px] w-full appearance-none rounded-full border border-[var(--border-ink)] bg-[var(--white)] pl-4 pr-9 py-2 font-sans text-[14px] font-semibold text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
              >
                {TYPE_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 stroke-[2] text-[var(--ink)]"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        <div className="shrink-0">
          <Button
            variant="primary"
            size="md"
            to="/admin/titles/new"
            className="w-full sm:w-auto hover:[&_svg]:translate-x-0"
          >
            <Plus className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
            <span>New title</span>
          </Button>
        </div>
      </div>

      {/* Banners */}
      {actionError && (
        <div
          role="alert"
          className="mt-5 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-[14px] font-semibold text-red-700"
        >
          {actionError}
        </div>
      )}

      {storageWarning && (
        <div
          role="alert"
          className="mt-5 rounded-[12px] border border-amber-300 bg-amber-50 px-4 py-3 font-sans text-[14px] font-semibold text-amber-900"
        >
          {storageWarning}
        </div>
      )}

      {actionSuccess && (
        <div
          role="status"
          className="mt-5 rounded-[12px] border border-[var(--mint)] bg-[var(--mint-tint)] px-4 py-3 font-sans text-[14px] font-semibold text-[var(--ink)]"
        >
          {actionSuccess}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <TitlesSkeleton />
      ) : loadError ? (
        <div
          role="alert"
          className="mt-6 rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-8 text-center"
        >
          <p className="font-sans text-[16px] font-semibold text-[var(--ink)]">
            {loadError}
          </p>
          <div className="mt-4 flex justify-center">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setRetryToken((n) => n + 1)}
            >
              <span>Try again</span>
            </Button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-8 sm:p-10 text-center">
          <p className="font-heading text-[18px] font-bold text-[var(--ink)]">
            {hasFilters ? 'No titles match your filters.' : 'No titles yet.'}
          </p>
          <div className="mt-5 flex justify-center">
            {hasFilters ? (
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={clearFilters}
              >
                <span>Clear filters</span>
              </Button>
            ) : (
              <Button variant="primary" size="md" to="/admin/titles/new">
                <Plus className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                <span>New title</span>
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="mt-6 grid gap-4 lg:hidden">
            {items.map((item) => {
              const isBusy = busyItemId === item.id;
              const isPublished = item.status === 'published';
              const isArchived = item.status === 'archived';
              const isQuizReady = (quizCounts[item.id] ?? 0) === 5;
              const updatedLabel = formatAdminDate(
                item.updated_at || item.published_at || item.created_at
              );

              return (
                <article
                  key={item.id}
                  className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-4 sm:p-5"
                >
                  <div className="flex items-start gap-3.5">
                    <CoverThumbnail
                      coverPath={item.cover_path}
                      title={item.title}
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-heading text-[16px] font-bold leading-snug text-[var(--ink)] break-words">
                        {item.title}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-[13px] text-[var(--ink-soft)]">
                        <span>{getTypeLabel(item.type)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[var(--ink)]">
                          {formatStatusLabel(item.status)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatAccessLabel(item.access_level)}</span>
                        {item.featured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-[var(--mint-deep)]">
                              <Star
                                className="h-3.5 w-3.5 fill-current"
                                aria-hidden="true"
                              />
                              Featured
                            </span>
                          </>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-heading text-[11px] font-bold whitespace-nowrap ${
                            isQuizReady
                              ? 'bg-[var(--mint)] text-[var(--ink)]'
                              : 'border border-[var(--border-ink)] bg-[color-mix(in_srgb,var(--ink)_6%,transparent)] text-[var(--ink-soft)]'
                          }`}
                        >
                          {isQuizReady ? 'Quiz ready' : 'No quiz'}
                        </span>
                        <span className="font-sans text-[12px] text-[var(--ink-soft)] tabular-nums">
                          Updated {updatedLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border-ink)] pt-3">
                    <Link
                      to={`/admin/titles/${item.id}`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-3.5 py-2 font-heading text-[13px] font-bold text-[var(--ink)] whitespace-nowrap transition-colors hover:bg-[var(--mint-tint)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                    >
                      <Edit3 className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
                      <span>Edit</span>
                    </Link>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        handleStatusChange(
                          item,
                          isPublished ? 'draft' : 'published'
                        )
                      }
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-3.5 py-2 font-heading text-[13px] font-bold text-[var(--ink)] whitespace-nowrap transition-colors hover:bg-[var(--mint-tint)] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                    >
                      {isBusy ? (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                      ) : (
                        <Globe
                          className="h-3.5 w-3.5 stroke-[2]"
                          aria-hidden="true"
                        />
                      )}
                      <span>{isPublished ? 'Unpublish' : 'Publish'}</span>
                    </button>

                    {!isArchived && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(item, 'archived')}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-3.5 py-2 font-heading text-[13px] font-bold text-[var(--ink)] whitespace-nowrap transition-colors hover:bg-[var(--mint-surface)] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                      >
                        <Archive
                          className="h-3.5 w-3.5 stroke-[2]"
                          aria-hidden="true"
                        />
                        <span>Archive</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setPendingDelete(item)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-2 font-heading text-[13px] font-bold text-red-700 whitespace-nowrap transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                    >
                      <Trash2
                        className="h-3.5 w-3.5 stroke-[2]"
                        aria-hidden="true"
                      />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="mt-6 hidden lg:block rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] overflow-hidden">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-ink)] bg-[var(--mint-surface)] font-heading text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
                  <th scope="col" className="px-4 py-3.5">
                    Title
                  </th>
                  <th scope="col" className="px-3 py-3.5 whitespace-nowrap">
                    Type
                  </th>
                  <th scope="col" className="px-3 py-3.5 whitespace-nowrap">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-3.5 whitespace-nowrap">
                    Access
                  </th>
                  <th scope="col" className="px-3 py-3.5 whitespace-nowrap">
                    Featured
                  </th>
                  <th scope="col" className="px-3 py-3.5 whitespace-nowrap">
                    Quiz
                  </th>
                  <th scope="col" className="px-3 py-3.5 whitespace-nowrap">
                    Updated
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3.5 text-right whitespace-nowrap"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-ink)]">
                {items.map((item) => {
                  const isBusy = busyItemId === item.id;
                  const isPublished = item.status === 'published';
                  const isArchived = item.status === 'archived';
                  const isQuizReady = (quizCounts[item.id] ?? 0) === 5;
                  const updatedLabel = formatAdminDate(
                    item.updated_at || item.published_at || item.created_at
                  );

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[color-mix(in_srgb,var(--mint-surface)_55%,transparent)]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <CoverThumbnail
                            coverPath={item.cover_path}
                            title={item.title}
                          />
                          <span className="font-heading text-[14px] font-bold text-[var(--ink)] line-clamp-2">
                            {item.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-sans text-[14px] text-[var(--ink)] whitespace-nowrap">
                        {getTypeLabel(item.type)}
                      </td>
                      <td className="px-3 py-3 font-sans text-[14px] font-semibold text-[var(--ink)] whitespace-nowrap">
                        {formatStatusLabel(item.status)}
                      </td>
                      <td className="px-3 py-3 font-sans text-[14px] text-[var(--ink)] whitespace-nowrap">
                        {formatAccessLabel(item.access_level)}
                      </td>
                      <td className="px-3 py-3 font-sans text-[14px] whitespace-nowrap">
                        {item.featured ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[var(--mint-deep)]">
                            <Star
                              className="h-3.5 w-3.5 fill-current"
                              aria-hidden="true"
                            />
                            Featured
                          </span>
                        ) : (
                          <span className="text-[var(--ink-soft)]">—</span>
                        )}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-heading text-[11px] font-bold whitespace-nowrap ${
                            isQuizReady
                              ? 'bg-[var(--mint)] text-[var(--ink)]'
                              : 'border border-[var(--border-ink)] bg-[color-mix(in_srgb,var(--ink)_6%,transparent)] text-[var(--ink-soft)]'
                          }`}
                        >
                          {isQuizReady ? 'Quiz ready' : 'No quiz'}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-sans text-[14px] text-[var(--ink-soft)] tabular-nums whitespace-nowrap">
                        {updatedLabel}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/admin/titles/${item.id}`}
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-3 py-1.5 font-heading text-[13px] font-bold text-[var(--ink)] whitespace-nowrap transition-colors hover:bg-[var(--mint-tint)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                          >
                            Edit
                          </Link>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleStatusChange(
                                item,
                                isPublished ? 'draft' : 'published'
                              )
                            }
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-3 py-1.5 font-heading text-[13px] font-bold text-[var(--ink)] whitespace-nowrap transition-colors hover:bg-[var(--mint-tint)] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                          >
                            {isPublished ? 'Unpublish' : 'Publish'}
                          </button>

                          {!isArchived && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleStatusChange(item, 'archived')
                              }
                              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-3 py-1.5 font-heading text-[13px] font-bold text-[var(--ink)] whitespace-nowrap transition-colors hover:bg-[var(--mint-surface)] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                            >
                              Archive
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setPendingDelete(item)}
                            className="inline-flex min-h-[44px] items-center rounded-full border border-red-200 bg-red-50 px-3 py-1.5 font-heading text-[13px] font-bold text-red-700 whitespace-nowrap transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {hasMore && (
            <div className="mt-8 flex justify-center">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                disabled={loadingMore}
                onClick={handleLoadMore}
                className="disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingMore ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    <span>Loading...</span>
                  </>
                ) : (
                  <span>Load more</span>
                )}
              </Button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={pendingDelete ? `Delete "${pendingDelete.title}"?` : ''}
        description="This permanently removes the title and its uploaded files. This action cannot be undone."
        confirmLabel={deleting ? 'Deleting...' : 'Delete title'}
        busy={deleting}
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
