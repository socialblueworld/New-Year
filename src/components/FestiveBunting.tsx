const WORDS = [
  { letters: ['H', 'A', 'P', 'P', 'Y'], offset: 0 },
  { letters: ['N', 'E', 'W'], offset: 5 },
  { letters: ['Y', 'E', 'A', 'R'], offset: 8 },
];

const FLAG_COLORS = [
  { bg: '#F2C264', text: '#1A244A' }, // Marigold Gold
  { bg: '#FAF3E7', text: '#1A244A' }, // Warm Ivory
  { bg: '#DC4768', text: '#FFFDF9' }, // Rose Crimson
];

/**
 * Festive swallowtail pennant bunting banner ("HAPPY NEW YEAR") strung on a fine gold cord,
 * echoing classic stationery celebration styling in gold, warm cream, and rose-crimson.
 */
export function FestiveBunting({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative mx-auto flex w-full max-w-2xl flex-col items-center overflow-hidden px-2 ${className}`}
    >
      {/* Fine horizontal golden cord */}
      <div
        className="h-[1.5px] w-full"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(242,194,100,0.8) 12%, rgba(242,194,100,0.8) 88%, transparent 100%)',
        }}
      />

      {/* Hanging pennant flags */}
      <div className="flex flex-wrap items-start justify-center gap-x-2.5 gap-y-2 sm:flex-nowrap sm:gap-x-3.5">
        {WORDS.map((word) => (
          <div key={word.letters.join('')} className="flex items-start gap-[3px] sm:gap-[4px]">
            {word.letters.map((char, idx) => {
              const palette = FLAG_COLORS[(word.offset + idx) % FLAG_COLORS.length];
              return (
                <div
                  key={`${char}-${idx}`}
                  className="flex h-8 w-6 items-start justify-center pt-[5px] shadow-[0_6px_14px_-6px_rgba(7,12,34,0.65)] sm:h-9 sm:w-7 sm:pt-[6px]"
                  style={{
                    backgroundColor: palette.bg,
                    color: palette.text,
                    clipPath: 'polygon(0 0, 100% 0, 100% 76%, 50% 100%, 0 76%)',
                  }}
                >
                  <span className="font-display text-xs font-bold leading-none sm:text-[13px]">
                    {char}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
