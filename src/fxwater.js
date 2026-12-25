// Water that is thrown: sheets that a hoof or a stone tears out of the surface, drops, mist, rings, and the wake behind whoever swims.
// A sheet is not a picture that grows. Every point of it is a bit of water that left the surface at its own moment and flies by itself; the graphics card adds that up, so a fan opens,
// tears into threads and falls back like the real thing, for the price of one row of numbers when it starts.
import * as THREE from 'three';
import { sky, GLSL_WAVES, height, offshore, waterY, shoreR, wavePhase, fresh, POND_Y } from './island.js';
import { bake } from './bake.js';
import { Particles, GLSL_SPRAY, PREMUL, DROP, SPRAY, LUMP } from './fxparts.js';
const R = Math.random, r_ = () => Math.random() - .5, S = 16, WHITE = [1, 1, 1], PI2 = Math.PI * 2;
/** the level of the water under a point, for anything that lies on it: the sea with all its waves, or a pond */
const GLSL_LEVEL = GLSL_WAVES + `float levelAt(vec2 p,float flat_){return flat_>-50.?flat_:seaY(p,uTime);}`;
/** drawn where it is, but measured a hand's breadth nearer to the eye: the sea is made of flat pieces, and what lies on it would dip in and out of them in stripes */
export const GLSL_ON = `vec4 onWater(vec3 p,float by){vec4 a=projectionMatrix*viewMatrix*vec4(p,1.);vec3 e=cameraPosition-p;float l=length(e);vec4 b=projectionMatrix*viewMatrix*vec4(p+e/l*min(l*.5,by+.014*l),1.);a.z=b.z/b.w*a.w;return a;}`;
class Sheets {
  constructor(n = 64) {
    this.n = n; this.i = 0; this.end = 0; const U = 20, V_ = 5, P = [], I = []; for (let j = 0; j <= V_; j++) for (let i = 0; i <= U; i++) P.push(i / U * 2 - 1, j / V_, 0); for (let j = 0; j < V_; j++) for (let i = 0; i < U; i++) { const o = j * (U + 1) + i; I.push(o, o + 1, o + U + 1, o + 1, o + U + 2, o + U + 1); }
    const g = new THREE.InstancedBufferGeometry(), B = this.buf = new THREE.InstancedInterleavedBuffer(this.d = new Float32Array(n * S), S, 1).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); 'abce'.split('').forEach((k, i) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(B, 4, i * 4))); g.instanceCount = n;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PREMUL, side: THREE.DoubleSide, uniforms: { ...sky }, vertexShader: /* glsl */`attribute vec4 a,b,c,e;uniform float uTime;varying vec4 vK;varying vec3 vE;varying vec2 vU;
      void main(){float t=uTime-a.w;if(t<0.||t>e.w||e.w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
        float s=(1.-position.y)*min(t,c.y),age=t-s,late=s/c.y,an=position.x*c.x*.5,sd=c.w*40.,round_=step(6.2,c.x);
        float fin=.5+.26*sin(3.*an+sd)+.20*sin(7.*an+sd*2.3)+.12*sin(12.*an-sd*1.7),end_=mix(1.-.62*position.x*position.x,1.,round_);
        float up=b.z*(1.-.60*late)*(.50+.62*fin)*end_,go=b.w*(1.-.30*late)*(.72+.5*fin);vec2 d=vec2(b.x*cos(an)-b.y*sin(an),b.x*sin(an)+b.y*cos(an));
        float air=1./(1.+age*.55);vec3 p=vec3(a.x,a.y+up*age-4.9*age*age,a.z);p.xz+=e.xy*s+d*(c.z+go*age*air);float under=1.-mix(1.,smoothstep(-.03,.07,p.y-a.y),smoothstep(.05,.20,age));p.y=max(p.y,a.y-.01);
        vec3 to=cameraPosition-p;float z=length(to);vE=to/z;vK=vec4(t/e.w,age,e.z*(1.-under)*smoothstep(1.4,4.2,z)*mix(smoothstep(1.,.70,abs(position.x)),1.,round_),end_*fin);vU=vec2(an*(.6+.8*c.z)+c.w*7.,s/c.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: /* glsl */`varying vec4 vK;varying vec3 vE;varying vec2 vU;uniform sampler2D uAirN;${GLSL_SPRAY}
      void main(){float k=vK.x;vec4 n1=texture2D(uAirN,vec2(vU.x*.30,vU.y*.055+vU.x*.02-k*.03)),n2=texture2D(uAirN,vec2(vU.x*.71+.3,vU.y*.17-k*.05));
        // threads along the flight, holes that open, then only drops
        float n=n1.a*.46+n2.a*.34+n2.b*.10+texture2D(uAirN,vec2(vU.x*1.9+.7,vU.y*.42-k*.1)).a*.10,top=1.-vU.y,cut=.10+.95*k*(.45+.55*k)+(.10+.18*k)*top*top+.08*(1.-vK.w),a=smoothstep(cut,cut+.15,n),thick=smoothstep(cut+.06,cut+.42,n);
        a*=(.34+.66*thick)*vK.z*smoothstep(1.,.72,k)*smoothstep(0.,.05,vK.y+.02);if(a<.006)discard;
        vec3 c=sprayLit(vE,thick)*(.62+.52*thick);c+=uSunC*smoothstep(.70,.86,n2.a)*(1.-k)*.9;c+=vec3(.01,.26,.30)*uPlank*(1.-k);
        gl_FragColor=vec4(c*a,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.visible = false;
  }
  /** x, y, z: where it leaves the water. dx, dz: which way the middle of the fan goes; arc: how wide it is (a full turn is a crown); up, out: speeds; T: how long water keeps coming; vx, vz: how fast that place itself moves */
  add(x, y, z, dx, dz, arc, up, out, T, r0, life, alpha, vx = 0, vz = 0, wait = 0) { if (this.i + 1 >= this.n) this.top = this.n; const i = this.i = (this.i + 1) % this.n, d = this.d, t = sky.uTime.value + wait; let o = i * S; d[o++] = x; d[o++] = y; d[o++] = z; d[o++] = t; d[o++] = dx; d[o++] = dz; d[o++] = up; d[o++] = out; d[o++] = arc; d[o++] = T; d[o++] = r0; d[o++] = R(); d[o++] = vx; d[o++] = vz; d[o++] = alpha; d[o] = life; if (t + life > this.end) this.end = t + life; this.buf.needsUpdate = true; }
  update() { const on = this.mesh.visible = sky.uTime.value < this.end; if (!on) { this.i = -1; this.top = 0; } else this.mesh.geometry.instanceCount = this.top = Math.max(this.top || 0, this.i + 1); }
}
/** the wake: a ribbon along the way she came, its foam and the two waves that spread from the chest */
class Wake {
  constructor(n = 34) {
    this.n = n; this.h = 0; this.pts = Array.from({ length: n }, () => new THREE.Vector4(0, 0, -99, 0)); const P = [], I = [], A = 12; for (let i = 0; i < n; i++) for (let j = 0; j <= A; j++) P.push(i, j / A * 2 - 1, 0); for (let i = 0; i < n - 1; i++) for (let j = 0; j < A; j++) { const o = i * (A + 1) + j; I.push(o, o + 1, o + A + 1, o + 1, o + A + 2, o + A + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); this.u = { ...sky, uP: { value: this.pts }, uH: { value: 0 }, uFlat: { value: -99 }, uMat: { value: null } };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PREMUL, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -60, uniforms: this.u, vertexShader: /* glsl */`uniform vec4 uP[${n}];uniform float uTime,uH,uFlat;varying vec4 vK;varying vec3 vP;varying vec2 vS;${GLSL_LEVEL}${GLSL_ON}
      vec4 at(float i){return uP[int(mod(uH-clamp(i,0.,${(n - 1).toFixed(1)})+${(n * 2).toFixed(1)},${n.toFixed(1)})+.5)];}
      void main(){float i=position.x;vec4 c=at(i),p=at(i-1.),q=at(i+1.);vec2 d=p.xy-q.xy;float l=length(d);d=l>.001?d/l:vec2(0.,1.);if(l>14.)c.w=0.;float age=uTime-c.z,W=.42+min(age,5.)*.62;vec2 w=c.xy+vec2(-d.y,d.x)*position.y*(W+.5);
        vK=vec4(position.y*(W+.5),W,age,c.w);vS=vec2(-d.y,d.x);vP=vec3(w.x,levelAt(w,uFlat)+.035,w.y);if(c.z<-50.||c.w<=0.)vP.y=-99.;gl_Position=onWater(vP,uFlat>-50.?.18:mix(.16+.36*min(1.,fract(c.w)*2.),.66,smoothstep(.1,.8,age)));}`,
      fragmentShader: /* glsl */`varying vec4 vK;varying vec3 vP;varying vec2 vS;uniform sampler2DArray uMat;uniform float uTime;${GLSL_SPRAY}
      void main(){float age=vK.z,arms=fract(vK.w)*1.02,run=floor(vK.w)*.01,x=abs(vK.x),W=vK.y;vec3 toEye=normalize(cameraPosition-vP);
        vec4 t1=texture(uMat,vec3(vP.xz*.34,7.)),t2=texture(uMat,vec3(vP.zx*.81+.3,7.));float lace=t1.r*.55+t2.r*.45+(t2.g-.5)*.2;
        // foam: thick where the legs stirred the water, thinner and wider with time; and a line along the crest of the spreading wave
        float ed=x+(t2.a-.5)*.55+(t1.b-.5)*.5,cov=run*exp(-age*.80)*smoothstep(.46+age*.26,-.12,ed)*1.08+arms*arms*exp(-age*1.3)*exp(-pow((x-W)/(.10+.06*age),2.))*.95;float fo=smoothstep(1.03-cov,1.30-cov,lace)*smoothstep(.03,.2,cov)*smoothstep(0.,.10,age+.04);
        // the two waves, and small ones between them: one side of a crest shows the bright sky, the other the dark water
        x+=(t1.b-.5)*(.10+.16*age);float k=arms*exp(-age*(1.35-.85*arms))*1.7*smoothstep(0.,.35,age),s=0.;{float e=(x-W)/(.16+.07*age);s+=-e*exp(-e*e)*1.5;float r=(x-W*.62)/(.13+.05*age);s+=-r*exp(-r*r)*.8;float m=x*7.-age*5.;s+=sin(m)*.22*smoothstep(W,W*.3,x);}s*=k*sign(vK.x)*(.62+.38*sin(dot(vP.xz,vec2(vS.y,-vS.x))*3.1+x*2.6+t1.a*3.)); /* short crests side by side, not one ruled line */
        vec3 n=normalize(vec3(vS.x*s*.6,1.,vS.y*s*.6));float tilt=dot(n.xz,toEye.xz)-.8*dot(n.xz,uSun.xz),sun=pow(max(dot(reflect(-toEye,n),uSun),0.),60.)*k;
        tilt*=.75+.5*t1.b;float da=clamp(tilt*1.1,0.,.36),li=clamp(-tilt*1.1,0.,.36);vec3 c=uHor*(.55+.45*uAmb)*li;float a=max(da,li*.6);
        vec3 foam=mix(uHor*.5,(uSunC*.42+.62)*uAmb*vec3(1.),.75)*(.78+.34*lace);c=mix(c,foam,fo);a=mix(a,1.,fo*.92);c*=mix(1.,.92,fo);c+=uSunC*sun*.7;c+=vec3(.006,.20,.23)*uPlank*(run*exp(-age*1.1)*smoothstep(.55+age*.2,.0,ed)*(.25+.9*fo)+arms*exp(-age*1.3)*exp(-pow((x-W)/.14,2.))*.5)*(.2+t2.r*t2.r*1.3);
        if(a+c.b<.006)discard;gl_FragColor=vec4(c,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; this.mesh.visible = false; this.live = 0;
  }
  /** she is here now, stirring the water this much (run), pushing a wave this high (arms); flat: the level of a pond, or -99 at sea */
  step(x, z, run, arms, flat, gap) {
    const t = sky.uTime.value, P = this.pts, n = this.n, w = run + arms > .02 ? Math.round(Math.min(.99, run) * 100) + Math.min(.97, arms) * .98 : 0; if (w > 0) this.live = t + 5; this.mesh.visible = t < this.live; if (!this.mesh.visible) return; this.u.uFlat.value = flat;
    const last = P[(this.h - 1 + n) % n]; if (Math.hypot(x - last.x, z - last.y) > gap || t - last.z > .5) { this.h = (this.h + 1) % n; this.u.uH.value = this.h; } P[this.h].set(x, z, t, w);
  }
}
/** what flies and what the water does. The old names (splash, burst) are what the rest of the game calls */
export class Fx extends Particles {
  constructor() {
    super(); this.sheets = new Sheets(); this.wake = new Wake(); this.points.add(this.wake.mesh, this.sheets.mesh); this.soaked = 0; this.bowT = 0;
  }
  /** a hoof or a boot in water. d: which way it goes (nothing for something that drops straight in), v: how fast, k: how deep it bites, 0..1 */
  splash(x, y, z, d, v, k) {
    const l = Math.hypot(d.x, d.z); if (l < .5) return this.crown(x, y, z, .35 + v * .22 * (.5 + k), k); const dx = d.x / l, dz = d.z / l;
    if (v < 2.6) { this.sheets.add(x, y, z, dx, dz, 4.2, .75 + v * .30, .45 + v * .18, .07, .05, .5, .55, dx * v * .2, dz * v * .2); for (let i = 0; i < 4 + v * 2; i++) { const a = R() * PI2, o = .3 + R() * .5; this.drop(x + Math.cos(a) * .06, y + .02, z + Math.sin(a) * .06, Math.cos(a) * o + dx * v * .3, .8 + R() * (.8 + v * .4), Math.sin(a) * o + dz * v * .3, .006 + R() ** 2 * .012, .6); } return; }
    // trot and faster: a fan to either side, and at a gallop one more thrown ahead
    const fast = Math.min(1, (v - 2.6) / 8), up = (1.7 + v * .29) * (.55 + .45 * k), out = 1.1 + v * .20, c = Math.cos(1.15 - .25 * fast), s = Math.sin(1.15 - .25 * fast);
    for (const q of [-1, 1]) this.sheets.add(x, y, z, dx * c - dz * s * q, dx * s * q + dz * c, 1.9, up * (.72 + R() * .56), out * (.8 + R() * .5), .11 + .06 * fast, .08, .66 + fast * .30, .78 + .2 * fast, dx * v * .30, dz * v * .30); if (v > 6.5 && R() < .7) this.sheets.add(x, y, z, dx, dz, 1.5, up * (.55 + R() * .5), out * 1.5, .10, .08, .7, .7, dx * v * .35, dz * v * .35);
    const n = 9 + v * 2.2; for (let i = 0; i < n; i++) { const a = R() * PI2, o = (.4 + R() * 1.1) * (.7 + v * .13), f = R() < .5 ? v * (.25 + R() * .45) : v * .1; this.drop(x + Math.cos(a) * .1, y + .03, z + Math.sin(a) * .1, dx * f + Math.cos(a) * o, up * (.45 + R() * 1.0), dz * f + Math.sin(a) * o, .006 + R() ** 3 * .020, .55 + R() * .55); }
    if (v > 5) this.emit(x + r_() * .3, y + .14, z + r_() * .3, dx * v * .22 + r_() * .8, .7 + R() * .6, dz * v * .22 + r_() * .8, .20, .75 + R() * .4, WHITE, .15 + fast * .13, .9, 1.05, SPRAY, y, 1.6, .9);
  }
  /** something falls in: a crown, and a moment later the column that shoots up in its middle. s: how hard, 1 is a coconut from a palm */
  crown(x, y, z, s = 1, k = 1) {
    s = Math.min(3.2, s); const up = 1.15 + 1.55 * s; this.sheets.add(x, y, z, 1, 0, 6.2832, up, .42 + .52 * s, .06 + .05 * s, .05 + .07 * s, .42 + .30 * s, .85); if (s > .7) { this.sheets.add(x, y, z, 1, 0, 6.2832, up * .6, .9 + .9 * s, .05, .10 + .08 * s, .40 + .2 * s, .6); this.sheets.add(x, y, z, 1, 0, 6.2832, 1.7 + 1.45 * s, .10 + .07 * s, .16 + .05 * s, .015, .55 + .28 * s, .9, 0, 0, .16 + .07 * s); }
    for (let i = 0; i < 6 + s * 16; i++) { const a = R() * PI2, o = (.35 + R() * .75) * (.5 + .8 * s); this.drop(x + Math.cos(a) * .06 * s, y + .04, z + Math.sin(a) * .06 * s, Math.cos(a) * o, up * (.6 + R() * .75), Math.sin(a) * o, .006 + R() ** 3 * .018, .5 + s * .25 + R() * .3); } if (s > 1.2) for (let i = 0; i < 3; i++) this.emit(x + r_() * .4, y + .2, z + r_() * .4, r_() * 1.4, 1 + R(), r_() * 1.4, .25, 1 + R() * .5, WHITE, .14, 1.2, 1, SPRAY, y, 1.2, .9);
  }
  /** a wave against a rock, or a horse landing in deep water: x, z outwards (or nowhere), s from 1 to 4 */
  burstUp(x, y, z, dx, dz, s, n = 3) {
    for (let i = 0; i < n + 2; i++) { const a = r_() * 1.5, c = Math.cos(a), q = Math.sin(a); this.sheets.add(x + r_() * s * .5, y - .05, z + r_() * s * .5, dx * c - dz * q, dx * q + dz * c, 1.7 + R() * 1.2, (2.4 + 2.0 * s) * (.6 + R() * .6), (.5 + .6 * s) * (.6 + R() * .8), .14 + .11 * s, .15 + .22 * s, .9 + .32 * s, .9, 0, 0, R() * .22); }
    for (let i = 0; i < 16 * s; i++) { const a = R() * PI2, o = R() * (.6 + .55 * s); this.drop(x + r_() * s * .5, y + .1, z + r_() * s * .5, dx * s * .5 * R() + Math.cos(a) * o, (2.2 + 2.1 * s) * (.4 + R() * .75), dz * s * .5 * R() + Math.sin(a) * o, .011 + R() ** 3 * .032, 1.0 + .32 * s); } for (let i = 0; i < 1 + 1.8 * s; i++) this.emit(x + r_() * s * .7, y + .3, z + r_() * s * .7, dx * s * .5 + r_() * 1.4, (1.2 + 1.65 * s) * (.45 + R() * .65), dz * s * .5 + r_() * 1.4, .22 + .20 * s, 1.2 + R() * .8 + .30 * s, WHITE, .26 + .05 * s, 2.9, .6 + .36 * s, SPRAY, y - .2, .8, 1.1);
  }
  burst(x, y, z, n, gold) {
    if (gold) { for (let i = 0; i < n; i++) this.emit(x, y + .2, z, r_() * 2.4, 1 + R() * 2, r_() * 2.4, .03, 1, GOLD, 1, 3); return; }
    const w = offshore(x, z) > -13 ? waterY(x, z, sky.uTime.value) : fresh(x, z) < 1 ? POND_Y : -99; if (y - w < .35 && y - w > -.6) return n > 20 ? (this.crown(x, w, z, 2.2), this.burstUp(x, w, z, 0, 0, 1.6, 2)) : this.crown(x, w, z, .3 + n * .05); for (let i = 0; i < n; i++) this.emit(x + r_(), y, z + r_(), r_() * 4.5, 1.5 + R() * 3.2, r_() * 4.5, .02 + R() * .03, .8, WHITE, .8, 9);
  }
  /** once per step, for whoever the player is: the wake, the bow wave, and what drips off afterwards. M: horse or rider */
  wade(dt, M, ride, surf) {
    const p = M.pos, s = surf(p.x, p.z), d = Math.max(0, s.water - s.h), v = M.speed, sx = Math.sin(M.yaw), sz = Math.cos(M.yaw), pond = s.water === POND_Y, on = !M.air && d > .05, ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, f = ride ? .55 : .1, run = on ? ss(.05, .22, d) * ss(.5, ride ? 5 : 2.4, v) * (ride ? 1 : .6) : 0, arms = on ? ss(ride ? .35 : .3, ride ? .95 : .8, d) * Math.max(ss(.4, ride ? 5.2 : 2.6, v), pond ? 0 : .62 * (M.swim || 0) * ss(.5, 1.8, v)) * (ride ? 1 : .7) : 0;
    this.wake.u.uMat.value ??= bake().tiles; this.wake.step(p.x + sx * f, p.z + sz * f, run, arms, pond ? POND_Y : -99, Math.max(.34, v * .13));
    // the chest pushes water up in front of it: two low curls that never quite stop
    if (arms > .10 && (this.bowT -= dt) < 0) { this.bowT = .085; const w = ride ? .24 : .12, fw = ride ? .92 * (M.size || 1) : .16, y = s.water; for (const q of [-1, 1]) { const dx = sx * .55 + sz * q * .84, dz = sz * .55 - sx * q * .84; this.sheets.add(p.x + sx * fw + sz * q * w, y, p.z + sz * fw - sx * q * w, dx, dz, 1.9, (.55 + v * .30) * (.8 + R() * .5) * (.4 + .6 * arms), .45 + v * .16, .12, .10, .40 + v * .025, .30 + .42 * arms, sx * v * .8, sz * v * .8); } if (v > 1.5) for (let i = 0; i < 3; i++) { const q = r_() * 2; this.drop(p.x + sx * fw + sz * q * w, y + .05, p.z + sz * fw - sx * q * w, sx * v * .5 + sz * q * .9, .7 + R() * v * .35, sz * v * .5 - sx * q * .9, .006 + R() * .008, .5); } }
    if (!ride) { const up = M.aloft || 0; if (this.up > .12 && up < .05 && d > .10) this.crown(p.x, s.water, p.z, .8 + Math.min(1.2, d)); this.up = up; } /* a jump into the water */ if (d > .5) this.soaked = Math.max(this.soaked, Math.min(1, d)); else if (this.soaked > 0) { this.soaked = Math.max(0, this.soaked - dt / 9); if (R() < dt * 38 * this.soaked) { const l = ride ? r_() * 1.3 : r_() * .2, q = ride ? r_() * .5 : r_() * .3, h = ride ? .55 + R() * .5 : .35 + R() * .6; this.drop(p.x + sx * l + sz * q, p.y + h, p.z + sz * l - sx * q, sx * v * .8, -.2, sz * v * .8, .006 + R() * .004, Math.sqrt(h / 4.9) * .98, .8); } }
  }
  update() { super.update(); this.sheets.update(); }
}
const GOLD = [1.6, 1.35, .8];
