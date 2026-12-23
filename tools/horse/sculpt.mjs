// The horse's body, worked over once with a sculptor's thumb: every stroke pushes the skin in or out along a line that a rider would know,
// the hollow in front of the thigh, the long groove down the quarters, the tendon above the hock. A second set of strokes is what a muscle
// adds when it pulls; the shader lets it swell and slacken with the stride.
// A stroke: [seen from, how far out in mm, how wide in mm, more when it pulls in mm, [a, y], ...] in the model's own metres.
// Seen from L: the flank (a = z), outer or both sides of a leg; O: only its outer side; B: behind (a = |x|); F: in front (a = |x|); T: above (a = |x|, y = z)
const S = [
  // ---- quarters, from the side
  ['L', -9, 20, -9, [-.835, 1.47], [-.80, 1.36], [-.750, 1.20], [-.700, 1.04], [-.690, .93]], ['L', 10, 42, 9, [-.885, 1.36], [-.860, 1.22], [-.800, 1.05], [-.755, .95]], ['L', 10, 62, 11, [-.67, 1.38], [-.63, 1.20], [-.58, 1.04]],
  ['L', -8, 26, -7, [-.41, 1.43], [-.455, 1.30], [-.455, 1.16], [-.42, 1.06]], ['L', 7, 45, 6, [-.33, 1.34], [-.33, 1.20], [-.30, 1.08]], ['L', -13, 48, 0, [-.255, 1.40], [-.205, 1.29], [-.180, 1.17]], ['L', 8, 95, 6, [-.50, 1.50], [-.66, 1.49]], ['L', 11, 30, 0, [-.305, 1.485], [-.335, 1.455]], ['L', -5, 30, 0, [-.36, 1.52], [-.40, 1.47]],
  ['L', 10, 34, 3, [-.275, 1.035], [-.315, .965]], ['L', -6, 18, -2, [-.35, 1.005], [-.41, .925]],
  // gaskin, hock, tendon
  ['O', 9, 30, 6, [-.43, .955], [-.53, .865], [-.64, .775]], ['O', -8, 15, -5, [-.52, .965], [-.60, .880], [-.695, .785]], ['L', 9, 32, 8, [-.665, .975], [-.700, .905]], ['L', -17, 20, -3, [-.715, .855], [-.760, .785]], ['L', 5, 13, 3, [-.770, .850], [-.815, .765], [-.842, .715]],
  ['L', 7, 18, 0, [-.846, .705]], ['O', 5, 24, 0, [-.735, .690]], ['L', -6, 13, 0, [-.790, .650], [-.770, .600]], ['L', -5, 9, 0, [-.752, .56], [-.735, .40], [-.727, .27]],
  // ---- quarters, from behind
  ['B', -13, 19, -8, [.092, 1.37], [.128, 1.24], [.160, 1.08], [.172, .94]], ['B', 11, 36, 10, [.150, 1.37], [.190, 1.22], [.210, 1.06], [.200, .94]], ['B', 8, 32, 5, [.068, 1.26], [.092, 1.13], [.110, 1.03]], ['B', 13, 32, 0, [.105, 1.405]], ['B', -20, 24, 0, [0, 1.34], [0, 1.06]], ['B', -14, 24, 0, [.066, 1.53], [.068, 1.44]], ['B', -9, 15, 0, [.185, .885], [.180, .80]],
  ['T', -8, 17, 0, [0, -.30], [0, -.84]], ['T', 6, 45, 3, [.070, -.40], [.075, -.78]],
  // ---- shoulder, chest, fore leg
  ['L', -9, 26, -3, [.435, 1.66], [.575, 1.47], [.690, 1.30]], ['L', -7, 18, -6, [.335, 1.50], [.420, 1.36], [.500, 1.20]], ['L', 10, 52, 8, [.285, 1.33], [.365, 1.17]], ['L', 5, 34, 3, [.47, 1.42], [.58, 1.26]], ['L', -6, 26, 0, [.12, 1.45], [.185, 1.22], [.235, 1.06]],
  ['O', 6, 26, 5, [.505, 1.03], [.470, .88], [.435, .74]], ['O', -6, 12, -4, [.425, 1.02], [.405, .86], [.395, .73]], ['O', 5, 26, 4, [.355, .99], [.342, .84]], ['L', -5, 9, 0, [.385, .50], [.383, .28]], ['L', 4, 20, 0, [.365, .565]],
  ['F', -16, 20, 0, [0, 1.36], [0, 1.02]], ['F', 9, 45, 4, [.085, 1.20], [.110, 1.10]],
  // the last ribs of a fit horse
  ...[0, 1, 2, 3].map(k => ['L', -4, 17, 0, [.03 - k * .078, 1.40], [.0 - k * .078, 1.26], [-.045 - k * .074, 1.13 + k * .012]]),
  // ---- neck and head
  ['L', -9, 20, 0, [1.060, 1.800], [.935, 1.575], [.800, 1.370]], ['L', 7, 32, 3, [1.045, 1.905], [.880, 1.650], [.720, 1.420]], ['L', -6, 22, 0, [.985, 1.965], [.820, 1.735], [.640, 1.525]], ['L', -8, 45, 0, [.47, 1.71], [.60, 1.77]],
  ['O', 4, 9, 0, [1.300, 1.865], [1.390, 1.755]], ['O', -4, 16, 0, [1.243, 2.030]], ['O', -4, 13, 0, [1.150, 1.790], [1.215, 1.745], [1.285, 1.745]],
];
const seg = (p, q, ax, ay, bx, by) => { const x = bx - ax, y = by - ay, t = Math.max(0, Math.min(1, ((p - ax) * x + (q - ay) * y) / (x * x + y * y || 1))), u = p - ax - x * t, v = q - ay - y * t; return u * u + v * v; };
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** P, N: flat arrays, changed in place; I: triangles. Returns flex: per vertex the change of the normal and the swelling at full pull */
export function sculpt(P, N, I) {
  const n = P.length / 3, D = new Float32Array(n), F = new Float32Array(n), O = P.slice();
  // one point may be several vertices (seams of the texture): they must move and turn together
  const key = new Map(), id = new Uint32Array(n); for (let i = 0; i < n; i++) { const k = Math.round(P[i * 3] * 4e3) * 73856093 ^ Math.round(P[i * 3 + 1] * 4e3) * 19349663 ^ Math.round(P[i * 3 + 2] * 4e3) * 83492791, l = key.get(k); if (l === undefined) key.set(k, i); id[i] = l === undefined ? i : l; }
  for (const [w, out, wide, pull, ...L] of S) {
    const r = wide / 1000, R = r * 2.4, k = 1 / (r * r); if (L.length < 2) L.push(L[0]); let a0 = 9, a1 = -9, b0 = 9, b1 = -9; for (const [a, b] of L) { a0 = Math.min(a0, a - R); a1 = Math.max(a1, a + R); b0 = Math.min(b0, b - R); b1 = Math.max(b1, b + R); }
    for (let i = 0; i < n; i++) {
      const x = P[i * 3], y = O[i * 3 + 1], z = O[i * 3 + 2], ax = Math.abs(x), a = w === 'L' || w === 'O' ? z : ax, b = w === 'T' ? z : y; if (a < a0 || a > a1 || b < b0 || b > b1) continue;
      const nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2]; let m = w === 'L' ? ss(.12, .55, Math.abs(nx)) : w === 'O' ? ss(.12, .55, nx * Math.sign(x)) : w === 'B' ? ss(.05, .5, -nz) * ss(-.45, -.60, z) * (1 - ss(-.90, -.94, z) * ss(.095, .060, ax) * ss(1.0, 1.05, y)) : w === 'F' ? ss(.1, .5, nz) * ss(.45, .6, z) * ss(1.2, 1.0, z) : ss(.35, .8, ny); if (w !== 'B') m *= ss(-.985, -.95, z); if (!m) continue;
      let d = 1e9; for (let s = 1; s < L.length; s++) d = Math.min(d, seg(a, b, L[s - 1][0], L[s - 1][1], L[s][0], L[s][1])); if (d > R * R) continue; const e = m * Math.exp(-d * k); D[i] += e * out / 720; F[i] += e * pull / 800; // a little more than asked, the softening below takes some back
    }
  }
  // slim legs: the cannon is bone and tendon under thin skin, the joints stay broad
  for (let i = 0; i < n; i++) { const y = P[i * 3 + 1]; if (y > .66 || y < .10) continue; const h = P[i * 3 + 2] < 0, x = P[i * 3], ax = (h ? .171 : .163) * Math.sign(x), k = h ? .30 * ss(.60, .50, y) * ss(.235, .31, y) + .10 * ss(.16, .13, y) * ss(.10, .12, y) : .22 * ss(.47, .40, y) * ss(.235, .30, y); P[i * 3] = ax + (x - ax) * (1 - k); const c = h ? -.733 : .400; P[i * 3 + 2] = c + (P[i * 3 + 2] - c) * (1 - k * .22); }
  // the thumb never leaves a rough edge: the strokes are softened over the net of the skin, and so are the torn seams the model came with
  const A = Array.from({ length: n }, () => []), link = (a, b) => { if (!A[a].includes(b)) { A[a].push(b); A[b].push(a); } }; for (let t = 0; t < I.length; t += 3) { const a = id[I[t]], b = id[I[t + 1]], c = id[I[t + 2]]; link(a, b); link(b, c); link(c, a); }
  const soft = (v, k) => { const o = v.slice(); for (let i = 0; i < n; i++) { const l = A[i]; if (!l.length) continue; let m = 0; for (const j of l) m += o[j]; v[i] = o[i] + (m / l.length - o[i]) * k; } }; for (let k = 0; k < 2; k++) { soft(D, .6); soft(F, .6); }
  for (let it = 0; it < 3; it++) { const o = P.slice(); for (let i = 0; i < n; i++) { const l = A[i], x = Math.abs(o[i * 3]), y = o[i * 3 + 1], z = o[i * 3 + 2], w = ss(.93, 1.02, y) * ss(-.98, -.90, z) * ss(.98, .85, z) * .5; if (!w || l.length < 3) continue; for (let c = 0; c < 3; c++) { let m = 0; for (const j of l) m += o[j * 3 + c]; P[i * 3 + c] += (m / l.length - o[i * 3 + c]) * w; } } } for (let i = 0; i < n; i++) if (id[i] !== i) for (let c = 0; c < 3; c++) P[i * 3 + c] = P[id[i] * 3 + c];
  // the flesh of the tail ends a hand below the root, the rest is hair
  for (let i = 0; i < n; i++) { const q = i * 3, z = P[q + 2]; if (z > -.985 || P[q + 1] < 1.0) continue; const k = ss(-.985, -1.03, z), y = P[q + 1]; if (y < 1.32) { const e = 1.32 - (1.32 - y) * .22; P[q + 1] += (e - y) * k; P[q + 2] += (z * .25 - 1.06 * .75 - z) * k * ss(1.32, 1.10, y); } P[q] *= 1 - .22 * k; }
  const nrm = p => { const o = new Float32Array(n * 3); for (let t = 0; t < I.length; t += 3) { const a = id[I[t]] * 3, b = id[I[t + 1]] * 3, c = id[I[t + 2]] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, c]) { o[q] += x; o[q + 1] += y; o[q + 2] += z; } } for (let i = 0; i < n; i++) { if (id[i] !== i) continue; const q = i * 3, l = Math.hypot(o[q], o[q + 1], o[q + 2]) || 1; o[q] /= l; o[q + 1] /= l; o[q + 2] /= l; } return o; };
  const n0 = nrm(O); for (let i = 0; i < n; i++) { const j = id[i]; if (j !== i) { D[i] = D[j]; F[i] = F[j]; } for (let c = 0; c < 3; c++) P[i * 3 + c] += N[j * 3 + c] * D[i]; } const n1 = nrm(P), Q = P.slice(); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) Q[i * 3 + c] += N[id[i] * 3 + c] * F[i]; const n2 = nrm(Q), flex = new Float32Array(n * 4), n1s = n1.slice(); for (let it = 0; it < 2; it++) { const o = n1s.slice(); for (let i = 0; i < n; i++) { const l = A[i]; if (id[i] !== i || !l.length) continue; for (let c = 0; c < 3; c++) { let m = 0; for (const j of l) m += o[j * 3 + c]; n1s[i * 3 + c] = o[i * 3 + c] * .4 + m / l.length * .6; } } }
  for (let i = 0; i < n; i++) { const j = id[i] * 3, q = i * 3; let x = N[q] + (n1[j] - n0[j]) * 1.15, y = N[q + 1] + (n1[j + 1] - n0[j + 1]) * 1.15, z = N[q + 2] + (n1[j + 2] - n0[j + 2]) * 1.15; let l = Math.hypot(x, y, z) || 1, w = ss(.93, 1.02, P[q + 1]) * ss(-.98, -.90, P[q + 2]) * ss(.98, .85, P[q + 2]); x = x / l + (n1s[j] - x / l) * w; y = y / l + (n1s[j + 1] - y / l) * w; z = z / l + (n1s[j + 2] - z / l) * w; l = Math.hypot(x, y, z) || 1; N[q] = x / l; N[q + 1] = y / l; N[q + 2] = z / l; flex.set([n2[j] - n1[j], n2[j + 1] - n1[j + 1], n2[j + 2] - n1[j + 2], F[i]], i * 4); }
  return { flex, cave: D };
}
