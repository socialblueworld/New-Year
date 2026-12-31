import type { GiftSoundPreset } from '../types/wishora';

export const MAX_CUSTOM_AUDIO_BYTES = 2.5 * 1024 * 1024; // 2.5 MB
const ALLOWED_AUDIO_PREFIXES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/mp4',
  'audio/x-m4a',
  'audio/aac',
  'audio/webm',
];

const DB_NAME = 'wishora_custom_gifts_v1';
const STORE_NAME = 'gifts';
const LOCAL_IMAGE_PREFIX = 'wishora_custom_gift_img_';

export interface CustomGiftAsset {
  slug: string;
  imageDataUrl?: string;
  audioDataUrl?: string;
  audioName?: string;
  title?: string;
  soundPreset?: GiftSoundPreset;
}

export function readCustomAudioFile(file: File): Promise<{
  audioDataUrl: string;
  audioName: string;
  approxKb: number;
}> {
  return new Promise((resolve, reject) => {
    const typeOk =
      ALLOWED_AUDIO_PREFIXES.some((p) => file.type.toLowerCase().startsWith(p)) ||
      /\.(mp3|wav|ogg|m4a|aac|webm)$/i.test(file.name);

    if (!typeOk) {
      reject(new Error('Please choose an MP3, WAV, OGG, M4A, or WebM audio file.'));
      return;
    }
    if (file.size > MAX_CUSTOM_AUDIO_BYTES) {
      reject(new Error('Please pick a sound clip smaller than 2.5 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:audio/')) {
        resolve({
          audioDataUrl: reader.result,
          audioName: file.name.slice(0, 60),
          approxKb: Math.max(1, Math.round(file.size / 1024)),
        });
      } else if (typeof reader.result === 'string' && reader.result.startsWith('data:')) {
        resolve({
          audioDataUrl: reader.result,
          audioName: file.name.slice(0, 60),
          approxKb: Math.max(1, Math.round(file.size / 1024)),
        });
      } else {
        reject(new Error('Could not read the selected sound file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected sound file.'));
    reader.readAsDataURL(file);
  });
}

function openGiftDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'slug' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open storage'));
  });
}

export async function saveCustomGiftAsset(asset: CustomGiftAsset): Promise<void> {
  if (!asset.slug) return;
  if (typeof window === 'undefined') return;

  // Save lightweight image backup in localStorage as well
  if (asset.imageDataUrl) {
    try {
      window.localStorage.setItem(`${LOCAL_IMAGE_PREFIX}${asset.slug}`, asset.imageDataUrl);
    } catch {
      // Ignore quota issue — IndexedDB stores full record
    }
  }

  try {
    const db = await openGiftDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(asset);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Write failed'));
    });
    db.close();
  } catch {
    // Fallback silently if browser blocks IndexedDB (private mode)
  }
}

export async function loadCustomGiftAsset(slug: string): Promise<CustomGiftAsset | null> {
  if (!slug || typeof window === 'undefined') return null;

  try {
    const db = await openGiftDb();
    const found = await new Promise<CustomGiftAsset | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(slug);
      req.onsuccess = () => resolve((req.result as CustomGiftAsset | undefined) ?? null);
      req.onerror = () => reject(req.error ?? new Error('Read failed'));
    });
    db.close();
    if (found) return found;
  } catch {
    // Fall through to localStorage image check
  }

  try {
    const img = window.localStorage.getItem(`${LOCAL_IMAGE_PREFIX}${slug}`);
    if (img) {
      return { slug, imageDataUrl: img };
    }
  } catch {
    return null;
  }
  return null;
}
