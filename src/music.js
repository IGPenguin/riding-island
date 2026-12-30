// Quiet music, made up as it goes: plucked strings over soft chords, one small tune per piece, then a rest.
// The hour picks the key, the pace and the instruments; rain thins it out; a gallop brings the drums.
import { Shanty } from './shanty.js';
const hz = m => 440 * 2 ** ((m - 69) / 12), pick = (r, a) => a[(r() * a.length) | 0];
const MOODS = {
  morning: { bpm: 76, root: 55, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [2, 7, 9, 14]], lead: 'harp', pad: .5, rest: [18, 34], dense: .62, hi: 12 },
  day: { bpm: 88, root: 50, scale: [0, 2, 4, 7, 9], chords: [[0, 7, 12, 16], [5, 9, 12, 17], [-3, 4, 9, 12], [7, 11, 14, 17]], lead: 'uke', pad: .32, rest: [22, 42], dense: .72, hi: 12 },
  sunset: { bpm: 64, root: 53, scale: [0, 2, 4, 7, 9, 11], chords: [[0, 4, 7, 11], [-3, 0, 4, 9], [2, 5, 9, 12], [5, 7, 11, 14]], lead: 'flute', pad: .85, rest: [14, 26], dense: .46, hi: 12 },
  night: { bpm: 54, root: 57, scale: [0, 3, 5, 7, 10], chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [-7, 0, 5, 8], [-2, 2, 5, 10]], lead: 'glass', pad: .72, rest: [20, 38], dense: .36, hi: 12 },
};
export const moodAt = tod => tod < .20 || tod > .80 ? 'night' : tod < .40 ? 'morning' : tod < .65 ? 'day' : 'sunset';
export class Band {
  constructor(c, out = c.destination, rnd = Math.random) {
    this.c = c; this.r = rnd; this.gain = c.createGain(); this.gain.gain.value = 1; const comp = c.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .3; this.gain.connect(comp); comp.connect(out);
    // a small warm room
    const n = c.sampleRate * 2.6 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let lp = 0; for (let i = 0; i < n; i++) { const t = i / n; lp += (Math.random() * 2 - 1 - lp) * (.55 - .42 * t); d[i] = lp * (1 - t) ** 3.2 * Math.min(1, i / 400); } }
    const cv = c.createConvolver(); cv.buffer = b; this.wet = c.createGain(); this.wet.gain.value = .55; this.wet.connect(cv); cv.connect(this.gain); this.dry = c.createGain(); this.dry.connect(this.gain); this.dry.connect(this.wet);
    // one string, plucked: a burst of noise going round a short delay, losing its edge each time
    this.str = {}; for (const [name, f, bright, dec, sec] of [['harp', 196, .46, .9975, 2.6], ['uke', 262, .36, .9915, 1.4]]) { const N = c.sampleRate * sec | 0, B = c.createBuffer(1, N, c.sampleRate), d = B.getChannelData(0), P = Math.round(c.sampleRate / f), q = new Float32Array(P); let lp = 0; for (let i = 0; i < P; i++) { lp += (Math.random() * 2 - 1 - lp) * .5; q[i] = lp; } const m = q.reduce((a, x) => a + x, 0) / P; for (let i = 0; i < P; i++) q[i] -= m; let j = 0, pk = 0; for (let i = 0; i < N; i++) { const k = (j + 1) % P, v = q[j]; d[i] = v; q[j] = (v * (1 - bright) + q[k] * bright) * dec; j = k; pk = Math.max(pk, Math.abs(v)); } for (let i = 0; i < N; i++) d[i] *= Math.min(1, i / 30) * Math.min(1, (N - i) / 4000) / pk; this.str[name] = { B, f: c.sampleRate / (P - bright) }; }
    const K = c.sampleRate * .3 | 0; this.noise = c.createBuffer(1, K, c.sampleRate); { const d = this.noise.getChannelData(0); for (let i = 0; i < K; i++) d[i] = Math.random() * 2 - 1; }
    this.next = null; this.wait = 3; this.gal = 0; this.sw = 0; this.swT = 0;
  }
  set(on) { this.off = !on; this.gain.gain.setTargetAtTime(on ? 1 : 0, this.c.currentTime, .4); if (!on) { this.next = null; this.wait = 4; } }
  env(t, a, peak, d) { const g = this.c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g; }
  osc(type, f, t, end, g, det = 0) { const o = this.c.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(g); o.start(t); o.stop(end); return o; }
  pluck(k, m, t, v) { const s = this.c.createBufferSource(), S = this.str[k], g = this.c.createGain(), f = this.c.createBiquadFilter(); s.buffer = S.B; s.playbackRate.value = hz(m) / S.f; f.type = 'lowpass'; f.frequency.value = 900 + v * 9000; g.gain.value = v; s.connect(f).connect(g).connect(this.dry); s.start(t); }
  lead(k, m, t, len, v) {
    if (k === 'harp' || k === 'uke') return this.pluck(k, m, t, v * 1.15);
    if (k === 'glass') { const g = this.env(t, .006, v * .34, 2.4); g.connect(this.dry); this.osc('sine', hz(m), t, t + 2.6, g); const h = this.env(t, .004, v * .09, .7); h.connect(this.dry); this.osc('sine', hz(m) * 3.01, t, t + .8, h); return; }
    const g = this.c.createGain(), d = Math.max(.35, len * .95); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * .30, t + .09); g.gain.setValueAtTime(v * .30, t + d * .7); g.gain.linearRampToValueAtTime(.0001, t + d + .12); g.connect(this.dry); const o = this.osc('triangle', hz(m), t, t + d + .2, g), l = this.c.createOscillator(), lg = this.c.createGain(); l.frequency.value = 4.8; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(hz(m) * .006, t + Math.min(.5, d)); l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + d + .2); this.osc('sine', hz(m) * 2, t, t + d + .2, (() => { const q = this.c.createGain(); q.gain.value = .14; q.connect(g); return q; })());
  }
  pad(ms, t, len, v) { const f = this.c.createBiquadFilter(), g = this.c.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(820, t + len * .5); f.frequency.linearRampToValueAtTime(420, t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * .052, t + len * .35); g.gain.linearRampToValueAtTime(.0001, t + len + .9); f.connect(g).connect(this.wet); g.connect(this.gain); for (const m of ms) for (const d of [-6, 6]) this.osc('triangle', hz(m), t, t + len + 1, f, d); }
  hit(t, f, q, d, v) { const s = this.c.createBufferSource(), b = this.c.createBiquadFilter(), g = this.env(t, .002, v, d); s.buffer = this.noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(g).connect(this.gain); s.start(t, 0, .28); }
  drum(t, f, v) { const g = this.env(t, .003, v, .22); g.connect(this.dry); const o = this.osc('sine', f, t, t + .3, g); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + .05); }
  /** a piece: four chords, a two-bar tune that comes back, sixteen bars, A A B A */
  compose(mood, thin = 0) {
    const M = MOODS[mood], r = this.r, S = M.scale, at = d => S[((d % S.length) + S.length) % S.length] + 12 * Math.floor(d / S.length), tune = hi => { const o = []; let d = hi ? 4 : 2; for (let k = 0; k < 16; k++) { const strong = k % 4 === 0; if (r() < M.dense * (strong ? 1.25 : k % 2 ? .38 : .8) * (1 - thin * .4)) { d += pick(r, [-2, -1, -1, 0, 1, 1, 2, 3]); d = Math.max(-1, Math.min(S.length + 3, d)); o.push([k, d, strong ? 1 : .75]); } } if (!o.length) o.push([0, 2, 1]); o.at(-1)[1] = pick(r, [0, 2, S.length]); return o; };
    const A = tune(0), B = tune(1), order = r() < .5 ? [0, 1, 2, 3] : [0, 2, 1, 3], bar = 240 / M.bpm, ev = [], up = M.root + M.hi, add = (b, f) => ev.push({ b, f });
    for (let i = 0; i < 16; i++) { const part = (i >> 2) === 2 ? B : A, ch = M.chords[order[i % 4]].map(x => x + M.root), soft = i < 2 ? .6 : i > 13 ? .6 : 1; add(i, t => this.pad(ch, t, bar, M.pad * soft));
      const arp = mood === 'day' ? [0, 1, 2, 3, 2, 1, 2, 3] : mood === 'night' ? [0, null, 2, null, 3, null, 1, null] : [0, null, 1, 2, null, 3, 2, null]; arp.forEach((q, k) => { if (q !== null && r() > .08 + thin * .35) add(i + k / 8, t => this.pluck(mood === 'day' ? 'uke' : 'harp', ch[q % ch.length], t + (r() - .5) * .012, (k ? .15 : .22) * soft)); });
      if (i % 2 === 0 && i > 0 && i < 15) part.forEach(([k, d, v], n) => { const e = part[n + 1]?.[0] ?? 16, var_ = i % 4 === 2 && n > part.length - 3 ? pick(r, [0, 0, 1, -1]) : 0; add(i + k / 8, t => this.lead(M.lead, up + at(d + var_), t + (r() - .5) * .014, (e - k) / 8 * bar, .34 * v * soft)); }); }
    ev.sort((a, b) => a.b - b.b); return { M, mood, bar, ev, i: 0, len: 16, chord: i => M.chords[order[((i % 4) + 4) % 4]].map(x => x + M.root) };
  }
  /** something big is happening: start at once if it was quiet, and bring in low strings and a driving bass */
  swell(k) { this.swT = k; if (k && !this.next) this.wait = .05; }
  /** a black sail: the tune breaks off and somebody drums, far away. 0: nobody any more, and it stays quiet for a while. fast: they have seen her */
  raid(k, fast) { if (k && !this.rdT) { this.next = null; this.rt = this.c.currentTime + 1.2; this.rb = 0; } if (!k && this.rdT) this.wait = 14; this.rdT = k; this.fast = fast; }
  /** face to face with them: '' nobody, 'wary', 'merry' (shanty.js) */
  meet(...a) { if (!this.sh && !a[0]) return; (this.sh ??= new Shanty(this)).set(...a); }
  /** oars: a long stroke, an answer, and now and then a stick on the rim */
  oars(now) {
    if (this.rt < now - 1) this.rt = now + .1; const w = this.rd; while (this.rt < now + .22) { const k = this.rb++ % 16, t = Math.max(now, this.rt + (this.r() - .5) * .016), e = k % 8, v = e === 0 ? 1 : e === 3 ? .42 : e === 4 && this.fast ? .8 : e === 6 && k > 8 ? .55 : 0; this.rt += this.fast ? .27 : .40;
      if (v) { this.drum(t, e === 0 ? 70 : 88, .36 * w * v); this.hit(t, 330, .8, .11, .18 * w * v); /* a phone has no deep notes: the skin is what one hears there */ } if (k === 11 || this.fast && e === 5) this.hit(t, 1500, 3, .035, .035 * w); }
  }
  strings(ms, t, len, v) { const f = this.c.createBiquadFilter(), g = this.c.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1900, t + len * .6); f.frequency.linearRampToValueAtTime(900, t + len); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + len * .3); g.gain.linearRampToValueAtTime(.0001, t + len + .4); f.connect(g).connect(this.wet); g.connect(this.gain); for (const m of ms) for (const d of [-9, 0, 8]) this.osc('sawtooth', hz(m), t, t + len + .5, f, d); }
  /** call every frame; schedules a fifth of a second ahead */
  update({ tod, rain = 0, speed = 0, playing = true }, dt) {
    if (this.off) return; const c = this.c, now = c.currentTime; this.gal += ((speed > 6 ? 1 : 0) - this.gal) * Math.min(1, dt * 1.2); this.sw += (this.swT - this.sw) * Math.min(1, dt * .8);
    this.rd = (this.rd || 0) + ((playing && this.rdT || 0) - (this.rd || 0)) * Math.min(1, dt * .5); if (this.rd > .02) this.oars(now); if (this.sh?.update(dt)) { this.next = null; this.wait = 6; return; } if (this.rdT) { this.wait = 14; return; }
    if (!this.next) { if (!playing) return; this.wait -= dt * (speed > 6 ? 2 : 1); if (this.wait > 0) return; this.next = this.compose(moodAt(tod), rain); this.t0 = now + .15; this.beat = 0; }
    const P = this.next, end = now + .22; while (P.i < P.ev.length && this.t0 + P.ev[P.i].b * P.bar < end) { const e = P.ev[P.i++], t = this.t0 + e.b * P.bar; if (t > now - .05) e.f(Math.max(t, now)); }
    while (this.t0 + this.beat * P.bar / 8 < end && this.beat < P.len * 8) { const k = this.beat++ % 8, t = Math.max(now, this.t0 + (this.beat - 1) * P.bar / 8), g = this.gal; if (g > .15) { this.hit(t, 6200, .8, .05, (k % 2 ? .020 : .034) * g); if (k === 0 || k === 3 || k === 4) this.drum(t, k === 4 ? 98 : 74, .15 * g); if (k === 6) this.drum(t, 130, .08 * g); }
      if (this.sw > .12) { const w = this.sw, ch = P.chord((this.beat - 1) >> 3); if (k % 2 === 0 || k === 3 || k === 7) this.pluck('harp', ch[k === 3 || k === 7 ? 1 : 0] - 12, t, (k === 0 ? .34 : .22) * w); if (k === 0) this.strings([ch[0], ch[1], ch[2] + 12, ch[3]], t, P.bar, .020 * w); if (k === 0 || k === 6) this.drum(t, 58, .20 * w); if (k % 4 === 2) this.hit(t, 1900, 1.2, .09, .05 * w); } }
    if (now > this.t0 + P.len * P.bar + 1.5) { const [a, b] = P.M.rest; this.next = null; this.wait = a + this.r() * (b - a); }
  }
}
