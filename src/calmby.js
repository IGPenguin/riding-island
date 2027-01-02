// Horses steady each other. A bang, a flash or a raid goes through all of them, but one that stands beside somebody it trusts hardly lifts its head,
// and if it does, that somebody comes over and stays until it is past. How well two know each other is in rideout.js.
import { nature } from './nature.js';
const { sin, cos, min, max, hypot, atan2, random } = Math, clamp = (x, a, b) => min(b, max(a, x)), wrap = a => atan2(sin(a), cos(a));
/** how steady each kind is, and how easily it is frightened */
const STEADY = { dreamy: .22, sweet: .20, proud: .12, cheeky: 0, wild: -.08, shy: -.15 }, NERVES = { shy: 1.35, wild: 1.1, cheeky: 1, sweet: .9, proud: .85, dreamy: .7 };
const SAY = ['OTHER has come over, and stands there until NAME breathes again.', 'NAME shakes. OTHER leans on HIM, and then nobody shakes.', 'OTHER doesn’t move an ear. NAME looks at that, and believes it.'];
export class CalmBy {
  constructor(s) { this.s = s; this.tk = 0; this.cool = 0; this.lit = false; this.raid = false; }
  get c() { return this.s.c; }
  get herd() { return this.c.herd().filter(H => H.tame && !H.wild); }
  upset(H) { return H.nerve > .3 || H.scare > 0 || H.flee > 0 || H.bolt > 0; }
  /** who steadies this one most, and how much: 0..1 */
  by(H, r = 14) {
    let b = null, k = 0; for (const o of this.herd) { if (o === H || (o.age ?? 3) < 3 || this.upset(o)) continue; const d = hypot(o.pos.x - H.pos.x, o.pos.z - H.pos.z); if (d > r) continue; const q = clamp(this.s.rideout.know(H, o) * .8 + (STEADY[nature(o).c] || 0) + (o.tr === 'brave' ? .2 : 0), 0, .95) * (1 - .4 * d / r); if (q > k) { k = q; b = o; } } return { o: b, k };
  }
  /** something under her horse's feet: does it keep its head because of the one beside it? (main.js) */
  holds(H) { const q = this.by(H, 9); if (q.k < .5) return false; this.tell('hold', H, q.o, 'OTHER doesn’t move an ear. NAME decides not to either.'); return true; }
  tell(k, H, o, t) { const s = this.s, n = s.diary.page.n; if ((this.told ??= {})[k] === n || H.pos.distanceTo(this.c.me()) > 28 || !this.c.playing() || s.panel) return; this.told[k] = n; this.c.toast(s.nature.fill(t, H, o), 3800); }
  /** m: how bad, 0..1. Inside a stall it is only noise */
  jolt(m, r = 90) { const me = this.c.me(); for (const H of this.herd) { if (H.ridden || H.lead || H.pos.distanceTo(me) > r) continue; const n = m * (NERVES[nature(H).c] || 1) * (H.tr === 'brave' ? .5 : 1) * (H.act?.k === 'stall' ? .35 : 1) * (1 - .8 * this.by(H).k); if (n > .12) H.nerve = max(H.nerve || 0, min(.95, n)); } }
  able(H) { return !H.ridden && !H.lead && !(H.flee > 0) && !(H.bolt > 0) && !(H.comeT > 0) && !H.air && !(H.depth > .3) && !H.with && !(H.away > 0) && !(H.motion.life.lie > .02) && (!H.act || ['nap', 'camp', 'greet'].includes(H.act.k)); }
  /** the steady one walks over and stands shoulder to shoulder with it */
  start(H, o) {
    const s = this.s, D = s.herdlife, me = this.c.me(), M = { u: 0 }, e = (o.pos.x - H.pos.x) * cos(H.yaw) - (o.pos.z - H.pos.z) * sin(H.yaw) > 0 ? 1 : -1, over = h => D.wanted(h) || h.pos.distanceTo(me) > 110;
    D.set(H, 'calmed', (h, A, dt) => { if (!D.has(o, 'calms') || over(h)) return D.done(h); const L = h.motion.life; L.at = M.u < 4 ? o.pos : null; L.alertW = M.u > 2 ? 0 : 1; if (M.u > 3) L.soft = max(L.soft || 0, .6); return [0, null]; }, 50);
    D.set(o, 'calms', (h, A, dt) => {
      if (!D.has(H, 'calmed') || over(h)) return D.done(h); const x = H.pos.x + cos(H.yaw) * e * 1.0 + sin(H.yaw) * .30, z = H.pos.z - sin(H.yaw) * e * 1.0 + cos(H.yaw) * .30, d = hypot(x - h.pos.x, z - h.pos.z), L = h.motion.life, off = wrap(H.yaw - h.yaw);
      A.side_ = d < 2.5 || M.in ? H : null; if (!M.in) { if (A.t > 24) return D.done(h); if (d > .35) { const q = s.nature.go(h, x, z, .2, 2); return [min(q?.[0] ?? .4, d > 9 ? 4.5 : 2), d < 1.3 && Math.abs(off) < .9 ? H.yaw : atan2(x - h.pos.x, z - h.pos.z)]; } M.in = 1; this.c.sound.nicker?.(.6 * D.v(h, 30)); }
      M.u += dt; L.soft = max(L.soft || 0, .6); L.lowW = .2; H.nerve = max(0, (H.nerve || 0) - dt * .14); if (M.u > 5 && !M.b) { M.b = 1; this.c.sound.breath?.(.12 * D.v(h, 30), .6); } if (M.u > 9 && !(H.nerve > .1)) { this.end(H, h); D.stop(H); return D.done(h); } return Math.abs(off) > .12 ? [0, H.yaw] : [0, null];
    }, 50);
  }
  end(H, o) { const s = this.s, K = s.rideout.K, k = s.rideout.key(H, o), n = s.diary.page.n; K[k] = min(1, (K[k] || 0) + .04); s.dirty = true; if (H.pos.distanceTo(this.c.me()) < 30) { s.nature.show(H, 'heart'); this.tell('calm', H, o, SAY[random() * SAY.length | 0]); } if (H.cb_ !== n) { H.cb_ = n; s.hbook?.write(H, s.nature.fill('Something frightened NAME. OTHER came and stayed until it was over.', H, o), 1); } }
  update(dt) {
    const s = this.s, c = this.c, lit = c.weather.flash > .9; if (lit && !this.lit && c.playing()) this.jolt(.62); this.lit = lit; const raid = !!(s.dogs.raid?.ph === 'rush' || s.pirates?.raid?.crew?.some(q => q.alerted && q.state === 'alive')); if (raid && !this.raid) this.jolt(.6, 60); this.raid = raid; this.cool -= dt;
    if ((this.tk -= dt) > 0) return; const e = .5 - this.tk; this.tk = .5; let w = null; for (const H of this.herd) { if (!(H.nerve > 0)) continue; H.nerve = max(0, H.nerve - e * (.025 + .06 * this.by(H).k)); if (H.nerve > .35 && (!w || H.nerve > w.nerve) && this.able(H)) w = H; }
    if (!w || this.cool > 0 || !c.playing() || s.rest) return; this.cool = 2; const L = this.herd.filter(o => o !== w && (o.age ?? 3) >= 3 && !o.pen === !w.pen && (!o.pen || o.pen === w.pen) && !this.upset(o) && !o.lame && this.able(o) && o.pos.distanceTo(w.pos) < 32).map(o => ({ o, k: s.rideout.know(w, o) + (STEADY[nature(o).c] || 0) - o.pos.distanceTo(w.pos) / 90 })).sort((a, b) => b.k - a.k); if (L[0]?.k > .1) { this.cool = 9; this.start(w, L[0].o); }
  }
}
