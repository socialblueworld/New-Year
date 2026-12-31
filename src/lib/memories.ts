import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { WishMemoryRecord } from '../types/wishora';
import { db } from './firebase';

export const MAX_MEMORY_CAPTION_LENGTH = 60;
export const MAX_MEMORY_RAW_BYTES = 10 * 1024 * 1024;
export const MAX_MEMORY_DATA_URL_LENGTH = 185_000;

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const LOCAL_MEMORY_PREFIX = 'wishora_memory_v1_';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('That image appears to be invalid or corrupted.'));
    img.src = src;
  });
}

/**
 * Compresses a user-uploaded photo into a crisp JPEG data URL well under
 * Firestore document size limits so it loads smoothly across devices.
 */
export async function compressMemoryPhoto(file: File): Promise<{
  photoDataUrl: string;
  approxKb: number;
}> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Please choose a JPG, PNG, or WebP photo.');
  }
  if (file.size > MAX_MEMORY_RAW_BYTES) {
    throw new Error('Please pick a photo smaller than 10 MB.');
  }

  const rawUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawUrl);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Your browser could not process this photo.');
  }

  const maxDims = [920, 760, 620, 480];
  const qualities = [0.8, 0.72, 0.64, 0.56];

  let result = '';
  for (let i = 0; i < maxDims.length; i++) {
    const maxDim = maxDims[i];
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || maxDim) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || maxDim) * scale));

    canvas.width = width;
    canvas.height = height;
    ctx.fillStyle = '#080817';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    result = canvas.toDataURL('image/jpeg', qualities[i]);
    if (result.length <= MAX_MEMORY_DATA_URL_LENGTH) {
      break;
    }
  }

  if (!result.startsWith('data:image/jpeg;base64,') || result.length > MAX_MEMORY_DATA_URL_LENGTH) {
    throw new Error('This photo could not be compressed small enough. Try a simpler photo.');
  }

  const approxKb = Math.max(1, Math.round((result.length * 0.75) / 1024));
  return { photoDataUrl: result, approxKb };
}

/**
 * Captures the current frame from a live video stream (optionally mirrored for front selfies)
 * and compresses it to a crisp JPEG data URL under Firestore size limits.
 */
export function compressVideoFrameToJpeg(
  video: HTMLVideoElement,
  mirror = true
): { photoDataUrl: string; approxKb: number } {
  const srcW = video.videoWidth || 640;
  const srcH = video.videoHeight || 480;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Your browser could not capture this photo.');
  }

  const maxDims = [920, 760, 620, 480];
  const qualities = [0.82, 0.74, 0.66, 0.56];
  let result = '';

  for (let i = 0; i < maxDims.length; i++) {
    const scale = Math.min(1, maxDims[i] / Math.max(srcW, srcH));
    const width = Math.max(1, Math.round(srcW * scale));
    const height = Math.max(1, Math.round(srcH * scale));

    canvas.width = width;
    canvas.height = height;
    ctx.save();
    ctx.fillStyle = '#080817';
    ctx.fillRect(0, 0, width, height);
    if (mirror) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, width, height);
    ctx.restore();

    result = canvas.toDataURL('image/jpeg', qualities[i]);
    if (result.length <= MAX_MEMORY_DATA_URL_LENGTH) {
      break;
    }
  }

  if (!result.startsWith('data:image/jpeg;base64,') || result.length > MAX_MEMORY_DATA_URL_LENGTH) {
    throw new Error('Could not compress snapshot small enough. Please try again.');
  }

  const approxKb = Math.max(1, Math.round((result.length * 0.75) / 1024));
  return { photoDataUrl: result, approxKb };
}

function saveLocalFallback(record: WishMemoryRecord): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${LOCAL_MEMORY_PREFIX}${record.slug}`, JSON.stringify(record));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function loadLocalWishMemory(slug: string): WishMemoryRecord | null {
  if (typeof window === 'undefined' || !slug) return null;
  try {
    const raw = window.localStorage.getItem(`${LOCAL_MEMORY_PREFIX}${slug}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WishMemoryRecord>;
    if (
      typeof parsed.photoDataUrl === 'string' &&
      parsed.photoDataUrl.startsWith('data:image/jpeg;base64,')
    ) {
      return {
        slug,
        photoDataUrl: parsed.photoDataUrl,
        caption: typeof parsed.caption === 'string' ? parsed.caption.slice(0, MAX_MEMORY_CAPTION_LENGTH) : '',
      };
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Persists a compressed memory photo to Firestore keyed by unguessable wish slug
 * (works cross-device on static Cloudflare hosting) with localStorage fallback.
 */
export async function saveWishMemory(input: WishMemoryRecord): Promise<{ syncedRemote: boolean }> {
  const cleanCaption = input.caption.trim().slice(0, MAX_MEMORY_CAPTION_LENGTH);
  const cleanRecord: WishMemoryRecord = {
    slug: input.slug,
    photoDataUrl: input.photoDataUrl,
    caption: cleanCaption,
  };
  saveLocalFallback(cleanRecord);

  try {
    await setDoc(doc(db, 'wish_memories', input.slug), {
      slug: input.slug,
      photoDataUrl: input.photoDataUrl,
      caption: cleanCaption,
      createdAt: serverTimestamp(),
    });
    return { syncedRemote: true };
  } catch {
    return { syncedRemote: false };
  }
}

/**
 * Loads a wish memory photo by exact slug ID from local cache or Firestore.
 */
export async function loadWishMemory(slug: string): Promise<WishMemoryRecord | null> {
  if (!slug || !/^[a-zA-Z0-9_-]{3,64}$/.test(slug)) return null;

  const local = loadLocalWishMemory(slug);
  if (local) return local;

  try {
    const snap = await getDoc(doc(db, 'wish_memories', slug));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<WishMemoryRecord>;
    if (
      typeof data.photoDataUrl === 'string' &&
      data.photoDataUrl.startsWith('data:image/jpeg;base64,')
    ) {
      const record: WishMemoryRecord = {
        slug,
        photoDataUrl: data.photoDataUrl,
        caption: typeof data.caption === 'string' ? data.caption.slice(0, MAX_MEMORY_CAPTION_LENGTH) : '',
      };
      saveLocalFallback(record);
      return record;
    }
  } catch {
    return null;
  }
  return null;
}
