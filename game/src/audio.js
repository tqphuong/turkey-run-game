// audio.js — a tiny WebAudio synth: every sound is an oscillator blip, so the game needs no audio files.
// The context is created lazily on the first user gesture (browsers refuse sound before one).

export class Sound {
  constructor() {
    this.ctx = null;
    this.musicOn = false;
    this.nextNoteAt = 0;
    this.step = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type = 'square', vol = 0.12, slideTo = null, delay = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  jump() { this.tone(300, 0.16, 'square', 0.08, 640); }
  land() { this.tone(140, 0.07, 'triangle', 0.07); }
  corn() { this.tone(880, 0.09, 'square', 0.09); this.tone(1320, 0.12, 'square', 0.08, null, 0.07); }
  pie() { [660, 880, 990, 1320].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.1, null, i * 0.06)); }
  stumble() { this.tone(220, 0.2, 'sawtooth', 0.12, 90); this.gobble(0.05); }
  gobble(delay = 0) { // the turkey's panic call: a wobbly burst
    for (let i = 0; i < 4; i++) this.tone(500 + (i % 2) * 190, 0.06, 'sawtooth', 0.06, 380, delay + i * 0.07);
  }
  spotted() { this.tone(1175, 0.1, 'square', 0.1); this.tone(1175, 0.16, 'square', 0.1, null, 0.13); }
  caught() { [392, 370, 349, 311].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.12, null, i * 0.2)); }
  escaped() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'square', 0.09, null, i * 0.11)); }

  /** A cheerful two-bar loop while the run plays; call every frame. */
  music(dt, playing) {
    if (!this.ctx) return;
    if (!playing) { this.musicOn = false; return; }
    if (!this.musicOn) { this.musicOn = true; this.nextNoteAt = this.ctx.currentTime + 0.05; this.step = 0; }
    const bass = [196, 0, 147, 0, 165, 0, 147, 0, 196, 0, 147, 0, 220, 0, 165, 0];
    while (this.nextNoteAt < this.ctx.currentTime + 0.12) {
      const f = bass[this.step % bass.length];
      if (f) this.tone(f, 0.16, 'triangle', 0.05, null, Math.max(0, this.nextNoteAt - this.ctx.currentTime));
      if (this.step % 2 === 0) this.tone(5200, 0.03, 'square', 0.012, null, Math.max(0, this.nextNoteAt - this.ctx.currentTime));
      this.nextNoteAt += 0.155;
      this.step++;
    }
  }
}
