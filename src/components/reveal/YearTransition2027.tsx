import { AnimatePresence, motion } from 'framer-motion';
import { SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { wishoraAudio } from '../../lib/audio';
import type { WishTheme } from '../../types/wishora';
import { WinterCornerDecorations } from '../WinterCornerDecorations';

interface YearTransition2027Props {
  theme: WishTheme;
  recipientName: string;
  soundEnabled: boolean;
  reducedMotion: boolean;
  onToggleSound: () => void;
  onComplete: () => void;
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  history: { x: number; y: number }[];
}

interface SnowFlake {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  phase: number;
  alpha: number;
}

interface StarDot {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
}

/**
 * Dreamy ~6.2-second "Goodbye 2026 -> Hello 2027" cinematic transition.
 * Renders twinkling stars, drifting snowfall, trailing-spark sky fireworks,
 * a warm glowing lantern carrying "2026" upward, celebration winter silhouettes,
 * and a golden typography bloom zoom-in.
 */
export function YearTransition2027({
  theme,
  recipientName,
  soundEnabled,
  reducedMotion,
  onToggleSound,
  onComplete,
}: YearTransition2027Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef(false);
  const [phase, setPhase] = useState<'goodbye' | 'morph' | 'fireworks' | 'zoom'>(
    reducedMotion ? 'zoom' : 'goodbye'
  );
  const [skyFlash, setSkyFlash] = useState(0);

  const finishOnce = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  // Phase & audio timeline (~6.2s smooth dreamy pacing)
  useEffect(() => {
    const timers: number[] = [];
    const schedule = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    if (reducedMotion) {
      schedule(finishOnce, 1600);
      return () => timers.forEach(clearTimeout);
    }

    wishoraAudio.playLanternWhoosh();

    schedule(() => {
      setPhase('morph');
      wishoraAudio.playYearMorphSwell();
    }, 1800);

    schedule(() => {
      setPhase('fireworks');
      setSkyFlash(1);
      wishoraAudio.playRocketWhoosh();
      schedule(() => wishoraAudio.playFireworkPop(), 220);
      schedule(() => setSkyFlash(0), 600);
    }, 3250);

    schedule(() => {
      setSkyFlash(1);
      wishoraAudio.playFireworkPop();
      schedule(() => setSkyFlash(0), 550);
    }, 4100);

    schedule(() => {
      setPhase('zoom');
      wishoraAudio.playGiftOpenFanfare();
    }, 4900);

    schedule(() => {
      finishOnce();
    }, 6400);

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [reducedMotion]);

  // High-DPI Canvas 2D winter sky + snowfall + trailing-spark fireworks
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 1;
    let height = 1;
    let elapsed = 0;

    const stars: StarDot[] = [];
    const snow: SnowFlake[] = [];
    const sparks: TrailSpark[] = [];

    const palette = [
      '#FFD36A',
      '#FFF3C4',
      theme.accentHex,
      theme.secondaryHex,
      '#C4B5FD',
      '#F9A8D4',
    ];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars.length = 0;
      const starCount = Math.max(60, Math.floor((width * height) / 7200));
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.78,
          r: 0.6 + Math.random() * 1.5,
          alpha: 0.3 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2,
          speed: 0.8 + Math.random() * 1.8,
        });
      }

      snow.length = 0;
      const snowCount = Math.max(40, Math.floor(width / 16));
      for (let i = 0; i < snowCount; i++) {
        snow.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.0 + Math.random() * 2.2,
          vy: 18 + Math.random() * 34,
          drift: 12 + Math.random() * 18,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.3 + Math.random() * 0.55,
        });
      }
    };

    const spawnCinematicBurst = (cx: number, cy: number, mainColor: string, count = 64) => {
      for (let i = 0; i < count; i++) {
        const ringFactor = i % 3 === 0 ? 0.58 : 1.0;
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
        const speed = (85 + Math.random() * 125) * ringFactor;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 1.4 + Math.random() * 0.65,
          color: i % 4 === 0 ? '#FFF7DC' : mainColor,
          size: ringFactor < 1 ? 1.7 : 2.3,
          history: [{ x: cx, y: cy }],
        });
      }
    };

    resize();
    window.addEventListener('resize', resize);

    if (reducedMotion) {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        ctx.fillStyle = `rgba(255,250,235,${s.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const f of snow) {
        ctx.fillStyle = `rgba(255,255,255,${(f.alpha * 0.7).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      return () => window.removeEventListener('resize', resize);
    }

    const scheduledBursts = [
      { at: 2.15, x: 0.25, y: 0.28, color: theme.accentHex, count: 52, fired: false },
      { at: 2.95, x: 0.76, y: 0.25, color: theme.secondaryHex, count: 56, fired: false },
      { at: 3.45, x: 0.5, y: 0.22, color: '#FFD36A', count: 78, fired: false },
      { at: 4.15, x: 0.3, y: 0.34, color: '#F9A8D4', count: 60, fired: false },
      { at: 4.45, x: 0.71, y: 0.3, color: '#A78BFA', count: 60, fired: false },
      { at: 5.05, x: 0.5, y: 0.26, color: '#FFF3C4', count: 82, fired: false },
    ];

    let lastTs = performance.now();

    const frame = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      // Soft aurora sky wash
      const aurora = ctx.createRadialGradient(
        width * (0.5 + Math.sin(elapsed * 0.35) * 0.12),
        height * 0.3,
        15,
        width * 0.5,
        height * 0.32,
        Math.max(width, height) * 0.65
      );
      aurora.addColorStop(0, `${theme.accentHex}28`);
      aurora.addColorStop(0.45, `${theme.secondaryHex}18`);
      aurora.addColorStop(1, 'transparent');
      ctx.fillStyle = aurora;
      ctx.fillRect(0, 0, width, height);

      // Twinkling stars
      for (const s of stars) {
        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * s.speed + s.phase);
        ctx.fillStyle = `rgba(255, 250, 235, ${(s.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Scheduled big cinematic fireworks
      for (const b of scheduledBursts) {
        if (!b.fired && elapsed >= b.at) {
          b.fired = true;
          spawnCinematicBurst(width * b.x, height * b.y, b.color, b.count);
        }
      }

      // Trailing-spark fireworks physics
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        p.vx *= 0.978;
        p.vy = p.vy * 0.978 + 72 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.history.push({ x: p.x, y: p.y });
        if (p.history.length > 7) p.history.shift();

        const alpha = Math.max(0, 1 - p.life / p.maxLife);

        // Glowing curved trail
        if (p.history.length > 1) {
          ctx.save();
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = alpha * 0.55;
          ctx.lineWidth = p.size * 0.85;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.history[0].x, p.history[0].y);
          for (let h = 1; h < p.history.length; h++) {
            ctx.lineTo(p.history[h].x, p.history[h].y);
          }
          ctx.stroke();
          ctx.restore();
        }

        // Bright spark head
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + alpha * 0.55), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Gentle falling winter snow
      for (const f of snow) {
        f.y += f.vy * dt;
        f.x += Math.sin(elapsed * 0.8 + f.phase) * f.drift * dt;
        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Keep spark buffer bounded
      if (sparks.length > 480) {
        sparks.splice(0, sparks.length - 480);
      }

      // Gentle background color sparkle fallback if palette needed
      if (palette.length > 0 && elapsed > 6.6) return;

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [theme.accentHex, theme.secondaryHex, reducedMotion]);

  return (
    <div
      className="relative flex min-h-screen w-full flex-col overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #121A40 0%, #1A2653 46%, #243572 78%, #131C40 100%)',
      }}
    >
      {/* Animated Winter Sky Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Extra festive multi-color aurora sky glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(ellipse 52% 40% at 20% 28%, rgba(45,212,191,0.22), transparent 68%), radial-gradient(ellipse 46% 36% at 82% 24%, rgba(220,67,107,0.20), transparent 66%), radial-gradient(ellipse 55% 40% at 50% 60%, rgba(125,211,252,0.16), transparent 72%)',
        }}
      />

      {/* Ambient Sky Flash when big fireworks burst */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: skyFlash * 0.26,
          background: `radial-gradient(circle at 50% 25%, ${theme.accentHex}, transparent 68%)`,
        }}
      />

      <WinterCornerDecorations variant="full" position="absolute" reducedMotion={reducedMotion} />

      {/* Top Controls */}
      <div className="relative z-30 flex items-center justify-between px-4 py-4 sm:px-8">
        <span className="font-display gold-foil-text text-xl font-semibold">Wishora</span>
        <div className="flex items-center gap-2">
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
          <button
            type="button"
            onClick={finishOnce}
            className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-black/35 px-3 text-xs font-medium text-slate-200 hover:bg-black/55"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Skip</span>
          </button>
        </div>
      </div>

      {/* Floating Glowing Sky Lantern carrying "2026" upward */}
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ y: 120, x: '-50%', opacity: 0, scale: 0.9 }}
          animate={
            phase === 'goodbye'
              ? { y: -35, x: '-50%', opacity: 1, scale: 1 }
              : phase === 'morph'
                ? { y: -230, x: '-50%', opacity: 0.35, scale: 0.72 }
                : { y: -340, x: '-50%', opacity: 0, scale: 0.55 }
          }
          transition={{ duration: 2.1, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute left-1/2 top-[34%] z-10 flex flex-col items-center"
        >
          <div
            className="relative flex h-24 w-20 flex-col items-center justify-center rounded-[42%_42%_26%_26%] border border-[#ffe9a8]/60 shadow-[0_0_55px_rgba(255,193,74,0.65)]"
            style={{
              background:
                'radial-gradient(circle at 50% 62%, #FFF7D6 0%, #FFD36A 42%, #D97706 100%)',
            }}
          >
            <span className="font-display text-lg font-bold text-[#3b1c02]">2026</span>
          </div>
          <div className="h-6 w-px bg-[#ffd36a]/50" />
          <div className="h-3 w-3 rounded-full bg-[#fff5d1] opacity-80 blur-[2px]" />
        </motion.div>
      )}

      {/* Center Morphing Typography */}
      <div className="relative z-20 mx-auto flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center">
        <AnimatePresence mode="wait">
          {phase === 'goodbye' && (
            <motion.div
              key="goodbye"
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, filter: 'blur(6px)' }}
              transition={{ duration: 0.65 }}
            >
              <p className="text-xs font-medium tracking-[0.22em] text-amber-200/80">
                Thank you for the memories
              </p>
              <h2 className="font-display mt-3 text-4xl font-semibold tracking-tight text-white/95 sm:text-6xl">
                Goodbye <span className="text-[#ffd36a]">2026</span>
              </h2>
            </motion.div>
          )}

          {(phase === 'morph' || phase === 'fireworks') && (
            <motion.div
              key="hello-2027"
              initial={{ opacity: 0, scale: 0.86, filter: 'blur(8px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 1.08 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-xs font-medium tracking-[0.24em] text-[#ffd36a]/90">
                A bright new chapter begins
              </p>
              <h2 className="font-display mt-3 text-5xl font-bold tracking-tight text-white sm:text-7xl">
                Hello{' '}
                <span
                  style={{
                    background: `linear-gradient(180deg, #FFF7DC 0%, ${theme.accentHex} 55%, ${theme.secondaryHex} 100%)`,
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                    filter: `drop-shadow(0 0 28px ${theme.accentHex}66)`,
                  }}
                >
                  2027
                </span>
              </h2>
            </motion.div>
          )}

          {phase === 'zoom' && (
            <motion.div
              key="zoom-2027"
              initial={reducedMotion ? false : { opacity: 0, scale: 0.82 }}
              animate={{ opacity: 1, scale: 1.04 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <p className="font-display text-2xl text-slate-100 sm:text-3xl">
                Happy New Year
              </p>
              <h2
                className="font-display mt-1 text-7xl font-bold leading-none sm:text-8xl"
                style={{
                  background: `linear-gradient(180deg, #FFF8DE 0%, ${theme.accentHex} 50%, ${theme.secondaryHex} 100%)`,
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                  filter: `drop-shadow(0 0 36px ${theme.accentHex}88)`,
                }}
              >
                2027
              </h2>
              <p className="mt-4 text-sm text-slate-200">
                Opening your personal wish,{' '}
                <span className="font-semibold" style={{ color: theme.accentHex }}>
                  {recipientName}
                </span>
                …
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Winter Celebration Silhouette Horizon (Hills, Pine Trees, Distant Lights & Cheering Figures) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-40 sm:h-48"
      >
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="xMidYMax slice"
          className="h-full w-full"
        >
          {/* Soft horizon glow reacting to sky bursts */}
          <defs>
            <linearGradient id="wishoraHorizonGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={theme.accentHex} stopOpacity={skyFlash ? '0.28' : '0.12'} />
              <stop offset="100%" stopColor="#050612" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="1440" height="140" fill="url(#wishoraHorizonGlow)" />

          {/* Far mountain hill */}
          <path
            d="M0 155 Q 240 110, 520 145 T 1040 132 T 1440 150 L 1440 220 L 0 220 Z"
            fill="#0d112b"
            opacity="0.92"
          />

          {/* Warm distant cabin/town window pin-lights */}
          {[190, 206, 260, 420, 434, 960, 976, 1120, 1210, 1226].map((wx, i) => (
            <circle
              key={wx}
              cx={wx}
              cy={148 + (i % 3) * 5}
              r={i % 2 === 0 ? 2.2 : 1.7}
              fill="#FFD36A"
              opacity={0.75}
            />
          ))}

          {/* Foreground snow ridge */}
          <path
            d="M0 176 Q 360 152, 720 172 T 1440 162 L 1440 220 L 0 220 Z"
            fill="#060714"
          />

          {/* Pine trees left & right */}
          {[95, 145, 290, 1140, 1270, 1345].map((tx, idx) => {
            const base = 176 - (idx % 2) * 4;
            const scale = idx % 3 === 0 ? 1.15 : 0.85;
            return (
              <g key={tx} transform={`translate(${tx}, ${base}) scale(${scale})`} fill="#050610">
                <polygon points="0,-54 -14,-24 14,-24" />
                <polygon points="0,-38 -19,-6 19,-6" />
                <polygon points="0,-20 -24,14 24,14" />
              </g>
            );
          })}

          {/* Joyful cheering people silhouettes watching fireworks */}
          <g transform="translate(650, 168)" fill="#050610">
            {/* Person 1 (arms raised celebrating) */}
            <circle cx="0" cy="-34" r="6" />
            <path d="M-6,-26 Q0,-28 6,-26 L9,8 L-9,8 Z" />
            <path d="M-5,-22 L-18,-44" stroke="#050610" strokeWidth="4" strokeLinecap="round" />
            <path d="M5,-22 L17,-46" stroke="#050610" strokeWidth="4" strokeLinecap="round" />
          </g>
          <g transform="translate(705, 165)" fill="#050610">
            {/* Person 2 (pointing up at the sky) */}
            <circle cx="0" cy="-36" r="6.5" />
            <path d="M-7,-27 Q0,-29 7,-27 L10,12 L-10,12 Z" />
            <path d="M5,-23 L22,-45" stroke="#050610" strokeWidth="4" strokeLinecap="round" />
            <path d="M-5,-22 L-14,-10" stroke="#050610" strokeWidth="4" strokeLinecap="round" />
          </g>
          <g transform="translate(760, 171)" fill="#050610">
            {/* Person 3 (holding sparkler waving) */}
            <circle cx="0" cy="-30" r="5.5" />
            <path d="M-6,-22 Q0,-24 6,-22 L8,10 L-8,10 Z" />
            <path d="M5,-18 L18,-38" stroke="#050610" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="19" cy="-40" r="3" fill="#FFF3C4" />
            <circle cx="19" cy="-40" r="7" fill="#FFD36A" opacity="0.35" />
          </g>
        </svg>
      </div>
    </div>
  );
}
