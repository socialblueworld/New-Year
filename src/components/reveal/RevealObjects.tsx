import { motion } from 'framer-motion';
import { Flame, Scissors, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { wishoraAudio } from '../../lib/audio';
import type { WishTheme } from '../../types/wishora';

interface RevealObjectProps {
  theme: WishTheme;
  recipientName: string;
  reducedMotion: boolean;
  onBurst: () => void;
  onComplete: () => void;
}

/* ------------------------------------------------------------------------- */
/* 1. WAX-SEALED ENVELOPE                                                    */
/* ------------------------------------------------------------------------- */
export function EnvelopeReveal({
  theme,
  recipientName,
  reducedMotion,
  onBurst,
  onComplete,
}: RevealObjectProps) {
  const [opened, setOpened] = useState(false);

  const handleOpen = () => {
    if (opened) return;
    setOpened(true);
    wishoraAudio.playEnvelopeOpen();
    onBurst();
    window.setTimeout(onComplete, reducedMotion ? 320 : 1200);
  };

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Tap wax seal to open envelope"
        className="group relative flex h-64 w-80 max-w-[92vw] items-center justify-center rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd36a]"
      >
        {/* Glow */}
        <div
          aria-hidden="true"
          className="absolute inset-x-6 bottom-6 top-6 rounded-full opacity-35 blur-3xl transition-opacity duration-500 group-hover:opacity-55"
          style={{ background: theme.accentHex }}
        />

        <div className="relative h-48 w-72 sm:w-80">
          {/* Envelope Back */}
          <div
            className="absolute inset-0 rounded-xl border border-white/15 shadow-2xl"
            style={{ background: `linear-gradient(160deg, ${theme.boxBaseHex}, #0d1024)` }}
          />

          {/* Sliding Letter Card inside */}
          <motion.div
            initial={false}
            animate={opened ? { y: -74, scale: 1.02 } : { y: 0, scale: 0.96 }}
            transition={{ duration: reducedMotion ? 0.15 : 0.72, ease: [0.16, 1, 0.3, 1], delay: opened ? 0.16 : 0 }}
            className="absolute inset-x-4 top-3 bottom-3 flex flex-col items-center justify-center rounded-lg border border-[#ffd36a]/40 bg-[#fff8e7] px-4 text-center shadow-lg"
          >
            <p className="text-[11px] font-medium uppercase tracking-widest text-[#7c5c19]">
              Special Invite · 2027
            </p>
            <p className="font-display mt-1.5 text-xl font-semibold text-[#1a132b]">
              For {recipientName}
            </p>
          </motion.div>

          {/* Left / Right / Bottom Envelope Flaps */}
          <svg
            viewBox="0 0 320 192"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <polygon points="0,0 160,104 0,192" fill={theme.boxBaseHex} opacity="0.96" />
            <polygon points="320,0 160,104 320,192" fill={theme.boxBaseHex} opacity="0.9" />
            <polygon
              points="0,192 160,94 320,192"
              fill="#121632"
              stroke="rgba(255,255,255,0.12)"
            />
          </svg>

          {/* Top Hinged Flap */}
          <motion.div
            initial={false}
            animate={opened ? { rotateX: 180, opacity: 0.85 } : { rotateX: 0, opacity: 1 }}
            transition={{ duration: reducedMotion ? 0.1 : 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[110px]"
          >
            <svg viewBox="0 0 320 110" className="h-full w-full">
              <polygon
                points="0,0 320,0 160,108"
                fill={theme.boxBaseHex}
                stroke={theme.accentHex}
                strokeOpacity="0.4"
                strokeWidth="1.5"
              />
            </svg>
          </motion.div>

          {/* Embossed Wax Seal Button */}
          <motion.div
            initial={false}
            animate={opened ? { scale: 0, rotate: -25, opacity: 0 } : { scale: 1, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="absolute left-1/2 top-[88px] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 shadow-xl transition-transform duration-200 group-hover:scale-110"
            style={{
              background: `radial-gradient(circle at 35% 30%, #FFF2BF, ${theme.accentHex} 58%, ${theme.secondaryHex})`,
              borderColor: '#FFF7D6',
            }}
          >
            <span className="font-display text-sm font-bold text-[#140e24]">27</span>
          </motion.div>
        </div>
      </button>

      <p className="mt-2 text-xs text-slate-300">
        {opened ? 'Opening your invitation…' : 'Tap the gold wax seal to break it open'}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* 2. BALLOONS & SKY LANTERNS                                                */
/* ------------------------------------------------------------------------- */
export function BalloonsLanternsReveal({
  theme,
  reducedMotion,
  onBurst,
  onComplete,
}: RevealObjectProps) {
  const [popped, setPopped] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const completedRef = useRef(false);

  const balloons = [
    { label: 'Joy', color: theme.accentHex, offsetY: 16, delay: 0 },
    { label: 'Hope', color: theme.secondaryHex, offsetY: 0, delay: 0.45 },
    { label: '2027', color: '#F472B6', offsetY: 22, delay: 0.9 },
  ];

  const handlePop = (idx: number) => {
    if (popped[idx]) return;
    const next: [boolean, boolean, boolean] = [...popped] as [boolean, boolean, boolean];
    next[idx] = true;
    setPopped(next);
    wishoraAudio.playBalloonPop();
    onBurst();

    if (next.every(Boolean) && !completedRef.current) {
      completedRef.current = true;
      wishoraAudio.playStepComplete();
      window.setTimeout(onComplete, reducedMotion ? 250 : 750);
    }
  };

  const remaining = popped.filter((p) => !p).length;

  return (
    <div className="flex flex-col items-center">
      <div className="flex h-64 w-full max-w-sm items-center justify-center gap-6 sm:gap-9">
        {balloons.map((b, idx) => {
          const isPopped = popped[idx];
          return (
            <motion.button
              key={b.label}
              type="button"
              disabled={isPopped}
              onClick={() => handlePop(idx)}
              aria-label={`Pop ${b.label} balloon`}
              initial={false}
              animate={
                isPopped
                  ? { scale: 1.45, opacity: 0, y: -36 }
                  : reducedMotion
                    ? { y: b.offsetY }
                    : { y: [b.offsetY, b.offsetY - 14, b.offsetY] }
              }
              transition={
                isPopped
                  ? { duration: 0.22 }
                  : { duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: b.delay }
              }
              className="group relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd36a]"
            >
              {/* Balloon body */}
              <div
                className="relative flex h-28 w-22 items-center justify-center rounded-[50%_50%_46%_46%] border border-white/30 shadow-2xl transition-transform duration-150 group-hover:scale-105 group-active:scale-95"
                style={{
                  background: `radial-gradient(circle at 32% 28%, #FFFFFF, ${b.color} 42%, ${b.color}CC 100%)`,
                  boxShadow: `0 18px 40px -12px ${b.color}AA`,
                }}
              >
                <span className="font-display text-sm font-bold text-[#0b0d1f] drop-shadow-sm">
                  {b.label}
                </span>
              </div>
              {/* Tie knot */}
              <div
                className="h-2 w-2.5 -mt-0.5 rounded-b-sm"
                style={{ backgroundColor: b.color }}
              />
              {/* String */}
              <div className="h-14 w-px bg-gradient-to-b from-white/50 to-transparent" />
            </motion.button>
          );
        })}
      </div>

      <p className="mt-2 font-mono-tabular text-xs text-slate-300">
        {remaining > 0
          ? `Tap each balloon · ${remaining} remaining`
          : 'All popped! Unveiling next step…'}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* 3. 3-2-1 FIREWORKS COUNTDOWN                                              */
/* ------------------------------------------------------------------------- */
export function CountdownFireworksReveal({
  theme,
  reducedMotion,
  onBurst,
  onComplete,
}: RevealObjectProps) {
  const [count, setCount] = useState<number | null>(null);
  const [launched, setLaunched] = useState(false);

  useEffect(() => {
    if (count === null || count <= 0) return;
    wishoraAudio.playCountdownTick(count);
    const timer = window.setTimeout(() => {
      if (count === 1) {
        setCount(0);
        setLaunched(true);
        wishoraAudio.playRocketWhoosh();
        onBurst();
        window.setTimeout(() => {
          wishoraAudio.playFireworkPop();
          onBurst();
        }, 280);
        window.setTimeout(onComplete, reducedMotion ? 320 : 1050);
      } else {
        setCount(count - 1);
      }
    }, reducedMotion ? 380 : 650);

    return () => clearTimeout(timer);
  }, [count, onBurst, onComplete, reducedMotion]);

  const handleIgnite = () => {
    if (count !== null) return;
    setCount(3);
  };

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={handleIgnite}
        disabled={count !== null}
        aria-label="Tap to start 3-2-1 fireworks countdown"
        className="group relative flex h-56 w-56 items-center justify-center rounded-full border border-white/15 bg-[#0f1430]/80 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd36a]"
      >
        {/* Outer glow ring */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full opacity-55 transition-opacity"
          style={{
            background: `radial-gradient(circle, ${theme.accentHex}26 0%, transparent 72%)`,
            boxShadow: launched ? `0 0 70px ${theme.accentHex}` : `0 0 36px ${theme.accentHex}33`,
          }}
        />

        {/* Progress ring */}
        <svg viewBox="0 0 180 180" className="absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] -rotate-90">
          <circle
            cx="90"
            cy="90"
            r="82"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="3"
          />
          <motion.circle
            cx="90"
            cy="90"
            r="82"
            fill="none"
            stroke={theme.accentHex}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={515}
            initial={false}
            animate={{
              strokeDashoffset:
                count === null ? 515 : launched ? 0 : ((count - 1) / 3) * 515,
            }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          />
        </svg>

        <div className="relative z-10 flex flex-col items-center">
          {count === null ? (
            <>
              <Flame
                className="h-10 w-10 transition-transform duration-200 group-hover:scale-110"
                style={{ color: theme.accentHex }}
              />
              <span className="mt-3 text-sm font-semibold text-white">Tap to Ignite</span>
              <span className="mt-1 font-mono-tabular text-[11px] text-slate-400">3 · 2 · 1</span>
            </>
          ) : launched ? (
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1.05, opacity: 1 }}
              className="flex flex-col items-center"
            >
              <Sparkles className="h-10 w-10" style={{ color: theme.accentHex }} />
              <span className="font-display mt-2 text-2xl font-bold text-white">Boom!</span>
            </motion.div>
          ) : (
            <motion.span
              key={count}
              initial={reducedMotion ? false : { scale: 1.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.25 }}
              className="font-display text-7xl font-bold leading-none"
              style={{ color: theme.accentHex }}
            >
              {count}
            </motion.span>
          )}
        </div>
      </button>

      <p className="mt-5 text-xs text-slate-300">
        {count === null
          ? 'Ignite the spark for a New Year countdown burst'
          : launched
            ? 'Celebrating into 2027…'
            : 'Counting down…'}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* 4. CUT THE SILK RIBBON                                                    */
/* ------------------------------------------------------------------------- */
export function CutRibbonReveal({
  theme,
  reducedMotion,
  onBurst,
  onComplete,
}: RevealObjectProps) {
  const [cut, setCut] = useState(false);

  const handleCut = () => {
    if (cut) return;
    setCut(true);
    wishoraAudio.playRibbonSnip();
    onBurst();
    window.setTimeout(onComplete, reducedMotion ? 280 : 950);
  };

  return (
    <div className="flex w-full max-w-md flex-col items-center">
      <div
        role="button"
        tabIndex={0}
        onClick={handleCut}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleCut();
          }
        }}
        onPointerMove={(e) => {
          // Swipe across center also cuts the ribbon effortlessly
          if (e.buttons === 1 && !cut) {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width;
            if (relX > 0.35 && relX < 0.65) {
              handleCut();
            }
          }
        }}
        aria-label="Swipe or tap to cut the silk ribbon"
        className="group relative flex h-56 w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#0f1430]/75 select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd36a]"
      >
        {/* Left Ribbon Half */}
        <motion.div
          initial={false}
          animate={
            cut
              ? { x: -34, rotate: 16, opacity: 0.35 }
              : { x: 0, rotate: 0, opacity: 1 }
          }
          transition={{ duration: reducedMotion ? 0.15 : 0.62, ease: [0.16, 1, 0.3, 1] }}
          style={{
            transformOrigin: 'left center',
            background: `linear-gradient(90deg, ${theme.secondaryHex}, ${theme.accentHex})`,
          }}
          className="absolute left-0 top-1/2 h-11 w-1/2 -translate-y-1/2 shadow-lg"
        >
          <div className="h-full w-full bg-[linear-gradient(180deg,rgba(255,255,255,0.4)_0%,transparent_45%,rgba(0,0,0,0.22)_100%)]" />
        </motion.div>

        {/* Right Ribbon Half */}
        <motion.div
          initial={false}
          animate={
            cut
              ? { x: 34, rotate: -16, opacity: 0.35 }
              : { x: 0, rotate: 0, opacity: 1 }
          }
          transition={{ duration: reducedMotion ? 0.15 : 0.62, ease: [0.16, 1, 0.3, 1] }}
          style={{
            transformOrigin: 'right center',
            background: `linear-gradient(90deg, ${theme.accentHex}, ${theme.secondaryHex})`,
          }}
          className="absolute right-0 top-1/2 h-11 w-1/2 -translate-y-1/2 shadow-lg"
        >
          <div className="h-full w-full bg-[linear-gradient(180deg,rgba(255,255,255,0.4)_0%,transparent_45%,rgba(0,0,0,0.22)_100%)]" />
        </motion.div>

        {/* Center Cut Guide & Scissors */}
        <motion.div
          initial={false}
          animate={
            cut
              ? { y: -26, scale: 1.15, opacity: 0 }
              : { y: 0, scale: 1, opacity: 1 }
          }
          transition={{ duration: 0.35 }}
          className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#fff3c4] bg-[#080817] text-[#ffd36a] shadow-2xl transition-transform duration-150 group-hover:scale-110"
        >
          <Scissors className="h-7 w-7 -rotate-45" />
        </motion.div>

        {/* Vertical dashed guide */}
        {!cut && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-6 left-1/2 w-px -translate-x-1/2 border-l border-dashed border-white/35"
          />
        )}
      </div>

      <p className="mt-4 text-xs text-slate-300">
        {cut ? 'Ribbon cut! Opening the celebration…' : 'Tap the scissors or swipe across the ribbon'}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* 5. SCRATCH-TO-REVEAL GOLD FOIL                                            */
/* ------------------------------------------------------------------------- */
export function ScratchFoilReveal({
  theme,
  recipientName,
  reducedMotion,
  onBurst,
  onComplete,
}: RevealObjectProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const completedRef = useRef(false);
  const [percent, setPercent] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const finishReveal = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setRevealed(true);
    setPercent(100);
    wishoraAudio.playStepComplete();
    onBurst();
    window.setTimeout(onComplete, reducedMotion ? 260 : 880);
  };

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 320;
    const h = 190;
    canvas.width = w;
    canvas.height = h;

    // Paint brushed metallic gold foil texture
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#D49A28');
    grad.addColorStop(0.28, '#FFE58F');
    grad.addColorStop(0.54, '#C88512');
    grad.addColorStop(0.78, '#FFD86B');
    grad.addColorStop(1, '#B3740D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal shimmer grain
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 420; i++) {
      ctx.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 1);
    }

    // Center foil hint text
    ctx.fillStyle = 'rgba(26, 19, 43, 0.75)';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Scratch Here', w / 2, h / 2 - 4);
    ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Rub to reveal your surprise', w / 2, h / 2 + 18);
  }, [reducedMotion]);

  const scratchAt = (clientX: number, clientY: number) => {
    if (completedRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();

    wishoraAudio.playScratchShimmer();

    // Sample alpha pixels sparsely to compute cleared percentage cheaply
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    let total = 0;
    for (let i = 3; i < pixels.length; i += 32) {
      total += 1;
      if (pixels[i] < 120) cleared += 1;
    }
    const pct = Math.min(100, Math.round((cleared / Math.max(1, total)) * 100));
    setPercent(pct);

    if (pct >= 46) {
      finishReveal();
    }
  };

  return (
    <div className="flex w-full max-w-xs flex-col items-center">
      <div className="relative h-[190px] w-[320px] max-w-[92vw] overflow-hidden rounded-2xl border border-[#ffd36a]/45 bg-[#121633] shadow-2xl">
        {/* Hidden message beneath foil */}
        <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
          <p className="text-xs font-medium text-[#ffd36a]">Surprise Unlocked</p>
          <p className="font-display mt-2 text-2xl font-semibold text-white">
            Happy 2027, {recipientName}
          </p>
          <p className="mt-1 text-xs text-slate-400">One step closer to your full wish</p>
        </div>

        {/* Foil overlay canvas */}
        {!reducedMotion && !revealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              drawingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!drawingRef.current) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
            }}
            onPointerCancel={() => {
              drawingRef.current = false;
            }}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
          />
        )}
      </div>

      <div className="mt-4 flex items-center gap-4 text-xs text-slate-300">
        {reducedMotion ? (
          <button
            type="button"
            onClick={finishReveal}
            className="gold-button min-h-11 rounded-xl px-6 py-2 text-xs font-bold"
          >
            Reveal Foil Card
          </button>
        ) : (
          <>
            <span className="font-mono-tabular">
              {revealed ? 'Cleared!' : `${percent}% scratched`}
            </span>
            {!revealed && (
              <button
                type="button"
                onClick={finishReveal}
                className="font-medium underline underline-offset-4 hover:text-[#ffd36a]"
                style={{ color: theme.accentHex }}
              >
                Tap to reveal
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
