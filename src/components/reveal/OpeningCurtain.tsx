import { motion } from 'framer-motion';
import { ArrowRight, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { wishoraAudio } from '../../lib/audio';
import velvetCurtainTexture from '../../assets/images/velvet_curtain_texture_1798709721213.jpg';
import { FestiveBunting } from '../FestiveBunting';
import { WinterCornerDecorations } from '../WinterCornerDecorations';

const VELVET_CURTAIN_SRC = velvetCurtainTexture;

interface OpeningCurtainProps {
  recipientName: string;
  senderName?: string | null;
  accentHex: string;
  stepsSummary: string;
  reducedMotion: boolean;
  onEnter: (withSound: boolean) => void;
}

/**
 * Full-bleed Midnight Gala Velvet Opening Curtain for Wish Premiere pages.
 * Smoothly parts left & right heavy velvet drapes while unlocking the Web Audio
 * festive soundtrack and firing a welcome firework boom.
 */
export function OpeningCurtain({
  recipientName,
  senderName,
  accentHex,
  stepsSummary,
  reducedMotion,
  onEnter,
}: OpeningCurtainProps) {
  const [opening, setOpening] = useState(false);

  const handleTrigger = (withSound: boolean) => {
    if (opening) return;
    setOpening(true);
    if (withSound) {
      wishoraAudio.unlock();
      wishoraAudio.setEnabled(true, false);
      wishoraAudio.playCurtainSweep(true);
      window.setTimeout(() => {
        wishoraAudio.playFireworkBoom(0.95, true);
      }, 340);
    } else {
      wishoraAudio.setEnabled(false, false);
    }

    const delay = reducedMotion ? 120 : 980;
    window.setTimeout(() => {
      onEnter(withSound);
    }, delay);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#1a2653]">
      {/* Left Royal Navy Velvet Curtain Panel */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={opening ? { x: '-102%' } : { x: '0%' }}
        transition={{ duration: reducedMotion ? 0.15 : 1.15, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-y-0 left-0 w-1/2 overflow-hidden bg-[#1c2a5e] shadow-[8px_0_48px_rgba(10,16,42,0.8)]"
      >
        <img
          src={VELVET_CURTAIN_SRC}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-[200%] max-w-none object-cover object-left opacity-55 mix-blend-soft-light"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#1b356e]/82 via-[#1a2653]/72 to-[#2e1e4f]/78"
        />
        {/* Extra glacier-ice & rose festive vertical wash */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-45"
          style={{
            background:
              'radial-gradient(ellipse 90% 55% at 15% 18%, rgba(125,211,252,0.34), transparent 65%), radial-gradient(ellipse 80% 45% at 25% 88%, rgba(220,67,107,0.32), transparent 65%)',
          }}
        />
        {/* Brushed gold inner seam trim */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-[2.5px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(125,211,252,0.45) 0%, rgba(242,194,100,0.92) 50%, rgba(220,67,107,0.5) 100%)',
          }}
        />
      </motion.div>

      {/* Right Royal Navy Velvet Curtain Panel */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={opening ? { x: '102%' } : { x: '0%' }}
        transition={{ duration: reducedMotion ? 0.15 : 1.15, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-y-0 right-0 w-1/2 overflow-hidden bg-[#1c2a5e] shadow-[-8px_0_48px_rgba(10,16,42,0.8)]"
      >
        <img
          src={VELVET_CURTAIN_SRC}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute right-0 top-0 h-full w-[200%] max-w-none object-cover object-right opacity-55 mix-blend-soft-light"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-bl from-[#1b356e]/82 via-[#1a2653]/72 to-[#2e1e4f]/78"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-45"
          style={{
            background:
              'radial-gradient(ellipse 90% 55% at 85% 18%, rgba(45,212,191,0.3), transparent 65%), radial-gradient(ellipse 80% 45% at 75% 88%, rgba(242,194,100,0.32), transparent 65%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[2.5px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(45,212,191,0.45) 0%, rgba(242,194,100,0.92) 50%, rgba(220,67,107,0.5) 100%)',
          }}
        />
      </motion.div>

      {/* Center Warm Gold & Aurora Spotlight Scrim */}
      <motion.div
        aria-hidden="true"
        animate={opening ? { opacity: 0 } : { opacity: 1 }}
        transition={{ duration: 0.45 }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 52% at 50% 46%, rgba(242, 194, 100, 0.28) 0%, rgba(125, 211, 252, 0.14) 36%, rgba(26, 38, 83, 0.18) 64%, rgba(14, 21, 52, 0.56) 100%)',
        }}
      />

      {/* Top Swallowtail Festive Bunting Banner */}
      <motion.div
        aria-hidden="true"
        animate={opening ? { opacity: 0, y: -24 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.38 }}
        className="pointer-events-none absolute inset-x-0 top-2 z-[12] sm:top-3"
      >
        <FestiveBunting />
      </motion.div>

      {/* Winter Corner Objects framing all 4 corners */}
      <motion.div
        aria-hidden="true"
        animate={opening ? { opacity: 0, scale: 1.04 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.42 }}
        className="pointer-events-none absolute inset-0 z-[15]"
      >
        <WinterCornerDecorations variant="full" position="absolute" reducedMotion={reducedMotion} />
      </motion.div>

      {/* Center Gold Seal & Premiere Invitation */}
      <motion.div
        animate={opening ? { opacity: 0, scale: 0.94, y: -10 } : { opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0.1 : 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 text-center"
      >
        {/* Handcrafted Winter Snow Globe Crest */}
        <motion.div
          animate={reducedMotion ? undefined : { y: [0, -4, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative flex h-28 w-28 items-center justify-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-full opacity-55 blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(242,194,100,0.45) 0%, rgba(186,230,253,0.22) 55%, transparent 75%)',
            }}
          />
          <svg
            viewBox="0 0 120 120"
            className="relative h-28 w-28 drop-shadow-[0_14px_30px_rgba(8,14,38,0.65)]"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="curtainGlobeSky" cx="42%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#3B508E" />
                <stop offset="55%" stopColor="#1B2858" />
                <stop offset="100%" stopColor="#10183A" />
              </radialGradient>
              <linearGradient id="curtainGlobeRim" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFDF9" stopOpacity="0.9" />
                <stop offset="45%" stopColor="#F2C264" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.45" />
              </linearGradient>
              <linearGradient id="curtainPedestalGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF3C4" />
                <stop offset="55%" stopColor="#E6B24F" />
                <stop offset="100%" stopColor="#9B6B18" />
              </linearGradient>
              <linearGradient id="curtainPedestalBase" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7C1D3A" />
                <stop offset="50%" stopColor="#C82E58" />
                <stop offset="100%" stopColor="#6D1933" />
              </linearGradient>
              <clipPath id="curtainGlobeClip">
                <circle cx="60" cy="52" r="39" />
              </clipPath>
            </defs>

            {/* Outer delicate snowflake star sparkle above globe */}
            <path
              d="M60 4 L61.8 9.2 L67 11 L61.8 12.8 L60 18 L58.2 12.8 L53 11 L58.2 9.2 Z"
              fill="#F2C264"
            />
            <circle cx="22" cy="24" r="1.8" fill="#FFFDF9" opacity="0.85" />
            <circle cx="98" cy="28" r="2.2" fill="#F2C264" opacity="0.9" />
            <circle cx="103" cy="60" r="1.5" fill="#E0F2FE" opacity="0.75" />

            {/* Glass sphere interior */}
            <g clipPath="url(#curtainGlobeClip)">
              <circle cx="60" cy="52" r="39" fill="url(#curtainGlobeSky)" />

              {/* Golden crescent moon inside globe */}
              <path
                d="M72 28 A8 8 0 1 0 79 40 A6.3 6.3 0 1 1 72 28 Z"
                fill="#F7D782"
              />

              {/* Back frosted mountain slope */}
              <path
                d="M18 76 Q42 54 64 70 Q84 56 104 76 L104 94 L18 94 Z"
                fill="#2E4178"
              />

              {/* Snow-covered pine trees */}
              {/* Left pine */}
              <g>
                <polygon points="39,51 31,67 47,67" fill="#1E3A5F" />
                <polygon points="39,51 34.2,60.5 43.8,60.5" fill="#E8F3FF" opacity="0.9" />
                <polygon points="39,59 29,76 49,76" fill="#18314F" />
                <polygon points="39,59 33.5,67 44.5,67" fill="#D6EAFF" opacity="0.65" />
              </g>
              {/* Center taller pine */}
              <g>
                <polygon points="57,41 47,61 67,61" fill="#23466E" />
                <polygon points="57,41 51.5,51.5 62.5,51.5" fill="#FFFDF9" opacity="0.95" />
                <polygon points="57,51 44,75 70,75" fill="#1B3658" />
                <polygon points="57,51 50.5,61 63.5,61" fill="#DBEAFE" opacity="0.7" />
                {/* Tiny golden star atop tree */}
                <circle cx="57" cy="39.5" r="2.2" fill="#F2C264" />
              </g>
              {/* Right small pine */}
              <g>
                <polygon points="79,55 72,69 86,69" fill="#1E3A5F" />
                <polygon points="79,55 75,62 83,62" fill="#E8F3FF" opacity="0.9" />
                <polygon points="79,62 70,77 88,77" fill="#162C47" />
              </g>

              {/* Soft cream snowbank ground */}
              <path
                d="M16 76 Q38 69 60 75 Q82 70 104 77 L104 95 L16 95 Z"
                fill="#FAF3E7"
              />
              <path
                d="M18 79 Q42 74 66 78 Q86 74 102 80"
                stroke="#DCE9F9"
                strokeWidth="2"
                fill="none"
              />

              {/* Falling snowflakes inside the globe */}
              <circle cx="34" cy="36" r="1.9" fill="#FFFDF9" opacity="0.95" />
              <circle cx="48" cy="29" r="1.5" fill="#FFFDF9" opacity="0.85" />
              <circle cx="66" cy="34" r="1.4" fill="#E0F2FE" opacity="0.85" />
              <circle cx="85" cy="46" r="1.8" fill="#FFFDF9" opacity="0.9" />
              <circle cx="44" cy="45" r="1.3" fill="#F2C264" opacity="0.95" />
              <circle cx="71" cy="52" r="1.6" fill="#FFFDF9" opacity="0.9" />
              <circle cx="29" cy="55" r="1.3" fill="#E0F2FE" opacity="0.85" />
              <circle cx="62" cy="64" r="1.2" fill="#F2C264" opacity="0.85" />
              <circle cx="88" cy="66" r="1.4" fill="#FFFDF9" opacity="0.85" />
              <circle cx="51" cy="68" r="1.1" fill="#FFFDF9" opacity="0.8" />
            </g>

            {/* Glass rim & curved specular reflection */}
            <circle
              cx="60"
              cy="52"
              r="39"
              fill="none"
              stroke="url(#curtainGlobeRim)"
              strokeWidth="2.4"
            />
            <path
              d="M32 38 A31 31 0 0 1 54 21"
              fill="none"
              stroke="#FFFDF9"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.58"
            />
            <circle cx="30" cy="45" r="1.9" fill="#FFFDF9" opacity="0.52" />

            {/* Pedestal gold collar */}
            <rect
              x="31"
              y="84"
              width="58"
              height="8"
              rx="4"
              fill="url(#curtainPedestalGold)"
              stroke="#7A5210"
              strokeWidth="1"
            />
            {/* Royal crimson pedestal base */}
            <path
              d="M35 92 L85 92 L92 106 Q60 112 28 106 Z"
              fill="url(#curtainPedestalBase)"
              stroke="#F2C264"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Decorative gold trim band */}
            <path
              d="M32 102 Q60 106 88 102"
              fill="none"
              stroke="#F2C264"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>

        <p className="mt-6 text-xs font-semibold tracking-[0.26em] text-[#f2c264]">
          NEW YEAR WISHING
        </p>

        <h1 className="font-display mt-3 max-w-2xl text-balance text-4xl font-bold leading-[1.1] tracking-tight text-[#fffdf9] drop-shadow-[0_6px_22px_rgba(8,14,38,0.6)] sm:text-6xl">
          For{' '}
          <span
            style={{
              background: `linear-gradient(180deg, #FFF5D6 0%, #F2C264 52%, ${accentHex} 100%)`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {recipientName}
          </span>
        </h1>

        {senderName && (
          <p className="mt-3 text-sm text-[#e8eeff]">
            Sent with warmth by <span className="font-semibold text-[#f2c264]">{senderName}</span>
          </p>
        )}

        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#dce5fb]">
          Raise your volume for the full festive soundtrack, booming sky fireworks, and your
          personalized 2027 surprise.
        </p>

        <div className="mt-9 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => handleTrigger(true)}
            className="crimson-button inline-flex min-h-14 items-center gap-2.5 whitespace-nowrap rounded-full border border-[#f2c264]/45 px-12 py-3.5 text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2c264]"
          >
            <span>Enter</span>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#fff3c4]" />
          </button>

          <button
            type="button"
            onClick={() => handleTrigger(false)}
            className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap px-3 py-2 text-xs font-medium text-[#e0e8ff] underline decoration-[#7dd3fc]/50 underline-offset-4 transition-colors hover:text-[#f2c264]"
          >
            <VolumeX className="h-3.5 w-3.5" />
            <span>Enter silently</span>
          </button>
        </div>

        <p className="mt-8 rounded-full border border-[#f2c264]/30 bg-[#131c40]/55 px-4 py-1.5 text-xs font-medium text-[#e2e9fc] backdrop-blur-sm">
          {stepsSummary}
        </p>
      </motion.div>
    </div>
  );
}
