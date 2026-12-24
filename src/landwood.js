// Wood that has been lying about: logs the sea has carried and bleached, branches, rotten trunks in the jungle, and the root plate of a palm the storm pushed over.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from '../lib/utils/BufferGeometryUtils.js';
import { noise, fbm, smooth as ss } from './island.js';
import { dice } from './rock.js';
import { matter } from './matter.js';
import { grain } from './wreckage.js';
const V = THREE.Vector3, { sin, cos, abs, max, min, PI, hypot } = Math;
/** anything small can shrink away before it is left out, and makes room for what she builds */
export function fade(m, see, clear) {
  const f = m.onBeforeCompile, k = m.customProgramCacheKey(), u = { value: see }; m.onBeforeCompile = (s, r) => { f.call(m, s, r); s.uniforms.uSee = u; if (clear) s.uniforms.uClear = clear;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uSee;${clear ? '\n#ifndef CLEAR_\n#define CLEAR_\nuniform vec3 uClear[8];\n#endif' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
{vec2 o_=(modelMatrix*instanceMatrix)[3].xz;float s_=1.-smoothstep(uSee*.80,uSee,distance(o_,cameraPosition.xz));${clear ? 'for(int i=0;i<8;i++)s_*=smoothstep(uClear[i].z*.85,uClear[i].z+.2,distance(o_,uClear[i].xy));' : ''}transformed*=s_;}
#endif`); }; m.customProgramCacheKey = () => k + 'fade' + (clear ? 1 : 0); return m;
}
/** a crooked round timber along `pts`. r(t): how thick; rough: how deep the grooves are; the grain runs along it. col(t, a, ny): shade */
export function timber(pts, r, { seg = 10, rings = 14, rough = .16, seed = 1, col = () => 1, cap = [1, 1], torn = 0 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts), L = c.getLength(), F = c.computeFrenetFrames(rings, false), P = [], C = [], U = [], I = [], q = dice(seed * 91 + 5), jag = Array.from({ length: seg }, () => q()); let X = null;
  for (let i = 0; i <= rings; i++) { const t = i / rings, o = c.getPointAt(t), T = c.getTangentAt(t); X = X ? X.addScaledVector(T, -X.dot(T)).normalize() : F.normals[0].clone(); const Y = new V().crossVectors(T, X), R = r(t);
    for (let k = 0; k <= seg; k++) { const a = k / seg * 2 * PI, A = a + t * .9, g = 1 + rough * (noise(cos(A) * 2.4 + seed * 7, sin(A) * 2.4 + t * L * .9 + 3) - .5) * 2 - rough * 1.1 * max(0, noise(cos(A) * 5 + 40, sin(A) * 5 + t * L * .35 + seed) - .62) * 2.6, e = torn && i === rings ? jag[k % seg] * torn : 0; const p = o.clone().addScaledVector(X, cos(a) * R * g).addScaledVector(Y, sin(a) * R * g).addScaledVector(T, e); P.push(p.x, p.y, p.z); const s = col(t, a, (p.y - o.y) / (R || 1)) * (.72 + .56 * noise(cos(A) * 4 + seed, sin(A) * 4 + t * L * .8)) * (.55 + .45 * ss(.70, .98, g)); typeof s === 'number' ? C.push(s, s * .985, s * .96) : C.push(...s); U.push(t * L * .5 + seed * .37, k / seg * R * 6.3 * .55 + seed * .21); } }
  const w = seg + 1; for (let i = 0; i < rings; i++) for (let k = 0; k < seg; k++) { const a = i * w + k; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  for (const e of [0, 1]) if (cap[e]) { const i = e * rings, o = c.getPointAt(e), T = c.getTangentAt(e).multiplyScalar(e ? -1 : 1), b = P.length / 3; P.push(...o.addScaledVector(T, r(e) * .35).toArray()); C.push(.34, .30, .25); U.push(.1, .1); for (let k = 0; k <= seg; k++) { const a = i * w + k; P.push(P[a * 3], P[a * 3 + 1], P[a * 3 + 2]); C.push(C[a * 3] * .8, C[a * 3 + 1] * .78, C[a * 3 + 2] * .74); U.push(.1 + cos(k / seg * 6.283) * .1, .1 + sin(k / seg * 6.283) * .1); } for (let k = 0; k < seg; k++) e ? I.push(b, b + 1 + k, b + 2 + k) : I.push(b, b + 2 + k, b + 1 + k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const N = g.attributes.normal, n = new V(), m = new V(); for (let i = 0; i <= rings; i++) { const a = i * w, b = a + seg; n.fromBufferAttribute(N, a).add(m.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z); } return g;
}
const v = (x, y, z) => new V(x, y, z);
/** four metres of driftwood along x, y = 0 is the ground. kind 0: a whole tree foot with its roots, 1: a bent trunk with stumps of branches */
export function driftLog(kind = 0) {
  const sand = (t, a, y) => .52 + .48 * ss(-1.0, .1, y), G = [], q = dice(311 + kind * 17), stub = (o, d, l, r, s) => G.push(timber([o, o.clone().addScaledVector(d, l * .5).add(v(q.r(-.03, .03), q.r(-.02, .05), q.r(-.03, .03))), o.clone().addScaledVector(d, l).add(v(q.r(-.06, .06), q.r(-.02, .10), q.r(-.06, .06)))], t => r * (1 - .62 * t), { seg: 6, rings: 5, seed: s, col: sand, cap: [0, 1], torn: l * .12 }));
  if (!kind) { G.push(timber([v(-1.75, .19, 0), v(-.9, .15, .07), v(.3, .12, -.05), v(1.3, .13, .10), v(2.08, .20, .02)], t => .255 - .13 * t + .16 * ss(.16, 0, t) + .02 * sin(t * 17), { seg: 12, rings: 17, seed: 3, col: sand, rough: .2, torn: .22 }));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + q.r(-.25, .25), u = sin(a); stub(v(-1.66, .20 + u * .16, cos(a) * .20), v(-.62, u * .8, cos(a)).normalize(), (u < -.3 ? .20 : .52) * q.r(.75, 1.2), .085 * q.r(.7, 1.2), 20 + i); } stub(v(.55, .20, -.02), v(.4, .75, -.5).normalize(), .26, .055, 41); }
  else { G.push(timber([v(-2.08, .10, .10), v(-1.3, .17, -.06), v(-.3, .13, -.16), v(.7, .10, .02), v(1.5, .16, .16), v(2.08, .27, .20)], t => .20 - .075 * t + .018 * sin(t * 21 + 1), { seg: 11, rings: 18, seed: 8, col: sand, rough: .2, torn: .26 })); stub(v(-1.1, .22, -.06), v(-.35, .55, -.75).normalize(), .46, .075, 51); stub(v(.9, .16, .10), v(.55, .30, .8).normalize(), .62, .06, 52); stub(v(.1, .22, -.1), v(.2, .95, .1).normalize(), .17, .05, 53); }
  return mergeGeometries(G);
}
/** a bleached branch about a metre and a half long, lying flat */
export function branch(seed = 1) {
  const q = dice(seed * 57 + 9), G = [], c = (t, a, y) => .60 + .40 * ss(-1, .2, y), a = [v(-.75, .035, q.r(-.1, .1)), v(-.25, .06, q.r(-.05, .12)), v(.25, .05, q.r(-.14, .05)), v(.78, .07, q.r(-.1, .16))]; G.push(timber(a, t => .046 - .026 * t, { seg: 6, rings: 8, seed, col: c, cap: [1, 0] }));
  for (let i = 0; i < 3; i++) { const t = .25 + i * .24, o = new THREE.CatmullRomCurve3(a).getPointAt(t), s = i % 2 ? 1 : -1, l = q.r(.22, .52) * (1.1 - t * .5); G.push(timber([o, o.clone().add(v(l * .5, .03, s * l * .45)), o.clone().add(v(l * .82, q.r(.0, .09), s * l * q.r(.7, 1)))], u => .024 * (1 - .6 * u), { seg: 4, rings: 3, seed: seed + i + 3, col: c, cap: [0, 0] })); }
  return mergeGeometries(G);
}
/** a trunk that came down years ago: half sunk, soft with moss, brackets on its side */
export function rotten(far) {
  const G = [timber([v(-1.35, .03, .05), v(-.5, .05, -.06), v(.45, .04, .05), v(1.35, .01, -.04)], t => .165 - .04 * t + .02 * sin(t * 13), { seg: far ? 6 : 11, rings: far ? 5 : 12, seed: 5, rough: .26, col: () => .68 })];
  const q = dice(77), shelf = (x, a, s) => { const g = new THREE.SphereGeometry(s, 9, 4, 0, PI, 0, PI * .5).scale(1, .30, .85), n = g.attributes.position.count, C = []; for (let i = 0; i < n; i++) { const r = hypot(g.attributes.position.getX(i), g.attributes.position.getZ(i) / .85) / s; const k = .78 + .22 * abs(sin(r * 9)); C.push(2.1 * k + (r > .85 ? .9 : 0), 1.45 * k + (r > .85 ? .9 : 0), .85 * k + (r > .85 ? .8 : 0)); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.push(g.rotateX(q.r(-.1, .2)).translate(x, .04 + .15 * sin(a), .125 * cos(a) + .01)); };
  for (let i = 0; i < (far ? 0 : 6); i++) shelf(-.9 + q() * 1.1, q.r(-.1, .7), q.r(.035, .075)); return mergeGeometries(G.map(g => { g.deleteAttribute('uv'); return g.index ? g : mergeVertices(g); }));
}
/** a ball of roots and earth, torn out with the palm; it stands across the foot of the trunk and looks towards -x */
export function rootPlate(R = .44) {
  const G = [], q = dice(912), core = mergeVertices((g => { g.deleteAttribute('uv'); g.deleteAttribute('normal'); return g; })(new THREE.IcosahedronGeometry(1, 2)), 1e-3), p = core.attributes.position, C = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .55 + .55 * fbm(y * 2.6 + 5, z * 2.6 + x * 1.7) + .42 * (noise(y * 7 + 3, z * 7 + x * 5) - .5); p.setXYZ(i, x * .26 * k - .02, y * R * k, z * R * k); const s = .35 + 1.0 * noise(y * 9, z * 9 + x * 6); C.push(.150 * s, .096 * s, .058 * s); } core.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); core.computeVertexNormals(); G.push(core.toNonIndexed()); core.computeVertexNormals();
  for (let i = 0; i < 44; i++) { const a = i * 2.4, u = Math.sqrt((i + .5) / 44), r = R * .86 * u, fat = i % 5 === 0, l = fat ? q.r(.22, .46) : q.r(.12, .30), o = v(-.10 * (1 - u) - .04, sin(a) * r, cos(a) * r), d = v(-q.r(.35, .9) * (1.15 - u), sin(a) * (u + .1), cos(a) * (u + .1)).normalize(), w = fat ? .026 : .013, g = timber([o, o.clone().addScaledVector(d, l * .5).add(v(0, q.r(-.05, .03), q.r(-.05, .05))), o.clone().addScaledVector(d, l).add(v(q.r(-.06, .02), -l * .45, q.r(-.08, .08)))], t => w * (1.3 - t), { seg: 3, rings: 2, seed: i, col: () => 1, cap: [0, 0] }); g.deleteAttribute('uv'); const c = g.attributes.color, k = q.r(.5, 1.2); for (let j = 0; j < c.count; j++) c.setXYZ(j, .25 * k, .175 * k, .110 * k); G.push(g.toNonIndexed()); }
  return mergeGeometries(G);
}
/** silver-grey: salt and sun have taken the colour, the grain stands out, the underside is damp */
export const driftwood = () => matter('drift', { color: '#d2c7b4', map: grain(), roughness: .94 }, 'q*=.70+.30*a+.20*b+.12*c;q=mix(q,q*vec3(.62,.58,.52),smoothstep(.50,.80,b*.55+c*.45)*.6);q=mix(q,vec3(.50,.40,.28)*(.8+.4*d),smoothstep(.62,.85,a)*.25);', .30, 24);
/** bark gone soft, moss on whatever looks up */
export const rottenwood = () => matter('rotten', { color: '#ffffff', roughness: .97 }, 'vec3 bk=mix(vec3(.050,.034,.022),vec3(.185,.125,.075),c*.6+d*.5);float br=step(1.02,dot(q,vec3(.34)));q=mix(bk*(.55+.6*q),q*vec3(.33,.30,.28),br);float ms=smoothstep(.05,.62,vRn.y+(b-.5)*.9+(c-.5)*.5)*(1.-br);q=mix(q,mix(vec3(.050,.085,.016),vec3(.180,.235,.055),c*.5+d*.6),ms*.92);', .9, 13);
