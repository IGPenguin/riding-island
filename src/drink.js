// Fresh water. She kneels and drinks from her hands; a horse she sits on, or one that finds its own way there, puts its nose in.
// Water is not a meal, but it takes the edge off.
import { fresh, height } from './island.js';
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export class Drink {
  constructor(s) { this.s = s; this.c = s.c; this.t = 0; this.on = null; this.fill = 0; this.n = 0; this.w = 0; this.spot = null; this.lt = 0; }
  /** the nearest water in front: from (x, z) looking along yaw, between a and b metres away */
  find(x, z, yaw, a, b, wide = .9) { for (let d = a; d <= b; d += .25) for (const o of [0, wide * .5, -wide * .5, wide, -wide]) { const X = x + Math.sin(yaw + o) * d, Z = z + Math.cos(yaw + o) * d; if (fresh(X, Z) < -.12 && this.c.surface(X, Z).water > height(X, Z) + .02) return { x: X, z: Z, o }; } return null; }
  /** water within reach of her hands. It is offered by the heal button (remedy.js) and never takes the big one: beside water she may want to fish, shoot or fill a bucket */
  spot_() { const R = this.c.rider.pos; if (this.on || this.s.food > .97 || this.fill > 2.2 || this.s.bucket.up && this.s.bucket.level < .95 || fresh(R.x, R.z) > 2.4 || this.c.depth() > .75) return null; return this.find(R.x, R.z, this.c.rider.yaw, .5, 2.0, 1.1); }
  sip(p) { const s = this.s, R = this.c.rider; this.on = { p, y: this.c.surface(p.x, p.z).water, t: 0, yaw: Math.atan2(p.x - R.pos.x, p.z - R.pos.z), n: 0 }; const d = Math.hypot(p.x - R.pos.x, p.z - R.pos.z), k = Math.min(.55, d) / (d || 1); this.on.x = R.pos.x + (p.x - R.pos.x) * k; this.on.z = R.pos.z + (p.z - R.pos.z) * k; s.busy = Math.max(s.busy, 2.7); s.finish?.('drink'); }
  /** the horse under her. Standing at the water it lowers its head by itself after a moment, or at once when asked */
  ahead(H) { if (H.speed > .3 || H.air || H.swim > .1 || fresh(H.pos.x, H.pos.z) > 4) return null; if ((this.lt -= 1) < 0) { this.lt = 12; this.spot = this.find(H.pos.x, H.pos.z, H.yaw, 1.1 * H.size, 2.3 * H.size, .6); } return this.spot; }
  horse(H, dt, still) {
    if (!still || H.speed > .12) { this.w = 0; this.now = 0; this.lt = 0; return false; } const p = this.ahead(H); if (!p) { this.w = 0; return false; } this.w += dt; const dry = H.bo?.d > .3; if (!this.now && (this.w < 1.6 || H.fed > .985 && !dry)) return false; this.now = Math.max(this.now || 0, .01) + dt; if (this.now > 9 || H.fed > .995 && !(H.bo?.d > .06) && this.now > 4) { this.now = 0; this.w = -14; return false; }
    if (H.graze > .75) { H.fed = Math.min(1, H.fed + dt / 40); H.wind = Math.min(1, (H.wind ?? 1) + dt / 6); this.ripple(H, dt); } if (!this.said && this.now > 3) { this.said = 1; this.c.think(`${H.name} drinks as if it were a job.`, 2600); } return true;
  }
  ripple(H, dt) { if ((H.lap = (H.lap || 0) - dt) > 0) return; H.lap = .85; const x = H.pos.x + Math.sin(H.yaw) * 1.7 * H.size, z = H.pos.z + Math.cos(H.yaw) * 1.7 * H.size; this.c.rings?.add(x, z, .22, .7, 1.2); if (H.pos.distanceTo(this.c.me()) < 14) this.c.sound.burst(620, .12, .06, 'bandpass', 2, 380); }
  update(dt) {
    this.fill = Math.max(0, this.fill - dt / 70); const o = this.on; if (!o) return; const s = this.s, c = this.c, R = c.rider; if (c.mode() !== 'walk') { this.on = null; return; } o.t += dt; const e = Math.min(1, dt * 7); R.pos.x += (o.x - R.pos.x) * e; R.pos.z += (o.z - R.pos.z) * e; R.yaw += Math.atan2(Math.sin(o.yaw - R.yaw), Math.cos(o.yaw - R.yaw)) * e;
    if (o.n < 1 && o.t > .55) { o.n = 1; c.sound.burst(900, .22, .10, 'bandpass', 1.4, 420); c.rings?.add(o.p.x, o.p.z, .3, 1.1, 1.4); for (let i = 0; i < 5; i++) c.fx.drop(o.p.x + (Math.random() - .5) * .2, o.y + .05, o.p.z + (Math.random() - .5) * .2, (Math.random() - .5) * .8, 1.1 + Math.random() * .6, (Math.random() - .5) * .8, .010, .5); }
    if (o.n < 2 && o.t > 1.45) { o.n = 2; s.food = Math.min(1, s.food + .09); s.sting = Math.min(s.sting || 0, 3); this.fill++; c.sound.burst(420, .16, .07, 'lowpass', 1, 240); s.dirty = true; s.log?.('water'); if (!this.n++) c.think('Cold and sweet. It fools my stomach for a while.', 4200); else if (this.fill > 2.2) c.think('Enough. I slosh when I walk.', 2400); }
    if (o.t > 2.6) this.on = null;
  }
  /** her pose: down on one knee, both hands into the water, up to the mouth */
  pose(R, v, palm) {
    const o = this.on, t = o.t, dn = ss(0, .45, t) * (1 - ss(2.05, 2.6, t)), up = ss(.85, 1.25, t), low = 1 - ss(1.95, 2.3, t); R.crouch(dn * .46, dn * .62, dn * .10); R.torso.rotation.x += dn * (.42 - up * .22); R.head.rotation.x += dn * (.10 + up * .12) * (1 - up) - up * dn * .16; R.root.updateMatrixWorld(true); if (t < .12 || low < .05) return;
    const w = R.own(v(o.p.x, o.y + .015, o.p.z)); for (const i of [0, 1]) { const g = i ? 1 : -1, a = w.clone().add(v(g * .035, 0, 0)), m = R.mouth(v(g * .028, -.030, .050)), p = a.lerp(m, up); R.hold(i, p, palm(i, v(-g * .28, 1 - up * .60, -.95 * up).applyQuaternion(R.tq), v(-g * (.30 + up * .30), -.25 + up * 1.05, 1 - up * .80).applyQuaternion(R.tq)), 'nut', v(g * .75, -.75, .1).applyQuaternion(R.tq), true); }
  }
}
