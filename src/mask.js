// An old spirit's face, cut from one piece of wood: long, two holes for eyes, a grin with too many teeth. She wears it (trim.js), and so did somebody before her (maskfind.js).
// Written in her head's frame as she was modelled: x to her left, z ahead, her eyes at y = 1.622, the tip of her nose at z = .076.
import * as THREE from 'three';
const V = THREE.Vector3, { min, max, abs, sin, cos, sqrt, hypot, exp, PI } = Math, v = (x = 0, y = 0, z = 0) => new V(x, y, z), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const WOOD = 8, PLAIN = 10, SHELL = 9, LOW = 1.478, TOP = 1.798, EYE = [.0345, 1.625], HOLE = .0185, bell = (x, w) => exp(-((x / w) ** 2)), wob = (x, y) => sin(x * 61 + y * 23) * .5 + sin(x * 137 - y * 91 + 2) * .3 + sin(y * 173 + x * 29) * .2;
const dice = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** half as wide as this, that high up */
const wide = y => { const t = (y - LOW) / (TOP - LOW); return .0930 * min(1, sqrt(max(0, 1 - max(0, 1 - t / .255) ** 2.2))) * mix(.70, 1, ss(0, .36, t)) * mix(1, 1.10, ss(.45, .80, t)) * (1 - .10 * ss(.86, 1, t)); };
/** the top edge is cut into five sharp points like flames, the tallest in the middle. e: across, -1..1. how high it is there */
const flame = e => { const q = e * 2.5 + .5, f = q - Math.floor(q), k = 1 - abs(2 * f - 1); return .068 * (1 - .30 * e * e) * k ** 1.55; };
/** the grin: how far a place is below its upper lip and above the lower one */
const lip = x => 1.5400 + 5.2 * x * x, jaw = x => 1.5130 + 11.5 * x * x, GRIN = .0600;
const plain_ = (x, y) => .0900 - 8.2 * x * x - (y > 1.70 ? .0040 + .16 * (y - 1.70) + .10 * (y - 1.70) ** 2 : .55 * (y - 1.615) ** 2);
/** how far the wood stands out there, carving and all */
export function face(x, y) {
  const ax = abs(x), n = ss(1.655, 1.575, y) * ss(1.5640, 1.5700, y), brow = y - (1.6560 + .30 * ax - 2.4 * ax * ax), cheek = hypot((ax - .050) / .024, (y - 1.580) / .020);
  let d = .0200 * bell(x, .0068 + .0085 * n) * (.45 + .55 * n) * ss(1.5640, 1.5700, y) * ss(1.700, 1.655, y); d += .0085 * bell(brow, .0085) * ss(.080, .062, ax) + .0060 * exp(-(cheek ** 2)) + .0035 * bell(x, .0045) * ss(1.690, 1.715, y);
  d -= .0060 * ss(1.35, .95, hypot(ax - EYE[0], y - EYE[1]) / HOLE);  const m = min(lip(x) - y, y - jaw(x)); d -= .0085 * ss(0, .0035, m); d += .0032 * bell(m + .0040, .0040) * ss(GRIN + .012, GRIN, ax); d += ss(1.706, 1.716, y) * ss(1.808, 1.796, y) * (.0045 * bell(x, .0060) + .0034 * [1.720, 1.741, 1.762].reduce((a, h) => a + bell(y - h - ax * .55, .0045), 0) * ss(.066, .056, ax)); return plain_(x, y) + d + .0006 * wob(x, y);
}
const AGED = lin('#6b4a2e'), DEEP = lin('#1a100a'), CHALK = lin('#cfc4a8'), RUST = lin('#8f3320'), OCHRE = lin('#b98231'), SEA = lin('#2f6a66');
/** wood where the paint has gone, and what is left of the paint */
function colour(x, y) {
  const ax = abs(x), k = .82 + .20 * wob(x * 1.7, y * .6); let c = AGED.map(q => q * k); const put = (p, a) => { const w = a * ss(-.62, -.18, wob(x * 2.3 + 4, y * 2.1)); c = c.map((q, i) => mix(q, p[i] * (.86 + .14 * k), w)); };
  put(RUST, ss(.0150, .0120, ax) * ss(1.672, 1.680, y)); for (const s of [.030, .049]) put(CHALK, ss(.0055, .0035, abs(ax - s - (y - 1.70) * .12)) * ss(1.690, 1.698, y) * ss(1.722, 1.714, y)); for (const [h, q] of [[1.720, OCHRE], [1.741, CHALK], [1.762, SEA]]) put(q, ss(.0065, .0045, abs(y - h - ax * .55)) * ss(.066, .058, ax)); put(OCHRE, ss(.0095, .0070, abs(y - (1.6560 + .30 * ax - 2.4 * ax * ax))) * ss(.080, .074, ax));
  put(CHALK, ss(.0370, .0345, hypot(ax - EYE[0], y - EYE[1])) * ss(1.652, 1.646, y)); for (const [a, b, p] of [[1.600, .006, SEA], [1.5865, .0045, CHALK], [1.574, .0045, RUST]]) put(p, ss(b, b - .002, abs(y - a - (ax - .05) * .35)) * ss(.034, .038, ax)); put(OCHRE, ss(1.816, 1.824, y) * ss(1.840, 1.833, y)); put(RUST, ss(1.836, 1.843, y)); put(RUST, ss(1.5000, 1.4950, y)); put(SEA, ss(.0036, .0020, abs(y - 1.5030)) * ss(.044, .040, ax));
  const m = min(lip(x) - y, y - jaw(x)), hole = max(ss(1.25, 1.02, hypot(ax - EYE[0], y - EYE[1]) / HOLE) * .8, ss(.0005, .0030, m)); return [...c.map((q, i) => mix(q, DEEP[i], hole)), WOOD];
}
/** K: a Kit (dress.js), wt: which bones carry it, tube: from trim.js */
export function carve(K, wt, tube) {
  const NU = 60, NB = 98, NV = 112, T = .0075, i0 = K.i.length; K.sheet(NU + 2, NV + 2, (u, t) => { const I = Math.round(u * (NU + 2)) - 1, J = Math.round(t * (NV + 2)) - 1, i = min(NU, max(0, I)), j = min(NV, max(0, J)), e = i / NU * 2 - 1, y0 = mix(LOW, TOP, min(1, j / NB)), up = max(0, j - NB) / (NV - NB), y = y0 + flame(e) * up, x = e * wide(y0) + .0085 * sin(up * 3.6) * flame(e) / .068 * (e < -.1 ? -1 : 1), rim = I !== i || J !== j; return [x * (rim ? .975 : 1), y, face(x, y) - (rim ? T : 0) - .012 * up * up]; }, (u, t, p) => { const c = colour(p[0], p[1]); return c; }, wt);
  /* two real holes, cut through: she looks out of them, or a skull does. A wall as deep as the wood, and a worn edge */
  { const I = K.i.splice(i0), at = (i, k) => K.p[i * 3 + k]; for (let i = 0; i < I.length; i += 3) { const t = I.slice(i, i + 3), x = abs(t.reduce((a, q) => a + at(q, 0), 0) / 3), y = t.reduce((a, q) => a + at(q, 1), 0) / 3; if (hypot(x - EYE[0], y - EYE[1]) > HOLE) K.i.push(...t); } }
  for (const s of [-1, 1]) { const rim = (a, r, z = 0) => { const x = s * EYE[0] + cos(a) * r, y = EYE[1] + sin(a) * r; return [x, y, face(x, y) - z]; }; K.sheet(36, 1, (u, t) => rim(u * 2 * PI, HOLE + .0012, t * (T + .004)), [...DEEP, WOOD], wt, true); tube(K, Array.from({ length: 37 }, (_, i) => v(...rim(i / 36 * 2 * PI, HOLE + .0014))), t => .0031 + .0004 * sin(t * 40), [...lin('#3a2413'), WOOD], wt, 6); }
  const rnd = dice(913), pegs = (n, up) => { for (let i = 0; i < n; i++) { if (up ? i === 6 : i === 2) continue; /* two are gone */ const x = ((i + .5) / n * 2 - 1) * (up ? .0500 : .0400), w = (up ? .0500 : .0400) / n * .84, from = up ? lip(x) : jaw(x), gap = lip(x) - jaw(x), l = min(.0125, gap * .52) * (.86 + .24 * rnd()), z = face(x, (lip(x) + jaw(x)) / 2), c = lin(['#d9caa0', '#c9b88c', '#e0d4b2'][i % 3]); K.sheet(8, 4, (u, t) => { const a = u * 2 * PI, k = [1, 1, .92, .62, 0][Math.round(t * 4)], q = l * [0, .4, .78, .96, 1][Math.round(t * 4)]; return [x + cos(a) * w * k, from + (up ? -q : q) + (up ? .0012 : -.0012), z + .0030 + sin(a) * .0034 * k]; }, (u, t) => [...c.map(q => q * (.72 + .28 * t)), SHELL], wt, true); } }; pegs(9, 1); pegs(7, 0);
  /* a tuft of raffia behind the points */
  for (let i = 0; i < 46; i++) { const e = (i + .5) / 46 * 2 - 1, row = i % 2, x = e * .043, y = TOP - .010 - .012 * e * e, z = face(x, y) - .011 - row * .005, a = e * .95 + (rnd() - .5) * .30, l = (.046 + .030 * (1 - e * e)) * (.72 + .5 * rnd()), back = -.25 - .35 * rnd(), bow = (rnd() - .5) * .5 + e * .5, w = .0019 + .0013 * rnd(), c = lin(['#c9ad6a', '#a98b4c', '#dcc689', '#8f7440'][i % 4]); K.sheet(1, 6, (u, t) => { const q = a + bow * t * t; return [x + sin(q) * l * t + (u - .5) * 2 * w * (1 - .75 * t), y + cos(q) * l * t * (1 - .18 * t), z + back * l * t * t + .004 * t]; }, (u, t) => [...c.map(k => k * (.55 + .5 * t)), PLAIN], wt); }
}
/** where the cord comes out behind the wood, on either side */
export const EAR = s => { const y = 1.640, x = s * (wide(y) - .004); return v(x, y, face(x, y) - .006); };
