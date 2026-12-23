// Keeps the picture as good as the phone can carry. Some phones hold the browser at 30 frames on purpose (low power mode): that is
// not slowness, and a poorer picture would not make it faster. So before anything is lowered, a few empty frames show how fast
// frames come when there is nothing to draw.
const median = l => [...l].sort((a, b) => a - b)[l.length >> 1];
export class Pace {
  /** steps: from the best picture to the lightest; set(i) applies one */
  constructor(set, n) { this.set = set; this.n = n; this.reset(); }
  reset(i = 0) { this.i = i; this.cap = 0; this.h = []; this.probe = 0; this.p = []; this.slow = 0; this.good = 0; this.wait = 45; this.up = null; }
  /** once per frame, with the time since the last one; true means: draw nothing this time */
  frame(raw) {
    if (raw > .25) { this.h.length = 0; return this.probe > 0; }
    if (this.probe > 0) { this.p.push(raw); if (--this.probe) return true; const c = median(this.p.slice(2)); this.cap = c; this.p = []; this.h = []; return false; }
    this.h.push(raw); if (this.h.length < 45) return false; const m = median(this.h); this.h = []; const limit = Math.max(.0225, this.cap * 1.25);
    if (this.up) { const u = this.up; this.up = null; if (m > Math.max(limit, u * 1.15)) { this.set(++this.i); this.wait *= 3; this.good = 0; return false; } }
    if (m > limit) { this.good = 0; if (++this.slow < 2) return false; this.slow = 0; if (!(this.fresh > 0)) { this.fresh = 8; this.probe = 9; return true; } this.fresh--; if (this.i < this.n - 1) this.set(++this.i); }
    else { this.slow = 0; this.good += m * 45; if (this.i > 0 && this.good > this.wait) { this.good = 0; this.up = m; this.set(--this.i); } } return false;
  }
}
