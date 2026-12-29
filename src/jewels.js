// What pirates bury: jewels. Found only in their chests, one in each. Stones are cut, every facet a face of its own; the fire in them is in stuffs.js (GEM).
import * as THREE from 'three';
import { HEADS, BANDS, kept, tris, out, line, loop, spot, tube, onHead, wrist, frame, C } from './trim.js';
import { BELTS, plaque, coin } from './belts.js';
import { round, cord, girdle } from './clothes.js';
import { GEM, GLOSS } from './stuffs.js';
const V = THREE.Vector3, { min, max, abs, sin, cos, PI, sqrt } = Math, v = (x = 0, y = 0, z = 0) => new V(x, y, z), UP = v(0, 1, 0), RAD = PI / 180, METAL = 2, mix = (a, b, t) => a + (b - a) * t, lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const GOLD = [...lin('#e3b23c'), METAL], DEEP = [...lin('#a9781f'), METAL], RUBY = [...lin('#c0102e'), GEM], EMERALD = [...lin('#0b8a4c'), GEM], SAPPHIRE = [...lin('#1b3fbf'), GEM], PEARL = [...lin('#f4ece0'), GLOSS];
/** the chest gives one of these at a time */
export const JEWELS = ['royalcrown', 'seacrown', 'goldhoops', 'satinheels', 'eveninggown', 'silkset', 'tights', 'goldtiara', 'rubycirclet', 'rubyneck', 'medallion', 'goldbangles', 'gemrings', 'jewelbelt', 'pearlgirdle'];
/** a cut stone in a gold setting. f: x and y lie on it, z looks out; rx, ry: half its size; high: how far it stands out */
function gem(K, p, f, rx, ry, col, wt, sides = 8, high = min(rx, ry) * .62) {
  const at = (a, r, z) => p.clone().addScaledVector(f.x, cos(a) * r * rx).addScaledVector(f.y, sin(a) * r * ry).addScaledVector(f.z, z).toArray(), S = [[1.34, 0], [1.30, high * .34], [1.08, high * .46], [.96, high * .20]], st = PI * 2 / sides;
  K.sheet(sides * 2, 3, (u, t) => { const [r, z] = S[Math.round(t * 3)]; return at(u * PI * 2, r, z); }, GOLD, wt, true);
  for (let i = 0; i < sides; i++) { const a = (i + .5) * st; for (const [r0, z0, r1, z1] of [[1.02, .22, .84, .70], [.84, .70, .55, 1]]) K.sheet(1, 1, (u, t) => at(a + u * st, mix(r0, r1, t), high * mix(z0, z1, t)), col, wt); }
  K.sheet(sides, 1, (u, t) => at((u * sides + .5) * st, .55 * (1 - t), high), col, wt, true);
}
const ball = (K, p, r, col, wt, n = 9) => K.sheet(n, 6, (u, t) => { const a = u * PI * 2, e = t * PI; return [p.x + cos(a) * sin(e) * r, p.y - cos(e) * r, p.z - sin(a) * sin(e) * r]; }, col, wt, true);
/** links that go through one another. L: places close together */
function chain(K, L, r, thick, col, step = 2) { for (let i = 0; i + step < L.length; i += step) { const a = L[i].p, b = L[i + step].p, t = v().subVectors(b, a), l = t.length() * .72; t.normalize(); const n = L[i].n.clone().addScaledVector(t, -L[i].n.dot(t)).normalize(), x = (i / step) % 2 ? n : v().crossVectors(t, n), m = a.clone().lerp(b, .5); cord(K, Array.from({ length: 13 }, (_, k) => { const g = k / 12 * PI * 2; return { p: m.clone().addScaledVector(t, cos(g) * l).addScaledVector(x, sin(g) * r).addScaledVector(n, thick), n: n, w: L[i].w }; }), thick, col, 4); } }

Object.assign(HEADS, {
  /** arches of gold wire, rising to the middle, a pearl on each and a drop under it */
  goldtiara: kept('goldtiara', (K, F, R) => {
    const el = line(50, 26, 2), n = 60, wt = onHead(K), L = loop(R, el, n, .0058), at = a => { const q = ((a % 360) + 360) % 360 / 360 * n, i = Math.floor(q) % n, j = (i + 1) % n, r = mix(L[i].r, L[j].r, q - Math.floor(q)); return C.clone().addScaledVector(out(a, el(a)), r); };
    for (const [o, r] of [[0, .0021], [-.0052, .0012]]) tube(K, Array.from({ length: n + 1 }, (_, i) => at(i / n * 360).add(v(0, o, 0))), r, GOLD, wt, 6);
    for (let i = -5; i <= 5; i++) { const w = 13.5, a = i * w, k = cos(a / 75 * PI / 2) ** 1.2, h = .010 + .034 * k, d = out(a, 0), top = at(a).addScaledVector(UP, h).addScaledVector(d, -h * .10), pts = Array.from({ length: 15 }, (_, j) => { const t = j / 14 * 2 - 1, q = at(a + t * w * .62); return q.addScaledVector(UP, h * sqrt(max(0, 1 - t * t))).addScaledVector(d, -h * .10 * (1 - t * t)); }); tube(K, pts, .0013, GOLD, wt, 5); ball(K, top.clone().add(v(0, .0036, 0)), .0032 + .0016 * k, PEARL, wt);
      const f = frame(out(a, 8)); if (i % 2 === 0) gem(K, at(a).addScaledVector(UP, h * .44).addScaledVector(d, .0004), f, .0036 + .0024 * k, .0050 + .0036 * k, i === 0 ? RUBY : i % 4 ? SAPPHIRE : RUBY, wt, 8); else ball(K, at(a).addScaledVector(UP, h * .42), .0026 + .0012 * k, PEARL, wt); }
  }),
  /** a king's: a broad rim, eight points with leaves, and arches that meet under a ball */
  royalcrown: kept('royalcrown', (K, F, R) => {
    const el = line(41, 29, 17), n = 64, wt = onHead(K), L = loop(R, el, n, .0065), r0 = L.reduce((m, q) => m + q.r, 0) / n, P = (i, up, o = 0) => { const q = L[((Math.round(i) % n) + n) % n], p = C.clone().addScaledVector(q.d, q.r + o), k = up * .16, l = Math.hypot(p.x, p.z - C.z) || 1; p.x += p.x / l * k; p.z += (p.z - C.z) / l * k; p.y += up; return p; }, S = [[-.0060, -.002], [-.0060, .0022], [-.0036, .0034], [0, .0018], [.0120, .0018], [.0156, .0034], [.0180, .0022], [.0180, -.002]]; void r0;
    K.sheet(n, 7, (u, t) => { const [y, o] = S[Math.round(t * 7)]; return P(u * n, y, o).toArray(); }, (u, t) => { const k = abs(t - .5) < .2 ? .78 : 1.05; return [GOLD[0] * k, GOLD[1] * k, GOLD[2] * k, METAL]; }, wt, true); const top = C.clone().add(v(0, .148, -.004));
    for (let k = 0; k < 16; k++) { const i = k * n / 16, big = k % 2 === 0, d = L[i % n].d, f = frame(v(d.x, .08, d.z)); gem(K, P(i, .0062, .0022), f, big ? .0052 : .0040, big ? .0058 : .0040, [RUBY, PEARL, SAPPHIRE, PEARL, EMERALD, PEARL, SAPPHIRE, PEARL][k % 8] === PEARL ? RUBY : [RUBY, RUBY, SAPPHIRE, RUBY, EMERALD, RUBY, SAPPHIRE, RUBY][k % 8], wt, 8);
      if (big) { const o = P(i, .0300, .0006); for (const [a, l, w] of [[0, .0170, .0070], [1.35, .0125, .0055], [-1.35, .0125, .0055]]) K.sheet(4, 6, (u, t) => { const e = u * 2 - 1, q = w * sin(PI * min(1, .12 + .88 * t)) ** .8 * e, x = sin(a) * l * t + cos(a) * q, y = cos(a) * l * t - sin(a) * q; return o.clone().addScaledVector(f.x, x).addScaledVector(f.y, y).addScaledVector(f.z, .0024 * (1 - e * e) + .004 * t * t).toArray(); }, GOLD, wt); tube(K, [P(i, .0170, .0010), o], .0030, GOLD, wt, 6); ball(K, o.clone().addScaledVector(f.z, .0030), .0034, PEARL, wt, 8); } else { tube(K, [P(i, .0170, .0010), P(i, .0260, .0008)], .0018, GOLD, wt, 5); ball(K, P(i, .0290, .0008), .0036, PEARL, wt, 8); } }
    for (let k = 0; k < 4; k++) { const a = P(k * n / 4, .0420, .0010), out_ = v(a.x, 0, a.z - C.z).normalize(), c = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(top, .42).add(v(0, .030, 0)).addScaledVector(out_, .016), top), pts = c.getPoints(14); tube(K, pts, .0026, GOLD, wt, 6); for (let i = 2; i < 13; i += 2) ball(K, pts[i].clone().addScaledVector(out_, .0026).add(v(0, .0016, 0)), .0021, PEARL, wt, 7); } ball(K, top.clone().add(v(0, .0060, 0)), .0085, GOLD, wt, 14); for (const [w, h] of [[.0018, .0130], [.0075, .0022]]) K.sheet(4, 1, (u, t) => { const a = u * PI * 2 + PI / 4; return top.clone().add(v(cos(a) * w, .0205 + (w > .005 ? .0015 : 0) + (t - .5) * h, sin(a) * .0018)).toArray(); }, GOLD, wt, true);
  }),
  /** what a queen of the sea would wear: silver, branches of coral, and pearls */
  seacrown: kept('seacrown', (K, F, R) => {
    const el = line(48, 28, 4), n = 60, wt = onHead(K), L = loop(R, el, n, .0060), SILVER = [...lin('#cfd3d6'), METAL], cs = ['#d9563f', '#e88b73', '#c23a2a'].map(h => [...lin(h), GLOSS]), P = (i, up, o = 0) => { const q = L[((Math.round(i) % n) + n) % n]; return C.clone().addScaledVector(q.d, q.r + o).add(v(0, up, 0)); }; let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    for (let k = 0; k < 3; k++) tube(K, Array.from({ length: n + 1 }, (_, i) => P(i, .0032 * sin(i / n * PI * 2 * 9 + k * 2.094), .0018 * cos(i / n * PI * 2 * 9 + k * 2.094))), .0019, SILVER, wt, 6);
    const branch = (p, d, l, r, c, deep) => { const x = v(rnd() - .5, rnd() * .4, rnd() - .5).multiplyScalar(.5), pts = [0, .33, .66, 1].map(t => p.clone().addScaledVector(d, l * t).addScaledVector(x, l * t * t * .5)); tube(K, pts, t => r * (1 - .55 * t), c, wt, 6); ball(K, pts[3], r * .62, c, wt, 6); if (deep) for (let k = 0; k < 2 + deep; k++) { const q = pts[1 + (k % 2)], e = d.clone().add(v((rnd() - .5) * 1.9, .1 + rnd() * .5, (rnd() - .5) * 1.9)).normalize(); branch(q, e, l * (.42 + .22 * rnd()), r * .66, c, deep - 1); } };
    for (let k = -6; k <= 6; k++) { const i = k * 2.6, w = cos(k / 7.5 * PI / 2), d = L[((Math.round(i) % n) + n) % n].d; if (k % 2 === 0) branch(P(i, .0020, .0004), v(d.x * .22, 1, d.z * .22).normalize(), .022 + .026 * w, .0025 + .0010 * w, cs[(k + 6) % 3], w > .5 ? 2 : 1); else { tube(K, [P(i, .001), P(i, .010 + .012 * w)], .0010, SILVER, wt, 4); ball(K, P(i, .0125 + .0135 * w), .0040 + .0022 * w, PEARL, wt, 10); } } for (const k of [-3.9, 0, 3.9]) gem(K, P(k * 1.33, .0002, .0030), frame(L[((Math.round(k * 1.33) % n) + n) % n].d), .0056, .0062, [...lin('#0f9a8c'), GEM], wt, 8);
  }),
  /** a flat band with a twisted edge, and one stone on her forehead */
  rubycirclet: kept('rubycirclet', (K, F, R) => {
    const el = line(25, 21, 0), n = 64, wt = onHead(K), L = loop(R, el, n, .0050), P = (i, up, off = 0) => { const q = L[((i % n) + n) % n]; return C.clone().addScaledVector(q.d, q.r + off).add(v(0, up, 0)); }, ROW = [[-.0052, -.002], [-.0050, .0006], [0, .0011], [.0050, .0006], [.0052, -.002]];
    K.sheet(n, 4, (u, t) => { const [y, o] = ROW[Math.round(t * 4)]; return P(Math.round(u * n), y, o).toArray(); }, (u, t) => { const k = .86 + .20 * (.5 + .5 * sin(u * PI * 2 * 32)) * (abs(t - .5) < .1 ? 1 : 0); return [GOLD[0] * k, GOLD[1] * k, GOLD[2] * k, METAL]; }, wt, true);
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) tube(K, Array.from({ length: n * 3 + 1 }, (_, i) => { const a = i / 3 * 1.9 + k * PI, j = Math.floor(i / 3), t = i / 3 - j; return P(j, 0).lerp(P(j + 1, 0), t).add(v(0, s * .0058 + .0009 * sin(a), 0)).addScaledVector(L[j % n].d, .0006 + .0009 * cos(a)); }), .0009, k ? DEEP : GOLD, wt, 4);
    const put = (a, up, rx, ry, col) => { const d = out(a, el(a)); gem(K, P(Math.round(a / 360 * n), up, .0010), frame(v(d.x, d.y * .35, d.z)), rx, ry, col, wt, 8); }; put(0, .0015, .0082, .0100, RUBY); for (const s of [-1, 1]) { put(s * 360 / n * 3, 0, .0040, .0046, EMERALD); put(s * 360 / n * 6, 0, .0034, .0038, RUBY); } { const p = P(0, -.0165, .0020); tube(K, [P(0, -.0100, .0018), p.clone().add(v(0, .0040, 0))], .0008, GOLD, wt, 4); ball(K, p, .0042, PEARL, wt); }
  }),
});
/** a ring, a hand's bone and which stone */
function ring(K, F, R, hand, finger, stone, wide) {
  const J = R.J, a = J[hand + 'Hand' + finger + '1'], b = J[hand + 'Hand' + finger + '2']; if (!a || !b) return; const ax = v().subVectors(b.bp, a.bp).normalize(), o = a.bp.clone().lerp(b.bp, .52), back = v(0, 1, 0).addScaledVector(ax, -ax.y).normalize(), x = v().crossVectors(back, ax).normalize(), T = F.T.map(t => t.map(q => F.P[q])).filter(t => t[0].distanceTo(o) < .035), w = [[K.bone(hand + 'Hand' + finger + '1'), 1]], wt = () => w, ray = new THREE.Ray(), hit = v();
  const r = d => { let m = .0072; ray.set(o, d); for (const t of T) { const h = ray.intersectTriangle(t[0], t[1], t[2], false, hit); if (h) { const l = h.distanceTo(o); if (l < .0125) m = max(m, l); } } return m; }, n = 22, D = Array.from({ length: n }, (_, i) => { const g = i / n * PI * 2, d = x.clone().multiplyScalar(cos(g)).addScaledVector(back, sin(g)); return { d, r: r(d) }; }), S = [[-1, 0], [-.9, .0011], [0, .0015], [.9, .0011], [1, 0]];
  K.sheet(n, 4, (u, t) => { const q = D[Math.round(u * n) % n], [s, h] = S[Math.round(t * 4)]; return o.clone().addScaledVector(q.d, q.r + .0002 + h).addScaledVector(ax, s * wide).toArray(); }, GOLD, wt, true); const top = r(back); gem(K, o.clone().addScaledVector(back, top + .0012), { x, y: ax, z: back }, .0042, .0050, stone, wt, 8);
}
Object.assign(BANDS, {
  /** three thin ones that knock together, and a broad one with stones */
  goldbangles: kept('goldbangles', (K, F, R) => {
    const { ax, wt, at: skin } = wrist(K, F, R), O = skin(0, 0, -.030)[0].clone().add(skin(PI, 0, -.030)[0]).lerp(skin(PI / 2, 0, -.030)[0].clone().add(skin(-PI / 2, 0, -.030)[0]), .5).multiplyScalar(.5), RO = Array.from({ length: 48 }, (_, i) => skin(i / 48 * 2 * PI, 0, -.030)[0].distanceTo(O)).reduce((a, b) => max(a, b), 0), at = (g, h, s) => { const [p, d] = skin(g, 0, s); if (s < -.015) return [O.clone().addScaledVector(ax, s + .030).addScaledVector(d, RO + h), d]; return [p.addScaledVector(d, h), d]; }, n = 40, E = [[.0008, -.0110], [.0036, -.0104], [.0040, 0], [.0036, .0104], [.0008, .0110]]; K.sheet(n, 4, (u, t) => { const [h, s] = E[Math.round(t * 4)]; return at(u * 2 * PI, h, s - .030)[0].toArray(); }, (u, t) => { const k = .84 + .22 * (.5 + .5 * cos(u * PI * 2 * 20)) * (abs(t - .5) < .1 ? 1 : 0); return [GOLD[0] * k, GOLD[1] * k, GOLD[2] * k, METAL]; }, wt, true);
    for (const s of [-1, 1]) tube(K, Array.from({ length: n + 1 }, (_, i) => at(i / n * 2 * PI, .0040, s * .0105 - .030)[0]), .0014, DEEP, wt, 5); for (let i = 0; i < 6; i++) { const [p, d] = at(i / 6 * 2 * PI + .2, .0036, -.030); gem(K, p, { x: v().crossVectors(ax, d).normalize(), y: ax, z: d }, .0044, .0052, [RUBY, SAPPHIRE, EMERALD][i % 3], wt, 8); }
    for (let k = 0; k < 3; k++) tube(K, Array.from({ length: n + 1 }, (_, i) => { const g = i / n * 2 * PI; return at(g, .0042 + .0014 * sin(g + k * 2), -.0110 + k * .0058 + .0016 * sin(g + k * 1.7))[0]; }), k === 1 ? t => .0014 + .0005 * abs(sin(t * PI * 24)) : .0014, k === 1 ? DEEP : GOLD, wt, 6);
  }),
  gemrings: kept('gemrings', (K, F, R) => { ring(K, F, R, 'Left', 'Index', RUBY, .0022); ring(K, F, R, 'Left', 'Ring', SAPPHIRE, .0018); ring(K, F, R, 'Right', 'Middle', EMERALD, .0022); ring(K, F, R, 'Right', 'Pinky', RUBY, .0016); }),
});
const face = q => { const x = v().crossVectors(UP, q.n).normalize(); return { x, y: v().crossVectors(q.n, x), z: q.n }; };
Object.assign(BELTS, {
  /** plates of gold, hinged, a stone in each */
  jewelbelt(K, R) {
    const f = round(R, .962, .0200), N = 20; girdle(K, R, .962, .0110, .0185, DEEP); for (let i = 0; i < N; i++) { const q = f(i / N * PI * 2), big = i === 0, wt = () => q.w; plaque(K, q, big ? .0250 : .0158, big ? .0205 : .0150, big ? 2 : 5, GOLD, (l, a) => .0016 + .0022 * (1 - l ** 6) - .0011 * (l > .70 && l < .84 ? 1 : 0) + (big ? .0010 * cos(a * 14) * (l > .84 ? 1 : 0) : 0), big ? 40 : 24, 9);
      gem(K, q.p.clone().addScaledVector(q.n, .0034), face(q), big ? .0112 : i % 2 ? .0056 : .0070, big ? .0092 : i % 2 ? .0056 : .0082, big ? RUBY : [EMERALD, RUBY, SAPPHIRE][i % 3], wt, big ? 10 : 8); if (!big) for (const s of [-1, 1]) ball(K, q.p.clone().addScaledVector(face(q).x, s * .0195).addScaledVector(q.n, .0020), .0034, PEARL, wt, 8); }
  },
  /** two chains and swags of pearls that hang between gold flowers */
  pearlgirdle(K, R, few, skirt) {
    const off = skirt ? .0235 : .0200, rows = [.970, .958, .946, .934, .922].map(y => round(R, y, off)), at = (a, d) => { const t = min(3.999, max(0, d / .012)), i = Math.floor(t), A = rows[i](a), B = rows[i + 1](a), k = t - i; return { p: A.p.clone().lerp(B.p, k), n: A.n.clone().lerp(B.n, k).normalize(), w: A.w }; }, M = 160; for (const d of [0, .009]) chain(K, Array.from({ length: M + 1 }, (_, i) => at(i / M * PI * 2, d)), .0024, .0009, d ? DEEP : GOLD);
    const S = 10; for (let k = 0; k < S; k++) { const a0 = (k + .5) / S * PI * 2, q = at(a0, .0045), wt = () => q.w; plaque(K, q, .0115, .0115, 2, GOLD, (l, a) => .0014 + .0030 * (1 - l * l) * (.75 + .25 * cos(a * 6)), 30, 7); gem(K, q.p.clone().addScaledVector(q.n, .0032), face(q), .0040, .0040, k % 2 ? SAPPHIRE : RUBY, wt, 8);
      for (let i = 1; i < 14; i++) { const t = i / 14, e = at(a0 + t * PI * 2 / S, .010 + .030 * sin(t * PI) ** .8), big = i === 7; ball(K, e.p.clone().addScaledVector(e.n, .0010), big ? .0052 : .0036, PEARL, () => e.w, 8); if (big) { const g = at(a0 + t * PI * 2 / S, .048); gem(K, g.p.clone().addScaledVector(g.n, .0006), face(g), .0044, .0060, EMERALD, () => g.w, 8); } } }
  },
});
/** on the line round her neck. L: 73 places, 36 in front; at: which way is out, down and across */
export const NECK = {
  rubyneck(K, L, at) {
    chain(K, L, .0021, .0008, GOLD, 1); for (let i = -5; i <= 5; i++) { const q = L[36 + i * 3 + Math.sign(i)], [n, y, x] = at(q), k = cos(i / 6.5 * PI / 2), f = { x: x.clone(), y: y.clone().negate(), z: n }, r = .0034 + .0040 * k; if (f.x.clone().cross(f.y).dot(n) < 0) f.x.negate(); gem(K, q.p.clone().addScaledVector(n, .0008).addScaledVector(y, r * .9), f, r, r * 1.16, RUBY, () => q.w, 8); if (abs(i) < 3) { const p = q.p.clone().addScaledVector(y, r * 3.0 + .002).addScaledVector(n, .0036); i ? ball(K, p, .0032 + .0008 * k, PEARL, () => q.w) : gem(K, p.addScaledVector(y, .0065).addScaledVector(n, -.0028), f, .0066, .0098, RUBY, () => q.w, 10); } }
  },
  medallion(K, L, at) {
    chain(K, L, .0040, .0013, GOLD, 2); const q = L[36], [n, y, x] = at(q), f = { x: x.clone(), y: y.clone().negate(), z: n }, wt = () => q.w, R = .0240, o = q.p.clone().addScaledVector(y, R + .0045).addScaledVector(n, .0022); if (f.x.clone().cross(f.y).dot(n) < 0) f.x.negate(); const high = (l, a) => .0018 + .0026 * (l > .86 ? 1 : 0) + .0018 * max(0, cos(a * 12)) * (l > .40 && l < .80 ? 1 - abs(l - .6) * 4 : 0); K.sheet(72, 14, (u, t) => { const a = u * PI * 2, l = 1 - t; return o.clone().addScaledVector(f.x, cos(a) * l * R).addScaledVector(f.y, sin(a) * l * R).addScaledVector(f.z, l > .99 ? 0 : high(l, a)).toArray(); }, (u, t) => { const l = 1 - t, k = l > .86 ? 1.05 : .62 + .50 * max(0, cos(u * PI * 24)); return [GOLD[0] * k, GOLD[1] * k, GOLD[2] * k * k, METAL]; }, wt, true);
    gem(K, o.clone().addScaledVector(n, .0016), f, .0078, .0078, EMERALD, wt, 10); cord(K, Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI * 2; return { p: q.p.clone().addScaledVector(y, .0020 + cos(a) * .0044).addScaledVector(n, .0022 + sin(a) * .0034), n: x, w: q.w }; }), .0012, GOLD, 5);
  },
};
