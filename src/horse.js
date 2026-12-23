import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { clone as cloneSkinned } from '../lib/utils/SkeletonUtils.js';
import { smooth as ss } from './island.js';
import { horseCoat } from './genes.js';
import { CLOTHS } from './sights.js';
import { Motion } from './gait.js';

const V = THREE.Vector3, tmp = new V(), tmpM = new THREE.Matrix4();
const REIN = 18, lerp = THREE.MathUtils.lerp; // pieces in a rein

/** the clip artist let the neck pull at the skull; with the head right down the eyes left their sockets. Bone does not bend: everything ahead of the poll belongs to the head alone */
function stiffSkull(gltf) {
  if (stiffSkull.done) return; stiffSkull.done = 1; gltf.scene.traverse(m => {
    if (!m.isSkinnedMesh || !['Coat', 'Hair'].includes(m.material.name)) return; const g = m.geometry, P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight, id = n => m.skeleton.bones.findIndex(b => b.name === n), hd = id('Head'), nk = [1, 2, 3].map(i => id('Neck' + i)), get = ['getX', 'getY', 'getZ', 'getW'], set = ['setX', 'setY', 'setZ', 'setW'];
    for (let i = 0; i < P.count; i++) { const z = P.getZ(i); if (z < 1.09 || P.getY(i) < 1.4) continue; const r = ss(1.09, 1.20, z); let f = 0, at = -1; for (let k = 0; k < 4; k++) { const j = J[get[k]](i), w = W[get[k]](i); if (w > 0 && nk.includes(j)) { f += w * r; W[set[k]](i, w * (1 - r)); } else if (j === hd && w > 0) at = k; } if (!f) continue; if (at < 0) { at = 0; for (let k = 1; k < 4; k++) if (W[get[k]](i) < W[get[at]](i)) at = k; if (W[get[at]](i) > .02) continue; J[set[at]](i, hd); W[set[at]](i, 0); } W[set[at]](i, W[get[at]](i) + f); }
  });
}
/** a foal is not a small horse: long legs, a narrow tucked-up body, a short nose. f: 1 newborn .. 0 grown. The same bend is done to the skin (in the shaders) and to the bones */
const FOAL = 'uniform float uFoal;uniform float uBreath;uniform vec3 uTw;vec3 foal(vec3 p){float f=uFoal;if(f<=0.)return p;vec3 q=p;q.y+=f*(.17*min(p.y,.95)+.05*smoothstep(1.40,1.05,p.y)*smoothstep(.80,.98,p.y));q.x*=1.-f*.15*smoothstep(.70,1.,p.y)*smoothstep(1.25,.95,p.z);q.z-=f*.10*clamp(p.z,-.62,.55);if(p.z>1.18){float e=max(0.,(p.z-1.141)*.62-(p.y-2.048)*.78-.22)*.16*f;q.y+=e*.78;q.z-=e*.62;}return q;}';
const foal = (x, y, z, f, o) => { const Y = y + f * (.17 * Math.min(y, .95) + .05 * ss(1.40, 1.05, y) * ss(.80, .98, y)), Z = z - f * .10 * Math.min(.55, Math.max(-.62, z)), e = z > 1.18 ? Math.max(0, (z - 1.141) * .62 - (y - 2.048) * .78 - .22) * .16 * f : 0; return o.set(x * (1 - f * .15 * ss(.70, 1, y) * ss(1.25, .95, z)), Y + e * .78, Z - e * .62); };
export class Horse {
  constructor(gltf, lod, { id = 0, g, sex = 'f', age = 3, name = '', tame = false, dam = 0, sire = 0 } = {}) {
    Object.assign(this, { id, g, sex, age, dam, sire, fed: .8, wait: 0, turf: true, pen: 0 }); const tacked = tame && age >= 3;
    this.uC = { body: { value: new THREE.Color() }, pts: { value: new THREE.Color() }, k: { value: new THREE.Vector4() }, seed: { value: id * 7.31 % 50 }, lid: { value: new THREE.Color() } };
    stiffSkull(gltf); this.root = new THREE.Group(); this.model = cloneSkinned(gltf.scene); this.name = name; this.tame = tame; this.wild = !tame; this.buck = 0; this.root.add(this.model); this.root.rotation.order = 'YXZ';
    this.pos = new V(); this.yaw = 0; this.speed = 0; this.vy = 0; this.lift = 0; this.air = false; this.phase = 0; this.pitch = 0; this.roll = 0; this.turn = 0;
    this.graze = 0; this.rearT = -1; this.idleT = 0; this.onHoof = null;
    this.bone = n => this.model.getObjectByName(n);
    this.hoof = ['Front_Hoof_L', 'Front_Hoof_R', 'Hind_Hoof_L', 'Hind_Hoof_R'].map(this.bone); this.spine = this.bone('Spine'); this.chest = this.bone('Chest'); this.head = this.bone('Head'); this.neck = [1, 2, 3].map(i => this.bone('Neck' + i));
    this.uCa = { value: new THREE.Color(CLOTHS[0][1]) }; this.uCb = { value: new THREE.Color(CLOTHS[0][2]) }; this.cloth = 0; this.uWindL = { value: new V() }; this.uT = { value: 0 };
    this.model.traverse(m => {
      if (!m.isMesh) return; m.material = m.material.clone(); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      const n = m.material.name;
      if (n === 'Lash' || n === 'Shoe' || n === 'Sole') { m.castShadow = false; (this.small ??= []).push(m); }
      if (n === 'Eye_Brown') { m.castShadow = false; this.eyes(m.material); }
      if (n === 'Coat') { this.coat = m; m.material.envMapIntensity = .75; m.material.roughness = .54; m.material.normalScale.setScalar(.62); this.coatShader(m.material); }
      if (n === 'Hair') { this.hair = m; m.material.envMapIntensity = 1.25; this.hairWind(m.material); }
    });
    // one skeleton for all eight parts, and the foal's shape in every shader
    this.uFoal = { value: 0 }; this.uBreath = { value: 0 }; this.uTw = { value: new V() }; let sk = null; this.root.updateMatrixWorld(true); this.model.traverse(m => { if (!m.isSkinnedMesh) return; if (sk) m.bind(sk, m.bindMatrix); else { sk = this.sk = m.skeleton; sk.boneInverses = sk.boneInverses.map(b => b.clone()); } const M = m.material, old = M.onBeforeCompile, key = M.customProgramCacheKey?.() || '', co = m === this.coat; M.onBeforeCompile = (s, r) => { old?.call(M, s, r); s.uniforms.uFoal = this.uFoal; s.uniforms.uBreath = this.uBreath; s.uniforms.uTw = this.uTw; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + FOAL).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=foal(transformed);' + (co ? 'transformed+=normal*uBreath*smoothstep(-.62,-.30,position.z)*smoothstep(.35,.05,position.z)*smoothstep(.85,1.05,position.y)*smoothstep(1.50,1.30,position.y);if(uTw.x>0.){vec2 tw=vec2(position.z-uTw.y,position.y-1.28);transformed+=normal*uTw.x*sin(tw.x*70.+tw.y*30.+uTw.x*900.)*exp(-dot(tw,tw)*45.)*step(0.,position.x*uTw.z);}' : '')); }; const k2 = 'f' + (['Coat', 'Hair', 'Eye_Brown'].includes(M.name) ? key : 'plain' + (co ? 1 : 0)); M.customProgramCacheKey = () => k2; });
    this.bind = this.sk.bones.map(b => b.getWorldPosition(new V())); this.spineInv = new THREE.Matrix4(); this.headInv = new THREE.Matrix4(); this.neckInv = new THREE.Matrix4();
    this.lods = [this.coat, this.hair].map((m, i) => { const g = new THREE.BufferGeometry(); for (const k in m.geometry.attributes) g.setAttribute(k, m.geometry.attributes[k]); g.setIndex(new THREE.BufferAttribute(lod[i], 1)); return [m, m.geometry, g]; });
    this.motion = new Motion(this.bone, gltf); this.grow(age); if (tacked) this.tack();
  }
  /** foals are smaller, longer in the leg and rounder in the head; greys are born dark and turn white */
  grow(age) {
    this.age = Math.min(3, Math.max(0, age)); this.size = [.52, .70, .86, 1][Math.floor(this.age)]; this.root.scale.setScalar(this.size); const c = this.look = horseCoat(this.g, this.age); this.uC.body.value.setRGB(...c.body); this.uC.pts.value.setRGB(...c.pts); this.uC.lid.value.copy(this.uC.body.value).lerp(new THREE.Color(1, 1, 1), c.grey * .55).multiplyScalar(.42); this.uC.k.value.set(c.points, c.dun, c.tob, c.grey); this.hair.material.color.setRGB(...c.hair); this.headK = 1 + (3 - this.age) * .055;
    const f = this.uFoal.value = [1, .6, .25, 0][Math.floor(this.age)], B = this.sk.bones, W = this.bind.map(p => foal(p.x, p.y, p.z, f, new V())); B.forEach((b, i) => { const u = B.indexOf(b.parent); b.position.copy(W[i]); if (u >= 0) b.position.sub(W[u]); this.sk.boneInverses[i].makeTranslation(-W[i].x, -W[i].y, -W[i].z); }); for (const [m, b] of [[this.spineInv, this.spine], [this.headInv, this.head], [this.neckInv, this.neck[0]]]) { const p = W[B.indexOf(b)]; m.makeTranslation(-p.x, -p.y, -p.z); } this.bone('Tail1').scale.setScalar(1 - .42 * f); this.motion.measure(f);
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
          float lo=smoothstep(.95,.35,b.y),dust=smoothstep(.62,.04,b.y+(w-.5)*.30)*(.35+.45*n3(b*21.));c*=1.-.13*lo*uK.w-.10*smoothstep(1.42,1.56,b.z)*uK.w;
          // the big muscles: shoulder line, elbow, flank, the groove of the thigh and of the neck
          float ax=abs(b.x),mus=.16*exp(-pow((b.z-.30-(b.y-1.2)*.34)*13.,2.))*smoothstep(.95,1.1,b.y)*smoothstep(1.62,1.45,b.y)*step(.08,ax)+.17*exp(-pow((b.z+.36+(b.y-1.15)*.55)*11.,2.))*smoothstep(.80,.95,b.y)*smoothstep(1.45,1.25,b.y)*step(.08,ax)+.13*exp(-pow((b.z+.74-(b.y-1.1)*.12)*17.,2.))*smoothstep(.85,1.,b.y)*smoothstep(1.42,1.25,b.y)+.14*exp(-pow((b.y-1.50-(b.z-.62)*.95)*15.,2.))*smoothstep(.55,.70,b.z)*smoothstep(1.06,.95,b.z);
          c*=1.-mus;c=mix(c,vec3(.55,.43,.29)*(.55+.45*max(c.r,.4)),dust*.42);
          diffuseColor.rgb*=c; }`)
        .replace('#include <opaque_fragment>', '{float nv=1.-saturate(dot(normalize(vNormal),normalize(vViewPosition)));outgoingLight+=reflectedLight.indirectDiffuse*nv*nv*nv*.55+reflectedLight.directDiffuse*nv*nv*.22;}\n#include <opaque_fragment>');
    }; mat.customProgramCacheKey = () => 'genome2';
  }
  /** nearby horses use the full mesh, the rest a lighter index list over the same vertices */
  detail(full) { if (full !== this.full) { this.full = full; for (const [m, a, b] of this.lods) m.geometry = full ? a : b; for (const m of this.small) m.visible = full; if (full && !this.shade) { const mt = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); this.shade = this.lods.map(([m, , b]) => { const q = new THREE.SkinnedMesh(b, mt); q.bind(m.skeleton, m.bindMatrix); q.castShadow = true; q.frustumCulled = false; m.parent.add(q); return q; }); } this.shade?.forEach(q => { q.visible = full; }); this.coat.castShadow = this.hair.castShadow = !full; } }
  /** a horse's eye: deep brown, a long level pupil, the wet dark rim of the lids, one small light. It blinks with the skin of the lid */
  eyes(mat) {
    mat.map = null; mat.clearcoat = 0; mat.envMapIntensity = .22; mat.roughness = .24; mat.color.set('#fff'); this.uBlink = { value: 0 };
    mat.onBeforeCompile = s => { s.uniforms.uBlink = this.uBlink; s.uniforms.uSkin = this.uC.lid; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=vec2(1.268-position.z,position.y-1.954)*26.;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vE;uniform float uBlink;uniform vec3 uSkin;float lidK;').replace('#include <color_fragment>', `{vec2 p=vec2(vE.x*.97+vE.y*.24,vE.y*.97-vE.x*.24),w=vec2(vE.x+vE.y,vE.y-vE.x)*.7071;float r=length(p),a=atan(p.y,p.x);float fib=.5+.5*sin(a*46.+sin(a*17.)*2.);
        vec3 c=mix(vec3(.105,.044,.016),vec3(.030,.013,.006),smoothstep(.15,.80,r))*(.84+.32*fib*smoothstep(.2,.45,r));
        vec2 q=vec2(p.x/.44,p.y/.185);q.y+=q.x*q.x*.18;float pu=smoothstep(1.12,.86,length(q));c=mix(c,vec3(.0035,.004,.006),pu);
        c=mix(c,vec3(.004,.003,.003),smoothstep(.80,.96,r));
        c*=mix(.30,1.,smoothstep(.75,.05,w.y));
        float lid=1.02-uBlink*1.9;lidK=smoothstep(lid-.03,lid+.03,w.y+w.x*w.x*.18);float low=smoothstep(-.96+uBlink*.22,-1.02+uBlink*.22,w.y-w.x*w.x*.1);lidK=max(lidK,low);c=mix(c,uSkin*(.86+.07*sin(w.y*26.+w.x*w.x*3.)),lidK);diffuseColor.rgb=c;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.8,lidK);')
      .replace('#include <opaque_fragment>', '{vec3 e=normalize(vNormal);float up=dot(e,normalize(vec3(.20,.66,.72)));outgoingLight+=(vec3(.95,.98,1.)*smoothstep(.978,.992,up)*.75+vec3(.20,.25,.30)*smoothstep(.60,.97,up)*.10)*(1.-lidK);}\n#include <opaque_fragment>'); };
    mat.customProgramCacheKey = () => 'eye3';
  }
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
      const s = r ? -1 : 1, h = r ? R : L, l = J[r]; this.bit(s, A); if (h) B.copy(h); else if (this.neckInv) B.set(s * .030, 1.845, .43).applyMatrix4(this.nkM = (this.nkM ??= new THREE.Matrix4()).multiplyMatrices(this.neck[0].matrixWorld, this.neckInv)); else B.set(s * .035, 1.68, .45).applyMatrix4(this.backMatrix(tmpM)); // left alone they lie over the neck, whatever the neck does
      const low = ss(.25, 1.0, B.y - A.y - .1), sag = (h ? lerp(.055, .13, low) : .06) * size, out = (S ? .035 : .13) * size;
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
    this.head.scale.setScalar(this.headK); this.uT.value = t; this.uWindL.value.copy(windL);
    this.root.position.copy(this.pos); this.root.rotation.set(this.pitch, this.yaw, this.roll); this.root.updateMatrix();
    if (this.rearT >= 0) { this.rearT += dt; if (this.rearT > 2.6) this.rearT = -1; } this.motion.update(this, dt, t); { const L = this.motion.life; this.uTw.value.set(L.tw < .4 ? Math.sin(L.tw / .4 * Math.PI) * .007 : 0, L.twZ || 0, L.twS || 1); } this.uBreath.value = (Math.sin(this.motion.life.breath) * .5 + .5) * (.006 + this.motion.life.ex * .010); this.uBlink.value = Math.sin(Math.min(1, this.motion.life.blink / .24) * Math.PI); this.root.updateMatrixWorld(true);
    if (this.saddle) { this.saddle.matrix.copy(this.backMatrix(tmpM)).premultiply(this.model.matrixWorld.clone().invert()); this.saddle.updateMatrixWorld(true); this.bits.matrix.multiplyMatrices(this.head.matrixWorld, this.headInv).premultiply(this.model.matrixWorld.clone().invert()); this.bits.updateMatrixWorld(true); }
    if (this.garland) { this.garland.matrix.multiplyMatrices(this.neck[0].matrixWorld, this.neckInv).premultiply(this.model.matrixWorld.clone().invert()); this.garland.updateMatrixWorld(true); }
  }
}
