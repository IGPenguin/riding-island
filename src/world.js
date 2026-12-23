import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from '../lib/utils/BufferGeometryUtils.js';
import { leafTex, soft, leafDepth } from './leaf.js';
import { uShade, uMid, pathAt, addShade, groundTile, reserved, isBare, noiseTex, SPAN } from './shade.js';
import { shells } from './props.js';
import { bake } from './bake.js';
import { soil } from './soil.js';
import { boulder, stoneMat, dice } from './rock.js';
import { standOn, TEMPLE, CAPE, height, offshore, shoreR, noise, fbm, smooth, pondEdge, OASIS, SUM, fresh, share, PLACES, sky, GLSL_SKY, GLSL_WAVES, POND_Y } from './island.js';

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rr = (a, b) => a + rnd() * (b - a);

// ---- wind: one gust field shared by palms, grass, mane, tail and drifting sand -----
export const wind = { uTime: sky.uTime, uWind: { value: new THREE.Vector3(.8, 0, .35) } }; // xz direction * strength
export const GLSL_WIND = /* glsl */`uniform float uTime;uniform vec3 uWind;
float gust(vec2 p){vec2 d=normalize(uWind.xz);float q=dot(p,d)*.055-uTime*.55;return .55+.3*sin(q)+.25*sin(q*2.7+p.x*.06)+.12*sin(q*6.1+p.y*.1);}`;
export function windAt(x, z, t) {
  const w = wind.uWind.value, l = Math.hypot(w.x, w.z), q = (x * w.x + z * w.z) / l * .055 - t * .55;
  return l * (.55 + .3 * Math.sin(q) + .25 * Math.sin(q * 2.7 + x * .06) + .12 * Math.sin(q * 6.1 + z * .1));
}
/** adds wind bending to any material; `bend` is GLSL that edits `transformed` using g (gust), w (wind dir) and wp (world origin) */
/** petals lose their colour after dark */
const asleep = m => { const f = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = (q, r) => { f.call(m, q, r); q.uniforms.uNight = sky.uNight; q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(1.,.42,uNight);'); }; m.customProgramCacheKey = () => k + 'asleep'; return m; };
export function windy(mat, bend, { a = 1, b = 0, see = 0 } = {}) {
  const u = { uBend: { value: new THREE.Vector3(a, b, see || 1e5) } }; mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, wind, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uBend;' + GLSL_WIND)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { 
        #ifdef USE_INSTANCING
        mat4 im=modelMatrix*instanceMatrix;
        #else
        mat4 im=modelMatrix;
        #endif
        vec3 wp=im[3].xyz;float fd=distance(wp.xz,cameraPosition.xz);transformed*=1.-smoothstep(uBend.z*.74,uBend.z,fd);float g=gust(wp.xz);vec3 w=normalize(uWind)*length(uWind);
        vec3 lw=(transpose(mat3(im))*w)/dot(im[0].xyz,im[0].xyz);
        ${bend} }`);
  };
  mat.customProgramCacheKey = () => bend; return mat;
}

/** sunlight shining through leaves and grass when you look toward the sun */
export function glow(mat, k = .55) {
  const base = mat.onBeforeCompile, key = mat.customProgramCacheKey(); mat.onBeforeCompile = s => { base(s); s.uniforms.uSun = sky.uSun; s.uniforms.uSunC = sky.uSunC; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSun,uSunC;')
    .replace('#include <opaque_fragment>', `{vec3 vd=normalize((vec4(-normalize(vViewPosition),0.)*viewMatrix).xyz);float b=pow(max(dot(vd,uSun),0.),3.)*.8+.12;outgoingLight+=diffuseColor.rgb*uSunC*b*${k.toFixed(2)}*vec3(1.1,1.25,.5);}\n#include <opaque_fragment>`); }; mat.customProgramCacheKey = () => key + 'glow' + k; return mat;
}
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
function tex(c, o = {}) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return Object.assign(t, o); }

// ---- sky -------------------------------------------------------------------
export function makeSky() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: sky,
    vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: /* glsl */`varying vec3 vD;uniform float uTime,uBow,uBake;uniform vec4 uStar;uniform vec3 uStarE;uniform vec3 uGround;${GLSL_SKY}
    void main(){vec3 d=normalize(vD);vec3 c=skyCol(d);float m=max(dot(d,uSun),0.);
      if(d.y>.012){vec2 p=d.xz/(d.y+.20);vec2 q=p*1.25+uTime*.004;
        // heaped fair-weather clouds: broad masses with a billowing edge, lit from the sun's side and flat grey beneath
        float bm=fbm2(q*.62+3.),bd=fbm2(q*2.6+bm*1.4),n=bm*.74+bd*.26,e0=.475-.27*uCloud,cl=smoothstep(e0,e0+.075+.10*uCloud,n)*smoothstep(.012,.09,d.y);
        vec2 L=normalize(uSun.xz+1e-3)*.16;float nl=fbm2((q+L)*.62+3.)*.74+fbm2((q+L)*2.6+bm*1.4)*.26,thick=smoothstep(e0,e0+.24,n),sh=clamp(.42+(nl-n)*3.2+thick*.42-.25*uSun.y,0.,1.);
        vec3 cc=mix(vec3(1.,.985,.955)*(.60+uSunC*.46)*uAmb*(1.-.38*uCloud),mix(uHor,uTop,.50)*(.80+.12*uAmb),sh*.80);cc+=uSunC*pow(m,8.)*.45*(1.-thick);
        cc=mix(cc,c,smoothstep(.20,.03,d.y)*.55);c=mix(c,cc,cl*.94);
        float ci=smoothstep(.45,.8,fbm2(vec2(p.x*.5+p.y*.2,p.y*2.6)+30.));c=mix(c,vec3(1.)*(.72+uSunC*.25)*uAmb,ci*.20*smoothstep(.05,.3,d.y));}
      if(uNight>.01&&d.y>0.){ // stars, a faint milky way and the moon
        vec3 q=d*190.;vec3 id=floor(q);float r=fract(sin(dot(id,vec3(12.9898,78.233,37.719)))*43758.5453);vec3 o=fract(q)-.5;float st=step(.988,r)*smoothstep(.42,.0,length(o))*(.6+.4*sin(uTime*(1.+r*5.)+r*90.));
        if(uStar.w<1.){vec3 p0=normalize(uStar.xyz+uStarE*max(0.,uStar.w-.28)),ba=normalize(uStar.xyz+uStarE*uStar.w)-p0,pd=d-p0;float hh=clamp(dot(pd,ba)/max(dot(ba,ba),1e-6),0.,1.);c+=vec3(2.6,2.8,3.2)*smoothstep(.0032,.0,length(pd-ba*hh))*hh*hh*sin(uStar.w*3.1416)*uNight*(1.-uCloud);} // a falling star now and then
        float mw=pow(max(0.,1.-abs(dot(d,normalize(vec3(.5,.35,-.75))))*2.6),2.)*fbm2(d.xz*5.+d.y*3.);
        c+=(vec3(.85,.92,1.1)*st*1.1*(.5+fract(r*77.))+vec3(.10,.12,.20)*mw)*uNight*(1.-uCloud)*smoothstep(0.,.25,d.y);
        float md=smoothstep(.99935,.99955,m);c=mix(c,vec3(1.5,1.55,1.6)*(.72+.35*vn(d.xy*90.+d.z*70.)),md*uNight*(1.-uCloud*.8));c+=uSunC*pow(m,300.)*.8*uNight;}
      c+=uSunC*(smoothstep(.99965,.99985,m)*18.+pow(m,900.)*2.)*(1.-uNight);
      if(uBow>.01){float b=acos(clamp(dot(d,-uSun),-1.,1.))*57.2958;float t=(b-40.)/2.6;vec3 rb=clamp(vec3(1.4-abs(t-1.)*2.2,1.3-abs(t-.55)*2.6,1.3-abs(t-.12)*2.6),0.,1.);c+=rb*uBow*.30*smoothstep(-.02,.1,d.y);}
      c=mix(c,uFogC,smoothstep(.0016,.02,uFogD)*(1.-smoothstep(.05,.75,d.y)*.55));
      if(uBake>.5)c=mix(c,uGround*(uAmb*.42+uSunC*.62*max(uSun.y,0.)*(1.-uNight)),smoothstep(.03,-.10,d.y));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false; m.renderOrder = -1; return m;
}

export function grassAt(x, z, known) {
  const a = Math.atan2(z, x), r = Math.hypot(x, z), e = 1.2, slope = known ?? Math.hypot(height(x + e, z) - height(x - e, z), height(x, z + e) - height(x, z - e)) / (2 * e);
  if (isBare(x, z)) return 0; const dr = drift(x, z); if (dr > .75) return 0; if (r < 96) { const k = 1 - smooth(84, 58, r + (noise(x * .11, z * .11) - .5) * 26); if (k <= 0) return 0; return k * smooth(-.5, 2.5, fresh(x, z)) * (1 - .92 * smooth(.35, .8, pathAt(x, z))); } return (1 - .92 * smooth(.35, .8, pathAt(x, z))) * smooth(27, 50, shoreR(a) - r + (fbm(x * .05 + 3, z * .05) - .5) * 46) * smooth(-.5, 2.5, fresh(x, z)) * (1 - .96 * share('dune', x, z)) * (1 - share('high', x, z) * smooth(24, 34, height(x, z) + noise(x * .09, z * .09) * 9) * .97) * (1 - smooth(.52, .8, slope + (noise(x * .3, z * .3) - .5) * .2));
}
// ---- ground ----------------------------------------------------------------
/** sand blown over the temple's end of the cape */
const drift = (x, z) => { const q = Math.hypot(x - TEMPLE.x, z - TEMPLE.z); return q > 40 ? 0 : smooth(36, 20, q + (noise(x * .13, z * .13) - .5) * 14); };
export function makeGround(renderer) {
  const A = 624, SEC = 12, K = 126, S = []; for (let s = 75; s > -2; s -= s > 20 ? 4 : 1.1) S.push(s);
  for (let k = 1; k <= K; k++) S.push(-2 - k / K * 1e3);           // inland rings, remapped below
  const P = [], C = [], B = [], H = [], n = S.length;
  for (let i = 0; i <= A; i++) {
    const a = -Math.PI + i / A * Math.PI * 2, R = shoreR(a);
    for (let k = 0; k < n; k++) { const s = S[k], r = s >= -2 ? R + s : (R - 2) * (1 - (-s - 2) / 1e3), x = Math.cos(a) * r, z = Math.sin(a) * r; P.push(x, height(x, z), z); }
  }
  // normals from the mesh itself; slope, grass and biome from those
  const g0 = new THREE.BufferGeometry(), I = []; for (let i = 0; i < A; i++) for (let k = 0; k < n - 1; k++) { const a = i * n + k; I.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  const pos = new THREE.Float32BufferAttribute(P, 3); g0.setAttribute('position', pos); g0.setIndex(I); g0.computeVertexNormals(); const N = g0.attributes.normal;
  for (let k = 0; k < n; k++) { const v = new THREE.Vector3().fromBufferAttribute(N, k).add(new THREE.Vector3().fromBufferAttribute(N, A * n + k)).normalize(); N.setXYZ(k, v.x, v.y, v.z); N.setXYZ(A * n + k, v.x, v.y, v.z); }
  for (let v = 0; v < pos.count; v++) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], ny = Math.max(.05, N.getY(v)), slope = Math.sqrt(1 - ny * ny) / ny, inl = -offshore(x, z), d = fresh(x, z), dn = share('dune', x, z);
    const rv = Math.hypot(x, z), grass = smooth(27, 50, inl + (fbm(x * .05 + 3, z * .05) - .5) * 46) * smooth(-.5, 2.5, d) * (1 - .96 * dn) * (1 - drift(x, z)) * (rv < 96 ? 1 - smooth(84, 58, rv + (noise(x * .11, z * .11) - .5) * 26) : 1), hi = share('high', x, z), rock = Math.max(smooth(.52, .8, slope + (noise(x * .3, z * .3) - .5) * .2), hi * smooth(26, 37, y + noise(x * .09, z * .09) * 9) * .8) * (1 - dn); { const k = v % n, i = (v / n) | 0, at = (a, b) => P[(((a % A) + A) % A * n + Math.max(0, Math.min(n - 1, b))) * 3 + 1], e = 4; H.push(smooth(.1, 1.5, (at(i + 3, k) + at(i - 3, k) + at(i, k + e) + at(i, k - e)) / 4 - y) - .6 * smooth(.1, 1.5, y - (at(i + 3, k) + at(i - 3, k) + at(i, k + e) + at(i, k - e)) / 4)); } C.push(grass * (1 - rock), rock, smooth(1.5, -1, d)); B.push(share('jungle', x, z), share('meadow', x, z), hi, share('marsh', x, z)); }
  standOn({ P: new Float32Array(P), A, n, k0: n - K - 1, K }); for (let v = 0; v < pos.count; v++) { const q = Math.hypot(P[v * 3], P[v * 3 + 2]); if (q < SUM) pos.setY(v, q < 15 ? 30 : P[v * 3 + 1] - 5 * smooth(SUM, SUM - 5, q)); } const mixk = new THREE.Float32BufferAttribute(C, 3), biome = new THREE.Float32BufferAttribute(B, 4), hollow = new THREE.Float32BufferAttribute(H, 1), tile = groundTile(), group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .65 });
  soil(mat, bake(renderer), tile, wind, GLSL_WIND);
  // twelve slices, so what is behind you is not drawn
  for (let q = 0; q < SEC; q++) { const g = new THREE.BufferGeometry(), per = A / SEC * (n - 1) * 6, a = q * per; g.setAttribute('position', pos); g.setAttribute('normal', N); g.setAttribute('mixk', mixk); g.setAttribute('biome', biome); g.setAttribute('hollow', hollow); g.setIndex(I.slice(a, a + per)); const b = new THREE.Box3(), v = new THREE.Vector3(); for (let i = a; i < a + per; i += 7) b.expandByPoint(v.fromBufferAttribute(pos, I[i])); g.boundingBox = b; g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 4; const m = new THREE.Mesh(g, mat); m.receiveShadow = true; group.add(m); }
  { // the summit: its own fine mesh, dense at the rim and down the walls
    const RR = []; for (let r = SUM; r > 17; r -= .8) RR.push(r); for (let r = 17; r > 8.7; r -= .21) RR.push(r); RR.push(8.4, 5); const M = 232, W = RR.length, p = [], idx = []; for (let i = 0; i <= M; i++) for (const r of RR) { const a = i / M * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r; p.push(x, height(x, z) + (r > SUM - .1 ? -.05 : 0), z); } for (let i = 0; i < M; i++) for (let k = 0; k < W - 1; k++) { const a = i * W + k, b = a + W; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); const Q = g.attributes.normal; for (let k = 0; k < W; k++) { const v = new THREE.Vector3().fromBufferAttribute(Q, k).add(new THREE.Vector3().fromBufferAttribute(Q, M * W + k)).normalize(); Q.setXYZ(k, v.x, v.y, v.z); Q.setXYZ(M * W + k, v.x, v.y, v.z); }
    if (Q.getY(3) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; g.setIndex(idx); for (let i = 0; i < Q.count; i++) Q.setXYZ(i, -Q.getX(i), -Q.getY(i), -Q.getZ(i)); }
    const mk = new Float32Array(p.length), hl = new Float32Array(p.length / 3), bi = new Float32Array(p.length / 3 * 4); for (let i = 0; i < hl.length; i++) { const r = RR[i % W]; hl[i] = r < 12.5 ? .15 : 0; } g.setAttribute('mixk', new THREE.BufferAttribute(mk, 3)); g.setAttribute('biome', new THREE.BufferAttribute(bi, 4)); g.setAttribute('hollow', new THREE.BufferAttribute(hl, 1)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.receiveShadow = m.castShadow = true; group.add(m);
  }
  group.userData.still = 1; return group;
}
/** things made here that others plant too */
export const KIT = {};
/** plants far from the camera are swapped for simpler ones or left out */
const LOD = []; export const addLOD = c => { LOD.push(c); }; export function thin(cam) { for (const c of LOD) { const d = Math.hypot(cam.x - c.x, cam.z - c.z) - c.r; if (c.far) { const f = d > (c.see || 1e9) ? 2 : d > c.d ? 1 : 0; if (f !== c.is) { c.is = f; c.near.forEach(m => m.visible = f === 0); c.far.forEach(m => m.visible = f === 1); } } else for (const m of c.near) m.visible = d < c.d; } }

// ---- palms -----------------------------------------------------------------
let FROND = null;
/** a coconut frond: a pale rib with some sixty narrow leaflets a side, close together at the rib and loose at the tips */
export function frondTexture() {
  return FROND ??= leafTex(256, 1024, (c, W, H) => {
    const n = 66; for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
      const t = (i + rnd() * .5) / n, y = H * (.985 - t * .955), L = W * .485 * Math.min(1, Math.sin(Math.PI * Math.min(1, .10 + t * .88)) ** .5) * rr(.84, 1), up = L * (.55 + t * 1.15), w = (7.4 - t * 2.8) * rr(.85, 1.15), old = rnd() < .10 ? 1 : 0, g = rnd() * 24, X = W / 2 + s * L, Y = y - up, mx = W / 2 + s * L * .52, my = y - up * .36;
      const gr = c.createLinearGradient(W / 2, y, X, Y), a = old ? [112, 96, 46] : [40 + g, 74 + g, 28], b = old ? [168, 136, 78] : [84 + g, 112 + g, 46]; gr.addColorStop(0, `rgb(${a})`); gr.addColorStop(.8, `rgb(${b})`); gr.addColorStop(1, `rgb(${b[0] + 34},${b[1] + 8},${b[2]})`);
      c.fillStyle = gr; c.beginPath(); c.moveTo(W / 2, y + w * .9); c.quadraticCurveTo(mx, my + w, X, Y); c.quadraticCurveTo(mx, my - w, W / 2, y - w * .9); c.fill(); c.strokeStyle = 'rgba(196,206,140,.26)'; c.lineWidth = 1; c.beginPath(); c.moveTo(W / 2, y); c.quadraticCurveTo(mx, my, X, Y); c.stroke();
    }
    const g = c.createLinearGradient(0, H, 0, 0); g.addColorStop(0, '#a48f56'); g.addColorStop(.5, '#8b8c48'); g.addColorStop(1, '#74843e'); c.strokeStyle = g; c.lineCap = 'round'; for (const [w, y0, y1] of [[8, H, H * .8], [5, H * .82, H * .4], [2.6, H * .45, H * .04]]) { c.lineWidth = w; c.beginPath(); c.moveTo(W / 2, y0); c.lineTo(W / 2, y1); c.stroke(); }
  }, .38);
}
/** lichen on the weather side, moss and damp low down where the jungle keeps things wet */
const weathered = m => { const f = m.onBeforeCompile, k = m.customProgramCacheKey(), J = PLACES.find(p => p.id === 'jungle'); m.onBeforeCompile = (q, r) => { f.call(m, q, r); q.uniforms.uNo = { value: noiseTex() }; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;varying float vTy;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;varying float vTy;uniform sampler2D uNo;float vn(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(uNo,(i+f*f*(3.-2.*f)+.5)/256.,0.).r;}').replace('#include <color_fragment>', `#include <color_fragment>\n{vec3 n=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix));float a=vn(vT.xz*2.3+vT.y*1.9),b=vn(vT.zx*11.+vT.y*8.),c=vn(vec2(vT.y*31.+vT.x*20.,vT.z*29.)),side=clamp(dot(n,normalize(vec3(-.8,.1,-.5)))*.6+.5,0.,1.),J=smoothstep(116.,64.,distance(vT.xz,vec2(${J.x}.,${J.z}.)));
  diffuseColor.rgb*=.78+.40*a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.44,.36)*(.75+.5*c),smoothstep(.54,.66,b*.6+c*.25+a*.15)*smoothstep(.35,.75,side)*.55*(1.-.6*J));
  float h=vTy+(a-.5)*1.5,w=mix(.42,3.4*(.45+.55*side),J);diffuseColor.rgb*=1.-.42*smoothstep(.45,.0,vTy);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.050,.072,.018),vec3(.165,.195,.050),c),smoothstep(w,w*.25,h)*smoothstep(.36,.62,b*.5+c*.2+side*.3)*(.30+.55*J));}`); }; m.customProgramCacheKey = () => k + 'weathered'; return m; };
/** trunk lines: c = gentle curve, j = bent low by the wind, s = old and wandering, i = straight */
const trunkLine = (H, lean, b = 'c') => new THREE.CatmullRomCurve3({ c: [[0, -.6], [lean * .12, H * .3], [lean * .45, H * .66], [lean, H]], j: [[0, -.6], [lean * .42, H * .22], [lean * .80, H * .55], [lean, H]], s: [[0, -.6], [-lean * .45, H * .3], [lean * .55, H * .68], [lean, H]], i: [[0, -.6], [lean * .2, H * .33], [lean * .55, H * .66], [lean, H]] }[b].map(p => new THREE.Vector3(p[0], p[1], 0)));
/** where the roots, the boots and the nuts of a palm get their small differences; the shared dice below are left alone */
const own = dice(8123);
/** a slim trunk: thirteen rings of nine points (felling counts on that), swollen at the foot, a little thicker again under the crown; then roots that grip the ground. Its picture runs in metres */
function trunkGeo(H, lean, bend, thick, boots) {
  const curve = trunkLine(H, lean, bend), T = new THREE.TubeGeometry(curve, 12, 1, 8), p = T.attributes.position, uv = T.attributes.uv, N = T.attributes.normal, q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { const t = uv.getX(i), a = uv.getY(i), c = curve.getPoint(t), r = (boots ? .128 + .02 * Math.sin(t * 9 + 1) + .03 * (1 - t) + .02 * smooth(.8, 1, t) : .082 + .034 * (1 - t) + .15 * (1 - t) ** 11 + .010 * Math.sin(t * 13 + H) + .022 * smooth(.90, 1, t)) * thick * (1 + (.05 + .10 * (1 - t) ** 8) * Math.sin(a * 18.85 + H)); q.set(p.getX(i) - c.x, p.getY(i) - c.y, p.getZ(i) - c.z); p.setXYZ(i, c.x + q.x * r, c.y + q.y * r, c.z + q.z * r); q.normalize(); N.setXYZ(i, q.x, q.y, q.z); uv.setXY(i, a, t * (H + .6) / 3.2); }
  const P = [...p.array], Q = [...N.array], U = [...uv.array], I = [...T.index.array], g0 = curve.getPoint(.6 / (H + .6)), n = 13; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + own.r(-.18, .18), R = thick * own.r(.9, 1.35), b = P.length / 3, w = own.r(.028, .046) * thick, ca = Math.cos(a), sa = Math.sin(a), h = own.r(.13, .30) * thick; for (const [r, y, v] of [[.10 * thick, h, .9], [.20 * R, h * .42, 1.2], [.36 * R, -.09, .7]]) for (const s of [-1, 0, 1]) { P.push(g0.x + ca * r - sa * w * s * v, y - (s ? .035 : 0), ca * w * s * v + sa * r); Q.push(ca * .5 - sa * s * .7, .6, sa * .5 + ca * s * .7); U.push(k * .13 + s * .04, r * .3); } for (let i = 0; i < 2; i++) for (const s of [0, 1]) { const e = b + i * 3 + s; I.push(e, e + 1, e + 3, e + 1, e + 4, e + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
/** o: L frond length, up/fall first and last angle, droop, thick trunk, boots: old leaf stumps all the way up, nut: carries coconuts */
function palmGeometry(H, lean, nF, S = 7, W0 = .70, o = {}) { const { dead = 0, L: fl = 1, up: up0 = 1.15, fall = 1.5, droop = 1, thick = 1, bend = 'c', boots = 0, nut = 0 } = o, T = trunkGeo(H, lean, bend, thick, boots);
  // fronds: folded strips that arch, roll over and hang their leaflets; dark towards the heart of the crown
  const P = [], U = [], I = [], N = [], C = [], perch = [];
  for (let f = 0; f < nF + dead; f++) {
    const gone = f >= nF, az = f * 2.39996 + rr(-.2, .2), lay = gone ? 1 : f / nF, el = gone ? rr(-1.40, -1.05) : up0 - lay * fall + rr(-.12, .12), L = rr(3.0, 3.9) * fl * (1 - .18 * (1 - lay)) * (gone ? .66 : 1), W = W0 * (gone ? .42 : 1), age = gone ? 0 : smooth(.66, 1, lay) * rr(.2, 1), tone = rr(.80, 1.08), col = gone ? [1.62 * tone, .98 * tone, .70 * tone] : [(1 + age * .55) * tone, (1 + age * .08) * tone, (1 - age * .30) * tone], roll = gone ? own.r(-.8, .8) : own.r(-.55, .55), curl = own.r(-.22, .22);
    let x = .05, y = 0, b0 = P.length / 3, ang = el;
    for (let k = 0; k <= S; k++) {
      const t = k / S, az2 = az + curl * t * t, dir = new THREE.Vector3(Math.cos(az2), 0, Math.sin(az2)), sd0 = new THREE.Vector3(-dir.z, 0, dir.x), up1 = new THREE.Vector3(-dir.x * Math.sin(ang), Math.cos(ang), -dir.z * Math.sin(ang)), tw = roll * t, side = sd0.clone().multiplyScalar(Math.cos(tw)).addScaledVector(up1, Math.sin(tw)), up = up1.clone().multiplyScalar(Math.cos(tw)).addScaledVector(sd0, -Math.sin(tw)), sh = gone ? .55 + .45 * t : .42 + .58 * smooth(.0, .55, t) * (1 - .22 * lay) + .10 * (1 - lay);
      for (const s of [-1, 0, 1]) {
        const fold = s ? -(.20 + .26 * t + .34 * lay * (gone ? 0 : 1)) * (gone ? .25 : 1) : 0, w = W * (1 - .22 * Math.min(1, -fold));
        P.push(lean + dir.x * x + side.x * s * w + up.x * fold, H + .05 + y + up.y * fold + side.y * s * w, dir.z * x + side.z * s * w + up.z * fold); U.push(.5 + s * .5, t); C.push(col[0] * sh, col[1] * sh, col[2] * sh);
        if (!s && k === (S > 4 ? 3 : 1) && f < 7) perch.push(new THREE.Vector3(...P.slice(-3)).add(new THREE.Vector3(0, .05, 0))); const nn = up.clone().addScaledVector(side, s * .70).add(new THREE.Vector3(0, .30, 0)).normalize(); N.push(nn.x, nn.y, nn.z);
      }
      x += Math.cos(ang) * L / S; y += Math.sin(ang) * L / S; ang -= (.15 + .21 * t) * (1.15 - lay * .25) * droop * 7 / S * (gone ? .22 : 1);
    }
    for (let k = 0; k < S; k++) for (const s of [0, 1]) { const a = b0 + k * 3 + s; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  }
  const solid = (g, c) => { const b = P.length / 3, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(-1, -1); C.push(...c); } for (const i of g.index.array) I.push(b + i); };
  if (S > 4 && H > 2) for (let k = 0; k < 9; k++) { const a = k * 2.4, t = k / 9, v = own.r(.10, .20); solid(new THREE.ConeGeometry(.055, .34, 4, 1, true).rotateZ(-.62).translate(.11 * thick, 0, 0).rotateY(a).translate(lean, H - .06 - t * .42, 0), [v * 1.5, v * 1.05, v * .62]); } // stumps of the last leaves
  const ball = k => { const a = k * 1.35 + own(), g = new THREE.SphereGeometry(.115, 7, 5); return [g.scale(1, 1.22, 1).translate(lean + Math.cos(a) * .23, H - .20 - .07 * (k % 3), Math.sin(a) * .23), k % 3 ? [.17, .105, .045] : [.20, .23, .055]]; }; if (nut && S > 4) for (let k = 0; k < 6; k++) solid(...ball(k));
  const F = new THREE.BufferGeometry(); F.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); F.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); F.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); F.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); F.setIndex(I);
  return { trunk: T, fronds: F, nuts: mergeGeometries([0, 1, 2, 3, 4, 5].map(k => ball(k)[0])), H, perch, top: new THREE.Vector3(lean, H, 0) };
}
const PALMS = [ // height, lean, fronds, shape, does it carry coconuts, trunk tint
  [7.2, 1.7, 22, { dead: 2, fall: 1.75, nut: 1 }, 1], [10.6, 3.3, 24, { L: 1.05, dead: 3, fall: 1.8, nut: 1 }, 1], [5.0, .35, 28, { thick: 1.30, L: .84, up: 1.3, fall: 2.1, bend: 'i', dead: 6, boots: 1 }, 0, '#cbb69c'], [12.6, .3, 19, { thick: 1.12, L: 1.12, up: 1.2, fall: 1.45, bend: 'i', dead: 1 }, 0, '#cfc8ba'],
  [2.5, .35, 11, { thick: .8, L: .82, up: 1.32, fall: .85, droop: .85, boots: 1 }, 0, '#b3b98e'], [5.4, 4.6, 20, { bend: 'j', fall: 1.7, dead: 2, nut: 1 }, 1], [8.6, 1.5, 14, { bend: 's', up: .75, fall: 1.75, droop: 1.25, dead: 7 }, 0, '#b7a48c'],
], GROW = { beach: [0, 0, 1, 1, 5, 5, 4], oasis: [2, 2, 0, 4, 3, 1], jungle: [1, 3, 3, 6, 4, 0, 4], land: [0, 1, 2, 6, 4, 0] };
export function makePalms(solids, crowns = []) {
  const group = new THREE.Group(), kinds = PALMS.map(([H, l, n, o]) => palmGeometry(H, l, n, 7, .70, o)), lite = PALMS.map(([H, l, n, o]) => ({ fronds: palmGeometry(H, l, Math.ceil(n * .55), 3, .92, { ...o, dead: Math.ceil((o.dead || 0) / 2) }).fronds, trunk: new THREE.TubeGeometry(trunkLine(H, l, o.bend), 4, .112 * (o.thick || 1), 4) })).map(q => { const n = q.trunk.attributes.position.count; q.trunk.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2).fill(-1), 2)); q.trunk.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [.33, .28, .22]).flat(), 3)); return mergeGeometries([q.fronds, q.trunk]); }); seed = 1769396849;
  // palm bark: every leaf that fell left a scar, never two at the same distance; between them the wood has dried into fine upright fibres. The stout kind keeps the stumps of its leaves instead
  const drawBark = (boots, bump) => canvas(512, 1024, (c, W, H) => { const q = dice(boots ? 501 : 77), R = q.r, wrap = (x, f) => { f(x); f(x - W); f(x + W); }; c.fillStyle = bump ? '#8a8a8a' : boots ? '#6e5c47' : '#968b7b'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { const x = R(0, W), y = R(0, H), rx = R(20, 90), ry = R(30, 130), g = q(), a = R(.08, .24); if (!bump) { c.fillStyle = g < .4 ? `rgba(98,84,68,${a})` : g < .75 ? `rgba(186,176,156,${a})` : `rgba(112,114,84,${a})`; wrap(x, X => { c.beginPath(); c.ellipse(X, y, rx, ry, 0, 0, 7); c.fill(); }); } }
    if (boots) for (let y = -40, row = 0; y < H + 60; y += 42, row++) for (let k = 0; k < 6; k++) { const x = (k + (row % 2) / 2) * W / 6 + R(-5, 5), w = W / 6 * R(.88, 1.06), h = R(58, 78), v = R(-13, 13), g = c.createLinearGradient(0, y, 0, y + h); if (bump) { g.addColorStop(0, '#3c3c3c'); g.addColorStop(.25, '#8c8c8c'); g.addColorStop(1, '#ececec'); } else { g.addColorStop(0, `rgb(${72 + v},${57 + v},${42 + v})`); g.addColorStop(.45, `rgb(${112 + v},${92 + v},${68 + v})`); g.addColorStop(1, `rgb(${142 + v},${121 + v},${92 + v})`); } wrap(x, X => { c.fillStyle = bump ? 'rgba(0,0,0,.8)' : 'rgba(34,24,16,.62)'; c.beginPath(); c.moveTo(X - w * .56, y - 4); c.quadraticCurveTo(X - w * .42, y + h * .96, X, y + h + 7); c.quadraticCurveTo(X + w * .42, y + h * .96, X + w * .56, y - 4); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(X - w * .5, y); c.quadraticCurveTo(X - w * .36, y + h * .9, X, y + h); c.quadraticCurveTo(X + w * .36, y + h * .9, X + w * .5, y); c.fill(); }); }
    for (let i = 0; i < 5200; i++) { const d = q() > .45, x = R(0, W), y = R(0, H); c.fillStyle = d ? `rgba(36,27,19,${R(.05, .24)})` : `rgba(230,218,196,${R(.04, .18)})`; c.fillRect(x, y, R(.5, 2), R(8, 46)); }
    let y = 6; while (!boots && y < H - 6) { const th = R(1.6, 4.4), a1 = R(0, 6.28), a2 = R(0, 6.28), am = R(1.5, 6), am2 = R(.5, 2.4), A = R(.30, .75), gap = Array.from({ length: 17 }, () => q()), Y = x => y + am * Math.sin(x / W * 6.2832 + a1) + am2 * Math.sin(x / W * 18.85 + a2), line = (o, w, col, b) => { for (let k = 0; k < 16; k++) { if (gap[k] < b) continue; c.strokeStyle = col(A * (.55 + .45 * gap[k])); c.lineWidth = w * (.6 + .6 * gap[k + 1]); c.beginPath(); for (let e = 0; e <= 4; e++) { const x = (k + e / 4) * W / 16; e ? c.lineTo(x, Y(x) + o) : c.moveTo(x - 1, Y(x) + o); } c.stroke(); } };
      line(-th * 1.6, th * 3.2, a => bump ? `rgba(210,210,210,${a * .5})` : `rgba(196,184,160,${a * .32})`, 0); line(th * .5, th, a => bump ? `rgba(24,24,24,${a * .9})` : `rgba(52,41,31,${a * .62})`, .16); line(th * 1.8, th * 1.5, a => bump ? `rgba(60,60,60,${a * .5})` : `rgba(84,70,55,${a * .30})`, .2); y += R(12, 26) * (q() < .18 ? 1.9 : 1); }
    for (let i = 0; i < 46; i++) { const x = R(0, W), y = R(0, H), h = R(30, 170); c.strokeStyle = bump ? 'rgba(8,8,8,.6)' : `rgba(26,19,13,${R(.25, .6)})`; c.lineWidth = R(.7, 2); wrap(x, X => { c.beginPath(); c.moveTo(X, y); c.lineTo(X + R(-4, 4), y + h * .5); c.lineTo(X + R(-6, 6), y + h); c.stroke(); }); } });
  const barks = [0, 1].map(b => [tex(drawBark(b, 0), { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }), Object.assign(new THREE.CanvasTexture(drawBark(b, 1)), { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping })]), bark = barks[0][0];
  const sway = 'float k=clamp(position.y/uBend.x,0.,1.25);transformed+=lw*g*k*k*.62;';
  const spots = []; const FALL = [];
  const add = (x, z, s) => { if (pathAt(x, z) > .12 || reserved(x, z, 1.2) || spots.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < 6.5)) return; spots.push([x, z, s]); };
  const wet = (x, z) => fresh(x, z) < 1.6;
  for (let i = 0; i < 74; i++) { const a = rr(0, 6.283), r = pondEdge(a) + rr(2.5, 16); add(OASIS.x + Math.cos(a) * r, OASIS.z + Math.sin(a) * r, rr(.85, 1.2)); }       // around the oasis
  for (let i = 0; i < 230; i++) { const a = rr(0, 6.283), r = shoreR(a) - rr(22, 52), x = Math.cos(a) * r, z = Math.sin(a) * r; if (!wet(x, z) && rnd() > share('dune', x, z) * .85) add(x, z, rr(.8, 1.25)); }            // beach fringe
  for (let i = 0; i < 1500 && spots.length < 640; i++) { const a = rr(0, 6.283), r = Math.sqrt(rnd()) * 262, x = Math.cos(a) * r, z = Math.sin(a) * r; if (offshore(x, z) > -48 || wet(x, z) || height(x, z) > 17 || Math.hypot(x, z) < 82 && rnd() < .94) continue; const open = Math.max(share('dune', x, z), share('meadow', x, z) * .97, share('high', x, z) * .93, share('marsh', x, z) * .8); if (rnd() < open) continue; if (fbm(x * .03 + 20, z * .03) > .53) add(x, z, rr(.8, 1.3)); }
  for (let i = 0; i < 520; i++) { const p = PLACES[3], a = rr(0, 6.283), r = Math.sqrt(rnd()) * p.r, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (offshore(x, z) < -20 && !wet(x, z) && rnd() < share('jungle', x, z)) add(x, z, rr(.95, 1.5)); }   // the jungle stands close
  const cells = new Map(), tint = new THREE.Color(), white = new THREE.Color('#fff');
  for (const sp of spots) { const w = offshore(sp[0], sp[1]) > -54 ? 'beach' : share('oasis', sp[0], sp[1]) > .3 ? 'oasis' : share('jungle', sp[0], sp[1]) > .4 ? 'jungle' : 'land', k = GROW[w][(rnd() * GROW[w].length) | 0], c = Math.floor((sp[0] + 400) / 78) + '|' + Math.floor((sp[1] + 400) / 78) + '|' + k; (cells.get(c) || cells.set(c, { k, l: [] }).get(c)).l.push(sp); sp.solid = { x: sp[0], z: sp[1], r: .42 }; solids.push(sp.solid); }
  const fm = frondTexture();
  seed = 33711654; const M = kinds.map((g, gi) => {
    const t = weathered(windy(new THREE.MeshStandardMaterial({ map: barks[PALMS[gi][3].boots ? 1 : 0][0], bumpMap: barks[PALMS[gi][3].boots ? 1 : 0][1], bumpScale: 2.4, roughness: .95, color: PALMS[gi][5] || '#fff' }), sway + 'vT=(im*vec4(position,1.)).xyz;vTy=position.y;{float e=fract(wp.x*.37+wp.z*.21);vMapUv.y+=e;vBumpMapUv.y+=e;}', { a: g.H }));
    const f = windy(new THREE.MeshStandardMaterial({ map: fm, alphaTest: .38, side: THREE.DoubleSide, roughness: .52, vertexColors: true }), sway + 'float q=length(position.xz-vec2(uBend.y,0.));transformed.y+=sin(uTime*2.3+q*1.1+position.x*2.+wp.x)*q*.045*g;transformed+=lw*g*q*.05*sin(uTime*3.1+position.z*2.);', { a: g.H, b: g.fronds.attributes.position.getX(1) });
    soft(glow(f)); const d = leafDepth(fm, .38);
    return { t, f, n: windy(new THREE.MeshStandardMaterial({ color: '#6b4a22', roughness: .7 }), sway, { a: g.H }), d };
  });
  const o = new THREE.Object3D();
  const plots = new Map(); // one stand of palms: detailed ones up close, a single simple drawing of all of them from afar
  for (const [ck, { k, l }] of cells) { const key = ck.slice(0, ck.lastIndexOf('|'));
    const ms = [[kinds[k].trunk, M[k].t], [kinds[k].fronds, M[k].f], [kinds[k].nuts, M[k].n]].slice(0, PALMS[k][4] ? 3 : 2).map(([g, m], i) => { const im = new THREE.InstancedMesh(g, m, l.length); im.castShadow = i < 2; im.receiveShadow = i < 2; if (i == 1) im.customDepthMaterial = M[k].d; if (i < 2) group.add(im); return im; }); // the nuts are drawn with the leaves; their own copy only appears once the tree is down
    const plot = plots.get(key) || plots.set(key, { l: [], near: [], X: 0, Z: 0 }).get(key); plot.near.push(ms[0], ms[1]);
    l.forEach((sp, i) => {
      const [x, z, s] = sp;
      const s0 = offshore(x, z) > -52 && rnd() < .72 ? Math.atan2(-z, x) + rr(-.95, .95) : rr(0, 6.283); // most shore palms lean to the sea
      o.position.set(x, height(x, z), z); o.rotation.set(rr(-.075, .075), s0, rr(-.075, .075)); { const g = s * rr(.88, 1.14); o.scale.set(g, s * rr(.80, 1.22), g); } o.updateMatrix(); ms.forEach(m => m.setMatrixAt(i, o.matrix)); const hue = tint.setHSL(rr(.17, .27), rr(.25, .75), rr(.52, .74)); hue.lerp(white, .45).multiplyScalar(1.25); if (rnd() < .07) hue.setRGB(1.25, .98, .55); ms[1].setColorAt(i, hue); const farHue = hue.clone(); const bk = rr(.78, 1.12); hue.setRGB(bk, bk * rr(.95, 1), bk * rr(.88, 1)); ms[0].setColorAt(i, hue); { const c = kinds[k].top.clone().applyMatrix4(o.matrix); sp.solid.shade = addShade(c.x, c.z, 3.3 * s, .62); } plot.l.push({ k, m: o.matrix.clone(), hue: farHue, T: sp.solid.tree = { ms, i, matrix: o.matrix.clone(), s, H: kinds[k].H } }); plot.X += x; plot.Z += z; kinds[k].perch.slice(0, 4).forEach(q => { const p = q.clone().applyMatrix4(o.matrix); p.bx = x; p.bz = z; p.k = Math.min(1.25, q.y / kinds[k].H) ** 2 * .62; crowns.push(p); });
    });
    ms.forEach(m => m.computeBoundingSphere());
  }
  const sc = new THREE.Matrix4(); for (const P of plots.values()) {
    const tall = P.l.filter(q => PALMS[q.k][0] > 6).length * 2 > P.l.length, lean = P.l.filter(q => PALMS[q.k][1] > 1).length * 2 > P.l.length, K = tall ? (lean ? 0 : 3) : lean ? 5 : 2, im = new THREE.InstancedMesh(lite[K], M[K].f, P.l.length), A = PALMS[K][0]; P.l.forEach((q, i) => { const H = PALMS[q.k][0], w = Math.sqrt(H / A); im.setMatrixAt(i, sc.makeScale(w, H / A, w).premultiply(q.m)); im.setColorAt(i, q.hue); q.T.far = { m: im, i, matrix: sc.clone() }; }); im.computeBoundingSphere(); im.visible = false; group.add(im); LOD.push({ x: P.X / P.l.length, z: P.Z / P.l.length, r: 0, near: P.near, far: [im], d: 92, is: false });
  }
  // young palms and banana plants fill the understorey
  const leaf = leafTex(128, 256, (c, w, h) => { for (const s of [-1, 1]) { const g = c.createLinearGradient(w / 2, 0, w / 2 + s * w / 2, 0); g.addColorStop(0, '#a3ad5c'); g.addColorStop(.10, '#5f7d38'); g.addColorStop(.7, '#46692f'); g.addColorStop(1, '#3a5a2a'); c.fillStyle = g; c.beginPath(); c.moveTo(w / 2, h); c.bezierCurveTo(w / 2 + s * w * .55, h * .85, w / 2 + s * w * .52, h * .25, w / 2, 2); c.fill(); } c.strokeStyle = 'rgba(20,50,18,.35)'; c.lineWidth = 1.5; for (let y = 8; y < h; y += 7) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2, y + 16); c.lineTo(w / 2 + s * w / 2, y - 6); c.stroke(); } c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const y = rr(40, 220), s = rnd() < .5 ? -1 : 1; c.beginPath(); c.moveTo(w / 2 + s * 12, y + 10); c.lineTo(w / 2 + s * w / 2, y - 14); c.lineTo(w / 2 + s * w / 2, y - 8); c.fill(); } c.globalCompositeOperation = 'source-over'; });
  seed = 899518796; const bg = palmGeometry(1.15, .1, 9, 7, .62), bm = asleep(soft(glow(windy(new THREE.MeshStandardMaterial({ map: leaf, alphaTest: .4, side: THREE.DoubleSide, roughness: .62, color: '#e4dcc0' }), 'float k=clamp(position.y/2.,0.,1.2);transformed+=lw*g*k*.16;transformed.y+=sin(uTime*2.+position.x*3.+wp.z)*.03*k;'), .42))), bt = new THREE.MeshStandardMaterial({ color: '#7d8a4a', roughness: .9 }), bl = []; seed = 2063558644;
  for (let i = 0, t = 0; bl.length < 240 && t < 9000; t++) { const a = rr(0, 6.283), q = t % 3 === 0, r = q ? Math.sqrt(rnd()) * 94 : Math.sqrt(rnd()) * 250, x = Math.cos(a) * r + (q ? PLACES[3].x : 0), z = Math.sin(a) * r + (q ? PLACES[3].z : 0), f = fresh(x, z), J = share('jungle', x, z); if (f < 1.5 || offshore(x, z) > -30 || height(x, z) > 15 || rnd() < Math.max(share('dune', x, z), share('meadow', x, z), share('high', x, z), share('marsh', x, z) * .7) || (fbm(x * .06 + 50, z * .06) < .57 && f > 9 && rnd() > J * .6)) continue; if (pathAt(x, z) > .12 || reserved(x, z)) continue; bl.push([x, z, bl.length % 3 ? rr(.42, .72) : rr(.88, 1.02)]); }
  const bc = new Map(); for (const b of bl) { const c = Math.floor((b[0] + 400) / 110) + '|' + Math.floor((b[1] + 400) / 110); (bc.get(c) || bc.set(c, []).get(c)).push(b); } for (const l of bc.values()) { const A = new THREE.InstancedMesh(bg.fronds, bm, l.length), B = new THREE.InstancedMesh(bg.trunk, bt, l.length); l.forEach(([x, z, s], i) => { o.position.set(x, height(x, z) - .1, z); o.rotation.set(0, rr(0, 6.28), 0); o.scale.setScalar(s); o.updateMatrix(); A.setMatrixAt(i, o.matrix); B.setMatrixAt(i, o.matrix); addShade(x, z, 2.3 * s, .5); }); for (const m of [A, B]) { m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); group.add(m); } LOD.push({ x: A.boundingSphere.center.x, z: A.boundingSphere.center.z, r: 60, near: [A, B], d: 95 }); A.customDepthMaterial = leafDepth(leaf); }
  // storm-felled palms to jump
  const pts = [[-3.4, .05, 0], [-1.2, .02, .10], [1.2, .04, .12], [3.3, .10, 0]].map(q => new THREE.Vector3(...q)), cv = new THREE.CatmullRomCurve3(pts), T = new THREE.TubeGeometry(cv, 16, 1, 10), tp = T.attributes.position; for (let i = 0; i < tp.count; i++) { const t = T.attributes.uv.getX(i), c = cv.getPoint(t), r = .235 - .07 * t + .16 * Math.max(0, .12 - t) / .12; tp.setXYZ(i, tp.getX(i), c.y + (tp.getY(i) - c.y) * r, c.z + (tp.getZ(i) - c.z) * r); } T.computeVertexNormals();
  const root = new THREE.IcosahedronGeometry(.42, 2).scale(.5, 1, 1).translate(-3.45, .05, 0), rp = root.attributes.position; for (let i = 0; i < rp.count; i++) { const k = .75 + .7 * noise(rp.getY(i) * 9 + 4, rp.getZ(i) * 9 + rp.getX(i) * 7); rp.setXYZ(i, rp.getX(i), rp.getY(i) * k, rp.getZ(i) * k); } root.computeVertexNormals();
  const cr = palmGeometry(5.4, .6, 11).fronds.translate(-.6, -5.4, 0).rotateZ(-1.45).scale(1, .34, .9).translate(3.25, .10, 0), dry = new THREE.MeshStandardMaterial({ map: fm, alphaTest: .38, side: THREE.DoubleSide, roughness: .9, color: '#d8a866' }), fb = bark.clone(); fb.rotation = Math.PI / 2; fb.repeat.set(1, 2.1); fb.needsUpdate = true; const tb = new THREE.MeshStandardMaterial({ map: fb, roughness: .95, color: '#c9bba8' }), rb = new THREE.MeshStandardMaterial({ color: '#5a4430', roughness: 1 }); seed = 621336563;
  const FM = [[T, tb], [root, rb], [cr, dry]].map(([g, q]) => { const e = new THREE.InstancedMesh(g, q, 22); e.castShadow = e.receiveShadow = true; e.frustumCulled = false; group.add(e); return e; });
  for (let i = 0, tr = 0; FALL.length < 22 && tr < 1600; tr++) { const beach = FALL.length < 11, a = beach ? FALL.length / 11 * 6.283 + rr(-.3, .3) : rr(0, 6.283), r = beach ? shoreR(a) - rr(9, 20) : rr(46, 230), x = Math.cos(a) * r, z = Math.sin(a) * r, yaw = beach ? -a + rr(-.35, .35) : rr(0, 6.28), dx = Math.cos(yaw), dz = -Math.sin(yaw), y0 = height(x - dx * 3, z - dz * 3), y1 = height(x + dx * 3, z + dz * 3);
    if (Math.abs(y1 - y0) > 1.6 || Math.abs(height(x, z) - (y0 + y1) / 2) > .28 || FALL.some(f => Math.hypot(f.position.x - x, f.position.z - z) < 16) || spots.some(q => { const ux = q[0] - x, uz = q[1] - z; return Math.abs(ux * dx + uz * dz) < 5 && Math.abs(-ux * dz + uz * dx) < 4.5; }) || reserved(x, z, 3.5) || fresh(x, z) < 7 || bl.some(b => Math.hypot(b[0] - x, b[1] - z) < 5)) continue;
    const m = new THREE.Group(); m.position.set(x, (y0 + y1) / 2 + .20, z); m.rotation.order = 'YXZ'; m.rotation.set(0, yaw, Math.atan2(y1 - y0, 6)); m.userData.half = 3.5; m.updateMatrixWorld(true); group.add(m); FM.forEach(e => e.setMatrixAt(FALL.length, m.matrixWorld)); FALL.push(m); } FM.forEach(e => { e.count = FALL.length; });
  group.userData.still = 1; group.userData.fallen = FALL; group.userData.bananas = bl.filter(b => b[2] > .8); return group;
}

/** one stand of reeds: thin stems from the mud, long blades that nod, brown heads, a few that broke and some already straw */
const reedTex = () => leafTex(512, 1024, (c, W, H) => {
  const q = dice(37), stem = (x, h, w, a, b, kink) => { const lean = q.r(-.10, .10) * W + (x - W / 2) * .28, X = t => x + lean * t * t, Y = t => H - h * t, k = kink ? q.r(.45, .7) : 1, g = c.createLinearGradient(0, H, 0, H - h); g.addColorStop(0, `rgb(${a.map(v => v * .55 | 0)})`); g.addColorStop(.25, `rgb(${a})`); g.addColorStop(1, `rgb(${b})`); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14 * k; c.lineTo(X(t) - w * (1 - .7 * t), Y(t)); } for (let i = 14; i >= 0; i--) { const t = i / 14 * k; c.lineTo(X(t) + w * (1 - .7 * t), Y(t)); } c.fill(); if (kink) { const s = q() < .5 ? -1 : 1, x0 = X(k), y0 = Y(k), L = h * (1 - k); c.beginPath(); c.moveTo(x0 - w * .5, y0 - 2); c.quadraticCurveTo(x0 + s * L * .5, y0 - L * .18, x0 + s * L * .75, y0 + L * .62); c.quadraticCurveTo(x0 + s * L * .42, y0 - L * .04, x0 + w * .5, y0 + 4); c.fill(); } return [X(1), Y(1), lean]; };
  for (let i = 0; i < 46; i++) { const old = q() < .24, g = q() * 26, x = W / 2 + (q() - .5) * W * .60; stem(x, H * q.r(.42, .97) * (1 - Math.abs(x / W - .5) * .5), q.r(2.2, 4.6), old ? [128, 108, 62] : [52 + g, 74 + g, 30], old ? [198, 172, 112] : [116 + g, 138 + g, 58], q() < .13); }
  for (let i = 0; i < 9; i++) { const x = W / 2 + (q() - .5) * W * .5, h = H * q.r(.70, .93), [X, Y, l] = stem(x, h, 2.2, [70, 88, 40], [142, 136, 74]); c.save(); c.translate(X, Y); c.rotate(l / h * 1.6); const L = q.r(58, 84), r = q.r(6, 8.5), g = c.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, '#3c2413'); g.addColorStop(.4, '#7d5230'); g.addColorStop(1, '#2f1b0d'); c.fillStyle = g; c.beginPath(); c.roundRect(-r, 0, r * 2, L, r); c.fill(); c.fillStyle = '#a88b58'; c.fillRect(-1.4, -26, 2.8, 28); c.restore(); }
}, .40);
/** three fans that lean out as they rise, so the stand opens at the top and is narrow at the water */
const reedGeo = () => { const P = [], U = [], I = [], N = [], S = 4; for (let i = 0; i < 3; i++) { const a = i * 1.047 + .3, dx = Math.cos(a), dz = Math.sin(a), b = P.length / 3; for (let k = 0; k <= S; k++) { const t = k / S, w = .30 + .32 * t, out = (i - 1) * .20 * t * t; for (const s of [-1, 1]) { P.push(dx * w * s - dz * out, 2.5 * t * (1 - .05 * t), dz * w * s + dx * out); U.push(.5 + s * (.5 - .12 * (1 - t)), t); N.push(dx * s * .35, .9, dz * s * .35); } if (k < S) { const q = b + k * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
// ---- grass, shrubs, flowers, rocks, driftwood -------------------------------
export function makeScatter(solids, q = 1) {
  const group = new THREE.Group(), o = new THREE.Object3D(), col = new THREE.Color();
  const place = (geo, mat, n, pick, opt = {}) => {
    // split by quadrant so off-screen plants are culled
    const quads = {}; let tries = 0, got = 0;
    while (got < n && tries++ < n * 14) { const p = pick(); if (!p || (opt.cast ? reserved(p.x, p.z) : isBare(p.x, p.z))) continue; (quads[Math.floor((p.x + 400) / 70) + '|' + Math.floor((p.z + 400) / 70)] ??= []).push(p); got++; }
    for (const l of Object.values(quads)) {
      const im = new THREE.InstancedMesh(geo, mat, l.length);
      l.forEach((p, i) => { { const y = height(p.x, p.z); o.position.set(p.x, p.reed ? Math.max(y - .06, POND_Y - .62) : y + (p.dy || 0), p.z); } o.rotation.set(p.rx || 0, rr(0, 6.28), p.rz || 0); o.scale.set(p.s * (p.sx || 1), p.s * (p.sy || 1), p.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (opt.track) opt.track.push({ x: p.x, z: p.z, m: im, i, matrix: o.matrix.clone() }); if (p.c) im.setColorAt(i, col.set(p.c).offsetHSL(rr(-.02, .02), 0, rr(-.06, .06))); });
      im.castShadow = !!opt.cast; im.receiveShadow = true; im.computeBoundingSphere(); group.add(im); LOD.push({ x: im.boundingSphere.center.x, z: im.boundingSphere.center.z, r: 45, near: [im], d: opt.see || 66 });
    }
  };
  const blades = (n, w0, w1, dry) => leafTex(512, 512, (c, W, H) => { for (let i = 0; i < n; i++) { const x = W * (.5 + (rnd() - .5) * (.25 + .42 * rnd())), far = (x / W - .5) * 1.5, t = x + (far + rr(-.30, .30)) * W * .42, h = H * rr(.42, .97) * (1 - Math.abs(far) * .35), w = rr(w0, w1), g = rnd(), old = rnd() < dry, a = old ? [118, 100, 52] : [44 + g * 26, 66 + g * 30, 20 + g * 10], b = old ? [206, 178, 108] : [112 + g * 62, 134 + g * 44, 46 + g * 26], q = c.createLinearGradient(0, H, 0, H - h); q.addColorStop(0, `rgb(${a.map(v => v * .7 | 0)})`); q.addColorStop(.5, `rgb(${a.map((v, k) => (v + b[k]) / 2 | 0)})`); q.addColorStop(1, `rgb(${b.map(v => v | 0)})`); c.fillStyle = q; c.beginPath(); c.moveTo(x - w, H); c.quadraticCurveTo(x - w * .4 + (t - x) * .16, H - h * .62, t, H - h); c.quadraticCurveTo(x + w * .6 + (t - x) * .22, H - h * .55, x + w, H); c.fill(); } }, .42);
  const tuftTex = blades(130, 2.6, 6, .10), duneTex = blades(110, 2, 4.4, .55);
  const fernTex = leafTex(512, 512, (c, W, H) => { for (let i = 0; i < 17; i++) { const a = (i / 16 - .5) * 2.5 + rr(-.08, .08), L = H * rr(.66, .94), g = rnd() * 34, N = 30; for (let k = 2; k < N; k++) { const t = k / N, bend = a * (.35 + t * .85), x = W / 2 + Math.sin(bend) * L * t, y = H - Math.cos(bend * .92) * L * t * (1 - .12 * t * Math.abs(a)), l = 40 * Math.sin(Math.min(1, t * 1.25 + .1) * Math.PI) ** .7 * (1 - t * .35); for (const s of [-1, 1]) { const d = bend + s * 1.18, X = x + Math.sin(d) * l, Y = y - Math.cos(d) * l, v = g + rnd() * 16; c.fillStyle = `rgb(${46 + v + t * 34},${86 + v + t * 30},${34 + v * .4})`; const px = Math.cos(d) * 4.6, py = Math.sin(d) * 4.6; c.beginPath(); c.moveTo(x - px * .5, y - py * .5); c.quadraticCurveTo((x + X) / 2 - px, (y + Y) / 2 - py, X, Y); c.quadraticCurveTo((x + X) / 2 + px, (y + Y) / 2 + py, x + px * .5, y + py * .5); c.fill(); } } c.strokeStyle = '#6c7a34'; c.lineWidth = 2.4; c.beginPath(); for (let k = 0; k <= 20; k++) { const t = k / 20, bend = a * (.35 + t * .85); c.lineTo(W / 2 + Math.sin(bend) * L * t, H - Math.cos(bend * .92) * L * t * (1 - .12 * t * Math.abs(a))); } c.stroke(); } }, .42);
  const cross = (w, h, n) => { const gs = []; for (let i = 0; i < n; i++) { const g = new THREE.PlaneGeometry(w, h, 1, 2).translate(0, h / 2, 0).rotateY(i * Math.PI / n); const N = g.attributes.normal; for (let k = 0; k < N.count; k++) N.setXYZ(k, 0, 1, 0); gs.push(g); } return mergeGeometries(gs); };
  const flat = m => { const f = m.onBeforeCompile; m.onBeforeCompile = (q, r) => { f.call(m, q, r); q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); }; const k = m.customProgramCacheKey(); m.customProgramCacheKey = () => k + 'flat'; return m; }, plant = (map, h, see = 60) => flat(soft(glow(windy(new THREE.MeshStandardMaterial({ map, color: '#cdc4a0', alphaTest: .42, side: THREE.DoubleSide, roughness: .9 }), 'float k=clamp(position.y/uBend.x,0.,1.);transformed+=lw*g*k*k*.32;transformed.x+=sin(uTime*3.+wp.x*1.7+wp.z)*.03*k*g;', { a: h, see }), .4)));
  const tufts = [], inland = (a, b) => { const far = rnd() < .10, t = far ? CAPE.a + rr(-.27, .27) : rr(0, 6.283), r = far ? rr(255, 432) : Math.sqrt(rnd()) * 330, x = Math.cos(t) * r, z = Math.sin(t) * r, i = -offshore(x, z), d = fresh(x, z); return i > a && i < b && d > .4 && r > 82 ? { x, z, d, i } : null; };
  const at = (id, f = 1) => { const p = PLACES.find(q => q.id === id), a = rr(0, 6.283), r = Math.sqrt(rnd()) * p.r * f, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; return offshore(x, z) < -14 && fresh(x, z) > .5 && rnd() < share(id, x, z) ? { x, z, d: fresh(x, z), i: -offshore(x, z) } : null; }, bare = p => rnd() < Math.max(share('dune', p.x, p.z), height(p.x, p.z) > 27 ? .9 : 0);
  const lush = p => fbm(p.x * .05 + 3, p.z * .05);
  place(cross(1.15, .80, 3), plant(tuftTex, .80), 9800 * q | 0, () => { const p = inland(34, 999); return p && pathAt(p.x, p.z) < .15 && lush(p) * 46 + p.i > 66 && !bare(p) ? { ...p, s: rr(.6, 1.5), dy: -.04 } : null; }, { track: tufts });
  place(cross(1.25, .95, 3), plant(duneTex, .95), 620, () => { const p = rnd() < .45 ? at('dune') : inland(20, 36); return p && { ...p, s: rr(.7, 1.3), dy: -.05 }; });                          // dune grass
  place(cross(1.7, 1.15, 4), plant(fernTex, 1.15), 1500 * q | 0, () => { const p = rnd() < .2 ? at('jungle') : inland(48, 999); return p && !bare(p) && pathAt(p.x, p.z) < .1 && share('meadow', p.x, p.z) < .4 && (p.d < 14 || share('jungle', p.x, p.z) > .3 || lush(p) > .60) ? { ...p, s: rr(.7, 1.6), dy: -.05 } : null; }, { cast: true });
  KIT.reed = reedGeo(); KIT.reedM = plant(reedTex(), 2.5, 125); place(KIT.reed, KIT.reedM, 460, () => { const a = rr(0, 6.283), far = rnd() < .66, k = far || Math.sin(a * 3 + 1) > .1, r = (far ? 1.12 : 1) * pondEdge(a + (far ? 1.9 : 0)) + (far ? rr(-5.5, 3) : rr(-1.2, .8)); return k && { x: (far ? 178 : OASIS.x) + Math.cos(a) * r, z: (far ? -108 : OASIS.z) + Math.sin(a) * r, s: rr(.8, 1.25), reed: 1 }; });
  // hibiscus-like flowers
  // a flower: cupped petals that shade towards the heart, a yellow middle, a stem with two leaves. Colours above 2 are kept as they are, the rest take the colour of the plant
  const petals = (n, R, w, cup, tip) => { const P = [], C = [], I = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + (i % 2) * .06, ca = Math.cos(a), sa = Math.sin(a), b = P.length / 3; for (const [r, s, k] of tip ? [[.08, 0, .50], [.44, -w * .86, .80], [.74, -w, .96], [.95, -w * .56, 1.03], [1, 0, .97], [.95, w * .56, 1.03], [.74, w, .96], [.44, w * .86, .80]] : [[.08, 0, .55], [.62, -w, .92], [1, 0, 1.02], [.62, w, .92]]) { const y = cup * r ** 1.6 * R - .10 * R * Math.max(0, r - .85) * 6 * cup + Math.abs(s) * .28 * R; P.push(ca * r * R - sa * s * R, y, sa * r * R + ca * s * R); C.push(k, k * (.90 + .10 * r), k * (.88 + .12 * r)); } for (let q = 1; q < (tip ? 7 : 3); q++) I.push(b, b + q + 1, b + q); } return [P, C, I]; }, heart = ([P, C, I], R, y = .012) => { const b = P.length / 3; P.push(0, y + R * .9, 0); C.push(2.88, 2.60, 2.12); for (let i = 0; i < 5; i++) { const a = i * 1.2566; P.push(Math.cos(a) * R, y * .4, Math.sin(a) * R); C.push(2.72, 2.42, 2.06); I.push(b, b + 1 + (i + 1) % 5, b + 1 + i); } return [P, C, I]; }, stalk = ([P, C, I], h, x = 0, z = 0) => { const b = P.length / 3; P.push(x - .008, 0, z, x + .008, 0, z, 0, h, 0); C.push(2.12, 2.17, 2.05, 2.12, 2.17, 2.05, 2.22, 2.28, 2.08); I.push(b, b + 1, b + 2); return [P, C, I]; }, geo = ([P, C, I]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  const flowerMat = (sway, r) => { const m = asleep(windy(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: r, vertexColors: true }), sway)), f = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = (q, r) => { f.call(m, q, r); q.vertexShader = q.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nif(color.r>1.5)vColor.rgb=color.rgb-2.;'); q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,.55));'); }; m.customProgramCacheKey = () => k + 'fl'; return m; };
  const flowers = [], bloom = geo(heart(petals(5, .096, .50, .42, true), .018)), whole = (() => { const h = .27, g = bloom.clone().rotateX(.22).translate(0, h, .02), s = stalk([[], [], []], h); for (const [a, l] of [[.6, .13], [3.9, .10]]) { const b = s[0].length / 3, c = Math.cos(a), q = Math.sin(a); s[0].push(0, .03, 0, c * l * .5 - q * .018, .09, q * l * .5 + c * .018, c * l, .10, q * l, c * l * .5 + q * .018, .09, q * l * .5 - c * .018); for (let i = 0; i < 4; i++) s[1].push(2.17, 2.24, 2.06); s[2].push(b, b + 1, b + 2, b, b + 2, b + 3); } return mergeGeometries([g, geo(s)]); })(); place(whole, flowerMat('transformed+=lw*g*.18*position.y;', .7), 5200 * q | 0, () => { const m = rnd() < .68, p = m ? at('meadow', 1.05) : inland(46, 999); return p && !bare(p) && (m ? fbm(p.x * .07 + 40, p.z * .07) > .40 : fbm(p.x * .11 + 40, p.z * .11) > .60) ? { ...p, s: rr(.6, 1.05), c: m ? ['#ff5d73', '#ffd7e2', '#ffb03a', '#fff3d0', '#b58cf0', '#ff7fb0'][Math.floor((noise(p.x * .06 + 9, p.z * .06) * 1.25 + rnd() * .25) * 5.9) % 6] : ['#ff5d73', '#ffd7e2', '#ff9a3d', '#fff3d0'][(rnd() * 4) | 0] } : null; }, { track: flowers });
  { // drifts of small wildflowers colour the meadow; the single blooms are the ones to pick
    const f = []; for (let k = 0; k < 9; k++) { const a = k * 2.4, d = .14 + k * .085, h = .20 + .12 * ((k * 7) % 5) / 5; f.push(geo(heart(petals(5, .062, .42, .34), .015, .006)).rotateX(.25).rotateY(k * 1.7).translate(Math.cos(a) * d, h, Math.sin(a) * d), geo(stalk([[], [], []], h, 0, 0)).translate(Math.cos(a) * d, 0, Math.sin(a) * d)); } place(mergeGeometries(f), flowerMat('transformed+=lw*g*.22*position.y;', .8), 2300 * q | 0, () => { const p = rnd() < .85 ? at('meadow', 1.1) : at('marsh', 1.2) || at('high', 1.3); return p && !bare(p) && noise(p.x * .10 + 3, p.z * .10) > .34 ? { ...p, s: rr(.9, 1.7), c: ['#ff6b7f', '#ffe1ea', '#ffc24a', '#fff6dc', '#b892f2', '#ff8fbd'][Math.floor(noise(p.x * .05 + 9, p.z * .05) * 5.9)] } : null; }, { see: 85 }); }
  // rocks
  const rock = v => boulder(v + 1, { detail: 3, n: [11, 13, 10][v], flat: [.80, .70, .86][v] }), rm = stoneMat(bake()); KIT.dune = duneTex;
  for (let v = 0; v < 3; v++) place(rock(v), rm, 66, () => { const kind = rnd(); let p; if (kind < .16) { const a = rr(0, 6.283), r = rr(18, 90); p = { x: Math.cos(a) * r, z: Math.sin(a) * r, s: rr(.4, 2.4), dark: 1 }; } else if (kind < .35) { const a = rr(0, 6.283), r = pondEdge(a) + rr(-.5, 2.5); p = { x: OASIS.x + Math.cos(a) * r, z: OASIS.z + Math.sin(a) * r, s: rr(.3, 1) }; } else if (kind < .7) { const a = 2.55 + rr(-.16, .16), r = shoreR(a) + rr(-5, 20); p = { x: Math.cos(a) * r, z: Math.sin(a) * r, s: rr(.7, 2.8) }; } else { const w = rnd() < .16 ? at('dune') || at('marsh') : at('high', 1.1); if (!w) return null; const top = height(w.x, w.z) > 20; p = { x: w.x, z: w.z, s: top ? rr(.8, 3.4) : rr(.5, 1.8) }; } if (pathAt(p.x, p.z) > .1) return null; if (p.s > .55) { solids.push({ x: p.x, z: p.z, r: p.s * .85 }); addShade(p.x, p.z, p.s * 1.5, .55); } p.rx = rr(-.3, .3); p.dy = -p.s * .24; p.c = p.dark ? '#4b4441' : share('high', p.x, p.z) > .35 ? ['#b56f49', '#a86040', '#c08458'][v] : ['#b3a591', '#9a8c7b', '#c2b49c'][v]; return p; }, { cast: true, see: 190 });
  // driftwood you can jump over
  const log = new THREE.CylinderGeometry(.17, .24, 4.2, 9, 8).rotateZ(Math.PI / 2), lp = log.attributes.position;
  for (let i = 0; i < lp.count; i++) { const x = lp.getX(i); lp.setY(i, lp.getY(i) + .14 * Math.sin(x * 1.3) + .03 * noise(x * 5, lp.getZ(i) * 20)); lp.setZ(i, lp.getZ(i) + .2 * Math.cos(x * 1.1)); } log.computeVertexNormals();
  const logs = []; const lm = new THREE.MeshStandardMaterial({ color: '#b3a48f', roughness: .9 });
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + rr(-.2, .2), r = shoreR(a) - rr(10, 17), m = new THREE.Mesh(log, lm); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.position.y = height(m.position.x, m.position.z) + .2; m.rotation.y = -a + rr(-.25, .25); m.castShadow = m.receiveShadow = true; m.userData.half = 2.1; group.add(m); logs.push(m); }
  group.userData.still = 1; return { group, logs, flowers, bloom, tufts };
}

/** seashells to find along the beach */
export function makeShells(n = 18) {
  const kinds = shells(), order = [0, 1, 0, 2, 3, 0, 1, 3, 2], tint = [['#ffb9a4', '#fff0e2', '#f7a6b6', '#ffd9a8'], ['#ffe9cf', '#f6cda4'], ['#fff4e2', '#e9c9a0'], ['#fbf3e4', '#efe2cc']], lift = [.035, .02, .012, .012];
  const list = [], group = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const a = (i + .5) / n * 6.283 + rr(-.18, .18), r = shoreR(a) - rr(4, 9), x = Math.cos(a) * r, z = Math.sin(a) * r, s = new THREE.Group();
    const K = order[i % order.length], m = new THREE.Mesh(kinds[K], new THREE.MeshPhysicalMaterial({ color: tint[K][i % tint[K].length], vertexColors: true, roughness: K === 2 ? .16 : K === 3 ? .85 : .42, clearcoat: K === 3 ? 0 : .35, clearcoatRoughness: .3, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.scale.setScalar(K === 0 ? 1 : 1.15); if (K === 0) m.rotation.set(rr(-.12, .12), 0, rr(-.10, .10));
    s.add(m); s.position.set(x, height(x, z) + lift[K] - .012, z); s.rotation.y = rr(0, 6); s.userData = { shell: m, taken: false }; group.add(s); list.push(s);
  }
  return { group, list };
}

export function makeIslets() {
  const g = new THREE.Group(); for (const [a, d, w, h] of [[.9, 1150, 210, 62], [1.12, 1300, 120, 34], [3.4, 1000, 260, 84], [4.9, 1250, 170, 48]]) {
    const P = [], I = [], N = 60; for (let i = 0; i <= N; i++) { const t = i / N, x = (t - .5) * w * 2, y = h * Math.pow(Math.sin(t * Math.PI), 1.4) * (.55 + .6 * fbm(t * 6 + a * 9, a)) + (t > .04 && t < .96 ? 5 * noise(t * 90, a) + 4 : 0); P.push(x, -4, 0, x, y, 0); if (i < N) { const q = i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setIndex(I); const m = new THREE.Mesh(b, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...sky, uH: { value: h } }, vertexShader: 'varying float vY;varying vec3 vW;void main(){vY=position.y;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying float vY;varying vec3 vW;uniform float uH;${GLSL_SKY} void main(){vec3 c=mix(vec3(.07,.16,.15),vec3(.10,.22,.13),clamp(vY/uH,0.,1.));vec3 d=normalize(vW-cameraPosition);c=mix(c*(.4*uAmb+uSunC*.6),skyCol(vec3(d.x,.02,d.z)),.66-.10*clamp(vY/uH,0.,1.));c=fogMix(c,length(vW-cameraPosition)*.35);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); m.lookAt(0, 0, 0); g.add(m); } return g;
}
