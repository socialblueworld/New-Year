import { motion } from 'framer-motion';

interface WinterCornerDecorationsProps {
  /** 'full' for immersive curtain/reveal/wish pages; 'page' for scrollable app pages */
  variant?: 'full' | 'page';
  position?: 'absolute' | 'fixed';
  reducedMotion?: boolean;
  /** Offset top corners below sticky navbar when needed */
  topOffsetClass?: string;
}

/**
 * Reusable non-interactive Winter & Festive corner ornament frame.
 * Covers all four viewport corners with frosted pine boughs, icicles,
 * fairy-light bulbs, ornaments, snowflakes, a mini snowman, a glowing
 * golden lantern, and wrapped gifts without blocking any UI interactions.
 */
export function WinterCornerDecorations({
  variant = 'full',
  position = 'absolute',
  reducedMotion = false,
  topOffsetClass = 'top-0',
}: WinterCornerDecorationsProps) {
  const posClass = position === 'fixed' ? 'fixed' : 'absolute';
  const topSize =
    variant === 'full'
      ? 'w-32 sm:w-48 lg:w-60'
      : 'w-24 sm:w-36 lg:w-44';
  const bottomSize =
    variant === 'full'
      ? 'w-36 sm:w-52 lg:w-64'
      : 'w-24 sm:w-36 lg:w-44';
  const zClass = position === 'fixed' ? 'z-30' : 'z-[15]';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inset-0 overflow-hidden ${posClass} ${zClass}`}
    >
      {/* ---------------- TOP-LEFT: Frosted Pine, Icicles, Baubles & Snowflake ---------------- */}
      <div className={`absolute left-0 ${topOffsetClass} ${topSize}`}>
        <svg
          viewBox="0 0 220 180"
          className="h-auto w-full drop-shadow-[0_10px_22px_rgba(6,12,34,0.55)]"
        >
          <defs>
            <linearGradient id="wcIceGradL" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="52%" stopColor="#BAE6FD" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="wcPineGradL" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E5F5B" />
              <stop offset="55%" stopColor="#164E52" />
              <stop offset="100%" stopColor="#0F3540" />
            </linearGradient>
            <radialGradient id="wcBaubleRed" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FF9BB5" />
              <stop offset="45%" stopColor="#DC436B" />
              <stop offset="100%" stopColor="#7F1D3A" />
            </radialGradient>
            <radialGradient id="wcBaubleGold" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFF7D6" />
              <stop offset="48%" stopColor="#F2C264" />
              <stop offset="100%" stopColor="#9A6612" />
            </radialGradient>
          </defs>

          {/* Hanging crystal icicles */}
          <polygon points="10,22 18,22 14,76" fill="url(#wcIceGradL)" />
          <polygon points="24,20 30,20 27,54" fill="url(#wcIceGradL)" />
          <polygon points="56,16 64,16 60,64" fill="url(#wcIceGradL)" />
          <polygon points="100,12 106,12 103,44" fill="url(#wcIceGradL)" />
          <polygon points="136,8 142,8 139,34" fill="url(#wcIceGradL)" />

          {/* Evergreen pine needles fanning from top-left */}
          <path
            d="M0 0 L195 0 C172 20 144 26 112 32 C84 38 66 56 42 74 C24 88 12 108 0 128 Z"
            fill="url(#wcPineGradL)"
          />
          <path
            d="M0 0 L158 0 C138 14 112 22 86 24 C60 28 38 46 22 68 L0 94 Z"
            fill="#1D6862"
            opacity="0.72"
          />
          {/* Crisp needle sprig highlights */}
          <g stroke="#2DD4BF" strokeOpacity="0.4" strokeWidth="1.6" strokeLinecap="round">
            <line x1="18" y1="8" x2="28" y2="38" />
            <line x1="42" y1="6" x2="54" y2="36" />
            <line x1="72" y1="4" x2="86" y2="30" />
            <line x1="104" y1="4" x2="122" y2="24" />
            <line x1="138" y1="4" x2="160" y2="18" />
            <line x1="8" y1="36" x2="36" y2="54" />
            <line x1="6" y1="64" x2="24" y2="82" />
          </g>

          {/* Soft snow cap resting along the top pine branch */}
          <path
            d="M0 0 L176 0 C158 10 134 10 112 15 C88 20 72 24 46 32 C26 38 12 58 0 78 Z"
            fill="#F0F9FF"
            opacity="0.92"
          />
          <path
            d="M0 10 C18 8 34 16 52 12 C74 8 92 18 118 8 C134 3 150 6 164 0 L0 0 Z"
            fill="#FFFFFF"
            opacity="0.88"
          />

          {/* Holly berries cluster */}
          <g>
            <circle cx="32" cy="24" r="5" fill="#E11D48" />
            <circle cx="41" cy="28" r="4.8" fill="#BE123C" />
            <circle cx="34" cy="34" r="4.4" fill="#F43F5E" />
            <circle cx="30" cy="22" r="1.4" fill="#FFE4E6" />
          </g>

          {/* Hanging Crimson Bauble */}
          <g>
            <line x1="84" y1="24" x2="84" y2="56" stroke="#F2C264" strokeWidth="1.4" />
            <rect x="80" y="54" width="8" height="4" rx="1.5" fill="#F2C264" />
            <circle cx="84" cy="69" r="12" fill="url(#wcBaubleRed)" />
            <path
              d="M74 69 Q84 74 94 69"
              fill="none"
              stroke="#FFF3C4"
              strokeWidth="1.3"
              opacity="0.7"
            />
            <ellipse cx="79" cy="64" rx="2.6" ry="3.8" fill="#FFFFFF" opacity="0.45" />
          </g>

          {/* Hanging Gold Bauble */}
          <g>
            <line x1="126" y1="16" x2="126" y2="42" stroke="#BAE6FD" strokeWidth="1.2" />
            <rect x="123" y="40" width="6" height="3.5" rx="1.2" fill="#FFF3C4" />
            <circle cx="126" cy="52" r="9.5" fill="url(#wcBaubleGold)" />
            <ellipse cx="122.5" cy="48" rx="2" ry="3" fill="#FFFFFF" opacity="0.55" />
          </g>

          {/* Twinkling fairy-light bulbs */}
          <motion.circle
            cx="50"
            cy="44"
            r="3.2"
            fill="#FFF3C4"
            animate={reducedMotion ? undefined : { opacity: [0.55, 1, 0.55] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="106"
            cy="30"
            r="3"
            fill="#7DD3FC"
            animate={reducedMotion ? undefined : { opacity: [1, 0.45, 1] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          />
          <motion.circle
            cx="152"
            cy="14"
            r="2.8"
            fill="#F472B6"
            animate={reducedMotion ? undefined : { opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
          />

          {/* Hanging 6-point crystal snowflake */}
          <g transform="translate(36, 98)">
            <line x1="0" y1="-58" x2="0" y2="-16" stroke="#BAE6FD" strokeWidth="1" opacity="0.7" />
            <g stroke="#E0F2FE" strokeWidth="1.8" strokeLinecap="round">
              <line x1="0" y1="-13" x2="0" y2="13" />
              <line x1="-11.3" y1="-6.5" x2="11.3" y2="6.5" />
              <line x1="-11.3" y1="6.5" x2="11.3" y2="-6.5" />
            </g>
            <circle cx="0" cy="0" r="2.6" fill="#FFFFFF" />
          </g>
        </svg>
      </div>

      {/* ---------------- TOP-RIGHT: Mirrored Frosted Pine, Lights & Gold Star ---------------- */}
      <div className={`absolute right-0 ${topOffsetClass} ${topSize}`}>
        <svg
          viewBox="0 0 220 180"
          className="h-auto w-full -scale-x-100 drop-shadow-[0_10px_22px_rgba(6,12,34,0.55)]"
        >
          <defs>
            <linearGradient id="wcIceGradR" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="52%" stopColor="#BAE6FD" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="wcPineGradR" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E5F5B" />
              <stop offset="55%" stopColor="#164E52" />
              <stop offset="100%" stopColor="#0F3540" />
            </linearGradient>
          </defs>

          <polygon points="14,22 22,22 18,74" fill="url(#wcIceGradR)" />
          <polygon points="48,18 55,18 51.5,58" fill="url(#wcIceGradR)" />
          <polygon points="94,12 100,12 97,46" fill="url(#wcIceGradR)" />
          <polygon points="138,8 143,8 140.5,34" fill="url(#wcIceGradR)" />

          <path
            d="M0 0 L195 0 C172 20 144 26 112 32 C84 38 66 56 42 74 C24 88 12 108 0 128 Z"
            fill="url(#wcPineGradR)"
          />
          <path
            d="M0 0 L158 0 C138 14 112 22 86 24 C60 28 38 46 22 68 L0 94 Z"
            fill="#1D6862"
            opacity="0.72"
          />
          <g stroke="#7DD3FC" strokeOpacity="0.38" strokeWidth="1.6" strokeLinecap="round">
            <line x1="20" y1="8" x2="32" y2="38" />
            <line x1="48" y1="6" x2="60" y2="34" />
            <line x1="80" y1="4" x2="94" y2="28" />
            <line x1="114" y1="4" x2="132" y2="22" />
          </g>

          <path
            d="M0 0 L176 0 C158 10 134 10 112 15 C88 20 72 24 46 32 C26 38 12 58 0 78 Z"
            fill="#F0F9FF"
            opacity="0.92"
          />

          {/* Holly berries */}
          <circle cx="34" cy="24" r="5" fill="#E11D48" />
          <circle cx="43" cy="28" r="4.6" fill="#BE123C" />
          <circle cx="36" cy="34" r="4.2" fill="#F43F5E" />

          {/* Hanging Radiant Gold Star */}
          <g>
            <line x1="82" y1="22" x2="82" y2="54" stroke="#F2C264" strokeWidth="1.4" />
            <path
              d="M82 52 L85.5 61 L95 62 L87.8 68.5 L90 78 L82 73 L74 78 L76.2 68.5 L69 62 L78.5 61 Z"
              fill="#F7D782"
              stroke="#B7791F"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </g>

          {/* Hanging Ice-Blue Bauble */}
          <g>
            <line x1="128" y1="16" x2="128" y2="42" stroke="#BAE6FD" strokeWidth="1.2" />
            <circle cx="128" cy="52" r="9.5" fill="#38BDF8" />
            <circle cx="128" cy="52" r="9.5" fill="none" stroke="#E0F2FE" strokeWidth="1.2" />
            <ellipse cx="124.5" cy="48" rx="2.2" ry="3.2" fill="#FFFFFF" opacity="0.58" />
          </g>

          {/* Colorful twinkle lights */}
          <motion.circle
            cx="48"
            cy="42"
            r="3.2"
            fill="#2DD4BF"
            animate={reducedMotion ? undefined : { opacity: [1, 0.45, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="104"
            cy="29"
            r="3"
            fill="#F2C264"
            animate={reducedMotion ? undefined : { opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          />
          <motion.circle
            cx="154"
            cy="14"
            r="2.8"
            fill="#C4B5FD"
            animate={reducedMotion ? undefined : { opacity: [0.55, 1, 0.55] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
          />

          {/* Hanging crystal snowflake */}
          <g transform="translate(36, 102)">
            <line x1="0" y1="-58" x2="0" y2="-16" stroke="#BAE6FD" strokeWidth="1" opacity="0.7" />
            <g stroke="#FFF3C4" strokeWidth="1.7" strokeLinecap="round">
              <line x1="0" y1="-12" x2="0" y2="12" />
              <line x1="-10.4" y1="-6" x2="10.4" y2="6" />
              <line x1="-10.4" y1="6" x2="10.4" y2="-6" />
            </g>
            <circle cx="0" cy="0" r="2.4" fill="#FFFFFF" />
          </g>
        </svg>
      </div>

      {/* ---------------- BOTTOM-LEFT: Snowdrift, Cheerful Mini Snowman & Gift Box ---------------- */}
      <div className={`absolute bottom-0 left-0 ${bottomSize}`}>
        <svg
          viewBox="0 0 240 165"
          className="h-auto w-full drop-shadow-[0_-6px_22px_rgba(8,14,38,0.45)]"
        >
          {/* Mini frosted pine behind snowman */}
          <g transform="translate(24, 118)">
            <polygon points="0,-68 -20,-32 20,-32" fill="#164E52" />
            <polygon points="0,-68 -12,-46 12,-46" fill="#E0F2FE" opacity="0.92" />
            <polygon points="0,-46 -26,-6 26,-6" fill="#0F3B44" />
            <polygon points="0,-46 -16,-24 16,-24" fill="#BAE6FD" opacity="0.82" />
            <circle cx="-6" cy="-30" r="2.2" fill="#F2C264" />
            <circle cx="9" cy="-16" r="2.2" fill="#F43F5E" />
            <circle cx="0" cy="-70" r="2.8" fill="#F7D782" />
          </g>

          {/* Back snow hill */}
          <path d="M0 112 Q85 96 155 128 Q205 144 240 165 L0 165 Z" fill="#DCE9FA" />

          {/* Charming Snowman */}
          <motion.g
            transform="translate(76, 134)"
            animate={reducedMotion ? undefined : { rotate: [-1.5, 1.5, -1.5] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '76px', originY: '134px' }}
          >
            {/* Twig arms */}
            <line x1="-15" y1="-34" x2="-34" y2="-48" stroke="#6B4226" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="15" y1="-34" x2="32" y2="-50" stroke="#6B4226" strokeWidth="2.6" strokeLinecap="round" />
            {/* Body spheres */}
            <circle cx="0" cy="-14" r="19" fill="#F8FCFF" stroke="#CFE3FA" strokeWidth="1" />
            <circle cx="0" cy="-38" r="14" fill="#FFFFFF" stroke="#DCEBFB" strokeWidth="1" />
            <circle cx="0" cy="-58" r="11" fill="#FFFFFF" stroke="#DCEBFB" strokeWidth="1" />
            {/* Coal buttons */}
            <circle cx="0" cy="-35" r="1.8" fill="#1A244A" />
            <circle cx="0" cy="-27" r="1.8" fill="#1A244A" />
            {/* Crimson & gold scarf */}
            <rect x="-11.5" y="-49.5" width="23" height="6" rx="3" fill="#C82E58" />
            <rect x="4" y="-46" width="5.5" height="16" rx="2.2" fill="#C82E58" />
            <line x1="4" y1="-33" x2="9.5" y2="-33" stroke="#F2C264" strokeWidth="1.6" />
            {/* Eyes, rosy cheeks & carrot nose */}
            <circle cx="-4" cy="-60" r="1.6" fill="#131C40" />
            <circle cx="4" cy="-60" r="1.6" fill="#131C40" />
            <circle cx="-6.5" cy="-56.5" r="1.8" fill="#FDA4AF" opacity="0.7" />
            <circle cx="6.5" cy="-56.5" r="1.8" fill="#FDA4AF" opacity="0.7" />
            <polygon points="0,-58 10,-55.5 0,-54" fill="#F97316" />
            {/* Top hat */}
            <rect x="-13" y="-68" width="26" height="4" rx="2" fill="#1A2653" />
            <rect x="-8.5" y="-82" width="17" height="15" rx="2" fill="#1A2653" />
            <rect x="-8.5" y="-72" width="17" height="3.2" fill="#F2C264" />
            <circle cx="-6" cy="-70.5" r="2.2" fill="#E11D48" />
          </motion.g>

          {/* Wrapped Crimson Gift Box with Gold Ribbon */}
          <g transform="translate(128, 128)">
            <rect x="-16" y="-22" width="32" height="24" rx="3" fill="#C82E58" stroke="#9F1239" strokeWidth="1" />
            <rect x="-3.5" y="-22" width="7" height="24" fill="#F2C264" />
            <rect x="-18" y="-26" width="36" height="7" rx="2" fill="#E04B73" />
            <rect x="-3.5" y="-26" width="7" height="7" fill="#FFF3C4" />
            {/* Bow */}
            <path d="M0 -26 C-12 -36 -14 -28 0 -26 C14 -28 12 -36 0 -26 Z" fill="#F2C264" />
          </g>

          {/* Foreground bright snowdrift */}
          <path d="M0 132 Q62 120 124 138 Q182 146 240 165 L0 165 Z" fill="#FAF3E7" />
          <path d="M0 142 Q70 130 146 149 Q192 154 228 165" stroke="#BAE6FD" strokeWidth="2.2" fill="none" />
        </svg>
      </div>

      {/* ---------------- BOTTOM-RIGHT: Snowdrift, Glowing Lantern, Gifts & Pine ---------------- */}
      <div className={`absolute bottom-0 right-0 ${bottomSize}`}>
        <svg
          viewBox="0 0 240 165"
          className="h-auto w-full drop-shadow-[0_-6px_22px_rgba(8,14,38,0.45)]"
        >
          {/* Mini frosted pine on far right */}
          <g transform="translate(212, 118)">
            <polygon points="0,-72 -21,-34 21,-34" fill="#164E52" />
            <polygon points="0,-72 -13,-48 13,-48" fill="#E0F2FE" opacity="0.92" />
            <polygon points="0,-48 -28,-6 28,-6" fill="#0F3B44" />
            <polygon points="0,-48 -17,-25 17,-25" fill="#BAE6FD" opacity="0.82" />
            <circle cx="-8" cy="-22" r="2.3" fill="#2DD4BF" />
            <circle cx="7" cy="-32" r="2.3" fill="#F2C264" />
            <circle cx="0" cy="-74" r="3" fill="#F7D782" />
          </g>

          {/* Back snow hill */}
          <path d="M240 112 Q155 96 85 128 Q35 144 0 165 L240 165 Z" fill="#DCE9FA" />

          {/* Warm Glowing Gold Winter Lantern */}
          <g transform="translate(168, 128)">
            <circle cx="0" cy="-22" r="28" fill="#F2C264" opacity="0.22" />
            <path d="M-8 -44 C-8 -54 8 -54 8 -44" fill="none" stroke="#DFA842" strokeWidth="2.4" />
            <rect x="-12" y="-44" width="24" height="5" rx="2" fill="#92400E" />
            <rect x="-10" y="-39" width="20" height="30" rx="3" fill="#FFF7D6" stroke="#D97706" strokeWidth="2" />
            <motion.circle
              cx="0"
              cy="-24"
              r="7"
              fill="#FBBF24"
              animate={reducedMotion ? undefined : { opacity: [0.75, 1, 0.75], scale: [0.95, 1.08, 0.95] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <line x1="-10" y1="-24" x2="10" y2="-24" stroke="#B45309" strokeWidth="1.2" opacity="0.65" />
            <rect x="-13" y="-9" width="26" height="6" rx="2" fill="#78350F" />
          </g>

          {/* Ice-Blue & Gold Wrapped Gift Box */}
          <g transform="translate(116, 130)">
            <rect x="-15" y="-20" width="30" height="22" rx="3" fill="#0284C7" stroke="#0369A1" strokeWidth="1" />
            <rect x="-3" y="-20" width="6" height="22" fill="#FFF3C4" />
            <rect x="-17" y="-24" width="34" height="6.5" rx="2" fill="#38BDF8" />
            <rect x="-3" y="-24" width="6" height="6.5" fill="#F2C264" />
            <path d="M0 -24 C-11 -34 -12 -26 0 -24 C12 -26 11 -34 0 -24 Z" fill="#F2C264" />
          </g>

          {/* Tiny Teal/Mint Gift Box */}
          <g transform="translate(88, 138)">
            <rect x="-10" y="-14" width="20" height="16" rx="2.5" fill="#0D9488" />
            <rect x="-2" y="-14" width="4" height="16" fill="#F472B6" />
            <rect x="-11.5" y="-17.5" width="23" height="5" rx="1.5" fill="#2DD4BF" />
            <rect x="-2" y="-17.5" width="4" height="5" fill="#FCE7F3" />
          </g>

          {/* Foreground bright snowdrift */}
          <path d="M240 132 Q178 120 116 138 Q58 146 0 165 L240 165 Z" fill="#FAF3E7" />
          <path d="M240 142 Q170 130 94 149 Q48 154 12 165" stroke="#BAE6FD" strokeWidth="2.2" fill="none" />
        </svg>
      </div>
    </div>
  );
}
