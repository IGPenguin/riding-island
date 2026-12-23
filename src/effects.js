import * as THREE from 'three';
import { sky } from './island.js';
import { wind } from './world.js';
const V = THREE.Vector3;

/** a billow of dust or spray: soft lumps, thin at the edge */
const puffTex = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.globalCompositeOperation = 'lighter'; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 40, R = 8 + r() * 20, X = 64 + Math.cos(a) * d, Y = 64 + Math.sin(a) * d, g = x.createRadialGradient(X, Y, 0, X, Y, R), k = .10 + r() * .16; g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(.5, `rgba(255,255,255,${k * .55})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return new THREE.CanvasTexture(c); };
export class Particles {
  constructor(n = 1700) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n); this.life = new Float32Array(n); this.max = new Float32Array(n).fill(1); this.g = new Float32Array(n); this.grow = new Float32Array(n); this.a = new Float32Array(n);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('size', new THREE.BufferAttribute(this.s, 1)); this.geo = g;
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uAmb: sky.uAmb, uHor: sky.uHor, uSunC: sky.uSunC, uNight: sky.uNight, uPuff: { value: puffTex() } }, vertexShader: 'attribute vec4 col;attribute float size;varying vec4 vC;varying vec3 vK;void main(){vC=col;float h=fract(float(gl_VertexID)*.61803);vK=vec3(cos(h*6.283),sin(h*6.283),smoothstep(.07,.14,size)+floor(h*7.)*2.);vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=size*projectionMatrix[1][1]*600./max(.5,-m.z);}', fragmentShader: 'uniform float uAmb,uNight;uniform vec3 uHor,uSunC;uniform sampler2D uPuff;varying vec4 vC;varying vec3 vK;void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.,big=mod(vK.z,2.);float a=smoothstep(1.,.25,d);if(big>.01){q=mat2(vK.x,vK.y,-vK.y,vK.x)*q;a=mix(a,texture2D(uPuff,q+.5).r*smoothstep(1.,.8,d),min(big,1.));}a*=vC.a;if(a<.01)discard;gl_FragColor=vec4(vC.r>1.5?vC.rgb:vC.rgb*mix(vec3(uAmb),uHor*.62+uSunC*.50,.75-.25*uNight),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); this.points.frustumCulled = false; this.points.renderOrder = 5;
  }
  emit(x, y, z, vx, vy, vz, size, life, col, alpha, grav, grow = 0) { const i = this.i = (this.i + 1) % this.n; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.c.set([...col, alpha], i * 4); this.s[i] = size; this.life[i] = this.max[i] = life; this.g[i] = grav; this.grow[i] = grow; this.a[i] = alpha; }
  /** a hoof or a boot in water: a crown of drops, some thrown ahead, and a little mist */
  splash(x, y, z, d, v, k) { const n = Math.min(34, 9 + v * 2.4 * k) | 0, r = () => Math.random() - .5, up = (.7 + v * .24) * (.45 + k * .65); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, o = .35 + Math.random() * (.8 + v * .16), f = Math.random() < .4 ? v * .42 : v * .12; this.emit(x + Math.cos(a) * .10, y + .02, z + Math.sin(a) * .10, d.x * f + Math.cos(a) * o, up * (.55 + Math.random() * .9), d.z * f + Math.sin(a) * o, .014 + Math.random() ** 2 * .055, .5 + Math.random() * .5, [.93, .97, 1], .85, 9); } for (let i = 0; i < 1 + (v > 5) * 2; i++) this.emit(x + r() * .2, y + .10, z + r() * .2, d.x * v * .10 + r() * .6, .5 + Math.random() * .5, d.z * v * .10 + r() * .6, .16 + v * .016, .6, [.94, .98, 1], .34 + Math.min(.30, v * .034), 1.6, .95); }
  sand(x, y, z, d, v) { const r = () => Math.random() - .5; for (let i = 0; i < 5 + v * .8; i++) this.emit(x + r() * .15, y + .03, z + r() * .15, -d.x * v * (.05 + Math.random() * .16) + r() * 1.2, .6 + Math.random() * v * .20, -d.z * v * (.05 + Math.random() * .16) + r() * 1.2, .008 + Math.random() * .018, .55, [.70, .56, .37], .9, 9); for (let i = 0; i < (v > 6 ? 2 : 1); i++) this.emit(x + r() * .2, y + .10, z + r() * .2, -d.x * v * .04 + r() * .4, .30, -d.z * v * .04 + r() * .4, .16, 1.0, [.93, .82, .62], .16 + Math.min(.34, v * .032), -.1, .70); }
  /** turf: torn grass and dark clods, thrown back */
  turf(x, y, z, d, v) { const r = () => Math.random() - .5; for (let i = 0; i < 4 + v * .5; i++) { const g = Math.random() < .5, k = .7 + Math.random() * .6; this.emit(x + r() * .16, y + .05, z + r() * .16, -d.x * v * (.05 + Math.random() * .16) + r() * 1.1, .8 + Math.random() * v * .22, -d.z * v * (.05 + Math.random() * .16) + r() * 1.1, .009 + Math.random() * .016, .6, g ? [.30 * k, .34 * k, .10 * k] : [.20 * k, .135 * k, .075 * k], 1, 10); } }
  /** dry ground: a cloud that hangs in the air behind the horse */
  dust(x, y, z, d, v) { const r = () => Math.random() - .5; for (let i = 0; i < (v > 8 ? 3 : v > 4 ? 2 : 1); i++) { const k = .92 + r() * .16; this.emit(x + r() * .35, y + .12, z + r() * .35, -d.x * v * .06 + r() * .6, .30 + Math.random() * .45, -d.z * v * .06 + r() * .6, .17, 1.7 + Math.random() * 1.3, [.93 * k, .81 * k, .62 * k], Math.min(.62, .12 + v * .048), -.03, .70 + v * .09); } }
  drift(x, y, z, w) { this.emit(x, y + .04, z, w.x * 3.4, .04, w.z * 3.4, .16, 1.3, [.88, .77, .58], .13, 0, .35); }
  burst(x, y, z, n, gold) { const r = () => Math.random() - .5; for (let i = 0; i < n; i++) gold ? this.emit(x, y + .2, z, r() * 2.4, 1 + Math.random() * 2, r() * 2.4, .03, 1, [1, .85, .5], 1, 3) : this.emit(x + r(), y, z + r(), r() * 4.5, 1.5 + Math.random() * 3.2, r() * 4.5, .03 + Math.random() * .05, .8, [.95, .98, 1], .8, 9); }
  update(dt, w) { for (let i = 0; i < this.n; i++) { if (this.life[i] <= 0) { this.s[i] = 0; continue; } this.life[i] -= dt; const k = i * 3, light = this.g[i] < 1 ? 1.4 : .25; this.v[k + 1] -= this.g[i] * dt; this.v[k] += w.x * light * dt; this.v[k + 2] += w.z * light * dt; this.p[k] += this.v[k] * dt; this.p[k + 1] += this.v[k + 1] * dt; this.p[k + 2] += this.v[k + 2] * dt; this.s[i] += this.grow[i] * dt; this.c[i * 4 + 3] = this.a[i] * Math.max(0, Math.min(1, this.life[i] / this.max[i] * 1.6)); } for (const a of ['position', 'col', 'size']) this.geo.attributes[a].needsUpdate = true; }
}

/** rings that spread where something touches the water; they ride on its surface */
export class Rings {
  constructor(n = 48) {
    const g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); this.k = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); g.setAttribute('ring', this.k);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uAmb: sky.uAmb, uHor: sky.uHor }, vertexShader: 'attribute vec2 ring;varying vec2 vR,vU;void main(){vR=ring;vU=position.xz;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uAmb;uniform vec3 uHor;varying vec2 vR,vU;void main(){float d=length(vU),t=vR.x;if(t>=1.||d>1.)discard;float r=.18+.78*sqrt(t),w=.035+.05*t;float a=exp(-pow((d-r)/w,2.))+.55*exp(-pow((d-r*.62)/w,2.))+.3*exp(-pow((d-r*.34)/w,2.));a*=(1.-t)*(1.-t)*vR.y;if(a<.01)discard;gl_FragColor=vec4(mix(uHor,vec3(1.),.55)*uAmb,a*.55);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    this.mesh = new THREE.InstancedMesh(g, m, n); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.n = n; this.i = 0; this.q = Array.from({ length: n }, () => ({ t: 9, x: 0, z: 0, s: 1, l: 1 })); this.M = new THREE.Matrix4(); for (let i = 0; i < n; i++) this.mesh.setMatrixAt(i, this.M.makeScale(0, 0, 0));
  }
  add(x, z, s = .5, k = 1, life = 1.3) { this.i = (this.i + 1) % this.n; Object.assign(this.q[this.i], { t: 0, x, z, s, k, l: life }); }
  update(dt, level) { let any = false; this.q.forEach((q, i) => { if (q.t >= 9) return; any = true; q.t += dt; const u = q.t / q.l; if (u >= 1) { q.t = 9; this.k.setXY(i, 1, 0); this.mesh.setMatrixAt(i, this.M.makeScale(0, 0, 0)); return; } this.k.setXY(i, u, q.k); this.mesh.setMatrixAt(i, this.M.makeScale(q.s, 1, q.s).setPosition(q.x, level(q.x, q.z).water + .025, q.z)); }); this.mesh.visible = any; if (any) this.k.needsUpdate = this.mesh.instanceMatrix.needsUpdate = true; }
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

/** Rain in three depths: real streaks around the camera, long and soft up close and fine further off, that slant with the wind and with the speed of the ride; behind
 *  them veils that blow past; and on the ground every drop that lands throws up a small crown and leaves a ring. */
export class Rain {
  constructor(n = 4400, m = 170) {
    this.group = new THREE.Group(); this.off = { value: new THREE.Vector2() }; this.uGo = { value: new V() }; this.at = new V(); this.dt = 0; const own = { ...sky, uWind: wind.uWind, uOff: this.off, uGo: this.uGo };
    const q = new Float32Array(n * 4).map(Math.random), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('seed', new THREE.InstancedBufferAttribute(q, 4)); g.instanceCount = n;
    // near ones live in a box of 6 m, the others in one of 20 m; both wrap around the camera, so a small number fills the view
    this.drops = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: own, vertexShader: `attribute vec4 seed;uniform float uTime,uRain;uniform vec3 uWind,uGo;uniform vec2 uOff;varying float vA;varying vec2 vQ;void main(){vQ=position.xy;float nr=step(seed.w,.24),S=mix(20.,6.,nr),H=mix(13.,7.,nr),fall=15.+5.*fract(seed.x*37.);
      vec3 B=vec3(S,H,S),w=seed.xyz*B+vec3(uOff.x,-mod(fall*uTime,H*64.),uOff.y);w=mod(w-cameraPosition+B*.5,B)-B*.5+cameraPosition;float dc=length(w-cameraPosition);
      vec3 v=vec3(uWind.x*3.2,-fall,uWind.z*3.2)-uGo,e=normalize(v),s=normalize(cross(e,w-cameraPosition));float wd=max(.0016+.0016*fract(seed.y*91.),dc*.00068);
      vA=smoothstep(S*.5,S*.32,dc)*smoothstep(.5,1.5,dc)*(.35+.65*fract(seed.z*53.))*step(fract(seed.w*77.),.15+uRain);
      w+=s*position.x*wd-v*(position.y-.5)*.034;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `uniform float uRain,uAmb;uniform vec3 uHor;uniform vec4 uFlash;varying float vA;varying vec2 vQ;void main(){float a=max(0.,1.-vQ.x*vQ.x)*smoothstep(0.,.35,vQ.y)*smoothstep(1.,.55,vQ.y);gl_FragColor=vec4(uHor*1.05+vec3(.20,.23,.26)*(.20+uAmb)+uFlash.w*.7,a*vA*uRain*.50);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); this.drops.frustumCulled = false; this.drops.renderOrder = 6;
    // the rain too far off to see drop by drop: streaked veils on a drum around the camera, two sheets that slide over one another
    this.veil = new THREE.Mesh(new THREE.CylinderGeometry(19, 19, 34, 28, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: { ...own }, vertexShader: 'varying vec2 vQ;varying float vH;void main(){vQ=uv;vH=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}', fragmentShader: `uniform sampler2D uAirN;uniform float uTime,uRain,uAmb;uniform vec3 uHor,uWind;uniform vec4 uFlash;varying vec2 vQ;varying float vH;void main(){float sl=vH*.0022*uWind.x;
      float a=texture2D(uAirN,vec2(vQ.x*47.+sl*21.,vH*.013+uTime*.31),-1.).a,b=texture2D(uAirN,vec2(vQ.x*29.+sl*13.+.37,vH*.008+uTime*.23),-1.).a,g=texture2D(uAirN,vec2(vQ.x*2.+sl+uTime*.05*uWind.x,vH*.006+uTime*.05)).g;
      float k=(smoothstep(.50,.95,a)*.8+smoothstep(.50,.95,b))*(.30+.9*smoothstep(.30,.75,g))+.16*g;gl_FragColor=vec4(uHor*1.08+vec3(.05)*uAmb+uFlash.w*.4,k*uRain*.21*smoothstep(17.,7.,abs(vH))*smoothstep(-3.,2.5,vH));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); this.veil.frustumCulled = false; this.veil.renderOrder = 5;
    // where drops land: an upright crown that faces the camera and a ring that lies flat, both in one draw
    const P = [], U = [], I = []; for (let k = 0; k < 2; k++) { P.push(-1, 0, k, 1, 0, k, 1, 1, k, -1, 1, k); U.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(0 + k * 4, 1 + k * 4, 2 + k * 4, 0 + k * 4, 2 + k * 4, 3 + k * 4); } const h = new THREE.InstancedBufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); h.setIndex(I); this.hit = new THREE.InstancedBufferAttribute(new Float32Array(m * 4).fill(-99), 4); this.hit.setUsage(THREE.DynamicDrawUsage); h.setAttribute('hit', this.hit); h.instanceCount = m; this.m = m; this.i = 0;
    this.crowns = new THREE.Mesh(h, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...own }, vertexShader: `attribute vec4 hit;uniform float uTime;varying vec2 vQ;varying vec3 vK;void main(){float r=fract(hit.x*7.31+hit.z*3.17),t=(uTime-hit.w)/(.30+.16*r);vQ=uv*2.-1.;vK=vec3(t,position.z,r);if(t<0.||t>1.){gl_Position=vec4(2.,2.,2.,1.);return;}
      vec3 c=hit.xyz,to=normalize(vec3(cameraPosition.x-c.x,0.,cameraPosition.z-c.z)),s=vec3(to.z,0.,-to.x);float z=.026+.040*r;c+=position.z<.5?s*position.x*z*(.7+.6*t)+vec3(0.,position.y*z*1.35,0.):(s*position.x+to*(position.y*2.-1.))*z*2.2+vec3(0.,.012,0.);gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);}`,
      fragmentShader: `uniform float uAmb;uniform vec3 uHor;uniform vec4 uFlash;varying vec2 vQ;varying vec3 vK;void main(){float t=vK.x,a;if(vK.y<.5){vec2 q=vec2(abs(vQ.x),vQ.y*.5+.5);float rim=.25+.95*t,h=4.*t*(1.-t)*(.55+.45*vK.z);float w=exp(-pow((q.x-rim*(.35+.65*q.y/max(h,.05)))*7.,2.))*smoothstep(h+.10,h-.05,q.y);float drop=smoothstep(.17,.05,length((vec2(q.x,q.y)-vec2(rim*.95,h*1.02))*vec2(1.,.8)))+smoothstep(.13,.03,length(q-vec2(0.,h*.85)));a=(w*.75+drop)*(1.-t);}
      else{float d=length(vQ),r=.12+.85*sqrt(t);a=(exp(-pow((d-r)*11.,2.))+.5*exp(-pow((d-r*.55)*11.,2.)))*(1.-t)*.55;}if(a<.01)discard;gl_FragColor=vec4(uHor*.8+vec3(.42,.46,.50)*(.15+uAmb)+uFlash.w*.5,a*.55);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); this.crowns.frustumCulled = false; this.crowns.renderOrder = 4; this.group.add(this.drops, this.veil, this.crowns);
  }
  /** a drop lands here */
  land(x, y, z) { this.i = (this.i + 1) % this.m; this.hit.setXYZW(this.i, x, y, z, sky.uTime.value + Math.random() * .03); this.hit.needsUpdate = true; }
  /** drift is added up, so a change of wind never makes the rain jump */
  update(dt, k) { const W = wind.uWind.value, o = this.off.value; o.x = (o.x + W.x * 3.2 * dt) % 60; o.y = (o.y + W.z * 3.2 * dt) % 60; this.group.visible = k > .02; this.dt += dt; }
  /** how fast the camera itself moves through the rain, smoothed; a jump of the camera does not count */
  see(p) { if (this.dt < .001) return; const dx = (p.x - this.at.x) / this.dt, dy = (p.y - this.at.y) / this.dt, dz = (p.z - this.at.z) / this.dt, q = this.uGo.value, k = 1 - Math.exp(-this.dt * 6); if (dx * dx + dz * dz + dy * dy < 400) { q.x += (dx - q.x) * k; q.y += (dy - q.y) * k; q.z += (dz - q.z) * k; } this.at.copy(p); this.dt = 0; }
}
