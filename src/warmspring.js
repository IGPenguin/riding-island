// A warm spring at the foot of the mountain. It opens once the mountain has had everything it wanted, and it is the best place on the island for tired legs:
// hers, and those of every horse that comes in after her. Somebody had put a bench there long ago. What it looks like is in springbed.js.
import * as THREE from 'three';
import { height, offshore, fresh, CONE } from './island.js';
import { pathAt, reserved } from './shade.js';
import { dice } from './rock.js';
import { wipe } from './landpack.js';
import { bodyOf } from './body.js';
import { SpringBed, SEAT, WAYS, shore } from './springbed.js';
const { sin, cos, min, max, abs, PI, hypot, atan2, random } = Math, rr = (a, b) => a + random() * (b - a), wrap = a => atan2(sin(a), cos(a)), ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, LONG = 14;
/** where a horse stands in it: direction, distance from the middle */
const STANDS = WAYS.map(a => [a, 1.15]);
export class WarmSpring {
  constructor(s) { this.s = s; this.at = null; this.on = null; this.tk = 0; this.st = 0; this.done = {}; }
  get c() { return this.s.c; }
  get opened() { return !!this.s.flags.warmspring; }
  /** level ground close under the mountain, nothing big on it. The same place for everybody */
  find() {
    const q = dice(4177), S = this.c.solids; let best = null, b = 1e9; for (let i = 0; i < 1400; i++) { const a = q() * 2 * PI, d = q.r(CONE.R + 8, CONE.R + 90), x = cos(a) * d, z = sin(a) * d; if (offshore(x, z) > -26 || fresh(x, z) < 14 || pathAt(x, z) > .02 || reserved(x, z, 6)) continue; let lo = 1e9, hi = -1e9; for (let k = 0; k < 10; k++) { const h = height(x + cos(k * .628) * 4.4, z + sin(k * .628) * 4.4); lo = min(lo, h); hi = max(hi, h); } const w = (hi - lo) * 60 + (d - CONE.R); if (w < b && hi - lo < .9 && !S.some(o => o.r > 0 && hypot(o.x - x, o.z - z) < o.r + 6.5)) { b = w; best = [x, z]; } } return best;
  }
  place() { if (this.at) return this.at; const p = this.s.flags.springat || this.find(); if (!p) return null; this.s.flags.springat = p.map(v => +v.toFixed(2)); return this.at = { x: p[0], z: p[1], y: height(p[0], p[1]), a: atan2(p[0], p[1]) /* away from the mountain */ }; }
  open() { const s = this.s; if (this.opened) return; s.flag('warmspring'); s.flags.warmspring = 1; this.build(); s.wishes.task('vol_spring'); const P = this.at; if (P) s.pointer.at('spring', P.x, P.z, { up: 1.5, r: 7, T: 300 }); s.save(); }
  build() {
    const P = this.place(); if (!P || this.G) return; const s = this.s, c = s.c, B = this.B = new SpringBed(P), G = this.G = new THREE.Group(), D = this.D = B.dress(); D.position.set(P.x, P.y, P.z); D.rotation.y = P.a; let top = s.group; while (top.parent) top = top.parent; const E = B.dig(top), W = B.pools(), S = B.steam(); for (const o of [W, S]) o.position.set(P.x, P.y, P.z); if (E) G.add(E); G.add(W, S, D); s.group.add(G);
    wipe((x, z, r) => { const [u, v] = B.local(x, z); return hypot(u, v) < 8 && (B.edge(u, v) < .5 + r * .4 || B.bowls.some(b => hypot(u - b.u, v - b.v) < b.R + .2 + r * .4) || hypot(u - B.seat[0], v - B.seat[1]) < 1 + r * .4); }); for (let u = -6; u <= 6; u += .5) for (let v = -6; v <= 6; v += .5) { const h = B.grass(u, v); if (B.edge(u, v) < -.75 || B.edge(u, v) < 2.5 && h - B.shape(u, v, h) > .09 || B.bowls.some(b => hypot(u - b.u, v - b.v) < .3)) c.mow?.(...B.world(u, v)); }
    s.salt?.strew(B); for (const [u, v, r] of B.solid) { const [x, z] = B.world(u, v); c.solids.push({ x, z, r, h: r * 1.2 }); }
  }
  /** how high the water stands here, or null (main.js) */
  pool(x, z) { const P = this.B && this.at; return P && abs(x - P.x) < 5 && abs(z - P.z) < 5 ? this.B.water(x, z) : null; }
  spot(a, r) { const P = this.at; return { x: P.x + sin(P.a + a) * r, z: P.z + cos(P.a + a) * r }; }
  // ---- a bath ----
  actions(near, R) {
    const P = this.B && this.at; if (!P || hypot(R.x - P.x, R.z - P.z) > 8) return; const [u, v] = this.B.local(R.x, R.z), e = this.B.edge(u, v); if (e < 1.5) { near(P.x, P.z, 6, 'Sit down in the water', () => this.start()); const B = this.s.bucket, q = this.s.lastNear?.(); if (q && B.up && B.level < .95) q.d += 6; /* an empty bucket in her hand comes first */ } const [x, z] = this.B.world(...this.B.seat); near(x, z, 1.7, 'Read the page', () => this.page());
  }
  page() { const s = this.s; s.flag('springpage'); s.lore.letter('To whoever he lets in', 'He gives back, if one waits. It took him a very long time, and he still will not say it. There is a garden gate standing open down here, if you look at it the right way. Bring the mare. Her legs like it too. And leave him an apple now and then. It was never about the apple.', 'The last one, in somebody else’s hand'); document.querySelector('#page .sig').textContent = 'Eva'; }
  start() {
    const s = this.s, c = this.c; if (c.mode() !== 'walk') return; const p = this.spot(SEAT, shore(SEAT) - .30); this.on = { t: 0, x: p.x, z: p.z, yaw: this.at.a, soak: 0 }; s.busy = .8; c.sound.burst(600, .6, .14, 'bandpass', 1.1, 260); if (!s.flags.bath1) { s.flag('bath1'); c.toast('Boots and all. I don’t care. Oh, that’s good.', 3800); } if (c.weather.night > .25 && !this.lit) { this.lit = 1; c.sound.burst(2400, .12, .05, 'bandpass', 3); } this.call();
  }
  action() { return { d: 0, label: 'Get out', run: () => this.out() }; }
  out() { const o = this.on; if (!o) return; this.on = null; const s = this.s; s.busy = .5; this.c.sound.burst(700, .5, .14, 'bandpass', 1, 300); for (const H_ of this.c.herd()) if (H_.act?.spring) H_.act.T = min(H_.act.T, H_.act.t + 20); }
  /** every horse of hers near by that has nothing better to do comes in as well */
  call() { const s = this.s, P = this.at; let n = 0, free; for (const H_ of this.c.herd().filter(q => q.tame && (q.age ?? 3) >= 1 && !q.pen && s.nature.free(q) && hypot(q.pos.x - P.x, q.pos.z - P.z) < 28).sort((a, b) => a.pos.distanceTo(P) - b.pos.distanceTo(P)).slice(0, this.s.wildbath?.ways().length ?? 2)) { const way = atan2(H_.pos.x - P.x, H_.pos.z - P.z) - P.a; if (!n) { const W = s.wildbath?.ways() ?? WAYS; free = STANDS.filter(q => W.includes(q[0])).sort((p, q) => abs(wrap(p[0] - way)) - abs(wrap(q[0] - way))); } const [a, r] = free[n++], p = this.spot(a, r), f = this.spot(a, shore(a) + 1.5), w = 2 + n * 2.5; s.nature.give(H_, { k: 'own', T: 70, far: 1, spring: a, f: (h, A, dt) => { if (A.t < w) return [0, null]; if (!A.p) { const q = s.nature.go(h, f.x, f.z, .7, 1.9); if (q) return q; A.p = 1; } if (A.p === 1) { const q = s.nature.go(h, p.x, p.z, .35, .9); if (q && (A.u = (A.u || 0) + dt) < 12) return q; if (q && this.pool(h.pos.x, h.pos.z) === null) { A.T = 0; return [0, null]; } A.p = 2; h.motion.do('nod'); this.c.sound.snort(); if (!s.flags.bathhorse) { s.flag('bathhorse'); this.c.toast(`${h.name} puts one hoof in. Then all the others. Then it sighs.`, 3800); } } if (A.t > A.T - 17) { const q = s.nature.go(h, f.x, f.z, .8, 1.3); if (!q) A.T = 0; return q || [0, null]; } /* and out again on its own feet */ const L = h.motion.life; L.soft = max(L.soft || 0, .7); L.nap = A.t > 20 ? .6 : 0; return [0, null]; } }); } }
  /** she sits on the ledge with her back to the bank, arms along the edge, legs out in front of her, and lets them float a little */
  pose(R, v, palm) {
    const o = this.on, k = ss(0, 1.2, o.t), w = sin(o.t * .7), b = sin(o.t * 1.5); R.crouch(.80 * k, -.20 * k, .02 * k); R.torso.rotation.x -= .10 * k + .008 * b * k; R.head.rotation.x += .16 * k - .03 * w * k; R.head.rotation.y += .22 * sin(o.t * .23) * k; R.smile = 1.5;
    if (k > .45) for (const i of [0, 1]) { const e = i ? 1 : -1, s = sin(o.t * .8 + i * 2.4); R.foot(i, v(e * (.13 + .02 * s), -.05 + .03 * s, .74 - i * .05), v(e * .25, 1, .5), -.55 + .10 * s, e * .15); } R.root.updateMatrixWorld(true);
    if (k > .5) for (const i of [0, 1]) { const e = i ? 1 : -1, C = cos(R.yaw), N = sin(R.yaw), y = height(R.pos.x + e * .5 * C - .39 * N, R.pos.z - e * .5 * N - .39 * C) - R.pos.y; R.hold(i, v(e * .50, min(.55, max(.3, y - .02)), -.39), palm(i, v(0, -1, 0), v(e * .75, 0, .6)), 'relax', v(e * .5, -.2, -1)); }
  }
  ease(H_, dt) {
    const s = this.s, b = bodyOf(H_), d = s.diary.page.n; b.s = max(0, b.s - dt / 25); b.hot = max(0, b.hot - dt / 20); b.m = max(0, b.m - dt / 15); H_.dirt = max(0, (H_.dirt || 0) - dt / 30); H_.happy = max(H_.happy || 0, 60); const a = s.healer.ails.A.get(H_.id); if (a?.l && a.k > 0) { a.k = max(0, a.k - dt / 45); if (a.k <= .05) { a.l = 0; a.w = 0; a.k = 0; s.healer.ails.say('NAME puts that leg down, and leaves it there. All of it.', H_); } s.dirty = true; }
    if (this.done[H_.id] !== d && (H_.soak = (H_.soak || 0) + dt) > 15) { this.done[H_.id] = d; H_.soak = 0; s.bond.add(H_, 4, 'spring', 200); s.nature.show(H_, 'heart'); }
  }
  update(dt) {
    if (!this.G) { if (this.opened && this.c.playing()) this.build(); return; } const s = this.s, c = this.c, P = this.at, me = c.me(), d = hypot(me.x - P.x, me.z - P.z); this.G.visible = d < 260; this.D.visible = d < 120; if (d > 120) return;
    if (d < 30 && (this.st -= dt) < 0) { this.st = rr(.25, .9); const a = rr(0, 6.28), r = shore(a) * .8 * Math.sqrt(random()), q = this.spot(a, r); for (let i = 0; i < 4; i++) c.fx.emit(q.x + rr(-.05, .05), P.y + this.B.W + .01, q.z + rr(-.05, .05), rr(-.12, .12), rr(.3, .7), rr(-.12, .12), rr(.006, .012), .3, [.80, .88, .86], .6, 6); } /* it bubbles here and there */
    if (this.lit && c.weather.night < .1) this.lit = 0; this.B.flame.visible = !!this.lit; if (this.lit && d < 40) this.B.lights.forEach(([x, z, y], i) => i % 2 || s.lights.add(x, y, z, .45));
    const E = c.wild?.eden; if (E) { E.home ??= E.p.clone(); const f = d < 110; if (f !== this.sn) { this.sn = f; const [x, z] = this.B.world(...this.B.warm); f ? E.p.set(x, P.y + this.B.warmY, z) : E.p.copy(E.home); } } /* the polite one lies where it is warm */
    for (const H_ of c.herd()) if (H_.tame && this.pool(H_.pos.x, H_.pos.z) !== null) this.ease(H_, dt);
    const o = this.on; if (!o) return; if (c.mode() !== 'walk' || s.rest) { this.on = null; return; } const V = s.vitals; if (V.lying || V.dying || V.hp < (o.hp ?? 0) - .01 || s.dogs.raid?.ph === 'rush' || c.input.jumpNow) return this.out(); o.hp = V.hp; o.t += dt; const R = c.rider, e = min(1, dt * 3); R.pos.x += (o.x - R.pos.x) * e; R.pos.z += (o.z - R.pos.z) * e; R.yaw += wrap(o.yaw - R.yaw) * e; R.speed = 0; s.sting = 0; s.vitals.hp = min(1, s.vitals.hp + dt * .05); s.food = max(s.food, .12);
    if (o.t > 2 && (o.soak += dt) > LONG && !o.d) { o.d = 1; s.vitals.hp = 1; s.rested = s.diary.page.n; s.flag('soaked'); s.log('bath'); s.buff = { e: 'steady', t: 420 }; s.dirty = true; c.sound.chime(); c.toast(c.weather.night > .5 ? 'Stars, steam, and nothing hurts. I may never get out.' : 'Nothing hurts. I had forgotten what that is like.', 4200); s.save(); }
  }
}
