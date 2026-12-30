// Who rides on the cart: goats and kids, dogs, cats and hens. They walk up to it, jump over the tailboard, find a place, stand or lie there, and lean when it turns.
// While one of them is moved, x and z are places on the cart and the boards are its ground (deck.js), so its legs work there as they do on grass.
import * as THREE from 'three';
import { height } from './island.js';
import { deck } from './deck.js';
import { BED, FRONT, BACK } from './cartshape.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, exp, sign, PI } = Math, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), { clamp, lerp } = THREE.MathUtils, damp = (a, b, k, dt) => b + (a - b) * exp(-k * dt), wrap = a => atan2(sin(a), cos(a)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/** four places, each for a big one or two small ones; the front ones are taken first */
const CELL = [[-.27, .10], [.27, .10], [-.27, -.56], [.27, -.56]], HALF = .18, FLY = .62, RAIL = .36;
/** lying in grass a body may sink in a little, on boards it may not: how far each has to be lifted for that, for its size */
const RISE = { goat: .060, kid: .034, dog: .022, nap: .018, pup: .054, sit: .018, cat: .020, hen: .026 };
/** a body that is told to do nothing: herd, rope and quarrels leave it alone */
const IDLE = { want: 0, dir: null }, big = (A, k) => k === 'goat' ? !A.kid || A.age > 1 : k === 'dog' && A.age > 1, kg = (A, k) => k === 'goat' ? 45 * A.root.scale.x ** 2 : k === 'dog' ? 28 * A.size ** 2 : k === 'cat' ? 4 : 2;

export class Aboard {
  constructor(cart) { this.cart = cart; this.s = cart.s; this.c = cart.c; this.L = []; this.G = null; this.n = [0, 1, 0]; this.at = new V(); this.p = new V(); this.q = new V(); this.me = new V(); this.side = this.push = 0; this.v0 = 0; this.a0 = null; this.floor = (x, z) => (BED + this.lit - this.n[0] * x - this.n[2] * z) / this.n[1]; this.lit = 0; this.ground = (x, z) => { const a = cart.a, X = x - cart.x, Z = z - cart.z; return this.at.y + this.floor(X * cos(a) - Z * sin(a), X * sin(a) + Z * cos(a)); }; this.env = { block: () => false, turf: () => cart.G.grass > 0, penOf: () => null }; }
  /** for whoever wants to know what the cart brings: [{ k: 'goat' | 'dog' | 'cat' | 'hen', A, name }] */
  list() { return this.L.filter(q => q.st !== 'come').map(({ k, A }) => ({ k, A, name: this.name(A, k) })); }
  name(A, k) { return k === 'goat' ? A.name || (A.kid ? 'the kid' : 'the goat') : A.name || (k === 'hen' ? 'the hen' : `the ${k}`); }
  get H() { return this.cart.on?.H || this.c.friend() || this.c.horse(); }
  get kilos() { let n = 0; for (const q of this.L) if (q.st !== 'come') n += kg(q.A, q.k); return n; }
  // ---- places ----
  /** a free place for one of this size: [cell, half] or null */
  room(b) { const use = CELL.map(() => [0, 0]); for (const q of this.L) { if (q.big) use[q.i] = [1, 1]; else use[q.i][q.h] = 1; } for (let i = 0; i < 4; i++) { if (b ? !use[i][0] && !use[i][1] : !use[i][0]) return [i, 0]; if (!b && !use[i][1]) return [i, 1]; } return null; }
  /** where they stand is where nothing else can lie, except a little grass */
  get clear() { const G = this.cart.G; for (const k in G) if (k !== 'grass' && G[k] > 0) return false; return !this.cart.fly.length; }
  /** forwards, and if to one side, then with the head over the boards and not the tail through them */
  way(i, a) { return CELL[i][0] > 0 ? a : -a; }
  /** it has arrived and turned: now it may sit or lie down */
  settled(q) { return q.st === 'on' && abs(wrap(q.yl - q.yt)) < .15; }
  spot(q, o) { let [x, z] = CELL[q.i]; if (q.k === 'goat' && q.big && q.A.lieW) { x = x * .66 - q.jx; if (z > 0) z -= .12; } /* folded knees stick out */ else if (q.k === 'goat' && q.big && z > 0 && this.cart.driver.on) z -= .03; /* somebody sits where its head would be */ return o.set(x * (q.big ? 1 : 1.1) + q.jx, BED + this.lit, z + (!q.big ? (q.h ? -HALF : HALF) + (z < 0 ? .06 : 0) : q.k === 'dog' && z < 0 ? .16 : 0) + q.jz); }
  // ---- what she can do ----
  /** led or walking after her, close to the tail */
  herd(p) { return this.c.animals().goats.filter(g => !g.dead && !g.ride && !this.L.some(q => q.A === g) && (g.lead && !g.lead.tie || g.follow > 0) && hypot(g.pos.x - p.x, g.pos.z - p.z) < 5.5); }
  pet(p) { let b = null, m = 2.6; for (const [k, l] of [['dog', this.s.dogs.mine], ['cat', this.s.cats.mine]]) for (const D of l) { if (D.ride || D.mode === 'guard' || D.st === 'held' || D.b || D.on || D.jp || this.L.some(q => q.A === D)) continue; const d = hypot(D.pos.x - p.x, D.pos.z - p.z); if (d < m) { m = d; b = { k, D }; } } return b; }
  /** true when it has offered something that comes before the goods */
  actions(near) {
    const T = this.cart, p = T.at(0, BACK - .45, this.p), here = this.L.filter(q => q.st === 'on'), up = this.herd(p), D = this.pet(p); if (this.L.some(q => q.st !== 'on')) return true;
    if (up.length) { const g = up[0]; if (this.clear) { if (this.room(big(g, 'goat'))) near(p.x, p.z, 1.7, up.length > 1 ? 'Goats up' : g.kid ? 'Kid up' : 'Goat up', () => this.call(up)); else T.now('full', 'Full. Nobody else fits between those.', this.H, 60, 3200); } else T.now('goods', `No room for ${this.name(g, 'goat')} between all that. First the load.`, this.H, 90, 3600); }
    if (D && this.clear && this.room(big(D.D, D.k))) near(p.x, p.z, 1.7, `${D.D.name} up`, () => this.call([D.D], D.k), 1);
    if (here.length && !(up.length && this.room(big(up[0], 'goat')))) near(p.x, p.z, 1.6, here.length > 1 ? here.every(q => q.k === 'goat') ? 'Goats down' : 'Everybody down' : `${here[0].k === 'goat' ? here[0].A.kid ? 'Kid' : 'Goat' : here[0].A.name} down`, () => this.down()); return here.length > 0;
  }
  /** the hen under her arm, at the tail */
  perch(b) {
    const T = this.cart, s = this.s, R = this.c.rider; if (!T.is || abs(T.v) > .1 || !this.clear) return null; const p = T.at(0, BACK - .45, this.p), r = this.room(false); if (!r || hypot(p.x - R.pos.x, p.z - R.pos.z) > 1.7 || !T.on || T.on.p !== 'go') return null;
    return { d: 0, label: `${b.name} up`, x: p.x, z: p.z, run: () => { const e = T.at(0, BACK + .3, this.p); s.busy = .5; s.hands.take(e.x, T.y + BED + .2, e.z, () => { if (s.hens.held !== b) return; s.hens.held = null; const q = this.seat(b, 'hen', r); this.land(q); this.c.sound.cluck(1, 1); s.dirty = true; s.save(); }); } };
  }
  /** nobody jumps onto a cart that would tip over */
  call(l, k = 'goat') {
    const T = this.cart, s = this.s, H = T.on?.H; if (T.on?.p !== 'go') return T.say('First somebody between the poles. Without NAME it tips over, and all of us with it.', T.mate() || this.c.friend() || this.c.horse(), 4400);
    let n = 0; for (const A of l) { const b = big(A, k), r = this.room(b); if (!r) break; if (A.lead) s.leads.free(A.lead, true); const q = this.seat(A, k, r); q.st = 'come'; q.x0 = (n % 2 ? 1 : -1) * .24; q.wait = n * .3; n++; } if (n < l.length) T.now('full', 'Full. The others walk.', H, 30, 3000); this.c.sound.rustle(); T.once(k === 'goat' ? 'goatup' : 'petup', k === 'goat' ? 'It has been looking down on me from rocks all its life. Now from a cart.' : `${l[0].name} has decided that the cart was always meant for ${l[0].sex === 'f' ? 'her' : 'him'}.`, H, 4200);
  }
  seat(A, k, [i, h]) { const q = { of: this, A, k, i, h, big: big(A, k), st: 'on', t: 0, X: 0, Z: 0, jx: 0, jz: 0, jt: rr(2, 5), yt: k === 'hen' ? rr(-2, 2) : this.way(i, rr(-.04, .14)), ground: this.ground }; this.L.push(q); this.cart.load_(); return q; }
  /** from now on the cart carries it */
  land(q) { const p = this.spot(q, this.q); if (q.st === 'on' && !q.t) { q.X = p.x; q.Z = p.z; q.yl = q.yt; } this.hold(q); q.st = 'on'; q.t = 0; }
  hold(q) { const A = q.A; if (A.ride) return; if (!this.G) this.frame(); A.ride = q; if (q.k === 'hen') { A.up = 0; A.hop = 0; return; } A.root.parent && (q.from = A.root.parent); this.G.add(A.root); A.fresh = true; A.lieW = 0; A.goal = A.butt = null; A.follow = 0; A.v = 0; A.spin = 0; if (q.k === 'goat') A.hand = IDLE; else { A.over = null; A.st = 'idle'; A.do = {}; A.at = null; A.want = 0; A.dir = null; } if (q.k === 'cat') A.on = A.jp = null; }
  /** back into the world, where it is just now or at (x, z) */
  leave(q, x, z) {
    const A = q.A, i = this.L.indexOf(q); if (i >= 0) this.L.splice(i, 1); if (!this.L.length) this.cart.load_(); if (A.ride !== q) { if (A.hand === IDLE || q.st === 'come') A.hand = null; if (q.k !== 'goat') A.over = null; return; } A.ride = null; this.s.dirty = true; if (q.k === 'hen') { if (A.snatch || A.dead || this.s.hens.held) return; this.s.hens.held = A; this.s.hens.free(x ?? A.p.x, z ?? A.p.z); return; }
    if (x !== undefined) A.pos.set(x, height(x, z), z); (q.from || this.s.group).add(A.root); A.root.position.copy(A.pos); A.fresh = true; A.sway = A.slip = 0; A.y = A.vy = 0; if (q.k === 'goat') { A.env = q.env || A.env; if (A.hand === IDLE) A.hand = null; A.home.set(A.pos.x, 0, A.pos.z); A.wait = 2; if (!A.dead) { A.friend = true; A.follow = 60; } } else { A.gy = A.pos.y; A.at = null; A.do = {}; A.wt = 1; A.last = -9; }
  }
  /** over the tailboard, one after the other */
  down(only) { let n = 0; for (const q of [...this.L].reverse()) if (q.st === 'on' && (!only || only === q)) { q.st = 'out'; q.t = 0; q.wait = n * .55; q.x0 = q.i % 2 ? .24 : -.24; q.n = n++; } this.s.dirty = true; }
  /** without a jump: she goes to sleep, or somebody is not there any more */
  clearOut() { [...this.L].forEach((q, i) => { const T = this.cart; if (q.st === 'come') return this.leave(q); const p = T.at((i % 3 - 1) * .9, BACK - 1.2 - (i / 3 | 0) * 1.0, this.p), x = p.x, z = p.z; this.leave(q, x, z); }); }

  /** a goat on the rope, and a cart that is going the same way */
  hint() { const T = this.cart; if (T.on?.p !== 'go' || this.L.length || !this.clear) return; const l = this.s.leads.active.find(l => l.A.rig && !l.A.rig.ox); if (l && l.t > 6 && hypot(l.A.pos.x - T.x, l.A.pos.z - T.z) < 12) T.once('goatlook', 'Four legs, and every one of them has its own plan. That one could ride at the back.', this.H, 4600); }

  // ---- every frame ----
  /** who comes, who is gone, and what the cart does under them. Before the animals move */
  update(dt) {
    const T = this.cart, s = this.s; if (!this.L.length) { this.a0 = null; return; } if (s.rest) return this.clearOut(); const v = T.v, w = this.a0 === null ? 0 : wrap(T.a - this.a0) / max(dt, 1e-3), ac = (v - this.v0) / max(dt, 1e-3); this.a0 = T.a; this.v0 = v; this.side = damp(this.side, clamp(v * w * -.10, -.09, .09), 5, dt); this.push = damp(this.push, clamp(-ac * .016, -.035, .035), 5, dt); const busy = this.L.some(q => q.st === 'up' || q.st === 'down');
    for (const q of [...this.L]) {
      const A = q.A; q.t += dt; if (A.dead || A.snatch || q.k === 'hen' && s.hens.held === A) { this.leave(q); continue; } if (q.st === 'come') { this.come(q, busy); continue; }
      if (q.k !== 'goat' && q.k !== 'hen' && q.st === 'on' && A.mode !== 'stay' && abs(v) < .05 && hypot(this.c.me().x - T.x, this.c.me().z - T.z) > 16) this.down(q); // nobody has told it to wait
      if (q.st === 'on' && abs(v) > .5 && (q.jt -= dt) < 0) { q.jt = rr(1.6, 5); q.jx = rr(-.04, .02) * sign(CELL[q.i][0]); q.jz = rr(-.03, .03); q.yt = q.k === 'hen' ? clamp(q.yt + rr(-.3, .3), -3, 3) : this.way(q.i, rr(-.04, .14)); }
      if (q.st === 'out' && !busy && (q.wait -= dt) < 0 && (q.k === 'hen' || q.Z < BACK + .40 || q.t > 4) && abs(v) < .3) this.jump(q, 'down');
    }
    const g = this.cart.G; if (g.grass > 0 && abs(v) < .1 && (this.gt = (this.gt ?? 24) - dt) < 0) { this.gt = 24; if (this.L.some(q => q.k === 'goat' && q.A.eat > .8)) { g.grass--; T.load_(); s.dirty = true; T.once('nibble', 'The goat is eating the load. Of course it is.', this.H, 3600); } }
  }
  /** on its own legs to the tailboard */
  come(q, busy) {
    const T = this.cart, A = q.A, p = T.at(q.x0, BACK - .85, this.p), dx = p.x - A.pos.x, dz = p.z - A.pos.z, d = hypot(dx, dz), line = this.L.filter(o => o.st === 'come').indexOf(q); if (T.on?.p !== 'go' || abs(T.v) > .15 || A.lead || q.t > 9 + this.L.length * 2) { if (q.t > 9 && d < 2.6 && T.on && line === 0) return this.jump(q, 'up'); return this.leave(q); }
    // round the wheels, never through them
    let x = p.x, z = p.z; if (line) { const e = T.at((line % 2 ? 1 : -1) * (.45 + line * .12), BACK - 1.1 - line * .75, this.q); x = e.x; z = e.z; } const X = A.pos.x - T.x, Z = A.pos.z - T.z, lx = X * cos(T.a) - Z * sin(T.a), lz = X * sin(T.a) + Z * cos(T.a); if (lz > BACK - .5) { const e = T.at((lx > 0 ? 1 : -1) * 1.5, lz > .6 ? .2 : BACK - 1.0, this.q); x = e.x; z = e.z; } const h = hypot(x - A.pos.x, z - A.pos.z); if (q.k === 'goat') { A.hand = { want: h < .3 ? 0 : min(2.4, .7 + h), dir: h < .3 ? T.a : atan2(x - A.pos.x, z - A.pos.z) }; A.wait = 2; } else A.over = { x, z };
    if (!line && !busy && (d < .34 || d < .8 && q.t > 4) && (q.wait -= .016) < 0 && !this.L.some(o => o !== q && o.st === 'on' && o.Z < BACK + .30)) this.jump(q, 'up');
  }
  jump(q, st) {
    const T = this.cart, A = q.A, P = q.k === 'hen' ? A.p : A.pos; this.frame(); const X = P.x - T.x, Z = P.z - T.z, a = T.a, lx = X * cos(a) - Z * sin(a), lz = X * sin(a) + Z * cos(a), on = st === 'up' || A.ride === q; q.st = st; q.t = 0; q.a = on && st === 'up' ? [lx, P.y - this.at.y, lz] : [q.X, this.floor(q.X, q.Z), q.Z]; q.y0 = st === 'down' && q.yl !== undefined ? q.yl : wrap((A.yaw ?? 0) - a);
    if (st === 'up') { q.b = [q.x0, 0, BACK + (q.big ? .42 : .30)]; } else { const n = q.n | 0, x = q.k === 'hen' ? sign(q.x0) * (1.1 + .12 * n) : [-.75, .75, 0][n % 3], z = q.k === 'hen' ? BACK * .5 - n * .25 : BACK - .95 - (n / 3 | 0) * 1.1 - (n % 3 === 2 ? .7 : 0), p = T.at(x, z, this.p); q.b = [x, height(p.x, p.z) - this.at.y, z]; } this.hold(q); if (q.k === 'goat') this.c.sound.bleat(A.kid, .4); this.c.sound.rustle();
  }
  /** the boards as they stand now. After the cart has moved, before anybody on it does */
  frame() { const T = this.cart, S = T.S; if (!S) return; if (!this.G) { this.G = new THREE.Group(); S.group.add(this.G); } const p = T.pitch, r = S.body.rotation.z; this.n[0] = -sin(r); this.n[1] = cos(r) * cos(p); this.n[2] = -cos(r) * sin(p); this.at.set(T.x, S.body.position.y, T.z); this.G.position.copy(this.at); this.G.rotation.y = T.a; this.lit = this.L.length && T.G.grass > 0 ? .022 : 0; this.G.updateMatrixWorld(true); }
  /** the flight: legs folded, nose up, then down */
  fly(q, dt, cam, draw) {
    const A = q.A, k = min(1, q.t / FLY), a = q.a, b = q.b; if (q.st === 'up') b[1] = this.floor(b[0], b[2]); const up = q.st === 'up', y = lerp(a[1], b[1], up ? ss(0, .72, k) : ss(.25, 1, k)) + 4 * RAIL * k * (1 - k), was = q.ly ?? y; q.ly = y; const vy = dt > 0 ? (y - was) / dt : 0, x = lerp(a[0], b[0], k), z = lerp(a[2], b[2], k), yl = up ? q.y0 * (1 - ss(0, .3, k)) : q.k === 'hen' ? q.y0 : lerp(q.y0, wrap(PI - q.y0) + q.y0, ss(0, .35, k)), T = this.cart, ca = cos(T.a), sa = sin(T.a);
    q.X = x; q.Z = z; const P = q.k === 'hen' ? A.p : A.pos; P.set(T.x + ca * x + sa * z, this.at.y + y, T.z - sa * x + ca * z); A.yaw = T.a + yl; draw(x, y, z, yl, clamp(vy, -3, 3)); if (k < 1) return; q.ly = undefined; if (up) { q.st = 'on'; q.t = .01; q.yl = yl; T.jolt = max(T.jolt || 0, .5); this.c.sound.thud(); } else { this.leave(q, P.x, P.z); if (q.k !== 'hen') this.c.sound.thud(); }
  }
  /** where it wants to be on the boards: [speed, direction] as seen from the cart */
  step(q, dt) {
    const p = q.st === 'out' ? this.q.set(q.x0, 0, BACK + .32) : this.spot(q, this.q), gx = p.x - q.X, gz = p.z - q.Z, g = hypot(gx, gz), yl = q.yl; if (g > .20) return [q.st === 'out' ? 1.0 : .75, atan2(gx, gz)]; if (g > .004) { const k = min(1, dt * .22 / g); q.X += gx * k; q.Z += gz * k; } const to = q.st === 'out' ? PI : q.yt + (q.big && q.k === 'goat' && q.i < 2 && !q.A.lieW && this.cart.driver.on ? this.way(q.i, .10) : 0); return [0, abs(wrap(to - yl)) > .10 ? to : null];
  }
  /** runs f with the boards for a ground and the animal's place seen from the cart */
  within(q, f) {
    const A = q.A, T = this.cart, a = T.a, x0 = q.X, z0 = q.Z, m = this.c.me(), X = m.x - T.x, Z = m.z - T.z; this.me.set(X * cos(a) - Z * sin(a), m.y - this.at.y, X * sin(a) + Z * cos(a)); A.pos.set(q.X, 0, q.Z); A.yaw = q.yl; deck.f = this.floor; for (const l of A.legs) { if (l.st === 0) l.a.y = this.floor(l.a.x, l.a.z); else if (l.st === 2) l.from.y = max(l.from.y, this.floor(l.from.x, l.from.z)); } /* the boards tilt under a hoof that stands */
    try { f(this.me); } finally { deck.f = null; q.X = clamp(q.X + A.pos.x - x0, -.36, .36); q.Z = clamp(q.Z + A.pos.z - z0, BACK + .2, FRONT - .3); q.yl = wrap(A.yaw); A.yaw = a + q.yl; const x = q.X, z = q.Z; A.pos.set(T.x + cos(a) * x + sin(a) * z, this.at.y + this.floor(x, z), T.z - sin(a) * x + cos(a) * z); }
  }
  goat(q, dt, sound, cam) {
    const A = q.A; if (!this.G) return; A.t += dt; if (q.st === 'up' || q.st === 'down') return this.fly(q, dt, cam, (x, y, z, yl, vy) => { const yw = A.yaw, S = A.root.scale.x; A.yaw = yl; A.y = .2; A.vy = vy; A.root.position.set(x, y, z); A.root.visible = cam; if (cam) A.pose(dt, true, false, 6, this.me, S); A.y = A.vy = 0; A.yaw = yw; });
    const [want, dir] = this.step(q, dt), mv = abs(this.cart.v) > .3; q.env ??= A.env; A.env = this.env; A.hand = null; A.sway = this.side * (1 - A.lie * .7); A.slip = this.push * (1 - A.lie); if (mv) { A.hop = max(A.hop, .6); if (A.actT < dt && !A.lieW) { A.actT = rr(6, 16); if (rnd() < .4) { A.lieW = 1; A.nap = 0; } else A.act = { k: 'tilt', t: 0, len: 1.4, s: rnd() < .5 ? -1 : 1 }; } } else if (!(this.cart.G.grass > 0)) A.eatT = max(A.eatT, 1), A.eatW = 0; if ((q.bl = (q.bl ?? rr(5, 30)) - dt) < 0) { q.bl = rr(18, 60); A.bleat(sound, .5); }
    if (A.lie < .1) A.side = q.i % 2 ? -1 : 1; if (A.lieW) A.lookW = null; /* a lying one looks to the middle, or its nose is in the boards */
    if (A.act && A.act.k !== 'tilt') A.act = { k: 'tilt', t: 0, len: 1.4, s: A.act.s }; /* that needs more room than there is */
    if (!this.settled(q)) { A.actT = max(A.actT, 1); if (q.st === 'on' && !(A.lie > .3)) A.lieW = 0; }
    this.within(q, me => { if (A.lieW || A.lie > 0) { A.lookT = max(A.lookT, .1); me.set(CELL[q.i][0] > 0 ? -3 : 3, me.y, 4.5); } A.stir(dt, want, dir, false, 6, me, sound, cam); }); A.root.position.y += (A.kid ? RISE.kid : RISE.goat) * A.root.scale.x * ss(0, .6, A.lie); A.env = q.env; A.hand = IDLE;
  }
  /** dogs sit up and look ahead, cats make themselves round */
  beast(q, dt) {
    const A = q.A, c = this.c, cam = c.camera.position, dc = A.pos.distanceTo(cam); if (!this.G) return; A.lod(dc); if (q.st === 'up' || q.st === 'down') return this.fly(q, dt, true, (x, y, z, yl, vy) => { const yw = A.yaw; A.yaw = yl; A.t += dt; A.y = .2; A.vy = vy; A.do = {}; for (const k in A.k) A.k[k] = damp(A.k[k], 0, 12, dt); if (q.k === 'cat') { A.air = 1; A.jp = q; A.gy = y; } A.root.position.set(x, y, z); A.root.visible = true; A.pose(dt, A.size); A.y = A.vy = 0; if (q.k === 'cat') { A.air = 0; A.jp = null; } A.yaw = yw; });
    const [want, dir] = this.step(q, dt), mv = abs(this.cart.v) > .3; A.sway = this.side; A.slip = this.push; A.want = want; A.dir = dir; if ((q.pt = (q.pt ?? .8) - dt) < 0) { q.pt = rr(7, 20); q.do = q.k === 'dog' ? rnd() < (mv ? .5 : .3) ? { lie: 1 } : rnd() < .75 ? { sit: 1 } : {} : rnd() < .6 ? { loaf: 1 } : { sit: 1 }; } if (want < .05 && this.settled(q)) A.do = { ...q.do }; else if (want < .05) A.do = {}; if (q.k === 'dog') { A.wagW = A.do.lie ? .1 : .4; A.tailW = .4; A.earW = 0; A.jawW = 0; A.at = A.k.lie > .1 ? { x: CELL[q.i][0] > 0 ? -3 : 3, y: .8, z: 4.5 } : null; } else { A.upW = 0; A.earW = A.lashW = A.jawW = 0; }
    this.within(q, () => A.update(min(dt, .05), null, dc < 120)); const K = A.k; A.root.position.y += A.size * (q.k === 'cat' ? RISE.cat * max(K.sit, K.loaf) : max(RISE.sit * K.sit, (A.pup ? RISE.pup : RISE.dog + RISE.nap * A.napW) * K.lie));
  }
  hen(q, dt) {
    const A = q.A; if (!this.G || A.snatch || this.s.hens.held === A) return false; A.t += dt; A.act = 1; if (q.st === 'up' || q.st === 'down') { A.low = 0; A.fold = 0; A.amp = 1; A.ph = (A.ph + dt * 26) % 6.2832; this.fly(q, dt, true, () => {}); return A.ride === q; }
    const T = this.cart, mv = abs(T.v) > .2, p = this.spot(q, this.q); q.X = damp(q.X, p.x, 2, dt); q.Z = damp(q.Z, p.z, 2, dt); A.p.set(T.x + cos(T.a) * q.X + sin(T.a) * q.Z, this.at.y + this.floor(q.X, q.Z), T.z - sin(T.a) * q.X + cos(T.a) * q.Z); q.yl = damp(q.yl ?? q.yt, q.yt, 2, dt); A.yaw = T.a + q.yl; A.low = damp(A.low, mv ? 1 : q.t % 40 > 22 ? 1 : 0, 4, dt); A.fold = damp(A.fold, 1, 6, dt); A.amp = damp(A.amp, abs(this.side) > .06 ? .25 : 0, 6, dt); A.ph = (A.ph + dt * 20) % 6.2832; A.roll = this.side; A.pitch = 0; A.wk = A.st = A.vv = 0; A.hop = RISE.hen * A.s * A.low; if ((A.at -= dt) < 0) { A.at = rr(.6, 2.4); A.look = rr(-1.2, 1.2); if (rnd() < .06) this.c.sound.cluck(.4, 1); } A.turn = damp(A.turn, A.look, 9, dt); A.nod = damp(A.nod, .06 + .05 * sin(A.t * 1.7), 6, dt); return true;
  }

  // ---- saves ----
  hens_() { return this.s.hens.L.filter(b => !b.dead && b.wn === undefined); }
  data() { const l = this.L.filter(q => q.A.ride === q && q.st !== 'down').map(q => [q.k, q.k === 'hen' ? this.hens_().indexOf(q.A) : q.A.id, q.i, q.h]); return l.length ? l : undefined; }
  load(l) {
    if (!Array.isArray(l) || !this.clear) return; const of = { goat: () => this.c.animals().goats, dog: () => this.s.dogs.L, cat: () => this.s.cats.L, hen: () => this.hens_() }; this.frame();
    for (const [k, id, i, h] of l.slice(0, 8).filter(Array.isArray)) { const A = k === 'hen' ? of.hen()[id] : of[k]?.().find(q => q.id === id), T = this.cart; if (!A || A.dead || A.ride || k !== 'goat' && !A.tame) continue; const r = this.room(big(A, k)); if (!r) break; const q = this.seat(A, k, r); this.land(q); const x = q.X, z = q.Z; (A.p || A.pos).set(T.x + cos(T.a) * x + sin(T.a) * z, this.at.y + this.floor(x, z), T.z - sin(T.a) * x + cos(T.a) * z); A.yaw = T.a + q.yt; }
  }
}
