// She drives. A board across the front of the cart to sit on, one in front of it for her boots, and long reins over the back of the horse to its mouth.
// While she is up there the mode is 'drive': main.js asks go() what the horse has to do, and after the cart has moved sit() puts her where it is.
import * as THREE from 'three';
import { height } from './island.js';
import { frame, palm, keys } from './rider.js';
import { L, R as RAD, SEAT, STEP } from './cartshape.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, exp, sign, PI } = Math, { clamp, lerp } = THREE.MathUtils, damp = (a, b, k, dt) => b + (a - b) * exp(-k * dt), wrap = a => atan2(sin(a), cos(a)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/** seconds: up over the shaft, down again, and the jump when there is no time for that */
const UP = 1.7, DOWN = 1.45, LEAP = .62;
/** where she puts her foot first, and where she stands before that */
const FOOT = [.475, 1.06], BY = [1.04, 1.02], SOLE = .100, KG = 58;
const WORDS = ['Easy, NAME. It’s only wood.', 'Good, NAME. Just like that.', 'Yes, NAME. It comes along. It always will.', 'I’m still here, NAME. Right behind the noise.'];

export class Driver {
  constructor(cart) { this.k = cart; this.s = cart.s; this.c = cart.c; this.p = null; this.w = 0; this.v = 0; this.a = null; this.fore = this.side = this.bob = this.bobV = this.brk = this.go_ = this.turn = 0; this.dir = null; this.lag = 0; this.wait = 0; this.rein = 0; this.P = Array.from({ length: 6 }, () => new V()); this.via = { p: [new V(), new V()], w: 0, sag: .05, hx: 0, hz: 0, hip: 0 }; this.ease = 1; }
  /** she is up there, or on her way up or down */
  get on() { return !!this.p && this.p.k !== 'to'; }
  get kilos() { return this.on ? KG : 0; }
  at(x, y, z, o = new V()) { return this.k.S.body.localToWorld(o.set(x, y, z)); }
  /** which side of the shafts she stands on, close enough to climb up: 1, -1 or 0 */
  near() {
    const k = this.k, T = k.on, s = this.s, c = this.c; if (!T || T.p !== 'go' || this.p || abs(k.v) > .12 || c.mode() !== 'walk' || s.busy > 0 || s.rest || s.hens?.held || c.combo()) return 0; const M = c.rider.pos, X = M.x - k.x, Z = M.z - k.z, x = X * cos(k.a) - Z * sin(k.a), z = X * sin(k.a) + Z * cos(k.a); return z > -.6 && z < 3.4 && abs(x) > .3 && abs(x) < 2.2 && abs(M.y - k.y + RAD) < 1 ? sign(x) : 0;
  }
  /** B on the pad, G, or the button. True: that was for the cart */
  press() {
    const c = this.c, T = this.k.on, m = c.mode(); if (m === 'drive') { this.down(); return true; } if (m !== 'walk' || !T || T.p !== 'go') return false; const e = this.near(); if (e) { this.up(e); return true; } if (hypot(T.H.pos.x - c.rider.pos.x, T.H.pos.z - c.rider.pos.z) > 3.1) return false; this.no(T.H); return true;
  }
  no(H) { this.k.now('noride', 'Not with a cart behind HIM. I walk, or I sit on the cart.', H, 6, 3600); }

  // ---- up and down ----
  up(e) { const T = this.k.on, s = this.s; if (T.H.lead) s.leads.free(T.H.lead, true); s.leads.letGo?.(); this.p = { k: 'to', t: 0, e }; }
  /** as soon as the wheels stand */
  down() { const p = this.p; if (p?.k === 'sit') p.stop = p.stop ? 0 : 1; }
  /** on her own feet to where she can step up */
  walk(dt) {
    const p = this.p, k = this.k, c = this.c, M = c.rider, T = k.on; if (c.mode() !== 'walk' || !T || T.p !== 'go' || p.t > 6 || this.s.rest || abs(k.v) > .3) { this.p = null; return; } this.s.busy = max(this.s.busy, .3); const q = k.at(p.e * BY[0], BY[1], this.P[0]), x = q.x - M.pos.x, z = q.z - M.pos.z, d = hypot(x, z);
    if (d > .22) { M.yaw += wrap(atan2(x, z) - M.yaw) * min(1, dt * 10); M.speed = min(1.9, .5 + d * 2); return; } M.speed = 0; const to = wrap(k.a - p.e * PI / 2 - M.yaw); M.yaw += to * min(1, dt * 11); if (abs(to) > .35 && p.t < 5) return;
    p.k = 'up'; p.t = 0; p.x = M.pos.x; p.z = M.pos.z; p.a = M.yaw; this.tool = this.s.tool; this.s.tool = 'hands'; this.s.busy = 0; this.a = null; this.v = k.v; this.dir = null; this.s.agility?.clear?.(); c.drives(T.H); this.c.sound.leather?.(1);
  }
  end() { this.p = null; this.via.w = 0; if (this.tool && this.s.tool === 'hands') this.s.tool = this.tool; this.tool = null; const T = this.k.on; if (T) T.H.speed = 0; }
  /** the cart has lost its horse, or she cannot stay. quiet: without the jump */
  lose(quiet) {
    if (!this.p) return; const c = this.c, k = this.k, M = c.rider; if (!this.on) { this.p = null; return; } const e = this.open(), q = k.at(e * 1.5, .9, this.P[0]); if (quiet || !c.playing()) { M.pos.set(q.x, height(q.x, q.z), q.z); M.yaw = k.a; this.end(); return c.drives(null); }
    const o = M.root.position; this.p = { k: 'leap', t: 0, e, a: M.root.rotation.y, x0: o.x, y0: o.y, z0: o.z, x: q.x + sin(k.a) * .5, z: q.z + cos(k.a) * .5 }; c.input.rumble(.6, 160); c.jolt?.(.3);
  }
  /** the side with room beside it: the left one, if it is all the same */
  open() { const k = this.k, f = e => { const q = k.at(e * BY[0], BY[1], this.P[1]), h = height(q.x, q.z), w = this.c.surface(q.x, q.z).water - h; return this.c.solids.some(o => o.r > 0 && !o.cart && !(o.hTop < .3) && hypot(o.x - q.x, o.z - q.z) < o.r + .32) || abs(h - k.y + RAD) > .6 || w > .9; }; return f(1) && !f(-1) ? -1 : 1; }

  // ---- what the horse is told ----
  /** in every frame while she is up there. I: the stick, yaw: where the camera looks */
  go(dt, I, yaw) {
    const k = this.k, T = k.on, c = this.c, s = this.s, p = this.p, H = T?.H; I.toggleGallop = false; if (!p) return void c.drives(null); if (!H) { const h = c.horse(); /* it has gone, and she is still in the air */ if (h.flee > 0) h.flee -= dt; return void c.drive(h, dt, h.flee > 0 ? 8 : 0, h.flee > 0 && h.from ? atan2(h.pos.x - h.from.x, h.pos.z - h.from.z) : null); } const mag = p.k === 'sit' && !p.stop ? min(1, hypot(I.x, I.y)) : 0, tow = s.haul.tow(H), b = H.tk?.b ? 1 : 0, v = H.speed;
    // from behind it hears a click and feels the rein: a horse that knows its work answers at once, on a halter all of it takes longer
    let want = mag < .08 ? 0 : mag < .42 ? 1.45 : lerp(1.6, 4.4, ss(.42, .80, mag)); if (want && v < .1 && !T.back) { if ((this.wait += dt) < .12 + .45 * (1 - tow) + (b ? 0 : .25)) want = 0; else if (!this.told) { this.told = 1; c.sound.burst(2100, .03, .09, 'bandpass', 8, 1700); H.motion.life.hark = -1; if (tow < .35 && !(this.looked > c.time())) { this.looked = c.time() + 50; T.see = 1.6; k.once('drive1', 'NAME looks round for me. Back here, NAME. Behind the noise.', H, 3800); } } } else if (!want) { this.wait = 0; if (v < .1) this.told = 0; }
    if (want) { this.last = want; this.lag = b ? .10 : .55; } else if ((this.lag -= dt) > 0 && v > .6) want = min(this.last, v);
    if (want) { const to = yaw + atan2(-I.x, I.y); if (mag >= .08) this.dir = this.dir === null || v < .15 || abs(wrap(to - this.dir)) > 2 ? to : this.dir + wrap(to - this.dir) * min(1, dt * (b ? 9 : 2.6)); } else this.dir = null; const dir = want ? (this.dir ?? k.a) + (b ? 0 : .10 * sin(k.t * .9) + .05 * sin(k.t * 2.3)) : null;
    const still = !want && v < .08 && H.turf && !(H.depth > .1); this.still = still ? (this.still || 0) + dt : 0; const eat = this.still > 6 && (H.fed ?? 1) < .8 && T.fret < .2; H.graze = damp(H.graze, eat ? 1 : 0, eat ? 1.6 : 5, dt); H.fed = clamp((H.fed ?? 1) + (H.graze > .7 ? dt / 22 : v > 1 ? -dt / 700 : 0), 0, 1); H.wind = min(1, (H.wind ?? 1) + dt / 11);
    c.drive(H, dt, want && s.body.cap(H, want, dt), dir); if (p.stop && abs(k.v) < .14 && v < .2) { this.p = { k: 'down', t: 0, e: this.open() }; c.sound.leather?.(1); }
  }
  /** the big button: nothing up there needs a hand, but somebody in front may need a word */
  word() { const T = this.k.on; return this.p?.k === 'sit' && T && (T.fret > .22 || T.no > .4) && !(this.said > this.c.time()) ? this.wd ??= { label: 'Kind word', run: () => this.speak() } : null; }
  speak() { const k = this.k, T = k.on; if (!T) return; const H = T.H, c = this.c; this.said = c.time() + 4; T.fret *= .55; if (T.no > .6 && T.air > .1 && !T.cant) T.no = .6; this.s.haul.trust(H, .012); H.motion.life.hark = -1; H.motion.life.lickW = 1; setTimeout(() => { H.motion.life.lickW = 0; }, 1600); k.say(WORDS[this.wn = ((this.wn ?? -1) + 1) % WORDS.length], H, 2400); c.sound.nicker?.(.35); }

  // ---- how she sits ----
  /** after the cart has found its place, and before her hands move */
  sit(dt) {
    const p = this.p; if (!p) return; p.t += dt; if (p.k === 'to') return this.walk(dt); const R = this.c.rider, k = this.k, T = k.on; if (this.s.tool !== 'hands') { this.s.tool = 'hands'; k.now('hands', 'Both hands are full of reins.', T?.H || k.haul.last, 20, 2400); }
    R.speed = abs(k.v); this.air(dt); if (p.k === 'up') this.climb(p, min(1, p.t / UP)); else if (p.k === 'down') this.climb(p, 1 - min(1, p.t / DOWN)); else if (p.k === 'leap') this.leap(p); else this.seat();
    if (p.k === 'up' && p.t > UP) { p.k = 'sit'; p.t = 0; k.once('seat', 'A plank, two reins, and NAME from behind. I’ve had worse seats.', T?.H || k.haul.last, 4200); } else if (p.k === 'down' && p.t > DOWN) { const q = k.at(p.e * BY[0], BY[1], this.P[0]); R.pos.set(q.x, height(q.x, q.z), q.z); R.yaw = k.a - p.e * PI / 2; this.end(); this.c.drives(null); } else if (p.k === 'leap' && p.t > LEAP + .30) { R.pos.set(p.x, height(p.x, p.z), p.z); R.yaw = p.a; this.end(); this.c.drives(null); }
  }
  /** what the cart does to somebody who only sits on it */
  air(dt) { if (!(dt > 0)) return; const k = this.k, v = k.v, w = this.a === null ? 0 : wrap(k.a - this.a) / max(dt, 1e-3), ac = clamp((v - this.v) / max(dt, 1e-3), -8, 8); this.a = k.a; this.v = v; this.fore = damp(this.fore, ac, 7, dt); this.side = damp(this.side, clamp(v * w, -4, 4), 5, dt); this.turn = damp(this.turn, clamp(w * 1.1, -1, 1), 5, dt); this.brk = damp(this.brk, clamp(-this.fore * .32 - .1, 0, 1), 8, dt); this.go_ = damp(this.go_, clamp(this.fore * .4, 0, 1), 6, dt); this.ease = damp(this.ease, abs(v) > .3 ? 0 : 1, 2, dt); const y = k.y, u = clamp((y - (this.y ?? y)) / max(dt, 1e-3), -2, 2), h = min(dt, .033); this.y = y; this.bobV += (-this.bob * 160 - this.bobV * 15 - (u - (this.u ?? u)) * 6 / max(h, .008) * h) * h; this.u = u; this.bob = clamp(this.bob + this.bobV * h, -.030, .045); this.rat = damp(this.rat || 0, k.rat || 0, 4, dt); }
  put(p, y) { const q = this.c.rider; q.pos.set(p.x, y ?? p.y - .80, p.z); }
  seat() {
    const R = this.c.rider, k = this.k, B = k.S.body, t = k.t, O = R.root, o = this.at(0, SEAT[0], SEAT[1], O.position), e = B.rotation, up = -e.x, roll = e.z, lat = clamp(this.side * .055, -.16, .16), b = this.brk, g = this.go_, sh = this.rat * (sin(t * 13.7) * .5 + sin(t * 21.3) * .5), z = this.ease, st = this.turn; this.put(o); R.yaw = k.a; O.rotation.set(-up * .75, k.a, roll * .75); O.updateMatrixWorld(true);
    R.begin('drive', 'seat'); R.plant = null; R.sky = 0; R.settle = .36; R.hips.position.set(-lat * .10, .112 + this.bob + sh * .004, -.015 - b * .02); R.hips.rotation.set(-.10 - b * .06 + z * -.02, st * .05, -lat * .35 - roll * .15);
    R.torso.rotation.set(.13 + up * .62 - b * .24 - g * .10 + z * .05 - this.bob * 1.6 + sin(t * 1.6) * .008 + sh * .006, st * .17, lat * 1.0 - roll * .55 + sh * .005); R.head.rotation.set(.02 - up * .15 + b * .16 + g * .05 + this.bob * .8, st * .42 + (R.turnTo || 0) * .7 + z * sin(t * .37) * .20, -lat * .45);
    for (const i of [0, 1]) { const s = i ? 1 : -1; R.foot(i, R.own(this.at(s * .150, STEP[0] + SOLE, STEP[1] - .085 + (b > .3 ? .02 : 0), this.P[2])), new V(s * .34, .8, 1), -.10 - b * .10, s * .16); }
    this.hands(1, st, b, z);
  }
  /** a rein in each hand over her knees, elbows at her sides. The inner hand asks for the turn, both of them ask for a halt */
  hands(w, st, b, z, only) { const R = this.c.rider, tr = this.s.torchUp; for (const i of [0, 1]) { if (only !== undefined && only !== i || i && tr) continue; const s = i ? 1 : -1, inn = max(0, st * s); R.hold(i, new V(s * lerp(.078, .10, inn) + st * .025 * w, .300 - z * .035 + b * .030 + this.bob * .6, .330 - b * .085 - inn * .07 - z * .03), frame(new V(-s * .30, 1, .12), new V(-s * .22, -.16 - z * .10, 1)), 'rein', new V(s * .45, -.9, -.6), true); } }
  /** a foot on the shaft, the other over it, round, and down on the board */
  climb(p, k) {
    const R = this.c.rider, K = this.k, e = p.e, O = R.root, g = q => height(q.x, q.z), near = e > 0 ? 1 : 0, far = 1 - near, w = (x, y, z) => this.at(e * x, y, z), G = (x, z) => { const q = w(x, 0, z); q.y = g(q); return q; }, f = ss(.42, .82, k), yaw = K.a - e * PI / 2 * (1 - f), [sy, sz] = SEAT;
    const h = keys(k, [[0, BY[0], -RAD + .96, BY[1]], [.16, BY[0] - .05, -RAD + .84, BY[1]], [.44, .60, .74, 1.04], [.62, .34, 1.02, 1.04], [.86, .02, sy + .19, sz + .06], [1, 0, sy + .112, sz - .015]]), o = w(...h); if (k < .16) o.y = lerp(g(o) + .96, o.y, ss(0, .16, k)); this.put(o); O.position.copy(o); O.position.y -= lerp(.96, .112, ss(.6, 1, k)); O.rotation.set(K.S.body.rotation.x * .75 * f, yaw, K.S.body.rotation.z * .75 * f); O.updateMatrixWorld(true); R.yaw = yaw;
    R.begin(p.k === 'up' ? 'up' : 'down', 'ground'); R.plant = null; R.settle = .30; R.hips.position.copy(R.own(o)); const [hx, hz, tx] = keys(k, [[0, .02, 0, .04], [.16, .26, .05, .20], [.44, .34, .16, .22], [.62, .34, .08, .16], [.86, .12, 0, .16], [1, -.10, 0, .13]]); R.hips.rotation.set(hx, 0, e * -hz); R.torso.rotation.set(tx, 0, e * hz * .4); R.head.rotation.set(.10 * (1 - f), 0, 0);
    const path = (rows, i) => { const [x, y, z, on] = keys(k, rows), q = w(x, y, z); if (on < .999) { const l = G(x, z); q.y = lerp(l.y + SOLE, q.y, on); } return q; }, sh = .142 + SOLE - .02, st = STEP[0] + SOLE, pole = new V(e * .35, .6, 1);
    const N = path([[0, BY[0] - .08, 0, BY[1] + .12, 0], [.08, BY[0] - .08, 0, BY[1] + .12, 0], [.20, .72, .10, FOOT[1] + .02, .8], [.30, ...[FOOT[0], sh, FOOT[1]], 1], [.72, FOOT[0], sh, FOOT[1], 1], [.82, .30, st + .10, STEP[1] - .12, 1], [.93, .150, st, STEP[1] - .085, 1], [1, .150, st, STEP[1] - .085, 1]]), F = path([[0, BY[0] - .06, 0, BY[1] - .12, 0], [.22, BY[0] - .06, 0, BY[1] - .12, 0], [.40, .86, .26, 1.0, 1], [.54, .42, .46, 1.10, 1], [.70, -.12, st + .10, STEP[1] - .10, 1], [.80, -.150, st, STEP[1] - .085, 1], [1, -.150, st, STEP[1] - .085, 1]]);
    R.foot(near, R.own(N), pole.clone(), .25 * ss(.08, .2, k) * ss(.34, .24, k) - .1 * f, (near ? 1 : -1) * .16); R.foot(far, R.own(F), new V(-e * .3, .5, 1), .75 * ss(.20, .30, k) * ss(.70, .52, k) - .1 * f, (far ? 1 : -1) * .16, .5 * ss(.18, .26, k) * ss(.40, .30, k));
    // one hand on the end of the seat, the other on the rail behind it, until she turns
    const H = (i, x, y, z) => this.grab(i, w(x, y, z)); if (k > .06 && k < .60) H(near, .50, sy + .035, sz + .06); else if (k >= .60) this.hands(0, 0, 0, 1, near); if (k > .12 && k < .74) H(far, lerp(.60, .30, ss(.45, .7, k)), sy + .035, sz - .06); else if (k >= .74) this.hands(0, 0, 0, 1, far); R.act += k < .06 ? 0 : k < .12 ? 1 : k < .60 ? 2 : k < .74 ? 3 : 4;
  }
  grab(i, q) { const R = this.c.rider, s = i ? 1 : -1; R.hold(i, R.own(q), palm(i, new V(0, -1, 0), new V(-s * .25, -.1, 1)), 'flat', new V(s * .8, -.35, -.6), true); }
  /** off it sideways, landing in her knees */
  leap(p) {
    const R = this.c.rider, u = min(1, p.t / LEAP), g = height(p.x, p.z), O = R.root, y0 = p.y0 - .70, land = ss(LEAP, LEAP + .08, p.t) * ss(LEAP + .30, LEAP + .10, p.t), x = lerp(p.x0, p.x, u), z = lerp(p.z0, p.z, u), y = lerp(y0, g, u * u) + .42 * u * (1 - u); O.position.set(x, y, z); O.rotation.set(0, p.a, 0); O.updateMatrixWorld(true); R.pos.set(x, y, z); R.yaw = p.a; R.begin('leap', 'ground'); R.plant = null; R.settle = .20; const a = sin(min(1, u) * PI), d = a * .10 + land * .30;
    R.hips.position.set(0, .96 - d, -.04 * land); R.hips.rotation.set(.12 + land * .35, 0, 0); R.torso.rotation.set(.12 + land * .30, 0, 0); R.head.rotation.set(-.15 * land, 0, 0); for (const i of [0, 1]) { const s = i ? 1 : -1; R.foot(i, new V(s * (.12 + .05 * a), SOLE + a * (.20 + .10 * i), .06 * a * (i ? 1 : -1)), new V(s * .3, .2, 1), .35 * a, s * .15); R.swing(i, .35 + .5 * a, .7 + .3 * a, .55 + .5 * a); } if (u >= 1 && !p.thud) { p.thud = 1; this.c.sound.thud(); this.c.fx.dust?.(p.x, g, p.z, { x: 0, z: 0 }, 4); }
  }

  // ---- the reins ----
  /** once everybody is where he will be in this picture: from the bit through the rings of the back pad to her hands */
  reins(dt) {
    const T = this.k.on, H = T?.H; if (!H?.reins || !this.on || this.p.k === 'leap') return; const p = this.p, k = p.k === 'up' ? ss(.60 * UP, .85 * UP, p.t) : p.k === 'down' ? ss(.45 * DOWN, .20 * DOWN, p.t) : 1; if (k <= 0) return H.updateReins(null, null); const R = this.c.rider, A = this.P[4], B = this.P[5], S = this.via, K = this.k.S.kit; R.hand(1, A); R.hand(0, B); if (this.s.torchUp) A.copy(B).y += .012;
    for (const i of [0, 1]) K.ring(H, i, S.p[i]); K.over(H, S); S.w = k; const pull = max(this.brk, abs(this.turn) * .5, T.no > 0 ? .3 : 0), slack = clamp(.055 + .075 * this.ease - .05 * pull, .010, .13); this.sag = damp(this.sag ?? slack, slack, 7, dt || .016); S.sag = this.sag; H.updateReins(A, B, S); H.reins.visible = H.root.visible;
  }
}
