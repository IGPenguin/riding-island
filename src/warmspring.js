// A warm spring at the foot of the mountain. It opens once the mountain has had everything it wanted, and it is the best place on the island for tired legs:
// hers, and those of every horse that comes in after her. Somebody had put a bench there long ago.
import * as THREE from 'three';
import { height, offshore, fresh, CONE } from './island.js';
import { pathAt, reserved } from './shade.js';
import { boulder, dice } from './rock.js';
import { fieldstone, matter } from './matter.js';
import { board, mats } from './stablework.js';
import { mesh } from './yardwood.js';
import { paint } from './props.js';
import { wipe } from './landpack.js';
import { bodyOf } from './body.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, PI, hypot, atan2, random } = Math, rr = (a, b) => a + random() * (b - a), wrap = a => atan2(sin(a), cos(a)), ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** inner edge, lip, foot of the slope outside; how high the lip and the water stand, how high the floor */
const IN = 2.75, LIP = 3.15, OUT = 4.9, H = .62, WATER = .55, FLOOR = .04, SEAT = 1.75, LONG = 14;
/** where a horse stands in it: angle from the front, distance from the middle */
const STANDS = [[2.3, 1.35], [-2.3, 1.35], [0, 1.9]];
/** three terraces, each with a soft edge that is nowhere quite the same */
const step = (u, a) => { const q = min(2.999, max(0, u * 3 + .16 * sin(a * 3) + .10 * sin(a * 7 + 2)) * min(1, u * 4)), i = Math.floor(q); return (i + ss(.10, .62, q - i)) / 3; };
/** how high the basin is above the grass, r metres from its middle. Feet, hooves and the shape all ask this */
export const rise = (r, a = 0) => r > OUT ? 0 : r > LIP ? H * step(1 - (r - LIP) / (OUT - LIP), a) : r > IN ? H : FLOOR + (H - FLOOR) * ss(IN - .55, IN, r);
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
    const P = this.place(); if (!P || this.G) return; const G = this.G = new THREE.Group(); G.position.set(P.x, P.y, P.z); G.rotation.y = P.a; const g = (x, z) => { const c = cos(P.a), n = sin(P.a); return height(P.x + x * c + z * n, P.z - x * n + z * c) - P.y; };
    { const N = 64, M = 30, p = [], C = [], I = []; for (let j = 0; j <= M; j++) { const r = j < 9 ? IN * j / 8 : IN + (OUT + .25 - IN) * (j - 8) / (M - 8); for (let i = 0; i <= N; i++) { const a = i / N * 2 * PI, x = sin(a) * r, z = cos(a) * r; p.push(x, (r > OUT ? -.12 : rise(r, a)) + g(x, z), z); { /* pale where the water runs over, ochre at the foot and in every step, green-grey under water */ const e = r < IN ? .62 : .78 + .30 * ss(OUT, LIP, r), w = r < IN ? 0 : .5 + .5 * sin(rise(r, a) / H * 18 + a * 2), o = r < IN ? .1 : .55 * ss(LIP, OUT, r) + .18 * w; C.push(e, e * (1 - .20 * o), e * (1 - .48 * o)); } if (i < N && j < M) { const q = j * (N + 1) + i; I.push(q, q + N + 1, q + N + 2, q, q + N + 2, q + 1); } } } const B = new THREE.BufferGeometry(); B.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); B.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); B.setIndex(I); B.computeVertexNormals(); const b = new THREE.Mesh(B, matter('sinter', { color: '#dccfb4', roughness: .62 }, 'q*=.72+.26*b+.16*c;q=mix(q,vec3(.66,.50,.30)*(.7+.5*c),smoothstep(.46,.78,a*.6+d*.4)*.35);', .16, 5)); b.receiveShadow = true; G.add(b); /* it would only throw spots on itself */ }
    { const W = this.W = new THREE.Mesh(new THREE.CircleGeometry(IN + .02, 44).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: '#5f9d93', roughness: .07, metalness: .05, transparent: true, opacity: .74, emissive: '#1d4f4a', emissiveIntensity: .22 })); W.position.y = WATER + g(0, 0); G.add(W); }
    { const q = dice(52), L = []; for (let i = 0; i < 15; i++) { const a = .55 + i / 15 * 5.2 + q.r(-.1, .1), r = q.r(4.5, 5.6), x = sin(a) * r, z = cos(a) * r, e = q.r(.16, .42); L.push(paint(boulder(60 + i % 5, { detail: 1, n: 8, flat: .8 }), () => 1).applyMatrix4(new THREE.Matrix4().compose(new V(x, g(x, z) + e * .18, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a * 3, 0)), new V(e * 1.2, e, e)))); } for (const s of [-1, 1]) L.push(paint(boulder(71, { detail: 1, n: 8, flat: 1 }), () => .95).applyMatrix4(new THREE.Matrix4().compose(new V(-4.3, g(-4.3, 3.9 + s * .62) + .14, 3.9 + s * .62), new THREE.Quaternion(), new V(.24, .24, .2)))); G.add(mesh(L, fieldstone())); const y = g(-4.3, 3.9) + .37; G.add(mesh([0, 1].map(i => board(new V(-4.44 + i * .25, y, 3.0), new V(-4.42 + i * .25, y + .01, 4.8), .045, .23, 31 + i)), mats().wood)); this.stone = new V(sin(2.2) * 4.9, 0, cos(2.2) * 4.9); this.seat = [-4.3, 3.9]; }
    this.s.group.add(G); wipe((x, z, r) => hypot(x - P.x, z - P.z) < OUT + .4 + r * .5); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = .9 * Math.sqrt(i); this.c.mow?.(P.x + cos(a) * r, P.z + sin(a) * r); }
  }
  // ---- for everybody's feet (main.js) ----
  rise(x, z) { const P = this.G && this.at; if (!P || abs(x - P.x) > OUT || abs(z - P.z) > OUT) return 0; return rise(hypot(x - P.x, z - P.z), atan2(x - P.x, z - P.z) - P.a); }
  /** how high the water stands here, or null */
  pool(x, z) { const P = this.G && this.at; return P && abs(x - P.x) < IN && abs(z - P.z) < IN && hypot(x - P.x, z - P.z) < IN - .1 ? P.y + WATER : null; }
  spot(a, r) { const P = this.at; return { x: P.x + sin(P.a + a) * r, z: P.z + cos(P.a + a) * r }; }
  // ---- a bath ----
  actions(near, R) {
    const P = this.G && this.at; if (!P || hypot(R.x - P.x, R.z - P.z) > 7) return; if (hypot(R.x - P.x, R.z - P.z) < 4.6) near(P.x, P.z, 4.6, 'Get into the warm water', () => this.start()); { const q = this.spot(atan2(...this.seat), hypot(...this.seat)); near(q.x, q.z, 1.9, 'Read the page', () => this.page()); }
  }
  page() { const s = this.s; s.flag('springpage'); s.lore.letter('To whoever he lets in', 'He gives back, if one waits. It took him a very long time, and he still will not say it. There is a garden gate standing open down here, if you look at it the right way. Bring the mare. Her legs like it too. And leave him an apple now and then. It was never about the apple.', 'The last one, in somebody else’s hand'); document.querySelector('#page .sig').textContent = 'Eva'; }
  start() { const s = this.s, c = this.c; if (c.mode() !== 'walk') return; const p = this.spot(PI, SEAT); this.on = { t: 0, x: p.x, z: p.z, yaw: this.at.a, soak: 0 }; s.busy = .8; c.sound.burst(600, .6, .14, 'bandpass', 1.1, 260); c.rings?.add(p.x, p.z, .5, 1.6, 1.8); if (!s.flags.bath1) { s.flag('bath1'); c.toast('Boots and all. I don’t care. Oh, that’s good.', 3800); } this.call(); }
  action() { return { d: 0, label: 'Get out', run: () => this.out() }; }
  out() { const o = this.on; if (!o) return; this.on = null; const s = this.s; s.busy = .5; this.c.sound.burst(700, .5, .14, 'bandpass', 1, 300); for (const H_ of this.c.herd()) if (H_.act?.spring) H_.act.T = min(H_.act.T, H_.act.t + 3); }
  /** every horse of hers near by that has nothing better to do comes in as well */
  call() { const s = this.s, P = this.at; let n = 0; for (const H_ of this.c.herd().filter(q => q.tame && (q.age ?? 3) >= 1 && !q.pen && s.nature.free(q) && hypot(q.pos.x - P.x, q.pos.z - P.z) < 28).sort((a, b) => a.pos.distanceTo(P) - b.pos.distanceTo(P)).slice(0, 2)) { const [a, r] = STANDS[n++], p = this.spot(a, r), f = this.spot(a, OUT + .6), w = 2 + n * 2.5; s.nature.give(H_, { k: 'own', T: 70, far: 1, spring: 1, f: (h, A, dt) => { if (A.t < w) return [0, null]; if (!A.p) { const q = s.nature.go(h, f.x, f.z, .7, 1.5); if (q) return q; A.p = 1; } if (A.p === 1) { const q = s.nature.go(h, p.x, p.z, .35, .9); if (q && (A.u = (A.u || 0) + dt) < 12) return q; A.p = 2; h.motion.do('nod'); this.c.sound.snort(); if (!s.flags.bathhorse) { s.flag('bathhorse'); this.c.toast(`${h.name} puts one hoof in. Then all the others. Then it sighs.`, 3800); } } const L = h.motion.life; L.soft = max(L.soft || 0, .7); L.nap = A.t > 20 ? .6 : 0; return [0, null]; } }); } }
  /** down on her heels, the water up to her ribs, hands drifting */
  pose(R, v, palm) { const o = this.on, k = ss(0, 1.1, o.t); this.s.family.kneel(R, v, k); R.torso.rotation.x -= .16 * k; R.head.rotation.x -= .10 * k; R.smile = 1.3; R.root.updateMatrixWorld(true); if (k > .3) for (const i of [0, 1]) { const e = i ? 1 : -1, w = sin(o.t * .8 + i * 2) * .03; R.hold(i, v(e * (.34 + w), .06 + w * .3, .26 + w), palm(i, v(0, -1, .1), v(e * .3, 0, 1)), 'flat', v(e, -.3, -.4)); } }
  ease(H_, dt) {
    const s = this.s, b = bodyOf(H_), d = s.diary.page.n; b.s = max(0, b.s - dt / 25); b.hot = max(0, b.hot - dt / 20); b.m = max(0, b.m - dt / 15); H_.dirt = max(0, (H_.dirt || 0) - dt / 30); H_.happy = max(H_.happy || 0, 60); const a = s.healer.ails.A.get(H_.id); if (a?.l && a.k > 0) { a.k = max(0, a.k - dt / 45); if (a.k <= .05) { a.l = 0; a.w = 0; a.k = 0; s.healer.ails.say('NAME puts that leg down, and leaves it there. All of it.', H_); } s.dirty = true; }
    if (this.done[H_.id] !== d && (H_.soak = (H_.soak || 0) + dt) > 15) { this.done[H_.id] = d; H_.soak = 0; s.bond.add(H_, 4, 'spring', 200); s.nature.show(H_, 'heart'); }
  }
  update(dt) {
    if (!this.G) { if (this.opened && this.c.playing()) this.build(); return; } const s = this.s, c = this.c, P = this.at, me = c.me(), d = hypot(me.x - P.x, me.z - P.z); this.G.visible = d < 260; if (d > 120) return;
    if (d < 70 && (this.st -= dt) < 0) { this.st = .09; const a = rr(0, 6.28), r = IN * Math.sqrt(random()), n = .5 + .5 * c.weather.night; c.fx.emit(P.x + cos(a) * r, P.y + WATER + .1, P.z + sin(a) * r, rr(-.1, .1), rr(.25, .5), rr(-.1, .1), rr(.30, .55), rr(2.4, 4.2), [.80, .83, .85], (.15 + .08 * n), -.02, .18); }
    const E = c.wild?.eden; if (E && this.stone) { E.home ??= E.p.clone(); const q = this.spot(2.2, 4.95), f = d < 110; if (f !== this.sn) { this.sn = f; f ? E.p.set(q.x, height(q.x, q.z) + .03, q.z) : E.p.copy(E.home); } } /* the polite one lies where it is warm */
    for (const H_ of c.herd()) if (H_.tame && abs(H_.pos.x - P.x) < IN && abs(H_.pos.z - P.z) < IN && hypot(H_.pos.x - P.x, H_.pos.z - P.z) < IN) this.ease(H_, dt);
    const o = this.on; if (!o) return; if (c.mode() !== 'walk' || s.rest) { this.on = null; return; } o.t += dt; const R = c.rider, e = min(1, dt * 3); R.pos.x += (o.x - R.pos.x) * e; R.pos.z += (o.z - R.pos.z) * e; R.yaw += wrap(o.yaw - R.yaw) * e; R.speed = 0; s.sting = 0; s.vitals.hp = min(1, s.vitals.hp + dt * .05); s.food = max(s.food, .12);
    if (o.t > 2 && (o.soak += dt) > LONG && !o.d) { o.d = 1; s.vitals.hp = 1; s.rested = s.diary.page.n; s.flag('soaked'); s.log('bath'); s.buff = { e: 'steady', t: 420 }; s.dirty = true; c.sound.chime(); c.toast(c.weather.night > .5 ? 'Stars, steam, and nothing hurts. I may never get out.' : 'Nothing hurts. I had forgotten what that is like.', 4200); s.save(); }
  }
}
