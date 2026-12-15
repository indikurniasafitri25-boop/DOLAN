import { RainyAreaId, WorldId } from './types';

/**
 * Engine audio prosedural berbasis Web Audio API (tanpa dependensi file MP3 eksternal).
 * Menyediakan musik tema tiap dunia, efek gerakan, koin, power-up, benar/salah, hujan, petir, angin, & air terjun.
 */
export class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;

  private volume = 0.65;
  private muted = false;
  private musicTimer: number | null = null;
  private ambientNodes: AudioNode[] = [];
  private activeWorld: WorldId = 'ancient-canyon';
  private stepIndex = 0;

  constructor(initialVolume = 0.65, initialMuted = false) {
    this.volume = initialVolume;
    this.muted = initialMuted;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();

      this.sfxGain.gain.value = 0.75;
      this.musicGain.gain.value = 0.28;
      this.ambientGain.gain.value = 0.35;

      this.sfxGain.connect(this.masterGain);
      this.musicGain.connect(this.masterGain);
      this.ambientGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyMasterVolume();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private applyMasterVolume(): void {
    if (!this.masterGain || !this.ctx) return;
    const target = this.muted ? 0 : Math.max(0, Math.min(1, this.volume));
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    this.applyMasterVolume();
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    this.applyMasterVolume();
  }

  public startWorldAudio(worldId: WorldId): void {
    this.activeWorld = worldId;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stopMusicAndAmbient();
    this.startMusicLoop(worldId);

    if (worldId === 'rainy-mountain') {
      this.startRainyAmbience();
    } else if (worldId === 'enchanted-forest') {
      this.startStreamAmbience(0.12);
    } else if (worldId === 'frozen-kingdom') {
      this.startWindAmbience(0.14);
    }
  }

  public updateRainyAreaAudio(areaId: RainyAreaId): void {
    if (!this.ambientGain || !this.ctx || this.activeWorld !== 'rainy-mountain') return;
    const gainLevel =
      areaId === 'waterfall'
        ? 0.52
        : areaId === 'suspension-bridge'
        ? 0.45
        : areaId === 'rainforest'
        ? 0.4
        : 0.32;
    this.ambientGain.gain.setTargetAtTime(gainLevel, this.ctx.currentTime, 0.4);
  }

  public stopMusicAndAmbient(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    for (const node of this.ambientNodes) {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // abaikan
      }
    }
    this.ambientNodes = [];
  }

  private startMusicLoop(worldId: WorldId): void {
    const scales: Record<WorldId, { notes: number[]; tempoMs: number; wave: OscillatorType }> = {
      'ancient-canyon': {
        notes: [293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63],
        tempoMs: 240,
        wave: 'triangle',
      },
      'frozen-kingdom': {
        notes: [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 659.25],
        tempoMs: 260,
        wave: 'sine',
      },
      'enchanted-forest': {
        notes: [329.63, 392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 392.0],
        tempoMs: 250,
        wave: 'triangle',
      },
      'lava-kingdom': {
        notes: [146.83, 174.61, 220.0, 196.0, 146.83, 220.0, 261.63, 196.0],
        tempoMs: 210,
        wave: 'sawtooth',
      },
      'rainy-mountain': {
        notes: [261.63, 311.13, 392.0, 466.16, 392.0, 311.13, 293.66, 349.23],
        tempoMs: 290,
        wave: 'sine',
      },
    };

    const cfg = scales[worldId];
    this.stepIndex = 0;

    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const freq = cfg.notes[this.stepIndex % cfg.notes.length];
      this.stepIndex += 1;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = cfg.wave;
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(worldId === 'lava-kingdom' ? 750 : 1400, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + cfg.tempoMs / 1000);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + cfg.tempoMs / 1000 + 0.02);
    }, cfg.tempoMs);
  }

  private createNoiseBuffer(seconds = 2): AudioBuffer | null {
    if (!this.ctx) return null;
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.8;
    }
    return buffer;
  }

  private startRainyAmbience(): void {
    const ctx = this.ctx;
    const ambientGain = this.ambientGain;
    const buffer = this.createNoiseBuffer(2);
    if (!ctx || !ambientGain || !buffer) return;

    // Lapisan suara hujan
    const rainSource = ctx.createBufferSource();
    rainSource.buffer = buffer;
    rainSource.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1800;
    rainFilter.Q.value = 0.7;
    const rainLevel = ctx.createGain();
    rainLevel.gain.value = 0.45;
    rainSource.connect(rainFilter);
    rainFilter.connect(rainLevel);
    rainLevel.connect(ambientGain);
    rainSource.start();

    // Lapisan suara angin pegunungan & aliran air terjun
    const windSource = ctx.createBufferSource();
    windSource.buffer = buffer;
    windSource.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 340;
    const windLevel = ctx.createGain();
    windLevel.gain.value = 0.55;
    windSource.connect(windFilter);
    windFilter.connect(windLevel);
    windLevel.connect(ambientGain);
    windSource.start();

    this.ambientNodes.push(rainSource, rainFilter, rainLevel, windSource, windFilter, windLevel);
  }

  private startStreamAmbience(level: number): void {
    const ctx = this.ctx;
    const ambientGain = this.ambientGain;
    const buffer = this.createNoiseBuffer(2);
    if (!ctx || !ambientGain || !buffer) return;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.value = level;
    src.connect(filter);
    filter.connect(g);
    g.connect(ambientGain);
    src.start();
    this.ambientNodes.push(src, filter, g);
  }

  private startWindAmbience(level: number): void {
    const ctx = this.ctx;
    const ambientGain = this.ambientGain;
    const buffer = this.createNoiseBuffer(2);
    if (!ctx || !ambientGain || !buffer) return;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 280;
    const g = ctx.createGain();
    g.gain.value = level;
    src.connect(filter);
    filter.connect(g);
    g.connect(ambientGain);
    src.start();
    this.ambientNodes.push(src, filter, g);
  }

  public playFootstep(wet = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    if (wet) {
      this.playSplash();
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.05);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playSplash(): void {
    const ctx = this.ensureContext();
    const buffer = this.createNoiseBuffer(0.18);
    if (!ctx || !this.sfxGain || !buffer || this.muted) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1200, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  public playJump(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.16);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playSlide(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 600;
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public playCoin(doubled = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const notes = doubled ? [987.77, 1318.51, 1567.98] : [880, 1174.66];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.045;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  public playPowerUp(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.06;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  public playHit(shieldAbsorbed = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = shieldAbsorbed ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(shieldAbsorbed ? 480 : 165, now);
    osc.frequency.exponentialRampToValueAtTime(shieldAbsorbed ? 140 : 42, now + 0.26);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playThunder(): void {
    const ctx = this.ensureContext();
    const buffer = this.createNoiseBuffer(1.4);
    if (!ctx || !this.sfxGain || !buffer || this.muted) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.02, now);
    gain.gain.linearRampToValueAtTime(0.42, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  public playMathResult(isCorrect: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const seq = isCorrect ? [523.25, 659.25, 783.99, 1046.5] : [261.63, 196.0, 155.56];
    seq.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isCorrect ? 'triangle' : 'sawtooth';
      const t = now + idx * 0.075;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(isCorrect ? 0.28 : 0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playVictory(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.09;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public playGameOver(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    [392.0, 349.23, 311.13, 261.63].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 650;
      const t = now + idx * 0.15;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public dispose(): void {
    this.stopMusicAndAmbient();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
