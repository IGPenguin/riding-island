// Every sound is synthesised, so there is nothing to download.
import { Band } from './music.js';
export class Sound {
  constructor() { this.on = true; this.tunes = true; this.ctx = null; }
  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.ctx = new C();
    this.master = c.createGain(); this.master.gain.value = this.on ? .8 : 0; this.master.connect(c.destination);
    const mg = c.createGain(); mg.gain.value = .62; mg.connect(c.destination); this.band = new Band(c, mg); this.band.set(this.tunes);
    const n = this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * .97 + w * .03; d[i] = w * .5 + b * 3; }
    const bed = (type, f, q) => { const s = c.createBufferSource(); s.buffer = n; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(this.master); s.start(0, Math.random() * 2); return { fl, g }; };
    this.sea = bed('lowpass', 500, .3); this.surf = bed('bandpass', 1500, .4); this.wind = bed('bandpass', 420, .8); this.hiss = bed('highpass', 3200, .2); this.rainBed = bed('highpass', 1900, .3); this.fallBed = bed('lowpass', 1500, .2); this.lavaBed = bed('lowpass', 95, .6);
  }
  falls_(v) { if (this.ctx && Math.abs(v - (this.fv || 0)) > .01) { this.fv = v; this.fallBed.g.gain.setTargetAtTime(v * v * .30, this.ctx.currentTime, .3); } }
  lava_(v) { if (this.ctx && Math.abs(v - (this.lv || 0)) > .01) { this.lv = v; this.lavaBed.g.gain.setTargetAtTime(v * .55, this.ctx.currentTime, .5); } }
  /** 0..1: how far into the cave we are. The weather goes quiet, everything else comes back off the walls */
  cave_(k) { if (!this.ctx || Math.abs(k - (this.hush || 0)) < .02 && k > .03) return; if (k < .03 && !this.hush) return; this.hush = k < .03 ? 0 : k; const c = this.ctx; if (!this.wet) { const d = c.createDelay(1), e = c.createDelay(1), f = c.createBiquadFilter(), g = this.wet = c.createGain(), b = c.createGain(); d.delayTime.value = .117; e.delayTime.value = .203; f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = .35; b.gain.value = .46; g.gain.value = 0; this.master.connect(g); g.connect(d); g.connect(e); d.connect(f); e.connect(f); f.connect(b); b.connect(d); f.connect(c.destination); } this.wet.gain.setTargetAtTime(this.hush * .34, c.currentTime, .25); }
  /** one drop into a puddle, somewhere at the back */
  drip_(k = 1) { const f = 850 + Math.random() * 500; this.tone(f, f * 2.1, .055, .030 * k); this.tone(f * 1.6, f * 2.7, .035, .012 * k, 'sine', .045); }
  rumble_(dur, v) { this.burst(70, dur, .9 * v, 'lowpass', .7, 38); this.burst(130, dur * .7, .35 * v, 'lowpass', .5, 50); }
  boom_(v) { this.burst(95, 2.6, 1.0 * v, 'lowpass', .5, 32); this.burst(520, .8, .22 * v, 'lowpass', .5, 80); this.tone(58, 26, 1.2, .30 * v); }
  set(music, fx) { this.on = !!fx; this.tunes = !!music; if (!this.ctx) return; const t = this.ctx.currentTime; this.master.gain.setTargetAtTime(this.on ? .8 : 0, t, .05); this.band?.set(this.tunes); }
  ambient(shore, surge, wind, speed, rain = 0, night = 0) { // shore 0..1 closeness, surge 0..1 swash
    if (this.hush) { const k = this.hush; shore *= 1 - .6 * k; wind *= 1 - .65 * k; rain *= 1 - .62 * k; speed *= 1 - .5 * k; }
    if (!this.ctx) return; const t = this.ctx.currentTime, s = (g, v) => g.gain.setTargetAtTime(v, t, .25);
    s(this.sea.g, .05 + shore * .30); s(this.surf.g, shore * (.03 + surge * .16)); s(this.hiss.g, shore * surge * .035); s(this.wind.g, .02 + wind * .05 + speed * .012); this.wind.fl.frequency.setTargetAtTime(300 + wind * 260 + speed * 30, t, .3);
    s(this.rainBed.g, rain * .11); if (rain < .3 && night < .4 && Math.random() < .004 * (1.2 - shore)) this.bird(); if (night > .5 && rain < .4 && Math.random() < .05 * (1.1 - shore)) for (let i = 0; i < 4; i++) this.tone(4300, 4250, .035, .006, 'triangle', i * .055);
  }
  burst(f, dur, vol, type = 'lowpass', q = .8, f2) {
    if (!this.ctx || !(vol > .0004)) return; const c = this.ctx, t = c.currentTime, s = c.createBufferSource(); s.buffer = this.noise; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl).connect(g).connect(this.master); s.start(t, Math.random() * 2, dur + .05);
  }
  tone(f1, f2, dur, vol, type = 'sine', at = 0) { if (!this.ctx || !(vol > .0004)) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + .05); }
  hoof(surface, v, vol = 1) { const k = (.16 + Math.min(1, v / 9) * .30) * vol; if (surface === 'water') { this.burst(1400, .22, k * .8, 'bandpass', .6, 500); this.burst(240, .10, k); } else { this.burst(surface === 'sand' ? 190 : 330, .11, k * 1.3); this.tone(surface === 'sand' ? 78 : 105, 46, .09, k * .8); } }
  whistle() { this.tone(1500, 2350, .22, .10); this.tone(2350, 1650, .30, .11, 'sine', .24); }
  snort() { this.burst(700, .35, .16, 'bandpass', 1.5, 260); this.burst(480, .28, .12, 'bandpass', 2, 200); }
  /** a whinny: a high shaking call that falls away */
  whinny(v = 1) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime, d = 1.25, o = c.createOscillator(), o2 = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; for (const [q, k] of [[o, 1], [o2, 2]]) { q.frequency.setValueAtTime(620 * k, t); q.frequency.linearRampToValueAtTime(1120 * k, t + .16); q.frequency.linearRampToValueAtTime(900 * k, t + .55); q.frequency.exponentialRampToValueAtTime(330 * k, t + d); lg.connect(q.frequency); q.connect(f); } l.frequency.setValueAtTime(9, t); l.frequency.linearRampToValueAtTime(14, t + d); lg.gain.setValueAtTime(20, t); lg.gain.linearRampToValueAtTime(120, t + .5); l.connect(lg); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .9; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.10 * v, t + .08); g.gain.linearRampToValueAtTime(.075 * v, t + .6); g.gain.exponentialRampToValueAtTime(.0001, t + d); f.connect(g).connect(this.master); for (const q of [o, o2, l]) { q.start(t); q.stop(t + d + .05); } setTimeout(() => this.snort(), 1250); }
  swish() { this.burst(900, .3, .10, 'bandpass', 1.2, 2200); }
  chime(k = 0) { [523, 659, 784, 1047].forEach((f, i) => this.tone(f * (1 + k), f * (1 + k), .6, .06, 'triangle', i * .09)); }
  thud() { this.burst(140, .25, .5); }
  bleat(kid, v) { if (!this.ctx || v < .05) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(), d = .45 + Math.random() * .35, p = (kid ? 520 : 310) * (.9 + Math.random() * .2); o.type = 'sawtooth'; o.frequency.setValueAtTime(p * .9, t); o.frequency.linearRampToValueAtTime(p * 1.08, t + d * .3); o.frequency.linearRampToValueAtTime(p * .85, t + d); l.frequency.value = 13; lg.gain.value = p * .07; l.connect(lg).connect(o.frequency); f.type = 'bandpass'; f.frequency.value = kid ? 1500 : 1050; f.Q.value = 1.3; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.11 * v, t + .05); g.gain.linearRampToValueAtTime(.07 * v, t + d * .8); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(f).connect(g).connect(this.master); o.start(t); l.start(t); o.stop(t + d); l.stop(t + d); }
  /** a snake: a dry rattle, or just breath */
  hiss_(rattle, v = 1) { this.burst(5200, .7, .10 * v, 'highpass', .6); if (rattle && this.ctx) for (let i = 0; i < 16; i++) this.tone(2900 + (i % 3) * 260, 2500, .022, .030 * v, 'square', i * .042); }
  honk(v) { for (let i = 0; i < 2; i++) this.tone(420, 330, .16, .05 * v, 'sawtooth', i * .22); }
  gull() { for (let i = 0; i < 3; i++) this.tone(1350 - i * 60, 820 - i * 50, .26, .016, 'triangle', i * .30); }
  parrot(v) { for (let i = 0; i < 2; i++) this.tone(1900, 1150, .13, .022 * v, 'sawtooth', i * .19); }
  scratch(v = 1) { this.burst(4200, .10, .05 * v, 'bandpass', 2, 3000); }
  pot(b) { const m = [392, 494, 587, 494, 659, 587, 494, 440, 494, 587, 659, 784, 880, 988][b % 14]; this.tone(m, m * .995, .20, .055, 'triangle'); this.tone(m * 2.76, m * 2.7, .06, .018); if (b % 2 === 0) this.tone(150, 78, .10, .16); else this.burst(2600, .05, .06, 'bandpass', 3); }
  tada(star) { [[784, 0], [988, .11], [1175, .22], [1568, .36]].forEach(([f, t]) => { this.tone(f, f, .5, .06, 'triangle', t); this.tone(f / 2, f / 2, .5, .03, 'sine', t); }); if (star) [2093, 2637, 3136].forEach((f, i) => this.tone(f, f, .4, .03, 'sine', .55 + i * .08)); }
  chop() { this.burst(900, .09, .5, 'bandpass', 1.2, 380); this.tone(210, 90, .10, .25); }
  creak() { this.tone(130, 70, 1.1, .05, 'sawtooth'); this.burst(700, 1.2, .10, 'bandpass', 3, 300); }
  rustle() { this.burst(3200, .28, .12, 'bandpass', .7, 1800); }
  munch() { for (let i = 0; i < 3; i++) setTimeout(() => this.burst(1300, .08, .14, 'bandpass', 1.4, 700), i * 190); }
  sizzle() { this.burst(5200, 1.6, .07, 'highpass', .4); }
  crackle(v) { this.burst(1600 + Math.random() * 2400, .03, .10 * v, 'bandpass', 2.5); }
  twang() { this.tone(240, 120, .22, .13, 'triangle'); this.burst(2400, .16, .10, 'bandpass', 1.2, 900); }
  tick() { this.burst(1500, .06, .16, 'bandpass', 1.5, 500); }
  thunder(v) { this.burst(150, 3.2, .55 * v, 'lowpass', .5, 45); this.burst(420, .9, .16 * v, 'lowpass', .6, 90); }
  bird() { const f = 2200 + Math.random() * 1500; for (let i = 0; i < 3 + Math.random() * 3; i++) this.tone(f, f * 1.25, .09, .012, 'sine', i * .14); }
}
