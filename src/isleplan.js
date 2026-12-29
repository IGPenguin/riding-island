// What grows where on Coral Islet. Only places: the plants themselves are made and drawn together with those of the big island, so they cost it no drawing of their own.
import { height, isletUV, onIslet, isletOffshore, isleKind, isleCrag, fresh, fbm, noise, ISLET, SPRING, pondEdge, POND_Y } from './island.js';
import { pathAt } from './shade.js';
import { dice } from './rock.js';
const { hypot, sin, cos, sqrt, max, min, PI, atan2, abs } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** where nothing may grow: u, v, radius. The shrine and its steps, the trident, the hermit's place, the rock at the headland */
export const KEEP = [[3, 26, 5.4], [-3, 15, 2.2], [-27, 4, 2.2], [-22, -50, 5], [16, 104, 19], [10, 57, 2.6], [58, -22, 5.5]];
const taken = [], of = (x, z, r = 0) => taken.some(t => (t[0] - x) ** 2 + (t[1] - z) ** 2 < (t[2] + r) ** 2);
const slope = (x, z) => hypot(height(x + 1, z) - height(x - 1, z), height(x, z + 1) - height(x, z - 1)) / 2;
/** n spots with r metres to themselves (big: from everything else too), where like(place) says how much a plant would like it */
function sow(seed, n, r, like, { big = 0, wet = 1.6, path = .12, tries = 40 } = {}) {
  const q = dice(seed), L = []; for (let i = 0; i < n * tries && L.length < n; i++) {
    const a = q() * 2 * PI, d = 132 * sqrt(q()), x = ISLET.x + cos(a) * d, z = ISLET.z + sin(a) * d, io = isletOffshore(x, z); if (io > -5) continue; const [u, v] = isletUV(x, z), f = fresh(x, z); if (f < wet || pathAt(x, z) > path || KEEP.some(k => hypot(u - k[0], v - k[1]) < k[2] + r * .3)) continue;
    const [jungle, heath, crag] = isleKind(x, z), k = like({ u, v, x, z, inl: -io, jungle, heath, crag, f, y: height(x, z), sl: slope(x, z) }); if (!(k > q()) || L.some(p => (p.x - x) ** 2 + (p.z - z) ** 2 < r * r) || big && of(x, z, r * .45)) continue;
    if (big) taken.push([x, z, big]); L.push({ x, z, u, v, ry: q() * 6.283, d: q(), e: q(), g: q() }); } return L;
}
const beach = p => ss(8, 12, p.inl) * ss(27, 20, p.inl) * (p.y < 3 ? 1 : 0), hook = p => ss(24, 12, hypot(p.u + 46, p.v + 62)), lee = p => ss(70, 30, p.u);
const memo = {}, once = (k, f) => memo[k] ??= f();
/** palms: x, z, size, which kind, how it leans. By the beach they reach for the water */
export const islePalms = () => once('palms', () => (isle('tree'), [...sow(311, 34, 4.2, p => beach(p) * lee(p) * (p.v < 60 ? .8 : .35), { big: 1.2 }).map(p => ({ ...p, k: [0, 1, 5, 5, 0, 4][p.d * 6 | 0], sea: 1 })), ...sow(312, 92, 2.5, p => p.sl < .75 ? p.jungle : 0, { big: 1.0, tries: 90 }).map(p => ({ ...p, k: [1, 3, 3, 1, 4, 0, 4][p.d * 7 | 0] })), ...sow(313, 15, 3.6, p => hook(p) * (p.inl > 13 ? 1 : 0), { big: 1.1 }).map(p => ({ ...p, k: [0, 1, 0, 5][p.d * 4 | 0], sea: p.e < .6 ? 1 : 0 })), ...sow(314, 7, 7, p => p.crag > .1 && p.sl < .8 && p.y > 5 ? .5 : 0, { big: 1.1 }).map(p => ({ ...p, k: [4, 0, 4][p.d * 3 | 0], sea: 1 }))].map(p => ({ ...p, s: (p.k === 3 ? .8 : .85) + p.g * .38, ry: p.sea ? atan2(-(p.z - ISLET.z), p.x - ISLET.x) + (p.e - .5) * 1.5 : p.ry }))));
const T = (seed, n, r, like, o, s0, s1, more = () => ({})) => () => sow(seed, n, r, like, o).map(p => ({ x: p.x, z: p.z, ry: p.ry, s: s0 + (s1 - s0) * p.d, i: 9, ...more(p) }));
const PLAN = {
  tree: T(320, 9, 6.5, p => p.sl < .5 && p.jungle > .35 && p.jungle < .98 ? 1 : 0, { big: 2.6, wet: 4, path: .05 }, .85, 1.25, p => ({ sy: .92 + .2 * p.e, dy: -.05, c: [.14 + .07 * p.g, .1 + .25 * p.e] })),
  banana: T(321, 40, 1.6, p => p.sl < .6 ? p.jungle * .8 : 0, { big: .8 }, .45, 1.02),
  fern: T(322, 460, .8, p => p.sl < 1.3 ? max(p.jungle, p.crag * .30, hook(p) * .4) * ss(12, 20, p.inl) : 0, { path: .2 }, .75, 1.75, () => ({ dy: -.05 })),
  tuft: T(323, 420, .8, p => p.sl < 1 ? ss(14, 26, p.inl) * (.5 + .5 * p.heath) * (1 - p.jungle * .6) * ss(.38, .55, fbm(p.x * .06 + 3, p.z * .06)) : 0, {}, .6, 1.45, () => ({ dy: -.04 })),
  dune: T(324, 260, 1.0, p => ss(7.5, 12, p.inl) * ss(34, 22, p.inl) * ss(.40, .55, noise(p.x * .07, p.z * .07)) * (.35 + .65 * ss(10, 60, p.u)), {}, .7, 1.35, () => ({ dy: -.05 })),
  flower: T(325, 260, .55, p => p.sl < .7 ? max(p.heath, .25) * ss(16, 24, p.inl) * ss(.50, .60, fbm(p.x * .08 + 40, p.z * .08)) : 0, {}, .65, 1.1, p => ({ c: ['#ff5d73', '#ffd7e2', '#fff3d0', '#ffb03a', '#b58cf0'][(noise(p.x * .06 + 9, p.z * .06) * 1.25 + p.e * .25) * 4.9 % 5 | 0] })),
  drift: T(326, 300, 1.0, p => p.sl < .7 ? p.heath * ss(16, 24, p.inl) * ss(.45, .58, fbm(p.x * .06 + 11, p.z * .06)) : 0, {}, .9, 1.6, p => ({ c: ['#fff6dc', '#b892f2', '#ffe1ea', '#ff8fbd'][noise(p.x * .04 + 9, p.z * .04) * 3.9 | 0] })),
  bush: T(331, 64, 1.9, p => p.sl < .7 ? max(p.jungle * .6, hook(p) * .7, p.heath * .25) * ss(13, 20, p.inl) : 0, { big: .8 }, .75, 1.45, p => ({ k: p.e * 4 | 0 })),
  leaf: T(332, 190, 1.0, p => p.sl < .8 ? p.jungle : 0, { path: .2 }, .6, 1.25, p => ({ k: p.e * 2 | 0 })),
  divi: T(333, 11, 7, p => p.sl < .5 && p.u > 34 && p.inl > 11 && p.inl < 50 ? .8 : 0, { big: 1.4 }, .75, 1.2),
  scrub: T(334, 120, 1.4, p => p.sl < 1.1 ? max(ss(24, 60, p.u) * .5, p.crag * .5) * ss(11, 17, p.inl) : 0, {}, .6, 1.5, p => ({ dy: -.06, c: [.09 + .08 * p.e, .12 + .22 * p.g] })),
  bugloss: T(335, 11, 3, p => p.crag > .08 && p.y > 4 && p.sl < 1 ? .8 : 0, { wet: 6 }, .62, 1.05, () => ({ dy: -.05 })),
  mushroom: T(336, 15, 3, p => p.jungle > .5 && p.sl < .5 ? 1 : 0, { wet: 1.8, path: .3 }, 1.0, 1.9),
  rock: T(337, 44, 3, p => p.sl < 1.4 ? max(p.crag * .7, ss(6, 0, abs(p.f - 2)) * .5, ss(12, 6, p.inl) * ss(.55, .65, noise(p.x * .05 + 2, p.z * .05)) * .6) : 0, { big: .9, wet: .3 }, .45, 2.1),
  agave: T(338, 26, 1.8, p => p.crag > .15 && p.sl < .9 ? .7 : 0, {}, .7, 1.4, () => ({ dy: -.03 })),
};
export const isle = k => once(k, PLAN[k]);
/** round the edge of the spring: at a share of the way round, d metres from the bank */
const rim = (a, d) => { const r = SPRING.k * pondEdge(a + SPRING.turn) + d; return [SPRING.x + cos(a) * r, SPRING.z + sin(a) * r]; };
export const isleReeds = () => once('reeds', () => { const q = dice(341); return Array.from({ length: 34 }, () => { const a = (q() < .6 ? .5 + q() * 1.5 : 3.4 + q() * 1.3), [x, z] = rim(a, q.r(-1.3, .5)); return { x, z, s: q.r(.62, .95), reed: 1 }; }); });
export const isleLilies = () => once('lilies', () => { const q = dice(342), L = [], F = []; for (let i = 0; i < 90; i++) { const a = [2.6, 5.2, .3][i % 3] + q.r(-.5, .5), [x, z] = rim(a, q.r(-6, -1.8)); if (L.some(p => hypot(p.x - x, p.z - z) < .62)) continue; const p = { x, z, y: POND_Y + .025, s: q.r(.6, 1.2), ry: q() * 6.28 }; L.push(p); if (q() < .30) F.push({ ...p, x: x + .2, y: POND_Y + .03, s: q.r(1, 1.4) }); } return [L, F]; });
