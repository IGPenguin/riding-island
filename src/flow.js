// Good riding, anywhere. A log taken cleanly, a long gallop along the surf, a turn into a turn: the two of them fall into step, and nobody counts anything.
// It shows in small things (light catching the dust behind them, a wider sky, a calmer saddle), and the horse answers: more breath, higher jumps, quicker feet.
import * as THREE from 'three';
import { height, offshore, share, smooth as ss, sky } from './island.js';
import { level } from './bond.js';
const { sin, cos, min, max, abs, sign } = Math, { damp, clamp } = THREE.MathUtils, rr = (a, b) => a + Math.random() * (b - a);
export class Flow {
  constructor(s) { this.s = s; this.k = 0; this.see = 0; this.lead = 0; this.held = 0; this.was = 0; this.logs = new Map(); this.said = 0; this.hi = 0; this.cam = 0; this.slide = null; this.sit = 0; this.pivot = 0; }
  get c() { return this.s.c; }
  add(n) { this.k = min(1, this.k + n); }
  /** a clean jump. The same log again and again is only exercise */
  over(L, H) { const t = this.c.time(), w = t - (this.logs.get(L) ?? -999); this.logs.set(L, t); if (this.logs.size > 40) this.logs.delete(this.logs.keys().next().value); this.add(w < 45 ? .05 : L.userData.built || L.userData.fence ? .15 : .26); this.landT = .9; this.s.school.jumped(H, w < 45); }
  /** the horse said no, or a tree did */
  bump(H, v) { this.s.body.bump(H, v); if (this.k > .1) this.k *= .35; }
  /** stick pulled right back at a gallop: she sits down in the saddle, the horse sits down on its haunches, and they slide. Returns true while it lasts */
  stop(dt, H, back) {
    this.pivot = max(0, this.pivot - dt); H.pivot = this.pivot > 0 ? 1 : 0; let S = this.slide; const c = this.c; if (!S && back > 2.2 && H.tk?.b !== 0 && H.tk?.b !== 2 /* that takes a bit */ && H.speed > 7 && !H.air && H.depth < .35 && !(H.swim > .1) && !c.combo()) { S = this.slide = { t: 0, v: H.speed, p: 0 }; H.spurt = 0; c.sound.burst(420, .9, .30, 'lowpass', .6, 120); c.sound.snort(); c.input.rumble(.5, 320); }
    if (S) { S.t += dt; if (H.speed < 1.5 || H.air || S.t > 2.4 || back < 1.2 && S.t > .5) { if (S.v > 8 && S.t > .5) this.add(.14); this.slide = null; this.pivot = .75; } }
    this.sit = damp(this.sit, this.slide ? ss(0, .22, S.t) * ss(1.2, 4, H.speed) : 0, this.slide ? 10 : 6, dt); H.sit = this.sit; if (!this.slide) return false; this.plough(dt, H, S); return true;
  }
  /** two furrows behind the hind feet, and what comes out of them */
  plough(dt, H, S) {
    const c = this.c, x = H.pos.x, z = H.pos.z, f = [sin(H.yaw), cos(H.yaw)], b = -.62 * (H.size || 1); S.p += H.speed * dt; const beach = height(x, z) < 1.9 || offshore(x, z) > -32; if (S.p > .13) { S.p = 0; for (const e of [-.17, .17]) { const X = x + f[0] * b + f[1] * e, Z = z + f[1] * b - f[0] * e, h = height(X, Z); if (beach) c.prints?.add(X, h, Z, H.yaw, h < .55, .8); } }
    if ((S.e = (S.e || 0) - dt) < 0) { S.e = .035; const e = Math.random() < .5 ? -.17 : .17, X = x + f[0] * b + f[1] * e, Z = z + f[1] * b - f[0] * e, h = height(X, Z), w = c.surface(X, Z).water - h, d = this.d ??= new THREE.Vector3(); d.set(f[0], 0, f[1]); if (w > .03) c.fx.splash(X, h + w, Z, d, H.speed * .8, .6); else if (beach) { c.fx.sand(X, h, Z, d, H.speed); for (let i = 0; i < 3; i++) c.fx.emit(X + rr(-.1, .1), h + .05, Z + rr(-.1, .1), f[0] * H.speed * rr(.3, .7) + rr(-.8, .8), rr(.6, 1.9), f[1] * H.speed * rr(.3, .7) + rr(-.8, .8), rr(.008, .022), .6, [.70, .56, .37], .9, 9); } else c.fx.turf(X, h, Z, d, H.speed); if (w <= .03 && c.weather.wet < .3 && (S.d = (S.d || 0) - .035) < 0) { S.d = .15; c.fx.dust(X, h, Z, d, H.speed * .42); } } // a little dust, not a wall of it
  }
  step(dt, H) {
    const s = this.s, c = this.c, v = H.speed, dep = H.depth || 0, was = this.k; let up = 0; if (H.air) { this.fly = 1; } else if (this.fly) { this.fly = 0; }
    if (!H.air && !(H.swim > .3)) {
      if (v > 8.2) up += this.k < .5 ? .034 : .010; /* a long gallop takes them half the way */ if (v > 5.5 && dep > .04 && dep < .75) up += .085; /* through the surf */ if (v > 7 && (H.ground || 0) > .12) up += .05; // and downhill
      const L = H.motion?.leadW, tr = H.turn || 0; if (v > 5.5 && abs(tr) > .55) this.held += dt; else this.held = max(0, this.held - dt * .8); if (v > 6 && L !== undefined && this.lead !== L && abs(tr) > .3) { if (this.held > .4) { this.add(.10); c.sound.burst(240, .10, .16, 'lowpass', .9, 110); } this.held = 0; } this.lead = L; // the changed lead comes out of the horse's own legs (gait.js)
      if (v > 6 && abs(tr) > 1.0) up += .06; // tight, and still fast
      if (v < 6.5) up -= v < 1 ? .30 : v < 4.6 ? .10 : .02;
    } else if (H.swim > .3) up -= .12; if (s.has_?.('swift')) up *= 1.15; this.k = clamp(this.k + up * dt, 0, 1); if (s.rides.run) this.k = min(this.k, .8); H.flow = this.k; this.see = damp(this.see, this.k, 1.4, dt); this.cam = ss(.25, 1, this.see) * ss(4, 8, v);
    // ---- what it looks like: seeds, sand and drops that hang in the light behind them
    const g = ss(.30, .95, this.see) * ss(5, 9, v); if (g > .02 && Math.random() < dt * 34 * g) { const e = Math.random() < .5 ? -1 : 1, b = rr(-1.5, .5), sd = e * rr(.35, 1.15), X = H.pos.x + sin(H.yaw) * b + cos(H.yaw) * sd, Z = H.pos.z + cos(H.yaw) * b - sin(H.yaw) * sd, wet = dep > .04, sand = !wet && (offshore(X, Z) > -30 || share('dune', X, Z) > .4), n = sky.uNight.value, l = (1 - .75 * n) * (1 - .5 * (c.weather.rain || 0)), col = wet ? [1.5 * l, 1.8 * l, 2.0 * l] : sand ? [2.1 * l, 1.6 * l, .95 * l] : [2.0 * l, 1.75 * l, .85 * l]; c.fx.emit(X, H.pos.y + rr(.25, 1.7), Z, sin(H.yaw) * v * .42 + rr(-.4, .4), rr(.15, .7), cos(H.yaw) * v * .42 + rr(-.4, .4), rr(.009, .019), rr(.9, 1.7), col, .85, .12); }
    // ---- and what it sounds like: the music leans in once, a thought once in a while
    if (was < .78 && this.k >= .78 && !(this.hi > c.time())) { this.hi = c.time() + 75; c.sound.swell(1); this.sw = 14; H.happy = max(H.happy || 0, 60); s.bond.add(H, 3, 'flow', 90); s.log('flow'); const D = s.diary.page.n; if (this.said !== D && !s.rides.run) { this.said = D; const w = ['There. No me and no horse, only going.', 'I don’t think either of us is steering.', 'Again. All of it, again.', 'If anybody asks, this is what we do all day.'][s.flags.flowed ? 1 + (D % 3) : 0]; s.flag('flowed'); setTimeout(() => this.k > .5 && c.toast(w, 2800), 1500); } } if (this.sw > 0 && (this.sw -= dt) <= 0) c.sound.swell(0);
  }
  rest(dt) { this.k = max(0, this.k - dt * .3); this.see = this.cam = 0; this.sit = 0; this.slide = null; if (this.sw > 0) { this.sw = 0; this.c.sound.swell(0); } }
}
