import type { WishTheme } from '../types/wishora';

export const DEFAULT_THEMES: WishTheme[] = [
  {
    id: 'theme-golden-luxury',
    slug: 'golden-luxury',
    name: 'Midnight Fireworks',
    tagline: 'Royal navy, champagne gold & crimson',
    description: 'Deep royal navy sky lit with warm sunburst fireworks, ivory confetti, and celebratory cream stationery.',
    accentHex: '#F2C264',
    secondaryHex: '#DC436B',
    bgGradient: 'linear-gradient(180deg, #16224C 0%, #1B2858 55%, #131C40 100%)',
    boxBaseHex: '#253571',
    ribbonHex: '#F2C264',
    effectType: 'fireworks_gold',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'theme-romantic',
    slug: 'romantic',
    name: 'Crimson',
    tagline: 'Deep berry glow & warm gold sparks',
    description: 'Rich crimson celebration tones paired with drifting hearts, champagne shimmer, and warm cream warmth.',
    accentHex: '#F2C264',
    secondaryHex: '#E04B73',
    bgGradient: 'linear-gradient(180deg, #53172B 0%, #7A1F3D 55%, #3C1120 100%)',
    boxBaseHex: '#8E2346',
    ribbonHex: '#F2C264',
    effectType: 'hearts_romantic',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'theme-winter-wonder',
    slug: 'winter-wonder',
    name: 'Winter Wonderland',
    tagline: 'Falling snowflakes, frost glow & alpine night',
    description: 'Crystalline animated snowfall, soft icy aurora drift, frosted snow ridges, and warm champagne sparkles.',
    accentHex: '#E0F2FE',
    secondaryHex: '#F2C264',
    bgGradient: 'linear-gradient(180deg, #0E1F3A 0%, #19345A 52%, #24476E 100%)',
    boxBaseHex: '#1E3A5F',
    ribbonHex: '#E0F2FE',
    effectType: 'winter_snow',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'theme-celebration',
    slug: 'celebration',
    name: 'Ivory & Gold',
    tagline: 'Festive balloons & bright confetti rain',
    description: 'Joyful rising balloons, golden foil confetti, and celebratory multi-hue bursts over twilight blue.',
    accentHex: '#F2C264',
    secondaryHex: '#DC436B',
    bgGradient: 'linear-gradient(180deg, #1A2859 0%, #2C3970 55%, #162149 100%)',
    boxBaseHex: '#3A2864',
    ribbonHex: '#F2C264',
    effectType: 'balloons_celebration',
    isActive: true,
    sortOrder: 4,
  },
];

export const DEFAULT_PERSONAL_MESSAGE =
  'May this New Year bring endless happiness, good health, meaningful milestones, and memories you will cherish forever.';

export const MAX_MESSAGE_LENGTH = 200;
export const MAX_NAME_LENGTH = 48;
