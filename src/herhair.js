// Her own hair: the locks lie on her head as a comb would leave them, and hang on strings of weights (Swing). Drawn with the locks of a horse (hair.js).
// A tie, one plait, two plaits, loose, or a bun: only the shape changes, the material is always the same one.
import * as THREE from 'three';
import { Locks, plait, KN, hairUniforms, hairMaterial, hairDepth } from './hair.js';
import { nearest } from './clothes.js';
import { DYES } from './mane.js';
import { hue } from './face.js';
import { isCape } from './cape.js';
const V = THREE.Vector3, { min, max, abs, hypot, sin, cos, exp, PI } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647, v = (x, y, z) => new V(x, y, z);
/** where the tie sits, as she was modelled, and which way it points */
const TIE = v(-.0083, 1.6565, -.176), OUT = v(0, .20, -1).normalize(), HIGH = { p: TIE, n: OUT }, LOW = { p: v(-.001, 1.588, -.170), n: v(0, -.28, -1).normalize() }; /* LOW: at the nape, under the brim of a hat */
/** the strings of every style: metres between two weights, and where the first two of each string are held (middle, right, left) */
const BEHIND = [[-.0083, 1.6575, -.171], [-.0083, 1.653, -.207]];
const down = (a, b, L) => { const A = v(...a), d = v(...b).sub(A).normalize(); return Array.from({ length: KN }, (_, i) => A.clone().addScaledVector(d, i * L)); }, flip = P => P.map(q => v(-q.x, q.y, q.z));
/** seg: metres between two weights. flap: how much the air behind her shakes it. drag: how much the air holds, rub: how soon a swing dies, stiff: how far it stands off the tie, wide: how thick it is where it lies on her */
const STYLE = {
  pony: { seg: .036, drag: .17, rub: 1.3, stiff: .13, firm: .17, wide: .017, rest: [down(...BEHIND, .036)], run: [0] }, plait: { seg: .041, drag: .050, rub: 2.0, stiff: .13, firm: .75, flap: .16, wide: .015, rest: [down(...BEHIND, .041)], run: [0] }, bun: { seg: .036, rest: [down(...BEHIND, .036)], run: [] },
  plaits: { seg: .036, drag: .055, rub: 1.8, stiff: .10, firm: .75, flap: .16, wide: .013, rest: [down([0, 1.572, -.16], [0, 1.536, -.16], .036), down([-.061, 1.575, -.120], [-.071, 1.541, -.124], .036), down([.061, 1.575, -.120], [.071, 1.541, -.124], .036)], run: [1, 2] },
  loose: { seg: .036, drag: .22, rub: 2.4, stiff: .03, firm: .04, wide: .011, home: 9, sheet: .082, run: [0, 1, 2, 3, 4] },
  bob: { seg: .0108, drag: .17, rub: 3, stiff: .12, firm: .6, wide: .004, home: 90, head: 1, run: [0, 1, 2, 3, 4], rest: [[[0, 1.598, -.166], [0, 1.512, -.146]], [[-.091, 1.602, -.078], [-.080, 1.517, -.076]], [[.058, 1.600, -.136], [.052, 1.515, -.124]], [[-.081, 1.604, -.006], [-.067, 1.519, .006]], [[.078, 1.606, -.099], [.070, 1.521, -.092]]].map(([a, b]) => down(a, b, .0108)) },
  pixie: { seg: .02, rest: [down([0, 1.60, -.16], [0, 1.58, -.16], .02)], run: [] },
};
{ const b = [LOW.p.toArray(), LOW.p.clone().add(LOW.n).toArray()]; for (const k of ['pony', 'plait', 'bun']) STYLE[k + '~'] = { ...STYLE[k], low: 1, rest: [down(...b, STYLE[k].seg)] }; for (const k of ['pixie', 'bob']) STYLE[k + '~'] = { ...STYLE[k], flat: 1 }; }
/** loose hair at rest: down her back in the middle, behind the shoulder at the side, two fingers off the skin */
const TOP = 1.600, BACK = [[1.600, -.167], [1.564, -.164], [1.528, -.156], [1.492, -.148], [1.456, -.147], [1.420, -.152], [1.384, -.157], [1.348, -.158], [1.312, -.154]].map(([y, z]) => v(0, y, z)), SIDE = [[.074, 1.600, -.104], [.076, 1.564, -.110], [.077, 1.528, -.117], [.079, 1.492, -.124], [.083, 1.456, -.133], [.088, 1.420, -.144], [.090, 1.384, -.153], [.088, 1.348, -.156], [.083, 1.312, -.150]].map(q => v(...q));

STYLE.loose.rest = (() => { const o = SIDE.map((q, i) => v(q.x + .004, q.y, q.z + .012)); return [BACK, flip(SIDE), SIDE, flip(o), o]; })();
/** where the outer locks lie when they have fallen over the shoulder */
const FRONT = [[.078, 1.600, -.092], [.080, 1.566, -.094], [.086, 1.534, -.080], [.092, 1.505, -.055], [.096, 1.478, -.026], [.099, 1.446, .000], [.101, 1.412, .022], [.102, 1.377, .043], [.102, 1.341, .062]].map(q => v(...q)), FRONTS = [flip(FRONT), FRONT];

/** one ribbon along points that know the way out (n) and, for the shader, their place between the strings (r) and what is left over (o). c0, c1: from the colour at the root (0) to that of the tips (1) */
function ribbon(G, L, w, kind, ao = () => 1, col = 0, rnd = .5, u0 = .02, u1 = .93, c0 = 0, c1 = 1, arch = 1 /* how round it is across */) {
  const b = G.p.length / 3, m = L.length - 1, t = v(), s = v(), T = L.map((q, i) => v().subVectors(L[min(m, i + 1)].p, L[max(0, i - 1)].p).normalize());
  L.forEach((q, i) => { const k = i / m; t.copy(T[i]); s.crossVectors(q.n, t).normalize(); for (const c of [-1, 0, 1]) { const e = c * w(k), x = q.o.clone().addScaledVector(s, e).addScaledVector(q.n, -e * e * 11 * arch), n = q.n.clone().addScaledVector(s, c * .45 * arch).normalize(); G.p.push(x.x, x.y, x.z); G.n.push(n.x, n.y, n.z); G.t.push(t.x, t.y, t.z); G.r.push(...q.r); G.uv.push((col + .5 + c * .47) / 4, mix(u0, u1, k)); G.h.push(ao(k), mix(c0, c1, k), rnd, kind); } });
  for (let k = 0; k < m; k++) for (const c of [0, 1]) { const a = b + k * 3 + c; G.i.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
}
const spline = (P, n) => new THREE.CatmullRomCurve3(P, false, 'centripetal').getPoints(n);
/** head and painted hair as one surface to lay locks on */
function skull(R) {
  const F = { P: [], N: [], W: [], T: [] }; R.body.traverse(m => { if (!m.isSkinnedMesh || !['head', 'hair'].includes(m.material.name)) return; const A = m.geometry.attributes, I = m.geometry.index, at = new Map(), put = i => { let k = at.get(i); if (k === undefined) { at.set(i, k = F.P.length); F.P.push(v().fromBufferAttribute(A.position, i)); F.N.push(v().fromBufferAttribute(A.normal, i)); F.W.push([[0, 1]]); } return k; }; for (let i = 0; i < I.count; i += 3) { const t = [0, 1, 2].map(q => I.getX(i + q)); if (t.every(q => A.position.getY(q) > 1.49 && A.position.getZ(q) < .066)) F.T.push(t.map(put)); } }); return F;
}
const C = v(0, 1.615, -.075);
/** a point brought onto the skull, h above it. The way out is a mix of the skin's own and away from the middle, so that locks do not fold at the ears */
const onto = (F, p, h) => { const q = nearest(F, p), n = v().subVectors(q.p, C).normalize().multiplyScalar(.6).addScaledVector(q.n, .6).normalize(); return { p: q.p.clone().addScaledVector(n, h), n }; };
/** a piece that is fixed to the head: everything hangs on the first weight of the middle string */
const fixed = (L, O) => L.map(q => ({ ...q, o: q.p.clone().sub(O), r: [0, 0, 0] }));

/** all hair combed back into the tie: a closed base like a flat funnel, and broad locks over it that begin on the painted hair */
function combed(G, F, O, r) {
  const X = v(1, 0, 0), Y = v().crossVectors(OUT, X).normalize(), M = 36, way = (a, far, h) => { const d = X.clone().multiplyScalar(cos(a)).addScaledVector(Y, sin(a)), p0 = onto(F, TIE.clone().addScaledVector(d, far), h), e = TIE.clone().addScaledVector(d, .0118).addScaledVector(OUT, .006 + h * .4), m = p0.p.clone().lerp(e, .55).addScaledVector(OUT, .0045 + h * .6), n1 = d.clone().addScaledVector(OUT, .55).normalize(); return { P: [p0.p, m, e, TIE.clone().addScaledVector(d, .0100).addScaledVector(OUT, .017)], n: t => p0.n.clone().lerp(n1, ss(.3, 1, t)).normalize() }; };
  const b = G.p.length / 3, K = 7; for (let i = 0; i <= M; i++) { const w = way(i / M * PI * 2, .047, .0002), L = spline(w.P, K); L.forEach((p, k) => { const n = w.n(k / K), t = L[min(K, k + 1)].clone().sub(L[max(0, k - 1)]).normalize(), o = p.clone().sub(O); G.p.push(o.x, o.y, o.z); G.n.push(n.x, n.y, n.z); G.t.push(t.x, t.y, t.z); G.r.push(0, 0, 0); G.uv.push(.125 + .06 * sin(i * 2.7), .10 + .25 * k / K); G.h.push(mix(.80, .62, k / K), .10 + .2 * k / K, .5, 6); if (i && k) { const a = b + i * (K + 1) + k; G.i.push(a - 1, a, a - K - 1, a - 1, a - K - 1, a - K - 2); } }); }
  for (let l = 0; l < 2; l++) for (let i = 0; i < 21; i++) { const w = way((i + l * .5) / 21 * PI * 2 + (r() - .5) * .12, .062 + .030 * r() * (1 - l * .5) - l * .008, .0008 + l * .0009), L = spline(w.P, 10).map((p, k) => ({ p: p.addScaledVector(w.n(0), -.0050 * (1 - ss(0, .30, k / 10))), n: w.n(k / 10) })); /* it begins under the painted hair */ ribbon(G, fixed(L, O), t => .0112 * (1 - .60 * ss(.35, .95, t)), 6, t => mix(mix(.80, 1, ss(0, .4, t)), .74, ss(.6, 1, t)), (r() * 4) | 0, r(), .10, .55, -.05, .36); }
}
/** the same with the tie at the nape: from forehead and temples over the ears, and a little up from the neck */
function low(G, F, O, r) {
  plug(G, F, O); const { p: E, n: N } = LOW, X = v(1, 0, 0), Y = v().crossVectors(N, X).normalize(), jobs = [], on = (a, q, h) => E.clone().addScaledVector(X, cos(a) * q).addScaledVector(Y, sin(a) * q).addScaledVector(N, h);
  for (const side of [-1, 1]) { for (let l = 0; l < 3; l++) for (let i = 0; i < 11; i++) { const h = (i + .5 * (l % 2) + r() * .5) / 11; jobs.push([arc(F, h, .024 * l + .010 * r(), side), PI / 2 - side * mix(.08, 1.75, h), .0016 + .0014 * l + .0004 * (i % 3), .0048, l]); } for (let i = 0; i < 5; i++) { const x = .006 + i * .010; jobs.push([onto(F, v(side * x, 1.556 + i * .004, -.15), 0).p, -PI / 2 + side * (.25 + i * .24), .0022, .0040, 1]); } }
  for (const [from, a, h, sink, l] of jobs) { const P = over(F, from, on(a, .012, -.012), h, 8, sink); P.push({ p: on(a, .0112, .002), n: P[8].n }, { p: on(a, .0098, .016), n: v().addScaledVector(X, cos(a)).addScaledVector(Y, sin(a)) }); ribbon(G, fixed(spline(P.map(q => q.p), 13).map((p, k) => ({ p, n: P[min(10, Math.round(k / 13 * 10))].n })), O), t => .0125 * (1 - .66 * ss(.5, 1, t)), 6, t => mix(1, .74, ss(.75, 1, t)) * mix(.84, 1, l / 2) * mix(.92, 1, ss(0, .25, t)), (r() * 4) | 0, r(), .10, .70, .10, .45); }
}
/** a tail of hair behind the tie: round bunches that stay together, thinning out in points. Offsets across and out from the middle string */
function tail(G, r) {
  const B = 9, bunch = Array.from({ length: B }, (_, i) => { const a = i * 2.39996, q = Math.sqrt((i + .5) / B); return { x: cos(a) * q, y: sin(a) * q, end: .82 + .18 * r(), ph: r() * 6 }; }), R = k => mix(.0098, .0265, ss(0, .28, k)) * (1 - .62 * ss(.45, 1, k));
  for (let i = 0; i < 58; i++) {
    const ring = i < 26 ? 1 : i < 44 ? .68 : .34, a0 = (i * .618034 % 1) * PI * 2, X = cos(a0) * ring, Y = sin(a0) * ring, b = bunch.reduce((p, q) => hypot(p.x - X, p.y - Y) < hypot(q.x - X, q.y - Y) ? p : q), end = b.end * (.90 + .10 * r()), w = (i % 9 === 4 ? .0052 : .0098) * (.85 + .3 * r()), pt = [];
    for (let k = 0; k <= 14; k++) { const u = k / 14 * end, q = ss(.18, .95, u) * .66, rr = R(u) * (1 + (i % 7 - 3) * .022), x = mix(X, b.x * .9 + (X - b.x) * .28, q) * rr * 1.12 + .0032 * sin(u * 7 + b.ph) * ss(.1, .5, u), y = mix(Y, b.y * .9 + (Y - b.y) * .28, q) * rr * .92 + .0028 * cos(u * 6 + b.ph * 1.7) * ss(.1, .5, u); pt.push({ o: v(x, y, 0), p: v(x, y, u * .29), n: v(mix(X, x / rr, .6), mix(Y, y / rr, .6) + .18, 0).normalize(), r: [0, u * 7.96, 1] }); }
    ribbon(G, pt, t => w * (.62 + .55 * ss(0, .3, t)) * (1 - .80 * t * t * t), 4, t => mix(.62, 1, ss(-.75, .7, Y)) * mix(.84, 1, ss(0, .25, t)) * mix(.70, 1, ring), (r() * 4) | 0, (b.ph / 6 * .7 + r() * .3) % 1, .03, .93, .30, 1);
  }
}
/** a plait on a string (g: 0 middle, 1 right, 2 left), tied off with a small brush below. Tells where the lower tie sits */
function braid(G, g, len, r0, r1, period, st) {
  const tip = k => k < .84 ? mix(r0, r1, k / .84) : k < .865 ? r1 * .62 : k < .93 ? r1 * (.62 + .42 * ss(.87, .92, k)) : r1 * 1.04 * (1 - .95 * ss(.93, 1, k));
  plait(G, len * st, period, tip, 66, 7, (L, x, y, z, m, k, ao, id) => { L.p.push(x, y, 0); L.n.push(m.x, m.y, m.z); L.t.push(0, 0, 1); L.r.push(0, z / st + .02, 0); L.h.push(ao, k, id, 4 + g * .1); }); return { g, at: len * .85, r: r1 * .80 };
}
/** closes the back of the head where the painted tail was */
function plug(G, F, O) {
  const X = v(1, 0, 0), Y = v().crossVectors(OUT, X).normalize(), M = 32, K = 5, W = .062, R = Array.from({ length: M }, (_, i) => onto(F, TIE.clone().addScaledVector(X, cos(i / M * PI * 2) * W).addScaledVector(Y, sin(i / M * PI * 2) * W), .0003)), c = R.reduce((a, q) => a.add(q.p), v()).divideScalar(M), b = G.p.length / 3;
  const f = F.P.length, first = !F.shut; F.shut = 1; for (let i = 0; i <= M; i++) for (let k = 0; k <= K; k++) { const q = R[i % M], t = k / K, w = q.p.clone().lerp(c, t).addScaledVector(OUT, .009 * (1 - (1 - t) ** 2)), p = w.clone().sub(O), n = q.n.clone().lerp(OUT, t).normalize(); G.p.push(p.x, p.y, p.z); G.n.push(n.x, n.y, n.z); G.t.push(0, 1, 0); G.r.push(0, 0, 0); G.uv.push(.125 + .1 * sin(i * 1.7) * t, .12 + .1 * t); G.h.push(.8, .08, .5, 6); if (first) { F.P.push(w); F.N.push(n); F.W.push([[0, 1]]); }
    if (i && k) { const a = i * (K + 1) + k, L = [[a - 1, a, a - K - 1], [a - 1, a - K - 1, a - K - 2]]; for (const t of L) { G.i.push(...t.map(q => q + b)); if (first) F.T.push(t.map(q => q + f)); } } } // from now on it belongs to the skull
}
/** a way over the skull from a to b, h above it, coming out from under the painted hair at the start */
const over = (F, a, b, h, M = 7, sink = 0) => { const P = [], la = a.distanceTo(C), lb = b.distanceTo(C); for (let k = 0; k <= M; k++) { const t = k / M, q = a.clone().sub(C).normalize().lerp(b.clone().sub(C).normalize(), t); q.setLength(mix(la, lb, t)).add(C); P.push(onto(F, q, h * ss(0, .3, t) - sink * (1 - ss(0, .30, t)))); } return P; };
/** where the locks come out from under the painted hair: an arc over the head from the crown (h 0) to behind the ear (1); back: how far behind it */
const ARC = [[.003, 1.740], [.034, 1.727], [.055, 1.703], [.069, 1.672], [.074, 1.636]], arc = (F, h, back, side) => { const f = min(3.999, max(0, h) * 4), i = Math.floor(f), w = f - i; return onto(F, v(side * mix(ARC[i][0], ARC[i + 1][0], w), mix(ARC[i][1], ARC[i + 1][1], w), -.052 - .018 * h * h - back), 0).p; };
/** loose hair: combed back, down to the shoulder blades */
function loose(G, F, O, r) {
  plug(G, F, O); const at = s => { const f = min(7.999, s), j = Math.floor(f); return [BACK[j].clone().lerp(BACK[j + 1], f - j), SIDE[j].clone().lerp(SIDE[j + 1], f - j)]; };
  for (const side of [-1, 1]) { const tips = Array.from({ length: 9 }, () => [(r() - .5) * .10, .86 + .14 * r(), r() * 6]);
    for (let l = 0; l < 4; l++) for (let i = 0; i < 12; i++) {
      const hh = (i + .5 * (l % 2) + r() * .5) / 12, a = mix(PI * .992, 1.80, min(1, hh)), e = onto(F, v(sin(a) * .095 * side, TOP, -.080 + cos(a) * .12), 0).p, P = over(F, arc(F, hh, .024 * l + .012 * r(), side), e, .0016 + .0016 * l + .0005 * (i % 3), 8, .0048), cl = tips[min(8, Math.floor((a - 1.7) / 1.42 * 9))], L = P.map(q => ({ p: q.p, n: q.n, s: 0 })), end = cl[1] * (.90 + .10 * r()) * 8, lay = .001 + .0034 * l + .0004 * (i % 3), last = P[8], ax = min(1, sin(a) * 1.02), M = 12;
      for (let k = 1; k <= M; k++) { const s = k / M * end, [Bk, Sd] = at(s), c = max(0, -cos(a + cl[0] * ss(2, 8, s))), sn = Math.sqrt(1 - c * c), p = v(side * Sd.x * sn, mix(Sd.y, Bk.y, c), Sd.z + (Bk.z - Sd.z) * c), n = v(side * sn * .9, .05, -c - .25).normalize(); p.addScaledVector(n, lay + .0035 * sin(s * .9 + cl[2]) * ss(1, 4, s)); p.x += .003 * sin(s * .7 + cl[2] * 1.7) * ss(1, 4, s); p.lerp(last.p.clone().add(v(0, -.036 * s, 0)), 1 - ss(0, 1.8, s)); L.push({ p, n: n.lerp(last.n, 1 - ss(0, 1.6, s)).normalize(), s }); }
      for (const q of L) { const [Bk, Sd] = at(q.s); Sd.x *= side; if (hh > .74) { Sd.x += side * .004; Sd.z += .012; q.o = q.p.clone().sub(Sd); q.r = [side * 2, q.s, 0]; } else { q.o = q.p.clone().sub(Bk.lerp(Sd, ax)); q.r = [side * ax, q.s, 0]; } }
      ribbon(G, L, t => .0125 * (1 - .72 * ss(.60, 1, t) ** 1.4), 6, t => mix(.80, 1, l / 3) * mix(.92, 1, ss(0, .25, t)), (r() * 4) | 0, (cl[2] / 6 * .6 + r() * .4) % 1, .10, .95, .10, 1); } }
}
/** a row of places, smoothly read at 0..1 */
const row = L => { const c = new THREE.CatmullRomCurve3(L.map(q => v(...q))); return t => c.getPoint(min(1, max(0, t))); };
/** a lock laid on her head along places near it. h(t): how high above it */
const laid = (F, P, n, h) => spline(P, n).map((p, k) => { const q = onto(F, p, 0); return { p: q.p.addScaledVector(q.n, h(k / n)), n: q.n }; });
/** chin length, straight, parted above her left eye. On the right it falls beside her face, on the left it is tucked behind the ear */
function bob(G, F, O, r, full) {
  plug(G, F, O); const R = STYLE.bob.rest, mid = (x, s) => { const e = abs(x), g = x < 0 ? 1 : 2, i = Math.floor(min(7.999, s)), at = q => R[q][i].clone().lerp(R[q][i + 1], min(8, s) - i); return e > 1 ? at(g).lerp(at(g + 2), e - 1) : at(0).lerp(at(g), e); }, ring = s => row([-2, -1, 0, 1, 2].map(x => mid(x, s).toArray())), RING = Array.from({ length: 9 }, (_, s) => ring(s)), hang = (x, s) => { const i = Math.floor(min(7.999, s)); return RING[i]((x + 2) / 4).lerp(RING[i + 1]((x + 2) / 4), min(8, s) - i); };
  const part = row([[.026, 1.703, .036], [.026, 1.722, .014], [.024, 1.735, -.020], [.018, 1.738, -.055], [.008, 1.728, -.100]]), SIDES = [
    [-1, row([[-.050, 1.688, .029], [-.066, 1.692, -.008], [-.066, 1.696, -.055], [-.052, 1.690, -.110], [-.006, 1.685, -.148]]), row([[-.077, 1.648, .000], [-.084, 1.645, -.035], [-.084, 1.645, -.080], [-.060, 1.640, -.136], [-.004, 1.635, -.166]])],
    [1, row([[.058, 1.685, .024], [.068, 1.690, -.010], [.068, 1.695, -.055], [.054, 1.690, -.110], [.006, 1.685, -.148]]), row([[.078, 1.658, -.036], [.080, 1.655, -.056], [.079, 1.646, -.086], [.060, 1.640, -.136], [.004, 1.635, -.166]])]];
  for (const [side, M1, M2] of SIDES) for (let l = 0; l < 3; l++) for (let i = 0; i < 16; i++) {
    const b = min(1, max(0, (i + .5 * (l % 2) + (r() - .5) * .5) / 15.5)), x = side * 2 * (1 - b), h = .0016 + .0026 * l + .0005 * (i % 3), P = laid(F, [part(b * .96 + .012 * l), M1(b), M2(b), hang(x, 0)], 9, t => mix(h, h * full, ss(1, .75, t)) * ss(0, .25, t) + (l ? .0035 * full * sin(PI * min(1, t * 1.3)) : 0) - .003 * (1 - ss(0, .16, t))), L = P.map(q => ({ ...q, s: 0 })), last = P[9], cut = (side > 0 && b < .3 ? .90 : .965) + .035 * r(), ph = r() * 6, m = 7;
    for (let k = 1; k <= m; k++) { const s = k / m * 8 * cut, p = hang(x, s), n = v(p.x, 0, p.z + .070).normalize(); p.addScaledVector(n, h * 1.1 + .0012 * sin(s * .8 + ph)); p.lerp(last.p.clone().add(v(0, -.0108 * s, 0)), 1 - ss(0, 2.5, s)); L.push({ p, n: n.lerp(last.n, 1 - ss(0, 2.5, s)).normalize(), s }); }
    for (let k = 0; k < 4; k++) { const Q = L.map(q => q.p.clone()); for (let i = 1; i < L.length - 1; i++) L[i].p.lerp(Q[i - 1].clone().add(Q[i + 1]).multiplyScalar(.5), .5); } for (const q of L) { q.o = q.p.clone().sub(mid(x, q.s)); q.r = [x, q.s, 0]; } ribbon(G, L, t => .0118 * (1 - .28 * ss(.80, 1, t)), 6, t => mix(.80, 1, l / 2) * mix(.86, 1, ss(0, .2, t)), (r() * 4) | 0, r(), .04, .78, .08, .95); }
}
/** a short cut: close at the sides and the nape, longer on top, the fringe swept to her left. full: how much it stands up, less under a hat */
function pixie(G, F, O, r, full) {
  plug(G, F, O); const lock = (L, w, flex, lite, u1, arch) => ribbon(G, L.map((q, k) => ({ ...q, o: q.p.clone().sub(O), r: [0, 0, flex * (k / (L.length - 1)) ** 1.6] })), t => w * (.70 + .30 * ss(0, .3, t)) * (1 - .55 * ss(.5, 1, t)), 6, t => lite * mix(.88, 1, ss(0, .4, t)), (r() * 4) | 0, r(), .08, u1, .04, .75, arch);
  // close hair: it grows from the crown, down behind and back at the sides. a: round the head from behind, e: height, both in degrees
  const D = PI / 180, grow = (a, e, len, h) => { let p = onto(F, C.clone().add(v(sin(a * D) * cos(e * D), sin(e * D), -cos(a * D) * cos(e * D)).multiplyScalar(.13)), 0), L = [], n = 6; for (let k = 0; k <= n; k++) { const t = k / n, s = Math.sign(p.p.x) || 1, k2 = ss(.030, .072, abs(p.p.x)) * ss(-.150, -.085, p.p.z), d = v(-s * .10 * (1 - k2), -1 + .52 * k2, -.95 * k2); L.push({ p: p.p.clone().addScaledVector(p.n, h * ss(0, .6, t) + .0009), n: p.n }); d.addScaledVector(p.n, -d.dot(p.n)).normalize(); p = onto(F, p.p.clone().addScaledVector(d, len / n), 0); } return L; };
  [-20, -10, 0, 11, 22, 33, 45, 57, 69].forEach((e, j) => { const wide = e < 18 ? 62 : e < 30 ? 128 : 142, n = Math.round(wide / (e > 50 ? 9 : 6.2)); for (let i = 0; i <= n; i++) { const a = ((i + (j % 2) * .5 + (r() - .5) * .5) / n - .5) * 2 * wide; lock(grow(a, e + (r() - .5) * 6, mix(.026, .056, ss(-25, 30, e)) * (.85 + .3 * r()), .0010 + .0010 * r() + .0004 * (e > 0 ? 1 : 0)), .0072, .15, mix(.82, .96, ss(-20, 50, e)), .97, .35); } });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) lock(laid(F, [v(s * .09, 1.655 - i * .003, -.012 - i * .007), v(s * .09, 1.634, -.021 - i * .005), v(s * .09, 1.610 + i * .005, -.027 - i * .004)], 5, t => .0009 + .0008 * t), .0050, .05, .84, .97, .35); // a point in front of each ear
  // the top, from a parting low on the right over to the left
  const part = row([[-.050, 1.704, .024], [-.056, 1.714, -.010], [-.054, 1.720, -.045], [-.044, 1.720, -.085], [-.026, 1.708, -.122]]), mid = row([[-.004, 1.728, .026], [0, 1.738, -.010], [0, 1.740, -.045], [.002, 1.736, -.085], [.004, 1.720, -.125]]), left = row([[.064, 1.686, .012], [.074, 1.680, -.022], [.075, 1.680, -.056], [.068, 1.678, -.096], [.048, 1.676, -.138]]);
  for (let l = 0; l < 4; l++) for (let i = 0; i < 17; i++) { const u = (i + .5 * (l % 2) + (r() - .5) * .5) / 16.5, f = -.10 + (r() - .5) * .12, H = (.0035 + .0036 * l) * full, e = left(u + f); e.y += .014 * r() - .004; lock(laid(F, [part(u + .02).add(v(.007 * l, .002 * l, 0)), mid(u + f * .5), e], 8, t => .0002 + H * 1.1 * ss(0, .50, t) * ss(1.12, .55, t) + mix(.0010, .0022, full) * ss(.2, .9, t)), .0092, 1, mix(.82, 1, l / 3), .97, .6); }
  // the fringe: over the forehead, down to the left temple
  for (let l = 0; l < 3; l++) for (let i = 0; i < 11; i++) { const u = (i + .5 * (l % 2) + (r() - .5) * .4) / 11, k = r(), e = v(mix(.074, .044, u), mix(1.642, 1.664, u) + .014 * k, mix(.014, .048, u)); lock(laid(F, [part(-.02 + u * .42).add(v(.006 * l, .002 * l, 0)), v(mix(.004, -.020, u), mix(1.722, 1.712, u), mix(.026, .040, u)), v(mix(.046, .018, u), mix(1.700, 1.694, u), mix(.036, .050, u)), e], 9, t => .0002 + (.0040 + .0034 * l) * mix(1, full, .92) * 1.1 * ss(0, .45, t) * ss(1.15, .60, t) + mix(.0008, .0020, full) * ss(.2, .9, t)), .0080, 1.2, mix(.86, 1, l / 2), .98, .6); }
}
/** two plaits begin behind the ears. Behind, the hair is parted from the crown to the nape */
function parted(G, F, O, r) {
  plug(G, F, O); for (const side of [-1, 1]) { const Q = v(side * .061, 1.575, -.120), jobs = []; for (let l = 0; l < 3; l++) for (let i = 0; i < 10; i++) { const h = (i + .5 * (l % 2) + r() * .5) / 10; jobs.push([arc(F, h, .022 * l + .010 * r(), side), .0016 + .0014 * l + .0004 * (i % 3), .0048, l]); }
    for (let l = 0; l < 2; l++) for (let i = 0; i < 9; i++) { const u = (i + .5 * l) / 9, a = mix(2.05, 3.62, u); jobs.push([onto(F, C.clone().add(v(side * .0022, sin(a) * .16, cos(a) * .16)), .001).p, .0044 + .0013 * l + .0004 * (i % 3), 0, l + 1]); }
    for (const [from, h, sink, l] of jobs) { const P = over(F, from, Q.clone().add(v(-side * .002, .008, .002)), h, 8, sink); P.push({ p: Q.clone().add(v(side * .003 + (r() - .5) * .008, -.006, (r() - .5) * .008)), n: v(side, 0, -.5).normalize() }); ribbon(G, fixed(spline(P.map(q => q.p), 13).map((p, k) => ({ p, n: P[min(9, Math.round(k / 13 * 9))].n })), O), t => .0120 * (1 - .55 * ss(.55, 1, t)), 6, t => mix(1, .78, ss(.75, 1, t)) * mix(.84, 1, l / 2) * mix(sink ? .92 : 1, 1, ss(0, .25, t)), (r() * 4) | 0, r(), .10, .70, .10, .5); } }
}
/** a plait wound into a snail behind her head */
function bun(G, O, { p: TIE, n: OUT }) {
  const X = v(1, 0, 0), Y = v().crossVectors(OUT, X).normalize(), M = TIE.clone().addScaledVector(OUT, .012), len = .40, path = d => { const k = min(1, max(0, d / len)), a = -1.2 + k * 2.35 * PI * 2, q = mix(.034, .006, k ** .9); return M.clone().addScaledVector(X, cos(a) * q * 1.06).addScaledVector(Y, sin(a) * q).addScaledVector(OUT, .002 + .020 * ss(.1, 1, k)); }, a = v(), b = v(), t = v();
  plait(G, len, .046, k => .0118 * (1 - .35 * ss(.8, 1, k)), 96, 7, (L, x, y, z, m, k, ao, id) => { const p = path(z); t.subVectors(path(z + .004), path(max(0, z - .004))).normalize(); a.copy(OUT).addScaledVector(t, -t.dot(OUT)).normalize(); b.crossVectors(a, t); p.addScaledVector(b, x).addScaledVector(a, y).sub(O); L.p.push(p.x, p.y, p.z); const n = v().addScaledVector(b, m.x).addScaledVector(a, m.y).addScaledVector(t, m.z); L.n.push(n.x, n.y, n.z); L.t.push(t.x, t.y, t.z); L.r.push(0, 0, 0); L.h.push(ao, .15 + k * .5, id, 6); });
}
const MADE = {};
function make(R, k) {
  if (MADE[k]) return MADE[k]; const id = k, G = new Locks(), r = rng(99), F = R.skull ??= skull(R), S = STYLE[k], ties = [], O = k === 'loose' ? BACK[0] : STYLE[k].rest[0][0].clone(); G.t = [];
  if (k === 'loose') loose(G, F, O, r); else if (k.startsWith('bob')) bob(G, F, O, r, S.flat ? .32 : 1); else if (k.startsWith('pixie')) pixie(G, F, O, r, S.flat ? .06 : 1); else if (k === 'plaits') { parted(G, F, O, r); for (const g of [1, 2]) ties.push(braid(G, g, 7.94, .0128, .0080, .053, S.seg)); } else { const Z = S.low ? LOW : HIGH; k = k.replace('~', ''); if (S.low) low(G, F, O, r); else combed(G, F, O, r); if (k === 'pony') tail(G, r); if (k === 'plait') ties.push(braid(G, 0, 7.94, .0162, .0100, .064, S.seg)); if (k === 'bun') bun(G, O, Z); }
  const g = new THREE.BufferGeometry(), A = (n, a, q) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, q)); A('position', G.p, 3); A('normal', G.n, 3); A('uv', G.uv, 2); A('aH', G.h, 4); A('aR', G.r, 3); A('aT', G.t, 3); g.setIndex(G.i); return MADE[id] = { g, ties };
}
/** her trunk and neck as hair feels them, in the space of the chest: how far her skin is from an upright line, for every height and direction */
const NA = 40, NY = 36, Y0 = 1.10, DY = .013, AZ = -.055;
function trunk(R) {
  const M = new Float32Array(NA * NY), { P, T } = R.form, q = v(); for (const [i, j, k] of T) { const a = P[i], b = P[j], c = P[k]; if (max(a.y, b.y, c.y) < Y0 - .01 || min(a.y, b.y, c.y) > Y0 + NY * DY || max(abs(a.x), abs(b.x), abs(c.x)) > .215) continue; const n = Math.ceil(max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / .006); for (let e = 0; e <= n; e++) for (let f = 0; f <= n - e; f++) { q.copy(a).multiplyScalar(1 - (e + f) / n).addScaledVector(b, e / n).addScaledVector(c, f / n); const y = Math.round((q.y - Y0) / DY), d = hypot(q.x, q.z - AZ), g = (Math.round(Math.atan2(q.x, q.z - AZ) / (2 * PI) * NA) + NA) % NA; if (y >= 0 && y < NY && d < .20) M[y * NA + g] = max(M[y * NA + g], d); } }
  for (let y = 1; y < NY; y++) for (let g = 0; g < NA; g++) if (!M[y * NA + g]) M[y * NA + g] = M[(y - 1) * NA + g] || .055; return M;
}
const Zz = v(0, 0, 1), a = v(), b = v(), c = v(), d = v(), nn = v();
const near = (M, g, y) => { y = min(NY - 1.001, max(0, y)); g = ((g % NA) + NA) % NA; const i = Math.floor(g), j = Math.floor(y), u = g - i, w = y - j, k = (i + 1) % NA; return (M[j * NA + i] * (1 - u) + M[j * NA + k] * u) * (1 - w) + (M[(j + 1) * NA + i] * (1 - u) + M[(j + 1) * NA + k] * u) * w; };
/** takes a point out of her body, by the shortest way */
function clear(M, p, more) {
  const x = p.x, z = p.z - AZ, l = hypot(x, z) || 1e-4, g = Math.atan2(x, z) / (2 * PI) * NA, y = (p.y - Y0) / DY; if (y < 0 || y > NY + 4) return false; const R = near(M, g, y) + more, f = l - R; if (f >= 0) return false;
  const ry = (near(M, g, y + 1) - near(M, g, y - 1)) / (2 * DY), rg = (near(M, g + 1, y) - near(M, g - 1, y)) / 2 * NA / (2 * PI) / l, k = 1 + ry * ry + rg * rg, s = -f / k; p.x += s * (x / l - rg * z / l); p.z += s * (z / l + rg * x / l); p.y -= s * ry; return true;
}
/** strings of weights that hang on her head. All of it lives in a frame that travels with her: her speed is wind, a change of speed throws the hair */
class Swing {
  constructor() { const N = KN * 5; this.p = Array.from({ length: N }, () => v()); this.o = this.p.map(() => v()); this.l = this.p.map(() => v()); this.pin = Array.from({ length: 10 }, () => v()); this.was = this.pin.map(() => v()); this.at = v(); this.v = v(); this.dv = v(); this.air = v(); this.on = false; this.n = Math.random() * 9; }
  /** H: HerHair, with everything about this moment */
  update(dt, S, H) {
    const { p, o, pin, was, dv, air } = this, L = S.seg, wet = H.wet, h0 = min(.05, max(.002, dt)), n = Math.ceil(h0 / .0125), h = h0 / n; a.setFromMatrixPosition(H.R.root.matrixWorld); if (a.distanceToSquared(this.at) > 4) this.on = false; b.subVectors(a, this.at).divideScalar(h0); this.at.copy(a);
    if (!this.on) this.v.copy(b.set(0, 0, 0)); dv.subVectors(b, this.v).clampLength(0, 2.5).multiplyScalar(.6); this.v.add(dv); dv.divideScalar(n); for (const g of S.run) for (let i = 0; i < 2; i++) { const k = g * 2 + i; was[k].copy(pin[k]); H.head(S.rest[g][i], pin[k]); if (!this.on) was[k].copy(pin[k]); }
    if (!this.on) { this.on = true; for (const g of S.run) for (let i = 0; i < KN; i++) { const q = p[g * KN + i]; if (i < 2) q.copy(pin[g * 2 + i]); else { q.copy(p[g * KN + i - 1]); q.y -= L; } o[g * KN + i].copy(q); this.l[g * KN + i].copy(q).add(this.at).applyMatrix4(H.I); } }
    for (let s = 1; s <= n; s++) { this.n += h; const N = this.n, gu = 1 + .45 * sin(N * .9) * sin(N * .37 + 1) + .25 * sin(N * 2.3); air.copy(H.wind).multiplyScalar(gu).sub(this.v);
      for (const g of S.run) { const e0 = g * KN; for (let i = 0; i < 2; i++) { const q = p[e0 + i]; o[e0 + i].copy(q); q.lerpVectors(was[g * 2 + i], pin[g * 2 + i], s / n); }
        for (let i = 2; i < KN; i++) { const q = p[e0 + i], u = o[e0 + i], e = (i - 1) / (KN - 2); a.subVectors(q, u).divideScalar(h).clampLength(0, 14).sub(dv); b.subVectors(air, a); const sp = b.length(), f = S.drag * (1 - .62 * wet) * (.7 + .6 * e) * sp; a.addScaledVector(b, 1 - exp(-(f + .12) * h));
          c.subVectors(p[e0 + i - 1], o[e0 + i - 1]).divideScalar(h).clampLength(0, 14).sub(a); a.addScaledVector(c, 1 - exp(-(S.rub * (1 + 2.6 * wet)) * h)); a.y -= 9.8 * h; /* it rubs on itself; and behind her the air is never quiet */
          const w = min(14, f * sp) * (S.flap ?? (S.home ? .30 : .38)) * e * h; a.addScaledVector(H.side, H.step * e * h + w * (sin(N * 9.1 - i * .8 + g * 2.1) + .7 * sin(N * 5.3 - i * .5 + g))); a.y += w * .8 * sin(N * 7.7 - i * .7 + g * 1.3);
          if (S.home) { const k = S.home * H.rest * (g > 2 ? 1 + 2.2 * H.fr[g - 3] : 1); a.addScaledVector(H.home(g, i, c).sub(q), k * h); } u.copy(q); q.addScaledVector(a, h); } }
      for (let it = 0; it < 3; it++) for (const g of S.run) { const e0 = g * KN; for (let i = 2; i < KN; i++) { const q = p[e0 + i], u = p[e0 + i - 1]; a.subVectors(u, p[e0 + i - 2]).setLength(L).add(u); q.lerp(a, S.stiff * max(S.firm, (max(0, 1 - (i - 2) * .30)) ** 1.5));
          if (S.sheet && g < 3 && g) { a.subVectors(q, p[i]); const l = a.length() || 1, m = S.sheet * (1 + .5 * H.loosen); if (l > m) q.addScaledVector(a, (m / l - 1) * .12); } /* the sheet stays together */
          if (it && H.out(q, i, S.wide * (1 - .35 * i / KN))) o[e0 + i].lerp(q, .10 + .10 * wet); a.subVectors(q, u); q.copy(u).addScaledVector(a, L / (a.length() || 1)); } } }
  }
  /** into the space of the mesh. l: the same a little later, for the lighter locks */
  write(U, H, dt) { const G = U.uG.value, F = U.uL.value, S = H.S, k = 1 - exp(-dt * 10); for (let g = 0; g < 5; g++) { const run = S.run.includes(g); for (let i = 0; i < KN; i++) { const m = g * KN + i, q = G[m]; if (run) { q.copy(this.p[m]); if (i > 1 && i < KN - 1) { a.copy(this.p[m - 1]).add(this.p[m + 1]).multiplyScalar(.5); q.lerp(a, .4); } q.add(this.at).applyMatrix4(H.I); } else if (S.rest[g]) H.head(S.rest[g][i], q).add(this.at).applyMatrix4(H.I); else q.copy(G[0]); this.l[m].lerp(q, i < 2 ? 1 : k); F[m].copy(this.l[m]); } } }
}

export class HerHair {
  constructor(R) {
    this.R = R; const U = this.U = hairUniforms({ shape: [.034, .021, 1.4, 0] }); U.uG = { value: Array.from({ length: KN * 5 }, () => v()) }; U.uL = { value: Array.from({ length: KN * 5 }, () => v()) }; U.uSway = { value: v() }; U.uEnds = { value: 0 }; U.uHd = { value: new THREE.Matrix3() }; U.uCh = { value: new THREE.Matrix3() }; U.uRoot.value.setRGB(.300, .172, .074); U.uTip.value.setRGB(.56, .365, .170); U.uOdd.value.set(.215, .118, .050, .12);
    const m = this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), hairMaterial(U, 'p')); m.name = 'Pony'; m.customDepthMaterial = hairDepth(U, 'p'); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; R.root.add(m);
    const k = this.knot = new THREE.InstancedMesh(new THREE.TorusGeometry(.0135, .0036, 7, 20), new THREE.MeshStandardMaterial({ color: '#5a2418', roughness: .8 }), 6); k.name = 'Tie'; k.frustumCulled = false; k.castShadow = true; R.root.add(k); this.obj = new THREE.Object3D();
    this.q = new THREE.Quaternion(); this.sq = new THREE.Quaternion(); this.t = new THREE.Quaternion(); this.M = new THREE.Matrix4(); this.I = new THREE.Matrix4(); this.Hd = new THREE.Matrix4(); this.HdI = new THREE.Matrix4(); this.Ch = new THREE.Matrix4(); this.ChI = new THREE.Matrix4(); this.Q = new THREE.Matrix4(); this.side = v(); this.wind = v(); this.fr = [0, 0]; this.to = [0, 0]; this.next = 14; this.yaw = 0; this.sw = new Swing(); this.wet = 0; this.rest = 1; this.loosen = 0;
    this.over({ top: 1 }); this.set('pony');
  }
  /** what lies on her shoulders and back. The hood of a cape lies behind her neck like a roll, and the hair lies on it */
  over(w) { this.roll = isCape(w.over); this.thick = this.roll ? .046 : w.over ? .022 : w.top ? .010 : 0; }
  set(k) { if (!STYLE[k]) k = 'pony'; if (k === this.k) return; this.k = k; if (STYLE[k + '~']) make(this.R, k + '~'); this.use(k); this.sw.on = false; }
  /** with a hat on she ties it at the nape. Both shapes are ready */
  use(k) { const m = make(this.R, k); this.now = k; this.S = STYLE[k]; this.mesh.geometry = m.g; this.ties = m.ties; }
  /** key: one of DYES, or nothing for her own blond. ends: only the lower half. The painted hair on her head takes the colour of the roots (hue in face.js) */
  dye(key, ends, k = 1) {
    const U = this.U, D = DYES[key], own = [[.300, .172, .074], [.56, .365, .170], [.215, .118, .050, .12]], bow = key === 'rainbow'; let [root, tip, odd] = own; if (D?.[1]) { tip = D[2]; if (!ends) { root = D[1].map((q, i) => q * .82 + D[2][i] * .18); odd = [...D[1].map(q => q * .6), .14]; } [root, tip, odd] = [root, tip, odd].map((c, i) => c.map((q, j) => own[i][j] + (q - own[i][j]) * k)); }
    U.uRoot.value.setRGB(...root); U.uTip.value.setRGB(...tip); U.uOdd.value.set(...odd); U.uBow.value = bow ? k : 0; U.uEnds.value = ends && (bow || D?.[1]) ? 1 : 0; const P = hue.value; if (!key || ends || !D) P.set(0, 0, 0, 0); else if (bow) P.set(1, 1, 1, 2); else P.set(root[0] * .75 + tip[0] * .25, root[1] * .75 + tip[1] * .25, root[2] * .75 + tip[2] * .25, 1);
  }
  /** from the head as it was modelled into the frame of the strings */
  head(q, o) { return o.copy(q).applyMatrix4(this.Hd); }
  /** where a string of loose hair would like to lie */
  home(g, i, o) { o.copy(this.S.rest[g][i]); if (g > 2 && this.fr[g - 3] > 0) o.lerp(FRONTS[g - 3][i], this.fr[g - 3]); return o.applyMatrix4(this.S.head ? this.Hd : this.Ch); }
  /** never through trunk, neck, head, hat and quiver */
  out(q, i, w) {
    let hit = false; d.copy(q).applyMatrix4(this.HdI); { const y = d.y - 1.636, z = d.z + .076, e = hypot(d.x / (.080 + w), y / (.112 + w), z / (.090 + w)); if (e < 1) { d.set(d.x / e, 1.636 + y / e, z / e - .076); hit = true; } }
    if (this.hat) { nn.copy(d); nn.y -= 1.665; nn.z += .058; const y = nn.y * .9916 - nn.z * .1296, z = nn.z * .9916 + nn.y * .1296, l = hypot(nn.x, z) || 1e-4, e = max(0, l - .090); if (l < .225) { const top = -.012 - w + e ** 1.35 * (1.55 * (abs(nn.x) / l) ** 2.8 - .62 * (z / l) ** 2); if (y > top) { d.y -= y - top; hit = true; } } } if (hit) q.copy(d).applyMatrix4(this.Hd);
    if (this.quiver) { d.copy(q).applyMatrix4(this.Q); const y = d.y, k = y > .24 ? .050 : .062, l = hypot(d.x, d.z / .80) || 1e-4; if (y > -.27 && y < .62 && l < k + w) { d.x *= (k + w) / l; d.z *= (k + w) / l; q.copy(d.applyMatrix4(this.quiver.matrixWorld).sub(this.sw.at)); hit = true; } }
    d.copy(q).applyMatrix4(this.ChI); if (this.roll && d.z < -.09 && d.y > 1.24 && d.y < 1.52) { const z = mix(-.13, -.236 - w, ss(1.24, 1.30, d.y) * ss(1.52, 1.462, d.y) * (1 - ss(.075, .140, abs(d.x)))); if (d.z > z) { d.z = z; q.copy(d).applyMatrix4(this.Ch); hit = true; } } /* outwards only, or it would pile up on the hood */
    if (clear(this.R.trunkMap ??= trunk(this.R), d, this.thick + w)) { q.copy(d).applyMatrix4(this.Ch); hit = true; } return hit;
  }
  /** now and then the outer locks fall over the shoulder: when she turns her head or bends down. A run takes them back */
  fall(dt, own, lean) {
    const R = this.R, y = R.head.rotation.y; const turn = (y - this.yaw) / max(.004, dt); this.yaw = y; this.next -= dt; for (const i of [0, 1]) { const s = i ? 1 : -1; if (this.to[i]) { if (own > 3.2 || this.next < 0 && turn * s > .9) { this.to[i] = 0; this.next = 12 + Math.random() * 25; } } else if (own < 2.2 && this.next < 0 && (turn * s < -.9 || lean > .5 || this.next < -20)) { this.to[i] = 1; this.next = 14 + Math.random() * 30; } this.fr[i] += (this.to[i] - this.fr[i]) * min(1, dt * 3); }
  }
  /** short hair has no strings, only one spring: it lags behind her head and lifts in the wind */
  toss(dt, v_) {
    const P = this.sp ??= v(), D = this.sv ??= v(), at = this.top ??= v(), was = this.wasV ??= v(), h = min(.034, max(.002, dt)); b.set(0, 1.72, -.03).applyMatrix4(this.Hd); c.subVectors(b, at).divideScalar(h).add(this.sw.v); at.copy(b); if (!this.tossed || c.distanceToSquared(was) > 400) { this.tossed = 1; was.copy(c); P.set(0, 0, 0); D.set(0, 0, 0); }
    d.subVectors(c, was).clampLength(0, 3); was.copy(c); D.addScaledVector(d, -.35 * (1 - .5 * this.wet)); c.subVectors(this.wind, c); const w = c.length(), n = this.sw.n * 1; D.addScaledVector(c, (.03 * w * (1 + .5 * sin(n * 11) + .4 * sin(n * 6.3))) * h); D.y += w * w * .012 * sin(n * 9) * h; D.addScaledVector(P, -190 * h).multiplyScalar(exp(-7 * h)); P.addScaledVector(D, h).clampLength(0, .022); this.sw.n += this.S.run.length ? 0 : h; this.U.uSway.value.copy(P).transformDirection(this.I).multiplyScalar(P.length());
  }
  /** wind: metres a second. Her own speed the strings know by themselves */
  update(dt, wind, wet) {
    const R = this.R, want = (R.hat.visible || STYLE[this.k + '~']?.flat && R.worn?.head) && STYLE[this.k + '~'] ? this.k + '~' : this.k; if (want !== this.now) this.use(want); const S = this.S, U = this.U, e = R.J.Head, own = hypot(this.sw.v.x, this.sw.v.z), v_ = hypot(wind.x * 1.25 - this.sw.v.x, wind.z * 1.25 - this.sw.v.z); /* own: how fast she goes, v_: the air */ const s = R.J.Spine2, W = R.root.matrixWorld, { q, sq, t, obj, M } = this, sw = this.sw, hats = R.hat.visible; this.wet = wet; this.wind.copy(wind).multiplyScalar(1.25); q.copy(e.q).multiply(t.copy(e.bq).invert()); sq.copy(s.q).multiply(t.copy(s.bq).invert()); this.I.copy(W).invert(); this.side.set(1, 0, 0).transformDirection(W); a.setFromMatrixPosition(W);
    for (const [m, i, r, n] of [[this.Hd, this.HdI, q, e], [this.Ch, this.ChI, sq, s]]) { m.makeRotationFromQuaternion(r); b.copy(n.bp).applyQuaternion(r); m.setPosition(n.p.x - b.x, n.p.y - b.y, n.p.z - b.z).premultiply(W); m.elements[12] -= a.x; m.elements[13] -= a.y; m.elements[14] -= a.z; i.copy(m).invert(); }
    this.hat = hats; const Qv = R.wornS?.hands?.quiver; this.quiver = Qv?.visible ? Qv : null; if (this.quiver) { this.Q.copy(Qv.matrixWorld).invert().multiply(M.makeTranslation(a.x, a.y, a.z)); }
    { const f = R.speed > .3 ? cos((R.phase || 0) * 2 * PI) * min(1, R.speed * .45) : sin(this.sw.n * 6.9) * (.7 + .3 * sin(this.sw.n * .8)) * min(1, own * .28); this.step = f * (S.home ? 2.2 : 4.2) * (1 - .6 * wet); } /* her hips swing, and the tail with them */ this.rest = 1 - (S.head ? .45 : .8) * min(1, v_ * .11); this.loosen = min(1, v_ * .10); if (S.sheet) this.fall(dt, own, R.torso.rotation.x + R.hips.rotation.x); if (!this.mesh.visible) { sw.on = false; return; } /* under a hood */ sw.update(dt, S, this); sw.write(U, this, dt);
    U.uHd.value.setFromMatrix4(M.makeRotationFromQuaternion(q)); U.uCh.value.setFromMatrix4(M.makeRotationFromQuaternion(S.head ? q : sq)); this.toss(dt, v_); U.uShape.value.x = S.seg * 8; U.uShape.value.w += (min(1, v_ * .09) * (1 - .8 * wet) - U.uShape.value.w) * min(1, dt * 3); U.uHair.value.set(1, wet, R.clock % 628.3, min(.8, v_ * .10) * (1 - .5 * wet));
    const K = this.knot, G = U.uG.value; let n = 0; if (S.rest.length === 1 && this.k !== 'pixie') for (let i = 0; i < 3; i++) { const Z = S.low ? LOW : HIGH; this.head(a.copy(Z.p).addScaledVector(Z.n, .004 + i * .0055), obj.position).add(sw.at).applyMatrix4(this.I); obj.quaternion.copy(q).multiply(t.setFromUnitVectors(Zz, Z.n)); obj.scale.setScalar(i === 1 ? 1.06 : .99); obj.updateMatrix(); K.setMatrixAt(n++, obj.matrix); }
    for (const T of this.ties) { const i = Math.floor(T.at), b0 = T.g * KN; obj.position.lerpVectors(G[b0 + i], G[b0 + i + 1], T.at - i); a.subVectors(G[b0 + i + 1], G[b0 + i]).normalize(); obj.quaternion.setFromUnitVectors(Zz, a); obj.scale.set(T.r / .0135, T.r / .0135, 1.5); obj.updateMatrix(); K.setMatrixAt(n++, obj.matrix); } K.count = n; K.instanceMatrix.needsUpdate = true;
  }
}
