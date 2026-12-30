// What one hears when she stands before them. Careful: a few plucked notes over a low fifth, and a lot of nothing. Friendly: a shanty in six-eight, one who calls and the others who answer.
// Both are made up on the spot from the same handful of notes, so that the second sounds like the first with its hat off.
const hz = m => 440 * 2 ** ((m - 69) / 12), { min, max, abs } = Math, ROOT = 50 /* D */, MAJ = [0, 2, 4, 5, 7, 9, 10] /* with the flat seventh that sailors like */;
const at = d => ROOT + 12 + MAJ[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
/** degrees of a chord, its bass, and the four lines of a verse and of its refrain */
const CHORD = { I: [0, 2, 4], IV: [3, 5, 7], V: [4, 6, 8], VII: [6, 8, 10] }, VERSE = [['I', 'I', 'IV', 'I'], ['I', 'VII', 'V', 'I']], REFRAIN = [['IV', 'I', 'VII', 'IV'], ['I', 'IV', 'V', 'I']];
/** how long notes are, in eighths, six to a bar */
const STEPS = [[2, 1, 2, 1], [3, 2, 1], [2, 1, 3], [1, 1, 1, 2, 1], [2, 1, 1, 1, 1], [3, 3]];
export class Shanty {
  constructor(band) { this.b = band; this.k = 0; this.mood = ''; this.full = 0; this.f = 0; this.uneasy = 0; }
  /** a voice of its own for each: the instruments of the band, but through another door that can be closed softly */
  door() { const b = Object.create(this.b), c = this.b.c; b.out = c.createGain(); b.out.gain.value = 0; b.dry = c.createGain(); b.wet = c.createGain(); b.wet.gain.value = .55; b.dry.connect(b.out); b.gain = b.out; b.out.connect(this.b.gain); b.send = c.createGain(); b.send.gain.value = .5; b.out.connect(b.send); b.send.connect(this.b.wet); b.wet.connect(b.out); return b; }
  /** mood: '' nobody, 'wary', 'merry'. k: how near. full: 0..1, how many join in. uneasy: 0..1, how badly it is going */
  set(mood, k = 1, full = 0, uneasy = 0) { this.mood = mood; this.k = mood ? k : 0; this.full = full; this.uneasy = uneasy; }
  get on() { return !!this.mood || !!this.d && this.now() < this.till; }
  now() { return this.b.c.currentTime; }
  // ---- instruments the island has no other use for ----
  /** a small squeezebox: two reeds that do not quite agree, and somebody's elbow */
  reed(b, m, t, len, v) { const c = b.c, g = c.createGain(), f = c.createBiquadFilter(), p = c.createBiquadFilter(), e = t + len; f.type = 'lowpass'; f.frequency.value = 2300; p.type = 'peaking'; p.frequency.value = 1150; p.gain.value = 6; p.Q.value = .8; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .035); g.gain.linearRampToValueAtTime(v * .72, t + min(len * .6, .22)); g.gain.setValueAtTime(v * .72, max(t + .05, e - .05)); g.gain.linearRampToValueAtTime(.0001, e + .03); f.connect(p).connect(g).connect(b.dry); b.osc('sawtooth', hz(m), t, e + .05, f, -7); b.osc('square', hz(m), t, e + .05, f, 6); }
  /** the crew: a chest, a throat and an open mouth. a: the vowel */
  voice(b, m, t, len, v, a = 0) { const c = b.c, g = c.createGain(), src = c.createGain(), e = t + len; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .07); g.gain.setValueAtTime(v, max(t + .08, e - .10)); g.gain.linearRampToValueAtTime(.0001, e + .06); for (const [f, q, k] of a ? [[430, 5, 1], [780, 7, .55], [2500, 9, .10]] : [[660, 5, 1], [1080, 7, .6], [2600, 9, .12]]) { const o = c.createBiquadFilter(), w = c.createGain(); o.type = 'bandpass'; o.frequency.value = f; o.Q.value = q; w.gain.value = k * 2.2; src.connect(o).connect(w).connect(g); } g.connect(b.dry); for (const d of [-11, 3, 12]) { const o = b.osc('sawtooth', hz(m) * .97, t, e + .1, src, d); o.frequency.linearRampToValueAtTime(hz(m), t + .08); } }
  clap(b, t, v) { for (const d of [0, .011, .019]) b.hit(t + d, 1250 + d * 9e3, 1.1, .07, v * (d ? .6 : 1)); }
  stomp(b, t, v) { b.drum(t, 62, v); b.hit(t, 240, .8, .09, v * .55); }
  // ---- the tune ----
  /** a line of four bars: goes by steps, lands on what the hand is holding, and comes to rest at the end */
  line(chords, from, home, r) { const N = []; let d = from; chords.forEach((c, i) => { const last = i === 3, R = last ? (home === null ? [3, 2, 1] : [2, 1, 3]) : STEPS[(r() * STEPS.length) | 0]; let p = 0; R.forEach((l, n) => { const strong = p === 0 || p === 3, C = CHORD[c]; if (last && n === R.length - 1 && home !== null) d = home; else if (strong) { let best = 99, to = d; for (const q of C) for (const o of [-7, 0, 7]) { const x = q + o, w = abs(x - d - (r() - .5) * 3) + (x < -1 || x > 9 ? 9 : 0) + (x === d ? 1.2 : 0); if (w < best) { best = w; to = x; } } d = to; } else d += r() < .72 ? (r() < .5 ? 1 : -1) : (r() < .5 ? 2 : -2); d = max(-2, min(9, d)); N.push([i * 6 + p, l, d]); p += l; }); }); return N; }
  write() { const r = this.b.r, a = this.line(VERSE[0], 0, null, r), z = this.line(VERSE[1], 4, 0, r), c = this.line(REFRAIN[0], 7, null, r); this.song = [[a, VERSE[0], 0], [z, VERSE[1], 0], [c, REFRAIN[0], 1], [z, REFRAIN[1], 1]]; this.motif = a.slice(0, 4).map(q => q[2]); }
  /** one bar of the shanty. n: which since it began */
  merry(b, n, t, E) {
    const L = this.song[(n >> 2) % 4], i = n % 4, C = CHORD[L[1][i]], f = this.f, all = L[2], pass = (n >> 4) & 1, hum = b.r, on = (p, x = .010) => t + p * E + (hum() - .5) * x;
    const tune = L[0].filter(q => q[0] >= i * 6 && q[0] < i * 6 + 6); for (const [p, l, d] of tune) { this.reed(b, at(d), on(p - i * 6), l * E * .90, .070 + .018 * all); if (f > .55 && !(pass && !all)) this.reed(b, at(d + 2), on(p - i * 6), l * E * .86, .026); if (f > .72 && all) for (const o of [-12, 0]) this.voice(b, at(d) + o, on(p - i * 6, .03), l * E * .92, o ? .060 : .030, i & 1); }
    const root = ROOT + MAJ[C[0] % 7] - (C[0] > 3 ? 12 : 0); b.pluck('harp', root, on(0), .20 + .10 * f); b.pluck('harp', root + 7, on(3), .13 + .08 * f); if (f > .18) for (const p of [2, 5]) for (const [k, q] of C.entries()) b.pluck('uke', at(q % 7), on(p) + k * .009, .085 + .05 * f);
    if (f > .10) this.stomp(b, on(0), .10 + .12 * f); if (f > .40) { this.clap(b, on(3), .035 + .035 * f); if (all && i === 3) this.clap(b, on(5), .03 + .03 * f); } if (f > .60 && i % 2) this.stomp(b, on(3), .07 + .06 * f); if (f > .85) for (const p of [1, 2, 4, 5]) b.hit(on(p), 5200, .9, .04, .012);
  }
  /** one bar of standing opposite each other */
  careful(b, n, t, E) {
    const r = b.r, u = this.u, i = n % 4, on = p => t + p * E + (r() - .5) * .02; if (n % 2 === 0) { b.pad([ROOT - 12, ROOT - 5], t, E * 16, .62 + .25 * u); if (u > .45) b.pad([ROOT + 1], t + E * 4, E * 8, .30 * u); /* a note that should not be there */ }
    if (i === 0) this.motif.slice(0, r() < .5 ? 2 : 3).forEach((d, k) => b.pluck('harp', at(d) - (u > .5 ? 12 : 0), on(k * 2), .19 - .03 * k)); else if (i === 2) { const d = this.motif[(r() * 4) | 0]; b.pluck('harp', at(d) - 12, on(1), .16); if (r() < .6) b.pluck('harp', at(d + (u > .5 ? 1 : 2)) - 12, on(4), .12); }
    if (r() < .7) b.hit(on([2, 5, 6][(r() * 3) | 0]), 1500, 4, .035, .030); if (u > .30) { b.drum(on(0), 66, .20 * u); b.drum(on(1), 60, .13 * u); }
  }
  /** call every frame. Everything changes with the next bar, and the doors close slowly */
  update(dt) {
    const c = this.b.c, now = c.currentTime; if (!this.mood && !this.d) return false; const D = this.d ??= { wary: this.door(), merry: this.door() }; this.f += (this.full - this.f) * min(1, dt * .8); this.u = (this.u || 0) + (this.uneasy - (this.u || 0)) * min(1, dt * .8);
    if (this.mood && this.was !== this.mood) { if (!this.was) { this.write(); this.t = now + .35; this.n = 0; } else this.next = 1; this.was = this.mood; this.play ??= this.mood; }
    for (const k of ['wary', 'merry']) { const g = this.mood && this.play === k ? this.k * (k === 'wary' ? .68 : .42 + .20 * this.f) : 0; if (abs((D[k].goal ?? 0) - g) > .01) { D[k].goal = g; D[k].out.gain.setTargetAtTime(g, now, g ? .5 : .9); } }
    if (!this.mood) { if (this.was) { this.was = ''; this.play = null; this.till = now + 3.5; } if (now > this.till) { for (const k in D) { D[k].out.disconnect(); D[k].send.disconnect(); } this.d = null; } return now < this.till; }
    if (this.t < now - .5) this.t = now + .1; while (this.t < now + .25) { if (this.next) { this.play = this.was; this.next = 0; this.n = 0; } const merry = this.play === 'merry', E = merry ? .205 - .018 * this.f : .46; merry ? this.merry(D.merry, this.n, max(this.t, now), E) : this.careful(D.wary, this.n, max(this.t, now), E); this.n++; this.t += E * (merry ? 6 : 8); } this.till = now + 3; return true;
  }
}
