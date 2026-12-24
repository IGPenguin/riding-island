import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { clone as cloneSkinned } from '../lib/utils/SkeletonUtils.js';
import { smooth as ss } from './island.js';
import { horseCoat } from './genes.js';
import { CLOTHS } from './sights.js';
import { skins, saddle } from './tack.js';
import { Motion } from './gait.js';
import { wearHair, hangFlowers } from './mane.js';
import { cutMouth, mouthMaterial, LIPS } from './mouth.js';
import { furNoise, lamp, horseHair, hairUniforms, hairMaterial, hairDepth, Strings } from './hair.js';

const V = THREE.Vector3, tmp = new V(), tmpM = new THREE.Matrix4();
let BLANK = null; const spotless = () => BLANK ??= (() => { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; })();
const REIN = 18, lerp = THREE.MathUtils.lerp; // pieces in a rein

/** the clip artist let the neck pull at the skull; with the head right down the eyes left their sockets. Bone does not bend: everything ahead of the poll belongs to the head alone */
function stiffSkull(gltf) {
  if (stiffSkull.done) return; stiffSkull.done = 1; gltf.scene.traverse(m => {
    if (!m.isSkinnedMesh || m.material.name !== 'Coat') return; const g = m.geometry, P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight, id = n => m.skeleton.bones.findIndex(b => b.name === n), hd = id('Head'), nk = [1, 2, 3].map(i => id('Neck' + i)), get = ['getX', 'getY', 'getZ', 'getW'], set = ['setX', 'setY', 'setZ', 'setW'];
    for (let i = 0; i < P.count; i++) { const z = P.getZ(i); if (z < 1.09 || P.getY(i) < 1.4) continue; const r = ss(1.09, 1.20, z); let f = 0, at = -1; for (let k = 0; k < 4; k++) { const j = J[get[k]](i), w = W[get[k]](i); if (w > 0 && nk.includes(j)) { f += w * r; W[set[k]](i, w * (1 - r)); } else if (j === hd && w > 0) at = k; } if (!f) continue; if (at < 0) { at = 0; for (let k = 1; k < 4; k++) if (W[get[k]](i) < W[get[at]](i)) at = k; if (W[get[at]](i) > .02) continue; J[set[at]](i, hd); W[set[at]](i, 0); } W[set[at]](i, W[get[at]](i) + f); }
    cutMouth(m);
  });
}
/** a foal is not a small horse: long legs, a narrow tucked-up body, a short nose. f: 1 newborn .. 0 grown. The same bend is done to the skin (in the shaders) and to the bones */
const FOAL = 'uniform float uFoal;uniform float uBreath;uniform float uNos;uniform vec3 uTw;vec3 foal(vec3 p){float f=uFoal;vec3 q=p;if(p.z>1.18){float e=max(0.,(p.z-1.141)*.62-(p.y-2.048)*.78-.22)*mix(.17,.24,f);q.y+=e*.78;q.z-=e*.62;}if(f<=0.)return q;q.y+=f*(.17*min(p.y,.95)+.05*smoothstep(1.40,1.05,p.y)*smoothstep(.80,.98,p.y));q.x*=1.-f*.15*smoothstep(.70,1.,p.y)*smoothstep(1.25,.95,p.z);q.z-=f*.10*clamp(p.z,-.62,.55);return q;}';
/** the model came with a very long face. Everything measured on it (bit, halter, lips) is still said in the old numbers, and drawn through this */
export const face = (v, f = 0) => { if (v.z > 1.18) { const e = Math.max(0, (v.z - 1.141) * .62 - (v.y - 2.048) * .78 - .22) * (.17 + .07 * f); v.y += e * .78; v.z -= e * .62; } return v; };
const foal = (x, y, z, f, o) => { const Y = y + f * (.17 * Math.min(y, .95) + .05 * ss(1.40, 1.05, y) * ss(.80, .98, y)), Z = z - f * .10 * Math.min(.55, Math.max(-.62, z)), e = z > 1.18 ? Math.max(0, (z - 1.141) * .62 - (y - 2.048) * .78 - .22) * (.17 + .07 * f) : 0; return o.set(x * (1 - f * .15 * ss(.70, 1, y) * ss(1.25, .95, z)), Y + e * .78, Z - e * .62); };
export class Horse {
  constructor(gltf, lod, { id = 0, g, sex = 'f', age = 3, name = '', tame = false, dam = 0, sire = 0, tk = null, cl = 0 } = {}) {
    Object.assign(this, { id, g, sex, age, dam, sire, fed: .8, wait: 0, turf: true, pen: 0 }); const tacked = tame && age >= 3;
    this.uC = { body: { value: new THREE.Color() }, pts: { value: new THREE.Color() }, k: { value: new THREE.Vector4() }, seed: { value: id * 7.31 % 50 }, lid: { value: new THREE.Color() } }; this.uFlex = { value: new THREE.Vector4() }; this.uC.sheen = { value: new THREE.Color() }; this.uWet = { value: new THREE.Vector4(0, 0, 0, 0) }; this.uHot = { value: new THREE.Vector2() }; /* sweat, and how hard the blood pumps */ this.uClean = { value: spotless() }; /* where the brush has been */ this.sweat = 0; // how wet, up to where, how dusty, rain
    this.wetY = 0; this.dirt = .3; this.uMnK = { value: 1 }; /* how much of the neck lies under the mane */
    stiffSkull(gltf); this.root = new THREE.Group(); this.model = cloneSkinned(gltf.scene); this.name = name; this.tame = tame; this.wild = !tame; this.buck = 0; this.root.add(this.model); this.root.rotation.order = 'YXZ';
    this.pos = new V(); this.yaw = 0; this.speed = 0; this.vy = 0; this.lift = 0; this.air = false; this.phase = 0; this.pitch = 0; this.roll = 0; this.turn = 0;
    this.graze = 0; this.rearT = -1; this.idleT = 0; this.onHoof = null;
    this.bone = n => this.model.getObjectByName(n);
    this.hoof = ['Front_Hoof_L', 'Front_Hoof_R', 'Hind_Hoof_L', 'Hind_Hoof_R'].map(this.bone); this.spine = this.bone('Spine'); this.chest = this.bone('Chest'); this.head = this.bone('Head'); this.neck = [1, 2, 3].map(i => this.bone('Neck' + i));
    this.uCa = { value: new THREE.Color(CLOTHS[0][1]) }; this.uCb = { value: new THREE.Color(CLOTHS[0][2]) }; this.cloth = 0; this.uT = { value: 0 };
    this.model.traverse(m => {
      if (!m.isMesh) return; m.material = m.material.clone(); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      const n = m.material.name;
      if (n === 'Lash' || n === 'Shoe' || n === 'Sole') { m.castShadow = false; (this.small ??= []).push(m); }
      if (n === 'Eye_Brown') { m.castShadow = false; this.eyes(m.material); }
      if (n === 'Coat') { this.coat = m; m.material.envMapIntensity = .75; m.material.roughness = .54; m.material.normalScale.setScalar(.62); this.coatShader(m.material); }
    });
    { const c = this.coat, U = this.uH = hairUniforms(), G = horseHair(c.geometry, c.skeleton.bones.findIndex(b => b.name === 'Head')), m = this.hair = new THREE.SkinnedMesh(G.geo, hairMaterial(U)); lod = [lod[0], G.lod]; m.bind(c.skeleton, c.bindMatrix); m.customDepthMaterial = hairDepth(U); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; c.parent.add(m); this.strings = new Strings(); this.fall = new V(); this.fallV = new V(); this.nk0 = new V(); this.nkV = new V(); this.wet = 0; }
    { const c = this.coat, G = cutMouth(c).geo, m = this.mouth = G && new THREE.SkinnedMesh(G, mouthMaterial()); this.uLip = { value: 0 }; if (m) { m.bind(c.skeleton, c.bindMatrix); m.frustumCulled = false; m.receiveShadow = true; m.visible = false; c.parent.add(m); } }
    // one skeleton for all eight parts, and the foal's shape in every shader
    this.uFoal = { value: 0 }; this.uBreath = { value: 0 }; this.uNos = { value: 0 }; this.uTw = { value: new V() }; let sk = null; this.root.updateMatrixWorld(true); this.model.traverse(m => { if (!m.isSkinnedMesh) return; if (sk) m.bind(sk, m.bindMatrix); else { sk = this.sk = m.skeleton; sk.boneInverses = sk.boneInverses.map(b => b.clone()); } const M = m.material, old = M.onBeforeCompile, key = M.customProgramCacheKey?.() || '', co = m === this.coat, mo = m === this.mouth; M.onBeforeCompile = (s, r) => { old?.call(M, s, r); s.uniforms.uFoal = this.uFoal; s.uniforms.uBreath = this.uBreath; s.uniforms.uNos = this.uNos; s.uniforms.uTw = this.uTw; s.uniforms.uLip = this.uLip; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + FOAL + (co || mo ? '\n' + LIPS + (mo ? 'attribute float aL;' : '') : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (co ? 'transformed=lipCurl(transformed,1.,skinWeight.y);' : mo ? 'transformed=lipCurl(transformed,aL,skinWeight.y);' : '') + 'transformed=foal(transformed);' + (co ? '{vec3 nq=vec3(abs(position.x)-.064,position.y-1.576,position.z-1.553);float ng=exp(-dot(nq,nq)*850.)*uNos;transformed+=vec3(sign(position.x)*(.011+nq.x*.30),nq.y*.42,nq.z*.30+.004)*ng;}transformed+=normal*uBreath*smoothstep(-.62,-.30,position.z)*smoothstep(.35,.05,position.z)*smoothstep(.85,1.05,position.y)*smoothstep(1.50,1.30,position.y);if(uTw.x>0.){vec2 tw=vec2(position.z-uTw.y,position.y-1.28);transformed+=normal*uTw.x*sin(tw.x*70.+tw.y*30.+uTw.x*900.)*exp(-dot(tw,tw)*45.)*step(0.,position.x*uTw.z);}' : '')); }; const k2 = 'f' + (['Coat', 'Hair', 'Eye_Brown'].includes(M.name) ? key : mo ? 'mouth' : 'plain' + (co ? 1 : 0)); M.customProgramCacheKey = () => k2; });
    this.bind = this.sk.bones.map(b => b.getWorldPosition(new V())); this.spineInv = new THREE.Matrix4(); this.headInv = new THREE.Matrix4(); this.neckInv = new THREE.Matrix4();
    this.lods = [this.coat, this.hair].map((m, i) => { const g = new THREE.BufferGeometry(); for (const k in m.geometry.attributes) g.setAttribute(k, m.geometry.attributes[k]); g.setIndex(new THREE.BufferAttribute(lod[i], 1)); return [m, m.geometry, g]; });
    this.motion = new Motion(this.bone, gltf); this.grow(age); if (tacked) this.tack(Array.isArray(tk) ? { c: tk[0], b: tk[1], s: tk[2], k: tk[3] } : { c: cl, b: 1, s: 1, k: 1 }); /* horses from before the tack had to be earned keep what they wore */
  }
  /** foals are smaller, longer in the leg and rounder in the head; greys are born dark and turn white */
  grow(age) {
    this.age = Math.min(3, Math.max(0, age)); this.size = [.52, .70, .86, 1][Math.floor(this.age)]; this.root.scale.setScalar(this.size); const c = this.look = horseCoat(this.g, this.age); this.uC.body.value.setRGB(...c.body); this.uC.pts.value.setRGB(...c.pts); this.uC.lid.value.copy(this.uC.body.value).multiplyScalar(.30).lerp(new THREE.Color(.085, .078, .074), c.grey); this.uC.k.value.set(c.points, c.dun, c.tob, c.grey); this.hairColour(c); { const [r, g, b] = c.body, l = Math.max(r, g, b), k = c.grey; this.uC.sheen.value.setRGB(...[r, g, b].map(q => lerp(.030 + q / (l + .02) * .055 + (l < .05 ? .035 : 0), .030, k))); } this.headK = 1 + (3 - this.age) * .055;
    const f = this.uFoal.value = [1, .6, .25, 0][Math.floor(this.age)], B = this.sk.bones, W = this.bind.map(p => foal(p.x, p.y, p.z, f, new V())); B.forEach((b, i) => { const u = B.indexOf(b.parent); b.position.copy(W[i]); if (u >= 0) b.position.sub(W[u]); this.sk.boneInverses[i].makeTranslation(-W[i].x, -W[i].y, -W[i].z); }); for (const [m, b] of [[this.spineInv, this.spine], [this.headInv, this.head], [this.neckInv, this.neck[0]]]) { const p = W[B.indexOf(b)]; m.makeTranslation(-p.x, -p.y, -p.z); } this.bone('Tail1').scale.setScalar(1 - .42 * f); this.motion.measure(f);
  }
  /** black hair burns brown at the ends, fair hair bleaches, and a grey keeps some dark strands from her youth */
  hairColour(c, bare) { if (!bare && this.hr) return wearHair(this); const U = this.uH, [r, g, b] = c.hair, dark = r + g + b < .2; if (c.grey > .9) { U.uRoot.value.setRGB(.60, .575, .53); U.uTip.value.setRGB(.86, .82, .73); U.uOdd.value.set(.34, .32, .29, .14); } else { U.uRoot.value.setRGB(r * .85, g * .85, b * .85); U.uTip.value.setRGB(...(dark ? [r * 1.5 + .030, g * 1.4 + .016, b * 1.2 + .007] : [r * 1.12, g * 1.12, b * 1.10])); dark ? U.uOdd.value.set(r * 2.2 + .02, g * 2 + .010, b * 1.6 + .004, .15) : U.uOdd.value.set(r * .55, g * .48, b * .40, .22); } }
  /** the strings of the tail and the pull on the mane, after the bones have moved. The air is the wind; her own speed comes from moving through it */
  animateHair(dt, wind) {
    const U = this.uH, m = this.hair, S = this.strings, s = this.size, M = this.motion, f = this.uFoal.value, si = Math.sin(this.yaw), co = Math.cos(this.yaw), v = this.speed, wx = wind.x * co + wind.z * si + si * v * .16, wz = -wind.x * si + wind.z * co + co * v * .16, w = Math.hypot(wx, wz), B = [this.b2 ??= this.bone('Tail2'), this.b3 ??= this.bone('Tail3'), this.b3], air = this.airV ??= new V(), ac = this.acr ??= new V(), inv = this.hInv ??= new THREE.Matrix4(), q = this.hq ??= new V(); air.set(wx * 2.4, 0, wz * 2.4); ac.set(co, 0, -si); inv.copy(m.matrixWorld).invert();
    { const d = this.depth || 0, up = (this.swim > .3 ? 1.45 : d / s); if (d > .12 && !this.air) { this.wetY = Math.max(this.wetY, Math.min(1.6, up + .10)); this.legWet = 1; if (d > .4) this.dirt = Math.max(0, this.dirt - dt * .3); } else { this.legWet = Math.max(0, (this.legWet || 0) - dt / (v > 3 ? 40 : 70)); if (!this.legWet) this.wetY = 0; } if (v > 5 && !this.air && !this.legWet) this.dirt = Math.min(1, this.dirt + dt / 150); this.uWet.value.set(Math.min(1, this.legWet * 1.6), this.wetY, this.dirt, Horse.rain || 0); }
    this.wet = Math.max((Horse.rain || 0) * .55, this.swim > .3 ? 1 : (this.depth || 0) > .75 ? Math.min(1, this.wet + dt * .4) : 0, this.wet - dt / (v > 3 ? 45 : 80)); const L = M.life, kick = L.sw < .75 ? Math.sin(L.sw / .75 * 6.283) * L.swD * L.swA * 34 * (1 - .7 * M.m) : 0, stir = Math.min(1.1, w * .16 + v * .075) * (1 - .6 * this.wet), PIN = Horse.PIN, calm = ss(3.5, 7.5, v), carry = (this.carry ??= new V()).set(si * v, 0, co * v);
    S.update(Math.max(dt, .001), (k, side, o) => B[k].localToWorld(o.set(side, PIN[k][0], PIN[k][1])), air, s * (1 - .45 * f), ac, p => this.clearTail(p, inv), { wet: this.wet, stir, kick: kick * (1 - .8 * calm), fan: .85 + stir * .45 * (1 - .5 * calm), calm, carry }); S.write(U, inv);
    // the mane hangs on one spring: held back by the air, thrown up when the neck drops
    const nk = q.setFromMatrixPosition(this.neck[1].matrixWorld), h = Math.min(.034, Math.max(dt, .001)); if (this.nk0.distanceToSquared(nk) > 1) { this.nk0.copy(nk); this.nkV.set(0, 0, 0); } const vx = (nk.x - this.nk0.x) / h, vy = (nk.y - this.nk0.y) / h, vz = (nk.z - this.nk0.z) / h, ax = vx - this.nkV.x, ay = vy - this.nkV.y, az = vz - this.nkV.z; this.nk0.copy(nk); this.nkV.set(vx, vy, vz); const F = this.fall, D = this.fallV, rx = air.x - vx, rz = air.z - vz, k = .022 * Math.hypot(rx, rz) + .035, lim = x => Math.max(-3, Math.min(3, x)); D.x += ((rx * k - F.x) * 120 - D.x * 9) * h - lim(ax) * .55; D.y += ((.018 * Math.hypot(rx, rz) - F.y) * 120 - D.y * 9) * h - lim(ay) * 1.1; D.z += ((rz * k - F.z) * 120 - D.z * 9) * h - lim(az) * .55; F.addScaledVector(D, h).clampLength(0, 3.0); U.uFall.value.set(F.x, F.y - .55, F.z).transformDirection(inv).multiplyScalar(Math.hypot(F.x, F.y - .55, F.z)); U.uHair.value.set(this.full ? 1 : 1.85, this.wet, this.uT.value % 628.3, stir); if (this.tailF) hangFlowers(this, inv); U.uShape.value.w += (Math.min(1, v * .085 + Math.hypot(wind.x, wind.z) * .07) * (1 - .8 * this.wet) - U.uShape.value.w) * Math.min(1, h * 3);
  }
  /** the tail stays behind the quarters and off the ground */
  clearTail(p, inv) { const y = p.y - this.pos.y, s = this.size, q = this.ct ??= new V(); q.copy(p).applyMatrix4(inv); const z = q.y > 1.30 ? -1.0 : q.y > .85 ? -.985 : -.95; if (q.z > z) { q.z = z; p.copy(q).applyMatrix4(this.hair.matrixWorld); } if (y < .10 * s) p.y = this.pos.y + .10 * s; }
  /** the coat is painted from the genes: points, dorsal stripe, tobiano patches, dapples */
  coatShader(mat) {
    mat.onBeforeCompile = s => {
      lamp(s); Object.assign(s.uniforms, { uFlex: this.uFlex, uBody: this.uC.body, uPts: this.uC.pts, uK: this.uC.k, uSeed: this.uC.seed, uWet: this.uWet, uHot: this.uHot, uClean: this.uClean, uSheen: this.uC.sheen, uTail: this.uH.uRoot, uMnK: this.uMnK, uFur: { value: furNoise() } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBind,vHair;varying float vMn;attribute float mn;attribute vec4 _flex;uniform vec4 uFlex;float flexK(){float r=smoothstep(.05,-.05,position.x);return mix(mix(uFlex.x,uFlex.y,r),mix(uFlex.z,uFlex.w,r),smoothstep(.02,-.16,position.z));}').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal=normalize(objectNormal+_flex.xyz*flexK());').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBind=position;vMn=mn;transformed+=normal*_flex.w*.04*flexK();')
        // which way the hair lies: back along the trunk, down the legs, down the neck and the face
        .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n{vec3 d=mix(vec3(0.,-1.,-.12),vec3(0.,-.42,-1.),smoothstep(.85,1.15,position.y));d=mix(d,vec3(0.,-.85,-.55),smoothstep(.55,.85,position.z));d=mix(d,vec3(0.,-.75,.62),smoothstep(1.14,1.26,position.z));d=mix(d,vec3(sign(position.x)*.25,-1.,-.25),smoothstep(-.72,-.90,position.z)*smoothstep(1.5,1.35,position.y));vHair=normalMatrix*(skinMatrix*vec4(d,0.)).xyz;}');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vBind,vHair;varying float vMn;uniform vec3 uBody,uPts,uSheen,uTail;uniform float uMnK;uniform vec4 uK,uWet;uniform vec2 uHot;uniform sampler2D uClean;uniform float uSeed;uniform highp sampler3D uFur;float wetK,satin,coatH;
        vec3 bumpC(vec3 N,float h){vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition),a=cross(Y,N),b=cross(N,X);float d=dot(X,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(max(abs(d),1e-12)*N-g);}
        vec4 fur(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture(uFur,(i+f+.5)/32.);}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 b=vBind;vec4 q1=fur(b*7.),q2=fur(b*21.+3.7);float w=q1.r,ax=abs(b.x);vec3 c=uBody*(.88+.24*q1.g);
          float hind=smoothstep(-.10,-.45,b.z),leg=smoothstep(.92,.50,b.y+(w-.5)*.16),muz=smoothstep(1.40,1.55,b.z)*smoothstep(1.98,1.80,b.y),ear=smoothstep(2.17,2.27,b.y);
          c*=mix(1.,.80,smoothstep(1.25,1.02,b.y)*(1.-leg)*(1.-uK.w)*.6); // the belly and the flanks are duller than the back
          c=mix(c,uPts,max(max(leg,muz*.55),ear*.8)*uK.x);
          float st=smoothstep(.055,.018,ax)*smoothstep(1.35,1.5,b.y)*step(b.z,.45),bar=smoothstep(.62,.80,sin(b.y*46.+w*3.))*smoothstep(1.05,.9,b.y)*smoothstep(.62,.75,b.y);c=mix(c,uPts*.9+.01,(st*.85+bar*.45)*uK.y);
          if(uK.z>0.){float pn=fur(b*vec3(2.3,1.7,2.3)+uSeed).b*.68+fur(b*4.6+uSeed*2.).b*.32,pt=smoothstep(.485,.515,pn+smoothstep(.62,.35,b.y)*.5-smoothstep(1.02,1.22,b.z)*.4+smoothstep(1.45,1.6,b.y)*step(b.z,.7)*.10);c=mix(c,vec3(.80,.77,.72),pt*uK.z);}
          // dapples: pale coins in a darker net, clearest on the quarters and the barrel; a good dark coat shows a breath of them too
          vec3 dp=b*17.+uSeed+(q1.rgb-.5)*1.1;float net=smoothstep(.30,.62,texture(uFur,(dp+.5)/32.).a),rg=smoothstep(.95,1.18,b.y)*smoothstep(1.05,.45,b.z)*(.35+.65*max(hind,smoothstep(.7,.3,abs(b.z-.35))));
          if(uK.w>0.){float g=uK.w,mid=g*(1.-g)*4.;vec3 wh=mix(vec3(.44,.44,.46),vec3(.80,.78,.745),smoothstep(0.,.75,g));wh*=.93+.10*q1.b;
            wh*=1.-(.30*rg+.05)*net;wh=mix(wh,wh*vec3(.55,.55,.58),max(leg*smoothstep(.20,.50,b.y)*.62,smoothstep(1.42,1.60,b.z)*smoothstep(2.0,1.8,b.y)*.75)*(.6+.8*w)); // knees, hocks and the nose stay grey
            vec3 fp=b*vec3(120.,84.,96.)+1.3;float fine=1.-smoothstep(.45,1.3,fwidth(fp.y)+fwidth(fp.z)*.6);if(fine>0.){float fleck=smoothstep(.70,.86,fur(fp).r)*smoothstep(.42,.62,q1.b)*smoothstep(1.25,1.75,b.y+b.z*.22);wh=mix(wh,vec3(.34,.22,.15),fleck*.42*g*fine);} /* a flea-bitten grey: freckles of a few millimetres */ c=mix(c,wh,clamp(g+(.45-net)*mid*.6,0.,1.));}
          else c*=1.+(.5-net)*.16*rg;
          float dockK=smoothstep(-.925,-.97,b.z)*smoothstep(.10,.075,ax)*smoothstep(1.02,1.10,b.y);c=mix(c,uTail*.8,dockK); // skin under the tail's hair
          // white that no gene in the book explains: a star, a stripe or a snip on the face, a sock or two
          {float s0=fract(uSeed*.6180+.31),s1=fract(uSeed*.3710+.17),ft=(b.z-1.08)*.62-(b.y-2.12)*.78,fv=(b.z-1.08)*.78+(b.y-2.12)*.62,j=(q2.g-.5)*.012,wm=0.;
            if(fv>.035&&ft>.10&&ft<.62){float wd=s0<.30?0.:.034*exp(-pow((ft-.235)/.040,2.));if(s0>.55)wd=max(wd,(.010+.020*s1)*smoothstep(.17,.23,ft)*smoothstep(s0>.8?.56:.44,s0>.8?.50:.36,ft));if(s1>.72)wd=max(wd,.016*exp(-pow((ft-.505)/.026,2.)));wm=smoothstep(wd+.002,wd-.005,ax+j)*step(.004,wd);}
            float sk=s1*4.,hi=step(b.z,.0),lf=step(0.,b.x),tp=.20+.16*fract(sk),on=0.;if(sk>1.)on=hi*lf;if(sk>2.)on=max(on,hi*(1.-lf));if(sk>3.4)on=max(on,(1.-hi)*lf);wm=max(wm,on*smoothstep(tp+.015,tp-.015,b.y+(w-.5)*.09+j*2.));c=mix(c,vec3(.80,.775,.73),wm*(1.-uK.w));}
          c=mix(c,mix(uTail*(.60+.26*q2.g),c*(.84+.08*q2.g),uK.w),smoothstep(.25,.75,vMn+(w-.5)*.5-(1.-uMnK)*.34)*.88*mix(.55,1.,uMnK)); // under the mane
          // single hairs, seen from close by: they lie back along the trunk, down the legs and the neck, up from the nose
          coatH=0.;{float e=(w-.5)*.16;vec2 D=b.y+e<.98?vec2(-.10,-1.):b.z+e>1.17?vec2(.62,-.75):b.z+e>.66?vec2(-.52,-.85):vec2(-.95,-.32);vec2 yz=b.zy;float al=dot(yz,D),cr=D.x*yz.y-D.y*yz.x,fw=fwidth(cr+b.x)*300.,near=1.-smoothstep(.35,1.5,fw);
            if(near>0.){vec4 h1=texture(uFur,vec3(cr*300.+b.x*210.,al*26.,b.x*300.-cr*60.)/32.);float hs=h1.r*.65+h1.g*.35-.5;c*=1.+hs*(.36-.17*c.r)*near;coatH+=hs*.00055*near*(1.-uK.w*.3);}
            // a vein here and there when the blood runs hot: along the shoulder, inside the legs, under the cheek
            if(uHot.y>.04){vec4 v1=fur(vec3(b.x*11.,b.y*9.+q1.r*.8,b.z*13.+q1.b*.8)+uSeed);float vn=1.-abs(2.*v1.g-1.);vn=smoothstep(.72,1.,vn)*smoothstep(.45,.75,v1.b);float vz=max(smoothstep(1.20,1.28,b.z)*smoothstep(1.60,1.72,b.y)*smoothstep(.055,.075,ax)*.6,smoothstep(.60,.72,b.y)*smoothstep(1.30,1.10,b.y)*(smoothstep(.30,.42,b.z)*smoothstep(.75,.6,b.z)+smoothstep(-.34,-.46,b.z)*.7));coatH+=vn*vz*.0026*uHot.y;}}
          float DI=uWet.z*(1.-texture2D(uClean,vec2((b.z+1.)/2.1,(b.y-.7)/1.4)).r);{float mu=smoothstep(.40,.95,DI)*smoothstep(.40,.60,q2.b*.42+q1.r*.50+smoothstep(1.75,1.05,b.y)*.16+DI*.05);c=mix(c,vec3(.33,.235,.145)*(.55+.75*q2.g),mu*.66*(1.-uWet.x));}
          if(b.z>1.42&&b.y<1.70){float u=(b.z-1.435)/.131,lf=b.y-(1.566-.0705*u+.0135*u*u),on=smoothstep(1.432,1.462,b.z);c=mix(c,vec3(.085,.062,.058)*(.8+.5*q2.g),smoothstep(.013,.002,abs(lf))*on*.62);c*=1.-.62*smoothstep(.0045,.0,abs(lf))*smoothstep(1.425,1.440,b.z);} // the lips, and the line between them
          float sc=.5+.5*q2.g,dust=smoothstep(.66,.06,b.y+(w-.5)*.34)*(.30+.55*sc)*(1.-.7*(uWet.z-DI))+DI*smoothstep(1.25,.55,b.y+(w-.5)*.5)*smoothstep(.55,.75,q2.b)*.8;c=mix(c,vec3(.50,.385,.255)*(.55+.45*max(c.r,.4)),clamp(dust*(.34+.40*DI),0.,.75)*(1.-uWet.x));
          wetK=clamp(max(uWet.x*smoothstep(uWet.y+.05,uWet.y-.05,b.y+(w-.5)*.12),uWet.w*(.55+.45*smoothstep(.35,.65,q2.r+(b.y-1.2)*.5))),0.,1.);{float sw=max(smoothstep(.62,.90,b.z)*smoothstep(1.15,1.0,b.z),max(smoothstep(.30,.12,abs(b.z-.30))*smoothstep(1.45,1.20,b.y),smoothstep(.22,.08,abs(b.z+.36))*smoothstep(1.40,1.15,b.y)))*smoothstep(.80,.95,b.y);sw=max(sw,.35*smoothstep(1.0,1.2,b.y));wetK=max(wetK,.62*uHot.x*sw*smoothstep(.62-uHot.x*.45,.95-uHot.x*.25,q2.r*.6+w*.5));}c*=mix(1.,mix(.50,.68,smoothstep(.2,.7,c.r)),wetK);satin=(.72+.56*q2.a)*(1.-dockK)*(1.-.6*clamp(dust,0.,1.));
          diffuseColor.rgb*=c; }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,wetK);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumpC(normal,coatH);')
        .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
          void RE_Coat(const in IncidentLight dl,const in vec3 P,const in vec3 N,const in vec3 E,const in vec3 Nc,const in PhysicalMaterial m,inout ReflectedLight r){RE_Direct_Physical(dl,P,N,E,Nc,m,r);
            float nl=dot(N,dl.direction);vec3 H=normalize(dl.direction+E),T=normalize(vHair-N*dot(N,vHair)*.6);float nh=max(0.,dot(N,H)),th=dot(T,H),s=sqrt(max(0.,1.-th*th)),on=smoothstep(-.05,.35,nl);
            r.directSpecular+=dl.color*on*satin*(uSheen*(1.-.55*m.diffuseColor.r)*pow(s,28.)*pow(nh,mix(5.,14.,wetK))+vec3(.05)*wetK*wetK*pow(nh,90.)*3.);r.directDiffuse+=dl.color*m.diffuseColor*RECIPROCAL_PI*.16*smoothstep(-.35,.15,nl)*(1.-smoothstep(.15,.6,nl));} /* light creeps a little round the edge of short hair */
          #undef RE_Direct
          #define RE_Direct RE_Coat`)
        .replace('#include <opaque_fragment>', '{float nv=1.-saturate(dot(normalize(vNormal),normalize(vViewPosition)));outgoingLight+=reflectedLight.indirectDiffuse*nv*nv*nv*.45+reflectedLight.directDiffuse*nv*nv*.20;}\n#include <opaque_fragment>');
    }; mat.customProgramCacheKey = () => 'genome6';
  }
  /** nearby horses use the full mesh, the rest a lighter index list over the same vertices */
  detail(full) { if (full !== this.full) { this.full = full; for (const [m, a, b] of this.lods) m.geometry = full ? a : b; for (const m of this.small) m.visible = full; if (full && !this.shade) { const mt = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); this.shade = this.lods.map(([m, , b]) => { const q = new THREE.SkinnedMesh(b, mt); q.bind(m.skeleton, m.bindMatrix); q.customDepthMaterial = m.customDepthMaterial; q.castShadow = true; q.frustumCulled = false; m.parent.add(q); return q; }); } this.shade?.forEach(q => { q.visible = full; }); this.coat.castShadow = this.hair.castShadow = !full; } }
  /** a horse's eye: brown with a long level pupil, a wet ball that mirrors sky, tree line and ground, dark lids that close with the skin of the coat */
  eyes(mat) {
    mat.map = null; mat.clearcoat = 0; mat.envMapIntensity = .25; mat.roughness = .10; mat.color.set('#fff'); this.uBlink = { value: 0 }; this.uSoft = { value: 0 };
    mat.onBeforeCompile = s => { lamp(s); s.uniforms.uBlink = this.uBlink; s.uniforms.uSoft = this.uSoft; s.uniforms.uSkin = this.uC.lid; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=vec2(1.268-position.z,position.y-1.954)*26.;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vE;uniform float uBlink,uSoft;uniform vec3 uSkin;float lidK;').replace('#include <color_fragment>', `{vec2 p=vec2(vE.x*.97+vE.y*.24,vE.y*.97-vE.x*.24),w=vec2(vE.x+vE.y,vE.y-vE.x)*.7071;float r=length(p),a=atan(p.y,p.x);float fib=.5+.5*sin(a*46.+sin(a*17.)*2.),fb2=.5+.5*sin(a*19.+r*5.);
        vec3 c=mix(vec3(.045,.017,.007),vec3(.150,.068,.026),smoothstep(.18,.62,r)*smoothstep(.95,.70,r))*(.70+.42*fib*smoothstep(.2,.45,r)+.22*fb2); // amber towards the edge, almost black in the middle
        vec2 q=vec2(p.x/.46,p.y/.185);q.y+=q.x*q.x*.18;float pu=smoothstep(1.18,.84,length(q));c=mix(c,vec3(.0030,.0034,.0055),pu);c+=vec3(.010,.016,.026)*pu*smoothstep(.9,.0,length(q-vec2(.1,.2))); // a breath of blue deep in the pupil
        c=mix(c,vec3(.006,.004,.004),smoothstep(.74,.90,r));
        c*=mix(.26,1.,smoothstep(.80,-.10,w.y)); // in the shade of the lid and its lashes
        float lid=.98-uSoft*.30-uBlink*1.85;lidK=smoothstep(lid-.03,lid+.03,w.y+w.x*w.x*.18);float low=smoothstep(-.94+uBlink*.24+uSoft*.05,-1.00+uBlink*.24+uSoft*.05,w.y-w.x*w.x*.1);lidK=max(lidK,low);c=mix(c,uSkin*(.80+.10*sin(w.y*30.+w.x*w.x*3.)),lidK);diffuseColor.rgb=c;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.8,lidK);')
      .replace('#include <opaque_fragment>', `{vec3 e=normalize(vNormal),E=normalize(vViewPosition),Rv=reflect(-E,e);Rv=normalize((vec4(Rv,0.)*viewMatrix).xyz);float nv=saturate(dot(e,E)),fr=.05+.95*pow(1.-nv,4.),hz=Rv.y+.05*sin(atan(Rv.x,Rv.z)*9.)+.03*sin(atan(Rv.x,Rv.z)*23.);vec3 sky=vec3(.0);
        #ifdef USE_ENVMAP
        sky=textureCubeUV(envMap,normalize(vec3(Rv.x,max(Rv.y,.12),Rv.z)),.0).rgb;
        #endif
        float up=smoothstep(.06,.16,hz),gd=smoothstep(-.02,-.25,hz);outgoingLight+=(sky*mix(vec3(.0),vec3(1.),up)*(1.25*fr+.085*smoothstep(.25,.75,Rv.y))+sky*vec3(.30,.26,.16)*gd*fr*.6)*(1.-lidK);
        #if NUM_DIR_LIGHTS>0
        {vec3 H=normalize(directionalLights[0].direction+E);float g=max(0.,dot(e,H));outgoingLight+=directionalLights[0].color*(smoothstep(.9955,.9985,g)*.9+pow(g,60.)*.012)*(1.-lidK);}
        #endif
        }
        #include <opaque_fragment>`); };
    mat.customProgramCacheKey = () => 'eye4';
  }
  setCloth(i) { if (i < 0) return this.tk && this.tack({ c: -1 }); this.cloth = i; if (this.tk && this.tk.c !== i) return this.tack({ c: i }); const c = CLOTHS[i] || CLOTHS[0]; this.uCa.value.set(c[1]); this.uCb.value.set(c[2]); }
  /** blanket, skirts, straps and bridle move with her skin; the saddle sits on her back and its stirrups swing */
  tack(T) {
    this.tame = true; const K = this.tk = { c: -1, b: 0, s: 0, k: 0, ...this.tk, ...T }; this.gear(); this.uTk.value.set(K.c >= 0 ? 1 : 0, K.s ? 1 : 0, K.b ? 2 : 1, K.k ? 1 : 0); if (K.c >= 0) this.setCloth(K.c);
    this.saddle = K.s ? this.saddleG : null; this.hang = K.s ? this.hangG : null; this.stirrups = K.s ? this.stirG : null; this.saddleG.visible = !!K.s; this.bits.visible = !!K.b; this.knot.visible = !K.b; this.reins.material = K.b ? this.leather : this.hemp; this.reinR = K.b ? [.0035, .0085] : [.0062, .0062];
  }
  /** built once, shown as she earns it: all she has at first is her lasso, tied into a halter */
  gear() {
    if (this.skins) return; const src = this.coat; this.uTk = { value: new THREE.Vector4() }; src.parent.add(this.skins = skins(src, this.lods[0][1], this.uCa, this.uCb, this.uWet, this.uTk)); this.leather = new THREE.MeshStandardMaterial({ color: '#4a2413', roughness: .55, side: THREE.DoubleSide }); this.hemp = new THREE.MeshStandardMaterial({ color: '#a98452', roughness: .95, side: THREE.DoubleSide });
    this.knot = new THREE.Group(); this.knot.matrixAutoUpdate = false; for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.TorusKnotGeometry(.0125, .0062, 40, 7, 2, 3), this.hemp); face(q.position.set(s * .090, 1.750, 1.332)); q.rotation.y = s * 1.3; this.knot.add(q); } this.model.add(this.knot);
    this.backG = new THREE.Group(); this.backG.matrixAutoUpdate = false; this.model.add(this.backG);
    this.bits = new THREE.Group(); this.bits.matrixAutoUpdate = false; for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.031, .0042, 7, 20), new THREE.MeshStandardMaterial({ color: '#d6d8da', metalness: .9, roughness: .22 })); face(r.position.set(s * .103, 1.592, 1.424)); r.rotation.y = Math.PI / 2 - s * .22; this.bits.add(r); } this.model.add(this.bits);
    const S = saddle(); this.saddleG = S.group; this.hangG = S.hang; this.stirG = S.stirrups; this.backG.add(this.saddleG);
    this.reinGeo = new THREE.BufferGeometry(); this.reinGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * (REIN + 1) * 4 * 3), 3)); const I = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < REIN; k++) for (let c = 0; c < 4; c++) { const o = r * (REIN + 1) * 4, a = o + k * 4 + c, b = o + k * 4 + (c + 1) % 4; I.push(a, b, a + 4, b, b + 4, a + 4); }
    this.reinGeo.setIndex(I); this.reins = new THREE.Mesh(this.reinGeo, this.leather); this.reins.frustumCulled = false;
  }
  /** a clean coat throws the light back */
  sheen() { const k = 1 + 1.5 * (this.shine || 0), c = this.sh0 ??= this.uC.sheen.value.clone(); this.uC.sheen.value.copy(c).multiplyScalar(k); }
  /** single blooms tucked into the mane along the crest, both sides; geo 0 combs them out */
  wearMane(geo) {
    if (!geo) { this.maneF?.removeFromParent(); this.maneF = null; return; } if (this.maneF) return; const P = this.lods[0][1].attributes.position, col = ['#fff3d0', '#ff8fa8', '#ffd7e2', '#ffb25a', '#fffaf0'], parts = [], w = new THREE.Object3D(); for (let i = 0; i < 9; i++) { const z = .46 + i * .073; let y = -1, x = 0; for (let k = 0; k < P.count; k++) if (Math.abs(P.getZ(k) - z) < .03 && Math.abs(P.getX(k)) < .05 && P.getY(k) > y) { y = P.getY(k); x = P.getX(k); } if (y < 1.4) continue; const s = i % 2 ? 1 : -1; w.position.set(x * .2 + s * (.040 + .012 * Math.sin(i * 2.7)), y - .012 - .02 * (i % 3), z); w.quaternion.setFromUnitVectors(new V(0, 1, 0), new V(s * .95, .62, .12).normalize()); w.rotateY(i * 1.9); w.scale.setScalar(.40 + .08 * Math.sin(i * 1.3)); w.updateMatrix(); const f = geo.clone().applyMatrix4(w.matrix), k = new THREE.Color(col[i % 5]); f.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: f.attributes.position.count }, () => [k.r, k.g, k.b]).flat(), 3)); f.userData = { z }; parts.push(f); }
    const G = this.maneF = new THREE.Group(), M = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .85 }); for (const f of parts) { const m = new THREE.Mesh(f, M); m.matrixAutoUpdate = false; m.castShadow = true; m.userData.n = f.userData.z > .98 ? 2 : f.userData.z > .72 ? 1 : 0; G.add(m); } this.model.add(G);
  }
  /** a ring of flowers measured from the neck's own skin, so it rests on the coat */
  wearGarland(geo) {
    if (this.garland) return; const P = this.lods[0][1].attributes.position, c = new V(0, 1.47, .60), n = new V(0, .62, .78).normalize(), m = new V().crossVectors(n, new V(1, 0, 0)).normalize(), B = 22, R = new Array(B).fill(0), q = new V(); for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i).sub(c); if (Math.abs(q.dot(n)) > .035 || q.length() > .55) continue; const a = Math.atan2(q.dot(m), q.x), b = Math.round((a / 6.283 + 1) * B) % B; R[b] = Math.max(R[b], Math.hypot(q.x, q.dot(m))); }
    const col = ['#ff5d73', '#fff3d0', '#ff9a3d', '#ffd7e2', '#f6d04d'].map(k => new THREE.Color(k)), parts = [], w = new THREE.Object3D(); for (let i = 0; i < B * 2; i++) { const b = i / 2, r = (R[Math.floor(b) % B] + R[Math.ceil(b) % B]) / 2 || .3, a = b / B * 6.283, d = new V(Math.cos(a), 0, 0).addScaledVector(m, Math.sin(a)); w.position.copy(c).addScaledVector(d, r + .012).addScaledVector(n, (i % 2 ? .02 : -.02)); w.quaternion.setFromUnitVectors(new V(0, 1, 0), d); w.rotateY(i); w.scale.setScalar(.85); w.updateMatrix(); const f = geo.clone().applyMatrix4(w.matrix), k = col[i % 5]; f.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: f.attributes.position.count }, () => [k.r, k.g, k.b]).flat(), 3)); parts.push(f); } const g = this.garland = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .7 })); g.castShadow = true; g.matrixAutoUpdate = false; this.model.add(g);
  }
  /** matrix that carries a bind-pose point on the back to where it is now (world) */
  backMatrix(out) { return out.multiplyMatrices(this.spine.matrixWorld, this.spineInv); }
  bit(side, out) { return face(this.tk && !this.tk.b ? out.set(side * .096, 1.742, 1.330) /* the knots of the halter */ : out.set(side * .106, 1.575, 1.405)).applyMatrix4(tmpM.multiplyMatrices(this.head.matrixWorld, this.headInv)); }
  /** points of her own coat that the reins stay clear of: neck, throat and shoulder, a list for each side, with a point a little further out for the direction */
  sides() {
    if (!this.sp) { const G = this.lods ? this.lods[0][1] : this.coat.geometry, P = G.attributes.position, N = G.attributes.normal, C = [new Map(), new Map()]; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = N.getX(i); if (z < .22 || y < .98 || Math.abs(x) < .025 || n * Math.sign(x) < .42 || Math.hypot(y - 1.58, z - 1.41) < .17) continue; const M = C[x > 0 ? 0 : 1], k = Math.round(y / .065) + '|' + Math.round(z / .065), o = M.get(k); if (!o || Math.abs(P.getX(o.i)) < Math.abs(x)) M.set(k, { i, x: Math.abs(x), P, N, m: this.coat, p: new V(), n: new V() }); }
      { const m = this.hair, Q = m.geometry.attributes.position; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i); if (z < .30 || z > 1.25 || y < 1.2 || Math.abs(x) < .04) continue; const M = C[x > 0 ? 0 : 1], o = M.get(Math.round(y / .065) + '|' + Math.round(z / .065)); if (o && o.x < Math.abs(x)) Object.assign(o, { i, x: Math.abs(x), P: Q, m, N: null, s: Math.sign(x) }); } } // the mane lies on one side: the rein goes over it
      this.sp = C.map(M => [...M.values()]); }
    for (const l of this.sp) for (const q of l) { const m = q.m, W = m.matrixWorld; q.p.fromBufferAttribute(q.P, q.i); q.n.copy(q.p); q.N ? q.n.addScaledVector(tmp.fromBufferAttribute(q.N, q.i), .06) : q.n.x += q.s * .06; m.applyBoneTransform(q.i, q.p).applyMatrix4(W); m.applyBoneTransform(q.i, q.n).applyMatrix4(W).sub(q.p).normalize(); } return this.sp;
  }
  /** where the reins cross over the neck when nobody holds them: on the skin of the crest, a little below the middle */
  crestAt(o) { const m = this.coat; if (this.crest === undefined) { const P = m.geometry.attributes.position; let b = 1e9; for (let i = 0; i < P.count; i++) { const y = P.getY(i), e = Math.abs(P.getX(i)) * 2 + Math.abs(P.getZ(i) - .56) + Math.max(0, 1.82 - y) * 3; if (y > 1.6 && e < b) { b = e; this.crest = i; } } } m.getVertexPosition(this.crest, o); return o.applyMatrix4(m.matrixWorld); }
  /** push a point out of the coat: a soft average of the nearest skin decides how deep it is and which way is out */
  clear(p, l, gap) { let w = 0, d = 0, best = 1e9, tan = 0; const n = this.cn ??= new V(); n.set(0, 0, 0); for (const q of l) { const x = p.x - q.p.x, y = p.y - q.p.y, z = p.z - q.p.z, e = x * x + y * y + z * z; if (e > .20) continue; const h = x * q.n.x + y * q.n.y + z * q.n.z, t = e - h * h, k = 1 / (t + e * .15 + .0012) ** 2; w += k; d += h * k; n.addScaledVector(q.n, k); if (t < best) { best = t; tan = t; } } if (!w || tan > .017) return 0; d /= w; const o = (gap - d) * ss(.017, .008, tan); if (o > 0) p.addScaledVector(n.normalize(), o); return o; }
  /** L, R: her left and right hand in the world, or null where the reins rest on the neck. Each runs down its own side, outside the neck, and never crosses */
  updateReins(L, R) { if (!this.reins) return;
    const a = this.reinGeo.attributes.position, A = new V(), B = new V(), J = this.rp ??= [0, 1, 2].map(() => Array.from({ length: REIN + 1 }, () => new V())), S = this.full && this.sides(), sx = Math.cos(this.yaw), sz = -Math.sin(this.yaw), T = new V(), size = this.size || 1;
    for (let r = 0; r < 2; r++) {
      const s = r ? -1 : 1, h = r ? R : L, l = J[r]; this.bit(s, A); if (h) B.copy(h); else this.crestAt(B).y += .018; // left alone they lie over the neck, whatever the neck does
      const low = ss(.25, 1.0, B.y - A.y - .1), sag = (h ? lerp(.055, .13, low) : .06) * size, out = (S ? .035 : .13) * size;
      for (let k = 0; k <= REIN; k++) { const t = k / REIN, e = Math.sin(t * Math.PI); l[k].lerpVectors(A, B, t); l[k].y -= e * sag; l[k].x += sx * out * e * s; l[k].z += sz * out * e * s; }
      if (S) for (let it = 0; it < 7; it++) { for (let k = 1; k < REIN; k++) this.clear(l[k], S[r], h ? .036 : .024); if (it < 6 || !h) for (let k = 1; k < REIN; k++) { T.copy(l[k - 1]).add(l[k + 1]).multiplyScalar(.5); l[k].lerp(T, k > REIN - 3 ? .5 : .34); } }
    }
    // the end of the reins: a short loop from one hand to the other
    { const l = J[2], two = L && R && L.distanceTo(R) > .03; for (let k = 0; k <= REIN; k++) { const t = k / REIN; two ? l[k].lerpVectors(L, R, t) : l[k].copy(L || J[0][REIN]); if (two) { const e = Math.sin(t * Math.PI); l[k].y -= e * .085; l[k].x -= sz * -e * .03; l[k].z -= sx * e * .03; } } }
    for (let r = 0; r < 3; r++) for (let k = 0; k <= REIN; k++) { const M = J[r][k], o = r === 2 && !(L && R) ? 0 : 1; for (let c = 0; c < 4; c++) { const [rw, rh] = this.reinR, x = (c === 1 || c === 2 ? rw : -rw) * o; a.setXYZ(r * (REIN + 1) * 4 + k * 4 + c, M.x + sx * x, M.y + (c & 2 ? rh : -rh) * o, M.z + sz * x); } }
    a.needsUpdate = true; this.reinGeo.computeVertexNormals();
  }
  rear() { if (this.rearT < 0 && !this.air && this.speed < 1) this.rearT = 0; }
  animate(dt, t, windL) {
    this.head.scale.setScalar(this.headK); this.uT.value = t;
    this.root.position.copy(this.pos); this.root.rotation.set(this.pitch, this.yaw, this.roll); this.root.updateMatrix();
    if (this.rearT >= 0) { this.rearT += dt; if (this.rearT > 2.6) this.rearT = -1; } this.motion.update(this, dt, t); this.uFlex.value.fromArray(this.motion.flex); { const L = this.motion.life; this.uTw.value.set(L.tw < .4 ? Math.sin(L.tw / .4 * Math.PI) * .007 : 0, L.twZ || 0, L.twS || 1); } { const L = this.motion.life, b = Math.sin(L.breath) * .5 + .5; this.uBreath.value = b * (.006 + L.ex * .013); this.uNos.value = Math.min(1.5, (.12 + .30 * b) * .5 + L.ex * (.45 + .65 * b) + (L.sniff || 0) * (.4 + .6 * Math.abs(Math.sin(this.uT.value * 11))) + (L.snort < .9 ? 1.1 : 0)); this.heat = (this.heat || 0) + ((this.speed > 5 ? 1 : this.speed > 2.4 ? .35 : 0) - (this.heat || 0)) * Math.min(1, dt * (this.speed > 2.4 ? .05 : .025)); this.sweat += ((this.heat > .35 ? Math.min(1, (this.heat - .35) * 1.9) : 0) - this.sweat) * Math.min(1, dt * .04); this.uHot.value.set(this.sweat, Math.max(this.heat, L.ex * .8)); } this.uBlink.value = Math.sin(Math.min(1, this.motion.life.blink / .24) * Math.PI); this.uSoft.value = this.motion.life.soft || 0; { const L = this.motion.life; this.uLip.value += ((L.lip || 0) - this.uLip.value) * Math.min(1, dt * 9); if (this.mouth) this.mouth.visible = this.full && (Math.abs(L.jaw || 0) > .003 || this.uLip.value > .01); if (this.mouth) this.mouth.material.color.setScalar(.22 + .78 * ss(.01, .13, Math.max(L.jaw || 0, this.uLip.value * .13))); /* little light gets in between closed lips */ } this.root.updateMatrixWorld(true);
    if (this.hang) { const M = this.motion, W = M.w, k = M.m, hs = this.hs ??= [0, 0, 0, 0], own = this.ridden ? .28 : 1, h = Math.min(dt, .033), b = Math.cos((this.phase - .1) * 6.2832 * (W[0] + W[1] > .5 ? 2 : 1)) * k * (W[0] * .05 + W[1] * .30 + W[2] * .24 + W[3] * .20) * own, back = Math.min(.5, this.speed * .028) * own - M.acc * .012; for (const i of [0, 1]) { hs[i * 2 + 1] += ((-back + b * .7 - hs[i * 2]) * 60 - hs[i * 2 + 1] * 7) * h; hs[i * 2] += hs[i * 2 + 1] * h; this.hang[i].rotation.x = -hs[i * 2]; this.hang[i].rotation.z = (i ? 1 : -1) * (.165 + Math.max(0, b) * .35) - this.roll * .6; } }
    if (this.backG) { const I = (this.mi ??= new THREE.Matrix4()).copy(this.model.matrixWorld).invert(), h = this.bits.visible ? this.bits : this.knot; this.backG.matrix.copy(this.backMatrix(tmpM)).premultiply(I); this.backG.updateMatrixWorld(true); h.matrix.multiplyMatrices(this.head.matrixWorld, this.headInv).premultiply(I); h.updateMatrixWorld(true); }
    if (this.maneF) { const I = (this.mi ??= new THREE.Matrix4()).copy(this.model.matrixWorld).invert(), Q = this.nInv ??= this.neck.map(b => { const p = this.bind[this.sk.bones.indexOf(b)]; return new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z); }); for (const m of this.maneF.children) { const n = m.userData.n; m.matrix.multiplyMatrices(this.neck[n].matrixWorld, Q[n]).premultiply(I); m.updateMatrixWorld(true); } }
    if (this.garland) { this.garland.matrix.multiplyMatrices(this.neck[0].matrixWorld, this.neckInv).premultiply(this.model.matrixWorld.clone().invert()); this.garland.updateMatrixWorld(true); } this.animateHair(dt, windL);
  }
}
/** where the hair of the tail starts, seen from the three bones of the dock: up, back */
Horse.PIN = [[.055, .040], [.110, .011], [-.045, -.045]];
