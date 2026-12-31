import { DEFAULT_PERSONAL_MESSAGE } from '../catalog/themes';
import type { WishTheme } from '../types/wishora';
import { ThemeCanvas } from './ThemeCanvas';

interface WishCardPreviewProps {
  theme: WishTheme;
  recipientName: string;
  senderName?: string | null;
  personalMessage?: string | null;
  reducedMotion?: boolean;
  compact?: boolean;
  className?: string;
}

export function WishCardPreview({
  theme,
  recipientName,
  senderName,
  personalMessage,
  reducedMotion = false,
  compact = false,
  className = '',
}: WishCardPreviewProps) {
  const displayRecipient = recipientName.trim() || 'Your Special Person';
  const displayMessage = personalMessage?.trim() || DEFAULT_PERSONAL_MESSAGE;
  const displaySender = senderName?.trim();

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/15 ${className}`}
      style={{ background: theme.bgGradient }}
    >
      <div className="absolute inset-0">
        <ThemeCanvas
          effectType={theme.effectType}
          accentHex={theme.accentHex}
          secondaryHex={theme.secondaryHex}
          density={compact ? 'low' : 'medium'}
          reducedMotion={reducedMotion}
        />
      </div>

      {/* Measured contrast scrim so text stays >= 4.5:1 legible over particles */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#060714]/45 via-[#060714]/35 to-[#060714]/75"
      />

      <div
        className={`relative z-10 flex h-full flex-col items-center justify-center text-center ${
          compact ? 'px-5 py-8' : 'min-h-[420px] px-6 py-12 sm:px-10'
        }`}
      >
        <p
          className={`font-display tracking-wide text-slate-100/90 ${
            compact ? 'text-lg' : 'text-2xl sm:text-3xl'
          }`}
        >
          Happy New Year
        </p>
        <h3
          className={`font-display mt-1 font-bold leading-none tracking-tight ${
            compact ? 'text-5xl' : 'text-6xl sm:text-7xl'
          }`}
          style={{
            background: `linear-gradient(180deg, #FFF7DC 0%, ${theme.accentHex} 55%, ${theme.secondaryHex} 100%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          2027
        </h3>

        <div
          aria-hidden="true"
          className="my-5 h-px w-16"
          style={{ background: `linear-gradient(90deg, transparent, ${theme.accentHex}, transparent)` }}
        />

        <p
          className={`font-display font-medium text-white text-balance ${
            compact ? 'text-xl' : 'text-2xl sm:text-3xl'
          }`}
        >
          Dear <span style={{ color: theme.accentHex }}>{displayRecipient}</span>
        </p>

        <p
          className={`mt-4 max-w-md leading-relaxed text-slate-200/95 ${
            compact ? 'text-xs line-clamp-3' : 'text-sm sm:text-base'
          }`}
        >
          “{displayMessage}”
        </p>

        {displaySender && (
          <div className="mt-6">
            <p className="text-xs tracking-wide text-slate-400">With warm wishes</p>
            <p className="font-display mt-0.5 text-lg font-medium" style={{ color: theme.accentHex }}>
              {displaySender}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
