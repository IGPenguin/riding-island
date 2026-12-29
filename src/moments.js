// Things that happen to people who ride a lot: the wild herd falls in beside you, dolphins keep pace along the surf.
// Nothing announces them and nothing asks for them. They come when you gallop, and go when you stop.
import { height, offshore, fresh } from './island.js';
const hyp = Math.hypot, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Moments {
  constructor(s) { this.s = s; this.g = 0; this.shore = 0; this.rest = 25; this.rest2 = 15; this.on = 0; }
  update(dt, t) {
    const s = this.s, c = s.c, me = c.me(), H = c.mode() === 'ride' ? c.horse() : null, v = H?.speed || 0, off = offshore(me.x, me.z), free = H && !c.combo() && !s.rides.run && !s.leads.active.length && v > 8.4; this.rest -= dt; this.rest2 -= dt;
    this.g = free ? this.g + dt : Math.max(0, this.g - dt * 2); this.shore = free && off > -17 && off < 4 ? this.shore + dt : Math.max(0, this.shore - dt * 2);
    if (free && this.shore > 5 && this.rest2 < 0 && c.weather.rain < .6) { this.shore = 0; this.rest2 = 150 + Math.random() * 150; const a = Math.atan2(me.z, me.x), vx = Math.sin(H.yaw), vz = Math.cos(H.yaw), dir = Math.sign(-Math.sin(a) * vx + Math.cos(a) * vz) || 1; c.wild.escort(a, dir, 3 + (Math.random() * 2 | 0)); c.sound.gull(); if (!s.flags.escort) { s.flag('escort'); setTimeout(() => c.toast('Look to the sea!', 2600), 1500); } s.log('dolphins'); s.bond.add(H, 3, 'sea', 60); }
    if (free && this.g > 7 && this.rest < 0 && !this.on && off < -9 && hyp(me.x, me.z) > 100) this.call(H, me);
    if (this.on) this.lead(dt, t, H, me);
  }
  /** who comes: wild ones first, and if they are all hers by now, the ones that are free */
  call(H, me) {
    const c = this.s.c, L = c.herd().filter(h => h !== H && !h.lead && h.ward !== 1 && !(h.calmed > 0) && (h.age ?? 3) > 1 && (h.wild || h.tame && !this.s.ranch.pen(h.pos))).sort((a, b) => !!b.wild - !!a.wild || hyp(a.pos.x - me.x, a.pos.z - me.z) - hyp(b.pos.x - me.x, b.pos.z - me.z)).slice(0, 4); if (L.length < 2) { this.rest = 60; return; }
    let n = 0; const y = H.yaw; L.forEach((h, i) => { const s = i % 2 ? 1 : -1, d = hyp(h.pos.x - me.x, h.pos.z - me.z); if (d > 36) { let ok = null; for (let k = 0; k < 14 && !ok; k++) { const b = 17 + (i >> 1) * 6 + k * 1.5, e = s * (6 + i * 2 + k * 1.4), x = me.x - Math.sin(y) * b + Math.cos(y) * e, z = me.z - Math.cos(y) * b - Math.sin(y) * e; if (offshore(x, z) < -7 && fresh(x, z) > 3 && !c.solids.some(o => hyp(o.x - x, o.z - z) < o.r + 1.4) && Math.abs(height(x, z) - me.y) < 6) ok = [x, z]; } if (!ok) return; h.home0 ??= { x: h.home.x, z: h.home.z }; h.pos.set(ok[0], height(...ok), ok[1]); h.yaw = y; h.speed = 11; } h.with = { e: s * (3.6 + (i >> 1) * 2.7 + Math.random()), b: 1.2 + (i >> 1) * 2.4 - Math.random() * 3.2, ph: Math.random() * 6 }; h.graze = 0; h.goal = null; h.scare = 0; n++; });
    if (n < 2) { for (const h of L) h.with = null; this.rest = 30; return; } this.on = 1; this.T = 34 + Math.random() * 14; this.slow = 0; this.H = H; c.sound.whinny(.9); setTimeout(() => c.sound.whinny(.5), 900); c.sound.swell?.(1); this.s.log('herdrun'); this.s.bond.add(H, 5, 'herd', 60);
  }
  lead(dt, t, H, me) {
    const c = this.s.c, L = c.herd().filter(h => h.with); this.T -= dt; this.slow = !H || H.speed < 5.2 ? this.slow + dt : Math.max(0, this.slow - dt); if ((this.nh = (this.nh || 5) - dt) < 0) { this.nh = 5 + Math.random() * 8; c.sound.whinny(.25 + Math.random() * .25); }
    if (this.T < 0 || this.slow > 1.6 || !L.length || c.combo() || this.s.rides.run) { this.on = 0; this.rest = 200 + Math.random() * 160; this.g = 0; c.sound.swell?.(0); if (this.T < 12 && !this.s.deeds.got.herd) this.s.deeds.hit('herd'); for (const h of L) { h.away = 5.5 + Math.random() * 2; h.awayA = Math.atan2(h.pos.x - me.x, h.pos.z - me.z); h.with = null; } if (L.length) c.sound.whinny(.6); }
  }
  /** where a horse that runs along wants to be right now: speed and direction, or nothing */
  drive(h, dt) {
    if (h.away > 0) { h.away -= dt; if (h.away <= 0 && h.home0) { h.home.x = h.pos.x; h.home.z = h.pos.z; h.home0 = null; } return [8.6, h.yaw + wrap(h.awayA + Math.sin(h.away) * .3 - h.yaw) * .8]; } const W = h.with, R = this.H; if (!W || !R) return null; W.ph += dt; const s = Math.sin(R.yaw), k = Math.cos(R.yaw), e = W.e + Math.sin(W.ph * .5) * .9, b = W.b + Math.sin(W.ph * .37 + 1) * 1.8, x = R.pos.x + k * e - s * b + s * 5, z = R.pos.z - s * e - k * b + k * 5, ah = (R.pos.x + k * e - s * b - h.pos.x) * s + (R.pos.z - s * e - k * b - h.pos.z) * k, far = hyp(x - h.pos.x, z - h.pos.z); return [Math.max(3, Math.min(ah > 14 ? 17.5 : 14, R.speed + ah * .55)), far > 3.5 ? Math.atan2(x - h.pos.x, z - h.pos.z) : R.yaw];
  }
}
