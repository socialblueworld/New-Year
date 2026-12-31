import type { GiftBoxItemType } from '../types/wishora';

export interface GiftBoxItemMeta {
  id: GiftBoxItemType;
  name: string;
  shortLabel: string;
  tagline: string;
  defaultNote: string;
  badgeText: string;
}

export const DEFAULT_GIFT_BOX_ITEM: GiftBoxItemType = 'message_scroll';
export const MAX_GIFT_NOTE_LENGTH = 80;

export const GIFT_BOX_ITEM_LIBRARY: GiftBoxItemMeta[] = [
  {
    id: 'message_scroll',
    name: 'Golden Message Scroll',
    shortLabel: 'Message',
    tagline: 'A rolled gold-ribbon scroll unveiling a special New Year note.',
    defaultNote: 'A wish sealed in gold just for your 2027.',
    badgeText: 'Secret Note',
  },
  {
    id: 'ring',
    name: 'Diamond Promise Ring',
    shortLabel: 'Ring',
    tagline: 'A sparkling diamond ring rising inside a royal velvet box.',
    defaultNote: 'Here is to forever memories and bright beginnings.',
    badgeText: 'Forever Sparkle',
  },
  {
    id: 'chocolate_box',
    name: 'Luxury Chocolate Box',
    shortLabel: 'Chocolates',
    tagline: 'A velvet truffle box tied with satin ribbon for a sweet year.',
    defaultNote: 'Wishing you a 2027 as sweet as every moment we share.',
    badgeText: 'Sweet Surprise',
  },
  {
    id: 'bouquet',
    name: 'Rose & Gold Bouquet',
    shortLabel: 'Bouquet',
    tagline: 'Blooming crimson roses wrapped in midnight & gold foil.',
    defaultNote: 'May your new year bloom with warmth, love, and joy.',
    badgeText: 'Festive Blooms',
  },
  {
    id: 'champagne',
    name: 'Midnight Toast Flutes',
    shortLabel: 'Toast',
    tagline: 'Clinking golden glasses bursting with sparkling New Year bubbles.',
    defaultNote: 'Cheers to big dreams, laughter, and our best year yet.',
    badgeText: 'Cheers 2027',
  },
  {
    id: 'lucky_charm',
    name: '2027 Lucky Star Charm',
    shortLabel: 'Lucky Star',
    tagline: 'A radiant golden star lantern carrying luck and good wishes.',
    defaultNote: 'May good fortune and calm peace guide every step of 2027.',
    badgeText: 'Good Fortune',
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
