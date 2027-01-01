// What horses are to each other. Strangers meet nose to nose and sort out who gives way, somebody starts to run and everybody runs, one is frightened and all of them are.
// Best friends and the slow walk behind the oldest mare live in family.js, one horse by itself in nature.js, games in playmates.js.
import { height, offshore, fresh } from './island.js';
import { wind } from './world.js';
import { nature } from './nature.js';
import { level } from './bond.js';
const { sin, cos, hypot, atan2, abs, min, max, PI } = Math, R = Math.random, rr = (a, b) => a + R() * (b - a), wrap = a => atan2(sin(a), cos(a)), pick = l => l[(R() * l.length) | 0];
/** metres between two that touch noses; meetings until everything is said */
const NOSE = 2.55, KNOWN = 3, far = (a, b) => hypot(a.x - b.x, a.z - b.z);
const at = (o, x, z) => { const c = cos(o.yaw), s = sin(o.yaw); return [o.pos.x + c * x + s * z, o.pos.z - s * x + c * z]; };
const BOLD = { proud: 1, wild: .6, cheeky: .45, dreamy: .35, sweet: .2, shy: 0 };
const SAY = {
  meet: ['NAME and OTHER have been introduced. Very politely.', 'NAME breathed in OTHER from top to bottom.'], squeal: ['That squeal was NAME. OTHER only said hello.', 'NAME and OTHER, nose to nose. Then a squeal. Then manners.'],
  hot: ['OTHER now knows how close is too close.', 'NAME put HIS ears flat. OTHER remembered something over there.'], young: ['OTHER claps HER_ teeth at NAME. That means: I’m only small.'],
  run: ['Nobody said go. They all went.', 'The ground is humming. Here they come.', 'They run because they can.'], fright: ['One jumped, and all of them jumped.', 'Gone. And now they turn round to see what it was.'],
  prank: ['NAME bit OTHER in the bottom. Nobody has ever looked so innocent.', 'NAME sneaked up on OTHER. On tiptoe, if hooves have toes.'], shift: ['NAME wants that grass. That grass exactly.', 'One look from NAME, and OTHER moved over.'],
  guard: ['OTHER is lying down. NAME keeps watch.', 'Somebody always stays up. Today it’s NAME.'], hurt: ['OTHER is hurting. NAME hasn’t left.'], rain: ['Tails to the wind, all of them. They know how to do rain.'], beg: ['Now everybody is hungry.', 'NAME heard that carrot from over there.'],
};
export class HerdLife {
  constructor(s) { this.s = s; this.mem = {}; this.on = new Map(); this.q = []; this.cool = {}; this.scan = 3; this.rest = rr(10, 25); this.runT = rr(70, 200); this.alarmT = 0; this.was = new Map(); }
  get c() { return this.s.c; }
  get herd() { return this.c.herd(); }
  // ---- who they are to each other ----
  /** who gives way to whom: the mare that leads, then age and temper. Nobody is told */
  rank(H) { return (H === this.s.family.leader() ? 2 : 0) + ((H.age ?? 3) < 3 ? -2 + .3 * H.age : 0) + (BOLD[nature(H).c] ?? .3) + (H.sex === 'f' ? .3 : 0) + (H.id * .618 % 1) * .25; }
  key(a, b) { return a.id < b.id ? `${a.id}-${b.id}` : `${b.id}-${a.id}`; }
  met(a, b) { if (a.wild && b.wild || a.dam === b.id || b.dam === a.id || nature(a).pal === b.id || nature(b).pal === a.id) return KNOWN; return this.mem[this.key(a, b)] || 0; }
  // ---- something to do ----
  /** nothing else on its mind, and nobody holding the other end of a rope */
  free(H, busy) { const L = H.motion.life; return (busy || !H.act && !H.task) && !H.ridden && !H.lead && !(H.flee > 0) && !(H.bolt > 0) && !(H.scare > 0) && !(H.calmed > 0) && !(H.nerve > .3) && !H.with && !(H.away > 0) && !(H.comeT > 0) && !H.air && !(H.swim > .1) && !(H.depth > .3) && !(H.huff > 0) && !(H.rearT >= 0) && !H.greet && !H.first && !H.ward && !H.lame && !(L.lie > .02) && !L.lieW && (H.age ?? 3) >= 1; }
  /** tame ones have an act (nature.js), wild ones a task (life.js); f(H, A, dt) says how fast and which way */
  set(H, n, f, T = 40) { this.stop(H); let A; if (H.tame) { if (H.act) this.s.nature.end(H); A = this.s.nature.give(H, { k: 'own', nm: n, f, far: 1, T }); } else { A = { k: 'own', nm: n, f, T }; if (H.task) this.c.life.end(H); this.c.life.give(H, A); } this.on.set(H, A); return A; }
  has(H, n) { const A = this.on.get(H); return !!A && (H.act === A || H.task === A) && (!n || A.nm === n); }
  stop(H) { const A = this.on.get(H); if (!A) return; if (H.act === A) this.s.nature.end(H); else if (H.task === A) this.c.life.end(H); this.clean(H); }
  /** whatever ended it, the ears come back up */
  clean(H) { const A_ = this.on.get(H); this.on.delete(H); const L = H.motion.life; L.at = null; L.alertW = L.lowW = L.longW = L.lickW = L.sniff = 0; H.pin = 0; H.buck = 0; if (A_?.nm === 'kick') H.hup = null; }
  done(H) { this.stop(H); return [0, null]; }
  later(t, f) { this.q.push({ t, f }); }
  /** she wants something from this one */
  wanted(H) { return H.comeT > 0 || H.tame && this.c.mode() === 'walk' && far(H.pos, this.c.me()) < 2.3; }
  ready(k, T) { const t = this.c.time(); if (this.cool[k] > t) return false; this.cool[k] = t + T; return true; }
  // ---- words and voices ----
  /** seldom, and only what she can see */
  say(k, H, o, ms = 3600) { const T = this.c.time(), N = this.s.nature; if (T < (N.talk || 0) || far(H.pos, this.c.me()) > 26 || !H.tame && !o?.tame) return; N.talk = T + 70; const n = q => ({ id: q.id, sex: q.sex, name: q.name || 'the wild one' }); this.c.toast(N.fill(pick(SAY[k]).replace('HER_', o?.sex === 'm' ? 'his' : 'her'), n(H), o && n(o)).replace(/^./, m => m.toUpperCase()), ms); }
  v(H, r = 60) { return max(0, 1 - far(H.pos, this.c.me()) / r); }
  call(H, v = .7) { H.motion.life.call = 1.25; this.c.sound.whinny(min(.44, v * this.v(H, 90))); }
  squeal(H, v = 1) { H.motion.life.call = .7; this.c.sound.squeal(v * this.v(H)); }
  snort(H) { if (this.v(H, 30) > 0) this.c.sound.snort(); }
  hop(H) { if (H.air || H.speed < 3) return; H.air = true; H.vy = 2.1; H.buckS = R() < .5 ? 1 : -1; H.bk_ = .5; }
  /** the back end of a hop; once a frame for whoever may buck */
  kicks(H, dt) { H.buck = H.bk_ > 0 ? sin(min(1, (H.bk_ -= dt) / .5) * PI) * .8 : 0; }
  // ---- how do you do ----
  meet(a, b) {
    const [P, Q] = this.rank(a) >= this.rank(b) ? [a, b] : [b, a], n = this.met(a, b), c = nature(P).c, young = (Q.age ?? 3) < 3, M = { p: 0, t: 0, P, Q, n, young };
    M.hot = !young && R() < ([.6, .4, .18][n] ?? .04) * ({ sweet: .4, dreamy: .5, shy: .4, proud: 1.3 }[c] || 1); this.set(P, 'meet', (H, A, dt) => this.meeting(M, H, Q, A, dt, 1), 60).M = M; this.set(Q, 'meet', (H, A, dt) => this.meeting(M, H, P, A, dt, 0), 60);
  }
  meeting(M, H, o, A, dt, lead) {
    const N = this.s.nature, L = H.motion.life, d = far(H.pos, o.pos); if (M.p < 3 && (!this.has(o, 'meet') || d > 45 || this.wanted(H))) return this.done(H); if (lead) M.t += dt; L.at = o.pos;
    if (M.p === 0) { L.alertW = 1; if (lead && !M.c) { M.c = 1; if (d > 9) this.call(H); else this.c.sound.nicker(.7 * this.v(H, 30)); } if (lead && M.t > 1.8) { M.p = 1; M.t = 0; } return N.face(H, o.pos.x, o.pos.z); }
    if (M.p === 1) { L.alertW = lead ? 0 : 1; if (lead && M.t > 22) { M.p = 3; M.hot = 0; M.miss = 1; } if (d < NOSE + .25) { if (lead) { M.p = 2; M.t = 0; } return N.face(H, o.pos.x, o.pos.z); } if (!lead && d < 9) return N.face(H, o.pos.x, o.pos.z); const k = NOSE / d, q = N.go(H, o.pos.x + (H.pos.x - o.pos.x) * k, o.pos.z + (H.pos.z - o.pos.z) * k, .2, 1.4); return q ? [min(q[0], 3.4), q[1]] : N.face(H, o.pos.x, o.pos.z); }
    if (M.p === 2) {
      L.alertW = 0; L.sniff = 1; L.lowW = .35; if (M.young && !lead) { L.lowW = .6; L.lickW = 1; } if (lead) {
        if (M.t > .9 && !M.b) { M.b = 1; if (this.v(H, 14) > 0) this.c.sound.breath?.(.10, .5); } if (M.t > 1.9 && !M.s && (M.hot || M.n < 1 && !M.young)) { M.s = 1; const S = M.Q.sex === 'f' ? M.Q : M.P; this.squeal(S); S.motion.do('stamp'); } if (M.hot && M.t > 1.9) H.pin = 1;
        if (M.t > (M.hot ? 2.5 : 4.6)) { M.p = 3; const k = this.key(M.P, M.Q); this.mem[k] = min(KNOWN, (this.mem[k] || 0) + 1); this.s.dirty = true; this.say(M.hot ? 'hot' : M.young ? 'young' : M.s ? 'squeal' : 'meet', M.P, M.Q); if (!M.hot) H.motion.do('nod'); }
      } return N.face(H, o.pos.x, o.pos.z);
    }
    A.u = (A.u || 0) + dt; L.sniff = L.lowW = 0;
    if (M.hot) { if (lead) { H.pin = A.u < 2 ? 1 : 0; L.alertW = A.u > 1.1 ? 1 : 0; if (A.u < 1.1) return [2.6, atan2(o.pos.x - H.pos.x, o.pos.z - H.pos.z)]; return A.u > 4 ? this.done(H) : N.face(H, o.pos.x, o.pos.z); } A.y ??= atan2(H.pos.x - o.pos.x, H.pos.z - o.pos.z) + (R() < .5 ? .5 : -.5); if (A.u < 2) return [4.6, A.y]; L.lickW = A.u > 3 ? 1 : 0; return A.u > 7 ? this.done(H) : N.face(H, o.pos.x, o.pos.z); }
    if (lead && !M.miss && M.n > 0 && R() < .6 && this.has(o, 'meet') && !H.dressed && !o.dressed && !H.saddle && !o.saddle) { const side = R() < .5 ? -1 : 1; this.stop(o); this.stop(H); this.c.life.give(H, { k: 'groom', o, side, T: 16, a: 1 }); this.c.life.give(o, { k: 'groom', o: H, side, T: 16, a: 0 }); return [0, null]; }
    return A.u > (lead ? .4 : 1) ? this.done(H) : [0, null];
  }
  // ---- everybody runs ----
  /** room for it: dry, open, nobody's camp */
  open(x, z, r) { for (let i = 0; i < 8; i++) { const a = i * .785, X = x + sin(a) * r, Z = z + cos(a) * r; if (offshore(X, Z) > -9 || fresh(X, Z) < 3 || abs(height(X, Z) - height(x, z)) > r * .3) return false; } const s = this.s; return !s.builds.some(b => hypot(b.x - x, b.z - z) < 9) && !s.ring.over?.(x, z, 3); }
  run(L) {
    const me = this.c.me(), Ld = [...L].filter(H => (H.age ?? 3) >= 2).sort((a, b) => this.rank(b) + (nature(b).c === 'wild' ? 1 : 0) - this.rank(a) - (nature(a).c === 'wild' ? 1 : 0))[0]; if (!Ld) return false; const M = { Ld, x: Ld.pos.x, z: Ld.pos.z, t: 0, T: rr(9, 15), s: R() < .5 ? -1 : 1 }; void me;
    this.set(Ld, 'run', (H, A, dt) => this.lead(M, H, A, dt), 40); L.filter(H => H !== Ld).forEach((H, i) => this.set(H, 'run', (h, A, dt) => this.follow(M, h, A, dt, i), 40)); this.call(Ld, .9); this.say('run', Ld, L.find(H => H !== Ld)); return true;
  }
  lead(M, H, A, dt) {
    const me = this.c.me(), L = H.motion.life; M.t += dt; this.kicks(H, dt); if (this.wanted(H) && M.t > 2) return this.done(H); if (M.t < 1.3) { L.alertW = 1; return [0, null]; } L.alertW = 0;
    if (M.t < M.T) { let d = H.yaw + M.s * .5 + .45 * sin(M.t * 1.3); const X = H.pos.x + sin(H.yaw) * 9, Z = H.pos.z + cos(H.yaw) * 9; if (hypot(H.pos.x - M.x, H.pos.z - M.z) > 27 || offshore(X, Z) > -8 || fresh(X, Z) < 3) d = atan2(M.x - H.pos.x, M.z - H.pos.z); const e = far(H.pos, me); if (e < 8) d = atan2(H.pos.x - me.x, H.pos.z - me.z) + M.s * .7; /* round her, not over her */ if ((A.h = (A.h ?? 2) - dt) < 0) { A.h = rr(3, 7); this.hop(H); } return [8.8, d, { boost: 1.5 }]; }
    return this.halt(M, H, A, dt);
  }
  follow(M, H, A, dt, i) {
    const o = M.Ld, L = H.motion.life, mum = H.dam && (H.age ?? 3) < 2 ? this.herd.find(q => q.id === H.dam && this.has(q, 'run')) : null, F = mum || o, d = far(H.pos, F.pos); this.kicks(H, dt); if (!this.has(o, 'run') && M.t < M.T) M.t = M.T; if (this.wanted(H) && M.t > 2) return this.done(H);
    if (M.t < 1.3 + .3 * i) { L.alertW = 1; return this.s.nature.face(H, o.pos.x, o.pos.z); } L.alertW = 0; if (M.t >= M.T) return this.halt(M, H, A, dt, i + 1);
    const [x, z] = at(F, (i % 2 ? 1 : -1) * (mum ? 1.9 : 2.3 + 1.5 * (i >> 1)), mum ? .2 : 2 - 2.3 * (i >> 1)), e = hypot(x - H.pos.x, z - H.pos.z); if ((A.h = (A.h ?? rr(1.5, 5)) - dt) < 0) { A.h = rr(3, 8); this.hop(H); } return [min(11, max(3, F.speed + (e - 1.5) * .6)), e > 2.5 || d < 1.9 ? atan2(x - H.pos.x, z - H.pos.z) : F.yaw, { boost: 1.5 }];
  }
  /** they come to a stop, blow, and look back at whatever it was not */
  halt(M, H, A, dt, i = 0) { A.u = (A.u || 0) + dt; const L = H.motion.life, me = this.c.me(); if (A.u < 1.2 + i * .25) return [3.2, H.yaw + .3 * (i % 2 ? 1 : -1)]; L.alertW = 1; if (!A.sn && A.u > 2.6 + i * .5) { A.sn = 1; if (i < 2) this.snort(H); } if (A.u > 6 + i * .6) { if (i % 2 && !H.air) H.motion.do('shake'); return this.done(H); } const p = far(H.pos, me) < 45 ? me : { x: M.x, z: M.z }; return this.s.nature.face(H, p.x, p.z); }
  // ---- and everybody jumps ----
  /** p: what it was. Those with a cool head only look; a fence keeps the rest from running. Short, and then a long stare */
  alarm(p, who, k = 1) {
    const T = this.c.time(); if (T < this.alarmT) return 0; const L = this.herd.filter(H => H !== who && this.near_(H, who?.pos || p, 30) && this.free(H, true) && (!H.act || H.act.k !== 'stall' && !H.act.fam && !['trick', 'stay', 'ring', 'heel', 'tag'].includes(H.act.k))); if (!L.length) return 0; this.alarmT = T + 110; const C = who?.pos || L[0].pos, a = atan2(C.x - p.x, C.z - p.z); let n = 0;
    L.forEach((H, i) => this.later(.12 + i * .13 + R() * .12, () => {
      if (!this.free(H, true)) return; const cool = H.pen || H.tr === 'brave' || nature(H).c === 'dreamy' || level(H) > 3 || R() > k; if (H.act) this.s.nature.end(H); if (H.task) this.c.life.end(H); this.clean(H);
      if (!cool) { H.flee = rr(1.7, 2.7); H.from = { x: H.pos.x - sin(a + (i % 2 ? .15 : -.15)) * 30, z: H.pos.z - cos(a + (i % 2 ? .15 : -.15)) * 30 }; H.graze = 0; H.goal = null; this.was.set(H, 1); } this.later(cool ? .1 : 2.9, () => this.free(H) && this.stare(H, p, i));
    })); for (const H of L) n += H.pen ? 0 : 1; if (n > 1) this.say('fright', L.find(H => H.tame) || L[0], L[0]); return L.length;
  }
  near_(H, p, r) { return far(H.pos, p) < r; }
  stare(H, p, i = 0) { const T = rr(3.5, 6); this.set(H, 'stare', (h, A) => { const L = h.motion.life; L.at = { x: p.x, y: 0, z: p.z }; L.alertW = 1; if (A.t > 1.2 + i * .7 && !A.sn) { A.sn = 1; if (i < 2) this.snort(h); } if (A.t > T) { h.nibble = 1.4; return this.done(h); } return this.s.nature.face(h, p.x, p.z); }, 9); }
  // ---- small things between two ----
  /** the clown, somebody's bottom, and a very short run */
  prank(J, V) {
    const side = R() < .5 ? -1 : 1, M = { p: 0, chase: R() < .4 }, N = this.s.nature;
    this.set(J, 'prank', (H, A, dt) => {
      const L = H.motion.life; if (M.p < 2 && (!this.free(V, true) || this.wanted(H) || A.t > 24)) return this.done(H); const [x, z] = at(V, side * 1.35, -2.2), [bx, bz] = at(V, side * .2, -.95);
      if (M.p === 0) { L.at = V.pos; const e = hypot(x - H.pos.x, z - H.pos.z); if (e > .45) { const [lx, lz] = [x, z]; return [min(e > 5 ? 1.5 : .9, .3 + e), atan2(lx - H.pos.x, lz - H.pos.z)]; } const f = N.face(H, bx, bz); if (f[1] !== null && abs(wrap(f[1] - H.yaw)) > .25) return f; M.p = 1; A.u = 0; H.motion.do('nudge', { len: 1.1 }); }
      if (M.p === 1) { A.u += dt; if (A.u > .5) { M.p = 2; A.u = 0; this.squeal(V); this.say('prank', H, V); this.bitten(V, H, M); } return [0, null]; }
      A.u += dt; A.y ??= atan2(H.pos.x - V.pos.x, H.pos.z - V.pos.z); const T = M.chase ? 4.2 : 1.5; if (A.u < T) return [M.chase ? 7 : 5.4, A.y + .5 * sin(A.u * 2), { boost: 1.8 }]; if (!A.g) { A.g = 1; H.motion.do('smile'); } return A.u > T + 3.2 ? this.done(H) : N.face(H, V.pos.x, V.pos.z);
    }, 36);
  }
  bitten(V, J, M) { this.set(V, 'bitten', (H, A, dt) => { this.kicks(H, dt); H.pin = 1; if (A.t < 1.1) { if (!A.b && H.speed > 3) { A.b = 1; this.hop(H); } return [5.4, H.yaw, { boost: 2 }]; } if (M.chase && A.t < 4) return [7, atan2(J.pos.x - H.pos.x, J.pos.z - H.pos.z), { boost: 1.6 }]; return A.t > (M.chase ? 6 : 4) ? this.done(H) : this.s.nature.face(H, J.pos.x, J.pos.z); }, 9); }
  /** the better grass is always where somebody else stands */
  shift(P, Q) {
    const s = R() < .5 ? 1 : -1, x = Q.pos.x, z = Q.pos.z, a = atan2(x - P.pos.x, z - P.pos.z) + s * .8, N = this.s.nature;
    this.set(P, 'shift', (H, A) => { H.pin = A.t < 3.4 ? .8 : 0; if (A.t > 14 || this.wanted(H)) return this.done(H); const q = N.go(H, x, z, .8, 1.15); if (q) return [min(q[0], 1.15), q[1]]; A.gz = 1; return [0, null]; }, 20); this.later(1.1, () => this.free(Q) && this.set(Q, 'shift', (H, A) => A.t > 3.4 ? this.done(H) : [1.7, a], 8)); this.later(1.6, () => this.say('shift', P, Q));
  }
  /** somebody lies there, or cannot walk: a friend stands by, first with its head up, then half asleep */
  guard(H, o) { const T = rr(26, 50), [x, z] = at(o, (at(o, 1, 0)[0] - H.pos.x) ** 2 + (at(o, 1, 0)[1] - H.pos.z) ** 2 < (at(o, -1, 0)[0] - H.pos.x) ** 2 + (at(o, -1, 0)[1] - H.pos.z) ** 2 ? 2.5 : -2.5, -.3); this.set(H, 'watch', (h, A, dt) => { const L = h.motion.life, q = !A.in && this.s.nature.go(h, x, z, .5, 1.3); if (this.wanted(h) || A.t > T + 18 || far(h.pos, o.pos) > 30) return this.done(h); if (q) return [min(q[0], 1.6), q[1]]; A.in = (A.in || 0) + dt; if (A.in < .1) this.say(o.lame ? 'hurt' : 'guard', h, o); L.alertW = A.in < 7 ? 1 : 0; L.at = A.in < 2 ? o.pos : null; if (A.in > 9) L.soft = max(L.soft, .6); if (o.lame && (A.n = (A.n ?? 3) - dt) < 0) { A.n = rr(9, 16); this.c.sound.nicker(.5 * this.v(h, 30)); } return A.in > T ? this.done(h) : [0, null]; }, T + 20); }
  /** shoulder to shoulder, tails to the wind, until it stops */
  huddle(L) { const W = wind.uWind.value, y = atan2(W.x, W.z), o = L[0], x0 = o.pos.x, z0 = o.pos.z; L.forEach((H, i) => { const e = (i % 2 ? 1 : -1) * 2 * ((i + 1) >> 1), x = x0 + cos(y) * e, z = z0 - sin(y) * e; this.set(H, 'rain', (h, A) => { if (this.c.weather.rain < .3 || this.wanted(h)) return this.done(h); const q = !A.in && A.t < 30 && this.s.nature.go(h, x, z, .4, 1.5); if (q) return [min(q[0], 2.2), q[1]]; if (!A.in) { A.in = 1; if (i === 1) this.say('rain', h, o); } const S = h.motion.life; S.soft = max(S.soft, .5); S.lowW = .25; return abs(wrap(y - h.yaw)) > .12 ? [0, y] : [0, null]; }, rr(70, 130)); }); }
  /** wild ones walk to the water, the first one first; they drink in turns and somebody always looks up */
  water(L) { let n = 0; L.forEach((H, i) => { const p = this.s.nature.water(H); if (!p) return; n++; this.set(H, 'water', (h, A, dt) => { const S = h.motion.life; A.gz = 0; if (A.t < i * 1.5) return [0, null]; if (!A.in) { const q = A.t < 50 && this.s.nature.go(h, p.x, p.z, .5, 1.4); if (q) return [min(q[0], 1.7), q[1]]; A.in = .01; } A.in += dt; const up = (A.in + i * 3) % 9 > 6.5; S.alertW = up ? 1 : 0; A.gz = A.in < 20 && !up ? 1 : 0; if (h.graze > .7 && (A.n = (A.n || 0) - dt) < 0) { A.n = 1.3; this.c.rings?.add(h.pos.x + sin(h.yaw) * 1.75, h.pos.z + cos(h.yaw) * 1.75, .25, .8, 1.2); } return A.in > 23 ? this.done(h) : up ? [0, null] : this.s.nature.face(h, p.wx, p.wz); }, 85); }); return n; }
  /** one of them got something. Called by ranch.js */
  fed(H) {
    const c = this.c, me = c.me(); if (c.mode() !== 'walk' || !this.ready('beg', 25)) return; const L = this.herd.filter(o => o !== H && o.tame && this.free(o) && !o.pen === !H.pen && far(o.pos, me) < 14 && (o.fed ?? 1) < .97).sort((a, b) => this.rank(b) - this.rank(a)).slice(0, 2); if (!L.length) return; this.say('beg', L[0], H);
    L.forEach((o, i) => this.later(.6 + i * .8, () => { if (!this.free(o)) return; const a = atan2(H.pos.x - me.x, H.pos.z - me.z) + (i ? -1.5 : 1.5); this.set(o, 'beg', (h, A) => { const m = c.me(), S = h.motion.life; S.at = { x: m.x, y: m.y + 1.2, z: m.z }; if (A.t > 11 || c.mode() !== 'walk' || h.comeT > 0) return this.done(h); const q = !A.in && this.s.nature.go(h, m.x + sin(a) * 2.5, m.z + cos(a) * 2.5, .5, 1.7); if (q) return q; if (!A.in) { A.in = 1; c.sound.nicker(.8); h.motion.do('nod'); } h.pin = i === 0 && L[1] && this.has(L[1], 'beg') && far(L[1].pos, h.pos) < 2.6 ? .8 : 0; return this.s.nature.face(h, m.x, m.z); }, 14); }));
  }
  // ---- what happens next ----
  update(dt) {
    const s = this.s, c = this.c, T = c.time(), me = c.me(), w = c.weather, herd = this.herd; if (this.old) { this.old = 0; const L = herd.filter(H => H.tame); for (const a of L) for (const b of L) if (a.id < b.id) this.mem[this.key(a, b)] = KNOWN; }
    for (const [H, A] of this.on) if (H.act !== A && H.task !== A) this.clean(H); if (!c.playing() || s.rest) { this.q.length = 0; return; }
    for (const q of this.q) q.t -= dt; if (this.q.some(q => q.t <= 0)) { const d = this.q.filter(q => q.t <= 0); this.q = this.q.filter(q => q.t > 0); for (const q of d) q.f(); }
    // one is frightened: a snake, or she ran at it
    for (const H of herd) { const k = H.flee > 0 ? 2 : H.bolt > 0 ? 1 : 0, o = this.was.get(H) || 0; if (k && !o && far(H.pos, me) < 90) this.alarm(k > 1 ? H.from : me, H, k > 1 ? .8 : .3); if (k) this.was.set(H, k); else if (o && !this.q.length) this.was.delete(H); }
    if (w.flash > .9 && !(this.fl > .9) && w.struck?.d < 520 && R() < .6) { const q = w.struck; this.later(.5, () => this.alarm({ x: me.x + q.x * 60, z: me.z + q.z * 60 }, null, .6)); } this.fl = w.flash; { const r = s.dogs.raid, k = r?.ph === 'rush'; if (k && !this.rush) this.alarm(r.T.k === 'her' ? me : r.T.p, null, .7); this.rush = k; }
    for (const H of herd) { const A = H.act; if (A?.k === 'drink' && !A.fol && A.p) { A.fol = 1; /* thirst is catching */ herd.filter(o => o.tame && o !== H && !o.pen && this.free(o) && far(o.pos, H.pos) < 18).sort((a, b) => this.rank(b) - this.rank(a)).slice(0, 2).forEach((o, i) => this.later(1.5 + i * 2.5, () => { const p = this.free(o) && s.nature.water(o); if (p) { o.drT = T + 220; s.nature.give(o, { k: 'drink', T: 50, fol: 1, ...p }); } })); } }
    if ((this.scan -= dt) > 0) return; this.scan = rr(3, 5); if (c.combo() || s.rides.run) return; const L = herd.filter(H => this.free(H) && H.speed < 1.6 && far(H.pos, me) < 80), rain = w.rain; if (L.length < 1) return;
    const quiet = T < this.rest || s.mates.G.some(G => G.P.some(P => P.k === 'horse')), busy = (a, b) => { this.rest = T + rr(a, b); s.mates.wait = max(s.mates.wait, 15); }; /* most of the day a horse eats */
    if (!quiet) for (const a of L) for (const b of L) if (a.id < b.id && !a.pen === !b.pen && far(a.pos, b.pos) < 18 && this.met(a, b) < KNOWN && this.ready('m' + this.key(a, b), 260)) { busy(50, 100); return this.meet(a, b); }
    const out = L.filter(H => !H.pen); if (rain > .55) { const q = out.filter(H => H.tame && far(H.pos, out[0].pos) < 26).sort((a, b) => this.rank(b) - this.rank(a)).slice(0, 5); if (q.length > 1 && this.ready('rain', 150)) this.huddle(q); return; }
    const down = herd.find(o => o.tame && !o.ridden && (o.lame || o.motion.life.lie > .95) && !o.act?.fam && o.act?.k !== 'stall' && far(o.pos, me) < 60); if (down && this.ready('guard', down.lame ? 90 : 150)) { const P = nature(down).pal, f = L.filter(H => H.tame && !H.pen === !down.pen && far(H.pos, down.pos) < 26).sort((a, b) => (b.id === P) - (a.id === P) || far(a.pos, down.pos) - far(b.pos, down.pos))[0]; if (f) return this.guard(f, down); }
    { const q = out.filter(H => H.wild && far(H.pos, me) > 14), a = q.length && pick(q); if (a && this.ready('water', 90)) { if (this.water(q.filter(H => far(H.pos, a.pos) < 24).sort((x, y) => this.rank(y) - this.rank(x)).slice(0, 4))) { this.cool.water = T + rr(200, 340); return; } } }
    if (w.night > .55 || quiet) return; this.runT -= 4 * (w.tod < .38 ? 1.7 : 1) * (1 + (w.gale || 0)); if (this.runT < 0) { for (const a of out) { const q = out.filter(H => far(H.pos, a.pos) < 22 && !H.saddle); if (q.length > 1 && this.open(a.pos.x, a.pos.z, 15) && q.every(H => far(H.pos, me) > (H.tame ? 4 : 14)) && this.run(q.slice(0, 6))) { this.runT = rr(300, 520); busy(90, 160); return; } } this.runT = 30; }
    const r = R(), J = pick(L), V = L.filter(o => o !== J && o.tame === J.tame && !o.pen === !J.pen && far(o.pos, J.pos) < 13); if (!V.length) return; const o = pick(V); if (r < .3 && ['cheeky', 'wild'].includes(nature(J).c) && !J.pen && (o.age ?? 3) > 1 && this.ready('prank', 260)) { busy(60, 120); return this.prank(J, o); } if (r < .55 && this.ready('shift', 120)) { busy(40, 80); const [P, Q] = this.rank(J) > this.rank(o) ? [J, o] : [o, J]; if (this.rank(P) - this.rank(Q) > .2) this.shift(P, Q); }
  }
  data() { const ids = new Set(this.herd.map(H => H.id)); return { m: Object.fromEntries(Object.entries(this.mem).filter(([k]) => k.split('-').every(i => ids.has(+i))).slice(0, 300)) }; }
  /** horses from an older save have known each other for a long time */
  load(d) { if (!d) { this.old = 1; return; } for (const k in d.m || {}) if (/^\d+-\d+$/.test(k)) this.mem[k] = min(KNOWN, max(0, d.m[k] | 0)); }
}
