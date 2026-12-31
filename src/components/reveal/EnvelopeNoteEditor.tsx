import { Mail, Plus, Sparkles } from 'lucide-react';
import { wishoraAudio } from '../../lib/audio';

export const MAX_ENVELOPE_MESSAGE_LENGTH = 180;

const QUICK_STARTERS = [
  'Open this before midnight — I wrote a special wish just for you!',
  'Thank you for every warm laugh in 2026. Here’s to an even brighter 2027.',
  'May this new year bring calm mornings, big wins, and joyful surprises.',
];

interface EnvelopeNoteEditorProps {
  recipientName: string;
  senderName: string;
  envelopeMessage: string;
  personalMessage: string;
  envelopeInSteps: boolean;
  onChangeMessage: (next: string) => void;
  onAddEnvelopeStep: () => void;
}

export function EnvelopeNoteEditor({
  recipientName,
  senderName,
  envelopeMessage,
  personalMessage,
  envelopeInSteps,
  onChangeMessage,
  onAddEnvelopeStep,
}: EnvelopeNoteEditorProps) {
  const displayRecipient = recipientName.trim() || 'Friend';
  const displaySender = senderName.trim();
  const previewText =
    envelopeMessage.trim() ||
    personalMessage.trim() ||
    'May 2027 bring you endless joy, peace, and unforgettable memories.';

  if (!envelopeInSteps) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#f2c264]/28 bg-[#131c40]/80 p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c82e58]/20 text-[#f2c264]">
            <Mail className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-[#fffdf9]">
              Want to write a note inside a Wax-Sealed Envelope?
            </h3>
            <p className="mt-0.5 text-xs text-[#c7d0e8]">
              Add the heirloom cream envelope step so your friend breaks the red wax seal to read
              your secret message.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onAddEnvelopeStep();
            wishoraAudio.playRevealPreview('envelope');
          }}
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#f2c264]/55 bg-[#f2c264]/16 px-4 py-2 text-xs font-semibold text-[#f2c264] transition-colors hover:bg-[#f2c264]/25"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Envelope Step</span>
        </button>
      </div>
    );
  }

  return (
    <div className="cream-card rounded-3xl p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#dc436b] to-[#9b1d3f] text-sm font-bold text-[#f2c264] shadow-md">
            27
          </span>
          <div>
            <p className="text-[11px] font-bold tracking-[0.18em] text-[#c82e58]">
              WAX-SEALED ENVELOPE LETTER
            </p>
            <h3 className="font-display text-2xl font-bold text-[#1a244a]">
              Write the note hidden inside
            </h3>
          </div>
        </div>
        <span className="font-mono-tabular text-xs font-semibold text-[#555e7a]">
          {envelopeMessage.length}/{MAX_ENVELOPE_MESSAGE_LENGTH}
        </span>
      </div>

      <p className="mt-2 text-sm text-[#555e7a]">
        When {displayRecipient} breaks the crimson wax seal, this warm cream letter unfolds right
        out of the envelope before the celebration continues.
      </p>

      <div className="mt-5 grid gap-5 lg:grid-cols-12 lg:items-start">
        {/* Letter Textarea + Quick Chips */}
        <div className="lg:col-span-7">
          <label
            htmlFor="envelope-message-input"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1a244a]"
          >
            Envelope Message <span className="font-normal normal-case text-[#555e7a]">(Optional)</span>
          </label>
          <textarea
            id="envelope-message-input"
            rows={4}
            maxLength={MAX_ENVELOPE_MESSAGE_LENGTH}
            value={envelopeMessage}
            onChange={(e) => onChangeMessage(e.target.value)}
            placeholder="Write a heartfelt secret note they’ll read right after breaking the wax seal…"
            className="mt-2 block w-full resize-none rounded-2xl border border-[#d6c7ae] bg-[#fffdf9] px-4 py-3 text-sm leading-relaxed text-[#1a244a] placeholder:text-[#8891a9] focus:border-[#c82e58] focus:outline-none focus:ring-2 focus:ring-[#c82e58]/20"
          />
          <p className="mt-1.5 text-[11px] text-[#555e7a]">
            Leave blank to automatically show your Personal Message from Step 1.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {QUICK_STARTERS.map((starter, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  onChangeMessage(starter);
                  wishoraAudio.playSoftChime();
                }}
                className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[#e4d7c1] bg-[#fffdf9] px-3 py-1 text-[11px] font-medium text-[#1a244a] transition-colors hover:border-[#c82e58]/50 hover:bg-[#fff3f6]"
              >
                <Sparkles className="h-3 w-3 shrink-0 text-[#c82e58]" />
                <span>{idx === 0 ? 'Before midnight' : idx === 1 ? 'Thank you 2026' : 'Bright wishes'}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Live Cream Letter Preview */}
        <div className="lg:col-span-5">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#555e7a]">
            Inside Preview
          </p>
          <div className="relative overflow-hidden rounded-2xl border border-[#dfa842]/55 bg-[#fffdf9] p-5 text-center shadow-[0_14px_30px_-16px_rgba(26,38,83,0.28)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#dfa842] via-[#c82e58] to-[#dfa842]"
            />
            <p className="text-[10px] font-bold tracking-[0.22em] text-[#c82e58]">
              NEW YEAR 2027
            </p>
            <p className="font-display mt-1 text-lg font-bold text-[#1a244a]">
              Dear {displayRecipient},
            </p>
            <div
              aria-hidden="true"
              className="mx-auto my-2.5 h-px w-12 bg-[#dfa842]/70"
            />
            <p className="font-display text-sm italic leading-relaxed text-[#2d3657]">
              “{previewText}”
            </p>
            {displaySender && (
              <p className="font-display mt-3 text-xs font-bold text-[#c82e58]">
                — {displaySender}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
