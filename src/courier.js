// What Eva's boat gives back once it has all its ribs: a frigate bird comes in from the sea with a folded blanket in its claws, goes round once and lets go.
// The blanket is cloth: it hangs from two threads while it is carried, falls the way cloth falls, and lies where it came down until she picks it up.
import * as THREE from 'three';
import { height, noise, offshore } from './island.js';
import { wipe } from './landpack.js';
import { wind } from './world.js';
import { CLOTHS, GIFT } from './sights.js';
import { Flock, frigate } from './birds.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, ceil, PI } = Math, wrap = a => atan2(sin(a), cos(a)), ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
/** the cloth: points across and along, metres between them. The way of the bird: how far out it comes from, the radius of its round, how high it lets go */
const NX = 11, NY = 14, GAP = .072, OUT = 112, R = 9.5, DROP = 8.2;
export class Courier {
  constructor(s, boat) {
    this.s = s; this.B = boat; this.st = ''; this.F = new Flock(frigate(), 1, { dihedral: .06, wrist: -.30, bend: .07, rough: .52 }); s.group.add(this.F.mesh); this.F.begin(); this.F.done(); this.p = new V(); this.yaw = 0; this.roll = this.ph = 0; this.amp = .1; this.a = new V(); this.n = new V(); this.grip = new V();
    const [, col, stripe] = CLOTHS[GIFT.boat], c = document.createElement('canvas'); c.width = 256; c.height = 352; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 256, 352); x.fillStyle = stripe; for (const [y, h] of [[28, 18], [54, 6], [292, 6], [306, 18]]) x.fillRect(0, y, 256, h); /* wool: threads that are never quite alike, and a little felt over them */ for (let i = 0; i < 352; i += 3) for (let k = 0; k < 256; k += 16) { x.globalAlpha = .03 + .13 * noise(k * .13, i * .37); x.fillStyle = noise(k * .21 + 40, i * .5) > .5 ? '#2a1c10' : '#fff6e0'; x.fillRect(k, i, 17, 1.6); } x.globalAlpha = .05; x.fillStyle = '#2a1c10'; for (let k = 0; k < 256; k += 3) x.fillRect(k, 0, 1, 352); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const g = new THREE.PlaneGeometry(1, 1, NX - 1, NY - 1); this.P = g.attributes.position.array; this.N = g.attributes.normal.array; this.O = new Float32Array(this.P.length); g.attributes.position.setUsage(THREE.DynamicDrawUsage); g.attributes.normal.setUsage(THREE.DynamicDrawUsage); const m = this.M = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 1, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.visible = false; s.group.add(m);
    const L = this.L = [], tie = (a, b, k) => L.push(a * 3, b * 3, 0, k), id = (i, j) => j * NX + i; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { if (i + 1 < NX) tie(id(i, j), id(i + 1, j), 1); if (j + 1 < NY) tie(id(i, j), id(i, j + 1), 1); if (i + 1 < NX && j + 1 < NY) { tie(id(i, j), id(i + 1, j + 1), .5); tie(id(i + 1, j), id(i, j + 1), .5); } if (i + 2 < NX) tie(id(i, j), id(i + 2, j), .12); if (j + 2 < NY) tie(id(i, j), id(i, j + 2), .12); } for (let q = 0; q < L.length; q += 4) { const a = L[q] / 3, b = L[q + 1] / 3; L[q + 2] = hypot(a % NX - b % NX, ((a / NX) | 0) - ((b / NX) | 0)) * GAP; }
    this.pins = [id((NX >> 1) - 1, 1), id((NX >> 1) + 1, 1)];
  }
  get c() { return this.s.c; }
  /** which way over the sea it comes, and where it lets go: in front of her, on open ground, so that the picture behind her back is free of ribs and posts */
  spot(me) {
    if (this.D && !me) return this.D; const B = this.B, S = this.c.solids.filter(o => hypot(o.x - B.x, o.z - B.z) < 30), P = me && hypot(me.x - B.x, me.z - B.z) < 16 ? me : B.gap, out = atan2(B.z, B.x), free = (x, z) => { let m = 2; for (const o of S) { const d = hypot(o.x - x, o.z - z) - (o.r || 0); if (d < m) m = d; } return m; }; let b = null, k = -1e9;
    for (const a of [0, .3, -.3, .6, -.6, .9, -.9, 1.15, -1.15]) { const ux = cos(out + a), uz = sin(out + a); let back = 2; for (let r = .8; r < 5; r += .5) back = min(back, free(P.x - ux * r, P.z - uz * r)); for (const [f, q] of [[4.8, 1.7], [4.8, -1.7], [5.8, 1.9], [5.8, -1.9], [4.2, 1.4], [6.6, 0]]) { const x = P.x + ux * f - uz * q, z = P.z + uz * f + ux * q, g = free(x, z) - .6; if (g < .1 || offshore(x, z) > -6) continue; const v = min(.9, back) * 4 + min(1, g) - abs(a) * .5 - abs(f - 4.8) * .1; if (v > k) { k = v; b = { x, z, ux, uz, back }; } } }
    b ??= { x: B.gap.x + cos(out) * 5, z: B.gap.z + sin(out) * 5, ux: cos(out), uz: sin(out), back: 0 }; let few = 1e9; for (const q of [1, -1]) { const cx = b.x - b.uz * q * R, cz = b.z + b.ux * q * R; let n = 0; for (const o of S) if (o.tree && abs(hypot(o.x - cx, o.z - cz) - R) < 2.6) n++; if (n < few) { few = n; b.side = q; } }
    b.y = height(b.x, b.z); b.sx = P.x + b.ux * 9; b.sz = P.z + b.uz * 9; return this.D = b;
  }
  /** where the bird is after s metres of its way */
  path(q, o) {
    const D = this.spot(), { ux, uz, side: w } = D, cx = D.x - uz * w * R, cz = D.z + ux * w * R, C = 2 * PI * R, half = PI * R; let x, z, y;
    if (q < OUT) { const k = OUT - q; x = D.x + ux * k + -uz * w * -.0016 * k * k; z = D.z + uz * k + ux * w * -.0016 * k * k; y = DROP + 2.4 + 15 * ss(0, OUT, k); }
    else if (q < OUT + C + half) { const a = (q - OUT) / R; /* from D, inward first, round the middle */ const ex = uz * w, ez = -ux * w, px = -ux, pz = -uz; x = cx + ex * R * cos(a) + px * R * sin(a); z = cz + ez * R * cos(a) + pz * R * sin(a); y = DROP + 2.4 * (1 - ss(0, C * .92, q - OUT)) + 6 * ss(C, C + half, q - OUT); }
    else { const k = q - OUT - C - half; x = D.x - 2 * uz * w * R + ux * k; z = D.z + 2 * ux * w * R + uz * k; y = DROP + 6 + 16 * ss(0, 120, k); }
    o.set(x, D.y + y, z); return o;
  }
  get off() { return OUT + 2 * PI * R; }
  /** she steps back to look at the thing as a whole, out from under the roof: from there one sees the sky */
  back() { const B = this.B, S = this.c.solids; let b = null, k = -9; for (const [x, z] of [[-.6, -5.6], [-1.6, -5.2], [.4, -6.2], [-2.8, -5.8], [-1.2, -6.8]]) { const [X, Z] = B.out(x, z); let m = 1.2; for (const o of S) if (abs(o.x - X) < 4) m = min(m, hypot(o.x - X, o.z - Z) - (o.r || 0) - .3); if (m > k + .15) { k = m; b = [X, Z]; } } this.Q = b; this.t = 0; this.st = 'step'; }
  step(dt) { const c = this.c, R = c.rider, I = c.input, dx = this.Q[0] - R.pos.x, dz = this.Q[1] - R.pos.z, d = hypot(dx, dz); this.t += dt; if (d < .35 || this.t > 5 || d > 12 || c.mode() !== 'walk' || abs(I.x) + abs(I.y) > .4) { R.speed = 0; return this.fly(); } this.s.busy = max(this.s.busy, .2); R.yaw += wrap(atan2(dx, dz) - R.yaw) * min(1, dt * 6); R.speed = min(1.7, .5 + d); }
  fly() { this.st = 'fly'; this.q = 0; this.kv = 0; this.said = 0; this.free = this.spot(this.c.me()).back < .3 ? 1 : 0; this.path(0, this.p); this.path(.5, this.a); this.yaw = atan2(this.a.x - this.p.x, this.a.z - this.p.z); this.hold(); this.lay(1); this.M.visible = true; }
  /** it came while nobody was here, or before the game was closed: it lies there already */
  wait() { const D = this.spot(); this.st = 'fall'; this.t = 0; this.grip.set(D.x, D.y + 1.45, D.z); this.lay(1); for (let i = 0; i < 200; i++) this.cloth(1 / 60, false); this.rest(); }
  hold() { const c = cos(this.yaw), s = sin(this.yaw); this.grip.set(this.p.x - s * .03, this.p.y - .155, this.p.z - c * .03); }
  /** every point where it is at the beginning: hanging from the claws, or level in the air */
  lay(hang) { const { P, O, grip: G } = this, c = cos(this.yaw), s = sin(this.yaw); for (let k = 0; k < NX * NY; k++) { const i = k % NX - (NX - 1) / 2, j = (k / NX) | 0, a = i * GAP * (hang ? .7 : .8), b = (j - (hang ? 1 : (NY - 1) / 2)) * GAP, e = hang ? 0 : .05 * sin(i * 1.1) * sin(j * .9 + 1) + .05 * noise(i * .7 + 3, j * .6); P[k * 3] = G.x + c * a - (hang ? s * b * .45 : s * b * -.8); P[k * 3 + 1] = G.y + (hang ? -b * .88 : e); P[k * 3 + 2] = G.z - s * a - (hang ? c * b * .45 : c * b * -.8); } O.set(P); }
  /** one frame of cloth. held: the claws have it */
  cloth(dt, held) {
    const { P, O, N, L, grip: G, pins } = this, W = wind.uWind.value, wx = W.x * .55, wz = W.z * .55, n = min(4, max(1, ceil(dt / .0125))), h = dt / n, m = 3 * (NX * 7 + 5), gx = P[m], gz = P[m + 2], g0 = height(gx, gz), ax = (height(gx + .5, gz) - g0) * 2, az = (height(gx, gz + .5) - g0) * 2; let live = 0;
    for (let q = 0; q < n; q++) {
      this.normals(); for (let k = 0; k < P.length; k += 3) { const vx = P[k] - O[k], vy = P[k + 1] - O[k + 1], vz = P[k + 2] - O[k + 2]; O[k] = P[k]; O[k + 1] = P[k + 1]; O[k + 2] = P[k + 2]; const rx = vx / h - wx, ry = vy / h, rz = vz / h - wz, f = rx * N[k] + ry * N[k + 1] + rz * N[k + 2], e = -min(24, abs(f)) * f * 1.9 * h * h, d = 1 - .35 * h; P[k] += vx * d + N[k] * e; P[k + 1] += vy * d + N[k + 1] * e - 9.8 * h * h; P[k + 2] += vz * d + N[k + 2] * e; }
      if (held) { const c = cos(this.yaw), s = sin(this.yaw); for (let i = 0; i < 2; i++) { const k = pins[i] * 3, u = i ? .045 : -.045; P[k] = G.x + c * u; P[k + 1] = G.y; P[k + 2] = G.z - s * u; } }
      for (let it = 0; it < 3; it++) for (let r = 0; r < L.length; r += 4) { const a = L[r], b = L[r + 1], x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, e = (l - L[r + 2]) / l * .5 * (l > L[r + 2] ? min(1, L[r + 3] * 2) : L[r + 3]); P[a] += x * e; P[a + 1] += y * e; P[a + 2] += z * e; P[b] -= x * e; P[b + 1] -= y * e; P[b + 2] -= z * e; }
      if (!held) for (let k = 0; k < P.length; k += 3) { const y = g0 + (P[k] - gx) * ax + (P[k + 2] - gz) * az + .012 + .016 * ((k * 7 % 11) / 11) * ((k / 3 | 0) % 3 ? 1 : .3); if (P[k + 1] < y) { P[k + 1] = y; O[k + 1] = mix(O[k + 1], y, .9); O[k] = mix(O[k], P[k], .55); O[k + 2] = mix(O[k + 2], P[k + 2], .55); live++; } }
    }
    this.normals(); const A = this.M.geometry.attributes; A.position.needsUpdate = A.normal.needsUpdate = true; return live / n;
  }
  normals() { const { P, N } = this; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = (j * NX + i) * 3, a = (j * NX + max(0, i - 1)) * 3, b = (j * NX + min(NX - 1, i + 1)) * 3, c = (max(0, j - 1) * NX + i) * 3, d = (min(NY - 1, j + 1) * NX + i) * 3, x1 = P[b] - P[a], y1 = P[b + 1] - P[a + 1], z1 = P[b + 2] - P[a + 2], x2 = P[c] - P[d], y2 = P[c + 1] - P[d + 1], z2 = P[c + 2] - P[d + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2, l = Math.sqrt(x * x + y * y + z * z) || 1; N[k] = x / l; N[k + 1] = y / l; N[k + 2] = z / l; } }
  /** what is rooted under the cloth goes, or it would stand up through it */
  rest() { const k = 3 * (NX * 7 + 5), x = this.x = this.P[k], z = this.z = this.P[k + 2]; this.st = 'lie'; wipe((a, b, r) => hypot(a - x, b - z) < .82 + min(r, .14)); this.c.mow?.(x, z); for (const l of this.s.forage.cells.values()) for (const q of l) if (hypot(q.x - x, q.z - z) < .95 && !(q.back > 0)) this.s.forage.take(q); this.M.visible = true; this.M.geometry.computeBoundingSphere(); this.M.frustumCulled = true; }
  take() { this.st = 'done'; this.M.visible = false; }
  update(dt) {
    this.dt = dt; if (!this.st || this.st === 'lie' || this.st === 'done') { if (this.air) this.bird(dt); return; } if (this.st === 'step') return this.step(dt); const s = this.s, c = this.c, I = c.input;
    if (this.st === 'fly') { this.bird(dt); this.hold(); this.cloth(dt, true); this.follow(this.q < OUT - 14 ? this.p : this.sky(this.D.y + 6.5)); if (!this.said && this.q > OUT * .28) { this.said = 1; c.sound.gull(); c.toast('A frigate bird. They steal for a living. What has this one got?', 4600); } if (this.q >= this.off - .5) { this.st = 'fall'; this.t = this.low = this.down = 0; c.sound.gull(); } return; }
    if (this.air) this.bird(dt); this.t += dt; if (!this.down) this.follow(this.sky(this.P[3 * (NX * 7 + 5) + 1])); const on = this.cloth(dt, false); if (on > 8 && !this.down) { this.down = 1; c.sound.rustle(); } this.low = on > NX * NY * .5 ? this.low + dt : 0; if (this.low > 1.6 || this.t > 14) { this.rest(); s.pointer.at('mail', this.x, this.z, { up: .7, r: 2, T: 60 }); }
  }
  /** past her, not at the spot itself, or she would stand in front of it */
  sky(y) { return this.n.set(this.D.sx, y, this.D.sz); }
  /** the picture turns after it, until the player has other ideas */
  follow(q) { const c = this.c, I = c.input, e = c.camera.position; if (abs(I.x) + abs(I.y) > .4 || abs(I.lx || 0) + abs(I.ly || 0) > .02 || c.mode() !== 'walk') this.free = 1; if (this.free) return; { const R = c.rider; if (R.speed < .1) R.yaw += wrap(atan2(q.x - R.pos.x, q.z - R.pos.z) - R.yaw) * min(1, this.dt * 1.8); } c.lookAt?.(q.x, q.z, .5, -max(-.05, min(.30, atan2(q.y - e.y, hypot(q.x - e.x, q.z - e.z)) * .75))); }
  /** beats, glides, leans into the turn, and is gone behind the surf */
  bird(dt) {
    this.air = 1; const q = this.q, turn = q > OUT - 12 && q < OUT + 3 * PI * R, want = q < OUT - 30 ? 13.5 : turn ? 8.6 : 11.5; this.kv = this.kv ? this.kv + (want - this.kv) * min(1, dt * .8) : want; this.q += this.kv * dt; if (this.q > this.off + PI * R + 190) { this.air = 0; this.F.begin(); this.F.done(); return; }
    const o = this.a.copy(this.p); this.path(this.q, this.p); const dx = this.p.x - o.x, dy = this.p.y - o.y, dz = this.p.z - o.z, l = hypot(dx, dz) || 1e-4, y = atan2(dx, dz), w = wrap(y - this.yaw) / max(dt, .001); this.yaw = y; this.roll += (max(-.75, min(.75, -w * this.kv / 9.8)) - this.roll) * min(1, dt * 2.6);
    const near = this.q - this.off, beat = near > -3 && near < 16 || this.q > this.off + 16 && sin(this.q * .06) > -.2 || this.q < OUT && sin(this.q * .085 + 1.2) > .55; this.amp += ((beat ? .52 : .025) - this.amp) * min(1, dt * 2.4); this.ph = (this.ph + dt * (beat ? 11.5 : 7)) % (2 * PI); this.F.begin(); this.F.put(this.p, this.yaw, max(-.5, min(.5, -atan2(dy, l) * .8 - .04)), this.roll, this.ph, this.amp, 0, 0, near > -12 && near < 6 ? -.5 : .05, .25 * sin(this.q * .05)); this.F.done();
  }
}
