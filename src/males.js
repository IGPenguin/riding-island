// What tells a stallion from a mare at a glance, and a billy goat, bull, dog or tomcat from the others. Small, and close under the belly between the hind legs.
// It wears the animal's own coat: the same material and the same bones, so every colour, patch, wet and dust goes on over it.
import * as THREE from 'three';
const { min, max, hypot, abs } = Math, smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; }, egg = (x, y, z, a, b, c) => (hypot(x / a, y / b, z / c) - 1) * min(a, b, c);
/* z: where, along the body as it was modelled, in metres. w, h, d: half the size of one side, out: how much of its height shows below the belly. fur: how long its hair may be, light: against the dark at the roots of thick fur */
const KIND = { horse: { z: -.585, w: .031, h: .042, d: .046, out: 1.45 }, goat: { z: -.250, w: .017, h: .029, d: .020, out: 1.45, fur: .0045 }, ox: { z: -.235, w: .020, h: .032, d: .024, out: 1.45, fur: .003 }, dog: { z: -.280, w: .0110, h: .0145, d: .0155, out: 1.95, fur: .0045, light: 1.28 }, cat: { z: -.330, w: .0085, h: .0095, d: .0095, out: 1.95, fur: .0050, light: 1.28 } };
/** so far out on the skin that the coats of goatbody.js know it, and draw it a little warmer */
export const WARM = 60;
const made = new WeakMap(), HAIR = 3;
/** the underside of the body at x, z: lowest skin above y0 */
function under(g, x, z, y0) {
  const P = g.attributes.position, I = g.index; let y = 9; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2), ax = P.getX(a) - x, az = P.getZ(a) - z; if (abs(ax) > .12 || abs(az) > .12) continue; const bx = P.getX(b) - x, bz = P.getZ(b) - z, cx = P.getX(c) - x, cz = P.getZ(c) - z, d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (abs(d) < 1e-12) continue; const u = ((bz - cz) * -cx + (cx - bx) * -cz) / d, v = ((cz - az) * -cx + (ax - cx) * -cz) / d; if (u < -.001 || v < -.001 || u + v > 1.001) continue; const h = u * P.getY(a) + v * P.getY(b) + (1 - u - v) * P.getY(c); if (h > y0 && h < y) y = h; } return y;
}
/** two eggs grown together and into the belly above them; what the coat wants to know about a spot is asked of the skin it hangs from */
function shape(kind, body) {
  const old = made.get(body.attributes.position); if (old) return old; const { z: Z, w, h, d, out, fur, light = .90 } = KIND[kind], A = body.attributes, P = A.position, y = under(body, 0, Z, kind === 'horse' ? .6 : .2), g = fur === undefined ? new THREE.BufferGeometry() : new THREE.InstancedBufferGeometry(), S = new THREE.SphereGeometry(1, 18, 12), p = S.attributes.position, o = w * .84, cy = y - h * (out - 1), n = p.count;
  const f = (X, Y, Q) => smin(smin(egg(X - o, Y, Q, w, h, d), egg(X + o, Y + h * .08, Q, w, h, d), w * .7), egg(X, Y - h * .9, Q - d * .15, w * 1.9, h * .9, d * 1.25), w * .9);
  for (let i = 0; i < n; i++) { const X = p.getX(i), Y = p.getY(i), Q = p.getZ(i); let a = 0, b = (w + h + d) * 2; for (let k = 0; k < 20; k++) { const m = (a + b) / 2; f(X * m, Y * m, Q * m) < 0 ? a = m : b = m; } p.setXYZ(i, X * a, cy + Y * a, Z + Q * a); }
  S.computeVertexNormals(); g.setAttribute('position', p); g.setAttribute('normal', S.attributes.normal); g.setIndex(S.index);
  let q = 0, best = 9; for (let i = 0; i < P.count; i++) { const e = hypot(P.getX(i) * 1.5, P.getY(i) - y, P.getZ(i) - Z); if (e < best) { best = e; q = i; } }
  for (const k in A) { if (k === 'position' || k === 'normal' || k === 'lay') continue; const t = A[k], N = t.itemSize, a = new t.array.constructor(n * N), v = Array.from({ length: N }, (_, j) => t.array[(t.isInterleavedBufferAttribute ? t.data.stride * q + t.offset : N * q) + j]); if (k === 'kind') { v[1] = min(v[1], fur); v[3] *= light; } if (k === 'mn') v[0] = -1; if (k === 'comb') { const c = min(1, .5 * fur / (hypot(...v) || 1)); v.forEach((e, j) => { v[j] = e * c; }); } for (let i = 0; i < n; i++) { if (k === 'uv' && fur !== undefined) { v[0] = WARM + p.getX(i); v[1] = p.getY(i) + p.getZ(i) * .5; } a.set(v, i * N); } g.setAttribute(k, new THREE.BufferAttribute(a, N, t.normalized)); }
  if (fur !== undefined) { g.setAttribute('lay', new THREE.InstancedBufferAttribute(Float32Array.from({ length: HAIR }, (_, i) => i / (HAIR - 1)), 1)); g.instanceCount = HAIR; }
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, cy, Z), (h + d) * 1.3); made.set(P, g); return g;
}
/** skin: the body it belongs to, with its bones already in place */
export function male(A, kind, skin, grown) {
  A.male?.removeFromParent(); A.male = null; if (A.sex !== 'm' || !grown) return; const g = shape(kind, skin.geometry), m = A.male = new THREE.SkinnedMesh(g, skin.material); m.name = 'male'; m.boundingSphere = g.boundingSphere.clone(); m.receiveShadow = true; m.bind(skin.skeleton, skin.bindMatrix); skin.add(m);
}
