import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Music, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { getRevealStepMeta } from '../../catalog/revealSteps';
import { wishoraAudio } from '../../lib/audio';
import type { GiftBoxItemType, RevealStepSequence, WishTheme } from '../../types/wishora';
import { ThemeCanvas } from '../ThemeCanvas';
import { GiftBoxItemPop } from './GiftBoxItemPop';
import {
  BalloonsLanternsReveal,
  CountdownFireworksReveal,
  CutRibbonReveal,
  EnvelopeReveal,
  ScratchFoilReveal,
} from './RevealObjects';
import { YearTransition2027 } from './YearTransition2027';

const GiftBox3D = lazy(() =>
  import('../GiftBox3D').then((m) => ({ default: m.GiftBox3D }))
);

interface RevealSequencePlayerProps {
  theme: WishTheme;
  recipientName: string;
  revealSteps: RevealStepSequence;
  ambientMusicDefault: boolean;
  giftBoxItem?: GiftBoxItemType;
  giftBoxNote?: string;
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
  revealSteps,
  ambientMusicDefault,
  giftBoxItem = 'message_scroll',
  giftBoxNote = '',
  soundEnabled,
  reducedMotion,
  onToggleSound,
  onFinish,
  ambientOn: controlledAmbientOn,
  onToggleAmbient,
  isPreview = false,
  onClosePreview,
}: RevealSequencePlayerProps) {
  // 'intro' -> 0 -> 1 -> 2 -> 'transition' -> finish
  const [stage, setStage] = useState<'intro' | 0 | 1 | 2 | 'transition'>('intro');
  const [giftOpened, setGiftOpened] = useState(false);
  const [showGiftItem, setShowGiftItem] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [localAmbientOn, setLocalAmbientOn] = useState(ambientMusicDefault);
  const giftTimerRef = useRef<number | null>(null);
  const giftAdvanceRef = useRef<number | null>(null);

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
    return () => clearGiftTimers();
  }, [clearGiftTimers]);

  useEffect(() => {
    clearGiftTimers();
    setGiftOpened(false);
    setShowGiftItem(false);
  }, [stage, clearGiftTimers]);

  const handleBegin = () => {
    wishoraAudio.unlock();
    if (!soundEnabled) {
      onToggleSound();
      wishoraAudio.setEnabled(true, false);
    }
    wishoraAudio.playSoftChime();
    if (ambientOn) {
      wishoraAudio.startAmbientLoop();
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
    } else {
      setStage('transition');
    }
  }, [stage, clearGiftTimers]);

  const handleGiftTap = () => {
    if (giftOpened) return;
    setGiftOpened(true);
    wishoraAudio.playGiftOpenFanfare();
    triggerBurst();

    giftTimerRef.current = window.setTimeout(() => {
      setShowGiftItem(true);
      wishoraAudio.playSoftChime();
      triggerBurst();
    }, reducedMotion ? 100 : 480);

    giftAdvanceRef.current = window.setTimeout(() => {
      handleStepComplete();
    }, reducedMotion ? 2200 : 4200);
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

  const activeStepType = stage === 'intro' ? null : revealSteps[stage];
  const activeMeta = activeStepType ? getRevealStepMeta(activeStepType) : null;

  return (
    <div
      className="relative flex min-h-screen w-full flex-col overflow-hidden"
      style={{ background: theme.bgGradient }}
    >
      <div className="absolute inset-0">
        <ThemeCanvas
          effectType={theme.effectType}
          accentHex={theme.accentHex}
          secondaryHex={theme.secondaryHex}
          density="medium"
          reducedMotion={reducedMotion}
          burstKey={burstKey}
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#060714]/55 via-[#060714]/40 to-[#060714]/80"
      />

      {/* Top Overlay Bar */}
      <div className="relative z-20 flex items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <span className="font-display gold-foil-text text-xl font-semibold">
          {isPreview ? 'Preview Mode' : 'Wishora'}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAmbient}
            title={ambientOn ? 'Ambient chimes on' : 'Ambient chimes off'}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
              ambientOn && soundEnabled
                ? 'border-[#ffd36a]/50 bg-[#ffd36a]/15 text-[#ffd36a]'
                : 'border-white/15 bg-black/35 text-slate-300 hover:bg-black/55'
            }`}
          >
            <Music className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{ambientOn && soundEnabled ? 'Music On' : 'Music Off'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-black/35 text-slate-200 hover:bg-black/55"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#ffd36a]" />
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
          {stage === 'intro' ? (
            <motion.div
              key="intro"
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -14 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col items-center"
            >
              <p className="text-xs font-medium tracking-widest text-[#ffd36a]/90">
                New Year 2027 Surprise
              </p>
              <h1 className="font-display mt-4 text-balance text-4xl font-semibold leading-tight text-white sm:text-5xl">
                A special wish for{' '}
                <span style={{ color: theme.accentHex }}>{recipientName}</span>
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
                Complete 3 quick surprises to unwrap your personalized New Year 2027 message.
                Sound effects play best with volume turned up.
              </p>

              <button
                type="button"
                onClick={handleBegin}
                className="gold-button mt-9 inline-flex min-h-14 items-center gap-2.5 whitespace-nowrap rounded-2xl px-9 py-3.5 text-base font-bold shadow-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd36a]"
              >
                <span>Tap to Begin</span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </button>

              <p className="mt-4 text-xs text-slate-400">
                Step 1: {getRevealStepMeta(revealSteps[0]).shortLabel} · Step 2:{' '}
                {getRevealStepMeta(revealSteps[1]).shortLabel} · Step 3:{' '}
                {getRevealStepMeta(revealSteps[2]).shortLabel}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={`stage-${stage}-${activeStepType}`}
              initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -18, scale: 0.97 }}
              transition={{ duration: 0.3 }}
              className="flex w-full flex-col items-center"
            >
              {/* Clean progress indicator */}
              <div className="mb-6 flex items-center gap-2.5">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === stage
                        ? 'w-10'
                        : idx < stage
                          ? 'w-6 opacity-80'
                          : 'w-6 bg-white/20'
                    }`}
                    style={
                      idx <= stage ? { backgroundColor: theme.accentHex } : undefined
                    }
                  />
                ))}
                <span className="ml-2 font-mono-tabular text-xs text-slate-300">
                  {stage + 1} / 3
                </span>
              </div>

              <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                {activeMeta?.name}
              </h2>
              <p className="mb-7 mt-1.5 text-sm text-slate-300">{activeMeta?.prompt}</p>

              {/* Render chosen interactive object */}
              <div className="flex min-h-[290px] w-full items-center justify-center">
                {activeStepType === 'envelope' && (
                  <EnvelopeReveal
                    theme={theme}
                    recipientName={recipientName}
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
                {activeStepType === 'scratch_foil' && (
                  <ScratchFoilReveal
                    theme={theme}
                    recipientName={recipientName}
                    reducedMotion={reducedMotion}
                    onBurst={triggerBurst}
                    onComplete={handleStepComplete}
                  />
                )}
                {activeStepType === 'gift_box' && (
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
