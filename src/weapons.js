// Player & pirate weapons, Souls/ER melee attack variety, coatings, crossbow bolts, and pickaxe rock breaking.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { loft, frame, palm } from './rider.js';
import { height } from './island.js';
import { wipe } from './landpack.js';
import { dropShade } from './shade.js';
import { oldWood } from './matter.js';
import { BARDING } from './barding.js';

const V = THREE.Vector3, Q = THREE.Quaternion, M4 = THREE.Matrix4, EU = THREE.Euler;
const { clamp, lerp } = THREE.MathUtils, { sin, cos, atan2, hypot, abs, exp, min, max, PI } = Math;
const v = (x = 0, y = 0, z = 0) => new V(x, y, z);
const UP = v(0, 1, 0), X = v(1, 0, 0), Z = v(0, 0, 1);
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const turn = (a, b) => atan2(sin(b - a), cos(b - a));
const rot = (ax, a, q = new Q()) => q.setFromAxisAngle(ax, a);

export const WEAPONS = {
  stick: { name: 'Wooden stick', short: 'Stick', dmg: 14, stun: 44, poise: 24, dur: .54, hit: .24, hitAt: .44, reach: 1.70, arc: 1.05, stam: .07, move: 'club', anim: 'club', armor: .7, combo: 2 },
  warclub: { name: 'Ironwood club', short: 'Club', dmg: 22, stun: 66, poise: 38, dur: .64, hit: .28, hitAt: .44, reach: 1.82, arc: 1.15, stam: .11, move: 'club', anim: 'club', armor: .95, knock: 3.1, combo: 2, stow: 'belt' },
  shovel: { name: 'Spade', short: 'Spade', dmg: 28, stun: 34, poise: 28, dur: .68, hit: .30, hitAt: .44, reach: 1.95, arc: 1.15, stam: .13, move: 'club', anim: 'club', armor: .85, knock: 2.6, combo: 2 },
  machete: { name: 'Machete', short: 'Machete', dmg: 26, stun: 12, poise: 12, dur: .48, hit: .20, hitAt: .42, reach: 1.80, arc: 1.25, stam: .09, move: 'slash', anim: 'slash', armor: .9, chop: 1, combo: 2, bladed: 1, stow: 'hip' },
  kukri: { name: 'Jungle kukri', short: 'Kukri', dmg: 31, stun: 18, poise: 19, dur: .50, hit: .22, hitAt: .44, reach: 1.76, arc: 1.22, stam: .10, move: 'slash', anim: 'slash', armor: 1.12, chop: 1, combo: 2, bladed: 1, stow: 'hip' },
  cutlass: { name: 'Cutlass', short: 'Cutlass', dmg: 36, stun: 16, poise: 18, dur: .58, hit: .25, hitAt: .43, reach: 2.00, arc: 1.25, stam: .11, move: 'slash', anim: 'slash', armor: 1.05, combo: 2, bladed: 1, stow: 'hip' },
  scimitar: { name: 'Corsair scimitar', short: 'Scimitar', dmg: 34, stun: 14, poise: 15, dur: .49, hit: .21, hitAt: .43, reach: 2.12, arc: 1.32, stam: .10, move: 'slash', anim: 'slash', armor: .95, combo: 2, bladed: 1, stow: 'hip' },
  longsword: { name: 'Knight’s longsword', short: 'Longsword', dmg: 30, stun: 12, poise: 22, dur: .42, hit: .193, hitAt: .46, reach: 2.35, arc: 1.15, stam: .11, move: 'slash', anim: 'slash', armor: 1.35, combo: 3, bladed: 1, stow: 'hip' },
  rapier: { name: 'Duelist’s rapier', short: 'Rapier', dmg: 26, stun: 10, poise: 16, dur: .36, hit: .16, hitAt: .44, reach: 2.55, arc: .92, stam: .09, move: 'slash', anim: 'slash', armor: 1.10, combo: 3, bladed: 1, stow: 'hip' },
  excalibur: { name: 'Excalibur', short: 'Excalibur', dmg: 48, stun: 22, poise: 44, dur: .62, hit: .322, hitAt: .52, reach: 2.85, arc: 1.48, stam: .19, move: 'greatsword', anim: 'greatsword', armor: 1.65, knock: 3.6, twoHand: true, combo: 2, bladed: 1, stow: 'back' },
  axe: { name: 'Axe', short: 'Axe', dmg: 52, stun: 24, poise: 32, dur: .84, hit: .38, hitAt: .45, reach: 1.88, arc: 1.05, stam: .18, move: 'chop', anim: 'chop', armor: 1.35, chop: 1, combo: 2, bladed: 1 },
  boardaxe: { name: 'Boarding axe', short: 'Board axe', dmg: 56, stun: 26, poise: 40, dur: .88, hit: .40, hitAt: .45, reach: 1.94, arc: 1.08, stam: .19, move: 'chop', anim: 'chop', armor: 1.62, chop: 1, combo: 2, bladed: 1, stow: 'belt' },
  pickaxe: { name: 'Pickaxe', short: 'Pickaxe', dmg: 44, stun: 30, poise: 36, dur: .80, hit: .36, hitAt: .45, reach: 1.82, arc: .95, stam: .17, move: 'pick', anim: 'pick', armor: 1.50, mine: 1, combo: 2, stow: 'belt' },
  mattock: { name: 'Miner’s mattock', short: 'Mattock', dmg: 48, stun: 34, poise: 42, dur: .82, hit: .37, hitAt: .45, reach: 1.88, arc: 1.02, stam: .18, move: 'pick', anim: 'pick', armor: 1.72, mine: 2, combo: 2, stow: 'belt' },
  pike: { name: 'Boarding pike', short: 'Pike', dmg: 38, stun: 18, poise: 26, dur: .72, hit: .30, hitAt: .42, reach: 2.95, arc: .60, stam: .14, move: 'thrust', anim: 'thrust', armor: 1.15, knock: 3.4, twoHand: true, charge: 1, combo: 2, bladed: 1, stow: 'back' },
  trident: { name: 'Sea-king’s trident', short: 'Trident', dmg: 42, stun: 24, poise: 32, dur: .74, hit: .31, hitAt: .42, reach: 3.05, arc: .82, stam: .15, move: 'thrust', anim: 'thrust', armor: 1.25, knock: 4.1, twoHand: true, charge: 1, combo: 2, bladed: 1, stow: 'back' },
  crossbow: { name: 'Crossbow', short: 'Crossbow', ranged: 1, crossbow: 1, dmg: 68, stun: 20, poise: 24, speed: 46, grav: 3.2, reload: 1.15, armor: 1.40 },
  arbalest: { name: 'Heavy arbalest', short: 'Arbalest', ranged: 1, crossbow: 1, dmg: 88, stun: 28, poise: 36, speed: 54, grav: 2.2, reload: 1.48, armor: 1.72 },
  hornbow: { name: 'Horn bow', short: 'Horn bow', ranged: 1, bow: 1, dmg: 38, poise: 16, armor: 1.15, drawMul: 1.28, speedBase: 24, speedDraw: 26 },
  lavabow: { name: 'Lava bow', short: 'Lava bow', ranged: 1, bow: 1, fire: 1, dmg: 52, poise: 18, armor: 1.35, speedBase: 24, speedDraw: 24 },
};

export const MELEE_WEAPONS = Object.fromEntries(Object.entries(WEAPONS).filter(([, w]) => !w.ranged));

export const isBow = id => id === 'bow' || !!WEAPONS[id]?.bow;
export const isCrossbow = id => !!WEAPONS[id]?.crossbow;

export const WEAPON_ITEMS = {
  pickaxe: ['Pickaxe', '<path d="M5 21 15 9M14.2 8.2C10.5 5 6.5 4.2 3.5 5.5c2.4 1.6 5.2 3 7.6 5.3M15.8 9.8c2.3 2.4 3.7 5.2 5.2 7.7 1.3-3 .5-7-2.7-10.7M12.8 7l4.2 4.2"/>'],
  mattock: ['Miner’s mattock', '<path d="M4.5 20.5 14.5 9M13.5 8.5 7 5l-2.5 2.5 6.5 3.5zM15.5 10c2.2 2 3.8 4.8 5 7.5 1-3 .2-6.5-2.8-9.8M12.5 7.5l4 3.5"/>'],
  boardaxe: ['Boarding axe', '<path d="M5 21 15.5 4l1.8 1.2L6.8 22zM14.8 5.2C10.8 4 7 5.5 6.2 10.5c2.5 1 4.8.4 6.5-1.5M16.6 6.2l3.6 1.6-2.5 2.4"/>'],
  warclub: ['Ironwood club', '<path d="M4.5 19.5 10.5 13.5c2.2-2.8 4.5-6.2 7.2-8.8 1.6 1.6 1.6 3.5-.4 6-2.4 2.8-5 4.6-6.8 4.8l-4 4zM14.5 6.5l1.8 1.8M17 9.5l1.6 1.6M12.2 10.2l1.6 1.6"/>'],
  cutlass: ['Cutlass', '<path d="M5 19.5 8.5 16M7 14.5l2.5 2.5M6.2 20.8c2.6.8 5.2-.8 5.2-3.5M9.5 15c3.8-3 7.5-7 10.5-11.8-1 4.8-4.5 9.6-9 13.3"/>'],
  scimitar: ['Corsair scimitar', '<path d="M4.5 19.5 8 16M6.5 14l3.2 3.2M9 15C13.5 12.2 18 7.8 20.5 3c-.3 6.2-4.6 11.4-10.2 13.8"/><circle cx="4.2" cy="19.8" r="1.2"/>'],
  machete: ['Machete', '<path d="M4.5 19.5 8 16M7.2 15.2l1.8 1.8M8.8 15.4 18 4.2c1.4 1 2.2 2.6 1.8 4.4-.6 2.8-4.2 6.8-8.8 9.4l-2.2-2.6z"/>'],
  kukri: ['Jungle kukri', '<path d="M4.5 19.5 8 16M7.5 15l1.8 1.8M9 15.5c2.2-2.8 4.5-4.2 6.8-8.5 1.8-2.2 3.2-2.8 4.2-2.2-.8 4.2-2.2 7.5-5 10.2-2 1.8-3.6 2-5.4 1.6z"/>'],
  longsword: ['Knight’s longsword', '<path d="M5 19l3.5-3.5M7 13.5l3.5 3.5M9.5 14.5 19.5 4.5M19.5 4.5 17 5.2 9.5 12.7"/><circle cx="4.6" cy="19.4" r="1.2"/>'],
  rapier: ['Duelist’s rapier', '<path d="M4.5 19.5 8.5 15.5 20.5 3.5M6.2 13.8c1.5-1.4 4.2-.6 5 1.6.7 2-.5 3.8-2.4 3.6M6 12.8l5.2 5.2"/><circle cx="4.2" cy="19.8" r="1.1"/>'],
  excalibur: ['Excalibur', '<path d="M4.2 19.8l4-4M6.2 12.8l5 5M8.8 15.2 20 4l-1.2 4.5-6.5 6.5M20 4l-4.5 1.2-6.5 6.5M11.5 12.5 17.5 6.5"/><circle cx="3.8" cy="20.2" r="1.4"/>'],
  pike: ['Boarding pike', '<path d="M3.5 20.5 15.5 8.5M14.5 7.5l2 2M15.5 8.5 21 3l-2.2 6.8-3.3-1.3zM12.5 11.5c.8 1.5.5 2.8-.6 3.8"/>'],
  trident: ['Sea-king’s trident', '<path d="M3.5 20.5 19.5 4.5M12.5 7.5l4-4M16.5 11.5l4-4M12.5 7.5c1.6 1.6 3.4 3.4 4 4M11.5 12.5l-1-1"/>'],
  crossbow: ['Crossbow', '<path d="M4.5 19.5 18 6M7.5 4.5c4.2 1 8.5 5.3 9.5 9.5M7.5 4.5 11.5 12.5 17 14M16 4l4 4M10 14l1.5 3.5"/>'],
  arbalest: ['Heavy arbalest', '<path d="M4 20 18.5 5.5M6 4.5c5.2.8 10 5.5 11 11M6 4.5 11 13l6 2.5M17 3.5l3.5 3.5M7.5 16.5l3.5 3.5M15.5 4.5a2 2 0 1 1 2.8 2.8"/>'],
  hornbow: ['Horn bow', '<path d="M5.5 18.5c-1-3.5 1-6.5 3-8.5S13.5 4.5 17 5.5c1.5.5 2.5 2 2.5 3.5M5.5 18.5c1.5 1 3 .8 4-.2M5.5 18.5 18.5 6.5M8.5 15.5l6.5-6.5"/>'],
  lavabow: ['Lava bow', '<path d="M6 19C4.5 12 7.5 5.5 16 4c1 1.5 2 3 2.5 4.5M6 19c2 .5 4 0 5.5-1M6 19 18.5 8.5M12 11c1-2.5 3-3.5 4.5-3M9.5 14.5l1.5-2.5"/>'],
  buckler: ['Driftwood buckler', '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.6"/><path d="M7.5 6v12M12 4v5.4M12 14.6V20M16.5 6v12"/>'],
  bolts: ['Crossbow bolts', '<path d="M5 19 15.5 8.5M19.5 4.5 17.5 9.8 14.2 6.5zM6.5 17.5H3.5M6.5 17.5v3M9.5 14.5H6.5M9.5 14.5v3"/>'],
  bandage: ['Bandages', '<rect x="5" y="7" width="14" height="10" rx="4.5"/><path d="M9.5 7v10M14.5 7v10M12 10v4M10 12h4"/>'],
  gold: ['Gold coins', '<circle cx="9.5" cy="14" r="5.5"/><path d="M13 9.5a5.5 5.5 0 1 1 3 8.8M9.5 11.5v5M7.8 14h3.4"/>'],
};

export const WEAPON_RECIPES = [
  { id: 'bandage', name: 'Bandages', g: 'Camp', n: 2, need: { cloth: 1 }, note: 'Stops bleeding and mends wounds' },
  { id: 'bandage2', name: 'Leaf bandages', out: 'bandage', g: 'Camp', n: 1, need: { fronds: 2, fur: 1 }, note: 'Rough, but it binds a wound' },
  { id: 'buckler', g: 'Tools', n: 1, need: { wood: 2, hide: 2, hair: 2 }, once: 1, note: 'A round shield for the left arm. Good for turning a blade.' },
  { id: 'warclub', g: 'Tools', n: 1, need: { wood: 2, stone: 2, hide: 1 }, once: 1, note: 'Hardwood studded with flint. Knocks raiders out cold.' },
  { id: 'hornbow', g: 'Tools', n: 1, need: { wood: 2, hide: 2, hair: 4, fur: 1 }, once: 1, tool: 'axe', note: 'Compact laminated recurve. Faster draw, great from the saddle.' },
  { id: 'bolts', g: 'Tools', n: 6, need: { wood: 1, stone: 1 }, when: s => s.items.crossbow > 0 || s.items.arbalest > 0 || s.items.bolts > 0, note: 'Heavy stone-tipped crossbow bolts' },
];

export const WEAPON_TOOLS = ['cutlass', 'scimitar', 'machete', 'kukri', 'longsword', 'rapier', 'excalibur', 'pike', 'trident', 'boardaxe', 'pickaxe', 'mattock', 'warclub', 'crossbow', 'arbalest', 'hornbow', 'lavabow'];

// ---- shared materials & geometry helpers ----
let MATS = null;
function mats() {
  if (MATS) return MATS;
  MATS = {
    ash: oldWood('#c7a474', .86),
    walnut: oldWood('#6b472c', .82),
    darkWood: oldWood('#3b271a', .84),
    drift: oldWood('#9c866a', .90),
    iron: new THREE.MeshStandardMaterial({ color: '#45484d', metalness: .82, roughness: .42, side: THREE.DoubleSide }),
    darkSteel: new THREE.MeshStandardMaterial({ color: '#6b737e', metalness: .88, roughness: .26, side: THREE.DoubleSide }),
    steel: new THREE.MeshStandardMaterial({ color: '#c0c8cf', metalness: .88, roughness: .24, side: THREE.DoubleSide }),
    silver: new THREE.MeshStandardMaterial({ color: '#e8eff6', metalness: .92, roughness: .14, side: THREE.DoubleSide }),
    gold: new THREE.MeshStandardMaterial({ color: '#e6b942', metalness: .88, roughness: .22, side: THREE.DoubleSide }),
    brass: new THREE.MeshStandardMaterial({ color: '#c69a43', metalness: .82, roughness: .32, side: THREE.DoubleSide }),
    bronze: new THREE.MeshStandardMaterial({ color: '#9c8652', metalness: .80, roughness: .36, side: THREE.DoubleSide }),
    verdigris: new THREE.MeshStandardMaterial({ color: '#4b8e7f', metalness: .42, roughness: .54, side: THREE.DoubleSide }),
    bone: new THREE.MeshStandardMaterial({ color: '#e6dec8', roughness: .52, metalness: .04 }),
    flint: new THREE.MeshStandardMaterial({ color: '#6f6c66', roughness: .78, metalness: .08 }),
    leather: new THREE.MeshStandardMaterial({ color: '#4a2c1b', roughness: .85 }),
    crimson: new THREE.MeshStandardMaterial({ color: '#7a1f24', roughness: .82 }),
    royal: new THREE.MeshStandardMaterial({ color: '#1d3666', roughness: .78 }),
    kelp: new THREE.MeshStandardMaterial({ color: '#2b6f6a', roughness: .88 }),
    obsidian: new THREE.MeshStandardMaterial({ color: '#242026', metalness: .36, roughness: .52, side: THREE.DoubleSide }),
    lava: new THREE.MeshStandardMaterial({ color: '#ff6c1a', emissive: '#ff4400', emissiveIntensity: 1.75, roughness: .34, metalness: .10 }),
    cloth: new THREE.MeshStandardMaterial({ color: '#9c261f', roughness: .92, side: THREE.DoubleSide }),
    bolt: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, metalness: .25, side: THREE.DoubleSide }),
    string: new THREE.LineBasicMaterial({ color: '#e6dcc8' }),
    lavaString: new THREE.LineBasicMaterial({ color: '#ffb870' }),
  };
  return MATS;
}

function prep(g, withUv = false, axis = 'y') {
  const o = g.index ? g.toNonIndexed() : g;
  if (!o.attributes.normal) o.computeVertexNormals();
  if (withUv) {
    const p = o.attributes.position, n = p.count, uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (axis === 'z') { uv[i * 2] = z * 1.4; uv[i * 2 + 1] = atan2(y, x) / (2 * PI) + .5; }
      else if (axis === 'xy') { uv[i * 2] = x * 2.4 + .5; uv[i * 2 + 1] = y * 2.4 + .5; }
      else { uv[i * 2] = y * 1.4; uv[i * 2 + 1] = atan2(z, x) / (2 * PI) + .5; }
    }
    o.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  } else o.deleteAttribute('uv');
  o.deleteAttribute('color');
  return o;
}

function addMesh(g, m, p) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = true;
  p.add(o);
  return o;
}

function stripMesh(slices) {
  const k = slices[0].length, P = [], I = [];
  for (const r of slices) for (const q of r) P.push(q[0], q[1], q[2]);
  for (let s = 0; s < slices.length - 1; s++) {
    for (let j = 0; j < k; j++) {
      const a = s * k + j, b = s * k + (j + 1) % k;
      I.push(a, a + k, b, b, a + k, b + k);
    }
  }
  const end = (slices.length - 1) * k;
  for (let j = 1; j < k - 1; j++) { I.push(0, j, j + 1); I.push(end, end + j + 1, end + j); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  const o = g.toNonIndexed();
  o.computeVertexNormals();
  return o;
}

let BOLT_GEO = null;
function boltGeo() {
  if (BOLT_GEO) return BOLT_GEO;
  const L = [], put = (g, c) => {
    g = g.index ? g.toNonIndexed() : g;
    g.deleteAttribute('uv');
    const n = g.attributes.position.count, C = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) C.set(c, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    L.push(g);
  };
  put(new THREE.CylinderGeometry(.0055, .0062, .36, 6).rotateX(PI / 2).translate(0, 0, -.01), [.50, .32, .16]);
  put(new THREE.ConeGeometry(.011, .072, 4).rotateX(PI / 2).translate(0, 0, .205), [.26, .28, .31]);
  put(new THREE.CylinderGeometry(.0075, .0070, .022, 6).rotateX(PI / 2).translate(0, 0, .165), [.18, .19, .21]);
  for (const s of [-1, 1]) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([
      s * .005, 0, -.185, s * .005, 0, -.095, s * .026, .004, -.165,
      s * .005, 0, -.185, s * .026, .004, -.165, s * .022, .003, -.190,
    ], 3));
    g.computeVertexNormals();
    put(g, [.22, .15, .10]);
  }
  return BOLT_GEO = mergeGeometries(L);
}

function makeBoltMesh() {
  const m = new THREE.Mesh(boltGeo(), mats().bolt);
  m.castShadow = m.receiveShadow = true;
  return m;
}

export function makeWeaponMesh(id) {
  const M = mats(), g = new THREE.Group();

  if (id === 'pickaxe') {
    const handle = prep(loft([
      [-.365, .012, .010], [-.350, .021, .016], [-.28, .017, .0135],
      [0, .0165, .0135], [.24, .018, .0145], [.355, .020, .0155], [.365, .013, .010],
    ], 12, 3), true, 'y');
    addMesh(handle, M.ash, g);
    const slices = [
      [-.202, .270, .001, .012], [-.185, .282, .005, .015], [-.135, .304, .011, .013],
      [-.065, .320, .016, .014], [-.024, .324, .026, .023], [.024, .324, .026, .023],
      [.070, .319, .016, .015], [.145, .302, .010, .010], [.195, .282, .005, .005],
      [.222, .268, .001, .001],
    ].map(([x, y, hy, hz]) => [[x, y + hy, 0], [x, y, hz], [x, y - hy, 0], [x, y, -hz]]);
    const collar = prep(new THREE.CylinderGeometry(.024, .024, .054, 10).scale(1.15, 1, .92).translate(0, .32, 0));
    addMesh(mergeGeometries([collar, prep(stripMesh(slices))]), M.iron, g);
    return g;
  }

  if (id === 'cutlass') {
    const grip = prep(loft([
      [-.068, .013, .015], [-.045, .015, .018], [-.015, .014, .017],
      [.015, .015, .018], [.045, .014, .017], [.068, .013, .015],
    ], 12, 3));
    addMesh(grip, M.leather, g);
    const pommel = prep(new THREE.SphereGeometry(.019, 10, 8).scale(1, .85, 1.05).translate(0, -.076, 0));
    const plate = prep(new THREE.CylinderGeometry(.032, .036, .010, 12).scale(.85, 1, 1.35).translate(0, .072, .016));
    const bowCurve = new THREE.CatmullRomCurve3([
      v(0, .072, .058), v(0, .048, .078), v(0, -.002, .076), v(0, -.052, .052), v(0, -.072, .012),
    ]);
    const bow = prep(new THREE.TubeGeometry(bowCurve, 14, .0052, 6));
    const cup = prep(new THREE.CylinderGeometry(.024, .030, .028, 10, 1, true, -PI * .38, PI * .76).rotateY(PI / 2).translate(0, .058, .030));
    addMesh(mergeGeometries([pommel, plate, bow, cup]), M.brass, g);
    const n = 14, rings = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = lerp(.076, .78, t), zc = .054 * t * t;
      const w = t < .82 ? lerp(.032, .038, sin(t * PI * .75)) : lerp(.036, .001, (t - .82) / .18);
      const th = lerp(.0046, .0014, t), z0 = zc - w * .38, z1 = zc + w * .62;
      rings.push([[0, y, z0], [th, y, z0 + w * .22], [th * .55, y, zc + w * .22], [0, y, z1], [-th * .55, y, zc + w * .22], [-th, y, z0 + w * .22]]);
    }
    addMesh(prep(stripMesh(rings)), M.steel, g);
    return g;
  }

  if (id === 'machete') {
    const grip = prep(loft([
      [-.074, .012, .020, -.005], [-.060, .014, .021, -.002], [-.020, .013, .018, 0],
      [.030, .013, .018, 0], [.064, .013, .019, .002],
    ], 10, 2), true, 'y');
    addMesh(grip, M.walnut, g);
    const rivets = [-.045, 0, .042].map(y => prep(new THREE.CylinderGeometry(.0035, .0035, .029, 6).rotateZ(PI / 2).translate(0, y, 0)));
    addMesh(mergeGeometries(rivets), M.brass, g);
    const n = 12, rings = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = lerp(.060, .560, t);
      const spine = -.013 - .003 * t;
      const belly = t < .78 ? lerp(.018, .045, t ** .85) : lerp(.045, -.011, ((t - .78) / .22) ** 1.35);
      const th = lerp(.0038, .0016, t);
      rings.push([[0, y, spine], [th, y, spine + .005], [th * .5, y, lerp(spine, belly, .72)], [0, y, belly], [-th * .5, y, lerp(spine, belly, .72)], [-th, y, spine + .005]]);
    }
    addMesh(prep(stripMesh(rings)), M.steel, g);
    return g;
  }

  if (id === 'longsword') {
    // Leather-wrapped knight's grip with central riser cord
    const grip = prep(loft([
      [-.104, .012, .014], [-.072, .014, .017], [-.022, .016, .019],
      [-.012, .014, .017], [.032, .014, .018], [.070, .013, .016],
    ], 12, 3));
    addMesh(grip, M.leather, g);
    // Faceted steel wheel pommel + tapered steel crossguard + straight double-edged fullered blade
    const wheel = prep(new THREE.CylinderGeometry(.024, .024, .016, 8).rotateZ(PI / 2).translate(0, -.126, 0));
    const hub = prep(new THREE.CylinderGeometry(.014, .019, .024, 8).rotateZ(PI / 2).translate(0, -.126, 0));
    const guardSlices = [
      [-.114, .078, .009, .007], [-.085, .078, .007, .007], [-.025, .079, .011, .011],
      [.025, .079, .011, .011], [.085, .078, .007, .007], [.114, .078, .009, .007],
    ].map(([z, y, hy, hx]) => [[hx, y, z], [0, y + hy, z], [-hx, y, z], [0, y - hy, z]]);
    const guard = prep(stripMesh(guardSlices));
    const n = 16, rings = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = lerp(.086, .92, t);
      const w = t < .84 ? lerp(.030, .019, t / .84) : lerp(.019, .001, (t - .84) / .16);
      const th = lerp(.0052, .0018, t);
      const full = t < .70 ? .52 : 1.0; // recessed central fuller along lower 70% of blade
      rings.push([
        [0, y, -w], [th, y, -w * .44], [th * full, y, 0], [th, y, w * .44],
        [0, y, w], [-th, y, w * .44], [-th * full, y, 0], [-th, y, -w * .44],
      ]);
    }
    addMesh(mergeGeometries([wheel, hub, guard, prep(stripMesh(rings))]), M.steel, g);
    return g;
  }

  if (id === 'excalibur') {
    // Royal blue/leather two-hand grip (30cm hilt for both hands!)
    const grip = prep(loft([
      [-.220, .014, .017], [-.155, .016, .020], [-.080, .015, .019],
      [0, .017, .021], [.050, .016, .020], [.084, .015, .018],
    ], 12, 3));
    addMesh(grip, M.royal, g);
    // Ornate golden fittings: sun pommel, grip rings, swept engraved crossguard, golden inlaid fuller
    const goldParts = [
      prep(new THREE.CylinderGeometry(.027, .027, .017, 12).rotateZ(PI / 2).translate(0, -.252, 0)),
      prep(new THREE.SphereGeometry(.018, 10, 8).scale(.85, 1, 1).translate(0, -.252, 0)),
    ];
    for (let k = 0; k < 8; k++) {
      const a = k * PI / 4;
      goldParts.push(prep(new THREE.ConeGeometry(.0065, .022, 4).rotateX(a).translate(0, -.252 + cos(a) * .031, sin(a) * .031)));
    }
    for (const ry of [-.185, -.075, .035]) {
      goldParts.push(prep(new THREE.TorusGeometry(.0185, .0036, 6, 14).rotateX(PI / 2).scale(.85, 1, 1.1).translate(0, ry, 0)));
    }
    // Swept arched golden crossguard (-0.165 .. +0.165 along Z)
    const gSlices = [
      [-.166, .128, .013, .009], [-.125, .106, .009, .008], [-.062, .094, .011, .010],
      [-.022, .092, .015, .014], [.022, .092, .015, .014], [.062, .094, .011, .010],
      [.125, .106, .009, .008], [.166, .128, .013, .009],
    ].map(([z, y, hy, hx]) => [[hx, y, z], [0, y + hy, z], [-hx, y, z], [0, y - hy, z]]);
    goldParts.push(prep(stripMesh(gSlices)));
    // Central ecusson guard shield + gold fuller inlay along blade center
    goldParts.push(prep(new THREE.CylinderGeometry(.014, .022, .062, 4).scale(.72, 1, 1.25).translate(0, .112, 0)));
    goldParts.push(prep(new THREE.BoxGeometry(.0088, .58, .0072).translate(0, .42, 0)));
    addMesh(mergeGeometries(goldParts), M.gold, g);
    // Broad gleaming silver-white greatsword blade (y = .098 .. +1.06 -> ~1.33m total!)
    const n = 18, rings = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = lerp(.098, 1.06, t);
      const w = t < .84 ? lerp(.046, .032, t / .84) : lerp(.032, .001, (t - .84) / .16);
      const th = lerp(.0066, .0022, t);
      const full = t < .68 ? .50 : 1.0;
      rings.push([
        [0, y, -w], [th, y, -w * .45], [th * full, y, 0], [th, y, w * .45],
        [0, y, w], [-th, y, w * .45], [-th * full, y, 0], [-th, y, -w * .45],
      ]);
    }
    addMesh(prep(stripMesh(rings)), M.silver, g);
    return g;
  }

  if (id === 'lavabow') {
    // Sculpted dark obsidian/basalt recurve bow (same orientation as survival's bow)
    const curve = new THREE.CatmullRomCurve3([
      v(0, -.64, -.17), v(0, -.52, -.13), v(0, -.36, -.01), v(0, -.14, .04),
      v(0, 0, .045), v(0, .14, .04), v(0, .36, -.01), v(0, .52, -.13), v(0, .64, -.17),
    ]);
    const segs = 28, limbRings = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, pt = curve.getPoint(t), tg = curve.getTangent(t);
      const mid = 1 - abs(t * 2 - 1);
      const rx = lerp(.008, .016, mid ** .7), rz = lerp(.010, .022, mid ** .7);
      const nz = v(0, -tg.z, tg.y).normalize();
      limbRings.push([
        [pt.x, pt.y + nz.y * rz * 1.15, pt.z + nz.z * rz * 1.15],
        [pt.x + rx, pt.y + nz.y * rz * .25, pt.z + nz.z * rz * .25],
        [pt.x + rx * .72, pt.y - nz.y * rz * .85, pt.z - nz.z * rz * .85],
        [pt.x, pt.y - nz.y * rz * 1.05, pt.z - nz.z * rz * 1.05],
        [pt.x - rx * .72, pt.y - nz.y * rz * .85, pt.z - nz.z * rz * .85],
        [pt.x - rx, pt.y + nz.y * rz * .25, pt.z + nz.z * rz * .25],
      ]);
    }
    // children[0] is the main obsidian limb mesh (compatible with flex!)
    g.limbs = addMesh(prep(stripMesh(limbRings)), M.obsidian, g);
    // Glowing molten orange-gold ember veins along both limbs
    const veinParts = [];
    for (const s of [-1, 1]) {
      const vp = [];
      for (let i = 2; i <= segs - 2; i++) {
        const t = i / segs, pt = curve.getPoint(t);
        const mid = 1 - abs(t * 2 - 1);
        vp.push(v(s * lerp(.0075, .0155, mid ** .7), pt.y, pt.z + sin(t * PI * 6) * .005));
      }
      veinParts.push(prep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vp), 24, .0036, 5)));
    }
    for (const y of [-.48, -.22, .22, .48]) {
      const t = (y + .64) / 1.28, pt = curve.getPoint(clamp(t, 0, 1));
      veinParts.push(prep(new THREE.OctahedronGeometry(.010, 0).scale(.85, 1.35, .95).translate(0, pt.y, pt.z + .006)));
    }
    g.veins = addMesh(mergeGeometries(veinParts), M.lava, g);
    // Leather grip wrap at riser
    const grip = prep(new THREE.CylinderGeometry(.019, .019, .14, 10).translate(0, 0, .045));
    addMesh(grip, M.leather, g);
    // Taut bowstring
    const sGeo = new THREE.BufferGeometry().setFromPoints([v(0, -.64, -.17), v(0, 0, -.17), v(0, .64, -.17)]);
    g.string = new THREE.Line(sGeo, M.lavaString);
    g.add(g.string);
    return g;
  }

  if (id === 'buckler') {
    // Domed round weathered driftwood shield (radius ~.212m, front face +Z, straps on -Z)
    const R = .212, ringPts = 24, P = [], I = [];
    const dome = (x, y) => .028 * max(0, 1 - (x * x + y * y) / (R * R));
    const seam = x => {
      let d = 1;
      for (const sx of [-.128, -.043, .043, .128]) d = min(d, abs(x - sx));
      return d < .006 ? -.004 * (1 - d / .006) : 0;
    };
    // Center vertices (front & back)
    P.push(0, 0, .010 + dome(0, 0), 0, 0, -.008 + dome(0, 0));
    for (let r = 1; r <= 3; r++) {
      const rad = R * r / 3;
      for (let j = 0; j < ringPts; j++) {
        const a = j / ringPts * PI * 2, x = cos(a) * rad, y = sin(a) * rad, dm = dome(x, y);
        P.push(x, y, .010 + dm + seam(x), x, y, -.008 + dm);
      }
    }
    const idx = (r, j, b) => (1 + (r - 1) * ringPts + (j % ringPts)) * 2 + b;
    for (let j = 0; j < ringPts; j++) {
      I.push(0, idx(1, j, 0), idx(1, j + 1, 0));
      I.push(1, idx(1, j + 1, 1), idx(1, j, 1));
    }
    for (let r = 1; r < 3; r++) {
      for (let j = 0; j < ringPts; j++) {
        const a0 = idx(r, j, 0), b0 = idx(r, j + 1, 0), c0 = idx(r + 1, j, 0), d0 = idx(r + 1, j + 1, 0);
        I.push(a0, c0, b0, b0, c0, d0);
        const a1 = idx(r, j, 1), b1 = idx(r, j + 1, 1), c1 = idx(r + 1, j, 1), d1 = idx(r + 1, j + 1, 1);
        I.push(a1, b1, c1, b1, d1, c1);
      }
    }
    for (let j = 0; j < ringPts; j++) {
      const a0 = idx(3, j, 0), b0 = idx(3, j + 1, 0), a1 = idx(3, j, 1), b1 = idx(3, j + 1, 1);
      I.push(a0, a1, b0, b0, a1, b1);
    }
    const disc = new THREE.BufferGeometry();
    disc.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    disc.setIndex(I);
    addMesh(prep(disc, true, 'xy'), M.drift, g);
    // Forged iron outer rim, rivets, central iron boss & flange
    const ironParts = [
      prep(new THREE.TorusGeometry(.213, .012, 8, 28).translate(0, 0, .003)),
      prep(new THREE.CylinderGeometry(.064, .068, .009, 14).rotateX(PI / 2).translate(0, 0, .036)),
      prep(new THREE.SphereGeometry(.046, 12, 8, 0, PI * 2, 0, PI * .5).rotateX(PI / 2).scale(1, 1, .75).translate(0, 0, .038)),
    ];
    for (let k = 0; k < 8; k++) {
      const a = k * PI / 4;
      ironParts.push(prep(new THREE.SphereGeometry(.0075, 6, 5).translate(cos(a) * .188, sin(a) * .188, .016)));
    }
    for (let k = 0; k < 4; k++) {
      const a = k * PI / 2 + PI / 4;
      ironParts.push(prep(new THREE.SphereGeometry(.0055, 6, 5).translate(cos(a) * .055, sin(a) * .055, .041)));
    }
    addMesh(mergeGeometries(ironParts), M.iron, g);
    // Leather forearm & hand straps on the back (-Z)
    const straps = [
      prep(new THREE.TorusGeometry(.044, .0085, 6, 12, PI).rotateY(PI).translate(0, -.072, .006)),
      prep(new THREE.TorusGeometry(.040, .0080, 6, 12, PI).rotateY(PI).translate(0, .072, .006)),
    ];
    addMesh(mergeGeometries(straps), M.leather, g);
    return g;
  }

  if (id === 'pike') {
    const shaft = prep(loft([
      [-.85, .0135, .0135], [-.40, .0155, .0155], [.10, .0160, .0160],
      [.70, .0148, .0148], [1.15, .0125, .0125],
    ], 10, 3), true, 'y');
    addMesh(shaft, M.ash, g);
    const butt = prep(new THREE.CylinderGeometry(.0145, .009, .065, 8).translate(0, -.84, 0));
    const sock = prep(new THREE.CylinderGeometry(.0135, .0168, .12, 10).translate(0, 1.12, 0));
    const langL = prep(new THREE.BoxGeometry(.005, .14, .009).translate(.014, 1.00, 0));
    const langR = prep(new THREE.BoxGeometry(.005, .14, .009).translate(-.014, 1.00, 0));
    const leaf = [
      [1.15, .009, .009], [1.20, .019, .007], [1.27, .036, .008],
      [1.36, .029, .006], [1.45, .014, .0035], [1.52, .001, .001],
    ].map(([y, wx, wz]) => [[wx, y, 0], [0, y, wz], [-wx, y, 0], [0, y, -wz]]);
    addMesh(mergeGeometries([butt, sock, langL, langR, prep(stripMesh(leaf))]), M.iron, g);
    const wrap = prep(new THREE.CylinderGeometry(.0185, .0185, .042, 10).translate(0, 1.045, 0));
    const tassel = prep(new THREE.ConeGeometry(.024, .085, 8, 1, true).translate(0, .985, 0));
    addMesh(mergeGeometries([wrap, tassel]), M.cloth, g);
    return g;
  }

  if (id === 'crossbow') {
    const stockParts = [
      prep(new THREE.BoxGeometry(.034, .044, .34).translate(0, .004, .11), true, 'z'),
      prep(new THREE.BoxGeometry(.028, .038, .18).rotateX(.18).translate(0, -.010, -.12), true, 'z'),
      prep(new THREE.BoxGeometry(.030, .062, .16).rotateX(.12).translate(0, -.028, -.26), true, 'z'),
      prep(new THREE.BoxGeometry(.010, .010, .36).translate(-.013, .031, .11), true, 'z'),
      prep(new THREE.BoxGeometry(.010, .010, .36).translate(.013, .031, .11), true, 'z'),
    ];
    addMesh(mergeGeometries(stockParts), M.walnut, g);
    const prodCurve = new THREE.CatmullRomCurve3([
      v(-.34, .032, .16), v(-.22, .032, .235), v(-.08, .032, .265),
      v(0, .032, .270), v(.08, .032, .265), v(.22, .032, .235), v(.34, .032, .16),
    ]);
    const prod = prep(new THREE.TubeGeometry(prodCurve, 22, .011, 6).scale(1, .68, 1));
    const clampB = prep(new THREE.BoxGeometry(.052, .046, .044).translate(0, .022, .262));
    const stirCurve = new THREE.CatmullRomCurve3([
      v(-.036, .015, .295), v(-.046, .012, .370), v(0, .010, .392), v(.046, .012, .370), v(.036, .015, .295),
    ]);
    const stirrup = prep(new THREE.TubeGeometry(stirCurve, 14, .0055, 6));
    const trigCurve = new THREE.CatmullRomCurve3([
      v(0, -.016, -.045), v(0, -.042, -.075), v(0, -.048, -.155),
    ]);
    const trigger = prep(new THREE.TubeGeometry(trigCurve, 8, .0045, 5));
    const nut = prep(new THREE.CylinderGeometry(.012, .012, .026, 8).rotateZ(PI / 2).translate(0, .028, -.035));
    addMesh(mergeGeometries([prod, clampB, stirrup, trigger, nut]), M.iron, g);
    const sGeo = new THREE.BufferGeometry().setFromPoints([v(-.34, .034, .16), v(0, .034, -.02), v(.34, .034, .16)]);
    g.string = new THREE.Line(sGeo, M.string);
    g.add(g.string);
    g.bolt = makeBoltMesh();
    g.bolt.position.set(0, .041, .16);
    g.add(g.bolt);
    return g;
  }

  if (id === 'mattock') {
    const handle = prep(loft([
      [-.38, .013, .011], [-.35, .022, .017], [-.25, .018, .014],
      [0, .0175, .014], [.26, .019, .015], [.36, .022, .017], [.375, .014, .011],
    ], 12, 3), true, 'y');
    addMesh(handle, M.ash, g);
    // Heavy pick-spike on +X, broad curved adze blade on -X, braced iron cheek straps
    const pickSlices = [
      [-.02, .325, .028, .024], [.03, .325, .026, .022], [.085, .318, .017, .015],
      [.16, .298, .010, .010], [.22, .272, .005, .005], [.248, .258, .001, .001],
    ].map(([x, y, hy, hz]) => [[x, y + hy, 0], [x, y, hz], [x, y - hy, 0], [x, y, -hz]]);
    const adzeSlices = [
      [-.02, .325, .028, .024], [-.065, .319, .018, .026], [-.125, .302, .012, .036],
      [-.185, .276, .007, .048], [-.222, .256, .0015, .052],
    ].map(([x, y, hy, hz]) => [[x, y + hy, 0], [x, y, hz], [x, y - hy, 0], [x, y, -hz]]);
    const collar = prep(new THREE.CylinderGeometry(.027, .027, .062, 10).scale(1.2, 1, .95).translate(0, .322, 0));
    const strap1 = prep(new THREE.BoxGeometry(.005, .14, .016).translate(.019, .24, 0));
    const strap2 = prep(new THREE.BoxGeometry(.005, .14, .016).translate(-.019, .24, 0));
    addMesh(mergeGeometries([collar, strap1, strap2, prep(stripMesh(pickSlices)), prep(stripMesh(adzeSlices))]), M.iron, g);
    return g;
  }

  if (id === 'boardaxe') {
    // Naval bearded boarding axe: dark walnut shaft with brass studs, bearded dark-steel blade + curved rear armor spike
    const handle = prep(loft([
      [-.36, .013, .011], [-.33, .021, .016], [-.18, .017, .0135],
      [.06, .0175, .014], [.28, .020, .016], [.37, .018, .014],
    ], 12, 3), true, 'y');
    addMesh(handle, M.walnut, g);
    const studs = [-.28, -.16, .18].map(y => prep(new THREE.TorusGeometry(.0165, .0032, 6, 12).rotateX(PI / 2).scale(1.08, 1, .86).translate(0, y, 0)));
    addMesh(mergeGeometries(studs), M.brass, g);
    // Bearded front blade (+X) sweeping downward + rear armor-piercing spike (-X)
    const beard = [
      [.018, .285, .038, .015], [.052, .275, .052, .012], [.095, .258, .072, .007], [.132, .245, .084, .0014],
    ].map(([x, y, hy, hz]) => [[x, y + hy, 0], [x, y, hz], [x, y - hy, 0], [x, y, -hz]]);
    const spike = [
      [-.018, .315, .020, .014], [-.062, .310, .014, .011], [-.118, .292, .008, .007], [-.164, .268, .001, .001],
    ].map(([x, y, hy, hz]) => [[x, y + hy, 0], [x, y, hz], [x, y - hy, 0], [x, y, -hz]]);
    const socket = prep(new THREE.CylinderGeometry(.024, .025, .076, 10).scale(1.15, 1, .90).translate(0, .305, 0));
    addMesh(mergeGeometries([socket, prep(stripMesh(beard)), prep(stripMesh(spike))]), M.darkSteel, g);
    return g;
  }

  if (id === 'warclub') {
    // Tapered dark hardwood club studded with strapped flint stones & rawhide grip wrap
    const body = prep(loft([
      [-.24, .013, .013], [-.14, .016, .016], [0, .018, .018],
      [.16, .026, .024], [.32, .039, .035], [.46, .046, .041], [.54, .036, .032], [.58, .016, .014],
    ], 12, 3), true, 'y');
    addMesh(body, M.darkWood, g);
    // Rawhide grip & head lashings
    const wraps = [
      prep(new THREE.CylinderGeometry(.018, .016, .16, 10).translate(0, -.14, 0)),
      prep(new THREE.TorusGeometry(.038, .006, 6, 14).rotateX(PI / 2).translate(0, .33, 0)),
      prep(new THREE.TorusGeometry(.044, .006, 6, 14).rotateX(PI / 2).translate(0, .46, 0)),
    ];
    addMesh(mergeGeometries(wraps), M.leather, g);
    // Studded flint knobs around the striking head
    const stones = [];
    for (let k = 0; k < 8; k++) {
      const a = k * PI / 4 + (k % 2 ? .2 : 0), y = k % 2 ? .47 : .36, r = k % 2 ? .044 : .038;
      stones.push(prep(new THREE.DodecahedronGeometry(.017, 0).scale(1.15, .85, 1.0).translate(cos(a) * r, y, sin(a) * r)));
    }
    addMesh(mergeGeometries(stones), M.flint, g);
    return g;
  }

  if (id === 'scimitar') {
    // Corsair Scimitar: crimson wrapped grip, ornate gilded crossguard + crescent pommel, deeply crescent dark-steel blade
    const grip = prep(loft([
      [-.074, .012, .014], [-.045, .014, .017], [0, .014, .017], [.045, .014, .017], [.068, .013, .015],
    ], 12, 3));
    addMesh(grip, M.crimson, g);
    const pom = prep(new THREE.TorusGeometry(.018, .0055, 6, 14, PI * 1.45).rotateY(PI / 2).rotateZ(.4).translate(0, -.086, .004));
    const qSlices = [
      [-.095, .092, .007, .006], [-.052, .076, .009, .008], [0, .074, .013, .011],
      [.052, .076, .009, .008], [.095, .092, .007, .006],
    ].map(([z, y, hy, hx]) => [[hx, y, z], [0, y + hy, z], [-hx, y, z], [0, y - hy, z]]);
    addMesh(mergeGeometries([pom, prep(stripMesh(qSlices))]), M.gold, g);
    const n = 16, rings = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = lerp(.076, .84, t), zc = .135 * t * t * t + .045 * t * t;
      const w = t < .76 ? lerp(.028, .046, sin(t * PI * .72)) : lerp(.044, .001, (t - .76) / .24);
      const th = lerp(.0042, .0013, t), z0 = zc - w * .34, z1 = zc + w * .66;
      rings.push([[0, y, z0], [th, y, z0 + w * .22], [th * .52, y, zc + w * .22], [0, y, z1], [-th * .52, y, zc + w * .22], [-th, y, z0 + w * .22]]);
    }
    addMesh(prep(stripMesh(rings)), M.darkSteel, g);
    return g;
  }

  if (id === 'kukri') {
    // Jungle Kukri: dark horn/wood grip with brass bolster & pommel cap, iconic forward-bent recurve blade
    const grip = prep(loft([
      [-.078, .014, .021, -.004], [-.048, .013, .019, -.002], [0, .015, .021, 0],
      [.045, .012, .017, .002], [.066, .013, .018, .003],
    ], 10, 2));
    addMesh(grip, M.darkWood, g);
    const bolster = prep(new THREE.CylinderGeometry(.016, .017, .016, 10).scale(.85, 1, 1.25).translate(0, .068, .003));
    const cap = prep(new THREE.CylinderGeometry(.017, .014, .010, 10).scale(.85, 1, 1.35).translate(0, -.082, -.004));
    addMesh(mergeGeometries([bolster, cap]), M.brass, g);
    const n = 14, rings = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = lerp(.074, .54, t);
      // Iconic S-bend forward cant around t = 0.45
      const cant = t < .42 ? -.012 * (t / .42) : lerp(-.012, .068, ((t - .42) / .58) ** 1.15);
      const spine = cant - .014;
      const belly = t < .32 ? cant + lerp(.014, .020, t / .32) : t < .78 ? cant + lerp(.020, .054, (t - .32) / .46) : cant + lerp(.054, -.012, ((t - .78) / .22) ** 1.25);
      const th = lerp(.0046, .0016, t);
      rings.push([[0, y, spine], [th, y, spine + .005], [th * .52, y, lerp(spine, belly, .72)], [0, y, belly], [-th * .52, y, lerp(spine, belly, .72)], [-th, y, spine + .005]]);
    }
    addMesh(prep(stripMesh(rings)), M.steel, g);
    return g;
  }

  if (id === 'rapier') {
    // Duelist's Rapier: navy leather grip, swept silver wire basket-hilt & teardrop pommel, slender needle blade
    const grip = prep(loft([
      [-.088, .011, .013], [-.045, .013, .015], [0, .013, .015], [.045, .012, .014], [.068, .011, .013],
    ], 12, 3));
    addMesh(grip, M.royal, g);
    const pom = prep(new THREE.SphereGeometry(.017, 10, 8).scale(.85, 1.35, .85).translate(0, -.104, 0));
    const qBar = prep(new THREE.CylinderGeometry(.0045, .0045, .21, 8).rotateX(PI / 2).translate(0, .072, 0));
    const kBow = prep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      v(0, .072, .078), v(0, .038, .092), v(0, -.025, .086), v(0, -.088, .038), v(0, -.098, .006),
    ]), 14, .0042, 6));
    const rSide1 = prep(new THREE.TorusGeometry(.044, .0038, 6, 16).rotateY(PI / 2).scale(1, .85, 1.15).translate(.022, .078, .022));
    const rSide2 = prep(new THREE.TorusGeometry(.044, .0038, 6, 16).rotateY(PI / 2).scale(1, .85, 1.15).translate(-.022, .078, .022));
    const n = 16, rings = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = lerp(.078, 1.00, t);
      const w = lerp(.014, .0018, t ** .9);
      const th = lerp(.0042, .0014, t);
      rings.push([[0, y, -w], [th, y, 0], [0, y, w], [-th, y, 0]]);
    }
    addMesh(mergeGeometries([pom, qBar, kBow, rSide1, rSide2, prep(stripMesh(rings))]), M.silver, g);
    return g;
  }

  if (id === 'trident') {
    // Sea-King's Trident: weathered driftwood haft wrapped in kelp-cord, verdigris-bronze three-pronged barbed head
    const shaft = prep(loft([
      [-.86, .014, .014], [-.35, .016, .016], [.15, .0165, .0165], [.75, .015, .015], [1.14, .013, .013],
    ], 10, 3), true, 'y');
    addMesh(shaft, M.drift, g);
    const kelpParts = [
      prep(new THREE.CylinderGeometry(.0185, .0185, .14, 10).translate(0, -.05, 0)),
      prep(new THREE.CylinderGeometry(.0175, .0175, .10, 10).translate(0, .98, 0)),
    ];
    addMesh(mergeGeometries(kelpParts), M.kelp, g);
    // Bronze trident crossbar & three barbed tines
    const sock = prep(new THREE.CylinderGeometry(.018, .015, .12, 10).translate(0, 1.14, 0));
    const butt = prep(new THREE.ConeGeometry(.015, .09, 6).rotateX(PI).translate(0, -.89, 0));
    const arch = prep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      v(-.125, 1.32, 0), v(-.112, 1.22, 0), v(-.055, 1.18, 0), v(0, 1.18, 0),
      v(.055, 1.18, 0), v(.112, 1.22, 0), v(.125, 1.32, 0),
    ]), 18, .010, 7));
    const makeTine = (ox, y0, y1, w0) => stripMesh([
      [y0, w0, .008], [lerp(y0, y1, .55), w0 * .85, .0065], [lerp(y0, y1, .72), w0 * 1.65, .006],
      [lerp(y0, y1, .84), w0 * .95, .004], [y1, .001, .001],
    ].map(([y, wx, wz]) => [[ox + wx, y, 0], [ox, y, wz], [ox - wx, y, 0], [ox, y, -wz]]));
    const center = prep(makeTine(0, 1.18, 1.62, .014));
    const leftT = prep(makeTine(-.125, 1.30, 1.54, .011));
    const rightT = prep(makeTine(.125, 1.30, 1.54, .011));
    addMesh(mergeGeometries([sock, butt, arch, center, leftT, rightT]), M.bronze, g);
    // Verdigris patina collars near the trident fork
    const patina = mergeGeometries([
      prep(new THREE.TorusGeometry(.018, .0045, 6, 12).rotateX(PI / 2).translate(0, 1.18, 0)),
      prep(new THREE.SphereGeometry(.014, 8, 6).translate(-.115, 1.24, 0)),
      prep(new THREE.SphereGeometry(.014, 8, 6).translate(.115, 1.24, 0)),
    ]);
    addMesh(patina, M.verdigris, g);
    return g;
  }

  if (id === 'hornbow') {
    // Composite Horn Bow: compact deeply recurved walnut belly + pale bone/horn tips (flexes smoothly!)
    const curve = new THREE.CatmullRomCurve3([
      v(0, -.56, -.15), v(0, -.46, -.18), v(0, -.32, -.03), v(0, -.14, .05),
      v(0, 0, .055), v(0, .14, .05), v(0, .32, -.03), v(0, .46, -.18), v(0, .56, -.15),
    ]);
    const segs = 28, limbRings = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, pt = curve.getPoint(t), tg = curve.getTangent(t);
      const mid = 1 - abs(t * 2 - 1);
      const rx = lerp(.007, .014, mid ** .75), rz = lerp(.009, .019, mid ** .75);
      const nz = v(0, -tg.z, tg.y).normalize();
      limbRings.push([
        [pt.x, pt.y + nz.y * rz, pt.z + nz.z * rz],
        [pt.x + rx, pt.y, pt.z],
        [pt.x, pt.y - nz.y * rz, pt.z - nz.z * rz],
        [pt.x - rx, pt.y, pt.z],
      ]);
    }
    g.limbs = addMesh(prep(stripMesh(limbRings), true, 'y'), M.walnut, g);
    // Bone/horn recurve siyah tips & accent plates (stored on g.veins so flexGeo bends them cleanly too!)
    const tipParts = [];
    for (const s of [-1, 1]) {
      const p0 = curve.getPoint(s < 0 ? .04 : .96), p1 = curve.getPoint(s < 0 ? .16 : .84);
      tipParts.push(prep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        v(0, s * .57, -.145), p0, p1,
      ]), 8, .0095, 6)));
    }
    g.veins = addMesh(mergeGeometries(tipParts), M.bone, g);
    const grip = prep(new THREE.CylinderGeometry(.017, .017, .13, 10).translate(0, 0, .055));
    addMesh(grip, M.leather, g);
    const sGeo = new THREE.BufferGeometry().setFromPoints([v(0, -.56, -.15), v(0, 0, -.15), v(0, .56, -.15)]);
    g.string = new THREE.Line(sGeo, M.string);
    g.add(g.string);
    return g;
  }

  if (id === 'arbalest') {
    // Heavy Arbalest: long brass-bound dark walnut tiller, wide steel prod, foot stirrup & rear windlass crank
    const stockParts = [
      prep(new THREE.BoxGeometry(.038, .048, .42).translate(0, .004, .14), true, 'z'),
      prep(new THREE.BoxGeometry(.032, .042, .20).rotateX(.16).translate(0, -.010, -.13), true, 'z'),
      prep(new THREE.BoxGeometry(.034, .068, .18).rotateX(.10).translate(0, -.028, -.29), true, 'z'),
      prep(new THREE.BoxGeometry(.011, .011, .44).translate(-.015, .033, .14), true, 'z'),
      prep(new THREE.BoxGeometry(.011, .011, .44).translate(.015, .033, .14), true, 'z'),
    ];
    addMesh(mergeGeometries(stockParts), M.darkWood, g);
    // Brass binding bands & trigger housing
    const brassParts = [
      prep(new THREE.BoxGeometry(.058, .052, .052).translate(0, .022, .31)),
      prep(new THREE.BoxGeometry(.044, .052, .028).translate(0, .006, .08)),
      prep(new THREE.BoxGeometry(.044, .052, .028).translate(0, .004, -.04)),
      prep(new THREE.CylinderGeometry(.014, .014, .030, 8).rotateZ(PI / 2).translate(0, .030, -.04)),
    ];
    addMesh(mergeGeometries(brassParts), M.brass, g);
    // Wide heavy dark-steel bow prod + front stirrup + rear crank drum
    const prodCurve = new THREE.CatmullRomCurve3([
      v(-.42, .034, .19), v(-.28, .034, .285), v(-.10, .034, .320),
      v(0, .034, .325), v(.10, .034, .320), v(.28, .034, .285), v(.42, .034, .19),
    ]);
    const prod = prep(new THREE.TubeGeometry(prodCurve, 24, .0135, 6).scale(1, .64, 1));
    const stirCurve = new THREE.CatmullRomCurve3([
      v(-.042, .015, .345), v(-.052, .012, .435), v(0, .010, .458), v(.052, .012, .435), v(.042, .015, .345),
    ]);
    const stirrup = prep(new THREE.TubeGeometry(stirCurve, 14, .006, 6));
    const crank = prep(new THREE.CylinderGeometry(.010, .010, .12, 8).rotateZ(PI / 2).translate(0, .005, -.22));
    const trig = prep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      v(0, -.018, -.05), v(0, -.046, -.08), v(0, -.052, -.165),
    ]), 8, .0048, 5));
    addMesh(mergeGeometries([prod, stirrup, crank, trig]), M.darkSteel, g);
    const sGeo = new THREE.BufferGeometry().setFromPoints([v(-.42, .036, .19), v(0, .036, -.02), v(.42, .036, .19)]);
    g.string = new THREE.Line(sGeo, M.string);
    g.add(g.string);
    g.bolt = makeBoltMesh();
    g.bolt.position.set(0, .043, .19);
    g.add(g.bolt);
    return g;
  }

  if (id === 'axe') {
    const h = prep(loft([[-.30, .014, .011], [0, .017, .013], [.34, .018, .014]], 10, 3), true, 'y');
    addMesh(h, M.ash, g);
    const blade = prep(new THREE.BoxGeometry(.12, .085, .014).translate(.045, .29, 0));
    addMesh(blade, M.steel, g);
    return g;
  }
  const club = prep(loft([[-.28, .013, .013], [0, .017, .016], [.32, .025, .023], [.36, .016, .015]], 10, 3), true, 'y');
  addMesh(club, M.ash, g);
  return g;
}

function flexGeo(geo, k) {
  if (!geo) return;
  const P = geo.attributes.position, B = geo.rest0 ??= P.array.slice();
  if (abs((geo.k0 ?? 0) - k) < .004) return;
  geo.k0 = k;
  for (let i = 0; i < P.count; i++) {
    const y = B[i * 3 + 1], q = max(0, (abs(y) - .10) / .54) ** 2 * k;
    P.setXYZ(i, B[i * 3], y - Math.sign(y) * .045 * q, B[i * 3 + 2] - .055 * q);
  }
  P.needsUpdate = true;
}

// ---- scratch math objects (zero per-frame allocations) ----
const _v0 = new V(), _v1 = new V(), _v2 = new V(), _v3 = new V(), _v4 = new V(), _v5 = new V(), _v6 = new V();
const _q0 = new Q(), _q1 = new Q(), _m0 = new M4(), _e0 = new EU(), _sph = new THREE.Sphere();

export class Weapons {
  constructor(s) {
    this.s = s;
    this.c = s.c;
    this.meshes = {};
    for (const id of WEAPON_TOOLS) {
      const m = makeWeaponMesh(id);
      m.visible = false;
      s.group.add(m);
      this.meshes[id] = m;
    }
    this.bucklerM = makeWeaponMesh('buckler');
    this.bucklerM.visible = false;
    s.group.add(this.bucklerM);
    this.bolts = [];
    this.atk = null;
    this.combo = 0;
    this.comboT = 0;
    this.reloadT = 0;
    this.recoilT = 0;
    this.aimT = 0;
    this.hitstop = 0;
    this.chargeT = 0;
    this.charging = 0;
    this._chargeHeld = false;
    this._chargeFired = false;
    this._glintDone = false;
    this.coating = null;
    this._coatFxT = 0;
    this._lavaFxT = 0;
    this.broken = [];
    this.pendingHide = [];
    this.warnT = 0;
    this.n = 0;
  }

  isMelee(id) {
    return !!MELEE_WEAPONS[id];
  }

  isBow(id = this.s.tool) {
    return isBow(id);
  }

  isBladed(id = this.s.tool) {
    return !!WEAPONS[id]?.bladed;
  }

  isTwoHand(id = this.s.tool) {
    return !!WEAPONS[id]?.twoHand;
  }

  isCrossbow(id = this.s.tool) {
    return isCrossbow(id);
  }

  canShoot() {
    const id = this.s.tool;
    return isCrossbow(id) && (this.s.items[id] || 0) > 0 && (this.s.items.bolts || 0) > 0 && this.reloadT <= 0;
  }

  bladePoint(frac = .68, out = _v0) {
    const s = this.s, id = this.atk?.id || s.tool;
    const m = this.meshes[id] || (id === 'axe' ? s.axe : id === 'shovel' ? s.shovel : id === 'stick' ? s.toss?.hold?.stick : null);
    if (m && m.visible) {
      const len = id === 'excalibur' ? 1.04 : id === 'rapier' ? .98 : id === 'longsword' ? .90 : id === 'trident' ? 1.58 : id === 'pike' ? 1.48 : id === 'scimitar' ? .82 : id === 'cutlass' ? .76 : id === 'warclub' ? .56 : id === 'machete' || id === 'kukri' ? .54 : .34;
      const y0 = id === 'pike' || id === 'trident' ? 1.05 : .10;
      return out.set(0, lerp(y0, len, frac), 0).applyMatrix4(m.matrixWorld);
    }
    this.c.rider.hand(0, out);
    out.y += .22;
    return out;
  }

  emitTipGlint(col, count = 6) {
    const c = this.c;
    if (!c.fx) return;
    for (let i = 0; i < count; i++) {
      const p = this.bladePoint(.35 + Math.random() * .62, _v0);
      c.fx.emit(p.x, p.y, p.z,
        (Math.random() - .5) * 1.4, .5 + Math.random() * 1.4, (Math.random() - .5) * 1.4,
        .013, .36, col, .95, 2.2);
    }
  }

  // ---- blade coatings ("grease") ----
  coat(kind) {
    const s = this.s, c = this.c;
    if (kind === 'venom') {
      if (!((s.items.venom || 0) > 0)) {
        c.toast?.('No snake venom left.', 2000);
        return false;
      }
      s.items.venom--;
      this.coating = { kind: 'venom', t: 75 };
      s.dirty = true;
      c.sound?.burst?.(1800, .14, .12, 'bandpass', 2.4, 900);
      c.sound?.tone?.(420, 640, .12, .08, 'sine');
      this.emitTipGlint([.55, 2.3, .35], 10);
      c.toast?.('Venom along the edge.', 2400);
      return true;
    }
    if (kind === 'fire') {
      this.coating = { kind: 'fire', t: 75 };
      s.dirty = true;
      c.sound?.burst?.(920, .24, .18, 'bandpass', 1.1, 380);
      c.sound?.crackle?.(.6);
      this.emitTipGlint([4.0, 1.8, .35], 14);
      c.toast?.('Pitch and fire along the blade.', 2400);
      return true;
    }
    return false;
  }

  // ---- charge-hold helper (0 extra buttons!) ----
  stepCharge(dt, holding, canAttack = true) {
    const id = this.s.tool;
    const ok = canAttack && this.isMelee(id) && !this.atk && !this.s.rest;
    if (!ok) {
      this.chargeT = 0;
      this.charging = 0;
      this._chargeHeld = false;
      this._chargeFired = false;
      this._glintDone = false;
      return false;
    }
    if (holding) {
      if (this._chargeFired) return false;
      this._chargeHeld = true;
      this.chargeT += dt;
      this.charging = this.chargeT >= .12 ? clamp((this.chargeT - .12) / (.72 - .12), 0, 1) : 0;
      if (this.chargeT >= .30 && !this._glintDone) {
        this._glintDone = true;
        this.emitTipGlint([3.6, 2.8, 1.1], 6);
        this.c.sound?.tone?.(1240, 1780, .09, .08, 'triangle');
      }
      if (this.chargeT >= .72) {
        this._chargeFired = true;
        this.chargeT = 0;
        this.charging = 0;
        this._glintDone = false;
        this.emitTipGlint([4.2, 3.2, 1.3], 10);
        return this.attack(id, { kind: 'heavy' });
      }
      return false;
    }
    let fired = false;
    if (this._chargeHeld && !this._chargeFired) {
      const kind = this.chargeT >= .30 ? 'heavy' : 'light';
      fired = this.attack(id, { kind });
    }
    this.chargeT = 0;
    this.charging = 0;
    this._chargeHeld = false;
    this._chargeFired = false;
    this._glintDone = false;
    return fired;
  }

  // ---- melee attack ----
  attack(id = this.s.tool, opts = {}) {
    const s = this.s, c = this.c, W = WEAPONS[id], mode = c.mode(), R = c.rider;
    if (!W || W.ranged || this.atk || s.rest || (mode !== 'walk' && mode !== 'ride')) return false;
    if (mode === 'ride') {
      const H = c.horse?.();
      if (c.combo?.() || (H && H.swim > .5)) return false;
    } else if (!opts?.onHit && s.busy > 0) {
      return false;
    }

    // Resolve attack kind automatically unless explicitly forced
    let kind = opts?.kind || 'light';
    if (!opts?.onHit) {
      if (mode === 'ride') {
        const hSpd = c.horse?.()?.speed || 0;
        kind = (W.charge && hSpd > 5.0) ? 'charge' : 'mounted';
      } else {
        const airborne = R.aloft > .10 || !!R.up || R.air === true;
        if (airborne) kind = 'jump';
        else if (kind === 'light') {
          if (s.combat?.guardCounterT > 0) kind = 'counter';
          else if (s.combat?.rollAttackT > 0) kind = 'roll';
        }
      }
    }

    // Multipliers & timings by kind
    let dmgMul = 1, poiseMul = 1, stunMul = 1, reachMul = 1, reachAdd = 0, knockMul = 1;
    let extraStam = 0, dur = W.dur, hitSec = W.hit ?? (W.dur * (W.hitAt || .45)), hitstop = 0;

    if (kind === 'heavy') {
      dmgMul = 1.75; poiseMul = 2.2; stunMul = 1.35; reachMul = 1.25; knockMul = 1.45;
      extraStam = .09; dur = W.dur * 1.22; hitSec = hitSec * 1.25; hitstop = .045;
      this.emitTipGlint([3.8, 3.0, 1.2], 8);
      c.sound?.tone?.(920, 1540, .09, .08, 'triangle');
    } else if (kind === 'jump') {
      dmgMul = 1.5; poiseMul = 2.4; stunMul = 1.4; reachMul = 1.15; knockMul = 1.4;
      extraStam = .06; dur = max(.48, W.dur * .95); hitSec = dur * .46; hitstop = .04;
      if (R.vy > -3.5) R.vy = min(R.vy, -3.5);
    } else if (kind === 'roll') {
      dmgMul = 1.25; poiseMul = 1.4; stunMul = 1.15; reachMul = 1.12;
      extraStam = .02; dur = .34; hitSec = .14;
      if (s.combat?.rollAttackT > 0) s.combat.rollAttackT = 0;
    } else if (kind === 'counter') {
      dmgMul = 1.45; poiseMul = 2.3; stunMul = 1.4; reachMul = 1.18; knockMul = 1.45;
      extraStam = .04; dur = max(.40, W.dur * .88); hitSec = dur * .42; hitstop = .05;
      if (s.combat) s.combat.guardCounterT = 0;
      c.sound?.chime?.(.16);
      c.sound?.tone?.(1560, 2240, .12, .09, 'triangle');
      this.emitTipGlint([4.0, 3.4, 1.5], 12);
    } else if (kind === 'mounted') {
      const H = c.horse?.(), hSpd = H?.speed || 0, bMul = BARDING[H?.tk?.ar]?.charge || 1;
      const spdMul = (1 + min(.55, hSpd * .05)) * bMul;
      dmgMul = spdMul; poiseMul = 1.35 * spdMul; reachAdd = .75; knockMul = 1.25 * bMul;
      dur = max(.44, W.dur * .92); hitSec = dur * .45;
    } else if (kind === 'charge') {
      const bMul = BARDING[c.horse?.()?.tk?.ar]?.charge || 1;
      dmgMul = 1.6 * bMul; poiseMul = 2.2 * bMul; stunMul = 1.5 * bMul; reachAdd = .85; knockMul = 1.7 * bMul;
      dur = .64; hitSec = .26; hitstop = .045;
    }

    let slow = 1;
    const cost = (opts?.stam ?? W.stam) + extraStam;
    if (s.vitals?.spend) {
      const ok = s.vitals.spend(cost);
      if (ok === false) {
        slow = 1.32;
        if (this.warnT <= 0) { this.warnT = 2.6; c.toast('Out of breath…', 1800); }
      }
    }

    const maxCombo = W.combo || 2;
    const step = kind === 'light' ? (this.combo % maxCombo) : 0;
    this.atk = {
      id, W, kind, step, alt: step % 2,
      t: 0, dur: dur * slow, hitAt: hitSec * slow,
      dmgMul, poiseMul, stunMul, reachMul, reachAdd, knockMul, hitstop,
      hit: false, swished: false,
      target: opts?.target || null, onHit: opts?.onHit || null,
    };
    this.combo = kind === 'light' ? ((this.combo + 1) % maxCombo) : 0;
    this.comboT = 1.25;
    this.charging = 0;
    this.chargeT = 0;
    this.n++;
    if (mode === 'walk') s.busy = max(.18, this.atk.dur * .58);
    s.dogs?.swung?.();
    s.cats?.swung?.();
    return true;
  }

  resolveMelee(atk) {
    const s = this.s, c = this.c, mode = c.mode(), ride = mode === 'ride';
    const H = ride ? c.horse?.() : null;
    const R = ride && H ? H.pos : c.rider.pos;
    const yaw = ride && H ? H.yaw : c.rider.yaw;
    const W = atk.W, id = atk.id, kind = atk.kind;
    const dmg = Math.round(W.dmg * atk.dmgMul);
    const stun = Math.round(W.stun * atk.stunMul);
    const poiseDmg = Math.round((W.poise || 18) * atk.poiseMul);
    const reach = W.reach * atk.reachMul + atk.reachAdd;
    const arc = kind === 'mounted' ? max(W.arc, 1.38) : kind === 'charge' ? .78 : W.arc;
    const aimYaw = kind === 'mounted' ? yaw - .22 : yaw;
    const coated = this.isBladed(id) && this.coating && this.coating.t > 0 ? this.coating.kind : null;
    const heavy = kind === 'heavy' || kind === 'jump' || kind === 'counter' || kind === 'charge';

    let landed = 0, hitArmored = false;

    // 1. Pirates / enemies
    const enemies = s.pirates?.all?.() || s.pirates?.list || [];
    for (const e of enemies) {
      if (!e || e.dead || e.ko || (e.state && e.state !== 'alive') || (e.hp !== undefined && e.hp <= 0)) continue;
      const p = e.pos || e.p || e.root?.position;
      if (!p) continue;
      const dx = p.x - R.x, dz = p.z - R.z, d = hypot(dx, dz);
      if (d > reach + (e.r || .38)) continue;
      const a = abs(turn(aimYaw, atan2(dx, dz)));
      const closeR = ride ? 1.35 : .78;
      if (d > closeR && a > arc) continue;
      const inv = 1 / (d || 1);
      const kw = (W.knock || (W.move === 'chop' || W.move === 'pick' || W.move === 'greatsword' ? 2.6 : 1.7)) * atk.knockMul;
      const knock = v(dx * inv * kw, heavy ? .55 : .35, dz * inv * kw);
      s.pirates?.hitByPlayer?.(e, dmg, stun, knock, {
        weapon: id, armor: W.armor, poiseDmg,
        venom: coated === 'venom', fire: coated === 'fire',
        heavy, kind,
      });
      landed++;
      const armored = (e.armor > .35 && e.armor < 1) || !!e.cuirass || !!e.armored;
      if (armored) hitArmored = true;
      const hy = (p.y ?? height(p.x, p.z)) + 1.15;
      const sparkN = (heavy || armored) ? 14 : 8;
      const baseCol = coated === 'fire' ? [4.0, 1.7, .35] : coated === 'venom' ? [.55, 2.3, .35] : W.move === 'club' ? [.72, .58, .38] : [3.2, 2.5, 1.2];
      for (let i = 0; i < sparkN; i++) {
        const bright = (armored || heavy) && i < 6;
        c.fx?.emit(p.x - dx * inv * .25, hy, p.z - dz * inv * .25,
          (Math.random() - .5) * (bright ? 3.8 : 2.4) + dx * inv * 1.5,
          .8 + Math.random() * (bright ? 2.6 : 1.8),
          (Math.random() - .5) * (bright ? 3.8 : 2.4) + dz * inv * 1.5,
          bright ? .015 : .013, bright ? .42 : .45,
          bright ? [4.2, 3.2, 1.3] : baseCol, .95, 7);
      }
    }

    // 2. Snakes
    for (const k of c.wild?.snakes || []) {
      if (k.dead) continue;
      const dx = k.p.x - R.x, dz = k.p.z - R.z, d = hypot(dx, dz);
      if (d <= reach && (d < .75 || abs(turn(aimYaw, atan2(dx, dz))) <= arc)) {
        s.killSnake?.(k);
        landed++;
      }
    }

    // 3. Wild goats (skip friendly/tame goats & kids on free swings)
    for (const g of c.animals?.().goats || []) {
      if (g.dead || g.kid || g.friend) continue;
      const dx = g.pos.x - R.x, dz = g.pos.z - R.z, d = hypot(dx, dz);
      if (d <= reach + .35 && (d < .75 || abs(turn(aimYaw, atan2(dx, dz))) <= arc)) {
        const inv = 1 / (d || 1);
        s.killGoat?.(g, v(dx * inv * 5, 1.2, dz * inv * 5));
        landed++;
      }
    }

    // 4. Small game (crabs, mice, lizards, ground birds)
    if (s.smallgame?.hit) {
      const fx = sin(aimYaw), fz = cos(aimYaw);
      const sx = R.x + fx * (reach * .55), sy = R.y + .7, sz = R.z + fz * (reach * .55);
      const vel = _v0.set(fx * 5, .5, fz * 5), tip = _v1.set(sx, sy, sz);
      const miss = (x, y, z) => {
        const dx = x - R.x, dz = z - R.z, d = hypot(dx, dz);
        if (d > reach + .25 || abs(y - R.y) > 1.8) return 99;
        return d < .65 || abs(turn(aimYaw, atan2(dx, dz))) <= arc ? .05 : 99;
      };
      if (s.smallgame.hit(miss, tip, vel)) landed++;
    }

    // Jump-slam ground dust burst even on ground contact
    if (kind === 'jump') {
      const fx = sin(yaw), fz = cos(yaw);
      const gx = R.x + fx * min(1.3, reach * .55), gz = R.z + fz * min(1.3, reach * .55);
      const gy = height(gx, gz) + .06;
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * PI * 2 + Math.random() * .3, sp = 1.1 + Math.random() * 1.9;
        c.fx?.emit(gx, gy, gz, cos(a) * sp, .5 + Math.random() * .9, sin(a) * sp, .16, .85, [.72, .66, .56], .42, .6, .35);
      }
      c.sound?.thud?.();
    }

    if (landed > 0) {
      if (heavy || hitArmored) this.hitstop = max(this.hitstop, atk.hitstop || .045);
      if (W.move === 'club') {
        c.sound?.thud?.();
        c.sound?.burst?.(520, .08, .30, 'bandpass', 1.3, 220);
      } else {
        c.sound?.burst?.(heavy ? 2400 : 2100, .09, heavy ? .34 : .28, 'bandpass', 2.0, 900);
        c.sound?.tone?.((heavy ? 1450 : 1200) + Math.random() * 350, 520, .08, heavy ? .10 : .07, 'triangle');
        c.sound?.thud?.();
      }
      if (coated === 'fire') c.sound?.crackle?.(.55);
      c.jolt?.(heavy ? .38 : W.move === 'chop' || W.move === 'pick' || W.move === 'greatsword' ? .32 : .20);
      c.rider.jolt?.(heavy ? .85 : .55);
      c.input?.rumble?.(heavy ? .68 : .45, heavy ? 120 : 85);
    }
  }

  // ---- contextual actions (pickaxe/mattock rock breaking & campfire fire coating) ----
  actions(near, R) {
    const s = this.s;
    const miner = s.tool === 'mattock' && s.items.mattock > 0 ? 'mattock' : s.tool === 'pickaxe' && s.items.pickaxe > 0 ? 'pickaxe' : s.items.mattock > 0 ? 'mattock' : s.items.pickaxe > 0 ? 'pickaxe' : null;
    if (miner) {
      for (const o of this.c.solids) {
        if (!o.rock || o.broken) continue;
        if (abs(o.x - R.x) > o.r + 2 || abs(o.z - R.z) > o.r + 2) continue;
        if (hypot(o.x - R.x, o.z - R.z) < o.r + 1.65) {
          near(o.x, o.z, o.r + 1.65, 'Break rock', () => this.mineRock(o, miner));
        }
      }
    }
    if (this.isBladed(s.tool) && (s.items[s.tool] || 0) > 0 && !(this.coating?.kind === 'fire' && this.coating.t > 15)) {
      for (const b of s.builds) {
        if (b.id !== 'fire' || !(b.fuel > 0)) continue;
        if (hypot(b.x - R.x, b.z - R.z) < 3.2) {
          near(b.x, b.z, 3.2, 'Coat blade in fire', () => this.coat('fire'), 1);
          break;
        }
      }
    }
  }

  mineRock(o, id = 'pickaxe') {
    if (!o || o.broken) return;
    const c = this.c, R = c.rider.pos, power = WEAPONS[id]?.mine || 1;
    this.attack(id, {
      stam: .14,
      target: o,
      onHit: () => {
        if (o.broken) return;
        o.mineHits = (o.mineHits || 0) + power;
        const need = o.r > 1.6 ? 4 : 3;
        const dx = R.x - o.x, dz = R.z - o.z, l = hypot(dx, dz) || 1;
        const ex = o.x + dx / l * min(o.r, .9), ez = o.z + dz / l * min(o.r, .9);
        const ey = height(ex, ez) + min(1.0, (o.hTop || .9) * .55);
        c.sound?.burst?.(1900, .07, .30, 'bandpass', 2.4, 1100);
        c.sound?.tone?.(1680 + Math.random() * 380, 920, .08, .08, 'triangle');
        c.sound?.thud?.();
        for (let i = 0; i < 10; i++) {
          const spark = i < 3;
          c.fx?.emit(ex, ey, ez,
            dx / l * (.8 + Math.random() * 1.8) + (Math.random() - .5) * 2.2,
            .8 + Math.random() * 2.1,
            dz / l * (.8 + Math.random() * 1.8) + (Math.random() - .5) * 2.2,
            spark ? .012 : .014 + Math.random() * .018,
            spark ? .32 : .72,
            spark ? [3.4, 2.5, 1.0] : [.56, .52, .47],
            1, spark ? 4.5 : 9.8);
        }
        c.jolt?.(.22);
        c.rider.jolt?.(.65);
        c.input?.rumble?.(.5, 90);
        if (o.mineHits >= need) this.breakRock(o, true);
      },
    });
  }

  breakRock(o, live = false) {
    if (!o || o.broken) return;
    o.broken = 1;
    const c = this.c, idx = c.solids.indexOf(o);
    if (idx >= 0) c.solids.splice(idx, 1);
    if (o.shade) dropShade(o.shade);

    const rad = max(.75, o.r * .65);
    wipe((x, z) => hypot(x - o.x, z - o.z) < rad);

    if (!this.hideRockMeshes(o.x, o.z, o.r)) this.pendingHide.push([o.x, o.z, o.r]);

    const bx = +o.x.toFixed(1), bz = +o.z.toFixed(1), br = +o.r.toFixed(2);
    if (!this.broken.some(q => hypot(q[0] - bx, q[1] - bz) < .4)) this.broken.push([bx, bz, br]);

    if (live) {
      const s = this.s, stones = 3 + min(3, Math.round(o.r));
      s.add('stone', stones);
      if (Math.random() < .35) s.add(Math.random() < .5 ? 'salt' : 'coal', 1);
      const y0 = height(o.x, o.z) + .25;
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * PI * 2, sp = .7 + Math.random() * 2.6, puff = i >= 14;
        c.fx?.emit(
          o.x + cos(a) * Math.random() * o.r * .6,
          y0 + Math.random() * .55,
          o.z + sin(a) * Math.random() * o.r * .6,
          cos(a) * sp, puff ? .7 + Math.random() * .6 : 1.4 + Math.random() * 2.4, sin(a) * sp,
          puff ? .22 : .018 + Math.random() * .032,
          puff ? 1.35 : .95,
          puff ? [.76, .72, .65] : [.52, .49, .45],
          puff ? .38 : 1,
          puff ? .25 : 9.8,
          puff ? .45 : 0);
      }
      c.sound?.burst?.(380, .32, .45, 'lowpass', .8, 120);
      c.sound?.burst?.(1600, .18, .26, 'bandpass', 1.4, 700);
      c.sound?.thud?.();
      c.jolt?.(.38);
      c.input?.rumble?.(.7, 160);
      s.dirty = true;
    }
  }

  hideRockMeshes(rx, rz, r) {
    let sc = this.c.scene || this.s.group;
    while (sc && !sc.isScene) sc = sc.parent;
    if (!sc) return false;
    const maxR = max(4.5, (r || 1) * 2.8);
    sc.traverse(m => {
      if (!m.visible) return;
      if (m.isInstancedMesh && !m.userData.pack) {
        if (m.count > 2000 || !m.instanceMatrix) return;
        const a = m.instanceMatrix.array;
        let changed = 0;
        for (let i = 0; i < m.count; i++) {
          const k = i * 16;
          if (!a[k] && !a[k + 1] && !a[k + 2]) continue;
          _v0.set(a[k + 12], a[k + 13], a[k + 14]).applyMatrix4(m.matrixWorld);
          if (hypot(_v0.x - rx, _v0.z - rz) < .5) {
            a.fill(0, k, k + 12);
            changed++;
          }
        }
        if (changed) m.instanceMatrix.needsUpdate = true;
      } else if (m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && !m.userData.live && !m.userData.pack) {
        const g = m.geometry;
        if (!g) return;
        if (!g.boundingSphere) g.computeBoundingSphere();
        _sph.copy(g.boundingSphere).applyMatrix4(m.matrixWorld);
        if (_sph.radius > .18 && _sph.radius < maxR && hypot(_sph.center.x - rx, _sph.center.z - rz) < .5) {
          m.visible = false;
        }
      }
    });
    return true;
  }

  // ---- crossbow shooting & flying bolts ----
  shootBolt() {
    const s = this.s, c = this.c, id = s.tool, W = WEAPONS[id];
    if (!isCrossbow(id) || !(s.items[id] > 0)) return false;
    if (this.reloadT > 0) return false;
    if (!(s.items.bolts > 0)) {
      if (this.warnT <= 0) { this.warnT = 2.4; c.toast('Out of crossbow bolts.', 2000); }
      return false;
    }
    const F = s.barred?.();
    if (F) {
      c.toast(F.name ? `Never. That is ${F.name}.` : F.kid ? 'Not a little one.' : F.friend ? 'Not this one. We are friends.' : 'Never at a horse.', 2200);
      return false;
    }

    s.items.bolts--;
    s.dirty = true;

    const cam = c.camera, cb = this.meshes[id];
    const from = new V();
    if (cb?.visible) {
      cb.updateMatrixWorld(true);
      from.set(0, .042, id === 'arbalest' ? .31 : .26).applyMatrix4(cb.matrixWorld);
    } else {
      c.rider.hand(0, from);
      from.y += .06;
    }

    const dir = _v0.set(0, 0, -1).applyQuaternion(cam.quaternion);
    const sp = W.speed, grav = W.grav;
    const aim = cam.position.clone().addScaledVector(dir, 48);

    const P = s.pirates?.under?.(cam, dir, .07) || null;
    const M = !P ? s.under?.(sp) : null;
    const T = P || M;
    if (T && T.p) {
      aim.copy(T.p);
      const dist = from.distanceTo(aim);
      if (T.v) aim.addScaledVector(T.v, dist / sp);
      else if (T.g && T.g.v) aim.addScaledVector(_v1.set(sin(T.g.yaw), 0, cos(T.g.yaw)), T.g.v * dist / sp);
    }

    const d = aim.sub(from), flyT = max(.04, d.length() / sp);
    const vel = d.divideScalar(flyT);
    vel.y += .5 * grav * (flyT + (s.fr || 0));

    const m = makeBoltMesh();
    m.position.copy(from);
    const nd = vel.clone().normalize();
    m.quaternion.setFromUnitVectors(Z, nd);
    s.group.add(m);

    let tr = null;
    if (s.streakGeo && s.streakM) {
      tr = new THREE.Mesh(s.streakGeo(), s.streakM.clone());
      tr.frustumCulled = false;
      tr.renderOrder = 4;
      s.group.add(tr);
    }

    this.bolts.push({
      m, v: vel, d: nd, t: 0, stuck: 0, grav,
      dmg: W.dmg, stun: W.stun, armor: W.armor,
      tr, len: 0, tp: null,
    });

    this.reloadT = W.reload;
    this.recoilT = .24;
    s.recoil = 1;
    c.sound?.tone?.(360, 140, .09, .18, 'square');
    c.sound?.burst?.(2800, .10, .24, 'bandpass', 1.8, 1100);
    c.sound?.twang?.();
    c.jolt?.(.18);
    c.input?.rumble?.(.4, 75);
    return true;
  }

  flyBolts(dt) {
    if (!this.bolts.length) return;
    const s = this.s, c = this.c, me = c.me(), cam = c.camera.position;
    const drop = (i, b, keepMesh = false) => {
      if (!keepMesh) s.group.remove(b.m);
      if (b.tr) { s.group.remove(b.tr); b.tr.material.dispose(); b.tr = null; }
      this.bolts.splice(i, 1);
    };
    const stick = (b, tip, dir) => {
      b.stuck = 95;
      b.d.copy(dir);
      b.tp = tip.clone();
      b.m.position.copy(tip).addScaledVector(dir, -.20);
      b.m.quaternion.setFromUnitVectors(Z, dir);
      b.m.scale.setScalar(1);
      c.sound?.tick?.();
    };

    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i], p = b.m.position;
      b.t += dt;

      if (b.tr) {
        const T = b.tr, far = p.distanceTo(cam), over = b.stuck > 0;
        b.len = over ? b.len - dt * 30 : min(b.len + b.v.length() * dt, 7.5);
        if (over && b.len <= .1) { s.group.remove(T); T.material.dispose(); b.tr = null; }
        else {
          const dd = _v0.copy(over ? b.d : b.v).normalize(), at = over && b.tp ? b.tp : p;
          const side = _v1.copy(cam).sub(at).cross(dd).normalize(), up = _v2.copy(dd).cross(side);
          T.quaternion.setFromRotationMatrix(_m0.makeBasis(side, up, dd));
          T.position.copy(at).addScaledVector(dd, -.22);
          T.scale.set(max(.012, far * .0048), 1, max(.05, b.len));
          T.material.opacity = .85 * min(1, b.t * 10);
        }
      }

      if (b.stuck > 0) {
        b.stuck -= dt;
        const near = hypot(p.x - me.x, p.z - me.z);
        if (near < 1.5 && b.t > .5 && abs(p.y - me.y) < 3) {
          s.add('bolts', 1);
          c.sound?.rustle?.();
          drop(i, b);
          continue;
        }
        if (b.stuck <= 0) drop(i, b);
        continue;
      }

      const prev = _v3.copy(p);
      b.v.y -= b.grav * dt;
      p.addScaledVector(b.v, dt);
      const d = _v4.copy(b.v).normalize();
      const tip = _v5.copy(p).addScaledVector(d, .24);
      b.m.quaternion.setFromUnitVectors(Z, d);
      b.m.scale.setScalar(clamp(p.distanceTo(cam) * .085, 1, 2.0));
      const seg = _v6.copy(p).sub(prev), L2 = seg.lengthSq() || 1e-6;

      const way = _v0.copy(tip).sub(prev), W2 = way.lengthSq() || 1e-6;
      const miss = (x, y, z) => {
        const k = clamp(((x - prev.x) * way.x + (y - prev.y) * way.y + (z - prev.z) * way.z) / W2, 0, 1);
        return hypot(prev.x + way.x * k - x, prev.y + way.y * k - y, prev.z + way.z * k - z);
      };

      // 1. Pirates
      if (s.pirates?.hitArrow) {
        const hitP = s.pirates.hitArrow(miss, prev, tip, b.v, false, b.dmg || true);
        if (hitP) {
          s.imp?.stir?.(hitP, 1);
          drop(i, b, false);
          continue;
        }
      }

      // 2. Goats
      let hit = false;
      for (const g of c.animals?.().goats || []) {
        if (g.dead || g.kid || abs(g.pos.x - p.x) > 4 || abs(g.pos.z - p.z) > 4) continue;
        _v0.copy(g.pos).setY(g.pos.y + .55);
        const k = clamp(_v1.copy(_v0).sub(prev).dot(seg) / L2, 0, 1);
        if (_v1.copy(prev).addScaledVector(seg, k).distanceTo(_v0) < .55) {
          hit = true;
          p.copy(_v1);
          drop(i, b, true);
          s.killGoat?.(g, b.v, b.m);
          s.imp?.stir?.(p, 1);
          break;
        }
      }
      if (hit) continue;

      // 3. Oxen
      for (const o of s.plains?.oxen || []) {
        const S = o.root.scale.x;
        if (o.dead || o.kid || abs(o.pos.x - p.x) > 5 || abs(o.pos.z - p.z) > 5) continue;
        for (const f of [-.22, .02, .24]) {
          _v0.set(o.pos.x + sin(o.yaw) * f * S, o.pos.y + .52 * S, o.pos.z + cos(o.yaw) * f * S);
          const k = clamp(_v1.copy(_v0).sub(prev).dot(seg) / L2, 0, 1);
          if (_v1.copy(prev).addScaledVector(seg, k).distanceTo(_v0) < .20 * S) {
            hit = true;
            p.copy(_v1);
            drop(i, b, true);
            s.imp?.stir?.(p, 1);
            s.plains.hit(o, b);
            break;
          }
        }
        if (hit) break;
      }
      if (hit) continue;

      // 4. Small game / snakes / crabs / hens
      const sn = (c.wild?.snakes || []).find(k => {
        if (k.dead || abs(k.p.x - p.x) > 3 || abs(k.p.z - p.z) > 3) return false;
        const y = height(k.p.x, k.p.z);
        return k.coil > .5 ? miss(k.p.x, y + .10, k.p.z) < .34 : [-.45, -.15, .15, .45].some(l => miss(k.p.x + sin(k.yaw) * l * k.s, y + .04, k.p.z + cos(k.yaw) * l * k.s) < .20);
      });
      if (sn) {
        s.killSnake?.(sn);
        d.y = min(d.y, -.5); d.normalize();
        stick(b, _v1.set(sn.p.x, c.surface(sn.p.x, sn.p.z).h - .03, sn.p.z), d);
        continue;
      }
      const cr = s.odds?.crab?.(miss, p);
      if (cr) {
        c.fx?.sand?.(cr.x, height(cr.x, cr.z), cr.z, { x: 0, z: 0 }, 4);
        d.y = min(d.y, -.5); d.normalize();
        stick(b, _v1.set(cr.x, height(cr.x, cr.z) - .03, cr.z), d);
        continue;
      }
      const hn = s.hens?.hit?.(miss, p, b.v);
      if (hn) {
        s.imp?.stir?.(p, 1);
        d.y = min(d.y, -.5); d.normalize();
        stick(b, _v1.set(p.x, height(p.x, p.z) - .03, p.z), d);
        continue;
      }
      const sg = s.smallgame?.hit?.(miss, p, b.v);
      if (sg) {
        s.imp?.stir?.(sg, 1);
        d.y = min(d.y, -.5); d.normalize();
        stick(b, _v1.set(sg.x, height(sg.x, sg.z) - .03, sg.z), d);
        continue;
      }

      // 5. Water & ground
      const surf = c.surface(tip.x, tip.z);
      if (surf.water > surf.h && tip.y < surf.water) {
        c.fx?.burst?.(tip.x, surf.water, tip.z, 5);
        s.imp?.stir?.(tip, .7);
        drop(i, b);
        continue;
      }
      if (tip.y < surf.h + .02) {
        s.imp?.stir?.(tip, .75);
        c.fx?.burst?.(tip.x, surf.h + .03, tip.z, 4, true);
        d.y = min(d.y, -.55); d.normalize();
        stick(b, _v1.set(tip.x, surf.h - .03, tip.z), d);
        continue;
      }

      // 6. Solids (rocks, trees, posts)
      let hitSolid = false;
      for (const o of c.solids) {
        if (!o.r || o.broken || o.tree?.cut || o.fell?.cut) continue;
        if (abs(o.x - tip.x) > o.r + 3 || abs(o.z - tip.z) > o.r + 3) continue;
        const gy = height(o.x, o.z), topY = o.top ?? (gy + (o.h ?? (o.tree || o.fell ? 9 : 1.6)));
        if (tip.y > topY || tip.y < gy - .3) continue;
        const k = clamp(((o.x - prev.x) * way.x + (o.z - prev.z) * way.z) / (way.x * way.x + way.z * way.z + 1e-6), 0, 1);
        const cx = prev.x + way.x * k, cz = prev.z + way.z * k;
        if (hypot(cx - o.x, cz - o.z) < o.r + .04) {
          hitSolid = true;
          const cy = prev.y + way.y * k;
          if (o.rock) {
            c.sound?.burst?.(2200, .06, .22, 'bandpass', 2.2, 1200);
            for (let q = 0; q < 5; q++) c.fx?.emit(cx, cy, cz, (Math.random() - .5) * 2, .8 + Math.random() * 1.4, (Math.random() - .5) * 2, .012, .35, [3.2, 2.4, 1.0], 1, 5);
            drop(i, b);
          } else {
            stick(b, _v1.set(cx, cy, cz), d);
          }
          break;
        }
      }
      if (hitSolid) continue;

      // 7. Props / crates / targets via impact helper
      if (s.imp?.close?.(prev, tip)) {
        const h = s.imp.between(prev, tip);
        if (h) {
          s.imp.mark?.(h, 1);
          s.imp.stir?.(h.p, .9);
          if (h.kind === 'stone') {
            c.sound?.burst?.(2200, .06, .20, 'bandpass', 2.2, 1200);
            drop(i, b);
          } else {
            stick(b, h.p, d);
            s.imp.knock?.(h.p);
          }
          continue;
        }
      }

      if (b.t > 4.5) drop(i, b);
    }
  }

  // ---- per-frame update ----
  update(dt, t) {
    const s = this.s, c = this.c;
    if (this.pendingHide.length) {
      const next = [];
      for (const q of this.pendingHide) if (!this.hideRockMeshes(q[0], q[1], q[2])) next.push(q);
      this.pendingHide = next;
    }
    if (this.warnT > 0) this.warnT = max(0, this.warnT - dt);
    if (this.recoilT > 0) this.recoilT = max(0, this.recoilT - dt);
    if (this.hitstop > 0) this.hitstop = max(0, this.hitstop - dt);
    if (this.comboT > 0) {
      this.comboT -= dt;
      if (this.comboT <= 0) this.combo = 0;
    }

    // Blade coating timer & ambient glints along active bladed weapon
    if (this.coating) {
      this.coating.t -= dt;
      if (this.coating.t <= 0) {
        this.coating = null;
        s.dirty = true;
      } else if (!s.rest && this.isBladed(this.atk?.id || s.tool) && (s.items[this.atk?.id || s.tool] || 0) > 0 && (c.mode() === 'walk' || this.atk)) {
        this._coatFxT -= dt;
        if (this._coatFxT <= 0) {
          this._coatFxT = this.coating.kind === 'fire' ? .11 : .16;
          const p = this.bladePoint(.25 + Math.random() * .72, _v0);
          const isFire = this.coating.kind === 'fire';
          c.fx?.emit(p.x, p.y, p.z,
            (Math.random() - .5) * .35, isFire ? .75 + Math.random() * .7 : -.25 + Math.random() * .3, (Math.random() - .5) * .35,
            isFire ? .011 : .009, isFire ? .55 : .48,
            isFire ? [4.0, 1.7, .35] : [.45, 2.2, .32], .9, isFire ? -.35 : 1.6);
        }
      }
    }

    // Lava bow ambient ember sparks when held / aiming
    if (!s.rest && s.tool === 'lavabow' && (s.items.lavabow || 0) > 0 && this.meshes.lavabow?.visible) {
      this._lavaFxT -= dt;
      if (this._lavaFxT <= 0) {
        this._lavaFxT = s.aiming ? .08 : .22;
        const lb = this.meshes.lavabow;
        const tipY = Math.random() < .5 ? .54 : -.54;
        _v0.set(0, tipY, -.13).applyMatrix4(lb.matrixWorld);
        c.fx?.emit(_v0.x, _v0.y, _v0.z,
          (Math.random() - .5) * .35, .6 + Math.random() * .65, (Math.random() - .5) * .35,
          .010, .55, [4.0, 1.7, .35], .95, -.3);
        if (s.aiming && s.nock?.visible) {
          _v1.set(0, 0, .42).applyMatrix4(s.nock.matrixWorld);
          c.fx?.emit(_v1.x, _v1.y, _v1.z,
            (Math.random() - .5) * .3, .7 + Math.random() * .5, (Math.random() - .5) * .3,
            .012, .45, [4.2, 2.0, .4], 1, -.4);
        }
      }
    }

    // Crossbow reload timer with ratchet clicks
    if (this.reloadT > 0) {
      const was = this.reloadT;
      this.reloadT = max(0, this.reloadT - dt);
      if (isCrossbow(s.tool)) {
        const rel = WEAPONS[s.tool]?.reload || 1.15;
        if ((was > rel * .66 && this.reloadT <= rel * .66) || (was > rel * .33 && this.reloadT <= rel * .33)) {
          c.sound?.burst?.(1700, .035, .10, 'bandpass', 3.0, 900);
        }
        if (this.reloadT === 0 && was > 0) {
          c.sound?.tone?.(980, 1420, .045, .07, 'triangle');
        }
      }
    }

    this.aimT = (s.aiming && isCrossbow(s.tool)) ? this.aimT + dt : 0;

    // Active melee swing
    const atk = this.atk;
    if (atk) {
      atk.t += dt * (this.hitstop > 0 ? .12 : 1);
      const R = c.rider, walk = c.mode() === 'walk';
      if (walk && !atk.hit) {
        const tgt = atk.target || (s.combat?.locked?.state === 'alive' ? s.combat.locked : null);
        if (tgt) {
          const tx = tgt.x ?? tgt.pos?.x, tz = tgt.z ?? tgt.pos?.z;
          if (tx !== undefined && tz !== undefined) {
            R.yaw += turn(R.yaw, atan2(tx - R.pos.x, tz - R.pos.z)) * min(1, dt * 13);
          }
        }
        if (atk.kind === 'roll' && c.depth?.() < .55) {
          R.pos.x += sin(R.yaw) * 2.4 * dt;
          R.pos.z += cos(R.yaw) * 2.4 * dt;
        }
        if (atk.kind === 'jump' && R.aloft > .04) {
          R.vy = min(R.vy, -4.6);
        }
      }
      if (!atk.swished && atk.t >= atk.hitAt * .42) {
        atk.swished = true;
        const m = atk.W.move;
        if (m === 'greatsword' || atk.kind === 'heavy') c.sound?.burst?.(880, .24, .17, 'bandpass', 1.1, 1800);
        else if (m === 'slash') c.sound?.burst?.(1350, .18, .12, 'bandpass', 1.4, 2800);
        else if (m === 'thrust' || atk.kind === 'charge') c.sound?.burst?.(1050, .16, .12, 'bandpass', 1.5, 2100);
        else c.sound?.swish?.();
      }
      if (!atk.hit && atk.t >= atk.hitAt) {
        atk.hit = true;
        if (atk.onHit) atk.onHit();
        else this.resolveMelee(atk);
      }
      if (atk.t >= atk.dur) this.atk = null;
    }

    this.flyBolts(dt);
    void t;
  }

  // ---- rider hand poses ----
  pose(R, torch) {
    const s = this.s, c = this.c, mode = c.mode(), walk = mode === 'walk', ride = mode === 'ride';
    if (s.rest || (!walk && !ride)) return;
    const T = s.tool, atk = this.atk;

    // 1. Active melee swing animation (on foot OR mounted!)
    if (atk) {
      const W = atk.W, mv = W.move, kind = atk.kind;
      const u = clamp(atk.t / atk.dur, 0, 1), h = atk.hitAt / atk.dur;
      R.calm = 1;
      R.settle = .14;
      R.act += '|wp_' + kind + '_' + mv + '_' + atk.step + '_' + this.n;
      R.frown = sin(min(1, u / (h + .15)) * PI) * .80;
      R.smile = -.25;

      // 1a. Mounted Pike Charge (couched forward thrust well outboard of horse's right shoulder & neck)
      if (ride && kind === 'charge') {
        const out = u < h ? ss(0, h, u) : 1 - ss(h + .12, 1, u) * .7;
        R.torso.rotation.x += .16 * out;
        R.torso.rotation.y += lerp(-.20, -.12, out);
        R.head.rotation.y += .14;
        const px = lerp(-.38, -.42, out), py = lerp(.14, .18, out), pz = lerp(.08, .36, out);
        const D = _v0.set(-.15, -.02, .99).normalize();
        const E = _v1.set(.15, -.95, -.05).normalize();
        R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.86, -.70, -.52));
        return;
      }

      // 1b. Torrent-style Mounted Melee (wide right-side sweep clear of horse's neck!)
      if (ride && kind === 'mounted') {
        const wEnd = h * .48, sEnd = min(.95, h + .18);
        const wind = ss(0, wEnd, u) * (1 - ss(wEnd, h, u));
        const sw = u < wEnd ? 0 : u < sEnd ? ss(wEnd, sEnd, u) : 1 - ss(sEnd, 1, u) * .55;
        R.torso.rotation.y += lerp(-.36 * wind, .22, sw);
        R.torso.rotation.z -= .10 * sin(sw * PI);
        R.torso.rotation.x += .14 * sin(sw * PI);
        R.head.rotation.y -= lerp(-.18 * wind, .14, sw);
        const px = lerp(-.38, -.32, sw) - sin(sw * PI) * .12;
        const py = lerp(.34, .08, sw) + sin(sw * PI) * .06;
        const pz = lerp(-.04, .38, sw) + sin(sw * PI) * .14;
        const D = _v0.set(lerp(-.76, -.28, sw), lerp(.65, -.36, sw), lerp(-.20, .88, sw)).normalize();
        const E = _v1.set(-.45, -.45, .78).normalize();
        R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.88, -.60, -.48));
        return;
      }

      if (!walk) return;

      // 1c. Jump-Slam (dramatic downward overhead cleave)
      if (kind === 'jump') {
        const wEnd = h * .45;
        const wind = ss(0, wEnd, u);
        const sw = u < wEnd ? 0 : u < h ? ((u - wEnd) / (h - wEnd)) ** 1.5 : 1 - ss(h + .14, 1, u) * .4;
        R.torso.rotation.set(lerp(-.22 * wind, .44, sw), lerp(-.16 * wind, .18, sw), 0);
        R.head.rotation.set(lerp(.12 * wind, -.18, sw), 0, 0);
        const px = lerp(-.14, -.04, sw), py = lerp(.58, .06, sw) + sin(min(1, sw) * PI) * .10, pz = lerp(.12, .48, sw);
        const D = _v0.set(lerp(-.10, .06, sw), lerp(.68, -.48, sw), lerp(-.72, .88, sw)).normalize();
        const E = _v1.set(0, -D.z, D.y).normalize();
        R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.78, -.68, -.55));
        if (W.twoHand && !torch) R.join(1, _v4.set(0, -.18, 0), rot(UP, -.12, _q0), 'axe', _v5.set(.74, -.55, .60));
        return;
      }

      // 1d. Roll-Counter (snappy crouched forward lunge)
      if (kind === 'roll') {
        const out = u < h ? ss(0, h, u) : 1 - ss(h + .08, 1, u);
        R.crouch(.14 * (1 - out * .6), .18 * (1 - out * .5), 0);
        R.torso.rotation.set(.18 * out, -.24 * (1 - out) + .34 * out, 0);
        R.head.rotation.y += .18 * (1 - out) - .20 * out;
        const px = lerp(-.20, -.06, out), py = lerp(.10, .22, out), pz = lerp(.22, .50, out);
        const D = _v0.set(lerp(-.12, .05, out), lerp(-.05, .08, out), 1).normalize();
        const E = _v1.set(.18, -.82, .15).normalize();
        R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.78, -.75, -.45));
        if (W.twoHand && !torch) R.join(1, _v4.set(0, -.18, 0), rot(UP, -.12, _q0), 'axe', _v5.set(.74, -.55, .60));
        return;
      }

      // 1e. Guard Counter (crisp bright riposte)
      if (kind === 'counter') {
        const wEnd = h * .40, sEnd = min(.95, h + .16);
        const sw = u < wEnd ? 0 : u < sEnd ? ss(wEnd, sEnd, u) : 1 - ss(sEnd, 1, u) * .5;
        R.hips.position.z += .09 * sin(sw * PI);
        R.torso.rotation.set(.16 * sin(sw * PI), lerp(-.44, .56, sw), 0);
        R.head.rotation.y -= lerp(-.24, .30, sw);
        const px = W.twoHand ? lerp(-.20, .22, sw) : lerp(-.34, .24, sw);
        const py = lerp(.32, .14, sw) + sin(sw * PI) * .08;
        const pz = (W.twoHand ? lerp(.28, .34, sw) : lerp(.06, .34, sw)) + sin(sw * PI) * .22;
        const D = _v0.set(lerp(-.48, .76, sw), lerp(.58, -.22, sw), lerp(-.20, .94, sin(sw * PI) * .85 + .15)).normalize();
        const E = _v1.set(.25, -.45, .86).normalize();
        R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.82, -.62, -.45));
        if (W.twoHand && !torch) R.join(1, _v4.set(0, -.18, 0), rot(UP, -.14, _q0), 'axe', _v5.set(.74, -.55, .62));
        else if (!torch) R.hold(1, _v4.set(.26, .20, .14), palm(1, _v5.set(-.5, -.1, .8), _v6.set(-.2, .85, .4)), 'fist', _v0.set(.85, -.65, -.45));
        return;
      }

      // 1f. Two-Handed Greatsword (Excalibur) — wide cleave + overhead slam
      if (mv === 'greatsword') {
        const heavyK = kind === 'heavy' ? 1.18 : 1;
        if (atk.step === 0) {
          // Wide sweeping two-hand horizontal/diagonal cleave (hilt kept cleanly forward of chest)
          const wEnd = h * .54, sEnd = min(.96, h + .18);
          const wind = ss(0, wEnd, u) * (1 - ss(wEnd, h, u));
          const sw = u < wEnd ? 0 : u < sEnd ? ss(wEnd, sEnd, u) : 1 - ss(sEnd, 1, u) * .5;
          R.crouch(.03 + .07 * sin(sw * PI), .08 * sin(sw * PI), 0);
          R.torso.rotation.y += lerp(-.50 * wind * heavyK, .54, sw);
          R.torso.rotation.x += .16 * sin(sw * PI);
          R.head.rotation.y -= lerp(-.26 * wind, .30, sw);
          const px = lerp(-.20, .24, sw), py = lerp(.28, .14, sw) + sin(sw * PI) * .06, pz = lerp(.30, .34, sw) + sin(sw * PI) * .18;
          const D = _v0.set(lerp(-.56, .82, sw), lerp(.50, -.16, sw), lerp(-.16, .92, sin(sw * PI) * .85 + .15)).normalize();
          const E = _v1.set(lerp(.20, .42, sw), lerp(-.35, -.55, sw), .86).normalize();
          R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.80, -.64, -.35));
          if (!torch) R.join(1, _v4.set(0, -.18, 0), rot(UP, -.12, _q0), 'axe', _v5.set(.74, -.55, .64));
        } else {
          // Overhead greatsword slam
          const wEnd = h * .56, hit = h;
          const wind = ss(0, wEnd, u);
          const sw = u < wEnd ? 0 : u < hit ? ((u - wEnd) / (hit - wEnd)) ** 1.65 : 1 - ss(hit + .12, 1, u) * .45;
          const shock = u > hit ? exp(-(u - hit) * 14) * sin((u - hit) * 42) * .020 : 0;
          R.crouch(.04 + sw * .15, sw * .24, 0);
          R.torso.rotation.set(lerp(-.20 * wind, .40, sw) - shock * 2, lerp(-.20 * wind, .16, sw), 0);
          R.head.rotation.set(lerp(.12 * wind, -.14, sw), lerp(.14 * wind, -.08, sw), 0);
          const px = lerp(-.10, -.02, sw), py = lerp(.56, .10, sw) + sin(min(1, sw) * PI) * .12 + shock, pz = lerp(.16, .46, sw) + sin(min(1, sw) * PI) * .12;
          const D = _v0.set(lerp(-.08, .04, sw), lerp(.64, -.38, sw), lerp(-.76, .92, sw)).normalize();
          const E = _v1.set(0, -D.z, D.y).normalize();
          R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.76, -.70, -.50));
          if (!torch) R.join(1, _v4.set(0, -.18, 0), rot(UP, -.14, _q0), 'axe', _v5.set(.74, -.55, .62));
        }
        return;
      }

      // 1g. Slash weapons (cutlass, machete, longsword 3-hit combo!)
      if (mv === 'slash') {
        if (atk.step === 2) {
          // 3rd hit of longsword combo: crisp forward knight's thrust!
          const wEnd = h * .48, lEnd = min(.95, h + .14);
          const back = ss(0, wEnd, u) * (1 - ss(wEnd, h, u));
          const out = u < wEnd ? 0 : u < lEnd ? ss(wEnd, lEnd, u) : 1 - ss(lEnd, 1, u);
          R.hips.position.z += .10 * out - .04 * back;
          R.torso.rotation.set(.16 * out, -.36 * back + .40 * out, 0);
          R.head.rotation.y += .22 * back - .24 * out;
          const px = lerp(-.26, -.05, out), py = lerp(.12, .22, out), pz = lerp(.04 - .10 * back, .48, out);
          const D = _v0.set(.05 * (1 - out), .05, 1).normalize();
          const E = _v1.set(.20, -.88, .12).normalize();
          R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.80, -.75, -.50));
          if (!torch) R.hold(1, _v4.set(.26, .18, .16), palm(1, _v5.set(-.5, -.2, .7), _v6.set(-.2, .8, .5)), 'fist', _v0.set(.8, -.7, -.3));
          return;
        }
        const wEnd = h * .52, sEnd = min(.95, h + .16);
        const wind = ss(0, wEnd, u) * (1 - ss(wEnd, h, u));
        const sw = u < wEnd ? 0 : u < sEnd ? ss(wEnd, sEnd, u) : 1 - ss(sEnd, 1, u) * .55;
        const heavyK = kind === 'heavy' ? 1.2 : 1;
        if (!atk.alt) {
          R.torso.rotation.y += lerp(-.46 * wind * heavyK, .54, sw);
          R.torso.rotation.x += .14 * sin(sw * PI) * heavyK;
          R.head.rotation.y -= lerp(-.24 * wind, .32, sw);
          const px = lerp(-.36, .28, sw), py = lerp(.36, .08, sw) + sin(sw * PI) * .06, pz = lerp(.04, .28, sw) + sin(sw * PI) * .28;
          const D = _v0.set(lerp(-.55, .82, sw), lerp(.72, -.28, sw), lerp(-.28, .92, sin(sw * PI) * .8 + .2)).normalize();
          const E = _v1.set(lerp(.25, .45, sw), lerp(-.35, -.65, sw), .85).normalize();
          R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.8, -.65, -.45));
        } else {
          R.torso.rotation.y += lerp(.44 * wind, -.50, sw);
          R.torso.rotation.x += .12 * sin(sw * PI);
          R.head.rotation.y -= lerp(.22 * wind, -.28, sw);
          const px = lerp(.24, -.38, sw), py = lerp(.22, .20, sw) + sin(sw * PI) * .05, pz = lerp(.28, .18, sw) + sin(sw * PI) * .26;
          const D = _v0.set(lerp(.75, -.88, sw), lerp(.22, .05, sw), lerp(.35, .92, sin(sw * PI) * .85 + .15)).normalize();
          const E = _v1.set(lerp(-.6, -.8, sw), -.2, .55).normalize();
          R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.85, -.55, -.4));
        }
        if (!torch) R.hold(1, _v4.set(.24, .18, .22), palm(1, _v5.set(-.5, -.2, .7), _v6.set(-.2, .8, .5)), 'fist', _v0.set(.8, -.7, -.3));
        return;
      }

      if (mv === 'thrust') {
        const wEnd = h * .55, lEnd = min(.95, h + .14);
        const back = ss(0, wEnd, u) * (1 - ss(wEnd, h, u));
        const out = u < wEnd ? 0 : u < lEnd ? ss(wEnd, lEnd, u) : 1 - ss(lEnd, 1, u);
        R.hips.position.z += .11 * out - .04 * back;
        R.torso.rotation.set(.18 * out - .04 * back, -.36 * back + .32 * out, 0);
        R.head.rotation.y += .26 * back - .24 * out;
        const px = lerp(-.24, -.12, out), py = lerp(.04, .18, out), pz = lerp(-.12 * back + .04, .44, out);
        const D = _v0.set(.04 * (1 - out), .06, 1).normalize();
        R.hold(0, _v1.set(px, py, pz), frame(D, _v2.set(.15, -.85, .1)), 'axe', _v3.set(-.75, -.8, -.5));
        if (!torch) R.join(1, _v4.set(0, .42, 0), rot(UP, -.15, _q0), 'axe', _v5.set(.7, -.85, -.2));
        return;
      }

      if (mv === 'club') {
        const wEnd = h * .52, sEnd = min(.95, h + .15);
        const back = ss(0, wEnd, u) * (1 - ss(wEnd, h, u));
        const sw = u < wEnd ? 0 : u < sEnd ? ss(wEnd, sEnd, u) : 1 - ss(sEnd, 1, u) * .6;
        R.torso.rotation.set(-.08 * back + .18 * sw, -.34 * back + .38 * sw, 0);
        R.head.rotation.y += .20 * back - .22 * sw;
        const px = lerp(-.26, .10, sw), py = lerp(.48, .10, sw) + sin(sw * PI) * .06, pz = lerp(-.06, .46, sw);
        const D = _v0.set(lerp(-.22, .26, sw), lerp(.75, -.42, sw), lerp(-.62, .88, sw)).normalize();
        const E = _v1.set(.1, -D.z, D.y).normalize();
        R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.8, -.6, -.5));
        if (!torch) R.hold(1, _v4.set(.22, .16, .22), palm(1, _v5.set(-.5, -.2, .7), _v6.set(-.2, .8, .5)), 'fist', _v0.set(.8, -.7, -.3));
        return;
      }

      // 'pick' or 'chop': weighty two-hand overhead cleave
      const wEnd = h * .58, hit = h;
      const wind = ss(0, wEnd, u);
      const sw = u < wEnd ? 0 : u < hit ? ((u - wEnd) / (hit - wEnd)) ** 1.65 : 1 - ss(hit + .12, 1, u) * .45;
      const shock = u > hit ? exp(-(u - hit) * 14) * sin((u - hit) * 42) * .022 : 0;
      R.crouch(.03 + sw * .14, sw * .24, 0);
      R.torso.rotation.set(lerp(-.18 * wind, .38, sw) - shock * 2, lerp(-.22 * wind, .16, sw), 0);
      R.head.rotation.set(lerp(.12 * wind, -.12, sw), lerp(.16 * wind, -.10, sw), 0);
      const px = lerp(-.14, -.04, sw), py = lerp(.56, .08, sw) + sin(min(1, sw) * PI) * .12 + shock, pz = lerp(-.04, .48, sw) + sin(min(1, sw) * PI) * .14;
      const D = _v0.set(lerp(-.08, .02, sw), lerp(.58, -.36, sw), lerp(-.82, .93, sw)).normalize();
      const E = _v1.set(0, -D.z, D.y).normalize();
      R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.75, -.7, -.6));
      if (!torch) R.join(1, _v4.set(0, -.20, 0), rot(UP, -.18, _q0), 'axe', _v5.set(.75, -.85, -.1));
      return;
    }

    // 2. Heavy Attack Charge Windup Anticipation Pose
    if (this.charging > .02 && this.isMelee(T) && (s.items[T] || 0) > 0) {
      const k = ss(0, 1, this.charging), W = WEAPONS[T];
      R.calm = 1; R.settle = .18; R.act += '|wp_chg_' + T;
      R.frown = .45 * k; R.smile = -.15 * k;
      if (walk) R.crouch(.04 * k, .06 * k, 0);
      R.torso.rotation.y -= .42 * k;
      R.torso.rotation.x -= .08 * k;
      R.head.rotation.y += .28 * k;
      const px = W.twoHand ? lerp(-.18, -.20, k) : lerp(-.24, -.34, k);
      const py = lerp(.14, .34, k);
      const pz = W.twoHand ? lerp(.28, .28, k) : lerp(.22, .02, k);
      const D = _v0.set(lerp(-.12, -.50, k), lerp(.74, .76, k), lerp(.65, -.28, k)).normalize();
      const E = _v1.set(.2, -.35, .9).normalize();
      R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.82, -.62, -.50));
      if (W.twoHand && !torch && walk) {
        const off = W.move === 'thrust' ? .40 : -.18;
        R.join(1, _v4.set(0, off, 0), rot(UP, -.12, _q0), 'axe', _v5.set(.74, -.55, .62));
      }
      return;
    }

    // 3. Crossbow / Arbalest aiming or reloading
    if (isCrossbow(T) && (s.items[T] || 0) > 0) {
      if (s.aiming) {
        const base = R.root.rotation.y;
        const T_ = clamp(turn(base, c.camYaw()), walk ? -1.45 : -1.05, walk ? 1.55 : 1.48);
        const el = clamp(Math.asin(clamp(c.camera.getWorldDirection(_v0).y, -1, 1)) + .04, -.72, 1.05);
        const kick = this.recoilT > 0 ? sin((this.recoilT / .24) * PI) * .045 : 0;
        R.calm = 1; R.settle = .22; R.act += '|cb_aim';
        const hy = walk ? clamp(T_ * .45 - .12, -.62, .62) : clamp(T_ * .18, -.22, .28);
        R.hips.rotation.y += hy;
        const ty = clamp(T_ - hy - .26, -.90, .90), headY = clamp(T_ - hy - ty, -1.0, 1.0);
        R.torso.rotation.set(clamp(-.02 - el * .14, -.42, .45), ty, clamp(el * -.06, -.22, .22));
        R.head.rotation.set(clamp(-min(el, .85) * .55 + .06, -.65, .55), headY, .06);
        R.root.updateMatrixWorld(true);
        const aimD = _v1.set(sin(T_) * cos(el), sin(el), cos(T_) * cos(el));
        const right = _v2.set(-cos(T_), 0, sin(T_));
        const up = _v3.crossVectors(aimD, right).normalize().multiplyScalar(-1);
        if (up.y < 0) up.negate();
        const sh = R.tor(_v4.set(-.10, .34, -.02), _v4);
        const grip = _v5.copy(sh).addScaledVector(up, .05 + kick * .5).addScaledVector(aimD, .24 - kick);
        const fore = _v6.copy(grip).addScaledVector(aimD, .28).addScaledVector(up, -.01);
        R.hold(0, grip, frame(up, aimD), 'axe', _v0.set(-.65, -.85, -.35), true);
        if (!torch) R.hold(1, fore, palm(1, up, aimD), 'loose', _v0.set(.55, -.9, -.25), true);
        return;
      }
      if (walk && this.reloadT > 0) {
        const u = 1 - clamp(this.reloadT / (WEAPONS[T]?.reload || 1.15), 0, 1);
        const pull = ss(.12, .72, u) * (1 - ss(.82, 1, u) * .3);
        R.calm = 1; R.settle = .24; R.act += '|cb_rel';
        R.torso.rotation.x += .14;
        R.head.rotation.x += .26;
        if (!torch) R.hold(1, _v0.set(.12, .08, .32), palm(1, _v1.set(.2, .95, -.2), _v2.set(-.6, .1, .8)), 'loose', _v3.set(.7, -.8, -.3));
        R.hold(0, _v0.set(lerp(-.06, -.16, pull), .12, lerp(.34, .14, pull)), frame(_v1.set(.1, .9, .3), _v2.set(-.3, -.3, .9)), 'pinch', _v3.set(-.8, -.7, -.4));
        return;
      }
    }

    // 4. Buckler guard pose (if blocking and combat.js hasn't already posed left hand)
    const blocking = !!(s.combat?.blocking || s.combat?.blockK > .08);
    if (blocking && walk && (s.items.buckler || 0) > 0 && !torch && !R.cmd[1]?.q) {
      R.hold(1, _v0.set(.12, .24, .34), palm(1, _v1.set(-.25, -.15, -.95), _v2.set(-.90, .25, .20)), 'fist', _v3.set(.80, -.55, -.25));
      R.act += '|wp_buckler';
    }

    // 5. Idle walking hold (when not stowed / busy)
    const busy = !walk || c.depth() > 1.05 || s.hands?.stow || s.swing > 0 || s.hens?.held || s.fish?.on || s.petting || s.aiming || c.combo();
    if (busy || !WEAPON_TOOLS.includes(T) || !(s.items[T] > 0)) return;
    const bob = cos(R.phase * 12.566) * min(1, R.speed / 2) * .010;
    R.act += '|wp_idle_' + T;

    if (T === 'cutlass' || T === 'scimitar' || T === 'machete' || T === 'kukri') {
      R.hold(0, _v0.set(-.235, .04 + bob, .205), frame(_v1.set(-.10, .74, .66), _v2.set(.06, -.66, .74)), 'axe', _v3.set(-.6, -.75, -.75));
    } else if (T === 'longsword' || T === 'rapier') {
      R.hold(0, _v0.set(-.24, .06 + bob, .22), frame(_v1.set(-.08, .78, .62), _v2.set(.06, -.62, .78)), 'axe', _v3.set(-.62, -.75, -.72));
    } else if (T === 'excalibur') {
      R.hold(0, _v0.set(-.18, .15 + bob, .30), frame(_v1.set(-.14, .86, .48), _v2.set(.08, -.48, .86)), 'axe', _v3.set(-.68, -.74, -.50));
      if (!torch) R.join(1, _v4.set(0, -.18, 0), rot(UP, -.10, _q0), 'axe', _v5.set(.74, -.55, .60));
    } else if (T === 'pike' || T === 'trident') {
      R.hold(0, _v0.set(-.255, .17 + bob, .215), frame(_v1.set(-.08, .96, .24), _v2.set(.08, -.24, .96)), 'axe', _v3.set(-.65, -.75, -.65));
    } else if (T === 'pickaxe' || T === 'mattock' || T === 'boardaxe' || T === 'warclub') {
      R.hold(0, _v0.set(-.235, .08 + bob, .195), frame(_v1.set(-.12, .65, .75), _v2.set(.08, -.75, .65)), 'axe', _v3.set(-.65, -.8, -.65));
    } else if (isCrossbow(T)) {
      R.hold(0, _v0.set(-.16, .10 + bob, .24), frame(_v1.set(.12, .96, .22), _v2.set(.45, -.15, .88)), 'axe', _v3.set(-.75, -.8, -.45));
      if (!torch) R.hold(1, _v0.set(.14, .12 + bob, .34), palm(1, _v1.set(-.1, 1, -.1), _v2.set(.35, .1, .92)), 'loose', _v3.set(.75, -.85, -.35));
    } else if (WEAPONS[T]?.bow && !torch) {
      R.load[1] = 1;
      R.shape[1] = 'bow';
    }
  }

  // ---- stowed & held mesh synchronization ----
  syncStowed(dt = 0) {
    const s = this.s, c = this.c, R = c.rider, rest = !!s.rest, walk = c.mode() === 'walk';
    const cape = !!s.ward?.w?.over?.startsWith?.('cape');
    const light = !!s.ward?.dry || cape || s.eyesOn, hid = s.ward?.bare || {};
    const atk = this.atk, T = atk?.id || s.tool;
    const busy = !walk || c.depth() > 1.05 || s.hands?.stow || s.swing > 0 || s.hens?.held || s.fish?.on || s.petting || c.combo();
    const specBow = !!WEAPONS[T]?.bow;
    const bowAim = !rest && (s.aiming || (s.hands?.loose || 0) > 0) && specBow && (s.items[T] || 0) > 0;
    const active = !rest && (!!atk || (s.aiming && isCrossbow(T)) || bowAim || (!busy && WEAPON_TOOLS.includes(T) && (s.items[T] > 0)));

    const stowAt = (m, G, px, py, pz, rx, ry, rz) => {
      m.position.set(px, py, pz);
      G.localToWorld(m.position);
      m.quaternion.copy(G.getWorldQuaternion(_q0)).multiply(_q1.setFromEuler(_e0.set(rx, ry, rz)));
      m.updateMatrixWorld(true);
    };

    for (const id of WEAPON_TOOLS) {
      const m = this.meshes[id];
      const own = (s.items[id] || 0) > 0;
      const isSpBow = !!WEAPONS[id]?.bow, isCb = isCrossbow(id);
      const inHand = active && T === id && !(isSpBow && s.torchUp && !bowAim);
      const eq = s.ward?.w?.weapon === id || s.ward?.w?.ranged === id || s.tool === id;
      const stowed = !rest && !inHand && own && eq && !light && !hid[id];
      m.visible = inHand || stowed;
      if (!m.visible) continue;

      if (inHand) {
        if (id === 'pickaxe' || id === 'mattock' || id === 'boardaxe') {
          R.wear(0, m, atk ? -.02 : .06, -PI / 2);
        } else if (id === 'warclub') {
          R.wear(0, m, -.04, 0);
        } else if (id === 'cutlass' || id === 'scimitar' || id === 'machete' || id === 'kukri' || id === 'longsword' || id === 'rapier') {
          R.wear(0, m, 0, 0);
        } else if (id === 'excalibur') {
          R.wear(0, m, .02, 0);
        } else if (id === 'pike' || id === 'trident') {
          R.wear(0, m, atk ? -.28 : -.12, 0);
        } else if (isSpBow) {
          const halfH = id === 'hornbow' ? .56 : .64, strZ = id === 'hornbow' ? -.15 : -.17;
          R.wear(1, m);
          m.position.addScaledVector(_v0.set(0, 0, 1).applyQuaternion(m.quaternion), -.032);
          m.updateMatrixWorld(true);
          const aimOn = !!s.aiming && s.tool === id;
          const aimT = s.hands?.aimT || 0;
          const w = aimOn ? ss(.13, .25, aimT) : 0;
          const dr = w * (s.hands?.dr || 0);
          flexGeo(m.limbs?.geometry, dr);
          flexGeo(m.veins?.geometry, dr);
          if (m.string) {
            const S = m.string.geometry.attributes.position;
            const h = R.hand(0, _v0), l = m.worldToLocal(_v1.copy(h));
            const hum = (s.hands?.loose || 0) > 0 ? sin((s.hands?.twang || 0) * 170) * .014 * exp(-(s.hands?.twang || 0) * 12) : 0;
            const z = strZ - .055 * dr;
            S.setXYZ(0, 0, -halfH + .045 * dr, z);
            S.setXYZ(2, 0, halfH - .045 * dr, z);
            S.setXYZ(1, lerp(hum, l.x, w), lerp(0, l.y, w), lerp(strZ, min(l.z, strZ + .03), w));
            S.needsUpdate = true;
          }
          if (aimOn && aimT > .09 && s.nock) {
            const rest_ = m.localToWorld(_v2.set(-.012, .058, .042));
            const h = R.hand(0, _v0);
            const d = _v3.copy(rest_).sub(h).normalize();
            s.nock.visible = true;
            s.nock.quaternion.setFromUnitVectors(Z, d);
            s.nock.position.copy(h).addScaledVector(d, .40);
            s.nock.updateMatrixWorld(true);
          }
        } else if (isCb) {
          R.gripAt(0, _v0, _q0);
          if (s.aiming) {
            c.camera.getWorldDirection(_v1);
            const up = _v2.set(0, 1, 0), side = _v3.crossVectors(up, _v1).normalize();
            up.crossVectors(_v1, side).normalize();
            m.quaternion.setFromRotationMatrix(_m0.makeBasis(side, up, _v1));
            m.position.copy(_v0).addScaledVector(_v1, .06).addScaledVector(up, .01);
          } else if (this.reloadT > 0) {
            R.hand(1, _v1);
            const yaw = R.root.rotation.y;
            const dir = _v2.set(sin(yaw + .55), -.22, cos(yaw + .55)).normalize();
            const up = _v3.set(0, 1, 0), side = _v4.crossVectors(up, dir).normalize();
            up.crossVectors(dir, side).normalize();
            m.quaternion.setFromRotationMatrix(_m0.makeBasis(side, up, dir));
            m.position.copy(_v1).addScaledVector(dir, -.06).addScaledVector(up, .02);
          } else {
            R.hand(1, _v1);
            const dir = _v2.copy(_v1).sub(_v0);
            if (dir.lengthSq() > .02) dir.normalize();
            else dir.set(0, 0, 1).applyQuaternion(_q0);
            const up = _v3.set(0, 1, 0), side = _v4.crossVectors(up, dir).normalize();
            up.crossVectors(dir, side).normalize();
            m.quaternion.setFromRotationMatrix(_m0.makeBasis(side, up, dir));
            m.position.copy(_v0).addScaledVector(dir, .08);
          }
          m.updateMatrixWorld(true);
        }
      } else {
        // Stowed cleanly on hip or back
        if (id === 'cutlass' || id === 'scimitar' || id === 'machete' || id === 'kukri') {
          stowAt(m, R.belt, .19, -.02, -.02, -2.05, .15, .18);
        } else if (id === 'longsword' || id === 'rapier') {
          stowAt(m, R.belt, .20, -.04, -.04, -2.18, .14, .16);
        } else if (id === 'excalibur') {
          stowAt(m, R.chest, .04, .04, -.215, .06, .08, -.52);
        } else if (id === 'pickaxe' || id === 'mattock' || id === 'boardaxe' || id === 'warclub') {
          stowAt(m, R.belt, -.08, .02, -.185, .06, 0, -1.28);
        } else if (id === 'pike' || id === 'trident') {
          stowAt(m, R.chest, .04, .06, -.205, .06, 0, -.58);
        } else if (isCb) {
          stowAt(m, R.chest, .0, .06, -.215, 1.55, .12, .52);
        } else if (isSpBow) {
          const halfH = id === 'hornbow' ? .56 : .64, strZ = id === 'hornbow' ? -.15 : -.17;
          flexGeo(m.limbs?.geometry, 0);
          flexGeo(m.veins?.geometry, 0);
          if (m.string) {
            const S = m.string.geometry.attributes.position;
            S.setXYZ(0, 0, -halfH, strZ); S.setXYZ(1, 0, 0, strZ); S.setXYZ(2, 0, halfH, strZ);
            S.needsUpdate = true;
          }
          m.position.set(.03, .075, -.172);
          R.chest.localToWorld(m.position);
          m.quaternion.copy(R.chest.getWorldQuaternion(_q0)).multiply(_q1.setFromEuler(_e0.set(0, 0, .66))).multiply(rot(UP, -1.45, _q0));
          m.updateMatrixWorld(true);
        }
      }

      if (isCb) {
        const loaded = (s.items.bolts || 0) > 0 && this.reloadT <= .12;
        if (m.bolt) m.bolt.visible = loaded;
        if (m.string) {
          const S = m.string.geometry.attributes.position;
          const rel = WEAPONS[id]?.reload || 1.15;
          const pull = loaded ? 1 : (this.reloadT > 0 ? 1 - clamp(this.reloadT / rel, 0, 1) : 0);
          const midZ = lerp(id === 'arbalest' ? .18 : .15, -.02, ss(0, 1, pull));
          S.setXYZ(1, 0, id === 'arbalest' ? .036 : .034, midZ);
          S.needsUpdate = true;
        }
      }
    }

    // Driftwood buckler: mounted cleanly on left forearm when blocking or holding 1H melee, else stowed on back
    const hasBuckler = (s.items.buckler || 0) > 0;
    const blocking = !!(s.combat?.blocking || s.combat?.blockK > .08);
    const oneHandMelee = this.isMelee(T) && !this.isTwoHand(T) && (s.items[T] || 0) > 0;
    const bucklerOnArm = !rest && hasBuckler && !s.torchUp && (blocking || (walk && !busy && oneHandMelee && (s.combat?.inCombat?.() || !!atk || this.charging > 0 || s.tool === T)));
    const bucklerStowed = !rest && hasBuckler && !bucklerOnArm && !light && !hid.buckler;
    const bm = this.bucklerM;
    bm.visible = bucklerOnArm || bucklerStowed;
    if (bm.visible) {
      if (bucklerOnArm && R.J?.LeftForeArm?.b && R.J?.LeftHand?.b) {
        R.J.LeftForeArm.b.getWorldPosition(_v1);
        R.J.LeftHand.b.getWorldPosition(_v2);
        const up = _v4.copy(_v2).sub(_v1).normalize(); // elbow -> wrist
        // Face iron boss forward toward enemies when blocking, or cleanly outward-left when walking
        const out = (blocking ? _v5.set(.26, .08, .96) : _v5.set(.92, -.12, .36)).applyQuaternion(R.root.quaternion).normalize();
        if (abs(out.dot(up)) > .92) _v4.set(0, 1, 0).applyQuaternion(R.root.quaternion);
        out.addScaledVector(up, -out.dot(up)).normalize();
        const side = _v6.crossVectors(up, out).normalize();
        bm.quaternion.setFromRotationMatrix(_m0.makeBasis(side, up, out));
        bm.position.lerpVectors(_v1, _v2, blocking ? .66 : .54).addScaledVector(out, .058);
        bm.updateMatrixWorld(true);
      } else if (bucklerOnArm) {
        R.wear(1, bm, 0, 0);
      } else {
        stowAt(bm, R.chest, -.02, .10, -.218, .06, PI, 0);
      }
    }

    // If attacking with survival's own axe, spade, or stick, ensure its mesh follows right hand
    if (atk && !rest) {
      if (atk.id === 'axe' && s.axe) {
        s.axe.visible = true;
        R.wear(0, s.axe, .02, -PI / 2);
      } else if (atk.id === 'shovel' && s.shovel) {
        s.shovel.visible = true;
        R.wear(0, s.shovel, .08, PI / 2);
      } else if (atk.id === 'stick' && s.toss?.hold?.stick) {
        const st = s.toss.hold.stick;
        st.visible = true;
        R.gripAt(0, st.position, st.quaternion);
        st.position.addScaledVector(_v0.set(0, 1, 0).applyQuaternion(st.quaternion), .12);
        st.quaternion.multiply(rot(X, -PI / 2, _q0));
        st.updateMatrixWorld(true);
      }
    }
    void dt;
  }

  hang(dt) {
    this.syncStowed(dt);
  }

  // ---- save / load ----
  data() {
    const out = { broken: this.broken.slice(0, 200) };
    if (this.coating && this.coating.t > 0) {
      out.coating = { kind: this.coating.kind, t: +this.coating.t.toFixed(1) };
    }
    return out;
  }

  load(d) {
    this.coating = null;
    if (!d || typeof d !== 'object') return;
    if (d.coating && (d.coating.kind === 'venom' || d.coating.kind === 'fire') && Number.isFinite(+d.coating.t) && +d.coating.t > 0) {
      this.coating = { kind: d.coating.kind, t: clamp(+d.coating.t, 0, 120) };
    }
    if (!Array.isArray(d.broken)) return;
    for (const q of d.broken.slice(0, 200)) {
      if (!Array.isArray(q) || q.length < 2 || !Number.isFinite(+q[0]) || !Number.isFinite(+q[1])) continue;
      const x = +q[0], z = +q[1], r = Number.isFinite(+q[2]) ? +q[2] : 1;
      const hit = this.c.solids.find(o => o.rock && !o.broken && hypot(o.x - x, o.z - z) < .65);
      this.breakRock(hit || { x, z, r, rock: 1 }, false);
    }
  }
}
