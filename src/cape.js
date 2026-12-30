// A hooded cape of heavy wool. The cloth is a net of points hung round her neck: it falls, swings, flies out behind her when she runs or gallops,
// and lies on whatever is under it (shoulders, arms, legs, the horse). Collar, clasp and hood belong to her kit mesh.
import { soften } from './dye.js';
import * as THREE from 'three';
import { Kit, kitMat } from './dress.js';
import { casters } from './warm.js';
import { backOf, THICK } from './skirt.js';
const { PI, sin, cos, abs, max, min, hypot, sqrt } = Math, V = THREE.Vector3, v = (x = 0, y = 0, z = 0) => new V(x, y, z), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export const CAPE = {
  /** points across and down, metres from the collar to the hem, width at the collar and at the hem */ nx: 15, ny: 13, long: 1.00, top: .48, hem: 1.66,
  /** what the air does to it: square to the cloth, along it; how much it flutters; what is left of a swing after a sixtieth of a second */ drag: .26, slip: .10, flutter: .34, calm: .982,
};
/** what they are called in WEAR, and the wool */
export const SHADES = { cape: '#7d1f22', capeblack: '#17161a', capegrey: '#63676c', capebrown: '#523420', capegreen: '#2a4526', capeblue: '#1d3560' }, isCape = id => !!SHADES[id];
const WOOL = 13, METAL = 2, { nx: NX, ny: NY } = CAPE, SX = (NX - 1) * 3 + 1, SY = (NY - 1) * 2 + 1, STEP = CAPE.long / (NY - 1);
/** round her neck, from the left in front over the back to the right: where the collar and clasp sit */
const neck = u => { const a = (u - .5) * 2 * 2.52, f = .5 - .5 * cos(a); return v(-sin(a) * .094, 1.449 - .030 * f * f, -.068 - cos(a) * mix(.080, .098, f)); };
/** where the hood base meets the neck and upper back */
const yoke = (u, j) => { const a = (u - .5) * 2 * 1.90, s = sin(a), c = cos(a), f = .5 - .5 * c, k = abs(s); return j === 1 ? v(-s * .136, 1.446 - .032 * f * f - .008 * k, -.068 - c * mix(.100, .106, f)) : v(-s * .168, 1.404 - .022 * f * f - .008 * k, -.072 - c * mix(.112, .112, f)); };
/** back-only drape pins: spans full hood & shoulder-blade width behind her shoulders without wrapping over front/arms */
const backPin = (u, j) => {
  const a = (u - .5) * 2 * (j === 0 ? 1.34 : j === 1 ? 1.22 : 1.12), s = sin(a), c = cos(a), f = .5 - .5 * c;
  return j === 0 ? v(-s * .168, 1.446 - .014 * f, -.078 - c * mix(.082, .090, f)) : j === 1 ? v(-s * .208, 1.408 - .012 * f, -.088 - c * .096) : v(-s * .234, 1.342 - .008 * f, -.094 - c * .104);
};
const width = j => mix(CAPE.top, CAPE.hem, (j / (NY - 1)) ** .42) / (NX - 1);

// ---- the parts that do not fly ----
const skin = (K, high) => { const h = K.bone('Head'), n = K.bone('Neck'), s = K.bone('Spine2'); return p => { const a = high ? ss(1.47, 1.56, p[1]) : 0, b = (1 - a) * (high ? .5 : .25); return [[h, a], [n, b], [s, 1 - a - b]]; }; };
/** a hood that is off: a fat roll behind her neck, thin in front */
export function cowl(K, c, dark, wt = skin(K, false), N = 34) {
  K.sheet(N, 12, (u, t) => { const p = neck(u), a = t * 2 * PI, b = (.5 + .5 * cos((u - .5) * 2 * 2.52)) ** 1.6, out = v(p.x, 0, p.z + .068).normalize(), w = mix(.013, .040, b), h = mix(.017, .058, b), fold = 1 + .10 * sin(u * 47) * b + .06 * sin(u * 29 + 2); p.addScaledVector(out, w * .55 + cos(a) * w * fold); p.y += mix(.006, -.022, b) + sin(a) * h * fold * (sin(a) > 0 ? .62 : 1); return p.toArray(); }, (u, t) => t > .22 && t < .55 ? dark : c, wt);
}
export function collar(K, up, col) {
  const c = [...col, WOOL], dark = [...col.map(q => q * .5), WOOL], wt = skin(K, false), N = 34;
  if (!up) { cowl(K, c, dark); // the hood lies on her back
    K.sheet(16, 8, (u, t) => { const x = (u - .5) * 2, q = 1 - x * x; return [x * .092 * (1 - .35 * t), 1.452 - .165 * t * (.35 + .65 * q) + .006 * sin(u * 17), -.150 - .072 * sin(PI * min(1, t * .86 + .10)) * (.45 + .55 * q) + .010 * abs(x) * (1 - t)]; }, (u, t) => { const k = .84 + .22 * abs(sin(u * 9 + t * 5)); return [col[0] * k, col[1] * k, col[2] * k, WOOL]; }, wt); // the point of it hangs down
  } else { // over her head: a fitted cowl that closes behind and wraps snug around cheeks/jaw to meet in a clean V right under her chin
    const wh = skin(K, true), arch = (t, th) => { const back = ss(.42, 1, t), q = sqrt(max(0, 1 - back * back)), W = mix(.095, .105, ss(0, .45, t)) * q, top = mix(.152, .145, t) * mix(1, q, .85), z = mix(.052, -.224, t ** .92), a = th * PI, y0 = 1.596 - .010 * back, c_ = cos(a), low = c_ < 0, chin = ss(.60, 1, abs(th)), vtip = ss(.78, 1, abs(th)); return [sin(a) * W * (low ? mix(1.06, .88, chin) : 1), y0 + (low ? c_ * mix(.164, .156, t) * mix(1, q, .30) - .016 * vtip * (1 - t) : c_ * top) - .016 * t, z - (low ? .032 * c_ * c_ * (1 - .46 * chin) * (1 - t) : 0) - .008 * chin * (1 - t) - .008 * (1 - t) * (1 - abs(th)) ** 2]; };
    for (const o of [0, 1]) K.sheet(36, 16, (u, t) => { const th = (u - .5) * 2, p = arch(t, th); if (!o) return p; const m = [0, 1.590, -.072]; return p.map((q, i) => q + (m[i] - q) * .036); }, (u, t) => { const k = .86 + .16 * sin(u * 23 + t * 6) * .5 + .08; return o ? dark : [col[0] * k, col[1] * k, col[2] * k, WOOL]; }, wh);
    for (const o of [0, 1]) K.sheet(36, 8, (u, t) => { const s = u < .5 ? 1 : -1, l = 1 - abs(u - .5) * 2, a = arch(l, s), w = mix(.05, .95, u), f = yoke(w, 1).lerp(yoke(w, 2), ss(.55, 1, t) * .45), b = mix(1, .965, o), k = ss(0, .6, t), up = .014 * sin(PI * min(1, t * 1.1)) + .004; return [mix(a[0], f.x * 1.02, k) * b, mix(a[1] + .004, f.y + up, k), mix(a[2], f.z - .006, k) * b]; }, (u, t) => { const k = .88 + .12 * sin(u * 31 + t * 3); return o ? dark : [col[0] * k, col[1] * k, col[2] * k, WOOL]; }, wh); // from its lower edge to the collar and upper back
    K.sheet(36, 6, (u, t) => { const p = arch(0, (u - .5) * 2), a = t * 2 * PI, d = v(p[0], p[1] - 1.594, 0).normalize(); return [p[0] + d.x * cos(a) * .0048, p[1] + d.y * cos(a) * .0048, p[2] + sin(a) * .0048]; }, c, wh, false);
    K.sheet(N, 8, (u, t) => { const p = neck(u), a = t * 2 * PI, out = v(p.x, 0, p.z + .068).normalize(), b = (.5 + .5 * cos((u - .5) * 2 * 2.52)) ** 1.4; return p.addScaledVector(out, mix(-.008, .003, b) + cos(a) * mix(.004, .011, b)).add(v(0, sin(a) * mix(.006, .014, b) + mix(.010, .002, b), 0)).toArray(); }, c, wt);
  }
  const at = s => neck(s > 0 ? .012 : .988).add(v(0, -.004, .012)), gold = [...lin('#b08a45'), METAL]; for (const s of [-1, 1]) { const o = at(s); K.sheet(12, 4, (u, t) => { const a = u * 2 * PI, r = .0125 * [1, 1, .72, .62, 0][Math.round(t * 4)], z = [0, .0030, .0046, .0030, .0040][Math.round(t * 4)]; return [o.x + cos(a) * r, o.y + sin(a) * r, o.z + z]; }, gold, wt, true); }
  const a = at(1), b = at(-1); K.sheet(14, 4, (u, t) => { const g = t * 2 * PI, link = .0017 + .0011 * abs(sin(u * PI * 9)); return [mix(a.x, b.x, u), mix(a.y, b.y, u) - .010 * sin(PI * u) + cos(g) * link, a.z + .004 + .006 * sin(PI * u) + sin(g) * link]; }, gold, wt);
}

// ---- the cloth ----
let MAT = null;
const material = () => { if (MAT) return MAT; const m = MAT = kitMat(true), old = m.onBeforeCompile; m.name = 'cape'; m.onBeforeCompile = s => { old(s); s.vertexShader = s.vertexShader.replace('attribute float hem;', 'attribute float hem;attribute vec3 rest;').replace('vP=position;', 'vP=rest;').replace('vNo=normal;', 'vNo=vec3(0.,0.,1.);'); s.fragmentShader = s.fragmentShader.replace('float roughnessFactor=', 'if(!gl_FrontFacing)diffuseColor.rgb*=.46;float roughnessFactor='); }; m.customProgramCacheKey = () => 'cape'; return m; };
function shape() {
  const g = new THREE.BufferGeometry(), n = SX * SY, P = new Float32Array(n * 3), R = new Float32Array(n * 3), C = new Float32Array(n * 4), H = new Float32Array(n), I = [], c = [1, 1, 1];
  for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) { const k = j * SX + i, w = width(j / 2) * (NX - 1), x = (i / (SX - 1) - .5) * w, y = -j / (SY - 1) * CAPE.long; R.set([x, y, 0], k * 3); C.set([...c, WOOL], k * 4); H[k] = min(w / 2 - abs(x), CAPE.long + y); if (i < SX - 1 && j < SY - 1) I.push(k, k + SX, k + 1, k + 1, k + SX, k + SX + 1); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3).fill(.577), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('rest', new THREE.BufferAttribute(R, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 4)); g.setAttribute('hem', new THREE.BufferAttribute(H, 1)); g.setAttribute('aGlow', new THREE.BufferAttribute(new Float32Array(n), 1)); g.setIndex(I); return g;
}
/** for the loading bar */
export const sample = () => new THREE.Mesh(shape(), material());
const q0 = new THREE.Quaternion(), d = v(), e = v(), n = v(), w = v(), INV = new THREE.Matrix4();
export class Cape {
  constructor(R) {
    this.R = R; const N = NX * NY; this.p = Array.from({ length: N }, () => v()); this.o = Array.from({ length: N }, () => v()); this.n = Array.from({ length: N }, () => v(0, 0, -1)); this.pin = [0, 1, 2].flatMap(j => Array.from({ length: NX }, (_, i) => backPin(i / (NX - 1), j))); this.left = 0; this.t = 0; this.on = false;
    const m = this.mesh = new THREE.Mesh(shape(), material()); m.name = 'Cape'; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; casters(m); m.userData.asIs = 1; R.root.add(m); this.A = new Float32Array(SX * NY * 3);
    /** what it lies on: two ends and a radius, in the frame of a bone or from joint to joint */
    const J = R.J, fix = (b, x0, y0, z0, x1, y1, z1, r) => ({ b: J[b], a0: v(x0, y0, z0).sub(J[b].bp), b0: v(x1, y1, z1).sub(J[b].bp), r }), limb = (a, b, r) => ({ f: J[a], g: J[b], r });
    this.C = [fix('Spine2', -.060, 1.392, -.062, -.168, 1.366, -.062, .075), fix('Spine2', .060, 1.392, -.062, .168, 1.366, -.062, .075), fix('Spine2', 0, 1.47, -.075, 0, 1.40, -.070, .064), fix('Spine2', -.062, 1.33, -.040, -.050, 1.12, -.036, .118), fix('Spine2', .062, 1.33, -.040, .050, 1.12, -.036, .118), fix('Hips', -.066, 1.05, -.030, -.082, .88, -.046, .128), fix('Hips', .066, 1.05, -.030, .082, .88, -.046, .128), /* the loose blouse over her belt, and between her shoulder blades */ fix('Hips', -.050, 1.03, -.070, .050, 1.03, -.070, .112), fix('Spine2', -.045, 1.33, -.080, .045, 1.33, -.080, .086),
      ...['Left', 'Right'].flatMap(s => [{ ...limb(s + 'Arm', s + 'ForeArm', .070), arm: s === 'Left' ? 1 : -1 }, { ...limb(s + 'ForeArm', s + 'Hand', .058), arm: s === 'Left' ? 1 : -1 }, limb(s + 'UpLeg', s + 'Leg', .088), limb(s + 'Leg', s + 'Foot', .066)])].map(c => ({ ...c, a: v(), d: v() })); this.H = [0, 1, 2].map(() => ({ a: v(), d: v(), r: .35 }));
  }
  /** c: its own colour as light, d: what it was dyed with (dye.js) */
  shade(c, d) { const k = String([c, d, d?.k, d?.rain, d?.glow, d?.zeb]), e = d && !d.rain ? soften(c, d) : c; if (k === this.h) return; this.h = k; const A = this.mesh.geometry.attributes, C = A.color; A.aGlow.array.fill(d?.glow ? d.k : d?.zeb ? -d.k : 0); A.aGlow.needsUpdate = true; for (let i = 0; i < C.count; i++) { const h = -A.rest.getY(i) * 1.1; C.setXYZ(i, ...(d?.rain ? [0, 2 / 3, 1 / 3].map((q, j) => { const x = min(1, max(0, abs((h + q) % 1 * 6 - 3) - 1)); return c[j] + (.04 + .5 * x * x - c[j]) * d.k; }) : e)); } C.needsUpdate = true; }
  /** where bones and horse are now, in the world */
  bodies(W) {
    let up = 0; for (const c of this.C) { if (c.f) { c.a.copy(c.f.p).applyMatrix4(W); c.d.copy(c.g.p).applyMatrix4(W).sub(c.a); if (c.arm && c.r > .065) { c.a.addScaledVector(c.d, .10); c.d.multiplyScalar(.90); } /* not from the joint itself: it would stand up in a point */ if (c.arm && c.r > .065) { const u = ss(-.16, .02, c.d.y); c.r = (c.r0 ??= c.r) + .045 * u; up = max(up, u); } } else { q0.copy(c.b.q).multiply(q1.copy(c.b.bq).invert()); c.a.copy(c.a0).applyQuaternion(q0).add(c.b.p).applyMatrix4(W); c.d.copy(c.b0).applyQuaternion(q0).add(c.b.p).applyMatrix4(W).sub(c.a); } }
    this.room = max(this.R.skirt ? .022 : 0, up * .024); /* for a skirt, and for lifted arms: the net is too wide to feel an elbow */ const s = this.R.wornS, H = s?.c.ridden?.(); this.ride = H || null; if (H) { if (this.horse !== H) { this.horse = H; this.back = backOf(H); } const L = this.back; if (L) for (let i = 0; i < 3; i++) { const c = this.H[i]; c.a.copy(L[i].p).applyMatrix4(L[i].b.matrixWorld); c.d.copy(L[i + 1].p).applyMatrix4(L[i + 1].b.matrixWorld).sub(c.a); c.r = (THICK[i] + THICK[i + 1]) / 2 * H.root.scale.x; } else this.ride = null; }
  }
  push(p, o, c, skinny) { d.subVectors(p, c.a); const l2 = c.d.lengthSq(), t = l2 ? min(1, max(0, d.dot(c.d) / l2)) : 0; d.addScaledVector(c.d, -t); const l = d.length() || 1e-4, r = c.r + skinny; if (l >= r) return; d.multiplyScalar(1 / l); p.addScaledVector(d, r - l); /* cloth on cloth does not slide freely */ e.subVectors(p, o); const s = e.dot(d); e.addScaledVector(d, -s); o.addScaledVector(e, .28); if (s < 0) o.addScaledVector(d, s); }
  /** arms that hang or rest on her hips are one shape with her body, and the cloth lies over both: the net is too wide to feel a thin arm. In the frame of her chest, as she was modelled */
  hull(W, calm) {
    const s = this.R.J.Spine2, M = this.M ??= new THREE.Matrix4(), I = this.I ??= new THREE.Matrix4(), A = this.A_ ??= [1, -1].map(q => ({ s: q, n: q > 0 ? 'Left' : 'Right', L: [v(), v(), v(), v()] })); q0.copy(s.q).multiply(q1.copy(s.bq).invert()); M.makeRotationFromQuaternion(q0); w.copy(s.bp).negate().applyQuaternion(q0).add(s.p); M.setPosition(w); I.copy(M).invert(); M.premultiply(W);
    for (const a of A) { const [x, y, z, e] = a.L, J = this.R.J; x.copy(J[a.n + 'Arm'].p).applyMatrix4(I); y.copy(J[a.n + 'ForeArm'].p).applyMatrix4(I); z.copy(J[a.n + 'Hand'].p).applyMatrix4(I); e.subVectors(z, y).setLength(.10).add(z); }
    I.copy(M).invert(); for (let k = 2 * NX; k < 10 * NX; k++) {
      this.free[k] = 0; const q = this.p[k]; d.copy(q).applyMatrix4(I); if (d.y > 1.44 || d.y < .74) continue; const a = A[d.x > 0 ? 0 : 1]; let far = 0, back = .150, fore = .150;
      for (let n = 0; n < 3; n++) { const f = a.L[n], g = a.L[n + 1], y0 = max(f.y, g.y) + (n ? .03 : .06), y1 = min(f.y, g.y) - .03; if (d.y > y0 || d.y < y1) continue; const u = min(1, max(0, (d.y - f.y) / (g.y - f.y || 1e-4))), z = mix(f.z, g.z, u), x = mix(f.x, g.x, u) * a.s, open = ss(-.52, -.42, z) * ss(.30, .20, z); far = max(far, (x + .092) * open); back = max(back, (-.058 - z + .092) * open); fore = max(fore, (z + .058 + .085) * open); }
      if (far < .17) continue; const z = d.z + .058, wide = mix(.165, far, calm), deep = mix(.150, z < 0 ? back : fore, calm), r = ((d.x / wide) ** 4 + (z / deep) ** 4) ** .25; if (r >= 1) continue; const f = min(1 / max(r, .25), 1 + .022 / max(.05, hypot(d.x, z))) - 1; e.set(d.x * f, 0, z * f).transformDirection(M).multiplyScalar(hypot(d.x * f, z * f)); q.add(e); this.o[k].addScaledVector(e, .85); this.free[k] = 1;
    }
  }
  reset(W) { const { p, o } = this; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, q = this.pinAt(i, W, e), u = (i / (NX - 1) - .5) * 2 * 1.04, f = min(1, j / 3); p[k].copy(q); d.set(-sin(u), 0, -cos(u)).transformDirection(W); p[k].addScaledVector(d, .090 * f + .012 * j); p[k].y -= STEP * max(0, j - .9) + .02 * f; o[k].copy(p[k]); } this.on = true; this.left = 0; }
  pinAt(i, W, out) { const s = this.R.J.Spine2; q0.copy(s.q).multiply(q1.copy(s.bq).invert()); return out.copy(this.pin[i]).sub(s.bp).applyQuaternion(q0).add(s.p).applyMatrix4(W); }
  update(dt, wind) {
    if (!this.mesh.visible || !(dt > 0)) return; const R = this.R, W = R.root.matrixWorld, { p, o } = this; this.pinAt(7, W, w); const far = this.on && w.distanceToSquared(p[7]) > 2.2; if (!this.on || far) { this.bodies(W); this.reset(W); for (let i = 0; i < 40; i++) this.step(1 / 60, wind, W); }
    this.bodies(W); this.left = min(.05, this.left + dt); let first = true; while (this.left >= 1 / 90) { const h = min(1 / 60, this.left); this.left -= h; this.step(h, wind, W, first); first = false; } this.draw(W);
  }
  step(h, wind, W) {
    const { p, o, n: N } = this, T = this.t += h, G = 9.8 * h * h, wet = R_wet(), floor = this.R.pos.y + .03;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, a = p[j * NX + max(0, i - 1)], b = p[j * NX + min(NX - 1, i + 1)], c = p[max(0, j - 1) * NX + i], f = p[min(NY - 1, j + 1) * NX + i]; d.subVectors(b, a); e.subVectors(f, c); N[k].crossVectors(d, e).normalize(); }
    for (let i = 0; i < NX; i++) { const q = this.pinAt(i, W, w); o[i].copy(q); p[i].copy(q); }
    for (let k = NX; k < 3 * NX; k++) { const q = this.pinAt(k, W, w), f = k < 2 * NX ? .5 : .16; d.subVectors(q, p[k]); p[k].addScaledVector(d, f); o[k].addScaledVector(d, f * .8); }
    for (let k = NX; k < p.length; k++) { const q = p[k], z = o[k], j = (k / NX) | 0, i = k % NX, m = N[k]; w.subVectors(q, z); /* one step of its way */ const vx = wind.x * 1.5 - w.x / h, vy = -w.y / h, vz = wind.z * 1.5 - w.z / h, sp = min(13, hypot(vx, vy, vz)), g = 1 + CAPE.flutter * (sin(T * (3 + sp * .9) - j * .95 + i * .55) + .6 * sin(T * (5.1 + sp * 1.3) - j * 1.7 - i * .9)), nd = (vx * m.x + vy * m.y + vz * m.z) * g, L = CAPE.drag * (1 - .55 * wet) * sp, S = CAPE.slip * (1 - .5 * wet), calm = CAPE.calm;
      z.copy(q); q.addScaledVector(w, calm); const F = min(140, abs(nd) * L) * Math.sign(nd) * h * h; q.addScaledVector(m, F); q.x += vx * S * h * h * 3; q.y += vy * S * h * h * 3 - G; q.z += vz * S * h * h * 3; }
    { const a = p[3 * NX + 7], b = o[3 * NX + 7], sp = hypot(wind.x * 1.5 - (a.x - b.x) / h, wind.z * 1.5 - (a.z - b.z) / h), calm = 1 - .25 * ss(3, 7, sp); this.free ??= new Uint8Array(p.length); if (calm > .02 && !this.ride) this.hull(W, calm); else this.free.fill(0); }
    for (let it = 0; it < 6; it++) {
      for (let j = 0; j < NY; j++) { const r = width(j); for (let i = 0; i < NX; i++) { const k = j * NX + i; if (i < NX - 1) this.tie(k, k + 1, r, j ? 1 : 0, .004); if (j < NY - 1) { this.tie(k, k + NX, STEP, 1, .55); const x = hypot(STEP, (r + width(j + 1)) / 2); if (i < NX - 1) this.tie(k, k + NX + 1, x, .5, 0); if (i) this.tie(k, k + NX - 1, x, .5, 0); } if (j < NY - 2) this.tie(k, k + 2 * NX, STEP * 2, .5, .05); if (j && i < NX - 2) this.tie(k, k + 2, r * 2, 0, .006); } }
      if (it % 2) for (let k = NX; k < p.length; k++) { const j = (k / NX) | 0, s = .008 + .004 * min(1, j / 6) + (j < 5 ? .010 : 0) + this.room; const f = this.free[k]; for (const c of this.C) if (!(f && c.arm)) this.push(p[k], o[k], c, s); if (this.ride) for (const c of this.H) this.push(p[k], o[k], c, .015); else if (p[k].y < floor) { p[k].y = floor; o[k].lerp(p[k], .4); } }
    }
  }
  /** two points no further apart than r; soft: how much it minds being nearer */
  tie(a, b, r, hard, soft) { const p = this.p[a], q = this.p[b]; const x = q.x - p.x, y = q.y - p.y, z = q.z - p.z, l = sqrt(x * x + y * y + z * z) || 1e-5, f = (l - r) / l * (l > r ? hard : soft); if (!f) return; const pa = a < NX, pb = b < NX; if (pa && pb) return; const wa = pa ? 0 : pb ? 1 : .5, wb = pb ? 0 : pa ? 1 : .5; p.x += x * f * wa; p.y += y * f * wa; p.z += z * f * wa; q.x -= x * f * wb; q.y -= y * f * wb; q.z -= z * f * wb; }
  /** the net, three times as fine, in the frame of her root */
  draw(W) {
    INV.copy(W).invert(); const { p, A } = this, g = this.mesh.geometry, P = g.attributes.position.array, M = g.attributes.normal.array, L = this.L ??= p.map(() => v()); for (let k = 0; k < p.length; k++) L[k].copy(p[k]).applyMatrix4(INV);
    const cr = (a, b, c, f, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - f) * t * t + (3 * b - a - 3 * c + f) * t * t * t);
    for (let j = 0; j < NY; j++) for (let i = 0; i < SX; i++) { const f = i / 3, k = min(NX - 2, f | 0), t = f - k, o = j * NX, a = L[o + max(0, k - 1)], b = L[o + k], c = L[o + k + 1], q = L[o + min(NX - 1, k + 2)], s = (j * SX + i) * 3; A[s] = cr(a.x, b.x, c.x, q.x, t); A[s + 1] = cr(a.y, b.y, c.y, q.y, t); A[s + 2] = cr(a.z, b.z, c.z, q.z, t); }
    for (let j = 0; j < SY; j++) { const k = min(NY - 2, j >> 1), t = j / 2 - k, a = max(0, k - 1) * SX * 3, b = k * SX * 3, c = (k + 1) * SX * 3, q = min(NY - 1, k + 2) * SX * 3, o = j * SX * 3; for (let s = 0; s < SX * 3; s++) P[o + s] = t ? cr(A[a + s], A[b + s], A[c + s], A[q + s], t) : A[b + s]; }
    for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) { const k = (j * SX + i) * 3, l = (j * SX + max(0, i - 1)) * 3, r = (j * SX + min(SX - 1, i + 1)) * 3, u = (max(0, j - 1) * SX + i) * 3, f = (min(SY - 1, j + 1) * SX + i) * 3, ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[f] - P[u], by = P[f + 1] - P[u + 1], bz = P[f + 2] - P[u + 2], x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax, m = 1 / (hypot(x, y, z) || 1); M[k] = x * m; M[k + 1] = y * m; M[k + 2] = z * m; }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }
}
const q1 = new THREE.Quaternion(); let WET = null; const R_wet = () => WET?.value || 0; export const damp = u => { WET = u; };
