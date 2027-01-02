// How often the shadows are drawn. While all near the camera stands, every second frame is enough and saves up to sixty drawings.
// Once something walks close enough for its shadow to be seen lagging, or frames come very slowly, every one gets its own.
/** slow: metres a second that count as standing; near: metres round the middle; full: up to here every step shows, beyond it less and less; long: seconds a frame from which none is left out */
export const LAMP = { slow: .35, near: 48, full: 7, long: .030 };
export class Lamp {
  constructor() { this.at = new Map(); this.top = 99; this.dt = 1; this.odd = false; this.x = 1e9; this.z = 0; }
  /** once per step. x, z: the middle of the shadows, lists: all that moves and has a place `pos` */
  step(dt, x, z, lists) {
    let top = 0; this.dt = dt; for (const l of lists) if (l) for (const o of l) { const v = o.pos; if (!v || Math.abs(v.x - x) + Math.abs(v.z - z) > LAMP.near) continue; const w = this.at.get(o); if (!w) { this.at.set(o, [v.x, v.z]); top = 99; continue; } top = Math.max(top, Math.hypot(v.x - w[0], v.z - w[1]) / dt * Math.min(1, (LAMP.full / Math.max(.1, Math.hypot(v.x - x, v.z - z))) ** 2)); w[0] = v.x; w[1] = v.z; }
    this.top = top; if (this.at.size > 400) this.at.clear();
  }
  /** does this frame need new ones? all: something is going on that has no place of its own (a rope, a falling tree) */
  due(x, z, all) { this.odd = !this.odd; if (!(all || this.odd || this.top > LAMP.slow || this.dt > LAMP.long || Math.abs(x - this.x) + Math.abs(z - this.z) > 1.5)) return false; this.x = x; this.z = z; return true; }
}
