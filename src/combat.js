import * as THREE from 'three';
import { frame, palm } from './rider.js';
import { height, offshore } from './island.js';

const V = THREE.Vector3, Q = THREE.Quaternion, E = THREE.Euler;
const { sin, cos, abs, min, max, hypot, atan2, PI, exp } = Math;
const { clamp, lerp, damp } = THREE.MathUtils;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const wrap = a => atan2(sin(a), cos(a));
const MELEE = new Set(['axe', 'shovel', 'cutlass', 'machete', 'pike', 'pickaxe', 'stick']);

const _v0 = new V(), _v1 = new V(), _v2 = new V(), _v3 = new V(), _v4 = new V();
const _q0 = new Q(), _q1 = new Q(), _e0 = new E();
const _up = new V(0, 1, 0);

function makeReticle() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const g = cv.getContext('2d'), c = 64;
  g.clearRect(0, 0, 128, 128);
  g.save();
  g.shadowColor = 'rgba(20, 14, 6, 0.72)';
  g.shadowBlur = 10;
  // outer diamond
  g.beginPath();
  g.moveTo(c, 12); g.lineTo(116, c); g.lineTo(c, 116); g.lineTo(12, c); g.closePath();
  g.strokeStyle = '#f6e7c4';
  g.lineWidth = 5;
  g.stroke();
  // golden inner ring
  g.beginPath();
  g.arc(c, c, 24, 0, PI * 2);
  g.strokeStyle = '#f0be56';
  g.lineWidth = 3.5;
  g.stroke();
  // crisp center pip
  g.beginPath();
  g.arc(c, c, 5.5, 0, PI * 2);
  g.fillStyle = '#fff7e0';
  g.fill();
  g.restore();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(.44, .44, 1);
  sp.renderOrder = 999;
  sp.frustumCulled = false;
  sp.visible = false;
  return sp;
}

export class Combat {
  constructor(s) {
    this.s = s;
    this.c = s.c;
    this.locked = null;
    this.dodgeMove = null;
    this.iframes = 0;
    this.carrying = null;
    this.thrownBodies = [];
    this.takedown = null;
    this._reel = null;
    this.down = false;
    this.holdT = 0;
    this.fired = false;
    this.exhaustT = 0;
    this.puffT = 0;
    this._side = 1;
    this._el = null;
    this._biasYaw = 0;
    this._biasPitch = .18;
    this._biasOut = { yaw: 0, pitch: .18 };
    this._tickT = -1;
    this.reticle = makeReticle();
    s.group?.add(this.reticle);
  }

  allPirates() {
    const P = this.s.pirates;
    return P?.all?.() || P?.list || P?.pirates || [];
  }

  inCombat() {
    if (this.locked && (this.locked.state !== 'alive' || this.locked === this.carrying)) this.unlock();
    return !!(this.locked && this.locked.state === 'alive') || (this.s.pirates?.hostileNear?.(this.c.me(), 24) || false);
  }

  lockTarget(e) {
    if (!e || e.state !== 'alive' || e === this.carrying) return false;
    this.locked = e;
    const me = this.c.me();
    this._biasYaw = this.c.camYaw?.() ?? atan2(e.pos.x - me.x, e.pos.z - me.z);
    this._biasPitch = this.c.pitch?.() ?? .18;
    this.reticle.position.set(e.pos.x, e.pos.y + 1.25, e.pos.z);
    this.reticle.visible = true;
    this.c.sound?.tick?.();
    return true;
  }

  unlock() {
    this.locked = null;
    if (this.reticle) this.reticle.visible = false;
  }

  toggleLock() {
    if (this.locked) {
      this.unlock();
      this.c.sound?.tick?.();
      return false;
    }
    const me = this.c.me(), cy = this.c.camYaw?.() ?? this.c.rider.yaw;
    const fx = sin(cy), fz = cos(cy);
    let best = null, bestScore = 1e9;
    for (const p of this.allPirates()) {
      if (!p || p.state !== 'alive' || p === this.carrying) continue;
      const dx = p.pos.x - me.x, dz = p.pos.z - me.z, d = hypot(dx, dz);
      if (d > 26 || d < .05) continue;
      const dot = (dx * fx + dz * fz) / d;
      if (dot < .15) continue;
      const score = d + (1 - dot) * 10;
      if (score < bestScore) { bestScore = score; best = p; }
    }
    if (best) return this.lockTarget(best);
    return false;
  }

  pickScreen(clientX, clientY) {
    const cam = this.c.camera, me = this.c.me();
    if (!cam) return false;
    const w = window.innerWidth || 1, h = window.innerHeight || 1;
    let best = null, bestPx = 56, bestD = 1e9;
    for (const p of this.allPirates()) {
      if (!p || p.state !== 'alive' || p === this.carrying) continue;
      const d = hypot(p.pos.x - me.x, p.pos.z - me.z);
      if (d > 28) continue;
      let px = 1e9;
      for (const oy of [1.15, 1.60]) {
        _v0.set(p.pos.x, p.pos.y + oy, p.pos.z).project(cam);
        if (_v0.z < -1 || _v0.z > 1) continue;
        const sx = (_v0.x * .5 + .5) * w, sy = (-.5 * _v0.y + .5) * h;
        const q = hypot(sx - clientX, sy - clientY);
        if (q < px) px = q;
      }
      if (px <= 56 && (px < bestPx - 4 || abs(px - bestPx) <= 4 && d < bestD)) {
        bestPx = px; bestD = d; best = p;
      }
    }
    if (best) { this.lockTarget(best); return true; }
    if (this.locked) { this.unlock(); return true; }
    return false;
  }

  cameraBias(dt = .016) {
    const e = this.locked;
    if (!e) return null;
    const me = this.c.me();
    const dx = e.pos.x - me.x, dz = e.pos.z - me.z, dh = hypot(dx, dz);
    if (e.state !== 'alive' || e === this.carrying || dh > 32) {
      this.unlock();
      return null;
    }
    const wantYaw = atan2(dx, dz);
    const dy = (e.pos.y + 1.15) - (me.y + 1.35);
    const wantPitch = clamp(atan2(-dy, max(dh, .5)) + .16, -.18, .55);
    const k = 1 - exp(-7.5 * max(dt, .001));
    this._biasYaw = wrap(this._biasYaw + wrap(wantYaw - this._biasYaw) * k);
    this._biasPitch = damp(this._biasPitch, wantPitch, 6.5, dt);
    this._biasOut.yaw = this._biasYaw;
    this._biasOut.pitch = this._biasPitch;
    return this._biasOut;
  }

  setRing(p) {
    const e = this._el ??= document.getElementById('bCrouch');
    if (!e) return;
    e.style.setProperty('--p', p > .02 ? p.toFixed(3) : '0');
    e.classList.toggle('ring', p > .02);
  }

  syncButton(combat) {
    const e = this._el ??= document.getElementById('bCrouch');
    if (!e) return;
    const sp = e.querySelector('span');
    if (!combat) return;
    const label = this.dodgeMove?.roll || (this.down && this.holdT >= .14) ? 'Roll' : 'Dodge';
    if (sp && sp.textContent !== label) sp.textContent = label;
  }

  tickWorld(dt, t) {
    if (t !== undefined && t === this._tickT) return;
    if (t !== undefined) this._tickT = t;
    this.iframes = max(0, this.iframes - dt);
    if (this.exhaustT > 0) this.exhaustT = max(0, this.exhaustT - dt);
    if (this.locked) {
      const e = this.locked, me = this.c.me();
      if (e.state !== 'alive' || e === this.carrying || hypot(e.pos.x - me.x, e.pos.z - me.z) > 32) {
        this.unlock();
      } else {
        this.reticle.position.set(e.pos.x, e.pos.y + 1.25, e.pos.z);
        this.reticle.visible = true;
        const pulse = .42 + sin((t || 0) * 6.5) * .035;
        this.reticle.scale.set(pulse, pulse, 1);
      }
    } else if (this.reticle.visible) {
      this.reticle.visible = false;
    }
    this.stepReel(dt);
    this.stepThrown(dt);
  }

  update(dt, t) {
    this.tickWorld(dt, t);
    if (this.carrying && (this.c.mode() !== 'walk' || this.s.rest)) this.dropBody();
  }

  step(dt, t, { ground, floor, dep, S_, hot }) {
    this.tickWorld(dt, t);
    const s = this.s, c = this.c, R = c.rider, I = c.input;
    const combat = this.inCombat();
    this.syncButton(combat);

    const modeBlocked = !c.playing() || c.mode() !== 'walk' || s.rest || s.panel || s.open || s.fish?.on || s.ranch?.mode || s.ring?.on || s.cook?.run || s.care?.g || s.body?.g || s.family?.still || s.healer?.sit || !!c.combo();
    if (this.carrying && (modeBlocked || dep > .82)) this.dropBody();

    if (this.takedown) {
      if (modeBlocked || dep > .75) { this.takedown = null; return false; }
      return this.stepTakedown(dt, t, R, floor);
    }

    const blocked = modeBlocked || s.busy > 0 || dep > .72 || !!this.carrying;
    if (combat && !blocked) {
      const pressed = !I.frozen && (I.crouchB || I.keys.has('ControlLeft') || I.keys.has('ControlRight') || I.crouchPad);
      if (pressed && !this.down) {
        this.down = true; this.holdT = 0; this.fired = false;
      }
      if (this.down) {
        this.holdT += dt;
        this.setRing(this.fired ? 0 : clamp((this.holdT - .04) / (.22 - .04), 0, 1));
        if (!this.fired && this.holdT >= .22) {
          this.fired = true; this.setRing(0);
          if (!this.dodgeMove) this.startDodge(true);
        }
        if (!pressed) {
          this.down = false; this.setRing(0);
          if (!this.fired && !this.dodgeMove) this.startDodge(false);
          this.fired = false; this.holdT = 0;
        }
      } else {
        this.setRing(0);
      }
    } else if (this.down) {
      this.down = false; this.holdT = 0; this.fired = false; this.setRing(0);
    }

    if (this.dodgeMove) {
      if (modeBlocked) { this.dodgeMove = null; return false; }
      return this.stepDodge(dt, t, R, floor, dep, S_, hot);
    }
    return false;
  }

  startDodge(roll) {
    const s = this.s, c = this.c, R = c.rider, I = c.input;
    if (s.vitals?.canDodge && !s.vitals.canDodge()) {
      if (this.exhaustT <= 0) {
        this.exhaustT = 2.2;
        c.toast?.('Too exhausted to dodge!', 1800);
      }
      c.sound?.breath?.(.18, .28);
      return false;
    }
    const cost = roll ? .28 : .18;
    if (s.vitals?.useStamina) s.vitals.useStamina(cost);
    else if (s.vitals?.spend) s.vitals.spend(cost);
    else if (s.vitals?.drain) s.vitals.drain(cost);
    else if (typeof s.vitals?.stamina === 'number') s.vitals.stamina = max(0, s.vitals.stamina - cost);

    s.agility?.clear?.();
    const mag = hypot(I.x, I.y);
    const camY = c.camYaw?.() ?? R.yaw;
    let moveYaw;
    if (mag > .18) {
      moveYaw = atan2(-I.x, I.y) + camY;
    } else {
      this._side = -this._side;
      const base = this.locked ? atan2(this.locked.pos.x - R.pos.x, this.locked.pos.z - R.pos.z) : R.yaw;
      moveYaw = base + PI - this._side * .55;
    }
    const dx = sin(moveYaw), dz = cos(moveYaw);
    const yaw = roll ? moveYaw : (this.locked ? atan2(this.locked.pos.x - R.pos.x, this.locked.pos.z - R.pos.z) : moveYaw);
    const dur = roll ? .52 : .30;
    const spd = roll ? 6.8 : 7.4;
    this.dodgeMove = { roll, t: 0, dur, dx, dz, yaw, moveYaw, spd };
    this.iframes = max(this.iframes, roll ? .42 : .24);
    this.puffT = 0;
    c.sound?.burst?.(roll ? 300 : 420, roll ? .20 : .12, .16, 'bandpass', .8, 170);
    c.fx?.dust?.(R.pos.x, R.pos.y + .05, R.pos.z, { x: -dx * 1.4, z: -dz * 1.4 }, roll ? 6 : 4);
    c.input?.rumble?.(roll ? .32 : .20, roll ? 85 : 55);
    return true;
  }

  stepDodge(dt, t, R, floor, dep, S_, hot) {
    const m = this.dodgeMove, c = this.c;
    m.t += dt;
    const u = clamp(m.t / m.dur, 0, 1);
    const k = m.roll
      ? (1 - ss(.68, 1, u)) * (.45 + .75 * sin(clamp(u / .82, 0, 1) * PI))
      : sin(min(1, u * 1.15) * PI) * .45 + (1 - u) * .85;
    const curSpd = m.spd * k;
    const ox = R.pos.x, oz = R.pos.z;
    R.pos.x += m.dx * curSpd * dt;
    R.pos.z += m.dz * curSpd * dt;
    if (hot?.(R.pos, ox, oz)) { this.dodgeMove = null; return false; }
    const off = offshore(R.pos.x, R.pos.z);
    if (off > 2) {
      const rr = hypot(R.pos.x, R.pos.z) || 1;
      R.pos.x -= R.pos.x / rr * (off - 2) * .6;
      R.pos.z -= R.pos.z / rr * (off - 2) * .6;
    }
    this.collide(R, S_);
    const gy = max(R.ground ? R.ground(R.pos.x, R.pos.z) : height(R.pos.x, R.pos.z), floor);
    const hop = m.roll ? (u < .28 ? sin(u / .28 * PI) * .10 : 0) : sin(u * PI) * .11;
    R.pos.y = gy + hop;
    R.vy = 0; R.aloft = hop; R.deep = dep;
    if (!m.roll && this.locked && this.locked.state === 'alive') {
      m.yaw = atan2(this.locked.pos.x - R.pos.x, this.locked.pos.z - R.pos.z);
    }
    R.yaw = wrap(R.yaw + wrap(m.yaw - R.yaw) * min(1, dt * 16));
    R.speed = curSpd;
    R.root.position.copy(R.pos);
    R.root.rotation.set(0, R.yaw, 0);

    if (m.roll) this.poseRoll(R, u);
    else this.poseDodge(R, u, wrap(m.moveYaw - R.yaw));

    if ((this.puffT -= dt) < 0 && curSpd > 1.8) {
      this.puffT = .085;
      if (dep > .04) c.fx?.splash?.(R.pos.x, R.pos.y + dep, R.pos.z, _v0.set(m.dx, 0, m.dz), curSpd * .5, .45);
      else c.fx?.dust?.(R.pos.x, gy + .04, R.pos.z, { x: -m.dx * .7, z: -m.dz * .7 }, 2);
    }
    if (u >= 1 || dep > .65) {
      this.dodgeMove = null;
      R.dipV = (R.dipV || 0) + 1.6;
      if (m.roll) c.sound?.rustle?.();
    }
    return true;
  }

  poseDodge(R, u, rel) {
    R.begin('dodge', 'ground'); R.plant = null; R.settle = .14;
    const mid = sin(u * PI), lx = sin(rel), lz = cos(rel);
    R.hips.position.set(lx * .06 * mid, .95 - .24 * mid, lz * .06 * mid);
    R.hips.rotation.set(.24 * mid + lz * .20 * mid, -lx * .26 * mid, -lx * .34 * mid);
    R.torso.rotation.set(.22 * mid, lx * .18 * mid, lx * .16 * mid);
    R.head.rotation.set(-.26 * mid, 0, lx * .14 * mid);
    for (const i of [0, 1]) {
      const sg = i ? 1 : -1;
      const lead = (lx >= 0 ? i === 1 : i === 0);
      const fx = sg * .13 + lx * (lead ? .24 : -.16) * mid;
      const fz = lz * (lead ? .24 : -.22) * mid + (lead ? .06 : -.06);
      const fy = .10 + (lead ? .14 : .05) * mid;
      R.foot(i, _v0.set(fx, fy, fz), _v1.set(sg * .24 + lx * .3 * mid, .18, 1), .35 * mid, sg * .12);
      R.hold(i, _v0.set(sg * .20 - lx * .06 * mid, .18 + .08 * mid, .24 + lz * .06 * mid),
        palm(i, _v1.set(-sg * .4, -.3, .85), _v2.set(0, .9, .4)), 'fist', _v3.set(sg * .75, -.6, -.45));
    }
  }

  poseRoll(R, u) {
    R.begin('roll', 'ground'); R.plant = null; R.settle = .12;
    const tuckK = sin(u * PI);
    const spin = ss(.06, .90, u) * PI * 2;
    const hY = lerp(.94, .34, sin(clamp(u / .95, 0, 1) * PI) ** .75);
    R.hips.position.set(0, hY, 0);
    R.hips.rotation.set(spin, -.18 * tuckK, .24 * tuckK);
    R.torso.rotation.set(.56 * tuckK, .12 * tuckK, -.12 * tuckK);
    R.head.rotation.set(.42 * tuckK, -.14 * tuckK, 0);
    for (const i of [0, 1]) {
      const sg = i ? 1 : -1;
      _v0.set(sg * .13, lerp(-.82, -.24, tuckK), lerp(.04, .36, tuckK))
        .applyQuaternion(R.hips.quaternion).add(R.hips.position);
      _v0.y = max(.08, _v0.y);
      _v1.set(sg * .18, .35, 1).applyQuaternion(R.hips.quaternion);
      R.foot(i, _v0, _v1, .65 * tuckK, sg * .10);
      // arms wrapped tight across chest/shins in torso space
      R.hold(i, _v2.set(-sg * .05, .14, .28),
        palm(i, _v3.set(sg * .4, -.5, -.75), _v4.set(-sg * .6, .75, .2)), 'fist', _v1.set(sg * .85, -.35, .25));
    }
  }

  collide(R, S_) {
    const s = this.s, herd = this.c.herd();
    for (let i = S_.length + herd.length - 1; i >= 0; i--) {
      const H = herd[i - S_.length], o = H ? H.pos : S_[i];
      const dx = R.pos.x - o.x, dz = R.pos.z - o.z, m = (H ? .52 * H.size : o.r) + .24;
      if (!H && (o.climb || o.rock && o.top < R.pos.y + .25) || o.top < R.pos.y || dx > m || dx < -m || dz > m || dz < -m) continue;
      const d = hypot(dx, dz);
      if (d < m && d > 0) { R.pos.x += dx / d * (m - d); R.pos.z += dz / d * (m - d); }
    }
    if (R.pos.y - height(R.pos.x, R.pos.z) < .3) s.ranch?.block?.(R.pos, .30); else s.stable?.block?.(R.pos, .30);
    s.lean?.(R.pos, .22);
    this.c.sights?.light?.hold?.(R.pos);
    if (s.stable?.L?.length) s.stable.block(R.pos, .30, true);
  }

  // ---- Stealth Takedowns & Hogtie ----
  stealthTarget(R) {
    const p = R?.pos || R || this.c.me();
    let best = null, bestD = 2.3;
    const sneaking = !!this.s.agility?.low;
    for (const e of this.allPirates()) {
      if (!e || e.state !== 'alive' || e.alerted || e === this.carrying) continue;
      const dx = p.x - e.pos.x, dz = p.z - e.pos.z, d = hypot(dx, dz);
      if (d > bestD || abs((p.y ?? 0) - e.pos.y) > 1.6) continue;
      const fx = sin(e.yaw || 0), fz = cos(e.yaw || 0);
      const dot = d > 1e-4 ? (dx * fx + dz * fz) / d : -1;
      if (dot < .30 || sneaking) {
        bestD = d; best = e;
      }
    }
    return best;
  }

  startTakedown(p, kind, weapon = null) {
    if (!p || this.takedown || this.carrying) return false;
    this.s.agility?.clear?.();
    const dur = kind === 'strike' ? .65 : kind === 'choke' ? .95 : .85;
    const R = this.c.rider;
    this.takedown = {
      p, kind, weapon, t: 0, dur, done: false,
      x0: R.pos.x, z0: R.pos.z, yaw0: R.yaw,
    };
    if (kind === 'bind' || kind === 'hogtie') this.c.sound?.leather?.(.55);
    else if (kind === 'strike') this.c.sound?.swish?.();
    else this.c.sound?.rustle?.();
    return true;
  }

  stepTakedown(dt, t, R, floor) {
    const td = this.takedown, p = td.p, s = this.s, c = this.c;
    if (!p || (td.kind !== 'hogtie' && p.state !== 'alive' && !td.done)) {
      this.takedown = null;
      return false;
    }
    td.t += dt;
    const u = clamp(td.t / td.dur, 0, 1);
    const fx = sin(p.yaw || 0), fz = cos(p.yaw || 0);
    const off = td.kind === 'choke' ? -.56 : td.kind === 'strike' ? -.72 : -.65;
    const tx = p.pos.x + fx * off, tz = p.pos.z + fz * off;
    const ease = ss(0, .35, u);
    R.pos.x = lerp(td.x0, tx, ease);
    R.pos.z = lerp(td.z0, tz, ease);
    const gy = max(R.ground ? R.ground(R.pos.x, R.pos.z) : height(R.pos.x, R.pos.z), floor);
    R.pos.y = gy; R.vy = 0; R.speed = 0; R.aloft = 0;
    const wantYaw = atan2(p.pos.x - R.pos.x, p.pos.z - R.pos.z);
    R.yaw = wrap(R.yaw + wrap(wantYaw - R.yaw) * min(1, dt * 14));
    R.root.position.copy(R.pos);
    R.root.rotation.set(0, R.yaw, 0);

    if (p.state === 'alive' && !td.done) p.stunT = max(p.stunT || 0, .25);

    this.poseTakedown(R, td.kind, u);

    const hitAt = td.kind === 'strike' ? .68 : .86;
    if (!td.done && u >= hitAt) {
      td.done = true;
      if (td.kind === 'bind' || td.kind === 'hogtie') {
        if (s.pirates?.tie) s.pirates.tie(p); else p.state = 'tied';
        p.lassoed = 0;
        c.sound?.leather?.(.85);
        c.input?.rumble?.(.22, 60);
      } else if (td.kind === 'strike') {
        _v0.set(sin(R.yaw) * 2.6, .4, cos(R.yaw) * 2.6);
        if ((td.weapon || s.tool) === 'stick') {
          if (s.pirates?.knockOut) s.pirates.knockOut(p); else p.state = 'ko';
          c.sound?.thud?.();
        } else if (s.pirates?.hitByPlayer) s.pirates.hitByPlayer(p, 999, 0, _v0, { stealth: true, weapon: td.weapon || s.tool });
        else { p.hp = 0; p.state = 'dead'; }
        c.sound?.burst?.(480, .13, .22, 'bandpass', 1.2, 160);
        c.input?.rumble?.(.38, 80);
      } else {
        if (s.pirates?.knockOut) s.pirates.knockOut(p); else p.state = 'ko';
        c.sound?.burst?.(240, .18, .14, 'lowpass', .8, 110);
        c.input?.rumble?.(.26, 65);
      }
      if (this.locked === p) this.unlock();
    }

    if (td.t >= td.dur) this.takedown = null;
    return true;
  }

  poseTakedown(R, kind, u) {
    R.begin('takedown_' + kind, 'ground'); R.plant = null; R.settle = .16;
    const mid = sin(u * PI);
    if (kind === 'bind' || kind === 'hogtie') {
      const k = ss(0, .25, u) * (1 - ss(.82, 1, u));
      const wrapW = sin(u * PI * 6) * .06;
      R.hips.position.set(0, lerp(.95, .44, k), .06 * k);
      R.hips.rotation.set(.38 * k, 0, 0);
      R.torso.rotation.set(.48 * k, wrapW * 2, 0);
      R.head.rotation.set(.26 * k, 0, 0);
      R.foot(0, _v0.set(-.18, .10, -.26 * k), _v1.set(-.22, .12, 1), .45 * k, -.1);
      R.foot(1, _v0.set(.16, .10, .22 * k), _v1.set(.20, .18, 1), 0, .1);
      for (const i of [0, 1]) {
        const sg = i ? 1 : -1;
        R.hold(i, _v0.set(sg * (.11 + wrapW), .24 + (i ? wrapW : -wrapW), .46),
          palm(i, _v1.set(-sg * .6, -.6, .4), _v2.set(0, .2, 1)), 'rope', _v3.set(sg * .8, -.5, -.3), true);
      }
    } else if (kind === 'strike') {
      const lunge = ss(.18, .68, u) * (1 - ss(.75, 1, u));
      R.hips.position.set(0, .95 - .14 * lunge, .12 * lunge);
      R.hips.rotation.set(.22 * lunge, -.30 + .68 * lunge, 0);
      R.torso.rotation.set(.26 * lunge, -.42 + .90 * lunge, 0);
      R.head.rotation.set(-.12 * lunge, .20 - .35 * lunge, 0);
      R.foot(0, _v0.set(-.16, .10, -.18), _v1.set(-.25, .1, 1), .25 * lunge, -.15);
      R.foot(1, _v0.set(.15, .10, .24 * lunge), _v1.set(.2, .1, 1), 0, .1);
      R.hold(0, _v0.set(lerp(-.22, .06, lunge), lerp(.26, .34, lunge), lerp(.14, .58, lunge)),
        frame(_v1.set(.2, .8, .5), _v2.set(0, -.3, 1)), 'axe', _v3.set(-.85, -.5, -.4));
      R.hold(1, _v0.set(.14, .24, .34 + .10 * lunge),
        palm(1, _v1.set(-.6, -.2, .75), _v2.set(0, .6, .8)), 'flat', _v3.set(.75, -.6, -.3));
    } else {
      // chokehold: crouch slightly, wrap both arms forward around neck/shoulders, pull back
      const sq = ss(.15, .55, u) * (1 - ss(.86, 1, u));
      R.hips.position.set(0, .95 - .10 * sq - .12 * ss(.65, .95, u), -.06 * sq);
      R.hips.rotation.set(.16 * mid, 0, 0);
      R.torso.rotation.set(.20 * sq, .08 * sin(u * PI * 4), 0);
      R.head.rotation.set(-.10 * sq, .12 * sq, 0);
      R.foot(0, _v0.set(-.18, .10, -.16), _v1.set(-.2, .1, 1), .15 * sq, -.12);
      R.foot(1, _v0.set(.18, .10, .16), _v1.set(.2, .1, 1), 0, .12);
      R.hold(0, _v0.set(.05, .36, .42 - .06 * sq),
        palm(0, _v1.set(.7, -.2, -.6), _v2.set(.8, .4, .3)), 'fist', _v3.set(-.9, -.3, .2));
      R.hold(1, _v0.set(-.05, .34, .44 - .06 * sq),
        palm(1, _v1.set(-.7, -.2, -.6), _v2.set(-.8, .4, .3)), 'fist', _v3.set(.9, -.3, .2));
    }
  }

  // ---- Lassoing Enemies ----
  catchPirate(p) {
    if (!p || p.state !== 'alive') return false;
    p.lassoed = 4.5;
    p.alerted = true;
    p.stunT = max(p.stunT || 0, 1.5);
    this._reel = { p, t: 0, dur: 1.15 };
    const c = this.c;
    c.sound?.thud?.();
    c.sound?.leather?.(1);
    c.fx?.dust?.(p.pos.x, p.pos.y + .06, p.pos.z, { x: 0, z: 0 }, 7);
    c.input?.rumble?.(.35, 90);
    return true;
  }

  stepReel(dt) {
    const r = this._reel;
    if (!r) return;
    const p = r.p;
    if (!p || p.state !== 'alive' || !(p.lassoed > 0) || p === this.carrying) {
      this._reel = null;
      return;
    }
    r.t += dt;
    const me = this.c.me();
    const dx = me.x - p.pos.x, dz = me.z - p.pos.z, d = hypot(dx, dz);
    if (d > 1.75) {
      const pull = min(d - 1.65, 5.2 * dt);
      p.pos.x += dx / d * pull;
      p.pos.z += dz / d * pull;
      p.pos.y = height(p.pos.x, p.pos.z);
    }
    p.yaw = atan2(dx, dz);
    if (p.root) {
      p.root.position.set(p.pos.x, p.pos.y - (r.t > .25 ? .24 : 0), p.pos.z);
      p.root.rotation.y = p.yaw;
    }
    if (r.t >= r.dur) this._reel = null;
  }

  // ---- Body Carry / Drop / Throw ----
  speedCap() {
    return this.carrying ? 2.5 : 99;
  }

  pickUp(p) {
    if (!p || this.carrying) return false;
    if (p.state !== 'dead' && p.state !== 'ko' && p.state !== 'tied') return false;
    this.s.agility?.clear?.();
    if (this.locked === p) this.unlock();
    this.carrying = p;
    p.carried = true;
    p.thrown = false;
    this.c.sound?.rustle?.();
    this.c.sound?.leather?.(.7);
    this.c.input?.rumble?.(.25, 65);
    return true;
  }

  dropBody() {
    const p = this.carrying;
    if (!p) return false;
    const R = this.c.rider;
    const fx = sin(R.yaw), fz = cos(R.yaw);
    const x = R.pos.x + fx * .72, z = R.pos.z + fz * .72;
    const y = height(x, z);
    p.pos.set(x, y, z);
    p.carried = false;
    p.thrown = false;
    if (p.root) {
      p.root.position.set(x, y + .14, z);
      p.root.rotation.set(PI * .5, R.yaw + .2, 0);
      p.root.updateMatrixWorld(true);
    }
    this.carrying = null;
    this.c.sound?.thud?.();
    this.c.fx?.dust?.(x, y + .05, z, { x: fx * .3, z: fz * .3 }, 5);
    return true;
  }

  throwBody() {
    const p = this.carrying;
    if (!p) return false;
    const R = this.c.rider;
    const fx = sin(R.yaw), fz = cos(R.yaw);
    const pos = new V(R.pos.x + fx * .38, R.pos.y + 1.38, R.pos.z + fz * .38);
    const vel = new V(fx * 6.8, 3.6, fz * 6.8);
    p.carried = false;
    p.thrown = true;
    this.carrying = null;
    this.thrownBodies.push({ p, pos, vel, yaw: R.yaw, pitch: PI * .45, spin: 4.2, t: 0, hit: new Set() });
    this.c.sound?.swish?.();
    this.c.sound?.breath?.(.14, .22);
    this.c.input?.rumble?.(.35, 80);
    return true;
  }

  stepThrown(dt) {
    if (!this.thrownBodies.length) return;
    const s = this.s, c = this.c;
    const pirates = this.allPirates();
    for (let i = this.thrownBodies.length - 1; i >= 0; i--) {
      const b = this.thrownBodies[i], p = b.p;
      b.t += dt;
      b.vel.y -= 13.5 * dt;
      b.pos.addScaledVector(b.vel, dt);
      b.pitch += b.spin * dt;
      p.pos.copy(b.pos);
      if (p.root) {
        p.root.position.copy(b.pos);
        p.root.rotation.set(b.pitch, b.yaw, .22 * sin(b.t * 5));
        p.root.updateMatrixWorld(true);
      }
      // knock down other pirates on impact
      for (const o of pirates) {
        if (!o || o === p || o.state !== 'alive' || b.hit.has(o)) continue;
        if (hypot(o.pos.x - b.pos.x, o.pos.z - b.pos.z) < 1.15 && abs((o.pos.y + .9) - b.pos.y) < 1.25) {
          b.hit.add(o);
          if (s.pirates?.hitByPlayer) {
            s.pirates.hitByPlayer(o, 28, 1, b.vel, { bodyThrow: true, knockDown: true });
          } else if (s.pirates?.knockOut) {
            s.pirates.knockOut(o);
          }
          if (o.state === 'alive') {
            o.stunT = max(o.stunT || 0, 2.2);
            o.pos.x += b.vel.x * .08;
            o.pos.z += b.vel.z * .08;
            o.pos.y = height(o.pos.x, o.pos.z);
          }
          b.vel.multiplyScalar(.45);
          c.sound?.thud?.();
          c.jolt?.(.28);
          c.input?.rumble?.(.4, 90);
          c.fx?.dust?.(o.pos.x, o.pos.y + .5, o.pos.z, { x: b.vel.x * .3, z: b.vel.z * .3 }, 6);
        }
      }
      const surf = c.surface ? c.surface(b.pos.x, b.pos.z) : { h: height(b.pos.x, b.pos.z), water: offshore(b.pos.x, b.pos.z) > 0 ? 0 : -9 };
      const gy = surf.h, wy = surf.water ?? -9;
      const inWater = (wy > gy + .12 || offshore(b.pos.x, b.pos.z) > .5) && b.pos.y <= max(wy, 0) + .08;
      if (inWater || b.pos.y <= gy + .18 || b.t > 3.5) {
        const y = inWater ? max(gy, wy - .08) : gy;
        p.pos.set(b.pos.x, y, b.pos.z);
        p.thrown = false;
        if (p.root) {
          p.root.position.set(b.pos.x, y + .14, b.pos.z);
          p.root.rotation.set(PI * .5, b.yaw, 0);
          p.root.updateMatrixWorld(true);
        }
        if (inWater) {
          c.fx?.burst?.(b.pos.x, wy, b.pos.z, 18);
          c.fx?.splash?.(b.pos.x, wy, b.pos.z, _v0.set(b.vel.x * .2, 1, b.vel.z * .2), 4.5, 1.1);
          c.sound?.burst?.(900, .35, .32, 'bandpass', .6, 260);
        } else {
          c.fx?.dust?.(b.pos.x, gy + .08, b.pos.z, { x: b.vel.x * .25, z: b.vel.z * .25 }, 10);
          c.sound?.thud?.();
          c.jolt?.(.20);
        }
        this.thrownBodies.splice(i, 1);
      }
    }
  }

  pose(R, v, palmFn = palm) {
    if (!this.carrying) return;
    R.torso.rotation.z = .10;
    R.torso.rotation.x += .08;
    // right arm (hand 0) wraps up over the carried body on her right shoulder
    R.hold(0, _v0.set(-.21, .31, .18),
      palmFn(0, _v1.set(.25, .35, -.9), _v2.set(-.2, .9, .3)),
      'loose', _v3.set(-.68, -.52, -.35));
    R.act += '|carry';
    R.settle = .24;
  }

  hang() {
    const p = this.carrying;
    if (!p || !p.root) return;
    const R = this.c.rider;
    R.chest.updateWorldMatrix(true, false);
    R.chest.localToWorld(_v0.set(-.14, .29, .01));
    R.chest.getWorldQuaternion(_q0);
    _q1.setFromEuler(_e0.set(PI * .46, .08, .12));
    p.root.quaternion.copy(_q0).multiply(_q1);
    // drape waist/hips (~0.86m along pirate local +Y) squarely on her right shoulder
    _v1.copy(_up).applyQuaternion(p.root.quaternion);
    p.root.position.copy(_v0).addScaledVector(_v1, -.86);
    p.pos.copy(_v0);
    p.root.updateMatrixWorld(true);
    this.s.pirates?.animatePirate?.(p, .016, this.c.time?.() || 0);
  }

  // ---- Contextual Actions ----
  actions(near, R) {
    const s = this.s, pos = R?.pos || R || this.c.me();
    if (this.takedown || this.dodgeMove) return;

    if (this.carrying) {
      near(pos.x, pos.z, 3, 'Throw body', () => this.throwBody());
      near(pos.x, pos.z, 3, 'Drop body', () => this.dropBody(), 1);
      return;
    }

    // 1. High-priority stealth takedown on unaware nearby pirate
    const st = this.stealthTarget(pos);
    if (st) {
      const hx = pos.x + (st.pos.x - pos.x) * .12, hz = pos.z + (st.pos.z - pos.z) * .12;
      if (s.tool === 'lasso') {
        near(hx, hz, 2.5, 'Bind stealthily', () => this.startTakedown(st, 'bind'));
      } else if (MELEE.has(s.tool)) {
        near(hx, hz, 2.5, 'Stealth strike', () => this.startTakedown(st, 'strike', s.tool));
      } else {
        near(hx, hz, 2.5, 'Choke out', () => this.startTakedown(st, 'choke'));
      }
    }

    // 2. Hogtie lassoed or KO'd pirates (requires owning lasso)
    const hasLasso = !!s.items?.lasso;
    const pirates = this.allPirates();
    for (const p of pirates) {
      if (!p || p === this.carrying || p.thrown) continue;
      const d = hypot(p.pos.x - pos.x, p.pos.z - pos.z);
      if (hasLasso && ((p.state === 'alive' && p.lassoed > 0) || p.state === 'ko') && d <= 2.1) {
        const hx = pos.x + (p.pos.x - pos.x) * .18, hz = pos.z + (p.pos.z - pos.z) * .18;
        near(hx, hz, 2.2, 'Hogtie', () => this.startTakedown(p, 'hogtie'));
      }
      // 3. Pick up dead / KO'd / tied bodies (defer to Loot/Hogtie on main button if applicable)
      if ((p.state === 'dead' || p.state === 'ko' || p.state === 'tied') && d <= 2.0) {
        const hasLoot = s.pirates?.canLoot ? s.pirates.canLoot(p) : !!(p.loot && !p.looted);
        const defer = hasLoot || (hasLasso && p.state === 'ko');
        if (defer) near(p.pos.x, p.pos.z, 2.1, 'Pick up body', () => this.pickUp(p), 1);
        else near(p.pos.x, p.pos.z, 2.1, 'Pick up body', () => this.pickUp(p));
      }
    }
  }

  clear() {
    this.unlock();
    if (this.carrying) this.dropBody();
    this.dodgeMove = null;
    this.takedown = null;
    this._reel = null;
    this.iframes = 0;
    this.down = false;
    this.holdT = 0;
    this.fired = false;
    this.setRing(0);
  }

  data() {
    return {};
  }

  load(d) {
    void d;
    this.unlock();
    if (this.carrying) {
      this.carrying.carried = false;
      this.carrying = null;
    }
    this.dodgeMove = null;
    this.takedown = null;
    this._reel = null;
    this.thrownBodies.length = 0;
    this.iframes = 0;
    this.down = false;
    this.holdT = 0;
    this.fired = false;
    this.setRing(0);
  }
}
