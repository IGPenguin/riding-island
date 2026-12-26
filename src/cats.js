// The cats of the island. The people left, the cats did not. Fish or meat, put down and then left alone, a few times: then one of them blinks, and moves in with her.
// After that it does as it likes: sleeps by the fire and at her feet, hunts butterflies, washes, brings things. It never comes when it is called.
import * as THREE from 'three';
import { Cat } from './cat.js';
import { cross } from './catbody.js';
import { height, offshore, fresh, smooth as ss } from './island.js';
const V = THREE.Vector3, { sin, cos, abs, min, max, hypot: hyp, atan2, PI } = Math, { clamp } = THREE.MathUtils, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), pick = l => l[(rnd() * l.length) | 0], wrap = a => atan2(sin(a), cos(a));
const BOYS = ['Admiral', 'Mackerel', 'Smokey', 'Mister Paws', 'Tar', 'Whiskers', 'Sardine', 'Felix', 'Button', 'Marmalade', 'Ship’s Cook', 'Oliver', 'Soot', 'Ziggy'], GIRLS = ['Duchess', 'Olive', 'Misty', 'Anchovy', 'Cleo', 'Pearl', 'Tilly', 'Minnow', 'Sesame', 'Velvet', 'Penny', 'Fig', 'Madame'];
const COON = { c: 'tabby', t: 2, w: .30, e: 2, k: 1 }, MANUL = { c: 'manul', t: 0, w: 0, e: 0, k: 2 }, DOLL = { c: 'seal', t: 0, w: .44, e: 0, k: 3 };
export const TREAT = ['fish', 'meat', 'cooked', 'crab'], NEED = 3, MAX_MINE = 7;
const NAME = { fish: 'a fish', meat: 'some meat', cooked: 'some roast', crab: 'a crab' }, START = [{ c: 'tabby', t: 1, w: .30, e: 0 }, { c: 'tortie', t: 0, w: .55, e: 3 }, { c: 'black', t: 0, w: .42, e: 1 }, COON, MANUL, DOLL], SEX = 'mffmmf';
/** what she would call it */
const coatOf = g => { if (g.k === 2) return 'manul'; const n = { tabby: 'tabby', silver: 'silver tabby', ginger: 'ginger', black: 'black', blue: 'grey', cream: 'cream', tortie: 'tortoiseshell', seal: 'seal point' }[g.c] || 'tabby'; const o = g.c === 'tortie' && g.w > .4 ? 'calico' : g.w > .4 && g.c !== 'seal' ? `${n} and white` : n; return g.k === 1 ? `shaggy ${o}` : o; };
const breed = D => D.g.k === 2 ? 'Manul. Far from home, and not in the mood' : `${D.coat[0].toUpperCase() + D.coat.slice(1)} ${['cat', 'Maine Coon', '', 'Ragdoll'][D.g.k | 0]}${D.age < 3 ? ', still a kitten' : ''}`;
export class Cats {
  constructor(s) { this.s = s; this.L = []; this.bait = []; this.on = null; this.id = 1; this.v = new V(); this.q = new V(); this.near = []; this.nearT = 0; this.homeP = null; this.queue = []; this.purring = 0; this.visit = null; this.seenB = new Map(); }
  get c() { return this.s.c; }
  get day() { return this.s.diary.page.n; }
  get mine() { return this.L.filter(D => D.tame); }
  She(D) { return D.sex === 'f' ? 'She' : 'He'; }
  // ---- who there is ----
  add(o) { const D = new Cat({ id: o.id || this.id, g: o.g, sex: o.sex, age: o.age ?? 3 }); this.id = max(this.id, D.id) + 1; Object.assign(D, { tame: 0, trust: 0, fed: .5, name: '', dam: 0, wait: 0, love: 0, ate: 0, st: 'idle', wt: rr(1, 6), flee: 0, chew: 0, goal: null, spot: null, coat: coatOf(o.g), miaow: rr(10, 40), greet: 0, gone: 0 }, o); D.pos.set(o.x, height(o.x, o.z), o.z); D.lod(9); D.root.visible = false; this.s.group.add(D.root); this.L.push(D); return D; }
  build() { const H = this.c.sights.spots.home || { x: -116, z: 68 }; const Q = this.c.sights.spots.stones || H; this.den = { x: H.x, z: H.z }; this.rocks = { x: Q.x, z: Q.z }; const M = this.c.sights.remains?.L.find(p => p.id === 'mast'); this.mast = M ? { x: M.x, z: M.z } : this.den; if (this.saved) this.load(this.saved); else this.wild(0); }
  /** those that live here from the start, or came with a later version of the island */
  wild(from) { START.forEach((g, i) => { if (i >= from) this.add({ sex: SEX[i], g, trust: g.k === 3 ? 1 : 0, ...this.free(this.lair(g), 4.5, 8) }); }); }
  /** a manul wants rocks and no company: it lives at the Old Stones. The ragdoll came with somebody else's ship */
  lair(g) { return g.k === 2 ? this.rocks : g.c === 'seal' ? this.mast : this.den; }
  /** dry ground with nothing on it, between a and b metres from P */
  free(P, a, b) { for (let i = 0; i < 40; i++) { const q = rr(0, 6.28), r = rr(a, b), x = P.x + cos(q) * r, z = P.z + sin(q) * r; if (offshore(x, z) < -3 && fresh(x, z) > .6 && !this.c.solids.some(o => o.r > 0 && abs(o.x - x) < 4 && abs(o.z - z) < 4 && hyp(o.x - x, o.z - z) < (o.r0 ?? o.r) + .3)) return { x, z }; } return { x: P.x + a, z: P.z }; }
  data() { const n = v => +v.toFixed(1); return { n: START.length, l: this.L.map(D => [D.id, D.sex, D.g, D.age, D.tame, D.trust, +D.fed.toFixed(2), D.name, n(D.pos.x), n(D.pos.z), D.dam, D.wait, D.love, D.ate, D.tl || 0, this.s.tricks.data(D)]) }; }
  load(d) { for (const q of (d.l || []).slice(0, 16)) { const [id, sex, g, age, tame, trust, fed, name, x, z, dam, wait, love, ate, tl, lb] = q; if (!Number.isFinite(x + z) || !g) continue; this.add({ id, sex: sex === 'f' ? 'f' : 'm', g, age: clamp(age | 0, 0, 3), tame: tame ? 1 : 0, trust: trust | 0, fed: clamp(+fed || 0, 0, 1), name: typeof name === 'string' ? name.slice(0, 18) : '', ...(tame ? { x, z } : this.free(this.lair(g), 4.5, 8)), dam: dam | 0, wait: wait | 0, love: love | 0, ate: ate | 0, tl: tl && typeof tl === 'object' ? tl : undefined, ln: lb > 0 ? { n: 0, b: lb, t: 0 } : undefined }); } this.wild(d.n ?? 5); }
  // ---- voices ----
  ear(p) { const c = this.c, m = c.me(), d = hyp(p.x - m.x, p.z - m.z), a = wrap(atan2(p.x - m.x, p.z - m.z) - c.camYaw()); return [clamp(1 - d / 26, 0, 1) ** 1.5, clamp(-sin(a) * min(1, d / 5), -.8, .8)]; }
  meow(D, k = 0) { const [v, p] = this.ear(D.pos); D.jawW = .34; D.jawT = .45; this.c.sound.meow(v, D.kit ? 1.75 : D.age < 3 ? 1.35 : D.sex === 'f' ? 1.08 : .92, p, k); }
  hiss(D) { const [v, p] = this.ear(D.pos); D.jawW = .5; D.jawT = .7; this.c.sound.spit(v, p); }
  show(D, k, t) { D.head = D.B.head; this.s.nature.show(D, k, t); }
  hearts(D, n = 5) { for (let i = 0; i < n; i++) this.c.fx.emit(D.pos.x + rr(-.1, .1), D.gy + .30, D.pos.z + rr(-.1, .1), rr(-.2, .2), rr(.4, .8), rr(-.2, .2), .028, 1.2, [1.9, .35, .45], 1, -.1); }
  once(k, text, t = 3800, wait = 0) { const s = this.s; if (s.flags[k]) return; s.flag(k); setTimeout(() => this.c.playing() && this.c.toast(text, t), wait); }
  /** a bang, a stone, a swing: gone */
  scare(D, x, z, t = 3) { if (D.tame && t < 4) t = 1.6; D.flee = max(D.flee, t); D.fx = x; D.fz = z; D.do = {}; D.goal = null; D.at = null; D.spot = null; if (this.on?.D === D) this.on = null; if (D.on) this.down(D, true); }
  bang(x, z, r) { for (const D of this.L) if (hyp(D.pos.x - x, D.pos.z - z) < r) this.scare(D, x, z, 5); }
  struck(p) { for (const D of this.L) { const d = hyp(D.pos.x - p.x, D.pos.z - p.z); if (d < 2.6 && abs(p.y - D.gy) < 1.2) { this.scare(D, p.x, p.z, 5); if (D.tame && d < .8) this.c.toast(`${D.name} will remember that. Cats do.`, 2800); } } }
  swung() { const R = this.c.rider.pos; for (const D of this.L) if (hyp(D.pos.x - R.x, D.pos.z - R.z) < 3.2) this.scare(D, R.x, R.z, 4); }
  /** she whistled. Horses come, dogs come */
  heard() { const me = this.c.me(), D = this.mine.filter(q => q.age >= 2 && q.pos.distanceTo(me) < 18).sort((a, b) => a.pos.distanceTo(me) - b.pos.distanceTo(me))[0]; if (!D) return; D.at = { x: me.x, y: me.y + 1.4, z: me.z }; D.stare = 3; D.goal = null; this.once('catcall', `${D.name} heard me. ${this.She(D)} looked. That was the answer.`, 3600, 1400); }
  // ---- supper, and hands ----
  food() { return TREAT.find(k => this.s.items[k] > 0); }
  actions(near, R) {
    const s = this.s; if (this.on || s.hens.held || s.dogs.on) return; const f = this.food(); let w = null, m = 11;
    for (const D of this.L) { const d = hyp(D.pos.x - R.x, D.pos.z - R.z); if (D.flee > 0 || D.jp) continue; if (D.tame) { if (d > 1.9 || D.v > .8 || D.gy - R.y > 1.5) continue; if (D.fed < .45 && f && !D.on) near(D.pos.x, D.pos.z, 1.9, `Feed ${D.name}`, () => this.put(f)); else near(D.pos.x, D.pos.z, 1.7, `Stroke ${D.name}`, () => this.stroke(D)); continue; } if (D.trust >= NEED && d < 2.0 && D.st === 'come') { near(D.pos.x, D.pos.z, 2.0, 'Let it sniff my hand', () => this.hand(D)); return; } if (d < m && D.trust < NEED && !(D.chew > 0)) { m = d; w = D; } }
    if (w && f && !this.bait.some(b => !b.eaten && hyp(b.x - R.x, b.z - R.z) < 14)) near(R.x + (w.pos.x - R.x) * .05, R.z + (w.pos.z - R.z) * .05, 3, `Put down ${NAME[f]}`, () => this.put(f, w));
  }
  /** on the ground, an arm's length away. What happens then is not up to her */
  put(k, D) { const s = this.s, c = this.c, R = c.rider; if (D) R.yaw = atan2(D.pos.x - R.pos.x, D.pos.z - R.pos.z); const x = R.pos.x + sin(R.yaw) * .72, z = R.pos.z + cos(R.yaw) * .72; s.busy = .8; s.hands.take(x, height(x, z) + .05, z, () => { if (!(s.items[k] > 0)) return; s.items[k]--; s.dirty = true; const m = s.dogs.lump(k); m.scale.setScalar(.8); m.position.set(x, height(x, z) + .025, z); m.rotation.y = rr(0, 6); this.bait.push({ m, k, x, z, y: height(x, z), t: 0, for: D }); c.sound.rustle(); this.once('catfood', 'Now a few steps back, and look away.', 3600, 500); }, 'give'); }
  ateBy(D, b) {
    const s = this.s, c = this.c, me = c.me(), d = D.pos.distanceTo(me); D.fed = 1; D.chew = 25; D.ate++; s.dirty = true; if (D.tame) { this.hearts(D, 3); D.love++; D.greet = 0; return; } if (d > 45) return; D.trust = min(NEED, D.trust + 1); s.log('catfed'); this.show(D, D.trust >= NEED ? 'heart' : 'q', 2);
    c.toast([0, 'It ate everything and left. I think that was a compliment.', 'It washed its face before it went. This close to me.', 'It looked at me and closed its eyes, slowly. So I did the same.'][D.trust], 3800); if (D.trust >= NEED) { D.slow = 0; D.chew = 4; this.once('catblink', 'If I stand still now, it might come by itself.', 3600, 5200); } s.save();
  }
  hand(D) { this.start('hand', D, 2.8, () => { const s = this.s; D.tame = 1; D.st = 'idle'; D.fed = max(D.fed, .8); this.hearts(D, 10); this.c.sound.tada(false); this.meow(D); s.dirty = true; if (this.visit === D) this.visit = null; s.nameHorse(this.card(D), this.mine.length > 1 ? 'One more' : 'I have been chosen', () => { s.log('cat', D.name); s.deeds.hit('cat'); s.flag('cat'); setTimeout(() => this.c.toast(`${D.name} lives with me now. I wasn’t asked.`, 3800), 900); this.once('catcamp', 'Cats look after themselves. Mostly.', 4600, 7000); s.save(); }); }); }
  card(D) { const o = { dog: 1, sex: D.sex, age: D.age, look: { name: `${breed(D)}. ${this.s.knack.of(D, 1)}` }, suggest: () => this.christen(D.sex) }; Object.defineProperty(o, 'name', { get: () => D.name, set: v => { D.name = v; } }); return o; }
  /** her cats in the book of animals */
  rows() { const C = { tabby: '#7d6a52', silver: '#a9a9a6', ginger: '#c77a35', black: '#262322', blue: '#7b828a', cream: '#dcc29b', tortie: '#6b3d22', seal: '#cdbda2', manul: '#9c9382' }; return this.mine.map(D => [[C[D.g.c] || C.tabby, D.g.c === 'seal' ? '#4a3a30' : D.g.w > .35 ? '#eee6d6' : C[D.g.c] || C.tabby], `${D.name}, ${D.g.k === 2 ? 'manul' : `${D.coat} ${['cat', 'Maine Coon', '', 'ragdoll'][D.g.k | 0]}`}`, this.s.knack.of(D, 1)]); }
  christen(x) { const used = this.L.map(D => D.name), l = (x === 'f' ? GIRLS : BOYS).filter(n => !used.includes(n)); return pick(l.length ? l : ['Cat']); }
  /** as long as it likes, and not a second longer */
  stroke(D) { const doll = D.g.k === 3 && D.age > 1, roll = !D.on && D.k.curl < .1 && (doll ? rnd() < .8 : D.love > 4 && rnd() < .35), enough = doll ? false : D.g.k === 2 ? rnd() < .45 : D.love < 12 && rnd() < .16; this.start('pet', D, 3.8, () => { D.love++; this.s.tricks.ease(D, 40); D.greet = 0; this.s.log('pet'); this.s.dirty = true; if (enough) { D.lashW = 1; D.earW = .8; this.c.sound.swish(); D.goal = { ...this.free(D.pos, 1.2, 2.6), v: 1.2 }; D.st = 'idle'; this.once('catbite', 'That was enough, apparently.', 3600); } else { this.hearts(D); D.slow = 0; if (doll && roll) this.once('catlimp', `${D.name} went completely limp. I checked. ${this.She(D)} is fine.`, 3600); } }); this.on.roll = roll; if (roll) this.belly(D); }
  /** it rolls away from her, paws and belly to her side, and she kneels closer */
  belly(D) { const o = this.on; D.side = -1; o.x += (D.pos.x - o.x) * .28; o.z += (D.pos.z - o.z) * .28; }
  start(k, D, T, then) { const R = this.c.rider, a = atan2(R.pos.x - D.pos.x, R.pos.z - D.pos.z); this.on = { k, D, T, t: 0, then, x: D.pos.x + sin(a) * .56, z: D.pos.z + cos(a) * .56, h: D.gy - height(R.pos.x, R.pos.z) }; this.s.busy = max(this.s.busy, T); D.st = 'held'; D.goal = null; D.spot = null; }
  /** right down to it, one hand along its back */
  pose(R, v, palm) {
    const o = this.on, t = o.t, D = o.D, S = D.size, dn = ss(0, .5, t) * (1 - ss(o.T - .5, o.T, t)), lo = 1 - clamp((o.h - .1) / .9, 0, 1), h = D.bone('head', this.v); { const b = D.bone('back', this.r ??= new V()).y - height(R.pos.x, R.pos.z), far = max(clamp((.34 - b) / .24, 0, 1), D.k.over * clamp((.44 - b) / .24, 1, 1.4)); this.low = (this.low || 0) + (far - (this.low || 0)) * .12; if (t < .1) this.low = far; } const deep = this.low * lo; R.crouch(dn * lo * (.60 + .06 * deep), dn * lo * .46, dn * .12); R.torso.rotation.x += dn * (.14 + .30 * lo + .52 * deep); R.head.rotation.x += dn * (.10 + .10 * lo - .22 * deep); R.smile = max(R.smile || 0, .6 * dn); R.root.updateMatrixWorld(true); if (dn < .1) return;
    const w = t * 2.7, k = .5 - .5 * cos(w), f = new V(sin(D.yaw), 0, cos(D.yaw)); let p; if (o.k === 'hand') p = D.mouth(this.q).addScaledVector(f, .05).setY(this.q.y - .015); else if (o.roll && D.k.over > .5) { p = this.q.copy(D.bone('back', this.r ??= new V())).lerp(D.bone('chest', this.r), .3 + .4 * k); p.y += .085 * S; } else { p = this.q.copy(h).setY(h.y + .070 * S); D.bone('chest', this.r ??= new V()); this.r.y += .035 + .05 * S; p.lerp(this.r, k); }
    const q = R.own(p); R.hold(0, R.own(R.hand(0, v())).lerp(q, ss(.25, .6, t) * dn), o.k === 'pet' ? palm(0, v(.1, -1, .15), v(.1, -.1, 1)) : palm(0, v(.1, 1, .1), v(.05, 0, 1)), 'relax', v(-.7, -.7, -.1), true); R.hold(1, v(.17, -.10 - .12 * dn, .30), palm(1, v(-.1, -1, .1), v(-.1, -.2, 1)), 'relax', v(.8, -.5, -.2));
  }
  // ---- moving ----
  go(D, x, z, v, stop = .3) { if (D.jp) return false; if (D.on) { this.down(D); return false; } const X = x - D.pos.x, Z = z - D.pos.z, d = hyp(X, Z); if (d < stop) { D.want = 0; return true; } let a = atan2(X, Z); if (D.hitWall > 0 || D.stuck) { D.turn ??= rnd() < .5 ? -1 : 1; a += D.turn * 1.3; D.turnT = .5; } else if ((D.turnT = (D.turnT || 0) - .016) < 0) D.turn = undefined; D.dir = a; D.want = min(v, .22 + max(0, d - stop) * 2.2); return false; }
  face(D, x, z) { const a = atan2(x - D.pos.x, z - D.pos.z); D.want = 0; D.dir = abs(wrap(a - D.yaw)) > .3 ? a : null; }
  /** nothing between it and the place it wants to jump to: no cat goes through a wall */
  open(D, g) { const H = this.c.sights.homeG; if (D.tame || !H) return true; const r = this.ray ??= new THREE.Raycaster(), a = this.q.set(D.pos.x, D.gy + .20, D.pos.z), b = this.v.set(g.x, g.y + .16, g.z).sub(a), l = b.length(); r.set(a, b.normalize()); r.far = l; return !r.intersectObject(H, true).length; }
  down(D, fast) { if (!D.on || D.jp) return; const p = this.free(D.on, .7, fast ? 1.5 : 1.1); D.leap(p.x, height(p.x, p.z), p.z, null); }
  // ---- places to sit: every level surface between knee and hip, found once in the shapes themselves ----
  tops(G, lo = .28, hi = 1.35, small = .045) {
    const A = new V(), B = new V(), C = new V(), n = new V(), cells = new Map(); G.updateMatrixWorld(true); G.traverse(m => { const g = m.geometry, P = g?.attributes.position; if (!m.isMesh || m.isInstancedMesh || !P) return; const I = g.index, N = I ? I.count : P.count, at = (v, i) => v.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(m.matrixWorld); for (let i = 0; i + 2 < N; i += 3) { at(A, i); at(B, i + 1); at(C, i + 2); const x = (A.x + B.x + C.x) / 3, y = (A.y + B.y + C.y) / 3, z = (A.z + B.z + C.z) / 3; n.crossVectors(B.sub(A), C.sub(A)); const l = n.length(); if (l < 1e-6 || n.y / l < .95) continue; const up = y - height(x, z); if (up < lo || up > hi) continue; const k = `${Math.round(x / .32)},${Math.round(y / .10)},${Math.round(z / .32)}`, q = cells.get(k) || { a: 0, x: 0, y: 0, z: 0 }; q.a += l / 2; q.x += x * l / 2; q.y = max(q.y, y); q.z += z * l / 2; cells.set(k, q); } });
    const out = []; for (const q of [...cells.values()].sort((a, b) => b.a - a.a)) { if (q.a < small || out.length > 9) break; const p = { x: q.x / q.a, y: q.y, z: q.z / q.a, r: .06 }; if (!out.some(o => hyp(o.x - p.x, o.z - p.z) < .8)) out.push(p); } return out;
  }
  scout(me) {
    const s = this.s, H = this.c.sights.homeG; if (!this.homeP && H && hyp(this.den.x - me.x, this.den.z - me.z) < 90) { this.homeP = this.tops(H); return; }
    for (const b of s.builds) if (['barrel', 'stable', 'bed'].includes(b.id) && !this.seenB.has(b) && hyp(b.x - me.x, b.z - me.z) < 40) { this.seenB.set(b, b.id === 'bed' ? this.tops(b.G, .10, .45, .02).map(p => ({ ...p, bed: 1 })).slice(0, 2) : this.tops(b.G).slice(0, b.id === 'barrel' ? 1 : 5)); return; } for (const b of this.seenB.keys()) if (!s.builds.includes(b)) this.seenB.delete(b);
  }
  /** where she lives, seen by a cat: bed first, then the fire */
  base() { const B = this.s.builds, k = id => B.filter(b => b.id === id).at(-1), b = k('tent') || k('bed') || k('shelter') || k('fire') || this.s.stable.L[0]; return b ? { x: b.x, z: b.z } : null; }
  /** a good place for the next hour */
  place(D, P, night, wet) {
    const s = this.s, o = [], taken = p => this.L.some(q => q !== D && (q.spot && hyp(q.spot.x - p.x, q.spot.z - p.z) < .5 || hyp(q.pos.x - p.x, q.pos.z - p.z) < .4)), N = r => b => hyp(b.x - P.x, b.z - P.z) < r;
    for (const b of s.builds.filter(N(16))) { if (b.id === 'fire' && b.fuel > 0 && !wet) for (let i = 0; i < 3; i++) { const a = rr(0, 6.28); o.push([night ? 5 : 1.2, { x: b.x + sin(a) * 1.45, z: b.z + cos(a) * 1.45, look: b }]); } if ((b.id === 'tent' || b.id === 'shelter') && (wet || night)) o.push([wet ? 8 : 2, { x: b.x + rr(-.3, .3), z: b.z + rr(-.3, .3) }]); }
    if (!wet) for (const p of D.tame ? [...this.seenB.values()].flat().filter(N(24)) : (this.homeP || []).filter(N(24))) o.push([p.bed ? 2.4 : night ? .8 : 1.8, { ...p, perch: p }]); if (!wet || !o.length) o.push([night ? .6 : 1.6, this.free(P, 1.5, D.tame ? 7 : 8)]);
    const l = o.filter(q => !taken(q[1])); if (!l.length) return this.free(P, 2, 6); let k = rnd() * l.reduce((a, q) => a + q[0], 0); for (const q of l) if ((k -= q[0]) <= 0) return q[1]; return l[0][1];
  }
  // ---- the day of a cat ----
  update(dt, t) {
    const s = this.s, c = this.c; if (!this.L.length) return; const me = c.me(), cam = c.camera.position, walk = c.mode() === 'walk', sp = walk ? c.rider.speed : abs(c.horse()?.speed || 0), night = c.weather.night > .5, wet = c.weather.rain > .35, f = c.camera.getWorldDirection(this.v), fx = f.x, fz = f.z; this.scout(me);
    this.still = walk && sp < .3 ? (this.still || 0) + dt : 0; for (const b of this.bait) b.t += dt; this.bait = this.bait.filter(b => { if (b.eaten || b.t > 240) { b.m.removeFromParent(); return false; } return true; });
    if ((this.nearT -= dt) < 0) { this.nearT = 1; const l = this.L.filter(D => D.pos.distanceTo(me) < 60); this.near = l.length ? c.solids.filter(o => o.r > 0 && l.some(D => abs(o.x - D.pos.x) < 9 && abs(o.z - D.pos.z) < 9)) : []; }
    if (this.on) { const o = this.on, D = o.D, R = c.rider; o.t += dt; if (!walk) { this.on = null; D.st = 'idle'; } else { const e = min(1, dt * 6), y = atan2(D.pos.x - R.pos.x, D.pos.z - R.pos.z); R.pos.x += (o.x - R.pos.x) * e; R.pos.z += (o.z - R.pos.z) * e; R.yaw += wrap(y - R.yaw) * e; R.speed = 0; if (o.t >= o.T) { this.on = null; D.st = 'idle'; D.wt = 4; D.do = {}; o.then?.(); } } }
    const fires = s.builds.filter(b => b.id === 'fire'), block = (p, r) => { let h = false; for (const b of fires) { const x = p.x - b.x, z = p.z - b.z, e = hyp(x, z); if (e < .82 && e > .001) { p.x += x / e * (.82 - e); p.z += z / e * (.82 - e); h = true; } } if (s.stable.L.length && s.stable.block(p, r)) h = true; for (const o of this.near) { const x = p.x - o.x, z = p.z - o.z, m = (o.r0 ?? o.r) + r; if (abs(x) > m || abs(z) > m) continue; const e = hyp(x, z); if (e < m && e > .001) { p.x += x / e * (m - e); p.z += z / e * (m - e); h = h || e < m - .02; } } return h; }; // a fence is nothing to a cat
    let purr = 0, side = 0; if (c.playing() && !s.rest) this.call(dt, me, night);
    for (const D of this.L) {
      const d = D.pos.distanceTo(me), dc = hyp(D.pos.x - cam.x, D.pos.y - cam.y, D.pos.z - cam.z); if (d > 75 && dc > 75) { D.root.visible = false; D.far = 1; D.goal = null; continue; } if (D.far) { D.far = 0; D.greet = D.tame ? 1 : 0; D.fresh = true; }
      D.want = 0; D.dir = null; D.wt -= dt; if (D.chew > 0) D.chew -= dt; if (D.stare > 0) D.stare -= dt; if (D.jawT > 0 && (D.jawT -= dt) <= 0) D.jawW = 0; D.fed = max(0, D.fed - dt / 2600); D.pupilW = D.hunt ? .95 : night ? .90 : c.weather.night > .2 ? .65 : .36; if (D.trust < NEED || !D.tame) D.cosy = 0; this.think(D, dt, me, sp, walk, d, night, wet);
      const x = D.pos.x - cam.x, z = D.pos.z - cam.z, seen = dc < 4 || dc < 62 && (x * fx + z * fz) / max(.1, hyp(x, z)) > .1; D.mat.userData.u.uFur.value.w = c.weather.night > .4 ? (D.tame ? .5 : 1) * ss(2.5, 7, dc) * (1 - (D.sleep || 0)) : 0; if (D.hold2) D.do.low = 1; D.lod(dc); D.update(min(dt, .05), block, seen);
      if (!D.on && !D.jp) { for (const o of this.L) if (o !== D && !o.on) { const ex = D.pos.x - o.pos.x, ez = D.pos.z - o.pos.z, e = hyp(ex, ez), m = .15 + .16 * (D.size + o.size); if (e < m && e > .001 && !(D.dam === o.id || o.dam === D.id)) { D.pos.x += ex / e * (m - e) * .5; D.pos.z += ez / e * (m - e) * .5; } } if (walk && !this.on && d < .26 && d > .01) { D.pos.x += (D.pos.x - me.x) / d * (.26 - d); D.pos.z += (D.pos.z - me.z) / d * (.26 - d); } }
      if (D.purr > 0 && d < 5) { const [v, p] = this.ear(D.pos); if (v * D.purr > purr) { purr = v * D.purr; side = p; } }
    }
    c.sound.purr?.(c.playing() ? purr : 0, side);
  }
  /** dusk by a fire: somebody has smelled supper. This is how most people meet a cat */
  call(dt, me, night) {
    const s = this.s, P = this.base(); if (this.visit) { const D = this.visit; if (!this.L.includes(D) || D.tame) this.visit = null; else if (!night && s.c.weather.night < .1 && D.pos.distanceTo(me) > 40) { this.visit = null; } return; }
    if ((this.vt = (this.vt ?? 25) - dt) > 0) return; this.vt = 20; if (this.day < 2 || this.vDay === this.day || !P || s.c.weather.night < .25 || s.c.weather.rain > .3 || hyp(P.x - me.x, P.z - me.z) > 14 || s.dogs.raid || this.mine.length > 1 || !s.builds.some(b => b.id === 'fire' && b.fuel > 0 && hyp(b.x - me.x, b.z - me.z) < 14)) return;
    const D = this.L.filter(q => !q.tame && q.g.k !== 2 && (q.g.c !== 'seal' || q.trust > 1) && q.age >= 3 && q.pos.distanceTo(me) > 40).sort((a, b) => b.trust - a.trust || a.id - b.id)[0]; if (!D) return; const y = s.c.camYaw(); for (let i = 0; i < 20; i++) { const a = y + PI + rr(-1, 1), r = rr(17, 22), x = me.x + sin(a) * r, z = me.z + cos(a) * r; if (offshore(x, z) > -3 || fresh(x, z) < .6) continue; D.pos.set(x, height(x, z), z); D.on = null; D.jp = null; D.fresh = true; D.do = {}; D.st = 'idle'; D.goal = null; D.wt = 0; this.visit = D; this.vDay = this.day; break; }
  }
  think(D, dt, me, sp, walk, d, night, wet) {
    const s = this.s, c = this.c; D.lashW = 0; D.earW = 0; D.leanW = 0; D.wig = 0; D.purr = 0; D.do.arch = 0; if (D.st !== 'greet' && !(D.stare > 0)) D.at = null; D.tailW = 0; D.upW = .35;
    if (D.jp) return; if (D.st === 'held') return this.held(D, me);
    // running away: a few fast metres, then something high, then an insulted look
    if (D.flee > 0) { D.flee -= dt; D.nap = 0; D.do.low = 0; if (D.on) { if (d > 2.2 || D.on.y - me.y > 1) { D.flee = 0; D.st = 'idle'; D.wt = 9; D.do = { sit: 1 }; } else this.down(D, true); return; } const p = (D.tame ? [...this.seenB.values()].flat() : this.homeP || []).find(p => hyp(p.x - D.pos.x, p.z - D.pos.z) < 2.4 && hyp(p.x - D.fx, p.z - D.fz) > 2.5); if (p && rnd() < dt * 3 && this.open(D, p)) { D.leap(p.x, p.y, p.z, p); return; } D.dir = atan2(D.pos.x - D.fx, D.pos.z - D.fz) + sin(D.t * 2 + D.id) * .4; if (D.hitWall > 0 || D.stuck) D.dir += 1.5; D.want = 6.2; D.earW = .6; if (D.flee <= 0) { D.st = 'idle'; D.wt = 6; D.do = { sit: 1 }; D.stare = 5; D.at = { x: me.x, y: me.y + 1.4, z: me.z }; } return; }
    // dogs
    if ((D.dg = (D.dg || 0) - dt) < 0) { D.dg = .4; D.dog = s.dogs.L.find(o => o.age > 0 && !(o.tame && (s.knack.bold(D) || s.knack.dog(o, 4) >= .4)) && hyp(o.pos.x - D.pos.x, o.pos.z - D.pos.z) < (o.tame ? o.v > 1.5 ? 2.4 : 1.1 : 6)); } if (D.dog && !D.on) { const o = D.dog, e = hyp(o.pos.x - D.pos.x, o.pos.z - D.pos.z); this.face(D, D.pos.x + (o.pos.z - D.pos.z), D.pos.z - (o.pos.x - D.pos.x)); D.nap = 0; D.goal = null; D.do = { arch: 1 }; D.at = o.pos; D.earW = 1; D.pupilW = 1; if ((D.hs = (D.hs || 0) - dt) < 0) { D.hs = rr(1.6, 3); this.hiss(D); } if (e < (o.tame ? .6 : 2.2)) this.scare(D, o.pos.x, o.pos.z, 2.5); else if (o.tame && e < 1.2 && o.v < 2) { this.dogs_ = 1; this.once('catdog', `${o.name} has learned something about cats today.`, 3400, 1200); } return; }
    // people, for a cat that does not live with her
    const T = min(NEED, D.trust), P = D.tame ? this.base() || (D.own ??= { x: D.pos.x, z: D.pos.z }) : this.visit === D ? { x: me.x, z: me.z, r: 8 } : this.lair(D.g);
    if (!D.tame) {
      if (this.hush > 0) this.hush -= dt / this.L.length; if (!s.flags.cats1 && d < 16 && D.root.visible) { this.hush = 11; s.flag('cats1'); s.log('cats'); this.meow(D); this.show(D, 'q', 3); c.toast(night ? 'Two lamps at the edge of the dark. A cat. It lives here, by the look of it.' : 'A cat. It saw me long before I saw it.', 3800); this.once('cathint', this.food() ? 'It is looking at my bag. I have fish in there, or meat. I could put some down.' : 'A cat won’t be caught. But fish or meat, put on the ground, is a different matter.', 4400, 5200); }
      if (d < 11 && D.g.k && D.root.visible && s.flags.cats1 && !(this.hush > 0)) D.g.k === 3 ? this.once('catdoll', 'Blue eyes, white stockings. Some ship lost a cat.', 4200, 600) : D.g.k === 2 ? this.once('catmanul', 'A round grey cat with the face of a judge.', 4200, 2600) : this.once('catcoon', 'As big as a dog, that one. What a tail.', 3800, 2600);
      const lim = ([5.5, 3.4, 1.9, .3][T] + max(0, sp - 1.5) * (T > 2 ? .4 : 1.6)) * (D.on ? .5 : 1), b = !(D.chew > 0) && this.bait.find(b => !b.eaten && (!b.by || b.by === D) && hyp(b.x - D.pos.x, b.z - D.pos.z) < 16);
      if (d < lim && sp > .5) { if (sp > 3 && T < 3 && s.flags.cats1 && !(this.hush > 0)) this.once('catrun', 'Nobody has ever caught a cat by running.', 3200); return this.scare(D, me.x, me.z, 2.2); }
      if (b) { // supper. But somebody is standing there
        if (D.ate >= (D.g.k === 2 ? 1 : 2 + (T > 1 ? 1 : 0))) { if (hyp(b.x - D.pos.x, b.z - D.pos.z) > .8) this.go(D, b.x, b.z, .5, .6); else { D.do = { sit: 1 }; D.lashW = .4; D.chew = 60; this.once('catfull' + this.day, 'One sniff. Not hungry. Not today.', 2800); } return; }
        const e = hyp(me.x - b.x, me.z - b.z), ok = e > [3.6, 2.4, 1.2, .5][T] || this.still > 4 + rnd() && e > [1.6, 1.1, .7, .3][T]; b.by = ok ? D : null; if (!ok) { D.goal = null; if (D.on) this.down(D); else this.face(D, b.x, b.z); D.do = { sit: 1 }; D.at = { x: b.x, y: b.y, z: b.z }; D.lashW = .5; return; } return this.eat(D, b, dt, T < 2 ? .42 : .7);
      }
      if (T >= NEED && walk && d < 16 && !(D.chew > 0)) { // it has made up its mind
        if (this.still > 1.6 || D.st === 'come' && sp < .4) { D.st = 'come'; D.nap = 0; D.do = {}; D.tailW = 1; D.upW = .8; D.at = { x: me.x, y: me.y + 1.1, z: me.z }; if (this.go(D, me.x, me.z, .75, .62)) { this.face(D, me.x, me.z); D.do = { sit: D.wt < -3 ? 1 : 0 }; if (rnd() < dt * .25) this.meow(D); if (rnd() < dt * .2) D.slow = 0; D.purr = .5; } return; } if (D.st === 'come') { D.st = 'idle'; D.wt = 4; D.do = { sit: 1 }; }
      }
      if (d < 13 && !D.nap) { D.at = { x: me.x, y: me.y + 1.3, z: me.z }; if (this.still > 5 && rnd() < dt * .08) D.slow = 0; }
      return this.idle(D, dt, P, night, wet, d);
    }
    // ---- hers
    if (D.trick) { if (D.st !== 'trick') D.trick = null; else return s.tricks.cat(D, dt, me, d); }
    if (s.knack.bold(D)) wet = false; if (D.watch > 0 && s.knack.prowl(D, dt, me, sp, walk, d, night)) return;
    const b = this.bait.find(b => !b.eaten && (!b.by || b.by === D) && hyp(b.x - D.pos.x, b.z - D.pos.z) < 14); if (b && D.fed < .8) { b.by = D; return this.eat(D, b, dt, 1.4); }
    if (s.rest && !s.rest.waking && P) { const r = s.rest; if (hyp(r.x - D.pos.x, r.z - D.pos.z) < 30) { if (D.st !== 'bed') { D.st = 'bed'; const i = this.mine.indexOf(D), k = i % 2 ? 1 : -1, x = r.x - sin(r.yaw) * (.5 + .3 * (i >> 1)) + cos(r.yaw) * .52 * k, z = r.z - cos(r.yaw) * (.5 + .3 * (i >> 1)) - sin(r.yaw) * .52 * k; D.on = null; D.pos.set(x, height(x, z), z); D.yaw = r.yaw + k * 1.2; D.fresh = true; D.do = { curl: 1 }; D.k.curl = 1; D.nap = 1; D.cosy = 1; } D.purr = .7; return; } } else if (D.st === 'bed') { D.st = 'idle'; D.wt = rr(3, 8); }
    if (D.age < 2) return this.kitten(D, dt, me, d, night, wet, P);
    // she is back: tail up, round her legs, twice
    if (D.greet && walk && d < 11 && sp < 3 && !wet && D.fed > .02) { if (D.st !== 'greet') { D.st = 'greet'; D.wt = 14; D.nap = 0; D.do = {}; this.meow(D); D.ra = null; } } if (D.st === 'greet') { if (D.wt < 0 || d > 16 || !walk || sp > 3.4) { D.st = 'idle'; D.greet = 0; D.wt = 2; D.do = {}; } else { this.rub(D, dt, me, sp, d); return; } }
    if (D.fed < .25 && walk && d < 9 && sp < 2.5 && !night) { if ((D.miaow -= dt) < 0) { D.miaow = rr(9, 22); this.meow(D, 1); this.once('cathungry', `${D.name} says the bowl is empty. There is no bowl.`, 3400); } D.nap = 0; D.tailW = .9; D.upW = .8; D.at = { x: me.x, y: me.y + 1.3, z: me.z }; if (this.go(D, me.x, me.z, 1.1, .8)) { this.face(D, me.x, me.z); D.do = { sit: 1 }; } return; }
    if ((D.gt = (D.gt ?? rr(40, 90)) - dt) < 0) { D.gt = D.g.k === 3 ? rr(35, 80) : rr(70, 180); if (walk && this.still > 2 && d < 8 && !D.nap) D.greet = 1; }
    // horses are large and warm, and they know it
    if ((D.ht = (D.ht || 0) - dt) < 0) { D.ht = 1; for (const H of c.herd()) if (H.tame && hyp(H.pos.x - D.pos.x, H.pos.z - D.pos.z) < 8) { H.nerve = max(0, (H.nerve || 0) - .03); if (D.nap && H.act?.k === 'stall') this.once('catstable', `${H.name} sleeps better with ${D.name} in the straw.`, 3600); } }
    if (s.knack.prowl(D, dt, me, sp, walk, d, night)) return; this.idle(D, dt, P, night, wet, d);
  }
  held(D, me) { const o = this.on; if (o?.D !== D) { D.st = 'idle'; return; } D.nap = 0; D.goal = null; D.at = o.k === 'hand' ? { x: me.x, y: D.gy + .45, z: me.z } : null; D.purr = o.k === 'pet' ? ss(.6, 1.4, o.t) : .4; D.cosy = 1; if (!D.on) this.face(D, D.pos.x + (me.z - D.pos.z) + (me.x - D.pos.x) * .5, D.pos.z - (me.x - D.pos.x) + (me.z - D.pos.z) * .5); if (o.k === 'hand') { D.do = {}; D.upW = .7; D.tailW = 1; if (o.t > 1 && o.t < 1.1) D.slow = 0; } else { D.do = o.roll && o.t > .7 && o.t < o.T - .6 ? { over: 1 } : D.do.loaf || D.do.curl ? { loaf: 1 } : {}; D.tailW = 1; D.upW = .3 + .5 * max(0, sin(o.t * 2.7)); } }
  /** nose down, one ear back, in no hurry */
  eat(D, b, dt, v) { const d = hyp(b.x - D.pos.x, b.z - D.pos.z), reach = .27 * D.size + .055; D.nap = 0; D.goal = null; D.st = 'eat'; D.at = { x: b.x, y: b.y, z: b.z }; if (D.on) { this.down(D); return; } if (d > reach + .05) { D.do = { low: v < 1 && d < 4 ? 1 : 0 }; this.go(D, b.x, b.z, v, reach); return; } this.face(D, b.x, b.z); D.do = { eat: 1 }; b.eT = (b.eT || 0) + dt; if ((b.nt = (b.nt || .5) - dt) < 0) { b.nt = .5; const [q] = this.ear(D.pos); this.c.sound.burst(700, .06, .06 * q, 'bandpass', 1.8, 380); } b.m.scale.setScalar(.8 * max(.15, 1 - b.eT / 6)); if (b.eT > 5.6) { b.eaten = 1; D.st = 'idle'; D.wt = rr(7, 11); D.do = { groom: 1 }; this.ateBy(D, b); } }
  /** round her legs, leaning on them */
  rub(D, dt, me, sp, d) { D.upW = .7; D.tailW = 1; D.at = d > 1.4 ? { x: me.x, y: me.y + 1.2, z: me.z } : null; if (d > .95 || sp > .5) { this.go(D, me.x, me.z, sp > .5 ? sp + .7 : d > 4 ? 2.6 : 1.2, .55); return; } D.purr = 1; const a = atan2(D.pos.x - me.x, D.pos.z - me.z), k = D.ra ??= rnd() < .5 ? 1 : -1, n = a + k * .85, r = .33; this.go(D, me.x + sin(n) * r, me.z + cos(n) * r, .42, .05); D.leanW = -k * .9; D.tiltW = -k * .25; if (rnd() < dt * .12) D.ra = -k; if (D.wt < 1) D.tiltW = 0; }
  /** nothing in particular, done well */
  idle(D, dt, P, night, wet, d) {
    if (D.st !== 'idle') { D.st = 'idle'; D.wt = rr(1, 4); D.goal = null; D.hunt = null; D.tiltW = 0; } if (D.hunt) return this.stalk(D, dt);
    if (D.goal) { const g = D.goal; D.nap = 0; if (g.perch && !D.on && hyp(g.x - D.pos.x, g.z - D.pos.z) < 1.15) { if (this.L.some(q => q !== D && q.on === g.perch) || !this.open(D, g)) { D.goal = null; D.wt = .5; return; } this.face(D, g.x, g.z); D.leap(g.x, g.y, g.z, g.perch); D.goal = null; D.then = g; D.wt = rr(.8, 2); return; } D.upW = .3; D.tailW = D.tame && d < 8 ? .7 : 0; if (D.gT === undefined) D.gT = 25; if ((D.gT -= dt) < 0) { D.goal = null; D.gT = undefined; return; } if (this.go(D, g.x, g.z, g.v || .62, g.perch ? 1 : .16)) { D.goal = null; D.gT = undefined; D.then = g; D.wt = rr(.6, 2); } return; }
    if (D.nap && D.do.curl) D.cosy = D.tame; if (D.do.curl && D.tame && d < 2.5) D.purr = .35; if (D.wt > 0) { if (D.do.sit && !D.do.groom && rnd() < dt * .05) D.yawn = 0; if (D.do.sit || D.do.loaf) D.lashW = .12; return; }
    if (!D.on && !wet && !night && (D.hu = (D.hu ?? rr(5, 30)) - 1) < 0) { D.hu = rr(3, 9); const q = this.prey(D); if (q) { D.hunt = { q, t: 0, w: rr(.8, 1.8) }; D.do = {}; D.nap = 0; return; } }
    const R = rnd(), was = D.do; D.nap = 0; if (was.curl || was.loaf && rnd() < .5) { D.do = { stretch: 1 }; D.yawn = 0; D.wt = 1.9; return; }
    if (D.then) { const g = D.then; D.then = null; D.side = rnd() < .5 ? -1 : 1; if (g.bed && rnd() < .6) { D.do = { knead: 1 }; D.purr = 1; D.wt = rr(4, 7); D.then = { x: g.x, z: g.z }; return; } const z = night ? .75 : wet ? .6 : g.look ? .5 : .3; if (g.look) { D.at = { x: g.look.x, y: g.y || height(g.look.x, g.look.z) + .3, z: g.look.z }; } D.do = R < z ? { curl: 1 } : R < z + .3 ? { loaf: 1 } : R < .92 ? { groom: 1 } : { sit: 1 }; D.nap = D.do.curl || D.do.loaf && rnd() < .5 ? 1 : 0; D.wt = D.do.curl ? rr(28, 80) : D.do.loaf ? rr(14, 40) : rr(5, 12); return; }
    if (R < .22) { D.do = { sit: 1 }; D.wt = rr(4, 11); return; } if (R < .38) { D.do = { groom: 1 }; D.wt = rr(6, 13); return; } if (D.on && R < .62) { D.do = { loaf: 1 }; D.wt = rr(12, 40); return; }
    if (D.on) { this.down(D); D.wt = .5; return; } D.do = {}; D.goal = this.place(D, P, night, wet); D.gT = 25; if (hyp(D.goal.x - D.pos.x, D.goal.z - D.pos.z) > 12) { D.goal.v = 2.2; D.gT = 60; }
  }
  /** something small that moves */
  prey(D) { const W = this.c.wild; let b = null, m = 8; for (const [l, y] of [[W.flies, 1.1], [W.lizs, .4]]) for (const q of l) { if (q.p.x > 9000 || q.her || q.held || q.p.y - D.gy > y) continue; const d = hyp(q.p.x - D.pos.x, q.p.z - D.pos.z); if (d < m) { m = d; b = q; } } return b; }
  /** flat on the ground, bottom wiggling, and then it misses */
  stalk(D, dt) {
    const h = D.hunt, q = h.q, d = hyp(q.p.x - D.pos.x, q.p.z - D.pos.z); h.t += dt; D.at = { x: q.p.x, y: q.p.y, z: q.p.z }; D.lashW = .7; D.pupilW = 1; if (h.done) { D.hunt = null; D.do = { groom: 1 }; D.wt = rr(6, 10); if (typeof q.v === 'number' && this.s.knack.caught(D)) { q.p.x = 9999; return; } this.c.me() && D.pos.distanceTo(this.c.me()) < 14 && D.tame && this.once('catmiss', `${D.name} missed. ${this.She(D)} is washing now, as if that had been the plan.`, 3800); return; }
    if (h.t > 20 || d > 10 || q.p.x > 9000) { D.hunt = null; D.do = {}; D.wt = 1; return; } D.do = { low: 1 }; if (d > 1.25) { this.go(D, q.p.x, q.p.z, d > 3.5 ? .8 : .34, 1.2); return; } this.face(D, q.p.x, q.p.z); D.wig = 1; if ((h.w -= dt) < 0) { const x = q.p.x, z = q.p.z; h.done = 1; D.wig = 0; if (offshore(x, z) < -2.5) { D.leap(x, height(x, z), z, null); D.jp.h += min(.5, max(0, q.p.y - D.gy) * .7); } q.t = 0; if (typeof q.v === 'number') q.v = 2.4; /* a lizard's; that of a butterfly is a direction */ }
  }
  /** small, brave for a second, and never far from its mother */
  kitten(D, dt, me, d, night, wet, P) {
    const m = this.L.find(q => q.id === D.dam) || null, e = m ? D.pos.distanceTo(m.pos) : 0; if (D.st === 'pounce') { D.wt -= 0; const o = D.pal; if (!o || D.wt < 0 || o.on) { D.st = 'idle'; D.wt = rr(1, 3); D.do = {}; return; } const k = D.pos.distanceTo(o.pos); D.at = o.pos; D.lashW = 1; if (k > .55) { D.do = { low: k < 1.6 ? 1 : 0 }; this.go(D, o.pos.x, o.pos.z, k > 1.6 ? 1.8 : .4, .5); } else if (!D.hop) { D.hop = 1; D.leap(o.pos.x - sin(D.yaw) * .12, height(o.pos.x, o.pos.z), o.pos.z - cos(D.yaw) * .12, null); } else { D.hop = 0; D.do = { over: 1 }; D.st = 'idle'; D.wt = rr(1.5, 3); } return; }
    if (m && e > 2.6 && !m.on) { D.nap = 0; D.do = {}; D.st = 'idle'; D.goal = null; D.tailW = .9; if (rnd() < dt * .3) this.meow(D); this.go(D, m.pos.x, m.pos.z, 2.2, .4); return; } if (m?.nap && !m.on && D.wt < 0) { if (this.go(D, m.pos.x + sin(D.id * 2) * .17, m.pos.z + cos(D.id * 2) * .17, .7, .07)) { D.do = { curl: 1 }; D.nap = 1; D.wt = 3; } return; }
    if (D.wt < 0 && !night && rnd() < .55) { const o = this.L.find(q => q !== D && q.age < 2 && q.pos.distanceTo(D.pos) < 3) || (m && !m.on ? m : null); if (o) { D.st = 'pounce'; D.pal = o; D.wt = 6; D.hop = 0; D.nap = 0; D.goal = null; return; } } this.idle(D, dt, m && !m.on ? m.pos : P, night, wet, d);
  }
  // ---- while she sleeps ----
  night() {
    const s = this.s, out = this.news = [], P = this.base(); this.visit = null; for (const D of this.L) { D.ate = 0; D.flee = 0; D.chew = 0; if (D.wait > 0) D.wait--; if (D.tame) { D.fed = max(0, D.fed - .22); if (P && hyp(D.pos.x - P.x, D.pos.z - P.z) > 25) { const q = this.free(P, 1.5, 4); D.pos.set(q.x, height(q.x, q.z), q.z); D.on = null; D.jp = null; D.fresh = true; } } if (D.age < 3) { D.grow(D.age + 1); if (D.age === 3) out.push([`${D.name} is a cat now. ${this.She(D)} knew it all along.`, 1]); } }
    // a mother moves her family in by herself
    for (const m of this.mine) if (m.sex === 'f' && m.g.k !== 2 && m.age >= 3 && !(m.wait > 0) && m.fed > .1 && this.mine.length < MAX_MINE) { const f = this.L.find(q => q.sex === 'm' && q.g.k !== 2 && q.age >= 3 && q.dam !== m.id && (!m.dam || q.dam !== m.dam)); if (!f || rnd() < .45) continue; m.wait = 7; const n = min(MAX_MINE - this.mine.length, 2 + (rnd() * 1.6 | 0)), K = []; for (let i = 0; i < n; i++) { const sx = rnd() < .5 ? 'f' : 'm', q = this.free(P || m.pos, .8, 2.4); K.push(this.add({ sex: sx, g: cross(m.g, f.g), age: 0, tame: 1, trust: NEED, fed: 1, name: this.christen(sx), dam: m.id, ...q })); } s.log('kittens', n); s.deeds.hit('kittens'); this.queue.push(K); out.push([`${m.name} has something to show me. ${K.map(q => q.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}!`, 3]); }
    // something on the pillow
    s.knack.cats(out);
    if (this.L.filter(q => !q.tame).length < 1 && this.day % 5 === 0) this.add({ sex: rnd() < .5 ? 'f' : 'm', g: cross(pick(START.slice(0, 4)), pick(START.slice(0, 4))), ...this.free(this.den, 4.5, 8) }); s.dirty = true;
  }
  morning() { const c = this.c, L = (this.news || []).sort((a, b) => b[1] - a[1]).slice(0, 1); this.news = null; L.forEach(([t]) => setTimeout(() => c.playing() && c.toast(t, 4600), 8600)); if (this.queue.shift()) setTimeout(() => c.sound.meow(.5, 1.8, 0, 0), 2200); for (const D of this.mine) D.greet = 1; }
}
