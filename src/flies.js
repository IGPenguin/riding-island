// The flies of a warm, still day: round a horse's eyes and flanks, over every heap, over whatever lies dead. A tail, a toss of the head or a hand sends them up.
// How many there are is decided in togs.js; here they are only few, small and a nuisance.
import * as THREE from 'three';
import { buzzing, flies } from './togs.js';
const { sin, cos, min, max, hypot, round, random } = Math, rr = (a, b) => a + random() * (b - a), N = 56, SEE = 13, V = THREE.Vector3;
/** where they sit down: measured on the coat of horse.glb, metres, hooves at 0 */
const FACE = [[.152, 1.885, 1.20], [.150, 1.86, 1.27], [.146, 1.82, 1.24]], BODY = [[.349, 1.30, -.60], [.348, 1.20, -.61], [.296, 1.244, -.336], [.333, 1.21, -.01], [.329, 1.297, -.02], [.304, 1.178, .343], [.287, 1.34, .48], [.310, 1.05, .48]];
export class Buzz {
  constructor(s) {
    this.s = s; this.tk = 0; this.hum = 0; this.L = Array.from({ length: N }, () => ({ h: null, p: new V(0, -99, 0), v: new V(), a: null, sd: 1, sit: 0, t: 0, ph: random() * 60, up: 0 })); this.q = new V(); this.m = new THREE.Matrix4();
    const g = new THREE.BufferGeometry(); this.at = new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.at);
    this.mesh = new THREE.Points(g, new THREE.PointsMaterial({ color: '#0b0a09', size: .017, sizeAttenuation: true })); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.castShadow = false; s.group.add(this.mesh);
  }
  get c() { return this.s.c; }
  // ---- muck ----
  /** heaps that bother this horse: those in its pen, those in its stall, else those close by */
  muck(H) { const s = this.s; if (H.act?.k === 'stall') return 2 * (H.act.b?.st[H.act.i]?.dung || 0); let n = 0; for (const d of s.farm.D) if (H.pen ? s.ranch.pen(d) === H.pen : hypot(d.x - H.pos.x, d.z - H.pos.z) < 6) n++; return n; }
  /** more than is fair for those who live there: 0..1 */
  foul(H) { const inn = H.act?.k === 'stall'; if (!inn && !H.pen) return 0; const n = this.muck(H), fair = inn ? 3 : 2 + 2 * this.c.herd().filter(o => o.pen === H.pen).length; return min(1, max(0, n - fair) / 4); }
  /** a dirty floor spoils the mood a little, and a shovel gives that back at once */
  mood(H) { const f = H.foul_ = this.foul(H), k = H.mk_ || 0; if (f > 0) { const w = .12 + .20 * f; if ((H.sour || 0) < w) { H.mk_ = min(w, k + w - (H.sour || 0)); H.sour = w; } } else if (k) { H.sour = max(0, (H.sour || 0) - k); H.mk_ = 0; } }
  // ---- who has some ----
  hosts(cam) {
    const s = this.s, c = this.c, w = c.weather, day = buzzing(w), L = []; if (day < .05) return L; const near = p => hypot(p.x - cam.x, p.z - cam.z);
    for (const H of c.herd()) { const d = near(H.pos); if (d > SEE || !H.root.visible || H.speed > 1.5 || H.depth > .6) continue; const n = round(flies(H, w, this.muck(H)) * (s.flyguard?.left(H.pos) ?? 1) * 11), mask = !!H.tk?.fy; if (n) L.push({ k: 'horse', o: H, n: mask ? Math.ceil(n * .4) : n, d, mask }); }
    for (const q of s.farm.D) { const d = near(q); if (d < SEE) L.push({ k: 'heap', o: q, x: q.x, y: q.y + .10, z: q.z, r: .13, n: round(1 + 3 * day), d }); }
    for (const b of s.stable.L) if (b.stage > 3 && near(b) < SEE + 6) for (const q of b.st) if (q.dung > 0 && q.D?.[q.dung - 1]) { const p = q.D[q.dung - 1].getWorldPosition(new V()), d = near(p); if (d < SEE) L.push({ k: 'heap', o: q, x: p.x, y: p.y + .08, z: p.z, r: .13, n: round(1 + 3 * day), d }); }
    const dead = g => { const d = g.dead > 6 ? near(g.pos) : 99; if (d < SEE) L.push({ k: 'dead', o: g, x: g.pos.x, y: g.pos.y + .30, z: g.pos.z, r: .30, n: round(3 + 9 * day), d }); }; c.animals().goats.forEach(dead); for (const h of s.plains?.H || []) if (h.k !== 'goat') (h.L || []).forEach(dead);
    return L.sort((a, b) => a.d - b.d);
  }
  deal(cam) {
    const H = this.hosts(cam), by = new Map(H.map(h => [h.o, h])); let left = N; for (const h of H) { h.n = min(h.n, left); left -= h.n; h.c = 0; }
    for (const f of this.L) { if (!f.h) continue; const h = by.get(f.h.o); if (h && h.c < h.n) { h.c++; f.h = h; if (h.mask && f.face) { this.choose(f); f.up = .8; } } else { f.h = null; f.out = 1.6; f.sit = 0; } }
    for (const h of H) for (const f of this.L) { if (h.c >= h.n) break; if (f.h || f.out > 0) continue; f.h = h; h.c++; this.choose(f); this.point(f, f.p); f.p.x += rr(-.7, .7); f.p.y += rr(.1, .6); f.p.z += rr(-.7, .7); f.v.set(0, 0, 0); } this.any = H.length > 0;
  }
  choose(f) { const h = f.h; f.sit = 0; f.t = rr(.8, 3.5); f.sd = random() < .5 ? -1 : 1; f.low = h.k === 'horse' && random() < .5 && !!this.s.flyguard?.near?.some(b => b.flyH === h.o); if (f.low) { f.face = false; f.t = rr(5, 10); f.a = [rr(.02, .28), rr(.24, .46), rr(-.5, .5)]; /* round the legs, where the hens are */ } else if (h.k === 'horse') { f.face = !h.mask && random() < .45; f.a = (f.face ? FACE : BODY)[random() * (f.face ? FACE : BODY).length | 0]; } else { const a = random() * 6.283, r = h.r * Math.sqrt(random()); f.a = [cos(a) * r, -.25 * r, sin(a) * r]; f.face = false; } }
  point(f, out) { const h = f.h, a = f.a; if (h.k !== 'horse') return out.set(h.x + a[0], h.y + a[1], h.z + a[2]); const H = h.o; return out.set(a[0] * f.sd, a[1], a[2]).applyMatrix4(f.face ? this.m.multiplyMatrices(H.head.matrixWorld, H.headInv) : H.backMatrix(this.m)); }
  /** up, all that sit there */
  shoo(o, f0 = () => true) { let n = 0; for (const f of this.L) if (f.h?.o === o && f0(f)) { f.up = rr(.7, 1.8); if (f.sit) n++; this.choose(f); f.v.set(rr(-1, 1), rr(.4, 1.2), rr(-1, 1)); } return n; }
  hands() {
    const s = this.s, me = this.c.me(), P = s.petting?.A; if (P) this.shoo(P, f => !f.up && hypot(f.p.x - me.x, f.p.z - me.z) < 1.5); if (s.care.g && s.care.H) this.shoo(s.care.H, f => f.sit && hypot(f.p.x - me.x, f.p.z - me.z) < 1.2);
    for (const f of this.L) if (f.h && f.h.k !== 'horse' && !f.h.o.fl_ && hypot(f.h.x - me.x, f.h.z - me.z) < 1.1) { const o = f.h.o; o.fl_ = 1; this.shoo(o); setTimeout(() => { o.fl_ = 0; }, 2600); }
  }
  update(dt) {
    const c = this.c, cam = c.camera.position; if ((this.tk -= dt) < 0) { this.tk = .5; this.deal(cam); for (const H of c.herd()) if (H.tame && (H.mkT = (H.mkT || 0) - .5) <= 0) { H.mkT = 2; this.mood(H); } } const live = this.any || this.L.some(f => f.out > 0); if (!(this.mesh.visible = live)) return;
    if (this.any) { this.hands(); this.s.flyguard?.hunt(dt); } const A = this.at.array, q = this.q; let b = 9;
    for (let i = 0; i < N; i++) {
      const f = this.L[i], j = i * 3; if (!f.h) { if (f.out > 0) { f.out -= dt; f.v.y += dt * 1.5; f.p.addScaledVector(f.v, dt); if (f.out <= 0) f.p.y = -99; } else f.p.y = -99; A[j] = f.p.x; A[j + 1] = f.p.y; A[j + 2] = f.p.z; continue; }
      const o = f.h.o; f.ph += dt; f.t -= dt; f.up = max(0, f.up - dt); if (f.h.k === 'horse') { const L = o.motion.life, k = L.act?.k; if (f.sit && (f.face ? k === 'no' || k === 'shake' || k === 'nod' : L.sw < .5 && f.a[2] < .1 || k === 'shake' || k === 'stamp' && f.a[2] > .3)) { this.shoo(o, g => g.sit && g.face === f.face); } }
      if (f.low && f.t < 0) this.choose(f); this.point(f, q); if (f.sit) { f.p.copy(q); if (f.t < 0) this.choose(f); } else {
        const w = f.up ? .50 : f.t < 0 ? .0 : .17, e = f.ph; q.x += w * (sin(e * 7.1) + .6 * sin(e * 12.7 + 2)); q.y += w * .7 * (sin(e * 8.3 + 1) + .5 * sin(e * 15.1)) + w * .8; q.z += w * (cos(e * 6.3) + .6 * sin(e * 11.9 + 4)); const h = min(dt, .033); f.v.addScaledVector(q.sub(f.p), 60 * h).multiplyScalar(1 - 9 * h); f.p.addScaledVector(f.v, h);
        if (f.t < 0 && !f.up && !f.low && this.point(f, q).distanceTo(f.p) < .03) { f.sit = 1; f.t = rr(1.5, 6); if (f.h.k === 'horse' && !f.face && f.a[2] < .1) { const L = o.motion.life; L.swT = min(L.swT, rr(.5, 2.4)); } } }
      A[j] = f.p.x; A[j + 1] = f.p.y; A[j + 2] = f.p.z; if (!f.sit) b = min(b, f.p.distanceTo(cam), f.p.distanceTo(q.copy(c.me()).setY(c.me().y + 1.55)));
    }
    this.at.needsUpdate = true; if ((this.hum -= dt) < 0 && c.playing()) { this.hum = rr(.5, 1.7); if (b < 2.4) c.sound.fly(1 - b / 2.4); }
  }
}
