// The weapons themselves. Each is one mesh with one material they all share: what a spot is made of travels with its
// vertices (aM: kind, metalness, roughness, how near the edge), and grain, wrapping, scratches and rust come from the shader.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { noiseTex } from './shade.js';
import { grain } from './grain.js';
const { sin, cos, abs, min, max, hypot, sqrt, sign, PI } = Math, V = THREE.Vector3, { clamp, lerp } = THREE.MathUtils;
const v = (x = 0, y = 0, z = 0) => new V(x, y, z), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const METAL = 0, WOOD = 1, STRAP = 2, CORD = 3, HORN = 4, STONE = 5, LAVA = 6, HIDE = 7, CLOTH = 8;

let MAT = null;
/** one material for all of them, so the first drawn weapon compiles nothing new */
export function armsMat() {
  if (MAT) return MAT;
  MAT = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, envMapIntensity: .9 });
  MAT.onBeforeCompile = s => {
    s.uniforms.uNo = { value: noiseTex() }; s.uniforms.uGr = { value: grain() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM;attribute vec2 aU;varying vec4 vM;varying vec2 vU;varying vec3 vL,vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vU=aU;vL=position;vO=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vM;varying vec2 vU;varying vec3 vL,vO;uniform sampler2D uNo,uGr;float aH,aMet,aRou;vec3 aE;
float az(vec2 p){vec2 i=floor(p),f=p-i;return texture2D(uNo,(i+f*f*(3.-2.*f)+.5)/256.,-9.).r;}
float a3(vec3 p){vec3 w=abs(vO)+.05;w/=w.x+w.y+w.z;return az(p.yz)*w.x+az(p.zx+17.)*w.y+az(p.xy+31.)*w.z;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{int k=int(vM.x+.5);vec3 q=diffuseColor.rgb;aMet=vM.y;aRou=vM.z;aH=0.;aE=vec3(0.);float nr=1.-smoothstep(1.2,6.,length(vViewPosition)),n1=a3(vL*13.),n2=a3(vL*47.+5.);
if(k==0){float n3=a3(vL*190.+9.),old=smoothstep(.24,.50,aRou),yel=step(q.b*1.45,q.r),e=smoothstep(.62,.86,vM.w+(n2-.5)*.22);
 float sc=az(vec2(vL.y*7.+vL.x*30.,(vL.z+vL.x*.6)*520.)),lo=mix(.50,.34,yel*smoothstep(.42,.50,aRou)),r=smoothstep(lo,lo+.32,n1*.36+n2*.44+n3*.20)*old*(1.-e);
 q*=.74+.30*n1+.16*n2;q*=1.-.16*nr*smoothstep(.55,.9,sc);q=mix(q,mix(vec3(.13,.062,.030),vec3(.055,.115,.085),yel)*(.55+.9*n2),r*.78);
 aRou=clamp(aRou+.20*(n2-.42)+.10*(sc-.5)*nr+r*.38,.17,.95);aMet*=1.-r*.80;q=mix(q,vec3(.60,.61,.60),e*.72*(1.-yel));aRou=mix(aRou,.30,e*.6);aH=(-r*.00050*n3-(sc-.5)*.00004-n2*.00016*old)*nr;}
else if(k==1){vec3 g=texture2D(uGr,vU*vec2(1.5,.42)+vL.xx*.05).rgb;q*=.10+1.12*g;q*=.74+.34*n1+.16*n2;float l=dot(q,vec3(.3,.6,.1));q=mix(q,vec3(l)*vec3(1.10,1.04,.95),.30*smoothstep(.35,.75,n1));aRou=clamp(vM.z+.16*(.6-g.r),.3,1.);aH=(g.r*.0011-n2*.0002)*nr;}
else if(k==2||k==3){float pt=k==2?.0150:.0036,t=vU.x/pt+vU.y,f=fract(t),i=floor(t),a=1.-smoothstep(.16,.60,fwidth(vU.x/pt));
 if(k==2){float lap=smoothstep(0.,.13,f)*(1.-.45*smoothstep(.55,1.,f));q*=.62+.42*mix(.8,lap,a)+.22*n1+.14*(az(vec2(i*3.7,2.))-.5);q*=1.-.30*smoothstep(.55,.85,n2);aH=lap*.0011*a-n2*.00025;aRou=clamp(vM.z-.18*smoothstep(.4,.8,n1),.3,1.);}
 else{float w=abs(sin(f*3.14159)),tw=.5+.5*sin((vU.y*26.+f*2.6)*6.2832);q*=.52+.50*mix(.72,w,a)+.10*tw*nr*a+.14*n1;aH=(w*.0011+tw*.00018)*a;}}
else if(k==4){float s=az(vec2(vU.x*5.,vU.y*24.)),b=az(vec2(vU.x*22.+3.,vU.y*3.));q*=.66+.30*s+.22*b;q=mix(q,q*vec3(.52,.40,.27),smoothstep(.50,.82,b*.6+n1*.4));aRou=vM.z+.18*(s-.5);aH=-s*.00022;}
else if(k==5){float n3=a3(vL*160.);q*=.52+.46*n1+.36*n3;aRou=.72+.2*n3;aH=(n2*.0016+n3*.0006);}
else if(k==6){vec2 u=vU*vec2(19.,4.);float a=az(u+n1*.5),b=az(u*2.3+9.),c=abs(a*.7+b*.3-.47),hot=1.-smoothstep(.004,.026,c),near=1.-smoothstep(.012,.085,c);q*=.45+.55*n1+.5*n2;q=mix(q,vec3(.50,.09,.012),near*.6);aE=(vec3(2.7,.62,.055)*hot+vec3(.75,.085,.006)*near*.7)*vM.w;aH=(n2*.0011+n1*.0007)-hot*.0011;aRou=.62+.25*n2;}
else if(k==7){q*=.60+.36*n1+.24*n2;aRou=clamp(vM.z-.16*n1,.3,1.);aH=n2*.0004;}
else{float w=sin(vL.x*1500.)*sin(vL.y*1500.);q*=.70+.30*n1+.16*n2+.08*w*nr;aRou=.95;}
diffuseColor.rgb=q;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=aRou;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=aMet;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float d=dot(sx,r1);normal=normalize(abs(d)*normal-sign(d)*(dFdx(aH)*r1+dFdy(aH)*r2));}')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=aE;');
  };
  MAT.customProgramCacheKey = () => 'arms'; return MAT;
}

// ---- shapes ----
/** a skin over rows of points. sharp: the points of a row that are corners; e: 0..1, how near the cutting edge. A row with cut = 1 gets a hard line across */
function skin(rows, { sharp = [], e = null, open = false, caps = true } = {}) {
  const K = rows[0].length, P = [], N = [], U = [], E = [], I = [], len = [0], mid = r => { const c = v(); for (const p of r) c.add(p); return c.divideScalar(K); };
  const M = rows.map(mid); for (let i = 1; i < rows.length; i++) len[i] = len[i - 1] + M[i].distanceTo(M[i - 1]);
  let vol = 0; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < K; j++) { const a = rows[i][j], b = rows[i][(j + 1) % K], c = rows[i + 1][j], d = rows[i + 1][(j + 1) % K]; vol += (a.x - M[0].x) * ((c.y - M[0].y) * (b.z - M[0].z) - (c.z - M[0].z) * (b.y - M[0].y)) + (a.y - M[0].y) * ((c.z - M[0].z) * (b.x - M[0].x) - (c.x - M[0].x) * (b.z - M[0].z)) + (a.z - M[0].z) * ((c.x - M[0].x) * (b.y - M[0].y) - (c.y - M[0].y) * (b.x - M[0].x)); void d; }
  const flip = vol < 0, runs = [], S = sharp.length ? [...sharp].sort((a, b) => a - b) : [0], end = open ? K - 1 : K;
  if (open) { let q = [0, ...S.filter(x => x > 0 && x < K - 1), K - 1]; for (let i = 0; i < q.length - 1; i++) runs.push([q[i], q[i + 1]]); } else S.forEach((a, i) => runs.push([a, i + 1 < S.length ? S[i + 1] : S[0] + end]));
  const cuts = [0]; rows.forEach((r, i) => { if (r.cut && i && i < rows.length - 1) cuts.push(i); }); cuts.push(rows.length - 1);
  const t1 = v(), t2 = v(), t3 = v();
  for (let c = 0; c < cuts.length - 1; c++) for (const [a, b] of runs) {
    const w = b - a + 1, n = cuts[c + 1] - cuts[c] + 1, base = P.length / 3, nn = Array.from({ length: w * n }, () => v());
    const at = (i, j) => rows[cuts[c] + i][(a + j) % K];
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < w - 1; j++) { const A = i * w + j, B = A + 1, C = A + w, D = C + 1; for (const [x, y, z] of flip ? [[A, B, C], [B, D, C]] : [[A, C, B], [B, C, D]]) { const g = q => at(q / w | 0, q % w); t1.subVectors(g(y), g(x)); t2.subVectors(g(z), g(x)); t3.crossVectors(t1, t2); nn[x].add(t3); nn[y].add(t3); nn[z].add(t3); I.push(base + x, base + y, base + z); } }
    if (!open && w === K + 1 && !sharp.length) for (let i = 0; i < n; i++) { nn[i * w].add(nn[i * w + w - 1]); nn[i * w + w - 1].copy(nn[i * w]); }
    for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) { const p = at(i, j), m = nn[i * w + j].normalize(); P.push(p.x, p.y, p.z); N.push(m.x, m.y, m.z); U.push(len[cuts[c] + i], (a + j) / K); E.push(e ? e(cuts[c] + i, (a + j) % K) : 0); }
  }
  if (caps && !open) for (const [i, d] of [[0, 1], [rows.length - 1, -1]]) { const r = rows[i], n = v().subVectors(M[i ? i - 1 : 1], M[i]).normalize().negate(), o = P.length / 3; if (hypot(...v().subVectors(r[0], r[K >> 1]).toArray()) < .0012) continue; for (const p of [M[i], ...r]) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); U.push(len[i], .3 + p.distanceTo(M[i]) * 6); E.push(0); } for (let j = 0; j < K; j++) d > 0 !== flip ? I.push(o, o + 1 + j, o + 1 + (j + 1) % K) : I.push(o, o + 1 + (j + 1) % K, o + 1 + j); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(U, 2)); g.e = E; g.setIndex(I); return g;
}
/** what a part is made of */
function of(g, hex, kind, metal = 0, rough = .8, glow = null) {
  const n = g.attributes.position.count, c = new THREE.Color(hex), C = new Float32Array(n * 3), A = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { C.set([c.r, c.g, c.b], i * 3); A.set([kind, metal, rough, glow ?? g.e?.[i] ?? 0], i * 4); }
  if (!g.attributes.aU) g.setAttribute('aU', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.deleteAttribute('uv');
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aM', new THREE.BufferAttribute(A, 4)); return g;
}
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
/** rows of numbers made denser along a smooth path */
const dense = (R0, sub) => { const n = max(...R0.map(r => r.length)), R = R0.map(r => Array.from({ length: n }, (_, i) => r[i] ?? 0)), o = [], g = j => R[clamp(j, 0, R.length - 1)]; for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < sub; k++) o.push(R[i].map((_, q) => cr(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], k / sub))); o.push(R.at(-1).slice()); return o; };
/** something round along y: [y, radius x, radius z, middle z] */
const turned = (R, K = 12, sub = 3, opt) => skin(dense(R.map(r => [r[0], r[1], r[2] ?? r[1], r[3] || 0]), sub).map(([y, a, b, z]) => Array.from({ length: K }, (_, j) => { const w = j / K * 2 * PI; return v(cos(w) * max(a, .0003), y, z + sin(w) * max(b, .0003)); })), opt);
/** a bar along a path: r(t) gives half width and half height, the width lies along `side` */
function bar(pts, r, { K = 8, n = 18, side = v(1, 0, 0), sq = 1 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : v(...p)), false, 'centripetal'), rows = [];
  for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPoint(t), d = c.getTangent(t), a = side.clone().addScaledVector(d, -side.dot(d)).normalize(), b = v().crossVectors(d, a), [w, h] = [r(t)].flat().length > 1 ? r(t) : [r(t), r(t)]; rows.push(Array.from({ length: K }, (_, j) => { const f = (j + .5) / K * 2 * PI, x = cos(f), y = sin(f); return p.clone().addScaledVector(a, sign(x) * abs(x) ** sq * w).addScaledVector(b, sign(y) * abs(y) ** sq * h); })); }
  return skin(rows, { sharp: sq < .5 ? [0, K / 4, K / 2, K * .75].map(q => (q + K - 1 - (K / 4 >> 1) + K) % K | 0) : [] });
}
const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, K = 10) => turned([[-1, 0], [-.92, .38], [-.7, .71], [-.38, .92], [0, 1], [.38, .92], [.7, .71], [.92, .38], [1, 0]], K, 1).scale(r * sx, r * sy, r * sz).translate(x, y, z);
const ring = (r, t, y, sx = 1, sz = 1, h = 1.6) => { const rows = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 2 * PI; rows.push(Array.from({ length: 6 }, (_, j) => { const b = j / 6 * 2 * PI, l = r + cos(b) * t; return v(cos(a) * l * sx, y + sin(b) * t * h, sin(a) * l * sz); })); } return skin(rows, { caps: false }); };
/** a blade along y. w: half width, c: middle line, th: half thickness, f: half width of the fuller, d: how deep. one: only the +z side cuts, b: where the spine lies */
let LAST = null;
function blade(o) {
  LAST = o; const { y0, y1, n = 30, w, c = () => 0, th, f = 0, d = 0, f1 = .7, bev = .62, one = 0 } = o, rows = [], ed = []; for (let i = 0; i <= n; i++) {
    const t = i / n, W = max(w(t), .0006), C = c(t), T = max(min(th(t), W * .55), .0004), D = d * (1 - ss(f1 - .12, f1, t)) * ss(-.01, .04, t), F = min(f || W * .3, W * bev * .85), y = lerp(y0, y1, t);
    let S; if (one) { const a = C - W, b = C + W, m = C + W * (bev * 2 - 1), q = lerp(a, m, .30), r = max(.0012, F); S = [[a, T * .82], [q - r, T], [q - r * .4, T * (1 - D)], [q + r * .4, T * (1 - D)], [q + r, T], [m, T * .92], [b, 0]]; S = [...S, ...S.slice(0, -1).reverse().map(([z, x]) => [z, -x])]; if (!i) ed.push(0, 0, 0, 0, 0, .5, 1, .5, 0, 0, 0, 0, 0); }
    else { S = [[C - W, 0], [C - W * bev, T * .92], [C - F, T], [C - F * .45, T * (1 - D)], [C + F * .45, T * (1 - D)], [C + F, T], [C + W * bev, T * .92], [C + W, 0]]; S = [...S, ...S.slice(1, -1).reverse().map(([z, x]) => [z, -x])]; if (!i) ed.push(1, .5, 0, 0, 0, 0, .5, 1, .5, 0, 0, 0, 0, .5); }
    rows.push(S.map(([z, x]) => v(x, y, z)));
  }
  return skin(rows, { sharp: one ? [0, 1, 4, 5, 6, 7, 8, 11, 12] : [0, 1, 2, 5, 6, 7, 8, 9, 12, 13], e: (i, j) => ed[j] * ss(-.02, .06, i / n) });
}
/** a forged head that grows out along x: [x, y of its middle, half height, half thickness, how far the middle bulges out]. edge: the last rows are ground */
function forged(R, sub = 3, edge = 0, M = 6) {
  const L = dense(R, sub), n = L.length - 1, rows = L.map(([x, y, h, z, b = 0]) => { const o = []; for (let k = 0; k <= M; k++) { const q = k / M * 2 - 1; o.push(v(x + b * (1 - q * q), y + q * h, z * (.80 + .20 * (1 - q * q)))); } return [...o, ...o.slice().reverse().map(p => v(p.x, p.y, -p.z))]; });
  return skin(rows, { sharp: [0, M, M + 1, M * 2 + 1], e: (i) => edge ? ss(n - edge - .5, n - .2, i) : 0 });
}
/** a square spike: [x, y, half height, half thickness] */
const spike = (R, sub = 4) => { const L = dense(R, sub), n = L.length - 1; return skin(L.map(([x, y, h, z]) => [v(x, y + h, z * .55), v(x, y + h * .55, z), v(x, y - h * .55, z), v(x, y - h, z * .55), v(x, y - h, -z * .55), v(x, y - h * .55, -z), v(x, y + h * .55, -z), v(x, y + h, -z * .55)]), { sharp: [1, 2, 5, 6], e: i => ss(n - 2.5, n, i) * .8 }); };
const rivet = (x, y, z, r = .004) => ball(r, x, y, z, 1, 1, 1, 6);
/** the wooden stock of a crossbow along z: [z, half width, top, bottom] */
const stock = R => skin(dense(R, 4).map(([z, w, a, b]) => Array.from({ length: 16 }, (_, j) => { const f = (j + .5) / 16 * 2 * PI, x = cos(f), y = sin(f), p = .42; return v(sign(x) * abs(x) ** p * w, (a + b) / 2 + sign(y) * abs(y) ** p * (a - b) / 2, z); })));

const IRON = ['#4e4d4b', METAL, .82, .52], STEEL = ['#8d9296', METAL, .90, .33], BRIGHT = ['#a3aab2', METAL, .92, .27], BRASS = ['#a8803e', METAL, .84, .40], GOLD = ['#c99a3a', METAL, .92, .25], BRONZE = ['#97773f', METAL, .80, .50], GILT = ['#d3a03a', METAL, .94, .19], RUBY = ['#a30f22', HORN, .1, .16];
const ASH = ['#c49c66', WOOD, 0, .74], WALNUT = ['#8a5631', WOOD, 0, .62], DARK = ['#6b4327', WOOD, 0, .66], DRIFT = ['#a9977d', WOOD, 0, .86], TAN = ['#50321d', STRAP, 0, .76], HEMP = ['#a58c62', CORD, 0, .95];

/** a flat strip with some thickness that runs along a path, its width along x: knuckle guards, langets, straps */
const strip = (pts, w, t, n = 16) => bar(pts, s => [w(s), t], { K: 8, n, sq: .5 });

const MAKE = {
  cutlass() { return [
    of(turned([[-.068, .0125, .0150], [-.045, .0150, .0180], [-.010, .0140, .0165], [.030, .0150, .0178], [.066, .0130, .0155]], 12, 4), ...TAN),
    of(ball(.0165, 0, -.076, 0, .95, .72, 1.1), ...IRON), of(rivet(0, -.090, 0, .006), ...IRON),
    // the guard is one beaten sheet: a dished plate that narrows into the bow over her knuckles
    of(turned([[.0665, .004], [.0675, .031, .040, .010], [.0705, .0335, .043, .011], [.0745, .0335, .043, .011], [.0750, .004]], 20, 2), ...IRON),
    of(strip([[0, .0705, .046], [0, .052, .070], [0, .012, .080], [0, -.036, .069], [0, -.066, .036], [0, -.077, .008]], s => lerp(.021, .0065, ss(0, .75, s)), .0021, 20), ...IRON),
    of(blade({ y0: .072, y1: .775, w: t => (t < .80 ? lerp(.0160, .0200, t / .8) : .0200 * sqrt(max(0, 1 - ((t - .80) / .20) ** 2.2))), c: t => .010 * ss(.78, 1, t) - .052 * t * t, th: t => lerp(.0040, .0020, t), f: .0034, d: .45, f1: .72, bev: .70, one: 1 }), ...STEEL)]; },
  /** gilt: the one out of a chest, gold from end to end */
  scimitar(gilt) { const BRASS_ = gilt ? GILT : BRASS; return [
    of(turned([[-.074, .0125, .0150, -.010], [-.052, .0140, .0165, -.004], [-.010, .0135, .0160], [.030, .0145, .0172], [.064, .0130, .0155]], 12, 4), gilt ? '#1f2f4a' : '#4c201c', STRAP, 0, .74),
    of(bar([[0, -.070, -.010], [0, -.088, -.008], [0, -.098, .006], [0, -.093, .022]], t => [.0125 - .003 * t, .0125 - .005 * t], { K: 10, n: 10 }), ...BRASS_), of(ring(.0160, .0022, .062, .92, 1.08), ...BRASS_), of(ring(.0162, .0020, -.066, .92, 1.08), ...BRASS_),
    of(bar([[0, .083, -.078], [0, .0745, -.050], [0, .0725, 0], [0, .0745, .050], [0, .083, .078]], t => { const k = abs(t * 2 - 1); return [.0062 + .0040 * (1 - k) ** 2, .0050 + .0045 * (1 - k) ** 2]; }, { K: 8, n: 22 }), ...BRASS_), of(ball(.0080, 0, .084, -.080), ...BRASS_), of(ball(.0080, 0, .084, .080), ...BRASS_),
    of(strip([[.0085, .050, 0], [.0070, .080, 0], [.0050, .112, 0]], s => .0075 * (1 - s * .9), .0018, 6), ...BRASS_), of(strip([[-.0085, .050, 0], [-.0070, .080, 0], [-.0050, .112, 0]], s => .0075 * (1 - s * .9), .0018, 6), ...BRASS_),
    ...(gilt ? [-1, 1].flatMap(s => [of(ring(.0072, .0016, 0, 1, 1, 1).rotateZ(PI / 2).translate(s * .0118, .0745, 0), ...GILT), of(ball(.0066, s * .0118, .0745, 0, .62), ...RUBY)]).concat(of(ball(.0078, 0, -.094, .026), ...RUBY)) : []),
    // slim at the hilt, widest where it is about to end, as a blade that is meant to be drawn across
    of(blade({ y0: .076, y1: .835, n: 34, w: t => (t < .70 ? lerp(.0150, .0168, t / .7) : lerp(.0168, .0205, ss(.70, .78, t)) * sqrt(max(0, 1 - ((t - .70) / .30) ** 2.6))), c: t => .0084 * sin(t * PI) - .135 * t ** 2.4, th: t => lerp(.0040, .0017, t), f: .0026, d: .40, f1: .66, bev: .72, one: 1 }), ...(gilt ? GILT : ['#767c83', METAL, .90, .34]))]; },
  goldscimitar: () => MAKE.scimitar(1),
  machete() { return [
    of(skin(dense([[-.078, .0125, .0185, -.004], [-.062, .0135, .0225, -.003], [-.030, .0125, .0178, 0], [.020, .0128, .0182, 0], [.062, .0125, .0200, 0]], 4).map(([y, a, b, z]) => Array.from({ length: 12 }, (_, j) => { const f = (j + .5) / 12 * 2 * PI, x = cos(f), q = sin(f); return v(sign(x) * abs(x) ** .55 * a, y, z + sign(q) * abs(q) ** .7 * b); }))), ...WALNUT),
    of(strip([[0, -.079, -.003], [0, -.030, 0], [0, .064, 0]], () => .0021, .0208, 8), ...IRON), ...[-.052, -.004, .044].flatMap(y => [of(ball(.0040, .0125, y, 0, .5, 1, 1, 8), ...BRASS), of(ball(.0040, -.0125, y, 0, .5, 1, 1, 8), ...BRASS)]),
    of(blade({ y0: .058, y1: .565, n: 26, w: t => (t < .74 ? lerp(.0180, .0290, t ** .9 / .762) : .0290 * sqrt(max(0, 1 - ((t - .74) / .26) ** 2.4))), c: t => (t < .74 ? lerp(.002, .013, t / .74) : lerp(.013, .003, ss(.74, 1, t))), th: t => lerp(.0023, .0014, t), bev: .80, one: 1 }), '#6f6e6b', METAL, .82, .50)]; },
  kukri() { const c = t => (t < .36 ? lerp(0, -.012, sin(t / .36 * PI / 2)) : lerp(-.012, .078, ((t - .36) / .64) ** 1.28)); return [
    of(turned([[-.080, .0155, .0215, -.002], [-.060, .0140, .0195, -.001], [-.028, .0130, .0165], [-.008, .0148, .0190], [.012, .0130, .0165], [.050, .0138, .0175], [.064, .0135, .0180]], 12, 3), '#4b3526', HORN, 0, .46),
    of(ring(.0150, .0018, -.008, 1, 1.24, 1.2), ...BRASS), of(turned([[.060, .0140, .0190, .001], [.064, .0160, .0215, .001], [.074, .0155, .0205, .001], [.078, .0110, .0170, .001]], 12, 2), ...BRASS), of(turned([[-.088, .0060, .0100, -.002], [-.086, .0155, .0215, -.002], [-.080, .0165, .0230, -.002]], 12, 2), ...BRASS),
    of(blade({ y0: .076, y1: .505, n: 32, w: t => (t < .10 ? lerp(.0130, .0145, t * 10) : t < .62 ? lerp(.0145, .0305, ss(.10, .62, t)) : .0305 * sqrt(max(0, 1 - ((t - .62) / .38) ** 2))), c, th: t => lerp(.0046, .0026, t), f: .0020, d: .35, f1: .52, bev: .66, one: 1 }), '#595d60', METAL, .86, .43)]; },
  longsword() { return [
    of(turned([[-.106, .0120, .0140], [-.070, .0138, .0165], [-.020, .0148, .0180], [.030, .0140, .0172], [.070, .0125, .0150]], 12, 4), '#432c1d', STRAP, 0, .74), ...[-.100, -.018, .064].map(y => of(ring(.0146, .0020, y, .95, 1.12), ...HEMP)),
    of(turned([[-.0115, .004], [-.0112, .0120], [-.0080, .0150], [-.0078, .0215], [-.0052, .0245], [.0052, .0245], [.0078, .0215], [.0080, .0150], [.0112, .0120], [.0115, .004]], 24, 1).rotateZ(PI / 2).translate(0, -.128, 0), ...STEEL), of(rivet(0, -.154, 0, .0045), ...STEEL),
    of(bar([[0, .0835, -.112], [0, .0795, -.080], [0, .0775, 0], [0, .0795, .080], [0, .0835, .112]], t => { const k = abs(t * 2 - 1); return [.0062 + .0050 * (1 - k) + .0022 * ss(.86, 1, k), .0055 + .0055 * (1 - k) + .0035 * ss(.84, 1, k)]; }, { K: 8, n: 26, sq: .55 }), ...STEEL),
    of(blade({ y0: .084, y1: .920, n: 30, w: t => (t < .86 ? lerp(.0245, .0150, t / .86) : .0150 * (1 - ((t - .86) / .14) ** 1.7)), th: t => lerp(.0050, .0026, t), f: .0060, d: .55, f1: .66, bev: .66 }), '#8f969c', METAL, .90, .33)]; },
  /** a king's: crimson and gold, a ruby on either side of the pommel, lilies laid into the fuller */
  royalsword() { return [
    of(turned([[-.100, .0118, .0138], [-.066, .0140, .0168], [-.018, .0148, .0180], [.030, .0140, .0172], [.070, .0126, .0152]], 14, 4), '#6d0f1c', STRAP, 0, .66), ...[-.096, -.040, .018, .070].map(y => of(ring(.0146, .0016, y, .97, 1.14), ...GILT)),
    of(turned([[-.0125, .004], [-.0120, .0130], [-.0085, .0165], [-.0090, .0235], [-.0050, .0265], [.0050, .0265], [.0090, .0235], [.0085, .0165], [.0120, .0130], [.0125, .004]], 28, 1).rotateZ(PI / 2).translate(0, -.128, 0), ...GILT), ...[-1, 1].map(s => of(ball(.0108, s * .0100, -.128, 0, .52), ...RUBY)),
    ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 2 * PI; return of(ball(.0030, 0, -.128 + sin(a) * .0272, cos(a) * .0272, 1, 1, 1, 6), '#efe7d8', HORN, .05, .25); }),
    of(bar([[0, .0700, -.108], [0, .0800, -.092], [0, .0835, -.050], [0, .0815, 0], [0, .0835, .050], [0, .0800, .092], [0, .0700, .108]], t => { const k = abs(t * 2 - 1); return [.0064 + .0062 * (1 - k) ** 1.4, .0058 + .0070 * (1 - k) ** 1.4 + .0034 * ss(.84, .98, k)]; }, { K: 10, n: 32 }), ...GILT), ...[-1, 1].flatMap(s => [of(ball(.0092, 0, .0675, s * .111, .9), ...GILT), of(ball(.0085, s * .0122, .0820, 0, .5, 1.25), ...RUBY)]),
    ...[-1, 1].map(s => of(strip([[s * .0108, .080, 0], [s * .0085, .110, 0], [s * .0058, .146, 0]], q => .0125 * (1 - q) ** .8 + .0008, .0015, 10), ...GILT)),
    of(blade({ y0: .086, y1: .940, n: 32, w: t => (t < .84 ? lerp(.0265, .0175, t / .84) : .0175 * (1 - ((t - .84) / .16) ** 1.65)), th: t => lerp(.0054, .0027, t), f: .0068, d: .54, f1: .70, bev: .66 }), ...BRIGHT),
    ...[-1, 1].flatMap(s => Array.from({ length: 9 }, (_, i) => { const y = .185 + i * .046, k = 1 - i * .04; return [of(strip([[s * .0036, y - .013 * k, 0], [s * .0036, y, 0], [s * .0034, y + .013 * k, 0]], q => .0004 + .0026 * sin(q * PI) * k, .0007, 6), ...GILT), ...[-1, 1].map(e => of(strip([[s * .0036, y - .010 * k, 0], [s * .0036, y - .001, e * .0030 * k], [s * .0036, y + .005 * k, e * .0047 * k]], () => .00055, .0006, 4), ...GILT))]; }).flat())]; },
  rapier() { return [
    of(turned([[-.086, .0100, .0118], [-.045, .0122, .0146], [0, .0128, .0152], [.042, .0118, .0140], [.066, .0105, .0125]], 12, 4), '#77736a', CORD, .55, .48),
    of(turned([[-.128, .0040], [-.124, .0078], [-.114, .0148], [-.102, .0150], [-.092, .0085], [-.087, .0112]], 14, 3), ...STEEL),
    of(bar([[.010, .070, -.098], [.004, .0715, -.050], [0, .072, 0], [-.004, .0715, .050], [-.010, .070, .098]], t => .0034 + .0022 * (1 - abs(t * 2 - 1)), { K: 7, n: 22 }), ...STEEL), of(ball(.0072, .010, .070, -.100), ...STEEL), of(ball(.0072, -.010, .070, .100), ...STEEL),
    of(bar([[0, .072, .040], [0, .056, .070], [0, .006, .078], [0, -.050, .060], [0, -.092, .020], [0, -.098, .006]], t => .0030 + .0012 * sin(t * PI), { K: 6, n: 22 }), ...STEEL),
    // arms of the hilt and the two rings before them: the hand lies behind wire, not in the air
    ...[-1, 1].flatMap(s => [of(bar([[0, .072, -.034], [s * .020, .092, -.030], [s * .037, .104, 0], [s * .020, .092, .030], [0, .072, .034]], () => .0028, { K: 6, n: 18 }), ...STEEL), of(bar([[s * .006, .074, -.030], [s * .032, .070, -.026], [s * .050, .072, 0], [s * .032, .070, .026], [s * .006, .074, .030]], t => .0026 + .0018 * sin(t * PI), { K: 6, n: 18 }), ...STEEL)]),
    of(bar([[.036, .104, 0], [.020, .086, .046], [0, .060, .070]], () => .0024, { K: 6, n: 10 }), ...STEEL),
    of(blade({ y0: .070, y1: 1.00, n: 24, w: t => (t < .05 ? .0072 : lerp(.0102, .0034, ((t - .05) / .95) ** .85) * (1 - ss(.97, 1, t))), th: t => lerp(.0044, .0020, t), f: .0022, d: .45, f1: .34, bev: .45 }), '#949a9f', METAL, .91, .30)]; },
  excalibur() { return [
    of(turned([[-.225, .0125, .0150], [-.150, .0150, .0182], [-.076, .0140, .0170], [0, .0155, .0190], [.050, .0148, .0180], [.084, .0135, .0162]], 14, 4), '#22304e', STRAP, 0, .66), ...[-.216, -.076, .078].flatMap(y => [of(ring(.0156, .0022, y, .95, 1.14), ...GOLD), of(ring(.0156, .0014, y + .0062, .95, 1.14), ...GOLD)]),
    of(turned([[-.0120, .004], [-.0116, .0125], [-.0085, .0150], [-.0090, .0250], [-.0050, .0285], [.0050, .0285], [.0090, .0250], [.0085, .0150], [.0116, .0125], [.0120, .004]], 28, 1).rotateZ(PI / 2).translate(0, -.253, 0), ...GOLD), ...[-1, 1].map(s => of(ball(.0105, s * .0095, -.253, 0, .50), '#23467c', HORN, .1, .20)),
    of(bar([[0, .126, -.150], [0, .105, -.118], [0, .0945, -.060], [0, .0925, 0], [0, .0945, .060], [0, .105, .118], [0, .126, .150]], t => { const k = abs(t * 2 - 1); return [.0068 + .0068 * (1 - k) ** 1.4, .0062 + .0085 * (1 - k) ** 1.4 + .0040 * ss(.84, .97, k)]; }, { K: 10, n: 34 }), ...GOLD), ...[-1, 1].map(s => of(ball(.0105, 0, .130, s * .153, .85), ...GOLD)),
    ...[-1, 1].map(s => of(strip([[s * .0120, .086, 0], [s * .0098, .125, 0], [s * .0062, .172, 0]], q => .0145 * (1 - q) ** .8 + .0008, .0016, 10), ...GOLD)), of(ball(.0080, .0125, .098, 0, .5), '#23467c', HORN, .1, .20), of(ball(.0080, -.0125, .098, 0, .5), '#23467c', HORN, .1, .20),
    of(blade({ y0: .098, y1: 1.06, n: 32, w: t => (t < .84 ? lerp(.0370, .0245, t / .84) : .0245 * (1 - ((t - .84) / .16) ** 1.6)), th: t => lerp(.0062, .0030, t), f: .0085, d: .52, f1: .70, bev: .66 }), ...BRIGHT),
    // letters nobody can read any more, laid into the fuller
    ...[-1, 1].flatMap(s => Array.from({ length: 13 }, (_, i) => { const y = .215 + i * .034, a = [.5, -.5, 0, .9, -.2][i % 5]; return of(strip([[s * .0035, y - .0095, a * .0045], [s * .0035, y, -a * .0030], [s * .0035, y + .0095, a * .0045]], () => .00055, .0010, 2), ...GOLD); }))]; },
  pike() { return [
    of(turned([[-.855, .0120], [-.840, .0140], [-.40, .0155], [.10, .0160], [.70, .0146], [1.13, .0118]], 10, 3), ...ASH), of(turned([[-.880, .004], [-.868, .0105], [-.800, .0152], [-.795, .0138]], 10, 2), ...IRON),
    of(turned([[1.05, .0142], [1.054, .0160], [1.10, .0156], [1.150, .0130], [1.172, .0098], [1.19, .0072]], 12, 2), ...IRON), ...[-1, 1].flatMap(s => [of(strip([[s * .0150, 1.06, 0], [s * .0157, .95, 0], [s * .0163, .82, 0]], q => .0062 * (1 - .4 * q), .0014, 8), ...IRON), ...[.99, .86].map(y => of(rivet(s * .0165, y, 0, .0032), ...IRON))]),
    of(blade({ y0: 1.165, y1: 1.520, n: 26, w: t => (t < .10 ? .0070 : t < .34 ? lerp(.0070, .0290, ss(.10, .34, t)) : .0290 * (1 - ((t - .34) / .66) ** 1.35)), th: t => lerp(.0072, .0028, t), f: .0012, bev: .14 }).rotateY(PI / 2), '#7b7d7e', METAL, .86, .42),
    // a rag under the head keeps the shaft dry
    of(turned([[.955, .0160], [.962, .0182], [.990, .0188], [1.018, .0184], [1.026, .0162]], 10, 2), '#7c2b22', STRAP, 0, .95), ...[0, 1.9, 3.7].map((a, i) => of(strip([[cos(a) * .016, .966, sin(a) * .016], [cos(a) * .026, .925 - i * .008, sin(a) * .024], [cos(a + .3) * .021, .872 - i * .017, sin(a + .3) * .022]], q => .0060 - .0025 * q, .0007, 6), '#7c2b22', CLOTH, 0, .95))]; },
  trident() { return [
    of(turned([[-.865, .0125], [-.35, .0158], [.15, .0165], [.75, .0150], [1.13, .0128]], 10, 4), ...DRIFT), of(turned([[-.935, .0015], [-.910, .0085], [-.850, .0150], [-.845, .0138]], 10, 2), ...BRONZE),
    of(turned([[-.130, .0160], [-.126, .0184], [.026, .0184], [.030, .0162]], 10, 1), '#3f5a50', CORD, 0, .95), of(turned([[.905, .0146], [.909, .0170], [1.012, .0166], [1.016, .0142]], 10, 1), '#3f5a50', CORD, 0, .95),
    of(turned([[1.052, .0140], [1.056, .0168], [1.066, .0168], [1.070, .0150], [1.145, .0152], [1.180, .0185], [1.205, .0165], [1.225, .0100]], 12, 2), ...BRONZE),
    of(bar([[-.113, 1.345, 0], [-.114, 1.270, 0], [-.090, 1.212, 0], [-.042, 1.186, 0], [0, 1.190, 0], [.042, 1.186, 0], [.090, 1.212, 0], [.114, 1.270, 0], [.113, 1.345, 0]], t => { const k = abs(t * 2 - 1); return [.0088 + .0040 * (1 - k), .0092]; }, { K: 8, n: 34, side: v(0, 0, 1) }), ...BRONZE),
    ...[[-.113, 1.330, 1.535], [0, 1.200, 1.620], [.113, 1.330, 1.535]].flatMap(([x, a, b]) => [of(turned([[a, .0088], [b - .10, .0068], [b - .074, .0060]], 8, 2).translate(x, 0, 0), ...BRONZE), of(blade({ y0: b - .098, y1: b, n: 16, w: t => (t < .30 ? lerp(.0050, .0185, (t / .30) ** 1.6) : .0185 * (1 - ((t - .30) / .70) ** 1.15)), th: t => lerp(.0070, .0020, t), f: .001, bev: .12 }).rotateY(PI / 2).translate(x, 0, 0), ...BRONZE)])]; },
  boardaxe() { return [
    of(turned([[-.368, .0095, .0080, .002], [-.358, .0200, .0150, .002], [-.325, .0195, .0150, .001], [-.27, .0160, .0128], [-.08, .0168, .0130, -.002], [.12, .0165, .0130], [.27, .0178, .0140], [.350, .0172, .0138], [.358, .0120, .0100]], 12, 3), ...DARK),
    of(turned([[-.318, .0180, .0142], [-.314, .0196, .0158], [-.185, .0180, .0148], [-.181, .0160, .0128]], 12, 1), ...HEMP),
    of(skin(dense([[.268, .0225, .0205], [.274, .0245, .0225], [.336, .0250, .0230], [.343, .0225, .0205]], 1).map(([y, a, b]) => Array.from({ length: 14 }, (_, j) => { const f = (j + .5) / 14 * 2 * PI, x = cos(f), q = sin(f); return v(sign(x) * abs(x) ** .7 * a, y, sign(q) * abs(q) ** .7 * b); }))), ...IRON),
    ...[-1, 1].map(s => of(strip([[0, .275, s * .0165], [0, .20, s * .0158], [0, .125, s * .0150]], q => .0070 * (1 - .5 * q), .0014, 6).rotateY(0), ...IRON)),
    of(forged([[.012, .306, .030, .0200], [.040, .304, .030, .0125], [.070, .294, .040, .0082], [.100, .278, .058, .0056], [.126, .264, .073, .0036], [.143, .258, .080, .0007, .006]], 3, 3), '#5c5e60', METAL, .86, .44),
    of(spike([[-.014, .312, .0190, .0165], [-.050, .312, .0130, .0115], [-.100, .302, .0085, .0080], [-.158, .272, .0012, .0012]]), '#5c5e60', METAL, .86, .44)]; },
  axe() { return [
    of(turned([[-.305, .0120, .0100, 0], [-.292, .0230, .0165], [-.262, .0205, .0155], [-.20, .0165, .0135], [.10, .0165, .0135], [.28, .0182, .0142], [.352, .0180, .0140], [.358, .0110, .0090]], 12, 3), ...ASH),
    of(forged([[-.034, .310, .030, .0200], [-.026, .310, .033, .0225], [.022, .310, .033, .0215], [.050, .310, .036, .0130], [.080, .309, .050, .0075], [.100, .308, .064, .0042], [.112, .308, .070, .0007, .007]], 3, 3), '#6b6c6b', METAL, .84, .42)]; },
  pickaxe() { const eye = of(skin([[.288, .0230, .0205], [.292, .0265, .0240], [.350, .0265, .0240], [.355, .0235, .0210]].map(([y, a, b]) => Array.from({ length: 14 }, (_, j) => { const f = (j + .5) / 14 * 2 * PI, x = cos(f), q = sin(f); return v(sign(x) * abs(x) ** .7 * a, y, sign(q) * abs(q) ** .7 * b); }))), ...IRON); return [
    of(turned([[-.372, .0100, .0085], [-.362, .0210, .0160], [-.330, .0205, .0158], [-.26, .0168, .0135], [0, .0165, .0135], [.24, .0180, .0145], [.352, .0212, .0168], [.366, .0205, .0160], [.368, .0110, .0090]], 12, 3), ...ASH), eye,
    of(spike([[.012, .322, .0225, .0190], [.055, .322, .0165, .0140], [.120, .310, .0130, .0110], [.180, .286, .0085, .0080], [.232, .252, .0012, .0012]]), ...IRON),
    of(forged([[-.012, .322, .0225, .0190], [-.055, .322, .0165, .0145], [-.115, .311, .0110, .0150], [-.170, .289, .0062, .0175], [-.208, .264, .0010, .0200]], 4, 3), ...IRON)]; },
  mattock() { const [h, eye] = MAKE.pickaxe(); return [h, eye,
    ...[-1, 1].map(s => of(strip([[0, .300, s * .0190], [0, .235, s * .0165], [0, .160, s * .0152]], q => .0085 * (1 - .4 * q), .0016, 6), ...IRON)), ...[-1, 1].flatMap(s => [.255, .19].map(y => of(rivet(0, y, s * .0185, .0034), ...IRON))),
    of(spike([[.012, .322, .0235, .0200], [.060, .322, .0180, .0150], [.130, .312, .0140, .0120], [.195, .288, .0090, .0085], [.250, .256, .0012, .0012]]), ...IRON),
    // the hoe side lies across the handle and is as broad as her hand
    of(forged([[-.012, .322, .0235, .0200], [-.050, .322, .0150, .0230], [-.100, .314, .0098, .0330], [-.155, .294, .0062, .0420], [-.200, .268, .0036, .0465], [-.222, .251, .0007, .0480]], 4, 3), ...IRON)]; },
  warclub() { const K = 14, body = dense([[-.245, .0100, .0100, 0], [-.236, .0185, .0180], [-.215, .0175, .0170], [-.12, .0148, .0145], [.05, .0175, .0170, .004], [.20, .0235, .0225, .006], [.33, .0350, .0325, .002], [.43, .0455, .0430, -.002], [.505, .0450, .0425], [.560, .0300, .0285], [.578, .0060, .0060]], 4); return [
    of(skin(body.map(([y, a, b, z]) => Array.from({ length: K }, (_, j) => { const f = j / K * 2 * PI, k = 1 + (.05 * sin(f * 3 + y * 9) + .035 * sin(f * 5 - y * 23)) * ss(.05, .3, y); return v(cos(f) * a * k, y, z + sin(f) * b * k); }))), ...DARK),
    of(turned([[-.205, .0170], [-.200, .0188], [-.055, .0172], [-.050, .0152]], 12, 2), ...TAN), of(turned([[.292, .0325], [.296, .0352], [.330, .0395], [.336, .0372]], 14, 1), ...HEMP), of(turned([[.516, .0425], [.520, .0452], [.544, .0402], [.548, .0370]], 14, 1), ...HEMP),
    // flint splinters set into the wood, each a different one
    ...Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + .3, y = .375 + (i % 3) * .052, r = .043 + .002 * (i % 2), g = skin([[-.016, .3, .5], [-.007, 1, 1], [.004, .85, .8], [.016 + .003 * (i % 3), .06, .12]].map(([x, p, q], n) => Array.from({ length: 5 }, (_, j) => { const f = j / 5 * 2 * PI + i; return v(x, cos(f) * .0145 * p * (1 + .2 * sin(i * 3 + j * 2 + n)), sin(f) * .0095 * q); })), { sharp: [0, 1, 2, 3, 4] }); g.rotateZ(.25 * sin(i * 4)); g.translate(r, 0, 0); g.rotateY(-a); g.translate(0, y, 0); return of(g, i % 3 ? '#6c675f' : '#8b8475', STONE, 0, .6); })]; },
  stick() { return [of(turned([[-.28, .0130], [0, .0170, .0160], [.18, .0205, .0190, .004], [.32, .0250, .0230], [.36, .0160, .0150]], 10, 3), ...ASH)]; },
  buckler() { const R = .212, L = [], dome = (x, y) => .030 * (1 - (x * x + y * y) / (R * R)), X = [-.205, -.126, -.044, .040, .121, .205];
    for (let p = 0; p < 5; p++) { const a = X[p] + .0011, b = X[p + 1] - .0011, off = .0012 * sin(p * 5), rows = []; for (let i = 0; i <= 12; i++) { const f = [], k = []; for (let j = 0; j <= 3; j++) { const x = lerp(a, b, j / 3), y = (i / 6 - 1) * sqrt(max(0, .206 * .206 - x * x)), e = j % 3 ? 0 : .0016; f.push(v(x, y, .007 + off + dome(x, y) - e)); k.unshift(v(x, y, -.006 + dome(x, y))); } rows.push([...f, ...k]); } const g = skin(rows, { sharp: [0, 3, 4, 7] }), u = g.attributes.aU; for (let i = 0; i < u.count; i++) u.setXY(i, g.attributes.position.getY(i) * .9 + p * .37, g.attributes.position.getX(i) * 5.5 + p * .31); L.push(of(g, ['#9b8463', '#a89070', '#947b5b', '#a58c6a', '#99815f'][p], WOOD, 0, .86)); }
    { const rows = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * PI, c = cos(a), s = sin(a), w = 1 + .004 * sin(a * 7); rows.push([[.196, .0125], [.206, .0135], [.2155, .0090], [.2165, -.0060], [.210, -.0100], [.200, -.0085]].map(([r, z]) => v(c * r * w, s * r * w, z))); } L.push(of(skin(rows, { sharp: [0, 5], caps: false }), ...IRON)); }
    L.push(of(turned([[.032, .070], [.0385, .0685], [.0405, .064], [.0410, .048], [.0520, .0425], [.0640, .031], [.0715, .015], [.0725, .001]], 22, 2).rotateX(PI / 2), ...IRON)); for (let k = 0; k < 5; k++) { const a = k * 2 * PI / 5 + .3; L.push(of(rivet(cos(a) * .058, sin(a) * .058, .0425, .0042), ...IRON)); } for (let k = 0; k < 10; k++) { const a = k * PI / 5 + .1; L.push(of(rivet(cos(a) * .204, sin(a) * .204, .0145, .0046), ...IRON)); }
    for (const y of [-.075, .062]) L.push(of(strip([[-.066, y, .018], [-.056, y, -.018], [-.026, y, -.047], [.026, y, -.047], [.056, y, -.018], [.066, y, .018]], () => .0022, .0150, 16), '#5a371f', HIDE, 0, .8)); return L; },
  /** round and deep, beaten out of one sheet: rays round a boss like an eye, a rim of small discs. Bright enough to shave in */
  goldshield() { const R = .245, L = [], Y = ['#d9aa3c', METAL, .96, .15], D = ['#a97a22', METAL, .92, .30], z = r => .066 * (1 - (r / R) ** 2);
    L.push(of(turned([[.0005, .070], [.030, .0685], [.052, .0600], [.060, .0560], [.064, .0615], [.070, .0610], [.074, .0545], [.110, .0470], [.150, .0375], [.188, .0260], [.194, .0300], [.201, .0285], [.206, .0200], [.232, .0100], [.240, .0135], [.248, .0100], [.249, .0020], [.244, -.0040], [.232, .0010], [.180, .0190], [.110, .0390], [.0005, .0580]], 44, 2).rotateX(PI / 2), ...Y));
    for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI, c = cos(a), s = sin(a), w = k % 2 ? .0085 : .0125, r1 = k % 2 ? .150 : .182, rows = [[.082, .2], [.100, 1], [r1 - .030, .62], [r1, .04]].map(([r, q]) => [v(c * r - s * w * q, s * r + c * w * q, z(r) - .012), v(c * r, s * r, z(r) + .0045 * q - .004), v(c * r + s * w * q, s * r - c * w * q, z(r) - .012), v(c * r, s * r, z(r) - .018)]); L.push(of(skin(rows, { sharp: [0, 1, 2, 3] }), ...D)); }
    for (let k = 0; k < 28; k++) { const a = k / 28 * 2 * PI; L.push(of(rivet(cos(a) * .219, sin(a) * .219, .0150, .0062), ...D)); } L.push(of(new THREE.SphereGeometry(.0135, 14, 10).scale(1, 1, .7).translate(0, 0, .0720), ...RUBY));
    for (const y of [-.075, .062]) L.push(of(strip([[-.066, y, .030], [-.056, y, -.010], [-.026, y, -.040], [.026, y, -.040], [.056, y, -.010], [.066, y, .030]], () => .0022, .0150, 16), '#5a371f', HIDE, 0, .8)); return L; },
  /** the knight's: boards bent round the arm, red with a cream cross, flaking, rimmed with iron */
  kiteshield() { const T = .30, B = -.37, HW = .222, L = [], wide = y => y > .02 ? HW : HW * sqrt(max(0, 1 - ((.02 - y) / (.02 - B)) ** 1.9)), top = x => T + .035 * (1 - (x / HW) ** 2), z = x => .030 - x * x * 1.15;
    const board = (x0, x1, y0, y1, up, col) => { const rows = []; for (let i = 0; i <= 22; i++) { const f = [], k = []; for (let j = 0; j <= 6; j++) { const t = i / 22, q = lerp(x0, x1, j / 6), hi = y1 ?? top(q), y = lerp(y0, hi, t), w = wide(y) - .003, x = max(-w, min(w, q)); f.push(v(x, y1 === null ? min(y, top(x)) : y, z(x) + up)); k.unshift(v(x, y1 === null ? min(y, top(x)) : y, z(x) - .009)); } rows.push([...f, ...k]); } const g = skin(rows, { sharp: [0, 6, 7, 13] }), u = g.attributes.aU, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getY(i) * .9 + x0 * 3, p.getX(i) * 5.5); L.push(of(g, col, WOOD, 0, .80)); };
    board(-.222, -.121, B + .004, null, .0000, '#74281f'); board(-.119, -.001, B + .004, null, .0006, '#6a241c'); board(.001, .119, B + .004, null, .0002, '#7a2c22'); board(.121, .222, B + .004, null, .0005, '#6e261e'); board(-.030, .030, B + .012, null, .0026, '#b9a988'); board(-.222, .222, .070, .130, .0028, '#b3a27f');
    { const P = []; for (let i = 0; i <= 16; i++) { const x = lerp(-HW, HW, i / 16); P.push([x, top(x)]); } for (let i = 1; i <= 26; i++) { const y = lerp(T, B, i / 26); P.push([wide(y), y]); } for (let i = 25; i >= 0; i--) { const y = lerp(T, B, i / 26); P.push([-wide(y), y]); } P.pop(); const n = P.length, rows = []; for (let i = 0; i <= n; i++) { const [x, y] = P[i % n], [ax, ay] = P[(i + n - 1) % n], [bx, by] = P[(i + 1) % n], l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l; rows.push([[-.013, .0045], [-.003, .0065], [.0045, .0030], [.0045, -.0100], [-.003, -.0125], [-.012, -.0110]].map(([o, h]) => v(x + nx * o, y + ny * o, z(x) + h))); } L.push(of(skin(rows, { sharp: [0, 5], caps: false }), ...IRON)); }
    L.push(of(turned([[.006, .062], [.026, .058], [.040, .046], [.047, .030], [.060, .026], [.062, .012]], 22, 2).rotateX(PI / 2).translate(0, .100, .012), ...IRON)); for (const [x, y] of [[-.19, .10], [.19, .10], [0, .27], [0, -.10], [0, -.24], [-.11, .10], [.11, .10]]) L.push(of(rivet(x, y, z(x) + .004, .0050), ...IRON));
    for (const y of [-.075, .062]) L.push(of(strip([[-.066, y, .018], [-.056, y, -.018], [-.026, y, -.047], [.026, y, -.047], [.056, y, -.018], [.066, y, .018]], () => .0022, .0150, 16), '#5a371f', HIDE, 0, .8)); return L; },
  crossbow(big = 0) {
    const k = big ? 1.2 : 1, zp = big ? .305 : .255, wd = big ? DARK : WALNUT, y = big ? .036 : .034, P = [of(stock(big ? [[-.385, .0150, .010, -.066], [-.375, .0190, .016, -.072], [-.27, .0185, .018, -.052], [-.17, .0165, .020, -.030], [-.06, .0205, .026, -.028], [.10, .0215, .028, -.028], [.26, .0200, .028, -.022], [.345, .0170, .026, -.010]] : [[-.345, .0135, .008, -.058], [-.335, .0170, .014, -.064], [-.24, .0165, .016, -.046], [-.15, .0148, .018, -.026], [-.05, .0180, .026, -.026], [.09, .0190, .028, -.026], [.22, .0175, .028, -.019], [.29, .0145, .025, -.008]]), ...wd)];
    // two rails with the bolt's groove between them, the nut that holds the string, the long lever under it
    for (const s of [-1, 1]) P.push(of(bar([[s * .0085, .0295, -.015], [s * .0085, .0300, zp * .5], [s * .0085, .0285, zp + .02]], () => [.0045, .0028], { K: 8, n: 6, sq: .6 }), big ? '#cdbf9f' : wd[0], big ? HORN : WOOD, 0, .5));
    P.push(of(turned([[-.0135, .0115], [.0135, .0115]], 12, 1).rotateZ(PI / 2).translate(0, .024, -.030), '#c9bb99', HORN, 0, .5), of(bar([[0, -.018, -.040], [0, -.045, -.066], [0, -.052, -.120], [0, -.047, -.190 * k]], t => [.0040 + .002 * t, .0036], { K: 8, n: 12 }), ...IRON));
    // the steel bow, thickest in the middle, bound to the stock with cord
    const h = big ? .42 : .34, back = big ? .115 : .095; P.push(of(bar([[-h, y, zp - back], [-h * .66, y, zp - back * .30], [-h * .25, y, zp - back * .02], [0, y - .002, zp], [h * .25, y, zp - back * .02], [h * .66, y, zp - back * .30], [h, y, zp - back]], t => { const q = 1 - abs(t * 2 - 1); return [(.0052 + .0100 * q ** .6) * k, .0036 + .0040 * q ** .7]; }, { K: 8, n: 30, side: v(0, 1, 0), sq: .55 }), ...(big ? ['#54595e', METAL, .9, .36] : IRON)));
    for (const s of [-1, 1]) P.push(of(ball(.0066, s * h, y, zp - back), ...IRON), of(bar([[s * .017, .012, zp - .040], [s * .026, .040, zp - .004], [s * .010, .047, zp + .012], [-s * .012, .030, zp + .016], [-s * .020, .004, zp - .030]], () => .0044, { K: 7, n: 12 }), ...HEMP));
    P.push(of(bar([[-.017 * k, .004, zp + .02], [-.040 * k, .004, zp + .060], [-.034 * k, .004, zp + .115], [0, .004, zp + .130], [.034 * k, .004, zp + .115], [.040 * k, .004, zp + .060], [.017 * k, .004, zp + .02]], () => .0046 * k, { K: 8, n: 26 }), ...IRON));
    if (big) { for (const z of [.055, .185]) P.push(of(skin([-.009, -.008, .008, .009].map((q, i) => Array.from({ length: 16 }, (_, j) => { const f = (j + .5) / 16 * 2 * PI, x = cos(f), s = sin(f), r = i % 3 ? 1.07 : 1.01; return v(sign(x) * abs(x) ** .42 * .0212 * r, sign(s) * abs(s) ** .42 * .0285 * r, z + q); }))), ...BRASS));
      P.push(of(turned([[-.052, .0085], [-.048, .0125], [.048, .0125], [.052, .0085]], 10, 1).rotateZ(PI / 2).translate(0, .024, -.300), ...IRON)); for (const s of [-1, 1]) P.push(of(bar([[s * .052, .024, -.300], [s * .058, .046 * s + .024, -.300 - .012 * s]], () => .0048, { K: 6, n: 3 }), ...IRON), of(turned([[-.020, .0050], [-.017, .0082], [.017, .0082], [.020, .0050]], 8, 1).rotateZ(PI / 2).translate(s * .080, .046 * s + .024, -.300 - .012 * s), ...ASH)); }
    return P; },
  arbalest() { return MAKE.crossbow(1); },
  bolt() { return [of(turned([[-.180, .0040], [-.176, .0056], [-.08, .0060], [.16, .0052], [.166, .0035]], 7, 1).rotateX(PI / 2), '#b08a58', WOOD, 0, .8), of(turned([[.140, .0062], [.144, .0072], [.168, .0068], [.186, .0098], [.246, .0005]], 4, 1, { sharp: [0, 1, 2, 3] }).rotateX(PI / 2), ...IRON), ...[-1, 1].map(s => of(strip([[s * .012, .0015, -.176], [s * .014, .0015, -.130], [s * .006, .0015, -.092]], q => .0085 * (1 - q * .9), .0005, 4), '#574536', HIDE, 0, .9)), of(turned([[-.100, .0058], [-.098, .0066], [-.088, .0066], [-.086, .0058]], 7, 1).rotateX(PI / 2), ...HEMP)]; },
};
/** the limbs of a bow along its curve: rx, rz (half width and half depth) from the middle of the bow to its tip */
function limbs(C, rx, rz, n = 40) { const c = new THREE.CatmullRomCurve3(C.map(p => v(...p))), rows = []; for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPoint(t), d = c.getTangent(t), b = v(0, -d.z, d.y), m = 1 - abs(t * 2 - 1); rows.push(Array.from({ length: 10 }, (_, j) => { const f = (j + .5) / 10 * 2 * PI, x = cos(f), q = sin(f); return p.clone().add(v(sign(x) * abs(x) ** .7 * rx(m), 0, 0)).addScaledVector(b, sign(q) * abs(q) ** .7 * rz(m)); })); } return { g: skin(rows), c }; }
const BOWS = {
  hornbow() { const C = [[0, -.56, -.15], [0, -.515, -.172], [0, -.44, -.160], [0, -.32, -.055], [0, -.15, .040], [0, 0, .030], [0, .15, .040], [0, .32, -.055], [0, .44, -.160], [0, .515, -.172], [0, .56, -.15]];
    // wood in the middle, horn on the side that is pressed, sinew on the one that is stretched, bone at the tips
    const { g, c } = limbs(C, m => lerp(.0070, .0168, ss(0, .30, m)) * (1 - .22 * ss(.80, 1, m)), m => lerp(.0085, .0092, m) + .0070 * ss(.80, 1, m)), at = (a, b, k, dz) => bar(Array.from({ length: 7 }, (_, i) => { const t = lerp(a, b, i / 6), p = c.getPoint(t), d = c.getTangent(t); return p.add(v(0, -d.z * dz, d.y * dz)); }), t => k * (.55 + .45 * sin(t * PI) ** .4), { K: 8, n: 16 }), tips = [];
    for (const [a, b] of [[0, .085], [1, .915]]) tips.push(of(at(a, b, .0098, 0), '#d6c8a4', HORN, 0, .5)); for (const t of [.115, .20, .36, .64, .80, .885]) { const p = c.getPoint(t), d = c.getTangent(t), r = skin([-.0085, -.0075, .0075, .0085].map((q, i) => Array.from({ length: 10 }, (_, j) => { const f = (j + .5) / 10 * 2 * PI, e = i % 3 ? 1 : .86; return p.clone().addScaledVector(d, q).add(v(cos(f) * .0186 * e, 0, 0)).addScaledVector(v(0, -d.z, d.y), sin(f) * .0118 * e); }))); tips.push(of(r, ...HEMP)); }
    return [[of(g, '#4a3222', HORN, 0, .46), of(turned([[-.066, .0165, .0190], [-.062, .0180, .0205], [.062, .0180, .0205], [.066, .0165, .0190]], 12, 2).translate(0, 0, .030), ...TAN)], tips, .56, -.15]; },
  lavabow() { const C = [[0, -.64, -.17], [0, -.52, -.13], [0, -.36, -.01], [0, -.14, .04], [0, 0, .045], [0, .14, .04], [0, .36, -.01], [0, .52, -.13], [0, .64, -.17]], { g, c } = limbs(C, m => lerp(.0065, .0172, ss(0, .5, m)), m => lerp(.0080, .0190, ss(0, .7, m)), 48);
    // cooled rock that is still open in places: broken scales stand off its back
    const L = []; for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, t = .5 + s * (.115 + (i >> 1) * .058), p = c.getPoint(t), d = c.getTangent(t).multiplyScalar(s), b = v(0, -d.z, d.y).multiplyScalar(s), h = .020 - .0018 * (i >> 1); const r = skin([[0, 1], [.55, .72], [1, .08]].map(([k, w]) => Array.from({ length: 5 }, (_, j) => { const f = j / 5 * 2 * PI; return p.clone().addScaledVector(b, .008 + h * k).addScaledVector(d, cos(f) * .017 * w + k * .020).add(v(sin(f) * .0095 * w, 0, 0)); })), { sharp: [0, 1, 2, 3, 4] }); L.push(of(r, '#2b2629', LAVA, .1, .6, .35)); }
    return [[of(g, '#322b2d', LAVA, .1, .6, 1), of(turned([[-.070, .0195, .0222], [-.066, .0208, .0235], [.066, .0208, .0235], [.070, .0195, .0222]], 12, 2).translate(0, 0, .045), '#3a2a22', STRAP, 0, .8)], L, .64, -.17]; },
};

const GEO = {}, EDGE = {}, join = L => { const g = mergeGeometries(L); g.computeBoundingSphere(); return g; }, mesh = (g, G) => { const m = new THREE.Mesh(g, armsMat()); m.castShadow = m.receiveShadow = true; G?.add(m); return m; };
let STR = null, HOTSTR = null;
export const boltGeo = () => GEO.bolt ??= join(MAKE.bolt());
export const boltMesh = () => mesh(boltGeo());
const shape = id => { if (!GEO[id]) { LAST = null; GEO[id] = join((MAKE[id] || MAKE.stick)()); EDGE[id] = LAST; } return GEO[id]; };
/** what a blade goes into: leather sewn round it, a throat, a tip, and two straps that go up to her belt. Same origin as the weapon */
const FIT = { cutlass: ['#3a2a1e', BRASS], scimitar: ['#4a2320', BRASS], goldscimitar: ['#1f2f4a', GILT], royalsword: ['#5a0f1a', GILT], machete: ['#5b4026', null], kukri: ['#2f241d', BRASS], longsword: ['#3f2c1f', STEEL], rapier: ['#2b2522', STEEL], excalibur: ['#262d42', GOLD] };
export function sheathMesh(id) {
  shape(id); const { y0, y1, w, c = () => 0, th } = EDGE[id], [hide, metal] = FIT[id], a = max(y0, .076), b = y1 + .014, rows = (t0, t1, n, fat) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(t0, t1, i / n), y = lerp(a, b, t), q = clamp((y - y0) / (y1 - y0), 0, 1), W = max(w(min(q, .97)), .0055) + .0042 + fat, T = th(q) + .0042 + fat, C = c(q); return Array.from({ length: 12 }, (_, j) => { const f = (j + .5) / 12 * 2 * PI, x = cos(f), z = sin(f); return v(sign(x) * abs(x) ** .8 * T, y, C + sign(z) * abs(z) ** .8 * W); }); });
  const L = [of(skin(rows(0, 1, 26, 0)), hide, HIDE, 0, .62)], band = (t0, t1, m) => L.push(of(skin(rows(t0, t1, 3, .0013)), ...m)), k = .06 / (b - a) * .7;
  if (metal) { band(0, k * 1.1, metal); band(1 - k * 1.5, 1, metal); } else { band(0, k * .5, ['#3d2a1a', HIDE, 0, .8]); band(1 - k * .6, 1, ['#3d2a1a', HIDE, 0, .8]); }
  band(k * 1.6, k * 2.1, ['#2e2016', HIDE, 0, .8]); band(k * 5.4, k * 5.9, ['#2e2016', HIDE, 0, .8]);
  return mesh(join(L));
}
/** a weapon with its grip at the origin, blade or shaft along +y (crossbows along +z, the shield faces +z). Bows also carry limbs, veins and string, crossbows string and bolt */
export function makeWeaponMesh(id) {
  const G = new THREE.Group(), line = P => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(P.map(p => v(...p))), id === 'lavabow' ? HOTSTR ??= new THREE.LineBasicMaterial({ color: '#ffb870' }) : STR ??= new THREE.LineBasicMaterial({ color: '#e6dcc8' })); G.add(l); return l; };
  if (BOWS[id]) { const [a, b, h, z] = GEO[id] ??= (([a, b, h, z]) => [join([...a, ...b]), null, h, z])(BOWS[id]()); void b; G.limbs = mesh(a.clone(), G); G.string = line([[0, -h, z], [0, 0, z], [0, h, z]]); return G; } // each its own copy: it bends
  mesh(shape(id), G);
  if (id === 'crossbow' || id === 'arbalest') { const b = id === 'arbalest', h = b ? .42 : .34, y = b ? .036 : .034, z = b ? .19 : .16; G.string = line([[-h, y, z], [0, y, -.02], [h, y, z]]); G.bolt = boltMesh(); G.bolt.position.set(0, b ? .040 : .038, b ? .16 : .15); G.add(G.bolt); }
  return G;
}
