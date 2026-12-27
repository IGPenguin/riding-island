// Supper without a kitchen: one thing on a stick, held over the flames and turned until it is done. Dishes still want the pot (cook.js).
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { fishMesh, FISH } from './fishing.js';
import { crabGeo } from './wildlife.js';
import { timber } from './landwood.js';
import { campWood } from './landcamp.js';
import { noise } from './island.js';
import { INGR } from './cook.js';
import { frame } from './rider.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, sign, hypot, atan2, PI } = Math, ss = THREE.MathUtils.smoothstep, rr = (a, b) => a + Math.random() * (b - a), v = (x, y, z) => new V(x, y, z);
/** what stays on a stick, best first: the word on the button, the dish, how it looks when it is done */
export const STICK = { fish: ['fish', 'Fish on a stick', '#9a6a3a'], meat: ['meat', 'Meat on a stick', '#6e4428'], crab: ['crab', 'Crab on a stick', '#ff6a3a'], corn: ['corn', 'Charred corn', '#b58a4a'], banana: ['banana', 'Banana from the fire', '#8a5a2c'] };
/** seconds over the fire, how far from its middle she squats, from her hand to the food */
const TIME = 6.4, AWAY = 1.20, REACH = .74, BESIDE = .42; // with the pot on its three legs the stick stays in front of it
const lump = (r, s) => { const g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = noise(x * 26 + s * 7, y * 22 + z * 19 + s), k = .78 + .5 * n; p.setXYZ(i, x * k, y * k * 1.12, z * k * .84); const fat = noise(x * 60 + s, y * 24 + z * 50) > .68; c.push(...(fat ? [.80, .62, .52] : [.52 + .2 * n, .13 + .06 * n, .10 + .05 * n])); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; };
export class Roast {
  constructor(s) { this.s = s; this.on = null; this.G = new THREE.Group(); this.G.visible = false; s.group.add(this.G); this.M = {}; this.q = new V(); this.c = new THREE.Color(); }
  /** what of her things would go on a stick */
  get what() { const I = this.s.items; for (const k in STICK) if (I[k] > 0) return k; return null; }
  food(k) {
    if (!this.stick) { this.stick = new THREE.Mesh(timber([v(0, -.13, 0), v(.004, .12, .003), v(-.004, .42, -.004), v(.003, .70, .002), v(0, .93, 0)], t => .0115 - .0055 * t, { seg: 7, rings: 14, seed: 6, rough: .22 }), campWood()); this.stick.castShadow = true; this.G.add(this.stick); }
    for (const i in this.M) this.M[i].visible = i === k; if (this.M[k]) return this.M[k]; const g = this.M[k] = new THREE.Group(), add = (geo, o = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ roughness: .55, ...o })); m.castShadow = true; g.add(m); };
    if (k === 'fish') { const f = fishMesh(FISH[0], .30); f.rotation.x = -PI / 2; f.rotation.z = .25; f.traverse(m => { if (m.isMesh) m.material = m.material.clone(); }); g.add(f); }
    else if (k === 'meat') add(mergeGeometries([[-.085, .046, 1], [0, .052, 4], [.080, .043, 7]].map(([y, r, s]) => lump(r, s).rotateY(s).translate(.004 * (s % 3 - 1), y, 0))), { vertexColors: true });
    else if (k === 'crab') { const c = crabGeo(); c.scale(.9, .9, .9); add(c.rotateX(-PI / 2).translate(0, 0, .046), { vertexColors: true, side: THREE.DoubleSide }); }
    else if (k === 'corn') { const c = new THREE.SphereGeometry(.027, 22, 40).scale(1, 3.6, 1), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const a = atan2(p.getZ(i), p.getX(i)), e = 1 + .07 * max(0, sin(a * 11)) * max(0, sin(p.getY(i) * 520)); p.setX(i, p.getX(i) * e); p.setZ(i, p.getZ(i) * e); } c.computeVertexNormals(); add(c, { color: '#f0c13c' }); }
    else { const c = new THREE.TorusGeometry(.115, .021, 9, 22, 1.6), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const a = atan2(p.getY(i), p.getX(i)), e = abs(a / .8 - 1), k = 1 - .80 * e ** 5, X = cos(a) * .115, Y = sin(a) * .115; p.setXYZ(i, X + (p.getX(i) - X) * k, Y + (p.getY(i) - Y) * k, p.getZ(i) * k); } c.computeVertexNormals(); add(c.rotateZ(-.8).translate(-.106, 0, 0), { color: '#e8c23a' }); }
    g.position.y = REACH; g.traverse(m => { if (m.isMesh) m.userData.raw = [m.material.color.clone(), m.material.roughness, m.material.metalness]; }); this.G.add(g); return g;
  }
  start(b, k) { const s = this.s, c = s.c; if (this.on || !(s.items[k] > 0) || c.mode() !== 'walk') return; const m = this.food(k); this.on = { b, k, m, t: 0, y: b.G.position.y, puff: 0 }; this.had = s.tool; s.tool = 'hands'; c.rider.speed = 0; c.sound.rustle(); if (!s.flags.roast) { s.flag('roast'); c.toast('A stick, a fire, and patience. Two of them I have.', 3000); } }
  /** she got up before it was done: it goes back into the bag as it was */
  stop() { this.on = null; this.G.visible = false; this.s.busy = 0; if (this.s.tool === 'hands') this.s.tool = this.had; }
  update(dt) {
    const o = this.on; if (!o) return; const s = this.s, c = s.c, R = c.rider, I = c.input, S = c.sound; o.t += dt; s.busy = max(s.busy, .8); R.speed = 0;
    if (c.mode() !== 'walk' || s.panel || s.open || !(o.b.fuel > 0) || !s.builds.includes(o.b) || o.t > .9 && o.t < TIME - .5 && (hypot(I.x, I.y) > .55 || I.jumpNow)) return this.stop();
    { const x = o.b.x - R.pos.x, z = o.b.z - R.pos.z, d = hypot(x, z) || .01, w = atan2(x, z); R.yaw += atan2(sin(w - R.yaw), cos(w - R.yaw)) * min(1, dt * 7); if (o.t < 1) { const w = AWAY + (o.b.spit?.visible ? BESIDE : 0), e = min(abs(d - w), dt * 1.6) * sign(d - w); R.pos.x += x / d * e; R.pos.z += z / d * e; } }
    const k = ss(o.t, 1.2, TIME - .6), C = this.c.set(STICK[o.k][2]); o.m.traverse(m => { if (!m.isMesh) return; const M = m.material, [raw, ro, me] = m.userData.raw; if (M.vertexColors) M.color.setRGB(1 + (C.r * 1.7 - 1) * k, 1 + (C.g * 2.2 - 1) * k, 1 + (C.b * 2 - 1) * k); else M.color.copy(raw).lerp(C, k * .85); M.roughness = ro + (.42 - ro) * k; M.metalness = me * (1 - k); });
    if (o.t > 1.1 && (o.puff -= dt) < 0) { o.puff = rr(.10, .26); const p = o.m.getWorldPosition(this.q); S.burst(rr(3200, 5200), rr(.05, .16), .018 + .030 * k, 'bandpass', .7, 2600); c.fx.emit(p.x + rr(-.05, .05), p.y + .05, p.z + rr(-.05, .05), rr(-.1, .1), rr(.4, .8), rr(-.1, .1), .05, rr(.7, 1.2), [.80, .78, .75], .10 + .12 * k, -.1, .3); if (Math.random() < .28) for (let i = 0; i < 3; i++) c.fx.emit(p.x, p.y - .12, p.z, rr(-.3, .3), rr(.3, 1), rr(-.3, .3), .007, .4, [4.2, 1.9, .4], 1, 2); }
    if (o.t < TIME) return; const d = { name: STICK[o.k][1], food: +max(o.k === 'banana' ? .24 : 0, INGR[o.k].food + .02).toFixed(2), eff: null, dur: 0, kinds: 1, star: false }; if (!(s.items[o.k] > 0)) return this.stop(); s.items[o.k]--; this.stop(); S.tada(false); s.gotMeal(d); s.cook.serve(d);
  }
  /** squatting before the fire: one fist round the end of the stick, the other hand on her knee */
  pose(R, v, palm) {
    const o = this.on, k = ss(o.t, 0, .55) * (1 - ss(o.t, TIME - .40, TIME)), b = sin(o.t * 1.7) * .012; R.crouch(.36 * k, .34 * k, .16 * k); R.torso.rotation.x += .16 * k; R.head.rotation.x += .10 * k; R.root.updateMatrixWorld(true);
    const T = R.own(this.q.set(o.b.x, o.y + .70 + b, o.b.z)).clone(), h = v(-.17, .74 + b * .5, .40); T.x *= .4; T.z -= o.b.spit?.visible ? BESIDE : 0; const dir = T.sub(h).normalize(); this.dir = dir; R.hold(0, R.own(R.hand(0, v(0, 0, 0))).lerp(h, k), frame(dir, v(.12, -1, .45)), 'rod', v(-.75, -.35, -.55), true);
    R.hold(1, R.own(R.hand(1, v(0, 0, 0))).lerp(v(.165, .535, .395), k), palm(1, v(.1, -1, .15), v(-.35, -.25, 1)), 'flat', v(.95, .15, -.35), true); R.settle = .32;
  }
  /** after the arms: the stick lies in the hand and is turned a bit at a time */
  place(R) { const o = this.on, G = this.G; G.visible = !!o && o.t > .22; if (!o) return; const q = o.t * .62, st = Math.floor(q), f = q - st; R.wear(0, G, 0, (st + ss(f, .55, 1)) * 1.35); }
}
