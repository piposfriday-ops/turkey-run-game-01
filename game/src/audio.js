// Synthesized WebAudio sounds — no audio files, everything is oscillators.
export class AudioSys {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  // Must be called from a user gesture at least once (browsers block
  // AudioContext before interaction). Safe to call repeatedly.
  ensure() {
    try {
      if (!this.ctx) {
        const AC =
          window.AudioContext ||
          window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  // One envelope-shaped tone.
  tone(freq, dur, type = "sine", vol = 0.2, when = 0, slideTo = 0) {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime + when;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(this.master);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    } catch {
      /* audio is best-effort */
    }
  }

  // Gobble-gobble: three quick low blips with a pitch wobble.
  gobble() {
    this.tone(300, 0.09, "square", 0.16, 0, 210);
    this.tone(280, 0.09, "square", 0.16, 0.1, 190);
    this.tone(320, 0.14, "square", 0.18, 0.2, 180);
  }

  // Farmer spotted you: rising two-tone alarm.
  alarm() {
    this.tone(520, 0.16, "sawtooth", 0.14, 0, 780);
    this.tone(780, 0.16, "sawtooth", 0.14, 0.17, 520);
  }

  // Escape fanfare: a bright major arpeggio.
  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => this.tone(f, 0.34, "triangle", 0.2, i * 0.11));
    this.tone(1318.5, 0.5, "triangle", 0.16, 0.48);
  }

  jump() {
    this.tone(280, 0.16, "sine", 0.16, 0, 620);
  }

  pickup() {
    this.tone(880, 0.09, "triangle", 0.18);
    this.tone(1318.5, 0.12, "triangle", 0.16, 0.07);
  }

  hit() {
    this.tone(140, 0.25, "sawtooth", 0.22, 0, 60);
    this.tone(90, 0.3, "square", 0.14, 0.02, 45);
  }

  click() {
    this.tone(700, 0.06, "triangle", 0.14);
  }

  stageSting() {
    this.tone(392, 0.14, "triangle", 0.16);
    this.tone(523.25, 0.2, "triangle", 0.16, 0.12);
  }
}
