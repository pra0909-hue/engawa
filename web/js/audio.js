// ENGAWA v0.1 — Gentle Procedural Web Audio Soundscape (zero external audio files)
// Default muted until user interaction (WCAG 1.4.2 compliant).
// Layers: cove surf, coastal wind/rain, campfire crackle, night crickets, seabird,
// plus interactive offerings: glass wind chime (furin), tea pour, paper memo rustle.

export class EngawaSoundscape {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = true;
    this.unlocked = false;
    this.surfGain = null;
    this.windGain = null;
    this.windFilter = null;
    this.fireGain = null;
    this.cricketGain = null;
    this.lastBirdSec = 0;
  }

  _makeNoiseBuffer(ctx, seconds = 2.5, pink = true) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const out = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (pink) {
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        out[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.14) * 1.4));
      } else {
        out[i] = w;
      }
    }
    return buf;
  }

  _initGraph() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    // Cove surf
    const pink = this._makeNoiseBuffer(ctx, 3.0, true);
    const surfSrc = ctx.createBufferSource();
    surfSrc.buffer = pink;
    surfSrc.loop = true;
    const surfFilter = ctx.createBiquadFilter();
    surfFilter.type = 'lowpass';
    surfFilter.frequency.value = 320;
    const surfGain = ctx.createGain();
    surfGain.gain.value = 0.14;
    const surfLfo = ctx.createOscillator();
    surfLfo.frequency.value = 0.105;
    const surfLfoGain = ctx.createGain();
    surfLfoGain.gain.value = 0.08;
    surfLfo.connect(surfLfoGain).connect(surfGain.gain);
    surfSrc.connect(surfFilter).connect(surfGain).connect(master);
    surfSrc.start();
    surfLfo.start();

    // Breeze / soft passing rain
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = pink;
    windSrc.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 540;
    windFilter.Q.value = 0.72;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.035;
    windSrc.connect(windFilter).connect(windGain).connect(master);
    windSrc.start();

    // Cozy campfire crackle
    const fireSrc = ctx.createBufferSource();
    fireSrc.buffer = this._makeNoiseBuffer(ctx, 2.5, false);
    fireSrc.loop = true;
    const fireFilter = ctx.createBiquadFilter();
    fireFilter.type = 'bandpass';
    fireFilter.frequency.value = 1850;
    fireFilter.Q.value = 1.6;
    const fireLfo = ctx.createOscillator();
    fireLfo.type = 'triangle';
    fireLfo.frequency.value = 5.1;
    const fireMod = ctx.createGain();
    fireMod.gain.value = 0.035;
    const fireGain = ctx.createGain();
    fireGain.gain.value = 0.0;
    fireLfo.connect(fireMod).connect(fireGain.gain);
    fireSrc.connect(fireFilter).connect(fireGain).connect(master);
    fireSrc.start();
    fireLfo.start();

    // Night crickets
    const cOsc = ctx.createOscillator();
    cOsc.type = 'sine';
    cOsc.frequency.value = 4150;
    const cLfo = ctx.createOscillator();
    cLfo.frequency.value = 13.8;
    const cDepth = ctx.createGain();
    cDepth.gain.value = 0.008;
    const cricketGain = ctx.createGain();
    cricketGain.gain.value = 0.0;
    cLfo.connect(cDepth).connect(cricketGain.gain);
    cOsc.connect(cricketGain).connect(master);
    cOsc.start();
    cLfo.start();

    this.ctx = ctx;
    this.master = master;
    this.surfGain = surfGain;
    this.windGain = windGain;
    this.windFilter = windFilter;
    this.fireGain = fireGain;
    this.cricketGain = cricketGain;
  }

  _playSeabird() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1650 + Math.random() * 220, t);
    osc.frequency.exponentialRampToValueAtTime(1120, t + 0.32);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.016, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.46);
  }

  playWindChime() {
    if (!this.unlocked) return;
    this._initGraph();
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const base = this.ctx.currentTime;
    const hits = [0, 0.55, 1.32];
    hits.forEach((off, idx) => {
      const t = base + off;
      const f1 = 2480 + (idx % 2) * 140 + (Math.random() - 0.5) * 40;
      const freqs = [f1, f1 * 1.502, f1 * 2.11];
      freqs.forEach((fq, k) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(fq, t);
        const amp = k === 0 ? 0.065 : k === 1 ? 0.025 : 0.012;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (k === 0 ? 1.85 : 1.05));
        osc.connect(g).connect(this.master);
        osc.start(t);
        osc.stop(t + 2.0);
      });
    });
  }

  playTeaPour() {
    if (!this.unlocked) return;
    this._initGraph();
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    // Soft ceramic clink
    const clink = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    clink.type = 'triangle';
    clink.frequency.setValueAtTime(1480, t);
    clink.frequency.exponentialRampToValueAtTime(1220, t + 0.08);
    cg.gain.setValueAtTime(0.0001, t);
    cg.gain.linearRampToValueAtTime(0.04, t + 0.005);
    cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    clink.connect(cg).connect(this.master);
    clink.start(t);
    clink.stop(t + 0.16);
    // Warm filtered pour whisper
    const pour = this.ctx.createBufferSource();
    pour.buffer = this._makeNoiseBuffer(this.ctx, 0.9, true);
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(900, t + 0.08);
    flt.frequency.exponentialRampToValueAtTime(1650, t + 0.72);
    flt.Q.value = 2.0;
    const pg = this.ctx.createGain();
    pg.gain.setValueAtTime(0.0001, t + 0.08);
    pg.gain.linearRampToValueAtTime(0.055, t + 0.2);
    pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    pour.connect(flt).connect(pg).connect(this.master);
    pour.start(t + 0.08);
  }

  playMemoRustle() {
    if (!this.unlocked) return;
    this._initGraph();
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this._makeNoiseBuffer(this.ctx, 0.35, false);
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.value = 2400;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.032, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    src.connect(flt).connect(g).connect(this.master);
    src.start(t);
  }

  unlock(enable = true) {
    this._initGraph();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    this.muted = !enable;
    this.master.gain.setTargetAtTime(this.muted ? 0.0001 : 0.26, this.ctx.currentTime, 0.45);
    return !this.muted;
  }

  toggleMute() {
    if (!this.unlocked) return this.unlock(true);
    this.muted = !this.muted;
    if (this.ctx && this.master) {
      if (!this.muted && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      this.master.gain.setTargetAtTime(this.muted ? 0.0001 : 0.26, this.ctx.currentTime, 0.28);
    }
    return !this.muted;
  }

  update(snap, timeSec = 0) {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const isRain = snap.weather === 2;
    this.surfGain.gain.setTargetAtTime(isRain ? 0.19 : 0.14, now, 0.8);
    this.windFilter.frequency.setTargetAtTime(isRain ? 1420 : 540, now, 0.8);
    this.windGain.gain.setTargetAtTime(isRain ? 0.13 : snap.weather === 3 ? 0.025 : 0.04, now, 0.8);
    this.fireGain.gain.setTargetAtTime(snap.fireLit ? 0.085 : 0.0, now, 0.5);
    this.cricketGain.gain.setTargetAtTime(snap.night > 0.5 && !isRain ? 0.011 : 0.0, now, 1.0);
    if (snap.night < 0.35 && !isRain && timeSec - this.lastBirdSec > 19 + Math.random() * 14) {
      this.lastBirdSec = timeSec;
      if (Math.random() < 0.55) this._playSeabird();
    }
  }
}
