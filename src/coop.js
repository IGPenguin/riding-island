// A house for hens, on four legs: up the ramp at dusk, one after the other, out again in the morning. Behind a shut hatch no wild dog gets at them,
// and the eggs lie in three boxes on the side. And, all over the island, nests of the hens that never had a house.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore, fresh, share, CONE } from './island.js';
import { pathAt, reserved } from './shade.js';
import { grassAt } from './world.js';
import { board, post, pieces, mats, heap } from './stablework.js';
import { palmThatch } from './landcamp.js';
import { timber } from './landwood.js';
import { wipe } from './landpack.js';
import { dice } from './rock.js';
const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), { sin, cos, min, max, abs, PI, atan2, hypot: hyp } = Math, damp = THREE.MathUtils.damp, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a);
const W = .78, D = .56, FL = .55, WH = .66, RY = FL + WH + .36, HX = -.27, RUN = 1.30, BOX = [-.333, 0, .333], FULL = 3, NEED = { boards: 8, fronds: 6 }, COME = 16; // half width, half depth, floor, wall, ridge, hatch, length of the ramp
const LOOK = 0, SIT = 6, EAT = 7, FLEE = 8;
/** all of the wood. fy: how high the ground is at the foot of the ramp */
function wood(fy) {
  let k = 1; const L = [], stick = (a, b, r) => L.push(timber([a, a.clone().lerp(b, .5).add(v(.006, -.006, .004)), b], t => r * (1.05 - .15 * t), { seg: 6, rings: 4, seed: ++k, col: () => .95, cap: [1, 1] })), wall = (a, b, h = .158) => L.push(board(a, b, h, .022, ++k)), flat = (a, b, w) => L.push(board(a, b, .024, w, ++k));
  for (const x of [-1, 1]) for (const z of [-1, 1]) L.push(post(x * (W - .03), z * (D - .03), -.6, FL + WH - .02, .036, ++k)); for (const z of [-1, 1]) { stick(v(-W - .05, FL - .045, z * (D - .10)), v(W + .05, FL - .045, z * (D - .10)), .028); stick(v(-W - .10, FL + WH, z * D), v(W + .10, FL + WH, z * D), .026); } stick(v(-W - .16, RY, 0), v(W + .16, RY, 0), .030);
  for (let i = 0; i < 6; i++) flat(v(-W, FL - .008, -D + .09 + i * .188), v(W, FL - .008, -D + .09 + i * .188), .176);
  for (let i = 0; i < 4; i++) { const y = FL + .085 + i * .165; wall(v(-W, y, -D), v(W, y, -D)); if (i < 3) { wall(v(-W, y, D), v(HX - .165, y, D)); wall(v(HX + .165, y, D), v(W, y, D)); } else wall(v(-W, y, D), v(W, y, D)); }
  for (const x of [-W, W]) for (let i = 0; i < 6; i++) { const y = FL + .085 + i * .165, d = y < FL + WH ? D : D * max(.12, (RY - y) / (RY - FL - WH)); wall(v(x, y, d), v(x, y, -d)); }
  for (const z of [-1, 1]) for (let i = 0; i < 5; i++) { const t = (i + .5) / 5; flat(v(-W - .10, RY + .02 - t * .46, z * t * .80), v(W + .10, RY + .02 - t * .46, z * t * .80), .165); } // under the thatch
  // three boxes on the side
  flat(v(W + .10, FL + .005, -.5), v(W + .10, FL + .005, .5), .17); flat(v(W + .27, FL + .005, -.5), v(W + .27, FL + .005, .5), .17); for (const z of [-.5, -.167, .167, .5]) wall(v(W, FL + .13, z), v(W + .355, FL + .13, z), .25); wall(v(W + .36, FL + .062, .515), v(W + .36, FL + .062, -.515), .105); for (let i = 0; i < 3; i++) flat(v(W + .06 + i * .15, FL + .345 - i * .045, -.56), v(W + .06 + i * .15, FL + .345 - i * .045, .56), .17); for (const z of [-.45, .45]) stick(v(W + .32, FL - .01, z), v(W + .01, FL - .36, z), .018);
  // the ramp, with something for the toes
  for (const x of [-.085, .085]) flat(v(HX + x, FL, D + .02), v(HX + x, fy + .012, D + RUN), .160); for (let i = 1; i < 9; i++) { const t = i / 9; L.push(board(v(HX - .165, FL + (fy + .012 - FL) * t + .020, D + .02 + (RUN - .02) * t), v(HX + .165, FL + (fy + .012 - FL) * t + .020, D + .02 + (RUN - .02) * t), .018, .024, ++k)); }
  for (const y of [FL + .012, FL + .440]) stick(v(HX - .20, y, D + .058), v(HX + .56, y, D + .058), .011); return L;
}
const roof = () => { const G = []; for (const z of [-1, 1]) { const g = palmThatch((W + .24) * 4, 1.92, 4, 11).scale(.5, .5, .5), n = Math.hypot(.80, .46); g.applyMatrix4(new THREE.Matrix4().makeBasis(v(z, 0, 0), v(0, -.46 / n, z * .80 / n), v(0, .80 / n, z * .46 / n)).setPosition(0, RY + .055, 0)); G.push(g); } return mergeGeometries(G); };
const hay = fy => mergeGeometries([...BOX.map((z, i) => heap(.150, .055, .140, 46, 5 + i, .13).geometry.clone().translate(W + .18, FL + .018, z)), heap(.10, .03, .12, 16, 9, .12).geometry.clone().translate(HX, FL + .012, D - .05), heap(.26, .025, .20, 34, 11, .16).geometry.clone().translate(HX + .05, fy + .01, D + RUN + .12)]);
const hatch = () => { const L = []; let k = 40; for (const y of [.075, .220, .365]) L.push(board(v(-.170, y, 0), v(.170, y, 0), .138, .018, ++k)); L.push(board(v(-.12, .10, .014), v(.12, .34, .014), .040, .014, ++k)); return L; };
export class Coop {
  constructor(s) { this.s = s; this.B = []; this.tk = 0; }
  get c() { return this.s.c; }
  // ---- putting it up ----
  spot() { const c = this.c, R = c.rider, x = R.pos.x + sin(R.yaw) * 2.6, z = R.pos.z + cos(R.yaw) * 2.6, h = [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 2]].map(([a, b]) => height(x + a, z + b)); return { x, z, yaw: R.yaw + PI, why: offshore(x, z) > -6 || fresh(x, z) < 2 ? 'Too close to the water.' : max(...h) - min(...h) > .75 ? 'Too steep. The eggs would roll out.' : c.solids.some(o => o.r > 0 && hyp(o.x - x, o.z - z) < o.r + 1.15) || this.s.farm.P.some(p => hyp(p.x - x, p.z - z) < 1.9) ? 'Something is in the way.' : this.B.length > 1 ? 'Two are enough. I’m not running a hotel.' : '' }; }
  action() {
    const s = this.s, c = this.c; return { d: 0, label: 'Build it here', run: () => { const p = this.spot(); if (p.why) return c.toast(p.why, 2400); if (Object.entries(NEED).some(([k, n]) => (s.items[k] || 0) < n)) return c.toast('Eight boards and six palm leaves, that’s what it takes.', 2800); s.ranch.stop(); s.pay(NEED); s.busy = .8; c.sound.chop(); c.sound.thud(); s.place('coop', p.x, p.z, p.yaw, 1); s.log('coop'); s.dirty = true;
      const n = this.move(s.builds.at(-1)); setTimeout(() => c.playing() && c.toast(n ? `A house for ${n > 1 ? `${n} hens` : 'one hen'}. They go to bed at dusk, I hear.` : 'A house for hens. Now somebody has to move in.', 3800), 900); s.save(); } };
  }
  show() {
    const on = this.s.ranch.mode === 'coop'; if (!on) { if (this.ghost) this.ghost.visible = false; return; }
    if (!this.ghost) { const m = new THREE.MeshBasicMaterial({ transparent: true, opacity: .5, depthWrite: false }); this.ghost = new THREE.Mesh(mergeGeometries(wood(0)), m); this.s.group.add(this.ghost); } const p = this.spot(), G = this.ghost; G.visible = true; G.position.set(p.x, height(p.x, p.z), p.z); G.rotation.y = p.yaw; G.material.color.set(p.why ? '#c9785f' : '#e9d3a0');
  }
  at(b, x, z) { return [b.x + x * cos(b.yaw) + z * sin(b.yaw), b.z - x * sin(b.yaw) + z * cos(b.yaw)]; }
  build(b, G) {
    const S = this.c.solids, y = G.position.y, [fx, fz] = this.at(b, HX, D + RUN + .10); b.fx = fx; b.fz = fz; b.fy = min(.42, max(-.55, height(fx, fz) - y)); b.open = b.fuel !== 2; b.hk = b.open ? 1 : 0; b.wait = 0; const m = mats(); G.add(pieces(wood(b.fy), m.wood)); const add = (g, q) => { const o = new THREE.Mesh(g, q); o.castShadow = o.receiveShadow = true; G.add(o); return o; }; add(roof(), m.thatch); add(hay(b.fy), m.hay).castShadow = false; b.door = pieces(hatch(), m.wood); G.add(b.door); this.slide(b);
    for (const x of [-.42, .30, .98]) { const [X, Z] = this.at(b, x, 0); S.push({ x: X, z: Z, r: x > .9 ? .34 : .58 }); } wipe((x, z, r) => hyp(x - b.x, z - b.z) < 1.15 + r * .5 || hyp(x - fx, z - fz) < .45); this.B.push(b);
  }
  slide(b) { b.door.position.set(HX + .345 * b.hk, FL + .012, D + .040); }
  drop(b) {
    const s = this.s, S = this.c.solids; for (const h of s.hens.L) if (h.cp?.B === b) this.free(h); for (const e of [...s.hens.eggs]) if (e.box !== undefined && hyp(e.x - b.x, e.z - b.z) < 1.8) { s.add('egg', e.n); s.hens.eggs.splice(s.hens.eggs.indexOf(e), 1); }
    s.builds.splice(s.builds.indexOf(b), 1); this.B.splice(this.B.indexOf(b), 1); s.group.remove(b.G); for (const o of b.solids || []) { const k = S.indexOf(o); if (k >= 0) S.splice(k, 1); } s.add('boards', 6); this.c.sound.chop(); this.c.sound.thud(); s.dirty = true; s.save();
  }
  free(h) { const b = h.cp?.B; h.inn = 0; h.cp = null; if (b) h.p.set(b.fx, height(b.fx, b.fz), b.fz); h.act = LOOK; h.at = 1; }
  // ---- who lives in it ----
  of(h) { for (const b of this.B) if (hyp(h.home.x - b.fx, h.home.z - b.fz) < .8) return b; return null; }
  /** everybody who lives round about moves in, chicks with their mother */
  move(b, r = COME) { let n = 0; for (const h of this.s.hens.L) if (h.tame && !h.dead && hyp(h.home.x - b.x, h.home.z - b.z) < r && !this.of(h)) { h.home = { x: b.fx, z: b.fz }; if (h.k < 3) n++; } return n; }
  /** put down near the house: this is where she lives now */
  settle(h) { const b = this.B.find(b => hyp(h.p.x - b.x, h.p.z - b.z) < 9); if (b) { h.home = { x: b.fx, z: b.fz }; for (const q of this.s.hens.L) if (q.mum === h) q.home = h.home; } return !!b; }
  /** into the box with the fewest */
  lay(h) { const b = this.of(h), E = this.s.hens.eggs; if (!b) return false; let e = null, m = FULL, i = -1; for (let k = 0; k < 3; k++) { const q = E.find(o => o.box === k && hyp(o.x - b.x, o.z - b.z) < 1.8), n = q ? q.n : 0; if (n < m) { m = n; e = q; i = k; } } if (e) e.n++; else if (i >= 0) { const [x, z] = this.at(b, W + .18, BOX[i]); E.push({ x, z, y: b.G.position.y + FL + .045, t: 0, n: 1, of: h, box: i }); } return true; }
  /** eggs from a save know their box, but not how high it is */
  high(e) { const b = this.B.find(b => hyp(e.x - b.x, e.z - b.z) < 1.8); return b ? b.G.position.y + FL + .045 : null; }
  late() { const w = this.c.weather; return w.tod > .725 || w.tod < .262 || w.rain > .5; }
  /** the way to the foot of the ramp: round the house, not through it */
  round(b, p) { const c = cos(b.yaw), s = sin(b.yaw), dx = p.x - b.x, dz = p.z - b.z, x = dx * c - dz * s, z = dx * s + dz * c, e = x > .1 ? 1.75 : -1.35; if (z > D + .45 || abs(x) > 3.2) return [b.fx, b.fz]; return z < -D - .1 && abs(x) < abs(e) - .25 ? this.at(b, e, -D - .75) : this.at(b, e, D + .95); }
  /** drives one hen up, down, or keeps her in. True: nothing else moves her now */
  mind(h, dt) {
    let q = h.cp; const s = this.s; if (!q) {
      if (!this.B.length || h.act === FLEE || h.act === EAT && !this.late() || h.k === 4 && h.mum && !h.mum.inn && !h.mum.cp) return false; const b = this.of(h); if (!b || !b.open || !this.late()) return false; const l = hyp(b.fx - h.p.x, b.fz - h.p.z); if (l > 45) return false; if (b.wait > 0 && l < .95) { h.act = LOOK; h.at = .4; h.ledT = 1; return false; } if (l > .20) { const [x, z] = this.round(b, h.p); s.hens.led(h, x, z, l > 5 ? 1.25 : l > 1 ? .8 : .45); return false; }
      b.wait = rr(.9, 1.7); q = h.cp = { B: b, u: 0, d: 1, x: h.p.x, z: h.p.z };
    }
    const b = q.B; if (h.inn) { h.p.set(b.x, b.G.position.y + FL, b.z); if (!b.open || this.late() || b.wait > 0) return true; b.wait = rr(.5, 1.5); h.inn = 0; q.d = -1; q.u = 1; q.x = b.fx; q.z = b.fz; if (rnd() < .6) this.c.sound.cluck(.6, 1); }
    const v0 = q.d > 0 ? .40 : .72, len = RUN + .40; q.u += q.d * v0 * dt / len; if (q.d > 0 && q.u > .55 && !b.open) { q.d = -1; } if (q.u >= 1) { h.inn = 1; return true; } if (q.u <= 0) { h.cp = null; h.act = LOOK; h.at = rr(.3, 1.4); h.p.y = height(h.p.x, h.p.z); h.dir = null; return false; }
    const t = min(1, q.u * len / RUN), lz = D + RUN * (1 - t) - max(0, q.u * len - RUN) + .02, [x, z] = this.at(b, HX, lz), k = min(1, q.u * 9), y = b.G.position.y + (b.fy + (FL - b.fy) * t) + .036; h.p.set(q.d > 0 ? q.x + (x - q.x) * k : x, y, q.d > 0 ? q.z + (z - q.z) * k : z); const a = b.yaw + (q.d > 0 ? PI : 0), e = atan2(sin(a - h.yaw), cos(a - h.yaw)); h.yaw += e * min(1, dt * 8);
    // steps, a nod to each, a duck under the lintel
    h.t += dt; h.wk = (h.wk + v0 * dt * 22 / h.s) % 6.2832; h.st = damp(h.st, .85, 10, dt); const f = (h.wk / PI) % 1; h.nod = damp(h.nod, (f < .68 ? .19 - .56 * f : -.19 + 1.19 * (f - .68)) + (t > .86 ? .30 : 0), 26, dt); h.pitch = damp(h.pitch, (q.d > 0 ? -.16 : .20) + (t > .86 ? .16 : 0), 8, dt); h.turn = damp(h.turn, 0, 9, dt); h.low = damp(h.low, t > .88 ? .22 : 0, 7, dt); h.fold = damp(h.fold, 1, 6, dt); h.amp = damp(h.amp, 0, 9, dt); h.roll = .05 * sin(h.wk); h.vv = v0; h.hop = 0; return true;
  }
  /** she goes to sleep, or a night goes by: everybody is in, and near the camp she has seen to the hatch */
  night() { const me = this.c.me(); for (const b of this.B) { let n = 0; for (const h of this.s.hens.L) if (!h.dead && h !== this.s.hens.held && this.of(h) === b && (b.open || h.inn)) { h.cp = { B: b, u: 1, d: 1, x: b.fx, z: b.fz }; h.inn = 1; h.act = LOOK; n++; } if (n && hyp(me.x - b.x, me.z - b.z) < 80) this.shut(b, true); b.mt = 0; } }
  safe(h) { return !!h.inn && !h.cp?.B.open; }
  shut(b, k) { b.open = !k; b.fuel = k ? 2 : 1; this.s.dirty = true; }
  actions(near, R) {
    const s = this.s, c = this.c; for (const b of this.B) { if (hyp(b.x - R.x, b.z - R.z) > 3.6) continue; const [x, z] = this.at(b, HX, D), dusk = this.late(), in_ = s.hens.L.some(h => h.inn && h.cp.B === b);
      if (!b.open) near(x, z, 2.6, 'Open the hatch', () => { s.busy = .5; s.hands.take(x, b.G.position.y + FL + .2, z, () => { this.shut(b, false); b.wait = .5; c.sound.creak(); s.log('hatch'); if (in_ && !dusk && !s.flags.hatch) { s.flag('hatch'); setTimeout(() => c.playing() && c.toast('Good morning, ladies.', 2400), 1200); } }); });
      else if (dusk && in_) near(x, z, 2.6, 'Close the hatch', () => { s.busy = .5; s.hands.take(x, b.G.position.y + FL + .2, z, () => { this.shut(b, true); c.sound.creak(); c.sound.tick(); const out = s.hens.mine.filter(h => this.of(h) === b && !h.inn); c.toast(out.length ? `${out[0].name} is still out here.` : 'All in. Good night.', 2400); }); });
      if (s.tool === 'axe' && !in_) { near(b.x, b.z, 2.4, 'Take the coop down', () => this.drop(b)); const e = s.lastNear?.(); if (e?.label === 'Take the coop down') e.d += 1.2; } }
  }
  update(dt) {
    this.show(); const s = this.s, c = this.c; for (const b of this.B) { if (b.wait > 0) b.wait -= dt; const w = b.open ? 1 : 0; if (abs(b.hk - w) > .002) { b.hk = damp(b.hk, w, 7, dt); this.slide(b); } } if ((this.tk -= dt) > 0) return; this.tk = .5; const me = c.me(), w = c.weather, late = this.late();
    for (const b of this.B) { const d = hyp(b.x - me.x, b.z - me.z); b.G.visible = d < 260; if (d > 95) { for (const h of s.hens.L) if (this.of(h) === b && !h.dead && h !== s.hens.held && !!h.inn !== late && (b.open || !late)) { if (late) { h.cp = { B: b, u: 1, d: 1, x: b.fx, z: b.fz }; h.inn = 1; } else { this.free(h); this.shut(b, false); } } } else if (!b.open && !late && w.tod > .30) { /* nobody came to open: he sees to it himself */ if ((b.mt = (b.mt || 0) + .5) > 75) { b.mt = 0; this.shut(b, false); c.sound.creak(); c.sound.cluck(.8, 4); if (d < 30) c.toast('The hatch gave way. They were done waiting.', 2800); } } }
    const r = s.dogs.raid; if (r) for (const b of this.B) if (b.open && r.L.some(D => hyp(D.pos.x - b.x, D.pos.z - b.z) < 13)) for (const h of s.hens.L) if (h.inn && h.cp?.B === b) { this.free(h); h.act = FLEE; h.at = 2; h.dir = rr(-3, 3); h.scared = 1.5; } // an open door is an invitation
    if (!this.B.length && !s.flags.coopidea && c.playing() && !s.panel && w.tod > .70 && w.tod < .80) { const h = s.hens.mine.find(h => h.k < 3 && !s.ranch.pen(h.p) && hyp(h.p.x - me.x, h.p.z - me.z) < 14); if (h && h.home && hyp(h.home.x - me.x, h.home.z - me.z) < 30) { s.flag('coopidea'); c.toast(`${h.name} sleeps in the grass. She should have a house, on legs.`, 4200); } }
  }
}
// ---- nests that nobody built ----
const N = 9, BACK = 2;
export class Nests {
  constructor(s) { this.s = s; this.L = null; this.got = {}; this.tk = 1; }
  get c() { return this.s.c; }
  /** the same places for everybody: in high grass, off the paths, far from one another */
  find() { const q = dice(9077), L = [], h = this.s.farm.home?.(2.2, 13.2) || [0, 0]; for (let t = 0; t < 4000 && L.length < N; t++) { const x = -640 + q() * 1130, z = -470 + q() * 940; if (offshore(x, z) > -26 || fresh(x, z) < 12 || hyp(x, z) < CONE.R + 18 || pathAt(x, z) > .02 || reserved(x, z, 5) || grassAt(x, z) < .55 || share('dune', x, z) > .2 || share('high', x, z) > .3 || hyp(x - h[0], z - h[1]) < 70 || abs(height(x + 1, z) - height(x - 1, z)) + abs(height(x, z + 1) - height(x, z - 1)) > .5 || L.some(p => hyp(p.x - x, p.z - z) < 130)) continue; L.push({ i: L.length, x, z, k: (q() * 3) | 0, n: 2 + (q() * 3 | 0) }); } return L; }
  here(p) { return !(this.got[p.i] > this.s.diary.page.n); }
  update(dt) {
    if ((this.tk -= dt) > 0) return; this.tk = .6; const s = this.s, c = this.c, H = s.hens; if (!this.L) { if (!c.playing()) return; this.L = this.find(); } const me = c.me(); for (const p of this.L) {
      const d = hyp(p.x - me.x, p.z - me.z); if (p.b && (p.b.tame || p.b.dead || !H.L.includes(p.b))) { if (p.b.tame) p.b.wn = undefined; this.got[p.i] = s.diary.page.n + 5; p.b = null; } // she has gone with her, or to the pot
      if (d < 62 && !p.e) { const fresh_ = this.here(p); p.e = { x: p.x, z: p.z, y: height(p.x, p.z), t: 0, n: fresh_ ? p.n : 1, wild: p.i }; H.eggs.push(p.e); if (fresh_ || s.diary.page.n - this.got[p.i] > -BACK) p.b = H.make(p.k, p.x, p.z, { home: { x: p.x, z: p.z }, wn: p.i, act: SIT, at: 5 }); }
      else if (d > 90 && p.e) { const i = H.eggs.indexOf(p.e); if (i >= 0) H.eggs.splice(i, 1); p.e = null; if (p.b && p.b !== H.held) { const j = H.L.indexOf(p.b); if (j >= 0) H.L.splice(j, 1); p.b = null; } }
    }
  }
  /** she sits tight until the last moment, and comes back when it is quiet */
  sit(b, dt, d) {
    const s = this.s, l = hyp(b.home.x - b.p.x, b.home.z - b.p.z); if (b.act === FLEE) { if (!b.off) { b.off = 1; if (d < 6 && !s.flags.wildnest) { s.flag('wildnest'); setTimeout(() => this.c.playing() && this.c.toast('A hen, out of nowhere! She was sitting on something.', 3600), 700); } } b.away = 14; return; } if (b.act === EAT) { b.away = 20; return; } if ((b.away = (b.away || 0) - dt) > 0 || d < 6 && l > .6) return; b.off = 0; if (l > .10) return s.hens.led(b, b.home.x, b.home.z, l > 4 ? 1.1 : .4); b.act = SIT; b.at = 2;
  }
  offer(near, e) {
    const s = this.s, c = this.c; if (e.n < 2) return; near(e.x, e.z, 1.5, e.n > 2 ? 'Take the eggs' : 'Take the egg', () => { s.busy = .4; s.hands.take(e.x, e.y + .05, e.z, () => { const n = e.n - 1; if (n < 1) return; e.n = 1; this.got[e.wild] = s.diary.page.n + BACK; s.add('egg', n); s.log('egg', n); s.log('nest', e.wild); c.sound.rustle(); if (!s.flags.nestegg) { s.flag('nestegg'); c.toast(`${['', 'One', 'Two', 'Three'][n] || n} for me, one for her. So she’ll come back.`, 3800); } else s.ward.nest(); s.save(); }); });
  }
  data() { return this.got; }
  load(d) { for (const k in d || {}) if (Number.isFinite(+d[k]) && +k < N) this.got[k] = +d[k]; }
}
