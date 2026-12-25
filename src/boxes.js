// Crates and barrels that have to be broken. Every blow of the axe throws splinters and knocks something loose; the last one bursts it,
// the planks fall where they fall, and what was inside is left lying in the straw.
import { addLOD } from './world.js';
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height } from './island.js';
import { paint } from './props.js';
import { matter } from './matter.js';
const V = THREE.Vector3, Q = THREE.Quaternion, rr = (a, b) => a + Math.random() * (b - a), N = 60, UP = new V(0, 1, 0), M = new THREE.Matrix4(), one = new V(1, 1, 1);
export class Boxes {
  constructor(s, wood) {
    this.s = s; this.live = []; this.loot = []; this.n = 0; const g = new THREE.BoxGeometry(.64, .024, .135, 6, 1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const e = Math.abs(p.getX(i)) > .3 ? 1 : 0; p.setX(i, p.getX(i) + e * Math.sign(p.getX(i)) * Math.sin(p.getZ(i) * 71 + p.getX(i) * 9 + p.getY(i) * 40) * .045); } g.computeVertexNormals(); // torn ends
    const m = this.planks = new THREE.InstancedMesh(g, wood, N); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; s.group.add(m); this.P = Array.from({ length: N }, () => ({ p: new V(), q: new Q(), v: new V(), w: new V(), t: 0, on: 0, k: 1 }));
  }
  /** one plank flies off */
  toss(x, y, z, vx, vy, vz, k = 1) { const o = this.P[this.n % N]; this.n++; this.planks.count = Math.min(N, this.n); o.p.set(x, y, z); o.q.setFromEuler(new THREE.Euler(rr(-2, 2), rr(-3, 3), rr(-2, 2))); o.v.set(vx, vy, vz); o.w.set(rr(-7, 7), rr(-5, 5), rr(-7, 7)); o.t = 0; o.on = 1; o.k = k; }
  /** b: {x, z, y, G, need, done(b)}. One blow */
  blow(b) {
    const c = this.s.c, y = b.y + .3; b.h = (b.h || 0) + 1; b.shake = .28; c.sound.chop(); c.sound.burst(900, .09, .20, 'bandpass', 1.4, 380); c.input.rumble(.6, 90); const f = c.rider.pos, dx = b.x - f.x, dz = b.z - f.z, l = Math.hypot(dx, dz) || 1; for (let i = 0; i < 16; i++) c.fx.emit(b.x - dx / l * .25 + rr(-.15, .15), y + rr(-.1, .2), b.z - dz / l * .25 + rr(-.15, .15), rr(-1.6, 1.6) - dx / l, rr(.8, 3), rr(-1.6, 1.6) - dz / l, rr(.012, .03), .8, [.74, .58, .38], 1, 9);
    if (b.h < b.need) { this.toss(b.x - dx / l * .3, y + .1, b.z - dz / l * .3, -dx / l * rr(.6, 1.4) + rr(-1, 1), rr(1.8, 2.8), -dz / l * rr(.6, 1.4) + rr(-1, 1), .8); const L = b.G.lid; if (L) { L.rotation.z += rr(.06, .14) * (b.h % 2 ? 1 : -1); L.rotation.x += rr(-.08, .08); L.position.y += .025; } return; }
    c.sound.burst(420, .32, .34, 'lowpass', .8, 90); c.sound.thud(); c.sound.crack?.(); b.G.removeFromParent(); if (b.solid) { const S = c.solids, i = S.indexOf(b.solid); if (i >= 0) S.splice(i, 1); } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + rr(-.3, .3), v = rr(.9, 2.3); this.toss(b.x + Math.cos(a) * .25, b.y + rr(.1, .55), b.z + Math.sin(a) * .25, Math.cos(a) * v, rr(1.4, 3.4), Math.sin(a) * v, rr(.7, 1.05)); } c.fx.burst(b.x, b.y + .3, b.z, 16, true); b.done(b);
  }
  /** what was inside, on a bed of straw */
  pile(x, z, make, label, take, r = 2.0, bare = false) { const G = new THREE.Group(), y = height(x, z); G.position.set(x, y, z); G.rotation.y = rr(0, 6); const m = new THREE.Mesh(this.sg ??= nest(), matter('nest', { color: '#a3874f', roughness: .95 }, 'q*=.62+.36*b+.3*d;', 0, 3)); m.receiveShadow = true; if (!bare) G.add(m); if (make) { const I = new THREE.Group(); I.position.y = bare ? 0 : .10; make(I); G.add(I); G.inner = I; } G.traverse(o => { if (o.isMesh) o.castShadow = true; }); this.s.group.add(G); addLOD({ x, z, r: 0, near: [G], d: 150 }); const L = { x, z, G, label, r, take }; this.loot.push(L); return L; }
  actions(near) { for (const L of this.loot) near(L.x, L.z, L.r, L.label, () => { this.loot.splice(this.loot.indexOf(L), 1); if (L.G.inner) L.G.inner.visible = false; L.take(); setTimeout(() => this.s.shrink?.(L.G, 1.2), 60000); }); }
  shiver(b, dt) { if (!(b?.shake > 0)) return; b.shake -= dt; const k = Math.max(0, b.shake) / .28; b.G.position.x = b.x + Math.sin(b.shake * 90) * .02 * k; b.G.position.z = b.z + Math.cos(b.shake * 77) * .02 * k; }
  update(dt) {
    let any = 0; for (let i = 0; i < this.planks.count; i++) { const o = this.P[i]; if (!o.on) continue; any = 1; o.t += dt; if (o.on === 1) { o.v.y -= 9.8 * dt; o.p.addScaledVector(o.v, dt); const w = o.w.length(); if (w > .01) o.q.premultiply(tmpQ.setFromAxisAngle(tmp.copy(o.w).divideScalar(w), w * dt)); const h = height(o.p.x, o.p.z) + .02; if (o.p.y < h + .06 && o.v.y < 0) { if (o.v.y < -1.6) { o.v.y *= -.32; o.v.x *= .5; o.v.z *= .5; o.w.multiplyScalar(.5); o.p.y = h + .06; if (this.s.near2 !== 0) this.s.c.sound.burst(rr(500, 900), .05, .05, 'bandpass', 3, 300); } else { o.on = 2; o.t = 0; o.p.y = h; const e = .25, n = new V(height(o.p.x - e, o.p.z) - height(o.p.x + e, o.p.z), 2 * e, height(o.p.x, o.p.z - e) - height(o.p.x, o.p.z + e)).normalize(); o.f = new Q().setFromUnitVectors(UP, n).multiply(new Q().setFromAxisAngle(UP, rr(0, 6))).multiply(new Q().setFromAxisAngle(new V(0, 0, 1), rr(-.10, .10))); } } } else { o.q.slerp(o.f, Math.min(1, dt * 14)); if (o.t > .5) { o.q.copy(o.f); o.on = 0; } } this.planks.setMatrixAt(i, M.compose(o.p, o.q, tmp.copy(one).setX(o.k))); }
    if (any) this.planks.instanceMatrix.needsUpdate = true;
  }
}
const tmp = new V(), tmpQ = new Q();
/** a low heap of straw */
function nest() { const L = []; for (let i = 0; i < 210; i++) { const a = rr(0, 6.28), r = .46 * Math.sqrt(Math.random()), y = .09 * (1 - r / .5) + rr(.0, .03), g = new THREE.BoxGeometry(rr(.12, .32), .005, .009).rotateZ(rr(-.35, .35)).rotateY(rr(0, 6.28)).translate(Math.cos(a) * r, y + .015, Math.sin(a) * r); L.push(g); } const d = new THREE.SphereGeometry(.44, 20, 8, 0, 6.283, 0, Math.PI / 2).scale(1, .15, 1); L.push(paint(d, () => .34)); return mergeGeometries(L.map(g => g.attributes.color ? g : paint(g, (x, y, z) => .62 + .5 * (((Math.sin(x * 91 + z * 57) * 43758.5) % 1 + 1) % 1)))); }
