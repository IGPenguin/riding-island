import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
const V = THREE.Vector3;

/** smooth body part from elliptical rings: [y, radiusX, radiusZ, centreZ=0, centreX=0] */
export function loft(rings, seg = 20, sub = 4) {
  const c = rings.map(r => [...r, 0, 0].slice(0, 5)), P = [], I = [], cr = (a, b, d, e, t) => .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
  const rows = []; for (let i = 0; i < c.length - 1; i++) for (let k = 0; k < sub; k++) { const g = j => c[Math.max(0, Math.min(c.length - 1, j))]; rows.push([0, 1, 2, 3, 4].map(q => cr(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], k / sub))); } rows.push(c.at(-1));
  rows.forEach(([y, rx, rz, z, x]) => { for (let s = 0; s < seg; s++) { const a = s / seg * Math.PI * 2; P.push(x + Math.cos(a) * Math.max(rx, .001), y, z + Math.sin(a) * Math.max(rz, .001)); } });
  const up = rows[0][0] < rows.at(-1)[0];
  for (let r = 0; r < rows.length - 1; r++) for (let s = 0; s < seg; s++) { const a = r * seg + s, b = r * seg + (s + 1) % seg; up ? I.push(a, a + seg, b, b, a + seg, b + seg) : I.push(a, b, a + seg, b, b + seg, a + seg); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const TH = .43, SH = .43, UA = .27, FA = .25;

export class Rider {
  constructor() {
    const mat = (c, r = .8, o) => new THREE.MeshStandardMaterial({ color: c, roughness: r, side: THREE.DoubleSide, ...o });
    const skin = mat('#e0a884', .6), shirt = mat('#f6f1e6', .85), pants = mat('#c9ad84', .85), boot = mat('#4b2817', .42), hair = mat('#dcb564', .42), straw = mat('#dcbf80', .9), band = mat('#d8584a', .7), dark = mat('#2b1a14', .4), lip = mat('#c0605a', .5), white = mat('#f4efe9', .3), iris = mat('#2f5f78', .2);
    this.root = new THREE.Group(); this.root.rotation.order = 'YXZ'; this.pos = new V(); this.yaw = 0; this.speed = 0; this.phase = 0; this.vy = 0;
    const M = (g, m, p) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    this.hips = new THREE.Group(); this.root.add(this.hips);
    M(loft([[-.14, .06, .07], [-.11, .135, .115, -.01], [-.03, .172, .135, -.015], [.06, .152, .112, -.005], [.12, .128, .095], [.13, .11, .08]], 24), pants, this.hips);
    M(loft([[.082, .137, .106, -.002], [.088, .1425, .110, -.001], [.118, .1425, .110], [.124, .137, .106]], 24, 2), boot, this.hips);
    this.torso = new THREE.Group(); this.torso.position.y = .10; this.hips.add(this.torso);
    M(loft([[.0, .128, .098], [.03, .134, .102], [.10, .122, .092, .004], [.19, .135, .104, .014], [.26, .148, .122, .024], [.33, .158, .105, .008], [.385, .150, .080, -.006], [.42, .085, .062, -.008], [.445, .058, .052, -.004]], 26), shirt, this.torso);
    M(loft([[.41, .047, .046, -.006], [.47, .043, .044, .0], [.53, .046, .048, .008]], 16), skin, this.torso);
    M(loft([[.405, .075, .062, .0], [.432, .070, .066, .004], [.452, .062, .062, .010]], 20), shirt, this.torso);
    this.head = new THREE.Group(); this.head.position.set(0, .52, .008); this.torso.add(this.head);
    M(loft([[-.035, .012, .014, .052], [-.022, .036, .038, .040], [.005, .054, .066, .022], [.045, .068, .082, .012], [.09, .074, .090, .004], [.135, .072, .088, -.002], [.18, .052, .064, -.006], [.205, .004, .004, -.008]], 24), skin, this.head);
    M(new THREE.SphereGeometry(.013, 10, 8).scale(.85, 1.3, 1.3).translate(0, .048, .098), skin, this.head);
    for (const s of [-1, 1]) {
      M(new THREE.SphereGeometry(.0125, 12, 8).scale(1.2, .72, .5).translate(s * .029, .075, .0835), white, this.head);
      M(new THREE.SphereGeometry(.0072, 10, 8).scale(1, 1, .5).translate(s * .0285, .0752, .0885), iris, this.head);
      M(new THREE.BoxGeometry(.031, .0032, .006).rotateZ(s * .10).translate(s * .0295, .0838, .0875), dark, this.head);
      M(new THREE.BoxGeometry(.030, .005, .006).rotateZ(s * .03).translate(s * .029, .096, .087), hair, this.head);
      M(new THREE.SphereGeometry(.017, 10, 8).scale(.45, 1, .75).translate(s * .073, .06, .0), skin, this.head);
    }
    M(new THREE.TorusGeometry(.022, .0036, 8, 16, 1.7).rotateZ(-Math.PI / 2 - .85).scale(1, .75, 1).translate(0, .0315, .0865), lip, this.head);
    // hair: cap over the skull, open at the face
    const cap = new THREE.SphereGeometry(.1, 28, 18), cp = cap.attributes.position;
    for (let i = 0; i < cp.count; i++) { let x = cp.getX(i) * .84, y = cp.getY(i) * 1.2 + .095, z = cp.getZ(i) * .99 - .008; if (z > .035 && y < .125) z = .035 - (z - .035) * .35; if (y < .02) { y = .02 - (0.02 - y) * .6; } cp.setXYZ(i, x, y, z); } cap.computeVertexNormals(); M(cap, hair, this.head);
    // straw hat
    this.hat = new THREE.Group(); this.hat.position.set(0, .128, -.004); this.hat.rotation.x = -.10; this.head.add(this.hat);
    const brim = loft([[.004, .088, .103], [.0, .12, .135], [-.010, .17, .185], [-.022, .205, .22], [-.028, .212, .227], [-.020, .204, .219], [.006, .12, .135], [.012, .088, .103]], 40, 3), bp = brim.attributes.position;
    for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), z = bp.getZ(i), r = Math.hypot(x, z); bp.setY(i, bp.getY(i) + Math.max(0, r - .1) * (.55 * (x / r) ** 2 - .28 * (z / r) ** 2) + Math.sin(r * 420) * .0006); } brim.computeVertexNormals(); M(brim, straw, this.hat);
    M(loft([[.0, .090, .105], [.04, .088, .102], [.085, .078, .092], [.108, .055, .068], [.102, .02, .03], [.100, .001, .001]], 30), straw, this.hat);
    M(loft([[.006, .0925, .1075], [.034, .0915, .1055]], 30, 2), band, this.hat);
    // limbs hang along -Y; joints are solved with two-bone IK
    const limb = (parent, x, y, z, a, b, L) => { const g = new THREE.Group(), k = new THREE.Group(); g.position.set(x, y, z); k.position.y = -L; g.add(k); parent.add(g); a(g); b(k); return { a: g, b: k }; };
    this.legs = [-1, 1].map(s => limb(this.hips, s * .082, -.06, -.005,
      g => { M(loft([[.05, .06, .07], [.0, .086, .092], [-.10, .084, .090, .004], [-.26, .068, .072, .004], [-.38, .056, .060], [-.44, .053, .057, .002], [-.47, .03, .03]], 18), pants, g); },
      g => { M(loft([[.02, .045, .05], [-.03, .054, .058, -.002], [-.05, .058, .062, -.004], [-.10, .058, .066, -.010], [-.20, .054, .062, -.010], [-.33, .041, .046, -.002], [-.40, .040, .050, .006], [-.43, .036, .05, .01]], 18), boot, g); const f = new THREE.Group(); f.position.y = -.41; g.add(f); g.foot = f; M(mergeGeometries([loft([[-.085, .034, .036, 0], [-.05, .040, .042, 0], [.0, .042, .040, .006], [.06, .041, .036, .004], [.12, .040, .028, .012], [.165, .030, .018, .018], [.185, .004, .004, .018]], 16).rotateX(Math.PI / 2).translate(0, -.005, 0)]), boot, f); }, TH));
    this.arms = [-1, 1].map(s => limb(this.torso, s * .143, .368, -.004,
      g => M(loft([[.035, .02, .03], [.02, .048, .052], [-.03, .055, .056], [-.13, .046, .048], [-.24, .042, .043], [-.30, .038, .039]], 16), shirt, g),
      g => { M(loft([[.03, .03, .03], [.0, .041, .042], [-.05, .043, .044], [-.09, .041, .041]], 16), shirt, g); M(loft([[-.06, .032, .033], [-.14, .029, .030], [-.24, .020, .024]], 14), skin, g); M(loft([[-.225, .018, .022], [-.26, .022, .036, .004], [-.30, .020, .034, .010], [-.325, .010, .02, .012]], 14), skin, g); }, UA));
    this.root.traverse(o => { if (!o.isGroup) return; const by = new Map(); for (const m of o.children) if (m.isMesh) (by.get(m.material) || by.set(m.material, []).get(m.material)).push(m); for (const l of by.values()) if (l.length > 1) { const g = l.map(m => { const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); for (const k in q.attributes) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); return q; }); (o.merged ??= []).push([l, new THREE.Mesh(mergeGeometries(g), l[0].material)]); } });
    this.root.traverse(o => { if (o.merged) for (const [l, m] of o.merged) { l.forEach(q => o.remove(q)); m.castShadow = m.receiveShadow = true; o.add(m); } delete o.merged; });
    // braid: verlet chain so it swings with the ride and the wind
    this.braid = []; const n = 9; for (let i = 0; i < n; i++) { const r = .034 * (1 - i / n * .5); const m = M(new THREE.SphereGeometry(r, 12, 9).scale(1.05, 1.15, .85), i === n - 1 ? band : hair, this.root); m.matrixAutoUpdate = true; this.braid.push({ m, p: new V(), o: new V(), init: false }); }
    this.detached = new THREE.Group(); this.braid.forEach(b => this.detached.add(b.m)); // simulated in world space
  }
  wearPoncho() { if (this.poncho) return; const g = loft([[.43, .085, .070, -.004], [.40, .165, .095, -.004], [.34, .215, .135, .004], [.22, .245, .175, .012], [.10, .262, .195, .014]], 28); const c = new Float32Array(g.attributes.position.count * 3), a = new THREE.Color('#a4623a'), b = new THREE.Color('#ead7b0'), k = new THREE.Color(); for (let i = 0; i < c.length / 3; i++) { const y = g.attributes.position.getY(i); k.copy(Math.abs(y - .17) < .022 || Math.abs(y - .28) < .014 ? b : a); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.poncho = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: THREE.DoubleSide })); this.poncho.castShadow = this.poncho.receiveShadow = true; this.torso.add(this.poncho); }
  ik(l, target, pole, L1, L2) { // target & pole in the limb parent's space
    const o = l.a.position, d = target.clone().sub(o); let len = d.length(); const D = Math.min(len, L1 + L2 - .002); d.normalize();
    const ca = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), A = Math.acos(Math.max(-1, Math.min(1, ca)));
    const side = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), k = d.clone().multiplyScalar(Math.cos(A)).addScaledVector(side, Math.sin(A)).normalize();
    const basis = (dir, fwd) => { const y = dir.clone().negate(), z = fwd.clone().addScaledVector(y, -fwd.dot(y)).normalize(), x = new V().crossVectors(y, z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
    const q1 = basis(k, side); l.a.quaternion.copy(q1);
    const s = d.clone().multiplyScalar(D).addScaledVector(k, -L1).normalize(); l.b.quaternion.copy(q1.clone().invert().multiply(basis(s, side)));
  }
  /** seated pose. lean: 0 upright .. 1 forward seat; post: rise at the trot; steer: -1..1 */
  ride({ lean, post, steer, t, sway }) {
    this.hips.position.set(0, .10 + post + lean * .055, -.02 + lean * .03); this.hips.rotation.set(lean * .26, 0, sway * .5);
    this.torso.rotation.set(lean * .42 - .02 + Math.sin(t * 1.6) * .008, steer * .10, -sway * .3); this.head.rotation.set(-lean * .55 + .03, steer * .35, 0);
    [-1, 1].forEach((s, i) => { this.toHips(this.legs[i], new V(s * .345, -.545, .085), new V(s * .55, .25, 1), TH, SH - .02, .15); });
    const hz = .40 + lean * .10;
    [-1, 1].forEach((s, i) => { const h = new V(s * .075 + steer * .05, .36 + lean * .02, hz); this.hips.updateMatrix(); this.torso.updateMatrix(); h.applyMatrix4(this.hips.matrix.clone().multiply(this.torso.matrix).invert()); this.ik(this.arms[i], h, new V(s * .6, -.7, -.5), UA, FA); });
  }
  toHips(l, p, pole, a, b, toe) { this.hips.updateMatrix(); const inv = this.hips.matrix.clone().invert(); this.ik(l, p.applyMatrix4(inv), pole.transformDirection(inv), a, b); l.b.foot.rotation.set(0, 0, 0); const q = new THREE.Quaternion().multiplyQuaternions(this.hips.quaternion, l.a.quaternion).multiply(l.b.quaternion).invert(); l.b.foot.quaternion.copy(q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(toe, 0, 0)))); }
  /** walking / running; root at ground level */
  walk(dt, v, t, whistle = 0) {
    const run = Math.min(1, Math.max(0, (v - 1.8) / 2.4)), m = Math.min(1, v / .7), stride = 1.25 + run * 1.15; this.phase = (this.phase + v / stride * dt) % 1;
    const ph = this.phase * Math.PI * 2;
    this.hips.position.set(0, .925 - m * .02 - run * .045 + Math.cos(ph * 2) * (.014 + run * .028) * m + (1 - m) * .012, 0); this.hips.rotation.set(run * .10 * m, Math.sin(ph) * .10 * m, 0);
    this.torso.rotation.set(run * .10 * m + Math.sin(t * 1.5) * .010, -Math.sin(ph) * .20 * m, 0); this.head.rotation.set(-run * .12 * m, Math.sin(ph) * .08 * m + (1 - m) * Math.sin(t * .4) * .25, 0);
    [-1, 1].forEach((s, i) => {
      const p = ph + (i ? Math.PI : 0), c = Math.cos(p), lift = Math.max(0, -Math.sin(p)); // foot sweeps back on the ground, lifts coming forward
      const f = new V(s * .075, .10 + lift * (.10 + run * .22) * m, c * (.29 + run * .17) * m + .01); this.toHips(this.legs[i], f, new V(s * .10, 0, 1), TH, SH - .02, lift * .55 * m - Math.max(0, c) * .2 * m);
      const sw = -c * (.17 + run * .12) * m, wh = i === 1 ? whistle : 0; const h = new V(s * (.205 - run * .03), .02 + run * .13 + Math.abs(sw) * .12, .03 + sw + run * .12).lerp(new V(.03, .55, .125), wh); this.ik(this.arms[i], h, new V(s * .4, -.25 - wh, -1), UA, FA);
    });
  }
  /** k: 0 lying on her back, 1 sitting, 2 standing (then 0.45 m ahead of where she lay) */
  wake(k, t) {
    const S = (x, a = 0, b = 1) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, a = S(k), b = k - 1, mix = (l, s, u, f = S(b)) => k < 1 ? l + (s - l) * a : s + (u - s) * f, rise = b > 0 ? Math.sin(Math.min(1, b) * Math.PI) : 0;
    this.hips.position.set(0, mix(.13, .15, .925, S(b, .22)), mix(0, -.05, .45, S(b, 0, .62))); this.hips.rotation.set(mix(-1.50, -.22, 0) + rise * .55, 0, 0); this.torso.rotation.set(mix(0, .30, 0) + rise * .35 + Math.sin(t * 1.4) * .012, 0, 0); this.head.rotation.set(mix(.08, -.05, 0) - rise * .4, mix(.45, k < 1 ? 0 : Math.sin(t * 1.1) * .3 * (1 - S(b)), 0), 0);
    [-1, 1].forEach((s, i) => { this.toHips(this.legs[i], new V(s * mix(.13, .15, .09), mix(.09, .10, .10), mix(.86 - i * .10, .46, .46)), new V(s * .12, mix(1, 1, 0), mix(.2, .35, 1)), TH, SH - .02, mix(-1.15, 0, 0)); this.hips.updateMatrix(); this.torso.updateMatrix(); const h = new V(s * mix(.40, .34, .21), mix(.07, .07 + rise * .35, .80), mix(-.22, -.24, .49)).applyMatrix4(this.hips.matrix.clone().multiply(this.torso.matrix).invert()); this.ik(this.arms[i], h, new V(s * .8, -.25, -.7), UA, FA); });
  }
  /** flowers around the hatband */
  wearCrown(geo) { if (this.crown) return; this.crown = new THREE.Group(); const c = ['#ff5d73', '#ffd7e2', '#ff9a3d', '#fff3d0']; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c[i % 4], side: THREE.DoubleSide, roughness: .7 })); m.position.set(Math.cos(a) * .098, .026, Math.sin(a) * .113); m.lookAt(m.position.x * 3, .12, m.position.z * 3); m.rotateX(Math.PI / 2); m.scale.setScalar(.36); this.crown.add(m); } this.hat.add(this.crown); }
  simulateBraid(dt, windV, vel) {
    const a = new V(0, .035, -.105).applyMatrix4(this.head.matrixWorld), seg = .042, h = Math.min(dt, .033);
    this.braid.forEach((b, i) => { if (!b.init || b.p.distanceTo(a) > 1.2) { b.p.copy(a).y -= i * seg; b.o.copy(b.p); b.init = true; } if (!i) { b.p.copy(a); return; } const v = b.p.clone().sub(b.o).multiplyScalar(.93); b.o.copy(b.p); b.p.add(v).add(new V(windV.x * .9 - vel.x * .25, -9.8, windV.z * .9 - vel.z * .25).multiplyScalar(h * h)); });
    const back = new V(), c = new V();
    for (let k = 0; k < 4; k++) for (let i = 1; i < this.braid.length; i++) {
      const A = this.braid[i - 1].p, B = this.braid[i].p, d = B.clone().sub(A), l = d.length() || 1, e = (l - seg) / l; if (i > 1) { A.addScaledVector(d, e * .5); B.addScaledVector(d, -e * .5); } else B.addScaledVector(d, -e);
      this.torso.localToWorld(c.set(0, THREE.MathUtils.clamp(this.torso.worldToLocal(back.copy(B)).y, 0, .5), 0)); const o = B.clone().sub(c); const L = o.length(); if (L < .135) B.addScaledVector(o.normalize(), .135 - L);
    }
    this.braid.forEach((b, i) => { b.m.position.copy(b.p); const n = this.braid[Math.min(i + 1, this.braid.length - 1)].p, q = this.braid[Math.max(0, i - 1)].p; b.m.quaternion.setFromUnitVectors(new V(0, -1, 0), n.clone().sub(q).normalize()); });
  }
  hand(i, out) { return out.set(0, -.27, .01).applyMatrix4(this.arms[i].b.matrixWorld); }
}
