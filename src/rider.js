import * as THREE from 'three';
import { sewn } from './boots.js';
import { wearShirt, wearBreeches, wearBoots, arms, strawMat, hatShape, wind as gust } from './dress.js';
import { flesh, first, tuck } from './clothes.js';
import { wearFace, wearSkin } from './face.js';
import { lamp } from './hair.js';
import { HerHair } from './herhair.js';
const V = THREE.Vector3;

/** smooth body part from elliptical rings: [y, radiusX, radiusZ, centreZ=0, centreX=0] */
export function loft(rings, seg = 20, sub = 4) {
  const c = rings.map(r => [...r, 0, 0].slice(0, 5)), P = [], I = [], cr = (a, b, d, e, t) => .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
  const rows = []; for (let i = 0; i < c.length - 1; i++) for (let k = 0; k < sub; k++) { const g = j => c[Math.max(0, Math.min(c.length - 1, j))]; rows.push([0, 1, 2, 3, 4].map(q => cr(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], k / sub))); } rows.push(c.at(-1));
  rows.forEach(([y, rx, rz, z, x]) => { for (let s = 0; s < seg; s++) { const a = s / seg * Math.PI * 2; P.push(x + Math.cos(a) * Math.max(rx, .001), y, z + Math.sin(a) * Math.max(rz, .001)); } });
  const up = rows[0][0] < rows.at(-1)[0];
  for (let r = 0; r < rows.length - 1; r++) for (let s = 0; s < seg; s++) { const a = r * seg + s, b = r * seg + (s + 1) % seg; up ? I.push(a, a + seg, b, b, a + seg, b + seg) : I.push(a, b, a + seg, b, b + seg, a + seg); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const TH = .4255, SH = .4004, UA = .27, FA = .25, Q = THREE.Quaternion, clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, X = new V(1, 0, 0), Y = new V(0, 1, 0), Z = new V(0, 0, 1), ONE = new Q();
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), rot = (ax, a) => new Q().setFromAxisAngle(ax, a), inv = q => q.clone().invert();
/** rotation as a vector (axis times angle) and back */
const toRV = (q, o = new V()) => { const s = q.w < 0 ? -1 : 1, l = Math.hypot(q.x, q.y, q.z); return l < 1e-7 ? o.set(0, 0, 0) : o.set(q.x, q.y, q.z).multiplyScalar(2 * Math.atan2(l, q.w * s) * s / l); }, fromRV = (v, o = new Q()) => { const a = v.length(); return a < 1e-7 ? o.set(0, 0, 0, 1) : o.setFromAxisAngle(v.clone().divideScalar(a), a); };
/** smooth path through rows of [time, ...values]; it passes every row and never overshoots by much */
export function keys(t, R) { const n = R.length - 1; if (t <= R[0][0]) return R[0].slice(1); if (t >= R[n][0]) return R[n].slice(1); let i = 0; while (t > R[i + 1][0]) i++; const a = R[i], b = R[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, p = R[i - 1], q = R[i + 2]; return a.slice(1).map((_, k) => { k++; const d = (b[k] - a[k]) / h, sl = (x, y) => x * y <= 0 ? 0 : 2 * x * y / (x + y), m0 = p ? sl((a[k] - p[k]) / (a[0] - p[0]), d) : 0, m1 = q ? sl(d, (q[k] - b[k]) / (q[0] - b[0])) : 0, u2 = u * u, u3 = u2 * u; return a[k] * (2 * u3 - 3 * u2 + 1) + m0 * h * (u3 - 2 * u2 + u) + b[k] * (3 * u2 - 2 * u3) + m1 * h * (u3 - u2); }); }
/** frame from a handle direction (towards the thumb) and roughly where the knuckles point */
export function frame(y, z) { const b = y.clone().normalize(), c = z.clone().addScaledVector(b, -z.dot(b)).normalize(); return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V().crossVectors(b, c), b, c)); }
/** frame from where the palm looks and where the fingers point. i: 0 right hand, 1 left */
export function palm(i, out, z) { const x = out.clone().normalize().multiplyScalar(i ? -1 : 1), c = z.clone().addScaledVector(x, -z.dot(x)).normalize(); return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, new V().crossVectors(c, x), c)); }

export class Rider {
  constructor() {
    this.root = new THREE.Group(); this.root.rotation.order = 'YXZ'; this.pos = new V(); this.yaw = 0; this.speed = 0; this.phase = 0; this.vy = 0; const G = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
    this.hips = G(this.root); this.torso = G(this.hips, 0, .061, -.002); this.head = G(this.torso, 0, .478, -.054);
    this.legs = [-1, 1].map(s => { const a = G(this.hips, s * .088, -.06, 0), b = G(a, 0, -TH, 0); b.foot = G(b, 0, -SH, 0); return { a, b }; });
    this.arms = [-1, 1].map(s => { const a = G(this.torso, s * .172, .336, -.059), b = G(a, 0, -UA, 0); return { a, b }; });
    this.chest = G(this.root); this.crownAt = G(this.root); this.chest.matrixAutoUpdate = this.crownAt.matrixAutoUpdate = false; // follow the real chest and head; clothes hang on these
    const straw = strawMat(), band = new THREE.MeshStandardMaterial({ color: '#b8483c', roughness: .7, side: THREE.DoubleSide }), M = (g, m, p) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    band.onBeforeCompile = lamp; band.customProgramCacheKey = () => 'lamp';
    this.hat = G(this.crownAt, 0, .143, -.002); /* a hand above the brows */ this.hat.rotation.x = -.13; this.hat.scale.set(.93, .92, .97);
    const { brim, crown } = hatShape(loft); M(brim, straw, this.hat); M(crown, straw, this.hat);
    this.bandG = loft([[.003, .0915, .1065], [.006, .0932, .1082], [.030, .0922, .1068], [.033, .0900, .1045]], 36, 2); this.bandM = band; M(this.bandG, band, this.hat);
    // what the body is asked to do this frame. act names the movement: when it changes, the leftover difference eases away instead of popping
    this.cmd = [0, 1].map(() => ({ p: new V(), q: null, pole: new V(0, 0, -1), to: null, roll: 0 })); this.leg = [0, 1].map(() => ({ p: new V(), q: new Q(), pole: new V(0, 0, 1), toe: 0 })); this.shape = ['relax', 'relax']; this.sv = [0, 0]; this.G = [0, 1].map(() => ({ p: new V(), q: new Q() })); this.C = {}; this.act = this.was = ''; this.base = this.base0 = ''; this.world0 = new THREE.Matrix4(); this.settle = .28; this.load = [0, 0]; this.ld = [0, 0]; this.plant = null; this.dip = this.dipV = 0; this.deep = 0; this.aloft = 0; this.dir = 0; this.idle = 0; this.smile = 1; this.belt = G(this.root); this.belt.matrixAutoUpdate = false;
    this.lk = this.lkV = this.tl = this.sl = this.puff = this.brP = this.hopK = this.sq = this.sqV = this.hatA = this.hatV = 0; this.gz = { t: 1, x: 0, y: 0, a: 0, b: 0 }; this.eyeAt = null; this.frown = 0; this.squint = 0; // weight, slope, breath, the hat's own swing, her eyes
    this.want = 0; this.blink = 3; this.clock = 0; this.wind = new V();
  }
  /** put the skinned woman on the rig */
  dress(gltf, skin) {
    this.skin_ = skin; const W = this.body = gltf.scene; this.root.add(W); let sk; W.traverse(m => { if (!m.isSkinnedMesh) return; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; sk = m.skeleton; const part = m.material.name; if (part === 'head') this.face = m; if (m.material.map) m.material.map.anisotropy = 4; m.material.envMapIntensity = part === 'head' || part === 'skin' ? .7 : .8; });
    W.updateMatrixWorld(true); const bones = sk.bones, name = b => b.name.replace(/_\d+$/, ''); this.N = bones.map((b, i) => { const m = sk.boneInverses[i].clone().invert(), p = new V(), q = new Q(), s = new V(); m.decompose(p, q, s); return { b, id: name(b), up: bones.indexOf(b.parent), bp: p, bq: q, lp: b.position.clone(), lq: b.quaternion.clone(), p: new V(), q: new Q(), f: -1 }; }); this.J = Object.fromEntries(this.N.map(n => [n.id, n]));
    this.clothe(sk); W.traverse(m => { if (m.isSkinnedMesh) m.material.name === 'head' ? this.uGaze = wearFace(m.material) : m.material.name === 'skin' && wearSkin(m.material); }); const J = this.J, basis = (d, f) => { const y = d.clone().normalize().negate(), z = f.clone().addScaledVector(y, -f.dot(y)).normalize(); return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V().crossVectors(y, z), y, z)); }; this.basis = basis;
    this.off = {}; this.H = []; for (const [i, S] of [[0, 'Right'], [1, 'Left']]) { // offsets from plain limb frames to the skeleton's
      const a = J[S + 'UpLeg'], b = J[S + 'Leg'], c = J[S + 'Foot'], f = new V(0, 0, 1), u = J[S + 'Arm'], e = J[S + 'ForeArm'], h = J[S + 'Hand']; const o = (n, x, y, F) => this.off[n.id] = basis(y.bp.clone().sub(x.bp), F).invert().multiply(n.bq.clone()); o(a, a, b, f); o(b, b, c, f); this.legL = [a.bp.distanceTo(b.bp), b.bp.distanceTo(c.bp)];
      const line = h.bp.clone().sub(u.bp).normalize(), el = e.bp.clone().sub(u.bp), side = el.addScaledVector(line, -el.dot(line)).normalize(); o(u, u, e, side); o(e, e, h, side); this.len = [u.bp.distanceTo(e.bp), e.bp.distanceTo(h.bp)];
      // the hand's own axes at rest: z along the palm to the knuckles, y towards the thumb, x = y cross z (out of the right palm, into the left)
      const z = J[S + 'HandMiddle1'].bp.clone().sub(h.bp).normalize(), y = J[S + 'HandIndex1'].bp.clone().sub(J[S + 'HandPinky1'].bp); y.addScaledVector(z, -y.dot(z)).normalize(); const x = new V().crossVectors(y, z), q = new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); this.H[i] = { x, y, z, h, S, gl: inv(h.bq).multiply(q), xl: x.clone().applyQuaternion(inv(h.bq)), yl: y.clone().applyQuaternion(inv(h.bq)), tw: h.bp.clone().sub(e.bp).normalize().applyQuaternion(inv(h.bq)) };
      ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].forEach((F, k) => [1, 2, 3].forEach(j => { const n = J[S + 'Hand' + F + j]; n.f = (k * 3 + j - 1) * 3; n.side = i; })); J[S + 'Leg'].leg = J[S + 'UpLeg'].leg = i; }
    const flat = [[.05, .06, .04], [.05, .07, .05], [.06, .08, .05], [.08, .10, .06]], grip = r => ({ r, tilt: .16 });
    this.shapes = [0, 1].map(i => { const k = s => this.mould(i, s); return { // o: where the held thing sits: out of the palm, towards the thumb, along the palm
      relax: k({ f: [[.24, .36, .20], [.34, .46, .26], [.42, .54, .30], [.46, .56, .30]], thumb: [.044, .026, .090], o: [.034, -.010, .082] }), loose: k({ f: [[.62, .88, .42], [.72, 1.0, .48], [.80, 1.06, .50], [.86, 1.08, .52]], thumb: [.056, .016, .086], o: [.034, -.010, .082] }), axe: k(grip(.0165)), sword: k({ r: .0160, tilt: .66 }), torch: k(grip(.020)), rod: k({ r: .0145, tilt: .58 }), haul: k({ r: .010, tilt: .52 }), rope: k(grip(.010)), rein: k({ r: .008, tilt: .05 }), fist: k(grip(.006)), stone: k({ f: [[.50, .80, .45], [.52, .84, .45], [.60, .90, .50], [.75, 1.0, .55]], thumb: [.074, .022, .096], o: [.050, -.002, .098] }), bow: k(grip(.019)),
      flat: k({ f: flat, spread: .05, thumb: [.022, .062, .070], o: [.020, -.008, .086] }), nut: k({ f: [[.18, .34, .24], [.16, .32, .24], [.18, .34, .24], [.24, .38, .26]], spread: .16, thumb: [.062, .058, .062], o: [.123, -.004, .092] }), shank: k({ f: [[.28, .52, .38], [.30, .56, .40], [.34, .58, .40], [.40, .60, .40]], thumb: [.076, .050, .078], o: [.080, -.002, .094] }),
      string: k({ f: [[.30, 1.25, .55], [.34, 1.28, .55], [.40, 1.30, .55], [.95, 1.35, .7]], thumb: [.030, .010, .080], pad: 1 }), lips: k({ f: [[.10, .16, .08], [.10, .16, .08], [1.15, 1.45, .8], [1.2, 1.45, .8]], thumb: [.040, -.014, .088], tip: 1 }), pinch: k({ f: [[.62, .62, .28], [.70, .75, .35], [.8, .9, .45], [.9, 1.0, .5]], thumb: [.052, .018, .118], o: [.050, .012, .124] }) }; });
    this.S = [0, 1].map(i => this.shapes[i].relax.slice());
    const arm = /^(Right|Left)(Shoulder|Arm|ForeArm|Hand)/, isArm = n => arm.exec(n.id)?.[1]; this.order = [this.N.filter(n => !isArm(n)), this.N.filter(n => isArm(n) === 'Right'), this.N.filter(n => isArm(n) === 'Left')];
    const m = this.face.morphTargetDictionary; this.mo = m; this.face.morphTargetInfluences[m.browInnerUp] = .25; this.begin('', ''); this.follow(0);
  }
  /** work out finger angles for one hand shape: wrapped round a handle of radius r, or given, and the thumb brought to a point */
  mould(i, { r, f, spread = 0, thumb, o, tilt = 0, pad, tip }) {
    const H = this.H[i], J = this.J, sg = i ? -1 : 1, out = new Float32Array(49), at = (a, b, c) => H.x.clone().multiplyScalar(a * sg).addScaledVector(H.y, b).addScaledVector(H.z, c), g = o || [.018 + (r || 0), -.010, .082], c = at(...g), ax = H.y.clone().applyAxisAngle(H.x, tilt), curl = H.y.clone().multiplyScalar(sg), tips = [], away = p => { const d = p.clone().sub(c); return d.addScaledVector(ax, -d.dot(ax)).length(); };
    ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].forEach((F, fi) => {
      const n = [1, 2, 3].map(k => J[H.S + 'Hand' + F + k]), p = n.map(b => b.bp.clone().sub(H.h.bp)); p.push(p[2].clone().add(p[2].clone().sub(p[1]).setLength([.022, .021, .020, .017, .024][fi]))); const D = [0, 1, 2].map(() => new Q());
      if (fi < 4) for (let k = 0; k < 3; k++) {
        const turn = a => p.slice(k + 1).map(q => q.clone().sub(p[k]).applyAxisAngle(curl, a).add(p[k])); let a; if (f) a = f[fi][k]; else for (a = 0; a < [1.35, 1.7, 1.15][k]; a += .02) { const e = turn(a)[0]; if (Math.min(away(p[k].clone().lerp(e, .5)), away(p[k].clone().lerp(e, .8)), away(e)) <= r + .0085) break; }
        turn(a).forEach((q, j) => p[k + 1 + j].copy(q)); D[k].setFromAxisAngle(curl, a); if (!k && spread) { const s = rot(H.x, (fi - 1.4) * -spread); D[0].premultiply(s); for (let j = 1; j < 4; j++) p[j].sub(p[0]).applyQuaternion(s).add(p[0]); } }
      else { const T = at(...(thumb || [g[0] + r + .024, .006, g[2] + .006])), A = [0, 1, 2].map(() => new Q()); for (let it = 0; it < 14; it++) for (let k = 2; k >= 0; k--) { const u = p[3].clone().sub(p[k]).normalize(), w = T.clone().sub(p[k]).normalize(), q = new Q().setFromUnitVectors(u, w); q.slerp(ONE, .5); for (let j = k; j < 3; j++) A[j].premultiply(q); for (let j = k + 1; j < 4; j++) p[j].sub(p[k]).applyQuaternion(q).add(p[k]); } A.forEach((q, k) => { const d = toRV(k ? inv(A[k - 1]).multiply(q) : q), l = [.9, .9, 1.1][k]; if (d.length() > l) d.setLength(l); fromRV(d, D[k]); }); }
      D.forEach((q, k) => { const v = toRV(q).applyQuaternion(inv(n[k].bq)); out.set([v.x, v.y, v.z], (fi * 3 + k) * 3); }); tips.push(p); });
    const local = v => [v.dot(H.x) * sg, v.dot(H.y), v.dot(H.z)]; if (pad) g.splice(0, 3, ...local(tips[1][2].clone().lerp(tips[1][3], .3).addScaledVector(H.x, -.004 * sg).addScaledVector(H.z, -.012))); if (tip) g.splice(0, 3, ...local(tips[0][3].clone().add(tips[1][3]).multiplyScalar(.5))); out.set([...g, tilt], 45); return out;
  }

  /** a new pose for this frame. base: what the root stands on, the ground or a saddle */
  begin(act, base) { this.act = act; this.base = base; this.cmd.forEach((c, i) => { c.q = c.to = c.on = null; c.roll = 0; c.pole.set(0, 0, -1); }); this.shape[0] = this.shape[1] = 'relax'; }
  /** from torso space to the rider's own space */
  tor(p, o = new V()) { return o.copy(p).applyQuaternion(this.torso.quaternion).add(this.torso.position).applyQuaternion(this.hips.quaternion).add(this.hips.position); }
  get tq() { return this.hips.quaternion.clone().multiply(this.torso.quaternion); }
  /** put a palm on something: p where it is held, q its frame (y along the handle to the thumb, z where the knuckles point). In torso space, or in her own space with own = true. What is held in torso space goes with the torso, also when something later in the frame bends or turns it; up: the thing stays upright all the same */
  hold(i, p, q, shape, pole, own, up) { const c = this.cmd[i]; c.to = null; this.shape[i] = shape; if (own) { c.on = null; c.p.copy(p); c.q = q.clone(); if (pole) c.pole.copy(pole); return; } c.on = { p: p.clone(), q: q.clone(), pole: pole ? pole.clone() : null, up }; this.carry(c); }
  /** a command given in torso space, for the torso as it is now */
  carry(c) { const o = c.on, T = this.tq; this.tor(o.p, c.p); if (o.pole) c.pole.copy(o.pole).applyQuaternion(T); if (!o.q) return; if (o.up) { const f = new V(0, 0, 1).applyQuaternion(T); (c.q ??= new Q()).setFromAxisAngle(Y, Math.atan2(f.x, f.z)).multiply(o.q); } else c.q = T.multiply(o.q); }
  /** the other hand joins on the same thing: p and q in the first hand's grip frame */
  join(i, p, q, shape, pole) { const c = this.cmd[i]; c.to = 1; c.on = null; c.p.copy(p); c.q = q.clone(); c.pole.copy(pole).applyQuaternion(this.tq); this.shape[i] = shape; }
  /** her own space from the world, and back */
  own(p, o = new V()) { this.root.updateMatrixWorld(); return o.copy(p).applyMatrix4(this.root.matrixWorld.clone().invert()); }
  ownQ(q) { return inv(this.root.getWorldQuaternion(new Q())).multiply(q); }
  foot(i, p, pole, pitch = 0, yaw = 0, toe = 0) { const l = this.leg[i]; l.p.copy(p); l.pole.copy(pole); l.q.setFromEuler(new THREE.Euler(clamp(pitch, -.78, 1.42), clamp(yaw, -.62, .62), 0, 'YXZ')); l.toe = clamp(toe, -.35, 1.15); }
  /** a value that follows its target exactly, except just after a change of movement: then the difference dies away, speed included */
  ch(k, t, dt, spin) {
    const c = this.C[k] ??= { o: new V(), v: new V(), x: t.clone(), w: new V() }; if (!isFinite(t.x + t.y + t.z)) t = c.x.clone(); if (this.cut) { spin ? toRV(c.x.clone().multiply(inv(t)), c.o) : c.o.copy(c.x).sub(t); c.v.copy(c.w).clampLength(0, spin ? 9 : 2.6); if (/^[fgkt]/.test(k) && k !== 'tq' && this.act.startsWith('stand')) c.v.set(0, 0, 0); /* a boot that stops is already on the ground */ }
    if (dt) { const y = 6.2 / this.settle, e = Math.exp(-y * dt), j = c.o.clone().multiplyScalar(y).add(c.v); c.o.addScaledVector(j, dt).multiplyScalar(e); c.v.addScaledVector(j, -y * dt).multiplyScalar(e); }
    const r = spin ? fromRV(c.o).multiply(t) : t.clone().add(c.o); if (dt) { spin ? toRV(r.clone().multiply(inv(c.x)), c.w).divideScalar(dt) : c.w.copy(r).sub(c.x).divideScalar(dt); c.x.copy(r); } return r;
  }
  /** two bones from a to w, bending towards side */
  two(a, w, side, A, B, slack = .0015) { const d = w.clone().sub(a), D = clamp(d.length(), slack > .002 ? .135 /* an elbow folds to about 150 degrees and no further */ : Math.max(Math.abs(A - B) + .04, .18), A + B - slack); d.normalize(); const s = side.clone().addScaledVector(d, -side.dot(d)); if (s.lengthSq() < 1e-6) s.set(0, -1, 0).addScaledVector(d, d.y); s.normalize(); const c = clamp((A * A + D * D - B * B) / (2 * A * D), -1, 1), up = d.clone().multiplyScalar(c).addScaledVector(s, Math.sqrt(1 - c * c)), el = a.clone().addScaledVector(up, A), end = a.clone().addScaledVector(d, D), lo = end.clone().sub(el).normalize(); return { up, lo, el, end, s }; }
  arm(i, dt) {
    const H = this.H[i], S = H.S, J = this.J, c = this.cmd[i], sh = J[S + 'Shoulder'], a = J[S + 'Arm'], e = J[S + 'ForeArm'], h = H.h, par = this.N[sh.up], [A, B] = this.len, K = this.S[i], sg = i ? 1 : -1, rl = H.gl.clone().multiply(rot(X, K[48])), pl = new V(-K[45] * sg, K[46], K[47]).applyQuaternion(H.gl);
    let P = c.p, G = c.q; if (c.to) { const o = this.G[1 - i]; P = c.p.clone().applyQuaternion(o.q).add(o.p); G = o.q.clone().multiply(c.q); }
    // the collarbone lifts and comes forward for a long or a high reach
    sh.p.copy(sh.lp).applyQuaternion(par.q).add(par.p); const up = inv(par.q.clone().multiply(inv(par.bq))), root = sh.p.clone().add(a.lp.clone().applyQuaternion(par.q.clone().multiply(sh.lq))), d = P.clone().sub(root).applyQuaternion(up), l = d.length(); d.divideScalar(l || 1); const rise = this.ch('c' + i, new V(.42 * ss(-.1, 1, d.y) * ss(.15, .4, l), .34 * ss(.40, .60, l) * d.z, 0), dt), lift = rot(Z, rise.x * sg).multiply(rot(Y, -rise.y * sg)); sh.q.copy(par.q).multiply(inv(par.bq)).multiply(lift).multiply(par.bq).multiply(sh.lq); a.p.copy(a.lp).applyQuaternion(sh.q).add(sh.p);
    const rest = F => this.basis(F.lo, F.s).multiply(this.off[S + 'ForeArm']).multiply(h.lq), want = G ? G.clone().multiply(inv(rl)) : null; let side = c.pole.clone().normalize(), w = want ? P.clone().sub(pl.clone().applyQuaternion(want)) : P.clone(), F, rel;
    if (want) { side = this.elbow(i, a.p, w, side, want, rest, dt); for (let k = 0; k < 4; k++) { F = this.two(a.p, w, side, A, B, .005); const R = rest(F); rel = this.wrist(inv(R).multiply(want), H, sg); w = P.clone().sub(pl.clone().applyQuaternion(R.multiply(rel))); } } else { F = this.two(a.p, w, side, A, B, .005); rel = rot(H.tw, c.roll); this.sv[i] = 0; }
    w = this.clear(this.ch('a' + i, w, dt)); rel = this.wrist(this.ch('h' + i, rel, dt, 1), H, sg); F = this.two(a.p, w, this.ch('s' + i, F.s, dt).normalize(), A, B, .005); const hq = rest(F).multiply(rel);
    const fq = this.basis(F.lo, F.s).multiply(this.off[S + 'ForeArm']), tw = this.twist(inv(fq.clone().multiply(h.lq)).multiply(hq), H.tw); a.q.copy(this.basis(F.up, F.s)).multiply(this.off[S + 'Arm']); e.p.copy(F.el); e.q.copy(rot(F.lo, tw * .5)).multiply(fq); h.p.copy(F.end); h.q.copy(hq); const g = this.G[i]; g.p.copy(pl).applyQuaternion(hq).add(h.p); g.q.copy(hq).multiply(rl);
  }
  twist(q, ax) { const d = q.x * ax.x + q.y * ax.y + q.z * ax.z; return wrap(2 * Math.atan2(d, q.w)); }
  /** a hand's turn against its forearm, taken apart: t the forearm turning (palm up and down), f the hand bent towards the palm, d tilted towards the thumb */
  apart(r, H, sg) { const t = this.twist(r, H.tw), b = toRV(rot(H.tw, -t).multiply(r)); return { t, f: -sg * b.dot(H.yl), d: -b.dot(H.xl) }; }
  /** as far as a wrist will really go: the forearm turns 85 degrees either way, the hand bends 60, but tilts sideways only 20 to the thumb and 32 to the little finger */
  wrist(r, H, sg) { const { t, f, d } = this.apart(r, H, sg), n = Math.max(1, Math.hypot(f / (f > 0 ? 1.0 : 1.15), d / (d > 0 ? .36 : .56))); return rot(H.tw, clamp(t, -1.5, 1.5)).multiply(fromRV(H.yl.clone().multiplyScalar(-sg * f / n).addScaledVector(H.xl, -d / n))); }
  /** a hand that has to be somewhere in one certain way leaves the elbow free to swing round the line from shoulder to wrist. It goes where wrist and shoulder have it easiest, near the place that was asked for */
  elbow(i, a, w, side, want, rest, dt) {
    const H = this.H[i], sg = i ? 1 : -1, [A, B] = this.len, ax = w.clone().sub(a).normalize(), Ti = inv(this.tq), last = this.sv[i], over = x => x * x + 7 * Math.max(0, x - 1) ** 2, keep = this.act === this.was ? .5 : 0;
    const cost = v => { const F = this.two(a, w, side.clone().applyAxisAngle(ax, v), A, B, .005), { t, f, d } = this.apart(inv(rest(F)).multiply(want), H, sg), u = F.up.clone().applyQuaternion(Ti), l = F.lo.clone().applyQuaternion(Ti), bent = ss(.93, .80, u.dot(l)); let c = over(Math.abs(f) / .75) + over(d > 0 ? d / .28 : -d / .45) + over(Math.abs(t) / 1.25) * .8 + v * v * .45 + keep * (v - last) ** 2;
      if (bent) { const q = new Q().setFromUnitVectors(new V(0, -1, 0), u), z = new V(0, 0, 1).applyQuaternion(q), m = l.addScaledVector(u, -l.dot(u)).normalize(), k = Math.atan2(z.clone().cross(m).dot(u), z.dot(m)) * -sg; c += over(k > 0 ? k / 1.45 : -k / 1.15) * bent; }
      const e = this.inside(F.el.clone().lerp(F.end, .45)); if (e < 1.25) c += (1.25 - e) * 9; if (u.y > .2) c += (u.y - .2) * 1.2; return c; };
    let b = 0, m = 1e9; const E = []; for (let k = -5; k <= 5; k++) { const c = E[k + 5] = cost(k * .28); if (c < m) { m = c; b = k; } } let v = b * .28; const p = E[b + 4], n = E[b + 6]; if (p !== undefined && n !== undefined) v += .28 * clamp((p - n) / (2 * (p + n - 2 * m) || 1), -.5, .5);
    this.sv[i] = !dt || this.act !== this.was ? v : last + (v - last) * Math.min(1, dt * 12); return side.applyAxisAngle(ax, this.sv[i]);
  }
  /** how deep a point is in her chest and belly: below 1 it is inside */
  inside(p) { const t = p.clone().sub(this.hips.position).applyQuaternion(inv(this.hips.quaternion)).sub(this.torso.position).applyQuaternion(inv(this.torso.quaternion)); return t.y > -.14 && t.y < .44 ? Math.hypot(t.x / .150, (t.z + .015) / .112) : 9; }
  /** a wrist on its way goes round her body, not through it */
  clear(w) { const k = this.inside(w); if (k >= 1.06) return w; const t = w.clone().sub(this.hips.position).applyQuaternion(inv(this.hips.quaternion)).sub(this.torso.position).applyQuaternion(inv(this.torso.quaternion)), m = 1.06; if (t.z > -.05) t.z = Math.max(t.z, -.015 + .112 * Math.sqrt(Math.max(0, m * m - (t.x / .150) ** 2))); else { const q = m / Math.max(k, .2); t.x *= q; t.z = (t.z + .015) * q - .015; } return this.tor(t, w); }
  /** copy the pose onto the skeleton; everything in the rider's own space */
  follow(dt) {
    if (!this.N) return; const J = this.J, C = this.C, R = this.root; R.updateMatrixWorld(true); this.cut = dt > 0 && this.act !== this.was && !!C.hp;
    if (this.cut && this.base !== this.base0) { const M = R.matrixWorld.clone().invert().multiply(this.world0), q = new Q().setFromRotationMatrix(M); for (const k of ['hp', 'a0', 'a1', 'f0', 'f1']) C[k].x.applyMatrix4(M), C[k].w.applyQuaternion(q); for (const k of ['hq', 'g0', 'g1']) C[k].x.premultiply(q); for (const k of ['s0', 's1', 'k0', 'k1']) C[k].x.applyQuaternion(q); }
    if (dt) { this.was = this.act; this.base0 = this.base; this.world0.copy(R.matrixWorld); }
    // anatomical spine & neck limits so stacked additive poses never bend inhumanly
    this.torso.rotation.set(clamp(this.torso.rotation.x, -.52, .92), clamp(this.torso.rotation.y, -.98, .98), clamp(this.torso.rotation.z, -.48, .48));
    this.head.rotation.set(clamp(this.head.rotation.x, -1.14, .78), clamp(this.head.rotation.y, -1.12, 1.12), clamp(this.head.rotation.z, -.46, .46));
    if (dt) this.reel(dt); for (const c of this.cmd) if (c.on) this.carry(c);
    const hp = this.ch('hp', this.hips.position, dt), hq = this.ch('hq', this.hips.quaternion, dt, 1), tq = this.ch('tq', this.torso.quaternion, dt, 1), dq = this.ch('dq', this.head.quaternion, dt, 1), set = {}, T = k => hq.clone().multiply(ONE.clone().slerp(tq, k)), full = T(1);
    set.Hips = hq; set.Spine = T(.35); set.Spine1 = T(.7); set.Spine2 = full; set.Neck = full.clone().multiply(ONE.clone().slerp(dq, .4)); set.Head = full.clone().multiply(dq); for (const k in set) set[k] = set[k].clone().multiply(J[k].bq);
    for (const i of [0, 1]) { const t = this.shapes[i][this.shape[i]] || this.shapes[i].relax, s = this.S[i], k = dt ? 1 - Math.exp(-dt * 17) : 0; for (let j = 0; j < 49; j++) s[j] += (t[j] - s[j]) * k; }
    const put = n => { const u = this.N[n.up];
      if (n.leg !== undefined && n.id.endsWith('UpLeg')) { const i = n.leg, S = i ? 'Left' : 'Right', l = this.leg[i], b = J[S + 'Leg'], c = J[S + 'Foot'], t = J[S + 'ToeBase']; n.p.copy(n.lp).applyQuaternion(u.q).add(u.p); const F = this.two(n.p, this.ch('f' + i, l.p, dt), this.ch('k' + i, l.pole, dt), ...this.legL); n.q.copy(this.basis(F.up, F.s)).multiply(this.off[n.id]); b.p.copy(F.el); b.q.copy(this.basis(F.lo, F.s)).multiply(this.off[b.id]); c.p.copy(F.end); c.q.copy(this.ch('g' + i, l.q, dt, 1)).multiply(c.bq); const toe = this.ch('t' + i, new V(l.toe, 0, 0), dt).x; t.p.copy(t.lp).applyQuaternion(c.q).add(c.p); t.q.copy(c.q).multiply(t.lq).multiply(rot(X.clone().applyQuaternion(inv(t.bq)), -toe)); }
      else if (/Leg|Foot|ToeBase/.test(n.id)) { /* done above */ }
      else if (n.f < 0 && /Shoulder$/.test(n.id)) this.arm(n.id[0] === 'L' ? 1 : 0, dt); else if (n.f < 0 && /Arm$|Hand$/.test(n.id)) { /* done by the arm */ }
      else { if (!u) n.p.set(0, -.06, 0).applyQuaternion(hq).add(hp); else n.p.copy(n.lp).applyQuaternion(u.q).add(u.p);
        if (set[n.id]) n.q.copy(set[n.id]); else { n.q.copy(u.q).multiply(n.lq); if (n.f >= 0) { const s = this.S[n.side], v = new V(s[n.f], s[n.f + 1], s[n.f + 2]); n.q.multiply(fromRV(v)); } } } };
    this.order[0].forEach(put); const first = this.cmd[0].to ? 1 : 0; this.order[1 + first].forEach(put); this.order[2 - first].forEach(put);
    for (const n of this.N) { const u = this.N[n.up]; n.b.position.copy(u ? n.p.clone().sub(u.p).applyQuaternion(inv(u.q)) : n.p); n.b.quaternion.copy(u ? inv(u.q).multiply(n.q) : n.q); }
    for (const [g, n, o] of [[this.chest, J.Spine2, [0, 1.044, -.002]], [this.crownAt, J.Head, [0, 1.522, -.056]], [this.belt, J.Hips, [0, 1.0, 0]]]) { const q = n.q.clone().multiply(inv(n.bq)); g.position.set(...o).sub(n.bp).applyQuaternion(q).add(n.p); g.quaternion.copy(q); g.updateMatrix(); }
    if (dt) { this.blink -= dt; this.gaze(dt); const e = this.asleep ? 1 : Math.max(this.blink < 0 ? Math.sin(Math.min(1, -this.blink / .16) * Math.PI) : 0, clamp(this.squint * .42 + this.gz.b * .55 - .02, 0, .5)); if (this.blink < -.16) this.blink = 1.5 + Math.random() * 4; const f = this.face.morphTargetInfluences; f[this.mo.eyeBlinkLeft] = f[this.mo.eyeBlinkRight] = e; this.smileK = lerp(this.smileK ?? 1, this.smile, Math.min(1, dt * 10)); this.browK = lerp(this.browK ?? .25, .25 + this.smileK * .05 - this.frown * .75 - this.squint * .12 + (this.gz.b < -.1 ? .3 : 0), Math.min(1, dt * 7)); f[this.mo.browInnerUp] = this.browK; f[this.mo.mouthSmileLeft] = (.62 + Math.sin(this.clock * .23) * .10) * this.smileK; f[this.mo.mouthSmileRight] = (.62 - Math.sin(this.clock * .23) * .10) * this.smileK; }
    R.updateMatrixWorld(true); if (dt) { this.clock += dt; const w = Math.hypot(this.air?.x || 0, this.air?.z || 0), g = gust.uRide.value; gust.uDamp.value += ((this.rain || 0) * .8 + (this.deep > 1.0 ? 1 : 0) > gust.uDamp.value ? dt * .5 : -dt / 60); gust.uDamp.value = clamp(gust.uDamp.value, 0, 1); g.set(lerp(g.x, clamp((w - .8) / 6, 0, 1) * (1 - .75 * gust.uDamp.value), Math.min(1, dt * 3)), this.clock % 628.3, this.torso.rotation.y * 1.6 + this.torso.rotation.z * 2, this.torso.rotation.x + this.hips.rotation.x); this.hair(dt); this.cape?.update(dt, this.wind); this.skirt?.update(dt, this.wind); }
  }
  /** where she looks. Her eyes go first and the head follows; without anything to see they wander in small jumps */
  gaze(dt) {
    const g = this.gz; if (!this.uGaze || this.asleep) return; if ((g.t -= dt) < 0) { g.t = .45 + Math.random() * 2.3; const x = (Math.random() - .5) * .40; if (Math.abs(x - g.x) > .16) this.blink = Math.min(this.blink, 0); g.x = x; g.y = (Math.random() - .55) * .13; }
    let x = g.x + clamp(this.spin || 0, -3, 3) * .07, y = g.y; if (this.eyeAt) { const d = (this.ga ??= new V()).copy(this.eyeAt).applyMatrix4((this.gm ??= new THREE.Matrix4()).multiplyMatrices(this.root.matrixWorld, this.crownAt.matrix).invert()); if (d.z > .1) { x = Math.atan2(d.x, d.z) + g.x * .10; y = -Math.atan2(d.y - .09, Math.hypot(d.x, d.z)) + g.y * .2; } }
    { const at = this.eyeAt, v = this.speed || 0; let q = 0; if (at) { const r = this.root; q = clamp(wrap(Math.atan2(at.x - r.position.x, at.z - r.position.z) - r.rotation.y), -1.1, 1.1) * (v > .5 ? .25 : .55); } this.turnTo = lerp(this.turnTo || 0, q, Math.min(1, dt * 3.2)); }
    x = clamp(x, -.52, .52); y = clamp(y, -.26, .36); const k = Math.min(1, dt * 26); g.a += (x - g.a) * k; g.b += (y - g.b) * k; this.uGaze.value.set(g.a, g.b);
    // the hat sits on hair, not on glue: it rocks a little with every knock and lifts in the wind
    const Y = this.crownAt.position.y + this.root.position.y, h = Math.min(dt, .033), v1 = clamp((Y - (this.hy ?? Y)) / Math.max(dt, .004), -9, 9), a = clamp((v1 - (this.hyv ?? v1)) / Math.max(dt, .004), -40, 40); this.hy = Y; this.hyv = v1; const w = gust.uRide.value.x; this.hatV += (-this.hatA * 210 - this.hatV * 15 - a * .055) * h; this.hatA = clamp(this.hatA + this.hatV * h, -.05, .09); this.hat.rotation.x = -.13 - this.hatA * .9 - w * (.02 + .012 * Math.sin(this.clock * 13)); this.hat.rotation.z = w * .014 * Math.sin(this.clock * 9.3); this.hat.position.y = .143 + Math.max(0, this.hatA) * .05;
  }
  /** a knock that runs through her: an axe that bites, a landing */
  jolt(k) { this.hatV += k * 1.1; this.blink = Math.min(this.blink, 0); }
  /** somebody hit her: she gives way in that direction (world x, z) and catches herself */
  knock(x, z, k = 1) { const l = Math.hypot(x, z) || 1, y = this.root.rotation.y, c = Math.cos(y), s = Math.sin(y); x /= l; z /= l; const h = this.hit ??= { x: 0, z: 0, vx: 0, vz: 0, t: 0 }; h.vx += (x * c - z * s) * k * 7; h.vz += (x * s + z * c) * k * 7; h.t = .9; this.jolt(k * .8); }
  reel(dt) { const h = this.hit; if (!h || h.t <= 0) return; h.t -= dt; const d = Math.min(dt, .033); for (const [q, v] of [['x', 'vx'], ['z', 'vz']]) { h[v] += (-h[q] * 95 - h[v] * 13) * d; h[q] += h[v] * d; } const g = this.base === 'ground' ? 1 : .6; this.torso.rotation.x += h.z * 1.5 * g; this.torso.rotation.z -= h.x * 1.6 * g; this.torso.rotation.y += h.x * 1.1 * g; this.head.rotation.x -= h.z * .9; this.head.rotation.z += h.x * .7; if (this.base === 'ground') { this.hips.position.x += h.x * .30; this.hips.position.z += h.z * .30; this.hips.position.y -= (Math.abs(h.x) + Math.abs(h.z)) * .16; } this.squint = Math.max(this.squint, Math.min(1, h.t * 2)); this.frown = Math.max(this.frown, Math.min(.9, h.t * 2)); }
  /** her knees give, she goes down on them and over on her side. u 0..1, s: which side */
  fall(u, s = 1) {
    this.begin(u < .34 ? 'fall1' : u < .62 ? 'fall2' : 'fall3', 'ground'); this.settle = .20; const L = (a, b, c, d) => u < .34 ? lerp(a, b, ss(0, .34, u)) : u < .62 ? lerp(b, c, ss(.34, .62, u) ** 1.4) : lerp(c, d, ss(.62, .95, u)), gy = this.lay(0, 0) * .35;
    this.hips.position.set(L(0, 0, s * .10, s * .12), L(.965, .50, .19, .155) + gy, L(0, -.05, .06, .06)); this.hips.rotation.set(L(0, .10, .72, .80), L(0, s * .08, s * .30, s * .30), L(0, -s * .06, -s * 1.02, -s * 1.12)); this.torso.rotation.set(L(0, .42, .34, .24), L(0, s * .10, -s * .10, -s * .16), L(0, -s * .10, -s * .06, s * .06)); this.head.rotation.set(L(0, .46, .10, -.05), L(0, s * .2, s * .25, s * .30), L(0, 0, -s * .20, -s * .10));
    for (const i of [0, 1]) { const e = i ? 1 : -1, dn = e === s, x = L(e * .09, e * .12, e * .12 + s * -.06, e * .10 - s * .10), z = L(i ? -.02 : .06, -.34, dn ? -.36 : -.44, dn ? -.34 : -.50); this.foot(i, new V(x, .0997 + this.lay(x, z) + L(0, .02, .02, dn ? -.02 : .05), z), new V(e * .22 + s * .2 * ss(.4, .7, u), L(.02, -.15, .05, .05), 1), L(0, .95, 1.1, 1.15), e * .12, L(0, .7, .4, .2)); const hx = s * .10 + s * L(0, .10, .34, .32) + e * L(.20, .16, .07, .12), hz = L(.10, .24, .40, .44), hy = L(.80, .52, .14, .07); if (u < .04) this.swing(i, .05, .25, .15); else this.hold(i, new V(hx, Math.max(hy, .06) + this.lay(hx, hz), hz), palm(i, new V(0, -1, -.1), new V(-e * .25, 0, 1)), 'relax', new V(e * .8, .1, -.5), true); }
    this.frown = u < .6 ? .8 : .1; this.smile = -.3; this.squint = u; if (u > .7) this.asleep = 1;
  }
  /** in a sleeping bag the legs are under the cover */
  tuck(on) { tuck(this, on); }
  /** cloth, leather, straw and hair on the plain shapes of the model. The painted ponytail is cut off and a real one tied in its place */
  clothe(sk) {
    const tl = ['Tail1', 'Tail2'].map(k => this.N.indexOf(this.J[k])), W = this.body; let bind = null; W.traverse(m => { if (!m.isSkinnedMesh) return; const k = m.material.name; bind ??= m.bindMatrix; if (k === 'shirt') wearShirt(m.material); if (k === 'breeches') wearBreeches(m.material); if (k === 'boots') { sewn(m); wearBoots(m.material); }
      if (k === 'skin') { const g = m.geometry, I = g.index, P = g.attributes.position, bad = i => Math.hypot(P.getX(i) - .5354, P.getY(i) - 1.0588, P.getZ(i) + .0089) < .004, o = []; for (let i = 0; i < I.count; i += 3) if (![0, 1, 2].some(q => bad(I.getX(i + q)))) o.push(I.getX(i), I.getX(i + 1), I.getX(i + 2)); g.setIndex(o); arms(m, q => this.N.indexOf(this.J[q])); } // without a scrap of the cuff she used to wear
      if (k === 'head' || k === 'hair') { const g = m.geometry, I = g.index, A = g.attributes.skinIndex, B = g.attributes.skinWeight, get = ['getX', 'getY', 'getZ', 'getW'], tail = i => { let w = 0; for (const f of get) if (tl.includes(A[f](i))) w += B[f](i); return w > .5; }, o = []; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); const P = g.attributes.position, y = (P.getY(a) + P.getY(b) + P.getY(c)) / 3, z = (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3; const band = q => Math.hypot(P.getX(q) + .0083, P.getY(q) - 1.6525) < .0375; if (tail(a) && tail(b) && tail(c) || k === 'hair' && z < -.135 || y < 1.52 && z < -.150 || z < -.140 && band(a) && band(b) && band(c)) continue; /* the painted band where the tail began, and loose wisps of the painted tail would hang in the air behind her neck */ o.push(a, b, c); } g.setIndex(o); } });
    flesh(this, this.skin_, sk, bind); first(this, sk, bind); this.mane = new HerHair(this); this.pony = this.mane.mesh;
  }
  hair(dt) { this.mane.update(dt, this.wind, gust.uDamp.value); }
  wearPoncho() { if (this.poncho) return; const g = loft([[.43, .085, .070, -.004], [.40, .165, .095, -.004], [.34, .215, .135, .004], [.22, .245, .175, .012], [.10, .262, .195, .014]], 28); const c = new Float32Array(g.attributes.position.count * 3), a = new THREE.Color('#a4623a'), b = new THREE.Color('#ead7b0'), k = new THREE.Color(); for (let i = 0; i < c.length / 3; i++) { const y = g.attributes.position.getY(i); k.copy(Math.abs(y - .17) < .022 || Math.abs(y - .28) < .014 ? b : a); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.poncho = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: THREE.DoubleSide })); this.poncho.material.onBeforeCompile = lamp; this.poncho.material.customProgramCacheKey = () => 'lamp'; this.poncho.castShadow = this.poncho.receiveShadow = true; this.poncho.position.set(0, -.022, -.050); this.poncho.scale.set(1.04, 1, 1.04); this.chest.add(this.poncho); }
  /** an arm by its wrist, the hand left to hang naturally: target and pole in torso space */
  ik(l, target, pole) { const i = this.arms.indexOf(l); if (i < 0) return; const c = this.cmd[i]; c.q = c.to = null; this.tor(target, c.p); c.pole.copy(pole).applyQuaternion(this.tq); }
  /** a hanging or swinging arm: a forward from the shoulder, b bend of the elbow, out from the body, inn forearm across it */
  swing(i, a, b, out = .12, inn = 0, roll = 0) { const s = i ? 1 : -1, o = new V(s * .172, .336, -.059), u = new V(s * Math.sin(out), -Math.cos(out) * Math.cos(a), Math.cos(out) * Math.sin(a)), io = out - inn, f = new V(s * Math.sin(io), -Math.cos(io) * Math.cos(a + b), Math.cos(io) * Math.sin(a + b)), el = o.clone().addScaledVector(u, .2527), w = el.clone().addScaledVector(f, .2401), c = this.cmd[i]; c.q = c.to = null; const d = w.clone().sub(o).normalize(), e = el.sub(o); e.addScaledVector(d, -e.dot(d)); if (e.length() < .012) e.set(0, 0, -.02).addScaledVector(d, .02 * d.z); c.on = { p: w, q: null, pole: e.normalize() }; this.carry(c); c.roll = roll; }
  /** her lips, in her own space, and a little off them (in head space) */
  mouth(o) { return this.tor((o || new V()).clone().add(new V(0, .035, .115)).applyQuaternion(this.head.quaternion).add(this.head.position)); }
  toHips(l, p, pole, a, b, toe) { this.foot(this.legs.indexOf(l), p, pole, toe); }

  /** in the saddle. lean: 0 upright .. 1 forward seat; post: rise at the trot; steer: -1..1; stir: where the stirrups are in the world.
   * can, gal: how much canter and gallop; ph: where the horse is in its stride; brake: 0..1 sitting back; float: how far she stays behind when the saddle jumps up; buck/bal/rear: active balance on a bucking or rearing horse */
  ride({ lean, post, steer, t, sway, stir, ease = 0, can = 0, gal = 0, ph = 0, brake = 0, float = 0, hop = 0, bare = false, buck = 0, bal = 0, buckS = 1, rear = 0 }) {
    this.begin(buck > .02 || Math.abs(bal) > .01 ? 'buck' : rear > .05 ? 'rear' : 'ride', 'seat'); this.plant = null; this.sky = 0; const dt = clamp(t - (this.rt ?? t), 0, .05); this.rt = t; const was = this.hopK; this.hopK += (hop - this.hopK) * Math.min(1, dt * (hop ? 9 : 6)); if (this.hop0 && !hop) this.sqV += 1.5; this.hop0 = hop; this.sqV += (-this.sq * 130 - this.sqV * 13) * dt; this.sq = clamp(this.sq + this.sqV * dt, -.04, .13);
    // buck shock absorption: when a buck peaks and drops, hips & torso absorb the landing jolt
    const b0 = this.buck0 || 0; this.buck0 = buck; if (b0 > .45 && buck < b0) this.bkV = (this.bkV || 0) + (b0 - buck) * 3.8; this.bkV = ((this.bkV || 0) + (-(this.bkJ || 0) * 140 - (this.bkV || 0) * 15) * dt); this.bkJ = clamp((this.bkJ || 0) + this.bkV * dt, -.05, .18);
    const HK = this.hopK, SQ = this.sq, BJ = this.bkJ || 0, bk = clamp(buck, 0, 1), rr = clamp(rear, 0, 1), bl = clamp(bal, -1, 1); post *= 1.32; /* over a jump she folds, and lands in her knees */ const w = Math.PI * 2, r = Math.cos((ph - .18) * w), r2 = Math.cos((ph - .42) * w), k = can * (1 - gal), up = gal * (bare ? .012 : .062); this.bare = bare;
    // at a canter the hips go with the saddle and the shoulders stay; at a gallop she stands in the stirrups and folds over the withers; during a buck she sits deep, leans back against the kick and counter-leans laterally to stay centred
    this.hips.position.set(steer * .022 + sway * .22 - bl * .058, .10 + post + lean * .030 + up + float + k * .010 * r2 + gal * .012 * r2 + HK * .045 - SQ * .8 + bk * .080 - BJ * .25 + rr * .020, -.02 + lean * .02 + gal * .030 - brake * .05 + k * .022 * r + post * .42 - HK * .05 - SQ * .15 - bk * .045 + rr * .065);
    this.hips.rotation.set(lean * .24 + gal * .16 - k * .15 * r - gal * .035 * r - brake * .16 + post * .9 + HK * .20 + SQ * .5 - bk * .22 + BJ * .45 + rr * .24, steer * .07 + sway * .55 - bl * .10, sway * .85 - steer * .08 - bl * .18 + bk * .06 * buckS);
    this.torso.rotation.set(lean * .40 + gal * .20 - .02 + Math.sin(t * 1.6) * .008 + k * .12 * r + gal * .055 * r2 - brake * .16 + HK * .30 - post * .5 + SQ * 1.7 - bk * .26 + BJ * .90 + rr * .36, steer * .24 - sway * .75 - bl * .18 * buckS, -sway * .95 - steer * .06 + bl * .34 - bk * .08 * buckS);
    this.head.rotation.set(-lean * .50 - gal * .26 + .03 + k * .025 * r - gal * .022 * r2 + brake * .20 - HK * .34 - post * .3 - SQ * .7 + bk * .24 - BJ * .45 - rr * .42, steer * .52 + sway * .2 + (this.turnTo || 0) * .6 * (1 - gal) + bl * .16, steer * .10 + sway * .25 - bl * .22);
    this.hips.rotation.x -= ease * .05; this.torso.rotation.x += ease * .07; this.head.rotation.x += ease * .05; this.head.rotation.y += ease * Math.sin(t * .33) * .22;
    this.stirrups(stir, undefined, bk, rr); this.give = (k * .040 + gal * .065) * Math.cos((ph - .70) * w) + HK * .14 + rr * .14; this.reins(steer, lean + gal * .22 + rr * .38, ease);
  }
  /** boots in the stirrups, heels a little down; gripping forward with deep heels during a buck or rear */
  stirrups(stir, only, buck = 0, rear = 0) { for (const i of [0, 1]) { if (only !== undefined && only !== i) continue; const s = i ? 1 : -1, p = stir ? this.own(stir[i]).add(new V(-s * .020, .045, -.115)) : new V(s * (.315 - buck * .028 - rear * .018), -.565 + buck * .040 + rear * .025, .035 + buck * .085 + rear * .045); stir ? this.foot(i, p, new V(s * (.55 - buck * .08), .25, 1), -.10 - buck * .16, s * .20) : this.foot(i, p, new V(s * (.45 - buck * .10), .10 + buck * .10, 1), .42 - buck * .54 - rear * .24, s * .16); } /* bareback the legs hang long and close, toes down; during a buck heels drive down and knees grip */ }
  /** a rein in each hand, side by side over the withers with bent elbows; ease 1: at a halt or while the horse eats, hands down by the saddle and long reins */
  reins(steer = 0, lean = 0, ease = 0, only) { for (const i of [0, 1]) { if (only !== undefined && only !== i) continue; const s = i ? 1 : -1; this.hold(i, new V(s * .062 + steer * .04, lerp(.245, .200, ease) + lean * .055, lerp(.335, .285, ease) + lean * .15 + (ease < .5 ? this.give || 0 : 0) - (steer * s < 0 ? 0 : Math.abs(steer) * .035)), frame(new V(-s * .28, 1, .10), new V(-s * .26, -.18 - ease * .12, 1)), 'rein', new V(s * .42, -.85, -.55), true); } }
  /** walking, running, standing, wading, swimming and jumping; root at ground level. v along dir, an angle from where she faces */
  walk(dt, v, t) {
    const y0 = this.y0 ?? this.root.rotation.y, spin = dt ? wrap(this.root.rotation.y - y0) / dt : 0; this.y0 = this.root.rotation.y; this.spin = lerp(this.spin || 0, clamp(spin, -7, 7), Math.min(1, dt * 14));
    this.dipV += (-this.dip * 190 - this.dipV * 19) * dt; this.dip = clamp(this.dip + this.dipV * dt, -.02, .24); if (this.up && this.aloft < .03) { this.dipV += clamp(-this.fallV, 0, 7) * (v > 1.5 ? .52 : .80); this.jolt?.(clamp(-this.fallV * .06, 0, .5)); this.up = 0; } if (this.aloft > .10) { this.up = 1; this.fallV = this.vy; } this.ld = this.ld.map((l, i) => lerp(l, this.load[i], Math.min(1, dt * 8)));
    if (this.deep > 1.05) return this.swim(dt, v, t); this.go = this.go ? v > .14 : v > .26; const wade = ss(.35, .95, this.deep);
    if (this.up) { // push off the toes, hang with bent legs, reach for the ground and give when it comes
      if (!this.sky) { this.sky = 1; this.vup = Math.max(1.2, this.vy); this.lead = this.phase % 1 < .5 ? 1 : 0; this.leapK = ss(1.2, 3.4, v); } const u = clamp((this.vup - this.vy) / (2 * this.vup), 0, 1.5), g = ss(.62, 1, u), o = ss(0, .16, u), mid = o * (1 - g), R = this.leapK, fall = ss(1.05, 1.4, u); this.begin('air', 'ground'); this.plant = null; this.lk = lerp(this.lk, 0, Math.min(1, dt * 6)); this.v0 = v;
      const hy = .985 - .055 * mid - .03 * g; this.hips.position.set(0, hy, .02 * mid); this.hips.rotation.set(lerp(.10, .22, R) * (1 - .7 * g) + .10 * mid, (this.lead ? -1 : 1) * .16 * R * (1 - 2 * g), -this.tl * .6); this.torso.rotation.set(-.10 * (1 - o) + .16 * mid + .12 * g, (this.lead ? 1 : -1) * .22 * R * (1 - 1.6 * g), 0); this.head.rotation.set(.02 - .16 * mid + .14 * g, 0, this.tl * .6);
      for (const i of [0, 1]) { const e = i ? 1 : -1, front = i === this.lead, z = front ? lerp(lerp(.20, .40, mid), .26, g) : lerp(lerp(-.40, -.44, mid), -.02, g), y = front ? lerp(lerp(.40, .44, mid), .135, g) : lerp(lerp(.15, .34, mid), .30, g), sz = lerp(lerp(-.04, .10 + e * .05, mid), .07 + e * .035, g), sy = lerp(lerp(.115, .36 + e * .03, mid), .125, g), P = new V(e * lerp(.095, .07, R), lerp(sy, y, R) + fall * .02, lerp(sz, z, R)); this.foot(i, P, new V(e * .14, .05, 1), lerp(lerp(.85 * (1 - o) + .35 * mid - .06 * g, .45, 0), front ? .10 * mid - .22 * g : .95 - .35 * g, R), e * .05, front ? 0 : .5 * (1 - o));
        const c = front ? -1 : 1; this.shape[i] = 'loose'; this.swing(i, lerp(lerp(.55, 1.05, mid) - .55 * g, c * lerp(.75, .60, mid) - .10, R), lerp(.75 - .15 * g, 1.15, R), lerp(.20, .30, R) + .38 * mid + .22 * g + fall * .5, lerp(-.05, .20, R)); } return; }
    if (this.sky) { this.sky = 0; if (v > .5) this.phase = this.lead ? .52 : .02; this.st = null; } // she runs on from the foot that came down first
    this.jog = this.go && (this.jog ? v > 1.95 : v > 2.15); if (this.jog) return this.run(dt, v, t, wade);
    const dk = Math.min(1, dt * 10), dir = this.dir, cd = this.cdS = lerp(this.cdS ?? 1, Math.cos(dir), dk), sd = this.sdS = lerp(this.sdS ?? 0, Math.sin(dir), dk), /* how much of a side step it is, and of a step back */ sk = sd * sd * ss(.05, .5, Math.abs(sd)), bk = Math.max(0, -cd), walkL = lerp(.50 + .55 * v, .36 + .20 * v, sk) * (1 - .26 * bk * (1 - sk)), beta = .66 - .045 * v, G = walkL * beta, slow = ss(.14, .9, v), po = .5 - .25 * sd * Math.abs(sd), fw_ = Math.max(0, cd) * (1 - sk); this.phase = (this.phase + v / walkL * dt) % 1; const ph = this.phase, w = Math.cos((ph - .03) * 2 * Math.PI) * slow;
    if (!this.go) return this.stand(dt, t, wade, v);
    this.begin('go', 'ground'); this.plant = null; const bob = -Math.cos(4 * Math.PI * (ph - .06)) * (.012 + .007 * v) * slow, lat = Math.cos((ph - beta / 2) * 2 * Math.PI) * -.022 * slow;
    this.hips.position.set(lat, .969 - slow * .013 + bob - this.dip, 0); this.hips.rotation.set(slow * .02, w * .13 * (1 - sk) * (cd < 0 ? -.6 : 1) + this.spin * .02, lat * 2.3 - sd * .05 * slow, 'YXZ'); /* the hip over the lifted foot drops a little */
    this.torso.rotation.set(slow * .025 + Math.sin(t * 1.5) * .010, -w * .22 + this.spin * .03, lat * -2.2); this.head.rotation.set(-slow * .02 + Math.cos(4 * Math.PI * ph) * .012 * slow, w * .09 + this.spin * .05, 0);
    // a foot lands heel first, stays where it is while she passes over it, rolls off the toes and swings through
    const c0 = Math.min(.35, G * .44), hs = .30 * slow, to = lerp(.55, .98, slow), HB = new V(0, -.0997, -.058), BB = new V(0, -.0973, .131), roll = (piv, a) => piv.clone().sub(piv.clone().applyAxisAngle(X, a)); this.down = [0, 0];
    for (const i of [0, 1]) { const s = i ? 1 : -1, p = (ph + i * po) % 1; let z, y = .0997, a = 0, toe = 0; const G0 = this.st ??= [{}, {}], sf = G0[i]; const end = roll(BB, to), beg = roll(HB, -hs);
      if (p < beta) { const u = p / beta; this.down[i] = 1; sf.z = sf.on && Math.abs(sf.z - c0 + G * u) < .30 ? sf.z - v * dt : c0 - G * u; sf.on = 1; z = sf.z; /* the boot is where it landed, whatever her speed does meanwhile */ if (u < .2) { a = -hs * (1 - ss(0, .2, u)); const r = roll(HB, a); y += r.y; z += r.z; } else { a = to * ss(.52, 1.04, u) ** 1.25; toe = a; const r = roll(BB, a); y += r.y; z += r.z; } }
      else { if (sf.on !== 0) { sf.on = 0; if (sf.z === undefined) sf.z = c0 - G; } const u = (p - beta) / (1 - beta), a1 = to * ss(.52, 1.04, 1) ** 1.25, E = roll(BB, a1), zA = sf.z + E.z, zB = c0 + beg.z, m = -G / beta * (1 - beta), mA = m * .20, mB = m * .62, u2 = u * u, u3 = u2 * u; z = zA * (2 * u3 - 3 * u2 + 1) + mA * (u3 - 2 * u2 + u) + zB * (3 * u2 - 2 * u3) + mB * (u3 - u2); const l = Math.sin(Math.PI * u ** .8); y += lerp(E.y, beg.y, ss(0, 1, u)) + l * lerp(.0175, .052, slow); a = lerp(a1, -hs, ss(.08, .92, u)); toe = a1 * (1 - ss(0, .3, u)); }
      if (fw_ < .999) { /* sideways one boot closes up to the other and neither crosses; backwards the ball of the foot comes down first */ const u = p < beta ? 0 : (p - beta) / (1 - beta), z0 = p < beta ? z : lerp(sf.z, c0, ss(0, 1, u)), dn = bk * .40 * slow * (p < beta ? 1 - ss(0, .24, p / beta) : ss(.45, .95, u)), q = 1 - fw_; y = lerp(y, .0997 + (p < beta ? 0 : Math.sin(Math.PI * u ** .85) * .055 * slow) + dn * .115, q); z = lerp(z, p < beta ? sf.z : z0, q); a = lerp(a, dn, q); toe = lerp(toe, dn * .8, q); }
      const x = s * lerp(.080, .150, sk) + z * sd; z = z * cd; this.foot(i, new V(x, y + this.lay(x, z), z - .022), new V(s * .10 + sd * .10, .02, 1), a, s * -.02 + sd * .20 + s * .10 * bk, toe); }
    for (const i of [0, 1]) { const l = this.ld[i], c = -Math.cos((ph + i * .5 - .02) * 2 * Math.PI) * slow, A = (.10 + .16 * Math.min(v, 2)) * (1 - .55 * l), fw = Math.max(0, c), dn = Math.max(0, -this.sl), tr = this.tl * (i ? -1 : 1); if (this.sl > .25) this.shape[i] = 'loose'; this.swing(i, c * A + .04, .20 + .22 * fw + .22 * l + wade * .8 + dn * .35, .13 + wade * .5 + dn * .45 + Math.max(0, tr) * 1.1, -wade * .2, 0); } this.weigh(dt, v);
  }
  /** running and sprinting. Legs follow the angles measured on real runners: a foot lands just ahead of her, the knee gives, the hip stretches behind and pushes, the heel folds up and comes through.
   * Her body goes up and down as far as the time in the air allows */
  run(dt, v, t, wade) {
    const q = clamp((v - 2.2) / 3.8, 0, 1), mix = (a, b) => lerp(a, b, q), L = 120 * v / (164 + (v - 2.2) * 8.5), dir = this.dir, cd = Math.cos(dir), sd = Math.sin(dir); this.phase = (this.phase + v / L * dt) % 1; const ph = this.phase;
    const on = mix(.255, .305), off = mix(.355, .440), aT = mix(.86, 1.04), hs = mix(.17, .03), HB = new V(0, -.0997, -.058), BB = new V(0, -.0973, .131), roll = (piv, a) => piv.clone().sub(piv.clone().applyAxisAngle(X, a)), end = roll(BB, aT), beg = roll(HB, -hs), beta = (on - beg.z + off + end.z) / L, T = L / v, air = Math.max(0, .5 - beta) * T, vo = 4.9 * air, tc = beta * T;
    const u0 = (ph * 2 % 1) / 2, hy = mix(.884, .868) + (u0 < beta ? -Math.max(.026, vo * tc / Math.PI * .78) * Math.sin(Math.PI * u0 / beta) : vo * (u0 - beta) * T - 4.9 * ((u0 - beta) * T) ** 2), w = Math.cos((ph - .03) * 2 * Math.PI), mid = Math.cos((ph - beta * .45) * 2 * Math.PI);
    this.begin('run', 'ground'); this.plant = null;
    this.hips.position.set(mid * -.014, hy + .058 - this.dip, 0); this.hips.rotation.set(mix(.09, .14), w * mix(.10, .15) + this.spin * .02, mid * mix(-.055, -.070) + this.spin * -.012, 'YXZ'); /* the free side of the pelvis drops a little */
    const pump = Math.cos(4 * Math.PI * (ph - beta * .5)); this.torso.rotation.set(mix(.035, .115) + pump * .022, -w * mix(.26, .36) + this.spin * .03, mid * mix(.070, .085)); this.head.rotation.set(-mix(.10, .22) - pump * .018, w * mix(.15, .20) + this.spin * .05, mid * -.012);
    const J = [[0, -.36, .38], [.12, -.33, .74], [.26, -.08, 1.24], [.40, .22, 1.52], [.53, .45, 1.44], [.66, .60, 1.16], [.78, .62, .78], [.88, .56, .44], [.95, .52, .30], [1, .50, .28]], S = [[0, -.48, .27], [.11, -.52, .72], [.25, -.20, 1.62], [.39, .26, 2.10], [.52, .70, 2.06], [.65, .98, 1.72], [.77, 1.00, 1.14], [.87, .84, .58], [.95, .62, .30], [1, .52, .28]]; this.down = [0, 0];
    for (const i of [0, 1]) { const s = i ? 1 : -1, p = (ph + i * .5) % 1, sf = (this.st ??= [{}, {}])[i], F = beta * L; let z, y = .0997, a = 0, toe = 0;
      if (p < beta) { const u = p / beta, z0 = on - beg.z; this.down[i] = 1; sf.z = sf.on && Math.abs(sf.z - z0 + F * u) < .22 ? sf.z - v * dt : z0 - F * u; sf.on = 1; z = sf.z; const k = u < .16 ? -hs * (1 - ss(0, .16, u)) : aT * ss(.34, 1.03, u) ** 1.2, r = roll(u < .16 ? HB : BB, k); a = k; toe = Math.max(0, k); y += r.y; z += r.z; }
      else { sf.on = 0; const u = (p - beta) / (1 - beta), A = keys(u, J), B = keys(u, S), g = (th, kn) => [TH * Math.sin(th) + SH * Math.sin(th - kn), hy - TH * Math.cos(th) - SH * Math.cos(th - kn)], th = mix(A[0], B[0]), kn = mix(A[1], B[1]), [fz, fy] = g(th, kn), aE = aT * ss(.34, 1.03, 1) ** 1.2, E = roll(BB, aE), hE = mix(.884, .868), G = (th, kn, h) => [TH * Math.sin(th) + SH * Math.sin(th - kn), h - TH * Math.cos(th) - SH * Math.cos(th - kn)], g0 = G(mix(-.36, -.48), mix(.38, .27), hE), g1 = G(mix(.50, .52), .28, hE), k0 = 1 - ss(0, .42, u), k1 = ss(.60, 1, u), zE = sf.z === undefined ? on - beg.z - F : clamp(sf.z, -.75, -.40);
        z = fz + (zE + E.z - g0[0]) * k0 + (on - g1[0]) * k1; y = Math.max(.085, fy + (.0997 + E.y - g0[1]) * k0 + (.0997 + beg.y - g1[1]) * k1); const pl = keys(u, [[0, aE + th - kn, 0], [.30, .22, 0], [.62, .02, 0], [1, .10, 0]])[0]; a = lerp(kn - th + pl, -hs, ss(.80, 1, u)); toe = aE * (1 - ss(0, .22, u)); }
      a *= Math.max(0, cd); toe *= Math.max(0, cd); const x = s * mix(.060, .045) + z * sd; z *= cd; this.foot(i, new V(x, y + this.lay(x, z), z), new V(s * .08, .02, 1), a, s * .03 + dir * .25, toe); }
    for (const i of [0, 1]) { const l = this.ld[i], c = -Math.cos((ph + i * .5 - .04) * 2 * Math.PI), f = (c + 1) / 2, A = mix(.50, .86) * (1 - .5 * l), dn = Math.max(0, -this.sl), tr = this.tl * (i ? -1 : 1); this.shape[i] = 'loose'; /* elbows stay near a right angle: a bit more open as the hand passes the hip, closed when it comes up in front */
      this.swing(i, c * A - mix(.26, .22), mix(1.48, 1.55) + mix(.16, .22) * c - .10 * Math.sin(Math.PI * f) + wade * .5 + dn * .2, mix(.17, .15) + (1 - f) * .10 + wade * .5 + dn * .45 + Math.max(0, tr) * 1.1, lerp(.16, .50, f) - wade * .2, 0); } this.weigh(dt, v);
  }
  /** what mass does to a pose: late when the boots start or stop, into the turn, into the hill. Called after the pose of walking and standing */
  weigh(dt, v) {
    const acc = dt ? clamp((v - (this.v0 ?? v)) / dt, -26, 26) : 0; this.v0 = v; const h = Math.min(dt, .033); this.lkV += ((clamp(acc * .0125, -.21, .17) - this.lk) * 105 - this.lkV * 11.5) * h; this.lk = clamp(this.lk + this.lkV * h, -.24, .22);
    this.tl += (clamp(v * this.spin * .052, -.27, .27) - this.tl) * Math.min(1, dt * 7); const r = this.root.position, y = this.root.rotation.y, G = this.ground, S = G ? clamp((G(r.x + Math.sin(y) * .45, r.z + Math.cos(y) * .45) - G(r.x - Math.sin(y) * .35, r.z - Math.cos(y) * .35)) / .8, -.8, .8) * ss(.1, 1.2, v) : 0; this.sl += (S - this.sl) * Math.min(1, dt * 5);
    const { hips: H, torso: T, head: D, lk: k, tl, sl } = this, up = Math.max(0, sl), dn = Math.max(0, -sl); H.rotation.x += k * .75 + up * .26 - dn * .10; T.rotation.x += k * .85 + up * .30 + dn * .06 + this.dip * 1.5; D.rotation.x -= k * 1.0 + up * .40 - dn * .22 + this.dip * .5; H.position.y -= dn * .075 + up * .02 + Math.abs(k) * .05; H.position.z += k * .06 - this.dip * .30;
    H.rotation.z -= tl; H.position.x += tl * .42; T.rotation.z -= tl * .30; D.rotation.z += tl * .95; D.rotation.y = D.rotation.y * (this.eyeAt ? .5 : 1) + clamp(this.spin * .075, -.32, .32) + (this.turnTo || 0);
    // out of breath: chest and shoulders go up and down, faster and deeper
    this.puff += ((v > 5 ? 1 : v > 3.6 ? .45 : 0) - this.puff) * Math.min(1, dt * (v > 3.6 ? .16 : .085)); this.brP += dt * (1.5 + this.puff * 3.6); const b = Math.sin(this.brP), p = this.puff * (1 - ss(1, 4, v) * .7); T.rotation.x += b * .030 * p + .05 * p; H.position.y += b * .004 * p; D.rotation.x -= b * .022 * p; this.heave = b * p;
  }
  /** how far the ground under a foot is above or below the ground under her */
  lay(x, z) { if (!this.ground) return 0; const r = this.root.position, y = this.root.rotation.y, c = Math.cos(y), s = Math.sin(y); return clamp(this.ground(r.x + x * c + z * s, r.z - x * s + z * c) - r.y, -.22, .22); }
  /** standing: boots stay where they are in the world and step only when she has turned or moved off them; now and then she shifts her weight */
  stand(dt, t, wade = 0, v0 = 0) {
    const r = this.root.position, y = this.root.rotation.y, c = Math.cos(y), s = Math.sin(y), toW = (x, z) => [r.x + x * c + z * s, r.z - x * s + z * c]; this.begin('stand', 'ground');
    if (!this.plant) { this.idle = 0; this.plant = [0, 1].map(i => { const f = this.base0 === 'ground' && this.C['f' + i]?.x, [x, z] = f ? toW(f.x, f.z) : toW(i ? .085 : -.085, -.06); const air = f && f.y > .16 + this.lay(f.x, f.z); return { x, z, y: y + (i ? .10 : -.10), t: air ? 0 : 1, f: [x, z, y], d: .22, h: 0 }; }); this.st = null; } this.idle += dt;
    const P = this.plant, lead = clamp(this.spin * .10, -.7, .7), aim = i => { const x = i ? .088 : -.088, z = i ? -.095 : -.030, cl = Math.cos(y + lead), sl = Math.sin(y + lead); return [r.x + x * cl + z * sl, r.z - x * sl + z * cl, y + lead + (i ? .13 : -.13)]; }, err = i => { const [x, z, a] = aim(i); return Math.hypot(x - P[i].x, z - P[i].z) + Math.abs(wrap(a - P[i].y)) * .16; }, e = [err(0), err(1)], quick = Math.abs(this.spin) > 2.5; this.down = [1, 1];
    for (const i of [0, 1]) { const q = P[i], o = P[1 - i]; if (e[i] > 1.2) { [q.x, q.z, q.y] = aim(i); q.t = 1; } if (q.t >= 1 && (o.t >= 1 && e[i] > .055 && e[i] >= e[1 - i] || e[i] > .24 && o.t > .5)) { q.t = 0; q.f = [q.x, q.z, q.y]; q.d = quick ? .17 : .27; }
      let lift = 0; if (q.t < 1) { q.t = Math.min(1, q.t + dt / q.d); const k = ss(0, 1, q.t), a = aim(i); q.x = lerp(q.f[0], a[0], k); q.z = lerp(q.f[1], a[1], k); q.y = q.f[2] + wrap(a[2] - q.f[2]) * k; lift = Math.sin(q.t * Math.PI); this.down[i] = 0; }
      const dx = q.x - r.x, dz = q.z - r.z, x = dx * c - dz * s, z = dx * s + dz * c, sg = i ? 1 : -1; q.lx = x; q.lz = z; this.foot(i, new V(x, .0997 + lift * .055 + this.lay(x, z), z), new V(sg * .16, .02, 1), lift * .22, wrap(q.y - y)); }
    const sh = this.calm ? 0 : clamp(Math.sin(t * .47) * 2.4, -1, 1) * ss(1, 3, this.idle), br = Math.sin(t * 1.5), mid = clamp((P[0].lx + P[1].lx) / 2, -.12, .12), mz = clamp((P[0].lz + P[1].lz) / 2 + .0625, -.15, .15); /* ankles belong under the hips, a little behind them */
    this.hips.position.set(mid + sh * .026, .976 - Math.abs(sh) * .008 + br * .0015 - this.dip, mz * .8 - .004); this.hips.rotation.set(0, clamp(-this.spin * .05, -.3, .3), sh * -.045); this.torso.rotation.set(.012 + br * .012, sh * .05 + this.spin * .03, sh * .055); this.head.rotation.set(Math.sin(t * .31) * .05 - br * .006, (Math.sin(t * .4) * .22 + Math.sin(t * .13) * .16) * ss(.4, 2, this.idle) + this.spin * .08, sh * -.02);
    for (const i of [0, 1]) { const l = this.ld[i]; this.swing(i, .03 + br * .008 + (i ? -.02 : .03) + l * .05 + this.dip * -1.2, .20 + l * .24 + br * .010 + wade * .8 + this.dip * 3, .125 + (i ? sh : -sh) * .02 + wade * .5 + this.dip * 1.4 + Math.abs(this.lk) * .5 + (this.heave || 0) * .02, .02 - wade * .2); } this.weigh(dt, v0);
  }
  /** out of her depth: treading water, or a breast stroke when she moves */
  swim(dt, v, t) {
    this.begin('swim', 'ground'); this.plant = null; const k = this.sk = lerp(this.sk || 0, ss(.15, .5, v), Math.min(1, dt * 4)), p = k * 1.02, c = this.stroke = ((this.stroke || 0) + dt * lerp(.55, .72, k)) % 1, out = ss(.0, .34, c) * (1 - ss(.34, .58, c)), inn = ss(.30, .55, c) * (1 - ss(.62, .86, c)), h = lerp(.86, .97, k) + Math.sin(c * 6.283) * .02;
    this.hips.position.set(0, h, 0); this.hips.rotation.set(p, 0, Math.sin(t * .9) * .03); this.torso.rotation.set(-.10 * k - inn * .16 * k, 0, 0); this.head.rotation.set(-.72 * k, Math.sin(t * .5) * .12, 0);
    for (const i of [0, 1]) { const s = i ? 1 : -1, a = c * 6.283 + i * 2.2, kick = ss(.45, .72, c) * (1 - ss(.72, .92, c)), up = new V(s * (.10 + kick * .16), h - .72 + Math.sin(a) * .06, .06 + Math.cos(a) * .12), sw = new V(s * (.09 + kick * .20), h - .30 + kick * .06, -.76 + kick * .34); this.foot(i, up.lerp(sw, k), new V(s * (.5 + kick), -.3 * k, 1), lerp(.35, 1.4, k), s * .3);
      const tread = new V(s * (.40 + Math.sin(a) * .08), .20, .20 + Math.cos(a) * .07), fwd = new V(s * (.07 + out * .36 + inn * .06), .50 - out * .16 - inn * .30, .36 - out * .14 - inn * .10); this.hold(i, tread.lerp(fwd, k), palm(i, new V(s * out * .8, -1, -.35 - out * .5), new V(s * lerp(.45, out * .7, k), lerp(.1, .9, k), lerp(1, .55, k))), 'flat', new V(s, -.35, -.55)); }
  }
  /** bend the knees and lean over, boots where they are */
  crouch(drop, lean = 0, back = 0) { this.hips.position.y -= drop; this.hips.position.z -= back; this.hips.rotation.x += lean; }
  /** sneaky crouched walk or stand: keeps grounded foot IK and drops posture cleanly */
  crouchPose(dt, v, t) {
    this.walk(dt, v, t);
    if (this.deep > 1.05 || this.up) return;
    this.act = this.go ? 'crouchGo' : 'crouch'; this.settle = .22;
    this.hips.position.y -= .29; this.hips.position.z -= .08;
    this.hips.rotation.x += .34; this.torso.rotation.x += .28; this.head.rotation.x -= .54;
    for (const i of [0, 1]) {
      const s = i ? 1 : -1;
      this.leg[i].pole.x += s * .14;
      if (!this.cmd[i].q) this.swing(i, .16 + (this.go ? -Math.cos((this.phase + i * .5) * 6.283) * .12 : 0), .68, .18, .08);
    }
  }
  /** flat on the belly: resting on forearms when still, athletic contralateral army-crawl when moving */
  pronePose(dt, v, t) {
    const mv = ss(.04, .28, v);
    if (mv > .01) this.crawlP = ((this.crawlP || 0) + Math.max(.65, v * 1.35) * dt) % 1;
    const ph = (this.crawlP || 0) * 6.2832;
    const slope = clamp((this.lay(0, .55) - this.lay(0, -.55)) / 1.1, -.65, .65);
    this.begin(mv > .1 ? 'crawl' : 'prone', 'ground'); this.plant = null; this.settle = .16;
    const gy = this.lay(0, 0) * .40, rock = Math.sin(ph) * mv, surge = Math.cos(ph * 2) * mv;
    this.hips.position.set(rock * .048, .138 + gy + Math.abs(rock) * .020, -.05 + surge * .030);
    this.hips.rotation.set(1.48 - slope * .95, -rock * .20, rock * .15);
    this.torso.rotation.set(-.18 + Math.sin(t * 1.4) * .014 + surge * .040, rock * .28, -rock * .12);
    this.head.rotation.set(-.86 + slope * .35, (this.turnTo || 0) * .5 - rock * .12 + Math.sin(t * .38) * .12 * (1 - mv), 0);
    for (const i of [0, 1]) {
      const s = i ? 1 : -1;
      // contralateral frog-knee drive: knee flares wide out along the turf, boot digs in to push forward
      const lu = ((this.crawlP || 0) + (i ? 0 : .5)) % 1;
      const drive = ss(0, .40, lu) * (1 - ss(.44, .88, lu)) * mv;
      const fx = s * (.13 + drive * .30), fz = -.84 + drive * .46;
      this.foot(i, new V(fx, .078 + this.lay(fx, fz) + drive * .024, fz), new V(s * (.75 + drive * 1.35), .16 + drive * .26, .28 + drive * .65), 1.24 - drive * .52, s * (.24 + drive * .44));
      // contralateral arm: reach forward low over the grass, plant palm firmly on the ground and pull past the shoulder
      const au = ((this.crawlP || 0) + (i ? .5 : 0)) % 1;
      const rK = au < .42 ? ss(0, .42, au) : 1 - ss(.42, 1, au);
      const lift = au < .42 ? Math.sin((au / .42) * Math.PI) * mv : 0;
      const hx = s * lerp(.19, lerp(.28, .15, rK), mv), hz = lerp(.44, lerp(.28, .66, rK), mv);
      this.hold(i, new V(hx, .068 + this.lay(hx, hz) + lift * .045, hz), palm(i, new V(-s * .08 * mv, -1, -.10), new V(-s * .20, 0, 1)), 'flat', new V(s * 1.15, -.04 + lift * .14, .10), true);
    }
  }
  /** sprint-to-crouch momentum slide: one leg extended forward, other tucked, body leaned back */
  slidePose(u, leg, slope) {
    const end = ss(.72, 1, u), sg = leg ? 1 : -1;
    this.begin('slide', 'ground'); this.plant = null; this.settle = .16;
    this.hips.position.set(0, lerp(.29, .45, end), -.05);
    this.hips.rotation.set(lerp(-.36, .16, end) - clamp(slope, -.4, .4) * .40, -sg * .22 * (1 - end), sg * .16 * (1 - end));
    this.torso.rotation.set(lerp(.26, .22, end), sg * .20 * (1 - end), -sg * .13 * (1 - end));
    this.head.rotation.set(lerp(.12, -.28, end), 0, 0);
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, lead = i === leg;
      if (lead) {
        const fx = s * .10, fz = lerp(.58, .24, end);
        this.foot(i, new V(fx, .11 + this.lay(fx, fz), fz), new V(s * .16, .36, 1), -.30 * (1 - end), s * .08);
      } else {
        const fx = s * lerp(.23, .11, end), fz = lerp(-.14, -.06, end);
        this.foot(i, new V(fx, .105 + this.lay(fx, fz), fz), new V(s * .78, .28, .75), .42 * (1 - end), s * .32);
      }
      if (lead) this.swing(i, .52 * (1 - end), .92, .30, .12);
      else this.hold(i, new V(s * .30, .14 + this.lay(s * .30, -.12), -.12), palm(i, new V(0, -1, 0), new V(s * .4, 0, 1)), 'flat', new V(s * .6, .2, -.7), true);
    }
  }
  /** sprint-to-prone leap (dolphin dive) and chest/forearm landing skid */
  divePose(airU, landU, slope) {
    this.begin(landU > 0 ? 'diveLand' : 'dive', 'ground'); this.plant = null; this.settle = .15;
    if (landU <= 0) {
      const k = ss(0, .55, airU);
      this.hips.position.set(0, lerp(.72, .30, airU), .04);
      this.hips.rotation.set(lerp(.55, 1.26, k), 0, 0);
      this.torso.rotation.set(-.10 * k, 0, 0);
      this.head.rotation.set(-lerp(.38, .92, k), 0, 0);
      for (const i of [0, 1]) {
        const s = i ? 1 : -1;
        this.foot(i, new V(s * .11, lerp(.28, .22, k), lerp(-.56, -.76, k)), new V(s * .28, -.30, -.45), 1.18, s * .10);
        this.hold(i, new V(s * .21, lerp(.64, .26, airU), lerp(.58, .66, k)), palm(i, new V(0, -1, -.3), new V(0, 0, 1)), 'flat', new V(s * .75, -.15, -.45), true);
      }
    } else {
      const sk = 1 - ss(0, 1, landU);
      this.hips.position.set(0, .165 + this.lay(0, 0) * .35, -.05);
      this.hips.rotation.set(1.42 - clamp(slope, -.5, .5) * .75, 0, 0);
      this.torso.rotation.set(-.14 - .06 * sk, 0, 0);
      this.head.rotation.set(-1.04, 0, 0);
      for (const i of [0, 1]) {
        const s = i ? 1 : -1, hz = .58 + sk * .10, hx = s * (.20 + sk * .03);
        this.foot(i, new V(s * .12, .095 + this.lay(s * .12, -.80), -.80), new V(s * .45, -.2, -.4), 1.30, s * .25);
        this.hold(i, new V(hx, .09 + this.lay(hx, hz), hz), palm(i, new V(0, -1, -.15), new V(-s * .2, 0, 1)), 'flat', new V(s * .85, .25, -.35), true);
      }
    }
  }
  /** speed-vault or two-hand vault over a fence, ruin wall, or low obstacle */
  vaultOver(u, handWorld, h, side, two) {
    this.begin('vault', 'ground'); this.plant = null; this.settle = .15;
    const mid = Math.sin(u * Math.PI), plantOn = u > .08 && u < .78;
    const roll = side * (two ? .40 : .58) * mid, clr = clamp(.48 + Math.max(0, h - .85) * .36, .48, .70);
    this.hips.position.set(-side * .08 * mid, .94 - .08 * mid, .06 * mid);
    this.hips.rotation.set(.36 * mid, -side * .26 * mid, roll);
    this.torso.rotation.set(.32 * mid, side * .20 * mid, -roll * .45);
    this.head.rotation.set(-.42 * mid, 0, -roll * .35);
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, lead = (side > 0 ? i === 1 : i === 0);
      const fx = side * (.24 + (lead ? .12 : -.02)) * mid + s * .09 * (1 - mid);
      const fy = lerp(.12, clr + (lead ? .08 : -.04), mid);
      const fz = lerp(-.22, .26, ss(.1, .9, u)) + (lead ? .10 : -.08) * mid;
      this.foot(i, new V(fx, fy, fz), new V(side * .55 * mid + s * .14, .35, 1), .52 * mid, s * .1);
    }
    const hl = this.own(handWorld); hl.y = clamp(hl.y, .55, 1.38); hl.z = clamp(hl.z, -.25, .48);
    const plantIdx = side > 0 ? 0 : 1; // plant the hand on the inside of the leg swing
    for (const i of [0, 1]) {
      const s = i ? 1 : -1;
      if (plantOn && (two || i === plantIdx)) {
        const p = hl.clone(); if (two) p.x += s * .15;
        this.hold(i, p, palm(i, new V(0, -1, 0), new V(0, 0, 1)), 'flat', new V(s * .55, .25, -.75), true);
      } else {
        this.swing(i, .62 * mid, .85, .36 * mid + .18, .12);
      }
    }
  }
  /** up onto a horse or down from it. k 0..1; o: side, seat (world), yaw, base (ground under the horse), at (where she stands), stir, thrown */
  vault(k, up, o) {
    const s = o.side, f = new V(Math.sin(o.yaw), 0, Math.cos(o.yaw)), l = new V(f.z, 0, -f.x), sy = o.seat.y - o.base.y, W = (x, y, z) => o.base.clone().addScaledVector(l, x).addScaledVector(f, z).add(new V(0, y, 0)), O = this.root, near = s > 0 ? 1 : 0, far = 1 - near, face = up ? 1 - ss(.42, .84, k) : ss(.55, .95, k) * 0; O.position.copy(o.at); O.rotation.set(0, o.yaw - s * 1.15 * face, 0); O.updateMatrixWorld(true); this.begin(up ? 'up' : 'down', 'ground'); this.plant = null;
    const g = o.at.y - o.base.y, ax = o.at.clone().sub(o.base).dot(l), az = o.at.clone().sub(o.base).dot(f), st = [0, 1].map(i => { const e = i ? 1 : -1, q = o.stir ? o.stir[i].clone().addScaledVector(l, -e * .02).add(new V(0, .045, 0)).addScaledVector(f, -.115) : W(e * .335, sy - .49, .05); return [q.clone().sub(o.base).dot(l), q.y - o.base.y, q.clone().sub(o.base).dot(f)]; }), key = (t, a) => W(...keys(t, a)), yq = rot(Y, o.yaw);
    const hip = up ? key(k, [[0, ax, g + .96, az], [.15, ax - s * .02, g + .80, az], [.46, s * .40, sy - .16, .03], [.68, s * .13, sy + .26, .02], [.90, 0, sy + .10, -.02], [1, 0, sy + .10, -.02]]) : key(k, [[0, 0, sy + .10, -.02], [.24, s * .10, sy + .24, .03], [.44, s * .38, sy - .04, .03], [.68, ax - s * .04, g + .98, az], [.78, ax, g + .84, az], [1, ax, g + .96, az]]);
    this.hips.position.copy(this.own(hip)); const [hx, hz, tx] = keys(k, up ? [[0, .05, 0, .10], [.15, .30, .06, .22], [.46, .34, .34, .18], [.68, .42, .26, .12], [.90, .08, .02, .02], [1, .02, 0, 0]] : [[0, .02, 0, 0], [.24, .40, .20, .14], [.44, .26, .22, .12], [.68, .05, .04, .05], [.78, .30, 0, .12], [1, 0, 0, .01]]); this.hips.rotation.set(hx, 0, s * hz); this.torso.rotation.set(tx, 0, s * hz * -.3); this.head.rotation.set(-hx * .4 - (up ? .10 * face : 0), 0, 0);
    const bend = w => new V().copy(w).applyQuaternion(yq).applyQuaternion(inv(O.quaternion)), toe = up ? s * -1.15 * face : 0, L = (i, p, pole, pitch, yaw, tb) => this.foot(i, this.own(p), bend(pole), pitch, yaw, tb), gy = g + .0997, e = near ? 1 : -1;
    if (up) { const a = ss(.40, .60, k); L(near, key(k, [[0, ax - s * .06, gy, az + .12], [.12, ax - s * .05, gy, az + .12], [.26, ax + s * .02, (gy + st[near][1]) / 2, az + .10], [.40, ...st[near]], [1, ...st[near]]]), new V(e * lerp(.7, .55, a), .3, 1), -.10 + .5 * ss(.06, .2, k) * ss(.40, .3, k), e * .2 * ss(.4, .8, k));
      const push = ss(.14, .27, k) * (1 - ss(.27, .42, k)); L(far, key(k, [[0, ax + s * .10, gy, az - .12], [.20, ax + s * .10, gy, az - .12], [.29, ax + s * .10, gy + .13, az - .10], [.48, s * .58, sy - .44, -.44], [.66, s * .10, sy + .40, -.60], [.80, -s * .36, sy + .02, -.34], [.93, ...st[far]], [1, ...st[far]]]), new V(lerp(s * .3, -s * .8, ss(.6, .9, k)), lerp(-.1, .3, ss(.6, .9, k)), 1), push * .8 + ss(.40, .55, k) * (1 - ss(.72, .92, k)) * .9 - .10 * ss(.8, .95, k), -e * .2 * ss(.8, .95, k), push * .7); }
    else { L(far, key(k, [[0, ...st[far]], [.10, st[far][0], st[far][1] + .10, st[far][2] - .16], [.24, -s * .20, sy + .34, -.56], [.38, s * .28, sy + .06, -.56], [.56, ax - s * .13, g + .46, az - .26], [.70, ax - s * .10, gy, az - .05], [1, ax - s * .09, gy, az + .02]]), new V(lerp(-s * .8, -s * .25, ss(.1, .4, k)), .2, 1), ss(.08, .24, k) * (1 - ss(.55, .72, k)) * .8 - .10 * (1 - ss(0, .1, k)), s * .1); L(near, key(k, [[0, ...st[near]], [.36, ...st[near]], [.52, ax - s * .04, (st[near][1] + gy) / 2 + .1, az + .07], [.68, ax + s * .09, gy, az], [1, ax + s * .088, gy, az - .01]] /* each foot comes down on its own side */), new V(e * .4, .2, 1), .35 * ss(.4, .5, k) * (1 - ss(.55, .72, k)), 0); }
    // hands on the withers and the back of the saddle, then to the reins or down to her sides
    const pq = i => inv(O.quaternion).multiply(yq).multiply(palm(i, new V(0, -1, 0), new V(-s * .75, -.25, i === near ? .35 : -.1))), H = (i, x, y, z) => this.hold(i, this.own(W(x, y, z)), pq(i), 'flat', bend(new V(s * (i === near ? .3 : .6), -.3, i === near ? .8 : -1)), true); if (up ? k < .80 : k > .04 && k < .60) H(near, s * .05, sy + .13, .36); if (up ? k < .56 : k > .10 && k < .52) H(far, s * .04, sy + (up ? .13 : .13), up ? -.22 : .22); if (up ? k >= .80 : k <= .04) this.reinsAt(o, near); if (up ? k >= .56 : k <= .10) this.reinsAt(o, far); if (!up) { if (k >= .60) this.swing(near, .25 * (1 - ss(.7, 1, k)), .5 - .3 * ss(.7, 1, k), .3 - .17 * ss(.7, 1, k)); if (k >= .52) this.swing(far, .1, .5 - .3 * ss(.7, 1, k), .4 - .27 * ss(.7, 1, k)); }
    this.act += up ? (k < .56 ? 1 : k < .80 ? 2 : 3) : k <= .04 ? 1 : k <= .10 ? 2 : k < .52 ? 3 : k < .60 ? 4 : 5; this.settle = up ? .30 : .34;
  }
  reinsAt(o, i) { const s = i ? 1 : -1, f = new V(Math.sin(o.yaw), 0, Math.cos(o.yaw)), l = new V(f.z, 0, -f.x), rq = inv(this.root.quaternion).multiply(rot(Y, o.yaw)); this.hold(i, this.own(o.seat.clone().addScaledVector(l, s * .062).addScaledVector(f, .285).add(new V(0, .200, 0))), rq.clone().multiply(frame(new V(-s * .28, 1, .10), new V(-s * .26, -.30, 1))), 'rein', new V(s * .42, -.85, -.55).applyQuaternion(rq), true); }
  /** thrown from a bucking horse: 3-phase unseated arc -> ground impact sprawl/roll -> push up back to standing */
  thrown(k, o) {
    const s = o.side; const gone = this.limp ? ss(.50, .92, k) : 0; if (this.limp) { k = Math.min(k, .6999); this.limpS = s; } /* she does not get up from this one */ this.root.position.copy(o.at); this.root.rotation.set(0, o.yaw, 0); this.root.updateMatrixWorld(true);
    const phase = k < .42 ? 1 : k < .70 ? 2 : 3;
    this.begin('thrown' + phase, 'ground'); this.plant = null; this.settle = phase === 1 ? .14 : .20;
    this.frown = phase < 3 ? .9 : .4; this.smile = -.4; this.squint = phase === 2 ? .95 : .4;
    const h0 = this.own(o.seat), gy = this.lay(0, 0) * .35;
    if (k < .42) {
      // Phase 1: launched out of the saddle in a natural parabola, arms reaching reflexively to break the fall
      const u = clamp(k / .42, 0, 1), arc = 4 * u * (1 - u), su = ss(0, 1, u);
      const hx = lerp(h0.x, 0, su), hz = lerp(h0.z, -.08, su), hy = Math.max(.26, lerp(h0.y + .10, .24 + gy, u * u) + arc * .46);
      this.hips.position.set(hx, hy, hz);
      this.hips.rotation.set(lerp(.14, .88, su), -s * .34 * su, -s * lerp(.10, .96, ss(0, .9, u)));
      this.torso.rotation.set(lerp(.12, .26, su), s * .14 * su, -s * .14 * arc);
      this.head.rotation.set(lerp(-.18, -.52, su), s * .18 * su, s * .22 * arc);
      for (const i of [0, 1]) {
        const e = i ? 1 : -1, downSide = (s > 0 ? i === 1 : i === 0);
        const f = new V(e * .16, -.44 + (downSide ? -.06 : .08) * arc, -.18 + (downSide ? .14 : -.10) * su).applyQuaternion(this.hips.quaternion).add(this.hips.position);
        f.y = Math.max(.12 + this.lay(f.x, f.z), f.y);
        this.foot(i, f, new V(e * .35 + s * .25, .20, .85), .55 * (1 - .4 * u), e * .12);
        // reflexive bracing reach downward/forward towards landing spot
        const reach = new V(hx + e * .22 + s * (downSide ? .20 : .05) * su, Math.max(.12 + gy, hy - .10 - .22 * su + (downSide ? -.08 : .14) * arc), hz + .32 + (downSide ? .12 : .02) * su);
        this.hold(i, reach, palm(i, new V(-s * .25, -1, -.15), new V(0, -.1, 1)), 'flat', new V(e * .75, .25, -.55), true);
      }
    } else if (k < .70) {
      // Phase 2: ground impact, hip/shoulder sprawl and settling on the grass
      const u = ss(.42, .70, k), imp = Math.sin(clamp((k - .42) / .14, 0, 1) * Math.PI);
      this.hips.position.set(s * .06 * (1 - u), .195 + gy - imp * .025, lerp(-.08, -.04, u));
      this.hips.rotation.set(lerp(.88, 1.08, u), -s * lerp(.34, .18, u), -s * lerp(.96, .34, u));
      this.torso.rotation.set(lerp(.26, .10, u) + imp * .10, s * lerp(.14, .06, u), s * lerp(.10, .14, u));
      this.head.rotation.set(lerp(-.52, -.72, u), s * .10 * (1 - u), s * lerp(.24, .08, u));
      for (const i of [0, 1]) {
        const e = i ? 1 : -1, downSide = (s > 0 ? i === 1 : i === 0);
        const fx = e * (downSide ? .26 : .14) + s * .08 * (1 - u), fz = downSide ? -.56 : -.72;
        this.foot(i, new V(fx, .10 + this.lay(fx, fz), fz), new V(e * .55 + s * .22, .05, .35), 1.15 - (downSide ? .35 : .10), e * .24);
        const hx = e * (downSide ? .26 : .20), hz = downSide ? .42 : .50;
        this.hold(i, new V(hx, .095 + this.lay(hx, hz), hz), palm(i, new V(0, -1, -.1), new V(-e * .18, 0, 1)), 'flat', new V(e * .85, .28, -.40), true);
      }
      if (gone) { // nothing holds her up any more: the arms slide out, the cheek goes down on the grass
        this.hips.position.y -= .035 * gone; this.hips.rotation.x += .34 * gone; this.torso.rotation.set(lerp(this.torso.rotation.x, .02, gone), lerp(this.torso.rotation.y, 0, gone), lerp(this.torso.rotation.z, 0, gone)); this.head.rotation.set(lerp(this.head.rotation.x, -.08, gone), s * .95 * gone, s * .10 * gone); this.frown *= 1 - gone; this.squint = 1;
        for (const i of [0, 1]) { const e = i ? 1 : -1, up = e === s, hx = lerp(e * .22, e * (up ? .40 : .30), gone), hz = lerp(.46, up ? .66 : .06, gone); this.hold(i, new V(hx, .075 + this.lay(hx, hz), hz), palm(i, new V(0, -1, 0), new V(e * .3, 0, up ? 1 : -.4)), 'relax', new V(e, .05, up ? -.2 : .3), true); }
      }
    } else {
      // Phase 3: push off the grass with hands, step one boot under, rise smoothly to standing
      const u = ss(.70, 1, k), mid = Math.sin(u * Math.PI), handOff = ss(.78, .92, k);
      this.hips.position.set(0, lerp(.195 + gy, .968, ss(.72, .99, k)), lerp(-.04, 0, u));
      this.hips.rotation.set(lerp(1.08, .02, u) + mid * .18, -s * .18 * (1 - u), -s * .34 * (1 - u));
      this.torso.rotation.set(lerp(.10, .02, u) + mid * .32, 0, s * .14 * (1 - u));
      this.head.rotation.set(lerp(-.72, 0, u) - mid * .26, 0, 0);
      for (const i of [0, 1]) {
        const e = i ? 1 : -1, lead = (s > 0 ? i === 1 : i === 0);
        const fx = lerp(e * (lead ? .26 : .14), e * .09, u), fz = lerp(lead ? -.56 : -.72, lead ? .06 : -.06, ss(.70, .94, k));
        this.foot(i, new V(fx, .0997 + this.lay(fx, fz) + Math.sin(ss(.70, .88, k) * Math.PI) * (lead ? .06 : .03), fz), new V(e * lerp(.55, .16, u), .08, 1), lerp(.85, 0, u), e * lerp(.24, .08, u));
        if (handOff < .95) {
          const hx = lerp(e * .23, e * .19, handOff), hz = lerp(.46, .16, handOff), hy = lerp(.095 + this.lay(hx, hz), .88, handOff * handOff);
          this.hold(i, new V(hx, hy, hz), palm(i, new V(-e * .25 * handOff, -1 + .3 * handOff, 0), new V(0, 0, 1)), handOff > .6 ? 'relax' : 'flat', new V(e * .75, -.25, -.55), true);
        } else this.swing(i, .04, .22, .13);
      }
    }
  }
  /** k: 0 lying on her back, 1 sitting, 2 standing (then 0.45 m ahead of where she lay) */
  /** bag: in the sleeping bag she keeps her arms by her sides */
  wake(k, t, bag) {
    const S = (x, a = 0, b = 1) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, a = S(k), b = k - 1, mix = (l, s, u, f = S(b)) => k < 1 ? l + (s - l) * a : s + (u - s) * f, rise = b > 0 ? Math.sin(Math.min(1, b) * Math.PI) : 0;
    this.hips.position.set(0, mix(.12, .14, .968, S(b, .22)), mix(0, -.05, .45, S(b, 0, .62))); this.hips.rotation.set(mix(-1.50, -.22, 0) + rise * .55, 0, 0); this.torso.rotation.set(mix(0, .30, 0) + rise * .35 + Math.sin(t * 1.4) * .012, 0, 0); this.head.rotation.set(mix(.08, -.05, 0) - rise * .4, mix(.45, k < 1 ? 0 : Math.sin(t * 1.1) * .3 * (1 - S(b)), 0), 0);
    [-1, 1].forEach((s, i) => { this.toHips(this.legs[i], new V(s * mix(i ? .30 : .16, .15, .09), mix(.065, .10, .10), mix(i ? .66 : .835, .46, .46)), new V(s * mix(i ? 1.5 : .3, .12, .12), mix(i ? .55 : 1, 1, 0), mix(.2, .35, 1)), TH, SH, mix(-1.0, 0, 0)); /* one leg out, the other fallen to the side */ this.hips.updateMatrix(); this.torso.updateMatrix(); const h = new V(s * mix(bag ? .19 : i ? .34 : .52, .34, .21), mix(bag ? .075 : .045, .07 + rise * .35, .80), mix(bag ? -.02 : i ? -.62 : -.20, -.24, .49)).applyMatrix4(this.hips.matrix.clone().multiply(this.torso.matrix).invert()); this.ik(this.arms[i], h, new V(s * (bag && k < 1 ? .35 : .8), -.25, -.7), UA, FA); });
  }
  /** a band of real snakeskin */
  wearBand() { const m = this.bandM; m.color.set('#fff'); const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#c9a877'; x.fillRect(0, 0, 256, 32); for (let i = 0; i < 9; i++) { const X = i * 28.4 + 14; x.fillStyle = '#3a2617'; x.beginPath(); x.moveTo(X - 13, 16); x.lineTo(X, 3); x.lineTo(X + 13, 16); x.lineTo(X, 29); x.fill(); x.fillStyle = '#8a5c36'; x.beginPath(); x.moveTo(X - 6, 16); x.lineTo(X, 9); x.lineTo(X + 6, 16); x.lineTo(X, 23); x.fill(); } const g = this.bandG, P = g.attributes.position, u = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { u[i * 2] = Math.atan2(P.getZ(i), P.getX(i)) / 6.2832 + .5; u[i * 2 + 1] = (P.getY(i) - .006) / .028; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); m.map = new THREE.CanvasTexture(c); m.map.colorSpace = THREE.SRGBColorSpace; m.map.wrapS = THREE.RepeatWrapping; m.needsUpdate = true; }
  /** flowers around the hatband */
  wearCrown(geo) { if (this.crown) return; this.crown = new THREE.Group(); const c = ['#ff5d73', '#ffd7e2', '#ff9a3d', '#fff3d0']; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c[i % 4], side: THREE.DoubleSide, roughness: .7 })); m.position.set(Math.cos(a) * .098, .026, Math.sin(a) * .113); m.lookAt(m.position.x * 3, .12, m.position.z * 3); m.rotateX(Math.PI / 2); m.scale.setScalar(.36); this.crown.add(m); } this.hat.add(this.crown); }
  /** where something sits in her palm, in the world */
  hand(i, out) { return out.copy(this.G[i].p).applyMatrix4(this.root.matrixWorld); }
  /** the same with its direction: y along the handle towards the thumb, z where the knuckles point */
  gripAt(i, p, q) { p.copy(this.G[i].p).applyMatrix4(this.root.matrixWorld); if (q) this.root.getWorldQuaternion(q).multiply(this.G[i].q); return p; }
  /** hang a prop in a hand: h is the point of the prop's own y axis that lies in the palm, turn spins it round the handle */
  wear(i, o, h = 0, turn = 0, x) { this.gripAt(i, o.position, o.quaternion); if (x) o.quaternion.multiply(x); o.quaternion.multiply(rot(Y, turn)); o.position.addScaledVector(Y.clone().applyQuaternion(o.quaternion), -h); o.updateMatrixWorld(true); }
}
