// Her own hair in motion: it hangs on strings of weights (Swing). The styles are laid in hairdo.js, the head under them is in scalp.js.
// Only the shape changes with a style, the material (hair.js, HERS) is always the same one.
import * as THREE from 'three';
import { KN, hairUniforms, hairMaterial, hairDepth } from './hair.js';
import { STYLE, FRONTS, HIGH, LOW, make } from './hairdo.js';
import { shave, PART } from './scalp.js';
import { DYES } from './mane.js';
import { hue } from './face.js';
import { isCape } from './cape.js';
const V = THREE.Vector3, { min, max, abs, hypot, sin, cos, exp, PI } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, v = (x, y, z) => new V(x, y, z);
/** her trunk and neck as hair feels them, in the space of the chest: how far her skin is from an upright line, for every height and direction */
const NA = 40, NY = 36, Y0 = 1.10, DY = .013, AZ = -.055;
function trunk(R) {
  const M = new Float32Array(NA * NY), { P, T } = R.form, q = v(); for (const [i, j, k] of T) { const a = P[i], b = P[j], c = P[k]; if (max(a.y, b.y, c.y) < Y0 - .01 || min(a.y, b.y, c.y) > Y0 + NY * DY || max(abs(a.x), abs(b.x), abs(c.x)) > .215) continue; const n = Math.ceil(max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / .006); for (let e = 0; e <= n; e++) for (let f = 0; f <= n - e; f++) { q.copy(a).multiplyScalar(1 - (e + f) / n).addScaledVector(b, e / n).addScaledVector(c, f / n); const y = Math.round((q.y - Y0) / DY), d = hypot(q.x, q.z - AZ), g = (Math.round(Math.atan2(q.x, q.z - AZ) / (2 * PI) * NA) + NA) % NA; if (y >= 0 && y < NY && d < .20) M[y * NA + g] = max(M[y * NA + g], d); } }
  for (let y = 1; y < NY; y++) for (let g = 0; g < NA; g++) if (!M[y * NA + g]) M[y * NA + g] = M[(y - 1) * NA + g] || .055; return M;
}
const Zz = v(0, 0, 1), a = v(), b = v(), c = v(), d = v(), nn = v();
const near = (M, g, y) => { y = min(NY - 1.001, max(0, y)); g = ((g % NA) + NA) % NA; const i = Math.floor(g), j = Math.floor(y), u = g - i, w = y - j, k = (i + 1) % NA; return (M[j * NA + i] * (1 - u) + M[j * NA + k] * u) * (1 - w) + (M[(j + 1) * NA + i] * (1 - u) + M[(j + 1) * NA + k] * u) * w; };
/** takes a point out of her body, by the shortest way */
function clear(M, p, more) {
  const x = p.x, z = p.z - AZ, l = hypot(x, z) || 1e-4, g = Math.atan2(x, z) / (2 * PI) * NA, y = (p.y - Y0) / DY; if (y < 0 || y > NY + 4) return false; const R = near(M, g, y) + more, f = l - R; if (f >= 0) return false;
  const ry = (near(M, g, y + 1) - near(M, g, y - 1)) / (2 * DY), rg = (near(M, g + 1, y) - near(M, g - 1, y)) / 2 * NA / (2 * PI) / l, k = 1 + ry * ry + rg * rg, s = -f / k; p.x += s * (x / l - rg * z / l); p.z += s * (z / l + rg * x / l); p.y -= s * ry; return true;
}
/** strings of weights that hang on her head. All of it lives in a frame that travels with her: her speed is wind, a change of speed throws the hair */
class Swing {
  constructor() { const N = KN * 5; this.p = Array.from({ length: N }, () => v()); this.o = this.p.map(() => v()); this.l = this.p.map(() => v()); this.pin = Array.from({ length: 10 }, () => v()); this.was = this.pin.map(() => v()); this.at = v(); this.v = v(); this.dv = v(); this.air = v(); this.on = false; this.n = Math.random() * 9; }
  /** H: HerHair, with everything about this moment */
  update(dt, S, H) {
    const { p, o, pin, was, dv, air } = this, L = S.seg, wet = H.wet, h0 = min(.05, max(.002, dt)), n = Math.ceil(h0 / .0125), h = h0 / n; a.setFromMatrixPosition(H.R.root.matrixWorld); if (a.distanceToSquared(this.at) > 4) this.on = false; b.subVectors(a, this.at).divideScalar(h0); this.at.copy(a);
    if (!this.on) this.v.copy(b.set(0, 0, 0)); dv.subVectors(b, this.v).clampLength(0, 2).multiplyScalar(.5); this.v.add(dv); dv.divideScalar(n); for (const g of S.run) for (let i = 0; i < 2; i++) { const k = g * 2 + i; was[k].copy(pin[k]); H.head(S.rest[g][i], pin[k]); if (!this.on) was[k].copy(pin[k]); }
    if (!this.on) { this.on = true; for (const g of S.run) for (let i = 0; i < KN; i++) { const q = p[g * KN + i]; if (i < 2) q.copy(pin[g * 2 + i]); else { q.copy(p[g * KN + i - 1]); q.y -= L; } o[g * KN + i].copy(q); this.l[g * KN + i].copy(q).add(this.at).applyMatrix4(H.I); } }
    for (let s = 1; s <= n; s++) { this.n += h; const N = this.n, gu = 1 + .45 * sin(N * .9) * sin(N * .37 + 1) + .25 * sin(N * 2.3); air.copy(H.wind).multiplyScalar(gu).sub(this.v).multiplyScalar(S.lee ?? 1);
      for (const g of S.run) { const e0 = g * KN; for (let i = 0; i < 2; i++) { const q = p[e0 + i]; o[e0 + i].copy(q); q.lerpVectors(was[g * 2 + i], pin[g * 2 + i], s / n); }
        for (let i = 2; i < KN; i++) { const q = p[e0 + i], u = o[e0 + i], e = (i - 1) / (KN - 2); a.subVectors(q, u).divideScalar(h).clampLength(0, 7).sub(dv); b.subVectors(air, a); const sp = b.length(), f = S.drag * (1 - .62 * wet) * (.95 + .1 * e) * sp / (1 + .10 * sp); /* a storm does not hold it up like a flag */ a.addScaledVector(b, 1 - exp(-(f + .9) * h));
          c.subVectors(p[e0 + i - 1], o[e0 + i - 1]).divideScalar(h).clampLength(0, 14).sub(a); a.addScaledVector(c, 1 - exp(-(S.rub * (1 + 2.6 * wet)) * h)); a.y -= 9.8 * h; /* it rubs on itself; and behind her the air is never quiet */
          const m = .35 + .65 * e, w = min(6, f * sp) * (S.flap ?? (S.home ? .30 : .38)) * m * h; a.addScaledVector(H.side, H.step * m * h + w * (sin(N * 5.2 - i * .45 + g * 2.1) + .6 * sin(N * 3.1 - i * .3 + g))); a.y += w * .5 * sin(N * 4.3 - i * .4 + g * 1.3);
          if (S.home) { const k = S.home * H.rest * (g > 2 ? 1 + 2.2 * H.fr[g - 3] : 1); a.addScaledVector(H.home(g, i, c).sub(q), k * h); } u.copy(q); q.addScaledVector(a, h); } }
      for (let it = 0; it < 4; it++) for (const g of S.run) { const e0 = g * KN; for (let i = 2; i < KN; i++) { const q = p[e0 + i], u = p[e0 + i - 1]; a.subVectors(u, p[e0 + i - 2]).setLength(L).add(u); q.lerp(a, S.stiff * (S.home ? max(S.firm, (max(0, 1 - (i - 2) * .30)) ** 1.5) : max(S.firm * .13, .34 * .5 ** (i - 2)))); /* a tail stands off its tie a little and then hangs */
          if (S.sheet && g < 3 && g) { a.subVectors(q, p[i]); const l = a.length() || 1, m = S.sheet * (1 + .5 * H.loosen); if (l > m) q.addScaledVector(a, (m / l - 1) * .12); } /* the sheet stays together */
          if (it && H.out(q, i, S.wide * (1 - .35 * i / KN))) o[e0 + i].lerp(q, .10 + .10 * wet); a.subVectors(q, u); const l = a.length() || 1; if (it < 3 && i > 2) { a.multiplyScalar((l - L) / l * .5); q.sub(a); u.add(a); } else q.copy(u).addScaledVector(a, L / l); /* both ends give way: if only the lower one does, all the swing ends up in the tip */ } } }
  }
  /** into the space of the mesh. l: the same a little later, for the lighter locks */
  write(U, H, dt) { const G = U.uG.value, F = U.uL.value, S = H.S, k = 1 - exp(-dt * 10); for (let g = 0; g < 5; g++) { const run = S.run.includes(g); for (let i = 0; i < KN; i++) { const m = g * KN + i, q = G[m]; if (run) { q.copy(this.p[m]); if (i > 1 && i < KN - 1) { a.copy(this.p[m - 1]).add(this.p[m + 1]).multiplyScalar(.5); q.lerp(a, .4); } q.add(this.at).applyMatrix4(H.I); } else if (S.rest[g]) H.head(S.rest[g][i], q).add(this.at).applyMatrix4(H.I); else q.copy(G[0]); this.l[m].lerp(q, i < 2 ? 1 : k); F[m].copy(this.l[m]); } } }
}

/** what lies round her head and presses the hair down */
const BAND = new Set(['bandana', 'skullbandana', 'headband', 'headsash', 'crown', 'thorncrown', 'goldtiara', 'rubycirclet', 'royalcrown', 'seacrown']);

export class HerHair {
  constructor(R) {
    this.R = R; shave(R); const U = this.U = hairUniforms({ shape: [.034, .021, 1.4, 0] }); U.uG = { value: Array.from({ length: KN * 5 }, () => v()) }; U.uL = { value: Array.from({ length: KN * 5 }, () => v()) }; U.uSway = { value: v() }; U.uEnds = { value: 0 }; U.uHd = { value: new THREE.Matrix3() }; U.uCh = { value: new THREE.Matrix3() }; U.uRoot.value.setRGB(.300, .172, .074); U.uTip.value.setRGB(.56, .365, .170); U.uOdd.value.set(.215, .118, .050, .12);
    const m = this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), hairMaterial(U, 'p')); m.name = 'Pony'; m.customDepthMaterial = hairDepth(U, 'p'); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.asIs = 1; m.onBeforeShadow = () => { const r = m.geometry.userData.dark; if (r) m.geometry.setDrawRange(...r); }; m.onAfterShadow = () => { const n = m.geometry.userData.main; if (n !== undefined) m.geometry.setDrawRange(0, n); }; R.root.add(m);
    const k = this.knot = new THREE.InstancedMesh(new THREE.TorusGeometry(.0135, .0036, 7, 20), new THREE.MeshStandardMaterial({ color: '#5a2418', roughness: .8 }), 6); k.name = 'Tie'; k.frustumCulled = false; k.castShadow = true; R.root.add(k); this.obj = new THREE.Object3D();
    this.q = new THREE.Quaternion(); this.sq = new THREE.Quaternion(); this.t = new THREE.Quaternion(); this.M = new THREE.Matrix4(); this.I = new THREE.Matrix4(); this.Hd = new THREE.Matrix4(); this.HdI = new THREE.Matrix4(); this.Ch = new THREE.Matrix4(); this.ChI = new THREE.Matrix4(); this.Q = new THREE.Matrix4(); this.side = v(); this.wind = v(); this.fr = [0, 0]; this.to = [0, 0]; this.next = 14; this.yaw = 0; this.sw = new Swing(); this.wet = 0; this.rest = 1; this.loosen = 0;
    this.over({ top: 1 }); this.set('pony');
  }
  /** what lies on her shoulders and back. The hood of a cape lies behind her neck like a roll, and the hair lies on it */
  over(w) { this.roll = isCape(w.over); this.thick = this.roll ? .046 : w.over ? .022 : w.top ? .010 : 0; }
  set(k) { if (!STYLE[k] || k === 'hood') k = 'pony'; if (k === this.k) return; this.k = k; if (STYLE[k + '~']) make(k + '~'); make('hood'); this.use(k); this.sw.on = false; }
  /** with a hat on she ties it at the nape. Both shapes are ready */
  use(k) { const m = make(k); this.now = k; this.S = STYLE[k]; this.mesh.geometry = m.g; this.ties = m.ties; PART.value.set(this.S.part || 0, k === 'hood' ? 0 : this.S.part === undefined ? 0 : /^(long)?plaits/.test(k) ? 2 : 1); }
  /** key: one of DYES, or nothing for her own blond. ends: only the lower half. The scalp takes the colour of the roots (hue in face.js) */
  dye(key, ends, k = 1) {
    const U = this.U, D = DYES[key], own = [[.300, .172, .074], [.56, .365, .170], [.215, .118, .050, .12]], bow = key === 'rainbow'; let [root, tip, odd] = own; if (D?.[1]) { tip = D[2]; if (!ends) { root = D[1].map((q, i) => q * .82 + D[2][i] * .18); odd = [...D[1].map(q => q * .6), .14]; } [root, tip, odd] = [root, tip, odd].map((c, i) => c.map((q, j) => own[i][j] + (q - own[i][j]) * k)); }
    U.uRoot.value.setRGB(...root); U.uTip.value.setRGB(...tip); U.uOdd.value.set(...odd); U.uBow.value = bow ? k : key === 'zebra' ? -k : 0; if (U.uGlow) U.uGlow.value = key === 'glow' ? k : 0; U.uEnds.value = ends && (bow || D?.[1]) ? 1 : 0; const P = hue.value; P.set(...root, bow && !ends ? 1 + k : 1);
  }
  /** from the head as it was modelled into the frame of the strings */
  head(q, o) { return o.copy(q).applyMatrix4(this.Hd); }
  /** where a string of loose hair would like to lie */
  home(g, i, o) { o.copy(this.S.rest[g][i]); if (g > 2 && this.fr[g - 3] > 0) o.lerp(FRONTS[g - 3][i], this.fr[g - 3]); return o.applyMatrix4(this.S.head ? this.Hd : this.Ch); }
  /** never through trunk, neck, head, hat and quiver */
  out(q, i, w) {
    let hit = false; d.copy(q).applyMatrix4(this.HdI); { const y = d.y - 1.636, z = d.z + .076, e = hypot(d.x / (.080 + w), y / (.112 + w), z / (.090 + w)); if (e < 1) { d.set(d.x / e, 1.636 + y / e, z / e - .076); hit = true; } }
    if (this.S.face) { const y = d.y - 1.588, z = d.z - .002, e = hypot(d.x / (.0625 + w * .35), y / (.108 + w), z / (.066 + w)); if (e < 1) { d.set(d.x / e, 1.588 + y / e, z / e + .002); hit = true; } } /* her cheeks, for the locks beside them */
    if (this.hat) { nn.copy(d); nn.y -= 1.665; nn.z += .058; const y = nn.y * .9916 - nn.z * .1296, z = nn.z * .9916 + nn.y * .1296, l = hypot(nn.x, z) || 1e-4, e = max(0, l - .090); if (l < .225) { const top = -.012 - w + e ** 1.35 * (1.55 * (abs(nn.x) / l) ** 2.8 - .62 * (z / l) ** 2); if (y > top) { d.y -= y - top; hit = true; } } } if (hit) q.copy(d).applyMatrix4(this.Hd);
    if (this.quiver) { d.copy(q).applyMatrix4(this.Q); const y = d.y, k = y > .24 ? .050 : .062, l = hypot(d.x, d.z / .80) || 1e-4; if (y > -.27 && y < .62 && l < k + w) { d.x *= (k + w) / l; d.z *= (k + w) / l; q.copy(d.applyMatrix4(this.quiver.matrixWorld).sub(this.sw.at)); hit = true; } }
    d.copy(q).applyMatrix4(this.ChI); if (this.roll && d.z < -.09 && d.y > 1.24 && d.y < 1.52) { const z = mix(-.13, -.236 - w, ss(1.24, 1.30, d.y) * ss(1.52, 1.462, d.y) * (1 - ss(.075, .140, abs(d.x)))); if (d.z > z) { d.z = z; q.copy(d).applyMatrix4(this.Ch); hit = true; } } /* outwards only, or it would pile up on the hood */
    if (clear(this.R.trunkMap ??= trunk(this.R), d, (this.roll && this.S.head ? mix(.046, .012, ss(-.12, -.07, d.z)) : this.thick) + w)) { q.copy(d).applyMatrix4(this.Ch); hit = true; } return hit;
  }
  /** now and then the outer locks fall over the shoulder: when she turns her head or bends down. A run takes them back */
  fall(dt, own, lean) {
    const R = this.R, y = R.head.rotation.y; const turn = (y - this.yaw) / max(.004, dt); this.yaw = y; this.next -= dt; for (const i of [0, 1]) { const s = i ? 1 : -1; if (this.to[i]) { if (own > 3.2 || this.next < 0 && turn * s > .9) { this.to[i] = 0; this.next = 12 + Math.random() * 25; } } else if (own < 2.2 && this.next < 0 && (turn * s < -.9 || lean > .5 || this.next < -20)) { this.to[i] = 1; this.next = 14 + Math.random() * 30; } this.fr[i] += (this.to[i] - this.fr[i]) * min(1, dt * 3); }
  }
  /** short hair has no strings, only one spring: it lags behind her head and lifts in the wind */
  toss(dt, v_) {
    const P = this.sp ??= v(), D = this.sv ??= v(), at = this.top ??= v(), was = this.wasV ??= v(), h = min(.034, max(.002, dt)); b.set(0, 1.72, -.03).applyMatrix4(this.Hd); c.subVectors(b, at).divideScalar(h).add(this.sw.v); at.copy(b); if (!this.tossed || c.distanceToSquared(was) > 400) { this.tossed = 1; was.copy(c); P.set(0, 0, 0); D.set(0, 0, 0); }
    d.subVectors(c, was).clampLength(0, 3); was.copy(c); D.addScaledVector(d, -.35 * (1 - .5 * this.wet)); c.subVectors(this.wind, c); const w = c.length(), n = this.sw.n * 1; D.addScaledVector(c, (.03 * w * (1 + .5 * sin(n * 11) + .4 * sin(n * 6.3))) * h); D.y += w * w * .012 * sin(n * 9) * h; D.addScaledVector(P, -190 * h).multiplyScalar(exp(-7 * h)); P.addScaledVector(D, h).clampLength(0, .022); this.sw.n += this.S.run.length ? 0 : h; this.U.uSway.value.copy(P).transformDirection(this.I).multiplyScalar(P.length());
  }
  /** wind: metres a second. Her own speed the strings know by themselves */
  update(dt, wind, wet) {
    const R = this.R, up = R.hood && !R.tucked && !R.hat.visible && isCape(R.worn?.over), want = up ? 'hood' : this.k + (R.hat.visible ? ['~', '=', ''] : BAND.has(R.worn?.head) ? ['=', '~', ''] : ['']).find(q => STYLE[this.k + q]); if (want !== this.now) this.use(want); { const in_ = !!this.shut && R.hat.visible; if (in_ !== !!this.in_) { this.in_ = in_; this.mesh.visible = this.knot.visible = !in_ && !up; } else if (in_) this.mesh.visible = this.knot.visible = false; } /* a closed helmet: all of it inside */ if (up) this.mesh.visible = true; /* only what shows under the rim of the hood */ const S = this.S, U = this.U, e = R.J.Head, own = hypot(this.sw.v.x, this.sw.v.z), v_ = hypot(wind.x * 1.25 - this.sw.v.x, wind.z * 1.25 - this.sw.v.z); /* own: how fast she goes, v_: the air */ const s = R.J.Spine2, W = R.root.matrixWorld, { q, sq, t, obj, M } = this, sw = this.sw, hats = R.hat.visible; this.wet = wet; this.wind.copy(wind).multiplyScalar(1.25); q.copy(e.q).multiply(t.copy(e.bq).invert()); sq.copy(s.q).multiply(t.copy(s.bq).invert()); this.I.copy(W).invert(); this.side.set(1, 0, 0).transformDirection(W); a.setFromMatrixPosition(W);
    for (const [m, i, r, n] of [[this.Hd, this.HdI, q, e], [this.Ch, this.ChI, sq, s]]) { m.makeRotationFromQuaternion(r); b.copy(n.bp).applyQuaternion(r); m.setPosition(n.p.x - b.x, n.p.y - b.y, n.p.z - b.z).premultiply(W); m.elements[12] -= a.x; m.elements[13] -= a.y; m.elements[14] -= a.z; i.copy(m).invert(); }
    this.hat = hats; const Qv = R.wornS?.hands?.quiver; this.quiver = Qv?.visible ? Qv : null; if (this.quiver) { this.Q.copy(Qv.matrixWorld).invert().multiply(M.makeTranslation(a.x, a.y, a.z)); }
    { const f = R.speed > .3 ? cos((R.phase || 0) * 2 * PI) * min(1, R.speed * .45) : sin(this.sw.n * 6.9) * (.7 + .3 * sin(this.sw.n * .8)) * min(1, own * .28); this.step = f * (S.home ? 2.2 : 4.2) * (1 - .6 * wet); } /* her hips swing, and the tail with them */ this.rest = 1 - (S.head ? .45 : .8) * min(1, v_ * .11); this.loosen = min(1, v_ * .10); if (S.sheet && !S.curtain) this.fall(dt, own, R.torso.rotation.x + R.hips.rotation.x); if (!this.mesh.visible) { sw.on = false; return; } sw.update(dt, S, this); sw.write(U, this, dt);
    U.uHd.value.setFromMatrix4(M.makeRotationFromQuaternion(q)); U.uCh.value.setFromMatrix4(M.makeRotationFromQuaternion(S.head ? q : sq)); this.toss(dt, v_); U.uShape.value.x = S.seg * 8; U.uShape.value.w += (min(1, v_ * .09) * (1 - .8 * wet) - U.uShape.value.w) * min(1, dt * 3); U.uHair.value.set(1, wet, R.clock % 628.3, min(.8, v_ * .10) * (1 - .5 * wet));
    const K = this.knot, G = U.uG.value; let n = 0; if (/^(long)?(pony|plait|bun|strands)$/.test(this.k) && !up) for (let i = 0; i < 3; i++) { const Z = S.low ? LOW : HIGH, hang = S.run.includes(0) ? .30 + i * .28 : 0; /* the tie lies round the strand and turns with it */ a.copy(Z.n).applyQuaternion(q); if (hang) a.lerp(b.subVectors(G[1], G[0]).normalize(), hang).normalize(); if (!i) this.head(b.copy(Z.p), obj.position).add(sw.at).applyMatrix4(this.I).addScaledVector(a, hang ? .0025 : .004); else obj.position.addScaledVector(a, .0052); obj.quaternion.setFromUnitVectors(Zz, a); obj.scale.setScalar(i === 1 ? 1.06 : .99); obj.updateMatrix(); K.setMatrixAt(n++, obj.matrix); }
    for (const T of this.ties) { const i = Math.floor(T.at), b0 = T.g * KN; obj.position.lerpVectors(G[b0 + i], G[b0 + i + 1], T.at - i); a.subVectors(G[b0 + i + 1], G[b0 + i]).normalize(); obj.quaternion.setFromUnitVectors(Zz, a); obj.scale.set(T.r / .0135, T.r / .0135, 1.5); obj.updateMatrix(); K.setMatrixAt(n++, obj.matrix); } K.count = n; K.instanceMatrix.needsUpdate = true;
  }
}
