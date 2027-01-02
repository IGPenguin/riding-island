// On a cool evening the warmest place on the island is the back of a horse. A cat that knows both of them goes up there and sleeps, and the horse holds very still.
import * as THREE from 'three';
import { level } from './bond.js';
const { hypot, random, max } = Math, rr = (a, b) => a + random() * (b - a), V = THREE.Vector3;
/** just behind the withers, metres on the horse as it was modelled */
const BACK = [0, 1.605, -.14];
export class CatBack {
  constructor(s) { this.s = s; this.tk = 5; this.on = null; this.m = new THREE.Matrix4(); this.v = new V(); }
  get cool() { const w = this.s.c.weather; return w.rain < .1 && (w.tod > .66 || w.night > .35); }
  spot(H, p) { const q = this.v.set(...BACK).applyMatrix4(H.backMatrix(this.m)); p.x = q.x; p.y = q.y; p.z = q.z; return p; }
  fit(H) { const s = this.s; return s.nature.free(H) && (H.age ?? 3) >= 3 && level(H) > 1 && !H.tk?.s && !(H.motion.life.lie > .02) && !H.motion.life.lieW && H.speed < .2 && !(H.nerve > .2); }
  start(D, H) {
    const s = this.s, p = this.spot(H, { r: .05 }); D.hb = s.diary.page.n; D.nap = 0; D.do = {}; D.hunt = null; D.then = null; D.wt = 0; D.goal = { x: p.x, y: p.y, z: p.z, v: 1, perch: p }; D.gT = 25;
    const A = s.nature.give(H, { k: 'own', T: 420, far: 1, f: (h, a) => { const L = h.motion.life; L.soft = max(L.soft || 0, .8); L.nap = a.t > 25 ? .7 : 0; return [0, null]; } }); this.on = { D, H, A, p, t: 0, T: rr(120, 260), up: 0 };
  }
  stop() { const o = this.on; if (!o) return; this.on = null; const s = this.s; if (o.D.goal?.perch === o.p) o.D.goal = null; if (o.D.on === o.p) s.cats.down(o.D, o.H.speed > .3); if (o.H.act === o.A) s.nature.end(o.H); }
  /** before the cats move, so that it sits where the back is now */
  update(dt) {
    const s = this.s, c = s.c, o = this.on; if (o) {
      const { D, H, p } = o; o.t += dt; this.spot(H, p); if (H.act !== o.A || H.speed > .3 || D.ride || D.flee > 0 || !s.cats.L.includes(D)) return this.stop();
      if (D.on === p) { if (!o.up) { o.up = 1; o.t = 0; const me = c.me(); if (!s.flags.catback && hypot(me.x - p.x, me.z - p.z) < 30 && c.playing() && !s.panel) { s.flag('catback'); c.toast(`${D.name} has found the warmest place on the island. ${H.name} isn’t moving an ear.`, 4400); s.hbook.write(H, `${D.name} slept on HIS back, and HE stood like a table.`); } } D.pos.set(p.x, p.y, p.z); D.st = 'idle'; D.then = null; D.goal = null; D.do = o.t < 2.5 ? { knead: 1 } : { curl: 1 }; D.nap = o.t < 2.5 ? 0 : 1; D.wt = 3; H.happy = max(H.happy || 0, 20); if (o.t > o.T || !this.cool) this.stop(); } else if (!D.jp && !D.goal || o.t > 30) this.stop(); return;
    }
    if ((this.tk -= dt) > 0) return; this.tk = 6; if (!this.cool || !c.playing() || s.rest || s.dogs.raid || random() > .35) return; const me = c.me(), day = s.diary.page.n;
    for (const D of s.cats.mine) { if (D.age < 2 || D.hb === day || D.st !== 'idle' || D.on || D.jp || D.ride || D.hunt || D.flee > 0 || !(D.love > 1) || D.pos.distanceTo(me) > 45) continue; const H = c.herd().filter(h => h.pos.distanceTo(D.pos) < 14 && this.fit(h)).sort((a, b) => a.pos.distanceTo(D.pos) - b.pos.distanceTo(D.pos))[0]; if (H) return this.start(D, H); }
  }
}
