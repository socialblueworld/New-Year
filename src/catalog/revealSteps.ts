import type { RevealStepSequence, RevealStepType } from '../types/wishora';

export interface RevealStepMeta {
  id: RevealStepType;
  name: string;
  shortLabel: string;
  description: string;
  prompt: string;
  soundLabel: string;
}

export const DEFAULT_REVEAL_STEPS: RevealStepSequence = [
  'envelope',
  'balloons_lanterns',
  'winter_snowglobe',
];

export const REVEAL_STEP_LIBRARY: RevealStepMeta[] = [
  {
    id: 'envelope',
    name: 'Wax-Sealed Envelope',
    shortLabel: 'Envelope',
    description: 'Crack the crimson wax seal to unfold your personal letter card.',
    prompt: 'Tap the wax seal to open your letter',
    soundLabel: 'Seal pop & paper slide',
  },
  {
    id: 'balloons_lanterns',
    name: 'Balloons & Lanterns',
    shortLabel: 'Balloons',
    description: 'Pop 3 glowing floating balloons to release celebratory sparkles.',
    prompt: 'Tap all 3 glowing balloons to pop them',
    soundLabel: 'Balloon pops & shimmer',
  },
  {
    id: 'winter_snowglobe',
    name: 'Winter Snow Globe',
    shortLabel: 'Snow Globe',
    description: 'Shake the frosted glass globe for a swirling blizzard, twinkling pines, and winter bells.',
    prompt: 'Tap or shake the snow globe 3 times',
    soundLabel: 'Sleigh bells & frost chime',
  },
  {
    id: 'countdown_fireworks',
    name: '3-2-1 Countdown',
    shortLabel: 'Countdown',
    description: 'Ignite the spark and count down to a firework sky barrage.',
    prompt: 'Tap to ignite the 3-2-1 countdown',
    soundLabel: 'Countdown ticks & burst',
  },
  {
    id: 'cut_ribbon',
    name: 'Cut the Silk Ribbon',
    shortLabel: 'Ribbon',
    description: 'Snip straight across the taut silk ribbon so both sides curl open.',
    prompt: 'Swipe across or tap the ribbon to cut it',
    soundLabel: 'Crisp metallic snip',
  },
];

export function getRevealStepMeta(id: RevealStepType): RevealStepMeta {
  return REVEAL_STEP_LIBRARY.find((item) => item.id === id) ?? REVEAL_STEP_LIBRARY[0];
}

export function normalizeRevealSteps(raw: unknown): RevealStepSequence {
  const validIds = new Set<RevealStepType>(REVEAL_STEP_LIBRARY.map((i) => i.id));
  const result: RevealStepType[] = [];

  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item !== 'string') continue;
      // Remap retired pre-reveal steps cleanly so older wishes stay valid
      const mapped =
        item === 'scratch_foil' || item === 'gift_box' ? 'winter_snowglobe' : item;
      if (validIds.has(mapped as RevealStepType) && !result.includes(mapped as RevealStepType)) {
        result.push(mapped as RevealStepType);
      }
      if (result.length === 3) break;
    }
  }

  for (const fallback of [...DEFAULT_REVEAL_STEPS, 'countdown_fireworks', 'cut_ribbon'] as RevealStepType[]) {
    if (result.length === 3) break;
    if (!result.includes(fallback)) {
      result.push(fallback);
    }
  }

  return [result[0], result[1], result[2]];
}
