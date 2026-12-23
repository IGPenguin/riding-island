import * as THREE from 'three';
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
const TH = .4255, SH = .4004, UA = .27, FA = .25, Q = THREE.Quaternion;

/** The rider: a small invisible pose rig (hips, torso, head, two-bone limbs) that the game moves, and a skinned woman who follows it. */
export class Rider {
  constructor() {
    this.root = new THREE.Group(); this.root.rotation.order = 'YXZ'; this.pos = new V(); this.yaw = 0; this.speed = 0; this.phase = 0; this.vy = 0; const G = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
    this.hips = G(this.root); this.torso = G(this.hips, 0, .061, -.002); this.head = G(this.torso, 0, .478, -.054);
    this.legs = [-1, 1].map(s => { const a = G(this.hips, s * .088, -.06, 0), b = G(a, 0, -TH, 0); b.foot = G(b, 0, -SH, 0); return { a, b }; });
    this.arms = [-1, 1].map(s => { const a = G(this.torso, s * .172, .336, -.059), b = G(a, 0, -UA, 0); return { a, b }; });
    this.chest = G(this.root); this.crownAt = G(this.root); this.chest.matrixAutoUpdate = this.crownAt.matrixAutoUpdate = false; // follow the real chest and head; clothes hang on these
    const straw = new THREE.MeshStandardMaterial({ color: '#cdaa6c', roughness: .95, side: THREE.DoubleSide }), band = new THREE.MeshStandardMaterial({ color: '#b8483c', roughness: .7, side: THREE.DoubleSide }), M = (g, m, p) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    this.hat = G(this.crownAt, 0, .163, -.002); this.hat.rotation.x = -.13; this.hat.scale.set(.93, .92, .97);
    const brim = loft([[.004, .088, .103], [.0, .12, .135], [-.010, .17, .185], [-.022, .205, .22], [-.028, .212, .227], [-.020, .204, .219], [.006, .12, .135], [.012, .088, .103]], 40, 3), bp = brim.attributes.position;
    for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), z = bp.getZ(i), r = Math.hypot(x, z); bp.setY(i, bp.getY(i) + Math.max(0, r - .1) * (.55 * (x / r) ** 2 - .28 * (z / r) ** 2) + Math.sin(r * 420) * .0006); } brim.computeVertexNormals(); M(brim, straw, this.hat);
    M(loft([[.0, .090, .105], [.04, .088, .102], [.085, .078, .092], [.108, .055, .068], [.102, .02, .03], [.100, .001, .001]], 30), straw, this.hat);
    this.bandG = loft([[.006, .0925, .1075], [.034, .0915, .1055]], 30, 2); this.bandM = band; M(this.bandG, band, this.hat);
    this.grip = 0; this.want = 0; this.blink = 3; this.tail = [0, 1].map(() => ({ p: new V(), o: new V(), on: false }));
  }
  /** put the skinned woman on the rig */
  dress(gltf) {
    const W = this.body = gltf.scene; this.root.add(W); let sk; W.traverse(m => { if (!m.isSkinnedMesh) return; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; sk = m.skeleton; const part = m.material.name; if (part === 'head') this.face = m; if (m.material.map) m.material.map.anisotropy = 4; m.material.envMapIntensity = part === 'head' || part === 'skin' ? .7 : .8; });
    W.updateMatrixWorld(true); const bones = sk.bones, name = b => b.name.replace(/_\d+$/, ''); this.N = bones.map((b, i) => { const m = sk.boneInverses[i].clone().invert(), p = new V(), q = new Q(), s = new V(); m.decompose(p, q, s); return { b, id: name(b), up: bones.indexOf(b.parent), bp: p, bq: q, lp: b.position.clone(), lq: b.quaternion.clone(), p: new V(), q: new Q(), curl: null }; }); this.J = Object.fromEntries(this.N.map(n => [n.id, n]));
    const J = this.J, basis = (d, f) => { const y = d.clone().normalize().negate(), z = f.clone().addScaledVector(y, -f.dot(y)).normalize(); return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V().crossVectors(y, z), y, z)); }; this.basis = basis;
    this.off = {}; for (const [i, S] of [[0, 'Right'], [1, 'Left']]) { // offsets from the pose rig's limb frames to the skeleton's
      const a = J[S + 'UpLeg'], b = J[S + 'Leg'], c = J[S + 'Foot'], f = new V(0, 0, 1), u = J[S + 'Arm'], e = J[S + 'ForeArm'], h = J[S + 'Hand']; const o = (n, x, y, F) => this.off[n.id] = basis(y.bp.clone().sub(x.bp), F).invert().multiply(n.bq.clone()); o(a, a, b, f); o(b, b, c, f);
      const line = h.bp.clone().sub(u.bp).normalize(), el = e.bp.clone().sub(u.bp), side = el.addScaledVector(line, -el.dot(line)).normalize(); o(u, u, e, side); o(e, e, h, side); this.len = [u.bp.distanceTo(e.bp), e.bp.distanceTo(h.bp)];
      // fingers close around the axis across the palm
      const palm = J[S + 'HandMiddle1'].bp.clone().sub(h.bp).normalize(), across = J[S + 'HandIndex1'].bp.clone().sub(J[S + 'HandPinky1'].bp).normalize(); for (const F of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']) for (const k of [1, 2, 3]) { const n = J[S + 'Hand' + F + k]; if (!n) continue; const ax = F === 'Thumb' ? palm.clone().multiplyScalar(S === 'Left' ? -1 : 1) : across.clone().multiplyScalar(S === 'Left' ? 1 : -1); n.curl = ax.applyQuaternion(n.bq.clone().invert()); n.amt = F === 'Thumb' ? [.1, .35, .5][k - 1] : [1.05, 1.35, .9][k - 1]; } J[S + 'Hand'].palm = palm.multiplyScalar(.075).applyQuaternion(h.bq.clone().invert()); }
    const m = this.face.morphTargetDictionary; this.mo = m; for (const k of ['mouthSmileLeft', 'mouthSmileRight']) this.face.morphTargetInfluences[m[k]] = .62; this.face.morphTargetInfluences[m.browInnerUp] = .25; this.follow(0);
  }
  /** copy the pose rig onto the skeleton; everything in the rider's own space */
  follow(dt) {
    if (!this.N) return; const J = this.J, I = new Q(), hq = this.hips.quaternion, tq = this.torso.quaternion, dq = this.head.quaternion, set = {}; this.root.updateMatrixWorld(true); const inv = this.root.matrixWorld.clone().invert(), at = o => new V().setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv);
    const T = k => hq.clone().multiply(I.clone().slerp(tq, k)), full = T(1); set.Hips = hq; set.Spine = T(.35); set.Spine1 = T(.7); set.Spine2 = full; set.Neck = full.clone().multiply(I.clone().slerp(dq, .4)); set.Head = full.clone().multiply(dq); for (const k in set) set[k] = set[k].clone().multiply(J[k].bq);
    for (const [i, S] of [[0, 'Right'], [1, 'Left']]) { const l = this.legs[i], a = hq.clone().multiply(l.a.quaternion), b = a.clone().multiply(l.b.quaternion); set[S + 'UpLeg'] = a.clone().multiply(this.off[S + 'UpLeg']); set[S + 'Leg'] = b.clone().multiply(this.off[S + 'Leg']); set[S + 'Foot'] = b.multiply(l.b.foot.quaternion).multiply(J[S + 'Foot'].bq); }
    this.grip += (this.want - this.grip) * (dt ? Math.min(1, dt * 9) : 1); const roll = new Q(), v = new V();
    for (const n of this.N) { const u = this.N[n.up];
      if (!u) n.p.set(0, -.06, 0).applyQuaternion(hq).add(this.hips.position); else n.p.copy(n.lp).applyQuaternion(u.q).add(u.p);
      const arm = n.id === 'RightArm' ? 0 : n.id === 'LeftArm' ? 1 : -1; if (arm >= 0) { // solve again from the real shoulder, so hands land exactly where the game put them
        const S = arm ? 'Left' : 'Right', l = this.arms[arm], elbow = at(l.b), w = l.b.localToWorld(new V(0, -FA, 0)).applyMatrix4(inv), d = w.clone().sub(n.p), [A, B] = this.len, D = Math.min(d.length(), A + B - .003); d.normalize(); const side = elbow.sub(n.p); side.addScaledVector(d, -side.dot(d)); if (side.lengthSq() < 1e-6) side.set(0, -1, 0); side.normalize(); const ca = THREE.MathUtils.clamp((A * A + D * D - B * B) / (2 * A * D), -1, 1), up = d.clone().multiplyScalar(ca).addScaledVector(side, Math.sqrt(1 - ca * ca)), lo = d.clone().multiplyScalar(D).addScaledVector(up, -A).normalize(); set[S + 'Arm'] = this.basis(up, side).multiply(this.off[S + 'Arm']); set[S + 'ForeArm'] = this.basis(lo, side).multiply(this.off[S + 'ForeArm']); }
      if (n.id === 'Tail1' || n.id === 'Tail2') this.hair(n, u, dt); else if (set[n.id]) n.q.copy(set[n.id]); else { n.q.copy(u.q).multiply(n.lq); if (n.curl) n.q.multiply(roll.setFromAxisAngle(n.curl, n.amt * (.30 + .70 * this.grip))); }
      n.b.position.copy(u ? n.lp : n.p); n.b.quaternion.copy(u ? v && u.q.clone().invert().multiply(n.q) : n.q); }
    for (const [g, n, o] of [[this.chest, J.Spine2, [0, 1.044, -.002]], [this.crownAt, J.Head, [0, 1.522, -.056]]]) { const q = n.q.clone().multiply(n.bq.clone().invert()); g.position.set(...o).sub(n.bp).applyQuaternion(q).add(n.p); g.quaternion.copy(q); g.updateMatrix(); }
    if (dt) { this.blink -= dt; const e = this.asleep ? 1 : this.blink < 0 ? Math.sin(Math.min(1, -this.blink / .16) * Math.PI) : 0; if (this.blink < -.16) this.blink = 1.5 + Math.random() * 4; const f = this.face.morphTargetInfluences; f[this.mo.eyeBlinkLeft] = f[this.mo.eyeBlinkRight] = e; }
    this.root.updateMatrixWorld(true);
  }
  /** in a sleeping bag the legs are under the cover */
  tuck(on) { this.body?.traverse(m => { if (['breeches', 'boots'].includes(m.material?.name)) m.visible = !on; }); }
  /** the ponytail: two weights on strings, moved by the ride and the wind */
  hair(n, u, dt) {
    const i = n.id === 'Tail1' ? 0 : 1, T = this.tail[i], L = i ? .13 : .134, rest = new V(0, -.94, i ? -.18 : -.34).normalize(), M = this.root.matrixWorld, a = n.p.clone().applyMatrix4(M), hq = this.J.Head.q.clone().multiply(this.J.Head.bq.clone().invert()), want = rest.clone().applyQuaternion(hq).transformDirection(M).multiplyScalar(L).add(a);
    if (!T.on || T.p.distanceTo(a) > 1) { T.p.copy(want); T.o.copy(want); T.on = true; } else if (dt) { const h = Math.min(dt, .033), w = this.air || new V(), v = T.p.clone().sub(T.o).multiplyScalar(.90); T.o.copy(T.p); T.p.add(v).add(new V(w.x, -9.8, w.z).multiplyScalar(h * h)).lerp(want, 1 - Math.exp(-h * 5)); }
    const back = new V(0, 0, 1).applyQuaternion(hq).transformDirection(M), k = T.p.clone().sub(a).dot(back); if (k > -.035) T.p.addScaledVector(back, -.035 - k); T.p.sub(a).setLength(L).add(a); // never through the neck
    const d = T.p.clone().sub(a).transformDirection(M.clone().invert()), from = rest.applyQuaternion(hq); n.q.copy(new Q().setFromUnitVectors(from, d).multiply(hq)).multiply(n.bq);
  }
  wearPoncho() { if (this.poncho) return; const g = loft([[.43, .085, .070, -.004], [.40, .165, .095, -.004], [.34, .215, .135, .004], [.22, .245, .175, .012], [.10, .262, .195, .014]], 28); const c = new Float32Array(g.attributes.position.count * 3), a = new THREE.Color('#a4623a'), b = new THREE.Color('#ead7b0'), k = new THREE.Color(); for (let i = 0; i < c.length / 3; i++) { const y = g.attributes.position.getY(i); k.copy(Math.abs(y - .17) < .022 || Math.abs(y - .28) < .014 ? b : a); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.poncho = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: THREE.DoubleSide })); this.poncho.castShadow = this.poncho.receiveShadow = true; this.poncho.position.set(0, -.022, -.050); this.poncho.scale.set(1.04, 1, 1.04); this.chest.add(this.poncho); }
  ik(l, target, pole, L1, L2) { // target & pole in the limb parent's space
    const o = l.a.position, d = target.clone().sub(o); let len = d.length(); const D = Math.min(len, L1 + L2 - .002); d.normalize();
    const ca = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), A = Math.acos(Math.max(-1, Math.min(1, ca)));
    const side = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), k = d.clone().multiplyScalar(Math.cos(A)).addScaledVector(side, Math.sin(A)).normalize();
    const basis = (dir, fwd) => { const y = dir.clone().negate(), z = fwd.clone().addScaledVector(y, -fwd.dot(y)).normalize(), x = new V().crossVectors(y, z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
    const q1 = basis(k, side); l.a.quaternion.copy(q1);
    const s = d.clone().multiplyScalar(D).addScaledVector(k, -L1).normalize(); l.b.quaternion.copy(q1.clone().invert().multiply(basis(s, side)));
  }
  /** seated pose. lean: 0 upright .. 1 forward seat; post: rise at the trot; steer: -1..1 */
  ride({ lean, post, steer, t, sway }) {
    this.hips.position.set(0, .10 + post + lean * .055, -.02 + lean * .03); this.hips.rotation.set(lean * .26, 0, sway * .5);
    this.torso.rotation.set(lean * .42 - .02 + Math.sin(t * 1.6) * .008, steer * .10, -sway * .3); this.head.rotation.set(-lean * .55 + .03, steer * .35, 0);
    [-1, 1].forEach((s, i) => { this.toHips(this.legs[i], new V(s * .345, -.490, .070), new V(s * .55, .25, 1), TH, SH, .15); });
    const hz = .40 + lean * .10;
    [-1, 1].forEach((s, i) => { const h = new V(s * .075 + steer * .05, .36 + lean * .02, hz); this.hips.updateMatrix(); this.torso.updateMatrix(); h.applyMatrix4(this.hips.matrix.clone().multiply(this.torso.matrix).invert()); this.ik(this.arms[i], h, new V(s * .6, -.7, -.5), UA, FA); });
  }
  toHips(l, p, pole, a, b, toe) { this.hips.updateMatrix(); const inv = this.hips.matrix.clone().invert(); this.ik(l, p.applyMatrix4(inv), pole.transformDirection(inv), a, b); l.b.foot.rotation.set(0, 0, 0); const q = new THREE.Quaternion().multiplyQuaternions(this.hips.quaternion, l.a.quaternion).multiply(l.b.quaternion).invert(); l.b.foot.quaternion.copy(q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(toe, 0, 0)))); }
  /** walking / running; root at ground level */
  walk(dt, v, t, whistle = 0) {
    const run = Math.min(1, Math.max(0, (v - 1.8) / 2.4)), m = Math.min(1, v / .7), stride = 1.25 + run * 1.15; this.phase = (this.phase + v / stride * dt) % 1;
    const ph = this.phase * Math.PI * 2;
    this.hips.position.set(0, .968 - m * .02 - run * .045 + Math.cos(ph * 2) * (.014 + run * .028) * m + (1 - m) * .012, 0); this.hips.rotation.set(run * .10 * m, Math.sin(ph) * .10 * m, 0);
    this.torso.rotation.set(run * .10 * m + Math.sin(t * 1.5) * .010, -Math.sin(ph) * .20 * m, 0); this.head.rotation.set(-run * .12 * m, Math.sin(ph) * .08 * m + (1 - m) * Math.sin(t * .4) * .25, 0);
    [-1, 1].forEach((s, i) => {
      const p = ph + (i ? Math.PI : 0), c = Math.cos(p), lift = Math.max(0, -Math.sin(p)); // foot sweeps back on the ground, lifts coming forward
      const f = new V(s * .075, .10 + lift * (.10 + run * .22) * m, c * (.29 + run * .17) * m + .01); this.toHips(this.legs[i], f, new V(s * .10, 0, 1), TH, SH, lift * .55 * m - Math.max(0, c) * .2 * m);
      const sw = -c * (.17 + run * .12) * m, wh = i === 1 ? whistle : 0; const h = new V(s * (.262 - run * .055), -.115 + run * .265 + Math.abs(sw) * .12, .02 + sw + run * .12).lerp(new V(.03, .55, .125), wh); this.ik(this.arms[i], h, new V(s * .4, -.25 - wh, -1), UA, FA);
    });
  }
  /** k: 0 lying on her back, 1 sitting, 2 standing (then 0.45 m ahead of where she lay) */
  wake(k, t) {
    const S = (x, a = 0, b = 1) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, a = S(k), b = k - 1, mix = (l, s, u, f = S(b)) => k < 1 ? l + (s - l) * a : s + (u - s) * f, rise = b > 0 ? Math.sin(Math.min(1, b) * Math.PI) : 0;
    this.hips.position.set(0, mix(.12, .14, .968, S(b, .22)), mix(0, -.05, .45, S(b, 0, .62))); this.hips.rotation.set(mix(-1.50, -.22, 0) + rise * .55, 0, 0); this.torso.rotation.set(mix(0, .30, 0) + rise * .35 + Math.sin(t * 1.4) * .012, 0, 0); this.head.rotation.set(mix(.08, -.05, 0) - rise * .4, mix(.45, k < 1 ? 0 : Math.sin(t * 1.1) * .3 * (1 - S(b)), 0), 0);
    [-1, 1].forEach((s, i) => { this.toHips(this.legs[i], new V(s * mix(.13, .15, .09), mix(.09, .10, .10), mix(.86 - i * .10, .46, .46)), new V(s * .12, mix(1, 1, 0), mix(.2, .35, 1)), TH, SH, mix(-1.15, 0, 0)); this.hips.updateMatrix(); this.torso.updateMatrix(); const h = new V(s * mix(.40, .34, .21), mix(.07, .07 + rise * .35, .80), mix(-.22, -.24, .49)).applyMatrix4(this.hips.matrix.clone().multiply(this.torso.matrix).invert()); this.ik(this.arms[i], h, new V(s * .8, -.25, -.7), UA, FA); });
  }
  /** a band of real snakeskin */
  wearBand() { const m = this.bandM; m.color.set('#fff'); const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#c9a877'; x.fillRect(0, 0, 256, 32); for (let i = 0; i < 9; i++) { const X = i * 28.4 + 14; x.fillStyle = '#3a2617'; x.beginPath(); x.moveTo(X - 13, 16); x.lineTo(X, 3); x.lineTo(X + 13, 16); x.lineTo(X, 29); x.fill(); x.fillStyle = '#8a5c36'; x.beginPath(); x.moveTo(X - 6, 16); x.lineTo(X, 9); x.lineTo(X + 6, 16); x.lineTo(X, 23); x.fill(); } const g = this.bandG, P = g.attributes.position, u = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { u[i * 2] = Math.atan2(P.getZ(i), P.getX(i)) / 6.2832 + .5; u[i * 2 + 1] = (P.getY(i) - .006) / .028; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); m.map = new THREE.CanvasTexture(c); m.map.colorSpace = THREE.SRGBColorSpace; m.map.wrapS = THREE.RepeatWrapping; m.needsUpdate = true; }
  /** flowers around the hatband */
  wearCrown(geo) { if (this.crown) return; this.crown = new THREE.Group(); const c = ['#ff5d73', '#ffd7e2', '#ff9a3d', '#fff3d0']; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c[i % 4], side: THREE.DoubleSide, roughness: .7 })); m.position.set(Math.cos(a) * .098, .026, Math.sin(a) * .113); m.lookAt(m.position.x * 3, .12, m.position.z * 3); m.rotateX(Math.PI / 2); m.scale.setScalar(.36); this.crown.add(m); } this.hat.add(this.crown); }
  /** where a rope or a rein sits in her hand */
  hand(i, out) { const n = this.J?.[i ? 'LeftHand' : 'RightHand']; return n ? out.copy(n.palm).applyQuaternion(n.q).add(n.p).applyMatrix4(this.root.matrixWorld) : out.set(0, -.27, .01).applyMatrix4(this.arms[i].b.matrixWorld); }
}
