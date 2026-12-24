// What goes on around her without anybody doing it: waves that burst on rocks, spray torn off the crests in a storm, rain that jumps off the horse's back, leaves and sand in the gusts,
// fireflies, lightning. One step a frame, and nothing in it is worked out for places she cannot see.
import * as THREE from 'three';
import { sky, height, offshore, fresh, share, waterY, shoreR, crestAt, crestSize, POND_Y, smooth as ss } from './island.js';
import { windAt, wind, grassAt } from './world.js';
import { seaRocks } from './ocean.js';
import { SPRAY, PUFF, LEAF, STREAM, GLOW } from './fxparts.js';
import { Bolt } from './fxbolt.js';
const SMOKE = [.3, .3, .3], SPARK = [4, 1.5, .3], R = Math.random, r_ = () => Math.random() - .5, hyp = Math.hypot, WHITE = [1, 1, 1], SAND = [.86, .74, .555], LEAVES = [[.42, .33, .12], [.30, .34, .09], [.50, .36, .16], [.24, .30, .08], [.38, .22, .10]];
/** fireflies: each has a bush it stays with, wanders about it and shines in its own rhythm. Those left behind find a new place near her */
class Flies {
  constructor(n = 230) {
    this.n = n; this.i = 0; this.d = new Float32Array(n * 4).fill(-999); this.s = Float32Array.from({ length: n * 4 }, R); const g = new THREE.BufferGeometry(); this.at = new THREE.BufferAttribute(this.d, 4); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('at', this.at); g.setAttribute('seed', new THREE.BufferAttribute(this.s, 4));
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...sky, uOn: this.on = { value: 0 } }, vertexShader: `attribute vec4 at,seed;uniform float uTime,uOn;uniform vec4 uPx;varying float vB;void main(){float t=uTime*(.35+.3*seed.w)+seed.x*60.;vec3 p=at.xyz+vec3(sin(t)+.5*sin(t*2.3+seed.y*9.),.30*sin(t*1.7+seed.z*7.)+.12*sin(t*4.1),cos(t*.8+seed.z*5.)+.5*sin(t*1.9+seed.x*8.))*(.5+.8*seed.w);
      float c=fract(uTime/(1.9+2.6*seed.y)+seed.z),b=smoothstep(0.,.05,c)*exp(-max(0.,c-.10)*5.5);vec4 m=viewMatrix*vec4(p,1.);float z=-m.z;vB=b*uOn*at.w*smoothstep(34.,22.,z)*smoothstep(.5,1.5,z);float s=.150*projectionMatrix[1][1]*.5/(z*uPx.y);gl_PointSize=vB<.01?0.:clamp(s*2.,7.,80.);gl_Position=vB<.01?vec4(2.,2.,2.,1.):projectionMatrix*m;}`,
      fragmentShader: 'varying float vB;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(mix(vec3(.62,1.,.10),vec3(1.,1.,.45),smoothstep(.2,.0,d))*(smoothstep(.24,.08,d)*4.6+pow(1.-d,3.)*.55)*vB,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5;
  }
  step(me, W) {
    const on = ss(.30, .75, W.night) * (1 - ss(.1, .4, W.rain)); this.on.value = on; if (!(this.mesh.visible = on > .01)) return;
    for (let k = 0; k < 4; k++) { const i = this.i = (this.i + 1) % this.n, o = i * 4, d = this.d; if (hyp(d[o] - me.x, d[o + 2] - me.z) < 27) continue; const a = R() * 6.283, r = 4 + Math.sqrt(R()) * 21, x = me.x + Math.cos(a) * r, z = me.z + Math.sin(a) * r; if (offshore(x, z) > -30) { d[o] = x; d[o + 2] = z; d[o + 3] = 0; this.at.needsUpdate = true; continue; }
      const w = fresh(x, z), wet = ss(16, 2, w), n = Math.max(share('jungle', x, z), wet, share('meadow', x, z) * .5, .28) * (share('dune', x, z) > .4 || hyp(x, z) < 95 ? 0 : 1); d[o] = x; d[o + 2] = z; d[o + 1] = (w < 0 ? POND_Y : height(x, z)) + .35 + R() * R() * 2.4; d[o + 3] = R() < n ? .5 + .5 * R() : 0; this.at.needsUpdate = true; }
  }
}
export class Stage {
  constructor(fx, sound) { Object.assign(this, { fx, sound }); this.group = new THREE.Group(); this.flies = new Flies(); this.bolt = new Bolt(); this.spark = new Bolt(); this.group.add(this.flies.mesh, this.bolt.mesh, this.spark.mesh); this.wave = new Float64Array(14); this.vt = 3; }
  step(dt, G) {
    const t = sky.uTime.value, W = G.weather, C = G.camera.position, ride = G.mode !== 'walk', me = ride ? G.horse.pos : G.rider.pos; if (!W) return; this.sound.rough = sky.uSea.value;
    this.surf(dt, t, G, C, me); this.flies.step(me, W); this.air(dt, t, W, C, me); if (W.rain > .3) this.wet(dt, G, W, ride);
    // the weather says when and where; the bolt lights everything up for as long as it burns
    if (W.struck) { const q = W.struck; W.struck = null; const x = C.x + q.x * q.d, z = C.z + q.z * q.d, y = Math.max(offshore(x, z) > 0 ? waterY(x, z, t) : height(x, z), 0) - .5; this.bolt.fire(x + r_() * 90, 215 + R() * 50, z + r_() * 90, x, y, z, .62 + q.d / 900); } const b = this.bolt.step(dt); if (b > .02) W.flash = Math.max(W.flash, b);
    this.volcano(dt, G, C); this.fire(dt, G, W, C);
  }
  /** waves against whatever stands in the sea, and what the wind tears off the breakers */
  surf(dt, t, G, C, me) {
    const S = sky.uSea.value, fx = this.fx, off = offshore(C.x, C.z); if (off < -75) return; const ship = G.surv?.ship?.position;
    for (let i = 0; i < 13; i++) { const q = i < 12 ? seaRocks[i] : ship; if (!q || q.x > 9000) continue; const x0 = q.x, z0 = i < 12 ? q.y : q.z, r = i < 12 ? q.z : 1.6, D = hyp(x0 - C.x, z0 - C.z); if (D > 95) { this.wave[i] = 0; continue; } const l = hyp(x0, z0), ox = x0 / l, oz = z0 / l, x = x0 + ox * r * .9, z = z0 + oz * r * .9, n = Math.floor(crestAt(x, z, t)), was = this.wave[i]; this.wave[i] = n; if (!was || n === was) continue; const w = waterY(x, z, t); if (i === 12 && w < height(x, z) + .05) continue;
      const k = (.55 + 1.75 * S) * crestSize(x, z, t) * Math.min(1.35, .7 + r * .16) * (i === 12 ? .7 : 1); if (k < .4) continue; for (let j = 0; j < 3; j++) { const b = Math.atan2(oz, ox) + (j - 1) * (1.15 + R() * .5), c = Math.cos(b), e = Math.sin(b), bx = x0 + c * r * 1.02, bz = z0 + e * r * 1.02; fx.burstUp(bx, waterY(bx, bz, t), bz, c * .45, e * .45, Math.min(3.8, 1.1 + 1.1 * k) * (j === 1 ? 1 : .8), k > 1 ? 3 : 2); } const v = ss(95, 8, D) * (.10 + .16 * k); this.sound.burst(240, 1.1, v, 'lowpass', .6, 70); this.sound.burst(1700, .9, v * .5, 'bandpass', .5, 700); }
    // the lip of the breaker throws drops ahead of itself; in a storm the wind takes the whole crest along
    const a0 = Math.atan2(C.z, C.x), rate = .5 + 2.6 * S, W = wind.uWind.value; for (let i = 0; i < 3; i++) { if (R() > rate * dt * 14) continue; const a = a0 + r_() * .30, o = 9 + R() * (18 + 30 * S), rr = shoreR(a) + o, x = Math.cos(a) * rr, z = Math.sin(a) * rr, P = crestAt(x, z, t), f = P - Math.floor(P + .5); if (f < -.13 || f > .01 || crestSize(x, z, t) < .6) continue; const y = waterY(x, z, t), ix = -Math.cos(a), iz = -Math.sin(a), h = 1 + S;
      if (o < 26 + 14 * S) { fx.sheets.add(x, y - .1, z, ix, iz, 2.4, (.9 + R()) * h, 1.2 + R(), .16, .5, .6 + .2 * h, .7, ix * 3, iz * 3); for (let k = 0; k < 5; k++) fx.drop(x + r_() * 1.5, y + .1, z + r_() * 1.5, ix * (2 + R() * 2) + r_(), (.8 + R() * 1.8) * h, iz * (2 + R() * 2) + r_(), .010 + R() * .014, .8); } if (S > .3) fx.emit(x, y + .15, z, W.x * 3, .5 + R() * .8 * S, W.z * 3, .30 + .25 * S, 1.6 + R(), WHITE, .16 * S, .25, .9, SPRAY, y - .1, .5, 3.4); }
  }
  /** drops that jump off her hat and shoulders and off the horse's back */
  wet(dt, G, W, ride) { const fx = this.fx, H = G.horse, P = G.rider, p = P.root.position; for (let n = W.rain * dt * 110 * R() * 2 | 0; n > 0; n--) { if (ride && R() < .62) { const f = -.95 + R() * 1.9, q = r_() * .42, s = Math.sin(H.yaw), c = Math.cos(H.yaw), k = H.size || 1; fx.drop(H.pos.x + (s * f + c * q) * k, H.pos.y + (1.52 - Math.abs(q) * .45 + (f > .7 ? (f - .7) * 1.6 : 0)) * k, H.pos.z + (c * f - s * q) * k, r_() * 1.5 + s * H.speed * .8, .5 + R() * .8, r_() * 1.5 + c * H.speed * .8, .0042, .22, .75); } else { const a = R() * 6.283, r = R() * .2, hat = R() < .55, V = ride ? H.speed : P.speed; fx.drop(p.x + Math.cos(a) * r, (ride ? H.pos.y + 1.02 * (H.size || 1) : P.pos.y) + (hat ? 1.66 : 1.38), p.z + Math.sin(a) * r, Math.cos(a) * .7 + Math.sin(P.yaw) * V * .8, .45 + R() * .7, Math.sin(a) * .7 + Math.cos(P.yaw) * V * .8, .0038, .22, .75); } } }
  /** gusts one can see: leaves among the trees, sand close to the ground on beach and dunes */
  air(dt, t, W, C, me) {
    const w = wind.uWind.value, l = hyp(w.x, w.z) || 1, g = windAt(C.x, C.z, t), dx = w.x / l, dz = w.z / l; if (g < .55) return; const k = ss(.6, 1.6, g);
    if (R() < dt * (2 + 22 * k)) { const a = r_() * 2.6, r = 5 + R() * 11, x = C.x - (dx * Math.cos(a) - dz * Math.sin(a)) * r + r_() * 5, z = C.z - (dz * Math.cos(a) + dx * Math.sin(a)) * r + r_() * 5; if (offshore(x, z) < -30 && share('dune', x, z) < .3 && hyp(x, z) > 95 && (share('jungle', x, z) > .3 || grassAt(x, z) > .25)) { const y = height(x, z), c = LEAVES[R() * 5 | 0]; this.fx.emit(x, y + .15 + R() * R() * 3.2, z, w.x * 3.2 + r_(), .5 + R() * 1.3 * k, w.z * 3.2 + r_(), .030 + R() * .035, 2.2 + R() * 1.4, c, 1, .55, 0, LEAF, -99, .5, 3.6); } }
    if (W.wet < .3 && g > .75) for (let i = 0; i < 2; i++) if (R() < dt * (5 + 34 * k)) { const a = R() * 6.283, r = 3 + R() * 17, x = C.x + Math.cos(a) * r, z = C.z + Math.sin(a) * r, h = height(x, z), dune = share('dune', x, z); if (!(dune > .25 || h > .75 && h < 2.3 && offshore(x, z) > -40)) continue; this.fx.emit(x, h + .05 + R() * .10, z, w.x * 5, .06, w.z * 5, .13 + R() * .10, 1.0 + R() * .7, SAND, (.10 + .22 * k) * (1 - W.night * .5), 0, .30, STREAM, h - .03, .1, 5.2); }
  }
  /** smoke that the fire lights from below and the wind carries off, sparks that wander, and in the rain steam and a hiss from the embers */
  fire(dt, G, W, C) { const L = G.surv?.builds; if (!L) return; const fx = this.fx, w = wind.uWind.value; for (let i = 0; i < L.length; i++) { const b = L[i], big = b.id === 'pyre' && b.fire?.[0].visible; if (!(b.id === 'fire' && b.fuel > 0 || big)) continue; const D = hyp(b.x - C.x, b.z - C.z); if (D > (big ? 400 : 70)) continue; const y = b.G.position.y, k = big ? 2.6 : Math.min(1, .3 + b.fuel / 40);
      if (R() < dt * (big ? 7 : 4.5)) { const c = .30 + R() * .12; SMOKE[0] = c; SMOKE[1] = c * .97; SMOKE[2] = c * .95; fx.emit(b.x + r_() * .25 * k, y + 1.05 * k, b.z + r_() * .25 * k, r_() * .2, .9 + R() * .5 * k, r_() * .2, .16 * k, 4 + R() * 2.5, SMOKE, (.17 + .10 * W.rain) * Math.min(1, k), -.10, .34 * k, PUFF, -99, .55, 1.15); }
      if (D < 45 && R() < dt * (big ? 26 : 8)) fx.emit(b.x + r_() * .4 * k, y + .5 * k, b.z + r_() * .4 * k, r_() * 1.1, 1.3 + R() * 1.5, r_() * 1.1, .007 + R() * .008, 1.2 + R() * 1.9, SPARK, 1, -.25, 0, GLOW, -99, 1.4, 1.5);
      if (W.rain > .2 && D < 40) { if (R() < dt * 9 * W.rain) fx.emit(b.x + r_() * .8, y + .12, b.z + r_() * .8, r_() * .3, .5 + R() * .5, r_() * .3, .10, 1.3 + R() * .9, WHITE, .16, -.1, .45, SPRAY, y, .8, 1.2); if (D < 16 && R() < dt * 7 * W.rain) this.sound.burst(4200 + R() * 3000, .10 + R() * .30, .030 * (1 - D / 16) * (.4 + R()), 'bandpass', .7, 2600); } } }
  /** lightning in the smoke of an angry volcano */
  volcano(dt, G, C) { const V = G.volcano, m = V?.mood || 0; this.spark.step(dt); if (m > .72 && (this.vt -= dt) < 0) { this.vt = (2.5 + R() * 9) * (V.blow ? .35 : 1.2 - .6 * m); const y = 66 + R() * 50, w = wind.uWind.value, d = (y - 50) * .22, x = w.x * d + r_() * 18, z = w.z * d + r_() * 18; this.spark.fire(x, y + 14 + R() * 30, z, x + r_() * 46, y - 6 - R() * 14, z + r_() * 46, .30); const D = hyp(C.x, C.z); setTimeout(() => this.sound.crack?.(.35 * ss(420, 60, D)), D * 2.9); } }
}
