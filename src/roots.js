// A young palm does not need an axe. The rope goes low round the stem, the horse leans, and with every pull it gives a hand's breadth more.
// Because the rope is low the foot comes towards the horse and the crown goes over backwards, away from everybody.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height } from './island.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI } = Math, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), UP = new V(0, 1, 0), WET = 1.08;
/** how far it leans after each good pull, in radians. After the last one it goes by itself */
const LEAN = [0, .055, .12, .20, .31], LOW = .34;
const noise = (x, y, z) => sin(x * 3.1 + y * 1.7) * .5 + sin(y * 4.3 - z * 2.9 + 1) * .3 + sin(z * 6.7 + x * 5.1 + 2) * .2;
let BALL = null, EARTH = null;
const earth = () => EARTH ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
const paintIt = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getY(i), p.getZ(i), i), i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g; };
/** the foot of a palm: a lump of earth, and hundreds of roots no thicker than a finger. The stem is at y = 0, +y goes down into the ground, 1 = its thickness */
function ball() {
  if (BALL) return BALL; const L = [], g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + .16 * noise(x * 1.6, y * 1.6, z * 1.6) + .11 * noise(x * 4.3, y * 4.3, z * 4.3) + .075 * noise(x * 11 + 3, y * 11, z * 11); x *= k * 1.82; z *= k * 1.82; y = y * k * (y > 0 ? 1.15 : .75) + .25; p.setXYZ(i, x, y, z); } g.computeVertexNormals();
  L.push(paintIt(g.toNonIndexed(), (x, y, z) => { const k = .40 + .85 * abs(noise(x * 5, y * 5, z * 5)) + .45 * abs(noise(x * 13, y * 13, z * 13)); return [.098 * k, .062 * k, .036 * k]; }));
  for (let i = 0; i < 120; i++) { const a = i * 2.39996, up = .15 + .85 * ((i * .618) % 1), r0 = 1.64 * Math.sqrt(1 - (up - .15) ** 2 * .7), len = .55 + 1.25 * ((i * .377) % 1), d = new V(cos(a) * (1.1 - up * .6), up * .9, sin(a) * (1.1 - up * .6)).normalize(), P = []; const o = new V(cos(a) * r0 * .92, up * .95, sin(a) * r0 * .92); for (let k = 0; k < 4; k++) { P.push(o.clone()); o.addScaledVector(d, len / 3); d.x += .35 * sin(i * 3.7 + k * 2); d.z += .35 * sin(i * 5.3 + k * 2.6); d.y += .22 * sin(i * 1.9 + k); d.normalize(); } const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 4, .054, 3), q = t.attributes.position; for (let k = 0; k < q.count; k++) { const u = Math.floor(k / 4) / 4, c = P[0].clone(); new THREE.CatmullRomCurve3(P).getPoint(u, c); const s = 1 - .72 * u; q.setXYZ(k, c.x + (q.getX(k) - c.x) * s, c.y + (q.getY(k) - c.y) * s, c.z + (q.getZ(k) - c.z) * s); } const w = .75 + .5 * ((i * .73) % 1); L.push(paintIt(t.toNonIndexed(), () => [.27 * w, .165 * w, .092 * w])); }
  return BALL = mergeGeometries(L);
}
export class Roots {
  constructor(h) { this.h = h; this.s = h.s; this.c = h.c; this.holes = []; this.v = new V(); this.q = new THREE.Quaternion(); }
  /** something for the picture that is drawn while loading, so that nothing has to be made ready later */
  get mat() { return earth(); }
  /** what it would weigh, lying down with its crown */
  heft(o) { const L = this.s.stem(o); let r = 0; for (const q of L) r += q.r * q.r / L.length; return PI * r * hypot(L[12].x - L[0].x, L[12].y - L[0].y, L[12].z - L[0].z) * 1.7 + .16; }
  /** young ones. The others sit too deep, that is work for an axe */
  fits(o) { const T = o.tree; if (!T || T.kit || T.cut || T.rope || o.mine || o.over || o.rooted) return false; const l = T.H * T.s; return l > 2.3 && l < 6.6 && (o.heft_ ??= this.heft(o)) < 1.05; }
  near(R, r) { let b = null, m = r; for (const o of this.c.solids) { if (!o.tree || abs(o.x - R.x) > r || abs(o.z - R.z) > r) continue; const d = hypot(o.x - R.x, o.z - R.z); if (d < m && this.fits(o)) { m = d; b = o; } } return b; }
  /** which way it should go over: with its own lean, away from her, and only where there is room for the horse on the other side */
  way(o) {
    const s = this.s, L = s.stem(o), lx = L[12].x - o.x, lz = L[12].z - o.z, R = this.c.rider.pos, H = o.tree.H * o.tree.s, a0 = hypot(lx, lz) > .7 ? atan2(lx, lz) : atan2(o.x - R.x, o.z - R.z), S = this.c.solids; let b = null, m = 1e9;
    for (let k = 0; k < 15; k++) { const w = (k % 2 ? 1 : -1) * ((k + 1) >> 1) * .42, a = a0 + w; let d = new V(sin(a), 0, cos(a)); const e = s.timber.aim(o, d, H); if (e.dot(d) < .995) continue; let c = abs(w); for (const u of [1.2, 2.2, 3.2, 4.2]) { const x = o.x - d.x * u, z = o.z - d.z * u; if (S.some(q => q !== o && q.r > 0 && abs(q.x - x) < 3 && hypot(q.x - x, q.z - z) < q.r + .7)) c += 9; if (abs(height(x, z) - height(o.x, o.z)) > .30 * u + .3) c += 9; } for (const q of S) if (q !== o && q.tree && !q.tree.cut) { const h = (q.x - o.x) * d.x + (q.z - o.z) * d.z, l = (q.x - o.x) * d.z - (q.z - o.z) * d.x; if (h > .5 && h < H + .6 && abs(l) < .9) c += 1.5; } if (c < m) { m = c; b = d; } } return m < 9 ? b : null;
  }
  hitch(H, o) {
    const h = this.h, d = this.way(o); if (!d) return h.say('No room for NAME on any side of it.', H); const y = height(o.x, o.z), at = this.s.stemAt(o, y + LOW) || { x: o.x, z: o.z, r: .2 }, D = h.make('palm', { x: at.x, z: at.z, yaw: atan2(-d.x, -d.z) - PI / 2, half: 0, r: at.r, o, d, hits: 0, tilt: 0, n: 0 }); D.ya = D.yb = y; D.x0 = at.x; D.z0 = at.z; h.place(D); h.list.push(D); h.hitch(H, D, 1); if (h.on?.D !== D) h.gone(D);
  }
  /** a sixtieth of a second of it: the horse leans until something under there gives */
  pull(T, dt) {
    const h = this.h, { H, D } = T, F = T.F, f = D.f; if (!T.set) { T.set = 1; F.x = D.x; F.z = D.z; } T.B.x = F.x; T.B.z = F.z; const px = H.pos.x - sin(H.yaw) * .20, pz = H.pos.z - cos(H.yaw) * .20, dx = px - F.x, dz = pz - F.z, d = hypot(dx, dz) || 1e-3, over = d - h.reach, q = T.q = h.need(T), going = (T.want || 0) > .1 && !(T.no > 0); T.d = d; T.stuck = 1; T.v = 0; T.str = max(0, over);
    if (over > .26) { H.pos.x -= dx / d * (over - .26); H.pos.z -= dz / d * (over - .26); } const lean = over > -.02 && going && !D.free; T.eff = lean ? T.eff + dt : max(0, T.eff - dt * 2); if (lean && T.eff > .75 + .55 * min(1, q)) { if (q <= 1.02) this.give(T, q); else if (T.eff > 2.3) h.cannot(T, q); }
    if (f) { if (!D.free) { D.w = (D.w || 0) + ((D.tilt - f.a) * 90 - (D.w || 0) * 9) * dt; f.a = max(0, f.a + D.w * dt); f.out = min(.34, f.a * 1.1); } D.x = D.x0 - D.d.x * f.out; D.z = D.z0 - D.d.z * f.out; F.x = D.x; F.z = D.z; if (D.free && !this.s.falling.includes(f)) this.down(T); } this.pose(D);
  }
  /** the knot leans with the stem */
  pose(D) { const f = D.f, a = f ? min(1.45, f.a) : 0; D.G.position.set(D.x + D.d.x * sin(a) * LOW, D.ya, D.z + D.d.z * sin(a) * LOW); D.G.quaternion.setFromAxisAngle(this.v.set(0, 1, 0), D.yaw); if (a) D.G.quaternion.premultiply(this.q.setFromAxisAngle(this.v.set(D.d.z, 0, -D.d.x), a)); D.G.position.y += LOW * (cos(a) - 1) * .5; D.G.updateMatrixWorld(true); }
  give(T, q) {
    const { H, D } = T, h = this.h, s = this.s, c = this.c, o = D.o, S = c.sound, y = height(o.x, o.z), n = ++D.hits, L = H.motion.life; T.eff = 0; T.air = max(0, T.air - .10 * q); L.breath += 1; s.school.learn(H, 'pull', .008); D.tilt = LEAN[n];
    if (n === 1) { o.rooted = 1; const at = s.falling.length; s.fell(o, D.d.clone(), { n: 0 }); const f = D.f = s.falling[at]; f.hold = 1; f.a = 0; f.out = 0; const G = f.parts[0].G, k = new THREE.Mesh(ball(), earth()), r = max(.15, s.stem(o)[0].r) * WET; k.scale.setScalar(r); k.position.copy(G.near.position); k.quaternion.copy(G.near.quaternion); k.castShadow = k.receiveShadow = true; G.add(k); D.ball = o.ball = r; this.hole(o, r, D.d); }
    S.burst(120, .5, .34, 'lowpass', .8, 55); S.burst(420 + 160 * n, .34, .16, 'bandpass', 1.4, 180); S.crack?.(.25 + .1 * n); S.leather?.(3); c.input.rumble(.3, 150); c.jolt?.(.10 + .03 * n); s.leaves(o, o.tree, 5 + n * 3); this.clods(o, 6 + n * 4, .5 + n * .25); h.puff(o.x, y, o.z, 6, 'grass');
    if (n === 1) h.once('root1', 'The ground gives. I can hear it tearing down there.', H, 3000);
    if (n >= LEAN.length - 1) { D.free = 1; D.f.hold = 0; D.f.w = .20; T.lurch = .5; T.see = 2.6; S.burst(260, .9, .34, 'lowpass', .7, 70); S.burst(1500, .5, .14, 'bandpass', .8, 500); this.clods(o, 30, 1.6); }
  }
  /** earth in the air, on the side where the foot comes up */
  clods(o, n, v) { const D = this.h.on?.D, d = D?.d || UP, fx = this.c.fx, y = height(o.x, o.z); for (let i = 0; i < n; i++) { const a = rnd() * 6.28, r = rr(.15, .6), x = o.x - d.x * .25 + cos(a) * r, z = o.z - d.z * .25 + sin(a) * r, k = rr(.7, 1.2); fx.emit(x, y + .06, z, cos(a) * rr(.2, 1.1) * v - d.x * .8 * v, rr(.9, 2.4) * (.5 + .5 * v), sin(a) * rr(.2, 1.1) * v - d.z * .8 * v, rr(.014, .046), rr(.7, 1.2), [.15 * k, .098 * k, .056 * k], 1, 9.8, 0, 3); } if (this.c.weather.wet < .3) for (let i = 0; i < 3; i++) fx.emit(o.x, y + .15, o.z, rr(-.4, .4), rr(.2, .6), rr(-.4, .4), rr(.2, .34), rr(1.2, 2), [.50, .39, .26], .22, .06, .55, 2, y, 1.2, .9); }
  /** it lies there. The rope is still on it, so that it can go home as it is, crown and all */
  down(T) {
    const { H, D } = T, h = this.h, s = this.s, o = D.o, L = (s.down || []).findLast(q => q.o === o); if (!L) return h.off(1); T.knot?.removeFromParent(); T.knot = null; const N = h.take(L, 0, 3, L.parts[4]); h.gone(D); this.foot(N, D.ball); h.down(N, 0); T.D = N; T.e = -1; T.set = 0; T.eff = 0; T.stuck = 1; T.trail = 0; h.knot(T); s.log('uproot', H.name);
    if (h.once('rootout', 'Roots and all. I haven’t even taken the axe out.', H, 3600)) s.hbook.write(H, 'Pulled a palm out of the ground, and looked surprised.');
  }
  /** the lump on the end of a trunk that was pulled out */
  foot(D, r) { D.ball = r; const k = D.lump = new THREE.Mesh(ball(), earth()), f = D.faces[0]; k.scale.setScalar(r); k.position.copy(f.position); k.quaternion.copy(f.quaternion); k.castShadow = k.receiveShadow = true; D.G.add(k); f.visible = false; }
  /** where it stood: torn earth like that of a garden bed, and a smaller heap on the side of the horse */
  hole(o, r, d) { this.holes.push({ o, r: r * 2.3 + .30, d, sand: this.h.ground(o.x, o.z) !== 'grass' }); if (this.holes.length > 8) this.holes.shift(); this.s.farm.clear({ x: o.x, z: o.z }); this.dig(); }
  dig() {
    const B = this.s.farm.bed, P = this.pits ??= (() => { const q = new THREE.InstancedMesh(B.geometry, B.material, 16); q.receiveShadow = true; q.frustumCulled = false; this.s.group.add(q); B.geometry.computeBoundingBox(); this.wide = B.geometry.boundingBox.max.x; return q; })(), m = new THREE.Object3D(), n = new V(), t = new THREE.Quaternion(), c = new THREE.Color(); let i = 0;
    for (const q of this.holes) for (const [u, k] of [[0, 1], [.95, .52]]) { const x = q.o.x - q.d.x * u * q.r, z = q.o.z - q.d.z * u * q.r, e = .5; n.set(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize(); m.position.set(x, height(x, z) - .012, z); m.quaternion.setFromUnitVectors(UP, n).multiply(t.setFromAxisAngle(UP, q.o.x * 7 + u * 2)); m.scale.setScalar(q.r * k / this.wide); m.updateMatrix(); P.setMatrixAt(i, m.matrix); P.setColorAt(i++, q.sand ? c.setRGB(2.9, 4.2, 5.6) : c.set('#ffffff')); } P.count = i; P.visible = i > 0; P.instanceMatrix.needsUpdate = true; if (P.instanceColor) P.instanceColor.needsUpdate = true;
  }
  /** a palm has grown again where one was torn out */
  update() { let k = 0; for (let i = this.holes.length - 1; i >= 0; i--) if (!this.holes[i].o.tree.cut) { this.holes[i].o.rooted = 0; this.holes.splice(i, 1); k = 1; } if (k) this.dig(); }
  /** given up half way: by now it goes over without anybody's help */
  leave(D) { const f = D.f; if (f && !D.free) { f.hold = 0; f.w = .1; } }
}
