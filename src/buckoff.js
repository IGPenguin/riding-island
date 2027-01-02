// When a horse has had enough of its rider. One number says how bad it is: anger, a tired body and fright, against how well the two know each other.
// It always asks first: flat ears, a hop, a snort. Slower, or a hand on the neck, and it is over. The three bucks themselves are in body.js.
import * as THREE from 'three';
import { height, offshore, fresh } from './island.js';
import { level } from './bond.js';
import { nature } from './nature.js';
import { bodyOf } from './body.js';
import { isZebra } from './zebra.js';
import { TREADS } from './stirrups.js';
const { sin, cos, min, max, hypot, atan2, abs, PI } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
/** WARN: from here on it says so. STAY: below this she keeps her seat. PUSH: seconds of hard riding after the warning. REST: seconds until the next one */
export const WARN = .50, STAY = .36, PUSH = 2.2, REST = 240;
/** by hearts, 0 to 5: how much of its bad mood ends up on her */
const HEARTS = [1.25, 1.1, .85, .55, .28, .10], NERVES = { sweet: .8, proud: 1.05, shy: 1.15, wild: 1.15, dreamy: .8, cheeky: 1 };
const ASK = {
  fright: 'NAME saw it too, and has stopped listening to me. Slower. A hand on the neck.', whip: 'NAME’s back came up under me. Whatever I’m doing, I should do less of it.',
  tired: 'NAME has nothing left, and says so with a hop. Slower now.', angry: 'That was a hop, and not a happy one. Slower now.',
}, FELL = {
  fright: ['NAME left. I was still on top at the time.', 'NAME took fright, and I took the short way down. HE had asked me to slow down.'], whip: ['I had the stick. NAME had the rest of the horse.', 'The whip, once too often. HE put me in the grass, and I had it coming.'],
  tired: ['I asked for more than there was. The ground had some left.', 'I pushed much too hard, and landed in the grass. HE was right.'], angry: ['NAME asked me politely, and then not.', 'HE was cross, I kept on riding, and then I was sitting in the grass.'],
};
export class Buckoff {
  constructor(s) { this.s = s; this.c = s.c; this.w = null; this.cool = 0; this.fear = 0; this.look = 0; this.pain = null; }
  /** not in the first days, a race, a lesson or a chapter that has other worries */
  ok(H) { const s = this.s, c = this.c; return !!H?.tame && H.age >= 3 && s.body.on && s.diary.page.n > 3 && c.mode() === 'ride' && !c.combo() && !s.ring.on && !s.haul.on && !s.cart?.on && !s.panel && !H.air && !(H.swim > .3); }
  /** [how bad, why]: 0 nothing, 1 as bad as it gets */
  bad(H) {
    const b = bodyOf(H), M = min(1.1, H.sour || 0) * .75, E = min(1, clamp((b.hot - .55) / .45, 0, 1) * .6 + (b.d > .8 ? .3 : 0) + (H.fed < .1 ? .3 : 0) + (b.s > .7 ? .3 : 0) + (b.st ? .5 : 0)) * .35, F = this.fear * .75 * (H.tr === 'brave' ? .4 : 1);
    return [clamp((M + E + F) * HEARTS[level(H)] * NERVES[nature(H).c] * (isZebra(H) ? 1.35 : 1), 0, 1), F > max(M, E) ? 'fright' : H.whipped && M > .2 ? 'whip' : E > .12 ? 'tired' : 'angry'];
  }
  /** something frightened the horse under her. k: 0..1 */
  fright(H, k) { k *= 1 - .6 * (this.s.calmby?.by(H).k || 0); if (this.ok(H) && k > this.fear) this.fear = min(1, k); }
  /** what she passes: raiders, a fire close by, wild dogs */
  around(H) { const s = this.s, p = H.pos, d = (x, z) => hypot(x - p.x, z - p.z); if (s.pirates?.raid?.crew.some(q => q.state === 'alive' && q.alerted && d(q.pos.x, q.pos.z) < 7)) this.fright(H, .6); if (H.speed > 5 && s.builds.some(b => b.id === 'fire' && b.fuel > 0 && d(b.x, b.z) < 2.4)) this.fright(H, .55); if (s.dogs?.raid?.L.some(D => d(D.pos.x, D.pos.z) < 4)) this.fright(H, .65); }
  update(dt) {
    const s = this.s, c = this.c, H = c.mode() === 'ride' ? c.ridden() : null, lit = c.weather.flash > .9; if (lit && !this.lit && H) this.fright(H, .5); this.lit = lit; this.cool = max(0, this.cool - dt); if (this.pain && (this.pain.t -= dt) <= 0) this.hurt(); if (!H || s.body.toss) { this.w = null; if (!H) this.fear = 0; return; }
    const I = c.input, hard = I.gallop && H.speed > 4.5, soft = s.petting?.A === H; if (soft) this.fear = 0; this.fear = max(0, this.fear - dt / (hard ? 14 : 4)); if ((this.look -= dt) < 0) { this.look = .4; this.around(H); }
    const [x, why] = this.bad(H), w = this.w; if (!w) { if (x >= WARN && this.cool <= 0 && H.speed > 2.5 && this.ok(H)) this.ask(H, why); return; }
    if (w.H !== H || !this.ok(H) && !H.air) { this.w = null; return; } w.t += dt; w.push = max(0, w.push + (hard ? dt : -1.5 * dt)); w.ease = hard ? 0 : (w.ease || 0) + dt; H.pin = max(H.pin || 0, .8); H.motion.life.alertW = 1; if (soft || w.ease > 2.5 || x < .30) { this.over(H, w); return; }
    if (w.t > 1.2 && w.push > PUSH + 6 * s.ward.k('seat') && x >= WARN * .9) this.go(H, x, w.why);
  }
  ask(H, why) { const s = this.s, c = this.c; this.w = { H, why, t: 0, push: 0 }; H.air = true; H.vy = 1.5; H.buckS = 1; H.motion.life.swT = 0; c.sound.snort(); c.jolt(.2); c.input.rumble(.4, 120); s.body.say(ASK[why], H, 3600); }
  over(H, w) { this.w = null; this.fear = 0; this.cool = 12; H.motion.life.alertW = 0; H.sour = max(0, (H.sour || 0) - .12); this.c.sound.breath?.(.10, .5); if (!this.s.flags.eased_) { this.s.flag('eased_'); this.s.body.say('NAME blows out through the nose. So do I.', H, 2800); } void w; }
  /** from words to bucks. Friends of four hearts stop instead */
  may(H) { return HEARTS[level(H)] >= .5; }
  go(H, x, why) { this.w = null; this.s.body.toss = { H, t: 0, n: 0, b: 0, x, why }; }
  /** the last buck is over. Her seat, or the grass */
  land(q) {
    const s = this.s, c = this.c, H = q.H, [now, y] = this.bad(H), x = clamp(max(q.x || 0, now, q.x ? 0 : .6), 0, 1), why = q.why || y; this.fear = 0; this.cool = REST; H.warn = 0; H.led = 0;
    if (x * (1 - 2 * s.ward.k('seat')) < STAY) { H.sour = .35; s.body.halt = 1.2; c.input.toggleGallop = false; s.body.say('Still up here. I’d like to say I meant that.', H, 3600); return; }
    const k = clamp((x - .45) / .5, 0, 1); H.sour = .2; H.huff = why === 'fright' ? 0 : 1; const me = c.me(), from = { x: me.x, z: me.z }; this.pain = { t: .66, dmg: lerp(.10, .25, k), from: { x: me.x - sin(H.yaw), z: me.z - cos(H.yaw) } };
    const soft = H.tk?.s && TREADS[H.tk.st]?.fall; if (soft) { this.pain.dmg *= soft; if (!s.flags.pegfall) { s.flag('pegfall'); setTimeout(() => c.playing() && s.body.say('My boots were out of the pegs before I knew it. It could have been worse.', H, 3600), 6500); } }
    c.throwOff(); this.bolt(H, lerp(5, 60, k * k), from); c.sound.whinny(.9);
    s.log('thrown'); if (H.huff) s.log('huff', H.name); s.hbook.write(H, FELL[why][1]); s.dirty = true; setTimeout(() => c.playing() && s.body.say(FELL[why][0], H, 4200), 1500); setTimeout(() => { if (H.huff > .5) s.body.say('Food, a hand, the brush. Or we walk home. I’m not getting up there now.', H, 5600); else if (!H.ridden) s.body.say('NAME has stopped, over there, and is looking back. I could whistle.', H, 4200); }, 8000);
  }
  /** never the last of her */
  hurt() { const p = this.pain, V = this.s.vitals; this.pain = null; const d = min(p.dmg, (V?.hp ?? 0) - .08); if (d > .01) V.hurt(d, p.from); }
  /** away from where it happened, d metres: over open ground, not into the sea and not down a cliff. Then it turns round and looks */
  bolt(H, d, from) { const s = this.s; if (H.act) s.nature.end(H); H.flee = 0; s.nature.give(H, { k: 'own', T: 40, far: 2, left: d, d, from, a: H.yaw, f: (H, A, dt) => this.away(H, A, dt) }); }
  safe(H, a) { let y = height(H.pos.x, H.pos.z); for (const r of [3, 6, 10]) { const x = H.pos.x + sin(a) * r, z = H.pos.z + cos(a) * r, h = height(x, z); if (offshore(x, z) > -7 || fresh(x, z) < 1.5 || abs(h - y) > (r > 5 ? 2.2 : 1.8)) return false; y = h; } return true; }
  away(H, A, dt) {
    const s = this.s, me = this.c.me(); if (A.p) { H.motion.life.at = me; if (A.t > A.p + 5) { s.nature.end(H); H.home = H.pos.clone(); } return [0, abs(atan2(sin(atan2(me.x - H.pos.x, me.z - H.pos.z) - H.yaw), cos(atan2(me.x - H.pos.x, me.z - H.pos.z) - H.yaw))) > .5 ? atan2(me.x - H.pos.x, me.z - H.pos.z) : null]; }
    A.left -= H.speed * dt; A.gz = 0; const gone = hypot(H.pos.x - A.from.x, H.pos.z - A.from.z); if (A.left <= 0 || gone >= A.d || A.t > 25) { A.p = A.t; this.c.sound.snort(); return [0, null]; }
    if ((A.see = (A.see || 0) - dt) < 0) { A.see = .25; const want = gone > 1 ? atan2(H.pos.x - A.from.x, H.pos.z - A.from.z) : A.a; let b = null; for (let i = 0; i < 13 && b === null; i++) { const a = want + (i + 1 >> 1) * (i % 2 ? 1 : -1) * PI / 7; if (this.safe(H, a)) b = a; } if (b === null) { A.left = 0; return [0, null]; } A.a = b; }
    return [min(A.d > 20 ? 8.5 : 5, 2.2 + A.left * .6), A.a];
  }
}
