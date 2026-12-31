import { motion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Flame,
  Music,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getGiftBoxItemMeta, normalizeGiftBoxItem } from '../catalog/giftItems';
import { getRevealStepMeta, normalizeRevealSteps } from '../catalog/revealSteps';
import { DEFAULT_PERSONAL_MESSAGE } from '../catalog/themes';
import { wishoraAudio, type AudioEngineSnapshot } from '../lib/audio';
import { normalizeCelebrationTarget } from '../lib/countdown';
import { loadCustomGiftAsset, type CustomGiftAsset } from '../lib/customGift';
import { loadWishMemory } from '../lib/memories';
import { wishoraStore } from '../lib/store';
import { recordVisitorLog } from '../lib/tracking';
import type { AppRoute, Wish, WishMemoryRecord, WishTheme } from '../types/wishora';
import { FestiveBunting } from './FestiveBunting';
import { MemoryPhotoCard } from './MemoryPhotoCard';
import { NewYearClock } from './NewYearClock';
import { QuickFriendShare } from './QuickFriendShare';
import { ReactionVideoModal, type ReactionKind } from './ReactionVideoModal';
import { RevealSequencePlayer } from './reveal/RevealSequencePlayer';
import { SoundBars } from './SoundBars';
import { ThemeCanvas, type ThemeCanvasHandle } from './ThemeCanvas';
import { WinterCornerDecorations } from './WinterCornerDecorations';
import galaHeroBackdrop from '../assets/images/gala_hero_backdrop_1798709720636.jpg';

const GALA_HERO_BACKDROP = galaHeroBackdrop;

function readQueryName(param: string): string {
  if (typeof window === 'undefined') return '';
  const raw = new URLSearchParams(window.location.search).get(param) ?? '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, 48);
}

function resolveWishWithParams(slug: string, themes: WishTheme[]): Wish | null {
  const stored = wishoraStore.getWishBySlug(slug);
  const toOverride = readQueryName('to');
  const fromOverride = readQueryName('from');
  const giftRaw =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('gift') : null;
  const giftOverride = giftRaw ? normalizeGiftBoxItem(giftRaw) : undefined;

  if (stored) {
    if (stored.status !== 'published') return stored;
    return {
      ...stored,
      recipientName: toOverride || stored.recipientName,
      senderName: fromOverride || stored.senderName,
      giftBoxItem: giftOverride ?? stored.giftBoxItem,
    };
  }

  // Allow cross-device friend-share links (?to=Name) to render gracefully even if slug isn't in localStorage
  if (toOverride) {
    const now = new Date().toISOString();
    return {
      id: `shared-${slug}`,
      uniqueSlug: slug,
      recipientName: toOverride,
      senderName: fromOverride || null,
      personalMessage: DEFAULT_PERSONAL_MESSAGE,
      themeId: themes[0]?.id ?? 'theme-golden-luxury',
      revealSteps: ['envelope', 'balloons_lanterns', 'winter_snowglobe'],
      ambientMusic: true,
      giftBoxItem: giftOverride ?? 'message_scroll',
      giftBoxNote: '',
      status: 'published',
      createdAt: now,
      publishedAt: now,
      viewCount: 1,
    };
  }

  return null;
}

interface RecipientWishPageProps {
  slug: string;
  themes: WishTheme[];
  soundEnabled: boolean;
  reducedMotion: boolean;
  onToggleSound: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function RecipientWishPage({
  slug,
  themes,
  soundEnabled,
  reducedMotion,
  onToggleSound,
  onNavigate,
}: RecipientWishPageProps) {
  const [wish, setWish] = useState<Wish | null>(() => resolveWishWithParams(slug, themes));
  const [memory, setMemory] = useState<WishMemoryRecord | null>(null);
  const [customGift, setCustomGift] = useState<CustomGiftAsset | null>(null);
  const [showSequence, setShowSequence] = useState<boolean>(true);
  const [sequenceKey, setSequenceKey] = useState<number>(0);
  const [ambientOn, setAmbientOn] = useState<boolean>(
    () => resolveWishWithParams(slug, themes)?.ambientMusic ?? true
  );
  const [revealStage, setRevealStage] = useState<number>(reducedMotion ? 4 : 0);
  const [burstKey, setBurstKey] = useState(0);
  const [visitId, setVisitId] = useState<string>('');
  const [reactionOpen, setReactionOpen] = useState(false);
  const [reactionSentKind, setReactionSentKind] = useState<ReactionKind | null>(null);
  const [audioState, setAudioState] = useState<AudioEngineSnapshot>(() =>
    wishoraAudio.getSnapshot()
  );
  const loggedSlugRef = useRef<string | null>(null);
  const skyCanvasRef = useRef<ThemeCanvasHandle | null>(null);

  const themesRef = useRef(themes);
  themesRef.current = themes;

  useEffect(() => {
    return wishoraAudio.subscribe(setAudioState);
  }, []);

  useEffect(() => {
    const stored = wishoraStore.getWishBySlug(slug);
    const resolved = resolveWishWithParams(slug, themesRef.current);
    const toOverride = readQueryName('to');
    const logKey = `${slug}|${toOverride}`;
    let cancelled = false;

    if (resolved && resolved.status === 'published') {
      if (stored && stored.status === 'published') {
        const updated = wishoraStore.incrementWishView(slug);
        if (updated) {
          resolved.viewCount = updated.viewCount;
        }
      }
      setWish(resolved);
      setAmbientOn(resolved.ambientMusic ?? true);
      setShowSequence(true);
      setSequenceKey((k) => k + 1);
      setReactionSentKind(null);
      setMemory(null);
      setCustomGift(null);
      document.title = `Happy New Year 2027, ${resolved.recipientName} — Wishora`;

      loadWishMemory(resolved.uniqueSlug)
        .then((loaded) => {
          if (!cancelled && loaded) {
            setMemory(loaded);
          }
        })
        .catch(() => {
          // Wish remains complete even if optional photo memory isn't found
        });

      loadCustomGiftAsset(resolved.uniqueSlug)
        .then((asset) => {
          if (!cancelled && asset) {
            setCustomGift(asset);
          }
        })
        .catch(() => {
          // Custom gift assets remain optional and fall back to built-in sounds
        });

      if (loggedSlugRef.current !== logKey) {
        loggedSlugRef.current = logKey;
        recordVisitorLog({
          pagePath: `/wish/${resolved.uniqueSlug}`,
          wishSlug: resolved.uniqueSlug,
          recipientName: resolved.recipientName,
        })
          .then((res) => {
            if (res?.visitId) setVisitId(res.visitId);
          })
          .catch(() => {
            // Do not interrupt recipient wish viewing if logging fails
          });
      }
    } else {
      setWish(resolved);
      setMemory(null);
      setCustomGift(null);
      document.title = 'Wish Unavailable — Wishora';
    }
    return () => {
      cancelled = true;
      document.title = 'Wishora — New Year 2027 Wishes';
      wishoraAudio.stopAmbientLoop();
      wishoraAudio.stopCustomAudio();
    };
  }, [slug]);

  useEffect(() => {
    if (!wish || wish.status !== 'published' || showSequence) return;
    if (soundEnabled && ambientOn) {
      wishoraAudio.startAmbientLoop();
    } else {
      wishoraAudio.stopAmbientLoop();
    }
  }, [wish, showSequence, soundEnabled, ambientOn]);

  useEffect(() => {
    if (!wish || wish.status !== 'published' || showSequence) return;
    if (reducedMotion) {
      setRevealStage(4);
      return;
    }
    setRevealStage(0);
    const t1 = window.setTimeout(() => {
      setRevealStage(1);
      setBurstKey((k) => k + 1);
      wishoraAudio.playFireworkBoom(1.0);
    }, 200);
    const t2 = window.setTimeout(() => {
      setRevealStage(2);
      skyCanvasRef.current?.releaseLantern();
    }, 780);
    const t3 = window.setTimeout(() => setRevealStage(3), 1350);
    const t4 = window.setTimeout(() => setRevealStage(4), 1920);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [wish?.uniqueSlug, wish?.status, showSequence, reducedMotion]);

  const handleToggleAmbient = () => {
    setAmbientOn((prev) => {
      const next = !prev;
      if (next && !soundEnabled) {
        onToggleSound();
        wishoraAudio.setEnabled(true, false);
      }
      return next;
    });
  };

  const replayFullExperience = () => {
    wishoraAudio.playSoftChime();
    setShowSequence(true);
    setSequenceKey((k) => k + 1);
    setRevealStage(0);
  };

  const handleSkyClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, select, figure')) return;
    wishoraAudio.unlock();
    if (soundEnabled && ambientOn && !audioState.musicPlaying) {
      wishoraAudio.startAmbientLoop();
    }
    skyCanvasRef.current?.launchFireworkAt(e.clientX, e.clientY);
  };

  const handleReleaseLantern = () => {
    wishoraAudio.unlock();
    skyCanvasRef.current?.releaseLantern();
  };

  const handleFireSalvo = () => {
    wishoraAudio.unlock();
    if (soundEnabled) {
      wishoraAudio.playFireworkBoom(1.1, true);
    }
    skyCanvasRef.current?.launchSalvo();
  };

  if (!wish || wish.status !== 'published') {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#1a2653] px-4 py-16 text-center">
        <div className="cream-card max-w-md rounded-3xl p-8">
          <h1 className="font-display text-3xl font-bold text-[#1a244a]">
            {wish?.status === 'disabled' ? 'This wish is unavailable' : 'Wish link not found'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#555e7a]">
            {wish?.status === 'disabled'
              ? 'This greeting page has been disabled by the administrator.'
              : 'Please double-check the link you received, or create your own personalized New Year 2027 wish.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'create' })}
              className="crimson-button inline-flex min-h-11 items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold"
            >
              <span>Create a Wish</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="inline-flex min-h-11 items-center rounded-full border border-[#d6c7ae] bg-[#fffdf9] px-5 py-2.5 text-sm font-semibold text-[#1a244a] hover:bg-[#efe5d3]"
            >
              Back Home
            </button>
          </div>
        </div>
      </main>
    );
  }

  const theme = themes.find((t) => t.id === wish.themeId) ?? themes[0];
  const revealSteps = normalizeRevealSteps(wish.revealSteps);
  const celebrationTarget = normalizeCelebrationTarget(wish.celebrationTarget);
  const displayMessage = wish.personalMessage || DEFAULT_PERSONAL_MESSAGE;
  const isMusicLive = ambientOn && soundEnabled && audioState.musicPlaying;

  if (showSequence) {
    return (
      <RevealSequencePlayer
        key={sequenceKey}
        theme={theme}
        recipientName={wish.recipientName}
        senderName={wish.senderName}
        revealSteps={revealSteps}
        ambientMusicDefault={wish.ambientMusic}
        giftBoxItem={wish.giftBoxItem}
        giftBoxNote={wish.giftBoxNote}
        giftSoundPreset={wish.giftSoundPreset ?? customGift?.soundPreset}
        customGiftTitle={customGift?.title || wish.customGiftTitle}
        customGiftImageUrl={customGift?.imageDataUrl}
        customGiftAudioUrl={customGift?.audioDataUrl}
        envelopeMessage={wish.envelopeMessage || wish.personalMessage || DEFAULT_PERSONAL_MESSAGE}
        ambientOn={ambientOn}
        onToggleAmbient={handleToggleAmbient}
        soundEnabled={soundEnabled}
        reducedMotion={reducedMotion}
        onToggleSound={onToggleSound}
        onFinish={() => setShowSequence(false)}
      />
    );
  }

  return (
    <main
      onClick={handleSkyClick}
      className="relative flex min-h-screen cursor-crosshair flex-col overflow-hidden"
      style={{ background: theme.bgGradient }}
    >
      {/* Subtle photographic starfield horizon blended softly */}
      <img
        src={GALA_HERO_BACKDROP}
        alt=""
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-32 mix-blend-screen"
      />

      <div className="absolute inset-0">
        <ThemeCanvas
          ref={skyCanvasRef}
          effectType={theme.effectType}
          accentHex={theme.accentHex}
          secondaryHex={theme.secondaryHex}
          density="high"
          reducedMotion={reducedMotion}
          burstKey={burstKey}
          ambientLanterns
        />
      </div>

      {/* Royal Navy + Extra Festive Winter Aurora atmospheric scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#131c40]/26 via-[#1a2653]/14 to-[#131c40]/58"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(ellipse 52% 40% at 16% 20%, rgba(125,211,252,0.22), transparent 68%), radial-gradient(ellipse 46% 38% at 86% 22%, rgba(220,67,107,0.20), transparent 68%), radial-gradient(ellipse 55% 40% at 50% 78%, rgba(45,212,191,0.16), transparent 72%)',
        }}
      />
      <WinterCornerDecorations variant="full" position="absolute" reducedMotion={reducedMotion} />

      {/* Minimal top overlay controls */}
      <div className="relative z-20 flex cursor-default items-center justify-between px-4 py-4 sm:px-8">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'home' })}
          className="inline-flex items-center gap-2 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#f6d27a] to-[#dfa842] text-[#1a2653] shadow-sm">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-display text-xl font-bold text-[#fffdf9]">Wishora</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={replayFullExperience}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#fffdf9]/25 bg-[#131c40]/55 px-3.5 text-xs font-medium text-[#fffdf9] backdrop-blur-sm hover:border-[#f2c264]/55"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Replay</span>
          </button>
          <button
            type="button"
            onClick={handleToggleAmbient}
            title={ambientOn ? 'Festive soundtrack on' : 'Festive soundtrack off'}
            className={`inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-xs font-medium backdrop-blur-sm transition-colors ${
              isMusicLive
                ? 'border-[#f2c264]/65 bg-[#f2c264]/20 text-[#f2c264]'
                : 'border-[#fffdf9]/25 bg-[#131c40]/55 text-[#fffdf9] hover:border-[#f2c264]/55'
            }`}
          >
            {isMusicLive ? <SoundBars active /> : <Music className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isMusicLive ? 'Music On' : 'Music Off'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#fffdf9]/25 bg-[#131c40]/55 text-[#fffdf9] backdrop-blur-sm hover:border-[#f2c264]/55"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#f2c264]" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Hanging HAPPY NEW YEAR Swallowtail Bunting */}
      <div className="relative z-20 cursor-default">
        <FestiveBunting />
      </div>

      {/* Main Keepsake Reveal Stage */}
      <div className="relative z-20 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 pb-16 pt-4 text-center sm:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
          animate={{
            opacity: revealStage >= 1 ? 1 : 0,
            y: revealStage >= 1 ? 0 : 18,
            scale: revealStage >= 1 ? 1 : 0.96,
          }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-12 -inset-y-8 rounded-full opacity-35 blur-3xl"
            style={{
              background: `radial-gradient(circle, ${theme.accentHex}, transparent 70%)`,
            }}
          />
          <p className="relative font-display text-2xl font-medium tracking-wide text-[#fffdf9] sm:text-3xl">
            Happy New Year
          </p>
          <h1
            className="font-display relative mt-1 text-7xl font-bold leading-none tracking-tight sm:text-8xl"
            style={{
              background: `linear-gradient(180deg, #FFFDF9 0%, #F2C264 56%, ${theme.accentHex} 100%)`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              filter: `drop-shadow(0 8px 28px rgba(242, 194, 100, 0.35))`,
            }}
          >
            2027
          </h1>
        </motion.div>

        {/* Warm Cream Stationery Personal Letter Card */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: revealStage >= 2 ? 1 : 0, y: revealStage >= 2 ? 0 : 16 }}
          transition={{ duration: 0.55 }}
          className="cream-card mt-8 w-full max-w-xl cursor-default rounded-[2rem] px-6 py-8 sm:px-10 sm:py-10"
        >
          <p className="text-[11px] font-bold tracking-[0.22em] text-[#c82e58]">
            A PERSONAL NEW YEAR LETTER
          </p>

          <p className="font-display mt-2 text-balance text-3xl font-bold text-[#1a244a] sm:text-4xl">
            Dear <span className="text-[#c82e58]">{wish.recipientName}</span>
          </p>

          <div
            aria-hidden="true"
            className="mx-auto my-5 h-px w-24"
            style={{
              background: 'linear-gradient(90deg, transparent, #dfa842, transparent)',
            }}
          />

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: revealStage >= 3 ? 1 : 0, y: revealStage >= 3 ? 0 : 10 }}
            transition={{ duration: 0.5 }}
          >
            <p className="mx-auto max-w-lg text-base leading-relaxed text-[#2d3657] sm:text-lg">
              “{displayMessage}”
            </p>

            {wish.senderName && (
              <div className="mt-7 border-t border-[#e4d7c1] pt-5">
                <p className="text-xs font-semibold tracking-[0.18em] text-[#555e7a]">
                  WITH WARM WISHES
                </p>
                <p className="font-display mt-1 text-2xl font-bold text-[#1a244a]">
                  {wish.senderName}
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>

        {/* Cream-Framed Real Memory Photo Keepsake (when attached) */}
        {memory?.photoDataUrl && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: revealStage >= 3 ? 1 : 0, y: revealStage >= 3 ? 0 : 18 }}
            transition={{ duration: 0.55 }}
            className="mt-8 w-full cursor-default"
          >
            <MemoryPhotoCard
              photoDataUrl={memory.photoDataUrl}
              caption={memory.caption || wish.memoryCaption}
              accentHex="#f2c264"
              reducedMotion={reducedMotion}
            />
          </motion.div>
        )}

        {/* Interactive Sky Controls */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: revealStage >= 4 ? 1 : 0, y: revealStage >= 4 ? 0 : 12 }}
          transition={{ duration: 0.45 }}
          className="mt-8 flex cursor-default flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            onClick={handleReleaseLantern}
            className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-[#f2c264]/45 bg-[#131c40]/65 px-5 py-2 text-xs font-semibold text-[#fffdf9] backdrop-blur-sm transition-colors hover:border-[#f2c264] hover:text-[#f2c264]"
          >
            <Flame className="h-4 w-4 text-[#f2c264]" />
            <span>Release Sky Lantern</span>
          </button>
          <button
            type="button"
            onClick={handleFireSalvo}
            className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-[#f2c264]/45 bg-[#131c40]/65 px-5 py-2 text-xs font-semibold text-[#fffdf9] backdrop-blur-sm transition-colors hover:border-[#f2c264] hover:text-[#f2c264]"
          >
            <Sparkles className="h-4 w-4 text-[#f2c264]" />
            <span>Firework Salute</span>
          </button>
        </motion.div>

        <p className="mt-2.5 text-xs text-[#dce2f2]/85">
          Tap anywhere in the night sky to launch your own fireworks
        </p>

        {/* Signature 4-Tile Royal Navy & Gold Countdown */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: revealStage >= 4 ? 1 : 0, y: revealStage >= 4 ? 0 : 14 }}
          transition={{ duration: 0.45 }}
          className="mt-8 w-full max-w-xl cursor-default"
        >
          <NewYearClock
            target={celebrationTarget}
            accentHex="#F2C264"
            secondaryHex="#DC436B"
            soundEnabled={soundEnabled}
            reducedMotion={reducedMotion}
            variant="compact"
            recipientName={wish.recipientName}
            onCelebrate={() => skyCanvasRef.current?.launchSalvo()}
          />
        </motion.div>

        {/* Cream Quick Friend Share Card & Primary Actions */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: revealStage >= 4 ? 1 : 0, y: revealStage >= 4 ? 0 : 14 }}
          transition={{ duration: 0.45, delay: reducedMotion ? 0 : 0.08 }}
          className="mt-8 w-full max-w-xl cursor-default"
        >
          <QuickFriendShare
            baseSlug={wish.uniqueSlug}
            currentRecipientName={wish.recipientName}
            giftBoxItem={wish.giftBoxItem}
            accentHex="#C82E58"
            compact
          />

          <div className="mx-auto mt-6 flex max-w-md flex-col items-center gap-3">
            {reactionSentKind ? (
              <div className="inline-flex min-h-11 items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-5 py-2.5 text-xs font-semibold text-emerald-100">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Reaction {reactionSentKind === 'photo' ? 'photo' : 'video'} sent — thank you!
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  wishoraAudio.stopAmbientLoop();
                  setReactionOpen(true);
                }}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#fffdf9]/30 bg-[#131c40]/60 px-5 py-2.5 text-sm font-semibold text-[#fffdf9] backdrop-blur-sm transition-colors hover:border-[#f2c264]/60 hover:bg-[#1e2c61]"
              >
                <Camera className="h-4 w-4 shrink-0 text-[#f2c264]" />
                <span>Send a Reaction (Photo / Video)</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate({ view: 'create' })}
              className="crimson-button inline-flex min-h-13 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-8 py-3 text-sm font-bold"
            >
              <span>Create Your Own Wish</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>

            <p className="text-xs text-[#dce2f2]/85">
              {theme.name} theme · {revealSteps.map((s) => getRevealStepMeta(s).shortLabel).join(' → ')} → Gift Box · Surprise:{' '}
              {wish.giftBoxItem === 'custom' && (customGift?.title || wish.customGiftTitle)
                ? customGift?.title || wish.customGiftTitle
                : getGiftBoxItemMeta(wish.giftBoxItem).shortLabel}
            </p>
            <p className="text-[11px] text-[#c7d0e8]/75">
              Camera is only used if you choose to send a reaction photo or video.
            </p>
          </div>
        </motion.div>
      </div>

      <ReactionVideoModal
        open={reactionOpen}
        wishSlug={wish.uniqueSlug}
        senderName={wish.senderName}
        recipientName={wish.recipientName}
        visitId={visitId}
        accentHex={theme.accentHex}
        onClose={() => setReactionOpen(false)}
        onSent={(kind) => setReactionSentKind(kind)}
      />
    </main>
  );
}
