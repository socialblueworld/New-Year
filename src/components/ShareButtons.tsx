import { Check, Copy, QrCode, Send, Share2 } from 'lucide-react';
import { useState } from 'react';
import { QrShareModal } from './QrShareModal';

interface ShareButtonsProps {
  wishUrl: string;
  recipientName: string;
  senderName?: string;
  compact?: boolean;
  surface?: 'dark' | 'cream';
}

export function ShareButtons({
  wishUrl,
  recipientName,
  senderName,
  compact = false,
  surface = 'dark',
}: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const isCream = surface === 'cream';

  const shareText = senderName
    ? `${senderName} sent a special New Year 2027 surprise for ${recipientName}! Open your wish here: ${wishUrl}`
    : `Someone created a special New Year 2027 surprise for ${recipientName}! Open your wish here: ${wishUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(wishUrl)}&text=${encodeURIComponent(
    senderName
      ? `${senderName} sent a special New Year 2027 surprise for ${recipientName}!`
      : `A special New Year 2027 surprise for ${recipientName}!`
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(wishUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for clipboard-restricted iframes
      const input = document.createElement('input');
      input.value = wishUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleNativeShare = async () => {
    if (!canNativeShare) {
      await handleCopy();
      return;
    }
    try {
      await navigator.share({
        title: `Happy New Year 2027, ${recipientName}`,
        text: senderName
          ? `${senderName} sent you a personalized New Year 2027 wish.`
          : 'Open this personalized New Year 2027 wish created on Wishora.',
        url: wishUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const neutralBtnClass = isCream
    ? 'border-[#d6c7ae] bg-[#fffdf9] text-[#1a244a] hover:border-[#1a2653]/45 hover:bg-[#f6ede0] focus-visible:outline-[#1a2653]'
    : 'border-[#f2c264]/28 bg-[#1d2b5f]/70 text-[#fffdf9] hover:border-[#f2c264]/55 hover:bg-[#24346f] focus-visible:outline-[#f2c264]';

  const qrBtnClass = isCream
    ? 'border-[#c82e58]/40 bg-[#c82e58]/10 text-[#b02249] hover:bg-[#c82e58]/18 focus-visible:outline-[#c82e58]'
    : 'border-[#f2c264]/55 bg-[#f2c264]/14 text-[#f2c264] hover:bg-[#f2c264]/24 focus-visible:outline-[#f2c264]';

  return (
    <div className={compact ? 'flex flex-wrap items-center gap-2.5' : 'grid grid-cols-1 gap-2.5 sm:grid-cols-2'}>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#15803d] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]"
      >
        <Share2 className="h-4 w-4 shrink-0" />
        <span>WhatsApp</span>
      </a>

      <a
        href={telegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#0369a1] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#075985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369a1]"
      >
        <Send className="h-4 w-4 shrink-0" />
        <span>Telegram</span>
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${neutralBtnClass}`}
      >
        {copied ? (
          <>
            <Check className={`h-4 w-4 shrink-0 ${isCream ? 'text-emerald-700' : 'text-emerald-300'}`} />
            <span className={isCream ? 'text-emerald-800' : 'text-emerald-200'}>Link Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4 shrink-0" />
            <span>Copy Link</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => setQrOpen(true)}
        className={`inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${qrBtnClass}`}
      >
        <QrCode className="h-4 w-4 shrink-0" />
        <span>QR Code</span>
      </button>

      {canNativeShare && (
        <button
          type="button"
          onClick={handleNativeShare}
          className={`inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${neutralBtnClass}`}
        >
          <Share2 className="h-4 w-4 shrink-0" />
          <span>Share</span>
        </button>
      )}

      <QrShareModal
        open={qrOpen}
        wishUrl={wishUrl}
        recipientName={recipientName}
        senderName={senderName}
        onClose={() => setQrOpen(false)}
      />
    </div>
  );
}
