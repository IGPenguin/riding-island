// Schooling in the saddle. A horse gets better at what the two of them do together: breath, jumping, turning, water, courage, and knowing where its feet are.
// Nothing is counted out loud. It is felt in the reins, and now and then she notices.
import { ZEBRA, isZebra } from './zebra.js';
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height } from './island.js';
import { level } from './bond.js';
import { timber } from './landwood.js';
import { campWood } from './landcamp.js';
import { he, him, his } from './nature.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI } = Math, wrap = a => atan2(sin(a), cos(a));
export const SKILL = ['wind', 'jump', 'bend', 'water', 'nerve', 'feet'], STEP = [.15, .4, .7, .95];
const TALENT = { deep: 'wind', jumper: 'jump', swift: 'wind', swimmer: 'water', brave: 'nerve' }, DAY = .30;
/** what the horse page says about it, one line for each step */
const KNOWS = {
  wind: ['Breath', 'Good for one long gallop.', 'Good for two, with a walk in between.', 'Runs the length of the beach and asks what comes next.', 'I get tired first.'],
  jump: ['Jumping', 'Looks at every log twice, then hops.', 'Look, think, up.', 'Folds those knees like a cat.', 'Jumps for the view.'],
  bend: ['Turning', 'Turns like a small ship.', 'Turns like a goat.', 'Bends round a barrel with no hands of mine.', 'Could turn round on a saddle blanket.'],
  water: ['Water', 'Wades in without arguing.', 'Swims as if there were a path.', 'Goes in first and looks back for me.', 'Half horse, half seal.'],
  nerve: ['Nerve', 'Jumps, but only a little.', 'Looks first, decides later.', 'Walks past things that used to be monsters.', 'I stand behind HIM now.'],
  pull: ['Pulling', 'Pulls, and looks round at it.', 'Leans first, then steps.', 'Waits for the jerk, and is ready for it.', 'Has never met a tree that stayed.'],
  feet: ['Feet', 'Knows where the front ones are.', 'Knows where all four are.', 'Steps back and aside when I only think it.', 'Could cross a china shop.'],
};
/** and what she thinks at the moment it shows */
const SHOWS = {
  wind: ['NAME isn’t blowing like a kettle any more.', 'That was a long one, and NAME still wants to go.', 'I’m out of breath. NAME is not.', 'NAME could run until the island ends. It does, in both directions.'],
  jump: ['NAME has worked out jumping. Look, think, up.', 'NAME picks the spot now. I only come along.', 'NAME folds those knees like a cat.', 'I think NAME jumps for the view.'],
  bend: ['NAME turns less like a cart today.', 'One leg of mine, and NAME bends round it.', 'We turned before I had decided to.', 'NAME could turn round on a blanket.'],
  water: ['NAME goes into the water without a discussion.', 'NAME swims as if there were a path.', 'The current pulled. NAME didn’t notice.', 'Half horse, half seal.'],
  nerve: ['NAME looked at it, and walked on.', 'NAME jumped less than I did.', 'It takes more than that now, says NAME.', 'If something is frightening, I stand behind NAME.'],
  pull: ['NAME leans into it now, and doesn’t jump at it.', 'NAME has stopped looking round. It’s only a tree.', 'I say when. NAME says how.', 'NAME would bring the hill home if I tied it on.'],
  feet: ['NAME knows where the front feet are.', 'All four feet, one at a time. NAME counts them.', 'I think left, and NAME goes left.', 'NAME could cross a china shop.'],
};
/** how good this horse is at k, 0..1 */
export const skill = (H, k) => H?.sc?.[k] || 0;
const stage = x => { let n = 0; while (n < 4 && x >= STEP[n]) n++; return n; };
export class School {
  constructor(s) { this.s = s; this.c = s.c; this.hold = 0; this.on = 0; this.q = []; this.day = new Map(); this.quiet = 0; this.turns = new Map(); this.list = []; this.scan = 0; }
  // ---- learning ----
  /** practice: quick at first, slower the better it gets, and only so much sinks in on one day */
  learn(H, k, n) {
    if (!H?.tame || !(n > 0)) return; const o = H.sc ??= {}, was = o[k] || 0, d = this.s.diary.page.n; let D = this.day.get(H.id); if (!D || D.n !== d) this.day.set(H.id, D = { n: d }); n *= (1 - .55 * was) * (TALENT[H.tr] === k ? 1.5 : 1) * (isZebra(H) ? ZEBRA.learn : 1); n = min(n, DAY - (D[k] || 0), 1 - was); if (n <= 0) return;
    D[k] = (D[k] || 0) + n; o[k] = was + n; const a = stage(was), b = stage(o[k]); if (b > a) { this.q = this.q.filter(q => q.H !== H || q.k !== k); this.q.push({ H, k, n: b }); this.s.hbook.write(H, SHOWS[k][b - 1]); this.s.dirty = true; }
  }
  fill(t, H) { return t.replace(/NAME/g, H.name).replace(/\bHIM\b/g, him(H)).replace(/\bHIS\b/g, his(H)).replace(/\bHE\b/g, he(H)); }
  /** what the horse page says about one of them, or nothing yet */
  knows(H, k) { const n = stage(skill(H, k)); return n ? this.fill(KNOWS[k][n], H) : ''; }
  // ---- legs and hands: jump held down at a standstill, and the stick moves the horse without turning it ----
  /** null: nothing special. Otherwise { up } to rear or hop, or what driveHorse should do */
  aid(dt, H, mag, I, cam, near) {
    const c = this.c, slow = H.speed < 1.3 && !H.air && H.rearT < 0 && !(H.swim > .1) && !(H.depth > .9); if (I.jumpNow && slow && !near && level(H) > 0 && !c.combo()) { this.hold = 1e-3; this.on = 0; this.think = 0; return this.rest_(); }
    if (!this.hold) { H.hi = H.poles ? H.hi : 0; return null; } if (!slow && !this.on || H.air || c.combo()) { this.hold = 0; H.hi = 0; return null; }
    if (!I.legs) { const up = !this.on && this.hold < .30; this.hold = 0; H.hi = 0; return up ? { up: 1 } : null; } this.hold += dt; if (mag < .15) { H.hi = 0; return this.rest_(); }
    if (!this.on) { this.on = 1; this.ask(H); } this.think += dt; const f = skill(H, 'feet'), a = wrap(cam + atan2(-I.x, I.y) - H.yaw), F = mag * cos(a), L = mag * sin(a), wait = f < .12 ? .7 : .12; if (this.think < wait) return this.rest_(); 
    if (F > .45 && F > abs(L)) { H.hi = 1; this.learn(H, 'feet', dt * .010); return { want: .95 + .25 * f, dir: cam + atan2(-I.x, I.y), opt: {} }; } H.hi = .25;
    const side = abs(L) > abs(F) * .8 ? L / mag * (.42 + .40 * f) : 0, back = F < -.25 && abs(F) > abs(L) * .5 ? -F / mag * (.46 + .40 * f) : 0; this.learn(H, 'feet', dt * .012); return { want: 0, dir: null, opt: { sl: side, bk: back } };
  }
  rest_() { return { want: 0, dir: null, opt: {} }; }
  /** the first time, neither of them is sure what her legs mean */
  ask(H) { const s = this.s, f = skill(H, 'feet'); if (f < .12) { H.motion.do('no', { len: 1.1 }); if (!s.flags.legs) setTimeout(() => this.c.toast(`${H.name} isn’t sure what my legs are saying. A step is a step.`, 3200), 900); } s.flag('legs'); this.s.bond.add(H, 1, 'legs', 300); }
  // ---- things to ride over and round ----
  build(b, G, put) {
    const s = this.s, K = s.kit; if (b.id === 'barrel') { K.barrel ??= barrelShape(); put(K.barrel[0], K.camp ??= campWood()); put(K.barrel[1], K.hoop ??= new THREE.MeshStandardMaterial({ color: '#5b4a3c', roughness: .75, metalness: .35 })); this.c.solids.push(b.solid = { x: b.x, z: b.z, r: .36 }); return; }
    // four logs a stride apart, each lying as the ground lies
    b.poles = []; const n = [sin(b.yaw), cos(b.yaw)], L = []; for (let i = 0; i < 4; i++) { const d = (i - 1.5) * 1.22, x = b.x + n[0] * d, z = b.z + n[1] * d, e = 1.45, h = q => height(x + cos(b.yaw) * q, z - sin(b.yaw) * q) - G.position.y; b.poles.push({ x, z, nx: n[0], nz: n[1], half: e + .1 }); L.push(timber([new V(-e, h(-e) + .055, d + .03 * sin(i * 5)), new V(-e / 3, h(-e / 3) + .06, d), new V(e / 3, h(e / 3) + .055, d - .02), new V(e, h(e) + .06, d + .02 * cos(i * 3))], t => .066 - .010 * t + .003 * sin(t * 17 + i), { seg: 8, rings: 10, seed: 41 + i, cap: [1, 1] })); } put(mergeGeometries(L), K.camp ??= campWood()); this.scan = 0;
  }
  update(dt) {
    const s = this.s, c = this.c, H = c.mode() === 'ride' ? c.horse() : null; if ((this.scan -= dt) < 0) { this.scan = .6; const m = c.me(); this.list = s.builds.filter(b => (b.id === 'poles' || b.id === 'barrel') && hypot(b.x - m.x, b.z - m.z) < 26); }
    if (this.last && this.last !== H) { this.last.poles = null; this.last.hi = 0; this.last.sl = this.last.bk = 0; this.hold = 0; } this.last = H; for (const b of this.list) if (b.rock > 0) { b.rock = max(0, b.rock - dt * .8); b.G.rotation.z = sin(b.rock * 19) * .16 * b.rock * b.rock; b.G.rotation.x = cos(b.rock * 17) * .10 * b.rock * b.rock; }
    if (H?.tame && H.rearT > 1.6 && level(H) > 0 && !s.flags.legs) s.hbook.once('legshint', c.K('That was a tap. Holding Space and leaning asks for something smaller: a step back, or one to the side.', 'That was a tap. Holding A and leaning asks for something smaller: a step back, or one to the side.', 'That was a tap. Holding the button and leaning asks for something smaller: a step back, or one to the side.'), H, 5600, 1400);
    if (H?.tame) { this.practise(dt, H); this.ground(dt, H); this.round(dt, H); } this.speak(dt, H);
  }
  practise(dt, H) {
    const v = H.speed, tr = abs(H.turn || 0), sw = H.swim > .5; if (v > 6.5 && !sw) this.learn(H, 'wind', v * dt / 2400); if (sw) this.learn(H, 'water', dt / 150); else if (H.depth > .45 && v > 1) this.learn(H, 'water', dt / 330); if (v > 3 && tr > .5 && !H.air) this.learn(H, 'bend', tr * dt * .0045);
   
  }
  /** a clean jump, called where the horse has cleared something */
  jumped(H, again) { this.learn(H, 'jump', again ? .012 : .040); }
  /** something frightening went by and they are both still there */
  braved(H, n = .06) { this.learn(H, 'nerve', n); }
  /** over the poles: feet come up, the head goes down to look */
  ground(dt, H) {
    let near = null; for (const b of this.list) if (b.poles && hypot(b.x - H.pos.x, b.z - H.pos.z) < 4.6) near = b; const L = H.motion.life; if (!near) { if (this.at) { this.at = null; H.poles = null; H.hi = 0; L.longW = 0; } return; } if (this.at !== near) { this.at = near; this.over = new Set(); this.knock = 0; } const f = skill(H, 'feet'), v = H.speed; H.poles = near.poles; let in_ = 0;
    near.poles.forEach((q, i) => { const dx = H.pos.x - q.x, dz = H.pos.z - q.z, d = dx * q.nx + dz * q.nz, l = abs(dx * q.nz - dz * q.nx); if (l > q.half || abs(d) > 1.3) return; in_ = 1; if (abs(d) < .25 && !this.over.has(i)) { this.over.add(i); if (v > 1 && v < 5.5 && Math.random() > .55 + f * .45) { this.knock++; this.c.sound.burst(310, .07, .16, 'bandpass', 2.4, 180); } if (this.over.size === 4 && v < 6.5) this.crossed(H, near); } });
    if (!this.hold) H.hi = in_ ? .85 : 0; L.longW = in_ && v < 5 ? .55 : 0;
  }
  crossed(H, b) { const s = this.s, k = this.knock, t = this.c.time(); this.learn(H, 'feet', b.seen > t ? .018 : .045); this.learn(H, 'bend', .006); b.seen = t + 20; s.bond.add(H, 1, 'poles', 40); s.log('poles'); this.c.sound.chime(k ? .06 : .16); if (!s.flags.poles || !k && !s.flags.polesok) { s.flag(k ? 'poles' : 'polesok'); s.flag('poles'); this.c.toast(k ? `Clonk. ${H.name} has more feet than ${he(H)} thought.` : `Four logs, and not one of them moved. ${H.name} looks pleased.`, 3200); } }
  /** once round a barrel. Three of them without a rest are a clover leaf */
  round(dt, H) {
    const t = this.c.time(); for (const b of this.list) {
      if (b.id !== 'barrel') continue; const d = hypot(b.x - H.pos.x, b.z - H.pos.z), a = atan2(H.pos.x - b.x, H.pos.z - b.z); let T = this.turns.get(b); if (d > 6.5) { if (T) this.turns.delete(b); continue; } if (!T) this.turns.set(b, T = { a, sum: 0, r: 9 }); const da = wrap(a - T.a); T.a = a; T.sum = T.sum * da < 0 ? T.sum * .97 + da : T.sum + da; T.r = min(T.r, d);
      if (d < .36 + .60 && H.speed > 3 && !(b.rock > .4)) { b.rock = 1; this.c.sound.burst(180, .16, .3, 'lowpass', 1, 90); this.c.sound.burst(420, .10, .16); T.hit = 1; }
      if (abs(T.sum) > 5.4 && H.speed > 1.2) { const fast = H.speed > 4.5; this.learn(H, 'bend', b.seen > t ? .014 : .045); b.seen = t + 12; b.done = t; T.sum = 0; this.c.sound.chime(fast ? .16 : .06); this.s.bond.add(H, 1, 'barrel', 30); this.s.log('barrel'); const L = this.s.builds.filter(q => q.id === 'barrel' && q.done && t - q.done < (fast ? 45 : 90)); if (L.length > 2 && !(this.cl > t)) { this.cl = t + 90; L.forEach(q => { q.done = 0; }); this.learn(H, 'bend', .05); this.s.hearts(H); this.s.deeds.hit('clover'); this.s.hbook.write(H, 'A clover leaf round three barrels, without a rest.'); setTimeout(() => this.c.toast(T.hit ? 'A clover leaf. One leaf is a bit bent.' : 'A clover leaf, and my hat is still on.', 3000), 300); } else if (!this.s.flags.barrel) { this.s.flag('barrel'); this.c.toast(`Once round. ${H.name} wants to know what the barrel has done.`, 3200); } }
    }
  }
  /** what she has noticed, once there is a moment to notice it */
  speak(dt, H) {
    if (!this.q.length) return; const s = this.s, c = this.c, busy = s.panel || s.open || s.rest || c.combo() || s.rides.run || s.busy > 0 || H && (H.speed > 5 || H.air); this.quiet = busy ? 0 : this.quiet + dt; if (this.quiet < 1.6) return; this.quiet = -6; const { H: K, k, n } = this.q.shift(); if (c.mode() !== 'ride' && K.pos.distanceTo(c.me()) > 12) return; c.toast(this.fill(SHOWS[k][n - 1], K), 3400); K.motion.do('nod', { len: 1 }); s.bond.add(K, 2, 'school' + k, 30); if (n === 4) { s.hearts(K); c.sound.chime(.14); s.deeds.hit('master'); }
  }
}
/** staves, a belly, four hoops */
function barrelShape() {
  const P = [[0, .02], [.25, .02], [.272, .10], [.305, .28], [.315, .43], [.305, .58], [.272, .76], [.252, .86], [.225, .855], [.225, .82], [0, .82]].map(p => new THREE.Vector2(...p)), g = new THREE.LatheGeometry(P, 32), p = g.attributes.position, u = g.attributes.uv, C = []; for (let i = 0; i < p.count; i++) { const a = atan2(p.getX(i), p.getZ(i)), k = a / (2 * PI) * 16, j = abs(k - Math.round(k)), r = hypot(p.getX(i), p.getZ(i)); u.setXY(i, p.getY(i) * .8, (Math.floor(k) * .37) % 1 + (k % 1) * .10); const y = p.getY(i), q = (y < .1 ? .55 + y * 4 : 1) * (j < .08 ? .62 : 1) * (r < .23 && y > .7 ? .72 : 1) * (.92 + .10 * sin(Math.floor(k) * 7.3)); C.push(q, q, q); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  return [g, mergeGeometries([[.10, .275], [.27, .306], [.60, .305], [.77, .272]].map(([y, r]) => new THREE.TorusGeometry(r, .011, 5, 28).scale(1, 1, 1.9).rotateX(PI / 2).translate(0, y, 0)))];
}
