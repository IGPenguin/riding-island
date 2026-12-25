// What grows without anybody asking: wild carrots with their lace, garlic in the shade, tomatoes gone wild from somebody's garden, and brambles.
// The plants stay; what she takes comes back after a while. A few go into the pot, and everything can be sown at home.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore, fresh, share, CONE } from './island.js';
import { pathAt, reserved } from './shade.js';
import { grassAt, windy, glow, addLOD } from './world.js';
import { dice } from './rock.js';
const V = THREE.Vector3, { sin, cos, PI, max, min, abs, hypot, sqrt } = Math, TAU = PI * 2;
/** a bent ribbon with a fold: leaf, stalk or petal. a: turn, el: how steep, drop: how far it bends over */
function strap(P, C, I, at, L, w, a, el, drop, col, n = 5, tip = .9) { let x = 0, y = 0, e = el; const b0 = P.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, W = w * sin(PI * min(1, .14 + t * tip)) ** .75; for (const s of [-1, 0, 1]) { P.push(at.x + cos(a) * x - sin(a) * s * W, at.y + y - (s ? 0 : W * .30), at.z + sin(a) * x + cos(a) * s * W); const k = .58 + .5 * t + (s ? 0 : .16); C.push(col[0] * k, col[1] * k, col[2] * k); } x += cos(e) * L / n; y += sin(e) * L / n; e -= drop / n; if (i < n) for (const s of [0, 1]) { const b = b0 + i * 3 + s; I.push(b, b + 1, b + 3, b + 1, b + 4, b + 3); } } return new V(at.x + cos(a) * x, at.y + y, at.z + sin(a) * x); }
const made = (P, C, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
const ball = (r, sy, col, x, y, z, dark = .35, u = 9, w = 6) => { const g = new THREE.SphereGeometry(r, u, w), p = g.attributes.position, c = new Float32Array(p.count * 3); g.deleteAttribute('uv'); for (let i = 0; i < p.count; i++) { const k = 1 - dark * max(0, -p.getY(i) / r); c.set(col.map(v => v * k), i * 3); p.setY(i, p.getY(i) * sy); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g.translate(x, y, z); };
/** lace on tall stalks, feathers at the foot */
function carrot(seed) {
  const q = dice(seed), P = [], C = [], I = [], G = [.13, .20, .045], W = [.90, .87, .74]; for (let i = 0; i < 9; i++) { const a = i * 2.4, L = q.r(.28, .42), el = q.r(.7, 1.15); let at = new V(0, 0, 0); strap(P, C, I, at, L, .007, a, el, 1.1, G, 5); for (let k = 1; k < 7; k++) for (const s of [-1, 1]) { const t = k / 7, r = L * t * .78, y = sin(el - t * .5) * L * t * .86; strap(P, C, I, new V(cos(a) * r, y, sin(a) * r), .075 * (1 - t * .6), .011, a + s * 1.0, .35, .7, G, 2); } }
  for (let i = 0; i < 3; i++) { const a = q.r(0, TAU), H = q.r(.68, 1.0), top = strap(P, C, I, new V(0, 0, 0), H, .007, a, 1.42, .16, [.17, .23, .06], 5, .6); for (let k = 0; k < 17; k++) { const b = k * 2.4, r = .105 * sqrt(k / 17), e = new V(top.x + cos(b) * r, top.y + .038 - r * .22, top.z + sin(b) * r); strap(P, C, I, top, .06, .0022, b, 1.1, .5, G, 1); for (let m = 0; m < 4; m++) strap(P, C, I, e, .027, .015, b + m * 1.57, .25, .2, W, 1); } } return made(P, C, I);
}
/** straps that hang over, and a white star of flowers */
function garlic(seed) {
  const q = dice(seed), P = [], C = [], I = [], G = [.11, .20, .05]; for (let i = 0; i < 10; i++) strap(P, C, I, new V(cos(i * 2.4) * .02, 0, sin(i * 2.4) * .02), q.r(.24, .36), q.r(.015, .023), i * 2.4 + q.r(-.3, .3), q.r(1.0, 1.4), q.r(1.2, 2.1), G, 7); for (let i = 0; i < 2; i++) { const top = strap(P, C, I, new V(0, 0, 0), q.r(.34, .44), .005, q.r(0, TAU), 1.45, .2, [.18, .27, .08], 5, .6); for (let k = 0; k < 16; k++) { const u = 1 - 2 * (k + .5) / 16, r = sqrt(1 - u * u), b = k * 2.4, e = new V(top.x + cos(b) * r * .036, top.y + .02 + u * .032, top.z + sin(b) * r * .036); for (let m = 0; m < 5; m++) strap(P, C, I, e, .016, .0052, b + m * 1.257, .5 + u * .6, .4, [.96, .96, .90], 1); } } return made(P, C, I);
}
/** a plant that has fallen over its own weight and gone on growing. Second: the fruit */
function tomato(seed) {
  const q = dice(seed), P = [], C = [], I = [], G = [.105, .17, .035], F = []; for (let i = 0; i < 9; i++) { const a = i * 2.4 + q.r(-.2, .2), L = i < 3 ? q.r(.62, .78) : q.r(.50, .72); let at = new V(cos(a) * .05, 0, sin(a) * .05), el = i < 3 ? 1.5 : 1.22; for (let k = 0; k < 5; k++) { const b = a + q.r(-.35, .35), to = strap(P, C, I, at, L / 5, .007, b, el, .1, [.15, .20, .05], 1, .5); for (const s of [-1, 1]) { const n = to.clone(); for (let m = 0; m < 3; m++) { const r = .040 * (m + .4); strap(P, C, I, new V(n.x + cos(b + s * 1.1) * r, n.y + .006, n.z + sin(b + s * 1.1) * r), .115 - .012 * m, .034, b + s * (m === 2 ? 1.1 : .2 + m * 1.1), .42, 1.3, G, 3); } } if (k > 0 && q() < .62) { const n = 1 + (q() * 3 | 0); for (let m = 0; m < n; m++) { const u = q(), r = q.r(.019, .027), x = to.x + q.r(-.03, .03), z = to.z + q.r(-.03, .03), y = max(r, to.y - .035 - m * .026); F.push(ball(r, .88, u < .18 ? [.62, .60, .12] : u < .4 ? [.92, .42, .08] : [.86, .085, .045], x, y, z)); } } at = to; el -= i < 3 ? .22 : .40; } } return [made(P, C, I), mergeGeometries(F.map(g => g.index ? g.toNonIndexed() : g))];
}
/** long arching canes with thorns, leaves in threes, berries from green over red to black */
function bramble(seed) {
  const q = dice(seed), P = [], C = [], I = [], G = [.085, .14, .03], F = []; for (let i = 0; i < 17; i++) { const a = i * 2.4, L = q.r(.75, 1.25) * (i < 6 ? .85 : 1), n = 8; let at = new V(cos(a) * .10, 0, sin(a) * .10), el = i < 6 ? 1.5 : q.r(1.05, 1.4); for (let k = 0; k < n; k++) { const to = strap(P, C, I, at, L / n, .007, a + .10 * sin(k + i), el, .05, [.24, .09, .06], 1, .5); el -= 2.2 / n * (.45 + k / n * 1.1); if (to.y < .03) break; for (const s of [1, -1]) { const b = a + s * q.r(.7, 1.3); for (const [d, l] of [[0, .115], [-.85, .092], [.85, .092]]) strap(P, C, I, new V(to.x + cos(b) * .025, to.y + .008, to.z + sin(b) * .025), l, .040, b + d, q.r(.2, .7), 1.1, G, 2); } if (k > 2 && q() < .50) { const m = 2 + (q() * 2 | 0); for (let j = 0; j < m; j++) { const u = q(), r = q.r(.0115, .0155), c = u < .15 ? [.22, .28, .07] : u < .42 ? [.50, .04, .04] : [.030, .010, .030], x = to.x + q.r(-.03, .03), y = to.y - .012 - j * .012, z = to.z + q.r(-.03, .03); const g = ball(r, 1.18, c, 0, 0, 0, .25, 8, 6), p = g.attributes.position; for (let e = 0; e < p.count; e++) { const v = 1 + .13 * sin(Math.atan2(p.getZ(e), p.getX(e)) * 4 + p.getY(e) / r * 5); p.setXYZ(e, p.getX(e) * v, p.getY(e), p.getZ(e) * v); } g.computeVertexNormals(); F.push(g.translate(x, y, z)); } } at = to; } } return [made(P, C, I), mergeGeometries(F.map(g => g.index ? g.toNonIndexed() : g))];
}
/** how many patches, plants in one, how far apart, what she says it is, where it likes to be: 0 no, 1 yes */
export const WILD = {
  carrot: { n: 13, k: 5, r: 1.9, gives: 2, label: 'Dig up wild carrots', make: carrot, likes: (x, z, g) => g * (1 - share('jungle', x, z) * .9) },
  garlic: { n: 11, k: 6, r: 1.3, gives: 1, label: 'Dig up wild garlic', make: garlic, likes: (x, z, g) => min(1, share('jungle', x, z) * 1.6) },
  tomato: { n: 7, k: 3, r: 1.7, gives: 3, label: 'Pick wild tomatoes', make: tomato, fruit: 1, likes: (x, z, g) => g },
  berry: { n: 12, k: 3, r: 1.9, gives: 3, label: 'Pick the berries', make: bramble, fruit: 1, likes: (x, z, g) => g * .8 + .2 * share('jungle', x, z) },
};
let M = null; export const greens = () => M ??= { leaf: glow(windy(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .72 }), 'transformed+=lw*g*.16*position.y*position.y;'), .30), fruit: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .30 }) };
const SHAPE = {}; export const shapeOf = k => SHAPE[k] ??= [WILD[k].make(k.length * 31 + 7)].flat();
export class WildFood {
  constructor(s) { this.s = s; this.P = []; this.G = new THREE.Group(); s.group.add(this.G); this.grow(); }
  /** the same places on every visit */
  grow() {
    const s = this.s, solids = s.c.solids, o = new THREE.Object3D(), all = []; let sd = 4211; for (const k in WILD) {
      const W = WILD[k], q = dice(sd += 97), [body, fruit] = shapeOf(k), m = greens(); let n = 0; for (let t = 0; t < 2600 && n < W.n; t++) {
        const x = -640 + q() * 1140, z = -500 + q() * 1000, g = grassAt(x, z); if (offshore(x, z) > -14 || fresh(x, z) < 4 || hypot(x, z) < CONE.R + 6 || g < .5 || pathAt(x, z) > .05 || reserved(x, z, 3) || q() > W.likes(x, z, g) || abs(height(x + 1.5, z) - height(x - 1.5, z)) + abs(height(x, z + 1.5) - height(x, z - 1.5)) > 1.1 || all.some(p => hypot(p.x - x, p.z - z) < (p.k === k ? 95 : 26))) continue;
        const L = []; for (let i = 0; i < W.k * 3 && L.length < W.k; i++) { const a = i * 2.4 + q(), r = W.r * sqrt((i + .4) / W.k) * q.r(.6, 1), X = x + cos(a) * r, Z = z + sin(a) * r; if (solids.some(e => abs(e.x - X) < 3 && hypot(e.x - X, e.z - Z) < (e.r || .3) + .55) || reserved(X, Z, 1)) continue; L.push([X, height(X, Z) - .012, Z, q.r(0, TAU), q.r(.86, 1.2)]); if (k !== 'carrot') for (let j = 0; j < (W.fruit ? 5 : 1); j++) s.c.mow?.(X + (j ? cos(j * 1.57) * .42 : 0), Z + (j ? sin(j * 1.57) * .42 : 0)); } if (L.length < 2) continue; n++; all.push({ x, z, k });
        const inst = (g, mat, sh) => { const M = new THREE.InstancedMesh(g, mat, L.length); L.forEach(([X, Y, Z, a, e], i) => { o.position.set(X, Y, Z); o.rotation.set(0, a, 0); o.scale.setScalar(e); o.updateMatrix(); M.setMatrixAt(i, o.matrix); }); M.castShadow = sh; M.receiveShadow = true; M.computeBoundingSphere(); this.G.add(M); return M; }, A = inst(body, m.leaf, k === 'berry' || k === 'tomato'), B = fruit ? inst(fruit, m.fruit, false) : null, T = B || A; addLOD({ x, z, r: 4, near: B ? [A, B] : [A], d: 62 });
        L.forEach(([X, , Z], i) => { const e = new THREE.Matrix4(); T.getMatrixAt(i, e); s.forage.spots.push({ id: k, n: W.gives, label: W.label, x: X, z: Z, m: T, i, matrix: e, back: 0, wild: 1 }); });
      } }
    this.at = all;
  }
  /** the first time she sees one of each: a word about it, and a pin */
  update(dt) {
    if ((this.t = (this.t || 0) - dt) > 0) return; this.t = .7; const s = this.s, c = s.c, me = c.me(); if (!c.playing() || s.panel || s.open || s.rest || c.mode() === 'trans') return; for (const p of this.at) { const f = 'wf_' + p.k; if (s.flags[f] || hypot(p.x - me.x, p.z - me.z) > 11) continue; s.flag(f); c.toast({ carrot: 'White lace on long stalks. Under that sits a carrot.', garlic: 'I can smell it before I see it. Wild garlic!', tomato: 'Tomatoes! Somebody’s garden got away.', berry: 'Brambles. The black ones are ripe, the thorns too.' }[p.k], 4000); s.pointer.at('wf', p.x, p.z, { up: .9, r: 3, T: 40 }); return; }
  }
}
