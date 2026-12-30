// What her boots stand in: the plain leather ring of the saddle, a peg on two ropes, a leather hood over the toes, a carved wooden block.
// All hang from (0, 0, 0) and have their tread at y = -.50, so that a boot fits each of them. x: away from the horse, z: forwards.
import { Sheets, ringOn } from './tack.js';
const { sin, cos, min, max, abs, PI, hypot } = Math, TAU = PI * 2, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, sh = (c, k, s = 1) => [c[0] * k, c[1] * k, c[2] * k, s];
/** the flank is close: everything towards the horse is slimmer */
const INNER = .80, LEA = [.115, .048, .021], DARK = [.055, .026, .013], MET = [.52, .49, .44], CREAM = [.50, .42, .30, 0], ROPE = [.40, .29, .155], WOOD = [.150, .085, .042], PALE = [.27, .175, .098], BARK = [.24, .165, .100];
/** what they are worth in the saddle: the same words as for what she wears. fall: how much a fall hurts */
export const TREADS = { 1: { seat: -.06, fall: .6 }, 2: { seat: .06, def: .04, leap: -.06 }, 3: { bow: .06, charm: .06, leap: -.06 } };
/** wood: long dark lines that wander a little. a: across, b: along */
const grain = (c, a, b, k) => { const q = a * 9 + .8 * sin(b * 7) + .3 * sin(b * 23 + a * 3), l = .5 + .5 * sin(q), f = .5 + .5 * sin(q * 2.7 + 1.3); return sh(c, k * (.58 + .42 * l + .22 * f * f), 0); };
/** a strap from the saddle down to y, folded: outside and inside */
const strap = (S, w0, y1) => { for (const [o, k] of [[1, 1.3], [-1, .8]]) S.add(4, 14, (u, v) => { const x = (u * 2 - 1) * o; return [(o > 0 ? .005 : -.001) + .008 * sin(v * PI) - .004 * x * x, -.02 - v * (y1 - .02), x * w0]; }, u => sh(LEA, abs(u * 2 - 1) > .7 ? k * .55 : k)); };
/** a round bar along a line of points. r(v), col(v, u) */
const bar = (S, L, r, col, n = 9) => { const at = v => { const k = min(L.length - 1.0001, v * (L.length - 1)), i = k | 0, t = k - i; return [0, 1, 2].map(j => L[i][j] + (L[i + 1][j] - L[i][j]) * t); }; S.add(n, (L.length - 1) * 5, (u, v) => { const p = at(v), a = at(max(0, v - .02)), b = at(min(1, v + .02)), d = [0, 1, 2].map(j => b[j] - a[j]), l = hypot(...d) || 1; for (const j of [0, 1, 2]) d[j] /= l; const e = abs(d[2]) < .9 ? [d[1], -d[0], 0] : [0, d[2], -d[1]], m = hypot(...e) || 1, f = e.map(q => q / m), g = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]], w = u * TAU, R = r(v); return [0, 1, 2].map(j => p[j] + (f[j] * cos(w) + g[j] * sin(w)) * R); }, (u, v) => col(v, u), true); };
/** two ropes and a peg: cut in an evening, and a boot is out of it at once */
function pegs() {
  const S = new Sheets(); strap(S, .013, .345); const twist = (v, u) => sh(ROPE, .62 + .55 * (.5 + .5 * sin(v * 95 + u * TAU)), 0);
  bar(S, [[.004, -.330, 0], [.004, -.352, 0]], () => .0125, () => sh(DARK, 1.3)); for (const e of [-1, 1]) bar(S, [[.004, -.345, 0], [e * .028, -.364, 0], [e * (e > 0 ? .054 : .042), -.394, 0], [e * (e > 0 ? .060 : .046), -.440, 0], [e * .060, -.503, 0]], () => .0052, twist, 7);
  bar(S, [[-.070, -.509, 0], [-.04, -.509, 0], [0, -.509, 0], [.045, -.509, 0], [.088, -.509, 0]], v => { const x = abs(v * 2 - 1); return (.0118 + .0016 * sin(v * 19)) * (x > .97 ? .55 : 1) ; }, (v, u) => grain(BARK, u * 3 + v * .3, v, 1), 14);
  for (const e of [-1, 1]) bar(S, [[e * .0555, -.509, 0], [e * .0645, -.509, 0]], () => .0158, twist, 9); return S.geo();
}
/** the ring of the saddle with a hood of thick hide: thorns, rain and cold stay outside, and a boot can never slip through */
export function hood() {
  const S = ringOn(new Sheets()), Z = .150, W = q => .069 * (1 - .50 * q ** 3.2), UP = q => -.404 - .030 * q * q, LOW = q => -.519 + .012 * q ** 3, at = (a, q, o = 0) => { /* a: 0 inside edge, over the toes, 1 outside edge */ const w = W(q) + o, t = a * PI, c = cos(t), s = sin(t), k = (abs(c) ** 3 + abs(s) ** 3) ** (-1 / 3); return [.004 - c * k * w * (c > 0 ? INNER : 1), LOW(q) + (UP(q) + o - LOW(q)) * min(1, s * k * 1.0), -.012 + q * Z + o * q]; };
  const nose = (a, v, o) => { const e = at(a, 1, o), k = v; return [.004 + (e[0] - .004) * (1 - k), e[1] + (-.478 - e[1]) * k, e[2] + .016 * (1 - (1 - k) ** 2)]; };
  for (const o of [0, -.0042]) { const c = o ? sh(DARK, 1.1) : null; S.add(26, 14, (u, v) => at(u, v, o), (u, v) => c || sh(LEA, (v < .07 || u < .03 || u > .97 ? .55 : 1.30 + .35 * sin(u * PI)) * (.92 + .12 * sin(u * 17 + v * 9)))); S.add(26, 6, (u, v) => nose(u, v, o), (u, v) => c || sh(LEA, 1.45 - .35 * v)); }
  S.add(26, 1, (u, v) => at(u, 0, -.0042 * v), sh(DARK, .8));
  for (let k = 0; k < 30; k++) { const a = .05 + k / 29 * .90, p = at(a, .125, .0012), n = at(a + .012, .125, .0012); S.add(1, 1, (u, v) => [p[0] + (n[0] - p[0]) * u, p[1] + (n[1] - p[1]) * u, p[2] + (v - .5) * .0032], CREAM); }
  S.add(18, 4, (u, v) => { const w = u * TAU, r = .0150 * v, b = at(.80, .52, .0016 + .0042 * (1 - v * v)); return [b[0] - sin(w) * r * .28, b[1] + sin(w) * r, b[2] + cos(w) * r]; }, (u, v) => sh([.58, .44, .16], v > .82 ? .7 : .85 + .4 * cos(u * TAU * 4) * v, 2), true);
  return S.geo();
}
/** an arch cut from one block, broad to stand on, with a rose on the outside and a braid round its edge */
function carved() {
  const S = new Sheets(); strap(S, .017, .375); const T = v => { const a = v * TAU, c = cos(a), s = sin(a), up = c > 0, k = up ? 1 : (abs(s) ** 6 + abs(c) ** 6) ** (-1 / 6); return [s * k * (s > 0 ? .073 : .043 + .016 * ss(-.455, -.50, up ? 0 : -.446 + c * k * .066)), up ? -.446 + c * .066 : -.446 + c * k * .066, up ? 0 : ss(0, -.6, c)]; }; // the middle line of the wood, seen from in front
  S.add(26, 72, (u, v) => { const [x, y, low] = T(v), [x1, y1] = T(v + .004), [x0, y0] = T(v - .004), l = hypot(x1 - x0, y1 - y0) || 1, nx = (y0 - y1) / l, ny = (x1 - x0) / l, w = u * TAU, c = cos(w), s = sin(w), k = (abs(c) ** 5 + abs(s) ** 5) ** -.2, th = .0105 * (x < -.03 ? .62 : 1), zz = .024 + .022 * ss(-.40, -.49, y), d = c * k * th, braid = abs(s * k) > .90 ? .0016 * sin(v * TAU * 22 + (s > 0 ? 0 : PI)) : 0; return [x + nx * (d + braid), y + ny * (d + braid), s * k * zz]; },
    (u, v) => { const w = u * TAU, e = abs(sin(w)) > .90; return e ? sh(PALE, .55 + .75 * max(0, sin(v * TAU * 22)), 0) : grain(WOOD, sin(w) * .8, v * 3, 1.25); }, true);
  S.add(48, 9, (u, v) => { const e = 1, a = u * TAU, p = abs(cos(a * 3)), r = v * .0215, hi = .0060 * (v < .24 ? .8 + .3 * cos(v / .24 * PI / 2) : ss(1, .84, v) * (.30 + .85 * p * sin((v - .2) / .8 * PI))); return [e * (.0835 + hi), -.452 + sin(a) * r * 1.05, cos(a) * r]; }, (u, v) => { const p = abs(cos(u * TAU * 3)); return sh(v < .24 ? PALE : WOOD, v < .24 ? 1.15 : .55 + 1.15 * p * ss(1, .8, v), 0); }, true);
  bar(S, [[.004, -.362, 0], [.004, -.392, 0]], () => .0085, () => [...MET, 2]); S.add(10, 3, (u, v) => { const a = u * TAU; return [.004 + cos(a) * .019, -.385 + sin(a) * .0135, (v - .5) * .022]; }, sh(MET, .8, 2), true); return S.geo();
}
const MADE = {};
/** the shape of one kind; 0 is the ring the saddle came with */
export const treadShape = (k, ring) => k ? MADE[k] ??= [0, pegs, hood, carved][k]() : ring;
