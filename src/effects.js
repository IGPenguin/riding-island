import * as THREE from 'three';
import { sky } from './island.js';
const V = THREE.Vector3;

export class Particles {
  constructor(n = 1300) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n); this.life = new Float32Array(n); this.max = new Float32Array(n).fill(1); this.g = new Float32Array(n); this.grow = new Float32Array(n); this.a = new Float32Array(n);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('size', new THREE.BufferAttribute(this.s, 1)); this.geo = g;
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uAmb: sky.uAmb }, vertexShader: 'attribute vec4 col;attribute float size;varying vec4 vC;void main(){vC=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=size*projectionMatrix[1][1]*600./max(.5,-m.z);}', fragmentShader: 'uniform float uAmb;varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.25,d)*vC.a;if(a<.01)discard;gl_FragColor=vec4(vC.r>1.5?vC.rgb:vC.rgb*uAmb,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); this.points.frustumCulled = false; this.points.renderOrder = 5;
  }
  emit(x, y, z, vx, vy, vz, size, life, col, alpha, grav, grow = 0) { const i = this.i = (this.i + 1) % this.n; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.c.set([...col, alpha], i * 4); this.s[i] = size; this.life[i] = this.max[i] = life; this.g[i] = grav; this.grow[i] = grow; this.a[i] = alpha; }
  splash(x, y, z, d, v, k) { const n = Math.min(12, 3 + v * 1.1 * k + 2) | 0, r = () => Math.random() - .5; for (let i = 0; i < n; i++) this.emit(x + r() * .25, y + .02, z + r() * .25, d.x * v * .35 + r() * (1 + v * .3), (.8 + Math.random() * (1 + v * .26)) * (.5 + k * .6), d.z * v * .35 + r() * (1 + v * .3), .018 + Math.random() * .035, .45 + Math.random() * .4, [.95, .98, 1], .85, 9); this.emit(x, y + .05, z, 0, .35, 0, .12 + v * .012, .4, [.92, .97, 1], .28, 0, .5); }
  sand(x, y, z, d, v) { const r = () => Math.random() - .5; for (let i = 0; i < 4 + v * .4; i++) this.emit(x + r() * .15, y + .03, z + r() * .15, -d.x * v * .12 + r() * 1.1, .7 + Math.random() * v * .16, -d.z * v * .12 + r() * 1.1, .012 + Math.random() * .02, .5, [.70, .56, .37], .9, 9); this.emit(x, y + .08, z, r() * .3, .25, r() * .3, .10, .8, [.80, .68, .48], .16 + Math.min(.12, v * .012), -.1, .45); }
  /** dry ground: a puff that hangs in the air behind the horse */
  dust(x, y, z, d, v) { const r = () => Math.random() - .5; for (let i = 0; i < (v > 6 ? 2 : 1); i++) this.emit(x + r() * .3, y + .10, z + r() * .3, -d.x * v * .05 + r() * .5, .28 + Math.random() * .35, -d.z * v * .05 + r() * .5, .16, 1.5 + Math.random() * .9, [.78, .64, .46], Math.min(.20, .05 + v * .014), -.02, .62 + v * .05); }
  drift(x, y, z, w) { this.emit(x, y + .04, z, w.x * 3.4, .04, w.z * 3.4, .16, 1.3, [.88, .77, .58], .13, 0, .35); }
  burst(x, y, z, n, gold) { const r = () => Math.random() - .5; for (let i = 0; i < n; i++) gold ? this.emit(x, y + .2, z, r() * 2.4, 1 + Math.random() * 2, r() * 2.4, .03, 1, [1, .85, .5], 1, 3) : this.emit(x + r(), y, z + r(), r() * 4.5, 1.5 + Math.random() * 3.2, r() * 4.5, .03 + Math.random() * .05, .8, [.95, .98, 1], .8, 9); }
  update(dt, w) { for (let i = 0; i < this.n; i++) { if (this.life[i] <= 0) { this.s[i] = 0; continue; } this.life[i] -= dt; const k = i * 3, light = this.g[i] < 1 ? 1.4 : .25; this.v[k + 1] -= this.g[i] * dt; this.v[k] += w.x * light * dt; this.v[k + 2] += w.z * light * dt; this.p[k] += this.v[k] * dt; this.p[k + 1] += this.v[k + 1] * dt; this.p[k + 2] += this.v[k + 2] * dt; this.s[i] += this.grow[i] * dt; this.c[i * 4 + 3] = this.a[i] * Math.max(0, Math.min(1, this.life[i] / this.max[i] * 1.6)); } for (const a of ['position', 'col', 'size']) this.geo.attributes[a].needsUpdate = true; }
}

/** hoofprints in the sand; the surf washes away the ones it reaches */
export class Prints {
  constructor(n = 260) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.strokeStyle = 'rgba(40,26,14,.95)'; x.lineWidth = 10; x.lineCap = 'round'; x.filter = 'blur(1.5px)'; x.beginPath(); x.arc(32, 30, 18, Math.PI * .72, Math.PI * 2.28); x.stroke(); x.fillStyle = 'rgba(40,26,14,.35)'; x.beginPath(); x.arc(32, 31, 17, 0, 7); x.fill();
    const g = new THREE.PlaneGeometry(.21, .21).rotateX(-Math.PI / 2); this.life = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('life', this.life); const tex = new THREE.CanvasTexture(c);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { m: { value: tex } }, vertexShader: 'attribute float life;varying float vL;varying vec2 vU;void main(){vL=life;vU=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D m;varying float vL;varying vec2 vU;void main(){vec4 c=texture2D(m,vU);gl_FragColor=vec4(vec3(.09,.06,.035),c.a*.62*min(1.,vL));}' });
    this.mesh = new THREE.InstancedMesh(g, m, n); this.mesh.frustumCulled = false; this.mesh.renderOrder = 0; this.n = n; this.i = 0; this.wet = new Uint8Array(n); this.o = new THREE.Object3D(); for (let i = 0; i < n; i++) this.mesh.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0));
  }
  add(x, y, z, yaw, wet, s = 1) { const i = this.i = (this.i + 1) % this.n; this.o.position.set(x, y + .012, z); this.o.rotation.set(0, yaw, 0); this.o.scale.setScalar(s); this.o.updateMatrix(); this.mesh.setMatrixAt(i, this.o.matrix); this.mesh.instanceMatrix.needsUpdate = true; this.life.array[i] = wet ? 1.6 : 9; this.wet[i] = wet; }
  update(dt) { const a = this.life.array; for (let i = 0; i < this.n; i++) if (a[i] > 0) a[i] = Math.max(0, a[i] - dt * (this.wet[i] ? .28 : .35)); this.life.needsUpdate = true; }
}

/** things that float: buoyancy, drag, wave slope, wind and being kicked about */
export class Floaties {
  constructor(shoreR, height) {
    this.group = new THREE.Group(); this.list = []; const c = document.createElement('canvas'); c.width = 256; c.height = 8; const x = c.getContext('2d'); ['#f4f1ea', '#e8574a', '#f4f1ea', '#f2b63c', '#f4f1ea', '#2c8fa8'].forEach((k, i) => { x.fillStyle = k; x.fillRect(i * 256 / 6, 0, 43, 8); }); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const add = (geo, mat, r, dens, wind, a, off) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; const R = shoreR(a) + off; m.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); m.position.y = Math.max(0, height(m.position.x, m.position.z)) + r; this.group.add(m); this.list.push({ m, r, dens, wind, v: new V() }); };
    add(new THREE.SphereGeometry(.34, 28, 18), new THREE.MeshStandardMaterial({ map: tx, roughness: .35 }), .34, .10, .5, .16, -5); const nut = new THREE.IcosahedronGeometry(.13, 2).scale(1, 1.2, 1), nm = new THREE.MeshStandardMaterial({ color: '#6b4826', roughness: .85 }); for (let i = 0; i < 9; i++) add(nut, nm, .13, .6, .04, i * .7 + .3, -3 + (i * 7 % 11)); const lg = new THREE.CylinderGeometry(.13, .16, 2.1, 9).rotateZ(Math.PI / 2), lm = new THREE.MeshStandardMaterial({ color: '#8a7357', roughness: .9 }); for (let i = 0; i < 4; i++) add(lg, lm, .15, .62, .02, i * 1.6 + .5, 9 + i * 3);
  }
  update(dt, t, surf, windAt, wv, herd, rider, fx, sound) {
    const wl = Math.hypot(wv.x, wv.z) || 1;
    for (const f of this.list) {
      const p = f.m.position, { water, h } = surf(p.x, p.z), sub = Math.max(0, Math.min(1, (water - (p.y - f.r)) / (2 * f.r))); f.v.y -= 9.8 * dt;
      if (sub > 0) { const e = .5, wx = surf(p.x + e, p.z).water, wz = surf(p.x, p.z + e).water; f.v.y += 9.8 * sub / f.dens * dt * Math.min(1, .55 + f.dens); const g = 9.8 * sub; if (wx > -9) f.v.x -= (wx - water) / e * g * dt; if (wz > -9) f.v.z -= (wz - water) / e * g * dt; const k = 1 - Math.min(1, sub * 1.9 * dt); f.v.multiplyScalar(k); f.v.y *= 1 - Math.min(1, sub * 4 * dt); const r = Math.hypot(p.x, p.z), drift = Math.max(0, water + .1) * .9; f.v.x -= p.x / r * drift * dt; f.v.z -= p.z / r * drift * dt; }
      const w = windAt(p.x, p.z, t); f.v.x += wv.x / wl * w * f.wind * dt * 2; f.v.z += wv.z / wl * w * f.wind * dt * 2; f.v.multiplyScalar(1 - f.wind * .25 * dt);
      p.addScaledVector(f.v, dt); const gy = height_(surf, p) + f.r; if (p.y < gy) { p.y = gy; if (f.v.y < 0) f.v.y *= f.wind > .2 ? -.62 : -.25; if (Math.abs(f.v.y) < .3) f.v.y = 0; const gx = height_(surf, { x: p.x + .4, z: p.z }) - h, gz = height_(surf, { x: p.x, z: p.z + .4 }) - h; f.v.x -= gx * 9 * dt; f.v.z -= gz * 9 * dt; const fr = 1 - Math.min(1, 1.3 * dt); f.v.x *= fr; f.v.z *= fr; }
      const kick = (q, yaw, v, rad) => { const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 1; if (d < rad + f.r && p.y < q.y + 1.4) { const k = (1.2 + v * .95) * (f.wind > .2 ? 1 : .6); p.x += dx / d * (rad + f.r - d); p.z += dz / d * (rad + f.r - d); if (v > .5) { f.v.x += dx / d * k; f.v.z += dz / d * k; f.v.y += k * .55; sound.burst(220, .12, .2); } } };
      for (const H of herd) { if (Math.abs(H.pos.x - p.x) > 3 || Math.abs(H.pos.z - p.z) > 3) continue; for (const o of [.7, -.5]) kick({ x: H.pos.x + Math.sin(H.yaw) * o, y: H.pos.y, z: H.pos.z + Math.cos(H.yaw) * o }, H.yaw, H.speed, .4); } kick(rider.pos, rider.yaw, rider.speed, .24);
      const s = Math.hypot(f.v.x, f.v.z); if (s > .02) { f.m.rotateOnWorldAxis(new V(f.v.z / s, 0, -f.v.x / s), s * dt / f.r * (sub > .2 ? .15 : 1) * (f.r === .15 ? .3 : 1)); }
    }
  }
}
const height_ = (surf, p) => surf(p.x, p.z).h;

export class Rope {
  constructor() {
    this.N = 36; this.M = 44; this.group = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: '#d2b27c', roughness: .9, side: THREE.DoubleSide }); this.a = this.tube(this.N, mat); this.b = this.tube(this.M, mat); this.c = this.tube(14, mat); this.group.add(this.a.mesh, this.b.mesh, this.c.mesh); this.hide();
  }
  tube(n, mat) { const g = new THREE.BufferGeometry(), I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 12), 3)); for (let k = 0; k < n; k++) for (let c = 0; c < 4; c++) { const a = k * 4 + c, b = k * 4 + (c + 1) % 4; I.push(a, b, a + 4, b, b + 4, a + 4); } g.setIndex(I); const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = true; return { mesh, n, g }; }
  set(T, f) { const a = T.g.attributes.position, p = new V(), q = new V(), d = new V(), s = new V(), u = new V(); for (let k = 0; k <= T.n; k++) { f(k / T.n, p); f(k / T.n + .01, q); d.copy(q).sub(p).normalize(); s.set(-d.z, 0, d.x); if (s.lengthSq() < .001) s.set(1, 0, 0); s.normalize(); u.crossVectors(d, s); for (let c = 0; c < 4; c++) { const x = (c === 0 || c === 3 ? 1 : -1) * .011, y = (c < 2 ? 1 : -1) * .011; a.setXYZ(k * 4 + c, p.x + s.x * x + u.x * y, p.y + s.y * x + u.y * y, p.z + s.z * x + u.z * y); } } a.needsUpdate = true; T.g.computeVertexNormals(); T.mesh.visible = true; }
  hide() { this.a.mesh.visible = this.b.mesh.visible = this.c.mesh.visible = false; }
  /** the part between her two hands */
  tail(A, B, sag) { if (!B) { this.c.mesh.visible = false; return; } this.set(this.c, (t, o) => { const k = Math.sin(t * Math.PI); o.lerpVectors(A, B, t); o.y -= k * sag; if (B.push) o.addScaledVector(B.push, k); }); }
  line(A, B, sag) { this.set(this.a, (t, o) => { o.lerpVectors(A, B, t); o.y -= Math.sin(t * Math.PI) * sag; }); }
  swing(c, hand, t, coil) { this.tail(hand, coil, .16); const w = t * 14, R = .42 + Math.min(.38, t * .45); this.set(this.b, (k, o) => o.set(c.x + Math.cos(w + k * 6.283) * R + Math.cos(w) * .2, c.y + Math.sin(k * 6.283 + w) * .10, c.z + Math.sin(w + k * 6.283) * R + Math.sin(w) * .2)); this.line(hand, new V(c.x + Math.cos(w) * (.2 - R), c.y, c.z + Math.sin(w) * (.2 - R)), -.04); }
  loop(hand, p, R, t, coil) { this.tail(hand, coil, .20); this.set(this.b, (k, o) => o.set(p.x + Math.cos(k * 6.283 + t * 9) * R, p.y + Math.sin(k * 6.283 + t * 5) * .12, p.z + Math.sin(k * 6.283 + t * 9) * R)); this.line(hand, p, .25); }
  taut(hand, n, sag, yaw, k0 = 1, rear) { this.tail(hand, rear, .004); const f = new V(Math.sin(yaw), 0, Math.cos(yaw)), s = new V(f.z, 0, -f.x); this.set(this.b, (k, o) => { const a = k * 6.283; o.copy(n).addScaledVector(s, Math.cos(a) * .20 * k0); o.y += Math.sin(a) * .29 * k0; o.addScaledVector(f, Math.sin(a) * -.20 * k0); }); this.line(hand, new V(n.x, n.y - .27 * k0, n.z).addScaledVector(f, .16 * k0), sag); }
}

/** a soft dark patch where something touches the ground, so nothing looks pasted on under cloud or in the shade */
export class Contact {
  constructor(n = 64) {
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.n = n; this.i = 0; this.o = new THREE.Object3D(); this.up = new V(0, 1, 0); this.q = new THREE.Quaternion();
    this.mesh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){float d=length(v)*2.;gl_FragColor=vec4(.02,.015,.01,.50*pow(max(0.,1.-d),1.6));}' }), n); this.mesh.frustumCulled = false; this.mesh.renderOrder = 0;
  }
  begin() { this.i = 0; }
  put(x, z, h, yaw, w, l) { if (this.i >= this.n) return; const e = .6, o = this.o, N = new V(h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)).normalize(); o.position.set(x, h(x, z) + .02, z); o.quaternion.setFromUnitVectors(this.up, N).multiply(this.q.setFromAxisAngle(this.up, yaw)); o.scale.set(w, 1, l); o.updateMatrix(); this.mesh.setMatrixAt(this.i++, o.matrix); }
  end() { this.mesh.count = this.i; this.mesh.instanceMatrix.needsUpdate = true; }
}
