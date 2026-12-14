import type { ContentItem, ContentType } from './content';
import { supabase } from './supabase';

export type ActivityKind = 'open' | 'listen' | 'download';

export interface SavedItemEntry {
  item: ContentItem;
  savedAt: string;
}

export interface ActivityEventEntry {
  id: string;
  itemId: string;
  kind: ActivityKind;
  createdAt: string;
  item: ContentItem | null;
}

export interface WeeklyActivityDay {
  dateKey: string;
  dayLabel: string;
  fullDateLabel: string;
  count: number;
}

export interface DashboardStats {
  savedResources: number;
  titlesOpened: number;
  audioSessions: number;
  notesCount: number;
  activeDaysThisWeek: number;
  weeklyActivity: WeeklyActivityDay[];
}

export type ExploreFormatType = 'book' | 'teaching' | 'audio' | 'course';

export type LibraryTypeCounts = Record<ExploreFormatType, number>;

const CONTENT_COLUMNS =
  'id, type, title, slug, author, summary, description, category_id, cover_path, file_path, access_level, allow_download, status, featured, published_at';

const EXPLORE_TYPES: ExploreFormatType[] = ['book', 'teaching', 'audio', 'course'];

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTH_LABELS = [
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

function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildLastSevenDays(now: Date): WeeklyActivityDay[] {
  const days: WeeklyActivityDay[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    days.push({
      dateKey: toLocalDateKey(d),
      dayLabel: DAY_LABELS[d.getDay()],
      fullDateLabel: `${DAY_LABELS[d.getDay()]}, ${MONTH_LABELS[d.getMonth()]} ${d.getDate()}`,
      count: 0,
    });
  }
  return days;
}

function normalizeJoinedContent(raw: unknown): ContentItem | null {
  if (!raw) return null;
  const record = Array.isArray(raw) ? raw[0] : raw;
  if (!record || typeof record !== 'object') return null;
  const candidate = record as Partial<ContentItem>;
  if (!candidate.id || !candidate.title || !candidate.slug) return null;
  if (candidate.status !== 'published') return null;
  return candidate as ContentItem;
}

function emptyStats(): DashboardStats {
  return {
    savedResources: 0,
    titlesOpened: 0,
    audioSessions: 0,
    notesCount: 0,
    activeDaysThisWeek: 0,
    weeklyActivity: buildLastSevenDays(new Date()),
  };
}

export async function fetchSavedItems(
  userId: string
): Promise<{ data: SavedItemEntry[]; error: Error | null }> {
  if (!supabase || !userId) {
    return {
      data: [],
      error: !supabase ? new Error('Library service unavailable.') : null,
    };
  }

  try {
    const { data, error } = await supabase
      .from('saved_items')
      .select(`created_at, item_id, content_items (${CONTENT_COLUMNS})`)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      return { data: [], error: new Error(error.message) };
    }

    const entries: SavedItemEntry[] = [];
    for (const row of data ?? []) {
      const r = row as {
        created_at?: unknown;
        content_items?: unknown;
      };
      const item = normalizeJoinedContent(r.content_items);
      if (item) {
        entries.push({
          item,
          savedAt: typeof r.created_at === 'string' ? r.created_at : '',
        });
      }
    }

    return { data: entries, error: null };
  } catch (err) {
    return {
      data: [],
      error:
        err instanceof Error ? err : new Error('Unable to load saved items.'),
    };
  }
}

export async function isItemSaved(
  userId: string,
  itemId: string
): Promise<{ saved: boolean; error: Error | null }> {
  if (!supabase || !userId || !itemId) {
    return { saved: false, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('saved_items')
      .select('item_id')
      .eq('user_id', userId)
      .eq('item_id', itemId)
      .maybeSingle();

    if (error) {
      return { saved: false, error: new Error(error.message) };
    }

    return { saved: Boolean(data), error: null };
  } catch (err) {
    return {
      saved: false,
      error:
        err instanceof Error ? err : new Error('Unable to check saved status.'),
    };
  }
}

export async function toggleSaved(
  userId: string,
  itemId: string
): Promise<{ saved: boolean; error: Error | null }> {
  if (!supabase || !userId || !itemId) {
    return {
      saved: false,
      error: new Error('Unable to update saved items right now.'),
    };
  }

  try {
    const { data: existing, error: selectError } = await supabase
      .from('saved_items')
      .select('item_id')
      .eq('user_id', userId)
      .eq('item_id', itemId)
      .maybeSingle();

    if (selectError) {
      return { saved: false, error: new Error(selectError.message) };
    }

    if (existing) {
      const { error: deleteError } = await supabase
        .from('saved_items')
        .delete()
        .eq('user_id', userId)
        .eq('item_id', itemId);

      if (deleteError) {
        return { saved: true, error: new Error(deleteError.message) };
      }

      return { saved: false, error: null };
    }

    const { error: insertError } = await supabase.from('saved_items').insert({
      user_id: userId,
      item_id: itemId,
    });

    if (insertError) {
      return { saved: false, error: new Error(insertError.message) };
    }

    return { saved: true, error: null };
  } catch (err) {
    return {
      saved: false,
      error:
        err instanceof Error
          ? err
          : new Error('Unable to update your library right now.'),
    };
  }
}

export async function fetchRecentActivity(
  userId: string,
  limit = 10
): Promise<{ data: ActivityEventEntry[]; error: Error | null }> {
  if (!supabase || !userId) {
    return {
      data: [],
      error: !supabase ? new Error('Activity service unavailable.') : null,
    };
  }

  try {
    const { data, error } = await supabase
      .from('activity_events')
      .select(`id, item_id, kind, created_at, content_items (${CONTENT_COLUMNS})`)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(Math.max(1, limit));

    if (error) {
      return { data: [], error: new Error(error.message) };
    }

    const entries: ActivityEventEntry[] = [];
    for (const row of data ?? []) {
      const r = row as {
        id?: unknown;
        item_id?: unknown;
        kind?: unknown;
        created_at?: unknown;
        content_items?: unknown;
      };
      const kind = r.kind;
      if (kind !== 'open' && kind !== 'listen' && kind !== 'download') {
        continue;
      }
      const item = normalizeJoinedContent(r.content_items);
      entries.push({
        id: String(r.id ?? ''),
        itemId: String(r.item_id ?? ''),
        kind,
        createdAt: typeof r.created_at === 'string' ? r.created_at : '',
        item,
      });
    }

    return { data: entries, error: null };
  } catch (err) {
    return {
      data: [],
      error:
        err instanceof Error
          ? err
          : new Error('Unable to load recent activity.'),
    };
  }
}

export async function logActivity(
  userId: string,
  itemId: string,
  kind: ActivityKind
): Promise<{ error: Error | null }> {
  if (!supabase || !userId || !itemId) {
    return { error: null };
  }

  try {
    const { error } = await supabase.from('activity_events').insert({
      user_id: userId,
      item_id: itemId,
      kind,
    });

    if (error) {
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err : new Error('Unable to record activity.'),
    };
  }
}

export async function fetchDashboardStats(
  userId: string
): Promise<{ data: DashboardStats; error: Error | null }> {
  if (!supabase || !userId) {
    return {
      data: emptyStats(),
      error: !supabase ? new Error('Stats service unavailable.') : null,
    };
  }

  try {
    const [savedRes, activityRes, notesRes] = await Promise.all([
      supabase
        .from('saved_items')
        .select('item_id', { count: 'exact', head: true })
        .eq('user_id', userId),
      supabase
        .from('activity_events')
        .select('item_id, kind, created_at')
        .eq('user_id', userId),
      supabase
        .from('journal_notes')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId),
    ]);

    if (savedRes.error && activityRes.error) {
      return {
        data: emptyStats(),
        error: new Error(savedRes.error.message),
      };
    }

    const weeklyActivity = buildLastSevenDays(new Date());
    const dayMap = new Map<string, WeeklyActivityDay>();
    for (const day of weeklyActivity) {
      dayMap.set(day.dateKey, day);
    }

    const distinctOpenedIds = new Set<string>();
    let audioSessions = 0;

    if (!activityRes.error && Array.isArray(activityRes.data)) {
      for (const row of activityRes.data) {
        const r = row as {
          item_id?: unknown;
          kind?: unknown;
          created_at?: unknown;
        };

        if (typeof r.item_id === 'string' && r.item_id) {
          distinctOpenedIds.add(r.item_id);
        }

        if (r.kind === 'listen') {
          audioSessions += 1;
        }

        if (typeof r.created_at === 'string' && r.created_at) {
          const parsed = new Date(r.created_at);
          if (!Number.isNaN(parsed.getTime())) {
            const key = toLocalDateKey(parsed);
            const bucket = dayMap.get(key);
            if (bucket) {
              bucket.count += 1;
            }
          }
        }
      }
    }

    const activeDaysThisWeek = weeklyActivity.filter(
      (day) => day.count > 0
    ).length;

    const firstError = savedRes.error
      ? new Error(savedRes.error.message)
      : activityRes.error
        ? new Error(activityRes.error.message)
        : null;

    return {
      data: {
        savedResources: savedRes.error ? 0 : (savedRes.count ?? 0),
        titlesOpened: distinctOpenedIds.size,
        audioSessions,
        notesCount: notesRes.error ? 0 : (notesRes.count ?? 0),
        activeDaysThisWeek,
        weeklyActivity,
      },
      error: firstError,
    };
  } catch (err) {
    return {
      data: emptyStats(),
      error:
        err instanceof Error
          ? err
          : new Error('Unable to load learning journey stats.'),
    };
  }
}

export async function fetchLibraryTypeCounts(): Promise<{
  data: LibraryTypeCounts | null;
  error: Error | null;
}> {
  if (!supabase) {
    return { data: null, error: new Error('Catalog service unavailable.') };
  }

  try {
    const results = await Promise.all(
      EXPLORE_TYPES.map((type: ContentType) =>
        supabase!
          .from('content_items')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'published')
          .eq('type', type)
      )
    );

    const hasAnyError = results.some((res) => Boolean(res.error));
    if (hasAnyError) {
      const firstErr = results.find((res) => res.error)?.error;
      return {
        data: null,
        error: new Error(firstErr?.message ?? 'Unable to count catalog items.'),
      };
    }

    return {
      data: {
        book: results[0].count ?? 0,
        teaching: results[1].count ?? 0,
        audio: results[2].count ?? 0,
        course: results[3].count ?? 0,
      },
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error
          ? err
          : new Error('Unable to load catalog counts.'),
    };
  }
}

export function formatRelativeTime(isoDate: string): string {
  if (!isoDate) return 'recently';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'recently';

  const diffMs = Date.now() - parsed.getTime();
  if (diffMs < 0) return 'just now';

  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) {
    return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  }

  const days = Math.floor(hours / 24);
  if (days < 7) {
    return days === 1 ? 'yesterday' : `${days} days ago`;
  }

  const weeks = Math.floor(days / 7);
  if (weeks < 5) {
    return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;
  }

  const months = Math.floor(days / 30);
  if (months < 12) {
    return months === 1 ? '1 month ago' : `${months} months ago`;
  }

  const years = Math.floor(days / 365);
  return years === 1 ? '1 year ago' : `${years} years ago`;
}
