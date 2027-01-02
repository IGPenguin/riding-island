// Mane, forelock, tail and her ponytail. All of it is locks: ribbons of painted strands that lie over one another like shingles.
// The mane is laid once over the horse's own neck and then only lifted by speed and wind. A tail follows three strings of weights
// (middle, left, right) that hang from the dock, lag, stream and swing; every lock keeps its own place between the strings.
import * as THREE from 'three';
import { sky } from './island.js';
import { NECK } from './genes.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, sqrt, hypot, exp, PI } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const KN = 9; // weights on a string
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/** firelight as an eye beside the fire sees it: at arm's length bright, not burnt out, and gold; and where it is strong the pale moonlight counts for less.
 * Without this, skin and white cloth next to a fire turn white. Everything alive and everything she wears takes its lamps through here (call it in onBeforeCompile) */
export const lamp = s => { s.uniforms.uLampN = sky.uNight; const C = THREE.ShaderChunk.lights_fragment_begin.replace('RE_Direct(', '{float lm=max(directLight.color.r,directLight.color.g),q=lm/(1.+lm/6.5);directLight.color*=mix(vec3(1.),vec3(1.,.80,.55),clamp(lm/6.,0.,1.))*q/max(lm,1e-4);lampQ+=q*q*.2;}\nRE_Direct(').replace('getDirectionalLightInfo( directionalLight, directLight );', '$&\ndirectLight.color/=1.+lampQ*uLampN*.80;').replace(/vec3 irradiance = getAmbientLightIrradiance\([^;]*;/, '$&\nfloat lampD=1./(1.+lampQ*uLampN*.65);'); s.fragmentShader = 'uniform float uLampN;\n' + s.fragmentShader.replace('#include <lights_fragment_begin>', 'float lampQ=0.;\n' + C + '\n#if defined( RE_IndirectDiffuse )\nirradiance*=lampD;\n#endif\n').replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#if defined( RE_IndirectDiffuse )\niblIrradiance*=lampD;\n#endif\n'); };

/** a cube of soft noise that repeats: three plain ones, and in alpha the distance to the nearest of a scatter of points, for dapples */
let FUR = null;
export const furNoise = () => { if (FUR) return FUR; const n = 32, D = new Uint8Array(n * n * n * 4); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (x + (y + z * n) * n) * 4; for (let k = 0; k < 3; k++) D[i + k] = r() * 255; } const P = n / 8, q = Array.from({ length: 8 * 8 * 8 * 3 }, r); for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let d = 9; const X = x / P, Y = y / P, Z = z / P, a = Math.floor(X), b = Math.floor(Y), c = Math.floor(Z); for (let k = -1; k < 2; k++) for (let l = -1; l < 2; l++) for (let m = -1; m < 2; m++) { const j = ((a + m & 7) + ((b + l & 7) + (c + k & 7) * 8) * 8) * 3, u = a + m + .15 + q[j] * .7 - X, v = b + l + .15 + q[j + 1] * .7 - Y, w = c + k + .15 + q[j + 2] * .7 - Z; d = Math.min(d, u * u + v * v + w * w); } D[(x + (y + z * n) * n) * 4 + 3] = Math.min(255, Math.sqrt(d) * 255); } FUR = new THREE.Data3DTexture(D, n, n, n); FUR.wrapS = FUR.wrapT = FUR.wrapR = THREE.RepeatWrapping; FUR.minFilter = FUR.magFilter = THREE.LinearFilter; FUR.needsUpdate = true; return FUR; };
let TEX = null;
/** four kinds of lock side by side, root at the bottom row: light of the strand, a number of its own, coverage. The strands gather into points towards the tip */
function strands() {
  if (TEX) return TEX; const W = 256, H = 512, C = 64, r = rng(77), D = new Uint8Array(W * H * 4), L = new Float32Array(W * H), A = new Float32Array(W * H), I = new Float32Array(W * H);
  for (let c = 0; c < 4; c++) { const clumps = [[.5], [.3, .68], [.22, .52, .80], [.40, .70]][c];
    for (let y = 0; y < H; y++) { const t = y / H; for (let x = 2; x < C - 2; x++) { const u = x / C, e = ss(0, .12, u) * ss(1, .88, u), i = y * W + c * C + x; A[i] = e * ss(.46, .10, t + .10 * sin(u * 31 + c)); L[i] = .34; I[i] = .5; } }
    for (let s = 0; s < 34; s++) { const x0 = .05 + r() * .90, q = clumps.reduce((a, b) => abs(b - x0) < abs(a - x0) ? b : a), end = .66 + r() * .34, w = (1.5 + r() * 1.9), li = .52 + r() * .48, id = r(), wa = (r() - .5) * .05, wf = 5 + r() * 7, wp = r() * 6;
      for (let y = 0; y < H; y++) { const t = y / H; if (t > end) break; const k = t / end, X = (x0 + (q - x0) * k ** 1.7 * .82 + wa * sin(t * wf + wp) * t) * C, hw = w * (1 - .72 * k * k), a = max(1, Math.floor(X - hw - 1)), b = min(C - 2, Math.ceil(X + hw + 1)); for (let x = a; x <= b; x++) { const d = abs(x - X) / hw, cov = min(1, max(0, (hw - abs(x - X)) + .5)); if (!cov) continue; const i = y * W + c * C + x; A[i] = max(A[i], cov); L[i] += (li * (1 - .55 * d * d) - L[i]) * cov * .92; I[i] += (id - I[i]) * cov; } } } }
  for (let i = 0; i < W * H; i++) { D[i * 4] = min(255, L[i] * 255); D[i * 4 + 1] = I[i] * 255; D[i * 4 + 2] = 0; D[i * 4 + 3] = A[i] * 255; }
  TEX = new THREE.DataTexture(D, W, H); TEX.generateMipmaps = true; TEX.minFilter = THREE.LinearMipmapLinearFilter; TEX.magFilter = THREE.LinearFilter; TEX.anisotropy = 4; TEX.needsUpdate = true; return TEX;
}

let FINE = null;
/** the same for her own hair, seen from half a metre: many fine strands, no solid edge. Rows as above; blue: how far from the start of a lock each strand has its own root */
function fine() {
  if (FINE) return FINE; const W = 512, H = 512, C = 128, r = rng(4242), D = new Uint8Array(W * H * 4), L = new Float32Array(W * H).fill(.27), A = new Float32Array(W * H), I = new Float32Array(W * H).fill(.5), O = new Float32Array(W * H).fill(1);
  for (let c = 0; c < 4; c++) { const clumps = [[.24, .52, .80], [.18, .42, .66, .86], [.32, .70], [.22, .47, .62, .84]][c], ph = r() * 9;
    for (let y = 0; y < H; y++) { const t = y / H, l = .13 + .05 * sin(t * 9 + ph) + .03 * sin(t * 23 + ph * 2), q = .87 + .05 * sin(t * 7 + ph * 3) + .03 * sin(t * 19 + ph), full = ss(.62, .20, t); if (full > 0) for (let x = 0; x < C; x++) { const u = x / C; A[y * W + c * C + x] = ss(l - .05, l + .03, u) * ss(q + .05, q - .03, u) * full; } }
    for (let s = 0; s < 118; s++) { const a0 = r(), x0 = .035 + .93 * a0, m = clumps.reduce((a, b) => abs(b - x0) < abs(a - x0) ? b : a), end = s % 5 === 0 ? .30 + .5 * r() : .74 + r() * .26, w = .75 + r() * 1.15, li = .42 + r() * .58, id = r(), own = r() ** .38 * .97, wa = (r() - .5) * .045, wf = 4 + r() * 9, wp = r() * 6, pull = .45 + .4 * r(), rim = min(1, min(x0, 1 - x0) * 9);
      for (let y = 0; y < H; y++) { const t = y / H; if (t > end) break; const k = t / end, X = (x0 + (m - x0) * k ** 1.8 * pull + wa * (sin(t * wf + wp) - sin(wp))) * C, hw = w * (1 - .60 * k * k), a = max(1, Math.floor(X - hw - 1)), b = min(C - 2, Math.ceil(X + hw + 1)), dim = mix1(.80, 1, min(1, abs(X / C - m) < .09 ? 1 : .4)); for (let x = a; x <= b; x++) { const d = abs(x - X) / hw, cov = min(1, max(0, hw - abs(x - X) + .5)) * mix1(.75, 1, rim); if (!cov) continue; const i = y * W + c * C + x; A[i] = max(A[i], cov); L[i] += (li * dim * (1 - .35 * min(1, d * d)) - L[i]) * cov * .9; I[i] += (id - I[i]) * cov; O[i] += (own - O[i]) * cov; } } } }
  for (let i = 0; i < W * H; i++) { D[i * 4] = min(255, L[i] * 255); D[i * 4 + 1] = I[i] * 255; D[i * 4 + 2] = O[i] * 255; D[i * 4 + 3] = A[i] * 255; }
  FINE = new THREE.DataTexture(D, W, H); FINE.generateMipmaps = true; FINE.minFilter = THREE.LinearMipmapLinearFilter; FINE.magFilter = THREE.LinearFilter; FINE.anisotropy = 8; FINE.needsUpdate = true; return FINE;
}
const mix1 = (a, b, t) => a + (b - a) * t;

/** grows ribbons one after another into flat lists */
export class Locks {
  constructor() { this.p = []; this.n = []; this.uv = []; this.h = []; this.r = []; this.si = []; this.sw = []; this.i = []; this.ends = []; }
  /** at(t) -> { p, n, r, side: direction across, si, sw }; w(t): half width */
  add(seg, kind, rnd, col, at, w) { const b = this.p.length / 3; for (let k = 0; k <= seg; k++) { const t = k / seg, q = at(t), hw = w(t); for (const c of [-1, 0, 1]) { this.p.push(...q.p); this.n.push(...q.n); this.r.push(...q.r); this.uv.push((col + .5 + c * .47) / 4, t * .985 + .005); this.h.push(c * hw, t, rnd, kind); this.si.push(...(q.si || [0, 0, 0, 0])); this.sw.push(...(q.sw || [1, 0, 0, 0])); } } for (let k = 0; k < seg; k++) for (const c of [0, 1]) { const a = b + k * 3 + c; this.i.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } this.ends.push(this.i.length); }
  geo() { const g = new THREE.BufferGeometry(), F = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); F('position', this.p, 3); F('normal', this.n, 3); F('uv', this.uv, 2); F('aH', this.h, 4); F('aR', this.r, 3); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); F('skinWeight', this.sw, 4); g.setIndex(this.i); return g; }
}
/** the locks of a tail. Each has a place in the bundle (x across, y in or out) and a place on the dock where it starts. Every third one is short, so the end thins out; every seventh is a loose wisp. thin: 0 for a horse, whose hair comes out of the body as one round bunch */
function tailLocks(L, n, seg, wide, r, at, si, thin = 0, i0 = 0) {
  for (let i = i0; i < i0 + n; i++) { const wisp = i % 7 === 3, short = !wisp && i % 3 === 1, out = wisp || short || i % 5 < 3, a = r() * 2 - 1, x = (out ? a * .98 : a * .80) * (wisp ? 1.35 : 1), y = out ? sqrt(max(0, 1 - min(1, x * x))) * (.70 + .3 * r()) * (wisp ? 1.3 : 1) : -.75 + r() * 1.1, wrap = !thin && !out && i % 2, d = thin ? r() ** 1.15 : r() ** 1.7 * (wrap ? .6 : 1), len = short ? .34 + .38 * r() : wisp ? .66 + .34 * r() : .56 + .44 * r() ** .85, w = wide * (wisp ? .34 + .25 * r() : .62 + .55 * r()), rnd = r(), col = (r() * 4) | 0;
    L.add(seg, 2 + min(.99, len * .99), rnd, col, () => ({ p: at, n: [0, 0, -1], r: wrap ? [x, -sqrt(max(0, 1 - x * x)) * (.8 + .25 * rnd), d] : [x, y, d], si }), t => w * ((thin ? .55 : .80) + (thin ? .60 : .35) * sin(min(1, t * 1.5) * PI * .5)) * (1 - .82 * t * t) * (1 - thin * t)); }
}

/** the skin of the neck, to lay hair on: the nearest points of the coat, their direction and their bones */
class Skin {
  constructor(g) { this.g = g; const P = g.attributes.position; this.m = new Map(); this.c = .045; for (let i = 0; i < P.count; i++) { if (P.getZ(i) < .15 || P.getY(i) < 1.0) continue; const k = this.key(P.getX(i), P.getY(i), P.getZ(i)); (this.m.get(k) || this.m.set(k, []).get(k)).push(i); } }
  key(x, y, z) { return (Math.floor(x / this.c) + 50) * 1e4 + (Math.floor(y / this.c) + 0) * 1e2 + Math.floor(z / this.c) + 0; }
  /** height above the skin at q, the way out in n, the closest vertex */
  near(q, n) { const P = this.g.attributes.position, N = this.g.attributes.normal, X = Math.floor(q.x / this.c), Y = Math.floor(q.y / this.c), Z = Math.floor(q.z / this.c); let w = 0, d = 0, best = 1e9, bi = 0; n.set(0, 0, 0); for (let R = 1; R < 4 && !w; R++) for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) for (let c = -R; c <= R; c++) { const l = this.m.get((X + a + 50) * 1e4 + (Y + b) * 1e2 + Z + c); if (!l) continue; for (const i of l) { const x = q.x - P.getX(i), y = q.y - P.getY(i), z = q.z - P.getZ(i), e = x * x + y * y + z * z, k = 1 / (e + 2e-4) ** 2, nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i); w += k; d += (x * nx + y * ny + z * nz) * k; n.x += nx * k; n.y += ny * k; n.z += nz * k; if (e < best) { best = e; bi = i; } } } n.normalize(); this.i = bi; return w ? d / w : 1; }
}
/** the model ends in a square knob with a bony stump. Both are pushed in until the hindquarters are round, and the hair comes straight out of the horse. EDGE: height and depth of that curve, from below the tail to the croup */
const EDGE = [[1.34, -.936], [1.40, -.944], [1.46, -.940], [1.50, -.926], [1.535, -.895], [1.56, -.855], [1.578, -.80], [1.59, -.76]];
export function noDock(g, bones) {
  if (g.userData.dock) return; g.userData.dock = 1; const name = i => bones[i]?.name || '', t1 = bones.findIndex(b => b.name === 'Tail1'), P = g.attributes.position, N = g.attributes.normal, J = g.attributes.skinIndex, W = g.attributes.skinWeight, Y = 1.40, Z = -.78, E = EDGE.map(([y, z]) => [Math.atan2(Z - z, y - Y), hypot(y - Y, z - Z)]), K = ['X', 'Y', 'Z', 'W'];
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i), w = 0; if (z > -.76 || y < 1.15 || abs(x) > .13) continue; for (const k of K) if (/^Tail[2-5]/.test(name(J['get' + k](i)))) w += W['get' + k](i); if (y < 1.34 && w < .3) continue; if (w > .6) { x *= .8; y = max(y, 1.36); } /* the stump itself */
    const a = Math.atan2(Z - z, y - Y), r = hypot(y - Y, z - Z); let R = E[0][1]; if (a <= E.at(-1)[0]) R = 9; else for (let k = 1; k < E.length; k++) if (a > E[k][0]) { const t = min(1, max(0, (E[k - 1][0] - a) / (E[k - 1][0] - E[k][0]))); R = E[k - 1][1] + (E[k][1] - E[k - 1][1]) * t; break; }
    if (r <= R) continue; const f = 1 - ss(.07, .13, abs(x)), q = 1 + (R / r - 1) * f; P.setXYZ(i, x, Y + (y - Y) * q, Z + (z - Z) * q); const n = [x * 3, y - Y, z - Z], l = hypot(...n) || 1; N.setXYZ(i, N.getX(i) + (n[0] / l - N.getX(i)) * f, N.getY(i) + (n[1] / l - N.getY(i)) * f, N.getZ(i) + (n[2] / l - N.getZ(i)) * f);
    for (const k of K) if (/^Tail[2-5]/.test(name(J['get' + k](i)))) J['set' + k](i, t1);
  }
  for (const k of [P, N, J]) k.needsUpdate = true;
}
let GEO = null;
/** mane, forelock and tail of a horse, laid over its coat. Shared by all of them; the second list has fewer locks for horses further away */
export function horseHair(coat, HEAD_ = -1) {
  if (GEO) return GEO; const L = new Locks(), r = rng(4242), S = new Skin(coat), P = coat.attributes.position, J = coat.attributes.skinIndex, W = coat.attributes.skinWeight, get = ['getX', 'getY', 'getZ', 'getW'], n = new V(), q = new V(), d = new V(), top = []; for (let i = 0; i < P.count; i++) { const z = P.getZ(i), y = P.getY(i); if (z < .25 || z > 1.32 || y < 1.5 || abs(P.getX(i)) > .035) continue; const k = Math.round(z / .03); if (!(top[k] > y)) top[k] = y; } const crest = z => { const f = z / .03, k = Math.floor(f), a = top[k] ?? top[k + 1] ?? top[k - 1], b = top[k + 1] ?? a; return a + (b - a) * (f - k); };
  { const M = new Float32Array(P.count); for (let i = 0; i < P.count; i++) { const z = P.getZ(i), y = P.getY(i); if (z < .33 || z > 1.20 || y < 1.4) continue; const d = crest(z) - y, x = P.getX(i); M[i] = ss(x > 0 ? .17 : .11, .02, d) * ss(.33, .42, z) * ss(1.20, 1.14, z); } coat.setAttribute('mn', new THREE.BufferAttribute(M, 1)); } // the skin under the mane is in its shade and full of short hair of its colour
  const lay = (x, z, side, len, gap, seg, kind, w, d0, pull) => { // one lock: out of the crest, over, and down along the skin
    q.set(x, crest(z) + .002, z); d.set(...d0).normalize(); const pts = [], st = len / seg, root = q.clone(); for (let k = 0; k <= seg; k++) { const h = S.near(q, n), t = k / seg, g = gap * ss(0, .3, t) + .003; if (h < g) q.addScaledVector(n, g - h); const i = S.i; pts.push({ p: q.clone(), n: n.clone(), si: get.map(f => J[f](i)), sw: get.map(f => W[f](i)) }); d.multiplyScalar(.52).addScaledVector(pull, .48); d.addScaledVector(n, max(0, -d.dot(n)) * .9 - .10).normalize(); q.addScaledVector(d, st); }
    /* a lock that starts on the neck ends before the cheek: the head turns away from under it */ let e = seg; if (!kind) { const hw = o => o.si.reduce((a, j, i) => a + (j === HEAD_ ? o.sw[i] : 0), 0), h0 = hw(pts[0]); for (let k = 1; k <= seg; k++) if (hw(pts[k]) > max(.30, h0 + .22)) { e = max(1, k - 1); break; } }
    const f = t => { const u = t * e, k = min(e, Math.floor(u)), o = pts[k], o2 = pts[min(e, k + 1)], m = pts[min(e, Math.round(u))], p = o.p.clone().lerp(o2.p, u - k), nn = o.n.clone().lerp(o2.n, u - k).normalize(); return { p: p.toArray(), n: nn.toArray(), r: p.clone().sub(root).toArray(), si: m.si, sw: m.sw }; }; L.add(seg, kind, r(), (r() * 4) | 0, f, t => w * (.70 + .45 * sin(min(1, t * 1.6) * PI * .5)) * (1 - .60 * t * t)); };
  const jobs = []; { const M = 270, C = 15, tips = Array.from({ length: C + 2 }, () => [(r() - .5) * .5, .80 + .4 * r()]); for (let i = 0; i < M; i++) { const u = (i + r()) / M, z = .37 + u * .79, lay2 = i % 4, left = r() < .84, side = left ? 1 : -1, cl = u * C + (r() - .5) * .5, ci = min(C, max(0, Math.round(cl))), to = (ci - cl) / C * .79, [lean, long] = tips[ci], l = (.24 + .25 * ss(0, .30, u) - .15 * ss(.72, 1, u)) * long * (.72 + .40 * r()) * (left ? 1 : .52); jobs.push(() => lay((r() - .5) * .024 + side * .004, z, side, l, .004 + lay2 * .0075 + r() * .008, 8, 0, .0092 + r() * .0075, [side * (.55 + r() * .5), 1.0 - lay2 * .15, -.15 + r() * .1], new V(side * .16, -1, -.22 + lean * .55 + to / l * 1.25 + (r() - .5) * .10))); }
    for (let i = 0; i < 40; i++) { const u = r(), s = r() * 2 - 1; jobs.push(() => lay(s * .030, 1.150 + u * .055, 1, .30 * (.66 + .5 * r()), .005 + (i % 3) * .007, 7, 1, .0085 + r() * .006, [s * .3 + .12, .55, 1], new V(.10 + s * .28, -.80, .42))); }
    for (let i = 0; i < 196; i++) jobs.push(() => tailLocks(L, 1, 12, .0170, r, [0, 1.1, -1.1], [0, 0, 0, 0], 0, i)); }
  // shuffled, so that the first ones are spread evenly over the whole horse
  const o = jobs.map((f, i) => [((i * .6180339) % 1), f]).sort((a, b) => a[0] - b[0]); o.forEach(([, f]) => f()); const g = L.geo(), few = L.ends[Math.floor(L.ends.length * .48)]; /* from where one rides, every second bend of a lock is enough: the same locks, half the triangles */ const mid = []; for (let e = 0, from = 0; e < L.ends.length; from = L.ends[e++]) { const seg = (L.ends[e] - from) / 12, base = L.i[from], R = Array.from({ length: seg + 1 }, (_, i) => i).filter(i => i % 2 === 0 || i === seg || i === 1); for (let i = 1; i < R.length; i++) for (const c of [0, 1]) { const a = base + R[i - 1] * 3 + c, d = base + R[i] * 3 + c; mid.push(a, a + 1, d, a + 1, d + 1, d); } }
  return GEO = { geo: g, lod: new Uint32Array(L.i.slice(0, few)), mid: new Uint32Array(mid), dark: new Uint32Array(mid.slice(0, Math.floor(mid.length * .48 / 6) * 6)) };
}
let PLAIT = null;
/** three strands over and under. path(d) gives { p, n, t } at d metres from the top; the place on the tube goes to put(). rad(k): how thick, k 0..1 */
export function plait(G, len, period, rad, rings, sides, put) {
  for (let q = 0; q < 3; q++) { const base = G.p.length / 3, id = (q * .37 + .13) % 1, at = (d, o) => { const k = d / len, r = rad(k), w = d / period * 6.283 + q * 2.0944, A = r * (k > .87 ? .62 * ss(.96, .87, k) : .62); return o.set(sin(w) * A, sin(2 * w) * A * .58, d); }, c = new V(), c2 = new V(), T = new V(), B = new V(), N = new V(), e = len / rings * .3;
    for (let i = 0; i <= rings; i++) { const d = i / rings * len, k = i / rings, r = rad(k) * .60; at(d, c); at(min(len, d + e), c2).sub(at(max(0, d - e), T)); T.copy(c2).normalize(); B.set(0, 1, 0).cross(T).normalize(); N.crossVectors(T, B); for (let j = 0; j < sides; j++) { const a = j / sides * 6.283, n = B.clone().multiplyScalar(cos(a)).addScaledVector(N, sin(a)), x = c.x + n.x * r, y = c.y + n.y * r, z = c.z + n.z * r * .5, lift = min(1, max(0, .5 + y / (rad(k) * 2.2))), v2 = (d / period * .5) % 1; put(G, x, y, z, n, k, .46 + .54 * lift * (.6 + .4 * abs(sin(a * .5))), id); G.uv.push((q + .28 + .44 * abs(j / sides * 2 - 1)) / 4, .05 + .13 * abs(v2 * 2 - 1)); } }
    for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const a = base + i * sides + j, b = base + i * sides + (j + 1) % sides; G.i.push(a, b, a + sides, b, b + sides, a + sides); }
    if (G.d) for (let i = 0; i < rings; i += 2) { const off = (min(rings, i + 2) - i) * sides; for (let j = 0; j < sides; j++) { const a = base + i * sides + j, b = base + i * sides + (j + 1) % sides; G.d.push(a, b, a + off, b, b + off, a + off); } } }
}
/** a row of plaits down the neck, and one thick one for the tail. Made the first time somebody asks for it */
export function horsePlaits(coat) {
  if (PLAIT) return PLAIT; const S = new Skin(coat), P = coat.attributes.position, J = coat.attributes.skinIndex, W = coat.attributes.skinWeight, get = ['getX', 'getY', 'getZ', 'getW'], top = []; for (let i = 0; i < P.count; i++) { const z = P.getZ(i), y = P.getY(i); if (z < .25 || z > 1.32 || y < 1.5 || abs(P.getX(i)) > .035) continue; const k = Math.round(z / .03); if (!(top[k] > y)) top[k] = y; } const crest = z => { const f = z / .03, k = Math.floor(f), a = top[k] ?? top[k + 1] ?? top[k - 1], b = top[k + 1] ?? a; return a + (b - a) * (f - k); };
  const tip = (a, b) => k => k < .87 ? a + (b - a) * k / .87 : k < .89 ? b * .62 : k < .95 ? b * (.62 + .48 * ss(.89, .94, k)) : b * 1.10 * (1 - .95 * ss(.95, 1, k)), M = new Locks(), T = new Locks(), n = new V(), q = new V(), d = new V(), COUNT = 13;
  for (let b = 0; b < COUNT; b++) { const u = b / (COUNT - 1), z0 = .43 + u * .69, len = .235 + .035 * sin(u * PI) - .05 * ss(.75, 1, u), seg = 12, pts = [], st = len / seg; q.set(.006, crest(z0) + .004, z0); d.set(.9, .9, -.05).normalize(); for (let k = 0; k <= seg; k++) { const h = S.near(q, n), g = .0125; if (k && h < g) q.addScaledVector(n, g - h); const i = S.i; pts.push({ p: q.clone(), n: n.clone(), si: get.map(f => J[f](i)), sw: get.map(f => W[f](i)) }); d.multiplyScalar(.50).addScaledVector(new V(.16, -1, -.30), .50); d.addScaledVector(n, max(0, -d.dot(n)) * .9 - .10).normalize(); q.addScaledVector(d, st); }
    const root = pts[0].p, tn = new V(), bn = new V(), nn = new V(), pp = new V(); plait(M, len, .040, tip(.0125, .0085), 40, 5, (G, x, y, z, m, k, ao, id) => { const f = min(seg - 1e-4, max(0, z / st)), i = Math.floor(f), a = pts[i], c = pts[i + 1], w = f - i; pp.lerpVectors(a.p, c.p, w); nn.lerpVectors(a.n, c.n, w).normalize(); tn.subVectors(pts[min(seg, i + 2)].p, pts[max(0, i - 1)].p).normalize(); bn.crossVectors(tn, nn).normalize(); nn.crossVectors(bn, tn).normalize(); pp.addScaledVector(bn, x).addScaledVector(nn, y); G.p.push(pp.x, pp.y, pp.z); G.n.push(bn.x * m.x + nn.x * m.y + tn.x * m.z, bn.y * m.x + nn.y * m.y + tn.y * m.z, bn.z * m.x + nn.z * m.y + tn.z * m.z); G.r.push(pp.x - root.x, pp.y - root.y, pp.z - root.z); G.h.push(ao, .15 + k * .85, id, 5); const s = w < .5 ? a : c; G.si.push(...s.si); G.sw.push(...s.sw); }); }
  { const L = 1.30, s = z => .15 + z / L * 7.8; plait(T, L, .125, tip(.047, .028), 120, 7, (G, x, y, z, m, k, ao, id) => { G.p.push(0, 1.1, -1.1); G.n.push(m.x, m.y, m.z); G.r.push(x, y, max(0, min(8, s(z)))); G.h.push(ao, k, id, 4); G.si.push(0, 0, 0, 0); G.sw.push(1, 0, 0, 0); }); }
  return PLAIT = { mane: M.geo(), tail: T.geo() };
}

const GD = (f, A) => `vec3 ${f}(int g,float s){float f=floor(min(s,${KN - 2}.999));int i=int(f),b=g*${KN};float u=s-f;vec3 p0=${A}[b+max(i-1,0)],p1=${A}[b+i],p2=${A}[b+i+1],p3=${A}[b+min(i+2,${KN - 1})];return .5*(2.*p1+(p2-p0)*u+(2.*p0-5.*p1+4.*p2-p3)*u*u+(3.*p1-p0-3.*p2+p3)*u*u*u);}`;
const HEAD = `
attribute vec4 aH;attribute vec3 aR;
#ifdef HERS
uniform vec3 uG[${KN * 5}],uL[${KN * 5}];${GD('gl', 'uL')}
#else
uniform vec3 uG[${KN * 3}];
#endif
uniform vec4 uHair;uniform vec4 uShape;uniform vec3 uFall;uniform vec4 uCut;uniform float uZeb,uTuck;float hairS=0.;
${GD('gd', 'uG')}
vec3 hairN,hairT;float hairA;
#ifdef HERS
attribute vec3 aT;varying vec3 vSk;uniform mat3 uHd,uCh;uniform vec3 uSway;vec3 along(vec3 x,vec3 a,vec3 b){vec3 c=cross(a,b);return x+cross(c,x)+cross(c,cross(c,x))/max(.08,1.+dot(a,b));} /* her own hair (herhair.js): how her head and her chest are turned */
#endif
/* uCut: how long the mane is (1: as it grew), how long the tail, standing up, put away (1 mane, 2 tail, 3 both: it hangs in plaits instead). Kinds: 0 mane, 1 forelock, 2.x tail, 4 plait of the tail, 5 plaits of the mane */
/* uHair: wider when there are fewer locks, wet, time, stir. uShape: radius across, radius deep, how many weights belong to the dock, spare */
vec3 hair(vec3 p,vec3 n,mat4 sk){
  float t=aH.y,id=aH.z,wet=uHair.y,tm=uHair.z,st=uHair.w;vec3 N,T,W;
  if(aH.w<.5&&mod(uCut.w,2.)>.5||uTuck>.5&&aH.w>.5&&aH.w<1.5){hairN=vec3(0.,1.,0.);hairT=vec3(0.,0.,1.);hairA=1.;return vec3(0.,1.2,0.);}
#ifdef HERS
  if(aH.w>5.5){ /* fixed to her head at the top, further down it goes with the strings. aR: which string (-1 right, 1 left), how far down */
    float s=aR.y,ax=abs(aR.x),w=smoothstep(1.,4.,s),k=s/8.;int g=aR.x<0.?1:2,g0=ax>1.?g:0;if(ax>1.){g+=2;ax-=1.;}vec3 a=mix(mix(gd(g0,s),gd(g,s),ax),mix(gl(g0,s),gl(g,s),ax),id*.85*smoothstep(1.,7.,s)),o=mix(uHd*p,uCh*p,w)*(1.-.30*wet*w);N=mix(uHd*n,uCh*n,w);T=mix(uHd*aT,uCh*aT,w);vSk=aT;if(aH.w<5.95)T=N; /* layers of cropped hair: it stands up, and aT is the place on the scalp */
    if(s>.01){vec3 d=normalize(mix(gd(g0,min(s+.5,8.)),gd(g,min(s+.5,8.)),ax)-mix(gd(g0,max(s-.5,0.)),gd(g,max(s-.5,0.)),ax)),q=uCh*vec3(0.,-1.,0.);d=normalize(mix(q,d,w)+vec3(1e-5,0.,0.));o=along(o,q,d);N=along(N,q,d);T=along(T,q,d);}
    o+=(uCh*vec3(fract(id*7.31)-.5,(fract(id*5.7)-.5)*.6,fract(id*13.7)-.5))*uShape.w*k*k*uShape.x*.28;a+=(uCh*vec3(sin(tm*7.7+id*41.-s),cos(tm*6.1+id*23.-s),sin(tm*8.3+id*17.-s)))*st*w*(.014+.070*k)*uShape.x;N=normalize(N);if(aR.z>.0){vec3 y=(uSway*(.7+.6*fract(id*9.7))+(uCh*vec3(sin(tm*9.1+id*41.),0.,cos(tm*7.3+id*23.)))*st*.0035)*aR.z;a+=y-N*min(0.,dot(y,N));}hairN=N;hairT=normalize(T);hairA=aH.x;return a+o;
  }
  if(aH.w>3.5&&aH.w<4.5){
    float s=aR.y;int g=int(floor((aH.w-4.)*10.+.5));vec3 a=mix(gd(g,s),gl(g,s),aR.z*id*.8*smoothstep(.5,7.,s)),b=gd(g,min(s+.30,8.)),b0=gd(g,max(s-.30,0.));T=normalize(b-b0+vec3(0.,-1e-5,0.));vec3 S=uCh*vec3(1.,0.,0.);S=normalize(S-T*dot(S,T)+vec3(1e-5,0.,0.));vec3 O=cross(S,T);
    float k=s/8.,fl=k*k*st;vec2 o=p.xy*(1.+uShape.w*mix(.08,.9,aR.z)*k)*(1.-.30*wet*smoothstep(.1,.6,k));p=a+S*o.x+O*o.y+((S*sin(tm*8.3+id*41.-s)+O*cos(tm*6.9+id*29.-s))*fl*.020-vec3(0.,1.,0.)*(id-.3)*uShape.w*k*k*.035)*aR.z;
    N=normalize(S*n.x+O*n.y+T*n.z);hairN=N;hairT=normalize(T+(S*aT.x+O*aT.y)*.6);hairA=aH.x;return p;
  }
#endif
  if(aH.w>3.5&&aH.w<4.5){
    float s=aR.z;vec3 a=gd(0,s),b=gd(0,min(s+.30,8.)),b0=gd(0,max(s-.30,0.));T=normalize(b-b0+vec3(0.,-1e-5,0.));vec3 S=gd(2,s)-gd(1,s);S=normalize(S-T*dot(S,T)+vec3(1e-5,0.,0.));vec3 O=cross(S,T);
    p=a+S*aR.x+O*aR.y;N=normalize(S*normal.x+O*normal.y+T*normal.z);hairA=aH.x;
  }else if(aH.w>=2.&&aH.w<3.5&&uZeb>.9){ /* the zebra: a thin tail with short hair on it, and a tassel that starts far down */
    float DK=3.5,q=fract(id*17.31),cov=step(q,.52),u=q/.52,end=max(DK+.9,8.*uCut.y),s0=cov>.5?u*(DK-.4):DK-1.1+(q-.52)/.48*1.5,s=cov>.5?s0+t*1.25:s0+t*(end*(.80+.22*fract(id*5.3))-s0)*(.62+.38*(aH.w-2.)),an=id*97.+aR.x*2.;int g=aR.x<0.?1:2;
    vec3 a=gd(0,s),b=gd(0,min(s+.30,8.)),b0=gd(0,max(s-.30,0.));T=normalize(b-b0+vec3(0.,-1e-5,0.));vec3 S=gd(2,s)-gd(1,s);S=normalize(S-T*dot(S,T)+vec3(1e-5,0.,0.));vec3 O=cross(S,T),C=S*cos(an)+O*sin(an);
    float k=clamp((s-DK+.6)/(end-DK+.6),0.,1.),rad=mix(.031,.0185,smoothstep(0.,2.6,s)),tuft=smoothstep(0.,.35,k)*(1.-.55*smoothstep(.55,1.,k));
    a+=C*(rad*(.55+.45*fract(id*7.7))+(1.-cov)*tuft*(.030+.022*fract(id*3.3))*(1.-.5*wet)+cov*.0025*t);
    a+=((S*sin(tm*8.3+an-t*7.)+O*cos(tm*6.9+an*1.9-t*6.))*st*.05+(S*sin(an*3.)+O*cos(an*5.))*.020*(1.-.6*wet))*(1.-cov)*k*k;
    N=C;W=normalize(cross(N,T));float cw=aH.x*uHair.x*mix(1.,.62,cov)*(1.-.42*wet);p=a+W*cw-N*cw*cw*14.;N=normalize(N+W*sign(aH.x)*.50*step(1e-4,abs(aH.x)));hairS=s/DK;hairA=mix(.66,1.,fract(id*7.7));
  }else if(aH.w>=2.&&aH.w<3.5){
    float len=(aH.w-2.)/.99,s0=aR.z*uShape.z,s=min(s0+t*(${KN - 1}.-s0)*len,uCut.w>1.5?1.55+.35*fract(id*5.3):uCut.y>.995?99.:${KN - 1}.*uCut.y*(.93+.14*fract(id*5.3))),ax=abs(aR.x)*(1.-.45*wet)*(uCut.w>1.5?mix(1.,.34,smoothstep(.8,1.7,s)):1.);int g=aR.x<0.?1:2;
    vec3 a=mix(gd(0,s),gd(g,s),ax),b=mix(gd(0,s+.30),gd(g,s+.30),ax);T=normalize(b-a+vec3(0.,-1e-5,0.));vec3 S=gd(2,s)-gd(1,s);S=normalize(S-T*dot(S,T)+vec3(1e-5,0.,0.));vec3 O=cross(S,T);
    /* narrow over the dock, full in the middle, thin at the end; in the wind the locks part and each takes its own way */
    float k=s/${KN - 1}.,w1=id*41.,fan=uShape.w,k2=k*k,dk=smoothstep(.02,.30,k),hz=step(.06,uShape.x),pg=uCut.w>1.5?mix(1.,.34,smoothstep(.8,1.7,s)):1.,near_=1.-smoothstep(.9,3.4,s),R=mix(mix(mix(.72,.9,1.-dk),1.55,dk)*mix(1.,.42,smoothstep(.50,1.,k)),mix(.60,1.45,smoothstep(.10,.50,k))*mix(1.,.20,smoothstep(.56,1.,k)),hz)*(1.-.50*wet*smoothstep(.1,.5,k))*pg; /* above a plait it is gathered */
    float cu=sin(t*(3.+id*3.)+w1)*.013*smoothstep(.1,.6,t)*(1.-.5*wet),i2=fract(id*7.31)-.5,i3=fract(id*13.7)-.5;
    a+=S*(aR.x*uShape.x*R*.45+cu)+O*(aR.y*uShape.y*R*mix(.62,1.,dk)+cos(t*4.+w1*1.7)*.011*t);
    a+=(S*aR.x*.012+O*aR.y*.034)*near_*hz*pg;if(hz>.5)a=mix(gd(0,s),a,smoothstep(-.1,.95,s)); /* the horse's comes out of the skin as thick as an arm */
    a+=(S*i2*(.10+fan*.42)+O*i3*(.05+fan*.40)-vec3(0.,1.,0.)*(id*.30)*fan)*k2*uShape.x*7.*(1.-.75*wet);
    a+=(S*sin(tm*8.3+w1-t*7.)+O*cos(tm*6.9+w1*1.9-t*6.))*st*t*t*.065+O*sin(tm*7.4-s*1.5+w1*.35)*st*k*uShape.x*.55;
    N=normalize(S*aR.x*1.15+O*(aR.y+.12));W=normalize(cross(N,T));float cw=aH.x*uHair.x*(1.-.42*wet);if(uCut.w>1.5)cw*=1.1*smoothstep(1.95,1.35,s);p=a+W*cw-N*cw*cw*9.;N=normalize(N+W*sign(aH.x)*.50*step(1e-4,abs(aH.x)));
    hairA=mix(.62,1.,smoothstep(-.75,.6,aR.y))*mix(.80,1.,smoothstep(0.,.25,t));
  }else{
    vec3 r=(sk*vec4(aR,0.)).xyz;N=normalize(n);
    /* the mane was laid with the neck up. With the neck level or down it slides along the neck until it hangs straight again; only along it, so it stays on the skin */
    if(aH.w<.5||aH.w>4.5){vec3 ax=normalize((sk*vec4(0.,.72,.69,0.)).xyz);float ga=-ax.y,ra=dot(r,ax),rr=length(r-ax*ra),k=clamp(ga/sqrt(max(.10,1.-ga*ga))+1.04,-.5,2.5)*rr*(.80+.35*fract(id*5.1));p+=ax*k;r+=ax*k;}
    if(aH.w<4.5){float tc=(aH.w<.5?uCut.x:max(uCut.x,uCut.x<.2?.20:.55))*(.90+.20*fract(id*3.7));if(uCut.x>.995)tc=9.;if(t>tc){float q=1.-tc/t;p-=r*q;r*=1.-q;t=tc;}
      if(aH.w<.5&&uCut.z>.01){vec3 rt=p-r,u=(sk*vec4((id-.5)*.55,1.,-.28+(fract(id*9.1)-.5)*.5,0.)).xyz;r=mix(r,normalize(u)*aH.y*.098*(.80+.4*fract(id*5.7)),uCut.z);p=rt+r;N=normalize(mix(N,(sk*vec4(id>.5?1.:-1.,.15,0.,0.)).xyz,uCut.z));}}
    float L=length(r);T=L>1e-4?r/L:vec3(0.,1.,0.);float fr=t*(.45+.55*fract(id*7.3))*(aH.w>.5?aH.w>4.5?.42:.55:1.)*(1.-.8*uCut.z*step(aH.w,.5));
    vec3 want=T+uFall*fr*(1.-.35*wet);float zz=(p-r).z*6.5;want+=(N*(.55+.75*sin(tm*8.6+zz+id*1.6-t*2.6))+vec3(sin(tm*7.7+id*61.),cos(tm*8.9+id*23.),sin(tm*6.3+id*17.))*.50)*st*fr*1.05;vec3 d=normalize(want)*L-r;d-=N*min(0.,dot(d,N)+.004*t);
    p+=d;T=normalize(normalize(want)+vec3(0.,1e-5,0.));W=normalize(cross(N,T));if(aH.w>4.5){hairA=aH.x;}else{float cw=aH.x*uHair.x*(1.-.42*wet);p+=W*cw+N*(.002-cw*cw*14.);N=normalize(N+W*sign(aH.x)*.45*step(1e-4,abs(aH.x)));hairA=mix(.55,1.,smoothstep(0.,.45,t))*(.80+.20*fract(id*13.7));}
  }
  hairN=N;hairT=T;return p;}`;
const SK = `
#ifdef USE_SKINNING
mat4 hs=bindMatrixInverse*(skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW)*bindMatrix;
#else
mat4 hs=mat4(1.);
#endif
transformed=hair(transformed,(hs*vec4(normal,0.)).xyz,hs);`;
/** what a head of hair needs to know each frame. root, tip and odd are its colours: at the skin, sun-bleached at the end, and the few locks of another shade */
export const hairUniforms = (o = {}) => ({ uG: { value: Array.from({ length: KN * 3 }, () => new V()) }, uHair: { value: new THREE.Vector4(1, 0, 0, 0) }, uShape: { value: new THREE.Vector4(...(o.shape || [.080, .052, .45, 0])) }, uFall: { value: new V() }, uRoot: { value: new THREE.Color() }, uTip: { value: new THREE.Color() }, uOdd: { value: new THREE.Vector4(0, 0, 0, 0) }, uCut: { value: new THREE.Vector4(1, 1, 0, 0) }, uBow: { value: 0 }, uGlow: { value: 0 }, uZeb: { value: 0 }, uTuck: { value: 0 }, /* 1: the forelock is under a mask */ uSd: { value: 0 }, uOwn: { value: new THREE.Vector4(.5, .5, .5, .5) } });
export function hairMaterial(U, key = '') {
  const m = new THREE.MeshStandardMaterial({ map: key === 'p' ? fine() : strands(), roughness: .72, side: THREE.DoubleSide, alphaToCoverage: true, envMapIntensity: .8 }); m.name = 'Hair'; m.userData.hair = U; if (key === 'p') m.defines = { ...m.defines, HERS: '' };
  m.onBeforeCompile = s => { lamp(s); Object.assign(s.uniforms, U, { uGT: sky.uTime }); if (key === 'p') s.uniforms.uFur = { value: furNoise() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;varying vec4 vH;varying float vNk;' + HEAD).replace('#include <skinning_vertex>', '#include <skinning_vertex>' + SK + '\nvNormal=normalize(normalMatrix*hairN);vT=normalize(normalMatrix*hairT);vH=vec4(aH.y,aH.z,hairA,aH.w);vNk=uZeb>.9&&aH.w>1.5?hairS:dot(position.zy-aR.zy-vec2(.60,1.5),vec2(.72,.69));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;varying vec4 vH;varying float vNk;uniform vec3 uRoot,uTip;uniform vec4 uOdd,uHair;uniform float uBow,uGlow,uZeb,uSd,uGT;\n#ifdef HERS\nuniform float uEnds;varying vec3 vSk;uniform highp sampler3D uFur;\n#endif\nuniform vec4 uOwn;float hSh,hTh;' + NECK)
      .replace('#include <map_fragment>', `vec4 hx=texture2D(map,vMapUv);{
        #ifdef HERS
        bool crop=vH.w>5.5&&vH.w<5.95;float frost=smoothstep(.45,.95,vH.y)*step(.5,vMapUv.y);float rt=vH.w>5.5&&!crop?clamp(vH.w-6.,0.,1.):1.,far=clamp(fwidth(vMapUv.x)*170.-.2,0.,1.);if(rt<1.)hx.a*=smoothstep(-.45*far,.16+.45*far,rt*1.18-hx.b); /* every strand has its root in a place of its own */
        #endif
        float a=(hx.a-.42)/max(fwidth(hx.a),.02)+.5;
        #ifdef HERS
        if(rt<1.)a=mix(hx.a*1.2+(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.16*step(.03,hx.a),a,smoothstep(.7,1.,rt));
        #endif
        #ifdef HERS
        if(crop){ /* layers: each hair a dot that gets thinner with its height, fewer at the hairline; from far away only how much of the skin is covered */
          vec4 f=texture(uFur,vSk*150.),g=texture(uFur,vSk*31.);float e=clamp((vH.w-5.6)/.3,0.,1.),z=clamp(length(fwidth(vSk))*150.*8.*.55-.25,0.,1.),q=vH.y,R=mix(.74,.34,q)*(.80+.4*g.r),w=smoothstep(.10,.34,e*1.3-g.g*.55);
          a=mix(smoothstep(R+.10,R-.10,f.a),mix(.86,.16,q)*(.70+.6*g.b),z)*w;a+=(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)*.2*step(.05,a);hx=vec4(mix(.26,.66,q)*(.76+.48*mix(f.r,.5,z))*(.80+.44*texture(uFur,vSk*11.).b)*(.86+.28*g.g),mix(g.r,.5,z*.6),1.,a);
        }
        #endif
        if(a<=.02)discard;hTh=1.-smoothstep(.3,1.,hx.a)*.6;diffuseColor.a=min(a,1.);
        
        #ifdef HERS
        vec3 c=mix(uRoot,uTip,smoothstep(.02,.74,vH.x+(hx.g-.5)*.26));
        #else
        vec3 c=mix(uRoot,uTip,smoothstep(.15,1.,vH.x+(hx.g-.5)*.3));
        #endif
        
        #ifdef HERS
        float odd=smoothstep(-.06,.06,fract(vH.y*17.31)*.25+hx.g*.75-1.+uOdd.w);
        #else
        float odd=smoothstep(-.06,.06,fract(vH.y*17.31)*.8+hx.g*.2-1.+uOdd.w);
        #endif
        if(uZeb>.9&&vH.w<1.5){float d=smoothstep(-.3,.3,sin(zNeck(vNk,uSd,uOwn))+.06+(vH.x-.55)*.5);c=mix(uRoot,uTip,max(d,smoothstep(.72,1.,vH.x)*.75));odd*=.2;}else if(uZeb>.9){float tf=smoothstep(.80,1.02,vNk+(vH.y-.5)*.16),bar=smoothstep(-.25,.25,sin(vNk*23.+uSd+sin(vNk*9.+uSd)*.8)+(vH.y-.5)*.5-.1);c=mix(uRoot,uTip,max(bar,tf));odd*=.6*tf;}c=mix(c,uOdd.rgb,odd*.80);
        #ifdef HERS
        /* only the ends: her own blond down to the middle, then the dye. All colours: soft bands down the hair */
        if(uEnds>.5&&uBow<.5)c=mix(vec3(.300,.172,.074)*mix(1.,1.45,vH.x),uTip*mix(.8,1.,hx.g),crop?frost:smoothstep(.44,.66,vH.x+(hx.g-.5)*.22+(vH.y-.5)*.10));
        if(uBow>0.){float hu=fract(crop?.36-vSk.z*4.2+vSk.y*.8+hx.g*.05:vH.y*.10+vH.x*1.05+hx.g*.06-.07);vec3 rb=clamp(abs(fract(hu+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);rb=mix(vec3(.20),rb*rb,.84)*.78;c=mix(c,rb,uBow*(uEnds>.5?(crop?frost:smoothstep(.42,.62,vH.x+(hx.g-.5)*.2)):1.));}
        if(uBow<0.){float zs=smoothstep(-.35,.35,sin((crop?vSk.z*120.+vSk.y*50.:vH.x*32.+vH.y*2.6)+hx.g*1.2)+.05);c=mix(c,vec3(.016,.014,.013),zs*min(1.,-uBow*1.35)*(uEnds>.5?(crop?frost:smoothstep(.46,.60,vH.x)):1.));}
        #else
        if(uBow>0.){float hu=fract(vH.y*.92+vH.x*.40);vec3 rb=clamp(abs(fract(hu+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);c=mix(c,mix(vec3(.20),rb*rb,.86)*.80,uBow);}
        if(uBow<0.&&uZeb<.9){float zs=smoothstep(-.3,.3,vH.w<1.5||vH.w>4.5?sin(zNeck(vNk,uSd,uOwn))+.06:sin(vH.x*27.+vH.y*2.4+hx.g)+.05);c=mix(c,vec3(.016,.014,.013),zs*min(1.,-uBow*1.35));}
        #endif
        
        #ifdef HERS
        diffuseColor.rgb=c*mix(.46,1.44,mix(hx.r,.62,(1.-rt)*far*.8))*(.90+.18*fract(vH.y*5.77))*(.88+.24*fract(hx.g*3.7))*vH.z*mix(1.,.50,uHair.y);
        #else
        diffuseColor.rgb=c*mix(.50,1.12,hx.r)*(.80+.34*fract(vH.y*5.77))*vH.z*mix(1.,.42,uHair.y);
        #endif
        hSh=(hx.g-.5)*.34+(fract(vH.y*9.1)-.5)*.16;}`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
        void RE_Hair(const in IncidentLight dl,const in vec3 P,const in vec3 N,const in vec3 E,const in vec3 Nc,const in PhysicalMaterial m,inout ReflectedLight r){
          float nl=dot(N,dl.direction),wr=clamp(nl*.68+.32,0.,1.);vec3 T=normalize(vT);float tl=dot(T,dl.direction);r.directDiffuse+=dl.color*m.diffuseColor*RECIPROCAL_PI*wr*mix(1.,sqrt(max(0.,1.-tl*tl)),.45);
          T=normalize(T+N*hSh);vec3 H=normalize(dl.direction+E);float th=dot(T,H),s=sqrt(max(0.,1.-th*th)),on=smoothstep(-.15,.45,nl)*vH.z;r.directSpecular+=dl.color*on*(pow(s,mix(70.,130.,uHair.y))*mix(.035,.11,uHair.y)+pow(s,16.)*.12*m.diffuseColor);
          float b=clamp(dot(-E,dl.direction),0.,1.);b*=b;r.directDiffuse+=dl.color*m.diffuseColor*b*b*hTh*.30;}
        #undef RE_Direct
        #define RE_Direct RE_Hair`)
      .replace('#include <opaque_fragment>', '{float fair=dot(diffuseColor.rgb,vec3(.33));outgoingLight+=(reflectedLight.indirectDiffuse*.75+reflectedLight.directDiffuse*.12)*fair;if(uGlow>0.){float st=fract(vH.y*5.77),wave=.5+.5*sin(vH.x*7.-uGT*1.3+st*2.5+fract(vH.y*2.3)*3.),tp=smoothstep(.05,.95,vH.x);outgoingLight=outgoingLight*mix(1.,.30,uGlow*uLampN)+mix(vec3(.0,.16,.22),vec3(.01,1.25,.86),tp*(.55+.45*wave))*(.28+1.05*hx.r*hx.r)*(.45+.75*st)*uGlow*(.05+.80*uLampN);}}\n#include <opaque_fragment>').replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a=diffuseColor.a;');
  }; m.customProgramCacheKey = () => 'hair' + key; return m;
}
/** the same movement for the shadow */
export function hairDepth(U, key = '') { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); if (key) m.defines = { HERS: '' }; m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <skinning_vertex>', '#include <skinning_vertex>' + SK + (key ? '\nif(aH.w>5.5&&aH.w<5.95)transformed-=hairN*.012;' : '')); }; /* layers of cropped hair throw no shadow on each other */ m.customProgramCacheKey = () => 'hairdepth' + key; return m; }

const a = new V(), b = new V(), G_ = new V(), wp = new V(), ip = new THREE.Matrix4();
/** three strings of weights. seg: metres between two weights; pins: how many are held; half[k]: how far the outer strings stand off */
export class Strings {
  constructor({ seg = .168, pins = 3, half = [.030, .045, .060, .078, .088, .092, .088, .078, .062], drag = .115, stiff = .16 } = {}) { Object.assign(this, { seg, pins, half, drag, stiff }); this.p = Array.from({ length: KN * 3 }, () => new V()); this.o = this.p.map(() => new V()); this.on = false; this.n = Math.random() * 9; this.left = 0; }
  /** pin(k, side, out): where a held weight is now, in the world; air: how the air moves; k: length factor; push(p): keeps a weight out of the body; kick: sideways, a swish */
  update(dt, pin, air, k, across, push, { wet = 0, stir = 0, kick = 0, fan = 1, calm = 0, carry = null } = {}) { /* calm: at speed the hair streams. It goes with the horse (carry: its velocity), not with every bounce of the croup */ stir *= 1 - .72 * calm;
    const P = this.p, O = this.o, L = this.seg * k; let far = false; for (let g = 0; g < 3; g++) for (let i = 0; i < this.pins; i++) { pin(i, g === 1 ? -this.half[i] : g === 2 ? this.half[i] : 0, a); const q = P[g * KN + i]; if (this.on && q.distanceToSquared(a) > 4) far = true; O[g * KN + i].copy(this.on ? q : a); q.copy(a); } this.h0 = max(dt, .004);
    if (!this.on || far) { this.on = true; for (let g = 0; g < 3; g++) for (let i = this.pins; i < KN; i++) { const q = P[g * KN + i].copy(P[g * KN + i - 1]); q.y -= L; O[g * KN + i].copy(q); } }
    this.left = min(.1, this.left + dt); const H = 1 / 60; while (this.left >= H * .75) { const h = min(H, this.left); this.left -= h; this.n += h; const N = this.n;
      for (let g = 0; g < 3; g++) for (let i = this.pins; i < KN; i++) { const q = P[g * KN + i], o = O[g * KN + i], e = (i - this.pins + 1) / (KN - this.pins); a.subVectors(q, o).divideScalar(h).clampLength(0, 24); b.subVectors(air, a); const sp = b.length(), c = (this.drag * (1 - .45 * wet) * sp + .35) * (.75 + .5 * e); // the air takes hold of the thin end first
          a.addScaledVector(b, 1 - exp(-c * h)); { const u = P[g * KN + i - 1], uo = O[g * KN + i - 1]; b.subVectors(u, uo).divideScalar(i === this.pins ? this.h0 : h).clampLength(0, 24); if (calm && i === this.pins) b.lerp(carry, calm * .9); b.sub(a); a.addScaledVector(b, 1 - exp(-(17 - 8 * e) * h)); } // hair rubs on hair: it follows what it hangs from and soon stops swinging
          if (calm) { const f = 1 - exp(-calm * (5 + 4 * e) * h), s = ((carry.x - a.x) * across.x + (carry.z - a.z) * across.z) * f; a.y += (carry.y - a.y) * f; a.x += across.x * s; a.z += across.z * s; } a.y -= 9.8 * h * (1 - .10 * min(1, stir)) * (1 - .30 * calm); const w = stir * h * 9 * e; a.addScaledVector(across, w * (sin(N * 11.3 + i * 1.1 + g * 2.1) * .8 + sin(N * 6.1 + i * .7) * .7) + kick * h * (1.25 - .5 * e)); a.y += w * .6 * sin(N * 7.2 - i * .6 + g * 1.4); o.copy(q); q.addScaledVector(a, h); }
      for (let it = 0; it < 4; it++) for (let g = 0; g < 3; g++) for (let i = this.pins; i < KN; i++) { const q = P[g * KN + i], u = P[g * KN + i - 1], uu = P[g * KN + max(0, i - 2)]; // straight on is easier than round the corner, more so near the root
          const st = this.stiff * (1 - .75 * (i - this.pins) / (KN - this.pins)); a.subVectors(u, uu).setLength(L).add(u); q.lerp(a, st * (.10 + .34 * min(1, stir))); if (q.y > u.y + L * .30) q.y += (u.y + L * .30 - q.y) * .5; /* the end never turns up into a hook */ if (g) { b.copy(P[i]).addScaledVector(across, (g === 1 ? -1 : 1) * this.half[i] * k * fan); q.lerp(b, .06); } push(q, i); a.subVectors(q, u); const l = a.length() || 1; q.copy(u).addScaledVector(a, L / l); } }
  }
  /** into the space of the mesh that draws it */
  write(U, inv) { const u = U.uG.value; for (let i = 0; i < u.length; i++) u[i].copy(this.p[i]).applyMatrix4(inv); }
}
