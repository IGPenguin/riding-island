// What she wears, drawn on her. Her own skin is one closed shape (assets/rider-skin.glb); what lies close to it is cut out of that same shape and lifted a little,
// so it can never come through. Everything small and everything new is one mesh with one material, however much she puts on.
import * as THREE from 'three';
import { Kit, kit, kitMat, wind } from './dress.js';
import { Cape, collar, damp, isCape, SHADES } from './cape.js';
import { HEADS, BANDS, SHOES, LACED, CUT, rim, hat, falls } from './trim.js';
import { wearBare } from './face.js';
import { rough } from './see.js';
import { casters } from './warm.js';
const V = THREE.Vector3, { min, max, abs, hypot, sin, cos, atan2, PI } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
/** what can be put on her so far. The page (wardrobe.js) offers nothing else */
export const LOOKS = new Set(['bare', 'bikini', 'blouse', 'breeches', 'boots', 'belt', 'hat', 'crown', 'scarf', 'pearls', 'coat', 'pony', 'plait', 'plaits', 'loose', 'bun', 'pixie', 'bob', 'dyehair', 'sunhat', 'palmhat', 'tricorn', 'bandana', 'headband', 'feather', 'hairrose', 'hairsun', 'thorncrown', 'flowerband', 'clogs', 'flipflops', 'snakeboots', 'ankleboots', 'lowshoes', ...Object.keys(SHADES)]);
/** kinds of stuff: the fourth number of a colour, see kitMat() in dress.js */
const JERSEY = 10;

// ---- her skin ----
/** called once by Rider.dress: the skin joins the skeleton, and becomes the last of the shapes everything else is cut from */
export function flesh(R, gltf, sk, bind) {
  let m0; gltf.scene.traverse(o => { if (o.isMesh) m0 = o; }); const g = m0.geometry, C = g.attributes.color, c = new Float32Array(C.count * 3); for (let i = 0; i < C.count; i++) { c[i * 3] = C.getX(i) * 255 / 128; c[i * 3 + 1] = C.getY(i) * 255 / 128; c[i * 3 + 2] = C.getZ(i) * 255 / 128; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); // the tint towards her neck
  const mat = m0.material; mat.name = 'bare'; mat.vertexColors = true; if (mat.map) mat.map.anisotropy = 4; let hand; R.body.traverse(o => { if (o.isSkinnedMesh && o.material.name === 'skin') hand = o; }); if (hand) { mat.roughness = hand.material.roughness; mat.envMapIntensity = hand.material.envMapIntensity; mat.normalScale?.copy(hand.material.normalScale); } wearBare(mat);
  const m = R.flesh = new THREE.SkinnedMesh(g, mat); m.name = 'Bare'; m.bind(sk, bind); m.frustumCulled = false; m.receiveShadow = true; m.visible = false; R.fore = hand; hand.parent.add(m);
  form(R);
}
/** half the width of what she wears below: beside the crease of the thigh all the way down, never on the thigh */
const narrow = p => mix(.0088 + .0467 * min(1, max(0, (p.y - .820) / .124)) ** 1.1, .012 + .084 * min(1, max(0, (p.y - .828) / .132)) ** .52, ss(-.03, -.068, p.z));
/** the skin under it belongs to the hips alone and gives way beside it, so cloth and skin stay together when she lifts a leg */
function settle(p, w) {
  if (p.y < .80 || p.y > .99 || abs(p.x) > .17) return w; const n = narrow(p), k = max(ss(n - .001, n + mix(.030, .045, ss(-.03, -.068, p.z)), abs(p.x)), ss(.8175, .806, p.y), ss(.965, .99, p.y)); if (k > .999) return w; let give = 0; const o = []; for (const [b, x] of w) if (THIGH.has(b)) { give += x * (1 - k); if (k > 0) o.push([b, x * k]); } else o.push([b, x]); if (!give) return w; const h = o.find(q => q[0] === 0); if (h) h[1] += give; else o.push([0, give]); if (o.length < 5) return o; o.sort((a, b) => b[1] - a[1]).length = 4; const t = o.reduce((a, q) => a + q[1], 0); return o.map(([b, x]) => [b, x / t]);
}
const THIGH = new Set([2, 6]);
/** her skin as lists: every place once (R.form, from which clothes are cut), and with its cuts in the picture (R.whole, from which she herself is made) */
function form(R) {
  const g = R.flesh.geometry, A = g.attributes, at = new Map(), F = { P: [], N: [], W: [], T: [] }, G = { P: [], N: [], W: [], U: [], C: [], T: [] }, of = [], get = ['getX', 'getY', 'getZ', 'getW'];
  for (let i = 0; i < A.position.count; i++) { G.P.push(new V().fromBufferAttribute(A.position, i)); G.N.push(new V().fromBufferAttribute(A.normal, i).normalize()); G.W.push(get.map(f => [A.skinIndex[f](i), A.skinWeight[f](i)]).filter(w => w[1] > 0)); G.U.push([A.uv.getX(i), A.uv.getY(i)]); G.C.push([A.color.getX(i), A.color.getY(i), A.color.getZ(i)]); const k = `${Math.round(G.P[i].x * 2e4)},${Math.round(G.P[i].y * 2e4)},${Math.round(G.P[i].z * 2e4)}`; let q = at.get(k); if (q === undefined) { at.set(k, q = F.P.length); F.P.push(G.P[i]); F.N.push(G.N[i]); F.W.push(G.W[i]); } of.push(q); }
  const I = g.index; for (let i = 0; i < I.count; i += 3) { const t = [I.getX(i), I.getX(i + 1), I.getX(i + 2)]; G.T.push(t); F.T.push(t.map(q => of[q])); } R.form = F; R.whole = G;
}
/** what is left of her skin when all the pieces lie on it: cut with the same lines, so nothing of it can come through in any pose. cuts: {f, keep} from cut(), {near} where a cord lies and she needs small triangles, or a plain question for whole ones */
function pare(R, cuts) {
  let G = R.whole; for (const c of cuts) if (!c.f && !c.near) { const h = G.P.map(c), T = G.T.filter(t => !(h[t[0]] && h[t[1]] && h[t[2]])); G = { ...G, T }; } for (const c of cuts) if (c.f) G = half(finer(G, c.f, .014, c.len), p => c.keep - c.f(p)); else if (c.near) G = finer(G, c.near, .012, .015); if (!G.T.length) return null;
  const at = new Map(), g = new THREE.BufferGeometry(), I = [], p = [], n = [], u = [], c = [], si = [], sw = []; for (const t of G.T) for (const i of t) { let k = at.get(i); if (k === undefined) { at.set(i, k = at.size); p.push(...G.P[i].toArray()); n.push(...G.N[i].toArray()); u.push(...G.U[i]); c.push(...G.C[i]); const w = settle(G.P[i], G.W[i]); for (let q = 0; q < 4; q++) { si.push(w[q]?.[0] ?? 0); sw.push(w[q]?.[1] ?? 0); } } I.push(k); }
  const F = (a, k) => new THREE.Float32BufferAttribute(a, k); g.setAttribute('position', F(p, 3)); g.setAttribute('normal', F(n, 3)); g.setAttribute('uv', F(u, 2)); g.setAttribute('color', F(c, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', F(sw, 4)); g.setIndex(I); return g;
}
/** her skin together with the neck that belongs to her head: what lies round the neck lies on both */
function joined(R) {
  const F = R.form, G = { P: [...F.P], N: [...F.N], W: [...F.W], T: [...F.T] }, g = R.face.geometry, A = g.attributes, I = g.index, n = g.drawRange.count === Infinity ? I.count : g.drawRange.count, at = new Map(), get = ['getX', 'getY', 'getZ', 'getW'], put = i => { let k = at.get(i); if (k === undefined) { at.set(i, k = G.P.length); G.P.push(new V().fromBufferAttribute(A.position, i)); G.N.push(new V().fromBufferAttribute(A.normal, i)); G.W.push(get.map(f => [A.skinIndex[f](i), A.skinWeight[f](i)]).filter(w => w[1] > 0)); } return k; };
  for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map(q => I.getX(i + q)); if (t.every(q => A.position.getY(q) < 1.53 && A.position.getZ(q) > -.14)) G.T.push(t.map(put)); } return G;
}
const blend = (a, b, t) => { const M = new Map(); for (const [k, w] of a) M.set(k, (M.get(k) || 0) + w * (1 - t)); for (const [k, w] of b) M.set(k, (M.get(k) || 0) + w * t); const l = [...M].sort((x, y) => y[1] - x[1]).slice(0, 4), s = l.reduce((x, y) => x + y[1], 0); return l.map(([k, w]) => [k, w / s]); };
/** a point between two others, with all it has */
const between = (G, a, b, t) => { G.P.push(G.P[a].clone().lerp(G.P[b], t)); G.N.push(G.N[a].clone().lerp(G.N[b], t).normalize()); G.W.push(blend(G.W[a], G.W[b], t)); if (G.U) { G.U.push(G.U[a].map((q, i) => mix(q, G.U[b][i], t))); G.C.push(G.C[a].map((q, i) => mix(q, G.C[b][i], t))); } return G.P.length - 1; };
const copy = F => { const G = { P: [...F.P], N: [...F.N], W: [...F.W], T: F.T }; if (F.U) { G.U = [...F.U]; G.C = [...F.C]; } return G; };
/** the same shape with small triangles where a hem will run, so that the hem is a line and not a staircase */
function finer(F, f, wide = .014, len = .013) {
  const G = copy(F), v = G.P.map(p => f(p)); for (let k = 0; k < 3; k++) {
    const M = new Map(), mid = (a, b) => { if (min(abs(v[a]), abs(v[b])) > wide && v[a] * v[b] > 0 || G.P[a].distanceTo(G.P[b]) < len) return -1; const key = a < b ? a * 1e5 + b : b * 1e5 + a; let m = M.get(key); if (m === undefined) { m = between(G, a, b, .5); v.push(f(G.P[m])); M.set(key, m); } return m; }, T = [];
    for (const [a, b, c] of G.T) { const x = mid(a, b), y = mid(b, c), z = mid(c, a), n = (x >= 0) + (y >= 0) + (z >= 0); if (!n) T.push([a, b, c]); else if (n === 3) T.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]); else { let q = [a, b, c], h = [x, y, z]; while (n === 1 ? h[0] < 0 : h[2] >= 0) { q = [q[1], q[2], q[0]]; h = [h[1], h[2], h[0]]; } if (n === 1) T.push([q[0], h[0], q[2]], [h[0], q[1], q[2]]); else T.push([q[0], h[0], q[2]], [h[0], h[1], q[2]], [h[0], q[1], h[1]]); } }
    G.T = T; if (!M.size) break; } return G;
}
/** the half of a shape where f is above 0, cut through its triangles. G.v: f at every point, 0 along the cut */
function half(F, f) {
  const G = copy(F), v = G.v = G.P.map(p => f(p)), at = new Map(), T = [], p = new V(), on = (i, j) => { if (i > j) [i, j] = [j, i]; const key = i * 1e5 + j; let k = at.get(key); if (k === undefined) { let a = 0, b = 1; const up = v[i] > 0; for (let q = 0; q < 9; q++) { const t = (a + b) / 2; p.lerpVectors(G.P[i], G.P[j], t); if (f(p) > 0 === up) a = t; else b = t; } at.set(key, k = between(G, i, j, (a + b) / 2)); v[k] = 0; } return k; };
  for (const t of F.T) { const u = t.map(i => v[i] > 0); if (!u[0] && !u[1] && !u[2]) continue; if (u[0] && u[1] && u[2]) { T.push(t); continue; } const o = []; for (let q = 0; q < 3; q++) { const a = t[q], b = t[(q + 1) % 3]; if (u[q]) o.push(a); if (u[q] !== u[(q + 1) % 3]) o.push(on(a, b)); } for (let q = 2; q < o.length; q++) if (o[0] !== o[q - 1] && o[q - 1] !== o[q] && o[q] !== o[0]) T.push([o[0], o[q - 1], o[q]]); }
  G.T = T; return G;
}
/** a piece that lies close: the part of a shape where f is above 0 (roughly metres from its hem), cut off cleanly, lifted by off, with a hem turned in towards the skin. plain: how often it is smoothed where that says so */
function cut(K, F0, f, { off, col, len, taut, plain = 0, where = () => 0, hem = .0016, skin = 1, keep = .003 }) {
  const G = half(finer(F0, f, .014, len), f), to = new Map(), X = [], tri = G.T.map(t => t.map(i => { let k = to.get(i); if (k === undefined) { to.set(i, k = X.length); X.push({ p: G.P[i].clone(), n: G.N[i].clone(), w: settle(G.P[i], G.W[i]), d: max(0, G.v[i]) }); } return k; }));
  const nb = X.map(() => new Set()), side = new Map(); for (const [a, b, c] of tri) for (const [i, j] of [[a, b], [b, c], [c, a]]) { nb[i].add(j); nb[j].add(i); side.set(i * 1e5 + j, [i, j]); }
  const rim = [...side.values()].filter(([i, j]) => !side.has(j * 1e5 + i)), edge = new Set(rim.flat()), next = new Map(); for (const [i, j] of rim) { next.set(i, [...(next.get(i) || []), j]); next.set(j, [...(next.get(j) || []), i]); }
  for (let k = 0; k < 5; k++) { const O = new Map([...next.keys()].map(i => [i, X[i].p.clone()])), m = new V(); for (const [i, n] of next) if (n.length === 2) { m.copy(O.get(n[0])).add(O.get(n[1])).multiplyScalar(.5).sub(O.get(i)); X[i].p.addScaledVector(m.addScaledVector(X[i].n, -m.dot(X[i].n)), .5); } } // the edge runs smoothly
  for (const x of X) { x.k = where(x.p); x.q = x.p.clone().addScaledVector(x.n, typeof off === 'function' ? off(x.p, x.d) : off); }
  const even = n => { for (let k = 0; k < n; k++) { const Q = X.map(x => x.q.clone()); X.forEach((x, i) => { const w = x.k * .5; if (w <= 0 || edge.has(i)) return; const m = new V(); for (const j of nb[i]) m.add(Q[j]); x.q.lerp(m.divideScalar(nb[i].size), w); }); } }, lift = least => { const up = new V(); for (const x of X) { const h = up.subVectors(x.q, x.p).dot(x.n), o = least ?? (typeof off === 'function' ? off(x.p, x.d) : off) * .85; if (h < o) x.q.addScaledVector(x.n, o - h); } };
  if (plain) { even(plain); lift(); if (taut) for (let k = 0; k < 3; k++) { even(plain); if (k < 2) lift(); } } // smoothing never takes it into the skin. taut: spanned from hem to hem like a sheet, there is no skin below it
  for (const x of X) x.m = new V(); const u = new V(), w = new V(); for (const [a, b, c] of tri) { u.subVectors(X[b].q, X[a].q).cross(w.subVectors(X[c].q, X[a].q)); X[a].m.add(u); X[b].m.add(u); X[c].m.add(u); }
  for (const x of X) x.m.normalize().lerp(x.n, 1 - min(1, x.k * 1.5)).normalize(); if (taut) for (let k = 0; k < 6; k++) { const Q = X.map(x => x.m.clone()); X.forEach((x, i) => { for (const j of nb[i]) x.m.addScaledVector(Q[j], .8 / nb[i].size); x.m.normalize(); }); } // the light of the skin below, and its own where it was smoothed
  const id = X.map(x => K.point(x.q, x.m, col(x.p, x.d), x.w, max(0, x.d))); for (const [a, b, c] of tri) K.i.push(id[a], id[b], id[c]);
  if (skin) { const low = new Map(), lo = i => { let k = low.get(i); if (k === undefined) { const x = X[i]; low.set(i, k = [K.point(x.q, x.m, col(x.p, 0), x.w, 0), K.point(x.p.clone().addScaledVector(x.n, -hem), x.m, col(x.p, 0).map((c, q) => q < 3 ? c * .86 : c), x.w, 0)]); } return k; }; for (const [i, j] of rim) { const a = lo(i), b = lo(j); K.i.push(b[0], a[0], a[1], b[0], a[1], b[1]); } }
  return { f, keep, len }; // and there her skin is cut away, see pare()
}
/** the nearest place on a shape: point, normal, bones */
export function nearest(F, p) {
  let best = 1e9, r = null; const ab = new V(), ac = new V(), ap = new V(), q = new V(); for (const [i, j, k] of F.T) { const a = F.P[i], b = F.P[j], c = F.P[k]; if (min(a.distanceToSquared(p), b.distanceToSquared(p), c.distanceToSquared(p)) > best + .01) continue; ab.subVectors(b, a); ac.subVectors(c, a); ap.subVectors(p, a); const d1 = ab.dot(ab), d2 = ab.dot(ac), d3 = ac.dot(ac), d4 = ap.dot(ab), d5 = ap.dot(ac), D = d1 * d3 - d2 * d2 || 1e-12; let u = (d3 * d4 - d2 * d5) / D, w = (d1 * d5 - d2 * d4) / D; if (u < 0) { u = 0; w = d5 / d3; } if (w < 0) { w = 0; u = min(1, max(0, d4 / d1)); } u = max(0, u); if (u + w > 1) { const t = u + w; u /= t; w /= t; } w = max(0, w); q.copy(a).addScaledVector(ab, u).addScaledVector(ac, w); const d = q.distanceToSquared(p); if (d < best) { best = d; r = [i, j, k, u, w, q.clone()]; } }
  const [i, j, k, u, w, at] = r; return { p: at, n: F.N[i].clone().multiplyScalar(1 - u - w).addScaledVector(F.N[j], u).addScaledVector(F.N[k], w).normalize(), w: settle(at, blend(blend(F.W[i], F.W[j], u / (1 - w || 1)), F.W[k], w)) };
}
/** a round cord through points that know their bones: [{p, n, w}]. In the distance the shader keeps it as wide as a dot */
function cord(K, L, r, col, sides = 5) {
  let last = null; const t = new V(), a = new V(), b = new V(); L.forEach((q, i) => { t.subVectors(L[min(L.length - 1, i + 1)].p, L[max(0, i - 1)].p).normalize(); a.copy(q.n).addScaledVector(t, -q.n.dot(t)).normalize(); b.crossVectors(t, a); const row = []; for (let s = 0; s <= sides; s++) { const e = s / sides * PI * 2, n = a.clone().multiplyScalar(cos(e)).addScaledVector(b, sin(e)), k = i === 0 || i === L.length - 1 ? .4 : 1; row.push(K.point(q.p.clone().addScaledVector(n, r * k), n, col, q.w, -r)); } if (last) for (let s = 0; s < sides; s++) K.i.push(last[s], last[s + 1], row[s], last[s + 1], row[s + 1], row[s]); last = row; });
}
/** a smooth line through points, n of them */
const curve = (P, n, closed) => new THREE.CatmullRomCurve3(P, !!closed, 'centripetal').getPoints(n);
/** a cord that lies on the skin along a line near it */
const onSkin = (S, P, n, r) => { const L = curve(P, n).map(p => nearest(S, p)); for (const q of L) q.p.addScaledVector(q.n, r * .8); for (let k = 0; k < 24; k++) { const O = L.map(q => q.p.clone()); for (let i = 1; i < L.length - 1; i++) L[i].p.lerpVectors(O[i - 1], O[i + 1], .5).lerp(O[i], .4); if (k % 6 === 5) for (let i = 1; i < L.length - 1; i++) { const q = nearest(S, L[i].p), h = L[i].p.clone().sub(q.p).dot(q.n); L[i].n = q.n; L[i].w = q.w; if (h < r * .8) L[i].p.copy(q.p).addScaledVector(q.n, r * .8); } } return L; }; // pulled tight, but never into the skin
/** a small bow that lies on the skin: two loops, two ends with a tiny knot in each, and the knot in the middle. side, down: which way it hangs; len: of the loose ends */
function bow(K, S, q, side, down, r, col, k = 1, len = .045) {
  const lay = (x, y, z) => { const e = nearest(S, q.p.clone().addScaledVector(side, x).addScaledVector(down, y)); e.p.addScaledVector(e.n, r * .9 + z); return e; }, line = (P, n) => cord(K, curve(P.map(([x, y, z]) => new V(x, y, z)), n).map(p => lay(p.x, p.y, p.z)), r, col), knot = (e, a, b, c) => K.sheet(7, 5, (u, v) => { const t = u * PI * 2, h = v * PI; return e.p.clone().addScaledVector(side, cos(t) * sin(h) * r * a).addScaledVector(down, cos(h) * r * b).addScaledVector(e.n, sin(t) * sin(h) * r * c).toArray(); }, col, () => e.w, true);
  for (const s of [-1, 1]) {
    line([[0, 0, .003], [.010 * k * s, -.003 * k, .005], [.022 * k * s, .002 * k, .006], [.026 * k * s, .010 * k, .003], [.018 * k * s, .013 * k, .002], [.007 * k * s, .006 * k, .003], [0, .001, .002]], 14);
    const l = len * (s > 0 ? 1.18 : 1), a = s > 0 ? .010 : .012, end = [a * s * 1.25, l, 0]; line([[0, 0, .002], [a * .5 * s, l * .3, .001], [a * s, l * .7, 0], end], 9); knot(lay(...end), 1.7, 1.9, 1.6);
  }
  knot(lay(0, 0, .0025), 2.1, 2.3, 1.8);
}

// ---- the cuts ----
/** where a sleeve would begin: above 0 on the arm */
const arm = p => min((abs(p.x) - .172) * .688 - (p.y - 1.38) * .624, (abs(p.x) - .172) * .624 + (p.y - 1.38) * .688 + .085);
/** two triangles, only in front: the hem lies in the fold under the breast, the point just above it, where the cord begins */
const fold = x => 1.2235 + .0105 * min(1, abs((x - .070) / .050)) ** 2;
const line = (x, y, x0, y0, x1, y1) => ((x - x0) * (y1 - y0) - (y - y0) * (x1 - x0)) / hypot(x1 - x0, y1 - y0); // metres to the right of a line that goes up
const triangles = p => { const x = abs(p.x), y = p.y, u = .125 * atan2(x, p.z + .03) /* the way round the chest */; if (p.z < -.02) return -.05; const b = sin(PI * min(1, max(0, (y - 1.214) / .126))); return min(y - fold(x), line(x, y, .017, 1.222, .0780, 1.341) + b * .008, -line(u, y, .127, 1.222, .0835, 1.341) + b * .012, 1.339 - y); };
/** a triangle in front and a larger one behind that covers the seat, both with the point down, one narrow strip between them. At the hips only a cord */
const TOPF = .947, TOPB = .960, slim = p => min(mix(TOPF - .006 * ss(.07, 0, abs(p.x)), TOPB, ss(.02, -.045, p.z)) - p.y, (narrow(p) - abs(p.x)) * .92, (p.y - .8165) * 4);
/** plain where nothing should show: between the legs, and over the breast */
const calm = p => max(ss(.905, .86, p.y) * ss(.075, .035, abs(p.x)), ss(1.20, 1.235, p.y) * ss(1.35, 1.31, p.y) * ss(.0, .04, p.z));
/** how much the cloth is gathered where a cord runs through its hem */
const drawn = p => p.y > 1.1 ? ss(.026, .004, p.y - fold(abs(p.x))) : ss(.030, .006, mix(TOPF, TOPB, ss(.02, -.045, p.z)) - p.y);
/** triangles and cords in one stuff. No cords where a collar or another top lies on them */
function swimsuit(K, F, R, w, c, cd = c) {
  const one = w.top === 'overall' || w.top === 'dress', open = !w.top || w.top === 'fishnet' || w.top === 'overall', low = !w.legs && !one || w.legs === 'skirt' || w.legs === 'palmskirt' || w.top === 'dress', o = { off: p => .0022 + .0014 * calm(p) + .0022 * calm(p) * ss(.95, .90, p.y), col: p => [c[0], c[1], c[2], c[3] + (c[3] === JERSEY ? .4 * drawn(p) : 0)], plain: 7, where: calm }, out = [], S = R.neckForm ??= joined(R), r = .0020, q = (x, y, z) => new V(x, y, z), L = [], tie = (P, n) => { const l = onSkin(S, P, n, r); L.push(...l); cord(K, l, r, cd); };
  if (open) out.push(cut(K, F, triangles, o)); if (low && !R.tucked) out.push(cut(K, F, slim, { ...o, len: .008, keep: .0012, taut: 1, plain: 12, where: p => ss(0, .006, slim(p)), off: (p, d) => .0014 + .0026 * ss(0, .012, d) }));
  if (open && !w.over && w.top !== 'fishnet') { const N = nearest(S, q(0, 1.474, -.14)), B = nearest(S, q(0, 1.226, -.14)); for (const s of [-1, 1]) { tie([q(s * .0790, 1.330, .085), q(s * .0795, 1.364, .072), q(s * .078, 1.398, .045), q(s * .071, 1.428, .016), q(s * .066, 1.452, -.020), q(s * .062, 1.466, -.058), q(s * .043, 1.474, -.100), N.p.clone()], 26); tie([q(s * .100, 1.2300, .045), q(s * .140, 1.2320, .0), q(s * .150, 1.2310, -.035), q(s * .125, 1.2285, -.090), q(s * .060, 1.2265, -.125), B.p.clone()], 24); }
    tie([q(-.028, 1.2310, .10), q(0, 1.2345, .10), q(.028, 1.2310, .10)], 6); bow(K, S, N, q(1, 0, 0), q(0, -1, -.15).normalize(), r * .9, cd, .8, .035); bow(K, S, B, q(1, 0, 0), q(0, -1, 0), r, cd); }
  if (low && !w.legs && !one && !R.tucked) for (const s of [-1, 1]) { const H = nearest(S, q(s * .20, .972, -.012)); tie([q(s * .046, TOPF - .009, .076), q(s * .054, TOPF - .005, .072), q(s * .100, .952, .064), q(s * .145, .964, .055), H.p.clone()], 14); tie([H.p.clone(), q(s * .155, .969, -.075), q(s * .125, .963, -.12), q(s * .086, TOPB - .004, -.13)], 12); bow(K, S, H, q(0, 0, 1), q(0, -1, 0), r, cd, .95, .050); L.push(...[0, .015, .03, .045].map(y => nearest(S, q(s * .20, .972 - y, -.012)))); }
  if (L.length) out.push({ near: p => { let m = 1; for (const e of L) m = min(m, e.p.distanceToSquared(p)); return Math.sqrt(m); } }); return out;
}
const UNDER = {
  bikini: (K, F, R, w) => swimsuit(K, F, R, w, [...lin('#efe6d2').map(q => q * .92), JERSEY]),
};
const TOP = {}, LEGS = {}, FEET = SHOES, OVER = {}, ARMS = { }, SMALL = { ...HEADS, ...BANDS }; /* SMALL: lies on top of everything, whatever is below */

// ---- putting it on ----
/** which of the shapes that came with her are to be seen: the blouse, the breeches, the boots with the belt painted round them */
const parts = R => R.parts ??= (() => { const o = {}; R.body.traverse(m => { if (m.isSkinnedMesh && ['Shirt', 'Breeches', 'Boots'].includes(m.name)) o[m.name] = m; }); { const m = o.Boots, g = m.geometry, P = g.attributes.position, I = g.index, n = g.drawRange.count === Infinity ? I.count : g.drawRange.count, some = (name, keep) => { const q = new THREE.SkinnedMesh(new THREE.BufferGeometry(), m.material), L = []; for (let i = 0; i < n; i += 3) if (keep(P.getY(I.getX(i)))) L.push(I.getX(i), I.getX(i + 1), I.getX(i + 2)); for (const k in g.attributes) q.geometry.setAttribute(k, g.attributes[k]); q.geometry.setIndex(L); q.name = name; q.bind(m.skeleton, m.bindMatrix); q.frustumCulled = false; q.castShadow = q.receiveShadow = true; q.visible = false; m.parent.add(q); return q; }; o.boot = some('Boot', y => y < .6); o.belt = some('Belt', y => y > .6); } return o; })();
/** a shape for the mesh, with a rough one behind it for the pass of the shadows */
function fit(m, g) {
  const I = Array.from(g.index.array), J = rough(g, I, .02), T = g.attributes.position.count > 65535 ? Uint32Array : Uint16Array, A = new T(I.length + J.length); A.set(I); A.set(J, I.length); g.setIndex(new THREE.BufferAttribute(A, 1)); g.userData.r = [I.length, J.length]; g.setDrawRange(0, I.length); if (m.geometry !== g) { const o = m.geometry; m.geometry = g; if (o && m.userData.mine) o.dispose(); m.userData.mine = 1; }
  if (!m.userData.asIs) { casters(m); m.userData.asIs = 1; m.onBeforeShadow = () => { const [a, b] = m.geometry.userData.r; m.geometry.setDrawRange(a, b); }; m.onAfterShadow = () => m.geometry.setDrawRange(0, m.geometry.userData.r[0]); }
}
/** what lies under the covers is not drawn: with bare legs nothing of them may show through a sleeping bag */
export const tuck = (R, on) => { if (!!on !== !!R.tucked) { R.tucked = !!on; if (R.worn) dress(R, R.worn, R.wornS, R.wornC); } };
/** w: a name or nothing for every place on her (START in wardrobe.js). col: her colours, id to key of DYES in mane.js. Called when something changes, never in every picture */
export function dress(R, w, s, col) {
  if (s) { if (w.over === 'coat') R.wearPoncho(); if (R.poncho) R.poncho.visible = w.over === 'coat'; if (R.hat) hat(R, w.head); if (s.reef?.neck) s.reef.neck.visible = w.neck === 'pearls'; R.wornS = s; }
  if (!R.flesh) return; R.mane.set(w.hair || 'pony'); R.mane.dye(col?.hair, col?.ends); R.mane.thick = w.over ? .022 : w.top ? .010 : 0; R.worn = { ...w }; R.wornC = col; const key = JSON.stringify([{ ...w, hair: falls(w) }, R.tucked, R.hood, isCape(w.over) && R.hat?.visible]); if (key === R.wornKey) return; R.wornKey = key; R.wornN = (R.wornN || 0) + 1;
  const M = parts(R), F = R.form, blouse = !w.top ? 0 : !TOP[w.top], breeches = w.legs && !LEGS[w.legs] && !R.tucked, boots = w.feet && !FEET[w.feet] && !R.tucked, belt = !!w.belt, one = w.top === 'overall' || w.top === 'dress', K = new Kit(R), hide = [];
  const cut = boots && CUT[w.feet], naked = cut || !blouse || !(w.legs || one) || !w.feet || TOP[w.top] || LEGS[w.legs] || FEET[w.feet];
  M.Shirt.visible = !!blouse; M.Breeches.visible = !!breeches; M.Boots.visible = !!(boots && belt); M.boot.visible = !!(boots && !belt); M.belt.visible = !!(belt && !boots); R.fore.visible = !!blouse; R.lined = !!(blouse && breeches);
  kit(K, R, { ...w, rolled: !!blouse });
  if (naked) for (const l of [UNDER[w.under] || UNDER.bikini, TOP[w.top], LEGS[w.legs], FEET[w.feet], OVER[w.over], ARMS[w.arms]]) if (l) hide.push(...l(K, F, R, w) || []); wind.uSnake.value = w.feet === 'snakeboots' ? 1 : 0; const cape = isCape(w.over) && !R.tucked, up = cape && R.hood && !R.hat?.visible; for (const l of [up ? null : SMALL[w.head], w.over ? null : SMALL[w.arms], boots && LACED[w.feet]]) if (l) l(K, F, R, w);
  if (cape) { collar(K, up, lin(SHADES[w.over])); R.cape ??= new Cape(R); R.cape.shade(SHADES[w.over]); damp(wind.uDamp); } if (R.cape) { if (!cape) R.cape.on = false; R.cape.mesh.visible = cape; } R.mane.mesh.visible = R.mane.knot.visible = !up;
  // under blouse, breeches and boots there is no skin, except what an open hem might show
  if (blouse) hide.push(p => p.y > 1.02 || arm(p) > -.02 || abs(p.x) > .4); wind.uHem.value = breeches && (!boots || cut) ? .462 : 0; if (breeches) hide.push(p => p.y > (boots && !cut ? .40 : .50) && p.y < .965); if (boots) hide.push(cut ? { f: p => rim(cut, p.z) - p.y, keep: .009 } : p => p.y < .43); wind.uTop.value.set(...(cut || [9, 0, 0])); wind.uTone.value.set(cut?.[3] || '#fff'); if (R.tucked) hide.push(p => p.y < 1.0 && abs(p.x) < .3);
  { const m = R.kit; fit(m, K.shape()); m.visible = K.i.length > 0; }
  { const g = naked ? pare(R, hide) : null; R.flesh.visible = !!g; if (g) fit(R.flesh, g); }
  // one rough hull throws her shadow as long as she wears what it was made from; otherwise every piece throws its own
  let hull = null; R.root.traverse(o => { if (o.userData.shade) hull = o; }); const same = !naked && !R.tucked; if (hull) hull.castShadow = same; for (const m of [M.Shirt, M.Breeches, M.Boots, M.boot, M.belt, R.fore, R.face]) m.castShadow = hull ? !same : true; R.flesh.castShadow = true;
}
/** the look she has while the game loads */
export function first(R, sk, bind) { const K = new Kit(R); kit(K, R, { rolled: 1, neck: 'scarf', belt: 'belt' }); R.kit = K.mesh(kitMat(true), sk, bind); R.kit.name = 'Kit'; R.fore.parent.add(R.kit); }
