import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, Share2, X } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { wishoraAudio } from '../lib/audio';

interface QrShareModalProps {
  open: boolean;
  wishUrl: string;
  recipientName: string;
  senderName?: string;
  onClose: () => void;
}

function sanitizeFileSlug(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28);
  return cleaned || 'friend';
}

export function QrShareModal({
  open,
  wishUrl,
  recipientName,
  senderName,
  onClose,
}: QrShareModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    wishoraAudio.playSoftChime();
    let cancelled = false;
    setError('');
    QRCode.toDataURL(wishUrl, {
      width: 520,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#16224C',
        light: '#FFFDF9',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setError('Could not generate the QR code for this link.');
      });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, wishUrl, onClose]);

  const buildPosterBlob = async (): Promise<Blob> => {
    const canvas = document.createElement('canvas');
    const W = 720;
    const H = 920;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    // Royal Navy celebration poster backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#16224C');
    bg.addColorStop(0.55, '#131C40');
    bg.addColorStop(1, '#1B2858');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle warm champagne top glow
    const glow = ctx.createRadialGradient(W / 2, 160, 20, W / 2, 160, 380);
    glow.addColorStop(0, 'rgba(242, 194, 100, 0.24)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Gold double border frame
    ctx.strokeStyle = 'rgba(242, 194, 100, 0.62)';
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.strokeStyle = 'rgba(242, 194, 100, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(42, 42, W - 84, H - 84);

    // Brand kicker
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F2C264';
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('WISHORA  ·  NEW YEAR 2027', W / 2, 108);

    // Recipient Headline
    ctx.fillStyle = '#FFFDF9';
    ctx.font = '600 44px "Playfair Display", Georgia, serif';
    const label = `For ${recipientName}`.slice(0, 26);
    ctx.fillText(label, W / 2, 174);

    if (senderName) {
      ctx.fillStyle = '#DCE2F2';
      ctx.font = '400 22px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(`From ${senderName}`.slice(0, 32), W / 2, 216);
    }

    // Generate crisp high-res QR matrix
    const qrCanvas = document.createElement('canvas');
    await QRCode.toCanvas(qrCanvas, wishUrl, {
      width: 416,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#16224C',
        light: '#FFFDF9',
      },
    });

    // Warm cream QR card container
    const cardSize = 468;
    const cardX = (W - cardSize) / 2;
    const cardY = 258;
    ctx.fillStyle = '#FAF3E7';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardSize, cardSize, 28);
    ctx.fill();

    ctx.drawImage(qrCanvas, cardX + 26, cardY + 26, cardSize - 52, cardSize - 52);

    // Footer instruction
    ctx.fillStyle = '#F2C264';
    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Scan to unwrap your 2027 surprise', W / 2, 790);

    ctx.fillStyle = '#C6CFE8';
    ctx.font = '400 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Open with any phone camera — works free, no login', W / 2, 830);

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not export QR image'));
      }, 'image/png');
    });
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const blob = await buildPosterBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wishora-2027-qr-${sanitizeFileSlug(recipientName)}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError('Could not download the QR card right now.');
    } finally {
      setDownloading(false);
    }
  };

  const handleShareCard = async () => {
    try {
      const blob = await buildPosterBlob();
      const file = new File([blob], `wishora-2027-${sanitizeFileSlug(recipientName)}.png`, {
        type: 'image/png',
      });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Happy New Year 2027, ${recipientName}`,
          text: `Scan this QR code or open the link to unwrap your New Year 2027 surprise: ${wishUrl}`,
          files: [file],
        });
        return;
      }
      if (typeof navigator.share === 'function') {
        await navigator.share({
          title: `Happy New Year 2027, ${recipientName}`,
          url: wishUrl,
        });
        return;
      }
      await handleDownload();
    } catch {
      // User dismissed native share sheet
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(wishUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = wishUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0f1635]/85 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="qr-modal-title"
            className="cream-card relative w-full max-w-sm rounded-3xl p-6 text-center shadow-[0_32px_80px_-20px_rgba(8,14,38,0.65)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close QR code"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#d6c7ae] bg-[#fffdf9] text-[#1a244a] transition-colors hover:bg-[#efe5d3]"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#c82e58]">
              SCAN TO OPEN
            </p>
            <h2
              id="qr-modal-title"
              className="font-display mt-1.5 text-2xl font-bold text-[#1a244a]"
            >
              For {recipientName}
            </h2>
            {senderName && (
              <p className="mt-0.5 text-xs text-[#555e7a]">From {senderName}</p>
            )}

            <div className="mx-auto mt-5 flex aspect-square w-full max-w-[236px] items-center justify-center rounded-2xl border border-[#e4d7c1] bg-[#fffdf9] p-3.5 shadow-[0_14px_34px_-16px_rgba(26,38,83,0.22)]">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR code for ${recipientName}'s New Year 2027 wish`}
                  className="h-full w-full rounded-lg object-contain"
                />
              ) : (
                <span className="text-xs text-[#555e7a]">Generating QR code…</span>
              )}
            </div>

            {error && <p className="mt-3 text-xs text-[#b02249]">{error}</p>}

            <p className="mt-3 truncate rounded-xl border border-[#e4d7c1] bg-[#fffdf9] px-3 py-1.5 font-mono-tabular text-[11px] text-[#555e7a]">
              {wishUrl}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownload}
                disabled={downloading || !qrDataUrl}
                className="crimson-button inline-flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-bold disabled:opacity-60"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>{downloading ? 'Saving…' : 'Save QR Card'}</span>
              </button>

              <button
                type="button"
                onClick={handleShareCard}
                disabled={!qrDataUrl}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#1a2653]/25 bg-[#1a2653] px-3 py-2 text-xs font-semibold text-[#fffdf9] transition-colors hover:bg-[#23326b] disabled:opacity-60"
              >
                <Share2 className="h-4 w-4 shrink-0 text-[#f2c264]" />
                <span>Share QR</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="mt-2.5 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#d6c7ae] bg-[#fffdf9] px-3 py-2 text-xs font-semibold text-[#1a244a] transition-colors hover:bg-[#efe5d3]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                  <span className="text-emerald-800">Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Wish Link</span>
                </>
              )}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
