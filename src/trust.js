// What a horse agrees to. Fresh from the wild it walks and trots with her. The canter, the gallop, the sprint and jumping
// it lends her one after the other: for time spent together, and for practice. And when it says no, it says why.
import { level } from './bond.js';
import { skill, SKILL } from './school.js';
import { ZEBRA, SAYS, isZebra, STIFF, stubborn } from './zebra.js';
const { min, max, sin, abs, hypot } = Math, rnd = Math.random, pick = l => l[(rnd() * l.length) | 0];
/** the fastest for each step, in metres a second; what the button is called */
const FAST = [4.7, 8.2, 99, 99], WORD = ['Trot', 'Canter', 'Gallop', 'Gallop'];
export class Trust {
  constructor(s) { this.s = s; this.no = null; this.run = 0; this.asked = 0; this.on = null; }
  /** dogs behind them, or the mountain: then nobody asks who knows whom */
  danger(H) { const s = this.s, r = s.dogs?.raid; return !!s.c.volcano?.blow || !!r && r.L.some(D => hypot(D.pos.x - H.pos.x, D.pos.z - H.pos.z) < 60); }
  /** how much a zebra still does as it likes; nothing in all others */
  own(H) { return STIFF(H) ? stubborn(H, level(H), SKILL.reduce((a, k) => a + min(.5, skill(H, k)), 0) / 1.6) : 0; }
  /** 0 trot, 1 canter, 2 gallop, 3 gallop and sprint (split across hearts 1, 2, 4 — or 3 with wind training) */
  pace(H) { if (!H?.tame || this.danger(H)) return 3; const l = level(H) - (this.own(H) > .55 ? 1 : 0), w = skill(H, 'wind'); return l > 3 || l > 2 && w >= .25 ? 3 : l > 1 || l > 0 && w >= .40 ? 2 : l > 0 ? 1 : 0; }
  word(H) { return WORD[this.pace(H)]; }
  say(t, H, ms = 3400) { this.s.c.toast(this.s.hbook.fill(t, H), ms); }
  /** how fast, at most, and a little of its own mind about where to. [want, turn] */
  limit(dt, H, want, gallop, t) {
    if (this.no) { const n = this.no; if ((n.t += dt) > (n.soft ? .85 : 1.15) || n.H !== H) this.no = null; else return [n.soft ? min(want, 1.8) : 0, n.t > .30 ? n.side * (n.soft ? .55 : .9) : 0]; } const p = this.pace(H), z = this.own(H); if (z > .28 && want > 1.2 && !this.danger(H) && !this.s.rides?.run && !this.s.c.combo() && (this.mind = (this.mind ?? 30) - dt) < 0) { const [a, b] = ZEBRA.mind; this.mind = (a + (b - a) * z) * (.7 + rnd() * .6); const soft = z <= .55; this.no = { H, t: 0, side: rnd() < .5 ? 1 : -1, soft }; H.motion.do('no', { len: soft ? .75 : 1 }); this.s.c.sound.snort(); if (!(this.zs > this.s.c.time())) { this.zs = this.s.c.time() + 35; this.say(pick(SAYS), H, 3000); } return [soft ? min(want, 1.8) : 0, 0]; } if (p > 1 || !(want > 0)) { this.asked = 0; return [want, 0]; }
    let top = FAST[p]; if (!p) { /* a few strides of canter now and then, because it feels like it */ this.run += dt; if (gallop && this.run % 11 < 3.5 || this.s.rides?.run) top = 6.4; } if (want <= top) return [want, 0];
    if (gallop && (this.asked += dt) > 1.6) { const s = this.s, k = p ? 'canter1' : 'trot1'; if (!s.flags[k]) { s.flag(k); this.say(p ? 'That’s as fast as NAME trusts me, for now. Another heart, or a few long canters.' : 'NAME won’t run with me yet. A brush, a carrot, some quiet rides. Then we’ll see.', H, 5200); if (!p) H.motion.do('no', { len: 1 }); } }
    return [top, !p && H.speed > 3.4 ? .12 * sin(t * .55 + H.id * 2) : 0];
  }
  /** what there is to look forward to: for the horse's page */
  row(H) { const p = this.pace(H); return ['pace', p + (level(H) > 4 ? 1 : p > 2 ? 1 : p > 0 ? 1 : 0), ['Walks and trots with me. More would be rude.', 'Canters with me. Flat out, not yet.', 'Gallops with me. The last bit HE keeps for later.', 'Gives me everything there is.'][p], p > 2 ? 'Nothing to add. Hold on.' : p > 1 ? 'Long gallops, with a walk in between, until HE has the breath for a sprint.' : 'Time does it: food, a brush, clean hooves, one lesson a day. Hearts come from that, hardly from riding about.' + (p ? ' Long canters help too.' : '')]; }
  // ---- jumping ----
  /** how sure it is about this one, 0..1. o: { L, d } what lies ahead */
  sure(H, o) {
    const l = level(H), j = skill(H, 'jump'), f = skill(H, 'feet'), v = H.speed, F = o?.L?.userData.fence; let k = [.0, .35, .70, 1.06, 1.3, 1.5][l] + j * 1.5 + f * .5 + (H.tr === 'jumper' || isZebra(H) ? .25 : 0) - this.own(H) * .5; if (F) k -= .22; const why = { a: 0, v: 0 };
    if (o) { const e = o.L.matrixWorld.elements, n = hypot(e[8], e[10]) || 1, c = abs((sin(H.yaw) * e[8] + Math.cos(H.yaw) * e[10]) / n); why.a = c < .80 ? .35 : 0; why.v = v < 2.2 ? .15 : v > 9 ? .20 : 0; k -= why.a + why.v; } if (H.sour > .4 || H.huff > 0) k -= .3; return [k, why];
  }
  /** three hearts, before that no jumping at all; at three hearts the first jumps are steady ones, full height at four */
  shy(H) { return !!H?.tame && level(H) < 3 && !this.danger(H) && !this.s.rides?.run; }
  low(H) { return H?.tame && level(H) === 3 && !this.danger(H) && !this.s.rides?.run ? .84 : 1; }
  /** will it jump? Asked once for each approach */
  will(H, o) {
    const s = this.s; if (!H.tame || s.sense.on || s.c.combo() || this.danger(H)) return true; if (this.no) return false; if (this.shy(H)) { H.motion.do('no', { len: .9 }); if (!(this.said > s.c.time())) { this.said = s.c.time() + 9; this.say(s.flags.hop0 ? 'Not yet. Three hearts, then NAME jumps.' : 'Hop? NAME doesn’t see what for. Three hearts, then we’ll talk.', H, 3400); s.flag('hop0'); } return false; } if (!o || o.d > 5) return true;
    const [k, why] = this.sure(H, o); if (k >= .85 || k > .28 && rnd() < k) return true; this.refuse(H, o, why, k); return false;
  }
  refuse(H, o, why, k) {
    const s = this.s, c = s.c, first = !s.flags.refused; this.no = { H, t: 0, side: rnd() < .5 ? 1 : -1 }; H.motion.do('no', { len: 1.1 }); c.sound.snort(); c.input.rumble?.(.35, 160); if (H.speed > 1.8 && !why.a) s.school.learn(H, 'jump', .034); s.dirty = true;
    if (first) { s.flag('refused'); this.say('NAME stops dead. We hardly know each other. Hearts first, or poles on the ground, or just once more.', H, 5600); s.hbook.write(H, 'Would not jump with me. Fair enough. We start small.'); return; }
    if (this.said > c.time()) return; this.said = c.time() + 9; this.say(why.a ? 'Too crooked for NAME. Straight at it.' : why.v && H.speed > 5 ? 'Too fast. NAME couldn’t even look at it.' : why.v ? 'No run-up, no jump, says NAME.' : k > .2 ? pick(['Nearly. NAME thought about it.', 'So close. Once more, calmly.']) : pick(['No, says NAME. Quite clearly.', 'NAME looked at it, and then at me. No.']), H, 2800);
  }
}
