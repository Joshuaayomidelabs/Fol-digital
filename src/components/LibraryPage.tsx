import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, Loader2, Search, X } from 'lucide-react';
import {
  fetchCategories,
  fetchPublished,
  type Category,
  type ContentItem,
  type ContentType,
} from '../lib/content';
import { Button } from './Button';
import { Container } from './Container';
import { ContentCard } from './ContentCard';

const PAGE_SIZE = 12;

interface TypeTab {
  label: string;
  value: '' | ContentType;
}

const TYPE_TABS: TypeTab[] = [
  { label: 'All', value: '' },
  { label: 'Ebooks', value: 'book' },
  { label: 'Audio', value: 'audio' },
  { label: 'Journals', value: 'journal' },
  { label: 'Teachings', value: 'teaching' },
  { label: 'Courses', value: 'course' },
];

const VALID_TYPE_VALUES = new Set<string>([
  'book',
  'audio',
  'journal',
  'teaching',
  'course',
]);

interface LibraryPageProps {
  fixedType?: ContentType;
  heading?: string;
  subtitle?: string;
  pageTitle?: string;
  embedded?: boolean;
}

function LibraryGridSkeleton({ embedded = false }: { embedded?: boolean }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading library titles"
      className={`grid grid-cols-2 md:grid-cols-3 md:gap-6 lg:grid-cols-4 ${
        embedded ? 'mt-6 md:mt-8 gap-3' : 'mt-8 gap-4'
      }`}
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="flex min-w-0 flex-col rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-3.5 sm:p-5 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_8%,transparent)]"
        >
          <div className="aspect-[2/3] w-full rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-4 h-5 w-4/5 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-2 h-4 w-1/2 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-4 flex items-center justify-between border-t border-[var(--border-ink)] pt-3">
            <div className="h-4 w-20 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-4 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function LibraryPage({
  fixedType,
  heading = 'Browse the library.',
  subtitle = 'Explore books, teachings, audio and courses at your own pace.',
  pageTitle = 'Library | FOL Digital Library',
  embedded = false,
}: LibraryPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTypeParam = searchParams.get('type') ?? '';
  const activeType: '' | ContentType = fixedType
    ? fixedType
    : VALID_TYPE_VALUES.has(rawTypeParam)
      ? (rawTypeParam as ContentType)
      : '';

  const urlQuery = searchParams.get('q') ?? '';
  const urlCategory = searchParams.get('category') ?? '';

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesReady, setCategoriesReady] = useState(false);

  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    document.title = pageTitle;
    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    if (robotsMeta?.getAttribute('content') === 'noindex') {
      robotsMeta.remove();
    }
  }, [pageTitle]);

  // Keep input aligned with URL when navigating or clearing filters
  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  // Debounce search input (300ms) -> ?q=
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlQuery.trim()) return;

    const timer = window.setTimeout(() => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (trimmed) {
            next.set('q', trimmed);
          } else {
            next.delete('q');
          }
          return next;
        },
        { replace: true }
      );
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput, urlQuery, setSearchParams]);

  // Load categories once
  useEffect(() => {
    let cancelled = false;

    async function loadCats() {
      const { data } = await fetchCategories();
      if (!cancelled) {
        setCategories(data);
        setCategoriesReady(true);
      }
    }

    void loadCats();
    return () => {
      cancelled = true;
    };
  }, []);

  const UUID_RE =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const { resolvedCategoryId, hasUnknownCategory } = useMemo(() => {
    if (!urlCategory) {
      return { resolvedCategoryId: '', hasUnknownCategory: false };
    }
    const match = categories.find(
      (cat) => cat.id === urlCategory || cat.slug === urlCategory
    );
    if (match) {
      return { resolvedCategoryId: match.id, hasUnknownCategory: false };
    }
    if (UUID_RE.test(urlCategory)) {
      return { resolvedCategoryId: urlCategory, hasUnknownCategory: false };
    }
    return { resolvedCategoryId: '', hasUnknownCategory: true };
  }, [categories, urlCategory]);

  // Load initial page whenever filters change
  useEffect(() => {
    if (urlCategory && !categoriesReady) {
      return;
    }

    let cancelled = false;

    async function loadFirstPage() {
      if (hasUnknownCategory) {
        setLoadError(false);
        setItems([]);
        setHasMore(false);
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError(false);

      const { data, error } = await fetchPublished({
        type: activeType || undefined,
        categoryId: resolvedCategoryId || undefined,
        search: urlQuery.trim() || undefined,
        limit: PAGE_SIZE + 1,
        offset: 0,
      });

      if (cancelled) return;

      if (error) {
        setLoadError(true);
        setItems([]);
        setHasMore(false);
      } else {
        setHasMore(data.length > PAGE_SIZE);
        setItems(data.slice(0, PAGE_SIZE));
      }
      setLoading(false);
    }

    void loadFirstPage();

    return () => {
      cancelled = true;
    };
  }, [
    activeType,
    resolvedCategoryId,
    hasUnknownCategory,
    urlCategory,
    categoriesReady,
    urlQuery,
    retryToken,
  ]);

  const handleSelectType = (nextType: '' | ContentType) => {
    if (fixedType) return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextType) {
          next.set('type', nextType);
        } else {
          next.delete('type');
        }
        return next;
      },
      { replace: true }
    );
  };

  const handleSelectCategory = (nextCategoryId: string) => {
    const matched = categories.find((cat) => cat.id === nextCategoryId);
    const paramValue = matched ? matched.slug || matched.id : nextCategoryId;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (paramValue) {
          next.set('category', paramValue);
        } else {
          next.delete('category');
        }
        return next;
      },
      { replace: true }
    );
  };

  const handleClearFilters = useCallback(() => {
    setSearchInput('');
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!fixedType) {
          next.delete('type');
        }
        next.delete('q');
        next.delete('category');
        return next;
      },
      { replace: true }
    );
  }, [fixedType, setSearchParams]);

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);

    const { data, error } = await fetchPublished({
      type: activeType || undefined,
      categoryId: resolvedCategoryId || undefined,
      search: urlQuery.trim() || undefined,
      limit: PAGE_SIZE + 1,
      offset: items.length,
    });

    if (error) {
      setLoadError(true);
    } else {
      setHasMore(data.length > PAGE_SIZE);
      setItems((prev) => [...prev, ...data.slice(0, PAGE_SIZE)]);
    }
    setLoadingMore(false);
  };

  const hasActiveFilters = Boolean(
    (!fixedType && activeType) || urlQuery.trim() || urlCategory
  );

  const selectedCategoryValue = useMemo(() => {
    if (!urlCategory) return '';
    const match = categories.find(
      (cat) => cat.id === urlCategory || cat.slug === urlCategory
    );
    return match ? match.id : '';
  }, [categories, urlCategory]);

  const content = (
    <>
      {/* Header */}
      <div className={embedded ? 'max-w-[680px]' : 'anim-rise-24 max-w-[680px]'}>
        <p className="font-sans text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
          THE LIBRARY
        </p>
        <h1
          id="library-page-heading"
          className={`mt-2.5 font-heading font-bold tracking-[-0.025em] text-[var(--ink)] text-balance ${
            embedded
              ? 'text-[1.85rem] leading-[1.1] sm:text-[2.25rem] lg:text-[2.5rem]'
              : 'text-[2rem] leading-[1.08] sm:text-[2.5rem] lg:text-[2.85rem]'
          }`}
        >
          {heading}
        </h1>
        <p className="mt-2.5 font-sans text-[15px] sm:text-[17px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
          {subtitle}
        </p>
      </div>

        {/* Controls */}
        <div className={embedded ? 'mt-5 md:mt-8 space-y-4' : 'mt-8 space-y-4'}>
          {!fixedType && (
            <div
              role="group"
              aria-label="Filter by type"
              className={
                embedded
                  ? 'flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-visible md:pb-0'
                  : 'flex flex-wrap items-center gap-2'
              }
            >
              {TYPE_TABS.map((tab) => {
                const isSelected = activeType === tab.value;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectType(tab.value)}
                    className={`inline-flex min-h-[44px] items-center justify-center rounded-full px-4 py-2 font-heading text-[13px] font-bold whitespace-nowrap transition-[background-color,border-color,transform] duration-[var(--dur-fast)] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:transform-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] ${
                      isSelected
                        ? 'border border-[var(--mint)] bg-[var(--mint)] text-[var(--ink)]'
                        : 'border border-[var(--border-ink)] bg-[var(--white)] text-[var(--ink)] hover:bg-[var(--mint-tint)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-[460px]">
              <label htmlFor="library-search" className="sr-only">
                Search titles or authors
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 stroke-[2] text-[var(--ink-soft)]"
                aria-hidden="true"
              />
              <input
                id="library-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by title or author"
                className="min-h-[44px] w-full rounded-full border border-[var(--border-ink)] bg-[var(--white)] pl-10 pr-11 py-2 font-sans text-[16px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_50%,transparent)] transition-colors duration-[var(--dur-fast)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute right-0.5 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                >
                  <X className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                </button>
              )}
            </div>

            {categories.length > 0 && (
              <div className="relative w-full sm:w-auto sm:min-w-[220px]">
                <label htmlFor="library-category" className="sr-only">
                  Filter by category
                </label>
                <select
                  id="library-category"
                  value={selectedCategoryValue}
                  onChange={(e) => handleSelectCategory(e.target.value)}
                  className={`min-h-[44px] w-full appearance-none rounded-full border border-[var(--border-ink)] bg-[var(--white)] pl-4 pr-10 py-2 font-sans font-semibold text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] ${
                    embedded ? 'text-[16px] md:text-[15px]' : 'text-[15px]'
                  }`}
                >
                  <option value="">All categories</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 stroke-[2] text-[var(--ink)]"
                  aria-hidden="true"
                />
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <LibraryGridSkeleton embedded={embedded} />
        ) : loadError && items.length === 0 ? (
          <div
            role="status"
            className="mt-10 rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-8 sm:p-10 text-center"
          >
            <p className="font-sans text-[16px] text-[var(--ink)]">
              Unable to load titles right now.
            </p>
            <div className="mt-5 flex justify-center">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => setRetryToken((t) => t + 1)}
              >
                <span>Try again</span>
              </Button>
            </div>
          </div>
        ) : items.length === 0 ? (
          hasActiveFilters ? (
            <div className="mt-10 rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-8 sm:p-10 text-center">
              <p className="font-heading text-[18px] sm:text-[20px] font-bold text-[var(--ink)]">
                No titles match your search.
              </p>
              <div className="mt-5 flex justify-center">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleClearFilters}
                >
                  <span>Clear filters</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-10 rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-8 sm:p-10 text-center">
              <p className="font-heading text-[18px] sm:text-[20px] font-bold text-[var(--ink)]">
                New titles are coming soon.
              </p>
            </div>
          )
        ) : (
          <>
            <div
              className={`grid grid-cols-2 md:grid-cols-3 md:gap-6 lg:grid-cols-4 ${
                embedded ? 'mt-6 md:mt-8 gap-3' : 'mt-8 gap-4'
              }`}
            >
              {items.map((item) => (
                <ContentCard key={item.id} item={item} surface="light" />
              ))}
            </div>

            {loadError && (
              <div
                role="status"
                className="mt-6 flex flex-col items-center gap-3 text-center"
              >
                <p className="font-sans text-[14px] text-[var(--ink-soft)]">
                  Unable to load more titles right now.
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleLoadMore}
                >
                  <span>Try again</span>
                </Button>
              </div>
            )}

            {hasMore && !loadError && (
              <div className="mt-10 flex justify-center">
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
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
    </>
  );

  if (embedded) {
    return (
      <section
        aria-labelledby="library-page-heading"
        className="text-[var(--ink)]"
      >
        {content}
      </section>
    );
  }

  return (
    <section
      aria-labelledby="library-page-heading"
      className="relative min-h-[calc(100vh-var(--nav-height))] overflow-hidden bg-[var(--white)] text-[var(--ink)]"
    >
      {/* Decorative soft --mint-tint circle cropped at corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="anim-drift-a absolute -right-24 -top-24 h-[340px] w-[340px] rounded-full bg-[var(--mint-tint)] opacity-65" />
      </div>

      <Container className="relative z-10 py-12 sm:py-16 lg:py-20">
        {content}
      </Container>
    </section>
  );
}
