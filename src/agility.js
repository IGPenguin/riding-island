// On-foot agility and stealth: crouch to sneak, hold to go prone, sprint into a slide or a prone leap,
// and vault low walls, fences, and ruins cleanly without breaking stride.
import * as THREE from 'three';
import { height, offshore } from './island.js';
import { keys, palm } from './rider.js';
const V = THREE.Vector3, { sin, cos, abs, min, max, hypot, atan2, PI } = Math, { clamp, lerp, damp } = THREE.MathUtils;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const wrap = a => atan2(sin(a), cos(a));
const oA = new V(), oB = new V(), pTmp = new V();

/** holds crouch/prone stance, sprint slide, sprint prone leap, and obstacle vaults */
export class Agility {
  constructor(s) {
    this.s = s; this.c = s.c;
    this.stance = 'stand'; // 'stand' | 'crouch' | 'prone'
    this.move = null; // null | { k: 'slide'|'dive'|'vault', ... }
    this.holdT = 0; this.down = false; this.fired = false; this.sprint0 = false; this.holdSprint = false;
    this.camY = 0; this.stealthK = 1; this.puffT = 0; this.el = null;
  }
  get active() { return !!this.move; }
  get low() { return this.stance !== 'stand' || this.move?.k === 'slide' || this.move?.k === 'dive'; }
  /** detection multiplier for animals (lower = harder to spook/notice) */
  stealth() { return this.stealthK * (1 - 1.4 * (this.s?.ward?.k('sneak') || 0)); }
  /** footstep noise multiplier */
  noise() { return this.stance === 'prone' ? .12 : this.stance === 'crouch' ? .42 : 1; }
  /** bow sway multiplier (lower = steadier) */
  aimSteady() { return this.stance === 'prone' ? .38 : this.stance === 'crouch' ? .62 : 1; }
  /** camera vertical offset (negative lowers camera) */
  camDrop() { return this.camY; }
  /** speed cap when sneaking or crawling */
  speedCap() { return this.stance === 'prone' || this.c.rider.flat > .3 ? .74 : this.stance === 'crouch' ? 1.55 : 99; }
  /** reset stance and moves (on mount, rest, swim, etc.) */
  clear() {
    this.stance = 'stand'; this.move = null; this.down = false; this.fired = false; this.holdT = 0; this.holdSprint = false;
    this.setRing(0); this.c.rider.flat = 0;
  }
  stopSprint(I) { I.toggleGallop = false; I.gallop = false; this.holdSprint = true; }
  setRing(p) {
    const e = this.el ??= document.getElementById('bCrouch'); if (!e) return;
    e.style.setProperty('--p', p > .02 ? p.toFixed(3) : '0');
    e.classList.toggle('ring', p > .02);
  }
  /** called every on-foot frame from main.js before rider.walk */
  step(dt, t, { ground, floor, dep, S_, hot }) {
    const s = this.s, c = this.c, R = c.rider, I = c.input;
    const blocked = !c.playing() || c.mode() !== 'walk' || s.rest || s.busy > 0 || s.panel || s.open || s.fish.on || s.ranch.mode || s.ring.on || s.cook.run || s.care.g || s.body.g || s.family.still || s.healer.sit || s.spring?.on || !!c.combo() || dep > .72;
    if (blocked) {
      if (this.stance !== 'stand' || this.move) this.clear();
      this.smooth(dt); return false;
    }
    if (this.low) s.hands.jotT = 0; // the diary can wait until she stands
    // button state: touch #bCrouch, keyboard ControlLeft/ControlRight, gamepad crouch
    const pressed = !I.frozen && (I.crouchB || I.keys.has('ControlLeft') || I.keys.has('ControlRight') || I.crouchPad);
    if (pressed && !this.down) {
      this.down = true; this.holdT = 0; this.fired = false;
      this.sprint0 = !this.move && ground && dep < .35 && R.speed > 3.7 && this.stance === 'stand';
    }
    if (this.down) {
      this.holdT += dt;
      const lim = this.sprint0 ? .18 : .34;
      this.setRing(this.fired ? 0 : clamp((this.holdT - .05) / (lim - .05), 0, 1));
      if (!this.fired && this.holdT >= lim) {
        this.fired = true; this.setRing(0);
        if (this.sprint0) this.startDive(R, c);
        else if (!this.move) {
          this.stance = this.stance === 'prone' ? 'stand' : 'prone';
          if (this.stance !== 'stand') this.stopSprint(I);
          c.sound.rustle();
        }
      }
      if (!pressed) {
        this.down = false; this.setRing(0);
        if (!this.fired && !this.move) {
          if (this.sprint0 && R.speed > 3.3 && ground && dep < .35) this.startSlide(R, c);
          else {
            this.stance = this.stance === 'stand' ? 'crouch' : 'stand';
            if (this.stance !== 'stand') this.stopSprint(I);
            c.sound.tick?.();
          }
        }
        this.fired = false; this.holdT = 0;
      }
    } else this.setRing(0);

    // only a fresh sprint press pops back up out of crouch/prone (disabling sprint on slide/dive keeps crouch/prone)
    if (!I.gallop) this.holdSprint = false;
    const mag = hypot(I.x, I.y);
    if (!this.move && I.gallop && !this.holdSprint && mag > .35 && this.stance !== 'stand' && !this.down) {
      this.stance = 'stand';
    }
    // jump from crouch/prone stands up; jump while standing checks for an obstacle vault first
    if (I.jumpNow && !this.move) {
      if (this.stance !== 'stand') {
        this.stance = 'stand'; I.jumpNow = false; c.sound.rustle();
      } else if (ground && dep < .35) {
        const v = this.findVault(R, S_);
        if (v) { this.startVault(R, v, c); I.jumpNow = false; }
      }
    } else if (I.jumpNow && this.move?.k === 'slide') {
      // jump-cancel out of a slide into a quick stand/hop
      this.move = null; this.stance = 'stand'; R.vy = 3.6; I.jumpNow = false; c.sound.rustle();
    }

    let handled = false;
    if (this.move) {
      if (this.move.k === 'slide') handled = this.stepSlide(dt, t, R, floor, dep, S_, hot);
      else if (this.move.k === 'dive') handled = this.stepDive(dt, t, R, floor, dep, S_, hot);
      else if (this.move.k === 'vault') handled = this.stepVault(dt, t, R, c);
    }
    this.smooth(dt);
    return handled;
  }
  smooth(dt) {
    const k = this.move?.k;
    const drop = k === 'slide' ? -.66 : k === 'dive' ? -.58 : this.stance === 'prone' ? -.86 : this.stance === 'crouch' ? -.42 : 0;
    const st = k === 'slide' || k === 'dive' ? .75 : this.stance === 'prone' ? .28 : this.stance === 'crouch' ? .52 : 1;
    this.camY = damp(this.camY, drop, 9, dt);
    this.stealthK = damp(this.stealthK, st, 7, dt);
  }
  // ---- sprint-to-crouch slide ----
  startSlide(R, c) {
    const spd = max(6.3, R.speed * 1.15);
    this.move = { k: 'slide', t: 0, dur: .62, spd, yaw: R.yaw, leg: (R.phase % 1) < .5 ? 1 : 0 };
    this.stance = 'crouch'; this.puffT = 0; this.stopSprint(c.input);
    c.sound.burst(340, .18, .14, 'bandpass', .7, 180);
    c.fx.dust(R.pos.x, R.pos.y + .05, R.pos.z, { x: -sin(R.yaw) * 1.6, z: -cos(R.yaw) * 1.6 }, 5);
    c.input.rumble(.25, 70);
  }
  stepSlide(dt, t, R, floor, dep, S_, hot) {
    const m = this.move, c = this.c, I = c.input;
    m.t += dt;
    // slight steering during slide
    if (hypot(I.x, I.y) > .25) {
      const want = atan2(-I.x, I.y) + c.camYaw();
      m.yaw += clamp(wrap(want - m.yaw), -1.3, 1.3) * dt * 1.6;
    }
    const sx = sin(m.yaw), sz = cos(m.yaw);
    const slope = (height(R.pos.x + sx * .5, R.pos.z + sz * .5) - height(R.pos.x - sx * .5, R.pos.z - sz * .5));
    // downhill extends slide slightly; uphill brakes harder
    const drag = clamp(7.2 + slope * 8.5 + dep * 6, 3.2, 13.5);
    m.spd = max(0, m.spd - drag * dt);
    const ox = R.pos.x, oz = R.pos.z;
    R.pos.x += sx * m.spd * dt; R.pos.z += sz * m.spd * dt;
    if (hot(R.pos, ox, oz)) { m.spd = 0; this.move = null; return false; }
    this.collide(R, S_);
    const gy = R.ground ? R.ground(R.pos.x, R.pos.z) : height(R.pos.x, R.pos.z);
    R.vy -= 13 * dt; R.pos.y += R.vy * dt;
    if (R.pos.y <= max(gy, floor) + .04) { R.pos.y = max(gy, floor); R.vy = 0; }
    R.yaw = m.yaw; R.speed = m.spd;
    R.root.position.copy(R.pos); R.root.rotation.set(0, R.yaw, 0);
    R.aloft = max(0, R.pos.y - gy); R.deep = dep;
    const u = clamp(m.t / m.dur, 0, 1);
    R.slidePose(u, m.leg, slope);
    if ((this.puffT -= dt) < 0 && m.spd > 1.4 && R.aloft < .08) {
      this.puffT = .075;
      if (dep > .04) c.fx.splash(R.pos.x, R.pos.y + dep, R.pos.z, pTmp.set(sx, 0, sz), m.spd * .6, .5);
      else c.fx.dust(R.pos.x, R.pos.y + .04, R.pos.z, { x: -sx * .8, z: -sz * .8 }, 2);
    }
    if (m.t >= m.dur || m.spd < 1.1 || dep > .6) {
      this.move = null; this.stance = dep > .55 ? 'stand' : 'crouch';
    }
    return true;
  }
  // ---- sprint-to-prone leap (dolphin dive) ----
  startDive(R, c) {
    const spd = max(6.4, R.speed * 1.12);
    this.move = { k: 'dive', t: 0, vx: sin(R.yaw) * spd, vz: cos(R.yaw) * spd, vy: 3.15, yaw: R.yaw, landed: 0, skid: 0 };
    this.stance = 'prone'; this.stopSprint(c.input);
    R.vy = 3.15;
    c.sound.burst(380, .14, .16, 'bandpass', .8, 220);
    c.fx.dust(R.pos.x, R.pos.y + .06, R.pos.z, { x: -sin(R.yaw), z: -cos(R.yaw) }, 5);
    c.input.rumble(.3, 80);
  }
  stepDive(dt, t, R, floor, dep, S_, hot) {
    const m = this.move, c = this.c;
    m.t += dt;
    const ox = R.pos.x, oz = R.pos.z;
    if (!m.landed) {
      m.vy -= 13.5 * dt;
      R.pos.x += m.vx * dt; R.pos.z += m.vz * dt; R.pos.y += m.vy * dt;
      m.vx *= exp(-1.1 * dt); m.vz *= exp(-1.1 * dt);
    } else {
      m.skid += dt;
      const dampK = exp(-8.5 * dt);
      m.vx *= dampK; m.vz *= dampK;
      R.pos.x += m.vx * dt; R.pos.z += m.vz * dt;
      R.pos.y = max(R.ground ? R.ground(R.pos.x, R.pos.z) : height(R.pos.x, R.pos.z), floor);
    }
    if (hot(R.pos, ox, oz)) { this.move = null; this.stance = 'stand'; return false; }
    this.collide(R, S_);
    const gy = max(R.ground ? R.ground(R.pos.x, R.pos.z) : height(R.pos.x, R.pos.z), floor);
    if (!m.landed && m.t > .08 && R.pos.y <= gy + .03 && m.vy <= 0) {
      R.pos.y = gy; m.vy = 0; m.landed = 1; m.skid = 0;
      c.sound.thud(); c.jolt?.(.22); c.input.rumble(.45, 110);
      if (dep > .08) c.fx.burst(R.pos.x, R.pos.y + dep, R.pos.z, 14);
      else c.fx.dust(R.pos.x, R.pos.y + .05, R.pos.z, { x: m.vx * .3, z: m.vz * .3 }, 8);
    }
    R.vy = m.vy; R.yaw = m.yaw; R.speed = hypot(m.vx, m.vz);
    R.root.position.copy(R.pos); R.root.rotation.set(0, R.yaw, 0);
    R.aloft = max(0, R.pos.y - gy); R.deep = dep;
    const airU = clamp(m.t / .44, 0, 1), landU = m.landed ? clamp(m.skid / .30, 0, 1) : 0;
    const slope = (height(R.pos.x + sin(m.yaw) * .5, R.pos.z + cos(m.yaw) * .5) - height(R.pos.x - sin(m.yaw) * .5, R.pos.z - cos(m.yaw) * .5));
    R.divePose(airU, landU, slope);
    if (m.landed && m.skid >= .30 || m.t > 1.8 || dep > .65) {
      this.move = null; this.stance = dep > .55 ? 'stand' : 'prone';
    }
    return true;
  }
  /** standard horizontal pushout during slide/dive */
  collide(R, S_) {
    const s = this.s, herd = this.c.herd();
    for (let i = S_.length + herd.length - 1; i >= 0; i--) {
      const H = herd[i - S_.length], o = H ? H.pos : S_[i];
      const dx = R.pos.x - o.x, dz = R.pos.z - o.z, m = (H ? .52 * H.size : o.r) + .24;
      if (!H && (o.climb || o.rock && o.top < R.pos.y + .25) || o.top < R.pos.y || dx > m || dx < -m || dz > m || dz < -m) continue;
      const d = hypot(dx, dz); if (d < m && d > 0) { R.pos.x += dx / d * (m - d); R.pos.z += dz / d * (m - d); }
    }
    if (R.pos.y - height(R.pos.x, R.pos.z) < .3) s.ranch.block(R.pos, .30); else s.stable.block(R.pos, .30);
    s.lean(R.pos, .22); this.c.sights.light.hold(R.pos); if (s.stable.L.length) s.stable.block(R.pos, .30, true);
  }
  // ---- obstacle vaulting ----
  /** find a vaultable fence, wall, ruin, jump, or log directly ahead of the rider */
  findVault(R, S_) {
    const s = this.s, c = this.c, p = R.pos, fx = sin(R.yaw), fz = cos(R.yaw);
    let best = null, bestD = 1.55;
    const consider = (d, cx, cz, topY, nx, nz, thick) => {
      if (d < .12 || d >= bestD) return;
      const relH = topY - p.y;
      if (relH < .40 || relH > 1.54) return;
      // ensure we cross from this side to the far side cleanly
      const dot = fx * nx + fz * nz;
      if (dot < .42) return;
      const distOut = d + thick + .58;
      const lx = p.x + fx * distOut, lz = p.z + fz * distOut;
      const ly = R.ground ? R.ground(lx, lz) : height(lx, lz);
      if (offshore(lx, lz) > 1.5 || ly - p.y < -2.6 || ly - p.y > 1.15) return;
      if (c.volcano?.tooHot(lx, lz, .4)) return;
      // check landing spot isn't inside a tall solid
      for (const o of S_) {
        if (o.climb || o.low || o.top && o.top < ly + .3) continue;
        const oh = o.h ?? (o.top ? o.top - height(o.x, o.z) : 3);
        if (oh < .45) continue;
        if (hypot(lx - o.x, lz - o.z) < o.r + .24) return;
      }
      bestD = d;
      best = {
        d, h: relH, topY,
        hand: new V(cx, topY, cz),
        to: new V(lx, ly, lz),
        yaw: atan2(nx, nz),
      };
    };
    // 1. Ranch fences, closed gates, roundpen rails
    const segTest = (a, b, h, thick = .14) => {
      const ex = b.x - a.x, ez = b.z - a.z, len2 = ex * ex + ez * ez; if (len2 < .01) return;
      const len = Math.sqrt(len2);
      // intersect ray p + t*(fx,fz) with segment a..b
      const den = fx * ez - fz * ex; if (abs(den) < .05) return;
      const dx = a.x - p.x, dz = a.z - p.z;
      const t = (dx * ez - dz * ex) / den, u = (dx * fz - dz * fx) / den;
      if (t < .18 || t > bestD || u < -.04 || u > 1.04) return;
      const cx = a.x + ex * clamp(u, 0, 1), cz = a.z + ez * clamp(u, 0, 1);
      // normal pointing away from rider
      let nx = -ez / len, nz = ex / len;
      if (nx * fx + nz * fz < 0) { nx = -nx; nz = -nz; }
      consider(t, cx, cz, height(cx, cz) + h, nx, nz, thick);
    };
    for (const q of s.ranch.segs) {
      if (q.open) continue;
      if (abs((q.a.x + q.b.x) * .5 - p.x) > 8 || abs((q.a.z + q.b.z) * .5 - p.z) > 8) continue;
      segTest(q.a, q.b, q.ring ? 1.42 : 1.02, .16);
    }
    // 2. Stable inner stall walls & closed stall doors (low walls <= 1.45m; outer walls 2.1m are too tall)
    for (const b of s.stable.L) {
      if (abs(b.x - p.x) > 16 || abs(b.z - p.z) > 16) continue;
      for (const w of b.walls) {
        if (w.h > 1.48 || w.d && w.d.open) continue;
        segTest(w.a, w.b, w.h, .16);
      }
    }
    // 3. Built jumps, ride jumps, tall hauled/fallen logs
    for (const L of c.logs()) {
      const v = L.userData;
      if (v.fence || abs(L.position.x - p.x) + abs(L.position.z - p.z) > (v.half || 2) * 1.5 + 3) continue;
      const h = v.built ? .82 : v.ride ? .78 : v.top || 0;
      if (h < .42 || h > 1.48) continue;
      L.worldToLocal(oA.copy(p));
      L.worldToLocal(oB.set(p.x + fx, p.y, p.z + fz));
      const dz = oB.z - oA.z; if (abs(dz) < .35) continue;
      const d = -oA.z / dz; if (d < .18 || d > bestD) continue;
      const lx = oA.x + (oB.x - oA.x) * d; if (abs(lx) > (v.half || 1.7) + .1) continue;
      const wp = L.localToWorld(oB.set(lx, h, 0));
      const n = oA.set(0, 0, oA.z > 0 ? -1 : 1).transformDirection(L.matrixWorld);
      consider(d, wp.x, wp.z, wp.y, n.x, n.z, v.built ? .28 : .22);
    }
    // 4. Low stone walls, temple remains, ruins, sheepfold walls, drums, altars, carts, rails
    for (const o of S_) {
      if (o.tree || o.fell || o.thorn || o.climb || o.rock && !o.vault) continue;
      const h = o.h ?? (o.top ? o.top - height(o.x, o.z) : 0);
      if (h < .42 || h > 1.52 || o.r > 1.55) continue;
      const ox = o.x - p.x, oz = o.z - p.z;
      const along = ox * fx + oz * fz;
      if (along < .15 || along > bestD + o.r) continue;
      const side = abs(ox * fz - oz * fx);
      if (side > o.r + .32) continue;
      const d = max(.18, along - o.r);
      const l = hypot(ox, oz) || 1;
      const base = height(o.x, o.z);
      consider(d, o.x, o.z, o.top ?? base + h, ox / l, oz / l, o.r * 1.45);
    }
    return best;
  }
  startVault(R, v, c) {
    const far = hypot(v.to.x - R.pos.x, v.to.z - R.pos.z) || 1, dur = clamp(far / clamp(R.speed, 2.7, 4.6), .56, .86);
    const side = (R.phase % 1) < .5 ? 1 : -1;
    const two = v.h > 1.12 || R.speed < 2.2;
    const over = clamp((v.d + .06) / far, .26, .62); // when the rail is under her
    this.move = {
      k: 'vault', t: 0, dur,
      p0: R.pos.clone(), p1: v.to.clone(),
      hand: v.hand.clone(), over, top: v.topY, h: v.h,
      yaw0: R.yaw, yaw1: R.yaw + wrap(v.yaw - R.yaw) * .45,
      spd0: R.speed, side, two,
    };
    c.sound.burst(320, .12, .14, 'bandpass', .9, 200);
    c.input.rumble(.25, 65);
  }
  stepVault(dt, t, R, c) {
    const m = this.move;
    m.t += dt;
    const u = clamp(m.t / m.dur, 0, 1);
    const ease = lerp(u, ss(0, 1, u), clamp(1.15 - m.spd0 * .2, .1, .7));
    const x = lerp(m.p0.x, m.p1.x, ease), z = lerp(m.p0.z, m.p1.z, ease);
    const baseY = lerp(m.p0.y, m.p1.y, ease);
    // her hips pass a hand's breadth over the rail, not her boots: the hand carries her across
    const o = m.over, arc = max(.12, m.top - .44 - baseY) * (u < o ? sin(PI / 2 * u / o) : cos(PI / 2 * (u - o) / (1 - o)));
    R.pos.set(x, baseY + arc, z);
    R.yaw = m.yaw0 + wrap(m.yaw1 - m.yaw0) * ease;
    R.vy = 0; R.aloft = arc; R.deep = 0;
    R.root.position.copy(R.pos); R.root.rotation.set(0, R.yaw, 0);
    this.vaultPose(R, u, m);
    if (u >= 1) {
      R.pos.copy(m.p1);
      R.speed = max(m.spd0 * .88, 2.4);
      R.dipV += 2.2;
      c.sound.thud();
      c.fx.dust(R.pos.x, R.pos.y + .04, R.pos.z, { x: sin(R.yaw) * .6, z: cos(R.yaw) * .6 }, 4);
      this.move = null;
    }
    return true;
  }
  /** one hand on the rail (two on a high one), hips over it, both legs swung past on the other side, and down into the knees */
  vaultPose(R, u, m) {
    const o = m.over, sd = m.side, q = u < o ? u / o * .5 : .5 + (u - o) / (1 - o) * .5, K = r => keys(q, r); /* q: .5 is over the rail */
    R.begin('vault', 'ground'); R.plant = null; R.settle = .10;
    const [hy, hz, px, rz, tx, ry] = K([[0, .92, 0, .16, 0, .14, 0], [.16, .80, -.04, .34, .08, .26, .05], [.34, .84, .02, .46, .34, .30, .20], [.50, .79, .05, .44, .62, .22, .30], [.66, .84, .02, .24, .34, .18, .16], [.84, .88, -.02, .14, .06, .16, .04], [.94, .72, -.06, .34, 0, .26, 0], [1, .84, -.03, .22, 0, .18, 0]]), k = m.two ? .62 : 1;
    R.hips.position.set(-sd * .10 * rz * k, hy, hz); R.hips.rotation.set(px, -sd * ry * .6, sd * rz * k); R.torso.rotation.set(tx, sd * ry * .5, sd * rz * .30 * k); R.head.rotation.set(-px * .7 - tx * .3, 0, -sd * rz * .75 * k);
    const gy = height(R.pos.x, R.pos.z) - R.pos.y;
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, near = s === sd; /* the leg on the side they swing to goes first */
      const [x, y, z, a] = near ? K([[0, .02, .10, .10, 0], [.16, .06, .34, .34, .2], [.34, .30, .52, .26, .5], [.50, .46, .62, .20, .7], [.66, .24, .44, .26, .3], [.84, .06, .16, .20, -.15], [.94, .02, .10, .10, 0], [1, .02, .10, .06, 0]]) : K([[0, .02, .10, -.10, .3], [.16, .02, .16, -.34, .95], [.34, .22, .50, -.30, 1.1], [.50, .38, .60, -.12, .9], [.66, .26, .50, -.04, .7], [.84, .06, .30, -.10, .5], [.94, .02, .12, -.12, .2], [1, .02, .10, -.08, 0]]);
      R.foot(i, new V(sd * x * k + s * .085, max(gy + .0997, y), z), new V(sd * .35 * rz + s * .14, .25, 1), a, s * .08);
    }
    const hold = m.two ? [0, 1] : [sd > 0 ? 0 : 1], on = q > .17 && q < .70;
    for (const i of [0, 1]) {
      const s = i ? 1 : -1;
      if (on && hold.includes(i)) { const p = R.own(m.hand); p.y += .045; p.x = m.two ? s * .20 : clamp(p.x, -.34, .34) * .3 - sd * .20; R.hold(i, p, palm(i, new V(0, -1, .05), new V(s * .35, 0, 1)), 'flat', new V(s * .7, .1, -.8), true); }
      else { const w = ss(.10, .45, q) * ss(1, .70, q); R.swing(i, hold.includes(i) ? (q < .5 ? .5 : -.75 * ss(1, .74, q)) : .15 - .35 * w, .45 + .35 * w, .18 + .95 * w * k); }
    }
  }
  /** on soft feet: short steps on bent legs, hips level, hands ready. Standing still she squats over the boots she stands on */
  sneakPose(R, dt, v, t) {
    const go = R.go; R.go = false; if (R.up || R.deep > 1.05 || !(go ? v > .14 : v > .26)) { R.walk(dt, R.up || R.deep > 1.05 ? v : min(v, .1), t); if (R.up || R.deep > 1.05) return; R.go = false; R.act = 'crouch'; R.settle = .22; R.hips.position.y -= .30; R.hips.position.z -= .07; R.hips.rotation.x += .36; R.torso.rotation.x += .24; R.head.rotation.x -= .50; for (const i of [0, 1]) { R.leg[i].pole.x += (i ? 1 : -1) * .16; if (!R.cmd[i].q) R.swing(i, .50, .72 + .02 * sin(t * 1.5), .20, .10); } return; }
    R.go = true; const L = .50 + .36 * v, beta = .60, G = L * beta, dir = R.dir, cd = cos(dir), sd = sin(dir); R.phase = (R.phase + v / L * dt) % 1; const ph = R.phase, w = cos((ph - .03) * 2 * PI); R.begin('crouchGo', 'ground'); R.plant = null; R.st = null; R.settle = .20; R.down = [0, 0];
    R.hips.position.set(cos((ph - beta / 2) * 2 * PI) * -.030, .705 - cos(4 * PI * (ph - .06)) * .008 - R.dip, -.05); R.hips.rotation.set(.40, w * .10 + R.spin * .02, 0, 'YXZ'); R.torso.rotation.set(.30 + sin(t * 1.5) * .008, -w * .14 + R.spin * .03, 0); R.head.rotation.set(-.60, w * .05 + R.spin * .05, 0);
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, p = (ph + i * .5) % 1; let z, y = .0997, a = 0;
      if (p < beta) { const q = p / beta; R.down[i] = 1; z = G * (.62 - q); a = .75 * ss(.60, 1, q); y += .10 * ss(.60, 1, q); }
      else { const q = (p - beta) / (1 - beta), e = ss(0, 1, q); z = lerp(-G * .38, G * .62, e); a = lerp(.75, -.05, ss(0, .7, q)); y += lerp(.10, 0, e) + sin(PI * q) * .115; }
      const x = s * .098 + z * sd; z *= cd; R.foot(i, new V(x, y + R.lay(x, z), z - .03), new V(s * .26, .04, 1), a * max(0, cd), s * .10 + dir * .25, max(0, a) * .8); R.swing(i, .46 - cos((ph + i * .5) * 2 * PI) * .15, 1.05, .20, .16);
    }
    R.weigh(dt, v);
  }
}
const exp = Math.exp;
