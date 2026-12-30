// The small things she puts on: hats, what sits in her hair, flowers round the arm, and shoes. Bodies of cloth are in clothes.js.
// All but the hats become part of her one kit mesh; the hats hang on R.hat, because the wind and horses take that.
import * as THREE from 'three';
import { Kit, kitMat, strawMat } from './dress.js';
import { tint, soften } from './dye.js';
import { lame, strap, clasp, hide, along, upright, near, BRASS } from './armour.js';
import { LIFT } from './dress.js';
import { cut, nearest } from './clothes.js';
import { knighthelm, hidehelm, plume } from './helms.js';
import { carve, EAR } from './mask.js';
import { JUTE, WOVEN, GLOSS, SATIN, SKULLS } from './stuffs.js';
const { PI, sin, cos, abs, max, min, hypot, sqrt, sign } = Math, V = THREE.Vector3, v = (x = 0, y = 0, z = 0) => new V(x, y, z), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, RAD = PI / 180;
/** kinds of stuff, see KINDS in dress.js */
const CLOTH = .02, LEATHER = 1, PALM = 6, WOOD = 8, COCO = 9, PLAIN = 10;
const dice = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** a pack of triangles, and how far out it reaches from a point in a direction */
const pack = L => new Float32Array(L.flatMap(t => t.flatMap(p => [p.x, p.y, p.z])));
function reach(T, o, d) {
  let far = 0; for (let i = 0; i < T.length; i += 9) {
    const ax = T[i], ay = T[i + 1], az = T[i + 2], e1x = T[i + 3] - ax, e1y = T[i + 4] - ay, e1z = T[i + 5] - az, e2x = T[i + 6] - ax, e2y = T[i + 7] - ay, e2z = T[i + 8] - az, px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x, D = e1x * px + e1y * py + e1z * pz; if (abs(D) < 1e-12) continue;
    const tx = o.x - ax, ty = o.y - ay, tz = o.z - az, u = (tx * px + ty * py + tz * pz) / D; if (u < -1e-4 || u > 1.0001) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, w = (d.x * qx + d.y * qy + d.z * qz) / D; if (w < -1e-4 || u + w > 1.0001) continue; far = max(far, (e2x * qx + e2y * qy + e2z * qz) / D);
  } return far;
}
export const tris = (R, names, keep) => { const L = []; R.body.traverse(m => { if (!m.isSkinnedMesh || !names.includes(m.material.name)) return; const P = m.geometry.userData.full || m.geometry.attributes.position, I = m.geometry.index; for (let i = 0; i + 2 < I.count; i += 3) { const t = [0, 1, 2].map(q => new V().fromBufferAttribute(P, I.getX(i + q))); if (keep(t[0])) L.push(t); } }); return pack(L); }; /* full: her head with the hair on it (scalp.js) */
/** made once, then only copied: she changes her clothes in no time */
const KEEP = new Map();
export const kept = (id, f, key = () => '') => (K, F, R, w) => {
  const k = id + key(w); let q = KEEP.get(k); if (!q) { q = new Kit(R); q.hide = f(q, F, R, w) || []; KEEP.set(k, q); }
  const b = K.p.length / 3, add = (a, l) => { for (const e of l) a.push(e); }; add(K.p, q.p); add(K.c, q.c); add(K.si, q.si); add(K.sw, q.sw); for (const i of q.i) K.i.push(b + i); for (const i in q.n) K.n[b + +i] = q.n[i]; for (const i in q.h) K.h[b + +i] = q.h[i]; return q.hide;
};

// ---- on her head ----
export const C = v(0, 1.615, -.075);
/** the way out from the middle of her head: a round from the front to her left, e up; both in degrees */
export const out = (a, e) => v(sin(a * RAD) * cos(e * RAD), sin(e * RAD), cos(a * RAD) * cos(e * RAD));
/** a line round the head by its height in front, at the sides and behind */
export const line = (f, s, b) => { const B = (f - b) / 2, q = (f + b) / 2, D = (q - s) / 2, A = (q + s) / 2; return a => A + B * cos(a * RAD) + D * cos(2 * a * RAD); };
let SKULL = null; const skull = R => SKULL ??= tris(R, ['head', 'hair'], p => p.y > 1.50 && abs(p.x) < .083);
/** how far out her head is that way. The model's old hair is up to 7 mm thicker on her right: the closer side counts for both */
const FAR = new Map(), far = (R, d) => { const k = [abs(d.x), d.y, d.z].map(q => Math.round(q * 4096)).join(); let r = FAR.get(k); if (r === undefined) { const T = skull(R), m = v(-d.x, d.y, d.z); FAR.set(k, r = min(reach(T, C, d), reach(T, C, m))); } return r; };
/** a place on her head, h above the hair */
export const spot = (R, a, e, h = 0) => { const d = out(a, e); return C.clone().addScaledVector(d, far(R, d) + h); };
export const onHead = K => { const w = [[K.bone('Head'), 1]]; return () => w; };
/** the same line, taut: small hollows are bridged */
export function loop(R, el, n, h) { const L = Array.from({ length: n }, (_, i) => { const a = i / n * 360, d = out(a, el(a)); return { a, d, r: far(R, d) }; }), r = L.map(q => q.r); return L.map((q, i) => ({ ...q, r: max(r[i], (r[(i + 1) % n] + r[(i + n - 1) % n]) / 2, (r[(i + 2) % n] + r[(i + n - 2) % n]) / 2) + h })); }
/** a band with edges that turn in. half: how wide, in degrees up and down */
function band(K, R, el, half, h, col, fold = 0) {
  const n = 56, ROW = [[-1, -.0055], [-1, .0002], [-.55, .0012], [0, .0016], [.55, .0012], [1, .0002], [1, -.0055]], L = ROW.map(([k, o]) => loop(R, a => el(a) + k * half(a), n, h + o)); /* one ring for each row */
  K.sheet(n, ROW.length - 1, (u, t) => { const j = Math.round(t * (ROW.length - 1)), i = Math.round(u * n) % n, q = L[j][i], f = fold && j > 0 && j < 6 ? fold * sin(q.a * .19 + j * 2.1) * sin(q.a * .073 + j) : 0; return C.clone().addScaledVector(q.d, q.r + f).toArray(); }, (u, t) => { const k = .90 + .16 * sin(t * 9 + u * 40); return [col[0] * k, col[1] * k, col[2] * k, col[3]]; }, onHead(K), true);
}
/** a round cord along points */
export function tube(K, L, r, col, wt, sides = 5) {
  const n = L.length - 1, F = []; let s = null; L.forEach((p, i) => { const t = v().subVectors(L[min(n, i + 1)], L[max(0, i - 1)]).normalize(); s = (s ? s : abs(t.y) < .9 ? v(0, 1, 0) : v(1, 0, 0)).clone(); s.addScaledVector(t, -s.dot(t)).normalize(); F.push([s, v().crossVectors(t, s)]); }); const rr = typeof r === 'function' ? r : () => r;
  K.sheet(n, sides, (u, t) => { const i = Math.round(u * n), a = t * 2 * PI, [x, y] = F[i], q = rr(i / n); return L[i].clone().addScaledVector(x, cos(a) * q).addScaledVector(y, sin(a) * q).toArray(); }, col, wt);
}
/** a frame to put a flower on: z looks out of the flower */
export const frame = (z, up = v(0, 1, 0)) => { z = z.clone().normalize(); const x = v().crossVectors(up, z).normalize(); return { x, y: v().crossVectors(z, x), z }; };
/** a petal or a leaf: L long, W wide, starting at angle a, rising by lift, its edge cupped */
function petal(K, o, f, a, L, W, lift, cup, c0, c1, wt, { tip = .55, start = 0, nu = 2, nv = 3, wave = 0, end = .985 } = {}) {
  const d = f.x.clone().multiplyScalar(cos(a)).addScaledVector(f.y, sin(a)), s = v().crossVectors(f.z, d);
  K.sheet(nu, nv, (u, t) => { const w = W * sin(PI * min(1, mix(.16, 1, t ** tip) * end)) ** .75 * (u - .5), l = start + L * t, z = lift(t) * L + cup * (u * 2 - 1) ** 2 * W + wave * sin(t * 7 + a * 3) * (u - .5); return o.clone().addScaledVector(d, l).addScaledVector(s, w).addScaledVector(f.z, z).toArray(); }, (u, t) => { const k = .88 + .24 * abs(u - .5); return [0, 1, 2].map(i => mix(c0[i], c1[i], t) * k).concat(PLAIN); }, wt);
}
const LEAF = [lin('#33511f'), lin('#587a35')];
function rose(K, o, f, r, wt, c0 = lin('#5a0710'), c1 = lin('#c22236')) {
  for (let i = 0; i < 3; i++) petal(K, o.clone().addScaledVector(f.z, -.004), f, 1.1 + i * 2.1, r * 1.75, r * .85, t => .05 - .25 * t * t, .10, ...LEAF, wt, { tip: .8 });
  for (let i = 0; i < 15; i++) { const k = i / 14, a = i * 2.39996, q = mix(.16, 1, k); petal(K, o.clone().addScaledVector(f.z, r * (.42 * (1 - k))), f, a, r * mix(.42, .95, q), r * mix(.62, 1.20, q), t => mix(1.35, .46, k) * t ** .8 - (k > .5 ? .30 * t ** 5 : 0), mix(.5, .20, k), c0.map((c, j) => mix(c, c1[j], k * .6)), c1, wt, { start: r * .10 * k, nu: 4, nv: 5, tip: .7, end: .80 }); }
}
function sun(K, o, f, r, wt) {
  for (let i = 0; i < 34; i++) { const k = i % 2; petal(K, o.clone().addScaledVector(f.z, k * .0016), f, i / 34 * 2 * PI + (k ? .05 : 0), r * (.60 + .10 * sin(i * 5.1)), r * .24, t => (k ? .26 : .10) * t - .28 * t * t, .20, lin('#b86a08'), lin('#f6bd22'), wt, { start: r * .40, tip: .7 }); }
  const N = 14; K.sheet(N, 4, (u, t) => { const a = u * 2 * PI, q = r * .50 * (1 - t); return o.clone().addScaledVector(f.x, cos(a) * q).addScaledVector(f.y, sin(a) * q).addScaledVector(f.z, .0030 + .0070 * sqrt(max(0, 1 - (1 - t) ** 2)) - .0025 * ss(.6, 1, t)).toArray(); }, (u, t) => [...lin(t > .6 ? '#4a3414' : t > .3 ? '#2c1808' : '#5e3a12'), COCO], wt, true);
  for (let i = 0; i < 2; i++) petal(K, o.clone().addScaledVector(f.z, -.004), f, 3.7 + i * 1.6, r * 1.25, r * .62, t => .02 - .22 * t * t, .08, ...LEAF, wt, { tip: .8 });
}
/** a small open flower of five petals */
const bloom = (K, o, f, r, c0, c1, wt, a = 0) => { for (let i = 0; i < 5; i++) petal(K, o, f, a + i * 1.2566, r, r * .92, t => .42 * t - .22 * t * t, .16, c0, c1, wt, { tip: .75, end: .84, nv: 4 }); K.sheet(6, 2, (u, t) => { const b = u * 2 * PI, q = r * .24 * (1 - t); return o.clone().addScaledVector(f.x, cos(b) * q).addScaledVector(f.y, sin(b) * q).addScaledVector(f.z, .0010 + .0040 * t).toArray(); }, [...lin('#d79a1e'), PLAIN], wt, true); };
/** the knot of a band with two ends that hang down. d: which way out */
function knot(K, p, d, col, size, ends, wt) {
  const f = frame(d); K.sheet(8, 5, (u, t) => { const a = u * 2 * PI, e = (t - .5) * PI; return p.clone().addScaledVector(f.x, cos(a) * cos(e) * size * 1.25).addScaledVector(f.y, sin(a) * cos(e) * size * .9).addScaledVector(f.z, sin(e) * size * .85).toArray(); }, col, wt, true);
  ends.forEach(([x, len, w, curl]) => K.sheet(2, 6, (u, t) => { const s = (u - .5) * w * mix(.6, 1.25, t), q = t * len; return p.clone().addScaledVector(f.x, x * q + s).addScaledVector(f.y, -q * .92 - .02 * t * t + (t === 1 ? (u - .5) * w * .5 : 0)).addScaledVector(f.z, size * .3 + curl * sin(t * 2.6) + .004 * cos(u * 6)).toArray(); }, col, wt));
}
/** hair that falls over the back of her head, and over the knot of a band */
export const falls = w => /^(loose|longloose|bob|slick|wavy|curly)$/.test(w.hair) ? 1 : 0;
/** the same, and whether there is a knot to push a bone through */
export const tress = w => falls(w) + (w.head !== 'hairbone' ? 0 : /pony|bun|strands/.test(w.hair) ? 2 : /^(long)?plait$/.test(w.hair) ? 16 : /buzz|pixie|undercut/.test(w.hair) ? 4 : w.hair === 'curly' ? 8 : 0);
/** a bone as cartoons draw it: from a to b, two knobs at each end */
function knuckle(K, a, b, r, wt) { const c = [...lin('#e6dcc2'), COCO], d = v().subVectors(b, a).normalize(), y = v(0, 1, 0).addScaledVector(d, -d.y).normalize(); tube(K, Array.from({ length: 11 }, (_, i) => a.clone().lerp(b, i / 10)), t => r * (.82 + .62 * (2 * t - 1) ** 4), c, wt, 9); for (const [p, e] of [[a, -1], [b, 1]]) for (const s of [-1, 1]) { const o = p.clone().addScaledVector(y, s * r * 1.05).addScaledVector(d, e * r * .5), q = r * 1.42; K.sheet(11, 8, (u, t) => { const g = u * 2 * PI, h = t * PI; return [o.x + cos(g) * sin(h) * q, o.y - cos(h) * q, o.z - sin(g) * sin(h) * q]; }, c, wt, true); } }
const RING = line(39, 30, 4); // where a wreath sits
export const HEADS = {
  bandana: kept('bandana', (K, F, R, w) => { const el = line(37, 22, -8), c = [...lin('#9c2f27'), CLOTH]; band(K, R, el, a => mix(16, 6, ss(20, 165, abs((a + 180) % 360 - 180))), .0050, c, .0011); if (falls(w)) return; const p = spot(R, 180, el(180), .011); knot(K, p, out(180, -8), c, .011, [[.35, .085, .030, .014], [-.30, .070, .028, .010]], onHead(K)); }, falls),
  /** the same cloth, printed with skulls: what they wear */
  skullbandana: kept('skullbandana', (K, F, R, w) => { const el = line(37, 22, -8), c = [...lin('#17151a'), SKULLS]; band(K, R, el, a => mix(16, 6, ss(20, 165, abs((a + 180) % 360 - 180))), .0050, c, .0011); if (falls(w)) return; const p = spot(R, 180, el(180), .011); knot(K, p, out(180, -8), c, .011, [[.35, .085, .030, .014], [-.30, .070, .028, .010]], onHead(K)); }, falls),
  /** over her left eye; the cord runs up over the other brow and low behind that ear */
  eyepatch: kept('eyepatch', (K, F, R, w) => {
    const wt = onHead(K), dark = [...lin('#1c120c'), LEATHER], el = a => 12 - 14 * sin((a + 9) * RAD), n = 56, L = loop(R, el, n, .0030); const cover = falls(w) ? 11 : n / 2; tube(K, Array.from({ length: cover * 2 + 1 }, (_, i) => { const q = L[(i - cover + n) % n]; return C.clone().addScaledVector(q.d, q.r); }), .0019, dark, wt, 6); /* long hair hangs over the rest of the cord */
    const A = 16.5, E = 4.8, o = spot(R, A, E), f = frame(out(A * .55, 0)), edge = g => { const c = cos(g), s_ = sin(g); return [c * .0215, s_ * (s_ > 0 ? .0165 : .0195) * (1 - .10 * c)]; }, lay = (x, y, z) => { const d = o.clone().addScaledVector(f.x, x).addScaledVector(f.y, y).sub(C).normalize(); return C.clone().addScaledVector(d, reach(skull(R), C, d) + z); };
    K.sheet(32, 9, (u, t) => { const [x, y] = edge(u * 2 * PI), k = 1 - t, r = lay(x, y, .0016); const p = lay(x * k, y * k, 0).lerp(o.clone().addScaledVector(f.x, x * k).addScaledVector(f.y, y * k).addScaledVector(f.z, .0042 + .0022 * (1 - k * k)), ss(0, .35, t)), over = lay(x * k, y * k, .0024); return (t === 0 ? r : over.distanceTo(C) > p.distanceTo(C) ? over : p).toArray(); /* never under her brow */ }, (u, t) => t < .1 ? [...lin('#0d0806'), LEATHER] : dark, wt, true);
  }, falls),
  /** two gold rings, one in each ear */
  earring: kept('earring', (K, F, R) => {
    const wt = onHead(K), gold = [...lin('#e0ae35'), 2]; const T = tris(R, ['head'], p => p.y > 1.565 && p.y < 1.66 && abs(p.x) > .068 && p.z > -.12), low = { [-1]: null, 1: null };
    for (let i = 0; i < T.length; i += 3) { const s = sign(T[i]); if (abs(T[i]) > .0715 && (!low[s] || T[i + 1] < low[s].y)) low[s] = v(T[i], T[i + 1], T[i + 2]); }
    for (const s of [-1, 1]) { const p = low[s]; if (!p) continue; const n = 24, r = .0120; tube(K, Array.from({ length: n + 1 }, (_, i) => { const g = i / n * 2 * PI; return p.clone().add(v(s * (.0005 + .0022 * (1 - cos(g))), .003 - r + cos(g) * r, sin(g) * r)); }), t => .0011 + .0009 * sin(t * PI), gold, wt, 7); }
  }),
  /** wide rings of gold that swing */
  goldhoops: kept('goldhoops', (K, F, R) => { const wt = onHead(K), gold = [...lin('#e8b83e'), 2], T = tris(R, ['head'], p => p.y > 1.565 && p.y < 1.66 && abs(p.x) > .068 && p.z > -.12), low = { [-1]: null, 1: null }; for (let i = 0; i < T.length; i += 3) { const s = sign(T[i]); if (abs(T[i]) > .0715 && (!low[s] || T[i + 1] < low[s].y)) low[s] = v(T[i], T[i + 1], T[i + 2]); }
    for (const s of [-1, 1]) { const p = low[s]; if (!p) continue; const n = 40, r = .0245; tube(K, Array.from({ length: n + 1 }, (_, i) => { const g = i / n * 2 * PI; return p.clone().add(v(s * (.0010 + .0050 * (1 - cos(g))), .0035 - r + cos(g) * r, sin(g) * r * .97)); }), t => .0012 + .0010 * sin(t * PI) + .00025 * sin(t * PI * 60), gold, wt, 8); K.sheet(9, 6, (u, t) => { const a = u * PI * 2, e = t * PI, q = .0030; return [p.x + s * .0030 + cos(a) * sin(e) * q, p.y + .0010 - cos(e) * q, p.z + sin(a) * sin(e) * q]; }, gold, wt, true); }
  }),
  /** a wide cloth round her head, knotted over one ear, with two long ends */
  headsash: kept('headsash', (K, F, R) => { const el = line(33, 21, -8), c = [...lin('#a5432f'), CLOTH], wt = onHead(K); band(K, R, el, a => mix(12, 8, ss(20, 165, abs((a + 180) % 360 - 180))), .0058, c, .0015); const p = spot(R, 126, el(126), .012); knot(K, p, out(126, -6), c, .0125, [[.20, .205, .034, .016], [-.16, .165, .030, .012]], wt); }),
  headband: kept('headband', (K, F, R, w) => { const el = line(19, 17, -6), c = [...lin('#6d4426'), LEATHER], wt = onHead(K); band(K, R, el, () => 4.6, .0042, c); const n = 40, L = loop(R, el, n, .0066), pts = k => Array.from({ length: n + 1 }, (_, i) => { const q = L[i % n], e = out(q.a, el(q.a) + k * 2.1 * sin(q.a * RAD * 20)); return C.clone().addScaledVector(e, q.r); }); tube(K, pts(1), .0010, [...lin('#c9a56b'), LEATHER], wt, 3); tube(K, pts(-1), .0010, [...lin('#c9a56b'), LEATHER], wt, 3); if (falls(w)) return; const p = spot(R, 158, el(158), .008); knot(K, p, out(158, -4), c, .006, [[.22, .105, .007, .008], [-.12, .085, .007, .006]], wt); }, falls),
  feather: kept('feather', (K, F, R) => {
    const wt = onHead(K), b = spot(R, 112, 24, .003), d = v(.16, .80, -.60).normalize(), s = v().crossVectors(d, out(112, 24)).normalize(), z = v().crossVectors(s, d), len = .165, at = t => b.clone().addScaledVector(d, len * (t - .16)).addScaledVector(z, .020 * t * t).addScaledVector(s, -.012 * t * t), wide = t => .0165 * sin(PI * min(1, .10 + .90 * t ** .75)) ** .6 * ss(.10, .22, t);
    for (const e of [-1, 1]) K.sheet(4, 16, (u, t) => at(t).addScaledVector(s, e * u * wide(t) * (1 + .05 * sin(t * 60 + e * 2) * (u > .8 ? 1 : 0)) * (abs(t - .56 - e * .05) < .02 ? 1 - .45 * u : 1)).addScaledVector(d, -.010 * u * u + .006 * u).addScaledVector(z, .0035 * u).toArray(), (u, t) => { const k = .5 + .5 * sin(t * 34 + u * 2.2), a = lin('#eadfc8'), q = lin('#6b4526'); return a.map((c, i) => mix(c, q[i], (.18 + .55 * ss(.45, 1, t)) * k)).concat(PLAIN); }, wt); tube(K, Array.from({ length: 9 }, (_, i) => at(i / 8 * .96)), t => mix(.0016, .0004, t), [...lin('#f1e6cd'), PLAIN], wt, 4);
  }),
  hairrose: kept('hairrose', (K, F, R) => rose(K, spot(R, 80, 27, .010), frame(out(62, 20)), .0245, onHead(K))),
  hairsun: kept('hairsun', (K, F, R) => sun(K, spot(R, 78, 27, .011), frame(out(60, 20)), .040, onHead(K))),
  /** through the knot, or, where there is none, through the hair on top */
  hairbone: kept('hairbone', (K, F, R, w) => { const wt = onHead(K), kind = tress(w), low = kind === 16, tied = kind === 2 || low, o = low ? v(0, 1.590, -.174) : tied ? v(0, 1.667, -.176) : spot(R, 180, 78, kind === 4 ? -.0125 : kind === 9 ? .0080 : -.0050), l = tied ? .104 : kind === 9 ? .090 : .068, d = v(1, tied ? .16 : .10, tied ? 0 : .10).normalize(); knuckle(K, o.clone().addScaledVector(d, -l), o.clone().addScaledVector(d, l), .0062, wt); }, tress),
  /** an old face of wood, held by a cord over her hair, or under it when it hangs */
  woodmask: kept('woodmask', (K, F, R, w) => { const wt = onHead(K); carve(K, wt, tube); const n = 60, el = line(12, 14, 6), L = loop(R, el, n, .0030), c = [...lin('#8a6c43'), PLAIN]; for (const s of [-1, 1]) { const e = EAR(s), P = [e]; for (let i = 13; i <= (falls(w) ? 15 : 30); i++) { const q = L[(s * i + n) % n]; P.push(C.clone().addScaledVector(q.d, q.r)); } tube(K, P, .0021, c, wt, 6); } if (!falls(w)) { const p = spot(R, 180, el(180), .006); knot(K, p, out(180, 0), c, .0060, [[.30, .050, .004, .004], [-.36, .040, .004, .004]], wt); } }, falls),
  thorncrown: kept('thorncrown', (K, F, R) => {
    const n = 72, wt = onHead(K), L = loop(R, RING, n, .0062), rnd = dice(77), brown = ['#5b432b', '#6d5335', '#4a3622'].map(lin); for (let k = 0; k < 3; k++) { const P = Array.from({ length: n + 1 }, (_, i) => { const q = L[i % n], t = q.a * RAD * 7 + k * 2.094; return C.clone().addScaledVector(out(q.a, RING(q.a) + 2.7 * sin(t)), q.r + .0044 * cos(t) + .0008 * sin(i * 2.3 + k)); }); tube(K, P, t => .0026 + .0005 * sin(t * 90 + k), [...brown[k], WOOD], wt);
      for (let i = 0; i < 15; i++) { const j = (i * 5 + k * 2) % n, o = P[j], a = L[j].a, d = out(a + (rnd() - .5) * 70, RING(a) + (rnd() - .35) * 80); tube(K, [o, o.clone().addScaledVector(d, .006), o.clone().addScaledVector(d, .010 + rnd() * .006)], t => .0017 * (1 - t) + .0001, [...lin('#8b6a42'), WOOD], wt, 4); } }
    for (let i = 0; i < 9; i++) { const a = i * 40 + rnd() * 20, d = out(a, RING(a) + 14); petal(K, spot(R, a, RING(a) + 2, .012), frame(d), rnd() * 6.28, .021, .013, t => .2 * t, .15, ...LEAF, wt, { tip: .8 }); } rose(K, spot(R, 48, RING(48) + 1, .013), frame(out(44, 24)), .0135, wt); rose(K, spot(R, 64, RING(64) - 2, .012), frame(out(66, 20)), .0100, wt);
  }),
  crown: kept('crown', (K, F, R) => {
    const n = 48, wt = onHead(K), L = loop(R, RING, n, .0065), rnd = dice(41); for (let k = 0; k < 2; k++) tube(K, Array.from({ length: n + 1 }, (_, i) => { const q = L[i % n], t = q.a * RAD * 6 + k * PI; return C.clone().addScaledVector(out(q.a, RING(q.a) + 1.8 * sin(t)), q.r + .0030 * cos(t)); }), .0024, [...lin('#4f6b2e'), PLAIN], wt);
    const c = [['#f3c9d2', '#ff8fa6'], ['#fff1c8', '#fffaf0'], ['#c93a1c', '#ff9a4a'], ['#a81d38', '#ef4a62'], ['#7b62b8', '#c3aef0']].map(q => q.map(lin)); for (let i = 0; i < 19; i++) { const a = i / 19 * 360 + rnd() * 5, e = RING(a) + (i % 3 - 1) * 3.4, r = .0165 + .0055 * rnd(), [p, q] = c[(i * 2 + (i % 4 === 3 ? 1 : 0)) % 5]; bloom(K, spot(R, a, e, .0115), frame(out(a + (rnd() - .5) * 26, e + 12 + rnd() * 14)), r, p, q, wt, rnd() * 6); if (i % 2) petal(K, spot(R, a + 9, e, .0085), frame(out(a, e + 20)), rnd() * 6.28, .026, .014, t => .15 * t, .12, ...LEAF, wt, { tip: .8 }); }
  }),
};

// ---- round her left wrist ----
/** places round the wrist: at(angle, how far off the skin, how far along the arm) gives a point and the way out */
export const wrist = (K, F, R) => { const J = R.J, a = J.LeftForeArm.bp, b = J.LeftHand.bp, ax = v().subVectors(b, a).normalize(), o = a.clone().lerp(b, .93), f = frame(ax, v(0, 0, 1)), T = pack(F.T.map(t => t.map(q => F.P[q])).filter(t => t[0].distanceTo(o) < .09)), W = [[K.bone('LeftForeArm'), .6], [K.bone('LeftHand'), .4]]; return { ax, wt: () => W, at: (g, h, s = 0) => { const d = f.x.clone().multiplyScalar(cos(g)).addScaledVector(f.y, sin(g)), q = o.clone().addScaledVector(ax, s); return [q.addScaledVector(d, max(.018, reach(T, q, d)) + h), d]; } }; };
const PEARL = 9;
/** a point of bone in a seat of leather. d: where it points */
export function spike(K, p, d, x, y, r, l, wt) { const c = lin('#e3d7ba'), R_ = [1.35, 1.30, 1.02, .98, .74, .42, .06], H = [0, .05, .10, .14, .45, .75, 1]; K.sheet(9, 6, (u, t) => { const i = Math.round(t * 6), a = u * 2 * PI; return p.clone().addScaledVector(x, cos(a) * r * R_[i]).addScaledVector(y, sin(a) * r * R_[i]).addScaledVector(d, l * H[i]).toArray(); }, (u, t) => t < .3 ? [...lin('#4a2f1c'), LEATHER] : [...c.map(q => q * (.72 + .34 * t)), PEARL], wt, true); }
export const BANDS = {
  flowerband: kept('flowerband', (K, F, R) => {
    const { ax, wt, at } = wrist(K, F, R), rnd = dice(19); for (let k = 0; k < 2; k++) tube(K, Array.from({ length: 29 }, (_, i) => { const g = i / 28 * 2 * PI; return at(g, .0028 + .0012 * cos(g * 5 + k * PI), .0022 * sin(g * 5 + k * PI))[0]; }), .0016, [...lin('#4f6b2e'), PLAIN], wt, 4);
    const c = [['#f3c9d2', '#ff8fa6'], ['#fff1c8', '#fffaf0'], ['#c93a1c', '#ff9a4a']].map(q => q.map(lin)); for (let i = 0; i < 9; i++) { const g = i / 9 * 2 * PI + rnd() * .2, [p, d] = at(g, .0055, (i % 2 - .5) * .006), [x, y] = c[i % 3]; bloom(K, p, frame(d, ax), .0095 + .003 * rnd(), x, y, wt, rnd() * 6); if (i % 2) petal(K, at(g + .3, .004)[0], frame(d, ax), rnd() * 6.28, .014, .008, t => .15 * t, .12, ...LEAF, wt, { tip: .8 }); }
  }),
  /** three strands of rope that go over and under each other */
  ropeband: kept('ropeband', (K, F, R) => { const { wt, at } = wrist(K, F, R); for (let k = 0; k < 3; k++) tube(K, Array.from({ length: 49 }, (_, i) => { const g = i / 48 * 2 * PI, q = g * 6 + k * 2.094; return at(g, .0036 + .0016 * cos(q), .0042 * sin(q))[0]; }), .0022, [...lin(['#b09468', '#9c8258', '#c0a678'][k]), PLAIN], wt, 5); const [p, d] = at(.7, .006); knot(K, p, d, [...lin('#b09468'), PLAIN], .0052, [[.3, .026, .004, .004], [-.4, .020, .004, .004]], wt); }),
  /** a cuff of leather with three studs */
  leatherband: kept('leatherband', (K, F, R) => { const { ax, wt, at } = wrist(K, F, R), c = [...lin('#4a2816'), LEATHER], E = [[.0004, -.0150], [.0034, -.0145], [.0038, 0], [.0034, .0145], [.0004, .0150]]; K.sheet(40, 4, (u, t) => { const [h, s] = E[Math.round(t * 4)]; return at(u * 2 * PI, h, s - .006)[0].toArray(); }, c, wt, true); for (const s of [-.0118, .0118]) tube(K, Array.from({ length: 41 }, (_, i) => at(i / 40 * 2 * PI, .0038, s - .006)[0]), .0006, [...lin('#c9a56b'), LEATHER], wt, 3);
    for (const g of [-.42, 0, .42]) { const [p, d] = at(g + PI / 2, .0036, -.006), x = v().crossVectors(d, ax).normalize(); K.sheet(10, 4, (u, w) => { const a = u * 2 * PI, e = w * PI / 2, r = .0040; return p.clone().addScaledVector(x, cos(a) * cos(e) * r).addScaledVector(ax, sin(a) * cos(e) * r).addScaledVector(d, sin(e) * r * .8).toArray(); }, [...lin('#b8924c'), 2], wt, true); } }),
  /** a cuff of dark leather and a row of bone points */
  spikeband: kept('spikeband', (K, F, R) => { const { ax, wt, at } = wrist(K, F, R), c = [...lin('#2f1d13'), LEATHER], E = [[.0004, -.0135], [.0034, -.0130], [.0040, 0], [.0034, .0130], [.0004, .0135]]; K.sheet(40, 4, (u, t) => { const [h, s] = E[Math.round(t * 4)]; return at(u * 2 * PI, h, s - .008)[0].toArray(); }, c, wt, true); for (const s of [-.0108, .0108]) tube(K, Array.from({ length: 41 }, (_, i) => at(i / 40 * 2 * PI, .0040, s - .008)[0]), .0006, [...lin('#a5835a'), LEATHER], wt, 3); for (let i = 0; i < 9; i++) { const [p, d] = at(i / 9 * 2 * PI, .0034, -.008), x = v().crossVectors(d, ax).normalize(); spike(K, p, d, x, ax, .0052, .0185, wt); } }),
  beadband: kept('beadband', (K, F, R) => { const { ax, wt, at } = wrist(K, F, R), n = 15; for (let i = 0; i < n; i++) { const [p, d] = at(i / n * 2 * PI, .0036), r = .0050 + .0006 * sin(i * 2.4), x = v().crossVectors(d, ax).normalize(), c = [...lin(['#8a5a34', '#5c3a22', '#8a5a34', '#b98552'][i % 4]), WOOD]; K.sheet(9, 6, (u, w) => { const g = u * PI * 2, e = w * PI; return p.clone().addScaledVector(x, cos(g) * sin(e) * r).addScaledVector(ax, sin(g) * sin(e) * r).addScaledVector(d, cos(e) * r).toArray(); }, c, wt, true); } }),
  /** teeth of snakes, all pointing at her fingers */
  toothband: kept('toothband', (K, F, R) => { const { ax, wt, at } = wrist(K, F, R); tube(K, Array.from({ length: 37 }, (_, i) => at(i / 36 * 2 * PI, .0026)[0]), .0016, [...lin('#4a2f1c'), LEATHER], wt, 5); for (let i = 0; i < 11; i++) { const g = i / 11 * 2 * PI, [p, d] = at(g, .0036), x = v().crossVectors(d, ax).normalize(), l = .017 + .003 * sin(i * 2.7); K.sheet(7, 6, (u, w) => { const a = u * 2 * PI, r = .0026 * (1 - w) ** .7; return p.clone().addScaledVector(x, cos(a) * r).addScaledVector(d, sin(a) * r + .004 * sin(w * 2.4)).addScaledVector(ax, l * w - .002).toArray(); }, [...lin(i % 2 ? '#efe6cf' : '#e0d2b0'), PEARL], wt, true); } }),
  shellband: kept('shellband', (K, F, R) => { const { ax, wt, at } = wrist(K, F, R), cs = ['#f3dcc4', '#e8b79c', '#f7efe2', '#d99a82'].map(lin); tube(K, Array.from({ length: 37 }, (_, i) => at(i / 36 * 2 * PI, .0024)[0]), .0011, [...lin('#b99f74'), PLAIN], wt, 4); for (let i = 0; i < 9; i++) { const [p, d] = at(i / 9 * 2 * PI, .0028), x = v().crossVectors(d, ax).normalize(), r = .0092; K.sheet(12, 4, (u, w) => { const a = (u - .5) * 2.5, l = r * 1.2 * w * (1 + .05 * cos(a * 14)); return p.clone().addScaledVector(x, sin(a) * l).addScaledVector(ax, cos(a) * l - .004).addScaledVector(d, .0006 + .0036 * sin(PI * min(1, w * .92 + .04))).toArray(); }, [...cs[i % 4], PEARL], wt); } }),
  pearlband: kept('pearlband', (K, F, R) => {
    const { ax, wt, at } = wrist(K, F, R), n = 19, c = ['#f6efe6', '#efe2dc', '#e9ebe6'].map(h => [...lin(h), PEARL]); tube(K, Array.from({ length: 29 }, (_, i) => at(i / 28 * 2 * PI, .0026)[0]), .0008, [...lin('#cfc3ae'), PLAIN], wt, 4);
    for (let i = 0; i < n; i++) { const [p, d] = at(i / n * 2 * PI, .0032), r = .0040 + .0005 * sin(i * 2.4), x = v().crossVectors(d, ax).normalize(); K.sheet(9, 6, (u, w) => { const g = u * PI * 2, e = w * PI; return p.clone().addScaledVector(x, cos(g) * sin(e) * r).addScaledVector(ax, sin(g) * sin(e) * r).addScaledVector(d, cos(e) * r).toArray(); }, c[i % 3], wt, true); }
  }),
  /** two rows of coral, set close, with a pearl now and then */
  coralcuffs: kept('coralcuffs', (K, F, R) => {
    const { ax, wt, at } = wrist(K, F, R), c = ['#c9402f', '#dd6a50', '#b83526'].map(h => [...lin(h), GLOSS]), pale = [...lin('#f1e2d2'), GLOSS]; for (const [k, off] of [-.020, -.0085, .003].entries()) for (let i = 0; i < 21; i++) { const [p, d] = at((i + k * .5) / 21 * 2 * PI, .0030, off + .0008 * sin(i * 2.7 + k)), x = v().crossVectors(d, ax).normalize(), q = (i + k * 3) % 7 === 0, r = .0050 + .0006 * sin(i * 3.1 + k); K.sheet(8, 5, (u, w) => { const g = u * PI * 2, e = w * PI, l = q ? 1 : 1 + .10 * sin(g * 3 + i); return p.clone().addScaledVector(x, cos(g) * sin(e) * r * l).addScaledVector(ax, sin(g) * sin(e) * r * 1.15 * l).addScaledVector(d, cos(e) * r * .9).toArray(); }, q ? pale : c[(i + k) % 3], wt, true); }
  }),
  /** two bands from a small loom and a plait between them, the ends tied */
  wovenbands: kept('wovenbands', (K, F, R) => {
    const { wt, at } = wrist(K, F, R), fr = along(R, 'LeftForeArm', 'LeftHand', v(0, 1, 0)), T = near(F, p => p.x > .40 && p.x < .56 && p.y > 1), c = [...lin('#b8792f'), WOVEN + .6], cols = ['#b8792f', '#2f7476', '#a83e30'].map(h => [...lin(h), 11]), s = fr.len * .93; for (const [q, h] of [[-.0235, .0080], [.0045, .0080]]) lame(K, T, fr, { a0: 0, a1: 2 * PI, s0: s + q - h, s1: s + q + h, nu: 26, nv: 2, off: .0024, col: c, wt, closed: 1, soft: 2, thick: .0018 });
    for (let k = 0; k < 3; k++) tube(K, Array.from({ length: 61 }, (_, i) => { const g = i / 60 * 2 * PI, q = g * 8 + k * 2.094; return at(g, .0028 + .0013 * cos(q * 2), -.0095 + .0034 * sin(q))[0]; }), .0019, cols[k], wt, 5); const [p, d] = at(.9, .0062, -.0095); knot(K, p, d, cols[2], .0040, [[.35, .034, .0045, .005], [-.45, .026, .0045, .004]], wt);
  }),
};

// ---- on her feet ----
/** her left foot as she was modelled: how wide and how high it is at z; and who carries a place on it */
let FOOT = null; const foot = F => FOOT ??= (() => {
  const T = F.T.map(t => t.map(q => F.P[q])).filter(t => t[0].x > .03 && t.some(p => p.y < .16)), S = []; for (let i = 0; i <= 50; i++) { const z = mix(-.1165, .1325, i / 50), L = []; for (const t of T) for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3]; if ((a.z - z) * (b.z - z) < 0) L.push(a.clone().lerp(b, (z - a.z) / (b.z - a.z))); } const low = L.filter(p => p.y < .034); S.push({ z, a: min(...low.map(p => p.x)), b: max(...low.map(p => p.x)), top: max(...L.map(p => p.y)) }); }
  const by = z => { const k = min(49.999, max(0, (z + .1165) / .249 * 50)), i = Math.floor(k), t = k - i, p = S[i], q = S[i + 1]; return { a: mix(p.a, q.a, t), b: mix(p.b, q.b, t), top: mix(p.top, q.top, t) }; }; return { S, by, T: pack(T) };
})();
const both = f => { f(1); f(-1); };
const onFoot = (K, s) => { const S = s > 0 ? 'Left' : 'Right', a = K.bone(S + 'Foot'), b = K.bone(S + 'ToeBase'); return p => { const t = ss(.045, .085, p[2]); return [[a, 1 - t], [b, t]]; }; };
/** how high her skin is over a place of the ground */
const skin = (F, x, z) => { const o = v(x, -.05, z), r = reach(foot(F).T, o, v(0, 1, 0)); return r ? min(.16, r - .05) : 0; };
/** a soft line through [place, value] */
const tab = (T, z) => { let i = 0; while (i < T.length - 2 && z > T[i + 1][0]) i++; const [a, p] = T[i], [b, q] = T[i + 1], m0 = i ? (q - T[i - 1][1]) / (b - T[i - 1][0]) : (q - p) / (b - a), m1 = i < T.length - 2 ? (T[i + 2][1] - p) / (T[i + 2][0] - a) : (q - p) / (b - a), h = b - a, x = min(1, max(0, (z - a) / h)); return p * (1 + 2 * x) * (1 - x) ** 2 + m0 * h * x * (1 - x) ** 2 + q * x * x * (3 - 2 * x) + m1 * h * x * x * (x - 1); };
/** how high the satin shoe reaches, from heel to toe */
export const pumpRim = z => tab([[-.1225, .0600], [-.095, .0540], [-.045, .0400], [.005, .0335], [.045, .0345], [.070, .0405]], z);
/** and how far up her skin is left out below it: under the toe cap less, or the edge would gape */
export const pumpSkin = z => mix(pumpRim(z) - .0030, .0180, ss(.015, .045, z));
/** where the back of her heel is, by height */
const heelBack = y => tab([[0, -.1060], [.012, -.1126], [.025, -.1164], [.040, -.1152], [.055, -.1093], [.070, -.1031], [.10, -.0985]], y);
/** pointed, on a slim heel. The toe is drawn; behind it the shoe lies on her skin. Drawn flat: LIFT raises her heel and the shoe together. shaft: the same as a boot up to the knee */
const heels = (id, hue, line, mat = SATIN, shaft = 0) => kept(id, (K, F0) => {
    const red = [...lin(hue), mat], sole = [...lin('#1c1012'), LEATHER], gold = [...lin(line), line === hue ? mat : 2], Z0 = -.1225, Z1 = .1270, F = { ...F0, T: F0.T.filter(t => t.every(k => F0.P[k].y < .125 && abs(F0.P[k].x) > .03)) }, snug = shaft ? .0032 : .0022;
    const half = z => z < -.1025 ? .0300 * sqrt(max(0, (z - Z0) / .020)) : tab([[-.1025, .0300], [-.087, .0362], [-.06, .0378], [-.03, .0384], [.005, .0408], [.040, .0436], [.070, .0436], [.086, .0405], [.102, .0320], [.117, .0190], [Z1, .0045]], z), mid = z => tab([[-.1225, .127], [-.06, .1275], [0, .1425], [.055, .1500], [.086, .1485], [.106, .1440], [Z1, .1395]], z), top = z => tab([[-.1225, .094], [-.02, .090], [.030, .062], [.055, .0480], [.075, .0386], [.092, .0318], [.110, .0240], [Z1, .0130]], z), ZS = [...Array.from({ length: 24 }, (_, i) => mix(Z0, .040, 1 - cos(PI / 2 * i / 24))), ...Array.from({ length: 13 }, (_, i) => .070 - .030 * (1 - i / 12) ** 2), ...Array.from({ length: 12 }, (_, i) => mix(.070, Z1, sin(PI / 2 * (i + 1) / 12)))], NV = ZS.length - 1, NU = 30, open = z => { const h = top(z), t = min(1, max(0, (.070 - z) / .030)); return PI - (PI - Math.acos(max(-1, min(1, 1 - 2 * min(.78, pumpRim(z) / h))))) * sqrt(t * (2 - t)); };
    const at = (s, z, th, o = 0) => { const a = sin(th), b = cos(th), low = b > 0, W = half(z) + o, H = top(z), y = max(-.0015, H / 2 * (1 - sign(b) * abs(b) ** (low ? .62 : .85))), p = v(mid(z) + W * sign(a) * abs(a) ** (low ? .50 : .86), y, z + (heelBack(y) - snug - Z0) * ss(-.050, Z0, z)), k = ss(.005, .016, y) * ss(.094, .074, z); if (k > 0) { const q = nearest(F, p), g = q.p.addScaledVector(q.n, snug + .0027 * ss(.015, .045, z) + o); p.x = mix(p.x, g.x, k); p.z = mix(p.z, g.z, k); p.y = mix(p.y, g.y, k * ss(.0, .05, z)); } p.x *= s; return p; }, zs = t => ZS[Math.round(t * NV)]; /* rows lie close together where the opening ends in front */
    both(s => { const wt = onFoot(K, s), S = s > 0 ? 'Left' : 'Right', bone = () => [[K.bone(S + 'Foot'), 1]]; K.sheet(NU, NV, (u, t) => { const z = zs(t); return t > .999 ? [s * mid(Z1), .0050, Z1 + .0012] : at(s, z, mix(-1, 1, u) * open(z)).toArray(); }, (u, t) => abs(u - .5) < .17 * ss(.88, .74, t) && zs(t) > -.052 ? sole : red, wt);
      if (!shaft) tube(K, Array.from({ length: 69 }, (_, i) => { const e = i < 34.5 ? -1 : 1, k = 1 - abs(i - 34) / 34, z = k < .5 ? mix(Z0 + .0002, .040, (k * 2) ** 1.3) : .0699 - .0299 * (2 - k * 2) ** 2; return i === 34 ? at(s, .0700, PI, .0004) : at(s, z, e * open(z), .0004); }), .0011, gold, wt, 5);
      /* the heel: it takes up the whole seat, then draws in fast and goes straight down at the back */
      K.sheet(20, 12, (u, t) => { const a = u * PI * 2, c = cos(a), d = sin(a), k = ss(0, .80, t) ** .50, w = mix(.0292, .0052, k), l0 = mix(.0270, .0056, k), back = mix(-.1128, -.1118, t) + .0022 * sin(PI * t), y = mix(.0070, -LIFT + .0030, t); return [s * (mix(.1268, .1262, t) + sign(c) * abs(c) ** .85 * w), y - .004 * (1 - t) * max(0, d), back + l0 + l0 * d]; }, red, bone, true);
      K.sheet(14, 2, (u, t) => { const a = u * PI * 2, r = t < .6 ? 1 : .02; return [s * (.1262 + cos(a) * .0054 * r), t < .1 ? -LIFT + .0032 : -LIFT + .0004, -.1062 + sin(a) * .0058 * r]; }, sole, bone, true); });
    if (!shaft) return [{ f: p => min(abs(p.x) - .03, max(pumpSkin(p.z) - p.y, min(p.z - .0725, .075 - p.y))), keep: .0008 }];
    /* the shaft lies over the whole foot and dives into the toe cap and the sole, so there is no edge to see */
    const folds = p => .0014 * sin(p.y * 190 + p.z * 34) * ss(.075, .10, p.y) * ss(.19, .13, p.y);
    cut(K, F0, p => min(abs(p.x) - .02, p.y - .006, shaft + .012 * ss(-.05, .04, p.z) - p.y, .080 - p.z), { off: p => mix(.0060, .0066, ss(.045, .11, p.y)) * ss(.006, .022, p.y) * ss(.078, .046, p.z) + folds(p) + .0085 * ss(shaft - .075, shaft, p.y), col: () => red, plain: 4, hem: .0030 });
    return [{ f: p => min(abs(p.x) - .03, shaft - .012 - p.y), keep: .0008 }];
});
export const SHOES = {
  /** the husk of a coconut under her feet, a cord between the toes. She sinks into it a little, so she is no taller */
  flipflops: kept('flipflops', (K, F) => {
    const A = foot(F), H = []; for (const q of A.S) H.push([q.a, q.z], [q.b, q.z]); H.sort((p, q) => p[0] - q[0] || p[1] - q[1]); const half = L => { const o = []; for (const p of L) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (p[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (p[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(p); } return o; }, hull = [...half(H).slice(0, -1), ...half([...H].reverse()).slice(0, -1)], cx = .143, cz = .004;
    const N = 44, rim = Array.from({ length: N }, (_, i) => { const a = i / N * 2 * PI, d = [cos(a), sin(a)]; let r = 0; hull.forEach((p, k) => { const q = hull[(k + 1) % hull.length], ex = q[0] - p[0], ez = q[1] - p[1], D = d[0] * ez - d[1] * ex; if (abs(D) < 1e-9) return; const t = ((p[0] - cx) * ez - (p[1] - cz) * ex) / D, u = ((p[0] - cx) * d[1] - (p[1] - cz) * d[0]) / D; if (t > 0 && u >= -.001 && u <= 1.001) r = max(r, t); }); return r; }), soft = rim.map((r, i) => (rim[(i + N - 1) % N] + r * 2 + rim[(i + 1) % N]) / 4 + .0065);
    both(s => { const wt = onFoot(K, s), at = (i, k, y) => [s * (cx + cos(i / N * 2 * PI) * soft[i % N] * k), y, cz + sin(i / N * 2 * PI) * soft[i % N] * k], ROW = [[.30, .0085], [.90, .0088], [.975, .0105], [1, .0080], [1.01, .0030], [.985, -.0020], [.30, -.0020]]; K.sheet(N, ROW.length - 1, (u, t) => at(Math.round(u * N) % N, ...ROW[Math.round(t * 6)]), (u, t) => [...lin(t < .3 ? '#9a7b52' : '#6a4a2c'), t < .3 ? PALM : COCO], wt, true);
      const g = A.by(.088), post = [g.a + .034, .088], cord = side => { const e = A.by(-.012), end = [side > 0 ? e.b + .004 : e.a - .004, -.012], L = []; for (let i = 0; i <= 12; i++) { const t = i / 12, x = mix(post[0], end[0], t ** .92), z = mix(post[1], end[1], t) + .010 * sin(PI * t), y = max(.012, skin(F, x, z) + .0042); L.push(v(x, i === 12 ? .008 : y, z)); } for (let k = 0; k < 2; k++) for (let i = 1; i < 12; i++) L[i].y = max(L[i].y, (L[i - 1].y + L[i + 1].y) / 2); return [v(post[0], .006, post[1] + .002), ...L].map(p => v(p.x * s, p.y, p.z)); }; for (const e of [-1, 1]) tube(K, cord(e), t => mix(.0030, .0046, ss(0, .4, t)), [...lin('#c8a878'), CLOTH], wt, 6); });
  }),
  satinheels: heels('satinheels', '#8e0f22', '#8e0f22'), blackheels: heels('blackheels', '#131116', '#131116'), greenheels: heels('greenheels', '#0d4a3c', '#0d4a3c'),
  heelboots: heels('heelboots', '#17141a', '#17141a', LEATHER, .430),
  /** cut from one piece of wood: closed over the toes, open behind, the tip turned up */
  clogs: kept('clogs', (K) => {
    const Z0 = -.1310, Z1 = .1620, HALF = [[-.120, .0265], [-.108, .0370], [-.085, .0430], [-.04, .0435], [0, .0455], [.04, .0515], [.07, .0550], [.10, .0510], [.125, .0400], [.146, .0235]], half = z => z < -.120 ? .0265 * sqrt(max(0, (z - Z0) / .011)) : z > .146 ? .0235 * sqrt(max(0, (Z1 - z) / .016)) : tab(HALF, z), mid = z => mix(mix(.127, .151, ss(-.06, .06, z)), .143, ss(.10, Z1, z));
    const top = z => tab([[-.131, .100], [-.02, .094], [.030, .070], [.07, .0600], [.10, .0520], [.125, .0455], [.146, .0410], [.162, .0375]], z), up = z => .030 * ss(.075, .172, z) ** 1.35, rim = z => tab([[-.131, .0570], [-.10, .0530], [-.04, .0490], [.0, .0540], [.034, .0690]], z), NV = 38, NU = 44, open = z => { const h = top(z), t = min(1, max(0, (.036 - z) / .030)); return PI - (PI - Math.acos(max(-1, min(1, 1 - 2 * rim(z) / h)))) * sqrt(t * (2 - t)); };
    both(s => { const wt = onFoot(K, s); K.sheet(NU, NV, (u, t) => { const z = mix(Z0, Z1, .5 - .5 * cos(PI * t)), i = Math.round(u * NU) % NU, M = NU / 2, inn = i >= M, m = open(z), th = inn ? mix(m, -m, (i - M) / (M - 1)) : mix(-m, m, i / (M - 1)), a = sin(th), b = cos(th), low = b > 0 /* square below, round above */, W = max(.0004, half(z) - (inn ? .0060 : 0)), lo = up(z), H = top(z) - lo, y = lo + H / 2 * (1 - sign(b) * abs(b) ** (low ? .60 : .80)); return [s * (mid(z) + W * sign(a) * abs(a) ** (low ? .42 : .84)), inn ? max(lo + .0065, y - (y > .045 && m > 3 ? .006 : 0)) : max(-.001, y), inn ? .015 + (z - .015) * .955 : z]; }, (u, t, p) => { const c = lin('#b5895a'), k = u >= .4999 ? .66 : p[1] < .004 ? .5 : .92 + .16 * ss(.0, .05, p[1]); return [c[0] * k, c[1] * k, c[2] * k, WOOD]; }, wt, true); });
    return [p => abs(p.x) > .03 && p.y < .075 && p.z > .030, p => abs(p.x) > .03 && p.y < .012];
  }),
  /** strapped woven palm & leather sandals */
  sandals: kept('sandals', (K, F, R) => {
    const A = foot(F), H = []; for (const q of A.S) H.push([q.a, q.z], [q.b, q.z]); H.sort((p, q) => p[0] - q[0] || p[1] - q[1]); const half = L => { const o = []; for (const p of L) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (p[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (p[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(p); } return o; }, hull = [...half(H).slice(0, -1), ...half([...H].reverse()).slice(0, -1)], cx = .143, cz = .004;
    const N = 40, rim = Array.from({ length: N }, (_, i) => { const a = i / N * 2 * PI, d = [cos(a), sin(a)]; let r = 0; hull.forEach((p, k) => { const q = hull[(k + 1) % hull.length], ex = q[0] - p[0], ez = q[1] - p[1], D = d[0] * ez - d[1] * ex; if (abs(D) < 1e-9) return; const t = ((p[0] - cx) * ez - (p[1] - cz) * ex) / D, u = ((p[0] - cx) * d[1] - (p[1] - cz) * d[0]) / D; if (t > 0 && u >= -.001 && u <= 1.001) r = max(r, t); }); return r; }), soft = rim.map((r, i) => (rim[(i + N - 1) % N] + r * 2 + rim[(i + 1) % N]) / 4 + .0060);
    both(s => {
      const S = s > 0 ? 'Left' : 'Right', c = hide('#6f452a'), up = v(0, 1, 0), o = v(s * .121, .020, -.060), d = v(s * .147, .020, .110).sub(o).normalize(), fr = { o, d, x: up, y: v().crossVectors(d, up) }, T = near(F, p => p.x * s > .03 && p.y < .17), low = near(T, p => p.y < .105), W = q => () => q, foot_ = [[K.bone(S + 'Foot'), 1]], toe = [[K.bone(S + 'Foot'), .25], [K.bone(S + 'ToeBase'), .75]], ankle = [[K.bone(S + 'Foot'), .6], [K.bone(S + 'Leg'), .4]], flat = { nu: 16, nv: 2, soft: 3, thick: .0018, col: c };
      for (const k of [-1, 1]) lame(K, low, fr, { ...flat, a0: -1.62, a1: 1.62, s0: e => .112 + k * e * .024 - .0062, s1: e => .112 + k * e * .024 + .0062, off: .0030 + (k > 0 ? .0022 * 1 : 0), wt: W(toe) }); lame(K, low, fr, { ...flat, a0: -1.62, a1: 1.62, s0: e => .066 - .010 * e * e, s1: e => .080 - .010 * e * e, off: .0034, wt: W(foot_) });
      const leg = along(R, S + 'Leg', S + 'Foot', v(0, 0, 1)); strap(K, near(F, p => p.x * s > .03 && p.y < .30), leg, .372, .0064, .0030, c, W(ankle), -s * 1.5); lame(K, T, upright(s * .121, -.050), { ...flat, a0: PI - .30, a1: PI + .30, s0: .012, s1: .124, nu: 4, nv: 7, off: .0032, wt: W(foot_) });
      const wt = onFoot(K, s), at = (i, k, y) => [s * (cx + cos(i / N * 2 * PI) * soft[i % N] * k), y, cz + sin(i / N * 2 * PI) * soft[i % N] * k], ROW = [[.30, .0095], [.92, .0098], [.98, .0112], [1, .0085], [1.01, .0030], [.985, -.0015], [.30, -.0015]];
      K.sheet(N, ROW.length - 1, (u, t) => at(Math.round(u * N) % N, ...ROW[Math.round(t * 6)]), (u, t) => [...lin(t < .35 ? '#c4a46a' : '#6d4728'), t < .35 ? PALM : LEATHER], wt, true);
    });
  }),
};

/** leather shoes are her riding boots, cut lower: height at the sides, how much more at the heel and on the instep, colour against that of the boots */
export const CUT = { ankleboots: [.150, .012, .012, '#e9cdb4'], lowshoes: [.060, .022, .030, '#ffd9a8'], moccasins: [.088, .010, .016, '#ffe9c4'], espadrilles: [.056, .016, .022, '#ffffff'] };
export const rim = ([A, H, I], z) => A + H * ss(-.075, -.115, z) + I * ss(-.015, .045, z);
/** a rolled edge that closes the gap between shoe and leg, and laces */
/** nothing hangs down over her ankles */
export const shins = w => !/overall|dress|gown/.test(w.top || '') && (!w.legs || /skirt|short|kilt/.test(w.legs));
const laced = id => kept(id, (K, F, R, w) => {
  const A = CUT[id][0], top = z => rim(CUT[id], z), low = id === 'lowshoes' || id === 'espadrilles', canvas = id === 'espadrilles', boot = tris(R, ['boots'], p => p.x > .02 && p.y < .30), leg = pack(F.T.map(t => t.map(q => F.P[q])).filter(t => t[0].x > .03 && t[0].y < .30)), cz = low ? -.040 : -.052, N = 32, leather = q => canvas ? [...lin('#d8c8a2').map(c => c * q), 11] : [...lin(low ? '#6f4424' : '#643c25').map(c => c * q), LEATHER];
  const RIM = Array.from({ length: N }, (_, i) => { const a = i / N * 2 * PI, d = v(cos(a), 0, sin(a)); let y = A, r = .04; for (let k = 0; k < 6; k++) { r = reach(boot, v(.128, y, cz), d) || r; y = mix(y, top(cz + d.z * r), .7); } return { d, y, r, q: min(r - .001, reach(leg, v(.128, y, cz), d) || r - .012) }; });
  const ROW = [[1, .0008, -.0060], [1, .0016, -.0010], [1, .0004, .0014], [0, .0014, .0006], [0, .0004, -.0060], [0, -.0040, -.0180]];
  both(s => { const S = s > 0 ? 'Left' : 'Right', leg_ = K.bone(S + 'Leg'), ft = onFoot(K, s), wt = p => { const t = ss(.105, .165, p[1]); return t > 0 ? [[leg_, t], ...ft(p).map(([b, w]) => [b, w * (1 - t)])] : ft(p); };
    K.sheet(N, 5, (u, t) => { const e = RIM[Math.round(u * N) % N], [o, h, y] = ROW[Math.round(t * 5)], r = (o ? e.r : e.q) + h; return [s * (.128 + e.d.x * r), e.y + y, cz + e.d.z * r]; }, (u, t) => leather(t > .5 ? .55 : .9), wt, true);
    if (canvas && !shins(w)) return; if (canvas) { /* ribbons, crossed over the instep and tied round the ankle */ const L = along(R, S + 'Leg', S + 'Foot', v(0, 0, 1)), T = near(F, p => p.x * s > .03 && p.y < .36), w = [[leg_, .55], [K.bone(S + 'Foot'), .45]], c = [...lin('#b8563f'), 11], f = { a0: 0, a1: 2 * PI, nu: 22, nv: 1, col: c, wt: () => w, closed: 1, soft: 2, thick: .0010 }; for (const k of [-1, 1]) lame(K, T, L, { ...f, s0: e => .330 + k * .026 * sin(e * PI) + .012 * cos(e * PI) - .0052, s1: e => .330 + k * .026 * sin(e * PI) + .012 * cos(e * PI) + .0052, off: .0044 + .0012 * k }); lame(K, T, L, { ...f, s0: .282, s1: .2925, off: .0046 }); const d = L.x, o = L.o.clone().addScaledVector(L.d, .287); knot(K, o.addScaledVector(d, reach(pack(T.T.map(t => t.map(q => T.P[q]))), o, d) + .006), d, c, .0052, [[.55, .050, .010, .006], [-.50, .042, .010, .004]], () => w); return; }
    const o = v(.139, .035, -.030), at = (x, e, h = .0024) => { const d = v(x, sin(e * RAD), cos(e * RAD)).normalize(); return o.clone().addScaledVector(d, reach(boot, o, d) + h); }, flip = L => L.map(p => v(p.x * s, p.y, p.z)), cord = [...lin(low ? '#a08a68' : '#7d6a50'), CLOTH], E = low ? [22, 30, 38] : [27, 36, 45, 54, 62], X = .20;
    E.forEach((e, i) => { tube(K, flip([-1, -.5, 0, .5, 1].map(k => at(k * X, e))), .0019, cord, wt, 4); if (i) for (const g of [-1, 1]) tube(K, flip([-1, -.4, .2, 1].map(k => at(g * k * X, mix(E[i - 1], e, (k + 1) / 2), .0030))), .0017, cord, wt, 4); for (const g of [-1, 1]) K.sheet(6, 1, (u, t) => { const c = at(g * X * 1.08, e, .0008 + .0010 * t), a = u * 2 * PI, r = .0036 * (1 - .5 * t); return [(c.x + cos(a) * r) * s, c.y + sin(a) * r * .8, c.z + sin(a) * r * -.5]; }, [...lin('#c69a4a'), 2], wt, true); });
    const e = E.at(-1) + 3, k0 = at(0, e, .0040); for (const g of [-1, 1]) { tube(K, flip([0, 1, 2, 3, 4, 5, 6].map(i => { const t = i / 6 * PI * 2, q = .5 - .5 * cos(t); return k0.clone().add(v(g * (.020 * q), -.006 * q + .0055 * sin(t), .006 * sin(q * PI) + .002)); })), .0016, cord, wt, 4); tube(K, flip([0, .33, .66, 1].map(q => k0.clone().add(v(g * .012 * q, -.021 * q, .006 * sin(q * 2) + .002)))), .0015, cord, wt, 4); }
  });
}, w => shins(w));
export const LACED = { ankleboots: laced('ankleboots'), lowshoes: laced('lowshoes'), moccasins: laced('moccasins'), espadrilles: laced('espadrilles') };

// ---- hats ----
/** a sheet of the hats, as a plain mesh in the frame of R.hat */
const felt = f => { const K = new Kit({ J: {}, N: [] }), none = () => []; f(K, none); return new THREE.Mesh(K.shape(), HATM ??= kitMat(true)); };
let HATM = null, SUN = null;
const round = (K, nu, nv, at, col, wt) => K.sheet(nu, nv, (u, t) => at(u * 2 * PI, t), col, wt, true);
const MAKE = {
  sunhat() {
    const G = new THREE.Group(), NU = 64, K = new Kit({ J: {}, N: [] }), wt = () => [], prof = [[.088, .103, .006], [.120, .135, .001], [.17, .185, -.010], [.225, .24, -.026], [.268, .283, -.040], [.272, .287, -.0425], [.268, .283, -.0445], [.225, .24, -.030], [.17, .185, -.014], [.120, .135, -.003], [.088, .103, .001]];
    round(K, NU, prof.length - 1, (a, t) => { const [x, z, y] = prof[Math.round(t * (prof.length - 1))], e = max(0, x - .10); return [cos(a) * x, y + e * (.085 * sin(a * 3 + .6) + .06 * sin(a * 5 + 2.1) + .05 * sin(a * 2)) + e * .10 * cos(a) ** 2, sin(a) * z]; }, [1, 1, 1, 1], wt);
    const crown = [[.0885, .1035, 0], [.0880, .1025, .030], [.0835, .0970, .060], [.0715, .0835, .083], [.050, .058, .0965], [.026, .030, .1015], [.001, .001, .1025]]; round(K, 40, 6, (a, t) => { const [x, z, y] = crown[Math.round(t * 6)]; return [cos(a) * x, y, sin(a) * z]; }, [1, 1, 1, 1], wt); SUN ??= strawMat(.262); SUN.color.set('#cdb27c'); G.add(new THREE.Mesh(K.shape(), SUN));
    G.add(felt((K, wt) => { const c = [...lin('#3c6a86'), CLOTH]; round(K, 40, 3, (a, t) => { const j = Math.round(t * 3), y = [.004, .0055, .030, .0315][j], o = [.0005, .0022, .0020, .0002][j], k = 1 - .008 * (y > .02); return [cos(a) * (.0885 + o) * k, y, sin(a) * (.1035 + o) * k]; }, c, wt); const p = v(.058, .018, -.082), f = frame(v(.6, 0, -.8)); for (const e of [-1, 1]) { K.sheet(3, 8, (u, t) => { const g = t * 2 * PI, q = .030 * sin(g / 2); return p.clone().addScaledVector(f.x, e * q).addScaledVector(f.y, .012 * sin(g) + (u - .5) * .004).addScaledVector(f.z, .004 + (u - .5) * .018 + .004 * sin(g / 2)).toArray(); }, c, wt); K.sheet(2, 5, (u, t) => p.clone().addScaledVector(f.x, e * (.010 + .030 * t) + (u - .5) * .018).addScaledVector(f.y, -.010 - .006 * t).addScaledVector(f.z, .006 + .060 * t).toArray(), c, wt); } })); return G;
  },
  palmhat() {
    return felt((K, wt) => { const g = ['#6f8b3c', '#8a9c48', '#a7a457'].map(lin), rnd = dice(5), c = (u, t) => { const q = g[Math.floor(u * 41 + t * 3) % 3]; return [...q, PALM]; };
      const crown = [[.0905, .1055, -.002], [.0890, .1035, .028], [.0800, .0930, .060], [.0560, .0650, .090], [.0250, .0290, .110], [.001, .001, .120]]; round(K, 40, 5, (a, t) => { const [x, z, y] = crown[Math.round(t * 5)]; return [cos(a) * x, y, sin(a) * z]; }, c, wt);
      const wave = a => .010 * sin(a * 4 + 1) + .007 * sin(a * 7), prof = [[0, .004], [.4, -.003], [1, -.022], [1, -.0255], [.4, -.007], [0, -.002]]; round(K, 56, 5, (a, t) => { const [q, y] = prof[Math.round(t * 5)]; return [cos(a) * mix(.089, .186, q), y + wave(a) * q, sin(a) * mix(.104, .202, q)]; }, c, wt);
      for (let i = 0; i < 58; i++) { const a = (i + rnd() * .6) / 58 * 2 * PI, L = .034 + .030 * rnd(), w = .0105, d = v(cos(a), 0, sin(a)), s = v(-sin(a), 0, cos(a)), o = v(cos(a) * .176, -.021 + wave(a) * .93, sin(a) * .192), tw = (rnd() - .5) * .5, q = g[(rnd() * 3) | 0]; K.sheet(2, 4, (u, t) => o.clone().addScaledVector(d, L * t).addScaledVector(s, (u - .5) * 2 * w * (1 - t ** 1.6) + tw * t * L * .5).add(v(0, -.40 * L * t * t - .003 * abs(u - .5) * 2, 0)).toArray(), (u, t) => [...q.map(x => x * mix(1, 1.25, t)), PLAIN], wt); }
      round(K, 40, 2, (a, t) => [cos(a) * (.0915 + .003 * sin(t * PI)), .006 + .012 * t, sin(a) * (.1065 + .003 * sin(t * PI))], [...lin('#5b4327'), LEATHER], wt); });
  },
  /** leather, a crease along the crown and the brim rolled up at the sides */
  cowhat() {
    return felt((K, wt) => { const lea = [...lin('#6b4326'), LEATHER], dark = [...lin('#2f1c10'), LEATHER], C_ = [[1, 0], [1.005, .035], [.975, .070], [.90, .097], [.74, .108], [.50, .108], [.25, .106], [.01, .105]];
      round(K, 56, 7, (a, t) => { const [q, y] = C_[Math.round(t * 7)], f = max(0, sin(a)) ** 3 * ss(.02, .10, y), x = cos(a) * q; return [x * .0905 * (1 - .20 * f), y - .030 * Math.exp(-((x / .30) ** 2)) * ss(.95, .55, q) - .010 * f * q, sin(a) * q * .1060 * (1 - .05 * f)]; }, lea, wt);
      const brim = (a, q, o) => { const s = abs(cos(a)); return [cos(a) * (.0905 + q * mix(.090, .074, s ** 2)), q * q * (.062 * s ** 3 - .016 * (1 - s)) - o, sin(a) * (.1060 + q * .092)]; }, ROW = [[0, 0], [.25, 0], [.5, 0], [.78, 0], [1, 0], [1, .0036], [.78, .004], [.5, .004], [.25, .004], [0, .003]]; round(K, 72, 9, (a, t) => { const [q, o] = ROW[Math.round(t * 9)]; return brim(a, q, o); }, lea, wt); tube(K, Array.from({ length: 73 }, (_, i) => v(...brim(i / 72 * 2 * PI, .995, .0018))), .0024, dark, wt, 5);
      round(K, 48, 3, (a, t) => { const j = Math.round(t * 3), y = [.004, .005, .021, .022][j], o = [.0005, .0024, .0024, .0004][j]; return [cos(a) * (.0905 + o), y, sin(a) * (.1060 + o)]; }, dark, wt); });
  },
  /** fur, a turned-up edge and a flap over each ear */
  furcap() {
    return felt((K, wt) => { const fur = [...lin('#8a7358'), 5], pale = [...lin('#b7a283'), 5], C_ = [[1.05, .010], [1.07, .040], [1.01, .068], [.86, .090], [.60, .106], [.30, .114], [.01, .116]]; round(K, 44, 6, (a, t) => { const [q, y] = C_[Math.round(t * 6)]; return [cos(a) * q * .0905, y, sin(a) * q * .1055]; }, fur, wt);
      const low = a => -.010 - .078 * abs(cos(a)) ** 7, E = [[.0040, 1], [.0170, .96], [.0200, .5], [.0185, .08], [.0100, -.03], [.0030, .04]]; round(K, 72, 5, (a, t) => { const [o, k] = E[Math.round(t * 5)], b = low(a), y = mix(.046, b, 1 - k), n = ss(-.02, -.09, y) * .016; return [cos(a) * (.0910 + o - n), y, sin(a) * (.1060 + o * .9) - .006 * ss(0, -.08, y)]; }, pale, wt); });
  },
  /** goat hair, knitted, with something on top that nobody needs */
  woolcap() {
    return felt((K, wt) => { const wool = [...lin('#3f5a6b'), 13], hem = [...lin('#2f4552'), 13], C_ = [[1.03, .020], [1.05, .045], [1.02, .075], [.88, .102], [.60, .120], [.28, .129], [.01, .131]]; round(K, 44, 6, (a, t) => { const [q, y] = C_[Math.round(t * 6)], r = 1 + .010 * cos(a * 22) * ss(.03, .06, y); return [cos(a) * q * .0905 * r, y, sin(a) * q * .1055 * r - .10 * max(0, y - .07)]; }, wool, wt);
      const E = [[.0020, .030], [.0095, .030], [.0120, .012], [.0105, -.010], [.0030, -.014]]; round(K, 88, 4, (a, t) => { const [o, y] = E[Math.round(t * 4)], r = o + (o > .005 ? .0016 * cos(a * 44) : 0); return [cos(a) * (.0905 + r), y, sin(a) * (.1055 + r)]; }, hem, wt); const p = v(0, .142, -.008); round(K, 16, 9, (a, t) => { const e = t * PI, r = .024 * (1 + .10 * sin(a * 7 + e * 9)); return [p.x + cos(a) * sin(e) * r, p.y - cos(e) * r, p.z + sin(a) * sin(e) * r]; }, [...lin('#cfc4ad'), 5], wt); });
  },
  /** cloth, stitched, a brim that hangs down all round */
  fishhat() {
    return felt((K, wt) => { const c = [...lin('#6f7a52'), CLOTH], d = [...lin('#4c5438'), CLOTH], C_ = [[1, .002], [.985, .035], [.955, .070], [.93, .077], [.50, .081], [.01, .082]]; round(K, 44, 5, (a, t) => { const [q, y] = C_[Math.round(t * 5)]; return [cos(a) * q * .0905, y, sin(a) * q * .1060]; }, c, wt);
      const brim = (a, q, o) => [cos(a) * (.0905 + q * .044), -.034 * q ** 1.2 + .004 * q * sin(a * 3 + 1) - o, sin(a) * (.1060 + q * .046)], ROW = [[0, 0], [.35, 0], [.7, 0], [1, 0], [1, .003], [.7, .0034], [.35, .0034], [0, .0024]]; round(K, 64, 7, (a, t) => { const [q, o] = ROW[Math.round(t * 7)]; return brim(a, q, o); }, c, wt); for (const q of [.32, .62, .92]) tube(K, Array.from({ length: 65 }, (_, i) => v(...brim(i / 64 * 2 * PI, q, -.0004))), .0008, d, wt, 3);
      round(K, 44, 3, (a, t) => { const j = Math.round(t * 3), y = [.004, .005, .020, .021][j], o = [.0004, .0018, .0016, .0002][j]; return [cos(a) * (.0905 + o), y, sin(a) * (.1060 + o)]; }, d, wt); for (const [a, h] of [[.55, '#e8a23a'], [.85, '#d8d2c4'], [2.45, '#b8402f']]) { const p = v(cos(a) * .0935, .013, sin(a) * .1090), n = frame(v(cos(a), .1, sin(a))); for (const e of [-1, 1]) petal(K, p, n, e * .5 + 1.2, .021, .007, t => .35 * t, .2, [...lin(h), CLOTH], [...lin(h), CLOTH], wt); } });
  },
  /** half a coconut and a strap */
  nuthelmet() {
    return felt((K, wt) => { const C_ = [[1, -.016], [1.01, .008], [.97, .036], [.87, .064], [.68, .086], [.38, .098], [.01, .102]]; round(K, 48, 6, (a, t) => { const [q, y] = C_[Math.round(t * 6)], r = 1 + .008 * sin(a * 5 + y * 60); return [cos(a) * q * .0965 * r, y, sin(a) * q * .1120 * r]; }, [...lin('#6a4527'), 9], wt); round(K, 48, 3, (a, t) => { const j = Math.round(t * 3), o = [.0005, .0030, -.0050, -.0060][j], y = [-.015, -.0185, -.0185, -.008][j]; return [cos(a) * (.0965 + o), y, sin(a) * (.1120 + o)]; }, [...lin('#d8c4a0'), 9], wt);
      const L = new THREE.CatmullRomCurve3([v(-.094, -.008, .004), v(-.084, -.050, .008), v(-.066, -.100, .024), v(-.034, -.140, .046), v(0, -.150, .054), v(.034, -.140, .046), v(.066, -.100, .024), v(.084, -.050, .008), v(.094, -.008, .004)]).getPoints(40); tube(K, L, .0030, [...lin('#4a2f1c'), LEATHER], wt, 5); });
  },
  hidehelm: () => felt(K => hidehelm(K)),
  knighthelm: () => felt(K => knighthelm(K)),
  tricorn() {
    return felt((K, wt) => { const dark = [...lin('#2b2320'), CLOTH], gold = [...lin('#b8902f'), .5], corner = a => max(0, cos(1.5 * (a - PI / 2))) ** 0 * ((1 + cos(3 * (a - PI / 2))) / 2) ** 1.35; /* corners: in front, and behind to both sides */
      const crown = [[.0900, .1050, -.002], [.0905, .1050, .030], [.0870, .1010, .062], [.0720, .0840, .085], [.0450, .0530, .096], [.001, .001, .099]]; round(K, 40, 5, (a, t) => { const [x, z, y] = crown[Math.round(t * 5)]; return [cos(a) * x, y, sin(a) * z]; }, dark, wt);
      const brim = (a, q, o) => { const c = corner(a), far = mix(.040, .130, c), high = mix(.082, .046, c), r = q * far + o * (1 - c * .6), y = mix(q ** 1.5, q ** 2.1, c) * high + (c > .5 ? 0 : -.004 * sin(PI * q)) - o * c * .8; return [cos(a) * (.0905 + r), y, sin(a) * (.1055 + r)]; }, ROW = [[0, 0], [.2, 0], [.45, 0], [.75, 0], [1, 0], [1, .004], [.75, .0045], [.45, .0045], [.2, .004], [0, .002]]; round(K, 72, 9, (a, t) => { const [q, o] = ROW[Math.round(t * 9)]; return brim(a, q, o); }, dark, wt);
      for (const o of [-.0012, .0052]) round(K, 72, 2, (a, t) => brim(a, .905 + t * .05, o), gold, wt); { const E = Array.from({ length: 73 }, (_, i) => v(...brim(i / 72 * 2 * PI, 1.0, .002))); tube(K, E, .0030, gold, wt, 5); }
      const p = v(...brim(.10, .62, .0068)), f = frame(v(.92, .25, .28)); round(K, 14, 3, (a, t) => { const r = .017 * (1 - t); return p.clone().addScaledVector(f.x, cos(a) * r).addScaledVector(f.y, sin(a) * r).addScaledVector(f.z, .0015 + .004 * sin(t * PI)).toArray(); }, [...lin('#7d2a22'), CLOTH], wt); round(K, 8, 2, (a, t) => p.clone().addScaledVector(f.x, cos(a) * .0055 * (1 - t)).addScaledVector(f.y, sin(a) * .0055 * (1 - t)).addScaledVector(f.z, .005 + .003 * t).toArray(), [...lin('#c9a24a'), 2], wt); });
  },
  /** a bycocket: two panels of green suede meet in one ridge, high behind and down to a point in front. The band is folded up all round, lined and sewn along its edge in red, and holds a red feather */
  robinhat() {
    return felt((K, wt) => { const green = [...lin('#3c5a40'), CLOTH], lining = [...lin('#8c1a1c'), CLOTH], cord_ = [...lin('#a01a1c'), LEATHER], Z0 = -.1085, Z1 = .176;
      const w = z => z < 0 ? .0915 * sqrt(max(0, 1 - (z / Z0) ** 2)) : .0915 * (1 - (z / Z1) ** 1.85), H = z => tab([[Z0, .088], [-.095, .108], [-.055, .1210], [-.010, .1165], [.045, .0920], [.095, .0610], [.140, .0330], [Z1, .0085]], z), way = f => mix(Z1, Z0, (1 - cos(f)) / 2);
      const skin = (z, c, s) => { const k = c ** .8, y = H(z) * k; return [s * w(z) * (1 - k ** 3), y - .002, z - .016 * k * ss(-.02, Z0, z)]; };
      K.sheet(44, 28, (u, q) => { const g = 2 * q - 1; return skin(way((1 - u) * PI), 1 - abs(g), g < 0 ? -1 : 1); }, green, wt); tube(K, Array.from({ length: 40 }, (_, i) => v(...skin(way((1 - i / 39) * PI), 1, 1))), .0015, green, wt, 5);
      /* the band. f: from the point (0) round to the back (PI), s: which side */
      const base = (f, s) => { const z = way(f), e = .004, a = way(max(0, f - e)), b = way(min(PI, f + e)), d = v(w(b) - w(a), 0, b - a).normalize(), n = f < .02 ? v(0, 0, 1) : f > PI - .02 ? v(0, 0, -1) : v(-d.z, 0, d.x); return { p: v(s * w(z), 0, z), n: v(s * n.x, 0, n.z) }; };
      const band_ = (a, q, o) => { const t = ((a / (2 * PI)) % 1 + 1) % 1, s = t < .5 ? 1 : -1, f = (t < .5 ? t : 1 - t) * 2 * PI, { p, n } = base(f, s), high = tab([[0, .010], [.5, .026], [1.0, .040], [1.7, .044], [2.5, .046], [PI, .050]], f), low = -.004 - .006 * ss(.3, 1.1, f) * ss(2.6, 1.6, f), out_ = tab([[0, .001], [.7, .0050], [1.6, .0110], [2.4, .0170], [PI, .0230]], f) * q ** 1.3 + .0016 + o; return p.addScaledVector(n, out_).add(v(0, low + (high - low) * q, 0)); };
      const ROW = [[0, .0024], [.25, .0028], [.55, .0028], [.85, .0026], [1, .0018], [1, 0], [.85, -.0004], [.55, -.0004], [.25, -.0004], [0, 0]]; round(K, 96, 9, (a, t) => { const [q, o] = ROW[Math.round(t * 9)]; return band_(a, q, o).toArray(); }, (a, t) => t < .5 ? green : lining, wt);
      for (let i = 0; i < 54; i++) { const a = (i + .5) / 54 * 2 * PI, d = .052 * (i < 27 ? 1 : -1); tube(K, [band_(a - d, .80, .0036), band_(a - d * .4, .93, .0040), band_(a, 1.04, .0012), band_(a + d * .4, .92, -.0018), band_(a + d * .6, .82, -.0014)], .0017, cord_, wt, 5); }
      const L = new THREE.CatmullRomCurve3([v(.0865, .020, .052), v(.0960, .045, .008), v(.1000, .074, -.052), v(.0985, .104, -.118), v(.0930, .132, -.188)]), n = v(1, .12, 0).normalize(), wide = t => .0150 * sin(PI * min(1, .10 + .88 * t ** .85)) ** .6 * ss(.04, .16, t); tube(K, L.getPoints(18), t => mix(.0016, .0005, t), [...lin('#e0a58c'), PLAIN], wt, 4);
      for (const e of [-1, 1]) K.sheet(4, 40, (u, t) => { const p = L.getPoint(t), g = L.getTangent(t), s = v().crossVectors(g, n).normalize(), W = wide(t) * (1 + .05 * sin(t * 90 + e * 2) * u) * (abs(t - .70 - e * .05) < .014 ? 1 - .45 * u : 1); return p.addScaledVector(s, e * u * W).addScaledVector(g, .009 * u * u).addScaledVector(n, .0028 * u * (1 - u) + .0008).toArray(); }, (u, t) => { const a = lin('#a51d1f'), b = lin('#2c0a0c'), k = ss(.35, .75, .5 + .5 * sin(t * 62 - u * 1.6)) * ss(.10, .30, u); return a.map((x, i) => mix(x * (1 - .35 * ss(.8, 1, t)), b[i], .85 * k)).concat(PLAIN); }, wt); });
  },
  /** dark buccaneer tricorn topped with a sweeping crimson ostrich plume */
  plume_tricorn() {
    return felt((K, wt) => { const dark = [...lin('#1d191b'), CLOTH], gold = [...lin('#d4a840'), 2], corner = a => ((1 + cos(3 * (a - PI / 2))) / 2) ** 1.35;
      const crown = [[.0900, .1050, -.002], [.0905, .1050, .030], [.0870, .1010, .062], [.0720, .0840, .085], [.0450, .0530, .096], [.001, .001, .099]]; round(K, 40, 5, (a, t) => { const [x, z, y] = crown[Math.round(t * 5)]; return [cos(a) * x, y, sin(a) * z]; }, dark, wt);
      const brim = (a, q, o) => { const c = corner(a), far = mix(.042, .134, c), high = mix(.084, .046, c), r = q * far + o * (1 - c * .6), y = mix(q ** 1.5, q ** 2.1, c) * high + (c > .5 ? 0 : -.004 * sin(PI * q)) - o * c * .8; return [cos(a) * (.0905 + r), y, sin(a) * (.1055 + r)]; }, ROW = [[0, 0], [.2, 0], [.45, 0], [.75, 0], [1, 0], [1, .004], [.75, .0045], [.45, .0045], [.2, .004], [0, .002]]; round(K, 72, 9, (a, t) => { const [q, o] = ROW[Math.round(t * 9)]; return brim(a, q, o); }, dark, wt);
      for (const o of [-.0012, .0052]) round(K, 72, 2, (a, t) => brim(a, .905 + t * .05, o), gold, wt); { const E = Array.from({ length: 73 }, (_, i) => v(...brim(i / 72 * 2 * PI, 1.0, .002))); tube(K, E, .0032, gold, wt, 5); }
      const curve = new THREE.CatmullRomCurve3([v(.088, .034, .050), v(.116, .108, .030), v(.116, .160, -.035), v(.082, .168, -.108), v(.036, .138, -.176), v(.006, .086, -.216)]); tube(K, curve.getPoints(24), t => mix(.0024, .0006, t), [...lin('#e9dcc0'), PLAIN], wt, 4); plume(K, curve, .050, ['#5a0c12', '#a51f26', '#d2564c'].map(lin));
      const pin = v(.095, .046, .038), f = frame(v(.9, .2, .3)); round(K, 10, 2, (a, t) => pin.clone().addScaledVector(f.x, cos(a) * .011 * (1 - t)).addScaledVector(f.y, sin(a) * .011 * (1 - t)).addScaledVector(f.z, .004 * sin(t * PI)).toArray(), gold, wt);
    });
  },
};
/** how far down on the brow: [down, wider, higher, forward], and flaps that lie over long hair instead of in it */
const SEAT = { robinhat: [-.030, 1.075, 1.14, .003], tricorn: [-.034, 1.075, 1.22, .003], plume_tricorn: [-.034, 1.075, 1.22, .003], cowhat: [-.022, 1.085, 1.24, .003], furcap: [-.038, 1.05, 1.12, .002], woolcap: [-.040, 1.06, 1.02, .002], 'hidehelm~': [0, 1, 1, 0, 1] };
function seat(o, q) {
  if (!q) return; o.traverse(m => { const P = m.geometry?.attributes.position; if (!P) return; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (q[4]) { const f = ss(-.018, -.070, y) * ss(-.142, -.104, y); if (abs(x) > .02) x *= 1 + .30 * f; if (z < -.06) z *= 1 + .36 * f; } P.setXYZ(i, x * q[1], (y > 0 ? y * q[2] : y) + q[0], z * q[1] + q[3]); } P.needsUpdate = true; m.geometry.computeVertexNormals(); });
}
/** which hat hangs on R.hat. Whether it is on her head at all is decided in wardrobe.js */
export function hat(R, id, d, long = 0) {
  const H = R.hat, own = R.hats ??= { hat: [...H.children] }, k0 = own[id] || MAKE[id] ? id : 'hat', k = long && k0 === 'hidehelm' ? 'hidehelm~' : k0; if (!own[k]) { const o = MAKE[k0](); seat(o, SEAT[k]); o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); H.add(o); own[k] = [o]; } for (const q in own) for (const o of own[q]) o.visible = q === k;
  const key = k + (d ? [...d, d.k, d.rain, d.zeb] : ''); if (R.hatD === key) return; R.hatD = key; if (k === 'hat') { R.bandM.color.set('#b8483c'); if (d) R.bandM.color.setRGB(...soften(R.bandM.color.toArray(), d.rain ? Object.assign([.6, .1, .45], { k: d.k }) : d)); return; } /* of a straw hat only the ribbon takes colour */
  own[k][0].traverse(m => { const g = m.geometry, C = g?.attributes.color; if (!C || m.material === SUN) return; const o = g.userData.c ??= C.array.slice(), n = o.slice(); const L = g.attributes.aGlow; L?.array.fill(0); tint(n, g.attributes.position.array, 0, d, d?.zeb ? L?.array : null); if (L) L.needsUpdate = true; C.array.set(n); C.needsUpdate = true; });
}
/** for the loading bar: what the graphics card needs to know before the first hat goes on */
export const sample = () => MAKE.tricorn();
