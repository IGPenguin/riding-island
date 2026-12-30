// The mended cart: two wheels, a bed of old and new boards, two shafts, and the ropes that tie a horse between them.
// Its own frame: z runs forward to the horse, y = 0 is the axle. What lies on it is drawn anew whenever that changes.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { board, raw, iron } from './remains.js';
import { greywood } from './marks.js';
import { paint } from './props.js';
import { boulder, dice } from './rock.js';
import { fieldstone, straw } from './matter.js';
import { campWood, plankUv } from './landcamp.js';
import { timber } from './landwood.js';
import { frondTexture } from './world.js';
import { Strands } from './hitch.js';
import { over } from './layers.js';
import { noise } from './island.js';
const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), { sin, cos, min, max, abs, hypot, atan2, PI } = Math;
/** metres. R: radius of a wheel, W: from the middle to a wheel, BED: the boards above the axle, FRONT and BACK: its ends */
export const R = .638, W = .74, BED = .150, FRONT = .94, BACK = -1.02;
/** L: axle to the loops that carry the shafts, UP: how high those are above the axle, TIP: the ends of the shafts, X: how far apart */
export const L = 2.33, UP = .31, TIP = 2.92, X = .465;
/** the board she sits on and the one for her boots: how high its top is, and where */
export const SEAT = [.692, .815], STEP = [.158, 1.265];
/** along the shafts: how high above the axle */
/** wide enough for hips and boots, and drawn in towards the shoulder */
export const shaftX = z => { const t = min(1, max(0, (z - 2.15) / .7)); return X - .038 * t * t * (3 - 2 * t); };
export const shaftY = z => { const t = min(1, max(0, (z - .85) / 1.55)); return .062 + (UP - .062) * t * t * (3 - 2 * t); };
const pale = (g, k = [1.55, 1.32, .98]) => { const c = g.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * k[0], c.getY(i) * k[1], c.getZ(i) * k[2]); return g; };
/** turns of rope round a shaft, darker in the grooves */
const wound = (x, y, z, r, n = 4) => { const G = []; for (let i = 0; i < n; i++) G.push(raw(paint(new THREE.TorusGeometry(r, .0095, 6, 16).translate(0, 0, (i - (n - 1) / 2) * .019), (a, b) => { const k = .62 + .5 * abs(sin(atan2(b, a) * 9 + i)); return [1.10 * k, .84 * k, .52 * k]; })).translate(x, y, z)); return G; };
/** board() can only stand on edge along x: one that runs along z is made that way and then turned */
const along = (a, b, ...o) => board(v(a.z, a.y, -a.x), v(b.z, b.y, -b.x), ...o).rotateY(-PI / 2);
function body() {
  const l = [], q = dice(4711); // the bed: six boards along, two of them new
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .176, b = along(v(x, BED - .016, BACK + .02 * q()), v(x, BED - .016, FRONT - .02 * q()), .166, .028, 10 + i); l.push(i === 1 || i === 4 ? pale(b) : b); }
  for (const z of [-.78, -.02, .74]) l.push(board(v(-.53, BED - .055, z), v(.53, BED - .055, z), .075, .05, 60 + z * 10));
  for (const s of [-1, 1]) {
    for (const z of [BACK + .10, -.02, FRONT - .08]) l.push(board(v(s * .505, .06, z), v(s * .565, .66, z), .06, .042, 40 + z * 9 + s));
    for (const [y, k] of [[.30, 0], [.46, 1], [.60, 0]]) { const x = s * (.515 + (y - .06) * .10), b = along(v(x, y, BACK), v(x, y, FRONT), .115, .022, 30 + y * 90 + s, PI / 2); l.push(k && s > 0 ? pale(b, [1.45, 1.25, .95]) : b); }
    const P = []; for (let i = 0; i <= 12; i++) { const z = -.92 + (TIP + .92) * i / 12, e = max(0, (z - 2.45) / .47); P.push(v(s * shaftX(z), shaftY(z) - .035 * e * e + .006 * sin(i * 1.7 + s), z)); }
    l.push(pale(raw(timber(P, t => .036 - .011 * t + .002 * sin(t * 21), { seg: 9, rings: 34, rough: .10, seed: 91 + s, cap: [1, 1] })), [1.30, 1.16, .92]));
    for (const [z, n] of [[-.78, 5], [.74, 5], [L, 6], [L + .54, 4], [L - .43, 4]]) l.push(...wound(s * shaftX(z), shaftY(z) - (z > 2.45 ? .035 * ((z - 2.45) / .47) ** 2 : 0), z, .040 - .008 * max(0, z / TIP), n));
  }
  for (const [y, w] of [[.26, .17], [.45, .15]]) l.push(board(v(-.55, y, FRONT + .012), v(.55, y, FRONT + .012), w, .024, 70 + y * 10, PI / 2));
  l.push(pale(board(v(-.63, SEAT[0] - .015, SEAT[1]), v(.63, SEAT[0] - .015, SEAT[1]), .25, .030, 63), [1.35, 1.2, .95]), board(v(-.53, STEP[0] - .013, STEP[1]), v(.53, STEP[0] - .013, STEP[1]), .19, .026, 64)); for (const s of [-1, 1]) l.push(...wound(s * shaftX(STEP[1]), shaftY(STEP[1]) + .012, STEP[1] + .02, .048, 3));
  l.push(pale(board(v(-.545, .225, BACK - .012), v(.545, .235, BACK - .012), .13, .024, 81, PI / 2)));
  l.push(iron(new THREE.CylinderGeometry(.030, .030, W * 2 + .16, 9).rotateZ(PI / 2)), board(v(-W + .12, .012, 0), v(W - .12, .012, 0), .085, .075, 77));
  return mergeGeometries(l);
}
/** upright in the y z plane, its axle along x. Three of the spokes are new */
const wheel = remains => { const l = remains.wheel(.59, 3).map(g => g.rotateY(PI / 2)); for (const i of [2, 5, 9]) pale(l[i], [1.5, 1.28, .95]); for (const s of [-1, 1]) l.push(iron(new THREE.CylinderGeometry(.036, .042, .045, 9).rotateZ(PI / 2).translate(s * .128, 0, 0))); return mergeGeometries(l); };

/** a heap: broad below, rounded on top, with stalks sticking out */
function heap(w, h, d, n, seed, col, len, wide) {
  const q = dice(seed), P = [], N = [], C = [], box = x => Math.sign(x) * abs(x) ** .74, on = (x, y, z, o = 1) => { const k = o * (.86 + .34 * noise(x * 2.6 + seed, z * 2.6 + y)); return [box(x) * w * min(1, k), y ** .85 * h * k, box(z) * d * min(1.04, k)]; };
  const g0 = new THREE.SphereGeometry(1, 18, 10, 0, 2 * PI, 0, PI / 2), p = g0.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...on(p.getX(i), max(0, p.getY(i)), p.getZ(i), .95)); g0.computeVertexNormals(); const skin = raw(paint(g0, (x, y, z) => { const k = .30 + .22 * noise(x * 31, z * 27 + y * 19); return [col[0] * k * 1.15, col[1] * k * .95, col[2] * k * .8]; }));
  for (let i = 0; i < n; i++) { // a stalk lies on the heap, bends over it, and its ends stand off a little
    const a = q() * 6.283, y = q() ** .8, r = Math.sqrt(1 - y * y), x = r * cos(a), z = r * sin(a), o = on(x, y, z), b = q() * 6.283, l = len * q.r(.6, 1.25), t = q.r(.60, 1.22), W2 = wide * q.r(.6, 1.2), u = v(x / w, y / h + .4, z / d).normalize(), e = v(cos(b), 0, sin(b)), f = v(0, 0, 0); e.addScaledVector(u, -e.dot(u)).normalize(); f.crossVectors(u, e); const lift = q.r(-.02, .05);
    const at = (k, s) => { const c = (k - .5) * 2, m = .012 + lift * c * c - .10 * l * c * c; return [0, 1, 2].map(i => o[i] + e.getComponent(i) * l * .5 * c + f.getComponent(i) * s * W2 * (1 - .5 * abs(c)) + u.getComponent(i) * m); };
    for (const [k0, k1] of [[0, .5], [.5, 1]]) { const A = at(k0, -1), B = at(k0, 1), D = at(k1, -1), E = at(k1, 1); for (const c of [A, B, D, B, E, D]) { P.push(...c); N.push(u.x, u.y, u.z); C.push(col[0] * t, col[1] * t, col[2] * t); } }
  }
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return mergeGeometries([skin, g]);
}
const tint = (g, r) => { const n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(r), 3)); return g; };
/** a round piece along x or z, with its cut ends */
const round = (r, l, along, k, seed) => timber(along === 'z' ? [v(0, 0, -l / 2), v(.012, .008, 0), v(0, 0, l / 2)] : [v(-l / 2, 0, 0), v(0, .008, .010), v(l / 2, 0, 0)], t => r * (1.04 - .08 * t), { seg: 10, rings: 7, rough: .10, seed, cap: [1, 1], col: () => k });
/** timber() has no flat list, boxes have one: all of them without, or they cannot be one drawing */
const alike = l => mergeGeometries(l.map(g => { const e = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(e.attributes)) if (!['position', 'normal', 'color', 'uv'].includes(k)) e.deleteAttribute(k); return e; }));

const MAT = {};
/** stains and grain belong to the wood: elsewhere they are laid over the island, and something that moves would swim through them */
const own = m => { const f = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { f.call(m, s, r); s.vertexShader = s.vertexShader.replace('vR=(mm*vec4(position,1.)).xyz;vRn=normalize(mat3(mm)*normal);', 'vR=position+vec3(3.1,1.7,5.3);vRn=normal;'); }; m.customProgramCacheKey = () => k + 'own'; return m; };
/** all of them, so that the graphics card knows them before the first load */
export const cartMats = () => [MAT.grey ??= own(greywood()), MAT.wood ??= own(campWood()), MAT.stone ??= own(fieldstone()), MAT.straw ??= own(straw()), MAT.leaf ??= new THREE.MeshStandardMaterial({ map: frondTexture(), alphaTest: .35, side: THREE.DoubleSide, roughness: .95, vertexColors: true, color: '#d8cf8c' })];
export class CartShape {
  constructor(group, remains) {
    this.group = new THREE.Group(); this.group.visible = false; group.add(this.group); const [M] = cartMats(), put = (g, m, p) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    this.body = new THREE.Group(); this.body.rotation.order = 'YXZ'; this.group.add(this.body); put(body(), M, this.body); const w = wheel(remains); this.wheels = [1, -1].map(s => { const o = put(w, M, this.body); o.position.x = s * W; return o; });
    this.goods = new THREE.Group(); this.goods.position.y = BED; this.body.add(this.goods); this.kit = new Kit(group); this.key = '';
  }
  /** what lies on it */
  load(G, low) { const key = JSON.stringify(G) + !!low; if (key === this.key) return; this.key = key; heapUp(this.goods, G, 0, low); }
}

/** goods as they are stacked: { log, wood, boards, stone, grass, fronds }. What is flat below, then stones, then whole logs with their ends over the tailboard, and the light things on top.
 * ground: the same without a cart round it, a tidy pile. low: the grass is trodden flat, somebody stands on it */
export function heapUp(group, G, ground, low) {
  for (const m of [...group.children]) { m.geometry.dispose(); m.removeFromParent(); }
  const q = dice(907), from = BACK + .05, len = FRONT - BACK - .10, mid = from + len / 2, wood = [], put = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; group.add(o); }, count = (n, per, most) => min(most, Math.ceil((n | 0) / per)); let y = 0, tilt = 0;
  { const n = count(G.boards, 2, 60), l = 1.72, per = 5; for (let i = 0; i < n; i++) wood.push(tint(plankUv(new THREE.BoxGeometry(.168, .026, l * q.r(.93, 1)), .168, .026, l, i * 3.3), .92 + .16 * q()).rotateY(q.r(-.02, .02)).translate((i % per - (per - 1) / 2) * .180 + q.r(-.006, .006), y + .014 + (i / per | 0) * .030, mid + q.r(-.03, .03))); if (n) y += Math.ceil(n / per) * .030; }
  { const n = count(G.stone, 2, 60), nx = ground ? 4 : 6, nz = ground ? 5 : 9, S = []; for (let i = 0; i < n; i++) { const s = q.r(.078, .108), k = i % (nx * nz), up = i / (nx * nz) | 0; S.push(tint(boulder(300 + i % 5, { detail: 1, n: 7, flat: .8, rough: .08 }), .46 + .30 * q()).scale(s * 1.15, s * .82, s).rotateY(q() * 6).translate((k % nx - (nx - 1) / 2) * .143 + q.r(-.015, .015) + (ground ? .86 : 0), (ground ? 0 : y) + s * .62 + up * .13, from + (ground ? .5 : .16) + (k / nx | 0) * .195 + q.r(-.015, .015))); } if (n) { put(alike(S.map(g => { g.deleteAttribute('uv'); return g; })), MAT.stone); if (!ground) y += .15 + (n > nx * nz ? .12 : 0); } }
  { const n = min(12, G.log | 0), r = .092, l = 2.62, y0 = y; if (n) tilt = atan2(max(0, .165 - y), 1.9); let k = 0, row = 0; while (k < n) { const c = min(5 - row, n - k); for (let i = 0; i < c; i++, k++) wood.push(round(r * q.r(.94, 1.04), l * q.r(.93, 1), 'z', .60 + .18 * q(), 20 + k).translate((i - (c - 1) / 2) * r * 2.1 + q.r(-.006, .006), r + row * r * 1.80, -l / 2 + q.r(-.05, .05)).rotateX(tilt).translate(0, y0, FRONT - .27)); /* they end behind the seat */ row++; } if (n) y += r * 2 + (row - 1) * r * 1.80; }
  { const n = count(G.wood, 3, 40), r = .062, y0 = y; let k = 0, row = 0; while (k < n) { const c = min(max(1, 12 - row), n - k); for (let i = 0; i < c; i++, k++) wood.push(round(r * q.r(.82, 1.05), .92 * q.r(.86, 1), 'x', .66 + .22 * q(), 50 + k).translate(q.r(-.03, .03), r + row * r * 1.72, mid - FRONT + (i - (c - 1) / 2) * r * 2.1).rotateX(tilt).translate(0, y0, FRONT)); row++; } if (n) y += r * 2 + (row - 1) * r * 1.72; }
  if (wood.length) put(alike(wood), MAT.wood);
  { const n = G.grass | 0; if (n) { const k = min(1, .35 + n / 40), h = low ? .035 : .16 + .44 * min(1, n / 30); put(heap(.46, h, len * .48 * (low ? 1 : .6 + .4 * k), 700 + (900 * k | 0), 811, [.70, .60, .25], .25, .0085).translate(0, y, mid), MAT.straw); y += h * .8; } }
  { const n = count(G.fronds, 2, 14), F = []; for (let i = 0; i < n; i++) { const g = new THREE.PlaneGeometry(.52, 1.9, 4, 6).rotateX(-PI / 2), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) - .35 * p.getX(k) ** 2 - .05 * p.getZ(k) ** 2 + .012 * noise(p.getX(k) * 9 + i, p.getZ(k) * 6)); g.computeVertexNormals(); F.push(tint(g, .82 + .3 * q()).rotateY((i % 2) * PI + q.r(-.14, .14)).translate(q.r(-.17, .17), y + .045 + i * .017, mid - (y > .4 ? .36 : 0) + q.r(-.04, .04))); } if (n) put(alike(F), MAT.leaf); }
}

/** the places on the coat the ropes lie on, as [height, along]; and over the back, as angles from the top */
const REAR = [[1.10, -.66], [1.13, -.80], [1.145, -.93]], CHEST = [[1.215, .70], [1.20, .84]], OVER = [-1.35, -.9, -.45, 0, .45, .9, 1.35];
/** once for each horse: which points of its skin those are. They move with the breath and the haunches under them */
function spots(H) {
  if (H.harness) return H.harness; const P = H.lods[0][1].attributes.position, N = H.lods[0][1].attributes.normal, find = f => { let b = 0, m = 1e9; for (let i = 0; i < P.count; i++) { const e = f(P.getX(i), P.getY(i), P.getZ(i)); if (e < m) { m = e; b = i; } } return b; };
  const at = (s, y, z) => find((a, b, c) => a * s < .05 ? 1e9 : (b - y) ** 2 + (c - z) ** 2 - a * s * .012), over = z => OVER.map(a => find((x, y, c) => { const d = y - 1.24; if (y < .95) return 1e9; const e = atan2(sin(atan2(x, d) - a), cos(atan2(x, d) - a)); return (e * .34) ** 2 + (c - z) ** 2 * 2; })), mid = (y, back) => find((x, b, c) => abs(x) > .05 || (back ? c > -.6 : c < .6) ? 1e9 : (b - y) ** 2 * 3 + x * x + (back ? c : -c) * .03);
  return H.harness = { P, N, rear: [1, -1].map(s => REAR.map(q => at(s, ...q))), chest: [1, -1].map(s => CHEST.map(q => at(s, ...q))), breast: mid(1.19), tail: mid(1.16, 1), pad: over(-.12), hip: over(-.60), side: [1, -1].map(s => at(s, 1.30, -.12)) };
}
class Kit {
  constructor(group) { this.R = new Strands([18, 18, 12, 12, 30, 26, 20]); this.R.mesh.visible = false; group.add(this.R.mesh); this.Q = Array.from({ length: 12 }, () => new V()); this.on = false; }
  hide() { if (this.on) { this.on = false; this.R.mesh.visible = false; } }
  none(j) { for (let i = 0; i < 3; i++) this.Q[i].set(0, -90, 0); this.R.put(j, this.Q, 3, 0); }
  /** a point of the coat as it is now, o metres off the skin */
  skin(H, i, o, out) { const m = H.coat, T = H.harness, sx = cos(H.yaw), sz = -sin(H.yaw), k = o + over(H, T.P, i) + H.uBreath.value * 1.1, nx = T.N.getX(i) * k, ny = T.N.getY(i) * k, nz = T.N.getZ(i) * k; out.fromBufferAttribute(T.P, i); m.applyBoneTransform(i, out); out.applyMatrix4(m.matrixWorld); out.x += sx * nx - sz * nz; out.y += ny; out.z += sz * nx + sx * nz; return out; }
  hook(s, z, up) { return this.B.localToWorld(this.Q[this.m++].set(s * shaftX(z), shaftY(z) + up, z)); }
  /** where a long rein runs through on its way back, and how high the back is under it */
  ring(H, i, out) { const S = spots(H); return this.skin(H, S.pad[i ? 2 : 4], H.tk?.s ? .115 : .040, out); }
  over(H, o) { const S = spots(H), Q = this.Q[11]; o.hip = this.skin(H, S.hip[3], .028, Q).y; o.hx = Q.x; o.hz = Q.z; }
  on_(i, o) { return this.skin(this.H, i, o, this.Q[this.m++]); }
  /** H stands in the shafts of `body` */
  draw(H, body) {
    this.on = true; this.H = H; this.B = body; const Q = this.Q, S = spots(H), F = L + .54, B_ = L - .43, put = (j, r) => this.R.put(j, Q, this.m, r);
    // the band over the back that carries the shafts: under a saddle it comes out from below the flap
    if (H.tk?.s) for (const k of [0, 1]) { this.m = 0; this.hook(k ? -1 : 1, L, .034); this.on_(S.side[k], .012); this.on_(S.pad[k ? 1 : 5], .013); put(k, .0125); }
    else { this.m = 0; this.hook(-1, L, .034); this.on_(S.side[1], .012); for (let i = 1; i < 6; i++) this.on_(S.pad[i], .012); this.on_(S.side[0], .012); this.hook(1, L, .034); put(0, .0135); this.none(1); }
    // the pull goes from the chest to the shafts: her breast collar, or a rope round the front where there is none
    if (H.tk?.k) { for (const k of [0, 1]) { this.m = 0; this.on_(S.chest[k][0], .016); this.m = 2; this.hook(k ? -1 : 1, F, 0); Q[1].lerpVectors(Q[0], Q[2], .5); Q[1].y -= .012; put(2 + k, .0115); } this.none(5); }
    else { this.none(2); this.none(3); this.m = 0; this.hook(1, F, 0); this.on_(S.chest[0][0], .014); this.on_(S.chest[0][1], .014); this.on_(S.breast, .016); this.on_(S.chest[1][1], .014); this.on_(S.chest[1][0], .014); this.hook(-1, F, 0); put(5, .0135); }
    // round the haunches: this holds the cart back downhill. The thin one over the croup carries it
    this.m = 0; this.hook(1, B_, 0); this.on_(S.rear[0][0], .018); this.on_(S.rear[0][1], .018); this.on_(S.rear[0][2], .018); this.on_(S.tail, .022); this.on_(S.rear[1][2], .018); this.on_(S.rear[1][1], .018); this.on_(S.rear[1][0], .018); this.hook(-1, B_, 0); put(4, .0125);
    this.m = 0; this.on_(S.rear[0][0], .018); for (let i = 6; i >= 0; i--) this.on_(S.hip[i], .012); this.on_(S.rear[1][0], .018); put(6, .0095); this.R.done();
  }
}
