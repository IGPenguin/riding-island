// What a boulder is like to stand on: its own top, taken from the drawn shape the first time somebody comes near.
const N = 22, { min, max, floor, abs } = Math;
/** o.form = { g: shape, m: where it lies }. A grid of heights over the box around it, NaN where there is no rock */
function bake(o) {
  const { g, m } = o.form, P = g.attributes.position, I = g.index, e = m.elements, n = P.count, X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = X[i] = e[0] * x + e[4] * y + e[8] * z + e[12], b = Z[i] = e[2] * x + e[6] * y + e[10] * z + e[14]; Y[i] = e[1] * x + e[5] * y + e[9] * z + e[13]; x0 = min(x0, a); x1 = max(x1, a); z0 = min(z0, b); z1 = max(z1, b); }
  const dx = (x1 - x0) / (N - 1), dz = (z1 - z0) / (N - 1), F = new Float32Array(N * N).fill(-1e9), T = I ? I.count : n;
  for (let t = 0; t < T; t += 3) {
    const a = I ? I.getX(t) : t, b = I ? I.getX(t + 1) : t + 1, c = I ? I.getX(t + 2) : t + 2, d = (Z[b] - Z[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Z[a] - Z[c]); if (abs(d) < 1e-9) continue;
    const i0 = max(0, Math.ceil((min(X[a], X[b], X[c]) - x0) / dx)), i1 = min(N - 1, floor((max(X[a], X[b], X[c]) - x0) / dx)), j0 = max(0, Math.ceil((min(Z[a], Z[b], Z[c]) - z0) / dz)), j1 = min(N - 1, floor((max(Z[a], Z[b], Z[c]) - z0) / dz));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = x0 + i * dx, z = z0 + j * dz, u = ((Z[b] - Z[c]) * (x - X[c]) + (X[c] - X[b]) * (z - Z[c])) / d, v = ((Z[c] - Z[a]) * (x - X[c]) + (X[a] - X[c]) * (z - Z[c])) / d, w = 1 - u - v; if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue; const y = u * Y[a] + v * Y[b] + w * Y[c]; if (y > F[j * N + i]) F[j * N + i] = y; }
  }
  /* no flank steeper than a leg can follow */ const s = 2.6 * min(dx, dz); for (let t = 0; t < 3; t++) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; F[k] = max(F[k], max(F[k - 1], F[k + 1], F[k - N], F[k + N]) - s); }
  return o.top_ = { x0, z0, dx, dz, F };
}
/** the height of the rock at a place. y: the ground there, which is what lies beside the rock */
export function rockTop(o, x, z, y) {
  const q = o.top_ || bake(o), a = (x - q.x0) / q.dx, b = (z - q.z0) / q.dz; if (a < 0 || b < 0 || a >= N - 1 || b >= N - 1) return y;
  const i = floor(a), j = floor(b), u = a - i, v = b - j, k = j * N + i, F = q.F; return (max(y, F[k]) * (1 - u) + max(y, F[k + 1]) * u) * (1 - v) + (max(y, F[k + N]) * (1 - u) + max(y, F[k + N + 1]) * u) * v;
}
