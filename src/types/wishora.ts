export type ThemeEffectType =
  | 'fireworks_gold'
  | 'hearts_romantic'
  | 'aurora_magical'
  | 'balloons_celebration'
  | 'fireworks_royal';

export type RevealStepType =
  | 'envelope'
  | 'balloons_lanterns'
  | 'gift_box'
  | 'countdown_fireworks'
  | 'cut_ribbon'
  | 'scratch_foil';

export type RevealStepSequence = [RevealStepType, RevealStepType, RevealStepType];

export type GiftBoxItemType =
  | 'message_scroll'
  | 'ring'
  | 'chocolate_box'
  | 'bouquet'
  | 'champagne'
  | 'lucky_charm';

export type WishStatus = 'published' | 'disabled';

export type CelebrationTargetMode = 'local_midnight' | 'custom';

export interface CelebrationTarget {
  mode: CelebrationTargetMode;
  customIso?: string;
  timezoneLabel?: string;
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
