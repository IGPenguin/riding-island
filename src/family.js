// Mares in foal, the evening it happens, the first hour of a foal and its first days beside its mother; and who in the herd likes whose company.
// She can sit with the mare, or miss it and find somebody new in the morning. She never has to do anything, and there is nothing to win.
import * as THREE from 'three';
import { height, offshore, fresh } from './island.js';
import { level, bornWith } from './bond.js';
import { takesAfter } from './nature.js';
import { cross, horseCoat } from './genes.js';
import { NIGHT, SAIL } from './story.js';
import { heap } from './stablework.js';
import { grassAt } from './world.js';
const { sin, cos, hypot, atan2, abs, min, max, PI } = Math, R = Math.random, rr = (a, b) => a + R() * (b - a), wrap = a => atan2(sin(a), cos(a)), clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, $ = id => document.getElementById(id);
/** nights until it happens; from which hour of the last day she is restless; how round she is after each night */
const NIGHTS = 3, DUSK = .705, ROUND = [.22, .62, 1];
export const LITTLE = 'Little one';
const isYoung = H => (H.age ?? 3) < 2, key = (v, L) => { let i = 0; while (i < L.length - 1 && v > L[i + 1][0]) i++; const a = L[i], b = L[i + 1]; return b ? a[1] + (b[1] - a[1]) * ss(a[0], b[0], v) : a[1]; };
/** a point beside a horse: x to its left, z ahead */
const at = (o, x, z, yaw = o.yaw) => { const p = o.pos || o, c = cos(yaw), s = sin(yaw); return [p.x + c * x + s * z, p.z - s * x + c * z]; };
/** four goes at standing up. f, h: 1 the front (back) end lies on the ground, 0 it stands; fall: when it comes down again */
const TRY = [
  { T: 3.9, f: [[0, 1], [.9, .3], [1.6, .12], [2.3, .25], [2.7, 1]], h: [[0, 1], [1.7, .94], [2.4, .84], [2.8, 1]], fall: 2.6 },
  { T: 5.0, f: [[0, 1], [.8, .1], [1.5, 0], [3.1, .06], [3.5, 1]], h: [[0, 1], [1.2, .95], [2.2, .42], [3.0, .30], [3.45, 1]], fall: 3.35 },
  { T: 8.4, f: [[0, 1], [.8, .05], [1.2, 0], [6.9, 0], [7.5, 1]], h: [[0, 1], [1.0, .95], [2.1, .28], [2.9, 0], [5.7, 0], [6.1, .4], [6.7, 1]], fall: 6.5 },
  { T: 6.0, f: [[0, 1], [.8, .05], [1.3, 0]], h: [[0, 1], [1.1, .92], [2.5, .16], [3.3, 0]] }];
export class Family {
  constructor(s) { this.s = s; this.c = s.c; this.dt = 1 / 60; this.c.life.pals = H => H.tame ? s.nature.pal(H) : null; this.B = null; this.g = null; this.sit = null; this.bed = null; this.mine = new Set(); this.pt = 0; this.ft = 0; this.told = {}; this.off = {}; this.walkT = 90; this.cool = {}; this.late = []; this.k = 0; }
  get herd() { return this.c.herd(); }
  dam(F) { return this.herd.find(q => q.id === F.dam && q.tame) || null; }
  foalOf(M) { return this.herd.find(q => q.dam === M.id && q.tame && isYoung(q)) || null; }
  fo(F) { return F.fo ??= { im: .5, nm: 1, d: 0 }; }
  say(t, H, ms = 3600) { this.c.toast(this.s.hbook.fill(t, H), ms); }
  /** courage grows by day, not by the minute */
  trust(o, n) { const d = this.s.diary?.page?.n || 0; if (o.ld !== d) { o.ld = d; o.lim = min(1, o.im + .32); } o.im = max(o.im, min(o.lim, o.im + n)); }
  /** the same thought not twice on one day */
  once(k, t, H, ms) { const d = this.s.diary?.page?.n || 0; if (this.told[k] === d) return false; this.told[k] = d; this.say(t, H, ms); return true; }
  voice(v = 1, H) { const d = H ? H.pos.distanceTo(this.c.me()) : 0; v *= max(0, 1 - d / 45); if (v > .03) for (let i = 0; i < 6; i++) this.c.sound.tone(1180 - i * 62 + R() * 40, 1090 - i * 66, .06, .026 * v, 'sawtooth', i * .066); }
  gulp(F) { if (F.pos.distanceTo(this.c.me()) < 9) this.c.sound.burst(620, .07, .035, 'bandpass', 2.2, 300); }
  // ---- something to do that only this file knows ----
  own(H, n, f, more) { const N = this.s.nature; if (H.act) N.end(H); H.comeT = 0; const A = N.give(H, { k: 'own', n, f: f.bind(this), T: 1e9, far: 1, fam: 1, ...more }); this.mine.add(H); return A; }
  done(H) { if (H.act?.fam) this.s.nature.end(H); this.loose(H); }
  /** whatever ended it: the pose does not stay behind */
  loose(H) { this.mine.delete(H); const L = H.motion.life; if (L.rise) { L.rise = null; L.lieW = 0; } if (L.flatW) L.lieW = 0; L.flatW = L.nurseW = L.swayW = L.sp = L.wagW = L.lapY = L.lickW = L.longW = L.alertW = L.sniff = L.nap = 0; H.sulk = 0; H.pivot = 0; if (L.act?.k === 'paw') L.act.end = 1; }
  // ---- in foal ----
  /** a night in one pen or one stable, both well fed */
  expect(m, f) { const g = cross(m.g, f.g); m.exp = { n: 0, f: f.id, sex: R() < .5 ? 'f' : 'm', g, tr: g.Z === 'ZZ' ? 'zebra' : bornWith(m.tr, f.tr), ch: takesAfter(m, f), k: 0, d: this.s.diary.page.n + 1 }; }
  descent(M) { const e = M.exp; return { sex: e.sex, g: e.g, tr: e.tr, ch: e.ch, tame: true, dam: M.id, sire: e.f, name: LITTLE }; }
  /** those whose time came while she was asleep */
  night() {
    const s = this.s, day = s.diary.page.n + 1, out = []; if (this.B) this.drop(); this.sit = this.g = null; this.late = []; const story = s.diary.ch === NIGHT || s.diary.ch === SAIL;
    for (const M of this.herd) { if (!M.exp || M.exp.d === day) continue; if (M.exp.n < NIGHTS - 1 || !story) M.exp.n++; if (M.exp.n < NIGHTS) continue; const [x, z] = at(M, .95, -.2); out.push({ ...this.descent(M), age: -1, x, z }); this.after(M); }
    for (const F of this.herd) if (F.tame && F.dam && F.age < 3 && !this.isNew(F)) { const a = Math.floor(F.age) + 1; if (a === 2) s.hbook.write(F, 'Weaned. Grass from now on, and opinions.', 1); if (a === 3) { s.hbook.write(F, 'Grown. I was looking the whole time and still missed it.'); this.late.push([`${F.name} isn’t a foal any more. I looked the whole time.`, 3]); } } return out;
  }
  /** born this evening: the first night does not count as a year */
  isNew(F) { return !!F.fo && F.fo.d === this.s.diary.page.n; }
  after(M) { M.exp = null; M.wait = 3; M.motion.life.ex = 0; if (this.bed) this.bed.old = 1; }
  /** they came in the night. Nobody has given them a name yet, and she does not know */
  born(L) { const day = this.s.diary.page.n + 1; for (const F of L) { F.fo = { im: .18, nm: 0, d: day - 1, nap: 1 }; F.yaw = this.dam(F)?.yaw || 0; } if (L.length) this.late.unshift(['', 60, 1]); /* nobody says hello before she has heard it */ }
  morning() {
    this.late = this.late.filter(q => !q[2]); const N = this.herd.filter(F => F.fo && !F.fo.nm); if (N.length) this.late.unshift([this.c.me().distanceTo(N[0].pos) < 130 ? 'A very small voice outside. That wasn’t there yesterday.' : `I dreamt of ${this.dam(N[0])?.name || 'a mare'}. I ought to go and look.`, 2.4, 1]);
  }
  /** a mare who has other plans today, or a foal that cannot stand yet: nobody leads, feeds or mounts them */
  apart(H) { return !!this.B && (this.B.M === H || this.B.F === H); }
  get due() { return this.herd.find(M => M.exp?.n >= NIGHTS - 1 && M.tame) || null; }
  /** two hearts, one pair of legs: how fast she cares to go */
  cap(H, want) { const e = H.exp; if (!e && !(H.sex === 'f' && this.foalOf(H)?.age < 1)) return want; if (e && !e.n) return want; const v = e ? e.n > 1 ? 3.4 : 5.2 : 4.3; if (want > v + 1.5) { if (e) { this.push = (this.push || 0) + this.dt; if (this.push > 9) { this.push = 0; e.k = max(-2, e.k - 1); } } this.once('slow' + H.id, e ? 'NAME carries two. We don’t gallop.' : 'NAME keeps looking back. We wait for the little one.', H, 3400); } return min(want, v); }
  /** how round, how hungry, what she looks at */
  carry(dt) {
    const s = this.s, c = this.c, me = c.me(), day = s.diary.page.n; for (const M of this.herd) {
      const e = M.exp, to = e ? ROUND[min(e.n, 2)] * (1 - .75 * min(1, M.motion.life.lie)) : 0, u = M.uBelly; if (u.value !== to) { const was = u.value; u.value = abs(to - was) < .01 ? to : was + clamp(to - was, -dt * .5, dt * (M.motion.life.lie > .01 || M.seenB > 1 ? .5 : .03)); if (!M.seenB) { M.seenB = 1; u.value = to; } } else M.seenB = 1; if (!e) continue;
      M.fed = max(0, M.fed - dt / 700); if (e.fd !== day && M.fed > .9) { e.fd = day; e.k++; } if (!s.nature.free(M) || M.pos.distanceTo(me) > 60) continue; const d = M.pos.distanceTo(me);
      if (e.n > 0 && (e.t = (e.t ?? 12) - dt) < 0) { e.t = rr(22, 40); M.motion.do('flank', { len: 3.4 }); if (d < 12 && e.n === 1) this.once('flank' + M.id, 'NAME looks at her own belly. Then at me.', M); if (e.n > 1 && !M.pen && !this.alone(M)) this.aside(M); }
      if (d < 7 && c.mode() === 'walk' && c.playing() && !s.panel && e.said !== day) { e.said = day; const T = ['NAME finished her breakfast. Then mine.', 'NAME is getting round. That isn’t the grass.', 'Any time now. Good food, a soft bed, and nobody in a hurry.'][min(e.n, 2)]; this.say(T, M, 4200); s.hbook.write(M, [`In foal, I think. By ${this.herd.find(h => h.id === e.f)?.name || 'somebody'}.`, 'Eats for two. Looks at her belly.', 'Stands apart from the others. It can’t be long.'][min(e.n, 2)]); }
    }
  }
  alone(M) { return !this.herd.some(o => o !== M && o.tame && !isYoung(o) && hypot(o.pos.x - M.pos.x, o.pos.z - M.pos.z) < 7); }
  aside(M) { const o = this.herd.filter(o => o !== M && o.pos.distanceTo(M.pos) < 9)[0]; if (!o) return; const a = atan2(M.pos.x - o.pos.x, M.pos.z - o.pos.z) + rr(-.5, .5), x = M.pos.x + sin(a) * 8, z = M.pos.z + cos(a) * 8; if (offshore(x, z) > -8 || fresh(x, z) < 3) return; this.own(M, 'aside', (H, A) => { const q = A.t < 16 && this.walk(H, x, z, .8, 1.1); if (q) return q; this.done(H); return [0, null]; }); }
  /** what her page says */
  mood(H) { const e = H.exp; if (this.B?.M === H) return ['foal', this.B.F ? 'has eyes for nobody else' : 'is restless. It’s tonight']; if (e) return ['foal', ['eats for two, and I think I know why', 'is in foal', 'is in foal. Any time now'][min(e.n, 2)]]; if (H.fo && isYoung(H)) return ['foal', H.fo.im > .7 ? 'comes to see who I am today' : H.fo.im > .42 ? 'would like to smell my sleeve' : H.fo.im > .2 ? 'looks at me from under a neck' : `hides behind ${this.dam(H)?.name || 'the others'}`]; return null; }
  tip(H) { const e = H.exp; return e ? e.n > 1 ? this.bed && !this.bed.old ? 'Food, water, quiet. The bed is made.' : 'Food, water, quiet. Four handfuls of grass make a bed.' : 'Good food and water. No galloping.' : H.fo && isYoung(H) && H.fo.im < .7 ? 'I sit down somewhere near and wait. Running at it undoes everything.' : ''; }
  rows(H) {
    const o = [], n = id => this.herd.find(h => h.id === id)?.name || this.s.standing?.barter.yard.grief.name(id), L = this.herd.filter(q => q.tame && (q.dam === H.id || q.sire === H.id)).map(q => q.name); if (H.exp) o.push(['In foal', `${n(H.exp.f) ? `By ${n(H.exp.f)}. ` : ''}${['Two more nights, I think.', 'One more night, I think.', 'Tonight, if I know anything.'][min(H.exp.n, 2)]}`]);
    if (H.dam && n(H.dam)) o.push(['Child of', [n(H.dam), n(H.sire)].filter(Boolean).join(' and ')]); if (L.length) o.push(['Children', L.join(', ')]); if (this.s.flags.leadmare && this.leader()?.id === H.id) o.push(['In the herd', 'Goes first. The others follow.']); return o;
  }
  // ---- a bed of grass ----
  clear_(x, z, r, M) { const s = this.s; if (offshore(x, z) > -7 || fresh(x, z) < 2.5) return false; const h = height(x, z); for (let i = 0; i < 8; i++) if (abs(height(x + cos(i * .785) * r, z + sin(i * .785) * r) - h) > .42) return false; return !this.c.solids.some(o => abs(o.x - x) < r + o.r && abs(o.z - z) < r + o.r && !(o.tree && o.tree.cut)) && !s.builds.some(b => hypot(b.x - x, b.z - z) < r + 1.4) && !s.stable.over(x, z, r) && !s.ring.over(x, z, r) && !s.ranch.segs.some(q => abs(q.a.x - x) < 8 && abs(q.a.z - z) < 8 && s.ranch.dist(q, { x, z }) < r) && (!M || s.ranch.pen({ x, z }) === (s.ranch.pen(M.pos) || 0)); }
  place(M) { if (this.bed && !this.bed.old && hypot(this.bed.x - M.pos.x, this.bed.z - M.pos.z) < 40 && this.s.ranch.pen(this.bed) === (s_ => s_.ranch.pen(M.pos) || 0)(this.s)) return this.bed; const a0 = R() * 6.28; for (const r of [2.6, 2.0, 1.4]) for (let i = 0; i < 34; i++) { const a = a0 + i * 2.4, d = i * .32, x = M.pos.x + sin(a) * d, z = M.pos.z + cos(a) * d; if (this.clear_(x, z, r, M)) return { x, z }; } return { x: M.pos.x, z: M.pos.z }; }
  lay(x, z) { const s = this.s, G = heap(1.75, .10, 1.55, 520, 11, .34), P = G.geometry.attributes.position, C = G.geometry.attributes.color, y = height(x, z); if (C) for (let i = 0; i < C.count; i++) C.setXYZ(i, C.getX(i) * .52, C.getY(i) * .70, C.getZ(i) * .62); /* cut today, still green */ for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) + height(x + P.getX(i), z + P.getZ(i)) - y - .015); G.position.set(x, y, z); G.castShadow = false; s.group.add(G); this.bed?.G.removeFromParent(); this.bed = { x, z, G, old: 0 }; return this.bed; }
  /** all that turning round flattens the grass */
  tread(x, z, r = 2.5) { this.c.mow?.(x, z, r + 1); }
  makeBed(M) { const s = this.s, p = this.place(M); if (!s.bring('grass', 4)) return; s.items.grass -= 4; s.busy = .9; s.dirty = true; this.c.sound.rustle(); setTimeout(() => this.c.sound.rustle(), 380); this.tread(p.x, p.z, 1.6); for (const [a, b] of [[0, 0], [.8, .6], [-.8, .6], [.8, -.6], [-.8, -.6]]) this.c.mow?.(p.x + a, p.z + b); this.lay(p.x, p.z); if (M.exp) M.exp.k += 2; s.bond.add(M, 4, 'stall', 300); this.once('bed', 'Soft enough. I tried it myself.', M); s.save(); }
  // ---- what the big button offers ----
  actions(near, P) {
    const s = this.s, B = this.B, e = () => s.lastNear?.(), M = this.due; if (B && !B.F && !B.sit && ['pace', 'go'].includes(B.p)) { near(B.M.pos.x, B.M.pos.z, 4.6, `Sit with ${B.M.name}`, () => this.join()); const q = e(); if (q?.label === `Sit with ${B.M.name}`) q.d -= 3; }
    if (M && !B && s.got('grass') > 3 && !(this.bed && !this.bed.old) && M.act?.k !== 'stall' && !M.lead) { near(M.pos.x, M.pos.z, 3.4, 'Make her a bed', () => this.makeBed(M)); const q = e(); if (q?.label === 'Make her a bed') q.d -= 1.2; }
    if (!B || B.F) for (const F of this.herd) if (F.tame && isYoung(F) && F.fo && F.act?.k !== 'stall' && !F.lead) { const d = hypot(F.pos.x - P.x, F.pos.z - P.z); if (d < 9 && d > 1.7) { near(F.pos.x, F.pos.z, 9, 'Sit down', () => { this.sit = { t: 0 }; }); const q = e(); if (q?.label === 'Sit down') { q.d += 1; q.weak = 1; } break; } }
  }
  /** while she kneels in the grass */
  action() {
    if (this.g) return this.g.p ? null : { d: 0, label: `Stroke ${this.g.H.name}`, run: () => this.stroke() }; const S = this.sit; if (!S) return null; const F = this.reachable(); return F ? { d: 0, label: `Stroke ${F.name}`, run: () => this.touch(F) } : { d: 0, label: 'Get up again', run: () => this.rise() };
  }
  rise() { this.sit = null; }
  get still() { return this.g || this.sit; }
  get clock() { return this.B && this.B.M.pos.distanceTo(this.c.me()) < 40 ? .3 : 1; }
  reachable() { const me = this.c.me(); return this.herd.find(F => F.tame && isYoung(F) && F.act?.near && !this.apart(F) && hypot(F.pos.x - me.x, F.pos.z - me.z) < 1.35) || null; }
  touch(F) { const S = this.sit, o = this.fo(F); if (!S || S.pet > 0) return; S.pet = 2.4; S.F = F; this.trust(o, .05); this.s.hearts(F); this.s.bond.add(F, 2, 'pet', 20); this.s.nature.kind(F, .4); this.s.log('pet'); this.c.sound.burst(2600, .22, .025, 'bandpass', .8, 1700); this.once('touch' + F.id, 'So soft. Like a peach with a heartbeat.', F); }
  // ---- the evening it happens ----
  join() { const B = this.B; if (!B || B.F) return; B.sit = 1; B.w = this.local(B.M, this.c.me())[0] >= 0 ? 1 : -1; B.p = 'down'; B.u = 0; this.c.sound.rustle(); }
  start(M) { const s = this.s, p = this.place(M); if (M.task) this.c.life.end(M); this.B = { M, F: null, p: 'go', u: 0, x: p.x, z: p.z, s: R() < .5 ? -1 : 1, c: 0 }; this.own(M, 'labour', this.labour); if (M.pos.distanceTo(this.c.me()) < 170 && !s.rest) { this.say('NAME left her supper. I think it’s tonight.', M, 4600); s.hbook.write(M, 'Would not eat. Walks in circles.', 1); } }
  drop() { const B = this.B; this.B = null; this.g = null; if (!B) return; this.done(B.M); if (B.F) { this.done(B.F); const L = B.F.motion.life; L.lie = 0; } $('cut').style.opacity = 0; }
  next(p) { this.B.p = p; this.B.u = 0; this.B.n = 0; }
  labour(H, A, dt) {
    const B = this.B, s = this.s, c = this.c, N = s.nature, L = H.motion.life; if (B?.M !== H) { this.done(H); return [0, null]; } const was = B.u; B.u += dt; const dm = H.pos.distanceTo(c.me()), at_ = t => was < t && B.u >= t; if (!B.F) L.ex = max(L.ex, B.p === 'labour' ? this.g?.w || .3 : .35);
    switch (B.p) {
      case 'go': { const q = B.u < 40 && this.walk(H, B.x, B.z, .7, 1.6); if (q) return q; this.tread(H.pos.x, H.pos.z); this.next('pace'); break; }
      case 'pace': { // round and round, pawing, a look at her flank, down, up again
        const v = B.u % 20; if (v < 3) { if (!B.n) { B.n = 1; H.motion.do('flank', { len: 2.8 }); } return [0, null]; } if (v < 9) { B.n = 0; return [.42, H.yaw + B.s * .9]; } if (v < 12.5) { if (!B.n) { B.n = 1; H.motion.do('paw', { len: 3.2 }); } return [0, null]; } if (v < 17.6) { N.down(H); return [0, null]; } L.lieW = 0; if (B.n) { B.n = 0; B.c++; B.s = -B.s; if (dm < 14) c.sound.snort(); }
        if (dm < 13 && B.c > 1 && c.mode() === 'walk') this.once('stare', 'Either I sit down, or I go. NAME won’t with me standing about.', H, 4600); return [0, null]; }
      case 'down': if (H.speed > .04 || H.motion.go) return [0, null]; if (L.act) L.act.end = 1; if (!L.lieW) { H.motion.do('lie'); L.side = -B.w; } if (L.lie > .97 && B.u > 2.4) { this.next('labour'); this.g = { H, t: 0, k: 0, n: 0, w: .3, side: B.w, from: { x: c.rider.pos.x, z: c.rider.pos.z } }; s.tool0 = s.tool; s.tool = null; } return [0, null];
      case 'labour': { const g = this.g; if (!g) { this.next('pace'); break; } g.t += dt; const wave = [6, 14, 22].map(t => ss(t - 1, t, B.u) * ss(t + 3.6, t + 2.6, B.u)), w = max(...wave); g.w = .3 + .7 * w * (1 - .4 * g.k); L.nap = w > .3 ? 0 : 1; L.alertW = w > .3 ? .8 : 0; L.at = w > .3 ? this.spot3(B, H, -g.side * 1.3, -1.6) : null; L.soft = max(L.soft, 1 - w);
        for (const t of [6, 7.6, 14, 15.4, 22, 23.2, 24.4]) if (at_(t)) c.sound.breath(.20, .8); if (at_(2.2)) this.say('Breathe, NAME. One of us should.', H, 3600); if (at_(11)) this.say(g.n > 1 ? 'I’m here. I’m not going anywhere.' : 'Nearly. I know nothing about it, but nearly.', H, 3400); if (at_(18.5)) c.sound.nicker(.5); if (at_(26)) { $('cut').style.opacity = 1; } if (B.u > 27.1) this.arrive(); return [0, null]; }
      default: return this.mother(H, B, dt);
    } return [0, null];
  }
  spot3(B, H, x, z) { const p = B.p3 ??= { x: 0, z: 0 }; [p.x, p.z] = at(H, x, z); return p; }
  local(M, p) { const dx = p.x - M.pos.x, dz = p.z - M.pos.z, c = cos(M.yaw), s = sin(M.yaw); return [dx * c - dz * s, dx * s + dz * c]; }
  stroke() { const g = this.g; if (!g || g.st > 0) return; g.st = 1.9; g.n++; g.k = min(1, g.k + .3); this.s.hearts(g.H); this.s.bond.add(g.H, 1.5, 'pet', 6); this.c.sound.burst(2600, .22, .025, 'bandpass', .8, 1700); if (g.n === 3) this.c.sound.nicker(.6); }
  /** a little while later: she stands, and there is somebody in the grass */
  arrive() {
    const B = this.B, s = this.s, c = this.c, M = B.M, L = M.motion.life, w = B.w, y0 = M.yaw; L.lieW = L.lie = L.nap = L.alertW = 0; L.at = null; const [fx, fz] = at(M, 0, -1.55); M.yaw = wrap(y0 + PI); const sw = B.w = -w, F = B.F = c.newHorse({ ...this.descent(M), age: 0, x: fx, z: fz }); B.e = M.exp.k;
    F.yaw = M.yaw + sw * 2.25; F.fo = { im: .42, nm: 0, d: s.diary.page.n }; F.speed = 0; F.root.position.copy(F.pos); F.legWet = 1; F.wetY = 1.6; F.dirt = 0; const Q = F.motion.life; Q.rise = { f: 1, h: 1 }; Q.lie = Q.lieW = 1; Q.nap = 1; Q.side = -1; this.after(M); [B.fx, B.fz] = [fx, fz]; this.tread(fx, fz, 2.6);
    const [x, z] = at(M, -sw * 1.75, 2.75); c.rider.pos.set(x, height(x, z), z); c.rider.yaw = atan2(fx - x, fz - z); this.g = null; this.sit = { t: 2, film: 0, a: 0 }; s.tool = s.tool0 ?? null; c.look(c.rider.yaw + sw * -.5); B.i = -1; B.v = 0; B.dry = 0; this.own(F, 'first', this.first); this.next('lick'); this.script(); setTimeout(() => { $('cut').style.opacity = 0; }, 900); s.dirty = true;
  }
  // ---- the first hour ----
  /** some need four goes; whose mother was well looked after needs three */
  script() { const B = this.B; B.L = [['wake', 9], ['rest', 9], ['try', TRY[0].T, 0], ['rest', 5], ['try', TRY[1].T, 1], ['rest', 6], ...(B.e > 2 ? [] : [['try', TRY[2].T, 2], ['rest', 4.5]]), ['try', TRY[3].T, 3], ['stand', 5], ['totter', 22], ['wrong', 5], ['along', 14], ['drink', 1e9]]; this.tries = B.e > 2 ? 'third' : 'fourth'; this.step(); }
  step() { const B = this.B; B.i++; B.v = 0; B.q = 0; B.hit = 0; const [k, , n] = B.L[B.i]; B.k = k; B.y = n; const said = { try: ['', '', 'Nobody told it about the back ones.', ''][n], stand: 'Four legs. It counted them twice.', wrong: 'Wrong end.', along: '' }[k]; if (said) this.c.toast(said, 3200); }
  first(F, A, dt) {
    const B = this.B, c = this.c, L = F.motion.life, M = B?.M; if (B?.F !== F) { this.done(F); return [0, null]; } const was = B.v; B.v += dt; const v = B.v, T = B.L[B.i][1], hit = t => was < t && v >= t, sw = B.w; B.dry += dt; F.legWet = clamp(.72 - B.dry / 120, 0, .42); L.actT = max(L.actT, 3); F.wetY = 1.6; if (!F.legWet) F.wetY = 0; A.gz = 0; F.graze = 0;
    if (['wake', 'rest', 'try'].includes(B.k) && !L.rise) { /* something disturbed it: down again where it was */ L.rise = { f: 1, h: 1 }; L.lie = L.lieW = 1; }
    if (B.k === 'wake') { L.nap = v < 4.5 ? 1 : 0; L.rise.f = L.rise.h = 1; if (hit(1.4)) this.c.sound.nicker(.9); if (hit(3.2)) c.toast('Oh.', 2200); if (hit(5.2)) { F.motion.do('no', { len: 1.5 }); this.voice(.7); } if (hit(7)) this.say(`Hello. You’re all legs.`, F, 3200); L.at = M.pos; }
    if (B.k === 'rest') { L.rise.f = L.rise.h = 1; L.sp = 1; L.swayW = 0; L.nap = B.i < 2 && v < 3 ? .5 : 0; L.at = v > 1.5 ? M.pos : null; if (B.i > 2 && B.i < 5 && hit(1.6)) c.toast('I’m not allowed to help. I know.', 3000); if (hit(3)) F.motion.do('no', { len: 1.1 }); }
    if (B.k === 'try') { const q = TRY[B.y]; L.at = null; L.sp = 1; L.rise.f = key(v, q.f); L.rise.h = key(v, q.h); L.swayW = .5 + (1 - L.rise.h) * .9; if (hit(.2)) this.voice(.4); if (q.fall && hit(q.fall)) { L.swayW = 0; c.sound.burst(210, .12, .22, 'lowpass', 1, 110); this.voice(.3); } if (q.fall && v > q.fall && v < q.fall + .5) this.shift(F, .16 * dt * (B.y === 1 ? -1 : 1), B.y ? .14 * dt : 0); }
    if (['stand', 'totter', 'wrong', 'along', 'drink'].includes(B.k) && L.rise) { L.rise = null; L.lieW = 0; L.lie = 0; }
    if (B.k === 'stand') { L.sp = 1; L.swayW = 1.1 - .1 * v; if (hit(1)) c.sound.nicker(.8); if (hit(3.4)) F.motion.do('shake', { len: 1.2 }); L.at = M.pos; }
    // it knows that there is something warm to be found, and not where
    if (B.k === 'totter') { L.at = null; L.sp = .75; L.swayW = .7; F.hi = .55; const go = v % 2.7, [x, z] = at(M, sw * (B.q ? .92 : 1.05), B.q ? 1.18 : 1.75); if (go < .9) { if (go > .3 && go < .5) L.swayW = 1.3; return [0, null]; } const w = this.s.nature.go(F, x, z, .16, .42); if (w) return [min(w[0], .42), w[1]]; B.q++; if (B.q > 1) this.step(); return [0, null]; }
    F.hi = 0; if (B.k === 'wrong') { L.sp = .5; L.swayW = .5; if (this.glide(F, M, sw * .62, .98, PI + sw * .26, dt)) { L.gs = -sw; L.nurseW = .85; } if (hit(4.4)) c.sound.nicker(.5); if (v > T) this.step(); return [0, null]; }
    if (B.k === 'along') { L.nurseW = v < 2 ? .5 : .2; L.sp = .4; L.swayW = .4; if (this.nurse(F, M, sw, dt)) this.step(); return [0, null]; }
    if (B.k === 'drink') { this.nurse(F, M, sw, dt); L.sp = .25; L.swayW = .12; L.nurseW = 1; L.wagW = ss(1.6, 2.4, v) * (.6 + .4 * sin(v * .7)); if ((F.gu = (F.gu || 0) - dt) < 0) { F.gu = .55 + R() * .3; this.gulp(F); } if (hit(2.6)) { c.toast('There. Found it.', 3000); c.sound.chime?.(.1); this.s.hearts(F); this.s.hearts(M); } if (v > 8 && !this.s.panel && !this.s.open && !this.s.rest) { this.name(F, 1); this.end(); } return [0, null]; }
    if (v > T) this.step(); return [0, null];
  }
  shift(H, z, x) { const s = sin(H.yaw), c = cos(H.yaw); H.pos.x += s * z + c * x; H.pos.z += c * z - s * x; }
  /** small steps sideways and back into a place beside the mother; true when it is there */
  glide(F, M, x, z, yaw, dt, v = .30) { const [X, Z] = at(M, x, z), dx = X - F.pos.x, dz = Z - F.pos.z, d = hypot(dx, dz), a = wrap(M.yaw + yaw - F.yaw), k = min(1, v * dt / (d || 1)); if (d > .01) { F.pos.x += dx * k; F.pos.z += dz * k; } F.yaw += clamp(a * 2.2, -1, 1) * dt; F.turn = 0; F.speed = 0; return d < .07 && abs(a) < .12; }
  /** alongside, looking the other way, with its nose under her flank */
  nurse(F, M, sw, dt) { const S = F.size, y = PI + sw * .34, reach = 1.47 * S, ux = sw * .13, uz = -.40, gx = ux - sin(y) * reach, gz = uz - cos(y) * reach; F.motion.life.gs = -sw; F.act.near2 = 1; return this.glide(F, M, gx, gz, y, dt); }
  /** the mare meanwhile */
  mother(H, B, dt) {
    const L = H.motion.life, F = B.F, k = B.k, c = this.c; L.actT = max(L.actT, 3); const A = H.act, back = F && H.pos.distanceTo(F.pos) < 3 ? F.pos : null; L.at = null; L.ex = max(.12, L.ex); if (k === 'drink' || k === 'along' || k === 'wrong') { A.gz = 0; L.lapY = 0; L.lickW = 0; H.rest = 9; L.at = k === 'along' || B.v % 9 < 4 ? F.pos : null; L.lowW = L.at ? .5 : 0; return [0, null]; }
    if (k === 'try' || k === 'stand' || k === 'totter') { A.gz = 0; L.lickW = 0; L.at = back; L.lowW = k === 'try' ? .8 : 1; if (k === 'try' && B.v > .5 && !B.hit) { B.hit = 1; c.sound.nicker(.5); } return [0, null]; }
    // licking it dry, from the tail to the ears, talking all the while
    L.lowW = 0; A.gz = 1; L.lapY = (.30 + .10 * sin(B.dry * .37)) * (F.size / .52); L.lickW = B.v % 5 < 4 ? 1 : 0; if ((this.nk = (this.nk || 3) - dt) < 0) { this.nk = rr(4, 8); c.sound.nicker(.45); } return [0, null];
  }
  name(F, there) {
    const s = this.s, c = this.c, M = this.dam(F), w = F.sex === 'f' ? 'filly' : 'colt', o = this.fo(F); if (o.nm || s.panel) return; o.nm = 1; s.nameHorse(F, `${M?.name || 'Your mare'} has a ${w}`, () => { s.log('foal', `${F.name} (${horseCoat(F.g, 0).name.toLowerCase()})`); s.hbook.write(F, there ? `A ${w}. Stood up on the ${this.tries} try, and I was there.` : `A ${w}, born in the night. Nobody asked me.`); if (M) { s.hbook.write(M, there ? `${F.name} is here. I sat with her.` : `${F.name} is here. NAME did it without me.`); s.bond.add(M, 5, 'rest'); } s.bond.add(F, there ? 5 : 2, 'rest'); s.hearts(F); if (there) setTimeout(() => c.playing() && this.say(`${F.name}. Good evening, ${F.name}.`, F, 3600), 900); s.dirty = true; s.save(); });
  }
  end() { const B = this.B; if (!B) return; this.B = null; const F = B.F, o = this.fo(F); o.milk = 60; F.act.m = 'milk'; F.act.sw = B.w; F.act.T_ = 12; F.act.f = this.young.bind(this); this.done(B.M); this.quiet(B.M, 26); F.legWet = 0; }
  /** a mother stands still while somebody drinks, and has a look who it is */
  quiet(M, T) { if (M.act && !M.act.fam) return; this.own(M, 'nurse', (H, A, dt) => { const F = this.foalOf(H), L = H.motion.life; H.rest = 6; if (!F || A.t > T || F.act?.m !== 'milk' && A.t > 4) { this.done(H); return [0, null]; } const q = (A.t % 11) < 4.5; L.at = q ? F.pos : null; L.lowW = q ? .4 : 0; A.gz = q ? 0 : 1; return [0, null]; }); }
  get near_() { return this.c.me(); }
  // ---- the first days ----
  update(dt, t) {
    const s = this.s, c = this.c, w = c.weather; this.dt = dt; for (const H of this.mine) if (!H.act?.fam) this.loose(H); if (!c.playing()) return; this.carry(dt); if (this.sit) this.seated(dt); if (s.rest) return;
    if (this.late.length && !s.panel && !s.open && s.busy <= 0) { const q = this.late[0]; if ((q[1] -= dt) < 0) { this.late.shift(); if (q[0]) c.toast(q[0], 4600); if (q[2]) this.hush = c.time() + 8; if (this.late[0]) this.late[0][1] += 6; } }
    const B = this.B; if (B) { B.t = (B.t || 0) + dt; const d = B.M.pos.distanceTo(c.me()); if (B.M.ridden || B.M.lead || !this.herd.includes(B.M)) { this.drop(); this.pt = 30; } else { if (B.M.act?.n !== 'labour') this.own(B.M, 'labour', this.labour); if (B.F && B.F.act?.n !== 'first') this.own(B.F, 'first', this.first); if (!B.F && d > 70 && B.t > 60 || B.F && d > 80) this.unseen(); } }
    else if ((this.pt -= dt) < 0) { this.pt = 1; const M = this.due, k = w.tod; if (M && (k > DUSK || k < .2) && w.rain < .7 && s.diary.ch !== NIGHT && s.diary.ch !== SAIL && !M.ridden && !M.lead && !(M.act && M.act.k !== 'stall' && !(M.act.k === 'stay' && !M.act.still) && !M.act.fam) && !M.air && !(M.swim > .1) && !(M.flee > 0) && !this.sit) { if (M.act?.k === 'stall') s.nature.end(M); else this.start(M); } else if (M && k > .22 && k < .26 && M.pos.distanceTo(c.me()) > 40) this.alone_(M); }
    if (this.sit && (hypot(c.input.x, c.input.y) > .4 || c.mode() !== 'walk' || s.panel === 'care' || s.leads.active.length)) this.rise();
    if ((this.ft -= dt) < 0) { this.ft = .5; this.watch(); this.friends(.5); } for (const F of this.herd) if (F.fo && F.age < 2 && F.act?.fam && F.act.m && (F.act.n !== 'young')) F.act.n = 'young';
  }
  /** she is far away, or up all night somewhere else: it happens without her */
  unseen() { const B = this.B, M = B.M, F = B.F; this.drop(); if (F) { const o = this.fo(F); o.im = .3; return; } this.alone_(M); }
  alone_(M) { const [x, z] = at(M, .95, -.2), F = this.c.newHorse({ ...this.descent(M), age: 0, x, z }); F.fo = { im: .18, nm: 0, d: this.s.diary.page.n }; F.yaw = M.yaw; this.after(M); this.late.push([`I keep thinking of ${M.name}.`, 1]); this.s.save(); }
  /** twice a second: who needs something to do, who is new here */
  watch() {
    const s = this.s, c = this.c, me = c.me(); for (const F of this.herd) {
      if (!F.tame || !F.dam || F.age >= 3) continue; const o = this.fo(F), d = F.pos.distanceTo(me); if (!o.nm) { if (d < 9 && !this.late[0]?.[2] && !(this.hush > c.time()) && c.mode() === 'walk' && !this.B) { o.see = (o.see || 0) + .5; if (o.see === .5) c.toast('Oh. Hello.', 2600); if (o.see > 4 && !s.panel && !s.open && !(s.busy > 0)) this.name(F, 0); } }
      if (F.age >= 2 || F.lead || F.act || F.task || !s.nature.free(F) || d > 90 || this.B?.F === F) { if (F.task && F.age < 1) c.life.end(F); continue; } const M = this.dam(F); if (!M || M.act?.k === 'stall' || M.pos.distanceTo(F.pos) > 70) continue; this.own(F, 'young', this.young, { m: 'mum', w: rr(1, 5) });
    }
    if (this.bed?.old && (this.bed.t = (this.bed.t || 0) + .5) > 1500 && hypot(this.bed.x - me.x, this.bed.z - me.z) > 60) { this.bed.G.removeFromParent(); this.bed = null; }
  }
  /** round the mother and not through her: how to get to a place beside her */
  to(F, M, x, z, v, stop = .22) { const [lx, lz] = this.local(M, F.pos), sg = lx >= 0 ? 1 : -1, sd = x >= 0 ? 1 : -1; let X = x, Z = z; if (sg !== sd && abs(lz) < 1.75) { X = sg * 1.15; Z = lz > 0 ? 2.15 : -2.1; stop = .3; } else if (sg !== sd) { X = sd * 1.15; Z = lz > 0 ? 2.15 : -2.1; stop = .3; } else if (abs(lx) < .7 && abs(lz) < 1.4 && abs(z - lz) > .5) { X = sg * 1.05; Z = lz; } const [wx, wz] = at(M, X, Z), q = this.s.nature.go(F, wx, wz, stop, v); return q || (X !== x || Z !== z ? [.4, atan2(at(M, x, z)[0] - F.pos.x, at(M, x, z)[1] - F.pos.z)] : null); }
  /** everything a foal does all day. A.m: what, A.w: for how much longer */
  young(F, A, dt) {
    const s = this.s, c = this.c, N = s.nature, L = F.motion.life, o = this.fo(F), M = this.dam(F), me = c.me(), P = c.rider, foot = c.mode() === 'walk' && !s.rest, d = hypot(F.pos.x - me.x, F.pos.z - me.z), night = c.weather.night, small = F.age < 1; A.gz = 0; A.w -= dt; A.near = 0; if (!M || M.act?.k === 'stall' && M.act.p > 1 || M.pos.distanceTo(F.pos) > 60 || F.age >= 2) { this.done(F); return [0, null]; }
    const mv = M.speed > .35 || M.ridden || M.lead, dM = F.pos.distanceTo(M.pos), fast = foot ? P.speed : c.horse().speed, still = foot && (this.sit || P.speed < .25), down = L.lie > .02; o.milk = (o.milk ?? rr(10, 40)) - dt; o.nap = max(0, (o.nap || 0) - dt); o.still = still && d < 14 ? (o.still || 0) + dt : 0;
    if (d < 9 && still) this.trust(o, dt * (this.sit ? .0055 : .0015) * (d < 4 ? 1.6 : 1)); if (this.sit) M.rest = max(M.rest || 0, 3);
    // somebody runs at it: up, away, and round to the other side of its mother
    if (foot && fast > 2.7 && d < 7.5 && A.m !== 'flee' && cos(wrap(atan2(F.pos.x - me.x, F.pos.z - me.z) - P.yaw)) > .2) { if (!(o.fr > 0)) { o.fr = 6; o.im = max(0, o.im - .05); this.once('fast', 'Too fast. All it saw was a hat with legs.', F); this.voice(.8, F); } A.m = 'flee'; A.w = 5; } o.fr = max(0, (o.fr || 0) - dt);
    if (small && foot && !this.sit && d < 4.4 && o.im < .36 && level(M) < 2 && A.m !== 'flee' && dM < 12) this.guard(M, F);
    if (down && !(A.m === 'look' && A.lie) && (A.m !== 'sleep' || mv && dM > 9)) { A.m = A.m === 'sleep' ? 'mum' : A.m; if (L.flatW) L.flatW = 0; else if (abs(L.over) < .3) L.lieW = 0; L.nap = 0; return [0, null]; }
    if (A.m !== 'milk') { L.nurseW = L.wagW = 0; A.near2 = 0; } if (A.m !== 'sleep') L.nap = L.flatW = 0; if (A.m !== 'play') { F.buck = 0; } L.lowW = 0; L.sniff = 0; L.at = null; L.sp = small && isNaN(o.leg) ? .22 : 0;
    if (mv && (['mum', 'sleep', 'milk'].includes(A.m) || A.m === 'look' && dM > 9)) A.m = 'heel'; const side = A.sd ??= R() < .5 ? -1 : 1;
    switch (A.m) {
      case 'flee': { const [lx] = this.local(M, me), q = this.to(F, M, lx > 0 ? -1.0 : 1.0, -.1, 4.6); if (q && A.w > 0) return [max(q[0], 2.4), q[1]]; if (A.w < 0 || !q) { A.m = 'mum'; A.w = 6; } L.at = me; return [0, null]; }
      case 'heel': { if (!mv && dM < 3) { A.m = 'mum'; A.w = rr(2, 6); return [0, null]; } const [x, z] = at(M, side * 1.05, -.15), e = hypot(x - F.pos.x, z - F.pos.z); if (e < .8) return [M.speed, M.yaw + clamp(-side * (e - .3) * .2, -.3, .3)]; if (dM > 18 && !(o.call > 0)) { o.call = 14; this.voice(1, F); } o.call = max(0, (o.call || 0) - dt); const [lx, lz] = this.local(M, F.pos); if (!M.ridden && M.speed < 1 && sign_(lx) !== side && abs(lz) < 1.8) A.sd = -side; return [min(10, M.speed + .4 + e * .75), atan2(x - F.pos.x, z - F.pos.z)]; }
      case 'milk': { const sw = A.sw ??= side; if (!A.in) { const q = this.to(F, M, sw * .78, 1.0, small ? .9 : 1.4, .3); A.wt = (A.wt || 0) + dt; if (q && A.wt < 14) return q; if (A.wt >= 14) { A.m = 'mum'; A.w = 5; A.wt = 0; o.milk = 20; return [0, null]; } A.in = 1; A.wt = 0; A.T_ = rr(9, 15); this.quiet(M, A.T_ + 8); } A.near2 = 1; const there = this.nurse(F, M, sw, dt); L.nurseW = there || A.wt > 2.5 ? 1 : .4; A.wt += dt; L.wagW = there ? ss(3, 4, A.wt) * (.55 + .45 * sin(A.wt * .7)) : 0; if (there && (F.gu = (F.gu || 0) - dt) < 0) { F.gu = .6 + R() * .3; this.gulp(F); } if (A.wt > A.T_) { A.in = 0; A.wt = 0; A.sw = null; o.milk = small ? rr(60, 110) : rr(100, 180); F.fed = 1; L.nurseW = L.wagW = 0; A.m = 'mum'; A.w = 3; A.after = R() < (small ? .7 : .4) ? 'sleep' : 'play'; } return [0, null]; }
      case 'sleep': { if (!A.in) { const q = this.to(F, M, side * 1.75, .1, .9, .4); if (q && A.w > 0) return q; A.in = 1; A.w = rr(26, 60) * (night > .5 ? 2.5 : 1); A.flat = small ? 1 : R() < .5; } N.down(F); if (L.lie > .98) { L.side = L.side || 1; L.flatW = A.flat && A.w > 3 && !(this.sit && d < 3) ? 1 : 0; L.nap = 1; } if (d < 14 && R() < dt * .12) N.show(F, 'zzz', 2.4); if (M.rest !== undefined) M.rest = max(M.rest, 3); if (A.w < 0) { A.in = 0; A.m = 'up'; } return [0, null]; }
      case 'up': if (down) { L.flatW = 0; if (abs(L.over) < .3) L.lieW = 0; return [0, null]; } F.motion.do('shake', { len: 1.4 }); A.m = 'mum'; A.w = 3; A.after = R() < .5 ? 'play' : 'milk'; return [0, null];
      case 'play': return this.romp(F, A, M, dt, d);
      case 'look': return this.curious(F, A, M, dt, d, me, still, o);
      default: { const q = this.to(F, M, side * 1.0, -.25, dM > 6 ? 4.2 : 1.1, .45); if (q && dM > 1.9) return q; if (!small) A.gz = A.w % 9 > 4 ? 1 : 0; if (A.w > 0) return A.gz ? [0, null] : N.face(F, ...at(M, side * 1.4, 2.6)).map((v, i) => i && abs(wrap((v ?? F.yaw) - F.yaw)) < .5 ? null : v); A.in = 0; const af = A.after; A.after = 0; A.w = rr(5, 12); if (R() < .3) A.sd = -side; A.sw = null;
        const want = foot && d < 17 && night < .7 && (still && o.still > 2.2 || o.im > .62) && !(o.shy > 0) && d > (o.im > .5 ? 1.5 : 2.5); A.m = af || (o.milk < 0 ? 'milk' : want && R() < (this.sit ? .95 : .3 + o.im * .5) ? 'look' : night > .5 ? R() < .75 ? 'sleep' : 'mum' : R() < .34 && !(o.nap > 0) ? (o.nap = 70, 'sleep') : R() < .55 && !F.saddle ? 'play' : 'mum'); if (A.m === 'play') A.w = rr(8, 13); if (A.m === 'sleep') A.w = 8; if (A.m === 'look') { A.st = 0; A.w = 40; } return [0, null]; }
    }
  }
  /** suddenly, for no reason: round her at full speed, a buck, a leap over nothing at all, and a stop with all four feet at once */
  romp(F, A, M, dt, d) {
    const L = F.motion.life, r = F.pen ? 3.4 : 5.5, k = .75 + .2 * F.age, c = this.c; if (A.in !== 2) { A.in = 2; A.a = atan2(F.pos.x - M.pos.x, F.pos.z - M.pos.z); A.q = R() < .5 ? -1 : 1; A.jt = .9; A.z = 0; A.nj = 0; if (d < 40) { this.voice(.6, F); if (d < 24 && this.fo(F).nm) this.once('romp', 'NAME remembered something funny.', F); } }
    if (A.z > 0) { A.z -= dt; L.sp = ss(0, .3, A.z) * .9; L.at = M.pos; if (A.z <= 0) { L.sp = 0; if (A.w < 2) { A.in = 0; A.m = 'mum'; A.w = 2; A.after = R() < .6 ? 'milk' : 0; F.buck = 0; return [0, null]; } A.q = -A.q; } return [0, null]; }
    A.a += A.q * dt * 6.2 * k / r; const R_ = r * (1 + .25 * sin(A.a * 1.7)), x = M.pos.x + sin(A.a + A.q * .5) * R_, z = M.pos.z + cos(A.a + A.q * .5) * R_; if (F.speed > 3.4 && !F.air && (A.jt -= dt) < 0) { A.nj++; F.air = true; if (A.nj % 3 === 2) { F.vy = 3.75; A.b = 0; if (d < 22 && F.age < 1) { const h = this.s.hbook, b = F.di?.length; h.write(F, 'Jumped over something only HE can see.'); if (b !== F.di?.length) this.say('What was that? There was nothing there.', F, 3000); } } else { F.vy = 2.0; F.buckS = R() < .5 ? 1 : -1; A.b = .5; } A.jt = rr(1.1, 2.1); }
    F.buck = A.b > 0 ? sin(min(1, (A.b -= dt) / .5) * PI) * .85 : 0; if (!F.air && (A.w < 1.2 || R() < dt * .16) && F.speed > 2) { A.z = 1.5; if (d < 18) c.sound.snort(); c.life.puff(F, F.pos, 1.4); return [0, null]; } return [6.4 * k, atan2(x - F.pos.x, z - F.pos.z)];
  }
  /** whiskers first. How near it dares to come is what these days are about */
  curious(F, A, M, dt, d, me, still, o) {
    const s = this.s, c = this.c, L = F.motion.life, stop = this.sit ? [4.2, 2.5, 1.6, .60 + .62 * F.size] : [5.2, 3.4, 2.2, .72 + .66 * F.size], top = o.im > .55 ? 3 : o.im > .36 ? 2 : o.im > .2 ? 1 : 0; L.at = { x: me.x, z: me.z }; A.st ??= 0; if (!still && c.rider.speed > .8 || A.w < 0 || M.pos.distanceTo(F.pos) > 17) { A.m = 'mum'; A.w = 5; A.st = 0; A.u = 0; if (A.w < 0) o.shy = 1; return [0, null]; }
    if (A.hop > 0) { A.hop -= dt; if (A.hop > .9) return [3, atan2(F.pos.x - me.x, F.pos.z - me.z) + .4]; return s.nature.face(F, me.x, me.z); } const i = min(A.st, top); A.u = (A.u || 0) + dt; const q = d > stop[i] + .1 && s.nature.go(F, me.x, me.z, stop[i], i > 1 ? .7 : 1.15); if (q) { A.at = 0; return A.u % 2.6 < .55 && i < 3 ? [0, null] : q; }
    const f = s.nature.face(F, me.x, me.z); if (f[1] !== null && !A.at) return f; if (!A.at) { A.at = 1; A.u2 = 0; if (i === 3) { this.met(F, o); } else if (i) F.motion.do('nod', { len: 1 }); } A.u2 += dt; L.lowW = i ? .6 : .2; L.sniff = 1; if (i === 3) { A.near = 1; L.lowW = this.sit ? .95 : .5; L.sniff = A.u2 < 3 ? 1 : .3; L.lickW = A.u2 > 3 && A.u2 < 5.5 ? 1 : 0; if (this.sit && A.u2 > 9 && o.im > .72 && c.life.flat(F)) { A.lie = 1; } if (A.lie) { L.lickW = 0; s.nature.down(F); L.nap = A.u2 > 14 ? 1 : 0; if (A.u2 > 13) this.once('lap' + F.id, 'NAME sleeps against my boot. I live here now.', F, 4600); A.w = max(A.w, 5); if (!this.sit) { A.lie = 0; A.m = 'up'; } } return [0, null]; }
    if (A.u2 > [2.4, 2.2, 1.8][i]) { A.at = 0; A.u = 0; if (A.st < top) A.st++; else { this.trust(o, .03); if (!A.hp && i) { A.hp = 1; A.hop = 1.5; A.st = max(0, A.st - 1); F.air = true; F.vy = 1.9; F.buck = .5; this.voice(.4, F); if (i === 2) this.once('brave' + F.id, 'Too brave. Back a step.', F, 2600); } } } return [0, null];
  }
  met(F, o) { const s = this.s, day = s.diary.page.n; this.c.sound.breath(.12, .5); if (o.met === day) return; o.met = day; this.trust(o, .10); s.bond.add(F, 3, 'greet'); s.hearts(F); if (o.im < 1) this.once('met' + F.id, o.first ? 'NAME checked whether I’m still the same. I am.' : 'Whiskers. My hat, my ear, my sleeve.', F, 3800); if (!o.first) { o.first = 1; s.hbook.write(F, 'Came over by HIMSELF_ and smelled my hat.'.replace('HIMSELF_', F.sex === 'm' ? 'himself' : 'herself')); } s.dirty = true; }
  // ---- she sits in the grass ----
  seated(dt) { const S = this.sit; S.t += dt; if (S.pet > 0) S.pet -= dt; const F = S.F && S.pet > 0 ? S.F : this.reachable(), T = this.B?.F ? this.B.F : F || this.herd.filter(q => q.tame && isYoung(q) && q.pos.distanceTo(this.c.me()) < 16).sort((a, b) => a.pos.distanceTo(this.c.me()) - b.pos.distanceTo(this.c.me()))[0]; S.see = T || null; if (T) { const P = this.c.rider; P.yaw += clamp(wrap(atan2(T.pos.x - P.pos.x, T.pos.z - P.pos.z) - P.yaw) * 2.4, -1.6, 1.6) * dt; } }
  /** the ordinary camera, turned towards whoever is worth watching */
  cam() { const S = this.sit, P = this.c.rider, T = S?.see; if (!T || this.g) return null; const M = this.B?.M, x = M ? (T.pos.x * 2 + M.pos.x) / 3 : T.pos.x, z = M ? (T.pos.z * 2 + M.pos.z) / 3 : T.pos.z, tall = innerHeight > innerWidth; return { y: atan2(x - P.pos.x, z - P.pos.z) + (tall ? .5 : .85), p: .13, d: tall ? 0 : -.7, k: 1.3 }; }
  /** and the one for the evening itself: a neck, two hands, and nothing else */
  view(dt, cam) { if (!this.g) return this.film(dt, cam); const g = this.g, H = g.H, sd = g.side, tall = cam.aspect < 1, a = min(1, g.t / 2.5), D = (tall ? 2.9 : 2.15) + (1 - a) * .8, [x, z] = at(H, sd * (.26 + D * .42), 1.12 + D * .90), [tx, tz] = at(H, sd * .26, 1.12), y = H.pos.y, f = tall ? 50 : 38; cam.position.set(x, max(y + 1.0, height(x, z) + .55), z); cam.lookAt(tx, y + (tall ? .62 : .72), tz); if (abs(cam.fov - f) > .1) { cam.fov = f; cam.updateProjectionMatrix(); } return atan2(tx - x, tz - z); }
  /** who has the camera: the evening, and then the foal for as long as she stays where she is. The finger still turns it a little */
  get eye() { return this.g || this.sit && this.B?.F ? this : null; }
  film(dt, cam) {
    const S = this.sit, B = this.B, M = B.M, F = B.F, sw = B.w, tall = cam.aspect < 1, I = this.c.input, h = F.head.getWorldPosition(this.hv ??= new THREE.Vector3()), f = tall ? 52 : 40; S.a = clamp((S.a || 0) - I.lx * .7, -1.2, 1.2); I.lx = I.ly = 0; const T = S.at ??= new THREE.Vector3(F.pos.x, F.pos.y + .45, F.pos.z), q = this.qv ??= new THREE.Vector3(), k = min(1, dt * 1.3); M.head.getWorldPosition(q).lerp(h, .72); q.x = q.x * .6 + F.pos.x * .4; q.z = q.z * .6 + F.pos.z * .4; q.y = min(q.y, F.pos.y + (tall ? .80 : .72)) + .22 * (S.up || 0); T.lerp(q, k);
    const up = S.up = (S.up || 0) + ((B.k === 'drink' || B.k === 'along' ? 1 : 0) - (S.up || 0)) * min(1, dt * .5), a = M.yaw + sw * PI / 2 - sw * .24 + S.a, D = (tall ? 4.0 : 3.1) + .6 * up + .9 * ss(6, 0, S.film += dt), x = T.x + sin(a) * D, z = T.z + cos(a) * D; cam.position.set(x, max(F.pos.y + 1.05, height(x, z) + .55), z); cam.lookAt(T); if (abs(cam.fov - f) > .1) { cam.fov = f; cam.updateProjectionMatrix(); } return atan2(T.x - x, T.z - z);
  }
  /** on her knees. k: how far down she is */
  kneel(P, v, k) { P.crouch(.55 * k, .10 * k, .16 * k); if (k > .5) for (const i of [0, 1]) { const e = i ? 1 : -1; P.foot(i, v(e * .10, .115, -.44), v(e * .12, -.55, 1), 1.15, e * -.08, -.5); } }
  pose(P, v, palm) {
    const g = this.g, S = this.sit, k = ss(0, 1.1, g ? g.t : S.t); if (g) {
      const H = g.H, sd = g.side, M = P.pos, q = min(1, g.t / 1.2), [x, z] = at(H, sd * .66, .96); M.x = g.from.x + (x - g.from.x) * ss(0, 1, q); M.z = g.from.z + (z - g.from.z) * ss(0, 1, q); P.yaw += wrap(H.yaw - sd * PI / 2 * .92 - P.yaw) * min(1, 9 * this.dt); if (g.st > 0) g.st -= this.dt; g.k = max(0, g.k - .042 * this.dt); g.a = (g.a || 0) + (g.st > 0 ? 4.5 : 1.9) * this.dt;
      this.kneel(P, v, k); P.torso.rotation.x += .30 * k; P.head.rotation.x += .20 * k; P.head.rotation.y += sd * .10 * k; P.smile = g.w > .7 ? .6 : 1.2; P.root.updateMatrixWorld(true); if (k < .6) return; const hs = this.s.hands, l = v(cos(H.yaw), 0, -sin(H.yaw)), f = v(sin(H.yaw), 0, cos(H.yaw)), o = P.ownQ(this.id ??= new THREE.Quaternion()); l.applyQuaternion(o); f.applyQuaternion(o);
      const far = sd > 0 ? 1 : 0, w = ss(.6, 1, k); for (const [i, u] of [[far, 0], [1 - far, 1]]) { const ck = u ? null : this.cheek(H, sd, sin(g.a * .5) * .02), hi = u ? 0 : ss(1.02, 1.22, ck.y - M.y), p = u ? hs.coat(H, sd, 0, g.a * .24) : ck.lerp(this.crest(H, sd, sin(g.a * .5) * .03), g.hi = (g.hi || 0) + (hi - (g.hi || 0)) * min(1, 5 * this.dt)), out = l.clone().multiplyScalar(-sd).add(v(0, u ? -.35 : -.1, 0)), z_ = v(0, .55, 0).addScaledVector(f, u ? .6 : .45); const own = P.own(p); P.hold(i, P.own(P.hand(i, v(0, 0, 0))).lerp(own.addScaledVector(out.clone().normalize(), -.004), w), palm(i, out, z_), 'flat', v((i ? 1 : -1) * .7, -.8, -.5), true); } return;
    }
    const F = S.F && S.pet > 0 ? S.F : null; this.kneel(P, v, k); P.torso.rotation.x += .12 * k; P.head.rotation.x += .16 * k; P.smile = this.B?.F || S.see?.act?.near ? 1.5 : 1.1; P.root.updateMatrixWorld(true);
    for (const h of [0, 1]) { const e = h ? 1 : -1, rest = v(e * .15, -.02, .17); if (F && h) { const u = ss(2.4, 1.9, S.pet) * ss(0, .5, S.pet), p = P.own(this.cheek(F, sign_(this.local(F, P.pos)[0]), sin(S.pet * 5) * .03)); const q = P.own(P.hand(1, v(0, 0, 0))); q.lerp(p, u); P.torso.rotation.x += .10 * u; P.hold(1, u > .1 ? p.lerp(q, 1 - u) : rest, palm(1, v(-.5, -.5, .7), v(-.3, .5, .8)), 'flat', v(.8, -.6, -.4), true); continue; } if (k > .3) P.hold(h, rest, palm(h, v(-e * .15, -1, .25), v(-e * .30, -.35, 1)), 'relax', v(e, -.3, -.5)); }
  }
  /** the flat of the cheek, wherever the head is */
  cheek(H, sd, u = 0) { const m = (this.cm ??= new THREE.Matrix4()).multiplyMatrices(H.head.matrixWorld, H.headInv); return this.cv3(sd * (.088 - .01 * H.uFoal.value), 1.86 + u, 1.225 + u, H).applyMatrix4(m); }
  /** and a place high up on the neck, for when the head is out of reach */
  crest(H, sd, u) { return new THREE.Vector3(sd * .155, 1.50 + u, .72 + u).applyMatrix4(this.cm.multiplyMatrices(H.neck[0].matrixWorld, H.neckInv)); }
  cv3(x, y, z, H) { const f = H.uFoal.value; return new THREE.Vector3(x, y + f * .17 * .95, z - f * .055); }
  // ---- standing in between ----
  /** walking, however far it is */
  walk(H, x, z, stop, v) { const q = this.s.nature.go(H, x, z, stop, v); return q && [min(q[0], v), q[1]]; }
  /** a mother with a new foal keeps herself between it and whoever comes too close, until she knows better: a friend, or somebody who sat down */
  guard(M, F) {
    if (this.cool['g' + M.id] > this.c.time() || !this.s.nature.free(M) && M.act?.n !== 'nurse') return; this.cool['g' + M.id] = this.c.time() + 14; this.once('guard' + M.id, 'NAME stands between us. Fair enough. I could sit down.', M, 4200); this.c.sound.snort();
    this.own(M, 'guard', (H, A, dt) => {
      const me = this.c.me(), L = H.motion.life, dx = me.x - F.pos.x, dz = me.z - F.pos.z, d = hypot(dx, dz) || 1; H.sulk = this.sit ? 0 : 1; L.at = me; H.rest = 5; A.off = this.sit || d > 6.5 ? (A.off || 0) + dt : 0; if (A.t > 24 || A.off > (this.sit ? 4 : 1.6)) { this.done(H); if (this.sit) { this.c.sound.breath(.1, .6); H.motion.do('nod'); } return [0, null]; }
      const x = F.pos.x + dx / d * min(1.5, d * .5), z = F.pos.z + dz / d * min(1.5, d * .5), q = d < 5.5 && this.walk(H, x, z, .5, 1.9); if (q) return q; const y = atan2(dx, dz) + PI / 2, a = abs(wrap(y - H.yaw)) < PI / 2 ? y : y + PI; H.pivot = 1; return [0, abs(wrap(a - H.yaw)) > .2 ? a : null];
    });
  }
  // ---- friends ----
  /** how near two of them may stand; nothing: as always */
  gap(H, o) { if (H.act?.side_ === o || o.act?.side_ === H) return .95; /* leaning on each other */ if (H.dam === o.id && H.age < 3 || o.dam === H.id && o.age < 3) { const F = H.dam === o.id ? H : o; if (F.age >= 2) return 1.3; return this.B?.F === F || F.act?.near2 || F.act?.fam && F.act.n === 'young' ? .3 : .8; } if (H.task?.k === 'flies' && H.task.o === o && (H.task.w || o.task?.w)) return .8; if (H.act?.n === 'guard' || o.act?.n === 'guard') return 1.2; return 1.7; }
  leader() { return this.herd.filter(H => H.tame && H.sex === 'f' && (H.age ?? 3) >= 3).sort((a, b) => a.id - b.id)[0] || null; }
  both(t, H, o) { return this.s.nature.fill(t, H, o); }
  /** called, touched or needed: whatever two horses had in mind can wait */
  wanted(H) { return H.comeT > 0 || H.pos.distanceTo(this.c.me()) < 3.2; }
  /** who misses whom, who is glad, and who walks in front */
  friends(dt) {
    const s = this.s, c = this.c, N = s.nature, me = c.me(); if (c.combo() || s.rides.run) return; for (const H of this.herd) {
      if (!H.tame || (H.age ?? 3) < 2) continue; const P = N.pal(H); if (!P || P === H || (P.age ?? 3) < 1) continue; const d = H.pos.distanceTo(P.pos), o = this.off[H.id] ??= { t: 0, w: d, see: 0 };
      if (H.task?.on && H.task.o === P && H.pos.distanceTo(me) < 20 && (o.see += dt) > 5 && !(H.kn?.pal && P.kn?.pal)) { c.toast(this.both(H.task.k === 'flies' ? 'NAME and OTHER keep the flies off each other.' : 'NAME scratches OTHER where OTHER can’t reach.', H, P), 3800); N.learn(H, 'pal'); N.learn(P, 'pal'); s.hbook.write(H, `${P.name} is HIS friend. I saw it.`, 1); }
      if (d > 50) o.t += dt; else if (d < 24) { if (o.t > 25) this.reunion(H, P); o.t = 0; } if (o.w < 27 && d >= 27 && (P.ridden || P.lead) && N.free(H) && !(this.cool['c' + H.id] > c.time())) this.miss(H, P); o.w = d;
    } this.wander(dt);
  }
  /** one of them is led or ridden away */
  miss(H, P) {
    const c = this.c; this.cool['c' + H.id] = c.time() + 150; this.own(H, 'call', (H, A, dt) => {
      const L = H.motion.life, hit = k => A.t - dt < k && A.t >= k, v = max(0, 1 - H.pos.distanceTo(c.me()) / 70); L.at = P.pos; L.alertW = 1; for (const k of [.7, 5.2]) if (hit(k)) { L.call = 1.25; c.sound.whinny(.75 * v); if (k > 1) A.re = 1.5; } if (A.re > 0 && (A.re -= dt) <= 0) { P.motion.life.call = 1.25; c.sound.whinny(.5); }
      if (hit(2.4)) this.once('miss' + H.id, this.both('NAME calls after OTHER.', H, P), H, 2800); if (A.t > 11 || this.wanted(H) || H.pos.distanceTo(P.pos) < 14) { this.done(H); return [0, null]; } return !H.pen && A.t > 1.8 && A.t < 5 ? [3.6, atan2(P.pos.x - H.pos.x, P.pos.z - H.pos.z)] : this.s.nature.face(H, P.pos.x, P.pos.z);
    });
  }
  /** and comes back: a trot, two noses, a squeal */
  reunion(H, P) {
    const c = this.c, N = this.s.nature; if (!N.free(H) || this.cool['r' + H.id] > c.time()) return; this.cool['r' + H.id] = this.cool['r' + P.id] = c.time() + 90; if (this.off[P.id]) this.off[P.id].t = 0; const two = N.free(P);
    const f = (o, lead) => (H, A, dt) => {
      const L = H.motion.life, d = H.pos.distanceTo(o.pos), v = max(0, 1 - H.pos.distanceTo(c.me()) / 70), hit = k => A.t - dt < k && A.t >= k; L.at = o.pos; if (hit(lead ? .1 : 1.2)) { L.call = 1.25; c.sound.whinny((lead ? .8 : .6) * v); } if (A.t > 18 || d > 45 || H.comeT > 0) { this.done(H); return [0, null]; }
      if (!A.p) { const x = o.pos.x + (H.pos.x - o.pos.x) / d * 2.55, z = o.pos.z + (H.pos.z - o.pos.z) / d * 2.55, q = lead && d > 2.75 && N.go(H, x, z, .3, 1.6); if (q) return [min(q[0], 3.8), q[1]]; if (d > 3.2) return N.face(H, o.pos.x, o.pos.z); A.p = 1; A.u = 0; }
      const was = A.u; A.u += dt; L.sniff = 1; L.lowW = .35; if (lead && was < 2.2 && A.u >= 2.2) { this.voice(.8, H); H.motion.do('stamp'); if (H.pos.distanceTo(c.me()) < 26) this.once('re' + H.id, this.both('NAME and OTHER, nose to nose. As if it had been years.', H, o), H, 3600); }
      if (lead ? A.u > 4.6 : A.u > 1 && o.act?.n !== 'meet') { this.done(H); if (lead && two && o.act?.n === 'meet' && !H.pen === !o.pen && !H.saddle && !o.saddle) { const side = R() < .5 ? -1 : 1; this.done(o); c.life.give(H, { k: 'groom', o, side, T: 16, a: 1 }); c.life.give(o, { k: 'groom', o: H, side, T: 16, a: 0 }); } return [0, null]; } return N.face(H, o.pos.x, o.pos.z);
    }; this.own(H, 'meet', f(P, 1)); if (two) this.own(P, 'meet', f(H, 0));
  }
  /** every few minutes the oldest mare has seen enough of this place. She goes, and the others go too, one behind the other */
  wander(dt) {
    if ((this.walkT -= dt) > 0) return; this.walkT = rr(150, 260); const s = this.s, c = this.c, N = s.nature, w = c.weather, Q = this.leader(), me = c.me(); if (!Q || w.night > .4 || w.rain > .5 || !N.free(Q) || Q.pen || Q.speed > .5 || Q.pos.distanceTo(me) > 85 || this.wanted(Q) || this.foalOf(Q)?.age < 1) return; const L = this.herd.filter(o => o !== Q && o.tame && (o.age ?? 3) >= 2 && !o.pen && N.free(o) && o.pos.distanceTo(Q.pos) < 24).sort((a, b) => a.pos.distanceTo(Q.pos) - b.pos.distanceTo(Q.pos)); if (!L.length) return;
    if (!Q.base || hypot(Q.base.x - Q.pos.x, Q.base.z - Q.pos.z) > 40) Q.base = { x: Q.pos.x, z: Q.pos.z }; let p = null; for (let i = 0; i < 24 && !p; i++) { const a = R() * 6.28, r = rr(13, 21), x = Q.pos.x + sin(a) * r, z = Q.pos.z + cos(a) * r; if (hypot(x - Q.base.x, z - Q.base.z) < 26 && offshore(x, z) < -10 && fresh(x, z) > 3 && grassAt(x, z) > .35 && abs(height(x, z) - Q.pos.y) < 2.5 && !s.stable.over(x, z, 3) && !s.ring.over(x, z, 2) && !s.ranch.pen({ x, z }) && !s.builds.some(b => hypot(b.x - x, b.z - z) < 5)) p = { x, z }; } if (!p) { Q.base = null; return; }
    this.own(Q, 'lead', (H, A) => { if (A.t < 1.6) { H.motion.life.alertW = 1; if (!A.p) { A.p = 1; if (H.pos.distanceTo(me) < 20) c.sound.snort(); } return N.face(H, p.x, p.z); } H.motion.life.alertW = 0; const q = A.t < 40 && !(H.comeT > 0) && this.walk(H, p.x, p.z, 1, 1.35); if (q) return q; this.done(H); H.spot = null; return [0, null]; });
    L.forEach((o, i) => { const F = i ? L[i - 1] : Q; this.own(o, 'file', (H, A) => { if (A.t < 2.4 + i * 1.2) return [0, null]; const [x, z] = at(F, i % 2 ? .5 : -.5, -2.7), q = A.t < 48 && !(H.comeT > 0) && this.walk(H, x, z, .8, 1.55); if (q && (F.act?.fam || F.speed > .1 || hypot(x - H.pos.x, z - H.pos.z) > 3)) return q; this.done(H); H.spot = null; return [0, null]; }); });
    if (Q.pos.distanceTo(me) < 42) { const first = !s.flags.leadmare; s.flags.leadmare = 1; s.hbook.write(Q, 'Goes first. The others follow.', 1); if (first) this.late.push(['NAME goes, and the others go. Nobody discussed it.'.replace('NAME', Q.name), 5]); }
  }
  // ---- saving ----
  data() { const m = [], f = []; for (const H of this.herd) { if (H.exp) { const e = H.exp; m.push([H.id, e.n, e.f, e.sex, e.g, e.tr, e.ch, e.k, e.d]); } if (H.fo && H.age < 3) f.push([H.id, +H.fo.im.toFixed(2), H.fo.nm, H.fo.d, H.fo.first || 0]); } return { m, f, b: this.bed && !this.bed.old ? [+this.bed.x.toFixed(2), +this.bed.z.toFixed(2)] : 0 }; }
  load(d) {
    if (!d) return; const of = id => this.herd.find(h => h.id === id); for (const [id, n, f, sex, g, tr, ch, k, day] of d.m || []) { const H = of(id); if (H && g) H.exp = { n: n | 0, f, sex: sex === 'm' ? 'm' : 'f', g, tr, ch, k: +k || 0, d: day | 0 }; } for (const [id, im, nm, day, first] of d.f || []) { const H = of(id); if (H) H.fo = { im: clamp(+im || 0, 0, 1), nm: nm ? 1 : 0, d: day | 0, first }; } if (d.b && Number.isFinite(d.b[0] + d.b[1])) this.lay(d.b[0], d.b[1]);
  }
}
const sign_ = x => x < 0 ? -1 : 1;
