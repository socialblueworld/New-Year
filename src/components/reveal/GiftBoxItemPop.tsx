import { motion } from 'framer-motion';
import { getGiftBoxItemMeta } from '../../catalog/giftItems';
import type { GiftBoxItemType } from '../../types/wishora';

interface GiftBoxItemArtProps {
  item: GiftBoxItemType;
  accentHex?: string;
  secondaryHex?: string;
  className?: string;
}

/** Handcrafted luxury SVG illustrations for each New Year gift-box surprise */
export function GiftBoxItemArt({
  item,
  accentHex = '#FFD36A',
  secondaryHex = '#8B35FF',
  className = 'h-24 w-24',
}: GiftBoxItemArtProps) {
  switch (item) {
    case 'ring':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {/* Velvet ring box base */}
          <rect x="20" y="64" width="80" height="40" rx="10" fill="#1e1233" stroke={accentHex} strokeWidth="2" />
          <path d="M22 68 Q60 54 98 68 L98 76 Q60 66 22 76 Z" fill="#3b1d5e" />
          {/* Cushion slit */}
          <path d="M36 73 L84 73" stroke="#0c0718" strokeWidth="4" strokeLinecap="round" />
          {/* Gold ring band */}
          <circle cx="60" cy="57" r="19" fill="none" stroke="url(#ringGold)" strokeWidth="6" />
          {/* Diamond prongs & gem */}
          <path d="M51 39 L60 22 L69 39 L60 44 Z" fill="url(#diamondGrad)" stroke="#FFFFFF" strokeWidth="1.2" />
          <path d="M51 39 L69 39 M60 22 L56 39 M60 22 L64 39" stroke="#E0F2FE" strokeWidth="0.9" opacity="0.8" />
          {/* Sparkle stars */}
          <path d="M88 26 L90 32 L96 34 L90 36 L88 42 L86 36 L80 34 L86 32 Z" fill={accentHex} />
          <path d="M31 31 L32.5 35 L36.5 36.5 L32.5 38 L31 42 L29.5 38 L25.5 36.5 L29.5 35 Z" fill="#FFF7DC" />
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
        </svg>
      );

    case 'chocolate_box':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {/* Heart/truffle box */}
          <path
            d="M60 100 C24 78 16 48 30 33 C42 20 56 26 60 36 C64 26 78 20 90 33 C104 48 96 78 60 100 Z"
            fill="#4c1324"
            stroke={accentHex}
            strokeWidth="2.5"
          />
          {/* Inner tray */}
          <path
            d="M60 92 C31 74 25 50 36 39 C44 30 55 34 60 42 C65 34 76 30 84 39 C95 50 89 74 60 92 Z"
            fill="#280b15"
          />
          {/* Truffles */}
          <circle cx="44" cy="52" r="9" fill="#5b2c1a" stroke={accentHex} strokeWidth="0.8" />
          <path d="M39 50 Q44 46 49 52" stroke="#d49a6a" strokeWidth="1.5" fill="none" />
          <circle cx="76" cy="52" r="9" fill="#f3e1c7" />
          <path d="M71 54 Q76 47 81 51" stroke="#6b341f" strokeWidth="1.5" fill="none" />
          <circle cx="60" cy="64" r="9.5" fill="#3d1a10" stroke={accentHex} strokeWidth="1" />
          <circle cx="60" cy="62" r="2.2" fill={accentHex} />
          <circle cx="48" cy="74" r="7" fill="#7c3e26" />
          <circle cx="72" cy="74" r="7" fill="#4f2213" />
          {/* Ribbon bow top */}
          <path d="M46 24 Q60 34 60 22 Q60 34 74 24" fill="none" stroke={accentHex} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'bouquet':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {/* Wrapping cone */}
          <polygon points="28,54 92,54 60,108" fill="#1b1536" stroke={accentHex} strokeWidth="2" />
          <polygon points="35,54 85,54 60,98" fill="#2c2254" />
          {/* Gold ribbon tie */}
          <path d="M46 82 Q60 88 74 82" stroke={accentHex} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M60 85 L51 98 M60 85 L69 98" stroke={accentHex} strokeWidth="2.5" strokeLinecap="round" />
          {/* Leaves */}
          <ellipse cx="36" cy="50" rx="11" ry="6" transform="rotate(-32 36 50)" fill="#166534" />
          <ellipse cx="84" cy="50" rx="11" ry="6" transform="rotate(32 84 50)" fill="#166534" />
          <ellipse cx="60" cy="24" rx="7" ry="11" fill="#15803d" />
          {/* Roses */}
          <circle cx="44" cy="44" r="13" fill="#be123c" />
          <path d="M39 44 Q44 37 49 44 Q44 50 40 46" stroke="#fda4af" strokeWidth="1.6" fill="none" />
          <circle cx="76" cy="44" r="13" fill="#e11d48" />
          <path d="M71 44 Q76 37 81 44 Q76 50 72 46" stroke="#fecdd3" strokeWidth="1.6" fill="none" />
          <circle cx="60" cy="36" r="15" fill="#9f1239" stroke={accentHex} strokeWidth="1" />
          <path d="M53 36 Q60 27 67 36 Q60 44 54 38" stroke="#ffe4e6" strokeWidth="1.8" fill="none" />
          {/* Golden berries / sparkles */}
          <circle cx="52" cy="52" r="3" fill={accentHex} />
          <circle cx="68" cy="52" r="3" fill={accentHex} />
          <circle cx="60" cy="56" r="2.6" fill="#FFF7DC" />
        </svg>
      );

    case 'champagne':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {/* Left flute */}
          <g transform="rotate(-14 48 64)">
            <path d="M38 28 L56 28 L53 66 Q47 73 41 66 Z" fill="rgba(255,255,255,0.14)" stroke="#F8FAFC" strokeWidth="2" />
            <path d="M40 44 L54 44 L52 65 Q47 71 42 65 Z" fill={accentHex} opacity="0.9" />
            <line x1="47" y1="70" x2="47" y2="96" stroke="#F8FAFC" strokeWidth="2.5" />
            <line x1="36" y1="96" x2="58" y2="96" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
          </g>
          {/* Right flute */}
          <g transform="rotate(14 72 64)">
            <path d="M64 28 L82 28 L79 66 Q73 73 67 66 Z" fill="rgba(255,255,255,0.14)" stroke="#F8FAFC" strokeWidth="2" />
            <path d="M66 44 L80 44 L78 65 Q73 71 68 65 Z" fill={accentHex} opacity="0.9" />
            <line x1="73" y1="70" x2="73" y2="96" stroke="#F8FAFC" strokeWidth="2.5" />
            <line x1="62" y1="96" x2="84" y2="96" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
          </g>
          {/* Clink starburst & bubbles */}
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
          {/* Hanging cord */}
          <line x1="60" y1="12" x2="60" y2="30" stroke={accentHex} strokeWidth="2.5" />
          <circle cx="60" cy="12" r="4" fill={accentHex} />
          {/* Radiant aura */}
          <circle cx="60" cy="60" r="38" fill={accentHex} opacity="0.14" />
          {/* Lucky 8-point star charm */}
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
          {/* Tassel */}
          <path d="M60 94 L55 110 M60 94 L60 112 M60 94 L65 110" stroke={accentHex} strokeWidth="2" strokeLinecap="round" />
          <defs>
            <linearGradient id="starCharmGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF7DC" />
              <stop offset="55%" stopColor={accentHex} />
              <stop offset="100%" stopColor={secondaryHex} />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'message_scroll':
    default:
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {/* Rolled parchment body */}
          <rect x="24" y="28" width="72" height="64" rx="8" fill="#FFF7E2" stroke={accentHex} strokeWidth="2.5" />
          {/* Top & bottom scroll rollers */}
          <rect x="16" y="20" width="88" height="14" rx="7" fill="url(#scrollRoll)" stroke="#B87A14" strokeWidth="1.2" />
          <rect x="16" y="86" width="88" height="14" rx="7" fill="url(#scrollRoll)" stroke="#B87A14" strokeWidth="1.2" />
          {/* Decorative script lines */}
          <line x1="36" y1="47" x2="84" y2="47" stroke="#b08732" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="36" y1="58" x2="78" y2="58" stroke="#c9a556" strokeWidth="2" strokeLinecap="round" />
          <line x1="36" y1="68" x2="66" y2="68" stroke="#c9a556" strokeWidth="2" strokeLinecap="round" />
          {/* Red/gold wax seal stamp */}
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
          <defs>
            <linearGradient id="scrollRoll" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF2BF" />
              <stop offset="60%" stopColor={accentHex} />
              <stop offset="100%" stopColor="#B87A14" />
            </linearGradient>
          </defs>
        </svg>
      );
  }
}

interface GiftBoxItemPopProps {
  item: GiftBoxItemType;
  note?: string;
  accentHex: string;
  secondaryHex: string;
  reducedMotion?: boolean;
  onContinue?: () => void;
}

/** Animated gift surprise overlay that springs upward out of the opened 3D gift box */
export function GiftBoxItemPop({
  item,
  note,
  accentHex,
  secondaryHex,
  reducedMotion = false,
  onContinue,
}: GiftBoxItemPopProps) {
  const meta = getGiftBoxItemMeta(item);
  const displayNote = note?.trim() || meta.defaultNote;

  return (
    <motion.div
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 68, scale: 0.45 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={
        reducedMotion
          ? { duration: 0.15 }
          : { type: 'spring', stiffness: 220, damping: 18, delay: 0.18 }
      }
      className="relative flex w-full max-w-xs flex-col items-center rounded-2xl border bg-[#0b0f26]/95 px-5 py-5 text-center shadow-2xl backdrop-blur-md"
      style={{
        borderColor: `${accentHex}66`,
        boxShadow: `0 22px 60px -16px ${accentHex}55`,
      }}
    >
      {/* Subtle radial spotlight behind item */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 h-32 w-32 rounded-full opacity-40 blur-2xl"
        style={{ background: accentHex }}
      />

      <p
        className="relative text-[11px] font-semibold uppercase tracking-widest"
        style={{ color: accentHex }}
      >
        {meta.badgeText}
      </p>

      <motion.div
        animate={reducedMotion ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        className="relative mt-2"
      >
        <GiftBoxItemArt
          item={item}
          accentHex={accentHex}
          secondaryHex={secondaryHex}
          className="h-28 w-28 drop-shadow-xl"
        />
      </motion.div>

      <h3 className="font-display relative mt-1 text-xl font-semibold text-white">
        {meta.name}
      </h3>
      <p className="relative mt-1.5 text-xs leading-relaxed text-slate-300">
        “{displayNote}”
      </p>

      {onContinue && (
        <button
          type="button"
          onClick={onContinue}
          className="gold-button relative mt-4 inline-flex min-h-10 items-center justify-center rounded-xl px-5 py-2 text-xs font-bold"
        >
          Continue
        </button>
      )}
    </motion.div>
  );
}
