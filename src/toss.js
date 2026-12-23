// Coconuts fly. Hold to wind up, let go to throw: they bounce, roll downhill, float, bonk goats, shake more coconuts out of
// palms, and disappear into the Old Man with a gulp.
import * as THREE from 'three';
import { height, offshore, noise } from './island.js';
const V = THREE.Vector3, G = 15, hyp = Math.hypot, rr = (a, b) => a + Math.random() * (b - a), clamp = THREE.MathUtils.clamp, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
let nutG = null, nutM = null;
/** a husked coconut: slightly three-sided, fibrous, with three dark eyes at one end */
export function nutMesh() {
  if (!nutG) { nutG = new THREE.SphereGeometry(.105, 22, 16); const p = nutG.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + .045 * Math.cos(a * 3) * (1 - Math.abs(y) * 5) + (noise(a * 9 + 20, y * 34 + 9) - .5) * .07; p.setXYZ(i, x * k, y * 1.14 * k, z * k); const f = noise(a * 13 + 30, y * 9 + 5) * .6 + noise(a * 40 + 60, y * 26) * .4, eye = y > .070 && [0, 2.09, 4.19].some(e => hyp(x - Math.cos(e) * .036, z - Math.sin(e) * .036) < .017) ? .12 : 1, q = new THREE.Color('#5a3a20').lerp(new THREE.Color('#a47a4c'), f).multiplyScalar(eye); c.push(q.r, q.g, q.b); } nutG.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); nutG.computeVertexNormals(); nutM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }); }
  const m = new THREE.Mesh(nutG, nutM); m.castShadow = true; return m;
}
export class Toss {
  constructor(s) {
    this.s = s; this.live = []; this.on = false; this.k = 0; this.arm = 0; this.fed = 0; this.held = nutMesh(); this.held.visible = false; s.group.add(this.held);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3)); g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(40), 1)); this.dots = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute float a;varying float v;void main(){v=a;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(projectionMatrix[1][1]*34./-m.z,3.,11.);}', fragmentShader: 'varying float v;void main(){float d=length(gl_PointCoord-.5);if(d>.5||v<.01)discard;gl_FragColor=vec4(1.,.96,.86,v*smoothstep(.5,.34,d));}' })); this.dots.frustumCulled = false; this.dots.visible = false; this.dots.renderOrder = 6; s.group.add(this.dots);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.30, .38, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff3dc', transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); this.ring.visible = false; this.ring.renderOrder = 6; s.group.add(this.ring);
  }
  get can() { const s = this.s, c = s.c; return s.tool === 'coconut' && s.items.coconut > 0 && c.playing() && c.mode() !== 'trans' && !c.combo() && !s.ranch.mode && !s.open && !s.panel && !s.rest && s.busy <= 0 && !c.input.photo; }
  /** speed and direction of a throw with wind-up k, along the camera */
  aim(k, out = new V()) { const c = this.s.c, y = c.camYaw(), el = clamp(.62 - c.pitch() * .95, -.35, 1.15), v = 5 + 15 * k, m = c.mover(); return out.set(Math.sin(y) * Math.cos(el) * v + m.x * .7, Math.sin(el) * v, Math.cos(y) * Math.cos(el) * v + m.z * .7); }
  from(out = new V()) { const R = this.s.c.rider; R.hand(1, out); return out; }
  throw(vel, at) {
    const s = this.s, c = s.c; if (!(s.items.coconut > 0)) return; s.items.coconut--; s.dirty = true; const m = nutMesh(), p = this.from().clone(); m.position.copy(p); s.group.add(m); this.live.push({ m, p, v: vel, w: new V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize(), sp: rr(7, 13), t: 0, x0: p.x, z0: p.z, at }); this.arm = .42; c.sound.swish(); c.input.rumble(.3, 90); s.log('toss'); if (!s.items.coconut) c.toast('That was the last one', 1500);
  }
  /** one tap at the rim: straight into the middle of the lake */
  feed() { const s = this.s, c = s.c, R = c.rider.pos; if (s.busy > 0) return; const p = this.from(), y = c.volcano.crater.y, T = 1.35, tx = rr(-1.6, 1.6), tz = rr(-1.6, 1.6); s.busy = .55; c.rider.yaw = Math.atan2(-R.x, -R.z); this.throw(new V((tx - p.x) / T, (y - p.y + .5 * G * T * T) / T, (tz - p.z) / T), 1); }
  update(dt) {
    const s = this.s, c = s.c, I = c.input; this.arm = Math.max(0, this.arm - dt);
    if (this.can && I.pull) { if (!this.on) { this.on = true; this.k = 0; } this.k = Math.min(1, this.k + dt / .85); if (c.mode() === 'walk') c.rider.yaw += turn(c.rider.yaw, c.camYaw()) * Math.min(1, dt * 12); this.preview(); }
    else if (this.on) { const ok = this.can; this.on = false; this.dots.visible = this.ring.visible = false; if (ok) this.throw(this.aim(Math.max(.12, this.k))); this.k = 0; }
    for (let i = this.live.length - 1; i >= 0; i--) if (this.step(this.live[i], dt)) this.live.splice(i, 1);
  }
  preview() {
    const p = this.from(), v = this.aim(Math.max(.12, this.k)), P = this.dots.geometry.attributes.position, A = this.dots.geometry.attributes.a; let hit = null; for (let i = 0; i < 40; i++) { const t = (i + 1) * .065, x = p.x + v.x * t, y = p.y + v.y * t - .5 * G * t * t, z = p.z + v.z * t; if (!hit) { const q = this.s.c.surface(x, z), l = Math.max(q.h, q.water); if (y < l) hit = { x, y: l, z }; } P.setXYZ(i, x, y, z); A.setX(i, hit ? 0 : Math.min(1, i / 4) * .8); } P.needsUpdate = A.needsUpdate = true; this.dots.visible = true; this.ring.visible = !!hit; if (hit) { const e = .3, n = new V(height(hit.x - e, hit.z) - height(hit.x + e, hit.z), 2 * e, height(hit.x, hit.z - e) - height(hit.x, hit.z + e)).normalize(); this.ring.position.set(hit.x, hit.y + .05, hit.z); this.ring.quaternion.setFromUnitVectors(new V(0, 1, 0), offshore(hit.x, hit.z) > -4 ? new V(0, 1, 0) : n); }
  }
  gone(q) { this.s.group.remove(q.m); return true; }
  step(q, dt) {
    const s = this.s, c = s.c, p = q.p, v = q.v, N = 3, h = dt / N; q.t += dt;
    for (let i = 0; i < N; i++) {
      const S = c.surface(p.x, p.z), wet = S.water - S.h > .12; q.v.y -= G * h; p.x += v.x * h; p.y += v.y * h; p.z += v.z * h; const r = hyp(p.x, p.z);
      // down his throat
      if (r < 13 && p.y < c.volcano.crater.y + .1 && c.volcano.crater.y > 40) { this.gulp(p.x, p.z); return this.gone(q); }
      if (r > 12 && r < 90 && p.y < S.h + .3 && c.volcano.tooHot(p.x, p.z)) { for (let k = 0; k < 14; k++) c.fx.emit(p.x, S.h + .2, p.z, rr(-1, 1), rr(1.5, 4), rr(-1, 1), .06, .9, [4, 1.4, .25], 1, 5); c.sound.burst(1800, .7, .22, 'bandpass', .6, 500); return this.gone(q); }
      if (wet && p.y < S.water) { // it floats, low and lazy
        if (!q.wet) { q.wet = 1; c.fx.splash(p.x, S.water, p.z, { x: v.x * .1, z: v.z * .1 }, 3 + Math.abs(v.y) * .4, .9); c.sound.burst(900, .32, .24, 'bandpass', .6, 320); if (!q.land) this.landed(q); } v.y += (S.water - p.y) * 170 * h + G * h * .9; v.multiplyScalar(1 - 2.6 * h); q.sp *= 1 - 1.2 * h; if (q.wet && (q.fl = (q.fl || 0) + h) > 26) return this.gone(q); if (q.fl > 1.6 && S.water - S.h < .8 && offshore(p.x, p.z) < 6) { return this.rest(q, S.water - .05); }
      }
      for (const o of c.solids) { const dx = p.x - o.x, dz = p.z - o.z; if (dx > 2.4 || dx < -2.4 || dz > 2.4 || dz < -2.4) continue; const d = hyp(dx, dz), R = (o.r0 ?? o.r) * (o.tree ? .75 : 1) + .11; if (d > R || p.y > S.h + (o.tree || o.wood ? 7 : (o.h ?? o.r * 1.6))) continue; const nx = dx / (d || 1), nz = dz / (d || 1), k = v.x * nx + v.z * nz; if (k < 0) { v.x -= 1.5 * k * nx; v.z -= 1.5 * k * nz; if (-k > 1.5) { c.sound.thud(); if (o.tree && !o.tree.cut && !o.shaken && o.tree.ms?.length === 3 && -k > 6) { o.shaken = true; c.sound.rustle(); s.dropNut(o.x + rr(-1.1, 1.1), o.z + rr(-1.1, 1.1), 4.5); s.dropNut(o.x + rr(-1.4, 1.4), o.z + rr(-1.4, 1.4), 5.2); c.toast('Two for one!', 1600); s.deeds.hit('two'); } } } p.x = o.x + nx * R; p.z = o.z + nz * R; }
      if (q.t > .12 && !q.bonk) this.bonk(q);
      const gy = c.surface(p.x, p.z).h + .115; if (p.y < gy) {
        const e = .16, n = this.n ??= new V(); n.set(height(p.x - e, p.z) - height(p.x + e, p.z), 2 * e, height(p.x, p.z - e) - height(p.x, p.z + e)).normalize(); p.y = gy; const k = v.dot(n); if (k < 0) { if (!q.land) this.landed(q); const hard = -k; v.addScaledVector(n, -k * (hard > 1.4 ? 1.42 : 1)); v.multiplyScalar(hard > 1.4 ? .74 : 1 - 1.5 * h); if (hard > 1.6) { c.sound.burst(170, .16, Math.min(.5, hard * .05)); c.fx.dust(p.x, gy, p.z, { x: v.x * .1, z: v.z * .1 }, Math.min(6, hard)); } } const l = hyp(v.x, v.z); q.sp = l / .12; if (l > .05) q.w.set(v.z / l, 0, -v.x / l); if (v.length() < .55 && n.y > .93 || q.t > 14) return this.rest(q, gy);
      }
    }
    q.m.position.copy(p); q.m.rotateOnWorldAxis(q.w, q.sp * dt); return false;
  }
  rest(q, y) { const s = this.s; if (!q.land) this.landed(q); (s.nuts ??= []).push({ m: q.m, x: q.p.x, z: q.p.z, y, v: 0 }); q.m.position.set(q.p.x, y, q.p.z); return true; }
  landed(q) { q.land = 1; const d = hyp(q.p.x - q.x0, q.p.z - q.z0); if (d > 30) { this.s.deeds.hit('arm'); this.s.c.toast(`${Math.round(d)} metres!`, 1800); } }
  bonk(q) {
    const s = this.s, c = s.c, p = q.p; for (const g of c.animals().goats) if (!g.dead && Math.abs(g.pos.x - p.x) < .7 && hyp(g.pos.x - p.x, g.pos.z - p.z) < .55 * (g.kid ? .7 : 1) && p.y - g.pos.y < 1.05) { q.bonk = 1; q.v.multiplyScalar(-.3); q.v.y = 2.5; c.sound.thud(); c.sound.bleat(g.kid, 1); g.scare = 4; g.flee?.(p); s.deeds.hit('bonk'); c.toast('Sorry! Sorry!', 1600); return; }
    for (const H of c.herd()) if (H !== c.ridden() && Math.abs(H.pos.x - p.x) < 1.3 && hyp(H.pos.x - p.x, H.pos.z - p.z) < .75 && p.y - H.pos.y < 1.9) { q.bonk = 1; q.v.multiplyScalar(-.3); c.sound.thud(); H.wild ? H.scare = 5 : c.sound.snort(); if (!H.wild) c.toast(`${H.name} is not impressed`, 1800); return; }
    for (const k of c.wild.crabs) if (!k.off && hyp(k.p.x - p.x, k.p.z - p.z) < 2 && p.y - k.p.y < 1) k.dig = Math.max(k.dig, .06);
  }
  /** the Old Man eats, thinks about it, and burps */
  gulp(x, z) {
    const s = this.s, c = s.c, V_ = c.volcano, y = V_.crater.y; this.fed++; V_.crater.gulp(x, z); c.sound.burst(420, .7, .5, 'lowpass', .7, 90); c.sound.burst(2400, 1.4, .16, 'bandpass', .5, 700); for (let i = 0; i < 46; i++) { const a = rr(0, 6.283), r = rr(.4, 3.4); c.fx.emit(x, y + .2, z, Math.cos(a) * r, rr(4, 10), Math.sin(a) * r, rr(.05, .13), 1.7, [4.4, rr(1, 2.2), .22], 1, 9.5); }
    c.lookAt?.(0, 0, 2.6); s.deeds.hit('coco'); s.log('fedhim'); if (this.fed % 5 !== 0) V_.soothe = Math.min(.8, V_.soothe + .03); setTimeout(() => { if (!c.playing()) return; V_.burp(c.fx, c.sound); c.toast(['He swallowed it whole. Then he burped.', 'He seems to like those', 'Another burp. Excuse you.', 'I think he is smiling', 'He would like something else now, please'][(this.fed - 1) % 5], 3600); }, 1250);
  }
  pose() {
    const s = this.s, R = s.c.rider, walk = s.c.mode() === 'walk', show = s.tool === 'coconut' && s.items.coconut > 0 && !s.rest && s.c.mode() !== 'trans' && !s.fish.on && !s.petting; this.held.visible = show && this.arm < .05 || this.on; if (!this.on && !(this.arm > 0)) { if (show) { R.follow(0); R.hand(1, this.held.position); this.held.position.y -= .06; } return; }
    const yaw = s.c.camYaw(), base = walk ? R.yaw : R.root.rotation.y, back = this.on ? .35 + .65 * this.k : Math.max(0, (this.arm - .30) / .12), T = clamp(turn(base, yaw), -1.6, 1.6); R.torso.rotation.y = T + back * .38 - (this.on ? 0 : Math.sin((.42 - this.arm) / .42 * Math.PI) * .5); R.torso.rotation.x += this.on ? -.10 * back : .22 * Math.sin((.42 - this.arm) / .42 * Math.PI); const f = this.on ? 0 : Math.min(1, (.42 - this.arm) / .16), h = new V(.24 - .10 * f, .52 + .10 * back - .22 * f, -.20 * back + .50 * f); R.ik(R.arms[1], h, new V(1, -.1, -.5), .27, .25); R.ik(R.arms[0], new V(-.16, .34, .34), new V(-1, -.5, -.1), .27, .25); R.follow(0); if (this.on) { R.hand(1, this.held.position); this.held.position.y += .07; }
  }
}
