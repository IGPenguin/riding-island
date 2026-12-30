// What stays when a horse has gone with the sail. She never says what it is; it shows in what she leaves out, and it passes by itself.
// The others notice too: they call after it, look at the water for a few days, and keep a little more distance from her.
import { level } from './bond.js';
import { he, him, his } from './nature.js';
const { min, max, hypot, atan2, sin, cos } = Math, rnd = Math.random, clamp = (x, a, b) => max(a, min(b, x)), KEEP = 12, PAGE = 8;
/** what goes through her head afterwards: from which day, how close they must have been, where, and the words. NAME: who is gone, PAL: who misses it */
const AFTER = [
  ['night', 0, .30, 'evening', 'I counted them twice. It comes out the same.'],
  ['stall', 0, .10, 'stall', 'There’s still hay in here.'],
  ['door', 1, .55, 'stall', 'I don’t need to take the name off the door today.'],
  ['short', 1, .20, 'herd', 'I brought one apple too many.'],
  ['pal', 1, .15, 'pal', 'PAL keeps looking at the water.'],
  ['whistle', 2, .60, 'any', 'I whistled for NAME this morning. Habit.'],
  ['sea', 2, .45, 'shore', 'No sail. I only came for the shells.'],
  ['hair', 3, .75, 'any', 'There’s a long hair on my sleeve. I leave it there.'],
];
export class Grief {
  constructor(s) { this.s = s; this.c = s.c; this.gone = []; this.age = 0; this.d0 = 0; this.tod = null; this.w = 0; this.g1 = null; this.said = new Set(); this.first = ''; this.t = 0; this.wary = new Map(); this.cold = 20; }
  days(w) { return 1 + 5 * w; }
  /** 0 to 1: how much of it is left today */
  get k() { return this.w <= 0 ? 0 : this.w * clamp(1 - this.age / this.days(this.w), 0, 1); }
  /** how close: mostly what grew between them, and more if it took its first steps here */
  weight(H) { return clamp(level(H) / 5 * .85 + (H.dam ? .25 : 0) + (H.age < 3 && H.fo ? .15 * (H.fo.im || 0) : 0), .06, 1); }
  // ---- before ----
  doubt(H, L, c) {
    const n = H.name, l = level(H), T = ['I can still say no. They wouldn’t even mind.', 'They row away, and it’s for good.'], she = he(H) === 'he' ? 'He' : 'She', pal = this.kin(H, L)[0];
    if (l >= 5) T.push(`${n} has put ${his(H)} head on my shoulder. The heavy way, as if it were a shelf.`); else if (l >= 3) T.push(`${n} pricks up both ears. I haven’t said anything yet.`); else if (l >= 1) T.push(`${n} looks at the boat, and then at me.`); else T.push(`${n} and I hardly know each other.`);
    if (H.dam && H.age < 3) T.push(`${she} was born here.`); if (L.length > 1) T.push('The little one goes where the milk goes.'); else if (H.exp) T.push('There are two of them, if one counts properly.');
    if (pal) T.push(`${pal.name} would look for ${him(H)}.`); T.push('There’s nothing in that chest that I couldn’t get some other way.'); if (H.tk && (H.tk.s || H.tk.b)) T.push('The tack stays with me.'); return T;
  }
  /** whoever belongs to it: its mother, its children, its friend, and whose friend it was */
  kin(H, L = [H]) { const N = this.s.nature; return this.c.herd().filter(o => o.tame && !o.wild && !L.includes(o) && (o.id === H.dam || o.dam === H.id || N.pal(H) === o || N.pal(o) === H || o.dam && o.dam === H.dam)); }
  // ---- the day itself ----
  begin(L, r) {
    const s = this.s, d = s.diary?.page?.n || 1, W = L.map(H => this.weight(H)), w = clamp(max(...W) + .3 * (W.reduce((a, b) => a + b, 0) - max(...W)), 0, 1), left = this.k; this.was = { w: this.w, age: this.age, d0: this.d0 }; this.sea = [r.landX, r.landZ]; this.names = L.map(H => H.name); this.fam = new Map(L.map(H => [H, this.kin(H, L)])); this.miss = new Set([...this.fam.values()].flat().map(o => o.id));
    for (const H of L) { const b = s.stable.of(H)?.b; if (H.id === 1) this.g1 = H.g; this.gone.push({ i: H.id, n: H.name, d, w: +this.weight(H).toFixed(2), p: (H.di || []).slice(-PAGE), ...(b ? { s: [+b.x.toFixed(1), +b.z.toFixed(1)] } : {}) }); } if (this.gone.length > KEEP) this.gone.splice(0, this.gone.length - KEEP).forEach(g => { this.top = max(this.top || 0, g.i); });
    this.w = clamp(max(w, left + w * .4), 0, 1); this.age = 0; this.d0 = d; this.tod = this.c.weather.tod; this.said.clear(); this.wary.clear(); s.log('letgo', L[0].name === 'Little one' ? 'the little one' : L[0].name); if (L[1]) s.log('letgo', L[1].name === 'Little one' ? 'the little one' : L[1].name);
    this.first = w < .25 ? 'That was quick. They’re already looking at the teeth.' : w < .6 ? 'The coins are warm. I don’t count them.' : 'I’m still holding out the rope. He takes it.';
  }
  /** it has called. The ones who know it call back */
  answer(H) {
    const c = this.c, me = c.me(), all = c.herd().filter(o => o.tame && !o.wild && hypot(o.pos.x - H.pos.x, o.pos.z - H.pos.z) < 260), K = this.fam?.get(H) || [], L = [...all.filter(o => K.includes(o)), ...all.filter(o => !K.includes(o))].slice(0, max(K.length, 2));
    L.forEach((o, i) => { const d = hypot(o.pos.x - me.x, o.pos.z - me.z); (this.calls ??= []).push([1.3 + i * .9 + d / 200 + rnd() * .4, o, .8 * clamp(1.15 - d / 220, .12, 1), K.includes(o)]); }); if (this.w > .5) this.later = [2.6, 'Don’t look at me. Look where you’re going.'];
  }
  far() { if (this.w > .35 && !this.late2) { this.late2 = 1; this.later = [2.2, 'I can still hear that. Or it’s a gull.']; } }
  /** he let go of the rope, and it came back: as if nothing had been */
  back(L) { this.gone = this.gone.filter(g => !L.some(H => H.id === g.i)); if (L.some(H => H.id === 1)) this.g1 = null; this.w = this.was?.w || 0; this.age = this.was?.age || 0; this.d0 = this.was?.d0 || 0; this.calls = this.later = null; const D = this.s.diary?.log?.letgo; if (D) for (const H of L) { const i = D.lastIndexOf(H.name); if (i >= 0) D.splice(i, 1); } this.c.toast(`${L[0].name} is back. Coins or no coins.`, 3600); }
  // ---- how it shows ----
  /** her breath takes a little longer to come back */
  get breath() { return 1 - .25 * this.k; }
  /** what a kindness counts for with the others: they were there when the rope changed hands */
  trust(H) { const k = this.k; return k > 0 ? 1 - k * (this.miss?.has(H.id) ? .5 : .25) : 1; }
  /** small talk stays in her head */
  get quiet() { return this.k > .10; }
  name(id) { return this.gone.find(g => g.i === id)?.n; }
  // ---- the days after ----
  update(dt, t) {
    const c = this.c, s = this.s; if (this.calls) { for (const q of this.calls) if ((q[0] -= dt) < 0) { c.sound.whinny(q[2]); q[1].motion.life.alertW = 1; if (q[3]) this.seek(q[1]); } this.calls = this.calls.filter(q => q[0] >= 0); if (!this.calls.length) this.calls = null; }
    if (this.later && (this.later[0] -= dt) < 0) { c.toast(this.later[1], 4200); this.later = null; } if (this.w <= 0 || (this.t -= dt) > 0) return; this.t = .5; { const x = c.weather.tod, e = this.tod === null ? 0 : (x - this.tod + 1) % 1; this.tod = x; if (e < .9) this.age += e; } const k = this.k, me = c.me(); if (k <= 0) { this.over(); return; }
    this.others(k, me); if ((this.cold -= .5) > 0 || s.panel || s.open || s.rest || s.busy > 0 || !c.playing() || s.pirates.raid || s.combat?.inCombat?.()) return; const day = this.age, G = this.gone.at(-1), S = this.gone.filter(g => g.s && g.d >= this.d0).map(g => g.s), P = c.herd().find(o => this.miss?.has(o.id) && hypot(o.pos.x - me.x, o.pos.z - me.z) < 14), H = c.herd().some(o => o.tame && hypot(o.pos.x - me.x, o.pos.z - me.z) < 9);
    const where = { any: true, evening: c.weather.night > .5, stall: S.some(p => hypot(p[0] - me.x, p[1] - me.z) < 7), herd: H, pal: !!P, shore: !!this.sea && hypot(this.sea[0] - me.x, this.sea[1] - me.z) < 45 && day > 1.5 };
    for (const [id, from, w, at, m] of AFTER) if (!this.said.has(id) && day >= from * .8 && this.w >= w && where[at]) { this.said.add(id); this.cold = 90; s.dirty = true; c.toast(m.replace('NAME', G?.n || 'nobody').replace('PAL', P?.name || ''), 4400); return; }
  }
  over() { const s = this.s; if (this.w > .3) this.c.toast('I sang this morning. I only noticed at the second verse.', 4400); this.w = 0; this.miss = this.sea = null; this.said.clear(); this.wary.clear(); s.dirty = true; }
  /** the others: now and then one stands and looks out. And whoever lost somebody takes a step away from her first, once a day */
  others(k, me) {
    const c = this.c, N = this.s.nature, d = Math.floor(this.age); for (const o of c.herd()) { if (!o.tame || o.wild || o.age < 1 || !this.miss?.has(o.id) || !N.free(o)) continue; const e = hypot(o.pos.x - me.x, o.pos.z - me.z); if (k > .15 && e < 4.2 && c.mode() === 'walk' && this.wary.get(o.id) !== d) { this.wary.set(o.id, d); this.aside(o, me); } else if (e < 120 && rnd() < .004 * (1 + k) && this.sea) this.gaze(o, e); }
  }
  aside(o, me) { const N = this.s.nature, a = atan2(o.pos.x - me.x, o.pos.z - me.z), x = o.pos.x + sin(a) * 3.2, z = o.pos.z + cos(a) * 3.2; N.give(o, { k: 'own', T: 7, f: H => (H.act.t < 5 && N.go(H, x, z, .5, 1.1)) || (H.act.t < 5 ? [0, null] : (N.end(H), [0, null])) }); }
  gaze(o, e) { const N = this.s.nature, [x, z] = this.sea; N.give(o, { k: 'own', T: 16, f: H => { const A = H.act; H.motion.life.alertW = 1; if (A.t > 5 && !A.said) { A.said = 1; if (rnd() < .5) this.c.sound.whinny(.5 * clamp(1.1 - e / 130, .1, 1)); } if (A.t > 13) N.end(H); return N.face(H, x, z); } }); }
  /** down to where the rope went into the water, and there it calls. After a while it comes away again */
  seek(o) {
    const N = this.s.nature, c = this.c, [x, z] = this.sea || []; if (o.act && !/^(own|stay|stall|heel|trick)$/.test(o.act.k)) N.end(o); if (x === undefined || !N.free(o) || o.pen || hypot(o.pos.x - x, o.pos.z - z) > 170) return; const n = (this.lane = ((this.lane || 0) + 1) % 4) - 1.5, X = x * .985 - z / hypot(x, z) * n * 2.6, Z = z * .985 + x / hypot(x, z) * n * 2.6;
    N.give(o, { k: 'own', T: 110, far: 1, f: (H, A, dt) => { const q = !A.p && A.t < 45 && N.go(H, X, Z, 1.6, 2.6); if (q) return q; if (!A.p) { A.p = 1; A.w = 1.2; A.n = 0; } H.motion.life.alertW = 1; if ((A.w -= dt) < 0) { A.w = 7 + rnd() * 6; const me = c.me(), d = hypot(H.pos.x - me.x, H.pos.z - me.z); if (d < 200) c.sound.whinny(.7 * clamp(1.15 - d / 200, .1, 1)); if (++A.n > 4) { N.end(H); return [0, null]; } } const B = this.s.pirates.raid?.boat?.group.position; return N.face(H, B ? B.x : x * 1.2, B ? B.z : z * 1.2); } });
  }
  // ---- the book ----
  /** at the end of the herd book: who isn't in it any more, and the last things written there */
  pages(open, tap) {
    const E = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
    return [...this.gone].reverse().map(g => { const e = E('li'), i = E('i'), w = E('button'), t = E('span', '', g.n); i.style.background = 'none'; i.style.boxShadow = 'inset 0 0 0 1px var(--line)'; w.append(t, E('small', '', `Until day ${g.d}`)); w.onclick = () => tap(g.i); e.append(i, w); if (open === g.i) { e.className = 'open'; const u = E('ul', 'hrec'); let was = -1; for (const [d, x] of [...g.p, [g.d, 'Went with the black sail.']]) { const q = E('div'); q.append(E('b', '', d === was ? '' : d ? `Day ${d}` : 'Before'), x); was = d; u.append(q); } e.append(u); } return e; });
  }
  /** the highest number that was ever given to a horse that left: nobody is born with it again */
  get last() { return max(this.top || 0, 0, ...this.gone.map(g => g.i)); }
  data() { if (!this.gone.length && !(this.w > 0)) return null; return { g: this.gone, ...(this.top ? { t: this.top } : {}), ...(this.g1 ? { c: this.g1 } : {}), ...(this.w > 0 ? { w: +this.w.toFixed(3), a: +this.age.toFixed(3), d: this.d0, h: this.tod === null ? undefined : +this.tod.toFixed(4), s: this.sea?.map(v => +v.toFixed(1)), m: [...this.miss || []], o: [...this.said] } : {}) }; }
  load(d) {
    if (!d || typeof d !== 'object') return; this.gone = (Array.isArray(d.g) ? d.g : []).filter(g => g && Number.isFinite(g.i) && g.n).map(g => ({ ...g, n: String(g.n), p: Array.isArray(g.p) ? g.p.filter(q => Array.isArray(q) && q[1]) : [], s: Array.isArray(g.s) && g.s.every(Number.isFinite) ? g.s : undefined })); this.top = +d.t || 0; this.g1 = d.c || null; this.w = clamp(+d.w || 0, 0, 1); this.age = max(0, +d.a || 0); this.d0 = +d.d || 0; this.tod = Number.isFinite(d.h) ? d.h : null; this.sea = Array.isArray(d.s) && d.s.every(Number.isFinite) ? d.s : null; this.miss = new Set(Array.isArray(d.m) ? d.m : []); this.said = new Set(Array.isArray(d.o) ? d.o : []); this.c.top?.(this.last);
  }
}
