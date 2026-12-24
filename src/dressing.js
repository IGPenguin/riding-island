// The small things that make a place look lived in by weather: loose blocks on the volcano, slabs and sand grass on the Lookout,
// logs and roots in the jungle, weed on the beach. Has its own dice, so the trees and rocks of old saves stay where they stood.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore, shoreR, fresh, share, noise, fbm, inGully, smooth as ss, PLACES, POND_Y, LAGOON, OASIS, pondEdge, LOOK } from './island.js';
import { bake, FLOWS, VENTS } from './bake.js';
import { boulder, rubble, stoneMat, dice } from './rock.js';
import { pack } from './landpack.js';
import { pathAt, reserved, isBare, TRAILS, addShade } from './shade.js';
const V = THREE.Vector3, at = Object.fromEntries(PLACES.map(p => [p.id, p]));
export function dress(solids, q = 1, busy = () => false) {
  const group = new THREE.Group(), o = new THREE.Object3D(), col = new THREE.Color(), up = new V(0, 1, 0), pics = bake();
  /** spots: { x, z, s, ry, sink, c, lie (0..1 how much it follows the slope) }. One drawing per cell, gone beyond `see` */
  const strew = (geo, mat, spots, { cell = 48, see = 60, cast = false, depth, off = 0 } = {}) => {
    const cells = new Map(); for (const p of spots) { const c = Math.floor((p.x + 600 + off) / cell) + '|' + Math.floor((p.z + 600 + off) / cell); (cells.get(c) || cells.set(c, []).get(c)).push(p); }
    const B = []; for (const l of cells.values()) { const m = new THREE.InstancedMesh(geo, mat, l.length); let X = 0, Z = 0, R = 0; l.forEach((p, i) => { X += p.x / l.length; Z += p.z / l.length; o.position.set(p.x, (p.y ?? height(p.x, p.z)) - (p.sink || 0) * p.s, p.z); o.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); if (p.lie) { const e = .5, n = new V(height(p.x - e, p.z) - height(p.x + e, p.z), 2 * e, height(p.x, p.z - e) - height(p.x, p.z + e)).normalize().lerp(up, 1 - p.lie).normalize(); o.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(up, n)); } o.scale.set(p.s * (p.sx || 1), p.s * (p.sy || 1), p.s * (p.sz || 1)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (p.c) m.setColorAt(i, col.set(p.c)); }); for (const p of l) R = Math.max(R, Math.hypot(p.x - X, p.z - Z));
      B.push(m); }
    pack(group, B, { to: see + 12, cast: cast && { depth } });
  };
  const clear = (x, z, r = .5) => pathAt(x, z) < .10 && !reserved(x, z, r) && !busy(x, z, r);
  // ---- the volcano: blocks along the old flows, clinker everywhere, stones pushed to the sides of the way up, a cairn at every bend
  { const D = dice(911), lava = stoneMat(pics, 'lava', { roughness: .92 }), blocks = [], clink = [], grey = () => { const v = D.r(.075, .19); return new THREE.Color(v * D.r(1.02, 1.22), v, v * D.r(.90, 1)); }, put = (l, x, z, s, k) => { const r = Math.hypot(x, z); if (r < 17.5 || r > 93 || inGully(x, z, r)[0] < 1.25 + s * .3 || !clear(x, z, s)) return; l.push({ x, z, s, ry: D() * 6.28, rx: D.r(-.5, .5) * k, rz: D.r(-.5, .5) * k, sx: D.r(.8, 1.35), sy: D.r(.7, 1.15), sink: D.r(.10, .34), c: grey(), lie: .6 }); };
    for (const F of FLOWS) for (let r = F.r0 + 4; r < F.r1; r += .95) for (const k of [-1, 1]) { const toe = ss(F.r1 - 9, F.r1, r); if (D() < .46 - toe * .4) continue; const a = F.at(r) + k * (F.wide(r) * D.r(.55, 1.25)) / r, x = Math.cos(a) * r, z = Math.sin(a) * r; put(blocks, x, z, .14 + .60 * D() ** 2.2 * (1 + toe * .7), 1); }
    for (let i = 0; i < 2600 * q; i++) { const r = Math.sqrt(D.r(.035, 1)) * 92, a = D() * 6.283, x = Math.cos(a) * r, z = Math.sin(a) * r; if (r > 74 && D() < (r - 74) / 16 || noise(x * .16 + 5, z * .16) < .40) continue; put(clink, x, z, D.r(.55, 1.25), .3); }
    // the way up
    const T = new THREE.CatmullRomCurve3(TRAILS[TRAILS.length - 1].map(p => new V(p[0], 0, p[1]))), n = Math.ceil(T.getLength() / 1.15), side = [], line = i => { const p = T.getPointAt(Math.min(1, i / n)); return new V(p.x + (noise(p.x * .09, p.z * .09) - .5) * 7, 0, p.z + (noise(p.x * .09 + 40, p.z * .09) - .5) * 7); };
    for (let i = 1; i < n; i++) { const p = line(i), d = line(i + 1).sub(line(i - 1)).normalize(); for (const k of [-1, 1]) { if (D() < .36) continue; const w = D.r(1.75, 2.5) * k, x = p.x - d.z * w, z = p.z + d.x * w, r = Math.hypot(x, z); if (r > 90 || r < 17 || pathAt(x, z) > .45 || busy(x, z, .5) || reserved(x, z, .3)) continue; side.push({ x, z, s: D.r(.10, .27) * (D() < .12 ? 1.5 : 1), ry: D() * 6.28, rx: D.r(-.4, .4), rz: D.r(-.4, .4), sy: D.r(.7, 1.1), sink: .2, c: grey().multiplyScalar(1.5), lie: .5 }); } }
    strew(boulder(21, { detail: 2, n: 9, flat: .82, rough: .16 }), lava, blocks.filter((_, i) => i % 2), { cell: 62, see: 150, cast: true }); strew(boulder(34, { detail: 2, n: 12, flat: .62, rough: .20 }), lava, blocks.filter((_, i) => !(i % 2)), { cell: 62, see: 150, cast: true });
    strew(rubble(5, 9, 1.15, .045, .17), lava, clink, { cell: 40, see: 44 }); strew(boulder(8, { detail: 1, n: 9, flat: .72, rough: .08 }), lava, side, { cell: 50, see: 95, cast: true });
    const cairn = mergeGeometries([[.34, 0, .8], [.27, .36, .62], [.20, .64, .6], [.14, .85, .62], [.09, 1.0, .8]].map(([s, y, f], i) => boulder(60 + i, { detail: 1, n: 9, flat: f, rough: .05 }).scale(s * 1.15, s, s).rotateY(i * 1.3).translate(i % 2 ? .02 : -.02, y + .10, i % 3 ? .015 : -.02))), bends = []; for (const i of [2, 3, 5, 6, 8].map(k => k / (TRAILS[TRAILS.length - 1].length - 1) * n)) { const p = line(i), d = line(i + 1).sub(line(i - 1)).normalize(); for (const w of [2.6, -2.6, 3.2]) { const x = p.x - d.z * w, z = p.z + d.x * w; if (pathAt(x, z) < .25 && !busy(x, z, .6)) { bends.push({ x, z, s: D.r(.85, 1.15), ry: D() * 6, c: '#4a443f' }); break; } } } strew(cairn, lava, bends, { cell: 90, see: 130, cast: true }); }
  // ---- the Lookout: slabs broken off along the ridges, chips, dry grass in the cracks
  { const D = dice(5077), red = stoneMat(pics, 'red', { roughness: .96 }), slabs = [], chips = [], tint = () => new THREE.Color().setHSL(D.r(.035, .062), D.r(.36, .50), D.r(.40, .56)), pick = () => { const a = D() * 6.283, r = Math.sqrt(D()) * at.high.r * 1.05, x = at.high.x + Math.cos(a) * r, z = at.high.z + Math.sin(a) * r; return offshore(x, z) < -12 && clear(x, z, 1) ? [x, z, height(x, z)] : null; };
    for (let i = 0; i < 5200 && slabs.length < 150; i++) { const p = pick(); if (!p || p[2] < 21) continue; const [x, z, y] = p, e = 3.2, crest = y - (height(x + e, z) + height(x - e, z) + height(x, z + e) + height(x, z - e)) / 4; if (crest < D.r(.05, .8)) continue; slabs.push({ x, z, s: D.r(.35, 1.0), ry: D() * 6.28, sx: D.r(.9, 1.5), sy: D.r(.7, 1.2), sink: D.r(.0, .16), c: tint(), lie: .85 }); }
    for (let i = 0; i < 3600 && chips.length < 330 * q; i++) { const p = pick(); if (!p || p[2] < 19 || noise(p[0] * .13, p[1] * .13 + 3) < .42) continue; chips.push({ x: p[0], z: p[1], s: D.r(.5, 1.15), ry: D() * 6.28, c: tint(), lie: 1 }); }
    strew(boulder(71, { detail: 3, n: 9, flat: .36, rough: .07, beds: 9 }), red, slabs.filter((_, i) => i % 2), { cell: 60, see: 130, cast: true }); strew(boulder(83, { detail: 3, n: 7, flat: .50, rough: .09, beds: 7 }), red, slabs.filter((_, i) => !(i % 2)), { cell: 60, see: 130, cast: true }); strew(rubble(9, 10, 1.3, .035, .15, .5), red, chips, { cell: 40, see: 46 }); }
  return group;
}
