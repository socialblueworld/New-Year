import { AnimatePresence, motion } from 'framer-motion';
import { Maximize2, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface MemoryPhotoCardProps {
  photoDataUrl: string;
  caption?: string;
  accentHex?: string;
  reducedMotion?: boolean;
}

/**
 * Museum-framed luxury keepsake photo card with warm champagne border and
 * serene full-screen lightbox on click/tap.
 */
export function MemoryPhotoCard({
  photoDataUrl,
  caption,
  accentHex = '#f2c264',
  reducedMotion = false,
}: MemoryPhotoCardProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  return (
    <>
      <motion.figure
        initial={reducedMotion ? false : { opacity: 0, y: 18, rotate: -1.5 }}
        animate={{ opacity: 1, y: 0, rotate: -1.2 }}
        whileHover={reducedMotion ? undefined : { rotate: 0, scale: 1.02, y: -3 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto w-full max-w-sm"
      >
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="group relative block w-full overflow-hidden rounded-3xl border-2 bg-[#faf3e7] p-3.5 pb-5 text-left shadow-[0_24px_60px_-20px_rgba(10,16,42,0.55)] transition-shadow hover:shadow-[0_28px_72px_-16px_rgba(242,194,100,0.38)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2c264]"
          style={{ borderColor: accentHex }}
        >
          <div className="relative overflow-hidden rounded-2xl border border-[#e4d7c1] bg-[#16224c]">
            <img
              src={photoDataUrl}
              alt={caption || 'Special New Year memory'}
              referrerPolicy="no-referrer"
              className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#131c40]/40 via-transparent to-transparent opacity-45 transition-opacity group-hover:opacity-65"
            />
            <span
              className="absolute bottom-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#fffdf9]/50 bg-[#131c40]/70 text-[#fffdf9] opacity-90 transition-opacity group-hover:opacity-100"
              aria-hidden="true"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </span>
          </div>

          <figcaption className="mt-3.5 px-1.5 text-center">
            {caption ? (
              <p className="font-display text-lg font-medium italic text-[#1a244a]">
                “{caption}”
              </p>
            ) : (
              <p className="text-xs font-medium tracking-wide text-[#555e7a]">
                A treasured moment · Tap to expand
              </p>
            )}
          </figcaption>
        </button>
      </motion.figure>

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0f1635]/90 p-4 backdrop-blur-md sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo"
              className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#f2c264]/40 bg-[#1a2653]/85 text-[#fffdf9] transition-colors hover:bg-[#c82e58]"
            >
              <X className="h-5 w-5" />
            </button>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] max-w-3xl flex-col items-center overflow-hidden rounded-3xl border-2 border-[#f2c264]/70 bg-[#faf3e7] p-3.5 pb-5 shadow-2xl"
            >
              <img
                src={photoDataUrl}
                alt={caption || 'Special New Year memory'}
                referrerPolicy="no-referrer"
                className="max-h-[72vh] w-auto rounded-2xl object-contain"
              />
              {caption && (
                <p className="font-display mt-3.5 px-4 text-center text-lg font-medium italic text-[#1a244a]">
                  “{caption}”
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
