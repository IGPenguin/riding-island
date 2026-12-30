// A house for a dog, with its name over the door. It sleeps in there at night and in the rain, head to the door;
// one that has been told to guard near it does its rounds from here, and is out before anybody else has heard anything.
import { height } from './island.js';
import { plate } from './stablework.js';
import { dogHouse, DH } from './yardwood.js';
import { at, to } from './yards.js';
const { sin, cos, max, abs, hypot, atan2 } = Math, rr = (a, b) => a + Math.random() * (b - a), wrap = a => atan2(sin(a), cos(a));
/** how far from it a dog still belongs to it, where it waits before going in, where it lies */
const HOME = 32, FRONT = DH.D + .75, BED = -.08;
export class Kennel {
  constructor(y) { this.y = y; this.s = y.s; this.c = y.c; this.all = []; this.tk = 0; this.o = {}; this.q = {}; }
  build(b, G, g, pale) {
    for (const m of dogHouse(g)) G.add(m); b.dog = 0; b.who = null; const N = b.N = plate(); N.scale.setScalar(.62); N.position.set(0, DH.LINTEL + .215, DH.D + .045); N.visible = false; N.userData.live = 1; G.add(N);
    if (pale) return; for (const z of [-.26, .26]) this.y.solid(b, 0, z, .50).kn = b; this.all.push(b);
  }
  up(b) { const D = this.settle(b, 40); return D ? `${D.name} has looked at it from all sides. It’ll do.` : 'Four walls and a door. Now somebody has to move in.'; }
  of(D) { return this.all.find(b => b.dog === D.id); }
  /** the nearest dog without a house moves in */
  settle(b, r) { let q = null; for (const D of this.s.dogs.L) { const d = hypot(D.pos.x - b.x, D.pos.z - b.z); if (D.tame && D.age >= 3 && d < r && !this.of(D)) { r = d; q = D; } } if (q) this.give(b, q); return q; }
  give(b, D) { b.dog = D.id; this.s.dirty = true; this.sign(b, D); }
  sign(b, D) { b.N.visible = !!D; if (D && b.said !== D.name) b.N.write(b.said = D.name); }
  data(b) { return b.dog; }
  load(b, v) { b.dog = +v || 0; }
  gone(b) { const D = b.who, i = this.all.indexOf(b); if (i >= 0) this.all.splice(i, 1); b.who = null; if (D) { D.kn = null; D.do = {}; D.nap = 0; } }
  actions() { }
  // ---- every dog of hers, before it does anything else (Dogs.home). True: nothing else moves it now ----
  mind(D, dt, me, d, night) {
    if (!this.all.length || D.age < 3) return false; if (D.ride) { if (D.kn) this.leave(D, D.kn.b, 3); return false; } let q = D.kn; const s = this.s, T = this.c.time(), K = s.dogs;
    if (!q) {
      if (D.mode === 'guard' && D.post && D.post !== D.kp) { /* told to guard close by: this is where it lives now */ D.kp = D.post; const n = this.all.find(b => hypot(b.x - D.post.x, b.z - D.post.z) < 7), o = n && s.dogs.L.find(o => o.id === n.dog); if (n && n.dog !== D.id && !(o?.mode === 'guard' && o.post && hypot(o.post.x - n.x, o.post.z - n.z) < HOME)) { const old = this.of(D); if (old) { old.dog = 0; this.sign(old, null); } this.give(n, D); } }
      const b = this.of(D); if (!b || b.who && b.who !== D) return false; const p = to(b, D.pos, this.o), in_ = abs(p.x) < .45 && abs(p.z) < .62; if (!in_ && !this.wants(D, b, me, night)) return false; b.who = D; q = D.kn = { b, p: in_ ? this.late(night) ? 'turn' : 'out' : 'go', t: 0 };
    }
    const b = q.b, p = to(b, D.pos, this.o); q.t += dt; if (!this.all.includes(b)) { D.kn = null; return false; } if (D.st === 'held') return false; D.fed = max(0, D.fed - dt / 3600); D.at = null; D.eatW = D.jawW = 0; D.earW = 0; D.tailW = .3; D.wagW = d < 4 ? .3 : 0; D.st = 'idle'; D.wt = 2; D.goal = null;
    const alarm = !!K.raid || D.sulk > 0 || !!D.hear || this.stranger(D);
    if (q.p === 'go') { if (alarm || !this.wants(D, b, me, night) || q.t > 40) { this.leave(D, b, q.t > 40 ? 20 : 3); return false; } D.do = {}; const side = p.x >= 0 ? 1 : -1, f = p.z > DH.D + .15 ? at(b, 0, FRONT, this.q) : at(b, side * 1.25, abs(p.x) < 1 ? p.z : FRONT + .1, this.q); if (K.go(D, f.x, f.z, 2.0, .16) && p.z > DH.D + .3 && abs(p.x) < .2) { q.p = 'in'; q.t = 0; } return true; }
    if (q.p === 'in') { D.do = { low: .8 }; const f = at(b, 0, BED - .10, this.q); if (p.z > DH.D + .3 && abs(wrap(b.yaw + Math.PI - D.yaw)) > .25 && q.t < 3) { /* straight first, or the shoulder meets the doorpost */ D.want = 0; D.dir = b.yaw + Math.PI; return true; } if (K.go(D, f.x, f.z, .9, .10) || p.z < BED + .02 || q.t > 5) { q.p = 'turn'; q.t = 0; } return true; }
    if (q.p === 'turn') { D.do = { low: .4 }; D.want = 0; D.dir = b.yaw + (abs(wrap(b.yaw - D.yaw)) > 2.4 ? .8 : 0); if (abs(wrap(b.yaw - D.yaw)) < .22 || q.t > 4) { q.p = 'bed'; q.t = 0; q.up = rr(55, 100); D.side = Math.random() < .5 ? -1 : 1; } return true; }
    if (q.p === 'bed') {
      D.do = { lie: 1 }; D.nap = d < 3.2 ? 0 : 1; if (d < 3.2) D.at = { x: me.x, y: me.y + 1.2, z: me.z }; if (this.late(night)) q.day = 0; else q.day = (q.day || 0) + dt; const round = D.mode === 'guard' && night && q.t > q.up;
      if (alarm || D.trick || D.job || q.day > 3 || round || !this.near(D, b, me)) { q.p = 'out'; q.t = 0; q.fast = alarm; if (alarm) K.woof(D, 2); q.round = round; } return true;
    }
    D.do = {}; D.nap = 0; const f = at(b, 0, FRONT + .2, this.q); K.go(D, f.x, f.z, q.fast ? 5 : 1.5, .15); if (p.z < DH.D + .45 && q.t < 5) return true;
    this.leave(D, b, q.fast ? 15 : q.round ? 28 : 4); if (q.round) D.rd = -.01; else if (!q.fast) { D.do = { bow: 1 }; D.yawn = 0; D.wt = 1.9; } return false;
  }
  leave(D, b, wait) { D.kn = null; D.do = {}; D.nap = 0; D.knT = this.c.time() + wait; if (b.who === D) b.who = null; }
  late(night) { return night || this.c.weather.rain > .55; }
  near(D, b, me) { return D.mode === 'guard' ? !!D.post && hypot(D.post.x - b.x, D.post.z - b.z) < HOME : D.st !== 'come' && hypot(me.x - b.x, me.z - b.z) < HOME; }
  /** late, quiet, and she is not on her way somewhere */
  wants(D, b, me, night) { const s = this.s; return this.late(night) && !(D.knT > this.c.time()) && !s.dogs.raid && !D.trick && !D.job && !D.warn && !D.hear && !(D.sulk > 0) && !D.over && !(s.dogs.on?.D === D) && !['fight', 'come', 'play', 'howl', 'hello'].includes(D.st) && this.near(D, b, me) && (D.mode === 'guard' || D.kn || D.still > 4) && hypot(D.pos.x - b.x, D.pos.z - b.z) < HOME + 10; }
  stranger(D) { if ((D.kt = (D.kt || 0) - .016) > 0) return D.ka; D.kt = .8; const L = this.s.pirates?.all?.() || []; return D.ka = L.some(p => p?.state === 'alive' && !p.carried && p.pos.distanceTo(D.pos) < 45); }
  update(dt) {
    if ((this.tk -= dt) > 0) return; this.tk = 1; const s = this.s; for (let i = this.all.length - 1; i >= 0; i--) { const b = this.all[i]; if (!s.builds.includes(b)) { this.gone(b); continue; } if (!s.dogs.L.length) continue; const D = b.dog && s.dogs.L.find(q => q.id === b.dog && q.tame); if (D) this.sign(b, D); else { b.dog = 0; this.sign(b, null); const n = this.settle(b, 14); if (n && !s.flags.kennelin) { s.flag('kennelin'); this.c.toast(`${n.name} goes in, turns round three times, and is at home.`, 3600); } } }
  }
  /** she goes to sleep: whoever has a house is in it */
  night() { for (const b of this.all) { const D = this.s.dogs.L.find(q => q.id === b.dog && q.tame); if (!D || D.ride || !this.near(D, b, this.c.me()) || hypot(D.pos.x - b.x, D.pos.z - b.z) > HOME + 10) continue; const p = at(b, 0, BED, this.q); D.pos.set(p.x, height(p.x, p.z), p.z); D.yaw = b.yaw; D.fresh = true; b.who = D; D.kn = { b, p: 'bed', t: 0, up: 99 }; } }
  idea(m) { const s = this.s, w = this.c.weather, D = (w.night > .5 || w.rain > .4) && s.dogs.L.find(D => D.tame && D.age >= 3 && !this.of(D) && hypot(D.pos.x - m.x, D.pos.z - m.z) < 12); return D && this.y.home(m) ? ['doghouse', `${D.name} sleeps in the grass. A door with a name over it, that would be something.`] : null; }
}
