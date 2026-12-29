// A tree that comes down is several hundred kilos looking for somewhere to lie. What stands in its way finds out: crates burst, fences
// go flat, other palms go with it. Whoever is alive hears the creak and steps aside, and it leans away from camp, garden and rock if it can.
import * as THREE from 'three';
import { height } from './island.js';
const V = THREE.Vector3, { sin, cos, tan, abs, min, max, atan2, hypot: hyp, PI } = Math, rr = (a, b) => a + Math.random() * (b - a), clamp = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep, UP = new V(0, 1, 0), Q = THREE.Quaternion;
export class Timber {
  constructor(s) { this.s = s; this.q1 = new Q(); }
  /** along the trunk and beside it, seen from the stump */
  at(o, d, p) { const x = p.x - o.x, z = p.z - o.z; return [x * d.x + z * d.z, x * d.z - z * d.x]; }
  /** which way it goes: as it was pushed, or as little to the side of that as it takes to miss what should stay whole */
  aim(o, d, H) {
    const s = this.s, bad = [], a0 = atan2(d.x, d.z), add = (x, z, r, w) => { if (hyp(x - o.x, z - o.z) < H + r) bad.push({ x, z, r, w }); }; for (const b of s.builds) add(b.x, b.z, b.id === 'fire' ? .7 : 1.5, 5); for (const p of s.farm.P) add(p.x, p.z, .5, 1.2); for (const b of s.stable.L) for (const x of [-4, 0, 4]) { const p = s.stable.at(b, x, 0); add(p.x, p.z, 2.6, 5); }
    for (const q of s.c.solids) if (q !== o && !q.tree && q.r > .5 && !s.cast.boxes.some(b => b.solid === q) && !q.fell?.cut) add(q.x, q.z, min(1.6, q.r), 2.5); if (!bad.length) return d;
    let b = 0, m = 1e9; for (let k = 0; k < 25; k++) { const v = (k % 2 ? 1 : -1) * ((k + 1) >> 1) * .15, e = new V(sin(a0 + v), 0, cos(a0 + v)); let c = abs(v) * .8 + (abs(v) > .95 ? .5 : 0); for (const q of bad) { const [h, l] = this.at(o, e, q); if (h > -.2 && h < H + q.r && abs(l) < q.r + (h > H * .75 ? 1.1 : .28)) c += q.w; } if (c < m - 1e-6) { m = c; b = v; } } return b ? new V(sin(a0 + b), 0, cos(a0 + b)) : d;
  }
  /** the first creak: everybody who stands under it gets out of there, and it is noted what cannot */
  start(f, run) {
    const s = this.s, c = s.c, { o, d, H } = f, L = f.hit = [], W = c.wild, side = new V(d.z, 0, -d.x), t0 = c.time(); f.run = run || { n: 0 }; f.run.n++; const under = (p, w) => { const [h, l] = this.at(o, d, p); return h > -.6 && h < H + 2.2 && abs(l) < w + (h > H * .75 ? 1.2 : 0) ? [h, l || .01] : null; }, flee = (p, l, k = 1.6) => ({ x: p.x - side.x * Math.sign(l) * k, z: p.z - side.z * Math.sign(l) * k });
    for (const A of c.herd()) { const u = !A.ridden && under(A.pos, 1.9); if (!u) continue; if (A.lead?.tie) s.leads.free(A.lead, true); if (A.act) s.nature.end(A); if (A.motion.life) A.motion.life.lieW = 0; A.graze = 0; A.goal = null; A.from = flee(A.pos, u[1]); A.flee = .75; c.bang?.(A.pos, 2.0 * A.size, A.pos); c.sound.snort(); }
    for (const l of [...s.leads.list]) if (l.tie && hyp(l.tie.x - o.x, l.tie.z - o.z) < 1) s.leads.free(l, true);
    for (const g of c.animals().goats) { const u = !g.dead && under(g.pos, 1.2); if (u) { g.fright = 1.5; g.from = flee(g.pos, u[1]); } } for (const b of s.hens.L) if (under(b.p, 1) && b !== s.hens.held) s.hens.panic(b.p.x - side.x * .3, b.p.z - side.z * .3, .8); for (const q of W.crabs) if (!q.off && under(q.p, .7)) q.dig = max(q.dig || 0, .06); for (const q of W.lizs) if (!q.held && under(q.p, .8)) { q.run = 1.2; q.wy = atan2(side.x, side.z); } for (const q of W.turts) if (under(q.p, 1)) q.shy = 1;
    for (const b of s.cast.boxes) { const u = under(b, .55); if (u) L.push({ h: u[0], y: b.y + .62, go: () => { b.h = b.need - 1; s.crack.blow(b); this.say('tcrate', 'That’s one way to open it.'); } }); }
    for (const q of s.tide.list) if (q.x !== undefined && !q.open) { const u = under(q, .55); if (u) L.push({ h: u[0], y: q.G.position.y + .55, go: () => { if (q.L.k === 'chest') { (q.box || q).shake = .28; return c.sound.thud(); } (q.box ??= null) || s.tide.blow(q); if (q.box && !q.open) { q.box.h = q.box.need - 1; s.tide.blow(q); } this.say('tcrate', 'That’s one way to open it.'); } }); }
    for (const q of s.ranch.segs) { const [ha, la] = this.at(o, d, q.a), [hb, lb] = this.at(o, d, q.b), k = clamp(la / ((la - lb) || 1e-6), 0, 1), h = ha + (hb - ha) * k, l = la + (lb - la) * k, w = h > H * .78 ? 1.0 : .22; if (h > .25 && h < H + .6 && abs(l) < w) L.push({ h, y: height(o.x + d.x * h, o.z + d.z * h) + 1.05, slow: .8, go: () => this.fence(q, d) }); }
    for (const b of s.builds) { const u = under(b, .7); if (u) L.push({ h: u[0], y: height(b.x, b.z) + (b.id === 'fire' ? .4 : 1.5), slow: .7, go: () => { c.sound.thud(); if (b.id === 'bell') s.toll(b, true); else if (b.id === 'fire') { if (b.fuel > 0) s.imp.spit(b, 30); } } }); }
    for (const q of c.solids) { const T = q.tree ?? q.fell; if (q === o || !T || T.cut) continue; const [h, l] = this.at(o, d, q); if (h < 1 || h > H + .2 || abs(l) > .85 + (h > H * .8 ? .8 : 0)) continue; L.push({ h, tree: q, l, y: 1e9, slow: .4, go: y => this.push(f, q, T, l, y) }); }
    f.t0 = t0;
  }
  say(k, t) { const s = this.s; if (s.flags[k]) return; s.flag(k); s.c.think(t, 2600); }
  /** a palm against a palm: hit high enough it goes too, otherwise it only shakes */
  push(f, q, T, l, y) {
    const s = this.s, c = s.c; s.shiver(q, T); c.sound.crack?.(.5); c.sound.rustle(); if (!(q.tree && !q.tree.rope && !T.kit && !f.whole && y > 2.0 && abs(l) < .85 && f.run.n < 5)) { if (T.ms?.length === 3) s.nutsDown(q, 2); s.leaves(q, T, 8); f.w *= 1.6; return; }
    const a = atan2(f.d.x, f.d.z) + Math.sign(-l || 1) * min(.4, abs(l) * .45) * -1 + rr(-.08, .08); s.fell(q, new V(sin(a), 0, cos(a)), f.run); if (f.run.n === 2) this.say('tdomino', 'I only meant the first one.'); if (f.run.n >= 3) s.deeds.hit('domino');
  }
  /** rails fly, the posts snap; the boards are still good */
  fence(q, d) {
    const s = this.s, c = s.c; if (!s.ranch.segs.includes(q)) return; const n = q.gate ? 2 : 1, x = (q.a.x + q.b.x) / 2, z = (q.a.z + q.b.z) / 2, y = height(x, z); for (const l of [...s.leads.list]) if (l.tie && (hyp(l.tie.x - q.a.x, l.tie.z - q.a.z) < .5 || hyp(l.tie.x - q.b.x, l.tie.z - q.b.z) < .5)) s.leads.free(l, true);
    s.ranch.drop(q); for (let i = 0; i < 9; i++) { const k = rr(.05, .95); s.crack.toss(q.a.x + (q.b.x - q.a.x) * k, y + rr(.3, 1), q.a.z + (q.b.z - q.a.z) * k, d.x * rr(.4, 2) + rr(-1.2, 1.2), rr(1.2, 3), d.z * rr(.4, 2) + rr(-1.2, 1.2), rr(.8, 1.5)); } c.sound.crack?.(.8); c.sound.burst(420, .3, .3, 'lowpass', .8, 90); c.fx.burst(x, y + .4, z, 14, true); s.dirty = true;
    const L = s.crack.pile(x + d.z * 1.1, z - d.x * 1.1, I => { for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(s.crack.planks.geometry, s.crack.planks.material); m.position.set(rr(-.05, .05), .02 + i * .028, i * .05 - .05); m.rotation.y = rr(-.35, .35); m.scale.x = 1.5; I.add(m); } }, n > 1 ? 'Take the boards' : 'Take the board', () => s.add('boards', n), 2.2, true); L.wood = 1; this.say('tfence', 'So much for that bit of fence.');
  }
  /** one frame of the fall; true once it lies still */
  fall(f, dt) {
    const s = this.s, c = s.c, { o, d, H } = f; f.t += dt; if (f.hold) { /* a horse is still pulling at the foot of it */ } else if (!f.down) {
      f.w += sin(f.a) * 2.6 * dt; f.a = min(f.end, f.a + f.w * dt); if (!f.air && f.a > .42) { f.air = 1; c.sound.burst(520, 1.0, .16, 'bandpass', .5, 1500); c.sound.crack?.(.35); }
      const y0 = f.P.position.y, k = tan(min(1.55, f.a)); for (const q of f.hit) { if (q.done) continue; const y = q.h / k; if (q.tree ? q.h / sin(f.a) < H + .25 : y0 + y - .15 < q.y || f.a >= f.end) { q.done = 1; f.w *= q.slow || .85; q.go(max(0, y)); } }
      if (c.mode() === 'walk') { const R = c.rider.pos, [h, l] = this.at(o, d, R); if (h > .7 && h < H + .6 && abs(l) < .75 && y0 + h / k < R.y + 2.3) { const g = (l < 0 ? -1 : 1) * 4.2 * dt; R.x += d.z * g; R.z -= d.x * g; c.rider.lkV = (c.rider.lkV || 0) + dt * 6; this.say('tclose', 'That was close.'); } }
      if (f.a >= f.end) { f.down = 1; f.t = 0; f.v = min(1, f.w / 2); this.land(f); }
    } else if (f.t > .85) return true;
    /* it jumps off the stump and comes to rest in front of it, and gives two small bounces */
    const e = f.down ? f.end - .040 * f.v * abs(sin(f.t * 9.2)) * Math.exp(-f.t * 5) : f.a, k = min(1, f.a / f.end), st = o.stump, q = st?.slip || 0; f.y0 ??= f.P.position.y; f.P.position.set(o.x + d.x * (q * ss(k, .30, 1) - (f.out || 0)), f.y0 + (st?.h || 0) * ss(k, 0, .22) * (1 - ss(k, .72, 1)), o.z + d.z * (q * ss(k, .30, 1) - (f.out || 0))); f.P.quaternion.setFromAxisAngle(f.ax, e).multiply(this.q1.setFromAxisAngle(UP, f.roll * k)); return false;
  }
  /** and there it is: a blow in the ground, dust or water all along it, leaves in the air */
  land(f) {
    const s = this.s, c = s.c, { o, d, H } = f, me = c.me(), [h, l] = this.at(o, d, me), far = hyp(l, max(0, -h, h - H)), near = clamp(1.25 - far / 26, 0, 1), big = f.whole ? .45 : 1, tip = new V(o.x + d.x * H * .92, 0, o.z + d.z * H * .92); tip.y = height(tip.x, tip.z); let wet = 0;
    for (let i = 0; i < 34; i++) { const q = rr(.3, 1) * H, w = i % 2 ? 1 : -1, x = o.x + d.x * q + d.z * w * .2, z = o.z + d.z * q - d.x * w * .2, S = c.surface(x, z); if (S.water > S.h + .04) { wet++; if (i % 3 === 0) { c.fx.splash(x, S.water, z, new V(d.z * w, 0, -d.x * w), 2.6, .9); c.rings?.add(x, z, .5, 1, 1.6); } continue; } c.fx.emit(x, S.h + .08, z, d.z * w * rr(.4, 2.2), rr(.2, 1.3), -d.x * w * rr(.4, 2.2), rr(.10, .22), rr(.8, 1.7), [.72, .66, .47], .30, .5, .9); }
    c.sound.burst(92, .9, .75 * near * big, 'lowpass', .6, 36); c.sound.burst(300, .22, .4 * near * big, 'lowpass', .8, 90); c.sound.rustle(); setTimeout(() => c.sound.rustle(), 130); if (wet > 6) c.sound.burst(900, .7, .4 * near, 'bandpass', .5, 300); c.jolt?.(.95 * near * big); c.input.rumble(.85 * near * big, 230); s.leaves({ x: tip.x, z: tip.z }, o.tree ?? o.fell, f.whole ? 10 : 22, tip.y + .8);
    s.imp.stir({ x: o.x + d.x * H * .5, y: tip.y + 1, z: o.z + d.z * H * .5 }, 2); s.imp.stir(tip, 2.4); for (const q of [...(s.nuts || [])]) { const [a, b] = this.at(o, d, q); if (a > .5 && a < H && abs(b) < 1.1) { s.nuts.splice(s.nuts.indexOf(q), 1); const g = b < 0 ? -1 : 1; s.toss.kick(q, new V(d.z * g * rr(1, 2.2), rr(1.4, 2.6), -d.x * g * rr(1, 2.2))); } }
  }
}
