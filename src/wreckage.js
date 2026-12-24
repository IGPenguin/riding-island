// Pieces of the ship. A torn-off bit of hull: a few ribs with planks still nailed to them, every plank broken off where it liked, half sunk in the sand.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { paint as tint } from './props.js';
import { matter } from './matter.js';
const { sin, cos, abs, max, PI } = Math, dice = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
const paint = (g, f) => { const n = g.index ? g.toNonIndexed() : g, uv = n.attributes.uv; const r = tint(n, f); r.setAttribute('uv', uv); return r; }; // keeps the grain
/** how far the side of the ship has curved in at this height */
const curve = y => .20 * y * y - .05 * y;
/** one board between a and b: bent along the ribs, swollen, and torn off: long splinters where the grain ran out */
function board(a, b, y, h, q, { d = .034, z = 0, tilt = 0, torn = [1, 1] } = {}) {
  const n = 34, R = 13, g = new THREE.BoxGeometry(1, 1, 1, n, R, 1), p = g.attributes.position, L = b - a, k = q() * 90, tear = [0, 1].map(e => { const c = q() * 9, l = q() * 2 - 1; return Array.from({ length: R + 1 }, (_, r) => torn[e] * max(0, .07 + .07 * sin(r * .8 + c) + l * (r / R - .5) * .16 + (q() < .30 ? .05 + .13 * q() : .03 * q()))); });
  for (let i = 0; i < p.count; i++) { const s = p.getX(i) * 2, u = .5 + .5 * Math.sign(s) * (1 - (1 - abs(s)) ** 1.7), v = p.getY(i), w = p.getZ(i), r = Math.round((v + .5) * R), e = u < .5 ? 0 : 1, near = max(0, 1 - (e ? 1 - u : u) * L / .30); const x = a + u * L + (e ? -1 : 1) * tear[e][r] * near, Y = y + v * h * (1 - .02 * sin(x * 7 + k)) + tilt * (x - (a + b) / 2) + .005 * sin(x * 5 + k), thin = 1 - .7 * near * near; p.setXYZ(i, x, Y, curve(Y) + z + w * d * thin + .008 * sin(x * 2.3 + k) + near * near * .035 * sin(k + r * .5)); }
  g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) * .5 + k, p.getY(i) * 1.3 - tilt * p.getX(i) * 1.3 + k * .37); const t = .80 + .34 * q(); return paint(g, (x, yy) => { const f = (yy - y - tilt * (x - (a + b) / 2)) / h + .5, end = Math.min(x - a, b - x); return t * (.62 + .38 * Math.min(1, Math.min(f, 1 - f) * 12 + .2)) * (1 + .45 * max(0, 1 - end / .22)) * (yy < .20 ? .62 + yy * 1.9 : 1); });
}
/** grain: fine dark and light lines that wander a little, a few checks where the wood has dried */
let GR = null; function grain() {
  if (GR) return GR; const c = document.createElement('canvas'), q = dice(77); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#b9b2a6'; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 2300; i++) { const y = q() * 512, w = 60 + q() * 620, X = q() * 1024, d = q() < .56, a = .05 + .20 * q() * q(), s = .5 + 1.6 * q() * q(), n = q() * 9; x.strokeStyle = d ? `rgba(38,28,18,${a * 1.35})` : `rgba(236,228,210,${a})`; x.lineWidth = s; for (const o of [0, -1024]) { x.beginPath(); for (let k = 0; k <= 8; k++) { const px = X + o + w * k / 8; x[k ? 'lineTo' : 'moveTo'](px, y + 3 * sin(px * .0123 + y * .05) + 1.4 * sin(px * .031 + n)); } x.stroke(); } }
  for (let i = 0; i < 26; i++) { const y = q() * 512, w = 50 + q() * 260, X = q() * 1024; x.strokeStyle = `rgba(18,12,7,${.5 + .4 * q()})`; x.lineWidth = .8 + 2.2 * q(); for (const o of [0, -1024]) { x.beginPath(); x.moveTo(X + o, y); x.quadraticCurveTo(X + o + w * .5, y + 6 * (q() - .5), X + o + w, y + 5 * (q() - .5)); x.stroke(); } }
  GR = new THREE.CanvasTexture(c); GR.wrapS = GR.wrapT = THREE.RepeatWrapping; GR.colorSpace = THREE.SRGBColorSpace; GR.anisotropy = 8; return GR;
}
/** ship's timber after a few weeks of salt and sun */
let HM = null; export const hullwood = () => HM ??= matter('hull', { color: '#a18a70', map: grain(), roughness: .92 }, 'q*=.66+.32*a+.22*b+.16*c;q=mix(q,q*vec3(.60,.62,.60),smoothstep(.52,.80,b*.6+a*.4)*.7);', .22, 26);
/** a rib: a thick bent timber, sawn or broken at the top */
function rib(x, y0, y1, q, z = -.075) {
  const g = new THREE.BoxGeometry(1, 1, 1, 2, 16, 2), p = g.attributes.position, k = q() * 50; for (let i = 0; i < p.count; i++) { const v = p.getY(i) + .5, top = max(0, v - .86) / .14, Y = y0 + (y1 - y0) * v - top * (.5 + .5 * sin(p.getX(i) * 7 + k)) * .12, w = .098 * (1 - .20 * v) * (1 - .35 * top); p.setXYZ(i, x + p.getX(i) * w * 1.05 + .010 * sin(v * 6 + k), Y, curve(Y) + z + p.getZ(i) * w * 1.15); }
  g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getY(i) * .5 + k, (p.getX(i) + p.getZ(i)) * 1.3 + k * .3); return paint(g, (_, y) => .62 + .20 * sin(y * 9 + k) * .4 + (y < .15 ? -.16 : 0));
}
/** the nails that stayed: dark heads with a run of rust below */
const nail = (x, y, z) => paint(new THREE.CylinderGeometry(.0085, .0085, .012, 7).rotateX(PI / 2).translate(x, y, curve(y) + z), () => [.30, .17, .10]);
/** a piece of the side with a hat's worth of broken boards. The planks look towards +z */
export function hullPiece(seed = 7) {
  const q = dice(seed), L = [rib(-.78, -.45, .92, q), rib(-.06, -.45, 1.42, q), rib(.66, -.45, 1.12, q)], rows = [[-1.22, 1.05], [-1.05, .98], [-1.30, .80], [-.52, 1.18], [-.34, .52]];
  rows.forEach(([a, b], i) => { const y = .02 + i * .215; L.push(board(a, b, y, .205, q)); for (const x of [-.78, -.06, .66]) if (x > a + .15 && x < b - .15) L.push(nail(x - .02, y + .05, .020), nail(x + .02, y - .05, .020)); });
  L.push(board(-.02, .98, .97, .155, q, { z: .062, tilt: -.36, torn: [.6, 1] }), nail(.02, 1.13, .085)); // one hangs on by a single nail
  return mergeGeometries(L.map(g => { const o = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(o.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(n)) o.deleteAttribute(n); return o; }));
}
