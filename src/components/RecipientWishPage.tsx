import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Music, RotateCcw, Video, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getGiftBoxItemMeta, normalizeGiftBoxItem } from '../catalog/giftItems';
import { getRevealStepMeta, normalizeRevealSteps } from '../catalog/revealSteps';
import { DEFAULT_PERSONAL_MESSAGE } from '../catalog/themes';
import { wishoraAudio } from '../lib/audio';
import { normalizeCelebrationTarget } from '../lib/countdown';
import { wishoraStore } from '../lib/store';
import { recordVisitorLog } from '../lib/tracking';
import type { AppRoute, Wish, WishTheme } from '../types/wishora';
import { NewYearClock } from './NewYearClock';
import { QuickFriendShare } from './QuickFriendShare';
import { ReactionVideoModal } from './ReactionVideoModal';
import { RevealSequencePlayer } from './reveal/RevealSequencePlayer';
import { ThemeCanvas } from './ThemeCanvas';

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
      revealSteps: ['envelope', 'balloons_lanterns', 'gift_box'],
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
  const [showSequence, setShowSequence] = useState<boolean>(true);
  const [sequenceKey, setSequenceKey] = useState<number>(0);
  const [ambientOn, setAmbientOn] = useState<boolean>(
    () => resolveWishWithParams(slug, themes)?.ambientMusic ?? true
  );
  const [revealStage, setRevealStage] = useState<number>(reducedMotion ? 4 : 0);
  const [burstKey, setBurstKey] = useState(0);
  const [visitId, setVisitId] = useState<string>('');
  const [reactionOpen, setReactionOpen] = useState(false);
  const [reactionSent, setReactionSent] = useState(false);
  const loggedSlugRef = useRef<string | null>(null);

  const themesRef = useRef(themes);
  themesRef.current = themes;

  useEffect(() => {
    const stored = wishoraStore.getWishBySlug(slug);
    const resolved = resolveWishWithParams(slug, themesRef.current);
    const toOverride = readQueryName('to');
    const logKey = `${slug}|${toOverride}`;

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
      setReactionSent(false);
      document.title = `Happy New Year 2027, ${resolved.recipientName} — Wishora`;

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
      document.title = 'Wish Unavailable — Wishora';
    }
    return () => {
      document.title = 'Wishora — New Year 2027 Wishes';
      wishoraAudio.stopAmbientLoop();
    };
  }, [slug]);

  // Keep ambient chime loop synced on the final wish card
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
      wishoraAudio.playFireworkPop();
    }, 220);
    const t2 = window.setTimeout(() => setRevealStage(2), 820);
    const t3 = window.setTimeout(() => setRevealStage(3), 1450);
    const t4 = window.setTimeout(() => setRevealStage(4), 2050);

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

  if (!wish || wish.status !== 'published') {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#080817] px-4 py-16 text-center">
        <div className="hairline-panel max-w-md rounded-2xl p-8">
          <h1 className="font-display text-3xl font-semibold text-white">
            {wish?.status === 'disabled' ? 'This wish is unavailable' : 'Wish link not found'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            {wish?.status === 'disabled'
              ? 'This greeting page has been disabled by the administrator.'
              : 'Please double-check the link you received, or create your own personalized New Year 2027 wish.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'create' })}
              className="gold-button inline-flex min-h-11 items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold"
            >
              <span>Create a Wish</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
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

  if (showSequence) {
    return (
      <RevealSequencePlayer
        key={sequenceKey}
        theme={theme}
        recipientName={wish.recipientName}
        revealSteps={revealSteps}
        ambientMusicDefault={wish.ambientMusic}
        giftBoxItem={wish.giftBoxItem}
        giftBoxNote={wish.giftBoxNote}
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
      className="relative flex min-h-screen flex-col overflow-hidden"
      style={{ background: theme.bgGradient }}
    >
      <div className="absolute inset-0">
        <ThemeCanvas
          effectType={theme.effectType}
          accentHex={theme.accentHex}
          secondaryHex={theme.secondaryHex}
          density="high"
          reducedMotion={reducedMotion}
          burstKey={burstKey}
        />
      </div>

      {/* Measured contrast scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#060714]/50 via-[#060714]/35 to-[#060714]/82"
      />

      {/* Minimal top overlay controls */}
      <div className="relative z-10 flex items-center justify-between px-4 py-5 sm:px-8">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'home' })}
          className="font-display gold-foil-text text-xl font-semibold"
        >
          Wishora
        </button>
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={replayFullExperience}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-black/35 px-3 text-xs font-medium text-slate-200 hover:bg-black/55"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Replay</span>
          </button>
          <button
            type="button"
            onClick={handleToggleAmbient}
            title={ambientOn ? 'Ambient chimes on' : 'Ambient chimes off'}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
              ambientOn && soundEnabled
                ? 'border-[#ffd36a]/50 bg-[#ffd36a]/15 text-[#ffd36a]'
                : 'border-white/15 bg-black/35 text-slate-200 hover:bg-black/55'
            }`}
          >
            <Music className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{ambientOn && soundEnabled ? 'Music On' : 'Music Off'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-black/35 text-slate-200 hover:bg-black/55"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#ffd36a]" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Main Choreographed Reveal */}
      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-10 text-center sm:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: revealStage >= 1 ? 1 : 0, y: revealStage >= 1 ? 0 : 18 }}
          transition={{ duration: 0.55 }}
        >
          <p className="font-display text-2xl tracking-wide text-slate-100 sm:text-3xl">
            Happy New Year
          </p>
          <h1
            className="font-display mt-1 text-7xl font-bold leading-none tracking-tight sm:text-8xl"
            style={{
              background: `linear-gradient(180deg, #FFF7DC 0%, ${theme.accentHex} 55%, ${theme.secondaryHex} 100%)`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            2027
          </h1>
        </motion.div>

        <div
          aria-hidden="true"
          className="my-7 h-px w-24 transition-opacity duration-500"
          style={{
            opacity: revealStage >= 2 ? 1 : 0,
            background: `linear-gradient(90deg, transparent, ${theme.accentHex}, transparent)`,
          }}
        />

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: revealStage >= 2 ? 1 : 0, y: revealStage >= 2 ? 0 : 14 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-display text-3xl font-medium text-white text-balance sm:text-4xl">
            Dear <span style={{ color: theme.accentHex }}>{wish.recipientName}</span>
          </p>
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: revealStage >= 3 ? 1 : 0, y: revealStage >= 3 ? 0 : 14 }}
          transition={{ duration: 0.55 }}
          className="mt-6"
        >
          <p className="mx-auto max-w-lg text-base leading-relaxed text-slate-100 sm:text-lg">
            “{displayMessage}”
          </p>

          {wish.senderName && (
            <div className="mt-7">
              <p className="text-xs tracking-wide text-slate-400">With warm wishes</p>
              <p className="font-display mt-1 text-2xl font-medium" style={{ color: theme.accentHex }}>
                {wish.senderName}
              </p>
            </div>
          )}
        </motion.div>

        {/* Live Dual-Mode New Year 2027 Countdown / Elapsed Clock */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: revealStage >= 4 ? 1 : 0, y: revealStage >= 4 ? 0 : 14 }}
          transition={{ duration: 0.45 }}
          className="mt-9 w-full max-w-xl"
        >
          <NewYearClock
            target={celebrationTarget}
            accentHex={theme.accentHex}
            secondaryHex={theme.secondaryHex}
            soundEnabled={soundEnabled}
            reducedMotion={reducedMotion}
            variant="compact"
            recipientName={wish.recipientName}
            onCelebrate={() => setBurstKey((k) => k + 1)}
          />
        </motion.div>

        {/* Share With a Friend & Create Your Own Actions */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: revealStage >= 4 ? 1 : 0, y: revealStage >= 4 ? 0 : 14 }}
          transition={{ duration: 0.45, delay: reducedMotion ? 0 : 0.08 }}
          className="mt-8 w-full max-w-xl"
        >
          <QuickFriendShare
            baseSlug={wish.uniqueSlug}
            currentRecipientName={wish.recipientName}
            giftBoxItem={wish.giftBoxItem}
            accentHex={theme.accentHex}
            compact
          />

          <div className="mx-auto mt-6 flex max-w-md flex-col items-center gap-3">
            {reactionSent ? (
              <div className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-5 py-2.5 text-xs font-semibold text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Reaction video sent — thank you!</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  wishoraAudio.stopAmbientLoop();
                  setReactionOpen(true);
                }}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/20 bg-white/[0.08] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.14]"
              >
                <Video className="h-4 w-4 shrink-0" style={{ color: theme.accentHex }} />
                <span>Send a Reaction Video (Optional)</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate({ view: 'create' })}
              className="gold-button inline-flex min-h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-7 py-3 text-sm font-bold"
            >
              <span>Create Your Own Wish</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
            <p className="text-xs text-slate-400">
              {theme.name} theme · {revealSteps.map((s) => getRevealStepMeta(s).shortLabel).join(' → ')} · Gift:{' '}
              {getGiftBoxItemMeta(wish.giftBoxItem).shortLabel}
            </p>
            <p className="text-[11px] text-slate-500">
              Camera is only used if you choose to send a reaction video.
            </p>
          </div>
        </motion.div>
      </div>

      <ReactionVideoModal
        open={reactionOpen}
        wishSlug={wish.uniqueSlug}
        recipientName={wish.recipientName}
        visitId={visitId}
        accentHex={theme.accentHex}
        onClose={() => setReactionOpen(false)}
        onSent={() => setReactionSent(true)}
      />
    </main>
  );
}
