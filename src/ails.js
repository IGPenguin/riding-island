// What her own horses can come down with, now and then: a hot, thick leg after too much, a sour stomach, and hooves that simply grow.
// Never dangerous and never for long. All of it passes by itself; with the right plant and a quiet hour it passes much sooner.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height } from './island.js';
import { he, him, his } from './nature.js';
import { bodyOf } from './body.js';
import { frame } from './rider.js';
import { binding } from './greens.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, hypot, PI } = Math, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/** days: from when on, and how long in between; hooves: how much they grow in a night, and when they are long; walking: seconds, without and with tea */
const LEG = { from: 7, gap: 7 }, BELLY = { from: 8, gap: 8, chance: .22 }, GROW = .055, LONG = .70, WALK = [120, 50];
const FLIP = new THREE.Quaternion(0, 0, 1, 0), SVG = { leg: '<path d="M9 3c0 5 1 7 .5 11S8 19 7 21h7c0-3 1.500-5 1.500-8S14.500 7 15 3M8.500 10.500l7-1.500M8.500 13.500l7-1.500M8.300 16.500l6.700-1.500"/>', tea: '<path d="M5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10.500h1.500a2 2 0 0 1 0 4.500H17M8 6c-1-1.300 1-2 0-3.500M11.500 6c-1-1.300 1-2 0-3.500M15 6c-1-1.300 1-2 0-3.500"/>', toe: '<path d="M7 5l-3.500 12.500c-.3 1.200.4 2 1.500 2h14c1.200 0 1.800-1 1.300-2L16 5M7 5c3-1 6-1 9 0M5.500 12c4-1.300 9-1.300 12.500-.5M5 15.500l1 1M9 16l.5 1M14 16l.3 1"/>' };
export class Ails {
  constructor(s, own) { this.s = s; this.c = s.c; this.own = own; this.A = new Map(); this.kept = {}; this.last = { leg: 0, belly: 0 }; this.tk = 0; this.sum = 0; this.M = this.rasp(); this.M.visible = false; s.group.add(this.M); }
  /** n how long the hooves are, l which foreleg, k how bad, w bandage, c sour stomach, tea, walked, sure: days of surer steps */
  of(H) { let a = this.A.get(H.id); if (!a) { const q = this.kept[H.id] || [], h = abs(sin(H.id * 12.9)) % 1; a = { n: q[0] ?? .15 + .35 * h, l: q[1] | 0, k: +q[2] || 0, w: q[3] | 0, c: +q[4] || 0, tea: q[5] | 0, wk: +q[6] || 0, sure: q[7] | 0, cold: 0 }; this.A.set(H.id, a); this.look(H, a); } return a; }
  look(H, a) { H.uToe.value = ss(.5, 1.05, a.n); H.uSore.value.set(a.l === 2 ? -1 : 1, .31, 1, a.l ? a.k * .8 : 0); this.own.legs.dress(H, a.w, a.l === 2 ? 1 : 0); }
  get herd() { return this.c.herd().filter(H => H.tame && H.age >= 1); }
  get day() { return this.own.day; }
  get on() { const s = this.s; return s.body.on && !this.own.hush; }
  fill(t, H) { return this.own.fill(t, H); }
  say(t, H, ms = 3800) { this.c.toast(this.fill(t, H), ms); }
  // ---- how it shows ----
  mood(H) { const a = this.A.get(H.id); if (!a) return null; return a.c ? ['belly', `has a stomach ache`] : a.l && a.w && !a.k ? ['leg', `can have ${his(H)} leg back`] : a.l ? ['leg', a.w ? 'rests that leg' : 'has a hot, thick leg'] : a.n >= LONG ? ['toes', 'trips over long hooves'] : null; }
  tip(H, k) { const a = this.of(H); return this.fill({ belly: a.tea ? 'Tea is in. Now we walk, on the rope or in the saddle, slowly.' : 'Fennel in a bucket of water. Then walking, slowly, until HE feels better.', leg: a.w ? a.k ? 'Tomorrow the bandage can come off.' : 'The bandage has done its work.' : a.cold ? 'Now a wrap: a bandage, or eucalyptus or a poultice tied on.' : 'First something cold, then a wrap. Eucalyptus does for both.', toes: this.s.items.rasp > 0 ? 'A rasp, four hooves, and no hurry.' : 'Rough lava on a stick would file them: bag, Make.' }[k], H); }
  /** limping: the leg, 1 or 2, for the horse's own walk */
  lame(H) { const a = this.A.get(H.id); H.hurt = a?.l && a.k > .05 ? .15 + .35 * a.k : 0; return H.hurt ? a.l : 0; }
  cap(H, want) { const a = this.A.get(H.id); if (!a) return want; if (a.c || a.l && a.k > .05) { if (want > (a.c ? 3 : 4)) this.why(H); return min(want, a.c ? 1.9 : 2.8); } if (want > 2) want *= a.sure > 0 ? 1.03 : 1 - .06 * ss(LONG, 1.1, a.n); return want; }
  /** she asks for more than it has today: the reason, and again after a while */
  why(H, asked) { const now = this.c.time(); if (!asked && now < (this.told || 0) || this.s.panel || this.s.open) return; this.told = now + 40; this.say(this.slow(H), H, 4800); }
  /** why it only walks today, or nothing */
  slow(H) {
    const a = this.A.get(H.id); if (bodyOf(H).st) return 'NAME won’t run, there is something in HIS hoof. I should get down and look.'; if (!a) return '';
    if (a.c) return a.tea ? 'NAME only walks today. The tea has to do its work first.' : this.s.items.fennel > 0 ? 'NAME only walks, HIS belly hurts. Fennel in a bucket of water, and slowly on.' : 'NAME only walks, HIS belly hurts. A slow walk helps, and fennel helps faster.';
    return a.l && a.k > .05 ? a.w ? 'NAME won’t run on that leg. The bandage needs until tomorrow.' : 'NAME won’t run. That front leg is still hot.' : '';
  }
  /** for the page of the horse: only what is the matter today */
  tiles(H, C, w, up) {
    const a = this.of(H), I = this.s.items, B = this.s.bucket, not = f => up ? this.c.note('From down here, please.', 1800) : f(); return [
      a.c && C.tile(SVG.tea, 'Tea', a.tea ? 'had some' : !(I.fennel > 0) ? 'needs fennel' : B.level < .3 ? 'needs water' : 'fennel', () => not(() => this.tea(H)), a.tea || !(I.fennel > 0) || B.level < .3 ? 'no' : 'want'),
      a.l && C.tile(SVG.leg, a.w && !a.k ? 'Unwrap' : 'Leg', a.w ? a.k ? 'resting' : 'all better' : !a.cold && this.cold() ? this.coldWith() : binding(I) ? 'wrap it' : 'needs a bandage', () => not(() => this.leg(H)), a.w && a.k ? 'no' : 'want'),
      a.n >= LONG - .12 && H.age >= 1 && C.tile(SVG.toe, 'Trim', I.rasp > 0 ? 'grown long' : 'needs a rasp', () => not(() => I.rasp > 0 ? this.trim(H) : C.make('rasp')), w === 'toes' ? 'want' : I.rasp > 0 ? '' : 'no')];
  }
  wants(k) { return k === 'rasp' && (this.s.items.rasp > 0 || !!this.s.flags.longtoes); }
  // ---- a leg ----
  strain(H) { const a = this.of(H), s = this.s; if (a.l || a.c || this.day - this.last.leg < LEG.gap) return; this.last.leg = this.day; a.l = rnd() < .5 ? 1 : 2; a.k = 1; a.cold = 0; a.w = 0; H.speed *= .4; this.look(H, a); this.c.sound.snort(); s.dirty = true; s.hbook.write(H, 'A hot, thick foreleg. We did too much.'); this.say('NAME doesn’t want that front leg any more. It’s hot. We did too much today.', H, 4600); }
  /** something cold for a hot leg: water in the bucket, or one of two plants */
  cold() { const s = this.s, I = s.items; return s.bucket.level > .15 ? 'cloth' : I.aloe > 0 ? 'aloe' : I.euca > 0 ? 'euca' : ''; }
  /** the simplest of them that is at hand, in words; with none, all of them */
  coldWith(wet) { const k = wet ? 'cloth' : this.cold(); return { cloth: 'with water', aloe: 'with aloe', euca: 'with eucalyptus' }[k] || (this.s.items.bucket > 0 ? 'fill the bucket at a pond' : 'water, aloe or eucalyptus'); }
  leg(H) { const a = this.of(H), s = this.s, i = a.l - 1, L = this.own.legs; if (a.w) { if (a.k) return this.c.note('It has to stay on until tomorrow.', 2400); return L.start(H, 'off', i); } const B = binding(s.items); if (!a.cold) { const w = this.cold(); if (!w && !B) return this.c.note('Something cold. A bucket of water, aloe or eucalyptus. Or just a bandage.', 3000); if (w) { if (w === 'cloth') s.bucket.level = max(0, s.bucket.level - .3); else s.items[w]--; return L.start(H, 'cool', i, w === 'cloth' ? 'cloth' : 'aloe'); } }
    if (!B) return s.items.turmeric > 0 && !(s.items.poultice > 0) ? s.care.make('poultice') : this.c.note(s.items.euca > 0 || s.items.poultice > 0 ? 'Something to tie it on with. Sailcloth, or palm leaves.' : 'A bandage. Or eucalyptus, tied on with a palm leaf.', 3400); L.start(H, 'wrap', i, B.stuff, null, B.use); }
  /** the hands are done (legwork.js) */
  worked(H, k, g) { const a = this.of(H), s = this.s; s.touchHorse?.(H); if (k === 'cool') { a.cold = 1; a.k = min(a.k, .55); this.say('Cooler already. Now a wrap round it.', H); } else if (k === 'wrap') { a.w = g?.stuff === 'fronds' ? 2 : 1; a.k = min(a.k, .35); s.bond.add(H, 4, 'salve', 100); s.hbook.write(H, 'Wears a bandage, and lifts that leg higher than it needs to.'); this.say('A white stocking. NAME walks as if everybody were looking.', H); } else { a.w = 0; a.l = 0; a.k = 0; s.hearts(H); s.bond.add(H, 3, 'salve', 100); this.say('Thin and cool again. NAME has forgotten which leg it was.', H); } s.nature.kind(H, .5); this.look(H, a); s.dirty = true; s.save(); }
  // ---- a stomach ----
  sour(H) { const a = this.of(H), s = this.s; if (a.c || a.l) return; this.last.belly = this.day; a.c = 1; a.tea = 0; a.wk = 0; s.dirty = true; s.hbook.write(H, 'Looked round at HIS own belly all morning.'); this.act(H); this.say('NAME keeps looking round at HIS own belly.', H, 4400); setTimeout(() => this.c.playing() && a.c && this.say(s.items.fennel > 0 ? 'A sour stomach. Fennel tea, then, and a slow walk.' : 'A sour stomach. We walk, slowly, until it’s over. Fennel would help.', H, 4800), 6500); }
  /** it cannot leave it alone: a look at the flank, a paw at the ground, down, and up again */
  act(H) { const s = this.s; if (H.lead || H.ridden || H.act?.k === 'stall') return; if (H.act) s.nature.end(H); s.nature.give(H, { k: 'own', T: 70, belly: 1, far: 1, f: (H, A, dt) => { const a = this.of(H), L = H.motion.life; if (!a.c) { s.nature.end(H); return [0, null]; } A.T = A.t + 20; if ((A.n = (A.n ?? .4) - dt) < 0) { const k = A.i = ((A.i ?? -1) + 1) % 5; A.n = [3.4, 3.6, 3.0, 11, 4][k]; if (k === 0 || k === 2) H.motion.do('flank', { len: 2.8 }); else if (k === 1) H.motion.do('paw', { len: 3 }); else if (k === 3 && !a.tea && !H.pen) H.motion.do('lie'); else { L.lieW = 0; A.w = 2.4; A.y = H.yaw + rr(-1.4, 1.4); } } if (A.i !== 3) L.lieW = 0; if (A.w > 0) { A.w -= dt; return [.7, A.y]; } return [0, null]; } }); }
  tea(H) { const a = this.of(H), s = this.s, K = s.bucket; s.touchHorse?.(H); if (a.tea) return this.c.note('One bucket is enough. Now we walk.', 2400); if (!(s.items.fennel > 0)) return this.c.note('Fennel. It grows on the slopes above the sea, tall and yellow.', 3600); if (!(s.items.bucket > 0) || K.level < .3) return this.c.note('Into a bucket of water with it. Any pond will do.', 3000); if (s.panel) s.closePanel(); if (H.act) s.nature.end(H); s.nature.give(H, { k: 'stay', T: 7, still: 1 }); s.items.fennel--; s.log('tea', H.name); K.offer(H, () => { a.tea = 1; bodyOf(H).d = 0; s.bond.add(H, 3, 'salve', 100); s.dirty = true; this.say('NAME makes a face, and drinks it all. Now up and down with HIM.', H, 4200); this.act(H); }); }
  walked(H, dt) { const a = this.A.get(H.id); if (!a?.c || !(H.lead && !H.lead.tie || H.ridden) || H.speed < .4 || H.speed > 2.9) return; const was = a.wk; a.wk += dt / WALK[a.tea ? 1 : 0]; if (was < .5 && a.wk >= .5) this.say('Half way. NAME has stopped looking round.', H); if (a.wk >= 1) this.better(H); }
  /** every stable knows that sound */
  better(H, quiet) { const a = this.of(H), s = this.s, c = this.c; a.c = 0; a.tea = 0; a.wk = 0; if (H.act?.belly) s.nature.end(H); s.dirty = true; if (quiet) return; const x = H.pos.x - sin(H.yaw) * 1.25 * H.size, z = H.pos.z - cos(H.yaw) * 1.25 * H.size; c.sound.burst(160, .5, .16, 'lowpass', 1, 60); setTimeout(() => { s.farm.drop(x, z); s.farm.draw?.(); for (const t of [0, 160, 330]) setTimeout(() => c.sound.burst(230, .10, .16, 'lowpass', 1, 90), t); }, 900); setTimeout(() => { s.hearts(H); this.say('There it goes. The best sound of the whole day.', H, 4400); H.motion.do('shake'); }, 2200); s.nature.kind(H, 1); s.bond.add(H, 5, 'sorry', 200); s.hbook.write(H, 'A sour stomach, walked away together.'); s.log('belly', H.name); s.save(); }
  // ---- hooves ----
  trim(H) { const s = this.s, B = s.body, a = this.of(H); if (a.n < .4) return this.c.note('Short enough.', 1800); B.start(H, 1); if (B.g) { B.g.n0 = a.n; B.g.need = 1.2; } }
  filed(g) { const a = this.of(g.H); a.n = max(.05, a.n - g.n0 * .24); this.look(g.H, a); }
  trimmed(g) { const H = g.H, s = this.s, a = this.of(H); if (g.got < 1) return; if (g.got > 3) { a.n = 0; a.sure = 6; bodyOf(H).m = 0; s.bond.add(H, 5, 'hooves', 200); s.log('trim', H.name); s.hearts(H); s.hbook.write(H, 'Four short hooves with round edges. That’s all the smith this island has.'); this.say('Four round hooves. NAME steps out as if somebody had tidied the island.', H, 4400); } s.nature.kind(H, .5); this.look(H, a); s.dirty = true; s.save(); }
  trip(H) { const M = H.motion, s = this.s; M.dipV = -1.5; H.speed *= .70; H.motion.life.up = 0; this.c.sound.thud(); this.c.sound.snort(); if (H.ridden) { this.c.jolt(.3); this.c.input.rumble(.4, 120); } if (!s.flags.longtoes) s.flag('longtoes'); s.body.hint('toes', H, 'NAME tripped over nothing at all. Those hooves have grown long.', 4200); }
  /** a flat piece of black lava, full of holes, tied to a stick */
  rasp() {
    const L = [], put = (g, f) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const p = g.attributes.position, C = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) C.set(f(p.getX(i), p.getY(i), p.getZ(i)), i * 3); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); L.push(g); }; const b = new THREE.BoxGeometry(.050, .150, .020, 5, 14, 2), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = sin(x * 310 + y * 170) * cos(y * 260 - z * 400); p.setXYZ(i, x * (1 - .12 * abs(y / .075) ** 3) + n * .0016, y + n * .002, z + n * .0022); } b.translate(0, .085, 0); b.computeVertexNormals(); put(b, (x, y, z) => { const n = .5 + .5 * sin(x * 640 + y * 350) * cos(y * 520 + z * 200), k = .035 + .055 * n; return [k * 1.05, k * .95, k * .9]; }); put(new THREE.CylinderGeometry(.011, .013, .15, 8, 4).translate(0, -.045, 0), (x, y) => { const k = .85 + .2 * sin(y * 90 + x * 200); return [.36 * k, .235 * k, .13 * k]; }); for (let i = 0; i < 4; i++) put(new THREE.TorusGeometry(.0155, .0035, 5, 12).rotateX(PI / 2 + .12).translate(0, .008 + i * .0065, 0), () => [.46, .35, .20]); const m = new THREE.Mesh(mergeGeometries(L), this.own.herbs.m); m.castShadow = true; return m;
  }
  place(R) { const g = this.s.body.g, M = this.M; M.visible = !!g?.rasp && g.p === 'hold'; if (!M.visible) return; R.gripAt(g.sd > 0 ? 0 : 1, M.position, M.quaternion); M.quaternion.multiply(FLIP); M.updateMatrixWorld(true); }
  /** the handle in her fist above the heel, the stone flat on the sole below it: up and down */
  file(R, v, g, F, o, k) { const at = (x, y, z) => R.own(F.localToWorld(v(x, y, z))), st = sin(g.ph || 0), p = at(g.sx * .5 + .012 * cos((g.ph || 0) * .5), -.252, -.010 + g.sy * .5 + .045 * st), c = at(0, 0, 0), n = at(0, -1, 0).sub(c), u = at(0, 0, -1).sub(c); R.hold(o, R.own(R.hand(o, v(0, 0, 0))).lerp(p, k), frame(u, n), 'axe', v((o ? 1 : -1) * .9, .3, -.5), true); }
  // ---- time ----
  /** a night: hooves grow, legs and stomachs mend */
  dawn() {
    for (const H of this.herd) { const a = this.of(H); a.n = min(1.1, a.n + GROW * rr(.8, 1.2)); if (a.sure) a.sure--; if (a.c) this.better(H, 1); if (a.l) { a.k = a.w ? 0 : a.k - .34 * (a.cold ? 1.4 : 1); a.cold = 0; if (a.k <= .05) { a.k = 0; if (!a.w) a.l = 0; } } this.look(H, a); }
    this.soon = null; if (this.day >= BELLY.from && this.day - this.last.belly >= BELLY.gap && !this.own.hush && rnd() < BELLY.chance + .02 * (this.day - this.last.belly - BELLY.gap)) { const L = this.herd.filter(H => H.age >= 3 && !H.lead && !this.of(H).l); if (L.length) this.soon = L.sort((p, q) => (q.bo?.d || 0) + (q.fed > .95 ? .3 : 0) + rnd() - (p.bo?.d || 0) - (p.fed > .95 ? .3 : 0) - rnd())[0]; }
  }
  night() { } morning() { }
  marks(add) { const H = this.herd.find(H => this.A.get(H.id)?.c && !this.A.get(H.id).tea); if (!H || this.s.items.fennel > 0) return; const q = this.own.herbs.near('fennel', this.c.me()); if (q && q.d < 220) add('ask', q.x, q.z, 'Something tall and yellow', '#ffd27a', 2); }
  actions(near, R) { const s = this.s; for (const H of this.c.herd()) { const a = H.tame && this.A.get(H.id); if (!a || H.ridden || H.speed > 1.7) continue; const d = hypot(H.pos.x - R.x, H.pos.z - R.z); if (d > 2.8) continue; const at = (label, run) => near(R.x + (H.pos.x - R.x) * .25, R.z + (H.pos.z - R.z) * .25, 3.2, label, run); if (a.c && !a.tea && s.items.fennel > 0 && s.bucket.level >= .3) at(`Tea for ${H.name}`, () => this.tea(H)); else if (a.l && a.w && !a.k) at('Take off the bandage', () => this.leg(H)); else if (a.l && !a.w && (!a.cold && (s.bucket.up && s.bucket.level > .3 || s.items.aloe > 0 || s.items.euca > 0) || binding(s.items))) at(a.cold || !this.cold() ? 'Wrap the leg' : 'Cool the leg', () => this.leg(H)); } }
  update(dt) {
    const c = this.c, s = this.s, rid = c.ridden(); if (!c.playing() || s.rest) return; if (rid?.tame) { const a = this.of(rid), b = bodyOf(rid), v = rid.speed; if (a.n >= LONG && v > 2.6 && !rid.air && this.on && rnd() < v * dt * .0021 * ss(LONG - .15, 1, a.n)) this.trip(rid); if (this.on && this.day >= LEG.from && !a.l && !a.c && v > 6.8) { this.sum += dt * ((b.s > .5 ? 1 : 0) + (b.st ? 3 : 0) + (b.hot > .85 ? .8 : 0)); if (this.sum > 30) { this.sum = 0; if (rnd() < .5) this.strain(rid); } } else this.sum = max(0, this.sum - dt * .3); this.walked(rid, dt); }
    for (const l of s.leads.active) if (l.A.neck && l.A.tame) this.walked(l.A, dt); if ((this.tk -= dt) > 0) return; this.tk = 1; const me = c.me(); for (const H of this.herd) { const a = this.of(H); if (a.c && !H.act && !H.lead && !H.ridden && !(H.comeT > 0) && !(H.flee > 0) && !(H.arrived > 0)) this.act(H); }
    const H = this.soon; if (H && this.on && !s.panel && !s.open && !c.combo() && H !== rid && !H.lead && H.act?.k !== 'stall' && c.weather.tod > .33 && c.weather.tod < .62 && hypot(H.pos.x - me.x, H.pos.z - me.z) < 34) { this.soon = null; this.sour(H); }
  }
  data() { const o = { ...this.kept }; for (const [id, a] of this.A) o[id] = [+a.n.toFixed(2), a.l, +a.k.toFixed(2), a.w, a.c, a.tea, +a.wk.toFixed(2), a.sure]; return { o, l: this.last, s: this.soon?.id }; }
  load(d) { if (!d || typeof d !== 'object') return; for (const k in d.o || {}) if (Array.isArray(d.o[k])) this.kept[k] = d.o[k].map(v => +v || 0); if (d.l && typeof d.l === 'object') this.last = { leg: +d.l.leg || 0, belly: +d.l.belly || 0 }; }
}
void height; void V;
