// Player & pirate weapons, melee combat combos, crossbow bolts, and pickaxe rock breaking.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { loft, frame, palm } from './rider.js';
import { height } from './island.js';
import { wipe } from './landpack.js';
import { dropShade } from './shade.js';
import { oldWood } from './matter.js';

const V = THREE.Vector3, Q = THREE.Quaternion, M4 = THREE.Matrix4, EU = THREE.Euler;
const { clamp, lerp } = THREE.MathUtils, { sin, cos, atan2, hypot, abs, exp, min, max, PI } = Math;
const v = (x = 0, y = 0, z = 0) => new V(x, y, z);
const UP = v(0, 1, 0), X = v(1, 0, 0), Z = v(0, 0, 1);
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const turn = (a, b) => atan2(sin(b - a), cos(b - a));
const rot = (ax, a, q = new Q()) => q.setFromAxisAngle(ax, a);

export const WEAPONS = {
  stick: { name: 'Wooden stick', dmg: 14, stun: 44, dur: .54, hit: .24, reach: 1.70, arc: 1.05, stam: .07, move: 'club', armor: .7 },
  shovel: { name: 'Spade', dmg: 28, stun: 34, dur: .68, hit: .30, reach: 1.95, arc: 1.15, stam: .13, move: 'club', armor: .85, knock: 2.6 },
  machete: { name: 'Machete', dmg: 26, stun: 12, dur: .48, hit: .20, reach: 1.80, arc: 1.25, stam: .09, move: 'slash', armor: .9, chop: 1 },
  cutlass: { name: 'Cutlass', dmg: 36, stun: 16, dur: .58, hit: .25, reach: 2.00, arc: 1.25, stam: .11, move: 'slash', armor: 1.05 },
  axe: { name: 'Axe', dmg: 52, stun: 24, dur: .84, hit: .38, reach: 1.88, arc: 1.05, stam: .18, move: 'chop', armor: 1.35 },
  pickaxe: { name: 'Pickaxe', dmg: 44, stun: 30, dur: .80, hit: .36, reach: 1.82, arc: .95, stam: .17, move: 'pick', armor: 1.50, mine: 1 },
  pike: { name: 'Boarding pike', dmg: 38, stun: 18, dur: .72, hit: .30, reach: 2.95, arc: .60, stam: .14, move: 'thrust', armor: 1.15, knock: 3.4 },
  crossbow: { name: 'Crossbow', ranged: 1, dmg: 68, stun: 20, speed: 46, grav: 3.2, reload: 1.15, armor: 1.40 },
};

export const WEAPON_ITEMS = {
  pickaxe: ['Pickaxe', '<path d="M5 21 15 9M14.2 8.2C10.5 5 6.5 4.2 3.5 5.5c2.4 1.6 5.2 3 7.6 5.3M15.8 9.8c2.3 2.4 3.7 5.2 5.2 7.7 1.3-3 .5-7-2.7-10.7M12.8 7l4.2 4.2"/>'],
  cutlass: ['Cutlass', '<path d="M5 19.5 8.5 16M7 14.5l2.5 2.5M6.2 20.8c2.6.8 5.2-.8 5.2-3.5M9.5 15c3.8-3 7.5-7 10.5-11.8-1 4.8-4.5 9.6-9 13.3"/>'],
  machete: ['Machete', '<path d="M4.5 19.5 8 16M7.2 15.2l1.8 1.8M8.8 15.4 18 4.2c1.4 1 2.2 2.6 1.8 4.4-.6 2.8-4.2 6.8-8.8 9.4l-2.2-2.6z"/>'],
  pike: ['Boarding pike', '<path d="M3.5 20.5 15.5 8.5M14.5 7.5l2 2M15.5 8.5 21 3l-2.2 6.8-3.3-1.3zM12.5 11.5c.8 1.5.5 2.8-.6 3.8"/>'],
  crossbow: ['Crossbow', '<path d="M4.5 19.5 18 6M7.5 4.5c4.2 1 8.5 5.3 9.5 9.5M7.5 4.5 11.5 12.5 17 14M16 4l4 4M10 14l1.5 3.5"/>'],
  bolts: ['Crossbow bolts', '<path d="M5 19 15.5 8.5M19.5 4.5 17.5 9.8 14.2 6.5zM6.5 17.5H3.5M6.5 17.5v3M9.5 14.5H6.5M9.5 14.5v3"/>'],
  bandage: ['Bandages', '<rect x="5" y="7" width="14" height="10" rx="4.5"/><path d="M9.5 7v10M14.5 7v10M12 10v4M10 12h4"/>'],
  gold: ['Gold coins', '<circle cx="9.5" cy="14" r="5.5"/><path d="M13 9.5a5.5 5.5 0 1 1 3 8.8M9.5 11.5v5M7.8 14h3.4"/>'],
};

export const WEAPON_RECIPES = [
  { id: 'bandage', name: 'Bandages', g: 'Camp', n: 2, need: { cloth: 1 }, note: 'Stops bleeding and mends wounds' },
  { id: 'bandage2', name: 'Leaf bandages', out: 'bandage', g: 'Camp', n: 1, need: { fronds: 2, fur: 1 }, note: 'Rough, but it binds a wound' },
  { id: 'pickaxe', g: 'Tools', n: 1, need: { wood: 2, stone: 3 }, once: 1, note: 'Breaks boulders into stones and clears obstacles' },
  { id: 'machete', g: 'Tools', n: 1, need: { wood: 1, stone: 2, hide: 1 }, once: 1, tool: 'axe', note: 'Fast, light blade for close fights and brush' },
  { id: 'cutlass', g: 'Tools', n: 1, need: { wood: 1, stone: 3, hide: 1 }, once: 1, tool: 'axe', note: 'Balanced curved saber. Pirates carry these' },
  { id: 'pike', g: 'Tools', n: 1, need: { wood: 3, stone: 2 }, once: 1, tool: 'axe', note: 'Long reach thrust that keeps foes at bay' },
  { id: 'crossbow', g: 'Tools', n: 1, need: { boards: 2, wood: 1, hair: 4, stone: 2 }, once: 1, tool: 'axe', note: 'Flat, hard-hitting bolts. Slow to wind' },
  { id: 'bolts', g: 'Tools', n: 6, need: { wood: 1, stone: 1 }, when: s => s.items.crossbow > 0 || s.items.bolts > 0, note: 'Heavy iron-tipped crossbow bolts' },
];

export const WEAPON_TOOLS = ['cutlass', 'machete', 'pike', 'pickaxe', 'crossbow'];

// ---- shared materials & geometry helpers ----
let MATS = null;
function mats() {
  if (MATS) return MATS;
  MATS = {
    ash: oldWood('#c7a474', .86),
    walnut: oldWood('#6b472c', .82),
    iron: new THREE.MeshStandardMaterial({ color: '#45484d', metalness: .82, roughness: .42, side: THREE.DoubleSide }),
    steel: new THREE.MeshStandardMaterial({ color: '#c0c8cf', metalness: .88, roughness: .24, side: THREE.DoubleSide }),
    brass: new THREE.MeshStandardMaterial({ color: '#c69a43', metalness: .82, roughness: .32, side: THREE.DoubleSide }),
    leather: new THREE.MeshStandardMaterial({ color: '#4a2c1b', roughness: .85 }),
    cloth: new THREE.MeshStandardMaterial({ color: '#9c261f', roughness: .92, side: THREE.DoubleSide }),
    bolt: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, metalness: .25, side: THREE.DoubleSide }),
    string: new THREE.LineBasicMaterial({ color: '#e6dcc8' }),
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
  // slices: array of rings with identical vertex count k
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
    // curved double-point forged iron pick head (-0.20..+0.22 across X at y = 0.32)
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
    // slightly curved steel saber blade (y = .08..+.78, gentle curve in +Z)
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
    // broad flat-spined tropical blade widening near tip (y = .06..+.56)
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
    // forged leaf-shaped iron spearhead (+1.15..+1.52)
    const leaf = [
      [1.15, .009, .009], [1.20, .019, .007], [1.27, .036, .008],
      [1.36, .029, .006], [1.45, .014, .0035], [1.52, .001, .001],
    ].map(([y, wx, wz]) => [[wx, y, 0], [0, y, wz], [-wx, y, 0], [0, y, -wz]]);
    addMesh(mergeGeometries([butt, sock, langL, langR, prep(stripMesh(leaf))]), M.iron, g);
    // red cloth wrap & tassel below socket
    const wrap = prep(new THREE.CylinderGeometry(.0185, .0185, .042, 10).translate(0, 1.045, 0));
    const tassel = prep(new THREE.ConeGeometry(.024, .085, 8, 1, true).translate(0, .985, 0));
    addMesh(mergeGeometries([wrap, tassel]), M.cloth, g);
    return g;
  }

  if (id === 'crossbow') {
    // carved wooden stock along +Z (-.34..+.30)
    const stockParts = [
      prep(new THREE.BoxGeometry(.034, .044, .34).translate(0, .004, .11), true, 'z'),
      prep(new THREE.BoxGeometry(.028, .038, .18).rotateX(.18).translate(0, -.010, -.12), true, 'z'),
      prep(new THREE.BoxGeometry(.030, .062, .16).rotateX(.12).translate(0, -.028, -.26), true, 'z'),
      prep(new THREE.BoxGeometry(.010, .010, .36).translate(-.013, .031, .11), true, 'z'),
      prep(new THREE.BoxGeometry(.010, .010, .36).translate(.013, .031, .11), true, 'z'),
    ];
    addMesh(mergeGeometries(stockParts), M.walnut, g);
    // steel prod bow wings across X (-.34..+.34 at z = .26) + stirrup + trigger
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
    // taut bowstring
    const sGeo = new THREE.BufferGeometry().setFromPoints([v(-.34, .034, .16), v(0, .034, -.02), v(.34, .034, .16)]);
    g.string = new THREE.Line(sGeo, M.string);
    g.add(g.string);
    // loaded bolt child mesh
    g.bolt = makeBoltMesh();
    g.bolt.position.set(0, .041, .16);
    g.add(g.bolt);
    return g;
  }

  // fallback for stick / axe if requested by pirates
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
    this.bolts = [];
    this.atk = null;
    this.combo = 0;
    this.comboT = 0;
    this.reloadT = 0;
    this.recoilT = 0;
    this.aimT = 0;
    this.broken = [];
    this.pendingHide = [];
    this.warnT = 0;
    this.n = 0;
  }

  isMelee(id) {
    return id === 'stick' || id === 'shovel' || id === 'axe' || id === 'pickaxe' || id === 'cutlass' || id === 'machete' || id === 'pike';
  }

  isCrossbow(id) {
    return id === 'crossbow';
  }

  canShoot() {
    return this.s.tool === 'crossbow' && (this.s.items.crossbow || 0) > 0 && (this.s.items.bolts || 0) > 0 && this.reloadT <= 0;
  }

  // ---- melee attack ----
  attack(id = this.s.tool, opts = null) {
    const s = this.s, c = this.c, W = WEAPONS[id];
    if (!W || W.ranged || this.atk || s.rest || c.mode() !== 'walk') return false;
    if (!opts && s.busy > 0) return false;
    let slow = 1;
    const cost = opts?.stam ?? W.stam;
    if (s.vitals?.spend) {
      const ok = s.vitals.spend(cost);
      if (ok === false) {
        slow = 1.32;
        if (this.warnT <= 0) { this.warnT = 2.6; c.toast('Out of breath…', 1800); }
      }
    }
    const alt = (W.move === 'slash') ? (this.combo % 2) : 0;
    this.atk = {
      id, W, t: 0, dur: W.dur * slow, hitAt: W.hit * slow,
      hit: false, swished: false, alt,
      target: opts?.target || null, onHit: opts?.onHit || null,
    };
    this.combo = (this.combo + 1) % 2;
    this.comboT = 1.1;
    this.n++;
    s.busy = max(.22, this.atk.dur * .65);
    s.dogs?.swung?.();
    s.cats?.swung?.();
    return true;
  }

  resolveMelee(atk) {
    const s = this.s, c = this.c, R = c.rider.pos, yaw = c.rider.yaw, W = atk.W, id = atk.id;
    let landed = 0;

    // 1. Pirates / enemies
    const enemies = s.pirates?.all?.() || s.pirates?.list || [];
    for (const e of enemies) {
      if (!e || e.dead || e.ko || (e.state && e.state !== 'alive') || (e.hp !== undefined && e.hp <= 0)) continue;
      const p = e.pos || e.p || e.root?.position;
      if (!p) continue;
      const dx = p.x - R.x, dz = p.z - R.z, d = hypot(dx, dz);
      if (d > W.reach + (e.r || .38)) continue;
      const a = abs(turn(yaw, atan2(dx, dz)));
      if (d > .72 && a > W.arc) continue;
      const inv = 1 / (d || 1), kw = W.knock || (W.move === 'chop' || W.move === 'pick' ? 2.4 : 1.7);
      const knock = v(dx * inv * kw, .35, dz * inv * kw);
      s.pirates?.hitByPlayer?.(e, W.dmg, W.stun, knock, { weapon: id, armor: W.armor });
      landed++;
      // sparks / dust on hit
      const hy = (p.y ?? height(p.x, p.z)) + 1.15;
      for (let i = 0; i < 8; i++) {
        c.fx?.emit(p.x - dx * inv * .25, hy, p.z - dz * inv * .25,
          (Math.random() - .5) * 2.4 + dx * inv * 1.4, .8 + Math.random() * 1.8, (Math.random() - .5) * 2.4 + dz * inv * 1.4,
          .014, .45, W.move === 'club' ? [.72, .58, .38] : [2.8, 2.2, 1.1], .95, 7);
      }
    }

    // 2. Snakes
    for (const k of c.wild?.snakes || []) {
      if (k.dead) continue;
      const dx = k.p.x - R.x, dz = k.p.z - R.z, d = hypot(dx, dz);
      if (d <= W.reach && (d < .65 || abs(turn(yaw, atan2(dx, dz))) <= W.arc)) {
        s.killSnake?.(k);
        landed++;
      }
    }

    // 3. Wild goats (skip friendly/tame goats & kids on free swings)
    for (const g of c.animals?.().goats || []) {
      if (g.dead || g.kid || g.friend) continue;
      const dx = g.pos.x - R.x, dz = g.pos.z - R.z, d = hypot(dx, dz);
      if (d <= W.reach + .35 && (d < .7 || abs(turn(yaw, atan2(dx, dz))) <= W.arc)) {
        const inv = 1 / (d || 1);
        s.killGoat?.(g, v(dx * inv * 5, 1.2, dz * inv * 5));
        landed++;
      }
    }

    // 4. Small game (crabs, mice, lizards, ground birds)
    if (s.smallgame?.hit) {
      const fx = sin(yaw), fz = cos(yaw);
      const sx = R.x + fx * (W.reach * .55), sy = R.y + .7, sz = R.z + fz * (W.reach * .55);
      const vel = _v0.set(fx * 5, .5, fz * 5), tip = _v1.set(sx, sy, sz);
      const miss = (x, y, z) => {
        const dx = x - R.x, dz = z - R.z, d = hypot(dx, dz);
        if (d > W.reach + .25 || abs(y - R.y) > 1.8) return 99;
        return d < .65 || abs(turn(yaw, atan2(dx, dz))) <= W.arc ? .05 : 99;
      };
      if (s.smallgame.hit(miss, tip, vel)) landed++;
    }

    if (landed > 0) {
      if (W.move === 'club') {
        c.sound?.thud?.();
        c.sound?.burst?.(520, .08, .30, 'bandpass', 1.3, 220);
      } else {
        c.sound?.burst?.(2100, .08, .28, 'bandpass', 2.0, 900);
        c.sound?.tone?.(1200 + Math.random() * 350, 520, .07, .07, 'triangle');
        c.sound?.thud?.();
      }
      c.jolt?.(W.move === 'chop' || W.move === 'pick' ? .32 : .20);
      c.rider.jolt?.(.55);
      c.input?.rumble?.(.45, 85);
    }
  }

  // ---- pickaxe rock breaking ----
  actions(near, R) {
    const s = this.s;
    if (!(s.items.pickaxe > 0)) return;
    for (const o of this.c.solids) {
      if (!o.rock || o.broken) continue;
      if (abs(o.x - R.x) > o.r + 2 || abs(o.z - R.z) > o.r + 2) continue;
      if (hypot(o.x - R.x, o.z - R.z) < o.r + 1.65) {
        near(o.x, o.z, o.r + 1.65, 'Break rock', () => this.mineRock(o));
      }
    }
  }

  mineRock(o) {
    if (!o || o.broken) return;
    const c = this.c, R = c.rider.pos;
    this.attack('pickaxe', {
      stam: .14,
      target: o,
      onHit: () => {
        if (o.broken) return;
        o.mineHits = (o.mineHits || 0) + 1;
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

    // Hide standalone or non-pack instanced boulder meshes centered within 0.5m of (o.x, o.z)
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
    const s = this.s, c = this.c, W = WEAPONS.crossbow;
    if (s.tool !== 'crossbow' || !(s.items.crossbow > 0)) return false;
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

    const cam = c.camera, cb = this.meshes.crossbow;
    const from = new V();
    if (cb.visible) {
      cb.updateMatrixWorld(true);
      from.set(0, .042, .26).applyMatrix4(cb.matrixWorld);
    } else {
      c.rider.hand(0, from);
      from.y += .06;
    }

    const dir = _v0.set(0, 0, -1).applyQuaternion(cam.quaternion);
    const sp = W.speed, grav = W.grav;
    const aim = cam.position.clone().addScaledVector(dir, 48);

    // Gentle aim assist toward pirates first, then wildlife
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
        const hitP = s.pirates.hitArrow(miss, prev, tip, b.v, false, true);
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
    if (this.comboT > 0) {
      this.comboT -= dt;
      if (this.comboT <= 0) this.combo = 0;
    }

    // Crossbow reload timer with ratchet clicks
    if (this.reloadT > 0) {
      const was = this.reloadT;
      this.reloadT = max(0, this.reloadT - dt);
      if (s.tool === 'crossbow') {
        if ((was > .76 && this.reloadT <= .76) || (was > .38 && this.reloadT <= .38)) {
          c.sound?.burst?.(1700, .035, .10, 'bandpass', 3.0, 900);
        }
        if (this.reloadT === 0 && was > 0) {
          c.sound?.tone?.(980, 1420, .045, .07, 'triangle');
        }
      }
    }

    this.aimT = (s.aiming && s.tool === 'crossbow') ? this.aimT + dt : 0;

    // Active melee swing
    const atk = this.atk;
    if (atk) {
      atk.t += dt;
      if (atk.target && !atk.hit) {
        const R = c.rider, tx = atk.target.x ?? atk.target.pos?.x, tz = atk.target.z ?? atk.target.pos?.z;
        if (tx !== undefined && tz !== undefined) {
          R.yaw += turn(R.yaw, atan2(tx - R.pos.x, tz - R.pos.z)) * min(1, dt * 12);
        }
      }
      if (!atk.swished && atk.t >= atk.hitAt * .42) {
        atk.swished = true;
        const m = atk.W.move;
        if (m === 'slash') c.sound?.burst?.(1350, .18, .12, 'bandpass', 1.4, 2800);
        else if (m === 'thrust') c.sound?.burst?.(1050, .16, .11, 'bandpass', 1.5, 2100);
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

    // 1. Active melee swing animation
    if (atk && walk) {
      const W = atk.W, mv = W.move, u = clamp(atk.t / atk.dur, 0, 1), h = atk.hitAt / atk.dur;
      R.calm = 1;
      R.settle = .14;
      R.act += '|wp_' + mv + this.n;
      R.frown = sin(min(1, u / (h + .15)) * PI) * .75;
      R.smile = -.25;

      if (mv === 'slash') {
        const wEnd = h * .52, sEnd = min(.95, h + .16);
        const wind = ss(0, wEnd, u) * (1 - ss(wEnd, h, u));
        const sw = u < wEnd ? 0 : u < sEnd ? ss(wEnd, sEnd, u) : 1 - ss(sEnd, 1, u) * .55;
        const alt = atk.alt;
        if (!alt) {
          // Forehand: high right -> diagonally across to left hip
          R.torso.rotation.y += lerp(-.46 * wind, .54, sw);
          R.torso.rotation.x += .14 * sin(sw * PI);
          R.head.rotation.y -= lerp(-.24 * wind, .32, sw);
          const px = lerp(-.36, .28, sw), py = lerp(.36, .08, sw) + sin(sw * PI) * .06, pz = lerp(.04, .28, sw) + sin(sw * PI) * .28;
          const D = _v0.set(lerp(-.55, .82, sw), lerp(.72, -.28, sw), lerp(-.28, .92, sin(sw * PI) * .8 + .2)).normalize();
          const E = _v1.set(lerp(.25, .45, sw), lerp(-.35, -.65, sw), .85).normalize();
          R.hold(0, _v2.set(px, py, pz), frame(D, E), 'axe', _v3.set(-.8, -.65, -.45));
        } else {
          // Backhand: left chest -> crisp sweep across to right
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
        // Two-hand boarding pike lunge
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

    // 2. Crossbow aiming or reloading
    if (T === 'crossbow' && (s.items.crossbow || 0) > 0) {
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
        const u = 1 - clamp(this.reloadT / WEAPONS.crossbow.reload, 0, 1);
        const pull = ss(.12, .72, u) * (1 - ss(.82, 1, u) * .3);
        R.calm = 1; R.settle = .24; R.act += '|cb_rel';
        R.torso.rotation.x += .14;
        R.head.rotation.x += .26;
        if (!torch) R.hold(1, _v0.set(.12, .08, .32), palm(1, _v1.set(.2, .95, -.2), _v2.set(-.6, .1, .8)), 'loose', _v3.set(.7, -.8, -.3));
        R.hold(0, _v0.set(lerp(-.06, -.16, pull), .12, lerp(.34, .14, pull)), frame(_v1.set(.1, .9, .3), _v2.set(-.3, -.3, .9)), 'pinch', _v3.set(-.8, -.7, -.4));
        return;
      }
    }

    // 3. Idle walking hold (when not stowed / busy)
    const busy = !walk || c.depth() > 1.05 || s.hands?.stow || s.swing > 0 || s.hens?.held || s.fish?.on || s.petting || s.aiming || c.combo();
    if (busy || !WEAPON_TOOLS.includes(T) || !(s.items[T] > 0)) return;
    const bob = cos(R.phase * 12.566) * min(1, R.speed / 2) * .010;
    R.act += '|wp_idle_' + T;

    if (T === 'cutlass' || T === 'machete') {
      R.hold(0, _v0.set(-.235, .04 + bob, .205), frame(_v1.set(-.10, .74, .66), _v2.set(.06, -.66, .74)), 'axe', _v3.set(-.6, -.75, -.75));
    } else if (T === 'pike') {
      R.hold(0, _v0.set(-.255, .17 + bob, .215), frame(_v1.set(-.08, .96, .24), _v2.set(.08, -.24, .96)), 'axe', _v3.set(-.65, -.75, -.65));
    } else if (T === 'pickaxe') {
      R.hold(0, _v0.set(-.235, .08 + bob, .195), frame(_v1.set(-.12, .65, .75), _v2.set(.08, -.75, .65)), 'axe', _v3.set(-.65, -.8, -.65));
    } else if (T === 'crossbow') {
      R.hold(0, _v0.set(-.16, .10 + bob, .24), frame(_v1.set(.12, .96, .22), _v2.set(.45, -.15, .88)), 'axe', _v3.set(-.75, -.8, -.45));
      if (!torch) R.hold(1, _v0.set(.14, .12 + bob, .34), palm(1, _v1.set(-.1, 1, -.1), _v2.set(.35, .1, .92)), 'loose', _v3.set(.75, -.85, -.35));
    }
  }

  // ---- weapon mesh placement ----
  hang(dt) {
    const s = this.s, c = this.c, R = c.rider, rest = !!s.rest, walk = c.mode() === 'walk';
    const light = !!s.ward?.dry || s.eyesOn, hid = s.ward?.bare || {};
    const atk = this.atk, T = atk?.id || s.tool;
    const busy = !walk || c.depth() > 1.05 || s.hands?.stow || s.swing > 0 || s.hens?.held || s.fish?.on || s.petting || c.combo();
    const active = !rest && (!!atk || (s.aiming && T === 'crossbow') || (!busy && WEAPON_TOOLS.includes(T) && (s.items[T] > 0)));

    const stowAt = (m, G, px, py, pz, rx, ry, rz) => {
      m.position.set(px, py, pz);
      G.localToWorld(m.position);
      m.quaternion.copy(G.getWorldQuaternion(_q0)).multiply(_q1.setFromEuler(_e0.set(rx, ry, rz)));
      m.updateMatrixWorld(true);
    };

    for (const id of WEAPON_TOOLS) {
      const m = this.meshes[id];
      const own = (s.items[id] || 0) > 0;
      const inHand = active && T === id;
      const eq = s.ward?.w?.weapon === id || s.ward?.w?.ranged === id || s.tool === id;
      const stowed = !rest && !inHand && own && eq && !light && !hid[id];
      m.visible = inHand || stowed;
      if (!m.visible) continue;

      if (inHand) {
        if (id === 'pickaxe') {
          R.wear(0, m, atk ? -.02 : .06, -PI / 2);
        } else if (id === 'cutlass' || id === 'machete') {
          R.wear(0, m, 0, 0);
        } else if (id === 'pike') {
          R.wear(0, m, atk ? -.28 : -.12, 0);
        } else if (id === 'crossbow') {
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
        // Stowed cleanly on belt or back
        if (id === 'cutlass' || id === 'machete') {
          stowAt(m, R.belt, .19, -.02, -.02, -2.05, .15, .18);
        } else if (id === 'pickaxe') {
          stowAt(m, R.belt, -.08, .02, -.185, .06, 0, -1.28);
        } else if (id === 'pike') {
          stowAt(m, R.chest, .04, .06, -.205, .06, 0, -.58);
        } else if (id === 'crossbow') {
          stowAt(m, R.chest, .0, .06, -.215, 1.55, .12, .52);
        }
      }

      if (id === 'crossbow') {
        const loaded = (s.items.bolts || 0) > 0 && this.reloadT <= .12;
        if (m.bolt) m.bolt.visible = loaded;
        if (m.string) {
          const S = m.string.geometry.attributes.position;
          const pull = loaded ? 1 : (this.reloadT > 0 ? 1 - clamp(this.reloadT / WEAPONS.crossbow.reload, 0, 1) : 0);
          const midZ = lerp(.15, -.02, ss(0, 1, pull));
          S.setXYZ(1, 0, .034, midZ);
          S.needsUpdate = true;
        }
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

  // ---- save / load ----
  data() {
    return { broken: this.broken.slice(0, 200) };
  }

  load(d) {
    if (!d || typeof d !== 'object' || !Array.isArray(d.broken)) return;
    for (const q of d.broken.slice(0, 200)) {
      if (!Array.isArray(q) || q.length < 2 || !Number.isFinite(+q[0]) || !Number.isFinite(+q[1])) continue;
      const x = +q[0], z = +q[1], r = Number.isFinite(+q[2]) ? +q[2] : 1;
      const hit = this.c.solids.find(o => o.rock && !o.broken && hypot(o.x - x, o.z - z) < .65);
      this.breakRock(hit || { x, z, r, rock: 1 }, false);
    }
  }
}
