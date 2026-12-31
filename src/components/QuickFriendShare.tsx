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
          ? 'cream-card w-full rounded-3xl p-5 text-left sm:p-6'
          : 'cream-card rounded-3xl p-6 text-left sm:p-7'
      }
    >
      <div className="flex items-center gap-2">
        <UserPlus className="h-4.5 w-4.5 shrink-0 text-[#c82e58]" />
        <h3 className="font-display text-lg font-bold text-[#1a244a] sm:text-xl">
          Share With a Friend
        </h3>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-[#555e7a]">
        Type your friend’s name to get a personalized link and scannable QR card instantly.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`friend-name-${baseSlug}`}
            className="mb-1 block text-xs font-semibold text-[#1a244a]"
          >
            Friend’s Name
          </label>
          <input
            id={`friend-name-${baseSlug}`}
            type="text"
            maxLength={48}
            value={friendName}
            onChange={(e) => setFriendName(e.target.value)}
            placeholder="e.g. Rahul"
            className="block min-h-11 w-full rounded-xl border border-[#ddd0ba] bg-[#fffdf9] px-3.5 py-2 text-sm text-[#1a244a] placeholder:text-[#8b93a8] focus:border-[#c82e58] focus:outline-none focus:ring-2 focus:ring-[#c82e58]/20"
          />
        </div>
        <div>
          <label
            htmlFor={`sender-name-${baseSlug}`}
            className="mb-1 block text-xs font-semibold text-[#1a244a]"
          >
            Your Name <span className="font-normal text-[#6e768e]">(Optional)</span>
          </label>
          <input
            id={`sender-name-${baseSlug}`}
            type="text"
            maxLength={48}
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="e.g. Gopal"
            className="block min-h-11 w-full rounded-xl border border-[#ddd0ba] bg-[#fffdf9] px-3.5 py-2 text-sm text-[#1a244a] placeholder:text-[#8b93a8] focus:border-[#c82e58] focus:outline-none focus:ring-2 focus:ring-[#c82e58]/20"
          />
        </div>
      </div>

      {cleanFriend && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e4d7c1] bg-[#fffdf9] px-3.5 py-2 text-xs">
          <span className="truncate text-[#555e7a]">
            Ready for <span className="font-bold text-[#1a244a]">{cleanFriend}</span>
            {cleanSender ? (
              <>
                {' '}
                from <span className="font-semibold text-[#1a244a]">{cleanSender}</span>
              </>
            ) : null}
          </span>
          <a
            href={shareUrl}
            className="inline-flex shrink-0 items-center gap-1 font-bold text-[#c82e58] hover:underline"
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
          surface="cream"
          compact
        />
      </div>
    </div>
  );
}
