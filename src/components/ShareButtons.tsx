import { Check, Copy, Send, Share2 } from 'lucide-react';
import { useState } from 'react';

interface ShareButtonsProps {
  wishUrl: string;
  recipientName: string;
  senderName?: string;
  compact?: boolean;
}

export function ShareButtons({ wishUrl, recipientName, senderName, compact = false }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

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

  return (
    <div className={compact ? 'flex flex-wrap items-center gap-2.5' : 'grid grid-cols-1 gap-2.5 sm:grid-cols-2'}>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
      >
        <Share2 className="h-4 w-4 shrink-0" />
        <span>WhatsApp</span>
      </a>

      <a
        href={telegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0369A1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
      >
        <Send className="h-4 w-4 shrink-0" />
        <span>Telegram</span>
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd36a]"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 shrink-0 text-emerald-400" />
            <span className="text-emerald-300">Link Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4 shrink-0" />
            <span>Copy Link</span>
          </>
        )}
      </button>

      {canNativeShare && (
        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#ffd36a]/40 bg-[#ffd36a]/10 px-4 py-2.5 text-sm font-semibold text-[#ffd36a] transition-colors hover:bg-[#ffd36a]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd36a]"
        >
          <Share2 className="h-4 w-4 shrink-0" />
          <span>Share</span>
        </button>
      )}
    </div>
  );
}
