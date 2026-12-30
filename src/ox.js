// An ox. It has the goat's legs and the goat's appetite, and none of its hurry: slow steps, a tail for the flies, a long look before it decides anything.
import * as THREE from 'three';
import { Goat } from './goat.js';
import { J, LEG, NAMES, FOOT, body, skinMat, dress } from './oxbody.js';
const { sin, cos, max, min, abs, hypot, atan2, PI } = Math, rnd = Math.random, damp = THREE.MathUtils.damp, wrap = a => atan2(sin(a), cos(a));
const RIG = { male: 'ox', J, LEG, NAMES, FOOT, body, skinMat, dress, neck: [.545, .270], n1: [.087, .165], n2: [.068, .117], muz: [-.143, .220], rest: [.04, .02, .30], crop: [1.35, 1.66, .92], lie: .285, touch: .80, size: [.95, 1.22, 1.52, 1.86, 2.06], near: [3.4, 7.5, 15, 33], dip: .012, chew: .4, sink: .055, pace: 1.38, turn: 1.25, girth: .62, ox: 1 };
export class Ox extends Goat {
  get rig() { return RIG; }
  constructor(o) { super(o); this.hop = 1e9; this.swat = rnd() * 6; this.tp = rnd() * 6; this.spot = new THREE.Vector3(); this.mad = null; this.shy = 0; }
  /** what a cow does when nothing happens: lie down and chew, shake a fly off the ears, look at something */
  habit(d) { const r = rnd(), night = this.night; this.actT = 9 + rnd() * 18; if (r < (night ? .8 : .24) && !this.lieW) { this.lieW = 1; this.act = null; this.side = rnd() < .5 ? -1 : 1; this.nap = night && rnd() < .6 ? 1 : 0; this.rest = 45 + rnd() * 80; } else if (this.lieW) this.nap = night && rnd() < .6 ? 1 : 0; else if (r < .75) this.act = { k: 'shake', t: 0, len: .8, s: 1 }; }
  /** its own head: the herd H first, then grass, then whoever comes too near. me: her place, sp: her speed, foot: not on a horse */
  step(dt, me, sp, foot, H, cam) {
    this.t += dt; const dx = this.pos.x - me.x, dz = this.pos.z - me.z, d = hypot(dx, dz), S = this.spot, ex = S.x - this.pos.x, ez = S.z - this.pos.z, e = hypot(ex, ez); let want = 0, dir = null, scare = false; this.butt = null; if (this.rest > 0) this.rest -= dt;
    if (this.hand) { want = this.hand.want; dir = this.hand.dir; this.mad = null; this.rest = 0; this.goal = null; this.spot.copy(this.pos); }
    else if (H.run > 0 && !this.mad?.hot) { scare = true; this.mad = null; want = (this.kid ? 6.1 : this.sex === 'm' ? 5.1 : 5.6) * (.92 + .16 * ((this.id * .618) % 1)) * min(1, H.run / 1.4 + .35); const a = atan2(H.x - this.pos.x, H.z - this.pos.z), w = hypot(H.x - this.pos.x, H.z - this.pos.z) > 7 ? .35 : 0; dir = H.dir + wrap(a - H.dir) * w + sin(this.t * 1.7 + this.id) * .16; }
    else if (this.follow > 0) { this.follow -= dt; this.lieW = 0; this.rest = 0; this.mad = null; want = d > 3.1 ? min(4.8, .8 + (d - 2.8) * .55) : 0; if (want) dir = atan2(-dx, -dz); this.spot.copy(this.pos); if (d > 45) this.follow = 0; }
    else if (H.drive > 0) { const a = H.gate ? atan2(H.gate(this.pos).x - this.pos.x, H.gate(this.pos).z - this.pos.z) : 0, w = hypot(H.x - this.pos.x, H.z - this.pos.z) > 5 + H.L.length * .5 ? .55 : 0; this.lieW = 0; this.rest = 0; want = H.dv * (d < 6 ? 1.3 : d > 18 ? .7 : 1); dir = H.gate ? a : H.dir + wrap(atan2(H.x - this.pos.x, H.z - this.pos.z) - H.dir) * w; if (d < 4.5) dir += wrap(atan2(dx, dz) - dir) * .6; }
    else if (this.mad) { const m = this.mad; m.t += dt; dir = atan2(-dx, -dz); if (m.k === 'go') want = d > (m.hot ? 1.2 : 2.3) ? 5.4 : 0; else if (m.k === 'stop') want = 0; else want = 0; this.butt = { low: m.k === 'stop' ? 0 : 1, t: 0 }; }
    else if (d < (H.own ? this.trust >= 1 ? .7 + sp * .15 : 1.35 - .45 * (this.trust || 0) + sp * .5 : foot ? 2.4 + sp * .8 : 3.2 + sp * .5) || this.shy > 0) { this.shy = d < (H.own ? 1.4 : 5) ? max(this.shy, H.own ? .5 : 1.2) : this.shy - dt; want = d < 3 ? 1.9 : 1.3; dir = atan2(dx, dz); }
    else if (!(this.rest > 0) || H.go || e > 22) { if (e > (this.walk ? .9 : 3.2)) { this.walk = 1; want = e > 26 ? 2.3 : H.go ? 1.12 : .78; dir = atan2(ex, ez); } else this.walk = 0; }
    this.stir(dt, want, dir, scare, d, me, null, cam);
  }
  pose(dt, air, scare, d, threat, S) {
    super.pose(dt, air, scare, d, threat, S); const B = this.B, t = this.t, lie = this.lie, run = this.w[2] * (this.m || 0); if ((this.swat -= dt) < 0) { this.swat = 2.5 + rnd() * 7; this.sl = 1.3; this.ss_ = rnd() < .5 ? -1 : 1; } this.sl = max(0, (this.sl || 0) - dt); const k = this.sl > 0 ? sin((1.3 - this.sl) / 1.3 * PI) : 0, a = this.ss_ * k * sin((1.3 - this.sl) * 5.2) * 1.15; this.tl = damp(this.tl || 0, run, 4, dt);
    B.tail.rotation.set(.06 + (this.mu || 0) * 1.0 + this.tl * .9 + lie * .55, 0, a * .55 + sin(t * .9 + this.tp) * .05); B.tl1.rotation.set(-this.tl * .15 - lie * .1, 0, a * .55 + sin(t * .9 + this.tp - .6) * .06); B.tl2.rotation.set(-this.tl * .30 + lie * .25, 0, a * .6 + sin(t * .9 + this.tp - 1.2) * .08); B.tl3.rotation.set(-this.tl * .35 + lie * .4, 0, a * .7 + sin(t * .9 + this.tp - 1.8) * .10);
  }
}
