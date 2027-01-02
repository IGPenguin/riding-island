import * as THREE from 'three';
import { frame, palm } from './rider.js';
import { height, offshore } from './island.js';
import { WEAPONS, MELEE_WEAPONS } from './weapons.js';
import { strike } from './blows.js';

const V = THREE.Vector3, Q = THREE.Quaternion, E = THREE.Euler, M4 = THREE.Matrix4;
const { sin, cos, abs, min, max, hypot, atan2, PI, exp } = Math;
const { clamp, lerp, damp } = THREE.MathUtils;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const wrap = a => atan2(sin(a), cos(a));
const MELEE = { has: id => !!MELEE_WEAPONS[id] };

const _v0 = new V(), _v1 = new V(), _v2 = new V(), _v3 = new V(), _v4 = new V(), _v5 = new V();
const _q0 = new Q(), _q1 = new Q(), _e0 = new E(), _m4 = new M4();
const _up = new V(0, 1, 0);

/** height of her hips through a roll, in eighths of the turn: standing, hands down, over the shoulders, on her back, sitting up */
const ROLL = [.95, .72, .52, .47, .42, .27, .17, .36, .93];

function makeReticle() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const g = cv.getContext('2d'), c = 64;
  g.clearRect(0, 0, 128, 128);
  g.save();
  g.shadowColor = 'rgba(20, 14, 6, 0.72)';
  g.shadowBlur = 10;
  // four strokes of a pen round a point, dark on cream
  for (const [col, w] of [['rgba(38,26,14,.85)', 11], ['#f3e6c6', 6]]) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; g.beginPath(); g.arc(c, c, 42, a - .42, a + .42); g.stroke(); } g.fillStyle = col; g.beginPath(); g.arc(c, c, w * .75, 0, PI * 2); g.fill(); }
  g.restore();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(.30, .30, 1);
  sp.renderOrder = 999;
  sp.frustumCulled = false;
  sp.visible = false;
  return sp;
}

const whom = p => p?.look?.man === false ? 'her' : 'him';
export class Combat {
  constructor(s) {
    this.s = s;
    this.c = s.c;
    this.locked = null;
    this.dodgeMove = null;
    this.iframes = 0;
    this.blocking = false;
    this.blockT = 0;
    this.guardCounterT = 0;
    this.rollAttackT = 0;
    this.hitstop = 0;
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
    this._blockEl = null;
    this._biasYaw = 0;
    this._biasPitch = .18;
    this._biasOut = { yaw: 0, pitch: .18 };
    this.aimT = 0;
    this.parryT = 0;
    this.tiredT = 0;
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

  /** a fight, or a man within reach who could make one */
  close() { const me = this.c.me(); return this.inCombat() || (this.s.pirates?.all?.() || []).some(p => p.state === 'alive' && !p.onBoat && Math.hypot(p.pos.x - me.x, p.pos.z - me.z) < 4.5); }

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

  get homing() { return !!this.locked && this.aimT < .7; }

  cameraBias(dt = .016) {
    const e = this.locked;
    if (!e) return null;
    const me = this.c.me();
    const dx = e.pos.x - me.x, dz = e.pos.z - me.z, dh = hypot(dx, dz);
    if (e.state !== 'alive' || e === this.carrying || dh > 32) {
      this.unlock();
      return null;
    }
    if (this.s.aiming) { // the first moment of taking aim: the ring goes onto him, seen from where the camera is. After that it is her hand
      const cam = this.c.camera, f = cam.getWorldDirection(_v0), q = _v1.set(e.pos.x, e.pos.y + 1.12, e.pos.z).sub(cam.position), k = 1 - exp(-11 * max(dt, .001));
      this._biasYaw = wrap((this.c.camYaw?.() ?? 0) + wrap(atan2(q.x, q.z) - atan2(f.x, f.z)) * k);
      this._biasPitch = clamp((this.c.pitch?.() ?? 0) + (atan2(f.y, hypot(f.x, f.z)) - atan2(q.y, hypot(q.x, q.z))) * k, -1.1, 1.1);
      this._biasOut.yaw = this._biasYaw; this._biasOut.pitch = this._biasPitch;
      return this._biasOut;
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
    this.aimT = this.s.aiming ? (this.aimT || 0) + dt : 0;
    if (this.exhaustT > 0) this.exhaustT = max(0, this.exhaustT - dt);
    if (this.locked) {
      const e = this.locked, me = this.c.me();
      if (e.state !== 'alive' || e === this.carrying || hypot(e.pos.x - me.x, e.pos.z - me.z) > 32) {
        this.unlock();
      } else {
        this.reticle.position.set(e.pos.x, e.pos.y + 1.25, e.pos.z);
        this.reticle.visible = true;
        const pulse = clamp(this.c.camera.position.distanceTo(this.reticle.position) * .045, .16, .60);
        this.reticle.scale.set(pulse, pulse, 1);
      }
    } else if (this.reticle.visible) {
      this.reticle.visible = false;
    }
    this.stepReel(dt);
    this.stepThrown(dt);
    this.updateStowed(t || 0);
  }

  update(dt, t) {
    this.tickWorld(dt, t);
    const on = this.inCombat() && this.c.playing() && !this.s.rest, walk = this.c.mode() === 'walk'; if (on !== this._on) document.body.classList.toggle('fight', this._on = on); // whistle, tricks and torch make room
    if (!walk && this._blockEl) { this._blockEl.hidden = true; this.blocking = false; this.c.input.guard = false; }
    if (this.carrying && (this.c.mode() !== 'walk' || this.s.rest)) this.dropBody();
  }

  /** eyes on the one she has picked: she goes round him, or backwards. Which way she steps, or null when she runs or minds something else */
  steer(R, dt, mag, to) {
    const s = this.s, I = this.c.input, e = this.locked || (this.blocking ? s.weapons?.foe?.(WEAPONS.pike) : null); this.side = null;
    if (!e || e.state !== 'alive' || s.aiming || s.busy > 0 || this.carrying || this.push || s.agility?.stance === 'prone' || mag > .3 && I.gallop && (s.vitals?.canSprint?.() ?? true) || (R.deep || 0) > .7) return null;
    const f = atan2(e.pos.x - R.pos.x, e.pos.z - R.pos.z); R.yaw += clamp(wrap(f - R.yaw) * 9, -7, 7) * dt; if (mag <= .08) return R.yaw; const a = wrap(to - R.yaw); this.side = a; return cos(a) > .93 ? R.yaw + a : to;
  }
  /** something heavy ran into her: o where it came from. Out of its way in time, and it goes past */
  rammed(o) {
    if (this.iframes > 0 || this.c.mode() !== 'walk') return false; const s = this.s, R = this.c.rider, x = R.pos.x - o.x, z = R.pos.z - o.z, l = hypot(x, z) || 1;
    s.weapons?.drop?.(); this.dodgeMove = this.takedown = null; this.blocking = false; s.vitals.invuln = 0; s.vitals.hurt(.24, o); if (s.vitals.dying) return true;
    this.push = { x: x / l, z: z / l, v: 6.5 }; R.knock(x, z, .7); s.busy = max(s.busy || 0, .75); this.c.fx?.dust?.(R.pos.x, R.pos.y + .05, R.pos.z, { x: x / l, z: z / l }, 3); return true;
  }

  /** one thought a fight, until she has had them all. Never while a blade is on its way */
  learn(dt) {
    if ((this.hintT = (this.hintT || 0) + dt) < 5 || this.hintT > 900) return; const s = this.s, W = s.weapons; if (W.atk || this.blocking || this.dodgeMove || s.vitals?.hurtFlash > 0) return;
    const L = [['fHeavy', 'If I hold the blow back a moment, it lands twice as hard.'], ['fGuard', 'Blade up just before the other comes down. That ought to do it.'], ['fRoll', 'A quick step aside. Or right over the shoulder, if I hold on to it.'], ['fLock', 'One at a time. If I pick one out, I do not lose sight of that one.']], n = L.find(q => !s.flags[q[0]]); this.hintT = 1000; if (n) { s.flag(n[0]); this.c.toast?.(n[1], 3600); }
  }

  /** is that coming at the side she is guarding? */
  faces(p) { const R = this.c.rider; return !p || abs(wrap(atan2(p.x - R.pos.x, p.z - R.pos.z) - R.yaw)) < 1.75; }

  /** the golden shield throws the light back: whoever stands nearest in front of it sees nothing for a while */
  dazzle() {
    const c = this.c, t = c.time(), R = c.rider; if (this.dazT > t) return; let b = null, m = 7; for (const p of this.allPirates()) { if (p.state !== 'alive' || p.onBoat || !p.pos || !this.faces(p.pos)) continue; const d = Math.hypot(p.pos.x - R.pos.x, p.pos.z - R.pos.z); if (d < m) { m = d; b = p; } } if (!b) return;
    this.dazT = t + 7; b.blindT = 3.6; b.windup = b.swingT = b.aimT = 0; c.sound?.chime?.(.22); c.sound?.tone?.(2100, 2600, .5, .05, 'sine'); const x = R.pos.x + sin(R.yaw) * .55, z = R.pos.z + cos(R.yaw) * .55, y = R.pos.y + 1.25; for (let i = 0; i < 26; i++) { const k = i / 26, q = (Math.random() - .5) * .5; c.fx?.emit(x + (b.pos.x - x) * k + q * k, y + .3 * k + q * k * .6, z + (b.pos.z - z) * k + q * k, 0, .1, 0, .07 + .10 * k, .34, [9, 6.4, 2.2], 1, 0); }
    if (!this.s.flags.dazzled) { this.s.flag('dazzled'); c.toast?.('He looked into it. Now he can’t find his own feet.', 3200); }
  }
  interceptHit(attacker, dmg) {
    if (!this.blocking || !this.faces(attacker?.pos)) return false;
    const s = this.s, c = this.c, R = c.rider, arm = s.ward?.shield, wood = !!arm, W = WEAPONS[s.tool];
    const mx = attacker?.pos ? lerp(R.pos.x, attacker.pos.x, .4) : R.pos.x + sin(R.yaw) * .5, mz = attacker?.pos ? lerp(R.pos.z, attacker.pos.z, .4) : R.pos.z + cos(R.yaw) * .5, my = R.pos.y + 1.22;
    if (arm === 'goldshield') this.dazzle();
    const sparks = n => { for (let i = 0; i < n; i++) c.fx?.emit(mx, my, mz, (Math.random() - .5) * 3, .5 + Math.random() * 1.9, (Math.random() - .5) * 3, .010, .32, [3.6, 2.5, 1.0], 1, 7); };
    if (this.parryT > 0) {
      c.sound?.burst?.(3100, .12, .30, 'bandpass', 3.6, 1900);
      c.sound?.tone?.(1480, 1120, .16, .07, 'triangle');
      sparks(12);
      c.jolt?.(.16);
      c.input?.rumble?.(.7, 130);
      if (s.weapons) s.weapons.hitstop = .06;
      this.hitstop = .06; this.shove = 1; this.guardCounterT = 1.4;
      if (!s.flags.parry) { s.flag('parry'); c.toast?.('Caught it. Wide open, now.', 2600); }
      return 'parry';
    }
    const kite = arm === 'kiteshield' || arm === 'goldshield', left = kite ? .05 : wood ? .12 : W?.guard ?? .4;
    s.vitals?.spend?.(kite ? .10 : wood ? .08 : .13);
    this.guardCounterT = 1.15; this.shove = 1;
    c.sound?.thud?.();
    c.sound?.burst?.(wood ? 520 : 1900, .08, .20, 'bandpass', wood ? 1.4 : 2.8, wood ? 260 : 900);
    if (!wood) sparks(5);
    c.jolt?.(.10);
    c.input?.rumble?.(.32, 70);
    if (s.vitals?.exhausted) { this.blocking = false; this.tiredT = 1.1; c.rider.knock?.(R.pos.x - mx, R.pos.z - mz, 1); } // her arms give way
    return { blocked: true, dmg: dmg * left };
  }

  step(dt, t, { ground, floor, dep, S_, hot }) {
    this.tickWorld(dt, t);
    const s = this.s, c = this.c, R = c.rider, I = c.input;
    const combat = this.inCombat();
    this.syncButton(combat);

    if (combat && s.weapons?.isMelee?.(s.tool)) this.learn(dt); else this.hintT = 0;
    this.guardCounterT = max(0, this.guardCounterT - dt);
    this.parryT = max(0, this.parryT - dt); this.tiredT = max(0, this.tiredT - dt); this.shove = max(0, (this.shove || 0) - dt * 6);
    if (s.vitals?.lying) { this.dodgeMove = this.takedown = null; this.blocking = false; s.vitals.lie(dt, t, floor); return true; }
    this.rollAttackT = max(0, this.rollAttackT - dt);
    if (this.hitstop > 0) this.hitstop = max(0, this.hitstop - dt);

    const modeBlocked = !c.playing() || c.mode() !== 'walk' || s.rest || s.panel || s.open || s.fish?.on || s.ranch?.mode || s.ring?.on || s.cook?.run || s.care?.g || s.body?.g || s.family?.still || s.healer?.sit || !!c.combo();
    if (this.carrying && (modeBlocked || dep > .82)) this.dropBody();

    // Block / Timed Parry input & touch button sync
    const hasBlockGear = !!(s.weapons?.isMelee?.(s.tool) || s.ward?.shield);
    const blkEl = this._blockEl ??= document.getElementById('bBlock');
    I.guard = combat && hasBlockGear && c.mode() === 'walk';
    if (blkEl) {
      const showBlk = c.mode() === 'walk' && !s.rest && !s.open && !s.panel && !this.carrying && (combat || !!this.locked) && hasBlockGear;
      blkEl.hidden = !showBlk;
    }
    const wantBlock = !I.frozen && !modeBlocked && c.mode() === 'walk' && !this.carrying && !this.takedown && !this.dodgeMove && !s.aiming && !s.vitals?.posing && !(this.tiredT > 0) && !(s.weapons?.atk && !s.weapons.atk.hit) &&
      (I.blockB || I.blockMouse || I.keys.has('AltLeft') || I.blockPad) && hasBlockGear && ((s.vitals?.stam ?? 1) > .05);
    if (wantBlock) {
      if (!this.blocking) {
        this.blocking = true;
        this.blockT = 0;
        // a parry is the first moment of a fresh guard; lifting it again and again is only a guard
        if (!(t - this._letGo < .45)) this.parryT = .24;
        if (s.weapons?.atk) { s.weapons.drop(); s.busy = 0; }
      } else {
        this.blockT += dt;
      }
      const f = s.weapons?.foe?.(WEAPONS.stick); if (f && hypot(I.x, I.y) < .2) R.yaw += wrap(atan2(f.pos.x - R.pos.x, f.pos.z - R.pos.z) - R.yaw) * min(1, dt * 10);
    } else {
      if (this.blocking) this._letGo = t;
      this.blocking = false; this.parryT = 0;
      this.blockT = 0;
    }
    if (blkEl) blkEl.classList.toggle('on', this.blocking);

    if (this.push) { const q = this.push; R.pos.x += q.x * q.v * dt; R.pos.z += q.z * q.v * dt; q.v *= exp(-5.5 * dt); if (q.v < .4 || c.mode() !== 'walk') this.push = null; }
    if (this.takedown) {
      if (modeBlocked || dep > .75) { this.takedown = null; return false; }
      return this.stepTakedown(dt, t, R, floor);
    }

    const cut = s.weapons?.atk?.hit; /* out of a finished blow she may jump aside */
    const blocked = modeBlocked || s.busy > 0 && !cut || !!s.vitals?.posing || dep > .72 || !!this.carrying;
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
        this.exhaustT = 14;
        c.toast?.('No breath left. One step back first.', 1800);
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
    if (s.weapons?.atk) { s.weapons.drop(); s.busy = 0; }
    s.weapons?.uncharge?.();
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
    const dur = roll ? .66 : .36;
    const spd = roll ? 5.6 : 6.6;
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
      this.rollAttackT = .45;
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

  /** over one shoulder: hands down first, then the back, then the boots under her again. The hips are as high as what lies under them */
  poseRoll(R, u) {
    R.begin('roll', 'ground'); R.plant = null; R.settle = .10;
    const f = ss(.04, .93, u), a = f * 2, tuck = ss(0, .22, u) * (1 - ss(.72, 1, u)), H = ROLL, i = min(H.length - 2, a / 2 * (H.length - 1) | 0), hy = lerp(H[i], H[i + 1], ss(0, 1, a / 2 * (H.length - 1) - i)), wt = this.s.weapons?.isMelee?.(this.s.tool);
    R.hips.position.set(0, hy + R.lay(0, 0) * .4, 0);
    R.hips.rotation.set(a * PI, -.30 * tuck, .34 * tuck);
    R.torso.rotation.set(.78 * tuck, .16 * tuck, -.14 * tuck);
    R.head.rotation.set(.70 * tuck, -.20 * tuck, 0);
    for (const i of [0, 1]) {
      const sg = i ? 1 : -1;
      _v0.set(sg * .115, lerp(-.86, -.30, tuck), lerp(.02, .30 + sg * .05, tuck)).applyQuaternion(R.hips.quaternion).add(R.hips.position);
      _v0.y = max(.09, _v0.y);
      const g = u < .5 ? 1 - ss(.08, .24, u) : ss(.64, .80, u); // the boots leave the ground late and are back on it early
      _v0.lerp(_v4.set(sg * .11, .0997 + R.lay(sg * .11, u < .5 ? -.12 : .06) + (u < .5 ? ss(0, .1, u) * .13 : 0), u < .5 ? -.12 - u : .08 + sg * .06), g);
      _v1.set(sg * .22, .35, 1).applyQuaternion(R.hips.quaternion).lerp(_v4.set(sg * .2, .1, 1), g);
      R.foot(i, _v0, _v1, u < .5 ? lerp(.7 * tuck, .9 * ss(0, .1, u), g) : .7 * tuck * (1 - g), sg * .10, u < .5 ? g * .7 * ss(0, .1, u) : 0);
      const down = ss(.02, .16, u) * (1 - ss(.24, .36, u));
      if (down > .5) R.hold(i, _v2.set(sg * .20, .07 + R.lay(sg * .2, .36), .36), palm(i, _v3.set(0, -1, -.1), _v4.set(-sg * .3, 0, 1)), i === 0 && wt ? 'axe' : 'flat', _v1.set(sg * .9, .3, -.3), true);
      else R.hold(i, _v2.set(sg * .10, .10, .27), i === 0 && wt ? frame(_v3.set(.35, .10, .90), _v4.set(.3, -.9, .1)) : palm(i, _v3.set(sg * .4, -.5, -.75), _v4.set(-sg * .6, .75, .2)), i === 0 && wt ? 'axe' : 'fist', _v1.set(sg * .85, -.45, .10));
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
    this.blocking = false;
    this.blockT = 0;
    const dur = kind === 'riposte' ? .78 : kind === 'strike' ? .85 : kind === 'choke' ? 1.3 : 1.1;
    const R = this.c.rider;
    this.takedown = {
      p, kind, weapon, t: 0, dur, done: false,
      x0: R.pos.x, z0: R.pos.z, yaw0: R.yaw,
    };
    if (kind === 'bind' || kind === 'hogtie') this.c.sound?.leather?.(.55);
    else if (kind === 'strike' || kind === 'riposte') this.c.sound?.swish?.();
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
    let tx, tz;
    if (td.kind === 'riposte') {
      const dx = td.x0 - p.pos.x, dz = td.z0 - p.pos.z, dl = hypot(dx, dz) || 1;
      tx = p.pos.x + (dx / dl) * .92;
      tz = p.pos.z + (dz / dl) * .92;
    } else {
      const fx = sin(p.yaw || 0), fz = cos(p.yaw || 0);
      const off = td.kind === 'choke' ? -.33 : td.kind === 'strike' ? -.86 : p.state === 'ko' ? -.55 : -.46;
      tx = p.pos.x + fx * off;
      tz = p.pos.z + fz * off;
    }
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

    const hitAt = td.kind === 'riposte' ? .56 : td.kind === 'strike' ? .68 : .86;
    if (td.kind === 'riposte' || td.kind === 'strike') this.poseStab(R, td, u, hitAt); else this.poseTakedown(R, td.kind, u);
    if (td.done && !td.bit) { td.bit = true; if (td.A) td.A.bit = true; }

    if (!td.done && u >= hitAt) {
      td.done = true;
      if (td.kind === 'bind' || td.kind === 'hogtie') {
        if (s.pirates?.tie) s.pirates.tie(p); else p.state = 'tied';
        p.lassoed = 0;
        c.sound?.leather?.(.85);
        c.input?.rumble?.(.22, 60);
      } else if (td.kind === 'riposte') {
        const wep = td.weapon || s.tool;
        const baseDmg = WEAPONS[wep]?.dmg || 28;
        const critDmg = max(48, baseDmg * 2.2);
        _v0.set(sin(R.yaw) * 4.2, .7, cos(R.yaw) * 4.2);
        if (s.pirates?.hitByPlayer) {
          s.pirates.hitByPlayer(p, critDmg, 25, _v0, { crit: true, weapon: wep });
        } else {
          p.hp = max(0, (p.hp || 0) - critDmg * 1.8);
          if (p.hp <= 0) p.state = 'dead';
        }
        if (s.weapons) s.weapons.hitstop = .07;
        this.hitstop = .07;
        c.sound?.burst?.(2200, .14, .30, 'bandpass', 2.4, 950);
        c.sound?.chime?.(.22);
        c.jolt?.(.34);
        c.input?.rumble?.(.65, 130);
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
      if (this.locked === p && p.state !== 'alive') this.unlock();
    }

    if (td.t >= td.dur) this.takedown = null;
    return true;
  }

  /** the last blow, with what she has in hand, by the same rows as any other */
  poseStab(R, td, u, hitAt) {
    const W = WEAPONS[td.weapon] || WEAPONS[this.s.tool] || WEAPONS.stick, A = td.A ??= { kind: 'light', style: W.move, step: W.move === 'slash' ? 2 : 0, two: W.two || 0, dur: td.dur, hitAt: hitAt * td.dur, st: null, bit: false };
    R.begin('stab', 'ground'); R.plant = null; R.settle = .12; R.hips.position.set(0, .965, 0); R.hips.rotation.set(0, 0, 0); R.torso.rotation.set(0, 0, 0); R.head.rotation.set(0, 0, 0);
    A.t = u * td.dur; strike(R, A, { legs: 1, torch: !!this.s.torchUp });
  }

  poseTakedown(R, kind, u) {
    R.begin('takedown_' + kind, 'ground'); R.plant = null; R.settle = .16;
    const mid = sin(u * PI);
    if (kind === 'bind' || kind === 'hogtie') {
      const k = ss(0, .25, u) * (1 - ss(.82, 1, u)), up = this.takedown?.p?.state !== 'ko' && !this.takedown?.done;
      if (up || this._upBind) { this._upBind = up || u < 1; const w = sin(u * PI * 7) * .05; R.hips.position.set(0, .95 - .09 * k, 0); R.hips.rotation.set(.16 * k, 0, 0); R.torso.rotation.set(.26 * k, w, 0); R.head.rotation.set(.34 * k, 0, 0); for (const i of [0, 1]) { const sg = i ? 1 : -1; R.foot(i, _v0.set(sg * .12, .0997, i ? .10 : -.14), _v1.set(sg * .2, .1, 1), 0, sg * .1); R.hold(i, _v0.set(sg * (.075 + w), .985 + (i ? w : -w), .335), palm(i, _v1.set(-sg * .8, -.3, .4), _v2.set(0, .2, 1)), 'rope', _v3.set(sg * .85, -.4, -.4), true); } return; }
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
    } else {
      // the forearm across his throat, the other hand locks it, and both go down together
      const on = ss(.08, .34, u), low = ss(.70, 1, u), sway = sin(u * 26) * .02 * on * (1 - low);
      R.hips.position.set(sway, .965 - .03 * on - .30 * low, -.05 * on - .06 * low);
      R.hips.rotation.set(-.06 * on + .24 * low, 0, sway * 2);
      R.torso.rotation.set(-.08 * on + .30 * low, .12 * on, 0);
      R.head.rotation.set(.04, -.34 * on, -.10 * on);
      R.foot(0, _v0.set(-.14, .0997, -.20), _v1.set(-.25, .1, 1), .35 * low, -.25, .35 * low);
      R.foot(1, _v0.set(.13, .0997, .06), _v1.set(.2, .1, 1), 0, .15);
      const y = lerp(1.20, 1.475, on) - .42 * low;
      R.hold(0, _v0.set(lerp(-.20, .135, on) + sway, y, lerp(.30, .335, on) + .10 * low), palm(0, _v1.set(.55, -.10, -.80), _v2.set(.95, .10, .15)), 'fist', _v3.set(-.75, -.55, .55), true);
      R.hold(1, _v0.set(.165 + sway, y + .02, lerp(.28, .17, on) + .10 * low), palm(1, _v1.set(-.8, .1, .5), _v2.set(-.35, .9, .2)), 'fist', _v3.set(.9, -.5, -.1), true);
      R.frown = .7 * on;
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

  // ---- Body Carry / Drop / Throw / Horse Stow ----
  speedCap() {
    let cap = 99;
    if (this.side !== null && this.side !== undefined) { const b = -cos(this.side); cap = b > .4 ? 1.75 : b > -.75 ? 1.65 : 4.4; } // round him or back from him at a step, towards him as fast as she likes
    if (this.carrying) cap = min(cap, 2.5);
    if (this.blocking) cap = min(cap, 1.8);
    return cap;
  }

  stowOnHorse(H) {
    const p = this.carrying;
    if (!p || !H || !H.tame || H.stowed) return false;
    this.carrying = null;
    p.carried = false;
    p.thrown = false;
    p.stowedOn = H;
    H.stowed = p;
    this.c.sound?.leather?.(.8);
    this.c.sound?.thud?.();
    this.c.input?.rumble?.(.25, 65);
    this.c.toast?.('Stowed across the rump.', 2400);
    this.updateStowed(this.c.time?.() || 0);
    return true;
  }

  takeFromHorse(H) {
    if (this.carrying || !H?.stowed) return false;
    const p = H.stowed;
    H.stowed = null;
    p.stowedOn = null;
    return this.pickUp(p);
  }

  updateStowed(t = 0) {
    const herd = this.c.herd?.();
    if (!herd) return;
    for (const H of herd) {
      const p = H.stowed;
      if (!p) continue;
      if (!p.root || !p.root.parent) {
        H.stowed = null;
        continue;
      }
      if (!H.spine || !H.spineInv) continue;
      H.backMatrix(_m4);
      const bare = !H.saddle;
      _v0.set(0, bare ? 1.66 : 1.70, -.50).applyMatrix4(_m4);
      _q0.setFromRotationMatrix(_m4);
      // Belly-down draped sideways across the hindquarters behind the rider
      _q1.setFromEuler(_e0.set(PI * .5, PI * .5, 0, 'YXZ'));
      p.root.quaternion.copy(_q0).multiply(_q1);
      const waist = .88 * (p.root.scale.y || 1);
      _v1.copy(_up).applyQuaternion(p.root.quaternion);
      p.root.position.copy(_v0).addScaledVector(_v1, -waist);
      p.pos.copy(_v0);
      p.root.visible = H.root ? H.root.visible : true;
      p.root.updateMatrixWorld(true);
      this.s.pirates?.animatePirate?.(p, .016, t);
    }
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
    const atRim = hypot(R.pos.x, R.pos.z) < 20 && (fx * -R.pos.x + fz * -R.pos.z) > 0;
    const vel = new V(fx * (atRim ? 9.2 : 6.8), atRim ? 4.6 : 3.6, fz * (atRim ? 9.2 : 6.8));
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
      // Volcano sacrifice -> achievement + Lava Bow!
      const craterY = c.volcano?.crater?.y ?? -99;
      if (hypot(b.pos.x, b.pos.z) < 13.5 && b.pos.y < craterY + 1.5 && craterY > 40) {
        c.volcano.crater.gulp?.(b.pos.x, b.pos.z);
        for (let k = 0; k < 40; k++) {
          const a = Math.random() * PI * 2, sp = .8 + Math.random() * 4.2;
          c.fx?.emit(
            b.pos.x + (Math.random() - .5) * 1.4, craterY + .35, b.pos.z + (Math.random() - .5) * 1.4,
            cos(a) * sp, 5.5 + Math.random() * 9.5, sin(a) * sp,
            .045 + Math.random() * .075, 1.8 + Math.random() * 1.1,
            [4.8, 1.1 + Math.random() * 1.6, .2], 1, 8.8
          );
        }
        c.sound?.burst?.(420, .8, .55, 'lowpass', .7, 110);
        c.sound?.boom_?.(.45);
        c.jolt?.(.45);
        c.input?.rumble?.(.9, 280);
        p.state = 'dead'; p.thrown = false; p.drownT = 0;
        if (p.root) p.root.visible = false;
        p.pos.set(0, -99, 0);
        if (this.locked === p) this.unlock();
        s.deeds?.hit?.('volcano_tribute');
        if (!(s.items?.lavabow > 0)) {
          s.add?.('lavabow', 1);
          s.ward?.equip?.('lavabow');
          c.sound?.chime?.(.25);
          c.toast?.('The mountain spat something back up. A lava bow, still warm.', 4800);
        } else {
          c.toast?.('The mountain accepted the offering.', 3000);
        }
        this.thrownBodies.splice(i, 1);
        continue;
      }

      const surf = c.surface ? c.surface(b.pos.x, b.pos.z) : { h: height(b.pos.x, b.pos.z), water: offshore(b.pos.x, b.pos.z) > 0 ? 0 : -9 };
      const gy = surf.h, wy = surf.water ?? -9, sub = wy - gy;
      const inWater = (sub > .12 || offshore(b.pos.x, b.pos.z) > .5) && b.pos.y <= max(wy, 0) + .08;
      if (inWater || b.pos.y <= gy + .18 || b.t > 3.5) {
        p.pos.set(b.pos.x, gy, b.pos.z);
        p.thrown = false;
        if (sub > .35) p.drownT = 0;
        if (p.root) {
          p.root.position.set(b.pos.x, (inWater ? max(gy, wy - .26) : gy) + .14, b.pos.z);
          p.root.rotation.set(PI * .5, b.yaw, 0);
          p.root.updateMatrixWorld(true);
        }
        if (inWater) {
          c.fx?.burst?.(b.pos.x, wy, b.pos.z, sub > .35 ? 24 : 18);
          c.fx?.splash?.(b.pos.x, wy, b.pos.z, _v0.set(b.vel.x * .2, 1, b.vel.z * .2), sub > .35 ? 5.6 : 4.5, sub > .35 ? 1.35 : 1.1);
          c.rings?.add?.(b.pos.x, b.pos.z, 1.3, .9, 1.6);
          c.sound?.splash?.(sub > .35 ? .45 : .28);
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
    if (this.carrying) {
      R.torso.rotation.z = .10;
      R.torso.rotation.x += .08;
      // right arm (hand 0) wraps up over the carried body on her right shoulder
      R.hold(0, _v0.set(-.21, .31, .18),
        palmFn(0, _v1.set(.25, .35, -.9), _v2.set(-.2, .9, .3)),
        'loose', _v3.set(-.68, -.52, -.35));
      R.act += '|carry';
      R.settle = .24;
      return;
    }
    if (this.blocking) {
      const shield = !!this.s.ward?.shield, W = WEAPONS[this.s.tool], two = W?.two && !this.s.torchUp ? W.two : 0, in_ = ss(0, .12, this.blockT), k = this.shove || 0;
      // side on, knees bent, behind what she holds; a blow pushes her back into them
      if (R.speed < .4) { R.hips.rotation.y += (shield ? -.42 : .10) * in_; R.torso.rotation.y += (shield ? .10 : -.06) * in_; R.head.rotation.y += (shield ? .30 : -.04) * in_; }
      R.crouch(.045 * in_ + k * .05, .10, .035 + k * .06);
      R.torso.rotation.x += .10 - k * .16; R.head.rotation.x += .05;
      R.frown = max(R.frown || 0, .55); R.smile = 0; R.squint = k;
      if (shield) {
        R.hold(1, _v0.set(.060, .245, .335 - k * .07), palmFn(1, _v1.set(-.80, -.05, .55), _v2.set(-.75, .62, .20)), 'fist', _v3.set(.85, -.80, .10));
        R.hold(0, _v5.set(-.255, .035, .10), frame(_v1.set(-.05, .55, .83), _v2.set(.10, -.83, .55)), 'sword', _v3.set(-.72, -.55, -.75));
      } else if (W?.move === 'thrust') {
        R.hold(0, _v0.set(-.215, .085, .250 - k * .05), frame(_v1.set(.80, .52, .26), _v2.set(.1, -.45, 1)), 'axe', _v3.set(-.85, -.6, -.4));
        if (two) R.join(1, _v5.set(0, .40, 0), _q0.setFromAxisAngle(_up, -.35), 'axe', _v4.set(.8, -.6, .1));
      } else {
        // the flat of it across her, point up to the left, the other hand behind
        R.hold(0, _v0.set(-.170, .215, .330 - k * .06), frame(_v1.set(.86, .50, -.05), _v2.set(.12, -.12, 1)), 'axe', _v3.set(-.80, -.72, -.25));
        if (two) R.join(1, _v5.set(0, two, 0), _q0.setFromAxisAngle(_up, -.15), 'axe', _v4.set(.75, -.8, .3));
        else R.hold(1, _v5.set(.165, .355, .250 - k * .05), palmFn(1, _v1.set(-.10, .10, 1), _v2.set(-.35, .92, .10)), 'flat', _v3.set(.80, -.75, -.10));
      }
      R.act += '|block';
      R.settle = .13;
    }
  }

  hang() {
    const t = this.c.time?.() || 0;
    this.updateStowed(t);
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
    this.s.pirates?.animatePirate?.(p, .016, t);
  }

  // ---- Contextual Actions ----
  actions(near, R) {
    const s = this.s, pos = R?.pos || R || this.c.me();
    if (this.takedown || this.dodgeMove) return;

    const herd = this.c.herd?.() || [];
    if (this.carrying) {
      let stowH = null, bestD = 2.7;
      for (const H of herd) {
        if (!H || !H.tame || H.stowed) continue;
        const d = hypot(H.pos.x - pos.x, H.pos.z - pos.z);
        if (d < bestD) { bestD = d; stowH = H; }
      }
      if (stowH) {
        near(stowH.pos.x, stowH.pos.z, 2.7, 'Stow on horse', () => this.stowOnHorse(stowH));
      } else {
        near(pos.x, pos.z, 3, 'Throw body', () => this.throwBody());
      }
      near(pos.x, pos.z, 3, 'Drop body', () => this.dropBody(), 1);
      return;
    }

    // Take stowed body off a nearby tame horse (on lure button so it never blocks Mount!)
    if (this.c.mode() === 'walk') {
      let takeH = null, bestD = 2.7;
      for (const H of herd) {
        if (!H || !H.tame || !H.stowed) continue;
        const d = hypot(H.pos.x - pos.x, H.pos.z - pos.z);
        if (d < bestD) { bestD = d; takeH = H; }
      }
      if (takeH) {
        near(takeH.pos.x, takeH.pos.z, 2.7, 'Take off horse', () => this.takeFromHorse(takeH), 1);
      }
    }

    // 1. High-priority stealth takedown on unaware nearby pirate
    const st = s.standing?.calm ? null : this.stealthTarget(pos);
    if (st) {
      const hx = pos.x, hz = pos.z; // before anything that lies at her feet
      if (s.tool === 'lasso') {
        near(hx, hz, 2.5, `Bind ${whom(st)} from behind`, () => this.startTakedown(st, 'bind'));
      } else if (MELEE.has(s.tool)) {
        near(hx, hz, 2.5, 'Strike from behind', () => this.startTakedown(st, 'strike', s.tool));
      } else {
        near(hx, hz, 2.5, `Choke ${whom(st)} out`, () => this.startTakedown(st, 'choke'));
      }
    }

    // 2. Critical Strike / Riposte on stance-broken pirates, Hogtie, and Pick up body
    const hasLasso = !!s.items?.lasso;
    const pirates = this.allPirates();
    for (const p of pirates) {
      if (!p || p === this.carrying || p.thrown || p.stowedOn) continue;
      const d = hypot(p.pos.x - pos.x, p.pos.z - pos.z);
      if (p.state === 'alive' && p.staggerT > 0 && d <= 2.2) {
        const hx = pos.x, hz = pos.z;
        near(hx, hz, 2.3, `Finish ${whom(p)}`, () => this.startTakedown(p, 'riposte', s.tool));
        if (hasLasso) near(p.pos.x, p.pos.z, 2.2, `Tie ${whom(p)} up`, () => this.startTakedown(p, 'hogtie'), 1);
      } else if (hasLasso && ((p.state === 'alive' && p.lassoed > 0) || p.state === 'ko') && d <= 2.1) {
        const hx = pos.x + (p.pos.x - pos.x) * .18, hz = pos.z + (p.pos.z - pos.z) * .18;
        near(hx, hz, 2.2, `Tie ${whom(p)} up`, () => this.startTakedown(p, 'hogtie'));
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

  /** out of whatever move she is in */
  quit() { this.unlock(); this.push = this.side = null; if (this.carrying) this.dropBody(); this.dodgeMove = this.takedown = this._reel = null; this.blocking = this.down = this.fired = false; this.iframes = this.blockT = this.guardCounterT = this.parryT = this.tiredT = this.shove = this.rollAttackT = this.hitstop = this.holdT = 0; this.setRing(0); }

  clear() {
    this.unlock();
    if (this.carrying) this.dropBody();
    for (const H of this.c.herd?.() || []) {
      if (H.stowed) { H.stowed.stowedOn = null; H.stowed = null; }
    }
    this.dodgeMove = null;
    this.takedown = null;
    this._reel = null;
    this.iframes = 0;
    this.blocking = false;
    this.blockT = 0;
    this.guardCounterT = 0;
    this.parryT = this.tiredT = this.shove = 0;
    this.rollAttackT = 0;
    this.hitstop = 0;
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
    for (const H of this.c.herd?.() || []) {
      if (H.stowed) { H.stowed.stowedOn = null; H.stowed = null; }
    }
    this.dodgeMove = null;
    this.takedown = null;
    this._reel = null;
    this.thrownBodies.length = 0;
    this.iframes = 0;
    this.blocking = false;
    this.blockT = 0;
    this.guardCounterT = 0;
    this.parryT = this.tiredT = this.shove = 0;
    this.rollAttackT = 0;
    this.hitstop = 0;
    this.down = false;
    this.holdT = 0;
    this.fired = false;
    this.setRing(0);
  }
}
