// Loose rock: blocks split along flat faces instead of melted lumps, and what weather does to them. Lichen, moss where it is damp,
// barnacles and wet below the tide line, dust gathered at the foot.
import * as THREE from 'three';
import { mergeVertices, mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { fbm, noise, sky, PLACES } from './island.js';
import { noiseTex } from './shade.js';
import { SLAB, SCREE, CRUST } from './bake.js';
const at = Object.fromEntries(PLACES.map(p => [p.id, p]));
/** a random row that never touches the shared ones */
export const dice = seed => { let s = seed; const f = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 3; i++) f(); f.r = (a, b) => a + f() * (b - a); return f; };
/** normals that stay sharp on edges and soft on worn faces */
function creased(g, limit = .80) {
  const p = g.attributes.position, I = g.index.array, F = [], at = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); for (let i = 0; i < I.length; i += 3) { a.fromBufferAttribute(p, I[i]); b.fromBufferAttribute(p, I[i + 1]).sub(a); c.fromBufferAttribute(p, I[i + 2]).sub(a); const n = b.clone().cross(c); F.push({ n: n.clone().normalize(), w: n }); for (let k = 0; k < 3; k++) (at.get(I[i + k]) || at.set(I[i + k], []).get(I[i + k])).push(i / 3); }
  const P = new Float32Array(I.length * 3), N = new Float32Array(I.length * 3); for (let i = 0; i < I.length; i++) { const f = F[(i / 3) | 0]; a.set(0, 0, 0); for (const q of at.get(I[i])) if (F[q].n.dot(f.n) > limit) a.add(F[q].w); a.normalize(); P.set([p.getX(I[i]), p.getY(I[i]), p.getZ(I[i])], i * 3); N.set([a.x, a.y, a.z], i * 3); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return mergeVertices(o, 1e-4);
}
/** a boulder of radius about 1. n: how many times it was split, flat: how squat, rough: how weathered, beds: laid down in layers like the red rock */
export function boulder(seed, { detail = 3, n = 11, flat = .78, rough = .10, beds = 0, lo = .66 } = {}) {
  const q = dice(seed * 131 + 7), cut = Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996 + q.r(-.5, .5); return [new THREE.Vector3(Math.cos(a) * r, y + q.r(-.25, .25), Math.sin(a) * r).normalize(), q.r(lo, .98)]; });
  let g = new THREE.IcosahedronGeometry(1, detail); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-3); const p = g.attributes.position, d = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); let r = 1.25; for (const [m, o] of cut) { const k = d.dot(m); if (k > .05) r = Math.min(r, o / k); } r *= 1 + rough * (fbm(d.x * 2.2 + seed * 9 + d.z, d.y * 2.2 + d.z * 1.7 + seed) - .5) * 2 + rough * .45 * (noise(d.x * 7 + seed, d.y * 7 + d.z * 6) - .5); let y = d.y * r * flat; if (beds) { const b = y * beds + .3, k = Math.floor(b), f = b - k; r *= 1 - .10 * noise(k * 3.1, seed) - .07 * Math.max(0, 1 - f * 5); } p.setXYZ(i, d.x * r, y, d.z * r); }
  return creased(g);
}
/** a handful of broken bits in one drawing: n stones thrown over a circle of radius R, sizes from s0 to s1 */
export function rubble(seed, n, R, s0, s1, flat = .7) { const q = dice(seed * 77 + 3), G = []; for (let i = 0; i < n; i++) { const s = s0 + (s1 - s0) * q() ** 2.2, a = i * 2.4 + q(), r = R * Math.sqrt((i + .3) / n) * q.r(.7, 1.1); G.push(boulder(seed * 5 + i, { detail: s > (s0 + s1) * .45 ? 1 : 0, n: 8, flat, rough: .05 }).scale(s * q.r(.7, 1.3), s, s).rotateY(q() * 6.28).rotateZ(q.r(-.3, .3)).translate(Math.cos(a) * r, s * q.r(.12, .38), Math.sin(a) * r)); } return mergeGeometries(G); }
/** what they are made of. `pics` from bake(); kind: 'any' weathers by where it lies, 'lava' and 'red' know what they are; buried: how deep it sits, in its own size */
export function stoneMat(pics, kind = 'any', o = {}) {
  const layer = { any: SLAB, lava: CRUST, red: SLAB }[kind], m = new THREE.MeshStandardMaterial({ roughness: .95, ...o }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uMat: { value: pics.tiles }, uNo: { value: noiseTex() }, uWet: sky.uWet });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR,vRn;varying float vL;').replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
mat4 mm=modelMatrix*instanceMatrix;
#else
mat4 mm=modelMatrix;
#endif
vR=(mm*vec4(position,1.)).xyz;vRn=normalize(mat3(mm)*normal);vL=(position.y-.24)*length(mm[1].xyz);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vR,vRn;varying float vL;uniform sampler2D uNo;uniform sampler2DArray uMat;uniform float uWet;float wetR;vec3 rN;float vn(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(uNo,(i+f*f*(3.-2.*f)+.5)/256.,0.).r;}
vec3 w3=vec3(.333);float v3(vec3 p){return vn(p.yz)*w3.x+vn(p.zx+17.)*w3.y+vn(p.xy+31.)*w3.z;} // noise that does not smear on any side
// a baked surface laid on from three sides: height and tone, with the slope added to n
vec2 tri(float l,vec3 p,vec3 N,float k,inout vec3 n){vec3 w=abs(N);w=w*w*w;w/=w.x+w.y+w.z;vec4 a=texture(uMat,vec3(p.zy,l)),b=texture(uMat,vec3(p.xz,l)),c=texture(uMat,vec3(p.xy,l));n+=k*(w.x*vec3(0.,a.g*2.-1.,a.r*2.-1.)+w.y*vec3(b.r*2.-1.,0.,b.g*2.-1.)+w.z*vec3(c.r*2.-1.,c.g*2.-1.,0.));return a.ba*w.x+b.ba*w.y+c.ba*w.z;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{vec3 N=normalize(vRn);rN=N;vec3 q=diffuseColor.rgb;w3=abs(N);w3*=w3;w3/=w3.x+w3.y+w3.z;float a=v3(vR*.9),b=v3(vR*3.3),c=v3(vR*9.),up=N.y;${kind === 'any' ? 'float ck=.10+.90*smoothstep(.44,.66,v3(vR*.42+60.));vec3 wp=vR*.50+1.1*(vec3(v3(vR*.6+3.),v3(vR*.6+21.),v3(vR*.6+47.))-.5);' : ''}vec2 t=tri(${layer.toFixed(1)},${{ any: 'wp', lava: 'vR*.55', red: 'vR*.5' }[kind]},N,${{ any: '.9*ck', lava: '1.1', red: '.9' }[kind]},rN);float rad=length(vR.xz);
        ${kind === 'any' ? 't.x=mix(.30+.34*b,t.x*.92,ck);' : ''}q*=(.46+.62*t.x)*(.62+.62*t.y)*(.82+.36*a);wetR=0.;
        ${kind === 'any' ? 'float dstR=distance(vR,cameraPosition),nearS=smoothstep(30.,8.,dstR),jt=dot(vR,vec3(.36,.88,.31))*1.15+a*.5,jl=smoothstep(.055,.0,abs(vn(vec2(jt,3.))-.5))*smoothstep(.40,.60,v3(vR*.8+80.));{float h1=v3(vR*1.5+11.),h2=v3(vR*4.3+5.);if(nearS>.01){float h=.30*abs(h1-.5)+.085*abs(h2-.5)+.030*c-.05*jl;vec3 gx=dFdx(vR),gy=dFdy(vR),r1=cross(gy,N),r2=cross(N,gx);float dt=dot(gx,r1);vec3 gr=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);rN+=clamp(-gr/max(abs(dt),1e-7),-.7,.7)*nearS*smoothstep(.12,.45,abs(dot(N,normalize(cameraPosition-vR))));}q*=.74+.34*smoothstep(.0,.34,abs(h1-.5)*.7+abs(h2-.5)*.5);}q*=(.84+.32*(nearS>.01?mix(.5,v3(vR*27.),nearS):.5))*(1.-.34*smoothstep(.52,.74,v3(vec3(vR.x*2.3,vR.y*.3,vR.z*2.3)))*smoothstep(.75,.2,up))*(1.-.55*jl);' : ''} // a split now and then, stains where the rain runs down
        ${kind === 'lava' ? 'q=mix(q,vec3(.30,.115,.062)*(.5+.7*t.y),smoothstep(.56,.78,a*.6+b*.4)*.55);q=mix(q,vec3(.42,.40,.36)*(.6+.5*t.x),smoothstep(.62,.80,b*.5+c*.5)*smoothstep(.1,.8,up)*.35);' : kind === 'red' ? 'float bd=vn(vec2(vR.y*2.1+a*1.2,3.)),b2=vn(vec2(vR.y*8.+a,9.));q*=.62+.44*bd+.34*b2;q=mix(q,q*vec3(1.35,1.45,1.5),smoothstep(.62,.8,bd)*.6);q*=1.-.5*smoothstep(.28,.18,bd);q=mix(q,q*vec3(.35,.32,.34),smoothstep(.58,.78,v3(vR*1.1+30.)*.6+c*.4)*.5);' : `
        if(up>-.4)q=mix(q,vec3(.62,.60,.50)*(.7+.4*t.x),smoothstep(.56,.68,b*.35+v3(vR*14.)*.40+(nearS>.01?mix(.5,v3(vR*37.),nearS):.5)*.25)*smoothstep(-.4,.5,up)*.38);if(a>.45)q=mix(q,vec3(.62,.42,.13)*(.7+.4*t.x),smoothstep(.60,.72,v3(vR*5.3+50.)*.45+v3(vR*19.)*.33+(nearS>.01?mix(.5,v3(vR*43.),nearS):.5)*.22)*smoothstep(.45,.7,a)*.40); // pale and orange lichen
        float damp=smoothstep(118.,70.,distance(vR.xz,vec2(${at.jungle.x}.,${at.jungle.z}.)))+smoothstep(60.,34.,min(distance(vR.xz,vec2(${at.oasis.x}.,${at.oasis.z}.)),distance(vR.xz,vec2(${at.marsh.x}.,${at.marsh.z}.))));float ms=smoothstep(.25,.80,up+(b-.5)*.5)*smoothstep(.46,.62,a*.5+b*.3+c*.2+.16*clamp(damp,0.,1.))*(.30+.65*clamp(damp,0.,1.))*step(2.,vR.y);q=mix(q,mix(vec3(.060,.080,.022),vec3(.185,.205,.060),c)*(.7+.5*t.x),ms);
        if(rad>294.&&vR.y<1.9){float tl=vR.y+(b-.5)*.35;q=mix(q,q*vec3(.42,.42,.36)+vec3(.004,.010,.002),smoothstep(1.05,.45,tl));q=mix(q,mix(vec3(.10,.12,.035),vec3(.20,.21,.07),c),smoothstep(.55,.15,tl)*smoothstep(.35,.6,a+up*.2)*.75);float bn=v3(vR*41.)*.62+v3(vR*83.)*.38;q=mix(q,vec3(.50,.47,.40)*(.5+.7*bn),smoothstep(.60,.72,bn)*smoothstep(.40,.62,v3(vR*2.6+60.)*.7+b*.3)*smoothstep(.98,.75,tl)*smoothstep(.12,.40,tl)*.60);wetR=smoothstep(.95,.45,tl);}`}
        // dust, sand or leaves gathered where it meets the ground
        vec3 soil_=${kind === 'lava' ? 'vec3(.115,.098,.086)' : kind === 'red' ? 'vec3(.56,.34,.20)' : 'rad<172.?vec3(.12,.10,.09):rad>410.?vec3(.62,.48,.32):vec3(.20,.18,.09)'};q=mix(q,soil_*(.75+.4*c),smoothstep(.34,-.04,vL+(b-.5)*.30)*.72);
        wetR=max(wetR,uWet*.75);q*=1.-.42*wetR;diffuseColor.rgb=q;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.28,wetR*.8);').replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(normalize(rN),0.)).xyz);'); };
  m.customProgramCacheKey = () => 'stone' + kind; return m;
}
