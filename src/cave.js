// A cave in a sandstone bluff at the foot of the Lookout: big enough to ride into, turn round and make camp.
// The rock is modelled as a distance field (how far is the nearest stone?) and meshed once at the start. The same field
// keeps the camera inside, the goats outside and the bats off the walls.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { CAVE, noise, sky, smooth as ss, height } from './island.js';
import { addShade, reserve, floor } from './shade.js';
import { addLOD } from './world.js';
import { strata } from './sights.js';
import { timber, driftwood } from './landwood.js';
const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), { clamp, lerp, damp } = THREE.MathUtils, SA = Math.sin(CAVE.a), CA = Math.cos(CAVE.a), YAW = Math.PI / 2 - CAVE.a, SC = CAVE.s, hyp = Math.hypot;
let sd = 77; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
// The cave's own axes: x to the side, y up from the floor, z out through the mouth, in steps of SC metres.
const toX = (x, z) => ((x - CAVE.x) * SA - (z - CAVE.z) * CA) / SC, toZ = (x, z) => ((x - CAVE.x) * CA + (z - CAVE.z) * SA) / SC, outX = (x, z) => CAVE.x + (x * SA + z * CA) * SC, outZ = (x, z) => CAVE.z + (z * SA - x * CA) * SC;
/** the old fire ring, and where the painted wall is: a point on the floor and the way to look; the picture's width, foot and height */
const LOGS = [-3.25, -2.5], PIC = [5.7, .56, 2.49], RING = [-2.25, -3.1], WALL = [.2, -1.6, -.80, -.60], HAND = 2.55;

// ---- light in the cave ---------------------------------------------------------------
// Every lit surface in the game learns where the cave is: under its roof the sky's light fades, the sun stays out where no
// shadow map reaches, a fire inside is seen from outside only through the mouth, and the sunlit sand in front of the mouth shines in.
{
  const f = n => n.toFixed(5), C = THREE.ShaderChunk; C.lights_pars_begin += `
#ifdef STANDARD
vec3 cvW(vec3 v){vec3 w=cameraPosition+(vec4(v,0.)*viewMatrix).xyz-vec3(${f(CAVE.x)},${f(CAVE.y)},${f(CAVE.z)});w/=${f(SC)};return vec3(w.x*${f(SA)}-w.z*${f(CA)},w.y,w.x*${f(CA)}+w.z*${f(SA)});}
float cvIn(vec3 q){return smoothstep(9.2,2.5,q.z)*smoothstep(6.6,5.6,abs(q.x))*step(-9.,q.z)*smoothstep(6.6,5.5,q.y)*step(-1.5,q.y);}
float cvSee(vec3 q){return step(6.,q.z)*(1.-smoothstep(0.,1.8,abs(q.x)-2.2-(q.z-6.)*.7));}
#endif
`;
  C.lights_fragment_begin = `
#ifdef STANDARD
vec3 cvq=cvW(-vViewPosition);bool cvN=dot(cvq.xz,cvq.xz)<1000.;float cvI=cvN?cvIn(cvq):0.;
#endif
` + C.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );', `$&
#ifdef STANDARD
if(cvN){vec3 lp=cvW(pointLight.position);float li=smoothstep(.12,.4,cvIn(lp)),fi=smoothstep(.12,.4,cvI);
#ifdef CAVE_ROCK
fi=max(vC.y,step(9.,cvq.z)*cvSee(cvq));
#else
fi=max(fi,cvSee(cvq));
#endif
directLight.color*=mix(1.,fi,li)*mix(1.,max(li,cvSee(lp)),smoothstep(.12,.4,cvI));}
#endif`).replace('getDirectionalLightInfo( directionalLight, directLight );', `$&
#ifdef STANDARD
directLight.color*=1.-cvI*smoothstep(20.,27.,length(vViewPosition));
#endif`);
  C.lights_fragment_end += `
#ifdef STANDARD
if(cvI>0.){
#ifndef CAVE_ROCK
float cvk=1.-.70*cvI;reflectedLight.indirectDiffuse*=cvk;reflectedLight.indirectSpecular*=cvk*cvk;
#endif
#if NUM_DIR_LIGHTS>0
vec3 cl=vec3(.2,.9,7.6)-cvq,cn=(vec4(normal,0.)*viewMatrix).xyz;cn=vec3(cn.x*${f(SA)}-cn.z*${f(CA)},cn.y,cn.x*${f(CA)}+cn.z*${f(SA)});float c2=dot(cl,cl),cs=(vec4(directionalLights[0].direction,0.)*viewMatrix).y;
reflectedLight.indirectDiffuse+=directionalLights[0].color*vec3(1.,.80,.58)*diffuseColor.rgb*cvI*smoothstep(.28,.80,cs)*max(dot(cn,cl)/sqrt(c2+.01)*.60+.40,0.)*.62/(1.+c2*.013);
#endif
}
#endif
`;
}

// ---- the shape of the rock -------------------------------------------------------------
const fr = x => x - Math.floor(x), hq = (x, y, z) => { x = fr(x * .1031); y = fr(y * .11369); z = fr(z * .13787); const d = x * (y + 19.19) + y * (z + 19.19) + z * (x + 19.19); return fr((x + y + 2 * d) * (z + d)); };
/** the same noise the rock's paint uses, so ledges fall where the pale hard layers are */
function nq(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); const m = k => { const p = hq(i, j, k), q = hq(i, j + 1, k); return (p + (hq(i + 1, j, k) - p) * a) * (1 - b) + (q + (hq(i + 1, j + 1, k) - q) * a) * b; }, u = m(k); return u + (m(k + 1) - u) * c; }
const layer = (x, y, z) => { const X = outX(x, z), Y = CAVE.y + y * SC, Z = outZ(x, z); return nq(2, (Y + nq(X * .12, Y * .12, Z * .12) * 3.2 + nq(X * .5, Y * .5, Z * .5) * .7) * .95, 5); };
const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)); return Math.min(a, b) - h * h / (4 * k); }, smax = (a, b, k) => -smin(-a, -b, k);
/** the bluff is a pile of blocks: centre x, z, half sizes, turn, height, corner */
const BLOCKS = [[.8, -3.6, 7.7, 7.6, .10, 8.0, 2.2], [5.2, -6.4, 4.4, 4.8, -.34, 11.6, 1.6], [-6.4, -2.4, 3.6, 5.6, .26, 5.9, 1.5], [7.6, 2.0, 3.1, 4.4, .22, 6.4, 1.4], [.5, 5.0, 5.6, 3.4, -.05, 6.3, 1.4], [-9.6, 2.4, 2.3, 2.7, .5, 2.5, 1.0], [10.8, -2.2, 2.2, 3.2, -.2, 3.5, 1.0], [-2.6, -8.2, 4.4, 3.4, .3, 9.4, 1.3]].map(b => [...b, Math.cos(b[4]), Math.sin(b[4])]);
function outer(x, y, z) {
  let d = 1e9, g = 0; const w = (nq(x * .19 + 43, y * .13 + 40, z * .19 + 48) - .5) * 2.4, cap = (nq(x * .42 + 60, 41, z * .42 + 60) - .5) * 1.7 + (nq(x * 1.3 + 60, 47, z * 1.3 + 60) - .5) * .5; let fresh = true;
  for (const [cx, cz, hx, hz, , top, r, c, s] of BLOCKS) { const X = x - cx, Z = z - cz, qx = Math.abs(X * c - Z * s) - hx + r, qz = Math.abs(X * s + Z * c) - hz + r, f = Math.min(Math.max(qx, qz), 0) + hyp(Math.max(qx, 0), Math.max(qz, 0)) - r + y * .085 + w * .6; if (f > 2.6) { d = Math.min(d, f); continue; }
    if (fresh) { fresh = false; g = .65 * (1 - ss(0, .24, Math.abs(nq(x * .36 + 87, y * .05 + 40, z * .36 + 80) * 2 - 1))) - (ss(.30, .64, layer(x, y, z)) - .55) * .95; } // joints cut in; hard layers stand proud, soft ones are eaten away
    d = smin(d, smax(f + g * (1 - .75 * ss(top - 2.4, top - .4, y)), y - top - cap, .5), .35); }
  if (Math.abs(d) > 2.6) return d; return d - 1.25 * ss(1.8, -.3, y) * (.25 + nq(x * .55 + 40, 42, z * .55 + 40)); // rubble and blown sand at the foot
}
function hollow(x, y, z) {
  const n = nq(x * .42 + 50, y * .5 + 40, z * .42 + 51) - .5, b = ss(.3, .64, layer(x, y, z)) - .5, e = hyp(x / 4.75, (z + .9) / 6.3), room = smax((e - 1) * 4.75 + n * 1.5 - b * .55 + .5 * ss(.8, -.1, y) + .16 * Math.max(0, y - 2.2), y - 5.75 + 1.5 * e * e + n * .8, 1.5);
  if (z < 1.5) return room; const u = Math.abs(x - .25 * Math.sin(z * .7)), arch = Math.max(smax(u - 2.78 - .22 * ss(7, 10, z) + n * .55 - b * .25, y - 3.95 + .17 * u * u + n * .5, .9), 1.5 - z); return smin(room, arch, .7);
}
/** below zero in stone, above in air */
function rock(x, y, z) { let d = outer(x, y, z); if (d < 2.5) { if (z > -9.5 && Math.abs(x) < 7.5 && y < 8) d = smax(d, -hollow(x, y, z), .3); } return d; }

// ---- the field, sampled ----------------------------------------------------------------
const LID = 14.4, X0 = -14, Y0 = -.6, Z0 = -14, DX = .60, DY = .45, NX = 48, NY = 32, NZ = 43; let field = null, plan = null;
const F = () => field ??= (() => { const f = new Float32Array(NX * NY * NZ); let i = 0; for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let q = 0; q < NX; q++) f[i++] = rock(X0 + q * DX, Y0 + j * DY, Z0 + k * DX); return f; })();
/** distance to the nearest stone, from the samples: quick enough to feel along a line */
function near(x, y, z) { const f = F(); let a = (x - X0) / DX, b = (y - Y0) / DY, c = (z - Z0) / DX; if (a < 0 || b < 0 || c < 0 || a >= NX - 1 || b >= NY - 1 || c >= NZ - 1) return 1; const i = a | 0, j = b | 0, k = c | 0, o = (k * NY + j) * NX + i, S = NX * NY; a -= i; b -= j; c -= k; const m = o => (f[o] * (1 - a) + f[o + 1] * a) * (1 - b) + (f[o + NX] * (1 - a) + f[o + NX + 1] * a) * b; return m(o) * (1 - c) + m(o + S) * c; }
const grad = (f, x, y, z, e, o) => { const d = f(x, y, z); return o.set(f(x + e, y, z) - d, f(x, y + e, z) - d, f(x, y, z + e) - d).divideScalar(e); };
/** walk along a line until stone; how far it got */
function feel(x, y, z, dx, dy, dz, L, r = 0) { let t = 0; for (let i = 0; i < 90 && t < L; i++) { const d = near(x + dx * t, y + dy * t, z + dz * t) - r; if (d <= .01) return t; t += Math.max(.05, d * .8); } return L; }
/** seen from above: metres to the nearest wall, below zero inside stone (for feet and hooves) */
const PN = 96, P0 = -16.8, PD = .35, wide = () => plan ??= (() => {
  const B = new Uint8Array(PN * PN), o = new Float32Array(PN * PN); for (let k = 0; k < PN; k++) for (let i = 0; i < PN; i++) { const x = P0 + i * PD, z = P0 + k * PD; B[k * PN + i] = [.45, 1.1, 1.8, 2.5].some(y => near(x, y, z) < .02) || STONES.some(s => s[3] > .5 && hyp(x - s[0], z - s[1]) < s[3] * .95) ? 1 : 0; }
  for (let k = 0; k < PN; k++) for (let i = 0; i < PN; i++) { const me = B[k * PN + i]; let b = 81; for (let c = -9; c <= 9; c++) for (let a = -9; a <= 9; a++) { const I = i + a, K = k + c, q = a * a + c * c; if (q < b && I >= 0 && K >= 0 && I < PN && K < PN && B[K * PN + I] !== me) b = q; } o[k * PN + i] = (Math.sqrt(b) - .5) * PD * (me ? -1 : 1); } return o;
})();
function gap(x, z) { const p = wide(); let a = (x - P0) / PD, c = (z - P0) / PD; if (a < 0 || c < 0 || a >= PN - 1 || c >= PN - 1) return 3; const i = a | 0, k = c | 0, o = k * PN + i; a -= i; c -= k; return (p[o] * (1 - a) + p[o + 1] * a) * (1 - c) + (p[o + PN] * (1 - a) + p[o + PN + 1] * a) * c; }
/** the nearest free spot for something r wide; nothing if it already stands well */
function free(x, z, r) { if (gap(x, z) >= r) return null; let b = null, e = 1e9; for (let i = 1; i < 520; i++) { const a = i * 2.4, d = .42 * Math.sqrt(i), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (d < e && gap(X, Z) >= r) { e = d; b = [X, Z]; } } return b; }
/** fallen stones by the mouth: x, z, sunk, size */
const STONES = [[4.3, 10.0, .30, 1.15], [-4.7, 9.7, .22, .92], [6.1, 8.9, .15, .62], [-6.1, 11.2, .12, .55], [5.1, 12.1, .12, .48], [-3.75, 11.0, .06, .30], [3.1, 11.4, .04, .22], [-9.0, 7.2, .2, .8], [10.6, 5.6, .2, .7]];

/** surface nets: one vertex in every cell the surface passes through, joined into quads */
function skin(step, fine) {
  const f = F(), nx = Math.floor((NX - 1) / step), ny = Math.floor((NY - 1) / step), nz = Math.floor((NZ - 1) / step), at = (i, j, k) => f[(k * step * NY + j * step) * NX + i * step], id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], hx = DX * step, hy = DY * step;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let m = 0, x = 0, y = 0, z = 0, n = 0; const c = [at(i, j, k), at(i + 1, j, k), at(i, j + 1, k), at(i + 1, j + 1, k), at(i, j, k + 1), at(i + 1, j, k + 1), at(i, j + 1, k + 1), at(i + 1, j + 1, k + 1)]; for (let q = 0; q < 8; q++) if (c[q] < 0) m |= 1 << q; if (!m || m === 255) continue;
    for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) if (!(q & b) && (c[q] < 0) !== (c[q | b] < 0)) { const t = c[q] / (c[q] - c[q | b]); x += (q & 1) + (b === 1 ? t : 0); y += (q >> 1 & 1) + (b === 2 ? t : 0); z += (q >> 2 & 1) + (b === 4 ? t : 0); n++; }
    id[(k * ny + j) * nx + i] = P.length / 3; P.push(X0 + (i + x / n) * hx, Y0 + (j + y / n) * hy, Z0 + (k + z / n) * hx);
  }
  const C = (i, j, k) => id[(k * ny + j) * nx + i], quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const s = at(i, j, k) < 0; if (s !== at(i + 1, j, k) < 0) quad(C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k), !s); if (s !== at(i, j + 1, k) < 0) quad(C(i - 1, j, k - 1), C(i - 1, j, k), C(i, j, k), C(i, j, k - 1), !s); if (s !== at(i, j, k + 1) < 0) quad(C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k), !s); }
  const N = new Float32Array(P.length), g = new V(), lim = fine ? .16 : .01; for (let i = 0; i < P.length; i += 3) { const d = rock(P[i], P[i + 1], P[i + 2]); grad(rock, P[i], P[i + 1], P[i + 2], .1, g); const l = g.lengthSq() || 1, m = clamp(-d / l, -lim, lim); if (fine) { P[i] += g.x * m; P[i + 1] += g.y * m; P[i + 2] += g.z * m; grad(rock, P[i], P[i + 1], P[i + 2], .16, g); } g.normalize(); N.set([g.x, g.y, g.z], i); }
  // loose crumbs in the air and what lies under the ground or in the hill are left out
  const deep = i => { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; return hollow(x, y, z) > .9 && height(outX(x, z), outZ(x, z)) > CAVE.y + y * SC + .9; };
  const up = Array.from({ length: P.length / 3 }, (_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, size = new Map(), J = []; for (let i = 0; i < I.length; i += 3) { up[top(I[i])] = top(I[i + 1]); up[top(I[i + 1])] = top(I[i + 2]); } for (let i = 0; i < I.length; i += 3) size.set(top(I[i]), (size.get(top(I[i])) || 0) + 1); const big = Math.max(...size.values()); for (let i = 0; i < I.length; i += 3) if (size.get(top(I[i])) > big * .3 && Math.max(P[I[i] * 3 + 1], P[I[i + 1] * 3 + 1], P[I[i + 2] * 3 + 1]) > -.12 && !(deep(I[i]) && deep(I[i + 1]) && deep(I[i + 2]))) J.push(I[i], I[i + 1], I[i + 2]);
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setIndex(J); return G;
}
/** how much sky each point sees, felt out with a handful of rays, and whether it belongs to the inside */
function bake(G, inside, rays = 16) {
  const p = G.attributes.position, n = G.attributes.normal, o = new Float32Array(p.count * 2), N = new V(), T = new V(), B = new V(), D = new V(), I = G.index.array;
  for (let i = 0; i < p.count; i++) { N.fromBufferAttribute(n, i); T.set(Math.abs(N.y) > .9 ? 1 : 0, Math.abs(N.y) > .9 ? 0 : 1, 0).cross(N).normalize(); B.crossVectors(N, T); const x = p.getX(i) + N.x * .16, y = p.getY(i) + N.y * .16, z = p.getZ(i) + N.z * .16, w = noise(x * 9, y * 9 + z * 5) * 6.28; let s = 0; for (let q = 0; q < rays; q++) { const r = Math.sqrt((q + .5) / rays), a = q * 2.39996 + w; D.copy(N).multiplyScalar(Math.sqrt(1 - r * r)).addScaledVector(T, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r); const L = D.y < -.05 ? Math.min(13, (y + .1) / -D.y) : 13, t = feel(x, y, z, D.x, D.y, D.z, L); if (t >= L) s += L < 13 ? (z + D.z * L > 9 || inHollow(x + D.x * L, z + D.z * L) > .8 ? .5 : .06) : 1; } o[i * 2] = s / rays; const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); o[i * 2 + 1] = inside ?? (hollow(X, Y, Z) < .55 ? ss(9.6, 6.2, Z) * ss(6.6, 5.6, Y) : 0); }
  const s = new Float32Array(p.count), c = new Float32Array(p.count); for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], d = I[i + 2], m = (o[a * 2] + o[b * 2] + o[d * 2]) / 3; for (const q of [a, b, d]) { s[q] += m; c[q]++; } } for (let i = 0; i < p.count; i++) if (c[i]) o[i * 2] = s[i] / c[i]; G.setAttribute('cv', new THREE.BufferAttribute(o, 2)); return G;
}
/** metres outside the hollow's outline on the ground, below zero inside */
const inHollow = (x, z) => Math.min((hyp(x / 5.1, (z + .9) / 6.7) - 1) * 5.1, Math.max(Math.abs(x) - 3, z - 7.6, 1.5 - z));
/** a stone broken off along flat faces */
function boulder(x, y, z, s, seed, det = 3) { const G = new THREE.IcosahedronGeometry(1, det), p = G.attributes.position, c = [], d = new V(); for (let i = 0; i < 13; i++) { const a = noise(i * 3.1, seed) * 6.28, h = noise(i * 7.3, seed + 5) * 2 - 1, r = Math.sqrt(1 - h * h); c.push([Math.cos(a) * r, h, Math.sin(a) * r, .62 + .36 * noise(i * 5.7, seed + 9)]); } for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i); let l = 1.05; for (const q of c) { const k = d.x * q[0] + d.y * q[1] + d.z * q[2]; if (k > .1) l = smin(l, q[3] / k, .10); } l *= .95 + .1 * nq(d.x * 3 + seed + 50, d.y * 3 + 50, d.z * 3 + 50); p.setXYZ(i, d.x * l * 1.15, d.y * l * .82, d.z * l); } G.deleteAttribute('uv'); G.deleteAttribute('normal'); const M = weld(G); M.computeVertexNormals(); return M.rotateY(seed * 2.1).scale(s, s, s).translate(x, y, z); }
function weld(G) { const p = G.attributes.position, m = new Map(), P = [], I = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(q => Math.round(q * 2e3)).join(); let j = m.get(k); if (j === undefined) { m.set(k, j = P.length / 3); P.push(p.getX(i), p.getY(i), p.getZ(i)); } I.push(j); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; }
/** a dripstone hanging from (or growing towards) the roof */
function drip(x, y, z, r, l, up) { const S = 7, K = 5, P = [], I = []; for (let k = 0; k <= K; k++) { const t = k / K, q = r * ((1 - t) ** 1.35 + .07) * (1 + .22 * Math.sin(t * 17 + x * 5)), Y = y + (up ? 1 : -1) * (t * l - .22); for (let i = 0; i < S; i++) { const a = i / S * 6.283, w = 1 + .16 * Math.sin(a * 3 + x * 9); P.push(x + Math.cos(a) * q * w + t * t * .05, Y, z + Math.sin(a) * q * w); } } for (let k = 0; k < K; k++) for (let i = 0; i < S; i++) { const a = k * S + i, b = k * S + (i + 1) % S; up ? I.push(a, a + S, b, b, a + S, b + S) : I.push(a, b, a + S, b, b + S, a + S); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
/** height of the roof above a spot, or 0 under open sky */
const roof = (x, z, y = 1.2) => { const t = feel(x, y, z, 0, 1, 0, 11); return t < 11 ? y + t : 0; };

// ---- painted wall ------------------------------------------------------------------------
/** ochre, charcoal and breath: hands, horses, a goat, people, and the volcano having a day */
function paintings() {
  const W = 1024, H = 448, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), red = '#7c2812', och = '#b4601c', dark = '#2a1510', pale = '#d9b98a'; c.lineCap = c.lineJoin = 'round';
  const hand = (g, x, y, s, a, k = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s * k, s); g.beginPath(); g.ellipse(0, 0, 11, 13, 0, 0, 7); g.fill(); g.lineWidth = 6.4; g.strokeStyle = g.fillStyle; for (const [b, l, o] of [[-1.05, 21, -8], [-.36, 29, -7], [-.06, 32, -2], [.22, 29, 3.500], [.55, 23, 8]]) { g.beginPath(); g.moveTo(o, b < -1 ? 4 : -5); g.lineTo(o + Math.sin(b) * l * .8, -Math.cos(b) * l * (b < -1 ? .7 : 1)); g.stroke(); } g.restore(); };
  const blown = (x, y, s, a, col, k) => { const q = document.createElement('canvas'); q.width = q.height = 160; const g = q.getContext('2d'); g.fillStyle = col; for (let i = 0; i < 1500; i++) { const b = rnd() * 6.283, r = 14 + Math.abs(rnd() + rnd() + rnd() - 1.5) * 44, d = .6 + rnd() * 2.2; g.globalAlpha = .10 + rnd() * .34 * (1 - r / 90); g.beginPath(); g.arc(80 + Math.cos(b) * r, 78 + Math.sin(b) * r * 1.1, d, 0, 7); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; hand(g, 80, 88, 1.25, 0, k); c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.drawImage(q, -80, -80); c.restore(); };
  const horse = (x, y, s, col, run, flip = 1, foal) => { c.save(); c.translate(x, y); c.scale(s * flip, -s); c.fillStyle = col; c.strokeStyle = col; c.beginPath(); c.moveTo(-1, .22); c.bezierCurveTo(-.7, .42, -.2, .18, .42, .36); c.bezierCurveTo(.68, .50, .74, .90, 1.06, 1.05); c.lineTo(1.10, 1.20); c.lineTo(1.19, 1.04); c.bezierCurveTo(1.32, .98, 1.46, .80, 1.55, .66); c.bezierCurveTo(1.54, .54, 1.44, .55, 1.36, .62); c.bezierCurveTo(1.18, .70, 1.10, .66, 1.02, .50); c.bezierCurveTo(.98, .20, .92, .02, .70, -.10); c.bezierCurveTo(.2, -.36, -.3, -.30, -.62, -.12); c.bezierCurveTo(-.9, -.22, -1.12, -.02, -1, .22); c.fill();
    for (const [hx, hy, kx, ky, fx, fy] of run ? [[.72, .0, 1.14, -.22, 1.42, -.08], [.60, -.05, 1.02, -.42, 1.30, -.52], [-.84, 0, -1.15, -.40, -1.52, -.46], [-.70, -.08, -.92, -.52, -1.26, -.72]] : [[.72, 0, .76, -.48, .72, -.95], [.58, -.08, .52, -.5, .56, -.95], [-.86, 0, -.98, -.46, -.90, -.95], [-.70, -.08, -.72, -.5, -.66, -.95]]) { c.lineWidth = .20; c.beginPath(); c.moveTo(hx, hy); c.lineTo(lerp(hx, kx, .6), lerp(hy, ky, .6)); c.stroke(); c.lineWidth = .11; c.beginPath(); c.moveTo(lerp(hx, kx, .4), lerp(hy, ky, .4)); c.quadraticCurveTo(kx, ky, fx, fy); c.stroke(); }
    c.strokeStyle = dark; c.lineWidth = .05; for (let i = 0; i < 9; i++) { const t = i / 8; c.beginPath(); c.moveTo(lerp(.5, 1.08, t), lerp(.42, 1.10, t)); c.lineTo(lerp(.28, .86, t) - (run ? .12 : 0), lerp(.44, 1.18, t) + (run ? .08 : -.08)); c.stroke(); } c.lineWidth = .07; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-1, .18); run ? c.quadraticCurveTo(-1.3, .5, -1.7 - i * .04, .30 - i * .11) : c.quadraticCurveTo(-1.25, .1, -1.2 - i * .04, -.55 + i * .03); c.stroke(); } if (!foal) { c.lineWidth = .035; c.globalAlpha = .75; c.beginPath(); c.moveTo(-.9, .26); c.bezierCurveTo(-.7, .40, -.2, .20, .42, .36); c.stroke(); } c.restore(); };
  // the volcano, and what came out of it
  c.save(); c.translate(176, 336); c.scale(.92, .92); c.fillStyle = red; c.beginPath(); c.moveTo(-150, 0); c.quadraticCurveTo(-64, -40, -30, -150); c.lineTo(-16, -138); c.lineTo(0, -150); c.lineTo(14, -138); c.lineTo(30, -152); c.quadraticCurveTo(66, -44, 156, 0); c.closePath(); c.fill(); c.strokeStyle = pale; c.lineWidth = 5; c.globalAlpha = .8; for (const [a, b, d] of [[-14, -52, -92], [2, 8, 4], [18, 44, 88]]) { c.beginPath(); c.moveTo(a, -132); c.quadraticCurveTo(lerp(a, b, .3), -70, b, -46); c.quadraticCurveTo(d * .8, -24, d, -6); c.stroke(); } c.globalAlpha = 1; c.strokeStyle = och; c.lineWidth = 6.500; for (let i = 0; i < 9; i++) { const a = -2.5 + i * .235, r = 46 + 30 * ((i * 5) % 4) / 3; c.setLineDash([9, 13]); c.beginPath(); c.moveTo(0, -158); c.quadraticCurveTo(Math.cos(a) * r * .7, -168 + Math.sin(a) * r * 1.25, Math.cos(a) * r * 1.5, -150 + Math.sin(a) * r * .75); c.stroke(); } c.setLineDash([]); c.restore();
  // the herd, all going the same way, and a gap where one more should be: only its shape was ever scratched into the rock
  horse(402, 238, 50, och, 1); horse(706, 232, 54, red, 1); horse(858, 172, 50, och, 1); horse(792, 288, 23, red, 1, 1, 1); c.globalAlpha = .34; horse(...GAP, pale, 1); c.globalAlpha = 1;
  // a small person on a horse, and three who watch
  horse(398, 340, 28, dark, 1); c.strokeStyle = c.fillStyle = dark; c.lineWidth = 4; c.beginPath(); c.moveTo(400, 331); c.lineTo(405, 309); c.lineTo(425, 317); c.stroke(); c.beginPath(); c.arc(406, 302, 5.200, 0, 7); c.fill(); for (const [x, y, s] of [[974, 366, .9], [998, 372, .74]]) { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 5; c.beginPath(); c.moveTo(-8, 24); c.lineTo(0, 0); c.lineTo(8, 24); c.moveTo(0, 2); c.lineTo(0, -22); c.moveTo(-16, -34); c.lineTo(0, -18); c.lineTo(16, -36); c.stroke(); c.beginPath(); c.arc(0, -31, 6, 0, 7); c.fill(); c.restore(); }
  // the way they go: from the mountain, under the arch, to two pale stones by the sea, and a hand pressed down between them
  dots(c, 1, '#a5551c', 5.5); c.strokeStyle = red; c.lineWidth = 22; c.beginPath(); c.moveTo(650, 404); c.bezierCurveTo(644, 306, 742, 300, 740, 404); c.stroke(); c.strokeStyle = och; c.lineWidth = 6; c.beginPath(); c.moveTo(650, 402); c.bezierCurveTo(644, 306, 742, 300, 740, 402); c.stroke();
  for (const [x, h, l] of [[872, 62, -5], [926, 50, 6]]) { c.fillStyle = '#e6d3ad'; c.strokeStyle = dark; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 13, 398); c.quadraticCurveTo(x - 15 + l, 398 - h * .7, x + l - 3, 398 - h); c.quadraticCurveTo(x + 13 + l, 398 - h * .7, x + 14, 398); c.closePath(); c.fill(); c.stroke(); } c.strokeStyle = '#33495a'; c.lineWidth = 6; for (const y of [412, 426]) { c.beginPath(); for (let x = 800; x < 1010; x += 4) c.lineTo(x, y + 5 * Math.sin(x * .16 + y)); c.stroke(); }
  blown(900, 262, .86, 0, red, 1);
  // the sun
  c.strokeStyle = och; c.lineWidth = 6; c.beginPath(); c.arc(395, 84, 24, 0, 7); c.stroke(); c.beginPath(); c.arc(395, 84, 9, 0, 7); c.stroke(); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; c.beginPath(); c.moveTo(395 + Math.cos(a) * 34, 84 + Math.sin(a) * 34); c.lineTo(395 + Math.cos(a) * 45, 84 + Math.sin(a) * 45); c.stroke(); }
  // a goat, mostly horns
  c.save(); c.translate(690, 82); c.strokeStyle = c.fillStyle = dark; c.beginPath(); c.ellipse(0, 0, 34, 14, .05, 0, 7); c.fill(); c.lineWidth = 6; for (const x of [-24, -14, 16, 26]) { c.beginPath(); c.moveTo(x, 6); c.lineTo(x + 2, 34); c.stroke(); } c.lineWidth = 12; c.beginPath(); c.moveTo(28, -4); c.lineTo(46, -20); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(46, -24); c.bezierCurveTo(40, -62, 4, -58, -4, -30); c.moveTo(42, -24); c.bezierCurveTo(30, -50, 8, -46, 4, -26); c.stroke(); c.restore();
  blown(60, 128, .9, -.25, red, 1); blown(148, 74, .84, .1, och, -1); blown(566, 62, .78, .05, red, 1);
  // time has been at it
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { c.globalAlpha = rnd() * .5; c.beginPath(); c.arc(rnd() * W, rnd() * H, rnd() * rnd() * 5, 0, 7); c.fill(); } for (let i = 0; i < 16; i++) { c.globalAlpha = .35; c.lineWidth = 1 + rnd() * 3; let x = rnd() * W, y = rnd() * H; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) c.lineTo(x += rr(-22, 22), y += rr(4, 34)); c.stroke(); }
  const t = new THREE.CanvasTexture(cv), old = document.createElement('canvas'); old.width = W; old.height = H; old.getContext('2d').drawImage(cv, 0, 0); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  /** a: how much of the missing horse has been drawn, b: how far along the way the light has come */
  t.show = (a, b) => { c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, H); c.drawImage(old, 0, 0); if (a > 0) { c.save(); c.beginPath(); c.rect(GAP[0] - GAP[2] * 1.8, 0, GAP[2] * 3.5 * a, H); c.clip(); horse(...GAP, '#120d0b', 1); c.restore(); } if (b > 0) dots(c, b, '#ffd98c', 8); t.needsUpdate = true; }; return t;
}
/** where the horse is missing: x, y and size in the picture */
const GAP = [556, 262, 58], WAY = [[288, 380], [352, 396], [440, 404], [530, 402], [610, 396], [695, 386], [776, 394], [838, 392], [898, 376]];
/** the dotted way along the foot of the picture, the first k of it */
function dots(c, k, col, r) { c.fillStyle = col; const n = 44; for (let i = 0; i < n * k; i++) { const u = i / (n - 1) * (WAY.length - 1), j = Math.min(WAY.length - 2, Math.floor(u)), f = u - j, x = lerp(WAY[j][0], WAY[j + 1][0], f), y = lerp(WAY[j][1], WAY[j + 1][1], f) + (i % 2 ? 4 : -4); c.beginPath(); c.ellipse(x, y, r, r * .62, .1, 0, 7); c.fill(); } }

// ---- materials ---------------------------------------------------------------------------
const LOCAL = `vec3 cp=1./${SC.toFixed(4)}*vec3((vR.x-(${CAVE.x.toFixed(4)}))*${SA.toFixed(5)}-(vR.z-(${CAVE.z.toFixed(4)}))*${CA.toFixed(5)},vR.y-(${CAVE.y.toFixed(4)}),(vR.x-(${CAVE.x.toFixed(4)}))*${CA.toFixed(5)}+(vR.z-(${CAVE.z.toFixed(4)}))*${SA.toFixed(5)});`;
/** the bluff: the island's banded sandstone, plus blown sand at the foot, soot, damp, and the paintings */
function stone(tex) {
  const m = strata(), base = m.onBeforeCompile; m.side = THREE.FrontSide; m.shadowSide = THREE.DoubleSide; m.defines = { ...m.defines, CAVE_ROCK: '' }; m.onBeforeCompile = (s, r) => { base.call(m, s, r); s.uniforms.uPaint = { value: tex }; s.uniforms.uWet = sky.uWet; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cv;varying vec2 vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=cv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vC;uniform sampler2D uPaint;uniform float uWet;').replace('diffuseColor.rgb=c;}', `
        ${LOCAL}float ins=vC.y;c*=mix(1.06,1.12,ins);{float L=dot(c,vec3(.3,.6,.1));c=mix(c,mix(vec3(L),c,.74)*vec3(.80,.80,.86),ins);}
        {float hl=abs(fract(cp.y*1.35+w*.8+g*.55)-.5),ck=abs(nq(vec3(q.x*.9+3.,q.y*.22,q.z*.9))*2.-1.),nr=1.-smoothstep(10.,34.,length(vViewPosition));c*=1.-nr*.24*smoothstep(.06,.0,hl)*smoothstep(.35,.65,f)*smoothstep(.35,.6,nq(q*.7+4.))-nr*.26*smoothstep(.045,.0,ck)*smoothstep(.45,.7,nq(q*.8+9.));c*=1.+nr*.22*(nq(q*31.)-.5);}
        // paint: seen flat from the middle of the room and laid on the wall
        vec2 pd=cp.xz-vec2(${WALL[0].toFixed(3)},${WALL[1].toFixed(3)});float ahead=dot(pd,vec2(${WALL[2].toFixed(3)},${WALL[3].toFixed(3)}));vec2 pu=vec2(dot(pd,vec2(${(-WALL[3]).toFixed(3)},${WALL[2].toFixed(3)}))/${PIC[0].toFixed(3)}+.5,(cp.y-${PIC[1].toFixed(3)})/${PIC[2].toFixed(3)});
        if(ins>.5&&ahead>1.5&&pu.x>0.&&pu.x<1.&&pu.y>0.&&pu.y<1.){vec4 pt=texture2D(uPaint,pu);float gr=smoothstep(.20,.62,f*.55+g*.5)*(.55+.45*smoothstep(.30,.62,nq(q*1.1+6.)))*(.7+.3*smoothstep(.3,.6,nq(q*24.))),ed=smoothstep(0.,.16,pu.x)*smoothstep(1.,.84,pu.x)*smoothstep(0.,.2,pu.y)*smoothstep(1.,.8,pu.y);c=mix(c,vec3(.60,.47,.35)*(.72+.30*g+.22*f),ed*smoothstep(.15,.55,ed+g*.4)*.72);c=mix(c,pt.rgb*(.8+.45*f),pt.a*gr*.92);}
        c*=1.-.75*ins*smoothstep(2.6,.4,length(cp.xz-vec2(${RING[0].toFixed(2)},${RING[1].toFixed(2)})))*smoothstep(3.0,4.6,cp.y)*(.7+.5*g); // soot over the old fire
        c=mix(c,vec3(.56,.42,.28)*(.82+.32*f)*mix(1.,.72,ins),smoothstep(.55,.02,cp.y+(g-.5)*.5)*smoothstep(.15,.7,vRn.y+.25)*.9); // sand drifted against the foot
        c*=1.-.35*uWet*(1.-ins);diffuseColor.rgb=c;}`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        {float a=mix(.35+.65*vC.x,vC.x*1.15+.26,vC.y);reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*a;reflectedLight.indirectSpecular*=a*a;}`); }; m.customProgramCacheKey = () => 'cave'; return m;
}
/** the floor: pale sand, trodden in the middle, damp at the back, old ash */
function sandMat() {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vQ;float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
      vec4 stoneAt(vec2 p,float k){vec2 g=floor(p*k),f=fract(p*k)-.5;float r=h2(g+3.7);vec2 o=(vec2(h2(g),h2(g+9.1))-.5)*.5;float s=.10+.22*fract(r*7.3),l=length((f-o)*vec2(1.,.75+.5*r));return vec4(step(.86,r)*smoothstep(s,s*.8,l),(f-o)/s,r);}
      float duneH(vec2 p){return n2(p*1.1)*.55+n2(p*3.3)*.22+.05*sin(p.y*9.+n2(p*1.7)*5.)*smoothstep(.35,.7,n2(p*.5+4.));}`).replace('#include <color_fragment>', `
      vec2 q=vQ;float a=n2(q*.8),b=n2(q*3.7),gr=n2(q*41.),fi=n2(q*97.);vec3 c=mix(vec3(.50,.36,.235),vec3(.70,.535,.365),a*.55+b*.35)*(.80+.24*gr+.16*fi);c=mix(c,vec3(.40,.215,.13)*(.8+.4*gr),smoothstep(.55,.82,n2(q*1.7+20.))*.45);
      vec4 s1=stoneAt(q,2.6),s2=stoneAt(q+5.,6.5);float st=max(s1.x,s2.x);c=mix(c,mix(vec3(.42,.24,.15),vec3(.62,.46,.33),fract((s1.x>0.?s1.w:s2.w)*13.))*(.7+.35*gr),st);
      float worn=smoothstep(2.6,.6,abs(q.x-.3*sin(q.y*.5)))*smoothstep(-6.,0.,q.y);c*=1.-.10*worn;c*=1.-.34*smoothstep(-2.5,-6.5,q.y+a*1.5);
      float ash=length(q-vec2(${RING[0].toFixed(2)},${RING[1].toFixed(2)}))+(b-.5)*.35;c=mix(c,vec3(.115,.10,.095)*(.6+.8*gr),smoothstep(.95,.30,ash));c=mix(c,vec3(.44,.42,.40)*(.7+.5*gr),smoothstep(.36,.10,ash)*.55);
      float out_=max(abs(q.x)-2.2-(b-.5)*1.4-.18*max(q.y-7.,0.),(q.y-10.6)*.9+(a-.5)*3.);diffuseColor=vec4(c,q.y<6.?1.:smoothstep(1.4,-.4,out_)*.94);`).replace('#include <normal_fragment_maps>', `{float e=.03,d=length(vViewPosition),k=1.-smoothstep(9.,26.,d);float h=duneH(q);vec2 g=vec2(duneH(q+vec2(e,0.)),duneH(q+vec2(0.,e)))-h;g=g/e*.26+(vec2(n2(q*41.+vec2(.5,0.)),n2(q*41.+vec2(0.,.5)))-gr)*.5*k;g+=(s1.x*s1.yz+s2.x*s2.yz)*.5*k;vec3 l=normalize(vec3(-g.x,1.,-g.y));normal=normalize((viewMatrix*vec4(l.x*${SA.toFixed(5)}+l.z*${CA.toFixed(5)},l.y,-l.x*${CA.toFixed(5)}+l.z*${SA.toFixed(5)},0.)).xyz);}`); }; m.customProgramCacheKey = () => 'cavesand'; return m;
}
/** what grows here: colour per point, and for the mushrooms a light of their own */
function plantMat() { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uNight = sky.uNight; s.uniforms.uTime = sky.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 lit;varying vec2 vG;uniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=lit;transformed.xz+=vec2(sin(uTime*1.3+position.x*2.),cos(uTime*1.1+position.z*2.))*max(lit.y,0.)*.05;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;uniform float uNight,uTime;').replace('#include <opaque_fragment>', 'outgoingLight+=vColor*vec3(.12,1.35,.95)*vG.x*(.28+1.25*uNight)*(.88+.12*sin(uTime*1.1+vG.x*9.));\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'caveplant'; return m; }
/** one bat, wings along x; `wing` runs from 0 at the shoulder to 1 at the tip */
function batGeo() {
  const P = [], C = [], W = [], I = [], tri = (l, col, w) => { const o = P.length / 3; l.forEach((q, i) => { P.push(...q); C.push(...col); W.push(w[i]); }); for (let i = 1; i < l.length - 1; i++) I.push(o, o + i, o + i + 1); }, fur = [.055, .038, .030], skin_ = [.035, .022, .019], S = 7, R = [[-.10, .008, 0], [-.06, .026, 0], [0, .034, .004], [.05, .028, .008], [.08, .026, .014], [.105, .018, .012], [.12, .006, .008]];
  for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < S; i++) { const p = (q, i) => { const a = i / S * 6.283; return [Math.cos(a) * q[1], q[2] + Math.sin(a) * q[1] * .9, q[0]]; }; tri([p(R[k], i), p(R[k], i + 1), p(R[k + 1], i + 1), p(R[k + 1], i)], fur, [0, 0, 0, 0]); }
  for (const s of [-1, 1]) { tri([[s * .008, .032, .085], [s * .026, .030, .080], [s * .022, .066, .082]], fur, [0, 0, 0]); const L = [[.02, .075], [.12, .115], [.20, .085], [.30, .040], [.37, -.03]], T = [[.02, -.07], [.09, -.035], [.15, -.075], [.24, -.045], [.37, -.035]]; for (let i = 0; i < 4; i++) tri([[s * L[i][0], .012, L[i][1]], [s * L[i + 1][0], .012, L[i + 1][1]], [s * T[i + 1][0], .010, T[i + 1][1]], [s * T[i][0], .010, T[i][1]]], skin_, [i / 4, (i + 1) / 4, (i + 1) / 4, i / 4]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('wing', new THREE.Float32BufferAttribute(W, 1)); g.setIndex(I); g.computeVertexNormals(); return g;
}

// ---- what grows ----------------------------------------------------------------------------
function plants() {
  const P = [], C = [], L = [], I = [], push = (p, c, g = 0, w = 0) => { P.push(p.x, p.y, p.z); C.push(...c); L.push(g, w); return P.length / 3 - 1; }, mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
  const tube = (pts, r0, r1, col, seg = 5, sway = 0) => { const c = new THREE.CatmullRomCurve3(pts), n = Math.max(2, Math.round(pts.length * 1.4) - 1), T = new V(), X = new V(), Y = new V(); let last = -1; for (let k = 0; k <= n; k++) { const t = k / n, p = c.getPoint(t), r = lerp(r0, r1, t ** .8) * (1 + .15 * Math.sin(k * 5 + pts[0].x * 9)); T.copy(c.getTangent(t)); X.set(Math.abs(T.y) > .8 ? 1 : 0, Math.abs(T.y) > .8 ? 0 : 1, .1).cross(T).normalize(); Y.crossVectors(T, X); const o = P.length / 3; for (let i = 0; i < seg; i++) { const a = i / seg * 6.283; push(p.clone().addScaledVector(X, Math.cos(a) * r).addScaledVector(Y, Math.sin(a) * r), mix(col, col.map(q => q * .55), .5 + .5 * Math.sin(a * 2 + k)), 0, sway * t * t); } if (last >= 0) for (let i = 0; i < seg; i++) { const a = last + i, b = last + (i + 1) % seg, d = o + i, e = o + (i + 1) % seg; I.push(a, b, d, b, e, d); } last = o; } };
  // roots over the mouth: long at the sides, short where a hat has to pass
  for (let i = 0; i < 30; i++) { const x = (i / 29 - .5) * 5.8 + rr(-.12, .12), z = 7.0 + rr(-.5, 1.3), top = roof(x, z, 1.8); if (!top || top > 5.5) continue; const l = Math.min(top - (Math.abs(x) < 1.5 ? 3.25 : 1.25), rr(.35, .8) + Math.max(0, Math.abs(x) - 1.3) * rr(.3, 1.1)); if (l < .16) continue; const pts = [v(x, top + .15, z)]; let X = x, Z = z; for (let k = 1; k <= 4; k++) { X += rr(-.08, .08); Z += rr(-.07, .07); pts.push(v(X, top - l * k / 4, Z)); } const c = mix([.30, .21, .13], [.44, .33, .21], rnd()); tube(pts, rr(.014, .028), .003, c, 3, .8); if (rnd() < .5) { const p = pts[2]; tube([p, v(p.x + rr(-.12, .12), p.y - l * .22, p.z + rr(-.1, .1)), v(p.x + rr(-.2, .2), p.y - l * .42, p.z + rr(-.12, .12))], .008, .002, c, 3, .9); } }
  // dry grass and sage wherever there is a flat ledge on top
  const down = (x, z) => { const t = feel(x, 12, z, 0, -1, 0, 12.5); return t < 12.4 ? 12 - t : 0; }, N = new V(); let tufts = 0, sages = 0; for (let i = 0; i < 700 && (tufts < 46 || sages < 8); i++) {
    const x = rr(-11, 11.5), z = rr(-12, 8.5), y = down(x, z); if (y < 1.9) continue; if (grad(near, x, y, z, .2, N).normalize().y < .82) continue;
    if (tufts < 46 && (rnd() < .7 || sages >= 8)) { tufts++; const h = rr(.30, .72), dry = rnd(), n = 11; for (let k = 0; k < n; k++) { const a = rnd() * 6.283, r = rnd() * .14, l = rr(.12, .42), X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, w = rr(.010, .022), hh = h * rr(.6, 1.1), c0 = [.24, .20, .09], c1 = mix([.62, .50, .26], [.38, .40, .17], dry), px = -Math.sin(a) * w, pz = Math.cos(a) * w, a0 = push(v(X - px, y - .06, Z - pz), c0), a1 = push(v(X + px, y - .06, Z + pz), c0), b0 = push(v(X + Math.cos(a) * l * .35 - px, y + hh * .62, Z + Math.sin(a) * l * .35 - pz), c1, 0, .5), b1 = push(v(X + Math.cos(a) * l * .35 + px, y + hh * .62, Z + Math.sin(a) * l * .35 + pz), c1, 0, .5), t = push(v(X + Math.cos(a) * l, y + hh, Z + Math.sin(a) * l), c1, 0, 1.2); I.push(a0, a1, b0, a1, b1, b0, b0, b1, t); } }
    else if (sages < 8) { sages++; const R = rr(.5, 1.0), c = mix([.28, .31, .20], [.36, .33, .16], rnd()); for (let k = 0; k < 5; k++) { const a = k * 1.26 + rnd(), l = R * rr(.6, .9); tube([v(x, y - .1, z), v(x + Math.cos(a) * l * .5, y + R * .45, z + Math.sin(a) * l * .5), v(x + Math.cos(a) * l * .8, y + R * rr(.7, 1), z + Math.sin(a) * l * .8)], .018, .005, [.27, .20, .14], 3); } for (let k = 0; k < 64; k++) { const h = rnd(), a = rnd() * 6.283, r = R * Math.sqrt(rnd()) * (1 - h * .45), p = v(x + Math.cos(a) * r, y + .06 + h * R * 1.15, z + Math.sin(a) * r), s = rr(.07, .13), d = v(rr(-1, 1), rr(.1, 1), rr(-1, 1)).normalize(), e = v(-d.z, rr(-.3, .3), d.x).normalize(), k0 = c.map(q => q * (.55 + .75 * h) * rr(.8, 1.2)), o = push(p, k0), a1 = push(p.clone().addScaledVector(d, s).addScaledVector(e, s * .34), k0), b1 = push(p.clone().addScaledVector(d, s).addScaledVector(e, -s * .34), k0), t = push(p.clone().addScaledVector(d, s * 1.9), k0); I.push(o, a1, b1, a1, t, b1); } } }
  // an old juniper that gave up some years ago, on the crest
  { let b = null; for (let i = 0; i < 90; i++) { const x = 4.6 + rr(-2.6, 2.6), z = -4.6 + rr(-2.6, 3), y = down(x, z); if (y > 7 && grad(near, x, y, z, .2, N).normalize().y > .8 && (!b || y > b.y)) b = v(x, y, z); } if (b) { const c = [.46, .39, .32], q = (...a) => b.clone().add(v(...a)); tube([q(0, -.5, 0), q(.12, .5, .05), q(-.12, 1.1, .12), q(.22, 1.7, .2), q(.75, 2.2, .15)], .17, .035, c, 7); tube([q(-.1, 1.0, .12), q(-.55, 1.35, .3), q(-.8, 1.9, .2), q(-1.25, 2.15, .35)], .085, .014, c, 5); tube([q(.16, 1.55, .18), q(.1, 2.2, -.15), q(.38, 2.75, -.3)], .06, .01, c, 5); tube([q(.45, 1.95, .2), q(1.0, 2.0, .5), q(1.5, 2.35, .55)], .045, .008, c, 4); tube([q(-.62, 1.5, .27), q(-.95, 1.45, -.1), q(-1.3, 1.65, -.25)], .035, .007, c, 4); tube([q(.05, .5, .04), q(.5, .75, -.25), q(.72, 1.15, -.4)], .05, .008, c, 4); } }
  // mushrooms that light the back of the cave
  const shroom = (x, y, z, h, s, tilt = 0) => { const o = v(x, y, z), st = [.62, .58, .47], cap = [.52, .80, .70]; tube([o, v(x + tilt * h * .5, y + h * .55, z), v(x + tilt * h * .7, y + h, z)], s * .26, s * .18, st, 4); const S = 8, K = 2, c = v(x + tilt * h * .7, y + h - s * .12, z), b = P.length / 3; push(c.clone().add(v(0, s * .72, 0)), cap, 1); for (let k = 1; k <= K; k++) for (let i = 0; i < S; i++) { const a = i / S * 6.283, t = k / K * 1.65; push(c.clone().add(v(Math.cos(a) * Math.sin(t) * s, Math.cos(t) * s * .72, Math.sin(a) * Math.sin(t) * s)), mix(cap, [.34, .62, .55], k / K), 1 - .35 * k / K); } for (let i = 0; i < S; i++) { I.push(b, b + 1 + (i + 1) % S, b + 1 + i); for (let k = 0; k < K - 1; k++) { const p = b + 1 + k * S + i, q = b + 1 + k * S + (i + 1) % S; I.push(p, q, p + S, q, q + S, p + S); } } };
  for (const [cx, cz, n] of [[3.1, -5.0, 11], [1.2, -6.4, 8], [4.1, -3.0, 6], [-3.6, -5.2, 5]]) for (let i = 0; i < n; i++) { let x = cx, z = cz, d = v(cx - .2, 0, cz + 1).normalize(); const a = rr(-.7, .7), dx = d.x * Math.cos(a) - d.z * Math.sin(a), dz = d.x * Math.sin(a) + d.z * Math.cos(a), t = Math.max(0, feel(cx * .5, .25, cz * .6, dx, 0, dz, 6) - rr(.05, .55)); x = cx * .5 + dx * t; z = cz * .6 + dz * t; shroom(x, -.01, z, rr(.06, .24), rr(.035, .095), rr(-.3, .3)); }
  // what is left of somebody's fire
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + .4; tube([v(RING[0] + Math.cos(a) * rr(.28, .42), .05, RING[1] + Math.sin(a) * rr(.28, .42)), v(RING[0] + Math.cos(a + 2.7) * .1, rr(.05, .13), RING[1] + Math.sin(a + 2.7) * .1)], .045, .02, [.055, .045, .042], 6); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('lit', new THREE.Float32BufferAttribute(L, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}

// ---- old saves -------------------------------------------------------------------------------
const ROOM = { fire: .9, post: .5, bed: 1.1, rail: 1.7, tent: 1.9, shelter: 1.9, jump: 1.9, pyre: 1.5 };
/** what she built before the cave was here is carried out in front of it; fence rails inside the rock go back into the bag */
export function makeRoom(store) {
  try {
    const s = JSON.parse(store.get('save', 'null')); if (!s) return; let n = 0, boards = 0; const all = s.builds || [], put = [], went = s.went; delete s.went;
    for (const b of all) { const x = toX(b[1], b[2]), z = toZ(b[1], b[2]), r = (ROOM[b[0]] ?? 1.2) / SC; if (hyp(x, z) > 18 || gap(x, z) > r * .62) continue; let best = null; for (let i = 0; i < 90 && !best; i++) { const X = (i % 2 ? 1 : -1) * (i % 9) * 1.1, Z = 13.5 + Math.floor(i / 9) * 1.6; if (gap(X, Z) > r + .3 && ![...all, ...put].some(q => q !== b && hyp(toX(q[1], q[2]) - X, toZ(q[1], q[2]) - Z) < r + (ROOM[q[0]] ?? 1.2))) best = [X, Z]; } if (!best) continue; b[1] = +outX(...best).toFixed(2); b[2] = +outZ(...best).toFixed(2); put.push(b); n++; }
    if (s.ranch?.seg) s.ranch.seg = s.ranch.seg.filter(q => { for (let t = 0; t <= 1; t += .25) { const X = lerp(q[0], q[2], t), Z = lerp(q[1], q[3], t), x = toX(X, Z), z = toZ(X, Z); if (hyp(x, z) < 18 && gap(x, z) < .1) { boards++; return false; } } return true; }); if (boards) { s.items ??= {}; s.items.boards = (s.items.boards || 0) + boards; }
    if (went && !n && !boards) { store.set('save', JSON.stringify(s)); makeRoom.said = 'I could have sworn the red hill was on the other side. My things are all here, though.'; }
    if (n || boards) { store.set('save', JSON.stringify(s)); makeRoom.said = (n ? `The rocks moved in. ${n > 1 ? 'Your things wait' : 'Your camp waits'} in front of the cave.` : 'The rocks have moved in.') + (boards ? ` ${boards} ${boards > 1 ? 'boards are' : 'board is'} back in your bag.` : ''); }
  } catch (e) { console.warn('cave: save left as it was', e); }
}

// ---- the cave ----------------------------------------------------------------------------------
/** three logs somebody split and never burned, and the kindling on top */
const oldWoodpile = () => mergeGeometries([[-.10, .055, .10, .060, .04, 3], [.045, .050, -.06, .054, -.10, 4], [-.02, .150, .02, .052, .16, 5]].map(([x, y, z, r, a, s]) => timber([v(-.36, 0, 0), v(-.1, .008, .012), v(.12, -.004, -.010), v(.35, .004, .006)], t => r * (1 - .08 * t), { seg: 9, rings: 8, seed: s, rough: .2 }).rotateY(a).translate(z * .3, y, x)).concat([[.10, .5], [-.16, -.35], [.02, .9]].map(([x, a], i) => timber([v(-.24, 0, 0), v(0, .012, .014), v(.22, 0, -.01)], t => .011 * (1 - .4 * t), { seg: 5, rings: 5, seed: 9 + i }).rotateY(a).translate(x, .212 - i * .004, .02 * i - .02))));
export class Cave {
  constructor(S) { // S: the landmarks
    const G = this.group = new THREE.Group(); G.position.set(CAVE.x, CAVE.y, CAVE.z); G.rotation.y = YAW; G.scale.setScalar(SC); S.group.add(G); this.yaw = YAW; this.k = 0; this.lift = 0; this.free_ = 9; this.drip = 4; this.mode = ''; this.bt = 0; this.dusk = null;
    const add = (g, m, cast) => { const o = new THREE.Mesh(g, m); o.castShadow = !!cast; o.receiveShadow = true; G.add(o); return o; }, tint = (g, vis, ins) => { const a = new Float32Array(g.attributes.position.count * 2); for (let i = 0; i < a.length; i += 2) { a[i] = vis; a[i + 1] = ins; } g.setAttribute('cv', new THREE.BufferAttribute(a, 2)); return g; };
    // the rock itself, with everything that is stone: boulders, dripstone, rubble along the walls, the fire ring
    const parts = [bake(skin(1, true))]; STONES.forEach(([x, z, sink, s], i) => parts.push(bake(boulder(x, s * .62 - sink, z, s, i + 1, s > 1 ? 3 : s > .5 ? 2 : 1), 0, 8))); this.tips = [];
    for (const [x, z, r, l] of [[1.6, -4.9, .17, 1.15], [2.35, -4.2, .12, .75], [2.6, -5.0, .20, 1.45], [.7, -5.5, .11, .6], [3.3, -3.6, .10, .55], [-.3, -5.7, .13, .8], [-2.7, -4.6, .12, .65], [3.4, -1.2, .09, .5], [1.9, -5.6, .10, .9], [-3.4, -1.0, .10, .45]]) { const y = roof(x, z); if (!y || y > 7) continue; parts.push(tint(drip(x, y, z, r, l), .05, 1)); this.tips.push([x, y - l + .2, z]); if (l > 1.1) parts.push(tint(drip(x, 0, z, r * 1.25, l * .42, true), .08, 1)); }
    for (let i = 0; i < 18; i++) { const a = i * 2.4 + rnd(), t = feel(0, .3, -1, Math.sin(a), 0, Math.cos(a), 8) - rr(-.05, .45), x = Math.sin(a) * t, z = -1 + Math.cos(a) * t; if (z > 5.5 || Math.abs(x) < 1.6 && z > 2 || hyp(x - RING[0], z - RING[1]) < .9) continue; const s = rr(.07, .26); parts.push(tint(boulder(x, s * .35, z, s, i + 20, 1), .12, 1)); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + rr(-.1, .1); if (i === 6) continue; parts.push(tint(boulder(RING[0] + Math.cos(a) * .56, .05, RING[1] + Math.sin(a) * .56, rr(.12, .17), i + 50, 1), .12, 1)); }
    const mat = stone(this.art = paintings()), R = this.rock = add(mergeGeometries(parts), mat, true), far = this.far = add(bake(skin(2, false), undefined, 8), mat, false); far.visible = false;
    const sand = this.sand = add(new THREE.PlaneGeometry(12, 23).rotateX(-Math.PI / 2).translate(0, .010, 2.6), sandMat()); sand.renderOrder = -.5; const pl = this.plants = add(plants(), plantMat(), true);
    this.old = add(oldWoodpile(), driftwood()); this.old.position.set(LOGS[0], .01, LOGS[1]); this.old.rotation.y = .5; this.old.visible = false;
    // bats, all in one go
    this.wings = new THREE.InstancedBufferAttribute(new Float32Array(28 * 2), 2); const bg = batGeo(); bg.setAttribute('fly', this.wings); const bm = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .7 }); bm.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float wing;attribute vec2 fly;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{float f=sin(fly.x),o=1.-fly.y,x=abs(position.x),b=max(0.,x-.17);transformed.y+=(min(x,.17)*f*.85+b*(f*.9+.35*cos(fly.x)))*o;transformed.x*=mix(1.-.14*abs(f),.20,fly.y);transformed.z+=fly.y*(wing*.10-.02);transformed.y-=fly.y*wing*.045;}'); }; bm.customProgramCacheKey = () => 'bat';
    const B = this.bats = new THREE.InstancedMesh(bg, bm, 28); B.frustumCulled = false; B.visible = false; G.add(B); this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ'; this.bat = Array.from({ length: 28 }, (_, i) => ({ p: v(0, 0, 0), q: v(0, 0, 0), s: rnd(), ph: rnd() * 6, yaw: 0, w: i * .32 + rnd() * .5, r: rnd() })); this.hang = []; for (let i = 0; i < 60 && this.hang.length < 7; i++) { const x = rr(-2.6, 3), z = rr(-6, -3.2), y = roof(x, z); if (y > 3.4 && y < 6 && !this.hang.some(q => hyp(q.x - x, q.z - z) < .3)) this.hang.push(v(x, y - .10, z)); }
    addLOD({ x: CAVE.x, z: CAVE.z, r: 0, near: [R, sand, pl], far: [far], d: 135 });
    // nothing else grows or lies in the way, and the walls are lined with stones nobody walks through
    reserve(CAVE.x, CAVE.z, 12.5 * SC); reserve(outX(0, 11), outZ(0, 11), 8); reserve(outX(0, 17), outZ(0, 17), 5); for (const [x, z, r] of [[0, -1.4, 6.9], [0, 4.5, 4.2], [0, 8, 3.0]]) floor(outX(x, z), outZ(x, z), r * SC); addShade(CAVE.x, CAVE.z, 15 * SC, .55); this.line(S.solids); S.spot('cave', outX(0, 5.5), outZ(0, 5.5), 16);
    G.updateMatrixWorld(true); this.inv = G.matrixWorld.clone().invert();
  }
  at(x, z) { return [outX(x, z), outZ(x, z)]; }
  /** the edge of the painted wall, at the height of a hand: the spot, the way it faces, and the stone round it */
  wallHit(side = HAND, up = 1.34 / SC) {
    const d = v(WALL[2], 0, WALL[3]).normalize(), o = v(WALL[0] - d.z * side, up, WALL[1] + d.x * side), M = this.group.matrixWorld, R = new THREE.Raycaster(o.clone().applyMatrix4(M), d.clone().transformDirection(M), .1, 12), was = this.rock.visible; this.rock.visible = true; const h = R.intersectObject(this.rock, false)[0]; this.rock.visible = was; if (!h) return null;
    const n = h.face.normal.clone().transformDirection(this.rock.matrixWorld).setY(0).normalize(); return { p: h.point, n, mesh: this.rock };
  }
  /** a spot of the painting on the rock itself */
  onWall(x, y) { return this.wallHit((x / 1024 - .5) * PIC[0], PIC[1] + (1 - y / 448) * PIC[2]); }
  /** the old fire ring: somebody cooked here, so can she */
  get ring() { return this.at(RING[0], RING[1]); }
  /** what lies about beside it: loose stones, and the wood that was never burned */
  get loose() { return [[-1.18, -2.62, 1.15], [-1.32, -3.42, 1.3], [-1.92, -2.02, 1.05], [-.98, -3.02, .95], [-2.72, -1.95, 1.2]].map(([x, z, s]) => [...this.at(x, z), s]); }
  get logs() { return this.at(...LOGS); }
  get gap() { return GAP; } get way() { return WAY; }
  get wallSpot() { if (this.ws === undefined) { const h = this.wallHit(); this.ws = h ? [h.p.x + h.n.x * .75, h.p.z + h.n.z * .75, h] : null; } return this.ws; }
  /** circles along every wall, inside and out: small ones, so the mouth stays open and the corners stay round */
  line(solids) {
    const edge = [], put = []; wide(); for (let k = 0; k < PN; k++) for (let i = 0; i < PN; i++) { const g = plan[k * PN + i]; if (g < 0 && g > -PD * .8) edge.push([P0 + i * PD, P0 + k * PD, 0]); }
    for (const e of edge) { if (e[2]) continue; let b = null, bn = 0; for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) { const x = e[0] + a * .25, z = e[1] + c * .25, r = Math.min(1.0, -gap(x, z) + .06); if (r < .16 || hyp(x - e[0], z - e[1]) > r + .12) continue; let n = 0; for (const q of edge) if (!q[2] && hyp(q[0] - x, q[1] - z) < r + .12) n++; if (n > bn) { bn = n; b = [x, z, r]; } } if (!b) b = [e[0], e[1], .2]; for (const q of edge) if (hyp(q[0] - b[0], q[1] - b[1]) < b[2] + .12) q[2] = 1; put.push(b); }
    for (const [x, z, r] of put) solids.push({ x: outX(x, z), z: outZ(x, z), r: r * SC, h: 5, cave: 1 });
  }
  /** under the roof? x and z in the world */
  inside(x, z) { const X = toX(x, z), Z = toZ(x, z); return Math.abs(X) < 7 && Z > -9 && Z < 7.6 && inHollow(X, Z) < 0; }
  /** 0 outside, 1 well inside */
  depth(x, z) { return this.inside(x, z) ? ss(8, 4.5, toZ(x, z)) : 0; }
  /** metres from a point in the world to the nearest stone of the cave, below zero inside it */
  stone(p) { return near(toX(p.x, p.z), (p.y - CAVE.y) / SC, toZ(p.x, p.z)) * SC; }
  /** push an animal (or a rider) out of the stone, by the shortest way */
  keep(p, r) { const x = toX(p.x, p.z), z = toZ(p.x, p.z); if (Math.abs(x) > 15 || Math.abs(z) > 15) return false; const q = free(x, z, r / SC); if (!q) return false; p.x = outX(...q); p.z = outZ(...q); return true; }
  /** the camera never leaves the room it is in and never sits in stone: shorten the line to it, and where that gets too close, look down from higher up */
  clampCam(aim, pos, dt, want) {
    const ax = toX(aim.x, aim.z), az = toZ(aim.x, aim.z); if (hyp(ax, az) > 34) { this.lift = 0; this.free_ = 99; return; } const ay = (aim.y - CAVE.y) / SC, L0 = pos.distanceTo(aim) / SC; want /= SC; if (L0 < .01) return; const bx = toX(pos.x, pos.z) - ax, bz = toZ(pos.x, pos.z) - az, flat = hyp(bx, bz) || 1e-4, ux = bx / flat, uz = bz / flat, el = Math.atan2((pos.y - aim.y) / SC, flat), r = clamp(near(ax, ay, az) * .8, .12, .34), roofed = this.inside(aim.x, aim.z);
    const go = e => { const c = Math.cos(e), s = Math.sin(e); let t = feel(ax, ay, az, ux * c, s, uz * c, L0, r); if (roofed && s > .01) { const cap = (4.7 - ay) / s; if (t > cap && toZ(aim.x, aim.z) + uz * c * cap < 7.5) t = Math.max(.4, cap); } return t; };
    let goal = 0; const min = Math.min(want, L0); if (go(el) < min) { let b = go(el); for (let i = 1; i <= 7; i++) { const e = Math.min(1.35, el + i * .17), t = go(e); if (t > b + .12) { b = t; goal = e - el; } if (t >= min) break; } } this.lift = damp(this.lift, goal, goal > this.lift ? 7 : 2.2, dt); if (this.lift < .004) this.lift = 0;
    const e = Math.min(1.4, el + this.lift), t = go(e); this.free_ = t < this.free_ ? t : Math.min(t, damp(this.free_, t, 2.6, dt)); const T = Math.min(t, this.free_), c = Math.cos(e); if (T > L0 - .01 && !this.lift) return; const X = ax + ux * c * T, Z = az + uz * c * T; pos.set(outX(X, Z), aim.y + Math.sin(e) * T * SC, outZ(X, Z));
  }
  /** the bluff from above: how high the stone reaches over every spot of the floor, from the samples of the field. What is lower than that stays dry */
  get lid() { return this.lid_ ??= (() => { const f = F(), D = new Uint8Array(NX * NZ); for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { let j = NY - 1; while (j > 0 && f[(k * NY + j) * NX + i] >= 0) j--; D[k * NX + i] = clamp((Y0 + j * DY) / LID, 0, 1) * 255; } const t = new THREE.DataTexture(D, NX, NZ, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })(); }
  /** does the rock keep the rain off this spot of the world (y: metres over the floor)? */
  dryAt(x, z, y = .1) { let a = (toX(x, z) - X0) / DX, c = (toZ(x, z) - Z0) / DX; if (a < 0 || c < 0 || a >= NX - 1 || c >= NZ - 1) return false; const D = this.lid.image.data, i = a | 0, k = c | 0, o = k * NX + i; a -= i; c -= k; return ((D[o] * (1 - a) + D[o + 1] * a) * (1 - c) + (D[o + NX] * (1 - a) + D[o + NX + 1] * a) * c) / 255 * LID > y / SC + .25; }
  /** no rain under the roof: neither the falling streaks nor the veils of the far rain, and nothing falls between the camera and her while she stands under the rock */
dry(weather) {
    const f = n => n.toFixed(5), U = { uLid: { value: this.lid }, uHer: this.her = { value: new THREE.Vector4(0, 0, 0, 0) }, uNear: this.near_ = { value: 0 } }, GL = `uniform sampler2D uLid;uniform vec4 uHer;uniform float uNear;
      float lidOver(vec3 w){vec3 c=(w-vec3(${f(CAVE.x)},${f(CAVE.y)},${f(CAVE.z)}))/${f(SC)};vec2 q=(vec2(c.x*${f(SA)}-c.z*${f(CA)},c.x*${f(CA)}+c.z*${f(SA)})-vec2(${f(X0)},${f(Z0)}))/${f(DX)};if(q.x<0.||q.y<0.||q.x>${f(NX - 1)}||q.y>${f(NZ - 1)})return 0.;return smoothstep(0.,.35,texture2D(uLid,(q+.5)/vec2(${f(NX)},${f(NZ)})).r*${f(LID)}-c.y-.1);}\n`, P = weather.pour;
    const d = P.drops.material, w = P.veil.material; for (const m of [d, w]) { Object.assign(m.uniforms, U); m.needsUpdate = true; }
    d.vertexShader = GL + d.vertexShader.replace('gl_Position', `if(uNear>.5){vA*=1.-lidOver(w);if(uHer.w>.01){vec3 h=uHer.xyz-cameraPosition,o=w-cameraPosition;float u=dot(o,h)/dot(h,h);vA*=1.-uHer.w*step(0.,u)*(1.-smoothstep(1.,1.15,u))*(1.-smoothstep(2.4,4.2,length(o-h*u)/max(u,.25)));}}gl_Position`);
    w.vertexShader = 'varying vec3 vW_;' + w.vertexShader.replace('gl_Position', 'vW_=position+cameraPosition;gl_Position'); w.fragmentShader = GL + 'varying vec3 vW_;' + w.fragmentShader.replace('gl_FragColor=', 'if(uNear>.5)k*=1.-lidOver(vW_);gl_FragColor=');
  }
  update(dt, t, g) { // g: { me, speed, cam, weather, sound, fx, playing, goats, herd, toast }
    const d = hyp(g.me.x - CAVE.x, g.me.z - CAVE.z), W = g.weather, S = g.sound; if (!this.wx) { this.wx = 1; this.dry(W); } { const on = d < 90 ? 1 : 0, dry = on && this.dryAt(g.me.x, g.me.z), h = this.her.value; this.near_.value = on; if (on) h.set(g.me.x, g.me.y + 1.1, g.me.z, damp(h.w, dry ? 1 : 0, 4, dt)); this.damp = clamp((this.damp ?? 1) + (dry ? -dt / 50 : dt / 8), 0, 1); } /* damp: what she brought in with her, and how it dries */ if (makeRoom.said && g.playing && (this.say = (this.say ?? 7) - dt) < 0) { g.toast(makeRoom.said, 5200); makeRoom.said = ''; }
    for (const a of g.goats) if (Math.abs(a.pos.x - CAVE.x) < 15 * SC && Math.abs(a.pos.z - CAVE.z) < 15 * SC && !a.dead && this.keep(a.pos, .32)) { a.goal = null; a.wait = Math.max(a.wait, .6); } for (const h of g.herd) if (Math.abs(h.pos.x - CAVE.x) < 15 * SC && Math.abs(h.pos.z - CAVE.z) < 15 * SC && gap(toX(h.pos.x, h.pos.z), toZ(h.pos.x, h.pos.z)) < -.1) { this.keep(h.pos, .6); h.goal = null; } if (d < 15 * SC && gap(toX(g.me.x, g.me.z), toZ(g.me.x, g.me.z)) < -.1) this.keep(g.me, .4);
    this.old.visible = d < 45 && !g.took; this.k = damp(this.k, this.depth(g.me.x, g.me.z), 3, dt); S.cave_?.(this.k); if (this.k > .4 && (this.drip -= dt) < 0) { this.drip = 2.5 + Math.random() * 7; const q = this.tips[(Math.random() * this.tips.length) | 0]; if (q) { const x = outX(q[0], q[2]), z = outZ(q[0], q[2]); g.fx.emit(x, CAVE.y + q[1] * SC, z, 0, 0, 0, .012, Math.sqrt(q[1] * SC / 4.9), [.75, .85, .9], .9, 9.8); setTimeout(() => S.drip_?.(this.k), Math.sqrt(q[1] * SC / 4.9) * 1000); } }
    W.renderer.toneMappingExposure *= 1 + this.k * lerp(.55, .22, W.night); // eyes get used to the dark
    this.fly(dt, t, g, d);
  }
  /** at dusk they pour out of the mouth; by day a few hang at the back, until somebody gallops in */
  fly(dt, t, g, d) {
    const W = g.weather, B = this.bats, S = g.sound, dark = W.night > .10 && W.tod > .5; if (this.dusk === null) this.dusk = dark; if (dark && !this.dusk && d < 150 && W.rain < .6) { this.mode = 'out'; this.bt = 0; } this.dusk = dark; const home = !dark && W.night < .5; if (!this.mode && home && d < 24) { this.mode = 'hang'; this.bt = 0; } if (this.mode === 'hang' && (!home || d > 30)) this.mode = '';
    if (this.mode === 'hang' && this.inside(g.me.x, g.me.z) && g.speed > 4.4) { this.mode = 'wake'; this.bt = 0; S.tone(5400, 6900, .05, .012); S.burst(1500, .5, .10, 'bandpass', .8, 700); } B.visible = !!this.mode; if (!this.mode) return; this.bt += dt; const T = this.bt, o = this.o, n = B.count = this.mode === 'out' ? 28 : this.hang.length; let live = 0;
    for (let i = 0; i < n; i++) { const b = this.bat[i]; b.ph += dt * (13 + b.s * 5); let fold = 0, roll = 0, pitch = 0; b.q.copy(b.p);
      if (this.mode === 'out') { const u = (T - b.w) / (5.2 + b.s * 1.6); if (u < 0 || u > 1) { o.position.set(0, -50, 0); o.scale.setScalar(0); o.updateMatrix(); B.setMatrixAt(i, o.matrix); if (u < 0) live = 1; continue; } live = 1; const side = (b.r - .5) * 2, a = ss(0, .30, u), c = ss(.22, 1, u); b.p.set(lerp(side * 2.2, side * 1.2, a) + c * c * side * 15 + Math.sin(T * 5 + b.s * 40) * .22, lerp(3.4 + b.s * .8, 2.3 + b.s * .8, a) + 15 * c ** 1.5 + Math.sin(T * 7 + b.s * 60) * .20, lerp(-4 + b.s * 2, 7.8, a) + c * 27 + Math.sin(T * 4 + b.r * 50) * .2); }
      else { const h = this.hang[i], k = this.mode === 'wake' ? ss(b.s * .5, b.s * .5 + .6, T) * ss(8.5 + b.s * 1.5, 7.2 + b.s, T) : 0, a = T * (1.9 + b.s * .8) * (b.r < .5 ? 1 : -1) + b.s * 6.28; fold = 1 - ss(0, .15, k); b.p.set(lerp(h.x, Math.cos(a) * (1.6 + b.r * .9), k), lerp(h.y, 3.5 + Math.sin(T * 3 + b.s * 20) * .45, k), lerp(h.z, -1.8 + Math.sin(a) * (2 + b.r), k)); }
      const vx = b.p.x - b.q.x, vy = b.p.y - b.q.y, vz = b.p.z - b.q.z, sp = hyp(vx, vz); if (fold < .5 && sp > 1e-4) { const y = Math.atan2(vx, vz), e = Math.atan2(Math.sin(y - b.yaw), Math.cos(y - b.yaw)); b.yaw += e * Math.min(1, dt * 9); roll = clamp(-e * 1.6, -.9, .9); pitch = -Math.atan2(vy, sp) * .7; } o.position.copy(b.p); o.rotation.set(fold > .5 ? 1.45 + .05 * Math.sin(t * .7 + b.s * 9) : pitch, fold > .5 ? b.s * 6 : b.yaw, roll); o.scale.setScalar(.95 + b.s * .35); o.updateMatrix(); B.setMatrixAt(i, o.matrix); this.wings.setXY(i, b.ph, fold); }
    B.instanceMatrix.needsUpdate = this.wings.needsUpdate = true; if (this.mode === 'out' && !live) this.mode = ''; if (this.mode === 'wake' && T > 10.5) { this.mode = 'hang'; this.bt = 0; } const loud = this.mode === 'out' ? ss(60, 6, d) : this.mode === 'wake' ? 1 : 0; if (loud > .02 && Math.random() < dt * 11) S.burst(900 + Math.random() * 900, .07, .05 * loud, 'bandpass', 1.2, 500); if (loud > .02 && Math.random() < dt * 5) { const f = 5200 + Math.random() * 1700; S.tone(f, f * 1.18, .04, .007 * loud); }
  }
}
