import {
  Camera,
  CheckCircle2,
  ImagePlus,
  RotateCcw,
  Send,
  Square,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { compressMemoryPhoto, compressVideoFrameToJpeg } from '../lib/memories';
import { submitReactionImage, submitReactionVideo } from '../lib/tracking';

export type ReactionKind = 'photo' | 'video';

interface ReactionVideoModalProps {
  open: boolean;
  wishSlug: string;
  senderName?: string | null;
  recipientName: string;
  visitId: string;
  accentHex: string;
  onClose: () => void;
  onSent: (kind: ReactionKind) => void;
}

type RecorderPhase =
  | 'idle'
  | 'requesting'
  | 'recording'
  | 'camera_photo'
  | 'preview'
  | 'uploading'
  | 'sent'
  | 'error';

const MAX_SECONDS = 15;

function pickSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9,opus',
    'video/webm',
    'video/mp4',
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {
      // Try next candidate
    }
  }
  return '';
}

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, Math.min(MAX_SECONDS, Math.round(seconds)));
  return `00:${String(clamped).padStart(2, '0')}`;
}

export function ReactionVideoModal({
  open,
  wishSlug,
  senderName,
  recipientName,
  visitId,
  accentHex,
  onClose,
  onSent,
}: ReactionVideoModalProps) {
  const [mode, setMode] = useState<ReactionKind>('photo');
  const [phase, setPhase] = useState<RecorderPhase>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [elapsedSec, setElapsedSec] = useState(0);

  // Video state
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedDuration, setRecordedDuration] = useState(1);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Photo state
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoKb, setPhotoKb] = useState(0);

  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);

  const stopTracks = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (liveVideoRef.current) {
      liveVideoRef.current.srcObject = null;
    }
  }, []);

  const revokePreview = useCallback(() => {
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const resetDraft = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      try {
        recorderRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    recorderRef.current = null;
    stopTracks();
    revokePreview();
    setRecordedBlob(null);
    setPhotoDataUrl(null);
    setPhotoKb(0);
    setElapsedSec(0);
    setErrorMessage('');
  }, [revokePreview, stopTracks]);

  const handleClose = useCallback(() => {
    resetDraft();
    setPhase('idle');
    onClose();
  }, [onClose, resetDraft]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase !== 'uploading') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, phase, handleClose]);

  useEffect(() => {
    return () => {
      stopTracks();
      revokePreview();
    };
  }, [stopTracks, revokePreview]);

  // Attach live stream once the video element mounts
  useEffect(() => {
    if (
      (phase === 'recording' || phase === 'camera_photo') &&
      liveVideoRef.current &&
      streamRef.current
    ) {
      liveVideoRef.current.srcObject = streamRef.current;
      liveVideoRef.current.play().catch(() => {});
    }
  }, [phase]);

  const switchMode = (nextMode: ReactionKind) => {
    if (phase === 'uploading' || nextMode === mode) return;
    resetDraft();
    setMode(nextMode);
    setPhase('idle');
  };

  const stopRecording = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const rec = recorderRef.current;
    if (rec && rec.state === 'recording') {
      rec.stop();
    }
  }, []);

  const startSelfieCamera = async () => {
    resetDraft();
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMessage(
        'Camera access is not available in this browser. You can upload a reaction photo instead.'
      );
      setPhase('error');
      return;
    }

    setPhase('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 960 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setPhase('camera_photo');
    } catch (err) {
      stopTracks();
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorMessage(
          'Camera permission was denied. Allow access in your browser settings or upload a photo instead.'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setErrorMessage('No camera was detected on this device. You can upload a photo instead.');
      } else {
        setErrorMessage('Could not start the camera right now. Try uploading a photo instead.');
      }
      setPhase('error');
    }
  };

  const captureSelfie = () => {
    const video = liveVideoRef.current;
    if (!video) return;
    try {
      const { photoDataUrl: dataUrl, approxKb } = compressVideoFrameToJpeg(video, true);
      stopTracks();
      setPhotoDataUrl(dataUrl);
      setPhotoKb(approxKb);
      setPhase('preview');
    } catch (err) {
      stopTracks();
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not capture your photo. Please try again.'
      );
      setPhase('error');
    }
  };

  const handlePhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    resetDraft();
    try {
      const { photoDataUrl: dataUrl, approxKb } = await compressMemoryPhoto(file);
      setPhotoDataUrl(dataUrl);
      setPhotoKb(approxKb);
      setPhase('preview');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not process this photo. Please try another.'
      );
      setPhase('error');
    }
  };

  const startRecording = async () => {
    resetDraft();

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setErrorMessage(
        'Your browser does not support in-page video recording. Try opening this link in Chrome or Safari, or send a Photo Reaction instead.'
      );
      setPhase('error');
      return;
    }

    setPhase('requesting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: true,
      });
      streamRef.current = stream;

      const mimeType = pickSupportedMimeType();
      const options: MediaRecorderOptions = {
        videoBitsPerSecond: 600_000,
        audioBitsPerSecond: 64_000,
      };
      if (mimeType) options.mimeType = mimeType;

      const recorder = new MediaRecorder(stream, options);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (ev: BlobEvent) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const finalType = (recorder.mimeType || mimeType || 'video/webm').split(';')[0];
        const blob = new Blob(chunksRef.current, { type: finalType });
        const secs = Math.max(
          1,
          Math.min(MAX_SECONDS, Math.round((Date.now() - startedAtRef.current) / 1000))
        );
        stopTracks();
        recorderRef.current = null;

        if (blob.size < 100) {
          setErrorMessage('The recording was too short. Please try again.');
          setPhase('error');
          return;
        }
        if (blob.size > 6 * 1024 * 1024) {
          setErrorMessage('The clip exceeded 6 MB. Please record a shorter clip.');
          setPhase('error');
          return;
        }

        const url = URL.createObjectURL(blob);
        setRecordedBlob(blob);
        setRecordedDuration(secs);
        setPreviewUrl(url);
        setPhase('preview');
      };

      startedAtRef.current = Date.now();
      recorder.start(250);
      setPhase('recording');

      timerRef.current = window.setInterval(() => {
        const elapsed = (Date.now() - startedAtRef.current) / 1000;
        setElapsedSec(Math.min(MAX_SECONDS, elapsed));
        if (elapsed >= MAX_SECONDS) {
          stopRecording();
        }
      }, 150);
    } catch (err) {
      stopTracks();
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorMessage(
          'Camera and microphone permission was denied. Allow access in your browser settings to record a reaction video.'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setErrorMessage('No camera or microphone was detected on this device.');
      } else {
        setErrorMessage('Could not start the camera right now. Please try again.');
      }
      setPhase('error');
    }
  };

  const handleSend = async () => {
    setPhase('uploading');
    setErrorMessage('');
    try {
      if (mode === 'photo') {
        if (!photoDataUrl) return;
        await submitReactionImage({
          imageDataUrl: photoDataUrl,
          wishSlug,
          senderName: senderName ?? '',
          recipientName,
          visitId,
        });
        setPhotoDataUrl(null);
        setPhotoKb(0);
        setPhase('sent');
        onSent('photo');
      } else {
        if (!recordedBlob) return;
        await submitReactionVideo({
          blob: recordedBlob,
          durationSeconds: recordedDuration,
          wishSlug,
          senderName: senderName ?? '',
          recipientName,
          visitId,
        });
        revokePreview();
        setRecordedBlob(null);
        setPhase('sent');
        onSent('video');
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : mode === 'photo'
            ? 'Could not upload your reaction photo. Please try again.'
            : 'Could not upload your reaction video. Please try again.'
      );
      setPhase('error');
    }
  };

  if (!open) return null;

  const progressPct = Math.min(100, (elapsedSec / MAX_SECONDS) * 100);
  const showModeTabs = phase === 'idle' || phase === 'error';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reaction-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-6 backdrop-blur-sm"
    >
      <div className="hairline-panel relative w-full max-w-md overflow-hidden rounded-2xl bg-[#0b0f26] shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div>
            <h2 id="reaction-modal-title" className="font-display text-xl font-semibold text-white">
              Send a Reaction
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {mode === 'photo'
                ? 'Take a selfie or upload a reaction photo · Private to admin'
                : `Optional · Up to ${MAX_SECONDS} seconds · Shared privately with the host`}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={phase === 'uploading'}
            aria-label="Close reaction modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handlePhotoFileChange}
          className="hidden"
        />

        <div className="p-5">
          {showModeTabs && (
            <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#080817] p-1">
              <button
                type="button"
                onClick={() => switchMode('photo')}
                className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'photo'
                    ? 'bg-[#ffd36a] text-[#080817]'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Photo Reaction</span>
              </button>
              <button
                type="button"
                onClick={() => switchMode('video')}
                className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'video'
                    ? 'bg-[#ffd36a] text-[#080817]'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Video className="h-3.5 w-3.5" />
                <span>Video Reaction</span>
              </button>
            </div>
          )}

          {phase === 'idle' && mode === 'photo' && (
            <div className="space-y-4 text-center">
              <div
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/5"
                style={{ color: accentHex }}
              >
                <Camera className="h-7 w-7" />
              </div>
              <p className="text-sm leading-relaxed text-slate-300">
                Loved your New Year 2027 surprise,{' '}
                <span className="font-medium text-white">{recipientName}</span>? Snap a quick
                selfie or upload a smile photo{senderName ? ` for ${senderName}'s wish` : ''}.
              </p>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={startSelfieCamera}
                  className="gold-button inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
                >
                  <Camera className="h-4 w-4" />
                  <span>Take Selfie</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-100 hover:bg-white/10"
                >
                  <ImagePlus className="h-4 w-4 text-[#ffd36a]" />
                  <span>Upload Photo</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Your photo stays private and is visible only in the Wishora Admin panel.
              </p>
            </div>
          )}

          {phase === 'idle' && mode === 'video' && (
            <div className="space-y-4 text-center">
              <div
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/5"
                style={{ color: accentHex }}
              >
                <Video className="h-7 w-7" />
              </div>
              <p className="text-sm leading-relaxed text-slate-300">
                Loved your New Year 2027 surprise,{' '}
                <span className="font-medium text-white">{recipientName}</span>? Record a quick
                reaction clip with your camera and mic. Nothing is recorded until you press Start
                and approve your browser’s permission prompt.
              </p>
              <button
                type="button"
                onClick={startRecording}
                className="gold-button inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
              >
                <Video className="h-4 w-4" />
                <span>Start Recording (Max {MAX_SECONDS}s)</span>
              </button>
              <p className="text-[11px] text-slate-500">
                Your clip stays private and can only be viewed by the site administrator.
              </p>
            </div>
          )}

          {phase === 'requesting' && (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-[#ffd36a]" />
              <p className="text-sm text-slate-200">
                {mode === 'photo'
                  ? 'Waiting for camera permission…'
                  : 'Waiting for camera & mic permission…'}
              </p>
              <p className="text-xs text-slate-400">
                Tap Allow in your browser prompt to continue.
              </p>
            </div>
          )}

          {phase === 'camera_photo' && (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-xl border border-white/15 bg-black">
                <video
                  ref={liveVideoRef}
                  muted
                  playsInline
                  autoPlay
                  className="aspect-[4/3] w-full -scale-x-100 object-cover"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    stopTracks();
                    setPhase('idle');
                  }}
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/15 px-4 py-3 text-sm font-medium text-slate-200 hover:bg-white/10"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={captureSelfie}
                  className="gold-button inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
                >
                  <Camera className="h-4 w-4" />
                  <span>Capture Photo</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'recording' && (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-xl border border-white/15 bg-black">
                <video
                  ref={liveVideoRef}
                  muted
                  playsInline
                  autoPlay
                  className="aspect-[4/3] w-full -scale-x-100 object-cover"
                />
                <div className="absolute left-3 top-3 flex items-center gap-2 rounded-md bg-black/70 px-2.5 py-1 text-xs font-medium text-white">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  <span className="font-mono-tabular">
                    {formatTimer(elapsedSec)} / {formatTimer(MAX_SECONDS)}
                  </span>
                </div>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full transition-all duration-150"
                  style={{ width: `${progressPct}%`, backgroundColor: accentHex }}
                />
              </div>

              <button
                type="button"
                onClick={stopRecording}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-red-400/50 bg-red-500/20 px-5 py-3 text-sm font-semibold text-red-100 hover:bg-red-500/30"
              >
                <Square className="h-4 w-4 fill-current" />
                <span>Stop & Preview</span>
              </button>
            </div>
          )}

          {phase === 'preview' && mode === 'photo' && photoDataUrl && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-xl border border-white/15 bg-black">
                <img
                  src={photoDataUrl}
                  alt="Reaction photo preview"
                  className="aspect-[4/3] w-full object-contain"
                />
              </div>
              <p className="text-center font-mono-tabular text-xs text-slate-400">
                Compressed JPEG · ~{photoKb} KB
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPhotoDataUrl(null);
                    setPhotoKb(0);
                    setPhase('idle');
                  }}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Retake</span>
                </button>
                <button
                  type="button"
                  onClick={handleSend}
                  className="gold-button inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"
                >
                  <Send className="h-4 w-4" />
                  <span>Send Photo</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'preview' && mode === 'video' && previewUrl && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-xl border border-white/15 bg-black">
                <video
                  src={previewUrl}
                  controls
                  playsInline
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <p className="text-center font-mono-tabular text-xs text-slate-400">
                Duration: {recordedDuration}s · Size:{' '}
                {recordedBlob ? `${(recordedBlob.size / (1024 * 1024)).toFixed(2)} MB` : '—'}
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={startRecording}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Retake</span>
                </button>
                <button
                  type="button"
                  onClick={handleSend}
                  className="gold-button inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"
                >
                  <Send className="h-4 w-4" />
                  <span>Send Video</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'uploading' && (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-[#ffd36a]" />
              <p className="text-sm font-medium text-white">
                {mode === 'photo'
                  ? 'Sending your reaction photo…'
                  : 'Sending your reaction video…'}
              </p>
              <p className="text-xs text-slate-400">Please keep this tab open for a moment.</p>
            </div>
          )}

          {phase === 'sent' && (
            <div className="space-y-4 py-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
              <div>
                <h3 className="font-display text-xl font-semibold text-white">Reaction Sent</h3>
                <p className="mt-1.5 text-sm text-slate-300">
                  Thank you for sharing your New Year 2027{' '}
                  {mode === 'photo' ? 'photo' : 'video'} moment. It was sent privately to the
                  Wishora admin.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="gold-button inline-flex min-h-11 w-full items-center justify-center rounded-xl px-5 py-2.5 text-sm font-bold"
              >
                Done
              </button>
            </div>
          )}

          {phase === 'error' && (
            <div className="space-y-4 py-2 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-red-400/30 bg-red-500/10 text-red-400">
                <VideoOff className="h-6 w-6" />
              </div>
              <p className="text-sm leading-relaxed text-slate-200">{errorMessage}</p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => (mode === 'photo' ? setPhase('idle') : startRecording())}
                  className="gold-button inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-bold"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
