// Leading on a rope: horses, goats and oxen walk in your own footsteps, so they follow through gates and round corners.
// Up to three at once, on foot or from the saddle. Tie them to a post, a palm or a hitching rail, or let them go.
import * as THREE from 'three';
import { Rope } from './effects.js';
const V = THREE.Vector3, hyp = Math.hypot, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), MAX = 3;
export class Leads {
  constructor(c, group) { this.c = c; this.group = group; this.list = []; this.trail = []; this.pool = []; this.hand = new V(); }
  /** the camera steps back a little when a horse walks along */
  get room() { const a = this.active; return a.some(l => l.A.neck || l.A.rig.ox) ? 1.7 : a.length ? .6 : 0; }
  get active() { return this.list.filter(l => !l.tie); }
  name(A) { return A.neck ? (A.tame ? A.name : 'the wild horse') : A.rig.ox ? A.name ? A.name : A.kid ? 'the calf' : A.sex === 'm' ? 'the bull' : 'the ox' : A.name || (A.kid ? 'the kid' : 'the goat'); }
  can(A) { return !A.dead && !A.lead && !A.ride && A.ward !== 1 && (A.neck ? A !== this.c.ridden() && A.age >= 1 : true); }
  neck(A, out = new V()) { if (A.neck) return A.neck[1].getWorldPosition(out).add(new V(0, -.08, 0)); const s = A.root.scale.x; if (A.rig.ox) return A.B.neck.getWorldPosition(out).add(new V(Math.sin(A.yaw) * .05 * s, .045 * s, Math.cos(A.yaw) * .05 * s)); return out.set(A.pos.x + Math.sin(A.yaw) * .36 * s, A.root.position.y + .70 * s, A.pos.z + Math.cos(A.yaw) * .36 * s); }
  take(A, quiet) {
    if (!this.can(A)) return false; if (this.active.length >= MAX) { this.c.toast('Three on a rope is plenty. I have two hands.'); return false; } const rope = this.pool.pop() || (() => { const r = new Rope(); this.group.add(r.group); return r; })();
    this.list.push(A.lead = { A, rope, tie: null, t: 0 }); if (A.neck) { this.c.touchHorse?.(A); A.comeT = 0; A.goal = null; A.scare = 0; if (A.wild) A.calmed = 1e6; } else { A.friend = true; A.follow = 0; A.goal = null; if (A.rig.ox) this.c.ox(A); } if (this.active.length === 1) this.trail = []; if (!quiet) this.c.sound.swish(); this.c.log('lead'); return true;
  }
  free(l, quiet) {
    const A = l.A; A.lead = null; A.hand = null; l.rope.hide(); this.pool.push(l.rope); this.list.splice(this.list.indexOf(l), 1); if (A.neck) { A.arrived = 5; A.spot = null; A.to = null; A.home = A.pos.clone(); if (A.wild) A.calmed = 90; } else { A.wait = 2; A.goal = null; A.follow = 0; A.home.set(A.pos.x, 0, A.pos.z); }
    if (!quiet) { this.c.sound.rustle(); if (this.c.pen(A.pos)) this.c.toast(`${A.tame ? A.name : A.neck ? 'The wild one' : this.name(A).replace(/^t/, 'T')} is in. Good.`); }
  }
  freeAll() { for (const l of [...this.list]) this.free(l, true); }
  letGo() { const a = this.active; if (a.length) { a.forEach(l => this.free(l, a.length > 1)); if (a.length > 1) this.c.toast(this.c.pen(a[0].A.pos) ? 'All safe in the pen.' : 'Off you go, then.'); } }
  tieTo(p) { for (const l of this.active) l.tie = { x: p.x, z: p.z, y: p.y }; this.c.sound.rustle(); this.c.toast(this.list.length > 1 ? 'Wait here, you lot.' : `${this.list[0].A.tame ? this.list[0].A.name + ', wait' : 'Wait'} for me here.`); }
  untie(l) { if (this.active.length >= MAX) return; l.tie = null; this.trail = []; this.c.sound.rustle(); }
  /** 0..1: how much the rope holds you back */
  drag() { let k = 1; for (const l of this.active) { const d = l.gap || 0; if (d > 5.5) k = Math.min(k, Math.max(.25, 1 - (d - 5.5) * .16)); if (l.cart && d > 7) k = this.back(l.A) ? 1 : Math.min(k, .10); } return k; }
  /** is she on her way back to it */
  back(A) { const m = this.c.me(), w = this.c.walker(); return Math.sin(w.yaw) * (A.pos.x - m.x) + Math.cos(w.yaw) * (A.pos.z - m.z) > 0; }
  update(dt, t) {
    if (!this.list.length) return; const c = this.c, me = c.me(), riding = c.mode() === 'ride', T = this.trail; if (!T.length || hyp(T.at(-1).x - me.x, T.at(-1).z - me.z) > .45) { T.push({ x: me.x, z: me.z }); if (T.length > 90) T.shift(); }
    c.hand(this.hand); let back = riding ? 2.7 : 1.1; const lead = riding ? c.ridden().speed : c.walker().speed;
    for (const l of [...this.list]) {
      const A = l.A, horse = !!A.neck, size = horse ? A.size : A.root.scale.x; if (A.dead) { this.free(l, true); continue; } l.t += dt; let want = 0, dir = null;
      if (l.tie && A.act?.room) { c.drive(A, dt, ...A.act.f(A, A.act, dt)); continue; } // a step over for the hooves, knot and all
      if (l.tie) { const d = hyp(l.tie.x - A.pos.x, l.tie.z - A.pos.z), r = horse || A.rig.ox ? 1.9 : 1.3; if (d > r) { want = Math.min(2, (d - r) * 1.4 + .4); dir = Math.atan2(l.tie.x - A.pos.x, l.tie.z - A.pos.z); } }
      else {
        // the point in your tracks where this one should be
        let need = back, px = me.x, pz = me.z, i = T.length - 1; for (; i >= 0 && need > 0; i--) { const s = hyp(T[i].x - px, T[i].z - pz); if (s >= need) { const k = need / s; px += (T[i].x - px) * k; pz += (T[i].z - pz) * k; need = 0; break; } need -= s; px = T[i].x; pz = T[i].z; } if (need > 0) { const d = hyp(A.pos.x - px, A.pos.z - pz) || 1; px += (A.pos.x - px) / d * Math.min(need, d); pz += (A.pos.z - pz) / d * Math.min(need, d); }
        if (!riding && !c.gate(me, 4)) { const y = c.walker().yaw, k = (this.active.indexOf(l) % 2 ? -1 : 1) * (horse ? 1.25 : A.rig.ox ? 1.35 : .75); px += Math.cos(y) * k; pz -= Math.sin(y) * k; } const d = hyp(px - A.pos.x, pz - A.pos.z), top = horse ? 11.4 : A.rig.ox ? 5.6 : 6.4; l.gap = hyp(me.x - A.pos.x, me.z - A.pos.z) - back; if (d > .7 || lead > .5 && d > .35) { want = Math.min(top, lead * .8 + d * (horse ? 1.1 : 1.3)); dir = Math.atan2(px - A.pos.x, pz - A.pos.z); } if (A.balk === 2) { want = A.step || 0; dir = A.eye ?? A.yaw; } else if (A.balk) { want = 0; dir = Math.atan2(me.x - A.pos.x, me.z - A.pos.z); } back += horse ? 2.3 * size + .3 : A.rig.ox ? 1.45 * size : 1.35;
        if (l.gap > (l.cart ? 24 : 15)) { this.free(l, true); c.toast('The rope slipped!'); continue; }
      }
      if (horse) { const eat = want < .1 && l.t > 3 && A.turf && (l.still = (l.still || 0) + dt) > 5 && (!A.tame || (A.fed ?? 1) <= .50); A.graze += ((eat ? 1 : 0) - A.graze) * Math.min(1, dt * 2); if (A.graze > .7) A.fed = Math.min(1, (A.fed ?? 1) + dt / 40); if (want > .1) l.still = 0; c.drive(A, dt, want, dir); } else A.hand = { want, dir };
          }
  }
  /** after everyone has moved, so the rope starts in the palm and ends on the neck */
  draw() { if (!this.list.length) return; this.c.hand(this.hand); for (const l of this.list) { const A = l.A, horse = !!A.neck, size = horse ? A.size : A.root.scale.x, from = l.tie ? this.tmp ??= new V() : this.hand; if (l.tie) from.set(l.tie.x, l.tie.y, l.tie.z); const n = this.neck(A, this.n2 ??= new V()); if (horse && A.tk && A.bit) { A.chin(n); const g = from.distanceTo(n), d = (this.n3 ??= new V()).copy(from).sub(n).setY(0).normalize(); l.rope.clip(from, n, Math.max(.05, Math.min(.75, 1.0 - g * .16)), d); continue; } const gap = from.distanceTo(n); l.rope.taut(from, n, Math.max(.05, Math.min(.75, 1.0 - gap * .16)), A.yaw, horse ? size : (A.rig.ox ? .60 : .42) * size); } }
  /** what the action button offers while someone is on the rope */
  actions(near, R) {
    const c = this.c; for (const l of this.list) if (l.tie) near(l.A.pos.x, l.A.pos.z, 2.6, `Untie ${this.name(l.A)}`, () => this.untie(l)); if (!this.active.length) return; const p = c.post(R); if (p) near(p.x, p.z, 2.4, 'Tie up here', () => this.tieTo(p));
  }
}
