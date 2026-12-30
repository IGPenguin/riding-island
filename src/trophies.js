// The parts of a horse's finery that stand off the coat: horns, small skulls, an anchor, splints of bone, the knots of a sash, plumes, leaves of palm.
// Each piece is one mesh on the horse's own bones, made the first time somebody wears it. The flat parts are painted in finery.js.
import * as THREE from 'three';
import { furNoise, lamp } from './hair.js';
import { BELLY } from './tack.js';
import { layers, BREATHE, COVER } from './layers.js';
const V = THREE.Vector3, { min, max, abs, sin, cos, PI, sign, hypot, atan2 } = Math, v = (x, y, z) => new V(x, y, z), UP = v(0, 1, 0), ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, BONE = lin('#d9cba8'), OLD = lin('#a08a62'), DARK = lin('#1d1410'), GOLD = lin('#d9a53a'), HORN = lin('#4a3b2c'), TIP = lin('#120e0b'), RED = lin('#8c1c1c'), GREEN = lin('#5f7a2c'), STRAW = lin('#b79a5c'), LEATHER = lin('#3a2012'), mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
/** down the face and out of it, as in the shader, to metres */
const face = (x, t, u) => v(x, 2.12 - t * .78 + u * .62, 1.08 + t * .62 + u * .78);

class Piece {
  constructor(G) { this.A = G.attributes; this.P = []; this.C = []; this.S = []; this.W = []; this.I = []; this.E = []; }
  /** the spots of one part of the coat (see PART in finery.js), a little off it */
  part(k) { const { position: p, bp, bn, skinIndex: s, skinWeight: w } = this.A, L = []; for (let i = 0; i < p.count; i++) if (bp.getW(i) === k) L.push({ p: v(p.getX(i), p.getY(i), p.getZ(i)), n: v(bn.getX(i), bn.getY(i), bn.getZ(i)), s: [s.getX(i), s.getY(i), s.getZ(i), s.getW(i)], w: [w.getX(i), w.getY(i), w.getZ(i), w.getW(i)] }); return L; }
  /** g goes with the bones of skin(p); col: a colour, or a function of the point as g was made, m: where it goes */
  add(g, col, skin, m) { const q = g.attributes.position, b = this.P.length / 3, o = v(); for (let i = 0; i < q.count; i++) { o.fromBufferAttribute(q, i); this.C.push(...(typeof col === 'function' ? col(o) : col)); if (m) o.applyMatrix4(m); this.P.push(o.x, o.y, o.z); const k = typeof skin === 'function' ? skin(o) : skin; this.S.push(...k.s); this.W.push(...k.w); this.E.push(0, 0, 0, 0); } if (g.index) for (const i of g.index.array) this.I.push(b + i); else for (let i = 0; i < q.count; i++) this.I.push(b + i); g.dispose(); }
  /** a net of spots. at(u, l): [where, colour, across -1..1, along 0..1, what it is, metres it swings]; what it is: 1 feather, 2 leaf, 3 barred feather, 4 ostrich, 5 raven, and its own number behind the point */
  sheet(nu, nl, skin, at) { const b = this.P.length / 3; for (let j = 0; j <= nl; j++) for (let i = 0; i <= nu; i++) { const [p, c, ...e] = at(i / nu * 2 - 1, j / nl), k = typeof skin === 'function' ? skin(p) : skin; this.P.push(p.x, p.y, p.z); this.C.push(...c); this.E.push(...e); this.S.push(...k.s); this.W.push(...k.w); } for (let j = 0; j < nl; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, d = a + nu + 1; this.I.push(a, a + 1, d, a + 1, d + 1, d); } this.soft = 1; }
  done() { const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', F(this.P, 3)); g.setAttribute('color', F(this.C, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.S, 4)); g.setAttribute('skinWeight', F(this.W, 4)); if (this.soft) g.setAttribute('aS', F(this.E, 4)); g.setIndex(this.I); g.computeVertexNormals(); return g; }
}
const nearest = (L, f) => { let b = L[0], m = 1e9; for (const q of L) { const e = f(q); if (e < m) { m = e; b = q; } } return b; };
/** a smooth spot between the nearest ones: f says how far off each is, r how far to look */
const soft = (L, f, r) => { const p = v(), n = v(); let k = 0; for (const q of L) { const e = f(q) / r, w = e < 3 ? Math.exp(-e * e) : 0; if (w) { p.addScaledVector(q.p, w); n.addScaledVector(q.n, w); k += w; } } const c = nearest(L, f); return k ? { p: p.divideScalar(k), n: n.normalize(), s: c.s, w: c.w } : c; };
const tube = (P, r, sides = 7, seg = 14) => { const c = new THREE.CatmullRomCurve3(P), g = new THREE.TubeGeometry(c, seg, 1, sides), p = g.attributes.position, m = v(); for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, m); const R = r(i / seg); for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; p.setXYZ(k, m.x + (p.getX(k) - m.x) * R, m.y + (p.getY(k) - m.y) * R, m.z + (p.getZ(k) - m.z) * R); } } return g; };
/** stands on a spot and looks out of it; y stays up along the coat */
const stand = (o, off, k = 1, down = 0) => { const z = o.n.clone(), y = UP.clone().addScaledVector(z, -z.y).normalize(), x = v().crossVectors(y, z); return new THREE.Matrix4().makeBasis(x, y, z).scale(v(k, k, k)).setPosition(o.p.clone().addScaledVector(z, off).addScaledVector(y, -down)); };
/** a skull a hand could close around, one unit high, looking along z: [shape, colour] of each part */
function skull() {
  const g = new THREE.SphereGeometry(1, 16, 11), p = g.attributes.position, L = [[g, o => mix(OLD, BONE, ss(-.40, .10, o.y))]]; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = ss(.1, .8, z), low = ss(.05, -.75, y); x *= .39 * (1 - .30 * low); y = y * .40 + .10; z = z * .42 + .03 * low * f; let d = 0; for (const e of [-1, 1]) d += .13 * ss(.150, .05, hypot(x - e * .155, y - .02)) * f; p.setXYZ(i, x, y, z - d); }
  for (const e of [-1, 1]) L.push([new THREE.SphereGeometry(1, 10, 7).scale(.108, .098, .10).translate(e * .152, .015, .262), DARK]); L.push([new THREE.ConeGeometry(.052, .115, 3).scale(1, 1, .7).translate(0, -.155, .365), DARK]);
  L.push([new THREE.TorusGeometry(.170, .062, 6, 12, PI).rotateX(PI / 2).scale(1, 1.5, 1.15).translate(0, -.425, .10), BONE]); for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * PI * .8 + PI * .1; for (const y of [-.262, -.335]) L.push([new THREE.BoxGeometry(.058, .062, .05).rotateY(PI / 2 - a).translate(cos(a) * .165, y, .10 + sin(a) * .21), BONE]); }
  L.push([new THREE.CylinderGeometry(.13, .13, .16, 10).translate(0, -.31, .10), DARK]); return L;
}
/** one feather. a: its root, up: where it points, n: its flat side; bend: how far the tip falls towards n, col: colour along it */
const feather = (K, skin, a, up, n, { l, w, bend = .1, kind = 1, seed = 0, sway = .05, col }) => { const x = v().crossVectors(up, n).normalize(), wide = t => w * (kind === 4 ? .25 + .75 * ss(.02, .45, t) : ss(.05, .42, t) * .92 + .08) * (1 - ss(kind === 4 ? .72 : .55, 1.02, t) ** 2 * .97); K.sheet(kind === 4 ? 4 : 2, 8, skin, (u, t) => [a.clone().addScaledVector(up, l * (t - bend * t * t * .4)).addScaledVector(n, l * bend * t * t - abs(u) * wide(t) * .28).addScaledVector(x, u * wide(t) + sin(seed * 9) * .05 * l * t * t), col(t), u, t, kind + seed * .9, sway * t ** 3]); };
/** a leaf split down from a palm frond: root, way down, its flat side */
const blade = (K, skin, P, x, w, seed, sway) => { const c = mix(GREEN, STRAW, ss(.30, .95, seed)), n = P.length - 1; K.sheet(2, n, skin, (u, t) => { const k = Math.round(t * n), q = P[k]; return [q.p.clone().addScaledVector(x, u * w * (1 - .94 * t ** 3) * (.55 + .45 * ss(0, .2, t))).addScaledVector(q.n, -abs(u) * w * .35), mix(c, STRAW, .45 * t * t), u, t, 2 + seed * .9, sway * t * t]; }); };
/** four plumes for the poll: they stand in the dip of the brow band, clear of the ears, or narrow between them, wherever those turn */
const PLUMES = {
  hen: { fan: [[-36, .100, .0165], [-14, .138, .0195], [6, .156, .0205], [25, .126, .019], [47, .095, .0165], [-4, .098, .019], [16, .088, .018]], root: .010, x: .010, tilt: -22, kind: 3, sway: .020, col: i => t => mix(lin('#e8dcc0'), lin(i % 3 ? '#6b4526' : '#94683c'), ss(.05, .30, t)), tie: LEATHER },
  island: { fan: Array.from({ length: 11 }, (_, i) => [(i - 5) * 12.4, .205 - .0021 * (i - 5) ** 2, .0165]).concat(Array.from({ length: 8 }, (_, i) => [(i - 3.5) * 15, .105, .0145])), root: .030, tilt: -23, kind: 1, sway: .040, col: (i, n) => t => mix(mix(lin('#8a6a44'), lin('#efe4cc'), ss(.04, .22, t)), lin(i > 10 ? ['#1f8a8a', '#d9a02c'][i % 2] : ['#d4452c', '#1f8a8a', '#d9a02c'][abs(i - 5) % 3]), ss(.60, .72, t)), tie: lin('#9c7a48'), flowers: 1 },
  raven: { comb: 10, l: .185, w: .0165, tilt: -14, kind: 5, sway: .075, col: () => t => mix(lin('#0b0b10'), lin('#15151f'), t), tie: lin('#141214') },
  parade: { fan: [[0, .275, .034], [-15, .255, .032], [15, .255, .032], [-30, .215, .030], [30, .215, .030], [-7, .195, .029], [8, .190, .029], [-22, .165, .027], [23, .165, .027], [-40, .140, .024], [40, .140, .024], [0, .125, .025], [-14, .110, .023], [14, .110, .023]], root: .018, tilt: -23, kind: 4, bend: .17, sway: .042, col: i => t => i > 10 ? mix(lin('#5c0d14'), lin('#b3202a'), t) : i > 4 && i < 9 ? mix(lin('#c99a3a'), lin('#efd9a0'), t) : lin('#f3ede0'), tie: GOLD, cup: 1 },
};
function plume(K, bones, o) {
  const s = { s: [bones.findIndex(b => b.name === 'Head'), 0, 0, 0], w: [1, 0, 0, 0] }, A = v(0, -.78, .62), O = v(0, .62, .78), X = v(1, 0, 0), dir = (a, tilt) => O.clone().multiplyScalar(cos(a)).addScaledVector(X, sin(a)).addScaledVector(A, Math.tan(tilt)).normalize(), rad = PI / 180;
  if (o.comb) { const M = K.part(0).filter(q => abs(q.p.x) < .03), R = t => soft(M, q => hypot(q.p.x, (q.p.z - 1.08) * .62 - (q.p.y - 2.12) * .78 - t), .010).p.setX(0); for (let i = 0; i < o.comb; i++) for (const e of [-1, 1]) { const f = (i + (e > 0 ? .5 : 0)) / o.comb, t = .098 - .088 * f, l = o.l * (.62 + .38 * sin(PI * min(1, f * .95 + .18))) * (e > 0 ? .88 : 1), up = dir(e * .025, (o.tilt + 10 - 26 * f) * rad), n = X.clone().multiplyScalar(e); feather(K, s, R(t).add(v(e * .0025, -.004, 0)), up, n, { l, w: o.w, bend: .012, kind: o.kind, seed: (i * .37 + (e > 0 ? .2 : 0)) % 1, sway: o.sway * l / o.l, col: o.col(i) }); } K.add(tube([.104, .080, .055, .030, .006].map(t => R(t).addScaledVector(O, .004)), () => .0068, 7, 18), o.tie, s); return; }
  const c = face(o.x || 0, .141, .113); o.fan.forEach(([deg, l, w], i) => { const a = deg * rad, up = dir(a, (o.tilt + (i > 4 && l < .2 ? 5 : 0)) * rad), n = A.clone().addScaledVector(up, -A.dot(up)).normalize(); feather(K, s, c.clone().addScaledVector(X, sin(a) * o.root).addScaledVector(O, (cos(a) - 1) * o.root * .6 - .004).addScaledVector(A, .0016 * (i % 3) + (l < .13 ? .004 : 0)), up, n, { l, w, bend: o.bend ?? .10, kind: o.kind, seed: i * .381 % 1, sway: o.sway * min(1, l / .2), col: o.col(i) }); });
  if (o.cup) { const m = new THREE.Matrix4().makeBasis(X, O, A.clone().negate()).setPosition(c); K.add(new THREE.CylinderGeometry(.026, .017, .030, 16, 1).scale(1, 1, .55).translate(0, .006, 0), GOLD, s, m); K.add(new THREE.TorusGeometry(.026, .0032, 6, 20).rotateX(PI / 2).scale(1, 1, .55).translate(0, .021, 0), lin('#f0c860'), s, m); K.add(new THREE.SphereGeometry(.0085, 10, 8).scale(1, 1.2, .6).translate(0, .005, -.0115), lin('#a01024'), s, m); }
  else { const w = o.flowers ? .030 : .011; K.add(tube([v(-w, 0, 0), v(-w * .5, .003, 0), v(w * .5, .003, 0), v(w, 0, 0)].map(q => q.add(c).addScaledVector(A, .004).addScaledVector(O, .004)), t => .0075 * (.6 + .4 * sin(PI * t)), 7, 10), o.tie, s); }
  if (o.flowers) for (const e of [-1, 1]) { const b = nearest(K.part(0), q => (q.p.x - e * .078) ** 2 + ((q.p.z - 1.08) * .62 - (q.p.y - 2.12) * .78 - .092) ** 2), m = stand(b, .012); for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI, y = v(cos(a), sin(a), 0), x = v(-sin(a), cos(a), 0); K.sheet(2, 3, s, (u, t) => [y.clone().multiplyScalar(.004 + .021 * t).addScaledVector(x, u * .0095 * sin(PI * min(.93, .12 + t * .80))).add(v(0, 0, .004 + .008 * t - .004 * abs(u))).applyMatrix4(m), mix(lin('#f2c33a'), lin('#d8344e'), ss(.05, .35, t)), u, t, 2.99, 0]); } K.add(new THREE.SphereGeometry(.0048, 8, 6).translate(0, 0, .0075), lin('#f0c030'), s, m); }
}
const MAKE = {
  hen: (K, b) => plume(K, b, PLUMES.hen), island: (K, b) => plume(K, b, PLUMES.island), raven: (K, b) => plume(K, b, PLUMES.raven), parade: (K, b) => plume(K, b, PLUMES.parade),
  /** the velvet mask: a padded crest before the ears, and a tassel on each cheek */
  crest(K, bones) {
    const s = { s: [bones.findIndex(b => b.name === 'Head'), 0, 0, 0], w: [1, 0, 0, 0] }, VEL = lin('#16245e'), A = v(0, -.78, .62), O = v(0, .62, .78), L = K.part(0); for (let i = -2; i <= 2; i++) { const a = i * .34, h = .030 - .004 * abs(i), m = new THREE.Matrix4().makeBasis(v(cos(a), 0, 0).addScaledVector(O, -sin(a)), O.clone().multiplyScalar(cos(a)).add(v(sin(a), 0, 0)), A.clone().negate()).setPosition(face(i * .0165, .100, .112 - .0025 * i * i)); K.add(new THREE.SphereGeometry(1, 12, 9).scale(.0142, h, .0135).translate(0, h * .8, 0), o => mix(VEL, lin('#2c3f8c'), ss(h, h * 1.9, o.y)), s, m); K.add(new THREE.SphereGeometry(.0062, 9, 7).translate(0, h * 1.84, 0), lin('#efe6d6'), s, m); }
    K.add(tube([-.044, -.022, 0, .022, .044].map(x => face(x, .096, .113 - x * x * 5)), () => .0052, 7, 20), GOLD, s);
    for (const e of [-1, 1]) for (const t of [.200, .330]) { const lo = t < .3 ? -.052 : -.022, b = nearest(L, q => (((q.p.z - 1.08) * .62 - (q.p.y - 2.12) * .78 - t) ** 2 + ((q.p.z - 1.08) * .78 + (q.p.y - 2.12) * .62 - lo) ** 2) + (q.p.x * e > 0 ? 0 : 9)), a = b.p.clone().addScaledVector(b.n, .017), D = (k, r, y) => a.clone().add(v(cos(k) * r + e * y * .10, -y, sin(k) * r)); K.add(new THREE.SphereGeometry(.0080, 9, 7).translate(a.x, a.y - .008, a.z), GOLD, s); for (let k = 0; k < 9; k++) { const g = k / 9 * 2 * PI; K.sheet(2, 3, s, (u, q) => [D(g + u * .30, .0045 + .0062 * q, .012 + .044 * q), mix(GOLD, lin('#a87420'), k % 2 * .7), 0, q, 0, .010 * q * q]); } }
  },
  /** short palm leaves from the brow band out over the eyes */
  visor(K, bones) {
    const s = { s: [bones.findIndex(b => b.name === 'Head'), 0, 0, 0], w: [1, 0, 0, 0] }, L = K.part(0).filter(q => q.p.y < 2.16), A = v(0, -.78, .62), T = q => (q.p.z - 1.08) * .62 - (q.p.y - 2.12) * .78, W = q => (q.p.z - 1.08) * .78 + (q.p.y - 2.12) * .62, way = q => q.p.x > 0 ? abs(q.p.x) + max(0, .075 - W(q)) : -abs(q.p.x) - max(0, .075 - W(q));
    for (const [row, N, len] of [[0, 21, .088], [1, 20, .066]]) for (let i = 0; i < N; i++) { const x = ((i + .5) / N * 2 - 1) * .150, o = soft(L, q => hypot(way(q) - x, T(q) - (.103 - .12 * W(q))), .010), r = (i * .618 + row * .3) % 1, l = len * (.86 + .28 * r) * (1 + .38 * ss(.065, .105, abs(x))), side = v().crossVectors(A, o.n).normalize(), d = A.clone().addScaledVector(o.n, -A.dot(o.n)).normalize(), P = [0, .25, .5, .75, 1].map(t => ({ p: o.p.clone().addScaledVector(o.n, .008 + row * .003 + l * (.62 * t - .24 * t * t)).addScaledVector(d, l * (.90 * t)).addScaledVector(side, (r - .5) * .010 * t), n: o.n })); blade(K, s, P, side, .0078, r, .007); }
  },
  /** leaves over the croup in three rows, green and dry */
  leaves(K) {
    const L = K.part(1).filter(q => q.p.z < -.20), skin = p => nearest(L, q => q.p.distanceToSquared(p)); for (const [row, dn, len, off] of [[0, .275, .250, .006], [1, .180, .165, .015], [2, .085, .140, .024]]) for (const e of [-1, 1]) { const S = L.filter(q => q.p.x * e > 0), N = 22; for (let i = 0; i < N; i++) { const r = (i * .618 + row * .37 + (e > 0 ? .2 : 0)) % 1, z = -.292 - (i + .5 * (row % 2) + .3 * r) / N * .390, l = len * (.84 + .32 * r), on = [0, .25, .5, .75, 1].map(t => soft(S, q => hypot(q.p.z - z + .020 * t * t, 1.640 - q.p.y - dn - l * t), .014)); blade(K, skin, on.map((o, k) => ({ p: o.p.clone().setZ(z - .020 * (k / 4) ** 2 * (1 + r)).setY(1.640 - dn - l * k / 4).addScaledVector(o.n, off + .005 * k * (.6 + r)), n: o.n })), v(0, 0, 1), .0105, r, .034); } }
  },
  /** halves of coconut and clams under a plait */
  garland(K) {
    const L = K.part(2).filter(q => q.p.z > .30), at = (a, dy) => soft(L, q => hypot((atan2(q.p.x, q.p.z - .42) - a) * .30, q.p.y - (line(q.p.z) - dy)), .016), NUT = lin('#4a2e1a');
    for (const [a, r] of [[0, .030], [.52, .024], [-.52, .024], [1.02, .021], [-1.02, .021]]) { const o = at(a, .040), m = stand(o, .012); K.add(new THREE.CylinderGeometry(r, r * .90, .010, 22, 1).rotateX(PI / 2), NUT, o, m); K.add(new THREE.TorusGeometry(r * .92, .0034, 6, 24).translate(0, 0, .005), lin('#6b4528'), o, m); K.add(new THREE.SphereGeometry(r * .88, 16, 5, 0, 2 * PI, 0, PI / 2).rotateX(PI / 2).scale(1, 1, .30).translate(0, 0, .004), q => mix(lin('#7a5230'), NUT, .5 + .5 * sin(q.x * 420 + sin(q.y * 160) * 1.5)), o, m); for (const e of [-1, 1]) K.add(new THREE.CircleGeometry(r * .10, 8).translate(e * r * .24, r * .42, .0050 + r * .235), DARK, o, m); }
    for (const a of [.26, -.26, .77, -.77]) { const o = at(a, .046), m = stand(o, .010), g = new THREE.PlaneGeometry(1, 1, 22, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, q = p.getY(i) + .5, f = u * 1.18, R = .040 * q * (1 + .035 * cos(u * 25) * q), up = sin(PI * min(1, q * .92 + .06)) * .0105 * (1 - .55 * u * u) + .0011 * cos(u * 25) * q; p.setXYZ(i, sin(f) * R, .020 - cos(f) * R, up); } K.add(g, q => mix(lin('#f1e4d2'), lin('#c98a72'), .5 + .5 * sin(hypot(q.x, q.y - .020) * 620)), o, m); }
  },
  /** the horns of an ox, out from the forehead in front of the ears */
  horns(K, bones) {
    const s = { s: [bones.findIndex(b => b.name === 'Head'), 0, 0, 0], w: [1, 0, 0, 0] }; for (const e of [-1, 1]) {
      const a = face(e * .030, .112, .086), P = [a, a.clone().add(v(e * .055, .012, .006)), a.clone().add(v(e * .125, .026, .020)), a.clone().add(v(e * .178, .080, .040)), a.clone().add(v(e * .186, .158, .062)), a.clone().add(v(e * .166, .220, .078))];
      K.add(tube(P, t => .0245 * (1 - t) ** .72 + .0022 + .0012 * sin(t * 95) * (1 - t) * (t < .55 ? 1 : 0), 10, 34), o => { const q = ss(.05, .24, abs(o.x) + max(0, o.y - a.y) * .8); return mix(mix(OLD, HORN, ss(0, .45, q)), TIP, ss(.55, 1, q)); }, s);
      K.add(new THREE.TorusGeometry(.0262, .0062, 6, 16).rotateY(PI / 2).translate(a.x + e * .030, a.y + .005, a.z + .003), LEATHER, s);
    }
  },
  /** five skulls on a strap, teeth between them */
  skulls(K) {
    const L = K.part(2).filter(q => q.p.z > .30), at = (a, dy) => soft(L, q => hypot((atan2(q.p.x, q.p.z - .42) - a) * .30, q.p.y - (line(q.p.z) - dy)), .016);
    for (const [a, h] of [[0, .098], [.40, .080], [-.40, .080], [.78, .068], [-.78, .068]]) { const o = at(a, .040), m = stand(o, .022 + h * .10, h); for (const [g, c] of skull()) K.add(g, c, o, m); }
    for (const e of [-1, 1]) for (const a of [.15, .21, .27, .54, .60, .66, .90, .97, 1.04, 1.11]) { const o = at(e * a, .008), l = .036 + .010 * sin(a * 40), m = stand(o, .008); K.add(new THREE.ConeGeometry(.0072, l, 7).rotateX(PI).translate(0, -l / 2, 0).rotateX(-.10), q => mix(OLD, BONE, ss(0, -.018, q.y)), o, m); }
  },
  /** a small anchor under a ring of rope */
  anchor(K) {
    const L = K.part(2).filter(q => q.p.z > .30 && abs(q.p.x) < .12), o = soft(L, q => hypot(q.p.x, q.p.y - (line(q.p.z) - .105)), .020), m = stand(o, .016), put = (g, c = GOLD) => K.add(g, c, o, m);
    put(new THREE.CylinderGeometry(.0062, .0078, .100, 9)); put(new THREE.CylinderGeometry(.0050, .0050, .066, 8).rotateZ(PI / 2).translate(0, .034, 0)); for (const e of [-1, 1]) put(new THREE.SphereGeometry(.0078, 9, 7).translate(e * .035, .034, 0));
    put(new THREE.TorusGeometry(.0125, .0034, 7, 18).translate(0, .061, 0)); put(new THREE.TorusGeometry(.043, .0066, 8, 22, PI * .80).rotateZ(PI * 1.10).translate(0, -.012, 0));
    for (const e of [-1, 1]) put(new THREE.ConeGeometry(.0165, .034, 4).scale(1, 1, .42).rotateZ(-e * .42).translate(e * .0440, -.012, 0)); put(new THREE.ConeGeometry(.0088, .022, 8).rotateX(PI).translate(0, -.060, 0));
    put(tube([v(-.012, .034, .004), v(.010, .010, .010), v(-.011, -.012, .009), v(.010, -.032, .009)], () => .0032, 6, 26), lin('#a88c5c'));
  },
  /** long bones round each leg, lashed on with hide */
  splints(K) {
    const L = K.part(3); for (const leg of legs(L)) { const ring = (y, off) => a => { const c = leg.mid(y), o = soft(leg.L, q => hypot((((atan2(q.p.x - c.x, q.p.z - c.z) - a + PI * 3) % (2 * PI)) - PI) * .045, q.p.y - y), .009); return { ...o, p: o.p.clone().addScaledVector(o.n, off) }; }, skin = p => nearest(leg.L, q => q.p.distanceToSquared(p)), N = 7;
      for (let k = 0; k < N; k++) { const a = (k + .5) / N * 2 * PI, long = .010 * sin(k * 2.7), Y = [.472 + long, .410, .345, .285, .240 - long], on = Y.map(y => ring(y, .0060)(a).p), P = on.map((p, i) => p.clone().lerp(on[0].clone().lerp(on[4], (Y[0] - Y[i]) / (Y[0] - Y[4])), .55)), c = mix(BONE, OLD, .30 * abs(sin(k * 5.1)));
        K.add(tube(P, t => .0072 + .0030 * ss(.17, .02, min(t, 1 - t)), 5, 6), c, skin); for (const i of [0, 4]) for (const e of [-1, 1]) K.add(new THREE.SphereGeometry(.0072, 6, 4).translate(P[i].x + cos(a) * e * .0052, P[i].y, P[i].z - sin(a) * e * .0052), c, skin); }
      for (const y of [.428, .420, .300, .292]) { const f = ring(y, .0180), P = Array.from({ length: 13 }, (_, i) => f(i / 12 * 2 * PI).p); K.add(tube(P, () => .0040, 4, 18), LEATHER, skin); }
    }
  },
  /** the sash ends in a knot on the outside of each leg */
  knots(K) {
    const L = K.part(3); for (const leg of legs(L)) { const e = leg.side, o = soft(leg.L.filter(q => q.n.x * e > .6), q => abs(q.p.y - .452) + abs(q.p.z - leg.mid(.452).z) * .5, .012), m = stand(o, .004); K.add(new THREE.SphereGeometry(.0150, 12, 9).scale(1.05, .82, .75), RED, o, m);
      for (const [x, l, w] of [[-.35, .086, .020], [.30, .066, .017]]) { const g = new THREE.PlaneGeometry(1, 1, 2, 7).translate(0, -.5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = -p.getY(i), u = p.getX(i); p.setXYZ(i, u * w * (.55 + .6 * t) + x * l * t, -t * l + (t > .99 ? abs(u) * .014 : 0), .008 + .010 * sin(t * 4) * (1 - .4 * t) + .0025 * cos(u * 5)); } K.add(g, q => mix(RED, lin('#d8c49a'), abs(q.y + l * .84) < .004 ? .9 : 0), o, m); } }
  },
};
/** how high the breast strap lies: the same line as in the shader */
const line = z => z < .52 ? 1.5 - .165 * (z - .30) / .22 : z < .76 ? 1.335 - .10 * (z - .52) / .24 : 1.235 - .10 * (z - .76);
/** the four legs: their spots, and where the middle of each is at a height */
const legs = L => [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => { const l = L.filter(q => q.p.x * x > 0 && q.p.z * z > 0), C = new Map(), mid = y => { const k = Math.round(y * 100); if (!C.has(k)) { const n = l.filter(q => abs(q.p.y - y) < .02), X = n.map(q => q.p.x), Z = n.map(q => q.p.z); C.set(k, v((min(...X) + max(...X)) / 2, y, (min(...Z) + max(...Z)) / 2)); } return C.get(k); }; return { L: l, mid, side: x }; });
/** feathers and leaves. They hang on the spring of the mane: the air at a gallop lays them back, a nod of the head shakes them */
function softMat(q, U) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .78 }); m.onBeforeCompile = s => {
    lamp(s); s.uniforms.uFur = { value: furNoise() }; s.uniforms.uFall = U?.uFall || { value: v(0, -.55, 0) }; s.uniforms.uHair = U?.uHair || { value: new THREE.Vector4(1, 0, 0, 0) }; s.uniforms.uBelly = q.belly; Object.assign(s.uniforms, layers(q.belly));
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS;varying vec4 vS;varying vec3 vTr;uniform vec3 uFall;uniform vec4 uHair;' + BELLY + BREATHE).replace('#include <begin_vertex>', `#include <begin_vertex>
      vTr=position;vS=aS;if(position.y<1.7){transformed+=breathe(position,normal);transformed=belly(transformed);}if(aS.w!=0.){float bk=clamp(-uFall.z*.42,-.15,1.),nd=clamp((uFall.y+.55)*.5,-1.,1.),fl=sin(uHair.z*(4.+fract(aS.z)*4.)+aS.z*40.+position.x*20.)*(.08+.16*min(uHair.w,1.)+.12*bk);
      transformed+=position.z<0.?aS.w*(vec3(0.,.30,-.80)*(bk+abs(fl))+vec3(sign(position.x)*(.25*bk+.6*abs(fl)+.4*abs(nd)),.3*nd,.5*fl)):aS.w*(vec3(0.,.78,-.62)*clamp(bk+nd*.3+fl*.6,-.5,1.)+vec3(fl*.4+clamp(uFall.x,-1.,1.)*.2,0.,0.));}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vS;varying vec3 vTr;uniform highp sampler3D uFur;' + COVER).replace('#include <color_fragment>', `#include <color_fragment>
      if(vTr.z<0.&&(under(vTr)||uSd>.5&&uSd<5.5&&vTr.z>(uSd<1.5?-.412:uSd<2.5||uSd>4.5?-.312:-.352)))discard; /* leaves behind a saddle cloth begin behind it */
      {float k=floor(vS.z),sd=fract(vS.z)*37.,u=abs(vS.x),y=vS.y;vec4 a=texture(uFur,vTr*55./32.),b=texture(uFur,vTr*190./32.);if(k<.5)diffuseColor.rgb*=.62+.42*a.r+.30*b.g;else if(k>1.5&&k<2.5)diffuseColor.rgb*=(.58+.40*a.r+.30*b.g)*(1.-.35*smoothstep(.12,.0,u))*(.90+.16*sin(vS.x*22.));
      else{float s=y-u*.10,q=s*(k>3.5&&k<4.5?47.:13.)+sd,h=fract(sin(floor(q)*12.9+step(0.,vS.x)*4.)*43.7),sl=abs(fract(q)-.5),wd=smoothstep(.45,.12,sl);if(k>3.5&&k<4.5?u>.70+.30*wd*(.35+.65*h):h>.62&&u>.45&&sl>.5-.10*(u-.35))discard;
        float ba=.5+.5*sin(s*430.+sd);diffuseColor.rgb*=(.62+.22*mix(.5,ba,smoothstep(1.2,.4,fwidth(s)*70.))+.34*a.r)*(1.-.22*u*step(k,3.5));if(k>2.5&&k<3.5){float bar=smoothstep(-.15,.25,sin(s*26.+sd));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.60,.42)*(.6+.5*a.r),bar*.75*smoothstep(.12,.25,y));}
        if(k>4.5)diffuseColor.rgb+=vec3(.006,.013,.036)*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.5)*2.;diffuseColor.rgb=mix(diffuseColor.rgb,k>4.5?vec3(.004):vec3(.55,.45,.30),smoothstep(.075,.035,u)*.55*(1.-y*.7));if(!gl_FrontFacing)diffuseColor.rgb*=.86;} }`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vS.z>5.?.42:roughness;');
  }; m.customProgramCacheKey = () => 'plume2'; return m;
}
let RAW = null, METAL = null; const mat = metal => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: metal ? .30 : .66, metalness: metal ? .88 : 0 }); m.onBeforeCompile = s => { lamp(s); s.uniforms.uFur = { value: furNoise() }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTr=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTr;uniform highp sampler3D uFur;').replace('#include <color_fragment>', '#include <color_fragment>\n{vec4 a=texture(uFur,vTr*55./32.),b=texture(uFur,vTr*190./32.);diffuseColor.rgb*=.62+.42*a.r+.30*b.g;}'); }; m.customProgramCacheKey = () => 'trophy'; return m; };
/** which shape belongs to which piece: place and number, as in FINERY */
const SHAPES = { fm: { 6: 'horns', 8: 'crest', 10: 'hen', 11: 'island', 12: 'raven', 13: 'parade', 14: 'visor' }, fs: { 6: 'leaves' }, fb: { 4: 'skulls', 5: 'anchor', 6: 'garland' }, fl: { 3: 'splints', 4: 'knots' } }, SHADY = new Set(['horns', 'hen', 'island', 'raven', 'parade', 'visor']), GEO = {};
/** shows what belongs to the pieces worn. q: the finery of one horse, fine: their numbers */
export function trophies(q, fine) {
  const on = new Set(); for (const [at, n] of Object.entries(fine)) { const k = SHAPES[at]?.[n]; if (k) on.add(k); } const T = q.trophies ??= {}; let U = null; q.parent?.traverse(m => U ||= m.material?.userData?.hair);
  for (const k of on) if (!T[k]) { const g = GEO[k] ??= (() => { const K = new Piece(q.geometry); MAKE[k](K, q.skeleton.bones); return K.done(); })(), m = T[k] = new THREE.SkinnedMesh(g, g.attributes.aS ? softMat(q, U) : k === 'anchor' ? METAL ??= mat(1) : RAW ??= mat(0)); m.bind(q.skeleton, q.bindMatrix); m.receiveShadow = true; m.castShadow = SHADY.has(k); q.add(m); }
  if (U?.uTuck) U.uTuck.value = fine.fm > 4 && (fine.fm < 10 || U.uZeb.value > .9) ? 1 : 0; /* a zebra's stiff tuft would lie over the band */
  for (const k in T) { T[k].visible = on.has(k); T[k].userData.ball = q.userData.ball; }
}
