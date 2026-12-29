import { ropeMat } from './tack.js';
import * as THREE from 'three';
import { sky, GLSL_WAVES, offshore, height, POND_Y } from './island.js';
import { wind } from './world.js';
import { roofUniforms, GLSL_ROOF } from './roofs.js';
import { GLSL_SPRAY, PREMUL } from './fxparts.js';
import { GLSL_ON } from './fxwater.js';
export { Fx as Particles } from './fxwater.js';
const V = THREE.Vector3;

/** rings that spread where something touches the water; every corner of them rides on the waves */
export class Rings {
  constructor(n = 48) {
    const g = new THREE.PlaneGeometry(2, 2, 7, 7).rotateX(-Math.PI / 2); this.k = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4).fill(-99), 4); const G = new THREE.InstancedBufferGeometry(); G.index = g.index; G.attributes.position = g.attributes.position; G.setAttribute('ring', this.k); G.setAttribute('at', this.at); G.instanceCount = n;
    const m = new THREE.ShaderMaterial({ ...PREMUL, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -20, uniforms: { ...sky }, vertexShader: 'attribute vec4 ring,at;uniform float uTime;varying vec2 vR,vU;varying vec3 vE;' + GLSL_WAVES + GLSL_ON + 'void main(){float t=(uTime-at.z)/ring.y;vR=vec2(t,ring.x);vU=position.xz;if(t<0.||t>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}vec2 w=at.xy+position.xz*ring.z;vec3 p=vec3(w.x,(at.w>-50.?at.w:seaY(w,uTime))+.03,w.y);vE=normalize(cameraPosition-p);gl_Position=onWater(p,at.w>-50.?.18:.42);}', fragmentShader: `varying vec2 vR,vU;varying vec3 vE;${GLSL_SPRAY}
      // a ring is a small wave: seen from one side it mirrors the sky, from the other it shows the dark water
      void main(){float d=length(vU),t=vR.x;if(d>1.)discard;float r=.14+.80*sqrt(t),w=.055+.05*t,s=0.;for(int i=0;i<3;i++){float e=(d-r*(1.-.30*float(i)))/w;s+=-e*exp(-e*e)*(1.5-.45*float(i));}
      s*=(1.-t)*(1.-t)*vR.y;vec2 n=vU/max(d,.01)*s;float k=dot(n,vE.xz)-.7*dot(n,uSun.xz),li=clamp(-k*.9,0.,.55),da=clamp(k*.8,0.,.38);vec3 q=normalize(vec3(n.x*.5,1.,n.y*.5));float sun=pow(max(dot(reflect(-vE,q),uSun),0.),50.)*abs(s);vec3 c=uHor*(.6+.4*uAmb)*li+uSunC*sun*.6+vec3(.005,.16,.19)*uPlank*abs(s)*.6;float a=max(da,li*.55);if(a+c.b<.006)discard;gl_FragColor=vec4(c,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    this.mesh = new THREE.Mesh(G, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; this.n = n; this.i = 0; this.end = 0;
  }
  add(x, z, s = .5, k = 1, life = 1.3) { const i = this.i = (this.i + 1) % this.n, t = sky.uTime.value; this.k.setXYZW(i, k, life, s, 0); this.at.setXYZW(i, x, z, t, offshore(x, z) > -14 ? -99 : POND_Y); this.k.needsUpdate = this.at.needsUpdate = true; this.end = Math.max(this.end, t + life); }
  update() { this.mesh.visible = sky.uTime.value < this.end; }
}

/** hoofprints in the sand; the surf washes away the ones it reaches */
export class Prints {
  constructor(n = 260) {
    const c = document.createElement('canvas'); c.width = 192; c.height = 64; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; x.filter = 'blur(1.2px)';
    // a bare hoof, toe down: round in front, a rim that bites deepest at the toe, and the wedge of the frog with the sand it pushed up on both sides
    const rim = () => { x.beginPath(); x.moveTo(17, 11); x.bezierCurveTo(4, 26, 8, 55, 32, 55); x.bezierCurveTo(56, 55, 60, 26, 47, 11); }; rim(); x.closePath(); x.fillStyle = 'rgba(40,26,14,.40)'; x.fill(); rim(); x.strokeStyle = 'rgba(40,26,14,.55)'; x.lineWidth = 5; x.stroke(); x.beginPath(); x.arc(32, 31, 22, Math.PI * .16, Math.PI * .84); x.strokeStyle = 'rgba(40,26,14,.75)'; x.lineWidth = 6; x.stroke(); x.globalCompositeOperation = 'destination-out'; x.strokeStyle = 'rgba(0,0,0,.85)'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(20.5, 9); x.lineTo(32, 41); x.lineTo(43.5, 9); x.stroke(); x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(40,26,14,.62)'; x.beginPath(); x.moveTo(24, 8); x.lineTo(32, 33); x.lineTo(40, 8); x.quadraticCurveTo(32, 14, 24, 8); x.fill();
    // beside the hoof: the sole of a boot with its heel, and a bare left foot with five toes (up is forward)
    const el = (X, Y, a, b, r = 0, k = .8) => { x.fillStyle = `rgba(40,26,14,${k})`; x.beginPath(); x.ellipse(X, Y, a, b, r, 0, 7); x.fill(); }; el(96, 22, 9, 16); el(95, 30, 6, 14); el(95, 53, 7, 7.5); el(160, 27, 9, 9, -.3); el(163.5, 38, 5, 12, .1, .5); el(160, 52, 6.5, 8); [[152.5, 11, 3.9, 4.8], [158.6, 9.8, 2.6, 3.2], [163.6, 11, 2.4, 3], [168, 14, 2.2, 2.7], [171.3, 18.5, 2, 2.4]].forEach(q => el(...q));
    const g = new THREE.PlaneGeometry(.21, .21).rotateX(-Math.PI / 2); this.life = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('life', this.life); this.kind = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('kind', this.kind); const tex = new THREE.CanvasTexture(c);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { m: { value: tex } }, vertexShader: 'attribute float life,kind;varying float vL;varying vec2 vU;void main(){vL=life;vU=vec2((mix(.02,.98,uv.x)+kind)/3.,uv.y);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D m;varying float vL;varying vec2 vU;void main(){vec4 c=texture2D(m,vU);gl_FragColor=vec4(vec3(.09,.06,.035),c.a*.62*min(1.,vL));}' });
    this.mesh = new THREE.InstancedMesh(g, m, n); this.mesh.frustumCulled = this.mesh.visible = false; this.mesh.renderOrder = 0; this.n = n; this.i = 0; this.wet = new Uint8Array(n); this.o = new THREE.Object3D(); for (let i = 0; i < n; i++) this.mesh.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0));
  }
  /** kind: 0 a hoof, 1 a boot, 2 a bare foot; side -1 or 1 */
  add(x, y, z, yaw, wet, s = 1, kind = 0, side = 1) { const i = this.i = (this.i + 1) % this.n; this.o.position.set(x, y + .012, z); this.o.rotation.set(0, yaw, 0); this.o.scale.set(s * side, s, s); this.o.updateMatrix(); this.mesh.setMatrixAt(i, this.o.matrix); this.mesh.instanceMatrix.needsUpdate = true; this.kind.array[i] = kind; this.kind.needsUpdate = true; this.life.array[i] = wet ? 1.6 : 9; this.wet[i] = wet; this.mesh.visible = true; }
  update(dt) { if (!this.mesh.visible) return; const a = this.life.array; let any = false; for (let i = 0; i < this.n; i++) if (a[i] > 0) { a[i] = Math.max(0, a[i] - dt * (this.wet[i] ? .28 : .35)); any = true; } this.life.needsUpdate = true; this.mesh.visible = any; }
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
      const s = Math.hypot(f.v.x, f.v.z); if (s > .02) { f.m.rotateOnWorldAxis((this.ax ??= new V()).set(f.v.z / s, 0, -f.v.x / s), s * dt / f.r * (sub > .2 ? .15 : 1) * (f.r === .15 ? .3 : 1)); }
    }
  }
}
const height_ = (surf, p) => surf(p.x, p.z).h;

export class Rope {
  constructor() {
    this.N = 36; this.M = 44; this.group = new THREE.Group(); const mat = Rope.mat ??= ropeMat(); this.a = this.tube(this.N, mat); this.b = this.tube(this.M, mat); this.c = this.tube(14, mat); this.group.add(this.a.mesh, this.b.mesh, this.c.mesh); this.hide();
  }
  tube(n, mat) { const g = new THREE.BufferGeometry(), I = [], W = 9; for (const [k, c] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array((n + 1) * W * c), c).setUsage(THREE.DynamicDrawUsage)); for (let k = 0; k < n; k++) for (let c = 0; c < W - 1; c++) { const a = k * W + c, b = a + 1; I.push(a, a + W, b, b, a + W, b + W); } g.setIndex(I); const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; return { mesh, n, g }; }
  set(T, f) { const { position: a, normal: N, uv: U } = T.g.attributes, [p, q, d, s, u, o] = this._v ??= [new V(), new V(), new V(), new V(), new V(), new V()]; let len = 0; for (let k = 0, i = 0; k <= T.n; k++) { f(k / T.n, p); if (k) len += p.distanceTo(o); o.copy(p); f(k / T.n + .01, q); d.copy(q).sub(p).normalize(); s.set(-d.z, 0, d.x); if (s.lengthSq() < .001) s.set(1, 0, 0); s.normalize(); u.crossVectors(d, s); for (let c = 0; c < 9; c++, i++) { const w = c / 8 * 6.2832, x = Math.cos(w), y = Math.sin(w), X = s.x * x + u.x * y, Y = s.y * x + u.y * y, Z = s.z * x + u.z * y; N.setXYZ(i, X, Y, Z); a.setXYZ(i, p.x + X * .0105, p.y + Y * .0105, p.z + Z * .0105); U.setXY(i, c / 8, len); } } a.needsUpdate = N.needsUpdate = U.needsUpdate = true; T.mesh.visible = true; }
  hide() { this.a.mesh.visible = this.b.mesh.visible = this.c.mesh.visible = false; }
  /** the part between her two hands */
  tail(A, B, sag) { if (!B) { this.c.mesh.visible = false; return; } this.set(this.c, (t, o) => { const k = Math.sin(t * Math.PI); o.lerpVectors(A, B, t); o.y -= k * sag; if (B.push) o.addScaledVector(B.push, k); }); }
  line(A, B, sag) { this.set(this.a, (t, o) => { o.lerpVectors(A, B, t); o.y -= Math.sin(t * Math.PI) * sag; }); }
  swing(c, hand, t, coil) { this.tail(hand, coil, .16); const w = t * 14, R = .42 + Math.min(.38, t * .45); this.set(this.b, (k, o) => o.set(c.x + Math.cos(w + k * 6.283) * R + Math.cos(w) * .2, c.y + Math.sin(k * 6.283 + w) * .10, c.z + Math.sin(w + k * 6.283) * R + Math.sin(w) * .2)); this.line(hand, new V(c.x + Math.cos(w) * (.2 - R), c.y, c.z + Math.sin(w) * (.2 - R)), -.04); }
  loop(hand, p, R, t, coil) { this.tail(hand, coil, .20); this.set(this.b, (k, o) => o.set(p.x + Math.cos(k * 6.283 + t * 9) * R, p.y + Math.sin(k * 6.283 + t * 5) * .12, p.z + Math.sin(k * 6.283 + t * 9) * R)); this.line(hand, p, .25); }
  /** tied to a halter: from the hand to the ring under the chin, with a knot */
  clip(hand, n, sag, d) { this.c.mesh.visible = false; this.line(hand, n, sag); this.set(this.b, (k, o) => { const w = k * 12.566; o.copy(n).addScaledVector(d, Math.cos(w) * .017 + .004); o.y += Math.sin(w) * .020 - .010; o.x += Math.cos(w * .5) * .010 * -d.z; o.z += Math.cos(w * .5) * .010 * d.x; }); }
  taut(hand, n, sag, yaw, k0 = 1, rear) { this.tail(hand, rear, .004); const f = new V(Math.sin(yaw), 0, Math.cos(yaw)), s = new V(f.z, 0, -f.x); this.set(this.b, (k, o) => { const a = k * 6.283; o.copy(n).addScaledVector(s, Math.cos(a) * .20 * k0); o.y += Math.sin(a) * .29 * k0; o.addScaledVector(f, Math.sin(a) * -.20 * k0); }); this.line(hand, new V(n.x, n.y - .27 * k0, n.z).addScaledVector(f, .16 * k0), sag); }
}

/** a soft dark patch where something touches the ground, so nothing looks pasted on under cloud or in the shade */
export class Contact {
  constructor(n = 64) {
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.n = n; this.i = 0; this.o = new THREE.Object3D(); this.up = new V(0, 1, 0); this.q = new THREE.Quaternion();
    this.mesh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){float d=length(v)*2.,k=1.-smoothstep(0.,1.,d);gl_FragColor=vec4(.02,.015,.01,.48*k*k);}' }), n); this.mesh.frustumCulled = false; this.mesh.renderOrder = 0;
  }
  begin() { this.i = 0; }
  put(x, z, h, yaw, w, l, up = .02) { if (this.i >= this.n) return; const e = .6, o = this.o, N = (this.nv ??= new V()).set(h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)).normalize(); o.position.set(x, h(x, z) + up, z); o.quaternion.setFromUnitVectors(this.up, N).multiply(this.q.setFromAxisAngle(this.up, yaw)); o.scale.set(w, 1, l); o.updateMatrix(); this.mesh.setMatrixAt(this.i++, o.matrix); }
  end() { this.mesh.count = this.i; this.mesh.instanceMatrix.needsUpdate = true; }
}

/** Rain in continuous world-space depth bands: real streaks around the camera that slant with wind and ride speed,
 *  soft world-anchored distant rain squalls (never glued to the camera), and impact crowns/rings on the ground. */
export class Rain {
  constructor(n = 4800, m = 220) {
    this.group = new THREE.Group(); this.off = { value: new THREE.Vector2() }; this.uGo = { value: new V() }; this.at = new V(); this.dt = 0; const own = { ...sky, ...roofUniforms, uWind: wind.uWind, uOff: this.off, uGo: this.uGo };
    const q = new Float32Array(n * 4).map(Math.random), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('seed', new THREE.InstancedBufferAttribute(q, 4)); g.instanceCount = n;
    // three overlapping world-space boxes (6 m near, 14 m mid, 28 m far) wrap smoothly around cameraPosition with no seam
    this.drops = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: own, vertexShader: `${GLSL_ROOF}attribute vec4 seed;uniform float uTime,uRain;uniform vec3 uWind,uGo;uniform vec2 uOff;varying float vA;varying vec2 vQ;void main(){vQ=position.xy;float b0=step(seed.w,.18),b1=step(.18,seed.w)*step(seed.w,.68),b2=1.-b0-b1;float S=b0*6.+b1*14.+b2*28.,H=b0*7.+b1*12.+b2*18.,fall=14.5+5.5*fract(seed.x*37.);
      vec3 B=vec3(S,H,S),w=seed.xyz*B+vec3(uOff.x,-mod(fall*uTime,H*64.),uOff.y);w=mod(w-cameraPosition+B*.5,B)-B*.5+cameraPosition;float dc=length(w-cameraPosition);
      float goK=smoothstep(16.,2.,dc)*.62;vec3 v=vec3(uWind.x*3.2,-fall,uWind.z*3.2)-uGo*goK,e=normalize(v),s=normalize(cross(e,w-cameraPosition));float wd=max(.0016+.0016*fract(seed.y*91.),dc*.00074);
      float fadeIn=b0*smoothstep(.7,1.9,dc)+b1*smoothstep(1.8,3.6,dc)+b2*smoothstep(5.0,8.0,dc);
      float fadeOut=smoothstep(S*.5,S*.30,dc);
      vA=fadeIn*fadeOut*(.35+.65*fract(seed.z*53.))*(b0*.62+b1*1.15+b2*1.30)*step(fract(seed.w*77.),.15+uRain);
      if(uRoofN>0)vA*=1.-roofOver(w);
      w+=s*position.x*wd-v*(position.y-.5)*(b0*.017+b1*.030+b2*.046);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `uniform float uRain,uAmb;uniform vec3 uHor;uniform vec4 uFlash;varying float vA;varying vec2 vQ;void main(){float a=max(0.,1.-vQ.x*vQ.x)*smoothstep(0.,.35,vQ.y)*smoothstep(1.,.55,vQ.y);gl_FragColor=vec4(uHor*1.05+vec3(.20,.23,.26)*(.20+uAmb)+uFlash.w*.7,a*vA*uRain*.56);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); this.drops.frustumCulled = false; this.drops.renderOrder = 6;
    // the rain too far off to see drop by drop: falling streaks where a squall stands. The squalls stay in the world, and at a gallop the streaks thin out, so nothing rides along
    this.veil = new THREE.Mesh(new THREE.CylinderGeometry(28, 28, 38, 28, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: { ...own }, vertexShader: 'varying float vH;varying vec3 vRw;varying vec2 vQ;void main(){vQ=uv;vH=position.y;vRw=position+cameraPosition;gl_Position=projectionMatrix*viewMatrix*vec4(vRw,1.);}', fragmentShader: `${GLSL_ROOF}uniform sampler2D uAirN;uniform float uTime,uRain,uAmb;uniform vec2 uOff;uniform vec3 uHor,uWind,uGo;uniform vec4 uFlash;varying float vH;varying vec3 vRw;varying vec2 vQ;void main(){float sl=vH*.0022*uWind.x,fast=smoothstep(3.,11.,length(uGo.xz));
      float a=texture2D(uAirN,vec2(vQ.x*61.+sl*21.,vH*.015+uTime*.33),-1.).a,b=texture2D(uAirN,vec2(vQ.x*37.+sl*13.+.37,vH*.010+uTime*.25),-1.).a;vec2 wp=(vRw.xz-uOff)*.028;float h=(vRw.y)*.012;
      float g1=texture2D(uAirN,wp+vec2(uTime*.012*uWind.x,h+uTime*.04)).g;
      float g2=texture2D(uAirN,wp*1.7+vec2(.37-uTime*.009*uWind.z,h*1.4+uTime*.06)).g;
      float q=smoothstep(.24,.82,g1)*.65+smoothstep(.28,.86,g2)*.45,k=q*.20+(smoothstep(.50,.95,a)*.8+smoothstep(.50,.95,b))*(.28+.80*q)*(1.-.7*fast);if(uRoofN>0)k*=1.-roofOver(vRw);gl_FragColor=vec4(uHor*1.06+vec3(.04)*uAmb+uFlash.w*.35,k*uRain*.24*smoothstep(19.,7.,abs(vH))*smoothstep(-4.,3.,vH));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); this.veil.frustumCulled = false; this.veil.renderOrder = 5;
    // where drops land: an upright crown that faces the camera and a ring that lies flat, both in one draw
    const P = [], U = [], I = []; for (let k = 0; k < 2; k++) { P.push(-1, 0, k, 1, 0, k, 1, 1, k, -1, 1, k); U.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(0 + k * 4, 1 + k * 4, 2 + k * 4, 0 + k * 4, 2 + k * 4, 3 + k * 4); } const h = new THREE.InstancedBufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); h.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); h.setIndex(I); this.hit = new THREE.InstancedBufferAttribute(new Float32Array(m * 4).fill(1e9), 4); this.hit.setUsage(THREE.DynamicDrawUsage); h.setAttribute('hit', this.hit); h.instanceCount = m; this.m = m; this.i = 0;
    this.crowns = new THREE.Mesh(h, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...own }, vertexShader: `attribute vec4 hit;uniform float uTime;varying vec2 vQ;varying vec3 vK;void main(){float r=fract(hit.x*7.31+hit.z*3.17),wet=step(0.,hit.w),t=(uTime-abs(hit.w))/((.13+.11*r)*(1.+1.4*wet*position.z));vQ=uv*2.-1.;vK=vec3(t,position.z,r);if(t<0.||t>1.||position.z*(1.-wet)>.5){gl_Position=vec4(2.,2.,2.,1.);return;}
      vec3 c=hit.xyz,to=normalize(vec3(cameraPosition.x-c.x,0.,cameraPosition.z-c.z)),s=vec3(to.z,0.,-to.x);float z=(.010+.022*r*r)*(1.+.5*wet)*(1.+.05*distance(c,cameraPosition));c+=position.z<.5?s*position.x*z*(.7+.6*t)+vec3(0.,position.y*z*1.35,0.):(s*position.x+to*(position.y*2.-1.))*z*2.2+vec3(0.,.012,0.);gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);}`,
      fragmentShader: `uniform float uAmb;uniform vec3 uHor;uniform vec4 uFlash;varying vec2 vQ;varying vec3 vK;void main(){float t=vK.x,a;if(vK.y<.5){vec2 q=vec2(abs(vQ.x),vQ.y*.5+.5);float rim=.25+.95*t,h=4.*t*(1.-t)*(.55+.45*vK.z);float w=exp(-pow((q.x-rim*(.35+.65*q.y/max(h,.05)))*7.,2.))*smoothstep(h+.10,h-.05,q.y);float drop=smoothstep(.17,.05,length((vec2(q.x,q.y)-vec2(rim*.95,h*1.02))*vec2(1.,.8)))+smoothstep(.13,.03,length(q-vec2(0.,h*.85)));a=(w*.75+drop)*(1.-t);}
      else{float d=length(vQ),r=.12+.85*sqrt(t);a=(exp(-pow((d-r)*11.,2.))+.5*exp(-pow((d-r*.55)*11.,2.)))*(1.-t)*.55;}if(a<.01)discard;gl_FragColor=vec4(uHor*.8+vec3(.42,.46,.50)*(.15+uAmb)+uFlash.w*.5,a*.62);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); this.crowns.frustumCulled = false; this.crowns.renderOrder = 4; this.group.add(this.drops, this.veil, this.crowns);
  }
  /** a drop lands here */
  land(x, y, z) { this.i = (this.i + 1) % this.m; const t = sky.uTime.value + Math.random() * .03; this.hit.setXYZW(this.i, x, y, z, y > height(x, z) + .04 ? t : -t); /* minus: on land, where there is no ring */ this.hit.needsUpdate = true; }
  /** drift is added up, so a change of wind never makes the rain jump; wrap at 420 (common multiple of 6, 14, 28) */
  update(dt, k) { const W = wind.uWind.value, o = this.off.value; o.x = (o.x + W.x * 3.2 * dt) % 420; o.y = (o.y + W.z * 3.2 * dt) % 420; this.group.visible = k > .02; this.dt += dt; }
  /** how fast the camera itself moves through the rain, smoothed; a jump of the camera does not count */
  see(p) { if (this.dt < .001) return; const dx = (p.x - this.at.x) / this.dt, dy = (p.y - this.at.y) / this.dt, dz = (p.z - this.at.z) / this.dt, q = this.uGo.value, k = 1 - Math.exp(-this.dt * 6); if (dx * dx + dz * dz + dy * dy < 400) { q.x += (dx - q.x) * k; q.y += (dy - q.y) * k; q.z += (dz - q.z) * k; } this.at.copy(p); this.dt = 0; }
}
