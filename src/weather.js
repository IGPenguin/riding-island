// Day and night (5 minutes per cycle) and weather that drifts between sunny, rain and fog.
import * as THREE from 'three';
import { sky, smooth as ss } from './island.js';
import { wind } from './world.js';
const { lerp, damp } = THREE.MathUtils, C = c => new THREE.Color(c);
export const DAY = 300;
// colours by height of the sun (y of its direction)
const KEY = [
  { y: -.32, top: '#040916', hor: '#101f38', col: [.20, .27, .42], amb: .16, hemi: .62, exp: 1.22, k: 0 },
  { y: -.09, top: '#17214a', hor: '#7d4a52', col: [.60, .24, .15], amb: .34, hemi: .55, exp: 1.05, k: 0 },
  { y: .05, top: '#3a5788', hor: '#f0935a', col: [1.75, .72, .28], amb: .70, hemi: .38, exp: .90, k: 2.7, light: '#ff9350' },
  { y: .24, top: '#2a6699', hor: '#e8c79a', col: [1.35, .86, .44], amb: .92, hemi: .32, exp: .76, k: 4.5, light: '#ffc585' },
  { y: .62, top: '#1f68a6', hor: '#c9d4cd', col: [1.12, 1, .84], amb: 1, hemi: .34, exp: .70, k: 4.6, light: '#ffeccb' },
].map(k => ({ ...k, top: C(k.top), hor: C(k.hor), light: C(k.light || '#ff9d62') }));
const MOON = C('#9db9ff');

export class Weather {
  constructor(renderer, scene, sun, hemi, skyMesh) {
    Object.assign(this, { renderer, scene, sun, hemi, skyMesh }); this.tod = .37; this.skip = 0; this.kind = 'sun'; this.auto = true; this.left = 70; this.rain = 0; this.fog = 0; this.mist = 0; this.cloud = .1; this.wet = 0; this.flash = 0; this.bolt = 12; this.envT = 0; this.pmrem = new THREE.PMREMGenerator(renderer); this.night = 0; this.dir = new THREE.Vector3();
    // rain: streaks that wrap around the camera, so a small number fills the view
    const N = 3200, p = new Float32Array(N * 6), e = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const s = [Math.random(), Math.random(), Math.random()]; p.set([...s, ...s], i * 6); e[i * 2 + 1] = 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('end', new THREE.BufferAttribute(e, 1));
    this.drops = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...sky, uWind: wind.uWind, uOff: this.off = { value: new THREE.Vector2() } }, vertexShader: `attribute float end;uniform float uTime;uniform vec3 uWind;uniform vec2 uOff;varying float vA;void main(){vec3 B=vec3(26.,15.,26.);vec3 v=vec3(uWind.x*3.2,-15.-4.*fract(position.x*37.),uWind.z*3.2);vec3 w=position*B+vec3(uOff.x,v.y*uTime,uOff.y);w=mod(w-cameraPosition+B*.5,B)-B*.5+cameraPosition;w-=v*end*.036;float dc=length(w-cameraPosition);vA=smoothstep(13.,5.,dc)*smoothstep(.7,3.2,dc)*(.55+.45*fract(position.z*53.));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: `uniform float uRain,uAmb;varying float vA;void main(){gl_FragColor=vec4(vec3(.78,.86,.95)*(.25+uAmb*.75),vA*uRain*.46);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); this.drops.frustumCulled = false; this.drops.renderOrder = 6; scene.add(this.drops);
  }
  set(kind) { this.kind = kind; this.left = 55 + Math.random() * 50; }
  /** settings menu: hold one kind of weather, or let it drift again */
  pin(k) { this.auto = k === 'auto'; if (!this.auto) this.set(k); else this.left = 30; }
  goto(t) { this.skip = (t - this.tod + 1) % 1; }
  update(dt, sound, playing) {
    { const q = sky.uStar.value; if (q.w < 1) q.w += dt * 1.15; else if (this.night > .8 && this.cloud < .5 && (this.wish = (this.wish ?? 6) - dt) < 0) { this.wish = 7 + Math.random() * 16; const a = Math.random() * 6.283, h = .32 + Math.random() * .5, b = a + (Math.random() < .5 ? 1 : -1) * (1.2 + Math.random()); q.set(Math.cos(a), h, Math.sin(a), 0); sky.uStarE.value.set(Math.cos(b) * .55, -.28, Math.sin(b) * .55); this.star = 1; this.starAt = q; } } // a falling star now and then
    { const W = wind.uWind.value, o = this.off.value; o.x = (o.x + W.x * 3.2 * dt) % 26; o.y = (o.y + W.z * 3.2 * dt) % 26; } // drift is added up, so a change of wind never makes the rain jump
    const adv = this.skip > 0 ? Math.min(this.skip, dt * .16) : 0; this.skip -= adv; this.tod = (this.tod + adv + (playing ? dt / DAY * (this.pace ?? 1) : 0)) % 1;
    if (playing && this.auto && (this.left -= dt) < 0) { const r = Math.random(); this.set(this.kind !== 'sun' ? 'sun' : r < .5 ? 'rain' : r < .85 ? 'fog' : 'sun'); }
    const q = (v, t, r) => v + (t - v) * (1 - Math.exp(-r * dt)); this.rain = q(this.rain, this.kind === 'rain' ? 1 : 0, .22); this.fog = q(this.fog, this.kind === 'fog' ? 1 : this.kind === 'rain' ? .22 : 0, .16); this.cloud = q(this.cloud, this.kind === 'rain' ? 1 : this.kind === 'fog' ? .6 : .08, .2); this.mist = .30 * ss(.215, .25, this.tod) * ss(.36, .285, this.tod); this.wet = q(this.wet, this.rain > .3 ? 1 : 0, this.rain > .3 ? .12 : .035);
    if (this.rain > .7 && (this.bolt -= dt) < 0) { this.bolt = 14 + Math.random() * 22; this.flash = 1; const far = .8 + Math.random() * 2.2; setTimeout(() => sound.thunder(1.2 / far), far * 1000); } this.flash = Math.max(0, this.flash - dt * 2.6);
    this.apply(); if ((this.envT -= dt) < 0 || adv && this.envT < 4.2) { this.envT = 5; this.bake(); }
  }
  apply() {
    const a = (this.tod - .25) * Math.PI * 2, S = this.dir.set(Math.cos(a) * .9, .72 * Math.sin(a) + .16, .42).normalize(), y = S.y; let i = 0; while (i < KEY.length - 2 && y > KEY[i + 1].y) i++; const A = KEY[i], B = KEY[i + 1], k = THREE.MathUtils.clamp((y - A.y) / (B.y - A.y), 0, 1), f = n => lerp(A[n], B[n], k);
    const day = ss(-.11, .02, y), moon = ss(-.11, -.24, y), c = this.cloud, u = sky; this.night = ss(-.02, -.2, y); const fl = this.flash * this.flash * (this.flash > .55 && this.flash < .7 ? .3 : 1);
    if (y > -.11) u.uSun.value.copy(S); else u.uSun.value.set(-Math.cos(a) * .7, .42 - y * .5, -.5).normalize(); const vis = Math.max(day, moon);
    const grey = (col, m) => { const L = col.r * .25 + col.g * .6 + col.b * .15; return col.lerp(new THREE.Color(L * .86, L * .95, L * 1.05), m); }; grey(u.uTop.value.lerpColors(A.top, B.top, k), c * .85).multiplyScalar(1 - c * .1); grey(u.uHor.value.lerpColors(A.hor, B.hor, k), c * .8).multiplyScalar(1 - .22 * this.rain);
    const g = vis * (1 - .9 * c); u.uSunC.value.setRGB(...[0, 1, 2].map(n => lerp(A.col[n], B.col[n], k) * g)); u.uAmb.value = f('amb') * (1 - .28 * this.rain) + fl * .8; u.uNight.value = this.night; u.uCloud.value = c; u.uRain.value = this.rain; u.uWet.value = this.wet; u.uBow.value = this.wet * (1 - this.rain) * (1 - c) * ss(.02, .2, y) * ss(.85, .5, y);
    u.uFogD.value = lerp(.0019, .030, Math.pow(Math.max(this.fog, this.mist), 1.5)) + this.rain * .0022 + ss(.60, 1, u.uAnger.value) * .0016; { const A = ss(.60, 1, u.uAnger.value); if (A > 0) { const L = q => q.r * .25 + q.g * .6 + q.b * .15, dim = (q, r, g, b, m) => { const l = L(q); q.lerp(new THREE.Color(l * r, l * g, l * b), m * A); }; dim(u.uTop.value, .92, .70, .60, .80); dim(u.uHor.value, 1.18, .82, .60, .72); u.uTop.value.multiplyScalar(1 - .42 * A); u.uHor.value.multiplyScalar(1 - .22 * A); u.uSunC.value.multiplyScalar(1 - .35 * A); this.ashy = A; } else this.ashy = 0; } u.uFogC.value.copy(u.uHor.value).lerp(u.uTop.value, .12).addScaledVector?.(u.uSunC.value, .03); this.scene.fog.density = u.uFogD.value; this.scene.fog.color.copy(u.uFogC.value);
    this.sun.color.lerpColors(A.light, B.light, k); let K = f('k') * ss(-.02, .06, y); if (y < -.11) { this.sun.color.copy(MOON); K = moon * 1.5; } this.sun.intensity = K * (1 - .34 * this.ashy) * Math.max(.05, 1 - .92 * c - .12 * this.rain) + fl * 2.5; this.hemi.intensity = f('hemi') * (1 + c * 1.1) + fl * 1.6; this.hemi.color.copy(u.uTop.value).lerp(u.uHor.value, .5).lerp(new THREE.Color('#ffffff'), .35 + .35 * day); this.hemi.groundColor.set('#a08a60').lerp(new THREE.Color('#1c2a48'), this.night); this.renderer.toneMappingExposure = f('exp') * (1 + c * .14);
    this.drops.visible = this.rain > .02;
  }
  bake() { // image-based light from the current sky
    const s = this.bakeScene ??= new THREE.Scene(), par = this.skyMesh.parent; s.add(this.skyMesh); const tm = this.renderer.toneMapping; this.renderer.toneMapping = THREE.NoToneMapping; sky.uBake.value = 1; const rt = this.pmrem.fromScene(s, 0, 1, 4000); sky.uBake.value = 0; this.renderer.toneMapping = tm; par?.add(this.skyMesh); this.scene.environment = rt.texture; this.rt?.dispose(); this.rt = rt;
  }
}
