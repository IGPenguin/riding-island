// One macaw that knows her: how it flies, where it sits, when it comes along. What they share (food, words, the book, the house) is in parrot.js.
import * as THREE from 'three';
import { steer } from './flocks.js';
import { height, offshore, fresh, smooth as ss } from './island.js';
import { grassAt } from './world.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, PI, atan2, hypot: hyp } = Math, { damp, clamp, lerp } = THREE.MathUtils, wrap = a => atan2(sin(a), cos(a)), rr = (a, b) => a + Math.random() * (b - a), pick = l => l[(Math.random() * l.length) | 0];
const DARK = ['#e6dac2', '#26211e'], INK = ['#1f1c1a'];
/** colours as macaw() in birds.js wants them; name: what stands under its name; coat: what she makes of it when it gets one */
export const PLUMES = [
  { word: 'orange', css: ['#c4230f', '#1f63b8'], name: 'Orange macaw', coat: 'Macaw. Loud, orange, very sure of itself', look: ['#c4230f', '#e0641c', '#f0b52c', '#1f63b8', '#b8381c', '#c0321c', DARK, '#f0ebe0'] },
  { word: 'green', css: ['#3f8a2c', '#1f5f9c'], name: 'Green macaw', coat: 'Macaw. Green, and impossible to find in a palm', look: ['#37802a', '#6aa23a', '#3f8f3a', '#1f5f9c', '#8f9a38', '#8a3322', ['#37322d', '#1d1a18'], '#e6dcd0', '#b3241a'] },
  { word: 'blue', css: ['#1c62b8', '#e0a020'], name: 'Blue macaw', coat: 'Macaw. Blue, with a yellow shirt on', look: ['#1c62b8', '#e0a020', '#2468bd', '#17478f', '#cf9a22', '#1d57a6', INK, '#efeae0', '#3f8a4a'] },
  { word: 'yellow', css: ['#edbd20', '#2f7a34'], name: 'Yellow macaw', coat: 'Macaw. Yellow all over, like a warning', size: .93, look: ['#edbd20', '#f2c834', '#e3b81f', '#2c7434', '#c9a02c', '#dba81c', ['#d9c6ab', '#a8937a'], '#f0e4cc'] },
  { word: 'hyacinth', css: ['#2340b0', '#e8bb1e'], name: 'Hyacinth macaw', coat: 'Hyacinth macaw. The sea has never managed that blue', size: 1.08, look: ['#2143b4', '#2a4fc0', '#2348b8', '#1a3592', '#2a2f44', '#1d3a9e', INK, null, null, '#e8bb1e'] },
];
/** how close it lets her come, by the number of times she has fed it */
export const NEAR = [6.5, 4.6, 3.0, 2.4];
const SITS = /^(hers|dock|perch|sit|tree|roost|eat)$/;
export class Macaw {
  constructor(own, k, { id = 1, f = 0, n = '', s = 'm', mode = 'come', e = 0 } = {}) {
    Object.assign(this, { own, s: own.s, k, id, f, name_: n, sex: s, mode, fed: e, st: 'none', wait: n ? 5 : 55, T: 0, next: 40, fright: 0, look: 0, lean: -.88, tries: 0, pt: 0, at: new V(), to: new V(), rel: new V(), via: new V(), lim: 14, fix: null, seat_: -1, goal: null, back: 0 });
    this.b = { p: new V(0, -50, 0), v: new V(), yaw: 0, roll: 0, pitch: 0, ph: 0, amp: 0, fold: 1, leg: 1, nod: 0, turn: 0, t: 0, id: id * 3 };
  }
  get c() { return this.s.c; }
  get pos() { return this.b.p; }
  get name() { return this.name_; }
  set name(v) { this.name_ = String(v || '').slice(0, 18); this.s.dirty = true; }
  get colour() { return PLUMES[this.k].word; }
  get css() { return PLUMES[this.k].css; }
  get tame() { return !!this.name_; }
  get sits() { return SITS.test(this.st); }
  /** how it is right now, for the book of animals */
  says() {
    const n = this.own.dark; switch (this.st) {
      case 'hers': case 'dock': case 'home': return n ? 'sleeps on my shoulder' : 'sits on my shoulder'; case 'lead': return 'wants me to follow it'; case 'scout': return 'has seen something'; case 'tease': return 'is being a menace'; case 'perch': return n ? 'sleeps close by' : 'sits close by'; case 'eat': return 'is eating, and wants no advice';
      case 'tree': return n ? 'sleeps in a palm' : 'waits in a palm'; case 'roost': return n ? 'sleeps at home' : 'sits at home, in charge of the perches'; case 'round': return 'flies a round over its home'; case 'away': return 'is on its way home'; case 'none': return 'is on its way to me';
    } return this.mode === 'home' ? 'is busy at home' : 'flies along with me';
  }
  // ---- places to sit ----
  /** the top of something near her, w metres away and in front of her if possible; bare ground if there is nothing */
  spot(w, o = this.to) {
    const s = this.s, c = this.c, me = c.me(), y0 = c.camYaw(), free = (x, z) => this.own.free(x, z, this); let b = null, m = 1e9; const T = (x, z, y, soft = 0) => { const d = hyp(x - me.x, z - me.z), k = abs(d - w) + abs(wrap(atan2(x - me.x, z - me.z) - y0)) * 1.3 + soft; if (d < w * .6 || d > w + 6 || k > m || !free(x, z)) return; m = k; b = [x, y, z]; };
    for (const q of s.ranch.posts()) T(q.x, q.z, height(q.x, q.z) + 1.13); for (const q of s.builds) if (q.id === 'rail') T(q.x, q.z, height(q.x, q.z) + 1.02); else if (q.id === 'tent') T(q.x, q.z, height(q.x, q.z) + 1.97); for (const R of s.rides.R) { const q = R.gate; if (q && abs(q.position.x - me.x) < 14) { const p = q.localToWorld(new V(-3.16, 2.05, .10)); T(p.x, p.z, p.y); } }
    for (const L of c.logs()) if (abs(L.position.x - me.x) < 13 && abs(L.position.z - me.z) < 13 && !L.userData.fence) { const y = this.top(L); if (y) T(L.position.x, L.position.z, y, -.5); }
    if (!b || m > 5) for (let n = 0; n < 18; n++) { const i = (n + (this.slot || 0) * 5) % 18, a = y0 + (i % 2 ? 1 : -1) * (.40 + (i >> 1) * .14), q = w * (1 + (i % 3) * .12), x = me.x + sin(a) * q, z = me.z + cos(a) * q; if (offshore(x, z) > -3 || fresh(x, z) < 1 || grassAt(x, z) > (this.tries > 6 ? 9 : .22) || !free(x, z) || c.solids.some(q => hyp(q.x - x, q.z - z) < q.r + .3)) continue; b = [x, height(x, z) + .01, z]; break; } if (!b) return false; o.set(b[0], b[1], b[2]); return true;
  }
  /** the upper side of a log, found by feeling for it from above */
  top(L) { const R = this.ray ??= new THREE.Raycaster(); R.ray.origin.set(L.position.x, L.position.y + 2.5, L.position.z); R.ray.direction.set(0, -1, 0); R.far = 4; const h = R.intersectObject(L, true)[0]; return h ? h.point.y : 0; }
  crown(w = 26) { const c = this.c, me = c.me(); let b = null, m = 1e9; for (const q of c.animals().crowns) { const d = hyp(q.x - me.x, q.z - me.z), k = abs(d - w); if (k < m && this.own.free(q.x, q.z, this)) { m = k; b = q; } } return b && m < 45 ? b : null; }
  /** on her: the left shoulder, on foot and in the saddle. Never on the horse */
  seat(o) { return o.set(.182, .368, -.052).applyMatrix4(this.c.rider.chest.matrixWorld); }
  /** may it be on her right now? There is one shoulder, and one of them has it */
  get welcome() { return this.own.claim === this && this.own.arm_ && !(this.fright > 0); }
  // ---- flying ----
  /** via: a place to pass on the way, so that it does not go through a roof */
  fly(then, o, via) { const b = this.b; if (o) this.to.copy(o); this.pass = !!via; if (via) this.via.copy(via); if (this.st === 'roost') b.v.copy(this.out(this.via2 ??= new V(), 1)).sub(b.p).setY(.5).multiplyScalar(2.2); else if (this.st !== 'fly' && this.sits) b.v.set(sin(b.yaw) * 1.5, 2.4, cos(b.yaw) * 1.5); this.st = 'fly'; this.then = then; this.T = 0; this.lim = 8 + b.p.distanceTo(this.to) / 5; this.fix = null; b.t = Math.random() * 5; }
  leave(far = 34) { const q = this.crown(far); if (!q && this.tame) { this.st = 'circle'; this.T = 2.5; return; } /* no tree for miles: it stays in the air */ if (!q) { const a = rr(0, 6.28), me = this.c.me(); this.to.set(me.x + cos(a) * 40, me.y + 18, me.z + sin(a) * 40); } else this.to.set(q.x, q.y + .02, q.z); this.fly(this.tame ? 'tree' : 'gone'); }
  /** the last metre onto something that moves: whatever that does, the claws arrive exactly there */
  land() { this.st = 'dock'; this.u = 0; this.seat(this.at); this.rel.copy(this.b.p).sub(this.at); }
  sound(k = 1, n = 1) { this.own.call(this, k, n); }
  /** off her and into the air, round and round above her until things look better */
  up() { const b = this.b, y = this.yaw0 || 0; this.goal = null; if (this.mode === 'home' && this.own.home) return this.nest(); if (this.st === 'hers' || this.st === 'dock') b.v.set(sin(y) * 2 + cos(y) * 1.4, 3.2, cos(y) * 2 - sin(y) * 1.4); else if (this.sits) b.v.set(sin(b.yaw) * 1.5, 2.8, cos(b.yaw) * 1.5); this.st = 'circle'; this.T = 0; this.fix = null; }
  toHer() { this.st = 'home'; this.T = 0; this.fix = null; this.b.v.y = max(this.b.v.y, 1.5); }
  // ---- its house ----
  /** where its perch is, r metres out from it; the sticks on ropes move */
  out(o, r = 0) { return this.own.house.seat(this.own.home, this.seat_, o, r); }
  nest() { const o = this.own; this.seat_ = o.place(this); const t = this.out(this.at); if (hyp(t.x - this.b.p.x, t.z - this.b.p.z) > 110 || this.st === 'none') { if (this.st === 'none' || this.b.p.distanceTo(this.c.me()) > 150) return this.roost(); this.st = 'away'; this.T = 0; return; } this.fly('roost', t, this.out(this.via2 ??= new V(), 1.3)); this.b.v.y = max(this.b.v.y, 1); }
  roost() { const b = this.b; if (this.seat_ < 0) this.seat_ = this.own.place(this); this.out(b.p); b.v.set(0, 0, 0); this.st = 'roost'; this.T = 0; this.stay = rr(35, 90); this.face = this.own.house.faces(this.own.home, this.seat_); this.fix = b.yaw = this.face[0]; b.fold = 1; b.amp = 0; b.pitch = this.lean = -.88; }
  /** told to come: from near by it just takes off, from far away it needs its time */
  follow() { const b = this.b, me = this.c.me(), d = hyp(b.p.x - me.x, b.p.z - me.z); if (d > 110 || this.st === 'none') { this.st = 'none'; this.wait = min(16, d / 14); } else if (this.st === 'roost') this.fly('flank', this.out(this.via2 ??= new V(), 2).add(UP2)); else if (this.st !== 'eat') { this.st = 'flank'; this.T = 0; } this.seat_ = -1; this.fix = null; }
  // ---- every frame, after she and her horse stand where they stand. True: it is there to be seen ----
  update(dt, t, E) {
    const s = this.s, c = this.c, b = this.b, o = this.own, { me, v, night } = E, d = hyp(b.p.x - me.x, b.p.z - me.z); b.t += dt; this.T += dt; this.fright = max(0, this.fright - dt); if (o.offer?.p === this) this.eating(dt);
    switch (this.st) {
      case 'none': case 'gone': if (this.mode === 'home' && o.home) { this.nest(); return true; } this.wait -= dt * (v < 7 ? 1 : .3); if (this.wait < 0) this.tame ? this.arrive(me) : this.come(me, night); return false;
      case 'fly': {
        if (this.then === 'perch' && v > 2 && this.T > .4) { this.st = 'flank'; this.T = 0; break; } /* she has moved on */
        if (this.then === 'roost') { if (!o.home) { this.up(); break; } this.out(this.to); } if (this.pass) { if (this.go(this.via, dt, 9) < .55 || this.T > this.lim) this.pass = false; break; }
        const on = this.then === 'flank' || this.then === 'round'; /* not to sit down there, only past it */
        if (this.go(this.to, dt, 9, 0, on) < (on ? .9 : .22) || this.T > this.lim) { if (!on) { b.p.copy(this.to); b.v.set(0, 0, 0); } this.st = this.then; this.T = 0; this.wait = rr(70, 130); this.stay = on ? rr(8, 15) : rr(45, 75); b.wy = b.yaw; if (this.st === 'sit') o.seen(this); if (this.st === 'roost') { const y = b.yaw; this.face = o.house.faces(o.home, this.seat_); this.fix = this.face.reduce((a, q) => abs(wrap(q - y)) < abs(wrap(a - y)) ? q : a); b.wy = this.fix; this.stay = rr(35, 90); o.house.push(o.home, this.seat_, .5); } } break; }
      case 'sit': { this.sit(dt, t, me); const R = NEAR[min(3, this.f)]; if (!o.offer && (d < R * .55 && v > .8 || d < R * 1.3 && v > 2.6 || d < 1 || this.T > this.stay || d > 34 || this.fright > 0 || night > .6)) { if (d < 12) this.sound(1); this.leave(); } break; }
      case 'eat': this.sit(dt, t, me); if (o.offer?.p !== this) this.up(); break;
      case 'tree': this.sit(dt, t, me); if (this.tame) { if (o.claim === this ? d > 60 || this.welcome && this.T > 1.6 && night < .72 : d > 60 || o.airy && night < .6 && this.T > 3 && d > 24) { if (this.welcome) this.toHer(); else if (o.airy && o.claim !== this) { this.st = 'flank'; this.T = 0; b.v.set(0, 2, 0); } else this.leave(20); } } break;
      case 'home': { this.seat(this.at); const l = this.go(this.at, dt, max(9, v + 6 + min(9, b.p.distanceTo(this.at) * .3)), v); if (!this.welcome) this.up(); else if (l < 1.1) this.land(); break; }
      case 'dock': { this.u = min(1, this.u + dt / .34); const k = 1 - ss(0, 1, this.u); this.seat(this.at); b.p.copy(this.at).addScaledVector(this.rel, k); b.fold = this.u; b.amp = .8 * k; b.ph = (b.ph + dt * 19) % 6.2832; b.leg = 1; this.lean = -.90; b.pitch = damp(b.pitch, this.lean, 9, dt); b.roll = damp(b.roll, 0, 9, dt); if (this.u >= 1) { this.st = 'hers'; this.T = 0; this.look = 0; c.sound.rustle(); if (this.f >= 4 && !this.tame) this.asks = .9; } break; }
      case 'hers': this.ride(dt, t, me, E.M, v, night); break;
      case 'circle': { const a = this.T * 1.25 + b.id, r = 3.2 + this.slot * .9; this.at.set(me.x + cos(a) * r + E.vx * .5, me.y + 4.6 + this.slot * .7 + .5 * sin(a * 1.7), me.z + sin(a) * r + E.vz * .5); this.go(this.at, dt, max(6.5, v + 3), 0, true); if (this.T > 2.4 && o.claim !== this && this.tame) { this.st = 'flank'; this.T = 0; } else if (this.T > 2.4 && this.welcome) this.toHer(); else if (this.T > 7 && !this.welcome) this.leave(18); break; }
      case 'scout': this.show(dt, t, me); break;
      case 'tease': if (!s.mates.parrot(this, dt)) this.up(); break;
      case 'lead': o.lookout.fly(this, dt, t, E); break;
      case 'flank': this.flank(dt, t, E, d); break;
      case 'perch': this.sit(dt, t, me); if (this.welcome && this.T > 1.6 && night < .72) this.toHer(); else if (this.fright > 0) this.up(); else if (!o.airy) this.leave(12); else if (d > 30 || d > 16 && v > 1 || d > 7 && v > 2.5) { this.st = 'flank'; this.T = 0; b.v.set(sin(b.yaw), 2.4, cos(b.yaw)); } else if (night > .6) this.leave(10); else if (this.T > this.stay) { this.stay += 20; if (this.spot(3.4 + this.slot * 1.5)) this.fly('perch'); } break;
      case 'roost': case 'round': case 'away': this.live(dt, t, E, d); break;
    }
    if (this.asks > 0 && (this.asks -= dt) <= 0) o.christen(this); return true;
  }
  /** a pose for the drawing */
  put(F, dt) { const b = this.b, z = PLUMES[this.k].size || 1, w = lerp(.088, .060, ss(-.45, -.9, b.pitch)) * z; (this.pp ??= new V()).copy(b.p).y += w * (b.leg || 0); /* leaning as it does, its claws are in front of its middle */ this.back = damp(this.back, /^(perch|sit|tree|roost)$/.test(this.st) ? .068 * z : 0, 9, dt); this.pp.x -= sin(b.yaw) * this.back; this.pp.z -= cos(b.yaw) * this.back; F.put(this.pp, b.yaw, b.pitch, b.roll, b.ph, b.amp, b.fold, b.leg, b.nod, b.turn, 0, 0, z, this.k); }
  /** one step through the air; add: how fast the thing it wants to land on is moving. Returns the distance left */
  go(g, dt, speed, add = 0, loose) { const b = this.b, h = hyp(g.x - b.p.x, g.z - b.p.z), l = steer(b, g.x, g.y + (loose ? 0 : min(2.6, h * .16)), g.z, loose ? speed : min(speed, 1.3 + add + h * 1.1), add ? 4.5 : 2.4, dt, 19); b.amp = max(b.amp, .55); const f = loose ? 0 : ss(2.2, .4, l); b.pitch = damp(b.pitch, -.75 * f, f ? 8 : 0, dt); b.amp = max(b.amp, .8 * f); b.leg = f; b.nod = damp(b.nod, f * .6, 6, dt); b.turn = damp(b.turn, 0, 5, dt); const y = (offshore(b.p.x, b.p.z) > 0 ? .4 : height(b.p.x, b.p.z)) + .5 * (1 - f); if (b.p.y < y) { b.p.y = y; b.v.y = max(b.v.y, .5); } return hyp(g.x - b.p.x, g.y - b.p.y, g.z - b.p.z); }
  // ---- along with her, but not on her ----
  /** each has its own place in the air, so that they never fly into one another; when she stands still they look for something to sit on */
  flank(dt, t, E, d) {
    const o = this.own, { me, v } = E, j = this.slot, e = j % 2 ? 1 : -1, a = this.T * .55 + this.b.id, y = E.M.yaw; if (d > 130) return this.arrive(me); if (this.welcome && this.T > .8) return this.toHer(); if (!o.airy || this.fright > 0 && this.T > 6) return this.leave(14);
    if (v > 1) { const f = 3.5 + (j >> 1) * 2.5 + min(4, v * .35) + 1.6 * sin(a * .8), l = e * (2.1 + (j >> 1) * 1.3 + .6 * sin(a * 1.3)); this.at.set(me.x + E.vx * .5 + sin(y) * f + cos(y) * l, 0, me.z + E.vz * .5 + cos(y) * f - sin(y) * l); } else { const q = a * 1.6, r = 4.2 + j * 1.1; this.at.set(me.x + cos(q) * r, 0, me.z + sin(q) * r); }
    this.at.y = max(me.y, height(this.at.x, this.at.z)) + 1.9 + E.up + j * .42 + .3 * sin(a); this.go(this.at, dt, max(5.4, v + 1.5 + min(9, hyp(this.at.x - this.b.p.x, this.at.z - this.b.p.z) * .6)), 0, true); this.b.p.y = max(this.b.p.y, height(this.b.p.x, this.b.p.z) + 1.2);
    if (o.still < 2.2 + j * .9 || this.fright > 0 || (this.hop = (this.hop || 0) - dt) > 0) return; this.hop = 3.5; if (E.night > .6) return this.leave(10); if (this.spot(3.4 + j * 1.5)) { this.tries = 0; this.fly('perch'); } else if (++this.tries > 2) { this.tries = 0; const q = this.crown(12); if (q) { this.to.set(q.x, q.y + .02, q.z); this.fly('tree'); } }
  }
  /** out of nowhere, or out of the trees, and there it is again */
  arrive(me) { const c = this.c, b = this.b; if (c.mode() === 'trans' || this.s.rest || c.mode() === 'dive' || !this.own.airy) { this.wait = 2; return; } const q = this.crown(24), a = c.camYaw() + PI + rr(-.9, .9); if (q) b.p.set(q.x, q.y + .3, q.z); else b.p.set(me.x + sin(a) * 26, me.y + 13, me.z + cos(a) * 26); b.yaw = atan2(me.x - b.p.x, me.z - b.p.z); b.fold = 0; b.v.set(0, 1, 0); this.fix = null; this.st = this.own.claim === this ? 'circle' : 'flank'; this.T = this.st === 'circle' ? 2 : 0; this.sound(1); }
  // ---- at home ----
  live(dt, t, E, d) {
    const o = this.own, b = this.b, { me, night } = E; if (!o.home) { this.st = 'flank'; this.T = 0; return; } const c = this.out(this.at);
    if (this.st === 'away') { const l = hyp(c.x - b.p.x, c.z - b.p.z); this.via.set(c.x, max(0, height(b.p.x, b.p.z)) + 16, c.z); this.go(this.via, dt, 12, 0, true); if (l < 30) this.nest(); else if (d > 120 || this.T > 30) this.roost(); return; }
    if (this.st === 'round') { const h = o.home, a = this.T * 1.05 * this.way + this.a0, r = 5.2 + 1.3 * sin(this.T * .7), g = this.hail && hyp(me.x - h.x, me.z - h.z) < 26 ? me : h; this.at.set(g.x + cos(a) * r, max(h.G.position.y, height(g.x + cos(a) * r, g.z + sin(a) * r)) + 4.1 + .6 * sin(a * 1.7), g.z + sin(a) * r); this.go(this.at, dt, 7, 0, true); if (this.T > this.stay || night > .6) { this.hail = 0; this.nest(); } return; }
    b.p.copy(c); if (d > 190) return; this.look_ = (this.look_ || 0) - dt; if (this.look_ < 0) { this.look_ = rr(3, 9); const y = d < 22 ? atan2(me.x - b.p.x, me.z - b.p.z) : rr(-3, 3); this.fix = this.face.reduce((a, q) => abs(wrap(q - y)) < abs(wrap(a - y)) - .3 ? q : a, this.fix ?? this.face[0]); }
    this.sit(dt, t, me); b.pitch += o.house.tilt(o.home, this.seat_, b.yaw); if (night > .6) { b.nod = damp(b.nod, 1.25, 1, dt); b.turn = damp(b.turn, 2.2, 1, dt); return; } if (this.T > this.stay) { this.T = 0; if (o.offer || this.c.weather.rain > .3 || o.mine.some(p => p.st === 'round' || p.st === 'fly' && p.then === 'round')) { this.stay = rr(12, 30); return; } this.round(); }
  }
  round(hail = 0) { const b = this.b, h = this.own.home; this.a0 = atan2(b.p.z - h.z, b.p.x - h.x); this.way = Math.random() < .5 ? 1 : -1; this.hail = hail; this.fly('round', this.out(this.via2 ??= new V(), 2.2).add(UP2)); }
  // ---- sitting ----
  /** a shy visit: out of the trees and onto the nearest post */
  come(me, night) {
    const s = this.s, c = this.c, b = this.b, D = s.diary.page.n, ok = c.mode() !== 'trans' && !s.rest && !s.panel && !s.open && !c.combo() && !s.rides.run && !s.fish.on && c.weather.rain < .4 && offshore(me.x, me.z) < -6 && hyp(me.x, me.z) > 80 && !this.own.cave(me, 24); if (!ok) { this.wait = 4; return; } if (night > .35 || this.own.lookout.on || (D < 2 && (s.cast.near < 5 || !c.friend() || c.weather.tod > .5)) /* the first day has enough to think about */ || document.getElementById('think').classList.contains('on') || c.mode() === 'ride' && c.horse().speed > 1) { this.wait = 5; return; }
    const q = this.crown(24), a = c.camYaw() + rr(-.9, .9); if (q) b.p.set(q.x, q.y + .3, q.z); else b.p.set(me.x + sin(a) * 26, me.y + 13, me.z + cos(a) * 26); b.yaw = atan2(me.x - b.p.x, me.z - b.p.z); b.fold = 0; this.f = min(3, this.f); if (!this.spot(NEAR[this.f] + .6)) { this.wait = 5; this.tries++; return; } this.tries = 0; this.fly('sit'); this.sound(1);
  }
  /** sitting somewhere: it looks about, tilts its head at her, preens, stretches a wing. fix: the only way it can face on a stick */
  sit(dt, t, me) { const b = this.b; if ((this.pt -= dt) < 0) { const q = Math.random(); this.pt = rr(1.1, 3.6); this.act = q < .2 ? 1 : q < .32 ? 2 : q < .5 ? 3 : 0; this.look = rr(-1.2, 1.2); this.eye = Math.random() < .6; } const y = atan2(me.x - b.p.x, me.z - b.p.z); if (this.fix !== null) b.wy = this.fix; else if (abs(wrap(y - b.yaw)) > 1.1) b.wy = y; b.yaw += wrap((b.wy ?? b.yaw) - b.yaw) * min(1, dt * 5); const A = this.act, tw = this.eye && A !== 1 ? clamp(wrap(y - b.yaw), -1.6, 1.6) : this.look; b.fold = damp(b.fold, A === 2 ? .45 : 1, 6, dt); b.amp = damp(b.amp, A === 2 ? .35 : 0, 6, dt); b.ph = (b.ph + dt * 16) % 6.2832; b.leg = 1; b.pitch = damp(b.pitch, this.lean + (A === 3 ? .26 * sin(t * 8) : 0) + (this.peck || 0), 7, dt); b.roll = damp(b.roll, this.eye ? .12 * sin(t * .9) : 0, 5, dt); b.nod = damp(b.nod, A === 1 ? .95 + .15 * sin(t * 11) : .86 + (this.peck || 0) * .5, 7, dt); b.turn = damp(b.turn, A === 1 ? (this.look > 0 ? 2.3 : -2.3) : tw, 6, dt); }
  /** on her shoulder: it faces where she faces, grips when the horse gallops, opens its wings for a jump */
  ride(dt, t, me, M, v, night) {
    const s = this.s, c = this.c, b = this.b, o = this.own, H = c.mode() === 'ride' ? c.horse() : null; if (!this.welcome && !(o.claim === this && c.mode() === 'trans')) { if (c.weather.rain < .62 || v > 1) this.sound(1); this.up(); return; }
    if (c.mode() === 'trans' || c.mode() === 'walk' && c.rider.aloft > .3) { this.up(); return; } const y = this.yaw0 = M.yaw + (c.rider.torso?.rotation.y || 0) * .8; this.seat(b.p); this.fix = null; this.sit(dt, t, this.fw ??= new V()); this.fw.set(me.x + sin(y) * 9, me.y, me.z + cos(y) * 9); b.yaw += wrap(y - .24 - b.yaw) * min(1, dt * 9); b.wy = b.yaw; // it looks where they are going
    const run = ss(5, 10, v), air = H?.air ? 1 : 0; this.lean = -.90 + run * .28; if (air || H && abs(H.turn) > 1 && v > 6) { b.fold = damp(b.fold, .40, 10, dt); b.amp = damp(b.amp, air ? .55 : .25, 8, dt); b.ph = (b.ph + dt * 15) % 6.2832; } b.roll = damp(b.roll, H ? -M.roll * .7 + .04 : -.05, 6, dt); if (night > .7) { b.nod = damp(b.nod, 1.25, 1, dt); b.turn = damp(b.turn, 2.2, 1, dt); } /* asleep, head on its back */ if (!this.tame) return;
    if ((this.nx = (this.nx || 0) - dt) < 0) { this.nx = .5; o.snake(this, me, v); }
    if ((this.next -= dt) < 0 && !s.rides.run && night < .5 && c.weather.rain < .4 && c.weather.fog < .7 && !s.panel && !s.busy) { const g = o.hidden(me); if (g) o.scout(g, this); else this.next = 25; }
    if (v > 8.5 && !s.rides.run && (this.wing = (this.wing ?? 25) - dt) < 0) { this.wing = rr(30, 70); this.st = 'circle'; this.T = 0; b.v.set(sin(M.yaw) * v, 2.4, cos(M.yaw) * v); } // now and then it stretches its own wings
  }
  /** ahead of her, then round and round above the place */
  show(dt, t, me) {
    const g = this.goal, b = this.b, d = hyp(g.x - me.x, g.z - me.z), gy = max(0, height(g.x, g.z)), a = this.T * 1.5, far = d > 34; if (far) { const L = 21 + 5 * sin(this.T * .5), ux = (g.x - me.x) / d, uz = (g.z - me.z) / d, X0 = me.x + ux * L + cos(a) * 4, Z0 = me.z + uz * L + sin(a) * 4, o = offshore(X0, Z0) + 9, r = hyp(X0, Z0), q = o > 0 ? (r - o) / r : 1, X = X0 * q, Z = Z0 * q; /* round the bay, not across it */ this.at.set(X, max(me.y, max(0, height(X, Z))) + 5 + .8 * sin(a * .6), Z); /* never so far ahead that she loses sight of it */ } else this.at.set(g.x + cos(a) * 3.4, gy + 5.6 + sin(a * .7) * .7, g.z + sin(a) * 3.4); this.go(this.at, dt, max(8.5, (this.c.mover ? hyp(this.c.mover().x, this.c.mover().z) : 0) + 4), 0, true); if ((this.cry = (this.cry || 0) - dt) < 0) { this.cry = rr(2.6, 5); this.sound(1, d < 25 ? 2 : 1); }
    if (d < 6.5) { this.goal = null; this.sound(1, 2); this.up(); this.T = 1; } else if (this.T > 80 || d > 190 || this.fright > 0 || this.s.rest || this.c.weather.rain > .6) { this.goal = null; this.up(); }
  }
  // ---- food ----
  /** the piece lies there, or she holds it out; it thinks about it, comes, eats, and goes */
  eating(dt) {
    const o = this.own, O = o.offer, b = this.b, s = this.s, c = this.c, R = c.rider, m = o.bit; O.t += dt; if (O.hand ? R.speed > 1.2 || c.mode() !== 'walk' : !O.pal && R.speed > 3.4 && hyp(R.pos.x - b.p.x, R.pos.z - b.p.z) < 5) { o.done(); this.sound(1); this.leave(); return; } if (O.pal) return this.treat(O, dt);
    if (O.hand) { const i = (o.arm || 2) - 1; R.hand(i, this.hp ??= new V()); this.hp.y += .035; if (O.t > .4 && !O.eaten) { m.visible = true; m.position.copy(this.hp); } if (O.t > .4 && !O.eaten) s.busy = max(s.busy, .2); if (!O.go && O.t > 1.7) { O.go = 1; this.fly('eat', this.hp); } if (this.st === 'fly' && O.go) this.to.copy(this.hp).y += .02; if (this.st === 'eat') { b.p.copy(this.hp).y += .02; if (O.by > 2) { o.done(); this.f = 4; this.toHer(); s.log('parrot'); return; } this.nibble(O, dt); } }
    else if (this.toss(O)) { if (!O.go && O.t > 2.1) { O.go = 1; this.fly('eat', this.beside(O.p1)); } if (this.st === 'eat') { b.wy = atan2(O.p1.x - b.p.x, O.p1.z - b.p.z); this.nibble(O, dt); } }
    if (O.t > 16) { o.done(); this.leave(); }
  }
  /** half a second through the air, then it lies there */
  toss(O) { const m = this.own.bit, k = min(1, O.t / .5); O.p1 ??= m.position.clone(); m.visible = !O.eaten; if (k < 1) { m.position.lerpVectors(O.from, O.p1, k); m.position.y += sin(k * PI) * .5; return false; } m.position.copy(O.p1); return true; }
  /** a free bit of ground a step and a half in front of her */
  ground(o, me, a) { for (const q of [.35, -.35, .8, -.8, 1.4, -1.4, 0]) { const x = me.x + sin(a + q) * 1.9, z = me.z + cos(a + q) * 1.9; o.set(x, height(x, z) + .02, z); if (offshore(x, z) < -2 && fresh(x, z) > .5 && !this.c.solids.some(q => hyp(q.x - x, q.z - z) < q.r + .25)) break; } return o; }
  beside(p) { const b = this.b, y = atan2(p.x - b.p.x, p.z - b.p.z), h = this.h1 ??= new V(); return h.set(p.x - sin(y) * .20, p.y, p.z - cos(y) * .20); }
  nibble(O, dt) {
    const c = this.c, s = this.s, o = this.own; if (!this.chew(O, dt, O.hand)) return;
    if (!O.told) { O.told = 1; this.f = min(3, this.f + 1); s.log('parrot'); this.sound(1); s.dirty = true; s.save(); } if (O.e > 4.4) { o.done(); c.toast(['It takes its piece and goes. No thank you.', 'Closer than last time.', 'Claws like a small anchor. It was being careful with them.'][O.by] || 'It’s getting used to me.', 3200); this.leave(); this.wait = rr(60, 110); }
  }
  /** true once the piece is gone */
  chew(O, dt, up) { const o = this.own; O.e = (O.e || 0) + dt; this.act = 0; this.eye = false; this.look = 0; this.peck = O.eaten ? 0 : up ? .25 * max(0, sin(O.e * 5)) : .75 * max(0, sin(O.e * 5.2)); if (!O.eaten && Math.floor(O.e * .83) !== Math.floor((O.e - dt) * .83)) this.c.sound.tick(); o.bit.scale.setScalar(max(.05, 1 - O.e / 2.8)); if (O.e > 2.8 && !O.eaten) { O.eaten = 1; o.bit.visible = false; } return !!O.eaten; }
  /** one that is hers already: on the shoulder out of her hand, at home out of the bowl, anywhere else off the ground */
  treat(O, dt) {
    const o = this.own, b = this.b, m = o.bit; if (O.t > 22 || this.fright > 0) { o.done(); if (this.st === 'eat') this.up(); return; }
    if (O.at === 'her') { if (this.st !== 'hers') return o.done(); const y = b.yaw; m.visible = O.t > .35 && !O.eaten; if (this.c.mode() === 'walk' && o.arm) { this.c.rider.hand(o.arm - 1, m.position); m.position.y += .03; } else m.position.set(b.p.x + sin(y) * .20, b.p.y + .15, b.p.z + cos(y) * .20); if (O.t > .7 && this.chew(O, dt, 1) && O.e > 3.1) { o.done(); this.sound(.7); } return; }
    if (O.at === 'bowl') { if (!o.home) return o.done(); o.house.fill(o.home, O.eaten ? 0 : max(.05, 1 - (O.e || 0) / 2.8), O.c); m.visible = false; if (!O.go && O.t > .9) { O.go = 1; o.house.bowl(o.home, this.h1 ??= new V()); this.fly('eat', this.h1, o.house.bowl(o.home, this.via2 ??= new V(), 1)); } if (this.st === 'eat') { b.wy = this.fix = o.house.bowlYaw(o.home); if (this.chew(O, dt) && O.e > 3.4) { o.done(); this.up(); } } return; }
    if (this.toss(O) && !O.go) { O.go = 1; this.fly('eat', this.beside(O.p1)); } if (this.st === 'eat') { b.wy = atan2(O.p1.x - b.p.x, O.p1.z - b.p.z); if (this.chew(O, dt) && O.e > 3.3) { o.done(); this.sound(.8); this.up(); } }
  }
}
const UP2 = new V(0, .7, 0);
export { pick, rr, wrap };
