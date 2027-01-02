// What horses do when nobody asks anything of them: they keep company. One stands watch while the others graze, two scratch each other's withers,
// somebody lies down in the sun, rolls in the sand and shakes it off, the young ones race and rear at each other. As soon as she comes too close
// or something frightens them, all of this ends and the ordinary rules of a wild horse (main.js) take over again.
import { height, offshore, fresh } from './island.js';
import { grassAt } from './world.js';
const { sin, cos, hypot, atan2, abs, PI, min, max } = Math, R = Math.random, wrap = a => atan2(sin(a), cos(a));
/** who likes whose company: the wild ones find each other in the first minutes and stay together from then on */
const PAIRS = [[2, 4], [5, 3]];
export class Life {
  constructor() { this.wait = 6; this.watchT = 0; this.dir = { x: 0, y: 0, z: 0 }; this.gT = 0; }
  calm(H, me, v) { const d = hypot(H.pos.x - me.x, H.pos.z - me.z); return !(H.scare > 0) && !(H.bolt > 0) && !(H.calmed > 0) && !H.lead && !(H.flee > 0) && !H.with && !(H.away > 0) && !H.greet && !H.first && H.ward !== 1 && !(H.nosy > 0) && !(H.nerve > .3) && !H.ridden && !H.air && !(H.swim > .1) && !(H.depth > .15 && !H.task?.spa) && !(H.comeT > 0) && !(H.arrived > 0) && !H.act && (H.task?.k === 'own' && (H.tame || H.task.spa) /* wildbath.js decides that one */ || d > (v > 3.1 ? 24 : 10.5) * (H.tame ? H.task?.k === 'lie' ? .9 : .45 : 1)); }
  step(dt, t, g) {
    this.g = g; const { herd, me } = g; this.near = null; let nd = 99;
    for (const H of herd) {
      const d = hypot(H.pos.x - me.x, H.pos.z - me.z); if (d < 9 && !H.ridden && d < nd) { nd = d; this.near = H; }
      if (H.task && !this.calm(H, me, g.v)) this.end(H);
      if (d < 45) { H.onPaw ??= (p, i) => this.puff(H, p, 1); if (H.shook) { H.shook = 0; for (let i = 0; i < 5; i++) this.puff(H, { x: H.pos.x + (R() - .5) * .9, y: H.pos.y + .5 + R() * .7, z: H.pos.z + (R() - .5) * .9 }, .8); if (d < 14) g.sound.burst?.(900, .5, .05); } if (H.motion.life.roll > .3 && (H.dustT = (H.dustT || 0) - dt) < 0) { H.dustT = .16; this.puff(H, { x: H.pos.x + (R() - .5) * 1.6, y: H.pos.y, z: H.pos.z + (R() - .5) * 1.6 }, 2.4); } }
    }
    { const Q = g.rider; let at = null, bd = 99; if (this.near) { at = this.eye ??= this.near.head.getWorldPosition(g.cam.clone()); this.near.head.getWorldPosition(at); bd = hypot(at.x - Q.pos.x, at.z - Q.pos.z); } if (g.goats) for (const q of g.goats) { if (q.dead || !q.root.visible) continue; const d = hypot(q.pos.x - Q.pos.x, q.pos.z - Q.pos.z); if (d < 6 && d < bd - 1) { bd = d; at = this.eye ??= g.cam.clone(); at.set(q.pos.x + sin(q.yaw) * .4, q.pos.y + .8 * q.root.scale.x, q.pos.z + cos(q.yaw) * .4); } }
      if (at && abs(wrap(atan2(at.x - Q.pos.x, at.z - Q.pos.z) - Q.root.rotation.y)) > 1.9) at = null; Q.eyeAt = at; }
    // a horse at work looks at what she passes, too: other horses, goats
    if ((this.poiT = (this.poiT || 0) - dt) < 0) { this.poiT = .7; for (const H of herd) { if (!H.ridden) continue; let b = null, bd = 28; for (const o of herd) if (o !== H) { const d = hypot(o.pos.x - H.pos.x, o.pos.z - H.pos.z); if (d < bd) { bd = d; b = o.pos; } } if (g.goats) for (const q of g.goats) { const d = hypot(q.pos.x - H.pos.x, q.pos.z - H.pos.z) * 1.7; if (!q.dead && d < bd) { bd = d; b = q.pos; } } if (b !== H.motion.life.poi) H.motion.life.lt = .1; H.motion.life.poi = b; } }
    if (!g.playing) return;
    if (!this.met) { this.met = 1; for (const [a, b] of PAIRS) { const A = herd.find(h => h.id === a && h.wild), B = herd.find(h => h.id === b && h.wild); if (A && B && !B.first && hypot(A.pos.x - B.pos.x, A.pos.z - B.pos.z) < 420) { B.home = A.home.clone(); B.home.x += 9; B.home.z -= 7; B.goal = null; B.wait = 0; } } }
    if (herd.length !== this.count) { this.count = herd.length; this.met = 0; }
    if ((this.wait -= dt) > 0) return; this.wait = 3 + R() * 5; const L = herd.filter(H => !H.task && H.speed < .6 && this.calm(H, me, g.v) && hypot(H.pos.x - me.x, H.pos.z - me.z) < 95); if (!L.length) return;
    const H = L[(R() * L.length) | 0], M = L.filter(o => o !== H && hypot(o.pos.x - H.pos.x, o.pos.z - H.pos.z) < 24), r = R(), flat = this.flat(H), open = grassAt(H.pos.x, H.pos.z);
    const watched = herd.some(o => o.task?.k === 'watch'); if (M.length && !watched && r < .30) return this.give(H, { k: 'watch', T: 14 + R() * 16 });
    if (M.length && r < .55 && !H.dressed) { const P = this.pals?.(H), B = M.includes(P) && !P.dressed && R() < .75 ? P : M.find(o => !o.dressed && o.age > 0) || null; if (B && this.flat(B)) { const side = R() < .5 ? -1 : 1, T = 15 + R() * 14, k = g.night < .4 && g.rain < .3 && R() < .5 ? 'flies' : 'groom'; this.give(H, { k, o: B, side, T, a: 1 }); this.give(B, { k, o: H, side, T, a: 0 }); return; } }
    if (M.length && H.wild && M[0].wild && g.rain < .5 && r < .70 && (H.sex === 'm' || H.age < 3 || R() < .3)) { const B = M[0]; this.give(H, { k: 'play', o: B, T: 7 + R() * 4, a: 1, s: R() < .5 ? -1 : 1 }); this.give(B, { k: 'play', o: H, T: 7 + R() * 4, a: 0 }); return; }
    if (flat && !H.dressed && !(H.rollW > t) && !(this.rollW > t) && g.rain < .4 && r < .84) { H.rollW = t + 900; this.rollW = t + 300; return this.give(H, { k: 'roll', T: 17 }); }
    if (flat && !(H.dressed && (g.night < .4 || hypot(H.pos.x - me.x, H.pos.z - me.z) < 18)) && !(H.lieT > t) && (g.night > .4 ? r > .62 : r > .95 && !(this.lieT > t) && !herd.some(o => o.motion.life.lie > .2))) { H.lieT = t + (g.night > .4 ? 240 : 1200); this.lieT = t + 420; return this.give(H, { k: 'lie', T: 30 + R() * (g.night > .4 ? 90 : 30) }); }
  }
  flat(H) { const h = H.pos.y; for (let i = 0; i < 4; i++) if (abs(height(H.pos.x + cos(i * 1.57) * 1.3, H.pos.z + sin(i * 1.57) * 1.3) - h) > .22) return false; return offshore(H.pos.x, H.pos.z) < -3; }
  puff(H, p, v) { const g = this.g; if (g.rain > .35 || hypot(p.x - g.cam.x, p.z - g.cam.z) > 45) return; const y = height(p.x, p.z), d = this.dir, beach = offshore(p.x, p.z) > -32; d.x = sin(H.yaw); d.z = cos(H.yaw); if (v === 1 && beach) g.fx.sand(p.x, y, p.z, d, 2.2); g.fx.dust(p.x, max(y, p.y || y), p.z, d, v); }
  give(H, T) { T.t = 0; T.n = 0; H.task = T; H.goal = null; }
  end(H) { const T = H.task; if (!T) return; H.task = null; const L = H.motion.life; L.alertW = 0; L.groomW = 0; L.lieW = 0; H.wait = 6 + R() * 10; if (T.o?.task?.o === H) this.end(T.o); }
  takes(H) { return !!H.task; }
  /** how fast and which way, for a horse that has something to do */
  drive(H, dt) {
    const T = H.task, L = H.motion.life; T.t += dt; let v = 0, dir = null; const o = T.o; let gz = 0; if (T.k === 'own') { T.gz = 0; if (T.t > T.T) { this.end(H); return [0, null]; } const q = T.f(H, T, dt) || [0, null]; H.graze += ((H.task === T ? T.gz : 0) - H.graze) * min(1, dt * 3.5); return q; }
    if (T.k === 'watch') { L.alertW = 1; if ((T.n -= dt) < 0) { T.n = 4 + R() * 5; T.y = H.yaw + (R() - .5) * 1.8; } dir = T.y; if (abs(wrap(dir - H.yaw)) < .25) dir = null; if (T.t > T.T) this.end(H); }
    else if (T.k === 'lie') { if (T.t < T.T) { L.lieW || H.motion.do('lie'); L.nap = this.g.night > .4 && T.t > 9 ? 1 : 0; } else { this.end(H); } }
    else if (T.k === 'roll') { if (T.t < 3.2) { if (!T.p) { T.p = 1; H.motion.do('paw', { len: 3.1 }); } } else if (!T.q) { T.q = 1; H.motion.do('roll'); } else if (T.t > 5 && !L.lieW && L.lie < .02) this.end(H); }
    else if (T.k === 'groom' || T.k === 'flies') { const fl = T.k === 'flies', wt = L.groomW || 0; if (!o || o.task?.o !== H || T.t > 30 && !T.on) this.end(H); else if (T.a) { if (T.on && (T.on += dt) > T.T) this.end(H); } else { // the other one walks over: round to the front, then shoulder to shoulder, looking the opposite way
        const c = cos(o.yaw), s = sin(o.yaw), at = (x, z) => [o.pos.x + c * x + s * z, o.pos.z - s * x + c * z], [sx, sz] = fl ? at(T.side * .92, .12) : at(T.side * .66, 1.74), [wx, wz] = fl ? at(T.side * 1.45, 2.5) : at(T.side * 1.5, 3.9), ds = hypot(sx - H.pos.x, sz - H.pos.z), dw = hypot(wx - H.pos.x, wz - H.pos.z), face = o.yaw + PI;
        if (!T.w && dw < .9) T.w = 1; if (T.w) { const off = abs(wrap(face - H.yaw)); if (ds > .32) { v = min(1.1, .3 + ds * .6); dir = atan2(sx - H.pos.x, sz - H.pos.z); if (ds < 1.2 && off < .7) dir = face; } else { dir = off > .06 ? face : null; if (off < .20 && !T.on) { T.on = o.task.on = 1; for (const h of [H, o]) h.motion.life.gs = T.side; } } } else { v = dw > 6 ? 1.6 : 1.2; dir = atan2(wx - H.pos.x, wz - H.pos.z); } }
      L.groomW = H.task && T.on && !fl ? 1 : 0; if (fl && T.on && H.task) { /* head to tail, each one's tail in the other one's face, half asleep */ L.swT = min(L.swT, .35 + R() * 1.6); L.soft = max(L.soft, .65); L.lt = 2; L.wantY = 0; } }
    else if (T.k === 'play') { if (!o || o.task?.o !== H) this.end(H); else { const dx = o.pos.x - H.pos.x, dz = o.pos.z - H.pos.z, d = hypot(dx, dz), out = offshore(H.pos.x, H.pos.z), home = hypot(H.pos.x - H.home.x, H.pos.z - H.home.z);
        if (T.t < T.T) { if (T.a) { v = 7.4; dir = H.yaw + T.s * .75 + .5 * sin(T.t * 1.7); if (out > -11 || fresh(H.pos.x, H.pos.z) < 4 || home > 42) dir = atan2((H.home.x || 0) - H.pos.x, (H.home.z || 0) - H.pos.z); } else { v = d > 5 ? 8 : 5.6; dir = atan2(dx + sin(o.yaw) * 1.5, dz + cos(o.yaw) * 1.5); } if (H.speed > 4 && (T.n -= dt) < 0) { T.n = 2 + R() * 2.4; H.air = true; H.vy = 2.1; H.buckS = R() < .5 ? 1 : -1; T.b = .5; } }
        else { const f = atan2(dx, dz); v = d > 4.2 ? 1.8 : 0; dir = f; if (d < 5.5 && H.speed < .6 && abs(wrap(f - H.yaw)) < .5 && !T.r) { T.r = 1; T.rt = T.a ? .1 : .75; } if (T.r === 1 && (T.rt -= dt) < 0) { T.r = 2; H.rear(); if (T.a && this.g.sound && d < 60) this.g.sound.whinny?.(.35 * max(0, 1 - hypot(H.pos.x - this.g.me.x, H.pos.z - this.g.me.z) / 60)); } if (T.t > T.T + 6) this.end(H); }
        H.buck = T.b > 0 ? sin(min(1, (T.b -= dt) / .5) * PI) * .8 : 0; if (!H.task) H.buck = 0; } }
    if (H.task && T.k !== 'play') H.buck = 0; H.graze += (gz - H.graze) * min(1, dt * 3.5); return [v, dir];
  }
}
