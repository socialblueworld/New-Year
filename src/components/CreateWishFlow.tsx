import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  ExternalLink,
  Play,
  RotateCcw,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { DEFAULT_GIFT_BOX_ITEM, getGiftBoxItemMeta } from '../catalog/giftItems';
import { DEFAULT_REVEAL_STEPS, getRevealStepMeta } from '../catalog/revealSteps';
import { MAX_MESSAGE_LENGTH, MAX_NAME_LENGTH, DEFAULT_PERSONAL_MESSAGE } from '../catalog/themes';
import { wishoraAudio } from '../lib/audio';
import {
  CELEBRATION_PRESETS,
  DEFAULT_CELEBRATION_TARGET,
  formatTargetSummary,
  fromDatetimeLocalValue,
  getActivePresetId,
  toDatetimeLocalValue,
} from '../lib/countdown';
import { saveCustomGiftAsset } from '../lib/customGift';
import { saveWishMemory } from '../lib/memories';
import { wishoraStore } from '../lib/store';
import type { AppRoute, RevealStepSequence, Wish, WishDraft, WishTheme } from '../types/wishora';
import { MemoryPhotoCard } from './MemoryPhotoCard';
import { MemoryPhotoUploader } from './MemoryPhotoUploader';
import { EnvelopeNoteEditor } from './reveal/EnvelopeNoteEditor';
import { GiftBoxItemPicker } from './reveal/GiftBoxItemPicker';
import { GiftBoxItemPop } from './reveal/GiftBoxItemPop';
import { RevealSequencePlayer } from './reveal/RevealSequencePlayer';
import { RevealStepPicker } from './reveal/RevealStepPicker';
import { ShareButtons } from './ShareButtons';
import { ThemeCanvas } from './ThemeCanvas';
import { WishCardPreview } from './WishCardPreview';

const GiftBox3D = lazy(() =>
  import('./GiftBox3D').then((m) => ({ default: m.GiftBox3D }))
);

interface CreateWishFlowProps {
  themes: WishTheme[];
  initialThemeId?: string;
  soundEnabled: boolean;
  reducedMotion: boolean;
  onToggleSound: () => void;
  onDataChanged: () => void;
  onNavigate: (route: AppRoute) => void;
}

const STEPS = [
  { id: 1, label: 'Details' },
  { id: 2, label: 'Theme & Steps' },
  { id: 3, label: 'Preview' },
  { id: 4, label: 'Ready' },
] as const;

export function CreateWishFlow({
  themes,
  initialThemeId,
  soundEnabled,
  reducedMotion,
  onToggleSound,
  onDataChanged,
  onNavigate,
}: CreateWishFlowProps) {
  const activeThemes = themes.filter((t) => t.isActive);
  const defaultThemeId =
    (initialThemeId && activeThemes.some((t) => t.id === initialThemeId)
      ? initialThemeId
      : activeThemes[0]?.id) ?? themes[0].id;

  const [step, setStep] = useState<number>(1);
  const [draft, setDraft] = useState<WishDraft>({
    recipientName: '',
    senderName: '',
    personalMessage: '',
    themeId: defaultThemeId,
    revealSteps: [...DEFAULT_REVEAL_STEPS],
    ambientMusic: true,
    giftBoxItem: DEFAULT_GIFT_BOX_ITEM,
    giftBoxNote: '',
    giftSoundPreset: 'fanfare',
    customGiftTitle: '',
    customGiftImageUrl: '',
    customGiftAudioUrl: '',
    customGiftAudioName: '',
    envelopeMessage: '',
    memoryPhotoUrl: '',
    memoryCaption: '',
    celebrationTarget: { ...DEFAULT_CELEBRATION_TARGET },
  });
  const [recipientError, setRecipientError] = useState('');
  const [targetInput, setTargetInput] = useState(() =>
    toDatetimeLocalValue(DEFAULT_CELEBRATION_TARGET)
  );
  const [targetError, setTargetError] = useState('');
  const [createdWish, setCreatedWish] = useState<Wish | null>(null);
  const [giftOpened, setGiftOpened] = useState(false);
  const [revealReadyCard, setRevealReadyCard] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [testingReveal, setTestingReveal] = useState(false);

  const selectedTheme =
    activeThemes.find((t) => t.id === draft.themeId) ?? activeThemes[0] ?? themes[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [step, reducedMotion]);

  const validateDetails = (): boolean => {
    const trimmed = draft.recipientName.trim();
    if (!trimmed) {
      setRecipientError('Please enter the recipient’s name.');
      return false;
    }
    if (trimmed.length > MAX_NAME_LENGTH) {
      setRecipientError(`Recipient name must be ${MAX_NAME_LENGTH} characters or fewer.`);
      return false;
    }
    setRecipientError('');
    return true;
  };

  const handleNextFromDetails = () => {
    if (!validateDetails()) return;
    wishoraAudio.playSoftChime();
    setStep(2);
  };

  const handleCreateWish = () => {
    if (!validateDetails()) {
      setStep(1);
      return;
    }

    const wish = wishoraStore.createPublishedWish({
      recipientName: draft.recipientName,
      senderName: draft.senderName,
      personalMessage: draft.personalMessage,
      themeId: selectedTheme.id,
      revealSteps: draft.revealSteps,
      ambientMusic: draft.ambientMusic,
      giftBoxItem: draft.giftBoxItem,
      giftBoxNote: draft.giftBoxNote,
      giftSoundPreset: draft.giftSoundPreset,
      customGiftTitle: draft.customGiftTitle,
      envelopeMessage: draft.envelopeMessage,
      memoryCaption: draft.memoryCaption,
      celebrationTarget: draft.celebrationTarget,
    });
    if (draft.memoryPhotoUrl) {
      saveWishMemory({
        slug: wish.uniqueSlug,
        photoDataUrl: draft.memoryPhotoUrl,
        caption: draft.memoryCaption,
      }).catch(() => {
        // Keep wish creation instant even if remote memory sync fails offline
      });
    }
    if (
      draft.giftBoxItem === 'custom' ||
      draft.customGiftImageUrl ||
      draft.customGiftAudioUrl
    ) {
      saveCustomGiftAsset({
        slug: wish.uniqueSlug,
        imageDataUrl: draft.customGiftImageUrl || undefined,
        audioDataUrl: draft.customGiftAudioUrl || undefined,
        audioName: draft.customGiftAudioName || undefined,
        title: draft.customGiftTitle.trim() || undefined,
        soundPreset: draft.giftSoundPreset,
      }).catch(() => {
        // Safe fallback if browser blocks IndexedDB
      });
    }
    setCreatedWish(wish);
    onDataChanged();

    setStep(4);
    setGiftOpened(false);
    setRevealReadyCard(false);

    if (reducedMotion) {
      setGiftOpened(true);
      setRevealReadyCard(true);
      return;
    }

    window.setTimeout(() => {
      setGiftOpened(true);
      setBurstKey((k) => k + 1);
      wishoraAudio.playGiftBoxSound(draft.giftBoxItem, {
        customAudioUrl: draft.customGiftAudioUrl,
        preset: draft.giftSoundPreset,
      });
    }, 380);
    window.setTimeout(() => {
      setRevealReadyCard(true);
    }, 2400);
  };

  const handleCreateAnother = () => {
    setDraft({
      recipientName: '',
      senderName: '',
      personalMessage: '',
      themeId: activeThemes[0]?.id ?? themes[0].id,
      revealSteps: [...DEFAULT_REVEAL_STEPS],
      ambientMusic: true,
      giftBoxItem: DEFAULT_GIFT_BOX_ITEM,
      giftBoxNote: '',
      giftSoundPreset: 'fanfare',
      customGiftTitle: '',
      customGiftImageUrl: '',
      customGiftAudioUrl: '',
      customGiftAudioName: '',
      envelopeMessage: '',
      memoryPhotoUrl: '',
      memoryCaption: '',
      celebrationTarget: { ...DEFAULT_CELEBRATION_TARGET },
    });
    setTargetInput(toDatetimeLocalValue(DEFAULT_CELEBRATION_TARGET));
    setTargetError('');
    setCreatedWish(null);
    setGiftOpened(false);
    setRevealReadyCard(false);
    setTestingReveal(false);
    setStep(1);
  };

  const revealOrderSummary = draft.revealSteps
    .map((id) => getRevealStepMeta(id).shortLabel)
    .join(' → ');

  const wishPublicUrl =
    createdWish && typeof window !== 'undefined'
      ? `${window.location.origin}/wish/${createdWish.uniqueSlug}`
      : '';

  return (
    <main className="relative min-h-[calc(100vh-4rem)] overflow-hidden pb-20 pt-8 sm:pt-12">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse 70% 45% at 50% 0%, rgba(242, 194, 100, 0.14), transparent 65%), #1a2653',
        }}
      />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Back link & heading */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => (step > 1 && step < 4 ? setStep(step - 1) : onNavigate({ view: 'home' }))}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{step > 1 && step < 4 ? 'Previous step' : 'Back to Home'}</span>
          </button>
          <span className="text-xs text-slate-400">Free · Instant shareable link</span>
        </div>

        <div className="mt-5 text-center">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Create Your New Year Wish
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Personalize your 2027 message, preview live, and share your unique link instantly.
          </p>
        </div>

        {/* 4-step Stepper */}
        <ol
          aria-label="Creation progress"
          className="mt-8 flex items-center justify-between gap-2 overflow-x-auto border-b border-white/10 pb-5"
        >
          {STEPS.map((item) => {
            const isActive = step === item.id;
            const isDone = step > item.id;
            const canJump = item.id < step && step < 4;
            return (
              <li key={item.id} className="flex min-w-0 flex-1 items-center justify-center">
                <button
                  type="button"
                  disabled={!canJump}
                  onClick={() => canJump && setStep(item.id)}
                  className={`flex items-center gap-2 whitespace-nowrap text-xs font-medium transition-colors ${
                    isActive
                      ? 'text-[#ffd36a]'
                      : isDone
                        ? 'text-slate-200 hover:text-[#ffd36a]'
                        : 'text-slate-500'
                  } ${canJump ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono-tabular text-xs font-semibold ${
                      isActive
                        ? 'border-[#f2c264] bg-[#f2c264] text-[#1a2653]'
                        : isDone
                          ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300'
                          : 'border-[#fffdf9]/20 bg-[#131c40]/60 text-[#c7d0e8]'
                    }`}
                  >
                    {isDone ? <Check className="h-3.5 w-3.5" /> : item.id}
                  </span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <AnimatePresence mode="wait">
          {/* STEP 1: Wish Details */}
          {step === 1 && (
            <motion.section
              key="step-1"
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="hairline-panel mt-8 rounded-2xl p-6 sm:p-8"
            >
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <h2 className="font-display text-2xl font-semibold text-white">
                    Tell us about your wish
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Entered details stay saved as you move between steps.
                  </p>

                  <div className="mt-6 space-y-5">
                    <div>
                      <label
                        htmlFor="recipient-name"
                        className="block text-sm font-medium text-slate-200"
                      >
                        Recipient’s Name <span className="text-[#ffd36a]">*</span>
                      </label>
                      <input
                        id="recipient-name"
                        type="text"
                        maxLength={MAX_NAME_LENGTH}
                        value={draft.recipientName}
                        onChange={(e) => {
                          setDraft((d) => ({ ...d, recipientName: e.target.value }));
                          if (recipientError) setRecipientError('');
                        }}
                        placeholder="e.g. Priya"
                        className={`mt-2 block w-full rounded-xl border bg-[#131c40]/85 px-4 py-3 text-sm text-[#fffdf9] placeholder:text-[#98a6cc] focus:outline-none focus:ring-2 ${
                          recipientError
                            ? 'border-red-400/80 focus:ring-red-400/40'
                            : 'border-[#f2c264]/28 focus:border-[#f2c264] focus:ring-[#f2c264]/30'
                        }`}
                      />
                      <div className="mt-1.5 flex items-center justify-between text-xs">
                        {recipientError ? (
                          <span className="flex items-center gap-1 text-red-400">
                            <AlertCircle className="h-3.5 w-3.5" />
                            {recipientError}
                          </span>
                        ) : (
                          <span className="text-slate-500">Shown prominently on the wish reveal</span>
                        )}
                        <span className="font-mono-tabular text-slate-500">
                          {draft.recipientName.length}/{MAX_NAME_LENGTH}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="sender-name"
                        className="block text-sm font-medium text-slate-200"
                      >
                        Your Name <span className="text-xs font-normal text-slate-400">(Optional)</span>
                      </label>
                      <input
                        id="sender-name"
                        type="text"
                        maxLength={MAX_NAME_LENGTH}
                        value={draft.senderName}
                        onChange={(e) => setDraft((d) => ({ ...d, senderName: e.target.value }))}
                        placeholder="e.g. Gopal"
                        className="mt-2 block w-full rounded-xl border border-[#f2c264]/28 bg-[#131c40]/85 px-4 py-3 text-sm text-[#fffdf9] placeholder:text-[#98a6cc] focus:border-[#f2c264] focus:outline-none focus:ring-2 focus:ring-[#f2c264]/30"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="personal-message"
                        className="block text-sm font-medium text-slate-200"
                      >
                        Personal Message{' '}
                        <span className="text-xs font-normal text-slate-400">(Optional)</span>
                      </label>
                      <textarea
                        id="personal-message"
                        rows={4}
                        maxLength={MAX_MESSAGE_LENGTH}
                        value={draft.personalMessage}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, personalMessage: e.target.value }))
                        }
                        placeholder="Write something heartfelt for their 2027..."
                        className="mt-2 block w-full resize-none rounded-xl border border-[#f2c264]/28 bg-[#131c40]/85 px-4 py-3 text-sm text-[#fffdf9] placeholder:text-[#98a6cc] focus:border-[#f2c264] focus:outline-none focus:ring-2 focus:ring-[#f2c264]/30"
                      />
                      <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                        <span>Leave blank to use our classic New Year message</span>
                        <span
                          className={`font-mono-tabular ${
                            draft.personalMessage.length >= MAX_MESSAGE_LENGTH
                              ? 'text-amber-400'
                              : ''
                          }`}
                        >
                          {draft.personalMessage.length}/{MAX_MESSAGE_LENGTH}
                        </span>
                      </div>
                    </div>

                    <MemoryPhotoUploader
                      photoDataUrl={draft.memoryPhotoUrl}
                      caption={draft.memoryCaption}
                      onChangePhoto={(url) => setDraft((d) => ({ ...d, memoryPhotoUrl: url }))}
                      onChangeCaption={(cap) => setDraft((d) => ({ ...d, memoryCaption: cap }))}
                    />
                  </div>

                  <div className="mt-8 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextFromDetails}
                      className="gold-button inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-6 py-2.5 text-sm font-bold"
                    >
                      <span>Choose Design</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </button>
                  </div>
                </div>

                {/* Live mini card mirror */}
                <div className="flex flex-col justify-center lg:col-span-5">
                  <p className="mb-3 text-xs font-medium text-slate-400">Live snapshot</p>
                  <WishCardPreview
                    theme={selectedTheme}
                    recipientName={draft.recipientName}
                    senderName={draft.senderName}
                    personalMessage={draft.personalMessage}
                    reducedMotion={reducedMotion}
                    compact
                    className="h-72"
                  />
                </div>
              </div>
            </motion.section>
          )}

          {/* STEP 2: Choose Design */}
          {step === 2 && (
            <motion.section
              key="step-2"
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="mt-8"
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-white">
                    Select a visual theme
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Showing {activeThemes.length} active themes configured in Admin.
                  </p>
                </div>
                <span className="text-xs text-[#ffd36a]">Selected: {selectedTheme.name}</span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {activeThemes.map((theme) => {
                  const selected = draft.themeId === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => {
                        setDraft((d) => ({ ...d, themeId: theme.id }));
                        wishoraAudio.playSoftChime();
                      }}
                      className={`group relative flex h-60 flex-col justify-end overflow-hidden rounded-2xl border text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd36a] ${
                        selected
                          ? 'border-[#ffd36a] ring-1 ring-[#ffd36a]/50'
                          : 'border-white/10 hover:border-white/30'
                      }`}
                      style={{ background: theme.bgGradient }}
                    >
                      <div className="absolute inset-0">
                        <ThemeCanvas
                          effectType={theme.effectType}
                          accentHex={theme.accentHex}
                          secondaryHex={theme.secondaryHex}
                          density="low"
                          reducedMotion={reducedMotion}
                        />
                      </div>
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 ${
                          theme.effectType === 'winter_snow'
                            ? 'bg-gradient-to-t from-[#0d1f3a]/88 via-[#0d1f3a]/22 to-transparent'
                            : 'bg-gradient-to-t from-[#060714]/95 via-[#060714]/40 to-transparent'
                        }`}
                      />
                      {selected && (
                        <div className="absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#ffd36a] text-[#080817]">
                          <Check className="h-4 w-4" />
                        </div>
                      )}
                      <div className="relative z-10 p-5">
                        <h3 className="font-display text-xl font-semibold text-white">
                          {theme.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">
                          {theme.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-10 border-t border-white/10 pt-8">
                <RevealStepPicker
                  selectedSteps={draft.revealSteps}
                  ambientMusic={draft.ambientMusic}
                  onChangeSteps={(next) => setDraft((d) => ({ ...d, revealSteps: next }))}
                  onChangeAmbientMusic={(next) => setDraft((d) => ({ ...d, ambientMusic: next }))}
                />
              </div>

              <div className="mt-8">
                <EnvelopeNoteEditor
                  recipientName={draft.recipientName}
                  senderName={draft.senderName}
                  envelopeMessage={draft.envelopeMessage}
                  personalMessage={draft.personalMessage}
                  envelopeInSteps={draft.revealSteps.includes('envelope')}
                  onChangeMessage={(msg) => setDraft((d) => ({ ...d, envelopeMessage: msg }))}
                  onAddEnvelopeStep={() =>
                    setDraft((d) => {
                      if (d.revealSteps.includes('envelope')) return d;
                      const next: RevealStepSequence = ['envelope', d.revealSteps[0], d.revealSteps[1]];
                      return { ...d, revealSteps: next };
                    })
                  }
                />
              </div>

              <div className="mt-8">
                <GiftBoxItemPicker
                  selectedItem={draft.giftBoxItem}
                  giftNote={draft.giftBoxNote}
                  soundPreset={draft.giftSoundPreset}
                  customTitle={draft.customGiftTitle}
                  customImageUrl={draft.customGiftImageUrl}
                  customAudioUrl={draft.customGiftAudioUrl}
                  customAudioName={draft.customGiftAudioName}
                  theme={selectedTheme}
                  onChangeItem={(item) => setDraft((d) => ({ ...d, giftBoxItem: item }))}
                  onChangeNote={(note) => setDraft((d) => ({ ...d, giftBoxNote: note }))}
                  onChangeSoundPreset={(preset) =>
                    setDraft((d) => ({ ...d, giftSoundPreset: preset }))
                  }
                  onChangeCustomTitle={(title) =>
                    setDraft((d) => ({ ...d, customGiftTitle: title }))
                  }
                  onChangeCustomImage={(url) =>
                    setDraft((d) => ({ ...d, customGiftImageUrl: url }))
                  }
                  onChangeCustomAudio={(url, name) =>
                    setDraft((d) => ({
                      ...d,
                      customGiftAudioUrl: url,
                      customGiftAudioName: name,
                    }))
                  }
                />
              </div>

              {/* Optional Celebration Target Time */}
              <div className="mt-10 rounded-2xl border border-[#f2c264]/22 bg-[#131c40]/85 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <CalendarClock className="h-4 w-4 text-[#ffd36a]" />
                      <h3 className="font-display text-xl font-semibold text-white">
                        Celebration Target Time
                      </h3>
                      <span className="text-xs text-slate-400">(Optional)</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      Counts down before this moment, pops confetti at zero, and counts upward in
                      2027 afterward.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft((d) => ({
                        ...d,
                        celebrationTarget: { ...DEFAULT_CELEBRATION_TARGET },
                      }));
                      setTargetInput(toDatetimeLocalValue(DEFAULT_CELEBRATION_TARGET));
                      setTargetError('');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-[#ffd36a]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Default Midnight</span>
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {CELEBRATION_PRESETS.map((preset) => {
                    const active = getActivePresetId(draft.celebrationTarget) === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setDraft((d) => ({ ...d, celebrationTarget: preset.target }));
                          setTargetInput(toDatetimeLocalValue(preset.target));
                          setTargetError('');
                        }}
                        className={`min-h-[40px] whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:min-h-[36px] ${
                          active
                            ? 'border-[#f2c264] bg-[#f2c264]/20 text-[#f2c264]'
                            : 'border-[#fffdf9]/20 bg-[#1a2653] text-[#dce2f2] hover:border-[#f2c264]/45 hover:text-[#fffdf9]'
                        }`}
                      >
                        {preset.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                  <label className="block flex-1">
                    <span className="block text-xs text-slate-400">Or pick a custom date & time</span>
                    <input
                      type="datetime-local"
                      value={targetInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTargetInput(val);
                        if (!val) return;
                        const parsed = fromDatetimeLocalValue(val);
                        if (!parsed) {
                          setTargetError('Please enter a valid date and time.');
                        } else {
                          setTargetError('');
                          setDraft((d) => ({ ...d, celebrationTarget: parsed }));
                        }
                      }}
                      className="mt-1.5 block min-h-[42px] w-full rounded-xl border border-[#f2c264]/28 bg-[#1a2653] px-3 py-2 text-sm text-[#fffdf9] [color-scheme:dark] focus:border-[#f2c264] focus:outline-none focus:ring-2 focus:ring-[#f2c264]/30"
                    />
                  </label>
                  <p className="pb-2 text-xs text-slate-400 sm:max-w-[240px] sm:text-right">
                    Active:{' '}
                    <span className="text-slate-200">
                      {formatTargetSummary(draft.celebrationTarget)}
                    </span>
                  </p>
                </div>
                {targetError && <p className="mt-2 text-xs text-red-400">{targetError}</p>}
              </div>

              <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Edit Details</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="gold-button inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-6 py-2.5 text-sm font-bold"
                >
                  <span>Preview My Wish</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.section>
          )}

          {/* STEP 3: Full Live Preview */}
          {step === 3 && (
            <motion.section
              key="step-3"
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="mt-8"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-white">
                    Your Wish Preview
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {selectedTheme.name} · For {draft.recipientName}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Reveal flow: <span className="text-slate-200">{revealOrderSummary} → Gift Box</span> → 2026–2027 Transition ·{' '}
                    Gift inside:{' '}
                    <span className="text-[#ffd36a]/90">
                      {draft.giftBoxItem === 'custom' && draft.customGiftTitle.trim()
                        ? draft.customGiftTitle.trim()
                        : getGiftBoxItemMeta(draft.giftBoxItem).shortLabel}
                    </span>{' '}
                    · Ambient chimes: {draft.ambientMusic ? 'On' : 'Off'}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Clock target:{' '}
                    <span className="text-[#ffd36a]/90">
                      {formatTargetSummary(draft.celebrationTarget)}
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setTestingReveal(true)}
                    className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#ffd36a]/50 bg-[#ffd36a]/15 px-3.5 py-2 text-xs font-semibold text-[#ffd36a] transition-colors hover:bg-[#ffd36a]/25"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Test Full Reveal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-medium text-[#ffd36a] underline underline-offset-4 hover:text-white"
                  >
                    Edit text details
                  </button>
                </div>
              </div>

              <WishCardPreview
                theme={selectedTheme}
                recipientName={draft.recipientName}
                senderName={draft.senderName}
                personalMessage={draft.personalMessage}
                reducedMotion={reducedMotion}
                className="min-h-[460px]"
              />

              {draft.memoryPhotoUrl && (
                <div className="mt-6">
                  <p className="mb-3 text-center text-xs font-medium text-slate-400">
                    Attached keepsake photo (tap to expand)
                  </p>
                  <MemoryPhotoCard
                    photoDataUrl={draft.memoryPhotoUrl}
                    caption={draft.memoryCaption}
                    accentHex={selectedTheme.accentHex}
                    reducedMotion={reducedMotion}
                  />
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Change Design</span>
                </button>

                <button
                  type="button"
                  onClick={handleCreateWish}
                  className="gold-button inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-7 py-2.5 text-sm font-bold"
                >
                  <span>Create My Wish</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.section>
          )}

          {/* STEP 4: Gift Opening Animation -> Wish Ready & Share */}
          {step === 4 && createdWish && (
            <motion.section
              key="step-4"
              initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="relative mt-8 overflow-hidden rounded-3xl border border-[#f2c264]/30 bg-[#131c40] p-6 sm:p-10"
            >
              <div className="pointer-events-none absolute inset-0">
                <ThemeCanvas
                  effectType={selectedTheme.effectType}
                  accentHex={selectedTheme.accentHex}
                  secondaryHex={selectedTheme.secondaryHex}
                  density="medium"
                  reducedMotion={reducedMotion}
                  burstKey={burstKey}
                />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#131c40]/55"
              />

              <div className="relative z-10 mx-auto max-w-xl text-center">
                {!revealReadyCard ? (
                  <div className="py-6">
                    <div className="relative mx-auto flex min-h-[288px] w-full max-w-xs items-center justify-center">
                      <div
                        className={`h-72 w-full transition-all duration-500 ${
                          giftOpened ? 'translate-y-12 scale-75 opacity-45' : ''
                        }`}
                      >
                        <Suspense
                          fallback={
                            <div className="flex h-full items-center justify-center text-xs text-slate-400">
                              Opening gift…
                            </div>
                          }
                        >
                          <GiftBox3D
                            boxColor={selectedTheme.boxBaseHex}
                            ribbonColor={selectedTheme.ribbonHex}
                            accentGlow={selectedTheme.accentHex}
                            opened={giftOpened}
                            interactive={false}
                            reducedMotion={reducedMotion}
                          />
                        </Suspense>
                      </div>
                      {giftOpened && (
                        <div className="absolute inset-x-0 top-0 z-20 flex justify-center">
                          <GiftBoxItemPop
                            item={createdWish.giftBoxItem ?? DEFAULT_GIFT_BOX_ITEM}
                            note={createdWish.giftBoxNote}
                            accentHex={selectedTheme.accentHex}
                            secondaryHex={selectedTheme.secondaryHex}
                            customTitle={createdWish.customGiftTitle || draft.customGiftTitle}
                            customImageUrl={draft.customGiftImageUrl}
                            customAudioUrl={draft.customGiftAudioUrl}
                            soundPreset={createdWish.giftSoundPreset ?? draft.giftSoundPreset}
                            reducedMotion={reducedMotion}
                          />
                        </div>
                      )}
                    </div>
                    <h2 className="font-display mt-4 text-3xl font-semibold text-white">
                      Creating Your Wish…
                    </h2>
                    <p className="mt-2 text-sm text-slate-300">
                      Unwrapping your personalized 2027 surprise for {createdWish.recipientName}.
                    </p>
                  </div>
                ) : (
                  <motion.div
                    initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-500/15 text-emerald-300">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>

                    <h2 className="font-display mt-5 text-3xl font-semibold text-white sm:text-4xl">
                      Your Wish is Ready!
                    </h2>
                    <p className="mt-2 text-sm text-slate-300">
                      Share this private link with{' '}
                      <span className="font-semibold text-[#ffd36a]">
                        {createdWish.recipientName}
                      </span>
                      . They can open it free with no login required.
                    </p>

                    <div className="mt-6 rounded-2xl border border-[#f2c264]/30 bg-[#1a2653]/90 px-4 py-3 text-left">
                      <p className="text-xs text-[#c7d0e8]">Unique wish URL</p>
                      <p className="mt-1 truncate font-mono-tabular text-sm text-[#f2c264]">
                        {wishPublicUrl}
                      </p>
                      <p className="mt-2 border-t border-white/10 pt-2 text-xs text-slate-400">
                        Surprise flow:{' '}
                        <span className="text-slate-200">
                          {createdWish.revealSteps
                            .map((id) => getRevealStepMeta(id).shortLabel)
                            .join(' → ')}{' '}
                          → Gift Box → 2026–2027 Transition
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Gift box surprise:{' '}
                        <span className="text-[#ffd36a]">
                          {createdWish.giftBoxItem === 'custom' &&
                          (createdWish.customGiftTitle || draft.customGiftTitle.trim())
                            ? createdWish.customGiftTitle || draft.customGiftTitle.trim()
                            : getGiftBoxItemMeta(createdWish.giftBoxItem).name}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Clock target:{' '}
                        <span className="text-slate-200">
                          {formatTargetSummary(
                            createdWish.celebrationTarget ?? DEFAULT_CELEBRATION_TARGET
                          )}
                        </span>
                      </p>
                    </div>

                    <div className="mt-5">
                      <ShareButtons
                        wishUrl={wishPublicUrl}
                        recipientName={createdWish.recipientName}
                        senderName={createdWish.senderName ?? undefined}
                      />
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate({ view: 'wish', slug: createdWish.uniqueSlug })}
                        className="gold-button inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-6 py-2.5 text-sm font-bold"
                      >
                        <span>View My Wish</span>
                        <ExternalLink className="h-4 w-4 shrink-0" />
                      </button>
                      <button
                        type="button"
                        onClick={handleCreateAnother}
                        className="inline-flex min-h-11 items-center whitespace-nowrap rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                      >
                        Create Another Wish
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* Live Full Reveal Preview Overlay (3 interactive steps + 6s Goodbye 2026 -> Hello 2027 transition) */}
      {testingReveal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#131c40]">
          <RevealSequencePlayer
            theme={selectedTheme}
            recipientName={draft.recipientName.trim() || 'Friend'}
            senderName={draft.senderName.trim() || null}
            revealSteps={draft.revealSteps}
            ambientMusicDefault={draft.ambientMusic}
            giftBoxItem={draft.giftBoxItem}
            giftBoxNote={draft.giftBoxNote}
            giftSoundPreset={draft.giftSoundPreset}
            customGiftTitle={draft.customGiftTitle}
            customGiftImageUrl={draft.customGiftImageUrl}
            customGiftAudioUrl={draft.customGiftAudioUrl}
            envelopeMessage={
              draft.envelopeMessage.trim() ||
              draft.personalMessage.trim() ||
              DEFAULT_PERSONAL_MESSAGE
            }
            soundEnabled={soundEnabled}
            reducedMotion={reducedMotion}
            onToggleSound={onToggleSound}
            isPreview
            onClosePreview={() => setTestingReveal(false)}
            onFinish={() => setTestingReveal(false)}
          />
        </div>
      )}
    </main>
  );
}
