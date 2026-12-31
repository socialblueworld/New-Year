import type { GiftBoxItemType, GiftSoundPreset, RevealStepType } from '../types/wishora';
import { getGiftBoxItemMeta } from '../catalog/giftItems';

export interface AudioEngineSnapshot {
  enabled: boolean;
  unlocked: boolean;
  musicPlaying: boolean;
}

type AudioListener = (snapshot: AudioEngineSnapshot) => void;

/**
 * Cinema-grade, zero-dependency Web Audio studio engine for Wishora.
 * Features:
 * - Synthesized concert-hall convolution reverb + master dynamics compressor
 * - Warm festive New Year soundtrack (pad chords, bass pulse, celesta melody, sleigh shimmer)
 * - Layered booming fireworks (rocket whistle, sub-bass thump, mid roar, stereo crackle tail)
 * - Theatrical curtain sweep, lantern release, chimes, and gift fanfare
 */
class WishoraAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private enabled = true;
  private unlocked = false;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicWanted = false;
  private lastScratchTs = 0;
  private lastBoomTs = 0;
  private activeCustomAudio: HTMLAudioElement | null = null;
  private listeners = new Set<AudioListener>();

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public getSnapshot(): AudioEngineSnapshot {
    return {
      enabled: this.enabled,
      unlocked: this.unlocked,
      musicPlaying: this.musicTimer !== null && this.enabled && this.unlocked,
    };
  }

  public subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private buildImpulseBuffer(ctx: AudioContext, seconds = 2.4, decay = 2.7): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // Soft smooth tail with gentle early reflection bloom
        const env = Math.pow(1 - t, decay) * (i < rate * 0.02 ? i / (rate * 0.02) : 1);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return buffer;
  }

  private setupGraph(ctx: AudioContext): void {
    if (this.masterGain) return;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(4, ctx.currentTime);
    compressor.attack.setValueAtTime(0.008, ctx.currentTime);
    compressor.release.setValueAtTime(0.18, ctx.currentTime);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.92, ctx.currentTime);

    const musicBus = ctx.createGain();
    musicBus.gain.setValueAtTime(0.82, ctx.currentTime);

    const sfxBus = ctx.createGain();
    sfxBus.gain.setValueAtTime(1.0, ctx.currentTime);

    const reverb = ctx.createConvolver();
    reverb.buffer = this.buildImpulseBuffer(ctx, 2.35, 2.8);

    const reverbFilter = ctx.createBiquadFilter();
    reverbFilter.type = 'lowpass';
    reverbFilter.frequency.setValueAtTime(3400, ctx.currentTime);

    const reverbSend = ctx.createGain();
    reverbSend.gain.setValueAtTime(0.42, ctx.currentTime);

    // Dry paths
    musicBus.connect(compressor);
    sfxBus.connect(compressor);

    // Wet hall reverb path
    musicBus.connect(reverbSend);
    sfxBus.connect(reverbSend);
    reverbSend.connect(reverb);
    reverb.connect(reverbFilter);
    reverbFilter.connect(compressor);

    compressor.connect(master);
    master.connect(ctx.destination);

    this.masterGain = master;
    this.musicGain = musicBus;
    this.sfxGain = sfxBus;
    this.reverbNode = reverb;
    this.reverbSend = reverbSend;
  }

  private ensureContext(force = false): AudioContext | null {
    if (!force && !this.enabled) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.setupGraph(this.ctx);
    }

    if (this.ctx.state === 'suspended') {
      if (force) {
        this.ctx
          .resume()
          .then(() => {
            this.unlocked = true;
            if (this.musicWanted && this.enabled && this.musicTimer === null) {
              this.beginLoopInternal();
            }
            this.emit();
          })
          .catch(() => {});
      }
      return force ? this.ctx : null;
    }

    if (!this.unlocked && this.ctx.state === 'running') {
      this.unlocked = true;
      this.emit();
    }
    return this.ctx;
  }

  private getSfxTarget(ctx: AudioContext): AudioNode {
    this.setupGraph(ctx);
    return this.sfxGain ?? ctx.destination;
  }

  private getMusicTarget(ctx: AudioContext): AudioNode {
    this.setupGraph(ctx);
    return this.musicGain ?? ctx.destination;
  }

  public unlock(): void {
    const ctx = this.ensureContext(true);
    if (!ctx) return;
    if (ctx.state === 'running') {
      this.unlocked = true;
      if (this.musicWanted && this.enabled && this.musicTimer === null) {
        this.beginLoopInternal();
      }
      this.emit();
    }
  }

  public setEnabled(next: boolean, playConfirm = true): void {
    this.enabled = next;
    if (next) {
      const ctx = this.ensureContext(true);
      if (ctx && ctx.state === 'running') {
        this.unlocked = true;
      }
      if (playConfirm) this.playSoftChime(true);
      if (this.musicWanted && this.unlocked && this.musicTimer === null) {
        this.beginLoopInternal();
      }
    } else {
      this.stopLoopTimerOnly();
    }
    this.emit();
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isUnlocked(): boolean {
    return this.unlocked;
  }

  private stopLoopTimerOnly(): void {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private duckMusic(durationSec = 0.75, level = 0.36): void {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const g = this.musicGain.gain;
    try {
      g.cancelScheduledValues(now);
      g.setTargetAtTime(level, now, 0.05);
      g.setTargetAtTime(0.82, now + durationSec, 0.35);
    } catch {
      // Ignore audio automation edge cases
    }
  }

  private playPadChord(ctx: AudioContext, notes: number[], start: number, dur: number): void {
    const out = this.getMusicTarget(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, start);
    filter.frequency.exponentialRampToValueAtTime(1650, start + dur * 0.45);
    filter.frequency.exponentialRampToValueAtTime(980, start + dur);
    filter.connect(out);

    notes.forEach((freq, idx) => {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const gain = ctx.createGain();

      oscA.type = 'triangle';
      oscA.frequency.setValueAtTime(freq, start);
      oscB.type = 'sine';
      oscB.frequency.setValueAtTime(freq * (idx % 2 === 0 ? 1.003 : 0.997), start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.042, start + 0.55);
      gain.gain.setValueAtTime(0.036, start + dur - 0.65);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      oscA.connect(gain);
      oscB.connect(gain);
      gain.connect(filter);

      oscA.start(start);
      oscB.start(start);
      oscA.stop(start + dur + 0.08);
      oscB.stop(start + dur + 0.08);
    });
  }

  private playBassPulse(ctx: AudioContext, freq: number, start: number, dur: number): void {
    const out = this.getMusicTarget(ctx);
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq * 0.5, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.095, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(gain);
    sub.connect(gain);
    gain.connect(out);
    osc.start(start);
    sub.start(start);
    osc.stop(start + dur + 0.05);
    sub.stop(start + dur + 0.05);
  }

  private playCelestaNote(ctx: AudioContext, freq: number, start: number, vol = 0.07): void {
    const out = this.getMusicTarget(ctx);
    const osc = ctx.createOscillator();
    const bell = ctx.createOscillator();
    const bGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    bell.type = 'triangle';
    bell.frequency.setValueAtTime(freq * 3.0, start);
    bGain.gain.setValueAtTime(0.14, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);

    osc.connect(gain);
    bell.connect(bGain);
    bGain.connect(gain);
    gain.connect(out);

    osc.start(start);
    bell.start(start);
    osc.stop(start + 1.0);
    bell.stop(start + 1.0);
  }

  private playShimmerTick(ctx: AudioContext, start: number, vol = 0.022): void {
    const out = this.getMusicTarget(ctx);
    const len = Math.floor(ctx.sampleRate * 0.09);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6200, start);

    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);

    noise.connect(hp);
    hp.connect(g);
    g.connect(out);
    noise.start(start);
  }

  private beginLoopInternal(): void {
    if (this.musicTimer !== null || typeof window === 'undefined') return;

    // 4-bar uplifting festive gala progression (Cmaj7 -> Am7 -> Fmaj7 -> G6)
    const bars: {
      bass: number;
      pad: number[];
      melody: (number | null)[];
    }[] = [
      {
        bass: 130.81, // C3
        pad: [261.63, 329.63, 392.0, 493.88],
        melody: [523.25, 659.25, 783.99, 987.77, 1046.5, 783.99, 659.25, 783.99],
      },
      {
        bass: 110.0, // A2
        pad: [220.0, 261.63, 329.63, 392.0],
        melody: [880.0, 783.99, 659.25, 523.25, 659.25, 783.99, 880.0, 1046.5],
      },
      {
        bass: 87.31, // F2
        pad: [174.61, 220.0, 261.63, 329.63],
        melody: [698.46, 880.0, 1046.5, 880.0, 783.99, 659.25, 523.25, 659.25],
      },
      {
        bass: 98.0, // G2
        pad: [196.0, 246.94, 293.66, 392.0],
        melody: [783.99, 987.77, 1174.66, 987.77, 783.99, 659.25, 587.33, 783.99],
      },
    ];

    const stepMs = 340; // ~88 BPM eighth-note sparkle pulse

    const tick = () => {
      if (!this.enabled || !this.musicWanted) {
        this.stopLoopTimerOnly();
        this.emit();
        return;
      }
      const ctx = this.ensureContext();
      if (!ctx) return;

      const stepInCycle = this.musicStep % 32;
      const barIndex = Math.floor(stepInCycle / 8);
      const beatIndex = stepInCycle % 8;
      const bar = bars[barIndex];
      const now = ctx.currentTime;

      if (beatIndex === 0) {
        this.playPadChord(ctx, bar.pad, now, (stepMs * 8) / 1000 + 0.35);
        this.playBassPulse(ctx, bar.bass, now, 1.1);
        this.playShimmerTick(ctx, now, 0.028);
      } else if (beatIndex === 4) {
        this.playBassPulse(ctx, bar.bass * 1.5, now, 0.85);
        this.playShimmerTick(ctx, now, 0.02);
      } else if (beatIndex === 2 || beatIndex === 6) {
        this.playShimmerTick(ctx, now, 0.015);
      }

      const melFreq = bar.melody[beatIndex];
      if (melFreq) {
        const accent = beatIndex === 0 || beatIndex === 4 ? 0.078 : 0.052;
        this.playCelestaNote(ctx, melFreq, now, accent);
        // Add occasional sparkling upper octave bell
        if (beatIndex === 0 && barIndex % 2 === 0) {
          this.playCelestaNote(ctx, melFreq * 2, now + 0.03, 0.028);
        }
      }

      this.musicStep += 1;
    };

    tick();
    this.musicTimer = window.setInterval(tick, stepMs);
    this.emit();
  }

  public startAmbientLoop(): void {
    this.musicWanted = true;
    if (!this.enabled) return;
    const ctx = this.ensureContext(true);
    if (!ctx || ctx.state !== 'running') {
      this.emit();
      return;
    }
    this.unlocked = true;
    if (this.musicTimer === null) {
      this.beginLoopInternal();
    } else {
      this.emit();
    }
  }

  public stopAmbientLoop(): void {
    this.musicWanted = false;
    this.stopLoopTimerOnly();
    this.emit();
  }

  public playSoftChime(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.07;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const hGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(freq * 2, start);
      hGain.gain.setValueAtTime(0.18, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.05);

      osc.connect(gain);
      harm.connect(hGain);
      hGain.connect(gain);
      gain.connect(out);
      osc.start(start);
      harm.start(start);
      osc.stop(start + 1.1);
      harm.stop(start + 1.1);
    });
  }

  public playCurtainSweep(force = true): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;

    // 1. Deep velvet curtain air whoosh
    const len = Math.floor(ctx.sampleRate * 1.15);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + 0.55);
    filter.frequency.exponentialRampToValueAtTime(360, now + 1.12);
    filter.Q.setValueAtTime(0.95, now);

    const wGain = ctx.createGain();
    wGain.gain.setValueAtTime(0.0001, now);
    wGain.gain.exponentialRampToValueAtTime(0.18, now + 0.35);
    wGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    src.connect(filter);
    filter.connect(wGain);
    wGain.connect(out);
    src.start(now);

    // 2. Ascending golden harp sweep
    const gliss = [261.63, 329.63, 392.0, 493.88, 523.25, 659.25, 783.99, 1046.5, 1318.51];
    gliss.forEach((freq, idx) => {
      const start = now + 0.08 + idx * 0.065;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.095, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);
      osc.connect(g);
      g.connect(out);
      osc.start(start);
      osc.stop(start + 1.45);
    });
  }

  public playStepComplete(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);

    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      const t = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.11, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }

  public playGiftOpenFanfare(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);

    const now = ctx.currentTime;
    this.duckMusic(1.1, 0.42);

    // Rich festive chord fanfare + bright sparkle tail
    const bass = ctx.createOscillator();
    const bGain = ctx.createGain();
    bass.type = 'triangle';
    bass.frequency.setValueAtTime(130.81, now);
    bGain.gain.setValueAtTime(0.0001, now);
    bGain.gain.exponentialRampToValueAtTime(0.24, now + 0.04);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    bass.connect(bGain);
    bGain.connect(out);
    bass.start(now);
    bass.stop(now + 1.65);

    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      const start = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.095, start + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.85);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 1.9);
    });

    window.setTimeout(() => this.playFireworkBoom(0.75, force), 180);
  }

  public playEnvelopeOpen(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;

    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(260, now);
    popOsc.frequency.exponentialRampToValueAtTime(80, now + 0.1);
    popGain.gain.setValueAtTime(0.18, now);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    popOsc.connect(popGain);
    popGain.connect(out);
    popOsc.start(now);
    popOsc.stop(now + 0.13);

    const len = Math.floor(ctx.sampleRate * 0.32);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now + 0.07);
    filter.frequency.exponentialRampToValueAtTime(3400, now + 0.36);
    filter.Q.setValueAtTime(0.9, now + 0.07);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.1, now + 0.07);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.39);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(out);
    noise.start(now + 0.07);

    [659.25, 987.77, 1318.51].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.2 + i * 0.07);
      gain.gain.setValueAtTime(0.0001, now + 0.2 + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.075, now + 0.23 + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.0 + i * 0.07);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + 0.2 + i * 0.07);
      osc.stop(now + 1.05 + i * 0.07);
    });
  }

  public playBalloonPop(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520 + Math.random() * 140, now);
    osc.frequency.exponentialRampToValueAtTime(88, now + 0.08);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.1);

    const len = Math.floor(ctx.sampleRate * 0.08);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.18, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    noise.connect(nGain);
    nGain.connect(out);
    noise.start(now);
  }

  public playCountdownTick(stepNumber: number, force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;

    const freq = stepNumber === 1 ? 880 : stepNumber === 2 ? 698.46 : 587.33;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  public playRocketWhoosh(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.48);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(480, now);
    filter.frequency.exponentialRampToValueAtTime(3100, now + 0.44);
    filter.Q.setValueAtTime(2.6, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.13, now + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

    // Subtle rising whistling shimmer
    const whistle = ctx.createOscillator();
    const wGain = ctx.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(620 + Math.random() * 140, now);
    whistle.frequency.exponentialRampToValueAtTime(1950 + Math.random() * 320, now + 0.42);
    wGain.gain.setValueAtTime(0.0001, now);
    wGain.gain.exponentialRampToValueAtTime(0.025, now + 0.12);
    wGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    whistle.connect(wGain);
    wGain.connect(out);
    src.start(now);
    whistle.start(now);
    whistle.stop(now + 0.46);
  }

  /**
   * Layered cinema-grade booming firework burst:
   * sub-bass chest thump + warm hall roar + sparkling stereo crackle tail.
   */
  public playFireworkBoom(intensity = 1, force = false): void {
    const nowMs = Date.now();
    if (!force && nowMs - this.lastBoomTs < 65) return;
    this.lastBoomTs = nowMs;

    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;
    const amp = Math.max(0.25, Math.min(1.25, intensity));

    this.duckMusic(0.55, 0.52);

    // 1. Sub-bass chest punch
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118 + Math.random() * 18, now);
    sub.frequency.exponentialRampToValueAtTime(30, now + 0.46);
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.exponentialRampToValueAtTime(0.46 * amp, now + 0.012);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
    sub.connect(subGain);
    subGain.connect(out);
    sub.start(now);
    sub.stop(now + 0.62);

    // 2. Explosive mid-range boom roar
    const boomLen = Math.floor(ctx.sampleRate * 0.62);
    const boomBuf = ctx.createBuffer(1, boomLen, ctx.sampleRate);
    const boomData = boomBuf.getChannelData(0);
    for (let i = 0; i < boomLen; i++) {
      boomData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (boomLen * 0.22));
    }
    const boomNoise = ctx.createBufferSource();
    boomNoise.buffer = boomBuf;

    const lowFilter = ctx.createBiquadFilter();
    lowFilter.type = 'lowpass';
    lowFilter.frequency.setValueAtTime(1850, now);
    lowFilter.frequency.exponentialRampToValueAtTime(240, now + 0.56);

    const boomGain = ctx.createGain();
    boomGain.gain.setValueAtTime(0.32 * amp, now);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

    boomNoise.connect(lowFilter);
    lowFilter.connect(boomGain);
    boomGain.connect(out);
    boomNoise.start(now);

    // 3. Cascading glittering crackle tails across the stereo sky
    const crackles = Math.round(6 * amp);
    for (let c = 0; c < crackles; c++) {
      const delay = 0.09 + c * 0.065 + Math.random() * 0.08;
      const cLen = Math.floor(ctx.sampleRate * 0.045);
      const cBuf = ctx.createBuffer(1, cLen, ctx.sampleRate);
      const cData = cBuf.getChannelData(0);
      for (let i = 0; i < cLen; i++) {
        cData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (cLen * 0.28));
      }
      const cSrc = ctx.createBufferSource();
      cSrc.buffer = cBuf;

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2400 + Math.random() * 2600, now + delay);
      hp.Q.setValueAtTime(1.4, now + delay);

      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime((0.065 + Math.random() * 0.04) * amp, now + delay);
      cGain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.048);

      cSrc.connect(hp);
      hp.connect(cGain);
      cGain.connect(out);
      cSrc.start(now + delay);
    }
  }

  public playFireworkPop(force = false): void {
    this.playFireworkBoom(0.85, force);
  }

  public playRibbonSnip(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;

    const freqs = [2450, 3850];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now + idx * 0.025);
      osc.frequency.exponentialRampToValueAtTime(f * 0.45, now + idx * 0.025 + 0.055);
      gain.gain.setValueAtTime(0.09, now + idx * 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.025 + 0.065);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1800, now);
      osc.connect(hp);
      hp.connect(gain);
      gain.connect(out);
      osc.start(now + idx * 0.025);
      osc.stop(now + idx * 0.025 + 0.075);
    });

    const chime = ctx.createOscillator();
    const cGain = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(1046.5, now + 0.08);
    cGain.gain.setValueAtTime(0.0001, now + 0.08);
    cGain.gain.exponentialRampToValueAtTime(0.09, now + 0.11);
    cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    chime.connect(cGain);
    cGain.connect(out);
    chime.start(now + 0.08);
    chime.stop(now + 0.75);
  }

  public playScratchShimmer(force = false): void {
    const nowMs = Date.now();
    if (!force && nowMs - this.lastScratchTs < 75) return;
    this.lastScratchTs = nowMs;

    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.055);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2800 + Math.random() * 1400, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(now);
  }

  public playLanternWhoosh(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.95);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(1250, now + 0.9);
    filter.Q.setValueAtTime(1.5, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.24);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(now);

    // Warm floating lantern harmonic fifth
    [392.0, 587.33].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.08 + i * 0.08);
      g.gain.setValueAtTime(0.0001, now + 0.08 + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.055, now + 0.22 + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.3 + i * 0.08);
      osc.connect(g);
      g.connect(out);
      osc.start(now + 0.08 + i * 0.08);
      osc.stop(now + 1.35 + i * 0.08);
    });
  }

  public playYearMorphSwell(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;

    const chord = [130.81, 261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx < 3 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.985, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.55);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.14 : 0.068, now + 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 2.25);
    });
  }

  public playMidnightChime(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;
    this.duckMusic(1.5, 0.35);

    const bellNotes = [523.25, 659.25, 783.99, 1046.5];
    bellNotes.forEach((freq, idx) => {
      const start = now + idx * 0.18;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const oGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2.01, start);

      oGain.gain.setValueAtTime(0.24, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.25);

      osc.connect(gain);
      overtone.connect(oGain);
      oGain.connect(gain);
      gain.connect(out);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + 2.3);
      overtone.stop(start + 2.3);
    });

    window.setTimeout(() => this.playFireworkBoom(1.0, force), 220);
    window.setTimeout(() => this.playFireworkBoom(0.85, force), 620);
    window.setTimeout(() => this.playFireworkBoom(1.1, force), 1080);
  }

  public stopCustomAudio(): void {
    if (this.activeCustomAudio) {
      try {
        this.activeCustomAudio.pause();
        this.activeCustomAudio.currentTime = 0;
      } catch {
        // Ignore teardown issues
      }
      this.activeCustomAudio = null;
    }
  }

  public playCustomAudio(dataUrl: string, force = false): boolean {
    if (!dataUrl || typeof window === 'undefined') return false;
    if (!force && !this.enabled) return false;
    this.stopCustomAudio();
    try {
      const audio = new Audio(dataUrl);
      audio.volume = 0.92;
      this.activeCustomAudio = audio;
      this.duckMusic(4.5, 0.2);
      audio.onended = () => {
        if (this.activeCustomAudio === audio) {
          this.activeCustomAudio = null;
        }
      };
      audio.play().catch(() => {
        // Ignore autoplay rejection if user hasn't interacted yet
      });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Festive firecrackers / patakha burst:
   * rapid popping ladi string + golden fountain sparkler fizz + sub-bass boom + crackles.
   */
  public playCrackerBurst(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;
    this.duckMusic(2.2, 0.28);

    // 1. Rapid string of sharp ladi firecracker snaps
    const snaps = 9;
    for (let i = 0; i < snaps; i++) {
      const delay = i * 0.082 + Math.random() * 0.032;
      const len = Math.floor(ctx.sampleRate * 0.055);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let j = 0; j < len; j++) {
        data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (len * 0.16));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600 + Math.random() * 1900, now + delay);
      bp.Q.setValueAtTime(0.8, now + delay);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.28 + Math.random() * 0.14, now + delay);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.058);

      src.connect(bp);
      bp.connect(g);
      g.connect(out);
      src.start(now + delay);
    }

    // 2. Sparkler / anar fountain fizz bed
    const fLen = Math.floor(ctx.sampleRate * 1.15);
    const fBuf = ctx.createBuffer(1, fLen, ctx.sampleRate);
    const fData = fBuf.getChannelData(0);
    for (let i = 0; i < fLen; i++) {
      const env = Math.sin((i / fLen) * Math.PI) * 0.85;
      fData[i] = (Math.random() * 2 - 1) * env;
    }
    const fizz = ctx.createBufferSource();
    fizz.buffer = fBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(3400, now);
    const fGain = ctx.createGain();
    fGain.gain.setValueAtTime(0.0001, now);
    fGain.gain.exponentialRampToValueAtTime(0.11, now + 0.14);
    fGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    fizz.connect(hp);
    hp.connect(fGain);
    fGain.connect(out);
    fizz.start(now);

    // 3. Double finale booming rockets
    window.setTimeout(() => this.playFireworkBoom(1.05, force), 240);
    window.setTimeout(() => this.playFireworkBoom(0.95, force), 760);
  }

  /**
   * Warm romantic music-box & harp arpeggio melody for Flower Bouquet & Ring reveals.
   */
  public playRomanticMelody(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;
    this.duckMusic(2.8, 0.25);

    // Dreamy Fmaj7 -> Dm7 -> Bbmaj7 -> C6 harp & music-box notes
    const notes: { freq: number; t: number; dur: number; vol: number }[] = [
      { freq: 349.23, t: 0.0, dur: 1.5, vol: 0.09 }, // F4
      { freq: 440.0, t: 0.14, dur: 1.4, vol: 0.09 }, // A4
      { freq: 523.25, t: 0.28, dur: 1.3, vol: 0.095 }, // C5
      { freq: 659.25, t: 0.44, dur: 1.45, vol: 0.1 }, // E5
      { freq: 587.33, t: 0.72, dur: 1.3, vol: 0.085 }, // D5
      { freq: 698.46, t: 0.88, dur: 1.4, vol: 0.095 }, // F5
      { freq: 880.0, t: 1.04, dur: 1.65, vol: 0.09 }, // A5
      { freq: 783.99, t: 1.34, dur: 1.35, vol: 0.08 }, // G5
      { freq: 659.25, t: 1.56, dur: 1.3, vol: 0.085 }, // E5
      { freq: 523.25, t: 1.78, dur: 1.8, vol: 0.09 }, // C5
      { freq: 659.25, t: 1.92, dur: 1.8, vol: 0.08 }, // E5
      { freq: 1046.5, t: 2.08, dur: 2.1, vol: 0.075 }, // C6 sparkle
    ];

    notes.forEach((n) => {
      const start = now + n.t;
      const osc = ctx.createOscillator();
      const over = ctx.createOscillator();
      const oGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, start);
      over.type = 'triangle';
      over.frequency.setValueAtTime(n.freq * 2, start);
      oGain.gain.setValueAtTime(0.16, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(n.vol, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);

      osc.connect(gain);
      over.connect(oGain);
      oGain.connect(gain);
      gain.connect(out);

      osc.start(start);
      over.start(start);
      osc.stop(start + n.dur + 0.05);
      over.stop(start + n.dur + 0.05);
    });

    // Subtle soft velvet pad underneath
    [174.61, 261.63, 329.63].forEach((freq) => {
      const pad = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      pad.type = 'triangle';
      pad.frequency.setValueAtTime(freq, now);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(820, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.032, now + 0.65);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
      pad.connect(lp);
      lp.connect(g);
      g.connect(out);
      pad.start(now);
      pad.stop(now + 3.5);
    });
  }

  public playGiftSoundPreset(preset: GiftSoundPreset, force = false): void {
    this.stopCustomAudio();
    switch (preset) {
      case 'crackers':
        this.playCrackerBurst(force);
        break;
      case 'romantic':
        this.playRomanticMelody(force);
        break;
      case 'chime':
        this.playSoftChime(force);
        break;
      case 'fanfare':
      default:
        this.playGiftOpenFanfare(force);
        break;
    }
  }

  public playGiftBoxSound(
    item: GiftBoxItemType,
    options?: { customAudioUrl?: string | null; preset?: GiftSoundPreset; force?: boolean }
  ): void {
    const force = options?.force ?? false;
    if (item === 'custom' && options?.customAudioUrl) {
      const started = this.playCustomAudio(options.customAudioUrl, force);
      if (started) return;
    }
    const meta = getGiftBoxItemMeta(item);
    const chosenPreset =
      item === 'custom' ? options?.preset ?? meta.soundPreset : meta.soundPreset;
    this.playGiftSoundPreset(chosenPreset, force);
  }

  /**
   * Magical winter snow globe shake SFX:
   * crisp sleigh-bell shimmer + frosty glass wind sparkle.
   */
  public playSnowGlobeChime(intensity = 1, force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const out = this.getSfxTarget(ctx);
    const now = ctx.currentTime;
    const amp = Math.max(0.4, Math.min(1.3, intensity));

    // 1. Soft frosty glass air swirl
    const len = Math.floor(ctx.sampleRate * 0.42);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(3200, now);
    hp.frequency.exponentialRampToValueAtTime(6200, now + 0.36);
    hp.Q.setValueAtTime(1.8, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.exponentialRampToValueAtTime(0.075 * amp, now + 0.08);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(out);
    noise.start(now);

    // 2. Sparkling winter sleigh-bell / celesta arpeggio
    const bells = [1046.5, 1318.51, 1567.98, 2093.0, 2637.02];
    bells.forEach((freq, idx) => {
      const start = now + idx * 0.045 + Math.random() * 0.02;
      const osc = ctx.createOscillator();
      const over = ctx.createOscillator();
      const g = ctx.createGain();
      const oG = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      over.type = 'triangle';
      over.frequency.setValueAtTime(freq * 1.5, start);
      oG.gain.setValueAtTime(0.18, start);

      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.075 * amp, start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);

      osc.connect(g);
      over.connect(oG);
      oG.connect(g);
      g.connect(out);
      osc.start(start);
      over.start(start);
      osc.stop(start + 1.0);
      over.stop(start + 1.0);
    });
  }

  public playRevealPreview(type: RevealStepType): void {
    switch (type) {
      case 'envelope':
        this.playEnvelopeOpen(true);
        break;
      case 'balloons_lanterns':
        this.playBalloonPop(true);
        break;
      case 'winter_snowglobe':
        this.playSnowGlobeChime(1, true);
        break;
      case 'countdown_fireworks':
        this.playCountdownTick(1, true);
        window.setTimeout(() => this.playFireworkBoom(0.95, true), 220);
        break;
      case 'cut_ribbon':
        this.playRibbonSnip(true);
        break;
    }
  }
}

export const wishoraAudio = new WishoraAudioEngine();
