// Groundwork: what a horse learns with her standing beside it. To look at what it is afraid of, to stand tied, and that a saddle is only a saddle.
// Pressure makes all of it worse. Waiting, a hand on the neck and going away again at the right moment make it better, for good.
import * as THREE from 'three';
import { fresh } from './island.js';
import { level } from './bond.js';
import { skill } from './school.js';
import { FEAR, nature, he, him, his } from './nature.js';
const { sin, cos, min, max, abs, hypot, atan2, PI } = Math, R_ = Math.random, wrap = a => atan2(sin(a), cos(a));
/** how near it dares to go at first, then the second, third and last time */
const RING = { crab: [6.5, 5, 3.9, 3], bird: [8, 6.3, 5, 3.9], goat: [6.2, 4.9, 3.9, 3.1], tent: [8.4, 6.7, 5.3, 4.2], fire: [7.6, 6, 4.8, 3.7], puddle: [6.4, 5, 3.9, 3] }, NOSE = { crab: 2.1, bird: 2.3, goat: 2.3, tent: 3.1, fire: 2.7, puddle: 1.9 };
const GONE = {
  crab: 'Nose to claw, for a long moment. The crab blinked first. So much for crabs.', bird: 'The gull has an opinion about NAME. NAME has one about gulls now. It’s “so what”.', goat: 'They breathed at each other for a while. It’s only a goat, says NAME.',
  tent: 'NAME pushed it. It flapped. NAME pushed it again, on purpose.', fire: 'NAME sneezed at the sparks. The sparks went out. That’s settled, then.', puddle: 'One hoof. Splash. NAME looked at me, and did it again.',
};
/** what this horse has been through on the ground: f the fear, s the saddle, t standing tied, h giving a hoof */
export const lessons = H => H.gr ??= { f: 0, s: 0, t: 0, h: 0 };
/** a horse from an older save has done some of this without anybody writing it down */
export const oldHand = (d, bond) => { const g = d.gr; if (Array.isArray(g)) return { f: +g[0] || 0, s: +g[1] || 0, t: +g[2] || 0, h: +g[3] || 0 }; const w = Array.isArray(d.tk) ? d.tk[2] : d.tk; return { f: 0, s: d.tame && (w || bond >= 34) ? 2 : 0, t: d.tame && bond >= 34 ? .6 : 0, h: d.tame && bond >= 80 ? .6 : 0 }; };
export class Ground {
  constructor(s) { this.s = s; this.c = s.c; this.f = null; this.cool = 0; this.hop = null; this.look = 0; }
  fill(t, H) { return t.replace(/NAME/g, H.name).replace(/\bHIM\b/g, him(H)).replace(/\bHIS\b/g, his(H)).replace(/\bHE\b/g, he(H)); }
  say(t, H, ms = 3400) { this.c.toast(this.fill(t, H), ms); }
  /** for the horse page */
  lines(H) { const g = lessons(H), L = []; if (g.t >= 1) L.push('stands tied like furniture'); if (g.h >= 1) L.push('gives all four hooves'); if (g.s === 1) L.push('is not sure about the saddle yet'); return L.length ? [['Manners', L.join(', ').replace(/^./, c => c.toUpperCase()) + '.']] : []; }
  fear(H, kn) { const g = lessons(H), n = FEAR[nature(H).fear][0], N = n.replace(/^./, c => c.toUpperCase()); return !kn.fear ? `Nothing, says ${H.name}.` : g.f >= 1 ? `${N}, once. Not any more.` : g.f > .3 ? `${N}. A little less every time we look at one together.` : `${N}. We don’t talk about it.`; }
  // ---- the thing it is afraid of ----
  /** the nearest one within r of this horse, or nothing */
  near(H, r, x = H.pos.x, z = H.pos.z) {
    const c = this.c, f = nature(H).fear; let b = null, m = r; const T = (p, o) => { const d = hypot(p.x - x, p.z - z); if (d < m) { m = d; b = { x: p.x, z: p.z, o, d }; } };
    if (f === 'crab') { for (const o of c.wild.crabs) if (!o.off && !(o.dig > .5)) T(o.p, o); } else if (f === 'bird') { for (const o of c.animals().gulls) if (o.stand && !o.up) T(o.p, o); } else if (f === 'goat') { for (const o of c.animals().goats) if (!o.dead) T(o.pos, o); }
    else if (f === 'tent' || f === 'fire') { for (const o of this.s.builds) if (o.id === f && (f === 'tent' || o.fuel > 0)) T(o, o); }
    else { const d = fresh(x, z); if (d < r && d > -.5) { const e = .4, gx = fresh(x + e, z) - fresh(x - e, z), gz = fresh(x, z + e) - fresh(x, z - e), l = hypot(gx, gz); if (l > .05) b = { x: x - gx / l * (d + .5), z: z - gz / l * (d + .5), o: null, d: d + .5 }; } } return b;
  }
  /** 0..1: how little it minds by now */
  steady(H) { return min(1, lessons(H).f * .75 + skill(H, 'nerve') * .5); }
  start(H, q) {
    const g = lessons(H), i = min(3, Math.floor(g.f * 4 + .02)), k = nature(H).fear, first = !H.kn?.fear; this.f = { H, q, k, i, p: 'look', t: 0, calm: 0, pull: 0, need: max(1.6, 3.8 - level(H) * .35 - skill(H, 'nerve') * 1.2 - (this.again === H.id + '|' + i ? 1.2 : 0)) }; this.again = H.id + '|' + i; this.f.full = H.eyed?.[0] === this.s.diary.page.n && H.eyed[1] > 1; H.eye = atan2(q.x - H.pos.x, q.z - H.pos.z); H.balk = 2; H.step = 0; H.motion.life.alertW = 1; this.c.sound.snort(); this.s.nature.show(H, '!', 1.4); this.s.nature.learn(H, 'fear'); if (!g.f) this.s.hbook.write(H, `Would not go another step. ${FEAR[k][1]}`);
    if (first || !this.s.flags.looked) { this.s.flag('looked'); this.say(`${FEAR[k][1]} NAME has grown roots. I stand still and let HIM look.`, H, 4200); } else this.say(i ? ['', 'A bit closer than last time. That’s far enough, says NAME.', 'Closer again. NAME is one big ear.', 'So close. NAME is holding HIS breath, and so am I.'][i] : `${FEAR[k][1]} We’ll look at it from here.`, H);
  }
  stop(cool = 6) { const f = this.f; if (!f) return; const H = f.H, L = H.motion.life; H.balk = 0; H.step = 0; L.at = null; L.alertW = 0; L.lowW = 0; L.lickW = 0; this.f = null; this.cool = cool; }
  gone() {
    const { H, k } = this.f, s = this.s; lessons(H).f = 1; this.stop(3); s.school.braved(H, .25); s.hearts(H); this.c.sound.tada(false); s.bond.add(H, 12, 'fear'); H.happy = max(H.happy || 0, 60); s.log('fear', H.name); s.deeds.hit('fear'); s.hbook.write(H, `Went up to it and put HIS nose on it. Not afraid of ${FEAR[k][0]} any more.`); this.say(GONE[k], H, 5200); s.dirty = true; s.save();
  }
  lesson(dt) {
    const f = this.f, s = this.s, c = this.c, H = f.H, l = H.lead, M = c.rider, L = H.motion.life, me = c.me(); if (!l || l.tie || c.mode() !== 'walk' || !H.tame || s.ring.on) return this.stop(4); f.t += dt; const n = this.near(H, 11); if (n && f.p === 'look' && (n.o === f.q.o || hypot(n.x - f.q.x, n.z - f.q.z) < 2)) { f.q.x = n.x; f.q.z = n.z; }
    const q = f.q, d = hypot(q.x - H.pos.x, q.z - H.pos.z), mine = hypot(q.x - me.x, q.z - me.z), y = atan2(q.x - H.pos.x, q.z - H.pos.z), petted = s.petting?.A === H; H.eye = y;
    if (f.p === 'look') {
      L.at = q; const away = mine > d + 1.1; if (away && M.speed > .5) return this.stop(2.5); // she has had enough before the horse has
      if (!petted && M.speed > .3 && (l.gap || 0) > 1.9) { f.pull += dt; f.calm = max(0, f.calm - dt * 1.5); if (f.pull > .6) { H.bk = .75; if (!f.told) { f.told = 1; c.sound.snort(); H.motion.do('no'); this.say('The harder I pull, the bigger it gets.', H, 2800); } } if (f.pull > 1.5) f.pull = -.8; } else { f.pull = min(0, f.pull + dt); f.calm += dt * (petted ? 2.4 : M.speed < .3 ? 1 : .25); }
      L.alertW = f.calm > f.need * .7 ? 0 : 1; if (f.calm < f.need) return; L.alertW = 0; if (f.full) { this.say('That’s enough looking for one day, says NAME. Tomorrow, from closer.', H, 3400); return this.stop(50); } L.lickW = 1; L.lowW = .5; c.sound.breath?.(.12, .7); if (f.i === 3) { f.p = 'nose'; f.t = 0; return; }
      const g = lessons(H); H.eyed = [s.diary.page.n, (H.eyed?.[0] === s.diary.page.n ? H.eyed[1] : 0) + 1]; g.f = min(.99, g.f + .16); s.school.braved(H, .03); f.p = 'ok'; f.t = 0; f.d = d; H.balk = 0; s.bond.add(H, 1, 'look', 20); s.hbook.write(H, [`Looked at ${FEAR[f.k][0]} from far away, and breathed out.`, `Looked at ${FEAR[f.k][0]} again, from a bit closer.`, `Looked at ${FEAR[f.k][0]} from close up. Shook, but stayed.`][f.i]); this.say(['There. A long breath, and NAME licks HIS lips. Now away again, while it’s still HIS idea.', 'The ears come down. Good. Away again.', 'NAME sighs all the way down to the knees. Enough. Away.'][f.i], H, 4200);
    } else if (f.p === 'ok') {
      if (f.t > 2.2) { L.at = null; L.lickW = 0; L.lowW = 0; } H.balk = mine > d + .5 || f.t > 9 ? 0 : 2; f.d = min(f.d, d); if (d > f.d + 2.0) { const g = lessons(H); g.f = max(g.f, (f.i + 1) / 4); c.sound.chime(.08); s.nature.show(H, 'heart', 1.6); s.bond.add(H, 2, 'back', 20); if (!s.flags.retreat) { s.flag('retreat'); this.say('NAME looks back over a shoulder. It’s curious now. Once more?', H, 3600); } return this.stop(.8); } if (f.t > 18 || mine < .8) this.stop(2);
    } else { // the last few steps are its own
      L.at = null; if (d > NOSE[f.k] + (H.size - 1) && f.t < 7) { H.step = .75; L.lowW = 0; return; } H.step = 0; f.n = (f.n || 0) + dt; L.lowW = f.k === 'tent' || f.k === 'goat' ? .4 : 1; if (!f.a && f.n > .8) { f.a = 1; H.motion.do(f.k === 'puddle' ? 'paw' : 'nudge', f.k === 'puddle' ? { len: 2.6 } : {}); c.sound.snort(); if (f.k === 'crab' && q.o) q.o.t = 0; } if (f.k === 'puddle' && f.n > 1.4 && (f.w = (f.w || 0) - dt) < 0) { f.w = .5; const x = H.pos.x + sin(H.yaw) * 1.0, z = H.pos.z + cos(H.yaw) * 1.0; c.fx.splash(x, c.surface(x, z).water, z, (this.v ??= new THREE.Vector3()).set(sin(H.yaw), 0, cos(H.yaw)), 1.4, .7); c.sound.burst(1100, .2, .14, 'bandpass', .7, 500); } if (f.n > 3.2) this.gone();
    }
  }
  /** on the way somewhere with a horse on the rope, and there it is */
  watch(dt) {
    if ((this.look -= dt) > 0) return; this.look = .25; const s = this.s, c = this.c, me = c.me(); if (c.mode() !== 'walk' || s.ring.on || s.rest || s.panel || s.open) return;
    for (const l of s.leads.active) { const H = l.A; if (!H.neck || !H.tame || H.balk || lessons(H).f >= 1 || H.speed < .3) continue; const k = nature(H).fear, r = RING[k][min(3, Math.floor(lessons(H).f * 4 + .02))], q = this.near(H, r); if (!q || k === 'goat' && q.o?.lead) continue; const a = abs(wrap(atan2(q.x - H.pos.x, q.z - H.pos.z) - H.yaw)); if (a > 1.0 || hypot(q.x - me.x, q.z - me.z) > q.d + .6) continue; return this.start(H, q); }
  }
  // ---- standing tied ----
  tied(dt) {
    const s = this.s, c = this.c, me = c.me(); for (const l of [...s.leads.list]) {
      const H = l.A; if (!l.tie || !H.neck || !H.tame) continue; const g = lessons(H); if (g.t >= 1) continue; if (!l.tt && g.t < .3) s.hbook.once('tiehint', 'NAME has never stood tied. I’ll stay close for a while. Then a bit less close.', H, 4200, 2200); const d = hypot(H.pos.x - me.x, H.pos.z - me.z), was = g.t; l.tt = (l.tt || 0) + dt; l.far = d > 16 ? (l.far || 0) + dt : 0; g.t = min(1, g.t + dt / (d > 16 ? 95 : 150)); // it learns more while she is out of sight
      if (g.t < .75 && (l.fid = (l.fid ?? 3 + R_() * 4) - dt) < 0) { l.fid = (6 + R_() * 9) * (.6 + g.t); if (R_() < .55) H.motion.do(R_() < .5 ? 'paw' : 'no'); else l.sw = [1.1, R_() < .5 ? 1 : -1]; if (d > 12 && g.t < .4 && d < 80) c.sound.whinny(.3); } if (l.sw && (l.sw[0] -= dt) > 0) H.sl = .42 * l.sw[1]; else l.sw = null;
      if (g.t < .3 && l.far > 40 && !s.rest) { l.far = 0; s.leads.free(l, true); g.t = min(1, g.t + .1); if (d < 90) this.say('That was my knot. NAME has gone for a walk with the rope.', H, 3600); continue; }
      if (was < 1 && g.t >= 1) { s.bond.add(H, 4, 'tied'); s.hbook.write(H, 'Stands tied now, and sleeps on three legs.'); H.motion.do('yawn'); if (d < 30) this.say('NAME stands at the post like furniture. One hind foot is asleep.', H, 3600); }
    }
  }
  // ---- the first saddle ----
  /** the girth goes round a belly that has never had one */
  saddled(H) {
    const g = lessons(H), s = this.s; if (g.s) return false; g.s = 1; H.dist = 0; s.hbook.write(H, 'The first saddle. Four hops and a long look at it.'); if (H.ridden) return true; s.nature.give(H, { k: 'own', T: 11, f: (H, A, dt) => {
      const c = this.c; if (!A.p) { A.p = 1; H.motion.do('flank', { len: 1.8 }); this.say('What is THAT, says NAME, looking round at it.', H, 3000); A.y = H.yaw; A.n = 0; } if (A.t < 2.1) return [0, null]; if (A.t < 5.4) { if ((A.h = (A.h ?? 0) - dt) < 0 && A.n < 4) { A.h = .78; A.n++; H.air = true; H.vy = 1.7 + R_() * .5; H.buckS = R_() < .5 ? 1 : -1; A.b = .5; c.sound.thud(); if (A.n === 1) c.sound.snort(); } H.buck = A.b > 0 ? sin(min(1, (A.b -= dt) / .5) * PI) * .6 : 0; return [1.6, H.yaw + .9]; }
      H.buck = 0; if (A.p === 1) { A.p = 2; H.motion.do('shake'); } if (A.t > 8 && A.p === 2) { A.p = 3; this.say('It’s still there. I’ll lead HIM round with it for a while before I get up.', H, 4000); } return A.t > 8.6 ? (this.s.nature.end(H), [0, null]) : [0, null];
    } }); return true;
  }
  /** a saddle it has walked about with for a bit is only a saddle. One it has not is a surprise at the first trot */
  back(dt) {
    const c = this.c, s = this.s, H = c.ridden(); for (const l of s.leads.active) { const K = l.A; if (!K.neck || !K.saddle || K.gr?.s !== 1) continue; K.dist = (K.dist || 0) + K.speed * dt; if (K.dist > 24) { K.gr.s = 2; s.bond.add(K, 3, 'saddle'); K.motion.do('nod'); s.hbook.write(K, 'Walked about with the saddle until it was only a saddle.'); this.say('NAME has forgotten that HE is wearing it. Now I can get up.', K, 3600); } }
    const h = this.hop; if (h) { if (h.H !== H) { h.H.buck = 0; this.hop = null; return; } h.t += dt; h.b -= dt; if (h.b < -.12 && h.n < 3 && !H.air) { h.n++; h.b = .5; H.air = true; H.vy = 2.0; H.buckS = h.n % 2 ? 1 : -1; c.sound.thud(); c.jolt(.32); c.input.rumble(.5, 120); if (h.n === 1) c.sound.snort(); } H.buck = h.b > 0 ? sin(h.b / .5 * PI) * .7 : 0; if (h.t > 2.8) { H.buck = 0; this.hop = null; H.gr.s = 2; s.hbook.write(H, 'I got on at once. Three hops. We are both fine.'); this.say('Three hops, and I’m still here. It’s only a saddle, NAME.', H, 3400); } return; }
    if (H?.tame && H.saddle && H.gr?.s === 1 && H.speed > 2.4 && !H.air && !(H.swim > .1) && !c.combo()) this.hop = { H, t: 0, n: 0, b: -1 };
  }
  update(dt) { this.cool = max(0, this.cool - dt); if (this.f) this.lesson(dt); else if (!this.cool) this.watch(dt); this.tied(dt); this.back(dt); }
}
