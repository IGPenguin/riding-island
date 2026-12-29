// Player & pirate weapons, Souls/ER melee attack variety, coatings, crossbow bolts, and pickaxe rock breaking.
import * as THREE from 'three';
import { frame, palm } from './rider.js';
import { makeWeaponMesh, boltMesh as makeBoltMesh, sheathMesh } from './arms.js';
import { strike, wind, stance, offhand } from './blows.js';
import { height } from './island.js';
import { wipe } from './landpack.js';
import { dropShade } from './shade.js';
import { BARDING } from './barding.js';

export { makeWeaponMesh };
const V = THREE.Vector3, Q = THREE.Quaternion, M4 = THREE.Matrix4, EU = THREE.Euler;
const { clamp, lerp } = THREE.MathUtils, { sin, cos, atan2, hypot, abs, exp, min, max, PI } = Math;
const v = (x = 0, y = 0, z = 0) => new V(x, y, z);
const UP = v(0, 1, 0), X = v(1, 0, 0), Z = v(0, 0, 1);
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const turn = (a, b) => atan2(sin(b - a), cos(b - a));
const rot = (ax, a, q = new Q()) => q.setFromAxisAngle(ax, a);

/* len: how far the point is from her hand. reach: how near the middle of somebody has to be, once she has stepped in (step: how far she will).
   guard: what is left of a blow she blocks with it. ride, riposte: what it does better than the others */
export const WEAPONS = {
  stick: { name: 'Wooden stick', short: 'Stick', dmg: 12, stun: 34, poise: 20, dur: .62, hit: .28, len: .34, reach: 1.34, step: .45, arc: 1.05, stam: .07, move: 'club', armor: .7, combo: 2, guard: .45 },
  warclub: { name: 'Ironwood club', short: 'Club', dmg: 22, stun: 46, poise: 38, dur: .74, hit: .35, len: .56, reach: 1.50, step: .50, arc: 1.10, stam: .12, move: 'club', armor: .95, knock: 3.1, combo: 2, guard: .34 },
  shovel: { name: 'Spade', short: 'Spade', dmg: 24, stun: 32, poise: 28, dur: .80, hit: .38, len: .54, reach: 1.52, step: .45, arc: 1.10, stam: .13, move: 'club', armor: .85, knock: 2.6, combo: 2, guard: .36 },
  machete: { name: 'Machete', short: 'Machete', dmg: 25, stun: 10, poise: 12, dur: .54, hit: .235, len: .55, reach: 1.52, step: .50, arc: 1.20, stam: .08, move: 'slash', armor: .9, chop: 1, combo: 2, bladed: 1, stow: 'hip', guard: .38 },
  kukri: { name: 'Jungle kukri', short: 'Kukri', dmg: 33, stun: 16, poise: 24, dur: .58, hit: .26, len: .49, reach: 1.46, step: .55, arc: 1.10, stam: .10, move: 'slash', armor: 1.15, chop: 1, combo: 2, bladed: 1, stow: 'hip', guard: .42 },
  cutlass: { name: 'Cutlass', short: 'Cutlass', dmg: 34, stun: 14, poise: 19, dur: .62, hit: .28, len: .76, reach: 1.72, step: .50, arc: 1.20, stam: .11, move: 'slash', armor: 1.05, combo: 2, bladed: 1, stow: 'hip', guard: .20 },
  scimitar: { name: 'Corsair scimitar', short: 'Scimitar', dmg: 30, stun: 12, poise: 15, dur: .56, hit: .25, len: .82, reach: 1.76, step: .45, arc: 1.50, stam: .10, move: 'slash', armor: .95, combo: 2, bladed: 1, stow: 'hip', guard: .32, ride: 1.3 },
  longsword: { name: 'Knight’s longsword', short: 'Longsword', dmg: 36, stun: 14, poise: 24, dur: .66, hit: .30, len: .91, reach: 1.86, step: .50, arc: 1.15, stam: .12, move: 'slash', armor: 1.35, combo: 3, bladed: 1, stow: 'hip', guard: .24 },
  rapier: { name: 'Duelist’s rapier', short: 'Rapier', dmg: 25, stun: 8, poise: 13, dur: .52, hit: .23, len: .98, reach: 1.98, step: .75, arc: .60, stam: .08, move: 'rapier', armor: 1.10, combo: 3, bladed: 1, stow: 'hip', guard: .36, riposte: 1.35 },
  excalibur: { name: 'Excalibur', short: 'Excalibur', dmg: 54, stun: 24, poise: 46, dur: .90, hit: .43, len: 1.05, reach: 2.00, step: .60, arc: 1.55, stam: .19, move: 'greatsword', armor: 1.65, knock: 3.6, twoHand: true, two: -.17, combo: 2, bladed: 1, stow: 'hip', guard: .18 },
  axe: { name: 'Axe', short: 'Axe', dmg: 48, stun: 24, poise: 32, dur: .92, hit: .44, len: .33, reach: 1.40, step: .50, arc: .95, stam: .17, move: 'chop', armor: 1.35, two: -.19, chop: 1, combo: 2, bladed: 1, guard: .38 },
  boardaxe: { name: 'Boarding axe', short: 'Board axe', dmg: 56, stun: 26, poise: 40, dur: .96, hit: .46, len: .33, reach: 1.42, step: .55, arc: .95, stam: .19, move: 'chop', armor: 1.62, two: -.19, chop: 1, combo: 2, bladed: 1, stow: 'belt', guard: .36 },
  pickaxe: { name: 'Pickaxe', short: 'Pickaxe', dmg: 42, stun: 28, poise: 34, dur: .94, hit: .45, len: .34, reach: 1.40, step: .45, arc: .85, stam: .16, move: 'pick', armor: 1.50, two: -.19, mine: 1, combo: 2, stow: 'belt', guard: .40 },
  mattock: { name: 'Miner’s mattock', short: 'Mattock', dmg: 48, stun: 34, poise: 44, dur: 1.00, hit: .48, len: .34, reach: 1.42, step: .45, arc: .90, stam: .18, move: 'pick', armor: 1.72, two: -.19, mine: 2, combo: 2, stow: 'belt', guard: .38 },
  pike: { name: 'Boarding pike', short: 'Pike', dmg: 37, stun: 16, poise: 26, dur: .80, hit: .36, len: 1.78, reach: 2.55, step: .35, arc: .42, stam: .13, move: 'thrust', armor: 1.15, knock: 3.4, twoHand: true, two: .44, charge: 1, combo: 2, bladed: 1, stow: 'back', guard: .34 },
  trident: { name: 'Sea-king’s trident', short: 'Trident', dmg: 42, stun: 24, poise: 34, dur: .88, hit: .40, len: 1.86, reach: 2.62, step: .35, arc: .55, stam: .15, move: 'thrust', armor: 1.25, knock: 4.1, twoHand: true, two: .44, charge: 1, combo: 2, bladed: 1, stow: 'back', guard: .32 },
  crossbow: { name: 'Crossbow', short: 'Crossbow', ranged: 1, crossbow: 1, dmg: 68, stun: 20, poise: 24, speed: 46, grav: 3.2, reload: 1.9, armor: 1.40 },
  arbalest: { name: 'Heavy arbalest', short: 'Arbalest', ranged: 1, crossbow: 1, dmg: 95, stun: 28, poise: 36, speed: 54, grav: 2.2, reload: 2.9, armor: 1.72 },
  hornbow: { name: 'Horn bow', short: 'Horn bow', ranged: 1, bow: 1, dmg: 34, poise: 16, armor: 1.15, drawMul: 1.28, speedBase: 24, speedDraw: 26 },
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

// guards, as rows of blows.js: arm, blade, edge, hips, knees, weight, back
const GUARD = [-34, -36, .66, -6, 36, -80, 0, 1, .02, .01, 0, 0, 2, 0], READY = [-30, -34, .60, 6, 52, -90, 0, 1, .02, .01, 0, 0, 3, 0], HIGH = [-30, -30, .60, -8, 58, -80, -8, 1, .03, .01, 0, 0, 2, 0], POLE = [-80, -54, .62, 2, 16, -90, -22, 2, .04, .02, 0, -8, 2, 0];
// ---- scratch math objects (zero per-frame allocations) ----
const _v0 = new V(), _v1 = new V(), _v2 = new V(), _v3 = new V(), _v4 = new V(), _v5 = new V(), _v6 = new V();
const _q0 = new Q(), _q1 = new Q(), _m0 = new M4(), _e0 = new EU(), _sph = new THREE.Sphere();

/** where the blade has just been: a breath of light behind it, gone in a tenth of a second */
const LONG = 14, LIVE = .11;
class Trail {
  constructor(group) {
    const g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < LONG - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    this.P = new THREE.BufferAttribute(new Float32Array(LONG * 6), 3).setUsage(THREE.DynamicDrawUsage); this.A = new THREE.BufferAttribute(new Float32Array(LONG * 8), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.P); g.setAttribute('color', this.A); g.setIndex(I);
    this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false })); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 3; this.m.userData.live = this.m.userData.asIs = 1; group.add(this.m);
    this.q = Array.from({ length: LONG }, () => ({ a: new V(), b: new V(), t: 9 })); this.n = 0; this.k = 0;
  }
  stop() { this.n = 0; this.m.visible = false; }
  add(W, k) { const e = this.q.pop(); this.q.unshift(e); W.bladePoint(.45, e.a); W.bladePoint(1, e.b); e.t = 0; this.k = k; this.n = min(LONG, this.n + 1); }
  update(dt) {
    if (!this.n) return; const P = this.P.array, A = this.A.array; let last = 0;
    for (let i = 0; i < LONG; i++) { const e = this.q[i]; if (i < this.n) { e.t += dt; if (e.t < LIVE) last = i + 1; } const s = this.q[i < last ? i : max(0, last - 1)], f = i < last ? (1 - e.t / LIVE) ** 1.6 * this.k : 0; P.set([s.a.x, s.a.y, s.a.z, s.b.x, s.b.y, s.b.z], i * 6); A[i * 8] = A[i * 8 + 1] = A[i * 8 + 2] = A[i * 8 + 4] = A[i * 8 + 5] = A[i * 8 + 6] = .92; A[i * 8 + 3] = 0; A[i * 8 + 7] = f; }
    this.n = last; this.m.visible = last > 1; this.P.needsUpdate = this.A.needsUpdate = true;
  }
}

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
    this.sheaths = {};
    for (const id of WEAPON_TOOLS) if (WEAPONS[id].stow === 'hip') { const m = this.sheaths[id] = sheathMesh(id); m.visible = false; s.group.add(m); }
    this.trail = new Trail(s.group);
    this.next = false;
    this.wasDown = false;
    this.drawn = 0;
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

  /** a point on what she strikes with, 0 at the hand, 1 at the tip */
  bladePoint(frac = .68, out = _v0) {
    const s = this.s, id = this.atk?.id || s.tool, len = WEAPONS[id]?.len || .3;
    const m = this.meshes[id] || (id === 'axe' ? s.axe : id === 'shovel' ? s.shovel : id === 'stick' ? s.toss?.hold?.stick : null);
    if (m && m.visible) {
      if (id === 'stick') return out.set(0, 0, lerp(-.10, .32, frac)).applyMatrix4(m.matrixWorld);
      if (WEAPONS[id].move === 'chop' || WEAPONS[id].move === 'pick') return out.set(.10 * frac, .30, 0).applyMatrix4(m.matrixWorld);
      return out.set(0, id === 'pike' || id === 'trident' ? lerp(1.12, 1.50, frac) : lerp(.10, len, frac), id === 'scimitar' ? .13 * frac ** 2.4 : id === 'cutlass' ? .05 * frac ** 2 : 0).applyMatrix4(m.matrixWorld);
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
        (Math.random() - .5) * .5, .2 + Math.random() * .5, (Math.random() - .5) * .5,
        .009, .30, col, .8, 1.2);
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

  // ---- hold for a heavy blow (no extra button) ----
  stepCharge(dt, holding, canAttack = true) {
    const id = this.s.tool;
    if (this.c.input?.frozen || !canAttack || !this.isMelee(id) || this.atk || this.s.rest) { this.uncharge(); return false; }
    if (holding) {
      if (this._chargeFired) return false;
      this._chargeHeld = true;
      this.chargeT += dt;
      this.charging = this.chargeT >= .12 ? clamp((this.chargeT - .12) / (.72 - .12), 0, 1) : 0;
      if (this.chargeT >= .30 && !this._glintDone) { this._glintDone = true; this.c.sound?.breath?.(.05, .30); this.c.input?.rumble?.(.15, 40); }
      if (this.chargeT >= .95) { this.uncharge(); this._chargeFired = true; return this.attack(id, { kind: 'heavy' }); }
      return false;
    }
    let fired = false;
    if (this._chargeHeld && !this._chargeFired) fired = this.attack(id, { kind: this.chargeT >= .30 ? 'heavy' : 'light' });
    this.uncharge();
    return fired;
  }
  uncharge() { this.chargeT = 0; this.charging = 0; this._chargeHeld = this._chargeFired = this._glintDone = false; }
  /** nothing of a fight goes with her into the saddle, the water, the bag or to bed */
  drop() { this.atk = null; this.next = false; this.combo = 0; this.comboT = 0; this.hitstop = 0; this.uncharge(); this.trail.stop(); }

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
      dmgMul = 1.75; poiseMul = 2.2; stunMul = 1.25; reachMul = 1.06; knockMul = 1.45;
      extraStam = .09; dur = W.dur * 1.25; hitSec = hitSec * 1.10; hitstop = .065;
      c.sound?.breath?.(.10, .16);
    } else if (kind === 'jump') {
      dmgMul = 1.5; poiseMul = 2.4; stunMul = 1.4; reachMul = 1.10; knockMul = 1.4;
      extraStam = .06; dur = max(.72, W.dur * 1.05); hitSec = 9; hitstop = .06; /* it lands when she does */
    } else if (kind === 'roll') {
      dmgMul = 1.25; poiseMul = 1.4; stunMul = 1.15; reachMul = 1.05;
      extraStam = .02; dur = W.dur * .86; hitSec = dur * .38;
      if (s.combat?.rollAttackT > 0) s.combat.rollAttackT = 0;
    } else if (kind === 'counter') {
      dmgMul = 1.45 * (W.riposte || 1); poiseMul = 2.3; stunMul = 1.4; reachMul = 1.06; knockMul = 1.45;
      extraStam = .04; dur = W.dur * .92; hitSec = dur * .40; hitstop = .06;
      if (s.combat) s.combat.guardCounterT = 0;
    } else if (kind === 'mounted') {
      const H = c.horse?.(), hSpd = H?.speed || 0, bMul = BARDING[H?.tk?.ar]?.charge || 1;
      const spdMul = (1 + min(.55, hSpd * .05)) * bMul * (W.ride || 1);
      dmgMul = spdMul; poiseMul = 1.35 * spdMul; reachAdd = .75; knockMul = 1.25 * bMul;
      dur = max(.62, W.dur * .95); hitSec = dur * .44;
    } else if (kind === 'charge') {
      const bMul = BARDING[c.horse?.()?.tk?.ar]?.charge || 1;
      dmgMul = 1.6 * bMul; poiseMul = 2.2 * bMul; stunMul = 1.5 * bMul; reachAdd = .85; knockMul = 1.7 * bMul;
      dur = .80; hitSec = .30; hitstop = .05;
    }

    let slow = 1;
    const cost = (opts?.stam ?? W.stam) + extraStam;
    if (s.vitals?.spend) {
      const ok = s.vitals.spend(cost);
      if (ok === false) {
        slow = 1.35; dmgMul *= .75;
        if (this.warnT <= 0) { this.warnT = 14; c.toast('My arms are lead.', 1800); }
      }
    }

    const maxCombo = W.combo || 2;
    const step = kind === 'light' ? (this.combo % maxCombo) : 0;
    this.atk = {
      id, W, kind, step, alt: step % 2,
      t: 0, dur: dur * slow, hitAt: hitSec * slow,
      dmgMul, poiseMul, stunMul, reachMul, reachAdd, knockMul, hitstop,
      hit: false, swished: false, style: W.move, two: W.two || 0, poke: W.move === 'thrust', st: null, bit: false, gone: 0, air: kind === 'jump',
      target: opts?.target || null, onHit: opts?.onHit || null,
    };
    this.combo = kind === 'light' ? ((this.combo + 1) % maxCombo) : 0;
    this.comboT = 1.25;
    this.charging = 0;
    this.chargeT = 0;
    this.n++;
    this.next = false; this.drawn = 6;
    if (mode === 'walk') s.busy = max(.18, kind === 'jump' ? .3 : this.atk.dur * .72);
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
      if (a > (d < (ride ? 1.35 : .85) ? max(arc, 1.75) : arc)) continue;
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
      this.mark(p, dx * inv, dz * inv, armored, coated, heavy);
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

    // Oxen: a blow counts like an arrow, a heavy one like two. Never her own
    for (const o of s.plains?.oxen || []) {
      if (o.dead || o.kid || o.friend || s.plains.mineH?.some(h => h.L.includes(o))) continue;
      const S = o.root.scale.x, sx = sin(o.yaw), cz = cos(o.yaw), l = clamp((R.x - o.pos.x) * sx + (R.z - o.pos.z) * cz, -.36 * S, .52 * S);
      const dx = o.pos.x + sx * l - R.x, dz = o.pos.z + cz * l - R.z, d = hypot(dx, dz) || 1;
      if (d > reach + .12 * S || abs(turn(aimYaw, atan2(dx, dz))) > arc) continue;
      const vel = v(dx / d * 6, .6, dz / d * 6);
      s.plains.hit(o, { v: vel, venom: coated === 'venom' });
      if (heavy && !o.dead) s.plains.hit(o, { v: vel });
      this.mark({ x: o.pos.x + sx * l, y: o.pos.y - .4, z: o.pos.z + cz * l }, dx / d, dz / d, false, coated, heavy);
      landed++;
      break;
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
      atk.bit = true;
      this.hitstop = max(this.hitstop, atk.hitstop || (hitArmored || W.dur > .85 ? .055 : .035));
      if (W.move === 'club') {
        c.sound?.thud?.();
        c.sound?.burst?.(520, .08, .30, 'bandpass', 1.3, 220);
      } else {
        if (hitArmored) { c.sound?.burst?.(2600, .10, .26, 'bandpass', 3.2, 1500); c.sound?.tone?.(1250 + Math.random() * 250, 760, .10, .06, 'triangle'); }
        else c.sound?.burst?.(heavy ? 700 : 900, .10, heavy ? .34 : .26, 'bandpass', 1.1, 260);
        c.sound?.thud?.();
      }
      if (coated === 'fire') c.sound?.crackle?.(.55);
      c.jolt?.(heavy ? .26 : W.dur > .75 ? .20 : .11);
      c.rider.jolt?.(heavy ? .85 : .55);
      c.input?.rumble?.(heavy ? .68 : .45, heavy ? 120 : 85);
    }
  }

  /** what a blow leaves in the air: sparks off iron, else a little dust out of the cloth and a few dark drops */
  mark(p, nx, nz, iron, coat, heavy) {
    const f = this.c.fx, y = (p.y ?? height(p.x, p.z)) + 1.15, x = p.x - nx * .24, z = p.z - nz * .24, r = () => Math.random() - .5; if (!f) return;
    if (iron) for (let i = 0; i < (heavy ? 12 : 8); i++) f.emit(x, y, z, r() * 3.4 - nx * 1.2, .6 + Math.random() * 2, r() * 3.4 - nz * 1.2, .010, .30, [3.6, 2.5, 1.0], 1, 7);
    else { for (let i = 0; i < 3; i++) f.emit(x, y + r() * .2, z, r() * .8 + nx * .5, .25 + Math.random() * .4, r() * .8 + nz * .5, .10, .55, [.62, .56, .47], .28, .3, .3); for (let i = 0; i < (heavy ? 6 : 4); i++) f.emit(x, y, z, r() * 1.6 + nx * 1.4, .5 + Math.random() * 1.1, r() * 1.6 + nz * 1.4, .012, .45, [.20, .030, .022], .9, 8); }
    if (coat) for (let i = 0; i < 5; i++) f.emit(x, y, z, r() * 1.6, .5 + Math.random(), r() * 1.6, .012, .5, coat === 'fire' ? [3.6, 1.4, .3] : [.40, 1.5, .28], .9, coat === 'fire' ? -.2 : 4);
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

    this.swing(dt);
    this.trail.update(dt);
    this.flyBolts(dt);
    void t;
  }

  /** who the blow is meant for: the one she has her eye on, or whoever stands before her */
  foe(W) {
    const s = this.s, R = this.c.rider, l = s.combat?.locked; if (l?.state === 'alive') return l;
    let b = null, bd = W.reach + W.step + .7; for (const e of s.pirates?.all?.() || []) { if (e.state !== 'alive' || e.onBoat) continue; const dx = e.pos.x - R.pos.x, dz = e.pos.z - R.pos.z, d = hypot(dx, dz); if (d < bd && abs(turn(R.yaw, atan2(dx, dz))) < 1.1) { bd = d; b = e; } }
    return b;
  }

  swing(dt) {
    const s = this.s, c = this.c, R = c.rider, mode = c.mode(), walk = mode === 'walk', down = !!c.input?.down;
    if (this.drawn > 0 && !(s.combat?.locked)) this.drawn = max(0, this.drawn - dt);
    let atk = this.atk;
    if (atk && down && !this.wasDown && atk.t > .12) this.next = true; // a tap during a blow is the next one
    this.wasDown = down;
    if (!atk) return;
    if ((atk.mode ??= mode) !== mode || s.rest || s.vitals?.dying || walk && c.depth?.() > 1.05) { this.drop(); if (s.busy < 2) s.busy = 0; return; }
    atk.t += dt * (this.hitstop > 0 ? .10 : 1);
    const W = atk.W, h = atk.hitAt, w = h * .6;
    if (atk.air) { // she hangs with the blade up and comes down with it
      if (atk.t > .14 && R.aloft > .03) R.vy -= 16 * dt;
      if (R.aloft <= .03 && atk.t > .10) { atk.air = false; atk.hitAt = .22; atk.t = .132; atk.dur = .74; s.busy = max(s.busy, .5); }
    } else if (walk && !atk.hit) {
      const T = atk.target || (atk.aim ??= this.foe(W) || 0), x = T ? T.x ?? T.pos.x : 0, z = T ? T.z ?? T.pos.z : 0, d = T ? hypot(x - R.pos.x, z - R.pos.z) : 0;
      if (T) R.yaw += turn(R.yaw, atan2(x - R.pos.x, z - R.pos.z)) * min(1, dt * 13);
      // the step goes with the blow: as far as is missing, never into anybody
      if (atk.t > w && !atk.onHit && c.depth?.() < .6) { const step = W.step * (atk.kind === 'heavy' || atk.kind === 'roll' ? 1.35 : 1), want = T ? clamp(d + atk.gone - (W.reach - .10), 0, step) : .16, go = min(max(0, want - atk.gone), max(0, want - atk.gone) / max(dt, h - atk.t) * dt); atk.gone += go; R.pos.x += sin(R.yaw) * go; R.pos.z += cos(R.yaw) * go; }
    }
    if (!atk.swished && atk.t >= w && !atk.air) {
      atk.swished = true; const m = W.move, big = atk.kind === 'heavy' || W.dur > .85;
      if (m === 'slash' || m === 'rapier') c.sound?.burst?.(big ? 900 : 1350, big ? .22 : .16, big ? .15 : .11, 'bandpass', 1.3, big ? 1900 : 2800); else if (m === 'thrust' || atk.kind === 'charge') c.sound?.burst?.(1050, .16, .11, 'bandpass', 1.5, 2100); else c.sound?.swish?.();
    }
    if (atk.swished && atk.t < h + .10 && R.root.visible) this.trail.add(this, (atk.kind === 'heavy' ? .24 : .15) * (W.move === 'club' ? .5 : 1));
    if (!atk.hit && atk.t >= h && !atk.air) { atk.hit = true; if (atk.onHit) { atk.bit = true; atk.onHit(); } else this.resolveMelee(atk); }
    if (this.atk !== atk) return;
    if (this.next && atk.hit && atk.t > lerp(h, atk.dur, atk.kind === 'heavy' ? .62 : .46)) { const id = atk.id; this.atk = null; this.next = false; if (walk) s.busy = 0; if (id === s.tool || mode === 'ride') this.attack(id, { kind: 'light' }); }
    else if (atk.t >= atk.dur) this.atk = null;
  }

  // ---- rider hand poses ----
  pose(R, torch) {
    const s = this.s, c = this.c, mode = c.mode(), walk = mode === 'walk', ride = mode === 'ride';
    if (s.rest || (!walk && !ride)) return;
    const T = s.tool, atk = this.atk;

    if (atk) {
      R.calm = 1; R.settle = .12; R.act += '|wp' + this.n;
      if (ride && atk.kind === 'charge') { // couched: the shaft under her arm, the horse does the rest
        const h = atk.hitAt / atk.dur, u = atk.t / atk.dur, out = u < h ? ss(0, h * .8, u) : 1 - ss(h + .25, 1, u) * .8, k = atk.bit ? exp(-(atk.t - atk.hitAt) * 9) * .06 : 0;
        R.torso.rotation.x += .26 * out; R.torso.rotation.y += -.30 * out - k * 3; R.torso.rotation.z += .05 * out; R.head.rotation.y += .24 * out; R.head.rotation.x -= .16 * out;
        R.hold(0, R.tor(_v2.set(-.235, .10, .10 - k)), frame(_v0.set(lerp(-.10, -.05, out), lerp(.55, -.04, out), 1).normalize(), _v1.set(.1, -1, 0)), 'axe', _v3.set(-.9, -.35, -.75), true);
        R.frown = .8 * out; return;
      }
      if (walk || ride) strike(R, atk, { legs: walk && !(R.aloft > .03) && !(R.speed > .9 && atk.hit) ? 1 : 0, torch, shield: (s.items.buckler || 0) > 0, heavy: atk.kind === 'heavy' });
      return;
    }

    // held back for a heavy one
    if (this.charging > .02 && this.isMelee(T) && (s.items[T] || 0) > 0) {
      const W = WEAPONS[T]; R.calm = 1; R.settle = .16; R.act += '|wpchg'; const A = this.pre ??= {}; A.kind = ride ? 'mounted' : 'heavy'; A.style = W.move; A.step = 0; A.two = ride || torch ? 0 : W.two || 0; A.walk = walk && R.speed < .5; A.shield = (s.items.buckler || 0) > 0;
      wind(R, A, this.charging, this.s.hands?.t || 0); return;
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

    // On the horse with something drawn: upright beside her thigh, the reins in the left hand
    if (ride && this.armed) { R.act += '|one|wpride'; const long = WEAPONS[T].move === 'thrust'; R.hold(0, _v0.set(-.285, long ? .06 : .015, .185), frame(_v1.set(-.16, 1, long ? .05 : .16), _v2.set(.05, -.12, 1)), 'axe', _v3.set(-.8, -.7, -.6)); return; }
    const busy = !walk || c.depth() > 1.05 || s.hands?.stow || s.swing > 0 || s.hens?.held || s.fish?.on || s.petting || s.aiming || c.combo();
    if (busy || !WEAPON_TOOLS.includes(T) || !(s.items[T] > 0)) return;
    const W = WEAPONS[T], bob = cos(R.phase * 12.566) * min(1, R.speed / 2) * .010, on = this.drawn > 0 || s.combat?.inCombat?.(), go = R.speed > 2.2;
    R.act += '|wi_' + W.move + (on ? go ? 2 : 1 : 0);

    if (W.crossbow) {
      R.hold(0, _v0.set(-.17, .035 + bob, .185), frame(_v1.set(.55, .80, .22), _v2.set(.62, -.45, .65)), 'axe', _v3.set(-.75, -.8, -.45));
      if (!torch) R.hold(1, _v0.set(.13, .115 + bob, .315), palm(1, _v1.set(-.1, 1, -.1), _v2.set(.35, .1, .92)), 'loose', _v3.set(.75, -.85, -.35));
    } else if (W.bow) { if (!torch) { R.load[1] = 1; R.shape[1] = 'bow'; } }
    else if (W.move === 'thrust') { // a pole walks with her like a stick; before a fight it comes down
      if (on && !go) { stance(R, POLE); if (!torch) R.join(1, _v4.set(0, W.two, 0), rot(UP, -.35, _q0), 'axe', _v5.set(.75, -.75, -.1)); }
      else R.hold(0, _v0.set(-.275, .16 + bob, .200), frame(_v1.set(-.07, 1, .10), _v2.set(.08, -.10, 1)), 'axe', _v3.set(-.65, -.75, -.65));
    } else if (on && !go) { // on guard
      if (R.speed < .3) { R.hips.rotation.y -= .30; R.torso.rotation.y += .06; R.head.rotation.y += .22; R.hips.position.y -= .025; }
      if (W.twoHand) { stance(R, HIGH); if (!torch) R.join(1, _v4.set(0, W.two, 0), rot(UP, -.15, _q0), 'axe', _v5.set(.75, -.75, .35)); }
      else { stance(R, W.move === 'slash' || W.move === 'rapier' ? GUARD : READY); if (W.two && !torch) R.join(1, _v4.set(0, W.two, 0), rot(UP, -.15, _q0), 'axe', _v5.set(.75, -.75, .35)); else if (!torch) offhand(R, .25, (s.items.buckler || 0) > 0); }
    } else if (W.twoHand) { // the long one lies on her shoulder
      R.hold(0, _v0.set(-.205, .115 + bob, .185), frame(_v1.set(-.30, .70, -.66), _v2.set(.1, .66, .72)), 'axe', _v3.set(-.7, -.8, -.4));
    } else { R.load[0] = 1; R.shape[0] = 'axe'; }
  }
  /** a blade in her right hand up on the horse */
  get armed() { const s = this.s, T = s.tool; return this.c.mode() === 'ride' && !s.rest && !this.c.combo() && !s.torchUp && (this.drawn > 0 || !!s.combat?.locked) && this.isMelee(T) && T !== 'stick' && T !== 'shovel' && T !== 'axe' && (s.items[T] || 0) > 0 && !(this.s.leads?.active?.length); }

  // ---- stowed & held mesh synchronization ----
  syncStowed(dt = 0) {
    const s = this.s, c = this.c, R = c.rider, rest = !!s.rest, walk = c.mode() === 'walk';
    const cape = !!s.ward?.w?.over?.startsWith?.('cape');
    const light = !!s.ward?.dry || cape || s.eyesOn, hid = s.ward?.bare || {};
    const atk = this.atk, T = atk?.id || s.tool, on = walk && (this.drawn > 0 || !!s.combat?.inCombat?.()) && !(R.speed > 2.2);
    const busy = !walk || c.depth() > 1.05 || s.hands?.stow || s.swing > 0 || s.hens?.held || s.fish?.on || s.petting || c.combo();
    const specBow = !!WEAPONS[T]?.bow;
    const bowAim = !rest && (s.aiming || (s.hands?.loose || 0) > 0) && specBow && (s.items[T] || 0) > 0;
    const active = !rest && (!!atk || this.armed || (s.aiming && isCrossbow(T)) || bowAim || (!busy && WEAPON_TOOLS.includes(T) && (s.items[T] > 0)));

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
      const sh = this.sheaths[id], inHand = active && T === id && !(isSpBow && s.torchUp && !bowAim);
      const eq = s.ward?.w?.weapon === id || s.ward?.w?.ranged === id || s.tool === id;
      const stowed = !rest && !inHand && own && eq && !light && !hid[id];
      m.visible = inHand || stowed;
      if (sh) sh.visible = !rest && own && eq && !light && !hid[id];
      if (!m.visible) continue;

      if (inHand) {
        if (id === 'pickaxe' || id === 'mattock' || id === 'boardaxe') {
          R.wear(0, m, atk || this.charging > 0 ? -.05 : on ? .02 : .185, -PI / 2);
        } else if (id === 'warclub') {
          R.wear(0, m, atk || on || this.charging > 0 ? -.10 : .10, 0);
        } else if (id === 'cutlass' || id === 'scimitar' || id === 'machete' || id === 'kukri' || id === 'longsword' || id === 'rapier') {
          R.wear(0, m, 0, 0);
        } else if (id === 'excalibur') {
          R.wear(0, m, .02, 0);
        } else if (id === 'pike' || id === 'trident') {
          R.wear(0, m, atk || on || this.charging > 0 ? -.26 : walk ? .02 : -.10, 0);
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
        if (sh) this.hip(m, id, !walk);
        else if (id === 'pickaxe' || id === 'mattock' || id === 'boardaxe' || id === 'warclub') {
          stowAt(m, R.belt, -.02, id === 'warclub' ? .035 : .012, -.176, .06, 0, id === 'warclub' ? -1.24 : 1.30);
        } else if (id === 'pike' || id === 'trident') {
          // on foot across her back; in the saddle it stands beside her right boot
          if (walk) stowAt(m, R.chest, .02, -.02, -.188, .04, 0, -.50); else stowAt(m, R.belt, -.455, .42, .10, -.10, 0, .07);
        } else if (isCb) {
          stowAt(m, R.chest, -.02, .09, -.178, 1.55, .12, .52);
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

      if (sh?.visible && inHand) this.hip(sh, id, !walk); else if (sh?.visible) { sh.position.copy(m.position); sh.quaternion.copy(m.quaternion); }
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

  /** on her left hip: the mouth at the belt, the point down and back; in the saddle flatter and further out, or it goes into the horse */
  hip(m, id, ride) {
    const R = this.c.rider, long = WEAPONS[id].len, wide = R.skirt?.visible || R.skirt?.on ? .20 : 0;
    const D = ride ? _v3.set(.50, -.40, -.78) : _v3.set(.13 + wide, long > .85 ? -.62 : -.84, long > .85 ? -.78 : -.54); D.normalize();
    const E = _v4.set(0, -1, .2); E.addScaledVector(D, -E.dot(D)).normalize();
    m.quaternion.setFromRotationMatrix(_m0.makeBasis(_v5.crossVectors(D, E), D, E));
    m.position.set(ride ? .205 : .186, ride ? .005 : -.030, .012).addScaledVector(D, -.078).applyMatrix4(R.belt.matrixWorld);
    m.quaternion.premultiply(R.belt.getWorldQuaternion(_q0)); m.updateMatrixWorld(true);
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
    this.drop(); this.drawn = 0; this.reloadT = 0;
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
