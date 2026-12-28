// Periodic pirate raids: weathered sloop sails into varied coves every 3-5 days, crew marches inland
// to bury a treasure chest (neutral unless provoked), guards briefly, and departs. Supports stealth,
// melee/ranged combat, non-lethal knockouts, lasso hogtie, looting, and peaceful treasure digging.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore, shoreR, waterY, fresh } from './island.js';
import { oldWood, cloth } from './matter.js';
import { makeWeaponMesh, WEAPONS } from './weapons.js';

const V = THREE.Vector3, Q = THREE.Quaternion, C3 = THREE.Color;
const { sin, cos, abs, min, max, hypot: hyp, atan2, PI } = Math, TAU = PI * 2;
const { clamp, lerp } = THREE.MathUtils;
const rnd = Math.random, rr = (a, b) => a + rnd() * (b - a);
const wrap = a => atan2(sin(a), cos(a));
const turn = (a, b, k) => a + wrap(b - a) * min(1, k);

const PIRATE_LOOT_WEAPONS = ['cutlass', 'machete', 'pike', 'pickaxe', 'crossbow'];

const ARCH = {
  cutlass:  { name: 'Cutlass Raider', hp: 70,  armor: 1.0,  weapon: 'cutlass',  loot: 'cutlass',  range: 2.05, dmg: 14, spd: 3.7, shirt: '#e6dcc6', vest: '#632822', pants: '#2b2826', hat: 'bandana', hatCol: '#b02820', scale: 1.0 },
  archer:   { name: 'Pirate Archer',  hp: 55,  armor: 1.0,  weapon: 'bow',      loot: null,       range: 15.0, dmg: 13, spd: 3.5, shirt: '#dbd4c4', vest: '#213a56', pants: '#342c24', hat: 'cap',     hatCol: '#5d4229', scale: 0.98, ranged: 'arrow', stripes: true },
  crossbow: { name: 'Crossbowman',    hp: 65,  armor: 1.0,  weapon: 'crossbow', loot: 'crossbow', range: 17.0, dmg: 19, spd: 3.3, shirt: '#ccb790', vest: '#977a50', pants: '#2c2620', hat: 'tricorn', hatCol: '#24201d', scale: 1.0,  ranged: 'bolt' },
  pike:     { name: 'Pirate Lookout', hp: 75,  armor: 1.0,  weapon: 'pike',     loot: 'pike',     range: 2.65, dmg: 16, spd: 3.4, shirt: '#dcd0b8', vest: '#3a4a3a', pants: '#292725', hat: 'wide',    hatCol: '#4c3826', scale: 1.01 },
  machete:  { name: 'Bush Raider',    hp: 75,  armor: 1.0,  weapon: 'machete',  loot: 'machete',  range: 2.05, dmg: 15, spd: 3.6, shirt: '#d7c9ab', vest: '#5b432b', pants: '#302b24', hat: 'bandana', hatCol: '#913320', scale: 1.0 },
  brute:    { name: 'Armored Bosun',  hp: 115, armor: 0.62, weapon: 'axe',      loot: 'pickaxe',  range: 2.25, dmg: 22, spd: 2.9, shirt: '#3a3531', vest: '#2a2d32', pants: '#221f1d', hat: 'tricorn', hatCol: '#1d1a18', scale: 1.06, cuirass: true },
};

// ---- geometry helpers ----
function normWood(g) {
  const n = g.index ? g.toNonIndexed() : g;
  if (!n.attributes.normal) n.computeVertexNormals();
  if (!n.attributes.uv) {
    const p = n.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * .5 + p.getZ(i) * .5; uv[i * 2 + 1] = p.getY(i) * .5; }
    n.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  }
  for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') n.deleteAttribute(k);
  return n;
}

function paintGeo(g, hex, shadeFn) {
  const n = g.index ? g.toNonIndexed() : g;
  if (!n.attributes.normal) n.computeVertexNormals();
  const p = n.attributes.position, c = new Float32Array(p.count * 3), base = new C3(hex);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const s = shadeFn ? shadeFn(x, y, z) : 1;
    if (Array.isArray(s)) { c[i * 3] = s[0]; c[i * 3 + 1] = s[1]; c[i * 3 + 2] = s[2]; }
    else { c[i * 3] = base.r * s; c[i * 3 + 1] = base.g * s; c[i * 3 + 2] = base.b * s; }
  }
  n.setAttribute('color', new THREE.BufferAttribute(c, 3));
  for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') n.deleteAttribute(k);
  return n;
}

const joinGeo = list => mergeGeometries(list);

function cylPart(r0, r1, h, seg, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.CylinderGeometry(r0, r1, h, seg, 1);
  if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return g;
}

function boxPart(w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return g;
}

function sphPart(r, sx, sy, sz, x, y, z, seg = 10) {
  const g = new THREE.SphereGeometry(r, seg, max(6, seg - 2));
  g.scale(sx, sy, sz); g.translate(x, y, z);
  return g;
}

// ---- shared procedural materials & cached geometries ----
function makeMats() {
  return {
    hullWood: oldWood('#4a3727', .90),
    trimWood: oldWood('#6e553c', .86),
    chestWood: oldWood('#5c3d24', .84),
    stickWood: oldWood('#8a765e', .92),
    sailCloth: cloth('#4d4237'),
    flagCloth: cloth('#2b2420'),
    pirateCloth: cloth('#ffffff'),
    iron: new THREE.MeshStandardMaterial({ color: '#34383e', metalness: .74, roughness: .40 }),
    gold: new THREE.MeshStandardMaterial({ color: '#e8ba3a', metalness: .84, roughness: .24 }),
    glow: new THREE.MeshBasicMaterial({ color: '#ffbe58' }),
    rope: new THREE.MeshStandardMaterial({ color: '#c4a674', roughness: .94 }),
    sand: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .96 }),
  };
}

let ROPE_GEO = null;
function ropeCoilGeo() {
  if (ROPE_GEO) return ROPE_GEO;
  const parts = [];
  for (const [y, r, sx, sz, rx, rz] of [
    [.12, .185, 1.02, .68, .05, .04], [.22, .195, 1.05, .66, -.05, .04],
    [.32, .20, 1.06, .66, .04, -.05], [.41, .195, 1.04, .66, -.04, .05],
  ]) {
    const g = new THREE.TorusGeometry(r, .015, 6, 16);
    g.rotateX(PI / 2 + rx); g.rotateZ(rz); g.scale(sx, 1, sz); g.translate(0, y, 0);
    parts.push(g.toNonIndexed());
  }
  return ROPE_GEO = joinGeo(parts);
}

let MOUND_GEO = null, STICKS_GEO = null;
function moundGeos() {
  if (MOUND_GEO) return [MOUND_GEO, STICKS_GEO];
  const g = new THREE.SphereGeometry(1.15, 16, 10, 0, TAU, 0, PI * .5);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = hyp(x, z);
    const lump = .035 * sin(x * 6.5 + 1.2) * cos(z * 6.1 - .7);
    p.setXYZ(i, x * (1 + .08 * sin(z * 3)), max(0, y * .23 + lump * (1 - r / 1.25)), z * (1 + .07 * cos(x * 3.4)));
  }
  g.computeVertexNormals();
  MOUND_GEO = paintGeo(g, '#c6ab7a', (x, y, z) => {
    const r = hyp(x, z);
    return .78 + .26 * clamp(y / .25, 0, 1) - .10 * clamp(r / 1.15, 0, 1) + .05 * sin(x * 13 + z * 11);
  });
  // Two crossed weathered driftwood sticks marking the burial spot
  const s1 = normWood(cylPart(.024, .032, 1.05, 6, -.05, .34, 0, .06, .15, .52));
  const s2 = normWood(cylPart(.022, .030, 1.02, 6, .06, .33, .03, -.08, -.2, -.54));
  STICKS_GEO = joinGeo([s1, s2]);
  return [MOUND_GEO, STICKS_GEO];
}

// ---- procedural pirate sloop/longboat (~5.6m long) ----
function makeBoat(M) {
  const g = new THREE.Group();
  // Curved planked hull: z from -2.75 (stern) to +2.75 (bow)
  const hullPt = (u, w) => {
    const t = u / 2.75; // -1 stern .. +1 bow
    const beam = 0.96 * (t > 0 ? Math.pow(max(0, 1 - t * t), .58) : max(.42, 1 - .38 * t * t));
    const sheer = .26 * (t > 0 ? t * t * 1.45 : t * t * .75);
    const depth = .82 + sheer;
    return [sin(w) * beam, sheer * .35 + (1 - cos(w)) * depth * .58 - .18, u];
  };
  const hullParts = [];
  const U = 14, W = 10;
  // Outer + inner planked shell (double-sided oldWood)
  const P = [], UV = [], I = [];
  for (let i = 0; i <= U; i++) {
    const u = lerp(-2.75, 2.75, i / U);
    for (let j = 0; j <= W; j++) {
      const w = lerp(-1.42, 1.42, j / W);
      const [x, y, z] = hullPt(u, w);
      P.push(x, y, z);
      UV.push(u * .45, j / W * 1.4);
      if (i < U && j < W) {
        const a = i * (W + 1) + j, b = a + W + 1;
        I.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }
  const shell = new THREE.BufferGeometry();
  shell.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  shell.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  shell.setIndex(I); shell.computeVertexNormals();
  hullParts.push(normWood(shell));
  // Stern transom + keel + ribs
  hullParts.push(normWood(boxPart(1.18, .68, .10, 0, .26, -2.72)));
  hullParts.push(normWood(boxPart(.12, .20, 5.2, 0, -.20, -.05)));
  for (let i = -4; i <= 4; i++) {
    const u = i * .58, pts = [];
    for (let k = 0; k <= 8; k++) { const [x, y, z] = hullPt(u, lerp(-1.35, 1.35, k / 8)); pts.push(new V(x * .95, y + .03, z)); }
    hullParts.push(normWood(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, .036, 5)));
  }
  const hullMesh = new THREE.Mesh(joinGeo(hullParts), M.hullWood);
  hullMesh.castShadow = hullMesh.receiveShadow = true;
  g.add(hullMesh);

  // Trim wood: thwarts, foredeck, mast, yardarm, bowsprit, rudder, stowed oars
  const trim = [
    boxPart(1.48, .07, .34, 0, .38, -1.55),
    boxPart(1.74, .07, .34, 0, .36, -.35),
    boxPart(1.56, .07, .34, 0, .38, .95),
    boxPart(1.10, .08, 1.15, 0, .54, 2.05),
    cylPart(.065, .095, 4.35, 8, 0, 2.25, .48), // mast
    cylPart(.042, .042, 2.75, 7, 0, 3.65, .56, 0, 0, PI / 2), // yardarm
    cylPart(.040, .062, 1.95, 7, 0, .88, 3.25, 1.24, 0, 0), // bowsprit
    boxPart(.08, .75, .50, 0, .08, -2.98), // rudder
    // Oars resting inside gunwales
    cylPart(.024, .024, 2.55, 6, -.68, .55, -.45, PI / 2, .04, 0),
    boxPart(.12, .025, .58, -.64, .55, -1.78, 0, .04, 0),
    cylPart(.024, .024, 2.55, 6, .68, .55, -.45, PI / 2, -.04, 0),
    boxPart(.12, .025, .58, .64, .55, -1.78, 0, -.04, 0),
  ].map(normWood);
  const trimMesh = new THREE.Mesh(joinGeo(trim), M.trimWood);
  trimMesh.castShadow = trimMesh.receiveShadow = true;
  g.add(trimMesh);

  // Tattered dark sail on pivot at yardarm (furls by scaling Y!)
  const sailPivot = new THREE.Group();
  sailPivot.position.set(0, 3.62, .58);
  const sg = new THREE.PlaneGeometry(2.55, 2.35, 12, 10);
  const sp = sg.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i); // y in [-1.175, +1.175]
    const vNorm = (.5 - y / 2.35); // 0 top .. 1 bottom
    const tatter = vNorm > .78 ? -.22 * abs(sin(x * 4.5 + .8)) * ((vNorm - .78) / .22) : 0;
    const belly = sin(vNorm * PI) * .42 * (1 - .18 * (x / 1.3) ** 2);
    sp.setXYZ(i, x * (1 + .05 * vNorm), y - 1.18 + tatter, belly);
  }
  sg.computeVertexNormals();
  const sailMesh = new THREE.Mesh(paintGeo(sg, '#6c5c4a', (x, y) => {
    const v = clamp(-y / 2.35, 0, 1);
    const seam = abs(sin(x * 5.2)) < .08 ? .82 : 1;
    return seam * (.96 - .24 * v + .08 * sin(x * 3 + y * 4));
  }), M.sailCloth);
  sailMesh.castShadow = true;
  sailPivot.add(sailMesh);
  g.add(sailPivot);

  // Masthead ragged pennant flag
  const fg = new THREE.PlaneGeometry(1.05, .34, 8, 2);
  const fp = fg.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    const x = fp.getX(i), y = fp.getY(i), u = (x + .525) / 1.05;
    fp.setXYZ(i, x + .525, y * (1 - .55 * u), sin(u * 4.5) * .05);
  }
  fg.computeVertexNormals();
  const flag = new THREE.Mesh(paintGeo(fg, '#282220', (x, y) => (abs(y) < .05 && x > .18 && x < .48 ? [.82, .76, .66] : [.22, .19, .18])), M.flagCloth);
  flag.position.set(0, 4.38, .48);
  g.add(flag);

  // Stern lantern (iron frame + warm flickering glow bulb)
  const lantParts = [
    cylPart(.02, .025, 1.35, 6, .48, 1.18, -2.52),
    cylPart(.02, .02, .34, 6, .48, 1.82, -2.68, PI / 2, 0, 0),
    cylPart(.11, .11, .04, 6, .48, 1.72, -2.82),
    cylPart(.09, .09, .04, 6, .48, 1.46, -2.82),
  ].map(x => x.toNonIndexed());
  const lanternFrame = new THREE.Mesh(joinGeo(lantParts), M.iron);
  g.add(lanternFrame);
  const lanternGlow = new THREE.Mesh(new THREE.OctahedronGeometry(.085, 1), M.glow);
  lanternGlow.position.set(.48, 1.59, -2.82);
  g.add(lanternGlow);

  return { group: g, sailPivot, sailOpen: 1, flag, lanternGlow };
}

// ---- treasure chest (carried or unearthed) ----
function makeChest(M, open = false) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(joinGeo([
    normWood(boxPart(.76, .34, .44, 0, .17, 0)),
  ]), M.chestWood);
  body.castShadow = body.receiveShadow = true;
  g.add(body);

  // Iron bands + lock plate
  const bands = [
    boxPart(.78, .05, .46, 0, .06, 0),
    boxPart(.78, .05, .46, 0, .30, 0),
    boxPart(.06, .36, .47, -.26, .18, 0),
    boxPart(.06, .36, .47, .26, .18, 0),
    boxPart(.10, .12, .04, 0, .28, .23),
  ].map(x => x.toNonIndexed());
  const bandM = new THREE.Mesh(joinGeo(bands), M.iron);
  bandM.castShadow = true;
  g.add(bandM);

  // Hinged domed lid
  const lid = new THREE.Group();
  lid.position.set(0, .34, -.22);
  const lg = new THREE.CylinderGeometry(.22, .22, .76, 10, 1, false, 0, PI);
  lg.rotateZ(PI / 2); lg.scale(1, .65, 1); lg.translate(0, 0, .22);
  const lidWood = new THREE.Mesh(normWood(lg), M.chestWood);
  lidWood.castShadow = true;
  lid.add(lidWood);
  const lidBands = new THREE.Mesh(joinGeo([
    boxPart(.06, .15, .45, -.26, .06, .22),
    boxPart(.06, .15, .45, .26, .06, .22),
  ].map(x => x.toNonIndexed())), M.iron);
  lid.add(lidBands);
  lid.rotation.x = open ? -1.75 : 0;
  g.add(lid);

  // Gleaming gold coins inside
  const goldMound = new THREE.Mesh(joinGeo([
    sphPart(.24, 1.35, .45, .75, 0, .31, 0, 8),
    cylPart(.06, .06, .05, 8, -.16, .35, .04),
    cylPart(.05, .05, .06, 8, .15, .36, -.03),
    cylPart(.05, .05, .04, 8, .02, .37, .06),
  ].map(x => x.toNonIndexed())), M.gold);
  goldMound.visible = open;
  g.add(goldMound);

  g.userData = { lid, goldMound };
  return g;
}

// ---- articulated pirate rig ----
function makePirateRig(kind, M, s) {
  const A = ARCH[kind] || ARCH.cutlass;
  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = .88;
  root.add(hips);

  const skin = '#c9976f';
  const bootCol = '#251c16';

  // Torso (sculpted tapered cylinder + belt + shirt + vest/coat; horizontal navy stripes for archer)
  const ellCyl = (rt, rb, h, seg, y, sx = 1, sz = .66) => {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg);
    g.scale(sx, 1, sz); g.translate(0, y, 0);
    return g;
  };
  const tParts = [
    paintGeo(ellCyl(.172, .164, .14, 10, .01, 1, .68), A.pants, () => .88),
    paintGeo(ellCyl(.182, .178, .065, 10, .075, 1, .70), '#3a2719', (x, y, z) => z > .105 && abs(x) < .042 ? [.84, .68, .28] : 1),
    paintGeo(ellCyl(.205, .168, .44, 12, .31, 1.04, .64), A.shirt, (x, y, z) => {
      if (A.stripes) {
        const stripe = ((Math.floor((y - .08) / .062)) & 1) === 0;
        const c = new C3(stripe ? A.vest : A.shirt);
        return [c.r, c.g, c.b];
      }
      if (abs(x) > .065 || z < .04) {
        const c = new C3(A.vest);
        const sh = .88 + .16 * clamp((y - .1) / .4, 0, 1);
        return [c.r * sh, c.g * sh, c.b * sh];
      }
      return .96 + .06 * clamp(y / .5, 0, 1);
    }),
    paintGeo(sphPart(.078, 1.05, .86, .84, -.195, .48, 0, 8), A.vest, () => .92),
    paintGeo(sphPart(.078, 1.05, .86, .84, .195, .48, 0, 8), A.vest, () => .92),
    paintGeo(cylPart(.064, .076, .10, 8, 0, .54, 0), skin, () => .92),
  ];
  if (kind === 'crossbow') {
    // Tan coat tails
    tParts.push(paintGeo(ellCyl(.182, .205, .28, 10, -.06, 1.06, .70), A.vest, (x, y, z) => z > .09 && abs(x) < .075 ? [.22, .19, .16] : .92));
  }
  const torso = new THREE.Group();
  const torsoMesh = new THREE.Mesh(joinGeo(tParts), M.pirateCloth);
  torsoMesh.castShadow = torsoMesh.receiveShadow = true;
  torso.add(torsoMesh);

  // Brute: sculpted forged iron cuirass breastplate + shoulder pauldrons
  if (A.cuirass) {
    const cuParts = [
      ellCyl(.224, .184, .40, 12, .32, 1.06, .68),
      sphPart(.112, 1.05, .74, .95, -.23, .49, 0, 9),
      sphPart(.112, 1.05, .74, .95, .23, .49, 0, 9),
      ellCyl(.192, .202, .07, 12, .13, 1.06, .70),
    ].map(x => x.toNonIndexed());
    const cuirass = new THREE.Mesh(joinGeo(cuParts), M.iron);
    cuirass.castShadow = true;
    torso.add(cuirass);
  }
  hips.add(torso);

  // Head + facial features + distinct hat
  const head = new THREE.Group();
  head.position.set(0, .58, 0);
  const hParts = [
    paintGeo(sphPart(.122, .92, 1.08, .96, 0, .12, 0, 10), skin, (x, y, z) => {
      if (z > .075 && y < .095) return [.24, .18, .14]; // beard / scruff
      if (z > .09 && y > .125 && y < .158 && abs(x) > .022 && abs(x) < .062) return [.14, .12, .11]; // eyes/brows
      return .92 + .12 * clamp(y / .22, 0, 1);
    }),
  ];
  if (A.hat === 'bandana') {
    hParts.push(
      paintGeo(sphPart(.132, .96, .64, 1.02, 0, .18, -.01, 10), A.hatCol, () => 1),
      paintGeo(boxPart(.045, .13, .035, -.028, .11, -.13, .35, 0, .22), A.hatCol, () => .86),
      paintGeo(boxPart(.042, .12, .032, .028, .10, -.13, .42, 0, -.25), A.hatCol, () => .82),
    );
  } else if (A.hat === 'cap') {
    hParts.push(
      paintGeo(sphPart(.134, .98, .72, 1.04, 0, .19, -.01, 10), A.hatCol, () => 1),
      paintGeo(cylPart(.11, .12, .025, 10, 0, .17, .08, .14, 0, 0), A.hatCol, () => .85),
    );
  } else if (A.hat === 'wide') {
    hParts.push(
      paintGeo(cylPart(.24, .25, .025, 12, 0, .21, 0), A.hatCol, () => .92),
      paintGeo(cylPart(.11, .13, .13, 10, 0, .27, 0), A.hatCol, () => 1),
    );
  } else if (A.hat === 'tricorn') {
    // Sculpted pirate tricorn: snug crown + upturned triangular brim with gold trim
    const brim = new THREE.CylinderGeometry(.215, .175, .075, 3, 1, true);
    brim.rotateY(PI); brim.translate(0, .245, 0);
    hParts.push(
      paintGeo(cylPart(.112, .134, .12, 10, 0, .25, 0), A.hatCol, () => 1),
      paintGeo(cylPart(.185, .195, .022, 9, 0, .208, 0), A.hatCol, () => .86),
      paintGeo(brim, A.hatCol, (x, y) => y > .272 ? [.82, .68, .38] : .94),
    );
  }
  const headMesh = new THREE.Mesh(joinGeo(hParts), M.pirateCloth);
  headMesh.castShadow = true;
  head.add(headMesh);
  torso.add(head);

  // Arms
  const makeArm = side => {
    const g = new THREE.Group();
    g.position.set(side * .24, .46, 0);
    const m = new THREE.Mesh(joinGeo([
      paintGeo(cylPart(.058, .050, .26, 7, 0, -.13, 0), A.shirt, () => .94),
      paintGeo(cylPart(.048, .042, .22, 7, 0, -.35, .01), skin, () => .95),
      paintGeo(sphPart(.044, 1, 1.1, .9, 0, -.47, .02, 7), skin, () => .9),
    ]), M.pirateCloth);
    m.castShadow = true;
    g.add(m);
    torso.add(g);
    return g;
  };
  const armL = makeArm(-1), armR = makeArm(1);

  // Legs
  const makeLeg = side => {
    const g = new THREE.Group();
    g.position.set(side * .105, 0, 0);
    const m = new THREE.Mesh(joinGeo([
      paintGeo(cylPart(.082, .064, .44, 7, 0, -.22, 0), A.pants, () => .95),
      paintGeo(cylPart(.064, .054, .38, 7, 0, -.62, 0), bootCol, () => 1),
      paintGeo(boxPart(.10, .09, .21, 0, -.83, .045), bootCol, () => .9),
    ]), M.pirateCloth);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    hips.add(g);
    return g;
  };
  const legL = makeLeg(-1), legR = makeLeg(1);

  // Weapon attachment
  let weaponMesh = null, bowMesh = null;
  if (A.weapon === 'bow') {
    bowMesh = s.bowMesh?.() || null;
    if (bowMesh) {
      bowMesh.position.set(0, -.46, .04);
      bowMesh.rotation.set(PI * .5, 0, 0);
      armL.add(bowMesh);
    }
  } else {
    try {
      weaponMesh = A.weapon === 'axe' ? (s.axeMesh?.() || makeWeaponMesh?.('cutlass')) : makeWeaponMesh?.(A.weapon);
    } catch { weaponMesh = null; }
    if (weaponMesh) {
      weaponMesh.position.set(0, -.46, .05);
      weaponMesh.rotation.set(PI * .5, A.weapon === 'axe' ? -PI * .5 : 0, 0);
      armR.add(weaponMesh);
    }
  }

  // Rope coils shown when hogtied (attached to torso so they bend cleanly when carried)
  const ropeMesh = new THREE.Mesh(ropeCoilGeo(), M.rope);
  ropeMesh.visible = false;
  ropeMesh.castShadow = true;
  torso.add(ropeMesh);

  root.scale.setScalar(A.scale || 1);
  return { root, hips, torso, head, armL, armR, legL, legR, weaponMesh, bowMesh, ropeMesh };
}

// ---- main subsystem ----
export class Pirates {
  constructor(s) {
    this.s = s; this.c = s.c;
    this.group = new THREE.Group();
    s.group.add(this.group);
    this.M = makeMats();
    this.nextDay = 3 + ((rnd() * 3) | 0);
    this.lastAngles = [];
    this.raid = null;
    this.treasures = [];
    this.leftBehind = [];
    this.shots = [];
    this.shoutT = 0;
    this.digSndT = 0;
    // Reusable scratch vectors (zero per-frame allocations)
    this._v1 = new V(); this._v2 = new V(); this._v3 = new V();
    this._q1 = new Q(); this._up = new V(0, 1, 0); this._fwd = new V(0, 0, 1);
    this._dustD = { x: 0, z: 0 };
  }

  dayNum() { return this.s.diary?.page?.n ?? 1; }

  // ---- schedule & beach selection ----
  morning() {
    // Clean up old looted bodies left from earlier raids
    for (let i = this.leftBehind.length - 1; i >= 0; i--) {
      const p = this.leftBehind[i];
      if (p.looted || (p.age = (p.age || 0) + 1) >= 2) {
        this.group.remove(p.root);
        this.leftBehind.splice(i, 1);
      }
    }
    if (!this.raid && this.dayNum() >= this.nextDay) this.spawnNow();
  }

  clearSpot(x, z, pad = 1.4) {
    if (offshore(x, z) > -4 || fresh(x, z) < 3.5) return false;
    const h = height(x, z);
    if (h < .45 || h > 16) return false;
    const sx = height(x + 1.2, z) - height(x - 1.2, z);
    const sz = height(x, z + 1.2) - height(x, z - 1.2);
    if (hyp(sx, sz) / 2.4 > .36) return false;
    for (const o of this.c.solids) {
      if (o.r <= 0) continue;
      if (hyp(o.x - x, o.z - z) < (o.r || 1) + pad) return false;
    }
    return true;
  }

  pickSpot(forceAngle) {
    const home = this.s.camp?.home?.();
    const tries = Number.isFinite(forceAngle) ? 1 : 72;
    let fallback = null;
    for (let t = 0; t < tries; t++) {
      const a = Number.isFinite(forceAngle) ? forceAngle : rnd() * TAU;
      if (!Number.isFinite(forceAngle)) {
        if (abs(wrap(a - .40)) < .55) continue; // avoid Wreck Beach
        const minGap = t < 40 ? .75 : .42;
        if (this.lastAngles.some(prev => abs(wrap(a - prev)) < minGap)) continue;
      }
      const rShore = shoreR(a);
      const landX = cos(a) * (rShore - 3), landZ = sin(a) * (rShore - 3);
      if (!Number.isFinite(forceAngle) && home && hyp(landX - home.x, landZ - home.z) < 95) continue;
      // Search inland 15..32m for a clear flat burial spot
      for (let k = 0; k < 12; k++) {
        const dist = rr(15, 32), ang = a + rr(-.12, .12);
        const digX = cos(ang) * (rShore - dist), digZ = sin(ang) * (rShore - dist);
        if (this.treasures.some(m => hyp(m.x - digX, m.z - digZ) < 12)) continue;
        if (this.clearSpot(digX, digZ, 1.5)) {
          return { a, landX, landZ, digX, digZ };
        }
        if (!fallback && offshore(digX, digZ) < -6 && fresh(digX, digZ) > 2) {
          fallback = { a, landX, landZ, digX, digZ };
        }
      }
    }
    if (fallback) return fallback;
    const a = Number.isFinite(forceAngle) ? forceAngle : 2.1;
    const r = shoreR(a);
    return { a, landX: cos(a) * (r - 3), landZ: sin(a) * (r - 3), digX: cos(a) * (r - 22), digZ: sin(a) * (r - 22) };
  }

  makePirate(kind, x, z) {
    const A = ARCH[kind] || ARCH.cutlass;
    const rig = makePirateRig(kind, this.M, this.s);
    const y = height(x, z);
    rig.root.position.set(x, y, z);
    this.group.add(rig.root);
    return {
      kind, name: A.name, ...rig,
      pos: new V(x, y, z), vel: new V(), yaw: 0,
      hp: A.hp, maxHp: A.hp, armor: A.armor, ko: 0,
      dmg: A.dmg, range: A.range, spd: A.spd, ranged: A.ranged || null,
      lootWeapon: A.loot,
      state: 'alive', // 'alive' | 'ko' | 'tied' | 'dead'
      alerted: false, looted: false, onBoat: true,
      lassoed: 0, flinch: 0, windup: 0, windupDur: .45, swingT: 0,
      aimT: 0, atkCd: rr(.4, 1.1), calmT: 0, fallT: 0, fallDir: 0,
      phase: rnd() * TAU, speed: 0, strafeDir: rnd() < .5 ? 1 : -1,
      patrolX: x, patrolZ: z, patrolT: rr(2, 6), digging: false,
      seatIdx: 0,
    };
  }

  spawnNow(forceAngle) {
    // Clean up any existing active raid first
    if (this.raid) this.despawnRaid(false);
    const spot = this.pickSpot(forceAngle);
    this.lastAngles.push(spot.a);
    if (this.lastAngles.length > 5) this.lastAngles.shift();

    const boat = makeBoat(this.M);
    const r0 = shoreR(spot.a) + 95;
    const bx = cos(spot.a) * r0, bz = sin(spot.a) * r0;
    const inYaw = atan2(-cos(spot.a), -sin(spot.a));
    boat.group.position.set(bx, waterY(bx, bz, this.c.time()) - .1, bz);
    boat.group.rotation.set(0, inYaw, 0, 'YXZ');
    this.group.add(boat.group);

    const chest = makeChest(this.M, false);
    this.group.add(chest);

    // 3-4 distinct crew archetypes
    const count = rnd() < .68 ? 4 : 3;
    const kinds = [
      'cutlass',
      rnd() < .52 ? 'archer' : 'crossbow',
      rnd() < .5 ? 'pike' : 'machete',
    ];
    if (count === 4) kinds.push(rnd() < .80 ? 'brute' : (kinds[1] === 'archer' ? 'crossbow' : 'archer'));
    const crew = kinds.map((k, i) => {
      const p = this.makePirate(k, bx, bz);
      p.seatIdx = i; p.yaw = inYaw; p.onBoat = true;
      return p;
    });

    this.raid = {
      a: spot.a, landX: spot.landX, landZ: spot.landZ,
      digX: spot.digX, digZ: spot.digZ,
      phase: 'approach', t: 0, boatR: r0, boatYaw: inYaw,
      boat, chest, crew, mound: null, spotted: false,
      carryIdx: 0, chestLooted: false, emptyT: 0,
    };
    return this.raid;
  }

  despawnRaid(scheduleNext = true) {
    const r = this.raid; if (!r) return;
    this.group.remove(r.boat.group);
    if (r.chest) this.group.remove(r.chest);
    for (const p of r.crew) {
      if (p.onBoat || p.state === 'alive') {
        this.group.remove(p.root);
      } else {
        this.leftBehind.push(p);
      }
    }
    while (this.leftBehind.length > 8) {
      const old = this.leftBehind.shift();
      this.group.remove(old.root);
    }
    this.raid = null;
    if (scheduleNext) {
      this.nextDay = this.dayNum() + 3 + ((rnd() * 3) | 0);
      this.s.dirty = true;
    }
  }

  // ---- buried treasure mounds ----
  addTreasure(x, z, dug = false, seen = false, yaw = rnd() * TAU) {
    const [mGeo, sGeo] = moundGeos();
    const y = height(x, z);
    const holder = new THREE.Group();
    holder.position.set(x, y, z);
    holder.rotation.y = yaw;
    const moundM = new THREE.Mesh(mGeo, this.M.sand);
    moundM.receiveShadow = true;
    const sticksM = new THREE.Mesh(sGeo, this.M.stickWood);
    sticksM.castShadow = sticksM.receiveShadow = true;
    sticksM.visible = !dug;
    if (dug) moundM.scale.set(1.05, .35, 1.05);
    holder.add(moundM, sticksM);

    const chestM = makeChest(this.M, true);
    chestM.position.set(0, -.04, 0);
    chestM.visible = dug;
    holder.add(chestM);
    this.group.add(holder);

    const m = { x, z, y, yaw, dug: !!dug, seen: !!seen, mesh: holder, moundM, sticksM, chestM };
    this.treasures.push(m);
    return m;
  }

  unearthTreasure(m) {
    if (m.dug) return;
    const s = this.s, c = this.c;
    m.dug = true; m.seen = true;
    m.sticksM.visible = false;
    m.moundM.scale.set(1.05, .35, 1.05);
    m.chestM.visible = true;
    c.fx.burst(m.x, m.y + .45, m.z, 24, true);
    c.sound.tada?.(true);
    this.awardTreasureLoot(m.x, m.y, m.z);
    s.dirty = true; s.save();
  }

  awardTreasureLoot(x, y, z) {
    const s = this.s, c = this.c;
    const unowned = PIRATE_LOOT_WEAPONS.filter(k => !s.items[k]);
    const giveCount = unowned.length >= 2 && rnd() < .55 ? 2 : min(1, unowned.length);
    const gotNames = [];
    for (let i = 0; i < giveCount; i++) {
      const idx = (rnd() * unowned.length) | 0;
      const w = unowned.splice(idx, 1)[0];
      s.add(w, 1);
      gotNames.push(WEAPONS?.[w]?.name || w);
    }
    const goldN = 3 + ((rnd() * 5) | 0) + (giveCount === 0 ? 3 : 0);
    s.add('bolts', 8);
    s.add('bandage', 2);
    s.add('cloth', 2);
    s.add('gold', goldN);
    c.fx.burst(x, y + .5, z, 18, true);
    const head = gotNames.length ? `${gotNames.join(' and ')}, plus ` : '';
    c.toast(`Pirate hoard: ${head}${goldN} gold, bolts, bandages and cloth.`, 4200);
  }

  // ---- query & combat API ----
  all() {
    if (!this.raid) return this.leftBehind;
    if (!this.leftBehind.length) return this.raid.crew;
    return this.raid.crew.concat(this.leftBehind);
  }

  canLoot(p) {
    return !!p && p.state !== 'alive' && !p.looted;
  }

  hostileNear(pos, r) {
    const list = this.raid ? this.raid.crew : null;
    if (!list) return false;
    for (const p of list) {
      if (p.state === 'alive' && p.alerted && hyp(p.pos.x - pos.x, p.pos.z - pos.z) < r) return true;
    }
    return false;
  }

  alertCrew(origin, radius = 22) {
    if (!this.raid) return false;
    let shouted = false;
    for (const p of this.raid.crew) {
      if (p.state !== 'alive' || p.onBoat) continue;
      if (hyp(p.pos.x - origin.x, p.pos.z - origin.z) > radius) continue;
      if (!p.alerted) {
        p.alerted = true; p.calmT = 0; p.digging = false; p.invest = null;
        p.atkCd = max(p.atkCd, rr(.45, .95));
        this.c.bang?.(p.pos, 1.9);
        shouted = true;
      }
    }
    if (shouted && this.shoutT <= 0) {
      this.shoutT = 2.0;
      const snd = this.c.sound;
      snd.tone?.(210, 155, .22, .16, 'sawtooth');
      snd.burst?.(950, .18, .12, 'bandpass', 2.2, 520);
    }
    return shouted;
  }

  /** stone or coconut landing nearby lures the closest unaware pirate to investigate */
  hearDistraction(pos, kind = 'stone') {
    if (!pos || !this.raid) return false;
    const rad = kind === 'coconut' ? 18 : 15;
    let best = null, bestD = rad;
    for (const p of this.raid.crew) {
      if (p.state !== 'alive' || p.alerted || p.onBoat || p.carried) continue;
      const d = hyp(p.pos.x - pos.x, p.pos.z - pos.z);
      if (d < bestD) { bestD = d; best = p; }
    }
    if (!best) return false;
    best.invest = { x: pos.x, z: pos.z, t: 7.5, look: 0 };
    best.digging = false;
    if (!this._lureHint) { this._lureHint = 1; this.c.toast('He heard that. Going to look.', 2400); }
    return true;
  }

  /** whistling near a pirate raid alerts them (they hear the whistle and spot the horse) */
  hearWhistle(pos) {
    if (!pos) return false;
    const alerted = this.alertCrew(pos, 28);
    if (alerted) this.c.toast('The whistle gave me away!', 2400);
    return alerted;
  }

  hitByPlayer(p, dmg, stun, vel, opt = {}) {
    if (!p || p.state === 'dead') return false;
    const c = this.c;
    const effDmg = dmg * (p.armor < 1 ? min(1, p.armor * (opt.armor || 1)) : 1);
    p.hp -= effDmg;
    p.ko = (p.ko || 0) + (stun || 0);

    if (p.armor < 1 && (opt.armor || 1) <= 1.05 && dmg > 0) {
      // Iron cuirass resists light blades with metallic clang
      c.sound.tone?.(680, 410, .14, .16, 'triangle');
      c.sound.burst?.(3000, .09, .14, 'bandpass', 3.0, 1400);
      for (let i = 0; i < 6; i++) c.fx.emit(p.pos.x, p.pos.y + 1.15, p.pos.z, rr(-2, 2), rr(.5, 2.2), rr(-2, 2), .018, .4, [3.6, 2.4, .8], 1, 6);
    } else {
      c.sound.thud?.();
    }

    if (!opt.stealth) this.alertCrew(p.pos, 18);

    if (p.hp <= 0) {
      p.state = 'dead'; p.alerted = false; p.lassoed = 0;
      p.windup = 0; p.aimT = 0; p.digging = false; p.fallT = 0;
      p.fallDir = vel ? atan2(vel.x, vel.z) : p.yaw + PI;
      p.vel.set(clamp((vel?.x || 0) * .25, -4, 4), 0.7, clamp((vel?.z || 0) * .25, -4, 4));
      c.sound.thud?.();
      this._dustD.x = 0; this._dustD.z = 0;
      c.fx.dust(p.pos.x, p.pos.y + .1, p.pos.z, this._dustD, 5);
    } else if (p.ko >= 55 && p.state === 'alive') {
      this.knockOut(p);
    } else if (p.state === 'alive') {
      p.flinch = .35; p.windup = 0; p.aimT = 0; p.digging = false;
      if (opt.stealth && !p.alerted) {
        p.alerted = true; p.calmT = 0;
        c.bang?.(p.pos, 1.9);
      }
      if (vel) {
        p.vel.x = clamp(p.vel.x + vel.x * .20, -4.5, 4.5);
        p.vel.z = clamp(p.vel.z + vel.z * .20, -4.5, 4.5);
      }
    }
    return true;
  }

  knockOut(p) {
    if (!p || p.state === 'dead') return;
    p.state = 'ko'; p.alerted = false; p.lassoed = 0;
    p.windup = 0; p.aimT = 0; p.digging = false; p.fallT = 0;
    p.fallDir = p.yaw;
    this.c.sound.tone?.(175, 72, .15, .20, 'sine');
    this.c.sound.thud?.();
    this._dustD.x = 0; this._dustD.z = 0;
    this.c.fx.dust(p.pos.x, p.pos.y + 1.4, p.pos.z, this._dustD, 3);
  }

  tie(p) {
    if (!p || p.state === 'dead') return;
    p.state = 'tied'; p.alerted = false; p.lassoed = 0;
    p.windup = 0; p.aimT = 0; p.digging = false; p.fallT = 0;
    if (p.ropeMesh) p.ropeMesh.visible = true;
    this.c.sound.rustle?.();
    this.s.dirty = true;
  }

  hitArrow(miss, prev, tip, vel, venom, bolt) {
    const list = this.raid ? this.raid.crew : null;
    if (!list) return null;
    for (const p of list) {
      if (p.state !== 'alive') continue;
      if (abs(p.pos.x - tip.x) > 4 || abs(p.pos.z - tip.z) > 4) continue;
      const bodyHit = miss(p.pos.x, p.pos.y + 1.05, p.pos.z) < .46;
      const headHit = miss(p.pos.x, p.pos.y + 1.56, p.pos.z) < .30;
      if (!bodyHit && !headHit) continue;
      let hitY = tip.y;
      if (prev) {
        const dx = tip.x - prev.x, dz = tip.z - prev.z, d2 = dx * dx + dz * dz;
        const u = d2 > 1e-5 ? clamp(((p.pos.x - prev.x) * dx + (p.pos.z - prev.z) * dz) / d2, 0, 1) : 1;
        hitY = lerp(prev.y, tip.y, u);
      }
      const headshot = headHit || hitY > p.pos.y + 1.45;
      const baseDmg = bolt ? 54 : 34;
      const dmg = baseDmg * (headshot ? 2.15 : 1) * (venom ? 1.55 : 1);
      // Bow shots are silent (only alert survivor, never the camp on 1-shot kill or stealth headshot)
      const silent = !bolt || headshot;
      this.hitByPlayer(p, dmg, headshot ? 30 : 12, vel, { stealth: silent, armor: bolt ? 1.58 : 1.0 });
      return new V(p.pos.x, clamp(hitY, p.pos.y + .2, p.pos.y + 1.72), p.pos.z);
    }
    return null;
  }

  hitToss(pos, vel, kind) {
    const list = this.raid ? this.raid.crew : null;
    if (!list) return false;
    for (const p of list) {
      if (p.state !== 'alive') continue;
      if (abs(p.pos.x - pos.x) > 2 || abs(p.pos.z - pos.z) > 2) continue;
      const dBody = hyp(p.pos.x - pos.x, p.pos.y + 1.05 - pos.y, p.pos.z - pos.z);
      const dHead = hyp(p.pos.x - pos.x, p.pos.y + 1.56 - pos.y, p.pos.z - pos.z);
      if (dBody > .58 && dHead > .42) continue;
      const head = dHead < .42 || pos.y > p.pos.y + 1.42;
      const stun = kind === 'coconut' ? 56 : kind === 'stone' ? (head ? 56 : 34) : 14;
      const dmg = kind === 'coconut' ? 8 : kind === 'stone' ? 6 : 3;
      this.c.sound.tone?.(kind === 'coconut' ? 230 : 320, 105, .12, .22, 'triangle');
      this.hitByPlayer(p, dmg, stun, vel, { stealth: true });
      return true;
    }
    return false;
  }

  under(cam, dir, best) {
    const list = this.raid ? this.raid.crew : null;
    if (!list) return null;
    let hit = null;
    const u = this._v1;
    for (const p of list) {
      if (p.state !== 'alive') continue;
      const q = this._v2.set(p.pos.x, p.pos.y + 1.15, p.pos.z);
      u.subVectors(q, cam.position);
      const l = u.length();
      if (l > 48 || l < 1.2) continue;
      const an = u.divideScalar(l).angleTo(dir);
      if (an < best + .52 / l) { best = an; hit = { p: q.clone(), g: p }; }
    }
    return hit;
  }

  // ---- enemy projectiles ----
  fireShot(p, target) {
    const bolt = p.ranged === 'bolt';
    const spd = bolt ? 31 : 23, grav = bolt ? 8.5 : 10.5;
    const sx = p.pos.x + sin(p.yaw) * .45, sy = p.pos.y + 1.38, sz = p.pos.z + cos(p.yaw) * .45;
    const dx = target.x - sx, dz = target.z - sz, d = hyp(dx, dz) || 1;
    const tof = d / spd;
    const dy = (target.y + 1.05) - sy + .5 * grav * tof * tof;
    const len = hyp(dx, dy, dz) || 1;
    const spread = bolt ? .028 : .040;
    const vx = (dx / len + rr(-spread, spread)) * spd;
    const vy = (dy / len + rr(-spread * .6, spread * .6)) * spd;
    const vz = (dz / len + rr(-spread, spread)) * spd;

    const m = new THREE.Mesh(this.s.arrowGeo(false), this.s.arrowM);
    if (bolt) m.scale.set(1.2, 1.2, .72);
    m.castShadow = true;
    m.position.set(sx, sy, sz);
    this.group.add(m);
    this.shots.push({
      m, pos: new V(sx, sy, sz), vel: new V(vx, vy, vz),
      from: p.pos.clone(), dmg: p.dmg, bolt, grav, t: 0, stuck: 0,
    });
    this.c.sound.twang?.();
  }

  updateShots(dt, me) {
    const alivePlay = this.c.playing() && !this.s.rest;
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const sh = this.shots[i];
      sh.t += dt;
      if (sh.stuck > 0) {
        sh.stuck -= dt;
        if (sh.stuck <= 0) { this.group.remove(sh.m); this.shots.splice(i, 1); }
        continue;
      }
      const ox = sh.pos.x, oy = sh.pos.y, oz = sh.pos.z;
      sh.vel.y -= sh.grav * dt;
      sh.pos.addScaledVector(sh.vel, dt);
      sh.m.position.copy(sh.pos);
      this._v1.copy(sh.vel).normalize();
      sh.m.quaternion.setFromUnitVectors(this._fwd, this._v1);

      // Player hit check (segment to capsule)
      if (alivePlay) {
        const dx = sh.pos.x - ox, dy = sh.pos.y - oy, dz = sh.pos.z - oz;
        const d2 = dx * dx + dy * dy + dz * dz;
        const u = d2 > 1e-6 ? clamp(((me.x - ox) * dx + (me.y + .95 - oy) * dy + (me.z - oz) * dz) / d2, 0, 1) : 1;
        const px = ox + dx * u - me.x, py = oy + dy * u - (me.y + .95), pz = oz + dz * u - me.z;
        if (hyp(px, pz) < .52 && abs(py) < .82) {
          this.s.vitals?.hurt?.(sh.dmg / 100, sh.from, { arrow: !sh.bolt, bolt: sh.bolt });
          this.group.remove(sh.m); this.shots.splice(i, 1);
          continue;
        }
      }
      const gy = height(sh.pos.x, sh.pos.z);
      if (sh.pos.y <= gy || sh.t > 4.5) {
        sh.pos.y = max(sh.pos.y, gy);
        sh.m.position.copy(sh.pos);
        sh.stuck = .85;
      }
    }
  }

  // ---- main update loop ----
  update(dt, t) {
    const me = this.c.me();
    this.shoutT = max(0, this.shoutT - dt);
    this.digSndT = max(0, this.digSndT - dt);

    // Discover buried treasure mounds when approaching within 32m
    for (const m of this.treasures) {
      const d = hyp(m.x - me.x, m.z - me.z);
      if (!m.seen && d < 32) { m.seen = true; this.s.dirty = true; }
      m.mesh.visible = d < 150;
    }

    // Update left-behind defeated pirates (cull distant)
    for (const p of this.leftBehind) {
      if (p.carried || p.thrown) { p.root.visible = true; continue; }
      const d = hyp(p.pos.x - me.x, p.pos.z - me.z);
      p.root.visible = d < 135;
      if (p.root.visible) this.animatePirate(p, dt, t);
    }

    if (this.shots.length) this.updateShots(dt, me);
    if (!this.raid) return;
    this.stepRaid(dt, t, me);
  }

  stepRaid(dt, t, me) {
    const r = this.raid, B = r.boat, s = this.s, c = this.c;
    const rShore = shoreR(r.a), ca = cos(r.a), sa = sin(r.a);

    // Boat sailing & anchoring motion
    let wantSail = .14;
    if (r.phase === 'approach') {
      wantSail = 1.0;
      const goal = rShore + 8;
      const spd = clamp((r.boatR - goal) * .35, 2.2, 8.2);
      r.boatR = max(goal, r.boatR - spd * dt);
      r.boatYaw = atan2(-ca, -sa);
      if (r.boatR <= goal + .35) {
        r.phase = 'march'; r.t = 0;
        // Disembark crew onto landing beach
        r.crew.forEach((p, i) => {
          p.onBoat = false;
          const off = (i - (r.crew.length - 1) * .5) * 1.45;
          p.pos.set(r.landX - sa * off, height(r.landX - sa * off, r.landZ + ca * off), r.landZ + ca * off);
          p.yaw = atan2(r.digX - p.pos.x, r.digZ - p.pos.z);
          p.root.position.copy(p.pos);
        });
      }
    } else if (r.phase === 'depart') {
      wantSail = 1.0;
      const outYaw = atan2(ca, sa);
      r.boatYaw = turn(r.boatYaw, outYaw, dt * 1.8);
      if (abs(wrap(r.boatYaw - outYaw)) < .55) r.boatR += 7.8 * dt;
      if (r.boatR >= rShore + 110) { this.despawnRaid(true); return; }
    }

    // Smoothly furl/unfurl sail & wave-ride boat
    B.sailOpen = lerp(B.sailOpen, wantSail, min(1, dt * 2.4));
    B.sailPivot.scale.y = B.sailOpen;
    B.flag.rotation.y = sin(t * 5.2) * .28;

    const bx = ca * r.boatR, bz = sa * r.boatR;
    const by = waterY(bx, bz, t);
    const fx = sin(r.boatYaw) * 2.0, fz = cos(r.boatYaw) * 2.0;
    const pitch = clamp((waterY(bx - fx, bz - fz, t) - waterY(bx + fx, bz + fz, t)) * .16, -.22, .22);
    const roll = clamp((waterY(bx + fz * .45, bz - fx * .45, t) - waterY(bx - fz * .45, bz + fx * .45, t)) * .22, -.26, .26);
    B.group.position.set(bx, by - .08, bz);
    B.group.rotation.set(pitch, r.boatYaw, roll, 'YXZ');

    const dBoat = hyp(bx - me.x, bz - me.z);
    if (dBoat < 160) r.spotted = true;
    B.group.visible = dBoat < 280;

    // Warm flickering boat lantern at night
    const night = c.weather?.night ?? 0;
    B.lanternGlow.visible = night > .12;
    if (night > .12 && dBoat < 120) {
      const flick = (.85 + .15 * sin(t * 17 + bx)) * clamp((night - .12) * 2.2, 0, 1);
      this._v1.set(.48, 1.59, -2.82).applyMatrix4(B.group.matrixWorld);
      s.lights?.add?.(this._v1.x, this._v1.y, this._v1.z, 1.25 * flick);
    }
    if ((r.phase === 'approach' || r.phase === 'depart') && dBoat < 120 && rnd() < dt * 2.2) {
      c.rings?.add?.(bx + fx * 1.1, bz + fz * 1.1, 1.3, .7, 1.4);
    }

    // Count free alive pirates & alerted state
    const free = [];
    let anyAlert = false;
    for (const p of r.crew) {
      if (p.state === 'alive') {
        free.push(p);
        if (p.alerted) anyAlert = true;
      }
    }

    // If all crew are defeated while anchored, eventually drift boat away after 75s
    if (!free.length && r.phase !== 'approach' && r.phase !== 'depart') {
      r.emptyT += dt;
      if (r.emptyT > 75 && dBoat > 35) { r.phase = 'depart'; r.t = 0; }
    }

    // Neutral-unless-provoked checks
    const stealth = s.agility?.stealth?.() ?? 1;
    const detR = stealth < .7 ? 4.8 : 10.5;
    if (r.phase !== 'approach' && r.phase !== 'depart' && c.playing() && !s.rest) {
      // Getting near active unburied chest provokes crew
      if (r.chest && r.chest.visible && !r.mound && free.length) {
        if (hyp(r.chest.position.x - me.x, r.chest.position.z - me.z) < 4.0) {
          this.alertCrew(r.chest.position, 26);
        }
      }
      for (const p of free) {
        if (p.alerted) continue;
        if (p.lassoed > 0 || hyp(p.pos.x - me.x, p.pos.z - me.z) < detR) {
          this.alertCrew(p.pos, 22);
          break;
        }
      }
    }

    // Phase progression (pauses burial/guard timers while fighting)
    if (!anyAlert && free.length) {
      if (r.phase === 'march') {
        r.t += dt;
        const carrier = free[0];
        const dGoal = hyp(carrier.pos.x - r.digX, carrier.pos.z - r.digZ);
        if (dGoal < 2.6 || r.t > 38) { r.phase = 'bury'; r.t = 0; }
      } else if (r.phase === 'bury') {
        const nearDig = free.some(p => hyp(p.pos.x - r.digX, p.pos.z - r.digZ) < 4.2);
        if (nearDig) r.t += dt;
        if (r.t >= 18) {
          r.mound = this.addTreasure(r.digX, r.digZ, false, hyp(r.digX - me.x, r.digZ - me.z) < 42);
          r.chest.visible = false;
          for (const p of free) p.digging = false;
          r.phase = 'guard'; r.t = 0;
          s.dirty = true;
        }
      } else if (r.phase === 'guard') {
        r.t += dt;
        if (r.t >= 45) { r.phase = 'board'; r.t = 0; }
      } else if (r.phase === 'board') {
        r.t += dt;
        let allBoarded = true;
        for (const p of free) {
          if (p.onBoat) continue;
          if (hyp(p.pos.x - bx, p.pos.z - bz) < 5.5 || r.t > 30) {
            p.onBoat = true; p.speed = 0;
          } else allBoarded = false;
        }
        if (allBoarded) { r.phase = 'depart'; r.t = 0; }
      }
    }

    // Position treasure chest
    if (r.chest && !r.mound) {
      if (r.phase === 'approach') {
        this._v1.set(0, .38, .95).applyMatrix4(B.group.matrixWorld);
        r.chest.position.copy(this._v1);
        r.chest.rotation.set(0, r.boatYaw, 0);
        r.chest.visible = B.group.visible;
      } else if (r.phase === 'march' && free.length && !anyAlert) {
        const p = free[0];
        r.chest.position.set(p.pos.x + sin(p.yaw) * .48, p.pos.y + .78, p.pos.z + cos(p.yaw) * .48);
        r.chest.rotation.set(0, p.yaw, 0);
        r.chest.visible = p.root.visible;
      } else if (r.phase === 'bury') {
        const k = clamp(r.t / 18, 0, 1);
        r.chest.position.set(r.digX, height(r.digX, r.digZ) - k * .46, r.digZ);
        r.chest.rotation.set(0, r.a, 0);
        r.chest.visible = hyp(r.digX - me.x, r.digZ - me.z) < 135;
      } else {
        // Dropped on ground during fight or after crew defeated
        r.chest.position.y = height(r.chest.position.x, r.chest.position.z);
        r.chest.visible = hyp(r.chest.position.x - me.x, r.chest.position.z - me.z) < 135;
      }
    }

    // Step every crew pirate
    const seats = [[-.32, .38, -1.55], [.32, .38, -1.55], [-.36, .36, -.35], [.36, .36, -.35]];
    for (let i = 0; i < r.crew.length; i++) {
      const p = r.crew[i];
      if (p.onBoat && p.state === 'alive') {
        const st = seats[p.seatIdx % seats.length];
        this._v1.set(st[0], st[1], st[2]).applyMatrix4(B.group.matrixWorld);
        p.pos.copy(this._v1);
        p.yaw = r.boatYaw;
        p.speed = 0;
        p.root.position.copy(p.pos);
        p.root.rotation.y = p.yaw;
        p.root.visible = B.group.visible && dBoat < 135;
        if (p.root.visible) this.animatePirate(p, dt, t);
        continue;
      }

      if (p.carried || p.thrown) { p.root.visible = true; continue; }
      if (p.lassoed > 0) p.lassoed = max(0, p.lassoed - dt);
      if (p.stunT > 0) p.stunT = max(0, p.stunT - dt);
      const dMe = hyp(p.pos.x - me.x, p.pos.z - me.z);
      p.root.visible = dMe < 135;

      if (p.state === 'alive') {
        if (p.stunT > 0) { p.speed = 0; p.windup = 0; p.aimT = 0; }
        else if (p.alerted) this.stepCombat(p, dt, me, dMe);
        else this.stepRoutine(p, i, free, r, dt, t, bx, bz, dMe);
      } else if (p.state === 'dead') {
        this.stepFallPhysics(p, dt);
      }

      p.root.position.copy(p.pos);
      p.root.rotation.y = p.yaw;
      if (p.root.visible) this.animatePirate(p, dt, t);
    }
  }

  stepRoutine(p, idx, free, r, dt, t, bx, bz, dMe) {
    p.digging = false;
    if (p.lassoed > 0) { p.speed = 0; return; }
    if (p.invest) {
      p.invest.t -= dt;
      const dist = hyp(p.invest.x - p.pos.x, p.invest.z - p.pos.z);
      if (p.invest.t <= 0) {
        p.invest = null;
      } else if (dist > 1.25) {
        this.movePirate(p, p.invest.x, p.invest.z, 1.85, 1.15, dt, false);
        return;
      } else {
        p.speed = 0;
        p.invest.look = (p.invest.look || 0) + dt;
        p.yaw += sin(p.invest.look * 2.1) * dt * .95;
        if (p.invest.look > 3.2) p.invest = null;
        return;
      }
    }
    let tx = p.pos.x, tz = p.pos.z, spd = 2.0, stopR = .6;

    if (r.phase === 'march') {
      const rank = free.indexOf(p);
      const off = (rank - (free.length - 1) * .5) * 1.6;
      const sa = sin(r.a), ca = cos(r.a);
      tx = r.digX - sa * off + ca * (rank > 0 ? 1.8 : 0);
      tz = r.digZ + ca * off + sa * (rank > 0 ? 1.8 : 0);
      spd = 2.25; stopR = .9;
    } else if (r.phase === 'bury') {
      const rank = free.indexOf(p);
      if (rank === 0 || (rank === 1 && free.length >= 4)) {
        const side = rank === 0 ? -1 : 1;
        tx = r.digX + cos(r.a + side * .9) * 1.15;
        tz = r.digZ + sin(r.a + side * .9) * 1.15;
        spd = 2.1; stopR = .55;
        if (hyp(p.pos.x - tx, p.pos.z - tz) < .9) {
          p.digging = true;
          p.yaw = turn(p.yaw, atan2(r.digX - p.pos.x, r.digZ - p.pos.z), dt * 6);
          if (dMe < 45 && rnd() < dt * 2.4) {
            this._dustD.x = rr(-1, 1); this._dustD.z = rr(-1, 1);
            this.c.fx.dust(r.digX + rr(-.4, .4), height(r.digX, r.digZ) + .05, r.digZ + rr(-.4, .4), this._dustD, 4.2);
            if (dMe < 32 && this.digSndT <= 0) {
              this.digSndT = 1.15;
              this.c.sound.burst?.(950, .11, .06, 'bandpass', 1.2, 420);
            }
          }
        }
      } else {
        // Patrol slowly around the digger
        const ang = t * .28 + idx * 2.2;
        tx = r.digX + cos(ang) * 5.2; tz = r.digZ + sin(ang) * 5.2;
        spd = 1.45; stopR = 1.0;
      }
    } else if (r.phase === 'guard') {
      p.patrolT -= dt;
      if (p.patrolT <= 0) {
        p.patrolT = rr(3.5, 7.5);
        const mix = rnd();
        p.patrolX = lerp(r.landX, r.digX, mix) + rr(-5.5, 5.5);
        p.patrolZ = lerp(r.landZ, r.digZ, mix) + rr(-5.5, 5.5);
      }
      tx = p.patrolX; tz = p.patrolZ; spd = 1.5; stopR = 1.2;
    } else if (r.phase === 'board') {
      tx = bx; tz = bz; spd = 2.4; stopR = 1.0;
    }

    if (!p.digging) this.movePirate(p, tx, tz, spd, stopR, dt, r.phase === 'board');
    else p.speed = 0;
  }

  stepCombat(p, dt, me, dMe) {
    // De-aggro if player escapes far away (>45m for 12s)
    if (dMe > 45) {
      p.calmT += dt;
      if (p.calmT >= 12) { p.alerted = false; p.windup = 0; p.aimT = 0; p.calmT = 0; return; }
    } else p.calmT = 0;

    p.atkCd = max(0, p.atkCd - dt);
    p.swingT = max(0, p.swingT - dt);

    // Apply knockback decay
    if (hyp(p.vel.x, p.vel.z) > .05) {
      p.pos.x += p.vel.x * dt; p.pos.z += p.vel.z * dt;
      const k = max(0, 1 - 7 * dt); p.vel.x *= k; p.vel.z *= k;
      p.pos.y = height(p.pos.x, p.pos.z);
    }

    if (p.lassoed > 0) { p.speed = 0; p.windup = 0; p.aimT = 0; return; }
    if (p.flinch > 0) { p.flinch -= dt; p.speed = 0; return; }

    const toMe = atan2(me.x - p.pos.x, me.z - p.pos.z);
    const canHurt = this.c.playing() && !this.s.rest;

    // Ranged combat (archer / crossbow)
    if (p.ranged) {
      p.yaw = turn(p.yaw, toMe, dt * 8);
      if (p.aimT > 0) {
        p.speed = 0;
        p.aimT += dt;
        const dur = p.ranged === 'bolt' ? 1.05 : .85;
        if (p.aimT >= dur) {
          p.aimT = 0;
          if (canHurt && dMe < 36) this.fireShot(p, me);
          p.atkCd = p.ranged === 'bolt' ? rr(2.5, 3.3) : rr(1.9, 2.6);
        }
        return;
      }
      if (dMe < 9.5) {
        const bx = p.pos.x - sin(toMe) * 4, bz = p.pos.z - cos(toMe) * 4;
        this.movePirate(p, bx, bz, p.spd * .78, .4, dt, false, toMe);
      } else if (dMe > 18.0) {
        this.movePirate(p, me.x, me.z, p.spd, 14, dt, false);
      } else if (p.atkCd <= 0 && canHurt) {
        p.aimT = .01; p.speed = 0;
      } else {
        const sx = p.pos.x + cos(toMe) * p.strafeDir * 3, sz = p.pos.z - sin(toMe) * p.strafeDir * 3;
        this.movePirate(p, sx, sz, p.spd * .45, .3, dt, false, toMe);
      }
      return;
    }

    // Melee combat with clear 0.45s telegraphed windup
    if (p.windup > 0) {
      p.windup -= dt; p.speed = 0;
      if (p.windup > .20) p.yaw = turn(p.yaw, toMe, dt * 7);
      if (p.windup <= 0) {
        p.swingT = .28;
        p.atkCd = rr(1.15, 1.75);
        this.c.sound.burst?.(920, .11, .14, 'bandpass', 1.3, 420);
        if (canHurt && dMe < p.range + .65 && abs(wrap(p.yaw - toMe)) < 1.15) {
          this.s.vitals?.hurt?.(p.dmg / 100, p.pos);
        }
      }
      return;
    }

    if (dMe <= p.range && p.atkCd <= 0 && canHurt) {
      p.windup = p.windupDur; p.speed = 0;
      p.yaw = turn(p.yaw, toMe, dt * 10);
      this.c.sound.tone?.(360, 490, .08, .06, 'triangle');
      return;
    }

    if (dMe <= p.range + 1.5 && p.atkCd > 0) {
      // Circle briefly between strikes
      if (rnd() < dt * .5) p.strafeDir *= -1;
      const sx = p.pos.x + cos(toMe) * p.strafeDir * 2.5;
      const sz = p.pos.z - sin(toMe) * p.strafeDir * 2.5;
      this.movePirate(p, sx, sz, p.spd * .48, .2, dt, false, toMe);
    } else {
      this.movePirate(p, me.x, me.z, p.spd, p.range * .85, dt, false);
    }
  }

  movePirate(p, tx, tz, spd, stopR, dt, allowWater = false, faceYaw = null) {
    const dx = tx - p.pos.x, dz = tz - p.pos.z, d = hyp(dx, dz);
    if (d <= stopR) {
      p.speed = lerp(p.speed, 0, min(1, dt * 8));
      if (faceYaw !== null) p.yaw = turn(p.yaw, faceYaw, dt * 7);
      return;
    }
    const nx = dx / d, nz = dz / d;
    let mx = nx * spd, mz = nz * spd;
    // Soft separation from crewmates
    if (this.raid) {
      for (const q of this.raid.crew) {
        if (q === p || q.onBoat || q.state !== 'alive') continue;
        const sx = p.pos.x - q.pos.x, sz = p.pos.z - q.pos.z, sd = hyp(sx, sz);
        if (sd > .01 && sd < .95) { mx += (sx / sd) * 1.6; mz += (sz / sd) * 1.6; }
      }
    }
    const nxPos = p.pos.x + mx * dt, nzPos = p.pos.z + mz * dt;
    if (!allowWater && offshore(nxPos, nzPos) > 1.8) { p.speed = 0; return; }
    p.pos.x = nxPos; p.pos.z = nzPos;
    // Solid pushout
    for (const o of this.c.solids) {
      if (o.r <= 0 || abs(o.x - p.pos.x) > 4 || abs(o.z - p.pos.z) > 4) continue;
      const ox = p.pos.x - o.x, oz = p.pos.z - o.z, od = hyp(ox, oz), minR = o.r + .38;
      if (od < minR && od > .001) { p.pos.x = o.x + ox / od * minR; p.pos.z = o.z + oz / od * minR; }
    }
    const gy = height(p.pos.x, p.pos.z);
    p.pos.y = allowWater ? max(gy, waterY(p.pos.x, p.pos.z, this.c.time()) - .55) : gy;
    p.speed = hyp(mx, mz);
    p.yaw = turn(p.yaw, faceYaw !== null ? faceYaw : atan2(mx, mz), dt * 7);
    p.phase += p.speed * dt * 2.55;
  }

  stepFallPhysics(p, dt) {
    if (hyp(p.vel.x, p.vel.z) > .04 || p.vel.y > .04) {
      p.vel.y -= 13 * dt;
      p.pos.x += p.vel.x * dt; p.pos.y += p.vel.y * dt; p.pos.z += p.vel.z * dt;
      const gy = height(p.pos.x, p.pos.z);
      if (p.pos.y <= gy) {
        p.pos.y = gy; p.vel.y = 0;
        const f = max(0, 1 - 8 * dt); p.vel.x *= f; p.vel.z *= f;
      }
    }
  }

  // ---- procedural humanoid animation ----
  animatePirate(p, dt, t) {
    const { hips, torso, head, armL, armR, legL, legR } = p;
    const k = min(1, dt * 11);

    if (p.carried) {
      // Draped naturally over the rider's shoulder
      hips.position.y = .88;
      hips.rotation.set(0, 0, 0);
      torso.rotation.set(.92, 0, 0);
      head.rotation.set(.35, 0, 0);
      armL.rotation.set(-1.15, 0, .18);
      armR.rotation.set(-1.10, 0, -.18);
      legL.rotation.set(.58, 0, .06);
      legR.rotation.set(.54, 0, -.06);
      return;
    }

    if (p.state === 'dead') {
      p.fallT = min(1, p.fallT + dt * 2.4);
      const e = p.fallT * p.fallT * (3 - 2 * p.fallT);
      hips.position.y = lerp(.88, .15, e);
      hips.rotation.x = lerp(0, -1.52, e);
      hips.rotation.z = lerp(0, .25, e);
      torso.rotation.set(.08 * e, 0, .12 * e);
      armL.rotation.set(-.35 * e, 0, .95 * e);
      armR.rotation.set(.25 * e, 0, -.85 * e);
      legL.rotation.set(.18 * e, 0, .22 * e);
      legR.rotation.set(-.12 * e, 0, -.26 * e);
      return;
    }

    if (p.state === 'ko') {
      p.fallT = min(1, p.fallT + dt * 2.2);
      const e = p.fallT * p.fallT * (3 - 2 * p.fallT);
      hips.position.y = lerp(.88, .16, e);
      hips.rotation.x = lerp(0, 1.48, e);
      hips.rotation.z = lerp(0, -.18, e);
      torso.rotation.set(.14 * e + sin(t * 1.6) * .025, 0, 0);
      head.rotation.set(.22 * e, .35 * e, 0);
      armL.rotation.set(-.8 * e, 0, .45 * e);
      armR.rotation.set(-.6 * e, 0, -.4 * e);
      legL.rotation.set(.28 * e, 0, .12 * e);
      legR.rotation.set(.14 * e, 0, -.14 * e);
      return;
    }

    if (p.state === 'tied') {
      p.fallT = min(1, p.fallT + dt * 3.0);
      const e = p.fallT * p.fallT * (3 - 2 * p.fallT);
      const wig = sin(t * 4.5 + p.seatIdx) * .12 * e;
      hips.position.y = lerp(.88, .20, e);
      hips.rotation.x = lerp(0, .12, e);
      hips.rotation.z = lerp(0, 1.45, e);
      torso.rotation.set(.22 * e + wig, wig * .7, 0);
      head.rotation.set(-.25 * e, sin(t * 2.6 + p.seatIdx) * .35, 0);
      armL.rotation.set(.45 * e, 0, -.22 * e);
      armR.rotation.set(.45 * e, 0, .22 * e);
      legL.rotation.set(.38 * e + wig * .6, 0, -.05);
      legR.rotation.set(.32 * e - wig * .6, 0, .05);
      return;
    }

    // Alive: reset hips upright (or kneeling if lassoed)
    if (p.lassoed > 0) {
      const str = sin(t * 9 + p.seatIdx) * .14;
      hips.position.y = lerp(hips.position.y, .50, k);
      hips.rotation.x = lerp(hips.rotation.x, .18, k);
      hips.rotation.z = lerp(hips.rotation.z, str * .5, k);
      torso.rotation.set(.22, str, 0);
      armL.rotation.set(-1.1 + str, 0, .35);
      armR.rotation.set(-1.1 - str, 0, -.35);
      legL.rotation.set(-1.35, 0, .12);
      legR.rotation.set(-1.35, 0, -.12);
      return;
    }

    const stride = clamp(p.speed / 3.4, 0, 1);
    const sw = sin(p.phase) * .68 * stride;
    hips.position.y = lerp(hips.position.y, .88 + abs(cos(p.phase)) * .035 * stride, k);
    hips.rotation.x = lerp(hips.rotation.x, 0, k);
    hips.rotation.z = lerp(hips.rotation.z, 0, k);

    legL.rotation.set(sw, 0, 0);
    legR.rotation.set(-sw, 0, 0);

    let tRx = .06 * stride, tRy = -sw * .18, tRz = 0;
    let aLx = -sw * .75, aLz = .08;
    let aRx = sw * .75, aRz = -.08;
    let hRy = sin(t * .9 + p.seatIdx * 2) * .18;

    // Carrying chest during march
    const carrying = this.raid && this.raid.phase === 'march' && !p.alerted && this.raid.crew.find(q => q.state === 'alive') === p;
    if (carrying) {
      aLx = -.88; aLz = -.18; aRx = -.88; aRz = .18; tRx = .10;
    } else if (p.digging) {
      const dg = sin(t * 4.2 + p.seatIdx);
      tRx = .42 + dg * .22;
      aLx = -.85 + dg * .48; aLz = -.15;
      aRx = -.95 + dg * .52; aRz = .15;
    } else if (p.flinch > 0) {
      tRx = -.32; aLx = -.55; aLz = .55; aRx = -.55; aRz = -.55;
    } else if (p.windup > 0) {
      // Clear telegraphed windup
      const w = 1 - clamp(p.windup / p.windupDur, 0, 1);
      tRx = -.12; tRy = -.58 * w;
      aRx = lerp(-.5, -2.42, w); aRz = -.38 * w;
      aLx = -.55; aLz = .32;
    } else if (p.swingT > 0) {
      const f = 1 - clamp(p.swingT / .28, 0, 1);
      tRx = .16; tRy = lerp(-.45, .58, f);
      aRx = p.kind === 'pike' ? lerp(-1.55, -1.45, f) : lerp(-2.1, -.35, f);
      aRz = p.kind === 'pike' ? 0 : lerp(-.3, .55, f);
    } else if (p.aimT > 0) {
      if (p.ranged === 'arrow') {
        tRy = -.52; hRy = .52;
        aLx = -1.52; aLz = .06;
        aRx = -1.48; aRz = -.48;
      } else {
        tRy = -.18; hRy = .18;
        aRx = -1.52; aRz = .04;
        aLx = -1.36; aLz = .36;
      }
    } else if (p.alerted) {
      // Ready combat guard stance
      aRx = -.62 + sw * .25; aLx = -.45 - sw * .25;
      tRx = .10;
    }

    torso.rotation.x = lerp(torso.rotation.x, tRx, k);
    torso.rotation.y = lerp(torso.rotation.y, tRy, k);
    torso.rotation.z = lerp(torso.rotation.z, tRz, k);
    head.rotation.y = lerp(head.rotation.y, hRy, k);
    armL.rotation.x = lerp(armL.rotation.x, aLx, k);
    armL.rotation.z = lerp(armL.rotation.z, aLz, k);
    armR.rotation.x = lerp(armR.rotation.x, aRx, k);
    armR.rotation.z = lerp(armR.rotation.z, aRz, k);
  }

  // ---- player interaction prompts ----
  actions(near, R) {
    const s = this.s, c = this.c;

    // 1. Loot defeated / KO / tied pirates
    for (const p of this.all()) {
      if (p.state === 'alive' || p.looted) continue;
      near(p.pos.x, p.pos.z, 2.0, 'Loot pirate', () => {
        s.busy = .5;
        s.hands.take(p.pos.x, p.pos.y + .22, p.pos.z, () => {
          if (p.looted) return;
          p.looted = true;
          if (p.weaponMesh) p.weaponMesh.visible = false;
          if (p.bowMesh) p.bowMesh.visible = false;
          const got = [];
          const w = p.lootWeapon;
          if (w && !s.items[w]) {
            s.add(w, 1);
            got.push(WEAPONS?.[w]?.name || w);
          }
          if (p.kind === 'crossbow') { s.add('bolts', 4 + ((rnd() * 4) | 0)); got.push('bolts'); }
          else if (p.kind === 'archer') { s.add('arrows', 4 + ((rnd() * 3) | 0)); got.push('arrows'); }
          if (rnd() < .72) { s.add('bandage', 1); got.push('bandage'); }
          if (rnd() < .65) { s.add('cloth', 1); got.push('cloth'); }
          const g = 1 + ((rnd() * 3) | 0);
          s.add('gold', g);
          got.push(`${g} gold`);
          c.toast(`Looted: ${got.join(', ')}.`, 3000);
          c.sound.rustle?.();
          s.save();
        });
      });
    }

    // 2. Open dropped unburied chest if no alive pirates remain nearby
    const rd = this.raid;
    if (rd && rd.chest && rd.chest.visible && !rd.mound && !rd.chestLooted && rd.phase !== 'approach') {
      const cx = rd.chest.position.x, cz = rd.chest.position.z;
      const guarded = rd.crew.some(p => p.state === 'alive' && !p.onBoat && hyp(p.pos.x - cx, p.pos.z - cz) < 12);
      if (!guarded) {
        near(cx, cz, 2.5, 'Open pirate chest', () => {
          s.busy = .6;
          s.hands.take(cx, rd.chest.position.y + .35, cz, () => {
            if (rd.chestLooted) return;
            rd.chestLooted = true;
            if (rd.chest.userData?.lid) rd.chest.userData.lid.rotation.x = -1.75;
            if (rd.chest.userData?.goldMound) rd.chest.userData.goldMound.visible = true;
            c.sound.tada?.(true);
            this.awardTreasureLoot(cx, rd.chest.position.y, cz);
            s.save();
          });
        });
      }
    }

    // 3. Dig up buried treasure mounds peacefully anytime
    const hasSpade = s.items.shovel > 0;
    for (const m of this.treasures) {
      if (m.dug) continue;
      near(m.x, m.z, 2.6, hasSpade ? 'Dig up treasure' : 'Needs a spade', () => {
        if (!s.items.shovel) {
          c.toast('Crossed sticks over fresh sand. I need a spade.', 2800);
          return;
        }
        s.spade(m.x, m.z, () => this.unearthTreasure(m));
      });
    }
    void R;
  }

  // ---- compass & map markers ----
  marks(add) {
    const me = this.c.me();
    if (this.raid && this.raid.boat) {
      const bp = this.raid.boat.group.position;
      if (this.raid.spotted || hyp(bp.x - me.x, bp.z - me.z) < 160) {
        this.raid.spotted = true;
        add('boat', bp.x, bp.z, 'Pirate boat', '#ff8a5a', 3);
      }
    }
    for (const m of this.treasures) {
      if (!m.dug && m.seen) add('x', m.x, m.z, 'Buried treasure', '#ffd27a', 2);
    }
  }

  mapMarks() {
    const out = [], me = this.c.me();
    if (this.raid && this.raid.boat) {
      const bp = this.raid.boat.group.position;
      if (this.raid.spotted || hyp(bp.x - me.x, bp.z - me.z) < 160) {
        out.push({ k: 'boat', x: bp.x, z: bp.z, name: 'Pirate boat' });
      }
    }
    for (const m of this.treasures) {
      if (!m.dug && m.seen) out.push({ k: 'x', x: m.x, z: m.z, name: 'Buried treasure' });
    }
    return out;
  }

  // ---- backwards-compatible save data ----
  data() {
    const r = x => +x.toFixed(1);
    return {
      nextDay: this.nextDay,
      lastAngles: this.lastAngles.map(a => +a.toFixed(3)),
      treasures: this.treasures.map(m => ({
        x: r(m.x), z: r(m.z), yaw: +(m.yaw || 0).toFixed(2),
        dug: m.dug ? 1 : 0, seen: m.seen ? 1 : 0,
      })),
    };
  }

  load(d) {
    if (!d || typeof d !== 'object') return;
    if (Number.isFinite(+d.nextDay)) this.nextDay = max(1, +d.nextDay | 0);
    if (Array.isArray(d.lastAngles)) {
      this.lastAngles = d.lastAngles.filter(Number.isFinite).slice(-8);
    }
    for (const m of this.treasures) this.group.remove(m.mesh);
    this.treasures = [];
    if (Array.isArray(d.treasures)) {
      for (const q of d.treasures.slice(0, 40)) {
        if (!q || !Number.isFinite(+q.x) || !Number.isFinite(+q.z)) continue;
        this.addTreasure(+q.x, +q.z, !!q.dug, !!q.seen, Number.isFinite(+q.yaw) ? +q.yaw : 0);
      }
    }
  }
}
