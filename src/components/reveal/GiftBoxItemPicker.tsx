import {
  Check,
  Gift,
  ImagePlus,
  Music2,
  Play,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useRef, useState } from 'react';
import {
  GIFT_BOX_ITEM_LIBRARY,
  GIFT_SOUND_PRESETS,
  getGiftBoxItemMeta,
  MAX_CUSTOM_GIFT_TITLE_LENGTH,
  MAX_GIFT_NOTE_LENGTH,
} from '../../catalog/giftItems';
import { wishoraAudio } from '../../lib/audio';
import { readCustomAudioFile } from '../../lib/customGift';
import { compressMemoryPhoto } from '../../lib/memories';
import type {
  GiftBoxItemType,
  GiftSoundPreset,
  WishTheme,
} from '../../types/wishora';
import { GiftBoxItemArt } from './GiftBoxItemPop';

interface GiftBoxItemPickerProps {
  selectedItem: GiftBoxItemType;
  giftNote: string;
  soundPreset: GiftSoundPreset;
  customTitle: string;
  customImageUrl: string;
  customAudioUrl: string;
  customAudioName: string;
  theme: WishTheme;
  onChangeItem: (item: GiftBoxItemType) => void;
  onChangeNote: (note: string) => void;
  onChangeSoundPreset: (preset: GiftSoundPreset) => void;
  onChangeCustomTitle: (title: string) => void;
  onChangeCustomImage: (url: string) => void;
  onChangeCustomAudio: (url: string, name: string) => void;
}

export function GiftBoxItemPicker({
  selectedItem,
  giftNote,
  soundPreset,
  customTitle,
  customImageUrl,
  customAudioUrl,
  customAudioName,
  theme,
  onChangeItem,
  onChangeNote,
  onChangeSoundPreset,
  onChangeCustomTitle,
  onChangeCustomImage,
  onChangeCustomAudio,
}: GiftBoxItemPickerProps) {
  const activeMeta = getGiftBoxItemMeta(selectedItem);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageError, setImageError] = useState('');
  const [audioBusy, setAudioBusy] = useState(false);
  const [audioError, setAudioError] = useState('');
  const [testingAudio, setTestingAudio] = useState(false);

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImageBusy(true);
    setImageError('');
    try {
      const { photoDataUrl } = await compressMemoryPhoto(file);
      onChangeCustomImage(photoDataUrl);
      wishoraAudio.playSoftChime(true);
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Could not load image.');
    } finally {
      setImageBusy(false);
    }
  };

  const handleAudioPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAudioBusy(true);
    setAudioError('');
    try {
      const { audioDataUrl, audioName } = await readCustomAudioFile(file);
      onChangeCustomAudio(audioDataUrl, audioName);
      setTestingAudio(false);
    } catch (err) {
      setAudioError(err instanceof Error ? err.message : 'Could not load sound file.');
    } finally {
      setAudioBusy(false);
    }
  };

  const handleToggleTestAudio = () => {
    if (testingAudio) {
      wishoraAudio.stopCustomAudio();
      setTestingAudio(false);
      return;
    }
    if (customAudioUrl) {
      wishoraAudio.playCustomAudio(customAudioUrl, true);
      setTestingAudio(true);
      window.setTimeout(() => setTestingAudio(false), 6000);
    } else {
      wishoraAudio.playGiftSoundPreset(soundPreset, true);
    }
  };

  return (
    <div className="rounded-2xl border border-[#f2c264]/28 bg-[#131c40]/92 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Gift className="h-4 w-4 text-[#f2c264]" />
            <h3 className="font-display text-xl font-semibold text-[#fffdf9]">
              Inside the Gift Box
            </h3>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#c7d0e8]">
            Always opens by default after your 3 surprises — choose which object pops out with its sound effect.
          </p>
        </div>
      </div>

      {/* 8 Selectable New Year Gift Surprise Cards */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {GIFT_BOX_ITEM_LIBRARY.map((item) => {
          const isSelected = selectedItem === item.id;
          return (
            <div
              key={item.id}
              className={`group relative flex flex-col items-center rounded-2xl border p-3 text-center transition-all ${
                isSelected
                  ? 'border-[#f2c264] bg-[#1e2c61] ring-1 ring-[#f2c264]/45'
                  : 'border-[#fffdf9]/12 bg-[#1a2653]/75 hover:border-[#f2c264]/45'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  onChangeItem(item.id);
                  wishoraAudio.playGiftBoxSound(item.id, {
                    customAudioUrl: item.id === 'custom' ? customAudioUrl : undefined,
                    preset: item.id === 'custom' ? soundPreset : item.soundPreset,
                    force: true,
                  });
                }}
                className="flex w-full flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c264]"
              >
                {isSelected && (
                  <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#f2c264] text-[#1a2653]">
                    <Check className="h-3 w-3" />
                  </span>
                )}

                <div className="transition-transform duration-200 group-hover:-translate-y-1">
                  <GiftBoxItemArt
                    item={item.id}
                    accentHex={theme.accentHex}
                    secondaryHex={theme.secondaryHex}
                    customImageUrl={item.id === 'custom' ? customImageUrl : undefined}
                    className={
                      item.id === 'custom' && customImageUrl
                        ? 'h-16 w-20 sm:h-16 sm:w-20'
                        : 'h-16 w-16 sm:h-18 sm:w-18'
                    }
                  />
                </div>

                <p className="mt-2 text-xs font-semibold text-[#fffdf9] sm:text-sm">
                  {item.shortLabel}
                </p>
                <p className="mt-0.5 line-clamp-1 text-[10px] text-[#c7d0e8]">
                  {item.badgeText}
                </p>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  wishoraAudio.playGiftBoxSound(item.id, {
                    customAudioUrl: item.id === 'custom' ? customAudioUrl : undefined,
                    preset: item.id === 'custom' ? soundPreset : item.soundPreset,
                    force: true,
                  });
                }}
                className="mt-2 inline-flex min-h-7 items-center gap-1 rounded-full border border-[#f2c264]/35 bg-[#131c40]/80 px-2.5 py-0.5 text-[10px] font-semibold text-[#f2c264] transition-colors hover:border-[#f2c264] hover:bg-[#f2c264]/20"
              >
                <Volume2 className="h-2.5 w-2.5" />
                <span>Hear SFX</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Expandable Custom Surprise Studio (shown when "Custom" is selected) */}
      {selectedItem === 'custom' && (
        <div className="cream-card mt-5 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#c82e58]">
                Custom Surprise Studio
              </p>
              <h4 className="font-display text-lg font-bold text-[#1a244a]">
                Upload Your Own Image &amp; Sound Effect
              </h4>
            </div>
          </div>

          {/* Custom Title */}
          <div className="mt-4">
            <label
              htmlFor="custom-gift-title"
              className="block text-xs font-semibold text-[#1a244a]"
            >
              Custom Surprise Title{' '}
              <span className="font-normal text-[#555e7a]">(Optional)</span>
            </label>
            <input
              id="custom-gift-title"
              type="text"
              maxLength={MAX_CUSTOM_GIFT_TITLE_LENGTH}
              value={customTitle}
              onChange={(e) => onChangeCustomTitle(e.target.value)}
              placeholder="e.g. Surprise Concert Tickets!"
              className="mt-1.5 block min-h-10 w-full rounded-xl border border-[#d6c7ae] bg-[#fffdf9] px-3.5 py-2 text-sm text-[#1a244a] placeholder:text-[#8c94ab] focus:border-[#c82e58] focus:outline-none focus:ring-2 focus:ring-[#c82e58]/20"
            />
          </div>

          {/* Upload Image + Audio Grid */}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {/* Image uploader */}
            <div className="rounded-xl border border-[#e4d7c1] bg-[#fffdf9] p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1a244a]">
                <ImagePlus className="h-3.5 w-3.5 text-[#c82e58]" />
                <span>Popup Image</span>
              </p>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImagePick}
                className="sr-only"
              />
              {customImageUrl ? (
                <div className="mt-2.5 flex items-center gap-3">
                  <img
                    src={customImageUrl}
                    alt="Uploaded surprise preview"
                    className="h-14 w-14 shrink-0 rounded-lg border border-[#d6c7ae] object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="rounded-full border border-[#d6c7ae] px-3 py-1 text-[11px] font-semibold text-[#1a244a] hover:bg-[#efe5d3]"
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeCustomImage('')}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={imageBusy}
                  onClick={() => imageInputRef.current?.click()}
                  className="mt-2.5 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#c82e58]/45 bg-[#faf3e7] px-3 py-2 text-xs font-semibold text-[#c82e58] hover:bg-[#f2e5d2] disabled:opacity-60"
                >
                  <ImagePlus className="h-4 w-4" />
                  <span>{imageBusy ? 'Processing…' : 'Upload Image (JPG/PNG)'}</span>
                </button>
              )}
              {imageError && <p className="mt-1.5 text-[11px] text-red-600">{imageError}</p>}
            </div>

            {/* Audio uploader */}
            <div className="rounded-xl border border-[#e4d7c1] bg-[#fffdf9] p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1a244a]">
                <Music2 className="h-3.5 w-3.5 text-[#c82e58]" />
                <span>Custom Sound Effect</span>
              </p>
              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.webm"
                onChange={handleAudioPick}
                className="sr-only"
              />
              {customAudioUrl ? (
                <div className="mt-2.5 space-y-2">
                  <p className="truncate text-[11px] font-medium text-[#2d3657]">
                    {customAudioName || 'Custom sound loaded'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleToggleTestAudio}
                      className="inline-flex items-center gap-1 rounded-full bg-[#1a2653] px-3 py-1 text-[11px] font-semibold text-[#f2c264] hover:bg-[#23326b]"
                    >
                      {testingAudio ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      <span>{testingAudio ? 'Stop' : 'Test Sound'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        wishoraAudio.stopCustomAudio();
                        setTestingAudio(false);
                        onChangeCustomAudio('', '');
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={audioBusy}
                  onClick={() => audioInputRef.current?.click()}
                  className="mt-2.5 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#c82e58]/45 bg-[#faf3e7] px-3 py-2 text-xs font-semibold text-[#c82e58] hover:bg-[#f2e5d2] disabled:opacity-60"
                >
                  <Music2 className="h-4 w-4" />
                  <span>{audioBusy ? 'Loading…' : 'Upload Audio (max 2.5 MB)'}</span>
                </button>
              )}
              {audioError && <p className="mt-1.5 text-[11px] text-red-600">{audioError}</p>}
            </div>
          </div>

          {/* Fallback built-in sound presets */}
          <div className="mt-4">
            <p className="text-xs font-semibold text-[#1a244a]">
              Fallback Built-in Sound{' '}
              <span className="font-normal text-[#555e7a]">
                (used when no custom audio is uploaded)
              </span>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {GIFT_SOUND_PRESETS.map((preset) => {
                const active = soundPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onChangeSoundPreset(preset.id);
                      wishoraAudio.playGiftSoundPreset(preset.id, true);
                    }}
                    className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#c82e58] bg-[#c82e58] text-[#fffdf9]'
                        : 'border-[#d6c7ae] bg-[#fffdf9] text-[#1a244a] hover:border-[#c82e58]/60'
                    }`}
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-[#555e7a]">
            Built-in sounds work on every device; custom uploaded image &amp; audio play on this browser/device.
          </p>
        </div>
      )}

      {/* Optional short reveal caption */}
      <div className="mt-5 border-t border-[#fffdf9]/12 pt-4">
        <label htmlFor="gift-box-note" className="block text-xs font-medium text-[#fffdf9]">
          Surprise Tag Note{' '}
          <span className="font-normal text-[#c7d0e8]">
            (Optional · shown under {selectedItem === 'custom' && customTitle.trim() ? customTitle.trim() : activeMeta.shortLabel})
          </span>
        </label>
        <input
          id="gift-box-note"
          type="text"
          maxLength={MAX_GIFT_NOTE_LENGTH}
          value={giftNote}
          onChange={(e) => onChangeNote(e.target.value)}
          placeholder={activeMeta.defaultNote}
          className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#f2c264]/28 bg-[#1a2653] px-3.5 py-2 text-sm text-[#fffdf9] placeholder:text-[#98a6cc] focus:border-[#f2c264] focus:outline-none focus:ring-2 focus:ring-[#f2c264]/30"
        />
        <div className="mt-1 flex items-center justify-between text-[11px] text-[#c7d0e8]">
          <span>
            Always pops out of your 3D Gift Box right after the 3 pre-reveal surprises.
          </span>
          <span className="font-mono-tabular">
            {giftNote.length}/{MAX_GIFT_NOTE_LENGTH}
          </span>
        </div>
      </div>
    </div>
  );
}
