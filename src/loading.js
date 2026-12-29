// The loading bar. Every step is weighed by how long it takes, not by feel: measured on this very device the last time, and corrected by how fast it goes today.
// While a step computes nothing can be redrawn, so the bar is sent off towards the end of the step beforehand: a transform keeps moving on its own.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** name: what it says, ms on a phone that never loaded before, ms on a computer */
const STEPS = {
  fetch: ['Fetching the horses', 1500, 500], horses: ['Brushing the horses', 80, 30], hat: ['Finding my hat', 500, 230], land: ['Shaping the island', 1700, 800], volcano: ['Lighting the volcano', 2200, 950],
  palms: ['Planting palms', 2300, 1000], grass: ['Growing grass', 1500, 650], herds: ['Waking the herds', 450, 200], wreck: ['Searching the wreck', 6200, 2700], sea: ['Filling the sea', 950, 420],
  colours: ['Mixing the colours', 2600, 500], paint: ['Letting the paint dry', 1500, 300], light: ['Letting the light in', 2600, 700], ponds: ['Polishing the ponds', 1300, 450], eyes: ['Opening my eyes', 500, 200], shadows: ['Putting shadows under things', 600, 250], beach: ['Sweeping the beach', 20, 10],
}, KEYS = Object.keys(STEPS), GPU = new Set(['fetch', 'colours', 'paint', 'light', 'ponds', 'eyes']); // these say nothing about how fast the processor is

export class Loading {
  /** store: get(k, d), set(k, v); bar, text: the two elements */
  constructor(store, touch, bar, text) {
    this.store = store; this.bar = bar; this.text = text; this.t0 = this.at = performance.now(); this.took = {}; this.part = 0; this.shown = 0; this.key = '';
    let old = {}; try { old = JSON.parse(store.get('boot', '{}')) || {}; } catch { /* starts from the table */ }
    this.exp = {}; for (const k of KEYS) this.exp[k] = old[k] > 0 ? clamp(old[k], 1, 60000) : STEPS[k][touch ? 1 : 2];
    this.known = KEYS.some(k => old[k] > 0);
    if (!this.known) { const was = +store.get('bootMs', '') || 0, all = KEYS.reduce((a, k) => a + this.exp[k], 0); if (was > 0) for (const k of KEYS) this.exp[k] *= clamp(was / all, .3, 5); } // older versions only kept the whole
    this.to('fetch'); this.timer = setInterval(() => this.paint(), 500);
  }
  /** how today compares with what was expected, from the steps already done; few of them count for little */
  pace() { let a = 0, b = 0; for (const k in this.took) if (!GPU.has(k)) { a += this.took[k]; b += this.exp[k]; } const n = this.known ? 800 : 400; return clamp((a + n) / (b + n), .25, 6); }
  /** what is left of the step that runs, in ms */
  here() {
    const e = performance.now() - this.at, x = this.exp[this.key] * (GPU.has(this.key) ? 1 : this.pace()); if (this.part < .02) return Math.max(x - e, x * .08);
    const byPart = e * (1 - this.part) / this.part, w = clamp(this.part * 1.6, 0, 1) * clamp(e / 400, 0, 1); return x * (1 - this.part) * (1 - w) + byPart * w;
  }
  left() { const p = this.pace(); let s = this.here(); for (const k of KEYS.slice(KEYS.indexOf(this.key) + 1)) s += this.exp[k] * (GPU.has(k) ? 1 : p); return s; }
  /** the next step begins, or `part` (0..1) of the one that runs is done */
  to(key, part = 0) {
    if (key !== this.key) { const now = performance.now(); if (this.key) this.took[this.key] = now - this.at; this.at = now; this.key = key; this.part = 0; }
    this.part = Math.max(this.part, clamp(part, 0, 1)); this.paint();
  }
  paint() {
    const el = performance.now() - this.t0, left = this.left(), here = this.here(), all = el + left, now = clamp(el / all, .01, .985), then = clamp((el + here) / all, now, .985);
    this.shown = Math.max(parseFloat(getComputedStyle(this.bar).transform.slice(7)) || 0, now); /* where it has got to by itself */ this.bar.style.transition = 'none'; this.bar.style.transform = `scaleX(${this.shown.toFixed(4)})`; void this.bar.offsetWidth;
    this.bar.style.transition = `transform ${Math.max(200, here).toFixed(0)}ms linear`; this.bar.style.transform = `scaleX(${Math.max(this.shown, then).toFixed(4)})`; this.text.textContent = `${STEPS[this.key][0]} · ${this.say(left / 1000)}`;
  }
  say(s) { return s < 2 ? 'almost there' : s < 50 ? `about ${Math.round(s)} s` : s < 95 ? 'about a minute' : `about ${Math.round(s / 60)} minutes`; }
  /** lets the page draw what was just said; a hidden page draws nothing and is not waited for */
  rest() { return new Promise(r => { let done = 0; const go = () => { if (!done) { done = 1; r(); } }; requestAnimationFrame(() => setTimeout(go)); setTimeout(go, 60); }); }
  step(key) { this.to(key); return this.rest(); }
  /** half of what was, half of today: one slow start does not spoil the next promise */
  done() {
    this.stop(); this.took[this.key] = performance.now() - this.at; const o = {}; for (const k of KEYS) { const n = this.took[k] ?? this.exp[k]; o[k] = Math.max(1, Math.round(this.known ? (this.exp[k] + n) / 2 : n)); }
    this.store.set('boot', JSON.stringify(o)); this.store.set('bootMs', String(Math.round(performance.now() - this.t0))); this.bar.style.transition = 'transform .2s'; this.bar.style.transform = 'none'; this.text.textContent = 'Ready';
  }
  stop() { clearInterval(this.timer); }
}
