// The long whip of the round pen: a stick, and a lash that really swings. It points and it cracks. It never touches anybody.
import * as THREE from 'three';
import { height } from './island.js';
const V = THREE.Vector3, { sin, cos, min, max, PI } = Math, UP = new V(0, 1, 0), N = 14, SEG = .150, W = 5;
/** from the end of the handle to the tip */
export const STICK = 1.42;
export class Whip {
  constructor() {
    const G = this.G = new THREE.Group(), tone = (g, f) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) c.push(...f(p.getY(i), Math.atan2(p.getZ(i), p.getX(i)))); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; }, M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), put = g => { const m = new THREE.Mesh(g, M); m.castShadow = true; G.add(m); };
    put(tone(new THREE.CylinderGeometry(.0042, .0105, STICK - .30, 7, 6).translate(0, .30 + (STICK - .30) / 2, 0), (y, a) => { const k = .9 + .12 * sin(y * 23 + a * 2), n = y > .30 && Math.abs((y * 3.1) % 1 - .5) < .06 ? .6 : 1; return [.34 * k * n, .205 * k * n, .105 * k * n]; }));
    put(tone(new THREE.CylinderGeometry(.0148, .0162, .30, 10, 24).translate(0, .15, 0), (y, a) => { const k = sin(y * 150 + a * 2) * sin(y * 150 - a * 2) > 0 ? .75 : 1.25; return [.115 * k, .058 * k, .030 * k]; })); for (const [y, r] of [[.006, .021], [.300, .0175]]) put(tone(new THREE.SphereGeometry(r, 10, 7).scale(1, .72, 1).translate(0, y, 0), () => [.10, .05, .026]));
    this.p = Array.from({ length: N }, () => new V()); this.o = Array.from({ length: N }, () => new V()); this.cold = 1; this.tip = new V(); this.acc = 0;
    const g = this.geo = new THREE.BufferGeometry(), I = []; for (const [k, c] of [['position', 3], ['normal', 3]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(N * W * c), c).setUsage(THREE.DynamicDrawUsage)); for (let k = 0; k < N - 1; k++) for (let c = 0; c < W; c++) { const a = k * W + c, b = k * W + (c + 1) % W; I.push(a, a + W, b, b, a + W, b + W); } g.setIndex(I);
    const L = this.lash = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#4d2c18', roughness: .7 })); L.castShadow = true; L.frustumCulled = false; G.visible = L.visible = false;
  }
  /** along the lash the crack runs outwards, towards where she points */
  snap(d) { for (let i = 1; i < N; i++) this.o[i].copy(this.p[i]).addScaledVector(d, -.030 * i / N - .012).addScaledVector(UP, -.010 * sin(i / N * PI)); this.out = .16; this.dir = d.clone(); }
  /** G has its place by now; the lash hangs from the tip and lies on the ground */
  update(dt, wind) {
    this.G.updateMatrixWorld(true); const T = this.tip.set(0, STICK, 0).applyMatrix4(this.G.matrixWorld), p = this.p, o = this.o; if (this.cold || T.distanceToSquared(p[0]) > 4) { this.cold = 0; p.forEach((q, i) => { q.copy(T); q.y -= i * SEG; q.x += i * .004; o[i].copy(q); }); }
    this.acc = min(.05, this.acc + dt); const h = 1 / 90, from = (this.f ??= new V()).copy(p[0]), n = Math.floor(this.acc / h), v = this.v ??= new V(); for (let s = 1; s <= n; s++) {
      this.acc -= h; p[0].lerpVectors(from, T, s / n); this.out = max(0, (this.out || 0) - h); for (let i = 1; i < N; i++) { const q = p[i], w = o[i]; v.copy(q).sub(w).multiplyScalar(.984); w.copy(q); q.add(v); q.y -= 9.8 * h * h * (this.out > 0 ? .15 : 1); if (wind) { q.x += wind.x * .10 * h * h; q.z += wind.z * .10 * h * h; } if (this.out > 0) q.addScaledVector(this.dir, .0065 * i / N); }
      for (let k = 0; k < 7; k++) for (let i = 1; i < N; i++) { const a = p[i - 1], b = p[i]; v.copy(b).sub(a); const l = v.length() || 1e-4, e = (l - SEG) / l; if (i === 1) b.addScaledVector(v, -e); else { a.addScaledVector(v, e * .5); b.addScaledVector(v, -e * .5); } }
      for (let i = 2; i < N; i++) { const a = p[i - 2], b = p[i]; v.copy(b).sub(a); const l = v.length() || 1e-4, m = SEG * 1.86; if (l < m) { const e = (m - l) / l * .32; b.addScaledVector(v, e); if (i > 2) a.addScaledVector(v, -e); } }
      for (let i = 1; i < N; i++) { const q = p[i], y = height(q.x, q.z) + .010; if (q.y < y) { q.y = y; o[i].x += (q.x - o[i].x) * .55; o[i].z += (q.z - o[i].z) * .55; } } }
    if (!n) { p[0].copy(T); } const P = this.geo.attributes.position, Q = this.geo.attributes.normal, d = this.d ??= new V(), a = this.a ??= new V(), b = this.b ??= new V(); for (let i = 0; i < N; i++) { d.copy(p[min(N - 1, i + 1)]).sub(p[max(0, i - 1)]).normalize(); a.crossVectors(d, Math.abs(d.y) > .9 ? a.set(1, 0, 0) : UP).normalize(); b.crossVectors(d, a); const r = i === N - 1 ? .0022 : .0072 - .0042 * i / N; for (let c = 0; c < W; c++) { const e = c / W * 2 * PI, x = cos(e), y = sin(e), nx = a.x * x + b.x * y, ny = a.y * x + b.y * y, nz = a.z * x + b.z * y; P.setXYZ(i * W + c, p[i].x + nx * r, p[i].y + ny * r, p[i].z + nz * r); Q.setXYZ(i * W + c, nx, ny, nz); } } P.needsUpdate = Q.needsUpdate = true;
  }
}
