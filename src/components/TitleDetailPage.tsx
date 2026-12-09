import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  ExternalLink,
  Headphones,
  Loader2,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  coverUrl,
  fetchBySlug,
  fetchCategories,
  getTypeLabel,
  type AccessLevel,
  type Category,
  type ContentItem,
} from '../lib/content';
import { supabase } from '../lib/supabase';
import { Button } from './Button';
import { Container } from './Container';

const ACCESS_LABELS: Record<AccessLevel, string> = {
  free: 'Free',
  paid: 'Paid',
  members: 'Members',
};

function getAccessBadgeStyle(accessLevel: string) {
  if (accessLevel === 'free') {
    return {
      label: ACCESS_LABELS.free,
      classes: 'bg-[var(--mint)] text-[var(--ink)]',
    };
  }
  if (accessLevel === 'paid') {
    return {
      label: ACCESS_LABELS.paid,
      classes: 'bg-[var(--mint-tint)] text-[var(--ink)]',
    };
  }
  return {
    label: ACCESS_LABELS.members,
    classes: 'border border-[var(--border-ink)] bg-[var(--mint-surface)] text-[var(--ink)]',
  };
}

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isAccessDeniedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { statusCode?: unknown; status?: unknown; message?: unknown };
  const status = Number(record.statusCode ?? record.status);
  if (status === 401 || status === 403) return true;
  const msg = typeof record.message === 'string' ? record.message.toLowerCase() : '';
  return (
    msg.includes('access denied') ||
    msg.includes('unauthorized') ||
    msg.includes('forbidden') ||
    msg.includes('not authorized') ||
    msg.includes('permission') ||
    msg.includes('policy')
  );
}

function triggerTemporaryAnchor(url: string, options: { download?: boolean }) {
  if (!isSafeHttpUrl(url)) return;
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.rel = 'noopener noreferrer';
  if (options.download) {
    anchor.download = '';
  } else {
    anchor.target = '_blank';
  }
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

function FolStripeMark() {
  return (
    <div aria-hidden="true" className="flex flex-col items-center gap-2">
      <div className="flex w-10 flex-col gap-1">
        <span className="h-[2px] w-full rounded-full bg-[var(--mint-deep)]" />
        <span className="h-[2px] w-full rounded-full bg-[var(--mint-deep)]" />
        <span className="h-[2px] w-full rounded-full bg-[var(--mint-deep)]" />
      </div>
      <span className="font-heading text-[12px] font-bold tracking-[0.16em] text-[var(--ink)]">
        FOL
      </span>
    </div>
  );
}

function TitleSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading title details"
      className="min-h-[calc(100vh-var(--nav-height))] bg-[var(--white)] py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="h-6 w-36 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="mx-auto max-w-[340px] lg:mx-0 aspect-[2/3] w-full rounded-[20px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          </div>
          <div className="lg:col-span-8 space-y-4">
            <div className="flex gap-2">
              <div className="h-6 w-20 rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
              <div className="h-6 w-20 rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            </div>
            <div className="h-10 w-3/4 rounded-xl bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-5 w-44 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-20 w-full rounded-xl bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-[48px] w-40 rounded-full bg-[var(--mint-tint)] animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
      </Container>
    </section>
  );
}

export function TitleDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();

  const [item, setItem] = useState<ContentItem | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  const [actionBusy, setActionBusy] = useState<
    'open' | 'listen' | 'download' | null
  >(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [fallbackOpenUrl, setFallbackOpenUrl] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadTitle() {
      setLoading(true);
      setImageError(false);
      setActionError(null);
      setFallbackOpenUrl(null);
      setAudioUrl(null);

      const [itemResult, categoriesResult] = await Promise.all([
        fetchBySlug(slug),
        fetchCategories(),
      ]);

      if (cancelled) return;

      setItem(itemResult.error ? null : itemResult.data);
      setCategories(categoriesResult.data);
      setLoading(false);
    }

    void loadTitle();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    if (robotsMeta?.getAttribute('content') === 'noindex') {
      robotsMeta.remove();
    }
  }, []);

  useEffect(() => {
    if (loading) return;

    const existingDesc = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );
    const hadMeta = Boolean(existingDesc);
    const previousContent = existingDesc?.getAttribute('content') ?? null;

    if (!item) {
      document.title = 'Title not found | FOL Digital Library';
      if (existingDesc) {
        existingDesc.remove();
      }
    } else {
      document.title = `${item.title} | FOL Digital Library`;
      const summaryText = item.summary?.trim();
      if (summaryText) {
        let meta = existingDesc;
        if (!meta) {
          meta = document.createElement('meta');
          meta.name = 'description';
          document.head.appendChild(meta);
        }
        meta.content = summaryText;
      } else if (existingDesc) {
        existingDesc.remove();
      }
    }

    return () => {
      const currentDesc = document.querySelector<HTMLMetaElement>(
        'meta[name="description"]'
      );
      if (hadMeta && previousContent !== null) {
        let meta = currentDesc;
        if (!meta) {
          meta = document.createElement('meta');
          meta.name = 'description';
          document.head.appendChild(meta);
        }
        meta.content = previousContent;
      } else if (!hadMeta && currentDesc) {
        currentDesc.remove();
      }
    };
  }, [item, loading]);

  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
    };
  }, []);

  const categoryName = useMemo(() => {
    if (!item?.category_id) return null;
    const found = categories.find((cat) => cat.id === item.category_id);
    return found?.name ?? null;
  }, [categories, item?.category_id]);

  const handleCreateSignedFileAction = async (
    mode: 'open' | 'listen' | 'download'
  ) => {
    if (!item?.file_path || !supabase || actionBusy) return;

    setActionError(null);
    setActionBusy(mode);

    try {
      const result =
        mode === 'download'
          ? await supabase.storage
              .from('content-files')
              .createSignedUrl(item.file_path, 60, { download: true })
          : await supabase.storage
              .from('content-files')
              .createSignedUrl(item.file_path, 3600);

      if (result.error || !result.data?.signedUrl) {
        setActionError(
          isAccessDeniedError(result.error)
            ? "You don't have access to this file."
            : 'Something went wrong. Please try again.'
        );
        return;
      }

      const signedUrl = result.data.signedUrl;
      if (!isSafeHttpUrl(signedUrl)) {
        setActionError('Something went wrong. Please try again.');
        return;
      }

      if (mode === 'open') {
        triggerTemporaryAnchor(signedUrl, { download: false });
        setFallbackOpenUrl(signedUrl);
        if (fallbackTimerRef.current !== null) {
          window.clearTimeout(fallbackTimerRef.current);
        }
        fallbackTimerRef.current = window.setTimeout(() => {
          setFallbackOpenUrl(null);
        }, 20_000);
      } else if (mode === 'listen') {
        setAudioUrl(signedUrl);
      } else {
        triggerTemporaryAnchor(signedUrl, { download: true });
      }
    } catch (err) {
      setActionError(
        isAccessDeniedError(err)
          ? "You don't have access to this file."
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setActionBusy(null);
    }
  };

  if (loading) {
    return <TitleSkeleton />;
  }

  if (!item) {
    return (
      <section
        aria-labelledby="title-not-found-heading"
        className="flex min-h-[calc(100vh-var(--nav-height))] items-center bg-[var(--white)] py-16 text-[var(--ink)]"
      >
        <Container>
          <div className="mx-auto max-w-[560px] rounded-[24px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-8 sm:p-10 text-center">
            <h1
              id="title-not-found-heading"
              className="font-heading text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              This title could not be found.
            </h1>
            <div className="mt-6 flex justify-center">
              <Button
                variant="primary"
                size="lg"
                to="/library"
                className="hover:[&_svg]:-translate-x-1"
              >
                <ArrowLeft className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                <span>Back to library</span>
              </Button>
            </div>
          </div>
        </Container>
      </section>
    );
  }

  const publicCover = coverUrl(item.cover_path);
  const showCoverImage = Boolean(publicCover) && !imageError;
  const hasFile = Boolean(item.file_path && item.file_path.trim());
  const accessBadge = getAccessBadgeStyle(item.access_level);
  const typeLabel = getTypeLabel(item.type);
  const isPaidOrMembers =
    item.access_level === 'paid' || item.access_level === 'members';
  const currentReturnPath = `${location.pathname}${location.search}`;

  return (
    <section
      aria-labelledby="title-detail-heading"
      className="relative min-h-[calc(100vh-var(--nav-height))] overflow-hidden bg-[var(--white)] py-12 sm:py-16 lg:py-20 text-[var(--ink)]"
    >
      {/* Decorative soft --mint-tint circle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="anim-drift-a absolute -right-24 -top-24 h-[340px] w-[340px] rounded-full bg-[var(--mint-tint)] opacity-60" />
      </div>

      <Container className="relative z-10">
        <div>
          <Link
            to="/library"
            className="inline-flex min-h-[44px] items-center gap-2 font-sans text-[14px] font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
          >
            <ArrowLeft className="h-4 w-4 stroke-[2]" aria-hidden="true" />
            <span>Back to library</span>
          </Link>
        </div>

        <div className="anim-rise-24 mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12 xl:gap-14">
          {/* Left Column: 2:3 Cover */}
          <div className="lg:col-span-4">
            <div className="mx-auto max-w-[340px] lg:mx-0 aspect-[2/3] w-full overflow-hidden rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-tint)] shadow-[0_14px_36px_color-mix(in_srgb,var(--ink)_12%,transparent)]">
              {showCoverImage && publicCover ? (
                <div className="flex h-full w-full items-center justify-center p-3">
                  <img
                    src={publicCover}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="h-full w-full object-contain drop-shadow-[0_12px_24px_rgba(14,13,28,0.18)]"
                  />
                </div>
              ) : (
                <div className="relative flex h-full w-full flex-col items-center justify-center gap-4 bg-[var(--mint-tint)] pl-7 pr-5 py-6 text-center text-[var(--ink)]">
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[12px] border-r border-[color-mix(in_srgb,var(--ink)_15%,transparent)] bg-[color-mix(in_srgb,var(--ink)_7%,transparent)]"
                  />
                  <FolStripeMark />
                  <span className="font-heading text-base font-bold text-[var(--ink)]">
                    Cover coming soon
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Details & Actions */}
          <div className="lg:col-span-8 min-w-0">
            {/* Metadata tags */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-3 py-1 font-sans text-[12px] font-bold uppercase tracking-[0.12em] text-[var(--ink)]">
                {typeLabel}
              </span>

              {categoryName && (
                <span className="inline-flex items-center rounded-full border border-[var(--border-ink)] bg-[var(--mint-surface)] px-3 py-1 font-sans text-[12px] font-semibold text-[var(--ink)]">
                  {categoryName}
                </span>
              )}

              {hasFile && (
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 font-sans text-[12px] font-bold uppercase tracking-[0.08em] ${accessBadge.classes}`}
                >
                  {accessBadge.label}
                </span>
              )}
            </div>

            <h1
              id="title-detail-heading"
              className="mt-4 font-heading text-[2rem] leading-[1.1] sm:text-[2.5rem] lg:text-[2.75rem] font-bold tracking-[-0.025em] text-[var(--ink)] text-balance"
            >
              {item.title}
            </h1>

            {item.author && (
              <p className="mt-2 font-sans text-[16px] sm:text-[17px] font-semibold text-[var(--ink-soft)]">
                {item.author}
              </p>
            )}

            {item.summary && (
              <p className="mt-5 max-w-[65ch] font-sans text-[17px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
                {item.summary}
              </p>
            )}

            {/* Actions (strict order: Paid/Members -> No File -> Signed Out -> Signed In) */}
            <div className="mt-7">
              {isPaidOrMembers ? (
                <div className="max-w-[540px] rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-5 sm:p-6">
                  <div className="flex items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--white)] text-[var(--mint-deep)] border border-[var(--border-ink)]"
                    >
                      <Lock className="h-[18px] w-[18px] stroke-[2]" />
                    </span>
                    <p className="pt-1 font-sans text-[15px] sm:text-[16px] font-semibold leading-[1.55] text-[var(--ink)]">
                      This title is for paid members. Purchases and memberships are coming soon.
                    </p>
                  </div>
                </div>
              ) : !item.file_path ? (
                <div className="max-w-[540px] rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] px-5 py-4">
                  <p className="font-sans text-[15px] font-semibold text-[var(--ink)]">
                    The file for this title is coming soon.
                  </p>
                </div>
              ) : authLoading ? (
                <div
                  aria-hidden="true"
                  className="h-[48px] w-44 rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
                />
              ) : !user ? (
                <div>
                  <Button
                    variant="primary"
                    size="lg"
                    to="/login"
                    state={{ from: currentReturnPath }}
                  >
                    <span>Sign in to open</span>
                    <ArrowRight
                      className="h-4 w-4 stroke-[2]"
                      aria-hidden="true"
                    />
                  </Button>
                  <p className="mt-2.5 font-sans text-[14px] text-[var(--ink-soft)]">
                    A free account is needed to open and download files.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {actionError && (
                    <div
                      role="alert"
                      className="max-w-[540px] rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-[14px] font-semibold text-red-700"
                    >
                      {actionError}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    {item.type === 'audio' ? (
                      <Button
                        type="button"
                        variant="primary"
                        size="lg"
                        disabled={actionBusy !== null}
                        onClick={() => handleCreateSignedFileAction('listen')}
                        className="disabled:cursor-not-allowed disabled:opacity-60 hover:[&_svg]:translate-x-0"
                      >
                        {actionBusy === 'listen' ? (
                          <>
                            <Loader2
                              className="h-4 w-4 animate-spin motion-reduce:animate-none"
                              aria-hidden="true"
                            />
                            <span>Loading audio...</span>
                          </>
                        ) : (
                          <>
                            <Headphones
                              className="h-4 w-4 stroke-[2]"
                              aria-hidden="true"
                            />
                            <span>Listen</span>
                          </>
                        )}
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="primary"
                        size="lg"
                        disabled={actionBusy !== null}
                        onClick={() => handleCreateSignedFileAction('open')}
                        className="disabled:cursor-not-allowed disabled:opacity-60 hover:[&_svg]:translate-x-0"
                      >
                        {actionBusy === 'open' ? (
                          <>
                            <Loader2
                              className="h-4 w-4 animate-spin motion-reduce:animate-none"
                              aria-hidden="true"
                            />
                            <span>Opening...</span>
                          </>
                        ) : (
                          <>
                            <span>Open</span>
                            <ExternalLink
                              className="h-4 w-4 stroke-[2]"
                              aria-hidden="true"
                            />
                          </>
                        )}
                      </Button>
                    )}

                    {item.allow_download && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="lg"
                        disabled={actionBusy !== null}
                        onClick={() => handleCreateSignedFileAction('download')}
                        className="disabled:cursor-not-allowed disabled:opacity-60 hover:[&_svg]:translate-x-0"
                      >
                        {actionBusy === 'download' ? (
                          <>
                            <Loader2
                              className="h-4 w-4 animate-spin motion-reduce:animate-none"
                              aria-hidden="true"
                            />
                            <span>Preparing...</span>
                          </>
                        ) : (
                          <>
                            <Download
                              className="h-4 w-4 stroke-[2]"
                              aria-hidden="true"
                            />
                            <span>Download</span>
                          </>
                        )}
                      </Button>
                    )}
                  </div>

                  {fallbackOpenUrl && (
                    <div className="pt-1">
                      <a
                        href={fallbackOpenUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 font-heading text-[14px] font-bold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                      >
                        <span>Open file</span>
                        <ExternalLink
                          className="h-4 w-4 stroke-[2]"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  )}

                  {item.type === 'audio' && audioUrl && (
                    <div className="max-w-[540px] rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-4">
                      <audio
                        controls
                        preload="none"
                        src={audioUrl}
                        controlsList={
                          item.allow_download ? undefined : 'nodownload'
                        }
                        className="w-full"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {item.description && (
              <div className="mt-9 border-t border-[var(--border-ink)] pt-7">
                <p className="max-w-[65ch] whitespace-pre-line font-sans text-[16px] leading-[1.7] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
                  {item.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
