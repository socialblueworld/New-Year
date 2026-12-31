import { Check, Gift } from 'lucide-react';
import {
  GIFT_BOX_ITEM_LIBRARY,
  getGiftBoxItemMeta,
  MAX_GIFT_NOTE_LENGTH,
} from '../../catalog/giftItems';
import { wishoraAudio } from '../../lib/audio';
import type { GiftBoxItemType, WishTheme } from '../../types/wishora';
import { GiftBoxItemArt } from './GiftBoxItemPop';

interface GiftBoxItemPickerProps {
  selectedItem: GiftBoxItemType;
  giftNote: string;
  theme: WishTheme;
  giftBoxInSteps: boolean;
  onChangeItem: (item: GiftBoxItemType) => void;
  onChangeNote: (note: string) => void;
  onAddGiftBoxStep?: () => void;
}

export function GiftBoxItemPicker({
  selectedItem,
  giftNote,
  theme,
  giftBoxInSteps,
  onChangeItem,
  onChangeNote,
  onAddGiftBoxStep,
}: GiftBoxItemPickerProps) {
  const activeMeta = getGiftBoxItemMeta(selectedItem);

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d1229] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Gift className="h-4 w-4 text-[#ffd36a]" />
            <h3 className="font-display text-xl font-semibold text-white">
              Inside the Gift Box
            </h3>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Choose what pops out when the 3D New Year gift box opens.
          </p>
        </div>

        {!giftBoxInSteps && onAddGiftBoxStep && (
          <button
            type="button"
            onClick={() => {
              onAddGiftBoxStep();
              wishoraAudio.playSoftChime(true);
            }}
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#ffd36a]/40 bg-[#ffd36a]/10 px-3 py-1.5 text-xs font-semibold text-[#ffd36a] hover:bg-[#ffd36a]/20"
          >
            <span>Include Gift Box Step</span>
          </button>
        )}
      </div>

      {/* 6 Selectable New Year Gift Surprise Cards */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {GIFT_BOX_ITEM_LIBRARY.map((item) => {
          const isSelected = selectedItem === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onChangeItem(item.id);
                wishoraAudio.playSoftChime(true);
              }}
              className={`group relative flex flex-col items-center rounded-xl border p-3.5 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd36a] ${
                isSelected
                  ? 'border-[#ffd36a] bg-[#161d42] ring-1 ring-[#ffd36a]/40'
                  : 'border-white/10 bg-[#080817]/75 hover:border-white/25'
              }`}
            >
              {isSelected && (
                <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#ffd36a] text-[#080817]">
                  <Check className="h-3 w-3" />
                </span>
              )}

              <div className="transition-transform duration-200 group-hover:-translate-y-1">
                <GiftBoxItemArt
                  item={item.id}
                  accentHex={theme.accentHex}
                  secondaryHex={theme.secondaryHex}
                  className="h-16 w-16 sm:h-20 sm:w-20"
                />
              </div>

              <p className="mt-2 text-xs font-semibold text-white sm:text-sm">
                {item.shortLabel}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-400">
                {item.badgeText}
              </p>
            </button>
          );
        })}
      </div>

      {/* Optional short reveal caption */}
      <div className="mt-5 border-t border-white/10 pt-4">
        <label htmlFor="gift-box-note" className="block text-xs font-medium text-slate-200">
          Surprise Tag Note{' '}
          <span className="font-normal text-slate-400">(Optional · shown under {activeMeta.shortLabel})</span>
        </label>
        <input
          id="gift-box-note"
          type="text"
          maxLength={MAX_GIFT_NOTE_LENGTH}
          value={giftNote}
          onChange={(e) => onChangeNote(e.target.value)}
          placeholder={activeMeta.defaultNote}
          className="mt-1.5 block min-h-11 w-full rounded-xl border border-white/15 bg-[#080817] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#ffd36a] focus:outline-none focus:ring-2 focus:ring-[#ffd36a]/30"
        />
        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
          <span>
            {giftBoxInSteps
              ? 'Pops right out of the 3D Gift Box during the surprise reveal.'
              : 'Shown when your wish gift opens on the Ready screen (or add Gift Box step above).'}
          </span>
          <span className="font-mono-tabular">
            {giftNote.length}/{MAX_GIFT_NOTE_LENGTH}
          </span>
        </div>
      </div>
    </div>
  );
}
