import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, HelpCircle, NotebookPen } from 'lucide-react';
import { SUPPORT_EMAIL } from '../config/site';
import { useAuth } from '../context/AuthContext';
import {
  fetchCategories,
  fetchPublished,
  type Category,
  type ContentItem,
} from '../lib/content';
import {
  fetchDashboardStats,
  fetchLibraryTypeCounts,
  fetchRecentActivity,
  fetchSavedItems,
  type ActivityEventEntry,
  type DashboardStats,
  type LibraryTypeCounts,
  type SavedItemEntry,
} from '../lib/dashboard';
import { DashboardSkeleton } from './DashboardSkeleton';
import {
  ContinueCard,
  StudyJournalCard,
  YourLibraryCard,
} from './dashboard/DashboardHubCards';
import { DashboardWelcome } from './dashboard/DashboardWelcome';
import { ExploreLibraryGrid } from './dashboard/ExploreLibraryGrid';
import { LearningJourneyCard } from './dashboard/LearningJourneyCard';
import { RecommendedCarousel } from './dashboard/RecommendedCarousel';

export { DashboardSkeleton };

function buildInitialEmptyStats(): DashboardStats {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ] as const;
  const now = new Date();
  const weeklyActivity = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    weeklyActivity.push({
      dateKey: `${yyyy}-${mm}-${dd}`,
      dayLabel: days[d.getDay()],
      fullDateLabel: `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`,
      count: 0,
    });
  }
  return {
    savedResources: 0,
    titlesOpened: 0,
    audioSessions: 0,
    notesCount: 0,
    activeDaysThisWeek: 0,
    weeklyActivity,
  };
}

export function DashboardPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const userId = user?.id ?? '';

  // Saved items state
  const [savedItems, setSavedItems] = useState<SavedItemEntry[]>([]);
  const [savedLoading, setSavedLoading] = useState(true);
  const [savedError, setSavedError] = useState(false);

  // Recent activity state (for Continue where you left off)
  const [recentActivity, setRecentActivity] = useState<ActivityEventEntry[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityError, setActivityError] = useState(false);

  // Dashboard stats state
  const [stats, setStats] = useState<DashboardStats>(buildInitialEmptyStats);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);

  // Library counts state
  const [typeCounts, setTypeCounts] = useState<LibraryTypeCounts | null>(null);
  const [countsLoading, setCountsLoading] = useState(true);

  // Recommended carousel state (featured or latest published + categories)
  const [featuredItems, setFeaturedItems] = useState<ContentItem[]>([]);
  const [latestItems, setLatestItems] = useState<ContentItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [recommendedLoading, setRecommendedLoading] = useState(true);
  const [recommendedError, setRecommendedError] = useState(false);

  useEffect(() => {
    document.title = 'Dashboard | FOL Digital Library';
    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    if (robotsMeta?.getAttribute('content') === 'noindex') {
      robotsMeta.remove();
    }
  }, []);

  const loadSaved = useCallback(async () => {
    if (!userId) return;
    setSavedLoading(true);
    setSavedError(false);
    const { data, error } = await fetchSavedItems(userId);
    setSavedItems(data);
    setSavedError(Boolean(error));
    setSavedLoading(false);
  }, [userId]);

  const loadActivity = useCallback(async () => {
    if (!userId) return;
    setActivityLoading(true);
    setActivityError(false);
    const { data, error } = await fetchRecentActivity(userId, 20);
    setRecentActivity(data);
    setActivityError(Boolean(error));
    setActivityLoading(false);
  }, [userId]);

  const loadStats = useCallback(async () => {
    if (!userId) return;
    setStatsLoading(true);
    setStatsError(false);
    const { data, error } = await fetchDashboardStats(userId);
    setStats(data);
    setStatsError(Boolean(error));
    setStatsLoading(false);
  }, [userId]);

  const loadRecommended = useCallback(async () => {
    setRecommendedLoading(true);
    setRecommendedError(false);
    const [featuredRes, latestRes, categoriesRes] = await Promise.all([
      fetchPublished({ featured: true, limit: 12 }),
      fetchPublished({ limit: 12 }),
      fetchCategories(),
    ]);

    if (featuredRes.error && latestRes.error) {
      setFeaturedItems([]);
      setLatestItems([]);
      setRecommendedError(true);
    } else {
      setFeaturedItems(featuredRes.error ? [] : featuredRes.data);
      setLatestItems(latestRes.error ? [] : latestRes.data);
      setRecommendedError(false);
    }
    setCategories(categoriesRes.data);
    setRecommendedLoading(false);
  }, []);

  useEffect(() => {
    if (authLoading || !userId) return;

    let cancelled = false;

    async function hydrateAll() {
      const [
        savedRes,
        activityRes,
        statsRes,
        countsRes,
        featuredRes,
        latestRes,
        categoriesRes,
      ] = await Promise.all([
        fetchSavedItems(userId),
        fetchRecentActivity(userId, 20),
        fetchDashboardStats(userId),
        fetchLibraryTypeCounts(),
        fetchPublished({ featured: true, limit: 12 }),
        fetchPublished({ limit: 12 }),
        fetchCategories(),
      ]);

      if (cancelled) return;

      setSavedItems(savedRes.data);
      setSavedError(Boolean(savedRes.error));
      setSavedLoading(false);

      setRecentActivity(activityRes.data);
      setActivityError(Boolean(activityRes.error));
      setActivityLoading(false);

      setStats(statsRes.data);
      setStatsError(Boolean(statsRes.error));
      setStatsLoading(false);

      setTypeCounts(countsRes.data);
      setCountsLoading(false);

      if (featuredRes.error && latestRes.error) {
        setFeaturedItems([]);
        setLatestItems([]);
        setRecommendedError(true);
      } else {
        setFeaturedItems(featuredRes.error ? [] : featuredRes.data);
        setLatestItems(latestRes.error ? [] : latestRes.data);
        setRecommendedError(false);
      }
      setCategories(categoriesRes.data);
      setRecommendedLoading(false);
    }

    void hydrateAll();

    return () => {
      cancelled = true;
    };
  }, [authLoading, userId]);

  const latestContinueEntry = useMemo(() => {
    return (
      recentActivity.find(
        (entry) =>
          (entry.kind === 'open' || entry.kind === 'listen') &&
          entry.item !== null
      ) ?? null
    );
  }, [recentActivity]);

  const recommendedItems = useMemo(() => {
    const savedIdSet = new Set(savedItems.map((entry) => entry.item.id));
    const featuredUnsaved = featuredItems.filter(
      (item) => !savedIdSet.has(item.id)
    );
    if (featuredUnsaved.length > 0) {
      return featuredUnsaved.slice(0, 8);
    }
    const latestUnsaved = latestItems.filter((item) => !savedIdSet.has(item.id));
    if (latestUnsaved.length > 0) {
      return latestUnsaved.slice(0, 8);
    }
    if (featuredItems.length > 0) {
      return featuredItems.slice(0, 8);
    }
    return latestItems.slice(0, 8);
  }, [featuredItems, latestItems, savedItems]);

  if (authLoading) {
    return null;
  }

  const rawName = (
    profile?.full_name ||
    (typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : '')
  ).trim();
  const firstName = rawName ? rawName.split(/\s+/)[0] : '';

  return (
    <section
      aria-labelledby="dashboard-heading"
      className="space-y-4 md:space-y-6 text-[var(--ink)]"
    >
      {/* A. Welcome band */}
      <DashboardWelcome firstName={firstName} />

      {/* Main Learning Hub grid (responsive desktop & mobile order) */}
      <div className="grid grid-cols-1 gap-4 md:gap-6 xl:grid-cols-12 xl:items-start">
        {/* B. Two Cards Row: Continue where you left off + Your Library */}
        <div className="order-1 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:order-none xl:col-span-8 xl:row-start-1">
          <ContinueCard
            entry={latestContinueEntry}
            loading={activityLoading}
            error={activityError}
            onRetry={loadActivity}
          />
          <YourLibraryCard
            items={savedItems}
            loading={savedLoading}
            error={savedError}
            onRetry={loadSaved}
          />
        </div>

        {/* D. Explore the Library */}
        <div className="order-2 xl:order-none xl:col-span-8 xl:row-start-2">
          <ExploreLibraryGrid
            counts={typeCounts}
            loadingCounts={countsLoading}
          />
        </div>

        {/* E. Recommended for You */}
        <div className="order-3 xl:order-none xl:col-span-7 xl:row-start-3">
          <RecommendedCarousel
            items={recommendedItems}
            categories={categories}
            loading={recommendedLoading}
            error={recommendedError}
            onRetry={loadRecommended}
          />
        </div>

        {/* C. Your Learning Journey (right rail on xl, after Recommended on mobile) */}
        <div className="order-4 xl:order-none xl:col-span-4 xl:col-start-9 xl:row-start-1 xl:row-span-2">
          <LearningJourneyCard
            stats={stats}
            loading={statsLoading}
            error={statsError}
            onRetry={loadStats}
          />
        </div>

        {/* F. Study Journal */}
        <div className="order-5 xl:order-none xl:col-span-5 xl:col-start-8 xl:row-start-3">
          <StudyJournalCard notesCount={stats.notesCount} />
        </div>
      </div>

      {/* Mobile-only compact utility rows for Study Journal & Help & Support */}
      <div className="overflow-hidden rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] divide-y divide-[var(--border-ink)] shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)] md:hidden">
        <Link
          to="/dashboard/journal"
          className="flex min-h-[48px] items-center justify-between gap-3 px-4 py-3 font-sans text-[14px] font-semibold text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:bg-[var(--mint-surface)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--ink)]"
        >
          <span className="flex items-center gap-3 min-w-0">
            <NotebookPen
              className="h-[18px] w-[18px] shrink-0 stroke-[1.75] text-[var(--mint-deep)]"
              aria-hidden="true"
            />
            <span>Study Journal</span>
          </span>
          <ArrowRight
            className="h-4 w-4 shrink-0 stroke-[2] text-[var(--mint-deep)]"
            aria-hidden="true"
          />
        </Link>

        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="flex min-h-[48px] items-center justify-between gap-3 px-4 py-3 font-sans text-[14px] font-semibold text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:bg-[var(--mint-surface)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--ink)]"
        >
          <span className="flex items-center gap-3 min-w-0">
            <HelpCircle
              className="h-[18px] w-[18px] shrink-0 stroke-[1.75] text-[var(--mint-deep)]"
              aria-hidden="true"
            />
            <span>Help &amp; Support</span>
          </span>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 stroke-[2] text-[var(--mint-deep)]"
            aria-hidden="true"
          />
        </a>
      </div>
    </section>
  );
}
