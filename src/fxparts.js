// Everything small that flies: drops, spray, dust, clods, sparks, leaves. The graphics card moves them: a particle is written once, when it is born, and its whole flight follows from
// that (start, speed, weight, how much the air holds it back). So a thousand of them cost the game nothing per frame, and all kinds together are one draw call.
import * as THREE from 'three';
import { sky } from './island.js';
import { wind } from './world.js';
/** kinds: a glow (sparks, fireflies), a drop drawn out along its flight, a billow of dust or smoke, a lump of earth or a chip, a leaf, spray as fine as smoke, a wisp of sand that runs along the ground */
export const GLOW = 0, DROP = 1, PUFF = 2, LUMP = 3, LEAF = 4, SPRAY = 5, STREAM = 6;
const S = 20, R = Math.random, r_ = () => Math.random() - .5;
/** a billow: which way its surface looks (r, g), how thick it is (b), and where it tears first (a) */
const billow = () => {
  const N = 128, h = new Float32Array(N * N), o = new Uint8Array(N * N * 4); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const L = Float32Array.from({ length: 1024 }, r), vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const q = (a, b) => L[((b & 31) << 5) + (a & 31)]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
  for (let k = 0; k < 60; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * 36, rad = 7 + r() * 17 * (1 - d / 60), X = 64 + Math.cos(a) * d, Y = 64 + Math.sin(a) * d; for (let y = Math.max(0, Y - rad | 0); y < Math.min(N, Y + rad + 1); y++) for (let x = Math.max(0, X - rad | 0); x < Math.min(N, X + rad + 1); x++) { const q = 1 - ((x - X) ** 2 + (y - Y) ** 2) / (rad * rad); if (q > 0) { const z = Math.sqrt(q) * rad * (.6 + .4 * (1 - d / 40)); h[y * N + x] += z * (1 - h[y * N + x] / 70); } } }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, H = (a, b) => h[Math.min(N - 1, Math.max(0, y + b)) * N + Math.min(N - 1, Math.max(0, x + a))], n = vn(x * .11, y * .11) * .5 + vn(x * .26 + 9, y * .26) * .3 + vn(x * .55, y * .55 + 5) * .2; o[i * 4] = 128 + Math.max(-127, Math.min(127, (H(-2, 0) - H(2, 0)) * 9)); o[i * 4 + 1] = 128 + Math.max(-127, Math.min(127, (H(0, -2) - H(0, 2)) * 9)); o[i * 4 + 2] = Math.min(255, h[i] * 4.6 * (.40 + 1.1 * n) * Math.max(0, 1 - ((x - 64) ** 2 + (y - 64) ** 2) / 4000)); o[i * 4 + 3] = 255 * n; }
  const t = new THREE.DataTexture(o, N, N); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
};
export const fxTex = () => fxTex.t ??= billow();
/** how sun and sky light water that hangs in the air: it shines when the sun is behind it. glow of plankton on dark nights (uPlank) */
export const GLSL_SPRAY = /* glsl */`uniform vec3 uSun,uSunC,uHor,uTop;uniform float uAmb,uNight,uPlank;
vec3 sprayLit(vec3 toEye,float thick){float b=max(dot(-toEye,uSun),0.);b*=b;return (uHor*.55+vec3(.20,.22,.23))*(.25+.75*uAmb)*(1.-.45*uNight)+uSunC*(.30+.30*thick+1.25*b*b*(1.-.4*thick));}`;
export const PREMUL = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation };
export class Particles {
  constructor(n = 2000) {
    this.n = n; this.i = 0; this.d = new Float32Array(n * S); this.end = 0; this.r0 = { start: 0, count: 0 }; this.r1 = { start: 0, count: 0 };
    const g = new THREE.InstancedBufferGeometry(), B = this.buf = new THREE.InstancedInterleavedBuffer(this.d, S, 1).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); 'abcef'.split('').forEach((k, i) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(B, 4, i * 4))); g.instanceCount = n;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PREMUL, side: THREE.DoubleSide, uniforms: { ...sky, uWind: wind.uWind, uPuff: { value: fxTex() } }, vertexShader: /* glsl */`attribute vec4 a,b,c,e,f;uniform float uTime;uniform vec3 uWind;uniform vec4 uPx,uLamp;varying vec2 q,vR;varying vec4 vC;varying vec4 vK;varying vec3 vE;varying float vG;
      void main(){float t=uTime-a.w,u=t/max(b.w,1e-4);if(t<0.||u>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
        float kind=f.x,k=max(f.z,.02),dk=exp(-k*t),ex=(1.-dk)/k;vec2 w=uWind.xz*f.w;vec3 p=vec3(a.x+w.x*t+(b.x-w.x)*ex,a.y+b.y*t-.5*e.z*t*t,a.z+w.y*t+(b.z-w.y)*ex),v=vec3(w.x+(b.x-w.x)*dk,b.y-e.z*t,w.y+(b.z-w.y)*dk);
        vec4 m=viewMatrix*vec4(p,1.);float z=max(.05,-m.z),s=max(0.,e.x+e.y*t)*.8,al=c.a*min(1.,1.6*(1.-u)),pxr=projectionMatrix[1][1]*.5/(z*uPx.y);vec2 o=position.xy;float an=f.y*6.283;q=o;vR=vec2(1.,0.);
        if(kind<1.5){vec3 mv=mat3(viewMatrix)*v;vec2 d=mv.xy+m.xy/z*mv.z;float l=length(d),r=max(s,.62/pxr);al*=s/r;d=l>.01?d/l:vec2(1.,0.);float len=r+l*(kind>.5?.011:.006);o=d*o.x*len+vec2(-d.y,d.x)*o.y*r;vR.x=r/len;}
        else if(kind>5.5){vec3 mv=mat3(viewMatrix)*v;vec2 d=mv.xy+m.xy/z*mv.z;d/=max(length(d),.01);vR=d;o=d*o.x*s*3.6+vec2(-d.y,d.x)*o.y*s*.55;al*=smoothstep(.7,3.,z);}
        else{if(kind>3.5&&kind<4.5){an+=t*(2.5+f.y*4.);o.y*=.25+.75*abs(sin(t*(3.+f.y*5.)+an));}else if(kind>2.5&&kind<3.5)an+=t*(f.y-.5)*24.;else an+=t*(f.y-.5)*.7;vR=vec2(cos(an),sin(an));o=vec2(o.x*vR.x-o.y*vR.y,o.x*vR.y+o.y*vR.x)*s;if(kind<2.5||kind>4.5)al*=smoothstep(.6,1.7+s*.8,z);}
        vG=(p.y+viewMatrix[0][1]*o.x+viewMatrix[1][1]*o.y-e.w)/max(.06,s*.55);
        m.xy+=o;vC=vec4(c.rgb,al);vK=vec4(kind,u,f.y,uLamp.w/(1.+1.1*dot(uLamp.xyz-p,uLamp.xyz-p)));vE=normalize(cameraPosition-p);gl_Position=projectionMatrix*m;}`, fragmentShader: /* glsl */`uniform sampler2D uPuff;varying vec2 q,vR;varying vec4 vC;varying vec4 vK;varying vec3 vE;varying float vG;${GLSL_SPRAY}
      void main(){float a,add=0.,d=length(q),kind=vK.x;vec3 c=vC.rgb;
        if(kind<.5){a=smoothstep(1.,.15,d);add=c.r>1.5||c.g>1.5?.75:0.;c*=.40+.42*smoothstep(.7,.0,d);if(add<.1)c*=1.5*uHor*.62+uSunC*.5;}
        else if(kind<1.5){float x=max(0.,abs(q.x)-1.+vR.x)/vR.x;a=smoothstep(1.,.35,length(vec2(x,q.y)));c*=sprayLit(vE,.1)*(.75+.7*smoothstep(.6,.0,length(vec2(x,q.y+.25))));c+=vec3(.02,.38,.44)*uPlank*(1.-vK.y);}
        else if(kind>2.5&&kind<3.5){float w=atan(q.y,q.x);a=smoothstep(1.,.86,d*(1.18+.22*sin(w*3.+vK.z*40.)+.12*sin(w*7.+vK.z*90.)));vec2 n=vec2(q.x*vR.x-q.y*vR.y,q.x*vR.y+q.y*vR.x);vec3 l=mat3(viewMatrix)*uSun;c*=vec3(uAmb)*(uHor*.55+.18)*(.8+.35*n.y)+uSunC*(.12+.62*max(0.,dot(normalize(vec3(n,.55)),l)));}
        else if(kind>3.5&&kind<4.5){float w=.62*(1.-q.x*q.x)*(1.-.25*q.x);a=smoothstep(0.,.10,w-abs(q.y));c*=(.8+.4*smoothstep(.0,.09,abs(q.y)))*(uHor*.55*uAmb+uSunC*(.42+.5*max(0.,dot(-vE,uSun))));}
        else{vec4 k=texture2D(uPuff,q*.5+.5);float u=vK.y;float sf=.50+.55*smoothstep(.34,.08,vC.a);a=smoothstep(u*.55,u*.55+sf,k.b*(.72+.56*k.a))*smoothstep(1.,kind>5.5?.1:.7,d)*(kind>5.5?1.:smoothstep(.0,1.,vG));vec2 n=k.rg*2.-1.;n=vec2(n.x*vR.x-n.y*vR.y,n.x*vR.y+n.y*vR.x);vec3 l=mat3(viewMatrix)*uSun;float lam=dot(n,l.xy)+l.z*.35,b=max(dot(-vE,uSun),0.);b*=b*b;
          if(c.r>1.5){add=.5;}else if(kind>4.5&&kind<5.5)c*=sprayLit(vE,.35)*(.86+.22*lam);else{vec3 sk=mix(vec3(dot(uHor,vec3(.3,.5,.2))),uHor,.30)*mix(uAmb,1.,.5);c*=sk*(.66+.20*n.y)*(1.-.35*uNight)+uSunC*(.48+.42*lam+.60*b);}if(c.r<1.5)c+=vC.rgb*vec3(1.5,.52,.13)*vK.w*(.6-.4*n.y)*(kind>4.5?.35:1.5);}
        if(kind>.5&&(kind<1.5||kind>2.5)&&kind<4.5)c+=vC.rgb*vec3(1.4,.55,.16)*vK.w*.8;a*=vC.a;if(a<.004)discard;gl_FragColor=vec4(c*a,a*(1.-add));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; this.points = new THREE.Group(); this.points.add(this.mesh); this.mesh.visible = false;
  }
  /** one particle. kind, ground (it fades towards that height instead of being cut off by it), drag (how soon the air stops it) and wind (how far it goes along) may be left out */
  emit(x, y, z, vx, vy, vz, size, life, col, alpha, grav, grow = 0, kind = col[0] > 1.5 || col[1] > 1.5 ? GLOW : size > .095 ? PUFF : LUMP, ground = -99, drag = grav < 1 ? .9 : .25, blow = grav < 1 ? 1.5 : .3) {
    const i = this.i = (this.i + 1) % this.n, d = this.d, t = sky.uTime.value; let o = i * S; d[o++] = x; d[o++] = y; d[o++] = z; d[o++] = t; d[o++] = vx; d[o++] = vy; d[o++] = vz; d[o++] = life; d[o++] = col[0]; d[o++] = col[1]; d[o++] = col[2]; d[o++] = alpha; d[o++] = size; d[o++] = grow; d[o++] = grav; d[o++] = ground; d[o++] = kind; d[o++] = R(); d[o++] = drag; d[o] = blow; if (t + life > this.end) this.end = t + life;
    // only what is new goes to the graphics card: one stretch, or two when the list starts again from the top
    const L = this.buf.updateRanges, A = this.r0, C = this.r1; if (!L.length) { A.start = i * S; A.count = S; L.push(A); } else if (i) { const Q = L[L.length - 1]; Q.count = Math.min(this.d.length - Q.start, Q.count + S); } else if (L.length < 2) { C.start = 0; C.count = S; L.push(C); } else { A.start = 0; A.count = this.d.length; L.length = 1; } this.buf.version++;
  }
  drop(x, y, z, vx, vy, vz, size = .012, life = .8, alpha = .9) { this.emit(x, y, z, vx, vy, vz, size, life, WHITE, alpha, 9.8, 0, DROP); }
  /** sand: grains and small clods thrown back, and what stays in the air for a moment */
  sand(x, y, z, d, v) { for (let i = 0; i < 7 + v * 1.5; i++) { const s = R() ** 2, k = .85 + R() * .3; SANDY[0] = .66 * k; SANDY[1] = .52 * k; SANDY[2] = .345 * k; this.emit(x + r_() * .15, y + .03, z + r_() * .15, -d.x * v * (.04 + R() * .20) + r_() * 1.5, .7 + R() * v * .27, -d.z * v * (.04 + R() * .20) + r_() * 1.5, .008 + s * .034, .7, SANDY, 1, 9.8, 0, LUMP); } if (v > 3 && sky.uWet.value < .3) for (let i = 0; i < (v > 6 ? 2 : 1); i++) this.emit(x + r_() * .2, y + .06, z + r_() * .2, -d.x * v * .06 + r_() * .6, .35 + R() * .3, -d.z * v * .06 + r_() * .6, .13, .9 + R() * .5, SANDY_AIR, .14 + Math.min(.30, v * .030), .35, .62, PUFF, y - .02); }
  /** turf: torn grass and dark clods, thrown back and up */
  turf(x, y, z, d, v) { const n = 6 + v * 1.1; if (sky.uWet.value > .35) for (let i = 0; i < n * 1.3; i++) { const a = R() * 6.283, o = .4 + R() * (.5 + v * .12); MUD[0] = .62 + R() * .2; MUD[1] = MUD[0] * .93; MUD[2] = MUD[0] * .82; this.emit(x + Math.cos(a) * .08, y + .03, z + Math.sin(a) * .08, Math.cos(a) * o + d.x * v * R() * .25, .7 + R() * (.8 + v * .2), Math.sin(a) * o + d.z * v * R() * .25, .006 + R() ** 2 * .014, .6, MUD, .85, 9.8, 0, DROP); } /* wet ground splashes */ for (let i = 0; i < n; i++) { const g = R() < .42, k = .7 + R() * .6, s = R(); if (g) { EARTH[0] = .26 * k; EARTH[1] = .33 * k; EARTH[2] = .09 * k; } else { EARTH[0] = .16 * k; EARTH[1] = .105 * k; EARTH[2] = .06 * k; } this.emit(x + r_() * .16, y + .05, z + r_() * .16, -d.x * v * (.05 + R() * .20) + r_() * 1.3, 1.1 + R() * v * .32, -d.z * v * (.05 + R() * .20) + r_() * 1.3, g ? .030 + s * .03 : .014 + s * s * .046, .85, EARTH, 1, 9.8, 0, g ? LEAF : LUMP, -99, g ? 1.2 : .2, g ? .8 : .1); } }
  /** dry ground: a cloud that hangs in the air behind the horse and drifts off with the wind */
  dust(x, y, z, d, v) { for (let i = 0; i < (v > 7 ? 5 : v > 3.5 ? 3 : 1); i++) { const k = .9 + R() * .2; DUSTY[0] = .92 * k; DUSTY[1] = .74 * k; DUSTY[2] = .50 * k; this.emit(x + r_() * .3, y + .10, z + r_() * .3, d.x * v * (R() * .34 - .12) + r_() * 1.3, .30 + R() * .9, d.z * v * (R() * .34 - .12) + r_() * 1.3, .16 + R() * .12, 1.4 + R() * 1.9, DUSTY, Math.min(.66, .14 + v * .052), .10, .60 + v * .095, PUFF, y - .02, 1.3, .8); } if (v > 4) for (let i = 0; i < 4; i++) { const k = .8 + R() * .4; EARTH[0] = .50 * k; EARTH[1] = .39 * k; EARTH[2] = .26 * k; this.emit(x + r_() * .1, y + .03, z + r_() * .1, -d.x * v * R() * .22 + r_() * 1.4, .8 + R() * v * .25, -d.z * v * R() * .22 + r_() * 1.4, .009 + R() ** 3 * .030, .7, EARTH, 1, 9.8, 0, LUMP); } }
  drift(x, y, z, w) { this.emit(x, y + .04, z, w.x * 3.4, .04, w.z * 3.4, .16, 1.3, SANDY_AIR, .13, 0, .35, PUFF, y - .03, .3, 3.2); }
  update() { this.mesh.visible = sky.uTime.value < this.end; }
}
const WHITE = [1, 1, 1], MUD = [.7, .65, .55], SANDY = [.66, .52, .345], SANDY_AIR = [.86, .74, .555], EARTH = [.2, .13, .07], DUSTY = [.8, .67, .5];
