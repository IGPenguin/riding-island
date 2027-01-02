// The wild dogs. Their great-grandparents came off a ship, like everybody here. A small pack sleeps near the old bones; after dark it comes to see what there is.
// Hens and goats that run loose are supper, a fence, a fire or a torch is a reason to think twice, and raw meat is an argument. Whoever is fed often enough by
// the same hand begins to wait for it, and one evening walks home with her. A dog that is hers keeps the others away. Two of them make more.
import { onSight } from './firstsight.js';
import { sign } from './genes.js';
import * as THREE from 'three';
import { Dog } from './dog.js';
import { cross, pure, blood, BREEDS } from './dogbody.js';
import { height, offshore, fresh, smooth as ss } from './island.js';
import { obeys } from './tricks.js';
import { uPaws } from './shade.js';
import { worn } from './bandana.js';
const V = THREE.Vector3, { sin, cos, abs, min, max, hypot: hyp, atan2, PI } = Math, { damp, clamp } = THREE.MathUtils, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), pick = l => l[(rnd() * l.length) | 0], wrap = a => atan2(sin(a), cos(a));
const BOYS = ['Rufus', 'Biscuit', 'Pirate', 'Moss', 'Barnaby', 'Rocky', 'Pepper', 'Otis', 'Bandit', 'Bosun', 'Rusty', 'Scout', 'Toast', 'Captain'], GIRLS = ['Juno', 'Maple', 'Ginger', 'Nutmeg', 'Bonnie', 'Clover', 'Tansy', 'Millie', 'Wren', 'Cocoa', 'Saffron', 'Poppy', 'Sandy', 'Freckles'];
export const BAIT = ['meat', 'fish', 'cooked', 'crab'], NEED = 3, MAX_MINE = 8, TOP = 12.6;
/** nights before a new one feels at home, and nights she carries them */
const SETTLE = 5, CARRY = 4;
const NAME = { meat: 'some meat', fish: 'the fish', cooked: 'the roast', crab: 'the crab' };
/** per-breed combat traits: island dog, shepherd, labrador, collie, golden retriever, hound */
const BITE = [
  { dmg: 14, stun: 15, spd: 8.0, cd: 1.45, armor: 1.00, r: 22, flank: 0 },
  { dmg: 22, stun: 22, spd: 8.2, cd: 1.35, armor: 1.25, r: 26, flank: 0 },
  { dmg: 15, stun: 26, spd: 7.6, cd: 1.50, armor: 1.05, r: 22, flank: 0 },
  { dmg: 13, stun: 16, spd: 9.4, cd: 1.10, armor: 0.95, r: 24, flank: 1 },
  { dmg: 12, stun: 24, spd: 7.8, cd: 1.40, armor: 0.95, r: 22, flank: 0 },
  { dmg: 17, stun: 15, spd: 9.6, cd: 1.25, armor: 1.10, r: 30, flank: 1 },
];
function biteOf(D) {
  const f = D.g?.f; if (!Array.isArray(f) || !f.length) return BITE[0];
  let dmg = 0, stun = 0, spd = 0, cd = 0, armor = 0, r = 0, flank = 0, w = 0;
  for (let i = 0; i < BITE.length; i++) { const k = f[i] || 0; if (!k) continue; const b = BITE[i]; dmg += b.dmg * k; stun += b.stun * k; spd += b.spd * k; cd += b.cd * k; armor += b.armor * k; r += b.r * k; flank += b.flank * k; w += k; }
  if (w <= 0) return BITE[0];
  const sc = .85 + .15 * (D.size || 1);
  return { dmg: dmg / w * sc, stun: stun / w * sc, spd: spd / w, cd: cd / w, armor: armor / w, r: r / w, flank: flank / w };
}
/** what she would call that colour */
const coatOf = g => { const n = { ginger: 'ginger', sand: 'sandy', red: 'red', black: 'black', brown: 'brown', grey: 'grey', gold: 'golden', tan: g.s > .5 ? 'black and tan' : 'tan' }[g.c] || 'brown'; return g.p ? `spotted ${n}` : g.b ? 'brindled' : g.s > .5 && g.c === 'black' ? 'black and tan' : g.w > .6 ? `${n} and white` : n; };
export class Dogs {
  constructor(s) { this.s = s; this.L = []; this.bait = []; this.raid = null; this.done = 0; this.t = 0; this.id = 1; this.on = null; this.v = new V(); this.q = new V(); this.near = []; this.nearT = 0; this.howlT = 40; this.joined = 0; this.queue = []; }
  get c() { return this.s.c; }
  get day() { return this.s.diary.page.n; }
  get mine() { return this.L.filter(D => D.tame); }
  get wild() { return this.L.filter(D => !D.tame); }
  get guards() { return this.L.filter(D => D.tame && D.age >= 3); }
  He(D) { return D.sex === 'f' ? 'She' : 'He'; }
  // ---- who there is ----
  add(o) { const D = new Dog({ id: o.id || this.id, g: o.g, sex: o.sex, age: o.age ?? 3 }); this.id = max(this.id, D.id) + 1; Object.assign(D, { tame: 0, trust: 0, fed: .8, name: '', dam: 0, sire: 0, wait: 0, mode: 'follow', post: null, st: 'idle', wt: 0, nerve: 0, flee: 0, bold: .35 + .5 * ((D.id * .618) % 1), happy: 0, spot: null, love: 0, chew: 0, coat: coatOf(o.g), head: D.B.head }, o); D.pos.set(o.x, height(o.x, o.z), o.z); D.lod(9); this.s.group.add(D.root); this.L.push(D); return D; }
  drop(D) { this.L.splice(this.L.indexOf(D), 1); D.root.removeFromParent(); D.mesh.skeleton.dispose(); D.mat.dispose(); }
  /** a stray: of one breed, or what two of them made of it */
  genes() { const k = () => (rnd() * BREEDS.length) | 0; return rnd() < .5 ? pure(k(), rnd) : cross(pure(k(), rnd), pure(k(), rnd), rnd); }
  /** a dry, level place not far from the whale's bones; nobody else lives there */
  build() {
    const B = this.c.sights.spots.bones || { x: 120, z: 0 }; let best = 1e9; for (let i = 0; i < 260; i++) { const a = i * 2.39996, r = 24 + (i % 40), x = B.x + cos(a) * r, z = B.z + sin(a) * r; if (offshore(x, z) > -16 || fresh(x, z) < 4 || this.c.solids.some(o => o.r > 0 && hyp(o.x - x, o.z - z) < o.r + 1.6)) continue; let lo = 1e9, hi = -1e9; for (let k = 0; k < 6; k++) { const h = height(x + cos(k) * 4, z + sin(k) * 4); lo = min(lo, h); hi = max(hi, h); } const e = hi - lo + r * .02; if (e < best) { best = e; this.den = { x, z }; } } this.den ??= { x: B.x + 20, z: B.z };
    if (this.saved) this.load(this.saved); else this.pack(3);
  }
  pack(n) { const G = [pure(1), pure(2), pure(pick([0, 3, 4, 5]))]; for (let i = 0; i < n; i++) { const a = i * 2.1; this.add({ sex: 'mfm'[i % 3], g: this.L.length < 3 && !this.saved ? G[i] : this.genes(), x: this.den.x + cos(a) * 2.4, z: this.den.z + sin(a) * 2.4 }); } }
  data() { const n = v => +v.toFixed(1); return { r: this.done, j: this.joined, l: this.L.map(D => [D.id, D.sex, D.g, D.age, D.tame, D.trust, +D.fed.toFixed(2), D.name, n(D.pos.x), n(D.pos.z), D.mode, D.post ? [n(D.post.x), n(D.post.z)] : 0, D.dam, D.sire, D.wait, D.tl || 0, this.s.tricks.data(D), D.love | 0, D.band || 0, D.exp || 0, D.green ? 1 : 0]) }; }
  load(d) { this.done = d.r | 0; this.joined = d.j | 0; for (const q of (d.l || []).slice(0, 14)) { const [id, sex, g, age, tame, trust, fed, name, x, z, mode, post, dam, sire, wait, tl, lb, love, band, exp, green] = q; if (!Number.isFinite(x + z) || !g) continue; this.add({ id, green: green ? 1 : 0, sex: sex === 'f' ? 'f' : 'm', g: g.f || tame || trust ? g : this.genes(), age: clamp(age | 0, 0, 3), tame: tame ? 1 : 0, trust: trust | 0, fed: clamp(+fed || 0, 0, 1), name: typeof name === 'string' ? name.slice(0, 18) : '', x: tame ? x : this.den.x + rr(-3, 3), z: tame ? z : this.den.z + rr(-3, 3), mode: mode === 'guard' ? 'guard' : 'follow', post: post ? { x: post[0], z: post[1] } : null, dam, sire, wait: wait | 0, love: love | 0, band: worn('dog', band), exp: Array.isArray(exp) && exp[2] ? exp : 0, tl: tl && typeof tl === 'object' ? tl : undefined, ln: lb > 0 ? { n: 0, b: lb, t: 0 } : undefined }); } if (!this.wild.length) this.joined ||= this.day; }
  // ---- voices: how loud, from which side ----
  ear(p) { const c = this.c, m = c.me(), d = hyp(p.x - m.x, p.z - m.z), a = wrap(atan2(p.x - m.x, p.z - m.z) - c.camYaw()); return [clamp(1 - d / 85, 0, 1) ** 1.4, clamp(-sin(a) * min(1, d / 6), -.8, .8), d > 30 ? .6 : .2]; }
  woof(D, n = 1) { D.bark(n, () => { const [v, p, f] = this.ear(D.pos); if (v > .01) this.c.sound.bark(v, D.pup ? 1.9 : D.age < 3 ? 1.45 : .82 + .3 * D.bold, p, f); }); }
  howl(p, v = 1, pan = 0, k = 1) { this.c.sound.howl(v, pan, k); }
  show(D, k, t) { D.head = D.B.head; this.s.nature.show(D, k, t); }
  hearts(D, n = 7) { for (let i = 0; i < n; i++) this.c.fx.emit(D.pos.x + rr(-.14, .14), D.pos.y + .55 * D.size, D.pos.z + rr(-.14, .14), rr(-.3, .3), rr(.5, 1), rr(-.3, .3), .036, 1.3, [1.9, .35, .45], 1, -.1); }
  /** something to run from */
  fright(D, x, z, t = 4, n = .5) { if (D.tame) return; D.nerve += n; D.flee = max(D.flee, t); D.fx = x; D.fz = z; D.st = 'flee'; D.do = {}; D.at = null; this.letGo(D); D.wagW = 0; D.tailW = -.8; }
  yelp(D) { const [v, p] = this.ear(D.pos); this.c.sound.yelp(v, p); }
  bang(x, z, r) { for (const D of this.L) if (hyp(D.pos.x - x, D.pos.z - z) < r) D.tame ? (D.start = 1.2) : this.fright(D, x, z, 6, .8); }
  /** a stone or a coconut came down; p: where. True when it found a dog */
  struck(p, soft) { for (const D of this.L) { const d = hyp(D.pos.x - p.x, D.pos.z - p.z); if (d > 3.2 || p.y - D.pos.y > 1.1) continue; if (D.tame) { if (d < .5 && !soft) { this.yelp(D); D.sulk = 6; this.c.toast(`Oh no. Sorry, ${D.name}! I wasn’t aiming at you.`, 2600); return true; } continue; } const hit = d < .6; if (hit) this.yelp(D); this.fright(D, p.x, p.z, hit ? 9 : 5, hit ? 1.2 : .55); if (hit) { if (this.raid) this.c.toast('And stay away!', 1600); return true; } } return false; }
  /** an arrow passes. miss(x, y, z): how close */
  arrow(miss) { const D = this.L.find(D => miss(D.pos.x, D.pos.y + .36 * D.size, D.pos.z) < .26 * D.size); if (!D) return null; this.yelp(D); if (D.tame) { D.sulk = 10; this.c.toast(`Not ${D.name}! Never again.`, 3000); } else { this.fright(D, this.c.me().x, this.c.me().z, 14, 2); this.c.toast('Only a scratch. It won’t be back tonight.', 2600); } return D; }
  /** a fist or an axe through the air, and somebody with a shadow behind it */
  swung() { const R = this.c.rider; for (const D of this.wild) { const x = D.pos.x - R.pos.x, z = D.pos.z - R.pos.z, d = hyp(x, z); if (d < 3 && abs(wrap(atan2(x, z) - R.yaw)) < 1.1) { d < 1.7 && this.yelp(D); this.fright(D, R.pos.x, R.pos.z, 5, .7); } } }
  // ---- supper from the hand ----
  food() { return BAIT.find(k => this.s.items[k] > 0); }
  actions(near, R) {
    const s = this.s, c = this.c; if (this.on || this.s.hens.held || s.cats.on) return; const f = this.food(); let w = null, m = 17;
    for (const D of this.L) { if (D.ride) continue; const d = D.pos.distanceTo(R); if (D.tame) { if (d > 2.3 || D.v > 1.2) continue; if (D.fed < .55 && f) near(D.pos.x, D.pos.z, 2.3, `Feed ${D.name}`, () => this.feed(D), 0, f); else near(D.pos.x, D.pos.z, 2.0, `Stroke ${D.name}`, () => this.stroke(D)); continue; } if (D.trust >= NEED && d < 2.9 && D.st === 'wait') { near(D.pos.x, D.pos.z, 2.9, 'Hold out my hand', () => this.hand(D)); return; } if (d < m && D.trust < NEED && !(D.flee > 0) && !D.b && !(D.chew > 0)) { m = d; w = D; } }
    if (w && f && !this.bait.some(b => !b.eaten && !b.bowl) && abs(wrap(atan2(w.pos.x - R.x, w.pos.z - R.z) - c.camYaw())) < 1.2) near(R.x + (w.pos.x - R.x) * .06, R.z + (w.pos.z - R.z) * .06, 3, `Offer ${NAME[f]}`, () => this.toss(w, f), 2, f);
  }
  /** a lump of something good, on its way */
  lump(k) { const m = new THREE.Group(), M = (g, c, r = .6) => { const q = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: r })); q.castShadow = true; m.add(q); return q; }; if (k === 'fish') { M(new THREE.SphereGeometry(.05, 10, 7).scale(.55, .9, 2.4), '#8fa3a8', .35); M(new THREE.ConeGeometry(.05, .08, 4).rotateX(PI / 2).scale(.25, 1, 1).translate(0, 0, -.15), '#6f858b', .4); } else if (k === 'crab') M(new THREE.SphereGeometry(.06, 9, 6).scale(1.2, .5, .9), '#b8482a', .45); else { M(new THREE.SphereGeometry(.062, 10, 8).scale(1.25, .7, .95), k === 'cooked' ? '#6e3a1e' : '#a53a34', .5); M(new THREE.CylinderGeometry(.012, .014, .13, 6).rotateZ(PI / 2).translate(.10, 0, 0), '#e5dcc4', .7); } this.s.group.add(m); return m; }
  toss(D, k) { const s = this.s, c = this.c, R = c.rider, y = atan2(D.pos.x - R.pos.x, D.pos.z - R.pos.z); R.yaw = y; s.busy = .6; const d = D.pos.distanceTo(R.pos), far = clamp(d - (D.trust > 1 ? 1.2 : 2.4) + D.trust * -.6, 1.6, 12), x = R.pos.x + sin(y) * far, z = R.pos.z + cos(y) * far; s.hands.take(R.pos.x + sin(y) * .8, R.pos.y + 1.15, R.pos.z + cos(y) * .8, () => { if (!(s.items[k] > 0)) return; s.items[k]--; s.dirty = true; const p = R.hand(0, new V()), T = .35 + far * .055, q = { m: this.lump(k), p, k, t: 0, x, z, v: new V((x - p.x) / T, (height(x, z) + .05 - p.y) / T + 4.9 * T, (z - p.z) / T), for: D }; this.bait.push(q); c.sound.swish(); }, 'give'); }
  /** it has eaten, and it knows who from */
  fedBy(D, b) {
    const s = this.s, c = this.c, me = c.me(), d = D.pos.distanceTo(me); D.fed = 1; D.nerve = 0; if (this.raid?.L.includes(D)) { D.full = 1; } if (d > 40 || D.tame) return; D.chew = 13; D.trust++; s.dirty = true; s.log('dogfed'); this.show(D, D.trust >= NEED ? 'heart' : 'q', 2.2);
    c.toast(D.trust === 1 ? 'It took it. And it looked back, once.' : D.trust === 2 ? `The ${D.coat} one again. It knows who I am now.` : 'Its tail moved. I saw it. Hold still, and hold out my hand.', 3600); s.save();
  }
  hand(D) { this.start('hand', D, 2.6, () => { const s = this.s; D.tame = 1; D.green = 1; D.wait = max(D.wait, SETTLE); D.mode = 'follow'; D.st = 'idle'; D.fed = 1; this.hearts(D, 14); this.c.sound.tada(false); this.woof(D, 2); s.dirty = true; if (this.raid) this.raid.L = this.raid.L.filter(q => q !== D); s.nameHorse(this.card(D), this.mine.length > 1 ? 'Another friend' : 'A friend with a tail', () => { s.log('dog', D.name); s.deeds.hit('dog'); s.flag('dog'); if (this.guards.length >= 5) s.deeds.hit('pack'); setTimeout(() => this.c.toast(`${D.name} is coming home with me. ${this.He(D)} decided that, not me.`, 4000), 900); setTimeout(() => this.c.playing() && this.c.note(this.c.K(...['H', 'D-pad up', 'Stroke'].map(b => `Hold ${b} near ${D.name}: ${['come', 'guard', ...this.s.knack.calls(D)].join(', ').replace(/, ([^,]*)$/, ' or $1')}.`))), 7000); s.save(); }); }); }
  /** what the naming card wants to know */
  card(D) { const o = { dog: 1, sex: D.sex, age: D.age, look: { name: `${this.kind(D)}. ${this.s.knack.of(D)}` }, suggest: () => this.christen(D.sex) }; Object.defineProperty(o, 'name', { get: () => D.name, set: v => { D.name = v; } }); return o; }
  /** what she would say it is. Dogs from old saves have no papers, only a colour */
  kind(D) { const f = D.g.f, n = f ? blood(D.g) : `${D.coat} dog`, one = !f || f.filter(v => v > .09).length < 2; return n[0].toUpperCase() + n.slice(1) + (one && D.age < 3 ? ' puppy' : ''); }
  /** her dogs in the book of animals */
  rows() { const C = { ginger: '#b5642c', sand: '#cfa873', red: '#8e4526', black: '#2b2725', brown: '#5f4128', grey: '#85827c', gold: '#d3a350', tan: '#a9713c' }; return this.mine.map(D => [[C[D.g.c] || C.brown, D.g.w > .3 ? '#eee6d6' : C[D.g.c] || C.brown], `${D.name} ${sign(D)}, ${this.kind(D).toLowerCase()}`, [this.s.knack.of(D), D.mode === 'guard' ? 'on guard' : ''].filter(Boolean).join(' · ')]); }
  christen(x) { const used = this.L.map(D => D.name), l = (x === 'f' ? GIRLS : BOYS).filter(n => !used.includes(n)); return pick(l.length ? l : ['Dog']); }
  feed(D) { const k = this.food(); if (!k) return; this.start('feed', D, 1.7, () => { const s = this.s; s.items[k]--; s.dirty = true; D.fed = 1; D.happy = 200; D.love++; this.hearts(D); s.log('dogfeed', D.name); s.save(); }); this.on.k0 = k; }
  stroke(D) { const roll = D.love > 3 && rnd() < .6; this.start('pet', D, roll ? 4.6 : 3.2, () => { D.love++; this.s.tricks.ease(D, 40); D.happy = max(D.happy, 90); this.hearts(D); this.s.log('pet'); if (roll && !this.s.flags.belly) { this.s.flag('belly'); this.c.toast(`${D.name} has a belly, and it is all mine.`, 2800); } }); this.on.roll = roll; }
  start(k, D, T, then) { if (D.ride) return; this.s.knack.end(D); const s = this.s, R = this.c.rider, a = atan2(R.pos.x - D.pos.x, R.pos.z - D.pos.z); this.on = { k, D, T, t: 0, then, x: D.pos.x + sin(a) * .62, z: D.pos.z + cos(a) * .62 }; s.busy = max(s.busy, T); D.st = 'held'; D.do = {}; }
  /** down on one knee, a hand on its head and along its neck */
  pose(R, v, palm) {
    const o = this.on, t = o.t, D = o.D, dn = ss(0, .45, t) * (1 - ss(o.T - .45, o.T, t)), h = D.bone('head', this.v), S = D.size; R.crouch(dn * (.50 + .10 * (1 - S)), dn * .42, dn * .12); R.torso.rotation.x += dn * (.24 + .25 * (1 - S)); R.head.rotation.x += dn * .16; R.smile = max(R.smile || 0, .6 * dn); R.root.updateMatrixWorld(true); if (dn < .1) return; const w = t * 3.4, f = new V(sin(D.yaw), 0, cos(D.yaw)); let p; if (o.k === 'hand' || o.k === 'feed') p = D.mouth(this.q).addScaledVector(f, .05).setY(this.q.y - .05); else if (o.roll && D.k.over > .5) p = this.q.copy(D.pos).setY(D.pos.y + .24 * S).addScaledVector(f, .10 * sin(w)); else p = this.q.copy(h).setY(h.y + .075 * S).addScaledVector(f, (.02 - .17 * (.5 - .5 * cos(w))) * S).setY(h.y + (.085 - .10 * (.5 - .5 * cos(w))) * S);
    const q = R.own(p), flat = o.k === 'pet'; R.hold(0, R.own(R.hand(0, v())).lerp(q, ss(.25, .6, t) * dn), flat ? palm(0, v(.1, -1, .15), v(.1, -.1, 1)) : palm(0, v(.1, 1, .1), v(.05, 0, 1)), 'relax', v(-.7, -.7, -.1), true); R.hold(1, v(.17, -.10 - .12 * dn, .30), palm(1, v(-.1, -1, .1), v(-.1, -.2, 1)), 'relax', v(.8, -.5, -.2));
  }
  // ---- what she asks of them ----
  order(D, k) {
    if (D.ride) return D.ride.of.down(D.ride);
    const c = this.c; if (['gather', 'fetch', 'seek'].includes(k)) return this.s.knack.order(D, k); this.s.knack.end(D); D.sulk = 0; if (k === 'guard') { D.mode = 'guard'; D.post = { x: D.pos.x, z: D.pos.z }; D.st = 'idle'; D.wt = 0; this.woof(D, 1); c.toast(`Look after them, ${D.name}.`, 2200); this.s.flag('guard'); } else { D.mode = 'follow'; D.post = null; D.st = 'come'; D.wt = 12; D.do = {}; c.toast(k === 'come' ? `${D.name}!` : `Come along, ${D.name}.`, 1600); } this.s.dirty = true; this.s.save(); }
  // ---- moving ----
  go(D, x, z, v, stop = .6) { const X = x - D.pos.x, Z = z - D.pos.z, d = hyp(X, Z); if (d < stop) { D.want = 0; return true; } let a = atan2(X, Z); if (D.hitWall > 0 || D.stuck) { D.turn ??= rnd() < .5 ? -1 : 1; if ((D.jam = (D.jam || 0) + .016) > 1) { D.jam = 0; D.turn = -D.turn; } /* no way past on this side */ a += D.turn * 1.25; D.turnT = .5; } else if ((D.turnT = (D.turnT || 0) - .016) < 0) { D.turn = undefined; D.jam = 0; } D.dir = a; D.want = min(v, .5 + max(0, d - stop) * 2.4 + (stop > 1 ? .4 : 0)); return false; }
  away(D, x, z, v) { D.dir = atan2(D.pos.x - x, D.pos.z - z) + sin(D.t * 2.3 + D.id) * .35; if (D.hitWall > 0 || D.stuck) D.dir += 1.4; D.want = v; }
  face(D, x, z) { const a = atan2(x - D.pos.x, z - D.pos.z); D.want = 0; D.dir = abs(wrap(a - D.yaw)) > .25 ? a : null; }
  letGo(D) { const b = D.b; if (!b) return; D.b = null; D.holds = 0; b.snatch = null; if (b.dead) return; b.p.y = height(b.p.x, b.p.z); b.act = 8; b.at = 3; b.dir = D.yaw + PI + rr(-.6, .6); b.v.y = 1.8; b.scared = 2; this.c.sound.cluck(1, 4); this.feathers(b, 8); }
  feathers(b, n) { const C = [[.62, .30, .13], [.42, .42, .44], [.92, .84, .68], [.70, .34, .12], [.95, .85, .45]][b.k]; for (let i = 0; i < n; i++) this.c.fx.emit(b.p.x, b.p.y + .3, b.p.z, rr(-1.2, 1.2), rr(.4, 1.9), rr(-1.2, 1.2), .026, rr(1, 2), C, .95, .9, 0); }
  // ---- after dark ----
  /** everybody who sleeps outside a fence */
  loose(r = 1e9, p) { const s = this.s, L = []; for (const b of s.hens.L) if (b.tame && !b.dead && b !== s.hens.held && !b.ride && !b.snatch && !b.inn && !b.cp && !s.ranch.pen(b.p)) L.push({ k: 'hen', o: b, p: b.p }); for (const g of s.ranch.goats()) if (g.friend && !g.pen && !g.lead && !g.ride && g.band !== 'spikecollar' && !s.yards.shed.safe(g)) /* they have seen the spikes */ L.push({ k: 'goat', o: g, p: g.pos }); return L.filter(q => !p || hyp(q.p.x - p.x, q.p.z - p.z) < r); }
  /** the ones in a pen, for a pack to walk round */
  kept(r, p) { const s = this.s; return [...s.hens.L.filter(b => b.tame && !b.dead && !b.inn && s.ranch.pen(b.p)).map(b => ({ k: 'fence', o: b, p: b.p })), ...s.ranch.goats().filter(g => g.pen).map(g => ({ k: 'fence', o: g, p: g.pos }))].filter(q => hyp(q.p.x - p.x, q.p.z - p.z) < r); }
  get dark() { const w = this.c.weather; return w.night > .62; }
  begin(me) {
    const L = this.wild.filter(D => !(D.nerve > 1) && D.trust < NEED); if (L.length < 1) return; const l = this.loose(110, me), k = this.kept(110, me), food = this.s.items.meat > 0 || this.s.items.fish > 0; let T = l.length ? pick(l) : k.length && rnd() < .6 ? pick(k) : food && this.c.mode() === 'walk' ? { k: 'her', p: me } : k.length ? pick(k) : null; if (!T || this.s.knack.watch(me)) return; this.sure = 0; this.done = this.day; const a0 = atan2(this.den.x - T.p.x, this.den.z - T.p.z), far = hyp(this.den.x - T.p.x, this.den.z - T.p.z); this.raid = { t: 0, ph: 'come', T, L, a: a0, n: 0 };
    L.forEach((D, i) => { D.st = 'raid'; D.do = {}; D.full = 0; D.nerve = min(D.nerve, .3); if (far > 75) { for (let k = 0; k < 14; k++) { const a = a0 + rr(-.5, .5) + (k > 6 ? rr(-1.4, 1.4) : 0), r = 62 + i * 2.5, x = T.p.x + sin(a) * r, z = T.p.z + cos(a) * r; if (offshore(x, z) < -4 && fresh(x, z) > 1) { D.pos.set(x, height(x, z), z); D.fresh = true; break; } } } }); const [v, p] = this.ear(L[0].pos); this.howl(0, max(.35, v), p, 1); setTimeout(() => this.howl(0, max(.25, v * .8), p * .6, 1.16), 1500);
    const g = this.guards.filter(D => hyp(D.pos.x - T.p.x, D.pos.z - T.p.z) < 80); setTimeout(() => this.c.playing() && this.c.toast(g.length ? `That wasn’t the wind. ${g[0].name} heard it too.` : this.s.flags.raid1 ? pick(['That wasn’t the wind.', 'They’re back.', 'Somebody is hungry out there.']) : 'That wasn’t the wind. Dogs. More than one.', 3400), 2600); this.s.flag('raid1'); for (const H of this.c.herd()) if (H.tame && H.pos.distanceTo(me) < 60) H.motion.life.alert = max(H.motion.life.alert || 0, .8);
  }
  over(why) { const r = this.raid; this.raid = null; if (!r) return; for (const D of r.L) if (!D.tame) { D.st = 'home'; D.do = {}; D.low = 0; } const c = this.c; if (!c.playing()) return; const g = this.guards.find(D => D.fought); for (const D of this.L) D.fought = 0; if (why === 'won') { this.s.log(g ? 'guarded' : 'dogsoff', g?.name); c.toast(g ? `${g.name} sent them off. Look at that tail.` : pick(['Off they go. For tonight.', 'They’ve had enough. So have I.', 'Gone. Everybody still here? Good.']), 3400); if (g) { g.happy = 300; g.love++; this.hearts(g, 10); this.s.deeds.hit('guard'); } } else if (why === 'fence') c.toast('Tracks twice round the fence, and none inside.', 3400); else if (why === 'fed') c.toast('Full. They’ve forgotten what they came for.', 3200); this.s.save(); }
  /** what a wild dog does not like to be close to */
  hot(D, m) { const s = this.s; let k = null; if ((s.torchOn && s.items.torch || s.togs.lit(s.c.ridden())) && D.pos.distanceTo(m) < 6.5) k = m; for (const b of s.builds) if (b.id === 'fire' && b.fuel > 0 && hyp(b.x - D.pos.x, b.z - D.pos.z) < 7) k = b; else if (b.id === 'post' && this.dark && hyp(b.x - D.pos.x, b.z - D.pos.z) < 4.5) k = b; return k; }
  raiding(dt, me, sp, walk) {
    const r = this.raid, s = this.s, c = this.c; r.t += dt; r.L = r.L.filter(D => !D.tame); const T = r.T, up = r.L.filter(D => D.st === 'raid' && !D.full); if (!r.L.length || !up.length) return this.over(r.n ? '' : r.L.some(D => D.full) && !r.L.some(D => D.nerve > 1) ? 'fed' : 'won'); if (r.t > 150 || !this.dark && r.t > 20) return this.over(r.n ? '' : 'won'); if (T.k === 'hen' && (T.o.dead || T.o.tame === 0) || T.k === 'goat' && (T.o.dead || T.o.pen)) { const l = this.loose(60, T.p); if (!l.length) return this.over(T.o.pen ? 'fence' : ''); r.T = pick(l); return; }
    const P = T.k === 'her' ? me : T.p; if (r.ph === 'come' && up.some(D => hyp(D.pos.x - P.x, D.pos.z - P.z) < 24)) { r.ph = 'ring'; r.rt = rr(7, 12); this.woof(up[0], 1); } if (r.ph === 'ring' && (r.rt -= dt) < 0) { r.ph = 'rush'; r.who = null; r.laps = (r.laps || 0) + 1; }
    up.forEach((D, i) => {
      const d = hyp(D.pos.x - P.x, D.pos.z - P.z), dm = D.pos.distanceTo(me), fire = this.hot(D, me); D.at = { x: P.x, y: (P.y || D.pos.y) + .3, z: P.z }; D.tailW = .1; D.wagW = 0; D.earW = .15; if (D.nerve > 1) { D.st = 'flee'; D.flee = 14; D.fx = me.x; D.fz = me.z; return; } if (fire && !D.b) { D.jawW = .10; if (r.ph === 'rush' && r.who === D) { r.ph = 'ring'; r.rt = rr(5, 9); r.who = null; D.nerve += .28; this.woof(D, 2); } this.away(D, fire.x, fire.z, 3.2); return; }
      const B = this.bait.find(b => b.land && !b.eaten && (!b.by || b.by === D) && hyp(b.x - D.pos.x, b.z - D.pos.z) < 16); if (B && !D.b) return this.nibble(D, B, dt, 2.6);
      if (D.b) return this.carry(D, dt, me, dm); if (r.ph === 'come') { this.go(D, P.x + sin(i * 2) * 4, P.z + cos(i * 2) * 4, 4.6, 14); D.do.low = 0; return; }
      if (r.ph === 'ring' || r.ph === 'rush' && r.who && r.who !== D) { const R = (T.k === 'fence' ? 9 : 13) + i * 1.6, a = atan2(D.pos.x - P.x, D.pos.z - P.z) + (r.dirn ??= rnd() < .5 ? 1 : -1) * .42; D.do.low = 1; D.jawW = .05; this.go(D, P.x + sin(a) * R, P.z + cos(a) * R, d > R + 5 ? 3.6 : 1.5, .4); if (rnd() < dt * .10) { const [v, p] = this.ear(D.pos); c.sound.growl(v, p); } return; }
      if (r.ph !== 'rush') return; if (!r.who) { r.who = up.reduce((a, b) => hyp(a.pos.x - P.x, a.pos.z - P.z) - a.bold * 3 < hyp(b.pos.x - P.x, b.pos.z - P.z) - b.bold * 3 ? a : b); r.wt = 0; } if (r.who !== D) return; r.wt += dt; D.do.low = d > 7 ? 0 : 1; D.jawW = .22; if (r.wt > 12) { r.ph = 'ring'; r.rt = rr(6, 10); r.who = null; return; }
      if (T.k === 'fence') { this.go(D, P.x, P.z, 3.6, .8); if (D.hitWall > 0 || r.wt > 7) { this.woof(D, 2); D.nerve += .2; r.ph = 'ring'; r.rt = rr(5, 8); r.who = null; if (r.laps > 2) this.over('fence'); } return; }
      this.go(D, P.x, P.z, 9, .2); D.want = T.k === 'her' ? 6.4 : T.k === 'hen' ? (d < 1.6 ? 4.6 : 6.9) : 6.6;
      if (T.k === 'hen') { const b = T.o; if (d < 6 && b.act !== 8) s.hens.panic(P.x, P.z, 5); if (d < .62 * D.size + .22) { D.b = b; b.snatch = D; D.holds = 1; r.n++; c.sound.cluck(1, 5); this.feathers(b, 10); D.jawW = 0; if (!s.flags.snatch) { s.flag('snatch'); c.toast(`It’s got ${b.name || 'a hen'}! After it!`, 2600); } else c.toast(`${b.name || 'The hen'}!`, 1600); } }
      else if (T.k === 'goat') { const g = T.o; g.fright = .6; g.from = { x: D.pos.x, z: D.pos.z }; if (d < 1.05 && (D.biteT = (D.biteT || 0) - dt) < 0) { D.biteT = 1.7; g.hurt = (g.hurt || 0) + 1; c.sound.bleat(g.kid, 1); D.jawW = .5; c.fx.dust(P.x, height(P.x, P.z), P.z, { x: 0, z: 0 }, 3); if (g.hurt === 1) c.toast('It’s after a goat!', 1800); if (g.band === 'spikecollar' && g.hurt % 2) { this.yelp(D); D.nerve += .3; } if (g.hurt > (g.kid ? 3 : g.band === 'spikecollar' ? 14 : 5)) { g.dead = .01; g.back = 900; g.hurt = 0; s.ragdoll?.add(g); r.n++; s.log('lost', 'a goat'); c.toast('Too late.', 2400); for (const q of up) { q.full = 1; q.fed = 1; } } } }
      else { D.do.low = 0; if (!walk) { if (rnd() < dt * 1.3) this.woof(D, 2); const H = c.horse(); if (d < 6 && H) { H.nerve = .5; if (rnd() < dt * .5) c.sound.snort(); } if (r.wt > 9) D.nerve += 1.2; return; } if (d < 1.0) { this.bite(D); r.ph = 'ring'; r.rt = rr(8, 14); r.who = null; } }
      // horses do not care for this at all
      for (const H of c.herd()) if (H.tame && !H.ridden && H.pos.distanceTo(D.pos) < 3.4) { if (!H.act && H.speed < .5) H.motion.do('stamp'); D.nerve += .5; this.yelp(D); this.fright(D, H.pos.x, H.pos.z, 3, .2); if (!s.flags.hoof) { s.flag('hoof'); c.toast(`${H.name} put a hoof down. That settled it.`, 3000); } break; }
    });
  }
  /** the hen is between its teeth and it is on its way home; anything that startles it opens its mouth */
  carry(D, dt, me, dm) {
    const b = D.b, c = this.c, s = this.s; if (b.dead) { D.b = null; D.holds = 0; return; } D.do = {}; D.jawW = 0; D.at = null; D.want = 5.1; D.dir = atan2(this.den.x - D.pos.x, this.den.z - D.pos.z) + sin(D.t * 1.4) * .3; if (D.hitWall > 0 || D.stuck) D.dir += D.turn ??= rnd() < .5 ? 1.6 : -1.6; else if (D.turn && rnd() < dt) D.turn = undefined; b.yaw = D.yaw + 1.57; if (rnd() < dt * 1.6) { const [v] = this.ear(D.pos); c.sound.cluck(v, 2); } if (dm < 4.2 && c.rider.speed > 2 || dm < 2.4) { this.letGo(D); this.fright(D, me.x, me.z, 7, .8); c.toast(`Dropped! Go home, ${b.name || 'hen'}.`, 2400); s.log('saved', b.name || 'a hen'); s.deeds.hit('saved'); return; }
    D.ran = (D.ran || 0) + dt; if (dm > 62 || D.ran > 26 || hyp(D.pos.x - this.den.x, D.pos.z - this.den.z) < 8) { this.feathers(b, 14); this.lose(b); D.b = null; D.holds = 0; D.ran = 0; D.full = 1; D.fed = 1; }
  }
  lose(b, quiet) { const s = this.s, H = s.hens; b.snatch = null; b.dead = 1; H.L.splice(H.L.indexOf(b), 1); for (const q of H.L) if (q.mum === b) q.mum = H.L.find(m => m.k < 3 && !m.dead) || null; s.log('lost', b.name || 'a hen'); s.dirty = true; if (!quiet) this.c.toast(b.name ? `${b.name}. I should have shut the gate.` : 'Gone. Feathers everywhere.', 4000); s.save(); }
  bite(D) { if (this.raid) this.raid.n++; const s = this.s, c = this.c, me = c.me(); D.jawW = .6; this.woof(D, 1); this.c.input.rumble(.8, 220); c.jolt?.(.3); const k = ['meat', 'fish', 'cooked'].find(k => s.items[k] > 0); if (k) { s.items[k]--; D.full = 1; D.fed = 1; s.dirty = true; c.toast(k === 'fish' ? 'My fish! It took my fish!' : 'Hey! That was my supper!', 2800); s.deeds.hit('robbed'); } else { s.sting = max(s.sting || 0, 11); document.body.classList.add('hurt'); c.sound.thud(); c.toast('It got my boot. Mostly my boot.', 2800); s.log('dogbite'); } this.fright(D, me.x, me.z, 3.5, .25); }
  /** up to something edible, first carefully, then not */
  nibble(D, b, dt, v) {
    b.by = D; if (b.via) { if (this.go(D, b.via.x, b.via.z, v, .25)) b.via = null; D.eatW = 0; return false; } const d = hyp(b.x - D.pos.x, b.z - D.pos.z), reach = .47 * D.size; D.at = { x: b.x, y: b.y, z: b.z }; if (d > reach + .1) { D.do.low = d < 4 && !D.tame && D.trust < 2 ? 1 : 0; D.do.sniff = 0; this.go(D, b.x, b.z, d < 3 && D.trust < 2 ? .9 : v, reach); D.eatW = 0; return false; } D.do.low = 0; this.face(D, b.x, b.z); D.eatW = 1; b.t2 = (b.t2 || 0) + dt; if (b.t2 > .5 && (b.nt = (b.nt || 0) - dt) < 0) { b.nt = .55; const [q, p] = this.ear(D.pos); this.c.sound.burst(420, .10, .10 * q, 'bandpass', 1.6, 240); } b.m.scale.setScalar(max(.2, 1 - b.t2 / 2.8)); if (b.t2 > 2.6) { D.eatW = 0; b.eaten = 1; b.m.removeFromParent(); D.wagW = D.trust > 0 ? .5 : .15; D.st = D.tame ? 'idle' : D.st === 'raid' ? 'raid' : 'look'; D.wt = 6; this.fedBy(D, b); return true; } return false;
  }
  // ---- every frame ----
  update(dt, t) {
    const s = this.s, c = this.c; if (!this.L.length && !this.den) return; const me = c.me(), cam = c.camera.position, walk = c.mode() === 'walk', sp = walk ? c.rider.speed : abs(c.horse()?.speed || 0), day = this.day, night = this.dark, f = c.camera.getWorldDirection(this.v), fx = f.x, fz = f.z;
    for (const b of this.bait) if (!b.land) { b.t += dt; b.v.y -= 9.8 * dt; b.p.addScaledVector(b.v, dt); b.m.position.copy(b.p); b.m.rotation.x += dt * 9; const y = height(b.p.x, b.p.z); if (b.p.y < y + .04) { b.land = 1; b.x = b.p.x; b.z = b.p.z; b.y = y; b.m.position.y = y + .03; b.m.rotation.x = 0; c.sound.burst(200, .08, .14, 'lowpass', 1, 90); } } else b.old = (b.old || 0) + dt; this.bait = this.bait.filter(b => { if (b.eaten) return false; if (b.old > 90) { b.m.removeFromParent(); return false; } return true; });
    { /* the grass opens where they walk, or nobody would ever see them */ const l = this.L.length ? [...this.L, ...this.s.cats.L].sort((a, b) => a.pos.distanceToSquared(cam) - b.pos.distanceToSquared(cam)) : []; for (let i = 0; i < 4; i++) { const D = l[i], q = uPaws.value[i]; D && D.pos.distanceTo(cam) < 45 ? q.set(D.pos.x + sin(D.yaw) * .1, D.pos.z + cos(D.yaw) * .1, max(.62, 1.05 * D.size + .15)) : q.set(9999, 0, .01); } }
    if ((this.nearT -= dt) < 0) { this.nearT = .9; const l = this.L.filter(D => D.pos.distanceTo(me) < 90); this.near = l.length ? c.solids.filter(o => o.r > 0 && l.some(D => abs(o.x - D.pos.x) < 11 && abs(o.z - D.pos.z) < 11)) : []; }
    if (c.playing() && !s.rest) { // evenings
      if (night && !this.raid && day > 2 && this.done !== day && !s.panel && (s.diary.ch < 7 || s.diary.ch > 8) && (this.rt = (this.rt ?? rr(18, 70)) - dt) < 0) { this.rt = rr(30, 90); if ((this.sure || rnd() < .8) && !this.hush(me)) this.begin(me); } if ((this.howlT -= dt) < 0) { this.howlT = rr(90, 220); if (c.weather.night > .4 && day > 1 && !this.raid && this.wild.length) { const [v, p] = this.ear(this.den); this.howl(0, max(.16, v * .9), p); if (this.wild.length > 1) setTimeout(() => this.howl(0, max(.12, v * .7), p, 1.2), 1700); for (const D of this.mine) if (D.st === 'idle' && rnd() < .5) { D.st = 'howl'; D.wt = 4.2; } if (!s.flags.howl1) { s.flag('howl1'); setTimeout(() => c.toast('Somebody howled, inland. That’s not a horse.', 3800), 1600); } } } }
    for (const D of this.L) { D.want = 0; D.dir = null; } if (this.raid) this.raiding(dt, me, sp, walk);
    if (this.on) { const o = this.on, D = o.D, R = c.rider; o.t += dt; if (!walk) this.on = null; else { const e = min(1, dt * 7), y = atan2(D.pos.x - R.pos.x, D.pos.z - R.pos.z); R.pos.x += (o.x - R.pos.x) * e; R.pos.z += (o.z - R.pos.z) * e; R.yaw += wrap(y - R.yaw) * e; R.speed = 0; if (o.t >= o.T) { this.on = null; D.st = 'idle'; D.wt = 5; D.do = {}; o.then?.(); } } }
    let duck = false; const block = (p, r) => { let h = s.ranch.segs.length && !duck ? s.ranch.block(p, r + .05) : false; if (s.stable.L.length && s.stable.block(p, r)) h = true; for (const o of this.near) { if (o.kn?.who?.pos === p) continue; /* its own front door */ const x = p.x - o.x, z = p.z - o.z, m = (o.r0 ?? o.r) + r; if (abs(x) > m || abs(z) > m) continue; const e = hyp(x, z); if (e < m && e > .001) { p.x += x / e * (m - e); p.z += z / e * (m - e); h = h || e < m - .02; } } return h; };
    for (const D of this.L) {
      if (D.ride) { D.ride.of.beast(D.ride, dt); continue; }
      const d = D.pos.distanceTo(me), dc = hyp(D.pos.x - cam.x, D.pos.y - cam.y, D.pos.z - cam.z); if (d > 170 && dc > 170 && !D.b) { D.root.visible = false; if (D.tame && D.mode === 'follow') this.catchUp(D, me, fx, fz); continue; } D.wt -= dt; if (D.happy > 0) D.happy -= dt; if (D.chew > 0) D.chew -= dt; if (D.nerve > 0 && !this.raid) D.nerve = max(0, D.nerve - dt / 90); if (D.tame) this.home(D, dt, me, sp, walk, d, night, fx, fz); else if (D.st !== 'raid' || !this.raid) this.roam(D, dt, me, sp, walk, d, night);
      const x = D.pos.x - cam.x, z = D.pos.z - cam.z, seen = dc < 6 || dc < 150 && (x * fx + z * fz) / max(.1, hyp(x, z)) > .1; D.mat.userData.u.uFur.value.w = night ? (D.tame ? .25 : 1) * ss(3, 9, dc) : 0; D.lod(dc); duck = D.tame && this.under(D, dt, me); const px = D.pos.x, pz = D.pos.z; D.update(dt, block, seen); if (!duck && s.ranch.segs.length && s.knack.cut(px, pz, D.pos.x, D.pos.z)) { D.pos.x = px; D.pos.z = pz; D.v *= .3; D.hitWall = .4; } /* at a run one step is longer than a fence is thick */ duck = false; if (D.b) { const b = D.b, l = D.v * dt; if (seen) D.mouth(b.p); else b.p.copy(D.pos).setY(D.pos.y + .45); b.p.x += sin(D.yaw) * l; b.p.z += cos(D.yaw) * l; b.p.y -= .20; } for (const o of this.L) if (o !== D && !D.b) { const ex = D.pos.x - o.pos.x, ez = D.pos.z - o.pos.z, e = hyp(ex, ez), m = .34 * (D.size + o.size) * .9; if (e < m && e > .001) { D.pos.x += ex / e * (m - e) * .5; D.pos.z += ez / e * (m - e) * .5; } } if (walk && !this.on && d < .42 * (.6 + D.size * .4) && d > .01) { const k = .42 * (.6 + D.size * .4) - d; D.pos.x += (D.pos.x - me.x) / d * k; D.pos.z += (D.pos.z - me.z) / d * k; }
    }
  }
  /** a closed fence between her and her dog: it looks for a way for a while, then it crawls under the lowest rail. True while it does */
  under(D, dt, me) {
    let u = D.duck; if (!u) { D.shut = D.hitWall > 0 && D.want > .3 && D.mode !== 'guard' && !D.job && D.st !== 'held' ? (D.shut || 0) + dt : max(0, (D.shut || 0) - dt * .4); if (D.shut < 1.6) return false; const q = this.s.knack.cut(D.pos.x, D.pos.z, me.x, me.z); if (!q || q.gate && q.ring) return false; const X = q.b.x - q.a.x, Z = q.b.z - q.a.z, l = hyp(X, Z) || 1, k = clamp(((D.pos.x - q.a.x) * X + (D.pos.z - q.a.z) * Z) / (l * l), .3, .7), x = q.a.x + X * k, z = q.a.z + Z * k; if (hyp(D.pos.x - x, D.pos.z - z) > 2.2) return false; const e = (me.x - x) * Z - (me.z - z) * X > 0 ? 1 : -1; u = D.duck = { x, z, nx: Z / l * e, nz: -X / l * e, t: 0 }; D.shut = 0; }
    u.t += dt; const X = D.pos.x - u.x, Z = D.pos.z - u.z, n = X * u.nx + Z * u.nz, off = abs(X * u.nz - Z * u.nx); if (n > .8 || u.t > 7 && !u.go) { D.duck = null; D.do = {}; return false; }
    if (!u.go && off < .22 && n > -1.25 && D.v < 1.3) u.go = 1; const a = u.go ? 1.2 : -.95; D.dir = atan2(u.x + u.nx * a - D.pos.x, u.z + u.nz * a - D.pos.z); D.want = u.go ? .85 : off > .8 ? 2 : .8; D.do = { low: u.go || off < .8 ? 1 : 0 }; D.at = null; return !!u.go;
  }
  /** nobody comes near a camp with a good fire, or while the volcano is at it */
  hush(me) { const s = this.s; return s.c.sights.cave.inside(me.x, me.z) || this.c.volcano.mood > .8; }
  /** a wild one, minding its own business until she turns up */
  roam(D, dt, me, sp, walk, d, night) {
    const c = this.c, s = this.s, den = this.den; if (D.flee > 0) { D.flee -= dt; this.away(D, D.fx, D.fz, D.nerve > 1 ? 6.4 : 5.2); D.earW = .9; D.tailW = -.8; D.jawW = 0; if (D.flee <= 0) { D.st = this.raid && D.nerve <= 1 ? 'raid' : D.nerve > 1 ? 'home' : 'look'; D.wt = 5; } return; }
    const B = this.bait.find(b => b.land && !b.eaten && (!b.by || b.by === D) && hyp(b.x - D.pos.x, b.z - D.pos.z) < 24); if (B && !(D.chew > 0)) { D.st = 'look'; if (!B.by) { const n = this.wild.filter(q => !(q.flee > 0) && !(q.chew > 0)).sort((a, b) => hyp(a.pos.x - B.x, a.pos.z - B.z) - hyp(b.pos.x - B.x, b.pos.z - B.z))[0]; if (n !== D) return this.face(D, B.x, B.z); } this.nibble(D, B, dt, 2.4); return; } D.eatW = 0;
    // fast feet frighten; the ones that know her less so
    let lim; const T = min(NEED, D.trust); lim = (T >= NEED ? 1 : T === 2 ? 2.6 : T === 1 ? 5 : 8) + max(0, sp - 1.6) * (T >= NEED ? .5 : 1.5); lim *= (this.soft ? .6 : 1) * (walk ? (s.agility?.stealth() ?? 1) : 1); if (d < lim && !(walk && sp < .4 && d > lim * .6) && D.st !== 'held') { if (T < 1 && night && D.bold > .5 && walk && sp < 3) { /* stands its ground */ D.do = { low: 1 }; D.jawW = .18; D.at = me; this.face(D, me.x, me.z); if (rnd() < dt * .7) { const [v, p] = this.ear(D.pos); c.sound.growl(v, p); } if ((D.lunge = (D.lunge || 3) - dt) < 0) { D.lunge = rr(6, 10); this.woof(D, 3); } return; } D.st = 'flee'; D.flee = rr(1.4, 2.4); D.fx = me.x; D.fz = me.z; D.do = {}; if (T < 2 && rnd() < .5) this.woof(D, 1); return; }
    if (T >= NEED && d < 42) { // it waits for her
      D.st = 'wait'; D.at = { x: me.x, y: me.y + 1.4, z: me.z }; D.tailW = .55; D.wagW = d < 8 ? .8 : .35; D.earW = 0; D.jawW = 0; if (d > (D.do.sit ? 2.8 : 1.9)) { D.do = {}; this.go(D, me.x, me.z, d > 12 ? 4 : 1.7, 1.5); } else { this.face(D, me.x, me.z); D.do = { sit: sp < .4 ? 1 : 0 }; if (rnd() < dt * .16) c.sound.whine(.5); } return; }
    if (d < 26 + 6 * T) { D.at = { x: me.x, y: me.y + 1.3, z: me.z }; D.earW = 0; if (D.st !== 'look') { D.st = 'look'; D.wt = rr(3, 6); D.do = {}; if (T < 1 && d < 20) this.woof(D, 1 + (rnd() * 3 | 0)); if (!s.flags.dogs1) { s.flag('dogs1'); s.log('dogs'); setTimeout(() => c.toast(BAIT.some(k => s.items[k] > 0) ? 'Dogs! Thin ones. I have something they might like.' : 'Dogs! Thin ones. They’d like some meat, I think. Not mine.', 4200), 700); } } this.face(D, me.x, me.z); D.tailW = T ? .45 : .15; D.wagW = T * .25; D.jawW = 0; D.do.low = T < 1 && d < 13 ? 1 : 0; if (T === 2 && d > 7 && walk) this.go(D, me.x, me.z, 1.3, 6); if (D.wt < -8 && T < 2) D.do.sit = d > 14 ? 1 : 0; return; }
    D.at = null; D.jawW = 0; D.earW = 0; D.wagW = .1; D.tailW = .3; D.do.low = 0; const h = hyp(D.pos.x - den.x, D.pos.z - den.z); if (h > 14) { D.do = {}; this.go(D, den.x + sin(D.id * 2) * 3, den.z + cos(D.id * 2) * 3, h > 60 ? 5 : 2.6, 1.6); D.st = 'home'; return; } this.idle(D, dt, den, 9, night, d);
  }
  /** all the things a dog does when nobody wants anything */
  idle(D, dt, P, r, night, d) {
    if (D.st === 'play') return this.play(D, dt); /* wild ones play too */ if (D.st !== 'idle') { D.st = 'idle'; D.wt = rr(.5, 3); D.do = {}; D.nap = 0; D.goal = null; }
    if (D.goal) { if (this.go(D, D.goal.x, D.goal.z, D.goal.v, .35) || D.wt < -9) { D.goal = null; D.wt = rr(1.5, 5); D.do = rnd() < .6 ? { sniff: 1 } : {}; } return; } if (D.wt > 0) { if (D.do.sit && D.scr > 6 && rnd() < dt * .07) D.scr = 0; else if (D.do.sit && D.yawn > 12 && rnd() < dt * .05) D.yawn = 0; return; } D.nap = 0;
    if (D.do.lie && !(night && rnd() < .8)) { D.do = { bow: 1 }; D.yawn = 0; D.wt = 1.9; return; } // up again: a long stretch and a yawn first
    const R = rnd(), far = (a, v) => { const q = rr(0, 6.28), l = rr(1.5, r); D.goal = { x: P.x + cos(q) * l, z: P.z + sin(q) * l, v }; D.do = a; D.wt = 0; }; const pal = D.age < 3 || rnd() < .12 ? this.L.find(q => q !== D && q.tame === D.tame && q.st === 'idle' && q.pos.distanceTo(D.pos) < 12 && !q.nap) : null;
    if (pal && !night && (D.age < 3 || rnd() < .5)) { D.st = pal.st = 'play'; D.pal = pal; pal.pal = D; D.wt = pal.wt = rr(6, 12); D.lead = 1; pal.lead = 0; D.do = { bow: 1 }; pal.do = {}; return; }
    if (night ? R < .75 : R < .30) { D.do = { lie: 1 }; D.nap = night || rnd() < .5 ? 1 : 0; D.wt = rr(14, 40); D.side = rnd() < .5 ? -1 : 1; } else if (R < .45) { D.do = { sit: 1 }; D.wt = rr(5, 12); } else if (R < .52) { D.shake = 0; D.do = {}; D.wt = 1.6; if (d < 14) this.c.sound.burst(900, .5, .04, 'bandpass', 1, 700); } else far(rnd() < .6 ? { sniff: 1 } : {}, D.age < 3 ? 2 : .9);
  }
  /** chase me, bow, tumble, the other way round */
  play(D, dt) {
    const o = D.pal; if (!o || o.st !== 'play' || D.wt < 0) { D.st = 'idle'; D.wt = rr(1, 3); D.do = rnd() < .4 ? { sit: 1 } : {}; D.pal = null; D.heat = min(1, D.heat + .2); return; } D.wagW = 1; D.tailW = .9; D.at = o.pos; const d = D.pos.distanceTo(o.pos), k = (D.t * .33 + D.id) % 1; if (D.lead) { if (k < .22) { D.do = { bow: 1 }; this.face(D, o.pos.x, o.pos.z); if (rnd() < dt * 1.2) this.woof(D, 1); } else { D.do = {}; const a = atan2(D.pos.x - o.pos.x, D.pos.z - o.pos.z) + sin(D.t * 1.7) * 1.2; D.dir = a; D.want = d < 3.5 ? (D.pup ? 3.4 : 5) : 1.5; } if (d < .6 * D.size + .2 && k > .3) { D.lead = 0; o.lead = 1; if (rnd() < .4) { o.do = { over: 1 }; } if (D.y === 0) D.vy = 1.5; } } else if (D.k.over > .1 || D.do.over) { D.do = d < 1.6 ? { over: 1 } : {}; if (rnd() < dt * .8) D.do = {}; } else { D.do = {}; this.go(D, o.pos.x, o.pos.z, D.pup ? 3.6 : 5.4, .3); if (d < 1.2 && D.y === 0 && rnd() < dt * 3) D.vy = 1.7; }
  }
  /** hers */
  home(D, dt, me, sp, walk, d, night, fx, fz) {
    if (this.s.yards.kennel.mind(D, dt, me, d, night)) return;
    const c = this.c, s = this.s; D.fed = max(0, D.fed - dt / 3600 * (1 - .6 * s.knack.dog(D, 0))); D.earW = D.sulk > 0 ? .9 : 0; D.tailW = D.sulk > 0 ? -.6 : D.happy > 0 ? .7 : .45; D.wagW = D.sulk > 0 ? 0 : d < 5 ? .55 : D.happy > 0 ? .5 : .15; D.jawW = 0; if (D.sulk > 0) D.sulk -= dt; if (D.over) { D.st = 'idle'; D.do = {}; D.at = null; this.go(D, D.over.x, D.over.z, 1.7, .3); return; } if (D.st === 'held') { const o = this.on; if (o?.D !== D) { D.st = 'idle'; return; } D.at = o.k === 'pet' ? null : { x: me.x, y: me.y + 1, z: me.z }; this.face(D, me.x, me.z); D.wagW = 1; D.do = o.roll && o.t > .5 && o.t < o.T - .5 ? { over: 1 } : { sit: 1 }; D.eatW = o.k === 'feed' && o.t > .6 && o.t < 1.5 ? .0 : 0; if (o.k === 'feed') D.jawW = o.t > .6 && o.t < 1.5 ? .22 + .18 * sin(o.t * 22) : 0; return; } D.eatW = 0;
    // somebody is out there (wild dogs OR hostile pirates)
    const r = this.raid; if (r && D.age >= 3) { const P = r.T.k === 'her' ? me : r.T.p; if (hyp(D.pos.x - P.x, D.pos.z - P.z) < 85 || d < 60) { const w = r.L.filter(q => !(q.flee > 0) && q.st === 'raid').sort((a, b) => a.pos.distanceTo(D.pos) - b.pos.distanceTo(D.pos))[0]; if (w) { const e = w.pos.distanceTo(D.pos); D.st = 'fight'; D.do = {}; D.at = w.pos; D.tailW = .9; D.wagW = 0; D.hack = 1; if (e > 24 || hyp(w.pos.x - P.x, w.pos.z - P.z) > 27) { /* it does not leave them alone: it stands between */ if (rnd() < dt * .8) this.woof(D, 3); const a = atan2(w.pos.x - P.x, w.pos.z - P.z); if (this.go(D, P.x + sin(a) * 7, P.z + cos(a) * 7, 5, .8)) this.face(D, w.pos.x, w.pos.z); return; } this.go(D, w.pos.x, w.pos.z, 7.6, .5); D.jawW = e < 5 ? .3 : 0; if (rnd() < dt * 1.4) this.woof(D, 2); if (e < 1.5 && (D.sn = (D.sn || 0) - dt) < 0) { D.sn = 1.1; D.fought = 1; const [v, p] = this.ear(D.pos); c.sound.growl(v, p); c.fx.dust(D.pos.x, D.pos.y, D.pos.z, { x: 0, z: 0 }, 4); w.nerve += (D.fed > .15 ? .75 : .4) + (D.band === 'spikecollar' ? .35 : 0) + .15 * this.guards.length + .3 * s.knack.dog(D, 1) + .15 * s.knack.dog(D, 0); if (w.y === 0) w.vy = 1.6; this.yelp(w); this.fright(w, D.pos.x, D.pos.z, w.nerve > 1 ? 14 : 2.6, 0); } return; } } }
    if (D.age >= 3 && s.pirates && !s.rest) {
      const bt = D._bt ??= biteOf(D), anchor = D.mode === 'guard' && D.post ? D.post : me;
      const foes = s.pirates.all().filter(p => p && p.state === 'alive' && !p.onBoat && !p.carried && (p.alerted || s.combat?.locked === p) && hyp(p.pos.x - anchor.x, p.pos.z - anchor.z) < bt.r + 6);
      if (foes.length) {
        foes.sort((a, b) => {
          const pa = hyp(a.pos.x - D.pos.x, a.pos.z - D.pos.z) - (bt.flank > .45 && a.ranged ? 6 : 0) - (s.combat?.locked === a ? 3.5 : 0);
          const pb = hyp(b.pos.x - D.pos.x, b.pos.z - D.pos.z) - (bt.flank > .45 && b.ranged ? 6 : 0) - (s.combat?.locked === b ? 3.5 : 0);
          return pa - pb;
        });
        const P = foes[0], e = hyp(P.pos.x - D.pos.x, P.pos.z - D.pos.z);
        D.st = 'fight'; D.do = {}; D.at = { x: P.pos.x, y: P.pos.y + 1.0, z: P.pos.z }; D.tailW = .9; D.wagW = 0; D.hack = 1;
        if (D.dodgeT > 0) {
          D.dodgeT -= dt;
          const a = atan2(D.pos.x - P.pos.x, D.pos.z - P.pos.z) + (D.id % 2 ? .6 : -.6);
          D.dir = a; D.want = bt.spd * .78;
          return;
        }
        if (P.windup > 0 && e < 2.2 && rnd() < dt * 4) { D.dodgeT = .55; return; }
        this.go(D, P.pos.x, P.pos.z, bt.spd, .85);
        D.jawW = e < 3.6 ? .34 : 0;
        if (rnd() < dt * 1.1) this.woof(D, 1);
        if (e < 1.35 && (D.sn = (D.sn || 0) - dt) < 0) {
          D.sn = bt.cd; D.dodgeT = .75; D.happy = max(D.happy, 60);
          const [v, p] = this.ear(D.pos); c.sound.growl(v, p);
          const dx = P.pos.x - D.pos.x, dz = P.pos.z - D.pos.z, l = hyp(dx, dz) || 1;
          const boost = D.fed > .15 ? 1 : .65;
          s.pirates.hitByPlayer(P, bt.dmg * boost, bt.stun * boost, new V(dx / l * 2.2, .3, dz / l * 2.2), { armor: bt.armor });
          if (D.y === 0) D.vy = 1.4;
          c.fx.dust(P.pos.x, P.pos.y + .2, P.pos.z, { x: 0, z: 0 }, 4);
        }
        return;
      }
      // strangers she has not noticed, and who have not noticed her: it stiffens and growls, low enough for nobody but her
      if (!(D.heard > c.time())) { D.heard = c.time() + 1; const q = s.pirates.all().find(p => p?.state === 'alive' && !p.carried && hyp(p.pos.x - D.pos.x, p.pos.z - D.pos.z) < 52); if (q) { D.heard = c.time() + 34; D.hear = { t: 3.4, p: q }; const [v, p] = this.ear(D.pos); c.sound.growl(v * .6, p); if (d < 40 && !(this.toldP > c.time())) { this.toldP = c.time() + 240; c.toast(`${D.name} growls, very low. We’re not alone out here.`, 3800); } } }
      if (D.hear) { const h = D.hear; if ((h.t -= dt) < 0 || d > 14 && walk) D.hear = null; else { D.st = 'idle'; D.wt = 1; D.do = {}; D.hack = 1; D.earW = 1; D.tailW = .8; D.wagW = 0; D.at = { x: h.p.pos.x, y: h.p.pos.y + 1, z: h.p.pos.z }; this.face(D, h.p.pos.x, h.p.pos.z); return; } }
    }
    if (D.st === 'fight') { D.st = 'idle'; D.wt = 1; D.do = {}; D.hack = 0; }
    if (D.trick) { if (D.st !== 'trick') { D.trick = null; D.tum = 0; } else return s.tricks.dog(D, dt, me, d); }
    if (D.job) { if (D.st !== 'job') s.knack.end(D); else if (s.knack.work(D, dt, me, sp, walk, d)) return; }
    if (s.sticks.watch(D, dt, me, sp, walk, d)) return;
    if (D.st === 'game') return s.mates.step(D, dt); if (D.st === 'play') return this.play(D, dt); if (D.st === 'howl') { D.do = { sit: 1, howl: D.wt > .5 && D.wt < 3.6 ? 1 : 0 }; if (D.wt < 3.6 && !D.hw) { D.hw = 1; const [v, p] = this.ear(D.pos); this.howl(0, v * .7, p, D.pup ? 1.9 : 1.1); } if (D.wt < 0) { D.st = 'idle'; D.hw = 0; D.do = {}; } return; }
    const B = this.bait.find(b => b.land && !b.eaten && (!b.by || b.by === D) && hyp(b.x - D.pos.x, b.z - D.pos.z) < (b.bowl && b.by ? 34 : 14)); if (B && D.fed < (B.bowl && !B.by ? 0 : .97)) return this.nibble(D, B, dt, 4);
    // a snake in the grass: tell her
    if ((D.sk = (D.sk || 0) - dt) < 0) { D.sk = 1; const k = c.wild.snakes.find(k => !k.dead && !k.gone && hyp(k.p.x - D.pos.x, k.p.z - D.pos.z) < 7 + 6 * s.knack.dog(D, 0)); if (k && d < 25) { D.warn = { p: k.p, t: 3.5 }; this.woof(D, 3); this.show(D, '!', 1.6); } } if (D.warn && (D.warn.t -= dt) > 0) { D.at = D.warn.p; D.do = { low: 1 }; D.tailW = .9; this.face(D, D.warn.p.x, D.warn.p.z); if (rnd() < dt * .9) this.woof(D, 2); return; } D.warn = null;
    if (D.age < 3) { const m = this.L.find(q => q.id === D.dam && q.tame) || this.L.find(q => q.tame && q.age >= 3); if (m && D.mode !== 'follow' || m && m.mode === 'guard') { const e = D.pos.distanceTo(m.pos); D.at = null; if (e > 5) { D.st = 'mum'; D.do = {}; this.go(D, m.pos.x, m.pos.z, 3.8 * D.size + 1, 1.2); return; } return this.idle(D, dt, m.pos, 3.5, night, d); } }
    if (D.mode === 'guard' && D.post) { const P = D.post, h = hyp(D.pos.x - P.x, D.pos.z - P.z); D.at = d < 7 ? { x: me.x, y: me.y + 1.4, z: me.z } : null; if (d < 6 && !D.hi) { D.hi = 1; D.happy = max(D.happy, 25); D.do = {}; D.st = 'hello'; D.wt = 4; } else if (d > 30) D.hi = 0; if (D.st === 'hello') { if (D.wt < 0) D.st = 'idle'; else { D.do = {}; D.wagW = 1; D.tailW = .8; if (this.go(D, me.x, me.z, 3.4, 1.2)) { D.do = { sit: 1 }; this.face(D, me.x, me.z); } return; } } if (h > 16) { D.do = {}; D.st = 'home'; this.go(D, P.x, P.z, 3.4, 2); return; } if (night) { /* rounds */ if (D.st !== 'round' && D.st !== 'idle') D.st = 'idle'; D.rd = (D.rd ?? rr(0, 20)) - dt; if (D.rd < 0) { D.st = 'round'; D.do = {}; D.ra = (D.ra ??= rr(0, 6)) + dt * .20; if (this.go(D, P.x + sin(D.ra) * 9, P.z + cos(D.ra) * 9, 1.7, .5)) D.ra += .5; if (D.rd < -24) { D.rd = rr(14, 30); D.st = 'idle'; D.wt = 0; } return; } } return this.idle(D, dt, P, 7, night, d); }
    // with her: a step behind on foot, alongside on horseback, all round her when she stops
    const y = walk ? c.rider.yaw : c.horse().yaw, i = this.mine.filter(q => q.mode === 'follow').indexOf(D), sd = i % 2 ? 1 : -1, bk = walk ? 1.5 + .7 * (i >> 1) : -.9 + 1.6 * (i >> 1), wd = walk ? 1.0 : 2.0 + .3 * i, X = me.x - sin(y) * bk + cos(y) * sd * wd, Z = me.z - cos(y) * bk - sin(y) * sd * wd; if (D.st === 'come') { D.do = {}; D.wagW = 1; if (d < 2.4 || D.wt < 0) { D.st = 'idle'; D.wt = 3; D.do = { sit: 1 }; } this.go(D, me.x, me.z, min(TOP, 5 + d * .2), 1.7); if (d > 60) this.catchUp(D, me, fx, fz); return; }
    if (d > 62) return this.catchUp(D, me, fx, fz); if (sp > .5 || d > 9) { D.st = 'heel'; D.do = {}; D.goal = null; D.at = null; D.still = 0; const e = hyp(X - D.pos.x, Z - D.pos.z); this.go(D, X, Z, min(TOP * (.6 + .4 * D.size), sp + e * .55 + .3), .35); if (D.want < sp && e < 1.5) D.want = sp * .98; D.wagW = .25; return; }
    D.still = (D.still || 0) + dt; D.at = D.still < 16 && !D.nap ? { x: me.x, y: me.y + 1.4, z: me.z } : null; if (D.st === 'heel') { D.st = 'near'; D.wt = rr(1, 2.4); D.do = {}; } if (D.st === 'near') { if (D.wt < 0) { D.do = { sit: 1 }; this.face(D, me.x, me.z); } if (D.fed < .2 && rnd() < dt * .12) { c.sound.whine(.45); this.show(D, 'q', 1.6); } if (D.still > 14) { D.st = 'idle'; D.wt = 0; } return; }
    const fire = s.builds.find(b => b.id === 'fire' && b.fuel > 0 && hyp(b.x - me.x, b.z - me.z) < 9); this.idle(D, dt, fire ? { x: fire.x + 1.5 * sd, z: fire.z + 1.2 } : me, fire ? 2.4 : 5, night, d);
  }
  /** out of sight it takes a short cut */
  /** nobody has taught it to come along: it turns round and goes home. False: there is no home, or she is there */
  homeward(D, me) {
    if (obeys(D, 'heel') || D.st === 'come') return false; if ((D.hc = (D.hc || 0) - .016) < 0) { D.hc = 1; const h = this.s.feelings?.home(); D.hm = h && hyp(h.x - me.x, h.z - me.z) > 62 ? h : null; } const h = D.hm; if (!h) return false;
    if (D.pos.distanceTo(me) > 120 && hyp(h.x - D.pos.x, h.z - D.pos.z) > 12) { const a = rr(0, 6.28); D.pos.set(h.x + sin(a) * 4, 0, h.z + cos(a) * 4); D.pos.y = height(D.pos.x, D.pos.z); } D.do = {}; if (this.go(D, h.x, h.z, 3.4, 5)) { D.st = 'idle'; D.do = { sit: 1 }; }
    if (!this.s.flags.doghome && this.c.playing()) { this.s.flag('doghome'); this.c.toast(`${D.name} has turned round and gone home. Nobody ever taught it to come along.`, 4200); } return true;
  }
  catchUp(D, me, fx, fz) { if (this.homeward(D, me)) return; if ((D.cu = (D.cu || 0) - .016) > 0) { this.go(D, me.x, me.z, TOP, 2); return; } D.cu = 2; for (let i = 0; i < 12; i++) { const a = atan2(-fx, -fz) + rr(-.7, .7), r = 20 + i, x = me.x + sin(a) * r, z = me.z + cos(a) * r; if (offshore(x, z) < -2.5 && fresh(x, z) > .5 && !this.near.some(o => hyp(o.x - x, o.z - z) < o.r + .5)) { D.pos.set(x, height(x, z), z); D.fresh = true; D.yaw = a + PI; D.v = 6; break; } } }
  // ---- while she sleeps ----
  night() {
    const s = this.s, day = this.day, out = this.news = []; if (this.raid) { for (const D of this.raid.L) this.letGo(D); this.raid = null; } for (const D of this.L) { D.nerve = 0; D.flee = 0; D.hi = 0; if (D.tame) D.fed = max(0, D.fed - .35); if (D.wait > 0) D.wait--; if (D.age < 3) { D.grow(D.age + 1); if (D.age === 3 && D.tame) onSight(D, `${D.name} isn’t a puppy any more.`); } if (!D.tame) { D.pos.set(this.den.x + rr(-4, 4), 0, this.den.z + rr(-4, 4)); D.st = 'home'; D.do = {}; } }
    // two that belong here, fed and close to each other
    for (const m of this.mine) if (m.sex === 'f' && m.age >= 3 && !(m.wait > 0) && (m.exp || m.fed > .1)) { const due = m.exp && --m.exp[0] <= 0, f = due ? { id: m.exp[1], g: m.exp[2] } : !m.exp && this.mine.find(q => q.sex === 'm' && q.age >= 3 && q.fed > .1 && !(q.wait > 0) && q.pos.distanceTo(m.pos) < 45 && !(q.dam && (q.dam === m.dam || q.dam === m.id)) && m.sire !== q.id); if (m.exp && !due && m.exp[0] === 2) out.push([`${m.name} sleeps a lot, and eats for three. I think I know why.`, 2]); if (!f || this.mine.length >= MAX_MINE) continue; if (!due) { m.exp = [CARRY, f.id, f.g]; continue; } m.exp = 0; m.wait = 9; const n = min(MAX_MINE - this.mine.length, 2 + (rnd() * 2.4 | 0)), P = []; for (let i = 0; i < n; i++) { const x = m.pos.x + rr(-.7, .7), z = m.pos.z + rr(-.7, .7), sx = rnd() < .5 ? 'f' : 'm'; P.push(this.add({ sex: sx, g: cross(m.g, f.g), age: 0, tame: 1, green: 1, trust: NEED, fed: 1, name: this.christen(sx), dam: m.id, sire: f.id, x, z, mode: m.mode, post: m.post ? { ...m.post } : null })); } s.log('pups', n); s.deeds.hit('pups'); this.queue.push(P); out.push([`${m.name} has ${n === 1 ? 'a puppy' : ['', '', 'two', 'three', 'four', 'five'][n] + ' puppies'}${P[0].g.f.filter(v => v > .09).length > 1 ? `, ${blood(P[0].g)}` : ''}. ${P.map(q => q.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}!`, 3]); }
    // the pack was out as well
    if (day > 2 && this.done !== day && this.wild.length) { const l = this.loose(); if (l.length) { this.done = day; const near = q => this.guards.filter(D => D.fed > .05 && (D.mode === 'guard' ? hyp(D.post.x - q.p.x, D.post.z - q.p.z) : D.pos.distanceTo(q.p)) < 70), T = pick(l), g = near(T); if (g.length) { out.push([`${g[0].name} sat up all night. Nobody is missing.`, 2]); g[0].happy = 300; s.log('guarded', g[0].name); s.deeds.hit('guard'); } else if (rnd() < .5) { if (T.k === 'hen') { const n = T.o.name; this.lose(T.o, true); out.push([`Feathers in the grass. ${n || 'A hen'} is gone. A fence, or a dog of my own.`, 4]); } else out.push(['Paw prints all round the goats. They were lucky. A fence, or a dog of my own.', 3]); } } }
    s.knack.dogs(out);
    // the island does not run out of dogs
    if (this.wild.length < 2) { if (!this.joined) this.joined = day; else if (day - this.joined >= 3) { this.joined = 0; this.add({ sex: this.wild.some(q => q.sex === 'm') ? 'f' : 'm', g: this.genes(), x: this.den.x, z: this.den.z }); } } s.dirty = true;
  }
  morning() { const c = this.c, L = (this.news || []).sort((a, b) => b[1] - a[1]).slice(0, 2); this.news = null; L.forEach(([t], i) => setTimeout(() => c.playing() && c.toast(t, 4600), 3200 + i * 5200)); const P = this.queue.shift(); if (P) setTimeout(() => c.sound.whine(.6), 1500); }
  tune(on) { for (const D of this.L) if (D.pos.distanceTo(this.c.me()) < 45 && !this.raid) { if (on) { D.st = 'howl'; D.wt = 4.2 + rnd() * 2; D.hw = 0; } } }
}
