// What an animal wears round its neck: her bandanas, a collar with spikes, a wooden bell. An ox has its bandana round one horn.
// The cloth is laid over the skin by rays and moves with the same bones; what dangles hangs on a pivot of its own.
import * as THREE from 'three';
import { Kit, kitMat } from './dress.js';
import { shop } from './clothes.js';
import { BONE, HIDE } from './stuffs.js';
const V = THREE.Vector3, { sin, cos, abs, min, max, hypot, PI } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const CLOTH = ['neckbandana', 'neckbandanared', 'neckbandanablack', 'neckbandanaskull'], WOOD = 8, FAR = 45;
/** who can wear what, in the order in which the tile goes through it */
export const FITS = { dog: [...CLOTH, 'spikecollar'], goat: [...CLOTH, 'spikecollar', 'bellcollar'], ox: [...CLOTH, 'bellcollar'] };
/** on the tile; on the compass; on paper; from how far one sees or hears it */
const LOOK = { neckbandana: ['blue', '#7fb0ee', '#2b4a78', 230], neckbandanared: ['red', '#ff7a66', '#a3241d', 230], neckbandanablack: ['black', '#b9b2a8', '#2a282b', 230], neckbandanaskull: ['skulls', '#ece4d2', '#4a4448', 230], spikecollar: ['spikes', '#d8cbab', '#6b5a3c', 0], bellcollar: ['a bell', '#f0b872', '#8a5a2a', 480] };
/** the middle of the neck from the shoulders to the head, as in the bodies: [y, z]. t: where a collar lies on it, down: how far the corner of the cloth reaches */
const NECK = {
  dog: { p: [[.438, .156], [.474, .204], [.508, .243], [.539, .277], [.568, .307], [.590, .335]], t: 3.0, down: 2.3, r: .0062, band: .0115 },
  goat: { p: [[.545, .190], [.590, .270], [.660, .337], [.738, .396], [.815, .447], [.885, .488]], t: 2.9, down: 1.5, r: .0070, band: .0125 },
  ox: { p: [[.510, .160], [.537, .255], [.577, .335], [.617, .405], [.651, .465], [.682, .515]], t: 2.8, down: 1.6, r: .0080, band: .0125 },
};
export const fits = (k, A) => !A.dead && !A.kid && !(k === 'dog' && A.age < 2);

let MAT = null, BELL = null;
/** her own cloth, without the wind, the wet and the skirt that only she has */
const own = m => { const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.uniforms.uLap = { value: 0 }; s.uniforms.uDamp = { value: 0 }; }; return m; };
const cloth = () => MAT ??= own(kitMat(true)), hung = () => BELL ??= own(kitMat(true));
const blend = (...L) => { const W = new Map(); for (const [k, w] of L) for (const [b, x] of w) if (k * x > 0) W.set(b, (W.get(b) || 0) + k * x); const o = [...W].sort((a, b) => b[1] - a[1]).slice(0, 4), n = o.reduce((a, q) => a + q[1], 0) || 1; return o.map(([b, x]) => [b, x / n]); };
/** the skin of the neck: at(a, t) is the place at angle a (0: under the throat, PI: the nape) and how far up t, with the way out, how long the fur is there, and the bones */
function skin(k, A) {
  const N = NECK[k], g = A.modelled().attributes, P = g.position, I = A.modelled().index, main = A.modelled().userData.main, L = [], z0 = N.p[0][1] - .12, v3 = i => new V().fromBufferAttribute(P, i), bones = i => ['getX', 'getY', 'getZ', 'getW'].map(f => [g.skinIndex[f](i), g.skinWeight[f](i)]);
  for (let i = 0; i < main; i += 3) { const t = [0, 1, 2].map(q => I.getX(i + q)); if (t.every(q => g.kind.getX(q) === 0 && P.getZ(q) > z0)) L.push([v3(t[0]), v3(t[1]), v3(t[2]), t]); }
  const ray = new THREE.Ray(), hit = new V(), bc = new V(), mid = t => { t = max(0, min(N.p.length - 1.001, t)); const i = Math.floor(t), f = t - i, a = N.p[i], b = N.p[i + 1], a0 = N.p[max(0, i - 1)], b1 = N.p[min(N.p.length - 1, i + 2)], ax = [b[0] - a0[0], b[1] - a0[1]], bx = [b1[0] - a[0], b1[1] - a[1]], y = ax[0] + (bx[0] - ax[0]) * f, z = ax[1] + (bx[1] - ax[1]) * f, l = hypot(y, z); return { o: new V(0, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f), T: new V(0, y / l, z / l) }; };
  return { mid, at(a, t) { a += .004; /* the skin has its seam under the throat: a ray must not slip through it */
    const { o, T } = mid(t), n = new V(sin(a), -T.z * cos(a), T.y * cos(a)); ray.set(o, n); let r = 0, w = null, fur = 0;
    for (const [x, y, z, q] of L) if (ray.intersectTriangle(x, y, z, false, hit)) { const d = hit.distanceTo(o); if (d <= r) continue; r = d; THREE.Triangle.getBarycoord(hit, x, y, z, bc); w = blend([bc.x, bones(q[0])], [bc.y, bones(q[1])], [bc.z, bones(q[2])]); fur = max(...q.map(i => g.kind.getY(i))); }
    return { o, T, n, r: r || .06, w: w || [[0, 1]], fur };
  } };
}
/** a ring round the neck, pulled taut: n places, h over the fur */
function ring(S, t, n, h, fur) { const L = Array.from({ length: n }, (_, i) => S.at(i / n * PI * 2, t)); for (let k = 0; k < 3; k++) { const r = L.map(q => q.r + q.fur * fur); L.forEach((q, i) => { q.R = max(k ? q.R : 0, r[i], (r[(i + 1) % n] + r[(i + n - 1) % n]) / 2); }); } const R = L.map(q => q.R); L.forEach((q, i) => { q.R = (R[i] * 2 + R[(i + 1) % n] + R[(i + n - 1) % n]) / 4 + h; }); return L; }
const spot = (q, out, up = 0) => q.o.clone().addScaledVector(q.n, q.R + out).addScaledVector(q.T, up);
const stuffOf = id => shop.stuff(shop.KERCHIEF[id], id === 'neckbandanaskull' ? shop.JERSEY : 14, 1);
/** one skull over two bones, x and y from -1 to 1: 1 where it is white */
const skull = (x, y) => { const X = abs(x), cap = hypot(x / .56, (y - .26) / .56) < 1, jaw = X < .30 && y > -.44 && y < .1, eye = hypot((X - .22) / .16, (y - .16) / .17) < 1, nose = X < (.02 - y) * .40 && y < .02 && y > -.16, gap = y < -.24 && (X % .15) < .035, b = abs(X * .5 - (y + .56) * 1.0) < .075 || abs(X * .5 + (y + .56) * 1.0) < .075; return (cap || jaw) && !eye && !nose && !gap || b && X < .84 && !(X < .36 && y > -.5) || hypot(X - .84, abs(y + .56) - .42) < .13 ? 1 : 0; };
const chalk = lin('#e6dcc6'), print = (c, x, y) => skull(x, y) ? [...chalk, c[3]] : c;
/** a square cloth, folded over: a roll round the neck, a corner on the chest, knotted behind */
function kerchief(K, k, S, id, fur) {
  const N = NECK[k], c = stuffOf(id), dark = c.map((q, i) => i < 3 ? q * .72 : q), pale = c.map((q, i) => i < 3 ? q * .62 : q), n = 48, L = ring(S, N.t, n, N.r * .55, fur); let W = L[0].w; const wt = () => W;
  for (const [f, u, s] of [[0, .55, 1], [2.1, -.55, 1.05], [4.2, 0, 1.1]]) K.sheet(n, 7, (x, y) => { const i = Math.round(x * n) % n, q = L[i], g = y * PI * 2, tw = .35 * sin(i / n * PI * 6 + f); W = q.w; return spot(q, N.r * (cos(g) * s + .30 * cos(i / n * PI * 10 + f)), N.r * (sin(g) * s + (u + tw) * 1.25)).toArray(); }, u > 0 ? dark : c, wt, false);
  const R = 12, M = 20, G = []; for (let j = 0; j <= R; j++) { const v = j / R, row = []; for (let i = 0; i <= M; i++) { const u = i / M * 2 - 1, a = u * 1.45 * (1 - v * .97), q = S.at(a, N.t - .12 - v * N.down * (1 - .16 * u * u)); const P = q.o.clone().addScaledVector(q.n, q.r + q.fur * fur + .0035 + N.r * .7 * (1 - v) + N.r * .30 * sin(u * 7 + v * 5) * (1 - v * .5) + .003 * v); row.push({ P, n: q.n, w: q.w, o: q.o, least: q.r + q.fur * fur + .0025 }); } G.push(row); }
  for (let s = 0; s < 3; s++) for (let j = 1; j < R; j++) for (let i = 1; i < M; i++) G[j][i].P.lerp(G[j][i - 1].P.clone().add(G[j][i + 1].P).add(G[j - 1][i].P).add(G[j + 1][i].P).multiplyScalar(.25), .4); for (const row of G) for (const q of row) { const d = q.P.clone().sub(q.o).dot(q.n); if (d < q.least) q.P.addScaledVector(q.n, q.least - d); }
  for (const o of [0, 1]) K.sheet(M, R, (u, v) => { const q = G[Math.round(v * R)][Math.round((o ? 1 - u : u) * M)]; W = q.w; return q.P.clone().addScaledVector(q.n, -o * .0012).toArray(); }, u => min(u, 1 - u) < .06 ? pale : c, wt);
  if (id === 'neckbandanaskull') { const h = G[2][M / 2].P.distanceTo(G[R - 4][M / 2].P) / 2, at = (x, y) => { const v = 2 + (1 - y) / 2 * (R - 6), j = Math.floor(v), f = v - j, row = (r, X) => { let i = X > 0 ? M / 2 : M / 2 - 1; const s = X > 0 ? 1 : -1; while (i + s > 0 && i + s < M && (r[i + (s > 0 ? 1 : 0)].P.x) * s < X * s) i += s; const a = r[i].P, b_ = r[i + 1].P, k = min(1, max(0, (X - a.x) / (b_.x - a.x || 1e-6))); return { P: a.clone().lerp(b_, k), q: k < .5 ? r[i] : r[i + 1] }; }, a = row(G[j], x * h), b_ = row(G[j + 1], x * h); W = a.q.w; return a.P.lerp(b_.P, f).addScaledVector(a.q.n, .0009).toArray(); }; K.sheet(44, 44, (u, v) => at(u * 1.9 - .95, .95 - v * 1.9), (u, v) => print(c, u * 1.9 - .95, .95 - v * 1.9), wt); }
  const q = L[n / 2], b = N.r * 1.5; W = q.w; K.sheet(10, 6, (u, v) => { const a = u * PI * 2, e = v * PI; return spot(q, b * (.7 + cos(a) * sin(e) * .9), cos(e) * b * 1.1).add(new V(sin(a) * sin(e) * b * 1.35, 0, 0)).toArray(); }, c, wt, true);
  for (const s of [-1, 1]) K.sheet(3, 7, (u, v) => { const e = S.at(PI - s * (.10 + .62 * v), N.t - .10 - v * (s > 0 ? .34 : .20) - (u - .5) * (.10 + .16 * v)); W = q.w; return e.o.clone().addScaledVector(e.n, e.r + e.fur * fur + N.r * (1.5 - .9 * v) + .0012 * sin(u * 5 + v * 4)).toArray(); }, u => abs(u - .5) > .45 ? pale : c, wt);
}
/** a strap of leather with a buckle behind. loose: how much it sags under the throat */
function strap(K, k, S, fur, hue, loose = 0) {
  const N = NECK[k], n = 48, L = ring(S, N.t, n, .0015, fur), h = N.band, lea = [...lin(hue), HIDE], E = [[-1, -.0015], [-.94, .0028], [0, .0036], [.94, .0028], [1, -.0015]]; for (const [i, q] of L.entries()) q.R += loose * max(0, cos(i / n * PI * 2)) ** 2; let W = L[0].w; const wt = () => W;
  K.sheet(n, 4, (u, v) => { const q = L[Math.round(u * n) % n], [y, o] = E[Math.round(v * 4)]; W = q.w; return spot(q, o, y * h).toArray(); }, lea, wt); const b = L[n / 2], me = [...lin('#b8924c'), 2]; W = b.w; for (const [x, y, w, t] of [[0, 1.12, .010, .0016], [0, -1.12, .010, .0016], [1, 0, .0016, h * 1.1], [-1, 0, .0016, h * 1.1]]) K.sheet(8, 1, (u, v) => { const a = u * PI * 2; return spot(b, .0052 + sin(a) * .0014, y * h + (abs(y) > .1 ? cos(a) * t : (v * 2 - 1) * t)).add(new V(x * .010 + (abs(y) > .1 ? (v * 2 - 1) * w : cos(a) * w), 0, 0)).toArray(); }, me, wt); return L;
}
function spikes(K, k, S, fur) {
  const L = strap(K, k, S, fur, '#3f2817'), n = 48, c = lin('#d8cbab'); let W = null; for (let i = 0; i < n; i += 4) { if (i === n / 2) continue; const q = L[i], y = q.T, x = new V().crossVectors(q.n, y), l = .030 + .003 * sin(i * 2.7); W = q.w; K.sheet(8, 6, (u, v) => { const a = u * PI * 2, r = .0056 * (1 - v) ** .72; return spot(q, .0025 + l * v, sin(a) * r).addScaledVector(x, cos(a) * r).toArray(); }, (u, v) => [...c.map(z => z * (.62 + .42 * ss(0, .5, v))), BONE], () => W, true); W = q.w; K.sheet(9, 2, (u, v) => { const a = u * PI * 2, r = [.0078, .0072, .0050][Math.round(v * 2)]; return spot(q, .0032 + v * .0026, sin(a) * r).addScaledVector(x, cos(a) * r).toArray(); }, [...lin('#6d4427'), HIDE], () => W, true); }
}
const none = () => [];
/** carved from one piece of wood, on two short loops. Hangs down from 0, 0, 0 */
function bell() {
  const K = new Kit({ J: {}, N: [] }), H = .062, w = lin('#8a5f38'), S = [[0, .0060, .0050], [.003, .0150, .0110], [.010, .0200, .0140], [.030, .0235, .0165], [.052, .0275, .0195], [H, .0290, .0205], [H + .001, .0245, .0165], [.040, .0190, .0125], [.012, .0120, .0080]], sq = q => Math.sign(q) * abs(q) ** .62, y0 = -.012;
  K.sheet(24, S.length - 1, (u, t) => { const a = u * PI * 2, [y, x, z] = S[Math.round(t * (S.length - 1))]; return [sq(cos(a)) * x, y0 - y, sq(sin(a)) * z]; }, (u, t) => { const j = Math.round(t * (S.length - 1)), d = j > 6 ? .16 : j === 3 ? .55 : 1; return [...w.map(q => q * d), WOOD]; }, none, true);
  K.sheet(8, 5, (u, t) => { const a = u * PI * 2, r = [.0016, .0016, .0016, .0062, .0066, .0010][Math.round(t * 5)]; return [cos(a) * r, y0 - [.020, .040, .052, .060, .070, .076][Math.round(t * 5)], sin(a) * r]; }, [...lin('#5a3a20'), WOOD], none, true);
  for (const s of [-1, 1]) K.sheet(10, 5, (u, t) => { const g = u * PI * 2, a = t * PI * 2; return [s * .008 + cos(a) * .0022, -.006 + (.0095 + sin(a) * .0014) * cos(g), (.0095 + sin(a) * .0014) * sin(g)]; }, [...lin('#4a2f1c'), HIDE], none); return K.shape();
}
/** the two loose ends of a bandana, tied round a horn */
function ends(id) {
  const K = new Kit({ J: {}, N: [] }), c = stuffOf(id), pale = c.map((q, i) => i < 3 ? q * .62 : q); for (const [s, l] of [[-1, .078], [1, .062]]) K.sheet(id === 'neckbandanaskull' ? 26 : 4, id === 'neckbandanaskull' ? 44 : 8, (u, t) => { const x = (u - .5) * (.012 + .022 * t); return [s * (.003 + .016 * t) + x, -l * t - (t === 1 ? (.5 - abs(u - .5)) * .012 : 0), s * .004 + .004 * sin(t * 5 + s) + .003 * sin(u * 6 + t * 3)]; }, (u, t) => id === 'neckbandanaskull' ? print(c, (u - .5) * (.012 + .022 * t) / .0125, (.76 - t) * l / .0125) : abs(u - .5) > .45 ? pale : c, none); return K.shape();
}
/** round the left horn, a third of the way out */
function horned(K, A, id) {
  const g = A.modelled().attributes, P = g.position, R = [[], []], head = A.rig.NAMES.indexOf('head'); for (let i = 0; i < P.count; i++) if (g.kind.getX(i) === 5 && P.getX(i) > 0) { const t = g.comb.getY(i) * 16; if (abs(t - 4) < .02) R[0].push(new V().fromBufferAttribute(P, i)); else if (abs(t - 5) < .02) R[1].push(new V().fromBufferAttribute(P, i)); }
  const [o, b] = R.map(l => l.reduce((a, q) => a.add(q), new V()).divideScalar(l.length)), r = R[0].reduce((a, q) => a + q.distanceTo(o), 0) / R[0].length, D = b.sub(o).normalize(), x = new V(0, 1, 0).addScaledVector(D, -D.y).normalize(), y = new V().crossVectors(D, x), c = stuffOf(id), wt = () => [[head, 1]], q = .0050;
  for (const [f, u] of [[0, 1], [2.1, -1], [4.2, 0]]) K.sheet(26, 7, (s, t) => { const a = s * PI * 2, e = t * PI * 2, rr = r + q * (.25 + cos(e) + .18 * cos(a * 3 + f)); return o.clone().addScaledVector(D, q * (sin(e) + (u + .3 * sin(a * 2 + f)) * 1.0)).addScaledVector(x, cos(a) * rr).addScaledVector(y, sin(a) * rr).toArray(); }, u > 0 ? c.map((z, i) => i < 3 ? z * .75 : z) : c, wt);
  K.sheet(26, 3, (s, t) => { const a = s * PI * 2, e = t * 2 - 1; return o.clone().addScaledVector(D, e * q * 2.1).addScaledVector(x, cos(a) * (r + q * (.62 - .75 * e * e))).addScaledVector(y, sin(a) * (r + q * (.62 - .75 * e * e))).toArray(); }, c.map((z, i) => i < 3 ? z * .8 : z), wt); /* no horn between the turns */ const front = y.z > 0 ? y.clone() : y.clone().negate(), kn = o.clone().addScaledVector(front, r + q * 1.4).addScaledVector(x, -r * .35); K.sheet(10, 6, (s, t) => { const a = s * PI * 2, e = t * PI; return kn.clone().add(new V(cos(a) * sin(e) * .0105, cos(e) * .0095, sin(a) * sin(e) * .0085)).toArray(); }, c, wt, true); return kn;
}
const SHAPES = new Map(), take = (key, f) => { let q = SHAPES.get(key); if (!q) { if (SHAPES.size > 24) SHAPES.delete(SHAPES.keys().next().value); SHAPES.set(key, q = f()); } return q; };
/** sews it and puts it on: A.tied is what one sees, A.band is what is saved */
function tie(k, A) {
  loosen(A); const id = A.band; if (!id) return; const horn = k === 'ox' && id !== 'bellcollar', fur = Math.round(A.fluff() * 5) / 5 * .74;
  const { g, at } = take([k, A.modelled().uuid, id, horn ? 0 : fur].join('|'), () => { const K = new Kit({ J: {}, N: [] }); let at = null; if (horn) at = horned(K, A, id); else { const S = skin(k, A); if (id === 'spikecollar') spikes(K, k, S, fur); else if (id === 'bellcollar') { const q = strap(K, k, S, fur, '#5b3a22', k === 'ox' ? .012 : .008)[0]; at = spot(q, .004, -NECK[k].band * .6); } else kerchief(K, k, S, id, fur); } return { g: K.shape(), at }; });
  const m = new THREE.SkinnedMesh(g, cloth()); m.bind(A.mesh.skeleton, new THREE.Matrix4()); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = horn || id === 'spikecollar'; A.root.add(m); const T = A.tied = { id, m, sk: A.mesh.skeleton, hang: null, ph: A.id * 1.7, sw: 0, sx: 0 };
  if (at) { const h = T.hang = new THREE.Mesh(take('hang' + (horn ? id : ''), () => horn ? ends(id) : bell()), hung()), b = horn ? 'head' : 'neck', J = A.rig.J[b]; h.castShadow = h.receiveShadow = true; h.position.set(at.x - J[0], at.y - J[1], at.z - J[2]); if (k === 'ox' && !horn) h.scale.setScalar(.82); A.B[b].add(h); }
}
function loosen(A) { const T = A.tied; if (!T) return; T.m.removeFromParent(); T.hang?.removeFromParent(); A.tied = null; }

export class Bands {
  constructor(s) { this.s = s; this.on = new Map(); this.t = 0; this.due = []; this.clonk = new Map(); }
  /** everybody who may wear something */
  *all() { const s = this.s; for (const D of s.dogs?.L || []) yield ['dog', D]; for (const g of s.c.animals()?.goats || []) yield ['goat', g]; for (const o of s.plains?.oxen || []) yield ['ox', o]; }
  own(id) { return !!this.s.ward?.all || this.s.items[id] > 0; }
  put(k, A, id) {
    const s = this.s, lent = s.ward?.all; if (id && (!fits(k, A) || !this.own(id))) return false; const was = A.band; if (was && !lent) s.items[was] = (s.items[was] || 0) + 1; if (id && !lent) s.items[id]--; A.band = id || null; if (id) this.on.set(A, k); else this.on.delete(A); tie(k, A); if (!lent && Object.values(s.ward?.w || {}).includes(id)) s.ward.show(); /* it was her own */ s.dirty = true; return true;
  }
  /** a tap on the tile: the next one she has, and after the last nothing */
  turn(k, A) {
    const s = this.s, c = s.c, L = FITS[k], i = L.indexOf(A.band), n = L.slice(i + 1).find(id => this.own(id)) || null; if (!n && !A.band) { c.note?.('Nothing to put on yet. Bandanas and spikes are under Wear, a bell under Ranch.', 3600); return; } this.put(k, A, n); c.sound.rustle(); if (n === 'bellcollar') this.ring(A, 1); s.save();
    const f = n === 'spikecollar' ? 'spiked' : n === 'bellcollar' ? 'belled' : n ? 'banded' : '', he = A.sex === 'f' ? 'she' : 'he'; if (f && !s.flags[f]) { s.flag(f); c.toast(f === 'spiked' ? 'Points outwards. The wild ones can try.' : f === 'belled' ? 'Clonk. Now I hear who is chewing where.' : k === 'ox' ? `One horn dressed. I’ll know which hill ${he}’s on.` : `Now I’ll know from the next hill that it’s ${A.name || 'mine'}.`, 3800); }
  }
  /** what a dead one wore goes back into the bag */
  back(A, quiet) { const id = A.band; if (!id) return; A.band = null; loosen(A); this.on.delete(A); const s = this.s; if (quiet) s.items[id] = (s.items[id] || 0) + 1; else s.add(id); s.dirty = true; }
  tile(P, C) {
    const A = P.o, k = P.k; if (!fits(k, A)) return null; const any = A.band || FITS[k].some(id => this.own(id)), icon = [A.band, 'neckbandana'].find(q => q && this.s.ICONS[q]);
    return C.tile(C.icon(icon), 'Collar', A.band ? LOOK[A.band][0] : any ? 'nothing on' : 'make one first', () => this.turn(k, A), A.band ? 'knows' : any ? '' : 'no');
  }
  scan(me) {
    const now = new Set(); for (const [k, A] of this.all()) if (A.band) { now.add(A); this.on.set(A, k); } for (const [A] of this.on) if (!now.has(A)) { if (A.band) this.back(A, 1); else { loosen(A); this.on.delete(A); } } for (const id of this.due.splice(0)) if (LOOK[id]) this.s.items[id] = (this.s.items[id] || 0) + 1;
    for (const [A, k] of this.on) if (A.dead && A.back < 1) this.back(A, 1); else if (hypot(A.pos.x - me.x, A.pos.z - me.z) < FAR && (!A.tied || A.tied.id !== A.band || A.tied.sk !== A.mesh.skeleton)) tie(k, A);
  }
  update(dt, t) {
    const me = this.s.c.me(); if ((this.t -= dt) < 0) { this.t = .5; this.scan(me); }
    for (const [A] of this.on) { const T = A.tied; if (!T) continue; const d = hypot(A.pos.x - me.x, A.pos.z - me.z), on = T.m.visible = d < FAR; if (T.hang) T.hang.visible = on; if (on && T.hang && A.root.visible) this.dangle(A, T, dt, t); if (T.id === 'bellcollar' && d < 48 && !A.dead) this.chew(A, dt); }
  }
  /** straight down, whatever the head does, and a little late */
  dangle(A, T, dt, t) {
    const v = A.v || 0, W = T.id === 'bellcollar' ? 0 : this.s.c.weather?.gale || 0, a = min(.42, v * .20) * sin(t * (4 + v * 1.6) + T.ph) + .03 * sin(t * 1.1 + T.ph) + (W ? .16 * W * sin(t * 2.3 + T.ph) : 0); T.sw = THREE.MathUtils.damp(T.sw, a, 8, dt); T.sx = THREE.MathUtils.damp(T.sx, min(.6, v * .16) + .5 * T.sw, 5, dt);
    const h = T.hang; h.parent.getWorldQuaternion(this.q ??= new THREE.Quaternion()).invert(); if (!A.dead) h.quaternion.copy(this.q).multiply((this.q2 ??= new THREE.Quaternion()).setFromEuler((this.e ??= new THREE.Euler(0, 0, 0, 'YXZ')).set(T.sx, A.yaw, T.sw)));
  }
  chew(A, dt) { const q = (this.clonk.get(A) ?? 1) - dt * (A.v > .1 ? 1 : A.eat > .5 ? .38 : A.act ? .6 : .04); if (q > 0) { this.clonk.set(A, q); return; } this.clonk.set(A, (A.v > 2 ? .28 : .62) + Math.random() * .9); this.ring(A, .55 + Math.random() * .45); }
  ring(A, k) { const c = this.s.c, [v, pan, far] = this.s.dogs.ear(A.pos), f = (A.rig?.ox ? 330 : 470) * (1 + .05 * sin(A.id * 5)) * (.98 + .04 * Math.random()), l = v * v * k * .11; c.sound.tone(f, f * .93, .16, l, 'triangle', 0, pan, far); c.sound.tone(f * 2.62, f * 2.3, .06, l * .5, 'sine', 0, pan, far); this.rang = (this.rang || 0) + 1; }
  /** who can be told apart from here, the nearest first */
  seen(n = 5) { const me = this.s.c.me(), L = []; for (const [A, k] of this.on) { const [w, col, ink, far] = LOOK[A.band] || []; if (!far || A.dead) continue; const d = hypot(A.pos.x - me.x, A.pos.z - me.z); if (d < far) L.push({ k, d, x: A.pos.x, z: A.pos.z, col, ink, name: A.name || { dog: 'My dog', goat: 'My goat', ox: 'My ox' }[k] + (w === 'a bell' ? ', the one with the bell' : ''), bell: w === 'a bell' }); } return L.sort((a, b) => a.d - b.d).slice(0, n); }
  marks(add) { for (const q of this.seen()) add(q.k, q.x, q.z, q.name, q.col, 1); }
  mapMarks() { return this.seen(9).map(q => ({ k: q.k, x: q.x, z: q.z, name: q.name, col: q.ink })); }
  /** what the dead still wear: it comes back with the next start */
  data() { return [...this.on.keys()].filter(A => A.dead && A.band).map(A => A.band); }
}
/** a word in an old or a broken save is not a collar */
export const worn = (k, id) => FITS[k].includes(id) ? id : null;
