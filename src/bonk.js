// Too close. A wild billy goat, a bull, a horse that does not trust her yet: each says so first, and each means it. Then she sits in the grass, sore and wiser.
import { nature } from './nature.js';
import { level } from './bond.js';
const { sin, cos, abs, min, max, hypot: hyp, atan2, PI } = Math, R = Math.random, rr = (a, b) => a + R() * (b - a), pick = l => l[(R() * l.length) | 0], wrap = a => atan2(sin(a), cos(a)), dist = (a, b) => hyp(a.x - b.x, a.z - b.z);
/** how likely a kick is after the warning, by hearts. From three on never */
const KICKS = [.75, .42, .14];
const SAY = {
  goat: ['He has lowered his head. I think I’m standing in his living room.', 'That goat is counting to three.'], goathit: ['Flattened. By a goat.', 'I can hear him laughing. Goats can laugh.', 'All right. Your meadow.'], goatmiss: ['Past me! And he looks surprised.'],
  warn: ['Ears flat, one leg up. I’m in the wrong place.', 'NAME doesn’t like me back there.'], kick: ['Ow. Never behind a horse that doesn’t know me. Never.', 'NAME did say so. I didn’t listen.'], foal: ['Small hoof, big opinion.'],
};
export class Bonk {
  constructor(s) { this.s = s; this.g = null; this.rest = 30; this.t = 0; }
  get c() { return this.s.c; }
  say(k, H, ms = 3200) { const t = pick(SAY[k]); this.s.nature.talk = this.c.time() + 15; this.c.toast(H ? this.s.nature.fill(t, H) : t, ms); }
  /** down she goes, away from o, and up again by herself. dmg like in vitals.js */
  floor(o, dmg, k = 6) { const s = this.s, c = this.c, V = s.vitals, M = c.rider; if (c.mode() !== 'walk' || V.dying || V.lying || s.combat.iframes > 0 || s.rest) return false; V.hurt(min(dmg, max(0, V.hp - .06)), o); /* it hurts, it does not kill */ const x = M.pos.x - o.x, z = M.pos.z - o.z, l = hyp(x, z) || 1; s.combat.push = { x: x / l, z: z / l, v: k }; V.lying = { t: 0, up: 0, side: R() < .5 ? -1 : 1 }; this.down = 1.7; s.busy = max(s.busy || 0, 3); c.input.rumble(1, 300); c.jolt?.(.4); return true; }
  // ---- the billy goat ----
  billy(dt, me) {
    const s = this.s, c = this.c, G = this.g; if (!G) {
      if ((this.rest -= dt) > 0) return; this.rest = .5; if (s.pirates?.raid || s.panel || s.busy > 0 || s.spring?.on) return; const g = c.animals().goats.find(g => !g.friend && !g.kid && g.sex === 'm' && !g.pen && !g.dead && !g.hand && !g.lead && !(g.fright > 0) && !(g.lie > 0) && dist(g.pos, me) < 6.5 * (s.agility?.stealth() ?? 1)); if (!g) return; if (R() > .5) { this.rest = 60; return; }
      this.g = { g, h: g.hand = { want: 0, dir: null }, t: 0, p: 'warn' }; g.goal = null; g.lieW = 0; g.bleat(c.sound, .9); this.say('goat'); return;
    }
    const g = G.g, d = dist(g.pos, me), a = atan2(me.x - g.pos.x, me.z - g.pos.z); G.t += dt; const over = T => { if (g.hand === G.h) g.hand = null; g.butt = null; g.wait = rr(2, 5); this.g = null; this.rest = T; }; if (g.hand !== G.h || g.dead || c.mode() !== 'walk' || G.t > 12) return over(90);
    if (G.p === 'warn') { G.h.want = 0; G.h.dir = a; g.butt = { o: g, t: 0, up: G.t > .5 && G.t < 1.2, low: G.t > 1.2 ? 1 : 0 }; if (d > 9) { g.bleat(c.sound, .5); return over(120); } if (G.t > 2.3) { G.p = 'go'; G.t = 0; } return; }
    if (G.p === 'go') { if (d < 2.6) G.line ??= a; G.h.dir = G.line ?? a; G.h.want = 5.2; g.butt = { o: g, t: 0, low: 1 }; if (d < .6 + .5 * g.root.scale.x) { G.p = 'end'; G.t = 0; g.v = 0; g.butt = { o: g, t: 1, hit: 1, low: 1 }; if (this.floor(g.pos, .10, 5.5)) { G.hit = 1; } g.bleat(c.sound, 1); } else if (G.line !== undefined && cos(wrap(a - G.line)) < 0 || G.t > 4) { G.p = 'end'; G.t = 0; if (d < 6) this.say('goatmiss'); } return; }
    G.h.want = 0; G.h.dir = G.t > .7 ? a : null; g.butt = null; if (G.hit && G.t > 1.6) { G.hit = 0; this.say('goathit'); } if (G.t > 2.6) over(rr(260, 420));
  }
  // ---- behind a horse ----
  behind(H, me) { const x = me.x - H.pos.x, z = me.z - H.pos.z, c = cos(H.yaw), n = sin(H.yaw), lx = (c * x - n * z) / H.size, lz = (n * x + c * z) / H.size; return abs(lx) < .62 && lz < -.75 && lz > -2.15; }
  /** whoever works on it, leads it or ties it is no surprise */
  safe(H) { const s = this.s; return s.busy > 0 || s.care.g?.H === H || s.body.g?.H === H || s.panel || s.ring.on || s.healer.sit || s.haul.on?.H === H || s.cart?.on?.H === H || H.saddled_ || H.calmed > 0; }
  hooves(dt, me) {
    const s = this.s, N = s.nature, h = s.herdlife; if ((this.t -= dt) > 0) return; this.t = .1; for (const H of this.c.herd()) {
      if (!H.tame || dist(H.pos, me) > 3.2) { H.rearW = 0; continue; } if (h.has(H, 'kick')) continue; const l = level(H); if (l > 2 || H.kickT > this.c.time() || !h.free(H, true) || H.act && !h.has(H) || this.safe(H) || !this.behind(H, me)) { H.rearW = max(0, (H.rearW || 0) - .1); continue; }
      const M = this.c.rider, q = M.speed > 2.8 ? 3 : 1; if ((H.rearW = (H.rearW || 0) + .1 * q) < .8) continue; H.rearW = 0; const n = nature(H).c; this.warn(H, KICKS[l] * ({ sweet: .5, dreamy: .5, shy: 1.2, wild: 1.2 }[n] || 1), q > 1); void N;
    }
  }
  warn(H, k, rush) {
    const s = this.s, h = s.herdlife, leg = R() < .5 ? 2 : 3, foal = (H.age ?? 3) < 3, T = rush ? .8 : 1.7, me = () => this.c.me(); H.kickT = this.c.time() + 45; const A0 = h.set(H, 'kick', (H, A, dt) => {
      const L = H.motion.life; h.kicks(H, dt); if (!A.p) { H.pin = 1; L.swT = min(L.swT, .3); H.hup = { leg, k: min(.55, A.t * .9) }; if (!this.behind(H, me())) { A.out = (A.out || 0) + dt; if (A.out > .5) { H.hup = null; return h.done(H); } } else A.out = 0; if (A.t < T) return [0, null]; H.hup = null; if (R() > k) { H.motion.do('stamp'); A.p = 3; A.u = 0; return [0, null]; } A.p = 1; A.u = 0; h.squeal(H, 1); H.air = true; H.vy = 1.7; H.bk_ = .5; }
      A.u += dt; if (A.p === 1 && A.u > .2) { A.p = 2; const m = me(), x = m.x - H.pos.x, z = m.z - H.pos.z; if (this.behind(H, m) || hyp(x, z) < 2.3 * H.size && abs(wrap(atan2(x, z) - H.yaw - PI)) < .5) { const o = { x: H.pos.x, z: H.pos.z }; if (foal) { s.vitals.hurt(.04, o); s.combat.push = { x: x / (hyp(x, z) || 1), z: z / (hyp(x, z) || 1), v: 3 }; } else this.floor(o, .20, 7.5); this.c.sound.thud(); h.later(foal ? .6 : 2, () => this.say(foal ? 'foal' : 'kick', H)); s.log('kicked', H.name); } }
      H.pin = A.u < 2 ? 1 : 0; if (A.p === 3) return A.u > 1 ? h.done(H) : [0, null]; return A.u < .6 ? [0, null] : A.u < 2.2 ? [2.6, H.yaw] : A.u > 4 ? h.done(H) : [0, null];
    }, 9); void A0; h.snort(H); this.say('warn', H, 2600);
  }
  update(dt) {
    const s = this.s, c = this.c, V = s.vitals; if (this.down > 0 && V.lying && !V.dying && (this.down -= dt) <= 0) { V.lying.up = 1; V.lying.t = 0; } if (!c.playing() || s.rest) { if (this.g) { const g = this.g.g; if (g.hand === this.g.h) g.hand = null; g.butt = null; this.g = null; } return; }
    const me = c.me(); if (c.mode() !== 'walk' && !this.g) return; this.billy(dt, me); this.hooves(dt, me);
  }
}
