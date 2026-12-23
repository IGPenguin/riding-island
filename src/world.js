import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore, shoreR, noise, fbm, smooth, pondEdge, sky, GLSL_SKY, GLSL_WAVES, POND_Y } from './island.js';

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

export function grassAt(x, z) {
  const a = Math.atan2(z, x), r = Math.hypot(x, z), e = 1.2, slope = Math.hypot(height(x + e, z) - height(x - e, z), height(x, z + e) - height(x, z - e)) / (2 * e);
  return smooth(27, 50, shoreR(a) - r + (fbm(x * .05 + 3, z * .05) - .5) * 46) * smooth(-.5, 2.5, r - pondEdge(a)) * (1 - smooth(.52, .8, slope + (noise(x * .3, z * .3) - .5) * .2));
}
// ---- ground ----------------------------------------------------------------
export function makeGround() {
  const A = 420, S = []; for (let s = 75; s > -2; s -= s > 20 ? 4 : 1.1) S.push(s);
  for (let k = 1; k <= 110; k++) S.push(-2 - k / 110 * 1e3);           // inland rings, remapped below
  const P = [], C = [], I = [], n = S.length;
  for (let i = 0; i <= A; i++) {
    const a = -Math.PI + i / A * Math.PI * 2, R = shoreR(a);
    for (let k = 0; k < n; k++) {
      const s = S[k], r = s >= -2 ? R + s : (R - 2) * (1 - (-s - 2) / 1e3), x = Math.cos(a) * r, z = Math.sin(a) * r;
      P.push(x, height(x, z), z);
      const inl = R - r, d = r - pondEdge(a), e = 1.2;
      const slope = Math.hypot(height(x + e, z) - height(x - e, z), height(x, z + e) - height(x, z - e)) / (2 * e);
      const patch = fbm(x * .05 + 3, z * .05);
      let grass = smooth(27, 50, inl + (patch - .5) * 46) * smooth(-.5, 2.5, d);
      const rock = smooth(.52, .8, slope + (noise(x * .3, z * .3) - .5) * .2);
      C.push(grass * (1 - rock), rock, smooth(1.5, -1, d));
    }
  }
  for (let i = 0; i < A; i++) for (let k = 0; k < n - 1; k++) { const a = i * n + k; I.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('mixk', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  // close the seam's normals
  const N = g.attributes.normal; for (let k = 0; k < n; k++) { const v = new THREE.Vector3().fromBufferAttribute(N, k).add(new THREE.Vector3().fromBufferAttribute(N, A * n + k)).normalize(); N.setXYZ(k, v.x, v.y, v.z); N.setXYZ(A * n + k, v.x, v.y, v.z); }
  const mat = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .65 });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTime: sky.uTime, uWet: sky.uWet, uRain: sky.uRain });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mixk;varying vec3 vK,vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=mixk;vW=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vK,vW;uniform float uTime,uWet,uRain;float wetK;${GLSL_WAVES}
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
      float detail(vec2 p){float rp=sin(p.y*7.+3.*vn(p*.5)+p.x*1.5+2.*vn(p*1.3+9.));return vn(p*1.7)*.5+vn(p*9.)*.12+rp*.09*smoothstep(.35,.7,vn(p*.12));}`)
      .replace('#include <color_fragment>', `
      vec2 p=vW.xz;float n1=vn(p*.11),n2=vn(p*.9),n3=vn(p*14.);
      vec3 sand=mix(vec3(.66,.47,.27),vec3(.80,.62,.40),n1)*(.90+.10*n2)*(.93+.10*n3);
      vec3 gr=mix(vec3(.13,.21,.05),vec3(.30,.36,.10),n2*.6+n1*.4)*(.7+.5*n3);
      vec3 rk=mix(vec3(.32,.28,.24),vec3(.50,.45,.38),n2)*(.75+.4*n3);
      float gk=smoothstep(.35,.62,vK.x+(n2-.5)*.45+(n3-.5)*.2);
      diffuseColor.rgb=mix(mix(sand,gr,gk),rk,vK.y);
      float dst=length(cameraPosition-vW);
      float near=1.-smoothstep(8.,30.,dst);vec2 gc=floor(p*58.);float g1=fract(sin(dot(gc,vec2(12.9898,78.233)))*43758.5453);float grit=step(.984,g1)*near;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.95,.90,.80),vec3(.30,.22,.16),step(.993,g1)),grit*(1.-gk)*(1.-vK.y)*.75);
      diffuseColor.rgb*=1.-.16*near*(vn(p*26.)-.5)*2.;
      float litter=smoothstep(.62,.75,vn(p*3.1+4.))*gk*smoothstep(.45,.7,n1);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.24,.12)*(.7+.6*n3),litter*.6);
      float cs=smoothstep(.42,.66,vn(p*.014+uTime*.012)*.65+vn(p*.037+uTime*.02)*.35);diffuseColor.rgb*=1.-.24*cs;
      wetK=0.;
      if(length(p)>110.){float a=atan(p.y,p.x);float lv=soaked(a,uTime),sh=runup(a,uTime);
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
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
}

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
function palmGeometry(H, lean, nF) {
  // trunk
  const curve = new THREE.CatmullRomCurve3([[0, -.6, 0], [lean * .12, H * .3, 0], [lean * .45, H * .66, 0], [lean, H, 0]].map(p => new THREE.Vector3(...p)));
  const T = new THREE.TubeGeometry(curve, 12, 1, 8), p = T.attributes.position, uv = T.attributes.uv;
  for (let i = 0; i < p.count; i++) { const t = uv.getX(i), c = curve.getPoint(t), r = .125 + .15 * (1 - t) ** 5 + .055 * (1 - t); p.setXYZ(i, c.x + (p.getX(i) - c.x) * r, c.y + (p.getY(i) - c.y) * r, c.z + (p.getZ(i) - c.z) * r); }
  T.computeVertexNormals();
  // fronds: folded strips that arch and droop
  const P = [], U = [], I = [], N = [], perch = [];
  for (let f = 0; f < nF; f++) {
    const az = f * 2.39996 + rr(-.2, .2), lay = f / nF, el = 1.15 - lay * 1.5 + rr(-.12, .12), L = rr(3.0, 3.9) * (1 - .18 * (1 - lay)), W = .62, S = 7;
    const dir = new THREE.Vector3(Math.cos(az), 0, Math.sin(az)), side = new THREE.Vector3(-dir.z, 0, dir.x);
    let x = .05, y = 0, b0 = P.length / 3, ang = el;
    for (let k = 0; k <= S; k++) {
      const t = k / S, up = new THREE.Vector3(-dir.x * Math.sin(ang), Math.cos(ang), -dir.z * Math.sin(ang));
      for (const s of [-1, 0, 1]) {
        const fold = s ? -.20 - .15 * t : 0;
        P.push(lean + dir.x * x + side.x * s * W + up.x * fold, H + .05 + y + up.y * fold, dir.z * x + side.z * s * W + up.z * fold); U.push(.5 + s * .5, 1 - (1 - t));
        if (!s && k === 3 && f < 7) perch.push(new THREE.Vector3(...P.slice(-3)).add(new THREE.Vector3(0, .05, 0))); const nn = up.clone().multiplyScalar(1).addScaledVector(side, s * .35).add(new THREE.Vector3(0, .5, 0)).normalize(); N.push(nn.x, nn.y, nn.z);
      }
      x += Math.cos(ang) * L / S; y += Math.sin(ang) * L / S; ang -= (.19 + .16 * t) * (1.15 - lay * .25);
    }
    for (let k = 0; k < S; k++) for (const s of [0, 1]) { const a = b0 + k * 3 + s; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  }
  const F = new THREE.BufferGeometry(); F.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); F.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); F.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); F.setIndex(I);
  const nuts = []; for (let k = 0; k < 4; k++) { const a = k * 1.7 + rnd(); nuts.push(new THREE.IcosahedronGeometry(.13, 1).scale(1, 1.15, 1).translate(lean + Math.cos(a) * .2, H - .12, Math.sin(a) * .2)); }
  return { trunk: T, fronds: F, nuts: mergeGeometries(nuts), H, perch };
}
export function makePalms(solids, crowns = []) {
  const group = new THREE.Group(), kinds = [palmGeometry(7.2, 1.7, 17), palmGeometry(9.4, 2.9, 19), palmGeometry(5.4, .6, 15)];
  const bark = tex(canvas(64, 256, (c, W, H) => { c.fillStyle = '#8d7a62'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 14) { c.fillStyle = `rgba(50,38,26,${.45 + rnd() * .3})`; c.fillRect(0, y, W, 3); c.fillStyle = 'rgba(205,188,160,.35)'; c.fillRect(0, y + 4, W, 3); } for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${rnd() > .5 ? '30,22,15' : '210,195,170'},.16)`; c.fillRect(rnd() * W, rnd() * H, 1, 6); } }));
  bark.wrapS = bark.wrapT = THREE.RepeatWrapping; bark.repeat.set(5, 2); bark.rotation = Math.PI / 2;
  const sway = H => `float k=clamp(position.y/${H.toFixed(1)},0.,1.25);transformed+=lw*g*k*k*.62;`;
  const spots = []; const FALL = [];
  const add = (x, z, s) => { if (spots.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < 6.5)) return; spots.push([x, z, s]); };
  for (let i = 0; i < 74; i++) { const a = rr(0, 6.283), r = pondEdge(a) + rr(2.5, 16); add(Math.cos(a) * r, Math.sin(a) * r, rr(.85, 1.2)); }       // around the oasis
  for (let i = 0; i < 165; i++) { const a = rr(0, 6.283), r = shoreR(a) - rr(22, 52); add(Math.cos(a) * r, Math.sin(a) * r, rr(.8, 1.25)); }            // beach fringe
  for (let i = 0; i < 520; i++) { const a = rr(0, 6.283), r = rr(48, 122), x = Math.cos(a) * r, z = Math.sin(a) * r; if (fbm(x * .03 + 20, z * .03) > .50) add(x, z, rr(.8, 1.3)); }
  const cells = new Map();
  for (const sp of spots) { const k = (rnd() * 3) | 0, c = (Math.floor((Math.atan2(sp[1], sp[0]) + Math.PI) / 6.284 * 8)) + '|' + (Math.hypot(sp[0], sp[1]) > 85) + '|' + k; (cells.get(c) || cells.set(c, { k, l: [] }).get(c)).l.push(sp); sp.solid = { x: sp[0], z: sp[1], r: .42 }; solids.push(sp.solid); }
  const fm = frondTexture();
  const M = kinds.map(g => {
    const t = windy(new THREE.MeshStandardMaterial({ map: bark, roughness: .95 }), sway(g.H));
    const f = windy(new THREE.MeshStandardMaterial({ map: fm, alphaTest: .38, side: THREE.DoubleSide, roughness: .6 }), sway(g.H) + `float q=length(position.xz-vec2(${(g.fronds.attributes.position.getX(1)).toFixed(2)},0.));transformed.y+=sin(uTime*2.3+q*1.1+position.x*2.+wp.x)*q*.045*g;transformed+=lw*g*q*.05*sin(uTime*3.1+position.z*2.);`);
    glow(f); const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: fm, alphaTest: .38 });
    return { t, f, n: windy(new THREE.MeshStandardMaterial({ color: '#6b4a22', roughness: .7 }), sway(g.H)), d };
  });
  const o = new THREE.Object3D();
  for (const { k, l } of cells.values()) {
    const ms = [[kinds[k].trunk, M[k].t], [kinds[k].fronds, M[k].f], [kinds[k].nuts, M[k].n]].map(([g, m], i) => { const im = new THREE.InstancedMesh(g, m, l.length); im.castShadow = i < 2; im.receiveShadow = i < 2; if (i == 1) im.customDepthMaterial = M[k].d; group.add(im); return im; });
    l.forEach((sp, i) => {
      const [x, z, s] = sp;
      const s0 = offshore(x, z) > -52 ? Math.atan2(-z, x) + rr(-.5, .5) : rr(0, 6.283); // shore palms lean to the sea
      o.position.set(x, height(x, z), z); o.rotation.set(0, s0, 0); o.scale.setScalar(s); o.updateMatrix(); ms.forEach(m => m.setMatrixAt(i, o.matrix)); sp.solid.tree = { ms, i, matrix: o.matrix.clone(), s, H: kinds[k].H }; kinds[k].perch.slice(0, 4).forEach(q => { const p = q.clone().applyMatrix4(o.matrix); p.bx = x; p.bz = z; p.k = Math.min(1.25, q.y / kinds[k].H) ** 2 * .62; crowns.push(p); });
    });
    ms.forEach(m => m.computeBoundingSphere());
  }
  // young palms and banana plants fill the understorey
  const leaf = tex(canvas(128, 256, (c, w, h) => { for (const s of [-1, 1]) { const g = c.createLinearGradient(w / 2, 0, w / 2 + s * w / 2, 0); g.addColorStop(0, '#8fb04a'); g.addColorStop(.12, '#4f8a35'); g.addColorStop(1, '#2f6a2a'); c.fillStyle = g; c.beginPath(); c.moveTo(w / 2, h); c.bezierCurveTo(w / 2 + s * w * .55, h * .85, w / 2 + s * w * .52, h * .25, w / 2, 2); c.fill(); } c.strokeStyle = 'rgba(20,50,18,.35)'; c.lineWidth = 1.5; for (let y = 8; y < h; y += 7) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2, y + 16); c.lineTo(w / 2 + s * w / 2, y - 6); c.stroke(); } c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const y = rr(40, 220), s = rnd() < .5 ? -1 : 1; c.beginPath(); c.moveTo(w / 2 + s * 12, y + 10); c.lineTo(w / 2 + s * w / 2, y - 14); c.lineTo(w / 2 + s * w / 2, y - 8); c.fill(); } }));
  const bg = palmGeometry(1.15, .1, 9), bm = glow(windy(new THREE.MeshStandardMaterial({ map: leaf, alphaTest: .4, side: THREE.DoubleSide, roughness: .5 }), 'float k=clamp(position.y/2.,0.,1.2);transformed+=lw*g*k*.16;transformed.y+=sin(uTime*2.+position.x*3.+wp.z)*.03*k;'), .7), bt = new THREE.MeshStandardMaterial({ color: '#7d8a4a', roughness: .9 }), bl = [];
  for (let i = 0, t = 0; bl.length < 130 && t < 3000; t++) { const a = rr(0, 6.283), r = rr(28, 128), x = Math.cos(a) * r, z = Math.sin(a) * r; if (r < pondEdge(a) + 1.5 || (fbm(x * .06 + 50, z * .06) < .55 && r > pondEdge(a) + 9)) continue; bl.push([x, z, bl.length % 3 ? rr(.42, .72) : rr(.88, 1.02)]); }
  for (const half of [0, 1]) { const l = bl.filter(b => (b[0] > 0) == half), A = new THREE.InstancedMesh(bg.fronds, bm, l.length), B = new THREE.InstancedMesh(bg.trunk, bt, l.length); l.forEach(([x, z, s], i) => { o.position.set(x, height(x, z) - .1, z); o.rotation.set(0, rr(0, 6.28), 0); o.scale.setScalar(s); o.updateMatrix(); A.setMatrixAt(i, o.matrix); B.setMatrixAt(i, o.matrix); }); for (const m of [A, B]) { m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); group.add(m); } A.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leaf, alphaTest: .4 }); }
  // storm-felled palms to jump
  const pts = [[-3.4, .05, 0], [-1.2, .02, .10], [1.2, .04, .12], [3.3, .10, 0]].map(q => new THREE.Vector3(...q)), cv = new THREE.CatmullRomCurve3(pts), T = new THREE.TubeGeometry(cv, 16, 1, 10), tp = T.attributes.position; for (let i = 0; i < tp.count; i++) { const t = T.attributes.uv.getX(i), c = cv.getPoint(t), r = .235 - .07 * t + .16 * Math.max(0, .12 - t) / .12; tp.setXYZ(i, tp.getX(i), c.y + (tp.getY(i) - c.y) * r, c.z + (tp.getZ(i) - c.z) * r); } T.computeVertexNormals();
  const root = new THREE.IcosahedronGeometry(.42, 2).scale(.5, 1, 1).translate(-3.45, .05, 0), rp = root.attributes.position; for (let i = 0; i < rp.count; i++) { const k = .75 + .7 * noise(rp.getY(i) * 9 + 4, rp.getZ(i) * 9 + rp.getX(i) * 7); rp.setXYZ(i, rp.getX(i), rp.getY(i) * k, rp.getZ(i) * k); } root.computeVertexNormals();
  const cr = palmGeometry(5.4, .6, 11).fronds.translate(-.6, -5.4, 0).rotateZ(-1.45).scale(1, .34, .9).translate(3.25, .10, 0), dry = new THREE.MeshStandardMaterial({ map: fm, alphaTest: .38, side: THREE.DoubleSide, roughness: .9, color: '#d8a866' }), fb = bark.clone(); fb.needsUpdate = true; const tb = new THREE.MeshStandardMaterial({ map: fb, roughness: .95, color: '#c9bba8' }), rb = new THREE.MeshStandardMaterial({ color: '#5a4430', roughness: 1 });
  for (let i = 0, tr = 0; FALL.length < 14 && tr < 900; tr++) { const beach = FALL.length < 7, a = beach ? FALL.length / 7 * 6.283 + rr(-.3, .3) : rr(0, 6.283), r = beach ? shoreR(a) - rr(9, 20) : rr(46, 118), x = Math.cos(a) * r, z = Math.sin(a) * r, yaw = beach ? -a + rr(-.35, .35) : rr(0, 6.28), dx = Math.cos(yaw), dz = -Math.sin(yaw), y0 = height(x - dx * 3, z - dz * 3), y1 = height(x + dx * 3, z + dz * 3);
    if (Math.abs(y1 - y0) > 1.6 || Math.abs(height(x, z) - (y0 + y1) / 2) > .28 || FALL.some(f => Math.hypot(f.position.x - x, f.position.z - z) < 16) || spots.some(q => { const ux = q[0] - x, uz = q[1] - z; return Math.abs(ux * dx + uz * dz) < 5 && Math.abs(-ux * dz + uz * dx) < 4.5; }) || r < pondEdge(a) + 7 || bl.some(b => Math.hypot(b[0] - x, b[1] - z) < 5)) continue;
    const m = new THREE.Group(); [[T, tb], [root, rb], [cr, dry]].forEach(([g, q]) => { const e = new THREE.Mesh(g, q); e.castShadow = e.receiveShadow = true; m.add(e); }); m.position.set(x, (y0 + y1) / 2 + .20, z); m.rotation.order = 'YXZ'; m.rotation.set(0, yaw, Math.atan2(y1 - y0, 6)); m.userData.half = 3.5; m.updateMatrixWorld(true); group.add(m); FALL.push(m); }
  group.userData.fallen = FALL; group.userData.bananas = bl.filter(b => b[2] > .8); return group;
}

// ---- grass, shrubs, flowers, rocks, driftwood -------------------------------
export function makeScatter(solids, q = 1) {
  const group = new THREE.Group(), o = new THREE.Object3D(), col = new THREE.Color();
  const place = (geo, mat, n, pick, opt = {}) => {
    // split by quadrant so off-screen plants are culled
    const quads = {}; let tries = 0, got = 0;
    while (got < n && tries++ < n * 14) { const p = pick(); if (!p) continue; (quads[(p.x > 0) + '' + (p.z > 0) + (Math.hypot(p.x, p.z) > 75)] ??= []).push(p); got++; }
    for (const l of Object.values(quads)) {
      const im = new THREE.InstancedMesh(geo, mat, l.length);
      l.forEach((p, i) => { o.position.set(p.x, height(p.x, p.z) + (p.dy || 0), p.z); o.rotation.set(p.rx || 0, rr(0, 6.28), p.rz || 0); o.scale.set(p.s * (p.sx || 1), p.s * (p.sy || 1), p.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (opt.track) opt.track.push({ x: p.x, z: p.z, m: im, i, matrix: o.matrix.clone() }); if (p.c) im.setColorAt(i, col.set(p.c).offsetHSL(rr(-.02, .02), 0, rr(-.06, .06))); });
      im.castShadow = !!opt.cast; im.receiveShadow = true; im.computeBoundingSphere(); group.add(im);
    }
  };
  const tuftTex = tex(canvas(256, 256, (c, W, H) => { for (let i = 0; i < 62; i++) { const x = W * rr(.2, .8), t = x + rr(-60, 60), h = H * rr(.45, .97), w = rr(3, 7), g = rnd() * 60; c.fillStyle = `rgb(${88 + g},${112 + g * .8},${36 + g * .3})`; c.beginPath(); c.moveTo(x - w, H); c.quadraticCurveTo(x - w * .4 + (t - x) * .2, H - h * .6, t, H - h); c.quadraticCurveTo(x + w * .6 + (t - x) * .25, H - h * .5, x + w, H); c.fill(); } }));
  const fernTex = tex(canvas(256, 256, (c, W, H) => { for (let i = 0; i < 26; i++) { const a = rr(-1.25, 1.25), L = H * rr(.55, .92), g = rnd() * 40; c.strokeStyle = c.fillStyle = `rgb(${40 + g},${88 + g},${34 + g * .4})`; for (let k = 2; k < 26; k++) { const t = k / 26, x = W / 2 + Math.sin(a * t * 1.15) * L * t, y = H - Math.cos(a * t) * L * t, l = 17 * Math.sin(t * 3); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * l * .6, y - 2, l * .75, 2.6, s * -.6 + a * .5, 0, 7); c.fill(); } } } }));
  const cross = (w, h, n) => { const gs = []; for (let i = 0; i < n; i++) { const g = new THREE.PlaneGeometry(w, h, 1, 2).translate(0, h / 2, 0).rotateY(i * Math.PI / n); const N = g.attributes.normal; for (let k = 0; k < N.count; k++) N.setXYZ(k, 0, 1, 0); gs.push(g); } return mergeGeometries(gs); };
  const plant = (map, h) => glow(windy(new THREE.MeshStandardMaterial({ map, alphaTest: .42, side: THREE.DoubleSide, roughness: .9 }), `float k=clamp(position.y/${h.toFixed(2)},0.,1.);transformed+=lw*g*k*k*.32;transformed.x+=sin(uTime*3.+wp.x*1.7+wp.z)*.03*k*g;`), .4);
  const inland = (a, b) => { const t = rr(0, 6.283), r = Math.sqrt(rnd()) * 150, x = Math.cos(t) * r, z = Math.sin(t) * r, i = -offshore(x, z), d = r - pondEdge(t); return i > a && i < b && d > .4 ? { x, z, d, i } : null; };
  const lush = p => fbm(p.x * .05 + 3, p.z * .05);
  place(cross(1.25, .75, 3), plant(tuftTex, .75), 5200 * q | 0, () => { const p = inland(34, 999); return p && lush(p) * 46 + p.i > 66 ? { ...p, s: rr(.6, 1.5), dy: -.04 } : null; });
  place(cross(1.1, .95, 3), plant(tuftTex, .95), 260, () => { const p = inland(20, 36); return p && { ...p, s: rr(.7, 1.3), dy: -.05 }; });                          // dune grass
  place(cross(1.7, 1.15, 4), plant(fernTex, 1.15), 620 * q | 0, () => { const p = inland(48, 999); return p && (p.d < 14 || lush(p) > .56) ? { ...p, s: rr(.7, 1.6), dy: -.05 } : null; }, { cast: true });
  const reed = cross(.9, 1.9, 2); place(reed, plant(tuftTex, 1.9), 170, () => { const a = rr(0, 6.283), k = Math.sin(a * 3 + 1) > .1, r = pondEdge(a) + rr(-1.2, .8); return k && { x: Math.cos(a) * r, z: Math.sin(a) * r, s: rr(.8, 1.25), dy: -.1 }; });
  // hibiscus-like flowers
  const petal = []; for (let i = 0; i < 5; i++) petal.push(new THREE.CircleGeometry(.075, 6).scale(.8, 1.25, 1).translate(0, .075, 0).rotateX(-1.0).rotateY(i * 1.2566));
  const flowers = [], bloom = mergeGeometries(petal); place(bloom.clone().translate(0, .17, 0), windy(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .7 }), 'transformed+=lw*g*.05;'), 1500 * q | 0, () => { const p = inland(46, 999); return p && fbm(p.x * .11 + 40, p.z * .11) > .56 ? { ...p, s: rr(.5, .95), c: ['#ff5d73', '#ffd7e2', '#ff9a3d', '#fff3d0'][(rnd() * 4) | 0] } : null; }, { track: flowers });
  // rocks
  const rock = v => { const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .68 + .5 * fbm(x * 1.4 + v * 9 + z * .8, y * 1.4 + z * 1.1 + v) + .10 * noise(x * 6 + v, y * 6 + z * 5); p.setXYZ(i, x * k, y * k * .75, z * k); } g.computeVertexNormals(); return g; };
  const rm = new THREE.MeshStandardMaterial({ roughness: .92, color: '#8f8474' });
  for (let v = 0; v < 3; v++) place(rock(v), rm, 26, () => { const kind = rnd(); let p; if (kind < .35) { const a = rr(0, 6.283), r = pondEdge(a) + rr(-.5, 2.5); p = { x: Math.cos(a) * r, z: Math.sin(a) * r, s: rr(.3, 1) }; } else if (kind < .7) { const a = 2.55 + rr(-.16, .16), r = shoreR(a) + rr(-5, 20); p = { x: Math.cos(a) * r, z: Math.sin(a) * r, s: rr(.7, 2.8) }; } else { p = { x: -72 + rr(-24, 24), z: -52 + rr(-22, 22), s: rr(.5, 1.9) }; } if (p.s > .55) solids.push({ x: p.x, z: p.z, r: p.s * .85 }); p.rx = rr(-.3, .3); p.c = ['#8f8474', '#7d766b', '#a09079'][v]; return p; }, { cast: true });
  // driftwood you can jump over
  const log = new THREE.CylinderGeometry(.17, .24, 4.2, 9, 8).rotateZ(Math.PI / 2), lp = log.attributes.position;
  for (let i = 0; i < lp.count; i++) { const x = lp.getX(i); lp.setY(i, lp.getY(i) + .14 * Math.sin(x * 1.3) + .03 * noise(x * 5, lp.getZ(i) * 20)); lp.setZ(i, lp.getZ(i) + .2 * Math.cos(x * 1.1)); } log.computeVertexNormals();
  const logs = []; const lm = new THREE.MeshStandardMaterial({ color: '#b3a48f', roughness: .9 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + rr(-.2, .2), r = shoreR(a) - rr(10, 17), m = new THREE.Mesh(log, lm); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.position.y = height(m.position.x, m.position.z) + .2; m.rotation.y = -a + rr(-.25, .25); m.castShadow = m.receiveShadow = true; m.userData.half = 2.1; group.add(m); logs.push(m); }
  return { group, logs, flowers, bloom };
}

/** seashells to find along the beach */
export function makeShells(n = 12) {
  const g = new THREE.SphereGeometry(.16, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + .16, a = Math.atan2(x, z); const k = 1 + .10 * Math.cos(a * 16); p.setXYZ(i, x * k * 1.15, p.getY(i) * .55 * k, p.getZ(i) * k); } g.computeVertexNormals();
  const ring = new THREE.RingGeometry(.42, .5, 40).rotateX(-Math.PI / 2), list = [], group = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const a = (i + .5) / n * 6.283 + rr(-.18, .18), r = shoreR(a) - rr(4, 9), x = Math.cos(a) * r, z = Math.sin(a) * r, s = new THREE.Group();
    const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: ['#ffc3ad', '#ffe3cf', '#ffb0c0', '#fff1e0'][i % 4], roughness: .3, iridescence: .6, clearcoat: .5, side: THREE.DoubleSide })); m.castShadow = true;
    const h = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: .7, depthWrite: false })); h.position.y = .05;
    s.add(m, h); s.position.set(x, height(x, z) + .06, z); s.rotation.y = rr(0, 6); s.userData = { shell: m, halo: h, taken: false }; group.add(s); list.push(s);
  }
  return { group, list };
}

export function makeIslets() {
  const g = new THREE.Group(); for (const [a, d, w, h] of [[.9, 1150, 210, 62], [1.12, 1300, 120, 34], [3.4, 1000, 260, 84], [4.9, 1250, 170, 48]]) {
    const P = [], I = [], N = 60; for (let i = 0; i <= N; i++) { const t = i / N, x = (t - .5) * w * 2, y = h * Math.pow(Math.sin(t * Math.PI), 1.4) * (.55 + .6 * fbm(t * 6 + a * 9, a)) + (t > .04 && t < .96 ? 5 * noise(t * 90, a) + 4 : 0); P.push(x, -4, 0, x, y, 0); if (i < N) { const q = i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setIndex(I); const m = new THREE.Mesh(b, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...sky, uH: { value: h } }, vertexShader: 'varying float vY;varying vec3 vW;void main(){vY=position.y;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying float vY;varying vec3 vW;uniform float uH;${GLSL_SKY} void main(){vec3 c=mix(vec3(.07,.16,.15),vec3(.10,.22,.13),clamp(vY/uH,0.,1.));vec3 d=normalize(vW-cameraPosition);c=mix(c*(.4*uAmb+uSunC*.6),skyCol(vec3(d.x,.02,d.z)),.66-.10*clamp(vY/uH,0.,1.));c=fogMix(c,length(vW-cameraPosition)*.35);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); m.lookAt(0, 0, 0); g.add(m); } return g;
}
