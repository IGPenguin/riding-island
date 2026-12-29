// The headland of Coral Islet: a mass of pale limestone the sea has worked on. An arch one can swim through, and a grotto with a hole in its roof.
// Modelled like the cave: a field that says how far the nearest stone is, meshed once at the start. The rock's paint goes on where the painted ground of the crag ends.
import * as THREE from 'three';
import { noise, sky, smooth as ss, height, onIslet, ISLET, GLSL_WAVES } from './island.js';
import { noiseTex } from './shade.js';
import { SLAB, FOAM } from './bake.js';
const V = THREE.Vector3, { hypot, max, min, abs, floor, sqrt, cos, sin } = Math;
const fr = x => x - floor(x), h3 = (x, y, z) => fr(sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453);
function n3(x, y, z) { const i = floor(x), j = floor(y), k = floor(z); let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); const m = k => { const p = h3(i, j, k), q = h3(i, j + 1, k); return (p + (h3(i + 1, j, k) - p) * a) * (1 - b) + (q + (h3(i + 1, j + 1, k) - q) * a) * b; }, u = m(k); return u + (m(k + 1) - u) * c; }
const smin = (a, b, k) => { const h = max(0, k - abs(a - b)); return min(a, b) - h * h / (4 * k); }, smax = (a, b, k) => -smin(-a, -b, k);
/** the middle of the grotto, and which way one goes in: u, v on the islet */
export const GROTTO = { u: 15, v: 99.5, r: 5.0, y: .75 };
/** blocks: middle u, v, half sizes, turn, height, how round */
const BLOCKS = [[17, 97, 12.5, 9.5, .15, 8.6, 2.6], [22, 93, 8, 7.5, -.3, 10.4, 2.0], [10, 93.5, 7, 6, .3, 9.2, 1.8], [24, 105, 6.5, 6, .5, 7.2, 1.7], [15, 110, 5.4, 7.2, -.1, 10.2, 1.7], [15, 118, 4.4, 8.2, .08, 9.0, 1.4], [14.5, 125, 4.8, 5.0, .25, 8.4, 1.6], [16.5, 128, 2.8, 2.6, .6, 11.4, 1.0], [31, 99, 3, 4, .2, 3.0, 1.1], [3.4, 91, 2.6, 3.4, -.2, 3.4, 1.0], [27, 116, 2.0, 1.7, .4, 2.6, .8], [6, 118, 1.7, 2.2, 1.0, 1.7, .7]].map(b => [...b, cos(b[4]), sin(b[4])]);
const beds = (u, y, v) => { const w = (n3(u * .05, y * .05, v * .05) - .5) * 3 + (n3(u * .4, 3, v * .4) - .5) * .6; return ss(.30, .66, n3(2.5, (y + w) * 1.05, 5.5)); };
function outer(u, y, v) {
  let d = 1e9, g = 0, fresh = true; const w = (n3(u * .17 + 43, y * .12 + 4, v * .17 + 48) - .5) * 3.0, cap = (n3(u * .35 + 6, 41, v * .35 + 6) - .5) * 2.4 + (n3(u * 1.1 + 6, 47, v * 1.1) - .5) * .7;
  for (const [cu, cv, hu, hv, , top, r, c, s] of BLOCKS) { const X = u - cu, Z = v - cv, qx = abs(X * c - Z * s) - hu + r, qz = abs(X * s + Z * c) - hv + r, f = min(max(qx, qz), 0) + hypot(max(qx, 0), max(qz, 0)) - r + max(0, y) * .10 + w * .6; if (f > 3) { d = min(d, f); continue; }
    if (fresh) { fresh = false; g = .75 * (1 - ss(0, .22, abs(n3(u * .30 + 87, y * .05 + 4, v * .30 + 8) * 2 - 1))) - (beds(u, y, v) - .5) * 1.05 + (n3(u * .8, y * .8, v * .8) - .5) * .5; }
    d = smin(d, smax(f + g * (1 - .7 * ss(top - 2, top - .3, y)), y - top - cap, .6), .5); }
  // where the waves work, the foot is cut back under an overhang
  if (abs(d) < 3) d += .50 * ss(1.0, .2, abs(y - .45)) * ss(102, 108, v); return d;
}
/** what is hollow in it: the arch, the grotto, the way in, the hole in its roof */
function hollow(u, y, v) {
  const n = n3(u * .4 + 50, y * .45 + 4, v * .4 + 51) - .5, b = beds(u, y, v) - .5, G = GROTTO;
  const a = hypot((v - 117.2) / 5.4, (y + 1.2) / 6.6), arch = (a - 1) * 5.0 + n * 1.5 - b * .5 + .05 * abs(u - 15), e = hypot((u - G.u) / 5.6, (v - G.v) / 4.7), room = smax((e - 1) * 4.7 + n * 1.5 - b * .5, y - 5.1 + 1.4 * e * e + n * .9, 1.3);
  const t = abs(v - 101.2 - .16 * (u - 6) + .5 * sin(u * .5)), way = max(smax(t - 1.55 + n * .7, y - 3.1 + .25 * t * t + n * .5, .8), u - G.u), sky = max(hypot(u - 17.5, v - 98.2) - 1.25 - .10 * max(0, y - 4) + n * .9, 2.5 - y);
  return min(arch, smin(smin(room, way, .8), sky, .8));
}
const rock = (u, y, v) => { const d = outer(u, y, v); return d < 3 ? smax(d, -hollow(u, y, v), .35) : d; };
// ---- the field, sampled
const U0 = -2, Y0 = -4.4, V0 = 82, DX = .62, DY = .55, NU = 62, NY = 32, NV = 84; let F = null;
const field = () => F ??= (() => { const f = new Float32Array(NU * NY * NV); let i = 0; for (let k = 0; k < NV; k++) for (let j = 0; j < NY; j++) for (let q = 0; q < NU; q++) f[i++] = rock(U0 + q * DX, Y0 + j * DY, V0 + k * DX); return f; })();
function near(u, y, v) { const f = field(); let a = (u - U0) / DX, b = (y - Y0) / DY, c = (v - V0) / DX; if (a < 0 || b < 0 || c < 0 || a >= NU - 1 || b >= NY - 1 || c >= NV - 1) return 2; const i = a | 0, j = b | 0, k = c | 0, o = (k * NY + j) * NU + i, S = NU * NY; a -= i; b -= j; c -= k; const m = o => (f[o] * (1 - a) + f[o + 1] * a) * (1 - b) + (f[o + NU] * (1 - a) + f[o + NU + 1] * a) * b; return m(o) * (1 - c) + m(o + S) * c; }
/** surface nets: one point in every cell the surface passes through; ao: how much sky it sees */
function skin(step, rays) {
  const f = field(), nx = floor((NU - 1) / step), ny = floor((NY - 1) / step), nz = floor((NV - 1) / step), at = (i, j, k) => f[(k * step * NY + j * step) * NU + i * step], id = new Int32Array(nx * ny * nz).fill(-1), Q = [], I = [], c = new Float32Array(8);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let m = 0, x = 0, y = 0, z = 0, n = 0; for (let q = 0; q < 8; q++) { c[q] = at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2)); if (c[q] < 0) m |= 1 << q; } if (!m || m === 255) continue;
    for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) if (!(q & b) && (c[q] < 0) !== (c[q | b] < 0)) { const t = c[q] / (c[q] - c[q | b]); x += (q & 1) + (b === 1 ? t : 0); y += (q >> 1 & 1) + (b === 2 ? t : 0); z += (q >> 2 & 1) + (b === 4 ? t : 0); n++; } id[(k * ny + j) * nx + i] = Q.length / 3; Q.push(U0 + (i + x / n) * DX * step, Y0 + (j + y / n) * DY * step, V0 + (k + z / n) * DX * step); }
  const C = (i, j, k) => id[(k * ny + j) * nx + i], quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const s = at(i, j, k) < 0; if (s !== at(i + 1, j, k) < 0) quad(C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k), !s); if (s !== at(i, j + 1, k) < 0) quad(C(i - 1, j, k - 1), C(i - 1, j, k), C(i, j, k), C(i, j, k - 1), !s); if (s !== at(i, j, k + 1) < 0) quad(C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k), !s); }
  const P = new Float32Array(Q.length), N = new Float32Array(Q.length), A = new Float32Array(Q.length / 3), g = new V(), T = new V(), B = new V(), D = new V(), e = .22, c0 = ISLET.c, s0 = ISLET.s;
  for (let i = 0; i < Q.length; i += 3) { const [u, y, v] = [Q[i], Q[i + 1], Q[i + 2]]; g.set(near(u + e, y, v) - near(u - e, y, v), near(u, y + e, v) - near(u, y - e, v), near(u, y, v + e) - near(u, y, v - e)).normalize(); T.set(abs(g.y) > .9 ? 1 : 0, abs(g.y) > .9 ? 0 : 1, 0).cross(g).normalize(); B.crossVectors(g, T); let sum = 0;
    for (let q = 0; q < rays; q++) { const r = sqrt((q + .5) / rays), a = q * 2.39996 + i; D.copy(g).multiplyScalar(sqrt(1 - r * r)).addScaledVector(T, cos(a) * r).addScaledVector(B, sin(a) * r); let t = .35; for (let n = 0; n < 14 && t < 9; n++) { const d = near(u + D.x * t, y + D.y * t, v + D.z * t); if (d < .03) break; t += max(.25, d * .85); } sum += min(1, t / 9) * (D.y < -.1 ? .7 : 1); }
    A[i / 3] = rays ? sum / rays : 1; const [x, z] = onIslet(u, v); P.set([x, y, z], i); N.set([g.x * c0 - g.z * s0, g.y, g.x * s0 + g.z * c0], i); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('ao', new THREE.BufferAttribute(A, 1)); G.setIndex(I); return G;
}
/** pale limestone, in beds that run on from the crag: stains, moss on what looks up, green and barnacles where the tide reaches, water light on the roof of the arch */
export function limestone(pics, ao = true) {
  const m = new THREE.MeshStandardMaterial({ roughness: .95, envMapIntensity: .65 }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uMat: { value: pics.tiles }, uNo: { value: noiseTex() }, uWet: sky.uWet, uTime: sky.uTime, uSunC: sky.uSunC, uSea: sky.uSea });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${ao ? 'attribute float ao;' : ''}varying float vAo;varying vec3 vR,vRn;`).replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\nmat4 mm=modelMatrix*instanceMatrix;\n#else\nmat4 mm=modelMatrix;\n#endif\nvR=(mm*vec4(position,1.)).xyz;vRn=normalize(mat3(mm)*normal);vAo=${ao ? 'ao' : '1.'};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vR,vRn;varying float vAo;uniform sampler2D uNo;uniform sampler2DArray uMat;uniform float uWet,uTime;uniform vec3 uSunC;vec3 rN;float wetR;
${GLSL_WAVES}
float vn(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(uNo,(i+f*f*(3.-2.*f)+.5)/256.,0.).r;}vec3 w3;float v3(vec3 p){return vn(p.yz)*w3.x+vn(p.zx+17.)*w3.y+vn(p.xy+31.)*w3.z;}
vec2 tri(vec3 p,vec3 N,float k,inout vec3 n){vec4 a=texture(uMat,vec3(p.zy,${SLAB}.)),b=texture(uMat,vec3(p.xz,${SLAB}.)),c=texture(uMat,vec3(p.xy,${SLAB}.));n+=k*(w3.x*vec3(0.,a.g*2.-1.,a.r*2.-1.)+w3.y*vec3(b.r*2.-1.,0.,b.g*2.-1.)+w3.z*vec3(c.r*2.-1.,c.g*2.-1.,0.));return a.ba*w3.x+b.ba*w3.y+c.ba*w3.z;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{vec3 N=normalize(vRn);rN=N;w3=abs(N);w3*=w3;w3/=w3.x+w3.y+w3.z;float up=N.y,st=1.-smoothstep(.55,.92,abs(up)),dst=distance(vR,cameraPosition),mid=1.-smoothstep(45.,90.,dst),nr=1.-smoothstep(6.,24.,dst);vec2 p=vR.xz;vec2 t=tri(vR*.23,N,.9*mid,rN),t2=tri(vR*.75+3.,N,.8*nr,rN);float a=v3(vR*.9),b=v3(vR*3.3),c=v3(vR*9.),n1=vn(p*.11),n2=v3(vR*1.4);
float w=(vn(p*.045)-.5)*2.6+(vn(p*.27+9.)-.5)*.7+(t.y-.5)*.5,y=(vR.y+w)*.74,i=floor(y),f=y-i,id=fract(sin(i*12.9)*437.5),id2=fract(sin(i*7.7+2.)*917.3),big=.35+.65*step(.42,id2),und=smoothstep(.0,.035,f)*smoothstep(.30*big,.10*big,f)*big,lip=smoothstep(.16*big,.26*big,f)*smoothstep(.62,.30,f),bed=vn(vec2((vR.y+w*.55)*5.5,n1*2.)),thin=vn(vec2((vR.y+w*.4)*19.,n2*1.5));
vec3 h=mix(vec3(.345,.315,.255),vec3(.610,.565,.465),id*.5+bed*.5);h=mix(h,vec3(.735,.690,.580),smoothstep(.64,.80,bed)*.6);h=mix(h,vec3(.255,.235,.190),smoothstep(.30,.16,bed)*.38);h=mix(vec3(.50,.46,.365),h,.40+.60*st);h*=1.+(thin-.5)*.34*st*mid;h*=.52+.40*t.x+.42*t.y;h*=1.-.20*und*st;h+=vec3(.095,.088,.070)*lip*st*(.6+.6*t.y);h*=.86+.28*mix(.5,t2.x,nr);
rN+=vec3(0.,(lip*.30-und*.35)*st,0.);
// rain leaves dark streaks under every ledge, sponge holes, orange lichen
h*=1.-.30*smoothstep(.50,.74,v3(vec3(vR.x*1.9,vR.y*.16,vR.z*1.9)))*st*(.4+.6*a);h*=1.-.30*nr*smoothstep(.68,.80,v3(vR*10.5+4.))*smoothstep(.45,.6,a);h=mix(h,vec3(.52,.33,.12)*(.6+.6*c),smoothstep(.60,.74,b*.5+c*.5)*smoothstep(.45,.7,a)*.35*smoothstep(.2,.8,up+.4));
float ms=smoothstep(.35,.88,up+(b-.5)*.5)*smoothstep(.36,.56,a*.5+b*.3+c*.2)*smoothstep(2.4,4.,vR.y);h=mix(h,mix(vec3(.085,.105,.030),vec3(.230,.245,.085),c*.6+b*.4)*(.7+.5*t.y),ms*.85);
float tl=vR.y+(b-.5)*.5;h=mix(h,h*vec3(.42,.42,.36),smoothstep(1.35,.55,tl)*.9);h=mix(h,mix(vec3(.075,.095,.026),vec3(.190,.205,.065),c),smoothstep(.85,.25,tl)*smoothstep(.3,.6,a+.2*b)*.8);float bn=v3(vR*41.)*.62+v3(vR*83.)*.38;h=mix(h,vec3(.52,.49,.42)*(.5+.7*bn),smoothstep(.58,.70,bn)*smoothstep(.36,.58,v3(vR*2.6+60.)*.7+b*.3)*smoothstep(1.35,1.,tl)*smoothstep(.3,.6,tl)*.55*nr);wetR=smoothstep(1.15,.4,tl);
wetR=max(wetR,uWet*.75);h*=1.-.38*wetR;h*=.92+.16*vn(p*.031+9.);
// what the water throws back dances on everything that hangs over it
{float ov=smoothstep(.25,-.45,up)*smoothstep(6.5,.6,vR.y)*(1.-smoothstep(30.,60.,dst));if(ov>.01){vec2 q=p+vR.y*.35;float ca=min(texture(uMat,vec3(q*.17+uTime*vec2(.012,.008),${FOAM}.)).r,texture(uMat,vec3(q.yx*.21-uTime*vec2(.009,.013),${FOAM}.)).r);h*=1.+2.6*ov*smoothstep(.42,.80,ca)*clamp(uSunC.g,0.,1.);}}
diffuseColor.rgb=h*.90*(.36+.64*smoothstep(.0,.60,vAo));}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.30,wetR*.8);').replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(normalize(rN),0.)).xyz);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{float a=.12+.88*smoothstep(0.,.75,vAo);reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=a*a;}'); };
  m.customProgramCacheKey = () => 'limestone' + (ao ? 1 : 0); return m;
}
/** the rock itself: near and far shape, and what stands in the way of feet and hooves */
export function headland(pics, solids) {
  const mat = limestone(pics), n = new THREE.Mesh(skin(1, 14), mat), f = new THREE.Mesh(skin(2, 8), mat); n.castShadow = n.receiveShadow = f.receiveShadow = true;
  const S = 1.0, cell = new Map(), solid = (u, v) => [.5, 1.1, 1.8].some(y => near(u, y, v) < .05), key = (a, b) => a * 512 + b;
  for (let a = 0; a * S < NU * DX - 1; a++) for (let b = 0; b * S < NV * DX - 1; b++) { const u = U0 + .5 + a * S, v = V0 + .5 + b * S; if (solid(u, v)) cell.set(key(a, b), [u, v]); }
  for (const [k, [u, v]] of cell) { if ([1, -1, 512, -512].every(d => cell.has(k + d))) continue; let top = 0; for (let y = 12; y > 0; y -= .4) if (near(u, y, v) < 0) { top = y; break; } const [x, z] = onIslet(u, v); if (top < height(x, z) + .5) continue; solids.push({ x, z, r: .62, h: top - height(x, z), top }); }
  return { near: n, far: f };
}
/** 0..1: how much stone is overhead */
export const underRock = (x, z) => { const [u, v] = [(x - ISLET.x) * ISLET.c + (z - ISLET.z) * ISLET.s, (z - ISLET.z) * ISLET.c - (x - ISLET.x) * ISLET.s]; if (u < U0 || v < V0 || u > 36 || v > 132) return 0; for (let y = 2; y < 9; y += .5) if (near(u, y, v) < 0) return 1; return 0; };
