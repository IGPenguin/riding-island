// The goat herds, and the birds that go with the island (flocks.js): gulls, parrots, sanderlings.
import * as THREE from 'three';
import { Goat } from './goat.js';
import { Gulls, Parrots, Sanderlings } from './flocks.js';
import { shoreR } from './island.js';
import { worn } from './bandana.js';
const V = THREE.Vector3, rnd = Math.random;
/** where something lies that vultures would like to know about */
export const carrion = { p: new V(), on: 0 };
export class Animals {
  constructor(crowns) {
    this.group = new THREE.Group(); this.goats = [];
    const herds = this.herds = [[.72, 60], [1.45, 95], [3.55, 120], [5.95, 62]], G = (W, B, S, P) => ({ W, B, S, P }), pool = [
      ['f', G('Wn', 'Bn', 'nn', 'nn')], ['m', G('nn', 'Bn', 'Sn', 'nn')], ['f', G('nn', 'nn', 'Sn', 'Pn')], ['f', G('nn', 'Bn', 'nn', 'nn')], ['f', G('nn', 'nn', 'nn', 'nn')], ['m', G('nn', 'nn', 'nn', 'nn')], ['f', G('nn', 'Bn', 'nn', 'Pn')], ['f', G('nn', 'nn', 'Sn', 'nn')],
      ['f', G('Wn', 'nn', 'Sn', 'nn')], ['m', G('Wn', 'Bn', 'nn', 'nn')], ['f', G('nn', 'nn', 'nn', 'Pn')], ['f', G('nn', 'Bn', 'Sn', 'nn')], ['f', G('nn', 'Bn', 'nn', 'nn')], ['m', G('nn', 'nn', 'Sn', 'nn')], ['f', G('Wn', 'nn', 'nn', 'nn')], ['f', G('nn', 'nn', 'nn', 'nn')]]; this.nextId = 1; this.env = null;
    herds.forEach(([a, inl], h) => { const r = shoreR(a) - inl; let lead = null; for (let i = 0; i < 4; i++) { const [sex, g] = pool[h * 4 + i], q = this.addGoat({ sex, g, age: i === 3 ? 1 : 3, x: Math.cos(a) * r + (rnd() - .5) * 9, z: Math.sin(a) * r + (rnd() - .5) * 9, h: [Math.cos(a) * r, Math.sin(a) * r] }); q.chief = lead; lead ??= q; /* not lead: that is the rope */ } });
    this.crowns = crowns; this.birds = [new Gulls(this.group), new Parrots(this.group, this), new Sanderlings(this.group)]; this.gulls = this.birds[0].list; this.parrots = this.birds[1].list;
  }
  addGoat(d) { const g = new Goat({ ...d, id: d.id || this.nextId, age: Math.max(0, d.age) }); this.nextId = Math.max(this.nextId, g.id) + 1; g.age = d.age; g.name = d.name || ''; g.env = this.env; g.pos.set(d.x, 0, d.z); g.home = new V(...(d.h ? [d.h[0], 0, d.h[1]] : [d.x, 0, d.z])); this.goats.push(g); this.group.add(g.root); return g; }
  /** a night passes: kids grow up. Their bodies are rebuilt because the horns come in. */
  age() { for (const g of [...this.goats]) if (g.kid) { const i = this.goats.indexOf(g); this.group.remove(g.root); g.mesh.skeleton.dispose(); g.mat.dispose(); this.goats.splice(i, 1); this.addGoat({ id: g.id, sex: g.sex, g: g.g, age: g.age + 1, name: g.name, friend: g.friend, dam: g.dam, sire: g.sire, resting: g.resting, x: g.pos.x, z: g.pos.z, h: [g.home.x, g.home.z] }); } }
  restore(l) { for (const g of this.goats) this.group.remove(g.root); this.goats = []; for (const d of l) { const g = this.addGoat({ id: d.id, sex: d.s, g: d.g, age: d.a, name: typeof d.n === 'string' ? d.n.slice(0, 18) : '', friend: !!d.f, dam: d.d, sire: d.r, resting: d.w, x: d.x, z: d.z, h: d.h }); if (d.k) g.pos.copy(g.home); else g.band = worn('goat', d.b); } }
  /** a palm was felled: its birds leave and nobody lands there again */
  cut(x, z) { this.crowns = this.crowns.filter(c => c.bx !== x || c.bz !== z); for (const b of this.parrots) if (b.c.bx === x && b.c.bz === z) b.t = -1; }
  update(dt, t, me, speed, cam, inView, wind, sound, stealth = 1) {
    if ((this.quarrel = (this.quarrel ?? 6) - dt) < 0) { this.quarrel = 5 + rnd() * 9; const ok = g => !g.dead && !g.kid && !g.hand && !g.follow && !g.sc && !g.butt && g.v < .3, l = this.goats.filter(g => ok(g) && Math.hypot(g.pos.x - me.x, g.pos.z - me.z) < 45), a = l[(rnd() * l.length) | 0], b = a && l.find(o => o !== a && Math.hypot(o.pos.x - a.pos.x, o.pos.z - a.pos.z) < 5); if (b) { a.butt = { o: b, t: 0, first: 1 }; b.butt = { o: a, t: 0 }; a.goal = b.goal = null; } }
    carrion.on = 0; for (let gi = this.goats.length - 1; gi >= 0; gi--) { const g = this.goats[gi]; if (g.dead) { if (g.dead > 15) { carrion.p.copy(g.pos); carrion.on = 1; } g.fur.uFur2.value = 1; g.dead += dt; g.back -= dt; if (!g.rag) { const k = Math.min(1, g.dead * 2.2); g.root.rotation.z = k * k * 1.45; g.root.position.y = g.pos.y + k * .12; } if (g.looted) { g.fade = (g.fade || 0) + dt * 1.6; g.root.visible = g.fade < 1; if (g.fade >= 1 && (g.dam || g.sire)) { this.group.remove(g.root); g.mesh.skeleton.dispose(); g.mat.dispose(); this.goats.splice(gi, 1); continue; } } if (g.back < 0 && Math.hypot(g.pos.x - me.x, g.pos.z - me.z) > 35) { if (g.dam || g.sire) { this.group.remove(g.root); g.mesh.skeleton.dispose(); g.mat.dispose(); this.goats.splice(gi, 1); continue; } g.dead = 0; g.looted = false; if (g.arr) { for (const m of g.arr) m.removeFromParent(); g.arr = null; } g.friend = false; g.pen = 0; g.fade = 0; g.pos.set(g.home.x + (rnd() - .5) * 8, 0, g.home.z + (rnd() - .5) * 8); g.goal = null; g.root.quaternion.set(0, 0, 0, 1); g.root.rotation.set(0, g.yaw, 0); } continue; } const d = Math.hypot(g.pos.x - cam.x, g.pos.z - cam.z); if (d > 110 && (g.skip = (g.skip || 0) + dt) < .15) continue; /* far away six looks a second are enough */ const T = d > 110 ? Math.min(.3, g.skip) : dt; g.skip = 0; g.st = stealth; g.update(T, me, speed, g.friend || g.chief?.dead ? null : g.chief?.pos, sound, d < 72 && (d < 5 || inView(g.pos))); g.lod(d); const near = d < 20; if (near !== g.near) { g.near = near; g.mesh.castShadow = near; } }
    for (const b of this.birds) b.update(dt, t, me, speed * stealth, cam, inView, wind, sound);
  }
}
