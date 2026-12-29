// The smallest company. A butterfly takes her hand for a flower when she stands still for long enough, a lizard is quicker than she is
// (most of it), and a hermit crab can be picked up, house and all.
import * as THREE from 'three';
import { height, offshore, fresh } from './island.js';
import { palm } from './rider.js';
const V = THREE.Vector3, { sin, cos, min, max, atan2, hypot: hyp } = Math, clamp = THREE.MathUtils.clamp, rr = (a, b) => a + Math.random() * (b - a), wrap = a => atan2(sin(a), cos(a)), pick = l => l[(Math.random() * l.length) | 0];
export class Tiny {
  constructor(s) { this.s = s; this.fly = null; this.still = 0; this.next = 0; this.look = 0; this.up = 0; this.held = null; this.tail = null; this.at = new V(); this.back = new V(); }
  get c() { return this.s.c; }
  /** one of her hands is taken by something small */
  get busy() { return this.up > 0 || !!this.held; }
  /** the hand that is free for it: the left one, unless it carries something */
  hand() { const h = this.s.hands, o = h.on || {}, left = !(o.torch || this.s.tool === 'bow' && this.s.items.bow || o.lead && this.s.ropeSide); return left ? 1 : 0; }
  /** a place on that hand, in the world: 'nail' on the first knuckle, from outside; 'palm' in the middle of the open hand */
  spot(i, where, out) { const R = this.c.rider, H = R.H[i], q = H.h.q.clone().multiply(H.h.bq.clone().invert()), b = this.back.copy(H.x).multiplyScalar(i ? 1 : -1).applyQuaternion(q); if (where === 'palm') out.copy(R.G[i].p).addScaledVector(b, .016); else out.copy(R.J[H.S + 'HandIndex2'].p).addScaledVector(b, .0075); return out.applyMatrix4(R.root.matrixWorld); }
  // ---- what the button offers ----
  actions(near, R) {
    const s = this.s, c = this.c, W = c.wild, face = p => { c.rider.yaw = atan2(p.x - R.x, p.z - R.z); }; if (this.held || s.hens.held) return;
    const B = s.story.boat, boat = B?.visible ? B.position : null; // the captain and the post come before any crab
    for (const q of W.herms) if (q.p.x < 9000 && !(Math.abs(q.p.y - R.y) > 2) && !(boat && hyp(boat.x - q.p.x, boat.z - q.p.z) < 6) && !s.builds.some(b => ['bed', 'tent', 'shelter', 'fire'].includes(b.id) && hyp(b.x - q.p.x, b.z - q.p.z) < 4)) near(q.p.x, q.p.z, 1.45, 'Pick up the hermit crab', () => { s.busy = .5; face(q.p); q.hide = 1; q.wait = 9; s.hands.take(q.p.x, q.p.y + .03, q.p.z, () => { c.sound.tick?.(); this.take('herm', q, 6); if (!s.flags.hermit) { s.flag('hermit'); c.think('Somebody is home.', 2600); } else if (Math.random() < .4) c.think(pick(['It looks at me. I look at it.', 'A nice house. Bit small.', 'No rent, no neighbours. I see the appeal.']), 2600); }); });
    for (const q of W.lizs) if (q.p.x < 9000 && !(q.run > 0)) near(q.p.x, q.p.z, 1.6, 'Catch the lizard', () => { s.busy = .5; face(q.p); q.run = 0; q.t = 3; s.hands.take(q.p.x, q.p.y + .03, q.p.z, () => this.grab(q)); });
    const T = this.tail; if (T) near(T.m.position.x, T.m.position.z, 1.6, 'Take the tail', () => { s.busy = .4; s.hands.take(T.m.position.x, T.m.position.y, T.m.position.z, () => { this.lose(); s.add('tail'); s.log('tail'); if (!s.flags.tail) { s.flag('tail'); c.toast('Still twitching. The fish will love it.', 3000); } }); });
  }
  /** a lizard is mostly tail, and that is the part that stays */
  grab(q) {
    const s = this.s, c = this.c, me = c.me(); c.sound.rustle(); if (q.cut || s.flags.tailed && Math.random() < .45) { if (Math.random() < .6) { this.take('liz', q, 5); if (!s.flags.lizard) { s.flag('lizard'); c.think('Got you! And now?', 2600); } else if (Math.random() < .4) c.think(pick(['Its heart goes like a sewing machine.', 'Don’t look at me like that.']), 2600); return; } q.run = 1.1; q.wy = atan2(q.p.x - me.x, q.p.z - me.z) + rr(-.6, .6); return c.toast('Too quick for me.', 1600); }
    const x = q.p.x - sin(q.yaw) * .11 * q.s, z = q.p.z - cos(q.yaw) * .11 * q.s; q.cut = 1; q.run = 1.2; q.wy = atan2(q.p.x - me.x, q.p.z - me.z) + rr(-.6, .6); this.drop(x, z, q.yaw, q.s); if (!s.flags.tailed) { s.flag('tailed'); c.think('It ran. Its tail stayed.', 3000); }
  }
  take(k, q, t) { this.held = { k, q, t, T: 0, i: this.hand() }; q.held = 1; this.let(); }
  /** down onto the ground in front of her, and off it goes */
  put() { const h = this.held, R = this.c.rider, q = h.q; let x = R.pos.x + sin(R.yaw) * .55, z = R.pos.z + cos(R.yaw) * .55; if (offshore(x, z) > -2.2 || fresh(x, z) < .4) { x = R.pos.x; z = R.pos.z; } this.held = null; const off = () => { q.held = 0; q.p.set(x, height(x, z), z); q.yaw = q.wy = R.yaw + rr(-.7, .7); q.v = 0; if (h.k === 'liz') q.run = 1.1; else { q.hide = 1; q.wait = 1.5; } }; if (this.c.mode() !== 'walk' || this.s.hands.reach || this.s.busy > .1) return off(); q.held = 1; this.down = { q, t: 0, off }; this.s.busy = .4; this.s.hands.take(x, height(x, z) + .03, z, () => { this.down = null; off(); }); }
  // ---- the tail on the sand ----
  drop(x, z, yaw, s) {
    this.lose(); const g = new THREE.CylinderGeometry(.0052, .0006, .085, 6, 12).rotateX(-Math.PI / 2), m = new THREE.Mesh(g, this.mat ??= new THREE.MeshStandardMaterial({ color: '#5b4a30', roughness: .7 })); m.position.set(x, height(x, z) + .006, z); m.rotation.y = yaw + Math.PI; m.scale.setScalar(s * 1.15); m.castShadow = true; m.userData.b = g.attributes.position.array.slice(); this.s.group.add(m); this.tail = { m, t: 0 };
  }
  lose() { const T = this.tail; if (!T) return; this.s.group.remove(T.m); T.m.geometry.dispose(); this.tail = null; }
  // ---- the butterfly ----
  let() { const f = this.fly; if (!f) return; this.fly = null; f.her = 0; f.rest = 0; f.t = 1.2; f.v.set(rr(-.8, .8), 1.5, rr(-.8, .8)); this.next = this.c.time() + rr(60, 110); }
  /** standing about, hands more or less free, on a day that butterflies like */
  get quiet() { if (this.s.ring.on || this.s.family.still || this.s.healer?.posing || this.s.body?.g) return false; const s = this.s, c = this.c, R = c.rider, w = c.weather, h = s.hands; return c.mode() === 'walk' && R.speed < .05 && !s.rest && !s.panel && !s.open && !(s.busy > 0) && !(s.swing > 0) && !s.aiming && !h.reach && !(h.wh > 0) && !(h.eatT > 0) && !s.toss.on && !s.fish.on && !s.petting && !s.care.g && !s.hens.held && !s.bird.offer && !s.torchUp && !s.glass.on && !c.combo() && !this.held && !this.down && !(s.hunt.tune > 0) && c.depth() < .2 && w.night < .25 && w.rain < .2; }
  update(dt, t) {
    const s = this.s, c = this.c, R = c.rider, f = this.fly; if (!c.playing()) return;
    if (!this.quiet) { this.still = 0; if (f) this.let(); } else this.still += dt; this.up = clamp(this.up + (f && (f.her === 2 || f.p.distanceTo(R.pos) < 3.6) ? dt / .55 : -dt / .4), 0, 1); if (!f && this.up <= 0) this.i = undefined;
    if (!f && this.still > 3.2 && c.time() > this.next && (this.look -= dt) < 0) { this.look = .7; let b = null, d = 11; for (const q of c.wild.flies) { const e = q.p.distanceTo(R.pos); if (q.p.x < 9000 && !q.her && e < d) { d = e; b = q; } } if (b) { this.fly = b; b.her = 1; b.sit = rr(9, 14); b.v.set(0, .4, 0); this.i = this.hand(); } }
    if (f) {
      const p = this.spot(this.i ?? 1, 'nail', this.at); if (f.her === 2) { f.p.copy(p); f.yaw += wrap(R.yaw + (this.i ? 2.2 : -2.2) - f.yaw) * min(1, dt * 3); if ((f.sit -= dt) < 0) this.let(); }
      else { p.y += this.up < 1 ? .28 : .03; const l = f.p.distanceTo(p), v = min(2.1, .35 + l * 1.3), k = min(1, l * 1.6); f.v.lerp(this.back.copy(p).sub(f.p).multiplyScalar(v / max(l, .01)), min(1, dt * 5)); f.p.addScaledVector(f.v, dt); f.p.x += sin(t * 5.1 + f.ph * 9) * .5 * k * dt; f.p.z += cos(t * 4.3 + f.ph * 7) * .5 * k * dt; f.p.y += sin(t * 11 + f.ph * 40) * .55 * k * dt; if (hyp(f.v.x, f.v.z) > .1) f.yaw += wrap(atan2(f.v.x, f.v.z) - f.yaw) * min(1, dt * 7); if (this.up >= 1 && l < .045) { f.her = 2; c.sound.tone?.(1250, 1500, .5, .012); if (!s.flags.bfly) { s.flag('bfly'); c.think('Don’t move. Don’t even think.', 3200); } else if (Math.random() < .3) c.think(pick(['Hello, you.', 'Mistaken for a flower. I’ll take it.']), 2400); } }
    }
    const h = this.held; if (h) { h.T += dt; const q = h.q; this.spot(h.i, 'palm', q.p); q.p.y += h.k === 'herm' ? -.002 : .017; q.yaw = R.yaw + (h.i ? 1 : -1) * 1.9 + sin(h.T * .9) * .35; if (h.T > h.t || c.mode() !== 'walk' || s.swing > 0 || s.aiming || s.hands.wh > 0 || c.depth() > 1) this.put(); }
    const D = this.down; if (D) { D.t += dt; this.spot(1, 'palm', D.q.p); if (D.t > 1) { this.down = null; D.off(); } }
    const T = this.tail; if (T) { T.t += dt; if (T.t < 9) { const P = T.m.geometry.attributes.position, b = T.m.userData.b, a = (1 - T.t / 9) ** .7; for (let i = 0; i < P.count; i++) { const z = b[i * 3 + 2] + .0425; P.setX(i, b[i * 3] + sin(T.t * 17 - z * 60) * .30 * z * a); P.setY(i, b[i * 3 + 1] + max(0, sin(T.t * 11)) * .22 * z * a); } P.needsUpdate = true; } else if (T.t > 260) this.lose(); }
  }
  /** her arm: held out in front with the back of the hand up, or an open palm with somebody on it */
  pose() {
    const s = this.s, c = this.c, R = c.rider, h = this.held; if (c.mode() !== 'walk') return;
    if (h && !s.hands.reach) { const g = h.i ? 1 : -1, r = Math.min(1, h.T / .3); s.hands.busyHand(h.i); R.hold(h.i, new V(g * .115, .215, .335), palm(h.i, new V(-g * .12, 1, -.18), new V(-g * .42, .06, 1)), 'flat', new V(g * .55, -.95, -.30)); R.head.rotation.set(.26 * r, g * .16 * r, 0); R.eyeAt = h.q.p; R.smile = 1.4; R.settle = .36; R.act += '|small'; return; }
    if (!this.fly || !(this.up > 0)) return; const i = this.i ?? 1, g = i ? 1 : -1; s.hands.busyHand(i); R.calm = 1; R.hold(i, new V(g * .150, .225, .335), palm(i, new V(-g * .55, -.85, .02), new V(-g * .42, .16, 1)), 'relax', new V(g * .55, -.95, -.30)); R.head.rotation.set(.16, g * .14, 0); R.eyeAt = this.fly.p; R.smile = 1.5; R.settle = .55; R.act += '|wing';
  }
}
