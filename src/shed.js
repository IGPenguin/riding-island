// A low shed for five goats. They know what it is for: at dusk and when it rains they go in by themselves, one after the other, and lie down.
// Behind a closed gate the wild dogs can only sniff. With the gate open it is a larder.
import { height } from './island.js';
import { goatShed, hurdle, GS } from './yardwood.js';
import { at, to } from './yards.js';
const { sin, cos, min, max, abs, hypot, atan2 } = Math, rr = (a, b) => a + Math.random() * (b - a), wrap = a => atan2(sin(a), cos(a));
/** where they lie, in the order they fill up; how far one comes; the spot in front of the gate */
const BEDS = [[-1.28, -.42], [1.28, -.42], [-.64, -.50], [.66, -.48], [.02, -.42]], COME = 42, FRONT = GS.D + 1.0;
const OPEN = -1.95;
export class Shed {
  constructor(y) { this.y = y; this.s = y.s; this.c = y.c; this.all = []; this.tk = 0; this.o = {}; this.q = {}; this.wet = 0; }
  build(b, G, g, pale) {
    for (const m of goatShed(g)) G.add(m); const H = b.H = hurdle(); H.position.set(-GS.GATE + .015, g(0, GS.D) + .02, GS.D + .01); G.add(H); b.open = true; b.hk = 1; b.wait = 0; b.beds = [null, null, null, null, null]; this.swing(b);
    b.dry = [GS.W + .22, GS.D + .26, G.position.y + GS.RY + .08, -(GS.RY - GS.H) / GS.D]; /* for roofs.js */
    if (pale) return; const S = (x, z, r) => this.y.solid(b, x, z, r); for (const x of [-1.4, -.7, 0, .7, 1.4]) for (const z of [-.72, .72]) S(x, z, .46); /* for everybody but goats: too low to go in */ this.all.push(b);
  }
  up() { const n = this.s.ranch.goats().filter(g => this.hers(g) && hypot(g.pos.x - this.c.me().x, g.pos.z - this.c.me().z) < COME).length; return n ? `Low, dry, and it smells of goat already. ${n > 1 ? 'They’ll' : 'She’ll'} find the way.` : 'Low and dry. Now for somebody with hooves.'; }
  swing(b) { b.H.rotation.y = -b.hk * OPEN * -1; }
  hers(g) { return !g.dead && !g.ride && (g.friend || g.pen); }
  data(b) { return b.open ? 0 : 1; }
  load(b, v) { b.open = !v; b.hk = b.open ? 1 : 0; this.swing(b); }
  gone(b) { const i = this.all.indexOf(b); if (i >= 0) this.all.splice(i, 1); for (const g of b.beds) if (g) this.free(g); }
  free(g) { const q = g.sh; if (!q) return; if (q.b.beds[q.i] === g) q.b.beds[q.i] = null; if (g.hand === q.h) g.hand = null; g.sh = null; g.goal = null; g.wait = rr(1, 4); }
  late() { const w = this.c.weather; this.wet = this.wet ? w.rain > .15 : w.rain > .35; return w.tod > .745 || w.tod < .255 || !!this.wet; }
  inside(b, g) { const p = to(b, g.pos, this.o); return abs(p.x) < GS.W && abs(p.z) < GS.D - .1; }
  /** in, and the gate is shut */
  safe(g) { return !!g.sh && !g.sh.b.open && this.inside(g.sh.b, g); }
  shut(b, k) { b.open = !k; this.s.dirty = true; }
  actions(b, near) {
    const s = this.s, c = this.c, p = at(b, 0, GS.D + .1), in_ = b.beds.some(g => g && this.inside(b, g)), go = k => { s.busy = .5; s.hands.take(p.x, height(p.x, p.z) + .7, p.z, () => { this.shut(b, k); c.sound.creak(); if (k) { const out = b.beds.filter(g => g && !this.inside(b, g)); c.sound.tick(); c.toast(out.length ? `${out[0].name || 'One of them'} is still out here.` : 'All in. Good night.', 2400); } else b.wait = .4; }); };
    if (!b.open) near(p.x, p.z, 2.4, 'Open the gate', () => go(false)); else if (in_ && this.late()) near(p.x, p.z, 2.4, 'Close the gate', () => go(true));
  }
  /** its walls, for whoever has the fences in mind too (Ranch.block) */
  block(p, r) {
    let hit = false; for (const b of this.all) { if (abs(p.x - b.x) > 4 || abs(p.z - b.z) > 4) continue; const q = to(b, p, this.o); let x = q.x, z = q.z; const { W, D, GATE } = GS, seg = (x0, z0, x1, z1) => { const dx = x1 - x0, dz = z1 - z0, t = max(0, min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz))), ex = x - x0 - dx * t, ez = z - z0 - dz * t, d = hypot(ex, ez); if (d < r && d > 1e-4) { x += ex / d * (r - d); z += ez / d * (r - d); hit = true; } };
      seg(-W, -D, W, -D); seg(-W, -D, -W, D); seg(W, -D, W, D); if (b.open && (this.dusk || q.z < D || b.beds.some(g => g && g.pos === p))) { seg(-W, D, -GATE - .05, D); seg(GATE + .05, D, W, D); } else seg(-W, D, W, D); /* by day nobody strolls in */ if (x !== q.x || z !== q.z) { const o = at(b, x, z, this.q); p.x = o.x; p.z = o.z; } } return hit;
  }
  // ---- who goes in ----
  call(late) {
    const s = this.s, G = s.ranch.goats(); for (const b of this.all) { const f = at(b, 0, FRONT), pen = s.ranch.pen(f); for (const g of G) { if (g.sh || !this.hers(g) || g.lead) continue; const in_ = this.inside(b, g); if (!in_ && (!late || !b.open || g.hand || g.follow > 0 || g.sc || g.dog || (g.pen || 0) !== pen || hypot(g.pos.x - f.x, g.pos.z - f.z) > COME)) continue; let i = -1, m = 1e9; b.beds.forEach((o, k) => { if (o) return; const p = at(b, ...BEDS[k], this.q), d = in_ ? hypot(p.x - g.pos.x, p.z - g.pos.z) : k; if (d < m) { m = d; i = k; } }); if (i < 0) continue; b.beds[i] = g; g.sh = { b, i, p: in_ ? 'in2' : 'go', t: 0, w: in_ ? 0 : rr(0, 6), h: { want: 0, dir: null } }; } }
  }
  ahead(b, o, g) { if (to(b, o.pos, this.q).z < GS.D + .4) return false; const k = FRONT, x = b.x + sin(b.yaw) * k, z = b.z + cos(b.yaw) * k, e = hypot(o.pos.x - x, o.pos.z - z) - hypot(g.pos.x - x, g.pos.z - z); return e < 0 || e === 0 && o.id < g.id; }
  drive(g, dt, late) {
    const q = g.sh, b = q.b, h = q.h, p = to(b, g.pos, this.o), px = p.x, pz = p.z; q.t += dt; if (g.dead || g.lead || g.follow > 0 || g.hand && g.hand !== h || !this.hers(g)) return this.free(g); if (q.w > 0) { q.w -= dt; return; } g.butt = null; g.goal = null;
    const go = (x, z, v, stop) => { const o = at(b, x, z, this.q), dx = o.x - g.pos.x, dz = o.z - g.pos.z, d = hypot(dx, dz); h.want = d < stop ? 0 : min(v, .45 + d * .8); h.dir = atan2(dx, dz); g.hand = h; return d < stop; }, bed = BEDS[q.i];
    if (q.p === 'go') { if (!late || !b.open || q.t > 60) return this.free(g); if (this.inside(b, g)) { q.p = 'in2'; q.t = 0; return; } const side = px >= 0 ? 1 : -1, far = pz < GS.D + (abs(px) < GS.W ? .1 : .4); let n = 0; if (!far) for (const o of b.beds) if (o && o !== g && o.sh?.p === 'go' && !(o.sh.w > 0) && this.ahead(b, o, g)) n++; /* one behind the other */ if (go(far ? side * (GS.W + .9) : n * .34 * side, far && abs(px) < GS.W + .5 ? -GS.D - .9 : FRONT + n * 1.15, q.t > 0 && hypot(px, pz) > 9 ? 2.3 : 1.1, .45) && !far && !n) { if (b.wait > 0) { h.want = 0; return; } b.wait = rr(1.3, 2.4); q.p = 'in'; q.t = 0; } return; }
    if (q.p === 'in') { if (!b.open && pz > GS.D) return this.free(g); if (go(0, .15, .9, .20) || pz < .2 || q.t > 9) { q.p = 'in2'; q.t = 0; } return; }
    if (q.p === 'in2') { if (go(bed[0], bed[1], .7, .20) || q.t > 8) { q.p = 'turn'; q.t = 0; } return; }
    if (q.p === 'turn') { h.want = 0; h.dir = b.yaw + (q.i - 2) * .16; g.hand = h; if (abs(wrap(h.dir - g.yaw)) < .3 || q.t > 3) { q.p = 'bed'; q.t = 0; q.up = rr(1, 9); g.hand = null; g.side = q.i % 2 ? -1 : 1; } return; }
    if (q.p === 'bed') { g.wait = 9; g.act = null; g.actT = 4; g.eatW = 0; g.eatT = 5; g.lieW = 1; g.nap = this.c.weather.night > .5 ? 1 : 0; if (late || !b.open) { q.t = 0; return; } if (q.t > q.up && !(b.wait > 0)) { b.wait = rr(1.2, 2.2); q.p = 'out'; q.t = 0; } return; }
    /* out again: to the middle, through the gate, and a few steps on */ if (pz < GS.D + .2 && q.t < 12) { go(0, abs(px) > .22 && pz < .5 ? .1 : GS.D + .9, .9, .05); return; } this.free(g); g.wait = 0; { const o = at(b, rr(-3, 3), GS.D + rr(2.5, 5)); g.goal = g.pos.clone().set(o.x, 0, o.z); g.goal.run = g.kid ? 2.4 : 0; }
  }
  update(dt) {
    if (!this.all.length) return; const s = this.s, c = this.c, late = this.dusk = this.late(), me = c.me(); for (const b of this.all) { if (b.wait > 0) b.wait -= dt; const w = b.open ? 1 : 0; if (abs(b.hk - w) > .003) { b.hk += (w - b.hk) * min(1, dt * 5); this.swing(b); } for (const g of b.beds) if (g?.sh) this.drive(g, dt, late); }
    if ((this.tk -= dt) > 0) return; this.tk = .7; for (let i = this.all.length - 1; i >= 0; i--) { const b = this.all[i]; if (!s.builds.includes(b)) { this.gone(b); continue; } for (let k = 0; k < 5; k++) { const g = b.beds[k]; if (g && (g.sh?.b !== b || !c.animals().goats.includes(g))) b.beds[k] = null; }
      if (!b.open && !late && c.weather.tod > .30) { const d = hypot(b.x - me.x, b.z - me.z); if ((b.mt = (b.mt || 0) + .7) > (d > 60 ? 4 : 75)) { b.mt = 0; this.shut(b, false); if (d < 30) { c.sound.creak(); c.toast('The gate gave way. Goats are patient, up to a point.', 2800); } } } else b.mt = 0; } this.call(late);
  }
  /** a night goes by: they are in, and close to home she has seen to the gate */
  night() { const me = this.c.me(); this.call(true); for (const b of this.all) { let n = 0; b.beds.forEach((g, i) => { if (!g?.sh) return; const p = at(b, ...BEDS[i], this.q); g.pos.set(p.x, height(p.x, p.z), p.z); g.yaw = b.yaw + (i - 2) * .16; g.hand = null; g.goal = null; g.fresh = true; g.lie = g.lieW = 1; Object.assign(g.sh, { p: 'bed', t: 0, w: 0, up: rr(1, 9) }); n++; }); if (n && hypot(me.x - b.x, me.z - b.z) < 80) this.shut(b, true); } }
  idea(m) { const w = this.c.weather, L = !this.all.length && (w.rain > .4 || w.tod > .72 && w.tod < .82) ? this.s.ranch.goats().filter(g => g.friend && hypot(g.pos.x - m.x, g.pos.z - m.z) < 20) : []; return L.length > 1 && this.y.home(m) ? ['goatshed', w.rain > .4 ? 'It rains, and the goats look at me as if I had ordered it. A low roof, then.' : 'The goats stand about in the dusk. A low roof would do, and a gate against dogs.'] : null; }
}
