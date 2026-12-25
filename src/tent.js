// Her tent: a piece of the old sail thrown over crooked poles. It sags where nothing holds it, creases run from every peg, and it breathes a little in the wind.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { noise, fbm, height } from './island.js';
import { timber } from './landwood.js';
import { rope, lashing } from './landcamp.js';
import { matter } from './matter.js';
import { boulder } from './rock.js';
import { wind } from './world.js';
const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), { sin, cos, abs, min, max, hypot, atan2, PI } = Math, ss = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const W = 1.34, L = 1.60, H = 1.96, PEG = [0, .34, .66, 1]; // half as wide and half as long as the floor, height of the ridge, where the pegs are
/** a sheet of cloth: f(u, v) gives place, metres along and down the cloth, shade and how freely it moves */
function sheet(nu, nv, f) {
  const P = [], U = [], C = [], S = [], I = [], w = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); P.push(q.p[0], max(q.lo ?? .006, q.p[1]), q.p[2]); U.push(q.u, q.w); const c = q.c ?? 1; typeof c === 'number' ? C.push(c, c, c) : C.push(...c); S.push(q.s ?? 0); if (i && j) { const a = j * w + i; I.push(a - w - 1, a - 1, a - w, a - w, a - 1, a); } }
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', P, 3], ['uv', U, 2], ['color', C, 3], ['sway', S, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** the sheet over the ridge. a: 0 one hem, .5 the ridge, 1 the other hem; b: from the back to the front */
function roof(a, b, out = 0) {
  const e = a < .5 ? -1 : 1, s = min(1.07, abs(a - .5) * 2.14), t = min(1, s), z0 = lerp(-L, L, b), mid = sin(PI * b), near = min(...PEG.map(p => abs(b - p))) / .17, slack = min(1, near) ** 1.3, down = sin(PI * min(1, t)) ** .8;
  const top = H - .085 * mid * mid - .018 * sin(b * 9 + 1), belly = .050 * mid ** .7 * down + .030 * slack * ss(.35, 1, t) + .03 * noise(b * 3.1 + e * 7, t * 2.2 + 3) * down;
  let c = 0; for (const p of PEG) { const dx = (b - p) * L * 2, dy = (1 - t) * 2.35, r = hypot(dx, dy), k = atan2(dx, dy + .02); c += .017 * sin(k * 13 + p * 9) * ss(.02, .25, r) * (1 - ss(.35, 1.35, r)); }
  for (const p of [0, 1]) { const dx = (b - p) * L * 2, dy = t * 2.35, r = hypot(dx, dy), k = atan2(abs(dx), dy + .02); c += .020 * sin(k * 15 + e) * ss(.03, .3, r) * (1 - ss(.5, 1.9, r)); }
  c += .010 * (fbm(b * 9 + e * 5, t * 5) - .5) * down * 2; const nx = e * .83, ny = .56, o = -belly + c + out; let x = e * W * t + nx * o, y = top * (1 - t) + ny * o; if (t < .03) x *= t / .03;
  if (s > 1) { x = e * (W + (s - 1) * 1.5 - .05 * slack); y = .012 + .020 * noise(b * 16, s * 30 + e) * slack; } else { x -= e * .055 * slack * ss(.6, 1, t); y += .045 * slack * ss(.82, 1, t) * (1 - ss(.97, 1, t) * .4); }
  const z = z0 + (b < .5 ? -1 : 1) * .035 * ss(.7, 1, abs(b - .5) * 2) * (noise(t * 9, e + b * 3) - .3) - .05 * sin(PI * t) * (b < .5 ? -1 : 1) * ss(.9, 1, abs(b - .5) * 2);
  return { p: [x, y, z], u: z0 + L, w: s * 2.36 + (e > 0 ? 3 : 0), c: (.92 + .12 * noise(b * 5, t * 4 + e)) * (1 - .22 * ss(.93, 1, t)) * lerp(1, .78, ss(.012, .055, -c)), s: down * mid * .9 };
}
/** a door flap, gathered and tied back to the pole. e: which side */
function flap(e) {
  const tie = .56; return sheet(15, 26, (b, a) => { const y = H * (1 - a) - .03, X = W * a, wide = a < tie ? lerp(.02 + X * .92, .15, ss(.10, tie, a)) : lerp(.15, .40, ss(tie, 1, a) ** .8), tight = 1 - min(1, abs(a - tie) / .42), n = 3.5, fold = sin(b * PI * 2 * n + e + a * 2) * lerp(.018, .042, tight) * ss(0, .16, a), x = X - b * wide, bulge = .035 + .055 * tight * sin(b * PI); return { p: [e * x, y + .02 * sin(b * 7), L + .015 + bulge * b ** .4 + fold + .06 * ss(.75, 1, a) * b], u: b * 1.1 + 9, w: a * 2.3 + 1, c: (.98 - .30 * tight) * (.80 + .22 * (.5 + .5 * sin(b * PI * 2 * n + e + a * 2))), s: ss(tie, 1, a) * b * 1.1 }; });
}
/** the back: two halves laced together, soft folds hanging from the poles */
const back = () => sheet(26, 18, (b, a) => { const q = b * 2 - 1, w = W * a, y = H * (1 - a) - .02, f = .020 * sin(q * 8.5 + a) * a + .055 * sin(PI * a) * (1 - q * q), slit = abs(q * w) < .035; return { p: [q * w, y, -L + .012 - f - (q > 0 ? .012 : 0)], u: q * w + 15, w: a * 2 + .4, c: slit ? .40 : .92 + .10 * sin(q * 8.5 + a), s: sin(PI * a) * (1 - q * q) * .5 }; });
/** a patch where the sail was torn: a piece of something else, a little proud of the cloth */
const patch = (a0, a1, b0, b1, c) => sheet(14, 14, (i, j) => { const ed = min(i, 1 - i, j, 1 - j), q = roof(lerp(a0, a1, j) + .002 * sin(i * 5), lerp(b0, b1, i) + .002 * sin(j * 7), ed < .02 ? .002 : .008); const k = ed < .02 ? .50 : ed < .10 ? .80 : 1; return { ...q, u: i * .4 + 21.13, w: j * .3 + .07, c: c.map(x => x * k) }; });
let parts = null;
function make() {
  const wood = [], ties = [], q = (p, r, o) => wood.push(timber(p.map(k => v(...k)), r, { seg: 8, rings: 9, cap: [1, 1], ...o }));
  for (const f of [-1, 1]) { const z = f * (L + .05); for (const e of [-1, 1]) q([[e * (W + .10), -.22, z + f * .04], [e * W * .60 + .03 * f, H * .44, z - f * .015 + e * .02], [e * W * .22, H * .80, z + e * .025], [-e * .20, H + .30, z + e * .045]], t => .043 - .014 * t + .004 * sin(t * 19 + e), { seed: 31 + f * 3 + e, col: t => t < .2 ? .55 + t * 2.2 : 1 }); ties.push(lashing(0, H + .005, z, .068, 'x', 5, 40 + f), lashing(0, H + .015, z, .060, 'y', 3, 43 + f)); }
  q([[.015, H + .015, -L - .36], [-.02, H - .045, -L * .4], [.02, H - .075, L * .35], [-.01, H + .02, L + .44]], t => .040 - .010 * t + .004 * sin(t * 23), { seed: 77, rings: 14 }); q([[.0, H - .01, L + .20], [.05, H + .05, L + .27], [.07, H + .11, L + .29]], t => .013 - .004 * t, { seed: 5, rings: 3, seg: 5 });
  const peg = (x, z, e, f = 0) => q([[x - e * .05, -.14, z - f * .05], [x, .06, z], [x + e * .04, .15, z + f * .04]], t => .019 - .004 * t, { seed: 60 + x * 3 + z, rings: 3, seg: 6 });
  for (const f of [-1, 1]) { const Z = f * (L + 1.12); for (const e of [-1, 1]) { ties.push(rope([v(e * .03, H + .02, f * (L + .05)), v(e * .50, H * .50, f * (L + .52)), v(e * 1.04, .08, Z)], .008, 16, 34)); peg(e * 1.04, Z, e, f); } for (const e of [-1, 1]) { const x = e * (W + .74), z = f * L * .64; ties.push(rope([v(e * W * .56, H * .465, f * L * .60), v(e * (W * .56 + .60), H * .215, z), v(x, .08, z)], .0075, 12, 34)); peg(x, z, e); } }
  for (const e of [-1, 1]) for (const p of PEG) { const z = lerp(-L, L, p) * .985; peg(e * (W + .075), z, e); }
  for (const e of [-1, 1]) { const y = H * .44, x = e * (W * .56 - .075); ties.push(lashing(x, y - .02, L + .075, .078, 'y', 3, 12 + e)); }
  { const P = []; for (let i = 0; i < 9; i++) { const y = lerp(.22, H * .74, i / 8); P.push(v((i % 2 ? 1 : -1) * .055, y, -L - .052 - .05 * sin(PI * y / H))); } ties.push(rope(P, .0055, 48, 34)); }
  const st = []; [[1, .17, .105], [1, .50, .13], [1, .83, .09], [-1, .20, .12], [-1, .55, .10], [-1, .80, .125]].forEach(([e, p, r], i) => { const g = boulder(40 + i, { detail: 2, n: 10, flat: .70 }); g.scale(r * 1.15, r, r).rotateY(i * 1.9).translate(e * (W + .035 + .02 * (i % 2)), r * .42, lerp(-L, L, p)); st.push(g); }); for (const g of st) { const n = g.attributes.position.count; if (!g.attributes.color) g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(.62), 3)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); }
  const cloth = mergeGeometries([sheet(52, 40, (b, a) => roof(a, b)), flap(-1), flap(1), back(), patch(.645, .745, .20, .335, [.90, .76, .58]), patch(.24, .32, .58, .67, [.80, .78, .74])]);
  return { cloth, wood: mergeGeometries(wood), ties: mergeGeometries(ties), stones: mergeGeometries(st) };
}
/** old sail: panels sewn side by side, a dirty hem, water stains. Light that falls on the far side shines through */
let M = null; export function tentCloth() {
  if (M) return M; const m = matter('tent', { color: '#d8cba9', side: THREE.DoubleSide, roughness: .97 }, 'float nr=1.-smoothstep(2.,9.,length(vViewPosition)),sm=abs(fract(vC.x/.56+.5)-.5)*.56;q*=.80+.16*a+.16*b+.05*c;q=mix(q,q*vec3(.78,.68,.52),smoothstep(.46,.78,m3(vec3(vR.x*2.4,vR.y*.6,vR.z*2.4)+9.)*.7+c*.3)*.65);q*=mix(.70,1.,smoothstep(.002,.013,sm));q*=1.-.20*nr*step(sm,.026)*step(.018,sm)*step(.45,fract(vC.y*22.));q*=1.-.10*(1.-smoothstep(.7,2.4,length(vViewPosition)))*(.5+.5*sin(vC.x*880.)*sin(vC.y*880.));q=mix(q,vec3(.26,.20,.12),(1.-smoothstep(.0,.46,vL.y+(b-.5)*.40))*.60);q=mix(q,q*vec3(.72,.76,.60),smoothstep(.60,.84,a*.5+c*.5)*smoothstep(.9,1.9,vL.y)*.5);', .20, 11), had = m.onBeforeCompile;
  m.onBeforeCompile = s => { had(s); s.uniforms.uTime = wind.uTime; s.uniforms.uWind = wind.uWind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sway;varying vec2 vC;uniform float uTime;uniform vec3 uWind;').replace('vL=position;', 'vL=position;vC=uv;{float g=length(uWind.xz),t=uTime*1.7,k=sway*(.010+.016*g);transformed+=normal*k*(sin(t+position.z*2.3+position.y*1.7)+.5*sin(t*2.3+position.z*4.1));}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vC;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.86,.62)*directionalLights[0].color*max(0.,-dot(normal,directionalLights[0].direction))*.085;\n#endif'); };
  return M = m;
}
/** lets the lower edge of a shape follow the ground it stands on */
export function settle(g, x0, z0, yaw, top = 1.2) { const o = g.clone(), p = o.attributes.position, c = cos(yaw), s = sin(yaw), y0 = height(x0, z0); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = max(0, 1 - max(0, y) / top); if (k) p.setY(i, y + (height(x0 + x * c + z * s, z0 - x * s + z * c) - y0) * k); } o.computeVertexNormals(); return o; }
/** what the sun sees: pushed back a little, or grazing light draws lines on the cloth */
let D = null; export const tentDepth = () => D ??= new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 5, polygonOffsetUnits: 60 });
export const tentShape = () => parts ??= make();
