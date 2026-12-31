import { DEFAULT_GIFT_BOX_ITEM, MAX_GIFT_NOTE_LENGTH, normalizeGiftBoxItem } from '../catalog/giftItems';
import { DEFAULT_CELEBRATION_TARGET, normalizeCelebrationTarget } from './countdown';
import { DEFAULT_REVEAL_STEPS, normalizeRevealSteps } from '../catalog/revealSteps';
import { DEFAULT_THEMES } from '../catalog/themes';
import type {
  AdminDashboardStats,
  CelebrationTarget,
  GiftBoxItemType,
  RevealStepSequence,
  Wish,
  WishTheme,
} from '../types/wishora';

const STORAGE_KEYS = {
  wishes: 'wishora_mvp_wishes_v3',
  themes: 'wishora_mvp_themes_v1',
  adminHash: 'wishora_mvp_admin_cred_v1',
  soundEnabled: 'wishora_pref_sound_v1',
  homeTarget: 'wishora_pref_target_v1',
} as const;

interface StoredDatabase {
  wishes: Wish[];
  themes: WishTheme[];
}

interface AdminCredential {
  saltHex: string;
  hashHex: string;
  createdAt: string;
}

function generateRandomToken(length = 8): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export function generateWishSlug(): string {
  return `ny2027-${generateRandomToken(8)}`;
}

function daysAgoIso(days: number, hoursOffset = 0): string {
  const date = new Date(Date.now() - days * 86_400_000 - hoursOffset * 3_600_000);
  return date.toISOString();
}

function hydrateWish(raw: Wish): Wish {
  return {
    ...raw,
    revealSteps: normalizeRevealSteps(raw.revealSteps),
    ambientMusic: typeof raw.ambientMusic === 'boolean' ? raw.ambientMusic : true,
    giftBoxItem: normalizeGiftBoxItem(raw.giftBoxItem),
    giftBoxNote: typeof raw.giftBoxNote === 'string' ? raw.giftBoxNote.slice(0, MAX_GIFT_NOTE_LENGTH) : '',
    celebrationTarget: normalizeCelebrationTarget(raw.celebrationTarget),
  };
}

function buildSeedDatabase(): StoredDatabase {
  const wishes: Wish[] = [
    {
      id: 'w-seed-1',
      uniqueSlug: 'ny2027-PriyaDemo',
      recipientName: 'Priya',
      senderName: 'Gopal',
      personalMessage:
        'May this New Year bring endless happiness, good health, success, and beautiful memories into your life.',
      themeId: 'theme-golden-luxury',
      revealSteps: ['envelope', 'balloons_lanterns', 'gift_box'],
      ambientMusic: true,
      giftBoxItem: 'message_scroll',
      giftBoxNote: 'Open your heart to every bright blessing 2027 brings.',
      status: 'published',
      createdAt: daysAgoIso(0, 2),
      publishedAt: daysAgoIso(0, 2),
      viewCount: 14,
    },
    {
      id: 'w-seed-2',
      uniqueSlug: 'ny2027-RheaGlow',
      recipientName: 'Rhea Sharma',
      senderName: 'Kabir',
      personalMessage:
        'Every chapter feels brighter with you beside me. Wishing us a magical 2027 filled with laughter.',
      themeId: 'theme-romantic',
      revealSteps: ['cut_ribbon', 'scratch_foil', 'envelope'],
      ambientMusic: true,
      giftBoxItem: 'ring',
      giftBoxNote: 'Forever grateful for every moment together.',
      status: 'published',
      createdAt: daysAgoIso(1, 5),
      publishedAt: daysAgoIso(1, 5),
      viewCount: 9,
    },
    {
      id: 'w-seed-3',
      uniqueSlug: 'ny2027-AmanStar',
      recipientName: 'Aman Verma',
      senderName: 'Ankit',
      personalMessage:
        'Cheers to bold goals, peaceful mornings, and late-night road trips in 2027. Happy New Year, brother!',
      themeId: 'theme-royal-blue',
      revealSteps: ['balloons_lanterns', 'countdown_fireworks', 'gift_box'],
      ambientMusic: false,
      giftBoxItem: 'champagne',
      giftBoxNote: 'Cheers to an unforgettable 2027, brother!',
      status: 'published',
      createdAt: daysAgoIso(2, 4),
      publishedAt: daysAgoIso(2, 4),
      viewCount: 6,
    },
    {
      id: 'w-seed-4',
      uniqueSlug: 'ny2027-SnehaJoy',
      recipientName: 'Sneha Patel',
      senderName: null,
      personalMessage:
        'Wishing you sparkling moments, calm strength, and every dream turning real this coming year.',
      themeId: 'theme-magical-night',
      revealSteps: ['scratch_foil', 'envelope', 'countdown_fireworks'],
      ambientMusic: true,
      status: 'published',
      createdAt: daysAgoIso(4, 1),
      publishedAt: daysAgoIso(4, 1),
      viewCount: 11,
    },
    {
      id: 'w-seed-5',
      uniqueSlug: 'ny2027-DevParty',
      recipientName: 'Dev & Team',
      senderName: 'Meera',
      personalMessage:
        'Thank you for an unforgettable year together. Here is to celebrating bigger wins in 2027!',
      themeId: 'theme-celebration',
      revealSteps: ['cut_ribbon', 'balloons_lanterns', 'countdown_fireworks'],
      ambientMusic: true,
      status: 'published',
      createdAt: daysAgoIso(6, 3),
      publishedAt: daysAgoIso(6, 3),
      viewCount: 22,
    },
    {
      id: 'w-seed-6',
      uniqueSlug: 'ny2027-DiyaWish',
      recipientName: 'Diya Nair',
      senderName: 'Rohan',
      personalMessage:
        'May your home stay full of warmth, music, and new beginnings all through 2027.',
      themeId: 'theme-golden-luxury',
      revealSteps: ['envelope', 'cut_ribbon', 'gift_box'],
      ambientMusic: true,
      giftBoxItem: 'bouquet',
      giftBoxNote: 'Sending warm roses and golden wishes for 2027.',
      status: 'published',
      createdAt: daysAgoIso(1, 1),
      publishedAt: daysAgoIso(1, 1),
      viewCount: 4,
    },
    {
      id: 'w-seed-7',
      uniqueSlug: 'ny2027-Arjun27',
      recipientName: 'Arjun',
      senderName: 'Nisha',
      personalMessage: 'Sending positive energy and bright horizons your way for 2027.',
      themeId: 'theme-royal-blue',
      revealSteps: [...DEFAULT_REVEAL_STEPS] as RevealStepSequence,
      ambientMusic: true,
      status: 'published',
      createdAt: daysAgoIso(9, 6),
      publishedAt: daysAgoIso(9, 6),
      viewCount: 5,
    },
    {
      id: 'w-seed-8',
      uniqueSlug: 'ny2027-VikramN',
      recipientName: 'Vikram',
      senderName: 'Siddharth',
      personalMessage: 'Hope 2027 brings you clarity, good travel, and moments worth remembering.',
      themeId: 'theme-magical-night',
      revealSteps: ['envelope', 'scratch_foil', 'gift_box'],
      ambientMusic: true,
      status: 'published',
      createdAt: daysAgoIso(14, 2),
      publishedAt: daysAgoIso(14, 2),
      viewCount: 8,
    },
    {
      id: 'w-seed-9',
      uniqueSlug: 'ny2027-KavyaR',
      recipientName: 'Kavya',
      senderName: 'Tanya',
      personalMessage: 'New year, fresh energy, same unstoppable smile. Have the happiest 2027!',
      themeId: 'theme-celebration',
      revealSteps: ['balloons_lanterns', 'scratch_foil', 'countdown_fireworks'],
      ambientMusic: false,
      status: 'disabled',
      createdAt: daysAgoIso(18, 5),
      publishedAt: daysAgoIso(18, 5),
      viewCount: 3,
    },
    {
      id: 'w-seed-10',
      uniqueSlug: 'ny2027-MomDad27',
      recipientName: 'Mom & Dad',
      senderName: 'Gopal',
      personalMessage:
        'Thank you for being my constant light every single year. Wishing you health and peace in 2027.',
      themeId: 'theme-golden-luxury',
      revealSteps: ['cut_ribbon', 'envelope', 'gift_box'],
      ambientMusic: true,
      status: 'published',
      createdAt: daysAgoIso(23, 2),
      publishedAt: daysAgoIso(23, 2),
      viewCount: 18,
    },
  ];

  return {
    wishes,
    themes: DEFAULT_THEMES.map((theme) => ({ ...theme })),
  };
}

function safeReadJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or restricted mode — keep app functional in memory
  }
}

let memoryFallback: StoredDatabase | null = null;

function loadDatabase(): StoredDatabase {
  if (typeof window === 'undefined') {
    if (!memoryFallback) memoryFallback = buildSeedDatabase();
    return memoryFallback;
  }

  const storedWishes = safeReadJson<Wish[]>(STORAGE_KEYS.wishes);
  const storedThemes = safeReadJson<WishTheme[]>(STORAGE_KEYS.themes);

  if (storedWishes && storedThemes && storedThemes.length > 0) {
    return { wishes: storedWishes.map(hydrateWish), themes: storedThemes };
  }

  const seed = buildSeedDatabase();
  saveDatabase(seed);
  return seed;
}

function saveDatabase(db: StoredDatabase): void {
  memoryFallback = db;
  if (typeof window === 'undefined') return;
  safeWriteJson(STORAGE_KEYS.wishes, db.wishes);
  safeWriteJson(STORAGE_KEYS.themes, db.themes);
}

export const wishoraStore = {
  getThemes(): WishTheme[] {
    return [...loadDatabase().themes].sort((a, b) => a.sortOrder - b.sortOrder);
  },

  getActiveThemes(): WishTheme[] {
    return this.getThemes().filter((t) => t.isActive);
  },

  getThemeById(themeId: string): WishTheme {
    const themes = this.getThemes();
    return themes.find((t) => t.id === themeId) ?? themes[0] ?? DEFAULT_THEMES[0];
  },

  toggleThemeActive(themeId: string): WishTheme[] {
    const db = loadDatabase();
    const target = db.themes.find((t) => t.id === themeId);
    if (!target) return db.themes;
    const activeCount = db.themes.filter((t) => t.isActive).length;
    if (target.isActive && activeCount <= 1) {
      return this.getThemes();
    }
    db.themes = db.themes.map((t) =>
      t.id === themeId ? { ...t, isActive: !t.isActive } : t
    );
    saveDatabase(db);
    return this.getThemes();
  },

  moveThemeOrder(themeId: string, direction: 'up' | 'down'): WishTheme[] {
    const db = loadDatabase();
    const sorted = [...db.themes].sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = sorted.findIndex((t) => t.id === themeId);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return sorted;
    const temp = sorted[idx];
    sorted[idx] = sorted[swapIdx];
    sorted[swapIdx] = temp;
    db.themes = sorted.map((t, index) => ({ ...t, sortOrder: index + 1 }));
    saveDatabase(db);
    return this.getThemes();
  },

  getWishes(): Wish[] {
    return [...loadDatabase().wishes].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  getWishBySlug(slug: string): Wish | null {
    const clean = slug.trim();
    const found = loadDatabase().wishes.find((w) => w.uniqueSlug === clean);
    return found ? hydrateWish(found) : null;
  },

  incrementWishView(slug: string): Wish | null {
    const db = loadDatabase();
    const idx = db.wishes.findIndex((w) => w.uniqueSlug === slug && w.status === 'published');
    if (idx < 0) return null;
    db.wishes[idx] = { ...db.wishes[idx], viewCount: db.wishes[idx].viewCount + 1 };
    saveDatabase(db);
    return hydrateWish(db.wishes[idx]);
  },

  createPublishedWish(input: {
    recipientName: string;
    senderName?: string;
    personalMessage?: string;
    themeId: string;
    revealSteps: RevealStepSequence;
    ambientMusic: boolean;
    giftBoxItem?: GiftBoxItemType;
    giftBoxNote?: string;
    celebrationTarget?: CelebrationTarget;
  }): Wish {
    const db = loadDatabase();
    const now = new Date().toISOString();
    const wish: Wish = {
      id: `w-${Date.now()}-${generateRandomToken(4)}`,
      uniqueSlug: generateWishSlug(),
      recipientName: input.recipientName.trim().slice(0, 48),
      senderName: input.senderName?.trim() ? input.senderName.trim().slice(0, 48) : null,
      personalMessage: input.personalMessage?.trim()
        ? input.personalMessage.trim().slice(0, 200)
        : null,
      themeId: input.themeId,
      revealSteps: normalizeRevealSteps(input.revealSteps),
      ambientMusic: Boolean(input.ambientMusic),
      giftBoxItem: normalizeGiftBoxItem(input.giftBoxItem ?? DEFAULT_GIFT_BOX_ITEM),
      giftBoxNote: input.giftBoxNote?.trim()
        ? input.giftBoxNote.trim().slice(0, MAX_GIFT_NOTE_LENGTH)
        : '',
      celebrationTarget: normalizeCelebrationTarget(input.celebrationTarget),
      status: 'published',
      createdAt: now,
      publishedAt: now,
      viewCount: 0,
    };

    db.wishes.unshift(wish);
    saveDatabase(db);
    return wish;
  },

  setWishStatus(wishId: string, status: Wish['status']): Wish[] {
    const db = loadDatabase();
    db.wishes = db.wishes.map((w) =>
      w.id === wishId
        ? {
            ...w,
            status,
            publishedAt:
              status === 'published' ? w.publishedAt ?? new Date().toISOString() : w.publishedAt,
          }
        : w
    );
    saveDatabase(db);
    return this.getWishes();
  },

  deleteWish(wishId: string): Wish[] {
    const db = loadDatabase();
    db.wishes = db.wishes.filter((w) => w.id !== wishId);
    saveDatabase(db);
    return this.getWishes();
  },

  resetDemoData(): StoredDatabase {
    const seed = buildSeedDatabase();
    saveDatabase(seed);
    return seed;
  },

  getAdminStats(): AdminDashboardStats {
    const db = loadDatabase();
    return {
      totalWishes: db.wishes.length,
      publishedWishes: db.wishes.filter((w) => w.status === 'published').length,
      disabledWishes: db.wishes.filter((w) => w.status === 'disabled').length,
      activeThemes: db.themes.filter((t) => t.isActive).length,
      totalViews: db.wishes.reduce((sum, w) => sum + w.viewCount, 0),
    };
  },

  hasLocalAdminCredential(): boolean {
    if (typeof window === 'undefined') return false;
    return Boolean(safeReadJson<AdminCredential>(STORAGE_KEYS.adminHash));
  },

  async setupLocalAdminPassword(passcode: string): Promise<void> {
    const saltBytes = new Uint8Array(16);
    crypto.getRandomValues(saltBytes);
    const saltHex = Array.from(saltBytes, (b) => b.toString(16).padStart(2, '0')).join('');
    const hashHex = await hashWithSalt(passcode, saltHex);
    safeWriteJson(STORAGE_KEYS.adminHash, {
      saltHex,
      hashHex,
      createdAt: new Date().toISOString(),
    } satisfies AdminCredential);
  },

  async verifyLocalAdminPassword(passcode: string): Promise<boolean> {
    const cred = safeReadJson<AdminCredential>(STORAGE_KEYS.adminHash);
    if (!cred) return false;
    const candidate = await hashWithSalt(passcode, cred.saltHex);
    return constantTimeEqual(candidate, cred.hashHex);
  },

  getSoundPreference(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(STORAGE_KEYS.soundEnabled) === '1';
    } catch {
      return false;
    }
  },

  setSoundPreference(enabled: boolean): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.soundEnabled, enabled ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  },

  getHomeTargetPreference(): CelebrationTarget {
    if (typeof window === 'undefined') return { ...DEFAULT_CELEBRATION_TARGET };
    const stored = safeReadJson<CelebrationTarget>(STORAGE_KEYS.homeTarget);
    return normalizeCelebrationTarget(stored);
  },

  setHomeTargetPreference(target: CelebrationTarget): void {
    if (typeof window === 'undefined') return;
    safeWriteJson(STORAGE_KEYS.homeTarget, normalizeCelebrationTarget(target));
  },
};

async function hashWithSalt(value: string, saltHex: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${saltHex}:${value}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  let acc = 2166136261;
  for (let i = 0; i < data.length; i++) {
    acc ^= data[i];
    acc = Math.imul(acc, 16777619);
  }
  return (acc >>> 0).toString(16).padStart(8, '0');
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
