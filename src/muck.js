// Where muck comes from. The animal stands still, the tail goes up, and it falls out from under the root of it, piece by piece.
import * as THREE from 'three';
import { height, offshore, fresh } from './island.js';
const { sin, cos, min, max, hypot, abs } = Math, V = THREE.Vector3, rr = (a, b) => a + Math.random() * (b - a), ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** n: pieces, s: how big one is, gap: seconds between two, wait: seconds until the next time, h, sy: the heap and how flat it is */
export const KIND = { horse: { n: 6, s: 1, gap: .26, h: 1, sy: 1 }, cow: { n: 5, s: 1.15, gap: .30, wait: [420, 800], h: 1.2, sy: .42 }, goat: { n: 9, s: .30, gap: .10, wait: [380, 760], h: .46, sy: .55 } };
export const KINDS = ['horse', 'cow', 'goat'];
const MAX = 30, clod = () => { const g = new THREE.IcosahedronGeometry(.050, 1).scale(1.12, .84, 1), n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); return g; };
export class Muck {
  constructor(F) { this.F = F; this.J = []; this.C = []; this.o = new THREE.Object3D(); this.p = new V(); const m = this.m = new THREE.InstancedMesh(clod(), F.heapM, MAX); m.count = 0; m.visible = false; m.castShadow = true; m.frustumCulled = false; F.G.add(m); }
  still(A) { return abs(A.speed ?? A.v ?? 0) < .25 && !A.dead && !A.air && !A.ride && !(A.swim > .2) && !(A.y > .05) && !(A.motion?.life.lie > .05) && !(A.lz > .3); }
  busy(A) { return this.J.some(j => j.A === A); }
  /** false: not now, it is walking, lying or standing in the water */
  start(A, kind) { const x = A.pos.x, z = A.pos.z; if (!this.still(A) || this.busy(A) || offshore(x, z) > -4 || fresh(x, z) < .5) return false; this.J.push({ A, kind, t: 0, n: 0, d: null }); return true; }
  tail(A, k) { if (A.motion) A.motion.life.muW = k; else A.mu = k; }
  root(A, o) { const b = A.motion ? A.bone('Tail1') : A.B.tail; b.updateWorldMatrix(true, false); o.setFromMatrixPosition(b.matrixWorld); const s = A.root.scale.y, k = A.motion ? [.05, .13] : [.02, .05]; o.x -= sin(A.yaw) * k[0] * s; o.z -= cos(A.yaw) * k[0] * s; o.y -= k[1] * s; return o; }
  /** true: a heap has changed and must be drawn again */
  update(dt) {
    const F = this.F, c = F.c; let ch = 0; for (let i = this.J.length; i--;) {
      const j = this.J[i], A = j.A, K = KIND[j.kind], end = 1 + K.n * K.gap; j.t += dt; if (!this.still(A) && j.t < end + .3) j.t = max(j.t, end + .3); /* off it goes: the tail comes down */ this.tail(A, ss(0, .8, j.t) * (1 - ss(end + .3, end + 1.2, j.t)));
      if (j.t > end + 1.2 || !A.root.parent || A.dead) { this.tail(A, 0); this.J.splice(i, 1); continue; }
      if (j.t > 1 + j.n * K.gap && j.n < K.n && j.t < end + .3) { j.n++; if (this.C.length < MAX) { const p = this.root(A, new V()), a = A.yaw + rr(-.5, .5), v = rr(.05, .35); this.C.push({ p, x: -sin(a) * v, z: -cos(a) * v, y: -.2, r: rr(0, 6), w: rr(-6, 6), s: K.s * A.root.scale.y / (A.motion ? 1 : j.kind === 'cow' ? 1.9 : 1) * rr(.8, 1.15), j }); } }
    }
    for (let i = this.C.length; i--;) {
      const q = this.C[i], d = q.j.d, K = KIND[q.j.kind]; q.y -= 9.8 * dt; q.p.x += q.x * dt; q.p.z += q.z * dt; q.p.y += q.y * dt; q.r += q.w * dt; const g = height(q.p.x, q.p.z) + (d ? .08 * d.s * K.sy : 0); if (q.p.y > g) continue; this.C.splice(i, 1); ch = 1;
      if (!d) { q.j.d = F.drop(q.p.x, q.p.z, KINDS.indexOf(q.j.kind)); if (q.j.d) { q.j.full = q.j.d.s; q.j.d.s *= .45; } } else d.s = min(q.j.full, d.s + q.j.full * .6 / max(1, K.n - 1));
      const e = hypot(q.p.x - c.me().x, q.p.z - c.me().z); if (e < 22) c.sound.burst(q.j.kind === 'goat' ? 900 : 230, q.j.kind === 'goat' ? .03 : .09, (q.j.kind === 'goat' ? .03 : .13) * (1 - e / 26), 'lowpass', 1, 90); if (q.j.kind === 'horse' && q.j.A.tame && !F.s.flags.plop && e < 22) { F.s.flag('plop'); const A = q.j.A; setTimeout(() => c.toast(`${A.name}! Manners!`, 2400), 900); }
    }
    const m = this.m, o = this.o; m.count = this.C.length; m.visible = m.count > 0; if (m.count) { this.C.forEach((q, i) => { o.position.copy(q.p); o.rotation.set(q.r, q.r * .7, 0); o.scale.setScalar(q.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; } return ch;
  }
  /** her goats and oxen, twice a second. Far from her nobody has to see it: the heap is simply there */
  round(dt, me) {
    const s = this.F.s, c = this.F.c; let ch = 0; const go = (A, kind) => { if (A.kid || A.dead || A.sh || A.ride) return; const w = KIND[kind].wait; A.poo ??= rr(40, w[1]); if ((A.poo -= dt) > 0) return; const d = hypot(A.pos.x - me.x, A.pos.z - me.z); if (d > 120) return; const far = d > 40 || !A.root.visible; if (far ? this.F.drop(A.pos.x - sin(A.yaw) * .5, A.pos.z - cos(A.yaw) * .5, KINDS.indexOf(kind)) : this.start(A, kind)) { A.poo = rr(...w); ch = far ? 1 : ch; } };
    for (const g of c.animals().goats) if (g.friend || g.pen) go(g, 'goat'); for (const o of s.plains?.oxen || []) go(o, 'cow'); return ch;
  }
}
