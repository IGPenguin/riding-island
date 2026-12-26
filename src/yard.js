// The wood place by the camp, and the horse that brings the wood there by itself. After a few trees together it knows what this is about:
// it walks home with the log, sets it down beside the others, and stands there until somebody undoes the knot.
import { height, offshore, fresh } from './island.js';
import { find, survey } from './way.js';
import { skill } from './school.js';
const { sin, cos, min, max, abs, hypot, atan2 } = Math, wrap = a => atan2(sin(a), cos(a)), $ = id => document.getElementById(id);
/** metres between two trunks, how many there is room for, how much of the strip has to be free on both sides, and how many trees it takes until a horse does it alone */
const GAP = 1.15, ROOM = 4, FREE = 9.5, NEED = 3, SURE = .6;
export class Yard {
  constructor(h) { this.h = h; this.s = h.s; this.c = h.c; this.at = null; }
  /** has it been there and back often enough, and does it mind what follows it no longer */
  knows(H) { return (H.sc?.home | 0) >= NEED && this.h.tow(H) >= SURE; }
  left(H) { return max(0, NEED - (H.sc?.home | 0)); }
  slot(i) { const [x, z, a] = this.at, v = (i - (ROOM - 1) / 2) * GAP; return [x + cos(a) * v, z - sin(a) * v]; }
  /** the free places, counted by what really lies there */
  free() { for (let i = 0; i < ROOM; i++) { const [x, z] = this.slot(i); if (!this.h.list.some(D => D !== this.h.on?.D && D.half && hypot(D.x - x, D.z - z) < D.half + .3 && this.off(D, x, z) < GAP * .62)) return i; } return -1; }
  off(D, x, z) { const dx = x - D.x, dz = z - D.z, u = max(-D.half, min(D.half, dx * cos(D.yaw) - dz * sin(D.yaw))); return hypot(dx - cos(D.yaw) * u, dz + sin(D.yaw) * u); }
  /** nothing that somebody has built or that grows may be in the way */
  clear(x, z, a) {
    const s = this.s, S = this.near_, h0 = height(x, z), fx = sin(a), fz = cos(a); if (!this.h.home(x, z)) return 0; for (let u = -FREE; u <= FREE; u += 1.9) for (let v = -2.4; v <= 2.4; v += 1.6) { const X = x + fx * u + fz * v, Z = z + fz * u - fx * v; if (offshore(X, Z) > -8 || fresh(X, Z) < 3 || abs(height(X, Z) - h0) > .13 * abs(u) + .5) return 0; for (const o of S) if (abs(o.x - X) < 2.4 && abs(o.z - Z) < 2.4 && hypot(o.x - X, o.z - Z) < o.k) return 0; if (s.ring.over(X, Z, .8) || s.stable.over(X, Z, 1)) return 0; } return 1;
  }
  /** a level strip a few steps from the camp. Once found it stays, unless she builds something on it */
  look() {
    const s = this.s, B = s.cats.base(); if (!B) return this.at = null; const near = this.near_ = []; for (const o of this.c.solids) if (o.r > 0 && abs(o.x - B.x) < 42 && abs(o.z - B.z) < 42) near.push({ x: o.x, z: o.z, k: min(o.r, o.tree ? .5 : o.r) + .85 }); for (const b of s.builds) if (b.id !== 'pyre') near.push({ x: b.x, z: b.z, k: 2.6 }); for (const p of s.farm.P) near.push({ x: p.x, z: p.z, k: 1.5 }); for (const p of s.ranch.posts()) near.push({ x: p.x, z: p.z, k: 1.5 });
    if (this.at && hypot(this.at[0] - B.x, this.at[1] - B.z) < 45 && this.clear(...this.at)) return this.at; this.at = null; for (let r = 8; r < 30 && !this.at; r += 2.5) for (let i = 0; i < 16 && !this.at; i++) { const w = i * 2.39996, x = B.x + sin(w) * r, z = B.z + cos(w) * r; for (let k = 0; k < 8; k++) { const a = w + Math.PI / 2 + k * Math.PI / 8; if (this.clear(x, z, a)) { this.at = [+x.toFixed(2), +z.toFixed(2), +wrap(a).toFixed(3)]; s.dirty = true; break; } } } return this.at;
  }
  /** may she send it: it has to know how, and it has to be worth it */
  may(T) { const H = T.H; if (T.job || H.ridden || T.D.kind === 'plough' || T.D.kind === 'old' || !this.knows(H)) return false; const B = this.at || this.s.cats.base(); return !!B && hypot(H.pos.x - (B.x ?? B[0]), H.pos.z - (B.z ?? B[1])) > 24; }
  send(T) {
    const h = this.h, { H, D } = T, s = this.s, A = this.look(); if (!A) return h.say('There is no room for it by the camp. I’d have to clear something away first.', H, 3800); const i = this.free(); if (i < 0) return h.say('Four trunks at home already. First the axe.', H); if (h.tired(H)) return h.say('NAME has done enough for one day. HIS legs say so.', H, 3600);
    const [x, z] = this.slot(i), a0 = atan2(x - H.pos.x, z - H.pos.z), sg = cos(A[2] - a0) > 0 ? 1 : -1, dir = sg > 0 ? A[2] : A[2] + Math.PI, ex = x - sin(dir) * 13, ez = z - cos(dir) * 13, L = find(H.pos.x, H.pos.z, ex, ez); if (!L) return h.say('NAME doesn’t know a way home from here. Neither do I.', H, 3600);
    { let up = 0; for (let k = 0; k < L.length - 1; k++) { const l = hypot(L[k + 1][0] - L[k][0], L[k + 1][1] - L[k][1]); if (l > 2) up = max(up, (height(...L[k + 1]) - height(...L[k])) / l); } if (h.effort(D, up, H) > .98) return h.say(D.n > 1 && D.geo && !D.crown ? 'Over that hill, alone, with this? Half of it, then.' : 'That one is too heavy for NAME alone.', H, 3800); }
    T.job = { L, i: 0, slot: i, x, z, dir, st: 'way', t: 0, still: 0, try: 0, side: 0, sideT: 0, rest: 0 }; T.hold = 0; T.to = 0; T.rest = 0; const S = this.c.sound; S.leather?.(2); S.burst(1500, .10, .12, 'bandpass', 1.4, 700); H.motion.do('nod'); s.log('sent', H.name); if (!s.flags.sent1) { s.flag('sent1'); h.say('Home, NAME. You know the way. I’ll be right behind you. More or less.', H, 3800); } else h.now('sent', 'Home, NAME.', H, 10, 1600); s.busy = max(s.busy, .5);
  }
  /** what the horse does while nobody holds the lines: how fast, and where to */
  drive(T, H, A, dt) {
    const j = T.job, h = this.h, D = T.D, p = H.pos; j.t += dt; if (j.st === 'there') { A.gz = T.rest > 7 && H.turf ? 1 : 0; return [0, null]; } if (T.no > 0) return [0, null]; if (j.t < .7) return [0, null];
    if (T.air < .22) j.rest = 1; if (j.rest) { if (T.air < .88) { A.gz = 0; return [0, null]; } j.rest = 0; } if (D.kind === 'palm') return D.free ? [0, null] : [1.2, T.a];
    let to, sp = 1.55; if (j.st === 'way') { const L = j.L; let m = 1e9; for (let i = j.i; i < min(L.length, j.i + 12); i++) { const d = hypot(L[i][0] - p.x, L[i][1] - p.z); if (d < m) { m = d; j.i = i; } } let k = j.i, l = 0; while (k < L.length - 1 && l < 5) { l += hypot(L[k + 1][0] - L[k][0], L[k + 1][1] - L[k][1]); k++; } to = L[k]; if (hypot(L.at(-1)[0] - p.x, L.at(-1)[1] - p.z) < 2.6) j.st = 'lane'; to = atan2(to[0] - p.x, to[1] - p.z); }
    if (j.st === 'lane') { const fx = sin(j.dir), fz = cos(j.dir), u = (p.x - j.x) * fx + (p.z - j.z) * fz, v = (D.x - j.x) * fx + (D.z - j.z) * fz; if (v > -.05 || u > FREE + D.half) { this.there(T); return [0, null]; } const X = j.x + fx * (u + 3.2), Z = j.z + fz * (u + 3.2); to = atan2(X - p.x, Z - p.z); sp = v > -2 ? 1.0 : 1.4; }
    // caught on something: a bit to the side, then to the other side. In the end it waits for her
    if (T.v < .05) { if ((j.still += dt) > (j.sideT > 0 ? 99 : 6)) { j.still = 0; j.side = (++j.try % 2 ? 1 : -1) * (.7 + .15 * j.try); j.sideT = 2.6 + .7 * j.try; if (j.try > 7) { T.job = null; if (this.close(T) < 60) h.now('lost', 'NAME has stopped, and looks round for me. Something is in the way.', H, 60, 3600); this.c.sound.whinny?.(max(0, 1 - this.close(T) / 120)); return [0, null]; } } } else j.still = max(0, j.still - dt * 2); if (j.sideT > 0) { j.sideT -= dt; to += j.side; } A.thru = 1; return [sp, j.sideT > 0 ? to : this.round(T, to, dt)];
  }
  /** it looks six metres ahead, and once it has decided to pass a tree on one side it stays with that */
  round(T, to, dt) {
    const j = T.job, H = T.H, x = H.pos.x, z = H.pos.z; if ((j.look = (j.look || 0) - dt) > 0) return to + (j.dg || 0); j.look = .22; const N = []; for (const o of this.c.solids) if (o.r > 0 && abs(o.x - x) < 8 && abs(o.z - z) < 8) N.push(o); for (const p of this.s.ranch.posts()) if (abs(p.x - x) < 8 && abs(p.z - z) < 8) N.push({ x: p.x, z: p.z, r: .3 }); for (const o of this.s.leaners) if (!o.tree.cut && abs(o.x - x) < 11 && abs(o.z - z) < 11) for (let i = 0; i < o.over.length; i += 3) N.push(o.over[i]);
    const cost = a => { const s = sin(a), c = cos(a); let k = 0; for (const o of N) { const f = (o.x - x) * s + (o.z - z) * c, l = abs((o.x - x) * c - (o.z - z) * s), w = o.r + .95; if (f > -.3 && f < 6 && l < w) k += (1.6 - f * .2) * (l < o.r + .55 ? 1.6 : .7); } for (const e of [2.5, 5]) { const X = x + s * e, Z = z + c * e; if (offshore(X, Z) > -4 || fresh(X, Z) < 1.2) k += 2; } return k; };
    let b = 0, m = 1e9; for (let i = 0; i < 15; i++) { const a = (i % 2 ? 1 : -1) * ((i + 1) >> 1) * .21, k = cost(to + a) + abs(a) * .55 + ((j.dg || 0) * a < -.01 ? .8 : 0) + max(0, abs(wrap(to + a - T.dir)) - .60) * 2.6; /* with a tree on its tail it cannot turn on the spot */ if (k < m - 1e-6) { m = k; b = a; } } j.dg = b; return to + b;
  }
  close(T) { const R = this.c.me(); return hypot(T.H.pos.x - R.x, T.H.pos.z - R.z); }
  /** set down beside the others */
  there(T) { const { H, D } = T, j = T.job, h = this.h, s = this.s; j.st = 'there'; T.rest = 0; H.motion.do('shake'); if (!D.paid) { D.paid = 1; h.n++; h.deed(); s.log('towed', H.name); s.flag('towed'); } s.bond.add(H, 2, 'schoolpull', 60); s.school.learn(H, 'pull', .02); s.dirty = true; if (this.close(T) < 26) this.seen(T); else this.c.sound.whinny?.(max(0, .8 - this.close(T) / 160)); }
  seen(T) { const j = T.job, H = T.H; if (j.told) return; j.told = 1; const n = this.s.flags.sent2; if (!n) { this.s.flag('sent2'); this.s.hearts(H); this.h.say('There you stand. Beside the others, and straighter than mine.', H, 3800); this.s.hbook.write(H, 'Took a tree home alone, and waited there for me.'); } else this.h.now('there', 'NAME is waiting by the wood.', H, 200); }
  /** nobody saw how: while she slept it got home */
  sleep(T) { const { H, D } = T, j = T.job, h = this.h; if (D.kind === 'palm') return h.off(1); if (j.st !== 'there') { D.x = j.x; D.z = j.z; D.yaw = wrap(j.dir - Math.PI / 2 + (T.e < 0 ? Math.PI : 0)); D.roll = 0; h.fit(D); H.pos.x = j.x + sin(j.dir) * (D.half + 5); H.pos.z = j.z + cos(j.dir) * (D.half + 5); H.pos.y = height(H.pos.x, H.pos.z); H.yaw = j.dir; H.speed = 0; this.there(T); } h.off(1); }
  update(dt, T) {
    const s = this.s; if (T && !this.known) this.known = survey(1); /* the way home, a row of the map per frame */ if (!T?.job) return; const j = T.job; if (s.rest) { j.z = (j.z || 0) + dt; if ($('fade').classList.contains('on') || j.z > 6) this.sleep(T); return; } if (j.st === 'there' && !j.told && this.close(T) < 22 && !s.panel) this.seen(T);
  }
  /** one line for its page: what it is doing, or what is still missing */
  line(H) { const T = this.h.on, n = this.left(H); if (T?.H === H && T.job) return T.job.st === 'there' ? 'Is waiting by the wood at home, tied to a tree.' : 'Is on the way home with a tree. Alone.'; return this.knows(H) ? 'Takes a tree home alone, when I say so.' : (H.sc?.home | 0) > 0 && skill(H, 'pull') > 0 ? n ? `${n > 1 ? 'Two more trees' : 'One more tree'} home together, then HE could do it alone.` : 'Could do it alone, if the tree behind HIM were not so scary.' : ''; }
}
