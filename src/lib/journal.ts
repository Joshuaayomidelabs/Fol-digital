import type { ContentType } from './content';
import { isSupabaseConfigured, supabase } from './supabase';

export const MAX_NOTE_TITLE = 120;
export const MAX_NOTE_BODY = 10_000;

export interface JournalLinkedItem {
  id: string;
  title: string;
  slug: string;
  type: ContentType;
}

export interface JournalNote {
  id: string;
  item_id: string | null;
  title: string;
  body: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
  linked_item: JournalLinkedItem | null;
}

export interface JournalNoteInput {
  title: string;
  body: string;
  item_id: string | null;
  pinned?: boolean;
}

export interface JournalNotePatch {
  title?: string;
  body?: string;
  item_id?: string | null;
  pinned?: boolean;
}

const JOURNAL_SELECT =
  'id, item_id, title, body, pinned, created_at, updated_at, content_items (id, title, slug, type, status)';

function normalizeLinkedItem(raw: unknown): JournalLinkedItem | null {
  if (!raw) return null;
  const record = Array.isArray(raw) ? raw[0] : raw;
  if (!record || typeof record !== 'object') return null;
  const candidate = record as {
    id?: unknown;
    title?: unknown;
    slug?: unknown;
    type?: unknown;
    status?: unknown;
  };
  if (
    typeof candidate.id !== 'string' ||
    !candidate.id ||
    typeof candidate.title !== 'string' ||
    !candidate.title ||
    typeof candidate.slug !== 'string' ||
    !candidate.slug
  ) {
    return null;
  }
  if (candidate.status && candidate.status !== 'published') {
    return null;
  }
  return {
    id: candidate.id,
    title: candidate.title,
    slug: candidate.slug,
    type: (typeof candidate.type === 'string'
      ? candidate.type
      : 'book') as ContentType,
  };
}

function normalizeNoteRow(raw: unknown): JournalNote | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || !r.id) return null;

  return {
    id: r.id,
    item_id: typeof r.item_id === 'string' && r.item_id ? r.item_id : null,
    title: typeof r.title === 'string' ? r.title : '',
    body: typeof r.body === 'string' ? r.body : '',
    pinned: Boolean(r.pinned),
    created_at: typeof r.created_at === 'string' ? r.created_at : '',
    updated_at: typeof r.updated_at === 'string' ? r.updated_at : '',
    linked_item: normalizeLinkedItem(r.content_items),
  };
}

export function sortJournalNotes(notes: JournalNote[]): JournalNote[] {
  return notes.slice().sort((a, b) => {
    if (a.pinned !== b.pinned) {
      return a.pinned ? -1 : 1;
    }
    const timeA = a.updated_at ? new Date(a.updated_at).getTime() : 0;
    const timeB = b.updated_at ? new Date(b.updated_at).getTime() : 0;
    return timeB - timeA;
  });
}

export async function fetchJournalNotes(): Promise<{
  data: JournalNote[];
  error: Error | null;
}> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: [], error: new Error('Journal service unavailable.') };
  }

  try {
    const { data, error } = await supabase
      .from('journal_notes')
      .select(JOURNAL_SELECT)
      .order('pinned', { ascending: false })
      .order('updated_at', { ascending: false });

    if (error) {
      return { data: [], error: new Error(error.message) };
    }

    const parsed: JournalNote[] = [];
    for (const row of data ?? []) {
      const note = normalizeNoteRow(row);
      if (note) parsed.push(note);
    }

    return { data: sortJournalNotes(parsed), error: null };
  } catch (err) {
    return {
      data: [],
      error:
        err instanceof Error ? err : new Error('Unable to load your journal notes.'),
    };
  }
}

export async function fetchJournalNotesCount(userId?: string): Promise<{
  count: number;
  error: Error | null;
}> {
  if (!supabase || !isSupabaseConfigured) {
    return { count: 0, error: new Error('Journal service unavailable.') };
  }

  try {
    let query = supabase
      .from('journal_notes')
      .select('id', { count: 'exact', head: true });

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { count, error } = await query;

    if (error) {
      return { count: 0, error: new Error(error.message) };
    }

    return { count: count ?? 0, error: null };
  } catch (err) {
    return {
      count: 0,
      error:
        err instanceof Error ? err : new Error('Unable to count journal notes.'),
    };
  }
}

export async function createJournalNote(input: JournalNoteInput): Promise<{
  data: JournalNote | null;
  error: Error | null;
}> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: null, error: new Error('Journal service unavailable.') };
  }

  const cleanTitle = input.title.slice(0, MAX_NOTE_TITLE);
  const cleanBody = input.body.slice(0, MAX_NOTE_BODY);

  if (!cleanTitle.trim() && !cleanBody.trim()) {
    return { data: null, error: new Error('Cannot save an empty note.') };
  }

  try {
    // Do NOT send user_id on insert; Supabase RLS defaults user_id to auth.uid().
    const { data, error } = await supabase
      .from('journal_notes')
      .insert({
        title: cleanTitle,
        body: cleanBody,
        item_id: input.item_id || null,
        pinned: Boolean(input.pinned),
      })
      .select(JOURNAL_SELECT)
      .single();

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    const note = normalizeNoteRow(data);
    if (!note) {
      return { data: null, error: new Error('Unable to read saved note.') };
    }

    return { data: note, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Unable to save note.'),
    };
  }
}

export async function updateJournalNote(
  id: string,
  patch: JournalNotePatch
): Promise<{
  data: JournalNote | null;
  error: Error | null;
}> {
  if (!supabase || !isSupabaseConfigured || !id) {
    return { data: null, error: new Error('Journal service unavailable.') };
  }

  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (patch.title !== undefined) {
    payload.title = patch.title.slice(0, MAX_NOTE_TITLE);
  }
  if (patch.body !== undefined) {
    payload.body = patch.body.slice(0, MAX_NOTE_BODY);
  }
  if (patch.item_id !== undefined) {
    payload.item_id = patch.item_id || null;
  }
  if (patch.pinned !== undefined) {
    payload.pinned = Boolean(patch.pinned);
  }

  try {
    const { data, error } = await supabase
      .from('journal_notes')
      .update(payload)
      .eq('id', id)
      .select(JOURNAL_SELECT)
      .single();

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    const note = normalizeNoteRow(data);
    if (!note) {
      return { data: null, error: new Error('Unable to read updated note.') };
    }

    return { data: note, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Unable to update note.'),
    };
  }
}

export async function deleteJournalNote(id: string): Promise<{
  error: Error | null;
}> {
  if (!supabase || !isSupabaseConfigured || !id) {
    return { error: new Error('Journal service unavailable.') };
  }

  try {
    const { error } = await supabase
      .from('journal_notes')
      .delete()
      .eq('id', id);

    if (error) {
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (err) {
    return {
      error: err instanceof Error ? err : new Error('Unable to delete note.'),
    };
  }
}

export function formatJournalDate(isoDate: string): string {
  if (!isoDate) return '';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatNotesAsTxt(notes: JournalNote[]): string {
  const header = [
    'FOL DIGITAL LIBRARY — STUDY JOURNAL',
    `Exported: ${new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })}`,
    `Total notes: ${notes.length}`,
    '========================================',
    '',
  ].join('\n');

  const sections = notes.map((note) => {
    const dateLabel =
      formatJournalDate(note.updated_at || note.created_at) || 'Unknown date';
    const titleLabel = note.title.trim() || 'Untitled note';
    const lines = [
      `Date: ${dateLabel}${note.pinned ? ' [Pinned]' : ''}`,
      `Title: ${titleLabel}`,
    ];
    if (note.linked_item?.title) {
      lines.push(`Linked title: ${note.linked_item.title}`);
    }
    lines.push('', note.body, '', '----------------------------------------', '');
    return lines.join('\n');
  });

  return `${header}${sections.join('\n')}`;
}
