interface SoundBarsProps {
  active: boolean;
  colorClass?: string;
}

/**
 * Tiny animated equalizer bars reflecting real active audio playback state.
 * Stays completely still and muted when sound is paused or locked.
 */
export function SoundBars({ active, colorClass = 'bg-[#f7d57e]' }: SoundBarsProps) {
  return (
    <span aria-hidden="true" className="inline-flex h-3.5 items-end gap-[2px]">
      {[0, 1, 2, 3].map((idx) => (
        <span
          key={idx}
          className={`w-[2px] rounded-full transition-all duration-200 ${colorClass} ${
            active ? 'wishora-eq-bar' : 'h-1 opacity-40'
          }`}
          style={
            active
              ? { animationDelay: `${idx * 140}ms` }
              : undefined
          }
        />
      ))}
    </span>
  );
}
