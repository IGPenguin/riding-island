// A flat hand on the flank: a step over, please. For whoever stands in the way: horse, ox, goat, dog or cat, if it knows her. A hen gets picked up.
// With empty hands it stands on the big button; the stroke is a tap on the button of the tricks.
import * as THREE from 'three';
import { height, offshore, fresh } from './island.js';
import { level } from './bond.js';
import { nature } from './nature.js';
const { atan2, sin, cos, hypot, abs, max } = Math, wrap = a => atan2(sin(a), cos(a)), rnd = Math.random;
/** how near she has to stand, how far it goes, how fast, how high her hand lies */
const HOW = { horse: [2.1, 3.0, 1.5, 1.15], ox: [2.3, 2.8, 1.0, 1.05], goat: [1.5, 2.2, 1.3, .55], dog: [1.5, 2.2, 1.7, .42], cat: [1.2, 1.6, 1.2, .20] };
const SAY = { horse: ['Over a bit. Thank you.'], ox: ['A wall with ears. It thinks about it, and moves.'], goat: ['Offended, but out of the way.'], dog: ['It moves over and looks as if that was the plan.'], cat: ['Three steps. Not one more.'] };
/** how a horse takes it. Friends move at a touch, the rest by character: seconds before it goes, how fast it steps aside, and what she makes of it the first time */
const MANNER = {
  touch: [0, .85, 'One finger was enough. NAME knew where I wanted HIM.'],
  step: [.15, .70, ''],
  lean: [1.15, .50, 'NAME leans back at me first. Then moving was HIS own idea.'],
  jump: [0, 2.7, 'Sideways, on all four feet at once. A hand on the neck first, next time.'],
  brisk: [0, 1.05, 'NAME was gone before I had finished asking.'],
  doze: [1.3, .42, 'It takes a while to reach NAME in there. Then HE moves.'],
};
export const manner = H => { const c = nature(H).c; return level(H) >= 3 ? 'touch' : c === 'shy' ? H.happy > 20 ? 'step' : 'jump' : { proud: 'lean', cheeky: 'lean', wild: 'brisk', dreamy: 'doze' }[c] || 'step'; };
export class Nudge {
  constructor(s) { this.s = s; this.c = s.c; this.L = []; }
  /** the animal in front of her that would mind her hand: { k, o, p } */
  who(round) {
    const s = this.s, c = this.c, R = c.rider, me = R.pos; let b = null, m = 1e9; const see = (k, o, p) => { const d = hypot(p.x - me.x, p.z - me.z), a = abs(wrap(atan2(p.x - me.x, p.z - me.z) - R.yaw)); if (d > HOW[k][0] || a > (round ? 4 : k === 'horse' || k === 'ox' ? 1.35 : 1.0) || abs((p.y ?? me.y) - me.y) > 1.2 || this.L.some(q => q.o === o)) return; if (d + a * .5 < m) { m = d + a * .5; b = { k, o, p, a }; } };
    for (const H of c.herd()) if (H.tame && !H.ridden && !H.lead && !H.act?.lock && !(H.motion.life.lie > .1)) see('horse', H, H.pos);
    for (const g of c.animals().goats) if (!g.dead && !g.lead && !g.hand && (g.friend || g.pen)) see('goat', g, g.pos); for (const o of s.plains.oxen) if (!o.dead && !o.lead && !o.hand && !o.mad && (o.friend || o.pen)) see('ox', o, o.pos);
    for (const D of s.dogs.mine) if (D.st !== 'held' && !D.b && !D.duck && !D.ride) see('dog', D, D.pos); for (const D of s.cats.mine) if (!D.on && !D.jp && D.st !== 'held' && !D.ride) see('cat', D, D.pos); return b;
  }
  free_(p, x, z, l) { const s = this.s; return !(offshore(x, z) > -2 || fresh(x, z) < .5 || abs(height(x, z) - height(p.x, p.z)) > l * .55 || this.c.solids.some(q => hypot(q.x - x, q.z - z) < q.r + .5 || hypot(q.x - (p.x + x) / 2, q.z - (p.z + z) / 2) < q.r + .3) || s.builds.some(b => hypot(b.x - x, b.z - z) < (b.id === 'fire' ? 1.3 : .9)) || s.ranch.segs.some(q => s.ranch.dist(q, { x, z }) < .5)); }
  /** a horse yields to the hand: sideways from her, back if she stands before its chest, on if she is behind it. [to its left, forwards, metres] or nothing */
  yield_(H) {
    const p = H.pos, me = this.c.me(), n = sin(H.yaw), c = cos(H.yaw), dx = me.x - p.x, dz = me.z - p.z, l = dx * c - dz * n, f = dx * n + dz * c, k = H.size, side = l > 0 ? -1 : 1, W = f > .85 * k && abs(l) < .55 * k ? [[0, -1], [side, 0], [-side, 0]] : f < -.95 * k && abs(l) < .55 * k ? [[0, 1], [side, 0], [-side, 0]] : [[side, 0], [side * .7, .7], [side * .7, -.7], [0, 1], [0, -1]];
    for (const m of [1.7, 1.1]) for (const [a, b] of W) if (this.free_(p, p.x + (c * a + n * b) * m, p.z + (c * b - n * a) * m, m) && !this.s.knack.cut(p.x, p.z, p.x + (c * a + n * b) * m, p.z + (c * b - n * a) * m)) return [a, b, m]; return null;
  }
  /** over it goes, each in its own way */
  over(H, [a, b, m]) {
    const s = this.s, c = this.c, k = manner(H), [wait, v, say] = MANNER[k], L = H.motion.life, hers = (c.me().x - H.pos.x) * cos(H.yaw) - (c.me().z - H.pos.z) * sin(H.yaw) > 0 ? 1 : -1; let far = 0, was = H.pos.clone(), sprang = 0;
    if (k === 'jump') { c.sound.snort(); L.alert = 1; } else if (k === 'lean' && a) this.again = { H, t: .62 };
    s.nature.give(H, { k: 'own', T: 9, f: (H, A, dt) => {
      far += hypot(H.pos.x - was.x, H.pos.z - was.z); was.copy(H.pos); A.lean = k === 'lean' && a && A.t < wait ? hers : 0; if (k === 'doze' && A.t < wait) { L.soft = max(L.soft, .7); return [0, null]; } if (A.t < wait) return [0, null];
      if (k === 'jump') { L.alert = 1; if (!sprang) { sprang = 1; H.air = true; H.vy = 1.5; } if (A.t < .34) return [b > 0 ? 2 : 0, null, { sl: a * v, bk: b < 0 ? 1.8 : 0 }]; if (A.t < 1.7) return [0, null]; if (A.t < 3.4) return s.nature.face(H, c.me().x, c.me().z); s.nature.end(H); H.rest = 10; return [0, null]; }
      const left = m - far; if (left < .12 || A.t > wait + 6) { s.nature.end(H); H.rest = 14; return [0, null]; } const u = v * Math.min(1, .35 + left * 1.3); return [b > 0 ? b * u * 1.2 : 0, null, { sl: a * u, bk: b < 0 ? -b * u * .8 : 0 }];
    } }); H.arrived = 0;
    if (say && !s.flags['nudge_' + k]) { s.flag('nudge_' + k); s.flag('nudge_horse'); s.log?.('nudge', H.name); setTimeout(() => c.playing() && c.toast(s.nature.fill(say, H), 3200), 1000 + wait * 600); return true; }
  }
  /** where it goes: away from her, and round whatever stands there */
  way(k, p) {
    const me = this.c.me(), a = atan2(p.x - me.x, p.z - me.z), l = HOW[k][1]; for (const v of [0, .4, -.4, .8, -.8, 1.2, -1.2]) { const x = p.x + sin(a + v) * l, z = p.z + cos(a + v) * l; if (this.free_(p, x, z, l)) return [x, z]; } return null;
  }
  /** empty hands, nobody on a rope and nobody to fight: then a hand is for this */
  get free() { const s = this.s, c = this.c; return (!s.tool || s.tool === 'hands') && c.mode() === 'walk' && !(c.rider.speed > 2) && !s.leads.active.length && !document.body.classList.contains('fight'); }
  /** the big button: a nudge where a punch or a stroke would be, the stroke has its own button, and leading wants the rope in her hand. Things in the grass wait only for an animal right in front of her */
  big(best) { if (best && !/^(Stroke |Lead |Gather |Pick up the stone)/.test(best.label)) return best; const st = /^(Stroke|Lead) /.test(best?.label || ''), w = this.free && this.who(st); return w && (!best || st || w.a < .5) ? { d: 1, label: 'Nudge', run: () => this.push(w), x: w.p.x, z: w.p.z } : best || null; }
  /** within arm's length first: nobody moves a horse from two steps away */
  push(w) { const me = this.c.me(), d = hypot(w.p.x - me.x, w.p.z - me.z); if (w.k !== 'horse' || d < this.arm(w.o, me)) return this.lay(w); this.up = { w, t: 1.1 }; this.s.busy = 1.2; }
  /** how far from the middle of a horse her hand lies on it: its flank is close, its chest and its tail are not */
  arm(H, me) { const n = sin(H.yaw), c = cos(H.yaw), dx = me.x - H.pos.x, dz = me.z - H.pos.z, l = abs(dx * c - dz * n), f = abs(dx * n + dz * c); return H.size * (l > f ? .92 : 1.45); }
  near(dt) { const q = this.up, R = this.c.rider, p = q.w.p, dx = p.x - R.pos.x, dz = p.z - R.pos.z, d = hypot(dx, dz) || 1; q.t -= dt; R.yaw = atan2(dx, dz); if (q.t < 0 || d < this.arm(q.w.o, R.pos) || this.c.mode() !== 'walk') { this.up = null; R.speed = 0; if (this.c.mode() === 'walk' && !q.w.o.ridden && !q.w.o.lead) this.lay(q.w); return; } R.speed = 1.3; R.pos.x += dx / d * 1.3 * dt; R.pos.z += dz / d * 1.3 * dt; }
  lay({ k, o, p }) {
    const s = this.s, c = this.c, me = c.me(), q = k === 'horse' && this.yield_(o), t = q || this.way(k, p); s.busy = .5; const d = max(.01, hypot(p.x - me.x, p.z - me.z)), r = k === 'horse' || k === 'ox' ? .55 : .12, S = o.size || o.root?.scale.x || 1; c.rider.yaw = atan2(p.x - me.x, p.z - me.z);
    s.hands.take(p.x - (p.x - me.x) / d * r, (p.y || height(p.x, p.z)) + HOW[k][3] * (k === 'horse' ? S : 1), p.z - (p.z - me.z) / d * r, () => {
      c.sound.burst(240, .06, .10, 'lowpass', 1, 140); c.input.rumble(.15, 40); if (k === 'horse' && (o.sulk || o.huff > .5) || !t) { o.motion?.do('no', { len: .9 }); if (!t) c.toast('Nowhere to go for it.', 2200); return; }
      if (q) { if (this.over(o, q)) return; } else if (k === 'horse') { s.nature.give(o, { k: 'own', x: t[0], z: t[1], T: 6, f: (H, A) => s.nature.go(H, A.x, A.z, .5, 1.5) || (s.nature.end(H), H.rest = 14, [0, null]) }); o.arrived = 0; } else { this.L.push({ k, o, x: t[0], z: t[1], t: 0 }); if (o.pos && k !== 'dog' && k !== 'cat') o.goal = null; }
      if (k === 'dog' && o.mode === 'guard' && o.post) o.post = { x: t[0], z: t[1] }; if (!s.flags['nudge_' + k]) { s.flag('nudge_' + k); s.log?.('nudge', o.name || k); const l = SAY[k]; setTimeout(() => c.toast(l[(rnd() * l.length) | 0], 3000), 900); }
    });
  }
  /** those that are on their way over: they are steered until they are there */
  update(dt) {
    if (this.up) this.near(dt);
    { const q = this.again; if (q && (q.t -= dt) < 0) { this.again = null; const H = q.H, me = this.c.me(), d = max(.01, hypot(H.pos.x - me.x, H.pos.z - me.z)); if (d < 2.4 && this.c.mode() === 'walk') this.s.hands.take(H.pos.x - (H.pos.x - me.x) / d * .5, H.pos.y + 1.15 * H.size, H.pos.z - (H.pos.z - me.z) / d * .5, () => this.c.sound.burst(200, .07, .10, 'lowpass', 1, 120)); } } // she puts her shoulder into it
    for (const q of [...this.L]) { q.t += dt; const o = q.o, x = q.x - o.pos.x, z = q.z - o.pos.z, d = hypot(x, z); if (d < .4 || q.t > 4 || o.dead || o.lead) { this.L.splice(this.L.indexOf(q), 1); if (/goat|ox/.test(q.k)) { o.hand = null; o.wait = 6; } else { o.goal = null; o.wt = 8; o.greet = 0; o.over = null; } continue; } if (/goat|ox/.test(q.k)) o.hand = { want: HOW[q.k][2], dir: atan2(x, z) }; else o.over = q; } }
}
