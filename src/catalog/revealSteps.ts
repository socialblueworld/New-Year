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
  'gift_box',
];

export const REVEAL_STEP_LIBRARY: RevealStepMeta[] = [
  {
    id: 'envelope',
    name: 'Wax-Sealed Envelope',
    shortLabel: 'Envelope',
    description: 'Crack the gold wax seal to unfold the glowing invitation card.',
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
    id: 'gift_box',
    name: '3D Gift Box Unwrap',
    shortLabel: 'Gift Box',
    description: 'Lift the lid of an interactive 3D gift box glowing inside.',
    prompt: 'Tap the gift box to unwrap your surprise',
    soundLabel: 'Unwrap whoosh & fanfare',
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
  {
    id: 'scratch_foil',
    name: 'Scratch Gold Foil',
    shortLabel: 'Scratch',
    description: 'Rub off metallic gold foil with your finger or mouse to peek inside.',
    prompt: 'Scratch the golden foil to reveal inside',
    soundLabel: 'Soft foil shimmer',
  },
];

export function getRevealStepMeta(id: RevealStepType): RevealStepMeta {
  return REVEAL_STEP_LIBRARY.find((item) => item.id === id) ?? REVEAL_STEP_LIBRARY[0];
}

export function normalizeRevealSteps(raw: unknown): RevealStepSequence {
  const validIds = new Set<RevealStepType>(REVEAL_STEP_LIBRARY.map((i) => i.id));
  if (Array.isArray(raw)) {
    const cleaned = raw.filter(
      (item): item is RevealStepType => typeof item === 'string' && validIds.has(item as RevealStepType)
    );
    const unique = Array.from(new Set(cleaned));
    if (unique.length === 3) {
      return [unique[0], unique[1], unique[2]];
    }
  }
  return [...DEFAULT_REVEAL_STEPS] as RevealStepSequence;
}
