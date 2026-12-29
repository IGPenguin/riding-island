// What she wears, drawn on her. Her own skin is one closed shape (assets/rider-skin.glb); what lies close to it is cut out of that same shape and lifted a little,
// so it can never come through. Everything small and everything new is one mesh with one material, however much she puts on.
import * as THREE from 'three';
import { Kit, kit, kitMat, wind } from './dress.js';
import { dyed, tint, soak, soften, force } from './dye.js';
import { Cape, collar, damp, isCape, SHADES } from './cape.js';
import { Skirt, HANG, NX } from './skirt.js';
import { HEADS, BANDS, SHOES, LACED, CUT, rim, hat, falls } from './trim.js';
import { wearBare } from './face.js';
import { rough } from './see.js';
import { casters } from './warm.js';
const V = THREE.Vector3, { min, max, abs, hypot, sin, cos, atan2, PI } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
/** what can be put on her so far. The page (wardrobe.js) offers nothing else */
export const LOOKS = new Set(['bare', 'bikini', 'blouse', 'breeches', 'boots', 'belt', 'hat', 'crown', 'scarf', 'pearls', 'coat', 'pony', 'plait', 'plaits', 'loose', 'bun', 'pixie', 'bob', 'strands', 'slick', 'wavy', 'curly', 'buzz', 'undercut', 'dyehair', 'dye', 'sunhat', 'palmhat', 'tricorn', 'bandana', 'headband', 'feather', 'hairrose', 'hairsun', 'thorncrown', 'flowerband', 'clogs', 'flipflops', 'snakeboots', 'ankleboots', 'lowshoes', ...Object.keys(SHADES), 'tank', 'crop', 'bandtop', 'knotblouse', 'shirt', 'knotshirt', 'fishnet', 'coconutbikini', 'shorts', 'denimshorts', 'jeans', 'leggings', 'shortleggings', 'overall', 'denimjacket', 'dress', 'skirt', 'palmskirt', 'fingergloves', 'woolgloves', 'ropeband', 'leatherband', 'beadband', 'toothband', 'shellband', 'cowhat', 'furcap', 'woolcap', 'fishhat', 'nuthelmet', 'headsash', 'neckbandana', 'neckbandanared', 'neckbandanablack', 'bracers', 'gardengloves', 'spurboots', 'lumbershirt', 'toothnecklace', 'beads', 'stonecord', 'ropebelt', 'widebelt', 'snakebelt', 'sash', 'leatherbikini', 'snakebikini', 'swimsuit', 'furcollar', 'longskirt', 'denimskirt', 'kilt', 'leathershorts', 'kneeshorts', 'linentrousers', 'jumper', 'turtleneck', 'snaketrousers', 'moccasins', 'shellbikini', 'shellnecklace', 'pearlband', 'ridinggloves', 'snakegloves', 'ridingcoat', 'leathervest', 'leatherjacket', 'leathertrousers', 'furvest', 'furcoat', 'furtrousers', 'hidehelm', 'gorget', 'brigandine', 'bamboovest', 'boneguards', 'warbelt', 'hidegreaves', 'ironboots', 'knighthelm', 'mailcoif', 'surcoat', 'knightplate', 'gauntlets', 'knightgreaves', 'sabatons', 'corsaircoat', 'coralbelt', 'palmbelt', 'pouchbelt', 'braidsash', 'silverbelt', 'reefsarong', 'rashguard', 'retrobikini', 'petalwrap', 'sandals', 'espadrilles', 'furboots', 'pirateboots', 'seaglass', 'coralneck', 'linenchoker', 'wovenshawl', 'coralcuffs', 'wovenbands', 'archerguard', 'eyepatch', 'earring', 'plume_tricorn', 'bandolier', 'sailorshirt']);
/** kinds of stuff: the fourth number of a colour, see kitMat() in dress.js */
const METAL = 2, DENIM = 3, SNAKE = 4, FUR = 5, PALM = 6, NET = 7, WOOD = 8, SHELL = 9, JERSEY = 10, LINEN = 11, STRIPES = 12, stuff = (h, kind, k = .92) => [...lin(h).map(q => q * k), kind];

// ---- her skin ----
/** called once by Rider.dress: the skin joins the skeleton, and becomes the last of the shapes everything else is cut from */
export function flesh(R, gltf, sk, bind) {
  let m0; gltf.scene.traverse(o => { if (o.isMesh) m0 = o; }); const g = m0.geometry, C = g.attributes.color, c = new Float32Array(C.count * 3); c.fill(1); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const mat = m0.material; mat.name = 'bare'; mat.vertexColors = true; if (mat.map) mat.map.anisotropy = 4; let hand; R.body.traverse(o => { if (o.isSkinnedMesh && o.material.name === 'skin') hand = o; }); if (hand) { mat.roughness = hand.material.roughness; mat.envMapIntensity = hand.material.envMapIntensity; mat.normalScale?.copy(hand.material.normalScale); } wearBare(mat);
  R.body.traverse(o => { const up = o.isMesh && o.material.name === 'shirt'; if (!o.isMesh || !up && !/breeches|boots/.test(o.material.name)) return; if (!up) o.material.side = THREE.DoubleSide; /* one looks into a waistband from above */ if (o.material.name === 'boots') return;
    const { position: P, skinIndex: J, skinWeight: Q } = o.geometry.attributes, get = ['getX', 'getY', 'getZ', 'getW']; for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = up ? abs(P.getX(i)) < .24 ? ss(1.030, .985, y) : 0 : ss(.868, .938, y); if (!k) continue; const w = blend(get.map(f => [J[f](i), Q[f](i)]).filter(q => q[1] > 0), [[0, 1]], k); J.setXYZW(i, ...[0, 1, 2, 3].map(q => w[q]?.[0] ?? 0)); Q.setXYZW(i, ...[0, 1, 2, 3].map(q => w[q]?.[1] ?? 0)); } }); // seat and hem stay behind waistband and belt, however she bends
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
  let G = R.whole; for (const c of cuts) if (!c.f && !c.near) { const h = G.P.map(c), T = G.T.filter(t => !(h[t[0]] && h[t[1]] && h[t[2]])); G = { ...G, T }; } for (const c of cuts) if (c.deep) { const f = G.P.map(c.f), T = G.T.filter(t => t.some(i => f[i] < c.deep)); G = { ...G, T }; } else if (c.f) G = half(finer(G, c.f, .014, c.len), p => c.keep - c.f(p)); else if (c.near) G = finer(G, c.near, .012, .015); if (!G.T.length) return null;
  const at = new Map(), g = new THREE.BufferGeometry(), I = [], p = [], n = [], u = [], c = [], si = [], sw = []; for (const t of G.T) for (const i of t) { let k = at.get(i); if (k === undefined) { at.set(i, k = at.size); p.push(...G.P[i].toArray()); n.push(...G.N[i].toArray()); u.push(...G.U[i]); c.push(...G.C[i]); const w = settle(G.P[i], G.W[i]); for (let q = 0; q < 4; q++) { si.push(w[q]?.[0] ?? 0); sw.push(w[q]?.[1] ?? 0); } } I.push(k); }
  const F = (a, k) => new THREE.Float32BufferAttribute(a, k); g.setAttribute('position', F(p, 3)); g.setAttribute('normal', F(n, 3)); g.setAttribute('uv', F(u, 2)); g.setAttribute('color', F(c, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', F(sw, 4)); g.setIndex(I); return g;
}
/** blouse and breeches as they were modelled, every place once: what is cut wider than her skin is cut out of these */
function wide(R, name) {
  R.wide ??= {}; if (R.wide[name]) return R.wide[name]; const g = parts(R)[name].geometry, A = g.attributes, I = g.index, n = min(I.count, g.drawRange.count), at = new Map(), of = new Map(), F = { P: [], N: [], W: [], T: [] }, get = ['getX', 'getY', 'getZ', 'getW'], put = i => { let k = of.get(i); if (k !== undefined) return k; const p = new V().fromBufferAttribute(A.position, i), id = p.toArray().map(q => Math.round(q * 1e4)).join(); k = at.get(id); if (k === undefined) { at.set(id, k = F.P.length); F.P.push(p); F.N.push(new V()); F.W.push(get.map(f => [A.skinIndex[f](i), A.skinWeight[f](i)]).filter(w => w[1] > 0)); } of.set(i, k); F.N[k].add(new V().fromBufferAttribute(A.normal, i)); return k; };
  for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map(q => put(I.getX(i + q))); if (t[0] !== t[1] && t[1] !== t[2] && t[2] !== t[0]) F.T.push(t); } for (const q of F.N) q.normalize(); return R.wide[name] = F;
}
/** her skin together with the neck that belongs to her head: what lies round the neck lies on both */
function joined(R) {
  const F = R.form, G = { P: [...F.P], N: [...F.N], W: [...F.W], T: [...F.T] }, g = R.face.geometry, A = g.attributes, I = g.index, n = g.drawRange.count === Infinity ? I.count : g.drawRange.count, at = new Map(), get = ['getX', 'getY', 'getZ', 'getW'], put = i => { let k = at.get(i); if (k === undefined) { at.set(i, k = G.P.length); G.P.push(new V().fromBufferAttribute(A.position, i)); G.N.push(new V().fromBufferAttribute(A.normal, i)); G.W.push(get.map(f => [A.skinIndex[f](i), A.skinWeight[f](i)]).filter(w => w[1] > 0)); } return k; };
  for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map(q => I.getX(i + q)); if (t.every(q => A.position.getY(q) < 1.53 && A.position.getZ(q) > -.14)) G.T.push(t.map(put)); } return G;
}
const blend = (a, b, t) => { const M = new Map(); for (const [k, w] of a) M.set(k, (M.get(k) || 0) + w * (1 - t)); for (const [k, w] of b) M.set(k, (M.get(k) || 0) + w * t); const l = [...M].sort((x, y) => Math.round((y[1] - x[1]) * 1e4) || x[0] - y[0]).slice(0, 4) /* the same four on both sides of a seam, or it opens */, s = l.reduce((x, y) => x + y[1], 0); return l.map(([k, w]) => [k, w / s]); };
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
function cut(K, F0, f, { off, col, len, taut, deep /* a loose piece: her skin stays this far in from the hem */, plain = 0, where = () => 0, hem = .0016, skin = 1, keep = .003 }) {
  const G = half(finer(F0, f, .014, len), f), to = new Map(), X = [], tri = G.T.map(t => t.map(i => { let k = to.get(i); if (k === undefined) { to.set(i, k = X.length); X.push({ p: G.P[i].clone(), n: G.N[i].clone(), w: settle(G.P[i], G.W[i]), d: max(0, G.v[i]) }); } return k; }));
  const nb = X.map(() => new Set()), side = new Map(); for (const [a, b, c] of tri) for (const [i, j] of [[a, b], [b, c], [c, a]]) { nb[i].add(j); nb[j].add(i); side.set(i * 1e5 + j, [i, j]); }
  const rim = [...side.values()].filter(([i, j]) => !side.has(j * 1e5 + i)), edge = new Set(rim.flat()), next = new Map(); for (const [i, j] of rim) { next.set(i, [...(next.get(i) || []), j]); next.set(j, [...(next.get(j) || []), i]); }
  for (let k = 0; k < 5; k++) { const O = new Map([...next.keys()].map(i => [i, X[i].p.clone()])), m = new V(); for (const [i, n] of next) if (n.length === 2 && X[i].d < .005 /* else it is the seam between neck and body, not a hem */) { m.copy(O.get(n[0])).add(O.get(n[1])).multiplyScalar(.5).sub(O.get(i)); X[i].p.addScaledVector(m.addScaledVector(X[i].n, -m.dot(X[i].n)), .5); } } // the edge runs smoothly
  for (const x of X) { x.k = where(x.p); x.q = x.p.clone().addScaledVector(x.n, typeof off === 'function' ? off(x.p, x.d) : off); }
  const even = n => { for (let k = 0; k < n; k++) { const Q = X.map(x => x.q.clone()); X.forEach((x, i) => { const w = x.k * .5; if (w <= 0 || edge.has(i)) return; const m = new V(); for (const j of nb[i]) m.add(Q[j]); x.q.lerp(m.divideScalar(nb[i].size), w); }); } }, lift = least => { const up = new V(); for (const x of X) { const h = up.subVectors(x.q, x.p).dot(x.n), o = least ?? (typeof off === 'function' ? off(x.p, x.d) : off) * .85; if (h < o) x.q.addScaledVector(x.n, o - h); } };
  if (plain) { even(plain); lift(); if (taut) for (let k = 0; k < 3; k++) { even(plain); if (k < 2) lift(); } } // smoothing never takes it into the skin. taut: spanned from hem to hem like a sheet, there is no skin below it
  for (const x of X) x.m = new V(); const u = new V(), w = new V(); for (const [a, b, c] of tri) { u.subVectors(X[b].q, X[a].q).cross(w.subVectors(X[c].q, X[a].q)); X[a].m.add(u); X[b].m.add(u); X[c].m.add(u); }
  for (const x of X) x.m.normalize().lerp(x.n, 1 - min(1, x.k * 1.5)).normalize(); if (taut) for (let k = 0; k < 6; k++) { const Q = X.map(x => x.m.clone()); X.forEach((x, i) => { for (const j of nb[i]) x.m.addScaledVector(Q[j], .8 / nb[i].size); x.m.normalize(); }); } // the light of the skin below, and its own where it was smoothed
  const put = x => K.point(x.q, x.m, col(x.p, x.d), x.w, max(0, x.d)), mid = X.reduce((a, x, i) => x.d > X[a].d ? i : a, 0), id = []; id[mid] = put(X[mid]); /* first a point far from every hem: tint() takes the shade of the piece from it */ X.forEach((x, i) => { if (i !== mid) id[i] = put(x); }); for (const [a, b, c] of tri) K.i.push(id[a], id[b], id[c]);
  if (skin) { const out = new Map(), third = new Map(); if (hem >= .004) { for (const [a, b, c] of tri) for (const [i, j, k] of [[a, b, c], [b, c, a], [c, a, b]]) third.set(i * 1e5 + j, k); for (const [i, j] of rim) { const e = new V().subVectors(X[j].q, X[i].q).cross(X[i].m); if (e.dot(u.subVectors(X[third.get(i * 1e5 + j)].q, X[i].q)) > 0) e.negate(); for (const k of [i, j]) out.set(k, (out.get(k) || new V()).add(e)); } for (const v of out.values()) v.normalize(); } /* a thick hem has a side of its own */ const low = new Map(), lo = i => { let k = low.get(i); if (k === undefined) { const x = X[i]; low.set(i, k = [K.point(x.q, out.get(i) || x.m, col(x.p, 0), x.w, 0), K.point((hem < .004 ? x.p : x.q).clone().addScaledVector(x.n, -hem), out.get(i) || x.m, col(x.p, 0).map((c, q) => q < 3 ? c * .86 : c), x.w, 0)]); } return k; }; for (const [i, j] of rim) { const a = lo(i), b = lo(j); K.i.push(b[0], a[0], a[1], b[0], a[1], b[1]); } }
  return deep ? { f, deep } : { f, keep, len }; // and there her skin is cut away, see pare()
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
/** metres from her elbow towards the hand */
const below = p => (abs(p.x) - .359) * .687 - (p.y - 1.210) * .612 + (p.z + .063) * .391;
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
const nearTo = L => ({ near: p => { let m = 1; for (const e of L) m = min(m, e.p.distanceToSquared(p)); return Math.sqrt(m); } });
function swimsuit(K, F, R, w, c, cd = c) {
  const one = w.top === 'overall' || w.top === 'dress', open = !w.top || w.top === 'fishnet' || w.top === 'overall', low = !w.legs && !one || w.legs === 'skirt' || w.legs === 'palmskirt' || w.top === 'dress', o = { off: p => .0022 + .0014 * calm(p) + .0022 * calm(p) * ss(.95, .90, p.y), col: p => [c[0], c[1], c[2], c[3] + (c[3] === JERSEY ? .4 * drawn(p) : 0)], plain: 7, where: calm }, out = [], S = R.neckForm ??= joined(R), r = .0020, q = (x, y, z) => new V(x, y, z), L = [], tie = (P, n) => { const l = onSkin(S, P, n, r); L.push(...l); cord(K, l, r, cd); };
  if (open) out.push(cut(K, F, one ? p => min(triangles(p), abs(p.x) - .034) : triangles, o)); if (low && !R.tucked) out.push(cut(K, F, slim, { ...o, len: .008, keep: .0012, taut: 1, plain: 12, where: p => ss(0, .006, slim(p)), off: (p, d) => .0014 + .0026 * ss(0, .012, d) }));
  if (open && !w.over && w.top !== 'fishnet') { const N = nearest(S, q(0, 1.474, -.14)), B = nearest(S, q(0, 1.226, -.14)); for (const s of [-1, 1]) { tie([q(s * .0790, 1.330, .085), q(s * .0795, 1.364, .072), q(s * .078, 1.398, .045), q(s * .071, 1.428, .016), q(s * .066, 1.452, -.020), q(s * .062, 1.466, -.058), q(s * .043, 1.474, -.100), N.p.clone()], 26); tie([q(s * .100, 1.2300, .045), q(s * .140, 1.2320, .0), q(s * .150, 1.2310, -.035), q(s * .125, 1.2285, -.090), q(s * .060, 1.2265, -.125), B.p.clone()], 24); }
    if (!one) tie([q(-.028, 1.2310, .10), q(0, 1.2345, .10), q(.028, 1.2310, .10)], 6); bow(K, S, N, q(1, 0, 0), q(0, -1, -.15).normalize(), r * .9, cd, .8, .035); bow(K, S, B, q(1, 0, 0), q(0, -1, 0), r, cd); }
  if (low && !w.legs && !one && !R.tucked) for (const s of [-1, 1]) { const H = nearest(S, q(s * .20, .972, -.012)); tie([q(s * .046, TOPF - .009, .076), q(s * .054, TOPF - .005, .072), q(s * .100, .952, .064), q(s * .145, .964, .055), H.p.clone()], 14); tie([H.p.clone(), q(s * .155, .969, -.075), q(s * .125, .963, -.12), q(s * .086, TOPB - .004, -.13)], 12); bow(K, S, H, q(0, 0, 1), q(0, -1, 0), r, cd, .95, .050); L.push(...[0, .015, .03, .045].map(y => nearest(S, q(s * .20, .972 - y, -.012)))); }
  if (L.length) out.push(nearTo(L)); return out;
}
const CREAM = '#efe6d2', SUIT = (c, cd) => (K, F, R, w) => swimsuit(K, F, R, w, c, cd);
const UNDER = {
  bikini: SUIT(stuff(CREAM, JERSEY)),
  /** in one piece, from the shoulders to the hips */
  swimsuit(K, F, R, w) {
    if (w.top && w.top !== 'fishnet' && w.top !== 'overall') return w.legs || R.tucked ? [] : swimsuit(K, F, R, w, stuff('#2f5d6b', JERSEY)); const c = stuff('#2f5d6b', JERSEY), f = p => { const x = abs(p.x), hole = p.y > 1.255 ? mix(.146, .098, ss(1.255, 1.40, p.y)) - x : max(-arm(p), .19 - x), leg = w.legs || R.tucked ? p.y - .955 : narrow(p) + .24 * ss(.890, .985, p.y) ** 1.3 - x; return min(neck(p, 1.300, 1.165, .080), hole * .9, .2 - x, leg * .9); };
    return [cut(K, F, f, { off: p => .0020 + .0014 * calm(p), col: () => c, len: .010, plain: 10, hem: .0018, where: p => max(calm(p), ss(1.0, .95, p.y), .35 * ss(1.24, 1.18, p.y)) })];
  },
  leatherbikini: SUIT(stuff('#6b4326', 1), stuff('#3f2817', 1)),
  snakebikini: SUIT(stuff('#8a7f55', SNAKE), stuff('#4a3a24', 1)),
  /** two scallops on a cord */
  shellbikini(K, F, R, w) {
    const cloth = stuff('#e8d3c0', JERSEY), rope = stuff('#cdbb98', 1, .9), open = !w.top || w.top === 'fishnet' || w.top === 'overall', out = []; if (open) out.push(cords(K, R, rope, scallops(K, R.neckForm ??= joined(R)), w.top === 'overall'));
    return [...out, ...swimsuit(K, F, R, { ...w, top: 'x' }, cloth, rope)];
  },
  /** two halves of a nut and some cord, the lower part plaited of palm leaf */
  coconutbikini(K, F, R, w) {
    const straw = stuff('#c9b777', PALM, .85), rope = stuff('#8a6c43', 1, .8), open = !w.top || w.top === 'fishnet' || w.top === 'overall', out = []; if (open) out.push(cords(K, R, rope, nuts(K, R.neckForm ??= joined(R)), w.top === 'overall'));
    return [...out, ...swimsuit(K, F, R, { ...w, top: 'x' }, straw, rope)];
  },
  reefsarong: SUIT(stuff('#e6786a', JERSEY), stuff('#38b5aa', JERSEY)),
  petalwrap: SUIT(stuff('#eba6b6', JERSEY), stuff('#f3ead6', LINEN)),
  retrobikini(K, F, R, w) {
    if (w.top && w.top !== 'fishnet' && w.top !== 'overall') return w.legs || R.tucked ? [] : swimsuit(K, F, R, w, stuff('#244568', JERSEY));
    const navy = lin('#244568'), cream = lin('#efe6d2'), f = p => { const x = abs(p.x), hole = p.y > 1.255 ? mix(.146, .098, ss(1.255, 1.40, p.y)) - x : max(-arm(p), .19 - x), leg = w.legs || R.tucked ? p.y - .955 : narrow(p) + .24 * ss(.890, .985, p.y) ** 1.3 - x; return min(neck(p, 1.300, 1.185, .082), hole * .9, .2 - x, leg * .9); };
    return [cut(K, F, f, { off: p => .0020 + .0014 * calm(p), col: p => [...(Math.floor(p.y * 36) % 2 ? cream : navy), JERSEY], len: .010, plain: 10, hem: .0018, where: p => max(calm(p), ss(1.0, .95, p.y), .35 * ss(1.24, 1.18, p.y)) })];
  },
  rashguard(K, F, R, w) {
    const teal = lin('#268284'), dark = lin('#184852');
    if (w.top && w.top !== 'fishnet' && w.top !== 'overall') return w.legs || R.tucked ? [] : swimsuit(K, F, R, w, [...dark, JERSEY]);
    const S = R.neckForm ??= joined(R), f = p => { const leg = w.legs || R.tucked ? p.y - .960 : narrow(p) + .24 * ss(.890, .985, p.y) ** 1.3 - abs(p.x); return min(neck(p, 1.415, 1.435, .082), sleeve(p, .410), leg * .9); };
    return [cut(K, S, f, { off: p => .0024 + .0015 * calm(p), col: p => [...(p.y < 1.00 || arm(p) > .01 ? dark : teal), JERSEY], len: .010, plain: 8, hem: .0022, where: p => max(calm(p), ss(1.0, .95, p.y)) })];
  },
};
/** the shells: half an egg each, a little squashed, with a rim and three cords through it */
function shells(K, S, { cx = .0770, cy = 1.270, high = .0075, edge = .0026, N = 32, size = () => .0430, lift = () => 0, col, lip }) {
  const near = { ...S, T: S.T.filter(t => t.some(i => S.P[i].z > -.02 && abs(S.P[i].y - cy) < .12 && abs(S.P[i].x) < .20)) }, M = 9, holes = {};
  for (const s of [-1, 1]) { const q = nearest(near, new V(s * cx, cy, .13)), n = q.n.clone().lerp(new V(s * .20, 0, 1), .6).normalize(), x = new V(0, 1, 0).cross(n).normalize(), y = new V().crossVectors(n, x), back = n.clone().negate(), W = { w: q.w };
    const down = (a, l) => { const o = q.p.clone().addScaledVector(x, cos(a) * l).addScaledVector(y, sin(a) * l).addScaledVector(n, .10), d = reach(near, o, back, 1); return d > .2 ? -.045 : .10 - d; }; /* how high her skin is there, over the plane through the middle */
    const R0 = Array.from({ length: N }, (_, i) => { const a = i / N * PI * 2, l = size(a, s); return { a, l, h: down(a, l), w: nearest(near, q.p.clone().addScaledVector(x, cos(a) * l).addScaledVector(y, sin(a) * l).addScaledVector(n, down(a, l))).w, k: Array.from({ length: M + 1 }, (_, j) => down(a, l * j / M)) }; });
    for (let t = 0; t < 3; t++) { const H = R0.map(r => r.h); R0.forEach((r, i) => { r.h = max(r.h - .001, (H[(i + 1) % N] + H[(i + N - 1) % N] + 2 * H[i]) / 4); }); }
    const at = (i, v, e = 0) => { const r = R0[i % N], l = r.l * v, f = Math.sqrt(max(0, 1 - v * v)), h = max(mix(r.h + edge, high, f ** .92), (r.k[Math.round(v * M)] ?? 0) + .0035) + lift(r.a, v, s); W.w = blend(q.w, r.w, v * v); return q.p.clone().addScaledVector(x, cos(r.a) * (l + e)).addScaledVector(y, sin(r.a) * (l + e)).addScaledVector(n, h); };
    K.sheet(N, M, (u, v) => at(Math.round(u * N), 1 - v).toArray(), (u, v) => col(u * PI * 2, 1 - v, s), () => W.w, true); // from the rim to the middle
    K.sheet(N, 2, (u, v) => { const k = Math.round(v * 2); return at(Math.round(u * N), 1, [0, .0012, -.0030][k]).addScaledVector(n, [0, -edge * .5, -edge - .0025][k]).toArray(); }, lip, () => W.w, true);
    for (const [k, a] of [['top', PI / 2 - s * .10], ['out', s > 0 ? -.14 : PI + .14], ['in', s > 0 ? PI + .22 : -.22]]) { const i = Math.round(((a / PI / 2) % 1 + 1) % 1 * N) % N, go = (v, h) => { const p = at(i, v).addScaledVector(n, h); return { p, n, w: W.w }; }; holes[k + s] = [go(.80, .0002), go(.86, .0022), go(.94, .0028), go(1.02, .0024)]; } }
  return holes;
}
/** a cord that comes out of a hole near the rim of a shell, held there by a knot, and goes on along L */
function threaded(K, H, L, r, cd) { const h = H[0], x = new V(0, 1, 0).cross(h.n).normalize(), y = new V().crossVectors(h.n, x), dark = cd.map((q, i) => i < 3 ? q * .16 : q); K.sheet(9, 1, (u, v) => { const a = u * PI * 2; return h.p.clone().addScaledVector(x, cos(a) * r * 2.1 * v).addScaledVector(y, sin(a) * r * 2.1 * v).addScaledVector(h.n, .0004).toArray(); }, dark, () => h.w, true); K.sheet(8, 5, (u, v) => { const t = u * PI * 2, e = v * PI; return h.p.clone().addScaledVector(x, cos(t) * sin(e) * r * 1.55).addScaledVector(y, sin(t) * sin(e) * r * 1.55).addScaledVector(h.n, .0012 + cos(e) * r * 1.2).toArray(); }, cd, () => h.w, true); cord(K, [...H, ...L], r, cd); }
/** halves of a coconut */
const NUT = stuff('#6a4527', SHELL, .8), nuts = (K, S) => shells(K, S, { size: (a, s) => .0430 * (1 + .022 * sin(a * 3 + s)), col: (a, v) => [...NUT.slice(0, 3).map(c => c * (1.16 - .30 * v)), SHELL], lip: stuff('#c7a878', SHELL, .8) });
/** scallops: ribs that spread from the hinge below */
const fan = (a, v) => atan2(cos(a) * v, sin(a) * v + 1.02), rib = (a, v) => cos(fan(a, v) * 24), scallops = (K, S) => shells(K, S, { N: 64, size: a => .0425 * (1 + .022 * rib(a, 1) * ss(-.7, .2, sin(a)) + .03 * sin(a)), lift: (a, v) => .0013 * rib(a, v) * ss(.25, .7, hypot(cos(a) * v, sin(a) * v + 1.02)), col: (a, v) => { const d = hypot(cos(a) * v, sin(a) * v + 1), k = (.90 + .13 * rib(a, v)) * (.93 + .07 * cos(d * 17)); return [mix(.62, .86, d / 2) * k, mix(.29, .62, d / 2) * k, mix(.20, .48, d / 2) * k, SHELL]; }, lip: stuff('#f3dcc8', SHELL) });
/** what hangs on a cord round her neck: over whatever she wears on top */
function necklace(K, R, over, id) {
  const S = over ? outer(R) : R.neckForm ??= joined(R), rr = id === 'stonecord' ? .0019 : .0013, L = onSkin(S, [[0, 1.462, -.135], [.050, 1.462, -.095], [.068, 1.452, -.045], [.070, 1.432, .000], [.058, 1.402, .045], [.030, 1.372, .078], [0, 1.360, .088], [-.030, 1.372, .078], [-.058, 1.402, .045], [-.070, 1.432, .000], [-.068, 1.452, -.045], [-.050, 1.462, -.095], [0, 1.462, -.135]].map(q => new V(...q)), 72, rr); cord(K, L, rr, id === 'stonecord' ? stuff('#4a2f1c', 1) : stuff('#b99f74', 1));
  const at = q => { const n = q.n, y = new V(0, -1, 0).addScaledVector(n, n.y).normalize(); return [n, y, new V().crossVectors(y, n)]; }, egg = (q, a, b, c, lift, col, down = 0) => { const [n, y, x] = at(q); K.sheet(12, 8, (u, t) => { const g = u * PI * 2, e = t * PI; return q.p.clone().addScaledVector(x, cos(g) * sin(e) * a).addScaledVector(n, sin(g) * sin(e) * c + lift).addScaledVector(y, down - cos(e) * b).toArray(); }, col, () => q.w, true); };
  if (id === 'beads') { const cs = ['#8a5a34', '#5c3a22', '#b98552'].map(h => stuff(h, WOOD)); for (let i = 3; i <= 69; i += 2) { const r = .0046 + .0012 * ss(20, 36, 36 - abs(i - 36) + 0) + .0004 * sin(i * 2.3); egg(L[i], r, r * .94, r, r * .55, cs[(i >> 1) % 7 === 3 ? 2 : (i >> 1) % 2]); } return; }
  if (id === 'stonecord') { const g = lin('#8f948f'); for (const s of [-1, 1]) egg(L[36 + s], .0024, .0024, .0024, .002, stuff('#4a2f1c', 1)); egg(L[36], .0118, .0150, .0062, .0062, (u, v) => { const k = .82 + .20 * sin(u * 17 + v * 9), w = ss(.05, .02, abs(v - .56 - .05 * sin(u * 6.3))); return [mix(g[0] * k, .72, w), mix(g[1] * k, .70, w), mix(g[2] * k, .64, w), SHELL]; }, .013); return; }
  if (id === 'seaglass') { const g = lin('#54e4d2'); for (const s of [-1, 1]) egg(L[36 + s], .0026, .0026, .0026, .002, stuff('#e6d6bc', SHELL)); egg(L[36], .0112, .0165, .0058, .0064, (u, v) => { const k = .88 + .18 * sin(u * 11 + v * 7); return [g[0] * k, g[1] * k, g[2] * k, SHELL]; }, .014); return; }
  if (id === 'coralneck') { const cs = ['#d95748', '#eb7a64', '#f2dfd0'].map(h => stuff(h, SHELL)); for (let i = 4; i <= 68; i += 2) { const r = .0048 + .0016 * ss(18, 36, 36 - abs(i - 36)); egg(L[i], r, r * 1.05, r, r * .55, cs[(i >> 1) % 5 === 2 ? 2 : (i >> 1) % 2]); } return; }
  if (id === 'linenchoker') {
    const chL = onSkin(S, [[0, 1.472, -.125], [.050, 1.470, -.085], [.064, 1.464, -.040], [.062, 1.454, .005], [.040, 1.444, .042], [0, 1.438, .056], [-.040, 1.444, .042], [-.062, 1.454, .005], [-.064, 1.464, -.040], [-.050, 1.470, -.085], [0, 1.472, -.125]].map(q => new V(...q)), 56, .0025);
    for (const dy of [-.003, .003]) cord(K, chL.map(q => ({ ...q, p: q.p.clone().add(new V(0, dy, 0)) })), .0034, stuff('#d8cdb6', LINEN), 6);
    egg(chL[28], .0055, .0055, .0040, .0042, BRASS);
    return;
  }
  if (id === 'toothnecklace') { for (let i = -4; i <= 4; i++) { const q = L[36 + i * 2 + Math.sign(i)], [n, y, x] = at(q), l = .0310 - .0030 * abs(i), c = lin(i % 2 ? '#efe6cf' : '#e3d5b4'); K.sheet(8, 7, (u, t) => { const g = u * PI * 2, r = .0043 * (1 - t) ** .75 * (t < .05 ? .8 : 1); return q.p.clone().addScaledVector(x, cos(g) * r + .004 * t * t * (i < 0 ? 1 : -1)).addScaledVector(n, sin(g) * r + .0032 + .0055 * sin(t * 2.2)).addScaledVector(y, l * t - .001).toArray(); }, (u, t) => { const k = 1 - .45 * ss(.22, .0, t); return [c[0] * k, c[1] * k, c[2] * k * (1 - .1 * t), SHELL]; }, () => q.w, true); egg(q, .0034, .0022, .0034, .0032, stuff('#6b4a2c', 1)); } return; }
  const cs = ['#f3dcc4', '#e8b79c', '#f7efe2', '#d99a82'].map(h => lin(h)); for (let i = -4; i <= 4; i++) { const q = L[36 + i * 3], r = .0125 - .0011 * abs(i), n = q.n, y = new V(0, -1, 0).addScaledVector(n, n.y).normalize(), x = new V().crossVectors(y, n), c = cs[(i + 8) % 4]; for (const o of [0, 1]) K.sheet(14, 5, (u, t) => { const a = (u - .5) * 2.5, l = r * 1.25 * t * (1 + .04 * cos(a * 14)), z = .0022 + (o ? 0 : .0042 * sin(PI * min(1, t * .92 + .04)) + .0005 * cos(a * 14) * t); return q.p.clone().addScaledVector(x, sin(o ? -a : a) * l).addScaledVector(y, cos(a) * l - .001).addScaledVector(n, z).toArray(); }, (u, t) => { const k = (.86 + .16 * cos((u - .5) * 35)) * (.8 + .2 * t); return [c[0] * k, c[1] * k, c[2] * k, SHELL]; }, () => q.w); }
}
/** a square cloth, folded over and tied behind: a roll round the neck, a corner down on her chest */
const KERCHIEF = { neckbandana: '#2b4a78', neckbandanared: '#a3241d', neckbandanablack: '#1d1c1f' };
function neckbandana(K, R, over, hue) {
  const S = over ? outer(R) : R.neckForm ??= joined(R), c = stuff(hue, 14, 1), pale = [...lin('#d8d2bf'), LINEN], top = a => { const s = sin(a), f = .5 + .5 * cos(a); return new V(s * mix(.060, .074, abs(s)), mix(1.476, 1.418, f ** 1.3), mix(-.125, .034, f)); }, h = over ? .006 : .004;
  const L = Array.from({ length: 49 }, (_, i) => { const q = nearest(S, top(i / 48 * PI * 2 - PI)); q.p.addScaledVector(q.n, .0035 + h * .5); return q; }); for (let k = 0; k < 6; k++) { const O = L.map(q => q.p.clone()); for (let i = 0; i < 49; i++) L[i].p.lerp(O[(i + 1) % 48].clone().add(O[(i + 47) % 48]).multiplyScalar(.5), .5); } L[48].p.copy(L[0].p); for (const [dy, r, f] of [[.0045, .0062, 1], [-.0040, .0066, 2.3], [.0005, .0070, 4]]) cord(K, L.map((q, i) => ({ ...q, p: q.p.clone().add(new V(0, dy + .0022 * sin(i / 48 * PI * 2 * 3 + f), 0)).addScaledVector(q.n, .0012 * cos(i / 48 * PI * 2 * 5 + f)) })), r, dy > .004 ? c.map((v, k) => k < 3 ? v * .82 : v) : c, 7); /* three folds that wind round each other */
  const G = []; for (let j = 0; j <= 12; j++) { const row = []; for (let i = 0; i <= 24; i++) { const u = i / 12 - 1, t = j / 12, w = 1 - t * .97, p = top(u * w * 1.75); p.y -= .150 * t * (1 - .15 * u * u); p.z += .05 * t; p.x *= 1 - .12 * t; const q = nearest(S, p); q.p.addScaledVector(q.n, h + .0045 * (1 - t) + .0028 * sin(u * 7 + t * 5) * (1 - t * .6) + .0022 * cos(u * 15 - t * 3)); row.push(q); } G.push(row); } for (let k = 0; k < 4; k++) for (let j = 1; j < 12; j++) for (let i = 1; i < 24; i++) G[j][i].p.lerp(G[j][i - 1].p.clone().add(G[j][i + 1].p).add(G[j - 1][i].p).add(G[j + 1][i].p).multiplyScalar(.25), .4);
  for (const [j, row] of G.entries()) for (const q of row) { const g = nearest(S, q.p), least = h + (over ? .0095 * (1 - j / 12) + .003 : .0015), d = q.p.clone().sub(g.p).dot(g.n); q.n = g.n; q.w = g.w; if (d < least) q.p.addScaledVector(g.n, least - d); } /* never into the collar below it */
  let W = null; for (const o of [0, 1]) K.sheet(24, 12, (u, v) => { const q = G[Math.round(v * 12)][Math.round((o ? 1 - u : u) * 24)]; W = q.w; return q.p.clone().addScaledVector(q.n, -o * .0014).toArray(); }, (u, v) => { return min(u, 1 - u) < .05 ? pale : c; }, () => W);
  const q = L[0]; K.sheet(10, 6, (u, v) => { const g = u * PI * 2, e = v * PI; return q.p.clone().add(new V(cos(g) * sin(e) * .017, cos(e) * .014, sin(g) * sin(e) * .013)).toArray(); }, c, () => q.w, true); for (const s of [-1, 1]) hang(K, { ...q, p: q.p.clone().add(new V(s * .006, -.004, 0)) }, s * .030, .062, .026, c, .004);
}
/** articulated iron plates over her tall boots: toe-caps & heel guards for ironboots, full sabatons + shin-plates for sabatons */
function bootPlates(K, R, full) {
  const G = wide(R, 'Boots'), steel = [...lin(full ? '#7c8288' : '#4a4e54'), METAL], trim = [...lin(full ? '#5a5f64' : '#32353a'), METAL];
  for (const s of [-1, 1]) {
    const S = s > 0 ? 'Left' : 'Right', ft = K.bone(S + 'Foot'), tb = K.bone(S + 'ToeBase'), lg = K.bone(S + 'Leg');
    const near = { ...G, T: G.T.filter(t => t.every(i => G.P[i].x * s > 0)) };
    const wtFoot = p => { const t = ss(.045, .085, p[2]); return [[ft, 1 - t], [tb, t]]; };
    const wtLeg = () => [[lg, 1]];
    // iron toe-cap & instep lames over the front of the boot
    const zMin = full ? -.035 : .038, zMax = .148, nz = full ? 10 : 5, nu = 16;
    const pts = [];
    for (let j = 0; j <= nz; j++) {
      const v = j / nz, z = mix(zMin, zMax, v), row = [];
      for (let i = 0; i <= nu; i++) {
        const u = i / nu, a = (u - .5) * PI * .92, dx = sin(a), dy = cos(a);
        const o = new V(s * .136, .016, z), d = new V(s * dx, max(.06, dy), v * .22).normalize();
        const r = reach(near, o, d);
        const lame = full ? .0038 + .0018 * ((j % 2) ? 1 : .35) : .0042;
        const p = r > .005 ? o.clone().addScaledVector(d, r + lame) : new V(s * (.136 + dx * .042), .024 + dy * .036, z);
        row.push([p.x, max(.014, p.y), p.z]);
      }
      pts.push(row);
    }
    K.sheet(nu, nz, (u, v) => pts[Math.round(v * nz)][Math.round(u * nu)], (u, v) => full && (Math.round(v * nz) % 2 === 0) ? trim : steel, wtFoot);
    // iron heel cup
    const hPts = [];
    for (let j = 0; j <= 4; j++) {
      const y = mix(.024, .092, j / 4), row = [];
      for (let i = 0; i <= 10; i++) {
        const a = (i / 10 - .5) * 2.1, o = new V(s * .132, y, -.040), d = new V(s * sin(a), 0, -cos(a));
        const r = reach(near, o, d) || .048;
        row.push([o.x + d.x * (r + .0045), y, o.z + d.z * (r + .0045)]);
      }
      hPts.push(row);
    }
    K.sheet(10, 4, (u, v) => hPts[Math.round(v * 4)][Math.round(u * 10)], trim, () => [[ft, 1]]);
    // steel shin plate & upper cuff band on the boot shaft
    const shY0 = full ? .115 : .365, shY1 = full ? .440 : .420, ny = full ? 8 : 3, shPts = [];
    for (let j = 0; j <= ny; j++) {
      const y = mix(shY0, shY1, j / ny), row = [];
      const span = full ? 1.85 : 2.95;
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14 - .5) * span, o = new V(s * .126, y, -.048), d = new V(s * sin(a), 0, cos(a));
        const r = reach(near, o, d) || .058;
        const ridge = full ? .0042 * (1 - abs(i / 14 - .5) * 1.4) : 0;
        row.push([o.x + d.x * (r + .0046 + ridge), y, o.z + d.z * (r + .0046 + ridge)]);
      }
      shPts.push(row);
    }
    K.sheet(14, ny, (u, v) => shPts[Math.round(v * ny)][Math.round(u * 14)], (u, v) => (v < .12 || v > .88) ? trim : steel, wtLeg);
  }
}
/** neck armor: sculpted leather gorget or steel-grey chainmail coif */
function neckGuard(K, R, over, id) {
  const S = over ? outer(R) : R.neckForm ??= joined(R);
  if (id === 'gorget') {
    const lea = stuff('#5e3820', 1), rimC = stuff('#3c2212', 1);
    const f = p => {
      const fr = ss(-.07, .02, p.z), hi = mix(1.472, 1.452, fr), lo = mix(1.388, 1.328, fr) + .045 * ss(.06, .14, abs(p.x));
      return min(hi - p.y, p.y - lo, .135 - abs(p.x));
    };
    cut(K, S, f, { off: p => (over ? .0055 : .0045) + .003 * ss(1.44, 1.35, p.y), col: (p, d) => d < .012 ? rimC : lea, len: .009, plain: 5, hem: .0045, where: () => .4, skin: 0 });
    for (const s of [-1, 1]) {
      const q = nearest(S, new V(s * .068, 1.392, .12)), x = new V(0, 1, 0).cross(q.n).normalize(), y = new V().crossVectors(q.n, x);
      K.sheet(8, 2, (u, v) => { const a = u * PI * 2, rr = .0052 * (1 - v); return q.p.clone().addScaledVector(x, cos(a) * rr).addScaledVector(y, sin(a) * rr).addScaledVector(q.n, (over ? .0095 : .008) + .0025 * sin(v * PI)).toArray(); }, BRASS, () => q.w, true);
    }
    return;
  }
  // mailcoif: iron chainmail collar and scalloped mantle draping onto shoulders
  const mail = lin('#868d94'), dark = lin('#4c5156');
  const f = p => {
    const fr = ss(-.08, .02, p.z), hi = mix(1.496, 1.466, fr), wave = .012 * cos(atan2(p.x, p.z + .04) * 9), lo = mix(1.345, 1.305, fr) + .035 * ss(.08, .17, abs(p.x)) + wave;
    return min(hi - p.y, p.y - lo, .175 - abs(p.x));
  };
  cut(K, S, f, { off: p => (over ? .0065 : .0050) + .0025 * ss(1.46, 1.32, p.y), col: p => { const r = .5 + .5 * sin(p.x * 320 + p.y * 280) * cos(p.z * 320 - p.y * 240); return [mix(dark[0], mail[0], .55 + .45 * r), mix(dark[1], mail[1], .55 + .45 * r), mix(dark[2], mail[2], .55 + .45 * r), METAL]; }, len: .009, plain: 4, hem: .0035, where: () => .35, skin: 0 });
}
/** articulated forged iron shoulder pauldrons for the knight's cuirass */
function pauldrons(K, R, col, trim) {
  const O = outer(R);
  for (const s of [-1, 1]) {
    for (const [t0, t1, lift] of [[-.04, .09, .016], [.06, .16, .012]]) {
      const f = p => min(p.x * s - .118, .255 - p.x * s, along(p) - t0, t1 - along(p), p.y - 1.245, 1.465 - p.y);
      cut(K, O, f, { off: p => lift + .006 * sin(PI * clamp01((along(p) - t0) / (t1 - t0))), col: (p, d) => d < .011 ? trim : col(p, d), len: .010, plain: 5, hem: .0045, where: () => .5, skin: 0 });
    }
  }
}
const clamp01 = x => min(1, max(0, x));
/** spurs with a wheel of shell, on a strap round each boot */
function spurs(K, R) {
  const G = wide(R, 'Boots'), lea = stuff('#3a2415', 1), pale = stuff('#f0dcc2', SHELL);
  for (const s of [-1, 1]) { const b = [[K.bone(s > 0 ? 'LeftFoot' : 'RightFoot'), 1]], wt = () => b, near = { ...G, T: G.T.filter(t => t.every(i => G.P[i].x * s > 0) && t.some(i => G.P[i].y > .03 && G.P[i].y < .16)) }, P = near.T.flat().map(i => G.P[i]).filter(p => p.y > .06 && p.y < .11 && p.z < 0), cx = P.reduce((a, p) => a + p.x, 0) / P.length, cz = P.reduce((a, p) => a + p.z, 0) / P.length;
    const at = (a, off, y) => { const d = new V(sin(a), 0, -cos(a)), o = new V(cx, y, cz); return { p: o.addScaledVector(d, reach(near, o, d) + off), n: d, w: b }; }, high = a => .074 + .034 * ss(.9, 2.6, abs(a)); for (const e of [-.0045, .0045]) cord(K, Array.from({ length: 41 }, (_, i) => { const a = i / 40 * PI * 2 - PI; return at(a, .0022, high(a) + e); }), .0040, lea, 5);
    cord(K, Array.from({ length: 21 }, (_, i) => { const a = (i / 20 * 2 - 1) * 1.7; return at(a, .0062, high(a)); }), .0040, pale, 6); const q = at(0, .006, high(0)), z = q.n, o = q.p.clone().addScaledVector(z, .034).add(new V(0, .004, 0)); cord(K, [0, .3, .6, 1].map(t => ({ p: q.p.clone().lerp(o, t), n: new V(0, 1, 0), w: b })), .0036, pale, 6);
    for (const f of [-1, 1]) K.sheet(32, 2, (u, v) => { const g = u * PI * 2 * f, r = v * (.0125 + .0045 * cos(g * 8)); return o.clone().add(new V(f * .0016 * (1.6 - v), sin(g) * r, cos(g) * r)).toArray(); }, pale, wt); }
}
/** belts of her own making, over whatever trousers she wears */
let WAIST = null; /* her modelled breeches, if she wears those */
const round = (R, y, off, n = 64) => { const F = R.form, by = G => ({ ...G, T: G.T.filter(t => t.some(i => abs(G.P[i].x) < .24 && abs(G.P[i].y - y) < .10)) }), near = by(F), B = WAIST && by(WAIST), far = (o, d) => max(reach(near, o, d), B ? reach(B, o, d) - .0125 : 0); let r = Array.from({ length: n }, (_, i) => far(new V(0, y, -.018), new V(sin(i / n * PI * 2), 0, cos(i / n * PI * 2)))); for (let k = 0; k < 2; k++) r = r.map((x, i) => max(x, (r[(i + 1) % n] + r[(i + n - 1) % n] + 2 * x) / 4)); return a => { const k = ((a / PI / 2 % 1 + 1) % 1) * n, i = Math.floor(k) % n, d = new V(sin(a), 0, cos(a)), p = new V(0, y, -.018).addScaledVector(d, mix(r[i], r[(i + 1) % n], k - Math.floor(k)) + off); return { p, n: d, w: nearest(near, p).w }; }; };
function buckle(K, R, a, y, w, h, off, col) { const q = round(R, y, off)(a), x = new V(0, 1, 0).cross(q.n).normalize(), up = new V(0, 1, 0); K.sheet(24, 6, (u, v) => { const g = u * PI * 2, c = cos(g), s = sin(g), k = (abs(c) ** 5 + abs(s) ** 5) ** -.2, t = v * PI * 2; return q.p.clone().addScaledVector(x, c * k * (w + cos(t) * .0026)).addScaledVector(up, s * k * (h + cos(t) * .0026)).addScaledVector(q.n, sin(t) * .0026).toArray(); }, col, () => q.w, true); K.sheet(6, 4, (u, v) => { const g = u * PI * 2; return q.p.clone().addScaledVector(x, (v * 2 - 1) * w).addScaledVector(up, cos(g) * .0016).addScaledVector(q.n, .003 + sin(g) * .0016).toArray(); }, col, () => q.w, true); }
/** an end that hangs down from a knot: as wide as w, or a cord */
const hang = (K, q, dx, len, w, c, out = .004) => { const x = new V(0, 1, 0).cross(q.n).normalize(); for (const o of [0, 1]) K.sheet(4, 6, (u, v) => q.p.clone().addScaledVector(x, dx * v + (o ? -1 : 1) * (u - .5) * w * (.75 + .5 * v)).add(new V(0, -len * v, 0)).addScaledVector(q.n, out + .006 * sin(v * 2.6) + .0025 * cos(u * 9 + v * 3) - o * .0012).toArray(), c, () => q.w); };
/** a flat belt: h is half its height */
const girdle = (K, R, y, h, off, c) => { const f = round(R, y, 0), W = { w: null }, P = [[-1, -.35], [-.92, .8], [-.4, 1], [.4, 1], [.92, .8], [1, -.35]]; K.sheet(64, 5, (u, v) => { const [a, e] = P[Math.round(v * 5)], q = f(u * PI * 2); W.w = q.w; return q.p.addScaledVector(q.n, off * max(0, e) - (e < 0 ? .002 : 0)).add(new V(0, a * h, 0)).toArray(); }, c, () => W.w, true); };
const BRASS = [...lin('#b8924c'), METAL], BELTS = {
  ropebelt(K, R) { const c = stuff('#b09468', PALM), n = 150, f = round(R, .962, .019), L = Array.from({ length: n + 1 }, (_, i) => { const a = .32 + i / n * PI * 6, q = f(a); q.p.y += -.0095 + .019 * i / n + .0008 * sin(i * 1.7); return q; }); cord(K, L, .0050, c, 6); const q = f(.32); q.p.addScaledVector(q.n, .005); K.sheet(12, 8, (u, v) => { const g = u * PI * 2, e = v * PI, x = new V(0, 1, 0).cross(q.n).normalize(); return q.p.clone().addScaledVector(x, cos(g) * sin(e) * .013).addScaledVector(q.n, sin(g) * sin(e) * .010).add(new V(0, cos(e) * .015, 0)).toArray(); }, c, () => q.w, true); for (const [dx, len] of [[.018, .105], [-.012, .080]]) { const x = new V(0, 1, 0).cross(q.n).normalize(); cord(K, Array.from({ length: 12 }, (_, i) => { const t = i / 11; return { p: q.p.clone().addScaledVector(x, dx * t).add(new V(0, -len * t, 0)).addScaledVector(q.n, .004 + .004 * sin(t * 3)), n: q.n, w: q.w }; }), .0046, c, 6); } },
  widebelt(K, R) { const c = stuff('#5a3620', 1); girdle(K, R, .962, .0265, .0185, c); for (const y of [.950, .974]) buckle(K, R, 0, y, .017, .0085, .0215, BRASS); },
  warbelt(K, R) {
    const c = stuff('#462918', 1), stud = [...lin('#9aa0a6'), METAL], f = round(R, .962, .0215);
    girdle(K, R, .962, .029, .020, c); buckle(K, R, 0, .962, .025, .022, .024, BRASS);
    for (let i = 1; i < 12; i++) {
      const q = f(i / 12 * PI * 2), x = new V(0, 1, 0).cross(q.n).normalize(), up = new V(0, 1, 0);
      K.sheet(8, 2, (u, v) => { const g = u * PI * 2, rr = .0068 * (1 - v); return q.p.clone().addScaledVector(x, cos(g) * rr).addScaledVector(up, sin(g) * rr).addScaledVector(q.n, .0035 * sin(v * PI)).toArray(); }, i % 2 ? stud : BRASS, () => q.w, true);
    }
  },
  snakebelt(K, R) { girdle(K, R, .963, .0165, .0180, stuff('#8a7f55', SNAKE)); buckle(K, R, 0, .963, .021, .0165, .0210, [...lin('#9a9890'), METAL]); },
  sash(K, R) { const c = stuff('#a5432f', LINEN), d = c.map((q, i) => i < 3 ? q * .86 : q); girdle(K, R, .974, .014, .0205, c); girdle(K, R, .952, .014, .0190, d); const q = round(R, .962, .020)(.85); K.sheet(12, 8, (u, v) => { const g = u * PI * 2, e = v * PI, x = new V(0, 1, 0).cross(q.n).normalize(); return q.p.clone().addScaledVector(x, cos(g) * sin(e) * .018).addScaledVector(q.n, sin(g) * sin(e) * .011).add(new V(0, cos(e) * .020, 0)).toArray(); }, c, () => q.w, true); hang(K, q, .020, .150, .044, c); hang(K, q, -.012, .115, .040, d, .001); },
  coralbelt(K, R) {
    const c = stuff('#c8b48e', PALM), coral = stuff('#e87864', SHELL), pearl = stuff('#f7efe2', SHELL), f = round(R, .962, .021);
    girdle(K, R, .962, .016, .0185, c);
    for (let i = 0; i < 16; i++) {
      const q = f(i / 16 * PI * 2), x = new V(0, 1, 0).cross(q.n).normalize(), up = new V(0, 1, 0), r = i % 2 ? .0080 : .0062;
      K.sheet(10, 4, (u, v) => { const g = u * PI * 2, e = v * PI; return q.p.clone().addScaledVector(x, cos(g) * sin(e) * r).addScaledVector(up, cos(e) * r).addScaledVector(q.n, sin(g) * sin(e) * .005 + .002).toArray(); }, i % 2 ? coral : pearl, () => q.w, true);
    }
  },
  palmbelt(K, R) {
    const a = stuff('#cbbd74', PALM), b = stuff('#9c944c', PALM);
    girdle(K, R, .962, .018, .0182, (u, v) => Math.floor(u * 28 + v * 4) % 2 ? a : b);
    buckle(K, R, 0, .962, .020, .016, .021, stuff('#785230', WOOD));
  },
  pouchbelt(K, R) {
    const lea = stuff('#764928', 1), dark = stuff('#4c2d17', 1);
    girdle(K, R, .962, .019, .0188, lea); buckle(K, R, 0, .962, .021, .017, .0218, BRASS);
    for (const ang of [1.25, -1.25]) {
      const q = round(R, .942, .022)(ang), x = new V(0, 1, 0).cross(q.n).normalize(), up = new V(0, 1, 0);
      K.sheet(12, 8, (u, v) => { const g = u * PI * 2, e = v * PI; return q.p.clone().addScaledVector(x, cos(g) * sin(e) * .034).addScaledVector(up, -0.028 + cos(e) * .042).addScaledVector(q.n, .012 + sin(g) * sin(e) * .018).toArray(); }, (u, v) => v < .34 ? dark : lea, () => q.w, true);
    }
  },
  braidsash(K, R) {
    const c = stuff('#2d5488', LINEN), d = stuff('#1f3c64', LINEN);
    girdle(K, R, .974, .014, .0205, c); girdle(K, R, .952, .014, .0190, d);
    const q = round(R, .962, .020)(-.85);
    K.sheet(12, 8, (u, v) => { const g = u * PI * 2, e = v * PI, x = new V(0, 1, 0).cross(q.n).normalize(); return q.p.clone().addScaledVector(x, cos(g) * sin(e) * .018).addScaledVector(q.n, sin(g) * sin(e) * .011).add(new V(0, cos(e) * .020, 0)).toArray(); }, c, () => q.w, true);
    hang(K, q, -.022, .165, .042, c); hang(K, q, .012, .125, .038, d, .001);
  },
  silverbelt(K, R) {
    const lea = stuff('#382419', 1), silv = [...lin('#d4dce2'), METAL];
    girdle(K, R, .962, .018, .0186, lea);
    buckle(K, R, 0, .962, .024, .018, .022, silv);
  },
};
/** a broad strap from her left shoulder to the right hip: one flat cut through her, so it closes behind. With cartridges, a pouch and a buckle. under: a coat hides the back of it */
function bandolier(K, R, o, under) {
  const S = o ? outer(R) : R.neckForm ??= joined(R), lea = stuff('#4a2a17', 1), dark = stuff('#2a170d', 1), lift = o ? .0075 : .0045, mid = x => 1.300 + 1.62 * x, off = p => (p.y - mid(p.x)) / 1.904;
  cut(K, S, p => min(.0235 - abs(off(p)), .012 - arm(p), under ? p.z + .01 : 1), { off: () => lift, col: (p, d) => d < .0045 ? dark : lea, len: .008, plain: 6, where: () => .7, hem: .0045 });
  const at = (x, z, h) => { const q = nearest(S, new V(x, mid(x), z)); return { ...q, p: q.p.clone().addScaledVector(q.n, lift + h) }; }, up = new V(.525, .851, 0), frame = q => { const y = up.clone().addScaledVector(q.n, -up.dot(q.n)).normalize(); return [new V().crossVectors(y, q.n), y]; };
  for (let i = 0; i < 9; i++) { const q = at(.066 - i * .0152, .2, .0035), [x, y] = frame(q); K.sheet(8, 6, (u, v) => { const a = u * PI * 2, r = v === 1 ? .0008 : .0046 * (v > .8 ? .72 : 1); return q.p.clone().addScaledVector(x, (v - .5) * .036).addScaledVector(y, cos(a) * r).addScaledVector(q.n, sin(a) * r).toArray(); }, (u, v) => v > .32 ? BRASS : dark, () => q.w, true); }
  { const q = at(-.098, .2, .002), [x, y] = frame(q); K.sheet(14, 7, (u, v) => { const a = u * PI * 2, e = v * PI, sq = t => Math.sign(t) * abs(t) ** .55; return q.p.clone().addScaledVector(x, sq(cos(a)) * sq(sin(e)) * .030).addScaledVector(y, sq(sin(a)) * sq(sin(e)) * .027).addScaledVector(q.n, .010 - cos(e) * .011).toArray(); }, lea, () => q.w, true);
    K.sheet(8, 4, (u, v) => q.p.clone().addScaledVector(x, (u - .5) * .064 * (1 - .15 * v)).addScaledVector(y, .028 - v * .034).addScaledVector(q.n, .0215 + .0025 * sin(v * PI) - .012 * (1 - v) ** 3).toArray(), dark, () => q.w); const b = q.p.clone().addScaledVector(q.n, .0245).addScaledVector(y, -.001); K.sheet(8, 3, (u, v) => { const a = u * PI * 2, r = .0042 * (1 - v); return b.clone().addScaledVector(x, cos(a) * r).addScaledVector(y, sin(a) * r).addScaledVector(q.n, v * .002).toArray(); }, BRASS, () => q.w, true); }
}
/** the cords of a top that has no cloth to hang on: over the neck, between the cups, and round to a bow in the back */
function cords(K, R, cd, H, bib) {
  const S = R.neckForm ??= joined(R), r = .0018, q = (x, y, z) => new V(x, y, z), T = nearest(S, q(0, 1.474, -.14)), B = nearest(S, q(0, 1.240, -.14)), L = [], lie = P => { const l = onSkin(S, P, 30, r); L.push(...l); return l.slice(1); };
  for (const s of [-1, 1]) {
    const t = H['top' + s].at(-1).p, o = H['out' + s].at(-1).p; threaded(K, H['top' + s], lie([t.clone(), q(s * .0790, 1.352, .078), q(s * .078, 1.398, .045), q(s * .071, 1.428, .016), q(s * .066, 1.452, -.020), q(s * .062, 1.466, -.058), q(s * .043, 1.474, -.100), T.p.clone()]), r, cd);
    threaded(K, H['out' + s], lie([o.clone(), q(s * .138, mix(o.y, 1.242, .5), .022), q(s * .152, 1.2460, -.035), q(s * .125, 1.2420, -.090), q(s * .060, 1.2400, -.125), B.p.clone()]), r, cd);
  }
  if (!bib) { const a = H.in1.at(-1), b = H['in-1'].at(-1), mid = Array.from({ length: 5 }, (_, i) => { const t = (i + 1) / 6, p = a.p.clone().lerp(b.p, t); p.y -= .006 * sin(t * PI); const e = nearest(S, p), h = p.clone().sub(e.p).dot(e.n); if (h < r) p.addScaledVector(e.n, r - h); return { p, n: a.n.clone().lerp(b.n, t).normalize(), w: blend(a.w, b.w, t) }; }); threaded(K, H.in1, mid.slice(0, 3), r, cd); threaded(K, H['in-1'], mid.slice(2).reverse(), r, cd); }
  bow(K, S, T, q(1, 0, 0), q(0, -1, -.15).normalize(), r, cd, .8, .035); bow(K, S, B, q(1, 0, 0), q(0, -1, 0), r, cd); return nearTo(L);
}
/** where shells stand off her, everything worn over them does as well */
const HARD = new Set(['coconutbikini', 'shellbikini']), bump = (w, p) => HARD.has(w.under) && p.z > 0 ? .019 * ss(.074, .040, hypot(abs(p.x) - .077, p.y - 1.270)) : 0;
/** a knot in front or behind with two short ends: what holds a tied piece together. q: place on the skin, down: which way the ends fall */
function knot(K, S, q, side, down, k, col, len = .07, lift = .006) {
  const lay = (x, y, z) => { const e = nearest(S, q.p.clone().addScaledVector(side, x).addScaledVector(down, y)); return { p: e.p.clone().addScaledVector(e.n, z), w: e.w }; }, o = lay(0, 0, lift + .008 * k), n = q.n, sh = f => [...col.slice(0, 3).map(c => c * f), col[3]];
  for (const s of [-1, 1]) { const L = len * (s > 0 ? 1.12 : .94), G = Array.from({ length: 9 }, (_, j) => { const v = j / 8, w = mix(.005, .017, ss(0, .75, v)) * k * (1 - .75 * ss(.82, 1, v)); return Array.from({ length: 7 }, (_, i) => { const u = i / 6 * 2 - 1; return lay(s * (.004 + .030 * v * k * (1 - .3 * v)) + u * w * .92, L * v + u * w * s * .45, lift * (1 - v * .5) + .0035 * k * (1 + cos(u * 5 + s)) * (1 - .6 * v)); }); }), W = { w: null }; K.sheet(6, 8, (u, v) => { const e = G[Math.round(v * 8)][Math.round((s > 0 ? 1 - u : u) * 6)]; W.w = e.w; return e.p.toArray(); }, (u, v) => sh(.78 + .26 * cos((u * 2 - 1) * 5 + s) + .1 * v), () => W.w); }
  K.sheet(12, 9, (u, v) => { const a = u * PI * 2, t = v * 2 - 1, e = Math.sqrt(1 - t * t * .92), c = 1 + .12 * cos(t * 7 + sin(a) * 1.4); return o.p.clone().addScaledVector(side, t * .012 * k).addScaledVector(down, sin(a) * .0115 * k * e * c + t * .003).addScaledVector(n, cos(a) * .0095 * k * e * c).toArray(); }, (u, v) => sh(.80 + .24 * cos((v * 2 - 1) * 7 + sin(u * PI * 2) * 1.4)), () => q.w, true);
}

// ---- tops ----
/** how far along the arm, from the shoulder; and 'not on the arm, or not further than len' */
const along = p => (abs(p.x) - .172) * .743 + (1.38 - p.y) * .669, sleeve = (p, len) => max(-arm(p), len - along(p));
/** a neckline: round in front (a deep, b high at the shoulder), higher behind. w: how wide on the shoulder */
const neck = (p, front, back, w) => { const deep = 1.462 - mix(back, front, ss(-.085, -.005, p.z)); return (hypot(p.x / w, max(0, 1.462 - p.y) / deep) - 1) * min(w, deep); };
const jersey = stuff('#e9e1d0', JERSEY), TOP = {
  /** narrow over the shoulders, cut out under the arms, into the waistband or down to the hip */
  tank(K, F, R, w) { const low = w.legs ? .955 : .925, f = p => { const x = abs(p.x), hole = p.y > 1.255 ? mix(.151, .108, ss(1.255, 1.40, p.y)) - x : max(-arm(p), .19 - x); return min(p.y - low, neck(p, 1.325, 1.385, .082), hole * .9, .2 - x); }; return [cut(K, F, f, { off: p => .0022 + .0016 * calm(p) + (w.legs ? 0 : .006 * ss(1.06, .93, p.y)), col: () => jersey, plain: 8, where: p => max(calm(p), .35 * ss(1.24, 1.18, p.y)) })]; },
  /** long sleeves, a collar folded over once, and short at the waist */
  turtleneck(K, F, R, w) { const S = R.neckForm ??= joined(R), c = stuff('#3d4450', JERSEY), high = p => 1.500 + .012 * ss(-.03, -.10, p.z) - p.y, f = p => min(p.y - 1.118 - .005 * sin(atan2(p.x, p.z) * 3), abs(p.x) < .09 ? high(p) : 1, sleeve(p, .446)); return [cut(K, S, f, { off: p => { const d = high(p), n = abs(p.x) < .09 && p.y > 1.42; return .0032 + .0016 * calm(p) + .007 * ss(1.22, 1.12, p.y) * ss(-.14, .1, p.z) + (n ? .0055 * ss(.034, .027, d) * ss(-.002, .006, d) + .0015 * ss(.06, .0, d) : 0); }, col: (p, d) => c.map((q, i) => i < 3 && p.y > 1.42 && abs(p.x) < .09 && abs(high(p) - .032) < .003 ? q * .6 : q), len: .010, plain: 5, hem: .0030, where: p => p.y > 1.44 ? .2 : max(calm(p), .4 * ss(1.24, 1.18, p.y)) })]; },
  /** goat hair, knitted thick */
  jumper(K, F, R, w) { const c = stuff('#cfc4ad', 13), f = p => min(p.y - (w.legs ? .990 : .900), neck(p, 1.398, 1.432, .086), sleeve(p, .440)); return [cut(K, F, f, { off: p => .0075 + .003 * calm(p) + .009 * ss(1.07, 1.015, p.y) + .004 * ss(.30, .42, along(p)) * ss(-.03, .01, arm(p)), col: () => c, plain: 10, hem: .0045, where: p => max(calm(p), .5) })]; },
  /** no sleeves, and it ends above the waist */
  crop(K, F, R, w) { const f = p => { const x = abs(p.x), hole = p.y > 1.255 ? mix(.156, .126, ss(1.255, 1.40, p.y)) - x : max(-arm(p), .19 - x); return min(p.y - 1.128 - .006 * sin(atan2(p.x, p.z) * 3), neck(p, 1.372, 1.420, .092), hole * .9, .2 - x); }; return [cut(K, F, f, { off: p => .0030 + .0016 * calm(p) + .009 * ss(1.23, 1.13, p.y) * ss(-.14, .1, p.z), col: () => jersey, plain: 8, where: p => max(calm(p), .4 * ss(1.24, 1.18, p.y)) })]; },
  /** a strip of old sail round the chest, tied behind */
  bandtop(K, F, R, w) { const c = stuff('#e6dcc6', STRIPES), S = R.neckForm ??= joined(R), f = p => min(1.322 - .012 * ss(.04, .13, abs(p.x)) - .008 * ss(-.02, -.1, p.z) - p.y, p.y - 1.203 - .012 * ss(-.03, -.11, p.z), -arm(p) + .004), q = nearest(S, new V(0, 1.262, -.2)), a = cut(K, F, f, { off: p => .0030 + .0018 * calm(p), col: () => c, plain: 8, where: calm }); if (!w.over) knot(K, S, q, new V(1, 0, 0), new V(0, -1, 0), 1, c, .085, .004); return [a]; },
  /** the blouse, tied in front above the waist */
  knotblouse: (K, F, R, w) => tied(K, F, R, w, stuff('#efe9dc', LINEN, .86), true),
  /** a work shirt without a collar, made for somebody bigger */
  shirt(K, F, R, w) { return [shirtOf(K, R, p => min(p.y - (w.legs ? .985 : .890), sleeve(p, .235)), stuff('#b3c6d0', LINEN), .013, !!w.legs)]; },
  lumbershirt: (K, F, R, w) => tied(K, F, R, w, stuff('#a3271f', 15), true),
  knotshirt: (K, F, R, w) => tied(K, F, R, w, stuff('#b3c6d0', LINEN), false),
  /** an old net with a hole for the head. Something is always worn below it */
  fishnet(K, F, R, w) {
    const c = stuff('#97a08a', NET, .9), cork = stuff('#b98d5c', WOOD, .9), S = wide(R, 'Shirt'), f = p => min(p.y - .985 - .012 * sin(atan2(p.x, p.z + .02) * 2 + 1), openNeck(p), sleeve(p, .135)); cut(K, S, f, { off: p => .0075 + .004 * ss(1.1, 1.0, p.y), col: () => c, skin: 0, plain: 3, where: () => .5 });
    for (const [x, z, k] of [[-.112, .06, 1], [.045, .12, .9], [.128, -.05, 1.05]]) { const q = nearest(S, new V(x, .992, z)), t = new V(0, 1, 0).cross(q.n).normalize(), o = q.p.clone().addScaledVector(q.n, .017); K.sheet(12, 7, (u, v) => { const a = u * PI * 2, e = v * 2 - 1, b = Math.sqrt(max(0, 1 - e ** 4)); return o.clone().addScaledVector(t, e * .017 * k).addScaledVector(q.n, cos(a) * .0095 * k * b).addScaledVector(new V(0, 1, 0), sin(a) * .0095 * k * b).toArray(); }, cork, () => q.w, true); } return [];
  },
  /** a sailor's jersey: the stripes are drawn by the shader, so they stay straight on any triangle */
  sailorshirt(K, F, R, w) {
    const low = w.legs ? .962 : .900, c = stuff('#e9e1cd', 12.1), f = p => min(p.y - low, neck(p, 1.385, 1.430, .098), sleeve(p, .300));
    return [cut(K, F, f, { off: p => .0036 + .0016 * calm(p) + (w.legs ? 0 : .006 * ss(1.06, .91, p.y)), col: () => c, plain: 8, hem: .0026, where: p => max(calm(p), .35 * ss(1.24, 1.18, p.y)) })];
  },
  /** riveted dark leather and steel-studded armored tunic */
  brigandine(K, F, R, w) {
    const S = R.neckForm ??= joined(R), base = lin('#4a3426'), seamC = lin('#2e1e15'), rivet = [...lin('#aeb6be'), METAL];
    const f = p => min(p.y - (w.legs ? .975 : .885), neck(p, 1.402, 1.434, .085), sleeve(p, .165));
    const out = [cut(K, S, f, { off: p => .0062 + .0025 * calm(p) + .005 * ss(1.06, .98, p.y), col: p => { const q = abs(sin(p.y * 55)) < .12 || abs(sin(p.x * 55)) < .10 ? .78 : 1; return [base[0] * q + seamC[0] * (1 - q) * .2, base[1] * q + seamC[1] * (1 - q) * .2, base[2] * q + seamC[2] * (1 - q) * .2, 1]; }, plain: 8, hem: .0042, where: p => max(calm(p), .45) })];
    for (const y of [1.34, 1.27, 1.20, 1.13, 1.06]) for (const x of [-.09, -.03, .03, .09]) {
      const o = new V(x, y, .35), l = reach(S, o, new V(0, 0, -1), 1); if (l > .5) continue;
      const q = nearest(S, o.setZ(.35 - l)), t = new V(0, 1, 0).cross(q.n).normalize(), b = new V().crossVectors(q.n, t);
      K.sheet(8, 2, (u, v) => { const a = u * PI * 2, rr = .0046 * (1 - v); return q.p.clone().addScaledVector(t, cos(a) * rr).addScaledVector(b, sin(a) * rr).addScaledVector(q.n, .0075 + .0022 * sin(v * PI)).toArray(); }, rivet, () => q.w, true);
    }
    return out;
  },
  /** weathered crimson-and-cream knight's tunic with faded heraldic cross */
  surcoat(K, F, R, w) {
    const S = R.neckForm ??= joined(R), crim = lin('#8a2b25'), cream = lin('#dfd4ba');
    const f = p => min(p.y - (w.legs ? .960 : .860), neck(p, 1.396, 1.430, .085), sleeve(p, .340));
    return [cut(K, S, f, { off: p => { const a = ss(-.03, .02, arm(p)); return mix(.0055 + .009 * ss(1.24, 1.04, p.y), .0075 + .006 * ss(.06, .24, along(p)), a); }, col: (p, d) => { const cross = p.z > .01 && (abs(p.x) < .019 && p.y > 1.04 && p.y < 1.36 || abs(p.y - 1.245) < .019 && abs(p.x) < .105), trim = d < .014; return [...(cross || trim ? cream : crim), LINEN]; }, plain: 10, hem: .0032, where: p => max(calm(p), .5) })];
  },
};
/** rings round her that cloth can hang from, one below the other: place and bones of every point, and how long each ring is */
function rings(R, id) {
  const H = HANG[id], F = R.form, near = { ...F, T: F.T.filter(t => t.some(i => abs(F.P[i].x) < .24 && F.P[i].y > .76 && F.P[i].y < 1.14)) }, step = H.long / Math.round(H.long / .057), pins = [], ring = []; H.hold.forEach((_, j) => { const o = new V(0, H.y - j * step, -.018), d = i => new V(sin(i / NX * PI * 2), 0, cos(i / NX * PI * 2)); let r = Array.from({ length: NX }, (_, i) => reach(near, o, d(i))); for (let k = 0; k < 2; k++) r = r.map((x, i) => max(x, (r[(i + 1) % NX] + r[(i + NX - 1) % NX] + 2 * x) / 4)); const L = r.map((x, i) => { const p = o.clone().addScaledVector(d(i), x + .0080 + (H.out || 0) + .0040 * j); return { p, w: nearest(near, p).w }; }); pins.push(L); ring.push(L.reduce((a, q, i) => a + q.p.distanceTo(L[(i + 1) % NX].p), 0)); }); return [pins, ring];
}
/** a band round her waist: what a skirt hangs on. off: how far it stands from her, h: half its height */
function band(K, R, y, h, off, c) { const F = R.form, near = { ...F, T: F.T.filter(t => t.some(i => abs(F.P[i].x) < .24 && abs(F.P[i].y - y) < .10)) }, N = 44, W = { w: null }, P = [[-1, -.35], [-.92, .8], [-.4, 1], [.4, 1], [.92, .8], [1, -.35]], G = P.map(([a, b]) => Array.from({ length: N }, (_, i) => { const t = i / N * PI * 2, o = new V(0, y + a * h, -.018), d = new V(sin(t), 0, cos(t)), p = o.addScaledVector(d, reach(near, o, d) + off * max(0, b) - (b < 0 ? .002 : 0)); return { p, w: nearest(near, p).w }; })); K.sheet(N, 5, (u, v) => { const q = G[Math.round(v * 5)][Math.round(u * N) % N]; W.w = q.w; return q.p.toArray(); }, c, () => W.w, true); }
/** dungarees: trousers, a bib in front, a low back, and two straps over the shoulders */
/** a ribbon of cloth that lies on a shape along points near it. w: half its width, h: how high */
function strip(K, S, P, w, h, c, n = 46) {
  const L = curve(P, n).map(p => nearest(S, p)), NU = 6, id = []; for (let k = 0; k < 6; k++) { const O = L.map(q => q.p.clone()); for (let i = 1; i < n; i++) L[i].p.copy(O[i]).lerp(O[i - 1].clone().add(O[i + 1]).multiplyScalar(.5), .5); }
  L.forEach((q, i) => { const t = new V().subVectors(L[min(n, i + 1)].p, L[max(0, i - 1)].p).normalize(), x = new V().crossVectors(t, q.n).normalize(), row = []; for (let u = 0; u <= NU + 2; u++) { const e = u === 0 ? -1 : u > NU ? 1 : (u - 1) / (NU - 1) * 2 - 1, edge = u === 0 || u === NU + 2, g = nearest(S, q.p.clone().addScaledVector(x, e * w)); row.push(K.point(g.p.addScaledVector(q.n, edge ? .0010 : (typeof h === 'function' ? h(g.p) : h) - .0012 * e ** 6), q.n.clone().addScaledVector(x, e ** 5 * .7).normalize(), edge ? c.map((v, k) => k < 3 ? v * .8 : v) : c, g.w, edge ? 0 : (1 - abs(e)) * w)); } id.push(row); });
  for (let i = 0; i < n; i++) for (let u = 0; u < NU + 2; u++) { const a = id[i][u], b = id[i][u + 1], d = id[i + 1][u], e = id[i + 1][u + 1]; K.i.push(a, b, d, b, e, d); }
}
TOP.overall = (K, F, R, w) => {
  const c = stuff('#55708f', DENIM + .3), S = R.neckForm ??= joined(R), g = straight(R, w, .080, .0085), fr = p => ss(-.060, -.030, p.z), more = p => { const x = abs(p.x), top = mix(mix(1.095, 1.030, ss(.045, .125, x)), mix(1.280, 1.030, ss(.074, .128, x + .6 * max(0, .045 - p.z))), fr(p)); return min(.24 - x, (top - p.y) * .55, -arm(p)); };
  const out = legsOf(K, S, R, { ...w, belt: null }, () => c, { to: end(w), more, plain: 14, fit: p => p.y > 1.0 ? .0066 + .0040 * ss(1.17, 1.21, p.y) * ss(1.34, 1.30, p.y) + bump(w, p) : g(p) + .003 * ss(.80, .95, p.y) });
  for (const s of [-1, 1]) strip(K, S, [[.061, 1.245, .125], [.062, 1.300, .100], [.068, 1.370, .060], [.076, 1.425, .010], [.080, 1.448, -.035], [.080, 1.440, -.080], [.074, 1.400, -.130], [.062, 1.330, -.160], [.049, 1.240, -.160], [.040, 1.150, -.140], [.036, 1.085, -.120]].map(q => new V(s * q[0], q[1], q[2])), .0155, p => .0078 + bump(w, p), c);
  for (const s of [-1, 1]) { const q = nearest(S, new V(s * .061, 1.262, .2)), x = new V(0, 1, 0).cross(q.n).normalize(), y = new V().crossVectors(q.n, x); K.sheet(14, 3, (u, v) => { const a = u * PI * 2, rr = .0088 * [1, 1, .7, 0][Math.round(v * 3)], z = .0088 + bump(w, q.p) + [0, .0024, .0036, .0030][Math.round(v * 3)]; return q.p.clone().addScaledVector(x, cos(a) * rr).addScaledVector(y, sin(a) * rr).addScaledVector(q.n, z).toArray(); }, [...lin('#b8924c'), METAL], () => q.w, true); } return out;
};
/** what lies over everything: her own shape, pushed out until it is outside the blouse. Jackets, vests and coats are cut from it */
function outer(R) {
  if (R.outerForm) return R.outerForm; const S = R.neckForm ??= joined(R), B = wide(R, 'Shirt'), L = B.T.map(t => { const [a, b, c] = t.map(i => B.P[i]), m = a.clone().add(b).add(c).divideScalar(3); return { a, e: b.clone().sub(a), f: c.clone().sub(a), m, r: max(m.distanceTo(a), m.distanceTo(b), m.distanceTo(c)) + .055 }; }), h = new Float32Array(S.P.length).fill(.011), P = new V(), Q = new V(), T = new V();
  S.P.forEach((p, i) => { const n = S.N[i]; if (p.y < .94 || p.y > 1.52) return; let far = 0; for (const t of L) { if (t.m.distanceToSquared(p) > t.r * t.r) continue; P.crossVectors(n, t.f); const D = t.e.dot(P); if (abs(D) < 1e-12) continue; T.subVectors(p, t.a); const u = T.dot(P) / D; if (u < -.01 || u > 1.01) continue; Q.crossVectors(T, t.e); const v = n.dot(Q) / D; if (v < -.01 || u + v > 1.01) continue; const l = t.f.dot(Q) / D; if (l > 0 && l < .055) far = max(far, l); } h[i] = max(.011, far + .0055); });
  const nb = S.P.map(() => new Set()); for (const [a, b, c] of S.T) { nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); } for (let k = 0; k < 4; k++) { const o = h.slice(); for (let i = 0; i < h.length; i++) if (nb[i].size) { let m = 0; for (const j of nb[i]) m += o[j]; h[i] = max(o[i] - (k > 2 ? .001 : 0), m / nb[i].size); } }
  return R.outerForm = { P: S.P.map((p, i) => p.clone().addScaledVector(S.N[i], h[i])), N: S.N, W: S.W, T: S.T };
}
/** a jacket, open in front. len: where it ends, arms: how far down the sleeves go (0: a vest), gap: half the width of the opening above and below, thick: what the stuff is like at its edges */
const OPEN = { /* id: opening above, below, where it ends, with sleeves */ denimjacket: [.046, .060, .990, 1], ridingcoat: [.046, .060, .960, 1], leatherjacket: [.046, .060, .985, 1], leathervest: [.050, .066, .970, 0], furvest: [.052, .070, .985, 0], furcoat: [.046, .066, .890, 1], bamboovest: [.055, .055, .990, 0], knightplate: [.055, .055, .995, 0], corsaircoat: [.048, .085, .845, 1] };
function jacket(K, R, c, { len, arms = 0, gap = [.040, .052], thick = .005, off = 0, flare = 0, throat = 1.405 }) {
  const O = outer(R), f = p => { const x = abs(p.x), fr = ss(-.055, -.005, p.z), side = arms ? sleeve(p, arms) : mix(.168, .150, ss(1.25, 1.40, p.y)) - x + (p.y < 1.25 ? .06 : 0); return min(p.y - len, 1.452 - p.y, side, fr > .4 && p.y < 1.60 && -arm(p) > -.02 ? x - mix(gap[1], gap[0], ss(len, throat, p.y)) - .30 * max(0, p.y - throat) : 1); };
  return cut(K, O, f, { off: p => .001 + off + flare * ss(1.12, len, p.y), col: typeof c === 'function' ? c : () => c, deep: .055, hem: thick, plain: 5, where: p => .55 * ss(.02, -.04, arm(p)) });
}
/** how far a shape reaches from o in the direction d; first: where it begins */
function reach(F, o, d, first) { let far = first ? 9 : 0; const e = new V(), f = new V(), P = new V(), Q = new V(), T = new V(); for (const [i, j, k] of F.T) { const a = F.P[i]; e.subVectors(F.P[j], a); f.subVectors(F.P[k], a); P.crossVectors(d, f); const D = e.dot(P); if (abs(D) < 1e-12) continue; T.subVectors(o, a); const u = T.dot(P) / D; if (u < 0 || u > 1) continue; Q.crossVectors(T, e); const v = d.dot(Q) / D; if (v < 0 || u + v > 1) continue; const l = f.dot(Q) / D; if (first ? l > 0 && l < far : l > far) far = l; } return far; }
/** a collar that stands up and falls over, down onto the shoulders. a0: how far round to the front it goes, up: how high, wide: how far the leaf reaches out, tip: how much longer it is at its points */
function collarOf(K, R, c, { a0 = 2.26, up = .024, wide = .046, tip = .022, lift = .0125, base = .004 } = {}) {
  const O = outer(R), near = { ...O, T: O.T.filter(t => t.some(i => O.P[i].y > 1.24 && abs(O.P[i].x) < .20)) }, N = 40, M = 5, b = K.bone('Spine2'), n = K.bone('Neck'), wt = p => { const t = .30 * ss(1.44, 1.49, p[1]); return [[b, 1 - t], [n, t]]; }, axis = -.064;
  const G = Array.from({ length: N + 1 }, (_, i) => { const u = i / N * 2 - 1, a = u * a0, fr = .5 - .5 * cos(a), y = 1.452 - .040 * ss(.45, 1, fr), d = new V(-sin(a), 0, -cos(a)), r0 = max(.060, min(.092, reach(near, new V(0, y, axis), d))) + base, w = (wide + tip * ss(.70, 1, abs(u))) / M, q = (o, h) => new V(d.x * (r0 + o), y + h, axis + d.z * (r0 + o)), e = ss(1, .86, abs(u)), L = [q(-.006, -.014), q(-.001, up * .8 * e - .004), q(.004, up * e - .003 * (1 - e)), q(.010, up * e - .002)]; let p = q(.012, 0); for (let k = 0; k <= M; k++) { const g = nearest(near, p); L.push(g.p.clone().addScaledVector(g.n, k === M ? lift * .6 : lift)); p = g.p.addScaledVector(d, w * .78).add(new V(0, -w * .70, 0)); } L.push(L.at(-1).clone().lerp(p, 0).add(new V(0, -.0008, 0)).addScaledVector(d, -.0035)); return L; }), Q = G[0].length - 1;
  for (let k = 0; k < 4; k++) for (let j = 1; j <= Q; j++) { const L = G.map(g => g[j].clone()); for (let i = 1; i < N; i++) G[i][j].lerp(L[i - 1].clone().add(L[i + 1]).multiplyScalar(.5), .5); }
  K.sheet(N, Q, (u, v) => G[Math.round(u * N)][Math.round(v * Q)].toArray(), (u, v) => [...c.slice(0, 3).map(q => q * (v > .95 ? .7 : .92 + .10 * v)), c[3]], wt);
}
/** round buttons down one edge */
function buttons(K, R, c, x, ys, r = .0062) { const O = outer(R); for (const y of ys) { const o = new V(x(y), y, .4), l = reach(O, o, new V(0, 0, -1), 1), q = nearest(O, o.setZ(.4 - l)), t = new V(0, 1, 0).cross(q.n).normalize(), b = new V().crossVectors(q.n, t); K.sheet(12, 3, (u, v) => { const a = u * PI * 2, k = Math.round(v * 3), rr = r * [1, 1, .7, 0][k]; return q.p.clone().addScaledVector(t, cos(a) * rr).addScaledVector(b, sin(a) * rr).addScaledVector(q.n, .003 + [0, .0020, .0030, .0024][k]).toArray(); }, c, () => q.w, true); } }
/** the neck of a shirt without its collar: closed round the neck, open a hand's breadth in front */
const openNeck = p => { const x = abs(p.x), fr = ss(-.045, .005, p.z); return min(mix(1.446, 1.412 + .12 * x, fr) - p.y, fr > .5 ? max(x - .074 * ss(1.255, 1.42, p.y), 1.262 - p.y) : 1); };
/** the same in a shirt that keeps its collar: one more button undone */
const undone = p => p.z > .02 && p.y < 1.40 ? max(abs(p.x) - .031 * ss(1.262, 1.36, p.y), 1.262 - p.y) : 1;
/** a loose shirt out of her own shape: it hangs from the breast and the shoulder blades, wide sleeves. more: how much cloth there is at the waist */
function shirtOf(K, R, f, c, more, tuckd) { const S = R.neckForm ??= joined(R); return cut(K, S, p => min(f(p), openNeck(p)), { off: p => { const a = ss(-.03, .02, arm(p)); return mix(.0055 + more * ss(1.26, 1.08, p.y) * (tuckd ? ss(1.000, 1.050, p.y) : 1) - (tuckd ? .0035 * ss(1.045, 1.005, p.y) : 0) * (.75 + .25 * cos(atan2(p.x, p.z) * 9 + p.y * 14)), .0085 + .010 * ss(.06, .22, along(p)), a); }, col: () => c, plain: 12, where: p => max(calm(p), .55), hem: .003 }); }
/** tied in front: the hem runs up to a knot under the ribs. collar: with the collar of the blouse */
function tied(K, F, R, w, c, collar) {
  const S = R.neckForm ??= joined(R), hem = p => p.y - mix(1.108, 1.090, ss(.05, -.05, p.z)) - .020 * ss(.07, .0, abs(p.x)) * ss(0, .05, p.z), f = p => min(hem(p), sleeve(p, .235)); const a = collar ? cut(K, wide(R, 'Shirt'), p => min(f(p), undone(p)), { off: .0012, col: () => c, deep: .06, hem: .003 }) : shirtOf(K, R, f, c, .010), q = nearest(S, new V(.004, 1.118, .2)); knot(K, S, q, new V(1, 0, 0), new V(0, -1, .1).normalize(), 1.35, c, .080, .011); return [a];
}

// ---- trousers and skirts ----
const waist = 1.002;
/** the way round one leg and how far down it; where the legs meet nothing gets wider */
const inside = p => ss(.052, .020, abs(p.x)) * ss(.72, .84, p.y);
/** trousers out of her own shape. to: where the legs end; seat, thigh, hem: how loose they are there */
function legsOf(K, F, R, w, c, { to, top = waist, seat = .0045, thigh = .008, hem = .013, rag = 0, plain = 10, fit = null /* how far off the skin, for long legs */, more = null /* what grows out of the waistband */ }) { const f0 = p => min(.24 - abs(p.x), (more ? 1.3 : top) - p.y, p.y - to - .030 * ss(-.01, .05, p.z) * ss(.20, .10, to) - rag * (sin(p.x * 210) + sin(p.z * 170 + p.x * 90)) * .5), f = more ? p => p.y > .97 ? more(p) : f0(p) : f0; return [cut(K, F, f, { off: fit ? p => mix(fit(p), .0035, inside(p)) + (w.top && !more ? .0050 * ss(.945, .968, p.y) : 0) + (w.belt && !more ? .0055 * ss(.925, .950, p.y) * ss(.05, .13, abs(p.x)) : 0) : p => mix(mix(mix(seat, thigh, ss(.93, .84, p.y)), hem, ss(.84, to, p.y)), .0035, inside(p)) + .0016 * ss(.985, .995, p.y) + (w.belt ? .009 * ss(.925, .950, p.y) * ss(.05, .13, abs(p.x)) : 0) /* out to the belt */, col: c, plain, hem: .0026, where: p => mix(.30, .85, max(calm(p), ss(.88, .80, p.y))) })]; }
/** high boots swallow the legs of trousers; over lower ones they fall */
const tall = w => !!w.feet && !Object.hasOwn(SHOES, w.feet) && !CUT[w.feet], end = w => tall(w) ? .425 : w.feet === 'ankleboots' ? .150 : .074;
/** a straight leg: a tube of radius r round the bones, never nearer to the skin than least */
const straight = (R, w, r, least) => p => { const J = R.J, s = p.x > 0 ? 'Left' : 'Right', a = J[s + 'Leg'].bp, b = J[s + 'Foot'].bp, t = min(1, max(0, (a.y - p.y) / (a.y - b.y))), d = hypot(p.x - mix(a.x, b.x, t), p.z - mix(a.z, b.z, t) - .004), low = ss(.62, .48, p.y); return max(least, (r - .004 * t - d) * low * (tall(w) ? ss(.43, .54, p.y) : 1)); };
const LEGS = {
  jeans: (K, F, R, w) => { const c = stuff('#4f6a8a', DENIM + .3), g = straight(R, w, .070, .0052); return legsOf(K, F, R, w, () => c, { to: end(w), fit: p => g(p) + .0016 * ss(.985, .995, p.y) }); },
  /** her breeches without tall boots over them: they go on down to the ankle */
  longbreeches: (K, F, R, w) => { const c = stuff('#ae9874', LINEN + .3), g = straight(R, w, .060, .0050); return legsOf(K, F, R, w, () => c, { to: end(w), thigh: .007, hem: .006, fit: g }); },
  leggings: (K, F, R, w) => { const c = stuff('#66756d', JERSEY); return legsOf(K, F, R, w, () => c, { to: tall(w) ? .425 : .112, top: 1.010, fit: p => .0024 + .0016 * calm(p), plain: 6 }); },
  shortleggings: (K, F, R, w) => { const c = stuff('#66756d', JERSEY); return legsOf(K, F, R, w, () => c, { to: .655, top: 1.010, fit: p => .0024 + .0016 * calm(p), plain: 6 }); },
  shorts: (K, F, R, w) => { const c = stuff('#c9b48a', LINEN + .3); return legsOf(K, F, R, w, () => c, { to: .700, thigh: .012, hem: .021 }); },
  /** jeans with the legs cut off: white threads at the edge */
  denimshorts: (K, F, R, w) => { const c = stuff('#55708f', DENIM + .3); return legsOf(K, F, R, w, (p, d) => { const e = ss(.008, 0, p.y - .775) * .7; return [...c.slice(0, 3).map(q => mix(q, .52, e)), c[3]]; }, { to: .770, thigh: .0055, hem: .0085, rag: .003 }); },
};
TOP.dress = (K, F, R, w) => { const S = R.neckForm ??= joined(R), c = stuff(HANG.dress.col, 14, 1), f = p => { const x = abs(p.x), hole = p.y > 1.262 ? mix(.150, .112, ss(1.262, 1.40, p.y)) - x : max(-arm(p), .19 - x); return min(p.y - 1.034, neck(p, 1.330, 1.345, .090), hole * .9, .2 - x); }, o = [cut(K, S, f, { off: p => .0034 + .0018 * calm(p) + .0014 * ss(1.10, 1.05, p.y), col: () => c, plain: 9, where: p => max(calm(p), .45), hem: .0026 })]; const d = stuff('#8e4a44', LINEN); band(K, R, 1.046, .019, .0125, d); return o; };
LEGS.leathertrousers = (K, F, R, w) => { const c = stuff('#5e3b22', 1), g = straight(R, w, .062, .0050); return legsOf(K, F, R, w, () => c, { to: end(w), thigh: .008, hem: .010, fit: g }); };
for (const id of ['longskirt', 'denimskirt', 'kilt']) LEGS[id] = (K, F, R) => { const H = HANG[id]; band(K, R, .986, .016, .0125, stuff(id === 'kilt' ? '#3a2415' : H.col, id === 'kilt' ? 1 : H.kind, .92)); return []; };
LEGS.leathershorts = (K, F, R, w) => { const c = stuff('#6b4326', 1); return legsOf(K, F, R, w, () => c, { to: .730, thigh: .011, hem: .013 }); };
LEGS.kneeshorts = (K, F, R, w) => { const c = stuff('#7f8358', LINEN + .3); return legsOf(K, F, R, w, () => c, { to: .555, thigh: .013, hem: .018 }); };
LEGS.linentrousers = (K, F, R, w) => { const c = stuff('#e4dcc8', LINEN + .3), g = straight(R, w, .088, .0080); return legsOf(K, F, R, w, () => c, { to: end(w), thigh: .013, hem: .016, fit: g }); };
LEGS.snaketrousers = (K, F, R, w) => { const c = stuff('#8a7f55', SNAKE), g = straight(R, w, .058, .0046); return legsOf(K, F, R, w, () => c, { to: end(w), thigh: .007, hem: .007, fit: g }); };
LEGS.hidegreaves = (K, F, R, w) => {
  const lea = lin('#653d22'), dark = lin('#3f2312'), g = straight(R, w, .066, .0062);
  return legsOf(K, F, R, w, p => {
    const strap = abs(p.y - .72) < .014 || abs(p.y - .56) < .014 || abs(p.y - .38) < .014, knee = p.z > .0 && abs(p.y - .50) < .065;
    const c = strap ? dark : knee ? lea.map(q => q * 1.15) : lea;
    return [c[0], c[1], c[2], 1];
  }, { to: end(w), thigh: .009, hem: .011, fit: p => g(p) + (p.z > 0 ? .0045 * ss(.09, .01, abs(p.y - .50)) : 0) });
};
LEGS.knightgreaves = (K, F, R, w) => {
  const under = stuff('#3b3a3f', 1), iron = lin('#7c8288'), rust = lin('#5e412d'), g = straight(R, w, .062, .0054);
  const out = legsOf(K, F, R, w, () => under, { to: end(w), thigh: .007, hem: .008, fit: g });
  // steel thigh cuisses, sculpted poleyn knee-cops, and shin plates over the dark chausses
  const to = end(w), f = p => min(.24 - abs(p.x), .885 - p.y, p.y - (to + .012), p.z + .032 - .015 * ss(.55, .44, p.y));
  cut(K, F, f, { off: p => g(p) + .0055 + .0065 * ss(.085, .015, abs(p.y - .50)) * ss(-.01, .03, p.z), col: p => { const rw = ss(.45, .85, .5 + .5 * sin(p.y * 28 + p.x * 35)) * .32, band = abs(p.y - .50) < .012 ? .82 : 1; return [mix(iron[0], rust[0], rw) * band, mix(iron[1], rust[1], rw) * band, mix(iron[2], rust[2], rw) * band, METAL]; }, len: .010, plain: 6, hem: .0038, where: () => .4, skin: 0 });
  return out;
};
LEGS.furtrousers = (K, F, R, w) => { const c = stuff('#8a7358', FUR), g = straight(R, w, .080, .0100); return legsOf(K, F, R, w, () => c, { to: end(w), thigh: .014, hem: .014, fit: g }); };
LEGS.skirt = (K, F, R) => { band(K, R, .986, .016, .0125, stuff(HANG.skirt.col, LINEN, .92)); return []; };
LEGS.palmskirt = (K, F, R) => { band(K, R, .984, .012, .0135, stuff('#b7a25e', PALM, .85)); return []; };
const FEET = SHOES;
/** gloves, cut from her own hands: a second skin over the fingers, a little loose at the wrist */
const gloves = (K, F, h, kind) => { const c = stuff(h, kind), f = p => min(abs(p.x) - .30, along(p) - .408); return [cut(K, F, f, { off: p => .0014 + .0045 * ss(.450, .410, along(p)), col: () => c, len: .008, hem: .0022, keep: .006 })]; };
/** > 0 behind each finger's distal joint (*3), < 0 on the bare fingertip only */
const TIPS = ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'];
const tips = (R, c = 0) => { const L = TIPS.map(k => { const a = R.J['LeftHand' + k + 2].bp, b = R.J['LeftHand' + k + 3].bp; return [b, b.clone().sub(a).normalize(), k === 'Thumb' ? .014 : .0115]; }); return p => { let m = 1; const px = abs(p.x), py = p.y, pz = p.z; for (const [b, d, r] of L) { const vx = px - b.x, vy = py - b.y, vz = pz - b.z, s = vx * d.x + vy * d.y + vz * d.z, q = Math.sqrt(max(0, vx * vx + vy * vy + vz * vz - s * s)); m = min(m, max(c - s, (q - r) * 4)); } return m; }; };
const OVER = {
  /** remodeled skinned woven poncho: drapes smoothly over shoulders and upper arms to a pointed front & back hem with geometric stripes */
  coat: (K, F, R) => {
    const O = outer(R), terra = lin('#a45c36'), cream = lin('#e8d5ad'), dark = lin('#4b2919'), ochre = lin('#cf963c');
    const col = (p, d) => {
      if (d < .018) return [...cream.map(q => q * .92), 13];
      const y = p.y - abs(p.x) * .28;
      if (abs(y - .98) < .024 || abs(y - 1.15) < .015) return [...cream, 13];
      if (abs(y - 1.03) < .012 || abs(y - 1.19) < .010) return [...dark, 13];
      if (abs(y - 1.08) < .016) return [...ochre, 13];
      const zig = abs(((p.x * 24 + (y > 1.05 ? .5 : 0)) % 1 + 1) % 1 - .5) < .16 && abs(y - 1.08) < .036;
      return [...(zig ? cream : terra), 13];
    };
    const f = p => {
      const x = abs(p.x), vDip = .925 + x * .62 + (p.z < -.04 ? -.015 : 0);
      const slit = p.z > .02 && p.y > 1.32 && x < (p.y - 1.32) * .28 ? x - (p.y - 1.32) * .28 : 1;
      return min(p.y - vDip, 1.448 - p.y, sleeve(p, .255), neck(p, 1.375, 1.425, .092), slit);
    };
    const a = cut(K, O, f, { off: p => .007 + .018 * ss(1.24, .93, p.y) + .008 * ss(.14, .28, abs(p.x)), col, deep: .055, hem: .006, plain: 8, where: p => .75 * ss(1.36, 1.02, p.y) });
    collarOf(K, R, stuff('#8f4c2c', 13), { a0: 2.35, up: .020, wide: .042, tip: .012, lift: .014 });
    return [a];
  },
  denimjacket: (K, F, R) => { const c = stuff('#5d7a9b', DENIM + .1), a = jacket(K, R, c, { len: OPEN.denimjacket[2], arms: .448, gap: OPEN.denimjacket, flare: .007 }); collarOf(K, R, c, {}); buttons(K, R, [...lin('#b8924c'), METAL], y => .064 + .010 * ss(1.40, 1.02, y), [1.36, 1.285, 1.21, 1.135, 1.06]); return [a]; },
  ridingcoat: (K, F, R) => { const c = stuff(HANG.ridingcoat.col, 13, 1); const a = jacket(K, R, c, { len: .960, arms: .452, gap: OPEN.ridingcoat, flare: .016, off: .001 }); collarOf(K, R, stuff('#4a3524', 13, 1), { wide: .056, tip: .030 }); buttons(K, R, [...lin('#b8924c'), METAL], y => .066 + .010 * ss(1.40, 1.02, y), [1.34, 1.25, 1.16, 1.07], .0078); return [a]; },
  leatherjacket: (K, F, R) => { const c = stuff('#6b4326', 1), a = jacket(K, R, c, { len: .985, arms: .448, gap: OPEN.leatherjacket, flare: .006 }); collarOf(K, R, c, {}); buttons(K, R, [...lin('#8d8a80'), METAL], y => .064 + .010 * ss(1.40, 1.02, y), [1.35, 1.26, 1.17, 1.08]); return [a]; },
  leathervest: (K, F, R) => { const c = stuff('#6b4326', 1), a = jacket(K, R, c, { len: .970, gap: OPEN.leathervest, flare: .007 }); buttons(K, R, [...lin('#8d8a80'), METAL], y => .070 + .010 * ss(1.40, 1.02, y), [1.24, 1.16, 1.08]); return [a]; },
  furvest: (K, F, R) => [jacket(K, R, stuff('#8a7358', FUR), { len: .985, gap: OPEN.furvest, flare: .008, off: .006, thick: .012 })],
  furcoat: (K, F, R) => { const c = stuff('#7a6048', FUR), a = jacket(K, R, c, { len: .890, arms: .440, gap: OPEN.furcoat, flare: .020, off: .006, thick: .012 }); collarOf(K, R, stuff('#a08a6c', FUR), { up: .030, wide: .060, tip: .006, lift: .018 }); return [a]; },
  /** laced bamboo slats lamellar cuirass vest */
  bamboovest: (K, F, R) => {
    const O = outer(R), bam = lin('#a6904f'), cordC = lin('#3f2918');
    const f = p => { const x = abs(p.x), side = mix(.166, .148, ss(1.25, 1.40, p.y)) - x + (p.y < 1.25 ? .06 : 0); return min(p.y - .990, 1.438 - p.y, side, neck(p, 1.385, 1.418, .090)); };
    const a = cut(K, O, f, { off: p => .0045 + .0038 * ((p.y * 28) % 1) + .005 * ss(1.08, .99, p.y), col: p => { const row = (p.y * 28) % 1, lace = abs(sin(p.x * 46)) < .16 && abs(row - .5) < .24, slat = row < .14 ? .65 : .90 + .16 * row; return lace ? [cordC[0], cordC[1], cordC[2], 1] : [bam[0] * slat, bam[1] * slat, bam[2] * slat, WOOD]; }, deep: .055, hem: .005, plain: 4, where: () => .35 });
    return [a];
  },
  /** forged rusted iron cuirass + articulated shoulder pauldrons */
  knightplate: (K, F, R) => {
    const O = outer(R), iron = lin('#787e84'), rust = lin('#60412c'), trim = [...lin('#9d7d3c'), METAL];
    const plateCol = (p, d) => { if (d < .011) return trim; const rw = ss(.42, .82, .5 + .5 * sin(p.x * 26 + p.y * 34) * cos(p.z * 22 - p.y * 18)) * .36, ridge = p.z > .02 ? 1.08 - .08 * ss(0, .05, abs(p.x)) : 1; return [mix(iron[0], rust[0], rw) * ridge, mix(iron[1], rust[1], rw) * ridge, mix(iron[2], rust[2], rw) * ridge, METAL]; };
    const f = p => { const x = abs(p.x), side = mix(.168, .150, ss(1.25, 1.40, p.y)) - x + (p.y < 1.25 ? .06 : 0); return min(p.y - .995, 1.436 - p.y, side, neck(p, 1.385, 1.422, .092)); };
    const a = cut(K, O, f, { off: p => .0055 + (p.z > .02 ? .0075 * ss(.08, 0, abs(p.x)) * ss(1.06, 1.28, p.y) : 0) + .009 * ss(1.08, .995, p.y), col: plateCol, deep: .055, hem: .0055, plain: 7, where: () => .65 });
    pauldrons(K, R, plateCol, trim);
    return [a];
  },
  /** weathered navy wool corsair captain's longcoat with wide lapels and gold brass buttons */
  corsaircoat: (K, F, R) => {
    const navy = stuff('#22334a', 13, 1), trim = stuff('#b58f3e', METAL, 1);
    const a = jacket(K, R, (p, d) => (d < .014 || (along(p) > .395 && along(p) < .430)) ? trim : navy, { len: .845, arms: .452, gap: OPEN.corsaircoat, flare: .028, off: .002, thick: .006 });
    collarOf(K, R, stuff('#19273a', 13, 1), { wide: .062, tip: .034, up: .028 });
    buttons(K, R, [...lin('#c9a246'), METAL], y => .066 + .018 * ss(1.40, .92, y), [1.34, 1.25, 1.16, 1.07, .98], .0082);
    buttons(K, R, [...lin('#c9a246'), METAL], y => -(.066 + .018 * ss(1.40, .92, y)), [1.34, 1.25, 1.16, 1.07, .98], .0082);
    return [a];
  },
}, SLEEVED = new Set(['denimjacket', 'leatherjacket', 'furcoat', 'ridingcoat', 'corsaircoat']), ARMS = {
  fingergloves: (K, F, R) => { const t = tips(R, 0); return [cut(K, F, p => min(abs(p.x) - .30, along(p) - .408, t(p)), { off: (p, d) => .0014 + .0045 * ss(.450, .410, along(p)) + .0008 * ss(.010, 0, d) * ss(.48, .51, along(p)), col: () => stuff('#3a2618', 1), len: .005, hem: .0022, keep: .004 })]; },
  woolgloves: (K, F, R) => { const t = tips(R, -.002); return [cut(K, F, p => min(abs(p.x) - .30, along(p) - .352, t(p)), { off: p => .0026 + .0028 * ss(.410, .370, along(p)), col: p => stuff(along(p) < .388 ? '#cfc4ad' : '#5d6b73', 13), len: .005, hem: .0028, keep: .004 })]; },
  ridinggloves: (K, F) => gloves(K, F, '#5a3820', 1),
  bracers: (K, F) => [cut(K, F, p => min(abs(p.x) - .30, along(p) - .322, .432 - along(p)), { off: p => .0042 + .0012 * ss(.012, .0, min(along(p) - .322, .432 - along(p))), col: p => { const t = (along(p) - .322) / .110, k = abs(((t * 3) % 1) - .5) < .13 ? .45 : 1, c = lin('#6b4326'); return [c[0] * k, c[1] * k, c[2] * k, 1]; }, len: .007, hem: .0032, keep: .006 })],
  boneguards: (K, F) => [cut(K, F, p => min(abs(p.x) - .30, along(p) - .314, .436 - along(p)), { off: p => .0052 + .0018 * abs(sin(atan2(p.y - 1.15, p.z) * 5)), col: p => { const t = (along(p) - .314) / .122, lace = abs(t - .22) < .07 || abs(t - .78) < .07, boneC = lin('#dfd4b8'), cordC = lin('#4b2e19'); return lace ? [cordC[0], cordC[1], cordC[2], 1] : [boneC[0], boneC[1], boneC[2], SHELL]; }, len: .007, hem: .0036, keep: .006 })],
  gauntlets: (K, F) => [cut(K, F, p => min(abs(p.x) - .30, along(p) - .334), { off: p => .0024 + .0065 * ss(.435, .340, along(p)) + .0015 * abs(sin(along(p) * 140)), col: p => { const a = along(p), band = abs(a - .36) < .007 || abs(a - .42) < .007 || abs(a - .47) < .006, c = lin(band ? '#4f545a' : '#80878f'); return [c[0], c[1], c[2], METAL]; }, len: .007, hem: .0034, keep: .006 })],
  gardengloves: (K, F) => [cut(K, F, p => min(abs(p.x) - .30, along(p) - .372), { off: p => .0024 + .0075 * ss(.440, .380, along(p)), col: p => stuff(along(p) < .432 ? '#6f8350' : '#d9caa4', LINEN), len: .008, hem: .0026, keep: .006 })],
  snakegloves: (K, F) => gloves(K, F, '#8a7f55', SNAKE),
  archerguard: (K, F) => [cut(K, F, p => min(abs(p.x) - .30, along(p) - .308, .440 - along(p)), { off: p => .0048 + .0026 * ss(.34, .308, along(p)), col: p => along(p) < .334 ? stuff('#d4c09e', FUR) : stuff('#6a4427', 1), len: .007, hem: .0038, keep: .006 })],
}, SMALL = { ...HEADS, ...BANDS }; /* SMALL: lies on top of everything, whatever is below */

// ---- putting it on ----
/** which of the shapes that came with her are to be seen: the blouse, the breeches, the boots with the belt painted round them */
const parts = R => R.parts ??= (() => { const o = {}; R.body.traverse(m => { if (m.isSkinnedMesh && ['Shirt', 'Breeches', 'Boots'].includes(m.name)) o[m.name] = m; }); { const m = o.Boots, g = m.geometry, P = g.attributes.position, I = g.index, n = g.drawRange.count === Infinity ? I.count : g.drawRange.count, some = (name, keep) => { const q = new THREE.SkinnedMesh(new THREE.BufferGeometry(), m.material), L = []; for (let i = 0; i < n; i += 3) if (keep(P.getY(I.getX(i)))) L.push(I.getX(i), I.getX(i + 1), I.getX(i + 2)); for (const k in g.attributes) q.geometry.setAttribute(k, g.attributes[k]); q.geometry.setIndex(L); q.name = name; q.bind(m.skeleton, m.bindMatrix); q.frustumCulled = false; q.castShadow = q.receiveShadow = true; q.visible = false; m.parent.add(q); return q; }; o.boot = some('Boot', y => y < .6); o.belt = some('Belt', y => y > .6); } return o; })();
/** a piece is made once: its lists, its rough shape for the shadow, and where her skin ends under it. key: all that changes its cut */
const DONE = new Map();
function piece(key, R, build) {
  let q = DONE.get(key); if (q) return q; const K = new Kit(R), cuts = build(K) || []; if (!K.i.length) q = { cuts, n: 0 }; else { const g = K.shape(), I = Array.from(g.index.array); q = { cuts, n: g.attributes.position.count, g, I, J: rough(g, I, .02) }; } if (DONE.size > 90) DONE.delete(DONE.keys().next().value); DONE.set(key, q); return q;
}
/** turned-down cuffs for fur-lined boots or buccaneer sea boots */
function bootCuffs(K, R, fur) {
  const G = wide(R, 'Boots'), col = fur ? stuff('#d8c4a4', FUR) : stuff('#342319', 1);
  for (const s of [-1, 1]) {
    const lg = K.bone((s > 0 ? 'Left' : 'Right') + 'Leg'), near = { ...G, T: G.T.filter(t => t.every(i => G.P[i].x * s > 0)) };
    const y0 = fur ? .345 : .315, y1 = fur ? .438 : .435, ny = 6, nu = 22, pts = [];
    for (let j = 0; j <= ny; j++) {
      const v = j / ny, y = mix(y0, y1, v), row = [];
      const flare = fur ? .012 * sin(v * PI) + .007 : .006 + .016 * (1 - v) * v * 2.2;
      for (let i = 0; i <= nu; i++) {
        const a = i / nu * PI * 2, o = new V(s * .126, y, -.048), d = new V(sin(a), 0, cos(a));
        const r = reach(near, o, d) || .058;
        row.push([o.x + d.x * (r + flare), y, o.z + d.z * (r + flare)]);
      }
      pts.push(row);
    }
    K.sheet(nu, ny, (u, v) => pts[Math.round(v * ny)][Math.round(u * nu)], col, () => [[lg, 1]], true);
    if (!fur) {
      const q = new V(s * .186, .355, -.048);
      K.sheet(8, 2, (u, v) => { const a = u * PI * 2, rr = .010 * (1 - v); return [q.x + s * .003 * sin(v * PI), q.y + cos(a) * rr, q.z + sin(a) * rr]; }, BRASS, () => [[lg, 1]], true);
    }
  }
}
/** all pieces as one shape, first the fine triangles, then the rough ones for the pass of the shadows. L: [piece, what it was dyed with, see dye.js]. The kept piece itself stays undyed */
function sew(L) {
  L = L.filter(q => q[0].n); let n = 0, a = 0, b = 0; for (const [q] of L) { n += q.n; a += q.I.length; b += q.J.length; } if (!n) return null; const g = new THREE.BufferGeometry(), A = new (n > 65535 ? Uint32Array : Uint16Array)(a + b), at = {}; for (const [k, m, T] of [['position', 3, Float32Array], ['normal', 3, Float32Array], ['color', 4, Float32Array], ['hem', 1, Float32Array], ['aGlow', 1, Float32Array], ['skinIndex', 4, Uint16Array], ['skinWeight', 4, Float32Array]]) g.setAttribute(k, new THREE.BufferAttribute(at[k] = new T(n * m), m));
  let o = 0, x = 0, y = a; for (const [q, d] of L) { for (const k in at) if (k !== 'aGlow') at[k].set(q.g.attributes[k].array, o * g.attributes[k].itemSize); if (d) tint(at.color.subarray(o * 4, (o + q.n) * 4), at.position.subarray(o * 3), 0, d); if (d?.glow) at.aGlow.fill(d.k, o, o + q.n); for (const i of q.I) A[x++] = i + o; for (const i of q.J) A[y++] = i + o; o += q.n; } g.setIndex(new THREE.BufferAttribute(A, 1)); g.userData.r = [a, b]; g.setDrawRange(0, a); return g;
}
/** a new shape for a mesh */
function fit(m, g) {
  if (!g.userData.r) { const I = Array.from(g.index.array), J = rough(g, I, .02), A = new (g.attributes.position.count > 65535 ? Uint32Array : Uint16Array)(I.length + J.length); A.set(I); A.set(J, I.length); g.setIndex(new THREE.BufferAttribute(A, 1)); g.userData.r = [I.length, J.length]; g.setDrawRange(0, I.length); }
  if (m.geometry !== g) { const o = m.geometry; m.geometry = g; if (o && !o.userData.keep) o.dispose(); }
  if (!m.userData.asIs) { casters(m); m.userData.asIs = 1; m.onBeforeShadow = () => { const [a, b] = m.geometry.userData.r; m.geometry.setDrawRange(a, b); }; m.onAfterShadow = () => m.geometry.setDrawRange(0, m.geometry.userData.r[0]); }
}
/** her skin for a set of pieces: the last few are kept */
const PARED = new Map();
function skinFor(R, key, cuts) { if (PARED.has(key)) return PARED.get(key); const g = pare(R, cuts); if (g) g.userData.keep = 1; if (PARED.size > 11) { const k = PARED.keys().next().value, o = PARED.get(k); if (o !== R.flesh.geometry) o?.dispose(); PARED.delete(k); } PARED.set(key, g); return g; }
/** what lies under the covers is not drawn: with bare legs nothing of them may show through a sleeping bag */
export const tuck = (R, on) => { if (!!on !== !!R.tucked) { R.tucked = !!on; if (R.worn) dress(R, R.worn, R.wornS, R.wornC); } };
/** w: a name or nothing for every place on her (START in wardrobe.js). col: her colours, id to key of DYES in mane.js. Called when something changes, never in every picture */
export function dress(R, w, s, col) {
  if (s) { if (R.poncho) R.poncho.visible = false; if (R.hat) hat(R, w.head, dyed(col, w.head)); if (s.reef?.neck) s.reef.neck.visible = w.neck === 'pearls'; R.wornS = s; }
  if (!R.flesh) return; R.mane.set(w.hair || 'pony'); R.mane.dye(col?.hair, col?.ends, force(col, 'hair')); R.mane.over(w); R.worn = { ...w }; R.wornC = col; const key = JSON.stringify([{ ...w, hair: falls(w) }, R.tucked, R.hood, isCape(w.over) && R.hat?.visible, { ...col, hair: 0, ends: 0, k: { ...col?.k, hair: 0 } }]); if (key === R.wornKey) return; R.wornKey = key; R.wornN = (R.wornN || 0) + 1; if (w.legs === 'breeches' && !tall(w)) w = { ...w, legs: 'longbreeches' };
  const M = parts(R), F = R.form, on = (T, id) => id && Object.hasOwn(T, id), blouse = !!w.top && !on(TOP, w.top), one = w.top === 'overall' || w.top === 'dress', breeches = !!w.legs && !on(LEGS, w.legs) && !R.tucked, boots = !!w.feet && !on(FEET, w.feet) && !R.tucked, cut_ = boots && CUT[w.feet], high = boots && !cut_, belt = w.belt === 'belt' && w.top !== 'dress' /* it has a sash of its own */, L = [], hide = [], keys = [];
  soak(M.Shirt.material, 'uDye', dyed(col, w.top), .62); soak(M.Breeches.material, 'uDye', dyed(col, w.legs), .30); soak(M.Boots.material, 'uDye', dyed(col, w.feet), .075); soak(M.Boots.material, 'uBelt', dyed(col, w.belt), .06); { const d = blouse && dyed(col, w.top); R.linen = d && !d.rain ? soften([.62, .57, .48], d) : null; }
  const naked = !blouse || !breeches || !high, add = (id, key, build) => { const q = piece(id + key, R, build); L.push([q, dyed(col, id === 'longbreeches' ? 'breeches' : id)]); if (q.cuts.length) { hide.push(...q.cuts); keys.push(id + key); } }, ctx = '|' + [w.top, w.legs, w.over, high, cut_ && w.feet, belt, !!R.tucked, HARD.has(w.under)];
  const pull = blouse ? 0 : breeches ? .017 : HANG[w.legs] && !R.tucked ? .002 : .015; wind.uIn.value = pull; wind.uJack.value.set(...(OPEN[w.over] || [0, 0, 0, 0])); M.Shirt.visible = blouse; M.Breeches.visible = breeches; M.Boots.visible = boots && belt; M.boot.visible = boots && !belt; M.belt.visible = belt && !boots; R.fore.visible = false; /* the arms of the skin serve every outfit */ R.lined = blouse && breeches;
  if (blouse && !SLEEVED.has(w.over)) add(w.top, '', K => kit(K, R, { rolled: 1 })); if (w.neck === 'furcollar' && !on(OVER, w.over)) add('furcollar', '', K => collarOf(K, R, stuff('#a08a6c', FUR), { a0: 2.5, up: .028, wide: .062, tip: .004, lift: .018 })); if (w.neck === 'wovenshawl' && !on(OVER, w.over)) add('wovenshawl', '', K => collarOf(K, R, stuff('#c78a44', 13), { a0: 2.75, up: .018, wide: .105, tip: .035, lift: .016 })); if (w.neck === 'bandolier') { const o = blouse || ['shirt', 'knotblouse', 'knotshirt', 'lumbershirt', 'jumper', 'turtleneck', 'brigandine', 'surcoat', 'sailorshirt'].includes(w.top), c = on(OVER, w.over); add('bandolier', '|' + o + c, K => { bandolier(K, R, o, c); }); } if (w.neck === 'gorget' || w.neck === 'mailcoif') { const o = blouse || ['shirt', 'knotblouse', 'knotshirt', 'lumbershirt', 'jumper', 'turtleneck', 'brigandine', 'surcoat'].includes(w.top); add(w.neck, '|' + o, K => { neckGuard(K, R, o, w.neck); }); } if (KERCHIEF[w.neck]) { const o = blouse || ['shirt', 'knotblouse', 'knotshirt', 'lumbershirt', 'jumper', 'crop', 'dress', 'turtleneck'].includes(w.top); add(w.neck, '|' + o, K => { neckbandana(K, R, o, KERCHIEF[w.neck]); }); } if (w.feet === 'spurboots' && !R.tucked) add('spurboots', '', K => { spurs(K, R); }); if ((w.feet === 'ironboots' || w.feet === 'sabatons') && !R.tucked) add(w.feet, '', K => { bootPlates(K, R, w.feet === 'sabatons'); }); if ((w.feet === 'furboots' || w.feet === 'pirateboots') && !R.tucked) add(w.feet, '', K => { bootCuffs(K, R, w.feet === 'furboots'); }); if (['shellnecklace', 'toothnecklace', 'beads', 'stonecord', 'seaglass', 'coralneck', 'linenchoker'].includes(w.neck)) { const o = blouse || ['knotblouse', 'lumbershirt', 'jumper', 'turtleneck'].includes(w.top); add(w.neck, '|' + o, K => { necklace(K, R, o, w.neck); }); } if (w.neck === 'scarf') add('scarf', '', K => kit(K, R, { neck: 'scarf' })); if (on(BELTS, w.belt) && w.top !== 'dress' && !R.tucked) add(w.belt, '|' + breeches, K => { WAIST = breeches ? wide(R, 'Breeches') : null; BELTS[w.belt](K, R); WAIST = null; }); if (belt) add('belt', '|' + pull, K => kit(K, R, { belt: 'belt', pull }));
  if (naked) { const u = UNDER[w.under] ? w.under : 'bikini'; add(u, ctx, K => UNDER[u](K, F, R, w)); } for (const [T, id] of [[TOP, w.top], [LEGS, R.tucked ? null : w.legs], [FEET, R.tucked ? null : w.feet], [OVER, w.over], [ARMS, w.arms]]) if (on(T, id)) add(id, T === FEET ? '' : ctx, K => T[id](K, F, R, w));
  const cape = isCape(w.over) && !R.tucked, up = cape && R.hood && !R.hat?.visible; if (cape) { const d = dyed(col, w.over); add(w.over, up ? '|up' : '|down', K => { collar(K, up, lin(SHADES[w.over])); }); R.cape ??= new Cape(R); R.cape.shade(lin(SHADES[w.over]), d); damp(wind.uDamp); } if (R.cape) { if (!cape) R.cape.on = false; R.cape.mesh.visible = cape; } R.mane.mesh.visible = R.mane.knot.visible = !up;
  { const id = R.tucked ? null : w.top === 'dress' ? 'dress' : HANG[w.legs] ? w.legs : HANG[w.over] ? w.over : null, A = R.hang ??= {}; if (id) (A[id] ??= new Skirt(R, id, ...rings(R, id))).shade(dyed(col, id)); for (const k in A) A[k].mesh.visible = k === id; R.skirt = A[id] || null; if (!id) wind.uLap.value = wind.uSeat.value = 0; }
  for (const id of [up ? null : w.head, w.over ? null : w.arms]) if (on(SMALL, id)) add(id, '|' + [blouse, falls(w)], K => { SMALL[id](K, F, R, w); }); if (boots && LACED[w.feet]) add(w.feet, 'laces', K => { LACED[w.feet](K, F, R, w); });
  // under blouse, breeches and boots there is no skin, except what an open hem might show
  wind.uSnake.value = w.feet === 'snakeboots' ? 1 : 0; wind.uHem.value = breeches && !high ? .462 : 0; wind.uTop.value.set(...(cut_ || [9, 0, 0])); wind.uTone.value.set(cut_?.[3] || (w.feet === 'ironboots' ? '#585c62' : w.feet === 'sabatons' ? '#7a828a' : w.feet === 'pirateboots' ? '#4a3629' : '#fff'));
  if (blouse) hide.push(p => below(p) < .055 && (p.y > (breeches ? .94 : 1.02) && abs(p.x) < .4 || arm(p) > -.02) && !(p.z > .02 && p.y > 1.24 && abs(p.x) < .075) /* what the open collar shows */); if (breeches) hide.push(blouse ? p => abs(p.x) < .24 && p.y > (high ? .40 : .50) && p.y < 1.06 : { f: p => min(.24 - abs(p.x), p.y - (high ? .41 : .51), .974 - p.y), keep: .003 }); if (boots) hide.push(cut_ ? { f: p => rim(cut_, p.z) - p.y, keep: .009 } : p => p.y < .43); if (R.tucked) hide.push(p => p.y < 1.0 && abs(p.x) < .3);
  { const g = sew(L); R.kit.visible = !!g; if (g) fit(R.kit, g); }
  { const g = skinFor(R, [keys, blouse, breeches, boots && w.feet, !!R.tucked].join(), hide); R.flesh.visible = !!g; if (g) fit(R.flesh, g); }
  // one rough hull throws her shadow as long as she wears what it was made from; otherwise every piece throws its own
  let hull = null; R.root.traverse(o => { if (o.userData.shade) hull = o; }); const same = !naked && !R.tucked; if (hull) hull.castShadow = same; for (const m of [M.Shirt, M.Breeches, M.Boots, M.boot, M.belt, R.flesh, R.face]) m.castShadow = hull ? !same : true;
}
/** the look she has while the game loads */
export function first(R, sk, bind) { const K = new Kit(R); kit(K, R, { rolled: 1, neck: 'scarf', belt: 'belt' }); R.kit = K.mesh(kitMat(true), sk, bind); R.kit.name = 'Kit'; R.fore.parent.add(R.kit); }
/** the cutting table, lent out: other people on the island wear the same clothes, see crew.js */
export const shop = { TOP, LEGS, OVER, BELTS, SMALL, OPEN, KERCHIEF, METAL, LINEN, JERSEY, STRIPES, stuff, cut, pare, piece: (R, build) => { const K = new Kit(R), cuts = build(K) || []; return { K, cuts }; }, parts, wide, joined, outer, reach, jacket, collarOf, buttons, bandolier, neckbandana, bootCuffs, girdle, buckle, hang, round, legsOf, straight, sleeve, along, arm, neck, calm, inside, undone, openNeck, cord, curve };
