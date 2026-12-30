// The bow: which arrow lies on the string, what a snake adds to it, a straw target, and a hand that gets steadier by practice.
// An arrow with venom is taken in hand on purpose, like a tool of its own. What sticks in the target stays there until she pulls it out.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { noise } from './island.js';
import { timber } from './landwood.js';
import { lashing, campWood, ropeMat } from './landcamp.js';
import { straw } from './matter.js';
import { TOOLS } from './survival.js';
import { MELEE_EQ, RANGED_EQ, EQUIP_INFO } from './wardrobe.js';
const { sin, cos, PI, hypot, max, min, abs } = Math, V = THREE.Vector3, v = (x, y, z) => new V(x, y, z);
/** what one arrow with venom counts for on a large animal */
export const VENOM = 2.5;
/** how far from the middle, what it counts */
const RINGS = [[.085, 10], [.19, 8], [.31, 6], [.44, 4], [9, 2]], SIZE = .56, THICK = .085, HIGH = 1.12, LEAN = .15;
/** how far a new hand trembles (an angle); practice: per arrow in the middle, at most on one day, from how far away */
const SWAY = .009, GAIN = .022, DAY = .16, FROM = 8, STEPS = [.12, .35, .65], HAND = ['still shaky', 'getting steadier', 'steady', 'steady, and I hardly think about it'];
const SAYS = ['', 'My arm has stopped arguing.', 'I see it, and it is already there.', 'I hardly think about it any more.'], N = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
/** what she can take in hand: nothing at all comes first, then utility tools + only the equipped weapon & ranged weapon from Me */
/* axe, spade and stick are tools first: they stay on the belt whatever blade she wears */ const PLAIN = new Set(['axe', 'shovel', 'stick']), WEAP_SET = new Set([...MELEE_EQ, ...RANGED_EQ].filter(k => !PLAIN.has(k)));
/** find the horse whose saddlebags are within reach right now (riding it, or standing within 4.5m) */
export const bagHorse = s => {
  const c = s.c;
  if (c.mode?.() === 'ride') { const H = c.horse?.(); return H?.tk?.s && H?.tk?.sb ? H : null; }
  const me = c.me?.(); if (!me) return null;
  let best = null, bd = 4.6;
  for (const H of c.herd?.() || []) {
    if (!H.tame || !(H.tk?.s && H.tk?.sb)) continue;
    const d = hypot(H.pos.x - me.x, H.pos.z - me.z);
    if (d < bd) { bd = d; best = H; }
  }
  return best;
};
export const carried = s => {
  s.ward?.syncWeapons?.();
  const eqW = s.ward?.equipped?.('weapon'), eqR = s.ward?.equipped?.('ranged');
  const o = [];
  for (const k of TOOLS) {
    if (WEAP_SET.has(k)) continue;
    if (s.items[k] > (k === 'stone' && s.flags.flint ? 2 : 0)) o.push(k);
  }
  const at = o.includes('lasso') ? 1 : 0;
  if (eqW && !PLAIN.has(eqW)) o.splice(at, 0, eqW);
  if (eqR) {
    const pos = o.includes('lasso') ? (eqW && !PLAIN.has(eqW) ? 2 : 1) : (eqW && !PLAIN.has(eqW) ? 1 : 0);
    o.splice(pos, 0, eqR);
    if ((eqR === 'bow' || eqR === 'hornbow') && s.items.varrows > 0) o.splice(pos + 1, 0, 'varrows');
  }
  // Surface horse saddlebag backup weapons directly on the quick belt when mounted or beside the horse!
  const bH = bagHorse(s);
  if (bH) {
    s.horseMenu?.autoFillBag?.(bH);
    const bw = bH.bagWep?.weapon, br = bH.bagWep?.ranged;
    if (bw && bw !== eqW && (s.items[bw] || 0) > 0 && !o.includes(bw)) o.push(bw);
    if (br && br !== eqR && (s.items[br] || 0) > 0 && !o.includes(br)) o.push(br);
  }
  return o.length ? ['hands', ...o] : o;
};
export const held = s => (s.tool === 'bow' || s.tool === 'hornbow') && s.archery.on ? 'varrows' : s.tool;
export const take = (s, k) => {
  if (k === 'bow' || k === 'hornbow' || k === 'varrows') s.archery.tip = k === 'varrows';
  const id = k === 'varrows' ? (s.ward?.equipped?.('ranged') === 'hornbow' && s.items.hornbow > 0 ? 'hornbow' : (s.items.bow > 0 ? 'bow' : 'hornbow')) : k;
  const bH = bagHorse(s);
  if (bH && EQUIP_INFO[id]) {
    const slot = EQUIP_INFO[id][0];
    if (bH.bagWep?.[slot] === id && s.horseMenu?.swapLoadout?.(bH, slot)) return;
  }
  if (EQUIP_INFO[id] && !(PLAIN.has(id) && s.ward?.equipped?.('weapon'))) s.ward?.equip?.(id);
  s.tool = id; s.dirty = true;
};
let SHAPE = null;
/** a rope of straw wound into a disc and sewn, three poles behind it, two pegs under it. It looks the way she came from */
export function targetShape() {
  if (SHAPE) return SHAPE;
  const G = [], R = [], P = [], C = [], I = [], S = 30, pitch = .056, turns = SIZE / pitch;
  /** a point of the straw: b how far up on its strand (0 in the groove). The rows run along the strand, or its grooves would be ragged */
  const put = (r, a, z, b, face) => { const x = cos(a) * r, y = sin(a) * r, l = (.58 + .42 * b) * (.80 + .34 * noise(a * r * 34 + 40, r * 18)); P.push(x, y, z); let c = [.80 * l, .62 * l, .33 * l]; if (face) { const w = r + .012 * (noise(x * 14 + 5, y * 14) - .5), worn = .74 + .26 * noise(x * 40, y * 40 + 9), mix = t => { c = c.map((e, i) => e + (t[i] * (.6 + .4 * b) - e) * worn); }; if (w < RINGS[0][0]) mix([.56, .10, .05]); else for (const [e] of RINGS.slice(1, 4)) if (abs(w - e) < .021) mix([.055, .045, .04]); } C.push(...c); };
  const coil = (n, side) => { const L = [[0, .7]]; for (let i = 0; i <= turns * n; i++) L.push([i / n, sin(i % n / n * PI)]); return L.map(([w, b], k) => j => put(k ? min(SIZE, pitch * (w + (side < 0 ? j : S - j) / S)) : 0, j / S * 2 * PI, side * (THICK + .014 * b), b, side < 0)); };
  const rows = coil(3, -1); for (let i = 0; i <= 6; i++) { const b = i % 2, z = (i / 3 - 1) * THICK; rows.push(j => put(SIZE + .020 * b, j / S * 2 * PI, z, b)); } rows.push(...coil(2, 1).reverse());
  for (const f of rows) for (let j = 0; j <= S; j++) f(j);
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const boss = new THREE.BufferGeometry(); boss.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); boss.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); boss.setIndex(I); boss.computeVertexNormals();
  const T = (p, r, seed, cap = [0, 1]) => G.push(timber(p, t => r * (1 - .22 * t), { seg: 8, rings: 8, seed, col: t => .62 + .38 * min(1, t * 3), cap }));
  for (const e of [-1, 1]) { T([v(e * .56, -.28, .03), v(e * .30, .82, .125), v(e * -.07, 1.98, .235)], .038, 61 + e); T([v(e * .21, .575, .17), v(e * .205, .572, -.02), v(e * .20, .566, -.17)], .021, 66 + e, [1, 1]); R.push(lashing(e * .385, .535, .075, .058, 'x', 3, 41 + e)); }
  T([v(0, -.28, .98), v(.015, .8, .62), v(-.01, 1.90, .285)], .036, 64); T([v(-.60, .53, .045), v(0, .545, .055), v(.60, .528, .045)], .028, 65, [1, 1]); R.push(lashing(0, 1.80, .235, .078, 'y', 4, 44));
  return SHAPE = [boss, mergeGeometries(G), mergeGeometries(R)];
}
export class Archery {
  constructor(s) { this.s = s; this.tip = false; this.k = 0; this.day = 0; this.n = 0; this.best = 0; this.p = new V(); this.q = new V(); this.sway = SWAY; }
  /** is an arrow with venom on the string? */
  get on() { return this.tip && this.s.items.varrows > 0; }
  get left() { return this.s.items[this.on ? 'varrows' : 'arrows'] || 0; }
  get step() { return STEPS.filter(e => this.k >= e).length; }
  get hand() { return `My hand: ${HAND[this.step]}.`; }
  /** no arrow of the kind she wants */
  none() { return this.s.items.varrows > 0 ? 'Only the ones with venom left. Those I take on purpose.' : 'Out of arrows. I can whittle some from wood.'; }
  /** the point of a target that lies under the ring of the bow */
  /** her own targets and those of the range */
  all() { return this.s.builds.filter(b => b.id === 'target').concat(this.s.range?.T || []); }
  mark(r = SIZE + .5) { const s = this.s, cam = s.c.camera; for (const b of this.all()) { if ( abs(b.x - cam.position.x) > 50 || abs(b.z - cam.position.z) > 50) continue; const o = b.boss.worldToLocal(this.p.copy(cam.position)), d = this.q.set(0, 0, -1).applyQuaternion(cam.quaternion).transformDirection(b.inv ??= b.boss.matrixWorld.clone().invert()), t = (-THICK - o.z) / d.z; if (o.z < 0 && t > 0 && hypot(o.x + d.x * t, o.y + d.y * t) < r) return b.boss.localToWorld(o.addScaledVector(d, t)); } return null; }
  /** she looks straight at the straw of a target */
  faced() { return !!this.mark(SIZE); }
  /** her hand trembles, less from day to day. At animals she has the help she always had */
  aim(from) { const q = this.mark(); if (!q) return null; const l = q.distanceTo(from) * this.sway * (1 - .8 * this.k) * (1 - 2 * this.s.ward.k('bow')) * (this.s.has_('steady') ? .5 : 1) * (this.s.agility?.aimSteady() ?? 1), a = Math.random() * 2 * PI, r = Math.sqrt(Math.random()) * l, c = this.s.c.camera, e = new V(cos(a) * r, sin(a) * r, 0).applyQuaternion(c.quaternion); return q.clone().add(e); }
  /** one has left the string */
  used() { const s = this.s, p = this.on; s.items[p ? 'varrows' : 'arrows']--; if (p && !s.items.varrows) { this.tip = false; setTimeout(() => s.c.toast('That was the last of the venom.', 2400), 2600); } return p; }
  // ---- the target ----
  build(b, G, put, K) { const [boss, wood, rope] = targetShape(); put(wood, K.camp ??= campWood()); put(rope, K.rope ??= ropeMat()); const m = b.boss = put(boss, K.straw, 0, HIGH, 0); m.rotation.x = LEAN; m.userData.aim = b; this.s.c.solids.push({ x: b.x, z: b.z, r: .42 }); }
  /** an arrow went into the straw */
  struck(a, m, at) {
    const s = this.s, c = s.c, q = m.worldToLocal(this.p.copy(at)); a.keep = 1; a.at = m.userData.aim; if (q.z > 0) { a.ring = 0; return; } const r = hypot(q.x, q.y); a.ring = RINGS.find(e => r < e[0])[1]; if (a.at.range) s.range.hit(a.ring); const me = c.me(), d = hypot(me.x - a.at.x, me.z - a.at.z);
    if (a.ring === 10) c.toast(d < 5 ? 'From here, anybody could.' : ['Dead centre.', 'In the red. I meant that.', 'The middle. Of course.'][Math.random() * 3 | 0], 1700); else if (a.ring === 8 && d > FROM) c.toast('Close.', 1100);
    if (d < FROM) return; const t = s.diary.page.n, was = this.step; if (t !== this.day) { this.day = t; this.n = 0; } const g = min(GAIN * a.ring / 10 * min(1.5, .7 + d / 40) * (1 - this.k), max(0, DAY - this.n)); this.k += g; this.n += g; s.dirty = true; if (this.step > was) setTimeout(() => c.toast(SAYS[this.step], 3000), 2400);
  }
  at(b) { return this.s.arrows.filter(a => a.keep && a.at === b); }
  actions(near) { const s = this.s; for (const b of this.all()) { const n = this.at(b).length; if (n) near(b.x, b.z, 2.1, n > 1 ? 'Take the arrows' : 'Take the arrow', () => { s.busy = .7; s.hands.take(b.x, b.G.position.y + HIGH, b.z, () => this.pull(b)); }); } }
  /** all of them out again, and what they were worth */
  pull(b, quiet) {
    const s = this.s, L = this.at(b), n = L.length; if (!n) return; let sum = 0; for (const a of L) { sum += a.ring || 0; a.keep = 0; s.group.remove(a.m); s.arrows.splice(s.arrows.indexOf(a), 1); } const p = L.filter(a => a.venom).length; if (n > p) s.add('arrows', n - p); if (p) s.add('varrows', p); s.c.sound.rustle(); s.dirty = true; if (quiet || !sum) return;
    const top = n > 2 && sum / n > this.best + .05, first = !this.best; if (top) this.best = sum / n; s.c.toast(`${N[n] || n} arrow${n > 1 ? 's' : ''}, ${sum} points.${top && !first ? ' My best so far.' : ''}`, 3000);
  }
  data() { const r = x => +x.toFixed(3); return { k: r(this.k), d: this.day, n: r(this.n), b: r(this.best), v: this.tip ? 1 : 0, a: this.s.arrows.filter(a => a.keep && a.host).map(a => [r(a.at.x), r(a.at.z), ...a.host.p.toArray().map(r), ...a.host.d.toArray().map(r), a.ring || 0, a.venom ? 1 : 0]) }; }
  load(d) {
    if (!d || typeof d !== 'object') return; const s = this.s, f = (x, e = 0) => Number.isFinite(+x) ? +x : e; this.k = min(1, max(0, f(d.k))); this.day = f(d.d); this.n = f(d.n); this.best = f(d.b); this.tip = !!d.v;
    for (const q of Array.isArray(d.a) ? d.a.slice(0, 60) : []) { if (!Array.isArray(q) || !q.every(Number.isFinite)) continue; const b = this.all().find(b => hypot(b.x - q[0], b.z - q[1]) < .1); if (!b) { s.items[q[9] ? 'varrows' : 'arrows'] = (s.items[q[9] ? 'varrows' : 'arrows'] || 0) + 1; continue; }
      const m = new THREE.Mesh(s.arrowGeo(!!q[9]), s.arrowM); m.castShadow = true; s.group.add(m); s.arrows.push({ m, v: v(0, 0, 0), stuck: 160, t: 9, tr: null, len: 0, d: v(0, 0, 1), tt: 9, keep: 1, at: b, ring: q[8], venom: !!q[9], wob: 1, host: { m: b.boss, p: v(q[2], q[3], q[4]), d: v(q[5], q[6], q[7]) } }); }
  }
}
