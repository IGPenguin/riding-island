// Periodic pirate raids: weathered sloop sails into varied coves every 3-5 days, crew marches inland
// to bury a treasure chest (neutral unless provoked), guards briefly, and departs. Supports stealth,
// melee/ranged combat, non-lethal knockouts, lasso hogtie, looting, and peaceful treasure digging.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore, shoreR, waterY, fresh } from './island.js';
import { oldWood, cloth } from './matter.js';
import { loft } from './rider.js';
import { makeWeaponMesh, WEAPONS, isBow, isCrossbow } from './weapons.js';
import { WEAR } from './wardrobe.js';
import { LOOKS } from './clothes.js';
import { BARDING } from './barding.js';

const V = THREE.Vector3, Q = THREE.Quaternion, C3 = THREE.Color;
const { sin, cos, abs, min, max, hypot: hyp, atan2, PI } = Math, TAU = PI * 2;
const { clamp, lerp } = THREE.MathUtils;
const rnd = Math.random, rr = (a, b) => a + rnd() * (b - a);
const wrap = a => atan2(sin(a), cos(a));
const turn = (a, b, k) => a + wrap(b - a) * min(1, k);

const PIRATE_LOOT_WEAPONS = ['cutlass', 'scimitar', 'machete', 'kukri', 'rapier', 'pike', 'boardaxe', 'pickaxe', 'mattock', 'crossbow', 'arbalest'];
const PIRATE_EXCLUSIVES = ['eyepatch', 'earring', 'plume_tricorn', 'bandolier', 'sailorshirt'];
const PIRATE_CLOTHES_POOL = [...PIRATE_EXCLUSIVES, 'tricorn', 'corsaircoat', 'pirateboots', 'headsash', 'sash', 'bandana', 'neckbandanablack', 'neckbandanared', 'braidsash', 'silverbelt', 'leathervest', 'ridingcoat'];
const VARIANT_ROLL = {
  cutlass: ['scimitar', 'rapier'],
  machete: ['kukri'],
  crossbow: ['arbalest'],
  brute: ['boardaxe', 'mattock'],
};

const ARCH = {
  cutlass:  { name: 'Cutlass Raider', hp: 70,  poise: 42, armor: 1.0,  weapon: 'cutlass',  loot: 'cutlass',  range: 2.05, dmg: 14, spd: 3.7, skin: '#c89167', hair: '#251a13', beard: 'full',    shirt: '#e6dcc6', vest: '#6c241f', sash: '#a82c22', pants: '#2d2926', hat: 'bandana', hatCol: '#b02820', bandolier: true, earring: true, scale: 1.0 },
  archer:   { name: 'Pirate Archer',  hp: 55,  poise: 30, armor: 1.0,  weapon: 'bow',      loot: null,       range: 15.0, dmg: 13, spd: 3.5, skin: '#d4a37d', hair: '#3d2a1c', beard: 'goatee',  shirt: '#dfd7c5', vest: '#1f3b58', sash: '#8a3c28', pants: '#352c24', hat: 'cap',     hatCol: '#5d4229', quiver: true, stripes: true, scale: 0.98, ranged: 'arrow' },
  crossbow: { name: 'Crossbowman',    hp: 65,  poise: 32, armor: 1.0,  weapon: 'crossbow', loot: 'crossbow', range: 17.0, dmg: 19, spd: 3.3, skin: '#bf8b64', hair: '#453d37', beard: 'stubble', shirt: '#d3c2a0', vest: '#8c6e46', sash: '#5c221d', pants: '#2c2620', hat: 'tricorn', hatCol: '#24201d', coat: true, eyepatch: true, bandolier: true, scale: 1.0, ranged: 'bolt' },
  pike:     { name: 'Pirate Lookout', hp: 75,  poise: 48, armor: 1.0,  weapon: 'pike',     loot: 'pike',     range: 2.65, dmg: 16, spd: 3.4, skin: '#8d5d3f', hair: '#181412', beard: 'braid',   shirt: '#dcd0b8', vest: '#334634', sash: '#b07b2e', pants: '#282624', hat: 'wide',    hatCol: '#4a3624', bandolier: true, scale: 1.02 },
  machete:  { name: 'Bush Raider',    hp: 75,  poise: 36, armor: 1.0,  weapon: 'machete',  loot: 'machete',  range: 2.05, dmg: 15, spd: 3.6, skin: '#ba8257', hair: '#1f1611', beard: 'stache',  shirt: '#d7c9ab', vest: '#5b3f27', sash: '#3e5e41', pants: '#302b24', hat: 'bandana', hatCol: '#913320', bracers: true, earring: true, scale: 1.0 },
  brute:    { name: 'Armored Bosun',  hp: 115, poise: 85, armor: 0.62, weapon: 'axe',      loot: 'pickaxe',  range: 2.25, dmg: 22, spd: 2.9, skin: '#cf9f7d', hair: '#1e1917', beard: 'full',    shirt: '#3a3531', vest: '#2a2d32', sash: '#7c201a', pants: '#221f1d', hat: 'tricorn', hatCol: '#1d1a18', cuirass: true, eyepatch: true, plume: '#a8221c', bracers: true, scale: 1.07 },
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
function makeGlintTex() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d'), c = 32;
  const rg = g.createRadialGradient(c, c, 1, c, c, 28);
  rg.addColorStop(0, 'rgba(255,255,245,1)');
  rg.addColorStop(.24, 'rgba(255,232,140,.85)');
  rg.addColorStop(.6, 'rgba(255,180,60,.25)');
  rg.addColorStop(1, 'rgba(255,150,30,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(255,252,225,0.92)';
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(c, 3); g.lineTo(c, 61);
  g.moveTo(3, c); g.lineTo(61, c);
  g.stroke();
  g.strokeStyle = 'rgba(255,224,120,0.55)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(12, 12); g.lineTo(52, 52);
  g.moveTo(52, 12); g.lineTo(12, 52);
  g.stroke();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBarSprite() {
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 14;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false });
  const sp = new THREE.Sprite(mat);
  sp.position.set(0, 2.08, 0);
  sp.scale.set(.78, .17, 1);
  sp.renderOrder = 20;
  sp.visible = false;
  return { bar: sp, barCv: cv, barTex: tex, barMat: mat };
}

function makeWeaveTex(kind = 'cloth') {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 128, 128);
  if (kind === 'cloth') {
    for (let y = 0; y < 128; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        const w = ((x >> 1) + (y >> 1)) & 1 ? 148 : 108;
        const j = (((x * 37 + y * 91) ^ (x * 13)) & 15) - 8;
        const v = clamp(w + j, 60, 210) | 0;
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, 2, 2);
      }
    }
  } else {
    for (let i = 0; i < 600; i++) {
      const x = (i * 53) % 128, y = (i * 97 + (i >> 2) * 19) % 128;
      const v = 104 + ((i * 29) & 47);
      g.fillStyle = `rgba(${v},${v},${v},.45)`;
      g.beginPath(); g.arc(x, y, 1.5 + (i % 3), 0, TAU); g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function paintUvGeo(g, hex, shadeFn, uvScale = 2.6) {
  const n = paintGeo(g, hex, shadeFn);
  const p = n.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    uv[i * 2] = (atan2(x, z) / TAU + .5) * uvScale;
    uv[i * 2 + 1] = y * uvScale;
  }
  n.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return n;
}

function makeMats() {
  const clothBump = makeWeaveTex('cloth');
  const leatherBump = makeWeaveTex('leather');
  return {
    hullWood: oldWood('#4a3727', .90),
    trimWood: oldWood('#6e553c', .86),
    chestWood: oldWood('#5c3d24', .84),
    stickWood: oldWood('#8a765e', .92),
    sailCloth: cloth('#4d4237'),
    flagCloth: cloth('#2b2420'),
    pirateCloth: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, metalness: .02, bumpMap: clothBump, bumpScale: .012, envMapIntensity: .75, side: THREE.DoubleSide }),
    pirateSkin: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .70, metalness: .02, envMapIntensity: .68 }),
    pirateLeather: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .50, metalness: .08, bumpMap: leatherBump, bumpScale: .014, envMapIntensity: .85, side: THREE.DoubleSide }),
    brass: new THREE.MeshStandardMaterial({ color: '#d4a644', metalness: .82, roughness: .28 }),
    iron: new THREE.MeshStandardMaterial({ color: '#383d44', metalness: .76, roughness: .36 }),
    gold: new THREE.MeshStandardMaterial({ color: '#e8ba3a', metalness: .84, roughness: .24 }),
    glow: new THREE.MeshBasicMaterial({ color: '#ffbe58' }),
    rope: new THREE.MeshStandardMaterial({ color: '#c4a674', roughness: .94 }),
    sand: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .96 }),
    glint: new THREE.SpriteMaterial({ map: makeGlintTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true }),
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

// ---- articulated high-craft anatomical pirate rig (with elbows, knees, sculpted faces & layered outfits) ----
function makePirateRig(kind, M, s, wepId) {
  const A = ARCH[kind] || ARCH.cutlass;
  const wep = wepId || A.weapon;
  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = .88;
  root.add(hips);

  const skin = A.skin || '#c9976f';
  const hair = A.hair || '#261b14';
  const bootCol = '#2a1d14';
  const leatherCol = '#3b2618';
  const shirtC = new C3(A.shirt), vestC = new C3(A.vest), skinC = new C3(skin);

  const loftPart = (rings, seg = 16, sub = 3) => loft(rings, seg, sub);
  const addMerged = (parent, parts, mat, cast = true, recv = true) => {
    if (!parts.length) return null;
    const m = new THREE.Mesh(joinGeo(parts), mat);
    m.castShadow = cast; m.receiveShadow = recv;
    parent.add(m);
    return m;
  };

  // ---- 1. TORSO (anatomical lofted chest/waist/hips + layered waistcoat/coat + sash + leather belt/bandolier + brass trim) ----
  const torso = new THREE.Group();
  const tCloth = [], tSkin = [], tLeather = [], tBrass = [];

  // Pelvis / upper trousers
  tCloth.push(paintUvGeo(loftPart([
    [-.065, .170, .114, -.004], [.01, .176, .118, -.002], [.08, .162, .110, 0],
  ], 16, 2), A.pants, (x, y, z) => .86 + .14 * clamp((y + .06) / .14, 0, 1) + (z < -.06 ? -.06 : 0)));

  // Shirt torso (masculine V-taper: waist -> broad pectoral chest -> trapezius shoulders)
  const shirtG = loftPart([
    [.06, .156, .106, 0],
    [.15, .164, .112, .003],
    [.27, .192, .128, .009],
    [.39, .212, .134, .012],
    [.47, .198, .118, .004],
    [.515, .102, .086, .002],
  ], 18, 3);
  tCloth.push(paintUvGeo(shirtG, A.shirt, (x, y, z) => {
    const fold = .95 + .07 * sin(x * 36 + y * 14);
    if (A.stripes) {
      const stripe = ((Math.floor((y - .06) / .056)) & 1) === 0;
      const c = stripe ? vestC : shirtC;
      const sh = (.86 + .18 * clamp((y - .06) / .45, 0, 1)) * fold;
      return [c.r * sh, c.g * sh, c.b * sh];
    }
    if (z > .075 && y > .375 && abs(x) < (.028 + (y - .375) * .36)) {
      const sh = .92 + .10 * clamp((y - .37) / .14, 0, 1);
      return [skinC.r * sh, skinC.g * sh, skinC.b * sh];
    }
    const sh = (.86 + .18 * clamp((y - .06) / .46, 0, 1)) * fold;
    return [shirtC.r * sh, shirtC.g * sh, shirtC.b * sh];
  }));

  // Open shirt collar flaps
  if (!A.stripes && !A.cuirass) {
    tCloth.push(
      paintUvGeo(boxPart(.052, .072, .014, -.042, .475, .092, .22, -.42, -.28), A.shirt, () => 1.02),
      paintUvGeo(boxPart(.052, .072, .014, .042, .475, .092, .22, .42, .28), A.shirt, () => 1.02),
    );
  }

  // Layered 3D Waistcoat / Corsair Coat over the shirt
  if (!A.stripes) {
    const vestBot = A.coat ? -.12 : .075;
    const vestRings = A.coat ? [
      [-.14, .214, .148, -.010], [-.02, .192, .134, -.004], [.09, .170, .118, .002],
      [.22, .190, .128, .009], [.38, .222, .142, .013], [.475, .206, .124, .005], [.51, .112, .092, .002],
    ] : [
      [vestBot, .168, .116, .001], [.16, .175, .121, .005], [.29, .203, .136, .011],
      [.40, .221, .142, .014], [.475, .205, .124, .005], [.51, .110, .090, .002],
    ];
    const vg = loftPart(vestRings, 20, 3);
    const vp = vg.attributes.position, vi = vg.index;
    const keepI = [];
    for (let i = 0; i < vi.count; i += 3) {
      const a = vi.getX(i), b = vi.getX(i + 1), c = vi.getX(i + 2);
      const mx = (vp.getX(a) + vp.getX(b) + vp.getX(c)) / 3;
      const my = (vp.getY(a) + vp.getY(b) + vp.getY(c)) / 3;
      const mz = (vp.getZ(a) + vp.getZ(b) + vp.getZ(c)) / 3;
      const gapW = my > .34 ? .068 + (my - .34) * .12 : (A.coat && my < .06 ? .085 : .060);
      if (mz > .065 && abs(mx) < gapW) continue;
      keepI.push(a, b, c);
    }
    vg.setIndex(keepI); vg.computeVertexNormals();
    tCloth.push(paintUvGeo(vg, A.vest, (x, y, z) => {
      const hem = y < vestBot + .04 ? .82 : 1;
      const lapel = z > .08 && abs(x) < .105 ? 1.12 : 1;
      return (.84 + .20 * clamp((y - vestBot) / .6, 0, 1)) * hem * lapel;
    }));
    for (let k = 0; k < (A.coat ? 4 : 3); k++) {
      const by = .15 + k * .085;
      tBrass.push(
        sphPart(.0095, 1, 1, .6, -.072, by, .128 + (k > 1 ? .012 : 0), 6).toNonIndexed(),
        sphPart(.0095, 1, 1, .6, .072, by, .128 + (k > 1 ? .012 : 0), 6).toNonIndexed(),
      );
    }
  }

  // Draped Pirate Cloth Waist Sash + hanging side tail
  tCloth.push(
    paintUvGeo(loftPart([
      [.028, .178, .124, .002], [.062, .184, .128, .003], [.102, .176, .122, .002],
    ], 16, 2), A.sash || '#9e2b20', (x, y) => .86 + .16 * sin(y * 115 + x * 18)),
    paintUvGeo(boxPart(.058, .22, .020, -.162, -.05, .062, .08, -.28, .12), A.sash || '#9e2b20', (x, y) => .82 + .18 * clamp((y + .16) / .22, 0, 1)),
    paintUvGeo(boxPart(.044, .17, .018, -.175, -.04, .024, -.06, -.35, .18), A.sash || '#9e2b20', () => .78),
  );

  // Heavy Leather Belt + Side Pouch + Diagonal Chest Bandolier + Brass Buckle
  tLeather.push(
    paintUvGeo(loftPart([
      [.054, .185, .130, .003], [.080, .187, .132, .003], [.104, .184, .130, .003],
    ], 16, 1), leatherCol, () => .95),
    paintUvGeo(boxPart(.078, .092, .048, .176, .032, .032, 0, .25, -.08), '#4a311e', (x, y) => y > .05 ? 1.08 : .86),
  );
  tBrass.push(
    boxPart(.062, .054, .016, 0, .080, .134).toNonIndexed(),
    boxPart(.012, .044, .020, 0, .080, .138).toNonIndexed(),
  );
  if (A.bandolier) {
    const bPts = [
      new V(-.175, .49, .025), new V(-.095, .37, .142), new V(.015, .24, .144),
      new V(.125, .13, .122), new V(.185, .09, -.01), new V(.07, .24, -.128),
      new V(-.06, .39, -.126), new V(-.175, .49, .025),
    ];
    tLeather.push(paintUvGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bPts, true), 24, .018, 6, true), leatherCol, () => .92));
    tBrass.push(boxPart(.042, .036, .016, -.035, .30, .146, 0, 0, .68).toNonIndexed());
  }
  if (A.quiver) {
    tLeather.push(paintUvGeo(cylPart(.046, .034, .42, 10, .07, .31, -.155, -.14, 0, -.36), '#4b311e', () => .94));
    for (let k = 0; k < 4; k++) {
      const ox = (k - 1.5) * .018, oz = (k & 1) * .018;
      tCloth.push(paintUvGeo(cylPart(.006, .006, .16, 5, .15 + ox, .54, -.185 + oz, -.14, 0, -.36), '#e5d4b2', () => 1));
    }
  }

  // Muscular Neck
  tSkin.push(paintGeo(loftPart([
    [.49, .076, .074, .004], [.54, .064, .064, .010], [.595, .059, .060, .012],
  ], 14, 2), skin, (x, y) => .88 + .12 * clamp((y - .49) / .10, 0, 1)));

  addMerged(torso, tCloth, M.pirateCloth);
  addMerged(torso, tSkin, M.pirateSkin);
  addMerged(torso, tLeather, M.pirateLeather);
  addMerged(torso, tBrass, M.brass);

  // Brute: sculpted forged iron cuirass breastplate + chest ridge + layered pauldrons + tassets
  if (A.cuirass) {
    const cuParts = [
      loftPart([
        [.09, .184, .128, .004], [.19, .198, .138, .010], [.33, .226, .150, .018],
        [.44, .232, .148, .016], [.49, .206, .126, .006],
      ], 18, 3),
      boxPart(.022, .32, .026, 0, .30, .156, -.05, 0, 0),
      sphPart(.118, 1.08, .72, .96, -.235, .485, .004, 12),
      sphPart(.102, 1.05, .64, .90, -.255, .425, .004, 10),
      sphPart(.118, 1.08, .72, .96, .235, .485, .004, 12),
      sphPart(.102, 1.05, .64, .90, .255, .425, .004, 10),
      boxPart(.12, .14, .022, -.11, .02, .124, -.12, -.22, .05),
      boxPart(.12, .14, .022, .11, .02, .124, -.12, .22, -.05),
    ].map(x => { const n = x.index ? x.toNonIndexed() : x; if (!n.attributes.normal) n.computeVertexNormals(); for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); return n; });
    const cuirass = new THREE.Mesh(joinGeo(cuParts), M.iron);
    cuirass.castShadow = cuirass.receiveShadow = true;
    torso.add(cuirass);
  }
  hips.add(torso);

  // ---- 2. SCULPTED EXPRESSIVE HEAD (anatomical cranium/jaw, nose, brow, eyes, ears, 3D beard, eyepatch, detailed hat) ----
  const head = new THREE.Group();
  head.position.set(0, .575, .012);
  const hSkin = [], hCloth = [], hLeather = [], hBrass = [];

  const skullG = loftPart([
    [.012, .036, .042, .026],
    [.038, .068, .084, .014],
    [.075, .086, .100, .008],
    [.118, .096, .108, .002],
    [.162, .098, .110, -.003],
    [.202, .086, .096, -.006],
    [.226, .046, .052, -.006],
    [.234, .004, .004, -.006],
  ], 18, 3);
  hSkin.push(paintGeo(skullG, skin, (x, y, z) => {
    const socket = z > .072 && y > .102 && y < .142 && abs(x) > .016 && abs(x) < .058;
    if (socket) {
      if (y > .112 && y < .131 && abs(x) > .023 && abs(x) < .048) {
        const iris = abs(abs(x) - .035) < .009 && abs(y - .121) < .008;
        return iris ? [.11, .09, .08] : [.86, .84, .80];
      }
      return .76;
    }
    if (z > .084 && y > .056 && y < .067 && abs(x) < .024) return .64;
    const jaw = y < .055 ? .88 : 1;
    const stubble = A.beard === 'stubble' && z > .055 && y < .085 ? .76 : 1;
    return (.90 + .12 * clamp(y / .22, 0, 1)) * jaw * stubble;
  }));

  // Sculpted Nose, Brow Ridge, and Ears
  hSkin.push(
    paintGeo(cylPart(.010, .016, .046, 7, 0, .103, .108, .26, 0, 0), skin, () => .98),
    paintGeo(sphPart(.014, 1.1, .82, .95, 0, .084, .114, 7), skin, () => .94),
    paintGeo(boxPart(.096, .015, .022, 0, .138, .098, -.10, 0, 0), skin, () => .86),
    paintGeo(sphPart(.022, .42, 1.15, .72, -.096, .110, -.004, 7), skin, () => .86),
    paintGeo(sphPart(.022, .42, 1.15, .72, .096, .110, -.004, 7), skin, () => .86),
  );
  // Dark Expressive Eyebrows
  hCloth.push(
    paintUvGeo(boxPart(.034, .010, .016, -.034, .141, .104, 0, -.12, -.12), hair, () => .85),
    paintUvGeo(boxPart(.034, .010, .016, .034, .141, .104, 0, .12, .12), hair, () => .85),
  );

  // Back hair & sideburns
  hCloth.push(
    paintUvGeo(sphPart(.106, .98, .92, .88, 0, .148, -.030, 12), hair, () => .88),
    paintUvGeo(boxPart(.022, .072, .032, -.086, .096, .022, .10, 0, .06), hair, () => .84),
    paintUvGeo(boxPart(.022, .072, .032, .086, .096, .022, .10, 0, -.06), hair, () => .84),
  );

  // Distinct 3D Beards & Mustaches
  if (A.beard === 'full') {
    hCloth.push(
      paintUvGeo(loftPart([
        [-.028, .042, .036, .048], [.010, .072, .068, .038], [.052, .088, .086, .024], [.090, .082, .076, .018],
      ], 14, 2), hair, (x, y) => .78 + .22 * clamp((y + .03) / .12, 0, 1)),
      paintUvGeo(boxPart(.058, .018, .024, 0, .072, .104, .12, 0, 0), hair, () => .92),
    );
  } else if (A.beard === 'braid') {
    hCloth.push(
      paintUvGeo(sphPart(.064, 1.05, .92, .88, 0, .042, .062, 10), hair, () => .86),
      paintUvGeo(cylPart(.024, .012, .11, 8, -.018, -.032, .078, .22, 0, .12), hair, () => .84),
      paintUvGeo(cylPart(.024, .012, .11, 8, .018, -.032, .078, .22, 0, -.12), hair, () => .84),
      paintUvGeo(boxPart(.056, .018, .022, 0, .072, .104, .10, 0, 0), hair, () => .92),
    );
    hBrass.push(
      cylPart(.015, .015, .014, 7, -.024, -.068, .086).toNonIndexed(),
      cylPart(.015, .015, .014, 7, .024, -.068, .086).toNonIndexed(),
    );
  } else if (A.beard === 'goatee') {
    hCloth.push(
      paintUvGeo(sphPart(.034, .82, 1.15, .82, 0, .024, .088, 8), hair, () => .88),
      paintUvGeo(boxPart(.050, .014, .018, 0, .072, .103, .10, 0, 0), hair, () => .92),
    );
  } else if (A.beard === 'stache') {
    hCloth.push(
      paintUvGeo(cylPart(.010, .007, .046, 6, -.024, .069, .104, 0, .35, 1.25), hair, () => .92),
      paintUvGeo(cylPart(.010, .007, .046, 6, .024, .069, .104, 0, -.35, -1.25), hair, () => .92),
    );
  }

  // Leather Eyepatch + diagonal strap
  if (A.eyepatch) {
    hLeather.push(
      paintUvGeo(sphPart(.024, 1.12, .94, .42, .035, .122, .104, 8), '#1c1714', () => .85),
      paintUvGeo(new THREE.TorusGeometry(.104, .0065, 5, 22).rotateX(PI * .47).rotateY(-.36).translate(0, .134, .004), '#1c1714', () => .82),
    );
  }

  // Gold Pirate Hoop Earring
  if (A.earring) {
    hBrass.push(new THREE.TorusGeometry(.016, .0038, 6, 12).rotateY(PI * .5).translate(-.100, .086, -.004).toNonIndexed());
  }

  // Detailed Pirate Headgear
  if (A.hat === 'bandana') {
    hCloth.push(
      paintUvGeo(loftPart([
        [.148, .106, .118, -.003], [.176, .108, .120, -.004], [.212, .092, .104, -.006], [.236, .042, .048, -.006], [.242, .004, .004, -.006],
      ], 16, 2), A.hatCol, (x, y) => .88 + .16 * sin(y * 95)),
      paintUvGeo(new THREE.TorusGeometry(.108, .015, 6, 18).rotateX(PI * .52).scale(.98, 1, 1.09).translate(0, .160, -.002), A.hatCol, () => 1.04),
      paintUvGeo(sphPart(.026, 1.1, .9, .9, 0, .148, -.124, 7), A.hatCol, () => .92),
      paintUvGeo(boxPart(.042, .145, .016, -.026, .078, -.136, .34, -.12, .20), A.hatCol, () => .88),
      paintUvGeo(boxPart(.038, .125, .014, .028, .084, -.134, .42, .14, -.24), A.hatCol, () => .84),
    );
  } else if (A.hat === 'cap') {
    hCloth.push(
      paintUvGeo(loftPart([
        [.150, .108, .120, -.004], [.192, .112, .124, -.008], [.234, .088, .104, -.020], [.256, .036, .048, -.036],
      ], 16, 2), A.hatCol, (x, y) => .86 + .16 * abs(sin(atan2(x, y) * 9))),
      paintUvGeo(new THREE.TorusGeometry(.109, .020, 7, 18).rotateX(PI * .52).scale(.98, 1, 1.09).translate(0, .158, -.004), A.hatCol, () => .92),
    );
  } else if (A.hat === 'wide') {
    hCloth.push(
      paintUvGeo(loftPart([
        [.184, .112, .122, -.003], [.228, .104, .112, -.003], [.295, .088, .096, -.003], [.302, .004, .004, -.003],
      ], 16, 2), A.hatCol, () => .96),
      paintUvGeo(loftPart([
        [.180, .112, .122, -.003], [.176, .205, .218, -.003], [.190, .258, .265, -.003],
      ], 20, 2), A.hatCol, (x, y) => .86 + .14 * clamp((y - .17) / .03, 0, 1)),
    );
    hLeather.push(paintUvGeo(cylPart(.114, .116, .028, 16, 0, .198, -.003), leatherCol, () => .95));
    hBrass.push(boxPart(.024, .026, .012, .052, .198, .106, 0, .42, 0).toNonIndexed());
  } else if (A.hat === 'tricorn') {
    hCloth.push(
      paintUvGeo(loftPart([
        [.176, .110, .120, -.002], [.235, .104, .112, -.002], [.286, .084, .092, -.002], [.292, .004, .004, -.002],
      ], 16, 2), A.hatCol, () => .94),
    );
    const brim = new THREE.CylinderGeometry(.228, .170, .092, 18, 2, true);
    const bp = brim.attributes.position;
    for (let i = 0; i < bp.count; i++) {
      const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i);
      const a = atan2(x, z);
      const tri = 1 + .24 * cos(a * 3);
      const curl = y > 0 ? .018 * cos(a * 3) : 0;
      bp.setXYZ(i, x * tri, y + curl, z * tri);
    }
    brim.translate(0, .228, -.002); brim.computeVertexNormals();
    hCloth.push(
      paintUvGeo(brim, A.hatCol, (x, y) => y > .262 ? [.88, .72, .36] : .92),
      paintUvGeo(cylPart(.182, .192, .018, 16, 0, .182, -.002), A.hatCol, () => .82),
    );
    if (A.plume) {
      const plPts = [new V(.10, .22, .02), new V(.15, .32, -.04), new V(.17, .39, -.14), new V(.14, .37, -.24)];
      hCloth.push(paintUvGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(plPts), 12, .022, 6).scale(.75, 1, 1.3), A.plume, (x, y) => .85 + .22 * clamp((y - .20) / .20, 0, 1)));
      hBrass.push(sphPart(.014, 1, 1, .6, .105, .218, .028, 7).toNonIndexed());
    }
  }

  addMerged(head, hSkin, M.pirateSkin);
  addMerged(head, hCloth, M.pirateCloth);
  addMerged(head, hLeather, M.pirateLeather);
  addMerged(head, hBrass, M.brass);
  torso.add(head);

  // ---- 3. TWO-SEGMENT ARTICULATED ARMS (Shoulder -> Upper Arm -> Elbow -> Forearm + Sculpted Hand!) ----
  const makeArm = side => {
    const upper = new THREE.Group();
    upper.position.set(side * .238, .455, .004);
    const sleeveCol = A.coat ? A.vest : (A.stripes ? A.vest : A.shirt);
    const uCloth = [
      paintUvGeo(loftPart([
        [.032, .048, .048, 0], [-.015, .068, .066, 0], [-.10, .062, .060, 0],
        [-.20, .058, .056, 0], [-.258, .054, .052, 0],
      ], 12, 2), sleeveCol, (x, y) => {
        if (A.stripes) {
          const st = ((Math.floor((y + .3) / .052)) & 1) === 0;
          const c = st ? vestC : shirtC;
          return [c.r * .95, c.g * .95, c.b * .95];
        }
        return .90 + .12 * clamp((y + .26) / .29, 0, 1);
      }),
      paintUvGeo(new THREE.TorusGeometry(.052, .013, 6, 12).rotateX(PI / 2).translate(0, -.248, 0), A.coat ? A.shirt : sleeveCol, () => 1.04),
    ];
    addMerged(upper, uCloth, M.pirateCloth);

    const fore = new THREE.Group();
    fore.position.set(0, -.265, 0);
    const fSkin = [
      paintGeo(loftPart([
        [.018, .046, .044, 0], [-.035, .050, .048, .003], [-.13, .041, .039, .003], [-.215, .032, .028, .002],
      ], 12, 2), skin, (x, y) => .90 + .12 * clamp((y + .22) / .24, 0, 1)),
      paintGeo(boxPart(.034, .068, .056, 0, -.246, .008, .08, 0, 0), skin, () => .92),
      paintGeo(cylPart(.018, .017, .054, 7, side * -.006, -.280, .024, 0, 0, PI / 2), skin, () => .86),
      paintGeo(cylPart(.010, .008, .036, 6, side * -.016, -.248, .036, .65, 0, side * -.28), skin, () => .94),
    ];
    addMerged(fore, fSkin, M.pirateSkin);

    if (A.bracers || A.cuirass) {
      const br = paintUvGeo(loftPart([
        [-.07, .048, .046, .003], [-.195, .038, .035, .002],
      ], 12, 1), leatherCol, () => .95);
      addMerged(fore, [br], M.pirateLeather);
    }

    upper.add(fore);
    torso.add(upper);
    return { upper, fore };
  };
  const { upper: armL, fore: foreL } = makeArm(-1);
  const { upper: armR, fore: foreR } = makeArm(1);

  // ---- 4. TWO-SEGMENT ARTICULATED LEGS (Hip -> Thigh -> Knee -> Shin + Folded-Cuff Pirate Boot!) ----
  const makeLeg = side => {
    const thigh = new THREE.Group();
    thigh.position.set(side * .102, -.02, 0);
    const thGeo = paintUvGeo(loftPart([
      [.03, .094, .094, 0], [-.10, .090, .088, .003], [-.28, .078, .076, .002], [-.415, .070, .068, 0],
    ], 14, 2), A.pants, (x, y) => .86 + .16 * clamp((y + .42) / .45, 0, 1) + .04 * sin(y * 38));
    addMerged(thigh, [thGeo], M.pirateCloth);

    const shin = new THREE.Group();
    shin.position.set(0, -.42, 0);
    const sLeather = [
      paintUvGeo(loftPart([
        [.02, .076, .074, 0], [-.06, .082, .080, .002], [-.095, .074, .072, .002],
      ], 14, 2), '#3d281a', (x, y) => y > -.02 ? 1.06 : .88),
      paintUvGeo(loftPart([
        [-.07, .068, .068, 0], [-.20, .061, .064, -.004], [-.35, .048, .054, .002], [-.40, .052, .068, .016],
      ], 14, 2), bootCol, (x, y) => .90 + .12 * clamp((y + .40) / .34, 0, 1)),
      paintUvGeo(sphPart(.056, .86, .62, 1.46, 0, -.414, .058, 12), bootCol, () => .94),
      paintUvGeo(cylPart(.044, .048, .026, 10, 0, -.434, .042).scale(.88, 1, 1.95), '#1a120d', () => .85),
      paintUvGeo(cylPart(.038, .040, .034, 8, 0, -.430, -.026).scale(.92, 1, 1.15), '#17100b', () => .82),
    ];
    addMerged(shin, sLeather, M.pirateLeather);
    addMerged(shin, [boxPart(.014, .024, .028, side * .050, -.375, .016).toNonIndexed()], M.brass);

    thigh.add(shin);
    hips.add(thigh);
    return { thigh, shin };
  };
  const { thigh: legL, shin: shinL } = makeLeg(-1);
  const { thigh: legR, shin: shinR } = makeLeg(1);

  // ---- 5. WEAPON ATTACHMENT (mounted directly in the sculpted hand on foreR / foreL!) ----
  let weaponMesh = null, bowMesh = null;
  if (wep === 'bow') {
    bowMesh = s.bowMesh?.() || null;
    if (bowMesh) {
      bowMesh.position.set(0, -.255, .032);
      bowMesh.rotation.set(PI * .5, 0, 0);
      foreL.add(bowMesh);
    }
  } else {
    try {
      weaponMesh = wep === 'axe' ? (s.axeMesh?.() || makeWeaponMesh?.('cutlass')) : makeWeaponMesh?.(wep);
    } catch { weaponMesh = null; }
    if (weaponMesh) {
      const rotY = wep === 'axe' || wep === 'boardaxe' || wep === 'pickaxe' || wep === 'mattock' ? -PI * .5 : 0;
      weaponMesh.position.set(0, -.255, .035);
      weaponMesh.rotation.set(PI * .5, rotY, 0);
      foreR.add(weaponMesh);
    }
  }

  // Windup glint sprite on right-hand weapon tip
  const glint = new THREE.Sprite(M.glint);
  glint.position.set(0, -.28, wep === 'pike' || wep === 'trident' ? .92 : .42);
  glint.scale.set(.42, .42, 1);
  glint.visible = false;
  foreR.add(glint);

  // Subtle floating world-space HP & stance bar (shown only in combat / damaged / staggered)
  const { bar, barCv, barTex, barMat } = makeBarSprite();
  root.add(bar);

  // Rope coils shown when hogtied (attached to torso so they bend cleanly when carried)
  const ropeMesh = new THREE.Mesh(ropeCoilGeo(), M.rope);
  ropeMesh.visible = false;
  ropeMesh.castShadow = true;
  torso.add(ropeMesh);

  root.scale.setScalar(A.scale || 1);
  return { root, hips, torso, head, armL, armR, foreL, foreR, legL, legR, shinL, shinR, weaponMesh, bowMesh, ropeMesh, glint, bar, barCv, barTex, barMat };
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
    this.drops = [];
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
  disposePirate(p) {
    if (!p) return;
    if (p.stowedOn && p.stowedOn.stowed === p) p.stowedOn.stowed = null;
    p.stowedOn = null;
    if (p.barTex) { p.barTex.dispose(); p.barTex = null; }
    if (p.barMat) { p.barMat.dispose(); p.barMat = null; }
    this.group.remove(p.root);
  }

  morning() {
    // Clean up old looted bodies left from earlier raids (keep any stowed/carried)
    for (let i = this.leftBehind.length - 1; i >= 0; i--) {
      const p = this.leftBehind[i];
      if (p.carried || p.stowedOn) continue;
      if (p.looted || (p.age = (p.age || 0) + 1) >= 2) {
        this.disposePirate(p);
        this.leftBehind.splice(i, 1);
      }
    }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const w = this.drops[i];
      if ((this.s.items[w.id] > 0) || w.t > 120) {
        this.group.remove(w.m);
        this.drops.splice(i, 1);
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
    const alt = VARIANT_ROLL[kind];
    const rollAlt = alt && rnd() < .40 ? alt[(rnd() * alt.length) | 0] : null;
    const wepId = rollAlt || A.weapon;
    const lootId = rollAlt || A.loot;
    const rig = makePirateRig(kind, this.M, this.s, wepId);
    const y = height(x, z);
    rig.root.position.set(x, y, z);
    this.group.add(rig.root);
    return {
      kind, name: A.name, ...rig,
      pos: new V(x, y, z), vel: new V(), yaw: 0,
      hp: A.hp, maxHp: A.hp, armor: A.armor, ko: 0,
      poise: A.poise, maxPoise: A.poise, staggerT: 0, poiseDelay: 0,
      poisonT: 0, burnT: 0, drownT: 0, drownBubT: 0, poisonFxT: 0, burnFxT: 0,
      droppedWep: false, _barHp: -1, _barPoise: -1, _barStag: -1,
      dmg: A.dmg, range: A.range, spd: A.spd, ranged: A.ranged || null,
      lootWeapon: lootId,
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

    this.s.done.raided = 1;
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
      if (p.carried || p.stowedOn) {
        this.leftBehind.push(p);
      } else if (p.onBoat || p.state === 'alive') {
        this.disposePirate(p);
      } else {
        this.leftBehind.push(p);
      }
    }
    while (this.leftBehind.length > 8) {
      const idx = this.leftBehind.findIndex(q => !q.carried && !q.stowedOn);
      if (idx < 0) break;
      const old = this.leftBehind.splice(idx, 1)[0];
      this.disposePirate(old);
    }
    const me = this.c.me();
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const w = this.drops[i];
      if ((this.s.items[w.id] > 0) || hyp(w.x - me.x, w.z - me.z) > 28) {
        this.group.remove(w.m);
        this.drops.splice(i, 1);
      }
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
    // Chance to find Corsair Iron Barding (not craftable from stones — pirate hoard / bosun loot only!)
    if (!s.taken_?.('hbard_iron') && !(s.items.hbard_iron > 0) && rnd() < .45) {
      s.add('hbard_iron', 1);
      gotNames.push('Corsair iron barding');
    }
    // 50% chance for a pirate garment or accessory in buried hoards
    const clothDrop = this.rollPirateCloth(.50);
    if (clothDrop) gotNames.push(clothDrop);
    const goldN = 3 + ((rnd() * 5) | 0) + (giveCount === 0 ? 3 : 0);
    s.add('bolts', 8);
    s.add('bandage', 2);
    s.add('cloth', 2);
    s.add('gold', goldN);
    c.fx.burst(x, y + .5, z, 18, true);
    const head = gotNames.length ? `${gotNames.join(' and ')}, plus ` : '';
    c.toast(`Pirate hoard: ${head}${goldN} gold, bolts, bandages and cloth.`, 4200);
  }

  /** random chance to drop an unowned pirate clothing item or accessory (prioritizing exclusive pirate drops) */
  rollPirateCloth(chance = .42) {
    if (rnd() > chance) return null;
    const s = this.s;
    const excl = PIRATE_EXCLUSIVES.filter(id => LOOKS.has(id) && !s.items[id]);
    const pool = excl.length && rnd() < .72 ? excl : PIRATE_CLOTHES_POOL.filter(id => LOOKS.has(id) && !s.items[id]);
    if (!pool.length) return null;
    const id = pool[(rnd() * pool.length) | 0];
    s.items[id] = 1;
    (s.ward.news ??= new Set()).add(id);
    s.ward?.tell?.();
    s.dirty = true;
    return WEAR[id]?.[1] || id;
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

  dropWeapon(p) {
    if (!p || p.droppedWep) return;
    p.droppedWep = true;
    if (p.weaponMesh) p.weaponMesh.visible = false;
    if (p.bowMesh) p.bowMesh.visible = false;
    const id = p.lootWeapon || (p.kind === 'archer' ? 'bow' : null);
    if (!id) return;
    let m = null;
    try {
      if (id === 'bow') m = this.s.bowMesh?.() || null;
      else if (id === 'axe') m = this.s.axeMesh?.() || makeWeaponMesh?.('axe');
      else m = makeWeaponMesh?.(id);
    } catch { m = null; }
    if (!m) return;
    const x = p.pos.x + rr(-.45, .45), z = p.pos.z + rr(-.45, .45);
    const y = height(x, z);
    const yaw = rnd() * TAU;
    const flatX = isCrossbow(id) ? .08 : PI * .5;
    m.position.set(x, y + .28, z);
    m.rotation.set(flatX, yaw, rr(-.35, .35));
    this.group.add(m);
    const name = id === 'bow' ? 'Bow' : (WEAPONS?.[id]?.name || id);
    this.drops.push({ id, name, m, x, y, z, yaw, flatX, t: 0, dropT: 0, glT: .6 });
    while (this.drops.length > 16) {
      const old = this.drops.shift();
      this.group.remove(old.m);
    }
  }

  updateDrops(dt, me) {
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const w = this.drops[i];
      w.t += dt;
      const owned = (this.s.items[w.id] || 0) > 0;
      if (owned && w.t > 300) {
        this.group.remove(w.m);
        this.drops.splice(i, 1);
        continue;
      }
      if (w.dropT < .42) {
        w.dropT = min(.42, w.dropT + dt);
        const u = w.dropT / .42;
        const bounce = sin(u * PI) * .26 * (1 - u * .35);
        w.m.position.set(w.x, w.y + .045 + bounce, w.z);
        w.m.rotation.set(lerp(w.flatX - .7, w.flatX, u), w.yaw + (1 - u) * .8, (1 - u) * .45);
      }
      const d = hyp(w.x - me.x, w.z - me.z);
      w.m.visible = d < 120;
      if (!owned && d < 28) {
        w.glT -= dt;
        if (w.glT <= 0) {
          w.glT = 1.25;
          this.c.fx?.emit(w.x, w.y + .14, w.z, 0, .18, 0, .035, .75, [3.2, 2.5, 1.1], .9, -.1);
        }
      }
    }
  }

  killPirate(p, vel) {
    if (!p || p.state === 'dead') return;
    const c = this.c;
    p.hp = 0;
    p.state = 'dead'; p.alerted = false; p.lassoed = 0;
    p.windup = 0; p.aimT = 0; p.digging = false; p.staggerT = 0;
    p.poisonT = 0; p.burnT = 0; p.drownT = 0;
    p.fallT = 0;
    p.fallDir = vel ? atan2(vel.x, vel.z) : p.yaw + PI;
    p.vel.set(clamp((vel?.x || 0) * .25, -4, 4), 0.7, clamp((vel?.z || 0) * .25, -4, 4));
    c.sound.thud?.();
    this._dustD.x = 0; this._dustD.z = 0;
    c.fx.dust(p.pos.x, p.pos.y + .1, p.pos.z, this._dustD, 5);
    this.dropWeapon(p);
    if (this.s.combat?.locked === p) this.s.combat.unlock();
  }

  hitByPlayer(p, dmg, stun, vel, opt = {}) {
    if (!p || p.state === 'dead') return false;
    const c = this.c;
    const effDmg = opt.crit ? dmg * 1.8 : dmg * (p.armor < 1 ? min(1, p.armor * (opt.armor || 1)) : 1);
    p.hp -= effDmg;
    p.ko = (p.ko || 0) + (stun || 0);

    const pDmg = opt.poiseDmg ?? (dmg * .55 + (stun || 0) * .6);
    p.poise = max(0, (p.poise ?? p.maxPoise ?? 40) - pDmg);
    p.poiseDelay = 4.2;

    if (opt.venom) p.poisonT = max(p.poisonT || 0, 8);
    if (opt.fire) {
      p.burnT = max(p.burnT || 0, 5);
      for (let i = 0; i < 10; i++) {
        c.fx.emit(p.pos.x, p.pos.y + 1.1, p.pos.z, rr(-2.2, 2.2), rr(.8, 2.8), rr(-2.2, 2.2), .028, .55, [4.6, 1.5 + rnd() * 1.1, .2], 1, 3.2);
      }
    }
    if (opt.crit) {
      c.fx.burst?.(p.pos.x, p.pos.y + 1.2, p.pos.z, 16, true);
      for (let i = 0; i < 14; i++) {
        c.fx.emit(p.pos.x, p.pos.y + 1.15, p.pos.z, rr(-3.4, 3.4), rr(1.0, 3.2), rr(-3.4, 3.4), .020, .5, [4.0, 2.9, 1.1], 1, 6.5);
      }
      c.sound.chime?.(.18);
    }

    if (!opt.crit && p.armor < 1 && (opt.armor || 1) <= 1.05 && dmg > 0) {
      // Iron cuirass resists light blades with metallic clang
      c.sound.tone?.(680, 410, .14, .16, 'triangle');
      c.sound.burst?.(3000, .09, .14, 'bandpass', 3.0, 1400);
      for (let i = 0; i < 6; i++) c.fx.emit(p.pos.x, p.pos.y + 1.15, p.pos.z, rr(-2, 2), rr(.5, 2.2), rr(-2, 2), .018, .4, [3.6, 2.4, .8], 1, 6);
    } else {
      c.sound.thud?.();
    }

    if (!opt.stealth) this.alertCrew(p.pos, 18);

    if (p.hp <= 0) {
      this.killPirate(p, vel);
    } else if (p.ko >= 55 && p.state === 'alive') {
      this.knockOut(p);
    } else if (p.state === 'alive' && p.poise <= 0 && !(p.staggerT > 0)) {
      p.staggerT = 3.8; p.windup = 0; p.aimT = 0; p.digging = false; p.poise = p.maxPoise;
      c.fx.burst?.(p.pos.x, p.pos.y + 1.2, p.pos.z, 12, true);
      c.sound.chime?.(.15);
    } else if (p.state === 'alive') {
      if (opt.crit) { p.staggerT = 0; p.poise = p.maxPoise; }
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
    p.windup = 0; p.aimT = 0; p.digging = false; p.staggerT = 0;
    p.poisonT = 0; p.burnT = 0; p.fallT = 0;
    p.fallDir = p.yaw;
    this.c.sound.tone?.(175, 72, .15, .20, 'sine');
    this.c.sound.thud?.();
    this._dustD.x = 0; this._dustD.z = 0;
    this.c.fx.dust(p.pos.x, p.pos.y + 1.4, p.pos.z, this._dustD, 3);
    this.dropWeapon(p);
  }

  tie(p) {
    if (!p || p.state === 'dead') return;
    p.state = 'tied'; p.alerted = false; p.lassoed = 0;
    p.windup = 0; p.aimT = 0; p.digging = false; p.staggerT = 0; p.fallT = 0;
    if (p.ropeMesh) p.ropeMesh.visible = true;
    this.c.sound.rustle?.();
    this.dropWeapon(p);
    this.s.dirty = true;
  }

  hitArrow(miss, prev, tip, vel, venom, bolt, fire = false) {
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
      const baseDmg = (typeof bolt === 'number' ? bolt : bolt ? 54 : 34) + (fire ? 14 : 0);
      const dmg = baseDmg * (headshot ? 2.15 : 1) * (venom ? 1.55 : 1);
      // Bow shots are silent (only alert survivor, never the camp on 1-shot kill or stealth headshot)
      const silent = !bolt || headshot;
      this.hitByPlayer(p, dmg, headshot ? 30 : 12, vel, { stealth: silent, armor: bolt ? 1.58 : 1.0, venom: !!venom, fire: !!fire });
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
          const riding = this.c.mode?.() === 'ride', H = riding ? this.c.horse?.() : null;
          const bard = H?.tk?.ar ? BARDING[H.tk.ar] : null;
          if (bard && rnd() < bard.deflect) {
            // Horse barding deflects the arrow/bolt cleanly with sparks & a crisp clang!
            this.c.sound.burst?.(2400, .07, .26, 'bandpass', 2.4, 1200);
            this.c.sound.tone?.(1420, 920, .08, .09, 'triangle');
            for (let k = 0; k < 8; k++) this.c.fx?.emit(sh.pos.x, sh.pos.y, sh.pos.z, rr(-2.2, 2.2), rr(.6, 2.0), rr(-2.2, 2.2), .013, .38, H.tk.ar === 2 ? [.5, 2.2, 1.9] : [3.8, 2.9, 1.2], 1, 6);
            this.c.jolt?.(.10);
          } else {
            this.s.vitals?.hurt?.(sh.dmg / 100, sh.from, { arrow: !sh.bolt, bolt: sh.bolt });
          }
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

  stepDrown(p, dt) {
    if ((p.state !== 'tied' && p.state !== 'ko') || p.carried || p.stowedOn || p.thrown) return;
    const S = this.c.surface(p.pos.x, p.pos.z);
    const sub = S.water - S.h;
    if (sub > .38) {
      p.drownT = (p.drownT || 0) + dt;
      p.drownBubT = (p.drownBubT || 0) - dt;
      if (p.drownBubT <= 0) {
        p.drownBubT = .45;
        this._v1.set(0, 1, 0);
        this.c.fx?.splash?.(p.pos.x, S.water, p.pos.z, this._v1, 1.4, .55);
        this.c.rings?.add?.(p.pos.x, p.pos.z, .55, .8, 1.0);
        this.c.sound?.splash?.(.15);
        for (let k = 0; k < 3; k++) {
          this.c.fx?.emit(p.pos.x + rr(-.25, .25), S.water + .04, p.pos.z + rr(-.25, .25),
            rr(-.2, .2), .5 + rnd() * .6, rr(-.2, .2), .03, .55, [.85, .95, 1], .7, .4);
        }
      }
      if (p.drownT >= 3.5) {
        p.state = 'dead'; p.drownT = 0; p.fallT = 1;
        this.dropWeapon(p);
        this._v1.set(0, 1, 0);
        this.c.fx?.splash?.(p.pos.x, S.water, p.pos.z, this._v1, 3.0, .9);
        this.c.rings?.add?.(p.pos.x, p.pos.z, 1.0, .9, 1.4);
        this.c.sound?.splash?.(.32);
        this.c.toast?.('He went under.', 2600);
        if (this.s.combat?.locked === p) this.s.combat.unlock();
      }
    } else {
      p.drownT = max(0, (p.drownT || 0) - dt * .5);
    }
  }

  updateBar(p, t) {
    if (!p.bar) return;
    const show = p.state === 'alive' && !p.onBoat && !p.carried && !p.stowedOn &&
      (p.hp < p.maxHp - .5 || this.s.combat?.locked === p || p.staggerT > 0);
    p.bar.visible = show;
    if (!show) return;
    const hpQ = Math.round(clamp(p.hp / p.maxHp, 0, 1) * 58);
    const stag = p.staggerT > 0;
    const poiseFrac = stag ? clamp(p.staggerT / 4.0, 0, 1) : clamp((p.poise ?? p.maxPoise) / (p.maxPoise || 1), 0, 1);
    const poiseQ = Math.round(poiseFrac * 58);
    const stagKey = stag ? (1 + ((sin(t * 14) > 0) ? 1 : 0)) : 0;
    if (p._barHp === hpQ && p._barPoise === poiseQ && p._barStag === stagKey) return;
    p._barHp = hpQ; p._barPoise = poiseQ; p._barStag = stagKey;
    const g = p.barCv.getContext('2d');
    g.clearRect(0, 0, 64, 14);
    g.fillStyle = 'rgba(16, 12, 10, 0.72)';
    g.fillRect(1, 1, 62, 12);
    g.strokeStyle = stag ? 'rgba(255, 218, 96, 0.9)' : 'rgba(240, 224, 190, 0.32)';
    g.lineWidth = 1;
    g.strokeRect(1.5, 1.5, 61, 11);
    // HP fill
    g.fillStyle = stag && stagKey === 2 ? '#f5cf64' : '#d44c3c';
    if (hpQ > 0) g.fillRect(3, 3, hpQ, 5);
    // Stance/Poise fill
    g.fillStyle = stag ? '#fff0a0' : '#eab648';
    if (poiseQ > 0) g.fillRect(3, 9, poiseQ, 2.5);
    p.barTex.needsUpdate = true;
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

    if (this.drops.length) this.updateDrops(dt, me);

    // Update left-behind defeated pirates (cull distant)
    for (const p of this.leftBehind) {
      if (p.carried || p.thrown || p.stowedOn) { p.root.visible = true; continue; }
      this.stepDrown(p, dt);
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

      if (p.carried || p.thrown || p.stowedOn) { p.root.visible = true; continue; }
      if (p.lassoed > 0) p.lassoed = max(0, p.lassoed - dt);
      if (p.stunT > 0) p.stunT = max(0, p.stunT - dt);
      const dMe = hyp(p.pos.x - me.x, p.pos.z - me.z);
      p.root.visible = dMe < 135;

      if (p.state === 'alive') {
        // Status DoTs (venom poison & fire burn)
        if (p.poisonT > 0) {
          p.poisonT = max(0, p.poisonT - dt);
          p.hp -= 4.5 * dt;
          p.poisonFxT = (p.poisonFxT || 0) - dt;
          if (p.poisonFxT <= 0) {
            p.poisonFxT = .6;
            c.fx?.emit(p.pos.x + rr(-.25, .25), p.pos.y + 1.15, p.pos.z + rr(-.25, .25),
              rr(-.2, .2), .55 + rnd() * .35, rr(-.2, .2), .055, .8, [.42, .92, .22], .75, -.15);
          }
        }
        if (p.burnT > 0) {
          p.burnT = max(0, p.burnT - dt);
          p.hp -= 7.5 * dt;
          p.burnFxT = (p.burnFxT || 0) - dt;
          if (p.burnFxT <= 0) {
            p.burnFxT = .35;
            c.fx?.emit(p.pos.x + rr(-.22, .22), p.pos.y + 1.05, p.pos.z + rr(-.22, .22),
              rr(-.25, .25), .85 + rnd() * .55, rr(-.25, .25), .032, .65, [4.2, 1.4, .2], .95, -.25);
          }
        }
        if (p.hp <= 0) {
          this.killPirate(p, null);
        }
      }

      if (p.state === 'alive') {
        if (p.staggerT > 0) {
          p.staggerT = max(0, p.staggerT - dt);
          p.speed = 0; p.windup = 0; p.aimT = 0;
        } else {
          if (p.poiseDelay > 0) p.poiseDelay = max(0, p.poiseDelay - dt);
          else if (p.poise < p.maxPoise) p.poise = min(p.maxPoise, p.poise + 12 * dt);
          if (p.stunT > 0) { p.speed = 0; p.windup = 0; p.aimT = 0; }
          else if (p.alerted) this.stepCombat(p, dt, me, dMe);
          else this.stepRoutine(p, i, free, r, dt, t, bx, bz, dMe);
        }
      } else if (p.state === 'dead') {
        this.stepFallPhysics(p, dt);
      } else {
        this.stepDrown(p, dt);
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
          const blk = this.s.combat?.interceptHit?.(p, p.dmg / 100);
          if (blk === 'parry') {
            p.poise = 0; p.staggerT = 4.0; p.windup = 0; p.flinch = .6; p.atkCd = 2.4;
          } else if (blk && typeof blk === 'object' && blk.blocked) {
            this.s.vitals?.hurt?.(blk.dmg, p.pos, { blocked: true });
          } else {
            this.s.vitals?.hurt?.(p.dmg / 100, p.pos);
          }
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
    const { hips, torso, head, armL, armR, foreL, foreR, legL, legR, shinL, shinR } = p;
    const k = min(1, dt * 11);

    // Windup glint & floating HP/stance bar
    if (p.glint) {
      const flash = p.state === 'alive' && p.windup > 0 && p.windup < .22;
      p.glint.visible = flash;
      if (flash) {
        const u = 1 - p.windup / .22;
        const sc = .26 + sin(u * PI) * .48;
        p.glint.scale.set(sc, sc, 1);
      }
    }
    this.updateBar(p, t);

    if (p.stowedOn) {
      // Draped cleanly sideways across the horse's hindquarters (belly down, bent elbows & knees hanging down opposite flanks)
      const sway = sin(t * 4.2 + p.seatIdx) * .04;
      hips.position.y = .88;
      hips.rotation.set(0, 0, 0);
      torso.rotation.set(.92 + sway, 0, 0);
      head.rotation.set(.26, 0, 0);
      armL.rotation.set(-.88, 0, .14); foreL.rotation.set(-.52, 0, 0);
      armR.rotation.set(-.88, 0, -.14); foreR.rotation.set(-.52, 0, 0);
      legL.rotation.set(-.84 - sway, 0, .05); shinL.rotation.set(.48, 0, 0);
      legR.rotation.set(-.80 + sway, 0, -.05); shinR.rotation.set(.44, 0, 0);
      return;
    }

    if (p.carried) {
      // Draped naturally over the rider's shoulder
      hips.position.y = .88;
      hips.rotation.set(0, 0, 0);
      torso.rotation.set(.92, 0, 0);
      head.rotation.set(.35, 0, 0);
      armL.rotation.set(-.92, 0, .18); foreL.rotation.set(-.45, 0, 0);
      armR.rotation.set(-.88, 0, -.18); foreR.rotation.set(-.42, 0, 0);
      legL.rotation.set(.56, 0, .06); shinL.rotation.set(.52, 0, 0);
      legR.rotation.set(.52, 0, -.06); shinR.rotation.set(.48, 0, 0);
      return;
    }

    if (p.state === 'dead') {
      p.fallT = min(1, p.fallT + dt * 2.4);
      const e = p.fallT * p.fallT * (3 - 2 * p.fallT);
      hips.position.y = lerp(.88, .15, e);
      hips.rotation.x = lerp(0, -1.52, e);
      hips.rotation.z = lerp(0, .25, e);
      torso.rotation.set(.08 * e, 0, .12 * e);
      armL.rotation.set(-.35 * e, 0, .95 * e); foreL.rotation.set(-.35 * e, 0, 0);
      armR.rotation.set(.25 * e, 0, -.85 * e); foreR.rotation.set(-.45 * e, 0, 0);
      legL.rotation.set(.18 * e, 0, .22 * e); shinL.rotation.set(.32 * e, 0, 0);
      legR.rotation.set(-.12 * e, 0, -.26 * e); shinR.rotation.set(.18 * e, 0, 0);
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
      armL.rotation.set(-.62 * e, 0, .45 * e); foreL.rotation.set(-.65 * e, 0, 0);
      armR.rotation.set(-.48 * e, 0, -.4 * e); foreR.rotation.set(-.58 * e, 0, 0);
      legL.rotation.set(.24 * e, 0, .12 * e); shinL.rotation.set(.42 * e, 0, 0);
      legR.rotation.set(.12 * e, 0, -.14 * e); shinR.rotation.set(.26 * e, 0, 0);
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
      armL.rotation.set(.42 * e, 0, -.22 * e); foreL.rotation.set(-.95 * e, 0, 0);
      armR.rotation.set(.42 * e, 0, .22 * e); foreR.rotation.set(-.95 * e, 0, 0);
      legL.rotation.set(.32 * e + wig * .6, 0, -.05); shinL.rotation.set(1.15 * e, 0, 0);
      legR.rotation.set(.28 * e - wig * .6, 0, .05); shinR.rotation.set(1.10 * e, 0, 0);
      return;
    }

    // Alive: reset hips upright (or real one-knee kneel if stance-broken / lassoed)
    if (p.staggerT > 0) {
      hips.position.y = lerp(hips.position.y, .54, k);
      hips.rotation.x = lerp(hips.rotation.x, .16, k);
      hips.rotation.z = lerp(hips.rotation.z, .05, k);
      torso.rotation.x = lerp(torso.rotation.x, .38 + sin(t * 5) * .03, k);
      torso.rotation.y = lerp(torso.rotation.y, -.12, k);
      torso.rotation.z = lerp(torso.rotation.z, .06, k);
      head.rotation.x = lerp(head.rotation.x, .48, k);
      head.rotation.y = lerp(head.rotation.y, sin(t * 3.5) * .08, k);
      legL.rotation.set(-1.30, 0, .08); shinL.rotation.set(1.38, 0, 0);
      legR.rotation.set(.22, 0, -.08); shinR.rotation.set(1.48, 0, 0);
      armL.rotation.set(-.32, 0, .26); foreL.rotation.set(-.78, 0, 0);
      armR.rotation.set(.18, 0, -.28); foreR.rotation.set(-.58, 0, 0);
      return;
    }

    if (p.lassoed > 0) {
      const str = sin(t * 9 + p.seatIdx) * .14;
      hips.position.y = lerp(hips.position.y, .52, k);
      hips.rotation.x = lerp(hips.rotation.x, .16, k);
      hips.rotation.z = lerp(hips.rotation.z, str * .5, k);
      torso.rotation.set(.22, str, 0);
      armL.rotation.set(-.92 + str, 0, .35); foreL.rotation.set(-.75, 0, 0);
      armR.rotation.set(-.92 - str, 0, -.35); foreR.rotation.set(-.75, 0, 0);
      legL.rotation.set(-1.28, 0, .12); shinL.rotation.set(1.42, 0, 0);
      legR.rotation.set(-1.28, 0, -.12); shinR.rotation.set(1.42, 0, 0);
      return;
    }

    const stride = clamp(p.speed / 3.4, 0, 1);
    const sw = sin(p.phase) * .64 * stride;
    const knL = max(0, sin(p.phase + .6)) * .78 * stride + (p.alerted && stride < .2 ? .14 : .04);
    const knR = max(0, sin(p.phase + PI + .6)) * .78 * stride + (p.alerted && stride < .2 ? .14 : .04);
    hips.position.y = lerp(hips.position.y, .88 + abs(cos(p.phase)) * .032 * stride - (p.alerted && stride < .2 ? .025 : 0), k);
    hips.rotation.x = lerp(hips.rotation.x, 0, k);
    hips.rotation.z = lerp(hips.rotation.z, 0, k);

    legL.rotation.set(sw, 0, 0); shinL.rotation.set(knL, 0, 0);
    legR.rotation.set(-sw, 0, 0); shinR.rotation.set(knR, 0, 0);

    let tRx = .06 * stride, tRy = -sw * .18, tRz = 0;
    let aLx = -sw * .62, aLz = .08, fLx = -.28 - max(0, -sw) * .35;
    let aRx = sw * .62, aRz = -.08, fRx = -.32 - max(0, sw) * .35;
    let hRy = sin(t * .9 + p.seatIdx * 2) * .18;

    // Carrying chest during march
    const carrying = this.raid && this.raid.phase === 'march' && !p.alerted && this.raid.crew.find(q => q.state === 'alive') === p;
    if (carrying) {
      aLx = -.58; aLz = -.16; fLx = -.78;
      aRx = -.58; aRz = .16; fRx = -.78;
      tRx = .10;
    } else if (p.digging) {
      const dg = sin(t * 4.2 + p.seatIdx);
      tRx = .42 + dg * .22;
      aLx = -.62 + dg * .42; aLz = -.15; fLx = -.52 - dg * .18;
      aRx = -.72 + dg * .46; aRz = .15; fRx = -.48 - dg * .18;
    } else if (p.flinch > 0) {
      tRx = -.32;
      aLx = -.45; aLz = .55; fLx = -.62;
      aRx = -.45; aRz = -.55; fRx = -.62;
    } else if (p.windup > 0) {
      // Clear telegraphed high windup with bent elbow!
      const w = 1 - clamp(p.windup / p.windupDur, 0, 1);
      tRx = -.12; tRy = -.58 * w;
      aRx = lerp(-.45, -2.05, w); aRz = -.38 * w; fRx = lerp(-.55, -.95, w);
      aLx = -.42; aLz = .32; fLx = -.72;
    } else if (p.swingT > 0) {
      const f = 1 - clamp(p.swingT / .28, 0, 1);
      tRx = .16; tRy = lerp(-.45, .58, f);
      aRx = p.kind === 'pike' ? lerp(-1.25, -1.42, f) : lerp(-1.85, -.28, f);
      aRz = p.kind === 'pike' ? 0 : lerp(-.32, .52, f);
      fRx = p.kind === 'pike' ? lerp(-1.05, -.14, f) : lerp(-.78, -.22, f);
      aLx = -.28; aLz = .35; fLx = -.68;
    } else if (p.aimT > 0) {
      if (p.ranged === 'arrow') {
        tRy = -.52; hRy = .52;
        aLx = -1.45; aLz = .06; fLx = -.12;
        aRx = -.92; aRz = -.52; fRx = -1.35;
      } else {
        tRy = -.18; hRy = .18;
        aRx = -1.02; aRz = .04; fRx = -.62;
        aLx = -.88; aLz = .36; fLx = -.86;
      }
    } else if (p.alerted) {
      // Ready combat guard stance with natural bent elbows
      aRx = -.42 + sw * .20; fRx = -.68;
      aLx = -.32 - sw * .20; fLx = -.76;
      tRx = .10;
    }

    torso.rotation.x = lerp(torso.rotation.x, tRx, k);
    torso.rotation.y = lerp(torso.rotation.y, tRy, k);
    torso.rotation.z = lerp(torso.rotation.z, tRz, k);
    head.rotation.x = lerp(head.rotation.x, 0, k);
    head.rotation.y = lerp(head.rotation.y, hRy, k);
    armL.rotation.x = lerp(armL.rotation.x, aLx, k);
    armL.rotation.z = lerp(armL.rotation.z, aLz, k);
    foreL.rotation.x = lerp(foreL.rotation.x, fLx, k);
    armR.rotation.x = lerp(armR.rotation.x, aRx, k);
    armR.rotation.z = lerp(armR.rotation.z, aRz, k);
    foreR.rotation.x = lerp(foreR.rotation.x, fRx, k);
  }

  // ---- player interaction prompts ----
  actions(near, R) {
    const s = this.s, c = this.c;

    // 0. Physical weapon drops (only offer if player does not already own it)
    for (const w of this.drops) {
      if (s.items[w.id] > 0) continue;
      near(w.x, w.z, 2.1, 'Pick up ' + w.name, () => {
        const idx = this.drops.indexOf(w);
        if (idx < 0) return;
        this.drops.splice(idx, 1);
        this.group.remove(w.m);
        s.add(w.id, 1);
        const slot = isCrossbow(w.id) || isBow(w.id) ? 'ranged' : 'weapon';
        if (s.ward?.equip && !s.ward.equipped?.(slot)) s.ward.equip(w.id);
        c.sound.rustle?.();
        c.sound.chime?.(.12);
        c.toast(`Picked up ${w.name}.`, 2400);
        s.save();
      });
    }

    // 1. Loot defeated / KO / tied pirates
    for (const p of this.all()) {
      if (p.state === 'alive' || p.looted || p.carried || p.stowedOn) continue;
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
          // Armored Bosun has a 35% chance to drop Corsair Iron Barding if not yet owned
          if (p.kind === 'brute' && !s.taken_?.('hbard_iron') && !(s.items.hbard_iron > 0) && rnd() < .35) {
            s.add('hbard_iron', 1);
            got.push('Corsair iron barding');
          }
          // Random chance drop: pirate clothing or accessory!
          const clothDrop = this.rollPirateCloth(.42);
          if (clothDrop) got.push(clothDrop);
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
