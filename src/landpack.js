// Which plants get drawn. They are planted in blocks of 70 to 110 metres, and a block used to be drawn whole as soon as one leaf of it was in the picture or in the box of the shadows.
// Here every single plant is asked: is it in view, and how far away is it. What passes is copied into one drawing per shape. Shadows have a list of their own, with lighter shapes.
// The blocks stay as they were (felling, picking and growing back write into them), but they are no longer part of the scene.
import * as THREE from 'three';
import { height, sky } from './island.js';
import { uMid } from './shade.js';
import { stand, hidden } from './ridge.js';
const PACKS = [], V = THREE.Vector3, F = new THREE.Frustum(), PM = new THREE.Matrix4(), at = new V(), dir = new V(), was = { cam: null, p: new V(1e9, 0, 0), d: new V(), a: 0, b: 0, mx: 1e9, mz: 0, s: new V() }, hide = new V(), DEPTH = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), MATS = new Map();
const { hypot, max, min, abs, sqrt } = Math, sp = new THREE.Sphere();
/** the shadow pass only wants to know the picture, its cut and which sides count; this stands in for the real material, so nothing has to be built twice */
const shadowMat = m => { const k = (m.alphaTest ? m.map.uuid + m.alphaTest : '') + m.side; if (!MATS.has(k)) MATS.set(k, new THREE.MeshBasicMaterial({ map: m.alphaTest ? m.map : null, alphaTest: m.alphaTest, side: m.side, colorWrite: false, depthWrite: false })); return MATS.get(k); };
/** blocks: InstancedMeshes that share a shape and a material. geo: another shape for them. from, to: metres from the eye. cast: { geo, depth } or true: they throw shadows, perhaps with a lighter shape */
export function pack(parent, blocks, { geo, mat, from = 0, to = 1e5, cast = null, order = 0 } = {}) {
  if (!blocks.length) return; const g = geo || blocks[0].geometry, m = mat || blocks[0].material; g.boundingSphere || g.computeBoundingSphere(); const gr = blocks[0].geometry, b0 = (gr.boundingSphere || (gr.computeBoundingSphere(), gr.boundingSphere)), gy = b0.center.y, r0 = b0.radius + hypot(b0.center.x, b0.center.z);
  const cells = blocks.map(b => { const a = b.instanceMatrix.array, n = b.count; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9, s = 0; for (let i = 0; i < n; i++) { const o = i * 16; x0 = min(x0, a[o + 12]); x1 = max(x1, a[o + 12]); z0 = min(z0, a[o + 14]); z1 = max(z1, a[o + 14]); y0 = min(y0, a[o + 13]); y1 = max(y1, a[o + 13]); s = max(s, hypot(a[o], a[o + 1], a[o + 2]), hypot(a[o + 4], a[o + 5], a[o + 6])); } const r = r0 * s; return { b, n, x: (x0 + x1) / 2, y: (y0 + y1) / 2 + gy * s, z: (z0 + z1) / 2, R: hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + r, r, gy: gy * s, d: 0 }; });
  const most = to => { let c = 0; const all = cells.reduce((a, q) => a + q.n, 0); for (const p of cells) { let n = 0; for (const q of cells) if (hypot(p.x - q.x, p.z - q.z) < to + p.R + q.R) n += q.n; c = max(c, n); } return min(all, c); };
  const make = (g, m, cap, col) => { const o = new THREE.InstancedMesh(g, m, cap); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (col) { o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); o.instanceColor.setUsage(THREE.DynamicDrawUsage); } o.count = 1; o.renderOrder = order; o.userData.pack = 1; o.matrixAutoUpdate = false; parent.add(o); return o; };
  const P = { cells, from, to, out: from < to ? make(g, m, most(to), !!blocks[0].instanceColor) : null, cast: null, n: 0, ns: 0, v: -1, dull: 1 }; if (P.out) { P.out.frustumCulled = false; P.out.receiveShadow = true; }
  if (cast) { const c = P.cast = make(cast.geo || g, shadowMat(m), most(48), false); c.castShadow = true; c.customDepthMaterial = cast.depth || DEPTH; c.boundingSphere = new THREE.Sphere(new V(), .1); /* in the picture itself it counts as nothing */ c.onBeforeRender = () => { c.count = 0; }; c.onAfterRender = () => { c.count = P.ns; }; }
  P.kin = `${cells.length} ${cells[0]?.x} ${cells[0]?.z}`; /* near and far shapes of the same plants */ PACKS.push(P); return P;
}
/** where she has built, nothing grows: f(x, z, r) says whether something of that size stands in it. What is there already goes, and the ring of small things on the ground is laid again */
const CLEAR = []; export const wiped = (x, z, r = 0) => CLEAR.some(f => f(x, z, r)), onWipe = [];
export function wipe(f) { CLEAR.push(f); const met = new Set(), big = []; /* a big plant goes with all it has: its leaves reach further than its stem */ for (const P of PACKS) for (const c of P.cells) if (c.n && c.r > 1.3 && c.r < 5) { const a = c.b.instanceMatrix.array; for (let i = 0; i < c.n; i++) { const o = i * 16; if (a[o + 5] && f(a[o + 12], a[o + 14], 1.7)) big.push(a[o + 12], a[o + 14]); } } const gone = (x, z) => { for (let i = 0; i < big.length; i += 2) if (abs(big[i] - x) + abs(big[i + 1] - z) < .05) return true; return f(x, z, .9); }; for (const P of PACKS) for (const c of P.cells) { if (met.has(c.b)) continue; met.add(c.b); if (!c.n) continue; const a = c.b.instanceMatrix.array; let k = 0; for (let i = 0; i < c.n; i++) { const o = i * 16; if (gone(a[o + 12], a[o + 14]) && (a[o] || a[o + 1] || a[o + 2])) { a.fill(0, o, o + 12); k++; } } if (k) c.b.instanceMatrix.needsUpdate = true; } for (const h of onWipe) h(); return big; }
export const unwipe = f => { const i = CLEAR.indexOf(f); if (i >= 0) CLEAR.splice(i, 1); for (const h of onWipe) h(); };
const put = (a, o, b, i) => { for (let k = 0; k < 16; k++) a[o + k] = b[i + k]; }, send = (t, n) => { t.clearUpdateRanges(); t.addUpdateRange(0, n); t.needsUpdate = true; };
let turn = -1, left = 0;
/** others who want to know, before a picture is drawn, what can be seen in it (the grass) */
export const eachView = [];
/** runs at the start of every render, for whichever camera it is (the ponds have one of their own). While she rides and looks round, the lists are renewed a third at a time: they reach a little
 * further than the picture, so nobody sees it, and all lists of one plant in the same picture, or it is missing for a moment. After a jump of the camera, or when something was felled or picked, at once */
function choose(r, scene, cam) { eachView.on = true;
  if (!(cam.layers.mask & 1)) return; at.setFromMatrixPosition(cam.matrixWorld); stand(at.x, at.y, at.z); for (const f of eachView) f(cam, r); dir.set(0, 0, -1).transformDirection(cam.matrixWorld); const e = cam.projectionMatrix.elements, S = sky.uSun.value, M = uMid.value, N = PACKS.length, far = at.distanceToSquared(was.p), co = dir.dot(was.d), zoom = abs(e[0] - was.a) + abs(e[5] - was.b) > .02;
  const jump = cam !== was.cam || zoom || far > 30 || co < .955, eye = jump || far > 2.2 || co < .9962, dm = abs(M.x - was.mx) + abs(M.y - was.mz), sun = dm > 2.5 || S.dot(was.s) < .9995;
  if (eye) { was.cam = cam; was.p.copy(at); was.d.copy(dir); was.a = e[0]; was.b = e[5]; PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); F.setFromProjectionMatrix(PM, r.coordinateSystem); left = N; } if (sun) { was.mx = M.x; was.mz = M.y; was.s.copy(S); for (const P of PACKS) P.dull = 1; }
  if (sun || was.y === undefined) { const h = hypot(S.x, S.z) || 1, ax = S.z / h, az = -S.x / h; Object.assign(was, { y: abs(M.x) < 5000 ? max(0, height(M.x, M.y)) : 0, ax, az, ux: S.y * az, uy: S.z * ax - S.x * az, uz: -S.y * ax }); }
  if (jump) { left = 0; for (const P of PACKS) if (P.out) { view(P); P.v = version(P); } } else for (let n = min(left, Math.ceil(N / 3)); left > 0 && (n > 0 || PACKS[(turn + 1) % N].kin === PACKS[turn].kin); n--, left--) { const P = PACKS[turn = (turn + 1) % N]; if (P.out) { view(P); P.v = version(P); } }
  let k = jump || dm > 12 ? 99 : 6; for (const P of PACKS) { const v = version(P); if (v !== P.v) { P.v = v; if (P.out) view(P); P.dull = 2; } if (P.cast && P.dull && (P.dull > 1 || k-- > 0)) { P.dull = 0; light(P, was.mx, was.y, was.mz, was.ax, was.az, was.ux, was.uy, was.uz); } }
  if (eye || sun) { /* somewhere inside the box of the shadows, but outside the picture */ const y = at.y; let k = 0; for (; k < 5; k++) { hide.set(M.x + [0, 0, 19, 0, -19][k], y, M.y + [0, 19, 0, -19, 0][k]); if (!k) hide.copy(at).addScaledVector(dir, -4); sp.center.copy(hide); sp.radius = .1; if (hypot(hide.x - M.x, hide.z - M.y) < 24 && !F.intersectsSphere(sp)) break; } if (k === 5) hide.set(M.x, y, M.y); for (const P of PACKS) if (P.cast) P.cast.boundingSphere.center.copy(hide); }
}
const version = P => { const l = P.all ??= P.cells.map(c => c.b.instanceMatrix); let v = 0; for (let i = 0; i < l.length; i++) v += l[i].version; return v; };
function view(P) {
  const p = F.planes, X = at.x, Z = at.z, { from, to, out } = P, A = out.instanceMatrix.array, C = out.instanceColor?.array, cap = out.instanceMatrix.count, f2 = from * from, t2 = to * to; let n = 0; for (const c of P.cells) c.d = hypot(c.x - X, c.z - Z); P.cells.sort((a, b) => a.d - b.d); // nearest first: what stands behind it is then not painted at all
  for (const c of P.cells) {
    if (c.d - c.R > to || c.d + c.R < from) continue; let ok = true; for (let k = 0; k < 4 && ok; k++) { const q = p[k], w = q.normal; if (w.x * c.x + w.y * c.y + w.z * c.z + q.constant < -c.R - 2.6 - max(0, c.d) * .19) ok = false; } if (!ok) continue;
    const a = c.b.instanceMatrix.array, col = C && c.b.instanceColor?.array; for (let i = 0; i < c.n; i++) { const o = i * 16, x = a[o + 12], z = a[o + 14], dx = x - X, dz = z - Z, d2 = dx * dx + dz * dz; if (d2 < f2 || d2 >= t2 || a[o] === 0 && a[o + 1] === 0 && a[o + 2] === 0) continue; const y = a[o + 13] + c.gy, s = -c.r - 2.4 - sqrt(d2) * .17; let k = 0; for (; k < 4; k++) { const q = p[k], w = q.normal; if (w.x * x + w.y * y + w.z * z + q.constant < s) break; } if (k < 4 || n >= cap || d2 > 1300 && hidden(x, y + c.r + .5, z, sqrt(d2), c.r)) continue; put(A, n * 16, a, o); if (C) for (let e = 0; e < 3; e++) C[n * 3 + e] = col ? col[i * 3 + e] : 1; n++; }
  }
  P.n = out.count = n; out.visible = n > 0; if (n) { send(out.instanceMatrix, n * 16); if (C) send(out.instanceColor, n * 3); }
}
function light(P, mx, my, mz, ax, az, ux, uy, uz) {
  const m = P.cast, A = m.instanceMatrix.array, cap = m.instanceMatrix.count, to = P.reach || 1e5; let n = 0; for (const c of P.cells) { const dx = c.x - mx, dz = c.z - mz; if (hypot(dx, dz) > c.R + 130 || abs(dx * ax + dz * az) > 29 + c.R || abs(dx * ux + (c.y - my) * uy + dz * uz) > 32 + c.R) continue;
    const a = c.b.instanceMatrix.array; for (let i = 0; i < c.n; i++) { const o = i * 16; if (a[o] === 0 && a[o + 1] === 0 && a[o + 2] === 0) continue; const X = a[o + 12] - mx, Y = a[o + 13] + c.gy - my, Z = a[o + 14] - mz; if (abs(X * ax + Z * az) > 28 + c.r || abs(X * ux + Y * uy + Z * uz) > 31 + c.r || n >= cap || X * X + Z * Z > to * to) continue; put(A, n * 16, a, o); n++; } }
  P.ns = m.count = n; m.visible = n > 0; if (n) send(m.instanceMatrix, n * 16);
}
/** from the outside, for tests: everything anew at the next picture */
const repack = () => { was.cam = null; };
/** hooks itself into the scene the first time the camera moves */
let on = false; export function packing() { if (on || !PACKS.length) return; let s = (PACKS[0].out || PACKS[0].cast).parent; while (s && !s.isScene) s = s.parent; if (!s) return; on = true; s.onBeforeRender = choose; s.onAfterRender = () => { eachView.on = false; }; s.userData.repack = repack; s.userData.packs = PACKS; }

/** the same points, fewer of them used. A strip of `rows` rows with `w` points each: keep the rows in R and the columns in K. n: how many strips one after the other */
export function sparse(g, w, rows, R, K, n = 1, flip = false) { const I = [], q = new THREE.BufferGeometry(); for (let f = 0; f < n; f++) for (let i = 1; i < R.length; i++) for (let k = 1; k < K.length; k++) { const o = f * w * rows, a = o + R[i - 1] * w + K[k - 1], b = o + R[i - 1] * w + K[k], c = o + R[i] * w + K[k - 1], d = o + R[i] * w + K[k]; flip ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); } for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(I); q.boundingSphere = (g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere)).clone(); return q; }
