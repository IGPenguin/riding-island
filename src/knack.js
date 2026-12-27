// What every kind of dog and cat is good at. A mixed one can do a little of both: its blood (g.f, shares that add up to 1) says how well.
// Dogs do their work by themselves, and when she asks for it. Cats do theirs when nobody asks.
import * as THREE from 'three';
import { height, offshore, fresh } from './island.js';
const V = THREE.Vector3, { sin, cos, min, max, hypot: hyp, atan2, PI } = Math, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), pick = l => l[(rnd() * l.length) | 0], UP = new V(0, 1, 0);
/** how much of a breed it takes */
const SOME = .2;
/** how near a herd of wild goats, of oxen has to be for a shepherd to go and get it; seconds it tries */
const NEAR = [45, 55], HERDING = 200;
/** in the order of BREEDS in dogbody.js */
const DOG = ['finds its own supper', 'brings goats and oxen home', 'brings things back', 'gathers the hens', 'calms the horses', 'follows a scent'];
/** by k in catbody.js: ship's cat, Maine Coon, manul, ragdoll */
const CAT = ['a real hunter', 'comes along on walks', 'keeps watch', 'calms the horses, and me'];
const MEET = {
  d: [n => `${n} has eaten already. I don’t know what, and I won’t ask.`, n => `${n} keeps looking at the goats. Counting, I think.`, n => `Whatever I lose, ${n} brings back. Wet, usually.`, n => `${n} walks round the hens in a circle. The circle gets smaller.`, n => `The horses breathe slower when ${n} is about. So do I.`, n => `${n} has a nose like a map. I only have to ask.`],
  c: [n => `${n} looks at lizards the way I look at supper.`, n => `${n} goes for walks. Like a dog, but it was ${n}’s idea.`, n => `${n} sits there and watches the hills. Somebody should, I suppose.`, n => `Wherever I sit down, ${n} is already lying there.`],
};
const WASHED = [['wood', 'driftwood'], ['wood', 'driftwood'], ['coconut', 'a coconut'], ['fish', 'a fish']];
export class Knacks {
  constructor(s) { this.s = s; this.t = 1; this.quiet = 0; this.calm = 0; this.seekT = rr(90, 180); this.seaT = rr(60, 160); this.warned = 0; this.doll = false; this.v = new V(); this.meetT = 20; }
  get c() { return this.s.c; }
  /** how much of breed i is in this dog, or this cat. The very young have everything still to learn */
  dog(D, i) { return D.age < 2 ? 0 : D.g.f ? D.g.f[i] || 0 : i ? 0 : 1; }
  cat(D, i) { return D.age < 2 ? 0 : D.g.f ? D.g.f[i] || 0 : (D.g.k | 0) === i ? 1 : 0; }
  /** what it is good at, for the naming card and the book */
  of(D, cat) { const f = D.g.f || (cat ? CAT.map((_, i) => (D.g.k | 0) === i ? 1 : 0) : [1]), l = f.map((v, i) => [v || 0, (cat ? CAT : DOG)[i]]).filter(q => q[0] >= SOME && q[1]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(q => q[1]).join(', and '); return l ? l[0].toUpperCase() + l.slice(1) : 'A bit of everything'; }
  once(k, text, t = 3800, wait = 0) { const s = this.s; if (s.flags[k]) return false; s.flag(k); setTimeout(() => this.c.playing() && this.c.toast(text, t), wait); return true; }
  // ---- asked for ----
  /** what this dog can be asked for */
  calls(D) { const o = []; if (this.dog(D, 1) >= SOME || this.dog(D, 3) >= SOME) o.push('gather'); o.push('fetch'); if (this.dog(D, 5) >= SOME) o.push('seek'); return o; }
  order(D, k) {
    const c = this.c, n = D.name; D.sulk = 0; this.end(D); this.s.dogs.woof(D, 1); if (k === 'gather') { if (this.gather(D)) return c.toast(`Bring them in, ${n}.`, 2000); const h = this.wild(D), F = h && this.fold(h.p); if (F?.id) { this.begin(D, { k: 'flock', h, F, T: HERDING, p: new V(), to: new V(), n0: 0 }); return c.toast(h.own ? `The big ones, ${n}. Bring them in.` : h.ox ? `All of them, ${n}. Slowly.` : `Those goats, ${n}. Bring them in.`, 2200); } return c.toast(this.stray(D).length || h ? 'Bring them where? An open gate would help.' : `${n} looked round. Everybody is where they should be.`, 3000); }
    if (k === 'fetch') { const lab = this.dog(D, 2) >= SOME, w = !(lab && this.arrow(D)) && this.s.sticks.again(D); if (w === 2) return c.toast(D.mode === 'follow' ? 'One stick, one dog. Ready.' : `${n} is on guard. That comes first.`, 2200); if (w || D.job || lab && this.sea(D)) return c.toast(`Fetch, ${n}!`, 1600); return c.toast(`${n} looks at me, and at my hands. There is nothing to bring. A stick would do.`, 3000); } if (this.scent(D, 420)) return c.toast(`Seek, ${n}!`, 1600); c.toast(`Nose up, nose down. Nothing new for ${n} today.`, 3000);
  }
  begin(D, j) { D.job = { t: 0, ...j }; D.st = 'job'; D.do = {}; D.nap = 0; D.goal = null; D.at = null; }
  stick(D, j, ...a) { return this.s.sticks.run(D, j, ...a); }
  end(D) { const j = D.job; if (!j) return; if (j.k === 'stick') this.s.sticks.let(D, j); D.job = null; D.st = 'idle'; D.wt = 1.5; D.do = {}; D.at = null; D.wade = 0; D.holds = 0; if (j.m) j.m.removeFromParent(); if (j.got) { this.s.add(j.a?.venom ? 'varrows' : 'arrows'); } }
  /** once every frame for a dog of hers that has work to do. False: nothing to do any more */
  work(D, dt, me, sp, walk, d) { const j = D.job; j.t += dt; if (D.sulk > 0 || j.t > (j.T || 100)) { this.end(D); return false; } D.wagW = .3; D.tailW = .5; D.earW = 0; if (!this[j.k](D, j, dt, me, sp, walk, d)) { if (D.job) this.end(D); return false; } return true; }
  // ---- shepherds and collies ----
  /** who is not at home, as far as this dog cares */
  stray(D) { const g = this.dog(D, 1) >= SOME, h = this.dog(D, 3) >= SOME; return this.s.dogs.loose(75, D.pos).filter(q => (q.k === 'goat' ? g && !q.o.hand && !(q.o.follow > 0) : h && q.o.k !== 4) && !(q.o.lost > 2)); }
  /** where to: through the nearest open gate, or simply to where she lives */
  fold(p) {
    const R = this.s.ranch; let b = null, m = 90; for (const q of R.segs) { if (!q.gate || !q.open || q.ring) continue; const x = (q.a.x + q.b.x) / 2, z = (q.a.z + q.b.z) / 2, e = hyp(x - p.x, z - p.z), l = hyp(q.b.x - q.a.x, q.b.z - q.a.z) || 1, nx = (q.b.z - q.a.z) / l, nz = (q.a.x - q.b.x) / l; if (e > m) continue; for (const k of [1, -1]) { const id = R.pen({ x: x + nx * k * 1.5, z: z + nz * k * 1.5 }), c = id && R.penOf(id); if (!c) continue; m = e; b = { id, x, z, nx: nx * k, nz: nz * k, cx: c.x, cz: c.z }; break; } }
    if (b) return b; const h = this.s.cats.base(); return h && hyp(h.x - p.x, h.z - p.z) < 90 ? { x: h.x, z: h.z, r: 12 } : null;
  }
  home(p, F) { return F.id ? this.s.ranch.pen(p) === F.id : hyp(p.x - F.x, p.z - F.z) < F.r; }
  /** the next place on the way of an animal: before the gate, behind it, in the middle */
  way(p, F, o) { if (!F.id) return o.set(F.x, 0, F.z); const x = p.x - F.x, z = p.z - F.z, n = x * F.nx + z * F.nz, s = Math.abs(x * F.nz - z * F.nx); if (n > .4 && n < 3 && s < 1.6) return o.set(F.cx, 0, F.cz); /* in the gateway; anybody further back is beside the pen or behind it */ return s > .8 || n < -3.4 ? o.set(F.x - F.nx * 2, 0, F.z - F.nz * 2) : o.set(F.x + F.nx * 1.8, 0, F.z + F.nz * 1.8); }
  /** a dog that went in with the last one comes out by the gate again, not through the fence */
  leave(p, F, x, z) { if (!F.id) return null; const R = this.s.ranch; if (R.pen(p) !== F.id || R.pen({ x, z }) === F.id) return null; const X = p.x - F.x, Z = p.z - F.z, k = Math.abs(X * F.nz - Z * F.nx) > .9 ? 1.3 : -1.8; return [F.x + F.nx * k, F.z + F.nz * k]; }
  /** the first closed fence between two places */
  cut(ax, az, bx, bz) { for (const q of this.s.ranch.segs) { if (q.open || Math.abs(q.G.position.x - ax) > 60) continue; const cx = q.a.x, cz = q.a.z, rx = bx - ax, rz = bz - az, sx = q.b.x - cx, sz = q.b.z - cz, k = rx * sz - rz * sx; if (Math.abs(k) < 1e-6) continue; const t = ((cx - ax) * sz - (cz - az) * sx) / k, u = ((cx - ax) * rz - (cz - az) * rx) / k; if (t > 0 && t < 1 && u > -.04 && u < 1.04) return q; } return null; }
  /** the way round a pen: straight if nothing is in between, or else by its corners */
  round(ax, az, bx, bz) {
    const q = this.cut(ax, az, bx, bz); if (!q) return null; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const g = q.G.position; for (const o of this.s.ranch.segs) if (!o.ring && hyp(o.G.position.x - g.x, o.G.position.z - g.z) < 26) for (const e of [o.a, o.b]) { x0 = min(x0, e.x); x1 = max(x1, e.x); z0 = min(z0, e.z); z1 = max(z1, e.z); } const C = [[x0 - 1.6, z0 - 1.6], [x1 + 1.6, z0 - 1.6], [x1 + 1.6, z1 + 1.6], [x0 - 1.6, z1 + 1.6]], free = C.map(c => !this.cut(ax, az, ...c)), end = C.map(c => !this.cut(...c, bx, bz)); let w = null, m = 1e9;
    for (let i = 0; i < 4; i++) if (free[i]) for (const k of [0, 1, 3]) { const j = (i + k) % 4, l = hyp(C[i][0] - ax, C[i][1] - az) + (k ? hyp(C[i][0] - C[j][0], C[i][1] - C[j][1]) : 0) + hyp(C[j][0] - bx, C[j][1] - bz) + (end[j] ? 0 : 60); if (l < m) { m = l; w = C[i]; } } if (w && hyp(w[0] - ax, w[1] - az) < 1.2) { const i = C.indexOf(w), n = [1, 3].map(k => C[(i + k) % 4]).sort((p, q) => hyp(p[0] - bx, p[1] - bz) - hyp(q[0] - bx, q[1] - bz))[0]; return end[i] ? null : n; } return w;
  }
  gather(D) { const l = this.stray(D); if (!l.length) return false; const F = this.fold(D.pos); if (!F) return false; const L = l.filter(q => !this.home(q.p, F) && !(q.k === 'hen' && hyp(q.o.home.x - F.x, q.o.home.z - F.z) > 45)); /* a hen that lives elsewhere stays there */ if (!L.length) return false; const T = L.sort((a, b) => D.pos.distanceTo(a.p) - D.pos.distanceTo(b.p))[0]; this.begin(D, { k: 'drive', T, F, n: 0, T0: 0, last: new V(1e4, 0, 0), to: new V() }); return true; }
  drive(D, j, dt) {
    const s = this.s, T = j.T, p = T.p, G = s.dogs, F = j.F; if (T.o.dead || T.o.snatch || T.o === s.hens.held || T.o.lead) return this.next(D, j); if (this.home(p, F)) { if (T.k === 'hen') this.settle(T.o, F); else if (!F.id) T.o.home.set(p.x, 0, p.z); j.n++; return this.next(D, j); }
    const t = this.way(p, F, j.to); if ((j.rt = (j.rt || 0) - dt) < 0) { j.rt = .4; j.via = this.round(p.x, p.z, t.x, t.z); } if (j.via) t.set(j.via[0], 0, j.via[1]); let a = atan2(t.x - p.x, t.z - p.z); j.T0 += dt; if ((j.ck = (j.ck ?? 2) - dt) < 0) { j.ck = 2; if (j.near && hyp(p.x - j.last.x, p.z - j.last.z) < .5) { j.side = -(j.side || pick([-1, 1])); j.det = 2.6; } j.last.copy(p); } if ((j.det = (j.det || 0) - dt) > 0) a += j.side * 1.35; if (j.T0 > 45) { T.o.lost = (T.o.lost || 0) + 1; return this.next(D, j); }
    // it stays behind them, swings from side to side, and low: that is all it takes
    const back = this.cut(p.x, p.z, p.x - sin(a) * 2.4, p.z - cos(a) * 2.4) ? .5 : T.k === 'hen' ? 1.5 : 2.2, sw = sin(D.t * 1.5) * back * .5, X = p.x - sin(a) * back + cos(a) * sw, Z = p.z - cos(a) * back - sin(a) * sw, e = D.pos.distanceTo(p), dog = atan2(p.x - D.pos.x, p.z - D.pos.z), behind = cos(dog - a) > -.1; D.at = p; j.near = e < back + 2.4 && behind; D.do.low = e < back + 1.6 ? 1 : 0; if ((j.dt = (j.dt || 0) - dt) < 0) { j.dt = .2; j.dv = this.leave(D.pos, F, X, Z) || (e > 2 ? this.round(D.pos.x, D.pos.z, X, Z) : null); } G.go(D, j.dv ? j.dv[0] : X, j.dv ? j.dv[1] : Z, e > 6 ? 6 : e > 3.5 ? 3.4 : 2.6, .25); if (rnd() < dt * .10) G.woof(D, 1); if (!j.near) return true;
    const g = j.go ??= new V(); g.set(p.x + sin(a) * 3, 0, p.z + cos(a) * 3); if (T.k === 'goat') { g.run = 2.1; for (const o of [T.o, ...s.ranch.goats()]) if (o === T.o || o.friend && !o.pen && !o.lead && !o.hand && hyp(o.pos.x - p.x, o.pos.z - p.z) < 6 && !this.cut(o.pos.x, o.pos.z, p.x, p.z)) { o.goal = g; o.gt = 0; o.wait = 0; o.butt = null; o.act = null; } } else for (const q of s.hens.L) if (q.tame && !q.dead && q !== s.hens.held && !q.snatch && hyp(q.p.x - p.x, q.p.z - p.z) < 6 && !this.home(q.p, F)) s.hens.led(q, g.x + (q.id % 3 - 1) * .4, g.z + (q.id % 2) * .4, 1.5); return true;
  }
  /** the herd nearest to this dog that could come in: her own oxen that are out, wild goats, wild oxen */
  wild(D) {
    if (this.dog(D, 1) < SOME) return null; const s = this.s, P = s.plains, out = (o, F) => !o.dead && !o.lead && !(o.follow > 0) && !s.ranch.pen(o.pos), o = [];
    for (const h of P.H) { const ox = h.k === 'ox', L = (h.L || []).filter(q => out(q)); if (!L.length || h.run > 0) continue; let x = 0, z = 0; for (const q of L) { x += q.pos.x / L.length; z += q.pos.z / L.length; } const e = hyp(x - D.pos.x, z - D.pos.z), r = h.own ? 75 : ox ? NEAR[1] : NEAR[0]; if (e < r) o.push({ h, L, ox, own: h.own, p: { x, z }, e: e + (h.own ? 0 : ox ? 200 : 100) }); }
    return o.sort((a, b) => a.e - b.e)[0] || null;
  }
  /** a whole herd: from behind, from side to side, never closer than it takes, all the way through the gate */
  flock(D, j, dt) {
    const s = this.s, W = j.h, h = W.h, F = j.F, G = s.dogs, L = W.L.filter(o => !o.dead && !o.lead && !(this.home(o.pos, F)) && (W.own || !o.friend)), all = W.L.length; if (!L.length || j.t > HERDING - 1 || h.run > 4) return this.penned(D, j, all - L.length, all);
    let x = 0, z = 0; for (const o of L) { x += o.pos.x / L.length; z += o.pos.z / L.length; } const p = j.p.set(x, 0, z), t = this.way(p, F, j.to); if ((j.rt = (j.rt || 0) - dt) < 0) { j.rt = .5; j.via = this.round(x, z, t.x, t.z); } if (j.via) t.set(j.via[0], 0, j.via[1]);
    const a = atan2(t.x - x, t.z - z), sa = sin(a), ca = cos(a); let m = 1e9, r = 0, w = null; for (const o of L) { const q = (o.pos.x - x) * sa + (o.pos.z - z) * ca; if (q < m) { m = q; w = o; } r = max(r, Math.abs((o.pos.x - x) * ca - (o.pos.z - z) * sa)); }
    const along = (D.pos.x - x) * sa + (D.pos.z - z) * ca, side = (D.pos.x - x) * ca - (D.pos.z - z) * sa, k = side < 0 ? -1 : 1, behind = along < m - .6, gap = W.ox ? 3.0 : 2.0, sw = sin(D.t * .8) * min(4, r * .8); let X, Z;
    if (behind) { X = x + sa * (m - gap) + ca * sw; Z = z + ca * (m - gap) - sa * sw; } else { const u = r + (W.ox ? 5 : 4); X = x + sa * (m - gap - 1.5) + ca * k * u; Z = z + ca * (m - gap - 1.5) - sa * k * u; if (Math.abs(side) < r + 2 && along > m) { X = D.pos.x + ca * k * 6; Z = D.pos.z - sa * k * 6; } }
    const e = hyp(X - D.pos.x, Z - D.pos.z), n = D.pos.distanceTo(w.pos); D.at = w.pos; D.do.low = behind && n < 6 ? 1 : 0; if ((j.dt = (j.dt || 0) - dt) < 0) { j.dt = .25; j.dv = this.leave(D.pos, F, X, Z) || (e > 2 ? this.round(D.pos.x, D.pos.z, X, Z) : null); } G.go(D, j.dv ? j.dv[0] : X, j.dv ? j.dv[1] : Z, e > 7 ? 6 : e > 3 ? 3.6 : 2.2, .3); if (rnd() < dt * .16) G.woof(D, 1);
    if (!behind || n > (W.ox ? 9 : 7)) return true; const gate = hyp(F.x - x, F.z - z);
    if (W.ox) { h.drive = 1.2; h.go = 0; h.to = null; if (h.run > 0) h.run = 0; h.dir += atan2(sin(a - h.dir), cos(a - h.dir)) * min(1, dt * 1.8); h.dv = n < 5 ? 1.9 : 1.5; h.gate = gate < 16 && !j.via ? q => this.way(q, F, this.v) : null; }
    else for (const o of L) { const q = gate < 14 ? this.way(o.pos, F, this.v) : null, b = q ? atan2(q.x - o.pos.x, q.z - o.pos.z) : a + atan2(sin(atan2(x - o.pos.x, z - o.pos.z) - a), cos(atan2(x - o.pos.x, z - o.pos.z) - a)) * (hyp(x - o.pos.x, z - o.pos.z) > 4 ? .5 : 0), g = o.goal?.by === j ? o.goal : Object.assign(new V(), { by: j }); g.set(o.pos.x + sin(b) * 3, 0, o.pos.z + cos(b) * 3); g.run = 2.2; o.goal = g; o.gt = 0; o.wait = 0; o.butt = null; o.act = null; }
    return true;
  }
  penned(D, j, n, all) {
    const s = this.s, c = this.c, N = D.name; j.h.h.gate = null; this.end(D); for (const o of j.h.L) if (o.goal?.by === j) o.goal = null; if (n < all * .5) { if (n || j.t > 20) c.toast(`${N} did what a dog can. They had other plans.`, 3000); return false; }
    D.happy = max(D.happy, 60); s.log('herded', N); s.flag('kw_1'); s.dogs.hearts(D, 6); c.toast(n < all ? `Most of them are in. ${N} looks at me, and at the gate.` : `${N} has them all in. The gate is mine.`, 3400); return false;
  }
  settle(b, F) { const H = this.s.hens; for (const q of H.L) if (q === b || q.mum === b) if (hyp(q.home.x - F.x, q.home.z - F.z) < 45) q.home = { x: F.cx ?? F.x, z: F.cz ?? F.z }; }
  /** the next one, or a look at what has been done */
  next(D, j) {
    const l = this.stray(D).filter(q => !this.home(q.p, j.F)).sort((a, b) => D.pos.distanceTo(a.p) - D.pos.distanceTo(b.p)); if (l.length && j.t < 150) { j.T = l[0]; j.T0 = 0; j.det = 0; j.near = false; j.T_ = 1; D.job.T = l[0]; return true; }
    const n = j.n, s = this.s, hen = this.dog(D, 3) > this.dog(D, 1); this.end(D); if (!n) return false; D.happy = max(D.happy, 60); s.log('herded', D.name); s.flag('kw_' + (hen ? 3 : 1)); if (D.pos.distanceTo(this.c.me()) < 70) { s.dogs.hearts(D, 6); this.once('kherd' + (hen ? 3 : 1), hen ? `Every hen in one place. ${D.name} is tired, and very proud.` : `${D.name} counted them twice. All home.`, 3800, 600) || this.told !== s.diary.page.n && this.c.toast(j.F.id ? `${D.name} has them all in. The gate is mine.` : `${D.name} has brought them all home.`, 2800); this.told = s.diary.page.n; } return false;
  }
  // ---- labradors ----
  /** an arrow that is not too high up a tree */
  arrow(D) { const me = this.c.me(), a = this.s.arrows.filter(a => a.stuck && !a.hard && a.tt > .8 && !a.host && !(a.fire > 0) && a.m.position.y - height(a.m.position.x, a.m.position.z) < .9 && offshore(a.m.position.x, a.m.position.z) < -1.5 && a.m.position.distanceTo(me) < 60).sort((a, b) => a.m.position.distanceTo(D.pos) - b.m.position.distanceTo(D.pos))[0]; if (!a) return false; this.begin(D, { k: 'fetch', a, x: a.m.position.x, z: a.m.position.z, T: 40 }); return true; }
  /** something the tide has left, knee deep */
  sea(D) { const me = this.c.me(); if (offshore(me.x, me.z) < -26) return false; for (let i = 0; i < 200; i++) { const a = rr(0, 6.28), r = rr(5, 30), x = me.x + sin(a) * r, z = me.z + cos(a) * r, h = height(x, z); if (h < -.16 && h > -.34 && offshore(x, z) > -1.2 && offshore(x, z) < 5 && fresh(x, z) > 2 && !this.c.solids.some(o => o.r > 0 && hyp(o.x - x, o.z - z) < (o.r0 ?? o.r) + .7)) { this.begin(D, { k: 'fetch', it: pick(WASHED), x, z, T: 45 }); return true; } } return false; }
  prop(k) { const s = this.s; if (k === 'fish') return s.dogs.lump('fish'); const m = new THREE.Group(), q = new THREE.Mesh(k === 'wood' ? new THREE.CylinderGeometry(.018, .024, .46, 7).rotateX(PI / 2) : new THREE.SphereGeometry(.072, 10, 8), new THREE.MeshStandardMaterial({ color: k === 'wood' ? '#a39a8c' : '#5b4128', roughness: .9 })); q.castShadow = true; m.add(q); s.group.add(m); return m; }
  fetch(D, j, dt, me, sp, walk, d) {
    const G = this.s.dogs, s = this.s; if (!j.have) { if (j.a && !s.arrows.includes(j.a)) return false; D.at = { x: j.x, y: height(j.x, j.z), z: j.z }; D.wade = j.a ? 0 : 7; if (D.hitWall > 0 || D.stuck) { j.wall = (j.wall || 0) + dt; if (j.wall > 9) { if (j.a) j.a.hard = 1; return false; } } /* something in the way: a long neck, or let it be */ if (!G.go(D, j.x, j.z, 6.4, (j.wall > 3 ? 1.1 : .42) * D.size)) { const deep = D.pos.y < -.05; if (deep && D.v > .6 && rnd() < dt * 9) { const q = this.c.surface(D.pos.x, D.pos.z); if (q.water > q.h + .02) this.c.fx.splash(D.pos.x, q.water, D.pos.z, { x: sin(D.yaw), z: cos(D.yaw) }, D.v * .7, .6); } return true; } D.do = { sniff: 1 }; if ((j.p = (j.p || 0) + dt) < .7) return true; D.do = {}; j.have = 1; D.holds = 1; if (j.a) { const i = s.arrows.indexOf(j.a); s.arrows.splice(i, 1); if (j.a.tr) { j.a.tr.removeFromParent(); j.a.tr.material.dispose(); } j.m = j.a.m; j.got = 1; } else j.m = this.prop(j.it[0]); }
    // back with it, head high
    D.mouth(j.m.position); if (j.a || j.it[0] === 'wood') j.m.quaternion.setFromAxisAngle(UP, D.yaw + PI / 2); else j.m.rotation.y = D.yaw + PI / 2; D.jawW = .13; D.wagW = .9; D.tailW = .8; D.at = { x: me.x, y: me.y + 1.2, z: me.z }; if (!G.go(D, me.x, me.z, min(9, max(5, sp + 3)), walk ? 1.15 : 2.3)) return true;
    j.m.removeFromParent(); j.m = null; j.got = 0; D.jawW = 0; const wet = !j.a; s.add(j.a ? 'arrows' : j.it[0], 1); this.c.sound.rustle(); s.log('fetched', D.name); s.flag('kw_2'); G.hearts(D, 5); this.end(D); D.do = { sit: 1 }; D.wt = 5; D.happy = max(D.happy, 60); if (wet) { D.shake = 0; D.do = {}; } if (wet) this.once('kfetch2', `A present from the sea. ${D.name} is shaking the rest of it onto me.`, 3800) || this.c.toast(`${D.name} brought ${j.it[1]}.`, 2200); else this.once('kfetch1', `My arrow! A little wet at one end. Thank you, ${D.name}.`, 3600); return true;
  }
  // ---- hounds ----
  /** something she has not seen yet, or a horse that has gone missing */
  scent(D, R) {
    const s = this.s, me = this.c.me(), o = []; for (const H of this.c.herd()) if (H.tame && !H.ridden && !H.lead && !H.pen && !H.act?.k?.startsWith('sta')) { const e = H.pos.distanceTo(me); if (e > 70 && e < R * 1.5) o.push({ H, r: 5, e: e * .5 }); } for (const P of this.c.sights.remains?.L || []) if (P.say && !s.flags['rm_' + P.id]) { const e = hyp(P.x - me.x, P.z - me.z); if (e < R && e > 14) o.push({ P, x: P.x, z: P.z, r: P.r + 2.2, e }); }
    if (!o.length) return false; const q = o.sort((a, b) => a.e - b.e)[0]; this.begin(D, { k: 'seek', ...q, T: 400 }); return true;
  }
  seek(D, j, dt, me, sp, walk, d) {
    const G = this.s.dogs, s = this.s; if (j.H) { if (j.H.ridden) return false; j.x = j.H.pos.x; j.z = j.H.pos.z; } const e = hyp(j.x - D.pos.x, j.z - D.pos.z); if (d > 75) return false;
    if (j.found || e < j.r) { if (!j.found) { j.found = 1; j.ft = 9; G.woof(D, 2); G.show(D, '!', 2.5); s.log('scent', D.name); s.flag('kw_5'); D.happy = max(D.happy, 60); if (j.H) this.once('kseek2', `There you are, ${j.H.name}. ${D.name} knew all along.`, 3600, 900); } D.at = { x: j.x, y: height(j.x, j.z) + .5, z: j.z }; G.face(D, j.x, j.z); D.do = { sit: 1 }; D.wagW = 1; return (j.ft -= dt) > 0; }
    const lag = walk ? 12 : 24; if (d > lag || j.wait && d > lag * .6) { /* it waits, and says so */ j.wait = (j.wait || 0) + dt; D.at = { x: me.x, y: me.y + 1.3, z: me.z }; G.face(D, me.x, me.z); D.do = j.wait > 3 ? { sit: 1 } : {}; if (rnd() < dt * .22) G.woof(D, 1); return j.wait < 45; } j.wait = 0; D.at = null; if (D.stuck && (j.st = (j.st || 0) + dt) > 9) return false;
    D.do.sniff = D.v < 3.4 && (j.t * .22 + D.id) % 1 < .30 ? 1 : 0; G.go(D, j.x, j.z, D.do.sniff ? 1.3 : walk ? min(6.4, max(2.6, sp + 1.3)) : min(11, max(3, sp + 2)), .3); return true;
  }
  // ---- cats ----
  /** once every frame for a cat of hers with nothing else on its mind */
  prowl(D, dt, me, sp, walk, d, night) {
    const s = this.s, C = s.cats, c = this.c; if (D.watch > 0) { D.watch -= dt; const q = s.dogs.den; if (D.on || !q) D.at = q && { x: q.x, y: D.gy + .6, z: q.z }; else { D.at = { x: q.x, y: D.gy + .6, z: q.z }; C.face(D, q.x, q.z); } D.st = 'watch'; D.nap = 0; D.goal = null; D.do = { sit: 1 }; D.lashW = .8; D.pupilW = 1; if (D.watch <= 0) { D.st = 'idle'; D.wt = 3; } return true; }
    const w = this.cat(D, 1); if (w >= SOME && walk) { // the one that goes for walks
      const P = C.base(), far = P ? hyp(me.x - P.x, me.z - P.z) : 0, lim = 50 + 130 * w; if (D.st !== 'along') { if (sp > .8 && d < 11 && far < lim && !night && (D.al = (D.al ?? 1.5) - dt) < 0) { D.al = 12; if (rnd() < .3 + .55 * w) { D.st = 'along'; D.nap = 0; D.goal = null; D.do = {}; D.sat = 0; s.flag('kc_1'); this.once('kwalk', `${D.name} is coming along. We are both pretending it’s a coincidence.`, 3800, 2500); } } }
      if (D.st === 'along') { D.nap = 0; D.goal = null; if (d > 34 || far > lim + 12 || sp > 6.6 && d > 16) { D.st = 'idle'; D.do = { sit: 1 }; D.wt = 30; D.stare = 16; D.at = { x: me.x, y: me.y + 1.3, z: me.z }; return true; } D.tailW = 1; D.upW = .7; const y = c.rider.yaw, k = D.id % 2 ? 1 : -1, X = me.x - sin(y) * .7 + cos(y) * k * .95, Z = me.z - cos(y) * .7 - sin(y) * k * .95, e = hyp(X - D.pos.x, Z - D.pos.z); if (sp > .4 || d > 2.6) { D.sat = 0; D.do = {}; C.go(D, X, Z, max(.9, sp + min(2.4, e * .6)), .25); } else { D.sat += dt; C.face(D, me.x, me.z); D.do = D.sat > 1.5 ? { sit: 1 } : {}; if (D.sat > 16) { D.st = 'idle'; D.wt = rr(4, 9); } } return true; }
    }
    if (this.cat(D, 3) >= SOME && walk && C.still > 4 && d > 2.2 && d < 15 && !D.on && !(D.nap && night) && (D.dl = (D.dl ?? rr(4, 12)) - dt) < 0) { D.dl = rr(30, 70); D.nap = 0; D.do = {}; D.st = 'idle'; D.hunt = null; D.goal = { ...C.free(me, .7, 1.2), v: .75 }; D.gT = 25; s.flag('kc_3'); }
    if (this.cat(D, 3) >= SOME && walk && C.still > 4 && d < 2.2 && !D.on && !D.goal && !D.hunt && D.wt < .1) { /* there now, and staying */ D.then = null; D.do = rnd() < .65 ? { curl: 1 } : { loaf: 1 }; D.nap = D.do.curl ? 1 : 0; D.wt = rr(18, 45); }
    return false;
  }
  /** does it mind the rain, and does it mind a dog? */
  bold(D) { return this.cat(D, 1) >= .4; }
  /** a manul sees them coming. True: not yet, she has been told */
  watch(me) { const s = this.s, day = s.diary.page.n; if (this.warned === day) return false; const D = s.cats.mine.filter(q => this.cat(q, 2) >= SOME && q.pos.distanceTo(me) < 60)[0]; if (!D) return false; this.warned = day; D.watch = 30; D.nap = 0; s.dogs.rt = 16 + 14 * this.cat(D, 2); s.dogs.sure = 1; s.flag('kc_2'); s.cats.hiss(D); this.c.toast(this.s.flags.kwatch ? `${D.name} is staring at the hills again.` : `${D.name} has stopped blinking. Something is out there, and it’s coming here.`, 3800); s.flag('kwatch'); return true; }
  /** a jump that did not miss */
  caught(D) { if (rnd() > .7 * this.cat(D, 0)) return false; const s = this.s; D.fed = min(1, D.fed + .12); if (D.tame) { s.flag('kc_0'); if (D.pos.distanceTo(this.c.me()) < 14) this.once('kcatch', `${D.name} got it. ${s.cats.She(D)} looks as surprised as it did.`, 3600); } return true; }
  // ---- all day ----
  update(dt) {
    const s = this.s, c = this.c; if (!c.playing() || s.rest) return; const me = c.me(); this.calm = s.aiming || s.arrows.some(a => !a.stuck) ? 0 : this.calm + dt; if ((this.t -= dt) > 0) return; this.t = 1; this.seekT--; this.seaT--; this.meetT--; const G = s.dogs; G.soft = G.mine.some(D => D.mode === 'follow' && this.dog(D, 4) >= SOME && D.pos.distanceTo(me) < 25); const W = c.weather, busy = s.panel || s.open || document.body.classList.contains('racing') || c.combo?.(), walk = c.mode() === 'walk', sp = walk ? c.rider.speed : Math.abs(c.horse()?.speed || 0), H = c.herd();
    for (const D of G.mine) {
      if (D.job && (G.raid || D.pos.distanceTo(me) > 120)) this.end(D); if (D.age < 2 || G.raid) continue; const d = D.pos.distanceTo(me), idle = !D.job && !(D.sulk > 0) && D.st !== 'held' && D.st !== 'fight' && D.fed > .06; if (d > 70) continue;
      const g = this.dog(D, 4); if (g >= SOME) for (const h of H) if (h.nerve > .02 && h.pos.distanceTo(D.pos) < 9) { if (h.nerve > .3 && h.tame) { s.flag('kw_4'); this.once('kcalm', `${h.name} had seen a ghost. Then ${D.name} came and stood there, and there was no ghost.`, 4200, 1200); } h.nerve = max(0, h.nerve - .09 * g); }
      if (!idle || busy) continue; if (W.tod > .6 && W.night > .06 && W.night < .7 && (D.gt = (D.gt ?? 4) - 1) < 0) { D.gt = 22; if ((this.dog(D, 1) >= SOME || this.dog(D, 3) >= SOME) && this.gather(D)) continue; }
      if (D.mode !== 'follow') continue; if (this.dog(D, 2) >= SOME) { if (this.calm > 4 && s.arrows.length && this.arrow(D)) continue; if (this.seaT < 0 && walk && sp < 3 && W.rain < .5 && offshore(me.x, me.z) > -20) { this.seaT = rr(240, 460) / (.5 + this.dog(D, 2) * .5); if (this.sea(D)) continue; } }
      if (this.dog(D, 5) >= SOME && this.seekT < 0 && W.night < .5 && sp > .6) { this.seekT = rr(260, 480) / (.5 + this.dog(D, 5) * .5); if (this.scent(D, 150)) { G.woof(D, 1); G.show(D, '!', 2); this.once('kseek1', `${D.name} has found a scent. I’ll follow that nose.`, 3800, 500); } }
    }
    for (const D of s.cats.mine) { const q = this.cat(D, 3); if (q >= SOME) for (const h of H) if (h.nerve > .02 && h.pos.distanceTo(D.pos) < 7) h.nerve = max(0, h.nerve - .08 * q); if (this.cat(D, 2) >= SOME) for (const k of c.wild.snakes) if (!k.dead && !(k.run > 0) && hyp(k.p.x - D.pos.x, k.p.z - D.pos.z) < 6 && D.pos.distanceTo(me) < 40) { k.run = 5; s.cats.hiss(D); } }
    // she notices what somebody is like, one at a time
    if (this.meetT < 0 && !busy && walk && !G.raid) { this.meetT = 6; const near = l => l.filter(D => D.age > 1 && D.name && D.pos.distanceTo(me) < 7); for (const [l, k, f] of [[near(G.mine), 'd', this.dog], [near(s.cats.mine), 'c', this.cat]]) for (const D of l) for (let i = 0; i < MEET[k].length; i++) if (f.call(this, D, i) >= .45 && this.once(`km${k}_${i}`, MEET[k][i](D.name), 3800)) { this.meetT = 75; return; } }
  }
  // ---- while she sleeps ----
  /** the one that finds its own supper sometimes finds one for her */
  dogs(out) { const s = this.s, l = s.dogs.mine.filter(D => this.dog(D, 0) >= SOME && rnd() < .32 * this.dog(D, 0)); for (const D of s.dogs.mine) if (D.job) this.end(D); if (!l.length) return; const D = pick(l), k = pick(['crab', 'meat', 'coconut']); s.add(k, 1); D.fed = 1; s.flag('kw_0'); out.push([{ crab: `A crab beside the ashes, still cross about it. ${D.name} looks pleased.`, meat: `${D.name} has been out in the night, and left me half.`, coconut: `A coconut in front of my nose. ${D.name} could not open it either.` }[k], 2]); s.log('dogfound', D.name); }
  cats(out) {
    const s = this.s, L = s.cats.mine.filter(q => q.age >= 3 && q.fed > .15 && q.love > 1); const hunter = L.filter(q => rnd() < .12 + .34 * this.cat(q, 0) + .12 * this.cat(q, 1) - .2 * this.cat(q, 2)); if (hunter.length) { const q = pick(hunter), a = this.cat(q, 0), k = this.cat(q, 1) > .5 ? 'fish' : a >= .5 ? pick(['fish', 'fur', 'meat']) : pick(['fish', 'fur', 'fur']); s.add(k, 1); if (a >= .5) s.flag('kc_0'); out.push([{ fish: `A fish beside my pillow, still wet. ${q.name} is looking the other way.`, fur: `Cat hair on everything. Enough for something, really. Thank you, ${q.name}.`, meat: `Something small beside my pillow. It used to have a tail. Thank you, ${q.name}.` }[k], 2]); s.log('catgift', q.name); }
    const D = L.find(q => this.cat(q, 3) >= SOME); this.doll = !!D; if (D) { s.flag('kc_3'); if (!s.flags.kwarm) { s.flag('kwarm'); out.push([`I woke up with ${D.name} on my chest and both arms asleep. Nothing will hurry me today.`, 3]); } }
  }
  /** how many different jobs somebody has done for her so far */
  get jobs() { const F = this.s.flags; return Object.keys(F).filter(k => /^k[wc]_\d$/.test(k)).length; }
}
