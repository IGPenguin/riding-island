// What the picture is made of, and how much of each: the page "Graphics" in the settings. Whatever is not chosen there follows Picture (Auto, Best, Fast) and the device.
import { DOTS } from './see.js';
import { REACH } from './landpack.js';
import { sunMap } from './air.js';
const touch = navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches, $ = id => document.getElementById(id);
/** key: title, then the names of the steps, the lightest first */
export const ROWS = { sharp: ['Sharpness', 'Auto', 'Low', 'Mid', 'High'], view: ['Distance', 'Near', 'Normal', 'Far'], grass: ['Grass', 'None', 'Sparse', 'Normal', 'Lush'], shade: ['Shadows', 'Off', 'Soft', 'Normal', 'Fine'], edge: ['Edges', 'Simple', 'Smooth'], glow: ['Glow', 'Off', 'On'], tex: ['Textures', 'Light', 'Full'] };
const PRESET = touch ? [{ sharp: 0, view: 1, grass: 2, shade: 2, edge: 0, glow: 1, tex: 1 }, { sharp: 0, view: 1, grass: 3, shade: 3, edge: 1, glow: 1, tex: 1 }, { sharp: 1, view: 0, grass: 1, shade: 1, edge: 0, glow: 0, tex: 1 }]
  : [{ sharp: 0, view: 1, grass: 2, shade: 2, edge: 1, glow: 1, tex: 1 }, { sharp: 0, view: 2, grass: 3, shade: 3, edge: 1, glow: 1, tex: 1 }, { sharp: 1, view: 0, grass: 1, shade: 1, edge: 0, glow: 0, tex: 1 }];
const VIEW = [.7, 1, 1.3], SEE = [3.4, 2.4, 1.7], GRASS = [0, .45, .8, 1], MAP = touch ? [1024, 1024, 1536, 2048] : [1024, 1024, 2048, 3072], SHARP = [0, 1, 1.5, 2.25], DAY = 864e5;
/** A page that runs out of memory is thrown away without a word. So a mark is left while somebody looks at it, and taken back on every ordinary goodbye: found at the start, it means the last visit broke off */
export class Lean {
  constructor(store) {
    this.store = store; const [n, at] = this.read(), fell = touch && +store.get('alive', 0) > 0; this.fell = fell; this.how = +store.get('lost', 0) ? 'picture' : fell ? 'memory' : ''; store.set('lost', 0); this.n = Date.now() - at > 7 * DAY && !fell ? 0 : Math.min(2, n + (fell ? 1 : 0)); if (fell || this.n !== n) this.keep();
    const mark = () => { if (touch) store.set('alive', document.hidden ? 0 : 1); }; this.mark = mark; mark(); /* loading takes the most */ document.addEventListener('visibilitychange', mark); addEventListener('pagehide', () => store.set('alive', 0)); addEventListener('pageshow', mark);
  }
  read() { const q = String(this.store.get('lean', '0 0')).split(' ').map(Number); return [q[0] || 0, q[1] || 0]; }
  keep() { this.store.set('lean', `${this.n} ${Date.now()}`); }
  off() { this.n = 0; this.keep(); }
}
export class Gfx {
  /** o(): the saved options. changed(): sharpness, glow and grass are applied by the caller, together with what the pace wants */
  constructor({ o, post, sun, renderer, lean, changed }) { Object.assign(this, { o, post, sun, renderer, lean, changed }); this.step = 1; }
  get own() { return this.o()?.gx || {}; }
  get(k) { const own = this.own[k], n = this.lean.n, v = Number.isInteger(own) && own >= 0 && own < ROWS[k].length - 1 ? own : PRESET[this.o()?.q || 0]?.[k] ?? PRESET[0][k]; return own === undefined && n ? Math.min(v, { shade: 1, tex: 0, edge: 0, glow: 2 - n }[k] ?? 9) : v; }
  /** 0: as sharp as the frames allow */
  get sharp() { return SHARP[this.get('sharp')]; }
  get grass() { return GRASS[this.get('grass')]; }
  get glow() { return !!this.get('glow'); }
  /** the sharpest a phone may get that has run out of memory before */
  get cap() { return [9, 1.35, 1.15][this.lean.n]; }
  /** share of the usual distance, from the pace */
  reach(step) { this.step = step; REACH.k = VIEW[this.get('view')] * step; DOTS.see = SEE[this.get('view')]; }
  apply() {
    this.reach(this.step); this.post.smooth(this.get('edge') ? 4 : 2); const S = this.sun.shadow, n = MAP[this.get('shade')]; S.off = !this.get('shade');
    if (S.mapSize.x !== n) { S.mapSize.setScalar(n); S.map.depthTexture.dispose(); S.map.dispose(); sunMap(S); } S.stale = true;
  }
  /** a tap on the page */
  set(k, v) { const o = this.o(); o.gx = { ...o.gx, [k]: v }; this.apply(); this.changed(); }
  reset() { delete this.o().gx; this.lean.off(); this.apply(); this.changed(); }
  page(save) {
    const P = $('gfxRows'); if (!$('gx_sharp0')) for (const [k, [title, ...names]] of Object.entries(ROWS)) { const t = document.createElement('span'), d = document.createElement('div'); t.textContent = title; d.className = 'seg'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', title); names.forEach((n, i) => { const b = document.createElement('button'); b.id = `gx_${k}${i}`; b.textContent = n; b.onclick = () => { this.set(k, i); save(); this.show(); }; d.append(b); }); $('gfxNote').before(t, d); }
    $('gfxReset').onclick = () => { this.reset(); save(); this.show(); }; this.show();
  }
  show() { const had = this.texAt ??= this.get('tex'); for (const [k, L] of Object.entries(ROWS)) for (let i = 0; i < L.length - 1; i++) { const b = $(`gx_${k}${i}`), on = this.get(k) === i; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } $('gfxNote').hidden = had === this.get('tex'); }
}
