// Legendary island finds: the Fallen Knight's skeleton & rusted plate, Excalibur in the Stone, and the Corsair's cache.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { SADDLES, saddleShape, saddleTread } from './saddles.js';
import { kitMat } from './dress.js';
import { height, offshore, fresh, shoreR, PLACES, CONE, noise } from './island.js';
import { addShade, reserve, reserved, pathAt } from './shade.js';
import { addLOD } from './world.js';
import { wipe } from './landpack.js';
import { bone, cloth, matter, oldWood } from './matter.js';
import { boulder, dice, stoneMat } from './rock.js';
import { bake } from './bake.js';
import { limestone } from './islerock.js';
import { coffer, hoard, oldGold, plank } from './coffer.js';
import { timber, driftwood } from './landwood.js';
import { tornSail } from './wreckage.js';
import { makeWeaponMesh } from './weapons.js';
import { MaskFind } from './maskfind.js';

const V = THREE.Vector3, UP = new V(0, 1, 0), v = (x = 0, y = 0, z = 0) => new V(x, y, z);
const { sin, cos, abs, min, max, hypot, sqrt, atan2, PI } = Math;
const ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const KNIGHT_SET = ['knighthelm', 'mailcoif', 'surcoat', 'knightplate', 'gauntlets', 'knightgreaves', 'sabatons'];

export const plain = g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); if (!g.attributes.normal) g.computeVertexNormals(); return g; };
export const hue = (g, c, f) => { g = plain(g); const p = g.attributes.position, A = new Float32Array(p.count * 3), q = new THREE.Color(c); for (let i = 0; i < p.count; i++) { const k = f ? f(p.getX(i), p.getY(i), p.getZ(i)) : 1; A.set([q.r * k, q.g * k, q.b * k], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(A, 3)); return g; };
const between = (g, a, b) => { const d = b.clone().sub(a); return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(a.x, a.y, a.z); };
/** a long bone from a to b: thin in the middle, knuckles at both ends */
export const longBone = (a, b, r, two = 0) => { const L = a.distanceTo(b), g = new THREE.LatheGeometry([[0, -.4], [.9, -.3], [1.55, .1], [1.5, .8], [1.0, 1.9], [.78, 3.6]].map(([w, y]) => new THREE.Vector2(w * r, y * r)).concat([.5].map(k => new THREE.Vector2(r * .72, L * k)), [[.80, 3.6], [1.0, 2.0], [1.45, .9], [1.5, .2], [.8, -.25], [0, -.35]].map(([w, y]) => new THREE.Vector2(w * r, L - y * r))), 11), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), e = max(0, 1 - min(y, L - y) / (r * 2.2)); p.setX(i, p.getX(i) * (1 + .35 * e)); } g.computeVertexNormals(); const l = [between(g, a, b)]; if (two) l.push(between(new THREE.CylinderGeometry(r * .42, r * .5, L * .94, 7).translate(r * 1.6, L / 2, 0), a, b)); return mergeGeometries(l.map(plain)); };
/** a skull that has looked at the sea for a few hundred years: brow, sockets, cheekbones, teeth, the jaw dropped a little. Looks along +z */
export function skull() {
  const g = new THREE.SphereGeometry(1, 40, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = ss(.1, .9, z), lo = ss(.05, -.75, y), X = x * .072 * (1 - .30 * lo * f - .10 * ss(.3, 1, y)), Y = y * .092 + .010 * ss(0, -1, z), Z = z * .094 - .012 * f * lo; let d = 0; for (const s of [-1, 1]) { const e = hypot((X - s * .031) / .019, (Y + .008) / .0165); d += .030 * ss(1.15, .45, e) * f; } d += .020 * ss(1, .3, hypot(X / .010, (Y + .040) / .015)) * f; const brow = .007 * exp_(-(((Y - .014) / .010) ** 2)) * f, cheek = .008 * exp_(-(((Y + .034) / .012) ** 2) - (((abs(X) - .050) / .014) ** 2)) * f, temple = -.008 * exp_(-(((abs(X) - .066) / .016) ** 2) - (((Y - .012) / .022) ** 2) - (((Z - .035) / .03) ** 2)); const k = 1 + temple / .07; p.setXYZ(i, X * k, Y, Z + brow + cheek - d); } g.computeVertexNormals();
  const L = [g], up = new THREE.TorusGeometry(.030, .0085, 7, 20, PI).rotateX(PI / 2).scale(1, 1.5, 1.15).translate(0, -.071, .046), jaw = new THREE.TorusGeometry(.038, .0095, 7, 22, PI).rotateX(PI / 2).scale(1, 1.6, 1.25).rotateX(.16).translate(0, -.104, .034); L.push(up, jaw); for (const s of [-1, 1]) L.push(new THREE.CylinderGeometry(.007, .010, .062, 7).rotateX(-.25).translate(s * .040, -.080, .022)); for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * PI; for (const [y, r, z, h] of [[-.081, .031, .046, .011], [-.095, .036, .040, .010]]) L.push(new THREE.BoxGeometry(.0052, h, .0045, 1, 1, 1).rotateY(PI / 2 - a).translate(cos(a) * r, y, z + sin(a) * r * 1.18)); } return mergeGeometries(L.map(plain));
}
const exp_ = Math.exp;
/** steel that has stood in salt air: bright where the rain runs, brown in every corner */
let STEEL; const steel = () => STEEL ??= matter('oldsteel', { color: '#aab0b6', metalness: .72, roughness: .44, side: THREE.DoubleSide }, 'float r=smoothstep(.40,.66,b*.45+c*.35+a*.2);q*=.62+.45*d;q=mix(q,mix(vec3(.15,.062,.028),vec3(.34,.165,.075),c*.6+d*.4),r*.80);q*=1.-.35*smoothstep(.60,.85,c);', .45, 24);
/** a sheet of metal over a shape in rings: [y, half width, half depth, z] */
export const plate = (rings, a0, a1, seg = 28, sub = 4) => { rings = rings.map(r => [r[0], r[1], r[2], r[3] || 0]); const P = [], I = [], S = [...rings.flatMap((r, i) => i ? Array.from({ length: sub }, (_, k) => r.map((v, j) => rings[i - 1][j] + (v - rings[i - 1][j]) * (k + 1) / sub)) : [r])], n = S.length; for (let i = 0; i < n; i++) for (let k = 0; k <= seg; k++) { const a = a0 + (a1 - a0) * k / seg, [y, w, d, z = 0] = S[i], rl = (i === 0 || i === n - 1) ? 1.03 : 1; P.push(sin(a) * w * rl, y, cos(a) * d * rl + z); } for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const a = i * (seg + 1) + k, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
const rivets = (l, r = .006) => l.map(([x, y, z]) => new THREE.SphereGeometry(r, 7, 5).translate(x, y, z));
/** a standing stone: split along flat faces, taller than wide, sunk into the ground */
const menhir = (seed, w, h, d) => { const g = boulder(seed, { detail: 4, n: 16, flat: 1, rough: .09, lo: .72 }), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = y * .5 + .5; p.setXYZ(i, p.getX(i) * w * (1.12 - .34 * t), y * h * .5, p.getZ(i) * d * (1.1 - .28 * t)); } g.computeVertexNormals(); return g.translate(0, h * .36, 0); };

export class RpgFinds {
  constructor(s) {
    this.s = s;
    this.c = s.c;
    this.group = new THREE.Group();
    s.group.add(this.group);
    this.got = { longsword: false, shield: false, knight: false, saddle: false, excalibur: false, corsair: false };
    this.seen = {};
    this.spots = {};
    this.pull = null;
    this.lidT = 0;
    this.glintT = 0;
    this.built = false;
    this.build();
  }

  /** deterministic search for a clean flat dry spot around (tx, tz) */
  findSpot(tx, tz, maxR, opt = {}) {
    const solids = this.c.solids || [];
    const sightSpots = Object.values(this.c.sights?.spots || {});
    const mine = Object.values(this.spots);
    const size = opt.size ?? 2.4, minIn = opt.minInland ?? -18, maxIn = opt.maxInland ?? -999, minY = opt.minY ?? 2.0, maxSlope = opt.maxSlope ?? .72;
    let best = null, score = 1e9;
    for (let i = 0; i < 320; i++) {
      const a = i * 2.39996, d = maxR * sqrt(i / 320), x = tx + cos(a) * d, z = tz + sin(a) * d;
      const off = offshore(x, z), fr = fresh(x, z), y = height(x, z);
      if (off > minIn || off < maxIn || fr < 6 || y < minY || hypot(x, z) < CONE.R + 18) continue;
      if (reserved(x, z, 3.2) || pathAt(x, z) > .16) continue;
      if (sightSpots.some(q => hypot(q.x - x, q.z - z) < 44)) continue;
      if (mine.some(q => hypot(q.x - x, q.z - z) < 80)) continue;
      if (solids.some(o => abs(o.x - x) < o.r + 4 && hypot(o.x - x, o.z - z) < o.r + 2.8)) continue;
      const hs = [0, 1, 2, 3, 4, 5].map(k => height(x + cos(k * 1.047) * size, z + sin(k * 1.047) * size));
      const sl = max(...hs) - min(...hs);
      if (sl > maxSlope) continue;
      const sc = sl + d * .006;
      if (sc < score) { score = sc; best = { x, y, z }; }
    }
    if (!best) best = { x: tx, y: height(tx, tz), z: tz };
    return best;
  }

  addMesh(g, m, p, live = false) {
    if (m.vertexColors && !g.attributes.color) g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
    const o = new THREE.Mesh(g, m);
    o.castShadow = o.receiveShadow = true;
    if (!live) { o.updateMatrix(); o.matrixAutoUpdate = false; }
    p.add(o);
    return o;
  }

  build() {
    if (this.built) return;
    this.built = true;
    const stoneM = this.stoneM = stoneMat(bake(), 'any', { color: '#b9ad99' }), boneM = this.boneM = bone(), ironM = this.ironM = steel(), goldM = oldGold();
    const hi = PLACES.find(p => p.id === 'high') || { x: -271, z: -212 };
    this.buildKnight(this.findSpot(hi.x - 105, hi.z - 85, 85, { size: 2.4, minInland: -22, minY: 6 }), stoneM, boneM, goldM, ironM);
    this.buildSaddle();
    const pale = limestone(bake(), false); this.buildExcalibur(this.findSpot(hi.x + 125, hi.z - 155, 85, { size: 2.8, minInland: -26, minY: 7 }), pale);
    const ca = 2.74, cr = shoreR(ca) - 28;
    this.buildCorsair(this.findSpot(cos(ca) * cr, sin(ca) * cr, 70, { size: 2.0, minInland: -18, maxInland: -58, minY: 1.8 }), pale);

    this.elder = new MaskFind(this);
    // clear grass/tufts where our landmarks stand
    const pts = Object.values(this.spots).filter(q => q !== this.spots.saddle);
    wipe((x, z, r) => pts.some(q => abs(q.x - x) < 4.5 && hypot(q.x - x, q.z - z) < 3.4 + r * .5));
    this.syncMeshes();
  }

  // ---- 1. the fallen knight: he sat down against a stone with his face to the sea, planted his lance, and that was that ----
  buildKnight(spot, stoneM, boneM, goldM, ironM) {
    const { x, y, z } = spot, yaw = atan2(-x, -z) + .45, c = this.c;
    this.spots.knight = { x, y, z, yaw }; reserve(x, z, 4.8); addShade(x, z, 3.2, .45); c.solids.push({ x, z, r: .95 });
    const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = yaw; this.group.add(G); const g0 = (a, b) => height(x + a * cos(yaw) + b * sin(yaw), z - a * sin(yaw) + b * cos(yaw)) - y;
    const rocks = [menhir(13, .62, 2.35, .30).rotateX(-.20).translate(0, 0, -.52), boulder(27, { detail: 3, n: 11, flat: .6 }).scale(.42, .34, .36).translate(-.92, .06, -.38), boulder(41, { detail: 3, n: 11, flat: .6 }).scale(.34, .26, .30).translate(.86, .04, -.52), boulder(55, { detail: 2, n: 9, flat: .5 }).scale(.2, .15, .2).translate(-.55, .05, .55)]; this.addMesh(mergeGeometries(rocks.map(plain)), stoneM, G);
    // the bones: hips on the ground, back against the stone, one knee up, hands in his lap
    const B = [], hip = v(0, .13, -.10), neck = v(.015, .66, -.24), spine = new THREE.CatmullRomCurve3([hip.clone().add(v(0, .04, -.03)), v(.01, .30, -.20), v(.02, .48, -.27), neck]); for (let i = 0; i < 17; i++) { const p = spine.getPoint(i / 16), s = 1.25 - i * .035; B.push(new THREE.CylinderGeometry(.017 * s, .019 * s, .024, 9).translate(p.x, p.y, p.z), new THREE.ConeGeometry(.008, .035, 5).rotateX(-2.0).translate(p.x, p.y - .004, p.z - .028 * s), new THREE.BoxGeometry(.055 * s, .007, .010).translate(p.x, p.y, p.z - .008)); }
    for (let i = 0; i < 10; i++) { const p = spine.getPoint(.97 - i * .058), w = [.055, .082, .102, .116, .124, .128, .126, .118, .104, .086][i], d = [.07, .10, .125, .14, .148, .15, .145, .12, .09, .06][i], dr = .02 + i * .010; for (const s of [-1, 1]) { const end = i > 7 ? .62 : 1, P = Array.from({ length: 8 }, (_, k) => { const a = k / 7 * PI * .92 * end; return v(p.x + s * sin(a) * w, p.y - dr * (1 - cos(a)) * 1.3, p.z + (1 - cos(a)) * d * .62 - .012); }); B.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 16, .0062, 6).scale(1, 1, 1)); } } B.push(plate([[.62, .014, .008], [.56, .021, .010], [.42, .015, .009], [.38, .006, .006]], -PI, PI, 10, 2).translate(.012, -.02, -.052));
    for (const s of [-1, 1]) { const w = new THREE.SphereGeometry(1, 18, 12, 0, PI * 2, 0, PI * .6), p = w.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * .072, p.getY(i) * .095, p.getZ(i) * .030); w.computeVertexNormals(); B.push(w.rotateX(.35).rotateY(s * .75).rotateZ(-s * .35).translate(s * .068, hip.y + .015, hip.z - .01)); } B.push(new THREE.TorusGeometry(.040, .011, 6, 14, PI).rotateZ(PI).rotateX(.5).translate(0, hip.y - .02, hip.z + .05), new THREE.ConeGeometry(.042, .10, 9).rotateX(PI + .25).translate(0, hip.y + .03, hip.z - .07));
    const arm = (s, el, wr) => { const sh = v(s * .165 + .015, .625, -.225); B.push(longBone(v(.015 + s * .02, .635, -.165), sh, .0075), longBone(sh, el, .0145), longBone(el, wr, .0095, 1), plate([[0, .058, .012], [-.07, .046, .010], [-.13, .010, .006]], -PI, PI, 10, 2).rotateX(-.2).translate(s * .10 + .015, .625, -.295)); for (let f = 0; f < 5; f++) { let a = wr.clone().add(v((f - 2) * .012, -.004, .012)); const dir = v((f - 2) * .10 - s * .25, -.30, 1).normalize(); for (const l of [.055, .034, .024, .017]) { const b = a.clone().addScaledVector(dir, l); if (b.y < .20) b.y = .20; B.push(longBone(a, b, .0036)); a = b; dir.y -= .25; dir.normalize(); } } };
    arm(-1, v(-.245, .375, -.10), v(-.09, .27, .10)); arm(1, v(.265, .36, -.12), v(.12, .265, .09));
    const leg = (s, kn, an, toe) => { B.push(longBone(v(s * .10, .11, -.08), kn, .019), longBone(kn, an, .0155, 1), new THREE.SphereGeometry(.024, 10, 8).scale(1, 1.1, .7).translate(kn.x, kn.y + .012, kn.z + .025)); B.push(new THREE.SphereGeometry(.028, 9, 7).scale(.8, .8, 1.3).translate(an.x, an.y - .012, an.z - .01)); for (let f = 0; f < 5; f++) { const a = an.clone().add(v((f - 2) * .012, -.01, .02)), b = a.clone().add(v(toe[0] + (f - 2) * .010, toe[1], toe[2]).multiplyScalar(.10)); B.push(longBone(a, b, .0045), longBone(b, b.clone().add(v(toe[0], toe[1] - .2, toe[2]).multiplyScalar(.045)), .0036)); } };
    leg(-1, v(-.17, .43, .22), v(-.19, .05, .44), [-.15, -.05, 1]); leg(1, v(.21, .10, .33), v(.30, .05, .72), [.3, .85, .45]); const sk = skull().scale(1.12, 1.12, 1.12).rotateX(.42).rotateZ(-.16).rotateY(.18).translate(.022, .79, -.185); B.push(sk); this.addMesh(mergeGeometries(B.map(plain)), boneM, G);
    // what he wore. It comes off in one go
    const A = this.knightArmorM = new THREE.Group(); G.add(A); const M = [], D = [];
    { const H = [plate([[.99, .100, .112], [.965, .110, .126], [.86, .112, .134], [.80, .110, .138], [.70, .104, .126], [.665, .118, .134]], -PI, PI, 40, 3)], cap = new THREE.CylinderGeometry(.100, .104, .012, 34).scale(1, 1, 1.12).translate(0, .995, 0); H.push(cap); for (const yy of [.872, .705]) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; H.push(new THREE.SphereGeometry(.0045, 6, 5).translate(sin(a) * .113, yy + .075 * (yy > .8 ? 1 : 0), cos(a) * .134)); } const dark = [new THREE.BoxGeometry(.150, .011, .06).translate(0, .858, .112)]; for (let i = 0; i < 12; i++) dark.push(new THREE.CylinderGeometry(.0042, .0042, .03, 7).rotateX(PI / 2).translate((i % 2 ? .035 : .055) * (i < 6 ? 1 : -1), .815 - (i % 6) * .019, .118)); const br = [new THREE.BoxGeometry(.017, .27, .006).translate(0, .835, .139), new THREE.BoxGeometry(.176, .015, .010).rotateX(0).translate(0, .874, .126), new THREE.BoxGeometry(.176, .008, .010).translate(0, .843, .130)]; const turnH = g => plain(g).translate(0, -.80, 0).rotateX(.40).rotateZ(-.15).rotateY(.18).translate(.024, .80, -.185); M.push(...H.map(turnH)); D.push(...dark.map(turnH)); this.addMesh(mergeGeometries(br.map(turnH)), goldM, A, true); }
    { const lay = g => plain(g).rotateX(-.30).translate(.012, .0, -.080), T = plate([[.17, .150, .120], [.24, .146, .125, .004], [.36, .172, .150, .010], [.48, .186, .158, .012], [.57, .172, .136, .004], [.625, .118, .100, -.005]], -1.62, 1.62, 40, 4), p = T.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + .014 * exp_(-((p.getX(i) / .035) ** 2))); T.computeVertexNormals(); M.push(lay(T), lay(plate([[.17, .152, .112], [.36, .176, .120], [.60, .140, .095]], PI - 1.60, PI + 1.60, 24, 3))); for (let i = 0; i < 3; i++) M.push(lay(plate([[.175 - i * .045, .152 + i * .010, .124 + i * .012], [.120 - i * .045, .162 + i * .010, .134 + i * .012]], -1.3, 1.3, 26, 2))); M.push(...rivets([-1, 1].flatMap(s => [.22, .33, .45, .55].map(yy => [s * (.150 + .02 * ss(.2, .4, yy)), yy, .035]))).map(lay)); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const r = .080 - i * .004, g = new THREE.SphereGeometry(r, 22, 8, 0, PI * 2, i ? .75 : 0, i ? .55 : 1.05).scale(1.05, 1, 1.12); M.push(plain(g).translate(0, -i * .028, 0).rotateZ(-s * (.55 + i * .10)).translate(s * (.180 + i * .012) + .012, .625, -.225)); }
    for (const s of [-1, 1]) { const kn = s < 0 ? v(-.17, .43, .22) : v(.21, .10, .33), an = s < 0 ? v(-.19, .05, .44) : v(.30, .05, .72); M.push(plain(new THREE.SphereGeometry(.058, 18, 8, 0, PI * 2, 0, 1.25).rotateX(s < 0 ? .7 : .25)).translate(kn.x, kn.y - .018, kn.z + .012), between(plain(plate([[.05, .040, .044], [.18, .046, .050], [.33, .034, .036]], -1.9, 1.9, 20, 3)), kn, an)); }
    this.addMesh(mergeGeometries(M.map(plain)), ironM, A, true); this.addMesh(mergeGeometries(D.map(plain)), new THREE.MeshStandardMaterial({ color: '#0b0a0a', roughness: 1 }), A, true);
    { // what is left of a surcoat over his knees
      const g = new THREE.PlaneGeometry(.44, .50, 18, 20), p = g.attributes.position, I = []; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i) + .25, t = Y / .5; p.setXYZ(i, X * (1 + .2 * t) + .02, .245 - .10 * t + .055 * max(0, -X) * 4 * sin(t * 2.6) + .014 * sin(X * 34 + t * 5) + .010 * noise(X * 20, t * 9), -.10 + t * .44); } for (let i = 0; i < g.index.count; i += 3) { const j = g.index.getX(i), t = (p.getZ(j) + .10) / .44; if (t > .45 && noise(p.getX(j) * 16 + 4, t * 7) < (t - .45) * 1.35) continue; I.push(g.index.getX(i), g.index.getX(i + 1), g.index.getX(i + 2)); } g.setIndex(I); g.computeVertexNormals(); this.addMesh(hue(g, '#ffffff', (X) => abs(X - .02) < .035 ? .55 : 1), cloth('#8d3b2e'), A, true); }
    // the sword across his knees: the very one she takes
    const sw = this.longswordM = makeWeaponMesh('longsword'); sw.position.set(-.34, .335, .115); sw.rotation.set(0, .12, -1.52, 'YXZ'); G.add(sw);
    // shield, lance with a rag of a pennant (that is what one sees from far off), and his box
    { const S = new THREE.Shape(); S.moveTo(-.25, .33); S.quadraticCurveTo(0, .40, .25, .33); S.quadraticCurveTo(.27, -.05, 0, -.40); S.quadraticCurveTo(-.27, -.05, -.25, .33); const g = new THREE.ExtrudeGeometry(S, { depth: .018, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 1, curveSegments: 14 }), p = g.attributes.position, u = g.attributes.uv, C = []; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i); p.setZ(i, p.getZ(i) - X * X * 1.1); u.setXY(i, Y * .9, X * 1.5); const chip = noise(X * 9 + 3, Y * 9) + .5 * noise(X * 30, Y * 30), k = chip > .80 ? [1.0, .92, .80] : abs(X) < .045 || abs(Y - .09) < .045 ? [1.25, 1.15, .92] : [.46, .13, .10]; C.push(...k); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const m = this.shieldM = this.addMesh(g, oldWood('#b7a58c', .9, true), G, true); m.position.set(-.80, .42, -.10); m.rotation.set(-.38, .55, .14, 'YXZ'); const boss = this.addMesh(hue(new THREE.SphereGeometry(.055, 18, 8, 0, 6.3, 0, 1.2).rotateX(PI / 2), '#fff'), ironM, m, true); boss.position.set(0, .05, .02); }
    { const L = this.addMesh(timber([v(0, -.3, 0), v(.01, 1.0, .01), v(-.01, 2.2, 0), v(.02, 3.35, -.01)], t => .024 - .008 * t, { seg: 8, rings: 12, seed: 6, rough: .08, torn: .05 }), driftwood(), G, true); L.position.set(.78, g0(.78, .1), -.05); L.rotation.set(-.07, 0, -.09); const n = 14, P = [], C = [], I = []; for (let i = 0; i <= n; i++) for (let k = 0; k <= 5; k++) { const t = i / n, w = .34 * (1 - .72 * t), rag = k === 5 || k === 0 ? .03 * noise(i * 1.7, k) : 0; P.push(t * .95, (k / 5 - .5) * w + rag - .10 * t * t, .06 * sin(t * 7)); C.push(...(k === 2 || k === 3 ? [1.3, 1.2, 1.0] : [.92, .88, .85])); } for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const a = i * 6 + k; if (i > 10 && (k + i) % 4 === 1) continue; I.push(a, a + 6, a + 1, a + 1, a + 6, a + 7); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); this.flag = this.addMesh(g, cloth('#9a4434'), L, true); this.flag.position.set(.02, 3.0, 0); this.flagP = Float32Array.from(P); }
    const C = this.knightBox = coffer({ W: .70, H: .28, D: .42, color: '#77654f', seed: 33, lidH: .14 }); C.G.position.set(1.12, g0(1.12, .42) - .02, .42); C.G.rotation.set(.02, -.45, .05); G.add(C.G); { const a = 1.12, b = .42; c.solids.push({ x: x + a * cos(yaw) + b * sin(yaw), z: z - a * sin(yaw) + b * cos(yaw), r: .36, h: .45 }); }
    addLOD({ x, z, r: 0, near: [G], d: 210 });
  }

  /** what is left of his horse: the saddle, a few steps off, where it slid down. Half in the ground, the cloth under it, and reins that lead away */
  buildSaddle() {
    const k = this.spots.knight, c = this.c; if (!k) return; let b = null, m = 1e9; for (let i = 0; i < 48; i++) { const a = k.yaw - .9 + i * 2.4, r = 5.1 + (i % 4) * .45, x = k.x + sin(a) * r, z = k.z + cos(a) * r, y = height(x, z); if (offshore(x, z) > -8 || fresh(x, z) < 4 || abs(y - k.y) > 1.6 || c.solids.some(o => o.r > 0 && hypot(o.x - x, o.z - z) < o.r + 1.5)) continue; const h = [0, 1, 2, 3, 4, 5].map(q => height(x + cos(q * 1.047) * .8, z + sin(q * 1.047) * .8)), e = max(...h) - min(...h) + (i < 12 ? 0 : .1); if (e < m) { m = e; b = { x, y, z }; } } if (!b) return;
    const { x, y, z } = b, yaw = atan2(k.x - x, k.z - z) + 1.1, G = this.saddleM = new THREE.Group(), g0 = (a, d) => height(x + a * cos(yaw) + d * sin(yaw), z - a * sin(yaw) + d * cos(yaw)) - y, Q = SADDLES[1], M = kitMat(), put = (g, p) => { const o = new THREE.Mesh(g, M); o.castShadow = o.receiveShadow = true; p.add(o); return o; }; this.spots.saddle = { x, y, z, yaw }; reserve(x, z, 1.5); addShade(x, z, 1.1, .35); G.position.set(x, y, z); G.rotation.y = yaw; this.group.add(G);
    const T = new THREE.Group(); T.rotation.set(.10, 0, 1.02); T.position.set(.02, .115, 0); G.add(T); put(saddleShape(Q), T).position.set(0, -1.70, 0); const st = put(saddleTread(Q), G); st.position.set(.30, g0(.62, .16) + .030, .10); st.rotation.set(-.35, .5, 1.50);
    { // cloth and reins lie on the ground, whatever it does there
      const P = [], C = [], I = [], N = 22, W = 16; for (let j = 0; j <= N; j++) for (let i = 0; i <= W; i++) { const u = i / W - .5, w = j / N - .5, a = u * .78 + .10 + .03 * sin(w * 9), d = w * .92 - .04 + .03 * sin(u * 11), f = .022 * noise(a * 9 + 3, d * 7) + .012 * sin(a * 17 + d * 6); P.push(a, g0(a, d) + .016 + max(0, f) + .05 * exp_(-((a + .05) ** 2 + d * d) * 14), d); const o = noise(a * 5 + 8, d * 5), cr = abs(u + .20) < .035 + .9 * (w + .18) ** 2 && abs(w + .18) < .17 || abs(w + .18) < .035 + .9 * (u + .20) ** 2 && abs(u + .20) < .17, t = .62 + .45 * o; C.push(...(cr ? [.34 * t, .29 * t, .21 * t] : [.140 * t, .050 * t, .036 * t]), 0); }
      for (let j = 0; j < N; j++) for (let i = 0; i < W; i++) { const u = abs(i / W - .47) * 2, w = abs(j / N - .48) * 2, e = max(u, w); if (e > .78 && noise(i * .9 + 2, j * .7) < (e - .78) * 3.2) continue; const a = j * (W + 1) + i; I.push(a, a + W + 1, a + 1, a + 1, a + W + 1, a + W + 2); }
      for (const s of [-1, 1]) { const b0 = P.length / 3, n = 26, L = s < 0 ? 1.45 : 1.10; for (let j = 0; j <= n; j++) { const t = j / n, a = -.16 - t * L * .80 + .10 * sin(t * 5 + s), d = .12 * s + t * L * .42 + .13 * sin(t * 4.2 + s * 2) * t, w = .011 * (j === n ? .3 : 1); for (const e of [-1, 1]) { P.push(a + e * w * .6, g0(a, d) + .020 + .05 * exp_(-t * 9), d + e * w); C.push(.070, .036, .022, 1); } if (j < n) { const q = b0 + j * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeVertexNormals(); put(g, G); }
    addLOD({ x, z, r: 0, near: [G], d: 90 }); wipe((px, pz, r) => abs(px - x) < 3 && hypot(px - x, pz - z) < .95 + r * .5);
  }

  // ---- 2. a sword in a stone, in a ring of older stones ----
  buildExcalibur(spot, stoneM) {
    const { x, y, z } = spot, c = this.c, q = dice(1717); this.spots.excalibur = { x, y, z }; reserve(x, z, 5.4); addShade(x, z, 4.0, .30); c.solids.push({ x, z, r: .88 });
    const G = new THREE.Group(); G.position.set(x, y, z); this.group.add(G); const rocks = [boulder(71, { detail: 5, n: 22, flat: .72, rough: .16, lo: .80, beds: 2.4 }).scale(1.12, 1.10, .98).translate(0, .30, 0), boulder(83, { detail: 3, n: 11, flat: .6 }).scale(.42, .36, .40).translate(.98, .08, .62), boulder(84, { detail: 3, n: 11, flat: .55 }).scale(.30, .26, .34).translate(-.86, .06, .74), boulder(85, { detail: 2, n: 10, flat: .5 }).scale(.22, .18, .2).translate(-.5, .05, -1.12)];
    for (let i = 0; i < 6; i++) { const a = i * 1.0472 + .42, r = 3.7 + q.r(-.2, .3), sx = cos(a) * r, sz = sin(a) * r, dy = height(x + sx, z + sz) - y, down = i === 2; if (i === 4) continue; const h = [2.7, 2.1, 2.4, 1.9, 0, 2.95][i], g = menhir(97 + i * 17, .52 + q.r(-.06, .10), h, .30); if (down) g.rotateX(-1.42).translate(0, .16, 0); else g.rotateX(q.r(-.10, .10)).rotateZ(q.r(-.09, .09)); rocks.push(g.rotateY(-a + PI / 2).translate(sx, dy, sz)); c.solids.push({ x: x + sx, z: z + sz, r: down ? .75 : .5, h: down ? .5 : h }); addShade(x + sx, z + sz, 1.5, .42); }
    const m = this.addMesh(mergeGeometries(rocks.map(plain)), stoneM, G); m.updateMatrixWorld(true); const ray = new THREE.Raycaster(v(0, 3, 0), v(0, -1, 0)), T = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial()), hit = ray.intersectObject(T)[0]; const top = this.stoneTop = hit ? hit.point.y : .9;
    // a split runs across the boulder where the blade went in
    this.addMesh(hue(new THREE.CylinderGeometry(.085, .11, .02, 14).scale(1.3, 1, .45).rotateY(.35).translate(0, top - .004, 0), '#4b4238'), stoneM, G);
    const ex = this.excaliburM = new THREE.Group(), w = makeWeaponMesh('excalibur'); w.rotation.x = PI; ex.add(w); G.add(ex); this.excaliburY0 = top + .62; ex.position.set(0, this.excaliburY0, 0); ex.rotation.set(.05, .35, -.04); addLOD({ x, z, r: 0, near: [G], d: 230 });
  }

  // ---- 3. the corsair's cache: under an overhang of beach rock, marked with an oar ----
  buildCorsair(spot, stoneM) {
    const { x, y, z } = spot, yaw = atan2(x, z) + PI + .25, c = this.c; this.spots.corsair = { x, y, z, yaw }; reserve(x, z, 3.8); addShade(x, z, 2.4, .42); c.solids.push({ x, z, r: .62 });
    const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = yaw; this.group.add(G); const at = (a, b) => [x + a * cos(yaw) + b * sin(yaw), z - a * sin(yaw) + b * cos(yaw)], g0 = (a, b) => height(...at(a, b)) - y;
    this.addMesh(mergeGeometries([boulder(131, { detail: 4, n: 14, flat: .82, beds: 3 }).scale(1.05, .95, .62).translate(-.12, .22, -.86), boulder(149, { detail: 4, n: 13, flat: .8, beds: 3 }).scale(.58, .62, .52).translate(.98, .12, -.42), boulder(163, { detail: 3, n: 12, flat: .7, beds: 2.5 }).scale(.50, .46, .48).translate(-1.02, .08, -.22), boulder(171, { detail: 2, n: 9, flat: .6 }).scale(.20, .17, .22).translate(.72, .05, .52)].map(plain)), stoneM, G); for (const [a, b, r] of [[-.12, -.9, .8], [.98, -.42, .5], [-1.02, -.22, .42]]) { const [X, Z] = at(a, b); c.solids.push({ x: X, z: Z, r, h: .8 }); }
    const C = coffer({ W: .90, H: .40, D: .52, color: '#65523f', seed: 47, bands: 3 }); C.G.position.set(0, g0(0, 0) - .05, .02); C.G.rotation.set(.05, .08, -.05); G.add(C.G); this.corsairLid = C.lid;
    // a coat folded by somebody who meant to come back for it, coins poured over it
    const L = this.corsairLoot = new THREE.Group(); C.G.add(L); { const g = new THREE.BoxGeometry(.50, .13, .34, 26, 5, 18), p = g.attributes.position, K = []; for (let i = 0; i < p.count; i++) { let X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); const e = max(abs(X) / .25, abs(Z) / .17), up = Y > 0; Y += up ? .022 * (noise(X * 11 + 3, Z * 11) - .5) - .035 * ss(.72, 1, e) + .010 * sin(X * 26 + 3 * noise(Z * 6, 2)) * ss(1, .4, e) : 0; X *= 1 - .04 * (up ? 1 : 0); p.setXYZ(i, X, Y, Z); const cuff = abs(Z - .02 + .05 * sin(X * 6)) < .010 && up, hem = abs(X - .13) < .012; const k = cuff || hem ? [3.6, 2.5, 1.0] : [1, 1, 1]; const s = .82 + .3 * noise(X * 14, Z * 14); K.push(k[0] * s, k[1] * s, k[2] * s); } g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.computeVertexNormals(); const m = this.addMesh(g, cloth('#2c4160'), L, true); m.position.set(-.13, .16, 0); const h = hoard(.13, 40, 12); h.position.set(.25, .06, .02); L.add(h); }
    { const o = this.addMesh(mergeGeometries([timber([v(0, -.35, 0), v(.02, .6, 0), v(0, 1.6, .01), v(-.01, 2.25, 0)], () => .026, { seg: 8, rings: 9, seed: 9, rough: .08 }), plank(.62, .16, .022, dice(5), 1).rotateZ(PI / 2).translate(-.01, 2.42, 0)].map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) n.deleteAttribute(k); return n; })), driftwood(), G, true); o.position.set(-1.35, g0(-1.35, .35), .35); o.rotation.set(.10, .5, .16); const sc = this.addMesh(tornSail(.55, .42, 21), cloth('#2b2a2e'), o, true); sc.position.set(.30, 2.18, 0); }
    addLOD({ x, z, r: 0, near: [G], d: 170 });
  }

  syncMeshes() {
    if (this.longswordM) this.longswordM.visible = !this.got.longsword;
    if (this.shieldM) this.shieldM.visible = !this.got.shield;
    if (this.knightArmorM) this.knightArmorM.visible = !this.got.knight;
    if (this.saddleM) this.saddleM.visible = !this.got.saddle;
    if (this.knightBox) this.knightBox.lid.rotation.x = this.got.knight ? -1.7 : 0;
    if (this.excaliburM) {
      this.excaliburM.visible = !this.got.excalibur;
      if (!this.pull) this.excaliburM.position.set(0, this.excaliburY0, 0);
    }
    if (this.corsairLoot) this.corsairLoot.visible = !this.got.corsair;
    if (this.corsairLid) {
      this.lidT = this.got.corsair ? 1 : 0;
      this.corsairLid.rotation.x = -1.65 * this.lidT;
    }
  }

  // ---- interactions ----
  takeLongsword() {
    if (this.got.longsword) return;
    const s = this.s, c = this.c;
    this.got.longsword = true;
    this.seen.knight = true;
    if (this.longswordM) this.longswordM.visible = false;
    s.lootcard.take(() => s.add('longsword'));
    if (s.ward && !s.ward.w.weapon) s.ward.equip('longsword');
    c.sound.chime?.(.08);
    c.sound.rustle?.();
    c.toast('He kept it sharp to the end.', 2800);
    s.save();
  }

  takeShield() {
    if (this.got.shield) return; const s = this.s, c = this.c, p = this.spots.knight; this.got.shield = this.seen.knight = true; this.syncMeshes(); s.busy = .6; s.hands?.take?.(p.x, p.y + .4, p.z, () => { }, 'open'); s.lootcard.take(() => { s.add('kiteshield'); s.lootcard.note({ id: 'kiteshield', n: 0, tags: ['▲ Strong guard', '▲ Parry'] }); }); c.sound.thud?.(); c.toast('His shield. Every dent is a day he came home.', 3800); s.save();
  }

  takeKnightArmour() {
    if (this.got.knight) return;
    const s = this.s, c = this.c;
    this.got.knight = true;
    this.seen.knight = true;
    this.syncMeshes(); c.sound.creak?.(); s.busy = .8; s.hands?.take?.(this.spots.knight.x, this.spots.knight.y + .6, this.spots.knight.z, () => { }, 'open');
    s.lootcard.take(() => { for (const id of KNIGHT_SET) { s.ward?.got(id, true, true); s.lootcard.note(id); } }, { title: 'The knight’s armour' });
    c.sound.tada?.(false);
    c.toast('He won’t be needing it. I’ll try it on later.', 3200);
    s.save();
  }

  takeSaddle() {
    if (this.got.saddle) return; const s = this.s, c = this.c, p = this.spots.saddle; this.got.saddle = this.seen.saddle = true; s.busy = .9; s.hands?.take?.(p.x, p.y + .25, p.z, () => this.syncMeshes(), 'open'); s.lootcard.take(() => s.add('sd_knight')); c.sound.creak?.(); c.sound.thud?.(); c.toast('His saddle. It goes on from a horse’s own page.', 3400); s.save();
  }

  pullExcalibur() {
    if (this.got.excalibur || this.pull) return;
    const s = this.s, c = this.c, p = this.spots.excalibur, R = c.rider;
    this.seen.excalibur = true;
    if (R) R.yaw = atan2(p.x - R.pos.x, p.z - R.pos.z);
    s.busy = 1.1;
    this.pull = { t: 0, dur: 1.1 };
    c.sound.creak?.();
    s.hands?.take?.(p.x, p.y + 1.25, p.z, () => {}, 'open');
  }

  openCorsair() {
    if (this.got.corsair) return;
    const s = this.s, c = this.c, p = this.spots.corsair;
    this.got.corsair = true;
    this.seen.corsair = true;
    s.busy = .85;
    c.sound.creak?.();
    s.hands?.take?.(p.x, p.y + .36, p.z, () => {
      if (this.corsairLoot) this.corsairLoot.visible = false;
      s.lootcard.take(() => { s.ward?.got('corsaircoat', true); s.lootcard.note('corsaircoat'); s.add('gold', 12); s.add('bandage', 2); }, { title: 'The corsair’s chest', wait: 250 });
      c.sound.chime?.(.12);
      c.toast('A corsair who folded his bandages.', 2800);
      s.save();
    }, 'open');
  }

  actions(near, R) {
    this.elder.actions(near, R);
    const k = this.spots.knight;
    if (k && abs(k.x - R.x) < 4 && abs(k.z - R.z) < 4) {
      if (!this.got.longsword) near(k.x, k.z, 2.4, 'Take the knight’s sword', () => this.takeLongsword());
      if (!this.got.shield) near(k.x, k.z, 2.5, 'Take the knight’s shield', () => this.takeShield());
      if (!this.got.knight) near(k.x, k.z, 2.6, 'Take the knight’s armour', () => this.takeKnightArmour());
    }
    const sd = this.spots.saddle;
    if (sd && !this.got.saddle && abs(sd.x - R.x) < 3 && abs(sd.z - R.z) < 3) near(sd.x, sd.z, 2.0, 'Take the old saddle', () => this.takeSaddle());
    const e = this.spots.excalibur;
    if (e && !this.got.excalibur && !this.pull && abs(e.x - R.x) < 4 && abs(e.z - R.z) < 4) {
      near(e.x, e.z, 2.3, 'Pull the sword', () => this.pullExcalibur());
    }
    const co = this.spots.corsair;
    if (co && !this.got.corsair && abs(co.x - R.x) < 4 && abs(co.z - R.z) < 4) {
      near(co.x, co.z, 2.1, 'Open the corsair’s chest', () => this.openCorsair());
    }
  }

  update(dt, t) {
    const s = this.s, c = this.c, me = c.me(); this.elder.update(me); this.elder.scare(me, dt); this.horseless(me, dt);
    for (const id of ['knight', 'excalibur', 'corsair']) {
      const p = this.spots[id];
      if (p && !this.seen[id] && hypot(p.x - me.x, p.z - me.z) < 44) {
        this.seen[id] = true;
        const done = { knight: this.got.knight, excalibur: this.got.excalibur, corsair: this.got.corsair }[id]; if (!done && c.playing()) c.toast({ knight: 'A red rag on a pole, and somebody sitting under it. Very still.', excalibur: 'Stones in a ring. Something long and thin stands up in the middle one.', corsair: 'An oar, planted upright in the sand. Oars don’t do that by themselves.' }[id], 4200);
      }
    }

    if (this.flag && this.spots.knight && hypot(this.spots.knight.x - me.x, this.spots.knight.z - me.z) < 90) { const p = this.flag.geometry.attributes.position, P = this.flagP; for (let i = 0; i < p.count; i++) { const u = P[i * 3], w = u * u; p.setZ(i, (.16 * sin(u * 6 - t * 4.2) + .05 * sin(u * 13 - t * 7)) * u * 1.1); p.setY(i, P[i * 3 + 1] + .05 * sin(t * 1.7 + u * 3) * w); } p.needsUpdate = true; }
    // Excalibur sunlit shimmer particles when player is within 18m
    const ex = this.spots.excalibur;
    if (ex && !this.got.excalibur && !this.pull) {
      const d = hypot(ex.x - me.x, ex.z - me.z);
      if (d < 18 && (this.glintT -= dt) <= 0) {
        this.glintT = .28 + Math.random() * .24;
        const a = Math.random() * PI * 2, r = .08 + Math.random() * .42;
        c.fx?.emit(ex.x + cos(a) * r, ex.y + .78 + Math.random() * .75, ex.z + sin(a) * r, (Math.random() - .5) * .12, .24 + Math.random() * .22, (Math.random() - .5) * .12, .032, 1.25, [2.6, 2.15, 1.0], .85, -.05);
      }
    }

    // smooth two-handed heave lifting Excalibur from the boulder
    if (this.pull && this.excaliburM) {
      this.pull.t += dt;
      const u = min(1, this.pull.t / this.pull.dur);
      const lift = u < .35 ? ss(0, .35, u) * .10 : .10 + ss(.35, 1, u) ** 1.4 * .95;
      const shake = u < .45 ? sin(t * 48) * .014 * (1 - u / .45) : 0;
      this.excaliburM.position.set(shake, this.excaliburY0 + lift, 0);
      if (u >= 1) {
        this.pull = null;
        this.got.excalibur = true;
        this.excaliburM.visible = false;
        for (let i = 0; i < 24; i++) {
          const a = i / 24 * PI * 2, sp = .7 + Math.random() * 1.4;
          c.fx?.emit(ex.x, ex.y + 1.15, ex.z, cos(a) * sp, .8 + Math.random() * 1.6, sin(a) * sp, .048, 1.3, [2.8, 2.3, 1.0], .95, 1.2);
        }
        s.lootcard.take(() => s.add('excalibur'));
        s.ward?.equip('excalibur');
        s.tool = 'excalibur';
        s.deeds?.hit?.('excalibur');
        c.sound.tada?.(true);
        c.sound.chime?.(.2);
        c.toast('It came free. Of course it did.', 4000);
        s.save();
      }
    }

    // smooth corsair chest lid opening
    if (this.got.corsair && this.corsairLid && this.lidT < 1) {
      this.lidT = min(1, this.lidT + dt * 2.6);
      this.corsairLid.rotation.x = -1.65 * ss(0, 1, this.lidT);
    }
  }

  /** he had a horse. She thinks of it when she stands there, or some day later if she was here before there was a saddle to see */
  horseless(me, dt) {
    const p = this.spots.saddle, s = this.s, c = this.c; if (!p || this.got.saddle || !c.playing() || s.rest) return; const d = hypot(p.x - me.x, p.z - me.z);
    if (d < 4.5 && !this.seen.saddle && c.mode() === 'walk') { this.seen.saddle = true; c.toast('A saddle, and no horse. The girth isn’t torn. Somebody undid it.', 4600); }
    else if (this.got.knight && !this.seen.saddle && !s.flags.horseless && d > 60 && (this.hlT = (this.hlT ?? 240) - dt) < 0) { s.flag('horseless'); c.toast('A knight, and no horse. I took his armour and never looked round for the saddle.', 4800); }
  }

  // ---- compass & map markers ----
  marks(add) {
    this.elder.marks(add);
    const k = this.spots.knight;
    if (k && this.seen.knight && (!this.got.longsword || !this.got.shield || !this.got.knight)) add('stones', k.x, k.z, 'Fallen knight', '#d8cfc0', 2);
    const sd = this.spots.saddle;
    if (sd && !this.got.saddle && (this.seen.saddle || this.s.flags.horseless)) add('stones', sd.x, sd.z, 'The knight’s saddle', '#c9a27a', 2);
    const e = this.spots.excalibur;
    if (e && this.seen.excalibur && !this.got.excalibur) add('goal', e.x, e.z, 'Sword in the stone', '#ffd966', 2);
    const co = this.spots.corsair;
    if (co && this.seen.corsair && !this.got.corsair) add('crate', co.x, co.z, 'Corsair’s cache', '#f0b860', 2);
  }

  mapMarks() {
    const out = this.elder.mapMarks();
    const k = this.spots.knight;
    if (k && this.seen.knight) out.push({ k: 'stones', x: k.x, z: k.z, name: 'Fallen knight', col: '#7c7870' });
    const e = this.spots.excalibur;
    if (e && this.seen.excalibur) out.push({ k: 'goal', x: e.x, z: e.z, name: 'Sword in the stone', col: '#c69a2e' });
    const co = this.spots.corsair;
    if (co && this.seen.corsair) out.push({ k: 'crate', x: co.x, z: co.z, name: 'Corsair’s cache', col: '#34587c' });
    return out;
  }

  // ---- backwards-compatible save persistence ----
  data() {
    return { got: { ...this.got }, seen: { ...this.seen }, elder: this.elder.data() };
  }

  load(d) {
    if (!d || typeof d !== 'object') return;
    if (d.got) {
      this.got.longsword = !!d.got.longsword;
      this.got.shield = !!d.got.shield;
      this.got.knight = !!d.got.knight;
      this.got.saddle = !!d.got.saddle;
      this.got.excalibur = !!d.got.excalibur;
      this.got.corsair = !!d.got.corsair;
    }
    if (d.seen && typeof d.seen === 'object') this.seen = { ...d.seen };
    this.elder.load(d.elder); this.syncMeshes();
  }
}
