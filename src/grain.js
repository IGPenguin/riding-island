// One picture of wood for everything made of wood. The grain runs along u; the picture repeats both ways.
import * as THREE from 'three';
const { sin, cos, PI, exp, abs } = Math, dice = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
let GR = null;
/** flames of early and late wood that run round the knots, fine fibres, checks where it dried */
export function grain() {
  if (GR) return GR; const W = 1024, H = 512, c = document.createElement('canvas'), q = dice(77); c.width = W; c.height = H; const x = c.getContext('2d'), I = x.createImageData(W, H), D = I.data;
  const knots = Array.from({ length: 7 }, () => [q() * W, q() * H, 9 + q() * 13]), wr = (d, n) => d - n * Math.round(d / n), N = 512, L = Float32Array.from({ length: N * N }, q), at = (u, v, P, Q) => { const i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, e = f * f * (3 - 2 * f), h = g * g * (3 - 2 * g), k = (a, b) => L[((b % Q + Q) % Q) * N + (a % P + P) % P]; return (k(i, j) * (1 - e) + k(i + 1, j) * e) * (1 - h) + (k(i, j + 1) * (1 - e) + k(i + 1, j + 1) * e) * h; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let y = j + 5 * sin(i / W * 2 * PI + j / H * 2 * PI) + 16 * (at(i / 128, j / 32, 8, 16) - .5), dark = 0; for (const [a, b, r] of knots) { const dx = wr(i - a, W) / 2.6, dy = wr(j - b, H), d = Math.hypot(dx, dy), k = exp(-d * d / (r * r * 3.2)); y += (dy > 0 ? 1 : -1) * k * r * 1.5; if (d < r) dark = Math.max(dark, (1 - d / r) ** .5 * (.62 + .38 * abs(sin(d * 1.25)))); }
    const ring = at(3.5, y / 8, 8, 64), late = abs(((y / (H / 24) + ring * 1.6) % 1 + 1) % 1 - .5) * 2, fib = at(i / 32, y, 32, H), fine = at(i / 16 + 9, j + 31, 64, H); let v = .80 - .26 * late ** 3 - .22 * (fib - .5) - .16 * (fine - .5) + .10 * (at(i / 128 + 5, j / 64, 8, 8) - .5); v *= 1 - .62 * dark;
    const o = (j * W + i) * 4, b = 255 * Math.min(1, Math.max(0, v)); D[o] = b; D[o + 1] = b * (.965 - .05 * late); D[o + 2] = b * (.90 - .10 * late - .10 * dark); D[o + 3] = 255; }
  x.putImageData(I, 0, 0); for (let i = 0; i < 34; i++) { const y = q() * H, w = 40 + q() * 240, X = q() * W, s = 3 * (q() - .5); x.strokeStyle = `rgba(30,21,13,${.35 + .45 * q()})`; x.lineWidth = .7 + 1.7 * q() * q(); for (const o of [0, -W]) { x.beginPath(); x.moveTo(X + o, y); x.quadraticCurveTo(X + o + w * .5, y + s, X + o + w, y); x.stroke(); } }
  GR = new THREE.CanvasTexture(c); GR.wrapS = GR.wrapT = THREE.RepeatWrapping; GR.colorSpace = THREE.SRGBColorSpace; GR.anisotropy = 8; return GR;
}
