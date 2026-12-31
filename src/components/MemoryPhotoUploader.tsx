import { AlertCircle, ImagePlus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import {
  compressMemoryPhoto,
  MAX_MEMORY_CAPTION_LENGTH,
} from '../lib/memories';

interface MemoryPhotoUploaderProps {
  photoDataUrl: string;
  caption: string;
  onChangePhoto: (photoDataUrl: string) => void;
  onChangeCaption: (caption: string) => void;
}

export function MemoryPhotoUploader({
  photoDataUrl,
  caption,
  onChangePhoto,
  onChangeCaption,
}: MemoryPhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [processing, setProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const [sizeNote, setSizeNote] = useState('');

  const handleFile = async (file: File | undefined | null) => {
    if (!file) return;
    setError('');
    setProcessing(true);
    try {
      const { photoDataUrl: compressed, approxKb } = await compressMemoryPhoto(file);
      onChangePhoto(compressed);
      setSizeNote(`Optimized keepsake (${approxKb} KB)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process that photo.');
    } finally {
      setProcessing(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    onChangePhoto('');
    onChangeCaption('');
    setSizeNote('');
    setError('');
  };

  return (
    <div className="rounded-xl border border-[#f2c264]/28 bg-[#131c40]/85 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-[#fffdf9]">
            Memory Photo Card <span className="text-xs font-normal text-[#c7d0e8]">(Optional)</span>
          </p>
          <p className="mt-0.5 text-xs text-[#c7d0e8]">
            Add a favorite photo to display in a warm cream keepsake frame inside the wish.
          </p>
        </div>
        {photoDataUrl && (
          <button
            type="button"
            onClick={handleRemove}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-400/30 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-200 transition-colors hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Remove</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {!photoDataUrl ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          disabled={processing}
          className={`mt-3 flex min-h-28 w-full flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition-colors ${
            dragActive
              ? 'border-[#f7d57e] bg-[#f7d57e]/10 text-[#f7d57e]'
              : 'border-white/20 bg-white/[0.02] text-slate-300 hover:border-[#f7d57e]/50 hover:bg-white/[0.04]'
          }`}
        >
          <ImagePlus className="h-6 w-6 text-[#f7d57e]" />
          <span className="mt-2 text-xs font-semibold text-slate-100">
            {processing ? 'Optimizing your photo…' : 'Upload a Photo or Drop Here'}
          </span>
          <span className="mt-1 text-[11px] text-slate-400">
            JPG, PNG, or WebP · automatically resized for instant sharing
          </span>
        </button>
      ) : (
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="w-full shrink-0 sm:w-32">
            <div className="overflow-hidden rounded-xl border border-[#f2c264]/50 bg-[#faf3e7] p-1.5 shadow-lg">
              <img
                src={photoDataUrl}
                alt={caption || 'Memory photo preview'}
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full rounded object-cover"
              />
            </div>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-2 w-full text-center text-[11px] font-medium text-[#f7d57e] underline underline-offset-4 hover:text-white"
            >
              Change photo
            </button>
          </div>

          <div className="flex-1">
            <label htmlFor="memory-caption" className="block text-xs font-medium text-slate-200">
              Photo Caption <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            <input
              id="memory-caption"
              type="text"
              maxLength={MAX_MEMORY_CAPTION_LENGTH}
              value={caption}
              onChange={(e) => onChangeCaption(e.target.value)}
              placeholder="e.g. Our favorite evening together"
              className="mt-1.5 block w-full rounded-xl border border-[#f2c264]/28 bg-[#1a2653] px-3 py-2.5 text-sm text-[#fffdf9] placeholder:text-[#98a6cc] focus:border-[#f2c264] focus:outline-none focus:ring-2 focus:ring-[#f2c264]/30"
            />
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
              <span>{sizeNote || 'Works across devices when link is shared'}</span>
              <span className="font-mono-tabular">
                {caption.length}/{MAX_MEMORY_CAPTION_LENGTH}
              </span>
            </div>
          </div>
        </div>
      )}

      {error && (
        <p className="mt-2.5 flex items-center gap-1.5 text-xs text-red-400">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
