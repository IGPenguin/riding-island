// How much she can lug about. Wood, boards and stones weigh something, all the rest does not:
// salt, hides and charcoal come one at a time, and ore there is none.
import { height, offshore, isletOffshore, fresh } from './island.js';
const { sin, cos, min, max, abs, hypot, PI } = Math;
/** pieces in the bag, and how many more in the bags of a horse beside her. ON = 0 switches all of it off */
export const ON = 1, LIMIT = 30, BAGS = 15, HEAVY = ['wood', 'boards', 'stone'];
/** the two stones that make her fire are always welcome */
const FLINT = 2, BESIDE = 9;
export class Carry {
  constructor(s) { this.s = s; this.c = s.c; this.t = -1e9; }
  is(k) { return ON && HEAVY.includes(k); }
  get heavy() { const I = this.s.items; let n = -min(FLINT, I.stone || 0); for (const k of HEAVY) n += I[k] || 0; return n; }
  get bags() { const m = this.c.me(); return this.c.herd().some(H => H.tame && H.tk?.s && H.tk.sb && hypot(H.pos.x - m.x, H.pos.z - m.z) < BESIDE); }
  get cap() { return LIMIT + (this.bags ? BAGS : 0); }
  /** how many more of a thing fit in. What is too much already stays, there is only no room for more */
  room(k) { if (!this.is(k)) return Infinity; return max(0, this.cap - this.heavy) + (k === 'stone' ? max(0, FLINT - (this.s.items.stone || 0)) : 0); }
  /** nothing fits, and no cart or chest stands beside her: it stays where it is, and she says so. pile: it lies on one already */
  full(k, pile) { const K = this.s.cart, m = this.c.me(); if (this.room(k) > 0 || !pile && (K?.close && K.fits(k) > 0 || this.s.chest.near(m.x, m.z, 10))) return false; this.s.busy = .3; this.say(this.c.herd().some(H => H.tame) ? 'My arms are full. Logs and stones want a horse, and something on wheels.' : 'My arms are full. That can wait here.', 'My arms are full.'); return true; }
  say(first, then) { const s = this.s, T = this.c.time(); if (!s.flags.armful) { s.flag('armful'); this.t = T + 20; return this.c.toast(first, 4200); } if (T < this.t) return; this.t = T + 20; this.c.toast(then, 2400); }
  /** Survival.add asks here: how many go into the bag. The others are put down at once */
  takes(k, n) { const m = min(n, this.room(k)); if (m < n) this.leave({ [k]: n - m }); return m; }
  /** onto the cart, into a chest, onto a pile: whatever is nearest. not: a chest that is just being taken down */
  leave(goods, not) {
    const s = this.s, m = this.c.me(), sum = g => Object.values(g).reduce((a, n) => a + n, 0), K = s.cart; let left = { ...goods }, n = sum(left), to = ''; const went = w => { const q = sum(left); if (q < n) { n = q; to = w; } };
    if (K && !K.quiet && K.close) { left = K.stow(left); went('The rest is on the cart.'); }
    if (n) { const b = s.chest.near(m.x, m.z, 10); if (b && b !== not) { left = s.chest.stow(b, left); went('The rest is in the chest.'); } }
    if (n) { const q = this.pile(left); if (q) { left = {}; went(hypot(q.x - m.x, q.z - m.z) > 12 ? 'The rest lies on a pile, on the next dry spot.' : 'The rest lies here on a pile.'); } }
    for (const k in left) s.items[k] = (s.items[k] || 0) + left[k]; /* no dry spot anywhere: rather too much than lost */ s.dirty = true; if (to) this.say(`That’s all I can carry. ${to}`, to); return left;
  }
  /** a pile lies on dry, open ground, and one that is there already grows */
  pile(goods) {
    const s = this.s, c = this.c, m = c.me(), K = s.cart; if (!K) return null; let q = K.piles.filter(p => hypot(p.x - m.x, p.z - m.z) < 7).sort((a, b) => hypot(a.x - m.x, a.z - m.z) - hypot(b.x - m.x, b.z - m.z))[0];
    if (!q) { const y = c.rider.yaw; out: for (const r of [2.1, 2.6, 3.2, 4.2, 6, 9, 13, 19, 27, 38, 55]) for (const a of [PI, 2.3, -2.3, 1.5, -1.5, .8, -.8, 0]) { const x = m.x + sin(y + a) * r, z = m.z + cos(y + a) * r; if (this.dry(x, z)) { q = K.heap(x, z, y + a + PI / 2, {}); break out; } } }
    if (!q) return null; q.stow(goods); for (const w of [-.7, .7]) c.mow?.(q.x + sin(q.a) * w, q.z + cos(q.a) * w, 1.1); return q;
  }
  /** piles lie about before there is a cart that would save them. Once a frame, as long as there is none */
  piles() { const K = this.s.cart, m = this.c.me(), d = this.saved; if (d) { this.saved = null; for (const q of d) { const G = {}; for (const k of HEAVY) if (q?.[3]?.[k] > 0) G[k] = Math.floor(q[3][k]); if (Number.isFinite(q?.[0] + q?.[1] + q?.[2]) && Object.keys(G).length) K.heap(q[0], q[1], q[2], G); } } for (const q of K.piles) q.O.visible = hypot(q.x - m.x, q.z - m.z) < 120; }
  data() { const K = this.s.cart; if (K?.saved) return K.saved; if (K?.is) return K.data(); const f = v => +v.toFixed(3), p = this.saved ?? (K?.piles || []).map(q => [f(q.x), f(q.z), f(q.a), q.G]); return p.length ? { p } : undefined; }
  load(d) { this.saved = d && !Number.isFinite(+d.x + +d.z + +d.a) && Array.isArray(d.p) ? d.p : null; }
  dry(x, z) {
    const s = this.s, c = this.c, h = height(x, z), S = c.surface(x, z); if (min(offshore(x, z), isletOffshore(x, z)) > -2 || fresh(x, z) < .8 || S.water > S.h - .1 || abs(S.h - h) > .1 || c.sights.cave?.inside(x, z)) return false; for (const [u, w] of [[.8, 0], [-.8, 0], [0, .8], [0, -.8]]) if (abs(height(x + u, z + w) - h) > .5) return false;
    return !c.solids.some(o => o.r > 0 && abs(o.x - x) < 6 && hypot(o.x - x, o.z - z) < o.r + 1.15) && !s.builds.some(b => hypot(b.x - x, b.z - z) < 1.7) && !s.farm.P.some(p => hypot(p.x - x, p.z - z) < 1.5) && !s.stable.over(x, z, .8) && !s.ranch.segs.some(g => abs(g.a.x - x) < 6 && abs(g.a.z - z) < 6 && s.ranch.dist(g, { x, z }) < 1);
  }
  /** she lays them down herself, all but the two that make fire */
  down(k) { const s = this.s, n = (s.items[k] || 0) - (k === 'stone' ? FLINT : 0); if (n < 1 || this.c.mode() !== 'walk') return; const q = this.pile({ [k]: n }); if (!q) return this.c.toast('Not here. It would get wet.', 2400); s.items[k] -= n; this.c.sound.thud(); s.dirty = true; s.save(); }
  /** boards that were fetched for a pen and are not needed after all. had: what she carried before */
  shed(had) { const s = this.s, g = {}; let n = this.heavy - max(this.cap, had); for (const k of ['boards', 'wood']) { const m = min(n, s.items[k] || 0); if (m > 0) { s.items[k] -= m; g[k] = m; n -= m; } } if (Object.keys(g).length) this.leave(g); }
  /** one small line above the things in the bag */
  line() { const n = this.heavy; return n > 0 || this.bags ? `${max(0, n)} of ${this.cap}` : ''; }
  show(at) {
    if (!ON) return; const e = this.e ??= (() => { const e = document.createElement('p'); e.id = 'lug'; e.style.cssText = 'margin:0 2px 7px;font:600 14px/1.2 var(--serif);color:var(--ink2)'; at.before(e); return e; })(), t = this.line(); e.hidden = !t; if (t) { e.textContent = `Wood, boards, stones: ${t}${this.bags ? ', saddlebags and all' : ''}`; e.style.color = this.heavy >= this.cap ? 'var(--bad,#a1492f)' : 'var(--ink2)'; }
  }
}
