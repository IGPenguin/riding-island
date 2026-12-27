// Simple, performant Verlet ragdoll physics for corpses (articulated SkinnedMesh goats & oxen,
// plus ballistic tumble & slope settle for instanced hens and snakes).
// Active ragdolls run fixed-substep Verlet with zero per-frame allocations and auto-sleep at rest.
import * as THREE from 'three';
import { height, offshore } from './island.js';
const V = THREE.Vector3, Q = THREE.Quaternion, M4 = THREE.Matrix4;
const { sin, cos, abs, min, max, hypot, sqrt, atan2, PI } = Math, { clamp, damp } = THREE.MathUtils;

// scratch objects (zero per-frame heap allocations)
const vA = new V(), vB = new V(), vC = new V(), vD = new V(), vE = new V(), vF = new V(), vG = new V();
const qA = new Q(), qB = new Q(), qC = new Q(), mA = new M4(), UP = new V(0, 1, 0);

// Node indices for quadruped ragdoll (13 Verlet particles):
// 0: chest (front torso), 1: rump (hind torso), 2: ribSide (torso roll stabilizer),
// 3: neck (nape), 4: head (muzzle/skull),
// 5: FL knee, 6: FL foot, 7: FR knee, 8: FR foot,
// 9: BL knee/hock, 10: BL foot, 11: BR knee/hock, 12: BR foot
const NODES = 13;

export class Ragdoll {
  constructor(s) {
    this.s = s; this.c = s.c;
    this.list = []; // active/sleeping quadruped ragdolls
    this.byA = new Map();
  }
  /** attach a Verlet ragdoll to a freshly killed Goat or Ox */
  add(A, vel) {
    if (!A?.B?.body || this.byA.has(A)) return;
    A.pos.y = height(A.pos.x, A.pos.z);
    A.root.position.copy(A.pos);
    A.root.rotation.set(0, A.yaw || 0, 0);
    A.root.updateMatrixWorld(true);
    const S = A.root.scale.x, J = A.rig.J, B = A.B, ox = !!A.rig.ox;
    const p = new Float32Array(NODES * 3), o = new Float32Array(NODES * 3), rad = new Float32Array(NODES);
    const wPos = (bone, lx, ly, lz, out) => out.set(lx, ly, lz).applyMatrix4(bone.matrixWorld);

    // Sample current world positions of the live rig so the transition into ragdoll is seamless!
    const chestY = ox ? .52 : .52, chestZ = ox ? .20 : .18, rumpZ = ox ? -.26 : -.24, ribX = ox ? .16 : .14;
    const init = [
      wPos(B.body, 0, chestY, chestZ, new V()),
      wPos(B.body, 0, chestY, rumpZ, new V()),
      wPos(B.body, ribX, chestY, (chestZ + rumpZ) * .5, new V()),
      wPos(B.nape, 0, 0, 0, new V()),
      wPos(B.head, 0, -.02, .14, new V()),
      wPos(B.l01, 0, 0, 0, new V()), wPos(B.l02, 0, 0, 0, new V()),
      wPos(B.l11, 0, 0, 0, new V()), wPos(B.l12, 0, 0, 0, new V()),
      wPos(B.l21, 0, 0, 0, new V()), wPos(B.l23 || B.l22, 0, 0, 0, new V()),
      wPos(B.l31, 0, 0, 0, new V()), wPos(B.l33 || B.l32, 0, 0, 0, new V()),
    ];
    const rScale = [
      .15, .15, .12, .09, .095,
      .055, .048, .055, .048,
      .062, .048, .062, .048,
    ];
    for (let i = 0; i < NODES; i++) {
      const k = i * 3;
      rad[i] = rScale[i] * S;
      const iy = max(init[i].y, height(init[i].x, init[i].z) + rad[i]);
      p[k] = o[k] = init[i].x;
      p[k + 1] = o[k + 1] = iy;
      p[k + 2] = o[k + 2] = init[i].z;
    }

    // Build structural + volume-preserving distance constraints: [a, b, len, stiff, minOnly]
    const dist = (a, b) => init[a].distanceTo(init[b]);
    const ties = [];
    const addTie = (a, b, stiff = 1, minOnly = 0, len = dist(a, b)) => {
      if (len > 1e-4) ties.push([a, b, len, stiff, minOnly]);
    };
    // Rigid torso triangle (0-1-2) holds chest-rump length & body width
    addTie(0, 1, 1.0); addTie(0, 2, 1.0); addTie(1, 2, 1.0);
    // Neck & head chain + soft bend limit so neck doesn't fold inside the ribs
    addTie(0, 3, 1.0); addTie(3, 4, 1.0);
    addTie(1, 3, .35, 1, dist(1, 3) * .80);
    addTie(0, 4, .35, 1, dist(0, 4) * .72);
    // Four limbs attached to chest (front) / rump (hind) with cross-braces
    for (const [root, kn, ft, opp] of [[0, 5, 6, 1], [0, 7, 8, 1], [1, 9, 10, 0], [1, 11, 12, 0]]) {
      addTie(root, kn, 1.0); addTie(kn, ft, 1.0);
      addTie(root, ft, .32, 1, dist(root, ft) * .52); // knee doesn't collapse to zero
      addTie(opp, kn, .22, 1, dist(opp, kn) * .68);   // limb stays on its end of torso
    }
    // Keep left & right pairs from crossing deeply through each other
    addTie(5, 7, .25, 1, dist(5, 7) * .65);
    addTie(9, 11, .25, 1, dist(9, 11) * .65);

    // Precompute bind-pose local bone directions (normalized) for fast bone orienting
    const dir = (a, b) => new V(J[b][0] - J[a][0], J[b][1] - J[a][1], J[b][2] - J[a][2]).normalize();
    const rest = {
      neck: dir('neck', 'nape'), nape: dir('nape', 'head'), head: new V(0, -.02, .14).normalize(),
      l00: dir('l00', 'l01'), l01: dir('l01', 'l02'),
      l10: dir('l10', 'l11'), l11: dir('l11', 'l12'),
      l20: dir('l20', 'l21'), l21: dir('l21', 'l22'), l22: dir('l22', 'l23'),
      l30: dir('l30', 'l31'), l31: dir('l31', 'l32'), l32: dir('l32', 'l33'),
    };
    const orig = {
      chest: new V(0, chestY, chestZ),
      rump: new V(0, chestY, rumpZ),
      rib: new V(ribX, chestY, (chestZ + rumpZ) * .5),
      bodyPos: B.body.position.clone(),
    };

    // Apply initial impact momentum + natural topple to one side so it crumples realistically
    const side = A.side || (Math.random() < .5 ? -1 : 1);
    const sx = cos(A.yaw) * side, sz = -sin(A.yaw) * side; // world sideways vector
    const massK = ox ? .11 : .24;
    const vx = (vel ? clamp(vel.x * massK, -3.2, 3.2) : 0) + sx * (ox ? .75 : 1.05);
    const vz = (vel ? clamp(vel.z * massK, -3.2, 3.2) : 0) + sz * (ox ? .75 : 1.05);
    const vy = vel ? clamp(vel.y * massK * .4, -.4, .65) : .15;
    const dt0 = 1 / 60;
    for (let i = 0; i < NODES; i++) {
      const k = i * 3;
      const top = i < 5 ? 1.15 : i % 2 === 1 ? .6 : .15; // upper body topples faster than hooves on ground
      o[k] = p[k] - vx * top * dt0;
      o[k + 1] = p[k + 1] - (vy * top - (i < 5 ? .2 : 0)) * dt0;
      o[k + 2] = p[k + 2] - vz * top * dt0;
    }

    const r = {
      A, p, o, rad, ties, rest, orig, S, ox,
      asleep: false, stillT: 0, age: 0,
      tailA: 0, tailV: (Math.random() - .5) * 4,
    };
    this.list.push(r);
    this.byA.set(A, r);
    // Reset root rotation to identity quaternion-driven mode
    A.root.rotation.set(0, 0, 0);
    A.B.body.position.set(0, 0, 0);
    A.B.body.rotation.set(0, 0, 0);
    A.fur.uFur2.value = 1;
    A.rag = r;
  }
  /** detach and clean up ragdoll when corpse respawns or despawns */
  drop(A) {
    const r = this.byA.get(A); if (!r) return;
    this.byA.delete(A);
    const i = this.list.indexOf(r); if (i >= 0) this.list.splice(i, 1);
    A.rag = null;
    if (A.B?.body) {
      A.B.body.position.copy(r.orig.bodyPos);
      for (const k in A.B) A.B[k].rotation.set(0, 0, 0);
    }
    A.root.quaternion.set(0, 0, 0, 1);
    A.root.rotation.set(0, A.yaw || 0, 0);
  }
  /** nudge any corpse near point p (rider or horse walking over it) */
  nudge(r, px, pz, vx, vz, reach) {
    const p = r.p, o = r.o, dx = p[0] - px, dz = p[2] - pz, d = hypot(dx, dz);
    if (d > reach || d < 1e-4) return;
    const sp = hypot(vx, vz); if (sp < .6) return;
    r.asleep = false; r.stillT = 0;
    const k = min(1, sp * .18) * (1 - d / reach) * (r.ox ? .012 : .026);
    const nx = dx / d * k + vx * .0035, nz = dz / d * k + vz * .0035;
    for (let i = 0; i < NODES; i++) {
      const j = i * 3;
      o[j] -= nx; o[j + 2] -= nz; o[j + 1] -= .004 * k;
    }
  }
  update(dt) {
    if (!this.list.length) return;
    const c = this.c, me = c.me(), mv = c.mover(), cam = c.camera.position, solids = c.solids;
    const sub = dt > .02 ? 2 : 1, h = min(dt, .034) / sub, h2 = h * h;

    for (let idx = this.list.length - 1; idx >= 0; idx--) {
      const r = this.list[idx], A = r.A;
      if (!A.dead || A.fade > 1 || !A.root.parent) { this.drop(A); continue; }
      r.age += dt;
      // check interactive wake-up from rider/horse passing close
      if (abs(r.p[0] - me.x) < 4 && abs(r.p[2] - me.z) < 4) {
        this.nudge(r, me.x, me.z, mv.x, mv.z, .85 * r.S + (c.mode() === 'ride' ? .75 : .35));
      }
      if (r.asleep) continue;
      // far offscreen corpses settle immediately to save CPU
      if (hypot(r.p[0] - cam.x, r.p[2] - cam.z) > 95 && r.age > 1.2) { r.asleep = true; continue; }

      const p = r.p, o = r.o, rad = r.rad, ties = r.ties;
      let maxMove = 0;
      // Gather nearby solids once per corpse
      const near = [];
      for (let i = 0; i < solids.length; i++) {
        const q = solids[i];
        if (!q.r || q.climb || q.low) continue;
        if (abs(q.x - p[0]) < q.r + 2.2 * r.S && abs(q.z - p[2]) < q.r + 2.2 * r.S) near.push(q);
      }

      for (let step = 0; step < sub; step++) {
        // 1. Verlet integration (gravity + mild air drag + water buoyancy)
        const drag = .986;
        for (let i = 0; i < NODES; i++) {
          const k = i * 3, x = p[k], y = p[k + 1], z = p[k + 2];
          let vx = (x - o[k]) * drag, vy = (y - o[k + 1]) * drag, vz = (z - o[k + 2]) * drag;
          o[k] = x; o[k + 1] = y; o[k + 2] = z;
          let gy = -11.5;
          if (offshore(x, z) > -2 && y < .15) { gy = 3.5; vx *= .92; vy *= .88; vz *= .92; }
          p[k] = x + vx; p[k + 1] = y + vy + gy * h2; p[k + 2] = z + vz;
        }
        // 2. Distance constraints (4 iterations)
        for (let it = 0; it < 4; it++) {
          for (let ti = 0; ti < ties.length; ti++) {
            const [a, b, restL, stiff, minOnly] = ties[ti];
            const ka = a * 3, kb = b * 3;
            const dx = p[kb] - p[ka], dy = p[kb + 1] - p[ka + 1], dz = p[kb + 2] - p[ka + 2];
            const d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
            if (minOnly && d >= restL) continue;
            const diff = (d - restL) / d * .5 * stiff;
            const ox_ = dx * diff, oy_ = dy * diff, oz_ = dz * diff;
            p[ka] += ox_; p[ka + 1] += oy_; p[ka + 2] += oz_;
            p[kb] -= ox_; p[kb + 1] -= oy_; p[kb + 2] -= oz_;
          }
          // 3. Terrain collision + slope-aware friction + solid pushout
          for (let i = 0; i < NODES; i++) {
            const k = i * 3, x = p[k], z = p[k + 2], rr_ = rad[i];
            const gy = height(x, z) + rr_;
            if (p[k + 1] < gy) {
              p[k + 1] = gy;
              // compute local terrain slope to modulate sliding vs gripping
              const sx = (height(x + .3, z) - height(x - .3, z)) / .6;
              const sz = (height(x, z + .3) - height(x, z - .3)) / .6;
              const steep = hypot(sx, sz);
              const grip = clamp(.72 - steep * .55, .14, .76);
              o[k] += (x - o[k]) * grip;
              o[k + 2] += (z - o[k + 2]) * grip;
              if (steep > .38) {
                // gravity component down steep hillsides
                p[k] -= sx * steep * 2.2 * h2;
                p[k + 2] -= sz * steep * 2.2 * h2;
              }
            }
            for (let j = 0; j < near.length; j++) {
              const q = near[j], dx = p[k] - q.x, dz = p[k + 2] - q.z, m = q.r + rr_;
              if (abs(dx) > m || abs(dz) > m) continue;
              const d = hypot(dx, dz) || 1e-5;
              if (d < m) { p[k] += dx / d * (m - d); p[k + 2] += dz / d * (m - d); }
            }
          }
        }
      }

      // Measure kinetic energy for auto-sleep
      for (let i = 0; i < NODES; i++) {
        const k = i * 3;
        const dm = abs(p[k] - o[k]) + abs(p[k + 1] - o[k + 1]) + abs(p[k + 2] - o[k + 2]);
        if (dm > maxMove) maxMove = dm;
      }
      if (maxMove < .0022 && r.age > .45) {
        r.stillT += dt;
        if (r.stillT > .55) r.asleep = true;
      } else r.stillT = 0;

      // Damped limp tail settle
      r.tailV += (-r.tailA * 18 - r.tailV * 5) * dt;
      r.tailA += r.tailV * dt;

      this.apply(r);
    }
  }
  /** project Verlet particles back onto the SkinnedMesh bones in local bone space */
  apply(r) {
    const { A, p, rest, orig, S } = r, B = A.B;
    const get = (i, out) => out.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);

    // 1. Torso orientation from chest (0), rump (1), ribSide (2)
    get(0, vA); get(1, vB); get(2, vC);
    const mid = vD.copy(vA).add(vB).multiplyScalar(.5);
    const fwd = vE.copy(vA).sub(vB).normalize(); // +Z in goat local space
    const side = vF.copy(vC).sub(mid);
    side.addScaledVector(fwd, -side.dot(fwd));
    if (side.lengthSq() < 1e-6) side.crossVectors(UP, fwd);
    side.normalize(); // +X in goat local space
    const up = vG.crossVectors(fwd, side).normalize(); // +Y in goat local space
    side.crossVectors(up, fwd).normalize();
    mA.makeBasis(side, up, fwd);
    qA.setFromRotationMatrix(mA); // world quaternion of torso/root

    // Position A.root so its local torso center maps right onto `mid`
    vC.copy(orig.chest).add(orig.rump).multiplyScalar(.5 * S).applyQuaternion(qA);
    A.root.position.copy(mid).sub(vC);
    A.root.quaternion.copy(qA);
    A.pos.set(mid.x, height(mid.x, mid.z), mid.z);

    // Helper: convert world point into A.root unscaled local space (matching bind-pose coordinates)
    const invQ = qB.copy(qA).invert(), invS = 1 / S;
    const toLocal = (i, out) => get(i, out).sub(A.root.position).applyQuaternion(invQ).multiplyScalar(invS);

    // 2. Spine -> Neck -> Nape -> Head
    const nPos = vA.copy(B.neck.position);
    const napeL = toLocal(3, vB), headL = toLocal(4, vC);
    // neck aims toward nape
    vD.copy(napeL).sub(nPos);
    if (vD.lengthSq() > 1e-6) {
      vD.normalize();
      B.neck.quaternion.setFromUnitVectors(rest.neck, vD);
      // nape aims toward head in neck's frame
      qC.copy(B.neck.quaternion).invert();
      vE.copy(headL).sub(napeL);
      if (vE.lengthSq() > 1e-6) {
        vE.normalize().applyQuaternion(qC);
        B.nape.quaternion.setFromUnitVectors(rest.nape, vE);
        B.head.quaternion.set(0, 0, 0, 1);
      }
    }
    // limp ears & jaw
    B.jaw.rotation.set(.12, 0, 0);
    B.earL.rotation.set(.1, 0, .45);
    B.earR.rotation.set(.1, 0, -.45);
    B.tail.rotation.set(-.55 + r.tailA * .25, r.tailA * .3, 0);
    if (B.tl1) { B.tl1.rotation.set(-.25, r.tailA * .2, 0); B.tl2.rotation.set(-.18, 0, 0); B.tl3.rotation.set(-.1, 0, 0); }

    // 3. Limbs: orient upper & lower bone chains toward Verlet knee & foot nodes
    const limb = (b0, b1, b2, r0, r1, iKn, iFt) => {
      const p0 = vA.copy(b0.position);
      const p1 = toLocal(iKn, vB);
      const p2 = toLocal(iFt, vC);
      vD.copy(p1).sub(p0);
      if (vD.lengthSq() > 1e-6) {
        vD.normalize();
        b0.quaternion.setFromUnitVectors(r0, vD);
        qC.copy(b0.quaternion).invert();
        vE.copy(p2).sub(p1);
        if (vE.lengthSq() > 1e-6) {
          vE.normalize().applyQuaternion(qC);
          b1.quaternion.setFromUnitVectors(r1, vE);
          if (b2) b2.quaternion.set(0, 0, 0, 1);
        }
      }
    };
    limb(B.l00, B.l01, B.l02, rest.l00, rest.l01, 5, 6);
    limb(B.l10, B.l11, B.l12, rest.l10, rest.l11, 7, 8);
    // Hind legs have thigh (l20) -> shank (l21) -> cannon (l22) -> foot (l23)
    const hind = (b0, b1, b2, b3, r0, r1, iKn, iFt) => {
      const p0 = vA.copy(b0.position);
      const p1 = toLocal(iKn, vB);
      const p2 = toLocal(iFt, vC);
      vD.copy(p1).sub(p0);
      if (vD.lengthSq() > 1e-6) {
        vD.normalize();
        b0.quaternion.setFromUnitVectors(r0, vD);
        qC.copy(b0.quaternion).invert();
        vE.copy(p2).sub(p1);
        if (vE.lengthSq() > 1e-6) {
          vE.normalize().applyQuaternion(qC);
          b1.quaternion.setFromUnitVectors(r1, vE);
          b2.quaternion.set(0, 0, 0, 1);
          if (b3) b3.quaternion.set(0, 0, 0, 1);
        }
      }
    };
    hind(B.l20, B.l21, B.l22, B.l23, rest.l20, rest.l21, 9, 10);
    hind(B.l30, B.l31, B.l32, B.l33, rest.l30, rest.l31, 11, 12);
    A.fur.uFur2.value = 1;
  }
  /** ballistic tumble impulse for a freshly killed hen/rooster (instanced Flock) */
  henHit(b, vel) {
    const k = .14;
    b.rv = new V(
      vel ? clamp(vel.x * k, -3.5, 3.5) : (Math.random() - .5) * 1.6,
      vel ? clamp(abs(vel.y) * .06 + 1.4, .9, 2.4) : 1.5,
      vel ? clamp(vel.z * k, -3.5, 3.5) : (Math.random() - .5) * 1.6
    );
    b.rp = 0; b.rr = 0; b.rSpin = (Math.random() < .5 ? 1 : -1) * (5 + Math.random() * 4);
    b.hop = max(b.hop || 0, .06);
  }
  /** advance a tumbling hen corpse with ground bounce, slope slide & terrain settle */
  henStep(b, dt) {
    if (!b.rv) return;
    const rv = b.rv;
    rv.y -= 11.5 * dt;
    b.p.x += rv.x * dt; b.p.z += rv.z * dt;
    b.hop = (b.hop || 0) + rv.y * dt;
    const gy = height(b.p.x, b.p.z);
    b.p.y = gy;
    if (b.hop <= 0) {
      b.hop = 0;
      if (rv.y < -.9) { rv.y = -rv.y * .28; rv.x *= .55; rv.z *= .55; b.rSpin *= .5; }
      else {
        rv.y = 0;
        const sx = (height(b.p.x + .25, b.p.z) - height(b.p.x - .25, b.p.z)) / .5;
        const sz = (height(b.p.x, b.p.z + .25) - height(b.p.x, b.p.z - .25)) / .5;
        const steep = hypot(sx, sz);
        if (steep > .36) { rv.x -= sx * 3.2 * dt; rv.z -= sz * 3.2 * dt; }
        const f = Math.exp(-7.5 * dt);
        rv.x *= f; rv.z *= f; b.rSpin *= Math.exp(-9 * dt);
      }
    }
    b.yaw += b.rSpin * dt * (b.hop > 0 ? .55 : .15);
    if (b.hop <= 0 && hypot(rv.x, rv.z) < .04) { b.rv = null; }
  }
}
