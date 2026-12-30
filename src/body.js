// The body of a horse, and its patience. Mud and stones in the hooves, thirst, a hot horse that wants walking, stiff mornings, a scrape now and then.
// All of it shows in how it goes, and an hour of kindness puts it right. Only somebody who will not listen at all ends up in the grass.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore, share, fresh } from './island.js';
import { level } from './bond.js';
import { skill } from './school.js';
import { lessons } from './ground.js';
import { nature, he, him, his } from './nature.js';
import { timber } from './landwood.js';
import { campWood } from './landcamp.js';
import { frame } from './rider.js';
import { SOFT } from './togs.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI } = Math, R_ = Math.random, rr = (a, b) => a + R_() * (b - a), clamp = (x, a, b) => x < a ? a : x > b ? b : x, wrap = a => atan2(sin(a), cos(a)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
const TEMPER = { sweet: .7, proud: 1.25, shy: 1, wild: 1.2, dreamy: .8, cheeky: 1.1 }, LEG = ['left front', 'right front', 'left hind', 'right hind'];
/** d thirst, m mud in the hooves, st the hoof with a stone in it (1..4), x a scrape (minus: on the right), s stiffness, hot: has run and has not cooled down */
export const bodyOf = H => H.bo ??= { d: .15, m: .2, st: 0, x: 0, s: 0, hot: 0 };
export const readBody = a => Array.isArray(a) ? { d: +a[0] || 0, m: +a[1] || 0, st: clamp(a[2] | 0, 0, 4), x: +a[3] || 0, s: +a[4] || 0, hot: 0 } : { d: .15, m: .2, st: 0, x: 0, s: 0, hot: 0 };
export class Body {
  constructor(s) { this.s = s; this.c = s.c; this.g = null; this.tk = 0; this.toss = null; this.w = 0; this.halt = 0; this.drop = 0; this.said = {}; this.M = this.pickMesh(); this.M.visible = false; s.group.add(this.M); }
  fill(t, H) { return t.replace(/NAME/g, H.name || 'It').replace(/\bHIM\b/g, him(H)).replace(/\bHIS\b/g, his(H)).replace(/\bHE\b/g, he(H)); }
  say(t, H, ms = 3400) { this.c.toast(this.fill(t, H), ms); }
  /** the same worry about the same horse only once in a while */
  hint(k, H, t, ms) { const n = this.c.time(), q = k + H.id; if (this.said[q] > n) return false; this.said[q] = n + 240; this.say(t, H, ms); return true; }
  /** nothing hurts in the first days, in a race, or on the night of the volcano */
  get on() { const D = this.s.diary; return D?.page.n > 2 && D.ch !== 7 && !this.s.rides.run && this.c.playing() && !this.s.rest; }
  get herd() { return this.c.herd().filter(H => H.tame); }
  // ---- how it is, in one word and a few ----
  mood(H) {
    const b = bodyOf(H); { const q = this.s.healer?.ails.mood(H); if (q && !(H.huff > 0)) return q; } if (H.huff > 0) return ['huff', H.huff > .5 ? `won’t have me on ${his(H)} back` : 'is thinking about forgiving me']; if (b.st) return ['hoof', 'is short on one leg']; if (H.whipped && H.sour > .2) return ['whip', 'has had enough of the whip']; if (abs(b.x) > .3) return ['salve', 'has scraped a shoulder']; if (b.hot > .6) return ['hot', 'is steaming']; if (b.d > .65) return ['water', 'is thirsty']; if (b.s > .45) return ['stiff', 'is stiff all over']; return b.m > .75 ? ['hoof', 'has half the island under ' + his(H) + ' hooves'] : null;
  }
  /** small print for the tiles on its page */
  state(H, k) { const b = bodyOf(H); return k === 'hoof' ? b.st ? 'something is in there' : b.m > .75 ? 'packed with mud' : b.m > .4 ? 'a bit of mud' : 'clean' : k === 'dry' ? b.d > .45 : abs(b.x) > .12 && !b.sal; }
  /** one line on what would help, while something is the matter */
  tip(H) { const m = this.mood(H); return m?.[0] === 'whip' ? this.fill('It adds up, tap after tap. Without the whip HE forgets it in a minute or two. Sooner with something to eat, or the brush.', H) : m ? /^(leg|belly|toes)$/.test(m[0]) ? this.s.healer.ails.tip(H, m[0]) : this.fill({ huff: 'I pushed too hard. Food, a hand on the neck or a good brushing, right here. Or a walk home on the rope.', hoof: 'Lift the feet and look: Hooves.', salve: 'It heals by itself. With salve, eucalyptus or a bandage it’s gone by tonight.', hot: 'A walk until the breathing is quiet. Or the bucket, or the sea.', water: 'Any pond will do. Or the bucket.', stiff: 'A slow walk, a brushing, and tomorrow it’s gone.' }[m[0]], H) : ''; }
  // ---- what riding does to it ----
  /** how fast it can go like this */
  cap(H, want, dt) {
    const b = bodyOf(H); want = this.s.togs.cap(H, this.s.family.cap(H, want)); if (this.halt > 0) { this.halt -= dt; return 0; } if (this.drop > 0) { this.drop -= dt; want = min(want, 3.6); } want = this.s.healer.ails.cap(H, want); if (b.st) { if (want > 4) this.s.healer.ails.why(H); want = min(want, 2.7); } if (want > 5) want *= 1 - .20 * b.s - (b.d > .75 ? .06 : 0); if (H.spurt > 0 && H.salted > this.c.time()) want *= 1.06; return want;
  }
  /** breath comes back slower when it is dry or hot, and sooner after a bit of salt */
  breath(H) { const b = bodyOf(H); return (H.salted > this.c.time() ? 1.6 : 1) * (b.d > .7 ? .65 : 1) * (b.hot > .7 ? .75 : 1) * this.s.togs.breath(H); }
  tick(dt) {
    const s = this.s, c = this.c, me = c.me(), rid = c.ridden(), wet = c.weather.rain > .4; for (const H of this.herd) {
      const b = bodyOf(H), v = H.speed + (H.bk || 0) + abs(H.sl || 0), near = hypot(H.pos.x - me.x, H.pos.z - me.z), kept = H.pen || H.lead || H.ridden || H.act?.k === 'stall', deep = H.depth > .4;
      { const top = H.ridden || H.lead ? 1 : H.pen || H.act?.k === 'stall' ? .7 : .5; /* a loose one finds water by itself */ if (wet && !H.ridden) b.d = max(0, b.d - dt / 200); else if (b.d < top) b.d = min(top, b.d + dt * (1 + 2.2 * b.hot + (v > 6 ? .8 : 0) + 1.2 * (c.weather.calm || 0)) / 1800); } if (H.act?.k === 'stall') { const q = H.act.b?.st?.[H.act.i]; if (q?.water > .05) b.d = max(0, b.d - dt / 40); } if (H.act?.k === 'drink' && H.act.p || H.ridden && s.drink.now > .5 && H.graze > .7) b.d = max(0, b.d - dt / 9);
      if (v > 6.5 && H.heat > .6) b.hot = min(1, b.hot + dt * (1 + .7 * (c.weather.calm || 0)) / (110 + 90 * skill(H, 'wind'))); else b.hot = max(0, b.hot - dt * (deep || H.wet > .5 && near < 4 ? 1 / 16 : v > .4 && v < 3 ? 1 / 45 : 1 / 170));
      if (v < .3 && b.hot > .45 && !H.ridden) b.s = min(1, b.s + dt / 100 * b.hot); else if (v > .5 && v < 5 && b.hot < .5) b.s = max(0, b.s - dt / 100); else b.s = max(0, b.s - dt / 900); if (abs(b.x) > .01) b.x -= Math.sign(b.x) * min(abs(b.x), dt * (b.sal ? 1 / 45 : 1 / 1800)); else { b.x = 0; b.sal = 0; }
      if (v > .5) b.m = min(1, b.m + v * dt / (c.weather.wet > .4 ? 1500 : 2600)); H.stf = damp(H.stf || 0, b.s > .15 ? b.s : 0, 1, dt); { const l = this.s.healer.ails.lame(H); H.lame = b.st || l; if (b.st) H.hurt = 0; } H.scr = b.x;
      if (kept && H.act?.k === 'stall' && b.m < .5) b.m = min(.5, b.m + dt / 1500);
      if (H !== rid) { H.sour = max(0, (H.sour || 0) - dt / 90); H.pin = H.huff > .4 ? .7 : 0; if (H.huff > 0) this.home(H, dt); }
    }
    if (rid && rid.tame) this.riding(rid, dt);
  }
  riding(H, dt) {
    const b = bodyOf(H), s = this.s, v = H.speed, hard = share('dune', H.pos.x, H.pos.z) < .4 && offshore(H.pos.x, H.pos.z) < -25; if (v > 2 && !b.st && b.m > .4 && hard && !H.air && R_() < v * dt * .00026 * (b.m - .3)) return this.stone(H);
    const bad = (b.d > .8) + (H.fed < .10) + (b.s > .7) + (b.hot > .92) + (b.st ? 1.5 : 0), push = v > (b.st ? 2.2 : 6); if (bad && push) this.cross(H, dt / 60 * bad); else H.sour = max(0, (H.sour || 0) - dt / (v < 2 ? 40 : v < 5 ? 80 : 160) * this.s.togs.mind(H)); if (H.sour < .28) H.warn = 0; H.pin = ss(.25, .6, H.sour || 0) * .9;
    if (b.hot > .75) this.hint('hot', H, 'NAME is steaming like a kettle. We should walk a bit.'); else if (b.d > .7) this.hint('dry', H, 'NAME keeps looking for water. The lagoon, a pond, anything.'); else if (b.s > .55 && v > 2) this.hint('stiff', H, 'NAME goes like a table today. A slow walk will loosen HIM.');
    if (!s.flags.bodyday && (b.hot > .75 || b.d > .7)) s.flag('bodyday');
  }
  stone(H) { const b = bodyOf(H); b.st = 1 + (R_() * 4 | 0); H.lame = b.st; H.speed *= .5; this.c.sound.burst(900, .05, .2, 'bandpass', 3, 500); this.c.sound.snort(); this.c.input.rumble(.4, 120); this.s.dirty = true; this.say('Oh. NAME is short on one leg. I should get down and look at that hoof.', H, 4200); }
  /** a log, a fence or a tree said no, at speed */
  bump(H, v) { if (!this.on || !H?.tame || v < 5.5 || abs(bodyOf(H).x) > .3 || R_() > .3) return; const b = bodyOf(H); b.x = R_() < .5 ? .8 : -.8; b.sal = 0; this.s.dirty = true; setTimeout(() => this.say('That took some skin off. Not much. NAME looks at me as if I had done it.', H, 3600), 700); }
  // ---- patience ----
  /** heels again while there is no breath left */
  spurred(H) { if (!this.on || !H.tame || this.dug > this.c.time()) return; this.dug = this.c.time() + 1.1; this.cross(H, .05); }
  /** it adds up. First the ears, then a small buck, then it stands still, and then */
  cross(H, n) {
    if (!this.on || this.toss || H.air || H.swim > .3) return; n *= (H.tk?.b === 2 ? SOFT.sour : 1) * TEMPER[nature(H).c] * (1.12 - .08 * level(H)); let x = H.sour = min(1.2, (H.sour || 0) + n); const c = this.c, W = H.warn || 0; if (W < 1 && x >= .35) { H.warn = 1; this.say('Both ears are flat. That’s about me.', H, 2800); H.motion.life.swT = 0; }
    if (W < 2 && x >= .62) { H.warn = 2; x = H.sour = max(x, .70); this.drop = 3.5; H.spurt = 0; H.air = true; H.vy = 1.9; H.buckS = 1; this.kick = { H, t: .5 }; c.sound.snort(); c.jolt(.3); c.input.rumble(.5, 140); c.input.toggleGallop = false; this.say('That was a small one. I think it was a warning.', H, 3200); }
    if (W < 3 && x >= .86) { H.warn = 3; x = H.sour = .90; this.halt = 1.5; H.spurt = 0; H.motion.do('no'); c.sound.whinny(.5); c.input.toggleGallop = false; this.say('NAME has stopped. NAME means it. Walk, water, or get down.', H, 3600); } if (x >= 1 && H.warn > 2) { if (this.s.buckoff.may(H) && !(this.s.buckoff.cool > 0)) this.toss = { H, t: 0, n: 0, b: 0 }; else { H.sour = .90; this.halt = 2; c.input.toggleGallop = false; H.motion.do('no'); } }
  }
  /** three of them, and the ground */
  throwing(dt) {
    const q = this.toss, H = q.H, c = this.c, s = this.s; if (c.ridden() !== H || c.mode() !== 'ride') { H.buck = 0; this.toss = null; return; } q.t += dt; q.b -= dt; this.halt = 0; if (!H.air) H.speed = min(H.speed, 3.4); else H.speed = damp(H.speed, 3, 2.2, dt); if (q.b < -.08 && q.n < 3 && !H.air) { q.n++; q.b = .5; H.air = true; H.vy = 2.1 + .2 * q.n; H.buckS = q.n % 2 ? 1 : -1; c.sound.thud(); c.sound.snort(); c.jolt(.45); c.input.rumble(.8, 160); } H.buck = q.b > 0 ? sin(q.b / .5 * PI) : 0;
    if (q.n < 3 || q.b > .22) return; this.toss = null; H.buck = 0; s.buckoff.land(q);
  }
  /** true, and it says so: not on this back */
  refuses(H) { if (!(H.huff > 0)) return false; const c = this.c; H.motion.do('no'); c.sound.snort(); if (H.act?.k === 'own') H.act.step = .9; this.say(H.huff > .5 ? ['NAME takes one step to the side. I’m standing next to a horse that isn’t there.', 'No, says NAME. Not after that.', 'I’d better make it up to HIM first. Food, the brush, a hand on the neck.'][this.nope = ((this.nope ?? -1) + 1) % 3] : 'Nearly, says NAME. Not quite.', H, 3200); return true; }
  deaf(H) { if (!(H?.huff > 0)) return false; H.motion.life.at = this.c.me(); setTimeout(() => { H.motion.life.at = null; }, 1600); this.say('NAME heard me. NAME is eating grass.', H, 2800); return true; }
  /** everything nice she does ends up here, whatever it was */
  kind(H, k) { if (!H?.tame) return; H.sour = max(0, (H.sour || 0) - k * .6); const b = bodyOf(H); b.s = max(0, b.s - k * .22); if (H.huff > 0) this.soothe(H, k * .45, 'here'); }
  soothe(H, n, how) {
    const was = H.huff, s = this.s; H.huff = max(0, was - n); s.dirty = true; if (was > .5 && H.huff <= .5 && H.huff > 0) { s.nature.show(H, 'q'); this.say('An ear comes round. Only one.', H, 2800); } if (H.huff > 0) return;
    H.sour = 0; H.pin = 0; if (H.act?.k === 'own') s.nature.end(H); s.hearts(H); s.nature.show(H, 'heart', 2.6); this.c.sound.nicker?.(.8); H.motion.do('nudge'); s.bond.add(H, 5, 'sorry', 200); s.deeds.hit('sorry'); s.hbook.write(H, how === 'home' ? 'We walked home side by side and neither of us said a word. Then it was all right again.' : 'I said sorry, and HE took it. We’re friends again.'); setTimeout(() => this.say('All right, says NAME. We start again.', H, 3600), 600); s.save();
  }
  /** led to where it lives, a horse forgets quicker */
  home(H, dt) { const s = this.s; if (H.lead && !H.lead.tie) H.led = (H.led || 0) + H.speed * dt; if (!(H.led > 12)) return; const at = H.act?.k === 'stall' || H.pen || s.builds.some(b => ['bed', 'tent', 'shelter', 'fire', 'rail'].includes(b.id) && hypot(b.x - H.pos.x, b.z - H.pos.z) < 9) || s.stable.L.some(b => hypot(b.x - H.pos.x, b.z - H.pos.z) < 13); if (at) { H.led = 0; this.soothe(H, 1, 'home'); } }
  /** standing about offended: its back to her when she is near, a few steps off when she runs at it, and otherwise grass */
  huffed(H, A, dt) {
    const c = this.c, me = c.me(), dm = hypot(H.pos.x - me.x, H.pos.z - me.z), M = c.rider, busy = this.s.petting?.A === H || this.s.care.H === H || this.s.care.g?.H === H || this.g?.H === H; A.T = A.t + 60; A.far = 1; if (!(H.huff > 0)) { this.s.nature.end(H); return [0, null]; } if (A.step > 0) { A.step -= dt; H.sl = .5 * (A.sd ??= R_() < .5 ? -1 : 1); return [0, null]; } A.sd = undefined;
    if (busy) return [0, null]; if (c.mode() === 'walk' && dm < 6.5 && M.speed > 2.7) A.run = 1.6; if (A.run > 0) { A.run -= dt; return [3.2, atan2(H.pos.x - me.x, H.pos.z - me.z)]; } A.gz = dm > 7 || H.huff < .5 ? 1 : 0; if (dm < 6 && H.huff > .5 && dm > 2.2) return [0, atan2(H.pos.x - me.x, H.pos.z - me.z) + .35]; return [0, null];
  }
  // ---- what she can do for it ----
  actions(near, R) {
    if (this.g) return; const s = this.s, K = s.bucket; for (const H of this.herd) { if (H.ridden || H.speed > .6 || H.age < 1) continue; const b = bodyOf(H), d = hypot(H.pos.x - R.x, H.pos.z - R.z); if (d > 3.2) continue; if (b.st) near(H.pos.x, H.pos.z, 3.0, `Look at ${H.name}’s hoof`, () => this.start(H)); if (K.up && K.level > .3 && b.d > .3 && !K.on && H.act?.k !== 'stall') near(H.pos.x, H.pos.z, 3.2, `Water for ${H.name}`, () => this.water(H)); }
  }
  water(H) {
    const s = this.s, K = s.bucket, c = this.c; s.touchHorse?.(H); if (!(s.items.bucket > 0)) return c.note('A bucket would do it. Three boards: bag, Make.', 2800); if (K.level < .3) return c.note(c.K('The bucket is empty. Any pond will fill it, with the bucket in hand.', 'The bucket is empty. Any pond will fill it, with the bucket in hand.', 'The bucket is empty. Any pond will fill it, with the bucket in my hand.'), 3200); if (s.panel) s.closePanel();
    if (H.act) s.nature.end(H); s.nature.give(H, { k: 'stay', T: 7, still: 1 }); K.offer(H, () => { const b = bodyOf(H), was = b.d; b.d = 0; b.hot = max(0, b.hot - .25); this.kindly(H, .6); s.bond.add(H, 2, 'water', 200); s.log('watered', H.name); if (was > .6) this.say('Half a bucket in one go. Then a long, wet look.', H, 3000); s.dirty = true; });
  }
  /** a favour that did not come through nature.kind */
  kindly(H, k) { this.s.nature.kind(H, k); }
  /** what there is for a scrape */
  balm() { const I = this.s.items; return ['salve', 'aloe', 'euca', 'bandage'].find(k => I[k] > 0) || ''; }
  salve(H) { const s = this.s, b = bodyOf(H), k = this.balm(); s.touchHorse?.(H); if (!k) return this.c.note('Eucalyptus or aloe would soothe that. Or a bandage, or salve: bag, Make.', 3400); s.items[k]--; b.sal = 1; s.pet(H); s.bond.add(H, 3, 'salve', 100); s.hbook.write(H, 'A scrape on the shoulder. ' + { salve: 'Coconut fat, flowers', aloe: 'Aloe', euca: 'Eucalyptus', bandage: 'A clean bandage' }[k] + ', and a lot of sighing.'); this.say('It stings, says NAME. Then it doesn’t.', H, 3000); s.dirty = true; }
  /** cold water over a hot horse */
  cooled(H) { const b = bodyOf(H), was = b.hot; b.hot = 0; H.heat = min(H.heat || 0, .15); H.sweat = 0; if (was > .5) { this.s.hbook.write(H, 'Came in hot. A bucket of water, a walk, and no harm done.', 1); } this.kindly(H, .5); }
  /** what a night does */
  night() { for (const H of this.herd) { const b = bodyOf(H); b.s = max(0, b.s + (b.hot > .4 ? .55 : -.6)); b.hot = 0; b.d = min(b.d, .3); b.x *= .6; H.sour = 0; if (H.huff > 0) { H.huff = 0; if (H.act?.k === 'own') this.s.nature.end(H); this.s.hbook.write(H, 'Slept on it. This morning HE had forgotten all about it, or pretended to.'); } } }
  // ---- picking out the hooves: one after the other, the finger does the scraping ----
  start(H, rasp) {
    const s = this.s, c = this.c, R = c.rider; s.touchHorse?.(H); if (s.panel) s.closePanel(); if (c.mode() !== 'walk') return c.note('From down here, please.', 1800); if (this.g || s.care.g || s.busy > 3) return; if (H.age < 1) return c.note('Those are still soft as cheese. Later.', 2200); if (!rasp && !(s.items.pick > 0)) return c.note('Not with my fingers. A hoof pick, whittled from a piece of wood.', 3400); if (s.stable.fetch(H, () => rasp ? s.healer.ails.trim(H) : this.start(H))) return c.note('Outside. There’s more room.', 2200); if (H.lead && !H.lead.tie) s.leads.free(H.lead, true); if (H.act) s.nature.end(H); s.nature.give(H, { k: 'stay', T: 400, still: 1 });
    const b = bodyOf(H), sd = (R.pos.x - H.pos.x) * cos(H.yaw) - (R.pos.z - H.pos.z) * sin(H.yaw) > 0 ? 0 : 1, a = b.st ? b.st - 1 : sd, o = [a, a < 2 ? a + 2 : a - 2, a % 2 ? 0 : 1, a % 2 ? 2 : 3]; this.g = { H, o, n: 0, p: 'walk', t: 0, k: 0, pr: 0, m0: b.m, got: 0, sx: 0, sy: 0, mv: 0, way: null, rasp }; if (!this.over(H)) this.next(); document.body.classList.add('grooming'); s.tool0 = s.tool; s.tool = null; s.care.bar.hidden = false; s.flag('hooves'); c.sound.rustle();
  }
  get leg() { return this.g.o[this.g.n]; }
  /** room for a horse standing at x, z and for somebody beside it: nothing of either is in a fence, a wall, a trunk or a fire */
  roomy(H, x, z, yaw) {
    const s = this.s, k = H.size, fx = sin(yaw), fz = cos(yaw), free = (f, l, r) => { const p = { x: x + (fx * f + fz * l) * k, z: z + (fz * f - fx * l) * k }; return !s.ranch.segs.some(q => abs(q.a.x - p.x) < 5 && abs(q.a.z - p.z) < 5 && s.ranch.dist(q, p) < r) && !s.stable.over(p.x, p.z, r) && !this.c.solids.some(o => o.r > 0 && abs(o.x - p.x) < 6 && hypot(o.x - p.x, o.z - p.z) < o.r + r) && !s.builds.some(b => /^(fire|pyre|bed|tent|shelter|bench|rack)$/.test(b.id) && hypot(b.x - p.x, b.z - p.z) < (b.id === 'tent' || b.id === 'shelter' ? 1.6 : .7) + r); };
    for (const f of [-1, -.4, .3, .95]) if (!free(f, 0, .42)) return false; for (const l of [-1.05, -.6, .6, 1.05]) for (const f of [-.9, 0, .7]) if (!free(f, l, .3)) return false; return offshore(x, z) < -1 && fresh(x, z) > 1;
  }
  /** too close to a fence for eight feet and a bent back: first a step aside, backwards or away from it, whichever is shortest */
  over(H) {
    const s = this.s, T = H.lead?.tie, P = H.pos, y = H.yaw, fx = sin(y), fz = cos(y), L = []; if (this.roomy(H, P.x, P.z, y)) return false;
    for (const d of [.4, .8, 1.2, 1.6]) for (const [l, f, c] of [[d, 0, 1], [-d, 0, 1], [0, -d, 1.3], [0, d, 1.1], [d * .7, -d * .7, 1.2], [-d * .7, -d * .7, 1.2], [d * .7, d * .7, 1.15], [-d * .7, d * .7, 1.15]]) L.push({ x: P.x + fx * f + fz * l, z: P.z + fz * f - fx * l, y, c: d * c, step: 1 });
    if (T) for (let a = 0; a < 6.2; a += .39) L.push({ x: T.x - sin(a) * 1.65, z: T.z - cos(a) * 1.65, y: a, c: 2.4 + abs(wrap(a - y)) }); else for (const d of [2.2, 3.2, 4.4, 6]) for (let a = 0; a < 6.2; a += .52) L.push({ x: P.x + sin(y + a) * d, z: P.z + cos(y + a) * d, y: y + a, c: d + abs(wrap(a)) * .8 });
    const to = L.sort((a, b) => a.c - b.c).find(q => (!T || hypot(q.x - T.x, q.z - T.z) < 1.85) && !s.knack.cut(P.x, P.z, q.x, q.z) && abs(height(q.x, q.z) - P.y) < 1.2 && this.roomy(H, q.x, q.z, q.y)); if (!to) return false;
    s.nature.end(H); s.nature.give(H, { k: 'own', T: 400, room: 1, f: (H, A, dt) => { A.w = (A.w || 0) + dt; if (A.p) return [0, null]; const dx = to.x - H.pos.x, dz = to.z - H.pos.z, d = hypot(dx, dz), c = cos(H.yaw), n = sin(H.yaw), l = dx * c - dz * n, f = dx * n + dz * c; if (A.w > 9) A.p = 1;
      else if (to.step && !A.go) { if (d > .10) return [clamp(f * 1.6, 0, .8), null, { sl: clamp(l * 2, -.65, .65), bk: clamp(-f * 2, 0, .55) }]; A.p = 1; } else { A.go ||= d < .3 ? 1 : 0; if (!A.go) return s.nature.go(H, to.x, to.z, .25, 1.3); if (abs(wrap(to.y - H.yaw)) > .10) return [0, to.y]; A.p = 1; } return [0, null]; } });
    this.g.over = 1; this.g.sd = 1; if (!s.flags.hoofroom) { s.flag('hoofroom'); this.say('Over a bit, NAME. I need room for my elbows.', H, 2800); } return true;
  }
  /** round the front of the horse to the next one, never through it */
  next() { const g = this.g, H = g.H, i = this.leg, sd = i % 2 ? -1 : 1, R = this.c.rider, me = (R.pos.x - H.pos.x) * cos(H.yaw) - (R.pos.z - H.pos.z) * sin(H.yaw) > 0 ? 1 : -1, z = i < 2 ? .56 : -.84; g.way = me === sd ? [[sd * .95, z]] : [[me * 1.05, 1.2], [0, 2.3], [sd * 1.05, 1.2], [sd * .95, z]]; g.p = 'walk'; g.t = 0; g.pr = 0; g.sd = sd; g.need = g.rasp ? 1.2 : .8 + 1.5 * g.m0 + (bodyOf(H).st === i + 1 ? 1 : 0); this.word(); }
  word(t) { const g = this.g; if (!g) return; this.s.care.bar.querySelector('span').textContent = t || (g.got || g.n ? LEG[this.leg].replace(/^./, q => q.toUpperCase()) : this.c.K('W A S D scrapes', 'Left stick scrapes', g.rasp ? 'File it smooth' : 'Swipe to pick the hoof')); }
  done() { const g = this.g; if (!g) return; if (g.own) return g.own.quit(); this.g = null; const s = this.s, H = g.H; if (g.over && H.act?.k === 'own') s.nature.end(H); const b = bodyOf(H), l = lessons(H); H.hup = null; document.body.classList.remove('grooming'); s.care.bar.hidden = true; s.tool = s.tool0 ?? s.tool; H.act?.k === 'stay' && s.nature.end(H); H.arrived = 4; this.M.visible = false; if (!g.got) return; if (g.lone) return g.lone.hoofed(g); if (g.rasp) return s.healer.ails.trimmed(g); b.m = max(0, g.m0 * (1 - g.got / 4)); if (g.got > 3) { b.m = 0; this.kindly(H, .6); s.bond.add(H, 4, 'hooves', 200); s.log('hooves', H.name); s.hearts(H); if (l.h >= 1 && !g.was) s.hbook.write(H, 'Gave me all four hooves, one after the other, and yawned.'); this.say(l.h >= 1 ? 'Four clean hooves, and NAME nearly fell asleep on the last one.' : 'Four clean hooves. It gets easier, for both of us.', H, 3200); } else this.kindly(H, .2); s.dirty = true; s.save(); }
  pick(dt) {
    if (this.g.own) return this.g.own.work(dt); const g = this.g, H = g.H, s = this.s, c = this.c, I = c.input, R = c.rider, l = lessons(H), b = bodyOf(H), i = this.leg, fx = sin(H.yaw), fz = cos(H.yaw), at = (x, z) => [H.pos.x + fz * x * H.size + fx * z * H.size, H.pos.z - fx * x * H.size + fz * z * H.size]; if (s.panel || s.open || c.mode() !== 'walk' || H.ridden || H.flee > 0 || H.comeT > 0) return this.done(); if (I.tap?.jump) { I.tap.jump = 0; return this.done(); } g.t += dt; if (!g.over) H.speed = 0; const drag = hypot(I.lx || 0, I.ly || 0) + hypot(I.x, I.y) * dt * 1.5, dx = (I.lx || 0) + I.x * dt * 2, dy = (I.ly || 0) - I.y * dt * 2; I.lx = I.ly = 0; I.x = I.y = 0;
    if (g.over) { if (H.act?.k !== 'own') return this.done(); if (!H.act.p && g.t < 12) return; g.over = 0; if (H.act) s.nature.end(H); s.nature.give(H, { k: 'stay', T: 400, still: 1 }); return this.next(); }
    if (g.p === 'walk') { const [X, Z] = at(...g.way[0]), dX = X - R.pos.x, dZ = Z - R.pos.z, d = hypot(dX, dZ); if (d < .24 || g.t > 7) { g.way.shift(); if (!g.way.length || g.t > 7) { g.p = 'ask'; g.t = 0; R.speed = 0; } } else { R.yaw += wrap(atan2(dX, dZ) - R.yaw) * min(1, dt * 9); R.speed = min(1.7, .5 + d * 1.6); } return; }
    { const z = i < 2 ? .46 : -.80, [X, Z] = at(g.sd * (.40 + .05 / H.size), z), e = min(1, dt * 6); R.speed = 0; R.pos.x += (X - R.pos.x) * e; R.pos.z += (Z - R.pos.z) * e; R.yaw += wrap(H.yaw + PI + g.sd * .30 - R.yaw) * e; } H.hup = { leg: i, k: g.p === 'hold' ? 1 : 0 }; g.k = damp(g.k, g.p === 'back' && g.t > .5 || g.p === 'ask' && g.t < .25 ? .35 : 1, 5, dt);
    if (g.p === 'ask') { if (g.t < 1.1) return; g.p = 'hold'; g.t = 0; g.stay = 2.6 + 8 * l.h + .7 * level(H) + rr(0, 1.4); c.sound.rustle(); return; }
    if (g.p === 'back') { if (g.t > 1.3) { g.p = 'ask'; g.t = 0; } return; } if (g.p === 'down') { if (g.t > .55) { if (++g.n > 3) return this.done(); this.next(); } return; }
    // it lends her the hoof for as long as it can stand it
    const was = g.pr; g.sx = clamp(g.sx + dx * .10, -.045, .045); g.sy = clamp(g.sy + dy * .10, -.055, .055); g.sx *= 1 - dt * 2; g.sy *= 1 - dt * 2; if (g.t > .45) { g.pr = min(1, g.pr + drag / g.need); g.ph = (g.ph || 0) + min(drag, .06) * 26; } if ((g.mv += drag) > .16 && g.t > .45) { g.mv = 0; const p = H.hoof[i].localToWorld((this.v ??= new V()).set(0, -.19, .06)); if (g.rasp) c.sound.burst(rr(3000, 3900), .15, .07, 'bandpass', .9, 2300); else c.sound.burst(rr(1500, 2300), .06, .09, 'bandpass', 2, 900); for (let n = 0; n < 4; n++) c.fx.emit(p.x + rr(-.05, .05), p.y + .02, p.z + rr(-.05, .05), rr(-.5, .5), rr(-.1, .6), rr(-.5, .5), rr(.008, .018), rr(.4, .8), g.rasp ? [.62, .56, .46] : [.30, .21, .13], .95, 9); }
    s.care.bar.querySelector('i').style.width = g.pr * 100 + '%';
    if (was < .7 && g.pr >= .7 && b.st === i + 1 && g.lone) { b.st = 0; g.lone.splinter(H, g); } else if (was < .7 && g.pr >= .7 && b.st === i + 1) { b.st = 0; H.lame = 0; g.got = max(g.got, .5); c.sound.burst(1900, .05, .25, 'bandpass', 5, 1200); s.add('stone', 1); this.kindly(H, .8); s.hbook.write(H, `A stone in the ${LEG[i]} hoof. I got it out, and HE put the foot down as if it were made of glass.`); this.say('There you are. A stone the size of a bean. NAME puts HIS nose on my back.', H, 3800); }
    if (g.pr >= 1) { if (g.rasp) s.healer.ails.filed(g); g.got = Math.floor(g.got) + 1; g.was = l.h >= 1; l.h = min(1, l.h + (g.t < g.stay ? .10 : .05)); g.p = 'down'; g.t = 0; H.hup.k = 0; c.sound.burst(240, .10, .16, 'lowpass', .9, 110); s.dirty = true; return; }
    if (g.t > g.stay) { g.p = 'back'; g.t = 0; H.hup.k = 0; l.h = min(1, l.h + .02); c.sound.thud(); if (!s.flags.hoofback) { s.flag('hoofback'); this.say('NAME would like HIS foot back. I just ask again.', H, 2800); } else if (R_() < .4) this.word(['Mine, says NAME', 'Once more, please', 'Nearly had it'][R_() * 3 | 0]); }
  }
  /** bent over beside the leg, back to the horse's head: the near hand under the hoof, the other one scrapes */
  pose(R, v, palm) {
    if (this.g.own) return this.g.own.pose(R, v, palm); const g = this.g, H = g.H, i = this.leg, k = ss(0, 1, g.k), low = g.p === 'ask' ? 1 : .85, n = g.sd > 0 ? 1 : 0, o = 1 - n, e = n ? 1 : -1; R.crouch(.24 * k * low, .62 * k * low, .15 * k); R.torso.rotation.x += .50 * k * low; R.torso.rotation.y += e * .28 * k; R.head.rotation.x += .10 * k; R.root.updateMatrixWorld(true); const F = H.hoof[i], up = g.p === 'hold', W = i < 2 ? -.193 : -.200, FQ = R.ownQ(F.getWorldQuaternion(new THREE.Quaternion())), ax = (x, y, z) => v(x, y, z).applyQuaternion(FQ), h = R.own(F.localToWorld(up ? v(-g.sd * .062, W + .050, .088) : v(0, -.075, .080)));
    const a = R.own(R.hand(n, v(0, 0, 0))), b = R.own(R.hand(o, v(0, 0, 0))), ph = g.ph || 0; R.hold(n, a.lerp(up ? h : h.clone().add(v(0, .20, 0)), k), palm(n, up ? ax(g.sd * .8, .15, -.7) : v(e * .2, -.2, 1), up ? ax(g.sd * .5, -.75, .5) : v(0, -1, .1)), up ? 'nut' : 'relax', v(e * .8, -.2, -.6), true);
    if (up) { // the iron lies on the sole and goes from the heels to the toe; lifted on the way back
      const T = R.own(F.localToWorld(v(g.sx * .5 + .014 * cos(ph * .5), W + .006 - .018 * max(0, cos(ph)), .060 + g.sy * .4 - .036 * sin(ph)))), up_ = ax(0, 1, 0), z = T.clone().sub(R.tor(v(-e * .17, .36, 0))).add(ax(-g.sd * .25, 0, 0)); z.addScaledVector(up_, -z.dot(up_)).normalize(); const y0 = z.clone().cross(up_).multiplyScalar(o ? -1 : 1), y = y0.clone().multiplyScalar(.94).addScaledVector(up_, .34), hook = up_.clone().multiplyScalar(.94).addScaledVector(y0, -.34); R.hold(o, b.lerp(T.addScaledVector(y, -.084).addScaledVector(hook, -.044), k), frame(y, z), 'rod', v(-e * .9, .1, -.5), true);
    } else R.hold(o, b.lerp(v(-e * .12, .62, .22), k), palm(o, v(0, -.3, -1), v(e * .2, -1, .1)), 'flat', v(-e * .9, -.1, -.4), true); if (up && g.rasp) this.s.healer.ails.file(R, v, g, F, o, k); R.settle = .30;
  }
  place(R) { this.s.healer?.place(R); const M = this.M, g = this.g; M.visible = !!g && !g.own && !g.rasp && this.s.items.pick > 0; if (!M.visible) return; const o = g.sd > 0 ? 0 : 1; R.gripAt(o, M.position, M.quaternion); M.quaternion.multiply(this.q ??= new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), PI / 2)); if (o) M.quaternion.multiply(this.q2 ??= new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), PI)); M.updateMatrixWorld(true); }
  pickMesh() { const L = [timber([new V(0, -.068, 0), new V(0, 0, .002), new V(0, .052, 0)], () => .0125, { seg: 8, rings: 4, seed: 5, cap: [1, 1] })], G = new THREE.Group(), a = new THREE.Mesh(mergeGeometries(L), campWood()), n = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V(0, .048, 0), new V(0, .078, 0), new V(0, .090, .016), new V(0, .084, .044)]), 12, .0046, 6), new THREE.MeshStandardMaterial({ color: '#9c9690', metalness: .72, roughness: .35 })); G.add(a, n); G.traverse(q => { q.castShadow = true; q.frustumCulled = false; }); return G; }
  /** world target for first-person hoof/leg care camera, or null while walking into position */
  eyeAt(out) {
    const g = this.g; if (!g || g.p === 'walk') return null;
    if (g.own) return g.own.shinAt ? g.own.shinAt(g.H, g.leg, .45, out) : null;
    const F = g.H.hoof?.[this.leg]; return F ? F.localToWorld(out.set(0, -.12, .05)) : null;
  }
  /** low, from outside: her hands, the hoof and the belly above them */
  view(dt, cam) {
    if (this.g.own) return this.g.own.view(dt, cam); const g = this.g, H = g.H, z = H.size, i = this.leg, sd = g.sd, fx = sin(H.yaw), fz = cos(H.yaw), at = (f, l, y) => new V(H.pos.x + fx * f + fz * l, H.pos.y + y * z, H.pos.z + fz * f - fx * l), tall = cam.aspect < 1, lz = i < 2 ? .5 : -.7, P = g.p === 'walk' ? at(1.0, sd * 4.0, 1.7) : at(lz * z + (i < 2 ? -1.05 : -1.45) * (tall ? 1.35 : 1), sd * (tall ? 2.6 : 2.0), 1.02), L = at((g.p === 'walk' ? 0 : lz - .10) * z, sd * .3, g.p === 'walk' ? .95 : .66), h = height(P.x, P.z) + .5; P.y = max(P.y, h); if (!g.cam) { g.cam = cam.position.clone(); g.aim = cam.getWorldDirection(new V()).multiplyScalar(2.6).add(cam.position); }
    const e = 1 - Math.exp(-dt * 3.2); g.cam.lerp(P, e); g.aim.lerp(L, e); cam.position.copy(g.cam); cam.lookAt(g.aim); g.look = cam.getWorldDirection(g.look || new V()); const f = tall ? 60 : 44; if (abs(cam.fov - f) > .02) { cam.fov += (f - cam.fov) * e; cam.updateProjectionMatrix(); } return atan2(g.look.x, g.look.z);
  }
  update(dt) {
    const s = this.s; if (this.g) this.pick(dt); if (this.kick) { const k = this.kick; k.t -= dt; k.H.buck = k.t > 0 ? sin(k.t / .5 * PI) * .7 : 0; if (k.t <= 0) this.kick = null; } if (this.toss) this.throwing(dt); if (this.on) { if ((this.tk += dt) > .2) { this.tick(this.tk); this.tk = 0; } }
    for (const H of this.c.herd()) if (H.huff > 0 && !H.act && !H.lead && !H.ridden && !(H.flee > 0) && !(H.comeT > 0) && !H.air) s.nature.give(H, { k: 'own', T: 60, f: (H, A, dt) => this.huffed(H, A, dt) });
  }
}
