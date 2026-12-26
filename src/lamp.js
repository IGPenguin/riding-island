// How often the shadows are drawn. While everything near the camera stands, two frames after each other have the same shadows but for a breath of wind: every second frame is enough, and thirty to forty
// drawings are saved in the others. As soon as something so much as walks, or frames come slowly, every one gets its own.
/** slow: metres a second up to which it counts as standing (at a walk the edge of a shadow already shows it); near: metres round the middle of the shadows; long: seconds between two frames from which none is left out */
export const LAMP = { slow: .35, near: 48, long: .024 };
export class Lamp {
  constructor() { this.at = new Map(); this.top = 99; this.dt = 1; this.odd = false; this.x = 1e9; this.z = 0; }
  /** once per step. x, z: the middle of the shadows, lists: all that moves and has a place `pos` */
  step(dt, x, z, lists) {
    let top = 0; this.dt = dt; for (const l of lists) if (l) for (const o of l) { const v = o.pos; if (!v || Math.abs(v.x - x) + Math.abs(v.z - z) > LAMP.near) continue; const w = this.at.get(o); if (!w) { this.at.set(o, [v.x, v.z]); top = 99; continue; } top = Math.max(top, Math.hypot(v.x - w[0], v.z - w[1]) / dt); w[0] = v.x; w[1] = v.z; }
    this.top = top; if (this.at.size > 400) this.at.clear();
  }
  /** does this frame need new ones? all: something is going on that has no place of its own (a rope, a falling tree) */
  due(x, z, all) { this.odd = !this.odd; if (!(all || this.odd || this.top > LAMP.slow || this.dt > LAMP.long || Math.abs(x - this.x) + Math.abs(z - this.z) > 1.5)) return false; this.x = x; this.z = z; return true; }
}
