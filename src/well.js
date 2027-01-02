// Wells: one she digs herself, and Eva's old one behind the house, which only wants new wood. A bucket is filled here as at a pond.
// A wind wheel on top lifts the water by itself: hollow logs under the grass take it to every trough, stall and bowl near by.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore } from './island.js';
import { boulder, dice } from './rock.js';
import { paint } from './props.js';
import { fieldstone } from './matter.js';
import { board, mats, DOOR } from './stablework.js';
import { rope, lashing, plankUv } from './landcamp.js';
import { stick, thatch, mesh, TR } from './yardwood.js';
import { wipe } from './landpack.js';
import { at } from './yards.js';
const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), { sin, cos, min, max, abs, PI, hypot } = Math, ss = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp, rr = (a, b) => a + Math.random() * (b - a), UP = v(0, 1, 0);
/** ring, its rim, the drum above it, where the crank turns; how far the hollow logs reach */
const R = .80, RIM = .66, DRUM = 1.22, CRANK = 1.14, ARM = .19, HUB = [3.55, -.78], REACH = 32;
export const MEND = { stone: 6, wood: 2, boards: 2 }, WHEEL = { wood: 6, boards: 4, cloth: 4 };
/** where she stands: beside the crank, her bucket on the rim */
const STAND = [.27, 1.46], REST = [.50, .80], WORD = { stone: 'stones', wood: 'logs', boards: 'boards', cloth: 'sailcloth' };

function ring(g) {
  const q = dice(611), L = [], one = (x, y, z, s, f, a, k) => { const b = paint(boulder(20 + (L.length % 5), { detail: 1, n: 8, flat: 1, rough: .07 }), () => [k, k * .98, k * .94]), n = b.index ? b.toNonIndexed() : b; n.deleteAttribute('uv'); L.push(n.applyMatrix4(new THREE.Matrix4().compose(v(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(q.r(-.05, .05), a, q.r(-.05, .05))), v(s * 1.25, s * f, s)))); };
  for (let r = 0; r < 5; r++) for (let i = 0; i < 14; i++) { const a = (i + (r % 2) * .5) / 14 * 2 * PI + q.r(-.03, .03), x = sin(a) * R, z = cos(a) * R; one(x, (r ? 0 : min(0, g(x, z))) + r * .148 + .02, z, q.r(.150, .172), r > 3 ? .48 : .60, a, q.r(.72, 1.04)); }
  for (let i = 0; i < 6; i++) { const a = q() * 6.28, d = q.r(1.06, 1.3), x = sin(a) * d, z = cos(a) * d; if (abs(x) < .6 && z > 0) continue; one(x, g(x, z) + .01, z, q.r(.07, .13), .6, a, q.r(.7, 1)); } return mesh(L, fieldstone());
}
/** posts, rafters and roof; the drum turns on its own, so does the pail */
function house(g) {
  const w = [], r = []; for (const z of [-1, 1]) { const f = g(0, z); w.push(stick(v(.02 * z, f - .4, z * 1.0), v(0, 2.06, z * .99), .058, 31 + z)); r.push(lashing(0, 2.0, z * .99, .07, 'x', 3, 5 + z)); }
  w.push(stick(v(0, 2.08, -1.16), v(0, 2.09, 1.16), .045, 37)); for (const z of [-.95, 0, .95]) for (const s of [-1, 1]) w.push(stick(v(0, 2.09, z), v(s * .74, 1.69, z), .024, 41 + z * 3 + s)); for (const s of [-1, 1]) w.push(stick(v(s * .70, 1.70, -1.1), v(s * .70, 1.71, 1.1), .022, 51 + s));
  return [mesh(w, mats().wood), mesh(r, mats().rope), mesh(thatch(2.44, .84, .46, 3, 8).rotateY(PI / 2).translate(0, 2.15, 0), mats().thatch)];
}
function drum() {
  const G = new THREE.Group(), w = [stick(v(0, 0, -1.02), v(0, 0, CRANK), .046, 61), stick(v(0, 0, -.42), v(0, 0, .42), .082, 62), stick(v(0, 0, CRANK - .02), v(0, ARM, CRANK - .02), .024, 63), stick(v(0, ARM, CRANK - .05), v(0, ARM, CRANK + .17), .020, 64)], r = []; for (let i = 0; i < 9; i++) r.push(new THREE.TorusGeometry(.094, .013, 5, 14).translate(0, 0, -.11 + i * .026));
  for (const q of r) { const n = q.attributes.position.count; q.setAttribute('color', new THREE.Float32BufferAttribute(Float32Array.from({ length: n * 3 }, (_, i) => [.44, .33, .19][i % 3]), 3)); } G.add(mesh(w, mats().wood), mesh(r, mats().rope)); G.grip = new THREE.Object3D(); G.grip.position.set(0, ARM, CRANK + .09); G.add(G.grip); return G;
}
/** y = 0 is where the handle hangs on the rope */
function pail() {
  const G = new THREE.Group(), w = []; for (let i = 0; i < 9; i++) w.push(plankUv(new THREE.BoxGeometry(.088, .22, .014), .088, .22, .014, i * 1.3).rotateX(.08).translate(0, -.31, .115).rotateY(i / 9 * 2 * PI)); w.push(plankUv(new THREE.CylinderGeometry(.108, .108, .016, 10), .2, .02, .2, 3).translate(0, -.40, 0));
  for (const g of w) if (!g.attributes.color) g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(.8), 3)); G.add(mesh(w, mats().wood), mesh([rope(Array.from({ length: 9 }, (_, i) => v(cos(PI * i / 8) * .125, -.21 + sin(PI * i / 8) * .21, 0)), .008, 18, 26)], mats().rope)); return G;
}
/** six sails on a pole, and a board that keeps them in the wind */
function wheel(g) {
  const w = [stick(v(0, g(0, -1.14) - .4, -1.14), v(0, HUB[0] + .12, -1.12), .060, 71), stick(v(.07, HUB[0] - .1, -1.04), v(.06, RIM, -.84), .018, 72), stick(v(0, HUB[0], -1.95), v(0, HUB[0], HUB[1] + .06), .032, 73), board(v(0, HUB[0] - .02, -2.05), v(0, HUB[0] + .02, -1.62), .36, .02, 9)], S = new THREE.Group(), k = [], c = [];
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI, x = sin(a), y = cos(a), P = (r, t) => [x * r + y * t, y * r - x * t, .02 - t * .32]; k.push(stick(v(x * .05, y * .05, 0), v(x * .98, y * .98, 0), .015, 80 + i)); const A = P(.24, 0), B = P(.24, .15), C = P(.95, .30), D = P(.95, 0); c.push(...A, ...C, ...B, ...A, ...D, ...C); } k.push(stick(v(0, 0, -.06), v(0, 0, .07), .06, 90));
  const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(c, 3)); s.computeVertexNormals(); S.add(mesh(k, mats().wood), mesh(s, sail ??= new THREE.MeshStandardMaterial({ color: '#d8ccb2', roughness: .96, side: THREE.DoubleSide }))); S.position.set(0, HUB[0], HUB[1]); return [mesh(w, mats().wood), S];
}
let sail = null;
export class Well {
  constructor(y) { this.y = y; this.s = y.s; this.c = y.c; this.all = []; this.tk = 0; this.pipes = new Map(); this.p = new V(); this.q = new V(); this.o = {}; this.old = null; }
  // ---- the well itself ----
  build(b, G, g, pale) {
    G.add(ring(g), ...house(g)); { const W = new THREE.Mesh(new THREE.CircleGeometry(R - .05, 24).rotateX(-PI / 2), this.wm ??= new THREE.MeshStandardMaterial({ color: '#141f22', roughness: .10, metalness: .2 })); W.position.y = max(.24, g(0, 0) + .1); G.add(W); }
    b.drum = drum(); b.drum.position.y = DRUM; b.pail = pail(); b.line = new THREE.Mesh(this.lg ??= new THREE.CylinderGeometry(.009, .009, 1, 5).translate(0, -.5, 0), this.lm ??= new THREE.MeshStandardMaterial({ color: '#8a6b42', roughness: 1 })); for (const m of [b.drum, b.pail, b.line]) { m.userData.live = 1; G.add(m); } b.turn = 0; b.wind = rr(0, 6); this.hang(b, 0, 0); if (pale) return;
    b.g = g; this.y.solid(b, 0, 0, .96); this.all.push(b); if (b.wheel) this.sails(b);
  }
  sails(b) { b.wheel = 1; const [m, S] = wheel(b.g); S.userData.live = 1; b.S = S; b.G.add(m, S); this.y.solid(b, 0, -1.14, .12); this.tk = 0; }
  /** k: how far the pail has come up; u: how far it leans over to her bucket */
  hang(b, k, u) { const P = b.pail, y = lerp(.80, 1.16, k) + .10 * u, x = .30 * u, z = .46 * u; P.position.set(x, y, z); P.rotation.set(1.5 * ss(u, .5, 1), .40 * u, 0, 'YXZ'); this.p.set(x, y - DRUM, z); const l = this.p.length(); b.line.position.set(.0, DRUM, 0); b.line.scale.y = max(.02, l); b.line.quaternion.setFromUnitVectors(this.q.set(0, -1, 0), this.p.divideScalar(l || 1)); }
  up(b) { const n = this.near(b).length; return n ? 'Water, four metres down. Cold, and sweet. With a wheel on top it would fetch itself.' : 'Water, four metres down. Cold, and sweet, and a good deal nearer than the pond.'; }
  why(x, z) { return offshore(x, z) > -14 ? 'Too close to the sea. I’d be digging for salt water.' : ''; }
  data(b) { return b.wheel ? 1 : 0; }
  load(b, k) { if (k && !b.wheel) this.sails(b); }
  gone(b) { const i = this.all.indexOf(b); if (i >= 0) this.all.splice(i, 1); this.link(); }
  // ---- Eva's ----
  ruin() { return this.c.sights?.remains?.L.find(p => p.id === 'well') || null; }
  /** the same place, new wood: the old stones go into the new ring */
  mend() {
    const P = this.ruin(); if (!P || this.old) return; const G = new THREE.Group(), y = height(P.x, P.z), b = this.old = { id: 'well', x: P.x, z: P.z, yaw: P.G.rotation.y, G, yd: 1, old: 1, wheel: 0 }; G.position.set(P.x, y, P.z); G.rotation.y = b.yaw; this.s.group.add(G); P.G.clear(); P.say = '';
    const S = this.c.solids; for (let i = S.length; i--;) if (!S[i].yard && hypot(S[i].x - P.x, S[i].z - P.z) < .05) S.splice(i, 1); this.build(b, G, (x, z) => { const p = at(b, x, z); return height(p.x, p.z) - y; }); wipe((X, Z, q) => hypot(X - P.x, Z - P.z) < 1.5 + q * .5);
  }
  short(need) { const s = this.s; return Object.keys(need).filter(k => s.got(k) < need[k]).map(k => `${need[k] - s.got(k)} more ${WORD[k]}`).join(', ').replace(/, ([^,]*)$/, ' and $1'); }
  spend(need) { const s = this.s, c = this.c; s.pay(need); s.busy = .8; s.dirty = true; c.sound.chop(); c.sound.thud(); }
  repair() {
    const s = this.s, c = this.c, P = this.ruin(), k = this.short(MEND); if (k) return c.toast(`The water is still down there. The rest wants ${k}.`, 3600); this.spend(MEND); this.mend(); s.flag('oldwell'); s.flags.oldwell = 1; s.log('built', 'Eva’s old well again'); c.fx.burst(P.x, height(P.x, P.z) + .3, P.z, 14, true); c.sound.chime(); c.toast('I dropped a pebble. This time it splashed.', 3800); s.save();
  }
  // ---- what she can do ----
  /** the big button, for every well. R: where she stands */
  actions(b, near) {
    const s = this.s, c = this.c, B = s.bucket, p = at(b, ...STAND, {}); if (B.on) return;
    if (s.items.bucket && B.level < .95) near(p.x, p.z, 1.9, 'Fill the bucket', () => this.draw(b)); else if (s.food < .96 && s.drink.fill < 2.2) near(p.x, p.z, 1.9, 'Drink', () => this.sip(b));
    if (!b.wheel && this.near(b).length) near(p.x, p.z, 1.9, 'Sails for the well', () => { const k = this.short(WHEEL); if (k) return c.toast(`A wheel that lifts the water for me. It wants ${k}.`, 3600); this.spend(WHEEL); this.sails(b); if (b.old) s.flags.oldwell = 2; c.fx.burst(b.x, height(b.x, b.z) + 1.5, b.z, 12, true); s.log('built', 'a wind wheel'); c.toast('It creaks, it turns, and it carries water. I don’t have to, any more.', 4200); s.save(); }, 1);
  }
  ruins(near, R) { const P = !this.old && this.ruin(); if (P && abs(P.x - R.x) < 4 && abs(P.z - R.z) < 4) near(P.x, P.z, 2.7, 'Repair the well', () => this.repair()); }
  draw(b) { const q = at(b, ...REST, {}), p = at(b, ...STAND, {}), B = this.s.bucket; B.start('fill', { x: q.x, z: q.z, y: b.G.position.y + RIM, well: b }, 3.6); Object.assign(B.on, { x: p.x, z: p.z, yaw: b.yaw + PI }); }
  sip(b) { const s = this.s, c = this.c, p = at(b, 0, .5, {}); s.busy = 1.1; s.hands.take(p.x, b.G.position.y + RIM + .25, p.z, () => { s.food = min(1, s.food + .09); s.sting = min(s.sting || 0, 3); s.drink.fill++; s.dirty = true; s.log('water'); c.sound.burst(420, .16, .07, 'lowpass', 1, 240); this.say('sip', 'Cold enough to hurt my teeth. Lovely.'); }, 'give'); }
  say(k, t) { const s = this.s; if (s.flags['well_' + k]) return; s.flag('well_' + k); this.c.toast(t, 3400); }
  // ---- the hollow logs ----
  /** troughs, stables and bowls that this one can reach */
  near(b) { const N = q => hypot(q.x - b.x, q.z - b.z) < REACH; return [...this.s.builds.filter(q => (q.id === 'trough' || q.id === 'bowls') && q.yd && N(q)), ...this.s.stable.L.filter(q => q.stage > 3 && N(q))]; }
  /** a spout at each of them, as long as a wheel turns */
  link() {
    const on = new Set(); for (const b of this.all) if (b.wheel) for (const q of this.near(b)) on.add(q); for (const [q, G] of this.pipes) if (!on.has(q)) { G.removeFromParent(); G.traverse(o => o.geometry?.dispose()); this.pipes.delete(q); }
    for (const q of on) { if (this.pipes.has(q)) continue; const [x, z, h, l] = q.st ? [-5.62, DOOR + .55, .95, .34] : q.id === 'trough' ? [TR.L + .17, 0, .84, -.26] : [.27, -.12, .34, -.13], p = at(q, x, z, {}), G = new THREE.Group(), r = q.id === 'bowls' ? .026 : .046; G.add(mesh([stick(v(0, -.4, 0), v(0, h, 0), r, 12), stick(v(-.02 * Math.sign(l), h - .07, 0), v(l, h - .10, 0), r * .72, 13)], mats().wood)); G.position.set(p.x, height(p.x, p.z), p.z); G.rotation.y = q.yaw; G.tip = at(q, x + l, z, {}); G.tipY = G.position.y + h - .11; this.s.group.add(G); this.pipes.set(q, G); }
  }
  flow(q, k) { if (q.st) { for (const o of q.st) if (o.h && o.water < 1) o.water = min(1, o.water + k); } else if (q.id === 'trough') q.fill = min(1, q.fill + k); else q.w = min(1, q.w + k); }
  thirsty(q) { return q.st ? q.st.some(o => o.h && o.water < .97) : (q.id === 'trough' ? q.fill : q.w) < .97; }
  night() { this.link(); for (const q of this.pipes.keys()) this.flow(q, 1); }
  // ---- every frame ----
  update(dt) {
    const s = this.s, c = this.c, me = c.me(), on = s.bucket.on; if (!this.old && s.flags.oldwell && this.ruin()) { this.mend(); if (s.flags.oldwell > 1) this.sails(this.old); }
    for (const b of this.all) {
      const d = hypot(b.x - me.x, b.z - me.z); if (b.old) b.G.visible = d < 240; if (!b.G.visible) continue; if (b.small !== d < 48) { b.small = d < 48; b.pail.visible = b.line.visible = b.small; }
      if (on?.k === 'fill' && on.p.well === b) { const t = on.t / on.T, k = ss(t, .14, .50) * (1 - ss(t, .80, .98)), u = ss(t, .46, .60) * (1 - ss(t, .74, .84)), was = b.turn; b.turn = k * 11; this.hang(b, k, u); if (Math.floor(was / 2.6) !== Math.floor(b.turn / 2.6)) c.sound.creak(); b.busy = 1; } else if (b.busy) { b.busy = 0; b.turn = 0; this.hang(b, 0, 0); } b.drum.rotation.z = b.turn;
      if (b.S) { const g = .5 + 2.6 * (c.weather.gale || 0) + .5 * c.weather.rain; b.v = lerp(b.v ?? g, g, min(1, dt * .5)); b.wind = (b.wind + b.v * dt * 1.5) % (2 * PI); b.S.rotation.z = -b.wind; if (d < 18 && (b.cr = (b.cr ?? 3) - dt * b.v) < 0) { b.cr = rr(3, 5); c.sound.burst(rr(300, 380), .22, .035 * (1 - d / 18), 'bandpass', 6, 240); } }
    }
    for (const [q, G] of this.pipes) { const d = hypot(G.position.x - me.x, G.position.z - me.z); G.visible = d < 90; if (!this.thirsty(q)) { q.runs = 0; continue; } q.runs = 1; this.flow(q, dt / 75); if (d < 14 && (G.n = (G.n || 0) - dt) < 0) { G.n = .07; c.fx.drop(G.tip.x, G.tipY, G.tip.z, rr(-.05, .05), -.1, rr(-.05, .05), rr(.007, .012), q.id === 'bowls' ? .2 : .30, .85); } }
    if ((this.tk -= dt) > 0) return; this.tk = 2.3; this.link();
  }
  idea(m) { const s = this.s; if (this.all.length || !s.items.bucket || s.bucket.level > .3) return null; const n = s.yards.of('trough').length + s.stable.L.length; return n && this.y.home(m) ? ['well', 'To the pond, back from the pond. Some stones and a deep hole would save my boots.'] : null; }
}
