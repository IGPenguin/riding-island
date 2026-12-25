// What she builds, close up: wood with its grain running the right way and in the right size, poles tied with rope, a roof of palm leaves.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { noise } from './island.js';
import { grain } from './grain.js';
import { matter } from './matter.js';
import { timber } from './landwood.js';
import { frondTexture } from './world.js';
import { soft, dried } from './leaf.js';
import { dice } from './rock.js';
const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), { sin, cos, PI, max, min, abs } = Math;
/** the same picture of wood for colour and bumps; the grain runs along u, half a repeat to the metre */
export const grained = () => ({ map: grain(), bumpMap: grain() });
/** a board as long as it is: the grain follows the longest side, no two are cut from the same place, the ends show end grain */
export function plankUv(g, w, h, d, k = 0) {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, D = [w, h, d], L = D.indexOf(max(...D)), a = (L + 1) % 3, b = (L + 2) % 3, at = (i, q) => q === 0 ? p.getX(i) : q === 1 ? p.getY(i) : p.getZ(i), nn = (i, q) => abs(q === 0 ? n.getX(i) : q === 1 ? n.getY(i) : n.getZ(i)); k = noise(k, 3.7) * 9;
  for (let i = 0; i < p.count; i++) nn(i, L) > .7 ? u.setXY(i, k + at(i, a) * .08, k * 1.7 + at(i, b) * 1.6) : u.setXY(i, k + at(i, L) * .5, k * 1.7 + (nn(i, a) > .7 ? at(i, b) + a : at(i, a) + b * .37) * 1.6); return g;
}
/** the same for a pole: along its length, and all the way round without a seam */
export function pole(g, l, r, k = 0) { const u = g.attributes.uv, n = g.attributes.normal, m = max(1, Math.round(2 * PI * r * 1.6)); k = noise(k, 8.3) * 9; for (let i = 0; i < u.count; i++) abs(n.getY(i)) > .8 ? u.setXY(i, k + u.getX(i) * .06, u.getY(i) * .12) : u.setXY(i, k + u.getY(i) * l * .5, u.getX(i) * m); return g; }
/** cut last week: still warm in colour, grey where hands and weather have been */
export const campWood = () => matter('camp', { color: '#e2cba9', map: grain(), roughness: .9 }, 'q*=.70+.30*a+.20*b+.12*c;q=mix(q,q*vec3(.62,.58,.52),smoothstep(.50,.80,b*.55+c*.45)*.6);q=mix(q,vec3(.50,.40,.28)*(.8+.4*d),smoothstep(.62,.85,a)*.25);', .30, 24);
/** logs leaning together over the embers: bark at the outer end, black and split where the fire has been at them, a grey bloom of ash on the edge between */
let FW = null; export const firewood = () => FW ??= logs_();
function logs_(n = 7) { const q = dice(907), G = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + q.r(-.2, .2), R = q.r(.38, .50), h = q.r(.30, .42), r = q.r(.042, .060), b = a + q.r(-.25, .25), P = [v(cos(a) * R, r * .7, sin(a) * R), v(cos(a) * R * .52 + q.r(-.02, .02), h * .52 + q.r(-.015, .015), sin(a) * R * .52), v(-cos(b) * .06, h, -sin(b) * .06)]; G.push(timber(P, t => r * (1 - .28 * t), { seg: 10, rings: 11, rough: .30, seed: 50 + i, cap: [1, 1], col: (t, k) => { const e = t + .10 * (noise(k * 2 + i, t * 7) - .5), burn = max(0, min(1, (e - .30) / .26)), ash = max(0, 1 - abs(e - .44) / .11) * noise(k * 5, t * 30 + i), c = .72 * (1 - burn) + .085 + .10 * noise(k * 9, t * 26); return c + ash * .45; } })); } return mergeGeometries(G); }
export const ropeMat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
/** a rope along `pts`: three strands, seen as dark lines that run round it */
export function rope(pts, r = .012, rings = 24, turns = 40) { const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, rings, r, 6), u = g.attributes.uv, C = [], l = c.getLength(); for (let i = 0; i < u.count; i++) { const s = abs(sin((u.getX(i) * l * turns + u.getY(i)) * PI * 3)), k = .55 + .5 * s; C.push(.56 * k, .42 * k, .24 * k); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.deleteAttribute('uv'); return g; }
/** turns of rope round a joint: r how wide the bundle is, tight against it, with a loose end hanging */
export function lashing(x, y, z, r, axis = 'y', turns = 3, seed = 1) { const q = dice(seed * 37 + 3), P = [], n = turns * 8; for (let i = 0; i <= n; i++) { const a = i / 8 * 2 * PI, h = (i / n - .5) * turns * .021, e = r * (1 + q.r(-.03, .05)); P.push(axis === 'y' ? v(cos(a) * e, h, sin(a) * e) : v(h, cos(a) * e, sin(a) * e)); } const e = P[P.length - 1]; P.push(e.clone().add(v(.03, -.05, .015)), e.clone().add(v(q.r(-.02, .04), -.13, .02))); return rope(P, .0085, n * 2, 34).translate(x, y, z); }
/** two forked posts and a crooked pole laid across them, tied at both ends, with a rope left hanging for the next horse */
export function railShape() {
  const sh = (t, a, y) => 1, G = [], R = []; for (const e of [-1, 1]) { const X = e * 1.15; G.push(timber([v(X, -.35, 0), v(X + .015 * e, .3, .012), v(X - .02 * e, .72, -.01), v(X, .90, 0)], t => .074 - .014 * t + .02 * max(0, .2 - t), { seg: 9, rings: 9, seed: 3 + e, col: t => t < .42 ? .55 + t * 1.05 : 1, cap: [0, 0] })); for (const s of [-1, 1]) G.push(timber([v(X, .84, 0), v(X, .95, s * .062), v(X + .01 * s, 1.09 + .03 * s * e, s * .092)], t => .046 - .012 * t, { seg: 7, rings: 5, seed: 9 + e * 2 + s, col: sh, cap: [0, 1] })); R.push(lashing(X + .01, .965, 0, .070, 'x', 4, 5 + e), lashing(X, .84, 0, .066, 'y', 3, 8 + e)); }
  G.push(timber([v(-1.50, .965, .01), v(-.7, .985, -.014), v(.1, .965, .016), v(.8, .985, 0), v(1.50, .97, -.01)], t => .058 - .012 * t + .006 * sin(t * 23), { seg: 9, rings: 16, seed: 21, col: sh, cap: [1, 1] })); G.push(timber([v(.36, 1.02, .01), v(.40, 1.07, .03), v(.42, 1.10, .035)], t => .018 - .005 * t, { seg: 5, rings: 2, seed: 4, cap: [0, 1] }));
  R.push(lashing(-.42, .975, .002, .062, 'x', 2, 31), rope([v(-.42, .92, .062), v(-.40, .74, .085), v(-.43, .56, .07), v(-.37, .43, .10), v(-.42, .50, .13)], .0095, 20, 34)); return [mergeGeometries(G), mergeGeometries(R)];
}
/** a jump: two split posts on crossed feet, a pole that rolls off when a hoof touches it, and a plank under it */
export function jumpShape() {
  const G = [], R = [], B = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, k = x * 3 + y * 5 + z) => { const g = plankUv(new THREE.BoxGeometry(w, h, d, w > 1 ? 10 : 1, h > 1 ? 6 : 1, 1), w, h, d, k), p = g.attributes.position, C = []; for (let i = 0; i < p.count; i++) { const L = w > 1 ? p.getX(i) : p.getY(i); p.setZ(i, p.getZ(i) + .012 * sin(L * 2.9 + k)); p.setY(i, p.getY(i) * (1 + (w > 1 ? .10 * sin(L * 3.7 + k) : 0))); C.push(1, 1, 1); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z); g.computeVertexNormals(); return g; };
  for (const e of [-1, 1]) { const X = e * 1.62; G.push(timber([v(X, -.28, 0), v(X + .01, .4, .01), v(X - .012 * e, 1.05, 0)], t => .066 - .010 * t, { seg: 8, rings: 7, seed: 13 + e, col: t => t < .32 ? .5 + t * 1.5 : 1, cap: [0, 1] }), B(.085, .07, .92, X + e * .07, .035, 0, 0, .1 * e), B(.05, .62, .055, X + e * .075, .28, .20, -.55), B(.05, .62, .055, X + e * .075, .28, -.20, .55)); G.push(timber([v(X, .665, .05), v(X, .67, .11), v(X, .71, .145)], t => .020, { seg: 5, rings: 2, seed: 3, cap: [0, 1] })); R.push(lashing(X, .60, 0, .068, 'y', 3, 14 + e), lashing(X, .37, .01, .075, 'y', 2, 17 + e)); }
  G.push(timber([v(-1.86, .735, .10), v(-.8, .742, .092), v(.3, .728, .108), v(1.86, .74, .10)], t => .052 - .006 * t + .004 * sin(t * 19), { seg: 9, rings: 14, seed: 6, cap: [1, 1] }), B(3.34, .15, .045, 0, .39, .075, 0, 0, .012)); return [mergeGeometries(G.map(g => g)), mergeGeometries(R)];
}
/** one slope of a roof laid with palm leaves, in its own plane: x along the ridge, y down from it. Row over row from the bottom up, every leaf a little out of line, the last ones ragged */
export function palmThatch(len, down, rows = 4, per = 9) {
  const q = dice(rows * 100 + per), P = [], N = [], C = [], U = [], I = []; for (let r = rows - 1; r >= 0; r--) for (let i = 0; i <= per; i++) { const x0 = (i / per - .5) * (len - .1) + q.r(-.07, .07), y0 = r / rows * down * .90 - .14, L = down / rows * 1.15 + .55 + q.r(-.08, .16), a = q.r(-.11, .11), W = q.r(.30, .39), z0 = .035 + (rows - r) * .012 + q() * .02, b = P.length / 3, k = q.r(.95, 1.6), c = q(), tone = c < .30 ? [.80, 1.0, .56] : c < .8 ? [1.12, 1.02, .86] : [.72, .58, .48], n = 4;
    for (let j = 0; j <= n; j++) { const t = j / n, X = x0 + sin(a) * L * t, Y = y0 + cos(a) * L * t; for (const s of [-1, 0, 1]) { const over = max(0, Y - down) ; P.push(X + s * W * (1 - .25 * t * t), Y, z0 + (s ? -.030 : .022) + .05 * sin(t * 2.6) - over * .35); U.push(.5 + s * .5, .06 + t * .92); N.push(s * .38, .1, .92); const e = k * (.62 + .42 * t) * (s ? .92 : 1.15); C.push(tone[0] * e, tone[1] * e, tone[2] * e); } if (j) for (const s of [0, 1]) { const o = b + (j - 1) * 3 + s; I.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); } } }
  const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', U, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); g.setIndex(I); return g;
}
export const thatchMat = () => dried(soft(new THREE.MeshStandardMaterial({ map: frondTexture(), vertexColors: true, alphaTest: .36, side: THREE.DoubleSide, roughness: .95 })), .86);
/** a strap round something soft: it lies on whatever is there, a finger's width above it. g: the thing, z: where, r: half the width */
export function strap(g, z, r = .030) { const p = g.attributes.position, N = 22, R = new Float32Array(N + 1), P = []; for (let i = 0; i < p.count; i++) { if (abs(p.getZ(i) - z) > .07) continue; const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x); if (a < -.05) continue; const k = Math.round(min(1, max(0, a / PI)) * N), d = Math.hypot(x, y); for (const e of [k - 1, k, k + 1]) if (e >= 0 && e <= N) R[e] = max(R[e], d); }
  for (let i = 0; i <= N; i++) { const a = i / N * PI, d = (R[i] || R[max(0, i - 1)] || R[min(N, i + 1)] || .35) + .007; P.push([cos(a) * d, sin(a) * d]); } const Q = [], I = []; P.forEach(([x, y], i) => { for (const [w, o] of [[-r, -.012], [-r * .8, .004], [r * .8, .004], [r, -.012]]) { const l = Math.hypot(x, y); Q.push(x + x / l * o, max(.002, y + y / l * o), z + w); } if (i) for (let k = 0; k < 3; k++) { const b = (i - 1) * 4 + k; I.push(b, b + 1, b + 4, b + 1, b + 5, b + 4); } });
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); G.setIndex(I); G.computeVertexNormals(); const n = G.toNonIndexed(), c = new Float32Array(n.attributes.position.count * 3).fill(.7); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); return n; }
