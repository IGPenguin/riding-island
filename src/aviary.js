// A house for five parrots: a pillar with sticks through it, two that swing on ropes, a small roof and a bowl. Who lives here sleeps here,
// flies its rounds from here and looks out over the sea. Look at a free stick to leave one here, at a taken one to take it along.
import { parrotHome, swing, morsel, PH } from './yardwood.js';
import { at } from './yards.js';
const { sin, cos, abs, min, hypot, PI } = Math;
/** swings settle like this: how fast, and how soon they are still */
const PULL = 9.81 / PH.L, REST = .42;
export class Aviary {
  constructor(y) { this.y = y; this.s = y.s; this.c = y.c; this.all = []; this.o = {}; }
  get bird() { return this.s.bird; }
  build(b, G, g, pale) {
    for (const m of parrotHome(g)) G.add(m); b.sw = PH.SW.map((z, i) => { const m = swing(i); m.position.set(0, PH.Y, z); G.add(m); return { m, a: 0, v: 0 }; }); G.add(b.food = morsel()); if (pale) return;
    for (const m of G.children) if (!m.userData.live) m.updateMatrix(); this.y.solid(b, 0, 0, .30); this.all.push(b);
  }
  up() { const n = this.bird.mine.length; return n > 1 ? 'Five sticks, one roof. Let them argue about the top one.' : n ? `Five sticks and a roof, all for ${this.bird.lead.name}.` : 'Five sticks and a roof. Now for somebody with feathers.'; }
  // ---- where one sits ----
  hung(i) { return i === 0 ? 0 : i === 3 ? 1 : -1; }
  /** the top of stick i on the island, r metres further out */
  seat(b, i, o, r = 0) {
    const [x, y, z] = PH.P[i] || PH.P[0], h = this.hung(i), G = b.G.position; let X = x, Y = y, Z = z; if (h >= 0) { const a = b.sw[h].a; X = sin(a) * (PH.L - PH.R); Y = PH.Y - cos(a) * (PH.L - PH.R); }
    if (r) { const l = hypot(x, z) || 1; X += x / l * r; Z += z / l * r; } at(b, X, Z, this.o); return o.set(this.o.x, G.y + Y, this.o.z);
  }
  faces(b, i) { return PH.D[i].map(a => a + b.yaw); }
  /** a swinging stick takes the bird with it */
  tilt(b, i, yaw) { const h = this.hung(i); return h < 0 ? 0 : -b.sw[h].a * .45 * (sin(yaw - b.yaw) > 0 ? 1 : -1); }
  push(b, i, k) { const h = this.hung(i); if (h >= 0) b.sw[h].v += k * (Math.random() < .5 ? -1 : 1); }
  bowl(b, o, r = 0) { const [x, y, z] = PH.RIM, e = 1 + r * .9; at(b, x * e, z * e, this.o); return o.set(this.o.x, b.G.position.y + y + r * .25, this.o.z); }
  bowlYaw(b) { return b.yaw + PI * .75; }
  fill(b, k, col) { b.food.visible = k > .06; if (k > .06) { b.food.scale.set(1, k, 1); if (col) b.food.material.color.set(col); } }
  // ---- what can be done here ----
  actions(b, near) {
    const B = this.bird; if (this.s.tool === 'axe' || !B.mine.length || B.offer) return; const top = B.top, n = B.mine.filter(p => p.mode === 'home'); let who = top && top.st !== 'lead' ? top : null;
    for (let i = 0; i < 5; i++) { const q = n.find(p => p.seat_ === i), [x, , z] = PH.P[i], p = at(b, x, z, {}); if (q) near(p.x, p.z, 1.9, `Take ${q.name} along`, () => B.order(q, 'come')); else if (who) near(p.x, p.z, 1.9, `Leave ${who.name} here`, () => B.order(who, 'home')); }
    const F = B.food(), h = F && B.hungry(); if (h) { const p = at(b, PH.BOWL[0], PH.BOWL[2], {}); near(p.x, p.z, 1.9, `Offer some ${F[1]}`, () => B.feed_(h), 0, F[0]); }
  }
  // ---- every frame ----
  update(dt) {
    for (let i = this.all.length - 1; i >= 0; i--) { const b = this.all[i]; if (!this.s.builds.includes(b)) { this.gone(b); continue; } if (!b.G.visible) continue; const gust = this.c.weather.gale || 0, t = this.c.time();
      b.sw.forEach((q, j) => { const on = this.bird.mine.some(p => p.st === 'roost' && this.hung(p.seat_) === j); if (on && Math.random() < dt * .18) q.v += (Math.random() - .5) * .9; q.v += (-PULL * sin(q.a) - q.v * REST + gust * .8 * sin(t * 1.7 + j)) * dt; q.a += q.v * dt; if (abs(q.a) > .5) { q.a = Math.sign(q.a) * .5; q.v *= -.3; } if (abs(q.a) + abs(q.v) > 1e-4) { q.m.rotation.z = q.a; } }); }
  }
  // ---- save, and the rest the yards ask for ----
  data() { return 0; }
  load() { }
  gone(b) { const i = this.all.indexOf(b); if (i >= 0) this.all.splice(i, 1); this.bird.homeless(); }
  night() { this.bird.night(); }
  idea(m) { const n = this.bird.mine.length; return n && !this.all.length && this.y.home(m) ? ['parrothome', n > 1 ? `${n} parrots and one shoulder. A pillar with sticks would settle that.` : 'A pillar with a few sticks through it. Then my shoulder gets a day off.'] : null; }
}
