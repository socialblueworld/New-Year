import { ExternalLink, UserPlus } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { GiftBoxItemType } from '../types/wishora';
import { ShareButtons } from './ShareButtons';

interface QuickFriendShareProps {
  baseSlug: string;
  currentRecipientName: string;
  giftBoxItem?: GiftBoxItemType;
  accentHex?: string;
  compact?: boolean;
}

function buildPersonalizedWishUrl(
  slug: string,
  friendName: string,
  senderName: string,
  giftBoxItem?: GiftBoxItemType
): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const path = `${origin}/wish/${encodeURIComponent(slug)}`;
  const cleanFriend = friendName.trim().slice(0, 48);
  const cleanSender = senderName.trim().slice(0, 48);
  const params = new URLSearchParams();
  if (cleanFriend) params.set('to', cleanFriend);
  if (cleanSender) params.set('from', cleanSender);
  if (giftBoxItem && giftBoxItem !== 'message_scroll') params.set('gift', giftBoxItem);
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

export function QuickFriendShare({
  baseSlug,
  currentRecipientName,
  giftBoxItem,
  accentHex = '#FFD36A',
  compact = false,
}: QuickFriendShareProps) {
  const [friendName, setFriendName] = useState('');
  const [senderName, setSenderName] = useState('');

  const cleanFriend = friendName.trim().slice(0, 48);
  const cleanSender = senderName.trim().slice(0, 48);

  const shareUrl = useMemo(
    () => buildPersonalizedWishUrl(baseSlug, cleanFriend, cleanSender, giftBoxItem),
    [baseSlug, cleanFriend, cleanSender, giftBoxItem]
  );

  const effectiveRecipient = cleanFriend || currentRecipientName;

  return (
    <div
      className={
        compact
          ? 'w-full rounded-2xl border border-white/15 bg-[#060714]/55 p-4 text-left sm:p-5'
          : 'rounded-2xl border border-white/10 bg-[#0d1229] p-5 text-left sm:p-6'
      }
    >
      <div className="flex items-center gap-2">
        <UserPlus className="h-4 w-4 shrink-0" style={{ color: accentHex }} />
        <h3 className="font-display text-base font-semibold text-white sm:text-lg">
          Share With a Friend
        </h3>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-slate-400">
        Enter your friend’s name to create a personalized link you can send instantly.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label htmlFor={`friend-name-${baseSlug}`} className="sr-only">
            Friend’s Name
          </label>
          <input
            id={`friend-name-${baseSlug}`}
            type="text"
            maxLength={48}
            value={friendName}
            onChange={(e) => setFriendName(e.target.value)}
            placeholder="Friend's name (e.g. Rahul)"
            className="block min-h-11 w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#ffd36a] focus:outline-none focus:ring-2 focus:ring-[#ffd36a]/30"
          />
        </div>
        <div>
          <label htmlFor={`sender-name-${baseSlug}`} className="sr-only">
            Your Name (Optional)
          </label>
          <input
            id={`sender-name-${baseSlug}`}
            type="text"
            maxLength={48}
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Your name (optional)"
            className="block min-h-11 w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#ffd36a] focus:outline-none focus:ring-2 focus:ring-[#ffd36a]/30"
          />
        </div>
      </div>

      {cleanFriend && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#080817]/70 px-3 py-2 text-xs">
          <span className="truncate text-slate-300">
            Ready for <span className="font-semibold text-white">{cleanFriend}</span>
            {cleanSender ? (
              <>
                {' '}
                from <span className="font-medium text-white">{cleanSender}</span>
              </>
            ) : null}
          </span>
          <a
            href={shareUrl}
            className="inline-flex shrink-0 items-center gap-1 font-semibold hover:underline"
            style={{ color: accentHex }}
          >
            <span>Open</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}

      <div className="mt-4">
        <ShareButtons
          wishUrl={shareUrl}
          recipientName={effectiveRecipient}
          senderName={cleanSender || undefined}
          compact
        />
      </div>
    </div>
  );
}
