// Her hairstyles as shapes. Hair grows from the hairline (scalp.js) and is laid along streams: lines from the root to the tie, or over the head and down.
// Locks are flat ribbons in layers on these streams. Everything that hangs belongs to strings of weights (herhair.js moves them).
import * as THREE from 'three';
import { Locks, plait, KN } from './hair.js';
import { MID, line, way, onScalp, partX } from './scalp.js';
const V = THREE.Vector3, { min, max, abs, hypot, sin, cos, sqrt, floor, sign, atan2, acos, PI } = Math, D = PI / 180, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647, v = (x, y, z) => new V(x, y, z);
/** where the tie sits, a finger's breadth off the scalp, and which way it points. LOW: at the nape, under the brim of a hat */
const tieAt = (y, z, h, n) => { const q = onScalp(v(0, y, z).sub(MID), h); return { p: q.p, n: n.normalize() }; };
export const HIGH = tieAt(1.660, -.160, .0125, v(0, .20, -1)), LOW = tieAt(1.588, -.160, .0110, v(0, -.28, -1));
const down = (a, b, L) => { const A = v(...a), d = v(...b).sub(A).normalize(); return Array.from({ length: KN }, (_, i) => A.clone().addScaledVector(d, i * L)); }, flip = P => P.map(q => v(-q.x, q.y, q.z));
/** a braid is heavy: tied at the nape, and down from there */
const NAPE = [LOW.p.toArray(), LOW.p.clone().add(v(0, -.031, -.025)).toArray()];
const BEHIND = [HIGH.p.clone().addScaledVector(HIGH.n, -.003).toArray(), HIGH.p.clone().add(v(0, -.017, -.030)).toArray()];
/** seg: metres between two weights. lee: how much of the wind reaches it behind her head. flap: how much the air behind her shakes it. drag: how much the air holds, rub: how soon a swing dies, stiff: how far it stands off the tie, wide: how thick it is where it lies on her.
 * rest: where the strings lie at rest (middle, right, left, and two outer ones), run: which of them move */
export const STYLE = {
  pony: { seg: .036, drag: .13, lee: .72, rub: 1.5, stiff: .040, firm: .12, wide: .017, rest: [down(...BEHIND, .036)], run: [0] }, plait: { low: 1, seg: .041, drag: .050, rub: 2.6, stiff: .10, firm: .40, flap: .16, wide: .015, rest: [down(...NAPE, .041)], run: [0] }, bun: { seg: .036, rest: [down(...BEHIND, .036)], run: [] },
  plaits: { part: 0, seg: .036, drag: .055, rub: 1.8, stiff: .10, firm: .75, flap: .16, wide: .013, rest: [down([0, 1.572, -.16], [0, 1.536, -.16], .036), down([-.061, 1.575, -.120], [-.071, 1.541, -.124], .036), down([.061, 1.575, -.120], [.071, 1.541, -.124], .036)], run: [1, 2] },
  loose: { part: .012, seg: .036, drag: .22, rub: 2.4, stiff: .03, firm: .04, wide: .011, home: 9, sheet: .082, run: [0, 1, 2, 3, 4], flat: 1 },
  bob: { part: .026, seg: .0108, drag: .17, rub: 3, stiff: .12, firm: .6, wide: .004, home: 90, head: 1, flat: 1, run: [0, 1, 2, 3, 4], rest: [[[0, 1.598, -.166], [0, 1.512, -.146]], [[-.091, 1.602, -.078], [-.080, 1.517, -.076]], [[.091, 1.602, -.080], [.080, 1.517, -.078]], [[-.081, 1.604, -.006], [-.067, 1.519, .006]], [[.081, 1.604, -.014], [.069, 1.519, -.002]]].map(([a, b]) => down(a, b, .0108)) },
  curly: { part: .014, seg: .025, drag: .16, rub: 2.6, stiff: .10, firm: .30, wide: .010, home: 34, head: 1, flat: 1, run: [0, 1, 2, 3, 4], rest: [[[0, 1.615, -.182], [0, 1.42, -.170]], [[-.096, 1.615, -.090], [-.106, 1.42, -.098]], [[.096, 1.615, -.090], [.106, 1.42, -.098]], [[-.098, 1.615, -.036], [-.102, 1.42, -.014]], [[.098, 1.615, -.036], [.102, 1.42, -.014]]].map(([a, b]) => down(a, b, .025)) },
  buzz: { seg: .02, rest: [down([0, 1.60, -.16], [0, 1.58, -.16], .02)], run: [] }, undercut: { seg: .02, rest: [down([0, 1.60, -.16], [0, 1.58, -.16], .02)], run: [], flat: 1 },
  pixie: { seg: .02, rest: [down([0, 1.60, -.16], [0, 1.58, -.16], .02)], run: [], flat: 1 },
};
/** loose hair at rest: down her back in the middle, behind the shoulder at the side, two fingers off the skin */
const TOP = 1.600, BACK = [[1.600, -.167], [1.564, -.164], [1.528, -.156], [1.492, -.148], [1.456, -.147], [1.420, -.152], [1.384, -.157], [1.348, -.158], [1.312, -.154]].map(([y, z]) => v(0, y, z)), SIDE = [[.074, 1.600, -.104], [.076, 1.564, -.110], [.077, 1.528, -.117], [.079, 1.492, -.124], [.083, 1.456, -.133], [.088, 1.420, -.144], [.090, 1.384, -.153], [.088, 1.348, -.156], [.083, 1.312, -.150]].map(q => v(...q));
STYLE.loose.rest = (() => { const o = SIDE.map((q, i) => v(q.x + .004, q.y, q.z + .012)); return [BACK, flip(SIDE), SIDE, flip(o), o]; })();
/** where the outer locks lie when they have fallen over the shoulder */
const FRONT = [[.078, 1.600, -.092], [.080, 1.566, -.094], [.086, 1.534, -.080], [.092, 1.505, -.055], [.096, 1.478, -.026], [.099, 1.446, .000], [.101, 1.412, .022], [.102, 1.377, .043], [.102, 1.341, .062]].map(q => v(...q)); export const FRONTS = [flip(FRONT), FRONT];
STYLE.slick = { ...STYLE.loose, part: undefined }; { const o = [[.0775, 1.604, -.014], [.0785, 1.568, -.008], [.081, 1.534, .001], [.086, 1.505, .011], [.092, 1.478, .022], [.097, 1.446, .034], [.099, 1.412, .047], [.100, 1.377, .058], [.100, 1.341, .070]].map(q => v(...q)); STYLE.loose = { ...STYLE.loose, curtain: 1, face: 1, rest: [BACK, flip(SIDE), SIDE, flip(o), o] }; } STYLE.strands = { ...STYLE.pony, face: 1, run: [0, 1, 2], rest: [STYLE.pony.rest[0], ...[-1, 1].map(s => down([s * .0640, 1.664, .0265], [s * .0745, 1.630, .0285], .036))] };
/** waves: at the sides they fall in front of the shoulders */
const CURTAIN = [[.086, 1.600, -.052], [.089, 1.566, -.046], [.092, 1.534, -.034], [.096, 1.505, -.018], [.099, 1.478, .000], [.101, 1.446, .019], [.102, 1.412, .036], [.102, 1.377, .052], [.102, 1.341, .066]].map(q => v(...q)); STYLE.wavy = { ...STYLE.loose, face: 0, part: -.020, rest: [BACK, flip(SIDE), SIDE, flip(CURTAIN), CURTAIN] };
/** the same styles down to the waist. as: whose shape it is; the lines they rest on go on downwards */
const further = (P, L) => { const Q = P.map(q => q.clone()), e = Q.at(-1); for (let i = 1; i < 14; i++) Q.push(v(e.x * (1 + .006 * i), e.y - .036 * i, e.z)); const O = [Q[0].clone()]; let j = 1, from = Q[0].clone(); while (O.length < KN) { let left = L; while (from.distanceTo(Q[j]) < left) { left -= from.distanceTo(Q[j]); from = Q[j++].clone(); } from.lerp(Q[j], left / from.distanceTo(Q[j])); O.push(from.clone()); } return O; };
const LONGER = { pony: [.060, { drag: .070, lee: .62, rub: 1.7, stiff: .020, firm: .06, flap: .24, wide: .019 }], plait: [.064, { drag: .040, firm: .30 }], plaits: [.057, { drag: .046, firm: .55 }], loose: [.054, { drag: .19 }] }; const longer = (k, e = '') => { const [seg, o] = LONGER[k], S = STYLE[k + e]; STYLE['long' + k + e] = { ...S, ...o, seg, as: k, rest: S.rest.map(P => further(P, seg)) }; };
/* hood: what shows at her forehead when a hood is up. '~': the same style flat under a hat or a band; what is tied is tied at the nape then. '=': flat under a band, the tie where it was */
{ const b = [LOW.p.toArray(), LOW.p.clone().add(v(0, -.030, -.022)).toArray()]; for (const k of ['pony', 'bun', 'strands']) STYLE[k + '~'] = { ...STYLE[k], low: 1, rest: [down(...b, STYLE[k].seg), ...STYLE[k].rest.slice(1)] }; for (const k of ['pony', 'plait', 'bun', 'plaits', 'strands']) STYLE[k + '='] = { ...STYLE[k] }; STYLE['plait~'] = { ...STYLE.plait }; for (const k in STYLE) if (STYLE[k].flat) STYLE[k + '~'] = { ...STYLE[k] }; for (const k in LONGER) for (const e of ['', '~', '=']) if (STYLE[k + e]) longer(k, e); STYLE.hood = { ...STYLE['bun~'] }; }

// ---- streams ----
/** a line of { p, n, r } with the same distance between its points */
const even = (L, m) => { const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + L[i].p.distanceTo(L[i - 1].p)); const all = S.at(-1); let j = 1; return Array.from({ length: m + 1 }, (_, k) => { const s = all * k / m; while (j < L.length - 1 && S[j] < s) j++; const t = min(1, max(0, (s - S[j - 1]) / (S[j] - S[j - 1] || 1))), a = L[j - 1], b = L[j]; return { p: a.p.clone().lerp(b.p, t), n: a.n.clone().lerp(b.n, t).normalize(), r: a.r ? [0, 1, 2].map(i => mix(a.r[i], b.r[i], t)) : [0, 0, 0] }; }); };
const KH = 18, KD = 16;
/** streams side by side (u 0..1). t 0..1: on her head, 1..2: hanging */
class Field {
  constructor(n, f, round) { this.n = n; this.round = round; this.L = Array.from({ length: n + 1 }, (_, i) => f(i / n)); }
  at(u, t) { u = this.round ? u - floor(u) : min(1, max(0, u)); const x = min(this.n - 1e-6, u * this.n), i = floor(x), A = this.L[i], B = this.L[i + 1], m = A.length - 1, y = min(m - 1e-6, max(0, t <= 1 ? t * KH : KH + (t - 1) * KD)), j = floor(y), a = x - i, b = y - j, q = { p: v(), n: v(), r: [0, 0, 0] }; for (const [P, k, w] of [[A, j, (1 - a) * (1 - b)], [A, j + 1, (1 - a) * b], [B, j, a * (1 - b)], [B, j + 1, a * b]]) { const e = P[k]; q.p.addScaledVector(e.p, w); q.n.addScaledVector(e.n, w); for (let c = 0; c < 3; c++) q.r[c] += e.r[c] * w; } q.n.normalize(); return q; }
}
/** the hairline once round her head from the nape over her right ear to the forehead and back over the left, with even steps */
const RIM = (() => { const P = Array.from({ length: 361 }, (_, i) => { const a = (i - 180) * D; return onScalp(way(abs(a), line(a) - .028, a < 0 ? -1 : 1)); }); return even(P, 240); })();
const rim = u => { const x = (u - floor(u)) * 240, i = floor(x), a = RIM[i], b = RIM[min(240, i + 1)]; return a.p.clone().lerp(b.p, x - i); };
/** how far an ear stands in the way in direction d: 0..1 */
const EAR = d => { const z = atan2(abs(d.x), d.z) - 1.46, e = atan2(d.y, hypot(d.x, d.z)) + .20; return Math.exp(-((z / .36) ** 2) - (e / .36) ** 2); };
/** a way over the scalp from one place to another, above the ear. low: how far (degrees) it may go below the hairline; hug: how closely it follows that line; veil: it lies on the ear and not behind it; rise: it leaves the hairline upwards before it turns */
function over(a, b, m, low = 1.6, hug = 0, veil = 0, rise = 0) {
  const p = a.clone().sub(MID).normalize(), q = b.clone().sub(MID).normalize(), w = acos(min(1, max(-1, p.dot(q)))), s = sin(w) || 1, L = []; for (let k = 0; k <= m; k++) { const t = k / m, d = w < 1e-3 ? p.clone() : p.clone().multiplyScalar(sin((1 - t) * w) / s).addScaledVector(q, sin(t * w) / s), z = atan2(abs(d.x), d.z), up = rise * sin(PI * min(1, t / .62)) * ss(1.6, 1.0, z), e = atan2(d.y, hypot(d.x, d.z)) + up, l = line(z) + low * D; L.push(up ? way(z, max(e, k ? l : -9), sign(d.x) || 1) : veil ? k && k < m && hug ? way(z, mix(e, max(l, e - .4), hug * ss(0, .2, t) * ss(1, .6, t)), sign(d.x) || 1) : d : k && k < m && z < 1.85 && (e < l || hug) ? way(z, max(l, mix(e, l, hug * ss(0, .16, t) * ss(1.65, 1.3, z))), sign(d.x) || 1) : d); }
  for (let i = 0; i < 14; i++) { const O = L.map(q => q.clone()); for (let k = 1; k < m; k++) L[k].lerpVectors(O[k - 1], O[k + 1], .5).lerp(O[k], .3).normalize(); } return L.map(d => onScalp(d, veil ? veil * EAR(d) : 0));
}
const RIMS = .44; // of a half with a parting: how much of its edge is hairline
/** everything combed towards one tie. side: only that half, from a parting in the middle */
function gather(Z, side = 0) {
  const start = u => { if (!side) return rim(u + .5); const x = u / RIMS; if (x < 1) return rim(.5 + side * (.002 + x * .498)); const a = mix(-58, 149.5, (x - 1) / (1 / RIMS - 1)) * D; return onScalp(v(side * .004, sin(a), -cos(a))).p; };
  return new Field(72, u => { const q = over(start(u), Z.p, 26, 1.6, 0, 0, side && u < RIMS ? .24 * sin(PI * min(1, u / RIMS * 1.35)) ** .8 : 0), O = [], ax = Z.n; for (const e of q) { const d = e.p.clone().sub(Z.p), h = d.dot(ax), rad = d.addScaledVector(ax, -h).length(); if (rad < .024 && O.length > 1) break; O.push(e); } const l = O.at(-1), d = l.p.clone().sub(Z.p); d.addScaledVector(ax, -d.dot(ax)).normalize(); const C = new THREE.CatmullRomCurve3([O.at(-2).p, l.p, Z.p.clone().addScaledVector(d, .0150).addScaledVector(ax, -.0045), Z.p.clone().addScaledVector(d, .0108).addScaledVector(ax, .002), Z.p.clone().addScaledVector(d, .0094).addScaledVector(ax, .015)], false, 'centripetal'); for (let k = 1; k <= 12; k++) { const t = .25 + .75 * k / 12; O.push({ p: C.getPoint(t), n: l.n.clone().lerp(d, ss(.3, .9, t)).normalize() }); } return even(O, KH); }, 1);
}

// ---- locks ----
/** a ribbon along a stream. T: its places along the stream; w, h, ao: half width, height above the scalp, light, by 0..1 and by the place; ref: where its string is; root: metres over which its strands begin, one after another;
 * thin: only so much of a lock's strands, for single hairs; round: it is arched like a strand of its own, with shade at its sides */
function lay(G, F, ref, T, { u, w, h, ao = () => 1, du = 0, c0 = 0, c1 = 1, tone, root = .012, v0 = .06, v1 = .95, r, flex = 0, bend = .22, wave, thin = 0, round = 0 }) {
  const m = T.length - 1, b = G.p.length / 3, col = (r() * 4) | 0, rnd = r(), turn = r() < .5 ? -1 : 1, sc = thin || 1, uc = thin ? .18 + .64 * r() : .5, C = round ? [-1, 0, 1] : [-1, 1], N = C.length, L = T.map((t, i) => { const q = F.at(u + du * i / m, t); q.p.addScaledVector(q.n, h(i / m, t)); if (wave) wave(q, i / m, t); return q; }), t = v(), s = v(); let far = 0;
  L.forEach((q, i) => { const k = i / m; if (i) far += q.p.distanceTo(L[i - 1].p); t.subVectors(L[min(m, i + 1)].p, L[max(0, i - 1)].p).normalize(); s.crossVectors(q.n, t).normalize(); const O = ref(q.r), y = mix(v0, v1, k); for (const c of C) { const e = c * w(k, T[i]), x = q.p.clone().addScaledVector(s, e).addScaledVector(q.n, c ? 0 : round).sub(O), n = q.n.clone().addScaledVector(s, c * bend).normalize(); G.p.push(x.x, x.y, x.z); G.n.push(n.x, n.y, n.z); G.t.push(t.x, t.y, t.z); G.r.push(q.r[0], q.r[1], q.r[2] + flex * k ** 1.6); G.uv.push((col + uc + c * turn * .47 * sc) / 4, y); G.h.push(ao(k, T[i]) * (round && c ? .66 : 1), tone ? tone(T[i]) : mix(c0, c1, k), rnd, 6 + far / root /* clamped in the picture, not here, or a short root becomes as long as the first piece */); } });
  for (let k = 0; k < m; k++) for (let c = 0; c < N - 1; c++) { const a = b + k * N + c; G.i.push(a, a + 1, a + N, a + 1, a + N + 1, a + N); }
  if (G.d && !(thin > 0 && thin < .4) && (T[m] > 1.01 || !(G.n_++ & 1))) for (let k = 0; k < m; k += 2) { const a = b + k * N, d = b + min(m, k + 2) * N; G.d.push(a, a + N - 1, d, a + N - 1, d + N - 1, d); }
}
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
/** from a to b with bends only at the n-ths of the way, the same places for all: layers with bends of their own would cut through each other */
const grid = (a, b, n) => { const L = [a]; for (let i = 1; i < 2 * n; i++) { const t = i / n; if (t > a + .3 / n && t < b - .3 / n) L.push(t); } L.push(b); return L; };
/** places side by side for locks of different width: [u, half width], over a length of so many metres */
const uneven = (all, w0, w1, r, close = 1.40) => { const L = []; let x = 0; while (x < all) { const w = mix(w0, w1, r() ** 1.4); L.push([(x + w * close * .5) / all, w]); x += w * close; } return L; };
/** the hair stands a little off the scalp over the crown, not at its edges. t: on the way from the hairline */
const body = (t, all = 1) => .0042 * sin(PI * min(1, max(0, (t - .03) / all) ** .85)) ** .9;
/** half the width of a single hair: as thin as a phone can draw it */
const HAIR = .00042;
/** single short hairs on and before the hairline, each with a way of its own: back at the forehead, down and back at the temples, down in front of the ear and at the nape */
function wisps(G, O, r, n = 230, full = 1, part) {
  for (let i = 0; i < n; i++) {
    const side = r() < .5 ? -1 : 1, q = r(), z = (q < .30 ? r() * 30 : q < .66 ? mix(28, 72, r()) : mix(104, 180, r() ** .8)) * D, deg = z / D, e = line(z) + (mix(-.060, .055, r())) * (deg > 100 ? .8 : 1), a = deg < 27 ? mix(1.15, 2.0, r()) : deg < 58 ? mix(-.55, 1.0, r()) : deg < 74 ? mix(-1.9, -.6, r()) : mix(-2.3, -.8, r()), len = mix(.008, deg > 27 && deg < 58 ? .032 : deg < 74 ? .018 : .026, r()), turn = (r() - .5) * 1.6, P = []; if (part !== undefined && abs(side * z - part * 10) < .16) continue; let x = z, y = e, g = a;
    for (let k = 0; k <= 4; k++) { P.push(onScalp(way(abs(x), y, x < 0 ? -side : side), .0003 + (.0010 + .0022 * r()) * full * k / 4)); x += Math.cos(g) * len / 4 / .100 / max(.4, Math.cos(y)); y += sin(g) * len / 4 / .100; g += turn / 4; }
    lay(G, alone(P), () => O, [0, .33, .66, 1], { u: 0, w: k => HAIR * (1 - .55 * k), h: () => 0, ao: () => .92, root: .002, thin: .03, v0: .05, v1: .55, c0: 0, c1: .30, r });
  }
}
/** hairs that got away and stand against the sky */
function stray(G, F, ref, r, n, { u0 = 0, u1 = 1, a = .06, b = 1, up = .011, flex = .35 } = {}) { for (let i = 0; i < n; i++) { const t0 = mix(a, b * .55, r()), t1 = min(b, t0 + .30 + .35 * r()), H = up * (.35 + .65 * r()); lay(G, F, ref, steps(t0, t1, 7), { u: mix(u0, u1, r()), du: (r() - .5) * .10, w: k => HAIR * (1.1 - .5 * k), h: k => .003 + H * sin(PI * k ** .8 * .86), ao: () => 1, root: .004, thin: .03, v0: .05, v1: .55, c0: .2, c1: .6, flex, r }); } }
/** the way colour goes from the hairline to the end of what lies on her head */
const tone = (a = .42) => t => a * ss(-.03, .66, t) + (t > 1 ? (1 - a) * ss(1, 1.85, t) : 0);
/** the short hairs that thicken the line, a little further back */
function fringe(G, F, ref, r, n, u0, u1, len, full = 1) { for (let i = 0; i < n; i++) { const u = mix(u0, u1, (i + r()) / n), l = len * (.6 + .8 * r()), a = .03 * r(); lay(G, F, ref, [0, .25, .6, 1].map(k => a + k * l), { u, w: () => .0070, h: k => .0003 + .0016 * full * k, ao: () => .90, root: .050, thin: .8, v0: .04, v1: .50, c0: 0, c1: .12, r, du: (r() - .5) * .02 }); } }
/** all hair in the tie. Below, dark and even; over it locks of different width, each a strand of its own; then single ones */
function combed(G, Z, r, full = 1, side = 0) {
  const F = gather(Z, side), O = (side ? STYLE.plaits.rest[0][0] : null) || (Z === LOW ? LOW.p : v(...BEHIND[0])), ref = () => O, all = side ? .66 : .60, col = tone(), rise = t => full * body(t), thinner = k => 1 - .60 * ss(.30, .96, k), hem = u => side && (u > RIMS || u < .05);
  for (const [n, a, h, lite, z] of [[side ? 36 : 62, .022, .0010, side ? .80 : .74, .0002], [side ? 31 : 54, .07, .0021, .90, .0010]]) for (let i = 0; i < n; i++) { const u = (i + r() * .6) / n, t0 = hem(u) ? .012 * r() : a * r() ** 1.3; lay(G, F, ref, grid(t0, 1, side ? 10 : 12), { u, du: (r() - .5) * .02, w: (k, t) => .0112 * (side ? 1.32 : 1) * thinner(t), h: (k, t) => mix(h * ss(-.04, .08, t - t0), z, ss(.80, 1, t)) + rise(t) * .72, ao: (k, t) => lite * mix(1, .8, ss(.72, 1, t)), tone: col, root: hem(u) ? .005 : .046, v1: .62, r }); }
  if (side) for (const u of [0, .005, .011, .020, .985, .993]) lay(G, F, ref, grid(0, 1, 10), { u, w: (k, t) => .0100 * thinner(t), h: (k, t) => mix(.0024 * ss(-.04, .08, t), .0012, ss(.80, 1, t)) + rise(t) * .85, ao: (k, t) => .94 * mix(1, .8, ss(.72, 1, t)), tone: col, root: .004, v1: .62, r }); /* the streams start along the hairline: without these its middle would be bare */
  for (const [u, w] of side ? uneven(all, .0068, .0150, r, 1.65) : uneven(all, .0045, .0125, r)) { const t0 = hem(u) ? .015 * r() : .035 + .13 * r(), hi = .0030 + .0012 * r(); lay(G, F, ref, grid(t0, 1, side ? 10 : 12), { u, du: (r() - .5) * .03, w: (k, t) => w * thinner(t), h: (k, t) => mix(max(.0014, hi * full) * ss(-.04, .16, t - t0), .0018, ss(.84, 1, t)) + rise(t), ao: (k, t) => mix(1, .80, ss(.75, 1, t)), tone: col, root: hem(u) ? .006 : .040, v1: .66, round: .0011 * full + .0002, bend: .42, r }); }
  for (let i = 0; i < (side ? 10 : 26); i++) { const t0 = .03 + .30 * r(), w = .0016 + .0022 * r(); lay(G, F, ref, grid(t0, min(.97, t0 + .45 + .3 * r()), side ? 10 : 12), { u: r(), du: (r() - .5) * .07, w: () => w, h: k => (.0043 + .0010 * r()) * full * ss(-.1, .2, k) * ss(1.15, .8, k) + rise(t0 + k * .6), tone: t => col(t) + .12, root: .02, thin: .34, v0: .2, v1: .93, r }); }
  fringe(G, F, ref, r, side ? 30 : 56, 0, side ? RIMS : 1, .20, full); wisps(G, O, r, side ? 62 : 230, full, side ? 0 : undefined); if (side) feathers(G, F, ref, r, full, 34, .03 * RIMS); if (full > .9) stray(G, F, ref, r, side ? 6 : 24, { u0: .1, u1: side ? .8 : .9, b: .9 }); return F;
}
/** one ribbon of three rows across, for a tail: points know the way out (n), their place between the strings (r) and what is left over (o) */
function ribbon(G, L, w, kind, ao = () => 1, col = 0, rnd = .5, u0 = .02, u1 = .93, c0 = 0, c1 = 1, arch = 1) {
  const b = G.p.length / 3, m = L.length - 1, t = v(), s = v(), T = L.map((q, i) => v().subVectors(L[min(m, i + 1)].p, L[max(0, i - 1)].p).normalize());
  L.forEach((q, i) => { const k = i / m; t.copy(T[i]); s.crossVectors(q.n, t).normalize(); for (const c of [-1, 0, 1]) { const e = c * w(k), x = q.o.clone().addScaledVector(s, e).addScaledVector(q.n, -e * e * 11 * arch), n = q.n.clone().addScaledVector(s, c * .30 * arch).normalize(); G.p.push(x.x, x.y, x.z); G.n.push(n.x, n.y, n.z); G.t.push(t.x, t.y, t.z); G.r.push(...q.r); G.uv.push((col + .5 + c * .47) / 4, mix(u0, u1, k)); G.h.push(ao(k), mix(c0, c1, k), rnd, kind); } });
  for (let k = 0; k < m; k++) for (const c of [0, 1]) { const a = b + k * 3 + c; G.i.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  if (G.d) for (let k = 0; k < m; k += 2) { const a = b + k * 3, d = b + min(m, k + 2) * 3; G.d.push(a, a + 2, d, a + 2, d + 2, d); }
}
/** a tail of hair behind the tie: round bunches that stay together, thinning out in points. Offsets across and out from the middle string */
function tail(G, r, seg = .036) {
  const B = 9, bunch = Array.from({ length: B }, (_, i) => { const a = i * 2.39996, q = sqrt((i + .5) / B); return { x: cos(a) * q, y: sin(a) * q, end: .82 + .18 * r(), ph: r() * 6 }; }), R = k => mix(.0098, .0265, ss(0, .28, k)) * (1 - .62 * ss(.45, 1, k));
  for (let i = 0; i < 50; i++) {
    const ring = i < 24 ? 1 : i < 39 ? .68 : .34, a0 = (i * .618034 % 1) * PI * 2, X = cos(a0) * ring, Y = sin(a0) * ring, b = bunch.reduce((p, q) => hypot(p.x - X, p.y - Y) < hypot(q.x - X, q.y - Y) ? p : q), end = b.end * (.90 + .10 * r()), w = (i % 9 === 4 ? .0062 : .0112) * (.85 + .3 * r()), pt = [];
    for (let k = 0; k <= 14; k++) { const u = k / 14 * end, q = ss(.18, .95, u) * .66, rr = R(u) * (1 + (i % 7 - 3) * .022), x = mix(X, b.x * .9 + (X - b.x) * .28, q) * rr * 1.12 + .0032 * sin(u * 7 + b.ph) * ss(.1, .5, u), y = mix(Y, b.y * .9 + (Y - b.y) * .28, q) * rr * .92 + .0028 * cos(u * 6 + b.ph * 1.7) * ss(.1, .5, u); pt.push({ o: v(x, y, 0), p: v(x, y, u * 8 * seg), n: v(mix(X, x / rr, .6), mix(Y, y / rr, .6) + .18, 0).normalize(), r: [0, u * 7.96, 1] }); }
    ribbon(G, pt, t => w * (.62 + .55 * ss(0, .3, t)) * (1 - .55 * t * t * t), 4, t => mix(.62, 1, ss(-.75, .7, Y)) * mix(.84, 1, ss(0, .25, t)) * mix(.70, 1, ring), (r() * 4) | 0, (b.ph / 6 * .7 + r() * .3) % 1, .05, .95, .42, 1);
  }
}
/** a plait on a string (g: 0 middle, 1 right, 2 left), tied off with a small brush below. Tells where the lower tie sits */
function braid(G, g, len, r0, r1, period, st) {
  const tip = k => k < .84 ? mix(r0, r1, k / .84) : k < .865 ? r1 * .62 : k < .93 ? r1 * (.62 + .42 * ss(.87, .92, k)) : r1 * 1.04 * (1 - .95 * ss(.93, 1, k));
  plait(G, len * st, period, tip, Math.round((g ? 1278 : 1463) * st), 7, (L, x, y, z, m, k, ao, id) => { L.p.push(x, y, 0); L.n.push(m.x, m.y, m.z); L.t.push(0, 0, 1); L.r.push(0, z / st + .02, 0); L.h.push(ao, .42 + .58 * k, id, 4 + g * .1); }); return { g, at: len * .85, r: r1 * .80 };
}
/** a plait wound into a snail behind her head */
function bun(G, O, { p: TIE, n: OUT }) {
  const X = v(1, 0, 0), Y = v().crossVectors(OUT, X).normalize(), M = TIE.clone().addScaledVector(OUT, .012), len = .40, path = d => { const k = min(1, max(0, d / len)), a = -1.2 + k * 2.35 * PI * 2, q = mix(.034, .006, k ** .9); return M.clone().addScaledVector(X, cos(a) * q * 1.06).addScaledVector(Y, sin(a) * q).addScaledVector(OUT, .002 + .020 * ss(.1, 1, k)); }, a = v(), b = v(), t = v();
  plait(G, len, .046, k => .0118 * (1 - .35 * ss(.8, 1, k)), 96, 7, (L, x, y, z, m, k, ao, id) => { const p = path(z); t.subVectors(path(z + .004), path(max(0, z - .004))).normalize(); a.copy(OUT).addScaledVector(t, -t.dot(OUT)).normalize(); b.crossVectors(a, t); p.addScaledVector(b, x).addScaledVector(a, y).sub(O); L.p.push(p.x, p.y, p.z); const n = v().addScaledVector(b, m.x).addScaledVector(a, m.y).addScaledVector(t, m.z); L.n.push(n.x, n.y, n.z); L.t.push(t.x, t.y, t.z); L.r.push(0, 0, 0); L.h.push(ao, .40 + k * .35, id, 7); });
}

// ---- hair that falls ----
/** where the strings lie at rest: x across (-2 right .. 2 left), s down */
const refOf = S => ([x, s]) => { const e = abs(x), g = x < 0 ? 1 : 2, i = floor(min(KN - 1.001, max(0, s))), at = q => S.rest[q][i].clone().lerp(S.rest[q][i + 1], min(KN - 1, max(0, s)) - i); return e > 1 ? at(g).lerp(at(g + 2), e - 1) : at(0).lerp(at(g), e); };
/** long hair down her back: a place on a half ring between the middle string and the side */
const backwards = (x, s, B = BACK, A = SIDE) => { const f = min(7.999, max(0, s)), j = floor(f), Bk = B[j].clone().lerp(B[j + 1], f - j), Sd = A[j].clone().lerp(A[j + 1], f - j), g = x < 0 ? -1 : 1, e = abs(x), sn = min(1, e), c = sqrt(1 - sn * sn), q = max(0, e - 1); return { p: v(g * (Sd.x * sn + .004 * q), mix(Sd.y, Bk.y, c), Sd.z + (Bk.z - Sd.z) * c + .012 * q), n: v(g * sn * .9, .05, -c - .25 + .5 * q).normalize() }; };
/** a stream over her head from a to the place x on the ring, then down along the strings. Below the head it lets go of the skull little by little */
function fall(a, x, hang, { low = 1.6, hug = 0, veil = 0, soft = 1.2, seg = .036, easy = 0 } = {}) {
  const e = hang(x, 0), P = over(a, e.p, 24, low, hug, veil), gap = e.p.clone().sub(P[24].p); P.forEach((q, k) => { const t = ss(.42, 1.02, k / 24); q.p.addScaledVector(gap, t); q.n.lerp(e.n, t * .8).normalize(); }); const top = even(P, KH).map(q => ({ ...q, r: [x, 0, 0] })), l = top[KH], L = top; for (let k = 1; k <= KD; k++) { const s = k / KD * 8, q = hang(x, s), t = ss(0, soft, s); q.p.lerp(l.p.clone().add(v(0, -seg * s, 0)), 1 - t); q.n.lerp(l.n, 1 - t).normalize(); L.push({ p: q.p, n: q.n, r: [x, s, 0] }); }
  for (let i = 0; i < 8 + easy * 3; i++) { const O = L.map(q => [q.p.clone(), q.n.clone()]); for (let k = KH - 5 - easy; k < KH + 6; k++) for (const j of [0, 1]) (j ? L[k].n : L[k].p).lerpVectors(O[k - 1][j], O[k + 1][j], .5).lerp(O[k][j], .4); }
  for (let k = KH - 7 - easy; k <= KH + 2; k++) { const q = onScalp(L[k].p.clone().sub(MID)), h = L[k].p.clone().sub(q.p).dot(q.n); if (h < .0010) L[k].p.addScaledVector(q.n, .0010 - h); } /* the turn is soft, but never through the skull */ return L;
}
/** hair that grows on the hairline and runs into what sweeps over it from the parting: without it the lowest lock would end like a cap. u: along the first streams, w1: how far they go */
function feathers(G, F, ref, r, full, n = 64, u1 = .012) {
  const col = tone(); for (let i = 0; i < n; i++) { const a = .015 + .66 * r() ** 1.15, d = .0010 + .0085 * r() ** 1.3, one = i % 2, len = .12 + .20 * r(), bow = r(); lay(G, F, ref, steps(a, a + len, 5), { u: u1 * r(), w: one ? k => HAIR * (.7 + .5 * k) : k => .0036 * (.6 + .4 * k), h: k => .0006 + .0046 * full * ss(0, 1, k), ao: () => .92, tone: t => col(t) * .7, root: one ? .003 : .020, thin: one ? .03 : .40, v0: one ? .05 : .10, v1: one ? .5 : .92, r, wave: (q, k) => { q.p.y -= d * (1 - ss(-.1, .75 + .2 * bow, k)); } }); }
}
/** long hair, one field of streams: dark and even below, then locks of different width, then single hairs. cut: one straight edge at the end; ends: how long each lock may be, 0..1 */
function mantle(G, F, S, r, { all = .24, lift = 0, end = 1, full = 1, wave, cut = 0, root = .026, n2 = 9, ends = .16, edge = 0, fill = 0 }) {
  const ref = refOf(S), tips = Array.from({ length: 9 }, () => [(r() - .5) * .05, r(), r() * 6]), col = tone(), wide = 1.16, hold = (t, d, h, l) => h * full * ss(-.02, .10, d) + full * (lift + .0030) * sin(PI * min(1, t) ** .80) * (.7 + .3 * l) + ss(1, 2, t) * l * .0024;
  const way1 = (u, w, t0, h, l, o) => { const cl = tips[min(8, floor(max(0, u) * 9))], t1 = 1 + end * (cut ? .97 + .03 * r() : 1 - ends * (.55 * cl[1] + .45 * r())); lay(G, F, ref, [...grid(t0, 1, 10), ...steps(1, 2, n2 + 1).slice(1).filter(t => t < t1 - .04), t1], { u, du: o.gap ? 0 : cl[0] * .5 + (r() - .5) * .02, w: (k, t) => max(w, o.gap ? .68 * F.at(min(1, u + o.gap / 2), t).p.distanceTo(F.at(max(0, u - o.gap / 2), t).p) : 0) * (.85 + .15 * ss(0, .2, k)) * (1 - (cut ? .25 : .55) * ss(.72, 1, k)), h: (k, t) => hold(t, t - t0, h, l) + ss(1, 1.9, t) * .0035 * sin(t * 3.8 + cl[2]), ao: k => o.lite * mix(.86, 1, ss(0, .12, k)), tone: col, root: o.root ?? (t0 < .012 ? root : .036), v1: cut || .95, r, wave, ...o.more }); };
  for (const [h, lite, l] of [[.0008, .74, 0], [.0021, .90, .5]]) { const n = Math.round(all / .0150); for (let i = 0; i < n; i++) way1((i + r() * .6) / n, edge && i < 2 ? .0070 : .0118, l ? .010 * r() : .004 * r(), h, l, { lite, gap: fill / n, more: edge && !i ? { thin: .55, v0: .40 } : null }); }
  for (const [u, w] of uneven(all, .0050, .0125, r)) way1(u, edge ? min(w, .004 + u * .09) : w, r() < .5 ? .010 * r() : .03 + .12 * r(), .0036 + .0012 * r(), 1, { lite: 1, more: { round: .0011 * full + .0002, bend: .42 } });
  const single = Math.round(all * 40); for (let i = 0; i < single; i++) way1(r(), .0020 + .0018 * r(), .02 + .3 * r(), .0052, 1.2, { lite: 1, root: .02, more: { thin: .34, v0: .2 } });
  if (edge) feathers(G, F, ref, r, full);
  if (full > .9) stray(G, F, ref, r, Math.round(all * 46), { b: 1.35, up: .013 });
}
/** combed straight back from the forehead */
function back(G, S, r, full, O) {
  const F = new Field(56, u => { const x = (u * 2 - 1), a = rim(.5 + x * .315).clone(); return fall(a, sign(x) * min(1.35, abs(x) * 1.35), backwards, { easy: 5, soft: 2.2 }); });
  mantle(G, F, S, r, { all: .46, full, fill: 1 }); fringe(G, F, refOf(S), r, 74, 0, 1, .15, full); wisps(G, O, r, 230, full); nape(G, r, O);
}
/** short fine hair at the nape, under what falls over it */
function nape(G, r, O) { const F = new Field(20, u => { const a = mix(-1, 1, u), z = (180 - abs(a) * 74) * D, g = a < 0 ? -1 : 1; return even(over(onScalp(way(z, line(z) + .55, g)).p, onScalp(way(min(PI, z + .06 * abs(a)), line(z) - .05, g)).p, 10, -20), KH); }); for (let l = 0; l < 2; l++) for (let i = 0; i < 16; i++) lay(G, F, () => O, steps(l * .3 * r(), .8 + .2 * r(), 5), { u: (i + r() * .8) / 16, w: k => .0105 * (1 - .3 * k), h: k => .0008 + .0008 * l, ao: () => .70, root: .010, v1: .93, c0: .05, c1: .25, r }); }
const row = L => { const c = new THREE.CatmullRomCurve3(L.map(q => v(...q))); return t => c.getPoint(min(1, max(0, t))); };
/** the parting: metres from the middle (to her left), from the hairline to the crown. The skin draws the same line (partX) */
const parting = x => { const a0 = atan2(partX(x, .05), .094), P = [onScalp(way(abs(a0), line(a0) - .015, sign(x) || 1)).p.toArray(), ...[[.018, 1.7], [-.012, 1.73], [-.040, 1.74], [-.070, 1.74], [-.098, 1.725]].map(([z, y]) => onScalp(v(partX(x, z), y, z).sub(MID)).p.toArray())]; return row(P); };
function loose(G, S, r, full, O) {
  const part = parting(S.part); for (const side of [-1, 1]) { const F = new Field(36, u => fall(part(u ** 1.15).add(v(side * .0006, 0, 0)), side * sin((1 - u) ** .95 * PI / 2), (x, s) => backwards(x, s, S.rest[0], S.rest[2]), { seg: S.seg, low: 1.2, hug: .85 * (1 - u) ** 2, easy: 3 })); mantle(G, F, S, r, { all: .23, full, lift: .0048, root: .006, edge: 1 }); }
  framing(G, S, r, 2, PARTED(part), 6.2, 15); across(G, O, r, S.part, full); temples(G, S, r, full); nape(G, r, O);
}
/** fine hair from the hairline back, under the locks that sweep over it */
function temples(G, S, r, full, from = 0, many = 1) {
  const H = new Field(56, u => { const a = rim(.5 + (u * 2 - 1) * .32), x = u * 2 - 1, b = onScalp(way(min(2.0, abs(atan2(a.x, a.z - MID.z)) + .75), .22 + .25 * (1 - abs(x)), sign(x) || 1)).p; return even(over(a, b, 16, 2), KH); }); for (const [h, l] of [[1, .5], [1.6, .62]]) for (const [a, b] of from ? [[from, 1 - from]] : [[0, .47], [.53, 1]]) fringe(G, H, () => S.rest[0][0], r, Math.round(90 * many * (b - a)), a, b, l, full * h); if (!from) wisps(G, S.rest[0][0], r, 200 * many, full, S.part);
}
/** chin length, straight, parted above her left eye. It falls beside her face, over the ears */
function bob(G, S, r, full, O) {
  const ref = refOf(S), RING = Array.from({ length: KN }, (_, s) => row([-2, -1, 0, 1, 2].map(x => ref([x, s]).toArray()))), hang = (x, s) => { const i = floor(min(KN - 1.001, s)), p = RING[i]((x + 2) / 4).lerp(RING[i + 1]((x + 2) / 4), s - i); return { p, n: v(p.x, 0, p.z + .070).normalize() }; }, part = parting(S.part);
  for (const side of [-1, 1]) { const F = new Field(36, u => fall(part(u ** 1.1).add(v(side * .0006, 0, 0)), side * 2 * (1 - u), hang, { low: 0, hug: (side < 0 ? .9 : .75) * (1 - u) ** 2, veil: .017, soft: 1.5, seg: .0108 })); mantle(G, F, S, r, { all: .24, full, lift: .0050, root: .006, cut: .80, n2: 6, edge: 1, end: side > 0 ? .97 : 1 }); }
  across(G, O, r, S.part, full);  temples(G, S, r, full); nape(G, r, O);
}
/** a stream of its own: one line of places */
const alone = L => ({ at: (u, t) => { const m = L.length - 1, x = min(m - 1e-6, max(0, t * m)), i = floor(x), a = L[i], b = L[i + 1], w = x - i; return { p: a.p.clone().lerp(b.p, w), n: a.n.clone().lerp(b.n, w).normalize(), r: a.r ? a.r.map((q, c) => mix(q, b.r[c], w)) : [0, 0, 0] }; } });
/** a lock laid on her head along places near it. h(t): how high above it */
const laid = (P, n, h) => new THREE.CatmullRomCurve3(P, false, 'centripetal').getPoints(n).map((p, k) => { const q = onScalp(p.sub(MID)); q.p.addScaledVector(q.n, h(k / n)); return q; });
/** streams that grow from the crown to all sides and a little over the hairline, as short hair does. u: round her head from the nape over the right to the front and on */
const CROWN = v(.006, 1.735, -.088), whorl = (past = .06) => new Field(72, u => { const a = rim(u), d = a.clone().sub(MID).normalize(), z = atan2(abs(d.x), d.z), e = atan2(d.y, hypot(d.x, d.z)), k = ss(1.1, 1.25, z) * ss(1.75, 1.6, z); return even(over(CROWN, onScalp(way(z, e - past * (1 - k), sign(d.x) || 1)).p, 22, -9), KH); }, 1);
/** short locks on such streams, from the hairline up like shingles. len: metres */
function shingles(G, F, O, r, { rows, len, full = 1, w = .0088, side = () => 1, h0 = .0012, flex = .15 }) {
  for (let i = 0; i < 52; i++) { const u = (i + r() * .4) / 52; lay(G, F, () => O, steps(.03, 1, 12), { u, w: k => .0055 + .0098 * sin(PI * min(1, k + .08) * .62), h: () => .0008, ao: () => .76, root: .003, v0: .1, v1: .90, c0: .12, c1: .34, r }); }
  rows.forEach(([t, h, lite], l) => { const all = .56 * sin(min(1, t + .12) * PI * .5), n = Math.round(all / (w * 1.12)); for (let i = 0; i < n; i++) { const u = (i + (l % 2) * .5 + (r() - .5) * .6) / n; if (!side(u, t)) continue; const L = len(u, t) * (.85 + .3 * r()) / .16, a = max(.02, t + (r() - .5) * .06 - L * .5), b = min(1, a + L); lay(G, F, () => O, steps(a, b, 5), { u, du: (r() - .5) * .03, w: k => w * (.8 + .2 * ss(0, .3, k)) * (1 - .55 * ss(.5, 1, k)), h: k => h0 + h * full * ss(-.1, .5, k), ao: k => lite * mix(.94, 1, k), root: .008, v0: .2, v1: .97, c0: .10, c1: .44, flex, r }); } });
}
/** a short cut: close at the sides and the nape, longer on top, the fringe swept to her left */
function pixie(G, S, r, full, O) {
  const F = whorl(.02), lock = (L, w, flex, lite, { rt = .005, thin = 0, round = 0 } = {}) => lay(G, alone(L), () => O, steps(0, 1, L.length - 1), { u: 0, w: k => w * (.75 + .25 * ss(0, .3, k)) * (1 - .65 * ss(.45, 1, k)), h: () => 0, ao: k => lite * mix(.86, 1, ss(0, .4, k)), root: rt, v0: .10, v1: .97, c0: .02, c1: mix(.42, .58, r()), flex, thin, round, bend: round ? .4 : .22, r });
  shingles(G, F, O, r, { full, rows: [[1, .0006, .90], [.92, .0009, .92], [.80, .0014, .94], [.66, .0018, .96], [.52, .0022, .97], [.40, .0026, .97], [.28, .0029, 1], [.16, .0032, 1], [.05, .0034, 1]], len: (u, t) => mix(.046, .030, t) });
  const part = row([[-.036, 1.700, .034], [-.050, 1.712, .008], [-.054, 1.720, -.035], [-.046, 1.722, -.080], [-.026, 1.712, -.120]]), mid = row([[-.004, 1.722, .034], [0, 1.738, -.006], [0, 1.742, -.045], [.002, 1.738, -.085], [.004, 1.720, -.125]]), left = row([[.060, 1.684, .018], [.072, 1.676, -.018], [.075, 1.676, -.056], [.068, 1.676, -.096], [.048, 1.676, -.138]]);
  /* each lock ends where it likes, some half way down to the ear, and lies down on the short hair with its tip */
  for (let l = 0; l < 4; l++) for (let i = 0; i < 15; i++) { const u = (i + .5 * (l % 2) + (r() - .5) * .7) / 14.5, f = -.06 + (r() - .5) * .14, H = (.0026 + .0026 * l) * full, long = r() * ss(.98, .70, u), e = left(u + f).lerp(v(.080, 1.640, left(u + f).z + (r() - .5) * .02), long * .75), w = mix(.0045, .0115, r()); lock(laid([part(u + .02).add(v(.007 * l, .002 * l, 0)), mid(u + f * .5), left(u + f * .8), e], 13, t => mix(.0008, .0014, full) + H * (.55 + .55 * ss(0, .35, u) - .45 * ss(.72, 1, u)) * ss(0, .42, t) * ss(1.05, .50, t) + .0012 * full * ss(.2, .9, t)), w, mix(.8, .25, ss(.6, 1, u)), mix(.80, 1, l / 3), { round: l > 1 ? .0010 * full + .0002 : 0 }); }
  for (let l = 0; l < 3; l++) for (let i = 0; i < 11; i++) { const u = (i + .5 * (l % 2) + (r() - .5) * .6) / 11, k = r(), e = v(mix(.074, .040, u), mix(1.632, 1.654, u) + .026 * k, mix(.008, .048, u)), w = mix(.0045, .0100, r()); lock(laid([part(-.02 + u * .42).add(v(.007 * l, .002 * l, 0)), v(mix(.004, -.020, u), mix(1.722, 1.706, u), mix(.026, .042, u)), v(mix(.046, .018, u), mix(1.698, 1.688, u), mix(.036, .050, u)), e], 12, t => mix(.0008, .0014, full) + .0003 * l + (.0030 + .0026 * l) * full * 1.1 * ss(0, .55, t) * ss(1.10, .55, t) + mix(.0010, .0014, full) * ss(.2, .9, t)), w, 1.2, mix(.84, 1, l / 2), { round: l ? .0010 * full + .0002 : 0 }); }
  for (let i = 0; i < 34; i++) { const u = r(), e = left(u + (r() - .5) * .3); e.y += .03 * r() - .02; lock(laid([part(u), mid(u), e], 7, t => .002 + (.008 + .008 * r() * 0) * full * ss(0, .5, t) * ss(1.2, .5, t)), i % 2 ? HAIR : .0020, 1.2, 1, { thin: i % 2 ? .03 : .3 }); }
  wisps(G, O, r, 130, full); if (full > .9) stray(G, F, () => O, r, 16, { a: .15, b: .9, up: .008 });
}
/** the strings of a style as one smooth ring round her head: a place x across (-2 .. 2), s down */
const ringOf = (ref, z0) => { const R = Array.from({ length: KN }, (_, s) => row([-2, -1, 0, 1, 2].map(x => ref([x, s]).toArray()))); return (x, s) => { const i = floor(min(KN - 1.001, s)), p = R[i]((x + 2) / 4).lerp(R[i + 1]((x + 2) / 4), s - i); return { p, n: v(p.x, .01, p.z + z0).normalize() }; }; };
/** locks that fall beside her face in front of the ear, on the string at x (1 or 2). from(s): three places on her head they come over; long: how many weights far */
function framing(G, S, r, x, from, long, n = 16) {
  const ref = refOf(S); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = r() - .5, thick = i % 3 === 0, far = long * (.76 + .24 * r()), hold = .0008 + .0040 * r(), L = laid(from(s, a), 8, t => .0012 + .0070 * ss(.25, 1, t)).map(q => ({ ...q, r: [s * x, 0, 0] })), e = L[8], ph = r();
    for (let k = 1; k <= 13; k++) { const d = k / 13 * far, y = d * S.seg / .036, p = ref([s * x, d]), o = ss(0, 1.2, y); p.add(v(s * (.0085 * sin(y * 1.25 + ph * .4) * ss(.2, 1.5, y) - .0030 * min(4, y) + hold), 0, a * .013 * (1 - .45 * ss(1, 4, y)) + .0060 * sin(y * .9 + ph) * ss(.5, 2, y))); p.lerp(e.p.clone().add(v(0, -.036 * y, 0)), 1 - o); L.push({ p, n: v(s, 0, .35).normalize().lerp(e.n, 1 - o).normalize(), r: [s * x, d, 0] }); }
    lay(G, alone(L), ref, steps(0, 1, 15), { u: 0, w: thick ? k => .0050 * mix(.35, 1, ss(0, .4, k)) * (1 - .60 * ss(.6, 1, k)) : i % 3 === 1 ? k => .0026 * (1 - .5 * k) : () => HAIR * 1.2, h: () => 0, ao: k => mix(.90, 1, k) * (thick ? .95 : 1), root: thick ? .045 : .010, thin: thick ? 0 : i % 3 === 1 ? .34 : .03, v0: .08, v1: i % 3 === 2 ? .55 : .96, tone: t => .16 + .84 * ss(.1, .9, t), r, bend: .35, round: thick ? .0006 : 0 }); }
}
/** where they come from: out of what is combed back to the tie, or from the parting over the temple */
const LOOSENED = (s, a) => [[19 + 12 * a, 50 - 6 * a], [24 + 7 * a, 41 - 3 * a], [36 + 6 * a, 26 - 2 * a]].map(([z, e]) => onScalp(way(z * D, e * D, s)).p), PARTED = part => (s, a) => [part(.18 + .3 * a).add(v(s * .002, 0, 0)), onScalp(way((30 + 8 * a) * D, (37 - 6 * a) * D, s)).p, onScalp(way((50 + 5 * a) * D, (15 - 4 * a) * D, s)).p];
/** short hairs that fall over the front edge of parted hair: some leave it anywhere, some cross the parting to the other side */
function across(G, O, r, x0, full, n = 30) {
  const at = (a, e) => onScalp(way(abs(a), e, a < 0 ? -1 : 1)).p, c = atan2(partX(x0, .05), .094); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, over_ = i % 4 === 0, lock = i % 5 === 1, a0 = over_ ? c - s * mix(.02, .10, r()) : c + s * mix(.03, .55, r()), e0 = line(a0) + (over_ ? mix(.04, .30, r()) : mix(.02, .10, r())), a2 = over_ ? c + s * mix(.02, .22, r()) : a0 + s * mix(.10, .32, r()), a1 = mix(a0, a2, .5), H = (.0035 + .0045 * r()) * (over_ ? .5 : 1), low = mix(.01, over_ ? .09 : .13, r() ** 1.4);
    lay(G, alone(laid([at(a0, e0), at(a1, mix(e0, line(a2) - low, .42) + .015), at(a2, line(a2) - low)], 7, t => .0030 * mix(.5, 1, full) + H * mix(.1, 1, full) * sin(PI * t) ** .7 - .0014 * t * full)), () => O, steps(0, 1, 7), { u: 0, w: lock ? k => .0024 * (1 - .55 * k) : k => HAIR * (1.15 - .5 * k), h: () => 0, ao: () => .84, root: lock ? .022 : .004, thin: lock ? .30 : .03, v0: lock ? .25 : .05, v1: lock ? .96 : .55, c0: 0, c1: .22, flex: .35, r }); }
}
/** long, parted at the side, in loose waves. Neighbours swing together, so the waves run across the hair */
function wavy(G, S, r, full, O) {
  const ref = refOf(S), hang = ringOf(ref, .060), part = parting(S.part), col = tone();
  for (const side of [-1, 1]) { const F = new Field(40, u => fall(part(u ** 1.1).add(v(side * .0006, 0, 0)), side * 2 * (1 - u), hang, { low: -1, hug: .8 * (1 - u) ** 2, veil: .017, soft: 1.4 })), rows = [];
    for (let i = 0; i < 15; i++) rows.push([(i + r() * .6) / 15, .0128, .0008, .72, .7, 0]); for (let i = 0; i < 13; i++) rows.push([(i + r()) / 13, .0110, .0028, .88, .9, 0]); for (const [u, w] of uneven(.26, .0055, .0125, r, 1.5)) rows.push([u, w, .0050 + .0014 * r(), 1, 1, 1]); for (let i = 0; i < 9; i++) rows.push([r(), .0024, .0062, 1, 1.25, 2]);
    for (const [u, w, h, lite, amp, kind] of rows) { const ph = side * 2 + u * 4.6 + (r() - .5) * .8, end = 1 + .80 + .18 * r(), A = amp * (.0066 + .0030 * r()), t0 = kind ? r() < .5 ? .008 * r() : .03 + .12 * r() : .004 * r(), up = .0080 * full;
      lay(G, F, ref, [...grid(t0, 1, 9), ...steps(1, 2, 17).slice(1).filter(t => t < end - .03), end], { u, du: (r() - .5) * .03, w: k => w * (.9 + .1 * ss(0, .2, k)) * (1 - .55 * ss(.80, 1, k)), h: () => 0, ao: k => lite * mix(.90, 1, ss(0, .1, k)), root: t0 < .012 ? .004 : .036, v0: kind === 2 ? .15 : .06, tone: col, r, bend: kind === 1 ? .42 : .26, round: kind === 1 ? .0011 * full + .0002 : 0, thin: kind === 2 ? .34 : 0,
        wave: (q, k, t) => { const y = t < 1 ? (t - 1) * 4.2 : (t - 1) * 8, g = ss(full < 1 ? -.4 : -2.4, 1.6, y), a = y * 3.05 + ph, x = v().crossVectors(q.n, v(0, 1, 0)).normalize(); q.p.addScaledVector(q.n, h * full * ss(0, .1, k) + up * sin(PI * min(1, t * .9)) + g * (A * .75 * (1 + sin(a + 1.2)) + .003)).addScaledVector(x, g * A * sin(a)); q.n.addScaledVector(v(0, 1, 0), -g * .42 * Math.cos(a + 1.2)).normalize(); } }); }
    feathers(G, F, ref, r, full, 40); }
  across(G, O, r, S.part, full); temples(G, S, r, full, 0, .6); nape(G, r, O);
}
/** full curls down to the shoulders: every lock is a ringlet of its own round a line that falls */
function curly(G, S, r, full, O) {
  const ref = refOf(S), hang = ringOf(ref, .060), part = parting(S.part), col = tone(.46);
  for (const side of [-1, 1]) { const F = new Field(40, u => fall(part(u ** 1.1).add(v(side * .0006, 0, 0)), side * 2 * (1 - u), hang, { low: -1, hug: .7 * (1 - u) ** 2, veil: .017, soft: 1.2, seg: .025 })), lift = t => .0135 * full * ss(0, .35, t) + (t > 1 ? .0135 * (1 - full) * ss(1, 1.4, t) : 0);
    for (let i = 0; i < 14; i++) { const u = .05 + .95 * (i + r() * .6) / 14, b = 1.12 + .30 * ss(.2, .7, u); lay(G, F, ref, [0, ...steps(.06, 1, 8), ...steps(1, b, 3).slice(1)], { u, w: k => .0150 * mix(.55, 1, ss(0, .3, u)), h: k => .0010 + lift(k * b) * .55, ao: () => .80, root: .004, v1: .93, tone: col, r }); }
    const lock = (u, a, b, R, w, lite, out) => { if (full < 1) { if (b < 1.2) return; a = max(a, .74 + .12 * r()); out *= .3; } /* under a hat the curls begin below its rim */ const len = (min(1, b) - min(1, a)) * .15 + (max(1, b) - max(1, a)) * .20, turn = r() < .5 ? -1 : 1, P = .026 + .009 * r(), n = max(6, Math.round(len / P * 6)), ph = r() * 6.3; lay(G, F, ref, steps(a, b, n), { u, du: (r() - .5) * .05, w: k => w * (.75 + .25 * ss(0, .2, k)) * (1 - .55 * ss(.86, 1, k)), h: () => 0, ao: k => lite * mix(.84, 1, ss(0, .25, k)), root: a < .05 ? .012 : .030, v0: .08, v1: .95, tone: t => col(t) + .08 * (r() - .5), flex: .9, r, bend: .55,
      wave: (q, k, t) => { const A = turn * k * len / P * 2 * PI + ph, g = R * ss(0, .045 / len, k) * (1 + .25 * sin(k * 5 + ph)), x = v().crossVectors(q.n, v(0, 1, 0)).normalize(), C = Math.cos(A), Q = sin(A), n0 = q.n.clone(); q.p.addScaledVector(n0, lift(t) + out + .0015 + g * (1 + C)).addScaledVector(x, g * Q); q.n.multiplyScalar(C).addScaledVector(x, Q).addScaledVector(n0, .55).normalize(); } }); };
    for (let i = 0; i < 14; i++) lock((i + r() * .7) / 13.4, .01 + .08 * r(), 1.70 + .28 * r(), .0052 + .0024 * r(), .0062, .90, 0);
    for (let i = 0; i < 4; i++) lock(.86 + .14 * (i + r()) / 4, .10 + .30 * r(), 1.74 + .22 * r(), .0074 + .0020 * r(), .0066, .97, .003 * full); /* closes the middle behind */
    for (let i = 0; i < 14; i++) lock((i + r()) / 14, .34 + .32 * r(), 1.66 + .32 * r(), .0060 + .0030 * r(), mix(.0040, .0064, r()), 1, .004 * full);
    for (let i = 0; i < 12; i++) lock((i + r()) / 12, .68 + .22 * r(), 1.58 + .34 * r(), .0066 + .0034 * r(), i % 3 ? .0052 : .0026, 1, .010);
    for (let i = 0; i < 14; i++) lock(.07 * r(), .015 + .55 * r(), .80 + .55 * r(), .0032 + .0026 * r(), i % 2 ? .0040 : .0022, 1, .0005); /* small ones along her forehead */ feathers(G, F, ref, r, full, 14); }
  across(G, O, r, S.part, full, 14); temples(G, S, r, full, 0, .35);
}
/** a few millimetres, everywhere the same: thin layers over the scalp in which every hair is a dot (hair.js, 'layers'). Kind 5.6 .. 5.9: how far behind the hairline; the third number: how high in the hair */
function stubble(G, r, O, { layers = 6, high = .0029, tips = .9 } = {}) {
  const F = whorl(.05), U = 44, M = 13; for (let l = 0; l < layers; l++) { const q = (l + 1) / layers, b = G.p.length / 3; for (let i = 0; i <= U; i++) for (let k = 0; k <= M; k++) { const t = (k / M) ** .85, e = F.at(i / U, t), x = e.p.clone().sub(O), y = x.clone().addScaledVector(e.n, .0002 + high * q); G.p.push(y.x, y.y, y.z); G.n.push(e.n.x, e.n.y, e.n.z); G.t.push(x.x, x.y, x.z); G.r.push(0, 0, 0); G.uv.push(.5, tips); G.h.push(1, .05 + .16 * q, q, 5.6 + .3 * ss(1, .84, t)); if (i && k) { const a = b + i * (M + 1) + k; G.i.push(a - 1, a - M - 1, a, a - 1, a - M - 2, a - M - 1); } } }
  wisps(G, O, r, 90, .6);
}
/** sides and nape cropped, the top long and thrown over to her left */
function undercut(G, S, r, full, O) {
  stubble(G, r, O, { layers: 5, tips: .1 }); /* tips: do the ends take the dye when only the ends are dyed */
  const part = row([[-.030, 1.694, .036], [-.047, 1.706, .012], [-.055, 1.716, -.030], [-.050, 1.720, -.078], [-.034, 1.712, -.118], [-.010, 1.700, -.140]]), mid = row([[.000, 1.712, .038], [.004, 1.738, .000], [.004, 1.744, -.045], [.004, 1.740, -.085], [.010, 1.722, -.122], [.014, 1.704, -.140]]), left = row([[.052, 1.688, .030], [.066, 1.692, -.008], [.068, 1.694, -.050], [.062, 1.692, -.092], [.046, 1.688, -.126], [.026, 1.680, -.146]]), low = row([[.074, 1.636, .012], [.083, 1.632, -.022], [.084, 1.630, -.060], [.076, 1.632, -.100], [.056, 1.636, -.136], [.030, 1.640, -.155]]);
  for (let l = 0; l < 6; l++) for (let i = 0; i < 20; i++) { const one = l === 5, top = l > 2 && !one, u = (i + .5 * (l % 2) + (r() - .5) * .7) / 19.5, f = -.05 + (r() - .5) * .10, m = min(l, 4), H = (.0036 + .0025 * m) * full, long = .35 + .65 * r(), e = left(u + f * .7).lerp(low(u + f), long * (l < 2 ? .7 : 1)); e.x += .004 * full; const ph = r() * 6, w = one ? i % 2 ? HAIR : .0022 : mix(.0060, .0125, r());
    lay(G, alone(laid([part(u + .01).add(v(.0062 * m + .008 * (r() - .5), .0012 * m, 0)), mid(u + f * .35), left(u + f * .7), e], 12, t => mix(.0008, .0012, full) + H * 1.25 * ss(-.04, .58, t) * mix(1, .50, ss(.55, 1, t)) + .0030 * full * ss(.55, .9, t) + .0010 * sin(t * 7 + ph) * full)), () => O, steps(0, 1, 11), { u: 0, w: k => w * (.8 + .2 * ss(0, .3, k)) * (1 - .60 * ss(.55, 1, k)), h: () => 0, ao: k => mix(.76, 1, m / 4) * mix(.88, 1, ss(0, .3, k)), root: m < 2 ? .030 : .040, thin: one ? i % 2 ? .03 : .3 : 0, v0: .08, v1: one && i % 2 ? .55 : .97, c0: .03, c1: mix(.62, .85, r()), flex: mix(.9, .3, ss(.7, 1, u)), r, round: top ? .0011 * full + .0002 : 0, bend: top ? .42 : .22 }); }
}
const MADE = {};
export function make(k) {
  if (MADE[k]) return MADE[k]; const G = new Locks(), r = rng(99), S = STYLE[k], full = !/[~=]$/.test(k) ? 1 : k.endsWith('=') ? .24 : ({ 'pixie~': .04, 'undercut~': .04, 'bob~': .12, 'curly~': .10, 'loose~': .18, 'slick~': .18, 'wavy~': .12 })[k.replace('long', '')] ?? .4, id = S.as || k.replace(/[~=]/, ''), O = S.rest[0][0].clone(), ties = []; G.t = []; G.d = []; G.n_ = 0;
  if (id === 'hood') combed(G, LOW, r, .4); else if (id === 'loose') loose(G, S, r, full, O); else if (id === 'bob') bob(G, S, r, full, O); else if (id === 'pixie') pixie(G, S, r, full, O); else if (id === 'slick') back(G, S, r, full, O); else if (id === 'wavy') wavy(G, S, r, full, O); else if (id === 'curly') curly(G, S, r, full, O); else if (id === 'buzz') stubble(G, r, O); else if (id === 'undercut') undercut(G, S, r, full, O); else if (id === 'plaits') { for (const [g, s] of [[1, -1], [2, 1]]) { const Q = S.rest[g][0], n = v(s * .5, -.6, -.35).normalize(); combed(G, { p: Q.clone(), n }, r, full, s); ties.push(braid(G, g, 7.94, .0128, .0080, .053, S.seg)); } across(G, O, r, 0, full, 20); }
  else { const Z = S.low ? LOW : HIGH; combed(G, Z, r, full); if (id === 'pony' || id === 'strands') tail(G, r, S.seg); if (id === 'strands') framing(G, S, r, 1, LOOSENED, 4.8); if (id === 'plait') ties.push(braid(G, 0, 7.94, .0162, .0100, .064, S.seg)); if (id === 'bun') bun(G, O, Z); }
  const g = new THREE.BufferGeometry(), A = (n, a, q) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, q)), main = G.i.length, dark = G.d.length, idx = new (G.p.length / 3 > 65535 ? Uint32Array : Uint16Array)(main + dark); idx.set(G.i); idx.set(G.d, main); A('position', G.p, 3); A('normal', G.n, 3); A('uv', G.uv, 2); A('aH', G.h, 4); A('aR', G.r, 3); A('aT', G.t, 3); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setDrawRange(0, main); g.userData.main = main; g.userData.dark = [main, dark]; return MADE[k] = { g, ties };
}
