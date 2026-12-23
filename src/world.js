import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore, shoreR, noise, fbm, smooth, pondEdge, fresh, share, PLACES, sky, GLSL_SKY, GLSL_WAVES, POND_Y } from './island.js';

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
export function windy(mat, bend) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, wind);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_WIND)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { 
        #ifdef USE_INSTANCING
        mat4 im=modelMatrix*instanceMatrix;
        #else
        mat4 im=modelMatrix;
        #endif
        vec3 wp=im[3].xyz;float g=gust(wp.xz);vec3 w=normalize(uWind)*length(uWind);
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
    fragmentShader: /* glsl */`varying vec3 vD;uniform float uTime,uBow;${GLSL_SKY}
    void main(){vec3 d=normalize(vD);vec3 c=skyCol(d);float m=max(dot(d,uSun),0.);
      if(d.y>.015){vec2 p=d.xz/(d.y+.12);vec2 q=p*1.1+uTime*.006;
        float n=fbm2(q+fbm2(q*1.7)*.6);float cl=smoothstep(.50-.30*uCloud,.80-.28*uCloud,n)*smoothstep(.015,.16,d.y);
        float sh=smoothstep(.45,.9,fbm2(q+uSun.xz*.18+fbm2(q*1.7)*.6));
        vec3 cc=mix(vec3(1.)*(.72+uSunC*.32)*uAmb*(1.-.38*uCloud),mix(uHor,uTop,.45)*1.05,sh*.75);cc+=uSunC*pow(m,8.)*.35*(1.-sh);
        c=mix(c,cc,cl*.88);
        float ci=smoothstep(.45,.8,fbm2(vec2(p.x*.5+p.y*.2,p.y*2.6)+30.));c=mix(c,vec3(1.)*(.75+uSunC*.25)*uAmb,ci*.22*smoothstep(.05,.3,d.y));}
      if(uNight>.01&&d.y>0.){ // stars, a faint milky way and the moon
        vec3 q=d*190.;vec3 id=floor(q);float r=fract(sin(dot(id,vec3(12.9898,78.233,37.719)))*43758.5453);vec3 o=fract(q)-.5;float st=step(.988,r)*smoothstep(.42,.0,length(o))*(.6+.4*sin(uTime*(1.+r*5.)+r*90.));
        float mw=pow(max(0.,1.-abs(dot(d,normalize(vec3(.5,.35,-.75))))*2.6),2.)*fbm2(d.xz*5.+d.y*3.);
        c+=(vec3(.85,.92,1.1)*st*1.1*(.5+fract(r*77.))+vec3(.10,.12,.20)*mw)*uNight*(1.-uCloud)*smoothstep(0.,.25,d.y);
        float md=smoothstep(.99935,.99955,m);c=mix(c,vec3(1.5,1.55,1.6)*(.72+.35*vn(d.xy*90.+d.z*70.)),md*uNight*(1.-uCloud*.8));c+=uSunC*pow(m,300.)*.8*uNight;}
      c+=uSunC*(smoothstep(.99965,.99985,m)*18.+pow(m,900.)*2.)*(1.-uNight);
      if(uBow>.01){float b=acos(clamp(dot(d,-uSun),-1.,1.))*57.2958;float t=(b-40.)/2.6;vec3 rb=clamp(vec3(1.4-abs(t-1.)*2.2,1.3-abs(t-.55)*2.6,1.3-abs(t-.12)*2.6),0.,1.);c+=rb*uBow*.30*smoothstep(-.02,.1,d.y);}
      c=mix(c,uFogC,smoothstep(.0016,.02,uFogD)*(1.-smoothstep(.05,.75,d.y)*.55));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false; m.renderOrder = -1; return m;
}

export function grassAt(x, z, known) {
  const a = Math.atan2(z, x), r = Math.hypot(x, z), e = 1.2, slope = known ?? Math.hypot(height(x + e, z) - height(x - e, z), height(x, z + e) - height(x, z - e)) / (2 * e);
  return smooth(27, 50, shoreR(a) - r + (fbm(x * .05 + 3, z * .05) - .5) * 46) * smooth(-.5, 2.5, fresh(x, z)) * (1 - .96 * share('dune', x, z)) * (1 - share('high', x, z) * smooth(24, 34, height(x, z) + noise(x * .09, z * .09) * 9) * .97) * (1 - smooth(.52, .8, slope + (noise(x * .3, z * .3) - .5) * .2));
}
// ---- ground ----------------------------------------------------------------
export function makeGround() {
  const A = 624, SEC = 12, K = 126, S = []; for (let s = 75; s > -2; s -= s > 20 ? 4 : 1.1) S.push(s);
  for (let k = 1; k <= K; k++) S.push(-2 - k / K * 1e3);           // inland rings, remapped below
  const P = [], C = [], B = [], n = S.length;
  for (let i = 0; i <= A; i++) {
    const a = -Math.PI + i / A * Math.PI * 2, R = shoreR(a);
    for (let k = 0; k < n; k++) { const s = S[k], r = s >= -2 ? R + s : (R - 2) * (1 - (-s - 2) / 1e3), x = Math.cos(a) * r, z = Math.sin(a) * r; P.push(x, height(x, z), z); }
  }
  // normals from the mesh itself; slope, grass and biome from those
  const g0 = new THREE.BufferGeometry(), I = []; for (let i = 0; i < A; i++) for (let k = 0; k < n - 1; k++) { const a = i * n + k; I.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  const pos = new THREE.Float32BufferAttribute(P, 3); g0.setAttribute('position', pos); g0.setIndex(I); g0.computeVertexNormals(); const N = g0.attributes.normal;
  for (let k = 0; k < n; k++) { const v = new THREE.Vector3().fromBufferAttribute(N, k).add(new THREE.Vector3().fromBufferAttribute(N, A * n + k)).normalize(); N.setXYZ(k, v.x, v.y, v.z); N.setXYZ(A * n + k, v.x, v.y, v.z); }
  for (let v = 0; v < pos.count; v++) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], ny = Math.max(.05, N.getY(v)), slope = Math.sqrt(1 - ny * ny) / ny, inl = -offshore(x, z), d = fresh(x, z), dn = share('dune', x, z);
    const grass = smooth(27, 50, inl + (fbm(x * .05 + 3, z * .05) - .5) * 46) * smooth(-.5, 2.5, d) * (1 - .96 * dn), hi = share('high', x, z), rock = Math.max(smooth(.52, .8, slope + (noise(x * .3, z * .3) - .5) * .2), hi * smooth(26, 37, y + noise(x * .09, z * .09) * 9) * .8) * (1 - dn); C.push(grass * (1 - rock), rock, smooth(1.5, -1, d)); B.push(share('jungle', x, z), share('meadow', x, z), hi, share('marsh', x, z)); }
  const mixk = new THREE.Float32BufferAttribute(C, 3), biome = new THREE.Float32BufferAttribute(B, 4), group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .65 });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTime: sky.uTime, uWet: sky.uWet, uRain: sky.uRain });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mixk;attribute vec4 biome;varying vec3 vK,vW;varying vec4 vB;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=mixk;vW=position;vB=biome;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vK,vW;varying vec4 vB;uniform float uTime,uWet,uRain;float wetK;${GLSL_WAVES}
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
      float detail(vec2 p){float rp=sin(p.y*7.+3.*vn(p*.5)+p.x*1.5+2.*vn(p*1.3+9.));return vn(p*1.7)*.5+vn(p*9.)*.12+rp*.09*smoothstep(.35,.7,vn(p*.12));}`)
      .replace('#include <color_fragment>', `
      vec2 p=vW.xz;float n1=vn(p*.11),n2=vn(p*.9),n3=vn(p*14.);
      vec3 sand=mix(vec3(.66,.47,.27),vec3(.80,.62,.40),n1)*(.90+.10*n2)*(.93+.10*n3);
      vec3 gr=mix(vec3(.13,.21,.05),vec3(.30,.36,.10),n2*.6+n1*.4)*(.7+.5*n3);
      gr=mix(gr,mix(vec3(.07,.13,.035),vec3(.16,.22,.06),n2)*(.7+.5*n3),vB.x*.85);gr=mix(gr,mix(vec3(.24,.31,.08),vec3(.42,.45,.15),n2)*(.75+.45*n3),vB.y*.7);gr=mix(gr,mix(vec3(.22,.24,.11),vec3(.40,.38,.20),n2)*(.7+.5*n3),vB.z*.65);gr=mix(gr,mix(vec3(.13,.17,.06),vec3(.25,.25,.10),n2)*(.65+.5*n3),vB.w*.8);
      vec3 rk=mix(vec3(.32,.28,.24),vec3(.50,.45,.38),n2)*(.75+.4*n3);
      {float q=vn(p*.21+3.)*.42+vn(p*.83)*.30+vn(p*2.9)*.18+n3*.10,st=vn(vec2(vW.y*1.3+vn(p*.10)*4.,p.x*.03));vec3 hr=mix(vec3(.21,.21,.22),vec3(.55,.53,.50),smoothstep(.28,.66,q*.7+st*.3));hr=mix(hr,vec3(.33,.36,.20),smoothstep(.58,.74,vn(p*.33+11.))*.55);rk=mix(rk,hr,vB.z);}
      float gk=smoothstep(.35,.62,vK.x+(n2-.5)*.45+(n3-.5)*.2);
      diffuseColor.rgb=mix(mix(sand,gr,gk),rk,vK.y);
      float dst=length(cameraPosition-vW);
      float near=1.-smoothstep(8.,30.,dst);vec2 gc=floor(p*58.);float g1=fract(sin(dot(gc,vec2(12.9898,78.233)))*43758.5453);float grit=step(.984,g1)*near;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.95,.90,.80),vec3(.30,.22,.16),step(.993,g1)),grit*(1.-gk)*(1.-vK.y)*.38);
      diffuseColor.rgb*=1.-.16*near*(vn(p*26.)-.5)*2.;
      float litter=smoothstep(.62,.75,vn(p*3.1+4.))*gk*smoothstep(.45,.7,n1);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.24,.12)*(.7+.6*n3),litter*.6);
      float cs=smoothstep(.42,.66,vn(p*.014+uTime*.012)*.65+vn(p*.037+uTime*.02)*.35);diffuseColor.rgb*=1.-.24*cs;
      wetK=0.;
      if(length(p)>205.){float a=atan(p.y,p.x);float lv=soaked(a,uTime),sh=runup(a,uTime);
        float damp=smoothstep(.62,.12,vW.y+(n2-.5)*.18)*.55;float film=smoothstep(.05,-.01,vW.y-max(lv,sh));wetK=max(damp,film);
        // a line of foam bubbles left where the last wave stopped
        float ln=smoothstep(.03,.0,abs(vW.y-lv-.004))*smoothstep(.45,.7,vn(p*6.))*step(sh,lv)*smoothstep(.02,.10,vW.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95),ln*.55);
        // moving light through the shallows
        float sub=smoothstep(.0,-.25,vW.y);if(sub>0.){vec2 q=p*1.7;float c1=vn(q+uTime*.5),c2=vn(q*1.3-uTime*.4+7.);float ca=pow(max(0.,1.-abs(c1-c2)*1.6),9.);diffuseColor.rgb*=1.+ca*.75*sub*smoothstep(-3.,-.3,vW.y);}
      }
      wetK=max(wetK,vK.z*.8);
      // rain darkens the ground and leaves puddles that dry slowly
      float pud=smoothstep(.60,.70,vn(p*.42+3.)*.75+n1*.35)*(1.-vK.y);wetK=max(wetK,uWet*max(.38,pud));
      diffuseColor.rgb*=mix(1.,.50,wetK*(1.-gk*.6));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(1.,.16,wetK*wetK);')
      .replace('#include <normal_fragment_maps>', `{float fa=1.-smoothstep(12.,45.,dst);if(fa>0.){float e=.035;float d0=detail(p),dx=detail(p+vec2(e,0.))-d0,dz=detail(p+vec2(0.,e))-d0;
        vec3 wn=inverseTransformDirection(normal,viewMatrix);wn=normalize(wn-vec3(dx,0.,dz)*2.1*fa*(1.-wetK*.93));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}}`);
  };
  // twelve slices, so what is behind you is not drawn
  for (let q = 0; q < SEC; q++) { const g = new THREE.BufferGeometry(), per = A / SEC * (n - 1) * 6, a = q * per; g.setAttribute('position', pos); g.setAttribute('normal', N); g.setAttribute('mixk', mixk); g.setAttribute('biome', biome); g.setIndex(I.slice(a, a + per)); const b = new THREE.Box3(), v = new THREE.Vector3(); for (let i = a; i < a + per; i += 7) b.expandByPoint(v.fromBufferAttribute(pos, I[i])); g.boundingBox = b; g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 4; const m = new THREE.Mesh(g, mat); m.receiveShadow = true; group.add(m); }
  return group;
}
/** plants far from the camera are swapped for simpler ones or left out */
const LOD = []; export function thin(cam) { for (const c of LOD) { const d = Math.hypot(cam.x - c.x, cam.z - c.z) - c.r; if (c.far) { const f = d > c.d; if (f !== c.is) { c.is = f; c.near.forEach(m => m.visible = !f); c.far.forEach(m => m.visible = f); } } else for (const m of c.near) m.visible = d < c.d; } }

// ---- palms -----------------------------------------------------------------
export function frondTexture() {
  return tex(canvas(256, 512, (c, W, H) => {
    c.clearRect(0, 0, W, H);
    for (let i = 0; i < 74; i++) {
      const t = i / 74, y = H * (.985 - t * .95), L = W * .49 * Math.sin(Math.PI * Math.min(1, .16 + t * .84)) ** .55 * (t > .93 ? .75 : 1);
      for (const s of [-1, 1]) {
        const l = L * rr(.88, 1), dy = l * (.45 + t * .55), g = rnd() * 26;
        const gr = c.createLinearGradient(W / 2, y, W / 2 + s * l, y - dy); gr.addColorStop(0, `rgb(${62 + g},${98 + g},34)`); gr.addColorStop(1, `rgb(${112 + g},${132 + g},52)`);
        c.fillStyle = gr; c.beginPath(); c.moveTo(W / 2, y + 4); c.quadraticCurveTo(W / 2 + s * l * .5, y - dy * .28, W / 2 + s * l, y - dy); c.quadraticCurveTo(W / 2 + s * l * .5, y - dy * .55, W / 2, y - 5); c.fill();
      }
    }
    c.strokeStyle = '#b9a95c'; c.lineWidth = 5; c.beginPath(); c.moveTo(W / 2, H); c.lineTo(W / 2, 14); c.stroke();
  }));
}
/** trunk lines: c = gentle curve, j = bent low by the wind, s = old and wandering, i = straight */
const trunkLine = (H, lean, b = 'c') => new THREE.CatmullRomCurve3({ c: [[0, -.6], [lean * .12, H * .3], [lean * .45, H * .66], [lean, H]], j: [[0, -.6], [lean * .42, H * .22], [lean * .80, H * .55], [lean, H]], s: [[0, -.6], [-lean * .45, H * .3], [lean * .55, H * .68], [lean, H]], i: [[0, -.6], [lean * .2, H * .33], [lean * .55, H * .66], [lean, H]] }[b].map(p => new THREE.Vector3(p[0], p[1], 0)));
/** o: L frond length, up/fall first and last angle, droop, thick trunk, nuts */
function palmGeometry(H, lean, nF, S = 7, W0 = .62, o = {}) { const { L: fl = 1, up: up0 = 1.15, fall = 1.5, droop = 1, thick = 1, bend = 'c' } = o;
  // trunk
  const curve = trunkLine(H, lean, bend);
  const T = new THREE.TubeGeometry(curve, 12, 1, 8), p = T.attributes.position, uv = T.attributes.uv;
  for (let i = 0; i < p.count; i++) { const t = uv.getX(i), c = curve.getPoint(t), r = (.125 + .15 * (1 - t) ** 5 + .055 * (1 - t)) * thick; p.setXYZ(i, c.x + (p.getX(i) - c.x) * r, c.y + (p.getY(i) - c.y) * r, c.z + (p.getZ(i) - c.z) * r); }
  T.computeVertexNormals();
  // fronds: folded strips that arch and droop
  const P = [], U = [], I = [], N = [], perch = [];
  for (let f = 0; f < nF; f++) {
    const az = f * 2.39996 + rr(-.2, .2), lay = f / nF, el = up0 - lay * fall + rr(-.12, .12), L = rr(3.0, 3.9) * fl * (1 - .18 * (1 - lay)), W = W0;
    const dir = new THREE.Vector3(Math.cos(az), 0, Math.sin(az)), side = new THREE.Vector3(-dir.z, 0, dir.x);
    let x = .05, y = 0, b0 = P.length / 3, ang = el;
    for (let k = 0; k <= S; k++) {
      const t = k / S, up = new THREE.Vector3(-dir.x * Math.sin(ang), Math.cos(ang), -dir.z * Math.sin(ang));
      for (const s of [-1, 0, 1]) {
        const fold = s ? -.20 - .15 * t : 0;
        P.push(lean + dir.x * x + side.x * s * W + up.x * fold, H + .05 + y + up.y * fold, dir.z * x + side.z * s * W + up.z * fold); U.push(.5 + s * .5, 1 - (1 - t));
        if (!s && k === (S > 4 ? 3 : 1) && f < 7) perch.push(new THREE.Vector3(...P.slice(-3)).add(new THREE.Vector3(0, .05, 0))); const nn = up.clone().multiplyScalar(1).addScaledVector(side, s * .35).add(new THREE.Vector3(0, .5, 0)).normalize(); N.push(nn.x, nn.y, nn.z);
      }
      x += Math.cos(ang) * L / S; y += Math.sin(ang) * L / S; ang -= (.19 + .16 * t) * (1.15 - lay * .25) * droop * 7 / S;
    }
    for (let k = 0; k < S; k++) for (const s of [0, 1]) { const a = b0 + k * 3 + s; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  }
  const F = new THREE.BufferGeometry(); F.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); F.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); F.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); F.setIndex(I);
  const nuts = []; for (let k = 0; k < 4; k++) { const a = k * 1.7 + rnd(); nuts.push(new THREE.IcosahedronGeometry(.13, 1).scale(1, 1.15, 1).translate(lean + Math.cos(a) * .2, H - .12, Math.sin(a) * .2)); }
  return { trunk: T, fronds: F, nuts: mergeGeometries(nuts), H, perch };
}
const PALMS = [ // height, lean, fronds, shape, does it carry coconuts, trunk tint
  [7.2, 1.7, 17, {}, 1], [10.6, 3.3, 19, { L: 1.05 }, 1], [5.0, .35, 26, { thick: 1.55, L: .84, up: 1.3, fall: 2.1, bend: 'i' }, 0, '#a8876a'], [12.6, .3, 15, { thick: 1.2, L: 1.12, up: 1.2, fall: 1.25, bend: 'i' }, 0, '#cfc8ba'],
  [2.5, .35, 11, { thick: .8, L: .82, up: 1.32, fall: .85, droop: .85 }, 0, '#9fae78'], [5.4, 4.6, 16, { bend: 'j' }, 1], [8.6, 1.5, 11, { bend: 's', up: .75, fall: 1.75, droop: 1.25 }, 0, '#b7a48c'],
], GROW = { beach: [0, 0, 1, 1, 5, 5, 4], oasis: [2, 2, 0, 4, 3, 1], jungle: [1, 3, 3, 6, 4, 0, 4], land: [0, 1, 2, 6, 4, 0] };
export function makePalms(solids, crowns = []) {
  const group = new THREE.Group(), kinds = PALMS.map(([H, l, n, o]) => palmGeometry(H, l, n, 7, .62, o)), lite = PALMS.map(([H, l, n, o]) => ({ fronds: palmGeometry(H, l, Math.ceil(n * .52), 3, .92, o).fronds, trunk: new THREE.TubeGeometry(trunkLine(H, l, o.bend), 4, .15 * (o.thick || 1), 4) }));
  const bark = tex(canvas(64, 256, (c, W, H) => { c.fillStyle = '#8d7a62'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 14) { c.fillStyle = `rgba(50,38,26,${.45 + rnd() * .3})`; c.fillRect(0, y, W, 3); c.fillStyle = 'rgba(205,188,160,.35)'; c.fillRect(0, y + 4, W, 3); } for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${rnd() > .5 ? '30,22,15' : '210,195,170'},.16)`; c.fillRect(rnd() * W, rnd() * H, 1, 6); } }));
  bark.wrapS = bark.wrapT = THREE.RepeatWrapping; bark.repeat.set(5, 2); bark.rotation = Math.PI / 2;
  const sway = H => `float k=clamp(position.y/${H.toFixed(1)},0.,1.25);transformed+=lw*g*k*k*.62;`;
  const spots = []; const FALL = [];
  const add = (x, z, s) => { if (spots.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < 6.5)) return; spots.push([x, z, s]); };
  const wet = (x, z) => fresh(x, z) < 1.6;
  for (let i = 0; i < 74; i++) { const a = rr(0, 6.283), r = pondEdge(a) + rr(2.5, 16); add(Math.cos(a) * r, Math.sin(a) * r, rr(.85, 1.2)); }       // around the oasis
  for (let i = 0; i < 230; i++) { const a = rr(0, 6.283), r = shoreR(a) - rr(22, 52), x = Math.cos(a) * r, z = Math.sin(a) * r; if (!wet(x, z) && rnd() > share('dune', x, z) * .85) add(x, z, rr(.8, 1.25)); }            // beach fringe
  for (let i = 0; i < 1500 && spots.length < 640; i++) { const a = rr(0, 6.283), r = Math.sqrt(rnd()) * 262, x = Math.cos(a) * r, z = Math.sin(a) * r; if (offshore(x, z) > -48 || wet(x, z) || height(x, z) > 17) continue; const open = Math.max(share('dune', x, z), share('meadow', x, z) * .97, share('high', x, z) * .93, share('marsh', x, z) * .8); if (rnd() < open) continue; if (fbm(x * .03 + 20, z * .03) > .53) add(x, z, rr(.8, 1.3)); }
  for (let i = 0; i < 520; i++) { const p = PLACES[3], a = rr(0, 6.283), r = Math.sqrt(rnd()) * p.r, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (offshore(x, z) < -20 && !wet(x, z) && rnd() < share('jungle', x, z)) add(x, z, rr(.95, 1.5)); }   // the jungle stands close
  const cells = new Map(), tint = new THREE.Color(), white = new THREE.Color('#fff');
  for (const sp of spots) { const w = offshore(sp[0], sp[1]) > -54 ? 'beach' : Math.hypot(sp[0], sp[1]) < 50 ? 'oasis' : share('jungle', sp[0], sp[1]) > .4 ? 'jungle' : 'land', k = GROW[w][(rnd() * GROW[w].length) | 0], c = Math.floor((sp[0] + 400) / 78) + '|' + Math.floor((sp[1] + 400) / 78) + '|' + k; (cells.get(c) || cells.set(c, { k, l: [] }).get(c)).l.push(sp); sp.solid = { x: sp[0], z: sp[1], r: .42 }; solids.push(sp.solid); }
  const fm = frondTexture();
  const M = kinds.map((g, gi) => {
    const t = windy(new THREE.MeshStandardMaterial({ map: bark, roughness: .95, color: PALMS[gi][5] || '#fff' }), sway(g.H));
    const f = windy(new THREE.MeshStandardMaterial({ map: fm, alphaTest: .38, side: THREE.DoubleSide, roughness: .6 }), sway(g.H) + `float q=length(position.xz-vec2(${(g.fronds.attributes.position.getX(1)).toFixed(2)},0.));transformed.y+=sin(uTime*2.3+q*1.1+position.x*2.+wp.x)*q*.045*g;transformed+=lw*g*q*.05*sin(uTime*3.1+position.z*2.);`);
    glow(f); const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: fm, alphaTest: .38 });
    return { t, f, n: windy(new THREE.MeshStandardMaterial({ color: '#6b4a22', roughness: .7 }), sway(g.H)), d };
  });
  const o = new THREE.Object3D();
  for (const { k, l } of cells.values()) {
    const ms = [[kinds[k].trunk, M[k].t], [kinds[k].fronds, M[k].f], [kinds[k].nuts, M[k].n]].slice(0, PALMS[k][4] ? 3 : 2).map(([g, m], i) => { const im = new THREE.InstancedMesh(g, m, l.length); im.castShadow = i < 2; im.receiveShadow = i < 2; if (i == 1) im.customDepthMaterial = M[k].d; group.add(im); return im; }), far = [[lite[k].trunk, M[k].t], [lite[k].fronds, M[k].f]].map(([g, m]) => { const im = new THREE.InstancedMesh(g, m, l.length); im.visible = false; group.add(im); return im; });
    l.forEach((sp, i) => {
      const [x, z, s] = sp;
      const s0 = offshore(x, z) > -52 && rnd() < .72 ? Math.atan2(-z, x) + rr(-.95, .95) : rr(0, 6.283); // most shore palms lean to the sea
      o.position.set(x, height(x, z), z); o.rotation.set(rr(-.075, .075), s0, rr(-.075, .075)); { const g = s * rr(.88, 1.14); o.scale.set(g, s * rr(.80, 1.22), g); } o.updateMatrix(); [...ms, ...far].forEach(m => m.setMatrixAt(i, o.matrix)); const hue = tint.setHSL(rr(.17, .27), rr(.25, .75), rr(.52, .74)); hue.lerp(white, .45).multiplyScalar(1.25); if (rnd() < .07) hue.setRGB(1.25, .98, .55); ms[1].setColorAt(i, hue); far[1].setColorAt(i, hue); const bk = rr(.78, 1.12); hue.setRGB(bk, bk * rr(.95, 1), bk * rr(.88, 1)); ms[0].setColorAt(i, hue); sp.solid.tree = { ms, all: [...ms, ...far], i, matrix: o.matrix.clone(), s, H: kinds[k].H }; kinds[k].perch.slice(0, 4).forEach(q => { const p = q.clone().applyMatrix4(o.matrix); p.bx = x; p.bz = z; p.k = Math.min(1.25, q.y / kinds[k].H) ** 2 * .62; crowns.push(p); });
    });
    [...ms, ...far].forEach(m => m.computeBoundingSphere()); const X = l.reduce((a, q) => a + q[0], 0) / l.length, Z = l.reduce((a, q) => a + q[1], 0) / l.length; LOD.push({ x: X, z: Z, r: 0, near: ms, far, d: 92, is: false });
  }
  // young palms and banana plants fill the understorey
  const leaf = tex(canvas(128, 256, (c, w, h) => { for (const s of [-1, 1]) { const g = c.createLinearGradient(w / 2, 0, w / 2 + s * w / 2, 0); g.addColorStop(0, '#8fb04a'); g.addColorStop(.12, '#4f8a35'); g.addColorStop(1, '#2f6a2a'); c.fillStyle = g; c.beginPath(); c.moveTo(w / 2, h); c.bezierCurveTo(w / 2 + s * w * .55, h * .85, w / 2 + s * w * .52, h * .25, w / 2, 2); c.fill(); } c.strokeStyle = 'rgba(20,50,18,.35)'; c.lineWidth = 1.5; for (let y = 8; y < h; y += 7) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2, y + 16); c.lineTo(w / 2 + s * w / 2, y - 6); c.stroke(); } c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const y = rr(40, 220), s = rnd() < .5 ? -1 : 1; c.beginPath(); c.moveTo(w / 2 + s * 12, y + 10); c.lineTo(w / 2 + s * w / 2, y - 14); c.lineTo(w / 2 + s * w / 2, y - 8); c.fill(); } }));
  const bg = palmGeometry(1.15, .1, 9), bm = glow(windy(new THREE.MeshStandardMaterial({ map: leaf, alphaTest: .4, side: THREE.DoubleSide, roughness: .5 }), 'float k=clamp(position.y/2.,0.,1.2);transformed+=lw*g*k*.16;transformed.y+=sin(uTime*2.+position.x*3.+wp.z)*.03*k;'), .7), bt = new THREE.MeshStandardMaterial({ color: '#7d8a4a', roughness: .9 }), bl = [];
  for (let i = 0, t = 0; bl.length < 240 && t < 9000; t++) { const a = rr(0, 6.283), q = t % 3 === 0, r = q ? Math.sqrt(rnd()) * 94 : Math.sqrt(rnd()) * 250, x = Math.cos(a) * r + (q ? PLACES[3].x : 0), z = Math.sin(a) * r + (q ? PLACES[3].z : 0), f = fresh(x, z), J = share('jungle', x, z); if (f < 1.5 || offshore(x, z) > -30 || height(x, z) > 15 || rnd() < Math.max(share('dune', x, z), share('meadow', x, z), share('high', x, z), share('marsh', x, z) * .7) || (fbm(x * .06 + 50, z * .06) < .57 && f > 9 && rnd() > J * .6)) continue; bl.push([x, z, bl.length % 3 ? rr(.42, .72) : rr(.88, 1.02)]); }
  const bc = new Map(); for (const b of bl) { const c = Math.floor((b[0] + 400) / 110) + '|' + Math.floor((b[1] + 400) / 110); (bc.get(c) || bc.set(c, []).get(c)).push(b); } for (const l of bc.values()) { const A = new THREE.InstancedMesh(bg.fronds, bm, l.length), B = new THREE.InstancedMesh(bg.trunk, bt, l.length); l.forEach(([x, z, s], i) => { o.position.set(x, height(x, z) - .1, z); o.rotation.set(0, rr(0, 6.28), 0); o.scale.setScalar(s); o.updateMatrix(); A.setMatrixAt(i, o.matrix); B.setMatrixAt(i, o.matrix); }); for (const m of [A, B]) { m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); group.add(m); } LOD.push({ x: A.boundingSphere.center.x, z: A.boundingSphere.center.z, r: 60, near: [A, B], d: 95 }); A.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leaf, alphaTest: .4 }); }
  // storm-felled palms to jump
  const pts = [[-3.4, .05, 0], [-1.2, .02, .10], [1.2, .04, .12], [3.3, .10, 0]].map(q => new THREE.Vector3(...q)), cv = new THREE.CatmullRomCurve3(pts), T = new THREE.TubeGeometry(cv, 16, 1, 10), tp = T.attributes.position; for (let i = 0; i < tp.count; i++) { const t = T.attributes.uv.getX(i), c = cv.getPoint(t), r = .235 - .07 * t + .16 * Math.max(0, .12 - t) / .12; tp.setXYZ(i, tp.getX(i), c.y + (tp.getY(i) - c.y) * r, c.z + (tp.getZ(i) - c.z) * r); } T.computeVertexNormals();
  const root = new THREE.IcosahedronGeometry(.42, 2).scale(.5, 1, 1).translate(-3.45, .05, 0), rp = root.attributes.position; for (let i = 0; i < rp.count; i++) { const k = .75 + .7 * noise(rp.getY(i) * 9 + 4, rp.getZ(i) * 9 + rp.getX(i) * 7); rp.setXYZ(i, rp.getX(i), rp.getY(i) * k, rp.getZ(i) * k); } root.computeVertexNormals();
  const cr = palmGeometry(5.4, .6, 11).fronds.translate(-.6, -5.4, 0).rotateZ(-1.45).scale(1, .34, .9).translate(3.25, .10, 0), dry = new THREE.MeshStandardMaterial({ map: fm, alphaTest: .38, side: THREE.DoubleSide, roughness: .9, color: '#d8a866' }), fb = bark.clone(); fb.needsUpdate = true; const tb = new THREE.MeshStandardMaterial({ map: fb, roughness: .95, color: '#c9bba8' }), rb = new THREE.MeshStandardMaterial({ color: '#5a4430', roughness: 1 });
  for (let i = 0, tr = 0; FALL.length < 22 && tr < 1600; tr++) { const beach = FALL.length < 11, a = beach ? FALL.length / 11 * 6.283 + rr(-.3, .3) : rr(0, 6.283), r = beach ? shoreR(a) - rr(9, 20) : rr(46, 230), x = Math.cos(a) * r, z = Math.sin(a) * r, yaw = beach ? -a + rr(-.35, .35) : rr(0, 6.28), dx = Math.cos(yaw), dz = -Math.sin(yaw), y0 = height(x - dx * 3, z - dz * 3), y1 = height(x + dx * 3, z + dz * 3);
    if (Math.abs(y1 - y0) > 1.6 || Math.abs(height(x, z) - (y0 + y1) / 2) > .28 || FALL.some(f => Math.hypot(f.position.x - x, f.position.z - z) < 16) || spots.some(q => { const ux = q[0] - x, uz = q[1] - z; return Math.abs(ux * dx + uz * dz) < 5 && Math.abs(-ux * dz + uz * dx) < 4.5; }) || fresh(x, z) < 7 || bl.some(b => Math.hypot(b[0] - x, b[1] - z) < 5)) continue;
    const m = new THREE.Group(); [[T, tb], [root, rb], [cr, dry]].forEach(([g, q]) => { const e = new THREE.Mesh(g, q); e.castShadow = e.receiveShadow = true; m.add(e); }); m.position.set(x, (y0 + y1) / 2 + .20, z); m.rotation.order = 'YXZ'; m.rotation.set(0, yaw, Math.atan2(y1 - y0, 6)); m.userData.half = 3.5; m.updateMatrixWorld(true); group.add(m); FALL.push(m); }
  group.userData.fallen = FALL; group.userData.bananas = bl.filter(b => b[2] > .8); return group;
}

// ---- grass, shrubs, flowers, rocks, driftwood -------------------------------
export function makeScatter(solids, q = 1) {
  const group = new THREE.Group(), o = new THREE.Object3D(), col = new THREE.Color();
  const place = (geo, mat, n, pick, opt = {}) => {
    // split by quadrant so off-screen plants are culled
    const quads = {}; let tries = 0, got = 0;
    while (got < n && tries++ < n * 14) { const p = pick(); if (!p) continue; (quads[Math.floor((p.x + 400) / 70) + '|' + Math.floor((p.z + 400) / 70)] ??= []).push(p); got++; }
    for (const l of Object.values(quads)) {
      const im = new THREE.InstancedMesh(geo, mat, l.length);
      l.forEach((p, i) => { o.position.set(p.x, height(p.x, p.z) + (p.dy || 0), p.z); o.rotation.set(p.rx || 0, rr(0, 6.28), p.rz || 0); o.scale.set(p.s * (p.sx || 1), p.s * (p.sy || 1), p.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (opt.track) opt.track.push({ x: p.x, z: p.z, m: im, i, matrix: o.matrix.clone() }); if (p.c) im.setColorAt(i, col.set(p.c).offsetHSL(rr(-.02, .02), 0, rr(-.06, .06))); });
      im.castShadow = !!opt.cast; im.receiveShadow = true; im.computeBoundingSphere(); group.add(im); LOD.push({ x: im.boundingSphere.center.x, z: im.boundingSphere.center.z, r: 45, near: [im], d: opt.see || 62 });
    }
  };
  const tuftTex = tex(canvas(256, 256, (c, W, H) => { for (let i = 0; i < 62; i++) { const x = W * rr(.2, .8), t = x + rr(-60, 60), h = H * rr(.45, .97), w = rr(3, 7), g = rnd() * 60; c.fillStyle = `rgb(${88 + g},${112 + g * .8},${36 + g * .3})`; c.beginPath(); c.moveTo(x - w, H); c.quadraticCurveTo(x - w * .4 + (t - x) * .2, H - h * .6, t, H - h); c.quadraticCurveTo(x + w * .6 + (t - x) * .25, H - h * .5, x + w, H); c.fill(); } }));
  const fernTex = tex(canvas(256, 256, (c, W, H) => { for (let i = 0; i < 26; i++) { const a = rr(-1.25, 1.25), L = H * rr(.55, .92), g = rnd() * 40; c.strokeStyle = c.fillStyle = `rgb(${40 + g},${88 + g},${34 + g * .4})`; for (let k = 2; k < 26; k++) { const t = k / 26, x = W / 2 + Math.sin(a * t * 1.15) * L * t, y = H - Math.cos(a * t) * L * t, l = 17 * Math.sin(t * 3); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * l * .6, y - 2, l * .75, 2.6, s * -.6 + a * .5, 0, 7); c.fill(); } } } }));
  const cross = (w, h, n) => { const gs = []; for (let i = 0; i < n; i++) { const g = new THREE.PlaneGeometry(w, h, 1, 2).translate(0, h / 2, 0).rotateY(i * Math.PI / n); const N = g.attributes.normal; for (let k = 0; k < N.count; k++) N.setXYZ(k, 0, 1, 0); gs.push(g); } return mergeGeometries(gs); };
  const plant = (map, h) => glow(windy(new THREE.MeshStandardMaterial({ map, alphaTest: .42, side: THREE.DoubleSide, roughness: .9 }), `float k=clamp(position.y/${h.toFixed(2)},0.,1.);transformed+=lw*g*k*k*.32;transformed.x+=sin(uTime*3.+wp.x*1.7+wp.z)*.03*k*g;`), .4);
  const tufts = [], inland = (a, b) => { const t = rr(0, 6.283), r = Math.sqrt(rnd()) * 330, x = Math.cos(t) * r, z = Math.sin(t) * r, i = -offshore(x, z), d = fresh(x, z); return i > a && i < b && d > .4 ? { x, z, d, i } : null; };
  const at = (id, f = 1) => { const p = PLACES.find(q => q.id === id), a = rr(0, 6.283), r = Math.sqrt(rnd()) * p.r * f, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; return offshore(x, z) < -14 && fresh(x, z) > .5 && rnd() < share(id, x, z) ? { x, z, d: fresh(x, z), i: -offshore(x, z) } : null; }, bare = p => rnd() < Math.max(share('dune', p.x, p.z), height(p.x, p.z) > 27 ? .9 : 0);
  const lush = p => fbm(p.x * .05 + 3, p.z * .05);
  place(cross(1.25, .75, 3), plant(tuftTex, .75), 9800 * q | 0, () => { const p = inland(34, 999); return p && lush(p) * 46 + p.i > 66 && !bare(p) ? { ...p, s: rr(.6, 1.5), dy: -.04 } : null; }, { track: tufts });
  place(cross(1.1, .95, 3), plant(tuftTex, .95), 560, () => { const p = rnd() < .45 ? at('dune') : inland(20, 36); return p && { ...p, s: rr(.7, 1.3), dy: -.05 }; });                          // dune grass
  place(cross(1.7, 1.15, 4), plant(fernTex, 1.15), 1500 * q | 0, () => { const p = rnd() < .2 ? at('jungle') : inland(48, 999); return p && !bare(p) && share('meadow', p.x, p.z) < .4 && (p.d < 14 || share('jungle', p.x, p.z) > .3 || lush(p) > .60) ? { ...p, s: rr(.7, 1.6), dy: -.05 } : null; }, { cast: true });
  const reed = cross(.9, 1.9, 2); place(reed, plant(tuftTex, 1.9), 460, () => { const a = rr(0, 6.283), far = rnd() < .66, k = far || Math.sin(a * 3 + 1) > .1, r = (far ? 1.12 : 1) * pondEdge(a + (far ? 1.9 : 0)) + (far ? rr(-5.5, 3) : rr(-1.2, .8)); return k && { x: (far ? 178 : 0) + Math.cos(a) * r, z: (far ? -108 : 0) + Math.sin(a) * r, s: rr(.8, 1.25), dy: -.1 }; });
  // hibiscus-like flowers
  const petal = []; for (let i = 0; i < 5; i++) petal.push(new THREE.CircleGeometry(.075, 6).scale(.8, 1.25, 1).translate(0, .075, 0).rotateX(-1.0).rotateY(i * 1.2566));
  const flowers = [], bloom = mergeGeometries(petal); place(bloom.clone().translate(0, .17, 0), windy(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .7 }), 'transformed+=lw*g*.05;'), 5200 * q | 0, () => { const m = rnd() < .68, p = m ? at('meadow', 1.05) : inland(46, 999); return p && !bare(p) && (m ? fbm(p.x * .07 + 40, p.z * .07) > .40 : fbm(p.x * .11 + 40, p.z * .11) > .60) ? { ...p, s: m ? rr(.9, 1.7) : rr(.6, 1.05), c: m ? ['#ff5d73', '#ffd7e2', '#ffb03a', '#fff3d0', '#b58cf0', '#ff7fb0'][Math.floor((noise(p.x * .06 + 9, p.z * .06) * 1.25 + rnd() * .25) * 5.9) % 6] : ['#ff5d73', '#ffd7e2', '#ff9a3d', '#fff3d0'][(rnd() * 4) | 0] } : null; }, { track: flowers });
  { // drifts of small wildflowers colour the meadow; the single blooms are the ones to pick
    const f = []; for (let k = 0; k < 9; k++) { const a = k * 2.4, d = .14 + k * .085, h = .20 + .12 * ((k * 7) % 5) / 5; for (let i = 0; i < 4; i++) f.push(new THREE.CircleGeometry(.05, 4).translate(0, .042, 0).rotateX(-1.05).rotateY(i * 1.571 + k).translate(Math.cos(a) * d, h, Math.sin(a) * d)); } place(mergeGeometries(f), windy(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8 }), 'transformed+=lw*g*.06;'), 2300 * q | 0, () => { const p = rnd() < .85 ? at('meadow', 1.1) : at('marsh', 1.2) || at('high', 1.3); return p && !bare(p) && noise(p.x * .10 + 3, p.z * .10) > .34 ? { ...p, s: rr(.9, 1.7), c: ['#ff6b7f', '#ffe1ea', '#ffc24a', '#fff6dc', '#b892f2', '#ff8fbd'][Math.floor(noise(p.x * .05 + 9, p.z * .05) * 5.9)] } : null; }, { see: 85 }); }
  // rocks
  const rock = v => { let g = new THREE.IcosahedronGeometry(1, 4); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-3); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .62 + .62 * fbm(x * 1.2 + v * 9 + z * .8, y * 1.2 + z * 1.1 + v) + .13 * noise(x * 4 + v, y * 4 + z * 5) + .05 * noise(x * 11, y * 11 + z * 9); p.setXYZ(i, x * k, y * k * .75, z * k); } g.computeVertexNormals(); return g; };
  const rm = new THREE.MeshStandardMaterial({ roughness: .95, color: '#c9c4bb' }); rm.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;varying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vUp=normalize(mat3(instanceMatrix)*normal).y;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;varying float vUp;float hq(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float nq(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hq(i),hq(i+vec3(1,0,0)),f.x),mix(hq(i+vec3(0,1,0)),hq(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq(i+vec3(0,0,1)),hq(i+vec3(1,0,1)),f.x),mix(hq(i+vec3(0,1,1)),hq(i+vec3(1,1,1)),f.x),f.y),f.z);}').replace('#include <color_fragment>', '#include <color_fragment>\n{float a=nq(vR*1.7),b=nq(vR*6.),c=nq(vR*23.);diffuseColor.rgb*=.55+.40*a+.25*b+.22*c;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.24,.09),smoothstep(.45,.95,vUp)*smoothstep(.42,.62,nq(vR*2.3+7.))*.65);}'); };
  for (let v = 0; v < 3; v++) place(rock(v), rm, 66, () => { const kind = rnd(); let p; if (kind < .35) { const a = rr(0, 6.283), r = pondEdge(a) + rr(-.5, 2.5); p = { x: Math.cos(a) * r, z: Math.sin(a) * r, s: rr(.3, 1) }; } else if (kind < .7) { const a = 2.55 + rr(-.16, .16), r = shoreR(a) + rr(-5, 20); p = { x: Math.cos(a) * r, z: Math.sin(a) * r, s: rr(.7, 2.8) }; } else { const w = rnd() < .16 ? at('dune') || at('marsh') : at('high', 1.1); if (!w) return null; const top = height(w.x, w.z) > 20; p = { x: w.x, z: w.z, s: top ? rr(.8, 3.4) : rr(.5, 1.8) }; } if (p.s > .55) solids.push({ x: p.x, z: p.z, r: p.s * .85 }); p.rx = rr(-.3, .3); p.dy = -p.s * .24; p.c = ['#b9b2a6', '#a09a90', '#cbbda6'][v]; return p; }, { cast: true, see: 190 });
  // driftwood you can jump over
  const log = new THREE.CylinderGeometry(.17, .24, 4.2, 9, 8).rotateZ(Math.PI / 2), lp = log.attributes.position;
  for (let i = 0; i < lp.count; i++) { const x = lp.getX(i); lp.setY(i, lp.getY(i) + .14 * Math.sin(x * 1.3) + .03 * noise(x * 5, lp.getZ(i) * 20)); lp.setZ(i, lp.getZ(i) + .2 * Math.cos(x * 1.1)); } log.computeVertexNormals();
  const logs = []; const lm = new THREE.MeshStandardMaterial({ color: '#b3a48f', roughness: .9 });
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + rr(-.2, .2), r = shoreR(a) - rr(10, 17), m = new THREE.Mesh(log, lm); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.position.y = height(m.position.x, m.position.z) + .2; m.rotation.y = -a + rr(-.25, .25); m.castShadow = m.receiveShadow = true; m.userData.half = 2.1; group.add(m); logs.push(m); }
  return { group, logs, flowers, bloom, tufts };
}

/** seashells to find along the beach */
export function makeShells(n = 18) {
  const g = new THREE.SphereGeometry(.16, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + .16, a = Math.atan2(x, z); const k = 1 + .10 * Math.cos(a * 16); p.setXYZ(i, x * k * 1.15, p.getY(i) * .55 * k, p.getZ(i) * k); } g.computeVertexNormals();
  const list = [], group = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const a = (i + .5) / n * 6.283 + rr(-.18, .18), r = shoreR(a) - rr(4, 9), x = Math.cos(a) * r, z = Math.sin(a) * r, s = new THREE.Group();
    const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: ['#ffc3ad', '#ffe3cf', '#ffb0c0', '#fff1e0'][i % 4], roughness: .3, iridescence: .6, clearcoat: .5, side: THREE.DoubleSide })); m.castShadow = true;
    s.add(m); s.position.set(x, height(x, z) + .06, z); s.rotation.y = rr(0, 6); s.userData = { shell: m, taken: false }; group.add(s); list.push(s);
  }
  return { group, list };
}

export function makeIslets() {
  const g = new THREE.Group(); for (const [a, d, w, h] of [[.9, 1150, 210, 62], [1.12, 1300, 120, 34], [3.4, 1000, 260, 84], [4.9, 1250, 170, 48]]) {
    const P = [], I = [], N = 60; for (let i = 0; i <= N; i++) { const t = i / N, x = (t - .5) * w * 2, y = h * Math.pow(Math.sin(t * Math.PI), 1.4) * (.55 + .6 * fbm(t * 6 + a * 9, a)) + (t > .04 && t < .96 ? 5 * noise(t * 90, a) + 4 : 0); P.push(x, -4, 0, x, y, 0); if (i < N) { const q = i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setIndex(I); const m = new THREE.Mesh(b, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...sky, uH: { value: h } }, vertexShader: 'varying float vY;varying vec3 vW;void main(){vY=position.y;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying float vY;varying vec3 vW;uniform float uH;${GLSL_SKY} void main(){vec3 c=mix(vec3(.07,.16,.15),vec3(.10,.22,.13),clamp(vY/uH,0.,1.));vec3 d=normalize(vW-cameraPosition);c=mix(c*(.4*uAmb+uSunC*.6),skyCol(vec3(d.x,.02,d.z)),.66-.10*clamp(vY/uH,0.,1.));c=fogMix(c,length(vW-cameraPosition)*.35);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); m.lookAt(0, 0, 0); g.add(m); } return g;
}
