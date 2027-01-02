// Pirates. Every few days a sail comes in over the reef: four to six people land on a beach, carry a chest inland, bury it, sit by a fire for a while and go again.
// They leave her alone as long as she leaves them alone. How they look and move is in crew.js and crewmove.js, their boat and chest in sloop.js.
import * as THREE from 'three';
import { height, offshore, shoreR, waterY, fresh, isletOffshore, REEF } from './island.js';
import { makeWeaponMesh, WEAPONS, isBow, isCrossbow } from './weapons.js';
import { WEAR, EQUIP_INFO } from './wardrobe.js';
import { LOOKS } from './clothes.js';
import { BARDING } from './barding.js';
import { Crew, anybody, worn } from './crew.js';
import { moveOf } from './crewmove.js';
import { longboat, oar, chest as makeChest, mound as makeMound, pole, campfire, LONG, FLOOR, THWART, RIG } from './sloop.js';
import { ropeMat } from './tack.js';
import { PUFF } from './fxparts.js';
import { JEWELS } from './jewels.js';
import { CLOTHS, SHIPPED } from './sights.js';
import { BURIED, has as onHorse } from './finery.js';
import { Torches } from './torches.js';
import { chestSaddle } from './saddleloot.js';

const V = THREE.Vector3, { sin, cos, abs, min, max, hypot: hyp, atan2, PI, exp } = Math, TAU = PI * 2;
const { clamp, lerp } = THREE.MathUtils, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), wrap = a => atan2(sin(a), cos(a)), pick = L => L[(rnd() * L.length) | 0];
/** turns a towards b, no faster than v radians a second */
const steer = (a, b, v, dt) => { const d = wrap(b - a), m = v * dt; return a + (abs(d) < m ? d : Math.sign(d) * min(abs(d), m + abs(d) * .06)); };

const HOARD = ['cutlass', 'scimitar', 'machete', 'kukri', 'rapier', 'pike', 'boardaxe', 'pickaxe', 'mattock', 'crossbow', 'arbalest'];
/** buried only, never in anybody's hand: at most one in a chest */
const LUCK = ['loadeddice', 'doubloon', 'bosunknot'];
const REGAL = ['goldscimitar', 'royalsword'];
/** how many finds lie in one chest */
const CHEST = 4;
/** the coins on top: mostly a handful or two, now and then a proper purse, and one chest in twelve is heavy */
export const purse = r => 6 + Math.floor(r() ** 2 * 25) + (r() < 1 / 12 ? 20 + Math.floor(r() * 21) : 0);
const EXCLUSIVE = ['skullbandana', 'neckbandanaskull', 'eyepatch', 'earring', 'plume_tricorn', 'bandolier', 'sailorshirt'];
const CHEST_CLOTHES = [...EXCLUSIVE, 'tricorn', 'corsaircoat', 'pirateboots', 'headsash', 'sash', 'bandana', 'neckbandanablack', 'neckbandanared', 'braidsash', 'silverbelt', 'leathervest', 'ridingcoat'];
/** what else somebody of this trade may carry */
const OTHER = { cutlass: ['scimitar', 'rapier'], machete: ['kukri', 'machete'], crossbow: ['arbalest', 'crossbow'], brute: ['boardaxe', 'mattock', 'warclub'], archer: ['bow', 'hornbow'] };
/** wind: seconds a blow is held back before it falls, and one can read it; range: from where it reaches her */
const ARCH = {
  cutlass:  { name: 'Cutlass raider', hp: 70,  poise: 42, armor: 1,   weapon: 'cutlass',  loot: 'cutlass',  range: 2.05, dmg: 14, spd: 3.7, wind: .62, combo: .35 },
  archer:   { name: 'Pirate archer',  hp: 55,  poise: 30, armor: 1,   weapon: 'bow',      loot: null,       range: 15,   dmg: 13, spd: 3.6, wind: 1.05, ranged: 'arrow' },
  crossbow: { name: 'Crossbowman',    hp: 65,  poise: 32, armor: 1,   weapon: 'crossbow', loot: 'crossbow', range: 17,   dmg: 19, spd: 3.3, wind: 1.25, ranged: 'bolt' },
  pike:     { name: 'Pirate lookout', hp: 75,  poise: 48, armor: 1,   weapon: 'pike',     loot: 'pike',     range: 2.75, dmg: 16, spd: 3.4, wind: .72 },
  machete:  { name: 'Bush raider',    hp: 75,  poise: 36, armor: 1,   weapon: 'machete',  loot: 'machete',  range: 1.95, dmg: 15, spd: 3.8, wind: .54, combo: .5 },
  brute:    { name: 'Bosun',          hp: 115, poise: 85, armor: .62, weapon: 'axe',      loot: 'pickaxe',  range: 2.20, dmg: 22, spd: 2.9, wind: .95 },
};
/** where they sit: across, along, and who rows */
const SEATS = [[0, -1.22, 1], [0, -.12, 1], [.10, -2.35], [-.27, 1.02], [.27, 1.02], [0, 1.98]];
const NUM = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six']; // of them
/** how far a lid turns, and how long it all takes her */
const OPEN = -1.85, LIFT = 1.55, SCRAP = '<path d="M4 5l5-1.500 6 2 5-1.500 -1 6 1 8.500-6 1.500-5-2-5 1.500.500-7zM8 8.500l2 1.500M11.500 11.500l1.500 1M14 13l3.500 3.500M17.500 13 14 16.500"/>';
const STRIKE = .36, HIT_AT = .035, SPEECH = [175, 210, 150, 230, 190, 260];

const barSprite = () => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 32; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter; const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }), sp = new THREE.Sprite(mat); sp.position.set(0, 2.0, 0); sp.scale.set(.56, .14, 1); sp.renderOrder = 20; sp.visible = false; return { bar: sp, barCv: cv, barTex: tex, barMat: mat }; };
const glintTex = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), c = 32, rg = g.createRadialGradient(c, c, 1, c, c, 26); rg.addColorStop(0, 'rgba(255,255,245,1)'); rg.addColorStop(.2, 'rgba(255,236,180,.7)'); rg.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,252,235,.9)'; for (const [a, b] of [[1.4, 30], [30, 1.4]]) { g.beginPath(); g.moveTo(c - b, c); g.quadraticCurveTo(c, c - a * .12, c, c - a); g.quadraticCurveTo(c, c, c + b, c); g.quadraticCurveTo(c, c, c, c + a); g.quadraticCurveTo(c, c, c - b, c); g.fill(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
let COIL = null; const coil = () => COIL ??= (() => { const P = []; for (let i = 0; i <= 84; i++) { const a = i / 84 * TAU * 3.5; P.push(new V(cos(a), (i / 84 - .5), sin(a))); } return P; })();
/** a few turns of rope: rx, rz how wide, h how high */
const turns = (rx, rz, h, r) => { const c = new THREE.CatmullRomCurve3(coil().map(p => new V(p.x * rx, p.y * h + .012 * sin(p.x * 5 + p.y * 9), p.z * rz))), g = new THREE.TubeGeometry(c, 110, r, 6), u = g.attributes.uv, l = c.getLength(); for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i), u.getX(i) * l); return g; };

export class Pirates {
  constructor(s) {
    this.s = s; this.c = s.c;
    this.group = new THREE.Group(); s.group.add(this.group);
    this.crew = new Crew(s);
    this.glintM = new THREE.SpriteMaterial({ map: glintTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    this.nextDay = 3 + ((rnd() * 3) | 0); this.strength = 2; this.missed = 0; this.found = new Set();
    this.due = 0; // time of day at which the sail comes in sight, 0: not yet decided
    this.lastAngles = []; this.raid = null; this.opening = null; this.treasures = []; this.leftBehind = []; this.drops = []; this.shots = []; this.saved = null;
    this.torches = new Torches(this);
    this.shoutT = 0; this.digSndT = 0; this.frame = 0;
    this._v1 = new V(); this._v2 = new V(); this._v3 = new V(); this._fwd = new V(0, 0, 1); this._dust = { x: 0, z: 0 };
  }

  dayNum() { return this.s.diary?.page?.n ?? 1; }

  // ---- when and where ----
  morning() {
    const r = this.raid; if (r && r.phase !== 'sail') this.leftInTheNight();
    for (let i = this.leftBehind.length - 1; i >= 0; i--) { const p = this.leftBehind[i]; if (p.carried || p.stowedOn || p.thrown) continue; if (p.looted || (p.age = (p.age || 0) + 1) >= 2) { this.disposePirate(p); this.leftBehind.splice(i, 1); } }
    for (let i = this.drops.length - 1; i >= 0; i--) { const w = this.drops[i]; if (this.s.items[w.id] > 0 || w.t > 120) { this.group.remove(w.m); this.drops.splice(i, 1); } }
    this.due = 0;
  }
  /** she slept through it: they have dug, and gone, and left their ashes */
  leftInTheNight() { const r = this.raid; if (!r.mound && !r.chestLooted && r.crew.some(p => p.state === 'alive')) { this.addTreasure(r.digX, r.digZ, false, false); } this.despawnRaid(true); }

  /** a sail may come today: at an hour of its own, when she is up and about and the sea is not too high */
  watch(dt) {
    if (this.saved) return this.resume(); if (this.raid || !this.c.playing() || this.s.rest || this.dayNum() < this.nextDay) return;
    const W = this.c.weather; if (!this.due) { this.due = rnd() < .78 ? rr(.32, .62) : rr(.70, .76); this.crew.load(); } if (!this.crew.ready) this.crew.load();
    if ((this.wt = (this.wt || 0) + dt) < 4) return; this.wt = 0; if (W.tod < this.due || W.tod > .80 || (W.gale || 0) > .5 || W.kind === 'storm' || this.c.mode() === 'dive' || !this.crew.ready) return;
    this.spawnNow();
  }

  clearSpot(x, z, pad = 1.4) {
    if (offshore(x, z) > -4 || fresh(x, z) < 3.5) return false; const h = height(x, z); if (h < .45 || h > 16) return false;
    if (hyp(height(x + 1.2, z) - height(x - 1.2, z), height(x, z + 1.2) - height(x, z - 1.2)) / 2.4 > .30) return false;
    for (const o of this.c.solids) if (o.r > 0 && abs(o.x - x) < 9 && abs(o.z - z) < 9 && hyp(o.x - x, o.z - z) < o.r + pad) return false; return true;
  }
  /** from the sea to where a keel touches: nothing in the way, and the ground must rise gently. Returns the distance from the middle of the island at which she lies, or 0 */
  berth(a) {
    const ca = cos(a), sa = sin(a), r0 = shoreR(a); let r = 0; for (let q = r0 + 24; q > r0 - 12; q -= .5) if (height(ca * q, sa * q) > -.42) { r = q + 1.2; break; } if (!r) return 0;
    for (let q = r - LONG; q > r - 16; q -= 1) { const h = height(ca * q, sa * q), g = height(ca * (q - 1), sa * (q - 1)); if (g - h > .55 || h - g > .7 || h > 4) return 0; } // a bank they could not climb with a chest
    for (let q = r; q < r0 + 130; q += 5) { const x = ca * q, z = sa * q; if (isletOffshore(x, z) < 14 || hyp(x - REEF.x, z - REEF.z) < REEF.r + 8 || height(x, z) > -.3) return 0; } for (const o of this.c.solids) if (o.r > 0) { const u = o.x * ca + o.z * sa, w = abs(o.x * sa - o.z * ca); if (u > r - 8 && u < r + 125 && w < o.r + 2.6) return 0; } return r;
  }
  pickSpot(force) {
    const home = this.s.camp?.home?.(), me = this.c.me(), F = Number.isFinite(force); let best = null, bs = -1e9;
    for (let t = 0; t < (F ? 9 : 90); t++) {
      if (t === 60 && best) break; const a = F ? force + (t ? (t & 1 ? 1 : -1) * .04 * ((t + 1) >> 1) : 0) : rnd() * TAU; if (!F && (abs(wrap(a - .40)) < .55 || t < 60 && this.lastAngles.some(q => abs(wrap(a - q)) < .5))) continue;
      const r = this.berth(a); if (!r) continue; const landX = cos(a) * (r - LONG - 1.2), landZ = sin(a) * (r - LONG - 1.2), dh = home ? hyp(landX - home.x, landZ - home.z) : 999, dm = hyp(landX - me.x, landZ - me.z); if (!F && dh < 80) continue;
      for (let k = 0; k < 10; k++) { const d = rr(14, 30), g = a + rr(-.07, .07), rs = shoreR(g), digX = cos(g) * (rs - d), digZ = sin(g) * (rs - d); if (this.treasures.some(m => hyp(m.x - digX, m.z - digZ) < 12) || !this.clearSpot(digX, digZ, 1.6)) continue; const sc = -abs(dm - 170) * (dm < 90 ? 3 : 1) - (dh < 130 ? 60 : 0) + rr(0, 70); if (sc > bs) { bs = sc; best = { a, r, landX, landZ, digX, digZ }; } break; } if (F && best) break;
    }
    if (best) return best; const a = F ? force : 2.1, r0 = shoreR(a); return { a, r: r0 + 6, landX: cos(a) * (r0 - 3), landZ: sin(a) * (r0 - 3), digX: cos(a) * (r0 - 22), digZ: sin(a) * (r0 - 22) };
  }

  makePirate(kind, x, z, old) {
    const A = ARCH[kind] || ARCH.cutlass, used = (this.fresh_ || []).map(q => q.wep), some = [A.weapon, ...(OTHER[kind] || [])].filter(k => !used.includes(k)), alt = old || !some.length ? null : pick(some), wep = old?.w || alt || A.weapon, loot = old ? old.l : alt && alt !== 'bow' && alt !== 'axe' ? alt : A.loot, root = new THREE.Group(); root.rotation.order = 'YXZ'; const y = height(x, z); root.position.set(x, y, z); this.group.add(root);
    const B = barSprite(); root.add(B.bar); const glint = new THREE.Sprite(this.glintM); glint.visible = false; root.add(glint);
    const p = { kind, name: A.name, root, ...B, glint, wep, pos: new V(x, y, z), vel: new V(), yaw: 0, hp: A.hp, maxHp: A.hp, armor: A.armor, daze: 0, poise: A.poise, maxPoise: A.poise, staggerT: 0, poiseDelay: 0, skill: kind === 'cutlass' || kind === 'pike' ? .24 : .12, poisonT: 0, burnT: 0, drownT: 0, dmg: A.dmg, range: A.range, spd: A.spd, ranged: A.ranged || null, lootWeapon: loot, state: 'alive', alerted: false, looted: false, onBoat: true, lassoed: 0, stunT: 0, flinch: 0, windup: 0, windupDur: A.wind, swingT: 0, aimT: 0, atkCd: rr(.4, 1.1), calmT: 0, fallT: 0, speed: 0, strafeDir: rnd() < .5 ? 1 : -1, digging: false, seatIdx: 0, sus: 0, n: rnd() * 10, near: [], nearT: 0, moveYaw: 0, v: 0, mate: null, look: old?.q || null, age: 0 };
    p.look ??= anybody(kind, (this.raid?.crew || this.fresh_ || []).map(q => q.look).filter(Boolean)); p.order = this.crew.order(p.look, wep, root, M => { if (p.gone) return M.dispose(); p.mate = M; p.order = null; M.ranged = p.ranged; M.bow = isBow(wep); p.tall = p.look.tall; if (old?.lo) for (const e of old.off || []) this.crew.take(M, e); }); p.tall = p.look.tall; return p;
  }

  /** a sail in sight. forceAngle: which beach, for tests */
  spawnNow(forceAngle) {
    if (this.raid) this.despawnRaid(false); const q = this.pickSpot(forceAngle); this.lastAngles.push(q.a); if (this.lastAngles.length > 5) this.lastAngles.shift();
    const n = forceAngle === undefined ? this.strength : 4 + ((rnd() * 3) | 0); this.s.done.raided = 1; this.s.dirty = true; return this.start(q, this.hands(n));
  }
  /** who comes along: anybody may, but never more than two who shoot, and the strong one only with a crew of three or more */
  hands(n) {
    const L = [], W = { cutlass: 3, machete: 3, pike: 2, archer: 1.6, crossbow: 1.4, brute: 1.5 }; while (L.length < n) {
      const can = Object.keys(W).filter(k => { const have = L.filter(q => q === k).length, shots = L.filter(q => ARCH[q].ranged).length; return have < (n > 4 ? 2 : 1) && !(ARCH[k].ranged && (shots > 1 || !L.length || n < 3)) && !(k === 'brute' && (n < 3 || have)); }); let q = rnd() * can.reduce((a, k) => a + W[k], 0); L.push(can.find(k => (q -= W[k]) <= 0) || can[0]); }
    return L;
  }
  start(q, kinds, old) {
    old ??= this.s.standing?.parley.known();
    const side = rnd() < .5 ? 1 : -1, B = longboat(), chest = makeChest(false); B.group.rotation.order = 'YXZ'; this.group.add(B.group, chest); const P = r => new V(cos(q.a) * r, 0, sin(q.a) * r), far = q.a + side * .42, R = shoreR(far) + 290, path = new THREE.CubicBezierCurve3(new V(cos(far) * R, 0, sin(far) * R), new V(cos(q.a + side * .16) * (q.r + 190), 0, sin(q.a + side * .16) * (q.r + 190)), P(q.r + 95), P(q.r));
    this.fresh_ = []; const crew = kinds.map((k, i) => { const o = old?.crew[i], p = this.makePirate(o?.k || k, cos(q.a) * q.r, sin(q.a) * q.r, o); this.fresh_.push(p); p.seatIdx = i; return p; }); this.fresh_ = null;
    const r = this.raid = { a: q.a, r: q.r, landX: q.landX, landZ: q.landZ, digX: q.digX, digZ: q.digZ, phase: 'sail', t: 0, boat: B, path, len: path.getLength(), s: 0, v: 7, boatYaw: 0, chest, crew, mound: null, fire: null, spotted: false, noticed: 0, chestLooted: false, emptyT: 0, stay: rr(70, 105), wary: 0, wait: 0, row: 0 }; for (let i = 0; i < 4; i++) oar(B, i, null); this.sail(0, 0); return r;
  }

  disposePirate(p) {
    if (!p || p.gone) return; p.gone = true; if (p.stowedOn?.stowed === p) p.stowedOn.stowed = null; p.stowedOn = null; if (p.order) this.crew.drop(p.order); p.mate?.dispose(); p.barTex.dispose(); p.barMat.dispose(); for (const o of p.ropes || []) o.geometry.dispose(); this.group.remove(p.root);
  }
  despawnRaid(next = true) {
    if (this.raid) this.torches.clear(this.raid);
    const r = this.raid; if (!r) return; this.group.remove(r.boat.group, r.chest); r.boat.oars.dispose(); if (r.fire) this.putOut(r);
    for (const p of r.crew) if (p.carried || p.stowedOn || p.thrown || !p.onBoat && p.state !== 'alive') this.leftBehind.push(p); else this.disposePirate(p);
    while (this.leftBehind.length > 8) { const i = this.leftBehind.findIndex(q => !q.carried && !q.stowedOn && !q.thrown); if (i < 0) break; this.disposePirate(this.leftBehind.splice(i, 1)[0]); }
    if (next) this.count(r);
    this.raid = null; this.s.combat?.locked && !this.all().includes(this.s.combat.locked) && this.s.combat.unlock(); if (next) { this.nextDay = this.dayNum() + 3 + ((rnd() * 3) | 0); this.due = 0; this.s.dirty = true; }
  }

  /** those at home count who came back. Nobody missing: fewer dare, or no more than before. Somebody missing: friends come along to look for them */
  count(r) {
    if (r.phase === 'sail') return; const [n, gone] = this.outcome(r); this.missed = gone; this.strength = n; this.s.dirty = true;
    if (gone) this.once('missing', gone === r.crew.length ? 'Nobody rows home. Somebody will wonder about that.' : 'One place in that boat stays empty. They will tell the others.', 4200);
  }
  /** how many come next time, and how many are missing */
  outcome(r) { const gone = r.crew.filter(p => p.state !== 'alive' || p.carried || p.stowedOn || p.thrown || r.phase === 'out' && !p.onBoat).length; return [clamp(gone ? this.strength + min(2, gone) : this.strength - 1, 2, 6), gone]; }

  // ---- what they bury ----
  /** full: dug up, and still shut */
  addTreasure(x, z, dug = false, seen = false, yaw = rnd() * TAU, grown = 1, full = false) {
    const [heap, sticks] = makeMound(), G = new THREE.Group(), y = height(x, z); G.position.set(x, y, z); { const e = .7, nx = height(x - e, z) - height(x + e, z), nz = height(x, z - e) - height(x, z + e); G.quaternion.setFromUnitVectors(this._v1.set(0, 1, 0), this._v2.set(nx, e * 2, nz).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(this._v1.set(0, 1, 0), yaw)); }
    heap.receiveShadow = sticks.receiveShadow = sticks.castShadow = true; sticks.visible = !dug && grown >= 1; heap.scale.set(1, dug ? .4 : grown, 1); G.add(heap, sticks); const rag = pole(); rag.position.set(.62, 0, -.40); rag.rotation.z = -.05; sticks.add(rag); const C = makeChest(); C.position.set(0, .08, 0); C.visible = dug; if (dug && !full) this.emptied(C); G.add(C); this.group.add(G);
    const m = { x, z, y, yaw, dug: !!dug, full: !!(dug && full), seen: !!seen, mesh: G, moundM: heap, sticksM: sticks, chestM: C, rag: rag.rag }; this.treasures.push(m); return m;
  }
  /** out of the sand, and shut */
  unearthTreasure(m) { if (m.dug) return; const s = this.s, c = this.c; m.dug = m.full = m.seen = true; m.sticksM.visible = false; m.moundM.scale.y = .4; this.shut(m.chestM); m.chestM.visible = true; c.fx.burst(m.x, m.y + .45, m.z, 24, true); c.sound.thud(); c.sound.chime?.(.1); this.once('unearthed', 'There it is. Heavy, and shut.', 2600); s.dirty = true; s.save(); }
  shut(C) { const u = C.userData; u.lid.rotation.x = 0; u.goldMound.visible = false; u.goldMound.scale.y = 1; }
  emptied(C) { const u = C.userData; u.lid.rotation.x = OPEN; u.goldMound.visible = false; u.goldMound.scale.y = 1; }
  /** one press: she lifts the lid, there is the gold, she reaches in. have() is asked once, at the end */
  openChest(C, x, y, z, have) { const s = this.s; if (this.opening) return; s.busy = .3; C.updateWorldMatrix(true, false); const p = C.worldToLocal(new V().copy(this.c.me())), at = C.localToWorld(p.z > -.3 ? new V(0, 0, .80) : new V(p.x < 0 ? -.92 : .92, 0, .1)); this.opening = { C, x, y, z, have, t: 0, w: 0, at }; }
  /** the last steps, to the front of it or to its side */
  openWalk(o, dt) { const R = this.c.rider, s = this.s, dx = o.at.x - R.pos.x, dz = o.at.z - R.pos.z, d = hyp(dx, dz); s.busy = max(s.busy, .1); o.w += dt; if (d > .12 && o.w < 2 && this.c.mode() === 'walk') { R.yaw = steer(R.yaw, atan2(dx, dz), 9, dt); R.speed = min(1.9, .45 + d * 1.7); return; } o.w = -1; R.speed = 0; s.busy = LIFT; s.hands.face = atan2(o.x - R.pos.x, o.z - R.pos.z); s.hands.take(o.x, o.y + .36, o.z, () => { }, 'open'); this.c.sound.rustle?.(); }
  openStep(dt) {
    const o = this.opening, c = this.c; if (o.w >= 0) return this.openWalk(o, dt); const u = o.C.userData, was = o.t, at = k => was < k && o.t >= k; o.t += dt; this.s.busy = max(this.s.busy, min(.2, LIFT - o.t)); const k = ss(.16, .86, o.t); u.lid.rotation.x = OPEN * k; if (at(.16)) c.sound.creak?.(); if (at(.80)) c.sound.thud();
    if (!o.got) u.goldMound.visible = k > .02; if (at(.62)) c.fx.burst(o.x, o.y + .5, o.z, 18, true); if (at(1.02)) this.s.hands.take(o.x, o.y + .22, o.z, () => { }, 'open');
    if (!o.got && o.t >= 1.21) { o.got = 1; c.sound.tada?.(true); o.have(); } if (o.got) { const q = 1 - ss(1.21, 1.42, o.t); u.goldMound.scale.y = max(.02, q); u.goldMound.visible = q > .05; } if (o.t >= LIFT) { this.opening = null; this.emptied(o.C); }
  }
  lootTreasure(m) { if (!m.dug || !m.full) return; m.full = false; if (this.opening?.C !== m.chestM) this.emptied(m.chestM); this.awardTreasureLoot(m.x, m.y, m.z); this.s.dirty = true; this.s.save(); }
  lootCrewChest(r) { if (r.chestLooted) return; r.chestLooted = true; const C = r.chest; if (this.opening?.C !== C) this.emptied(C); this.awardTreasureLoot(C.position.x, C.position.y, C.position.z); this.s.dirty = true; this.s.save(); }
  /** everything a chest can hold and she has never had: blades, armour, clothes, jewels, things for a horse. Nothing comes twice */
  hoard() { const s = this.s, no = id => s.keeps(id) || this.found.has(id); return [...[...HOARD, ...REGAL].filter(id => !no(id)).map(id => ({ id, name: WEAPONS[id].name })), ...LUCK.filter(id => !no(id)).map(id => ({ id, name: EQUIP_INFO[id][1] })), ...(no('hbard_iron') || s.taken_?.('hbard_iron') ? [] : [{ id: 'hbard_iron', name: 'Corsair iron armour', horse: 1 }]), ...[...CHEST_CLOTHES, ...JEWELS].filter(id => LOOKS.has(id) && !no(id)).map(id => ({ id, wear: 1, jewel: JEWELS.includes(id) })), ...BURIED.filter(f => !no(f.id) && !onHorse(s, f)).map(f => ({ id: f.id, name: f.name, fine: 1, horse: 1 }))]; }
  /** one thing for her, one for a horse, and the rest from whatever is left. In each heap all are equally likely */
  awardTreasureLoot(x, y, z) { const K = this.s.lootcard; if (!K.take(() => this.s.standing?.returned(x, y, z), { title: 'My own coins' })) K.take(() => this.share(x, y, z), { title: 'Pirate treasure' }); }
  share(x, y, z) {
    const s = this.s, c = this.c, L = this.hoard(), out = [], draw = l => { if (l.length) out.push(...L.splice(L.indexOf(pick(l)), 1)); }; draw(L.filter(q => !q.horse)); draw(L.filter(q => q.horse)); while (out.length < CHEST && L.length) draw(L); for (const q of out) { this.found.add(q.id); if (q.wear) this.giveCloth(q.id); else s.add(q.id, 1); } chestSaddle(s, rnd); { const i = SHIPPED.find(i => !s.cloths[i]); if (i && rnd() < .4) { s.cloths[i] = 1; s.lootcard.note({ name: CLOTHS[i][0] + ' blanket', icon: s.ICONS?.rug?.[1], say: 'For a horse. It smells of ship.' }); } }
    const gold = purse(rnd) + Math.round(12 * max(0, s.ward.k('luck'))) + (CHEST - out.length) * 5; if (out.some(q => q.jewel || q.fine)) { const B = s.bird; if (B?.friend && B.st !== 'none') setTimeout(() => B.squawk('Shiny!'), 1800); } if (out.some(q => q.jewel) && out.some(q => q.fine)) this.once('jewel', 'Real gold. One thing for me, and one for whoever carries me.', 4600); if (!L.some(q => q.jewel || q.fine)) s.deeds.hit('crownjewels');
    s.add('bolts', 8); s.add('bandage', 2); s.add('cloth', 2); s.add('gold', gold); c.fx.burst(x, y + .5, z, 18, true); c.toast(gold > 35 ? 'I needed both hands for the coins.' : 'Somebody will miss this.', 2600);
  }
  giveCloth(id) { const s = this.s; s.items[id] = 1; s.lootcard.note(id); (s.ward.news ??= new Set()).add(id); s.ward.tell?.(); s.dirty = true; return WEAR[id]?.[1] || id; }

  // ---- asked by others ----
  all() { return !this.raid ? this.leftBehind : this.leftBehind.length ? this.raid.crew.concat(this.leftBehind) : this.raid.crew; }
  canLoot(p) { return !!p && p.state !== 'alive' && !p.looted; }
  hostileNear(pos, r) { for (const p of this.raid?.crew || []) if (p.state === 'alive' && p.alerted && !p.onBoat && hyp(p.pos.x - pos.x, p.pos.z - pos.z) < r) return true; return false; }
  voice(p, k = 1) { const d = hyp(p.pos.x - this.c.me().x, p.pos.z - this.c.me().z), v = .20 * k * ss(42, 6, d); if (v < .012) return; const f = SPEECH[p.seatIdx % 6] * (p.look?.man === false ? 1.55 : 1), S = this.c.sound; S.tone?.(f, f * (k > .8 ? .72 : .92), .16 + .1 * k, v * .5, 'sawtooth'); S.burst?.(f * 4.2, .15 + .08 * k, v * .7, 'bandpass', 2.4, f * 2.4); }
  alertCrew(origin, radius = 22) {
    if (this.s.standing?.spares(this.raid)) return false;
    const r = this.raid; if (!r) return false; let n = null; for (const p of r.crew) { if (p.state !== 'alive' || p.onBoat || p.flee || p.alerted || hyp(p.pos.x - origin.x, p.pos.z - origin.z) > radius) continue; p.alerted = true; p.calmT = 0; p.digging = false; p.invest = null; p.sus = 1; p.atkCd = max(p.atkCd, rr(.5, 1.2)); this.c.bang?.(p.pos, 1.9); n ??= p; }
    if (n && this.shoutT <= 0) { this.shoutT = 2.4; this.voice(n, 1); setTimeout(() => this.raid && this.voice(n, .8), 260); } return !!n;
  }
  hearDistraction(pos, kind = 'stone') {
    if (!pos || !this.raid) return false; let best = null, bd = kind === 'coconut' ? 18 : 15; for (const p of this.raid.crew) { if (p.state !== 'alive' || p.alerted || p.onBoat || p.carried || p.lug) continue; const d = hyp(p.pos.x - pos.x, p.pos.z - pos.z); if (d < bd) { bd = d; best = p; } } if (!best) return false;
    best.invest = { x: pos.x, z: pos.z, t: 11, look: 0 }; best.digging = false; this.voice(best, .35); if (!this._lure) { this._lure = 1; this.c.toast('Somebody heard that. Going to look.', 2400); } return true;
  }
  hearWhistle(pos) { if (!pos) return false; const a = this.alertCrew(pos, 28); if (a) this.c.toast('The whistle gave me away.', 2400); return a; }
  under(cam, dir, best) { let hit = null; const u = this._v1; for (const p of this.raid?.crew || []) { if (p.state !== 'alive') continue; const q = this._v2.set(p.pos.x, p.pos.y + 1.2, p.pos.z), l = u.subVectors(q, cam.position).length(); if (l > 48 || l < 1.2) continue; const a = u.divideScalar(l).angleTo(dir); if (a < best + .52 / l) { best = a; hit = { p: q.clone(), g: p }; } } return hit; }

  // ---- hurt ----
  dropWeapon(p) {
    if (!p || p.droppedWep) return; p.droppedWep = true; const id = p.lootWeapon || (p.kind === 'archer' ? 'bow' : null); if (!id) return; let m = null; try { m = id === 'bow' ? this.s.bowMesh() : id === 'axe' ? this.s.axeMesh() : makeWeaponMesh(id); } catch { return; }
    const x = p.pos.x + rr(-.5, .5), z = p.pos.z + rr(-.5, .5), y = max(height(x, z), p.pos.y - .3), flatX = isCrossbow(id) ? .08 : PI / 2, yaw = rnd() * TAU; m.position.set(x, y + .3, z); m.rotation.set(flatX, yaw, 0); this.group.add(m); this.drops.push({ id, name: id === 'bow' ? 'Bow' : WEAPONS[id]?.name || id, m, x, y, z, yaw, flatX, t: 0, dropT: 0, glT: .6 }); while (this.drops.length > 16) this.group.remove(this.drops.shift().m);
  }
  updateDrops(dt, me) {
    for (let i = this.drops.length - 1; i >= 0; i--) { const w = this.drops[i], own = this.s.items[w.id] > 0, d = hyp(w.x - me.x, w.z - me.z); w.t += dt; if (own && w.t > 300 || w.t > 1500 && d > 60) { this.group.remove(w.m); this.drops.splice(i, 1); continue; }
      if (w.dropT < .42) { w.dropT = min(.42, w.dropT + dt); const u = w.dropT / .42; w.m.position.set(w.x, w.y + .035 + sin(u * PI) * .26 * (1 - u * .35), w.z); w.m.rotation.set(lerp(w.flatX - .7, w.flatX, u), w.yaw + (1 - u) * .8, (1 - u) * .45); } w.m.visible = d < 110; if (!own && d < 24 && (w.glT -= dt) <= 0) { w.glT = 1.6; this.c.fx?.emit(w.x, w.y + .14, w.z, 0, .18, 0, .030, .7, [3.0, 2.4, 1.1], .8, -.1); } }
  }
  down(p) { p.alerted = false; p.lassoed = p.windup = p.swingT = p.aimT = p.staggerT = p.flinch = p.guardT = 0; p.hop = null; p.digging = false; p.invest = null; p.speed = p.v = 0; p.fallT = 0; if (this.s.combat?.locked === p) this.s.combat.unlock(); }
  killPirate(p, vel) {
    if (!p || p.state === 'dead') return; const was = p.state; p.hp = 0; this.down(p); p.state = 'dead'; p.poisonT = p.burnT = p.drownT = 0; if (was !== 'alive') p.fallT = 1; const a = vel ? atan2(vel.x, vel.z) : p.yaw + PI; p.fallWay = vel && abs(wrap(a - p.yaw)) < 1.2 ? -1 : 1; if (vel) { p.yaw = p.fallWay > 0 ? a + PI : a; p.vel.set(clamp(vel.x * .35, -3, 3), 0, clamp(vel.z * .35, -3, 3)); }
    this.c.sound.thud?.(); this._dust.x = this._dust.z = 0; this.c.fx.dust(p.pos.x, p.pos.y + .1, p.pos.z, this._dust, 5); this.dropWeapon(p);
  }
  hitByPlayer(p, dmg, stun, vel, opt = {}) {
    if (!p || p.state === 'dead' || p.gone) return false; const c = this.c, me = c.me(), facing = vel ? cos(atan2(vel.x, vel.z) - p.yaw) < -.35 : false;
    // whoever sees it coming and has his balance may catch a light blow on the blade. Heavy ones go through
    if (p.state === 'alive' && p.alerted && facing && !opt.heavy && !opt.crit && !opt.stealth && !p.ranged && opt.weapon && !(p.staggerT > 0 || p.windup > 0 || p.flinch > 0 || p.lassoed > 0) && p.poise > p.maxPoise * .35 && rnd() < p.skill) { p.guardT = .5; p.poise -= opt.poiseDmg || dmg * .6; p.poiseDelay = 3; c.sound.burst?.(2500, .10, .2, 'bandpass', 3.5, 1300); c.sound.tone?.(1250, 760, .07, .08, 'triangle'); for (let i = 0; i < 9; i++) c.fx.emit((p.pos.x + me.x) / 2, p.pos.y + 1.25, (p.pos.z + me.z) / 2, rr(-2, 2), rr(.5, 2.4), rr(-2, 2), .015, .4, [3.8, 2.7, 1.1], 1, 6.5); p.atkCd = min(p.atkCd, .35); return true; }
    if (opt.weapon && !WEAPONS[opt.weapon]?.ranged) dmg *= 1 + 1.2 * this.s.ward.k('hit');
    p.hp -= opt.crit ? dmg * 1.8 : dmg * (p.armor < 1 ? min(1, p.armor * (opt.armor || 1)) : 1); p.daze = (p.daze || 0) + (stun || 0); p.poise = max(0, p.poise - (opt.poiseDmg ?? (dmg * .55 + (stun || 0) * .6))); p.poiseDelay = 4.2; p.hitFrom = vel ? wrap(atan2(-vel.x, -vel.z) - p.yaw) : 0;
    if (opt.venom) p.poisonT = max(p.poisonT, 8); if (opt.fire) { p.burnT = max(p.burnT, 5); for (let i = 0; i < 10; i++) c.fx.emit(p.pos.x, p.pos.y + 1.1, p.pos.z, rr(-2.2, 2.2), rr(.8, 2.8), rr(-2.2, 2.2), .028, .55, [4.6, 1.5 + rnd() * 1.1, .2], 1, 3.2); }
    if (opt.crit) { c.fx.burst?.(p.pos.x, p.pos.y + 1.2, p.pos.z, 16, true); c.sound.chime?.(.18); }
    if (!opt.crit && p.armor < 1 && (opt.armor || 1) <= 1.05 && dmg > 0) { c.sound.tone?.(680, 410, .14, .16, 'triangle'); c.sound.burst?.(3000, .09, .14, 'bandpass', 3, 1400); for (let i = 0; i < 6; i++) c.fx.emit(p.pos.x, p.pos.y + 1.15, p.pos.z, rr(-2, 2), rr(.5, 2.2), rr(-2, 2), .018, .4, [3.6, 2.4, .8], 1, 6); } else c.sound.thud?.();
    if (!opt.stealth) this.alertCrew(p.pos, 18);
    if (p.hp <= 0) this.killPirate(p, vel); else if (p.state === 'alive') {
      if (p.daze >= 55) this.knockOut(p, vel); else if (p.poise <= 0 && !(p.staggerT > 0)) { p.staggerT = 3.8; p.windup = p.swingT = p.aimT = 0; p.digging = false; p.poise = p.maxPoise; c.fx.burst?.(p.pos.x, p.pos.y + 1.2, p.pos.z, 10, true); c.sound.chime?.(.15); }
      else { if (opt.crit) { p.staggerT = 0; p.poise = p.maxPoise; } const tough = p.kind === 'brute' && p.windup > 0 && !opt.heavy; if (!tough) { p.flinch = .42; p.windup = p.swingT = p.aimT = 0; } p.digging = false; if (!p.alerted) { p.alerted = true; p.calmT = 0; p.sus = 1; p.atkCd = .9; c.bang?.(p.pos, 1.9); } this.voice(p, .5); if (vel) { p.vel.x = clamp(p.vel.x + vel.x * .5, -4.5, 4.5); p.vel.z = clamp(p.vel.z + vel.z * .5, -4.5, 4.5); } }
    } return true;
  }
  knockOut(p, vel) { if (!p || p.state === 'dead') return; const was = p.state; this.down(p); p.state = 'ko'; if (was !== 'alive') p.fallT = 1; p.koT = 0; p.poisonT = p.burnT = 0; p.fallWay = vel && abs(wrap(atan2(vel.x, vel.z) - p.yaw)) > 1.6 ? 1 : -1; this.c.sound.tone?.(175, 72, .15, .20, 'sine'); this.c.sound.thud?.(); this.dropWeapon(p); }
  tie(p) { if (!p || p.state === 'dead') return; const lay = p.state !== 'alive'; this.down(p); if (lay) p.fallT = 1; p.state = 'tied'; this.bind(p); this.c.sound.rustle?.(); this.dropWeapon(p); this.s.dirty = true; }
  bind(p) { if (p.ropes) return; const M = this.ropeM ??= ropeMat(), k = p.look?.man === false ? 1 : 1.16; p.ropes = [turns(.212 * k, .142 * k, .13, .0095), turns(.088, .072, .09, .0085)].map(g => { const o = new THREE.Mesh(g, M); o.castShadow = o.receiveShadow = true; p.root.add(o); return o; }); }
  hitArrow(miss, prev, tip, vel, venom, bolt, fire = false) {
    for (const p of this.raid?.crew || []) { if (p.state !== 'alive' || abs(p.pos.x - tip.x) > 4 || abs(p.pos.z - tip.z) > 4) continue; const low = p.staggerT > 0 ? .42 : 0, body = miss(p.pos.x, p.pos.y + 1.05 - low, p.pos.z) < .46, hd = miss(p.pos.x, p.pos.y + 1.62 - low, p.pos.z) < .28; if (!body && !hd) continue; let y = tip.y; if (prev) { const dx = tip.x - prev.x, dz = tip.z - prev.z, d2 = dx * dx + dz * dz; y = lerp(prev.y, tip.y, d2 > 1e-5 ? clamp(((p.pos.x - prev.x) * dx + (p.pos.z - prev.z) * dz) / d2, 0, 1) : 1); }
      const head = hd || y > p.pos.y + 1.48 - low, dmg = ((typeof bolt === 'number' ? bolt : bolt ? 54 : 34) + (fire ? 14 : 0)) * (head ? 2.15 : 1) * (venom ? 1.55 : 1); this.hitByPlayer(p, dmg, head ? 30 : 12, vel, { stealth: !bolt || head, armor: bolt ? 1.58 : 1, venom: !!venom, fire: !!fire }); return new V(p.pos.x, clamp(y, p.pos.y + .2, p.pos.y + 1.76), p.pos.z); } return null;
  }
  hitToss(pos, vel, kind) {
    for (const p of this.raid?.crew || []) { if (p.state !== 'alive' || abs(p.pos.x - pos.x) > 2 || abs(p.pos.z - pos.z) > 2) continue; const h = hyp(p.pos.x - pos.x, p.pos.z - pos.z), a = hyp(h, p.pos.y + 1.05 - pos.y), b = hyp(h, p.pos.y + 1.62 - pos.y); if (a > .58 && b > .40) continue; const head = b < .40 || pos.y > p.pos.y + 1.46; this.c.sound.tone?.(kind === 'coconut' ? 230 : 320, 105, .12, .22, 'triangle'); this.hitByPlayer(p, kind === 'coconut' ? 8 : kind === 'stone' ? 6 : 3, kind === 'coconut' ? 56 : kind === 'stone' ? (head ? 56 : 34) : 14, vel, { stealth: true }); return true; } return false;
  }

  // ---- what they shoot ----
  fireShot(p, to) {
    const bolt = p.ranged === 'bolt', v = bolt ? 31 : 24, g = bolt ? 8.5 : 10.5, s = this._v1.set(p.pos.x + sin(p.yaw) * .6, p.pos.y + 1.45, p.pos.z + cos(p.yaw) * .6), M = this.c.mover?.() || { x: 0, z: 0 }, d0 = hyp(to.x - s.x, to.z - s.z), lead = d0 / v * .55, dx = to.x + M.x * lead - s.x, dz = to.z + M.z * lead - s.z, d = hyp(dx, dz) || 1, T = d / v, ride = this.c.mode?.() === 'ride', dy = to.y + (ride ? 1.9 : 1.05) - s.y + .5 * g * T * T, l = hyp(dx, dy, dz), e = (bolt ? .022 : .032) * (1 + min(1, hyp(M.x, M.z) / 6)) * (.7 + d / 20);
    const m = new THREE.Mesh(this.s.arrowGeo(false), this.s.arrowM); if (bolt) m.scale.set(1.2, 1.2, .72); m.castShadow = true; m.position.copy(s); this.group.add(m); this.shots.push({ m, pos: s.clone(), vel: new V((dx / l + rr(-e, e)) * v, (dy / l + rr(-e, e) * .6) * v, (dz / l + rr(-e, e)) * v), from: p.pos.clone(), dmg: p.dmg, bolt, grav: g, t: 0, stuck: 0 }); this.c.sound.twang?.();
  }
  updateShots(dt, me) {
    const live = this.c.playing() && !this.s.rest, ride = this.c.mode?.() === 'ride', up = ride ? 1.7 : .95; for (let i = this.shots.length - 1; i >= 0; i--) { const q = this.shots[i], off = () => { this.group.remove(q.m); this.shots.splice(i, 1); }; q.t += dt; if (q.stuck > 0) { if ((q.stuck -= dt) <= 0) off(); continue; } const o = this._v2.copy(q.pos); q.vel.y -= q.grav * dt; q.pos.addScaledVector(q.vel, dt); q.m.position.copy(q.pos); q.m.quaternion.setFromUnitVectors(this._fwd, this._v1.copy(q.vel).normalize());
      if (live) { const dx = q.pos.x - o.x, dy = q.pos.y - o.y, dz = q.pos.z - o.z, d2 = dx * dx + dy * dy + dz * dz, u = d2 > 1e-6 ? clamp(((me.x - o.x) * dx + (me.y + up - o.y) * dy + (me.z - o.z) * dz) / d2, 0, 1) : 1, px = o.x + dx * u - me.x, py = o.y + dy * u - me.y - up, pz = o.z + dz * u - me.z;
        if (hyp(px, pz) < .52 && abs(py) < (ride ? 1.05 : .82)) { const H = ride ? this.c.horse?.() : null, B = H?.tk?.ar ? BARDING[H.tk.ar] : null; if (B && rnd() < B.deflect) { this.c.sound.burst?.(2400, .07, .26, 'bandpass', 2.4, 1200); this.c.sound.tone?.(1420, 920, .08, .09, 'triangle'); for (let k = 0; k < 8; k++) this.c.fx?.emit(q.pos.x, q.pos.y, q.pos.z, rr(-2.2, 2.2), rr(.6, 2), rr(-2.2, 2.2), .013, .38, [3.8, 2.9, 1.2], 1, 6); this.c.jolt?.(.10); } else this.s.vitals?.hurt?.(q.dmg / 100, q.from, { arrow: !q.bolt, bolt: q.bolt }); off(); continue; } }
      let stop = false; for (const s of this.c.solids) if (s.r > 0 && abs(s.x - q.pos.x) < 2 && abs(s.z - q.pos.z) < 2 && hyp(s.x - q.pos.x, s.z - q.pos.z) < s.r && q.pos.y < (s.top ?? height(s.x, s.z) + (s.h || 2))) { stop = true; break; } const gy = height(q.pos.x, q.pos.z), wet = offshore(q.pos.x, q.pos.z) > 0 && q.pos.y < waterY(q.pos.x, q.pos.z, this.c.time()); if (stop || wet || q.pos.y <= gy || q.t > 5) { if (wet) { this.c.rings?.add?.(q.pos.x, q.pos.z, .4, .6, .8); off(); continue; } q.pos.y = max(q.pos.y, gy); q.m.position.copy(q.pos); q.stuck = 6; } }
  }

  // ---- every frame ----
  update(dt, t) {
    const me = this.c.me(); this.frame++; this.shoutT = max(0, this.shoutT - dt); this.digSndT = max(0, this.digSndT - dt); this.crew.work(this.raid && this.raid.phase !== 'sail' ? 5 : 3); this.watch(dt);
    for (const m of this.treasures) { const d = hyp(m.x - me.x, m.z - me.z); if (!m.seen && d < (this.raid ? 26 : 65)) { m.seen = true; this.s.dirty = true; if (!m.dug && !this.raid) { this.once('mound', 'A black rag on a pole, with a skull on it, and nobody near. People mark what they mean to come back for.', 4800); this.s.pointer.at('rag', m.x, m.z, { up: 3.3, r: 5 }); } } m.mesh.visible = d < 210; if (!m.dug && d < 90) { this.flap = (this.flap || 0) + .016; m.rag.rotation.y = -m.yaw + 1.1 + .22 * sin(this.flap * 2.3) + .08 * sin(this.flap * 7.1); m.rag.rotation.x = .10 * sin(this.flap * 5.3); } }
    if (this.opening) this.openStep(dt); if (this.drops.length) this.updateDrops(dt, me); for (let i = this.leftBehind.length - 1; i >= 0; i--) { const p = this.leftBehind[i]; if (p.carried || p.thrown || p.stowedOn) { p.root.visible = true; continue; } const d = hyp(p.pos.x - me.x, p.pos.z - me.z); if (d > 160 && p.looted) { this.disposePirate(p); this.leftBehind.splice(i, 1); continue; } this.lying(p, dt, t); p.root.visible = d < 120; this.place(p); if (p.root.visible) this.animatePirate(p, dt, t, d); }
    if (this.shots.length) this.updateShots(dt, me); if (this.raid) this.stepRaid(dt, t, me);
    this.torches.update(dt, t, me);
  }
  once(k, text, ms = 3600) { const s = this.s; if (s.flags?.['pir_' + k]) return false; s.flag?.('pir_' + k); this.c.toast(text, ms); return true; }
  place(p) { p.root.position.copy(p.pos); p.root.rotation.set(0, p.yaw, 0); }

  /** the boat under sail, under oars, on the sand. Everybody in her sits where she is */
  sail(dt, t) {
    const r = this.raid, B = r.boat; r.s = clamp(r.s, 0, 1); const P = r.path.getPointAt(r.s, this._v1), T = r.path.getTangentAt(r.s, this._v2), x = P.x, z = P.z; if (r.phase === 'sail') r.boatYaw = atan2(T.x, T.z); r.bx = x; r.bz = z; const ground = height(x, z) + .30, w = waterY(x, z, t), y = max(w + .08, ground), dry = ss(.05, .25, ground - w), fx = sin(r.boatYaw), fz = cos(r.boatYaw), pit = clamp((waterY(x - fx * 2, z - fz * 2, t) - waterY(x + fx * 2, z + fz * 2, t)) * .22, -.2, .2) * (1 - dry * .8) - .05 * dry, rol = clamp((waterY(x + fz, z - fx, t) - waterY(x - fz, z + fx, t)) * .30, -.2, .2) * (1 - dry);
    const want = r.phase === 'sail' && r.s < .93 || r.phase === 'out' && r.v > 2.5 ? 1 : 0; B.up += clamp(want - B.up, -dt * .45, dt * .45); const u = ss(0, 1, B.up); B.rig.position.y = lerp(1.55, RIG, u); B.sail.scale.set(lerp(.35, 1, u), lerp(.10, 1, u), 1); B.sail.rotation.x = 0; B.rig.rotation.set(0, .30 * u + sin(t * .7) * .03, 0); const heel = -.05 * u;
    B.group.position.set(x, y, z); B.group.rotation.set(pit, r.boatYaw, rol + heel); B.group.updateMatrixWorld(true); return { x, y, z, w };
  }
  seat(p, t) { const r = this.raid, S = SEATS[p.seatIdx % 6], row = S[2] && r.v < 3.2 && (r.phase === 'sail' && (1 - r.s) * r.len < 50 || r.phase === 'out' && r.t < 16), q = this._v1.set(S[0], FLOOR, S[1]).applyMatrix4(r.boat.group.matrixWorld); p.pos.copy(q); p.yaw = r.boatYaw + (S[2] ? PI : 0); p.rowing = row; p.root.position.copy(q); p.root.rotation.set(-r.boat.group.rotation.x * (S[2] ? 1 : -1), p.yaw, r.boat.group.rotation.z * (S[2] ? -1 : 1)); void t; }

  stepRaid(dt, t, me) {
    const r = this.raid, c = this.c, s = this.s, playing = c.playing() && !s.rest; r.t += dt; r.t0 = (r.t0 || 0) + dt; const dB0 = hyp((r.bx || 9e3) - me.x, (r.bz || 9e3) - me.z);
    if (r.phase === 'sail') { const left = (1 - r.s) * r.len; if (!r.crew.every(p => p.mate) && r.s > .10) { r.wait += dt; if (r.wait > 45) return this.despawnRaid(true); } else { r.v += ((left < 46 ? clamp(left * .30, .9, 2.7) : clamp((left - 40) * .28 + 2.6, 2.6, 7.5)) - r.v) * min(1, dt * .8); r.s += r.v * dt / r.len; } if (r.s >= .9995) { r.s = 1; r.phase = 'land'; r.t = 0; r.v = 0; c.sound.burst?.(420, .5, .16 * ss(60, 5, dB0), 'lowpass', .8, 140); r.crew.forEach((p, i) => { p.hop = { t: -.5 - .85 * [3, 4, 5, 0, 1, 2].indexOf(i), out: 1 }; }); } }
    else if (r.phase === 'out') { const o = r.t < 14 ? 2.2 : 7.5; r.v += (o - r.v) * min(1, dt * .5); r.s -= r.v * dt / r.len; const T = r.path.getTangentAt(clamp(r.s, 0, 1), this._v2); if (r.t > 2.5) { const y = wrap(atan2(-T.x, -T.z) - r.boatYaw); r.spin = (r.spin || 0) + clamp(clamp(y * .9, -.52, .52) - (r.spin || 0), -dt * .4, dt * .4); r.boatYaw += r.spin * dt; } if (r.s <= .02) return this.despawnRaid(true); }
    const B = this.sail(dt, t), d = hyp(B.x - me.x, B.z - me.z), night = c.weather?.night ?? 0; r.boat.group.visible = d < 420; if (d < 200) r.spotted = true; r.row += dt * .42; this.rowers(r); r.boat.glow.visible = night > .12; if (night > .12 && d < 130) { const L = this._v1.copy(r.boat.lamp).applyMatrix4(r.boat.group.matrixWorld); s.lights?.add?.(L.x, L.y, L.z, .8 * clamp((night - .12) * 2.2, 0, 1)); } if (r.v > 1.2 && d < 130 && rnd() < dt * 3) c.rings?.add?.(B.x + sin(r.boatYaw) * 2.6, B.z + cos(r.boatYaw) * 2.6, 1.1, .7, 1.5); if (r.v > 1.2 && d < 90 && rnd() < dt * r.v * 2) c.fx.emit?.(B.x + sin(r.boatYaw) * 2.9 + rr(-.3, .3), B.w + .1, B.z + cos(r.boatYaw) * 2.9 + rr(-.3, .3), rr(-1, 1), rr(.4, 1.2), rr(-1, 1), .10, .6, [.9, .95, 1], .22, 2.2, .4, 5);
    this.notice(r, d, me, playing);
    let free = 0, alarm = 0, aboard = 0; for (const p of r.crew) if (p.state === 'alive') { free++; if (p.alerted && !p.flee) alarm++; if (p.onBoat) aboard++; } r.alarm = alarm; if (alarm) r.fought = 1;
    if (playing && r.phase !== 'sail' && r.phase !== 'out') this.perceive(r, me, dt); this.phase(r, dt, free, aboard, alarm, d); if (this.raid !== r) return; this.chestAt(r, me, t); if (r.fire) this.burn(r, dt, me);
    // who may strike at her now: two at most, one when she is badly hurt. The others go round her and wait for their turn
    const L = r.crew.filter(p => p.state === 'alive' && p.alerted && !p.ranged && !p.flee && !(p.staggerT > 0) && !p.onBoat).sort((a, b) => hyp(a.pos.x - me.x, a.pos.z - me.z) - (a.turn ? 1.5 : 0) - hyp(b.pos.x - me.x, b.pos.z - me.z) + (b.turn ? 1.5 : 0)), most = (s.vitals?.hp ?? 1) < .3 ? 1 : 2; L.forEach((p, i) => { p.turn = i < most; p.slot = i; }); r.fighters = L.length;
    for (const p of r.crew) this.step(p, r, dt, t, me);
    if (alarm && (this.fearT = (this.fearT || 0) - dt) < 0) { this.fearT = 2; for (const H of c.herd?.() || []) if (H.wild && !H.lead && r.crew.some(p => p.alerted && p.state === 'alive' && hyp(H.pos.x - p.pos.x, H.pos.z - p.pos.z) < 16)) H.scare = max(H.scare || 0, 2.2); }
  }
  /** the first she sees of them: a sail, or later their smoke */
  notice(r, d, me, playing) {
    if (!playing || r.noticed > 1) return; const C = this.c.camera, look = (x, z) => { const e = C.matrixWorld.elements, dx = x - C.position.x, dz = z - C.position.z, l = hyp(dx, dz) || 1; return (-e[8] * dx - e[10] * dz) / l > .80; };
    if (r.noticed < 1 && this.torches.seen(look, me)) { r.noticed = 2; r.spotted = true; this.once('torches', 'Lights, walking along the beach. I know everybody here who would do that, and I’m standing in her boots.', 5000) || this.c.toast('Torches by the beach. Them again.', 2600); }
    else if (r.noticed < 1 && (d < 330 && look(r.bx, r.bz) || d < 45) && !this.hidden(C.position.x, C.position.y, C.position.z, r.bx, 2.5, r.bz)) { r.noticed = 1; r.spotted = true; this.once('sail', 'A black sail with a skull on it, coming in. Nobody I know. At least they’re honest about it.', 4200) || (r.phase === 'sail' && this.c.toast(this.missed ? pick([`A sail. ${NUM[r.crew.length]} of them. They are looking for somebody.`, `${NUM[r.crew.length]}, this time. The last ones never came home.`]) : pick(['A sail. Them again.', 'Black sail. Company.', 'They are back, with another chest.']), 3000)); }
    else if (r.fire && r.noticed < 1 && hyp(r.fire.x - me.x, r.fire.z - me.z) < 260 && look(r.fire.x, r.fire.z)) { r.noticed = 2; r.spotted = true; this.once('smoke', 'Smoke by the beach. I did not light that.', 4000) || this.c.toast('Smoke by the beach again.', 2600); }
  }
  /** is the ground, or a rock, between two places */
  hidden(ax, ay, az, bx, by, bz) { const n = min(26, max(4, hyp(bx - ax, bz - az) / 3 | 0)); for (let i = 1; i < n; i++) { const u = i / n; if (height(ax + (bx - ax) * u, az + (bz - az) * u) > ay + (by - ay) * u) return true; } return false; }
  walled(p, me) { const dx = me.x - p.pos.x, dz = me.z - p.pos.z, l = hyp(dx, dz) || 1; for (const o of this.c.solids) { if (o.r < .45 || abs(o.x - p.pos.x) > 30 || abs(o.z - p.pos.z) > 30) continue; const ox = o.x - p.pos.x, oz = o.z - p.pos.z, u = (ox * dx + oz * dz) / l; if (u > .6 && u < l - .4 && abs(ox * dz - oz * dx) / l < o.r * .85 && (o.h ?? 2) > 1.2) return true; } return this.hidden(p.pos.x, p.pos.y + 1.6, p.pos.z, me.x, me.y + 1.1, me.z); }

  /** what they make of her: nothing, a noise in the grass, somebody who should go, an enemy */
  perceive(r, me, dt) {
    if (this.s.keepsakes?.hush || this.s.standing?.sees(r, me, dt)) return;
    const s = this.s, c = this.c, st = s.agility?.stealth?.() ?? 1, ride = c.mode?.() === 'ride', chest = r.chest.visible && !r.mound ? hyp(r.chest.position.x - me.x, r.chest.position.z - me.z) : 99, armed = !!WEAPONS[s.tool]; let near = 99, seen = false;
    for (const p of r.crew) { if (p.state !== 'alive' || p.onBoat || p.alerted || p.hop) continue; const d = hyp(p.pos.x - me.x, p.pos.z - me.z); if (d > 34) { p.sus = max(0, p.sus - dt * .15); continue; } if (((this.frame + p.seatIdx * 3) & 7) === 0 || p.sees === undefined) p.sees = d < 26 && !this.walled(p, me); const front = cos(atan2(me.x - p.pos.x, me.z - p.pos.z) - p.yaw), R = (ride ? 24 : 17) * (.30 + .70 * st) * this.torches.sight(p, me) * (front > .3 ? 1 : front > -.4 ? .55 : .22), k = p.sees ? clamp((R - d) / R, 0, 1) : 0; p.sus = clamp(p.sus + (k > 0 ? (.25 + 1.9 * k) : -.16) * dt, 0, 1); if (p.lassoed > 0) return void this.alertCrew(p.pos, 24); if (p.sus >= 1 && p.sees) { seen = true; near = min(near, d); if (!r.wary) { r.wary = 1; r.press = 0; this.voice(p, .9); c.bang?.(p.pos, 1.9); this.once('seen', 'They have seen me. Hands on hilts, but nobody moves. I could still walk away.', 4400) || c.toast(pick(['They have seen me. Slowly now.', 'All of them are looking at me.']), 2400); } } }
    if (chest < 3.2 && !r.alarm && r.crew.some(p => p.state === 'alive' && !p.onBoat)) { this.alertCrew(r.chest.position, 28); return; }
    if (r.wary && s.standing?.waits(r, me, dt, near)) return;
    if (r.wary) { r.press = clamp((r.press || 0) + (seen && near < 7.5 ? (near < 4.6 ? 1.6 : .55) * (armed ? 1.35 : 1) * (1 - 1.6 * s.ward.k('awe')) : -.35) * dt, -4, 2); if (r.press >= 1.6) { this.alertCrew(me, 26); r.wary = 0; } else if (r.press <= -4) { r.wary = 0; for (const p of r.crew) p.sus = min(p.sus, .3); } }
  }

  /** their plan, step by step. It stands still while they fight */
  phase(r, dt, free, aboard, alarm, dB) {
    if (!alarm && this.s.standing?.plan(r, dt)) return;
    const go = k => { r.phase = k; r.t = 0; }, ashore = r.crew.filter(p => p.state === 'alive' && !p.onBoat); if (alarm && !/sail|out|board/.test(r.phase)) r.t -= dt;
    if (r.phase !== 'sail' && r.phase !== 'out' && free === 0) { r.emptyT += dt; if (r.emptyT > 150 && dB > 60 || r.emptyT > 420 && dB > 22) this.despawnRaid(true); return; }
    if (r.phase === 'land') { if (r.crew.every(p => !p.hop && !p.onBoat || p.state !== 'alive')) go('march'); }
    else if (r.phase === 'march') { const c = r.lug && r.lug.state === 'alive' && !r.lug.alerted ? r.lug : null; r.lug = c || ashore.find(p => !p.alerted && p.kind === 'brute') || ashore.find(p => !p.alerted && !p.torch) || ashore.find(p => !p.alerted) || null; for (const p of ashore) p.lug = p === r.lug; if (r.lug && (hyp(r.lug.pos.x - r.digX, r.lug.pos.z - r.digZ) < 1.7 || r.t > 80)) { for (const p of ashore) p.lug = false; go('bury'); r.dug = 0; } }
    else if (r.phase === 'bury') { if (ashore.some(p => p.digging)) r.dug += dt; const k = r.dug / 27; if (k > .30) { r.mound ??= this.addTreasure(r.digX, r.digZ, false, false, rnd() * TAU, .02); r.mound.moundM.scale.set(lerp(.6, 1, k), lerp(.05, 1, ss(.3, .95, k)), lerp(.6, 1, k)); } if (k >= 1) { r.mound.sticksM.visible = true; r.mound.moundM.scale.set(1, 1, 1); r.chest.visible = false; for (const p of r.crew) p.digging = false; this.s.dirty = true; let x = r.digX + cos(r.a) * 4.4, z = r.digZ + sin(r.a) * 4.4; for (let i = 0; i < 24; i++) { const a = r.a + PI / 2 + rr(-.5, .5) + (i & 1 ? -1 : 1) * i * .26, X = r.digX + cos(a) * 4.6, Z = r.digZ + sin(a) * 4.6; if (this.clearSpot(X, Z, i < 16 ? 2.4 : 1.2)) { x = X; z = Z; break; } } /* a fire with room to sit round it */ this.kindle(r, x, z); go('camp'); } }
    else if (r.phase === 'camp') { if (r.t > r.stay || r.fought && !alarm && r.t > 14) go('board'); }
    else if (r.phase === 'board') { if (r.fire && r.t > 4) this.putOut(r); if (ashore.length === 0 && !alarm) { go('out'); r.v = 0; } else if (r.t > 75 && !alarm) { for (const p of ashore) if (!p.hop) p.hop = { t: 0, out: 0 }; } }
    if (r.fought && !alarm && /march|bury|land/.test(r.phase) && ashore.length && ashore.length <= r.crew.length / 2) go('board'); // half of them are down: whatever is in the chest is not worth it
    if (ashore.length && ashore.every(p => p.flee) && r.phase !== 'board' && r.phase !== 'out') go('board');
  }
  kindle(r, x, z) { const G = campfire(); G.position.set(x, height(x, z), z); this.group.add(G); r.fire = { G, x, z, y: G.position.y, t: 0 }; }
  putOut(r) { const f = r.fire; if (!f) return; this.group.remove(f.G); f.G.traverse(o => { if (o.material?.uniforms) o.material.dispose(); }); r.fire = null; for (let i = 0; i < 7; i++) this.c.fx.emit(f.x + rr(-.3, .3), f.y + .3, f.z + rr(-.3, .3), rr(-.2, .2), .8, rr(-.2, .2), .22, 3.5, [.5, .5, .5], .25, -.1, .3, PUFF); }
  burn(r, dt, me) { const f = r.fire, d = hyp(f.x - me.x, f.z - me.z); f.t += dt; const k = ss(0, 4, f.t); f.G.visible = d < 170; if (d < 150) { for (const o of [f.G.userData.f, f.G.userData.e]) o.material.uniforms.k.value = k; this.s.lights?.add?.(f.x, f.y, f.z, .85 * k); } if (d < 300 && rnd() < dt * 4) this.c.fx.emit(f.x + rr(-.15, .15), f.y + .9, f.z + rr(-.15, .15), rr(-.1, .1), 1.3 + rnd() * .5, rr(-.1, .1), .24, 7, [.36, .35, .34], .24, -.12, .36, PUFF, -99, .5, 1.15); if (d < 40 && rnd() < dt * 7) this.c.fx.emit(f.x + rr(-.2, .2), f.y + .5, f.z + rr(-.2, .2), rr(-.5, .5), 1.3 + rnd(), rr(-.5, .5), .009, 1.6, [4, 1.7, .4], 1, -.25); }
  chestAt(r, me, t) {
    if (this.s.standing?.barter.stow(r)) return;
    const C = r.chest, B = r.boat.group; if (r.chestLooted || r.mound && r.dug / 27 >= 1) { if (!r.chestLooted) C.visible = false; return; } const L = r.crew.find(p => p.lug && p.state === 'alive' && !p.alerted), q = this._v1;
    if (r.phase === 'sail' || r.phase === 'land' && !r.out) { q.set(0, FLOOR + .01, .42).applyMatrix4(B.matrixWorld); C.position.copy(q); C.rotation.set(0, r.boatYaw + PI / 2, 0); C.visible = B.visible; r.out = r.phase === 'land' && r.crew.every(p => !p.onBoat); if (r.out) { C.position.set(r.landX, height(r.landX, r.landZ), r.landZ); } }
    else if (L && L.has) { const y = L.pos.y + (.90 + .012 * sin(t * 9)) * L.tall; C.position.set(L.pos.x + sin(L.yaw) * .40, y - .10, L.pos.z + cos(L.yaw) * .40); C.rotation.set(-.06, L.yaw, 0); C.visible = L.root.visible; }
    else if (r.phase === 'bury') { const k = ss(.05, .5, r.dug / 27); C.position.set(r.digX, height(r.digX, r.digZ) - k * .52, r.digZ); C.rotation.set(0, r.a, 0); C.visible = hyp(r.digX - me.x, r.digZ - me.z) < 120; }
    else { C.position.y = height(C.position.x, C.position.z); C.rotation.x = 0; C.visible = hyp(C.position.x - me.x, C.position.z - me.z) < 120; }
  }

  // ---- one of them ----
  step(p, r, dt, t, me) {
    if (p.onBoat && p.state === 'alive' && !p.hop) { this.seat(p, t); const d = hyp(p.pos.x - me.x, p.pos.z - me.z); p.root.visible = r.boat.group.visible && d < 260; if (p.root.visible) this.animatePirate(p, dt, t, d); return; }
    if (p.carried || p.thrown || p.stowedOn) { p.root.visible = true; return; } const d = hyp(p.pos.x - me.x, p.pos.z - me.z); p.root.visible = d < 170; if (p.lassoed > 0) p.lassoed = max(0, p.lassoed - dt); if (p.stunT > 0) p.stunT = max(0, p.stunT - dt); if (p.guardT > 0) p.guardT -= dt;
    if (p.state === 'alive') { this.ail(p, dt); }
    if (p.state === 'alive') {
      if (p.hop) this.hopping(p, r, dt, t); else {
        if (hyp(p.vel.x, p.vel.z) > .05) { this.shove(p, p.vel.x * dt, p.vel.z * dt); const k = max(0, 1 - 7 * dt); p.vel.x *= k; p.vel.z *= k; }
        if (p.staggerT > 0) { p.staggerT = max(0, p.staggerT - dt); p.v = p.speed = 0; p.windup = p.swingT = p.aimT = 0; } else { if (p.poiseDelay > 0) p.poiseDelay -= dt; else if (p.poise < p.maxPoise) p.poise = min(p.maxPoise, p.poise + 12 * dt); if (p.stunT > 0 || p.lassoed > 0) { p.v = p.speed = p.windup = p.swingT = p.aimT = 0; } else if (p.flee) this.runAway(p, r, dt); else if (p.alerted) this.stepCombat(p, r, dt, me, d); else this.stepRoutine(p, r, dt, t, me, d); }
        this.underHoof(p, dt);
      }
    } else this.lying(p, dt, t);
    if (!p.hop || p.state !== 'alive') this.place(p); if (p.root.visible) this.animatePirate(p, dt, t, d);
  }
  ail(p, dt) {
    const fx = this.c.fx; if (p.poisonT > 0) { p.poisonT = max(0, p.poisonT - dt); p.hp -= 4.5 * dt; if ((p.poisonFxT = (p.poisonFxT || 0) - dt) <= 0) { p.poisonFxT = .6; fx?.emit(p.pos.x + rr(-.25, .25), p.pos.y + 1.15, p.pos.z + rr(-.25, .25), rr(-.2, .2), .7, rr(-.2, .2), .055, .8, [.42, .92, .22], .75, -.15); } }
    if (p.burnT > 0) { p.burnT = max(0, p.burnT - dt); if (this.c.surface(p.pos.x, p.pos.z).water - p.pos.y > .5) p.burnT = 0; p.hp -= 7.5 * dt; if ((p.burnFxT = (p.burnFxT || 0) - dt) <= 0) { p.burnFxT = .12; fx?.emit(p.pos.x + rr(-.22, .22), p.pos.y + rr(.6, 1.4), p.pos.z + rr(-.22, .22), rr(-.25, .25), .85 + rnd() * .55, rr(-.25, .25), .032, .65, [4.2, 1.4, .2], .95, -.25); } } if (p.hp <= 0) this.killPirate(p, null);
  }
  /** a horse at a canter does not go round anybody */
  underHoof(p, dt) { if (this.s.standing?.calm) return;
    p.hoofT = max(0, (p.hoofT || 0) - dt); const H = this.c.mode?.() === 'ride' ? this.c.horse?.() : null; if (!H || p.hoofT > 0 || !(H.speed > 5.2)) return; const dx = p.pos.x - H.pos.x, dz = p.pos.z - H.pos.z; if (hyp(dx, dz) > 1.25) return; p.hoofT = 1.6; const l = hyp(dx, dz) || 1; this.hitByPlayer(p, 9, 16, new V((dx / l + sin(H.yaw)) * 4, .6, (dz / l + cos(H.yaw)) * 4), { poiseDmg: 60, heavy: true }); this.c.jolt?.(.2); }
  hopping(p, r, dt, t) {
    const h = p.hop, B = r.boat.group, i = p.seatIdx, S = SEATS[i % 6], side = i & 1 ? 1 : -1, ca = cos(r.a), sa = sin(r.a), gx = r.landX + ca * (.9 - .55 * (i >> 1)) - sa * side * (1.15 + .5 * (i >> 1)), gz = r.landZ + sa * (.9 - .55 * (i >> 1)) + ca * side * (1.15 + .5 * (i >> 1)); if (h.t < 0) { h.t += dt; if (h.out) this.seat(p, t); return; } h.t += dt / .95; const u = clamp(h.t, 0, 1), k = h.out ? u : 1 - u, a = this._v1.set(S[0], FLOOR, S[1]).applyMatrix4(B.matrixWorld), m = this._v2.set(side * .55, .62, lerp(S[1], 1.7, .7)).applyMatrix4(B.matrixWorld), g = this._v3.set(gx, max(height(gx, gz), waterY(gx, gz, t) - .8), gz), e = ss(0, 1, k); if (!h.out) g.copy(h.g ??= p.pos.clone()); // from where he stands // over the side: from the thwart to the gunwale to the sand
    p.pos.set(0, 0, 0).addScaledVector(a, (1 - e) ** 2).addScaledVector(m, 2 * e * (1 - e)).addScaledVector(g, e * e); p.pos.y += .32 * sin(e * PI); p.air = sin(u * PI); if (u > .3) p.yaw = steer(p.yaw, h.out ? atan2(-ca, -sa) : r.boatYaw, 6, dt); p.root.position.copy(p.pos); p.root.rotation.set(0, p.yaw, 0); if (u >= 1) { p.hop = null; p.air = 0; p.onBoat = !h.out; if (h.out) { p.pos.copy(g); p.pos.y = height(gx, gz); if (this.c.surface(gx, gz).water - p.pos.y > .1) this.c.fx.splash?.(gx, waterY(gx, gz, t), gz, this._v1.set(0, 1, 0), 2, .5); } }
  }
  lying(p, dt, t) {
    p.fallT = min(1, p.fallT + dt * (p.state === 'dead' ? 1.35 : 1.5)); if (p.fallT > .82 && !p.thud) { p.thud = 1; this._dust.x = this._dust.z = 0; if (this.c.surface(p.pos.x, p.pos.z).water - height(p.pos.x, p.pos.z) < .1) { this.c.sound.thud?.(); this.c.fx.dust(p.pos.x, p.pos.y + .08, p.pos.z, this._dust, 6); } else this.c.sound.splash?.(.2); } if (hyp(p.vel.x, p.vel.z) > .05) { this.shove(p, p.vel.x * dt, p.vel.z * dt); const k = max(0, 1 - 4 * dt); p.vel.x *= k; p.vel.z *= k; }
    const S = this.c.surface(p.pos.x, p.pos.z), sub = S.water - S.h; p.deepL = 0; p.pos.y = S.h; if (sub > .38) { if (p.state === 'dead') { p.pos.y = S.water - .20; p.floats = 1; } else { p.deepL = min(sub, .9); p.sinks = p.state === 'ko' && sub > 1.0; p.pos.y = S.water - (p.sinks ? 1.36 + .12 * min(1, p.drownT / 5) : .55); this.stepDrown(p, dt, S); } } else p.drownT = max(0, p.drownT - dt * .5);
    if (p.state === 'ko' && this.raid?.crew.includes(p) && sub < .3) { p.koT = (p.koT || 0) + dt; if (p.koT > 95 && hyp(p.pos.x - this.c.me().x, p.pos.z - this.c.me().z) > 3) { p.state = 'alive'; p.daze = 0; p.hp = max(p.hp, p.maxHp * .35); p.staggerT = 2.6; p.flee = 1; p.thud = 0; p.turn = false; p.poise = p.maxPoise; p.unarmed = p.droppedWep; } } void t;
  }
  stepDrown(p, dt, S) {
    p.drownT += dt; if ((p.bubT = (p.bubT || 0) - dt) <= 0) { p.bubT = .45; this.c.fx?.splash?.(p.pos.x, S.water, p.pos.z, this._v1.set(0, 1, 0), 1.4, .55); this.c.rings?.add?.(p.pos.x, p.pos.z, .55, .8, 1); this.c.sound?.splash?.(.15); for (let k = 0; k < 3; k++) this.c.fx?.emit(p.pos.x + rr(-.25, .25), S.water + .04, p.pos.z + rr(-.25, .25), rr(-.2, .2), .5 + rnd() * .6, rr(-.2, .2), .03, .55, [.85, .95, 1], .7, .4); }
    if (p.drownT < 5) return; p.state = 'dead'; p.drownT = 0; p.fallT = 1; this.dropWeapon(p); this.c.fx?.splash?.(p.pos.x, S.water, p.pos.z, this._v1.set(0, 1, 0), 3, .9); this.c.rings?.add?.(p.pos.x, p.pos.z, 1, .9, 1.4); this.c.sound?.splash?.(.32); this.c.toast?.('Gone under.', 2600); if (this.s.combat?.locked === p) this.s.combat.unlock();
  }

  // ---- on foot ----
  shove(p, dx, dz) { const x = p.pos.x + dx, z = p.pos.z + dz; if (abs(height(x, z) - height(p.pos.x, p.pos.z)) > .6 + hyp(dx, dz) * 1.4) return; p.pos.x = x; p.pos.z = z; this.solid(p); p.pos.y = this.floor(p); }
  floor(p) { const h = height(p.pos.x, p.pos.z), w = offshore(p.pos.x, p.pos.z) > -13 ? waterY(p.pos.x, p.pos.z, this.c.time()) : -99; p.deep = max(0, w - h); return h; }
  /** what stands around him, looked up now and then */
  around(p, dt) { if ((p.nearT -= dt) > 0) return p.near; p.nearT = .4 + rnd() * .2; p.near.length = 0; for (const o of this.c.solids) if (o.r > 0 && abs(o.x - p.pos.x) < 7 && abs(o.z - p.pos.z) < 7 && !((o.top ?? 99) < p.pos.y + .3)) p.near.push(o); return p.near; }
  solid(p) { for (const o of p.near) { const dx = p.pos.x - o.x, dz = p.pos.z - o.z, d = hyp(dx, dz), m = o.r + .32; if (d < m && d > .001) { const e = min(m, d + .12); p.pos.x = o.x + dx / d * e; p.pos.z = o.z + dz / d * e; } } this.s.ranch?.block?.(p.pos, .30); const f = this.raid?.fire; if (f) { const dx = p.pos.x - f.x, dz = p.pos.z - f.z, d = hyp(dx, dz); if (d < .85 && d > .01) { p.pos.x = f.x + dx / d * .85; p.pos.z = f.z + dz / d * .85; } } }
  halt(p, dt, face) { p.v = max(0, p.v - 9 * dt); p.speed = p.v; if (face !== undefined) p.yaw = steer(p.yaw, face, 4.5, dt); if (p.v > .05) { p.pos.x += sin(p.moveYaw) * p.v * dt; p.pos.z += cos(p.moveYaw) * p.v * dt; } p.pos.y = this.floor(p); }
  /** goes to a place round what is in the way. face: where he looks meanwhile. Returns true when he is there */
  go(p, x, z, v, stop, dt, face) {
    const dx = x - p.pos.x, dz = z - p.pos.z, d = hyp(dx, dz); if (d < stop) { this.halt(p, dt, face); return true; } let a = atan2(dx, dz); const L = this.around(p, dt), look = min(d, 2.4); if (p.dodgeT > 0) { p.dodgeT -= dt; a += p.dodge; }
    for (const o of L) { const ox = o.x - p.pos.x, oz = o.z - p.pos.z, u = ox * sin(a) + oz * cos(a), w = ox * cos(a) - oz * sin(a), m = o.r + .55; if (u > 0 && u < look + o.r && abs(w) < m) a += (w > 0 ? -1 : 1) * ss(0, 1, 1 - abs(w) / m) * 1.25 * ss(look + o.r, o.r * .6, u); }
    let mx = sin(a), mz = cos(a); for (const q of this.raid?.crew || []) { if (q === p || q.onBoat || q.state !== 'alive') continue; const sx = p.pos.x - q.pos.x, sz = p.pos.z - q.pos.z, e = hyp(sx, sz); if (e > .01 && e < 1.15) { const k = (1.15 - e) * 1.5; mx += sx / e * k; mz += sz / e * k; } } a = atan2(mx, mz);
    const step = .7, h0 = height(p.pos.x, p.pos.z), rise = b => height(p.pos.x + sin(b) * step, p.pos.z + cos(b) * step) - h0; if (abs(rise(a)) > .62) for (const e of [.5, -.5, 1, -1, 1.5, -1.5]) if (abs(rise(a + e)) < .55) { a += e; break; }
    const slow = 1 - .55 * ss(.35, 1.0, p.deep || 0), want = v * slow * ss(0, 1.1, d - stop + .35); p.v += clamp(want - p.v, -9 * dt, 6 * dt); p.moveYaw = p.v < .4 ? a : steer(p.moveYaw, a, 7, dt); const nx = p.pos.x + sin(p.moveYaw) * p.v * dt, nz = p.pos.z + cos(p.moveYaw) * p.v * dt; if (p.water ? offshore(nx, nz) > 14 : height(nx, nz) < -.85) { p.v = 0; p.speed = 0; return false; } const ox = p.pos.x, oz = p.pos.z; p.pos.x = nx; p.pos.z = nz; this.solid(p); p.pos.y = this.floor(p); p.speed = p.v; p.yaw = steer(p.yaw, face !== undefined ? face : p.moveYaw, 6, dt);
    if (hyp(p.pos.x - ox, p.pos.z - oz) < p.v * dt * .3 && p.v > .5) { if ((p.stuck = (p.stuck || 0) + dt) > .5) { p.stuck = 0; p.dodge = (rnd() < .5 ? 1 : -1) * rr(.9, 1.5); p.dodgeT = rr(.6, 1.2); } } else p.stuck = 0; if (p.deep > .12 && p.v > .8 && rnd() < dt * 4) this.c.rings?.add?.(p.pos.x, p.pos.z, .5, .6, .9); return false;
  }

  stepRoutine(p, r, dt, t, me, d) {
    if (this.s.standing?.guide(p, r, dt, t, me, d)) return;
    p.digging = false; p.do = null; const i = p.seatIdx, at = (x, z) => atan2(x - p.pos.x, z - p.pos.z), toMe = at(me.x, me.z); p.has = p.lug && (p.has || hyp(r.chest.position.x - p.pos.x, r.chest.position.z - p.pos.z) < 1.0);
    if (r.wary && p.sus > .55 && d < 22 && !p.lug) { p.do = 'wary'; return this.halt(p, dt, toMe); }
    if (p.sus > .35 && !p.lug) { p.do = 'peer'; if (!p.hm) { p.hm = 1; this.voice(p, .3); } return this.halt(p, dt, toMe); } if (p.sus < .1) p.hm = 0;
    if (p.invest) { const q = p.invest; q.t -= dt; if (q.t <= 0) p.invest = null; else if (hyp(q.x - p.pos.x, q.z - p.pos.z) > 1.3 && !q.look) return void this.go(p, q.x, q.z, 1.5, 1.2, dt); else { q.look += dt; p.do = 'search'; this.halt(p, dt, p.yaw + sin(q.look * 1.7) * .9 * dt * 6); if (q.look > 4) p.invest = null; return; } }
    if (r.phase === 'land') { p.do = i === 0 ? null : 'scan'; return this.halt(p, dt, atan2(-cos(r.a), -sin(r.a)) + sin(t * .3 + i) * .4); }
    if (r.phase === 'march') {
      if (p.lug) { if (!p.has) return void this.go(p, r.chest.position.x, r.chest.position.z, 1.9, .75, dt); return void this.go(p, r.digX, r.digZ, 1.45, .5, dt); }
      const L = r.lug || p, k = 1 + i, f = L === p ? 0 : 1, a = atan2(r.digX - r.landX, r.digZ - r.landZ), sd = (k & 1 ? 1 : -1) * (1.1 + .5 * (k >> 1)), bk = k === 2 ? -3.2 : k === 3 ? 2.6 : 1.5 + k * .7; if (!f) return void this.go(p, r.digX, r.digZ, 1.6, 1, dt); return void this.go(p, L.pos.x - sin(a) * bk + cos(a) * sd, L.pos.z - cos(a) * bk - sin(a) * sd, hyp(L.pos.x - p.pos.x, L.pos.z - p.pos.z) > 7 ? 2.6 : 1.65, .7, dt);
    }
    if (r.phase === 'bury') {
      const men = this.torches.last(r.crew.filter(q => q.state === 'alive' && !q.alerted && !q.onBoat)), n = men.indexOf(p); if (n === 0 || n === 1 && men.length > 3) { const a = r.a + (n ? 1 : -1) * 1.25, x = r.digX + cos(a) * 1.28, z = r.digZ + sin(a) * 1.28; if (this.go(p, x, z, 1.7, .4, dt, hyp(x - p.pos.x, z - p.pos.z) < 1 ? at(r.digX, r.digZ) : undefined)) { p.digging = true; const u = (t + n * .7) % 1.5; if (d < 45 && u < .62 && u > .55 && !p.dg) { p.dg = 1; this.c.fx.dust(r.digX + rr(-.4, .4), height(r.digX, r.digZ) + .1, r.digZ + rr(-.4, .4), this._dust, 4.2); if (d < 34) this.c.sound.burst?.(950, .11, .06 * ss(34, 6, d), 'bandpass', 1.2, 420); } if (u > .7) p.dg = 0; } return; }
      const a = r.a + 1.6 + n * 1.9 + sin(t * .05 + n) * .5; if (this.go(p, r.digX + cos(a) * (4.4 + n * .5), r.digZ + sin(a) * (4.4 + n * .5), 1.3, .9, dt, undefined)) { p.do = n % 2 ? 'scan' : 'stand'; this.halt(p, dt, at(r.digX, r.digZ) + PI); } return;
    }
    if (r.phase === 'camp' && r.fire) {
      const men = this.torches.last(r.crew.filter(q => q.state === 'alive' && !q.alerted && !q.onBoat)), n = men.indexOf(p); if (n < min(3, men.length - 1)) { const a = .6 + n * 1.35, x = r.fire.x + cos(a) * 1.55, z = r.fire.z + sin(a) * 1.55; if (this.go(p, x, z, 1.5, .4, dt)) { this.halt(p, dt, at(r.fire.x, r.fire.z)); p.do = n === 0 ? 'warm' : (t * .11 + n * .5) % 1 < .6 ? 'talk' : 'warm'; if (p.do === 'talk' && rnd() < dt * .35) this.voice(p, .22 + rnd() * .2); } return; }
      if ((p.patrolT = (p.patrolT || 0) - dt) < 0) { p.patrolT = rr(9, 15); const q = rnd(); p.px = lerp(r.landX, r.digX, q) + rr(-6, 6); p.pz = lerp(r.landZ, r.digZ, q) + rr(-6, 6); if (height(p.px, p.pz) < .3) { p.px = r.digX; p.pz = r.digZ + 4; } } if (this.go(p, p.px, p.pz, 1.25, 1, dt)) p.do = 'scan'; return;
    }
    if (r.phase === 'board' || r.phase === 'out') return this.toBoat(p, r, dt, 1.9); this.halt(p, dt);
  }
  toBoat(p, r, dt, v) { p.water = 1; const side = p.seatIdx & 1 ? 1 : -1, x = r.landX - sin(r.a) * side * 1.2 + cos(r.a) * .4, z = r.landZ + cos(r.a) * side * 1.2 + sin(r.a) * .4; if (r.phase === 'out') { if (hyp(p.pos.x - r.bx, p.pos.z - r.bz) > 6) return this.halt(p, dt); } if (this.go(p, x, z, v, .9, dt)) { p.water = 0; p.hop = { t: 0, out: 0 }; } }
  /** he has had enough: to the boat, and no looking back */
  runAway(p, r, dt) { p.alerted = false; p.windup = p.swingT = p.aimT = 0; p.do = 'run'; this.toBoat(p, r, dt, p.spd * .95); }

  // ---- fighting ----
  stepCombat(p, r, dt, me, d) {
    const c = this.c, ready = c.playing() && !this.s.rest; if (d > 45 || !ready) { p.calmT += dt; if (p.calmT >= (ready ? 12 : 5)) { p.alerted = false; p.windup = p.aimT = p.calmT = 0; p.sus = .3; return; } } else p.calmT = 0; p.atkCd = max(0, p.atkCd - dt);
    if (p.blindT > 0) { p.blindT -= dt; p.windup = p.swingT = p.aimT = 0; p.atkCd = max(p.atkCd, .5); return this.halt(p, dt, p.yaw + sin(p.blindT * 2.3) * 1.4); } // all he sees is gold
    if (p.flinch > 0) { p.flinch -= dt; p.swingT = 0; return this.halt(p, dt); } if (p.hp < p.maxHp * (.30 + .8 * this.s.ward.k('awe')) && p.kind !== 'brute' && !p.brave) { if (rnd() < .5 + 1.4 * this.s.ward.k('awe') && r.phase !== 'sail') { p.flee = 1; this.voice(p, .9); this.once('flee', 'That one has had enough. Off to the boat.', 3000); return; } p.brave = 1; }
    const to = atan2(me.x - p.pos.x, me.z - p.pos.z);
    if (p.ranged) return this.shoot(p, r, dt, me, d, to, ready);
    if (p.swingT > 0) { const was = p.swingT; p.swingT = max(0, p.swingT - dt); const e = STRIKE - p.swingT; if (STRIKE - was < .10) this.shove(p, sin(p.yaw) * 2.6 * dt, cos(p.yaw) * 2.6 * dt); if (!p.landed && e >= HIT_AT) { p.landed = true; this.strike(p, me, ready); } if (p.swingT <= 0) { if (p.comboN < 1 && rnd() < (ARCH[p.kind].combo || 0) && d < p.range + .6 && p.flinch <= 0 && !(p.staggerT > 0)) { p.comboN++; p.alt = !p.alt; p.windup = p.windupDur = ARCH[p.kind].wind * .66; } else { p.comboN = 0; p.atkCd = rr(1.6, 2.8) * (p.kind === 'brute' ? 1.25 : 1); p.recover = .35; } } p.speed = p.v = 0; return; }
    if (p.windup > 0) { p.windup -= dt; if (p.windup > p.windupDur * .28) p.yaw = steer(p.yaw, to, 5, dt); this.halt(p, dt); if (p.windup <= 0) { p.windup = 0; p.swingT = STRIKE; p.landed = false; c.sound.burst?.(moveOf(p.wep) === 'chop' ? 520 : 920, .13, .14, 'bandpass', 1.3, 420); } return; }
    if (p.recover > 0) { p.recover -= dt; return this.halt(p, dt); }
    const far = abs((me.y ?? 0) - p.pos.y) > 1.9; if (p.turn && p.atkCd <= 0 && ready && !far) { if (d <= p.range * .92) { if (r.t0 - (r.blow ?? -9) < .75) return this.halt(p, dt, to); r.blow = r.t0; p.windup = p.windupDur = ARCH[p.kind].wind; p.comboN = 0; p.alt = rnd() < .4; if (d < 14) this.voice(p, .35); return; } return void this.go(p, me.x, me.z, p.spd * (d > 5 ? 1 : .8), p.range * .82, dt, d < 6 ? to : undefined); }
    // waiting for his turn: out of her reach, spread round her, never two in one place
    const n = max(1, r.fighters), base = r.ring ??= to + PI, slot = p.turn ? wrap(to + PI) : base + (p.slot - 1) / n * TAU * .8 + sin(this.frame * .004 + p.n) * .3, R = p.turn ? p.range + 1.1 : 4.2 + (p.slot % 2) * .7; if ((this.frame & 63) === 0) r.ring = null; if (rnd() < dt * .25) p.strafeDir *= -1; const g = slot + (p.turn ? p.strafeDir * .5 : 0), x = me.x + sin(g) * R, z = me.z + cos(g) * R; this.go(p, x, z, hyp(x - p.pos.x, z - p.pos.z) > 3 ? p.spd * .85 : 1.35, .5, dt, to);
  }
  strike(p, me, ready) {
    const d = hyp(me.x - p.pos.x, me.z - p.pos.z), to = atan2(me.x - p.pos.x, me.z - p.pos.z), arc = moveOf(p.wep) === 'thrust' ? .42 : moveOf(p.wep) === 'chop' ? .60 : 1.0; if (!ready || d > p.range + .35 || abs(wrap(p.yaw - to)) > arc || abs((me.y ?? 0) - p.pos.y) > 2.2) return; const b = this.s.combat?.interceptHit?.(p, p.dmg / 100); if (b === 'parry') { p.poise = 0; p.staggerT = 4; p.windup = p.swingT = 0; p.atkCd = 2.4; } else if (b && b.blocked) this.s.vitals?.hurt?.(b.dmg, p.pos, { blocked: true }); else this.s.vitals?.hurt?.(p.dmg / 100, p.pos);
  }
  /** those who shoot keep away from her, and do not shoot their own people in the back */
  shoot(p, r, dt, me, d, to, ready) {
    if (p.aimT > 0) { this.halt(p, dt); p.yaw = steer(p.yaw, to, 3.4, dt); p.aimT += dt; if (p.aimT > ARCH[p.kind].wind) { p.aimT = 0; p.atkCd = p.ranged === 'bolt' ? rr(3.0, 3.9) : rr(2.2, 3.1); p.loadT = p.ranged === 'bolt' ? 1.5 : .8; if (ready && d < 38 && abs(wrap(p.yaw - to)) < .3) this.fireShot(p, me); } return; }
    if (p.loadT > 0) { p.loadT -= dt; if (d > 5) return this.halt(p, dt, to); } if (((this.frame + p.seatIdx * 5) & 15) === 0 || p.line === undefined) p.line = !this.walled(p, me) && !r.crew.some(q => { if (q === p || q.state !== 'alive' || q.onBoat) return false; const ox = q.pos.x - p.pos.x, oz = q.pos.z - p.pos.z, u = ox * sin(to) + oz * cos(to); return u > 0 && u < d && abs(ox * cos(to) - oz * sin(to)) < .55; });
    if (d < 8.5) { const b = to + PI + p.strafeDir * .45, x = p.pos.x + sin(b) * 5, z = p.pos.z + cos(b) * 5; if (height(x, z) < .1) p.strafeDir *= -1; return void this.go(p, x, z, p.spd * (d < 5 ? .95 : .7), .4, dt, d < 5 ? undefined : to); } if (d > 19 || !p.line) { const b = to + PI + p.strafeDir * .55, R = clamp(d - 2, 10, 15); return void this.go(p, me.x + sin(b) * R, me.z + cos(b) * R, d > 19 ? p.spd : 1.8, .6, dt, d > 22 ? undefined : to); }
    if (p.atkCd <= 0 && ready) { p.aimT = .01; return; } if (rnd() < dt * .3) p.strafeDir *= -1; this.go(p, p.pos.x + cos(to) * p.strafeDir * 3, p.pos.z - sin(to) * p.strafeDir * 3, .9, .3, dt, to);
  }

  // ---- how it looks ----
  /** a slip of paper with a line of ink on it, as long as he can go on. Only while they fight. On his knees the ink is red */
  updateBar(p) {
    const st = p.staggerT > 0, show = p.state === 'alive' && !p.onBoat && !p.carried && !p.flee && (p.alerted && (p.hp < p.maxHp - .5 || this.s.combat?.locked === p) || st); p.bar.visible = show; if (!show) return; const h = Math.round(clamp(p.hp / p.maxHp, 0, 1) * 96), q = Math.round((st ? 0 : clamp(p.poise / p.maxPoise, 0, 1)) * 24), k = h * 1e3 + q * 10 + st; if (p.barK === k) return; p.barK = k; const g = p.barCv.getContext('2d'), n = p.seatIdx * 1.7, X = i => 16 + i, Y = i => 14 + sin(i * .11 + n) * 1.3 + sin(i * .37 + n) * .6; g.clearRect(0, 0, 128, 32);
    g.fillStyle = 'rgba(244,232,204,.97)'; g.beginPath(); for (let i = 0; i <= 28; i++) g.lineTo(6 + i * 4.15, 4 + 1.5 * sin(i * 2.3 + n) + sin(i * 5.1)); for (let i = 28; i >= 0; i--) g.lineTo(6 + i * 4.15, 28 + 1.4 * sin(i * 1.9 + n) + sin(i * 4.3)); g.fill(); const line = (a, b, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = a; i <= b; i += 3) g.lineTo(X(i), Y(i)); g.stroke(); }; line(0, 96, 1, 'rgba(60,44,32,.35)'); if (h) line(0, h, 5.5, st ? '#8c2a1c' : '#2b211a');
    g.strokeStyle = 'rgba(43,33,26,.75)'; g.lineWidth = 1.4; for (let i = 0; i < q; i += 2) { g.beginPath(); g.moveTo(X(i * 4) + 1, 25.5); g.lineTo(X(i * 4) + 2.6, 21.5); g.stroke(); } p.barTex.needsUpdate = true;
  }
  /** rowers' hands lead, the oars follow */
  rowers(r) { const B = r.boat; for (const p of r.crew) { const S = SEATS[p.seatIdx % 6]; if (!S[2]) continue; const k = p.seatIdx, on = p.rowing && p.onBoat && p.mate?.oar && p.state === 'alive'; for (const e of [0, 1]) { if (!on) { if (p.oarK !== 0) oar(B, k * 2 + e, null); } else { const [z, y] = p.mate.oar, a = this._v3.set((e ? 1 : -1) * .16 * p.tall, FLOOR + y * p.tall, S[1] - z * p.tall); a.pin = S[1] + (S[1] > -.6 ? -.30 : -.30); oar(B, k * 2 + e, a); } } p.oarK = on ? 1 : 0; } }
  /** also called by whoever carries him. d: how far from her, for how finely */
  animatePirate(p, dt, t, d = 2) {
    const M = p.mate; if (!M || p.gone) return; const near = d < 14 || p.alerted && d < 28, skip = near ? 1 : d < 40 ? 2 : d < 80 ? 3 : 5; p.dtA = (p.dtA || 0) + dt; if ((this.frame + p.seatIdx) % skip && !p.carried && !p.stowedOn) return; dt = min(.1, p.dtA); p.dtA = 0; M.detail(hyp(d, 0)); M.shown.wep = p.droppedWep ? 0 : 1; M.shown.spade = 0; M.shown.arrow = p.kind === 'crossbow' && p.state === 'alive' && !(p.loadT > 0) ? 1 : 0; M.draw = 0; M.shut = 0; M.frown = p.alerted ? .85 : .15; M.eyeAt = null; M.speed = p.speed / p.tall; this.pose(p, M, dt, t, d); this.s.standing?.barter.yard.pose(p, M); this.torches.hold(p, M, t); M.follow(dt); this.torches.place(p, M); this.updateBar(p); this.gleam(p, M); this.ropes(p, M);
  }
  /** just before a blow falls the steel catches the light. That is when to raise the guard */
  gleam(p, M) { const w = p.state === 'alive' && p.windup > 0 && p.windup < .26; p.glint.visible = w; if (!w) return; const u = 1 - p.windup / .26, k = (.20 + sin(u * PI) * .42) / p.tall, L = p.wep === 'pike' ? .92 : /axe|mattock/.test(p.wep) ? .34 : .62; p.glint.scale.set(k, k, 1); p.glint.position.set(0, L, 0).applyQuaternion(M.G[0].q).add(M.G[0].p); }
  ropes(p, M) { if (!p.ropes) return; const [a, b] = p.ropes; a.visible = b.visible = p.state === 'tied' || p.state === 'dead'; if (!a.visible) return; a.position.set(0, .165, .000).applyQuaternion(M.chest.quaternion).add(M.chest.position); a.quaternion.copy(M.chest.quaternion); const L = M.J.LeftFoot.p, R = M.J.RightFoot.p, K = this._v1.copy(M.J.LeftLeg.p).add(M.J.RightLeg.p).multiplyScalar(.5); b.position.copy(L).add(R).multiplyScalar(.5); b.quaternion.setFromUnitVectors(this._v2.set(0, 1, 0), K.sub(b.position).normalize()); b.position.addScaledVector(this._v2.set(0, 1, 0).applyQuaternion(b.quaternion), .07); }
  pose(p, M, dt, t, d) {
    const n = p.n, r = this.raid, tied = p.state === 'tied' || !!p.ropes; if (p.carried || p.stowedOn || p.thrown) return M.sack(t, n, !!p.stowedOn, tied); if (p.state === 'dead') return tied ? M.bound(1, 0, n, 0) : M.fall(p.floats ? 1 : p.fallT, p.floats ? -1 : p.fallWay || 1, n, t, true); if (p.state === 'ko' && p.sinks && p.deepL > 0) return M.drowning(t, n); if (p.state === 'ko') return M.fall(p.fallT, p.fallWay || -1, n, t, false); if (p.state === 'tied') return p.deepL > 0 ? M.bound(1, t * 1.6, n, .1) : M.bound(p.fallT, t, n, 0);
    if (p.hop && (p.hop.t >= 0 || !p.onBoat)) { M.begin('hop', 'ground'); M.plant = null; const a = p.air || 0; M.hips.position.set(0, .93 - .16 * a, 0); M.hips.rotation.set(.22 * a, 0, 0); M.torso.rotation.set(.25 * a, 0, 0); M.head.rotation.set(.1, 0, 0); for (const i of [0, 1]) { const s = i ? 1 : -1; M.foot(i, new V(s * .12, .10 + (i ? .34 : .20) * a, (i ? .26 : -.10) * a), new V(s * .2, .1, 1), .25 * a); M.swing(i, .7 * a, .8, .3 + .4 * a); } M.settle = .18; M.shown.wep = 0; return; }
    if (p.onBoat) { M.seat(THWART / p.tall, t, p.rowing ? (r.row + p.seatIdx * .0) % 1 : null, n); return; } M.deep = (p.deep || 0) / p.tall; if (p.staggerT > 0) { p.kn = min(1, (p.kn || 0) + dt * 3); return M.kneel(t, min(p.kn, ss(0, .5, p.staggerT))); } p.kn = 0;
    M.dir = p.v > .3 ? clamp(wrap(p.moveYaw - p.yaw), -PI, PI) : 0; M.walk(dt, p.v / p.tall, t); if (p.lassoed > 0) return M.caught(t); if (M.deep > 1.05) { M.shown.wep = 0; return; } const me = this.c.me(), at = this._v3.set(me.x, me.y + 1.5, me.z), hold = !p.droppedWep;
    if (p.digging) { M.walk(0, 0, t); return M.dig(t + (p.seatIdx % 2) * .7); } if (p.lug && p.has) return M.lug(t); if (p.do === 'run' || !hold) { if (p.sus > .5) M.lookTo(at, .4); return; }
    if (p.blindT > 0 && !(p.flinch > 0)) { M.wipe(.5 + .10 * sin(t * 9)); M.torso.rotation.x += .16; M.shut = 1; return; }
    if (p.alerted) { M.lookTo(at, 1); if (p.flinch > 0) { M.carryWeapon(p, 1); return M.recoil(p.hitFrom || 0, ss(0, .42, p.flinch)); } if (p.aimT > 0) return M.aim(clamp(p.aimT / ARCH[p.kind].wind, 0, 1), clamp(atan2(me.y + 1 - p.pos.y - 1.4, d) + d * .012, -.5, .6)); if (p.loadT > 0) return M.reload(1 - p.loadT / (p.ranged === 'bolt' ? 1.5 : .8)); if (p.windup > 0) return M.strike(-clamp(p.windup / p.windupDur, 0, 1), p.alt); if (p.swingT > 0) { const e = STRIKE - p.swingT; return M.strike(e < .06 ? .10 + e / .06 * .20 : .30 + (e - .06) / (STRIKE - .06) * .32, p.alt); }; if (p.recover > 0) return M.strike(lerp(1, .62, p.recover / .35), p.alt); M.carryWeapon(p, 1); if (p.guardT > 0) { M.torso.rotation.x -= .14; M.hold(0, new V(.02, .31, .34), M.blockFrame(), 'axe', new V(-.75, -.58, -.22)); M.act += '|parry'; M.settle = .06; } return; }
    if (p.par) return this.s.standing.parley.pose(p, M, dt, t, d, at);
    if (p.do === 'wary') { M.lookTo(at, 1); return M.carryWeapon(p, 1); } if (p.do === 'peer') { M.lookTo(at, .9); M.torso.rotation.x += .06; return M.carryWeapon(p, .3); } if (p.do === 'search') { M.carryWeapon(p, .6); M.torso.rotation.x += .20; M.hips.position.y -= .05; M.head.rotation.x += .12; M.head.rotation.y += sin(t * 2.1) * .5; return; }
    if (p.do === 'warm') return M.warm(t + n); M.carryWeapon(p, 0); if (p.do === 'talk') M.talk(t, n); else if (p.do === 'scan' && !p.ranged && moveOf(p.wep) !== 'chop') M.scan(t + n); else if (p.do === 'stand' || p.do === 'scan') { M.head.rotation.y += sin(t * .5 + n) * .55; const u = (t * .06 + n) % 1; if (u < .10 && !p.ranged) M.wipe(u / .10); }
  }

  // ---- what she can do with them ----
  actions(near) {
    this.torches.actions(near);
    const s = this.s, c = this.c; for (const w of this.drops) if (!(s.items[w.id] > 0)) near(w.x, w.z, 2.1, 'Pick up ' + w.name, () => { const i = this.drops.indexOf(w); if (i < 0) return; this.drops.splice(i, 1); this.group.remove(w.m); s.lootcard.take(() => s.add(w.id, 1)); const slot = isCrossbow(w.id) || isBow(w.id) ? 'ranged' : 'weapon'; if (s.ward?.equip && !s.ward.equipped?.(slot)) s.ward.equip(w.id); c.sound.rustle?.(); c.sound.chime?.(.12); s.save(); });
    for (const p of this.all()) if (p.state !== 'alive' && !p.looted && !p.carried && !p.stowedOn && !p.thrown) near(p.pos.x, p.pos.z, 2.0, 'Loot pirate', () => { s.busy = .5; s.hands.take(p.pos.x, p.pos.y + .22, p.pos.z, () => this.loot(p)); });
    const r = this.raid; if (r && !this.opening && r.chest.visible && !r.chestLooted && !/sail|land/.test(r.phase) && !(r.lug && r.lug.has && r.lug.state === 'alive')) { const { x, z } = r.chest.position; if (!r.crew.some(p => p.state === 'alive' && !p.onBoat && hyp(p.pos.x - x, p.pos.z - z) < 12)) near(x, z, 2.5, 'Open pirate chest', () => this.openChest(r.chest, x, r.chest.position.y, z, () => this.lootCrewChest(r))); }
    if (!this.opening) for (const m of this.treasures) if (m.full) near(m.x, m.z, 2.6, 'Open pirate chest', () => this.openChest(m.chestM, m.x, m.y, m.z, () => this.lootTreasure(m)));
    for (const m of this.treasures) if (!m.dug && !(r && r.mound === m && r.phase === 'bury')) near(m.x, m.z, 2.6, s.items.shovel > 0 ? 'Dig up treasure' : 'Needs a spade', () => { if (!s.items.shovel) return c.toast('Crossed sticks over fresh sand. I need a spade.', 2800); s.spade(m.x, m.z, () => this.unearthTreasure(m)); });
  }
  /** what he had on him, and the one thing she would like to have of what he wears. It is gone from him then */
  loot(p) { if (!p.looted) this.s.lootcard.take(() => this.pockets(p), { title: p.look?.man === false ? 'From her pockets' : 'From his pockets' }); }
  pockets(p) {
    const s = this.s, c = this.c; p.looted = true; const w = p.lootWeapon; if (!p.droppedWep && w && !s.keeps(w)) s.add(w, 1); p.droppedWep = true;
    if (p.mate) { const L = worn(p.mate).filter(([, id]) => LOOKS.has(id) && !s.keeps(id)), ex = L.filter(([, id]) => EXCLUSIVE.includes(id)); if (L.length && rnd() < (ex.length ? .85 : .6)) { const [slot, id] = pick(ex.length ? ex : L); this.giveCloth(id); this.crew.take(p.mate, slot); } }
    if (p.kind === 'crossbow') s.add('bolts', 4 + ((rnd() * 4) | 0)); else if (p.kind === 'archer') s.add('arrows', 4 + ((rnd() * 3) | 0)); if (rnd() < .72) s.add('bandage', 1); if (rnd() < .65) s.add('cloth', 1); const g = 1 + ((rnd() * 3) | 0) + (rnd() < 3 * s.ward.k('luck') ? 1 : 0); s.add('gold', g);
    const m = this.treasures.find(m => !m.dug && !m.seen); if (m && rnd() < .5) { m.seen = true; s.lootcard.note({ name: 'Scrap of a map', icon: SCRAP, say: 'With a cross on it.' }); } c.sound.rustle?.(); s.save();
  }
  marks(add) { const r = this.raid; if (r && r.spotted) add('boat', r.bx, r.bz, 'Pirate boat', '#ff8a5a', 3); for (const m of this.treasures) if ((!m.dug || m.full) && m.seen) add('x', m.x, m.z, m.full ? 'Shut chest' : 'Buried treasure', '#ffd27a', 2); }
  mapMarks() { const L = [], r = this.raid; if (r && r.spotted) L.push({ k: 'boat', x: r.bx, z: r.bz, name: 'Pirate boat' }); for (const m of this.treasures) if ((!m.dug || m.full) && m.seen) L.push({ k: 'x', x: m.x, z: m.z, name: m.full ? 'Shut chest' : 'Buried treasure' }); return L; }

  // ---- kept ----
  data() {
    const f = x => +x.toFixed(1), r = this.raid, T = this.treasures.filter(m => !(r && r.mound === m && r.phase === 'bury')), D = { nextDay: this.nextDay, lastAngles: this.lastAngles.map(a => +a.toFixed(3)), treasures: T.map(m => ({ x: f(m.x), z: f(m.z), yaw: +(m.yaw || 0).toFixed(2), dug: m.dug ? 1 : 0, seen: m.seen ? 1 : 0, ...(m.full ? { full: 1 } : {}) })) }; if (this.due) D.due = +this.due.toFixed(3); if (this.found.size) D.fd = [...this.found]; D.n = this.strength; D.mi = this.missed; if (r?.phase === 'out') { [D.n, D.mi] = this.outcome(r); D.nextDay = max(D.nextDay, this.dayNum() + 3); D.due = 0; }
    if (r && r.phase !== 'out') D.raid = { fi: r.fire ? [f(r.fire.x), f(r.fire.z)] : 0, a: +r.a.toFixed(4), r: f(r.r), l: [f(r.landX), f(r.landZ)], d: [f(r.digX), f(r.digZ)], ph: r.phase, t: f(r.t), s: +r.s.toFixed(3), dug: f(r.dug || 0), ch: r.chestLooted ? 1 : 0, c: [f(r.chest.position.x), f(r.chest.position.z)], m: r.mound ? T.indexOf(r.mound) : -1, fo: r.fought ? 1 : 0, no: r.noticed, crew: r.crew.filter(p => !p.carried && !p.stowedOn && !p.thrown).map(p => ({ k: p.kind, q: p.look, w: p.wep, l: p.lootWeapon, x: f(p.pos.x), z: f(p.pos.z), y: +p.yaw.toFixed(2), hp: Math.round(p.hp), st: p.state, b: p.onBoat ? 1 : 0, lo: p.looted ? 1 : 0, off: p.mate ? p.mate.L.filter(e => e.off).map(e => e.slot) : [], dw: p.droppedWep ? 1 : 0, fl: p.flee ? 1 : 0 })) }; return D;
  }
  load(d) {
    if (!d || typeof d !== 'object') return; if (Number.isFinite(+d.nextDay)) this.nextDay = max(1, +d.nextDay | 0); this.due = Number.isFinite(+d.due) ? +d.due : 0; this.strength = Number.isFinite(+d.mi) ? clamp(+d.n | 0, 2, 6) : 2; this.missed = clamp(+d.mi | 0, 0, 99); this.found = new Set(Array.isArray(d.fd) ? d.fd.filter(q => typeof q === 'string').slice(0, 200) : []); if (Array.isArray(d.lastAngles)) this.lastAngles = d.lastAngles.filter(Number.isFinite).slice(-8); for (const m of this.treasures) this.group.remove(m.mesh); this.treasures = []; this.opening = null; if (Array.isArray(d.treasures)) for (const q of d.treasures.slice(0, 40)) if (q && Number.isFinite(+q.x) && Number.isFinite(+q.z)) this.addTreasure(+q.x, +q.z, !!q.dug, !!q.seen, Number.isFinite(+q.yaw) ? +q.yaw : 0, 1, !!q.full); this.saved = d.raid && Array.isArray(d.raid.crew) && d.raid.crew.length ? d.raid : null;
  }
  /** a raid she left in the middle goes on where it was; nobody attacks in the first moment */
  resume() {
    const q = this.saved; this.saved = null; try {
      const r = this.start({ a: q.a, r: q.r, landX: q.l[0], landZ: q.l[1], digX: q.d[0], digZ: q.d[1] }, q.crew.map(p => p.k), { crew: q.crew }); r.phase = q.ph === 'land' ? 'march' : q.ph; r.s = q.ph === 'sail' ? min(q.s, .6) : 1; r.t = q.t; r.dug = q.dug; r.fought = q.fo; r.noticed = q.no; r.chestLooted = !!q.ch; r.out = 1; r.boatYaw = atan2(-cos(q.a), -sin(q.a)); if (q.m >= 0) r.mound = this.treasures[q.m] || null; r.chest.position.set(q.c[0], height(q.c[0], q.c[1]), q.c[1]); if (q.ch) this.emptied(r.chest); if (r.phase === 'bury') r.mound = null, r.dug = 0; if (r.phase === 'camp') this.kindle(r, q.fi?.[0] ?? r.digX + cos(r.a) * 4.4, q.fi?.[1] ?? r.digZ + sin(r.a) * 4.4);
      r.crew.forEach((p, i) => { const o = q.crew[i]; p.hp = min(p.maxHp, o.hp); p.state = ['ko', 'tied', 'dead'].includes(o.st) ? o.st : 'alive'; p.onBoat = q.ph === 'sail' || !!o.b && q.ph === 'board'; p.looted = !!o.lo; p.droppedWep = !!o.dw; p.flee = o.fl; p.yaw = o.y; if (!p.onBoat) p.pos.set(o.x, height(o.x, o.z), o.z); if (p.state !== 'alive') { p.fallT = 1; p.thud = 1; } if (p.state === 'tied') this.bind(p); p.atkCd = 3; this.place(p); });
    } catch (e) { console.warn('raid', e.message); if (this.raid) this.despawnRaid(true); }
  }
}
