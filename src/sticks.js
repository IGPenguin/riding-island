// Sticks. They lie under trees and along the beach, they fly end over end, and a dog that sees one in her hand has no other thoughts.
// Every dog runs after it. Bringing it back is another matter: a labrador is born with it, the others learn it by playing.
import * as THREE from 'three';
import { height, offshore, fresh, smooth as ss } from './island.js';
import { timber } from './landwood.js';
import { campWood } from './landcamp.js';
const V = THREE.Vector3, { sin, cos, abs, min, max, hypot: hyp, atan2, PI } = Math, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), wrap = a => atan2(sin(a), cos(a)), UP = new V(0, 1, 0), N = new V(), Q = new THREE.Quaternion(), P = new V();
/** throws until a dog brings it back every time; throws in a row until it has had enough; seconds until it wants to again; sticks on the island */
export const KNOW = 6, TIRED = 10, AGAIN = 180, MANY = 170;
let geo = null, mat = null;
/** as long as a forearm, a little bent, with the stump of a twig. It points along z */
export function stickMesh() { stickGeo(); const m = new THREE.Mesh(geo, mat); m.castShadow = true; return m; }
function stickGeo() { geo ??= timber([new V(.004, .006, -.215), new V(-.008, -.004, -.07), new V(.006, .003, .08), new V(-.003, .012, .215)], t => .0155 - .0035 * t, { seg: 7, rings: 9, seed: 5, rough: .24, cap: [1, 1] }); mat ??= campWood(); return geo; }
/** flat on the ground, whichever way that leans */
export function flat(q, x, z, yaw) { const e = .16; N.set(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize(); return q.setFromUnitVectors(UP, N).multiply(Q.setFromAxisAngle(UP, yaw)); }
export class Sticks {
  constructor(s) { this.s = s; this.l = null; this.t = 0; this.o = new THREE.Object3D(); const M = this.M = new THREE.InstancedMesh(stickGeo(), mat, 40); M.frustumCulled = false; M.receiveShadow = true; M.count = 0; s.group.add(M); }
  get c() { return this.s.c; }
  // ---- lying about ----
  lay() {
    const L = this.l = [], c = this.c, T = c.solids.filter(o => o.tree && !o.tree.cut), put = (x, z) => { if (offshore(x, z) > -1.2 || fresh(x, z) < .8 || hyp(x, z) < 95 || c.solids.some(o => o.r > 0 && abs(o.x - x) < o.r + .3 && abs(o.z - z) < o.r + .3)) return; L.push({ x, z, yaw: rr(0, 6.28), k: rr(.8, 1.2), back: 0 }); };
    for (let i = 0; i < MANY * 3 && L.length < MANY && T.length; i++) { const o = T[(rnd() * T.length) | 0], a = rr(0, 6.28), r = o.r + rr(1.7, 3.4); put(o.x + cos(a) * r, o.z + sin(a) * r); }
    for (let i = 0, n = L.length + 40; i < 5000 && L.length < n; i++) { const a = rr(0, 6.28), r = rr(200, 620), x = cos(a) * r, z = sin(a) * r, e = offshore(x, z); if (e < -2 && e > -7) put(x, z); }
  }
  show(me, T) { let n = 0; const o = this.o; for (const p of this.l) { if (p.back > T || n >= 40 || abs(p.x - me.x) > 36 || abs(p.z - me.z) > 36) continue; o.position.set(p.x, height(p.x, p.z) + .012, p.z); flat(o.quaternion, p.x, p.z, p.yaw); o.scale.setScalar(p.k); o.updateMatrix(); this.M.setMatrixAt(n++, o.matrix); } this.M.count = n; this.M.visible = n > 0; this.M.instanceMatrix.needsUpdate = true; }
  get dogs() { return this.s.dogs.mine.filter(D => D.age > 0 && !(D.sulk > 0)); }
  update(dt) { if ((this.t -= dt) > 0) return; this.t = .5; if (!this.l) this.lay(); this.show(this.c.me(), this.c.time()); }
  /** one or two are enough, and without a dog one is */
  actions(near, R) {
    const s = this.s, T = this.c.time(); if (!this.l || (s.items.stick || 0) >= (s.dogs.mine.length ? 2 : s.flags.stick ? 0 : 1)) return; let b = null, d = 1.4; for (const p of this.l) if (p.back <= T && abs(p.x - R.x) < d && abs(p.z - R.z) < d) { const e = hyp(p.x - R.x, p.z - R.z); if (e < d) { d = e; b = p; } }
    if (b) near(b.x, b.z, 1.4, 'Pick up the stick', () => { b.back = T + 900; this.t = 0; s.busy = .22; s.add('stick'); this.c.sound.rustle(); this.got(); });
  }
  /** the first one: what it might be good for */
  got() { const s = this.s, D = this.dogs.find(D => D.pos.distanceTo(this.c.me()) < 20), k = D ? 'stickdog' : 'stick'; if (s.flags[k]) return; s.flag(k); s.flag('stick'); this.c.toast(D ? `${D.name} saw that. Now I have to throw it.` : 'Light and straight. It wants to be thrown.', 3600); }
  // ---- the game ----
  knows(D) { return this.s.knack.dog(D, 2) >= .2 || (D.tl?.fetch || 0) > 2.99; }
  /** thrown, and somebody is after it: her hand stays free for it */
  get out() { return this.s.dogs.L.some(D => D.job?.k === 'stick'); }
  tired(D) { return D.fn && this.c.time() - D.fn.t < AGAIN && D.fn.n >= TIRED; }
  /** she has one in her hand: they come round to the front, and look at nothing else. True while a dog does */
  watch(D, dt, me, sp, walk, d) {
    const s = this.s, c = this.c, on = walk && s.tool === 'stick' && !!s.toss.kind && D.mode === 'follow' && d < 11 && D.age > 0 && !(D.sulk > 0) && !s.panel && !s.rest && sp < .7 && !this.tired(D); if (!on) { if (D.st === 'stick') { D.st = 'idle'; D.wt = .6; D.do = {}; } return false; }
    if (D.st !== 'stick') { D.st = 'stick'; D.nap = 0; D.goal = null; D.sw = 0; } D.sw += dt; const L = this.dogs.filter(q => q.st === 'stick'), i = max(0, L.indexOf(D)), a = c.camYaw() + (i % 2 ? -1 : 1) * (.52 + .5 * (i >> 1)) /* where it can be seen past her, and out of the way of the throw */, x = me.x + sin(a) * 2.5, z = me.z + cos(a) * 2.5, wind = s.toss.on; D.wagW = 1; D.tailW = .9; D.jawW = .12; D.at = s.toss.from(D.sv ??= new V()); D.do = {};
    if (!(D.near_ = hyp(x - D.pos.x, z - D.pos.z) < (D.near_ ? 1.3 : .5)) && !wind) { this.s.dogs.go(D, x, z, 4.2, .4); return true; } s.dogs.face(D, me.x, me.z); if (wind) { D.do = { bow: 1 }; D.sw = 0; } else if (D.sw > 3.5) D.do = { sit: 1 }; if (rnd() < dt * (wind ? .5 : .10)) s.dogs.woof(D, 1); return true;
  }
  /** it is in the air */
  thrown(q) {
    const s = this.s, me = this.c.me(), now = this.c.time(); for (const D of this.dogs.filter(D => (D.mode === 'follow' || D.pos.distanceTo(me) < 10) && D.pos.distanceTo(me) < 34 && !D.trick && !D.lead && !/held|fight|trick/.test(D.st)).sort((a, b) => a.pos.distanceTo(me) - b.pos.distanceTo(me)).slice(0, 3)) {
      if (this.tired(D)) { D.st = 'idle'; D.wt = 9; D.do = { lie: 1 }; if (!(D.fn.s > now)) { D.fn.s = now + 60; this.c.toast(`${D.name} watched it go. That was enough running.`, 2800); } continue; }
      s.knack.end(D); s.knack.begin(D, { k: 'stick', q, T: 75, d0: .10 + rnd() * .22 });
    }
  }
  /** asked for with a word. The one that lies there, or else the one in her bag. 0: there is none */
  again(D) { const s = this.s, me = this.c.me(), n = (s.nuts || []).filter(n => n.k === 'stick' && hyp(n.x - me.x, n.z - me.z) < 45)[0]; if (n) { s.knack.begin(D, { k: 'stick', q: { m: n.m }, T: 75, d0: .1 }); return 1; } if (!(s.items.stick > 0)) return 0; s.tool = 'stick'; s.dirty = true; return 2; }
  /** once every frame. False: it is over */
  run(D, j, dt, me, sp, walk, d) {
    const s = this.s, c = this.c, G = s.dogs, q = j.q, live = s.toss.live.includes(q), lies = !live && s.nuts?.find(n => n.m === q.m); D.wagW = .5; D.tailW = .9; if (j.m) return this.bring(D, j, dt, me, sp, walk, d); if (!live && !lies) { const o = this.dogs.find(o => o !== D && o.job?.m === q.m); if (o) { D.happy = max(D.happy, 30); j.ch = (j.ch || 0) + dt; D.at = o.pos; G.go(D, o.pos.x, o.pos.z, 5.5, 1.1); return j.ch < 2.5; } return false; }
    const p = q.m.position, gy = height(p.x, p.z), e = hyp(p.x - D.pos.x, p.z - D.pos.z), v = live && !q.wet ? q.v : null; D.at = p; D.wade = 7; if (j.t < j.d0) { G.face(D, p.x, p.z); return true; }
    if (v && q.t > .5 && v.y < 0 && e < .85 && p.y - gy < 1.25 * D.size && p.y - gy > .32) { if (D.y === 0) D.vy = 2.3; j.air = 1; return this.grab(D, j, live); }
    if (e < .5 * D.size + (j.wall > 3 ? .8 : 0) && p.y - gy < .5 && (!v || hyp(v.x, v.z) < 5)) { D.want = 0; D.do = { sniff: 1 }; if ((j.p = (j.p || 0) + dt) < .28) return true; D.do = {}; return this.grab(D, j, live); }
    if (D.stuck && (q.wet || j.edge > 0)) { j.edge = rr(1.2, 2.2); } if ((j.edge = (j.edge || 0) - dt) > 0) { /* too deep: it says so, and waits for the sea to bring it */ G.face(D, p.x, p.z); if (rnd() < dt * .8) G.woof(D, 1); return true; }
    if (D.hitWall > 0 || D.stuck) { j.wall = (j.wall || 0) + dt; if (j.wall > 9) { this.miss(D); return false; } } D.do = {}; G.go(D, p.x + (v ? v.x * .4 : 0), p.z + (v ? v.z * .4 : 0), 8.6 * (.6 + .4 * D.size), .22); this.splash(D, dt); return true;
  }
  splash(D, dt) { if (D.pos.y < -.05 && D.v > .6 && rnd() < dt * 9) { const w = this.c.surface(D.pos.x, D.pos.z); if (w.water > w.h + .02) this.c.fx.splash(D.pos.x, w.water, D.pos.z, { x: sin(D.yaw), z: cos(D.yaw) }, D.v * .7, .6); } }
  miss(D) { this.c.toast(`${D.name} can’t get at it.`, 2200); }
  grab(D, j, live) {
    const s = this.s, L = live ? s.toss.live : s.nuts, i = live ? L.indexOf(j.q) : L.findIndex(n => n.m === j.q.m); if (i < 0) return false; j.wet = !!j.q.wet; L.splice(i, 1); j.m = j.q.m; D.holds = 1; D.edge = 0; this.c.sound.burst(900, .05, .14, 'bandpass', 3, 500);
    if (j.air && D.pos.distanceTo(this.c.me()) < 45 && !s.flags.caught) { s.flag('caught'); this.c.toast(`Out of the air! Did anybody see that? ${D.name} did that!`, 3400); } return true;
  }
  /** crosswise in its teeth, head high. One that is still learning wants to be asked twice */
  bring(D, j, dt, me, sp, walk, d) {
    const s = this.s, G = s.dogs; D.mouth(j.m.position); j.m.quaternion.setFromAxisAngle(UP, D.yaw + PI / 2); D.jawW = .13; D.wagW = .9; D.tailW = .8; D.at = { x: me.x, y: me.y + 1.2, z: me.z }; D.wade = 7; this.splash(D, dt);
    if (j.te === undefined && d < 5 && walk) { j.te = this.knows(D) || rnd() > .75 - .12 * (D.tl?.fetch || 0) ? 0 : rr(2.4, 4.2); if (j.te) G.woof(D, 1); }
    if (j.te > 0) { j.te -= dt; if (j.fl > 0) { j.fl -= dt; G.go(D, me.x + sin(j.fa) * 5, me.z + cos(j.fa) * 5, 5.2, .5); return true; } if (d < 2.6 && !j.dg) { j.dg = 1; j.fl = 1.1; j.fa = atan2(D.pos.x - me.x, D.pos.z - me.z) + (rnd() < .5 ? 1 : -1) * .9; D.do = {}; return true; } D.want = 0; G.face(D, me.x, me.z); D.do = { bow: 1 }; D.wagW = 1; if (!j.said && !s.flags.tease) { j.said = 1; s.flag('tease'); this.c.toast(`${D.name} has it. Giving it back is not part of the game yet.`, 3200); } return true; }
    if (!(j.g > 0)) { D.do = {}; if (!G.go(D, me.x, me.z, min(9, max(5, sp + 3)), walk ? .36 + .28 * D.size : 2.2)) return true; } j.g = (j.g || 0) + dt; if (d > 2.4 && walk) { j.g = 0; return true; } G.face(D, me.x, me.z);
    if (!walk) { if (D.y === 0 && !j.hop) { j.hop = 1; D.vy = 2.7; } if (j.g > .22) this.give(D, j); return !!D.job; }
    D.do = { sit: 1 }; if (j.ask && s.hands.reach) { const p = D.mouth(P), r = s.hands.reach; r.x = p.x; r.y = p.y; r.z = p.z; } if (!j.ask && j.g > .75 && !(s.busy > 0) && !s.panel && !s.hands.reach) { j.ask = 1; const p = D.mouth(P); s.busy = .4; s.hands.take(p.x, p.y, p.z, () => { if (D.job === j) this.give(D, j); }, 'give'); s.hands.face = atan2(D.pos.x - me.x, D.pos.z - me.z); } if (j.g > 3) j.ask = 0; return !!D.job;
  }
  /** back in her hand */
  give(D, j) {
    const s = this.s, c = this.c, G = s.dogs, now = c.time(); j.m.removeFromParent(); j.m = null; s.items.stick = (s.items.stick || 0) + 1; s.tool ||= 'stick'; /* no slip of paper: it was only gone for a moment */ c.sound.rustle(); D.jawW = 0; const f = D.fn && now - D.fn.t < AGAIN ? D.fn : D.fn = { n: 0, t: 0 }; f.n++; f.t = now; const knew = this.knows(D); if (!knew) { const T = D.tl ??= {}; T.fetch = min(3, (T.fetch || 0) + 3 / KNOW); if (T.fetch > 2.99) T.fetch = 3; }
    s.tricks.ease(D, 45); D.love++; D.happy = max(D.happy || 0, 90); s.log('fetched', D.name); G.hearts(D, 4); s.knack.end(D); D.do = {}; D.wt = 1; if (j.wet) D.shake = 0; s.flags.sticks = (s.flags.sticks || 0) + 1; if (s.flags.sticks >= 10) s.deeds.hit('fetch'); s.dirty = true;
    if (!knew && this.knows(D)) c.toast(`${D.name} brings it back now. Every time. I may never put this stick down again.`, 3800); else if (f.n === TIRED) c.toast(`${D.name} is done. Tongue out, all four legs in different directions.`, 3200); else if (s.flags.sticks === 1) c.toast(`${D.name} gave it back. And wants it thrown again.`, 3000);
  }
  /** something came between: it falls where the dog is */
  let(D, j) { this.s.dirty = true; if (!j.m) return; const s = this.s, x = D.pos.x + sin(D.yaw) * .4, z = D.pos.z + cos(D.yaw) * .4, y = height(x, z) + .014; flat(j.m.quaternion, x, z, D.yaw + PI / 2); j.m.position.set(x, y, z); (s.nuts ??= []).push({ m: j.m, k: 'stick', x, z, y, v: 0 }); j.m = null; }
}
