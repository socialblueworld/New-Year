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
  accentHex = '#F2C264',
  secondaryHex = '#DC436B',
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

  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [customDateInput, setCustomDateInput] = useState(() =>
    toDatetimeLocalValue(normalizedTarget)
  );
  const [inputError, setInputError] = useState('');

  const snapshot = useMemo(
    () => computeClockSnapshot(normalizedTarget, nowMs),
    [normalizedTarget, nowMs]
  );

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
    { key: 'days', label: 'DAYS', value: padTwo(snapshot.parts.days) },
    { key: 'hours', label: 'HRS', value: padTwo(snapshot.parts.hours) },
    { key: 'minutes', label: 'MIN', value: padTwo(snapshot.parts.minutes) },
    { key: 'seconds', label: 'SEC', value: padTwo(snapshot.parts.seconds) },
  ];

  const headingText = isElapsed
    ? justCelebrated
      ? 'WELCOME TO 2027'
      : 'TIME SPENT IN 2027'
    : isCustomNonNewYear
      ? 'COUNTDOWN TO CELEBRATION'
      : 'COUNTDOWN TO MIDNIGHT · 2027';

  const statusLine = formatTargetSummary(normalizedTarget);
  const elapsedMessage = formatElapsedSentence(snapshot.parts, !isCustomNonNewYear);
  const personalizedElapsedMessage = recipientName
    ? `Congratulations, ${recipientName}! ${elapsedMessage.replace(/^Congratulations!\s*/, '')}`
    : elapsedMessage;

  return (
    <div className="relative w-full">
      <ConfettiBurst
        burstKey={confettiKey}
        accentHex={accentHex}
        secondaryHex={secondaryHex}
        reducedMotion={reducedMotion}
        fullscreen
      />

      <div className={`relative z-10 ${isCompact ? 'text-center' : ''}`}>
        {/* Top Row */}
        <div
          className={`flex flex-col gap-2.5 ${
            isCompact ? 'items-center text-center' : 'items-center text-center'
          }`}
        >
          <p className="text-xs font-semibold tracking-[0.2em] text-[#f2c264]">
            {headingText}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#cfd6ea]">
            <span>{statusLine}</span>
            {isElapsed && !isCustomNonNewYear && (
              <>
                <span aria-hidden="true">·</span>
                <span>{getMilestoneLabel(snapshot.parts)}</span>
              </>
            )}
            {onChangeTarget && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setCustomizerOpen((prev) => !prev)}
                  aria-expanded={customizerOpen}
                  className="inline-flex items-center gap-1 font-medium text-[#f2c264] underline decoration-[#f2c264]/40 underline-offset-4 transition-colors hover:text-[#fffdf9]"
                >
                  {customizerOpen ? (
                    <X className="h-3.5 w-3.5" />
                  ) : (
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                  )}
                  <span>Customize time</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Iconic 4 Royal-Navy Rounded Tiles with Warm Gold Digits (matching reference) */}
        <div
          aria-live="polite"
          className={`mx-auto mt-5 grid grid-cols-4 gap-2.5 sm:gap-3.5 ${
            isCompact ? 'max-w-lg' : 'max-w-xl'
          }`}
        >
          {unitItems.map((unit) => (
            <div
              key={unit.key}
              className="flex flex-col items-center justify-center rounded-2xl border border-[#f2c264]/35 bg-[#1d2b5f]/90 px-2 py-3.5 shadow-[0_14px_30px_-18px_rgba(7,12,34,0.8)] sm:px-4 sm:py-5"
            >
              <span
                className={`font-display tabular-nums block select-none font-bold leading-[1.1] tracking-tight ${
                  isCompact ? 'text-2xl sm:text-4xl' : 'text-3xl sm:text-5xl'
                }`}
                style={{ color: accentHex }}
              >
                {unit.value}
              </span>
              <span className="mt-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#d7ddf0] sm:text-[11px]">
                {unit.label}
              </span>
            </div>
          ))}
        </div>

        {/* Fine Journey Progress Line */}
        <div className="mx-auto mt-5 h-1 max-w-xl overflow-hidden rounded-full bg-white/15">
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

        <p
          className={`mx-auto mt-3.5 max-w-xl text-center leading-relaxed text-balance ${
            isCompact ? 'text-xs' : 'text-xs sm:text-sm'
          } ${isElapsed ? 'font-medium text-[#fffdf9]' : 'text-[#cfd6ea]'}`}
        >
          {isElapsed
            ? personalizedElapsedMessage
            : 'Automatically switches into a live 2027 memory timer with confetti and chimes the instant midnight arrives.'}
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
              <div className="cream-card mx-auto mt-5 max-w-xl rounded-2xl p-5 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1a244a]">
                    <CalendarClock className="h-4 w-4 text-[#c82e58]" />
                    <span>Celebration Target Time</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetDefault}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#555e7a] transition-colors hover:text-[#c82e58]"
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
                        className={`min-h-[38px] whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#1a2653] bg-[#1a2653] text-[#fffdf9]'
                            : 'border-[#ddd0ba] bg-[#fffdf9] text-[#1a244a] hover:border-[#f2c264]'
                        }`}
                      >
                        {preset.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                  <label className="block flex-1">
                    <span className="block text-xs font-medium text-[#555e7a]">
                      Custom date and time
                    </span>
                    <input
                      type="datetime-local"
                      value={customDateInput}
                      onChange={(e) => {
                        setCustomDateInput(e.target.value);
                        if (inputError) setInputError('');
                      }}
                      className="mt-1.5 block min-h-[42px] w-full rounded-xl border border-[#ddd0ba] bg-[#fffdf9] px-3 py-2 text-sm text-[#1a244a] focus:border-[#c82e58] focus:outline-none focus:ring-2 focus:ring-[#c82e58]/25"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleApplyCustomDate}
                    className="crimson-button min-h-[42px] shrink-0 whitespace-nowrap rounded-full px-5 py-2 text-xs font-bold"
                  >
                    Apply Target
                  </button>
                </div>

                {inputError && <p className="mt-2 text-xs font-medium text-[#c82e58]">{inputError}</p>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
