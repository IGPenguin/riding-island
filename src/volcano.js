// The volcano in the middle of the island. Quiet at first, a little angrier with every day that passes:
// steam, smoke, tremors, a red glow at night, ash, lava in the gullies, and in the end a real eruption. Then he sleeps again.
// He never harms anything she built. Flowers thrown into the crater calm him.
import * as THREE from 'three';
import { sky, height, CONE, LIFT, lavaAt, smooth as ss, GLSL_SKY } from './island.js';
import { Crater } from './crater.js';
import { wind } from './world.js';
/** days it takes him for one step of these. He is in no hurry */
const SLOW = 2, LEVEL = [0, .03, .10, .22, .34, .47, .60, .73, .86, .95, 1], rr = (a, b) => a + Math.random() * (b - a);
const { max } = Math;
export const MOODS = [[.08, 'asleep'], [.2, 'awake'], [.4, 'grumbling'], [.62, 'restless'], [.9, 'furious'], [9, 'erupting']];
const NEWS = [null, null, 'The volcano has a plume of smoke this morning.', null, 'The volcano grumbled in its sleep all night. So did the ground.', null, 'There was a red glow over the volcano last night.', 'Lava, high on the slopes. From here it is almost pretty.', null, 'Ash on my blanket. It is working itself up to something.', 'I do not think it will hold today.'];
export class Volcano {
  constructor() {
    this.group = new THREE.Group(); this.crater = new Crater(); this.group.add(this.crater.mesh); this.mood = 0; this.base = 1; this.soothe = 0; this.gave = 0; this.quake = 0; this.next = 30; this.blow = 0; this.top = CONE.H + 3; this.ash = 0; this.uWish = { value: new THREE.Vector4(1, 1, 1, 0) }; this.spark = 0;
    // smoke: soft puffs that rise, swell and lean with the wind
    const N = 54, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const sd = new Float32Array(N * 4); for (let i = 0; i < N; i++) sd.set([(i + Math.random() * .6) / N, Math.random(), Math.random(), Math.random()], i * 4); g.setAttribute('seed', new THREE.InstancedBufferAttribute(sd, 4)); g.instanceCount = N;
    this.smoke = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...sky, uWind: wind.uWind, uWish: this.uWish }, vertexShader: /* glsl */`attribute vec4 seed;uniform float uTime,uAnger;uniform vec3 uWind;varying vec2 q;varying vec3 vP;varying vec4 vS;varying float vL;
      void main(){float A=uAnger,l=fract(seed.x+uTime*(.016+.014*A)),rise=mix(26.,150.,smoothstep(.05,.9,A));vec3 c=vec3((seed.y-.5)*(9.+4.*A),${(49 + LIFT).toFixed(1)}+pow(l,.82)*rise,(seed.z-.5)*(9.+4.*A));vec2 w=normalize(uWind.xz)*(.6+length(uWind.xz)*.6);c.xz+=w*l*l*(34.+130.*A)+vec2(sin(seed.w*40.+l*5.),cos(seed.w*31.+l*4.))*l*(5.+11.*A);
      float s=mix(2.6,mix(9.,46.,A),pow(l,.7))*(.7+.6*seed.w);float an=seed.w*6.28+l*(seed.y-.5)*3.;vec2 k=vec2(position.x*cos(an)-position.y*sin(an),position.x*sin(an)+position.y*cos(an));vec4 m=viewMatrix*vec4(c,1.);float D=-m.z;m.xy+=k*s;q=position.xy;vP=c;vL=l;vS=vec4(seed.w,s,step(seed.y*.999,smoothstep(-.02,.45,A)*.9+.10),smoothstep(s*.4,s*2.2,D));gl_Position=projectionMatrix*m;}`,
      fragmentShader: /* glsl */`varying vec2 q;varying vec3 vP;varying vec4 vS;varying float vL;uniform float uTime,uAnger;uniform vec4 uWish;${GLSL_SKY}
      void main(){float d=length(q);if(d>1.)discard;float n=fbm2(q*1.7+vS.x*37.+uTime*.05),n2=fbm2(q*3.9+vS.x*11.-uTime*.07);float a=smoothstep(1.,.25,d+(n-.5)*.95)*(.55+.6*n2);a*=smoothstep(0.,.07,vL)*smoothstep(1.,.45,vL)*vS.z*vS.w*mix(.34,.80,uAnger);float nr=length(cameraPosition-vec3(0.,${(58 + LIFT).toFixed(1)},0.));a*=1.-.90*smoothstep(38.,20.,nr)*smoothstep(${(76 + LIFT).toFixed(1)},${(60 + LIFT).toFixed(1)},vP.y);
        vec3 lit=(vec3(uAmb)*.62+uSunC*.62);float sh=clamp(.55+(q.y*.45+(n-.5)*1.3),0.,1.);vec3 c=mix(vec3(.88,.87,.86),vec3(.17,.145,.135),smoothstep(.12,.75,uAnger))*lit*mix(.42,1.12,sh);c=mix(c,uWish.rgb*(lit*mix(.55,1.25,sh)+uNight*.16),uWish.a*(.55+.45*n2));c+=vec3(1.6,.36,.05)*smoothstep(.30,.0,vL)*uAnger*(.35+uNight*1.6)*(1.-sh*.6);c=fogMix(c,length(vP-cameraPosition)*.55);gl_FragColor=vec4(c,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); this.smoke.frustumCulled = false; this.smoke.renderOrder = 4; this.group.add(this.smoke);
    // glowing rock thrown from the crater
    const M = 260, p = new Float32Array(M * 3), e = new Float32Array(M * 4); for (let i = 0; i < e.length; i++) e[i] = Math.random(); const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('seed', new THREE.BufferAttribute(e, 4)); this.uBlow = { value: 0 };
    this.bombs = new THREE.Points(b, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...sky, uBlow: this.uBlow }, vertexShader: /* glsl */`attribute vec4 seed;uniform float uTime,uAnger,uBlow;varying float vH;void main(){float T=3.2+seed.x*2.2,u=uTime/T+seed.y*7.,l=fract(u)*T,k=floor(u);vec3 r=fract(sin(vec3(k*12.9+seed.z*78.,k*39.3+seed.w*41.,k*7.7+seed.x*93.))*43758.5);float a=r.x*6.283,pw=mix(9.,19.,uAnger)*(.55+.6*r.y)*(1.+uBlow*.75),on=step(r.z,smoothstep(.40,1.,uAnger)*.75+uBlow);
      vec3 c=vec3(cos(a)*(1.5+r.y*2.),${(48.5 + LIFT).toFixed(1)},sin(a)*(1.5+r.y*2.))+vec3(cos(a)*pw*.26*(.3+r.z*2.4),pw,sin(a)*pw*.26*(.3+r.z*2.4))*l-vec3(0.,4.6*l*l,0.);vH=max(0.,1.-l/T)*on;vec4 m=viewMatrix*vec4(c,1.);gl_Position=projectionMatrix*m;gl_PointSize=on*clamp((.14+.30*seed.w*seed.w)*projectionMatrix[1][1]*600./max(1.,-m.z),1.6,20.);}`, fragmentShader: `varying float vH;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.2,d);if(a*vH<.01)discard;gl_FragColor=vec4(mix(vec3(1.6,.12,.01),vec3(4.5,2.2,.5),vH)*a,a*min(1.,vH*2.));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); this.bombs.frustumCulled = false; this.bombs.renderOrder = 5; this.group.add(this.bombs);
  }
  /** g: day, playing, me, cam, fx, sound, shake(k), log(k), toast, startle(), night */
  update(dt, g) {
    if (this.day !== g.day) { this.day = g.day; if (this.base > g.day) this.base = g.day; } this.span = g.span; let want = Math.max(0, this.level(g.day) - this.soothe); if (g.span) want = Math.min(g.span[1], Math.max(g.span[0], want)); if (this.test !== undefined) want = this.test; if (this.spent) want = .16; this.mood += (want - this.mood) * (1 - Math.exp(-dt * (this.spent ? .05 : .22))); if (!this.on) { this.on = 1; this.mood = want; } const m = this.mood; sky.uAnger.value = Math.min(1, m); this.ash = ss(.60, 1, m); this.smoke.visible = m > .02; this.bombs.visible = m > .4 || this.uBlow.value > .02; this.crater.update(dt, m, g.me, g.fx); if (!g.playing) return;
    const d = Math.hypot(g.me.x, g.me.z), near = ss(430, 60, d);
    // the great day: he lets it all out, and is better for it
    if (m > .97 && !this.blow && !this.spent && (this.fuse = (this.fuse ?? 18) - dt) < 0) { this.blow = .01; g.toast('The volcano has had enough!', 4200); g.log('erupt'); g.startle(1); } if (this.blow) { this.blow += dt; want = 1; this.mood += (1 - this.mood) * dt; this.quake = Math.max(this.quake, .5); if (Math.random() < dt * 1.2) g.sound.boom_(.35 + .65 * near); if (this.blow > 48) { this.blow = 0; this.spent = 1; this.base = g.day; this.soothe = 0; this.fuse = undefined; g.toast('It’s over. It looks almost peaceful.', 4200); } } if (this.spent && this.mood < .18) { this.spent = 0; this.base = g.day - 1; } this.kick = Math.max(0, (this.kick || 0) - dt * .9); this.uBlow.value += ((this.blow ? 1 : max((this.kick || 0) * .5, this.spark)) - this.uBlow.value) * Math.min(1, dt * .8);
    // tremors
    if (m > .19 && (this.next -= dt) < 0) { this.next = rr(170, 330) * (1.35 - m); this.quake = rr(1.1, 2.4) * (.6 + m); g.sound.rumble_(this.quake + 1.2, (.22 + .6 * m) * (.35 + .65 * near)); g.startle(m); if (m > .3) g.log('quake'); if (!this.told) { this.told = 1; g.toast('The ground is shaking. The volcano!', 3800); } } if (this.quake > 0) { this.quake -= dt; g.shake((.10 + .34 * m) * (.35 + .65 * near) * Math.min(1, this.quake * 2)); }
    g.sound.lava_(ss(120, 12, d) * (.10 + m * .9));
    if (this.ash > .05 && Math.random() < dt * 60 * this.ash) { const a = Math.random() * 6.28, r = 1 + Math.random() * 12, v = .28 + Math.random() * .3; g.fx.emit(g.cam.x + Math.cos(a) * r, g.cam.y + 1 + Math.random() * 3.5, g.cam.z + Math.sin(a) * r, 0, -v, 0, .016 + Math.random() * .016, 6, [.34, .32, .31], .8, .02); }
  }
  /** how far along he is on a day, 0 to 1 */
  level(day) { const x = Math.min(LEVEL.length - 1, Math.max(0, 1 + (day - this.base) / SLOW)), i = Math.floor(x), f = x - i; return LEVEL[i] + ((LEVEL[i + 1] ?? 1) - LEVEL[i]) * f; }
  /** in how many days he will not hold any more, or null */
  due(day) { if (this.span && this.span[1] < .97) return null; for (let d = 0; d < 40; d++) if (this.level(day + d) - this.soothe > .97) return d; return null; }
  /** what he wants colours the smoke. tint: red, green, blue, how strong */
  wish(tint, spark, dt) { const q = this.uWish.value, k = 1 - Math.exp(-dt * .35); if (tint) { const a = q.w < .02 ? 1 : k; q.x += (tint[0] - q.x) * a; q.y += (tint[1] - q.y) * a; q.z += (tint[2] - q.z) * a; } q.w += ((tint ? tint[3] : 0) - q.w) * k; this.spark = spark ? .05 : 0; }
  /** he has been given what he wanted */
  calm(day) { this.base = day; this.soothe = 0; this.gave = day; this.fuse = undefined; this.next = 400; }
  /** something disagreed with him: a gout of sparks and one fat smoke ring */
  burp(fx, sound) {
    const y = this.crater.y; this.quake = Math.max(this.quake, .7); this.kick = 1; sound.boom_(.55); sound.rumble_(1.1, .6); for (let i = 0; i < 90; i++) { const a = Math.random() * 6.283, r = Math.random() * 2.4; fx.emit(Math.cos(a) * r, y + .3, Math.sin(a) * r, Math.cos(a) * r * 1.5, 11 + Math.random() * 12, Math.sin(a) * r * 1.5, .05 + Math.random() * .11, 2.8, [4.6, 1 + Math.random() * 1.5, .2], 1, 9.5); }
    for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283, c = .58 + Math.random() * .12, r = 4.4 + Math.random() * .35; fx.emit(Math.cos(a) * r, y + 7 + Math.random() * .3, Math.sin(a) * r, Math.cos(a) * .55, 5.2, Math.sin(a) * .55, .42, 6.5, [c, c * .95, c * .92], .36, -.02, .06); }
  }
  /** the story lights the fuse itself */
  erupt() { if (this.blow) return; this.blow = .01; this.mood = Math.max(this.mood, .97); this.quake = 3; }
  rest(day) { this.base = day; this.soothe = 0; this.mood = .05; this.blow = 0; this.spent = 0; this.fuse = undefined; }
  /** three flowers over the edge */
  give(day) { this.soothe = Math.min(.8, this.soothe + .34); this.gave = day; }
  tooHot(x, z, pad = 0) { return lavaAt(x, z, this.mood, pad); }
  word() { return this.blow ? 'erupting' : MOODS.find(([k]) => this.mood < k)[1]; }
  news(day) { const x = 1 + (day - this.base) / SLOW; return x % 1 ? null : NEWS[Math.min(NEWS.length - 1, x)]; }
  data() { return { b: this.base, s: +this.soothe.toFixed(2), g: this.gave }; }
  load(d) { if (d) { this.base = d.b || 1; this.soothe = d.s || 0; this.gave = d.g || 0; } }
}
