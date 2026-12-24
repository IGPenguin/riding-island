// Coconuts and stones fly. Hold to wind up, let go to throw: they bounce, roll downhill, bonk goats, shake coconuts out of palms,
// and disappear into the volcano with a gulp. Coconuts float. A flat stone, thrown low, skips over the water.
import * as THREE from 'three';
import { palm } from './rider.js';
import { height, offshore, noise, share, fresh } from './island.js';
import { reserved } from './shade.js';
const V = THREE.Vector3, G = 15, hyp = Math.hypot, rr = (a, b) => a + Math.random() * (b - a), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, REL = .13, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
let nutG = null, nutM = null;
/** a husked coconut: slightly three-sided, fibrous, with three dark eyes at one end */
export function nutMesh() {
  if (!nutG) { nutG = new THREE.SphereGeometry(.105, 22, 16); const p = nutG.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + .045 * Math.cos(a * 3) * (1 - Math.abs(y) * 5) + (noise(a * 9 + 20, y * 34 + 9) - .5) * .07; p.setXYZ(i, x * k, y * 1.14 * k, z * k); const f = noise(a * 13 + 30, y * 9 + 5) * .6 + noise(a * 40 + 60, y * 26) * .4, eye = y > .070 && [0, 2.09, 4.19].some(e => hyp(x - Math.cos(e) * .036, z - Math.sin(e) * .036) < .017) ? .12 : 1, q = new THREE.Color('#5a3a20').lerp(new THREE.Color('#a47a4c'), f).multiplyScalar(eye); c.push(q.r, q.g, q.b); } nutG.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); nutG.computeVertexNormals(); nutM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }); }
  const m = new THREE.Mesh(nutG, nutM); m.castShadow = true; return m;
}
let stG = null, stM = null; const STONE = ['#8f857a', '#6f6a66', '#a08a72', '#b3a593', '#7b5f50'];
/** a flat pebble, worn by the sea */
export function stoneGeo() { if (stG) return stG; stG = new THREE.IcosahedronGeometry(1, 3); const p = stG.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (noise(x * 1.6 + 9, z * 1.6 + y + 4) - .5) * .34; p.setXYZ(i, x * k * .062, y * k * .030, z * k * .050); const v = .78 + .4 * noise(x * 7 + 20, z * 7 + y * 5 + 20); c.push(v, v, v); } stG.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); stG.computeVertexNormals(); stM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 }); return stG; }
export function stoneMesh(col = STONE[(Math.random() * 5) | 0]) { stoneGeo(); const m = new THREE.Mesh(stG, (stM.kids ??= {})[col] ??= Object.assign(stM.clone(), { color: new THREE.Color(col) })); m.castShadow = true; return m; }
export const FLY = { coconut: { r: .10, up: .62, v0: 5, v1: 15, soft: .42, make: () => nutMesh() }, stone: { r: .035, up: .27, v0: 8, v1: 17, soft: .30, make: () => stoneMesh() } };
/** loose stones to pick up: thick along the tide line, thinner in the dry country and below the Lookout */
class Pebbles {
  constructor(s) {
    this.s = s; this.l = []; for (let t = 0; t < 16000 && this.l.length < 400; t++) { const a = rr(0, 6.283), r = Math.sqrt(Math.random()) * 462, x = Math.cos(a) * r, z = Math.sin(a) * r, o = offshore(x, z); if (o > -1.5 || fresh(x, z) < .6 || r < 95 || reserved(x, z, .5)) continue; const k = o > -13 ? 1 : share('dune', x, z) * .30 + share('high', x, z) * .45; if (Math.random() > k * 1.1) continue; this.l.push({ x, z, y: height(x, z), s: rr(.8, 1.5), yaw: rr(0, 6.28), c: new THREE.Color(STONE[(Math.random() * 5) | 0]), back: 0 }); }
    this.M = new THREE.InstancedMesh(stoneGeo(), stM, 70); this.M.receiveShadow = true; this.M.frustumCulled = false; this.M.count = 0; this.M.setColorAt(0, new THREE.Color()); s.group.add(this.M); this.t = 0; this.o = new THREE.Object3D();
  }
  update(dt, me, T) { if ((this.t -= dt) > 0) return; this.t = .5; let n = 0; const o = this.o, up = new V(0, 1, 0), q = new THREE.Quaternion(), N = new V(); for (const p of this.l) { if (p.back > T) continue; if (n >= 70 || Math.abs(p.x - me.x) > 42 || Math.abs(p.z - me.z) > 42) continue; const e = .2; N.set(height(p.x - e, p.z) - height(p.x + e, p.z), 2 * e, height(p.x, p.z - e) - height(p.x, p.z + e)).normalize(); o.position.set(p.x, p.y + .012, p.z); o.quaternion.setFromUnitVectors(up, N).multiply(q.setFromAxisAngle(up, p.yaw)); o.scale.setScalar(p.s); o.updateMatrix(); this.M.setMatrixAt(n, o.matrix); this.M.setColorAt(n++, p.c); } this.M.count = n; this.M.visible = n > 0; this.M.instanceMatrix.needsUpdate = this.M.instanceColor.needsUpdate = true; }
  near(R, T) { let b = null, d = 1.5; for (const p of this.l) if (p.back <= T && Math.abs(p.x - R.x) < d && Math.abs(p.z - R.z) < d) { const e = hyp(p.x - R.x, p.z - R.z); if (e < d) { d = e; b = p; } } return b; }
}
export class Toss {
  constructor(s) {
    this.s = s; this.live = []; this.on = false; this.k = 0; this.arm = 0; this.fed = 0; this.hold = { coconut: nutMesh(), stone: stoneMesh(STONE[0]) }; for (const k in this.hold) { this.hold[k].visible = false; s.group.add(this.hold[k]); } this.pebbles = new Pebbles(s);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3)); g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(40), 1)); this.dots = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute float a;varying float v;void main(){v=a;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(projectionMatrix[1][1]*34./-m.z,3.,11.);}', fragmentShader: 'varying float v;void main(){float d=length(gl_PointCoord-.5);if(d>.5||v<.01)discard;gl_FragColor=vec4(1.,.96,.86,v*smoothstep(.5,.34,d));}' })); this.dots.frustumCulled = false; this.dots.visible = false; this.dots.renderOrder = 6; s.group.add(this.dots);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.30, .38, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff3dc', transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); this.ring.visible = false; this.ring.renderOrder = 6; s.group.add(this.ring);
  }
  /** what is in her hand to throw, if anything */
  get kind() { const t = this.s.tool; return FLY[t] && this.s.items[t] > 0 ? t : null; }
  get held() { return this.hold[this.s.tool] || this.hold.coconut; }
  get can() { const s = this.s, c = s.c; return this.kind && !this.go && c.playing() && c.mode() !== 'trans' && !c.combo() && !s.ranch.mode && !s.open && !s.panel && !s.rest && s.busy <= 0 && !c.input.photo; }
  /** speed and direction of a throw with wind-up k, along the camera */
  aim(k, out = new V()) { const c = this.s.c, F = FLY[this.kind] || FLY.coconut, y = c.camYaw(), el = clamp(F.up - c.pitch() * .95, -.35, 1.15), v = F.v0 + F.v1 * k, m = c.mover(); return out.set(Math.sin(y) * Math.cos(el) * v + m.x * .7, Math.sin(el) * v, Math.cos(y) * Math.cos(el) * v + m.z * .7); }
  from(out = new V()) { const R = this.s.c.rider; R.hand(0, out); return out; }
  /** where the hand will be when it lets go: in front, high for a coconut, low for a stone */
  exit() { const c = this.s.c, R = c.rider, walk = c.mode() === 'walk', T = clamp(turn(walk ? R.yaw : R.root.rotation.y, c.camYaw()), -1.6, 1.6), low = this.kind === 'stone' ? clamp(c.pitch() * .95 / .3, 0, 1) : 0, h = R.hips.position, x = -.16, z = .42; return R.root.localToWorld(new V(h.x + x * Math.cos(T) + z * Math.sin(T), h.y + .06 + lerp(.57, .10, low), h.z - x * Math.sin(T) + z * Math.cos(T))); }
  throw(vel, at, kind = this.kind || 'coconut') {
    const s = this.s, c = s.c; if (!(s.items[kind] > 0)) return; s.items[kind]--; s.dirty = true; const m = kind === 'stone' ? stoneMesh(STONE[0]) : nutMesh(), p = this.from().clone(); m.position.copy(p); s.group.add(m); this.live.push({ m, p, k: kind, F: FLY[kind], v: vel, w: kind === 'stone' ? new V(0, 1, 0) : new V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize(), sp: kind === 'stone' ? 26 : rr(7, 13), t: 0, x0: p.x, z0: p.z, at }); this.arm = .42; c.sound.swish(); c.input.rumble(.3, 90); s.log('toss'); if (!s.items[kind]) c.toast('That was the last one.', 1500);
  }
  /** one tap at the rim: straight into the middle of the lake */
  feed() { const s = this.s, c = s.c, R = c.rider.pos; if (s.busy > 0) return; const y = c.volcano.crater.y, T = 1.35, tx = rr(-1.6, 1.6), tz = rr(-1.6, 1.6); s.busy = .55; c.rider.yaw = Math.atan2(-R.x, -R.z); this.go = { t: REL * 2, k: 'coconut', at: 1, v: () => { const p = this.from(); return new V((tx - p.x) / T, (y - p.y + .5 * G * T * T) / T, (tz - p.z) / T); } }; }
  update(dt) {
    const s = this.s, c = s.c, I = c.input; this.pebbles.update(dt, c.me(), c.time()); this.arm = Math.max(0, this.arm - dt);
    if (this.can && I.pull) { if (!this.on) { this.on = true; this.k = 0; } this.k = Math.min(1, this.k + dt / .85); if (c.mode() === 'walk') c.rider.yaw += turn(c.rider.yaw, c.camYaw()) * Math.min(1, dt * 12); this.preview(); }
    else if (this.on) { const ok = this.can; this.on = false; this.dots.visible = this.ring.visible = false; if (ok) { const v = this.aim(Math.max(.12, this.k)); this.go = { t: REL, k: this.kind, v: () => v }; } this.k = 0; }
    if (this.go && (this.go.t -= dt) <= 0) { const g = this.go; this.go = null; this.last = g.k; this.throw(g.v(), g.at, g.k); } // the arm comes over first, then it leaves the hand
    for (let i = this.live.length - 1; i >= 0; i--) if (this.step(this.live[i], dt)) this.live.splice(i, 1);
  }
  preview() {
    const p = this.exit(), v = this.aim(Math.max(.12, this.k)), P = this.dots.geometry.attributes.position, A = this.dots.geometry.attributes.a; let hit = null; for (let i = 0; i < 40; i++) { const t = (i + 1) * .065, x = p.x + v.x * t, y = p.y + v.y * t - .5 * G * t * t, z = p.z + v.z * t; if (!hit) { const q = this.s.c.surface(x, z), l = Math.max(q.h, q.water); if (y < l) hit = { x, y: l, z }; } P.setXYZ(i, x, y, z); A.setX(i, hit ? 0 : Math.min(1, i / 4) * .8); } P.needsUpdate = A.needsUpdate = true; this.dots.visible = true; this.ring.visible = !!hit; if (hit) { const e = .3, n = new V(height(hit.x - e, hit.z) - height(hit.x + e, hit.z), 2 * e, height(hit.x, hit.z - e) - height(hit.x, hit.z + e)).normalize(); this.ring.position.set(hit.x, hit.y + .05, hit.z); this.ring.quaternion.setFromUnitVectors(new V(0, 1, 0), offshore(hit.x, hit.z) > -4 ? new V(0, 1, 0) : n); }
  }
  gone(q) { this.s.group.remove(q.m); return true; }
  step(q, dt) {
    const s = this.s, c = s.c, p = q.p, v = q.v, N = 3, h = dt / N; q.t += dt;
    for (let i = 0; i < N; i++) {
      const S = c.surface(p.x, p.z), wet = S.water - S.h > .12; q.v.y -= G * h; p.x += v.x * h; p.y += v.y * h; p.z += v.z * h; const r = hyp(p.x, p.z);
      // down his throat
      if (r < 13 && p.y < c.volcano.crater.y + .1 && c.volcano.crater.y > 40) { if (q.k === 'stone') { c.volcano.crater.gulp(p.x, p.z); c.sound.burst(700, .4, .25, 'lowpass', .7, 140); if (!this.plop) { this.plop = 1; c.toast('A stone. It didn’t even notice.', 2400); } } else this.gulp(p.x, p.z); return this.gone(q); }
      if (r > 12 && r < 90 && p.y < S.h + .3 && c.volcano.tooHot(p.x, p.z)) { for (let k = 0; k < 14; k++) c.fx.emit(p.x, S.h + .2, p.z, rr(-1, 1), rr(1.5, 4), rr(-1, 1), .06, .9, [4, 1.4, .25], 1, 5); c.sound.burst(1800, .7, .22, 'bandpass', .6, 500); return this.gone(q); }
      if (wet && p.y < S.water && q.k === 'stone') { // a flat, fast stone skips; a slow or steep one is gone
        const f = hyp(v.x, v.z); q.t0 ??= q.t; if (f > 5.5 && -v.y < f * .55) { q.skip = (q.skip || 0) + 1; p.y = S.water + .02; v.y = Math.min(2.6, -v.y * .42 + .75); const a = rr(-.06, .06), x = v.x, k_ = rr(.70, .86); v.x = (v.x * Math.cos(a) - v.z * Math.sin(a)) * k_; v.z = (x * Math.sin(a) + v.z * Math.cos(a)) * k_; c.fx.splash(p.x, S.water, p.z, { x: v.x / f, z: v.z / f }, 2.4, .45); c.sound.burst(1500 + q.skip * 130, .09, .20, 'bandpass', 1.4, 900); if (q.skip === 5) s.deeds.hit('skip'); continue; }
        c.fx.splash(p.x, S.water, p.z, { x: 0, z: 0 }, 2.2, .6); c.sound.burst(760, .22, .22, 'bandpass', .8, 260); if (q.skip > 1) { c.toast(`${q.skip} skips!`, 1800); this.best = Math.max(this.best || 0, q.skip); } return this.gone(q);
      }
      if (wet && p.y < S.water) { // it floats, low and lazy
        if (!q.wet) { q.wet = 1; c.fx.splash(p.x, S.water, p.z, { x: v.x * .1, z: v.z * .1 }, 3 + Math.abs(v.y) * .4, .9); c.sound.burst(900, .32, .24, 'bandpass', .6, 320); if (!q.land) this.landed(q); } v.y += (S.water - p.y) * 170 * h + G * h * .9; v.multiplyScalar(1 - 2.6 * h); q.sp *= 1 - 1.2 * h; if (q.wet && (q.fl = (q.fl || 0) + h) > 26) return this.gone(q); if (q.fl > 1.6 && S.water - S.h < .8 && offshore(p.x, p.z) < 6) { return this.rest(q, S.water - .05); }
      }
      for (const o of c.solids) { let dx = p.x - o.x, dz = p.z - o.z, X = o.x, Z = o.z, R0 = o.r0 ?? o.r; const rad = q.F.r, up = o.tree && !o.tree.cut, w = up ? 8 : 2.4; if (dx > w || dx < -w || dz > w || dz < -w) continue; if (up) { const t = s.stemAt(o, p.y); if (!t) continue; X = t.x; Z = t.z; dx = p.x - X; dz = p.z - Z; R0 = t.r; } /* palms lean: what counts is where the trunk is at that height */ const d = hyp(dx, dz), R = R0 + rad; if (d > R || !up && p.y > S.h + (o.wood ? 7 : o.tree ? .5 : (o.h ?? o.r * 1.6))) continue; const nx = dx / (d || 1), nz = dz / (d || 1), k = v.x * nx + v.z * nz; if (k < 0) { v.x -= 1.5 * k * nx; v.z -= 1.5 * k * nz; if (-k > 1.5) { c.sound.thud(); if (o.tree && !o.tree.cut && !o.shaken && o.tree.ms?.length === 3 && -k > 6) { o.shaken = true; c.sound.rustle(); s.dropNut(o.x + rr(-1.1, 1.1), o.z + rr(-1.1, 1.1), 4.5); if (q.k === 'coconut') { s.dropNut(o.x + rr(-1.4, 1.4), o.z + rr(-1.4, 1.4), 5.2); c.toast('Two for one!', 1600); s.deeds.hit('two'); } else c.toast('Good shot!', 1300); } } } p.x = X + nx * R; p.z = Z + nz * R; }
      if (q.t > .12 && !q.bonk) this.bonk(q);
      const gy = c.surface(p.x, p.z).h + q.F.r; if (p.y < gy) {
        const e = .16, n = this.n ??= new V(); n.set(height(p.x - e, p.z) - height(p.x + e, p.z), 2 * e, height(p.x, p.z - e) - height(p.x, p.z + e)).normalize(); p.y = gy; const k = v.dot(n); if (k < 0) { if (!q.land) this.landed(q); const hard = -k; v.addScaledVector(n, -k * (hard > 1.4 ? 1 + q.F.soft : 1)); v.multiplyScalar(hard > 1.4 ? .74 : 1 - 1.5 * h); if (hard > 1.6) { c.sound.burst(170, .16, Math.min(.5, hard * .05)); c.fx.dust(p.x, gy, p.z, { x: v.x * .1, z: v.z * .1 }, Math.min(6, hard)); } } const l = hyp(v.x, v.z); q.sp = l / (q.F.r + .02); if (l > .05) q.w.set(v.z / l, 0, -v.x / l); if (v.length() < .55 && n.y > .93 || q.t > 14) return this.rest(q, gy);
      }
    }
    q.m.position.copy(p); q.m.rotateOnWorldAxis(q.w, q.sp * dt); return false;
  }
  rest(q, y) { const s = this.s; if (!q.land) this.landed(q); if (q.k === 'stone') q.m.quaternion.setFromAxisAngle(new V(0, 1, 0), rr(0, 6)); (s.nuts ??= []).push({ m: q.m, k: q.k, x: q.p.x, z: q.p.z, y, v: 0 }); q.m.position.set(q.p.x, y, q.p.z); return true; }
  landed(q) { q.land = 1; const d = hyp(q.p.x - q.x0, q.p.z - q.z0); if (d > (q.k === 'stone' ? 45 : 30)) { if (q.k === 'coconut') this.s.deeds.hit('arm'); this.s.c.toast(`${Math.round(d)} metres!`, 1800); } }
  bonk(q) {
    const s = this.s, c = s.c, p = q.p; for (const g of c.animals().goats) if (!g.dead && Math.abs(g.pos.x - p.x) < .7 && hyp(g.pos.x - p.x, g.pos.z - p.z) < .55 * (g.kid ? .7 : 1) && p.y - g.pos.y < 1.05) { q.bonk = 1; q.v.multiplyScalar(-.3); q.v.y = 2.5; c.sound.thud(); c.sound.bleat(g.kid, 1); g.scare = 4; g.flee?.(p); if (q.k === 'coconut') s.deeds.hit('bonk'); c.toast('Sorry! Sorry!', 1600); return; }
    for (const H of c.herd()) if (H !== c.ridden() && Math.abs(H.pos.x - p.x) < 1.3 && hyp(H.pos.x - p.x, H.pos.z - p.z) < .75 && p.y - H.pos.y < 1.9) { q.bonk = 1; q.v.multiplyScalar(-.3); c.sound.thud(); H.wild ? H.scare = 5 : c.sound.snort(); if (!H.wild) c.toast(`${H.name} isn’t impressed.`, 1800); return; }
    for (const k of c.wild.snakes) if (!k.dead && !k.gone && hyp(k.p.x - p.x, k.p.z - p.z) < 1.3 && p.y - k.p.y < .8) { k.want = 0; k.coil = Math.min(k.coil, .3); k.hit = 9; k.dir = Math.atan2(k.p.x - c.me().x, k.p.z - c.me().z); k.t = 12; k.v = 1.6; q.bonk = 1; c.sound.hiss_(false, .8); c.toast('Off it goes.', 1500); return; }
    for (const k of c.wild.crabs) if (!k.off && hyp(k.p.x - p.x, k.p.z - p.z) < 2 && p.y - k.p.y < 1) k.dig = Math.max(k.dig, .06);
  }
  /** the volcano eats, thinks about it, and burps */
  gulp(x, z) {
    const s = this.s, c = s.c, V_ = c.volcano, y = V_.crater.y; this.fed++; V_.crater.gulp(x, z); c.sound.burst(420, .7, .5, 'lowpass', .7, 90); c.sound.burst(2400, 1.4, .16, 'bandpass', .5, 700); for (let i = 0; i < 46; i++) { const a = rr(0, 6.283), r = rr(.4, 3.4); c.fx.emit(x, y + .2, z, Math.cos(a) * r, rr(4, 10), Math.sin(a) * r, rr(.05, .13), 1.7, [4.4, rr(1, 2.2), .22], 1, 9.5); }
    c.lookAt?.(0, 0, 2.6); s.deeds.hit('coco'); s.log('fedhim'); if (this.fed % 5 !== 0) V_.soothe = Math.min(.8, V_.soothe + .03); setTimeout(() => { if (!c.playing()) return; V_.burp(c.fx, c.sound); c.toast(['Swallowed whole. Then a burp.', 'It seems to like those.', 'Another burp. Excuse you!', 'I think the volcano is smiling.', 'I think it would like something else now.'][(this.fed - 1) % 5], 3600); }, 1250);
  }
  /** wind up behind the ear, step into it, let go with the arm long and follow through; a stone for the water goes low, from the hip */
  pose(torch) {
    const s = this.s, R = s.c.rider, walk = s.c.mode() === 'walk', stone = (this.on ? this.kind : this.go?.k || this.last) === 'stone', yaw = s.c.camYaw(), base = walk ? R.yaw : R.root.rotation.y, T = clamp(turn(base, yaw), -1.6, 1.6), el = .62 - s.c.pitch() * .95, side = stone ? clamp((.62 - el) / .3, 0, 1) : 0, k = this.on ? .45 + .55 * this.k : 1, u = this.on ? 0 : this.go ? 1 - Math.max(0, this.go.t) / REL : 1, f = this.on || this.go ? 0 : clamp(1 - this.arm / .42, 0, 1), mix = (a, b) => new V(...a).lerp(new V(...b), side), e = u * u * (3 - 2 * u);
    const A = mix([-.345, .455, -.08 - .10 * k], [-.42, .10, -.17 * k]), B = mix([-.20, .60, .40], [-.26, .10, .42]), C = mix([.02, .16, .46], [.16, .22, .38]), p = A.clone().lerp(B, e).add(mix([-.05, .12, 0], [-.10, -.03, 0]).multiplyScalar(Math.sin(e * Math.PI) * .7)).lerp(C, f * f * (3 - 2 * f)), oa = mix([.10, .55, .85], [.35, .90, .25]), ob = mix([.05, -.25, 1], [.80, .45, .45]), oc = mix([.2, -1, .1], [.3, -.8, -.4]), out = oa.lerp(ob, e).lerp(oc, f), za = mix([.10, .85, -.50], [-.80, -.10, -.45]), zb = mix([.05, 1, .15], [-.10, .05, 1]), zc = mix([.3, -.25, 1], [.9, .1, .5]), z = za.lerp(zb, e).lerp(zc, f);
    const open = Math.sin(f * Math.PI), tw = this.on ? -.52 * k : lerp(-.52, .40, e) - .28 * f; R.calm = 1; if (walk) { R.hips.rotation.y += tw * .35; R.hips.position.z += (this.on ? -.03 : .06 * e * (1 - f)); R.crouch(side * .07 * (1 - f) + .02, side * .06); } R.torso.rotation.set((this.on ? -.08 * k : lerp(-.08, .20, e) - .16 * f) + side * .12, T + tw * (walk ? .75 : 1), side * -.12 * (1 - f)); R.head.rotation.set(.02, clamp(-tw * .9, -.6, .6), 0);
    R.hold(0, p, palm(0, out, z), f > .02 ? 'relax' : stone ? 'stone' : 'nut', mix([-1, -.15 - e * .3, -.45], [-.9, -.35, -.8])); if (!torch) { s.hands.on.free = walk ? 1 : 0; if (walk) R.hold(1, new V(.20 + .04 * e, lerp(.38, .10, e), lerp(.40, .06, e)), palm(1, new V(-.2, -1, .15), new V(-.05, .15 - e * .6, 1)), 'relax', new V(.9, -.6, -.3)); } s.hands.on.nut = this.on || this.go ? 1 : 0; R.settle = this.on ? .26 : .10; R.act += this.on ? '|wind' : this.go ? '|hurl' : '|let';
  }
}
