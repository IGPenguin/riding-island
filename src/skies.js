// What the weather does to somebody who lives in it: a gale that wants her hat, showers with the sun in them, days when nothing moves, and storms that mean it.
import { LOOSE } from './wardrobe.js';
import { height, offshore, fresh } from './island.js';
import { wind } from './world.js';
const { sin, cos, min, max, hypot, atan2 } = Math, R = Math.random, rr = (a, b) => a + R() * (b - a);
/** what she thinks when it is there, never the same twice running */
const SAY = {
  wind: ['Wind. My hat would like to go home without me.', 'Everything that isn’t tied on is going east today.', 'The palms are all pointing the same way. I’m not arguing with them.'],
  shower: ['Rain, and the sun didn’t even stop for it.', 'It rains out of a blue sky here. Nobody minds.', 'Wet again. Dry in ten minutes.'],
  haze: ['Not one leaf is moving. Even the shade is warm.', 'Too hot to think. The horses gave up before me.', 'The horizon has melted.'],
  storm: ['That one means it. Everybody under something.', 'I can feel that thunder in my teeth.', 'Not a day to be the tallest thing on a beach.'],
};
export class Skies {
  constructor(s) { this.s = s; this.c = s.c; this.last = {}; this.n = {}; this.wait = 40; this.hat = null; this.due = 14; }
  /** how strongly each of them is there */
  k(K) { const w = this.c.weather; return K === 'wind' ? w.kind === 'wind' ? w.gale : 0 : K === 'haze' ? w.calm : K === 'shower' ? w.kind === 'shower' ? min(1, w.rain * 3.2) : 0 : w.kind === 'storm' ? w.rain : 0; }
  update(dt) {
    const s = this.s, c = this.c, w = c.weather, me = c.me(); if (this.hat) this.chase(dt); if (!c.playing() || s.rest || s.panel || s.open) return; const day = s.diary.page.n, inn = c.sights.cave.inside(me.x, me.z);
    if ((this.wait -= dt) < 0 && !c.combo() && !s.rides.run && !inn && s.diary.ch > 0) { this.wait = 6; for (const K in SAY) if (this.k(K) > .72 && this.last[K] !== day) { this.last[K] = day; if (s.flags['sky_' + K] && R() < .55) break; const L = SAY[K], i = this.n[K] = ((this.n[K] ?? -1) + 1) % L.length; if (!s.flags['sky_' + K]) s.flag('sky_' + K); c.toast(L[i], 3800); this.wait = 45; break; } }
    // horses with the wind under their tails, and horses that would rather not
    if ((this.due -= dt) < 0) { this.due = rr(9, 22); const g = w.gale > .6, h = w.calm > .6; if (g || h) { const L = c.herd().filter(H => !H.ridden && !H.act && !H.task && hypot(H.pos.x - me.x, H.pos.z - me.z) < 35), H = L[R() * L.length | 0]; if (H) { H.motion.do(g ? R() < .5 ? 'shake' : 'nod' : 'no'); if (g && R() < .5) c.sound.snort(); } } }
    if (w.gale > .75 && !this.hat && this.lost !== day && !inn && (this.risk = (this.risk ?? rr(25, 70)) - dt * (1 - (LOOSE[s.ward.w.head] || 0)) * (c.mode() === 'ride' && c.horse().speed > 7 ? 2.5 : 1)) < 0) { this.risk = rr(60, 140); this.off(); }
  }
  // ---- the hat ----
  off() {
    const s = this.s, c = this.c, M = c.rider, p = M.hat, me = c.me(); if (!s.hatted || !p.visible || c.combo() || s.busy > 0 || s.rides.run || !['walk', 'ride'].includes(c.mode()) || offshore(me.x, me.z) > -30 || fresh(me.x, me.z) < 14 || s.nature.herd?.some(H => H.act?.hat)) return; this.lost = s.diary.page.n; p.updateWorldMatrix(true, false);
    const h = p.clone(); h.visible = true; h.traverse(o => { o.visible = true; o.matrixAutoUpdate = true; }); p.matrixWorld.decompose(h.position, h.quaternion, h.scale); s.group.add(h); p.visible = false; const w = wind.uWind.value; this.hat = { h, t: 0, vx: w.x * 1.2, vy: 2.5, vz: w.z * 1.2, sx: rr(2, 5), sz: rr(-3, 3), done: 0, x0: me.x, z0: me.z }; c.sound.gust?.(1, 1.6, 0, 1500); c.toast('My hat!', 2200);
  }
  /** up, over, along the ground on its brim, and then it lies there as if nothing had happened */
  chase(dt) {
    const H = this.hat, h = H.h, p = h.position, c = this.c, s = this.s, me = c.me(); if (c.rider.hat.visible || !s.hatted) { if (s.rest) this.back = 1; return this.home(); } /* somebody has given it back to her already */ if (H.done) { if (hypot(p.x - me.x, p.z - me.z) > 150) { this.gone = 1; h.visible = false; } return; }
    H.t += dt; const w = wind.uWind.value, k = min(1, dt * 1.7), g = height(p.x, p.z); H.vx += (w.x * 1.7 - H.vx) * k; H.vz += (w.z * 1.7 - H.vz) * k; H.vy -= 5.2 * dt; const nx = p.x + H.vx * dt, nz = p.z + H.vz * dt, wet = offshore(nx, nz) > -14 || fresh(nx, nz) < 4, wall = c.solids.some(o => o.r > 0 && hypot(o.x - nx, o.z - nz) < o.r + .2); if (wet || wall) { H.vx *= -.2; H.vz *= -.2; H.t += .8; } else { p.x = nx; p.z = nz; } p.y += H.vy * dt; h.rotateX(H.sx * dt); h.rotateZ(H.sz * dt);
    const low = g + .10; if (p.y < low) { p.y = low; if (H.t < 6 && hypot(p.x - H.x0, p.z - H.z0) < 14) { H.vy = rr(1.1, 2.3); H.sx = rr(3, 8); H.sz = rr(-4, 4); if (hypot(p.x - me.x, p.z - me.z) < 20) c.sound.burst(900, .06, .03, 'bandpass', 1, 500); } else { H.done = 1; p.y = g + .045; h.rotation.set(R() < .5 ? .06 : Math.PI - .1, rr(0, 6), .05); s.pointer.at('hat', p.x, p.z, { up: .5, r: 1.6 }); } }
  }
  actions(near) { const H = this.hat; if (!H?.done || this.gone) return; const p = H.h.position; near(p.x, p.z, 1.7, 'Pick up the hat', () => { const s = this.s; s.busy = .7; s.hands.take(p.x, p.y + .1, p.z, () => { this.home(1); this.c.sound.rustle(); }); this.c.toast(['We go together, or not at all.', 'Sand in it. Sand in everything.', 'One more time and I tie it on.'][(this.hn = (this.hn ?? -1) + 1) % 3], 3000); }); }
  home(show) { const H = this.hat; if (!H) return; H.h.removeFromParent(); this.hat = null; this.gone = 0; if (show && !this.s.rest) this.c.rider.hat.visible = this.s.hatted; }
  /** a night later it has found its way back by itself: she puts it on as she gets up, and wonders */
  morning() { const was = this.hat || this.back; this.back = 0; this.home(1); if (was) setTimeout(() => this.c.playing() && this.c.toast('My hat hung on a branch by the bed this morning. I’m not asking.', 4200), 5200); }
}
