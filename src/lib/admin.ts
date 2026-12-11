import type { AccessLevel, Category, ContentType } from './content';
import { isSupabaseConfigured, supabase } from './supabase';

export type AdminContentStatus = 'draft' | 'published' | 'archived';
export type EditableContentStatus = 'draft' | 'published';

export interface AdminContentItem {
  id: string;
  type: ContentType;
  title: string;
  slug: string;
  author: string | null;
  summary: string | null;
  description: string | null;
  category_id: string | null;
  cover_path: string | null;
  file_path: string | null;
  access_level: AccessLevel;
  allow_download: boolean;
  status: AdminContentStatus;
  featured: boolean;
  published_at: string | null;
  updated_at: string | null;
  created_at: string | null;
}

export type MentorshipStatus = 'new' | 'in_progress' | 'closed';

export interface MentorshipRequestItem {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  message: string;
  status: MentorshipStatus;
  priority: boolean;
  created_at: string;
}

export interface QuizQuestionRow {
  id: string;
  item_id: string;
  position: number;
  question: string;
  options: [string, string, string, string];
  correct_index: number;
  explanation: string | null;
  created_at: string;
}

export interface QuizQuestionInput {
  position: number;
  question: string;
  options: [string, string, string, string];
  correct_index: number;
  explanation: string | null;
}

export type AdminErrorKind =
  | 'not_configured'
  | 'permission'
  | 'unique'
  | 'not_found'
  | 'too_large'
  | 'network'
  | 'generic';

export interface AdminResult<T> {
  data: T;
  errorKind: AdminErrorKind | null;
}

const ADMIN_CONTENT_COLUMNS =
  'id, type, title, slug, author, summary, description, category_id, cover_path, file_path, access_level, allow_download, status, featured, published_at, updated_at, created_at';

const CATEGORY_COLUMNS = 'id, name, slug';

const MENTORSHIP_COLUMNS =
  'id, full_name, email, phone, message, status, priority, created_at';

const QUIZ_QUESTION_COLUMNS =
  'id, item_id, position, question, options, correct_index, explanation, created_at';

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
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

export function classifySupabaseError(err: unknown): AdminErrorKind {
  if (!err || typeof err !== 'object') return 'generic';
  const record = err as {
    code?: unknown;
    name?: unknown;
    status?: unknown;
    statusCode?: unknown;
    message?: unknown;
    originalError?: unknown;
  };

  const code = typeof record.code === 'string' ? record.code : '';
  const name =
    typeof record.name === 'string' ? record.name.toLowerCase() : '';
  const status = Number(record.statusCode ?? record.status);
  const message =
    typeof record.message === 'string' ? record.message.toLowerCase() : '';
  const originalMessage =
    record.originalError &&
    typeof record.originalError === 'object' &&
    'message' in record.originalError &&
    typeof (record.originalError as { message?: unknown }).message === 'string'
      ? (record.originalError as { message: string }).message.toLowerCase()
      : '';
  const combinedMessage = `${message} ${originalMessage}`.trim();

  if (code === '23505') {
    return 'unique';
  }

  if (
    status === 413 ||
    combinedMessage.includes('exceeded the maximum allowed size') ||
    combinedMessage.includes('payload too large')
  ) {
    return 'too_large';
  }

  if (
    err instanceof TypeError ||
    record.originalError instanceof TypeError ||
    name.includes('fetch') ||
    combinedMessage.includes('failed to fetch') ||
    combinedMessage.includes('networkerror') ||
    combinedMessage.includes('network request failed') ||
    combinedMessage.includes('load failed') ||
    combinedMessage.includes('network error')
  ) {
    return 'network';
  }

  if (
    code === '42501' ||
    status === 401 ||
    status === 403 ||
    combinedMessage.includes('permission denied') ||
    combinedMessage.includes('row-level security') ||
    combinedMessage.includes('insufficient_privilege') ||
    combinedMessage.includes('policy') ||
    combinedMessage.includes('unauthorized') ||
    combinedMessage.includes('forbidden') ||
    combinedMessage.includes('not allowed')
  ) {
    return 'permission';
  }

  return 'generic';
}

export function getAdminErrorMessage(
  kind: AdminErrorKind | null,
  options?: { uniqueMessage?: string; notFoundMessage?: string }
): string {
  if (kind === 'not_configured') {
    return 'The database is not connected.';
  }
  if (kind === 'permission') {
    return "You don't have permission to do that.";
  }
  if (kind === 'unique') {
    return options?.uniqueMessage ?? 'That value already exists.';
  }
  if (kind === 'not_found') {
    return options?.notFoundMessage ?? 'This item could not be found.';
  }
  if (kind === 'too_large') {
    return 'That file is too large to upload. Please use a smaller file.';
  }
  if (kind === 'network') {
    return 'The upload was interrupted. Check your connection and try again.';
  }
  return 'Something went wrong. Please try again.';
}

export function formatAdminDate(value: string | null | undefined): string {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const MAX_COVER_BYTES = 5 * 1024 * 1024;
const ALLOWED_COVER_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const ALLOWED_COVER_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp']);

// Match the Supabase upload limit of the current plan.
export const MAX_DOCUMENT_BYTES = 50 * 1024 * 1024;
export const MAX_AUDIO_BYTES = 50 * 1024 * 1024;

const MAX_COVER_DIMENSION = 1000;
const COVER_WEBP_QUALITY = 0.85;

export function validateCoverFile(file: File): {
  valid: boolean;
  ext: string | null;
  error: string | null;
} {
  const nameParts = file.name.toLowerCase().split('.');
  const rawExt = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
  const mimeExt = ALLOWED_COVER_TYPES[file.type];

  if (!mimeExt || !ALLOWED_COVER_EXTS.has(rawExt)) {
    return {
      valid: false,
      ext: null,
      error: 'Please choose a JPG, PNG or WebP image.',
    };
  }

  if (file.size <= 0 || file.size > MAX_COVER_BYTES) {
    return {
      valid: false,
      ext: null,
      error: 'Cover image must be 5 MB or smaller.',
    };
  }

  return { valid: true, ext: mimeExt, error: null };
}

export async function prepareCoverForUpload(file: File): Promise<File> {
  let objectUrl: string | null = null;
  try {
    objectUrl = URL.createObjectURL(file);
    const url = objectUrl;

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image load failed.'));
      el.src = url;
    });

    const srcWidth = img.naturalWidth || img.width;
    const srcHeight = img.naturalHeight || img.height;
    if (!srcWidth || !srcHeight) {
      return file;
    }

    const maxSide = Math.max(srcWidth, srcHeight);
    const scale = maxSide > MAX_COVER_DIMENSION ? MAX_COVER_DIMENSION / maxSide : 1;
    const targetWidth = Math.max(1, Math.round(srcWidth * scale));
    const targetHeight = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return file;
    }

    ctx.clearRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const webpBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/webp', COVER_WEBP_QUALITY);
    });

    if (!webpBlob || webpBlob.size <= 0 || webpBlob.type !== 'image/webp') {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'cover';
    return new File([webpBlob], `${baseName}.webp`, {
      type: 'image/webp',
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

const AUDIO_CONTENT_EXTS = new Set(['mp3', 'm4a', 'wav']);

const ALLOWED_CONTENT_EXTS = new Set([
  'pdf',
  'epub',
  'mp3',
  'm4a',
  'wav',
  'zip',
]);

const DISALLOWED_CONTENT_MIME_PREFIXES = ['text/html', 'image/', 'video/'];

export function validateContentFile(file: File): {
  valid: boolean;
  ext: string | null;
  error: string | null;
} {
  const nameParts = file.name.toLowerCase().split('.');
  const rawExt = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

  if (!ALLOWED_CONTENT_EXTS.has(rawExt)) {
    return {
      valid: false,
      ext: null,
      error: 'Please choose a PDF, EPUB, MP3, M4A, WAV or ZIP file.',
    };
  }

  const mimeLower = file.type.toLowerCase();
  if (
    mimeLower &&
    DISALLOWED_CONTENT_MIME_PREFIXES.some((prefix) =>
      mimeLower.startsWith(prefix)
    )
  ) {
    return {
      valid: false,
      ext: null,
      error: 'Please choose a valid PDF, EPUB, MP3, M4A, WAV or ZIP file.',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      ext: null,
      error: 'The selected file is empty.',
    };
  }

  const maxBytes = AUDIO_CONTENT_EXTS.has(rawExt)
    ? MAX_AUDIO_BYTES
    : MAX_DOCUMENT_BYTES;
  if (file.size > maxBytes) {
    const fileMb = (file.size / (1024 * 1024)).toFixed(1);
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    return {
      valid: false,
      ext: null,
      error: `This file is ${fileMb} MB. The maximum is ${maxMb} MB. Try compressing it.`,
    };
  }

  return { valid: true, ext: rawExt, error: null };
}

export async function fetchAdminTitles(options: {
  search?: string;
  status?: '' | AdminContentStatus;
  type?: '' | ContentType;
  limit: number;
  offset: number;
}): Promise<AdminResult<AdminContentItem[]>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: [], errorKind: 'not_configured' };
  }

  try {
    let query = supabase.from('content_items').select(ADMIN_CONTENT_COLUMNS);

    if (options.status) {
      query = query.eq('status', options.status);
    }

    if (options.type) {
      query = query.eq('type', options.type);
    }

    if (options.search && options.search.trim()) {
      const clean = sanitizeSearchTerm(options.search);
      if (clean) {
        query = query.ilike('title', `%${clean}%`);
      }
    }

    query = query
      .order('updated_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false, nullsFirst: false })
      .range(options.offset, options.offset + options.limit - 1);

    const { data, error } = await query;

    if (error) {
      return { data: [], errorKind: classifySupabaseError(error) };
    }

    return {
      data: (data ?? []) as AdminContentItem[],
      errorKind: null,
    };
  } catch {
    return { data: [], errorKind: 'generic' };
  }
}

export async function fetchAdminTitleById(
  id: string
): Promise<AdminResult<AdminContentItem | null>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: null, errorKind: 'not_configured' };
  }

  const cleanId = id.trim();
  if (!cleanId) {
    return { data: null, errorKind: 'not_found' };
  }

  try {
    const { data, error } = await supabase
      .from('content_items')
      .select(ADMIN_CONTENT_COLUMNS)
      .eq('id', cleanId)
      .maybeSingle();

    if (error) {
      return { data: null, errorKind: classifySupabaseError(error) };
    }

    if (!data) {
      return { data: null, errorKind: 'not_found' };
    }

    return { data: data as AdminContentItem, errorKind: null };
  } catch {
    return { data: null, errorKind: 'generic' };
  }
}

export async function updateAdminTitleStatus(
  id: string,
  nextStatus: AdminContentStatus
): Promise<AdminResult<AdminContentItem | null>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: null, errorKind: 'not_configured' };
  }

  try {
    const { data, error } = await supabase
      .from('content_items')
      .update({ status: nextStatus })
      .eq('id', id)
      .select(ADMIN_CONTENT_COLUMNS)
      .maybeSingle();

    if (error) {
      return { data: null, errorKind: classifySupabaseError(error) };
    }

    if (!data) {
      return { data: null, errorKind: 'permission' };
    }

    return { data: data as AdminContentItem, errorKind: null };
  } catch {
    return { data: null, errorKind: 'generic' };
  }
}

export async function deleteAdminTitleRow(
  id: string
): Promise<AdminResult<boolean>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: false, errorKind: 'not_configured' };
  }

  try {
    const { data, error } = await supabase
      .from('content_items')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) {
      return { data: false, errorKind: classifySupabaseError(error) };
    }

    if (!data) {
      return { data: false, errorKind: 'permission' };
    }

    return { data: true, errorKind: null };
  } catch {
    return { data: false, errorKind: 'generic' };
  }
}

export async function removeStorageObject(
  bucket: 'covers' | 'content-files',
  path: string | null | undefined
): Promise<boolean> {
  if (!supabase || !path || !path.trim()) return true;
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path.trim()]);
    return !error;
  } catch {
    return false;
  }
}

export async function uploadStorageObject(
  bucket: 'covers' | 'content-files',
  path: string,
  file: File
): Promise<{ path: string | null; errorKind: AdminErrorKind | null }> {
  if (!supabase || !isSupabaseConfigured) {
    return { path: null, errorKind: 'not_configured' };
  }

  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: bucket === 'covers' ? '31536000' : '0',
        contentType: file.type || undefined,
        upsert: false,
      });

    if (error || !data?.path) {
      return { path: null, errorKind: classifySupabaseError(error) };
    }

    return { path: data.path, errorKind: null };
  } catch (err) {
    return { path: null, errorKind: classifySupabaseError(err) };
  }
}

export interface SaveTitlePayload {
  id: string;
  type: ContentType;
  title: string;
  slug: string;
  author: string | null;
  summary: string | null;
  description: string | null;
  category_id: string | null;
  cover_path: string | null;
  file_path: string | null;
  access_level: AccessLevel;
  allow_download: boolean;
  featured: boolean;
  status: AdminContentStatus;
  published_at: string | null;
}

export async function insertAdminTitle(
  payload: SaveTitlePayload & { created_by: string }
): Promise<AdminResult<AdminContentItem | null>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: null, errorKind: 'not_configured' };
  }

  try {
    const { data, error } = await supabase
      .from('content_items')
      .insert(payload)
      .select(ADMIN_CONTENT_COLUMNS)
      .maybeSingle();

    if (error) {
      return { data: null, errorKind: classifySupabaseError(error) };
    }

    if (!data) {
      return { data: null, errorKind: 'permission' };
    }

    return { data: data as AdminContentItem, errorKind: null };
  } catch (err) {
    return { data: null, errorKind: classifySupabaseError(err) };
  }
}

export async function updateAdminTitle(
  id: string,
  payload: Omit<SaveTitlePayload, 'id'>
): Promise<AdminResult<AdminContentItem | null>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: null, errorKind: 'not_configured' };
  }

  try {
    const { data, error } = await supabase
      .from('content_items')
      .update(payload)
      .eq('id', id)
      .select(ADMIN_CONTENT_COLUMNS)
      .maybeSingle();

    if (error) {
      return { data: null, errorKind: classifySupabaseError(error) };
    }

    if (!data) {
      return { data: null, errorKind: 'permission' };
    }

    return { data: data as AdminContentItem, errorKind: null };
  } catch (err) {
    return { data: null, errorKind: classifySupabaseError(err) };
  }
}

export async function fetchAdminCategories(): Promise<AdminResult<Category[]>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: [], errorKind: 'not_configured' };
  }

  try {
    const { data, error } = await supabase
      .from('categories')
      .select(CATEGORY_COLUMNS)
      .order('name', { ascending: true });

    if (error) {
      return { data: [], errorKind: classifySupabaseError(error) };
    }

    return { data: (data ?? []) as Category[], errorKind: null };
  } catch {
    return { data: [], errorKind: 'generic' };
  }
}

export async function createAdminCategory(
  name: string,
  slug: string
): Promise<AdminResult<Category | null>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: null, errorKind: 'not_configured' };
  }

  try {
    const { data, error } = await supabase
      .from('categories')
      .insert({ name, slug })
      .select(CATEGORY_COLUMNS)
      .maybeSingle();

    if (error) {
      return { data: null, errorKind: classifySupabaseError(error) };
    }

    if (!data) {
      return { data: null, errorKind: 'permission' };
    }

    return { data: data as Category, errorKind: null };
  } catch {
    return { data: null, errorKind: 'generic' };
  }
}

export async function updateAdminCategory(
  id: string,
  name: string,
  slug: string
): Promise<AdminResult<Category | null>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: null, errorKind: 'not_configured' };
  }

  try {
    const { data, error } = await supabase
      .from('categories')
      .update({ name, slug })
      .eq('id', id)
      .select(CATEGORY_COLUMNS)
      .maybeSingle();

    if (error) {
      return { data: null, errorKind: classifySupabaseError(error) };
    }

    if (!data) {
      return { data: null, errorKind: 'permission' };
    }

    return { data: data as Category, errorKind: null };
  } catch {
    return { data: null, errorKind: 'generic' };
  }
}

export async function deleteAdminCategory(
  id: string
): Promise<AdminResult<boolean>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: false, errorKind: 'not_configured' };
  }

  try {
    const { data, error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) {
      return { data: false, errorKind: classifySupabaseError(error) };
    }

    if (!data) {
      return { data: false, errorKind: 'permission' };
    }

    return { data: true, errorKind: null };
  } catch {
    return { data: false, errorKind: 'generic' };
  }
}

function normalizeMentorshipRequest(
  raw: Record<string, unknown>
): MentorshipRequestItem {
  return {
    id: String(raw.id ?? ''),
    full_name: String(raw.full_name ?? ''),
    email: String(raw.email ?? ''),
    phone: typeof raw.phone === 'string' ? raw.phone : null,
    message: String(raw.message ?? ''),
    status: (raw.status as MentorshipStatus) ?? 'new',
    priority: Boolean(raw.priority),
    created_at: String(raw.created_at ?? ''),
  };
}

function normalizeQuizQuestionRow(
  raw: Record<string, unknown>
): QuizQuestionRow {
  const rawOptions = Array.isArray(raw.options) ? raw.options : [];
  const options: [string, string, string, string] = [
    typeof rawOptions[0] === 'string' ? rawOptions[0] : '',
    typeof rawOptions[1] === 'string' ? rawOptions[1] : '',
    typeof rawOptions[2] === 'string' ? rawOptions[2] : '',
    typeof rawOptions[3] === 'string' ? rawOptions[3] : '',
  ];

  return {
    id: String(raw.id ?? ''),
    item_id: String(raw.item_id ?? ''),
    position: Number(raw.position ?? 1),
    question: String(raw.question ?? ''),
    options,
    correct_index: Number(raw.correct_index ?? 0),
    explanation: typeof raw.explanation === 'string' ? raw.explanation : null,
    created_at: String(raw.created_at ?? ''),
  };
}

export async function fetchQuizCountsByItem(): Promise<
  AdminResult<Record<string, number>>
> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: {}, errorKind: 'not_configured' };
  }

  try {
    const { data, error } = await supabase
      .from('quiz_questions')
      .select('item_id');

    if (error) {
      return { data: {}, errorKind: classifySupabaseError(error) };
    }

    const counts: Record<string, number> = {};
    for (const row of (data ?? []) as Array<{ item_id?: unknown }>) {
      if (typeof row.item_id === 'string' && row.item_id) {
        counts[row.item_id] = (counts[row.item_id] ?? 0) + 1;
      }
    }

    return { data: counts, errorKind: null };
  } catch {
    return { data: {}, errorKind: 'generic' };
  }
}

export async function fetchQuizQuestions(
  itemId: string
): Promise<AdminResult<QuizQuestionRow[]>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: [], errorKind: 'not_configured' };
  }

  const cleanId = itemId.trim();
  if (!cleanId) {
    return { data: [], errorKind: 'not_found' };
  }

  try {
    const { data, error } = await supabase
      .from('quiz_questions')
      .select(QUIZ_QUESTION_COLUMNS)
      .eq('item_id', cleanId)
      .order('position', { ascending: true });

    if (error) {
      return { data: [], errorKind: classifySupabaseError(error) };
    }

    const rows = ((data ?? []) as Array<Record<string, unknown>>).map(
      normalizeQuizQuestionRow
    );
    return { data: rows, errorKind: null };
  } catch {
    return { data: [], errorKind: 'generic' };
  }
}

export async function saveQuizQuestions(
  itemId: string,
  questions: QuizQuestionInput[]
): Promise<{
  data: QuizQuestionRow[];
  errorKind: AdminErrorKind | null;
  stage: 'delete' | 'insert' | null;
}> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: [], errorKind: 'not_configured', stage: 'delete' };
  }

  try {
    const { error: deleteError } = await supabase
      .from('quiz_questions')
      .delete()
      .eq('item_id', itemId);

    if (deleteError) {
      return {
        data: [],
        errorKind: classifySupabaseError(deleteError),
        stage: 'delete',
      };
    }

    const payload = questions.map((q, idx) => ({
      item_id: itemId,
      position: idx + 1,
      question: q.question,
      options: q.options,
      correct_index: q.correct_index,
      explanation: q.explanation,
    }));

    const { data: inserted, error: insertError } = await supabase
      .from('quiz_questions')
      .insert(payload)
      .select(QUIZ_QUESTION_COLUMNS)
      .order('position', { ascending: true });

    if (insertError) {
      return {
        data: [],
        errorKind: classifySupabaseError(insertError),
        stage: 'insert',
      };
    }

    const rows = ((inserted ?? []) as Array<Record<string, unknown>>).map(
      normalizeQuizQuestionRow
    );
    return { data: rows, errorKind: null, stage: null };
  } catch (err) {
    return {
      data: [],
      errorKind: classifySupabaseError(err),
      stage: 'insert',
    };
  }
}

export async function deleteQuizQuestions(
  itemId: string
): Promise<AdminResult<boolean>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: false, errorKind: 'not_configured' };
  }

  try {
    const { error } = await supabase
      .from('quiz_questions')
      .delete()
      .eq('item_id', itemId);

    if (error) {
      return { data: false, errorKind: classifySupabaseError(error) };
    }

    return { data: true, errorKind: null };
  } catch (err) {
    return { data: false, errorKind: classifySupabaseError(err) };
  }
}

export async function fetchMentorshipRequests(options: {
  limit: number;
  offset: number;
}): Promise<AdminResult<MentorshipRequestItem[]>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: [], errorKind: 'not_configured' };
  }

  try {
    const { data, error } = await supabase
      .from('mentorship_requests')
      .select(MENTORSHIP_COLUMNS)
      .order('priority', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .range(options.offset, options.offset + options.limit - 1);

    if (error) {
      return { data: [], errorKind: classifySupabaseError(error) };
    }

    const items = ((data ?? []) as Array<Record<string, unknown>>).map(
      normalizeMentorshipRequest
    );
    return {
      data: items,
      errorKind: null,
    };
  } catch {
    return { data: [], errorKind: 'generic' };
  }
}

export async function updateMentorshipRequestStatus(
  id: string,
  status: MentorshipStatus
): Promise<AdminResult<MentorshipRequestItem | null>> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: null, errorKind: 'not_configured' };
  }

  try {
    const { data, error } = await supabase
      .from('mentorship_requests')
      .update({ status })
      .eq('id', id)
      .select(MENTORSHIP_COLUMNS)
      .maybeSingle();

    if (error) {
      return { data: null, errorKind: classifySupabaseError(error) };
    }

    if (!data) {
      return { data: null, errorKind: 'permission' };
    }

    return {
      data: normalizeMentorshipRequest(data as Record<string, unknown>),
      errorKind: null,
    };
  } catch {
    return { data: null, errorKind: 'generic' };
  }
}
