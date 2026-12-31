export type ThemeEffectType =
  | 'fireworks_gold'
  | 'hearts_romantic'
  | 'balloons_celebration'
  | 'winter_snow';

export type RevealStepType =
  | 'envelope'
  | 'balloons_lanterns'
  | 'countdown_fireworks'
  | 'cut_ribbon'
  | 'winter_snowglobe';

export type RevealStepSequence = [RevealStepType, RevealStepType, RevealStepType];

export type GiftBoxItemType =
  | 'message_scroll'
  | 'crackers'
  | 'bouquet'
  | 'ring'
  | 'chocolate_box'
  | 'champagne'
  | 'lucky_charm'
  | 'custom';

export type GiftSoundPreset = 'fanfare' | 'crackers' | 'romantic' | 'chime';

export type WishStatus = 'published' | 'disabled';

export type CelebrationTargetMode = 'local_midnight' | 'custom';

export interface CelebrationTarget {
  mode: CelebrationTargetMode;
  customIso?: string;
  timezoneLabel?: string;
}

export interface WishMemoryRecord {
  slug: string;
  photoDataUrl: string;
  caption: string;
}

export interface WishTheme {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  accentHex: string;
  secondaryHex: string;
  bgGradient: string;
  boxBaseHex: string;
  ribbonHex: string;
  effectType: ThemeEffectType;
  isActive: boolean;
  sortOrder: number;
}

export interface Wish {
  id: string;
  uniqueSlug: string;
  recipientName: string;
  senderName: string | null;
  personalMessage: string | null;
  themeId: string;
  revealSteps: RevealStepSequence;
  ambientMusic: boolean;
  giftBoxItem?: GiftBoxItemType;
  giftBoxNote?: string;
  giftSoundPreset?: GiftSoundPreset;
  customGiftTitle?: string;
  envelopeMessage?: string;
  memoryPhotoUrl?: string;
  memoryCaption?: string;
  celebrationTarget?: CelebrationTarget;
  status: WishStatus;
  createdAt: string;
  publishedAt: string | null;
  viewCount: number;
}

export interface WishDraft {
  recipientName: string;
  senderName: string;
  personalMessage: string;
  themeId: string;
  revealSteps: RevealStepSequence;
  ambientMusic: boolean;
  giftBoxItem: GiftBoxItemType;
  giftBoxNote: string;
  giftSoundPreset: GiftSoundPreset;
  customGiftTitle: string;
  customGiftImageUrl: string;
  customGiftAudioUrl: string;
  customGiftAudioName: string;
  envelopeMessage: string;
  memoryPhotoUrl: string;
  memoryCaption: string;
  celebrationTarget: CelebrationTarget;
}

export interface ServerConfig {
  adminPasscodeConfigured: boolean;
}

export interface AdminDashboardStats {
  totalWishes: number;
  publishedWishes: number;
  disabledWishes: number;
  activeThemes: number;
  totalViews: number;
}

export type AppRoute =
  | { view: 'home' }
  | { view: 'create'; initialThemeId?: string }
  | { view: 'wish'; slug: string }
  | { view: 'admin' }
  | { view: 'legal'; tab: 'privacy' | 'terms' };
