import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Flame, Scissors, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { wishoraAudio } from '../../lib/audio';
import type { WishTheme } from '../../types/wishora';

interface RevealObjectProps {
  theme: WishTheme;
  recipientName: string;
  senderName?: string | null;
  envelopeMessage?: string;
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
  senderName,
  envelopeMessage,
  reducedMotion,
  onBurst,
  onComplete,
}: RevealObjectProps) {
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'letter'>('sealed');

  const letterText =
    envelopeMessage?.trim() ||
    'May this New Year bring calm mornings, bold dreams, good health, and joyful memories into your life.';

  const handleOpen = () => {
    if (phase !== 'sealed') return;
    setPhase('opening');
    wishoraAudio.playEnvelopeOpen();
    onBurst();
    window.setTimeout(
      () => {
        setPhase('letter');
        wishoraAudio.playSoftChime();
      },
      reducedMotion ? 160 : 880
    );
  };

  const isOpened = phase !== 'sealed';

  return (
    <div className="flex w-full max-w-md flex-col items-center">
      <AnimatePresence mode="wait">
        {phase !== 'letter' ? (
          <motion.div
            key="envelope-stage"
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96, y: -14 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <button
              type="button"
              onClick={handleOpen}
              aria-label="Tap crimson wax seal to open envelope"
              className="group relative flex h-72 w-[336px] max-w-[92vw] items-center justify-center rounded-3xl pt-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2c264]"
            >
              {/* Soft warm ambient halo behind envelope */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 bottom-4 top-8 rounded-full opacity-40 blur-3xl transition-opacity duration-500 group-hover:opacity-65"
                style={{
                  background: `radial-gradient(circle, ${theme.accentHex}88, #c82e5855, transparent 72%)`,
                }}
              />

              {/* Subtle 3D perspective container */}
              <div
                className="relative h-52 w-[312px] max-w-[88vw] transition-transform duration-300 group-hover:-translate-y-1 sm:h-56 sm:w-[336px]"
                style={{ perspective: '1100px' }}
              >
                {/* Grounded Drop Shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-3 inset-x-6 h-6 rounded-full bg-[#090e26]/55 blur-xl"
                />

                {/* Envelope Back Sheet (Cream linen paper) */}
                <div
                  className="absolute inset-0 overflow-hidden rounded-xl border border-[#d6c3a3] shadow-[0_24px_50px_-18px_rgba(8,14,38,0.68)]"
                  style={{
                    background: 'linear-gradient(160deg, #faf3e7 0%, #efe2cd 60%, #e5d2b5 100%)',
                  }}
                >
                  {/* Gold & Navy Foil Inner Liner visible when top flap lifts */}
                  <div
                    className="absolute inset-x-0 top-0 h-[58%]"
                    style={{
                      background:
                        'repeating-linear-gradient(45deg, rgba(242,194,100,0.16) 0px, rgba(242,194,100,0.16) 2px, transparent 2px, transparent 12px), linear-gradient(180deg, #16224c 0%, #1d2d66 100%)',
                    }}
                  />
                </div>

                {/* Sliding Cream Stationery Letter inside */}
                <motion.div
                  initial={false}
                  animate={isOpened ? { y: -96, scale: 1.03 } : { y: 4, scale: 0.94 }}
                  transition={{
                    duration: reducedMotion ? 0.15 : 0.72,
                    ease: [0.16, 1, 0.3, 1],
                    delay: isOpened ? 0.18 : 0,
                  }}
                  className="absolute inset-x-4 bottom-3 top-3 z-10 flex flex-col items-center justify-start overflow-hidden rounded-lg border border-[#dfa842]/60 bg-[#fffdf9] px-5 pt-4 text-center shadow-[0_12px_30px_-10px_rgba(20,30,68,0.35)]"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#dfa842] via-[#c82e58] to-[#dfa842]"
                  />
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#c82e58]">
                    Sealed Note · 2027
                  </p>
                  <p className="font-display mt-1 text-lg font-bold text-[#1a244a]">
                    Dear {recipientName},
                  </p>
                  <p className="mt-1.5 line-clamp-2 font-display text-xs italic text-[#4d5675]">
                    “{letterText}”
                  </p>
                </motion.div>

                {/* Front Side & Bottom Beveled Paper Flaps */}
                <svg
                  viewBox="0 0 336 224"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible rounded-xl"
                >
                  <defs>
                    <linearGradient id="envLeftFlap" x1="0" y1="0" x2="1" y2="0.6">
                      <stop offset="0%" stopColor="#faf3e7" />
                      <stop offset="100%" stopColor="#ebd9be" />
                    </linearGradient>
                    <linearGradient id="envRightFlap" x1="1" y1="0" x2="0" y2="0.6">
                      <stop offset="0%" stopColor="#f8efe0" />
                      <stop offset="100%" stopColor="#e6d2b3" />
                    </linearGradient>
                    <linearGradient id="envBottomFlap" x1="0.5" y1="0" x2="0.5" y2="1">
                      <stop offset="0%" stopColor="#fff9ee" />
                      <stop offset="100%" stopColor="#ecdbc0" />
                    </linearGradient>
                  </defs>

                  {/* Left triangular flap */}
                  <polygon points="0,0 168,118 0,224" fill="url(#envLeftFlap)" />
                  {/* Right triangular flap */}
                  <polygon points="336,0 168,118 336,224" fill="url(#envRightFlap)" />
                  {/* Subtle inner fold shadow under bottom flap */}
                  <polygon points="0,224 168,104 336,224" fill="#c9b18e" opacity="0.32" />
                  {/* Bottom triangular flap */}
                  <polygon
                    points="0,224 168,110 336,224"
                    fill="url(#envBottomFlap)"
                    stroke="#d6c09d"
                    strokeWidth="1"
                  />
                  {/* Delicate gold hairline trim along envelope bottom seam */}
                  <path
                    d="M 8 218 L 168 116 L 328 218"
                    fill="none"
                    stroke="#dfa842"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />
                </svg>

                {/* Subtle Address & Corner Postage Stamp on closed envelope */}
                {!isOpened && (
                  <>
                    {/* Corner Heirloom 2027 Stamp */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3.5 top-3 z-40 flex h-11 w-10 flex-col items-center justify-center rounded-sm border border-dashed border-[#c82e58]/55 bg-[#fffdf9]/90 px-1 text-center shadow-sm"
                    >
                      <span className="font-display text-[10px] font-bold leading-none text-[#c82e58]">
                        2027
                      </span>
                      <span className="mt-0.5 text-[7px] font-semibold uppercase tracking-widest text-[#1a244a]">
                        POST
                      </span>
                    </div>

                    {/* Handwritten-feel recipient label on lower flap */}
                    <div className="pointer-events-none absolute inset-x-6 bottom-4 z-30 text-center">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8d6b2e]">
                        For
                      </p>
                      <p className="font-display truncate text-lg font-bold text-[#1a244a]">
                        {recipientName}
                      </p>
                      {senderName && (
                        <p className="text-[11px] font-medium text-[#555e7a]">
                          From {senderName}
                        </p>
                      )}
                    </div>
                  </>
                )}

                {/* Top Hinged Envelope Flap */}
                <motion.div
                  initial={false}
                  animate={isOpened ? { rotateX: 180 } : { rotateX: 0 }}
                  transition={{ duration: reducedMotion ? 0.12 : 0.56, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'top center',
                    transformStyle: 'preserve-3d',
                    zIndex: isOpened ? 5 : 30,
                  }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-[126px]"
                >
                  <svg
                    viewBox="0 0 336 126"
                    preserveAspectRatio="none"
                    className="h-full w-full drop-shadow-[0_6px_12px_rgba(20,30,68,0.18)]"
                  >
                    <defs>
                      <linearGradient id="envTopFlap" x1="0.5" y1="0" x2="0.5" y2="1">
                        <stop offset="0%" stopColor="#fffaf0" />
                        <stop offset="100%" stopColor="#ead6b7" />
                      </linearGradient>
                    </defs>
                    <polygon
                      points="0,0 336,0 168,122"
                      fill="url(#envTopFlap)"
                      stroke="#d6c09d"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M 10 4 L 168 114 L 326 4"
                      fill="none"
                      stroke="#dfa842"
                      strokeOpacity="0.62"
                      strokeWidth="1.2"
                    />
                  </svg>
                </motion.div>

                {/* Radiant Seal Crack Burst Ring */}
                {isOpened && !reducedMotion && (
                  <motion.div
                    initial={{ scale: 0.4, opacity: 0.95 }}
                    animate={{ scale: 2.35, opacity: 0 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-[116px] z-40 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#f2c264]"
                  />
                )}

                {/* Organic Scalloped 3D Crimson Wax Seal Button */}
                <motion.div
                  initial={false}
                  animate={
                    isOpened
                      ? { scale: 0.25, rotate: -22, opacity: 0 }
                      : reducedMotion
                        ? { scale: 1, opacity: 1 }
                        : { scale: [1, 1.045, 1], opacity: 1 }
                  }
                  transition={
                    isOpened
                      ? { duration: 0.24 }
                      : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
                  }
                  className="pointer-events-none absolute left-1/2 top-[112px] z-40 flex h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 items-center justify-center transition-transform duration-200 group-hover:scale-110"
                >
                  <svg
                    viewBox="0 0 80 80"
                    className="h-full w-full drop-shadow-[0_10px_18px_rgba(104,16,42,0.52)]"
                  >
                    <defs>
                      <radialGradient id="crimsonWaxGrad" cx="34%" cy="30%" r="72%">
                        <stop offset="0%" stopColor="#f26b8c" />
                        <stop offset="42%" stopColor="#c82e58" />
                        <stop offset="86%" stopColor="#8a1939" />
                        <stop offset="100%" stopColor="#651029" />
                      </radialGradient>
                      <linearGradient id="waxGoldText" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fff3c7" />
                        <stop offset="100%" stopColor="#dfa842" />
                      </linearGradient>
                    </defs>
                    {/* Organic irregular scalloped melted wax silhouette */}
                    <path
                      d="M40 5 C46 3, 52 7, 57 9 C63 11, 68 15, 70 21 C73 27, 76 32, 75 39 C75 45, 73 51, 70 57 C66 63, 61 68, 55 71 C49 74, 44 76, 38 75 C31 74, 25 73, 19 69 C13 65, 9 59, 7 53 C5 47, 4 40, 6 33 C8 26, 12 20, 17 15 C22 10, 28 7, 34 6 C36 5.5, 38 5.5, 40 5 Z"
                      fill="url(#crimsonWaxGrad)"
                    />
                    {/* Raised inner wax rim */}
                    <circle
                      cx="40"
                      cy="40"
                      r="23"
                      fill="none"
                      stroke="#6c112c"
                      strokeWidth="2.5"
                      opacity="0.7"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="21"
                      fill="none"
                      stroke="#f6a6ba"
                      strokeWidth="1"
                      opacity="0.48"
                    />
                    {/* Embossed gold monogram */}
                    <text
                      x="40"
                      y="46"
                      textAnchor="middle"
                      fill="url(#waxGoldText)"
                      fontFamily="Playfair Display, Georgia, serif"
                      fontSize="20"
                      fontWeight="700"
                    >
                      27
                    </text>
                  </svg>
                </motion.div>
              </div>
            </button>

            <p className="mt-2 text-xs font-medium text-[#dce2f2]">
              {isOpened
                ? 'Unfolding your letter…'
                : 'Tap the crimson wax seal to break it open'}
            </p>
          </motion.div>
        ) : (
          /* Unfolded Warm Cream Stationery Letter View (stays until recipient clicks Continue!) */
          <motion.div
            key="letter-opened"
            initial={reducedMotion ? false : { opacity: 0, y: 26, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="flex w-full flex-col items-center"
          >
            <div className="cream-card relative w-full overflow-hidden rounded-[2rem] px-6 py-8 text-center sm:px-9 sm:py-10">
              {/* Gold & Crimson Heirloom Letterhead Stripe */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#dfa842] via-[#c82e58] to-[#dfa842]"
              />

              {/* Tiny Broken Seal Emblem */}
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#dc436b] to-[#8a1939] text-xs font-bold text-[#f2c264] shadow-md">
                27
              </div>

              <p className="mt-4 text-[11px] font-bold tracking-[0.22em] text-[#c82e58]">
                A SEALED NOTE FOR 2027
              </p>

              <h3 className="font-display mt-1.5 text-3xl font-bold text-[#1a244a]">
                Dear <span className="text-[#c82e58]">{recipientName}</span>,
              </h3>

              <div
                aria-hidden="true"
                className="mx-auto my-5 h-px w-20"
                style={{
                  background: 'linear-gradient(90deg, transparent, #dfa842, transparent)',
                }}
              />

              <p className="mx-auto max-w-md font-display text-lg italic leading-relaxed text-[#252f52] sm:text-xl">
                “{letterText}”
              </p>

              {senderName && (
                <div className="mt-6 border-t border-[#e4d7c1] pt-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#555e7a]">
                    With Warm Wishes
                  </p>
                  <p className="font-display mt-0.5 text-xl font-bold text-[#1a244a]">
                    {senderName}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                wishoraAudio.playSoftChime();
                onComplete();
              }}
              className="crimson-button mt-6 inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full px-8 py-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2c264]"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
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
/* 5. INTERACTIVE WINTER SNOW GLOBE (Upgraded Heirloom Crystal Edition)      */
/* ------------------------------------------------------------------------- */
const GLOBE_FLAKES = Array.from({ length: 42 }, (_, i) => ({
  id: i,
  left: 11 + ((i * 23) % 78),
  top: 9 + ((i * 19) % 62),
  size: i % 6 === 0 ? 5.5 : i % 3 === 0 ? 3.8 : 2.4,
  dx: (i % 2 === 0 ? 1 : -1) * (12 + (i % 5) * 6.5),
  dy: 16 + (i % 4) * 10,
  delay: (i % 7) * 0.12,
  isGold: i % 5 === 0,
  isIceStar: i % 9 === 0,
}));

export function WinterSnowGlobeReveal({
  recipientName,
  reducedMotion,
  onBurst,
  onComplete,
}: RevealObjectProps) {
  const [shakes, setShakes] = useState(0);
  const [shakeTick, setShakeTick] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const completedRef = useRef(false);

  const handleShake = () => {
    if (completedRef.current) return;
    const next = Math.min(3, shakes + 1);
    setShakes(next);
    setShakeTick((t) => t + 1);
    wishoraAudio.playSnowGlobeChime(0.85 + next * 0.14, true);
    onBurst();

    if (next >= 3 && !completedRef.current) {
      completedRef.current = true;
      setUnlocked(true);
      wishoraAudio.playStepComplete();
      window.setTimeout(onComplete, reducedMotion ? 280 : 1400);
    }
  };

  const remaining = Math.max(0, 3 - shakes);
  const swirlActive = shakes > 0;
  const auroraOpacity = unlocked ? 0.92 : 0.25 + shakes * 0.22;

  return (
    <div className="flex w-full max-w-sm flex-col items-center">
      <button
        type="button"
        onClick={handleShake}
        disabled={unlocked}
        aria-label="Tap to shake the Winter Snow Globe"
        className="group relative flex h-80 w-80 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2c264]"
      >
        {/* Multi-color Aurora + Frosty ambient halo that intensifies with every shake */}
        <motion.div
          aria-hidden="true"
          animate={{
            opacity: unlocked ? 0.95 : 0.35 + shakes * 0.18,
            scale: unlocked ? 1.24 : 1 + shakes * 0.05,
          }}
          transition={{ duration: 0.45 }}
          className="pointer-events-none absolute inset-3 rounded-full blur-3xl"
          style={{
            background: unlocked
              ? 'radial-gradient(circle, rgba(242,194,100,0.7) 0%, rgba(45,212,191,0.38) 42%, rgba(125,211,252,0.35) 68%, transparent 80%)'
              : 'radial-gradient(circle, rgba(125,211,252,0.52) 0%, rgba(196,181,253,0.28) 48%, rgba(242,194,100,0.18) 70%, transparent 82%)',
          }}
        />

        {/* Expanding frost ring burst on every tap */}
        {shakeTick > 0 && !reducedMotion && (
          <motion.div
            key={`ring-${shakeTick}`}
            initial={{ scale: 0.62, opacity: 0.9 }}
            animate={{ scale: 1.48, opacity: 0 }}
            transition={{ duration: 0.68, ease: 'easeOut' }}
            aria-hidden="true"
            className="pointer-events-none absolute h-56 w-56 rounded-full border-2 border-[#bae6fd]"
            style={{
              boxShadow: '0 0 24px rgba(125,211,252,0.65), inset 0 0 18px rgba(242,194,100,0.45)',
            }}
          />
        )}

        {/* Animated wobble crystal globe body */}
        <motion.div
          key={`shake-${shakeTick}`}
          initial={false}
          animate={
            shakeTick > 0 && !reducedMotion
              ? { rotate: [0, -10, 10, -7, 7, -3.5, 0], y: [0, -9, 0, -4, 0] }
              : { rotate: 0, y: 0 }
          }
          transition={{ duration: 0.68, ease: 'easeInOut' }}
          className="relative flex h-76 w-76 items-center justify-center transition-transform duration-200 group-hover:scale-[1.03]"
        >
          {/* Heirloom SVG Winter Snow Globe */}
          <svg
            viewBox="0 0 240 248"
            className="h-full w-full drop-shadow-[0_26px_44px_rgba(8,14,38,0.78)]"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="sgNightSky" cx="45%" cy="30%" r="74%">
                <stop offset="0%" stopColor={unlocked ? '#3C5E9E' : '#263E7A'} />
                <stop offset="52%" stopColor="#192A5C" />
                <stop offset="100%" stopColor="#0E1A3B" />
              </radialGradient>
              <linearGradient id="sgAuroraTeal" x1="0" y1="0" x2="1" y2="0.4">
                <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0" />
                <stop offset="35%" stopColor="#2DD4BF" stopOpacity="0.82" />
                <stop offset="68%" stopColor="#7DD3FC" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#C4B5FD" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="sgAuroraRose" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0" />
                <stop offset="50%" stopColor="#F472B6" stopOpacity="0.58" />
                <stop offset="100%" stopColor="#F2C264" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="sgGlassRim" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
                <stop offset="38%" stopColor="#7DD3FC" stopOpacity="0.8" />
                <stop offset="72%" stopColor="#F2C264" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#C4B5FD" stopOpacity="0.58" />
              </linearGradient>
              <linearGradient id="sgGoldTrim" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF5CF" />
                <stop offset="50%" stopColor="#E6B24F" />
                <stop offset="100%" stopColor="#946010" />
              </linearGradient>
              <linearGradient id="sgCrimsonBase" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#6B1330" />
                <stop offset="38%" stopColor="#C82E58" />
                <stop offset="62%" stopColor="#DC436B" />
                <stop offset="100%" stopColor="#5D1029" />
              </linearGradient>
              <linearGradient id="sgRoofSnow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#CBE5FE" />
              </linearGradient>
              <radialGradient id="sgWindowGlow" cx="50%" cy="50%" r="65%">
                <stop offset="0%" stopColor="#FFF8D2" />
                <stop offset="100%" stopColor="#F59E0B" />
              </radialGradient>
              <clipPath id="sgSphereClip">
                <circle cx="120" cy="100" r="82" />
              </clipPath>
            </defs>

            {/* Outer ambient sparkle stars around glass dome */}
            <path d="M30 46 L32 52 L38 54 L32 56 L30 62 L28 56 L22 54 L28 52 Z" fill="#F2C264" />
            <path d="M210 38 L211.8 43 L217 44.8 L211.8 46.6 L210 51.6 L208.2 46.6 L203 44.8 L208.2 43 Z" fill="#BAE6FD" />
            <circle cx="216" cy="96" r="2.2" fill="#F472B6" opacity="0.9" />
            <circle cx="24" cy="108" r="2.4" fill="#2DD4BF" opacity="0.88" />

            <g clipPath="url(#sgSphereClip)">
              {/* Deep Royal Winter Sky */}
              <circle cx="120" cy="100" r="82" fill="url(#sgNightSky)" />

              {/* Luminous Northern Aurora Ribbons inside the globe */}
              <g opacity={auroraOpacity}>
                <path
                  d="M28 66 Q68 38 112 62 T206 48 L206 78 Q154 90 108 72 T28 84 Z"
                  fill="url(#sgAuroraTeal)"
                />
                <path
                  d="M36 52 Q84 26 132 50 T212 36 L212 58 Q162 66 116 54 T36 68 Z"
                  fill="url(#sgAuroraRose)"
                />
              </g>

              {/* Golden crescent moon & tiny halo */}
              <circle cx="158" cy="52" r="20" fill="#F7D782" opacity="0.16" />
              <path
                d="M158 38 A14 14 0 1 0 171 59 A11 11 0 1 1 158 38 Z"
                fill="#FFE599"
              />
              {/* Crisp sky stars */}
              <circle cx="72" cy="44" r="1.4" fill="#FFFFFF" opacity="0.92" />
              <circle cx="96" cy="34" r="1.8" fill="#F2C264" opacity="0.95" />
              <circle cx="126" cy="42" r="1.3" fill="#BAE6FD" opacity="0.9" />
              <circle cx="56" cy="64" r="1.2" fill="#FFFDF9" opacity="0.8" />

              {/* Snow-capped mountain range */}
              <path
                d="M28 148 L72 90 L106 126 L142 82 L178 128 L212 148 L212 184 L28 184 Z"
                fill="#223D74"
              />
              {/* Bright icy snow caps on mountain peaks */}
              <polygon points="72,90 58,109 68,106 74,113 84,104" fill="#E0F2FE" opacity="0.86" />
              <polygon points="142,82 126,102 138,99 146,107 156,98" fill="#F0F9FF" opacity="0.9" />

              {/* Back Cozy Winter Wooden Cabin with Glowing Windows & Chimney */}
              <g transform="translate(154, 128)">
                {/* Stone chimney */}
                <rect x="11" y="-36" width="8" height="16" rx="1" fill="#475569" stroke="#1E293B" strokeWidth="0.8" />
                {/* Soft chimney smoke puffs */}
                <circle cx="15" cy="-42" r="3.4" fill="#E2E8F0" opacity="0.65" />
                <circle cx="19" cy="-50" r="4.2" fill="#F1F5F9" opacity="0.45" />
                {/* Wooden cabin walls */}
                <rect x="-20" y="-18" width="42" height="24" rx="2" fill="#6D3F2A" stroke="#3E2215" strokeWidth="1" />
                {/* Snow-draped pitched roof */}
                <polygon points="-25,-16 1,-36 27,-16" fill="#7C1D3A" />
                <path
                  d="M-27,-15 L1,-38 L29,-15 L23,-12 L1,-30 L-21,-12 Z"
                  fill="url(#sgRoofSnow)"
                />
                {/* Warm glowing cabin windows & door */}
                <rect x="-14" y="-11" width="9" height="9" rx="1.2" fill="url(#sgWindowGlow)" stroke="#451A03" strokeWidth="0.9" />
                <line x1="-9.5" y1="-11" x2="-9.5" y2="-2" stroke="#451A03" strokeWidth="0.7" />
                <line x1="-14" y1="-6.5" x2="-5" y2="-6.5" stroke="#451A03" strokeWidth="0.7" />
                <rect x="6" y="-11" width="9" height="9" rx="1.2" fill="url(#sgWindowGlow)" stroke="#451A03" strokeWidth="0.9" />
                <rect x="-3" y="-7" width="7" height="13" rx="1" fill="#4A2516" stroke="#D97706" strokeWidth="0.7" />
                {/* Tiny golden wreath on cabin door */}
                <circle cx="0.5" cy="-2" r="1.8" fill="#16A34A" />
              </g>

              {/* Left Tall Frosted Pine Tree with Colorful Fairy Lights */}
              <g>
                <polygon points="72,82 52,114 92,114" fill="#165258" />
                <polygon points="72,82 60,101 84,101" fill="#F0F9FF" />
                <polygon points="72,100 47,132 97,132" fill="#12414A" />
                <polygon points="72,100 58,118 86,118" fill="#DBEAFE" opacity="0.88" />
                <polygon points="72,116 42,148 102,148" fill="#0F333D" />
                <polygon points="72,116 56,133 88,133" fill="#BAE6FD" opacity="0.82" />
                {/* Colorful twinkling ornaments */}
                <circle cx="64" cy="110" r={unlocked ? 3.2 : 2.3} fill="#F2C264" />
                <circle cx="80" cy="118" r={unlocked ? 3.2 : 2.3} fill="#F472B6" />
                <circle cx="58" cy="134" r={unlocked ? 3.2 : 2.3} fill="#7DD3FC" />
                <circle cx="84" cy="138" r={unlocked ? 3.2 : 2.3} fill="#2DD4BF" />
                <circle cx="72" cy="80" r={unlocked ? 4.4 : 3} fill="#FFF3C4" />
              </g>

              {/* Small back-center pine tree */}
              <g>
                <polygon points="122,96 108,120 136,120" fill="#1B5D60" />
                <polygon points="122,96 114,110 130,110" fill="#E0F2FE" opacity="0.9" />
                <polygon points="122,112 104,138 140,138" fill="#14454B" />
                <circle cx="118" cy="122" r={unlocked ? 2.6 : 1.9} fill="#F2C264" />
                <circle cx="128" cy="128" r={unlocked ? 2.6 : 1.9} fill="#FB7185" />
              </g>

              {/* Tiny Gift Boxes tucked beneath left pine */}
              <g transform="translate(88, 144)">
                <rect x="-7" y="-11" width="14" height="11" rx="1.5" fill="#C82E58" />
                <rect x="-1.5" y="-11" width="3" height="11" fill="#F2C264" />
                <rect x="-8" y="-13.5" width="16" height="3.2" rx="1" fill="#E04B73" />
              </g>
              <g transform="translate(136, 146)">
                <rect x="-6" y="-9" width="12" height="9" rx="1.5" fill="#0284C7" />
                <rect x="-1.3" y="-9" width="2.6" height="9" fill="#FFF3C4" />
                <rect x="-7" y="-11.5" width="14" height="3" rx="1" fill="#38BDF8" />
              </g>

              {/* Hero Front-Center Snowman */}
              <g transform="translate(113, 148)">
                {/* Waving twig arms */}
                <line x1="-11" y1="-31" x2="-24" y2="-43" stroke="#5C3A21" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="11" y1="-31" x2="25" y2="-44" stroke="#5C3A21" strokeWidth="2.4" strokeLinecap="round" />
                {/* Body spheres */}
                <circle cx="0" cy="-13" r="15.5" fill="#F8FCFF" stroke="#CFE3FA" strokeWidth="0.9" />
                <circle cx="0" cy="-32" r="11.5" fill="#FFFFFF" stroke="#DCEBFB" strokeWidth="0.9" />
                <circle cx="0" cy="-48" r="9" fill="#FFFFFF" stroke="#DCEBFB" strokeWidth="0.9" />
                {/* Buttons */}
                <circle cx="0" cy="-29" r="1.4" fill="#1A244A" />
                <circle cx="0" cy="-22" r="1.4" fill="#1A244A" />
                {/* Striped Crimson & Gold Scarf */}
                <rect x="-9.5" y="-41.5" width="19" height="5" rx="2.5" fill="#C82E58" />
                <rect x="3" y="-38" width="4.5" height="13" rx="1.8" fill="#C82E58" />
                <line x1="3" y1="-29" x2="7.5" y2="-29" stroke="#F2C264" strokeWidth="1.4" />
                {/* Eyes, rosy cheeks & carrot nose */}
                <circle cx="-3.1" cy="-50" r="1.3" fill="#0F172A" />
                <circle cx="3.1" cy="-50" r="1.3" fill="#0F172A" />
                <circle cx="-5.4" cy="-47" r="1.4" fill="#FDA4AF" opacity="0.72" />
                <circle cx="5.4" cy="-47" r="1.4" fill="#FDA4AF" opacity="0.72" />
                <polygon points="0,-48.2 8.5,-46 0,-44.8" fill="#F97316" />
                {/* Top hat with gold band & holly berry */}
                <rect x="-10" y="-56.5" width="20" height="3.2" rx="1.6" fill="#131C40" />
                <rect x="-6.6" y="-68.5" width="13.2" height="12.5" rx="1.8" fill="#1A2653" />
                <rect x="-6.6" y="-59.5" width="13.2" height="2.6" fill="#F2C264" />
                <circle cx="-4.8" cy="-58.2" r="1.8" fill="#E11D48" />
              </g>

              {/* Foreground warm cream & glacial snowbank floor */}
              <path
                d="M28 148 Q74 136 120 146 Q166 135 212 148 L212 188 L28 188 Z"
                fill="#FAF3E7"
              />
              <path
                d="M36 154 Q82 145 128 154 Q170 146 206 156"
                stroke="#BAE6FD"
                strokeWidth="3"
                fill="none"
              />
            </g>

            {/* Crystal Glass Dome Rim & Iridescent Specular Shine */}
            <circle
              cx="120"
              cy="100"
              r="82"
              fill="none"
              stroke="url(#sgGlassRim)"
              strokeWidth="4"
            />
            <path
              d="M62 72 A64 64 0 0 1 106 32"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="6"
              strokeLinecap="round"
              opacity="0.52"
            />
            <circle cx="56" cy="86" r="4" fill="#FFFFFF" opacity="0.5" />
            <path
              d="M178 128 A68 68 0 0 1 150 156"
              fill="none"
              stroke="#7DD3FC"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.45"
            />

            {/* Pedestal upper gold collar */}
            <rect
              x="58"
              y="170"
              width="124"
              height="14"
              rx="7"
              fill="url(#sgGoldTrim)"
              stroke="#7A5210"
              strokeWidth="1.2"
            />
            {/* Pine sprig & holly berries flanking collar */}
            <g>
              <circle cx="72" cy="177" r="3" fill="#E11D48" />
              <circle cx="77" cy="179" r="2.6" fill="#BE123C" />
              <circle cx="168" cy="177" r="3" fill="#E11D48" />
              <circle cx="163" cy="179" r="2.6" fill="#BE123C" />
            </g>

            {/* Stepped Royal Crimson Musical Pedestal Base */}
            <path
              d="M66 184 L174 184 L188 220 Q120 232 52 220 Z"
              fill="url(#sgCrimsonBase)"
              stroke="#F2C264"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Lower brushed gold foot rim */}
            <path
              d="M46 219 Q120 233 194 219 L190 230 Q120 242 50 230 Z"
              fill="url(#sgGoldTrim)"
              stroke="#7A5210"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            {/* Engraved Cream & Gold 2027 Nameplate */}
            <rect
              x="88"
              y="194"
              width="64"
              height="20"
              rx="6"
              fill="#FAF3E7"
              stroke="#F2C264"
              strokeWidth="1.5"
            />
            <text
              x="120"
              y="208.5"
              textAnchor="middle"
              fill="#1A244A"
              fontFamily="Playfair Display, Georgia, serif"
              fontSize="12.5"
              fontWeight="700"
            >
              2027
            </text>
          </svg>

          {/* Dynamic Swirling HTML Snowstorm & Stardust inside the crystal sphere */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[40.3%] h-[162px] w-[162px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full"
          >
            {GLOBE_FLAKES.slice(0, unlocked ? 42 : 12 + shakes * 10).map((f) => (
              <motion.span
                key={`${f.id}-${swirlActive ? 'swirl' : 'calm'}`}
                initial={false}
                animate={
                  reducedMotion
                    ? { opacity: 0.78 }
                    : swirlActive
                      ? {
                          x: [0, f.dx, -f.dx * 0.75, 0],
                          y: [-8, f.dy, f.dy + 16, -8],
                          opacity: [0.35, 1, 0.92, 0.35],
                          rotate: f.isIceStar ? [0, 180, 360] : 0,
                        }
                      : {
                          y: [0, 16, 0],
                          opacity: [0.45, 0.88, 0.45],
                        }
                }
                transition={{
                  duration: unlocked ? 1.35 : swirlActive ? 1.75 : 3.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: f.delay,
                }}
                className="absolute"
                style={{
                  left: `${f.left}%`,
                  top: `${f.top}%`,
                  width: `${f.size}px`,
                  height: `${f.size}px`,
                  borderRadius: f.isIceStar ? '2px' : '9999px',
                  backgroundColor: f.isGold ? '#F7D782' : f.isIceStar ? '#BAE6FD' : '#FFFFFF',
                  boxShadow: f.isGold
                    ? '0 0 8px rgba(242,194,100,0.95)'
                    : '0 0 6px rgba(186,230,253,0.95)',
                }}
              />
            ))}
          </div>
        </motion.div>
      </button>

      {/* 3 Crystalline Shake Progress Medallions */}
      <div className="mt-1 flex items-center gap-3">
        {[1, 2, 3].map((stepNum) => {
          const lit = shakes >= stepNum;
          return (
            <motion.span
              key={stepNum}
              animate={lit && !reducedMotion ? { scale: [1, 1.25, 1] } : { scale: 1 }}
              transition={{ duration: 0.35 }}
              className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs transition-colors duration-300 ${
                lit
                  ? 'border-[#f2c264] bg-gradient-to-br from-[#7dd3fc] via-[#f2c264] to-[#e04b73] text-[#131c40] shadow-[0_0_16px_rgba(242,194,100,0.6)]'
                  : 'border-[#bae6fd]/35 bg-[#131c40]/60 text-[#bae6fd]/50'
              }`}
            >
              ❄
            </motion.span>
          );
        })}
      </div>

      {unlocked ? (
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display mt-3 text-xl font-bold text-[#f2c264]"
        >
          Winter Magic Unlocked, {recipientName}!
        </motion.p>
      ) : (
        <button
          type="button"
          onClick={handleShake}
          className="crimson-button mt-4 inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full border border-[#f2c264]/45 px-8 py-2.5 text-sm font-bold"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-[#fff3c4]" />
          <span>{shakes === 0 ? 'Shake Snow Globe' : `Shake Again (${remaining} left)`}</span>
        </button>
      )}
    </div>
  );
}
