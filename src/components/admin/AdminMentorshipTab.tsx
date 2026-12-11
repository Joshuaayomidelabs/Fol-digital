import { useEffect, useState } from 'react';
import { ChevronDown, Loader2 } from 'lucide-react';
import {
  fetchMentorshipRequests,
  formatAdminDate,
  getAdminErrorMessage,
  updateMentorshipRequestStatus,
  type MentorshipRequestItem,
  type MentorshipStatus,
} from '../../lib/admin';
import { Button } from '../Button';

const PAGE_SIZE = 20;

const STATUS_OPTIONS: Array<{ value: MentorshipStatus; label: string }> = [
  { value: 'new', label: 'New' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'closed', label: 'Closed' },
];

function getSafeMailtoHref(email: string): string | null {
  const clean = email.replace(/[\r\n]/g, '').trim();
  if (!clean || !clean.includes('@')) return null;
  return `mailto:${clean}`;
}

function MentorshipSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading mentorship requests"
      className="space-y-3"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="h-24 w-full rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
        />
      ))}
    </div>
  );
}

export function AdminMentorshipTab() {
  const [requests, setRequests] = useState<MentorshipRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      setLoading(true);
      setLoadError(null);

      const { data, errorKind } = await fetchMentorshipRequests({
        limit: PAGE_SIZE + 1,
        offset: 0,
      });

      if (cancelled) return;

      if (errorKind) {
        setLoadError(getAdminErrorMessage(errorKind));
        setRequests([]);
        setHasMore(false);
      } else {
        setHasMore(data.length > PAGE_SIZE);
        setRequests(data.slice(0, PAGE_SIZE));
      }
      setLoading(false);
    }

    void loadInitial();

    return () => {
      cancelled = true;
    };
  }, [retryToken]);

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setActionError(null);

    const { data, errorKind } = await fetchMentorshipRequests({
      limit: PAGE_SIZE + 1,
      offset: requests.length,
    });

    if (errorKind) {
      setActionError(getAdminErrorMessage(errorKind));
    } else {
      setHasMore(data.length > PAGE_SIZE);
      setRequests((prev) => [...prev, ...data.slice(0, PAGE_SIZE)]);
    }
    setLoadingMore(false);
  };

  const handleStatusChange = async (
    item: MentorshipRequestItem,
    nextStatus: MentorshipStatus
  ) => {
    if (updatingId || nextStatus === item.status) return;

    setActionError(null);
    setActionSuccess(null);
    setUpdatingId(item.id);

    const { data, errorKind } = await updateMentorshipRequestStatus(
      item.id,
      nextStatus
    );

    setUpdatingId(null);

    if (errorKind || !data) {
      setActionError(getAdminErrorMessage(errorKind));
      return;
    }

    setRequests((prev) =>
      prev.map((row) => (row.id === data.id ? data : row))
    );
    setActionSuccess(`Updated status for ${data.full_name}.`);
  };

  return (
    <div>
      {actionError && (
        <div
          role="alert"
          className="mb-5 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-[14px] font-semibold text-red-700"
        >
          {actionError}
        </div>
      )}

      {actionSuccess && (
        <div
          role="status"
          className="mb-5 rounded-[12px] border border-[var(--mint)] bg-[var(--mint-tint)] px-4 py-3 font-sans text-[14px] font-semibold text-[var(--ink)]"
        >
          {actionSuccess}
        </div>
      )}

      {loading ? (
        <MentorshipSkeleton />
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-8 text-center"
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
      ) : requests.length === 0 ? (
        <div className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-8 sm:p-10 text-center">
          <p className="font-heading text-[18px] font-bold text-[var(--ink)]">
            No requests yet.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="grid gap-4 lg:hidden">
            {requests.map((item) => {
              const mailtoHref = getSafeMailtoHref(item.email);
              const isUpdating = updatingId === item.id;

              return (
                <article
                  key={item.id}
                  className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-heading text-[16px] font-bold text-[var(--ink)] break-words">
                          {item.full_name}
                        </h3>
                        {item.priority && (
                          <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 font-heading text-[11px] font-bold uppercase tracking-[0.06em] text-amber-900 whitespace-nowrap">
                            Priority
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-sans text-[13px] text-[var(--ink-soft)] tabular-nums">
                        {formatAdminDate(item.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1 font-sans text-[14px]">
                    <p className="break-all">
                      {mailtoHref ? (
                        <a
                          href={mailtoHref}
                          className="font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                        >
                          {item.email}
                        </a>
                      ) : (
                        <span className="text-[var(--ink)]">{item.email}</span>
                      )}
                    </p>
                    {item.phone && (
                      <p className="text-[var(--ink-soft)] tabular-nums">
                        {item.phone}
                      </p>
                    )}
                  </div>

                  <p className="whitespace-pre-line font-sans text-[14px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_85%,transparent)] break-words">
                    {item.message}
                  </p>

                  <div className="border-t border-[var(--border-ink)] pt-3">
                    <label
                      htmlFor={`mentorship-status-mobile-${item.id}`}
                      className="block font-heading text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--ink-soft)]"
                    >
                      Status
                    </label>
                    <div className="relative mt-1.5 max-w-[200px]">
                      <select
                        id={`mentorship-status-mobile-${item.id}`}
                        value={item.status}
                        disabled={isUpdating}
                        onChange={(e) =>
                          handleStatusChange(
                            item,
                            e.target.value as MentorshipStatus
                          )
                        }
                        className="min-h-[44px] w-full appearance-none rounded-full border border-[var(--border-ink)] bg-[var(--white)] pl-4 pr-9 py-2 font-sans text-[14px] font-semibold text-[var(--ink)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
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
                </article>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden lg:block rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] overflow-hidden">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-ink)] bg-[var(--mint-surface)] font-heading text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
                  <th scope="col" className="px-4 py-3.5">
                    Name
                  </th>
                  <th scope="col" className="px-3 py-3.5">
                    Contact
                  </th>
                  <th scope="col" className="px-3 py-3.5">
                    Message
                  </th>
                  <th scope="col" className="px-3 py-3.5 whitespace-nowrap">
                    Date
                  </th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-ink)] align-top">
                {requests.map((item) => {
                  const mailtoHref = getSafeMailtoHref(item.email);
                  const isUpdating = updatingId === item.id;

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[color-mix(in_srgb,var(--mint-surface)_55%,transparent)]"
                    >
                      <td className="px-4 py-4 font-heading text-[14px] font-bold text-[var(--ink)]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="whitespace-nowrap">{item.full_name}</span>
                          {item.priority && (
                            <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 font-heading text-[11px] font-bold uppercase tracking-[0.06em] text-amber-900 whitespace-nowrap">
                              Priority
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-4 font-sans text-[14px] space-y-1">
                        <div>
                          {mailtoHref ? (
                            <a
                              href={mailtoHref}
                              className="font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                            >
                              {item.email}
                            </a>
                          ) : (
                            <span className="text-[var(--ink)]">
                              {item.email}
                            </span>
                          )}
                        </div>
                        <div className="text-[13px] text-[var(--ink-soft)] tabular-nums">
                          {item.phone || '—'}
                        </div>
                      </td>
                      <td className="px-3 py-4 max-w-[400px] font-sans text-[14px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_85%,transparent)] whitespace-pre-line break-words">
                        {item.message}
                      </td>
                      <td className="px-3 py-4 font-sans text-[14px] text-[var(--ink-soft)] tabular-nums whitespace-nowrap">
                        {formatAdminDate(item.created_at)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="relative w-[155px]">
                          <label
                            htmlFor={`mentorship-status-desktop-${item.id}`}
                            className="sr-only"
                          >
                            Status for {item.full_name}
                          </label>
                          <select
                            id={`mentorship-status-desktop-${item.id}`}
                            value={item.status}
                            disabled={isUpdating}
                            onChange={(e) =>
                              handleStatusChange(
                                item,
                                e.target.value as MentorshipStatus
                              )
                            }
                            className="min-h-[44px] w-full appearance-none rounded-full border border-[var(--border-ink)] bg-[var(--white)] pl-3.5 pr-9 py-2 font-sans text-[14px] font-semibold text-[var(--ink)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 stroke-[2] text-[var(--ink)]"
                            aria-hidden="true"
                          />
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
    </div>
  );
}
