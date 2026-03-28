/* ═══════════════════════════════════════════════════════
   FORTRESS FABLES — Procedural Audio Engine
   Uses Web Audio API to generate all sounds procedurally
   ═══════════════════════════════════════════════════════ */

export class SoundManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.enabled = true;
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.3;
      this.masterGain.connect(this.ctx.destination);
      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio not supported', e);
      this.enabled = false;
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.masterGain) {
      this.masterGain.gain.value = this.enabled ? 0.3 : 0;
    }
    return this.enabled;
  }

  // ── Utility ──
  _osc(type, freq, duration, gainVal = 0.2, detune = 0) {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + duration);
  }

  _noise(duration, gainVal = 0.1) {
    if (!this.enabled || !this.ctx) return;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2000;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start();
  }

  // ── Game Sounds ──

  playClick() {
    this._osc('sine', 800, 0.08, 0.15);
    this._osc('sine', 1200, 0.05, 0.1);
  }

  playHover() {
    this._osc('sine', 600, 0.05, 0.05);
  }

  playSelect() {
    this._osc('sine', 440, 0.1, 0.15);
    setTimeout(() => this._osc('sine', 660, 0.1, 0.15), 80);
    setTimeout(() => this._osc('sine', 880, 0.15, 0.12), 160);
  }

  playLockIn() {
    this._osc('square', 330, 0.1, 0.1);
    setTimeout(() => this._osc('square', 440, 0.1, 0.1), 100);
    setTimeout(() => this._osc('square', 660, 0.15, 0.15), 200);
    setTimeout(() => this._osc('square', 880, 0.2, 0.12), 300);
  }

  playPlace() {
    this._osc('triangle', 200, 0.1, 0.15);
    this._osc('square', 150, 0.08, 0.08);
    this._noise(0.05, 0.08);
  }

  playRemove() {
    this._osc('sawtooth', 300, 0.15, 0.1);
    this._osc('sawtooth', 200, 0.1, 0.08);
  }

  playShoot() {
    this._osc('sawtooth', 800, 0.08, 0.12);
    this._osc('square', 600, 0.06, 0.08);
    this._noise(0.04, 0.06);
  }

  playAbility() {
    this._osc('sine', 440, 0.15, 0.2);
    this._osc('sine', 880, 0.2, 0.15);
    this._osc('square', 220, 0.1, 0.1);
    this._noise(0.08, 0.05);
  }

  playUltimate() {
    this._osc('sine', 220, 0.3, 0.2);
    this._osc('sine', 330, 0.25, 0.15);
    setTimeout(() => {
      this._osc('sine', 440, 0.3, 0.2);
      this._osc('square', 660, 0.35, 0.12);
      this._noise(0.15, 0.08);
    }, 200);
    setTimeout(() => {
      this._osc('sine', 880, 0.4, 0.15);
      this._osc('sawtooth', 440, 0.3, 0.1);
    }, 400);
  }

  playHit() {
    this._noise(0.08, 0.15);
    this._osc('sine', 150, 0.1, 0.12);
  }

  playExplosion() {
    this._noise(0.25, 0.2);
    this._osc('sine', 80, 0.3, 0.15);
    this._osc('sine', 60, 0.35, 0.1);
  }

  playDash() {
    this._osc('sine', 400, 0.08, 0.1);
    this._osc('sine', 800, 0.06, 0.08);
    this._noise(0.06, 0.05);
  }

  playDamage() {
    this._osc('square', 200, 0.12, 0.15);
    this._osc('sawtooth', 100, 0.15, 0.1);
    this._noise(0.06, 0.1);
  }

  playHeal() {
    this._osc('sine', 523, 0.15, 0.12);
    setTimeout(() => this._osc('sine', 659, 0.15, 0.12), 100);
    setTimeout(() => this._osc('sine', 784, 0.2, 0.1), 200);
  }

  playRealityShift() {
    this._osc('sine', 100, 0.5, 0.2);
    this._osc('sawtooth', 50, 0.6, 0.15);
    setTimeout(() => {
      this._osc('sine', 200, 0.4, 0.15);
      this._noise(0.3, 0.1);
    }, 300);
    setTimeout(() => {
      this._osc('sine', 400, 0.3, 0.12);
      this._osc('square', 300, 0.25, 0.08);
    }, 600);
  }

  playVictory() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => {
      setTimeout(() => {
        this._osc('sine', f, 0.3, 0.15);
        this._osc('triangle', f / 2, 0.35, 0.08);
      }, i * 200);
    });
  }

  playDefeat() {
    const notes = [400, 350, 300, 200];
    notes.forEach((f, i) => {
      setTimeout(() => {
        this._osc('sine', f, 0.4, 0.12);
        this._osc('sawtooth', f / 2, 0.3, 0.06);
      }, i * 250);
    });
  }

  playPowerSurge() {
    this._osc('sine', 150, 0.4, 0.15);
    this._osc('square', 100, 0.5, 0.1);
    setTimeout(() => {
      this._noise(0.2, 0.1);
      this._osc('sine', 300, 0.3, 0.12);
    }, 200);
  }

  playCombo() {
    this._osc('sine', 660, 0.08, 0.15);
    this._osc('sine', 880, 0.1, 0.12);
  }

  playTimerTick() {
    this._osc('sine', 1000, 0.03, 0.08);
  }

  playCountdown() {
    this._osc('square', 440, 0.1, 0.12);
  }

  // ── Ambient background hum ──
  startAmbient() {
    if (!this.enabled || !this.ctx || this._ambient) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = 'sine';
    osc.frequency.value = 55;
    filter.type = 'lowpass';
    filter.frequency.value = 100;
    gain.gain.value = 0.04;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    this._ambient = { osc, gain };
  }

  stopAmbient() {
    if (this._ambient) {
      this._ambient.osc.stop();
      this._ambient = null;
    }
  }
}
