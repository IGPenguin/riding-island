// One apple tree, where no apple tree has any business to be. It bears all year, somebody has kept the grass short under it, and a snake lives there that has never bitten anybody.
// Nobody explains it. Eva wrote a page about it.
import * as THREE from 'three';
import { height, offshore, fresh, CONE } from './island.js';
import { pathAt, reserved } from './shade.js';
import { grassAt, windy, glow, addLOD } from './world.js';
import { wipe } from './landpack.js';
import { dice } from './rock.js';
import { matter } from './matter.js';
const V = THREE.Vector3, { sin, cos, PI, max, min, abs, hypot } = Math, TAU = PI * 2;
/** metres of open ground round it, how many apples can be had at once, how many each time */
const OPEN = 5, LOW = 6, GIVES = 2;
/** a limb through these points, thinner and thinner, with the furrows of an old fruit tree */
function limb(P, C, I, pts, r0, r1, seg = 7) {
  const cv = new THREE.CatmullRomCurve3(pts), n = max(3, Math.round(cv.getLength() / .16)), F = cv.computeFrenetFrames(n), b0 = P.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, p = cv.getPoint(t), r = r0 + (r1 - r0) * t; for (let k = 0; k <= seg; k++) { const a = k / seg * TAU, f = 1 + .16 * sin(a * 3 + t * 5) + .10 * sin(a * 5 - t * 9 + 1), x = cos(a) * r * f, y = sin(a) * r * f, m = .72 + .42 * f * .5 + .12 * sin(t * 40 + k); P.push(p.x + F.normals[i].x * x + F.binormals[i].x * y, p.y + F.normals[i].y * x + F.binormals[i].y * y, p.z + F.normals[i].z * x + F.binormals[i].z * y); C.push(.205 * m, .165 * m, .125 * m); if (i && k) { const q = b0 + i * (seg + 1) + k, o = q - seg - 1; I.push(o - 1, q - 1, o, o, q - 1, q); } } } return cv;
}
const made = (P, C, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
/** a low, wide crown on a short crooked trunk: wood, leaves, and where the apples hang */
function tree(seed) {
  const q = dice(seed), P = [], C = [], I = [], p = [], c = [], ix = [], hang = [], v = (x, y, z) => new V(x, y, z);
  const leaf = (at, a, el, L, k) => { const b = p.length / 3, w = L * .27, X = cos(a), Z = sin(a), h = cos(el), y = sin(el); for (const [t, W, d] of [[0, 0, 0], [.45, 1, .02], [.45, -1, .02], [.5, 0, -.012], [1, 0, -.03]]) { p.push(at.x + X * h * L * t - Z * W * w, at.y + y * L * t + d, at.z + Z * h * L * t + X * W * w); const m = k * (.8 + .35 * t); c.push(.085 * m, .165 * m, .040 * m); } ix.push(b, b + 3, b + 1, b, b + 2, b + 3, b + 1, b + 3, b + 4, b + 3, b + 2, b + 4); };
  const tuft = (at, n, r, k) => { for (let i = 0; i < n; i++) { const a = q.r(0, TAU), e = q.r(-.5, .9); leaf(v(at.x + cos(a) * r * q(), at.y + e * r * .6, at.z + sin(a) * r * q()), a + q.r(-.6, .6), e * .7 - .15, q.r(.125, .185), k * q.r(.7, 1.35)); } };
  limb(P, C, I, [v(0, -.25, 0), v(.05, .35, .03), v(-.07, .85, .06), v(.02, 1.30, .0)], .235, .165, 9); for (let i = 0; i < 5; i++) { const a = i * 1.257, x = cos(a), z = sin(a); limb(P, C, I, [v(x * .05, .34, z * .05), v(x * .22, .07, z * .22), v(x * .38, -.03, z * .38), v(x * .62, -.14, z * .62)], .135, .035, 7); }
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + q.r(-.25, .25), R = q.r(1.35, 1.85), H = q.r(1.0, 1.7) * (i % 2 ? 1 : .72), s = v(.02, 1.12 + i * .03, 0), e = v(cos(a) * R, 1.30 + H, sin(a) * R), m = v(cos(a + .25) * R * .5, 1.35 + H * .42, sin(a + .25) * R * .5), A = limb(P, C, I, [s, m, e], .105, .032, 7);
    for (let k = 0; k < 6; k++) { const t = .38 + k * .115, o = A.getPoint(min(1, t)), b = a + (k % 2 ? 1 : -1) * q.r(.5, 1.35), l = q.r(.45, .85), up = q.r(-.10, .45), to = v(o.x + cos(b) * l, o.y + up, o.z + sin(b) * l); limb(P, C, I, [o, v((o.x + to.x) / 2, (o.y + to.y) / 2 + .07, (o.z + to.z) / 2), to], .026, .009, 4); for (const u of [.45, .75, 1.02]) { const w = v(o.x + (to.x - o.x) * u, o.y + (to.y - o.y) * u + .05, o.z + (to.z - o.z) * u), low = max(0, 1 - (w.y - 1.4) / 1.4); tuft(w, 21, .36, 1.15 - low * .45); if (q() < .52) hang.push(v(w.x + q.r(-.1, .1), w.y - q.r(.13, .22), w.z + q.r(-.1, .1))); } } }
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .25 + .95 * Math.sqrt(i / 16); tuft(v(cos(a) * r, 2.95 - r * r * .30 + q.r(-.15, .15), sin(a) * r), 26, .42, q.r(1.05, 1.3)); } return { wood: made(P, C, I), leaf: made(p, c, ix), hang };
}
/** red on the side of the sun, a dimple with a stalk */
function apple() { const g = new THREE.SphereGeometry(.041, 12, 10), p = g.attributes.position, c = new Float32Array(p.count * 3); g.deleteAttribute('uv'); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = hypot(x, z) / .041, k = y > 0 ? 1 - .34 * (1 - min(1, r * 1.5)) : 1 - .16 * (1 - min(1, r * 1.6)); p.setXYZ(i, x * (1 + .06 * y / .041), y * k * .94, z * (1 + .06 * y / .041)); const s = min(1, max(0, .62 + x * 9 + .16 * sin(Math.atan2(z, x) * 9))); c.set([.52 + .12 * (1 - s), .028 + .30 * (1 - s), .020 + .03 * (1 - s)], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g; }
export class Apple {
  constructor(s) { this.s = s; this.t = 0; }
  /** level grass within a walk of the old house, with nothing big near it */
  find() {
    const s = this.s, H = s.c.sights.spots.home, q = dice(733), S = s.c.solids; let best = null, b = 1e9; for (let i = 0; i < 900; i++) { const a = q() * TAU, d = q.r(55, 150), x = H.x + cos(a) * d, z = H.z + sin(a) * d; if (offshore(x, z) > -24 || fresh(x, z) < 8 || hypot(x, z) < CONE.R + 12 || pathAt(x, z) > .02 || reserved(x, z, 6) || grassAt(x, z) < .6) continue; const e = 3, bump = abs(height(x + e, z) - height(x - e, z)) + abs(height(x, z + e) - height(x, z - e)); if (bump > 1.5) continue; let n = bump * 2; for (const o of S) { const r = hypot(o.x - x, o.z - z); if (r < 5) n += 9; else if (r < 16) n += 1 - r / 16; } if (n < b) { b = n; best = [x, z]; } } return best;
  }
  build() {
    const at = this.find(); if (!at) return; const s = this.s, c = s.c, [x, z] = this.at = at, y = height(x, z); c.sights.spots.apple = { x, z, r: 20 }; const T = tree(31), G = this.G = new THREE.Group(), o = new THREE.Object3D(); wipe((a, b, r) => hypot(a - x, b - z) < OPEN + min(1, r)); for (let i = 0; i < 20; i++) c.mow?.(x + cos(i * 2.4) * .8 * Math.sqrt(i), z + sin(i * 2.4) * .8 * Math.sqrt(i));
    G.position.set(x, y, z); const wood = new THREE.Mesh(T.wood, matter('applebark', { vertexColors: true, roughness: .95 }, 'q*=.42+.55*b+.40*c;q=mix(q,vec3(.30,.32,.25),smoothstep(.58,.80,a)*.35);', .9, 9)), leaf = new THREE.Mesh(T.leaf, glow(windy(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .62 }), 'transformed+=lw*g*.010*position.y*position.y;'), .34));
    /* the six lowest near the edge are the ones she can reach; three lie in the grass */ const L = T.hang.sort((a, b) => a.y - b.y), n = min(34, L.length), M = this.M = new THREE.InstancedMesh(apple(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .34 }), n + 3); for (let i = 0; i < n + 3; i++) { const p = i < n ? L[i] : new V([.9, -1.2, .4][i - n], .028, [.7, .3, -1.4][i - n]); if (i >= n) p.y = height(x + p.x, z + p.z) - y + .034; o.position.copy(p); o.rotation.set(i < n ? .15 * sin(i) : 1.2, i * 2.1, 0); o.scale.setScalar(.88 + .3 * ((i * 7) % 5) / 5); o.updateMatrix(); M.setMatrixAt(i, o.matrix); } M.computeBoundingSphere();
    for (const m of [wood, leaf, M]) { m.castShadow = m.receiveShadow = true; G.add(m); } M.castShadow = false; s.group.add(G); G.updateMatrixWorld(true); addLOD({ x, z, r: 3, near: [M], d: 70 }); addLOD({ x, z, r: 3, near: [wood, leaf], d: 300 }); c.solids.push({ x, z, r: .30, h: 2 });
    for (let i = 0; i < min(LOW, n); i++) { const e = new THREE.Matrix4(); M.getMatrixAt(i, e); const p = L[i], r = hypot(p.x, p.z) || 1; s.forage.spots.push({ id: 'apple', n: GIVES, label: 'Pick an apple', x: x + p.x / r * .9, z: z + p.z / r * .9, m: M, i, matrix: e, back: 0, wild: 1 }); }
    if (c.wild) c.wild.eden = { p: new V(x + 1.05, height(x + 1.05, z + .75) + .012, z + .75), yaw: .8, ph: .3, lift: 0, s: 1.1 };
  }
  /** what she thinks of it, once each */
  update(dt) {
    if (!this.at || (this.t -= dt) > 0) return; this.t = .5; const s = this.s, c = s.c, me = c.me(); if (!c.playing() || s.panel || s.open || s.rest) return; const d = hypot(this.at[0] - me.x, this.at[1] - me.z), say = (k, m) => { if (s.flags[k]) return false; s.flag(k); c.toast(m, 4200); return true; };
    if (d < 5.5 && s.seen.s_apple && say('apple2', 'And a snake underneath. I know how this goes.')) return; if (s.items.apple > 0 && !s.flags.apple3 && say('apple3', 'I took one. Nobody has thrown me out so far.')) s.log?.('apple');
  }
}
