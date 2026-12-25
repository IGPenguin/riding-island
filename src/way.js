// How to get from one place on the island to another on four legs: round water and cliffs, and rather along the old trails.
import { height, offshore, fresh, share, CONE } from './island.js';
import { SPAN, MIDX, pathAt } from './shade.js';
const CELL = 12, G = Math.floor(SPAN / CELL), hyp = Math.hypot, X = i => MIDX - SPAN / 2 + (i + .5) * CELL, Z = j => -SPAN / 2 + (j + .5) * CELL, I = x => Math.floor((x - MIDX + SPAN / 2) / CELL), J = z => Math.floor((z + SPAN / 2) / CELL);
let cost = null, row = 0;
/** what a step into this square costs. 0: nobody walks there */
function price(x, z) {
  if (offshore(x, z) > -7 || fresh(x, z) < 3 || hyp(x, z) < CONE.R - 22) return 0; const h = height(x, z); let s = 0; for (const [a, b] of [[6, 0], [-6, 0], [0, 6], [0, -6]]) s = Math.max(s, Math.abs(height(x + a, z + b) - h) / 6); if (s > .80) return 0;
  let p = 0; for (const [a, b] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) p = Math.max(p, pathAt(x + a, z + b)); return (1 + 5 * s * s + .8 * share('jungle', x, z)) * (1 - .52 * Math.min(1, p * 1.4));
}
/** a few rows of the map at a time, so that nobody notices. true: finished */
export function survey(rows = 2) { cost ??= new Float32Array(G * G); for (; rows > 0 && row < G; rows--, row++) for (let i = 0; i < G; i++) cost[row * G + i] = price(X(i), Z(row)); return row >= G; }
const open = (i, j) => i >= 0 && j >= 0 && i < G && j < G && cost[j * G + i] > 0;
/** the nearest square one can stand on */
function firm(x, z) { const a = I(x), b = J(z); for (let r = 0; r < 7; r++) { let m = 1e9, o = -1; for (let j = b - r; j <= b + r; j++) for (let i = a - r; i <= a + r; i++) if (open(i, j)) { const d = hyp(X(i) - x, Z(j) - z); if (d < m) { m = d; o = j * G + i; } } if (o >= 0) return o; } return -1; }
/** corners of the way as [x, z], from here to there, or null */
export function find(ax, az, bx, bz) {
  while (!survey(20)); const s = firm(ax, az), e = firm(bx, bz); if (s < 0 || e < 0) return null; const D = new Float32Array(G * G).fill(1e9), from = new Int32Array(G * G).fill(-1), H = [[0, s]], ei = e % G, ej = (e / G) | 0; D[s] = 0;
  const push = q => { let i = H.push(q) - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= q[0]) break; H[i] = H[p]; i = p; } H[i] = q; }, pop = () => { const t = H[0], q = H.pop(); if (H.length) { let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= q[0]) break; H[i] = H[c]; i = c; } H[i] = q; } return t; }, done = new Uint8Array(G * G);
  while (H.length) { const n = pop()[1]; if (n === e) break; if (done[n]) continue; done[n] = 1; const i = n % G, j = (n / G) | 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b || !open(i + a, j + b) || a && b && !(open(i + a, j) && open(i, j + b))) continue; const m = (j + b) * G + i + a, d = D[n] + (a && b ? 1.414 : 1) * (cost[n] + cost[m]) / 2; if (d < D[m]) { D[m] = d; from[m] = n; push([d + hyp(i + a - ei, j + b - ej) * .47, m]); } } }
  if (from[e] < 0 && e !== s) return null; let P = [[bx, bz]]; for (let n = from[e]; n >= 0 && n !== s; n = from[n]) P.push([X(n % G), Z((n / G) | 0)]); P.push([ax, az]); P.reverse();
  for (let k = 0; k < 2; k++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]]; Q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } Q.push(P[P.length - 1]); P = Q; } return P;
}
