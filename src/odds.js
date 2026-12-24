// The odds and ends: everything on the island that a hand or a tool ought to be able to do something with, and that belongs to no bigger story.
// Prickly pears and the cactus, turtles that would like to be left alone but don't mind being greeted, tumbleweeds that burn, clams under the wet sand,
// crates that are nearly on the beach.
import * as THREE from 'three';
import { height, offshore, fresh, waterY, smooth as ss } from './island.js';
import { PEARS } from './flora.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, atan2, hypot: hyp } = Math, clamp = THREE.MathUtils.clamp, rr = (a, b) => a + Math.random() * (b - a), wrap = a => atan2(sin(a), cos(a)), pick = l => l[(Math.random() * l.length) | 0];
export class Odds {
  constructor(s) { this.s = s; this.pears = new Map(); this.taps = new Map(); this.holes = []; this.ouch = 0; this.pt = new V(); this.light = 0; }
  get c() { return this.s.c; }
  // ---- what the button offers ----
  actions(near, R) {
    const s = this.s, c = this.c, T = c.time(), W = c.wild, face = (x, z) => { c.rider.yaw = atan2(x - R.x, z - R.z); };
    for (const p of PEARS) { if (abs(p.x - R.x) > 2.6 || abs(p.z - R.z) > 2.6 || (this.pears.get(p) || 0) > T) continue; const axe = s.items.axe > 0; near(p.x, p.z, 1.35 + p.s * .35, axe ? 'Cut the prickly pears' : 'Pick a prickly pear', () => { const y = height(p.x, p.z) + .45 * p.s, got = n => { this.pears.set(p, T + 900); s.add('pear', n); s.log('pear', n); c.sound.rustle(); s.dirty = true; if (!s.flags.pear) { s.flag('pear'); c.toast(axe ? 'Off with the spines, and it’s like melon.' : 'Sweet, like melon, if you get past the needles.', 3800); } };
      if (axe) { s.tool = 'axe'; s.chop({ x: p.x, z: p.z, hit: () => { for (let i = 0; i < 9; i++) c.fx.emit(p.x, y, p.z, rr(-1, 1), rr(.6, 1.8), rr(-1, 1), .022, .7, [.36, .45, .20], 1, 7); got(3); } }, y); } else { s.busy = .6; face(p.x, p.z); s.hands.take(p.x, y, p.z, () => { got(1); if (Math.random() < .5) this.prick('Ow! It fights back.'); }); } }); }
    if (s.items.axe) for (const o of c.solids) { if (!o.thorn || o.low || abs(o.x - R.x) > 2 || abs(o.z - R.z) > 2 || (this.taps.get(o) || 0) > T) continue; near(o.x, o.z, o.r + 1.2, 'Tap the cactus', () => { s.tool = 'axe'; s.chop({ x: o.x, z: o.z, r: o.r, hit: () => { this.taps.set(o, T + 900); const y = height(o.x, o.z) + .95; for (let i = 0; i < 12; i++) c.fx.emit(o.x + (R.x - o.x) * .3, y, o.z + (R.z - o.z) * .3, (R.x - o.x) * rr(.4, 1.4), rr(.2, 1.4), (R.z - o.z) * rr(.4, 1.4), .020, .7, [.52, .70, .42], .9, 8); s.food = min(1, s.food + .10); s.sting = 0; s.dirty = true; c.sound.drip_?.(1); s.log('cactus'); if (!s.flags.cactus) { s.flag('cactus'); c.toast('Green, bitter and cold. It’ll do in the desert.', 3600); } } }, height(o.x, o.z) + .95); }); }
    if (s.items.lasso > 0 && !c.combo() && c.throwLasso) { const y = c.camYaw(), b = this.afloat(R, y); if (b) near(R.x + sin(c.rider.yaw) * 1.5, R.z + cos(c.rider.yaw) * 1.5, 3, `Rope the ${b.box.L.k}`, () => { s.tool = 'lasso'; c.throwLasso(); }); }
    for (const q of W.turts) near(q.p.x, q.p.z, 1.7, 'Say hello to the turtle', () => { s.busy = 1.2; face(q.p.x, q.p.z); q.go = 0; q.t = 9; q.shy = 2.6; s.hands.take(q.p.x, q.p.y + .34 * q.s, q.p.z, () => { s.log('pet'); if (Math.random() < .5) c.sound.breath?.(.05, .5); this.hearts(q.p.x, q.p.y + .5, q.p.z, 3); if (!s.flags.turtle) { s.flag('turtle'); c.toast('Warm on top, like a stone wall. She blinked. From a turtle that’s a lot.', 4400); } else if (Math.random() < .4) c.toast(pick(['She has places to be. Slowly.', 'Older than me. Probably wiser.', 'She let me. I think.']), 2800); }); });
    for (const w of W.weeds) { const d = hyp(w.p.x - R.x, w.p.z - R.z); if (d > 2.4 || w.fire > 0) continue; if (s.torchUp) near(w.p.x, w.p.z, 2.3, 'Set it on fire', () => { this.kindle(w); }); else near(w.p.x, w.p.z, 2.1, 'Catch the tumbleweed', () => { s.busy = .5; s.hands.take(w.p.x, w.p.y, w.p.z, () => { if (hyp(w.p.x - R.x, w.p.z - R.z) > 2.6) return c.toast('Too slow. It has somewhere to be.', 2000); for (let i = 0; i < 12; i++) c.fx.emit(w.p.x, w.p.y, w.p.z, rr(-1, 1), rr(.4, 1.6), rr(-1, 1), .020, .8, [.55, .44, .28], 1, 5); w.p.x = 9999; s.add('wood', 1); c.sound.rustle(); if (!s.flags.weed) { s.flag('weed'); c.toast('Kindling that delivers itself.', 3000); } }); }); }
  }
  hearts(x, y, z, n = 4) { for (let i = 0; i < n; i++) this.c.fx.emit(x + rr(-.12, .12), y, z + rr(-.12, .12), rr(-.25, .25), rr(.4, .8), rr(-.25, .25), .032, 1.3, [1.9, .35, .45], 1, -.1); }
  /** needles. Not a wound, only a lesson */
  prick(say) { const c = this.c, s = this.s; if (this.ouch > 0) return; this.ouch = 7; c.sound.burst(1700, .05, .20, 'bandpass', 3, 900); c.input.rumble(.35, 90); s.food = max(.05, s.food - .01); if (!s.flags.prick || Math.random() < .5) { s.flag('prick'); c.toast(say, 2000); } }
  // ---- fire ----
  kindle(w) { if (w.fire > 0 || w.p.x > 9000) return; const s = this.s, c = this.c; w.fire = 6.5; w.vy = 2.4; c.sound.burst(900, .5, .22, 'bandpass', .6, 2200); c.sound.crackle(1); s.log('burnt'); if (!s.flags.burnweed) { s.flag('burnweed'); c.toast('And off it goes, on fire. That was perhaps not my best idea.', 3800); } }
  /** a burning arrow on its way through a tumbleweed */
  spark(miss) { for (const w of this.c.wild.weeds) if (w.p.x < 9000 && miss(w.p.x, w.p.y, w.p.z) < .5 * w.s) this.kindle(w); }
  // ---- small game for arrows and stones ----
  /** a crab in the way of an arrow */
  crab(miss, p) { const W = this.c.wild; for (const k of W.crabs) { if (k.off || k.dig > .5 || abs(k.p.x - p.x) > 3 || abs(k.p.z - p.z) > 3) continue; if (miss(k.p.x, height(k.p.x, k.p.z) + .05, k.p.z) > .19 * Math.max(1, k.s)) continue; k.off = true; const at = { x: k.p.x, z: k.p.z }; k.p.x = 9999; this.s.add('crab'); this.s.log('crab'); return at; } return null; }
  /** a stone close by: it lies on its back for a while and thinks */
  stun(p, r = .5) { let n = 0; for (const k of this.c.wild.crabs) if (!k.off && k.dig < .5 && hyp(k.p.x - p.x, k.p.z - p.z) < r) { k.stun = 9; k.dig = 0; k.out = 0; k.v = 0; n++; } if (n) this.c.toast(n > 1 ? 'Two at once!' : 'Dizzy. Quick, before it finds its feet.', 2200); return n; }
  // ---- the spade where the sea has just been ----
  clams(x, z) {
    const s = this.s, c = this.c, o = offshore(x, z); if (o < -8 || o > .8 || fresh(x, z) < 2) return false; const T = c.time(); this.holes = this.holes.filter(h => h.t > T); if (this.holes.some(h => hyp(h.x - x, h.z - z) < 1.1)) { c.toast('I’ve just dug here. A few steps along.', 2000); return true; }
    s.spade(x, z, () => { const y = height(x, z); this.holes.push({ x, z, t: T + 240 }); for (let i = 0; i < 16; i++) c.fx.emit(x + rr(-.2, .2), y + .1, z + rr(-.2, .2), rr(-1.1, 1.1), rr(1, 2.6), rr(-1.1, 1.1), rr(.014, .034), .8, [.42, .33, .23], 1, 9); c.sound.burst(420, .16, .20, 'lowpass', .8, 160); const u = Math.random(), wet = o > -6; if (u < (wet ? .72 : .40)) { const n = u < .22 ? 2 : 1; s.add('clam', n); s.log('clam', n); if (!s.flags.clamdig) { s.flag('clamdig'); c.toast('A clam! They squirt when I get close. That’s how I know.', 3800); } } else c.toast(pick(['Only water.', 'A very indignant worm.', 'It was quicker than me.']), 1800); }); return true;
  }
  // ---- hauling something in on the lasso ----
  /** something afloat that she could reach with a rope, in the direction she looks */
  afloat(me, yaw) { let b = null, m = 1e9; for (const q of this.s.tide.list) { if (q.open || q.x === undefined || q.o < -.9) continue; const d = hyp(q.x - me.x, q.z - me.z), a = abs(wrap(atan2(q.x - me.x, q.z - me.z) - yaw)); if (d > 21 || d < 2.5 || a > .8) continue; const k = d + a * 9; if (k < m) { m = k; b = q; } } return b && { box: b, get pos() { return { x: b.x, y: b.G.position.y, z: b.z }; } }; }
  /** hand over hand: a little closer. True when it is on the sand */
  haul(q, dt, me, pull) { q.stop = -1.8; const a = atan2(me.z, me.x), k = pull ? 1.9 : .7; q.a += wrap(a - q.a) * min(1, dt * .5); q.o -= k * dt * (.55 + .45 * max(0, sin(this.c.time() * 3.4))); if (Math.random() < dt * 7 && q.o > 0) this.c.fx.splash(q.x, waterY(q.x, q.z, this.c.time()), q.z, { x: 0, z: 0 }, 1, .35); return q.o <= -1.4; }
  // ---- every frame ----
  update(dt, t) {
    const s = this.s, c = this.c, me = c.me(), M = c.mode() === 'ride' ? c.horse() : c.rider, v = abs(M?.speed || 0), ride = c.mode() === 'ride'; this.ouch = max(0, this.ouch - dt);
    // a cactus does not step aside
    if (v > 1.2 && this.ouch <= 0 && (c.mode() === 'walk' || ride)) for (const o of c.solids) if (o.thorn && abs(o.x - me.x) < 1.6 && abs(o.z - me.z) < 1.6 && hyp(o.x - me.x, o.z - me.z) < o.r + (ride ? .85 : .42)) { this.prick(ride ? 'We went round it. Almost.' : pick(['Ow! That one was there first.', 'Ow, ow, ow.'])); if (ride) c.sound.snort(); break; }
    for (const w of c.wild.weeds) { if (!(w.fire > 0)) continue; w.fire -= dt; if (w.p.x > 9000 || w.fire <= 0) { if (w.p.x < 9000) { for (let i = 0; i < 8; i++) c.fx.emit(w.p.x, w.p.y, w.p.z, rr(-.4, .4), rr(.4, 1), rr(-.4, .4), .16, 1.6, [.25, .24, .23], .35, -.1, .7); w.p.x = 9999; } w.fire = 0; w.ox = w.oz = undefined; continue; } const k = min(1, w.fire), wx = (w.p.x - (w.ox ?? w.p.x)) / max(dt, .004), wz = (w.p.z - (w.oz ?? w.p.z)) / max(dt, .004); w.ox = w.p.x; w.oz = w.p.z; for (let i = dt * 230 * k; i > 0; i--) if (Math.random() < i) { const a = rr(0, 6.28), r = rr(0, .30) * w.s; c.fx.emit(w.p.x + cos(a) * r, w.p.y + rr(-.2, .25) * w.s, w.p.z + sin(a) * r, wx * .8 + rr(-.3, .3), rr(.7, 1.7), wz * .8 + rr(-.3, .3), rr(.022, .060), rr(.16, .38), [4.6, rr(1.1, 2.1), .20], .9, -.6); } if (Math.random() < dt * 9) c.fx.emit(w.p.x, w.p.y + .4, w.p.z, 0, .9, 0, .16, 1.7, [.34, .32, .30], .3, -.1, .7); s.lights.add(w.p.x, w.p.y + .3, w.p.z, 2.6 * k * (.85 + .15 * sin(t * 29))); for (const H of c.herd()) if (H.wild && hyp(H.pos.x - w.p.x, H.pos.z - w.p.z) < 9) H.scare = max(H.scare || 0, 1.5); }
  }
}
