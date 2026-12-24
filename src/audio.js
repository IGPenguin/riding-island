// Every sound is synthesised, so there is nothing to download.
import { Band } from './music.js';
export class Sound {
  constructor() { this.on = true; this.tunes = true; this.ctx = null; }
  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.ctx = new C();
    this.master = c.createGain(); this.master.gain.value = this.on ? .8 : 0; { const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 4; k.attack.value = .004; k.release.value = .22; this.master.connect(this.master.__out = k); k.connect(c.destination); } // nothing ever clips
    { const n = c.sampleRate * 1.5 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let lp = 0; for (let i = 0; i < n; i++) { const t = i / n; lp += (Math.random() * 2 - 1 - lp) * (.42 - .34 * t); d[i] = lp * (1 - t) ** 2.6 * (i < 900 ? i / 900 * .4 : 1); } } const v = c.createConvolver(), g = c.createGain(); v.buffer = b; g.gain.value = .9; this.room = c.createGain(); this.room.connect(v); v.connect(g); g.connect(this.master); } // open air: far things arrive late and soft
    const mg = c.createGain(); mg.gain.value = .62; mg.connect(c.destination); this.band = new Band(c, mg); this.band.set(this.tunes);
    const n = this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * .97 + w * .03; d[i] = w * .5 + b * 3; }
    const bed = (type, f, q, side) => { const s = c.createBufferSource(); s.buffer = n; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(), p = side && c.createStereoPanner ? c.createStereoPanner() : null; g.gain.value = 0; s.connect(fl).connect(g); p ? g.connect(p).connect(this.master) : g.connect(this.master); s.start(0, Math.random() * 2); return { fl, g, p }; };
    this.sea = bed('lowpass', 500, .3); this.surf = bed('bandpass', 1500, .4, 1); this.wind = bed('bandpass', 420, .8); this.hiss = bed('highpass', 3200, .2, 1); this.rainBed = bed('highpass', 1900, .3); this.lavaBed = bed('lowpass', 95, .6);
  }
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
    s(this.rainBed.g, rain * .11); 
  }
  burst(f, dur, vol, type = 'lowpass', q = .8, f2) {
    if (!this.ctx || !(vol > .0004)) return; const c = this.ctx, t = c.currentTime, s = c.createBufferSource(); s.buffer = this.noise; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl).connect(g).connect(this.master); s.start(t, Math.random() * 2, dur + .05);
  }
  /** a voice's way out: straight on, to one side, and a little of it round the island and back */
  out(g, pan, far) { if (pan && this.ctx.createStereoPanner) { const p = this.ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(this.master); } else g.connect(this.master); if (far) { const r = this.ctx.createGain(); r.gain.value = far; g.connect(r); r.connect(this.room); } }
  where(p) { if (!this.surf?.p || Math.abs(p - (this.sideP ?? 9)) < .03) return; this.sideP = p; for (const b of [this.surf, this.hiss]) b.p.pan.setTargetAtTime(p, this.ctx.currentTime, .2); }
  cicada(k) {
    if (Math.abs(k - (this.cik || 0)) < .02) return; this.cik = k; const c = this.ctx, t = c.currentTime; if (!this.ci) { this.ci = [[5100, 36, -.6, .13], [6300, 43, .55, .09]].map(([f, r, p, sl]) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(), l = c.createOscillator(), lg = c.createGain(), w = c.createOscillator(), wg = c.createGain(), g = c.createGain(), P = c.createStereoPanner?.(); s.buffer = this.noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 9; a.gain.value = .5; l.frequency.value = r; lg.gain.value = .5; l.connect(lg).connect(a.gain); w.frequency.value = sl; wg.gain.value = .45; const m = c.createGain(); m.gain.value = .55; w.connect(wg).connect(m.gain); g.gain.value = 0; s.connect(b).connect(a).connect(m).connect(g); if (P) { P.pan.value = p; g.connect(P); P.connect(this.master); } else g.connect(this.master); s.start(0, p + 1); l.start(); w.start(); return g; }); } for (const g of this.ci) g.gain.setTargetAtTime(k * .075, t, 1.2);
  }
  croak(f, v, pan, at = 0) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), b = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), d = .22 + f / 900; o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.22, t + d); b.type = 'bandpass'; b.frequency.setValueAtTime(f * 3.2, t); b.frequency.linearRampToValueAtTime(f * 5, t + d); b.Q.value = 3; l.type = 'square'; l.frequency.value = 26 + f * .06; lg.gain.value = v * .5; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * .6, t + .03); g.gain.setValueAtTime(v * .6, t + d * .7); g.gain.linearRampToValueAtTime(.0001, t + d); l.connect(lg).connect(g.gain); o.connect(b).connect(g); this.out(g, pan, .4); o.start(t); l.start(t); o.stop(t + d + .02); l.stop(t + d - .01); }
  dove(d, p) { [[0, 470, 520, .18], [.30, 545, 500, .42], [.86, 480, 455, .30], [1.26, 480, 450, .34]].forEach(([a, f, e, l]) => this.tone(f, e, l, .022 * d, 'sine', a, p, .8)); }
  piper(d, p) { const f = 1900 + Math.random() * 700; [[0, 1, 1.32, .13], [.17, 1.32, 1.12, .10], [.30, 1.5, 1.02, .24]].forEach(([a, x, y, l]) => this.tone(f * x, f * y, l, .015 * d, 'sine', a, p, .7)); }
  trill(d, p) { const f = 2900 + Math.random() * 1100, n = 7 + (Math.random() * 7 | 0); for (let i = 0; i < n; i++) this.tone(f * (1 - i * .008), f * 1.16, .034, .011 * d * (1 - i / n * .5), 'sine', i * .062, p, .5); }
  oriole(d, p) { const f = 1250 + Math.random() * 300; [[0, 1, 1.5, .16], [.20, 1.5, 1.26, .12], [.36, 1.0, 1.02, .10], [.50, 1.68, 1.2, .30]].forEach(([a, x, y, l]) => { this.tone(f * x, f * y, l, .016 * d, 'triangle', a, p, .7); }); }
  owl(p, v) { [[0, .16], [.34, .13], [.50, .55]].forEach(([a, l]) => this.tone(372, 352, l, .032 * v, 'sine', a, p, 1.1)); }
  gullFar(p, v) { const n = 2 + (Math.random() * 4 | 0), f = 1150 + Math.random() * 300; for (let i = 0; i < n; i++) this.tone(f * 1.25, f * (.72 + i * .02), .20, .010 * v, 'sawtooth', i * .27, p, .6); }
  bee(p, m) { if (!this.ctx?.createStereoPanner) return; const c = this.ctx, t = c.currentTime, d = 1.9, o = c.createOscillator(), b = c.createBiquadFilter(), g = c.createGain(), P = c.createStereoPanner(); o.type = 'sawtooth'; o.frequency.setValueAtTime(225, t); o.frequency.linearRampToValueAtTime(196, t + d); b.type = 'lowpass'; b.frequency.value = 900; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.016 * m, t + d * .48); g.gain.exponentialRampToValueAtTime(.0001, t + d); P.pan.setValueAtTime(p, t); P.pan.linearRampToValueAtTime(-p, t + d); o.connect(b).connect(g).connect(P).connect(this.master); o.start(t); o.stop(t + d); }
  gust(k, d, p, f) { if (!this.ctx || k < .05) return; const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; b.type = 'bandpass'; b.Q.value = .5; b.frequency.setValueAtTime(f * .6, t); b.frequency.linearRampToValueAtTime(f * 1.25, t + d * .45); b.frequency.linearRampToValueAtTime(f * .55, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.050 * k, t + d * .42); g.gain.linearRampToValueAtTime(.0001, t + d); s.connect(b).connect(g); this.out(g, p, 0); s.start(t, Math.random() * .3, d + .02); }
  breath(v, d) { this.burst(1150, d, v, 'bandpass', .7, 420); this.burst(330, d * .8, v * .5, 'bandpass', 1.1, 190); }
  leather(k) { const f = 420 + Math.random() * 260; this.burst(f, .07, .035 * k, 'bandpass', 7, f * 1.5); if (Math.random() < .5) this.burst(f * 1.3, .05, .02 * k, 'bandpass', 9, f * .9); }
  bit() { for (const f of [3650, 5210]) this.tone(f * (1 + Math.random() * .02), f, .09, .0035, 'sine', Math.random() * .03); }
  lips() { for (let i = 0; i < 6; i++) this.burst(520, .035, .05, 'bandpass', 1.4, 260); this.burst(620, .42, .07, 'bandpass', 1.2, 230); }
  /** the music leans in: 1 when something big happens, 0 when it is over */
  swell(k) { this.band?.swell(k); }
  tone(f1, f2, dur, vol, type = 'sine', at = 0, pan = 0, far = 0) { if (!this.ctx || !(vol > .0004)) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); this.out(g, pan, far); o.start(t); o.stop(t + dur + .05); }
  hoof(surface, v, vol = 1) { const k = (.16 + Math.min(1, v / 9) * .30) * vol; if (surface === 'water') { this.burst(1400, .22, k * .8, 'bandpass', .6, 500); this.burst(240, .10, k); } else { this.burst(surface === 'sand' ? 190 : 330, .11, k * 1.3); this.tone(surface === 'sand' ? 78 : 105, 46, .09, k * .8); } }
  whistle() { this.tone(1500, 2350, .22, .10, 'sine', 0, 0, .7); this.tone(2350, 1650, .30, .11, 'sine', .24, 0, .9); }
  snort() { this.burst(700, .35, .16, 'bandpass', 1.5, 260); this.burst(480, .28, .12, 'bandpass', 2, 200); }
  /** a whinny: a high shaking call that falls away */
  whinny(v = 1) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime, d = 1.25, o = c.createOscillator(), o2 = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; for (const [q, k] of [[o, 1], [o2, 2]]) { q.frequency.setValueAtTime(620 * k, t); q.frequency.linearRampToValueAtTime(1120 * k, t + .16); q.frequency.linearRampToValueAtTime(900 * k, t + .55); q.frequency.exponentialRampToValueAtTime(330 * k, t + d); lg.connect(q.frequency); q.connect(f); } l.frequency.setValueAtTime(9, t); l.frequency.linearRampToValueAtTime(14, t + d); lg.gain.setValueAtTime(20, t); lg.gain.linearRampToValueAtTime(120, t + .5); l.connect(lg); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .9; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.10 * v, t + .08); g.gain.linearRampToValueAtTime(.075 * v, t + .6); g.gain.exponentialRampToValueAtTime(.0001, t + d); f.connect(g).connect(this.master); for (const q of [o, o2, l]) { q.start(t); q.stop(t + d + .05); } setTimeout(() => this.snort(), 1250); }
  swish() { this.burst(900, .3, .10, 'bandpass', 1.2, 2200); }
  chime(k = 0) { [523, 659, 784, 1047].forEach((f, i) => this.tone(f * (1 + k), f * (1 + k), .6, .06, 'triangle', i * .09)); }
  thud() { this.burst(140, .25, .5); }
  bleat(kid, v) { if (!this.ctx || v < .05) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(), d = .45 + Math.random() * .35, p = (kid ? 520 : 310) * (.9 + Math.random() * .2); o.type = 'sawtooth'; o.frequency.setValueAtTime(p * .9, t); o.frequency.linearRampToValueAtTime(p * 1.08, t + d * .3); o.frequency.linearRampToValueAtTime(p * .85, t + d); l.frequency.value = 13; lg.gain.value = p * .07; l.connect(lg).connect(o.frequency); f.type = 'bandpass'; f.frequency.value = kid ? 1500 : 1050; f.Q.value = 1.3; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.11 * v, t + .05); g.gain.linearRampToValueAtTime(.07 * v, t + d * .8); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(f).connect(g).connect(this.master); o.start(t); l.start(t); o.stop(t + d); l.stop(t + d); }
  /** a snake: just breath */
  hiss_(v = 1) { this.burst(5200, .7, .10 * v, 'highpass', .6); }
  /** the rattle itself: sixty dry clicks a second, for as long as it means it. v is set every frame */
  rattle(v, pan = 0) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime; if (!this.rat) { if (v < .01) return; const n = c.sampleRate, b = c.createBuffer(1, n, n), d = b.getChannelData(0); let q = 0; while (q < n) { const a = .55 + Math.random() * .45, l = 60 + Math.random() * 90 | 0; for (let i = 0; i < l * 5 && q + i < n; i++) d[q + i] += (Math.random() * 2 - 1) * a * Math.exp(-i / l); q += c.sampleRate / (58 + Math.random() * 12) | 0; } const s = c.createBufferSource(), h = c.createBiquadFilter(), p = c.createBiquadFilter(), g = c.createGain(), m = c.createStereoPanner?.(); s.buffer = b; s.loop = true; h.type = 'highpass'; h.frequency.value = 2600; p.type = 'peaking'; p.frequency.value = 6400; p.Q.value = .8; p.gain.value = 9; g.gain.value = 0; s.connect(h).connect(p).connect(g); if (m) { g.connect(m); m.connect(this.master); } else g.connect(this.master); s.start(); this.rat = { s, g, m }; }
    this.rat.g.gain.setTargetAtTime(v * .34, t, v > .02 ? .05 : .16); this.rat.s.playbackRate.setTargetAtTime(.86 + v * .30, t, .1); this.rat.m?.pan.setTargetAtTime(pan, t, .1);
  }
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
