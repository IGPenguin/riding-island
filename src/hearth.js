// How long a campfire lasts. Three logs carry it through an evening, each one more a little further, a ring of stones further still. Rain gets it unless there is a roof above,
// and nobody feeds it while she sleeps.
import { dryAt } from './roofs.js';
const { min, max } = Math, rr = (a, b) => a + Math.random() * (b - a);
/** seconds: a new fire, one more log, the most it takes, when it asks for wood, how long it stands heavy rain, a whole day, a night slept through. Stones: how many make a ring */
export const NEW = 600, LOG = 240, MOST = 1200, LOW = 300, RAIN = 55, DAY = 2700, NIGHT_LONG = 1300, STONES = 5;
export class Hearth {
  constructor(s) { this.s = s; this.c = s.c; }
  roofed(b) { return dryAt(b.x, b.z, this.c.sights); }
  /** with stones round it, or bare. In the cave somebody has laid them long ago */
  ring(b, on) { b.ring = on === 0 ? 0 : 1; b.stones.visible = !!b.ring && !b.cave; }
  actions(near, R) {
    const s = this.s, spare = s.flags.flint ? 2 : 0; if (s.got('stone') < STONES + spare) return; for (const b of s.builds) if (b.id === 'fire' && !b.ring && !b.cave && Math.hypot(b.x - R.x, b.z - R.z) < 2.6) {
      near(b.x, b.z, 2.6, 'Ring of stones', () => { s.busy = .7; s.hands.take(b.x, b.G.position.y + .1, b.z, () => { if (!s.bring('stone', STONES + spare)) return; s.items.stone -= STONES; this.ring(b, 1); s.dirty = true; this.c.sound.thud(); this.c.sound.thud(); this.c.toast('A ring of stones. It keeps the heat in, and some of the rain out.', 3600); s.save(); }); }); const e = s.lastNear?.(); if (e?.label === 'Ring of stones') { e.d += .9; e.weak = 1; } return;
    }
  }
  /** rain on an open fire right now */
  rained(b) { return this.c.weather.rain > .2 && !this.roofed(b); }
  feed(b) { b.fuel = min(MOST, max(0, b.fuel) + LOG); b.asked = 0; }
  /** once a frame for every fire. d: how far away she is */
  burn(b, dt, d) {
    if (!(b.fuel > 0)) { b.wet = 0; return; } const s = this.s, c = this.c, rain = c.weather.rain; if ((b.look = (b.look || 0) - dt) < 0) { b.look = .6; if (d < 80) b.open = this.rained(b); /* further away nobody knows which roofs stand there */ }
    b.fuel -= dt * (b.ring ? .67 : 1); b.wet = b.open ? (b.wet || 0) + dt * rain / RAIN / (b.ring ? 2 : 1) : max(0, (b.wet || 0) - dt / 40);
    if (b.open && d < 30 && Math.random() < dt * 5) c.fx.emit(b.x + rr(-.25, .25), b.G.position.y + .3, b.z + rr(-.25, .25), 0, rr(.5, .9), 0, .13, 1.7, [.74, .74, .76], .22, -.1, .4);
    if (b.wet >= 1) return this.out(b, d); if (b.fuel < 60 && d < 12 && !b.asked && c.playing()) { b.asked = 1; c.toast('The fire is nearly down. One more log?', 3000); }
  }
  out(b, d) { const c = this.c; b.fuel = b.wet = 0; this.s.dirty = true; if (d > 40) return; for (let i = 0; i < 16; i++) c.fx.emit(b.x + rr(-.3, .3), b.G.position.y + .3, b.z + rr(-.3, .3), 0, rr(.6, 1.3), 0, .18, 2.2, [.72, .72, .74], .30, -.1, .5); c.sound.hiss_?.(false, .5); if (d < 25) c.toast('The rain has it. A roof over the next one.', 3600); }
  /** time that went by while she slept, in seconds */
  pass(t) { for (const b of this.s.builds) if (b.id === 'fire' && b.fuel > 0) { b.fuel = max(0, b.fuel - t); b.wet = 0; } }
  /** may a fire be lit here? */
  no(x, z) { return this.rained({ x, z }) ? 'Not in this rain. Under a roof it would burn.' : ''; }
}
