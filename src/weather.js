// Day and night (5 minutes per cycle) and weather that drifts between sunny, rain and fog.
import * as THREE from 'three';
import { sky, smooth as ss } from './island.js';
import { wind } from './world.js';
const { lerp, damp } = THREE.MathUtils, C = c => new THREE.Color(c);
export const DAY = 300;
// colours by height of the sun (y of its direction)
const KEY = [
  { y: -.32, top: '#050b24', hor: '#142847', col: [.20, .27, .42], amb: .20, hemi: .85, exp: 1.25, k: 0 },
  { y: -.09, top: '#14245c', hor: '#7a5272', col: [.55, .26, .20], amb: .36, hemi: .60, exp: 1.05, k: 0 },
  { y: .05, top: '#2a55a0', hor: '#f29a66', col: [1.6, .72, .32], amb: .72, hemi: .42, exp: .88, k: 2.4, light: '#ff9d62' },
  { y: .24, top: '#0868b4', hor: '#e2cfab', col: [1.25, .84, .46], amb: .94, hemi: .33, exp: .74, k: 4.2, light: '#ffcf96' },
  { y: .62, top: '#0660b0', hor: '#9fcfea', col: [1.05, 1, .92], amb: 1, hemi: .35, exp: .69, k: 4.3, light: '#fff4e2' },
].map(k => ({ ...k, top: C(k.top), hor: C(k.hor), light: C(k.light || '#ff9d62') }));
const MOON = C('#9db9ff'), NAMES = { sun: 'Sunny', rain: 'Rain', fog: 'Fog' };

export class Weather {
  constructor(renderer, scene, sun, hemi, skyMesh) {
    Object.assign(this, { renderer, scene, sun, hemi, skyMesh }); this.tod = .37; this.skip = 0; this.kind = 'sun'; this.auto = true; this.left = 70; this.rain = 0; this.fog = 0; this.cloud = .1; this.wet = 0; this.flash = 0; this.bolt = 12; this.envT = 0; this.pmrem = new THREE.PMREMGenerator(renderer); this.night = 0; this.dir = new THREE.Vector3();
    // rain: streaks that wrap around the camera, so a small number fills the view
    const N = 3200, p = new Float32Array(N * 6), e = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const s = [Math.random(), Math.random(), Math.random()]; p.set([...s, ...s], i * 6); e[i * 2 + 1] = 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('end', new THREE.BufferAttribute(e, 1));
    this.drops = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...sky, uWind: wind.uWind }, vertexShader: `attribute float end;uniform float uTime;uniform vec3 uWind;varying float vA;void main(){vec3 B=vec3(26.,15.,26.);vec3 v=vec3(uWind.x*3.2,-15.-4.*fract(position.x*37.),uWind.z*3.2);vec3 w=position*B+v*uTime;w=mod(w-cameraPosition+B*.5,B)-B*.5+cameraPosition;w-=v*end*.042;vA=smoothstep(13.,5.,length(w-cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: `uniform float uRain,uAmb;varying float vA;void main(){gl_FragColor=vec4(vec3(.78,.86,.95)*(.25+uAmb*.75),vA*uRain*.62);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); this.drops.frustumCulled = false; this.drops.renderOrder = 6; scene.add(this.drops);
  }
  set(kind) { this.kind = kind; this.left = 55 + Math.random() * 50; }
  /** button: auto -> sunny -> rain -> fog -> auto */
  cycle() { const o = ['auto', 'sun', 'rain', 'fog'], n = o[(o.indexOf(this.auto ? 'auto' : this.kind) + 1) % 4]; this.auto = n === 'auto'; if (!this.auto) this.set(n); else this.left = 40; return this.auto ? 'Changing weather' : NAMES[n]; }
  /** button: glide on to the next part of the day */
  next() { const stops = [[.30, 'Morning'], [.5, 'Midday'], [.735, 'Sunset'], [.95, 'Night']], s = stops.find(q => q[0] > this.tod + .03) || stops[0]; this.skip = (s[0] - this.tod + 1) % 1; return s[1]; }
  update(dt, sound, playing) {
    const adv = this.skip > 0 ? Math.min(this.skip, dt * .16) : 0; this.skip -= adv; this.tod = (this.tod + adv + (playing ? dt / DAY : 0)) % 1;
    if (playing && this.auto && (this.left -= dt) < 0) { const r = Math.random(); this.set(this.kind !== 'sun' ? 'sun' : r < .5 ? 'rain' : r < .85 ? 'fog' : 'sun'); }
    const q = (v, t, r) => v + (t - v) * (1 - Math.exp(-r * dt)); this.rain = q(this.rain, this.kind === 'rain' ? 1 : 0, .22); this.fog = q(this.fog, this.kind === 'fog' ? 1 : this.kind === 'rain' ? .22 : 0, .16); this.cloud = q(this.cloud, this.kind === 'rain' ? 1 : this.kind === 'fog' ? .6 : .08, .2); this.wet = q(this.wet, this.rain > .3 ? 1 : 0, this.rain > .3 ? .12 : .035);
    if (this.rain > .7 && (this.bolt -= dt) < 0) { this.bolt = 14 + Math.random() * 22; this.flash = 1; const far = .8 + Math.random() * 2.2; setTimeout(() => sound.thunder(1.2 / far), far * 1000); } this.flash = Math.max(0, this.flash - dt * 2.6);
    this.apply(); if ((this.envT -= dt) < 0 || adv && this.envT < 4.2) { this.envT = 5; this.bake(); }
  }
  apply() {
    const a = (this.tod - .25) * Math.PI * 2, S = this.dir.set(Math.cos(a) * .9, .72 * Math.sin(a) + .16, .42).normalize(), y = S.y; let i = 0; while (i < KEY.length - 2 && y > KEY[i + 1].y) i++; const A = KEY[i], B = KEY[i + 1], k = THREE.MathUtils.clamp((y - A.y) / (B.y - A.y), 0, 1), f = n => lerp(A[n], B[n], k);
    const day = ss(-.11, .02, y), moon = ss(-.11, -.24, y), c = this.cloud, u = sky; this.night = ss(-.02, -.2, y); const fl = this.flash * this.flash * (this.flash > .55 && this.flash < .7 ? .3 : 1);
    if (y > -.11) u.uSun.value.copy(S); else u.uSun.value.set(-Math.cos(a) * .7, .42 - y * .5, -.5).normalize(); const vis = Math.max(day, moon);
    const grey = (col, m) => { const L = col.r * .25 + col.g * .6 + col.b * .15; return col.lerp(new THREE.Color(L * .86, L * .95, L * 1.05), m); }; grey(u.uTop.value.lerpColors(A.top, B.top, k), c * .85).multiplyScalar(1 - c * .1); grey(u.uHor.value.lerpColors(A.hor, B.hor, k), c * .8).multiplyScalar(1 - .22 * this.rain);
    const g = vis * (1 - .9 * c); u.uSunC.value.setRGB(...[0, 1, 2].map(n => lerp(A.col[n], B.col[n], k) * g)); u.uAmb.value = f('amb') * (1 - .28 * this.rain) + fl * .8; u.uNight.value = this.night; u.uCloud.value = c; u.uRain.value = this.rain; u.uWet.value = this.wet; u.uBow.value = this.wet * (1 - this.rain) * (1 - c) * ss(.02, .2, y) * ss(.85, .5, y);
    u.uFogD.value = lerp(.0014, .030, Math.pow(this.fog, 1.5)) + this.rain * .0022; u.uFogC.value.copy(u.uHor.value).lerp(u.uTop.value, .12).addScaledVector?.(u.uSunC.value, .03); this.scene.fog.density = u.uFogD.value; this.scene.fog.color.copy(u.uFogC.value);
    this.sun.color.lerpColors(A.light, B.light, k); let K = f('k') * ss(-.02, .06, y); if (y < -.11) { this.sun.color.copy(MOON); K = moon * 1.5; } this.sun.intensity = K * (1 - .8 * c - .12 * this.rain) + fl * 2.5; this.hemi.intensity = f('hemi') * (1 + c * 1.1) + fl * 1.6; this.hemi.color.copy(u.uTop.value).lerp(u.uHor.value, .5).lerp(new THREE.Color('#ffffff'), .35 + .35 * day); this.hemi.groundColor.set('#a08a60').lerp(new THREE.Color('#1c2a48'), this.night); this.renderer.toneMappingExposure = f('exp') * (1 + c * .14);
    this.drops.visible = this.rain > .02;
  }
  bake() { // image-based light from the current sky
    const s = this.bakeScene ??= new THREE.Scene(), par = this.skyMesh.parent; s.add(this.skyMesh); const tm = this.renderer.toneMapping; this.renderer.toneMapping = THREE.NoToneMapping; const rt = this.pmrem.fromScene(s, 0, 1, 4000); this.renderer.toneMapping = tm; par?.add(this.skyMesh); this.scene.environment = rt.texture; this.rt?.dispose(); this.rt = rt;
  }
}
