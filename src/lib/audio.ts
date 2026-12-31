import type { RevealStepType } from '../types/wishora';

/**
 * Zero-dependency Web Audio synthesizer for Wishora festive sound effects
 * and optional pentatonic ambient musical chime loop.
 * Unlocks strictly on explicit user gesture.
 */
class WishoraAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private ambientTimer: number | null = null;
  private ambientStep = 0;
  private lastScratchTs = 0;

  private ensureContext(force = false): AudioContext | null {
    if (!force && !this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext(true);
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  public setEnabled(next: boolean, playConfirm = true): void {
    this.enabled = next;
    if (next) {
      this.ensureContext(true);
      if (playConfirm) this.playSoftChime();
    } else {
      this.stopAmbientLoop();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public startAmbientLoop(): void {
    if (!this.enabled || this.ambientTimer !== null || typeof window === 'undefined') return;
    // Gentle C-major pentatonic dreamy sparkle sequence
    const pattern = [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 440.0];
    const playOneNote = () => {
      if (!this.enabled) {
        this.stopAmbientLoop();
        return;
      }
      const ctx = this.ensureContext();
      if (!ctx) return;

      const freq = pattern[this.ambientStep % pattern.length];
      this.ambientStep += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(freq * 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2100, now);

      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.18, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.022, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

      osc.connect(filter);
      harmonic.connect(hGain);
      hGain.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 1.9);
      harmonic.stop(now + 1.9);
    };

    playOneNote();
    this.ambientTimer = window.setInterval(playOneNote, 1350);
  }

  public stopAmbientLoop(): void {
    if (this.ambientTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  public playSoftChime(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.045, now + idx * 0.08 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.7);
    });
  }

  public playStepComplete(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      const t = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.042, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }

  public playGiftOpenFanfare(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;

    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      const start = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.055, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.4);
    });
  }

  public playEnvelopeOpen(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Wax seal soft pop
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(240, now);
    popOsc.frequency.exponentialRampToValueAtTime(85, now + 0.09);
    popGain.gain.setValueAtTime(0.09, now);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(now);
    popOsc.stop(now + 0.11);

    // 2. Crisp paper slide noise sweep
    const len = Math.floor(ctx.sampleRate * 0.28);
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
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.34);
    filter.Q.setValueAtTime(0.9, now + 0.07);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.045, now + 0.07);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now + 0.07);

    // 3. Gentle sparkle shimmer chord
    [659.25, 987.77].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.22 + i * 0.07);
      gain.gain.setValueAtTime(0.0001, now + 0.22 + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.032, now + 0.26 + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8 + i * 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.22 + i * 0.07);
      osc.stop(now + 0.85 + i * 0.07);
    });
  }

  public playBalloonPop(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520 + Math.random() * 140, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.07);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);

    const len = Math.floor(ctx.sampleRate * 0.06);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.08, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    noise.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }

  public playCountdownTick(stepNumber: number, force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const now = ctx.currentTime;

    const freq = stepNumber === 1 ? 880 : stepNumber === 2 ? 698.46 : 587.33;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.065, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playRocketWhoosh(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const now = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.36);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.34);
    filter.Q.setValueAtTime(2.0, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  public playFireworkPop(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const now = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.2);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.24));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(850 + Math.random() * 900, now);
    filter.Q.setValueAtTime(1.1, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playRibbonSnip(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const now = ctx.currentTime;

    // Metallic crisp scissor click-snip
    const freqs = [2450, 3850];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now + idx * 0.025);
      osc.frequency.exponentialRampToValueAtTime(f * 0.45, now + idx * 0.025 + 0.055);
      gain.gain.setValueAtTime(0.032, now + idx * 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.025 + 0.065);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1800, now);
      osc.connect(hp);
      hp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.025);
      osc.stop(now + idx * 0.025 + 0.075);
    });

    // Silk release shimmer
    const chime = ctx.createOscillator();
    const cGain = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(1046.5, now + 0.08);
    cGain.gain.setValueAtTime(0.0001, now + 0.08);
    cGain.gain.exponentialRampToValueAtTime(0.038, now + 0.11);
    cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
    chime.connect(cGain);
    cGain.connect(ctx.destination);
    chime.start(now + 0.08);
    chime.stop(now + 0.6);
  }

  public playScratchShimmer(force = false): void {
    const nowMs = Date.now();
    if (!force && nowMs - this.lastScratchTs < 75) return;
    this.lastScratchTs = nowMs;

    const ctx = this.ensureContext(force);
    if (!ctx) return;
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
    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playLanternWhoosh(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const now = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.9);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(1150, now + 0.85);
    filter.Q.setValueAtTime(1.6, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playYearMorphSwell(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const now = ctx.currentTime;

    // Warm dreamy harmonic bloom for 2026 -> 2027 morph
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx < 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.985, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.45);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.024, now + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.85);
    });
  }

  public playMidnightChime(force = false): void {
    const ctx = this.ensureContext(force);
    if (!ctx) return;
    const now = ctx.currentTime;

    // Warm tubular-bell New Year midnight chime sequence + sparkling shimmer chord
    const bellNotes = [523.25, 659.25, 783.99, 1046.5];
    bellNotes.forEach((freq, idx) => {
      const start = now + idx * 0.16;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const oGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2.01, start);

      oGain.gain.setValueAtTime(0.2, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.068, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.85);

      osc.connect(gain);
      overtone.connect(oGain);
      oGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + 1.9);
      overtone.stop(start + 1.9);
    });

    // Subtle celebratory burst pops accompanying the confetti cannon
    window.setTimeout(() => this.playFireworkPop(force), 240);
    window.setTimeout(() => this.playFireworkPop(force), 520);
  }

  public playRevealPreview(type: RevealStepType): void {
    // Explicit sender preview click — plays sound even if global toggle was off
    switch (type) {
      case 'envelope':
        this.playEnvelopeOpen(true);
        break;
      case 'balloons_lanterns':
        this.playBalloonPop(true);
        break;
      case 'gift_box':
        this.playGiftOpenFanfare(true);
        break;
      case 'countdown_fireworks':
        this.playCountdownTick(1, true);
        window.setTimeout(() => this.playFireworkPop(true), 220);
        break;
      case 'cut_ribbon':
        this.playRibbonSnip(true);
        break;
      case 'scratch_foil':
        this.playScratchShimmer(true);
        window.setTimeout(() => this.playSoftChime(true), 90);
        break;
    }
  }
}

export const wishoraAudio = new WishoraAudioEngine();
