// Oxen that are hers. One that was only caught puts up with her; food, a brush and three days or so make a friend of it, and then it wants a name.
// A cow and a bull behind the same fence have a calf after some nights: the colour of one of them, the markings of one of them, and its mother's shadow.
import { height } from './island.js';
import { DO } from './call.js';
import { GEAR } from './care.js';
import { worn } from './bandana.js';
import { enough } from './genes.js';
const { min, max, hypot } = Math, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), pick = l => l[(rnd() * l.length) | 0];
/** what one meal, one brushing and one hand on the neck are worth; meals that count on one day */
export const FEED = .11, BRUSH = .09, HAND = .04, MEALS = 2, ROPED = .10, BORN = .40;
/** nights until a calf comes, nights of rest after it, nights for each step of growing up, oxen of her own at most */
export const NIGHTS = 3, PAUSE = 4, GROW = 2, MOST = 12;
const FOOD = ['grass', 'corn', 'carrot', 'banana', 'tomato'], EATS = { grass: 'grass', corn: 'corn', carrot: 'a carrot', banana: 'a banana', tomato: 'a tomato' };
const COWS = ['Clover', 'Bess', 'Juniper', 'Hazel', 'Olive', 'Bramble', 'Toffee', 'Marigold', 'Nettle', 'Plum'], BULLS = ['Duke', 'Barley', 'Moss', 'Thistle', 'Boulder', 'Rusty', 'Oak', 'Biscuit', 'Magnus', 'Button'];
export class Cattle {
  constructor(s) { this.s = s; this.news = null; }
  get c() { return this.s.c; }
  get mine() { return this.s.plains.oxen.filter(o => o.friend && !o.dead); }
  tame(o) { return (o.trust || 0) >= 1; }
  who(o) { return o.name || (o.kid ? 'The calf' : o.sex === 'm' ? 'The bull' : 'The cow'); }
  /** a little closer. Whatever fills it up makes a friend */
  add(o, n) {
    const s = this.s; if (this.tame(o)) return; o.trust = min(1, (o.trust || 0) + n); s.dirty = true; if (o.trust < .995) return; o.trust = 1; o.follow = 40; s.log('oxtame'); s.hearts({ pos: o.pos, yaw: o.yaw, low: 1 }); this.c.sound.tada(false); s.flag('oxtame');
    setTimeout(() => this.rename(o, o.sex === 'f' ? 'She is mine now. Or I am hers' : 'He is mine now. Or I am his'), 900);
  }
  rename(o, title, done) { const s = this.s, L = o.sex === 'f' ? COWS : BULLS, used = this.mine.map(q => q.name); s.closePanel(); s.nameHorse(Object.defineProperty({ dog: 1, sex: o.sex, look: { name: o.kid ? 'Calf' : o.sex === 'm' ? 'Bull' : 'Cow' }, suggest: () => pick(L.filter(n => !used.includes(n)).concat(used.length > 8 ? L : [])) || L[0] }, 'name', { get: () => o.name, set: v => { o.name = v; } }), title || `A new name for ${o.name}?`, done); }
  food() { return FOOD.filter(k => this.s.items[k] > 0)[0]; }
  feed(o) { const s = this.s, k = this.food(); if (!k) return; s.items[k]--; s.busy = .5; this.c.sound.munch(); o.lookW = 0; o.lookT = 3; const n = o.ate = (o.ate || 0) + 1; s.log('fedox'); if (this.tame(o)) o.follow = max(o.follow, 60); else if (n <= MEALS) this.add(o, FEED); s.hearts({ pos: o.pos, yaw: o.yaw, low: 1 }); s.dirty = true; }
  brush(o) { if (o.brushed) return; const s = this.s; o.brushed = 1; s.busy = .5; this.c.sound.rustle(); s.hearts({ pos: o.pos, yaw: o.yaw, low: 1 }); this.add(o, BRUSH); s.dirty = true; }
  /** called for every ox she strokes, from the page or with the big button */
  stroked(o) { if (!o.friend || o.handed) return; o.handed = 1; this.add(o, HAND); }
  // ---- its page ----
  family(o) { const L = this.mine, of = id => L.find(q => q.id === id), a = of(o.dam), b = of(o.sire), n = q => q?.name || (q ? this.who(q).toLowerCase() : ''), k = L.filter(q => q.dam === o.id || q.sire === o.id).length; return [a || b ? `child of ${[n(a), n(b)].filter(Boolean).join(' and ')}` : '', k ? `parent of ${k > 1 ? k : 'one'}` : '', o.exp > 0 ? 'expecting a calf' : ''].filter(Boolean).join(', '); }
  page(P, C, li, free) {
    const s = this.s, c = this.c, o = P.o, t = o.trust || 0, tame = t >= 1, he = o.sex === 'm' ? 'He' : 'She', pen = s.ranch.pen(o.pos), f = this.food(), full = o.ate >= MEALS + 1, cap = q => q && q[0].toUpperCase() + q.slice(1);
    li('Trust', tame ? 'Would walk into the sea after me. Slowly' : t < .25 ? 'Doesn’t run. That’s all, so far' : t < .55 ? 'Eats when I look the other way' : t < .8 ? 'Eats when I look' : 'Comes one step closer than yesterday'); li('Lives', pen ? 'In my pen' : 'Wherever there is grass'); li('Age', o.kid ? ['Newborn', 'Small, and all knees', 'Half grown'][o.age] || 'Small' : 'Grown up'); li('Family', cap(this.family(o)));
    const mood = o.lead ? 'is on my rope' : o.follow > 0 ? 'comes along' : o.exp > 0 ? 'is round, and in no hurry' : tame ? 'breathes on me. Warm' : t < .25 ? 'keeps one eye on me' : t < .7 ? 'lets me stand here' : 'has been waiting, I think';
    return [mood, [
      C.tile(s.ICONPET, 'Stroke', '', free(() => { s.closePanel(); s.pet(o); })),
      C.tile(C.icon(f || 'grass'), 'Feed', full ? 'is full' : f ? EATS[f] : 'needs grass', free(() => f && !full && this.feed(o)), !f || full ? 'no' : !tame && !(o.ate >= MEALS) ? 'want' : '', f ? s.items[f] : 0),
      C.tile(GEAR.brush[1], 'Brush', o.brushed ? 'done today' : '', free(() => this.brush(o)), o.brushed ? 'no' : tame ? '' : 'want'),
      s.items.lasso > 0 && !o.lead ? C.tile(DO.heel[1], 'Lead', 'on the rope', () => { s.closePanel(); if (s.leads.take(o)) c.sound.moo(.5, 0, 0, 1.1); }) : null,
      tame && !o.lead ? C.tile(DO.come[1], 'Follow', '', () => { s.closePanel(); o.follow = 180; c.toast(`Come on, ${o.name || 'you'}.`, 1800); }, o.follow > 60 ? 'no' : '') : null, s.bands?.tile(P, C)].filter(Boolean), null, tame ? null : `Something to eat and a brush, every day. ${he} is thinking about me.`];
  }
  // ---- while she sleeps ----
  seed(o, k) { return o.g?.[k] ?? o.id; }
  night() {
    const s = this.s, P = s.plains, L = this.mine; this.news = null; for (const o of L) { o.ate = 0; o.brushed = 0; o.handed = 0; o.follow = 0; if (o.calm_ > 0) o.calm_--; if (o.exp > 0 && --o.exp === 0) this.born(o); if (o.kid && (o.gr = (o.gr || 0) + 1) >= GROW) this.grow(o); }
    for (const m of this.mine) {
      if (m.sex !== 'f' || m.kid || m.exp > 0 || m.calm_ > 0 || enough(m, this.mine) || this.mine.length + this.mine.filter(o => o.exp > 0).length >= MOST) continue; const pen = s.ranch.pen(m.pos); if (!pen) continue;
      const f = this.mine.find(o => o.sex === 'm' && !o.kid && s.ranch.pen(o.pos) === pen && o.id !== m.sire && m.id !== o.dam); if (f) { m.exp = NIGHTS; m.by = f.id; }
    } P.kin();
  }
  born(m) {
    const s = this.s, P = s.plains, f = P.oxen.find(o => o.id === m.by) || m; m.exp = 0; m.calm_ = PAUSE; const id = max(1000, ...P.oxen.map(o => o.id)) + 1, o = P.make({ id, sex: rnd() < .5 ? 'f' : 'm', age: 0, dam: m.id, sire: f.id, g: { a: this.seed(pick([m, f]), 'a'), b: this.seed(pick([m, f]), 'b') } });
    let x = m.pos.x + .9, z = m.pos.z + .3; const pen = s.ranch.pen(m.pos); for (let i = 0; i < 12 && s.ranch.pen({ x, z }) !== pen; i++) { const a = rr(0, 6.28); x = m.pos.x + Math.cos(a) * .9; z = m.pos.z + Math.sin(a) * .9; } o.pos.set(x, height(x, z), z); o.trust = BORN; o.mum = m; P.keep(o, 1); this.news = m; s.dirty = true;
  }
  /** a step bigger. The body is made anew, because horns come and legs stop being the longest thing about it */
  grow(o) { const P = this.s.plains, n = P.make({ id: o.id, sex: o.sex, g: o.g, age: o.age + 1, dam: o.dam, sire: o.sire }); n.pos.copy(o.pos); n.yaw = o.yaw; n.spot.copy(o.spot); for (const k of ['friend', 'trust', 'name', 'exp', 'calm_', 'by', 'mum']) n[k] = o[k]; n.gr = 0; for (const h of P.H) { const i = h.k === 'ox' ? h.L.indexOf(o) : -1; if (i >= 0) h.L[i] = n; } P.gone(o, n); }
  morning() { const m = this.news; this.news = null; if (!m) return; const s = this.s, c = this.c; s.deeds.hit('calf'); setTimeout(() => c.playing() && c.toast(s.flags.calf1 ? `Another calf. ${m.name || 'Its mother'} looks as if she had done nothing.` : 'A calf, in the night. It was up before I was.', 4600), 6600); setTimeout(() => s.flag('calf1'), 9000); }
  // ---- saving ----
  /** what follows the five numbers every ox has: old saves simply end there */
  pack(o) { return [o.age, +(o.trust || 0).toFixed(3), o.name || '', o.g?.a || 0, o.g?.b || 0, o.dam || 0, o.sire || 0, o.exp || 0, o.calm_ || 0, o.gr || 0, o.by || 0, o.ate || 0, o.brushed ? 1 : 0, o.handed ? 1 : 0, o.band || 0]; }
  unpack(o, q) { [o.trust, o.name] = [q[1] ?? ROPED, q[2] || '']; o.exp = q[7] | 0; o.calm_ = q[8] | 0; o.gr = q[9] | 0; o.by = q[10] | 0; o.ate = q[11] | 0; o.brushed = q[12] | 0; o.handed = q[13] | 0; o.band = worn('ox', q[14]); }
}
