import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { wishoraAudio } from '../lib/audio';
import {
  CELEBRATION_PRESETS,
  computeClockSnapshot,
  DEFAULT_CELEBRATION_TARGET,
  formatElapsedSentence,
  formatTargetSummary,
  fromDatetimeLocalValue,
  getActivePresetId,
  getCountdownProgress,
  getMilestoneLabel,
  normalizeCelebrationTarget,
  padTwo,
  toDatetimeLocalValue,
} from '../lib/countdown';
import type { CelebrationTarget } from '../types/wishora';
import { ConfettiBurst } from './ConfettiBurst';

interface NewYearClockProps {
  target: CelebrationTarget;
  onChangeTarget?: (next: CelebrationTarget) => void;
  accentHex?: string;
  secondaryHex?: string;
  soundEnabled?: boolean;
  reducedMotion?: boolean;
  variant?: 'full' | 'compact';
  recipientName?: string;
  onCelebrate?: () => void;
}

export function NewYearClock({
  target,
  onChangeTarget,
  accentHex = '#FFD36A',
  secondaryHex = '#8B35FF',
  soundEnabled = false,
  reducedMotion = false,
  variant = 'full',
  recipientName,
  onCelebrate,
}: NewYearClockProps) {
  const normalizedTarget = useMemo(() => normalizeCelebrationTarget(target), [target]);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [confettiKey, setConfettiKey] = useState(0);
  const [justCelebrated, setJustCelebrated] = useState(false);

  // Target customizer state (only rendered when onChangeTarget is provided)
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [customDateInput, setCustomDateInput] = useState(() =>
    toDatetimeLocalValue(normalizedTarget)
  );
  const [inputError, setInputError] = useState('');

  const snapshot = useMemo(
    () => computeClockSnapshot(normalizedTarget, nowMs),
    [normalizedTarget, nowMs]
  );

  // Guard so zero-crossing confetti + chime fires exactly once per target
  const prevDirectionRef = useRef<'countdown' | 'elapsed'>(snapshot.direction);
  const lastFiredTargetRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current !== null) clearTimeout(bannerTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setCustomDateInput(toDatetimeLocalValue(normalizedTarget));
  }, [normalizedTarget]);

  const triggerCelebration = useCallback(() => {
    setConfettiKey((k) => k + 1);
    setJustCelebrated(true);
    if (soundEnabled) {
      wishoraAudio.playMidnightChime(false);
    }
    onCelebrate?.();
    if (bannerTimerRef.current !== null) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => {
      setJustCelebrated(false);
    }, 6500);
  }, [soundEnabled, onCelebrate]);

  // Automatically convert countdown -> elapsed and celebrate when hitting zero
  useEffect(() => {
    const prev = prevDirectionRef.current;
    prevDirectionRef.current = snapshot.direction;
    if (
      prev === 'countdown' &&
      snapshot.direction === 'elapsed' &&
      lastFiredTargetRef.current !== snapshot.targetMs
    ) {
      lastFiredTargetRef.current = snapshot.targetMs;
      triggerCelebration();
    }
  }, [snapshot.direction, snapshot.targetMs, triggerCelebration]);

  const handleApplyCustomDate = () => {
    if (!onChangeTarget) return;
    const parsed = fromDatetimeLocalValue(customDateInput);
    if (!parsed) {
      setInputError('Please pick a valid date and time.');
      return;
    }
    setInputError('');
    onChangeTarget(parsed);
    lastFiredTargetRef.current = null;
    setCustomizerOpen(false);
  };

  const handleSelectPreset = (presetTarget: CelebrationTarget) => {
    if (!onChangeTarget) return;
    setInputError('');
    onChangeTarget(presetTarget);
    lastFiredTargetRef.current = null;
  };

  const handleResetDefault = () => {
    if (!onChangeTarget) return;
    setInputError('');
    onChangeTarget({ ...DEFAULT_CELEBRATION_TARGET });
    lastFiredTargetRef.current = null;
  };

  const isCompact = variant === 'compact';
  const activePresetId = getActivePresetId(normalizedTarget);
  const isElapsed = snapshot.direction === 'elapsed';
  const progress = getCountdownProgress(normalizedTarget, nowMs);
  const isCustomNonNewYear =
    normalizedTarget.mode === 'custom' &&
    Boolean(normalizedTarget.customIso && !normalizedTarget.customIso.startsWith('2027-01-01'));

  const unitItems = [
    { key: 'days', label: 'Days', value: padTwo(snapshot.parts.days) },
    { key: 'hours', label: 'Hours', value: padTwo(snapshot.parts.hours) },
    { key: 'minutes', label: 'Minutes', value: padTwo(snapshot.parts.minutes) },
    { key: 'seconds', label: 'Seconds', value: padTwo(snapshot.parts.seconds) },
  ];

  const headingText = isElapsed
    ? justCelebrated
      ? 'Welcome to 2027!'
      : 'Time Spent in 2027'
    : isCustomNonNewYear
      ? 'Countdown to Celebration'
      : 'Counting Down to 2027';

  const statusLine = formatTargetSummary(normalizedTarget);
  const elapsedMessage = formatElapsedSentence(snapshot.parts, !isCustomNonNewYear);
  const personalizedElapsedMessage = recipientName
    ? `Congratulations, ${recipientName}! ${elapsedMessage.replace(/^Congratulations!\s*/, '')}`
    : elapsedMessage;

  return (
    <div
      className={
        isCompact
          ? 'relative w-full rounded-2xl border border-white/15 bg-[#060714]/55 px-4 py-5 sm:px-6 sm:py-6'
          : 'relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d1229] p-5 sm:p-8'
      }
    >
      {/* Celebratory Confetti Overlay (fires automatically when countdown hits zero) */}
      <ConfettiBurst
        burstKey={confettiKey}
        accentHex={accentHex}
        secondaryHex={secondaryHex}
        reducedMotion={reducedMotion}
        fullscreen
      />

      {/* Subtle ambient glow behind the clock */}
      {!isCompact && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[640px] max-w-full -translate-x-1/2 rounded-full opacity-20 blur-3xl"
          style={{
            background: isElapsed
              ? `radial-gradient(circle, ${accentHex}, transparent 70%)`
              : `radial-gradient(circle, ${secondaryHex}, transparent 70%)`,
          }}
        />
      )}

      <div className="relative z-10">
        {/* Top Row: Heading & Quiet Metadata + Optional Target Time Customizer */}
        <div
          className={`flex flex-col gap-3 ${
            isCompact ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between'
          }`}
        >
          <div>
            <div
              className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400 ${
                isCompact ? 'justify-center' : ''
              }`}
            >
              <span className="font-medium" style={{ color: accentHex }}>
                {isElapsed ? '2027 Elapsed Timer' : 'New Year 2027 Countdown'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{statusLine}</span>
              {isElapsed && !isCustomNonNewYear && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{getMilestoneLabel(snapshot.parts)}</span>
                </>
              )}
            </div>

            <h2
              className={`font-display mt-2 font-semibold tracking-tight text-white text-balance ${
                isCompact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {headingText}
            </h2>
          </div>

          {onChangeTarget && (
            <button
              type="button"
              onClick={() => setCustomizerOpen((prev) => !prev)}
              aria-expanded={customizerOpen}
              className={`inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:min-h-[34px] ${
                customizerOpen
                  ? 'border-[#ffd36a]/50 bg-[#ffd36a]/15 text-[#ffd36a]'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              {customizerOpen ? (
                <X className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>Customize Time</span>
            </button>
          )}
        </div>

        {/* Four-Unit Single Live Clock Strip (no overlapping popLayout clipping) */}
        <div
          aria-live="polite"
          className={`mt-6 grid grid-cols-4 gap-2 sm:gap-4 ${isCompact ? 'mx-auto max-w-lg' : ''}`}
        >
          {unitItems.map((unit) => (
            <div
              key={unit.key}
              className={`flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#080817]/80 ${
                isCompact ? 'px-2 py-3.5 sm:px-4 sm:py-5' : 'px-2 py-4 sm:px-6 sm:py-6'
              }`}
            >
              <span
                className={`font-mono-tabular block select-none font-bold leading-[1.15] tracking-tight ${
                  isCompact ? 'text-2xl sm:text-4xl' : 'text-2xl sm:text-5xl lg:text-6xl'
                }`}
                style={{ color: unit.key === 'seconds' ? accentHex : '#F8FAFC' }}
              >
                {unit.value}
              </span>
              <span className="mt-2 text-[11px] font-medium tracking-wide text-slate-400 sm:text-xs">
                {unit.label}
              </span>
            </div>
          ))}
        </div>

        {/* Subtle Journey Progress Hairline */}
        <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={false}
            animate={{ width: `${Math.round(progress * 100)}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, ${secondaryHex}, ${accentHex})`,
            }}
          />
        </div>

        {/* Dynamic Message */}
        <p
          className={`mt-4 leading-relaxed text-balance ${
            isCompact ? 'text-center text-xs sm:text-sm' : 'text-sm sm:text-base'
          } ${isElapsed ? 'text-slate-100' : 'text-slate-400'}`}
        >
          {isElapsed
            ? personalizedElapsedMessage
            : 'Counting down to New Year 2027 — the moment this clock hits zero, it automatically switches to track every moment spent in 2027.'}
        </p>

        {/* Expandable Target Time Customizer */}
        <AnimatePresence>
          {customizerOpen && onChangeTarget && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-6 border-t border-white/10 pt-5 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <CalendarClock className="h-4 w-4" style={{ color: accentHex }} />
                    <span>Celebration Target Time</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetDefault}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-[#ffd36a]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset to Jan 1, 2027</span>
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {CELEBRATION_PRESETS.map((preset) => {
                    const active = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset.target)}
                        className={`min-h-[40px] whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:min-h-[36px] ${
                          active
                            ? 'border-[#ffd36a] bg-[#ffd36a]/15 text-[#ffd36a]'
                            : 'border-white/15 bg-[#080817] text-slate-300 hover:border-white/30 hover:text-white'
                        }`}
                      >
                        {preset.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                  <label className="block flex-1">
                    <span className="block text-xs text-slate-400">Custom date and time</span>
                    <input
                      type="datetime-local"
                      value={customDateInput}
                      onChange={(e) => {
                        setCustomDateInput(e.target.value);
                        if (inputError) setInputError('');
                      }}
                      className="mt-1.5 block min-h-[42px] w-full rounded-lg border border-white/15 bg-[#080817] px-3 py-2 text-sm text-white [color-scheme:dark] focus:border-[#ffd36a] focus:outline-none focus:ring-2 focus:ring-[#ffd36a]/30"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleApplyCustomDate}
                    className="gold-button min-h-[42px] shrink-0 whitespace-nowrap rounded-lg px-5 py-2 text-xs font-bold"
                  >
                    Apply Target
                  </button>
                </div>

                {inputError && <p className="mt-2 text-xs text-red-400">{inputError}</p>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
