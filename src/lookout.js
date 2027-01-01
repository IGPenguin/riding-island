// "Sail! Sail!" A parrot sits high and looks far: it sees them come, and flies ahead of her to where they land, round the water,
// never so far that she loses it. Close to them it says so once more, and goes no further. Once for each boat.
import { height } from './island.js';
import { Trek } from './trek.js';
const { sin, cos, min, max, hypot: hyp } = Math, rr = (a, b) => a + Math.random() * (b - a);
/** how near it takes her; they see her from 24 at most */
const NEAR = 47;
export class Lookout {
  constructor(own) { this.own = own; this.s = own.s; this.on = null; this.done = 0; this.tk = 0; this.q = {}; }
  get c() { return this.s.c; }
  /** the number of a boat: the angle it lands at, which is saved with it */
  id(r) { return +r.a.toFixed(4) || 1e-4; }
  /** who has seen it: one that is with her, or one at home that has the beach before it */
  who(r, me) {
    const o = this.own, h = o.home, up = p => p.st !== 'none' && p.st !== 'away' && !(p.fright > 0) && o.offer?.p !== p; let q = o.mine.find(p => p === o.top && up(p)) || o.mine.find(p => p.mode === 'come' && up(p)); if (q || !h) return q;
    return min(hyp(h.x - r.landX, h.z - r.landZ), hyp(h.x - r.bx, h.z - r.bz)) < 330 && hyp(h.x - me.x, h.z - me.z) < 420 && !o.top ? o.mine.find(p => p.st === 'roost' || p.st === 'round') : null;
  }
  update(dt, E) {
    const s = this.s, c = this.c; if (this.on) return this.keep(dt, E); if ((this.tk -= dt) > 0) return; this.tk = .5; const r = s.pirates?.raid, me = E.me; if (!r || r.phase === 'out' || this.done === this.id(r) || !this.own.mine.length || s.rest || s.panel || s.open || r.alarm || /dive|trans/.test(c.mode())) return;
    const w = c.weather, sail = r.phase === 'sail'; if (w.rain > .6 || w.night > .6 && !r.noticed || sail && !r.noticed && (r.s < .05 || w.fog > .6 && hyp(r.bx - me.x, r.bz - me.z) > 160)) return; const p = this.who(r, me); if (p) this.cry(r, p, me);
  }
  cry(r, p, me) {
    const s = this.s, c = this.c, o = this.own, knew = r.noticed, near = this.dist(r, me) < NEAR + 12; this.done = this.id(r); s.dirty = true; r.noticed = max(1, r.noticed); r.spotted = true; o.squawk('Sail! Sail!', p); p.sound(1, 3); if (near) return;
    if (p.st === 'roost') { const a = Math.atan2(p.b.p.x - me.x, p.b.p.z - me.z), d = min(30, hyp(p.b.p.x - me.x, p.b.p.z - me.z)); if (hyp(p.b.p.x - me.x, p.b.p.z - me.z) > 60) { p.b.p.set(me.x + sin(a) * d, me.y + 12, me.z + cos(a) * d); p.b.fold = 0; } }
    p.goal = { k: 's', x: r.landX, z: r.landZ, id: 'sail' }; p.b.v.set(sin(p.b.yaw) * 2, 2.8, cos(p.b.yaw) * 2); p.fix = null; p.st = 'lead'; p.T = 0; const trek = new Trek(); trek.start(me.x, me.z, r.landX, r.landZ); this.on = { r, p, trek, s: 0, best: 1e9, idle: 0, T: 0, call: 3, word: 18, again: 0, a: 0 };
    const first = !s.flags.birdsail; s.flag('birdsail'); setTimeout(() => c.playing() && this.on && c.toast(knew ? (first ? `${p.name} has seen them too. It wants me to come.` : `${p.name} knows where they land.`) : first ? `${p.name} saw it before I did. A black sail.` : `${p.name} is counting them. Out loud.`, 3400), 1500);
  }
  /** from her to them: to the nearest one on land, or to where they will land */
  dist(r, me) { let d = hyp(r.landX - me.x, r.landZ - me.z); for (const p of r.crew) if (p.state === 'alive' && !p.onBoat) d = min(d, hyp(p.pos.x - me.x, p.pos.z - me.z)); return d; }
  stop(say) { const { p } = this.on; this.on = null; if (say) this.own.squawk(say, p); p.goal = null; p.up(); }
  keep(dt, E) {
    const O = this.on, s = this.s, r = O.r, me = E.me; O.T += dt; if (!this.own.mine.includes(O.p) || O.p.st !== 'lead') { O.p.goal = null; this.on = null; return; }
    if (s.pirates?.raid !== r || r.phase === 'out') return this.stop('Gone! Gone!'); if (r.alarm || s.rest || E.cave || this.c.weather.rain > .72 || this.c.mode() === 'dive') return this.stop(); if (s.panel || s.open) return;
    const d = this.dist(r, me); if (d < NEAR) { const first = !s.flags.birdthere; this.stop('There! There!'); s.flag('birdthere'); if (first) setTimeout(() => this.c.playing() && this.c.toast('No further, it says. From here on I go quietly.', 3600), 900); return; }
    const K = O.trek; K.step(); if (K.none) return this.stop(); /* no way there on dry land */ if (!K.pts) return; K.along(me, this.q); O.again -= dt; if (this.q.d > 34 && O.again < 0 && !K.busy) { O.again = 5; K.start(me.x, me.z, r.landX, r.landZ); }
    if (!K.busy) { O.s = this.q.s; const left = K.len - O.s + this.q.d; if (left < O.best - 2) { O.best = left; O.idle = 0; } else O.idle += dt; if (left > O.best + 70 || O.idle > 75) return this.stop(); }
    if ((O.call -= dt) < 0) { O.call = rr(3.5, 7); O.p.sound(1, d < 90 ? 2 : 1); } if ((O.word -= dt) < 0) { O.word = rr(22, 34); this.own.squawk(r.phase === 'sail' ? 'Sail!' : 'Here! Here!', O.p); }
  }
  /** ahead on the way, in small rounds; if she doesn't come it fetches her */
  fly(p, dt, t, E) {
    const O = this.on, { me, v } = E; if (!O) return p.up(); O.a += dt * 1.15; const K = O.trek, back = !K.pts || p.fright > 0 || O.idle > 9 && O.idle % 16 < 5, at = p.at; if (back) at.set(me.x + cos(O.a) * 3.6, 0, me.z + sin(O.a) * 3.6); else { K.at(min(K.len, O.s + 10 + min(12, v * 1.1)), at); const k = 2.6; at.x += cos(O.a) * k; at.z += sin(O.a) * k; }
    at.y = max(me.y, height(at.x, at.z), 0) + 3.1 + E.up + .5 * sin(O.a * .6); const l = hyp(at.x - p.b.p.x, at.z - p.b.p.z); p.go(at, dt, max(8, v + 4 + min(7, max(0, l - 8) * .5)), 0, true); p.b.p.y = max(p.b.p.y, max(0, height(p.b.p.x, p.b.p.z)) + 2.2);
  }
}
