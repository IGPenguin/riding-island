// Things to gather by hand: bananas, fallen coconuts, flowers, and fur the goats leave on the bushes. Everything grows back.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore, shoreR, fresh, noise } from './island.js';
let sd = 91; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
export class Forage {
  constructor(bananas, flowers, solids, herds, tufts) {
    this.group = new THREE.Group(); this.spots = []; const o = new THREE.Object3D();
    const add = (id, n, label, geo, mat, list) => { const m = new THREE.InstancedMesh(geo, mat, list.length); m.castShadow = id === 'banana'; m.receiveShadow = true; list.forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.set(p.rx || 0, p.ry || 0, 0); o.scale.setScalar(p.s || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); this.spots.push({ id, n, label, x: p.px ?? p.x, z: p.pz ?? p.z, m, i, matrix: o.matrix.clone(), back: 0 }); }); m.computeBoundingSphere(); this.group.add(m); };
    // banana bunches: curved fingers in three tiers
    const f = []; for (let t = 0; t < 3; t++) for (let i = 0; i < 7; i++) { const g = new THREE.TorusGeometry(.13, .021, 5, 5, 1.35).rotateZ(-.65).translate(-.05, 0, 0); const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, p.getZ(k) * 1.1); g.rotateY(i / 7 * 6.283 + t * .4); g.translate(0, -t * .10, 0); f.push(g); } f.push(new THREE.CylinderGeometry(.018, .012, .42, 6).translate(0, .02, 0)); const bg = mergeGeometries(f), c = new Float32Array(bg.attributes.position.count * 3), y = new THREE.Color('#f2c22e'), gr = new THREE.Color('#8fa83a'), q = new THREE.Color(); for (let i = 0; i < c.length / 3; i++) { const P = bg.attributes.position; q.copy(y).lerp(gr, THREE.MathUtils.clamp(noise(P.getX(i) * 14, P.getY(i) * 14 + P.getZ(i) * 9) * 1.4 - .55, 0, 1)); c.set([q.r, q.g, q.b], i * 3); } bg.setAttribute('color', new THREE.BufferAttribute(c, 3));
    add('banana', 3, 'Pick bananas', bg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55 }), bananas.map(([x, z, s]) => { const a = rr(0, 6.283); return { x: x + Math.cos(a) * .20 * s, z: z + Math.sin(a) * .20 * s, y: height(x, z) + 1.02 * s, s: s * 1.05, ry: a, px: x, pz: z }; }));
    // coconuts lying under palms
    const nuts = []; for (const p of solids.filter(s => s.tree)) if (rnd() < .13) { const a = rr(0, 6.283), x = p.x + Math.cos(a) * 1.25, z = p.z + Math.sin(a) * 1.25; if (offshore(x, z) < -9 && fresh(x, z) > 1) nuts.push({ x, z, y: height(x, z) + .10, rx: rr(0, 3), ry: a }); }
    add('coconut', 1, 'Take the coconut', new THREE.IcosahedronGeometry(.135, 1).scale(1, 1.18, 1), new THREE.MeshStandardMaterial({ color: '#6f4a26', roughness: .85 }), nuts);
    // tufts of goat fur, thickest around the herds
    const t = [], fg = []; for (let i = 0; i < 9; i++) fg.push(new THREE.IcosahedronGeometry(.09 + .05 * rnd(), 1).scale(1, .7, 1).translate(rr(-.12, .12), rr(0, .12), rr(-.12, .12))); const fur = mergeGeometries(fg), fp = fur.attributes.position; for (let i = 0; i < fp.count; i++) { const k = 1 + .35 * noise(fp.getX(i) * 60, fp.getZ(i) * 60 + fp.getY(i) * 40); fp.setXYZ(i, fp.getX(i) * k, fp.getY(i) * k, fp.getZ(i) * k); } fur.computeVertexNormals();
    for (const [a, inl] of herds) for (let i = 0; i < 9; i++) { const r = shoreR(a) - inl, x = Math.cos(a) * r + rr(-15, 15), z = Math.sin(a) * r + rr(-15, 15); if (offshore(x, z) < -12 && fresh(x, z) > 2) t.push({ x, z, y: height(x, z) + .06, ry: rr(0, 6), s: rr(1.1, 1.6) }); }
    add('fur', 1, 'Gather fur', fur, new THREE.MeshStandardMaterial({ color: '#f3ead8', roughness: 1 }), t);
    // clams in the wet sand
    const cl = []; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283 + rr(-.07, .07), r = shoreR(a) - rr(1.5, 4.5); cl.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: height(Math.cos(a) * r, Math.sin(a) * r) + .025, ry: rr(0, 6), s: rr(.9, 1.3) }); } const cg = new THREE.SphereGeometry(.10, 12, 6).scale(1.15, .5, .9), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) { const k = 1 + .05 * Math.sin(Math.hypot(cp.getX(i), cp.getZ(i) + .08) * 160); cp.setY(i, cp.getY(i) * k); } cg.computeVertexNormals(); add('clam', 1, 'Dig up the clam', cg, new THREE.MeshStandardMaterial({ color: '#8f8b93', roughness: .45 }), cl);
    this.cells = new Map(); for (const p of tufts) { const q = { id: 'grass', n: 2, label: 'Gather grass', x: p.x, z: p.z, m: p.m, i: p.i, matrix: p.matrix, back: 0 }, k = (p.x >> 1) + '|' + (p.z >> 1); (this.cells.get(k) || this.cells.set(k, []).get(k)).push(q); } this.mown = [];
    for (const p of flowers) this.spots.push({ id: 'flower', n: 1, label: 'Pick the flower', x: p.x, z: p.z, m: p.m, i: p.i, matrix: p.matrix, back: 0 });
  }
  /** the nearest tuft of tall grass within arm's reach */
  tuft(p) { let b = null, d = 1.7; const X = p.x >> 1, Z = p.z >> 1; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const s of this.cells.get((X + i) + '|' + (Z + j)) || []) { if (s.back > 0) continue; const e = Math.hypot(s.x - p.x, s.z - p.z); if (e < d) { d = e; b = s; } } return b; }
  take(s) { s.back = 260; if (s.id === 'grass') this.mown.push(s); s.m.setMatrixAt(s.i, ZERO); s.m.instanceMatrix.needsUpdate = true; }
  near(id, p) { let b = null, d = 1e9; for (const s of this.spots) { if (s.back > 0 || !id.includes(s.id)) continue; const e = (s.x - p.x) ** 2 + (s.z - p.z) ** 2; if (e < d) { d = e; b = s; } } return b; }
  update(dt, me) { this.mown = this.mown.filter(s => s.back > 0); for (const s of this.mown.length ? this.spots.concat(this.mown) : this.spots) if (s.back > 0 && (s.back -= dt) <= 0) { if (Math.hypot(s.x - me.x, s.z - me.z) < 25) s.back = 5; else { s.back = 0; s.m.setMatrixAt(s.i, s.matrix); s.m.instanceMatrix.needsUpdate = true; } } }
}
