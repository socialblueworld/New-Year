import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ExternalLink,
  Flame,
  Minus,
  Plus,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { wishoraAudio, type AudioEngineSnapshot } from '../lib/audio';
import { wishoraStore } from '../lib/store';
import type { AppRoute, CelebrationTarget, WishTheme } from '../types/wishora';
import { FestiveBunting } from './FestiveBunting';
import { NewYearClock } from './NewYearClock';
import { QuickFriendShare } from './QuickFriendShare';
import { SoundBars } from './SoundBars';
import { ThemeCanvas, type ThemeCanvasHandle } from './ThemeCanvas';

import galaHeroBackdrop from '../assets/images/gala_hero_backdrop_1798709720636.jpg';
import goldPedestalGlow from '../assets/images/gold_pedestal_glow_1798709723056.jpg';

const GiftBox3D = lazy(() =>
  import('./GiftBox3D').then((m) => ({ default: m.GiftBox3D }))
);

const GALA_HERO_BACKDROP = galaHeroBackdrop;
const GOLD_PEDESTAL_GLOW = goldPedestalGlow;

interface FaqItem {
  q: string;
  a: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'Is Wishora completely free to use?',
    a: 'Yes. Every theme, animated reveal step, 3D gift box, memory photo card, QR share poster, and festive soundtrack is 100% free with no hidden payment or checkout.',
  },
  {
    q: 'Do my friends or family need to sign up or download an app?',
    a: 'Never. Just send your private link on WhatsApp, Telegram, or via the downloadable QR card. They tap it in any phone browser, part the velvet curtains, and enjoy the full surprise immediately.',
  },
  {
    q: 'Can I attach a real photo memory inside the wish?',
    a: 'Yes. In Step 1 of creating a wish you can upload any photo with a short caption. It appears as a framed warm-cream keepsake card on your friend’s revealed wish page and expands into a full lightbox when tapped.',
  },
  {
    q: 'How does the QR code share card work?',
    a: 'Every wish includes a QR Code button right beside WhatsApp and Copy Link. It opens a scannable poster card that you can save as a PNG image, print on a physical gift tag, or share directly in group chats.',
  },
  {
    q: 'Does the camera turn on automatically for reaction videos?',
    a: 'No. Reaction videos are completely optional. The camera and microphone are only requested if a recipient taps “Send a Reaction Video” and grants permission.',
  },
  {
    q: 'Can I send wishes to friends living in different time zones?',
    a: 'Yes. You can customize the live countdown target to any midnight or special celebration date and time. When it reaches zero, fireworks launch automatically and the clock counts upward into 2027.',
  },
  {
    q: 'Does it work smoothly on phones?',
    a: 'Yes. The entire experience — from the bunting banner and interactive tap-anywhere fireworks sky to the 3D gift box and cream stationery letter — is built for crisp touch screens as well as desktop displays.',
  },
];

const CELEBRATION_IDEAS = [
  {
    title: 'Send your card before dinner.',
    body: 'Share the private link or printed QR card early so friends open their surprise together as the countdown ticks down.',
  },
  {
    title: 'Pair a memory photo with a promise.',
    body: 'Add your favorite photo from 2026 and write one short wish or plan you want to share in 2027.',
  },
  {
    title: 'Turn up the volume for the reveal.',
    body: 'The velvet curtain unlocks a festive soundtrack with booming fireworks, chimes, and drifting sky lanterns.',
  },
  {
    title: 'Launch lanterns across time zones.',
    body: 'Tap anywhere in the night sky to fire rockets together, even if you are celebrating cities apart.',
  },
  {
    title: 'Keep a QR card on the table.',
    body: 'Download the PNG poster card to display on a phone screen or slip inside a handwritten New Year envelope.',
  },
];

interface HomePageProps {
  themes: WishTheme[];
  demoStats: { publishedWishes: number; activeThemes: number; totalViews: number };
  soundEnabled: boolean;
  reducedMotion: boolean;
  onToggleSound: () => void;
  onToggleReducedMotion: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function HomePage({
  themes,
  demoStats,
  soundEnabled,
  reducedMotion,
  onToggleSound,
  onToggleReducedMotion,
  onNavigate,
}: HomePageProps) {
  const activeThemes = themes.filter((t) => t.isActive);
  const [heroBoxOpened, setHeroBoxOpened] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [studioThemeId, setStudioThemeId] = useState<string>(
    () => activeThemes[0]?.id ?? themes[0]?.id ?? ''
  );
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [homeTarget, setHomeTarget] = useState<CelebrationTarget>(() =>
    wishoraStore.getHomeTargetPreference()
  );
  const [audioState, setAudioState] = useState<AudioEngineSnapshot>(() =>
    wishoraAudio.getSnapshot()
  );
  const heroCanvasRef = useRef<ThemeCanvasHandle | null>(null);

  useEffect(() => {
    return wishoraAudio.subscribe(setAudioState);
  }, []);

  useEffect(() => {
    return () => {
      wishoraAudio.stopAmbientLoop();
    };
  }, []);

  const studioTheme =
    activeThemes.find((t) => t.id === studioThemeId) ?? activeThemes[0] ?? themes[0];

  const handleChangeHomeTarget = (next: CelebrationTarget) => {
    setHomeTarget(next);
    wishoraStore.setHomeTargetPreference(next);
  };

  const handleIgniteSound = () => {
    if (audioState.musicPlaying && soundEnabled) {
      wishoraAudio.stopAmbientLoop();
      onToggleSound();
      return;
    }
    wishoraAudio.unlock();
    if (!soundEnabled) {
      onToggleSound();
    }
    wishoraAudio.setEnabled(true, false);
    wishoraAudio.playCurtainSweep(true);
    wishoraAudio.startAmbientLoop();
    setBurstKey((k) => k + 1);
    heroCanvasRef.current?.releaseLantern();
  };

  const handleReleaseLantern = () => {
    wishoraAudio.unlock();
    if (soundEnabled && !audioState.musicPlaying) {
      wishoraAudio.startAmbientLoop();
    }
    heroCanvasRef.current?.releaseLantern();
  };

  const handleFireSalvo = () => {
    wishoraAudio.unlock();
    if (soundEnabled) {
      wishoraAudio.playFireworkBoom(1.05, true);
    }
    heroCanvasRef.current?.launchSalvo();
  };

  const handleHeroSkyClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, select')) return;
    wishoraAudio.unlock();
    if (soundEnabled && !audioState.musicPlaying) {
      wishoraAudio.startAmbientLoop();
    }
    heroCanvasRef.current?.launchFireworkAt(e.clientX, e.clientY);
  };

  const handleToggleGift = () => {
    const next = !heroBoxOpened;
    setHeroBoxOpened(next);
    wishoraAudio.unlock();
    if (next) {
      if (soundEnabled && !audioState.musicPlaying) {
        wishoraAudio.startAmbientLoop();
      }
      setBurstKey((k) => k + 1);
      wishoraAudio.playGiftOpenFanfare(true);
      heroCanvasRef.current?.releaseLantern();
    } else {
      wishoraAudio.playSoftChime();
    }
  };

  const isSoundLive = soundEnabled && audioState.musicPlaying;

  return (
    <main className="relative overflow-hidden bg-[#1a2653] text-[#fffdf9]">
      {/* 1. ROYAL NAVY HERO STAGE WITH HANGING BUNTING */}
      <section
        onClick={handleHeroSkyClick}
        className="relative cursor-crosshair bg-gradient-to-b from-[#131c40] via-[#1a2653] to-[#1a2653]"
      >
        {/* Subtle photographic starfield horizon blended softly */}
        <img
          src={GALA_HERO_BACKDROP}
          alt=""
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-32 mix-blend-screen"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 48% at 50% 8%, rgba(242, 194, 100, 0.14), transparent 64%), radial-gradient(ellipse 56% 38% at 82% 58%, rgba(200, 46, 88, 0.16), transparent 68%)',
          }}
        />

        {/* Interactive Tap-Anywhere Fireworks & Sky Lanterns Canvas */}
        <div className="absolute inset-0">
          <ThemeCanvas
            ref={heroCanvasRef}
            effectType="fireworks_gold"
            accentHex="#F2C264"
            secondaryHex="#DC436B"
            density="high"
            reducedMotion={reducedMotion}
            burstKey={burstKey}
            ambientLanterns
          />
        </div>

        {/* Hanging Festive Swallowtail Bunting */}
        <div className="relative z-10 cursor-default">
          <FestiveBunting className="pt-2" />
        </div>

        {/* Measured Navy scrim keeping typography ultra crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#131c40]/28 via-transparent to-[#1a2653]/88"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-12 pt-5 sm:px-6 lg:px-8 lg:pb-16 lg:pt-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy Column */}
            <div className="flex cursor-default flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left">
              <p className="text-xs font-semibold tracking-[0.22em] text-[#f2c264]">
                HAPPY NEW YEAR 2027 · FREE · NO LOGIN
              </p>

              <h1 className="font-display mt-3 text-balance text-5xl font-bold leading-[1.05] tracking-tight text-[#fffdf9] sm:text-6xl lg:text-7xl">
                New Year Wishes,{' '}
                <span className="gold-foil-text block sm:inline">Made Unforgettable</span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#dce2f2] sm:text-lg">
                Send a personalized greeting card with velvet curtains, booming sky fireworks, a
                3D surprise gift box, a warm cream keepsake letter, and your favorite photo —
                ready to share as a link or scannable QR card.
              </p>

              {/* Primary CTAs matching the reference rounded-full Berry-Crimson button */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'create' })}
                  className="crimson-button inline-flex min-h-13 items-center gap-2 whitespace-nowrap rounded-full px-8 py-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c264]"
                >
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>Create a Wish</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'wish', slug: 'ny2027-PriyaDemo' })}
                  className="marigold-button inline-flex min-h-13 items-center gap-2 whitespace-nowrap rounded-full px-7 py-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fffdf9]"
                >
                  <span>Open Demo Premiere</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>

              {/* Interactive Gala Stage Controls */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
                <button
                  type="button"
                  onClick={handleIgniteSound}
                  className={`inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                    isSoundLive
                      ? 'border-[#f2c264]/70 bg-[#f2c264]/20 text-[#f2c264]'
                      : 'border-[#f2c264]/45 bg-[#131c40]/60 text-[#fffdf9] hover:bg-[#223069]'
                  }`}
                >
                  {isSoundLive ? (
                    <>
                      <SoundBars active />
                      <span>Soundtrack Playing</span>
                    </>
                  ) : soundEnabled ? (
                    <>
                      <Volume2 className="h-4 w-4 text-[#f2c264]" />
                      <span>Enable Sound & Fireworks</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-4 w-4" />
                      <span>Unmute Soundtrack</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReleaseLantern}
                  className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#fffdf9]/25 bg-[#131c40]/55 px-3.5 py-2 text-xs font-medium text-[#fffdf9] transition-colors hover:border-[#f2c264]/55 hover:text-[#f2c264]"
                >
                  <Flame className="h-3.5 w-3.5 text-[#f2c264]" />
                  <span>Release Lantern</span>
                </button>

                <button
                  type="button"
                  onClick={handleFireSalvo}
                  className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#fffdf9]/25 bg-[#131c40]/55 px-3.5 py-2 text-xs font-medium text-[#fffdf9] transition-colors hover:border-[#f2c264]/55 hover:text-[#f2c264]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#f2c264]" />
                  <span>Firework Salute</span>
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#c7d0e8] lg:justify-start">
                <span>Tap anywhere in the sky to launch fireworks</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onToggleReducedMotion}
                  className="whitespace-nowrap text-[#f2c264]/90 underline decoration-[#f2c264]/35 underline-offset-4 transition-colors hover:text-[#fffdf9]"
                >
                  {reducedMotion ? 'Motion: Reduced' : 'Motion: Full'}
                </button>
              </div>
            </div>

            {/* Right Interactive 3D Gift Box on Lit Pedestal */}
            <div className="flex cursor-default flex-col items-center justify-center lg:col-span-5">
              <div className="relative flex h-[310px] w-full max-w-[400px] items-center justify-center sm:h-[360px]">
                <img
                  src={GOLD_PEDESTAL_GLOW}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute inset-0 h-full w-full rounded-full object-cover opacity-70 mix-blend-screen"
                />
                <div className="relative z-10 h-full w-full">
                  <Suspense
                    fallback={
                      <div className="flex h-full w-full items-center justify-center rounded-2xl border border-[#f2c264]/20 bg-[#131c40]/50 text-xs text-[#c7d0e8]">
                        Loading 3D gift box…
                      </div>
                    }
                  >
                    <GiftBox3D
                      boxColor={studioTheme?.boxBaseHex ?? '#20306B'}
                      ribbonColor={studioTheme?.ribbonHex ?? '#F2C264'}
                      accentGlow="#DC436B"
                      opened={heroBoxOpened}
                      reducedMotion={reducedMotion}
                      onClick={handleToggleGift}
                    />
                  </Suspense>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleGift}
                className="mt-1 whitespace-nowrap text-xs font-semibold text-[#f2c264] underline decoration-[#f2c264]/45 underline-offset-4 transition-colors hover:text-[#fffdf9]"
              >
                {heroBoxOpened ? 'Close Gift Box' : 'Tap to Unwrap Gift Preview'}
              </button>
            </div>
          </div>

          {/* Signature 4-Tile Royal Navy & Gold Countdown */}
          <div id="countdown" className="mt-12 cursor-default">
            <NewYearClock
              target={homeTarget}
              onChangeTarget={handleChangeHomeTarget}
              accentHex="#F2C264"
              secondaryHex="#DC436B"
              soundEnabled={soundEnabled}
              reducedMotion={reducedMotion}
              variant="full"
              onCelebrate={() => heroCanvasRef.current?.launchSalvo()}
            />
          </div>
        </div>
      </section>

      {/* 2. WARM CREAM INTERACTIVE CARD STUDIO SECTION (matching reference Screenshots 1–3) */}
      <section className="relative bg-gradient-to-b from-[#1a2653] from-25% via-[#1a2653] via-25% to-[#1a2653] px-4 pb-16 pt-2 sm:px-6 lg:px-8">
        <div className="cream-card mx-auto max-w-4xl rounded-[2rem] p-6 sm:p-9 lg:p-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#c82e58]">
                — CARD STYLE STUDIO
              </p>
              <h2 className="font-display mt-1.5 text-3xl font-bold text-[#1a244a] sm:text-4xl">
                Pick a look for your 2027 wish
              </h2>
            </div>
            <span className="text-xs font-medium text-[#555e7a]">
              {demoStats.activeThemes} styles · {demoStats.publishedWishes} demo wishes live
            </span>
          </div>

          {/* Circular Swatch Style Picker Buttons (matching reference Screenshots 1–2) */}
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {activeThemes.map((theme) => {
              const selected = theme.id === studioTheme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    setStudioThemeId(theme.id);
                    wishoraAudio.playSoftChime();
                  }}
                  className={`flex min-h-12 items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c82e58] ${
                    selected
                      ? 'border-[#dfa842] bg-[#fff4d8] text-[#1a244a] shadow-[0_6px_18px_-8px_rgba(223,168,66,0.55)] ring-1 ring-[#dfa842]/50'
                      : 'border-[#e4d7c1] bg-[#fffdf9] text-[#1a244a] hover:border-[#1a2653]/35 hover:bg-[#faf6ee]'
                  }`}
                >
                  <span
                    className="h-5 w-5 shrink-0 rounded-full border border-black/15 shadow-inner"
                    style={{ background: theme.bgGradient }}
                  />
                  <span className="truncate">{theme.name}</span>
                </button>
              );
            })}
          </div>

          {/* Tactile Mini Card Preview matching reference Screenshot 2 */}
          <div
            className="relative mt-6 overflow-hidden rounded-3xl border border-[#1a2653]/15 p-6 text-center shadow-[0_22px_50px_-22px_rgba(20,30,68,0.55)] sm:p-8"
            style={{ background: studioTheme.bgGradient }}
          >
            <div className="pointer-events-none absolute inset-0 opacity-75">
              <ThemeCanvas
                effectType={studioTheme.effectType}
                accentHex={studioTheme.accentHex}
                secondaryHex={studioTheme.secondaryHex}
                density="low"
                reducedMotion={reducedMotion}
              />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#131c40]/60 via-transparent to-[#131c40]/28"
            />
            <div className="relative z-10 mx-auto max-w-md">
              <p
                className="text-[11px] font-semibold tracking-[0.22em]"
                style={{ color: studioTheme.accentHex }}
              >
                LIVE PREVIEW · {studioTheme.name.toUpperCase()}
              </p>
              <h3 className="font-display mt-2 text-2xl font-bold text-[#fffdf9] sm:text-3xl">
                Happy New Year 2027
              </h3>
              <p className="mt-2 text-sm text-[#e1e6f5]">{studioTheme.tagline}</p>

              <div className="mt-5 grid grid-cols-3 gap-2.5 text-left">
                <div className="rounded-xl border border-[#f2c264]/28 bg-[#131c40]/55 p-3 backdrop-blur-sm">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#f2c264]">
                    Step 01
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#fffdf9]">Velvet Curtain</p>
                </div>
                <div className="rounded-xl border border-[#f2c264]/28 bg-[#131c40]/55 p-3 backdrop-blur-sm">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#f2c264]">
                    Step 02
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#fffdf9]">Photo & Letter</p>
                </div>
                <div className="rounded-xl border border-[#f2c264]/28 bg-[#131c40]/55 p-3 backdrop-blur-sm">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#f2c264]">
                    Step 03
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#fffdf9]">3D Gift Box</p>
                </div>
              </div>
            </div>
          </div>

          {/* Big Rounded-Full Berry Crimson Primary Action Button */}
          <div className="mt-6 flex flex-col items-center gap-2.5 text-center">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'create', initialThemeId: studioTheme.id })}
              className="crimson-button inline-flex min-h-14 w-full max-w-md items-center justify-center gap-2 rounded-full px-8 py-3.5 text-base font-bold"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>Create My Wish in {studioTheme.name}</span>
            </button>
            <p className="text-xs text-[#555e7a]">
              Free · no app · no sign-up. You get a private link, QR poster card, and interactive
              fireworks sky.
            </p>
          </div>
        </div>

        {/* Instant Quick Friend Share Cream Card */}
        <div className="mx-auto mt-6 max-w-4xl">
          <QuickFriendShare
            baseSlug="ny2027-PriyaDemo"
            currentRecipientName="your friend"
            accentHex="#C82E58"
          />
        </div>
      </section>

      {/* 3. ROYAL NAVY ALL-THEMES GALLERY */}
      <section
        id="designs"
        className="border-t border-[#f2c264]/16 bg-[#152048] px-4 py-18 sm:px-6 lg:px-8 lg:py-22"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#f2c264]">
                CURATED WORLDS
              </p>
              <h2 className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-[#fffdf9] sm:text-4xl">
                Choose a Wish Atmosphere
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#c7d0e8]">
              Every theme blends live interactive fireworks, drifting light, and a bespoke
              festive palette matched on both the website and wish page.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {activeThemes.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onNavigate({ view: 'create', initialThemeId: theme.id })}
                  className="group relative flex h-64 flex-col justify-end overflow-hidden rounded-3xl border border-[#f2c264]/24 text-left shadow-[0_20px_50px_-24px_rgba(8,14,38,0.85)] transition-all duration-300 hover:-translate-y-1 hover:border-[#f2c264]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c264]"
                  style={{ background: theme.bgGradient }}
                >
                  <div className="absolute inset-0">
                    <ThemeCanvas
                      effectType={theme.effectType}
                      accentHex={theme.accentHex}
                      secondaryHex={theme.secondaryHex}
                      density="low"
                      reducedMotion={reducedMotion}
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 ${
                      theme.effectType === 'winter_snow'
                        ? 'bg-gradient-to-t from-[#0d1f3a]/85 via-[#0d1f3a]/18 to-transparent'
                        : 'bg-gradient-to-t from-[#131c40]/92 via-[#131c40]/34 to-transparent'
                    }`}
                  />
                  <div className="relative z-10 flex w-full items-end justify-between gap-4 p-6">
                    <div>
                      <h3 className="font-display text-2xl font-bold text-[#fffdf9]">
                        {theme.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#dce2f2]">{theme.tagline}</p>
                    </div>
                    <span
                      className="shrink-0 whitespace-nowrap text-xs font-semibold transition-transform duration-200 group-hover:translate-x-1"
                      style={{ color: theme.accentHex }}
                    >
                      Use style →
                    </span>
                  </div>
                </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WARM CREAM EDITORIAL GUIDE & HOW IT WORKS (matching Screenshot 4) */}
      <section
        id="how-it-works"
        className="bg-[#faf3e7] px-4 py-18 text-[#1a244a] sm:px-6 lg:px-8 lg:py-22"
      >
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#c82e58]">— HOW IT WORKS</p>
          <h2 className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-[#1a244a] sm:text-5xl">
            How to celebrate New Year with friends
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#555e7a]">
            You do not need a big party or an app download. A memorable 2027 greeting comes down
            to a few thoughtful moments you share together:
          </p>

          <ul className="mt-8 space-y-5">
            {CELEBRATION_IDEAS.map((idea) => (
              <li key={idea.title} className="flex items-start gap-3.5 text-base leading-relaxed">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#dfa842]"
                />
                <p className="text-[#2f3959]">
                  <strong className="font-semibold text-[#1a244a]">{idea.title}</strong>{' '}
                  {idea.body}
                </p>
              </li>
            ))}
          </ul>

          {/* Clean 3-column summary row */}
          <div className="mt-12 grid gap-6 border-t border-[#e4d7c1] pt-10 md:grid-cols-3">
            <div className="rounded-2xl border border-[#e4d7c1] bg-[#fffdf9] p-5">
              <p className="font-mono-tabular text-xs font-bold text-[#c82e58]">01</p>
              <h3 className="font-display mt-1.5 text-xl font-bold text-[#1a244a]">
                Write & attach photo
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#555e7a]">
                Personalize their name, warm note, and an optional keepsake photo framed in cream
                paper.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e4d7c1] bg-[#fffdf9] p-5">
              <p className="font-mono-tabular text-xs font-bold text-[#c82e58]">02</p>
              <h3 className="font-display mt-1.5 text-xl font-bold text-[#1a244a]">
                Pick 3 surprises & gift
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#555e7a]">
                Combine velvet curtains, envelopes, sky lanterns, and a 3D gift box containing a
                special keepsake.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e4d7c1] bg-[#fffdf9] p-5">
              <p className="font-mono-tabular text-xs font-bold text-[#c82e58]">03</p>
              <h3 className="font-display mt-1.5 text-xl font-bold text-[#1a244a]">
                Share link or QR card
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#555e7a]">
                Send straight to WhatsApp or Telegram, or download a royal navy QR poster card to
                share anywhere.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WARM CREAM FAQ ACCORDION SECTION (matching Screenshot 5) */}
      <section
        id="faq"
        className="border-t border-[#e4d7c1] bg-[#f4ebdc] px-4 py-18 text-[#1a244a] sm:px-6 lg:px-8 lg:py-22"
      >
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#c82e58]">— FAQ</p>
          <h2 className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-[#1a244a] sm:text-5xl">
            Wishora: common questions
          </h2>

          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-[#e4d7c1] bg-[#fffdf9] shadow-[0_6px_18px_-14px_rgba(26,38,83,0.22)] transition-colors"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className="font-display text-lg font-bold text-[#1a244a] sm:text-xl">
                      {item.q}
                    </span>
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#c82e58] transition-colors hover:bg-[#c82e58]/10"
                      aria-hidden="true"
                    >
                      {isOpen ? <Minus className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <p className="border-t border-[#efe5d3] px-5 pb-5 pt-3.5 text-sm leading-relaxed text-[#555e7a] sm:px-6">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. ROYAL NAVY FINAL CTA STRIP (matching Screenshot 6) */}
      <section className="relative overflow-hidden bg-[#1a2653] px-4 py-20 text-center sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 58% at 50% 45%, rgba(242, 194, 100, 0.14), transparent 68%)',
          }}
        />
        <div className="relative z-10 mx-auto max-w-2xl">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#f2c264]/50 bg-[#131c40] shadow-[0_12px_30px_-10px_rgba(242,194,100,0.3)]">
            <Sparkles className="h-7 w-7 text-[#f2c264]" />
          </div>
          <h2 className="font-display mt-6 text-balance text-4xl font-bold tracking-tight text-[#fffdf9] sm:text-5xl">
            Your 2027 surprise is waiting
          </h2>
          <p className="mt-3 text-base text-[#dce2f2]">
            Send the link before midnight — takes less than a minute from start to shareable card
            and QR poster.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'create' })}
              className="crimson-button inline-flex min-h-14 items-center justify-center gap-2 whitespace-nowrap rounded-full px-10 py-3.5 text-base font-bold"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>Make my New Year wish</span>
            </button>
            <p className="text-xs text-[#c7d0e8]">
              Free · no app · no sign-up · {demoStats.totalViews} demo wish views opened
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
