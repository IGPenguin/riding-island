// The highest thing a horse can do with her on its back: at the top of a jump it folds its knees and kicks out straight behind, and for a moment
// nothing of it touches anything. The old books call it a capriole. Here it is Jump, and Jump once more in the air.
import { level } from './bond.js';
import { skill } from './school.js';
import { sure } from './tricks.js';
import { smooth as ss } from './island.js';
const { min, max, sin, cos } = Math;
/** like a line in TRICKS: name, how hard, what she says when it has got it */
export const CAP = ['Kick out', 4, 'flies, and kicks the sky on the way.'];
/** hearts and jumping it takes; seconds the kick lasts */
export const HEART = 3, JUMP = .4, LEN = .52;
export class Kick {
  constructor(s) { this.s = s; this.H = null; this.q = 0; }
  ready(H) { return level(H) >= HEART && skill(H, 'jump') >= JUMP; }
  /** Jump was pressed while H is in the air */
  tap(H) {
    const s = this.s, c = s.c; if (!H?.tame || !H.air || H.cap || H.swim > .3 || c.combo() || H.vy < -3.2) return false; const Q = s.tricks, known = sure(H, 'cap'), open = known || this.ready(H), n = min(1, (H.tl?.cap || 0) / 3);
    if (!open) { if (level(H) < 2) return false; H.cap = { t: 0, w: .22 }; this.H = H; s.hbook.once('cap0', level(H) < HEART ? 'A small kick, up there. NAME has ideas. One more heart, and we’ll see.' : 'NAME has the idea, but not the legs yet. More jumping first.', H, 4200, 700); return true; }
    H.cap = { t: 0, w: known ? 1 : .40 + .45 * n }; this.H = H; H.vy = max(H.vy, 1.0 + H.cap.w * .9); c.sound.swish(); if (known) { c.input.rumble?.(.5, 120); return true; }
    if (Q.full(H)) { if (c.time() > this.q) { this.q = c.time() + 40; setTimeout(() => c.playing() && c.toast(Q.say(H), 2600), 900); } return true; }
    const got = Q.lesson(H, 'cap', CAP); s.school.learn(H, 'jump', .008); s.hbook.once('cap1', 'Half a kick and half a hiccup. But NAME meant it. Again!', H, 3800, 900); if (!got) return true;
    setTimeout(() => { s.hearts(H); c.sound.tada(false); c.toast(`${H.name} ${CAP[2]}`, 3800); s.bond.add(H, 4, 'trick'); s.hbook.write(H, 'Jump, and at the very top a kick with both hind feet. NAME can fly now.', 1); s.log('trick', H.name); s.deeds.hit('trick'); s.deeds.hit('capriole'); s.save(); }, 1300); return true;
  }
  update(dt) {
    const s = this.s, c = s.c, H = this.H; if (H?.cap) { const K = H.cap, a = K.t; K.t += dt; H.capW = K.w * ss(0, .13, K.t) * ss(LEN, LEN - .17, K.t); if (a < .13 && K.t >= .13 && K.w > .3) { const S = H.size || 1, x = H.pos.x - sin(H.yaw) * 1.5 * S, z = H.pos.z - cos(H.yaw) * 1.5 * S; for (let i = 0; i < 6 * K.w; i++) c.fx.emit(x, H.pos.y + .8, z, -sin(H.yaw) * 3 + (Math.random() - .5), Math.random() * 1.5, -cos(H.yaw) * 3 + (Math.random() - .5), .012, .7, [.24, .18, .11], 6, .2); c.sound.burst(210, .16, .3 * K.w, 'lowpass', 1, 90); } if (!H.air || H.speed === undefined) { H.cap = null; H.capW = 0; this.H = null; } }
    // it lands, and there was time to spare up there: she notices, once
    const R = c.mode() === 'ride' ? c.horse() : null, up = !!R?.air; if (this.up === R && R && !up && !s.flags.cap2 && !(R.tl?.cap > 0) && this.ready(R)) s.hbook.once('cap2', 'NAME had time to spare up there. One more tap on Jump, in the air, and who knows.', R, 5000, 500); this.up = up ? R : null;
  }
}
