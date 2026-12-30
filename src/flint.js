// Two stones make a fire. They lie on every beach, they are never used up, and where something burns already nobody needs them.
import * as THREE from 'three';
import { stoneMesh } from './toss.js';
import { height, CAVE } from './island.js';
const V = THREE.Vector3, { sin, cos, min, max, hypot, atan2, PI } = Math, ss = THREE.MathUtils.smoothstep, rr = (a, b) => a + Math.random() * (b - a), BEAT = .34, FIRST = .55;
export class Flint {
  constructor(s) { this.s = s; this.on = null; this.M = [0, 1].map(i => { const m = stoneMesh(['#6f6a63', '#8a7f70'][i]); m.scale.multiplyScalar(.9); m.visible = false; s.group.add(m); return m; }); this.v = new V(); }
  get have() { return this.s.got('stone') >= 2; }
  /** something burning within reach */
  flame() { const s = this.s, p = s.c.me(); return s.torchOn && s.items.torch > 0 || s.builds.some(b => b.id === 'fire' && b.fuel > 0 && hypot(b.x - p.x, b.z - p.z) < 3.4); }
  ready() { return this.have || this.flame(); }
  /** without them: what is missing, and where it lies */
  ask() { const n = this.s.items.stone || 0; const c = this.s.c, m = c.me(), T = c.time(), p = this.s.toss.pebbles.l.filter(p => !this.s.toss.pebbles.gone(p, T)).sort((a, b) => hypot(a.x - m.x, a.z - m.z) - hypot(b.x - m.x, b.z - m.z))[0]; c.toast(n ? 'One stone makes no spark. I need another.' : p && hypot(p.x - m.x, p.z - m.z) < 9 ? 'Nothing to light it with. Two stones, struck together. Those there will do.' : 'Nothing to light it with. Two stones, struck together. The beach is full of them.', 4200); if (p) this.s.pointer.at('stone', p.x, p.z, { up: .5, r: 2 }); return false; }
  /** she kneels by the wood, or stands with a torch, and strikes. run: it burns */
  strike(run, x, z, low = 1) {
    const s = this.s, c = s.c, R = c.rider; if (!this.ready()) return this.ask(); if (this.on) return false; if (c.mode() !== 'walk' || this.flame()) { c.sound.burst(1800, .35, .16, 'bandpass', .6, 500); run(); return true; }
    const wet = c.weather.rain > .4 && !c.sights.cave.inside(R.pos.x, R.pos.z), n = wet ? 6 : 3; this.on = { t: 0, n, k: 0, run, low, x: x ?? R.pos.x + sin(R.yaw) * .5, z: z ?? R.pos.z + cos(R.yaw) * .5 }; this.on.y = low ? height(this.on.x, this.on.z) : 0; s.busy = max(s.busy, FIRST + n * BEAT + .5); if (low) R.yaw = atan2(this.on.x - R.pos.x, this.on.z - R.pos.z); R.speed = 0; if (wet && !s.flags.wetspark) { s.flag('wetspark'); setTimeout(() => c.playing() && c.toast('Wet stones. Come on.', 2200), 700); } return true;
  }
  update(dt) {
    const s = this.s, c = s.c, o = this.on; if (!s.flags.flint && (s.items.stone || 0) >= 2) { s.flag('flint'); if (c.playing() && !s.rest) c.toast('Two stones. Struck together they make a spark. I’ll keep these.', 4200); }
    for (const m of this.M) m.visible = !!o; if (!o) return; o.t += dt; if (o.low && o.t < .6) { /* a step up to the wood */ const R = c.rider, x = o.x - R.pos.x, z = o.z - R.pos.z, d = hypot(x, z); if (d > .84) { const e = min(d - .84, dt * 2.4); R.pos.x += x / d * e; R.pos.z += z / d * e; } } const at = FIRST + o.k * BEAT; if (o.k < o.n && o.t >= at) { o.k++; const p = this.hit ??= new V(); c.sound.burst(rr(2600, 3600), .04, .30, 'bandpass', 3, 1500); for (let i = 0; i < 7 + (o.k === o.n ? 9 : 0); i++) c.fx.emit(p.x, p.y, p.z, rr(-.9, .9), rr(-.5, 1.1), rr(-.9, .9), rr(.006, .013), rr(.25, .6), [4.5, 2.6, .9], 1, 5); }
    if (o.t > FIRST + o.n * BEAT + .16 && !o.done) { o.done = 1; if (s.c.mode() === 'walk') { c.sound.burst(1500, .40, .18, 'bandpass', .6, 420); o.run(); } } if (o.t > FIRST + o.n * BEAT + .45 || c.mode() !== 'walk') { this.on = null; for (const m of this.M) m.visible = false; }
  }
  /** the left hand holds one, the right one comes down on it */
  pose(R, v, palm) {
    const o = this.on, T = FIRST + o.n * BEAT + .45, k = ss(o.t, 0, .32) * (1 - ss(o.t, T - .28, T)), u = (o.t - FIRST) / BEAT, f = ((u % 1) + 1) % 1, up = o.t < FIRST - BEAT * .8 || o.k >= o.n ? .3 : f < .72 ? sin(f / .72 * PI / 2) : 1 - (f - .72) / .28; if (o.low) { R.crouch(.40 * k, .62 * k, .14 * k); R.torso.rotation.x += .34 * k; R.head.rotation.x += .12 * k; } else { R.torso.rotation.x += .08 * k; R.head.rotation.x += .26 * k; } R.root.updateMatrixWorld(true);
    const at = o.low ? R.own(new V(o.x, o.y + .34, o.z)).setX(0) : R.tor(v(.02, .10, .33)); if (o.low) at.z = min(at.z, .62); const a = at.clone().add(v(.045, 0, 0)), b = at.clone().add(v(-.040 - .02 * up, .035 + .15 * up, -.015 - .03 * up)); R.hold(1, R.own(R.hand(1, v(0, 0, 0))).lerp(a, k), palm(1, v(-.55, .75, .15), v(-.25, .15, 1)), 'nut', v(.8, -.4, -.5), true); R.hold(0, R.own(R.hand(0, v(0, 0, 0))).lerp(b, k), palm(0, v(.55, -.75, .1), v(.25, -.15, 1)), 'nut', v(-.9, .1, -.4), true); R.settle = .30;
  }
  /** after the arms have found their place */
  place(R) { if (!this.on) return; for (const i of [0, 1]) { const m = this.M[i ? 1 : 0]; R.gripAt(i, m.position, m.quaternion); m.updateMatrixWorld(true); } this.hit = (this.hit ??= new V()).copy(this.M[0].position).lerp(this.M[1].position, .5); }
  /** a save from before anybody needed stones */
  old() { const s = this.s; if (s.flags.flint) return; if (s.done.fire || s.items.torch > 0) { s.items.stone = max(2, s.items.stone || 0); s.flags.flint = 1; } }
}
