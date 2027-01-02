// What she points at and where she wants to go. When a thought says "over there", a pin stands there until she comes near.
// And one flag, which she puts on the map herself: it shows on the compass, and in the open once she is not too far away.
import { height } from './island.js';
import { makeCross, makeFlag } from './think.js';
import { high } from './screen.js';
const $ = id => document.getElementById(id), hyp = Math.hypot, { min, max } = Math, FAR = 260;
export class Pointer {
  constructor(s) { this.s = s; this.L = []; this.way = null; this.P = [0, 1, 2].map(i => { const p = i ? makeCross() : makeFlag(); s.group.add(p); return p; }); this.t = 0; }
  /** something she has just thought about. o: a thing that moves, with pos; r: how near is near enough; T: seconds */
  at(id, x, z, { up = 1.1, r = 6, T = 75, o = null } = {}) { const q = this.L.find(q => q.id === id) || {}; Object.assign(q, { id, x, z, up, r, T, o }); if (!this.L.includes(q)) this.L.unshift(q); this.L.length = min(this.L.length, 2); }
  drop(id) { this.L = this.L.filter(q => q.id !== id); }
  // ---- the flag ----
  set(x, z) { this.way = { x, z }; this.s.dirty = true; this.s.c.sound.scratch(.5); }
  clear() { this.way = null; this.s.dirty = true; }
  marks(add) { if (this.way) add('way', this.way.x, this.way.z, 'My flag', '#ff9478', 4); for (const q of this.L) add('x', q.o ? q.o.pos.x : q.x, q.o ? q.o.pos.z : q.z, '', '#ff8066', 3); }
  update(dt) {
    const s = this.s, c = s.c, me = c.me(), show = c.playing() && !s.panel && !s.open && !s.rest && !c.input.photo && c.mode() !== 'trans' && !document.body.classList.contains('cine'); this.t += dt;
    if (this.way && c.playing() && hyp(this.way.x - me.x, this.way.z - me.z) < 9) { this.clear(); c.sound.chime(.10); c.toast('Here. This is where I wanted to be.', 2600); }
    for (const q of [...this.L]) { q.T -= dt; if (q.o) { q.x = q.o.pos.x; q.z = q.o.pos.z; } const d = hyp(q.x - me.x, q.z - me.z); if (q.T < 0 || d < q.r || d > 320 && q.id !== 'task') this.drop(q.id); }
    this.draw(0, this.way, show, 1.4, dt); this.draw(1, this.L[0], show, 1.2, dt); this.draw(2, this.L[1], show, 1.2, dt);
  }
  draw(i, q, show, up, dt) {
    const P = this.P[i], c = this.s.c, cam = c.camera, me = c.me(), d = q ? hyp(q.x - me.x, q.z - me.z) : 0, on = show && !!q && d < FAR; P.k = max(0, min(1, P.k + dt * (on ? 4 : -6))); if (q) { const S = c.surface(q.x, q.z), y = max(q.o ? q.o.pos.y : S.h, S.water ?? -9) + (q.up || up); P.position.set(q.x, y, q.z); }
    P.visible = P.k > .01; if (!P.visible) return; const e = P.k * P.k * (3 - 2 * P.k) * (d > FAR * .8 ? .72 : 1), px = i ? max(20, min(28, 28 - d * .04)) : max(24, min(34, 34 - d * .04)), sz = px / high() * 2 / cam.projectionMatrix.elements[5]; P.material.opacity = e * min(1, .55 + d / 12); P.scale.set(sz, sz, 1);
  }
  data() { return this.way ? [Math.round(this.way.x), Math.round(this.way.z)] : null; }
  load(d) { if (Array.isArray(d) && Number.isFinite(d[0]) && Number.isFinite(d[1])) this.way = { x: d[0], z: d[1] }; }
  // ---- on the map: tap anywhere to set or move the flag; tap the flag to clear it ----
  /** p: a point on the canvas; F: { x(px), z(py), X(x), Y(z) } of the map */
  tap(p, F) {
    const w = this.way, fx = w && F.X(w.x), fy = w && F.Y(w.z), near = w && (hyp(fx - p.x, fy - p.y) < 24 || hyp(fx + 7 - p.x, fy - 13 - p.y) < 24);
    this.sel = null;
    if (near) { this.clear(); this.s.c.sound.rustle(); } else this.set(F.x(p.x), F.z(p.y));
    this.button();
  }
  button() {
    const b = this.b ??= Object.assign(document.createElement('button'), { id: 'mapGo', className: 'do off' }); if (!b.isConnected) { $('dgMap').append(b); b.onclick = () => { this.clear(); this.sel = null; this.s.c.sound.rustle(); this.button(); this.s.map(); }; }
    b.hidden = !this.way; b.textContent = 'Take the flag away';
  }
}
