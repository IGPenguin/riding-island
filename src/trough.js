// A trough and a hay rack: loose horses, in a pen or on a pasture, walk up by themselves when they are thirsty or hungry, one place for each, and really get their noses down into it.
// Rain fills the trough, or her bucket; the rack takes grass. Who goes first, and who would rather wait, depends on who they are.
import * as THREE from 'three';
import { height } from './island.js';
import { nature } from './nature.js';
import { bodyOf } from './body.js';
import { level } from './bond.js';
import { trough, pool, rack, load, TR, HR } from './yardwood.js';
import { at, to } from './yards.js';
const { sin, cos, min, max, abs, hypot, atan2, sqrt } = Math, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), wrap = a => atan2(sin(a), cos(a)), damp = THREE.MathUtils.damp;
/** two on each side, not quite opposite each other; they need 1.7 metres from middle to middle. How far one of them walks for it, how much grass the rack takes */
const SPOTS = [[-1.0, 1], [1.0, -1], [.72, 1], [-.72, -1]], REACH = 45, CAP = 12, FEED = .25, THIRST = .35, HUNGER = .72;
/** who goes first. Foals come with their mothers and stand at the end of the line */
const RANK = { proud: 5, wild: 4, dreamy: 3, cheeky: 3, sweet: 2, shy: 1 }, rank = H => H.age < 3 ? 0 : RANK[nature(H).c] || 2;
export class Feeders {
  constructor(y) { this.y = y; this.s = y.s; this.c = y.c; this.tk = 0; this.said = {}; this.touched = new Set(); this.v = new THREE.Vector3(); this.o = {}; }
  // ---- the two of them ----
  build(b, G, g, pale) {
    const T = b.id === 'trough'; b.fill = 0; b.who = [null, null, null, null]; for (const m of T ? trough(g) : rack(g)) G.add(m);
    if (T) { b.W = new THREE.Mesh(pool(), this.wm ??= new THREE.MeshStandardMaterial({ color: '#31454a', roughness: .08, metalness: .1, transparent: true, opacity: .92 })); b.W.receiveShadow = true; b.W.visible = false; G.add(b.W); b.ring = new THREE.Mesh(this.rg ??= new THREE.RingGeometry(.86, 1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#cfe0e0', transparent: true, opacity: 0, depthWrite: false })); b.ring.visible = false; G.add(b.ring); b.rt = 9; } else { b.H = load(); b.H.position.y = HR.X + .04; b.H.visible = false; G.add(b.H); }
    if (pale) return; for (let i = -3; i <= 3; i++) this.y.solid(b, i * .36, 0, .19);
  }
  up(b) { return b.id === 'trough' ? this.c.weather.rain > .3 ? 'And it’s filling up already.' : this.s.bucket.cups ? 'Watertight, nearly. My bucket goes first.' : 'Watertight, nearly. Now it has to rain, or I carry.' : this.s.items.grass > 0 ? 'Dinner, off the ground. In goes the grass.' : 'Dinner, off the ground. As soon as I’ve cut some grass.'; }
  /** how high the water stands, or the hay lies, above the foot of it */
  top(b) { return b.id === 'trough' ? TR.FLOOR + .03 + b.fill * (TR.RIM - TR.FLOOR - .06) : HR.X + .04 + .455 * (.30 + .70 * sqrt(b.fill)); }
  show(b) { if (b.id === 'trough') { const y = this.top(b); b.W.visible = b.fill > .015; b.W.position.y = y; b.W.scale.set(TR.L * 2 - .15, 1, 2 * (.155 + (y - TR.FLOOR) * .20)); } else { b.H.visible = b.fill > .02; const k = sqrt(b.fill); b.H.scale.set(.80 + .20 * k, .30 + .70 * k, .45 + .55 * k); } b.shown = b.fill; }
  data(b) { return +b.fill.toFixed(3); }
  load(b, v) { b.fill = min(1, max(0, +v || 0)); }
  // ---- what she can do ----
  actions(b, near, R) {
    const s = this.s, p = to(b, R, this.o), x = min(1, max(-1, p.x)), q = at(b, x, 0); if (b.id === 'trough') { if (b.fill < .92 && s.bucket.cups && !s.bucket.on) near(q.x, q.z, 1.9, 'Fill the trough', () => s.bucket.pour(q, () => { b.fill = 1; s.dirty = true; this.say('pour', s.bucket.cups ? 'Full, and there’s some left for the next one.' : 'Full. And now my bucket isn’t.'); })); return; }
    if (b.fill < .92 && s.got('grass') > 0) near(q.x, q.z, 1.9, 'Fill the hay rack', () => { s.busy = .5; s.hands.take(q.x, height(q.x, q.z) + .75, q.z, () => { const w = min(s.got('grass'), Math.ceil((1 - b.fill) * CAP)); s.bring('grass', w); const n = min(s.items.grass || 0, w); if (n < 1) return; s.items.grass -= n; b.fill = min(1, b.fill + n / CAP); s.dirty = true; this.c.sound.rustle(); this.tk = 0; }, 'give'); });
  }
  say(k, t, ms = 3400) { if (this.s.flags['feed_' + k]) return; this.s.flag('feed_' + k); this.c.toast(t, ms); }
  // ---- who comes ----
  wants(H, b) { return b.id === 'trough' ? bodyOf(H).d : 1 - (H.fed ?? 1); }
  needs(H, b) { return b.id === 'trough' ? bodyOf(H).d > THIRST : (H.fed ?? 1) < HUNGER; }
  free(H) { return this.s.nature.free(H) && !(H.arrived > 0) && H.age >= 1 && H.ward !== 1; }
  /** a place where this horse can stand: on its own side of every fence, and nothing in the way */
  place(b, H) {
    const c = this.c, back = this.reach(H), side = to(b, H.pos, this.o).z; let best = null, m = 1e9; SPOTS.forEach(([x, e], i) => {
      const o = b.who[i]; if (o && o !== H) return; const p = at(b, x, e * back), d = hypot(p.x - H.pos.x, p.z - H.pos.z); if (this.s.ranch.pen(p) !== (H.pen || 0) || abs(height(p.x, p.z) - height(b.x, b.z)) > .55) return; for (const q of c.solids) if (q.yard !== b && abs(q.x - p.x) < 3 && q.r > 0 && hypot(q.x - p.x, q.z - p.z) < q.r + .55) return;
      let w = side * e < .5 ? abs(this.o.x - (x > 0 ? 3.1 : -3.1)) + abs(side) + 4 : d; /* the way round */ if (rank(H) < 2) for (const h of b.who) if (h && h !== H) w += 6 / max(.5, hypot(h.pos.x - p.x, h.pos.z - p.z)); if (w < m) { m = w; best = { i, x: p.x, z: p.z, e }; } }); return best;
  }
  /** from its middle to its lips, when the head is as far down as this */
  reach(H) { return 1.34 * H.size + .06; }
  /** the ones that need it, and whoever likes company at the water. The first in rank sets off first */
  call(b) {
    const s = this.s, pen = s.ranch.pen(b); if (b.fill < .04) return; const L = s.nature.herd.filter(H => (H.pen || 0) === pen && hypot(H.pos.x - b.x, H.pos.z - b.z) < REACH && this.free(H)); let any = L.filter(H => this.needs(H, b)); if (!any.length) return; if (b.id === 'trough') any = [...any, ...L.filter(H => !any.includes(H) && bodyOf(H).d > .2 && hypot(H.pos.x - b.x, H.pos.z - b.z) < 14)];
    let n = 0; for (const H of any.sort((p, q) => rank(q) - rank(p))) { if (H.fedAt > this.c.time()) continue; const p = this.place(b, H); if (!p) { this.crowd(b, H); continue; } b.who[p.i] = H; s.nature.give(H, this.act(b, H, p, n++ * 1.8)); }
  }
  /** all places taken: somebody further down the line gives way to one that will not wait */
  crowd(b, H) { if (rank(H) < 4) return; const o = b.who.filter(q => q?.act?.yard === b && q.act.p > 0 && rank(q) < rank(H) - 1).sort((p, q) => rank(p) - rank(q))[0]; if (!o) return; o.act.off = 1; o.fedAt = this.c.time() + 25; H.pin = 1; }
  act(b, H, q, wait) { return { k: 'own', T: 80, far: 1, yard: b, i: q.i, x: q.x, z: q.z, e: q.e, wait, f: (H, A, dt) => this.drive(H, A, dt) }; }
  lips(H) { const m = H.motion, B = H.bone('Head'); B.updateWorldMatrix(true, false); return this.v.set(0, m.lip[0], m.lip[1]).applyMatrix4(B.matrixWorld); }
  /** walks up, faces it, puts its head down, and moves half a step until the lips are over the middle */
  drive(H, A, dt) {
    const s = this.s, N = s.nature, L = H.motion.life, b = A.yard, T = b.id === 'trough', c = this.c, mouth = at(b, SPOTS[A.i][0], A.e * .07, spot3), face = A.p ? atan2(mouth.x - H.pos.x, mouth.z - H.pos.z) : b.yaw + (A.e > 0 ? Math.PI : 0); this.touched.add(H); if (!s.builds.includes(b) || A.off && !A.p) { this.leave(H, A); return [0, null]; }
    if (A.wait > 0) { A.wait -= dt; return [0, null]; } const p = to(b, H.pos, this.o), px = p.x, pz = p.z, sx = SPOTS[A.i][0], out = A.e * (this.reach(H) + 1.5);
    if (!A.p) { /* round the end of it to its own side, then straight in */ if (A.t > 34) { H.fedAt = c.time() + 30; this.leave(H, A); return [0, null]; } A.thru = 0; const E = sx > 0 ? 1 : -1, busy = e => b.who.some(q => q && q !== H && q.act?.yard === b && q.act.e === e && q.act.p > 0), to_ = (x, z) => { const q = at(b, x, z, spot2); return N.go(H, q.x, q.z, .4, 1.6) || [.8, atan2(q.x - H.pos.x, q.z - H.pos.z)]; };
      if (pz * A.e < .9) { if (px * E < 2.5) return to_(E * 3.1, busy(-A.e) ? -A.e * max(4.4, abs(pz)) : pz); return to_(E * 3.1, out); } if (!A.r && px * E < 0 && pz * A.e < 4.2 && busy(A.e)) return to_(px, A.e * 4.8); /* behind whoever drinks already, and round the end where its own place is */ if (!A.r) { const q = at(b, sx, out, spot2), w = N.go(H, q.x, q.z, .55, A.eager ? 2.4 : 1.6); if (w) return w; A.r = 1; } A.thru = 1; A.o = null; const w = N.go(H, A.x, A.z, .12, 1.1); if (w) return [min(w[0], .9), abs(wrap(face - w[1])) < .9 ? face + wrap(w[1] - face) * .8 : w[1]]; A.p = 1; A.u = 0; A.v = 0; A.sip = 0; }
    const d = wrap(face - H.yaw); if (abs(d) > .07 && A.u < 3) { A.u += dt; return [0, face]; }
    A.v += dt; const calm = nature(H).c, near = H.pos.distanceTo(c.me()), low = H.graze > .72; L.rest = 0; if (L.act) L.act.end = 1;
    const g = at(b, sx, 0, spot2), up = height(b.x, b.z) + this.top(b) - height(g.x, g.z); A.want = max(0, up - (T ? .015 : .03) + (A.ly || 0)); L.lift = damp(L.lift || 0, A.want, 5, dt); if (T) { L.upG = 0; L.upT = 2; } 
    if (A.off || A.done || b.fill < .02) { A.gz = 0; if (T && low && !A.drip) { A.drip = 1; const l = this.lips(H); for (let i = 0; i < 7; i++) c.fx.drop(l.x + rr(-.05, .05), l.y, l.z + rr(-.05, .05), rr(-.1, .1), 0, rr(-.1, .1), rr(.006, .012), .7, .8); } if (H.graze > .15) return [0, null]; if ((A.b = (A.b || 0) + dt) < 1.6) { H.bk = .5; return [0, null]; } this.leave(H, A); return [0, null]; }
    /* head up between two long draughts, looking about; the shy one looks oftener */ const cyc = T ? { dreamy: 13, shy: 5.5, wild: 6 }[calm] || 8.5 : 1e9; A.gz = A.v < 1e8 && (A.sip % (cyc + 2.4)) < cyc ? 1 : 0; A.sip += dt; if (!low) { if (T && A.gz === 0 && !A.dr) { A.dr = 1; const l = this.lips(H); for (let i = 0; i < 4; i++) c.fx.drop(l.x, l.y, l.z, rr(-.1, .1), 0, rr(-.1, .1), rr(.006, .011), .8, .8); } return [0, null]; } A.dr = 0; L.lt = 1; L.wantY = 0; L.see = false; /* eyes on its plate */
    let mv = null; if (H.root.visible && near < 60) { const n = this.lips(H), y = n.y - height(b.x, b.z) - this.top(b) + (T ? .015 : .03), l = to(b, n, this.o), gap = l.z * A.e - .07; if (H.graze > .97 && L.up < .05) A.ly = max(-.12, min(.12, (A.ly || 0) - y * dt * 1.2)); /* every head is a little different */ A.lost = abs(gap) > (A.adj > 0 ? .3 : .2) || abs(l.x - sx) > .42 ? (A.lost || 0) + dt : 0; if (A.lost > (A.adj > 0 ? 2 : .5)) A.done = 1; /* pushed aside: again in a moment */ A.adj = (A.adj ?? 5) - dt; if (abs(gap) > (A.adj > 0 ? .035 : .10)) { if (gap < 0) H.bk = min(.35, .08 - gap); else mv = [min(.4, .1 + gap), face]; } if (abs(gap) > .16 && !A.eat) return mv || [0, null]; } A.eat = 1;
    if ((A.k2 || 0) < 2) for (const o of b.who) if (o && o !== H && o.act?.yard === b && rank(o) > rank(H) && rank(o) > 3 && o.pos.distanceTo(H.pos) < 2) o.pin = max(o.pin || 0, .4); /* a look from the lady next door */
    if (T) { const B = bodyOf(H); B.d = max(0, B.d - dt / 14); b.fill = max(0, b.fill - dt * .014); H.wind = min(1, (H.wind ?? 1) + dt / 6); if ((A.n = (A.n || 0) - dt) < 0) { A.n = rr(.75, 1); const l = to(b, this.lips(H), this.o); b.ring.position.set(l.x, this.top(b) + .004, l.z); b.rt = 0; if (near < 14) c.sound.burst(rr(560, 680), .12, .06 * max(.2, 1 - near / 15), 'bandpass', 2, 380); } } else { H.fed = min(1, H.fed + dt / 32); b.fill = max(0, b.fill - dt / 32 / FEED / CAP); if ((A.n = (A.n || 0) - dt) < 0) { A.n = rr(2.2, 3.6); if (near < 11) c.sound.munch(); } }
    H.happy = max(H.happy || 0, 12); s.dirty = true; A.k2 = (A.k2 || 0) + dt; if (A.k2 > 2.5 && near < 16 && !A.s) { A.s = 1; this.remark(H, T); } if (T ? A.k2 > 5 && bodyOf(H).d < .02 : A.k2 > 6 && H.fed > .985) { A.done = 1; if (level(H) > 0) N.kind(H, .05); if (T && calm === 'cheeky' && b.fill > .2) this.splash(H, b); } if (A.t > 74) A.done = 1; return mv || [0, null];
  }
  /** the first time, and then now and then */
  remark(H, T) { const k = T ? 'drank' : 'ate', s = this.s; if (!s.flags['feed_' + k]) return this.say(k, T ? `${H.name} found the trough. It sounds like a drain.` : `${H.name} found the hay. Nobody else is to have any.`); }
  splash(H, b) { const c = this.c; H.motion.do('nudge', { len: 1.3 }); const l = at(b, 0, 0), y = height(b.x, b.z) + this.top(b); for (let i = 0; i < 26; i++) { const p = at(b, rr(-.4, .4) + to(b, H.pos, this.o).x, rr(-.1, .1), l); c.fx.drop(p.x, y, p.z, rr(-1, 1), rr(1, 2.4), rr(-1, 1), rr(.008, .016), .9, .85); } b.fill = max(0, b.fill - .03); if (H.pos.distanceTo(c.me()) < 16) { c.sound.burst(900, .3, .14, 'bandpass', .8, 420); this.say('splash', `${H.name} washes the trough. From the inside.`); } }
  leave(H, A) { const b = A.yard, i = b.who.indexOf(H); if (i >= 0) b.who[i] = null; const was = H.spot; H.fedAt = max(H.fedAt || 0, this.c.time() + 12); this.s.nature.end(H); if (was && !H.pen) H.spot = was; /* the pasture is where it was before */ }
  // ---- every frame ----
  update(dt) {
    const s = this.s, c = this.c, w = c.weather; for (const H of this.touched) { if (H.act?.yard) continue; const L = H.motion.life; L.lift = H.graze < .06 ? 0 : damp(L.lift || 0, 0, 5, dt); if (L.lift < .004) { L.lift = 0; this.touched.delete(H); } }
    for (const b of s.builds) { if (b.id !== 'trough' && b.id !== 'hayrack' || !b.who) continue; if (b.id === 'trough') { if (w.rain > .1 && b.fill < 1) b.fill = min(1, b.fill + dt * w.rain / 260); if (b.rt < 1.4) { b.rt += dt; const k = b.rt / 1.4; b.ring.visible = k < 1 && b.fill > .05; b.ring.scale.set(.05 + .13 * k, 1, .05 + .13 * k); b.ring.material.opacity = .30 * (1 - k); } } if (abs(b.fill - (b.shown ?? -1)) > .002) this.show(b); }
    if ((this.tk -= dt) > 0 || !c.playing() || s.rest) return; this.tk = 1.4; for (const b of s.builds) { if (!b.who) continue; for (let i = 0; i < 4; i++) if (b.who[i] && b.who[i].act?.yard !== b) b.who[i] = null; this.call(b); }
  }
  idea(m) {
    const s = this.s, L = s.nature.herd.filter(H => H.pen && hypot(H.pos.x - m.x, H.pos.z - m.z) < 14); const dry = L.find(H => bodyOf(H).d > .5); if (dry && !this.has('trough', dry)) return ['trough', `${dry.name} is thirsty, and the pond is on the other side of the fence. A trough would do.`]; const thin = L.find(H => H.fed < .40 && !H.turf); if (thin && !this.has('hayrack', thin)) return ['hayrack', `${thin.name} has eaten this pen down to the sand. A rack, and some grass in it.`]; return null;
  }
  has(id, H) { return this.y.of(id).some(b => (this.s.ranch.pen(b) || 0) === (H.pen || 0) && hypot(b.x - H.pos.x, b.z - H.pos.z) < REACH); }
  /** oxen in the same pen have their share, and remember who keeps it filled */
  cattle(b, T, pen) { const s = this.s; if (pen) for (const o of s.cattle?.mine || []) { if (b.fill < .06 || s.ranch.pen(o.pos) !== pen || hypot(o.pos.x - b.x, o.pos.z - b.z) > REACH) continue; b.fill = max(0, b.fill - .05); if (!s.cattle.tame(o)) o.trust = min(.98, (o.trust || 0) + .03); } }
  /** while she sleeps they come and go; rain falls or it does not */
  night(rain) {
    const s = this.s; for (const b of s.builds) { if (b.id !== 'trough' && b.id !== 'hayrack' || !b.who) continue; const T = b.id === 'trough', pen = s.ranch.pen(b); if (T && rain > .3) b.fill = min(1, b.fill + .5); for (const H of s.nature.herd) { if (H.lead || H.act?.k === 'stall' || (H.pen || 0) !== pen || hypot(H.pos.x - b.x, H.pos.z - b.z) > REACH || b.fill < .05) continue; if (T) { bodyOf(H).d = 0; b.fill = max(0, b.fill - .08); } else if (!H.turf || H.fed < .85) { H.fed = 1; b.fill = max(0, b.fill - .12); } } this.cattle(b, T, pen); }
  }
}
const spot2 = {}, spot3 = {};
