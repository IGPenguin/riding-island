// A flat hand on the flank: a step over, please. For whoever stands in the way: horse, ox, goat, dog or cat, if it knows her. A hen gets picked up.
// With empty hands it stands on the big button; the stroke is a tap on the button of the tricks.
import * as THREE from 'three';
import { height, offshore, fresh } from './island.js';
const { atan2, sin, cos, hypot, abs, max } = Math, wrap = a => atan2(sin(a), cos(a)), rnd = Math.random;
/** how near she has to stand, how far it goes, how fast, how high her hand lies */
const HOW = { horse: [2.1, 3.0, 1.5, 1.15], ox: [2.3, 2.8, 1.0, 1.05], goat: [1.5, 2.2, 1.3, .55], dog: [1.5, 2.2, 1.7, .42], cat: [1.2, 1.6, 1.2, .20] };
const SAY = { horse: ['Over a bit. Thank you.', 'It leans back first. They always do. Then it steps over.'], ox: ['A wall with ears. It thinks about it, and moves.'], goat: ['Offended, but out of the way.'], dog: ['It moves over and looks as if that was the plan.'], cat: ['Three steps. Not one more.'] };
export class Nudge {
  constructor(s) { this.s = s; this.c = s.c; this.L = []; }
  /** the animal in front of her that would mind her hand: { k, o, p } */
  who(round) {
    const s = this.s, c = this.c, R = c.rider, me = R.pos; let b = null, m = 1e9; const see = (k, o, p) => { const d = hypot(p.x - me.x, p.z - me.z), a = abs(wrap(atan2(p.x - me.x, p.z - me.z) - R.yaw)); if (d > HOW[k][0] || a > (round ? 4 : k === 'horse' || k === 'ox' ? 1.35 : 1.0) || abs((p.y ?? me.y) - me.y) > 1.2 || this.L.some(q => q.o === o)) return; if (d + a * .5 < m) { m = d + a * .5; b = { k, o, p, a }; } };
    for (const H of c.herd()) if (H.tame && !H.ridden && !H.lead && !H.act?.lock && !(H.motion.life.lie > .1)) see('horse', H, H.pos);
    for (const g of c.animals().goats) if (!g.dead && !g.lead && !g.hand && (g.friend || g.pen)) see('goat', g, g.pos); for (const o of s.plains.oxen) if (!o.dead && !o.lead && !o.hand && !o.mad && (o.friend || o.pen)) see('ox', o, o.pos);
    for (const D of s.dogs.mine) if (D.st !== 'held' && !D.b && !D.duck) see('dog', D, D.pos); for (const D of s.cats.mine) if (!D.on && !D.jp && D.st !== 'held') see('cat', D, D.pos); return b;
  }
  /** where it goes: away from her, and round whatever stands there */
  way(k, p) {
    const s = this.s, me = this.c.me(), a = atan2(p.x - me.x, p.z - me.z), l = HOW[k][1]; for (const v of [0, .4, -.4, .8, -.8, 1.2, -1.2]) { const x = p.x + sin(a + v) * l, z = p.z + cos(a + v) * l; if (offshore(x, z) > -2 || fresh(x, z) < .5 || abs(height(x, z) - height(p.x, p.z)) > l * .55 || this.c.solids.some(q => hypot(q.x - x, q.z - z) < q.r + .5 || hypot(q.x - (p.x + x) / 2, q.z - (p.z + z) / 2) < q.r + .3) || s.builds.some(b => hypot(b.x - x, b.z - z) < (b.id === 'fire' ? 1.3 : .9)) || s.ranch.segs.some(q => s.ranch.dist(q, { x, z }) < .5)) continue; return [x, z]; } return null;
  }
  /** empty hands, nobody on a rope and nobody to fight: then a hand is for this */
  get free() { const s = this.s, c = this.c; return (!s.tool || s.tool === 'hands') && c.mode() === 'walk' && !(c.rider.speed > 2) && !s.leads.active.length && !document.body.classList.contains('fight'); }
  /** the big button: a nudge where a punch or a stroke would be, the stroke has its own button, and leading wants the rope in her hand. Things in the grass wait only for an animal right in front of her */
  big(best) { if (best && !/^(Stroke |Lead |Gather |Pick up the stone)/.test(best.label)) return best; const st = /^(Stroke|Lead) /.test(best?.label || ''), w = this.free && this.who(st); return w && (!best || st || w.a < .5) ? { d: 1, label: 'Nudge', run: () => this.push(w), x: w.p.x, z: w.p.z } : best || null; }
  push({ k, o, p }) {
    const s = this.s, c = this.c, me = c.me(), t = this.way(k, p); s.busy = .5; const d = max(.01, hypot(p.x - me.x, p.z - me.z)), r = k === 'horse' || k === 'ox' ? .55 : .12, S = o.size || o.root?.scale.x || 1; c.rider.yaw = atan2(p.x - me.x, p.z - me.z);
    s.hands.take(p.x - (p.x - me.x) / d * r, (p.y || height(p.x, p.z)) + HOW[k][3] * (k === 'horse' ? S : 1), p.z - (p.z - me.z) / d * r, () => {
      c.sound.burst(240, .06, .10, 'lowpass', 1, 140); c.input.rumble(.15, 40); if (k === 'horse' && (o.sulk || o.huff > .5) || !t) { o.motion?.do('no', { len: .9 }); if (!t) c.toast('Nowhere to go for it.', 2200); return; }
      if (k === 'horse') { s.nature.give(o, { k: 'own', x: t[0], z: t[1], T: 6, f: (H, A) => s.nature.go(H, A.x, A.z, .5, 1.5) || (s.nature.end(H), H.rest = 14, [0, null]) }); o.arrived = 0; } else { this.L.push({ k, o, x: t[0], z: t[1], t: 0 }); if (o.pos && k !== 'dog' && k !== 'cat') o.goal = null; }
      if (k === 'dog' && o.mode === 'guard' && o.post) o.post = { x: t[0], z: t[1] }; if (!s.flags['nudge_' + k]) { s.flag('nudge_' + k); s.log?.('nudge', o.name || k); const l = SAY[k]; setTimeout(() => c.toast(l[(rnd() * l.length) | 0], 3000), 900); }
    });
  }
  /** those that are on their way over: they are steered until they are there */
  update(dt) { for (const q of [...this.L]) { q.t += dt; const o = q.o, x = q.x - o.pos.x, z = q.z - o.pos.z, d = hypot(x, z); if (d < .4 || q.t > 4 || o.dead || o.lead) { this.L.splice(this.L.indexOf(q), 1); if (/goat|ox/.test(q.k)) { o.hand = null; o.wait = 6; } else { o.goal = null; o.wt = 8; o.greet = 0; o.over = null; } continue; } if (/goat|ox/.test(q.k)) o.hand = { want: HOW[q.k][2], dir: atan2(x, z) }; else o.over = q; } }
}
