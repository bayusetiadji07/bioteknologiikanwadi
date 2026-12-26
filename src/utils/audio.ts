/**
 * Procedural Web Audio synthesizer for Rahasia Wadi 3D.
 * Zero external audio files — works offline and saves mobile data quota.
 * Produces scene-aware ambient soundscapes + tactile SFX for every treatment step.
 */

export type SceneAudioMode = 'opening' | 'kitchen' | 'micro' | 'research' | 'quiz';

export interface AudioDebugState {
  contextState: AudioContextState | 'none';
  sfxEnabled: boolean;
  ambientEnabled: boolean;
  ambientActive: boolean;
  ambientMode: SceneAudioMode;
  lastSfx: string | null;
  sfxCount: number;
}

class WadiAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;

  private sfxEnabled = false;
  private ambientEnabled = false;
  private ambientActive = false;
  private ambientMode: SceneAudioMode = 'opening';
  private pageHidden = false;

  // Active ambient nodes so we can cleanly stop/crossfade without stacking
  private ambientNoiseSource: AudioBufferSourceNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientLfo: OscillatorNode | null = null;
  private ambientLfoGain: GainNode | null = null;
  private ambientToneTimer: number | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private lastDayTickAt = 0;
  private lastSfx: string | null = null;
  private sfxCount = 0;

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public isAmbientEnabled(): boolean {
    return this.ambientEnabled;
  }

  public isAnyEnabled(): boolean {
    return this.sfxEnabled || this.ambientEnabled;
  }

  public getDebugState(): AudioDebugState {
    return {
      contextState: this.ctx ? this.ctx.state : 'none',
      sfxEnabled: this.sfxEnabled,
      ambientEnabled: this.ambientEnabled,
      ambientActive: this.ambientActive,
      ambientMode: this.ambientMode,
      lastSfx: this.lastSfx,
      sfxCount: this.sfxCount,
    };
  }

  public setEnabled(next: boolean): void {
    this.sfxEnabled = next;
    this.ambientEnabled = next;
    if (next) {
      this.ensureContext();
      this.startAmbient();
    } else {
      this.stopAmbient();
    }
  }

  public setSfxEnabled(next: boolean): void {
    this.sfxEnabled = next;
    if (next) this.ensureContext();
  }

  public setAmbientEnabled(next: boolean): void {
    this.ambientEnabled = next;
    if (next) {
      this.ensureContext();
      this.startAmbient();
    } else {
      this.stopAmbient();
    }
  }

  public setPageHidden(hidden: boolean): void {
    this.pageHidden = hidden;
    if (hidden) {
      this.stopAmbient();
    } else if (this.ambientEnabled) {
      this.startAmbient();
    }
  }

  public setSceneMode(mode: SceneAudioMode): void {
    this.ambientMode = mode;
    if (!this.ambientActive || !this.ambientFilter || !this.ambientGain || !this.ctx) {
      return;
    }
    const now = this.ctx.currentTime;
    if (mode === 'micro') {
      this.ambientFilter.type = 'lowpass';
      this.ambientFilter.frequency.setTargetAtTime(280, now, 0.45);
      this.ambientFilter.Q.setTargetAtTime(2.4, now, 0.45);
      this.ambientGain.gain.setTargetAtTime(0.11, now, 0.4);
    } else if (mode === 'research') {
      this.ambientFilter.type = 'lowpass';
      this.ambientFilter.frequency.setTargetAtTime(420, now, 0.45);
      this.ambientFilter.Q.setTargetAtTime(0.9, now, 0.45);
      this.ambientGain.gain.setTargetAtTime(0.08, now, 0.4);
    } else if (mode === 'quiz') {
      this.ambientFilter.type = 'lowpass';
      this.ambientFilter.frequency.setTargetAtTime(340, now, 0.45);
      this.ambientFilter.Q.setTargetAtTime(0.8, now, 0.45);
      this.ambientGain.gain.setTargetAtTime(0.06, now, 0.4);
    } else {
      // opening & kitchen: warm flowing river breeze
      this.ambientFilter.type = 'lowpass';
      this.ambientFilter.frequency.setTargetAtTime(520, now, 0.45);
      this.ambientFilter.Q.setTargetAtTime(1.1, now, 0.45);
      this.ambientGain.gain.setTargetAtTime(0.1, now, 0.4);
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.9;
        this.masterGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.95;
        this.sfxGain.connect(this.masterGain);

        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = 0.0001;
        this.ambientGain.connect(this.masterGain);
      } catch {
        return;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    if (!this.sfxEnabled && !this.ambientEnabled) return null;
    this.unlock();
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    // Warm brown/pink-tinted noise (2.5 seconds loop) for organic water & breeze
    const len = Math.floor(ctx.sampleRate * 2.5);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 3.0;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private recordSfx(name: string): void {
    this.lastSfx = name;
    this.sfxCount += 1;
  }

  private startAmbient(): void {
    if (!this.ambientEnabled || this.pageHidden || this.ambientActive) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain) return;

    this.stopAmbient();

    try {
      const source = ctx.createBufferSource();
      source.buffer = this.getNoiseBuffer(ctx);
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = this.ambientMode === 'micro' ? 280 : 520;
      filter.Q.value = this.ambientMode === 'micro' ? 2.4 : 1.1;

      // Gentle slow LFO breathing on the river/breeze filter
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.14;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 95;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      source.connect(filter);
      filter.connect(this.ambientGain);

      const now = ctx.currentTime;
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setValueAtTime(0.0001, now);
      this.ambientGain.gain.exponentialRampToValueAtTime(
        this.ambientMode === 'quiz' ? 0.06 : 0.1,
        now + 0.9,
      );

      source.start(now);
      lfo.start(now);

      this.ambientNoiseSource = source;
      this.ambientFilter = filter;
      this.ambientLfo = lfo;
      this.ambientLfoGain = lfoGain;
      this.ambientActive = true;

      // Occasional soft ambient riverside pentatonic pluck or micro bubble
      this.scheduleAmbientAccent();
      this.setSceneMode(this.ambientMode);
    } catch {
      this.ambientActive = false;
    }
  }

  private scheduleAmbientAccent(): void {
    if (this.ambientToneTimer !== null) {
      window.clearTimeout(this.ambientToneTimer);
      this.ambientToneTimer = null;
    }
    if (!this.ambientActive || !this.ambientEnabled || this.pageHidden) return;

    const delayMs = this.ambientMode === 'micro' ? 1800 + Math.random() * 1400 : 2800 + Math.random() * 2400;
    this.ambientToneTimer = window.setTimeout(() => {
      this.ambientToneTimer = null;
      if (!this.ambientActive || !this.ambientEnabled || this.pageHidden) return;
      this.playAmbientAccent();
      this.scheduleAmbientAccent();
    }, delayMs);
  }

  private playAmbientAccent(): void {
    const ctx = this.ctx;
    if (!ctx || !this.ambientGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    if (this.ambientMode === 'micro') {
      // Soft underwater micro bubble bloop
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const base = 320 + Math.random() * 280;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.9, now + 0.16);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.032, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 0.24);
      return;
    }

    // Calm traditional pentatonic pluck (Pelog/Slendro-like warm D-E-G-A-B-D feel)
    const notes = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overGain = ctx.createGain();
    overGain.gain.value = 0.18;

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(this.ambientMode === 'quiz' ? 0.018 : 0.032, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

    osc.connect(g);
    overtone.connect(overGain);
    overGain.connect(g);
    g.connect(this.masterGain!);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 1.9);
    overtone.stop(now + 1.9);
  }

  private stopAmbient(): void {
    if (this.ambientToneTimer !== null) {
      window.clearTimeout(this.ambientToneTimer);
      this.ambientToneTimer = null;
    }
    if (this.ambientGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setValueAtTime(0.0001, now);
    }
    try {
      this.ambientNoiseSource?.stop();
    } catch {
      // ignore already stopped
    }
    try {
      this.ambientLfo?.stop();
    } catch {
      // ignore already stopped
    }
    this.ambientNoiseSource?.disconnect();
    this.ambientFilter?.disconnect();
    this.ambientLfo?.disconnect();
    this.ambientLfoGain?.disconnect();

    this.ambientNoiseSource = null;
    this.ambientFilter = null;
    this.ambientLfo = null;
    this.ambientLfoGain = null;
    this.ambientActive = false;
  }

  /* ---------------- SFX Helpers ---------------- */

  private getSfxOut(): { ctx: AudioContext; out: AudioNode } | null {
    if (!this.sfxEnabled) return null;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return null;
    return { ctx, out: this.sfxGain };
  }

  private playFilteredNoise(
    duration: number,
    startFreq: number,
    endFreq: number,
    q: number,
    gainPeak: number,
    offset = 0,
    filterType: BiquadFilterType = 'bandpass',
  ): void {
    const s = this.getSfxOut();
    if (!s) return;
    const { ctx, out } = s;

    const bufferSize = Math.max(256, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    const now = ctx.currentTime + offset;
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.035, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    offset = 0,
  ): void {
    const s = this.getSfxOut();
    if (!s) return;
    const { ctx, out } = s;
    const now = ctx.currentTime + offset;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.02, duration * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /* ---------------- Babak 1 Treatment SFX ---------------- */

  /** Langkah 1: Mencuci ikan (air mengalir + cipratan) */
  public playWater(): void {
    this.recordSfx('water');
    this.playFilteredNoise(0.62, 950, 520, 0.85, 0.16);
    this.playFilteredNoise(0.42, 1600, 1050, 1.5, 0.08, 0.08);
    // Subtle splash droplets
    this.playTone(540, 880, 0.09, 'sine', 0.055, 0.14);
    this.playTone(680, 1060, 0.08, 'sine', 0.045, 0.29);
    this.playTone(480, 790, 0.09, 'sine', 0.05, 0.43);
  }

  /** Langkah 2: Menaburkan garam (kepadatan suara sesuai takaran 25/37,5/50 g) */
  public playSalt(density: 1 | 2 | 3 = 2): void {
    this.recordSfx('salt');
    const ticks = density === 1 ? 4 : density === 2 ? 6 : 9;
    this.playFilteredNoise(0.32 + density * 0.06, 3600, 2200, 2.0, 0.08 + density * 0.018);
    for (let i = 0; i < ticks; i++) {
      const f = 2000 + Math.random() * 1400;
      this.playTone(f, f * 0.82, 0.04, 'triangle', 0.028, i * 0.042);
    }
  }

  /** Langkah 3: Diamkan 24 jam (detak jam cepat + tetes air osmosis) */
  public playClockOsmosis(): void {
    this.recordSfx('clock-osmosis');
    // Fast analog clock ticks representing 24 hours passing
    for (let i = 0; i < 6; i++) {
      const isTick = i % 2 === 0;
      this.playTone(isTick ? 920 : 720, isTick ? 620 : 500, 0.04, 'triangle', 0.09, i * 0.09);
    }
    // Gentle water droplets emerging via osmosis
    this.playTone(360, 690, 0.11, 'sine', 0.075, 0.62);
    this.playTone(410, 780, 0.11, 'sine', 0.07, 0.78);
    this.playTone(340, 620, 0.12, 'sine', 0.065, 0.94);
  }

  /** Langkah 4: Bilas dan tiriskan (bilasan air + tetes meniris berirama) */
  public playDrain(): void {
    this.recordSfx('drain');
    this.playFilteredNoise(0.38, 1250, 680, 1.0, 0.13);
    // Rhythmic dripping drops
    this.playTone(620, 1080, 0.08, 'sine', 0.065, 0.38);
    this.playTone(580, 990, 0.08, 'sine', 0.055, 0.56);
    this.playTone(650, 1140, 0.09, 'sine', 0.05, 0.75);
  }

  /** Langkah 5a: Menyangrai beras di wajan (desis sangrai + adukan spatula) */
  public playRoast(): void {
    this.recordSfx('roast');
    this.playFilteredNoise(0.65, 2900, 1900, 1.2, 0.11);
    this.playFilteredNoise(0.28, 1100, 650, 2.2, 0.07, 0.18);
    // Tiny toasted rice pops
    for (let i = 0; i < 6; i++) {
      this.playTone(1450 + Math.random() * 900, 900, 0.032, 'triangle', 0.038, 0.06 + i * 0.09);
    }
  }

  /** Langkah 5b: Menumbuk beras sangrai di lumpang (bunyi tuk kayu berirama + remah) */
  public playGrind(): void {
    this.recordSfx('grind');
    for (let i = 0; i < 3; i++) {
      const off = i * 0.18;
      this.playTone(230 - i * 10, 95, 0.14, 'triangle', 0.2, off);
      this.playFilteredNoise(0.11, 1600, 750, 1.8, 0.07, off + 0.02);
    }
  }

  /** Backwards-compatible alias */
  public playPan(): void {
    this.playRoast();
  }

  /** Langkah 6: Balur samu, masuk ke toples kaca, tutup rapat */
  public playLidClose(): void {
    this.recordSfx('lid-close');
    // Soft powdery brush of samu
    this.playFilteredNoise(0.24, 2400, 1600, 1.4, 0.07, 0);
    // Subtle glass jar clink
    this.playTone(1320, 1280, 0.16, 'sine', 0.06, 0.18);
    // Lid twist & airtight seal thump
    this.playTone(260, 105, 0.16, 'triangle', 0.18, 0.34);
    this.playTone(420, 160, 0.12, 'sine', 0.1, 0.44);
  }

  /* ---------------- Babak 2 Micro World SFX ---------------- */

  /** Transisi menyelam masuk ke kaca toples */
  public playDiveToMicro(): void {
    this.recordSfx('dive-micro');
    this.playFilteredNoise(0.85, 1600, 220, 1.6, 0.14);
    this.playTone(520, 150, 0.65, 'sine', 0.1, 0.05);
  }

  /** Ketuk butir samu: pati pecah menjadi glukosa lalu 2 asam laktat */
  public playSamuBreak(): void {
    this.recordSfx('samu-break');
    this.playTone(440, 660, 0.14, 'triangle', 0.12, 0);
    // Twin lactic acid bubble pops
    this.playTone(587.33, 880, 0.13, 'sine', 0.09, 0.14);
    this.playTone(659.25, 987.77, 0.14, 'sine', 0.09, 0.24);
    this.playTone(783.99, 1174.66, 0.16, 'sine', 0.07, 0.35);
  }

  /** Sakelar Garam, Samu, Tutup rapat */
  public playSwitch(key: 'garam' | 'samu' | 'tutup', turnedOn: boolean): void {
    this.recordSfx(`switch-${key}-${turnedOn ? 'on' : 'off'}`);
    if (!turnedOn) {
      if (key === 'tutup') {
        // Air hissing in
        this.playFilteredNoise(0.45, 2200, 900, 1.4, 0.1);
        this.playTone(300, 520, 0.16, 'sine', 0.06, 0.12);
      } else if (key === 'garam') {
        // Spoilage warning low tone
        this.playTone(210, 130, 0.28, 'sawtooth', 0.065, 0);
      } else {
        // Low carbohydrate drop
        this.playTone(330, 200, 0.22, 'triangle', 0.09, 0);
      }
    } else {
      if (key === 'garam') {
        this.playFilteredNoise(0.38, 3600, 2200, 2.0, 0.11);
        for (let i = 0; i < 6; i++) {
          const f = 2000 + Math.random() * 1400;
          this.playTone(f, f * 0.82, 0.04, 'triangle', 0.028, i * 0.042);
        }
      } else if (key === 'samu') {
        this.playTone(440, 660, 0.16, 'triangle', 0.1, 0);
      } else {
        this.playTone(280, 150, 0.13, 'triangle', 0.14, 0);
      }
    }
  }

  /* ---------------- Babak 3 Research SFX ---------------- */

  /** Ketuk / pilih toples kaca (beda nada tiap kadar garam) */
  public playJarSelect(salt: '5' | '7.5' | '10'): void {
    this.recordSfx(`jar-${salt}`);
    const freq = salt === '5' ? 1180 : salt === '7.5' ? 1360 : 1560;
    this.playTone(freq, freq * 0.96, 0.2, 'sine', 0.085);
    this.playTone(freq * 1.5, freq * 1.48, 0.12, 'sine', 0.03, 0.01);
  }

  /** Geser slider hari (di-throttle agar halus) */
  public playDayTick(day: number): void {
    const now = performance.now();
    if (now - this.lastDayTickAt < 65) return;
    this.lastDayTickAt = now;
    if (day === 7) {
      this.recordSfx('day-7-chime');
      this.playTone(523.25, 523.25, 0.18, 'sine', 0.09, 0);
      this.playTone(659.25, 659.25, 0.24, 'sine', 0.09, 0.08);
    } else {
      this.recordSfx(`day-${day}`);
      this.playTone(360 + day * 28, 300 + day * 20, 0.045, 'sine', 0.05);
    }
  }

  /** Buka/tutup Grafik 3D */
  public playChartToggle(open: boolean): void {
    this.recordSfx(open ? 'chart-open' : 'chart-close');
    if (open) {
      this.playTone(392, 523.25, 0.14, 'sine', 0.08, 0);
      this.playTone(523.25, 659.25, 0.18, 'sine', 0.08, 0.08);
    } else {
      this.playTone(523.25, 392, 0.16, 'sine', 0.075, 0);
    }
  }

  /* ---------------- Feedback & General SFX ---------------- */

  /** Jawaban benar / misi tercapai */
  public playCorrect(): void {
    this.recordSfx('correct');
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      this.playTone(freq, freq, 0.26, 'sine', 0.11, idx * 0.085);
    });
  }

  /** Jawaban kurang tepat (nada lembut, tidak mengagetkan) */
  public playWrong(): void {
    this.recordSfx('wrong');
    this.playTone(290, 250, 0.16, 'triangle', 0.095, 0);
    this.playTone(240, 200, 0.22, 'triangle', 0.095, 0.12);
  }

  /** Mendapat lencana */
  public playBadge(): void {
    this.recordSfx('badge');
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, freq, 0.34, 'triangle', 0.1, idx * 0.09);
    });
  }

  /** Selesai kuis */
  public playFinishQuiz(perfect: boolean): void {
    this.recordSfx(perfect ? 'quiz-perfect' : 'quiz-finish');
    const notes = perfect ? [523.25, 659.25, 783.99, 987.77, 1046.5] : [440, 523.25, 659.25];
    notes.forEach((freq, idx) => {
      this.playTone(freq, freq, 0.36, 'sine', 0.11, idx * 0.1);
    });
  }

  /** Ketukan lembut umum */
  public playTap(): void {
    this.recordSfx('tap');
    this.playTone(420, 280, 0.075, 'sine', 0.065);
  }
}

export const wadiAudio = new WadiAudioEngine();

if (typeof window !== 'undefined') {
  (window as unknown as { __wadiAudioDebug?: () => AudioDebugState }).__wadiAudioDebug = () =>
    wadiAudio.getDebugState();
}
