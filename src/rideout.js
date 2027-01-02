// Two horses out together: a second one that knows her comes along without a rope, gallops when they gallop, stands when they stand and grazes when she rests.
// How close it stays depends on how well the two know each other, and that grows with every mile.
import { nature } from './nature.js';
import { level } from './bond.js';
import { bodyOf } from './body.js';
const { sin, cos, min, max, hypot, atan2, random } = Math, lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => min(b, max(a, x));
/** seconds side by side until they know each other by heart; metres at which it gives up */
const MILES = 900, LOST = 75;
export class RideOut {
  constructor(s) { this.s = s; this.K = {}; this.rid = null; this.w = 0; this.tk = 0; }
  get c() { return this.s.c; }
  key(a, b) { return a.id < b.id ? a.id + '_' + b.id : b.id + '_' + a.id; }
  /** 0 strangers .. 1 one horse with eight legs */
  know(a, b) { const kin = nature(a).pal === b.id || nature(b).pal === a.id ? .45 : a.dam === b.id || b.dam === a.id ? .5 : .08; return min(1, kin + (this.K[this.key(a, b)] || 0)); }
  fit(P, R) { const s = this.s; return P !== R && (P.age ?? 3) >= 3 && level(P) > 1 && s.nature.free(P) && !P.pen && !P.lame && !bodyOf(P).st && !s.healer.ails.slow(P) && P.pos.distanceTo(R.pos) < 40; }
  pick(R) { return this.c.herd().filter(P => this.fit(P, R)).sort((a, b) => this.know(b, R) - this.know(a, R))[0] || null; }
  get with() { return this.c.herd().find(H => H.act?.k === 'tag') || null; }
  start(P, R) {
    const s = this.s, c = this.c, N = s.nature, pal = N.pal(R) === P; N.give(P, { k: 'tag', T: 1e7, s: (P.pos.x - R.pos.x) * cos(R.yaw) - (P.pos.z - R.pos.z) * sin(R.yaw) > 0 ? 1 : -1, o: R }); c.sound.whinny(.7); setTimeout(() => c.sound.whinny(.45), 900); if (pal) { N.learn(R, 'pal'); N.learn(P, 'pal'); }
    if (this.day !== s.diary.page.n) { this.day = s.diary.page.n; N.say('tag', R, { other: P, ms: 3000 }); } if (!s.flags.rideout) { s.flag('rideout'); setTimeout(() => c.playing() && P.act?.k === 'tag' && c.toast(`If I want ${P.name} to stay at home, I’ll have to say so.`, 3800), 9000); }
  }
  /** speed and direction for the one that comes along; null: it has had enough */
  drive(H, A, dt) {
    const s = this.s, c = this.c, o = c.ridden(); if (o) { A.o = o; A.off = 0; } const O = A.o; if (!O || O === H) return null; const k = this.know(H, O), dx = H.pos.x - O.pos.x, dz = H.pos.z - O.pos.z, dm = hypot(dx, dz), f = [sin(O.yaw), cos(O.yaw)];
    if (!o) { A.off = (A.off || 0) + dt; if (A.was && A.off > 1) { A.k = 'heel'; A.T = A.t + 1200; return [0, null]; } const h = s.feelings?.home(), me = c.me(); if (A.off > 360 || A.off > 6 && h && hypot(h.x - me.x, h.z - me.z) < 42) return null; if (dm > lerp(11, 5, k)) return s.nature.go(H, O.pos.x, O.pos.z, lerp(8, 3.4, k), 2.2) || [0, null]; A.gz = A.off > 2 ? 1 : 0; return [0, null]; }
    if (dm > 30 && !(A.cry > 0)) { A.cry = 14; c.sound.whinny(max(.15, 1 - dm / 80)); } A.cry = max(0, (A.cry || 0) - dt); A.lost = dm > LOST ? (A.lost || 0) + dt : 0; if (A.lost > 7) { s.nature.say('lost', O, { other: H, ms: 3200 }); return null; }
    const still = O.speed < .5; A.idle = still ? (A.idle || 0) + dt : 0; const e = A.s * (still ? lerp(4.2, 2.1, k) : lerp(5.4, 1.9, k) + .35 * sin(A.t * .31)), b = still ? .6 : lerp(7.5, .5, k) + (1.3 - .9 * k) * sin(A.t * .23 + 1), x = O.pos.x + f[1] * e - f[0] * b, z = O.pos.z - f[0] * e - f[1] * b, X = x - H.pos.x, Z = z - H.pos.z, d = hypot(X, Z);
    if (still) { if (A.in ? d < 3 : d < 1) { A.in = 1; A.gz = A.idle > 4 ? 1 : 0; return [0, null]; } A.in = 0; return s.nature.go(H, x, z, .8, 2.2) || [0, null]; } A.in = 0;
    if (d < 2.2) { const on = X * f[0] + Z * f[1], lat = X * f[1] - Z * f[0]; return [clamp(O.speed + on * .8, 0, 12.5), O.yaw + clamp(lat * .22, -.4, .4)]; } return [min(12.5, O.speed + (d - 1.6) * .7 + .4), atan2(X, Z)];
  }
  update(dt) {
    const s = this.s, c = this.c, R = c.ridden(); if (R !== this.rid) { this.rid = R; this.w = R?.tame ? 3 + random() * 3 : 0; } if (!R || !c.playing() || s.rest) return;
    if (this.w > 0 && R.speed > 1.5 && !s.rides.run && (this.w -= dt) <= 0 && !this.with && level(R) > 0) { const P = this.pick(R); P ? this.start(P, R) : this.w = 4; }
    if ((this.tk -= dt) > 0) return; const e = 1 - this.tk; this.tk = 1; const P = this.with; if (!P || P.act.o !== R || R.speed < 1.5 || P.pos.distanceTo(R.pos) > 14) return; const was = this.know(P, R), q = this.key(P, R); if (was >= 1) { R.nerve = max(0, (R.nerve || 0) - .05 * e); return; } this.K[q] = (this.K[q] || 0) + e / MILES; const k = this.know(P, R); s.dirty = true; R.nerve = max(0, (R.nerve || 0) - .05 * e * k); /* company makes brave */
    for (const [m, t] of [[.5, 'ride5'], [.95, 'ride9']]) if (was < m && k >= m) { s.nature.say(t, R, { other: P, ms: 3800 }); s.nature.show(P, 'heart'); s.bond.add(P, 2, 'out', 60); s.bond.add(R, 2, 'out', 60); s.hbook.write(R, m > .9 ? `Out with ${P.name}. They don’t even look at each other any more. They just know.` : `Out with ${P.name}, side by side.`, 1); }
  }
  data() { return Object.fromEntries(Object.entries(this.K).map(([k, v]) => [k, +v.toFixed(3)])); }
  load(d) { if (d && typeof d === 'object') for (const k in d) if (/^\d+_\d+$/.test(k) && d[k] > 0) this.K[k] = min(1, d[k]); }
}
