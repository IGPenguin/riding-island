// Dye for what she wears: the same pots as for manes and tails (DYES in mane.js), on cloth, leather, wood and straw.
import { DYES } from './mane.js';
const { min, max, abs, hypot } = Math, mix = (a, b, t) => a + (b - a) * t;
const LUM = (r, g, b) => r * .30 + g * .55 + b * .15, rain = h => [0, 2 / 3, 1 / 3].map(q => { const x = min(1, max(0, abs(((h + q) % 1 + 1) % 1 * 6 - 3) - 1)); return .05 + .67 * x * x; });
/** the colour a piece was dyed with, as light; 'rainbow'; or null */
export const dyed = (col, id) => { const k = id && col?.[id], q = k && DYES[k]; return !q ? null : k === 'rainbow' ? k : q[1].map((x, i) => mix(x, q[2][i], .5)); };
/** gives colours (four numbers for each point) another shade, from the point i0 on. The first of them is what the piece is made of; whatever has another shade (buckles, laces, linings of other stuff) keeps it */
export function tint(C, P, i0, d) {
  if (!d || i0 * 4 >= C.length) return; const [r, g, b] = [C[i0 * 4], C[i0 * 4 + 1], C[i0 * 4 + 2]], m = hypot(r, g, b) || 1e-3, l = max(.004, LUM(r, g, b));
  for (let i = i0; i * 4 < C.length; i++) { const x = C[i * 4], y = C[i * 4 + 1], z = C[i * 4 + 2]; if ((x * r + y * g + z * b) / (m * (hypot(x, y, z) || 1e-3)) < .985) continue; const s = min(1.6, LUM(x, y, z) / l), e = d === 'rainbow' ? rain(P[i * 3 + 1] * 2.6 + P[i * 3] * .6) : d; for (let q = 0; q < 3; q++) C[i * 4 + q] = e[q] * s; }
}
/** the same for a material that wearShirt and its like have made; l: how bright the stuff is by itself */
export const soak = (m, u, d, l) => m?.userData.dye?.[u].value.set(...(d === 'rainbow' ? [0, 0, 0, -1 / l] : d ? [...d, 1 / l] : [0, 0, 0, 0]));
