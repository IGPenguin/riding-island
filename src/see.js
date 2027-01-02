// What need not be drawn. Things smaller than a dot or two on the screen (a camp 400 metres away is 25 of them) are left out, animals behind her back too, and of many
// things that share one drawing only those in view are sent. The lamp of the shadows asks the same questions for its own small box.
import * as THREE from 'three';
import { eachView } from './landpack.js';
import { uMid } from './shade.js';
import { hidden } from './ridge.js';
const S = new THREE.Sphere(), F = new THREE.Frustum(), PM = new THREE.Matrix4(), eye = { x: 0, y: 0, z: 0, k: 0, s: 0 }, CROWDS = [], LAMP = 31;
/** dots on the screen below which a thing is left out, and below which it throws no shadow */
export const DOTS = { see: 2.4, shade: 9 };
const plain = THREE.Frustum.prototype.intersectsObject; // only the game's own scene is judged: three blurs the light of the sky with small loose meshes, and those must always be drawn
THREE.Frustum.prototype.intersectsObject = function (o) {
  if (!eachView.on) return plain.call(this, o);
  const u = o.userData, ball = u.ball; if (u.shade && !this.lamp || u.under) return false; /* it is only there to throw a shadow; or it lies behind a hill */ if (ball) S.copy(ball); else if (o.boundingSphere !== undefined) { if (o.boundingSphere === null) o.computeBoundingSphere(); S.copy(o.boundingSphere).applyMatrix4(o.matrixWorld); } else { const g = o.geometry; if (g.boundingSphere === null) g.computeBoundingSphere(); S.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); }
  const c = S.center, x = c.x - eye.x, y = c.y - eye.y, z = c.z - eye.z; const d2 = x * x + y * y + z * z; return S.radius * S.radius >= (this.lamp ? Math.max(eye.s, .0025 / d2) : eye.k) * d2 && this.intersectsSphere(S) && (this.lamp || d2 < 1300 || !hidden(c.x, c.y + S.radius + .3, c.z, Math.hypot(x, z), S.radius));
};
/** many of one kind with places of their own: m an InstancedMesh, more: what else belongs to each of them, all(): how many there are. Those whose shadows count come first, then the others in view */
export function crowd(m, all, more = []) {
  m.frustumCulled = false; const c = { m, all, more, cast: undefined, near: 0, n: 0, L: null, d: 0 }, g = m.geometry; CROWDS.push(c); m.onBeforeShadow = () => { m.count = c.near; if (c.L) g.setDrawRange(...c.L[2]); }; m.onAfterShadow = () => { m.count = c.n; if (c.L) g.setDrawRange(...c.L[c.d]); };
  if (g.index?.count > 6000 && (g.attributes.bt || g.attributes.tag) && g.drawRange.count === Infinity) c.L = lists(g, [.0095, .030], g.attributes.bt ? 1 : 0, 3); return c; // small animals of thousands of triangles: from a few steps away and as shadows simpler ones
}
const T = new Float32Array(16), swap = (a, w, i, j) => { i *= w; j *= w; for (let k = 0; k < w; k++) T[k] = a[i + k]; a.copyWithin(i, j, j + w); for (let k = 0; k < w; k++) a[j + k] = T[k]; };
function sort(c) {
  c.cast ??= c.m.castShadow; const { m, more } = c, N = c.all(), A = m.instanceMatrix.array, g = m.geometry, L = m.instanceColor; if (!g.boundingSphere) g.computeBoundingSphere(); const R0 = g.boundingSphere.radius * 1.25 + g.boundingSphere.center.length(), M = uMid.value; let n = 0, near = 0, moved = false, dm = 1e9;
  const put = (i, d2) => { if (d2 < dm) dm = d2; if (i !== n) { moved = true; swap(A, 16, i, n); for (const q of more) swap(q.array, q.itemSize, i, n); if (L) swap(L.array, 3, i, n); } n++; };
  for (let i = 0; i < N; i++) { const o = i * 16; S.center.set(A[o + 12], A[o + 13], A[o + 14]); S.radius = R0 * Math.hypot(A[o], A[o + 1], A[o + 2]); const x = S.center.x - eye.x, y = S.center.y - eye.y, z = S.center.z - eye.z, d2 = x * x + y * y + z * z, r2 = S.radius * S.radius; if (!c.cast || r2 < eye.s * d2 || Math.hypot(S.center.x - M.x, S.center.z - M.y) > LAMP + S.radius) continue; put(i, d2); }
  near = n; for (let i = near; i < N; i++) { const o = i * 16; S.center.set(A[o + 12], A[o + 13], A[o + 14]); S.radius = R0 * Math.hypot(A[o], A[o + 1], A[o + 2]); const x = S.center.x - eye.x, y = S.center.y - eye.y, z = S.center.z - eye.z; const d2 = x * x + y * y + z * z; if (S.radius * S.radius < eye.k * d2 || !F.intersectsSphere(S) || d2 > 1300 && hidden(S.center.x, S.center.y + S.radius + .3, S.center.z, Math.hypot(x, z), S.radius)) continue; put(i, d2); }
  c.near = near; c.n = m.count = n; m.visible = n > 0; m.castShadow = near > 0; if (c.L) { c.d = dm > (5.2 * 5.2) * dots.k * dots.k ? 1 : 0; m.geometry.setDrawRange(...c.L[c.d]); } if (moved) { m.instanceMatrix.needsUpdate = true; for (const q of more) q.needsUpdate = true; if (L) L.needsUpdate = true; }
}
eachView.push((cam, r) => {
  const e = cam.matrixWorld.elements, h = r.getRenderTarget()?.height || innerHeight, t = 1 / (cam.projectionMatrix.elements[5] * h); eye.x = e[12]; eye.y = e[13]; eye.z = e[14]; eye.k = (DOTS.see * t) ** 2; eye.s = (DOTS.shade * t) ** 2;
  F.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); for (const c of CROWDS) sort(c);
  if (Math.abs(eye.x - slab.x) + Math.abs(eye.y - slab.y) + Math.abs(eye.z - slab.z) > .7) { slab.x = eye.x; slab.y = eye.y; slab.z = eye.z; for (const s of SLABS) s.o.userData.under = s.at.every(([x, y, z, q]) => hidden(x, y, z, Math.hypot(x - eye.x, z - eye.z), q)); }
});
/** a wide slab of ground or sea is behind a hill when every part of it is. at: [x, height of the top, z, radius] of its parts */
const SLABS = [], slab = { x: 1e9, y: 0, z: 0 }; export const slabs = (o, at) => { SLABS.push({ o, at }); };
/** drawings that wait with nothing to draw (planks of a broken crate, tracks of turtles) cost as much talk as any other: not asked as long as they are empty */
const EMPTY = []; export function idle(root) { const own = new Set(CROWDS.map(c => c.m)); root.traverse(o => { if (o.isInstancedMesh && !o.frustumCulled && !own.has(o) && !o.userData.pack && !o.userData.asIs) EMPTY.push([o, o.layers.mask]); }); eachView.push(() => { for (const [o, k] of EMPTY) o.layers.mask = o.count > 0 ? k : 0; }); }
/** Once per picture the whole tree of things works out where everything stands. What is hidden (400 of the things she has not yet built, the horses that wait their turn) is passed over, and brought up to date
 * when it shows again. Only for that one round: whoever asks for a hidden thing's place himself still gets it */
const O = THREE.Object3D.prototype, all = O.updateMatrixWorld; let round = false; O.updateMatrixWorld = function (force) { if (round && !this.visible) { this.matrixWorldNeedsUpdate = true; return; } all.call(this, force); };
export function rounds(scene) { scene.updateMatrixWorld = function (force) { round = !force; try { all.call(this, force); } finally { round = false; } }; }
/** things that never move need no working out at all */
export const rooted = root => root.traverse(o => { if (o.matrixAutoUpdate) { o.updateMatrix(); o.matrixAutoUpdate = false; o.matrixWorldNeedsUpdate = true; } });
/** how fine the picture is, 1 on a sharp one, less when it is painted with fewer dots: then the simpler shape will do from nearer by, because a dot covers more */
export const dots = { k: 1 };
// ---- shadows: one dot of their picture covers 34 mm, so whatever throws one may be as rough as that
/** the same points, but without triangles finer than `cell` metres: points of one small cube, looking the same way, on the same part of the body, become one. u, v: how far apart they may lie on the skin's picture */
export function rough(g, I, cell, u = 0, v = 0) {
  const { position: P, normal: N, uv: U, bt, tag, kind } = g.attributes, n = P.count, K = new Map(), of = new Int32Array(n).fill(-1), S = [], key = i => { const x = N ? N.getX(i) : 0, y = N ? N.getY(i) : 0, z = N ? N.getZ(i) : 0, a = Math.abs(x), b = Math.abs(y), c = Math.abs(z), d = a > b && a > c ? (x > 0 ? 0 : 1) : b > c ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5; let e = 0; if (bt) e = Math.round(bt.getX(i)) * 2 + (bt.getY(i) > 0 ? 1 : 0); else if (tag) e = Math.round(tag.getX(i) * 10) + 40; else if (kind) { e = kind.getX(i); if (e === 8 || e === 4) return -1 - i; /* eyes, and hanging hair, which is cut out by the shader */ e = Math.round(e * 2); } if (u) e = e * 31 + Math.floor(U.getX(i) / u) * 7 + Math.floor(U.getY(i) / v) + 200; return (((Math.floor(P.getX(i) / cell) + 2048) * 4096 + Math.floor(P.getY(i) / cell) + 2048) * 4096 + Math.floor(P.getZ(i) / cell) + 2048) * 8192 + (e & 1023) * 8 + d; };
  for (const i of I) { if (of[i] >= 0) continue; const k = key(i); let s = K.get(k); if (s === undefined) { K.set(k, s = S.length); S.push({ x: 0, y: 0, z: 0, n: 0, d: 1e9, i }); } const q = S[s]; q.x += P.getX(i); q.y += P.getY(i); q.z += P.getZ(i); q.n++; of[i] = s; }
  for (let i = 0; i < n; i++) { if (of[i] < 0) continue; const q = S[of[i]], d = Math.hypot(P.getX(i) - q.x / q.n, P.getY(i) - q.y / q.n, P.getZ(i) - q.z / q.n); if (d < q.d) { q.d = d; q.i = i; } }
  const out = [], had = new Set(), m = S.length; for (let t = 0; t < I.length; t += 3) { const a = of[I[t]], b = of[I[t + 1]], c = of[I[t + 2]]; if (a === b || b === c || a === c) continue; const lo = Math.min(a, b, c), hi = Math.max(a, b, c), k = ((lo * m + (a + b + c - lo - hi)) * m + hi) * 2 + (a === lo && b < c || b === lo && c < a || c === lo && a < b ? 1 : 0); if (had.has(k)) continue; had.add(k); out.push(S[a].i, S[b].i, S[c].i); } return out;
}
/** several such lists in one, one behind the other. Gives [start, length] of each; the first is what was there */
export function lists(g, cells, u, v, I = g.index.array) { const L = [Array.from(I), ...cells.map(c => rough(g, I, c, u, v))], at = []; let n = 0; for (const l of L) { at.push([n, l.length]); n += l.length; } const T = g.attributes.position.count > 65535 ? Uint32Array : Uint16Array, A = new T(n); L.forEach((l, i) => A.set(l, at[i][0])); g.setIndex(new THREE.BufferAttribute(A, 1)); g.setDrawRange(...at[0]); return at; }
/** everything heavy under root throws its shadow with a rough shape: the short list hangs behind the long one, and the pass of the shadows is told to read there */
export function lightly(root, cell = .035) {
  const met = new Map(); let was = 0, now = 0; root.traverse(o => {
    const g = o.geometry, d = o.customDepthMaterial; if (!o.isMesh || !(o.castShadow || CROWDS.some(c => c.m === o && c.cast)) || o.userData.pack || o.userData.shade || o.userData.asIs || CROWDS.some(c => c.m === o && c.L) || o.onBeforeShadow !== THREE.Object3D.prototype.onBeforeShadow && !CROWDS.some(c => c.m === o) || Array.isArray(o.material) || o.material.alphaTest || d?.alphaTest || g.groups.length || g.morphAttributes.position) return;
    const P = g.attributes.position, full = g.index ? g.index.count : P.count; if (full < 1500 || full > 180000 || g.drawRange.count !== Infinity || g.drawRange.start) return; const id = g.index || P; let r = met.get(id); o.getWorldScale(V_); const c = cell / (o.isInstancedMesh ? Math.hypot(...o.instanceMatrix.array.slice(0, 3)) || 1 : 1) / Math.max(V_.x, .01);
    if (!r) { const I = g.index ? g.index.array : Uint32Array.from({ length: full }, (_, i) => i), J = rough(g, I, c); met.set(id, r = J.length < full * .6 ? { I: new THREE.BufferAttribute(P.count > 65535 ? new Uint32Array([...I, ...J]) : new Uint16Array([...I, ...J]), 1), a: full, b: J.length } : 0); }
    if (!r) return; if (!r.b) { o.castShadow = false; return; } /* finer than any shadow */ was += full / 3; now += r.b / 3; if (g.index !== r.I) { g.setIndex(r.I); g.setDrawRange(0, r.a); } const b4 = o.onBeforeShadow, af = o.onAfterShadow; o.onBeforeShadow = (...q) => { b4.apply(o, q); g.setDrawRange(r.a, r.b); }; o.onAfterShadow = (...q) => { af.apply(o, q); g.setDrawRange(0, r.a); };
  }); return [was, now];
}
const V_ = new THREE.Vector3();
/** one plain rough body that throws the shadow of several which share their bones. ball: where it is */
export function together(parts, cell, ball) {
  const pos = [], si = [], sw = [], idx = []; for (const m of parts) { const g = m.geometry, P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight, I = rough(g, g.index ? g.index.array : Uint32Array.from({ length: P.count }, (_, i) => i), cell), at = new Map(); for (const i of I) { let k = at.get(i); if (k === undefined) { at.set(i, k = pos.length / 3); pos.push(P.getX(i), P.getY(i), P.getZ(i)); for (const f of ['getX', 'getY', 'getZ', 'getW']) { si.push(J[f](i)); sw.push(W[f](i)); } } idx.push(k); } m.castShadow = false; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); const o = new THREE.SkinnedMesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); o.bind(parts[0].skeleton, parts[0].bindMatrix); o.castShadow = true; o.userData.shade = 1; o.userData.ball = ball; parts[0].parent.add(o); return o;
}
/** dogs, cats and goats: every layer of the coat is the whole body once more, eleven thousand triangles. Six steps away a third of them makes the same animal, and its shadow never needs more. The eyes stay as they are */
export function furry(g, I, level) { const c = [.022, .016, .0105, .009, 0][level], A = c ? rough(g, I, c, .15, .15) : Array.from(I), D = rough(g, I, .032), T = new Uint16Array(A.length + D.length); T.set(A); T.set(D, A.length); g.setIndex(new THREE.BufferAttribute(T, 1)); g.setDrawRange(0, A.length); g.userData.main = A.length; g.userData.dark = [A.length, D.length]; }
