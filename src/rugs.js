// What a horse wears against the weather: a fly mask, a rain rug, a blanket from the ears to the tail. Cut out of its own coat like the tack, so it moves with the skin.
// And the lantern that hangs beside the saddle horn.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { furNoise, lamp } from './hair.js';
import { BUMP } from './dress.js';
import { BELLY } from './tack.js';
import { sky } from './island.js';
const V = THREE.Vector3, { abs, max, min, sin, cos, sign, PI, hypot } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const GET = ['getX', 'getY', 'getZ', 'getW'], F = (a, n) => new THREE.Float32BufferAttribute(a, n);
/** the lower face is drawn a little shorter than it was modelled, see face() in horse.js */
const FACE = 'if(bp.z>1.18){float e=max(0.,(bp.z-1.141)*.62-(bp.y-2.048)*.78-.22)*.17;transformed.y+=e*.78;transformed.z-=e*.62;}';

let RUG = null, MASK = null;
/** 0 what covers it, 1 the straps under the belly */
const OFF = [.0205, .0115];
/** half as wide as the body is, at its widest, every ten centimetres: below that the cloth hangs straight down */
function widest(P) { const W = new Array(22).fill(0), at = z => min(21, max(0, (z + 1) * 10)); for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 1.02 || y > 1.5) continue; const k = Math.round(at(P.getZ(i))); W[k] = max(W[k], abs(P.getX(i))); } for (let n = 0; n < 2; n++) W.forEach((w, k) => { W[k] = max(w, ((W[k - 1] ?? w) + (W[k + 1] ?? w)) / 2); }); return z => { const q = at(z), k = Math.floor(q), f = q - k; return W[k] * (1 - f) + (W[k + 1] ?? W[k]) * f; }; }
function rugGeo(G, bones) {
  if (RUG) return RUG; const P = G.attributes.position, N = G.attributes.normal, A = G.attributes.skinIndex, W = G.attributes.skinWeight, ix = G.index.array, wide = widest(P), map = new Map(), pos = [], nor = [], bp = [], dr = [], si = [], sw = [], idx = [];
  const inside = [(x, y, z, nx) => z < 1.12 && y > .97 && !(z > .9 && y < 1.35) && !(z > 1.0 && y < 1.62) && !(y < 1.30 && nx * sign(x) < -.12 && z < .3), (x, y, z) => y < 1.22 && y > .80 && z > -.36 && z < .10 && abs(x) < .335];
  /* what hangs down follows the hips and the chest, not the leg underneath: the thigh swings inside it */
  const id = n => bones.findIndex(b => b.name === n), home = bones.map(b => /^Hind_/.test(b.name) ? id('Hips') : /^Front_/.test(b.name) ? id('Chest') : -1), skin = (i, k, y) => { const M = new Map(), hang = k ? 0 : ss(1.42, 1.17, y) * .92, add = (j, w) => w > 0 && M.set(j, (M.get(j) || 0) + w); for (const g of GET) { const j = A[g](i), w = W[g](i), m = home[j] < 0 ? 0 : hang; add(j, w * (1 - m)); if (m) add(home[j], w * m); } const L = [...M].sort((a, b) => b[1] - a[1]).slice(0, 4), s = L.reduce((a, q) => a + q[1], 0) || 1; for (let n = 0; n < 4; n++) { si.push(L[n]?.[0] || 0); sw.push((L[n]?.[1] || 0) / s); } };
  const vid = (i, k) => { const key = i * 2 + k; let v = map.get(key); if (v === undefined) { map.set(key, v = pos.length / 3); const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = [N.getX(i), N.getY(i), N.getZ(i)]; pos.push(x + n[0] * OFF[k], y + n[1] * OFF[k], z + n[2] * OFF[k]); nor.push(...n); bp.push(x, y, z, k); const kn = ss(-.62, -.48, z) * ss(-.05, -.15, z), w0 = wide(z), w1 = w0 + kn * max(0, .356 - w0); /* room for the knee of the hind leg, which comes far forward in a gallop */ dr.push(k ? 0 : sign(x) * max(0, w1 - abs(x)) * (ss(1.30, 1.14, y) * (1 - kn) + ss(1.48, 1.32, y) * kn) * ss(.52, .36, z) * ss(-.92, -.76, z)); skin(i, k, y); } return v; };
  for (const k of [0, 1]) for (let t = 0; t < ix.length; t += 3) if ([0, 1, 2].every(q => { const i = ix[t + q]; return inside[k](P.getX(i), P.getY(i), P.getZ(i), N.getX(i)); })) idx.push(vid(ix[t], k), vid(ix[t + 1], k), vid(ix[t + 2], k));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', F(pos, 3)); g.setAttribute('normal', F(nor, 3)); g.setAttribute('bp', F(bp, 4)); g.setAttribute('dr', F(dr, 1)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', F(sw, 4)); g.setIndex(idx); return RUG = g;
}
const RUGDRAW = `
varying vec4 vB;uniform vec4 uRug,uWet,uTk;uniform highp sampler3D uFur;float ro,me;${BUMP}
float sq(vec2 p,vec2 a,vec2 b,vec2 c){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.),e=length(p-a-d*t);d=c-b;t=clamp(dot(p-b,d)/dot(d,d),0.,1.);return min(e,length(p-b-d*t));}
float rnd(vec2 p){return fract(sin(dot(p,vec2(41.3,17.7)))*4375.5);}
vec3 leather(float d,vec4 n){vec3 c=vec3(.105,.045,.020)*(1.25+.7*n.r);return c*(1.-.5*smoothstep(-.004,0.,d));}`;
/* sd: outside the piece where above 0 */
const RUGPAINT = `float hH=0.;{vec3 b=vB.xyz,c=vec3(.1);float ax=abs(b.x),sd=1.;ro=.6;me=0.;vec4 n=cn(b*30.),n2=cn(b*110.),n3=cn(b*7.);bool fur=uRug.x>1.5;
  if(vB.w>.5){ /* straps under the belly; a girth does the same */
    if(uTk.y>.5&&!fur)discard;float d=min(abs(b.z+.13),fur?abs(b.z-.03):1.);if(fur)d=min(d,abs(b.z+.29));d-=.0145;if(d>0.||uTk.y>.5&&b.z>-.2)discard;c=fur?vec3(.40,.33,.23)*(.6+.5*n.r)*(.85+.15*sin(b.x*900.)):leather(d,n);ro=fur?.95:.5;hH=-smoothstep(-.005,0.,d)*.002;
  }else{
    float tail=-min(length(vec3(ax,b.y-1.500,b.z+.945))-.094,max(max(ax-.074,b.y-1.500),b.z+.80));
    if(fur){float u=(b.z-.60)*.63+(b.y-1.50)*.777;sd=max(1.035+.105*smoothstep(.22,.50,b.z)+.05*smoothstep(-.62,-.90,b.z)-b.y,u-.615);sd=max(sd,b.z>.90?1.40-b.y:-1.);}
    else sd=max(1.115+.012*sin(b.z*9.)-b.y+.05*smoothstep(-.62,-.90,b.z)-.05*smoothstep(-.05,.2,b.z),b.z-.300+(1.62-b.y)*.16);
    sd=max(sd,tail);if(sd>0.)discard;float e=-sd;
    if(fur){ /* goat skins, no two alike, sewn together with horsehair; a bound edge of sailcloth */
      vec2 q=vec2(b.z+b.x*.05*sign(b.x),b.y+.0)*vec2(3.3,3.9);vec4 wp=cn(b*3.4+2.);q+=(wp.rg-.5)*vec2(1.5,1.9)+(cn(b*11.).rg-.5)*.22;q.x+=.5*mod(floor(q.y),2.);vec2 g=floor(q),f=fract(q);float id=rnd(g+sign(b.x)*3.),seam=min(min(f.x,1.-f.x)*.303,min(f.y,1.-f.y)*.256);
      vec4 h=cn(b*vec3(150.,26.,150.)+vec3(0.,id*9.,0.)),h2=cn(b*vec3(62.,13.,62.)+4.);float w=clamp(1.6-length(fwidth(b))*150.,0.,1.);
      c=mix(vec3(.330,.235,.145),vec3(.475,.380,.265),smoothstep(.10,.75,id));c=mix(c,vec3(.150,.094,.054),smoothstep(.80,.86,id)*.75);c=mix(c,c*vec3(.66,.60,.54),smoothstep(.45,.75,cn(b*5.+id*9.).b)*.55);c*=.52+.62*h2.r+.60*(h.r-.35)*w+.14*n3.g;c=mix(c,c*vec3(1.25,1.18,1.05)+.03,smoothstep(.55,.85,h.g)*.6*w);
      c*=1.-.52*smoothstep(.013,.0,seam);hH=(h.r*.0060+h2.r*.0075)*w-.0045*smoothstep(.016,.0,seam);ro=1.;
      if(e<.024){float z=e/.024;c=vec3(.46,.38,.26)*(.62+.42*n.r)*(.90+.12*sin((b.x+b.y+b.z)*820.)*w);c*=1.-.35*smoothstep(.80,1.,z);hH=sqrt(max(0.,1.-pow(z*2.-1.,2.)))*.0032;float st=smoothstep(.0018,.0007,abs(e-.0195))*step(0.,sin((b.y+b.z)*520.));c=mix(c,vec3(.09,.06,.04),st*.8);ro=.95;}
      float cl=ax-.007;if(b.z>.52&&cl<.0&&b.y<1.62){c*=.45;hH-=.003;} /* where it closes, down the chest */
      if(b.z>.5&&b.y<1.50){vec2 k=vec2(b.x,fract((b.y-1.145)/.095)*.095-.0475);if(abs(k.y)<.0075&&ax<.052){c=leather(abs(k.y)-.0075,n);hH=.004;ro=.5;}if(length(k-vec2(.030,0.))<.0105){c=vec3(.42,.27,.13)*(.7+.5*n.g);hH=.008;ro=.5;}}
    }else{ /* sailcloth, waxed until the water runs off: creases go pale, the edge is bound in hide */
      float wv=sin((b.y+ax*.6)*1500.)*sin(b.z*1500.),w=clamp(1.5-length(fwidth(b))*420.,0.,1.),cr=ridge(n3.r)*smoothstep(.35,.7,n3.b);c=vec3(.150,.132,.066)*(.74+.36*n.r+.26*n3.g)*(1.+.10*wv*w);c=mix(c,c*1.45+.012,smoothstep(.55,.95,cr)*.5);ro=.50+.20*n.g;hH=(n3.r*.0060+n.r*.0010)+wv*.0002*w;
      float s1=abs(b.z+.36-.04*(1.6-b.y)),s2=max(ax,1.3-b.y);float s=min(s1,s2);c*=1.-.40*smoothstep(.0045,.0,s);hH+=.0018*smoothstep(.016,.012,s);c=mix(c,vec3(.44,.36,.24),smoothstep(.0014,.0005,abs(s-.0085))*step(0.,sin((b.y+b.z+b.x)*560.))*.65);
      if(e<.019){float z=e/.019;c=leather(-.02,n)*(1.-.4*smoothstep(.8,1.,z));c=mix(c,vec3(.44,.36,.24),smoothstep(.0014,.0005,abs(e-.0145))*step(0.,sin((b.y-b.z)*640.))*.6);hH=sqrt(max(0.,1.-pow(z*2.-1.,2.)))*.0026;ro=.48;}
      float wet=uWet.w,bd=cn(b*vec3(260.,150.,260.)).r;c*=mix(1.,.74,wet);ro=mix(ro,.20,wet);hH+=wet*smoothstep(.66,.80,bd)*.0016*clamp(1.4-length(fwidth(b))*260.,0.,1.);
    }
    { /* what buckles over it: girth, breast collar */ float d=1.;if(uTk.y>.5)d=max(abs(b.z-.235)-.030,b.y-1.34);if(uTk.w>.5&&fur)d=min(d,sq(b.zy,vec2(.30,1.50),vec2(.52,1.335),vec2(.76,1.235))-.0165);if(d<0.){c=leather(d,n);c=mix(c,vec3(.44,.36,.24),smoothstep(.0014,.0005,abs(d+.005))*step(0.,sin((b.y-b.z)*800.))*.7);hH=.004-smoothstep(-.005,0.,d)*.004;ro=.46;}else c*=1.-.35*smoothstep(.012,.0,d); }
    if(fur)c*=mix(1.,.80,uWet.w);
  }
  if(!gl_FrontFacing)c*=.42;diffuseColor.rgb=c;}`;
/** one mesh for one horse. rug: which one (1 rain, 2 fur), what the wind does with its edge, how much it may hang out beside the saddle */
export function rugs(src, geo, uWet, uTk, uBelly = { value: 0 }) {
  const uRug = { value: new THREE.Vector4(1, 0, 1, 0) }, m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = s => {
    lamp(s); Object.assign(s.uniforms, { uRug, uWet, uTk, uBelly, uWindT: sky.uTime, uFur: { value: furNoise() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bp;attribute float dr;varying vec4 vB;uniform vec4 uRug;uniform float uWindT;' + BELLY)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat hang=dr*mix(1.,uRug.z,smoothstep(-.17,-.03,bp.z));objectNormal=normalize(mix(objectNormal,vec3(sign(bp.x),.06,0.),clamp(abs(hang)*9.,0.,.85)));')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvB=bp;if(bp.w<.5){transformed.x+=hang;transformed+=normal*(uRug.x>1.5?.0060*smoothstep(.24,.34,abs(bp.z)):0.);
        float lo=smoothstep(1.24,1.04,bp.y)*step(.05,abs(dr))*uRug.y;transformed.x+=sign(bp.x)*lo*(.012+.014*sin(bp.z*13.+uWindT*9.));}transformed=belly(transformed);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + RUGDRAW).replace('#include <color_fragment>', RUGPAINT).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=ro;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=me;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumped(normal,hH);');
  }; m.customProgramCacheKey = () => 'rugs1'; const q = new THREE.SkinnedMesh(rugGeo(geo, src.skeleton.bones), m); q.bind(src.skeleton, src.bindMatrix); q.receiveShadow = true; q.visible = false; q.rug = uRug.value; return q;
}

// ---- the fly mask: one can see the eyes through it, and so can the horse ----
const EYE = [.150, 1.956, 1.272], CUP = .060;
function maskGeo(G) {
  if (MASK) return MASK; const P = G.attributes.position, N = G.attributes.normal, A = G.attributes.skinIndex, W = G.attributes.skinWeight, ix = G.index.array, map = new Map(), pos = [], nor = [], bp = [], si = [], sw = [], idx = []; let near = 0, nd = 9;
  const inside = i => { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = z - 1.08, b = y - 2.12, t = a * .62 - b * .78, v = a * .78 + b * .62; return y > 1.60 && z > .90 && t > -.26 && t < .46 && v > -.24 && (y > 2.10 || t > -.06); };
  const vid = i => { let v = map.get(i); if (v === undefined) { map.set(i, v = pos.length / 3); const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = [N.getX(i), N.getY(i), N.getZ(i)], o = .0060 + .0075 * ss(2.16, 2.08, y); pos.push(x + n[0] * o, y + n[1] * o, z + n[2] * o); nor.push(...n); bp.push(x, y, z, 0); for (const g of GET) { si.push(A[g](i)); sw.push(W[g](i)); } const d = hypot(x - EYE[0], y - EYE[1], z - EYE[2]); if (d < nd) { nd = d; near = i; } } return v; };
  for (let t = 0; t < ix.length; t += 3) if ([0, 1, 2].every(q => inside(ix[t + q]))) idx.push(vid(ix[t]), vid(ix[t + 1]), vid(ix[t + 2]));
  // a dome over each eye, so that no lash touches the net
  for (const sd of [-1, 1]) { const C = new V(sd * EYE[0], EYE[1], EYE[2]), n = new V(sd * .90, .22, .38).normalize(), u = new V(0, 1, 0).addScaledVector(n, -n.y).normalize(), w = new V().crossVectors(n, u), o = pos.length / 3, R = 7, S = 24; for (let r = 0; r <= R; r++) for (let k = 0; k < S; k++) { const q = r / R, a = k / S * 2 * PI, h = .031 * Math.sqrt(max(0, 1 - q * q * .94)) - .004, p = C.clone().addScaledVector(u, cos(a) * q * CUP).addScaledVector(w, sin(a) * q * CUP).addScaledVector(n, h), m = n.clone().addScaledVector(u, cos(a) * q * .9).addScaledVector(w, sin(a) * q * .9).normalize(); pos.push(p.x, p.y, p.z); nor.push(m.x, m.y, m.z); bp.push(p.x, p.y, p.z, 1 + q); for (const g of GET) { si.push(A[g](near)); sw.push(W[g](near)); } } for (let r = 0; r < R; r++) for (let k = 0; k < S; k++) { const a = o + r * S + k, b = o + r * S + (k + 1) % S; idx.push(a, a + S, b, b, a + S, b + S); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', F(pos, 3)); g.setAttribute('normal', F(nor, 3)); g.setAttribute('bp', F(bp, 4)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', F(sw, 4)); g.setIndex(idx); return MASK = g;
}
const MASKPAINT = `float hH=0.;{vec3 b=vB.xyz,c;float ax=abs(b.x),k=vB.w;ro=.8;vec4 n=cn(b*40.);vec2 r=vec2(b.z-1.08,b.y-2.12);float t=r.x*.62-r.y*.78,v=r.x*.78+r.y*.62,ear=smoothstep(2.125,2.140,b.y);
  float sd=max(max(t-.375+.05*ax*4.,-.018-t-ear*9.),-.178-v+.10*smoothstep(.10,.30,t)),rim=.0125,eye=length(vec3(ax,b.yz)-vec3(${EYE.map(q => q.toFixed(3)).join(',')}));
  if(k<.5&&(sd>0.||eye<${(CUP * .84).toFixed(4)}))discard;
  float e=k>.5?(2.-k)*${CUP.toFixed(3)}:-sd;bool band=e<(k>.5?.0095:rim);float hem=abs(b.y-2.128);if(k<.5&&hem<.0055&&t<.06)band=true;
  if(band){float z=k>.5?e/.0095:e/rim;c=vec3(.50,.42,.29)*(.62+.45*n.r);c*=1.-.35*smoothstep(.7,1.,z);hH=.0022*sqrt(max(0.,1.-pow(min(z,1.)*2.-1.,2.)));diffuseColor.a=1.;}
  else{vec2 g=vec2(b.y+b.x*.7,b.z+b.x*.35)*430.;float w=clamp(1.35-length(fwidth(g))*2.4,0.,1.);vec2 q=abs(fract(g)-.5);float th=smoothstep(.27,.40,max(q.x,q.y));c=vec3(.042,.034,.028)*(.7+.7*n.r)*mix(1.,.75+.6*th,w);diffuseColor.a=mix(.60,.24+.72*th,w)*(ear>.5?1.25:1.);hH=th*.0004*w;}
  if(!gl_FrontFacing)c*=.5;diffuseColor.rgb=c*mix(1.,.7,uWet.w);}`;
export function flyMask(src, geo, uWet) {
  const m = new THREE.MeshStandardMaterial({ transparent: true, side: THREE.FrontSide }); m.onBeforeCompile = s => {
    lamp(s); Object.assign(s.uniforms, { uWet, uFur: { value: furNoise() } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bp;varying vec4 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=bp;' + FACE);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vB;uniform vec4 uWet;uniform highp sampler3D uFur;float ro;' + BUMP).replace('#include <color_fragment>', MASKPAINT).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=ro;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumped(normal,hH);');
  }; m.customProgramCacheKey = () => 'flymask1'; const q = new THREE.SkinnedMesh(maskGeo(geo), m); q.bind(src.skeleton, src.bindMatrix); q.receiveShadow = true; q.visible = false; q.renderOrder = 1; return q;
}

// ---- the lantern: thin scraped hide in a wooden frame, coconut fat and a wick ----
/** where it hangs, seen from the back of the horse (its right side), and how long the strap is */
export const HOOK = [-.262, 1.640, .405]; const DROP = .055, H_ = .125;
let LAMP = null;
function lampGeo() {
  if (LAMP) return LAMP; const L = [], put = (g, c, f) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, p = g.attributes.position, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = (f || .92) + .16 * sin(p.getX(i) * 210 + p.getY(i) * 90 + p.getZ(i) * 170); C.set(c.map(q => q * k), i * 3); } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); L.push(g); }, WO = [.17, .095, .045], HI = [.085, .038, .018], T0 = -DROP, B0 = T0 - .030 - H_;
  put(new THREE.CylinderGeometry(.0048, .0048, DROP + .02, 6).translate(0, -DROP / 2 + .008, 0), HI); put(new THREE.TorusGeometry(.0125, .0030, 6, 14).translate(0, T0 - .006, 0), [.30, .26, .20]);
  put(new THREE.CylinderGeometry(.010, .050, .030, 6).translate(0, T0 - .028, 0), WO); put(new THREE.CylinderGeometry(.051, .053, .009, 6).translate(0, T0 - .046, 0), HI); put(new THREE.CylinderGeometry(.053, .048, .014, 6).translate(0, B0 - .012, 0), WO);
  for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI; put(new THREE.BoxGeometry(.0085, H_ - .010, .0085).rotateY(-a).translate(sin(a) * .0475, B0 + H_ / 2 - .013, cos(a) * .0475), WO); }
  const panes = new THREE.CylinderGeometry(.0445, .0445, H_ - .012, 6, 1, true).translate(0, B0 + H_ / 2 - .013, 0); return LAMP = [mergeGeometries(L), panes, B0 + H_ * .42];
}
export function saddleLamp() {
  const [a, b, y] = lampGeo(), G = new THREE.Group(), f = new THREE.Mesh(a, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide })), p = new THREE.Mesh(b, new THREE.MeshStandardMaterial({ color: '#c99a5c', roughness: .75, side: THREE.DoubleSide, emissive: '#ff9a3c', emissiveIntensity: 0 }));
  const strap = new THREE.Mesh(band(), f.material); f.castShadow = true; f.receiveShadow = p.receiveShadow = true; G.position.set(...HOOK); const sw = new THREE.Group(); sw.add(f, p); G.add(sw); const all = new THREE.Group(); all.add(strap, G); all.swing = sw; all.panes = p.material; all.flameY = y; all.v = [0, 0]; return all;
}
let BAND = null;
/** a strap from the saddle horn over the shoulder of the horse to where the lantern hangs */
function band() {
  if (BAND) return BAND; const K = new THREE.CatmullRomCurve3([new V(-.012, 1.742, .205), new V(-.080, 1.722, .270), new V(-.170, 1.690, .345), new V(...HOOK)]), P = [], C = [], I = [], n = 16, W = .0085; for (let i = 0; i <= n; i++) { const p = K.getPoint(i / n), t = K.getTangent(i / n), up = new V(-.45, .9, 0).normalize(), s = new V().crossVectors(t, up).normalize(); for (const q of [-1, 1]) { P.push(p.x + s.x * W * q, p.y + s.y * W * q, p.z + s.z * W * q); C.push(.095, .042, .020); } if (i < n) { const o = i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', F(P, 3)); g.setAttribute('color', F(C, 3)); g.setIndex(I); g.computeVertexNormals(); return BAND = g;
}
