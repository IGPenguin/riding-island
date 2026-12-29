// Armour and other stiff things she can put on: plates with an edge and a thickness. A plate goes with one bone (or a fixed mix), only straps and cloth bend.
// It is laid over the shape below by rays, then pulled taut, so nothing under it comes through.
import * as THREE from 'three';
import { cut, nearest, reach, outer, joined, wide, strip } from './clothes.js';
import { MAIL, PLATE, QUILT, STUDDED, HIDE, BONE, BAMBOO } from './stuffs.js';
import { cowl } from './cape.js';
const V = THREE.Vector3, { min, max, abs, sin, cos, atan2, hypot, PI, sign } = Math, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const LINEN = 11, num = q => typeof q === 'function' ? q : () => q;
export const IRON = [...lin('#8b867d'), PLATE], BRASS = [...lin('#b8924c'), 2], STEEL = [...lin('#aeb0ac'), 2], hide = (h, k = 0) => [...lin(h), HIDE + k];
/** only the triangles that have a corner where test says so */
export const near = (F, test) => ({ ...F, T: F.T.filter(t => t.some(i => test(F.P[i]))) });
/** a frame along a bone: o its beginning, d the way it goes, angle 0 looks to x, a quarter turn on to y */
export function along(R, a, b, up) { const o = R.J[a].bp.clone(), d = R.J[b].bp.clone().sub(o), len = d.length(); d.normalize(); const x = up.clone().addScaledVector(d, -up.dot(d)).normalize(); return { o, d, x, y: new V().crossVectors(d, x), len }; }
export const upright = (x, z) => ({ o: new V(x, 0, z), d: new V(0, 1, 0), x: new V(0, 0, 1), y: new V(1, 0, 0) });
const bones = (K, w) => { const L = w.map(([n, k]) => [K.bone(n), k]); return () => L; };
/** one plate round part of a limb. a0..a1: angles, s0..s1: metres along the frame (numbers, or by -1..1 across the plate), off(e, v): how far out, wt: which bones carry it.
 * ray: other places to look from, for caps. Its rim turns in by thick, and the shader is told how far every spot is from the rim */
export function lame(K, F, fr, { a0 = -1, a1 = 1, s0 = 0, s1 = .1, nu = 12, nv = 4, off = .006, col, wt, closed, soft = 2, thick = .0040, ray, square = 1 }) {
  const S0 = num(s0), S1 = num(s1), O = num(off), o = new V(), d = new V(), D = [], r = [], W = nu + (closed ? 0 : 1), arc = [];
  for (let j = 0; j <= nv; j++) { const row = [], dr = []; for (let i = 0; i < W; i++) { const u = i / nu, e = u * 2 - 1, v = j / nv, a = mix(a0, a1, u), s = mix(S0(e), S1(e), v); if (ray) { const q = ray(u, v); o.copy(q[0]); d.copy(q[1]); } else { o.copy(fr.o).addScaledVector(fr.d, s); d.copy(fr.x).multiplyScalar(cos(a)).addScaledVector(fr.y, sin(a)); } dr.push([o.clone(), d.clone()]); row.push(reach(F, o, d)); } r.push(row); D.push(dr); }
  { const all = r.flat().filter(q => q > .004).sort((a, b) => a - b), m = all[all.length >> 1] || .05; for (const row of r) row.forEach((q, i) => { if (q <= .004) row[i] = m; }); }
  for (let k = 0; k < soft; k++) { const q = r.map(l => l.slice()); for (let j = 0; j <= nv; j++) for (let i = 0; i < W; i++) { const l = closed ? (i + W - 1) % W : max(0, i - 1), n = closed ? (i + 1) % W : min(W - 1, i + 1); r[j][i] = max(q[j][i], (q[j][l] + q[j][n] + q[max(0, j - 1)][i] + q[min(nv, j + 1)][i]) / 4); } }
  const pad = closed ? 0 : 1, NU = nu + pad * 2, NV = nv + 2, b = K.p.length / 3, at = (i, j, k = 0) => { const [q, w] = D[j][i], e = closed ? i / nu * 2 - 1 : i / nu * 2 - 1; return q.clone().addScaledVector(w, r[j][i] + O(e, j / nv) + k); };
  K.sheet(NU, NV, (u, v) => { const I = Math.round(u * NU) - pad, J = Math.round(v * NV) - 1, i = closed ? I % nu : min(nu, max(0, I)), j = min(nv, max(0, J)), edge = J < 0 || J > nv || !closed && (I < 0 || I > nu); return at(i, j, edge ? -thick : 0).toArray(); }, col, wt, !!closed);
  for (let j = 0; j <= nv; j++) { let l = 0; for (let i = 1; i < W; i++) l += at(i, j).distanceTo(at(i - 1, j)); arc.push(l); }
  const WW = NU + (closed ? 0 : 1); for (let J = 0; J <= NV; J++) for (let I = 0; I < WW; I++) { const i = I - pad, j = J - 1; if (j < 0 || j > nv || !closed && (i < 0 || i > nu)) { K.h[b + J * WW + I] = 0; continue; } const e = i / nu * 2 - 1, v = min(j, nv - j) / nv * abs(S1(e) - S0(e)), u = closed ? 9 : min(i, nu - i) / nu * arc[j]; K.h[b + J * WW + I] = ray ? min(u, min(j, square ? nv - j : 99) / nv * .06) : min(u, v); }
  return at;
}
/** the place on a shape straight before (or behind) her at x, y */
export function facing(F, x, y, back = 1) { const o = new V(x, y, .4 * back), l = reach(F, o, new V(0, 0, -back), 1); return nearest(F, o.setZ((.4 - min(l, .5)) * back)); }
/** a rivet, or any small round head */
export function stud(K, p, n, r, col, w) { const x = (abs(n.y) < .9 ? new V(0, 1, 0) : new V(1, 0, 0)).cross(n).normalize(), y = new V().crossVectors(n, x); K.sheet(7, 2, (u, v) => { const a = u * PI * 2, e = v * PI / 2, q = r * cos(e); return p.clone().addScaledVector(x, cos(a) * q).addScaledVector(y, sin(a) * q).addScaledVector(n, sin(e) * r * .62 - .0004).toArray(); }, col, () => w, true); }
/** a buckle lying at p: a square frame w by h (half) with its tongue. up: along the frame's h */
export function clasp(K, p, n, up, w, h, col, wt, thick = .0021) {
  const y = up.clone().addScaledVector(n, -up.dot(n)).normalize(), x = new V().crossVectors(y, n), o = p.clone().addScaledVector(n, thick * .7); K.sheet(20, 5, (u, v) => { const g = u * PI * 2, c = cos(g), s = sin(g), k = (abs(c) ** 6 + abs(s) ** 6) ** (-1 / 6), t = v * PI * 2; return o.clone().addScaledVector(x, c * k * (w + cos(t) * thick)).addScaledVector(y, s * k * (h + cos(t) * thick)).addScaledVector(n, sin(t) * thick).toArray(); }, col, () => wt, true);
  K.sheet(5, 3, (u, v) => { const g = u * PI * 2; return o.clone().addScaledVector(x, (v * 2 - 1) * w).addScaledVector(y, cos(g) * thick * .7).addScaledVector(n, thick * .8 + sin(g) * thick * .7).toArray(); }, col, () => wt, true);
}
/** a strap round a limb with a buckle on it at the angle b */
export function strap(K, F, fr, s, h, off, col, wt, b, metal = BRASS) { const at = lame(K, F, fr, { a0: 0, a1: PI * 2, s0: s - h, s1: s + h, nu: 24, nv: 2, off, col, wt, closed: 1, soft: 1, thick: .0022 }); if (b === undefined) return; const i = Math.round(((b / PI / 2) % 1 + 1) % 1 * 24) % 24, p = at(i, 1, .0008), n = fr.x.clone().multiplyScalar(cos(b)).addScaledVector(fr.y, sin(b)); clasp(K, p, n, fr.d, h * .95, h * 1.18, metal, wt()); }
const SIDES = [[1, 'Left'], [-1, 'Right']];

// ---- round her neck ----
/** where a gorget or a coif ends on her chest: above 0 inside. What lies under it, collar and all, is left out */
export const mantle = (id, p) => { const x = abs(p.x), fr = ss(-.07, .02, p.z); return id === 'mailcoif' ? min(p.y - mix(1.345, 1.296, fr) - .040 * ss(.08, .17, x) - .011 * cos(atan2(p.x, p.z + .04) * 10), .196 - x) : min(p.y - mix(1.386, 1.316, fr) - .050 * ss(.05, .135, x), .140 - x); };
export function neckGuard(K, R, over, id, coat, helm) {
  const S = R.neckForm ??= joined(R), h = coat ? id === 'gorget' ? .0060 : .0085 : over ? .0100 : 0; /* the shirt is left out below it, and a coat goes over it */
  if (id === 'mailcoif') {
    const mail = [...lin('#8d8c88'), MAIL], dark = [...lin('#4c4b4a'), MAIL]; cut(K, S, p => min(mantle(id, p), mix(1.466, 1.450, ss(-.08, .02, p.z)) - p.y), { off: p => (coat ? .0040 : .0060) + h + .0025 * ss(1.40, 1.30, p.y), col: () => mail, len: .011, plain: 8, hem: .0040, where: () => .6, skin: 1, fast: 1 }); cowl(K, mail, dark); if (helm) lame(K, near(S, p => p.y > 1.40 && p.y < 1.56 && abs(p.x) < .12), upright(0, -.055), { a0: -PI, a1: PI, s0: e => 1.425 - .012 * cos(e * PI), s1: 1.520, nu: 30, nv: 4, off: (e, v) => .0130 + .0120 * (1 - v), col: mail, wt: bones(K, [['Neck', .8], ['Spine2', .2]]), closed: 1, soft: 4 }); /* up into the helmet */ return;
  }
  const lea = hide('#6d4427', .6), b = bones(K, [['Spine2', 1]]), n = bones(K, [['Neck', .55], ['Spine2', .45]]);
  cut(K, S, p => min(mantle(id, p), mix(1.458, 1.424, ss(-.07, .02, p.z)) - p.y), { off: .0085 + h, col: () => lea, len: .010, plain: 22, hem: .0050, where: () => 1, rigid: b, fast: 1 });
  const T = near(S, p => p.y > 1.38 && abs(p.x) < .12), fr = upright(0, -.055), dip = e => 1 - cos(e * PI); /* e = 0 is in front, 1 behind */
  for (const [lo, hi, o, c] of [[1.436, 1.496, .0165, lea]]) lame(K, T, fr, { a0: -PI, a1: PI, s0: e => lo - .016 * (1 - dip(e) / 2), s1: e => hi - .022 * (1 - dip(e) / 2), nu: 36, nv: 3, off: (e, v) => o + .0050 * ss(.5, 1, v), col: c, wt: n, closed: 1, soft: 4, thick: .0045 });
  for (const [x, y] of [[-.092, 1.382], [.092, 1.382], [0, 1.333], [-.050, 1.342], [.050, 1.342]]) { const q = facing(S, x, y); stud(K, q.p.addScaledVector(q.n, .0092 + h), q.n, .0052, BRASS, b()); }
}
const vest = (p, lo, hi, w0 = .168, w1 = .150) => { const x = abs(p.x); return min(p.y - lo, hi - p.y, mix(w0, w1, ss(1.25, 1.40, p.y)) - x + (p.y < 1.25 ? .06 : 0)); };
const throat = (p, front, back, w) => { const deep = 1.462 - mix(back, front, ss(-.085, -.005, p.z)); return (hypot(p.x / w, max(0, 1.462 - p.y) / deep) - 1) * min(w, deep); };

// ---- over everything ----
/** breast and back in one, three lames below that slide over each other, and a shoulder of three plates */
export function cuirass(K, R) {
  const O = outer(R), b = bones(K, [['Spine2', .65], ['Spine1', .35]]), rim = [...IRON.slice(0, 3), PLATE + .3];
  const a = cut(K, O, p => min(vest(p, 1.092, 1.436), throat(p, 1.392, 1.424, .090)), { off: p => .0120 + .0075 * ss(.060, .0, abs(p.x)) * ss(-.02, .03, p.z) * ss(1.09, 1.20, p.y), col: () => rim, deep: .045, hem: .0055, len: .012, plain: 26, where: () => 1, rigid: b, fast: 1 });
  const T = near(O, p => abs(p.x) < .24 && p.y > .86 && p.y < 1.20), fr = upright(0, -.018); [[1.060, 1.104, [['Spine1', 1]], .0085], [1.024, 1.070, [['Spine1', .4], ['Spine', .6]], .0085], [.984, 1.034, [['Spine', .5], ['Hips', .5]], .0090]].forEach(([s0, s1, w, o], i) => lame(K, T, fr, { a0: 0, a1: 2 * PI, s0: e => s0 + .010 * ss(.35, 0, abs(abs(e) - .5)) - (i === 2 ? .008 * cos(e * PI) ** 8 : 0), s1, nu: 44, nv: 3, off: (e, v) => o + .0062 * (1 - v), col: IRON, wt: bones(K, w), closed: 1, soft: 5, thick: .0042 }));
  const S = joinedOuter(R); for (const x of [-.106, -.053, .053, .106]) for (const [y, z] of [[1.108, 1], [1.108, -1]]) { const q = facing(S, x, y, z); stud(K, q.p.addScaledVector(q.n, .0125), q.n, .0042, BRASS, b()); }
  for (const s of [-1, 1]) for (const y of [1.215, 1.150]) { const at = lame(K, T.T.length ? near(O, p => abs(p.x) < .24 && p.y > 1.05 && p.y < 1.30) : O, fr, { a0: s * PI / 2 - .46, a1: s * PI / 2 + .46, s0: y - .0095, s1: y + .0095, nu: 8, nv: 2, off: .0165, col: hide('#4a2d18'), wt: b, soft: 3, thick: .0026 }); clasp(K, at(4, 1, .0005), new V(s, 0, 0), new V(0, 1, 0), .0095, .0120, STEEL, b()); }
  shoulders(K, R, IRON, rim); return [a];
}
const joinedOuter = R => near(outer(R), p => p.y > 1.02 && p.y < 1.5 && abs(p.x) < .2);
export function shoulders(K, R, col, rim) {
  const O = near(outer(R), p => p.y > 1.10 && abs(p.x) > .07 && abs(p.x) < .34);
  for (const [s, S] of SIDES) { const F = near(O, p => p.x * s > 0), fr = along(R, S + 'Arm', S + 'ForeArm', new V(0, 1, 0)), w = [[[S + 'Arm', 1]], [[S + 'Arm', .8], [S + 'Shoulder', .2]], [[S + 'Arm', .45], [S + 'Shoulder', .55]]].map(q => bones(K, q)), round = (a, b, k) => e => mix(a, b, abs(e) ** 2.4) * k;
    lame(K, F, fr, { a0: -1.75, a1: 1.75, s0: .085, s1: round(.140, .112, 1), nu: 16, nv: 3, off: (e, v) => .0070 + .0035 * v, col, wt: w[0], soft: 4 }); lame(K, F, fr, { a0: -1.80, a1: 1.80, s0: .045, s1: round(.104, .080, 1), nu: 16, nv: 3, off: (e, v) => .0105 + .0045 * v, col, wt: w[1], soft: 4 });
    const at = lame(K, F, fr, { a0: -1.80, a1: 1.80, s0: e => -.056 - .010 * (1 - e * e), s1: round(.068, .034, 1), nu: 18, nv: 6, off: (e, v) => .0150 + .0070 * sin(min(1, v * 1.15) * PI) + .0030 * v, col: rim, wt: w[2], soft: 7, thick: .0050 });
    for (const [i, j] of [[5, 4], [9, 5], [13, 4], [9, 1]]) { const p = at(i, j), n = fr.x.clone().multiplyScalar(cos(mix(-1.80, 1.80, i / 18))).addScaledVector(fr.y, sin(mix(-1.80, 1.80, i / 18))); stud(K, p, n, .0050, BRASS, w[2]()); } }
}
/** nine rows of split bamboo, each hanging over the next, on two straps of hide */
export function slats(K, R) {
  const O = near(outer(R), p => p.y > .90 && abs(p.x) < .30), bam = [...lin('#a98b52'), BAMBOO], dark = hide('#4a2c17'), H = .0470, out = []; let first = null;
  for (let i = 0; i < 9; i++) { const hi = 1.395 - i * H + .012, lo = 1.395 - (i + 1) * H, f = p => min(vest(p, lo, hi, .172, .146), throat(p, 1.338, 1.392, .100)); const c = cut(K, O, f, { off: p => .0052 + .0095 * min(1, max(0, (hi - p.y) / (hi - lo))) ** 1.2 + .0035 * ss(1.10, 1.00, p.y), col: () => bam, len: .026, plain: 4, where: () => .8, hem: .0048, fast: 1 }); first ??= c; }
  out.push({ f: p => min(vest(p, 1.395 - 9 * H, 1.40, .172, .146), throat(p, 1.338, 1.392, .100)), deep: .055 });
  const S = outer(R); for (const s of [-1, 1]) { strip(K, S, [[.088, 1.330, .10], [.092, 1.375, .055], [.096, 1.425, .005], [.098, 1.442, -.045], [.098, 1.425, -.095], [.094, 1.375, -.135]].map(q => new V(s * q[0], q[1], q[2])), .0165, p => mix(.0165, .0085, ss(1.36, 1.41, p.y)), dark, 26); for (const [y, z] of [[1.345, 1], [1.385, -1]]) { const q = facing(S, s * (z > 0 ? .0885 : .0945), y, z); stud(K, q.p.addScaledVector(q.n, .0175), q.n, .0055, BRASS, q.w); } }
  const A = outer(R), T = { ...A, T: A.T.filter(t => t.every(i => abs(A.P[i].x) < .205 && A.P[i].y > .95 && A.P[i].y < 1.33)) }, fr = upright(0, -.018); for (const s of [-1, 1]) for (const y of [1.225, 1.095]) lame(K, T, fr, { a0: s * PI / 2 - .30, a1: s * PI / 2 + .30, s0: y - .008, s1: y + .008, nu: 6, nv: 2, off: .0200, col: dark, wt: p => nearest(T, new V(...p)).w, soft: 2, thick: .0025 });
  return out;
}

// ---- tops ----
/** leather with small plates between its layers, over a quilted jacket with short sleeves. Three straps close it in front */
export function brigandine(K, R, w, sleeve, arm) {
  const S = R.neckForm ??= joined(R), lea = [...lin('#573420'), STUDDED + .6], lining = [...lin('#b3a283'), QUILT + .3], dark = hide('#3a2213'), low = w.legs ? .972 : .885, hole = p => p.y > 1.255 ? mix(.168, .148, ss(1.255, 1.40, p.y)) - abs(p.x) : max(-arm(p), .19 - abs(p.x)), body = p => min(p.y - low, throat(p, 1.386, 1.428, .088), hole(p) * .95);
  const out = [cut(K, S, body, { off: p => .0110 + .0030 * ss(1.24, 1.10, p.y) - (w.legs ? .0050 * ss(1.03, .985, p.y) : -.004), col: () => lea, fast: 1, len: .011, plain: 14, hem: .0052, where: () => .9 }), cut(K, S, p => min(sleeve(p, .262), arm(p) + .042, 1.46 - p.y, throat(p, 1.386, 1.428, .078)), { off: p => .0048 + .0030 * ss(.02, .12, arm(p)), col: () => lining, fast: 1, len: .012, plain: 6, hem: .0045, where: () => .6 })]; /* the leather first: dye goes by it */
  const T = near(S, p => abs(p.x) < .22 && p.y > .95 && p.y < 1.42), fr = upright(0, -.018); for (const y of [1.312, 1.222, 1.132, 1.042]) { const wt = p => nearest(T, new V(...p)).w, at = lame(K, T, fr, { a0: -.30, a1: .30, s0: y - .0085, s1: y + .0085, nu: 8, nv: 2, off: .0155, col: dark, wt, soft: 2, thick: .0026 }), p = at(5, 1, .0004); clasp(K, p, new V(.15, 0, 1).normalize(), new V(0, 1, 0), .0085, .0108, BRASS, wt(p.toArray())); }
  return out;
}

// ---- on her arms ----
const forearm = (R, S) => along(R, S + 'ForeArm', S + 'Hand', new V(0, 1, 0)), lower = (F, s) => near(F, p => p.x * s > .335 && p.x * s < .56 && p.y > 1.0);
const sleeved = (K, F, lo, hi, off, col, hem = .0034) => cut(K, F, p => { const l = (abs(p.x) - .172) * .743 + (1.38 - p.y) * .669; return min(abs(p.x) - .30, l - lo, hi - l); }, { off, col: () => col, len: .008, hem, keep: .006, plain: 3, where: () => .5, fast: 1 });
/** split bones side by side on a cuff of hide, held by two cords */
export function boneguards(K, F, R) {
  const out = [sleeved(K, F, .318, .442, .0046, hide('#5b3a22'))], c = [...lin('#d8cbab'), BONE];
  for (const [s, S] of SIDES) { const T = lower(F, s), fr = forearm(R, S), w = bones(K, [[S + 'ForeArm', 1]]); for (let i = 0; i < 8; i++) { const a = -2.1 + i * .60, l = .004 * sin(i * 2.7 + s); lame(K, T, fr, { a0: a - .245, a1: a + .245, s0: .078 + l, s1: .184 - l * .7, nu: 4, nv: 7, off: (e, v) => .0062 + .0048 * (1 - e * e) + .0022 * ss(.22, .02, min(v, 1 - v)) - .0012 * sin(v * PI), col: c.map((q, k) => k < 3 ? q * (.90 + .13 * sin(i * 4.1 + s)) : q), wt: w, soft: 1, thick: .0040 }); }
    for (const at of [.100, .160]) strap(K, T, fr, at, .0046, .0128, hide('#3f2716'), w); }
  return out;
}
/** a long cuff that opens towards the elbow, plates over the back of the hand and along every finger, on a glove of hide */
export function gauntlets(K, F, R, w, sleeves) {
  const out = [cut(K, F, p => min(abs(p.x) - .30, (abs(p.x) - .172) * .743 + (1.38 - p.y) * .669 - .408), { off: .0016, col: () => hide('#3b2719'), len: .008, hem: .0022, keep: .006 })], B = sleeves ? outer(R) : F, dull = [...IRON.slice(0, 3), PLATE + .6], thin = { nu: 5, nv: 2, soft: 1, thick: .0020 };
  for (const [s, S] of SIDES) { const J = n => R.J[S + 'Hand' + n].bp, fr = forearm(R, S), T = lower(B, s), fa = bones(K, [[S + 'ForeArm', 1]]), ha = bones(K, [[S + 'Hand', 1]]);
    lame(K, T, fr, { a0: 0, a1: PI * 2, s0: e => .098 - .016 * cos(e * PI), s1: .208, nu: 26, nv: 5, off: (e, v) => .0075 + .0200 * (1 - v) ** 1.6, col: [...IRON.slice(0, 3), PLATE + .3], wt: fa, closed: 1, soft: 4, thick: .0036 });
    const H = R.J[S + 'Hand'].bp, d = J('Middle1').clone().sub(H).normalize(), across = J('Index1').clone().sub(J('Pinky1')), up = new V().crossVectors(d, across).normalize(); if (up.x * s + up.y < 0) up.negate(); const hand = { o: H.clone(), d, x: up, y: new V().crossVectors(d, up) }, P = near(F, p => p.x * s > .49 && p.distanceTo(H) < .125);
    lame(K, P, hand, { a0: -1.05, a1: 1.05, s0: .010, s1: .056, nu: 9, nv: 4, off: (e, v) => .0060 + .0016 * v, col: dull, wt: ha, soft: 3, thick: .0030 }); lame(K, P, hand, { a0: -1.10, a1: 1.10, s0: .046, s1: e => .078 - .010 * e * e, nu: 10, nv: 3, off: (e, v) => .0052 + .0030 * sin(v * PI), col: dull, wt: ha, soft: 3, thick: .0030 });
    for (const f of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']) for (const i of f === 'Thumb' ? [2, 3] : [1, 2, 3]) { const a = J(f + i), b = i < 3 ? J(f + (i + 1)) : a.clone().multiplyScalar(2).sub(J(f + 2)).sub(a).setLength(.021).add(a), dir = b.clone().sub(a), l = dir.length(); dir.normalize(); const n = f === 'Thumb' ? new V(s * .45, .2, .85) : up, x = n.clone().addScaledVector(dir, -n.dot(dir)).normalize(), fi = { o: a.clone(), d: dir, x, y: new V().crossVectors(dir, x) }, Q = near(F, p => { const t = p.clone().sub(a), k = t.dot(dir); return k > -.012 && k < l + .012 && t.addScaledVector(dir, -k).length() < .0135; }); if (!Q.T.length) continue; lame(K, Q, fi, { ...thin, a0: -1.25, a1: 1.25, s0: i === 1 ? .006 : -.003, s1: l * (i < 3 ? .97 : 1), off: (e, v) => .0036 + .0012 * v, col: dull, wt: bones(K, [[S + 'Hand' + f + i, 1]]) }); } }
  return out;
}
/** hide with a stiff plate where the string would hit, fur at the elbow, laced on the inside */
export function archerguard(K, F, R, cord) {
  const out = [sleeved(K, F, .312, .446, p => .0050, hide('#7a4d2c', .3))]; for (const [s, S] of SIDES) { const T = lower(F, s), fr = forearm(R, S), w = bones(K, [[S + 'ForeArm', 1]]);
    lame(K, T, fr, { a0: 0, a1: PI * 2, s0: .060, s1: e => .110 + .006 * cos(e * PI * 3), nu: 26, nv: 4, off: (e, v) => .0070 + .0065 * sin(PI * min(1, v * .8 + .15)), col: [...lin('#d9c7a6'), 5], wt: w, closed: 1, soft: 1, thick: .0040 });
    const at = lame(K, T, fr, { a0: .10, a1: 1.75, s0: e => .118 - .008 * (1 - e * e), s1: e => .184 + .006 * (1 - e * e), nu: 8, nv: 5, off: .0092, col: hide('#54331c', .6), wt: w, soft: 3, thick: .0034 }); for (const [i, j] of [[1, 1], [7, 1], [1, 4], [7, 4]]) { const a = mix(.10, 1.75, i / 8), n = fr.x.clone().multiplyScalar(cos(a)).addScaledVector(fr.y, sin(a)); stud(K, at(i, j), n, .0034, BRASS, w()); }
    const L = [], q = (a, l) => { const d = fr.x.clone().multiplyScalar(cos(a)).addScaledVector(fr.y, sin(a)), o = fr.o.clone().addScaledVector(fr.d, l); return { p: o.addScaledVector(d, reach(T, o, d) + .0070), n: d, w: w() }; }; for (let i = 0; i <= 6; i++) { const l = .120 + i * .0105; for (const k of [-.22, 0, .22]) L.push(q(PI + (i % 2 ? -k : k), l + (k + .22) * .018)); } cord(K, L, .0014, [...lin('#cbb58c'), LINEN], 4); }
  return out;
}

// ---- on her legs ----
/** plates for thigh, knee and shin over trousers that are there already. low: nothing else covers the shin. wide: how far off the skin the trousers hang there */
export function legPlates(K, F, R, { col, rim = col, belt, low, wide: loose, off = .0125, knob = BRASS }) {
  const L = low && loose ? { ...F, P: F.P.map((p, i) => p.y < .56 && abs(p.x) < .24 ? p.clone().addScaledVector(F.N[i], max(0, loose(p) - .0056) + .0010) : p) } : F;
  for (const [s, S] of SIDES) { const T = near(F, p => p.x * s > .004 && p.y < .96 && p.y > .06), T2 = near(L, p => p.x * s > .004 && p.y < .60 && p.y > .06), Z = new V(0, 0, 1), th = along(R, S + 'UpLeg', S + 'Leg', Z), sh = along(R, S + 'Leg', S + 'Foot', Z), up = bones(K, [[S + 'UpLeg', 1]]), dn = bones(K, [[S + 'Leg', 1]]), mid = bones(K, [[S + 'UpLeg', .5], [S + 'Leg', .5]]), o = -s /* outside is the way of -y on her left */, c = o * .30;
    for (const at of [.200, .312]) strap(K, T, th, at, .0085, off * .78, belt, up);
    const cu = lame(K, T, th, { a0: c - 1.22, a1: c + 1.22, s0: e => .150 - .034 * e * o + .012 * e * e, s1: .352, nu: 14, nv: 6, off: (e, v) => off + .0050 * (1 - abs(e)) ** 1.5, col: rim, wt: up, soft: 5 }); for (const i of [1, 13]) for (const j of [2, 5]) { const a = c + mix(-1.22, 1.22, i / 14); stud(K, cu(i, j), th.x.clone().multiplyScalar(cos(a)).addScaledVector(th.y, sin(a)), .0046, knob, up()); }
    lame(K, T, th, { a0: c * .4 - 1.18, a1: c * .4 + 1.18, s0: .338, s1: .386, nu: 12, nv: 2, off: off + .0042, col, wt: bones(K, [[S + 'UpLeg', .82], [S + 'Leg', .18]]), soft: 4 });
    lame(K, T2, sh, { a0: c * .4 - 1.15, a1: c * .4 + 1.15, s0: .012, s1: .060, nu: 12, nv: 2, off: off + .0036, col, wt: bones(K, [[S + 'UpLeg', .15], [S + 'Leg', .85]]), soft: 4 });
    const k = R.J[S + 'Leg'].bp.clone().add(new V(0, -.002, -.004)), N = near(T, p => abs(p.y - k.y) < .16), dir = (a, e) => new V(-sin(a) * cos(e), sin(e), cos(a) * cos(e)); lame(K, N, null, { ray: (u, v) => [k, dir(mix(-1.12, 1.12, u) + c * .3, mix(-.80, .80, v) * (1 - .25 * (u * 2 - 1) ** 2))], nu: 12, nv: 8, off: (e, v) => off + .0085 + .0060 * (1 - abs(e)) ** 2 * sin(v * PI), col: rim, wt: mid, soft: 5, thick: .0044 });
    { const a = o * 1.42, wing = lame(K, N, { ...sh, o: k }, { a0: a - .52, a1: a + .52, s0: e => -.040 * Math.sqrt(1.02 - e * e), s1: e => .040 * Math.sqrt(1.02 - e * e), nu: 10, nv: 5, off: off + .0070, col: rim, wt: mid, soft: 3 }); stud(K, wing(5, 2), sh.x.clone().multiplyScalar(cos(a)).addScaledVector(sh.y, sin(a)), .0062, knob, mid()); }
    if (low) { for (const at of [.130, .250]) strap(K, T2, sh, at, .0080, off * .78, belt, dn); const g = lame(K, T2, sh, { a0: -1.30, a1: 1.30, s0: .048, s1: e => .322 + .022 * e * e, nu: 14, nv: 8, off: (e, v) => off + .0060 * (1 - abs(e)) ** 1.6, col: rim, wt: dn, soft: 5 }); for (const i of [1, 13]) for (const j of [2, 6]) { const a = mix(-1.30, 1.30, i / 14); stud(K, g(i, j), sh.x.clone().multiplyScalar(cos(a)).addScaledVector(sh.y, sin(a)), .0044, knob, dn()); } } }
}

// ---- on her boots ----
const bootOf = (R, s) => near(wide(R, 'Boots'), p => p.x * s > 0 && p.y < .60), shaft = (R, S) => along(R, S + 'Leg', S + 'Foot', new V(0, 0, 1));
const foot = s => { const o = new V(s * .121, .024, -.060), d = new V(s * .147, .024, .110).sub(o).normalize(), x = new V(0, 1, 0); return { o, d, x, y: new V().crossVectors(d, x) }; };
function toecap(K, F, s, S, z, off, col) { const o = new V(s * .1425, .021, z), w = bones(K, [[S + 'ToeBase', 1]]); return lame(K, F, null, { ray: (u, v) => { const a = mix(-1.52, 1.52, u), t = v * PI / 2 * .985; return [o, new V(sin(a) * cos(t), cos(a) * cos(t), sin(t))]; }, nu: 14, nv: 7, off, col, wt: w, soft: 1, thick: .0030, square: 0 }); }
const heel = (K, F, s, S, col, off) => lame(K, F, upright(s * .121, -.050), { a0: PI - 1.35, a1: PI + 1.35, s0: .027, s1: e => .088 + .018 * (1 - e * e), nu: 14, nv: 4, off, col, wt: bones(K, [[S + 'Foot', 1]]), soft: 2, thick: .0032 });
/** full: a knight's feet, lames from the ankle to the toes and a closed greave. Otherwise riding boots with iron where stones hit */
export function bootPlates(K, R, full) {
  for (const [s, S] of SIDES) { const F = bootOf(R, s), leg = shaft(R, S), ft = foot(s), lg = bones(K, [[S + 'Leg', 1]]), fo = bones(K, [[S + 'Foot', 1]]), to = bones(K, [[S + 'ToeBase', 1]]), rim = [...IRON.slice(0, 3), PLATE + .3], black = [...lin('#6d6961'), PLATE + .6];
    if (!full) { toecap(K, F, s, S, .072, .0040, black); heel(K, F, s, S, black, .0040);
      for (const a of [-.62, 0, .62]) lame(K, F, leg, { a0: a - .27, a1: a + .27, s0: .072, s1: .320 + .012 * cos(a * 3), nu: 4, nv: 7, off: e => .0075 + .0026 * (1 - e * e), col: black, wt: lg, soft: 2, thick: .0045 }); for (const at of [.110, .275]) strap(K, F, leg, at, .0115, .0122, hide('#3f2615'), lg, -s * 1.35); strap(K, F, leg, .392, .0100, .0050, hide('#3f2615'), bones(K, [[S + 'Leg', .4], [S + 'Foot', .6]]), -s * 1.2); continue; }
    toecap(K, F, s, S, .078, .0042, rim); const L = near(F, p => p.y < .16 && p.z > -.06); for (let i = 3; i > 0; i--) { const s0 = .018 + i * .032; lame(K, L, ft, { a0: -1.50, a1: 1.50, s0, s1: s0 + .042, nu: 14, nv: 3, off: (e, v) => .0044 + .0030 * v + (3 - i) * .0007, col: IRON, wt: i > 2 ? to : i > 1 ? bones(K, [[S + 'Foot', .5], [S + 'ToeBase', .5]]) : fo, soft: 2, thick: .0030 }); }
    heel(K, F, s, S, IRON, .0050); [[.362, .402, [['Foot', .35], ['Leg', .65]], .0085], [.330, .374, [['Leg', 1]], .0100]].forEach(([a, b, w, o]) => lame(K, F, leg, { a0: 0, a1: 2 * PI, s0: a, s1: e => b - .010 * (1 - cos(e * PI)) / 2, nu: 24, nv: 2, off: (e, v) => o + .0020 * v, col: IRON, wt: bones(K, w.map(([n, k]) => [S + n, k])), closed: 1, soft: 3, thick: .0032 }));
    lame(K, F, leg, { a0: 0, a1: 2 * PI, s0: e => .062 + .012 * (1 - cos(e * PI)) / 2, s1: .345, nu: 28, nv: 8, off: (e, v) => .0060 + .0060 * ss(.30, 0, abs(e)) * (1 - .6 * v) + .0030 * ss(.12, 0, v), col: rim, wt: lg, closed: 1, soft: 3, thick: .0040 });
    const G = near(F, p => p.y > .15); for (const at of [.115, .285]) for (const a of [-s * 1.45]) { const d = leg.x.clone().multiplyScalar(cos(a)).addScaledVector(leg.y, sin(a)), o = leg.o.clone().addScaledVector(leg.d, at); stud(K, o.clone().addScaledVector(d, reach(G, o, d) + .0065), d, .0060, BRASS, lg()); } }
}
/** fur: a thick cuff of goat and thongs wound round the leg. Otherwise the wide top of a sea boot, turned down, and a buckled strap over the instep */
export function bootCuffs(K, R, fur, cord) {
  for (const [s, S] of SIDES) { const F = bootOf(R, s), leg = shaft(R, S), lg = bones(K, [[S + 'Leg', 1]]), an = bones(K, [[S + 'Leg', .45], [S + 'Foot', .55]]);
    if (fur) { lame(K, F, leg, { a0: 0, a1: 2 * PI, s0: .036, s1: e => .142 + .006 * cos(e * PI * 4), nu: 30, nv: 6, off: (e, v) => .0070 + .0105 * sin(PI * min(1, .12 + v * .85)) + .0016 * cos(e * PI * 9), col: [...lin('#d3bf9c'), 5], wt: lg, closed: 1, soft: 1, thick: .0090 });
      for (const k of [-1, 1]) { const L = []; for (let i = 0; i <= 60; i++) { const t = i / 60, a = k * t * PI * 5.2, d = leg.x.clone().multiplyScalar(cos(a)).addScaledVector(leg.y, sin(a)), o = leg.o.clone().addScaledVector(leg.d, mix(.140, .365, t)); L.push({ p: o.addScaledVector(d, reach(F, o, d) + .0030), n: d, w: lg() }); } cord(K, L, .0028, hide('#4a2d18'), 5); } strap(K, F, leg, .386, .0085, .0050, hide('#4a2d18'), an); continue; }
    const lea = hide('#54392a', .3); lame(K, F, leg, { a0: 0, a1: 2 * PI, s0: .030, s1: e => .150 + .016 * cos(e * PI) + .005 * cos(e * PI * 3), nu: 32, nv: 7, off: (e, v) => .0035 + .0160 * ss(0, .22, v) + .0085 * v + .0030 * cos(e * PI * 5) * v, col: lea, wt: lg, closed: 1, soft: 2, thick: .0050 });
    strap(K, F, leg, .392, .0110, .0052, hide('#3a2415'), an, -s * 1.15); strap(K, F, leg, .205, .0085, .0050, hide('#3a2415'), lg, -s * 1.45); }
}
