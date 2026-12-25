// What stands behind a hill. From most places more than half of all trees do: behind the volcano, behind the next rise. The graphics card would work out every leaf of them, and then paint the hill over it.
// Round the camera lie 360 rays, and along each the ground is asked how steeply one has to look up to see over it. A tree whose top stays below that is not sent.
import { SPAN, MIDX } from './shade.js';
const { atan2, floor, max, min, ceil, sqrt } = Math, G = 336, CELL = SPAN / G, RAYS = 360, STEPS = 104, D0 = 10, DD = 6, UP = .9, L = new Float32Array(G * G).fill(-9), M = new Float32Array(RAYS * STEPS), MADE = new Int32Array(RAYS), eye = { x: 1e9, y: 0, z: 0 }, C = new Float32Array(RAYS), S = new Float32Array(RAYS); let gen = 1;
for (let i = 0; i < RAYS; i++) { const a = (i + .5) / RAYS * 6.2831853 - Math.PI; C[i] = Math.cos(a); S[i] = Math.sin(a); }
/** the heights of the whole island, N by N; of every four metres the lowest counts: rather one tree too many than one missing */
export function hills(H, N) { const k = N / G; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { let m = 1e9; for (let b = floor(j * k); b < (j + 1) * k; b++) for (let a = floor(i * k); a < (i + 1) * k; a++) m = min(m, H[b * N + a]); L[j * G + i] = m - .3; } }
/** the camera has moved. It is taken for almost a metre taller than it is: what comes up behind a crest is there before it can be seen */
export function stand(x, y, z) { const dx = x - eye.x, dz = z - eye.z; if (dx * dx + dz * dz < .5 && Math.abs(y - eye.y) < .25) return; eye.x = x; eye.y = y; eye.z = z; gen++; }
function ray(i) { MADE[i] = gen; const c = C[i] / CELL, s = S[i] / CELL, X = (eye.x - MIDX) / CELL + G / 2, Z = eye.z / CELL + G / 2, y = eye.y + UP; let m = -9; for (let k = 0, o = i * STEPS; k < STEPS; k++) { const d = D0 + k * DD, a = floor(X + c * d), b = floor(Z + s * d); if (a >= 0 && b >= 0 && a < G && b < G) m = max(m, (L[b * G + a] - y) / d); M[o + k] = m; } }
/** for tests: nothing counts as hidden */
export const open = { all: false };
/** is a thing of radius r, whose top is at x, y, z, hidden by the ground in front of it? d: how far it is */
export function hidden(x, y, z, d, r) { if (d < 36 + r || open.all) return false; const k = min(STEPS - 1, floor((d - r - D0) / DD) - 1), a = (atan2(z - eye.z, x - eye.x) + Math.PI) / 6.2831853 * RAYS, w = r / d * 57.3 + 1, t = (y - eye.y - UP) / (y > eye.y + UP ? d - r : d); if (w > 40) return false; for (let i = floor(a - w); i <= ceil(a + w) - 1; i++) { const q = (i + RAYS) % RAYS; if (MADE[q] !== gen) ray(q); if (M[q * STEPS + k] <= t) return false; } return true; }
