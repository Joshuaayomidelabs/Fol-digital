import { supabase } from './supabase';

const AVATAR_BUCKET = 'avatars';
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB before resizing
const AVATAR_DIMENSION = 512;
const JPEG_QUALITY = 0.85;
const SIGNED_URL_TTL_SECONDS = 3600; // 1 hour
const EXPIRY_REFRESH_BUFFER_MS = 60 * 1000;

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

interface CachedSignedUrl {
  signedUrl: string;
  expiresAt: number;
  fallbackVersion: string;
}

const signedUrlCache = new Map<string, CachedSignedUrl>();
const inflightUrlRequests = new Map<string, Promise<string | null>>();
const localVersionByPath = new Map<string, string>();

function isSupportedImageFile(file: File): boolean {
  if (file.type) {
    return ALLOWED_MIME_TYPES.has(file.type.toLowerCase());
  }
  return ALLOWED_EXTENSIONS.test(file.name);
}

function appendCacheBuster(signedUrl: string, version: string): string {
  try {
    const parsed = new URL(signedUrl);
    parsed.searchParams.set('v', version);
    return parsed.toString();
  } catch {
    const separator = signedUrl.includes('?') ? '&' : '?';
    return `${signedUrl}${separator}v=${encodeURIComponent(version)}`;
  }
}

function resolveVersionToken(
  path: string,
  updatedAt?: string | number | null,
  fallbackVersion?: string
): string {
  const localVersion = localVersionByPath.get(path);
  if (localVersion) {
    return localVersion;
  }

  if (typeof updatedAt === 'number' && Number.isFinite(updatedAt)) {
    return String(updatedAt);
  }

  if (typeof updatedAt === 'string' && updatedAt.trim()) {
    const parsedTime = Date.parse(updatedAt);
    if (!Number.isNaN(parsedTime)) {
      return String(parsedTime);
    }
    return updatedAt.trim();
  }

  return fallbackVersion ?? String(Date.now());
}

async function decodeImageSource(
  file: File
): Promise<{
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall through to HTMLImageElement loader if createImageBitmap fails
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error('Could not read this image. Please choose another file.'));
      el.src = objectUrl;
    });

    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

async function resizeAndCropToJpeg(file: File): Promise<Blob> {
  const { source, width, height, cleanup } = await decodeImageSource(file);
  try {
    if (!width || !height) {
      throw new Error('Could not read image dimensions. Please choose another file.');
    }

    const canvas = document.createElement('canvas');
    canvas.width = AVATAR_DIMENSION;
    canvas.height = AVATAR_DIMENSION;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Your browser could not process this image.');
    }

    // Fill white behind transparent PNG/WebP images before JPEG encoding
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, AVATAR_DIMENSION, AVATAR_DIMENSION);

    const cropSide = Math.min(width, height);
    const sx = (width - cropSide) / 2;
    const sy = (height - cropSide) / 2;

    ctx.drawImage(
      source,
      sx,
      sy,
      cropSide,
      cropSide,
      0,
      0,
      AVATAR_DIMENSION,
      AVATAR_DIMENSION
    );

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), 'image/jpeg', JPEG_QUALITY);
    });

    if (!blob) {
      throw new Error('Could not prepare your photo for upload. Please try again.');
    }

    return blob;
  } finally {
    cleanup();
  }
}

export function clearAvatarCache(path?: string): void {
  if (path) {
    signedUrlCache.delete(path);
    inflightUrlRequests.delete(path);
    localVersionByPath.delete(path);
    return;
  }
  signedUrlCache.clear();
  inflightUrlRequests.clear();
  localVersionByPath.clear();
}

export async function uploadAvatar(userId: string, file: File): Promise<string> {
  if (!supabase) {
    throw new Error('Photo upload is not available right now.');
  }
  if (!userId) {
    throw new Error('You must be signed in to upload a photo.');
  }

  if (!isSupportedImageFile(file)) {
    throw new Error('Please choose a JPG, PNG or WebP image.');
  }

  if (file.size <= 0) {
    throw new Error('This file appears to be empty. Please choose another image.');
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image is too large. Please choose a photo up to 10 MB.');
  }

  const processedBlob = await resizeAndCropToJpeg(file);
  const path = `${userId}/avatar.jpg`;

  const { error: uploadError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, processedBlob, {
      upsert: true,
      contentType: 'image/jpeg',
      cacheControl: String(SIGNED_URL_TTL_SECONDS),
    });

  if (uploadError) {
    throw new Error(
      'Unable to upload your photo right now. Please check your connection and try again.'
    );
  }

  const { error: profileError } = await supabase
    .from('profiles')
    .update({ avatar_path: path })
    .eq('id', userId);

  if (profileError) {
    throw new Error(
      'Your photo was uploaded, but we could not save it to your profile. Please try again.'
    );
  }

  signedUrlCache.delete(path);
  inflightUrlRequests.delete(path);
  localVersionByPath.set(path, String(Date.now()));

  return path;
}

export async function removeAvatar(
  userId: string,
  currentPath?: string | null
): Promise<void> {
  if (!supabase) {
    throw new Error('Photo removal is not available right now.');
  }
  if (!userId) {
    throw new Error('You must be signed in to remove your photo.');
  }

  const pathsToRemove = Array.from(
    new Set([`${userId}/avatar.jpg`, ...(currentPath ? [currentPath] : [])])
  );

  const { error: storageError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .remove(pathsToRemove);

  if (storageError) {
    throw new Error(
      'Unable to remove your photo right now. Please check your connection and try again.'
    );
  }

  const { error: profileError } = await supabase
    .from('profiles')
    .update({ avatar_path: null })
    .eq('id', userId);

  if (profileError) {
    throw new Error(
      'Unable to update your profile right now. Please try again.'
    );
  }

  for (const p of pathsToRemove) {
    clearAvatarCache(p);
  }
}

export async function getAvatarUrl(
  path: string,
  updatedAt?: string | number | null
): Promise<string | null> {
  if (!supabase || !path) {
    return null;
  }
  const client = supabase;

  const now = Date.now();
  const cached = signedUrlCache.get(path);
  if (cached && now < cached.expiresAt - EXPIRY_REFRESH_BUFFER_MS) {
    const version = resolveVersionToken(path, updatedAt, cached.fallbackVersion);
    return appendCacheBuster(cached.signedUrl, version);
  }

  const existingRequest = inflightUrlRequests.get(path);
  if (existingRequest) {
    const resolvedBase = await existingRequest;
    if (!resolvedBase) return null;
    const latestCached = signedUrlCache.get(path);
    const version = resolveVersionToken(
      path,
      updatedAt,
      latestCached?.fallbackVersion
    );
    return appendCacheBuster(latestCached?.signedUrl ?? resolvedBase, version);
  }

  const request = (async (): Promise<string | null> => {
    try {
      const { data, error } = await client.storage
        .from(AVATAR_BUCKET)
        .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

      if (error || !data?.signedUrl) {
        return null;
      }

      const fallbackVersion = String(Date.now());
      signedUrlCache.set(path, {
        signedUrl: data.signedUrl,
        expiresAt: Date.now() + SIGNED_URL_TTL_SECONDS * 1000,
        fallbackVersion,
      });

      const version = resolveVersionToken(path, updatedAt, fallbackVersion);
      return appendCacheBuster(data.signedUrl, version);
    } catch {
      return null;
    } finally {
      inflightUrlRequests.delete(path);
    }
  })();

  inflightUrlRequests.set(path, request);
  return request;
}

export function getUserInitials(
  fullName?: string | null,
  email?: string | null
): string {
  const cleanedName = (fullName ?? '').trim();
  if (cleanedName) {
    const parts = cleanedName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
  }

  const emailLocal = (email ?? '').split('@')[0]?.trim();
  if (emailLocal) {
    return emailLocal.slice(0, 2).toUpperCase();
  }

  return 'FL';
}
