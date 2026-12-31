import type { GiftBoxItemType, GiftSoundPreset } from '../types/wishora';

export interface GiftBoxItemMeta {
  id: GiftBoxItemType;
  name: string;
  shortLabel: string;
  tagline: string;
  defaultNote: string;
  badgeText: string;
  soundPreset: GiftSoundPreset;
  soundLabel: string;
}

export const DEFAULT_GIFT_BOX_ITEM: GiftBoxItemType = 'crackers';
export const MAX_GIFT_NOTE_LENGTH = 80;
export const MAX_CUSTOM_GIFT_TITLE_LENGTH = 36;

export const GIFT_SOUND_PRESETS: { id: GiftSoundPreset; label: string }[] = [
  { id: 'crackers', label: 'Crackers Boom' },
  { id: 'romantic', label: 'Romantic Melody' },
  { id: 'fanfare', label: 'Gala Fanfare' },
  { id: 'chime', label: 'Magic Chime' },
];

export const GIFT_BOX_ITEM_LIBRARY: GiftBoxItemMeta[] = [
  {
    id: 'crackers',
    name: 'Festive Crackers Burst',
    shortLabel: 'Crackers',
    tagline: 'Popping firecrackers, golden sparklers, and booming New Year bursts.',
    defaultNote: 'Boom! Wishing you a sparkling, joyful 2027!',
    badgeText: 'Boom & Spark',
    soundPreset: 'crackers',
    soundLabel: 'Cracker burst SFX',
  },
  {
    id: 'bouquet',
    name: 'Romantic Rose Bouquet',
    shortLabel: 'Flowers',
    tagline: 'Blooming crimson roses paired with a warm romantic melody.',
    defaultNote: 'May your new year bloom with warmth, love, and joy.',
    badgeText: 'Romantic Bloom',
    soundPreset: 'romantic',
    soundLabel: 'Romantic melody',
  },
  {
    id: 'message_scroll',
    name: 'Golden Message Scroll',
    shortLabel: 'Message',
    tagline: 'A rolled gold-ribbon scroll unveiling a special New Year note.',
    defaultNote: 'A wish sealed in gold just for your 2027.',
    badgeText: 'Secret Note',
    soundPreset: 'chime',
    soundLabel: 'Golden chime',
  },
  {
    id: 'ring',
    name: 'Diamond Promise Ring',
    shortLabel: 'Ring',
    tagline: 'A sparkling diamond ring rising inside a royal velvet box.',
    defaultNote: 'Here is to forever memories and bright beginnings.',
    badgeText: 'Forever Sparkle',
    soundPreset: 'romantic',
    soundLabel: 'Romantic shimmer',
  },
  {
    id: 'chocolate_box',
    name: 'Luxury Chocolate Box',
    shortLabel: 'Chocolates',
    tagline: 'A velvet truffle box tied with satin ribbon for a sweet year.',
    defaultNote: 'Wishing you a 2027 as sweet as every moment we share.',
    badgeText: 'Sweet Surprise',
    soundPreset: 'fanfare',
    soundLabel: 'Festive pop',
  },
  {
    id: 'champagne',
    name: 'Midnight Toast Flutes',
    shortLabel: 'Toast',
    tagline: 'Clinking golden glasses bursting with sparkling New Year bubbles.',
    defaultNote: 'Cheers to big dreams, laughter, and our best year yet.',
    badgeText: 'Cheers 2027',
    soundPreset: 'fanfare',
    soundLabel: 'Celebration fanfare',
  },
  {
    id: 'lucky_charm',
    name: '2027 Lucky Star Charm',
    shortLabel: 'Lucky Star',
    tagline: 'A radiant golden star lantern carrying luck and good wishes.',
    defaultNote: 'May good fortune and calm peace guide every step of 2027.',
    badgeText: 'Good Fortune',
    soundPreset: 'chime',
    soundLabel: 'Lucky star chime',
  },
  {
    id: 'custom',
    name: 'Custom Image & Sound',
    shortLabel: 'Custom',
    tagline: 'Upload your own photo and sound effect to pop out of the gift box.',
    defaultNote: 'A one-of-a-kind surprise made just for you!',
    badgeText: 'Your Photo & SFX',
    soundPreset: 'fanfare',
    soundLabel: 'Your custom sound',
  },
];

export function getGiftBoxItemMeta(id: GiftBoxItemType | undefined): GiftBoxItemMeta {
  return (
    GIFT_BOX_ITEM_LIBRARY.find((item) => item.id === id) ?? GIFT_BOX_ITEM_LIBRARY[0]
  );
}

export function normalizeGiftBoxItem(raw: unknown): GiftBoxItemType {
  if (typeof raw === 'string' && GIFT_BOX_ITEM_LIBRARY.some((item) => item.id === raw)) {
    return raw as GiftBoxItemType;
  }
  return DEFAULT_GIFT_BOX_ITEM;
}

export function normalizeGiftSoundPreset(raw: unknown, fallback: GiftSoundPreset = 'fanfare'): GiftSoundPreset {
  if (raw === 'crackers' || raw === 'romantic' || raw === 'fanfare' || raw === 'chime') {
    return raw;
  }
  return fallback;
}
