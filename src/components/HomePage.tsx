import { ArrowRight, ExternalLink, Volume2, VolumeX } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { wishoraAudio } from '../lib/audio';
import { wishoraStore } from '../lib/store';
import type { AppRoute, CelebrationTarget, WishTheme } from '../types/wishora';
import { NewYearClock } from './NewYearClock';
import { QuickFriendShare } from './QuickFriendShare';
import { ThemeCanvas } from './ThemeCanvas';

const GiftBox3D = lazy(() =>
  import('./GiftBox3D').then((m) => ({ default: m.GiftBox3D }))
);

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
  const [heroBoxOpened, setHeroBoxOpened] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [homeTarget, setHomeTarget] = useState<CelebrationTarget>(() =>
    wishoraStore.getHomeTargetPreference()
  );

  const activeThemes = themes.filter((t) => t.isActive);
  const featuredTheme = activeThemes[0] ?? themes[0];

  const handleChangeHomeTarget = (next: CelebrationTarget) => {
    setHomeTarget(next);
    wishoraStore.setHomeTargetPreference(next);
  };

  const handleToggleGift = () => {
    const next = !heroBoxOpened;
    setHeroBoxOpened(next);
    if (next) {
      setBurstKey((k) => k + 1);
      wishoraAudio.playGiftOpenFanfare();
    } else {
      wishoraAudio.playSoftChime();
    }
  };

  return (
    <main className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative border-b border-white/10">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(139, 53, 255, 0.22), transparent 65%), linear-gradient(180deg, #080817 0%, #0E122B 60%, #080817 100%)',
          }}
        />
        <div className="absolute inset-0">
          <ThemeCanvas
            effectType="fireworks_gold"
            accentHex="#FFD36A"
            secondaryHex="#8B35FF"
            density="high"
            reducedMotion={reducedMotion}
            burstKey={burstKey}
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#080817]/30 via-transparent to-[#080817]"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 lg:px-8 lg:pb-20 lg:pt-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy Column */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-xs font-medium tracking-wider text-[#ffd36a]/90">
                New Year 2027 Digital Gifting
              </p>

              <h1 className="font-display mt-4 text-balance text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
                Happy New Year{' '}
                <span className="gold-foil-text block sm:inline">2027</span>
              </h1>

              <p className="font-display mt-5 text-xl font-medium text-slate-200 sm:text-2xl">
                A New Year. A New Beginning.
              </p>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
                Make someone’s New Year unforgettable with a personalized, animated wish page.
                Preview live across five luxury themes, generate a unique link for free, and share
                it anywhere with zero login needed.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'create' })}
                  className="gold-button inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-xl px-7 py-3 text-sm font-bold shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd36a]"
                >
                  <span>Create a Wish</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('designs')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex min-h-12 items-center whitespace-nowrap rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd36a]"
                >
                  Explore Designs
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'wish', slug: 'ny2027-PriyaDemo' })}
                  className="inline-flex min-h-12 items-center gap-1.5 whitespace-nowrap px-2 py-2 text-sm font-medium text-slate-300 underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#ffd36a] hover:decoration-[#ffd36a]"
                >
                  <span>View Demo Wish</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>

              {/* Experience Controls (below fold/copy, keeping top header clean) */}
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-xs text-slate-400">
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-slate-300 transition-colors hover:text-[#ffd36a]"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-[#ffd36a]" />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                  <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onToggleReducedMotion}
                  className="whitespace-nowrap font-medium text-slate-300 transition-colors hover:text-[#ffd36a]"
                >
                  {reducedMotion ? 'Motion: Reduced' : 'Motion: Full'}
                </button>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">Click or drag gift box to preview reveal</span>
              </div>
            </div>

            {/* Right Interactive 3D Gift Box Column */}
            <div className="flex flex-col items-center justify-center lg:col-span-5">
              <div className="relative h-[320px] w-full max-w-[420px] sm:h-[380px]">
                <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center rounded-2xl border border-white/10 bg-[#10152f]/40 text-xs text-slate-400">
                      Loading 3D gift box…
                    </div>
                  }
                >
                  <GiftBox3D
                    boxColor={featuredTheme?.boxBaseHex ?? '#2C184A'}
                    ribbonColor={featuredTheme?.ribbonHex ?? '#FFD36A'}
                    accentGlow="#8B35FF"
                    opened={heroBoxOpened}
                    reducedMotion={reducedMotion}
                    onClick={handleToggleGift}
                  />
                </Suspense>
              </div>
              <button
                type="button"
                onClick={handleToggleGift}
                className="mt-2 whitespace-nowrap text-xs font-medium text-[#ffd36a]/90 transition-colors hover:text-[#ffd36a]"
              >
                {heroBoxOpened ? 'Close Gift Box' : 'Tap to Open Gift Preview'}
              </button>
            </div>
          </div>

          {/* Single-row 4-column Highlights Strip below Hero */}
          <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-4">
            <div className="bg-[#0d1229] px-5 py-4">
              <p className="font-mono-tabular text-2xl font-semibold text-[#ffd36a]">
                {demoStats.publishedWishes}
              </p>
              <p className="mt-1 text-xs text-slate-400">Published wishes (demo)</p>
            </div>
            <div className="bg-[#0d1229] px-5 py-4">
              <p className="font-mono-tabular text-2xl font-semibold text-white">Free</p>
              <p className="mt-1 text-xs text-slate-400">No payment or login required</p>
            </div>
            <div className="bg-[#0d1229] px-5 py-4">
              <p className="font-mono-tabular text-2xl font-semibold text-white">
                {demoStats.activeThemes}
              </p>
              <p className="mt-1 text-xs text-slate-400">Animated themes ready</p>
            </div>
            <div className="bg-[#0d1229] px-5 py-4">
              <p className="font-mono-tabular text-2xl font-semibold text-white">
                {demoStats.totalViews}
              </p>
              <p className="mt-1 text-xs text-slate-400">Demo wish views opened</p>
            </div>
          </div>
        </div>
      </section>

      {/* Live Dual-Mode New Year 2027 Countdown / Elapsed Clock */}
      <section
        id="countdown"
        className="border-b border-white/10 bg-[#080817] py-12 sm:py-14"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <NewYearClock
            target={homeTarget}
            onChangeTarget={handleChangeHomeTarget}
            accentHex="#FFD36A"
            secondaryHex="#8B35FF"
            soundEnabled={soundEnabled}
            reducedMotion={reducedMotion}
            variant="full"
            onCelebrate={() => setBurstKey((k) => k + 1)}
          />
          <div className="mt-5">
            <QuickFriendShare
              baseSlug="ny2027-PriyaDemo"
              currentRecipientName="your friend"
              accentHex="#FFD36A"
            />
          </div>
        </div>
      </section>

      {/* Theme Gallery Showcase */}
      <section id="designs" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#ffd36a]/90">
              Curated Themes
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl text-balance">
              Choose a Wish Experience
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-slate-400">
            Every theme runs custom real-time visuals tailored to desktop and mobile screens.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-6">
          {activeThemes.map((theme, idx) => {
            const isHeroSpan = idx < 2;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onNavigate({ view: 'create', initialThemeId: theme.id })}
                className={`group relative flex h-64 flex-col justify-end overflow-hidden rounded-2xl border border-white/10 text-left transition-transform duration-200 hover:-translate-y-1 hover:border-[#ffd36a]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd36a] ${
                  isHeroSpan ? 'lg:col-span-3' : 'lg:col-span-2'
                }`}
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
                  className="absolute inset-0 bg-gradient-to-t from-[#060714]/95 via-[#060714]/45 to-transparent"
                />
                <div className="relative z-10 flex w-full items-end justify-between gap-4 p-6">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-white">
                      {theme.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-300">{theme.tagline}</p>
                  </div>
                  <span
                    className="shrink-0 whitespace-nowrap text-xs font-semibold transition-transform duration-200 group-hover:translate-x-1"
                    style={{ color: theme.accentHex }}
                  >
                    Use theme →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-white/10 bg-[#0b0e24]/70 py-16 lg:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wider text-[#ffd36a]/90">
              How It Works
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl text-balance">
              Three quick steps to a memorable surprise
            </h2>
          </div>

          <div className="mt-10 grid gap-8 border-t border-white/10 pt-10 md:grid-cols-3">
            <div>
              <p className="font-mono-tabular text-xs font-medium text-[#ffd36a]">01</p>
              <h3 className="font-display mt-2 text-xl font-semibold text-white">
                Personalize your message
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Enter the recipient’s name, your optional signature, and a note up to 200
                characters with instant character count feedback.
              </p>
            </div>

            <div>
              <p className="font-mono-tabular text-xs font-medium text-[#ffd36a]">02</p>
              <h3 className="font-display mt-2 text-xl font-semibold text-white">
                Choose theme & preview live
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Pick from five animated themes and preview the complete greeting experience before
                generating your unique link for free.
              </p>
            </div>

            <div>
              <p className="font-mono-tabular text-xs font-medium text-[#ffd36a]">03</p>
              <h3 className="font-display mt-2 text-xl font-semibold text-white">
                Share the private link
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Watch the 3D gift reveal and send the unique link over WhatsApp, Telegram, or copy
                to clipboard. Recipients open it free with zero login.
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-6 border-t border-white/10 pt-10 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-2xl font-semibold text-white">
                Ready to send someone a 2027 keepsake?
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Takes less than a minute from start to shareable link.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'create' })}
              className="gold-button inline-flex min-h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-7 py-3 text-sm font-bold"
            >
              <span>Create a Wish</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
