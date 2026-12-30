// The shapes of the small buildings round the house (yards.js): chest, trough, hay rack, dog house, goat shed. Each in its own space, the front towards +z.
// g(x, z) says how high the ground is there, seen from the middle.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { board, post, mats, heap } from './stablework.js';
import { palmThatch, lashing, rope, plankUv } from './landcamp.js';
import { timber } from './landwood.js';
import { dice } from './rock.js';
const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), { sin, cos, min, max, PI, hypot, atan2 } = Math;
const stick = (a, b, r, k, o = {}) => timber([a, a.clone().lerp(b, .5).add(v(.005 * sin(k), -.005, .004 * cos(k))), b], t => r * (1.05 - .15 * t), { seg: 7, rings: 5, seed: k, col: () => .95, cap: [1, 1], ...o });
/** a board on its flat side */
const flat = (a, b, w, k, t = .024) => board(a, b, t, w, k);
/** an upright board between two heights, wide along x */
const upright = (x, y0, y1, z, w, k, t = .022) => { const h = y1 - y0, g = plankUv(new THREE.BoxGeometry(w, h, t, 1, 4, 1), w, h, t, k), p = g.attributes.position, n = p.count; for (let i = 0; i < n; i++) p.setX(i, p.getX(i) * (1 + .05 * sin(p.getY(i) * 5 + k))); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); return g.translate(x, (y0 + y1) / 2, z); };
/** both slopes of a palm roof, ridge along x at y = 0. run and drop: how far out and down one side goes */
const thatch = (len, run, drop, rows, per) => { const G = [], n = hypot(run, drop); for (const z of [-1, 1]) { const g = palmThatch(len * 2, n * 2, rows, per).scale(.5, .5, .5); g.applyMatrix4(new THREE.Matrix4().makeBasis(v(z, 0, 0), v(0, -drop / n, z * run / n), v(0, run / n, z * drop / n))); G.push(g); } return mergeGeometries(G); };
/** straw on the ground as the ground lies, thicker along the edges */
export function litter(x0, x1, z0, z1, g, n, seed = 5, door = x1) {
  const P = [], C = [], q = dice(seed * 31 + 7), N = 6, h = (x, z) => g(x, z) + .004 + .026 * max(0, min(1, (z1 - z) / .22)) + .07 * max(0, 1 - min(x - x0, x1 - x, z - z0) / .35) ** 1.5, tri = (a, b, c, k) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) C.push(k, k, k * .96); };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const X = e => x0 + (x1 - x0) * (i + e) / N, Z = e => z0 + (z1 - z0) * (j + e) / N, p = (a, b) => [X(a), h(X(a), Z(b)), Z(b)], k = q.r(.66, .86); tri(p(0, 0), p(0, 1), p(1, 0), k); tri(p(1, 0), p(0, 1), p(1, 1), k); }
  for (let i = 0; i < n; i++) { const z = q.r(z0 + .04, z1 + .22), out = z > z1 - .12, x = out ? q.r(-door, door) : q.r(x0 + .05, x1 - .05), y = h(x, z) + q.r(.004, .03), a = q.r(0, 6.28), l = q.r(.06, .15), w = q.r(.004, .007), t = q.r(-.02, .02), dx = cos(a) * l, dz = sin(a) * l, nx = -sin(a) * w, nz = cos(a) * w, A = [x - dx - nx, y - t, z - dz - nz], B = [x + dx - nx, y + t, z + dz - nz], D = [x + dx + nx, y + t, z + dz + nz], E = [x - dx + nx, y - t, z - dz + nz], k = q.r(.55, 1.25); tri(A, B, D, k); tri(A, D, E, k); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.computeVertexNormals(); { const n = G.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * .5, max(.5, Math.abs(n.getY(i))), n.getZ(i) * .5); } return G;
}
const mesh = (l, m) => { const o = new THREE.Mesh(Array.isArray(l) ? mergeGeometries(l) : l, m); o.castShadow = o.receiveShadow = true; return o; };

// ---- the chest ----
export const CH = { W: .98, H: .42, D: .56 };
/** a box of split boards with rope for handles, and a lid that turns at the back (0 is shut) */
export function chest() {
  const { W, H, D } = CH, w = [], r = [], l = [], hw = W / 2, hd = D / 2, y0 = .05; let k = 3;
  for (let i = 0; i < 3; i++) { const y = y0 + (i + .5) * (H - y0) / 3, h = (H - y0) / 3 * 1.13, o = i % 2 * .005; /* they overlap a little: split boards are never quite straight */ for (const s of [-1, 1]) { w.push(board(v(-hw, y, s * (hd - o)), v(hw, y, s * (hd - o)), h, .024, ++k)); w.push(board(v(s * (hw - .03 - o), y, hd - .012), v(s * (hw - .03 - o), y, -hd + .012), h, .024, ++k)); } }
  for (let i = 0; i < 4; i++) w.push(flat(v(-hw + .02, y0 + .012, (i - 1.5) * D / 4), v(hw - .02, y0 + .012, (i - 1.5) * D / 4), D / 4 - .004, ++k)); for (const x of [-.33, .33]) w.push(board(v(x, .025, -hd - .02), v(x, .025, hd + .02), .05, .07, ++k));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) w.push(upright(sx * (hw - .06), y0, H - .01, sz * (hd + .018), .07, ++k, .016)); // battens over the corners
  for (const s of [-1, 1]) { const x = s * (hw - .012), y = H * .66; r.push(rope([v(x, y, -.11), v(x + s * .035, y - .05, -.09), v(x + s * .055, y - .10, 0), v(x + s * .035, y - .05, .09), v(x, y, .11)], .011, 22, 34)); for (const z of [-.11, .11]) r.push(new THREE.SphereGeometry(.019, 7, 5).translate(x + s * .008, y, z)); }
  // the lid: seven narrow boards in a low arch, two battens under it, a loop that goes over a peg
  const L = 7, R = .10, at = a => [sin(a * PI) * R, -cos(a * PI) * (hd + .025)]; for (let i = 0; i < L; i++) { const [y1, z1] = at(i / L), [y2, z2] = at((i + 1) / L), g = board(v(-hw - .02, 0, 0), v(hw + .02, 0, 0), .021, hypot(y2 - y1, z2 - z1) + .006, ++k); l.push(g.rotateX(-atan2(y2 - y1, z2 - z1)).translate(0, (y1 + y2) / 2 + .012, (z1 + z2) / 2 + hd)); }
  for (const s of [-1, 1]) { const S = new THREE.Shape(); S.moveTo(-hd, 0); for (let i = 0; i <= 10; i++) { const [y, z] = at(i / 10); S.lineTo(z * .97, y * .96); } const g = new THREE.ExtrudeGeometry(S, { depth: .022, bevelEnabled: false }), n = g.attributes.position.count, u = g.attributes.uv; for (let i = 0; i < n; i++) u.setXY(i, g.attributes.position.getX(i) * .5 + s, g.attributes.position.getY(i) * 1.6); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(.86), 3)); l.push(g.rotateY(PI / 2).translate(s * (hw - .012) - .011, .004, hd)); }
  w.push(stick(v(0, H - .10, hd + .005), v(0, H - .095, hd + .065), .014, 91)); const lp = [rope([v(-.03, .02, D + .015), v(-.028, -.05, D + .036), v(0, -.115, D + .040), v(.028, -.05, D + .036), v(.03, .02, D + .015)], .008, 20, 34)];
  for (const x of [-.32, .32]) r.push(rope([v(x, H - .07, -hd - .012), v(x, H + .01, -hd - .030), v(x + .01, H + .03, -hd - .02), v(x + .015, H + .05, -hd + .03)], .010, 14, 34));
  const m = mats(), G = new THREE.Group(), lid = new THREE.Group(), plain = q => { const g = q.index ? q.toNonIndexed() : q; if (!g.attributes.color) g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(0).map((_, i) => [.30, .21, .11][i % 3]), 3)); g.deleteAttribute('uv'); return g; };
  G.add(mesh(w, m.wood), mesh(r.map(plain), m.rope)); lid.add(mesh(l.map(g => g.index ? g.toNonIndexed() : g), m.wood), mesh(lp, m.rope)); lid.position.set(0, H - .004, -hd); lid.userData.live = 1; G.add(lid);
  // what can be seen when it is open: logs and boards, stones, a sack
  const dark = mesh([flat(v(-hw + .06, .16, 0), v(hw - .06, .16, 0), D - .08, 7)], m.wood), logs = mesh([0, 1, 2, 3].map(i => stick(v(-hw + .08 + .01 * i, .22 + .055 * (i % 2), -.14 + i * .075), v(.06, .225 + .05 * (i % 2), -.15 + i * .08), .034, 60 + i)), m.wood), round = (x, y, z, r, f, c) => { const g = new THREE.IcosahedronGeometry(r, 2), p = g.attributes.position, C = []; for (let i = 0; i < p.count; i++) { const e = 1 + .10 * sin(p.getX(i) * 60 + x * 40) * cos(p.getZ(i) * 50); p.setXYZ(i, p.getX(i) * e, p.getY(i) * e * f, p.getZ(i) * e); C.push(...c.map(q => q * (.8 + .25 * sin(p.getX(i) * 90 + p.getY(i) * 70)))); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); g.deleteAttribute('uv'); return g.translate(x, y, z); };
  const stones = mesh([[.17, -.13, .062], [.30, -.10, .070], [.40, -.15, .050], [.25, .00, .055]].map(([x, z, r]) => round(x, .215, z, r, .8, [.17, .155, .135])), m.rope), sack = mesh([round(.29, .27, .13, .125, .85, [.52, .40, .24]), round(.29, .385, .13, .040, 1.1, [.46, .35, .20])], m.rope); const inside = new THREE.Group(); inside.visible = false; inside.add(dark, logs, stones, sack); G.add(inside); return { G, lid, show: { inside, logs, stones, sack } };
}

// ---- the trough ----
export const TR = { L: 1.22, RIM: .58, FLOOR: .22 };
export function trough(g) {
  const { L, RIM, FLOOR } = TR, w = [], r = [], h = (RIM - FLOOR) / 2, tilt = .15, zAt = y => .185 + (y - FLOOR) * .20; let k = 1;
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const y = FLOOR + (i + .5) * h; w.push(board(v(-L, 0, 0), v(L, 0, 0), h * 1.12, .034, ++k * 1.3).rotateX(s * tilt).translate(0, y, s * (zAt(y) + i * .006))); }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const y = FLOOR + (i + .5) * h, z = zAt(y) - .012; w.push(board(v(s * (L - .06 - i * .006), y, -z), v(s * (L - .06 - i * .006), y, z), h * 1.14, .034, ++k * 1.7)); }
  w.push(flat(v(-L + .02, FLOOR + .004, 0), v(L - .02, FLOOR + .004, 0), .37, ++k, .032)); // one wide board for the bottom
  for (const x of [-.86, .86]) { for (const s of [-1, 1]) { const f = g(x, s * .33); w.push(stick(v(x, f - .35, s * .36), v(x, RIM - .035, s * .305), .036, ++k + 20)); r.push(lashing(x, FLOOR - .055, s * .325, .046, 'y', 3, k)); } w.push(stick(v(x + .01, FLOOR - .050, -.40), v(x - .01, FLOOR - .048, .40), .034, ++k + 20)); }
  return [mesh(w, mats().wood), mesh(r, mats().rope)];
}
/** still water for a trough, one metre by one: the owner stretches it to the walls */
export const pool = () => new THREE.PlaneGeometry(1, 1, 1, 1).rotateX(-PI / 2);

// ---- the hay rack ----
export const HR = { L: 1.12, X: .34, TOP: .86 };
export function rack(g) {
  const { L, X, TOP } = HR, w = [], r = [], z1 = .37; let k = 1; for (const x of [-.90, .90]) { for (const s of [-1, 1]) { const f = g(x, -s * .40), a = v(x + s * .026, f - .30, -s * (.40 + .30 * .5)), b = v(x + s * .026, TOP + .06, s * (z1 + .03)); w.push(stick(a, b, .034, ++k + 40)); } r.push(lashing(x, X + .02, 0, .062, 'y', 4, k)); }
  for (const s of [-1, 1]) for (const [y, q] of [[.50, .026], [.66, .022], [TOP - .02, .028]]) { const z = s * (y - X) * (z1 / (TOP - X)); w.push(stick(v(-L, y + .01 * s, z), v(L, y - .008 * s, z), q, ++k + 40)); if (y > .8) for (const x of [-.90, .90]) r.push(lashing(x, y, z, .046, 'x', 2, k)); }
  for (const s of [-1, 1]) for (const x of [-.55, -.18, .20, .56]) w.push(stick(v(x, X + .03, s * .02), v(x + .02, TOP - .01, s * (z1 - .015)), .014, ++k + 40)); w.push(stick(v(-L + .04, X + .03, 0), v(L - .04, X + .025, 0), .036, ++k + 40)); return [mesh(w, mats().wood), mesh(r, mats().rope)];
}
/** a full load lying in the cradle: rounded on top, narrow at the bottom. The sides are dark and lumpy, and on them lie stalks in all directions, some out between the bars. y = 0 is the bottom of the cradle */
export function load() {
  const top = heap(.98, .20, .33, 430, 12, .34).geometry.clone().translate(0, .40, 0), P = [], C = [], Nn = [], q = dice(19), HX = .93, HY = .43, z = y => .015 + y * .70, lump = (x, y) => .022 * sin(x * 17 + y * 9) + .018 * sin(x * 7 - y * 23) + .012 * sin(x * 41 + y * 31), dent = (x, y) => z(y) + lump(x, y) * min(1, y * 6) - .012;
  { /* the mound itself is only what one sees between the stalks */ const c = top.attributes.color, p = top.attributes.position; for (let i = 0; i < 504; i++) { const e = .34 + .30 * sin(p.getX(i) * 23 + p.getZ(i) * 31) * cos(p.getZ(i) * 47 - p.getX(i) * 13) + .16 * sin(p.getX(i) * 71); c.setXYZ(i, c.getX(i) * max(.16, e) * 1.25, c.getY(i) * max(.16, e) * 1.2, c.getZ(i) * max(.16, e) * 1.1); } }
  const tri = (a, b, c, k, n) => { P.push(...a, ...b, ...c); for (const e of Array.isArray(k) ? k : [k, k, k]) C.push(e * 1.05, e, e * .84); for (let i = 0; i < 3; i++) Nn.push(...n); }, dark = (x, y) => .20 + 6.5 * max(0, lump(x, y)) + .10 * y;
  for (const s of [-1, 1]) for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { const at = (a, b) => { const x = -HX + 2 * HX * (i + a) / 16, y = HY * (j + b) / 4; return [[x, y, s * dent(x, y)], dark(x, y)]; }, [A, a] = at(0, 0), [B, b] = at(1, 0), [D, d] = at(1, 1), [E, e] = at(0, 1), n = [0, .35, s * .94]; s > 0 ? (tri(A, B, D, [a, b, d], n), tri(A, D, E, [a, d, e], n)) : (tri(A, D, B, [a, d, b], n), tri(A, E, D, [a, e, d], n)); }
  for (const e of [-1, 1]) for (let j = 0; j < 4; j++) { const a = HY * j / 4, b = HY * (j + 1) / 4, X = y => e * (HX + .02 * sin(y * 31 + e)), A = [X(a), a, -dent(e * HX, a)], B = [X(a), a, dent(e * HX, a)], D = [X(b), b, dent(e * HX, b)], E = [X(b), b, -dent(e * HX, b)], n = [e * .94, .35, 0], k = q.r(.18, .32); e > 0 ? (tri(A, D, B, k, n), tri(A, E, D, k, n)) : (tri(A, B, D, k, n), tri(A, D, E, k, n)); }
  /* one stalk is one long thin triangle; every fifth one leans out of the heap and hangs */
  const stalk = (side, i) => { const out = i % 5 === 0, l = out ? q.r(.10, .20) : q.r(.13, .30), a = q() < .7 ? q.r(-.5, .5) : q.r(-1.5, 1.5), w = q.r(.005, .010), k = q.r(.55, 1.5) * (i % 7 ? 1 : .55), u = q.r(-1, 1), y = q.r(.05, HY + .03), dy = sin(a) * l - (out ? .06 : 0), du = cos(a) * l * (q() < .5 ? -1 : 1), y2 = max(.02, min(HY + .05, y + dy)), o = q.r(.006, .022), o2 = out ? q.r(.05, .12) : q.r(.004, .030); if (side) { const x = u * HX * .96, x2 = max(-HX - .05, min(HX + .05, x + du)), Z = (X, Y, e) => side * (dent(X, Y) + e); tri([x, y + w, Z(x, y, o)], [x, y - w, Z(x, y, o)], [x2, y2, Z(x2, y2, o2)], k, [0, .5, side * .86]); } else { const e = i % 2 ? 1 : -1, r = dent(e * HX, y), v0 = u * r, v2 = max(-z(y2), min(z(y2), v0 + du * .7)); tri([e * (HX + o), y + w, v0], [e * (HX + o), y - w, v0], [e * (HX + o2 + .02), y2, v2], k, [e * .86, .5, 0]); } };
  for (let i = 0; i < 520; i++) stalk(i % 2 ? 1 : -1, i >> 1); for (let i = 0; i < 90; i++) stalk(0, i);
  { const p = top.attributes.position, V = i => [p.getX(i), p.getY(i), p.getZ(i)]; for (let i = 0; i < 330; i++) { const a = V(q() * 504 | 0); let b = a; for (let k = 0; k < 9; k++) { const e = V(q() * 504 | 0), d = hypot(e[0] - a[0], e[2] - a[2]); if (d > .08 && d < .30) { b = e; break; } } if (b === a) continue; const w = q.r(.004, .008), l = hypot(b[0] - a[0], b[2] - a[2]), X = -(b[2] - a[2]) / l * w, Z = (b[0] - a[0]) / l * w, y = q.r(.012, .030); tri([a[0] + X, a[1] + y, a[2] + Z], [a[0] - X, a[1] + y, a[2] - Z], [b[0], b[1] + q.r(.006, .04), b[2]], q.r(.5, 1.35), [0, 1, 0]); } } /* and across the top */
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); for (const n of Object.keys(top.attributes)) if (!g.attributes[n]) top.deleteAttribute(n); return mesh([top, g], mats().hay);
}

/** the ends of gable boards, sawn off along the roof. ax: the way they run */
const mitre = (g, ax, half) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const h = half(p.getY(i)); p[ax ? 'setZ' : 'setX'](i, max(-h, min(h, ax ? p.getZ(i) : p.getX(i)))); } g.computeVertexNormals(); return g; };
/** old leaves under the thatch, or the sky looks through */
const under = (len, run, drop) => { const P = [], C = []; for (const s of [-1, 1]) { const a = [-len / 2, 0, 0], b = [len / 2, 0, 0], c = [len / 2, -drop, s * run], d = [-len / 2, -drop, s * run]; for (const q of s > 0 ? [a, d, b, b, d, c] : [a, b, d, b, c, d]) { P.push(...q); C.push(.25, .215, .17); } } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.computeVertexNormals(); return G; };

// ---- the dog house ----
export const DH = { W: .56, D: .64, H: .74, RY: 1.20, DOOR: .24, LINTEL: .64 };
export function dogHouse(g) {
  const { W, D, H, RY, DOOR, LINTEL } = DH, w = [], half = y => y < H ? W + .012 : W * max(.04, (RY - y) / (RY - H)), off = y => (Math.round(y / .152) & 1) * .007; let k = 1, lo = 0; for (const x of [-W, 0, W]) for (const z of [-D, 0, D]) lo = min(lo, g(x, z)); const Y = []; for (let y = lo - .02; y < RY - .10; y += .152) Y.push(y + .076);
  for (const y of Y) { const h = half(y - .09), o = off(y), z = D + o; w.push(mitre(board(v(h, y, -z), v(-h, y, -z), .206, .022, ++k), 0, half)); if (y - .06 < LINTEL) { w.push(board(v(-h, y, z), v(-DOOR, y, z), .176, .022, ++k), board(v(DOOR, y, z), v(h, y, z), .176, .022, ++k)); } else w.push(mitre(board(v(-h, y, z), v(h, y, z), .176, .022, ++k), 0, half)); if (y < H) for (const s of [-1, 1]) w.push(board(v(s * (W + o), y, s * D), v(s * (W + o), y, -s * D), .206, .022, ++k)); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) w.push(post(x * (W - .035), z * (D - .035), lo - .25, H - .03, .030, ++k)); for (const s of [-1, 1]) w.push(upright(s * (DOOR + .012), lo - .05, LINTEL + .03, D + .030, .062, ++k)); w.push(board(v(-DOOR - .06, LINTEL + .045, D + .036), v(DOOR + .06, LINTEL + .045, D + .036), .062, .022, ++k));
  const run = W + .17, drop = (RY - H) / W * run; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const t = (i + .5) / 4; w.push(flat(v(0, 0, -D - .13), v(0, 0, D + .15), run * 1.28 / 4, ++k, .018).rotateZ(-s * atan2(drop, run)).translate(s * t * run, RY + .015 - t * drop, 0)); }
  w.push(stick(v(0, RY + .012, -D - .17), v(0, RY + .012, D + .19), .022, ++k)); const roof = thatch(D * 2 + .34, run + .02, drop + .01, 3, 8).rotateY(PI / 2).translate(0, RY + .045, .01), bed = litter(-W + .03, W - .03, -D + .03, D, g, 320, 5, DOOR - .03); { const o = mesh(bed, mats().bed); o.castShadow = false; return [mesh(w, mats().wood), mesh(roof, mats().thatch), o]; }
}

// ---- the goat shed ----
export const GS = { W: 1.75, D: 1.15, H: .98, RY: 1.62, SILL: .60, GATE: .48 };
export function goatShed(g) {
  const { W, D, H, RY, SILL, GATE } = GS, w = [], r = []; let k = 1; const lo = (x0, z0, x1, z1) => min(g(x0, z0), g(x1, z1), g((x0 + x1) / 2, (z0 + z1) / 2)), wall = (x0, z0, x1, z1, top) => { for (let y = lo(x0, z0, x1, z1) - .02; y < top - .05; y += .186, k++) { const e = (k & 1) * .008, ox = x0 === x1 ? Math.sign(x0) * e : 0, oz = z0 === z1 ? Math.sign(z0) * e : 0; w.push(board(v(x0 + ox, y + .093, z0 + oz), v(x1 + ox, y + .093 + .006 * sin(k * 9), z1 + oz), .216, .026, k * .37)); } };
  wall(W, -D, -W, -D, H); for (const s of [-1, 1]) { wall(s * W, s * D, s * W, -s * D, H); for (let y = H + .06, i = 0; y < RY - .16; y += .17, i++) { const half = y => D * max(.03, (RY + .01 - y) / (RY - H)), h = half(y - .10), X = s * (W + (i & 1) * .008); w.push(mitre(board(v(X, y, s * h), v(X, y, -s * h), .200, .024, ++k * .37), 1, half)); } } for (const s of [-1, 1]) { const a = s * GATE, b = s * W; wall(s > 0 ? a : b, D, s > 0 ? b : a, D, SILL); }
  for (const x of [-W + .04, -GATE - .045, GATE + .045, W - .04]) for (const z of [-1, 1]) if (z > 0 || Math.abs(x) > 1) w.push(post(x, z * (D - .055), g(x, z * D) - .4, H - .02, .046, ++k)); for (const x of [-W + .04, 0, W - .04]) w.push(post(x, x ? 0 : -D + .055, g(x, 0) - .4, x ? RY - .06 : H - .02, .044, ++k));
  for (const z of [-1, 1]) w.push(stick(v(-W - .16, H, z * (D - .05)), v(W + .16, H + .01, z * (D - .05)), .042, ++k, { rings: 9 })); w.push(stick(v(-W - .24, RY, 0), v(W + .24, RY, 0), .046, ++k, { rings: 9 }));
  for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) { const x = s * (GATE + .15 + i * .165); w.push(stick(v(x, SILL - .06, D - .035), v(x + .01 * sin(i * 3), H - .01, D - .045), .015, ++k)); } r.push(lashing(s * (W - .04), H - .01, D - .05, .062, 'x', 3, k), lashing(s * (GATE + .045), H - .01, D - .05, .060, 'x', 2, k + 1)); }
  const run = D + .24, drop = (RY - H) / D * run; for (const x of [-W + .02, -.62, .62, W - .02]) for (const s of [-1, 1]) w.push(stick(v(x, RY, 0), v(x, RY - drop - .005, s * run), .028, ++k)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const t = (i + .5) / 4; w.push(flat(v(-W - .15, RY + .035 - t * drop, s * t * run), v(W + .15, RY + .035 - t * drop, s * t * run), .15, ++k, .02)); }
  const o = mesh([litter(-W + .04, W - .04, -D + .04, D - .01, g, 900, 9, GATE - .05), under(W * 2 + .44, run + .02, drop + .015).translate(0, RY + .058, 0)], mats().bed); return [mesh(w, mats().wood), mesh(r, mats().rope), mesh(thatch(W * 2 + .56, run + .04, drop + .02, 3, 19).translate(0, RY + .07, 0), mats().thatch), o];
}
/** a hurdle of sticks for its gate, hung at x = 0 */
export function hurdle() { const { GATE, H } = GS, w = [], r = [], l = GATE * 2 - .03; let k = 200; for (const y of [.12, .29, .46, .63, .80]) w.push(stick(v(0, y, 0), v(l, y + .008 * sin(k), 0), .019, ++k)); for (const x of [.03, l * .5, l - .03]) { w.push(stick(v(x, .04, .022), v(x, H - .10, .018), .021, ++k)); for (const y of [.12, .80]) r.push(lashing(x, y, .010, .036, 'y', 2, ++k)); } const G = new THREE.Group(); G.userData.live = 1; G.add(mesh(w, mats().wood), mesh(r, mats().rope)); return G; }
