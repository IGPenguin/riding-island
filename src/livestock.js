// Animals that change hands. Only those that are there with her, only for good, and never by accident: whoever goes is led to the water, and into the boat or behind it.
// From the handshake on they are theirs: out of every list and every save, and only drawn from here until the sail is gone.
import { saddleItem } from './saddles.js';
import * as THREE from 'three';
import { height, waterY } from './island.js';
import { Rope } from './effects.js';
import { palm } from './rider.js';
import { goatCoat } from './genes.js';
import { WILD } from './plains.js';
import { FLOOR, LONG } from './sloop.js';
import { SYM } from './hud.js';
import { level } from './bond.js';
import { skill, SKILL } from './school.js';
import { bodyOf } from './body.js';
import { isZebra, isZorse } from './zebra.js';
import { horseCoat } from './genes.js';
import { strip } from './finery.js';
import { wind } from './world.js';
import { Grief } from './grief.js';
const V = THREE.Vector3, Q = THREE.Quaternion, { sin, cos, min, max, hypot, atan2, round, PI } = Math, rnd = Math.random, wrap = a => atan2(sin(a), cos(a)), clamp = (x, a, b) => max(a, min(b, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, v = (x, y, z) => new V(x, y, z), P = d => `<path d="${d}"/>`, UP = v(0, 1, 0);
/** how near they have to be. COCK, CHICK: kinds of hen (hens.js). Young ones that still drink go with their mother or not at all */
const NEAR = 10, COCK = 3, CHICK = 4, DRINKS = 2, _a = v(), _b = v(), _q = new Q(), _m = new THREE.Matrix4();
/** where a goat lies in the longboat: across, along, and which way it looks */
const DECK = [[0, -.80, PI / 2], [0, 1.50, 0], [0, -1.72, -PI / 2], [0, 2.30, 0]];
export const HEN = P('M4 11c2 .4 3-.6 3.400-2.600C8 5.500 9.300 4.500 10.800 4.500c1.700 0 2.700 1.200 2.700 3 0 2.500 2 3 4 2.500 1.500-.4 2.500-1.500 3-3 .8 5-1.500 9.500-6.500 9.500-4.500 0-7-2-7-5M10.500 4.500c-.2-1.200.4-1.900 1.200-2 .8.200 1 .900.8 1.900M7.600 8 5.800 8.900l1.700.8M12 16.500V20M15 16.300V20M10.500 20.500h3M13.700 20.500h3M10.900 7.300h.01');
export class Livestock {
  constructor(s, B) { this.s = s; this.c = s.c; this.B = B; this.L = []; this.sold = []; this.still = new Map(); this.grief = new Grief(s); }
  // ---- who is with her ----
  /** every animal that is really there: on the rope, at her heels, in her arms, on the cart. [kind, animal] */
  withHer() {
    const s = this.s, me = this.c.me(), out = new Map(), near = p => hypot(p.x - me.x, p.z - me.z) < NEAR, kind = A => A.neck ? 'horse' : A.rig?.ox ? 'ox' : 'goat'; if (s.hens.held) out.set(s.hens.held, 'hen'); for (const l of s.leads.list) if (near(l.A.pos)) out.set(l.A, kind(l.A)); for (const g of s.c.animals().goats) if (!g.dead && g.friend && g.follow > 0 && near(g.pos)) out.set(g, 'goat');
    { const H = s.c.horse?.(); if (H && H.tame && !H.wild && !out.has(H) && near(H.pos) && s.c.herd().includes(H)) out.set(H, 'horse'); } /* the one she came on */
    for (const o of s.plains.oxen) if (!o.dead && o.friend && o.follow > 0 && near(o.pos)) out.set(o, 'ox'); for (const q of s.cart?.passengers?.() || []) if (/goat|hen/.test(q.k) && near(q.A.pos || q.A.p)) out.set(q.A, q.k); return [...out].map(([A, k]) => [k, A]).filter(([k, A]) => k !== 'horse' || this.may(A));
  }
  /** never the last one, never the only one of its kind, never one that stands before a cart or a log or in the healer's hands */
  may(H) { const s = this.s, T = s.c.herd().filter(h => h.tame && !h.wild); return H.tame && !H.wild && !isZebra(H) && !H.ward && !H.greet && s.cart?.on?.H !== H && s.haul.on?.H !== H && s.family.B?.M !== H && s.family.B?.F !== H && T.filter(h => h !== H && h.age >= 3 && !(h.age < 1)).length > 0; }
  young(k, A) { const s = this.s; return k === 'horse' ? s.c.herd().filter(h => h.tame && h.dam === A.id && h.age < 1) : k === 'goat' ? s.c.animals().goats.filter(g => g.kid && !g.dead && g.dam === A.id && g.age < DRINKS) : k === 'ox' ? s.plains.oxen.filter(o => o.kid && !o.dead && o.dam === A.id && o.age < DRINKS) : s.hens.L.filter(b => b.k === CHICK && !b.dead && b.mum === A); }
  mother(k, A) { const s = this.s; return k === 'horse' ? A.age < 1 && s.c.herd().find(m => m.id === A.dam && m.tame) || null : k === 'hen' ? A.k === CHICK && A.mum && s.hens.L.includes(A.mum) ? A.mum : null : A.kid && A.age < DRINKS ? (k === 'goat' ? s.c.animals().goats : s.plains.oxen).find(m => m.id === A.dam && !m.dead) || null : null; }
  /** what can be offered: who goes together, what for, and what stands in the way */
  offers() {
    const me = this.c.me(), at = A => A.pos || A.p, near = A => hypot(at(A).x - me.x, at(A).z - me.z) < NEAR + 6, seen = new Set(), out = []; for (const [k, A0] of this.withHer()) { const A = this.mother(k, A0) || A0; if (seen.has(A)) continue; seen.add(A); const Y = this.young(k, A), all = [A, ...Y], here = all.filter(near); all.forEach(a => seen.add(a)); if (k === 'horse' && !this.may(A)) continue; out.push({ k, A, L: k === 'hen' ? here : all, ok: k === 'hen' || here.length === all.length, away: all.length - here.length }); } return out.sort((a, b) => (a.k === 'horse') - (b.k === 'horse'));
  }
  // ---- words ----
  title(o) {
    if (o.k === 'horse') return o.L.length > 1 ? `${o.A.name} and ${o.L[1].name === 'Little one' ? 'her foal' : o.L[1].name}` : o.A.name || 'the horse';
    const { k, A, L } = o, n = L.length - 1, m = n > 1 ? { goat: ' kids', hen: ' chicks', ox: ' calves' }[k] : { goat: ' kid', hen: ' chick', ox: ' calf' }[k], he = A.sex === 'm' || A.k === COCK; if (k === 'hen') return (A.name || (A.k === CHICK ? 'A chick' : 'The hen')) + (n ? ` and ${n > 1 ? this.num(n) : 'her'}${m}` : '');
    const one = k === 'ox' ? this.s.cattle.who(A) : `The ${goatCoat(A.g).name.toLowerCase()} ${A.kid ? 'kid' : he ? 'billy' : 'nanny'}`; return one + (n ? ` and ${n > 1 ? 'both' : 'her'}${m}` : '');
  }
  num(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six'][n] || String(n); }
  why(o) {
    const { k, A } = o; if (o.ok && this.B.guest) return this.s.trader.fits(o) ? 'That is the one he was hoping for' : k === 'horse' && this.s.trader.ask?.k === 'horse' ? 'He wants one that is grown and knows people' : 'He would find a good place for it'; if (!o.ok) return { horse: 'Her foal still drinks. Both or nobody, and it isn’t here', goat: 'Her kid still drinks. Both or nobody, and it isn’t here', ox: 'Her calf still drinks. Both or nobody, and it isn’t here' }[k];
    if (k === 'horse' && isZorse(A)) return 'They have walked round it three times. Somebody has counted the stripes'; if (k === 'horse') return A.age < 3 ? 'They have asked about the legs' : A.exp ? 'They have counted: one, and a bit' : level(A) > 3 ? 'They can see what I think of this' : 'They have been looking for a while';
    return k === 'hen' ? A.k === CHICK ? 'All fluff' : A.k === COCK ? 'Loud, and proud of it' : o.away ? 'Lays. Her chicks are at home' : 'Lays nearly every day' : k === 'goat' ? A.kid ? 'Small, and into everything' : A.sex === 'm' ? 'Smells like one' : o.L.length > 1 ? 'They go together' : 'Healthy, and knows it' : A.kid ? 'All knees' : A.exp > 0 ? 'A calf on the way' : (A.trust || 0) >= 1 ? 'Would follow anybody who carries grass' : 'Half tame';
  }
  /** what she thinks before she says yes. The first sentence is the way out */
  doubt(o) {
    if (o.k === 'horse') return this.grief.doubt(o.A, o.L, this.c);
    const { k, A, L } = o, s = this.s, G = s.ranch.goats().filter(g => g.friend || g.pen), H = s.hens.mine.filter(b => b.k !== CHICK), last = k === 'goat' ? G.length - L.length < 1 : k === 'hen' ? H.length < 2 && A.k !== CHICK : s.cattle.mine.length - L.length < 1, T = ['I can still say no, and nobody would mind.'];
    if (last) T.push(k === 'hen' ? 'That is my last one. No more eggs.' : k === 'goat' ? 'After that I have no goat left.' : 'After that the pasture is empty.'); if (L.length > 1) T.push(k === 'hen' ? 'The small ones go where she goes.' : 'The young one goes where its mother goes.'); else if (o.away) T.push('Her chicks will have to find another wing.'); if (A.exp > 0) T.push('They get two for one, and they know it.'); if (A.name) T.push(`${A.name} is looking at me.`); T.push('They row away with it. It’s for good.'); return T;
  }
  icon(k) { return k === 'hen' ? HEN : P(SYM[k]); }
  // ---- what it is worth ----
  one(k, A) {
    if (k === 'horse') return this.horse(A);
    if (k === 'hen') return A.k === CHICK ? 1.4 : A.k === COCK ? 4 : 5; if (k === 'goat') return A.kid ? 4.5 + (A.age >= 2 ? 1.5 : 0) : (A.sex === 'f' ? 11 : 9) + (this.kept(k, A) ? 1.5 : 0); const t = A.trust || 0; return A.kid ? 9 + 3 * A.age + 4 * t : 19 + 8 * t + (A.exp > 0 ? 7 : 0) + (this.kept(k, A) ? 2 : 0);
  }
  /** by far the most of all: trust first, then what it has learned, how it is, how old, and its coat */
  horse(H) { const l = level(H), b = bodyOf(H), hurt = H.hurt > 0 || H.lame > 0 || b.st > 1 ? .6 : 1, coat = horseCoat(H.g, H.age), look = (coat.tob ? 8 : 0) + (coat.dun ? 4 : 0) + (coat.grey ? 5 : 0), v = [30, 44, 62, 86, 116, 152][l] + SKILL.reduce((a, k) => a + skill(H, k), 0) * 7 + look + (isZorse(H) ? 190 : 0); /* they have never seen one */ return (H.age < 3 ? v * [.42, .50, .62][Math.floor(H.age)] : v + (H.exp ? 26 : 0)) * hurt * (.85 + .15 * min(1, H.fed ?? 1)); }
  /** fed, brushed, in a pen: somebody has looked after it */
  kept(k, A) { return k === 'horse' ? (A.fed ?? 1) > .5 && !(A.hurt > 0) : k === 'goat' ? !!(A.pen || A.brushed) : k === 'ox' ? !!(A.brushed || A.ate > 0) && (A.trust || 0) >= .5 : A.tame && A.trust > 0; }
  /** in coins. The second goat on one day is worth a little less, there is only one boat */
  value(o) { const q = this.B.r?.par, f = .70 + .30 * clamp(this.B.kind, 0, 1); return max(1, round(o.L.reduce((a, A) => a + this.one(o.k, A), 0) * f * (this.B.guest && this.s.trader.fits(o) ? 1.6 : 1) * .85 ** (q?.beasts?.[o.k] || 0))); }
  // ---- the handshake ----
  /** it is done. Returns what she says */
  give(o) {
    const s = this.s, r = this.B.r, G = this.B.guest, fit = G && s.trader.fits(o), q = r?.par; if (!q?.mate || !o.ok || !o.L.length) return null; const n = this.value(o), who = this.title(o), kept = o.L.some(A => this.kept(o.k, A)), p = this.hand(r); if (!p) return null; q.beasts ??= {}; q.beasts[o.k] = (q.beasts[o.k] || 0) + 1; q.traded = 1;
    const T = { k: o.k, r, p, rope: null, L: o.L.map((A, i) => ({ A, i, st: 'land', t: 0 })) }; if (o.k === 'horse') this.grief.begin(o.L, r); for (const A of o.L) this.take(o.k, A); this.L.push(T); if (o.k !== 'hen') { T.rope = new Rope(); s.pirates.group.add(T.rope.group); } else T.t = 0; s.add('gold', n); const up = G ? 0 : min((kept ? 3 : 1.5) + n / 12, 8 - (q.up || 0)); if (up > 0) { q.up = (q.up || 0) + up; this.B.st.add(up, 'trade', 90); } if (!G) s.log('parley', 'trade'); if (o.k !== 'horse') s.log('sold', who);
    if (!G) s.pirates.voice(p, .4); this.c.sound.chime(.12); if (o.k === 'goat') this.c.sound.bleat?.(o.A.kid, .8); else if (o.k === 'horse') this.c.sound.snort?.(); else if (o.k === 'hen') this.c.sound.cluck(1, 3); else this.c.sound.moo?.(.6, 0, 0, 1); s.dirty = true; s.save(); if (G) return s.trader.took(o, n, fit); return o.k === 'horse' ? this.grief.first : o.k === 'hen' ? 'He holds her the wrong way round. She’ll teach him.' : o.k === 'goat' ? 'She eats his sleeve already. They’ll get on.'.replace('She', o.A.sex === 'm' ? 'He' : 'She') : 'Slow steps, and never once in a hurry. Not even now.';
  }
  /** somebody with a hand free */
  hand(r) { if (r.guest) return r.crew[0]; const L = this.B.st.ashore(r), n = p => this.L.filter(T => T.p === p).length * 5 + (p.torch?.on ? 3 : 0) + (p.kind === 'brute' ? 2 : 0) + (p.ranged ? 1 : 0); return L.sort((a, b) => n(a) - n(b))[0] || null; }
  /** out of everything that knows it */
  take(k, A) {
    const s = this.s, A_ = this.c.animals(); if (s.petting?.A === A) s.petting = null; if (A.ride?.of) A.ride.of.leave?.(A.ride, (A.pos || A.p).x, (A.pos || A.p).z); if (k === 'hen') { const H = s.hens; if (H.held === A) H.held = null; H.L.splice(H.L.indexOf(A), 1); for (const b of H.L) if (b.mum === A) b.mum = H.L.find(m => m.k < COCK && !m.dead && hypot(m.p.x - b.p.x, m.p.z - b.p.z) < 40) || null; for (const e of H.eggs) if (e.of === A) e.of = null; A.cp = null; A.inn = 0; A.snatch = null; return; }
    if (A.neck) return this.unherd(A);
    if (A.lead) s.leads.free(A.lead, true); s.bands?.back(A, 1); s.ragdoll?.drop?.(A); A.butt = null; A.goal = null; A.follow = 0; A.act = null; A.lieW = 0; if (k === 'goat') { A_.goats.splice(A_.goats.indexOf(A), 1); for (const g of A_.goats) { if (g.butt?.o === A) g.butt = null; if (g.chief === A) g.chief = null; } if (A.id >= WILD) this.sold.push(A.id); s.plains.kin(); }
    else { const F = s.plains; F.oxen.splice(F.oxen.indexOf(A), 1); for (const h of F.H) { const i = h.L?.indexOf(A) ?? -1; if (h.k === 'ox' && i >= 0) h.L.splice(i, 1); } for (const b of F.B || []) if (b.o === A) b.o = F.oxen.find(o => !o.dead) || null; for (const o of F.oxen) if (o.mum === A) o.mum = null; if (s.cattle.news === A) s.cattle.news = null; if (A.id < 1000) F.lost.push([A.id, s.diary.page.n]); A.mad = null; A.rest = 0; }
  }
  /** a horse goes as it came: without anything of hers on it. And nobody waits for it any more */
  unherd(H) {
    const s = this.s, c = this.c; if (H.act) s.nature.end(H); if (H.lead) s.leads.free(H.lead, true); H.hid = {}; if (H.tk) { s.togs.strip(H); strip(s, H); s.horseMenu.putBarding(H, 0); s.horseMenu.putSaddlebag(H, false); for (const [k, id] of [['k', 'collar'], ['s', saddleItem(H)], ['b', 'bridle']]) if (H.tk[k]) { if (!s.ward?.all) s.items[id] = (s.items[id] || 0) + 1; H.tack({ [k]: 0 }); } H.tack({ sk: 0 }); H.setCloth(-1); } H.garland = null;
    const at = s.stable.of(H); if (at) at.b.st[at.i].h = 0; for (const b of s.stable.L) for (const q of b.st) if (q.h === H.id) q.h = 0; if (s.curHorse === H) s.curHorse = null; H.exp = null; if (H.reins) H.reins.visible = false; c.unherd(H); H.motion.life.alertW = 0; H.graze = 0; H.calmed = H.scare = H.flee = 0; H.comeT = 0; H.to = null; H.with = null; s.ranch.dirty = true;
  }
  // ---- on the way ----
  get busy() { return this.L.length > 0; }
  /** true: the boat waits until everybody is in it, or in the water behind it */
  waits(r) { return this.L.some(T => T.r === r && T.L.some(q => T.k !== 'hen' && (q.st === 'land' || q.st === 'back' || q.st === 'hop' || q.st === 'wade' && T.k === 'goat'))) && r.t < 75; }
  swimmers(r) { return this.L.reduce((a, T) => a + (r && T.r !== r ? 0 : T.k === 'ox' || T.k === 'horse' ? T.L.length : 0), 0); }
  /** the arm that carries a hen */
  pose(p, M) { if (p.onBoat || p.state !== 'alive' || p.alerted || !this.L.some(T => T.k === 'hen' && T.p === p)) return; M.hold(1, v(.050, .100, .285), palm(1, v(0, 1, -.10), v(-1, .05, .15)), 'flat', v(.8, -.8, -.25)); M.act += '|hen'; }
  update(dt, t) {
    this.grief.update(dt, t); if (!this.L.length) return; const me = this.c.me(), cam = this.c.camera.position, here = [this.s.pirates.raid, this.s.trader?.guest]; for (const T of [...this.L]) if (!here.includes(T.r)) this.clear(T); for (const r of here) if (r && this.swimmers(r) && r.phase === 'out') r.t = min(r.t, 13); // nobody rows away from somebody who swims
    let berth = 0, swim = 0; for (let n = this.L.length - 1; n >= 0; n--) { const T = this.L[n], p = T.p, r = T.r; if (p.state !== 'alive' || r.alarm && !p.onBoat && T.L.some(q => q.st === 'land')) { this.free(T); this.L.splice(n, 1); continue; } if (T.k === 'hen') { T.t += dt; continue; }
      T.L.forEach((q, i) => { if (T.k === 'horse') this.steed(q, T, r, i ? T.L[i - 1].A : null, swim++, dt, t, me, cam); else if (T.k === 'ox') this.wade(q, T, r, i ? T.L[i - 1].A : null, swim++, dt, t, me, cam); else this.goat(q, T, r, i ? T.L[0].A : null, berth++, dt, t, me, cam); }); this.tether(T, r); }
  }
  /** at his heels, or its mother's */
  heel(q, T, up, dt) { const A = q.A, p = T.p, o = up || p, yaw = up ? up.yaw : p.yaw, b = up ? 1.1 : 1.35 + .45 * (A.root.scale.x > 1.2), sd = up ? .5 : .55, x = o.pos.x - sin(yaw) * b + cos(yaw) * sd, z = o.pos.z - cos(yaw) * b - sin(yaw) * sd, d = hypot(x - A.pos.x, z - A.pos.z), v0 = p.v || 0; return d > (v0 > .3 ? .3 : .9) ? { want: min(A.rig.ox ? 3.6 : 4.4, v0 * .9 + d * .9), dir: atan2(x - A.pos.x, z - A.pos.z) } : { want: 0, dir: null }; }
  goat(q, T, r, up, slot, dt, t, me, cam) {
    const A = q.A, p = T.p, B = r.boat.group, S = A.root.scale.x, d = hypot(A.pos.x - cam.x, A.pos.z - cam.z), boat = p.onBoat || p.hop && !p.hop.out; q.t += dt; A.st = 1;
    if (q.st === 'land' || q.st === 'wade') { const at = q.st === 'wade' ? this.round(A, q, r, 1.35 + .5 * (slot & 1), 1.0 - .9 * slot, .22) : _a.set(1.4, 0, 1.0).applyMatrix4(B.matrixWorld), e = hypot(at.x - A.pos.x, at.z - A.pos.z); if (boat) { if (e < .5 || q.st === 'wade' && (q.w = (q.w || 0) + dt) > 40) { q.st = 'hop'; q.t = -.35 * slot; q.from = A.pos.clone(); this.lay(A); return; } if (q.st === 'land') { q.st = 'wade'; q.v = A.v; A.lieW = 0; } this.swim(A, q, at, dt, t, 2.6, d); return; } A.hand = this.heel(q, T, up, dt); A.update(dt, me, 0, null, this.c.sound, d < 90); A.lod(d); A.mesh.castShadow = d < 20; return; }
    const [x, z, w] = DECK[slot % 4], to = _a.set(x, FLOOR + .015, z).applyMatrix4(B.matrixWorld); A.root.visible = B.visible && d < 220; A.lod(d);
    if (q.st === 'hop') { if (q.t < 0) { this.swim(A, q, A.pos, dt, t, 0, d); q.from.copy(A.pos); return; } const u = min(1, q.t / .85); A.yaw += wrap(r.boatYaw + w - A.yaw) * min(1, dt * 5); A.vy = u < .5 ? 1 : -1; A.y = .3; A.t += dt; A.root.position.lerpVectors(q.from, to, u); A.root.position.y += (.55 + .25 * (1 - S)) * sin(u * PI); A.pos.copy(A.root.position); A.gp = 0; A.v = 1.5; A.pose(dt, true, false, 9, me, S); if (u >= 1) { q.st = 'boat'; q.t = 0; q.from = A.mesh.skeleton.bones.map(b => [b.position.clone(), b.quaternion.clone()]); this.c.sound.thud?.(); } return; }
    // folded up between the thwarts, looking about
    A.root.position.copy(to); A.pos.copy(to); A.root.quaternion.copy(B.quaternion).multiply(_q.setFromAxisAngle(UP, w)); const K = this.still.get(A), u = ss(0, .8, q.t); A.mesh.skeleton.bones.forEach((b, i) => { if (u < 1) { b.position.lerpVectors(q.from[i][0], K[i][0], u); b.quaternion.slerpQuaternions(q.from[i][1], K[i][1], u); } }); const n = A.B.neck, h = A.B.head, j = A.mesh.skeleton.bones.indexOf(n), i = A.mesh.skeleton.bones.indexOf(h); if (u >= 1) { n.quaternion.copy(K[j][1]).multiply(_q.setFromAxisAngle(UP, .5 * sin(t * .33 + A.id) + .2 * sin(t * .9 + A.id * 2))); h.quaternion.copy(K[i][1]).multiply(_q.setFromAxisAngle(UP, .3 * sin(t * .5 + A.id * 3))); } if (rnd() < dt * .05 && d < 60) this.c.sound.bleat?.(A.kid, .5 * (1 - d / 70));
  }
  /** how it lies, taken from itself on level ground: hooves folded by hand would float over the planks */
  lay(A) { if (this.still.has(A)) return; const at = A.pos.clone(), y = A.yaw, F = this.s.plains.P?.[0] || { x: at.x, z: at.z }, w = A.wait; A.hand = null; A.pos.set(F.x, 0, F.z); A.y = A.vy = 0; A.fresh = true; A.act = null; A.actT = 1e3; A.lieW = 1; A.nap = 0; A.side = 1; const bl = A.bl; A.bl = 0; for (let i = 0; i < 80; i++) { A.lookW = 0; A.lookT = 9; A.eatW = 0; A.eatT = 9; A.hop = 9; A.last = A.t; A.t += 1 / 30; A.stir(1 / 30, 0, null, false, 99, at, null, true); } this.still.set(A, A.mesh.skeleton.bones.map(b => [b.position.clone(), b.quaternion.clone()])); A.pos.copy(at); A.root.position.copy(at); A.yaw = y; A.lieW = A.lie = 0; A.wait = w; A.bl = bl; A.fresh = true; }
  /** too heavy for the boat: behind it, on a rope, through the shallows and out */
  wade(q, T, r, up, slot, dt, t, me, cam) {
    const A = q.A, p = T.p, S = A.root.scale.x, B = r.boat.group, d = hypot(A.pos.x - cam.x, A.pos.z - cam.z), boat = p.onBoat || p.hop && !p.hop.out; q.t += dt;
    if (q.st === 'land' && !boat) { A.hand = this.heel(q, T, up, dt); A.step(dt, me, 0, true, { L: [A], own: 1, x: A.pos.x, z: A.pos.z }, d < 160); A.lod(d); A.mesh.castShadow = d < 25; return; } if (q.st === 'land') { q.st = 'wade'; q.v = 0; A.lieW = 0; }
    // its place: beside the hull while they push off, then in the wake
    const out = r.phase === 'out' && r.v > .3; this.swim(A, q, this.round(A, q, r, out ? (slot & 1 ? 1.2 : -.5) : 3.0 + slot * 1.4, out ? -LONG - 3.4 - 2.4 * slot : -LONG + 1.4 - slot * .5, (.30 + .36 * Math.abs(sin(A.yaw - r.boatYaw))) * S), dt, t, 3.1, d);
  }
  /** round the boat, not through it. x, z: where to, from her middle; g: how broad the animal is. Returns that place in the world, or the corner to go by first */
  round(A, q, r, x, z, g) {
    const B = r.boat, M = B.group.matrixWorld, l = _b.copy(A.pos).applyMatrix4(_m.copy(M).invert()), hull = 1.0 + g, end = LONG + .35 + g; if (q.side === undefined || Math.abs(l.x) > .3 && l.z > -end) q.side = l.x < 0 ? -1 : 1; const turn = r.phase === 'out' && Math.abs(wrap(atan2(cos(r.a), sin(r.a)) - r.boatYaw)) > .4; if (z < -LONG && !turn) { if (l.z > -end) { x = q.side * (hull + .45); z = -end - .5; } } else x = q.side * Math.abs(x);
    if (Math.abs(l.x) < hull && l.z > -end && l.z < LONG + g) { l.x += q.side * min(hull - Math.abs(l.x), .12); const y = A.pos.y; A.pos.copy(l).applyMatrix4(M); A.pos.y = y; } if (turn && z < -LONG) return _a.set(B.group.position.x + cos(r.a) * z, 0, B.group.position.z + sin(r.a) * z); /* she swings round first: well clear of her, on the side of the beach */ return _a.set(x, 0, z).applyMatrix4(M);
  }
  /** a horse is led to the water's edge. There it stops, and looks back, and calls. Then it swims */
  steed(q, T, r, up, slot, dt, t, me, cam) {
    const H = q.A, p = T.p, B = r.boat.group, S = H.size, boat = p.onBoat || p.hop && !p.hop.out, d = hypot(H.pos.x - cam.x, H.pos.z - cam.z), life = H.motion.life; q.t += dt; H.ridden = false;
    if (q.st === 'land' && !boat) { const o = up || p, yaw = o.yaw, b = 1.9 + .5 * S, x = o.pos.x - sin(yaw) * b + cos(yaw) * .6, z = o.pos.z - cos(yaw) * b - sin(yaw) * .6, e = hypot(x - H.pos.x, z - H.pos.z), go = e > (p.v > .3 ? .35 : 1.1); this.c.drive(H, dt, go ? min(4, (p.v || 0) * .9 + e * .8) : 0, go ? atan2(x - H.pos.x, z - H.pos.z) : null, { boost: 1.5 }); if (!go && rnd() < dt * .08) life.alertW = 1; }
    else if (q.st === 'land') { q.st = 'back'; q.t = 0; q.v = H.speed; }
    else if (q.st === 'back') { const to = atan2(me.x - H.pos.x, me.z - H.pos.z), a = wrap(to - H.yaw), at = _a.set(3.5 + slot * 1.6, 0, LONG * .6).applyMatrix4(B.matrixWorld), e = hypot(at.x - H.pos.x, at.z - H.pos.z); if (e > 5 && !q.stop && q.t < 25) this.c.drive(H, dt, min(2.4, .5 + e * .4), atan2(at.x - H.pos.x, at.z - H.pos.z), { boost: 1.5 }); else { if (!q.stop) { q.stop = 1; q.t = 0; } H.speed = max(0, H.speed - 3 * dt); this.c.drive(H, dt, q.t < 1.6 && Math.abs(a) > .5 ? .55 : 0, q.t < 1.6 ? to : null); life.alertW = 1; if (q.t > 1.5 && !q.call) { q.call = 1; this.c.sound.whinny(.9 * clamp(1.2 - d / 90, .15, 1)); this.grief.answer(H); } if (q.t > 4.2) { q.st = 'wade'; q.v = 0; } } }
    else { const out = r.phase === 'out' && r.v > .3; life.alertW = 0; this.paddle(H, q, this.round(H, q, r, out ? (slot & 1 ? 1.4 : -.5) : 3.0 + slot * 1.5, out ? -LONG - 3.6 - 2.8 * slot : -LONG + 1.2, (.32 + .5 * Math.abs(sin(H.yaw - r.boatYaw))) * S), dt, t, d); if (out && !q.last && q.t > 14) { q.last = 1; if (d < 160) this.c.sound.whinny(.5 * clamp(1.3 - d / 120, .1, 1)); this.grief.far(H); } }
    const vis = d < 280; H.root.visible = vis; H.detail(d < 10, d > 4, true); if (vis) { H.animate(dt, t, wind.uWind.value); if (H.snorted) H.snorted = 0; } else H.root.position.copy(H.pos);
  }
  /** past where any horse would swim by itself: no current turns it round while the rope pulls */
  paddle(H, q, to, dt, t, d) {
    const S = H.size, g = height(H.pos.x, H.pos.z), w = waterY(H.pos.x, H.pos.z, t), dx = to.x - H.pos.x, dz = to.z - H.pos.z, e = hypot(dx, dz), deep = max(0, w - g), up = clamp((deep / S - 1.1) / .35, 0, 1); H.depth = deep; H.swim += (up - H.swim) * min(1, dt * 4); q.v += clamp((e > .4 ? min(2.9, .5 + e * .7) : 0) - q.v, -dt * 3, dt * 1.6); const k = wrap(atan2(dx, dz) - H.yaw); if (e > .3) H.yaw += clamp(k, -dt * 1.2, dt * 1.2); H.turn = clamp(k, -.6, .6); H.speed = q.v * max(0, cos(k)); H.pos.x += sin(H.yaw) * H.speed * dt; H.pos.z += cos(H.yaw) * H.speed * dt; const y = max(g, w - 1.42 * S); H.pos.y += (y - H.pos.y) * min(1, dt * 6); H.pitch += ((H.swim > .5 ? -.10 : 0) - H.pitch) * min(1, dt * 4); H.vy = 0; H.graze = 0;
    if (H.swim > .3 && d < 110 && (q.r = (q.r || 0) - dt) < 0) { q.r = .34; this.c.rings?.add?.(H.pos.x, H.pos.z, 1.2, .9, 1.7); }
  }
  /** on its feet as far as they reach, and then with its nose up. to: where, top: how fast */
  swim(A, q, to, dt, t, top, d) {
    const S = A.root.scale.x, me = this.c.me(), wet = waterY(A.pos.x, A.pos.z, t) - height(A.pos.x, A.pos.z), dx = to.x - A.pos.x, dz = to.z - A.pos.z, e = hypot(dx, dz), sunk = clamp((wet - .55 * S) / (.35 * S), 0, 1), want = e > .3 ? min(top - .3 * sunk, .5 + e * .7) : 0; q.v += clamp(want - q.v, -dt * 3, dt * 1.6); if (e > .3) A.yaw += clamp(wrap(atan2(dx, dz) - A.yaw), -dt * 1.1, dt * 1.1) * (q.v > .1 ? 1 : .3); const k = max(0, cos(wrap(atan2(dx, dz) - A.yaw))); A.pos.x += sin(A.yaw) * q.v * k * dt; A.pos.z += cos(A.yaw) * q.v * k * dt;
    const g = height(A.pos.x, A.pos.z), w = waterY(A.pos.x, A.pos.z, t), y = max(g, w - (A.rig.ox ? .60 : .52) * S + .02 * sin(t * 1.9 + A.id)); A.pos.y = y; A.t += dt; A.v = q.v * k; A.hand = { want: 1, dir: null }; A.y = 0; A.spin = 0; A.eatW = 0; A.gp = y > g + .05 ? -.10 : A.gp || 0; A.root.position.set(A.pos.x, y, A.pos.z); A.root.visible = d < 260; if (d < 120) { A.pose(dt, false, false, 9, me, S); const u = q.up = (q.up || 0) + (sunk - (q.up || 0)) * min(1, dt * 3); A.B.neck.rotation.x -= .42 * u; A.B.head.rotation.x += .26 * u; } A.lod(d); if (wet > .3 && q.v > .4 && d < 90 && rnd() < dt * 2.5) { this.c.rings?.add?.(A.pos.x, A.pos.z, .7, .8, 1.2); if (rnd() < .3) this.c.sound.splash?.(.10 * (1 - d / 95)); } if (A.rig.ox && rnd() < dt * .03 && d < 120) this.c.sound.moo?.(.4 * (1 - d / 130), 0, 0, 1);
  }
  tether(T, r) { const A = T.L[0].A, p = T.p, R = T.rope; if (!R) return; const st = T.L[0].st, d = hypot(A.pos.x - this.c.me().x, A.pos.z - this.c.me().z); if (st === 'boat' || st === 'hop' || d > 90 || !p.mate) return R.hide(); const from = _b; if ((T.k === 'ox' || T.k === 'horse') && st === 'wade') { const M = r.boat.group.matrixWorld, l = _a.copy(A.pos).applyMatrix4(_m.copy(M).invert()), e = l.z > 1 ? 1 : l.z < -1 ? -1 : l.z; T.e = T.e === undefined ? e : T.e + clamp(e - T.e, -.03, .03); from.set((1 - T.e * T.e) * .85 * (l.x < 0 ? -1 : 1), .72, T.e * (LONG - .1)).applyMatrix4(M); } else { p.root.updateMatrixWorld(); from.copy(p.mate.G[1].p).applyMatrix4(p.root.matrixWorld); } const n = this.s.leads.neck(A, this.n ??= v()), g = from.distanceTo(n); R.taut(from, n, max(.04, min(.6, .9 - g * .16)), A.yaw, A.neck ? A.size : (A.rig.ox ? .60 : .42) * A.root.scale.x); }
  /** hens are drawn with the other hens (hens.js): in the crook of his arm, and on the lid of the chest once they are on their way */
  hens(H, dt) {
    let n = 0; for (const T of this.L) if (T.k === 'hen') { const p = T.p, r = T.r, on = p.onBoat && p.state === 'alive'; T.u = clamp((T.u || 0) + (on ? dt * 1.4 : -dt), 0, 1); for (const q of T.L) { const b = q.A; b.t += dt; n++; if (p.mate && p.root) { p.root.updateMatrixWorld(); _a.set(q.i ? .05 * q.i - .09 : .015, 1.17 + (q.i ? .13 : 0), q.i ? .20 : .275).applyMatrix4(p.root.matrixWorld); } else _a.copy(p.pos).setY(p.pos.y + 1.15); if (r && T.u > 0) { _b.set((n - 1.5) * .22, FLOOR + .42, .42).applyMatrix4(r.boat.group.matrixWorld); _a.lerp(_b, ss(0, 1, T.u)); _a.y += .35 * sin(T.u * PI); }
      if (q.got && (T.u > 0 || p.hop) && b.p.distanceTo(_a) < 4) b.p.lerp(_a, 1 - Math.exp(-dt * 9)); else b.p.copy(_a); q.got = 1; b.yaw = T.u > .5 ? r.boatYaw + 1.2 + q.i : p.yaw + 1.3; b.low = T.u; b.fold = T.u > 0 && T.u < 1 ? .3 : 1; b.amp = T.u > 0 && T.u < 1 ? .8 : 0; b.ph = (b.ph + dt * 26) % 6.2832; if ((b.at -= dt) < 0) { b.at = .7 + rnd() * 2; b.look = (rnd() - .5) * 2.4; if (rnd() < .2 && hypot(b.p.x - this.c.me().x, b.p.z - this.c.me().z) < 30) this.c.sound.cluck(.5, 1); } b.turn += (b.look - b.turn) * min(1, dt * 9); b.nod = .05; b.pitch = b.roll = 0; if (hypot(b.p.x - this.c.me().x, b.p.z - this.c.me().z) < 120) H.F[b.k].put(b.p, b.yaw, 0, 0, b.ph, b.amp, b.fold, .22, b.nod, b.turn, 0, 0, b.s, b.hue); } } return n;
  }
  // ---- the end ----
  /** he let go of the rope: whoever is still ashore is nobody's but hers again */
  free(T) {
    const s = this.s; T.rope?.hide(); T.rope?.group.removeFromParent(); if (T.k === 'horse') this.grief.back(T.L.map(q => q.A)); for (const { A, st } of T.L) { if (A.neck) { A.home = A.pos.clone(); A.spot = null; this.c.reherd(A); continue; } if (T.k === 'hen') { if (T.u > .3) continue; const x = A.p.x, z = A.p.z; A.p.set(x, height(x, z), z); A.home = { x, z }; A.act = 0; A.at = 1; A.low = 0; s.hens.L.push(A); continue; } if (st === 'boat' || st === 'hop') { this.bin(A); continue; } A.hand = null; A.fresh = true; A.y = A.vy = 0; if (T.k === 'goat') { this.sold = this.sold.filter(i => i !== A.id); A.friend = true; A.home.set(A.pos.x, 0, A.pos.z); this.c.animals().goats.push(A); } else { s.plains.lost = s.plains.lost.filter(q => q[0] !== A.id); s.plains.oxen.push(A); s.plains.keep(A, 1); } }
  }
  bin(A) { this.still.delete(A); if (A.neck) { A.root.removeFromParent(); A.reins?.removeFromParent(); A.sk?.dispose(); return; } if (!A.mesh) return; A.root.removeFromParent(); A.mesh.skeleton.dispose(); A.mat.dispose(); }
  /** the sail is gone, and so are they */
  clear(one) { for (const T of one ? [one] : this.L) { T.rope?.hide(); T.rope?.group.removeFromParent(); for (const q of T.L) this.bin(q.A); } this.L = one ? this.L.filter(T => T !== one) : []; if (!this.L.length) this.still.clear(); }
  data() { const h = this.grief.data(); return { ...(this.sold.length ? { g: this.sold.slice(-80) } : {}), ...(h ? { h } : {}) }; }
  load(d) { this.sold = Array.isArray(d?.g) ? d.g.filter(Number.isFinite) : []; this.grief.load(d?.h); }
}
