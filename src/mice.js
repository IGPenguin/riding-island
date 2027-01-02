// Mice. Sooner or later they find a garden, sit down in it and eat with both hands, and are gone in one dash when somebody comes. They never eat a plant up,
// they only cost time. A cat of hers sees to that: she does not always get one, but they remember it.
import { topple } from './topple.js';
import * as THREE from 'three';
import { height, offshore, fresh } from './island.js';
import { Herd1 } from './wildlife.js';
import { mouse, MOUSE } from './smalls.js';
const V = THREE.Vector3, { min, max, hypot, atan2, sin, cos, exp } = Math, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), wrap = a => atan2(sin(a), cos(a)), pick = l => l[(rnd() * l.length) | 0];
/** first day; at once, at most; one visit in so many seconds by day and at dusk or night; how much of a cat's presence is enough to stay away; seconds they remember a cat */
export const FROM = 4, MANY = 3, VISIT = [150, 45], WARY = .4, SCARED = 240;
/** what one of them eats in a second, and how small a plant can get by that */
export const BITE = .0022, LEFT = .30;
/** how often a cat gets one: any cat, and what a ship's cat has on top */
export const CATCH = [.42, .28];
const EAT = ['carrot', 'corn', 'banana', 'tomato', 'berry', 'blueberry', 'flower'], WHAT = { carrot: 'carrots', corn: 'corn', banana: 'bananas', tomato: 'tomatoes', berry: 'berries', blueberry: 'berries', flower: 'flowers' };
export class Mice {
  constructor(s) { this.s = s; this.L = []; this.t = 5; this.fear = 0; this.news = null; this.p = new V(); }
  get c() { return this.s.c; }
  build() { this.M = new Herd1(mouse(), MANY + 1, MOUSE, { mat: { roughness: .85 } }); this.s.group.add(this.M.mesh); }
  /** beds worth a visit, near a place */
  beds(p, r) { return [...this.s.farm.P, ...this.s.yards.of('henfeeder').map(b => b.bed ??= { x: b.x, z: b.z, k: 'corn', get g() { return b.n > 2 ? 1 : 0; }, set g(v) { b.n = Math.max(0, b.n - (1 - v) * 3); } })].filter(b => EAT.includes(b.k) && b.g > LEFT + .12 && hypot(b.x - p.x, b.z - p.z) < r); }
  /** the cat of hers that lives nearest to a place, if one is close and old enough to care */
  cat(p, r = 30) { return this.s.cats.mine.filter(D => D.age > 1 && hypot(D.pos.x - p.x, D.pos.z - p.z) < r).sort((a, b) => a.pos.distanceTo(p) - b.pos.distanceTo(p))[0]; }
  free(x, z) { return offshore(x, z) < -5 && fresh(x, z) > .5 && !this.c.solids.some(o => o.r > 0 && hypot(o.x - x, o.z - z) < o.r + .05); }
  come(b) {
    const me = this.c.me(); for (let i = 0; i < 14; i++) { const a = rr(0, 6.28), r = rr(6, 10), x = b.x + cos(a) * r, z = b.z + sin(a) * r; if (hypot(x - me.x, z - me.z) < 7 || !this.free(x, z)) continue; const q = rr(0, 6.28); const m = { p: new V(x, height(x, z), z), bed: b, gx: b.x + cos(q) * .70, gz: b.z + sin(q) * .70, st: 'come', yaw: atan2(b.x - x, b.z - z), v: 0, ph: rnd(), up: 0, nib: 0, t: 0, go: rr(.2, .8), stay: rr(28, 60), s: rr(1.45, 1.75), mouse: 1, off: rr(-.3, .3) }; this.L.push(m); return m; }
  }
  /** away it goes, and is not seen again for a while */
  run(m, x, z) { if (m.st === 'run' || m.st === 'dead') return; m.st = 'run'; m.t = 0; m.dir = atan2(m.p.x - x, m.p.z - z) + rr(-.5, .5); const [v] = this.s.dogs.ear(m.p); if (v > .75) this.c.sound.burst(4200, .05, .035 * v, 'bandpass', 14, 5200); }
  /** a cat has jumped at it. True: she has it */
  caught(D, m) {
    const s = this.s, c = this.c, near = D.pos.distanceTo(c.me()) < 16; for (const q of this.L) if (q !== m) this.run(q, D.pos.x, D.pos.z); this.fear = SCARED; if (rnd() > CATCH[0] + CATCH[1] * s.knack.cat(D, 0)) { this.run(m, D.pos.x, D.pos.z); if (near) s.cats.once('mousemiss', `${D.name} missed, and is now very interested in a leaf.`, 3400); return false; }
    m.st = 'dead'; m.t = 0; m.D = D; m.p.set(D.pos.x + sin(D.yaw) * .30 * D.size, D.pos.y + .012, D.pos.z + cos(D.yaw) * .30 * D.size); m.yaw = D.yaw + 1.4; D.fed = min(1, D.fed + .25); D.wt = 6.5; D.love++; s.dirty = true; s.deeds.hit('mouser'); s.log('mouse', D.name); if (near) s.cats.once('mousecat', `${D.name} has a mouse. I look at the sea for a moment.`, 3600, 700); return true;
  }
  update(dt, t) {
    const s = this.s, c = this.c, M = this.M; if (!M) return; if (!this.L.length && (this.t -= dt) > 0) { if (M.mesh.visible) { M.begin(); M.end(); } return; }
    const me = c.me(), on = c.playing() && !s.rest, w = c.weather, sp = c.mode() === 'walk' ? c.rider.speed : Math.abs(c.horse()?.speed || 0); this.fear -= dt;
    if ((this.k = (this.k || 0) - dt) < 0) { this.k = 1; this.t = 1; if (on && s.diary.page.n >= FROM && this.L.length < MANY && !(this.fear > 0) && w.rain < .4) { const B = this.beds(me, 45); if (B.length) { const b = pick(B), dusk = w.night > .15, k = (dusk ? VISIT[1] : VISIT[0]) / (this.cat(b) ? WARY : 1); if (rnd() < (this.L.length ? 3 : 1) / k) this.come(b); } } }
    M.begin(); for (let i = this.L.length - 1; i >= 0; i--) {
      const m = this.L[i], p = m.p, d = hypot(p.x - me.x, p.z - me.z); m.t += dt; if (d > 60 || !on && m.st !== 'dead') { this.L.splice(i, 1); continue; }
      if (m.st === 'shot') { m.dead = (m.dead || 0) + dt; if (m.dead > 120 || d > 55) { this.L.splice(i, 1); continue; } if (!m.looted) { const gy = height(p.x, p.z) + .012; if (m.rv) { m.rv.vy -= 14 * dt; p.x += m.rv.vx * dt; p.y += m.rv.vy * dt; p.z += m.rv.vz * dt; if (p.y <= gy) { p.y = gy; m.rv = null; } } const roll = topple(m, gy, dt, .3); M.put(p, m.yaw, m.s, 0, 0, 0, 0, 0, true, roll); } continue; }
      if (m.st === 'dead') { /* eaten, with great care */ const D = m.D; if (D.st !== 'idle' || m.t > 6.2) { this.L.splice(i, 1); continue; } D.do = { eat: 1 }; D.at = p; m.up = 0; m.v = 0; M.put(p, m.yaw, m.s * max(.2, 1 - max(0, m.t - 2.5) / 4.4), 0, 0, 0, 0, 0, false, 1.5); continue; }
      if (m.st !== 'run') { if (d < 1.5 + sp * 1.0) this.run(m, me.x, me.z); else for (const D of s.dogs.L) if (!D.root.visible) continue; else if (hypot(D.pos.x - p.x, D.pos.z - p.z) < 2.4) { this.run(m, D.pos.x, D.pos.z); break; } if (m.st !== 'run') for (const H of c.herd()) if (H.speed > .3 && Math.abs(H.pos.x - p.x) < 1.6 && Math.abs(H.pos.z - p.z) < 1.6) { this.run(m, H.pos.x, H.pos.z); break; } }
      let want = 0, dir = null; if (m.st === 'run') { want = 3.6; dir = m.dir + sin(m.t * 7) * .35; if (m.t > 2.6) { this.L.splice(i, 1); continue; } }
      else if (m.st === 'come') { const x = m.gx - p.x, z = m.gz - p.z, e = hypot(x, z); if (e < .06 || m.t > 40) { m.st = e < .5 ? 'eat' : 'run'; m.dir = m.yaw; m.t = 0; } else { if ((m.go -= dt) < -.9) m.go = rr(.15, 1.1); /* a dash, a look, a dash */ if (m.go < 0) { want = min(1.9, .3 + e * 2); dir = atan2(x, z) + m.off * min(1, e * .4) * sin(m.t * 3); } } }
      else { const b = m.bed; dir = Math.abs(wrap(atan2(b.x - p.x, b.z - p.z) - m.yaw)) > .2 ? atan2(b.x - p.x, b.z - p.z) : null; m.nib = (m.t + m.ph * 7) % 7 < 5.4 ? 1 : 0; if (m.nib && b.k) { const g = b.g; b.g = max(min(g, LEFT), g - BITE * dt); if ((g * 60 | 0) !== (b.g * 60 | 0)) s.farm.redraw = 1; } if (m.t > m.stay || !b.k || b.g <= LEFT) this.run(m, b.x, b.z); if (d < 8 && m.t > 1.2) this.seen(b); }
      const k = 1 - exp(-14 * dt); m.v += (want - m.v) * k; if (dir !== null) m.yaw += wrap(dir - m.yaw) * (1 - exp(-(m.st === 'eat' ? 5 : 16) * dt)); if (m.v > .02) { const x = p.x + sin(m.yaw) * m.v * dt, z = p.z + cos(m.yaw) * m.v * dt; if (m.st !== 'run' || this.free(x, z)) { p.x = x; p.z = z; } else m.dir += 1.4; } p.y = height(p.x, p.z) + .003; m.ph = (m.ph + m.v * dt * 13) % 1;
      m.up += ((m.st === 'eat' ? 1 : m.st === 'come' && m.go > .25 ? .75 : 0) - m.up) * (1 - exp(-9 * dt)); if (d < 40) M.put(p, m.yaw, m.s, m.ph, min(1, m.v * .8), m.up, m.st === 'eat' ? m.nib : 0, 0, m.st !== 'eat');
    } M.end(); if (s.farm.redraw && (this.rd = (this.rd || 0) - dt) < 0) { this.rd = 1; s.farm.redraw = 0; s.farm.draw(); s.dirty = true; }
  }
  /** she sees one at it */
  seen(b) { const s = this.s; if (s.flags.mouse1) return; s.flag('mouse1'); this.c.toast(`Something small is eating my ${WHAT[b.k]}. With both hands.`, 3600); if (!s.cats.mine.length) setTimeout(() => this.c.playing() && this.c.toast('A cat would have a word with it.', 3000), 9000); }
  // ---- while she sleeps ----
  night() {
    this.L.length = 0; this.news = null; const s = this.s; if (s.diary.page.n < FROM) return; const B = this.beds(this.c.me(), 60); if (B.length < 2) return; const b = pick(B), D = this.cat(b, 45);
    if (D) { if (rnd() < .22) { D.fed = min(1, D.fed + .25); D.love++; this.news = `Half a mouse on my doorstep. ${D.name} looks at me, and at it. How kind.`; } } else if (rnd() < .30) { b.g = max(LEFT, b.g - .3); s.farm.draw(); this.news = s.cats.mine.length ? `Small teeth in the ${WHAT[b.k]}. The cats were busy elsewhere.` : `Small teeth in the ${WHAT[b.k]}. Mice. A cat would be nice.`; }
  }
  morning() { const n = this.news; this.news = null; if (n) setTimeout(() => this.c.playing() && this.c.toast(n, 4400), 11000); }
}
