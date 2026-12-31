import type { CelebrationTarget } from '../types/wishora';

export interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export interface ClockSnapshot {
  direction: 'countdown' | 'elapsed';
  parts: TimeParts;
  targetMs: number;
  diffMs: number;
}

export interface TargetPreset {
  id: string;
  label: string;
  shortLabel: string;
  target: CelebrationTarget;
}

export const DEFAULT_CELEBRATION_TARGET: CelebrationTarget = {
  mode: 'local_midnight',
  timezoneLabel: 'Local Time',
};

export const CELEBRATION_PRESETS: TargetPreset[] = [
  {
    id: 'local',
    label: 'Jan 1, 2027 · Local Midnight',
    shortLabel: 'Local',
    target: { mode: 'local_midnight', timezoneLabel: 'Local Time' },
  },
  {
    id: 'ist',
    label: 'Jan 1, 2027 · India (IST)',
    shortLabel: 'India IST',
    target: { mode: 'custom', customIso: '2027-01-01T00:00:00+05:30', timezoneLabel: 'IST' },
  },
  {
    id: 'gmt',
    label: 'Jan 1, 2027 · London (GMT)',
    shortLabel: 'London GMT',
    target: { mode: 'custom', customIso: '2027-01-01T00:00:00Z', timezoneLabel: 'GMT' },
  },
  {
    id: 'est',
    label: 'Jan 1, 2027 · New York (EST)',
    shortLabel: 'New York EST',
    target: { mode: 'custom', customIso: '2027-01-01T00:00:00-05:00', timezoneLabel: 'EST' },
  },
];

export function normalizeCelebrationTarget(raw?: CelebrationTarget | null): CelebrationTarget {
  if (!raw || raw.mode !== 'custom' || !raw.customIso) {
    return { ...DEFAULT_CELEBRATION_TARGET };
  }
  const parsed = Date.parse(raw.customIso);
  if (Number.isNaN(parsed)) {
    return { ...DEFAULT_CELEBRATION_TARGET };
  }
  return {
    mode: 'custom',
    customIso: raw.customIso,
    timezoneLabel: raw.timezoneLabel?.trim() || 'Custom',
  };
}

export function resolveTargetMs(target: CelebrationTarget): number {
  const normalized = normalizeCelebrationTarget(target);
  if (normalized.mode === 'custom' && normalized.customIso) {
    const ms = Date.parse(normalized.customIso);
    if (!Number.isNaN(ms)) return ms;
  }
  // Jan 1, 2027 00:00:00 in the viewer's local timezone
  return new Date(2027, 0, 1, 0, 0, 0, 0).getTime();
}

export function splitDuration(absMs: number): TimeParts {
  const totalSeconds = Math.max(0, Math.floor(absMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

export function computeClockSnapshot(target: CelebrationTarget, nowMs = Date.now()): ClockSnapshot {
  const targetMs = resolveTargetMs(target);
  const rawDiff = targetMs - nowMs;
  if (rawDiff > 0) {
    return {
      direction: 'countdown',
      parts: splitDuration(rawDiff),
      targetMs,
      diffMs: rawDiff,
    };
  }
  return {
    direction: 'elapsed',
    parts: splitDuration(Math.abs(rawDiff)),
    targetMs,
    diffMs: rawDiff,
  };
}

export function padTwo(num: number): string {
  return String(num).padStart(2, '0');
}

export function formatTargetSummary(target: CelebrationTarget): string {
  const normalized = normalizeCelebrationTarget(target);
  const ms = resolveTargetMs(normalized);
  const date = new Date(ms);
  const datePart = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  if (normalized.mode === 'local_midnight') {
    return `Jan 1, 2027 · 12:00 AM Local Time`;
  }
  return `${datePart} · ${timePart}${normalized.timezoneLabel ? ` (${normalized.timezoneLabel})` : ''}`;
}

export function toDatetimeLocalValue(target: CelebrationTarget): string {
  const date = new Date(resolveTargetMs(target));
  const yyyy = date.getFullYear();
  const mm = padTwo(date.getMonth() + 1);
  const dd = padTwo(date.getDate());
  const hh = padTwo(date.getHours());
  const min = padTwo(date.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

export function fromDatetimeLocalValue(localValue: string): CelebrationTarget | null {
  if (!localValue || !localValue.includes('T')) return null;
  const parsed = new Date(localValue);
  if (Number.isNaN(parsed.getTime())) return null;
  return {
    mode: 'custom',
    customIso: parsed.toISOString(),
    timezoneLabel: 'Custom',
  };
}

export function formatElapsedSentence(parts: TimeParts, isPostNewYearTarget = true): string {
  const segments: string[] = [];
  if (parts.days > 0) {
    segments.push(`${parts.days} ${parts.days === 1 ? 'day' : 'days'}`);
  }
  if (parts.hours > 0 || parts.days > 0) {
    segments.push(`${parts.hours} ${parts.hours === 1 ? 'hour' : 'hours'}`);
  }
  if (parts.days === 0) {
    segments.push(`${parts.minutes} ${parts.minutes === 1 ? 'minute' : 'minutes'}`);
  }
  if (parts.days === 0 && parts.hours === 0) {
    segments.push(`${parts.seconds} ${parts.seconds === 1 ? 'second' : 'seconds'}`);
  }

  const timeSpan = segments.length > 0 ? segments.join(', ') : 'just a moment';
  if (isPostNewYearTarget) {
    return `Congratulations! You have already spent ${timeSpan} in 2027 — wishing you endless joy and bright moments for all the time ahead.`;
  }
  return `Congratulations! ${timeSpan} have passed since your celebration moment — wishing you warmth and joyful memories ahead.`;
}

export function getMilestoneLabel(parts: TimeParts): string {
  if (parts.days === 0 && parts.hours === 0 && parts.minutes < 10) {
    return 'Just welcomed 2027';
  }
  if (parts.days === 0) {
    return 'First day of 2027';
  }
  if (parts.days < 7) {
    return 'Opening week of 2027';
  }
  if (parts.days < 31) {
    return 'First month of 2027';
  }
  if (parts.days < 90) {
    return 'First quarter of 2027';
  }
  if (parts.days < 182) {
    return 'First half of 2027';
  }
  return 'Celebrating 2027 together';
}

export function getActivePresetId(target: CelebrationTarget): string {
  const normalized = normalizeCelebrationTarget(target);
  if (normalized.mode === 'local_midnight') return 'local';
  const match = CELEBRATION_PRESETS.find(
    (p) => p.target.mode === 'custom' && p.target.customIso === normalized.customIso
  );
  return match?.id ?? 'custom';
}

/**
 * Progress through the final 30 days leading up to the target moment (0..1).
 * Returns 1 once the target moment has passed.
 */
export function getCountdownProgress(target: CelebrationTarget, nowMs = Date.now()): number {
  const targetMs = resolveTargetMs(target);
  const remaining = targetMs - nowMs;
  if (remaining <= 0) return 1;
  const windowMs = 30 * 86_400_000;
  return Math.max(0.03, Math.min(1, 1 - remaining / windowMs));
}
