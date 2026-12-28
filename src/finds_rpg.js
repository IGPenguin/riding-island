// Legendary island finds: the Fallen Knight's skeleton & rusted plate, Excalibur in the Stone, and the Corsair's cache.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore, fresh, shoreR, PLACES, CONE, noise } from './island.js';
import { addShade, reserve, reserved, pathAt } from './shade.js';
import { addLOD } from './world.js';
import { wipe } from './landpack.js';
import { bone, fieldstone, oldWood } from './matter.js';

const V = THREE.Vector3, UP = new V(0, 1, 0), v = (x = 0, y = 0, z = 0) => new V(x, y, z);
const { sin, cos, abs, min, max, hypot, sqrt, atan2, PI } = Math;
const ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const KNIGHT_SET = ['knighthelm', 'mailcoif', 'surcoat', 'knightplate', 'gauntlets', 'knightgreaves', 'sabatons'];

/** prepare geometry for merging with flat vertex colours (drops uv unless keepUv) */
function tinted(g, fn, keepUv = false) {
  g = g.index ? g.toNonIndexed() : g;
  if (!keepUv) g.deleteAttribute('uv');
  g.computeVertexNormals();
  const p = g.attributes.position, n = p.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const q = fn(p.getX(i), p.getY(i), p.getZ(i), i);
    c[i * 3] = q[0]; c[i * 3 + 1] = q[1]; c[i * 3 + 2] = q[2];
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}

function rgb(hex, k = 1) {
  const c = new THREE.Color(hex);
  return [c.r * k, c.g * k, c.b * k];
}

function rod(r0, r1, a, b, seg = 7) {
  const d = b.clone().sub(a), l = d.length() || .001;
  return new THREE.CylinderGeometry(r1, r0, l, seg)
    .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()))
    .translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}

/** organic mossy boulder or standing stone slab */
function carvedRock(w, h, d, seed, moss = .55) {
  const g = new THREE.BoxGeometry(w, h, d, 4, 6, 3), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), t = Y / h + .5;
    const rx = abs(X) / (w * .5), rz = abs(Z) / (d * .5), cn = max(0, rx + rz - 1.25) ** 1.4;
    const taper = 1 - .18 * t * t + .14 * (noise(Y * 2.1 + seed, X * 1.9 + seed) - .5);
    const chip = .10 * (noise(X * 3.4 + seed * 2, Y * 2.8 + Z * 3.1) - .5);
    p.setXYZ(i, X * taper * (1 - .28 * cn) + chip * w * .35, Y - ss(.75, 1, t) * h * .08 * (rx * rx + rz * rz), Z * taper * (1 - .24 * cn) + chip * d * .35);
  }
  return tinted(g, (X, Y, Z) => {
    const t = Y / h + .5, n = noise(X * 3.2 + seed, Y * 2.4 + Z * 3.2);
    const m = ss(.38, .68, noise(X * 1.8 + seed * 3, Z * 1.8 + Y * .9)) * moss * (1 - .35 * t);
    const b = rgb('#8a8478', .74 + .42 * n), g_ = rgb('#4e602c', .92);
    return [b[0] + (g_[0] - b[0]) * m, b[1] + (g_[1] - b[1]) * m, b[2] + (g_[2] - b[2]) * m];
  });
}

/** build a sword geometry pointing along +y (pommel at y=0, tip at y=len) */
function swordGeo(len, wide, guardW, bladeHex, guardHex, gripHex, goldFuller = false) {
  const L = [], bl = rgb(bladeHex), gd = rgb(guardHex), gr = rgb(gripHex), fl = rgb('#e5c35e');
  const gripL = len * .22;
  // pommel
  L.push(tinted(new THREE.OctahedronGeometry(.032, 1).scale(1, .85, .65).translate(0, .02, 0), () => gd));
  // grip
  L.push(tinted(new THREE.CylinderGeometry(.016, .018, gripL, 8).translate(0, .02 + gripL * .5, 0), (_, y) => {
    const k = .82 + .18 * sin(y * 180);
    return [gr[0] * k, gr[1] * k, gr[2] * k];
  }));
  // crossguard
  const gy = .02 + gripL;
  L.push(tinted(new THREE.BoxGeometry(guardW, .026, .034, 6, 1, 1), (x) => {
    const k = 1 - .15 * abs(x) / (guardW * .5);
    return [gd[0] * k, gd[1] * k, gd[2] * k];
  }).translate(0, gy, 0));
  for (const s of [-1, 1]) {
    L.push(tinted(new THREE.SphereGeometry(.019, 6, 5).translate(s * guardW * .52, gy + (goldFuller ? .012 : 0), 0), () => gd));
  }
  // tapered diamond blade
  const b0 = gy + .014, bL = len - b0, P = [], I = [], segs = 10;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, y = b0 + bL * t;
    const w = wide * (t < .84 ? 1 - .24 * t : max(.001, (1 - t) / .16 * .80));
    const th = .012 * (1 - .75 * t);
    P.push(-w, y, 0, 0, y, th, w, y, 0, 0, y, -th);
  }
  for (let i = 0; i < segs; i++) for (let k = 0; k < 4; k++) {
    const a = i * 4 + k, b = i * 4 + (k + 1) % 4;
    I.push(a, a + 4, b, b, a + 4, b + 4);
  }
  const bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  bg.setIndex(I);
  L.push(tinted(bg, (x, y) => {
    const fuller = goldFuller && abs(x) < wide * .28 && y < b0 + bL * .72;
    const k = .88 + .18 * ss(b0, b0 + bL, y);
    const c = fuller ? fl : bl;
    return [c[0] * k, c[1] * k, c[2] * k];
  }));
  return mergeGeometries(L);
}

export class RpgFinds {
  constructor(s) {
    this.s = s;
    this.c = s.c;
    this.group = new THREE.Group();
    s.group.add(this.group);
    this.got = { longsword: false, knight: false, excalibur: false, corsair: false };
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
    const o = new THREE.Mesh(g, m);
    o.castShadow = o.receiveShadow = true;
    if (!live) { o.updateMatrix(); o.matrixAutoUpdate = false; }
    p.add(o);
    return o;
  }

  build() {
    if (this.built) return;
    this.built = true;
    const stoneM = this.stoneM = fieldstone();
    const boneM = this.boneM = bone();
    const woodM = this.woodM = oldWood('#6a5642', .90, true);
    const ironM = this.ironM = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .78, roughness: .42, side: THREE.DoubleSide });
    const goldM = this.goldM = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .88, roughness: .22, side: THREE.DoubleSide });

    const hi = PLACES.find(p => p.id === 'high') || { x: -271, z: -212 };
    this.buildKnight(this.findSpot(hi.x - 105, hi.z - 85, 85, { size: 2.4, minInland: -22, minY: 6 }), stoneM, boneM, woodM, ironM);
    this.buildExcalibur(this.findSpot(hi.x + 125, hi.z - 155, 85, { size: 2.8, minInland: -26, minY: 7 }), stoneM, goldM);
    const ca = 2.74, cr = shoreR(ca) - 28;
    this.buildCorsair(this.findSpot(cos(ca) * cr, sin(ca) * cr, 70, { size: 2.0, minInland: -18, maxInland: -58, minY: 1.8 }), stoneM, woodM, ironM);

    // clear grass/tufts where our 3 landmarks stand
    const pts = Object.values(this.spots);
    wipe((x, z, r) => pts.some(q => abs(q.x - x) < 4.5 && hypot(q.x - x, q.z - z) < 3.4 + r * .5));
    this.syncMeshes();
  }

  // ---- 1. The Fallen Knight's Skeleton ----
  buildKnight(spot, stoneM, boneM, woodM, ironM) {
    const { x, y, z } = spot, yaw = atan2(-x, -z) + .45;
    this.spots.knight = { x, y, z, yaw };
    reserve(x, z, 4.8);
    addShade(x, z, 3.2, .45);
    this.c.solids.push({ x, z, r: .95 });

    const G = new THREE.Group();
    G.position.set(x, y, z);
    G.rotation.y = yaw;
    this.group.add(G);

    // mossy ancient stone slab + tumbled stones
    const stones = [
      carvedRock(1.05, 1.55, .36, 13, .62).rotateX(-.14).translate(0, .64, -.34),
      carvedRock(.72, .34, .58, 27, .70).rotateY(.4).translate(-.76, .12, -.16),
      carvedRock(.54, .28, .44, 41, .58).rotateY(-.5).translate(.82, .08, -.28),
      carvedRock(1.48, .16, 1.24, 53, .45).translate(0, .02, .12),
    ];
    this.addMesh(mergeGeometries(stones), stoneM, G);

    // articulated weathered bone skeleton slumped sitting against the slab
    const bCol = () => rgb('#dfd5be', .92);
    const sk = [
      // skull tilted slightly forward
      tinted(new THREE.SphereGeometry(.115, 10, 8).scale(.92, 1.08, 1.02).translate(.02, .94, -.04), bCol),
      tinted(new THREE.BoxGeometry(.10, .075, .10).translate(.02, .85, .02), bCol),
      // spine & pelvis
      tinted(rod(.038, .032, v(0, .20, -.12), v(.01, .82, -.16), 7), bCol),
      tinted(new THREE.BoxGeometry(.28, .11, .16).translate(0, .18, -.05), bCol),
      // ribcage
      ...[0, 1, 2, 3, 4].map(i => tinted(new THREE.TorusGeometry(.135 - i * .008, .016, 5, 12, PI * 1.45).rotateX(PI / 2 + .18).rotateZ(-.72).translate(0, .72 - i * .075, -.07), bCol)),
      // clavicles & arms resting across lap
      tinted(rod(.018, .016, v(-.17, .76, -.12), v(.17, .76, -.12), 6), bCol),
      tinted(rod(.024, .020, v(-.18, .74, -.12), v(-.27, .46, -.02), 6), bCol),
      tinted(rod(.020, .017, v(-.27, .46, -.02), v(-.08, .31, .18), 6), bCol),
      tinted(rod(.024, .020, v(.18, .74, -.12), v(.26, .45, .00), 6), bCol),
      tinted(rod(.020, .017, v(.26, .45, .00), v(.11, .30, .20), 6), bCol),
      // legs outstretched / bent slightly on the stone plinth
      tinted(rod(.032, .026, v(-.11, .17, -.02), v(-.22, .16, .38), 6), bCol),
      tinted(rod(.025, .020, v(-.22, .16, .38), v(-.29, .10, .76), 6), bCol),
      tinted(rod(.032, .026, v(.11, .17, -.02), v(.24, .18, .36), 6), bCol),
      tinted(rod(.025, .020, v(.24, .18, .36), v(.16, .10, .74), 6), bCol),
    ];
    this.addMesh(mergeGeometries(sk), boneM, G);

    // rusted great helm & iron cuirass worn by the skeleton (hidden when looted)
    const ir = (_, y) => {
      const r = ss(.2, .8, noise(y * 16, 7)) * .4;
      const a = rgb('#767c82'), b = rgb('#62402b');
      return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r, a[2] + (b[2] - a[2]) * r];
    };
    const br = () => rgb('#b58e40');
    const arm = [
      // great helm sitting askew on the skull
      tinted(new THREE.CylinderGeometry(.125, .132, .25, 14).rotateZ(.12).rotateX(.18).translate(.03, .95, -.02), ir),
      tinted(new THREE.BoxGeometry(.024, .21, .02).rotateZ(.12).rotateX(.18).translate(.03, .95, .108), br),
      tinted(new THREE.BoxGeometry(.18, .024, .02).rotateZ(.12).rotateX(.18).translate(.03, .95, .106), br),
      // rusted iron cuirass over ribcage
      tinted(new THREE.CylinderGeometry(.175, .155, .44, 12).scale(1.12, 1, .82).rotateX(.14).translate(0, .54, -.06), ir),
      // shoulder pauldrons
      tinted(new THREE.SphereGeometry(.095, 10, 6, 0, PI * 2, 0, PI * .62).rotateZ(.5).translate(-.20, .74, -.10), ir),
      tinted(new THREE.SphereGeometry(.095, 10, 6, 0, PI * 2, 0, PI * .62).rotateZ(-.5).translate(.20, .74, -.10), ir),
    ];
    this.knightArmorM = this.addMesh(mergeGeometries(arm), ironM, G, true);

    // gleaming knight's longsword resting across the skeleton's lap (hidden when looted)
    const swG = swordGeo(1.12, .036, .24, '#c4ccd4', '#868d94', '#462c1b', false);
    this.longswordM = this.addMesh(swG, ironM, G, true);
    this.longswordM.position.set(-.44, .34, .24);
    this.longswordM.rotation.set(.18, -.28, -1.46);

    // old weathered chest beside the slab
    const ch = [
      tinted(new THREE.BoxGeometry(.64, .34, .38).translate(.88, .17, .24), () => rgb('#6b5642'), true),
      tinted(new THREE.CylinderGeometry(.19, .19, .64, 10, 1, false, 0, PI).rotateZ(PI / 2).translate(.88, .34, .24), () => rgb('#5d4a38'), true),
    ];
    this.addMesh(mergeGeometries(ch), woodM, G);
    const chIron = [
      tinted(new THREE.BoxGeometry(.045, .36, .40).translate(.68, .18, .24), ir),
      tinted(new THREE.BoxGeometry(.045, .36, .40).translate(1.08, .18, .24), ir),
      tinted(new THREE.BoxGeometry(.09, .08, .03).translate(.88, .31, .435), ir),
    ];
    this.addMesh(mergeGeometries(chIron), ironM, G);

    addLOD({ x, z, r: 0, near: [G], d: 135 });
  }

  // ---- 2. Excalibur in the Stone ----
  buildExcalibur(spot, stoneM, goldM) {
    const { x, y, z } = spot;
    this.spots.excalibur = { x, y, z };
    reserve(x, z, 5.4);
    addShade(x, z, 4.0, .38);
    this.c.solids.push({ x, z, r: .88 });

    const G = new THREE.Group();
    G.position.set(x, y, z);
    this.group.add(G);

    // central carved mossy altar boulder + three weathered standing stones
    const rocks = [
      carvedRock(1.38, .92, 1.18, 71, .68).translate(0, .36, 0),
      carvedRock(.86, .34, .78, 83, .75).rotateY(.6).translate(.42, .12, .38),
    ];
    for (let i = 0; i < 3; i++) {
      const a = i * (PI * 2 / 3) + .42, r = 3.35, sx = cos(a) * r, sz = sin(a) * r;
      const h = 2.05 + .45 * noise(i * 5, 19), dy = height(x + sx, z + sz) - y;
      rocks.push(carvedRock(.78, h, .42, 97 + i * 17, .64).rotateX((noise(i, 4) - .5) * .16).rotateY(-a + PI / 2).translate(sx, dy + h * .44, sz));
      this.c.solids.push({ x: x + sx, z: z + sz, r: .52 });
      addShade(x + sx, z + sz, 1.5, .42);
    }
    this.addMesh(mergeGeometries(rocks), stoneM, G);

    // Excalibur driven vertically halfway into the boulder (pommel up, tip buried in stone)
    const exG = swordGeo(1.56, .048, .34, '#dce3ea', '#e6c25a', '#2b2434', true);
    exG.rotateX(PI); // tip pointing down (-y), pommel at y = 0 -> tip at y = -1.56
    this.excaliburM = this.addMesh(exG, goldM, G, true);
    this.excaliburY0 = 1.64; // blade enters boulder at y ~ .82 (halfway into stone)
    this.excaliburM.position.set(0, this.excaliburY0, 0);
    this.excaliburM.rotation.set(.03, .35, -.02);

    addLOD({ x, z, r: 0, near: [G], d: 150 });
  }

  // ---- 3. Corsair's Cache ----
  buildCorsair(spot, stoneM, woodM, ironM) {
    const { x, y, z } = spot, yaw = atan2(x, z) + PI + .25;
    this.spots.corsair = { x, y, z, yaw };
    reserve(x, z, 3.8);
    addShade(x, z, 2.4, .42);
    this.c.solids.push({ x, z, r: .68 });

    const G = new THREE.Group();
    G.position.set(x, y, z);
    G.rotation.y = yaw;
    this.group.add(G);

    // coastal boulders cradling the chest + barnacle clusters
    const rocks = [
      carvedRock(1.45, .86, .95, 131, .35).rotateY(.2).translate(-.10, .34, -.66),
      carvedRock(.82, .56, .74, 149, .30).rotateY(-.5).translate(.76, .20, -.32),
      carvedRock(.64, .34, .60, 163, .28).rotateY(.7).translate(-.78, .12, -.12),
    ];
    this.addMesh(mergeGeometries(rocks), stoneM, G);

    // chest base
    const baseW = [
      tinted(new THREE.BoxGeometry(.82, .05, .48).translate(0, .03, 0), () => rgb('#66513d'), true),
      tinted(new THREE.BoxGeometry(.82, .38, .04).translate(0, .22, .22), () => rgb('#6f5944'), true),
      tinted(new THREE.BoxGeometry(.82, .38, .04).translate(0, .22, -.22), () => rgb('#64503c'), true),
      tinted(new THREE.BoxGeometry(.04, .38, .44).translate(-.39, .22, 0), () => rgb('#695440'), true),
      tinted(new THREE.BoxGeometry(.04, .38, .44).translate(.39, .22, 0), () => rgb('#695440'), true),
    ];
    this.addMesh(mergeGeometries(baseW), woodM, G);
    const straps = [
      tinted(new THREE.BoxGeometry(.05, .41, .50).translate(-.26, .21, 0), () => rgb('#52565b')),
      tinted(new THREE.BoxGeometry(.05, .41, .50).translate(.26, .21, 0), () => rgb('#52565b')),
      tinted(new THREE.BoxGeometry(.10, .09, .03).translate(0, .35, .248), () => rgb('#b89242')),
      // pale barnacles clinging to the lower corners
      ...[[-.36, .09, .24], [-.32, .14, .24], [.34, .08, .24], [.41, .11, .14], [-.41, .12, -.10]].map(([bx, by, bz]) =>
        tinted(new THREE.ConeGeometry(.026, .032, 6).rotateX(bz > .2 ? PI / 2 : 0).translate(bx, by, bz), () => rgb('#d8d2c0'))
      ),
    ];
    this.addMesh(mergeGeometries(straps), ironM, G);

    // hinged chest lid
    const lidPivot = this.corsairLid = new THREE.Group();
    lidPivot.position.set(0, .41, -.24);
    G.add(lidPivot);
    const lidWood = [
      tinted(new THREE.CylinderGeometry(.24, .24, .84, 12, 1, false, 0, PI).rotateZ(PI / 2).scale(1, .68, 1).translate(0, 0, .24), () => rgb('#6c5640'), true),
    ];
    this.addMesh(mergeGeometries(lidWood), woodM, lidPivot, true);
    const lidIron = [
      tinted(new THREE.TorusGeometry(.245, .016, 5, 14, PI).rotateY(PI / 2).scale(1, .68, 1).translate(-.26, 0, .24), () => rgb('#52565b')),
      tinted(new THREE.TorusGeometry(.245, .016, 5, 14, PI).rotateY(PI / 2).scale(1, .68, 1).translate(.26, 0, .24), () => rgb('#52565b')),
    ];
    this.addMesh(mergeGeometries(lidIron), ironM, lidPivot, true);

    // folded corsair coat & gold coins inside (hidden once opened & taken)
    const loot = [
      tinted(new THREE.BoxGeometry(.54, .11, .32).translate(-.06, .22, 0), () => rgb('#22344c')),
      tinted(new THREE.BoxGeometry(.55, .025, .04).translate(-.06, .28, .08), () => rgb('#c69f42')),
      ...[0, 1, 2, 3, 4, 5].map(i => tinted(new THREE.CylinderGeometry(.034, .034, .014, 8).translate(.24 + (i % 2) * .05, .19 + (i >> 1) * .016, -.08 + (i % 3) * .06), () => rgb('#e6c24a'))),
    ];
    this.corsairLoot = this.addMesh(mergeGeometries(loot), ironM, G, true);

    addLOD({ x, z, r: 0, near: [G], d: 120 });
  }

  syncMeshes() {
    if (this.longswordM) this.longswordM.visible = !this.got.longsword;
    if (this.knightArmorM) this.knightArmorM.visible = !this.got.knight;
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
    s.add('longsword');
    if (s.ward && !s.ward.w.weapon) s.ward.equip('longsword');
    c.sound.chime?.(.08);
    c.sound.rustle?.();
    c.toast('A knight’s longsword. Heavy, well-balanced, and still sharp.', 3800);
    s.save();
  }

  takeKnightArmour() {
    if (this.got.knight) return;
    const s = this.s, c = this.c;
    this.got.knight = true;
    this.seen.knight = true;
    if (this.knightArmorM) this.knightArmorM.visible = false;
    for (const id of KNIGHT_SET) s.ward?.got(id, true);
    c.sound.tada?.(false);
    c.toast('Rusted plate, mail, and a great helm. He won’t be needing them.', 4200);
    s.save();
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
      s.ward?.got('corsaircoat', true);
      s.add('gold', 12);
      s.add('bandage', 2);
      c.sound.chime?.(.12);
      c.toast('A corsair’s longcoat, twelve gold coins, and clean bandages.', 4000);
      s.save();
    }, 'open');
  }

  actions(near, R) {
    const k = this.spots.knight;
    if (k && abs(k.x - R.x) < 4 && abs(k.z - R.z) < 4) {
      if (!this.got.longsword) near(k.x, k.z, 2.4, 'Take the knight’s sword', () => this.takeLongsword());
      if (!this.got.knight) near(k.x, k.z, 2.6, 'Take the knight’s armour', () => this.takeKnightArmour());
    }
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
    const s = this.s, c = this.c, me = c.me();
    for (const id of ['knight', 'excalibur', 'corsair']) {
      const p = this.spots[id];
      if (p && !this.seen[id] && hypot(p.x - me.x, p.z - me.z) < 34) this.seen[id] = true;
    }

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
        s.add('excalibur');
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

  // ---- compass & map markers ----
  marks(add) {
    const k = this.spots.knight;
    if (k && this.seen.knight && (!this.got.longsword || !this.got.knight)) add('stones', k.x, k.z, 'Fallen knight', '#d8cfc0', 2);
    const e = this.spots.excalibur;
    if (e && this.seen.excalibur && !this.got.excalibur) add('goal', e.x, e.z, 'Sword in the stone', '#ffd966', 2);
    const co = this.spots.corsair;
    if (co && this.seen.corsair && !this.got.corsair) add('crate', co.x, co.z, 'Corsair’s cache', '#f0b860', 2);
  }

  mapMarks() {
    const out = [];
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
    return { got: { ...this.got }, seen: { ...this.seen } };
  }

  load(d) {
    if (!d || typeof d !== 'object') return;
    if (d.got) {
      this.got.longsword = !!d.got.longsword;
      this.got.knight = !!d.got.knight;
      this.got.excalibur = !!d.got.excalibur;
      this.got.corsair = !!d.got.corsair;
    }
    if (d.seen && typeof d.seen === 'object') this.seen = { ...d.seen };
    this.syncMeshes();
  }
}
