// Shape of the island and motion of the sea. The same formulas exist in JS (gameplay)
// and GLSL (ocean + wet sand), so hooves splash exactly where you see water.
import * as THREE from 'three';

export const POND_Y = 2.15;
/** The island grew twice. Old fixed places are written where they stood at first; `wide` says where that is now, `grow` only what the last time did.
 * Around each landmark the ground moved in one piece. */
export const WIDE = 1.82; const R = [[28, 2, .6], [18, 3, 2.1], [9, 5, 4], [4, 9, 1]];
/** the long cape at the far end, away from Wreck Beach: direction, how far it reaches out, how wide it is */
export const CAPE = { a: 3.05, A: 214, w: .22 };
const coast = (a, k, A) => { const d = Math.atan2(Math.sin(a - CAPE.a), Math.cos(a - CAPE.a)) / CAPE.w; let r = 290; for (let i = 0; i < R.length; i++) { const q = R[i]; r += q[0] * Math.sin(q[1] * a + q[2]); } return r * k + A * Math.exp(-d * d); };
/** the coast as it was before the island grew: old saves know no other */
export const shoreWas = a => coast(a, 1, 150);
/** the coast between the two times it grew */
export const shoreMid = a => coast(a, 1.4, 190);
export const shoreR = a => coast(a, WIDE, CAPE.A); // asked thousands of times a frame: nothing here may leave garbage
const ANCHOR = [[-109, 25.5, 28, 48, 8, 51.5], [-153, -10, 20, 40], [389 * Math.cos(3.05), 389 * Math.sin(3.05), 42, 75], [178, -108, 42, 75], [108, 4, 34, 56]];
const wideMid = (() => {
  const push = (x, z) => { const r = Math.hypot(x, z) || 1, a = Math.atan2(z, x), o = coast(a, 1, 150), k = Math.min(1, Math.max(0, (r - 92) / (o - 137))) * (shoreMid(a) - o) / r; return [x * k, z * k]; }, A = ANCHOR.map(([x, z, i, o, dx, dz]) => [x, z, i, o, dx === undefined ? push(x, z) : [dx, dz]]);
  return (x, z) => { let [a, b] = push(x, z); for (const [X, Z, i, o, d] of A) { const t = Math.min(1, Math.max(0, (o - Math.hypot(x - X, z - Z)) / (o - i))), w = t * t * (3 - 2 * t); a += (d[0] - a) * w; b += (d[1] - b) * w; } return [+(x + a).toFixed(1), +(z + b).toFixed(1)]; };
})();
/** the volcano: height over the plain, foot, rim, and how much higher his top stands than it used to. Inside TOP nothing changed but the height */
export const CONE = { H: 134, R: 184, rim: 12.5, floor: 11 }, LIFT = 77.5; const TOP = 27, FOOT = 92, PULL = (CONE.R - TOP) / (FOOT - TOP);
/** metres from the middle, the way they were counted on the smaller volcano: his gullies still wind by that count */
export const near0 = r => r < TOP ? r : TOP + (r - TOP) / PULL;
export const GLSL_NEAR0 = `float near0(float r){return r<${TOP}.?r:${TOP}.+(r-${TOP}.)/${PULL.toFixed(5)};}`;
/** x, z, radius that moves in one piece, radius where that has faded: Lookout, home, cave, temple, lagoon, oasis, stones */
const HOLD = [[-184, -144, 104, 168], [-111, 73, 26, 60], [-188, -12, 28, 56], [-540, 50, 40, 90], [252, -153, 48, 92], [119, 4, 36, 62], [25, -241, 24, 60]];
export const grow = (() => {
  const push = (x, z) => { const r = Math.hypot(x, z) || 1, a = Math.atan2(z, x), o = shoreMid(a), e = CONE.R - FOOT, d = r < TOP ? 0 : r < FOOT ? (r - TOP) * (PULL - 1) : e + (shoreR(a) - o - e) * Math.min(1, (r - FOOT) / (o - 45 - FOOT)); return [x / r * d, z / r * d]; }, A = HOLD.map(([x, z, i, o]) => [x, z, i, o, push(x, z)]);
  return (x, z) => { let [a, b] = push(x, z); for (const [X, Z, i, o, d] of A) { const t = Math.min(1, Math.max(0, (o - Math.hypot(x - X, z - Z)) / (o - i))), w = t * t * (3 - 2 * t); a += (d[0] - a) * w; b += (d[1] - b) * w; } return [+(x + a).toFixed(1), +(z + b).toFixed(1)]; };
})();
export const wide = (x, z) => grow(...wideMid(x, z));
const put = (o, x, z) => { [o.x, o.z] = wide(x, z).map(Math.round); return o; };
export const TEMPLE = put({ y: 5.2, r0: 16, r1: 38 }, 389 * Math.cos(3.05), 389 * Math.sin(3.05));
/** Coral Islet: a second island across a strait off the northeast shore. Its own directions: u away from the big island, v to the right as one looks at it from there */
export const ISLET = (() => {
  const a = -.80, r = 640, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [u * c - v * s, u * s + v * c], [px, pz] = at(-16, -6), [sx, sz] = at(3, 26);
  return { a, r, c, s, x: Math.round(c * r), z: Math.round(s * r), rad: 97, pool: { dx: px, dz: pz, r: 8, y: POND_Y, k: .43, turn: .8 }, crag: { dx: sx, dz: sz, y: 6.4 } };
})();
/** where a spot of the islet (u, v) is on the island's own map, and back */
export const onIslet = (u, v) => [ISLET.x + u * ISLET.c - v * ISLET.s, ISLET.z + u * ISLET.s + v * ISLET.c];
export const isletUV = (x, z) => { const X = x - ISLET.x, Z = z - ISLET.z; return [X * ISLET.c + Z * ISLET.s, Z * ISLET.c - X * ISLET.s]; };
/** its coast: slow waves [how much, how often, from where], then capes and bays [how much, direction, width]: the headland under the crag, the point and the hook that hold the lagoon, the lagoon */
const IC = [[7, 2, 2.6], [4, 3, .7], [2.2, 5, 1.9], [1.1, 9, 0]], IG = [[24, 1.42, .26], [17, -2.25, .24], [15, -.80, .26], [-30, -1.52, .33]];
export const isletShoreR = a => { const p = a - ISLET.a; let r = ISLET.rad; for (let i = 0; i < 4; i++) r += IC[i][0] * Math.sin(IC[i][1] * p + IC[i][2]); for (let i = 0; i < 4; i++) { const d = Math.atan2(Math.sin(p - IG[i][1]), Math.cos(p - IG[i][1])) / IG[i][2]; r += IG[i][0] * Math.exp(-d * d); } return r; };
export const isletOffshore = (x, z) => { const dx = x - ISLET.x, dz = z - ISLET.z; return Math.hypot(dx, dz) - isletShoreR(Math.atan2(dz, dx)); };
const main = (x, z) => Math.hypot(x, z) - shoreR(Math.atan2(z, x)), isleNear = (x, z, r = 190) => x > ISLET.x - r && x < ISLET.x + r && z > ISLET.z - r && z < ISLET.z + r;
let both = false;
/** while the big island is being planted it is alone in the sea, so every plant stands where it always stood; from then on both count */
export const twoIslands = () => { both = true; };
/** metres from the waterline: positive = out to sea, negative = inland */
export const offshore = (x, z) => { const s = main(x, z); return both && s > 0 && isleNear(x, z) ? Math.min(s, isletOffshore(x, z)) : s; };
export const anyOffshore = (x, z) => { const s = main(x, z); return s > 0 && isleNear(x, z) ? Math.min(s, isletOffshore(x, z)) : s; };
/** the water one can swim across: between the two shores, and all round the islet */
export const inStrait = (x, z) => { if (!isleNear(x, z, 260)) return false; const io = isletOffshore(x, z); return io < 17 || io + main(x, z) < 92; };
/** the reef off Wreck Beach (reef.js): a bowl in the sandy shelf, deep enough to dive. Middle and reach */
export const REEF = (() => { const a = .475, r = shoreR(a) + 38; return { x: Math.cos(a) * r, z: Math.sin(a) * r, r: 32 }; })();
const bowl = (x, z, b) => { const X = x - REEF.x, Z = z - REEF.z, d = X * X + Z * Z; if (d > REEF.r * REEF.r) return b; const k = ss(1, .52, Math.sqrt(d) / REEF.r); return b + (-6.2 + 1.5 * noise(x * .10 + 3, z * .10 + 8) - b) * k; };

const fr = x => x - Math.floor(x);
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, y) => fr(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
export const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 9, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 5) * .17;
export const smooth = ss;
export const pondEdge = a => 25 + 4 * Math.sin(2 * a + 1) + 2.2 * Math.sin(3 * a + 4) + Math.sin(7 * a);
/** three fresh waters: the oasis at the foot of the volcano, a lagoon in the marsh, the spring on the islet. Distance to the nearest bank, negative = in the water */
export const LAGOON = put({ k: 1.45, turn: 1.9 }, 178, -108), OASIS = put({ k: 1, turn: 0 }, 108, 4), SPRING = { k: ISLET.pool.k, turn: ISLET.pool.turn, x: ISLET.x + ISLET.pool.dx, z: ISLET.z + ISLET.pool.dz };
const bankOf = (q, x, z) => { const X = x - q.x, Z = z - q.z; return Math.hypot(X, Z) - q.k * pondEdge(Math.atan2(Z, X) + q.turn); };
/** water that springs up later: (x, z) gives the metres to its edge, below 0 in it, like fresh() */
let sprung = null; export const well = f => { sprung = f; };
export const fresh = (x, z) => sprung ? Math.min(still(x, z), sprung(x, z)) : still(x, z);
const still = (x, z) => { const d = Math.min(bankOf(OASIS, x, z), bankOf(LAGOON, x, z)); return isleNear(x, z) ? Math.min(d, bankOf(SPRING, x, z)) : d; };

// ---- the lie of the land -----------------------------------------------------
/** places with a character of their own: centre and reach in metres */
export const PLACES = [
  { id: 'high', name: 'The Lookout', x: -138, z: -108, r: 150 }, { id: 'dune', name: 'The Dunes', x: -165, z: 365, r: 150, now: 1 }, { id: 'meadow', name: 'Flower Meadow', x: 62, z: 168, r: 152 },
  { id: 'jungle', name: 'The Deep Green', x: 12, z: -176, r: 154 }, { id: 'marsh', name: 'Heron Lagoon', x: 178, z: -108, r: 98 }, { id: 'oasis', name: 'The Oasis', x: 108, z: 4, r: 58 }, { id: 'volcano', name: 'Volcano', x: 0, z: 0, r: 168 }, { id: 'camp', name: 'Wreck Beach', x: 262, z: 111, r: 78 },
].map(p => p.now ? p : put(p, p.x, p.z));
const P = Object.fromEntries(PLACES.map(p => [p.id, p]));
/** how much (0..1) a spot belongs to a place; edges wander so nothing looks drawn with a compass */
export const share = (id, x, z) => { const p = P[id], d = Math.hypot(x - p.x, z - p.z) / p.r; return d > 1.35 ? 0 : ss(1.06, .74, d + (noise(x * .025 + 40, z * .025 + 9) - .5) * .42); };
export const placeAt = (x, z) => { let b = null, m = .55; for (const p of PLACES) { const s = share(p.id, x, z); if (s > m) { m = s; b = p; } } return b; };

/** where the cave stands: centre of the hollow, height of its floor, and which way the mouth looks (radians from +x towards +z), how much larger than it was drawn. It lies between the wreck and the volcano, in a hill of its own */
export const CAVE = { x: 318, z: 165, y: 10.2, a: .26, s: 1.3 }; const cC = Math.cos(CAVE.a), cS = Math.sin(CAVE.a);
/** the red hill over the cave, 0..1: it falls away in front of the mouth */
export function mound(x, z) { const dx = x - CAVE.x, dz = z - CAVE.z; if (dx * dx + dz * dz > 11000) return 0; const w = (noise(x * .035 + 11, z * .035 + 3) - .5) * 16, X = dx * cS - dz * cC + w, Z = dx * cC + dz * cS + w * .6; return Math.min(1, Math.exp(-((X / 31) ** 2) - ((Z + 25) / (Z < -25 ? 33 : 25)) ** 2) + .50 * Math.exp(-(((X - 33) / 19) ** 2) - ((Z + 14) / 21) ** 2)) * ss(17, -5, Z); }
/** 1 where the floor of the cave and the yard in front of it are level */
function court(x, z) { const dx = x - CAVE.x, dz = z - CAVE.z; if (dx * dx + dz * dz > 2500) return 0; const s = CAVE.s, X = Math.abs(dx * cS - dz * cC), Z = dx * cC + dz * cS, d = Math.min((Math.hypot(X / (5.1 * s), (Z + .9 * s) / (6.7 * s)) - 1) * 5.1 * s, Math.max(X - 3 * s - .55 * Math.max(0, Z - 8 * s), Z - 23, 1.5 * s - Z)); return ss(5.4 + 9 * ss(9, 20, Z), 2.2, d); }
let mesh = null, meshI = null;
/** once the ground mesh exists, everything stands on that exact surface: feet never hover over or sink into a rib of rock */
export const standOn = (m, islet) => { if (islet) meshI = m; else mesh = m; };
function onMesh(mesh, r, R, a) { const { P, A, n, k0, K } = mesh, u = (a + Math.PI) / 6.283185307 * A, i = Math.min(A - 1, Math.floor(u)), f = u - i, q = (1 - r / (R - 2)) * K, k = Math.min(K - 1, Math.floor(q)), g = q - k, at = (I, k) => P[(I * n + k0 + k) * 3 + 1], h00 = at(i, k), h01 = at(i, k + 1), h10 = at(i + 1, k), h11 = at(i + 1, k + 1); return f + g < 1 ? h00 + (h10 - h00) * f + (h01 - h00) * g : h11 + (h01 - h11) * (1 - f) + (h10 - h11) * (1 - g); }
// ---- the volcano -------------------------------------------------------------
/** The volcano stands in the middle of the island. Three gullies carry its lava when it is angry; how far depends on its mood (0..1). */
export const GULLY = [2.35, 3.95, 5.45], REACH = [1, .78, .9];
const gully = (i, r) => { r = near0(r); return GULLY[i] + .10 * Math.sin(r * .075 + i * 2.1) + .05 * Math.sin(r * .19 + i); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** metres sideways from the nearest gully's middle, measured in gully widths: under 1 is inside */
export function inGully(x, z, r = Math.hypot(x, z), a = Math.atan2(z, x)) { let b = 9, k = 0; for (let i = 0; i < 3; i++) { const d = r * Math.abs(wrap(a - gully(i, r))) / (1.5 + .022 * r); if (d < b) { b = d; k = i; } } return [b, k]; }
export function lavaAt(x, z, mood, pad = 0) { const r = Math.hypot(x, z); if (r > CONE.R - 4) return false; if (r < 15) { const a = Math.atan2(z, x); if (r < crest(a) - .05 + pad) return true; } const [d, i] = inGully(x, z, r); return d < 1 + pad * .5 && r < 13 + RUN * REACH[i] * ss(.55, 1, mood) - 2 + pad; }
/** where the path reaches the rim: a flat shoulder to stand on. The lava stands higher the angrier he is. */
export const RUN = CONE.R - 24, LOOK = .70, SUM = 27, lavaLevel = m => 44.6 + LIFT + 7.4 * Math.min(1, m) ** 2; const crest = a => CONE.rim + .75 * Math.sin(a * 2 + 1.3) * (1 - shoulder(a)) + .4 * Math.sin(a * 5 + .4) * (1 - shoulder(a)), shoulder = a => Math.exp(-((wrap(a - LOOK) / .32) ** 2));
/** the top of the volcano in detail: jagged rim, sheer throat with a ledge half way down */
export function summit(x, z) {
  const r = Math.hypot(x, z), a = Math.atan2(z, x), c = crest(a), n = shoulder(a), u = Math.max(r, c) / (r || 1), X = r ? x * u : c, Z = z * u; let y = cone(X, Z, 3.4); const cr = ss(7, 0, Math.abs(r - c)), ca = Math.cos(a), sa = Math.sin(a);
  y += cr * (1 - n) * ((noise(ca * 5 + 8, sa * 5 + 8) - .42) * 5.2 + (noise(ca * 17 + 3, sa * 17 + 3) - .5) * 1.7) + (noise(x * .7, z * .7) - .5) * .5 * ss(4, 9, r) * (1 - n * cr); y += (56.7 + LIFT + (noise(x * .9, z * .9) - .5) * .12 - y) * n * ss(19, 16.4, r);
  const t = c - r; if (t > 0) { const w = (noise(ca * 9 + 60, sa * 9 + 60) - .5) * .7, k = .60 * ss(-.05, 1.05, t) + .40 * ss(1.75 + w, 2.9 + w, t); y += (42 + LIFT - y) * k; if (k < .985) y += (noise(ca * 26 + (y - LIFT) * .35, sa * 26) - .5) * 1.3 * ss(0, .4, t); } return y;
}
function cone(x, z, h) {
  const { H, R, rim } = CONE, r0 = Math.hypot(x, z); if (r0 > R + 16) return h; const a = Math.atan2(z, x), c = Math.cos(a), s = Math.sin(a), r = r0 * (1 + .11 * (noise(c * 2.2 + 4, s * 2.2 + 4) - .5) * ss(8, 60, r0)), up = Math.min(1, Math.max(0, (R - r) / (R - rim))), on = ss(R, R * .66, r) * ss(10, 36, r);
  // broad ribs with smaller ones on their backs, and humps between them
  const rib = (noise(c * 7 + 30, s * 7 + 30) - .5) * 10 + (noise(c * 17 + 3, s * 17 + 8) - .5) * 4.4 + (noise(x * .034 + 20, z * .034) - .5) * 6.5; let y = 3.4 + (h - 3.4) * ss(R * .43, R, r0) + H * Math.pow(up, 1.45) + rib * on + (noise(x * .12, z * .12) - .5) * 1.9 * ss(R + 2, R * .76, r);
  const [d] = inGully(x, z, r0, a); if (r0 > 7) y -= ss(1.5, .35, d) * (1.3 + 1.9 * ss(20, 11, r0) + 1.3 * ss(26, 70, r0)) * ss(R - 2, R * .74, r0) * ss(6, 11, r0); return y;
}
/** how much (0..1) a spot on his flanks belongs to the high woods: a wandering belt well under the bare top and well above the plain, in patches, never by a gully */
export function pines(x, z) { const r = Math.hypot(x, z); if (r < 50 || r > 146) return 0; const w = r + (noise(x * .03 + 70, z * .03) - .5) * 30, k = ss(54, 70, w) * ss(136, 116, w); return k <= 0 ? 0 : k * ss(.36, .52, fbm(x * .021 + 61, z * .021 + 12)) * ss(1.5, 2.6, inGully(x, z, r)[0]); }
// ---- the islet ---------------------------------------------------------------
const gauss = (d, w) => Math.exp(-((d / w) ** 2)), oval = (u, v, U, V, a, b) => Math.hypot((u - U) / a, (v - V) / b);
/** how deep the sea is round it: a shelf, and off the lagoon a flat of sand and coral before it falls away */
const isleBed = (io, p) => { const l = gauss(wrap(p + 1.52), .62), d = Math.max(0, io), a = .088 * d, b = Math.min(.075 * d, .95 + .012 * d) + .22 * Math.max(0, d - 34); return -Math.min(6.6, a + (b - a) * l); };
/** the way up: u, v, height. From the spring to the shrine, round the back of the crag, and out on top */
export const ISLE_WAY = [[-9, 9, 2.9], [-3, 15.5, 4.7], [1, 20, 6.4], [-10, 32, 7.0], [-20, 43, 8.0], [-22, 56, 9.2], [-15, 67, 11.0], [-3, 69, 13.4], [7, 63, 15.8], [10, 57, 16.6]];
const SHELF = 2.7, lump = (u, v, U, V, a, b, w) => 1.02 - Math.hypot((u - U) / a, (v - V) / b) + w;
/** the crag, 0..1: a peak over the shrine, a shoulder on the side of the strait, and a spur that runs out to the headland */
const crags = (u, v) => { const w = (fbm(u * .055 + 31, v * .055 + 7) - .5) * .46 + (noise(u * .17 + 5, v * .17) - .5) * .12; return [lump(u, v, 11, 55, 25, v > 55 ? 22 : 25, w), lump(u, v, -17, 60, 22, 22, w), lump(u, v, 17, 77, 14, 14.5, w * .7)]; };
export const isleCrag = (u, v) => u < -46 || u > 44 || v < 22 || v > 104 ? 0 : Math.max(0, ...crags(u, v));
export function isleLand(x, z, io = isletOffshore(x, z)) {
  const [u, v] = isletUV(x, z), inl = -io, n1 = fbm(x * .05 + 13, z * .05 + 7); let h = inl < 24 ? .056 * inl : 1.344 + .026 * Math.min(inl - 24, 60);
  h += ss(15, 40, inl) * (n1 * 3.2 - 1.0) + ss(12, 26, inl) * ss(60, 30, inl) * .7 * noise(x * .08, z * .08);
  { const w = ss(26, 62, u) * ss(9, 24, inl) * ss(52, 20, v); if (w > 0) h += w * (.5 + 2.1 * noise(x * .075 + 3, z * .075) * (.5 + noise(x * .19, z * .19 + 6))); } // hummocks where the wind comes from
  h += 3.4 * gauss(oval(u, v, -46, -62, 1, 1), 19) * ss(6, 20, inl); // a knoll with palms on the hook
  const [m1, m2, m3] = u < -46 || u > 44 || v < 22 || v > 104 ? [0, 0, 0] : crags(u, v), c = Math.max(15.8 * ss(0, .50, m1) + 1.6 * ss(.4, .9, m1) * n1, 8.6 * ss(0, .46, m2), 9.4 * ss(0, .5, m3)) - 2.2 * ss(.60, .80, noise(u * .11 + 60, v * .11 + 4)) * ss(0, .3, m1);
  if (c > .05) { const t = c / SHELF + (noise(x * .06 + 3, z * .06) - .5) * .7, i = Math.floor(t), f = t - i, k = ss(.6, 2.4, c); h += (c + ((i + ss(.52, .90, f)) * SHELF - t * SHELF) * .82 * k - h * .55 * ss(0, 6, c)) * ss(2, 12, inl); } // laid down in beds, so it wears away in steps
  { const q = oval(u, v, 3, 26, 1, 1); if (q < 15) h += (ISLET.crag.y - h) * ss(14.5, 8.8, q); } // the terrace of the shrine
  { const W = ISLE_WAY; let b = 99, y = 0; for (let i = 1; i < W.length; i++) { const [a, c_, y0] = W[i - 1], [d, e, y1] = W[i], X = d - a, Z = e - c_, k = Math.min(1, Math.max(0, ((u - a) * X + (v - c_) * Z) / (X * X + Z * Z))), l = Math.hypot(u - a - X * k, v - c_ - Z * k); if (l < b) { b = l; y = y0 + (y1 - y0) * k; } } if (b < 6) h += (y - h) * ss(5.6, 1.5, b); }
  { const q = oval(u, v, 10, 57, 1, 1); if (q < 8) h += (16.6 - h) * ss(8, 3.5, q); } // a flat place on top to look out from
  if (v > 86 && u < 26 && u > -9) { const q = Math.min(oval(u, v, 15, 99.5, 5.9, 5.0), Math.max(Math.abs(v - 101.2 - .16 * (u - 6) + .5 * Math.sin(u * .5)) / 2.0, (u - 15) / 3, (-4 - u) / 4 + 1)); h += (.42 + .34 * ss(4, 14, u) - h) * ss(1.35, .95, q) * ss(-9, -3, u); } // the floor of the grotto and the way in
  const d = bankOf(SPRING, x, z); if (d < 13) { const w = ss(1.5, 13, d); h = h * w + (POND_Y + .1 + Math.max(0, d) * .07) * (1 - w); if (d < 1.5) h = Math.min(h, POND_Y + .19 - ss(1.5, -7, d) * 1.45); }
  return h;
}
/** what grows and lies on a spot of it: jungle in the hollow, meadow on the heath, rock on the crag, the way the ground's shader counts them (jungle, meadow, high, marsh) */
export function isleKind(x, z) { const [u, v] = isletUV(x, z), w = (noise(x * .07 + 4, z * .07) - .5) * .5, j = ss(1.15, .60, oval(u, v, -20, 1, 40, 33) + w), hi = ss(.03, .22, isleCrag(u, v)); return [Math.max(j, .75 * ss(1.1, .6, oval(u, v, -46, -60, 24, 22) + w)) * (1 - hi * .6), ss(1.2, .6, oval(u, v, 52, -8, 40, 46) + w) * (1 - j), hi, 0]; }
function isletHeight(x, z, s, sea) {
  if (!isleNear(x, z)) return sea; const dx = x - ISLET.x, dz = z - ISLET.z, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx), R = isletShoreR(a), io = r - R; if (io > 72) return sea;
  if (meshI && r < R - 2.01) return onMesh(meshI, r, R, a); if (io < 0) return isleLand(x, z, io);
  return Math.max(sea, isleBed(io, a - ISLET.a)) - .9 * ss(9, 24, Math.min(s, io)) * ss(72, 50, io);
}
/** a hollow that is dug later: (x, z, height so far) gives the height from then on. Everybody's feet ask here */
let dug = null; export const dig = f => { dug = f; };
export const height = (x, z) => dug ? dug(x, z, undug(x, z)) : undug(x, z);
export function undug(x, z) {
  if (mesh) { const r = Math.hypot(x, z), a = Math.atan2(z, x), R = shoreR(a); if (r < SUM) { const s = summit(x, z); return r < SUM - 4 ? s : s + (onMesh(mesh, r, R, a) - s) * ss(SUM - 4, SUM, r); } if (r < R - 2.01) return onMesh(mesh, r, R, a); }
  const s = main(x, z), inl = -s;
  if (s > 0) return isletHeight(x, z, s, bowl(x, z, Math.max(-7, -.055 * s)));
  let h = inl < 26 ? .055 * inl : 1.43 + .02 * Math.min(inl - 26, 90);
  const k = ss(24, 60, inl), far = ss(40, 95, inl), marsh = share('marsh', x, z);
  h += k * (1 - marsh * .8) * (fbm(x * .035 + 7, z * .035) * 3.4 - .6) + ss(18, 34, inl) * ss(60, 36, inl) * (.35 + .9 * noise(x * .06, z * .06));
  h += far * (1 - marsh) * (noise(x * .013 + 5, z * .013 + 2) * .65 + noise(x * .027, z * .027 + 8) * .35 - .30) * 15; // long rolling hills
  h = cone(x, z, h); const dx = x - P.high.x, dz = z - P.high.z;
  if (Math.abs(dx) < 220 && Math.abs(dz) < 190) { // the highland: a broad mountain with a shoulder and rocky ribs
    const m = Math.exp(-((dx / 76) ** 2 + (dz / 60) ** 2)), q = Math.exp(-(((dx - 80) / 44) ** 2 + ((dz + 44) / 38) ** 2)), rib = 1 - Math.abs(noise(x * .045 + 3, z * .045) * 2 - 1);
    h += ss(8, 60, inl) * (m * 43 + q * 15 + ss(.12, .5, m) * (rib * rib * 7 - 2.5)); }
  { const m = mound(x, z); if (m > 0) { const rib = 1 - Math.abs(noise(x * .05 + 3, z * .05) * 2 - 1); h += m * 25 + ss(.14, .5, m) * (rib * rib * 6 - 2); } const k = court(x, z); if (k > 0) h += (CAVE.y - h) * k; }
  { const q = Math.hypot(x - TEMPLE.x, z - TEMPLE.z); if (q < TEMPLE.r1) h += (TEMPLE.y - h) * ss(TEMPLE.r1, TEMPLE.r0, q); } // and for the temple, with sand blown against it
  const dn = share('dune', x, z); if (dn > 0) { const u = (x * .55 + z * .84) * .185 + noise(x * .03, z * .03) * 5; h += dn * ss(16, 50, inl) * (1.4 + 2.5 * (.5 + .5 * Math.sin(u + .55 * Math.sin(u))) * (.5 + noise(x * .02 + 9, z * .02))); }
  // fresh water lies flat, with a gentle bank
  const d = still(x, z); if (d < 26) { const w = ss(2, 26, d), bank = POND_Y + .1 + Math.max(0, d) * .06; h = h * w + bank * (1 - w); if (d < 1.5) h = Math.min(h, POND_Y + .19 - ss(1.5, -9, d) * 1.35); }
  return h;
}

// ---- waves -----------------------------------------------------------------
const T = 7.5, TAU = Math.PI * 2;
const wob = a => .32 * Math.sin(3 * a) + .2 * Math.sin(7 * a + 1) + .1 * Math.sin(13 * a + 2);
const sig = s => s / 34 + 1.2 * (1 - Math.exp(-s / 24));
const setAmp = (n, a) => .72 + .28 * Math.sin(n * 2.4 + 2 * a) * Math.cos(n * 1.1 + 5 * a);
// tongues of water along the swash line
const lobes = (n, a) => 1 + .20 * Math.sin(37 * a + n * 2.1) + .13 * Math.sin(83 * a - n * 1.3) + .06 * Math.sin(171 * a + n);
export const wavePhase = (a, t) => t / T + wob(a);
// open water, on top of the waves that run up the beach: two trains of chop and one long swell. A storm (uSea, 0..1) only makes them higher, never faster, so nothing jumps
const peak = c => Math.exp(Math.sin(c) - 1) * 1.8 - .84;
const chop = (x, z, s, t, S) => s < 14 ? 0 : ss(14, 60, s) * ((.09 + .36 * S) * peak(x * .31 + z * .17 + t * 1.5) + (.07 + .27 * S) * peak(x * -.14 + z * .36 + t * 1.3)) + ss(30, 120, s) * (.10 + .55 * S) * Math.sin(x * .078 - z * .055 + t * .78);
/** what the waves do at s metres from a shore, in direction a; e: how open to the sea that shore is */
const swell = (s, a, t, S, e) => {
  const p0 = wavePhase(a, t), n0 = Math.floor(p0), q = p0 - n0, A = .36 * setAmp(n0, a) * lobes(n0, a) * (1 + .25 * S) * (.55 + .45 * e);
  const L = -.05 + A * (q < .3 ? Math.sin(q / .3 * TAU / 4) : Math.cos((q - .3) / .7 * TAU / 4));
  let y = L * Math.exp(-Math.max(s, 0) / 10);
  if (s > 0) {
    const P = sig(s) + p0, n = Math.floor(P + .5), f = P - n, near = ss(34, 10, s);
    const w = f < 0 ? .17 - .10 * near : .19;
    const amp = ss(-2, 24, s) * (.42 + .62 * Math.exp(-(((s - 25) / 20) ** 2))) * (1 + 1.15 * S) * e;
    y += amp * (setAmp(n, a) * Math.exp(-((f / w) ** 2)) - .25);
  }
  return y;
};
/** how much a place belongs to the islet's own surf, and how open its shore is there: the strait and the lagoon lie quiet */
const isleSea = (s, io) => ss(-14, 14, s - io) * ss(66, 44, io), isleOpen = p => .38 + .62 * ss(-.25, .75, Math.cos(p - .1));
export function waterY(x, z, t) {
  const a = Math.atan2(z, x), s = Math.hypot(x, z) - shoreR(a), S = sky.uSea.value; let y = swell(s, a, t, S, 1) + (s > 0 ? chop(x, z, s, t, S) : 0);
  if (s > 0 && isleNear(x, z)) { const dx = x - ISLET.x, dz = z - ISLET.z, b = Math.atan2(dz, dx), io = Math.hypot(dx, dz) - isletShoreR(b), k = isleSea(s, io); if (k > 0) { const e = isleOpen(b - ISLET.a); y += (swell(io, b, t, S, e) + (io > 0 ? chop(x, z, io, t, S) * (.4 + .6 * e) : 0) - y) * k; } }
  return y;
}

const nearShore = (x, z) => { const a = Math.atan2(z, x), s = Math.hypot(x, z) - shoreR(a); if (s > 0 && isleNear(x, z)) { const b = Math.atan2(z - ISLET.z, x - ISLET.x), io = isletOffshore(x, z); if (isleSea(s, io) > .5) return [io, b]; } return [s, a]; };
/** which wave stands over a place: the whole number goes up by one the moment a crest gets there. Close to the beach it is the moment the water arrives */
export const crestAt = (x, z, t) => { const [s, a] = nearShore(x, z), p = wavePhase(a, t); return s > 1 ? sig(s) + p : p - .22; };
export const crestSize = (x, z, t) => setAmp(Math.floor(crestAt(x, z, t) + .5), nearShore(x, z)[1]);

export const GLSL_WAVES = /* glsl */`
#define TAU 6.2831853
uniform float uSea;
float capeR(float a){float d=atan(sin(a-${CAPE.a}),cos(a-${CAPE.a}))/${CAPE.w};return ${CAPE.A.toFixed(1)}*exp(-d*d);}
float shoreR(float a){return ${(290 * WIDE).toFixed(2)}${R.map(([k, n, p]) => `+${(k * WIDE).toFixed(3)}*sin(${n.toFixed(1)}*a+${p.toFixed(2)})`).join('')}+capeR(a);}
float bedY(float s){return max(-7.,-.055*s);}
const vec4 ISLE=vec4(${ISLET.x}.,${ISLET.z}.,${ISLET.c.toFixed(5)},${ISLET.s.toFixed(5)});
float isleG(float p,float w){float d=atan(sin(p),cos(p))/w;return exp(-d*d);}
float isleR(float a){float p=a-(${ISLET.a.toFixed(3)});return ${ISLET.rad.toFixed(1)}${IC.map(([k, n, q]) => `+${k.toFixed(2)}*sin(${n.toFixed(1)}*p+${q.toFixed(2)})`).join('')}${IG.map(([k, c, w]) => `+(${k.toFixed(1)})*isleG(p-(${c.toFixed(3)}),${w.toFixed(3)})`).join('')};}
float isleBed(float io,float a){if(io<0.)return -.056*io;float l=isleG(a-(${(ISLET.a - 1.52).toFixed(3)}),.62),d=max(0.,io);return -min(6.6,mix(.088*d,min(.075*d,.95+.012*d)+.22*max(0.,d-34.),l));}
float isleSea(float s,float io){return smoothstep(-14.,14.,s-io)*(1.-smoothstep(44.,66.,io));}
float isleOpen(float a){return .38+.62*smoothstep(-.25,.75,cos(a-(${(ISLET.a + .1).toFixed(3)})));}
float wob(float a){return .32*sin(3.*a)+.2*sin(7.*a+1.)+.1*sin(13.*a+2.);}
float sig(float s){return s/34.+1.2*(1.-exp(-s/24.));}
float setAmp(float n,float a){return .72+.28*sin(n*2.4+2.*a)*cos(n*1.1+5.*a);}
float lobes(float n,float a){return 1.+.20*sin(37.*a+n*2.1)+.13*sin(83.*a-n*1.3)+.06*sin(171.*a+n);}
float runup(float a,float t){float p=t/${T.toFixed(1)}+wob(a),n=floor(p),q=p-n;
  return -.05+.36*(1.+.25*uSea)*setAmp(n,a)*lobes(n,a)*(q<.3?sin(q/.3*TAU/4.):cos((q-.3)/.7*TAU/4.));}
// height the sand is still soaked to after the last run-ups
float soaked(float a,float t){float p=t/${T.toFixed(1)}+wob(a),n=floor(p),q=p-n;
  float cur=.36*setAmp(n,a)*lobes(n,a)*(q<.3?0.:1.-.5*(q-.3)),prev=.36*setAmp(n-1.,a)*lobes(n-1.,a)*(.65-.5*q);return max(cur,prev)*(1.+.25*uSea);}
// returns y, x = position in wave cycle (-.5 front .. .5 back), z = wave strength
float phaseOf(float s,float a,float t){return sig(max(s,0.))+t/${T.toFixed(1)}+wob(a);}
vec3 waveE(float s,float a,float t,float E){
  float y=(runup(a,t)+.05)*(.55+.45*E)*exp(-max(s,0.)/10.)-.05*exp(-max(s,0.)/10.);
  float P=sig(max(s,0.))+t/${T.toFixed(1)}+wob(a),n=floor(P+.5),f=P-n,near=smoothstep(34.,10.,s);
  float w=f<0.?.17-.10*near:.19;
  float amp=smoothstep(-2.,24.,s)*(.42+.62*exp(-(s-25.)*(s-25.)/400.))*(1.+1.15*uSea)*E;
  float g=setAmp(n,a),e=exp(-f*f/(w*w));
  if(s>0.)y+=amp*(g*e-.25);
  return vec3(f,y,g);
}
vec3 wave(float s,float a,float t){return waveE(s,a,t,1.);}
// open water: x how high it adds up, y how much of a crest this is (0..1)
float peak(float c){return exp(sin(c)-1.);}
vec2 chop(vec2 p,float s,float t){float c1=peak(dot(p,vec2(.31,.17))+t*1.5),c2=peak(dot(p,vec2(-.14,.36))+t*1.3),A=.09+.36*uSea,B=.07+.27*uSea;
  return vec2(smoothstep(14.,60.,s)*(A*(c1*1.8-.84)+B*(c2*1.8-.84))+smoothstep(30.,120.,s)*(.10+.55*uSea)*sin(dot(p,vec2(.078,-.055))+t*.78),(c1*A+c2*B)/(A+B));}
/* the level of the sea at a place: the very sum that waterY adds up for the game */
float seaY(vec2 p,float t){float a=atan(p.y,p.x),s=length(p)-shoreR(a),y=wave(s,a,t).y+chop(p,s,t).x;vec2 q=p-ISLE.xy;if(s>0.&&dot(q,q)<36100.){float b=atan(q.y,q.x),io=length(q)-isleR(b),k=isleSea(s,io),E=isleOpen(b);if(k>0.)y=mix(y,waveE(io,b,t,E).y+chop(p,io,t).x*(.4+.6*E),k);}return y;}`;

// ---- shared sky ------------------------------------------------------------
export const sky = {
  uSun: { value: new THREE.Vector3(.55, .42, .3).normalize() },
  uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSunC: { value: new THREE.Color() },
  uTime: { value: 0 }, uAmb: { value: 1 }, uNight: { value: 0 }, uCloud: { value: 0 }, uSea: { value: 0 } /* how rough the sea is */, uPlank: { value: 0 } /* how much the plankton glows */, uRain: { value: 0 }, uWet: { value: 0 }, uBow: { value: 0 }, uStar: { value: new THREE.Vector4(0, 1, 0, 9) }, uStarE: { value: new THREE.Vector3(1, 0, 0) }, uFogD: { value: .0014 }, uBake: { value: 0 }, uAnger: { value: 0 }, uLamp: { value: new THREE.Vector4(0, -99, 0, 0) }, uGround: { value: new THREE.Color(.5, .42, .28) }, uFogC: { value: new THREE.Color() },
  // the glow of dawn and dusk stays with the real sun after it has set (uSun turns to the moon): where it stands, its colour, and the rosy band opposite
  uDusk: { value: new THREE.Vector3(1, 0, 0) }, uGlo: { value: new THREE.Color(0, 0, 0) }, uAnti: { value: new THREE.Color(0, 0, 0) },
  // clouds (clouds.js): two painted panoramas, how far the wind has carried each since (metres), the blend between them; colour of sun and sky on them
  uAirN: { value: null }, uCloA: { value: null }, uCloB: { value: null }, uCloO: { value: new THREE.Vector4() }, uCloK: { value: 0 }, uCloS: { value: new THREE.Color(1.5, 1.42, 1.28) }, uCloC: { value: new THREE.Color(.26, .34, .44) }, uFlash: { value: new THREE.Vector4(1, 0, 0, 0) },
  // air (air.js), the same numbers in every material of the game. G: glow of the horizon, w thickness of the mist. S: where the glow is, w how fast mist thins upwards. M: colour of mist, w its level. W: cloud shadows: offset, scale, depth
  uAirG: { value: new Float32Array(4) }, uAirS: { value: new Float32Array([1, 0, 0, .1]) }, uAirM: { value: new Float32Array(4) }, uAirW: { value: new Float32Array(4) },
  // the eye, so that any shader can tell which way a pixel looks: its axes, and 1 / picture size, tangent of half the view
  uEye: { value: new THREE.Matrix3() }, uPx: { value: new THREE.Vector4(1, 1, 1, 1) },
};
/** what the air does to something seen from r metres away: distant land turns blue (blue light is scattered first), the haze glows towards the sun, and mist lies in low ground */
export const GLSL_AIR = /* glsl */`
uniform vec4 uAirG,uAirS,uAirM;
vec3 airOn(vec3 c,vec3 r,vec3 haze,float dn,float n){float D=length(r);vec3 d=r/max(D,1e-3);float q=dn*D,a=dot(d.xz,uAirS.xz)/(length(d.xz)+1e-3)*.5+.5;
  vec3 g=uAirG.rgb*a*a*a*exp(-max(d.y,0.)*5.),e=exp(-q*q*vec3(.70,1.,1.42));c=c*e+(haze+g)*(1.-e);
  float t=clamp(r.y*uAirS.w,-12.,12.);t=uAirG.w*n*D*exp(-max(cameraPosition.y-uAirM.w,-2.)*uAirS.w)*(abs(t)<.02?1.-.5*t:(1.-exp(-t))/t);return mix(c,uAirM.rgb+g*.8,1.-exp(-t));}`;
/** the panorama: azimuth across, height upwards, with most rows close to the horizon, where the player looks */
export const GLSL_DOME = /* glsl */`
vec3 domeDir(vec2 v){float q=v.y*.8198+.2,y=q*q-.04,a=(v.x-.5)*6.2831853,r=sqrt(max(0.,1.-y*y));return vec3(cos(a)*r,y,sin(a)*r);}
vec2 domeUv(vec3 d){return vec2(atan(d.z,d.x)*.15915494+.5,clamp((sqrt(max(d.y,0.)+.04)-.2)*1.2198,.002,.998));}`;
export const GLSL_SKY = /* glsl */`
uniform vec3 uSun,uTop,uHor,uSunC,uFogC,uDusk,uGlo,uAnti;uniform float uAmb,uNight,uCloud,uRain,uFogD;uniform mat3 uEye;uniform vec4 uPx;${GLSL_AIR}
vec3 fogMix(vec3 c,float D){return airOn(c,normalize(uEye*vec3((gl_FragCoord.xy*uPx.xy*2.-1.)*uPx.zw,-1.))*D,uFogC,uFogD,1.);}
vec3 skyCol(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uTop,1.-exp(-h*4.2));
  float a=dot(d.xz,uDusk.xz)/(length(d.xz)+1e-4)*.5+.5;c+=uGlo*(a*a*a*exp(-h*7.5)+pow(a,14.)*exp(-h*4.2)*.9)+uAnti*((1.-a)*(1.-a)*smoothstep(0.,.10,h)*exp(-h*5.));
  float m=max(dot(d,uSun),0.);return c+uSunC*(pow(m,6.)*.13+pow(m,60.)*.22);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
