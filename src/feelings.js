// What one can see of a horse from far off, if one knows where to look: the tail. And what follows from knowing each other: somebody waits at the fence when she
// has been away, somebody comes over when she goes to bed, all of them know about the storm before she does. Zebras have a voice of their own.
import { height } from './island.js';
import { isZebra } from './zebra.js';
import { nature } from './nature.js';
import { level } from './bond.js';
const { sin, cos, min, max, hypot, atan2, round, PI, random } = Math, rr = (a, b) => a + random() * (b - a), pick = l => l[random() * l.length | 0], WIND = ['south', 'southeast', 'east', 'northeast', 'north', 'northwest', 'west', 'southwest'];
/** metres and seconds that count as having been away; how near is home again */
const AWAY = 140, LONG = 210, HOME = 42;
export class Feelings {
  constructor(s) { this.s = s; this.tk = 0; this.off = 0; this.bark = rr(40, 90); this.sky = ''; this.bed = 0; this.was = 0; }
  get c() { return this.s.c; }
  /** -1: clamped down, 1: like a flag. And how often it switches */
  tail(H) {
    const L = H.motion.life, v = H.speed || 0, k = H.act?.k; let up = 0, sw = 0; if (H.flee > 0 || H.scare > 0 || H.bolt > 0) up = v > 4 && nature(H).c !== 'shy' ? .7 : -1; else if (H.nerve > .35 || H.huff > .5) up = -.8; else if (H.sour > .25 || H.pin > .25) { sw = 1; up = -.15; } else if (k === 'zoom' || k === 'tag' && v > 4 || H.greet || !H.ridden && v > 7) up = .9; else if ((L.alert || 0) > .45) up = .5; else if (H.ridden && v > 9 && H.happy > 0) up = .35; L.tlW = up; if (sw && L.swT > .5) { L.swT = rr(.15, .5); L.swA = rr(.9, 1.3); } return up;
  }
  say(t, ms = 3800) { this.c.toast(t, ms); }
  quiet() { const s = this.s, c = this.c; return c.playing() && !s.panel && !s.open && !s.rest && !(s.busy > 0) && !s.dogs.raid && !s.pirates?.raid && !c.combo(); }
  // ---- zebras ----
  call(H) {
    const c = this.c, me = c.me(), o = c.herd().find(q => q !== H && isZebra(q)), d = hypot(H.pos.x - me.x, H.pos.z - me.z), v = max(0, 1 - d / 130); if (v > .03) c.sound.zebra(v); H.motion.do?.('nod'); if (!o) return; const e = hypot(o.pos.x - me.x, o.pos.z - me.z), u = max(.10, 1 - e / 420);
    setTimeout(() => { if (!c.playing()) return; c.sound.zebra(u, 1.06); H.motion.life.at = { x: o.pos.x, y: o.pos.y + 1.4, z: o.pos.z }; setTimeout(() => { H.motion.life.at = null; }, 4000); if (!o.tame && v > .3 && !this.s.flags.zebracall && this.quiet()) { this.s.flag('zebracall'); this.say(`Something answered. From the ${WIND[round(atan2(o.pos.x - me.x, o.pos.z - me.z) / (PI / 4) + 8) % 8]}, and it had stripes, by the sound of it.`, 4400); } }, 1900);
  }
  // ---- she comes home ----
  home() { const { camp, ranch } = this.s.camp.places(); return ranch || camp || null; }
  best(p, r, f = () => true) { return this.c.herd().filter(H => H.tame && (H.age ?? 3) >= 1 && !H.ridden && !H.lead && hypot(H.pos.x - p.x, H.pos.z - p.z) < r && f(H)).sort((a, b) => level(b) - level(a) || (b.bond || 0) - (a.bond || 0))[0] || null; }
  back(h, me) {
    const s = this.s, c = this.c, H = this.best(h, 70, q => level(q) > 1 && (s.nature.free(q) || ['nap', 'camp', 'follow'].includes(q.act?.k))); this.off = 0; for (const D of s.dogs.mine) if (D.age > 0 && hypot(D.pos.x - h.x, D.pos.z - h.z) < 60 && D.pos.distanceTo(me) > 8 && !D.ride && !D.job) { D.st = 'come'; D.wt = 9; D.do = {}; D.happy = max(D.happy || 0, 90); s.dogs.woof(D, 2); }
    if (!H) return; s.nature.end(H); let n = 0; s.nature.give(H, { k: 'own', T: 26, far: 1, f: (q, A) => { const m = c.me(), d = hypot(m.x - q.pos.x, m.z - q.pos.z); q.motion.life.tlW = .8; if (!n && A.t > .4) { n = 1; c.sound.whinny(max(.25, 1 - d / 70)); s.nature.show(q, 'heart'); } const pen = q.pen && s.ranch.pen(m) !== q.pen, x = m.x + (q.pos.x - m.x) / (d || 1) * 2.4, z = m.z + (q.pos.z - m.z) / (d || 1) * 2.4; if (pen) { const ux = (m.x - q.pos.x) / (d || 1), uz = (m.z - q.pos.z) / (d || 1); return s.ranch.pen({ x: q.pos.x + ux * 2.2, z: q.pos.z + uz * 2.2 }) === q.pen ? [d > 20 ? 4.2 : 2.2, atan2(ux, uz)] : s.nature.face(q, m.x, m.z); } const w = s.nature.go(q, x, z, .8, 2.2); if (w) return w; if (!A.in) { A.in = 1; A.T = min(A.T, A.t + 7); c.sound.nicker(.9); q.motion.do('nod'); } return s.nature.face(q, m.x, m.z); } });
    if (this.told !== s.diary.page.n && this.quiet()) { this.told = s.diary.page.n; this.say(pick([`${H.name} heard me before I saw the roof.`, `${H.name} was waiting. ${H.sex === 'm' ? 'He' : 'She'} would deny it.`, `Somebody missed me. ${H.name}, in fact.`])); }
  }
  // ---- she goes to bed ----
  night(me) {
    const s = this.s, c = this.c, b = s.builds.find(b => ['bed', 'tent', 'shelter'].includes(b.id) && hypot(b.x - me.x, b.z - me.z) < 4.5); if (!b || !s.sleepy() || c.rider.speed > .3) { this.bed = 0; return; } if ((this.bed += .5) < 3 || this.nite === s.diary.page.n) return; this.nite = s.diary.page.n;
    const H = this.best(b, 45, q => level(q) > 2 && !q.pen && s.nature.free(q)), P = this.best(b, 45, q => level(q) > 2 && (q.pen || q.act?.k === 'stall')); if (!H) { if (P) { c.sound.nicker(.5); if (!s.flags.nightpen) { s.flag('nightpen'); this.say(`${P.name} says good night from over there.`); } } return; }
    const a = atan2(me.x - b.x, me.z - b.z) + rr(.9, 1.3) * (random() < .5 ? 1 : -1), x = b.x + sin(a) * 3.4, z = b.z + cos(a) * 3.4, lie = random() < .6; s.nature.give(H, { k: 'own', T: 150, far: 1, f: (q, A, dt) => { const L = q.motion.life, w = !A.in && s.nature.go(q, x, z, .6, 1.3); if (w && A.t < 50) return w; if (!A.in) { A.in = A.t; c.sound.nicker(.6); } L.soft = max(L.soft || 0, .8); if (lie && A.t - A.in > 4) s.nature.down(q); else if (A.t - A.in > 5) L.nap = 1; return [0, null]; } });
    if (!s.flags.goodnight) { s.flag('goodnight'); setTimeout(() => this.quiet() && this.say(`${H.name} comes over, as if ${H.sex === 'm' ? 'he' : 'she'} just happened to be passing.`), 5000); }
  }
  // ---- and the storm ----
  storm(me) {
    const s = this.s, c = this.c, w = c.weather, k = w.kind; if (k === this.sky) return; const was = this.sky; this.sky = k; if (!was || k !== 'storm' && k !== 'rain' || w.rain > .1 || w.cloud > .8) return; const L = c.herd().filter(H => H.tame && s.nature.free(H) && !H.pen && hypot(H.pos.x - me.x, H.pos.z - me.z) < 60), A = c.herd().filter(H => H.tame && !H.ridden && hypot(H.pos.x - me.x, H.pos.z - me.z) < 60); if (!A.length) return;
    const cx = L.reduce((a, H) => a + H.pos.x, 0) / (L.length || 1), cz = L.reduce((a, H) => a + H.pos.z, 0) / (L.length || 1); A.forEach(H => { const q = H.motion.life; q.alert = max(q.alert || 0, k === 'storm' ? 1 : .6); }); if (k === 'storm') L.slice(0, 6).forEach((H, i) => { const a = i * 1.05, x = cx + sin(a) * 2.6, z = cz + cos(a) * 2.6; s.nature.give(H, { k: 'own', T: rr(40, 60), far: 1, f: (q, A) => { const e = q.motion.life; e.alert = max(e.alert || 0, .7); if (A.t < i * .8) return [0, null]; const g = !A.in && s.nature.go(q, x, z, .7, 2); if (g && A.t < 25) return g; A.in = 1; e.at = { x: q.pos.x + sin(A.t * .3 + i) * 9, y: height(q.pos.x, q.pos.z) + 5, z: q.pos.z + cos(A.t * .3 + i) * 9 }; if (A.t > A.T - 1) e.at = null; return [0, null]; } }); });
    if (this.quiet() && this.rainy !== s.diary.page.n) { this.rainy = s.diary.page.n; setTimeout(() => this.quiet() && this.say(k === 'storm' ? pick(['Noses up, all of them, and nothing in the sky yet. I believe them.', 'They stand close together and sniff. Something big is coming.']) : pick(['They smell rain. I smell horse.', 'Noses up. Rain before long, then.'])), 2200); }
  }
  update(dt) {
    if ((this.tk -= dt) > 0) return; const e = .5 - this.tk; this.tk = .5; const s = this.s, c = this.c, me = c.me(), W = c.herd(); for (const H of W) if (hypot(H.pos.x - me.x, H.pos.z - me.z) < 90) this.tail(H); if (!c.playing() || s.rest) return;
    if ((this.bark -= e) < 0) { this.bark = rr(80, 170); const Z = W.filter(H => isZebra(H) && !(H.lie > 0) && hypot(H.pos.x - me.x, H.pos.z - me.z) < 130); if (Z.length && c.weather.night < .7) this.call(pick(Z)); }
    { const h = this.home(), d = h ? hypot(h.x - me.x, h.z - me.z) : 0; if (h && d > AWAY) this.off += e; else if (h && d < HOME && this.off > LONG) { if (this.quiet()) this.back(h, me); } else if (d < AWAY * .6 && this.off < LONG) this.off = 0; }
    this.storm(me); if (c.mode() === 'walk' && this.quiet()) this.night(me);
  }
}
