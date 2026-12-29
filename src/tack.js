// Saddle, blanket, bridle and breast strap. What lies on the horse is cut out of her own skin and moves with it; the saddle is one solid
// piece of leather on her back, with stirrups that hang and swing from it.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { furNoise, lamp } from './hair.js';
import { BUMP, kitMat } from './dress.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, PI, hypot, exp } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

let SKIN = null;
/** how far a spot of the coat is from anything the shader below ever draws there, whatever she wears. Five of six triangles never show a thing: those are not cut out at all. R: size of the triangle */
const bare = (ly, x, y, z, R) => {
  if (ly === 0) return max(abs(z + .02) - .29, 1.25 - y); if (ly === 1) { const h = 1.64 - y; return min(max(abs(z - .10 - h * .10) - .185 + .10 * ss(.22, .42, h), h - .43), max(abs(z + .05) - .205, h - .20)); }
  if (ly === 2) { if (y > 2.15 + R) return 9; const a = z - 1.08, b = y - 2.12, t = a * .62 - b * .78, v = a * .78 + b * .62; let d = min(abs(t - .430 + v * .10), abs(t - .462 + v * .10), v > -.10 - R ? abs(t - .050) : 9, t > .04 - R && t < .446 + R ? abs(v + .030 + t * .05) : 9) - .0095; return min(d, abs(t - .515 + v * .16) - .0135, v > -.03 - R ? abs(t - .100 + v * .12) - .0095 : 9, t > .03 - R && t < .615 + R ? abs(v + .012 + t * .085) - .0085 : 9, v > -.02 - R ? abs(t - .045) - .0115 : 9); }
  const seg = (ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = min(1, max(0, ((z - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return hypot(z - ax - dx * t, y - ay - dy * t); }; return min(seg(.30, 1.50, .52, 1.335) - .0155, seg(.52, 1.335, .76, 1.235) - .0155, max(abs(x) - .013, .98 - y, y - 1.235), max(abs(z - .235) - .030, y - 1.70));
};
/** pieces cut from the coat, lifted a little off it. ly tells the shader what it is: 0 blanket, 1 skirts and flaps, 2 bridle, 3 straps, 4 the rolled edge of the blanket */
function cut(G) {
  if (SKIN) return SKIN; const P = G.attributes.position, N = G.attributes.normal, ix = G.index.array, A = G.attributes.skinIndex, W = G.attributes.skinWeight, get = ['getX', 'getY', 'getZ', 'getW'], idx = [], pos = [], nor = [], si = [], sw = [], bp = []; let n = 0;
  const shell = (off, keep, ly) => { const map = new Map(), vid = i => { let k = map.get(i); if (k === undefined) { k = n++; map.set(i, k); const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i), o = typeof off === 'function' ? off(x, y, z) : off; pos.push(x + nx * o, y + ny * o, z + nz * o); bp.push(x, y, z, ly); nor.push(nx, ny, nz); for (const c of get) { si.push(A[c](i)); sw.push(W[c](i)); } } return k; }; for (let t = 0; t < ix.length; t += 3) { const a = ix[t], b = ix[t + 1], c = ix[t + 2]; if (!keep(P.getX(a), P.getY(a), P.getZ(a))) continue; const X = (P.getX(a) + P.getX(b) + P.getX(c)) / 3, Y = (P.getY(a) + P.getY(b) + P.getY(c)) / 3, Z = (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3; let R = 0; for (const i of [a, b, c]) R = max(R, hypot(P.getX(i) - X, P.getY(i) - Y, P.getZ(i) - Z)); if (bare(ly, X, Y, Z, R * 1.5 + .004) < R * 1.5 + .004) idx.push(vid(a), vid(b), vid(c)); } };
  shell(.020, (x, y, z) => y > .75 && z > -.5 && z < .5, 0); shell(.031, (x, y, z) => y > 1.0 && z > -.45 && z < .5, 1); shell(.007, (x, y, z) => z > .85 && y > 1.45, 2); shell(.010, (x, y, z) => z > .2 && y > .85 && y < 1.72 && z < 1.0, 3);
  // the edge of the blanket behind the saddle is what one sees when riding: a soft roll with threads hanging from it
  const Z = -.312, ring = []; for (let k = 0; k <= 56; k++) { const f = (k / 56 * 2 - 1) * 1.92, dx = sin(f), dy = cos(f); let w = 0, r = 0, best = 1e9, bi = 0, nx = 0, ny = 0; for (let i = 0; i < P.count; i++) { const z = P.getZ(i) - Z; if (abs(z) > .045) continue; const x = P.getX(i), y = P.getY(i) - 1.30, R = hypot(x, y), a = Math.atan2(x, y) - f, e = (a * R) ** 2 + z * z, q = 1 / (e + 1e-4) ** 2; if (R < .15) continue; w += q; r += R * q; nx += N.getX(i) * q; ny += N.getY(i) * q; if (e < best) { best = e; bi = i; } } r /= w || 1; const l = hypot(nx, ny) || 1; ring.push({ x: dx * r, y: 1.30 + dy * r, nx: nx / l, ny: ny / l, i: bi }); }
  const b0 = n; for (const [k, q] of ring.entries()) for (let c = 0; c < 9; c++) { const a = c / 8 * 6.2832, rr = .0095 + .0015 * sin(k * 1.7), u = cos(a) * rr + .021, v = sin(a) * rr; pos.push(q.x + q.nx * u, q.y + q.ny * u, Z + v); nor.push(q.nx * cos(a), q.ny * cos(a), sin(a)); bp.push(k / 56, c / 8, 0, 4); for (const g of get) { si.push(A[g](q.i)); sw.push(W[g](q.i)); } n++; } for (let k = 0; k < 56; k++) for (let c = 0; c < 8; c++) { const a = b0 + k * 9 + c; idx.push(a, a + 1, a + 9, a + 1, a + 10, a + 9); }
  const f0 = n; for (let k = 0; k < 150; k++) { const u = (k + .5) / 150 * 56, q = ring[Math.floor(u)], q2 = ring[min(56, Math.floor(u) + 1)], t = u % 1, x = q.x + (q2.x - q.x) * t, y = q.y + (q2.y - q.y) * t, nx = q.nx, ny = q.ny, L = .030 + .012 * sin(k * 2.7) + .006 * sin(k * 7.1), sl = .006 * sin(k * 5.3); for (const [a, b] of [[-1, 0], [1, 0], [-.6, 1], [.6, 1]]) { const down = b * L; pos.push(x + nx * .016 + a * .0022 * ny + sl * b * ny, y + ny * .016 - a * .0022 * nx - sl * b * nx, Z - .004 - down); nor.push(nx, ny, 0); bp.push(k / 150, b, k * .37 % 1, 5); for (const g of get) { si.push(A[g](q.i)); sw.push(W[g](q.i)); } n++; } const o = f0 + k * 4; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('bp', new THREE.Float32BufferAttribute(bp, 4)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); return SKIN = g;
}
/** a mare in foal: round and low behind the girth. In coat and tack alike */
export const BELLY = 'uniform float uBelly;vec3 belly(vec3 p){if(uBelly>0.){float b=uBelly*smoothstep(-.64,-.18,p.z)*smoothstep(.40,-.02,p.z)*smoothstep(.72,.92,p.y);p.x*=1.+.58*b*smoothstep(1.56,1.10,p.y);p.y-=.22*b*smoothstep(1.34,.98,p.y);}return p;}';
/** uTk: what is on: blanket, saddle, on the head (0 nothing, 1 a halter of rope, 2 a leather bridle), breast collar */
export function skins(src, geo, uCa, uCb, uWet, uTk, uBelly = { value: 0 }) {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = s => {
    lamp(s);
    Object.assign(s.uniforms, { uCa, uCb, uWet, uTk, uBelly, uFur: { value: furNoise() } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bp;varying vec4 vB;' + BELLY).replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=bp;transformed=belly(transformed);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vB;uniform vec3 uCa,uCb;uniform vec4 uWet,uTk;uniform highp sampler3D uFur;float ro;' + BUMP + `
      float sq(vec2 p,vec2 a,vec2 b,vec2 c){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.),e=length(p-a-d*t);d=c-b;t=clamp(dot(p-b,d)/dot(d,d),0.,1.);return min(e,length(p-b-d*t));}`)
      .replace('#include <color_fragment>', `float hH=0.;{vec3 b=vB.xyz,c=vec3(0.),L=vec3(.105,.045,.020);float ly=vB.w,ax=abs(b.x);bool on=false;ro=.55;vec3 cream=vec3(.70,.61,.46);
      if((ly<.5||ly>3.5)&&uTk.x<.5||ly>.5&&ly<1.5&&uTk.y<.5)discard;
      if(ly<.5){ // a woven blanket: bands and stepped diamonds
        vec2 q=vec2(b.z+.02,b.y-1.62);vec2 e=vec2(abs(q.x)-.29,-q.y-.37);float sd=length(max(e+.09,0.))+min(max(e.x+.09,e.y+.09),0.)-.09;
        if(sd<0.){on=true;ro=.97;float u=q.x+.29,h=-q.y,st=floor(h*70.)/70.;vec4 n=cn(b*vec3(60.,190.,60.)),n2=cn(b*14.);float band=max(step(abs(u-.022),.0055),step(abs(u-.104),.0055)),du=floor(abs(u-.063)*170.)/170.,dd=floor((1.-abs(fract(h*7.4+.25)-.5)*2.)*.036*170.)/170.,di=step(du,dd-.001),in_=step(du,dd-.0145);
          c=uCa;c=mix(c,uCb,band);c=mix(c,cream,di*(1.-band));c=mix(c,uCb*.8,in_*(1.-band));c=mix(c,mix(uCa,uCb,.5),step(abs(u-.18),.004)+step(abs(u-.215),.004));if(sd>-.013)c=cream*.8;c*=(.66+.30*n.r+.22*n2.g)*(.86+.18*sin(b.y*900.)*sin(b.z*900.));c=mix(c,vec3(.42,.33,.23),.22*n2.b);hH=(n.r-.5)*.0016+n2.r*.003;} }
      else if(ly<1.5){ // skirt behind, flap below, both stitched along the edge
        float h=1.64-b.y,mid=.10+h*.10,w=.185-.10*smoothstep(.22,.42,h),s1=max(abs(b.z-mid)-w,h-.43);vec2 e=vec2(abs(b.z+.05)-.205,h-.20);float s2=length(max(e+.07,0.))+min(max(e.x+.07,e.y+.07),0.)-.07,sd=min(s1,s2);
        if(sd<0.&&ax>.035){on=true;vec4 n=cn(b*vec3(26.)),n2=cn(b*90.);ro=.46+.25*n.g;c=L*(1.35+.9*n.r);float f1=smoothstep(.006,-.004,s1)*0.+step(s1,0.);c*=mix(1.,.80,f1);c*=1.-.55*smoothstep(-.010,-.001,sd)*.8;if(f1>.5&&s1>-.008)c*=.5;float se=smoothstep(.0016,.0006,abs((f1>.5?s1:s2)+.014))*step(0.,sin((b.y+b.z)*700.));c=mix(c,cream*.75,se*.8);hH=(n2.r-.5)*.0009+n.r*.0016-smoothstep(.003,.0,abs((f1>.5?s1:s2)+.014))*.0012+f1*.004;
          vec2 cc=vec2(b.z+.205,h-.105);float r=length(cc);if(r<.0175){c=mix(vec3(.50,.47,.42),vec3(.20,.18,.16),smoothstep(.012,.0175,r)+.5*step(abs(r-.009),.0012));ro=.30;hH=.004-r*r*20.;} } }
      else if(ly<2.5&&uTk.z<1.5){ // her own lasso: a turn over the nose, up the cheek, round behind the ears
        vec2 r=vec2(b.z-1.08,b.y-2.12);float t=r.x*.62-r.y*.78,v=r.x*.78+r.y*.62,d=1.,u=0.,e;e=abs(t-.430+v*.10);if(e<d){d=e;u=v;}e=abs(t-.462+v*.10);if(e<d){d=e;u=v+.004;}if(v>-.10){e=abs(t-.050);if(e<d){d=e;u=v;}}if(t>.04&&t<.446&&ax>.02){e=abs(v+.030+t*.05);if(e<d){d=e;u=t;}}
        if(uTk.z>.5&&d<.0095&&b.y<2.150){on=true;ro=.96;float q=d/.0095,tw=sin(u*520.+(t+v)*260.)*.5+.5;c=vec3(.50,.36,.19)*(.62+.55*tw)*(.80+.35*cn(b*160.).r)*(1.-.45*q*q);hH=sqrt(max(0.,1.-q*q))*.0062+tw*.0011;} }
      else if(ly<2.5){vec2 r=vec2(b.z-1.08,b.y-2.12);float t=r.x*.62-r.y*.78,v=r.x*.78+r.y*.62,d=1.;d=min(d,abs(t-.515+v*.16)-.0135);if(v>-.03)d=min(d,abs(t-.100+v*.12)-.0095);if(t>.03&&t<.615&&ax>.02)d=min(d,abs(v+.012+t*.085)-.0085);if(v>-.02)d=min(d,abs(t-.045)-.0115);
        if(d<0.&&b.y<2.150){on=true;c=L*(1.25+.5*cn(b*40.).r);c*=1.-.5*smoothstep(-.0035,0.,d);hH=-smoothstep(-.004,0.,d)*.0016;ro=.42;float k=length(vec2(t-.515+v*.16,v+.012+t*.085));if(k<.010&&ax>.03){c=vec3(.52,.49,.44);ro=.28;} } }
      else if(ly<3.5){vec2 p=b.zy;float d=1.;if(uTk.w>.5){d=sq(p,vec2(.30,1.50),vec2(.52,1.335),vec2(.76,1.235))-.0155;d=min(d,max(ax-.013,max(.98-b.y,b.y-1.235)));}if(uTk.x>.5||uTk.y>.5)d=min(d,max(abs(b.z-.235)-(uTk.y>.5?.030:.022),b.y-(uTk.y>.5?1.33:1.70)));
        if(d<0.){on=true;c=L*(1.35+.6*cn(b*38.).r);c*=1.-.45*smoothstep(-.004,0.,d);float se=smoothstep(.0014,.0005,abs(d+.005))*step(0.,sin((b.y-b.z)*800.));c=mix(c,cream*.7,se*.7);hH=-smoothstep(-.005,0.,d)*.002;ro=.46;float k=length(vec2(b.z-.72,b.y-1.25));if(k<.016&&ax>.05){c=vec3(.52,.49,.44);ro=.28;} } }
      else if(ly<4.5){on=true;ro=.97;float n=cn(vec3(b.x*260.,b.y*9.,2.)).r;c=mix(uCb,cream,step(.5,fract(b.x*56.+b.y*2.)))*(.55+.5*n);hH=n*.002;}
      else{on=true;ro=.97;c=mix(cream,uCb,step(.72,b.z))*(.62+.4*b.z)*(1.-.25*b.y);}
      if(!on)discard;diffuseColor.rgb=c*mix(1.,.62,uWet.w*step(ro,.9)*.0+uWet.w*step(.9,ro));}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(ro,ro*.7,uWet.w);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=ro<.31?.85:0.;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumped(normal,hH);');
  }; m.customProgramCacheKey = () => 'tack4'; const q = new THREE.SkinnedMesh(cut(geo), m); q.bind(src.skeleton, src.bindMatrix); q.castShadow = false; q.receiveShadow = true; return q;
}
/** the same rope the halter is tied from, for anything with a round body. uv.x: once around, uv.y: metres along */
export function ropeMat() {
  const m = new THREE.MeshStandardMaterial({ roughness: .96, side: THREE.DoubleSide }); m.onBeforeCompile = s => { lamp(s); s.uniforms.uFur = { value: furNoise() }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=vec3(cos(uv.x*6.2832)*.0085,uv.y,uv.x*6.2832);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;uniform highp sampler3D uFur;' + BUMP).replace('#include <color_fragment>', 'float tw=sin(vR.y*520.+vR.z*2.)*.5+.5;diffuseColor.rgb=vec3(.50,.36,.19)*.82*(.62+.55*tw)*(.80+.35*cn(vec3(vR.x,vR.y,vR.x)*160.).r);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumped(normal,tw*.0013);'); }; m.customProgramCacheKey = () => 'rope2'; return m;
}
// ---- the saddle: sheets of (u, v) with a colour, all in one ----
class Sheets {
  constructor() { this.p = []; this.c = []; this.i = []; }
  add(nu, nv, at, col, closed) { const b = this.p.length / 3, W = nu + (closed ? 0 : 1); for (let j = 0; j <= nv; j++) for (let i = 0; i < W; i++) { const u = i / nu, v = j / nv, p = at(u, v); this.p.push(...p); this.c.push(...(typeof col === 'function' ? col(u, v, p) : col)); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * W + i, d = b + j * W + (i + 1) % W; this.i.push(a, d, a + W, d, d + W, a + W); } return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 4)); g.setIndex(this.i); g.computeVertexNormals(); return g; }
}
const LEA = [.115, .048, .021], DARK = [.055, .026, .013], WORN = [.20, .098, .046], MET = [.52, .49, .44], sh = (c, k, s = 1) => [c[0] * k, c[1] * k, c[2] * k, s];
let SEAT = null, STIR = null;
function seat() {
  if (SEAT) return SEAT; const S = new Sheets(), half = t => .150 - .072 * ss(.38, .92, t) - .012 * ss(.12, 0, t), top = t => 1.672 + .040 * ss(.26, .02, t) + .062 * ss(.66, .95, t);
  S.add(18, 22, (u, v) => { const a = (u * 2 - 1) * 1.38, w = half(v), y = top(v) - (1 - cos(a)) * (.105 + .02 * v) - .010 * exp(-(((u - .5) / .10) ** 2)) * ss(.15, .4, v) * ss(.95, .7, v); return [sin(a) * w * 1.06, y, -.250 + v * .485]; }, (u, v) => { const e = abs(u * 2 - 1); return sh(e < .74 ? WORN : LEA, (abs(e - .74) < .06 ? .55 : 1) * (.85 + .3 * exp(-(((v - .42) / .22) ** 2)))); });
  // cantle: a high rounded back with a rolled rim. Seen from behind it is a fan of leather with a stitched border
  const rim = a => .098 * (1 - abs(a) ** 2.6) + .004, cz = (a, b) => -.246 - .040 * b * (1 - .4 * a * a) + .085 * a * a, base = a => 1.688 - (1 - cos(a * 1.32)) * .112;
  S.add(34, 13, (u, v) => { const a = u * 2 - 1, x = sin(a * 1.32) * .172, h = rim(a), y0 = base(a); if (v < .30) { const b = v / .30; return [x, y0 + h * b * .93, cz(a, b) + .008]; } if (v < .72) { const q = (v - .30) / .42 * PI * 1.25 - .5, r = .0125; return [x * (1 + .02 * sin(q)), y0 + h * .97 + sin(q + .3) * r * 1.0 + .002, cz(a, 1) - .006 - cos(q + .3) * -r]; } const b = 1 - (v - .72) / .28; return [x * (1 + .06 * (1 - b)), y0 - .020 * (1 - b) + h * b * .93, cz(a, b) - .019 - .030 * (1 - b) ** 2]; }, (u, v, p) => { const a = abs(u * 2 - 1), rm = v > .30 && v < .72; return sh(rm ? DARK : v < .3 ? WORN : LEA, rm ? 1.25 : 1.05 - .25 * a); });
  for (let k = 0; k < 40; k++) { const a = (k / 39 * 2 - 1) * .93, x = sin(a * 1.32) * .172, h = rim(a), y = base(a) + h * .74 - .002, z = cz(a, .74) - .0225, d = .0032; S.add(1, 1, (u, v) => [x + (u - .5) * d * 1.7, y + (v - .5) * d, z], [.50, .42, .30, 0]); } // the seam along the rim
  // the fork, the swells and a short horn
  S.add(22, 9, (u, v) => { const a = (u * 2 - 1) * 1.45, k = sin(v * PI), w = .105 + .030 * k * (1 - abs(u * 2 - 1) ** 4), y = 1.742 - (1 - cos(a)) * .150 + .018 * k; return [sin(a) * w, y, .205 + v * .085 + .012 * k * cos(a)]; }, (u, v) => sh(LEA, .75 + .45 * sin(v * PI)));
  S.add(16, 12, (u, v) => { const a = u * 6.2832, r = v < .55 ? .0195 - .0055 * sin(v / .55 * PI) : v < .85 ? .0195 + .0145 * ss(.55, .72, v) : .034 * cos((v - .85) / .15 * PI / 2) + .0005, y = 1.742 + .058 * min(1, v / .8) + (v > .85 ? .006 * sin((v - .85) / .15 * PI / 2) : 0); return [cos(a) * r, y + .010 * (v > .6 ? -sin(a) * -.5 : 0), .250 + sin(a) * r + (y - 1.742) * .22]; }, (u, v) => sh(v > .55 ? WORN : DARK, v > .8 ? 1.05 : .9), true);
  // ties behind the seat: a rosette and two thongs on each side, and a coil of thin rope at the front would be too much
  for (const s of [-1, 1]) { S.add(14, 3, (u, v) => { const a = u * 6.2832, r = .0165 * v; return [s * (.112 + sin(a) * r * .55), 1.655 + cos(a) * r - .002, -.2935 + s * 0 - (1 - v * v) * .004 + abs(sin(a) * r) * .4 * sin(a) * s]; }, (u, v) => v > .8 ? sh(LEA, .7) : [...MET, 2], true); for (const e of [0, 1]) S.add(1, 9, (u, v) => { const x = s * (.112 + e * .012 + (u - .5) * .0065 + sin(v * 3 + e * 2) * .006), y = 1.652 - v * (.155 + e * .03), out = .010 + .035 * v; return [x + s * v * .060, y, -.294 - out * .35 - .012 * sin(v * 5 + e)]; }, sh(LEA, 1.5)); }
  return SEAT = S.geo();
}
/** fender and stirrup, hanging from (0, 0, 0) down to the tread at y = -.50 */
function stirrup() {
  if (STIR) return STIR; const S = new Sheets(), w = v => .024 + .036 * ss(.05, .32, v) - .040 * ss(.55, .82, v);
  S.add(8, 16, (u, v) => { const x = u * 2 - 1, y = -.02 - v * .375; return [.004 + .010 * sin(v * PI) - .012 * x * x, y, x * w(v)]; }, (u, v) => { const e = abs(u * 2 - 1); return sh(LEA, e > .8 ? .55 : 1.25 + .3 * sin(v * 9)); }); S.add(8, 16, (u, v) => { const x = 1 - u * 2, y = -.02 - v * .375; return [-.002 + .010 * sin(v * PI) - .012 * x * x, y, x * w(v)]; }, sh(LEA, .8));
  S.add(4, 2, (u, v) => [(u - .5) * .010, -.385 - v * .035, 0 + (v - .5) * 0 + (u < .5 ? -.013 : .013)], sh(DARK, 1.2));
  const loop = v => { const a = v * 6.2832; return [sin(a) * .060 * (1 - .18 * max(0, cos(a))), -.462 + cos(a) * .054 * (cos(a) < 0 ? .72 : 1)]; }; S.add(8, 30, (u, v) => { const a = u * 6.2832, [cx, cy] = loop(v), d = sin(v * 6.2832), c = cos(v * 6.2832), wd = .011 + .016 * ss(.2, -.6, c); return [cx + d * cos(a) * .0062, cy + c * cos(a) * .0062, sin(a) * wd]; }, (u, v) => cos(v * 6.2832) < -.55 ? sh([.20, .13, .075], .9, 0) : sh(WORN, .95), true);
  return STIR = S.geo();
}
/** everything for one horse. Returns the saddle group (placed by the horse) and its stirrups */
export function saddle() {
  const G = new THREE.Group(), mat = SEAT_MAT ??= kitMat(), m = new THREE.Mesh(seat(), mat); m.castShadow = m.receiveShadow = true; G.add(m);
  const hang = [-1, 1].map(s => { const p = new THREE.Group(), k = new THREE.Mesh(stirrup(), mat), f = new THREE.Group(); k.castShadow = k.receiveShadow = true; p.position.set(s * .268, 1.548, .095); p.rotation.z = s * .165; k.scale.x = s; f.position.set(s * .004, -.500, 0); p.add(k, f); G.add(p); p.foot = f; return p; }); return { group: G, hang, stirrups: hang.map(p => p.foot) };
}
let SEAT_MAT = null;

const BRASS = [.58, .44, .16, 2];
let BAG_GEO = null;
/** twin stitched leather saddlebags with brass buckles draped cleanly behind the cantle (between saddle & camp pack) */
export function saddleBags() {
  if (!BAG_GEO) {
    const S = new Sheets();
    // Leather bridge strap across the back behind the cantle (z = -.315 .. -.385)
    S.add(16, 4, (u, v) => {
      const a = (u * 2 - 1) * 1.15, z = -.305 - v * .085, r = .195 + .045 * abs(sin(a));
      return [sin(a) * r, 1.668 - (1 - cos(a)) * .165, z];
    }, sh(DARK, 1.05));
    // Left & right sculpted saddle pouches with rounded flaps & brass buckles
    for (const side of [-1, 1]) {
      const cx = side * .258, cy = 1.475, cz = -.342, tilt = side * .19;
      const rot = (x, y, z) => [cx + x * cos(tilt) - y * sin(tilt), cy + x * sin(tilt) + y * cos(tilt), cz + z];
      // Rounded rectangular pouch body
      S.add(18, 12, (u, v) => {
        const g = u * PI * 2, e = (v - .5) * 2;
        const c = cos(g), sn = sin(g), k = (abs(c) ** 4 + abs(sn) ** 4) ** -.25;
        const rx = .052 * (1 - .18 * e * e), rz = .112 * (1 + .08 * max(0, -e)), ry = .125;
        const px = c * k * rx * Math.sqrt(max(.04, 1 - e * e * .75));
        const pz = sn * k * rz * Math.sqrt(max(.04, 1 - e * e * .55));
        return rot(px, e * ry, pz);
      }, (u, v) => sh(v > .55 ? WORN : LEA, .88 + .22 * v));
      // Overlapping top flap on the outer face
      S.add(10, 6, (u, v) => {
        const z = (u * 2 - 1) * .108, y = .115 - v * .135;
        const out = side * (.056 + .009 * sin(v * PI) - .010 * (u * 2 - 1) ** 2);
        return rot(out, y, z);
      }, (u, v) => v > .84 ? sh(DARK, 1.2) : sh(WORN, 1.05 - .15 * v));
      // Vertical cinch strap + gleaming brass buckle on the outer face
      S.add(2, 6, (u, v) => rot(side * .066, .095 - v * .185, (u - .5) * .022), sh(DARK, 1.1));
      S.add(8, 2, (u, v) => {
        const a = u * PI * 2, r = .015 * (1 - v * .55);
        return rot(side * (.070 + .004 * sin(v * PI)), -.042 + cos(a) * r, sin(a) * r);
      }, BRASS, true);
    }
    BAG_GEO = S.geo();
  }
  const m = new THREE.Mesh(BAG_GEO, SEAT_MAT ??= kitMat());
  m.castShadow = m.receiveShadow = true;
  return m;
}
