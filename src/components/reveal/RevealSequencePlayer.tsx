import { AnimatePresence, motion } from 'framer-motion';
import { Music, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { getRevealStepMeta } from '../../catalog/revealSteps';
import { wishoraAudio } from '../../lib/audio';
import type {
  GiftBoxItemType,
  GiftSoundPreset,
  RevealStepSequence,
  WishTheme,
} from '../../types/wishora';
import { ThemeCanvas, type ThemeCanvasHandle } from '../ThemeCanvas';
import { SoundBars } from '../SoundBars';
import { WinterCornerDecorations } from '../WinterCornerDecorations';
import { GiftBoxItemPop } from './GiftBoxItemPop';
import { OpeningCurtain } from './OpeningCurtain';
import {
  BalloonsLanternsReveal,
  CountdownFireworksReveal,
  CutRibbonReveal,
  EnvelopeReveal,
  WinterSnowGlobeReveal,
} from './RevealObjects';
import { YearTransition2027 } from './YearTransition2027';

const GiftBox3D = lazy(() =>
  import('../GiftBox3D').then((m) => ({ default: m.GiftBox3D }))
);

interface RevealSequencePlayerProps {
  theme: WishTheme;
  recipientName: string;
  senderName?: string | null;
  revealSteps: RevealStepSequence;
  ambientMusicDefault: boolean;
  giftBoxItem?: GiftBoxItemType;
  giftBoxNote?: string;
  giftSoundPreset?: GiftSoundPreset;
  customGiftTitle?: string;
  customGiftImageUrl?: string;
  customGiftAudioUrl?: string;
  envelopeMessage?: string;
  soundEnabled: boolean;
  reducedMotion: boolean;
  onToggleSound: () => void;
  onFinish: () => void;
  ambientOn?: boolean;
  onToggleAmbient?: () => void;
  isPreview?: boolean;
  onClosePreview?: () => void;
}

export function RevealSequencePlayer({
  theme,
  recipientName,
  senderName,
  revealSteps,
  ambientMusicDefault,
  giftBoxItem = 'crackers',
  giftBoxNote = '',
  giftSoundPreset,
  customGiftTitle = '',
  customGiftImageUrl = '',
  customGiftAudioUrl = '',
  envelopeMessage = '',
  soundEnabled,
  reducedMotion,
  onToggleSound,
  onFinish,
  ambientOn: controlledAmbientOn,
  onToggleAmbient,
  isPreview = false,
  onClosePreview,
}: RevealSequencePlayerProps) {
  // 'intro' -> 0 -> 1 -> 2 -> 'gift' -> 'transition' -> finish
  const [stage, setStage] = useState<'intro' | 0 | 1 | 2 | 'gift' | 'transition'>('intro');
  const [giftOpened, setGiftOpened] = useState(false);
  const [showGiftItem, setShowGiftItem] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [localAmbientOn, setLocalAmbientOn] = useState(ambientMusicDefault);
  const giftTimerRef = useRef<number | null>(null);
  const giftAdvanceRef = useRef<number | null>(null);
  const canvasRef = useRef<ThemeCanvasHandle | null>(null);

  const ambientOn = controlledAmbientOn ?? localAmbientOn;
  const handleToggleAmbient = () => {
    if (onToggleAmbient) {
      onToggleAmbient();
    } else {
      setLocalAmbientOn((prev) => !prev);
    }
  };

  const triggerBurst = useCallback(() => {
    setBurstKey((k) => k + 1);
  }, []);

  // Start/stop ambient loop across intro & active sequence stages
  useEffect(() => {
    if (stage !== 'intro' && soundEnabled && ambientOn) {
      wishoraAudio.startAmbientLoop();
    } else {
      wishoraAudio.stopAmbientLoop();
    }
  }, [stage, soundEnabled, ambientOn]);

  // Stop ambient loop when closing preview overlay
  useEffect(() => {
    if (!isPreview) return;
    return () => {
      wishoraAudio.stopAmbientLoop();
    };
  }, [isPreview]);

  const clearGiftTimers = useCallback(() => {
    if (giftTimerRef.current !== null) {
      window.clearTimeout(giftTimerRef.current);
      giftTimerRef.current = null;
    }
    if (giftAdvanceRef.current !== null) {
      window.clearTimeout(giftAdvanceRef.current);
      giftAdvanceRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearGiftTimers();
      wishoraAudio.stopCustomAudio();
    };
  }, [clearGiftTimers]);

  useEffect(() => {
    clearGiftTimers();
    wishoraAudio.stopCustomAudio();
    setGiftOpened(false);
    setShowGiftItem(false);
  }, [stage, clearGiftTimers]);

  const handleCurtainEnter = (withSound: boolean) => {
    if (withSound) {
      wishoraAudio.unlock();
      if (!soundEnabled) {
        onToggleSound();
      }
      wishoraAudio.setEnabled(true, false);
      if (ambientOn) {
        wishoraAudio.startAmbientLoop();
      }
    } else if (soundEnabled) {
      onToggleSound();
      wishoraAudio.setEnabled(false, false);
    }
    setStage(0);
    triggerBurst();
  };

  const handleStepComplete = useCallback(() => {
    clearGiftTimers();
    if (stage === 0) {
      setStage(1);
    } else if (stage === 1) {
      setStage(2);
    } else if (stage === 2) {
      setStage('gift');
    } else {
      setStage('transition');
    }
  }, [stage, clearGiftTimers]);

  const handleGiftTap = () => {
    if (giftOpened) return;
    setGiftOpened(true);
    wishoraAudio.playSoftChime(true);
    triggerBurst();

    giftTimerRef.current = window.setTimeout(() => {
      setShowGiftItem(true);
      wishoraAudio.playGiftBoxSound(giftBoxItem, {
        customAudioUrl: customGiftAudioUrl,
        preset: giftSoundPreset,
        force: true,
      });
      triggerBurst();
    }, reducedMotion ? 100 : 480);

    giftAdvanceRef.current = window.setTimeout(() => {
      handleStepComplete();
    }, reducedMotion ? 2600 : giftBoxItem === 'custom' && customGiftAudioUrl ? 5600 : 4800);
  };

  // Dedicated 6-second dreamy Goodbye 2026 -> Hello 2027 cinematic transition
  if (stage === 'transition') {
    return (
      <YearTransition2027
        theme={theme}
        recipientName={recipientName}
        soundEnabled={soundEnabled}
        reducedMotion={reducedMotion}
        onToggleSound={onToggleSound}
        onComplete={onFinish}
      />
    );
  }

  const stepsSummaryText = `Step 1: ${getRevealStepMeta(revealSteps[0]).shortLabel} · Step 2: ${getRevealStepMeta(revealSteps[1]).shortLabel} · Step 3: ${getRevealStepMeta(revealSteps[2]).shortLabel} · Gift Box`;

  if (stage === 'intro') {
    return (
      <OpeningCurtain
        recipientName={recipientName}
        senderName={senderName}
        accentHex={theme.accentHex}
        stepsSummary={stepsSummaryText}
        reducedMotion={reducedMotion}
        onEnter={handleCurtainEnter}
      />
    );
  }

  const isGiftStage = stage === 'gift';
  const activeStepType = isGiftStage ? null : revealSteps[stage];
  const activeMeta = activeStepType ? getRevealStepMeta(activeStepType) : null;
  const stageIndex = isGiftStage ? 3 : stage;

  const handleStageSkyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, select, canvas')) return;
    canvasRef.current?.launchFireworkAt(e.clientX, e.clientY);
  };

  return (
    <div
      onClick={handleStageSkyClick}
      className="relative flex min-h-screen w-full flex-col overflow-hidden"
      style={{ background: theme.bgGradient }}
    >
      <div className="absolute inset-0">
        <ThemeCanvas
          ref={canvasRef}
          effectType={theme.effectType}
          accentHex={theme.accentHex}
          secondaryHex={theme.secondaryHex}
          density="high"
          reducedMotion={reducedMotion}
          burstKey={burstKey}
          ambientLanterns
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#131c40]/28 via-[#1a2653]/14 to-[#131c40]/58"
      />
      {/* Extra festive multi-color aurora & winter glow framing the surprise stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-65"
        style={{
          background:
            'radial-gradient(ellipse 52% 42% at 18% 22%, rgba(125,211,252,0.22), transparent 68%), radial-gradient(ellipse 48% 40% at 84% 24%, rgba(220,67,107,0.20), transparent 68%), radial-gradient(ellipse 58% 42% at 50% 82%, rgba(45,212,191,0.16), transparent 72%)',
        }}
      />
      <WinterCornerDecorations variant="full" position="absolute" reducedMotion={reducedMotion} />

      {/* Top Overlay Bar */}
      <div className="relative z-20 flex items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <span className="font-display gold-foil-text text-xl font-semibold">
          {isPreview ? 'Preview Mode' : 'Wishora'}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAmbient}
            title={ambientOn ? 'Festive soundtrack on' : 'Festive soundtrack off'}
            className={`inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-xs font-medium backdrop-blur-sm transition-colors ${
              ambientOn && soundEnabled
                ? 'border-[#f2c264]/60 bg-[#f2c264]/20 text-[#f2c264]'
                : 'border-[#fffdf9]/25 bg-[#131c40]/55 text-[#fffdf9] hover:border-[#f2c264]/55'
            }`}
          >
            {ambientOn && soundEnabled ? (
              <SoundBars active />
            ) : (
              <Music className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">{ambientOn && soundEnabled ? 'Music On' : 'Music Off'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#fffdf9]/25 bg-[#131c40]/55 text-[#fffdf9] backdrop-blur-sm hover:border-[#f2c264]/55"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#f2c264]" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => (isPreview && onClosePreview ? onClosePreview() : onFinish())}
            className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-black/35 px-3 text-xs font-medium text-slate-200 hover:bg-black/55"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>{isPreview ? 'Exit Preview' : 'Skip'}</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-5 pb-12 pt-4 text-center">
        <AnimatePresence mode="wait">
          {(
            <motion.div
              key={`stage-${stage}-${activeStepType ?? 'gift'}`}
              initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -18, scale: 0.97 }}
              transition={{ duration: 0.3 }}
              className="flex w-full flex-col items-center"
            >
              {/* Clean multi-color festive progress indicator: 3 pre-reveal surprises + default 3D Gift Box */}
              <div className="mb-6 flex items-center gap-2.5 rounded-full border border-[#f2c264]/28 bg-[#131c40]/58 px-4 py-2 backdrop-blur-sm">
                {[0, 1, 2, 3].map((idx) => {
                  const barColors = ['#F2C264', '#7DD3FC', '#E04B73', '#2DD4BF'];
                  return (
                    <div
                      key={idx}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === stageIndex
                          ? 'w-10'
                          : idx < stageIndex
                            ? 'w-6 opacity-85'
                            : 'w-6 bg-white/20'
                      }`}
                      style={
                        idx <= stageIndex
                          ? { backgroundColor: barColors[idx] ?? theme.accentHex }
                          : undefined
                      }
                    />
                  );
                })}
                <span className="ml-2 font-mono-tabular text-xs font-semibold text-[#fffdf9]">
                  {stageIndex + 1} / 4
                </span>
              </div>

              <h2 className="font-display text-3xl font-bold tracking-tight text-[#fffdf9] drop-shadow-[0_4px_16px_rgba(8,14,38,0.55)] sm:text-4xl">
                {isGiftStage ? '3D Gift Box Surprise' : activeMeta?.name}
              </h2>
              <p className="mb-7 mt-1.5 max-w-md text-sm text-[#e0e8ff]">
                {isGiftStage
                  ? 'Tap the gift box to unwrap your personalized surprise'
                  : activeMeta?.prompt}
              </p>

              {/* Render chosen interactive object */}
              <div className="flex min-h-[290px] w-full items-center justify-center">
                {activeStepType === 'envelope' && (
                  <EnvelopeReveal
                    theme={theme}
                    recipientName={recipientName}
                    senderName={senderName}
                    envelopeMessage={envelopeMessage}
                    reducedMotion={reducedMotion}
                    onBurst={triggerBurst}
                    onComplete={handleStepComplete}
                  />
                )}
                {activeStepType === 'balloons_lanterns' && (
                  <BalloonsLanternsReveal
                    theme={theme}
                    recipientName={recipientName}
                    reducedMotion={reducedMotion}
                    onBurst={triggerBurst}
                    onComplete={handleStepComplete}
                  />
                )}
                {activeStepType === 'countdown_fireworks' && (
                  <CountdownFireworksReveal
                    theme={theme}
                    recipientName={recipientName}
                    reducedMotion={reducedMotion}
                    onBurst={triggerBurst}
                    onComplete={handleStepComplete}
                  />
                )}
                {activeStepType === 'cut_ribbon' && (
                  <CutRibbonReveal
                    theme={theme}
                    recipientName={recipientName}
                    reducedMotion={reducedMotion}
                    onBurst={triggerBurst}
                    onComplete={handleStepComplete}
                  />
                )}
                {activeStepType === 'winter_snowglobe' && (
                  <WinterSnowGlobeReveal
                    theme={theme}
                    recipientName={recipientName}
                    reducedMotion={reducedMotion}
                    onBurst={triggerBurst}
                    onComplete={handleStepComplete}
                  />
                )}
                {isGiftStage && (
                  <div className="relative flex w-full flex-col items-center">
                    <div className="relative flex min-h-[280px] w-full items-center justify-center">
                      <div
                        className={`h-64 w-64 transition-all duration-500 sm:h-72 sm:w-72 ${
                          showGiftItem ? 'translate-y-16 scale-75 opacity-45' : ''
                        }`}
                      >
                        <Suspense
                          fallback={
                            <div className="flex h-full items-center justify-center text-xs text-slate-400">
                              Loading 3D gift box…
                            </div>
                          }
                        >
                          <GiftBox3D
                            boxColor={theme.boxBaseHex}
                            ribbonColor={theme.ribbonHex}
                            accentGlow={theme.accentHex}
                            opened={giftOpened}
                            interactive={!giftOpened}
                            reducedMotion={reducedMotion}
                            onClick={handleGiftTap}
                          />
                        </Suspense>
                      </div>

                      {showGiftItem && (
                        <div className="absolute inset-x-0 top-0 z-20 flex justify-center px-2">
                          <GiftBoxItemPop
                            item={giftBoxItem}
                            note={giftBoxNote}
                            accentHex={theme.accentHex}
                            secondaryHex={theme.secondaryHex}
                            customTitle={customGiftTitle}
                            customImageUrl={customGiftImageUrl}
                            customAudioUrl={customGiftAudioUrl}
                            soundPreset={giftSoundPreset}
                            reducedMotion={reducedMotion}
                            onContinue={handleStepComplete}
                          />
                        </div>
                      )}
                    </div>
                    {!showGiftItem && (
                      <button
                        type="button"
                        onClick={handleGiftTap}
                        disabled={giftOpened}
                        className="mt-2 whitespace-nowrap text-xs font-medium text-[#ffd36a] hover:underline disabled:opacity-70"
                      >
                        {giftOpened ? 'Unwrapping your surprise…' : 'Tap to Open Gift Box'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
