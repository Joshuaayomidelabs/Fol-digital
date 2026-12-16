import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, Search, X } from 'lucide-react';
import guidePortrait from '../../assets/guide-cutout-new.webp';
import { useAuth } from '../../context/AuthContext';
import { useGrowth } from '../../context/GrowthContext';
import { useLibraryBase } from '../../hooks/useLibraryBase';
import {
  fetchPublished,
  getTypeLabel,
  type ContentItem,
} from '../../lib/content';
import { UserAvatar } from '../UserAvatar';
import { LevelBadge } from '../growth/LevelBadge';
import { DashboardCover } from './DashboardCover';

interface DashboardWelcomeProps {
  firstName: string;
}

export function DashboardWelcome({ firstName }: DashboardWelcomeProps) {
  const navigate = useNavigate();
  const libraryBase = useLibraryBase();
  const { user, profile, avatarUrl } = useAuth();
  const { progress, loading: growthLoading } = useGrowth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ContentItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isMac, setIsMac] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  useEffect(() => {
    const platform =
      (
        navigator as Navigator & {
          userAgentData?: { platform?: string };
        }
      ).userAgentData?.platform ??
      navigator.platform ??
      '';
    setIsMac(/mac|iphone|ipad|ipod/i.test(platform));
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    const syncViewport = () => setIsMobileViewport(mediaQuery.matches);
    syncViewport();
    mediaQuery.addEventListener('change', syncViewport);
    return () => mediaQuery.removeEventListener('change', syncViewport);
  }, []);

  // Desktop Ctrl+K / Cmd+K focuses search input
  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!dropdownOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [dropdownOpen]);

  // Live debounced search (250ms, min 2 characters)
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError(false);
      setDropdownOpen(false);
      setActiveIndex(-1);
      return;
    }

    let cancelled = false;
    setSearching(true);
    setSearchError(false);
    setDropdownOpen(true);

    const timer = window.setTimeout(async () => {
      const { data, error } = await fetchPublished({
        search: trimmed,
        limit: 5,
      });

      if (cancelled) return;

      if (error) {
        setResults([]);
        setSearchError(true);
      } else {
        setResults(data.slice(0, 5));
        setSearchError(false);
      }
      setActiveIndex(-1);
      setSearching(false);
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (activeIndex >= 0 && results[activeIndex]) {
      setDropdownOpen(false);
      navigate(`${libraryBase}/${results[activeIndex].slug}`);
      return;
    }
    const trimmed = query.trim();
    setDropdownOpen(false);
    if (trimmed) {
      navigate(`${libraryBase}?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(libraryBase);
    }
  };

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setDropdownOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!dropdownOpen || results.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    }
  };

  const trimmedQuery = query.trim();
  const showDropdown = dropdownOpen && trimmedQuery.length >= 2;

  return (
    <div className="relative rounded-[20px] md:rounded-[24px] border border-[var(--border-ink)] bg-[var(--white)] shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]">
      {/* Background mint organic shapes (contained inside card, compact & subtle on mobile) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[20px] md:rounded-[24px]"
      >
        <div
          className="absolute -right-6 -top-8 h-[160px] w-[160px] rounded-full opacity-40 md:-right-12 md:-top-16 md:h-[280px] md:w-[280px] md:opacity-75"
          style={{
            background:
              'radial-gradient(circle, var(--mint-tint) 0%, color-mix(in srgb, var(--mint) 18%, transparent) 68%, transparent 100%)',
          }}
        />
        <div
          className="hidden md:block absolute right-24 -bottom-12 h-[220px] w-[220px] rounded-full opacity-70"
          style={{
            background:
              'radial-gradient(circle, color-mix(in srgb, var(--mint) 22%, var(--mint-tint)) 0%, transparent 72%)',
          }}
        />
        <div className="hidden md:block absolute right-44 top-5 h-16 w-16 rounded-full bg-[var(--mint-tint)] opacity-80" />
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_220px] lg:grid-cols-[minmax(0,1fr)_260px] md:items-end gap-4">
        {/* Left: Welcome text + live search */}
        <div className="p-5 md:p-8">
          <p className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
            DASHBOARD
          </p>

          <div className="mt-2 md:mt-2.5 flex flex-col items-start gap-2.5 md:flex-row md:flex-wrap md:items-center md:gap-4">
            <div className="flex items-center gap-3.5 md:gap-4 min-w-0">
              <UserAvatar
                src={avatarUrl}
                name={
                  profile?.full_name ||
                  (typeof user?.user_metadata?.full_name === 'string'
                    ? user.user_metadata.full_name
                    : firstName)
                }
                email={user?.email}
                size={56}
                alt="Your profile photo"
                className="ring-1 ring-[var(--border-ink)]"
              />
              <h1
                id="dashboard-heading"
                className="font-heading text-[1.75rem] leading-[1.12] md:text-[2.35rem] md:leading-[1.1] lg:text-[2.65rem] font-bold tracking-[-0.025em] text-[var(--ink)] text-balance"
              >
                {firstName ? (
                  <>
                    Welcome back,{' '}
                    <span className="text-[var(--mint-deep)]">{firstName}</span>.
                  </>
                ) : (
                  'Welcome back.'
                )}
              </h1>
            </div>

            {progress ? (
              <LevelBadge level={progress.level} size="sm" />
            ) : growthLoading ? (
              <div
                aria-hidden="true"
                className="h-9 w-28 rounded-[12px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
              />
            ) : null}
          </div>

          <p className="mt-2 md:mt-2.5 max-w-[56ch] font-sans text-[14px] leading-[1.5] md:text-[16px] md:leading-[1.55] text-[var(--ink-soft)]">
            Your personal learning hub for timeless wisdom, leadership and
            purposeful living.
          </p>

          {/* Search bar + live dropdown */}
          <div ref={containerRef} className="relative mt-4 md:mt-6 max-w-[580px]">
            <form onSubmit={handleSubmit} role="search">
              <label htmlFor="dashboard-search-input" className="sr-only">
                Search books, teachings, courses and more
              </label>
              <div className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-4 h-4 w-4 stroke-[2] text-[var(--ink-soft)]"
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  id="dashboard-search-input"
                  type="text"
                  role="combobox"
                  aria-expanded={showDropdown}
                  aria-controls={listboxId}
                  aria-autocomplete="list"
                  aria-activedescendant={
                    activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
                  }
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => {
                    if (trimmedQuery.length >= 2) {
                      setDropdownOpen(true);
                    }
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder={
                    isMobileViewport
                      ? 'Search the library'
                      : 'Search books, teachings, courses and more...'
                  }
                  className="min-h-[48px] md:min-h-[50px] w-full rounded-full border border-[var(--border-ink)] bg-[var(--page)] pl-11 pr-11 lg:pr-24 py-2.5 font-sans text-[16px] md:text-[15px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_52%,transparent)] transition-colors duration-[var(--dur-fast)] hover:border-[color-mix(in_srgb,var(--ink)_28%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                />

                <div className="absolute right-1 md:right-3 flex items-center gap-1.5">
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setDropdownOpen(false);
                        inputRef.current?.focus();
                      }}
                      aria-label="Clear search"
                      className="inline-flex h-11 w-11 md:h-8 md:w-8 items-center justify-center rounded-full text-[var(--ink-soft)] hover:bg-[var(--mint-tint)] hover:text-[var(--ink)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                    >
                      <X className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                    </button>
                  )}

                  <kbd
                    aria-hidden="true"
                    className="hidden lg:inline-flex items-center rounded-md border border-[var(--border-ink)] bg-[var(--white)] px-2 py-0.5 font-sans text-[11px] font-bold text-[var(--ink-soft)] select-none"
                  >
                    {isMac ? '⌘ K' : 'Ctrl K'}
                  </kbd>
                </div>
              </div>
            </form>

            {showDropdown && (
              <div
                id={listboxId}
                role="listbox"
                aria-label="Search suggestions"
                className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-[18px] border border-[var(--border-ink)] bg-[var(--white)] shadow-[0_16px_40px_color-mix(in_srgb,var(--ink)_14%,transparent)]"
              >
                {searching ? (
                  <div className="flex items-center gap-2.5 px-4 py-4 font-sans text-[14px] text-[var(--ink-soft)]">
                    <Loader2
                      className="h-4 w-4 animate-spin text-[var(--mint-deep)] motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    <span>Searching the library...</span>
                  </div>
                ) : searchError ? (
                  <div className="px-4 py-4 font-sans text-[14px] text-[var(--ink-soft)]">
                    Unable to search right now. Press Enter to view all titles.
                  </div>
                ) : results.length === 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4">
                    <span className="font-sans text-[14px] text-[var(--ink-soft)]">
                      No instant matches for &ldquo;{trimmedQuery}&rdquo;.
                    </span>
                    <Link
                      to={`${libraryBase}?q=${encodeURIComponent(trimmedQuery)}`}
                      onClick={() => setDropdownOpen(false)}
                      className="inline-flex min-h-[44px] items-center gap-1 font-heading text-[13px] font-bold text-[var(--mint-deep)] hover:underline"
                    >
                      <span>Search full library</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                ) : (
                  <ul className="divide-y divide-[var(--border-ink)]">
                    {results.map((item, idx) => {
                      const isHighlighted = idx === activeIndex;
                      return (
                        <li
                          key={item.id}
                          id={`${listboxId}-opt-${idx}`}
                          role="option"
                          aria-selected={isHighlighted}
                        >
                          <Link
                            to={`${libraryBase}/${item.slug}`}
                            onClick={() => setDropdownOpen(false)}
                            className={`flex min-h-[44px] items-center gap-3 px-4 py-2 transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--ink)] ${
                              isHighlighted
                                ? 'bg-[var(--mint-tint)]'
                                : 'hover:bg-[var(--mint-surface)]'
                            }`}
                          >
                            <DashboardCover
                              coverPath={item.cover_path}
                              title={item.title}
                              compact
                              className="w-9 shrink-0 rounded-[6px]"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-heading text-[14px] font-bold text-[var(--ink)]">
                                {item.title}
                              </p>
                              <p className="mt-0.5 truncate font-sans text-[12px] font-semibold text-[var(--ink-soft)]">
                                {getTypeLabel(item.type)}
                                {item.author ? ` · ${item.author}` : ''}
                              </p>
                            </div>
                            <ArrowRight
                              className="h-4 w-4 shrink-0 text-[var(--mint-deep)]"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      );
                    })}
                    <li>
                      <Link
                        to={`${libraryBase}?q=${encodeURIComponent(trimmedQuery)}`}
                        onClick={() => setDropdownOpen(false)}
                        className="flex min-h-[44px] items-center justify-between bg-[var(--mint-surface)] px-4 py-2.5 font-heading text-[13px] font-bold text-[var(--mint-deep)] hover:bg-[var(--mint-tint)]"
                      >
                        <span>View all results for &ldquo;{trimmedQuery}&rdquo;</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </li>
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Guide portrait (hidden on mobile, generous top room so head never clips) */}
        <div className="hidden md:flex h-full items-end justify-end pr-4 pt-4 lg:pr-6">
          <img
            src={guidePortrait}
            alt="Farouq Olusola Lawson"
            referrerPolicy="no-referrer"
            className="h-[220px] lg:h-[248px] w-auto max-w-full object-contain object-bottom select-none"
          />
        </div>
      </div>
    </div>
  );
}
