// A way across the island that somebody on foot or on a horse can take: round the bays, the ponds and the steep places.
// It is worked out a little at a time, so that no picture has to wait for it.
import { height, offshore, fresh } from './island.js';
const { min, max, abs, hypot, round } = Math, N = 98, CELL = 14, X0 = -78 - N * CELL / 2, Z0 = -N * CELL / 2, FAR = 1e9;
const px = i => X0 + (i % N + .5) * CELL, pz = i => Z0 + ((i / N | 0) + .5) * CELL;
const cell = (x, z) => max(0, min(N - 1, (x - X0) / CELL | 0)) + N * max(0, min(N - 1, (z - Z0) / CELL | 0));
export class Trek {
  constructor() { this.g = new Float32Array(N * N); this.from = new Int16Array(N * N); this.h = new Float32Array(N * N).fill(NaN); this.pts = null; this.busy = false; }
  /** how high a cell lies, or a big number where nobody walks */
  ground(i) { let h = this.h[i]; if (h !== h) { const x = px(i), z = pz(i); h = this.h[i] = offshore(x, z) > -3 || fresh(x, z) < 2 ? FAR : height(x, z); } return h; }
  /** the nearest cell to stand on */
  snap(x, z) { const c = cell(x, z); let b = -1, m = 1e9; for (let r = 0; r < 4 && b < 0; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (max(abs(i), abs(j)) !== r) continue; const X = c % N + i, Z = (c / N | 0) + j, k = X + Z * N; if (X < 0 || Z < 0 || X >= N || Z >= N || this.ground(k) === FAR) continue; const d = hypot(px(k) - x, pz(k) - z); if (d < m) { m = d; b = k; } } return b; }
  start(ax, az, bx, bz) { this.a = [ax, az]; this.b = [bx, bz]; this.g.fill(FAR); this.heap = []; this.s0 = this.snap(ax, az); this.s1 = this.snap(bx, bz); this.busy = this.s0 >= 0 && this.s1 >= 0; this.none = !this.busy; if (this.busy) { this.g[this.s0] = 0; this.from[this.s0] = -1; this.push(this.s0, 0); } }
  push(i, f) { const H = this.heap; let k = H.length; H.push([f, i]); while (k) { const p = (k - 1) >> 1; if (H[p][0] <= f) break; H[k] = H[p]; k = p; H[k] = [f, i]; } }
  pop() { const H = this.heap, top = H[0], e = H.pop(); if (H.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= e[0]) break; H[k] = H[c]; k = c; } H[k] = e; } return top; }
  /** n more steps. When it is done there are points in pts, or none is set */
  step(n = 90) {
    if (!this.busy) return; const { g } = this, tx = px(this.s1), tz = pz(this.s1); while (n-- > 0) {
      if (!this.heap.length) { this.busy = false; this.none = true; return; } const [f, i] = this.pop(), hi = this.ground(i); if (i === this.s1) return this.lay(); if (f > g[i] + hypot(px(i) - tx, pz(i) - tz) + .01) continue;
      for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dz) continue; const X = i % N + dx, Z = (i / N | 0) + dz; if (X < 0 || Z < 0 || X >= N || Z >= N) continue; const k = X + Z * N, h = this.ground(k); if (h === FAR || dx && dz && (this.ground(i + dx) === FAR || this.ground(i + dz * N) === FAR)) continue; const l = CELL * hypot(dx, dz), up = abs(h - hi) / l; if (up > .85) continue; const c = g[i] + l * (1 + 5 * max(0, up - .18)); if (c < g[k] - .01) { g[k] = c; this.from[k] = i; this.push(k, c + hypot(px(k) - tx, pz(k) - tz)); } }
    }
  }
  /** the cells in order, corners cut where nothing is in the way, and how far along each point lies */
  lay() {
    const L = [this.b]; for (let i = this.s1; i >= 0; i = this.from[i]) L.push([px(i), pz(i)]); L[L.length - 1] = this.a; L.reverse(); const P = [L[0]]; for (let i = 0; i < L.length - 1;) { let k = min(L.length - 1, i + 9); while (k > i + 1 && !this.clear(L[i], L[k])) k--; P.push(L[k]); i = k; }
    let s = 0; this.pts = P.map((p, i) => { if (i) s += hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return { x: p[0], z: p[1], s }; }); this.len = s; this.busy = false; this.none = false; this.heap = null;
  }
  clear(a, b) { const l = hypot(b[0] - a[0], b[1] - a[1]), n = max(2, round(l / 5)); let was = height(a[0], a[1]); for (let i = 1; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n, h = height(x, z); if (offshore(x, z) > -2 || fresh(x, z) < 1 || abs(h - was) / (l / n) > .42) return false; was = h; } return true; }
  /** the place on it nearest to p: how far along, and how far off */
  along(p, o = {}) { let d = 1e9; for (let i = 1; i < this.pts.length; i++) { const a = this.pts[i - 1], b = this.pts[i], x = b.x - a.x, z = b.z - a.z, l = b.s - a.s || 1, u = max(0, min(1, ((p.x - a.x) * x + (p.z - a.z) * z) / (l * l))), e = hypot(a.x + x * u - p.x, a.z + z * u - p.z); if (e < d) { d = e; o.s = a.s + l * u; } } o.d = d; return o; }
  at(s, o) { const P = this.pts; let i = 1; while (i < P.length - 1 && P[i].s < s) i++; const a = P[i - 1], b = P[i], u = max(0, min(1, (s - a.s) / (b.s - a.s || 1))); o.x = a.x + (b.x - a.x) * u; o.z = a.z + (b.z - a.z) * u; return o; }
}
