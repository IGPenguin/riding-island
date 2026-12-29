// How many pictures a second. Only the settings decide, nothing here ever changes the choice by itself.
// A picture can only appear when the screen refreshes, so every choice is each refresh, each second, third or fourth one: 40 is even on 120 Hz and jerks on 60.
const SCREENS = [30, 60, 75, 90, 100, 120, 144, 165, 240], LOOK = 24;
/** older saves only knew "half" */
export const wish = o => o?.rate || (o?.half ? 30 : 60);

class Rate {
  constructor() { this.hz = 0; this.d = []; this.was = 0; this.look = LOOK; }
  /** the fastest rhythm seen since the page opened: a slow picture hides it, nothing can fake it for long */
  hear(now) {
    const d = now - this.was; this.was = now; if (!(d > 2 && d < 60)) return; this.d.push(d); if (this.d.length < LOOK - 4) return;
    const q = this.d.sort((a, b) => a - b).slice(2, 12), hz = 1000 / (q.reduce((a, b) => a + b, 0) / q.length); this.d = []; this.hz = Math.max(this.hz, SCREENS.reduce((a, b) => Math.abs(b - hz) < Math.abs(a - hz) ? b : a));
  }
  /** 40 and 120 need a screen that has them */
  get fine() { return this.hz >= 115; }
  choices() { return this.fine ? [30, 40, 60, 120] : [30, 60]; }
  /** what the choice comes to on this screen: one made on another screen falls back to 60 */
  target(o) { const w = wish(o); return this.choices().includes(w) ? w : 60; }
  /** at every refresh: is it time for a picture? The first few stay empty, behind the title picture, to hear how fast the screen is */
  due(now, last, o) {
    this.hear(now); if (this.look > 0) { this.look--; return false; }
    const hz = this.hz || 60, n = Math.max(1, Math.floor(hz / this.target(o) + .02)); return now - last >= (n - .5) * 1000 / hz;
  }
}
export const rate = new Rate();
