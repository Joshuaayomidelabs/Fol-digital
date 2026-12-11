import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  fetchMyProgress,
  type BadgeKey,
  type UserProgress,
} from '../lib/growth';
import { useAuth } from './AuthContext';

interface GrowthContextValue {
  progress: UserProgress | null;
  loading: boolean;
  error: boolean;
  refreshProgress: () => Promise<void>;
  isItemCompleted: (itemId: string) => boolean;
  hasBadge: (key: BadgeKey) => boolean;
}

const GrowthContext = createContext<GrowthContextValue | undefined>(undefined);

export function GrowthProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;

  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);

  const loadProgress = useCallback(async () => {
    if (!userId) {
      setProgress(null);
      setLoading(false);
      setError(false);
      return;
    }

    setLoading(true);
    setError(false);
    const { data, error: fetchError } = await fetchMyProgress();
    if (fetchError || !data) {
      setError(true);
      setLoading(false);
      return;
    }

    setProgress(data);
    setError(false);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    if (authLoading) return;

    if (!userId) {
      setProgress(null);
      setLoading(false);
      setError(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(false);

    void fetchMyProgress().then(({ data, error: fetchError }) => {
      if (cancelled) return;
      if (fetchError || !data) {
        setError(true);
        setLoading(false);
        return;
      }
      setProgress(data);
      setError(false);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [authLoading, userId]);

  const completedSet = useMemo(
    () => new Set(progress?.completed_item_ids ?? []),
    [progress?.completed_item_ids]
  );

  const badgeSet = useMemo(
    () => new Set((progress?.badges ?? []).map((b) => b.key)),
    [progress?.badges]
  );

  const isItemCompleted = useCallback(
    (itemId: string) => completedSet.has(itemId),
    [completedSet]
  );

  const hasBadge = useCallback(
    (key: BadgeKey) => badgeSet.has(key),
    [badgeSet]
  );

  const value = useMemo<GrowthContextValue>(
    () => ({
      progress,
      loading,
      error,
      refreshProgress: loadProgress,
      isItemCompleted,
      hasBadge,
    }),
    [progress, loading, error, loadProgress, isItemCompleted, hasBadge]
  );

  return (
    <GrowthContext.Provider value={value}>{children}</GrowthContext.Provider>
  );
}

export function useGrowth(): GrowthContextValue {
  const ctx = useContext(GrowthContext);
  if (!ctx) {
    throw new Error('useGrowth must be used within a GrowthProvider');
  }
  return ctx;
}
