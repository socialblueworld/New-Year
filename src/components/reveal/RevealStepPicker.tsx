import {
  ArrowLeft,
  ArrowRight,
  Check,
  Flame,
  Gift,
  Mail,
  Music,
  PartyPopper,
  Scissors,
  Snowflake,
  Volume2,
} from 'lucide-react';
import { getRevealStepMeta, REVEAL_STEP_LIBRARY } from '../../catalog/revealSteps';
import { wishoraAudio } from '../../lib/audio';
import type { RevealStepSequence, RevealStepType } from '../../types/wishora';

interface RevealStepPickerProps {
  selectedSteps: RevealStepSequence;
  ambientMusic: boolean;
  onChangeSteps: (next: RevealStepSequence) => void;
  onChangeAmbientMusic: (next: boolean) => void;
}

function StepIcon({ id, className }: { id: RevealStepType; className?: string }) {
  switch (id) {
    case 'envelope':
      return <Mail className={className} />;
    case 'balloons_lanterns':
      return <PartyPopper className={className} />;
    case 'winter_snowglobe':
      return <Snowflake className={className} />;
    case 'countdown_fireworks':
      return <Flame className={className} />;
    case 'cut_ribbon':
      return <Scissors className={className} />;
  }
}

export function RevealStepPicker({
  selectedSteps,
  ambientMusic,
  onChangeSteps,
  onChangeAmbientMusic,
}: RevealStepPickerProps) {
  const handleSelectObject = (id: RevealStepType) => {
    const existingIdx = selectedSteps.indexOf(id);
    if (existingIdx >= 0) {
      // Already chosen — preview its sound cue cleanly
      wishoraAudio.playRevealPreview(id);
      return;
    }
    // Replace the last slot so sender always keeps exactly 3 unique steps in order
    const next: RevealStepSequence = [selectedSteps[0], selectedSteps[1], id];
    onChangeSteps(next);
    wishoraAudio.playRevealPreview(id);
  };

  const handleMove = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target > 2) return;
    const copy = [...selectedSteps] as RevealStepSequence;
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    onChangeSteps(copy);
    wishoraAudio.playSoftChime(true);
  };

  const handleReplaceSlot = (slotIdx: number, nextId: RevealStepType) => {
    const copy = [...selectedSteps] as RevealStepSequence;
    const otherIdx = copy.indexOf(nextId);
    if (otherIdx >= 0) {
      // Swap smoothly if already selected in another slot
      copy[otherIdx] = copy[slotIdx];
    }
    copy[slotIdx] = nextId;
    onChangeSteps(copy);
    wishoraAudio.playRevealPreview(nextId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-display text-2xl font-semibold text-white">
            Pick 3 Pre-Reveal Surprises
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Choose any 3 animated objects in order — your 3D Gift Box surprise automatically opens right after them.
          </p>
        </div>

        {/* Ambient Music Toggle */}
        <button
          type="button"
          onClick={() => {
            const next = !ambientMusic;
            onChangeAmbientMusic(next);
            if (next) wishoraAudio.playSoftChime(true);
          }}
          className={`inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
            ambientMusic
              ? 'border-[#ffd36a]/50 bg-[#ffd36a]/15 text-[#ffd36a]'
              : 'border-white/15 bg-white/5 text-slate-300 hover:border-white/30'
          }`}
        >
          <Music className="h-3.5 w-3.5" />
          <span>Ambient Chimes: {ambientMusic ? 'On' : 'Off'}</span>
        </button>
      </div>

      {/* Selected 1 -> 2 -> 3 Order Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {selectedSteps.map((stepId, idx) => {
          const meta = getRevealStepMeta(stepId);
          return (
            <div
              key={`slot-${idx}`}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[#ffd36a]/40 bg-[#ffd36a]/[0.06] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ffd36a] font-mono-tabular text-xs font-bold text-[#080817]">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{meta.shortLabel}</p>
                    <p className="text-[11px] text-slate-400">{meta.soundLabel}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label={`Move step ${idx + 1} left`}
                    className="rounded-md border border-white/10 p-1 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === 2}
                    onClick={() => handleMove(idx, 1)}
                    aria-label={`Move step ${idx + 1} right`}
                    className="rounded-md border border-white/10 p-1 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <label className="block">
                <span className="sr-only">Choose object for step {idx + 1}</span>
                <select
                  value={stepId}
                  onChange={(e) => handleReplaceSlot(idx, e.target.value as RevealStepType)}
                  className="block w-full rounded-lg border border-white/15 bg-[#080817] px-2.5 py-1.5 text-xs text-slate-200 focus:border-[#ffd36a] focus:outline-none"
                >
                  {REVEAL_STEP_LIBRARY.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          );
        })}
      </div>

      {/* 6-Object Library Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {REVEAL_STEP_LIBRARY.map((item) => {
          const slotIdx = selectedSteps.indexOf(item.id);
          const isSelected = slotIdx >= 0;
          return (
            <div
              key={item.id}
              onClick={() => handleSelectObject(item.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelectObject(item.id);
                }
              }}
              className={`group flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                isSelected
                  ? 'border-[#ffd36a] bg-[#141a3a]'
                  : 'border-white/10 bg-[#0d1229] hover:border-white/25'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                      isSelected
                        ? 'border-[#ffd36a]/50 bg-[#ffd36a]/15 text-[#ffd36a]'
                        : 'border-white/10 bg-white/5 text-slate-300'
                    }`}
                  >
                    <StepIcon id={item.id} className="h-4 w-4" />
                  </div>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-[#ffd36a]">
                      <Check className="h-3.5 w-3.5" />
                      Step {slotIdx + 1}
                    </span>
                  )}
                </div>

                <h4 className="mt-3 text-sm font-semibold text-white">{item.name}</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.description}</p>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px]">
                <span className="text-slate-500">{item.soundLabel}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    wishoraAudio.playRevealPreview(item.id);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[#ffd36a] hover:underline"
                >
                  <Volume2 className="h-3 w-3" />
                  <span>Hear SFX</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Default 3D Gift Box Finale indicator */}
      <div className="flex items-center gap-3 rounded-xl border border-[#f2c264]/35 bg-[#f2c264]/[0.08] px-4 py-3 text-xs text-[#fffdf9]">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2c264] text-[#1a2653]">
          <Gift className="h-4 w-4" />
        </span>
        <div>
          <p className="font-semibold text-[#f2c264]">
            Always included after Step 3: 3D Gift Box Unwrap
          </p>
          <p className="text-[11px] text-[#dce2f2]">
            Just pick what pops out of the box below — Crackers, Flowers, Ring, or your Custom image &amp; sound.
          </p>
        </div>
      </div>
    </div>
  );
}
