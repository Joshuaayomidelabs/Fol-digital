import { supabase } from './supabase';

export type ContentType = 'book' | 'audio' | 'journal' | 'teaching' | 'course';

export const TYPE_LABELS: Record<ContentType, string> = {
  book: 'Ebook',
  audio: 'Audio',
  journal: 'Journal',
  teaching: 'Teaching',
  course: 'Course',
};

export function getTypeLabel(type: string): string {
  return TYPE_LABELS[type as ContentType] ?? type;
}

export type AccessLevel = 'free' | 'paid' | 'members';

export interface ContentItem {
  id: string;
  type: ContentType;
  title: string;
  slug: string;
  author: string | null;
  summary: string | null;
  description?: string | null;
  category_id: string | null;
  cover_path: string | null;
  file_path: string | null;
  access_level: AccessLevel;
  allow_download: boolean;
  status: string;
  featured: boolean;
  published_at: string | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface FetchPublishedOptions {
  type?: ContentType | string;
  categoryId?: string;
  search?: string;
  featured?: boolean;
  limit?: number;
  offset?: number;
}

const CONTENT_LIST_COLUMNS =
  'id, type, title, slug, author, summary, category_id, cover_path, file_path, access_level, allow_download, status, featured, published_at';

const CONTENT_COLUMNS =
  'id, type, title, slug, author, summary, description, category_id, cover_path, file_path, access_level, allow_download, status, featured, published_at';

const CATEGORY_COLUMNS = 'id, name, slug';

const CACHE_TTL_MS = 60_000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const publishedCache = new Map<string, CacheEntry<ContentItem[]>>();
const categoriesCache = new Map<string, CacheEntry<Category[]>>();

function getPublishedCacheKey(options: FetchPublishedOptions): string {
  return JSON.stringify({
    type: options.type ?? '',
    categoryId: options.categoryId ?? '',
    search: typeof options.search === 'string' ? options.search.trim() : '',
    featured: typeof options.featured === 'boolean' ? options.featured : null,
    limit: typeof options.limit === 'number' ? options.limit : null,
    offset: typeof options.offset === 'number' ? options.offset : null,
  });
}

function sanitizeSearchTerm(raw: string): string {
  return raw
    .trim()
    .replace(/[%_\\]/g, '')
    .replace(/[(),."']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
}

export async function fetchPublished(
  options: FetchPublishedOptions = {}
): Promise<{ data: ContentItem[]; error: Error | null }> {
  if (!supabase) {
    return { data: [], error: new Error('Catalog service unavailable.') };
  }

  const cacheKey = getPublishedCacheKey(options);
  const now = Date.now();
  const cached = publishedCache.get(cacheKey);
  if (cached) {
    if (cached.expiresAt > now) {
      return { data: cached.value, error: null };
    }
    publishedCache.delete(cacheKey);
  }

  try {
    const { type, categoryId, search, featured, limit, offset } = options;

    let query = supabase
      .from('content_items')
      .select(CONTENT_LIST_COLUMNS)
      .eq('status', 'published');

    if (type) {
      query = query.eq('type', type);
    }

    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    if (typeof featured === 'boolean') {
      query = query.eq('featured', featured);
    }

    if (typeof search === 'string' && search.trim()) {
      const sanitized = sanitizeSearchTerm(search);
      if (sanitized) {
        query = query.or(
          `title.ilike.%${sanitized}%,author.ilike.%${sanitized}%`
        );
      }
    }

    query = query.order('published_at', {
      ascending: false,
      nullsFirst: false,
    });

    if (typeof limit === 'number' && limit > 0) {
      const start = typeof offset === 'number' && offset >= 0 ? offset : 0;
      query = query.range(start, start + limit - 1);
    } else if (typeof offset === 'number' && offset > 0) {
      query = query.range(offset, offset + 19);
    }

    const { data, error } = await query;

    if (error) {
      return { data: [], error: new Error(error.message) };
    }

    const items = (data ?? []) as ContentItem[];
    publishedCache.set(cacheKey, {
      value: items,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return {
      data: items,
      error: null,
    };
  } catch (err) {
    return {
      data: [],
      error: err instanceof Error ? err : new Error('Failed to load content.'),
    };
  }
}

export async function fetchBySlug(
  slug: string
): Promise<{ data: ContentItem | null; error: Error | null }> {
  if (!supabase) {
    return { data: null, error: new Error('Catalog service unavailable.') };
  }

  const cleanSlug = slug.trim();
  if (!cleanSlug) {
    return { data: null, error: new Error('Invalid slug.') };
  }

  try {
    const { data, error } = await supabase
      .from('content_items')
      .select(CONTENT_COLUMNS)
      .eq('slug', cleanSlug)
      .eq('status', 'published')
      .maybeSingle();

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return {
      data: (data as ContentItem | null) ?? null,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Failed to load title.'),
    };
  }
}

export async function fetchCategories(): Promise<{
  data: Category[];
  error: Error | null;
}> {
  if (!supabase) {
    return { data: [], error: new Error('Catalog service unavailable.') };
  }

  const cacheKey = 'all';
  const now = Date.now();
  const cached = categoriesCache.get(cacheKey);
  if (cached) {
    if (cached.expiresAt > now) {
      return { data: cached.value, error: null };
    }
    categoriesCache.delete(cacheKey);
  }

  try {
    const { data, error } = await supabase
      .from('categories')
      .select(CATEGORY_COLUMNS)
      .order('name', { ascending: true });

    if (error) {
      return { data: [], error: new Error(error.message) };
    }

    const categories = (data ?? []) as Category[];
    categoriesCache.set(cacheKey, {
      value: categories,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return {
      data: categories,
      error: null,
    };
  } catch (err) {
    return {
      data: [],
      error:
        err instanceof Error ? err : new Error('Failed to load categories.'),
    };
  }
}

export function coverUrl(path: string | null | undefined): string | null {
  if (!path || !path.trim() || !supabase) {
    return null;
  }

  try {
    const { data } = supabase.storage.from('covers').getPublicUrl(path.trim());
    return data?.publicUrl || null;
  } catch {
    return null;
  }
}
