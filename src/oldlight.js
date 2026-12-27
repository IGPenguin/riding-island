// The Old Light. Somebody built it long before Eva, on a rock in the surf at the far end of the island, burned coconut oil in it, and stopped writing one day.
// Inside, the stairs have come down. The ones outside still hold: they wind once and a third round the tower, up to a balcony with a piece missing.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, noise, shoreR } from './island.js';
import { floor, addShade } from './shade.js';
import { addLOD } from './world.js';
import { matter, fieldstone } from './matter.js';
import { boulder, dice, stoneMat } from './rock.js';
import { bake } from './bake.js';
import { inSurf } from './ocean.js';
import { creeper } from './overgrown.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, sqrt, PI } = Math, TAU = PI * 2, v = (x, y, z) => new V(x, y, z), wrap = a => atan2(sin(a), cos(a)), ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, turn = a => a - Math.floor(a / TAU) * TAU;
/** where on the shore (the wreck lies at .46, this is the other side), how far inland; height of the balcony over the rock, and of the rock over the sea */
const BEARING = -2.5, INLAND = 5.5, TOP = 15, ROCK = 2.9;
/** the tower's radius below and above, the width of the stairs and of the balcony; where the stairs begin, how far round they go, in how many steps */
const R0 = 3.25, RT = 2.3, WALK = 1.14, GAL = 3.42, A0 = .42, TURN = 8.6, N = 75, END = A0 + TURN;
/** the first steps stand on masonry, up to this angle; the balcony is missing where the stairs come up; the door; the keeper's house */
const FOOT = 1.45, GAP = 1.5, DOOR = -.32, HUT = [21, 3.4];
const RAD = y => RT + (R0 - RT) * (1 - min(1, max(0, y / TOP))) ** 1.4;
/** windows: angle, height, half as wide as this many radians, how high */
const WIN = [[DOOR, 5.1, .085, .85], [PI + .2, 8.4, .09, .9], [-1.55, 11.6, .10, .85]];
const hole = (a, y) => { const d = abs(wrap(a - DOOR)); if (d < .19 && y > -.4 && y < 1.62 + .42 * sqrt(max(0, 1 - (d / .19) ** 2))) return 1; return WIN.some(([b, h, w, t]) => abs(wrap(a - b)) < w && y > h && y < h + t); };
/** what is left of the whitewash, and of the red band */
const paint = (a, y, k, f = 1) => { const p = .70 * noise(cos(a) * 2.1 + 9 + y * .04, sin(a) * 2.1 + y * .30 + 4) + .30 * noise(a * 7, y * 2.1) - .05 * cos(a - PI), red = ss(6.35, 6.5, y + .2 * noise(a * 5, 3)) * ss(9.75, 9.6, y + .2 * noise(a * 5, 8)), W = ss(.30 + .05 * red, .47 + .05 * red, p) * ss(-.1, 1.5, y) * (1 - .35 * f + .35 * f * noise(a * 31, y * 13)) * (1 - .14 * red), c = [k * (.95 + .1 * W), k * .96, k * .93], to = red > .5 ? [1.08, .36, .30] : [1.72, 1.90, 2.12]; return c.map((q, i) => q + (to[i] * (.80 + .28 * k) - q) * W); };
/** flat pieces with a colour; every one is turned so that it looks away from `from` */
class Pieces {
  constructor() { this.P = []; this.C = []; }
  face(q, k, from) { const a = q[0], b = q[1], c = q[2], n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])], out = n[0] * (a[0] - from[0]) + n[1] * (a[1] - from[1]) + n[2] * (a[2] - from[2]) > 0; for (let i = 1; i < q.length - 1; i++) for (const p of out ? [q[0], q[i], q[i + 1]] : [q[0], q[i + 1], q[i]]) { this.P.push(...p); this.C.push(...k); } }
  /** a block that is part of a ring: from angle a to b, radius r0 to r1, height y0 to y1. drop: how much its outer end hangs */
  wedge(a, b, r0, r1, y0, y1, k, drop = 0, sides = 'uioab') { const c = Array.isArray(k) ? k : [k, k * .97, k * .91], d = c.map(q => q * .74), e = c.map(q => q * .52), p = (t, r, y) => [cos(t) * r, y - (r === r1 ? drop : 0), sin(t) * r], m = (a + b) / 2, from = [cos(m) * (r0 + r1) / 2, (y0 + y1) / 2, sin(m) * (r0 + r1) / 2]; if (sides.includes('u')) this.face([p(a, r0, y1), p(b, r0, y1), p(b, r1, y1), p(a, r1, y1)], c, from); if (sides.includes('o')) this.face([p(a, r1, y0), p(b, r1, y0), p(b, r1, y1), p(a, r1, y1)], d, from); if (sides.includes('a')) this.face([p(a, r0, y0), p(a, r1, y0), p(a, r1, y1), p(a, r0, y1)], d, from); if (sides.includes('b')) this.face([p(b, r0, y0), p(b, r1, y0), p(b, r1, y1), p(b, r0, y1)], d, from); if (sides.includes('i')) this.face([p(a, r0, y0), p(b, r0, y0), p(b, r1, y0), p(a, r1, y0)], e, from); }
  get done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); g.computeVertexNormals(); return g; }
}
export class OldLight {
  constructor(S) {
    this.S = S; this.top = TOP; const r = shoreR(BEARING) - INLAND, x = this.x = cos(BEARING) * r, z = this.z = sin(BEARING) * r; this.y = ROCK; this.yaw = atan2(-z, -x); /* its own x points inland */
    const G = this.G = new THREE.Group(); G.position.set(x, ROCK, z); G.rotation.y = -this.yaw; S.group.add(G); G.updateMatrixWorld(true); this.rockShape();
    const stone = fieldstone(); stone.shadowSide = THREE.DoubleSide; /* thin steps would let the sun through */ const M = (g, m, live) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; G.add(o); if (live) o.userData.live = true; return o; }, near = [M(mergeGeometries([this.walls(), this.steps(), this.hut()]), stone), M(this.iron(), this.rust = matter('rust', { color: '#6a4a38', roughness: .8, metalness: .25, side: THREE.DoubleSide }, 'q*=.55+.5*b+.3*c;q=mix(q,vec3(.34,.14,.06)*(.6+.8*d),smoothstep(.42,.72,b*.5+c*.5)*.8);', .6, 12))];
    M(this.rock.translate(0, ROCK - .3, 0), stoneMat(bake(), 'any', { color: '#857b70' })).position.y = .3 - ROCK; /* sand gathers where its own y is nought */
    { const [hx, hz] = HUT, gy = height(...this.out(hx - 5.4, hz + 3.1)) - ROCK, a = creeper([{ at: [0, .1, 0], r: R0 + .05, w: 4.2, h: 6.4, k: 1.5, taper: 1 - RAD(6.4) / R0 }], 31), b = creeper([{ at: [hx - 5.45, gy, hz + 3.1], n: [-1, 0], w: 2.4, h: 1.2, k: 1.4 }], 32); a.rotation.y = 1.35; for (const o of [a, b]) { G.add(o); near.push(o); } }
    { const d = M(this.dark(), new THREE.MeshBasicMaterial({ color: '#0b0a09' })); d.castShadow = d.receiveShadow = false; }
    this.glass = M(this.lens(), new THREE.MeshPhysicalMaterial({ color: '#a9c4ba', roughness: .12, metalness: 0, vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: .42, depthWrite: false }), 1); this.glass.castShadow = false; near.push(this.glass);
    this.flame = M(new THREE.SphereGeometry(.085, 10, 8).scale(1, 1.9, 1).translate(0, TOP + 1.42, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 3.6, 1.1) }), 1); this.flame.castShadow = false; this.glow = this.shine(); G.add(this.glow); this.beam = this.rays(); G.add(this.beam); this.lit(false);
    const far = [M(this.plain(), stone)]; addLOD({ x, z, r: 0, near, far, d: 95 }); far[0].visible = false; this.solid(S);
    S.clear(x, z, 13); S.clear(...this.out(12, 0), 5); const h = this.out(HUT[0] - 3.7, HUT[1] + 3.6); S.clear(...h, 5.5); floor(x, z, 8); floor(...h, 2.1); addShade(x, z, 10.5, .55); addShade(...h, 4, .4); inSurf(...this.out(-3.4, 0), 5.6); S.spot('light', x, z, 34); S.gift('light', 1.35, TOP, -.9, 0, G);
  }
  /** a point of the tower on the map */
  out(x, z) { const c = cos(this.yaw), s = sin(this.yaw); return [this.x + x * c - z * s, this.z + x * s + z * c]; }
  /** where the keeper sat, and where his page lies now */
  get desk() { return this.out(HUT[0] - 3.5, HUT[1] + 3.7); }
  /** the top of a railing post that looks straight out to sea: a place in the world, and the way out from there. The posts are set in iron() */
  fork() { const a = END + .05 + 2 * (TAU - GAP - .16) / 14, p = this.G.localToWorld(v(cos(a) * (GAL - .12), TOP + 1.02, sin(a) * (GAL - .12))); return [p, atan2(p.x - this.x, p.z - this.z)]; }
  /** the stairs at this angle, at or below y; less than nothing where there are none. A slope for her feet: no jolt at every step */
  level(a, y) { let b = -1; for (let u = turn(a - A0); u <= TURN; u += TAU) { const h = TOP * min(1, (u / TURN * N + .75) / N); if (h <= y) b = h; } return b; }
  /** is there balcony at this angle */
  gal(a) { return turn(a - END) < TAU - GAP; }
  // ---- the rock ----
  /** one great stone, worn flat on top, with smaller ones round its foot, and steps up from the sand */
  rockShape() {
    const g = boulder(71, { detail: 11, n: 30, flat: 1, rough: .055, lo: .84 }), p = g.attributes.position, cut = 1.7, E = this.edge = new Array(48).fill(0), F = this.foot = new Array(48).fill(0);
    for (let i = 0; i < p.count; i++) { let x = p.getX(i) * 8.7, y = p.getY(i) * 4.6 - cut, z = p.getZ(i) * 8.2; const r = hypot(x, z), k = Math.floor(turn(atan2(z, x)) / TAU * 48) % 48; if (y > -.02) { y = -.05 * noise(x * .9, z * .9); E[k] = max(E[k], r); } F[k] = max(F[k], r); p.setXYZ(i, x, y, z); }
    for (const T of [E, F]) { const o = T.map((q, i) => q || max(T[(i + 1) % 48], T[(i + 47) % 48])); for (let i = 0; i < 48; i++) T[i] = min(o[i], (o[i] + o[(i + 1) % 48] + o[(i + 47) % 48]) / 3 + .1); }
    g.computeVertexNormals(); const l = [g], q = dice(19), put = (a, r, s, sink, seed) => { const x = cos(a) * r, z = sin(a) * r, [X, Z] = this.out(x, z), y = height(X, Z) - ROCK; l.push(boulder(seed, { detail: 4, n: 11, flat: .8, lo: .6, rough: .1 }).scale(s * q.r(.9, 1.25), s, s * q.r(.85, 1.1)).rotateY(q() * 6).translate(x, y + s * (.55 - sink), z)); const hTop = Math.max(.08, s * (1.35 - sink)); this.S.solids.push({ x: X, z: Z, r: s * .82, top: height(X, Z) + hTop, hTop, rock: 1, climb: r > 10.5 && hTop <= 1.05 ? 1 : 0 }); };
    [[2.05, 8.7, 1.5, .1], [2.62, 9.6, 1.9, .3], [2.95, 9.9, .95, .1], [3.45, 9.4, 1.75, .25], [3.9, 9.5, 1.1, .1], [4.35, 8.9, 1.55, .2], [5.0, 8.6, 1.0, .1], [1.45, 8.7, 1.0, .1], [.52, 8.9, 1.05, .1], [-.42, 9.1, .8, .1], [2.35, 12.1, .85, .2], [3.7, 12.4, 1.2, .45], [4.7, 11.2, .6, .1]].forEach(([a, r, s, k], i) => put(a, r, s, k, 80 + i)); this.rock = mergeGeometries(l.map(o => { for (const n of Object.keys(o.attributes)) if (!['position', 'normal'].includes(n)) o.deleteAttribute(n); return o; }));
    /* the steps from the sand */ this.x0 = this.rim(0) - .5; const n = 9, sand = () => height(...this.out(this.x0 + n * .37, 0)) - ROCK; this.n = n; this.down = sand() / n; this.x1 = this.x0 + n * .37;
  }
  /** how far the flat top of the rock goes at this angle */
  rim(a) { const k = turn(a) / TAU * 48, i = Math.floor(k) % 48, f = k - Math.floor(k); return this.edge[i] + (this.edge[(i + 1) % 48] - this.edge[i]) * f; }
  // ---- masonry ----
  /** rings of stones, each one its own. rad(a, y), and top(a): how high the wall goes there */
  ring(rad, y0, y1, top, seed, lime) {
    const P = [], C = [], q = dice(seed), put = (r, a, y, k) => { P.push(cos(a) * r, y, sin(a) * r); C.push(k[0], k[1], k[2]); }, tri = (l, i, j, k) => { for (const n of [i, k, j]) put(...l[n]); }; let y = y0;
    while (y < y1) { const h = min(q.r(.27, .39), y1 - y + .02), n = Math.round(TAU * rad(0, y) / q.r(.50, .66)), o = q(); for (let i = 0; i < n; i++) { const a0 = (i + o + (q() - .5) * .22) / n * TAU, a1 = a0 + TAU / n * .985, m = (a0 + a1) / 2, t = top(m); if (y > t - .07) continue; if (hole(m, y + h * .5) && lime) continue; const Y1 = min(y + h, t), b = .014 + .050 * q() ** 1.6, g = .012 + .014 * q(), k = .58 + .50 * q(), c = lime ? paint(m, y, k) : [k, k * .96, k * .93], d = c.map(v => v * .52), R = rad(m, y), da = .030 / R * 1.3, tw = (q() - .5) * .022, r = R, r2 = rad(m, Y1);
        const l = [[r - .03, a0, y, d], [r - .03, a1, y, d], [r2 - .03, a1, Y1, d], [r2 - .03, a0, Y1, d], [r + b + tw, a0 + da, y + g, c], [r + b - tw, a1 - da, y + g, c], [r2 + b - tw, a1 - da, Y1 - g, c], [r2 + b + tw, a0 + da, Y1 - g, c]];
        tri(l, 4, 5, 6); tri(l, 4, 6, 7); for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { tri(l, i, j, j + 4); tri(l, i, j + 4, i + 4); } } y += h; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
  }
  walls() {
    const L = new Pieces(), q = dice(77), stair = a => { const u = turn(a - A0); return u < FOOT ? TOP * min(1, Math.floor(u / TURN * N + 1) / N) - .10 : -9; };
    // the dark behind the joints, black where a door or a window is
    for (let i = 0; i < 64; i++) for (let j = 0; j < 30; j++) { const a = i / 64 * TAU, b = (i + 1) / 64 * TAU, y = -.4 + j * (TOP + .3) / 30, y2 = y + (TOP + .3) / 30, k = .40, e = .05; L.face([[a, y], [b, y], [b, y2], [a, y2]].map(([t, h]) => [cos(t) * (RAD(h) - e), h, sin(t) * (RAD(h) - e)]), [k, k * .97, k * .9], [0, y, 0]); }
    for (const [a, y, w, h] of WIN) { const R = RAD(y); L.wedge(a - w - .05, a + w + .05, R - .1, R + .15, y - .16, y, .95); L.wedge(a - w - .06, a + w + .06, R - .1, R + .10, y + h, y + h + .22, .85); }
    { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) L.wedge(DOOR + s * .235 - .05, DOOR + s * .235 + .05 - .012 * (i % 2), R0 - .2, R0 + .10 + .03 * q(), i * .40 - .02, i * .40 + .37, .7 + .3 * q()); for (let i = 0; i < 7; i++) { const t = PI * (i + .5) / 7, m = DOOR + cos(t) * .235, h = 1.60 + sin(t) * .52; L.wedge(m - .036 - .012 * sin(t), m + .036 + .012 * sin(t), R0 - .2, R0 + .13, h, h + .27 - .08 * abs(cos(t)), .72 + .3 * q()); } } // jambs and arch
    // where the masonry under the stairs stops
    { const e = A0 + FOOT, y1 = FOOT / TURN * TOP - .16, R = RAD(1.5); for (let y = -.3, r = 0; y < y1; y += .34, r++) { const m = R + WALK * (r % 2 ? .62 : .40), Y = min(y + .325, y1); L.wedge(e - .22, e + .02 * q(), R - .1, m - .012, y, Y, .55 + .4 * q()); L.wedge(e - .22, e + .02 * q(), m, R + WALK - .05, y, Y, .55 + .4 * q()); } }
    // the floor up there, and the balcony on its brackets
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, b = (i + 1) / 24 * TAU; L.face([[0, TOP - .03, 0], [cos(a) * RT, TOP - .03, sin(a) * RT], [cos(b) * RT, TOP - .03, sin(b) * RT]], [.22, .21, .19], [0, 0, 0]); } for (let k = 0; k < 5; k++) { const a = k / 5 * RT, b = (k + 1) / 5 * RT + (k > 3 ? .1 : 0), n = max(1, k * 6); for (let i = 0; i < n; i++) { const o = q() * .1, g = .012 / max(.2, a), a0 = (i + o) / n * TAU + g, a1 = (i + 1 + o) / n * TAU - g, y = TOP + (q() - .5) * .016, m = .62 + .4 * q(); L.face(k ? [[a + .012, a0], [b, a0], [b, (a0 + a1) / 2], [b, a1], [a + .012, a1]].map(([r, t]) => [cos(t) * r, y, sin(t) * r]) : Array.from({ length: 8 }, (_, j) => [cos(j / 8 * TAU) * b, y, sin(j / 8 * TAU) * b]), [m, m * .97, m * .92], [0, y - 1, 0]); } }
    const n = 23, w = (TAU - GAP) / n; for (let i = 0; i < n; i++) { const a = END + i * w, k = .62 + .4 * q(), out = i === n - 1 ? GAL - .55 : i === n - 2 ? GAL - .16 : GAL + .05 * q(); L.wedge(a + .008, a + w - .008, RT - .14, out, TOP - .20 - .03 * q(), TOP + (q() - .5) * .018, k); L.wedge(a + w * .28, a + w * .72, RT - .1, RT + .78, TOP - .46, TOP - .19, k * .9); L.wedge(a + w * .30, a + w * .70, RT - .1, RT + .42, TOP - .74, TOP - .45, k * .8); }
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; L.wedge(a, a + TAU / 40 - .012, RT - .1, RT + .10, TOP - .30, TOP - .02, .8 + .35 * q(), 0, 'uoiab'); } // a ledge under the floor
    return mergeGeometries([L.done, this.ring((a, y) => RAD(y), -.35, TOP - .28, () => TOP, 5, 1), this.ring((a, y) => RAD(max(0, stair(a))) + WALK - .10, -.35, 2.8, stair, 21)]);
  }
  /** the dark inside: a door and three windows, near and far the same */
  dark() { const L = new Pieces(); for (const [a, y, w, h] of [[DOOR, -.4, .20, 2.5], ...WIN.map(([a, y, w, h]) => [a, y - .1, w + .01, h + .2])]) for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const t0 = a - w + i * w / 2, t1 = t0 + w / 2, y0 = y + j * h / 6, y1 = y0 + h / 6, P = (t, Y) => [cos(t) * (RAD(Y) - .024), Y, sin(t) * (RAD(Y) - .024)]; L.face([P(t0, y0), P(t1, y0), P(t1, y1), P(t0, y1)], [.02, .02, .022], [0, y, 0]); } return L.done; }
  /** seventy-five stones that reach out of the wall, every one a little different, and nine more down to the sand */
  steps() {
    const L = new Pieces(), q = dice(41); for (let i = 0; i < N; i++) { const a = A0 + i / N * TURN, b = A0 + (i + 1) / N * TURN, y = TOP * (i + 1) / N, R = RAD(y), k = .74 + .36 * q(), low = b - A0 < FOOT; L.wedge(a - .018, b + (low ? .004 : -.004), R - .12, R + WALK + .07 * (q() - .4), y - .17 - .06 * q(), y, k, .012 + .02 * q()); if (!low) L.wedge(a + .022, b - .026, R - .12, R + .42 + .16 * q(), y - .43 - .05 * q(), y - .18, k * .86); }
    for (let i = 0; i < this.n; i++) { const y = (i + 1) * this.down, x0 = this.x0 + i * .37 - .02, x1 = this.x0 + (i + 1) * .37 + .03, c = [0, 1, 2].map(() => { const k = .72 + .36 * q(); return [k, k * .96, k * .88]; }), z = [-1.02 - .08 * q(), -.30 + .2 * q(), .36 + .2 * q(), 1.02 + .08 * q()]; for (let j = 0; j < 3; j++) { const d = y - .015 * q(), z0 = z[j] + .008, z1 = z[j + 1] - .008, f = [(x0 + x1) / 2 - .3, y - 1, (z0 + z1) / 2], s = c[j].map(v => v * .66); L.face([[x0, d, z0], [x1, d, z0], [x1, d, z1], [x0, d, z1]], c[j], f); L.face([[x1, d - .7, z0], [x1, d - .7, z1], [x1, d, z1], [x1, d, z0]], s, f); if (j !== 1) { const Z = j ? z1 : z0; L.face([[x0, -3.4, Z], [x1, -3.4, Z], [x1, d, Z], [x0, d, Z]], s, f); } } }
    return L.done;
  }
  /** what is left of the keeper's house above the beach: two and a half walls, a hearth, a doorstep; and the stairs that came down inside the tower, out of the door */
  hut() {
    const l = [], q = dice(13), [hx, hz] = HUT, st = (x, y, z, w, h, d, ry, lime = 0) => { const k = .60 + .5 * q(), g = boulder(400 + l.length, { detail: 1, n: 8, flat: 1, rough: .03, lo: .80 }).scale(w * .62, h * .62, d * .62).rotateY(ry + (q() - .5) * .10).translate(x, y, z), n = g.index ? g.toNonIndexed() : g; const c = new Float32Array(n.attributes.position.count * 3); for (let i = 0; i < c.length; i += 3) c.set(lime ? [k * 1.6, k * 1.75, k * 1.95] : [k, k * .97, k * .91], i); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); l.push(n); }, gy = (x, z) => height(...this.out(x, z)) - this.y;
    const wall = (x0, z0, x1, z1, H) => { x0 += hx; x1 += hx; z0 += hz; z1 += hz; const L = hypot(x1 - x0, z1 - z0), ry = -atan2(z1 - z0, x1 - x0); for (let r = 0; r < 5; r++) { const n = Math.round(L / .52); for (let i = 0; i < n; i++) { const t = (i + .5 + (r % 2) * .5) / n; if (t > 1.02 || r * .25 > H(t)) continue; const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; st(x, gy(x, z) + .06 + r * .25, z, .56, .30, .42, ry, q() < .3); } } };
    wall(-5.4, 1.7, -5.4, 5.5, t => .55 + .75 * t); wall(-5.4, 5.5, -2.0, 5.5, t => 1.25 - .95 * t); wall(-2.0, 5.5, -2.0, 4.1, t => .30 + .2 * t); wall(-5.4, 1.7, -4.3, 1.7, () => .4); st(hx - 2.9, gy(hx - 2.9, hz + 1.75) + .02, hz + 1.75, 1.2, .22, .5, 0);
    for (let i = 0; i < 24; i++) { const u = q(), a = DOOR + (q() - .5) * (.20 + .42 * u), r = 3.10 + 1.25 * u, s = q.r(.20, .50) * (1.15 - .5 * u); st(cos(a) * r, s * .2 + max(0, .85 - 1.1 * u) * q(), sin(a) * r, s * 1.3, s * .8, s, q() * 6); } return mergeGeometries(l.map(g => { for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(n)) g.deleteAttribute(n); return g; }));
  }
  // ---- iron and glass ----
  /** the lamp on its foot, the lamp room round it with half a roof, the railing of the balcony, and a handrail that has seen better days */
  iron() {
    const l = [], q = dice(57), white = (g, k = 1) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); const c = new Float32Array(n.attributes.position.count * 3).fill(k); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); l.push(n); }, bar = (a, b, r, k, s = 6) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), s, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), d.clone().normalize())).translate(...a.clone().add(b).multiplyScalar(.5).toArray()); white(g, k); }, Y = TOP, at = (a, r, y) => v(cos(a) * r, y, sin(a) * r);
    white(new THREE.LatheGeometry([[.46, 0], [.46, .06], [.30, .12], [.16, .26], [.13, .72], [.20, .86], [.52, .93], [.55, .98], [.55, 1.02], [.50, 1.02]].map(p => new THREE.Vector2(...p)), 24).translate(0, Y, 0)); white(new THREE.LatheGeometry([[.02, 1.10], [.16, 1.11], [.23, 1.17], [.25, 1.25], [.22, 1.25], [.15, 1.16], [.02, 1.14]].map(p => new THREE.Vector2(...p)), 20).translate(0, Y, 0), 1.25);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; bar(at(a, .52, Y + 1.0), at(a, .52, Y + 2.12), .014, 1); } for (const y of [1.0, 2.12]) white(new THREE.TorusGeometry(.52, .020, 6, 30).rotateX(PI / 2).translate(0, Y + y, 0));
    // the lamp room: eight posts, three rings, a roof that lost a quarter to some storm, a ball, a vane
    const H = 2.62, R = 1.42; for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; bar(at(a, R, Y), at(a, R, Y + H), .032, 1, 7); } for (const [y, r] of [[.04, .045], [H - .02, .05]]) white(new THREE.TorusGeometry(R, r, 6, 40).rotateX(PI / 2).translate(0, Y + y, 0)); white(new THREE.TorusGeometry(R, .018, 5, 24, TAU * .62).rotateX(PI / 2).rotateY(1.9).translate(0, Y + 1.30, 0));
    white(new THREE.LatheGeometry([[1.74, -.10], [1.70, .0], [1.36, .26], [.88, .58], [.40, .82], [.16, .92]].map(p => new THREE.Vector2(...p)), 24, 2.3, TAU * .76).translate(0, Y + H, 0), .9); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, P = [[1.70, -.02], [1.36, .24], [.88, .56], [.40, .80], [.14, .90]]; for (let j = 0; j < 4; j++) bar(at(a, P[j][0], Y + H + P[j][1]), at(a, P[j + 1][0], Y + H + P[j + 1][1]), .018, .9, 5); }
    white(new THREE.LatheGeometry([[.20, .86], [.20, 1.04], [.12, 1.10], [.10, 1.18], [.17, 1.27], [.17, 1.36], [.02, 1.46]].map(p => new THREE.Vector2(...p)), 14).translate(0, Y + H, 0)); bar(v(0, Y + H + 1.4, 0), v(.06, Y + H + 2.3, .02), .016); bar(v(-.34, Y + H + 1.98, .02), v(.48, Y + H + 2.0, .02), .012); white(new THREE.PlaneGeometry(.26, .22).translate(-.42, Y + H + 1.98, .02));
    // round the balcony: two posts are gone, and the rail between them hangs
    const n = 14, w = (TAU - GAP - .16) / n, post = i => at(END + .05 + i * w, GAL - .12, Y), tip = i => post(i).add(i === 8 ? v(-.12, .86, .10) : i === 5 ? v(.10, .90, -.13) : v(0, 1.02, 0)); for (let i = 0; i <= n; i++) { if (i === 6 || i === 7) continue; bar(post(i), tip(i), .021, 1, 6); if (i < n && i !== 5) for (const k of [1, .52]) bar(post(i).lerp(tip(i), k), post(i + 1).lerp(tip(i + 1), k), .015, 1, 5); } bar(tip(5), post(6).add(v(0, .10, 0)), .015, 1, 5);
    // where the stairs come up beside the tower there is a rail as well
    for (let i = 0; i < 5; i++) { const a = END - GAP + .10 + i * .27, b = a + .27; bar(at(a, RT - .06, Y), at(a, RT - .06, Y + .98), .020, 1); if (i < 4) for (const y of [.98, .5]) bar(at(a, RT - .06, Y + y), at(b, RT - .06, Y + y), .014, 1, 5); }
    // the handrail of the stairs: a stake in every fourth stone, a bar that bends from one to the next, some of it gone
    let was = null; for (let i = 2; i < N; i += 4) { const a = A0 + (i + .5) / N * TURN, y = TOP * (i + 1) / N, r = RAD(y) + WALK - .07; if (q() < .10 && i > 6) { was = null; continue; } const lean = (q() - .5) * .10, e = at(a, r + lean, y + .88); bar(at(a, r, y - .05), e, .018, 1, 5); if (was && q() > .08) { const m = was.clone().add(e).multiplyScalar(.5).setLength(was.clone().add(e).multiplyScalar(.5).length() + .02); m.y -= .03 + .05 * q(); const o = was.clone().lerp(e, .5); m.x = o.x + cos(a - .23) * .075; m.z = o.z + sin(a - .23) * .075; bar(was, m, .013, 1, 5); bar(m, e, .013, 1, 5); } was = e; }
    return mergeGeometries(l);
  }
  /** rings of thick glass, as they were ground for lighthouses, and the three panes that are left of the lamp room */
  lens() { const l = [], tint = (g, k) => { const n = g.toNonIndexed(); n.deleteAttribute('uv'); const c = new Float32Array(n.attributes.position.count * 3).fill(k); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); return n; }; for (let i = 0; i < 9; i++) { const y = 1.12 + i * .11, u = (i - 4) / 4.4, r = .40 * sqrt(1 - u * u * .42); l.push(tint(new THREE.CylinderGeometry(r - .045, r, .095, 26, 1, true, .3, TAU * (i > 5 ? .70 : .92)).translate(0, TOP + y, 0), .7 + .06 * i)); } for (const [i, h] of [[3, 1.27], [4, 2.45], [6, 1.27]]) { const a = (i + 1) / 8 * TAU; l.push(tint(new THREE.PlaneGeometry(1.03, h).rotateY(PI / 2 - a).translate(cos(a) * 1.31, TOP + .06 + h / 2, sin(a) * 1.31), .5)); } return mergeGeometries(l); }
  // ---- from far away ----
  /** the same outline in a few pieces */
  plain() {
    const L = new Pieces(), q = dice(3), n = 28, m = 26; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i / n * TAU, b = (i + 1) / n * TAU, y = -.3 + j * (TOP + .3) / m, y2 = y + (TOP + .3) / m, k = .74 + .1 * q(), t = (a + b) / 2, h = (y + y2) / 2, c = [0, 1, 2].map(o => { let v = 0; for (const [u, w] of [[.25, .3], [.75, .3], [.25, .7], [.75, .7], [.5, .5]]) v += paint(a + (b - a) * u, y + (y2 - y) * w, k, 1)[o]; return v / 5 * .97; }); L.face([[a, y], [b, y], [b, y2], [a, y2]].map(([t, h]) => [cos(t) * RAD(h), h, sin(t) * RAD(h)]), c, [0, y, 0]); }
    for (let i = 0; i < N; i++) { const a = A0 + i / N * TURN, b = A0 + (i + 1) / N * TURN, y = TOP * i / N, y2 = TOP * (i + 1) / N, R = RAD(y); L.wedge(a, b, R - .1, R + WALK, b - A0 < FOOT ? -.3 : y - .3, y2, .74, 0, 'uioab'); }
    for (let i = 0; i < 16; i++) { const w = (TAU - GAP) / 16, a = END + i * w; L.wedge(a, a + w, 0, GAL, TOP - .3, TOP, .78, 0, 'uio'); } for (let i = 0; i < 6; i++) L.wedge(END - GAP + i * .25, END - GAP + (i + 1) * .25, 0, RT + .1, TOP - .3, TOP, .78, 0, 'uio');
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, w = .03; L.wedge(a - w, a + w, 1.38, 1.46, TOP, TOP + 2.62, .3, 0, 'oab'); L.wedge(a - w, a + w, 1.38, 1.46, TOP, TOP + 2.62, .3, 0, 'oab'); const t = i / 8 * TAU, u = (i + 1) / 8 * TAU; L.wedge(t, u, .1, .5, TOP, TOP + 2.1, .30, 0, 'ou'); if (i < 6) for (const [r, y, r2, y2] of [[1.72, 2.54, .88, 3.2], [.88, 3.2, .14, 3.56]]) { const e = a + 1.9; for (const f of [[0, 0, 0], [0, 9 + TOP, 0]]) L.face([[e, r, y], [e + TAU / 8, r, y], [e + TAU / 8, r2, y2], [e, r2, y2]].map(([t, R, Y]) => [cos(t) * R, TOP + Y, sin(t) * R]), [.33, .24, .18], f); } } for (let i = 0; i < 14; i++) { const w = (TAU - GAP) / 14, a = END + i * w; if (i === 6) continue; L.wedge(a, a + w, GAL - .14, GAL - .10, TOP + .97, TOP + 1.02, .3, 0, 'uoi'); L.wedge(a, a + .012, GAL - .14, GAL - .10, TOP, TOP + 1, .3, 0, 'oab'); }
    for (let i = 0; i < this.n; i += 3) { const x0 = this.x0 + i * .37, x1 = x0 + 1.11, y = (i + 2) * this.down, f = [x0, y - 1, 0]; L.face([[x0, y + .3, -1], [x1, y - .3, -1], [x1, y - .3, 1], [x0, y + .3, 1]], [.8, .77, .7], f); for (const z of [-1, 1]) L.face([[x0, -3.4, z], [x1, -3.4, z], [x1, y - .3, z], [x0, y + .3, z]], [.5, .48, .44], f); }
    return L.done;
  }
  /** a light that is seen from the other end of the island */
  shine() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [t, a] of [[0, 1], [.06, .85], [.16, .30], [.42, .08], [1, 0]]) g.addColorStop(t, `rgba(255,214,140,${a})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: new THREE.Color(3.4, 1.75, .6), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); m.position.set(0, TOP + 1.46, 0); m.userData.live = true; m.frustumCulled = false; m.renderOrder = 6; /* after the sea */ return m; }
  /** two beams that go round: thin cones of lit air, brightest near the lamp */
  rays() {
    const one = s => { const g = new THREE.CylinderGeometry(6.5, .22, 150, 14, 6, true).translate(0, 75.3, 0).rotateZ(-s * PI / 2); g.deleteAttribute('uv'); return g; }, m = new THREE.Mesh(mergeGeometries([one(1), one(-1)]), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } }, vertexShader: 'varying vec3 vN,vP;varying float vT;void main(){vT=abs(position.x)/150.;vec4 q=modelViewMatrix*vec4(position,1.);vP=q.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*q;}', fragmentShader: 'uniform float uK;varying vec3 vN,vP;varying float vT;void main(){float f=abs(dot(normalize(vN),normalize(vP)));f*=f;float n=smoothstep(1.5,9.,length(vP));gl_FragColor=vec4(vec3(1.,.70,.34)*uK*f*n*(1.-vT)*(1.-vT)*(.35+.65*smoothstep(.0,.02,vT)),1.);}' })); m.position.y = TOP + 1.46; m.userData.live = true; m.renderOrder = 7; m.castShadow = false; return m;
  }
  lit(on) { this.on = !!on; this.flame.visible = this.glow.visible = this.on; this.beam.visible = false; }
  // ---- to walk on, and not through ----
  /** top: above this height she is not stopped by it. over: above this the camera is not */
  solid(S) {
    const put = (x, z, r, o) => { const [X, Z] = this.out(x, z); S.solids.push({ x: X, z: Z, r, ...o }); }, y = this.y; put(0, 0, R0, { top: y + .5, over: y + 5 }); put(0, 0, RT, { top: -99, over: y + TOP + .6 }); put(0, 0, 6.2, { top: -99, over: y - .4 });
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = this.foot[Math.floor(i / 26 * 48)] - .85; if (abs(sin(a) * r) > 1.9 || cos(a) < 0) put(cos(a) * r, sin(a) * r, .95, { top: y - .6 }); } for (const s of [-1, 1]) for (const k of [-.6, .7, 2]) put(this.x0 + k, s * 2.06, .95, { top: y - .6 }); /* a horse waits below */ for (const k of [.2, 1.1, 2]) put(this.x0 + k, 0, 1.0, { top: -99 });
    for (let u = .15; u < FOOT + .05; u += .09) put(cos(A0 + u) * (RAD(u / TURN * TOP) + WALK - .12), sin(A0 + u) * (RAD(u / TURN * TOP) + WALK - .12), .2, { top: y + .35 }); put(cos(A0 + FOOT) * 3.9, sin(A0 + FOOT) * 3.9, .3, { top: y + 1 });
    for (const [x, z] of [[-5.4, 1.9], [-5.4, 2.5], [-5.4, 3.1], [-5.4, 3.7], [-5.4, 4.3], [-5.4, 4.9], [-5.4, 5.5], [-4.8, 5.5], [-4.2, 5.5], [-3.6, 5.5], [-3.0, 5.5], [-2.4, 5.5], [-2, 5.5], [-2, 4.9], [-2, 4.3], [-4.8, 1.7]]) put(x + HUT[0], z + HUT[1], .30);
  }
  /** what is under her feet. y: how high she is, because the stairs pass over themselves */
  step(x, z, h, y = h) {
    const dx = x - this.x, dz = z - this.z, r = hypot(dx, dz); if (r > 13) return h; const a = atan2(dz, dx) - this.yaw, Y = y - this.y; if (Y > TOP - .5 && (r < RT + .06 || r < GAL && this.gal(a))) return this.y + TOP;
    const L = this.level(a, Y + .55); if (L >= 0 && r > RAD(L) - .25 && r < RAD(L) + WALK + .12) return this.y + L; if (r < this.rim(a) - .12) return this.y; const X = cos(a) * r, Z = abs(sin(a) * r); if (X > 0 && Z < 1.05 && X < this.x1) return max(h, this.y + min(0, this.down * ((X - this.x0) / .37 + .5))); return h;
  }
  /** which way up and down go where she stands, as angles she can face; nothing away from the stairs and the balcony */
  way(p) { const dx = p.x - this.x, dz = p.z - this.z, r = hypot(dx, dz), Y = p.y - this.y; if (r > 6 || r < 2.2 || Y < .3) return null; const w = atan2(dz, dx), L = this.level(w - this.yaw, Y + .55), on = L > .30 && Y - L < 1.6 && r > RAD(L) - .1; return on || Y > TOP - .5 ? { on, r, up: atan2(-sin(w), cos(w)), down: atan2(sin(w), -cos(w)), in: atan2(-dx, -dz) } : null; }
  /** on the stairs she follows them: a thumb need not draw the curve */
  along(p, d) { const W = this.way(p); if (!W?.on) return d; for (const q of [W.up, W.down]) if (abs(wrap(d - q)) < 1.15) return q; return d; }
  /** the camera hangs outside in the air and looks past her at the tower: it leads the curve instead of trailing into the wall */
  cam(R) { if (R.speed < .5) return null; const W = this.way(R.pos); if (!W) return null; const t = abs(wrap(R.yaw - W.up)) < PI / 2 ? W.up : W.down; if (!W.on && abs(wrap(R.yaw - t)) > .8) return null; return { d: .5, y: t + Math.sign(wrap(W.in - t)) * (.42 + R.speed / W.r / 4.5), k: 4.5, p: .20 }; }
  /** is this on the rock */
  over(x, z) { const dx = x - this.x, dz = z - this.z, r = hypot(dx, dz); return r < 9 && r < this.rim(atan2(dz, dx) - this.yaw) + .5; }
  /** nobody falls off: she stays on the stairs, behind the railing, on the rock */
  hold(p) {
    const dx = p.x - this.x, dz = p.z - this.z, r = hypot(dx, dz), Y = p.y - this.y; if (r > 10 || r < .01 || Y < -2.2) return; const w = atan2(dz, dx), a = w - this.yaw, L = this.level(a, Y + .55), on = L > .30 && Y - L < 1.6; let lo = 0, hi = 99;
    if (Y > TOP - .5 && (this.gal(a) || !(on && r > RT - .02))) { lo = .80; const e = turn(a - END), k = this.gal(a) ? ss(TAU - GAP, TAU - GAP - .16, e) : 0; hi = RT - .24 + (GAL - .30 - RT + .24) * k; } else if (on) { lo = RAD(L) + .27; hi = RAD(L) + WALK - .24; }
    else { const e = this.rim(a) - .40, X = cos(a) * r, Z = sin(a) * r; if (r <= e || Y < -1.9 && X > this.x1 - .4) return; if (X > 0 && abs(Z) < 1.5) { const c = min(.74, max(-.74, Z)); if (c !== Z) [p.x, p.z] = this.out(X, c); return; } if (Y < -.3) return; hi = e; }
    const c = min(hi, max(lo, r)); if (c !== r) { p.x = this.x + dx / r * c; p.z = this.z + dz / r * c; }
  }
  update(dt, t, me, night) {
    if (!this.on) return; const f = 1 + .06 * sin(t * 9.1) + .05 * sin(t * 23.7), k = .25 + .75 * night, dx = me.x - this.x, dz = me.z - this.z, d = hypot(dx, dz), w = this.beam.rotation.y = t * .42 % TAU, e = wrap((atan2(dz, dx) - this.yaw + w) * 2) / 2, hit = Math.exp(-((e / .10) ** 2)) * night; /* the moment it looks at her */
    this.flame.scale.set(f, 1 / f + .1 * sin(t * 13), f); this.glow.scale.setScalar((2.6 + d * .07) * f * (.30 + .70 * night) * (.80 + .75 * hit)); this.glow.material.opacity = min(1, k * (.72 + .5 * hit)); this.glow.updateMatrix(); this.flame.updateMatrix(); this.beam.visible = night > .08; this.beam.material.uniforms.uK.value = .34 * night;
  }
}
