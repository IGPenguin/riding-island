// Nobody brushes a horse with a burning torch in the other hand. While she works on one, it stands in the ground a few steps off.
import * as THREE from 'three';
import { height, offshore, fresh } from './island.js';
const V = THREE.Vector3, { sin, cos, min, atan2, hypot } = Math;
/** how far from the horse at least, how far from her, how deep it goes in */
const SAFE = 2.1, REACH = 1.35, DEEP = .13;
export class Stake {
  constructor(s) { this.s = s; this.c = s.c; this.on = null; this.k = 0; this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.v = new V(); }
  /** the horse she has her hands on */
  busy() { const s = this.s, P = s.petting; return s.care.g?.H || s.body.g?.H || P && !P.goat && P.A || s.healer?.sit && s.healer.H || null; }
  /** true: it is not in her hand now */
  step(dt, walk) {
    const s = this.s, H = walk && s.torchOn && !s.rest ? this.busy() : null, o = this.on; if (H) { if (!o) this.plant(H); if (this.on) this.on.t = .5; } else if (o && ((o.t -= dt) < 0 || !walk || !s.torchOn)) { this.on = null; if (walk && s.torchOn) this.c.sound.rustle(); }
    return !!this.on;
  }
  plant(H) {
    const c = this.c, R = c.rider.pos, a0 = atan2(R.x - H.pos.x, R.z - H.pos.z); let b = null, m = 1e9; for (let i = 0; i < 16; i++) { const a = a0 + (i % 2 ? 1 : -1) * (i + 1 >> 1) * .36, r = REACH + (i > 8 ? .5 : 0), x = R.x + sin(a) * r, z = R.z + cos(a) * r; if (offshore(x, z) > -1 || fresh(x, z) < .3 || this.s.stable.over(x, z, .3) || c.solids.some(q => q.r > 0 && hypot(q.x - x, q.z - z) < q.r + .2)) continue; let w = i * .1; for (const h of c.herd()) { const d = hypot(h.pos.x - x, h.pos.z - z); if (d < SAFE) w += (SAFE - d) * 4; } if (w < m) { m = w; b = { x, z }; } }
    b ??= { x: R.x + sin(a0) * REACH, z: R.z + cos(a0) * REACH }; const T = this.s.torchM; this.on = { ...b, y: height(b.x, b.z), t: .5, k: 0, from: T.position.clone(), q: T.quaternion.clone(), a: a0 }; c.sound.burst(210, .07, .16, 'lowpass', 1, 90);
  }
  place(T, dt) { const o = this.on; o.k = min(1, o.k + dt * 4.5); const k = o.k * o.k * (3 - 2 * o.k); this.q.setFromEuler(this.e.set(.07, o.a, .05)); T.position.lerpVectors(o.from, this.v.set(o.x, o.y + .30 - DEEP, o.z), k); T.position.y += .25 * sin(k * Math.PI); T.quaternion.copy(o.q).slerp(this.q, k); T.updateMatrixWorld(true); }
}
