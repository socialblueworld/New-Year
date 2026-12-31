import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export interface ClientMeta {
  ipAddress: string;
  deviceType: 'Mobile' | 'Tablet' | 'Desktop';
  os: string;
  browser: string;
}

export interface VisitorLogRecord {
  id: string;
  wishSlug: string;
  recipientName: string;
  pagePath: string;
  ipAddress: string;
  deviceType: 'Mobile' | 'Tablet' | 'Desktop';
  os: string;
  browser: string;
  screenSize: string;
  language: string;
  timezone: string;
  visitedAtIso: string;
}

export interface ReactionVideoRecord {
  id: string;
  reactionId: string;
  visitId: string;
  wishSlug: string;
  senderName: string;
  recipientName: string;
  ipAddress: string;
  deviceType: 'Mobile' | 'Tablet' | 'Desktop';
  os: string;
  browser: string;
  durationSeconds: number;
  mimeType: 'video/webm' | 'video/mp4';
  fileSizeBytes: number;
  createdAtIso: string;
}

export interface ReactionImageRecord {
  id: string;
  reactionId: string;
  visitId: string;
  wishSlug: string;
  senderName: string;
  recipientName: string;
  imageDataUrl: string;
  ipAddress: string;
  deviceType: 'Mobile' | 'Tablet' | 'Desktop';
  os: string;
  browser: string;
  createdAtIso: string;
}

function makeDocId(prefix: string): string {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${Date.now()}_${hex}`;
}

let cachedMeta: ClientMeta | null = null;

function fallbackClientMeta(): ClientMeta {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const deviceType: ClientMeta['deviceType'] = /iPad|Tablet/i.test(ua)
    ? 'Tablet'
    : /Mobi|Android|iPhone/i.test(ua)
      ? 'Mobile'
      : 'Desktop';
  const os = /Android/i.test(ua)
    ? 'Android'
    : /iPhone|iPad|iOS/i.test(ua)
      ? 'iOS'
      : /Windows/i.test(ua)
        ? 'Windows'
        : /Mac OS/i.test(ua)
          ? 'macOS'
          : /Linux/i.test(ua)
            ? 'Linux'
            : 'Unknown OS';
  const browser = /Edg/i.test(ua)
    ? 'Edge'
    : /Chrome/i.test(ua)
      ? 'Chrome'
      : /Firefox/i.test(ua)
        ? 'Firefox'
        : /Safari/i.test(ua)
          ? 'Safari'
          : 'Browser';

  return {
    ipAddress: 'Unavailable',
    deviceType,
    os,
    browser,
  };
}

export async function fetchServerClientMeta(): Promise<ClientMeta> {
  if (cachedMeta) return cachedMeta;
  try {
    const res = await fetch('/api/client-meta');
    if (res.ok) {
      const data = (await res.json()) as Partial<ClientMeta>;
      if (data.ipAddress && data.deviceType && data.os && data.browser) {
        cachedMeta = {
          ipAddress: String(data.ipAddress).slice(0, 64),
          deviceType:
            data.deviceType === 'Mobile' || data.deviceType === 'Tablet'
              ? data.deviceType
              : 'Desktop',
          os: String(data.os).slice(0, 48),
          browser: String(data.browser).slice(0, 48),
        };
        return cachedMeta;
      }
    }
  } catch {
    // Fall back gracefully without interrupting wish display
  }
  return fallbackClientMeta();
}

export async function recordVisitorLog(params: {
  pagePath: string;
  wishSlug?: string;
  recipientName?: string;
}): Promise<{ visitId: string; meta: ClientMeta } | null> {
  const meta = await fetchServerClientMeta();
  const visitId = makeDocId('visit');
  const screenSize =
    typeof window !== 'undefined'
      ? `${window.screen.width}x${window.screen.height}`.slice(0, 32)
      : 'unknown';
  const language =
    typeof navigator !== 'undefined' ? (navigator.language || 'en').slice(0, 24) : 'en';
  const timezone =
    typeof Intl !== 'undefined'
      ? (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC').slice(0, 64)
      : 'UTC';

  const payload = {
    wishSlug: (params.wishSlug ?? '').slice(0, 64),
    recipientName: (params.recipientName ?? '').slice(0, 64),
    pagePath: (params.pagePath || '/').slice(0, 120),
    ipAddress: meta.ipAddress.slice(0, 64),
    deviceType: meta.deviceType,
    os: meta.os.slice(0, 48),
    browser: meta.browser.slice(0, 48),
    screenSize,
    language,
    timezone,
    visitedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'visitor_logs', visitId), payload);
    return { visitId, meta };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `visitor_logs/${visitId}`);
  }
}

export async function submitReactionVideo(params: {
  blob: Blob;
  durationSeconds: number;
  wishSlug: string;
  senderName?: string | null;
  recipientName: string;
  visitId: string;
}): Promise<string> {
  const rawMime = params.blob.type.split(';')[0].trim().toLowerCase();
  const mimeType: 'video/webm' | 'video/mp4' = rawMime === 'video/mp4' ? 'video/mp4' : 'video/webm';

  if (params.blob.size < 100 || params.blob.size > 6 * 1024 * 1024) {
    throw new Error('Video clip must be under 6 MB.');
  }

  const clampedDuration = Math.max(1, Math.min(15, Math.round(params.durationSeconds)));
  const reactionId = makeDocId('react');
  const meta = await fetchServerClientMeta();

  // 1. Upload compressed video bytes securely to Express private storage
  const uploadRes = await fetch('/api/reactions/upload', {
    method: 'POST',
    headers: {
      'Content-Type': mimeType,
      'X-Reaction-Id': reactionId,
    },
    body: params.blob,
  });

  if (!uploadRes.ok) {
    const errText = await uploadRes.json().catch(() => ({ error: 'Upload failed' }));
    throw new Error(errText.error || 'Could not upload reaction video.');
  }

  // 2. Persist validated metadata reference in Firestore for multi-device Admin viewing
  const payload = {
    reactionId,
    visitId: (params.visitId || '').slice(0, 128),
    wishSlug: params.wishSlug.slice(0, 64),
    senderName: (params.senderName ?? '').trim().slice(0, 64),
    recipientName: params.recipientName.slice(0, 64),
    ipAddress: meta.ipAddress.slice(0, 64),
    deviceType: meta.deviceType,
    os: meta.os.slice(0, 48),
    browser: meta.browser.slice(0, 48),
    durationSeconds: clampedDuration,
    mimeType,
    fileSizeBytes: params.blob.size,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'reaction_videos', reactionId), payload);
    return reactionId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reaction_videos/${reactionId}`);
  }
}

export async function submitReactionImage(params: {
  imageDataUrl: string;
  wishSlug: string;
  senderName?: string | null;
  recipientName: string;
  visitId: string;
}): Promise<string> {
  if (
    !params.imageDataUrl.startsWith('data:image/jpeg;base64,') ||
    params.imageDataUrl.length < 64 ||
    params.imageDataUrl.length > 190_000
  ) {
    throw new Error('Reaction photo could not be saved. Try a smaller photo.');
  }

  const reactionId = makeDocId('rimg');
  const meta = await fetchServerClientMeta();

  const payload = {
    reactionId,
    visitId: (params.visitId || '').slice(0, 128),
    wishSlug: params.wishSlug.slice(0, 64),
    senderName: (params.senderName ?? '').trim().slice(0, 64),
    recipientName: params.recipientName.slice(0, 64),
    imageDataUrl: params.imageDataUrl,
    ipAddress: meta.ipAddress.slice(0, 64),
    deviceType: meta.deviceType,
    os: meta.os.slice(0, 48),
    browser: meta.browser.slice(0, 48),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'reaction_images', reactionId), payload);
    return reactionId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reaction_images/${reactionId}`);
  }
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export async function fetchAdminInformationData(): Promise<{
  visits: VisitorLogRecord[];
  reactions: ReactionVideoRecord[];
}> {
  if (!auth.currentUser) {
    return { visits: [], reactions: [] };
  }

  let visits: VisitorLogRecord[] = [];
  let reactions: ReactionVideoRecord[] = [];

  try {
    const visitSnap = await getDocs(
      query(collection(db, 'visitor_logs'), orderBy('visitedAt', 'desc'), limit(100))
    );
    visits = visitSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        wishSlug: String(data.wishSlug ?? ''),
        recipientName: String(data.recipientName ?? ''),
        pagePath: String(data.pagePath ?? '/'),
        ipAddress: String(data.ipAddress ?? 'Unknown'),
        deviceType:
          data.deviceType === 'Mobile' || data.deviceType === 'Tablet'
            ? data.deviceType
            : 'Desktop',
        os: String(data.os ?? 'Unknown'),
        browser: String(data.browser ?? 'Browser'),
        screenSize: String(data.screenSize ?? ''),
        language: String(data.language ?? ''),
        timezone: String(data.timezone ?? ''),
        visitedAtIso: timestampToIso(data.visitedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'visitor_logs');
  }

  try {
    const reactSnap = await getDocs(
      query(collection(db, 'reaction_videos'), orderBy('createdAt', 'desc'), limit(100))
    );
    reactions = reactSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        reactionId: String(data.reactionId ?? d.id),
        visitId: String(data.visitId ?? ''),
        wishSlug: String(data.wishSlug ?? ''),
        senderName: String(data.senderName ?? ''),
        recipientName: String(data.recipientName ?? ''),
        ipAddress: String(data.ipAddress ?? 'Unknown'),
        deviceType:
          data.deviceType === 'Mobile' || data.deviceType === 'Tablet'
            ? data.deviceType
            : 'Desktop',
        os: String(data.os ?? 'Unknown'),
        browser: String(data.browser ?? 'Browser'),
        durationSeconds: Number(data.durationSeconds ?? 1),
        mimeType: data.mimeType === 'video/mp4' ? 'video/mp4' : 'video/webm',
        fileSizeBytes: Number(data.fileSizeBytes ?? 0),
        createdAtIso: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reaction_videos');
  }

  return { visits, reactions };
}

export async function fetchAdminReactionsData(): Promise<{
  images: ReactionImageRecord[];
  videos: ReactionVideoRecord[];
}> {
  if (!auth.currentUser) {
    return { images: [], videos: [] };
  }

  let images: ReactionImageRecord[] = [];
  let videos: ReactionVideoRecord[] = [];

  try {
    const imgSnap = await getDocs(
      query(collection(db, 'reaction_images'), orderBy('createdAt', 'desc'), limit(100))
    );
    images = imgSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        reactionId: String(data.reactionId ?? d.id),
        visitId: String(data.visitId ?? ''),
        wishSlug: String(data.wishSlug ?? ''),
        senderName: String(data.senderName ?? ''),
        recipientName: String(data.recipientName ?? ''),
        imageDataUrl: String(data.imageDataUrl ?? ''),
        ipAddress: String(data.ipAddress ?? 'Unknown'),
        deviceType:
          data.deviceType === 'Mobile' || data.deviceType === 'Tablet'
            ? data.deviceType
            : 'Desktop',
        os: String(data.os ?? 'Unknown'),
        browser: String(data.browser ?? 'Browser'),
        createdAtIso: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reaction_images');
  }

  try {
    const vidSnap = await getDocs(
      query(collection(db, 'reaction_videos'), orderBy('createdAt', 'desc'), limit(100))
    );
    videos = vidSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        reactionId: String(data.reactionId ?? d.id),
        visitId: String(data.visitId ?? ''),
        wishSlug: String(data.wishSlug ?? ''),
        senderName: String(data.senderName ?? ''),
        recipientName: String(data.recipientName ?? ''),
        ipAddress: String(data.ipAddress ?? 'Unknown'),
        deviceType:
          data.deviceType === 'Mobile' || data.deviceType === 'Tablet'
            ? data.deviceType
            : 'Desktop',
        os: String(data.os ?? 'Unknown'),
        browser: String(data.browser ?? 'Browser'),
        durationSeconds: Number(data.durationSeconds ?? 1),
        mimeType: data.mimeType === 'video/mp4' ? 'video/mp4' : 'video/webm',
        fileSizeBytes: Number(data.fileSizeBytes ?? 0),
        createdAtIso: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reaction_videos');
  }

  return { images, videos };
}

export async function fetchReactionVideoBlobUrl(reactionId: string): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  const token = await user.getIdToken();
  const res = await fetch(`/api/reactions/${encodeURIComponent(reactionId)}/video`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw new Error(res.status === 404 ? 'Video clip file was not found on server.' : 'Could not load video clip.');
  }
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

export async function deleteReactionRecord(reactionId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');
  const token = await user.getIdToken();

  // Delete server video file first (best-effort if file already removed)
  await fetch(`/api/reactions/${encodeURIComponent(reactionId)}/video`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).catch(() => {});

  try {
    await deleteDoc(doc(db, 'reaction_videos', reactionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reaction_videos/${reactionId}`);
  }
}

export async function deleteReactionImageRecord(reactionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'reaction_images', reactionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reaction_images/${reactionId}`);
  }
}

export async function deleteVisitorLogRecord(visitId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'visitor_logs', visitId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `visitor_logs/${visitId}`);
  }
}
