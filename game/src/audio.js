// Procedural WebAudio: engine hum tied to throttle, ring chime, landing thud. No assets.
export class SoundBank {
  constructor() { this.ctx = null; }
  ensure() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.engine = this.ctx.createOscillator(); this.engine.type = "sawtooth";
      this.filter = this.ctx.createBiquadFilter(); this.filter.type = "lowpass"; this.filter.frequency.value = 420;
      this.gain = this.ctx.createGain(); this.gain.gain.value = 0;
      this.engine.connect(this.filter).connect(this.gain).connect(this.ctx.destination); this.engine.start();
    } catch { this.ctx = null; }
  }
  setEngine(throttle, speed) { if (!this.ctx) return;
    this.engine.frequency.value = 52 + throttle * 88 + speed * .25;
    this.filter.frequency.value = 300 + throttle * 700;
    this.gain.gain.value = .015 + throttle * .045; }
  tone(freq, dur = .18, type = "sine", vol = .12, when = 0) { if (!this.ctx) return;
    const t = this.ctx.currentTime + when, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(this.ctx.destination);
    o.start(t); o.stop(t + dur); }
  ring() { this.tone(880, .16); this.tone(1318, .24, "sine", .1, .09); }
  thud(good) { this.tone(good ? 196 : 82, .4, "triangle", .2); if (good) { this.tone(523, .2, "sine", .1, .12); this.tone(784, .3, "sine", .1, .24); } }
  stall() { this.tone(1175, .09, "square", .035); }
}
