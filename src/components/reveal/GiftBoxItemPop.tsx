import { motion } from 'framer-motion';
import { Music2, Sparkles, Volume2 } from 'lucide-react';
import { getGiftBoxItemMeta } from '../../catalog/giftItems';
import { wishoraAudio } from '../../lib/audio';
import type { GiftBoxItemType, GiftSoundPreset } from '../../types/wishora';

interface GiftBoxItemArtProps {
  item: GiftBoxItemType;
  accentHex?: string;
  secondaryHex?: string;
  customImageUrl?: string;
  className?: string;
}

/** Handcrafted luxury illustrations for each New Year gift-box surprise */
export function GiftBoxItemArt({
  item,
  accentHex = '#F2C264',
  secondaryHex = '#DC436B',
  customImageUrl,
  className = 'h-24 w-24',
}: GiftBoxItemArtProps) {
  switch (item) {
    case 'crackers':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="wishoraCrackerBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E11D48" />
              <stop offset="55%" stopColor="#BE123C" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
            <linearGradient id="wishoraCrackerGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF7DC" />
              <stop offset="55%" stopColor="#F2C264" />
              <stop offset="100%" stopColor="#B87A14" />
            </linearGradient>
          </defs>

          {/* Radiant burst behind crackers */}
          <circle cx="60" cy="48" r="34" fill="#F2C264" opacity="0.16" />

          {/* Burst rays */}
          <g stroke="#F2C264" strokeWidth="2.4" strokeLinecap="round">
            <line x1="60" y1="10" x2="60" y2="20" />
            <line x1="34" y1="18" x2="41" y2="26" />
            <line x1="86" y1="18" x2="79" y2="26" />
            <line x1="18" y1="42" x2="28" y2="45" />
            <line x1="102" y1="42" x2="92" y2="45" />
          </g>
          <g stroke="#FFF7DC" strokeWidth="2" strokeLinecap="round">
            <line x1="25" y1="27" x2="31" y2="33" />
            <line x1="95" y1="27" x2="89" y2="33" />
          </g>

          {/* Left festive rocket */}
          <g transform="rotate(-18 39 68)">
            <rect x="38" y="82" width="3" height="26" rx="1.5" fill="#D9A043" />
            <rect x="31" y="46" width="17" height="38" rx="4" fill="url(#wishoraCrackerBody)" stroke="#F2C264" strokeWidth="1.4" />
            <path d="M31 58 L48 54 L48 61 L31 65 Z" fill="#F2C264" />
            <path d="M31 71 L48 67 L48 74 L31 78 Z" fill="#FFF7DC" opacity="0.85" />
            <polygon points="27,47 39.5,27 52,47" fill="url(#wishoraCrackerGold)" stroke="#8F1D3A" strokeWidth="1.2" />
          </g>

          {/* Right sparkling fountain / anar cone */}
          <g transform="rotate(14 82 78)">
            <polygon points="65,98 82,58 99,98" fill="url(#wishoraCrackerGold)" stroke="#9F1239" strokeWidth="1.5" />
            <path d="M72 82 L92 82" stroke="#BE123C" strokeWidth="3.5" />
            <path d="M76 70 L88 70" stroke="#BE123C" strokeWidth="3" />
            <ellipse cx="82" cy="98" rx="17" ry="4.5" fill="#7F1D1D" stroke="#F2C264" strokeWidth="1.2" />
            {/* Fountain sparks shooting up */}
            <path d="M82 56 Q72 38 64 31" stroke="#FFF7DC" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M82 56 Q84 35 84 22" stroke="#F2C264" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M82 56 Q92 40 100 32" stroke="#FDA4AF" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </g>

          {/* Center popping ladi firecracker */}
          <g transform="rotate(-6 58 84)">
            <rect x="47" y="70" width="22" height="32" rx="5" fill="#9F1239" stroke="#F2C264" strokeWidth="2" />
            <rect x="47" y="79" width="22" height="6" fill="#F2C264" />
            <path d="M58 70 Q58 60 66 57" stroke="#FFF7DC" strokeWidth="2" fill="none" strokeLinecap="round" />
            <circle cx="67" cy="56" r="4.5" fill="#FFF7DC" />
            <circle cx="67" cy="56" r="2.2" fill="#F2C264" />
          </g>

          {/* Golden confetti sparkles */}
          <path d="M60 22 L62.2 28 L68 30 L62.2 32 L60 38 L57.8 32 L52 30 L57.8 28 Z" fill="#FFF7DC" />
          <circle cx="24" cy="56" r="2.8" fill="#FDA4AF" />
          <circle cx="101" cy="54" r="2.8" fill="#F2C264" />
          <circle cx="51" cy="40" r="2.4" fill="#F2C264" />
          <circle cx="72" cy="39" r="2.2" fill="#FDA4AF" />
        </svg>
      );

    case 'custom':
      if (customImageUrl) {
        return (
          <div
            className={`relative overflow-hidden rounded-xl border-2 border-[#F2C264] bg-[#FFFDF9] p-1.5 shadow-xl ${className}`}
          >
            <img
              src={customImageUrl}
              alt="Custom gift surprise"
              className="h-full w-full rounded-lg object-cover"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#C82E58] text-[#FFFDF9] shadow"
            >
              <Music2 className="h-3 w-3" />
            </span>
          </div>
        );
      }
      return (
        <div
          className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#F2C264]/80 bg-gradient-to-br from-[#FFFDF9] to-[#F5E9D3] p-2 text-center shadow-lg ${className}`}
        >
          <Sparkles className="h-6 w-6 text-[#C82E58]" />
          <div className="mt-1 flex items-center gap-1 rounded-full bg-[#1A2653] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#F2C264]">
            <Music2 className="h-2.5 w-2.5" />
            <span>Photo</span>
          </div>
        </div>
      );

    case 'ring':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="ringGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF3C4" />
              <stop offset="50%" stopColor={accentHex} />
              <stop offset="100%" stopColor="#B87A14" />
            </linearGradient>
            <linearGradient id="diamondGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#E0E7FF" />
            </linearGradient>
          </defs>
          <rect x="20" y="64" width="80" height="40" rx="10" fill="#1e1233" stroke={accentHex} strokeWidth="2" />
          <path d="M22 68 Q60 54 98 68 L98 76 Q60 66 22 76 Z" fill="#3b1d5e" />
          <path d="M36 73 L84 73" stroke="#0c0718" strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="57" r="19" fill="none" stroke="url(#ringGold)" strokeWidth="6" />
          <path d="M51 39 L60 22 L69 39 L60 44 Z" fill="url(#diamondGrad)" stroke="#FFFFFF" strokeWidth="1.2" />
          <path d="M51 39 L69 39 M60 22 L56 39 M60 22 L64 39" stroke="#E0F2FE" strokeWidth="0.9" opacity="0.8" />
          <path d="M88 26 L90 32 L96 34 L90 36 L88 42 L86 36 L80 34 L86 32 Z" fill={accentHex} />
          <path d="M31 31 L32.5 35 L36.5 36.5 L32.5 38 L31 42 L29.5 38 L25.5 36.5 L29.5 35 Z" fill="#FFF7DC" />
        </svg>
      );

    case 'chocolate_box':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <path
            d="M60 100 C24 78 16 48 30 33 C42 20 56 26 60 36 C64 26 78 20 90 33 C104 48 96 78 60 100 Z"
            fill="#4c1324"
            stroke={accentHex}
            strokeWidth="2.5"
          />
          <path
            d="M60 92 C31 74 25 50 36 39 C44 30 55 34 60 42 C65 34 76 30 84 39 C95 50 89 74 60 92 Z"
            fill="#280b15"
          />
          <circle cx="44" cy="52" r="9" fill="#5b2c1a" stroke={accentHex} strokeWidth="0.8" />
          <path d="M39 50 Q44 46 49 52" stroke="#d49a6a" strokeWidth="1.5" fill="none" />
          <circle cx="76" cy="52" r="9" fill="#f3e1c7" />
          <path d="M71 54 Q76 47 81 51" stroke="#6b341f" strokeWidth="1.5" fill="none" />
          <circle cx="60" cy="64" r="9.5" fill="#3d1a10" stroke={accentHex} strokeWidth="1" />
          <circle cx="60" cy="62" r="2.2" fill={accentHex} />
          <circle cx="48" cy="74" r="7" fill="#7c3e26" />
          <circle cx="72" cy="74" r="7" fill="#4f2213" />
          <path d="M46 24 Q60 34 60 22 Q60 34 74 24" fill="none" stroke={accentHex} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'bouquet':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <polygon points="28,54 92,54 60,108" fill="#1b1536" stroke={accentHex} strokeWidth="2" />
          <polygon points="35,54 85,54 60,98" fill="#2c2254" />
          <path d="M46 82 Q60 88 74 82" stroke={accentHex} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M60 85 L51 98 M60 85 L69 98" stroke={accentHex} strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="36" cy="50" rx="11" ry="6" transform="rotate(-32 36 50)" fill="#166534" />
          <ellipse cx="84" cy="50" rx="11" ry="6" transform="rotate(32 84 50)" fill="#166534" />
          <ellipse cx="60" cy="24" rx="7" ry="11" fill="#15803d" />
          <circle cx="44" cy="44" r="13" fill="#be123c" />
          <path d="M39 44 Q44 37 49 44 Q44 50 40 46" stroke="#fda4af" strokeWidth="1.6" fill="none" />
          <circle cx="76" cy="44" r="13" fill="#e11d48" />
          <path d="M71 44 Q76 37 81 44 Q76 50 72 46" stroke="#fecdd3" strokeWidth="1.6" fill="none" />
          <circle cx="60" cy="36" r="15" fill="#9f1239" stroke={accentHex} strokeWidth="1" />
          <path d="M53 36 Q60 27 67 36 Q60 44 54 38" stroke="#ffe4e6" strokeWidth="1.8" fill="none" />
          <circle cx="52" cy="52" r="3" fill={accentHex} />
          <circle cx="68" cy="52" r="3" fill={accentHex} />
          <circle cx="60" cy="56" r="2.6" fill="#FFF7DC" />
        </svg>
      );

    case 'champagne':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <g transform="rotate(-14 48 64)">
            <path d="M38 28 L56 28 L53 66 Q47 73 41 66 Z" fill="rgba(255,255,255,0.14)" stroke="#F8FAFC" strokeWidth="2" />
            <path d="M40 44 L54 44 L52 65 Q47 71 42 65 Z" fill={accentHex} opacity="0.9" />
            <line x1="47" y1="70" x2="47" y2="96" stroke="#F8FAFC" strokeWidth="2.5" />
            <line x1="36" y1="96" x2="58" y2="96" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
          </g>
          <g transform="rotate(14 72 64)">
            <path d="M64 28 L82 28 L79 66 Q73 73 67 66 Z" fill="rgba(255,255,255,0.14)" stroke="#F8FAFC" strokeWidth="2" />
            <path d="M66 44 L80 44 L78 65 Q73 71 68 65 Z" fill={accentHex} opacity="0.9" />
            <line x1="73" y1="70" x2="73" y2="96" stroke="#F8FAFC" strokeWidth="2.5" />
            <line x1="62" y1="96" x2="84" y2="96" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
          </g>
          <path d="M60 12 L62.5 20 L70 22 L62.5 24 L60 32 L57.5 24 L50 22 L57.5 20 Z" fill="#FFF7DC" />
          <circle cx="46" cy="24" r="2.5" fill={accentHex} />
          <circle cx="75" cy="21" r="2.5" fill={accentHex} />
          <circle cx="60" cy="38" r="2" fill="#FFF7DC" />
          <circle cx="54" cy="18" r="1.8" fill={secondaryHex} />
          <circle cx="67" cy="16" r="1.8" fill={secondaryHex} />
        </svg>
      );

    case 'lucky_charm':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="starCharmGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF7DC" />
              <stop offset="55%" stopColor={accentHex} />
              <stop offset="100%" stopColor={secondaryHex} />
            </linearGradient>
          </defs>
          <line x1="60" y1="12" x2="60" y2="30" stroke={accentHex} strokeWidth="2.5" />
          <circle cx="60" cy="12" r="4" fill={accentHex} />
          <circle cx="60" cy="60" r="38" fill={accentHex} opacity="0.14" />
          <polygon
            points="60,22 69,44 92,38 76,56 96,68 72,72 74,94 60,78 46,94 48,72 24,68 44,56 28,38 51,44"
            fill="url(#starCharmGrad)"
            stroke="#FFF7DC"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="60" r="14" fill="#130f2b" stroke={accentHex} strokeWidth="2" />
          <text
            x="60"
            y="64.5"
            textAnchor="middle"
            fill={accentHex}
            fontSize="12"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            27
          </text>
          <path d="M60 94 L55 110 M60 94 L60 112 M60 94 L65 110" stroke={accentHex} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'message_scroll':
    default:
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="scrollRoll" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF2BF" />
              <stop offset="60%" stopColor={accentHex} />
              <stop offset="100%" stopColor="#B87A14" />
            </linearGradient>
          </defs>
          <rect x="24" y="28" width="72" height="64" rx="8" fill="#FFF7E2" stroke={accentHex} strokeWidth="2.5" />
          <rect x="16" y="20" width="88" height="14" rx="7" fill="url(#scrollRoll)" stroke="#B87A14" strokeWidth="1.2" />
          <rect x="16" y="86" width="88" height="14" rx="7" fill="url(#scrollRoll)" stroke="#B87A14" strokeWidth="1.2" />
          <line x1="36" y1="47" x2="84" y2="47" stroke="#b08732" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="36" y1="58" x2="78" y2="58" stroke="#c9a556" strokeWidth="2" strokeLinecap="round" />
          <line x1="36" y1="68" x2="66" y2="68" stroke="#c9a556" strokeWidth="2" strokeLinecap="round" />
          <circle cx="78" cy="72" r="10" fill={secondaryHex} stroke={accentHex} strokeWidth="2" />
          <text
            x="78"
            y="75.5"
            textAnchor="middle"
            fill="#FFF7DC"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            27
          </text>
        </svg>
      );
  }
}

interface GiftBoxItemPopProps {
  item: GiftBoxItemType;
  note?: string;
  accentHex: string;
  secondaryHex: string;
  customTitle?: string;
  customImageUrl?: string;
  customAudioUrl?: string;
  soundPreset?: GiftSoundPreset;
  reducedMotion?: boolean;
  onContinue?: () => void;
}

/** Animated gift surprise overlay that springs upward out of the opened 3D gift box */
export function GiftBoxItemPop({
  item,
  note,
  accentHex,
  secondaryHex,
  customTitle,
  customImageUrl,
  customAudioUrl,
  soundPreset,
  reducedMotion = false,
  onContinue,
}: GiftBoxItemPopProps) {
  const meta = getGiftBoxItemMeta(item);
  const displayTitle =
    item === 'custom' && customTitle?.trim() ? customTitle.trim() : meta.name;
  const displayNote = note?.trim() || meta.defaultNote;
  const showPhotoFrame = item === 'custom' && Boolean(customImageUrl);

  const handleReplaySound = () => {
    wishoraAudio.playGiftBoxSound(item, {
      customAudioUrl,
      preset: soundPreset,
      force: true,
    });
  };

  return (
    <motion.div
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 68, scale: 0.45 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={
        reducedMotion
          ? { duration: 0.15 }
          : { type: 'spring', stiffness: 220, damping: 18, delay: 0.16 }
      }
      className="relative flex w-full max-w-xs flex-col items-center rounded-3xl border-2 border-[#f2c264]/75 bg-[#faf3e7] px-5 py-5 text-center shadow-[0_26px_64px_-16px_rgba(19,28,64,0.8)]"
    >
      {/* Subtle warm radial glow behind the popped gift */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 h-28 w-28 rounded-full opacity-35 blur-2xl"
        style={{ background: accentHex }}
      />

      <p className="relative text-[11px] font-bold uppercase tracking-[0.2em] text-[#c82e58]">
        {meta.badgeText}
      </p>

      <motion.div
        animate={reducedMotion ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        className="relative mt-2.5"
      >
        <GiftBoxItemArt
          item={item}
          accentHex={accentHex}
          secondaryHex={secondaryHex}
          customImageUrl={customImageUrl}
          className={showPhotoFrame ? 'h-32 w-40' : 'h-28 w-28 drop-shadow-xl'}
        />
      </motion.div>

      <h3 className="font-display relative mt-2 text-2xl font-bold leading-tight text-[#1a244a]">
        {displayTitle}
      </h3>
      <p className="relative mt-1.5 text-xs leading-relaxed text-[#4f5978]">
        “{displayNote}”
      </p>

      <div className="relative mt-4 flex w-full items-center justify-center gap-2">
        <button
          type="button"
          onClick={handleReplaySound}
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#d9c7a8] bg-[#fffdf9] px-4 py-2 text-xs font-semibold text-[#1a244a] transition-colors hover:border-[#c82e58] hover:text-[#c82e58]"
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span>Replay Sound</span>
        </button>

        {onContinue && (
          <button
            type="button"
            onClick={() => {
              wishoraAudio.stopCustomAudio();
              onContinue();
            }}
            className="crimson-button inline-flex min-h-10 items-center justify-center rounded-full px-5 py-2 text-xs font-bold"
          >
            Continue
          </button>
        )}
      </div>
    </motion.div>
  );
}
