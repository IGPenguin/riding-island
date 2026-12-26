// Eva's boat. She meant to leave in it, and it was nearly finished for years. The front is very good.
// One rib is missing, because she needed something to sit on more than she needed a boat.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, noise, shoreR } from './island.js';
import { floor, addShade } from './shade.js';
import { addLOD } from './world.js';
import { oldWood, matter } from './matter.js';
import { timber } from './landwood.js';
import { plankUv, palmThatch, thatchMat, rope, ropeMat } from './landcamp.js';
import { boulder, dice } from './rock.js';
import { creeper } from './overgrown.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI } = Math, TAU = PI * 2, v = (x, y, z) => new V(x, y, z), ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** half its length; how many ribs on each side, and which one is gone; where along the shore it lies, and how far inland */
const L = 3.5, RIBS = 11, GONE = 6, BEARING = 1.47, INLAND = 27;
/** the shape: half as wide as this at s (-1 stern .. 1 bow); height of keel and gunwale there */
const beam = s => 1.24 * max(0, 1 - abs(s) ** (s < 0 ? 4.5 : 2.5)) ** (s < 0 ? .62 : .85), keel = s => .60 + .06 * s * s + (s > .7 ? ((s - .7) / .3) ** 2 * .55 : 0), top = s => 1.62 + .52 * max(0, s) ** 2 + .16 * min(0, s) ** 2, hull = (s, u, side, k = 1) => v(s * L + ss(.55, 1, s) * (.22 * u - .02) + ss(.6, 1, -s) * -.07 * u, keel(s) + (top(s) - keel(s)) * u ** 1.35, side * k * (beam(s) * sin(min(1.04, u) * PI / 2) ** .85 + .035));
export class IdasBoat {
  constructor(S) {
    this.S = S; const r = shoreR(BEARING) - INLAND; let [x, z] = S.flat(cos(BEARING) * r, sin(BEARING) * r, 10, 4); this.x = x; this.z = z; this.yaw = atan2(z, x) + .28; let y = 0; for (let i = 0; i < 9; i++) { const [X, Z] = this.out((i / 8 - .5) * 6, 0); y += height(X, Z) / 9; } this.y = y;
    const G = this.G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = -this.yaw; S.group.add(G); G.updateMatrixWorld(true); const M = (g, m, o = {}) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; (o.in || G).add(q); if (o.live) q.userData.live = true; return q; };
    this.fine = oldWood('#a8713c', .55, true); const grey = oldWood('#8f8272', .9, true), dark = oldWood('#6d5a47', .9, true), near = this.near = [M(this.frame(), dark), M(this.planks(), grey), M(this.yard(), dark), M(this.boards(), grey), M(palmThatch(4.1, 2.45, 5, 11).applyMatrix4(new THREE.Matrix4().makeBasis(v(1, 0, 0), v(0, -.435, -.900), v(0, .900, -.435)).setPosition(-1.15, 3.15, 0)), thatchMat())];
    near.push(G.add(creeper([{ at: [-3.55, this.dip(-3.55, .3), .5], n: [-1, 0], w: 1.3, h: 1.5, k: 1.5 }, { at: [-2.6, this.dip(-2.6, -1.9), -1.9], r: .075, w: .5, h: 2.5, k: 2 }, { at: [-1.7, this.dip(-1.7, 1.2), 1.22], n: [0, 1], w: 2.2, h: 1.1, k: 1.0, off: .22 }], 17)).children.at(-1));
    { const q = new THREE.Group(); G.add(q); this.rib = M(this.oneRib(GONE, -1), dark, { in: q, live: 1 }); this.rib.visible = false; near.push(q); }
    // her tools: a chest under the stern that has not been opened for sixty years
    const C = this.chest = new THREE.Group(), cx = -4.75, cz = -.95; C.position.set(cx, this.dip(cx, cz), cz); C.rotation.y = -.45; G.add(C); M(this.box(), dark, { in: C }); this.lid = new THREE.Group(); this.lid.position.set(0, .40, -.24); this.lid.userData.live = true; C.add(this.lid); M(this.cover(), dark, { in: this.lid, live: 1 }); near.push(C);
    // and what she sat on instead: a crooked timber on two stones, with a view
    const [bx, bz] = this.out(-1.5, 15.5), B = this.bench = new THREE.Group(); this.seat = { x: bx, z: bz }; B.position.set(bx, height(bx, bz), bz); B.rotation.y = -atan2(bz, bx) + PI / 2; S.group.add(B); const st = matter('field2', { color: '#a89c8b' }, 'q*=.62+.34*b+.22*c+.18*d;', 1, 12); for (const k of [-1, 1]) { const q = M(this.white(boulder(70 + k, { detail: 2, n: 9 }).scale(.24, .26, .25)), st, { in: B }); q.position.set(k * .52, .10, 0); }
    const w = this.wood = M(this.oneRib(GONE, -1, true), dark, { in: B, live: 1 }); w.position.set(0, .33, 0); addLOD({ x: bx, z: bz, r: 0, near: [B], d: 90 });
    const far = [M(this.frame(1), dark), M(this.planks(1), grey)]; far[1].visible = far[0].visible = false; addLOD({ x, z, r: 0, near, far, d: 85 });
    for (const [a, b, q] of [[-2.8, 0, 1.0], [-1.4, 0, 1.2], [0, 0, 1.25], [1.4, 0, 1.15], [2.6, 0, .75], [3.5, 0, .3], [cx, cz, .42], [-2.6, -1.9, .16], [-2.6, 1.9, .16], [1.0, -1.9, .16], [1.0, 1.9, .16], [1.6, -3.0, .30], [2.9, -3.15, .30], [2.25, -3.08, .3], [-.6, 3.0, .4], [.5, 3.0, .4]]) { const [X, Z] = this.out(a, b); S.solids.push({ x: X, z: Z, r: q, h: 1.6 }); } S.solids.push({ x: bx, z: bz, r: .34, h: .5 });
    S.clear(x, z, 6.5); S.clear(bx, bz, 3.2); floor(x, z, 3.1); floor(...this.out(-3.6, -.6), 1.6); floor(bx, bz, 1.1); addShade(x, z, 4.6, .55); S.spot('boat', x, z, 20); S.gift('boat', -4.1, this.dip(-4.1, -1.7), -1.7, 0, G); { const [X, Z] = this.out((GONE / (RIBS - 1) * 1.64 - .82) * L, -1.75); this.gap = { x: X, z: Z }; }
  }
  out(x, z) { const c = cos(this.yaw), s = sin(this.yaw); return [this.x + x * c - z * s, this.z + x * s + z * c]; }
  /** the sand there, seen from the boat */
  dip(x, z) { const [X, Z] = this.out(x, z); return height(X, Z) - this.y; }
  white(g, k = 1) { const n = g.index ? g.toNonIndexed() : g, c = new Float32Array(n.attributes.position.count * 3).fill(k); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); return n; }
  /** a sawn piece: size, place, turn, shade */
  sawn(w, h, d, x, y, z, ry = 0, rz = 0, rx = 0, k = 1) { const g = plankUv(new THREE.BoxGeometry(w, h, d), w, h, d, x * 3 + z * 7 + y) || null, q = g || new THREE.BoxGeometry(w, h, d); q.applyMatrix4(new THREE.Matrix4().compose(v(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), v(1, 1, 1))); return this.white(q, k); }
  oneRib(i, side, flat) {
    const s = i / (RIBS - 1) * 1.64 - .82, p = []; for (let j = 0; j <= 7; j++) p.push(hull(s, j / 7 * 1.05, side, .955)); const o = p[3].clone(); if (flat) for (const q of p) { q.sub(o); q.set(q.z * 1.02 + .06, (q.y > 0 ? .5 : .5) * abs(q.y) * -.35 + .06, q.y * .55); }
    const g = timber(p, t => .058 - .012 * t, { seg: 7, rings: 12, rough: .10, seed: 30 + i + (side > 0 ? 20 : 0), col: (t, a, y) => .74 + .22 * noise(t * 7 + i, side + 3) }); return g.index ? g.toNonIndexed() : g;
  }
  /** keel, stem, stern post, ribs, the logs it stands on */
  frame(far) {
    const l = [], T = (p, r, o) => { const g = timber(p, typeof r === 'function' ? r : () => r, { seg: far ? 5 : 9, rings: far ? 6 : 16, rough: .10, ...o }); l.push(g.index ? g.toNonIndexed() : g); }, k = Array.from({ length: 9 }, (_, i) => { const s = i / 8 * 1.86 - .98; return v(s * L, keel(s) - .03, 0); }); T(k, .085, { seed: 4 }); T([v(3.02, .74, 0), v(3.40, 1.04, 0), v(3.60, 1.55, 0), v(3.60, 2.16, 0)], t => .095 + .055 * t * t, { seed: 5 }); T([v(-3.44, .56, 0), v(-3.50, 1.2, 0), v(-3.56, 1.92, 0)], .085, { seed: 6 });
    for (let i = 0; i < RIBS; i++) for (const s of [-1, 1]) if (!(i === GONE && s < 0)) { if (far && i % 2) continue; l.push(this.oneRib(i, s)); } if (!far) for (const s of [-1, 1]) T(Array.from({ length: 11 }, (_, i) => hull(i / 10 * 1.93 - .96, 1.0, s, .93)), .036, { seed: 8 + s, seg: 6 }); // the inner rail
    for (const x of [-2.1, -.1, 1.9]) { const a = this.dip(x, -.9), b = this.dip(x, .9), y = keel(x / L) - .20; T([v(x, y, -1.0), v(x + .03, y, 0), v(x, y, 1.0)], .125, { seed: 9 + x }); for (const [z, h] of [[-.72, a], [.72, b]]) T([v(x - .02, h - .25, z), v(x, y - .1, z * .96)], .10, { seed: 12 + x + z, rings: 5 }); }
    return mergeGeometries(l);
  }
  /** seven strakes on one side, three and a half on the other */
  planks(far) {
    const P = [], N = [], C = [], U = [], I = [], q = dice(19), n = far ? 8 : 26, strake = (side, a, b, s0, s1, seed) => { const k = .70 + .42 * noise(seed, 2), o = P.length / 3, th = .030; for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n, A = hull(s, a, side), B = hull(s, b, side), T = hull(min(.985, s + .02), (a + b) / 2, side).sub(hull(s - .02, (a + b) / 2, side)), nn = B.clone().sub(A).cross(T).normalize().multiplyScalar(-side); if (nn.z * side < 0) nn.negate(); const e = (.006 + .012 * noise(s * 4 + seed, 7)) * (1 + 1.5 * ss(.96, 1, abs(s))); for (const [p, m] of [[A, 0], [B, 0], [A, 1], [B, 1]]) { const w = p.clone().addScaledVector(nn, m ? th + e : e); P.push(w.x, w.y, w.z); N.push(...(m ? nn : nn.clone().negate()).toArray()); const c = k * (.92 + .16 * noise(s * 9 + seed, m)); C.push(c, c * .98, c * .95); U.push(s * L * .5 + noise(seed, 5) * 7, (p === A ? 0 : .11) + noise(seed, 9) * 5); }
        if (i) { const e0 = o + (i - 1) * 4, f = o + i * 4, Q = (w, x, y, z) => side > 0 ? I.push(w, x, y, w, y, z) : I.push(w, y, x, w, z, y); Q(e0 + 2, f + 2, f + 3, e0 + 3); Q(e0, e0 + 1, f + 1, f); Q(e0 + 3, f + 3, f + 1, e0 + 1); Q(e0, f, f + 2, e0 + 2); } } };
    const m = 8, W = i => [.10 + i / m * .92, .10 + (i + 1) / m * .92 - .010]; for (let i = 0; i < 7; i++) strake(1, ...W(i), -.99, .995, i + 1); for (let i = 0; i < 3; i++) strake(-1, ...W(i), -.99, .995, i + 20); strake(-1, ...W(3), -.99, .02, 31);
    const g = new THREE.BufferGeometry(); for (const [k, a, w] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', U, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, w)); g.setIndex(I); return g;
  }
  /** what is left of the roof over it, and a log to saw on */
  yard() {
    const l = [], T = (p, r, seed, o = {}) => { const g = timber(p, typeof r === 'function' ? r : () => r, { seg: 8, rings: 10, rough: .14, seed, ...o }); l.push(g.index ? g.toNonIndexed() : g); }; const post = (x, z, h, lx, lz, s) => T([v(x, this.dip(x, z) - .4, z), v(x + lx * .4, h * .5, z + lz * .4), v(x + lx, h, z + lz)], t => .085 - .02 * t, s);
    post(-2.6, -1.9, 2.05, .02, .04, 41); post(-2.6, 1.9, 2.00, 0, -.05, 42); post(1.0, -1.9, 2.10, .05, .02, 43); post(1.0, 1.9, 1.35, .22, .12, 44, { torn: .5 }); post(-2.6, 0, 3.0, .02, 0, 45); T([v(-3.3, 3.02, .02), v(-1, 3.06, -.02), v(1.35, 2.92, .03)], .062, 46); T([v(-3.1, 2.05, -1.86), v(-.8, 2.10, -1.88), v(1.4, 2.12, -1.86)], .055, 47); T([v(-3.05, 2.02, 1.86), v(-1.1, 1.12 + .5 * this.dip(1, 2.6), 2.25), v(.95, this.dip(.95, 2.6) + .05, 2.62)], .052, 48);
    for (const [x, d] of [[-3.0, 0], [-2.1, .04], [-1.2, -.03], [-.3, .02], [.6, 0]]) T([v(x, 3.08, .03), v(x + d, 2.55, -1.05), v(x, 1.98, -2.25)], .036, 50 + x, { seg: 6, rings: 6 }); for (const [x, e] of [[-3.0, 1], [-1.9, .62]]) T([v(x, 3.06, 0), v(x + .03, 3.06 - 1.12 * e, 2.2 * e)], .034, 60 + x, { seg: 6, rings: 5, torn: e < 1 ? .4 : 0 });
    for (const x of [1.6, 2.9]) { const y = this.dip(x, -3.08); for (const s of [-1, 1]) T([v(x + .02, y + .02, -3.08 + s * .34), v(x, y + .62, -3.08 - s * .10)], .036, 70 + x + s, { seg: 6, rings: 4 }); T([v(x - .02, y + .56, -3.42), v(x, y + .57, -2.74)], .040, 80 + x, { seg: 6, rings: 4 }); } return mergeGeometries(l);
  }
  /** a plank she had begun to saw, and a pile she never touched again */
  boards() { const l = [], y = this.dip(2.2, -3.08), q = dice(5); l.push(this.sawn(2.5, .035, .22, 2.2, y + .62, -3.08, .03, .01, 0, .95)); for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) if (!(r === 3 && i !== 1)) l.push(this.sawn(q.r(1.9, 2.5), .034, .20, q.r(-.12, .12), this.dip(0, 3.0) + .05 + r * .040, 2.76 + i * .23, q.r(-.03, .03) + (r === 3 ? .16 : 0), 0, 0, q.r(.62, 1.1))); for (const x of [-.8, .8]) l.push(this.sawn(.10, .06, .8, x, this.dip(x, 3.0), 3.0, 0, 0, 0, .7)); return mergeGeometries(l); }
  /** the horse at the bow is carved after a real one, as soon as there is one to look at: head and neck of the mare, in wood, with a mane like waves. The only part of the boat that was ever sanded */
  carve(H) {
    let M = null; H.root.traverse(m => { if (m.isSkinnedMesh && m.geometry.attributes.mn && !M) M = m; }); if (!M || this.horse) return; const p = M.geometry.attributes.position, nr = M.geometry.attributes.normal, I = M.geometry.index.array, P = [], N = [], C = [], U = [], tilt = .30, c = cos(tilt), s = sin(tilt), K = 1.12, cut = 1.93;
    // from the model (z ahead) to the bow (x ahead), leaning back a little
    const turn = (x, y, z) => { const X = z - .66, Y = y - 1.27; return [(X * c - Y * s) * K, (X * s + Y * c) * K, -x * K]; }, put = (x, y, z, nx, ny, nz, k) => { const q = turn(x, y, z); P.push(3.62 + q[0], 2.02 + q[1], q[2]); N.push(nz * c - ny * s, nz * s + ny * c, -nx); k *= .84 + .26 * noise(y * 9 + x * 14, z * 7 + 3); C.push(k, k, k); U.push((y + z) * .42, (z - y) * .5 + x * .7); };
    for (let i = 0; i < I.length; i += 3) { if (Math.max(...[0, 1, 2].map(k => p.getY(I[i + k]) + p.getZ(I[i + k]))) < cut) continue; for (let k = 0; k < 3; k++) { const q = I[i + k], e = max(0, cut - p.getY(q) - p.getZ(q)) / 2; put(p.getX(q), p.getY(q) + e, p.getZ(q) + e, nr.getX(q), nr.getY(q), nr.getZ(q), 1); } }
    // along the crest, lock over lock
    const top = []; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i), u = (y + z - 2.02) / 1.32; if (abs(p.getX(i)) > .03 || u < 0 || u > 1) continue; const b = Math.floor(u * 15), h = y - z; if (!top[b] || h > top[b][2]) top[b] = [y, z, h]; } const add = (g, k) => { const q = g.index ? g.toNonIndexed() : g, a = q.attributes; for (let i = 0; i < a.position.count; i++) put(a.position.getX(i), a.position.getY(i), a.position.getZ(i), a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i), k); };
    top.filter(Boolean).forEach(([y, z], i) => add(new THREE.SphereGeometry(1, 11, 8).scale(.030, .085, .040).applyMatrix4(new THREE.Matrix4().compose(v(0, y - .012, z + .006), new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.15 + .12 * (i % 2), 0, 0)), v(1, 1, 1))), .72 + .16 * (i % 2)));
    for (const e of [-1, 1]) add(new THREE.SphereGeometry(.034, 12, 9).translate(e * .150, 1.950, 1.282), .42);
    const g = new THREE.BufferGeometry(); for (const [k, a, w] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', U, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, w)); const m = this.horse = new THREE.Mesh(g, this.fine); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; this.G.add(m); m.updateMatrixWorld(true); this.near.push(m);
  }
  box() { const l = [], w = .82, d = .46, h = .38; l.push(this.sawn(w, h, .03, 0, h / 2, d / 2, 0, 0, 0, .9), this.sawn(w, h, .03, 0, h / 2, -d / 2, 0, 0, 0, .7), this.sawn(.03, h, d, w / 2, h / 2, 0, 0, 0, 0, .85), this.sawn(.03, h, d, -w / 2, h / 2, 0, 0, 0, 0, .8), this.sawn(w, .03, d, 0, .05, 0, 0, 0, 0, .45)); for (const [x, a] of [[-.22, .1], [.02, -.15], [.2, .3]]) l.push(this.sawn(.26, .05, .055, x, .16, .02 + a * .2, a, 0, 0, 1.1)); return mergeGeometries(l); }
  cover() { const l = []; for (const z of [.12, .36]) l.push(this.sawn(.88, .03, .235, 0, .015, z - .005, 0, 0, 0, .8 + z * .4)); for (const x of [-.32, .32]) l.push(this.sawn(.06, .02, .46, x, .038, .24, 0, 0, 0, .6)); return mergeGeometries(l); }
  /** how far things are: 0 as she found it, 1 she has the timber, 2 the boat has all its ribs */
  state(k) { this.wood.visible = k < 1; this.rib.visible = k > 1; this.open = k > 1 ? 1 : 0; this.lid.rotation.x = -1.75 * this.open; this.lid.updateMatrix(); }
}
