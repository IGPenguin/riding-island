// Wild horses have known the warm spring for longer than anybody: for the salt at its edge and for their legs, most of all at dawn.
// Whoever sits still in the water is no danger, and every bath they share makes one of them less shy for good.
import { height, offshore, fresh } from './island.js';
import { WAYS, shore } from './springbed.js';
const { sin, cos, min, max, hypot, atan2, random } = Math, rr = (a, b) => a + random() * (b - a), ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** baths until it minds her no more; how near she may come on dry ground before it goes, by baths shared */
const MOST = 3, NEAR = [7.5, 5.5, 3.5, 0], LICK = 9, SOAK = 70, SHARED = 18;
const SAY = ['It looks at me for a long time. Then it decides that I’m a rock.', 'The same one as last time. It didn’t even stop to look.', 'It breathes on my ear. I don’t move. I hardly breathe myself.', 'We’re old bathing friends now. It wouldn’t run from me any more.'];
export class WildBath {
  constructor(s) { this.s = s; this.K = {}; this.day = -1; this.V = []; this.tk = 0; this.sat = 0; this.dry = 0; /* who is far from home because of a bath, and where that is */ this.far = {}; }
  get c() { return this.s.c; }
  baths(H) { return min(MOST, this.K[H.id] || 0); }
  /** how much of a stranger she still is to this one: 1, and less with every bath (main.js) */
  shy(H) { return 1 - .23 * this.baths(H); }
  get dawn() { const t = this.c.weather.tod; return t > .20 && t < .36; }
  // ---- who comes ----
  guests(n) {
    const P = this.s.spring.at, me = this.c.me(), d = H => hypot(H.pos.x - P.x, H.pos.z - P.z), A = this.c.herd(), L = A.filter(H => H.wild && (H.age ?? 3) >= 2 && !A.some(f => f.dam === H.id && (f.age ?? 3) < 2) && !H.first && !H.greet && !H.lead && !H.ward && !(H.calmed > 0) && !(H.bolt > 0) && !(H.scare > 0) && H.task?.k !== 'own' && (d(H) < 75 || H.pos.distanceTo(me) > 60));
    return L.sort((a, b) => d(a) - 90 * this.baths(a) - d(b) + 90 * this.baths(b)).slice(0, n);
  }
  /** one that lives far away has been on its way for a while already; its home stays where it was */
  bring(H) {
    const P = this.s.spring.at, me = this.c.me(), cam = this.c.camYaw(), x0 = H.pos.x - P.x, z0 = H.pos.z - P.z; if (hypot(x0, z0) < 75) return true; H.home ??= H.pos.clone(); const a0 = atan2(x0, z0);
    for (let i = 0; i < 40; i++) { const a = a0 + (i % 2 ? 1 : -1) * i * .08, r = rr(48, 60), x = P.x + sin(a) * r, z = P.z + cos(a) * r, e = atan2(x - me.x, z - me.z) - cam; if (offshore(x, z) > -8 || fresh(x, z) < 3 || cos(e) > .35 || this.c.solids.some(o => o.r > 0 && hypot(o.x - x, o.z - z) < o.r + 1.5)) continue; H.pos.set(x, height(x, z), z); H.goal = null; H.swim = H.depth = 0; this.far[H.id] = [+H.home.x.toFixed(1), +H.home.z.toFixed(1)]; return true; } return false;
  }
  /** places in the water nobody has or is on the way to */
  ways() { const L = this.c.herd(); return WAYS.filter(a => !L.some(H => H.act?.spring === a || H.task?.spa === a)); }
  visit() {
    const S = this.s.spring, W = this.ways(); let n = 0; for (const H of this.guests(this.dawn ? W.length : min(1, W.length))) { if (!this.bring(H)) continue; const a = W[n], A = { k: 'own', spa: a, p: 0, T: 400, i: n, wait: n * 5, f: (h, q, dt) => this.bathe(h, q, dt) }; A.in = S.spot(a, 1.15); A.by = S.spot(a, shore(a) + 1.9); if (H.task) this.c.life.end(H); H.nosy = H.nerve = H.arrived = 0; this.c.life.give(H, A); this.V.push(H); n++; } if (n) this.day = this.s.diary.page.n; return n;
  }
  leave(H, v = 1.5) { const A = H.task; if (A?.spa && A.p < 5) { A.p = 5; A.v = v; A.u = 0; } }
  // ---- what it does there ----
  bathe(H, A, dt) {
    const s = this.s, c = this.c, N = s.nature, L = H.motion.life, o = s.spring.on, go = (p, stop, v) => N.go(H, p.x, p.z, stop, v), d = hypot(H.pos.x - A.by.x, H.pos.z - A.by.z); A.u = (A.u || 0) + dt; L.at = null; L.alertW = 0; L.lickW = 0;
    if (A.p === 0) { if (A.t < A.wait) return [0, null]; const q = go(A.by, .8, 1.5); if (q && A.t < 90) return [min(q[0], d > 26 ? 3.2 : 1.5), q[1]]; if (q) { A.T = 0; return [0, null]; } A.p = 1; A.u = 0; c.sound.snort(); }
    if (A.p === 1) { if (A.u < 3.5) { L.alertW = 1; L.at = this.eye(); return o ? N.face(H, o.x, o.z) : [0, null]; } A.gz = 1; L.lickW = 1; if (!A.said && o) { A.said = 1; this.once('spa1', 'Somebody is coming down for the salt. Somebody with four legs.', H); } if (A.u < 3.5 + LICK) return [0, null]; A.p = 2; A.u = 0; }
    if (A.p === 2) { const q = go(A.in, .35, .9); if (q && A.u < 14) return q; if (q && s.spring.pool(H.pos.x, H.pos.z) === null) { this.leave(H); return [0, null]; } A.p = 3; A.u = 0; H.motion.do('nod'); c.sound.burst(700, .5, .10, 'bandpass', 1, 300); }
    if (A.p === 3 || A.p === 4) {
      L.soft = max(L.soft || 0, .7); L.nap = A.p === 3 && A.u > 25 ? .5 : 0; if (o && (A.sh = (A.sh || 0) + dt) > SHARED && !A.done) this.shared(H, A); if (A.u > SOAK) { this.leave(H); return [0, null]; }
      /* the first one comes across to see who that is: half way at first, and when it knows her right up to her face */
      if (A.i || !o || A.u < 14 || !this.baths(H)) return [0, null]; A.p = 4; const r = this.baths(H) > 1 ? 2.22 * (H.size || 1) : 2.9, f = [sin(o.yaw), cos(o.yaw)], x = o.x + f[0] * r, z = o.z + f[1] * r, q = hypot(x - H.pos.x, z - H.pos.z) > .25 && A.u < 30 ? [.45, atan2(x - H.pos.x, z - H.pos.z)] : N.face(H, o.x, o.z); L.at = this.eye(); if (A.u > 20 && r < 2.6) { L.lowW = .55; L.sniff = 1; if (!A.nose) { A.nose = 1; c.sound.breath?.(.14, .6); N.show(H, 'heart'); } } return q;
    }
    L.lowW = 0; L.sniff = 0; L.nap = 0; const q = go(A.by, .7, A.v || 1.5); if (q && A.u < 20) return q; A.T = 0; L.at = null; return [0, null];
  }
  eye() { const m = this.c.me(); return { x: m.x, y: m.y + (this.s.spring.on ? .75 : 1.5), z: m.z }; }
  once(k, t, H) { const s = this.s; if (s.flags[k] || H.pos.distanceTo(this.c.me()) > 30) return; s.flag(k); this.c.toast(t, 4200); }
  shared(H, A) { const s = this.s, n = this.baths(H); A.done = 1; if (n < MOST) { this.K[H.id] = n + 1; s.dirty = true; } s.nature.show(H, 'heart'); s.log('spa'); this.c.toast(SAY[n], 4400); s.save(); }
  // ---- every frame ----
  update(dt) {
    const s = this.s, c = this.c, S = s.spring; if (!S.B) return; const P = S.at, me = c.me(), on = !!S.on; if (this.V.length) this.watch(me, on);
    this.sat = on ? this.sat + dt : 0; if (!on) this.roll = undefined; if ((this.tk -= dt) > 0) return; const e = 1 - this.tk; this.tk = 1; for (const k in this.K) { const H = c.herd().find(h => h.id === +k); if (H?.tame && !H.wild) { s.bond.add(H, 5 * this.K[k], 'spring', 0); delete this.K[k]; s.dirty = true; } } /* friends before the rope: that counts */ for (const k in this.far) { const H = c.herd().find(h => h.id === +k), q = this.far[k]; if (!H?.wild) { delete this.far[k]; continue; } if (!this.here?.[k]) { (this.here ??= {})[k] = 1; if (!H.home || hypot(H.home.x - q[0], H.home.z - q[1]) > 1) H.home = H.pos.clone().set(q[0], 0, q[1]); } if (hypot(H.pos.x - q[0], H.pos.z - q[1]) < 45) { delete this.far[k]; delete this.here[k]; } }
    if (this.V.length || !c.playing() || c.mode() !== 'walk' || s.rest || s.dogs.raid || s.pirates?.raid || c.weather.rain > .6 || this.day === s.diary.page.n) return; const d = hypot(me.x - P.x, me.z - P.z);
    if (on) { this.roll ??= random(); if (this.sat > (this.dawn ? 5 : 22) && this.roll < (this.dawn ? 1 : .6)) this.visit(); } else { this.dry = this.dawn && d > 11 && d < 80 ? this.dry + e : 0; if (this.dry > 8) { this.dry = 0; this.visit(); } }
  }
  /** anybody who runs at them, or stands too near, is a reason to go */
  watch(me, on) {
    const s = this.s, c = this.c, v = c.rider.speed, low = s.agility?.stance === 'crouch' ? .55 : 1; this.V = this.V.filter(H => H.wild && H.task?.spa); for (const H of this.V) { const d = H.pos.distanceTo(me), n = NEAR[this.baths(H)] * low; if (on && !(v > 1)) continue; if (c.mode() !== 'walk' && d < 14 || v > 3.1 && d < 15 - 3 * this.baths(H)) { c.life.end(H); H.scare = 2.5; c.sound.snort(); } else if (d < n) this.leave(H, 2.4); }
    if (s.dogs.raid || s.pirates?.raid) for (const H of this.V) this.leave(H, 3);
  }
  data() { return { k: this.K, d: this.day, h: this.far }; }
  load(d) { if (!d || typeof d !== 'object') return; for (const k in d.k || {}) if (/^\d+$/.test(k) && d.k[k] > 0) this.K[k] = min(MOST, d.k[k] | 0); if (Number.isFinite(d.d)) this.day = d.d; for (const k in d.h || {}) if (/^\d+$/.test(k) && Array.isArray(d.h[k]) && d.h[k].slice(0, 2).every(Number.isFinite) && d.h[k].length > 1) this.far[k] = d.h[k].slice(0, 2); }
}
