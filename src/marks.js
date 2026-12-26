// How Eva marked her rides, decades ago: a post that has started to lean, a rag that used to have a colour, a bit of board with a name cut
// into it. The other post broke off long since and lies where it fell. Along the way there are only sticks with a strip of cloth.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, noise, smooth as ss } from './island.js';
import { wind } from './world.js';
import { matter, fieldstone } from './matter.js';
import { boulder, dice } from './rock.js';
import { paint } from './props.js';
const V = THREE.Vector3, { sin, cos, abs, min, max, PI, hypot, atan2 } = Math;
/** grey split wood: lengthwise cracks, dark where it is wet, pale where the sun gets it. top 1: broken off, 0: sawn once, rounded since */
export function snag(H, r0, r1, { seed = 1, top = 0, bend = .04, below = .45, seg = 16, rows = 26 } = {}) {
  const g = new THREE.CylinderGeometry(1, 1, 1, seg, rows, false), p = g.attributes.position, C = new Float32Array(p.count * 3), q = dice(seed * 13 + 5), a0 = q() * 6, w = [q() * 6, q() * 6];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), cap = hypot(x, z) < .5, a = atan2(z, x), u = p.getY(i) + .5, cr = Math.pow(abs(sin(a * 3.5 + a0 + .5 * sin(u * 5 + a0))), .35), n = noise(cos(a) * 2 + seed * 7, u * H * 3 + sin(a) * 2); let y = -below + u * (H + below), r = (r0 + (r1 - r0) * u) * (.86 + .16 * cr + .10 * (n - .5)) * (1 + .22 * ss(.10, 0, u)); if (cap) r = 0;
    if (top && u > .93) y += (cap ? .04 : (abs(sin(a * 2.5 + a0)) ** 2 * .16 + n * .10 - .10) * ss(.93, 1, u)); else if (u > .97) r *= 1 - .22 * ss(.97, 1, u);
    p.setXYZ(i, cos(a) * r * (cap ? 0 : 1) + bend * sin(y * 1.7 + w[0]) * ss(-.2, 1, y), y, sin(a) * r * (cap ? 0 : 1) + bend * .7 * sin(y * 2.3 + w[1]) * ss(-.2, 1, y)); const wet = ss(.30, .0, y), k = (.60 + .46 * cr) * (.82 + .34 * n) * (1 - .45 * wet) * (1 + .12 * ss(.5, 1, u)); C.set([k * (1 - .02 * wet), k * .985, k * (.95 - .05 * wet)], i * 3);
  }
  g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.deleteAttribute('uv'); return g.toNonIndexed();
}
/** strips of cloth tied on at a point. A strip hangs, and the wind lifts it from the end; its last hand's breadth is threads */
export function rags(list) {
  const P = [], A = [], F = [], C = [], I = [], c = new THREE.Color(), pale = new THREE.Color('#c8bda2'), tmp = new THREE.Color();
  for (const { at, len, w = .05, col, id = 0 } of list) { c.set(col); const S = 12, strip = (o, hw, L, k0) => { const b = P.length / 3; for (let i = 0; i <= S; i++) { const u = i / S, l = k0 + (L - k0) * u; for (const e of [-1, 1]) { P.push(0, 0, 0); A.push(...at); const nar = hw * (1 - .55 * ss(.12, 0, l)) * (1 + .18 * sin(l * 23 + id * 5 + e)); F.push(l, o + e * nar, id); tmp.copy(c).lerp(pale, ss(.0, .8, l / len) * .55 + .2 * noise(l * 9 + id, e * 2)).multiplyScalar(.80 + .3 * noise(l * 31, id * 3 + e)); C.push(tmp.r, tmp.g, tmp.b); } } for (let i = 0; i < S; i++) { const a = b + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } };
    strip(0, w, len * .82, 0); for (let i = 0; i < 6; i++) { const o = (i / 5 * 2 - 1) * w * .86; strip(o, w * .10, len * (.90 + .20 * abs(sin(id * 7 + i * 2.3))), len * .78); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 2 ? 1 : 0), 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
const RAG = `#include <common>
attribute vec3 aA,aF;uniform float uTime;uniform vec3 uWind;
vec3 rag(float l,out vec3 S){vec3 w=vec3(uWind.x,0.,uWind.z);float v=length(w);w=v>1e-4?w/v:vec3(1.,0.,0.);vec3 lw=normalize(vec3(dot(modelMatrix[0].xyz,w),0.,dot(modelMatrix[2].xyz,w))+1e-5);
  float gu=.75+.25*sin(uTime*1.3+aF.z*3.+aA.x),k=clamp(.30+v*.10*gu,.25,1.25)*smoothstep(-.10,.5,l);vec3 d=normalize(vec3(0.,-1.,0.)+lw*k*1.5),n=normalize(vec3(-lw.z,0.,lw.x)+1e-5);float q=l*8.5-uTime*(5.+v*.6)+aF.z*2.1;
  S=normalize(cross(n,d)+n*(.25+.55*sin(q*.6)));return aA+d*l+n*sin(q)*.085*l*(.4+k)+vec3(0.,sin(q*.7+1.)*.035*l,0.);}`;
let RM = null;
export function ragMat() {
  if (RM) return RM; const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), D = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); const hook = n => s => { Object.assign(s.uniforms, wind); s.vertexShader = s.vertexShader.replace('#include <common>', RAG).replace('#include <begin_vertex>', `vec3 rs,rs2;vec3 transformed=rag(aF.x,rs);transformed+=rs*aF.y;${n ? 'vec3 rt=normalize(rag(aF.x+.02,rs2)-rag(max(0.,aF.x-.02),rs2));vNormal=normalize(normalMatrix*cross(rs,rt));' : ''}`); };
  m.onBeforeCompile = hook(1); m.customProgramCacheKey = () => 'rag'; D.onBeforeCompile = hook(0); D.customProgramCacheKey = () => 'ragd'; RM = m; RM.depth = D; return m;
}
export function ragMesh(list) { const m = new THREE.Mesh(rags(list), ragMat()); m.customDepthMaterial = RM.depth; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; }
export const greywood = () => matter('greywood', { color: '#9c917f', roughness: .97, vertexColors: true }, 'q*=.50+.40*c+.34*d;q=mix(q,q*vec3(.74,.82,.62),smoothstep(.50,.80,a*.5+b*.5)*.6);q=mix(q,q*.62,smoothstep(.62,.80,b)*.6);', .9, 16);
/** a short plank with a name cut into it by hand */
function plank(name, sym, seed) {
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 160; const x = cv.getContext('2d'), q = dice(seed * 31); x.fillStyle = '#8f8676'; x.fillRect(0, 0, 640, 160); for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(${i % 2 ? '44,36,27' : '196,186,168'},${.04 + .13 * q()})`; const y = q() * 160; x.fillRect(q() * 500 - 80, y, 160 + q() * 480, .6 + q() * 2.4); } for (let i = 0; i < 5; i++) { x.strokeStyle = `rgba(28,21,14,${.4 + .4 * q()})`; x.lineWidth = .8 + q() * 1.6; x.beginPath(); let y = 14 + q() * 132, a = q() < .5 ? 0 : 640; x.moveTo(a, y); for (let k = 0; k < 7; k++) { a += (a ? -1 : 1) * 0 + (i % 2 ? 1 : -1) * 0 + (q() * 46) * (x.canvas.width / 640); y += q.r(-2, 2); x.lineTo(a, y); } x.stroke(); }
  // cut letters: a dark groove, a lit lower edge, and no two on the same line
  x.font = '600 74px "Marker Felt","Noteworthy","Chalkboard SE","Comic Sans MS",cursive'; x.textBaseline = 'middle'; const w = [...name].map(c => x.measureText(c).width * .94 + 1), W = w.reduce((a, b) => a + b, 0), k = min(1, 520 / W); let X = 320 - W * k / 2 + 26; const cut = (dx, dy, st) => { x.save(); x.translate(dx, dy); x.fillStyle = x.strokeStyle = st; let u = X; const r = dice(seed * 7 + 1); [...name].forEach((c, i) => { x.save(); x.translate(u, 84 + r.r(-4, 4)); x.rotate(r.r(-.06, .06)); x.scale(k, k * r.r(.94, 1.06)); x.fillText(c, 0, 0); x.restore(); u += w[i] * k; }); x.translate(22, 44); x.scale(3.1, 3.1); x.lineWidth = 2; x.lineCap = 'round'; x.stroke(new Path2D(sym)); x.restore(); }; cut(1.6, 2.2, 'rgba(214,204,184,.55)'); cut(-1, -1.2, 'rgba(20,14,8,.55)'); cut(0, 0, '#33291d');
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const g = new THREE.BoxGeometry(.66, .165, .024, 26, 6, 1), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / .33, b = p.getY(i) / .0825, e = abs(a) > .97 ? 1 : 0; uv.setXY(i, a * .5 + .5, b * .5 + .5); p.setX(i, p.getX(i) + e * Math.sign(a) * (noise(b * 2.3 + seed, a * 3) - .62) * .055); p.setY(i, p.getY(i) + (abs(b) > .97 ? (noise(a * 5 + seed, b * 4) - .5) * .020 : 0) - .006 * a * a); p.setZ(i, p.getZ(i) + .010 * a * a * a); } g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 1 }));
}
const HUES = { surf: ['#5f7f8c', '#b8a98a'], round: ['#b08a3e', '#a9a08c'], long: ['#a04a38', '#b8a98a'] };
/** the start. Returns { G, solids }: G stands at the gate with x across the way */
export function oldStart(R, g, half) {
  const G = new THREE.Group(), q = dice(R.name.length * 17 + 3), lift = (x, z) => height(g.x + x * cos(g.yaw) + z * sin(g.yaw), g.z - x * sin(g.yaw) + z * cos(g.yaw)) - g.y, wood = greywood(), add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; G.add(m); return m; }, hue = HUES[R.id] || HUES.long;
  // the post that still stands, just about
  const L = new THREE.Group(); L.position.set(-half + .5, lift(-half + .5, 0), 0); L.rotation.set(.05, 0, .13); G.add(L); const post = new THREE.Mesh(snag(2.05, .075, .058, { seed: 3 + R.name.length, bend: .03, top: 1 }), wood); post.castShadow = post.receiveShadow = true; L.add(post);
  const b = plank(R.name, R.sym, R.name.length); b.position.set(.055, 1.30, .088); b.rotation.set(.03, .10, -.13); b.castShadow = b.receiveShadow = true; L.add(b); const nail = new THREE.Mesh(mergeGeometries([[-.02, .03], [.035, -.035]].map(([x, y]) => new THREE.CylinderGeometry(.008, .008, .012, 8).rotateX(PI / 2).translate(.055 + x, 1.30 + y, .106))), new THREE.MeshStandardMaterial({ color: '#5a3a26', roughness: .9, metalness: .3 })); L.add(nail);
  { const s = new THREE.TorusGeometry(.062, .011, 6, 22, PI * 1.45).rotateZ(-PI * .225 + PI).scale(1, 1.18, .6), m = new THREE.Mesh(s, new THREE.MeshStandardMaterial({ color: '#6b4630', roughness: .92, metalness: .25 })); m.position.set(-.01, 1.72, .070); m.rotation.z = .22; m.castShadow = true; L.add(m); }
  L.add(ragMesh([{ at: [.02, 1.86, .05], len: .72, w: .040, col: hue[0], id: 1 }, { at: [-.03, 1.84, .05], len: .52, w: .034, col: hue[1], id: 2 }, { at: [.0, 1.88, -.05], len: .40, w: .028, col: hue[0], id: 3 }])); { const k = [0, 1, 2].map(i => new THREE.TorusGeometry(.066 + .004 * (i % 2), .010, 6, 18).rotateX(PI / 2 + .12 * (i - 1)).translate(.004, 1.83 + i * .022, 0)); const m = new THREE.Mesh(mergeGeometries(k), new THREE.MeshStandardMaterial({ color: hue[1], roughness: 1 })); m.castShadow = true; L.add(m); }
  // the one that broke, what is left of it, and the stones that used to hold it
  const X = half - .45, y = lift(X, 0), st = add(snag(.52, .080, .072, { seed: 11, top: 1, bend: .01 }), wood, X, y, 0); st.rotation.set(-.06, 0, -.10); const fx = X + .55, fz = -.75, f = add(snag(1.45, .070, .055, { seed: 12, top: 1, below: 0, bend: .03 }), wood, fx, lift(fx, fz) + .045, fz); f.rotation.set(PI / 2 - Math.atan2(lift(fx, fz + 1.2) - lift(fx, fz), 1.2) * 1, 0, .55, 'ZXY'); f.rotation.order = 'YXZ'; f.rotation.set(PI / 2 - .03, .62, 0);
  const S = []; for (let i = 0; i < 6; i++) { const a = i * 1.05 + q.r(-.2, .2), r = q.r(.15, .27), s = q.r(.075, .135), sx = X + cos(a) * r, sz = sin(a) * r; S.push(boulder(40 + i + R.name.length, { detail: 2, n: 9, flat: .72, rough: .06 }).scale(s * 1.2, s, s).rotateY(a * 3).translate(sx, lift(sx, sz) + s * .22, sz)); } add(paint(mergeGeometries(S), () => 1), fieldstone());
  L.add(new THREE.Object3D()); G.add(ragMesh([{ at: [X + .02, y + .44, .06], len: .34, w: .030, col: hue[1], id: 5 }]));
  return { G, solids: [[-half + .5, 0, .11], [X, 0, .22]] };
}
/** two sticks for the gates in between; drawn again and again, so one of each */
export function wands(half) { const w = [-1, 1].map(s => { const g = snag(s < 0 ? 1.62 : 1.45, .026, .015, { seed: 20 + s, top: 1, bend: .05, seg: 9, rows: 14 }); g.applyMatrix4(new THREE.Matrix4().makeRotationZ(-s * .07).setPosition(s * (half - .3), 0, 0)); return g; }), L = [-1, 1].flatMap(s => [{ at: [s * (half - .3) + s * .07 * 1.45, s < 0 ? 1.50 : 1.34, .02], len: .62, w: .042, col: '#c4573e', id: 6 + s }, { at: [s * (half - .3) + s * .07 * 1.45, s < 0 ? 1.47 : 1.31, .02], len: .40, w: .030, col: '#e2d3ae', id: 9 + s }]); return { wood: mergeGeometries(w), rags: rags(L) }; }
