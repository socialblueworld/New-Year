import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Camera,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Laptop,
  LogOut,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
  User as UserIcon,
  Video,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ADMIN_EMAIL, auth, googleProvider, isAuthorizedAdminEmail } from '../lib/firebase';
import {
  deleteReactionImageRecord,
  deleteReactionRecord,
  fetchAdminReactionsData,
  fetchReactionVideoBlobUrl,
  type ReactionImageRecord,
  type ReactionVideoRecord,
} from '../lib/tracking';
import type { AppRoute, Wish } from '../types/wishora';

type ReactionCategory = 'image' | 'video';

interface AdminReactionsSectionProps {
  wishes: Wish[];
  onNavigate: (route: AppRoute) => void;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatBytes(bytes: number): string {
  if (bytes <= 0) return '—';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function DeviceIcon({ deviceType }: { deviceType: 'Mobile' | 'Tablet' | 'Desktop' }) {
  if (deviceType === 'Mobile') return <Smartphone className="h-3.5 w-3.5 text-[#ffd36a]" />;
  if (deviceType === 'Tablet') return <Tablet className="h-3.5 w-3.5 text-sky-300" />;
  return <Laptop className="h-3.5 w-3.5 text-slate-300" />;
}

export function AdminReactionsSection({ wishes, onNavigate }: AdminReactionsSectionProps) {
  const [fbUser, setFbUser] = useState<User | null>(() => auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [category, setCategory] = useState<ReactionCategory>('image');
  const [images, setImages] = useState<ReactionImageRecord[]>([]);
  const [videos, setVideos] = useState<ReactionVideoRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [pendingDeleteImageId, setPendingDeleteImageId] = useState<string | null>(null);
  const [pendingDeleteVideoId, setPendingDeleteVideoId] = useState<string | null>(null);

  const [activeImage, setActiveImage] = useState<ReactionImageRecord | null>(null);
  const [activeVideo, setActiveVideo] = useState<ReactionVideoRecord | null>(null);
  const [videoBlobUrl, setVideoBlobUrl] = useState<string | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const authorized = isAuthorizedAdminEmail(fbUser?.email, fbUser?.emailVerified);

  const wishBySlug = useMemo(() => {
    const map = new Map<string, Wish>();
    for (const w of wishes) {
      map.set(w.uniqueSlug, w);
    }
    return map;
  }, [wishes]);

  const resolveSender = useCallback(
    (record: { senderName?: string; wishSlug: string }): string => {
      const direct = record.senderName?.trim();
      if (direct) return direct;
      const matched = wishBySlug.get(record.wishSlug);
      if (matched?.senderName?.trim()) return matched.senderName.trim();
      return 'Not specified';
    },
    [wishBySlug]
  );

  const resolveRecipient = useCallback(
    (record: { recipientName?: string; wishSlug: string }): string => {
      const direct = record.recipientName?.trim();
      if (direct) return direct;
      const matched = wishBySlug.get(record.wishSlug);
      if (matched?.recipientName?.trim()) return matched.recipientName.trim();
      return 'Visitor';
    },
    [wishBySlug]
  );

  const loadReactions = useCallback(async () => {
    if (!authorized) return;
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchAdminReactionsData();
      setImages(data.images);
      setVideos(data.videos);
    } catch {
      setLoadError('Could not load reaction media. Verify your admin sign-in and connection.');
    } finally {
      setLoading(false);
    }
  }, [authorized]);

  useEffect(() => {
    if (authorized) {
      loadReactions();
    } else {
      setImages([]);
      setVideos([]);
    }
  }, [authorized, loadReactions]);

  const closeVideoModal = useCallback(() => {
    setActiveVideo(null);
    setVideoError('');
    setVideoLoading(false);
    setPendingDeleteVideoId(null);
    setVideoBlobUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  useEffect(() => {
    return () => {
      setVideoBlobUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, []);

  const openVideo = async (reaction: ReactionVideoRecord) => {
    closeVideoModal();
    setActiveVideo(reaction);
    setVideoLoading(true);
    setVideoError('');
    try {
      const url = await fetchReactionVideoBlobUrl(reaction.reactionId);
      setVideoBlobUrl(url);
    } catch (err) {
      setVideoError(err instanceof Error ? err.message : 'Unable to load video clip.');
    } finally {
      setVideoLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError('Google sign-in was cancelled or blocked. Please allow the popup and retry.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    closeVideoModal();
    setActiveImage(null);
    await signOut(auth);
  };

  const handleDeleteImage = async (reactionId: string) => {
    try {
      await deleteReactionImageRecord(reactionId);
      setImages((prev) => prev.filter((item) => item.reactionId !== reactionId));
      if (activeImage?.reactionId === reactionId) setActiveImage(null);
      setPendingDeleteImageId(null);
    } catch {
      setLoadError('Could not delete reaction image.');
    }
  };

  const handleDeleteVideo = async (reactionId: string) => {
    try {
      await deleteReactionRecord(reactionId);
      setVideos((prev) => prev.filter((item) => item.reactionId !== reactionId));
      if (activeVideo?.reactionId === reactionId) closeVideoModal();
      setPendingDeleteVideoId(null);
    } catch {
      setLoadError('Could not delete reaction video.');
    }
  };

  const handleDownloadImage = (record: ReactionImageRecord) => {
    const link = document.createElement('a');
    link.href = record.imageDataUrl;
    const safeName = (resolveRecipient(record) || 'reaction')
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .toLowerCase();
    link.download = `wishora-reaction-${safeName}.jpg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredImages = useMemo(() => {
    if (!normalizedQuery) return images;
    return images.filter((item) => {
      const sender = resolveSender(item).toLowerCase();
      const recipient = resolveRecipient(item).toLowerCase();
      return (
        sender.includes(normalizedQuery) ||
        recipient.includes(normalizedQuery) ||
        item.wishSlug.toLowerCase().includes(normalizedQuery) ||
        item.ipAddress.toLowerCase().includes(normalizedQuery) ||
        item.deviceType.toLowerCase().includes(normalizedQuery) ||
        item.browser.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [images, normalizedQuery, resolveSender, resolveRecipient]);

  const filteredVideos = useMemo(() => {
    if (!normalizedQuery) return videos;
    return videos.filter((item) => {
      const sender = resolveSender(item).toLowerCase();
      const recipient = resolveRecipient(item).toLowerCase();
      return (
        sender.includes(normalizedQuery) ||
        recipient.includes(normalizedQuery) ||
        item.wishSlug.toLowerCase().includes(normalizedQuery) ||
        item.ipAddress.toLowerCase().includes(normalizedQuery) ||
        item.deviceType.toLowerCase().includes(normalizedQuery) ||
        item.browser.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [videos, normalizedQuery, resolveSender, resolveRecipient]);

  if (!authReady) {
    return (
      <div className="rounded-xl border border-white/10 bg-[#0e132b] px-6 py-12 text-center text-sm text-slate-400">
        Checking cloud authentication…
      </div>
    );
  }

  if (!authorized) {
    return (
      <section className="max-w-lg rounded-2xl border border-white/10 bg-[#0e132b] p-7">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#ffd36a]/30 bg-[#ffd36a]/10 text-[#ffd36a]">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h2 className="font-display mt-4 text-2xl font-semibold text-white">
          Connect Admin Account for Reactions
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Reaction photos and videos submitted from wish pages are private and restricted strictly
          to <span className="font-mono-tabular text-slate-200">{ADMIN_EMAIL}</span>.
        </p>

        {fbUser && !authorized && (
          <div className="mt-4 rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-xs text-red-200">
            Signed in as <span className="font-mono-tabular">{fbUser.email || 'unknown'}</span>,
            which is not authorized to view private reactions.
          </div>
        )}

        {authError && <p className="mt-3 text-xs text-red-400">{authError}</p>}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={authBusy}
            onClick={handleGoogleSignIn}
            className="gold-button inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold disabled:opacity-60"
          >
            <span>{authBusy ? 'Signing in…' : 'Sign in with Google'}</span>
          </button>

          {fbUser && (
            <button
              type="button"
              onClick={handleGoogleSignOut}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] px-4 py-3 text-xs text-emerald-100">
        <span>
          Showing private photo & video reactions for{' '}
          <span className="font-mono-tabular">{fbUser?.email}</span>
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadReactions}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-medium text-white hover:bg-black/45 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleGoogleSignOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-black/45"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Disconnect</span>
          </button>
        </div>
      </div>

      {loadError && (
        <div className="rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {loadError}
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10">
        <div className="bg-[#0e132b] p-5">
          <p className="text-xs text-slate-400">Total Reactions</p>
          <p className="font-mono-tabular mt-2 text-2xl font-semibold text-white">
            {images.length + videos.length}
          </p>
        </div>
        <div className="bg-[#0e132b] p-5">
          <p className="text-xs text-slate-400">Reaction Images</p>
          <p className="font-mono-tabular mt-2 text-2xl font-semibold text-[#ffd36a]">
            {images.length}
          </p>
        </div>
        <div className="bg-[#0e132b] p-5">
          <p className="text-xs text-slate-400">Reaction Videos</p>
          <p className="font-mono-tabular mt-2 text-2xl font-semibold text-emerald-400">
            {videos.length}
          </p>
        </div>
      </div>

      {/* Category Switcher (Image / Video) + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Reaction media category"
          className="inline-flex rounded-xl border border-white/10 bg-[#0e132b] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={category === 'image'}
            onClick={() => setCategory('image')}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              category === 'image'
                ? 'bg-[#ffd36a] text-[#080817]'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            <span>Image</span>
            <span
              className={`font-mono-tabular rounded-md px-1.5 py-0.5 text-[11px] ${
                category === 'image' ? 'bg-[#080817]/15 text-[#080817]' : 'bg-white/10 text-slate-200'
              }`}
            >
              {images.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={category === 'video'}
            onClick={() => setCategory('video')}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              category === 'video'
                ? 'bg-[#ffd36a] text-[#080817]'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Video className="h-4 w-4" />
            <span>Video</span>
            <span
              className={`font-mono-tabular rounded-md px-1.5 py-0.5 text-[11px] ${
                category === 'video' ? 'bg-[#080817]/15 text-[#080817]' : 'bg-white/10 text-slate-200'
              }`}
            >
              {videos.length}
            </span>
          </button>
        </div>

        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sender, receiver, wish slug, IP..."
            className="block w-full rounded-lg border border-white/15 bg-[#0e132b] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-[#ffd36a] focus:outline-none"
          />
        </div>
      </div>

      {/* IMAGE REACTIONS */}
      {category === 'image' && (
        <>
          {loading && images.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#0e132b] px-6 py-12 text-center text-sm text-slate-400">
              Loading reaction images…
            </div>
          ) : filteredImages.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#0e132b] px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#ffd36a]">
                <Camera className="h-5 w-5" />
              </div>
              <h3 className="font-display mt-4 text-lg font-semibold text-white">
                {images.length === 0 ? 'No Reaction Images Yet' : 'No Matching Reaction Images'}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
                {images.length === 0
                  ? 'When someone opens a wish page and sends a selfie or photo reaction, it will appear here with sender and receiver details.'
                  : 'Try clearing or changing your search query.'}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredImages.map((img) => {
                const sender = resolveSender(img);
                const recipient = resolveRecipient(img);
                return (
                  <article
                    key={img.reactionId}
                    className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0e132b]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveImage(img);
                        setPendingDeleteImageId(null);
                      }}
                      className="group relative aspect-[4/3] w-full overflow-hidden bg-black text-left"
                    >
                      <img
                        src={img.imageDataUrl}
                        alt={`Reaction photo from ${recipient}`}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute right-2.5 top-2.5 rounded-md bg-black/70 px-2 py-1 font-mono-tabular text-[11px] font-medium text-[#ffd36a]">
                        Photo
                      </span>
                    </button>

                    <div className="flex flex-1 flex-col gap-3 p-4">
                      {/* Sender -> Receiver Info */}
                      <div className="rounded-lg border border-white/10 bg-[#080817] p-3 text-xs">
                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-500">Sent by (Sender)</p>
                            <p className="mt-0.5 flex items-center gap-1 truncate font-semibold text-[#ffd36a]">
                              <UserIcon className="h-3 w-3 shrink-0" />
                              <span className="truncate">{sender}</span>
                            </p>
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-500">Received by (User)</p>
                            <p className="mt-0.5 truncate font-semibold text-white">{recipient}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate({ view: 'wish', slug: img.wishSlug })}
                          className="mt-2.5 flex w-full items-center justify-between gap-2 border-t border-white/10 pt-2 font-mono-tabular text-[11px] text-sky-300 hover:text-sky-200"
                        >
                          <span className="truncate">/wish/{img.wishSlug}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </button>
                      </div>

                      {/* Device & Time */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <DeviceIcon deviceType={img.deviceType} />
                          <span>
                            {img.deviceType} · {img.os} · {img.browser}
                          </span>
                        </span>
                        <span className="font-mono-tabular text-sky-300">{img.ipAddress}</span>
                      </div>

                      <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                        <span className="font-mono-tabular text-[11px] text-slate-500">
                          {formatDateTime(img.createdAtIso)}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDownloadImage(img)}
                            title="Download reaction photo"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-slate-200 hover:bg-white/10"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          {pendingDeleteImageId === img.reactionId ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteImage(img.reactionId)}
                              className="rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-red-500"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPendingDeleteImageId(img.reactionId)}
                              title="Delete reaction photo"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/25 text-red-400 hover:bg-red-500/15"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* VIDEO REACTIONS */}
      {category === 'video' && (
        <>
          {loading && videos.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#0e132b] px-6 py-12 text-center text-sm text-slate-400">
              Loading reaction videos…
            </div>
          ) : filteredVideos.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#0e132b] px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-emerald-400">
                <Video className="h-5 w-5" />
              </div>
              <h3 className="font-display mt-4 text-lg font-semibold text-white">
                {videos.length === 0 ? 'No Reaction Videos Yet' : 'No Matching Reaction Videos'}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
                {videos.length === 0
                  ? 'When someone opens a wish page and records a video reaction, it will appear here with sender and receiver details.'
                  : 'Try clearing or changing your search query.'}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredVideos.map((vid) => {
                const sender = resolveSender(vid);
                const recipient = resolveRecipient(vid);
                return (
                  <article
                    key={vid.reactionId}
                    className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0e132b]"
                  >
                    <button
                      type="button"
                      onClick={() => openVideo(vid)}
                      className="group relative flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 bg-[#080817] text-center transition-colors hover:bg-[#111738]"
                    >
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/45 bg-emerald-500/20 text-emerald-200 transition-transform group-hover:scale-105">
                        <Play className="h-5 w-5 translate-x-0.5 fill-current" />
                      </span>
                      <span className="text-xs font-semibold text-slate-200">Play Reaction Video</span>
                      <span className="absolute right-2.5 top-2.5 rounded-md bg-black/70 px-2 py-1 font-mono-tabular text-[11px] font-medium text-emerald-300">
                        {vid.durationSeconds}s · {formatBytes(vid.fileSizeBytes)}
                      </span>
                    </button>

                    <div className="flex flex-1 flex-col gap-3 p-4">
                      {/* Sender -> Receiver Info */}
                      <div className="rounded-lg border border-white/10 bg-[#080817] p-3 text-xs">
                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-500">Sent by (Sender)</p>
                            <p className="mt-0.5 flex items-center gap-1 truncate font-semibold text-[#ffd36a]">
                              <UserIcon className="h-3 w-3 shrink-0" />
                              <span className="truncate">{sender}</span>
                            </p>
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-500">Received by (User)</p>
                            <p className="mt-0.5 truncate font-semibold text-white">{recipient}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate({ view: 'wish', slug: vid.wishSlug })}
                          className="mt-2.5 flex w-full items-center justify-between gap-2 border-t border-white/10 pt-2 font-mono-tabular text-[11px] text-sky-300 hover:text-sky-200"
                        >
                          <span className="truncate">/wish/{vid.wishSlug}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </button>
                      </div>

                      {/* Device & Time */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <DeviceIcon deviceType={vid.deviceType} />
                          <span>
                            {vid.deviceType} · {vid.os} · {vid.browser}
                          </span>
                        </span>
                        <span className="font-mono-tabular text-sky-300">{vid.ipAddress}</span>
                      </div>

                      <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                        <span className="font-mono-tabular text-[11px] text-slate-500">
                          {formatDateTime(vid.createdAtIso)}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openVideo(vid)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            <span>Watch</span>
                          </button>
                          {pendingDeleteVideoId === vid.reactionId ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteVideo(vid.reactionId)}
                              className="rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-red-500"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPendingDeleteVideoId(vid.reactionId)}
                              title="Delete reaction video"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/25 text-red-400 hover:bg-red-500/15"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Image Lightbox Modal */}
      {activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-image-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-6 backdrop-blur-sm"
        >
          <div className="hairline-panel w-full max-w-lg overflow-hidden rounded-2xl bg-[#0b0f26] shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div>
                <h3
                  id="admin-image-modal-title"
                  className="font-display text-xl font-semibold text-white"
                >
                  Photo Reaction from {resolveRecipient(activeImage)}
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Wish sent by{' '}
                  <span className="font-semibold text-[#ffd36a]">
                    {resolveSender(activeImage)}
                  </span>{' '}
                  · {formatDateTime(activeImage.createdAtIso)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveImage(null)}
                aria-label="Close photo preview"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="overflow-hidden rounded-xl border border-white/15 bg-black">
                <img
                  src={activeImage.imageDataUrl}
                  alt={`Reaction photo from ${resolveRecipient(activeImage)}`}
                  className="max-h-[55vh] w-full object-contain"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#080817] p-3.5 text-xs">
                <div>
                  <span className="text-slate-500">Sent by (Sender)</span>
                  <p className="mt-0.5 font-semibold text-[#ffd36a]">
                    {resolveSender(activeImage)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Received by (User)</span>
                  <p className="mt-0.5 font-semibold text-white">
                    {resolveRecipient(activeImage)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">IP Address</span>
                  <p className="mt-0.5 font-mono-tabular text-sky-300">{activeImage.ipAddress}</p>
                </div>
                <div>
                  <span className="text-slate-500">Device & Browser</span>
                  <p className="mt-0.5 text-slate-200">
                    {activeImage.deviceType} · {activeImage.os} · {activeImage.browser}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadImage(activeImage)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#ffd36a]/40 bg-[#ffd36a]/10 px-3.5 py-2 text-xs font-semibold text-[#ffd36a] hover:bg-[#ffd36a]/20"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Photo</span>
                </button>

                <div className="flex items-center gap-2">
                  {pendingDeleteImageId === activeImage.reactionId ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(activeImage.reactionId)}
                      className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-500"
                    >
                      Confirm Delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPendingDeleteImageId(activeImage.reactionId)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveImage(null)}
                    className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-reaction-video-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-6 backdrop-blur-sm"
        >
          <div className="hairline-panel w-full max-w-lg overflow-hidden rounded-2xl bg-[#0b0f26] shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div>
                <h3
                  id="admin-reaction-video-title"
                  className="font-display text-xl font-semibold text-white"
                >
                  Video Reaction from {resolveRecipient(activeVideo)}
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Wish sent by{' '}
                  <span className="font-semibold text-[#ffd36a]">
                    {resolveSender(activeVideo)}
                  </span>{' '}
                  · {formatDateTime(activeVideo.createdAtIso)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeVideoModal}
                aria-label="Close video player"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="overflow-hidden rounded-xl border border-white/15 bg-black">
                {videoLoading && (
                  <div className="flex aspect-[4/3] items-center justify-center text-sm text-slate-400">
                    Loading video clip…
                  </div>
                )}
                {!videoLoading && videoError && (
                  <div className="flex aspect-[4/3] items-center justify-center px-6 text-center text-sm text-red-300">
                    {videoError}
                  </div>
                )}
                {!videoLoading && !videoError && videoBlobUrl && (
                  <video
                    src={videoBlobUrl}
                    controls
                    playsInline
                    autoPlay
                    className="aspect-[4/3] w-full bg-black object-contain"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#080817] p-3.5 text-xs">
                <div>
                  <span className="text-slate-500">Sent by (Sender)</span>
                  <p className="mt-0.5 font-semibold text-[#ffd36a]">
                    {resolveSender(activeVideo)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Received by (User)</span>
                  <p className="mt-0.5 font-semibold text-white">
                    {resolveRecipient(activeVideo)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">IP Address</span>
                  <p className="mt-0.5 font-mono-tabular text-sky-300">{activeVideo.ipAddress}</p>
                </div>
                <div>
                  <span className="text-slate-500">Clip & Device</span>
                  <p className="mt-0.5 text-slate-200">
                    {activeVideo.durationSeconds}s · {formatBytes(activeVideo.fileSizeBytes)} ·{' '}
                    {activeVideo.deviceType}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                {pendingDeleteVideoId === activeVideo.reactionId ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDeleteVideo(activeVideo.reactionId)}
                      className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-500"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteVideoId(null)}
                      className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-300 hover:bg-white/10"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPendingDeleteVideoId(activeVideo.reactionId)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Video</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={closeVideoModal}
                  className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
