// Keeps the picture as good as the phone can carry. Some phones hold the browser at 30 frames on purpose (low power mode): that is
// not slowness, and a poorer picture would not make it faster. So a few empty frames show how fast frames come when there is nothing to
// draw: once at the title, and again when a step down did not help. The step that worked is remembered for the next visit.
const quick = l => [...l].sort((a, b) => a - b)[l.length >> 2], usual = l => { const q = [...l].sort((a, b) => a - b), n = Math.ceil(q.length * .9); let s = 0; for (let i = 0; i < n; i++) s += q[i]; return s / n; }; // one hitch in ten frames says nothing about the rest
const LEN = 30;
export class Pace {
  /** set(i) applies step i, from the best picture to the lightest; cost: how much there is to paint at each step */
  constructor(set, cost, store) { this.top = 1; /* 0 for those who asked for the sharpest picture */ this.set = set; this.cost = cost; this.n = cost.length; this.store = store; this.first = Math.min(this.n - 1, Math.max(1, +store?.get('pace', 1) || 1)); this.cap = 0; this.probe = 9; this.p = []; this.reset(this.first); }
  reset(i = 0) { this.i = i; this.h = []; this.slow = 0; this.good = 0; this.wait = 20; this.up = this.down = null; }
  go(i) { this.i = this.first = i; this.set(i); this.store?.set('pace', i); this.slow = this.good = 0; }
  /** the phone was turned, or something else has changed: ask again how fast frames can come */
  again() { this.probe = 9; this.p = []; this.h = []; this.slow = 0; this.up = this.down = null; }
  /** once per frame, with the time since the last one and the frames a second that were asked for; true means: draw nothing this time */
  frame(raw, want = 60) {
    if (raw > .25) { this.h.length = 0; return this.probe > 0; }
    if (this.probe > 0) { this.p.push(raw); if (--this.probe) return true; this.cap = quick(this.p.slice(2)); this.p = []; this.h = []; if (this.back != null && this.cap > .024) this.go(this.back); this.back = null; return false; }
    this.h.push(raw); if (this.h.length < LEN) return false; const m = usual(this.h); if (m < this.cap * .8) this.cap = m; /* measured in a bad moment */ const limit = Math.max(1.09 / want, this.cap * 1.12); this.h = [];
    // just went up: does it hold?
    if (this.up) { const u = this.up; this.up = null; if (m > Math.max(limit, u * 1.15)) { this.go(this.i + 1); this.wait = Math.min(600, this.wait * 3); return false; } }
    if (m <= limit) { this.slow = 0; this.down = null; this.good += m * LEN; if (this.i > this.top && this.good > this.wait) { this.wait = Math.max(45, this.wait); this.go(this.i - 1); this.up = m; } return false; }
    this.good = 0;
    // just went down: if that changed nothing, something else sets the rhythm
    if (this.down) { const [i, was] = this.down; this.down = null; if (m > was * .94 && !(this.fresh > 0)) { this.fresh = 6; this.back = i; this.probe = 6; return true; } }
    if (++this.slow < (m > limit * 1.6 ? 1 : 2)) return false; this.slow = 0; if (this.fresh > 0) this.fresh--;
    if (this.i < this.n - 1) { const want = this.cost[this.i] * limit * .9 / m, was = this.i; let j = was + 1; while (j < this.n - 1 && j < was + 2 && this.cost[j] > want) j++; this.go(j); this.down = [was, m]; } return false;
  }
}
