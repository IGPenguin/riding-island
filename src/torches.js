// Fire in their hands. At dusk one or two of a crew light a torch; from far off that is all one sees of them, and where it ends one can be nobody.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, waterY } from './island.js';
import { loft, frame } from './rider.js';
import { flame } from './lights.js';
import { moveOf } from './crewmove.js';
import { PUFF } from './fxparts.js';
const V = THREE.Vector3, Q = THREE.Quaternion, { sin, cos, min, max, hypot, atan2, PI } = Math, v = (x, y, z) => new V(x, y, z), rnd = Math.random, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const DUSK = .22, HEAD = .37, MAX = 10, _a = v(), _b = v(), _q = new Q(), GRIPS = {
  rest: [v(.285, .150, .285), frame(v(.20, .96, .20), v(-.12, -.24, .96)), v(.80, -.70, -.38)], high: [v(.250, .330, .300), frame(v(.12, .94, .32), v(-.10, -.34, .94)), v(.90, -.45, -.20)],
  fight: [v(.375, .170, .120), frame(v(.42, .90, .02), v(-.10, -.05, .99)), v(.70, -.72, -.55)], run: [v(.330, .260, .200), frame(v(.26, .93, -.26), v(-.05, .24, .97)), v(.85, -.60, -.35)] };
let GEO = null, MAT = null;
/** a stick with a rag round its end that has been dipped in something */
const make = () => { GEO ??= (() => { const tint = (g, f) => { const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(f(p.getY(i), i), i * 3); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); for (const k of Object.keys(n.attributes)) if (!/^(position|normal|color)$/.test(k)) n.deleteAttribute(k); return n; };
  const wood = tint(loft([[-.24, .004, .004], [-.235, .015, .014], [-.05, .017, .018], [.12, .0165, .016], [.32, .019, .019]], 8), y => { const k = .8 + .3 * sin(y * 61); return [.105 * k, .068 * k, .042 * k]; }), rag = tint(loft([[.235, .020, .020], [.255, .034, .032], [.29, .044, .041], [.315, .040, .043], [.345, .048, .045], [.385, .046, .048], [.42, .034, .033], [.44, .004, .004]], 10), y => { const k = (.7 + .5 * (sin(y * 190) > .2)) * (1 - .6 * ss(.30, .42, y)); return [.060 * k, .044 * k, .034 * k]; }); return mergeGeometries([wood, rag]); })();
  MAT ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }); const m = new THREE.Mesh(GEO, MAT); m.castShadow = false; m.receiveShadow = true; return m; };
export class Torches {
  constructor(P) {
    this.P = P; this.s = P.s; this.c = P.c; this.lying = []; this.pool = []; this.T = 0; const g = new THREE.BufferGeometry(), at = this.at = new THREE.BufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3)); g.setAttribute('at', at);
    // one picture for every light of theirs, however far: never smaller than a few dots
    this.far = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { least: { value: 4 * min(3, globalThis.devicePixelRatio || 1) }, haze: { value: 0 } }, vertexShader: 'attribute vec4 at;uniform float least,haze;varying float k,f,c;void main(){vec4 m=viewMatrix*vec4(at.xyz,1.);float z=max(1.,-m.z),s=projectionMatrix[1][1]*430./z;k=at.w*mix(.16,1.,smoothstep(14.,70.,z))*exp(-z*haze);f=smoothstep(least*1.6,least,s);c=smoothstep(60.,110.,z)*1.1;gl_Position=at.w<.01?vec4(2.,2.,2.,1.):projectionMatrix*m;gl_PointSize=max(s,least);}', fragmentShader: 'varying float k,f,c;void main(){float d=length(gl_PointCoord-.5)*2.,a=mix(pow(max(0.,1.-d),2.6)*.55+smoothstep(.34,.10,d)*c,smoothstep(1.,.25,d),f);if(a*k<.004)discard;gl_FragColor=vec4(mix(vec3(1.10,.34,.06),vec3(1.7,.86,.26),smoothstep(.7,.0,d))*a*k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    this.far.frustumCulled = false; this.far.renderOrder = 5; this.far.visible = false; P.group.add(this.far);
  }
  get night() { return this.c.weather?.night ?? 0; }
  /** two hands on a haft or a bow leave none for a light */
  static fit(p) { return p.ranged || p.kind === 'brute' ? 0 : moveOf(p.wep) === 'slash' ? 2 : 1; }
  /** who carries one. It hangs in his belt by day */
  choose(r) { if (r.torched) return; r.torched = 1; const L = r.crew.filter(p => Torches.fit(p)).sort((a, b) => Torches.fit(b) - Torches.fit(a) || b.seatIdx - a.seatIdx); for (const p of L.slice(0, r.crew.length > 3 ? 2 : 1)) p.torch = { k: 0, u: 0, w: 0, n: p.seatIdx * 1.7 + 1, P: v(0, -99, 0) }; }
  /** has he a hand and a reason for it now */
  wants(p, r) { return p.state === 'alive' && this.night > (p.torch.on ? DUSK - .08 : DUSK) && !(p.seatIdx < 2 && /board|out/.test(r.phase) && (p.onBoat || p.hop)) && !p.rowing && !p.digging && !(p.lug && p.has) && !(p.lassoed > 0) && !(p.deep > 1.0) && !(p.staggerT > 0) && !(p.onBoat && r.phase === 'sail' && (1 - r.s) * r.len > 60); }
  /** the left arm, after everything else has been decided */
  hold(p, M, t) {
    const T = p.torch; if (!T || T.u < .5 || p.rowing || p.state !== 'alive' || p.staggerT > 0 || p.lassoed > 0) return; if (p.onBoat && !p.hop) { M.hold(1, v(.285, THWART_ + .42, .30), GRIPS.rest[1], 'axe', v(.85, -.35, -.35), true); M.act += '|torch'; return; }
    const G = p.alerted ? GRIPS.fight : p.do === 'run' || p.speed > 2.4 ? GRIPS.run : p.do === 'scan' || p.do === 'search' || p.do === 'peer' ? GRIPS.high : GRIPS.rest; _a.copy(G[0]); _a.y += .010 * sin(t * 1.3 + T.n) + cos(M.phase * 12.566) * min(1, M.speed / 2) * .012; if (G === GRIPS.high) _a.x += .05 * sin(t * .6 + T.n); M.hold(1, _a, G[1], 'axe', G[2]); M.act += '|torch' + (p.alerted ? 1 : 0);
  }
  /** where it is, once the hand is where it is */
  place(p, M) {
    const T = p.torch; if (!T) return; const m = T.m ??= (() => { const o = make(); p.root.add(o); return o; })(); m.visible = p.state === 'alive'; if (!m.visible) return; const g = M.G[1], h = M.J.Hips, u = ss(0, 1, T.u); _a.copy(g.p).addScaledVector(_b.set(0, 1, 0).applyQuaternion(g.q), .10);
    const bq = _q.copy(h.q).multiply(BQ_.copy(h.bq).invert()), bp = v(.205, .02, -.075).applyQuaternion(bq).add(h.p); m.position.copy(bp).lerp(_a, u); m.quaternion.copy(bq.multiply(BELT)).slerp(g.q, u); m.updateMatrix();
  }
  light(p) { const T = p.torch; T.on = 1; T.lit = 0; }
  /** he does not need his hands any more */
  drop(p) {
    const T = p.torch; p.torch = null; if (!T) return; const M = p.mate, m = T.m; if (!m) return; const at = m.getWorldPosition(v()), q = m.getWorldQuaternion(new Q()); m.removeFromParent(); if (hypot(at.x - this.c.me().x, at.z - this.c.me().z) > 200) return this.off(T); this.P.group.add(m); m.position.copy(at); m.quaternion.copy(q); m.scale.setScalar(p.tall || 1); const yaw = rnd() * PI * 2, x = p.pos.x + cos(p.yaw) * .75, z = p.pos.z - sin(p.yaw) * .75, y = height(x, z), wet = waterY(x, z, this.c.time()) - y > .08;
    this.lying.push({ T, m, a: at, qa: q, b: v(x, (wet ? waterY(x, z, this.c.time()) : y) + .035, z), qb: new Q().setFromEuler(new THREE.Euler(PI / 2 - .06, yaw, 0, 'YXZ')), t: 0, k: T.k, wet, x, z }); void M;
  }
  off(T) { if (T.fl) { T.fl.visible = false; this.pool.push(T.fl); T.fl = null; } }
  burn(T, x, y, z, k, cam) { const f = T.fl ??= this.pool.pop() || flame(.36, .56, 1.7); if (!f.parent) this.P.group.add(f); f.visible = k > .03; f.material.uniforms.k.value = k; f.position.set(x, y - .02, z); f.rotation.set(0, atan2(cam.x - x, cam.z - z), 0); f.scale.setScalar(.55 + .45 * k); }
  /** how far somebody sees her in the dark. Whoever holds a fire sees farther than the others, and in its light there is no hiding */
  sight(p, me) { const n = this.night; if (n < .05) return 1; if (this.s.torchOn) return 1.12; let lit = 0; for (const q of this.L || []) { const d = hypot(q.x - me.x, q.z - me.z); lit = max(lit, q.k * (1 - ss(5.5, 10, d))); } return (1 - n * (p.torch?.k > .3 ? .22 : .55)) * (1 - lit) + lit; }
  shines(me) { return (this.L || []).some(q => q.k > .3 && hypot(q.x - me.x, q.z - me.z) < 9); }
  update(dt, t, me) {
    const r = this.P.raid, c = this.c, cam = c.camera.position, fx = c.fx, W = c.weather, wet = min(1, W?.rain || 0), L = this.L ??= []; L.length = 0; if (!r && !this.lying.length) { this.far.visible = false; return; }
    if (r) { this.choose(r); for (const p of r.crew) { const T = p.torch; if (!T) continue; if (p.state !== 'alive' || p.carried || p.lassoed > 0 && T.on) { this.drop(p); continue; } if (p.alerted && Torches.fit(p) < 2 && T.on) { this.drop(p); continue; }
      const want = this.wants(p, r); T.u = min(1, max(0, T.u + (want || T.k > .05 ? dt * 2.2 : -dt * 1.8))); if (want && !T.on && T.u >= 1 && (T.d = (T.d ?? .3 + T.n * .35) - dt) < 0) { T.on = 1; T.d = undefined; if (hypot(p.pos.x - me.x, p.pos.z - me.z) < 40) c.sound.burst?.(900, .5, .05, 'bandpass', .7, 2600); } if (!want && T.on) { T.on = 0; if (p.rowing || p.onBoat || p.deep > .3) c.sound.burst?.(5200, .4, .04 * ss(50, 5, hypot(p.pos.x - me.x, p.pos.z - me.z)), 'highpass', .7, 2000); this.smoke(T.P); }
      T.k += ((T.on ? 1 - .5 * wet : 0) - T.k) * min(1, dt * (T.on ? 1.7 : 6)); const x0 = p.root.position, m = T.m; if (m && p.root.visible && p.mate) { p.root.updateMatrixWorld(); T.P.set(0, HEAD, 0).applyMatrix4(m.matrixWorld); } else T.P.set(x0.x + cos(p.yaw) * .38, x0.y + 1.86, x0.z - sin(p.yaw) * .38);
      this.shine(T, T.P, T.k, dt, t, cam, me, p.root.visible); } }
    for (let i = this.lying.length - 1; i >= 0; i--) { const q = this.lying[i]; q.t += dt; const u = min(1, q.t / .42), e = u * u; q.m.position.lerpVectors(q.a, q.b, e); q.m.position.y = q.a.y + (q.b.y - q.a.y) * e; q.m.quaternion.copy(q.qa).slerp(q.qb, u); const k = q.k * (q.wet && u >= 1 ? 0 : 1 - ss(1.2, 5.5 - 2.5 * wet, q.t)); if (q.wet && u >= 1 && !q.h) { q.h = 1; c.sound.burst?.(5200, .5, .06, 'highpass', .7, 2000); } T0.set(0, HEAD, 0).applyQuaternion(q.m.quaternion).add(q.m.position); if (k > .02) this.shine(q.T, T0, k, dt, t, cam, me, true); else if (!q.out) { q.out = 1; this.off(q.T); this.smoke(T0); } const d = hypot(q.x - me.x, q.z - me.z); q.m.visible = d < 90; if (q.t > 20 && d > 70 || q.t > 900 || this.lying.length > 8) { q.m.removeFromParent(); this.off(q.T); this.lying.splice(i, 1); } }
    this.lamps(dt); const F = r?.fire, n = this.night; let i = 0; const put = (x, y, z, k) => { if (i < MAX) this.at.setXYZW(i++, x, y, z, k); }; for (const q of L) put(q.x, q.y + .16, q.z, q.k * (.35 + .65 * ss(.1, .6, n))); if (F) put(F.x, F.y + .55, F.z, ss(0, 4, F.t) * ss(.15, .6, n)); if (r?.boat.glow.visible && r.boat.group.visible) { _a.copy(r.boat.lamp).applyMatrix4(r.boat.group.matrixWorld); put(_a.x, _a.y, _a.z, .55); }
    for (let j = i; j < MAX; j++) this.at.setW(j, 0); this.at.needsUpdate = true; this.far.visible = i > 0; this.far.material.uniforms.haze.value = .0004 + .010 * (W?.fog || 0) + .002 * wet;
  }
  shine(T, P, k, dt, t, cam, me, seen) {
    const d = hypot(P.x - me.x, P.z - me.z); k *= .92 + .08 * sin(t * 11 + T.n); if (k > .03 && seen && d < 170) this.burn(T, P.x, P.y, P.z, k, cam); else if (T.fl) this.off(T); if (k < .03) return; this.L.push({ T, x: P.x, y: P.y, z: P.z, k });
    if (d < 60 && rnd() < dt * 5) this.c.fx.emit(P.x, P.y + .3, P.z, (rnd() - .5) * .4, .9 + rnd() * .8, (rnd() - .5) * .4, .008, 1.1, [4, 1.7, .4], 1, -.2); if (d < 90 && rnd() < dt * 2) this.c.fx.emit(P.x, P.y + .5, P.z, (rnd() - .5) * .2, .9, (rnd() - .5) * .2, .12, 2.6, [.30, .29, .28], .14, -.1, .3, PUFF);
  }
  smoke(P) { for (let i = 0; i < 4; i++) this.c.fx.emit(P.x, P.y + .1, P.z, (rnd() - .5) * .3, .6 + rnd() * .3, (rnd() - .5) * .3, .12, 2.4, [.5, .5, .5], .22, -.1, .3, PUFF); }
  /** the two nearest light up the sand. They change places softly, and give way to fires that are nearer the eye (lights.js) */
  lamps(dt) { const cam = this.c.camera.position, D = q => hypot(q.x - cam.x, q.z - cam.z) * (q.T.w > .1 ? .8 : 1), best = this.L.filter(q => D(q) < 75).sort((a, b) => D(a) - D(b)).slice(0, 2); for (const q of this.L) { q.T.w += ((best.includes(q) ? 1 : 0) - q.T.w) * min(1, dt * 3); if (q.T.w > .03) this.s.lights?.add?.(q.x, q.y + .1, q.z, .80 * q.k * q.T.w, 1); } }
  /** whoever has a light in his hand stands watch, the others dig and warm themselves */
  last(L) { return this.night > DUSK - .08 && L.some(p => p.torch) ? L.filter(p => !p.torch).concat(L.filter(p => p.torch)) : L; }
  /** she sees fire that moves, a long way off */
  seen(look, me) { const C = this.c.camera.position; return this.night > .3 && (this.L || []).some(q => q.k > .4 && hypot(q.x - me.x, q.z - me.z) < 380 && look(q.x, q.z) && !this.P.hidden(C.x, C.y, C.z, q.x, q.y, q.z)); }
  /** the crew is gone */
  clear(r) { for (const p of r.crew) if (p.torch) { this.off(p.torch); p.torch.m?.removeFromParent(); p.torch = null; } }
  actions(near) { if (this.s.items.torch > 0) return; for (const q of this.lying) if (q.t > 1) near(q.x, q.z, 1.9, 'Pick up the torch', () => { const i = this.lying.indexOf(q); if (i < 0) return; this.lying.splice(i, 1); q.m.removeFromParent(); this.off(q.T); this.s.add('torch', 1); this.c.sound.rustle?.(); this.s.save(); }); }
}
const THWART_ = .36, BQ_ = new Q(), T0 = v(), BELT = new Q().setFromEuler(new THREE.Euler(-.42, 0, -.55));
