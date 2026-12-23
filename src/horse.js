import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { clone as cloneSkinned } from '../lib/utils/SkeletonUtils.js';
import { smooth as ss } from './island.js';
import { horseCoat } from './genes.js';
import { CLOTHS } from './sights.js';

const V = THREE.Vector3, tmp = new V(), tmpM = new THREE.Matrix4();
// ground speed (m/s) at which each clip's hooves don't slide, measured from the clips
const GAIT = { Walk: 1.19, Trot: 3.1, Gallop: 9.0 };
const HOOVES = ['Front_Hoof_L', 'Front_Hoof_R', 'Hind_Hoof_L', 'Hind_Hoof_R'];
const HOOF_DOWN = [.215, .215, .235, .235];
const REIN = 18, lerp = THREE.MathUtils.lerp; // pieces in a rein

export class Horse {
  constructor(gltf, lod, { id = 0, g, sex = 'f', age = 3, name = '', tame = false, dam = 0, sire = 0 } = {}) {
    Object.assign(this, { id, g, sex, age, dam, sire, fed: .8, wait: 0, turf: true, pen: 0 }); const tacked = tame && age >= 3;
    this.uC = { body: { value: new THREE.Color() }, pts: { value: new THREE.Color() }, k: { value: new THREE.Vector4() }, seed: { value: id * 7.31 % 50 } };
    this.root = new THREE.Group(); this.model = cloneSkinned(gltf.scene); this.name = name; this.tame = tame; this.wild = !tame; this.buck = 0; this.root.add(this.model); this.root.rotation.order = 'YXZ';
    this.pos = new V(); this.yaw = 0; this.speed = 0; this.vy = 0; this.lift = 0; this.air = false; this.phase = 0; this.pitch = 0; this.roll = 0; this.turn = 0;
    this.mixer = new THREE.AnimationMixer(this.model); this.act = {};
    for (const c of gltf.animations) { const a = this.mixer.clipAction(c); a.play(); a.setEffectiveWeight(0); this.act[c.name] = a; }
    this.graze = 0; this.rearT = -1; this.idleT = 0; this.onHoof = null; this.down = [1, 1, 1, 1];
    this.bone = n => this.model.getObjectByName(n);
    this.hoof = HOOVES.map(this.bone); this.spine = this.bone('Spine'); this.chest = this.bone('Chest'); this.head = this.bone('Head'); this.neck = [1, 2, 3].map(i => this.bone('Neck' + i));
    this.uCa = { value: new THREE.Color(CLOTHS[0][1]) }; this.uCb = { value: new THREE.Color(CLOTHS[0][2]) }; this.cloth = 0; this.uWindL = { value: new V() }; this.uT = { value: 0 };
    this.model.traverse(m => {
      if (!m.isMesh) return; m.material = m.material.clone(); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      const n = m.material.name;
      if (n === 'Lash' || n === 'Shoe' || n === 'Sole') { m.castShadow = false; (this.small ??= []).push(m); }
      if (n === 'Eye_Brown') { m.castShadow = false; m.receiveShadow = false; m.material.clearcoat = 0; m.material.envMapIntensity = .35; m.material.roughness = .32; m.material.color.setScalar(.62); m.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{vec3 e=normalize(vNormal);float up=dot(e,normalize(vec3(.12,.62,.78)));outgoingLight*=.75+.5*smoothstep(-.4,.9,e.z);outgoingLight+=vec3(.95,.98,1.)*smoothstep(.962,.985,up)*.85+vec3(.30,.36,.42)*smoothstep(.55,.95,up)*.16;}\n#include <opaque_fragment>'); }; m.material.customProgramCacheKey = () => 'eye'; }
      if (n === 'Coat') { this.coat = m; m.material.envMapIntensity = .7; this.coatShader(m.material); }
      if (n === 'Hair') { this.hair = m; m.material.envMapIntensity = 1.25; this.hairWind(m.material); }
    });
    this.root.updateMatrixWorld(true);
    this.spineInv = this.spine.matrixWorld.clone().invert(); this.headInv = this.head.matrixWorld.clone().invert(); this.neckInv = this.neck[0].matrixWorld.clone().invert();
    this.lods = [this.coat, this.hair].map((m, i) => { const g = new THREE.BufferGeometry(); for (const k in m.geometry.attributes) g.setAttribute(k, m.geometry.attributes[k]); g.setIndex(new THREE.BufferAttribute(lod[i], 1)); return [m, m.geometry, g]; });
    this.grow(age); if (tacked) this.tack();
  }
  /** foals are smaller, longer in the leg and rounder in the head; greys are born dark and turn white */
  grow(age) {
    this.age = Math.min(3, Math.max(0, age)); this.size = [.52, .70, .86, 1][Math.floor(this.age)]; this.root.scale.setScalar(this.size); const c = this.look = horseCoat(this.g, this.age); this.uC.body.value.setRGB(...c.body); this.uC.pts.value.setRGB(...c.pts); this.uC.k.value.set(c.points, c.dun, c.tob, c.grey); this.hair.material.color.setRGB(...c.hair); this.headK = 1 + (3 - this.age) * .055;
  }
  /** the coat is painted from the genes: points, dorsal stripe, tobiano patches, dapples */
  coatShader(mat) {
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uBody: this.uC.body, uPts: this.uC.pts, uK: this.uC.k, uSeed: this.uC.seed }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBind=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vBind;uniform vec3 uBody,uPts;uniform vec4 uK;uniform float uSeed;
        float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 b=vBind;float w=n3(b*9.);vec3 c=uBody*(.90+.20*n3(b*5.));
          float leg=smoothstep(.92,.50,b.y+(w-.5)*.16),muz=smoothstep(1.40,1.55,b.z)*smoothstep(1.98,1.80,b.y),ear=smoothstep(2.17,2.27,b.y);
          c=mix(c,uPts,max(max(leg,muz*.55),ear*.8)*uK.x);
          float st=smoothstep(.055,.018,abs(b.x))*smoothstep(1.35,1.5,b.y)*step(b.z,.45),bar=smoothstep(.62,.80,sin(b.y*46.+w*3.))*smoothstep(1.05,.9,b.y)*smoothstep(.62,.75,b.y);c=mix(c,uPts*.9+.01,(st*.85+bar*.45)*uK.y);
          float pn=n3(b*vec3(2.3,1.7,2.3)+uSeed)*.68+n3(b*4.6+uSeed*2.)*.32,pt=smoothstep(.485,.515,pn+smoothstep(.62,.35,b.y)*.5-smoothstep(1.02,1.22,b.z)*.4+smoothstep(1.45,1.6,b.y)*step(b.z,.7)*.10);c=mix(c,vec3(.95,.93,.89),pt*uK.z);
          float dn=n3(b*15.+uSeed),mid=uK.w*(1.-uK.w)*4.;float g=clamp(uK.w+(smoothstep(.42,.62,dn)-.45)*mid*.55,0.,1.);c=mix(c,vec3(1.),g);
          diffuseColor.rgb*=c; }`);
    }; mat.customProgramCacheKey = () => 'genome';
  }
  /** nearby horses use the full mesh, the rest a lighter index list over the same vertices */
  detail(full) { if (full !== this.full) { this.full = full; for (const [m, a, b] of this.lods) m.geometry = full ? a : b; for (const m of this.small) m.visible = full; if (full && !this.shade) { const mt = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); this.shade = this.lods.map(([m, , b]) => { const q = new THREE.SkinnedMesh(b, mt); q.bind(m.skeleton, m.bindMatrix); q.castShadow = true; q.frustumCulled = false; m.parent.add(q); return q; }); } this.shade?.forEach(q => { q.visible = full; }); this.coat.castShadow = this.hair.castShadow = !full; } }
  hairWind(mat) {
    mat.onBeforeCompile = s => {
      s.uniforms.uWindL = this.uWindL; s.uniforms.uT = this.uT;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uWindL;uniform float uT;')
        .replace('#include <skinning_vertex>', `#include <skinning_vertex>
        { float tail=step(position.z,-.8),k=mix(clamp(abs(position.x)*3.4,0.,1.)*.55,pow(clamp((1.55-position.y)/1.35,0.,1.),1.4),tail);
          float ph=position.y*5.+position.z*7.+position.x*9.;float f=length(uWindL);
          vec3 flap=vec3(sin(uT*7.+ph),cos(uT*6.1+ph*1.3)*.4,sin(uT*5.3+ph*.7)*.5)*.14*min(f,1.6);
          transformed+=(uWindL*mix(.10,.30,tail)+flap*mix(.45,1.,tail))*k; transformed.y+=min(f,2.)*k*mix(.02,.12,tail);}`);
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n{vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);normal=normalize(normal*sign(dot(normal,up)+.35)+up*.75);}');
    };
  }
  setCloth(i) { this.cloth = i; const c = CLOTHS[i] || CLOTHS[0]; this.uCa.value.set(c[1]); this.uCb.value.set(c[2]); }
  /** blanket, saddle flaps, girth and bridle are offset shells of the horse's own skin, so they move with it */
  tack() {
    this.tame = true; const src = this.coat, G = this.lods ? this.lods[0][1] : src.geometry, P = G.attributes.position, N = G.attributes.normal, ix = G.index.array;
    const shell = (off, keep, paint, rough) => {
      const map = new Map(), idx = [], pos = [], nor = [], si = [], sw = [], bp = [], A = G.attributes.skinIndex, W = G.attributes.skinWeight;
      const vid = i => { let k = map.get(i); if (k === undefined) { k = map.size; map.set(i, k); const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i); pos.push(x + nx * off, y + ny * off, z + nz * off); bp.push(x, y, z); nor.push(nx, ny, nz); for (const c of ['getX', 'getY', 'getZ', 'getW']) { si.push(A[c](i)); sw.push(W[c](i)); } } return k; };
      for (let t = 0; t < ix.length; t += 3) { const [a, b, c] = [ix[t], ix[t + 1], ix[t + 2]]; if (keep(P.getX(a), P.getY(a), P.getZ(a))) idx.push(vid(a), vid(b), vid(c)); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('bp', new THREE.Float32BufferAttribute(bp, 3));
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx);
      const m = new THREE.MeshStandardMaterial({ roughness: rough, side: THREE.DoubleSide });
      m.onBeforeCompile = s => {
        s.uniforms.uCa = this.uCa; s.uniforms.uCb = this.uCb; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bp;varying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=bp;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;uniform vec3 uCa,uCb;').replace('#include <color_fragment>', `{vec3 b=vB;vec3 c=vec3(0.);bool on=false;${paint} if(!on)discard;diffuseColor.rgb=c;}`);
      }; m.customProgramCacheKey = () => paint;
      const sk = new THREE.SkinnedMesh(g, m); sk.bind(src.skeleton, src.bindMatrix); sk.frustumCulled = false; sk.castShadow = false; sk.receiveShadow = true; src.parent.add(sk); return sk;
    };
    const LE = 'vec3(.115,.042,.018)';
    shell(.012, (x, y, z) => y > .75 && z > -.5 && z < .5, `
      vec2 q=vec2(b.z+.02,b.y-1.62);float r=max(abs(q.x)-.27,-q.y-.36);vec2 e=vec2(abs(q.x)-.27,-q.y-.36);float sd=length(max(e+.10,0.))+min(max(e.x+.10,e.y+.10),0.)-.10;
      if(sd<0.){on=true;c=sd>-.022?vec3(.86,.78,.62):mix(uCa,uCb,max(step(abs(abs(q.x)-.185),.022),step(abs(q.y+.27),.02)))*(.9+.1*sin((b.z+b.y)*160.)*sin((b.z-b.y)*160.));}
      else if(abs(b.z-.13)<.035&&b.y<1.3){on=true;c=${LE}*1.1;}`, .92);
    shell(.030, (x, y, z) => y > 1.0 && z > -.4 && z < .5, `
      float h=1.62-b.y;float mid=.10+h*.10;float w=.17-.10*smoothstep(.22,.42,h);float sd=max(abs(b.z-mid)-w,h-.42);
      if(sd<0.&&abs(b.x)>.05){on=true;c=${LE}*(sd>-.012?.6:1.);}`, .5);
    const strap = (e, w) => `abs(${e})<${w}`;
    shell(.007, (x, y, z) => z > .85 && y > 1.45, `
      vec2 r=vec2(b.z-1.08,b.y-2.12);float t=r.x*.62-r.y*.78,v=r.x*.78+r.y*.62;
      bool nose=${strap('t-.515+v*.16', .015)};bool brow=${strap('t-.100+v*.12', .010)}&&v>-.03;
      bool cheek=(${strap('v+.012+t*.085', .0095)}&&t>.03&&t<.615)&&abs(b.x)>.02;
      bool poll=${strap('t-.045', .012)}&&v>-.02;
      if((nose||brow||cheek||poll)&&b.y<2.150){on=true;c=${LE}*1.05;}`, .5);
    this.bits = new THREE.Group(); this.bits.matrixAutoUpdate = false; for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.031, .0042, 7, 20), new THREE.MeshStandardMaterial({ color: '#d6d8da', metalness: .9, roughness: .22 })); r.position.set(s * .103, 1.592, 1.424); r.rotation.y = Math.PI / 2 - s * .22; this.bits.add(r); } this.model.add(this.bits);
    // seat
    const g = new THREE.PlaneGeometry(1, 1, 16, 20), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) * 2, t = p.getY(i) + .5, z = -.25 + t * .50, w = (.155 - .075 * ss(.35, .85, t)) * (1 - .55 * ss(.12, 0, t));
      const top = 1.675 + .085 * ss(.30, 0, t) + .075 * ss(.68, .97, t) - .07 * ss(.96, 1, t) - .05 * ss(.05, 0, t);
      p.setXYZ(i, Math.sin(u * 1.45) * w * 1.05, top - (1 - Math.cos(u * 1.45)) * .10, z);
    } g.computeVertexNormals();
    const seat = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#5a2c17', roughness: .42, side: THREE.DoubleSide })); seat.castShadow = true;
    this.saddle = new THREE.Group(); this.saddle.add(seat); this.saddle.matrixAutoUpdate = false; this.model.add(this.saddle);
    // stirrups
    const st = new THREE.MeshStandardMaterial({ color: '#c9ccd0', metalness: .9, roughness: .25 }), lm = new THREE.MeshStandardMaterial({ color: '#4a2413', roughness: .5 });
    this.stirrups = [-1, 1].map(s => { const k = new THREE.Group(); const i = new THREE.Mesh(new THREE.TorusGeometry(.062, .008, 6, 18), st); i.scale.set(1, 1.15, 1); i.rotation.y = Math.PI / 2; const l = new THREE.Mesh(new THREE.BoxGeometry(.008, .46, .03).translate(0, .30, 0), lm); k.add(i, l); k.position.set(s * .355, 1.03, .10); l.rotation.z = s * .10; this.saddle.add(k); return k; });
    this.reinGeo = new THREE.BufferGeometry(); this.reinGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * (REIN + 1) * 4 * 3), 3)); const I = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < REIN; k++) for (let c = 0; c < 4; c++) { const o = r * (REIN + 1) * 4, a = o + k * 4 + c, b = o + k * 4 + (c + 1) % 4; I.push(a, b, a + 4, b, b + 4, a + 4); }
    this.reinGeo.setIndex(I); this.reins = new THREE.Mesh(this.reinGeo, new THREE.MeshStandardMaterial({ color: '#4a2413', roughness: .55, side: THREE.DoubleSide })); this.reins.frustumCulled = false;
  }
  /** a ring of flowers measured from the neck's own skin, so it rests on the coat */
  wearGarland(geo) {
    if (this.garland) return; const P = this.lods[0][1].attributes.position, c = new V(0, 1.47, .60), n = new V(0, .62, .78).normalize(), m = new V().crossVectors(n, new V(1, 0, 0)).normalize(), B = 22, R = new Array(B).fill(0), q = new V(); for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i).sub(c); if (Math.abs(q.dot(n)) > .035 || q.length() > .55) continue; const a = Math.atan2(q.dot(m), q.x), b = Math.round((a / 6.283 + 1) * B) % B; R[b] = Math.max(R[b], Math.hypot(q.x, q.dot(m))); }
    const col = ['#ff5d73', '#fff3d0', '#ff9a3d', '#ffd7e2', '#f6d04d'].map(k => new THREE.Color(k)), parts = [], w = new THREE.Object3D(); for (let i = 0; i < B * 2; i++) { const b = i / 2, r = (R[Math.floor(b) % B] + R[Math.ceil(b) % B]) / 2 || .3, a = b / B * 6.283, d = new V(Math.cos(a), 0, 0).addScaledVector(m, Math.sin(a)); w.position.copy(c).addScaledVector(d, r + .012).addScaledVector(n, (i % 2 ? .02 : -.02)); w.quaternion.setFromUnitVectors(new V(0, 1, 0), d); w.rotateY(i); w.scale.setScalar(.85); w.updateMatrix(); const f = geo.clone().applyMatrix4(w.matrix), k = col[i % 5]; f.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: f.attributes.position.count }, () => [k.r, k.g, k.b]).flat(), 3)); parts.push(f); } const g = this.garland = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .7 })); g.castShadow = true; g.matrixAutoUpdate = false; this.model.add(g);
  }
  /** matrix that carries a bind-pose point on the back to where it is now (world) */
  backMatrix(out) { return out.multiplyMatrices(this.spine.matrixWorld, this.spineInv); }
  bit(side, out) { return out.set(side * .106, 1.575, 1.405).applyMatrix4(tmpM.multiplyMatrices(this.head.matrixWorld, this.headInv)); }
  /** points of her own coat that the reins stay clear of: neck, throat and shoulder, a list for each side, with a point a little further out for the direction */
  sides() {
    if (!this.sp) { const G = this.lods ? this.lods[0][1] : this.coat.geometry, P = G.attributes.position, N = G.attributes.normal, C = [new Map(), new Map()]; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = N.getX(i); if (z < .22 || y < .98 || Math.abs(x) < .025 || n * Math.sign(x) < .42 || Math.hypot(y - 1.58, z - 1.41) < .17) continue; const M = C[x > 0 ? 0 : 1], k = Math.round(y / .065) + '|' + Math.round(z / .065), o = M.get(k); if (!o || Math.abs(P.getX(o.i)) < Math.abs(x)) M.set(k, { i, x: Math.abs(x), P, N, m: this.coat, p: new V(), n: new V() }); }
      { const m = this.hair, Q = m.geometry.attributes.position; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i); if (z < .30 || z > 1.25 || y < 1.2 || Math.abs(x) < .04) continue; const M = C[x > 0 ? 0 : 1], o = M.get(Math.round(y / .065) + '|' + Math.round(z / .065)); if (o && o.x < Math.abs(x)) Object.assign(o, { i, x: Math.abs(x), P: Q, m, N: null, s: Math.sign(x) }); } } // the mane lies on one side: the rein goes over it
      this.sp = C.map(M => [...M.values()]); }
    for (const l of this.sp) for (const q of l) { const m = q.m, W = m.matrixWorld; q.p.fromBufferAttribute(q.P, q.i); q.n.copy(q.p); q.N ? q.n.addScaledVector(tmp.fromBufferAttribute(q.N, q.i), .06) : q.n.x += q.s * .06; m.applyBoneTransform(q.i, q.p).applyMatrix4(W); m.applyBoneTransform(q.i, q.n).applyMatrix4(W).sub(q.p).normalize(); } return this.sp;
  }
  /** push a point out of the coat: a soft average of the nearest skin decides how deep it is and which way is out */
  clear(p, l, gap) { let w = 0, d = 0, best = 1e9, tan = 0; const n = this.cn ??= new V(); n.set(0, 0, 0); for (const q of l) { const x = p.x - q.p.x, y = p.y - q.p.y, z = p.z - q.p.z, e = x * x + y * y + z * z; if (e > .20) continue; const h = x * q.n.x + y * q.n.y + z * q.n.z, t = e - h * h, k = 1 / (t + e * .15 + .0012) ** 2; w += k; d += h * k; n.addScaledVector(q.n, k); if (t < best) { best = t; tan = t; } } if (!w || tan > .017) return 0; d /= w; const o = (gap - d) * ss(.017, .008, tan); if (o > 0) p.addScaledVector(n.normalize(), o); return o; }
  /** L, R: her left and right hand in the world, or null where the reins rest on the neck. Each runs down its own side, outside the neck, and never crosses */
  updateReins(L, R) { if (!this.reins) return;
    const a = this.reinGeo.attributes.position, A = new V(), B = new V(), J = this.rp ??= [0, 1, 2].map(() => Array.from({ length: REIN + 1 }, () => new V())), S = this.full && this.sides(), sx = Math.cos(this.yaw), sz = -Math.sin(this.yaw), T = new V(), size = this.size || 1;
    for (let r = 0; r < 2; r++) {
      const s = r ? -1 : 1, h = r ? R : L, l = J[r]; this.bit(s, A); if (h) B.copy(h); else B.set(s * .035, 1.80, .45).applyMatrix4(this.backMatrix(tmpM)); const low = ss(.25, 1.0, B.y - A.y - .1), sag = (h ? lerp(.055, .13, low) : .06) * size, out = (S ? .035 : .13) * size;
      for (let k = 0; k <= REIN; k++) { const t = k / REIN, e = Math.sin(t * Math.PI); l[k].lerpVectors(A, B, t); l[k].y -= e * sag; l[k].x += sx * out * e * s; l[k].z += sz * out * e * s; }
      if (S) for (let it = 0; it < 7; it++) { for (let k = 1; k < REIN; k++) this.clear(l[k], S[r], .036); if (it < 6) for (let k = 1; k < REIN; k++) { T.copy(l[k - 1]).add(l[k + 1]).multiplyScalar(.5); l[k].lerp(T, k > REIN - 3 ? .5 : .34); } }
    }
    // the end of the reins: a short loop from one hand to the other
    { const l = J[2], two = L && R && L.distanceTo(R) > .03; for (let k = 0; k <= REIN; k++) { const t = k / REIN; two ? l[k].lerpVectors(L, R, t) : l[k].copy(L || J[0][REIN]); if (two) { const e = Math.sin(t * Math.PI); l[k].y -= e * .085; l[k].x -= sz * -e * .03; l[k].z -= sx * e * .03; } } }
    for (let r = 0; r < 3; r++) for (let k = 0; k <= REIN; k++) { const M = J[r][k], o = r === 2 && !(L && R) ? 0 : 1; for (let c = 0; c < 4; c++) { const x = (c & 1 ? .0035 : -.0035) * o, y = (c & 2 ? .0085 : -.0085) * o; a.setXYZ(r * (REIN + 1) * 4 + k * 4 + c, M.x + sx * (c === 1 || c === 2 ? .0035 : -.0035) * o, M.y + y, M.z + sz * (c === 1 || c === 2 ? .0035 : -.0035) * o); } }
    a.needsUpdate = true; this.reinGeo.computeVertexNormals();
  }
  rear() { if (this.rearT < 0 && !this.air && this.speed < 1) this.rearT = 0; }
  animate(dt, t, windL) {
    const v = this.speed, sw = this.swim || 0, A = this.act;
    const wT = ss(1.7, 2.5, v), wG = ss(4.8, 6.4, v), mv = Math.max(ss(.04, .55, v), Math.min(1, Math.abs(this.turn) * 1.2) * .7);
    let walk = mv * (1 - wT), trot = mv * wT * (1 - wG), gal = mv * wG, still = 1 - mv;
    const D = n => A[n].getClip().duration;
    const vv = Math.max(v, Math.abs(this.turn) * .8);
    let rate = 0; const sum = walk + trot + gal + 1e-6;
    rate = (1 / this.size) * (walk * vv / (GAIT.Walk * D('Walk')) + trot * vv / (GAIT.Trot * D('Trot')) + gal * Math.max(6.5, vv) / (GAIT.Gallop * D('Gallop'))) / sum;
    if (sw > .3) { rate = .9 + v * .12; const k = sw; trot = Math.max(trot, k); walk *= 1 - k; still *= 1 - k; }
    if (this.air) { rate *= .28; }
    this.phase = (this.phase + rate * dt) % 1;
    if (this.rearT >= 0) { this.rearT += dt; if (this.rearT > D('Rear')) this.rearT = -1; }
    const rw = this.rearT < 0 ? 0 : ss(0, .25, this.rearT) * ss(D('Rear'), D('Rear') - .35, this.rearT);
    const gz = this.graze * still, set = (n, w, time) => { A[n].setEffectiveWeight(w * (n === 'Rear' ? 1 : 1 - rw)); A[n].time = time; };
    this.idleT += dt;
    set('Walk', walk, this.phase * D('Walk')); set('Trot', trot, this.phase * D('Trot')); set('Gallop', gal, this.phase * D('Gallop'));
    set('Idle', still * (1 - this.graze), this.idleT % D('Idle')); set('Graze', gz, this.idleT % D('Graze')); set('Rear', rw, Math.max(0, Math.min(this.rearT, D('Rear') - .01)));
    // undo last frame's look-into-the-turn first: the mixer skips bones whose clip value did not change, so the turns would add up and twist the neck
    if (this.neckQ) this.neck.forEach((n, i) => n.quaternion.copy(this.neckQ[i])); this.mixer.update(0); this.neckQ = this.neck.map((n, i) => (this.neckQ?.[i] || new THREE.Quaternion()).copy(n.quaternion)); this.head.scale.setScalar(this.headK);
    // look into the turn; ease the head up when swimming
    for (const n of this.neck) { n.rotateOnWorldAxis(tmp.set(0, 1, 0), THREE.MathUtils.clamp(this.turn * .11, -.16, .16)); }
    this.uT.value = t; this.uWindL.value.copy(windL);
    this.root.position.copy(this.pos); this.root.rotation.set(this.pitch, this.yaw, this.roll); this.root.updateMatrixWorld(true);
    if (this.saddle) { this.saddle.matrix.copy(this.backMatrix(tmpM)).premultiply(this.model.matrixWorld.clone().invert()); this.saddle.updateMatrixWorld(true); this.bits.matrix.multiplyMatrices(this.head.matrixWorld, this.headInv).premultiply(this.model.matrixWorld.clone().invert()); this.bits.updateMatrixWorld(true); }
    if (this.garland) { this.garland.matrix.multiplyMatrices(this.neck[0].matrixWorld, this.neckInv).premultiply(this.model.matrixWorld.clone().invert()); this.garland.updateMatrixWorld(true); }
    // footfalls: from the hooves themselves, so sound, prints and splashes all agree
    const inv = this.root.matrixWorld.clone().invert();
    this.hoof.forEach((h, i) => {
      h.getWorldPosition(tmp); const w = tmp.clone(); const y = tmp.applyMatrix4(inv).y, d = y < HOOF_DOWN[i] + (v > 5 ? .05 : 0);
      if (d && !this.down[i] && !this.air && mv > .3) this.onHoof?.(w, i, v); this.down[i] = d || (this.down[i] && y < HOOF_DOWN[i] + .04);
    });
  }
}
