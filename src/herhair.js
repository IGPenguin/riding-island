// Her own hair: the locks lie on her head as a comb would leave them, and hang on the same three strings of weights as a horse's tail (hair.js).
// A tie, one plait, two plaits, loose, or a bun: only the shape changes, the material is always the same one.
import * as THREE from 'three';
import { Locks, plait, KN, Strings, hairUniforms, hairMaterial, hairDepth } from './hair.js';
import { nearest } from './clothes.js';
const V = THREE.Vector3, { min, max, abs, hypot, sin, cos, PI } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647, v = (x, y, z) => new V(x, y, z);
/** where the tie sits, as she was modelled, and which way it points */
const TIE = v(-.0083, 1.6565, -.176), OUT = v(0, .20, -1).normalize();
/** the strings of every style: metres between two weights, and where the first two of each string are held (middle, right, left) */
const HALF = [.012, .015, .018, .021, .024, .024, .022, .018, .012], BEHIND = [[-.0083, 1.6575, -.171], [-.0083, 1.653, -.207]];
const STYLE = {
  pony: { seg: .036, half: HALF, pin: BEHIND, drag: .13, stiff: .5 }, plait: { seg: .041, half: HALF.map(() => .014), pin: BEHIND, drag: .07, stiff: .42 }, bun: { seg: .036, half: HALF, pin: BEHIND, drag: .13, stiff: .5 },
  plaits: { seg: .036, apart: 1, pin: [[[0, 1.572, -.16], [0, 1.536, -.16]], [[-.061, 1.575, -.120], [-.071, 1.541, -.124]], [[.061, 1.575, -.120], [.071, 1.541, -.124]]], drag: .07, stiff: .40 },
  loose: { seg: .036, apart: 1, home: .10, drag: .11, stiff: .30 },
};
/** loose hair at rest: down her back in the middle, behind the shoulder at the side, two fingers off the skin */
const TOP = 1.600, BACK = [[1.600, -.167], [1.564, -.164], [1.528, -.156], [1.492, -.148], [1.456, -.147], [1.420, -.152], [1.384, -.157], [1.348, -.158], [1.312, -.154]].map(([y, z]) => v(0, y, z)), SIDE = [[.074, 1.600, -.104], [.076, 1.564, -.110], [.077, 1.528, -.117], [.079, 1.492, -.124], [.083, 1.456, -.133], [.088, 1.420, -.144], [.090, 1.384, -.153], [.088, 1.348, -.156], [.083, 1.312, -.150]].map(q => v(...q));

/** one ribbon along points that know the way out (n) and, for the shader, their place between the strings (r) and what is left over (o). c0, c1: from the colour at the root (0) to that of the tips (1) */
function ribbon(G, L, w, kind, ao = () => 1, col = 0, rnd = .5, u0 = .02, u1 = .93, c0 = 0, c1 = 1) {
  const b = G.p.length / 3, m = L.length - 1, t = v(), s = v(), T = L.map((q, i) => v().subVectors(L[min(m, i + 1)].p, L[max(0, i - 1)].p).normalize());
  L.forEach((q, i) => { const k = i / m; t.copy(T[i]); s.crossVectors(q.n, t).normalize(); for (const c of [-1, 0, 1]) { const e = c * w(k), x = q.o.clone().addScaledVector(s, e).addScaledVector(q.n, -e * e * 11), n = q.n.clone().addScaledVector(s, c * .45).normalize(); G.p.push(x.x, x.y, x.z); G.n.push(n.x, n.y, n.z); G.t.push(t.x, t.y, t.z); G.r.push(...q.r); G.uv.push((col + .5 + c * .47) / 4, mix(u0, u1, k)); G.h.push(ao(k), mix(c0, c1, k), rnd, kind); } });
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
/** a tail of hair behind the tie: round bunches that stay together, thinning out in points. Offsets across and out from the middle string */
function tail(G, r) {
  const B = 9, bunch = Array.from({ length: B }, (_, i) => { const a = i * 2.39996, q = Math.sqrt((i + .5) / B); return { x: cos(a) * q, y: sin(a) * q, end: .82 + .18 * r(), ph: r() * 6 }; }), R = k => mix(.0098, .0265, ss(0, .28, k)) * (1 - .62 * ss(.45, 1, k));
  for (let i = 0; i < 58; i++) {
    const ring = i < 26 ? 1 : i < 44 ? .68 : .34, a0 = (i * .618034 % 1) * PI * 2, X = cos(a0) * ring, Y = sin(a0) * ring, b = bunch.reduce((p, q) => hypot(p.x - X, p.y - Y) < hypot(q.x - X, q.y - Y) ? p : q), end = b.end * (.90 + .10 * r()), w = (i % 9 === 4 ? .0052 : .0098) * (.85 + .3 * r()), pt = [];
    for (let k = 0; k <= 14; k++) { const u = k / 14 * end, q = ss(.18, .95, u) * .66, rr = R(u) * (1 + (i % 7 - 3) * .022), x = mix(X, b.x * .9 + (X - b.x) * .28, q) * rr * 1.12 + .0032 * sin(u * 7 + b.ph) * ss(.1, .5, u), y = mix(Y, b.y * .9 + (Y - b.y) * .28, q) * rr * .92 + .0028 * cos(u * 6 + b.ph * 1.7) * ss(.1, .5, u); pt.push({ o: v(x, y, 0), p: v(x, y, u * .29), n: v(mix(X, x / rr, .6), mix(Y, y / rr, .6) + .18, 0).normalize(), r: [0, u * 7.96, 0] }); }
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
  const X = v(1, 0, 0), Y = v().crossVectors(OUT, X).normalize(), M = 24, K = 4, R = Array.from({ length: M }, (_, i) => onto(F, TIE.clone().addScaledVector(X, cos(i / M * PI * 2) * .047).addScaledVector(Y, sin(i / M * PI * 2) * .047), .0003)), c = R.reduce((a, q) => a.add(q.p), v()).divideScalar(M), b = G.p.length / 3;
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
      for (const q of L) { const [Bk, Sd] = at(q.s); Sd.x *= side; q.o = q.p.clone().sub(Bk.lerp(Sd, ax)); q.r = [side * ax, q.s, 0]; }
      ribbon(G, L, t => .0125 * (1 - .72 * ss(.60, 1, t) ** 1.4), 6, t => mix(.80, 1, l / 3) * mix(.92, 1, ss(0, .25, t)), (r() * 4) | 0, (cl[2] / 6 * .6 + r() * .4) % 1, .10, .95, .10, 1); } }
}
/** two plaits begin behind the ears. Behind, the hair is parted from the crown to the nape */
function parted(G, F, O, r) {
  plug(G, F, O); for (const side of [-1, 1]) { const Q = v(side * .061, 1.575, -.120), jobs = []; for (let l = 0; l < 3; l++) for (let i = 0; i < 10; i++) { const h = (i + .5 * (l % 2) + r() * .5) / 10; jobs.push([arc(F, h, .022 * l + .010 * r(), side), .0016 + .0014 * l + .0004 * (i % 3), .0048, l]); }
    for (let l = 0; l < 2; l++) for (let i = 0; i < 9; i++) { const u = (i + .5 * l) / 9, a = mix(2.05, 3.62, u); jobs.push([onto(F, C.clone().add(v(side * .0022, sin(a) * .16, cos(a) * .16)), .001).p, .0044 + .0013 * l + .0004 * (i % 3), 0, l + 1]); }
    for (const [from, h, sink, l] of jobs) { const P = over(F, from, Q.clone().add(v(-side * .002, .008, .002)), h, 8, sink); P.push({ p: Q.clone().add(v(side * .003 + (r() - .5) * .008, -.006, (r() - .5) * .008)), n: v(side, 0, -.5).normalize() }); ribbon(G, fixed(spline(P.map(q => q.p), 13).map((p, k) => ({ p, n: P[min(9, Math.round(k / 13 * 9))].n })), O), t => .0120 * (1 - .55 * ss(.55, 1, t)), 6, t => mix(1, .78, ss(.75, 1, t)) * mix(.84, 1, l / 2) * mix(sink ? .92 : 1, 1, ss(0, .25, t)), (r() * 4) | 0, r(), .10, .70, .10, .5); } }
}
/** a plait wound into a snail behind her head */
function bun(G, O) {
  const X = v(1, 0, 0), Y = v().crossVectors(OUT, X).normalize(), M = TIE.clone().addScaledVector(OUT, .012), len = .40, path = d => { const k = min(1, max(0, d / len)), a = -1.2 + k * 2.35 * PI * 2, q = mix(.034, .006, k ** .9); return M.clone().addScaledVector(X, cos(a) * q * 1.06).addScaledVector(Y, sin(a) * q).addScaledVector(OUT, .002 + .020 * ss(.1, 1, k)); }, a = v(), b = v(), t = v();
  plait(G, len, .046, k => .0118 * (1 - .35 * ss(.8, 1, k)), 96, 7, (L, x, y, z, m, k, ao, id) => { const p = path(z); t.subVectors(path(z + .004), path(max(0, z - .004))).normalize(); a.copy(OUT).addScaledVector(t, -t.dot(OUT)).normalize(); b.crossVectors(a, t); p.addScaledVector(b, x).addScaledVector(a, y).sub(O); L.p.push(p.x, p.y, p.z); const n = v().addScaledVector(b, m.x).addScaledVector(a, m.y).addScaledVector(t, m.z); L.n.push(n.x, n.y, n.z); L.t.push(t.x, t.y, t.z); L.r.push(0, 0, 0); L.h.push(ao, .15 + k * .5, id, 6); });
}
const MADE = {};
function make(R, k) {
  if (MADE[k]) return MADE[k]; const G = new Locks(), r = rng(99), F = R.skull ??= skull(R), S = STYLE[k], ties = [], O = k === 'loose' ? BACK[0] : v(...(S.apart ? S.pin[0][0] : S.pin[0])); G.t = [];
  if (k === 'loose') loose(G, F, O, r); else if (k === 'plaits') { parted(G, F, O, r); for (const g of [1, 2]) ties.push(braid(G, g, 7.94, .0128, .0080, .053, S.seg)); } else { combed(G, F, O, r); if (k === 'pony') tail(G, r); if (k === 'plait') ties.push(braid(G, 0, 7.94, .0162, .0100, .064, S.seg)); if (k === 'bun') bun(G, O); }
  const g = new THREE.BufferGeometry(), A = (n, a, q) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, q)); A('position', G.p, 3); A('normal', G.n, 3); A('uv', G.uv, 2); A('aH', G.h, 4); A('aR', G.r, 3); A('aT', G.t, 3); g.setIndex(G.i); return MADE[k] = { g, ties };
}
const Zz = v(0, 0, 1), dl = v();
/** her body as the hair feels it, in the space of the chest: neck, shoulders, back */
const BODY = [[[0, 1.40, -.072], [0, 1.56, -.068], .058], [[0, 1.425, -.072], [.155, 1.392, -.062], .058], [[0, 1.425, -.072], [-.155, 1.392, -.062], .058], [[.055, 1.38, -.058], [.055, 1.16, -.045], .092], [[-.055, 1.38, -.058], [-.055, 1.16, -.045], .092]].map(([a, b, r]) => ({ a: v(...a), d: v(...b).sub(v(...a)), r }));
const keep = (p, more) => { for (const c of BODY) { dl.subVectors(p, c.a); dl.addScaledVector(c.d, -min(1, max(0, dl.dot(c.d) / c.d.lengthSq()))); const l = dl.length() || 1e-4; if (l < c.r + more) p.addScaledVector(dl, (c.r + more) / l - 1); } };

export class HerHair {
  constructor(R) {
    this.R = R; const U = this.U = hairUniforms({ shape: [.034, .021, 1.4, 0] }); U.uHd = { value: new THREE.Matrix3() }; U.uCh = { value: new THREE.Matrix3() }; U.uRoot.value.setRGB(.300, .172, .074); U.uTip.value.setRGB(.56, .365, .170); U.uOdd.value.set(.215, .118, .050, .12);
    const m = this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), hairMaterial(U, 'p')); m.name = 'Pony'; m.customDepthMaterial = hairDepth(U, 'p'); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; R.root.add(m);
    const k = this.knot = new THREE.InstancedMesh(new THREE.TorusGeometry(.0135, .0036, 7, 20), new THREE.MeshStandardMaterial({ color: '#5a2418', roughness: .8 }), 6); k.name = 'Tie'; k.frustumCulled = false; k.castShadow = true; R.root.add(k); this.o = new THREE.Object3D();
    this.q = new THREE.Quaternion(); this.sq = new THREE.Quaternion(); this.si = new THREE.Quaternion(); this.t = new THREE.Quaternion(); this.bk = v(); this.ac = v(); this.M = new THREE.Matrix4(); this.I = new THREE.Matrix4(); this.thick = .010; /* what she wears on her back, dress() knows */ this.set('pony');
  }
  set(k) { if (!STYLE[k]) k = 'pony'; if (k === this.k) return; this.k = k; const m = make(this.R, k); this.S = STYLE[k]; this.mesh.geometry = m.g; this.ties = m.ties; this.str = new Strings({ pins: 2, ...this.S }); }
  /** strings tied to her head, moved by the ride and the wind, never through neck, shoulders or back. v_: how fast the air moves past her */
  update(dt, wind, wet, v_) {
    const R = this.R, S = this.S, U = this.U, e = R.J.Head, s = R.J.Spine2, W = R.root.matrixWorld, { q, sq, si, t, bk, ac, o } = this; q.copy(e.q).multiply(t.copy(e.bq).invert()); sq.copy(s.q).multiply(t.copy(s.bq).invert()); si.copy(sq).invert(); this.I.copy(W).invert(); ac.set(1, 0, 0).transformDirection(W);
    const at = (x, y, z, o) => o.set(x - e.bp.x, y - e.bp.y, z - e.bp.z).applyQuaternion(q).add(e.p).applyMatrix4(W), stir = min(.8, v_ * .10) * (1 - .5 * wet), l = this.k === 'loose';
    const out = (p, j, g) => { bk.copy(p).applyMatrix4(this.I).sub(s.p).applyQuaternion(si).add(s.bp); if (l) { const h = g ? SIDE[j] : BACK[j], w = S.home * (1 - .06 * j) * (1 - .75 * min(1, v_ * .12)); bk.x += ((g === 1 ? -h.x : h.x) - bk.x) * w; bk.y += (h.y - bk.y) * w * .3; bk.z += (h.z - bk.z) * w; } keep(bk, this.thick); p.copy(bk.sub(s.bp).applyQuaternion(sq).add(s.p)).applyMatrix4(W); };
    const pin = l ? (k, side, o, g) => { const h = g ? SIDE[k] : BACK[k]; at(g === 1 ? -h.x : h.x, h.y, h.z, o); } : S.apart ? (k, side, o, g) => at(...S.pin[g][k], o) : (k, side, o) => at(S.pin[k][0] + side, S.pin[k][1], S.pin[k][2], o);
    this.str.update(dt, pin, wind, 1, ac, out, { wet, stir: stir * (this.k === 'pony' ? 1 : .35), fan: 1 }); this.str.write(U, this.I, 1);
    U.uHd.value.setFromMatrix4(this.M.makeRotationFromQuaternion(q)); U.uCh.value.setFromMatrix4(this.M.makeRotationFromQuaternion(sq)); U.uShape.value.w += (min(1, v_ * .11) * (1 - .8 * wet) - U.uShape.value.w) * min(1, dt * 3); U.uHair.value.set(1, wet, R.clock % 628.3, stir);
    const K = this.knot; let n = 0; if (!l && this.k !== 'plaits') for (let i = 0; i < 3; i++) { const d = .004 + i * .0055; at(TIE.x + OUT.x * d, TIE.y + OUT.y * d, TIE.z + OUT.z * d, o.position).applyMatrix4(this.I); o.quaternion.copy(q).multiply(t.setFromUnitVectors(Zz, OUT)); o.scale.setScalar(i === 1 ? 1.06 : .99); o.updateMatrix(); K.setMatrixAt(n++, o.matrix); }
    for (const T of this.ties) { const G = U.uG.value, i = Math.floor(T.at), b = T.g * KN; o.position.lerpVectors(G[b + i], G[b + i + 1], T.at - i); bk.subVectors(G[b + i + 1], G[b + i]).normalize(); o.quaternion.setFromUnitVectors(Zz, bk); o.scale.set(T.r / .0135, T.r / .0135, 1.5); o.updateMatrix(); K.setMatrixAt(n++, o.matrix); } K.count = n; K.instanceMatrix.needsUpdate = true;
  }
}
