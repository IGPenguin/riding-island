// The page about a dog, a cat, a goat, an ox, a hen or a parrot: the same button as for the horses, with the animal on it that she is looking at.
import { sign, goatCoat } from './genes.js';
import { DO } from './call.js';
import { ARROW, ORDERS, obeys, sure } from './tricks.js';
const hyp = Math.hypot, P = d => `<path d="${d}"/>`, ang = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))), cap = t => t[0].toUpperCase() + t.slice(1);
export const FACE = {
  horse: P('M4 21c0-7 1-11 6-14l1-4 3 3c4 1 6 4 7 8l-3 2-4-2c-1 3-1 4 1 7M13 9h.01'),
  dog: P('M8 5.500C6.300 4.300 4 5 3.300 7.200c-.6 2 0 5 1 6.300.8 1 2 .6 2.300-.7L8 7.500M16 5.500c1.700-1.200 4-.5 4.700 1.700.6 2 0 5-1 6.300-.8 1-2 .6-2.300-.7L16 7.500M8 5.500c2.500-1.200 5.500-1.200 8 0M6.700 13c0 4 2 7 5.300 7s5.300-3 5.300-7M9.600 10.300v.01M14.400 10.300v.01M10.300 14h3.400L12 15.900zM12 15.900v1.600'),
  cat: P('M5 10.500 4.600 3.500l4.300 3c2-.6 4.200-.6 6.200 0l4.300-3L19 10.500c1 5-2.500 9-7 9s-8-4-7-9zM9.200 11.200v1.200M14.800 11.200v1.200M11 14.700h2l-1 1zM12 15.700v.9M1.800 13.200l3.200.5M2.200 16.800l3.200-.9M22.200 13.200l-3.200.5M21.800 16.800l-3.200-.9'),
  goat: P('M9.300 7.200C8.800 4.200 7 2.300 4.300 2.500 5.900 3.700 6.300 5.500 7 8M14.700 7.200c.5-3 2.300-4.900 5-4.700-1.600 1.200-2 3-2.700 5.500M9.300 7.200c1.800-.7 3.600-.7 5.400 0l1.200 4.300-1.900 6c-.6 1.400-3.400 1.400-4 0l-1.900-6zM8.100 10 3.800 11.300c1.200 1.600 3 1.900 4.700.9M15.900 10l4.300 1.300c-1.200 1.600-3 1.900-4.700.9M10.500 11v.01M13.500 11v.01M11 18.600l1 3.200 1-3.200M11.200 15.800h1.600'),
  ox: P('M7.700 7.800C5.200 7.600 3 6 2.800 2.800M16.300 7.800c2.500-.2 4.700-1.800 4.900-5M7.700 7.800c2.700-1 5.900-1 8.600 0l-.6 6.400c.7 1 1 2 .8 3.200-.4 2.400-2 3.800-4.500 3.800s-4.100-1.400-4.500-3.800c-.2-1.200.1-2.200.8-3.200zM7.600 9.700l-4.100.3c.9 1.700 2.400 2.400 4.400 2M16.400 9.700l4.100.3c-.9 1.700-2.400 2.400-4.400 2M10 11.300v.01M14 11.300v.01M10.300 17.300v.01M13.700 17.300v.01M8.300 14.600c2.400-.8 5-.8 7.400 0'),
  hen: P('M4.900 8.200C4.900 6 6.300 4.700 8 4.700S10.900 6 10.900 8c0 2 1.500 3 3.600 3 2.200 0 3.900-1.100 6-3.500.9 5.200-1.500 10-7.300 10S4.900 14 4.900 8.200zM4.900 7.800 2.700 8.900l2.300.9M6.300 5c-.3-1.500 1.200-2.200 1.700-.8.5-1.300 2-.8 1.800.8M7.800 7.700v.01M11 17.500V21M14.300 17.500V21M9.600 21H12M12.900 21h2.400M12 13.300c1.500.9 3.200.7 4.500-.3'),
};
FACE.parrot = P('M9 21c-3-4-4-9-2-13 1.500-3.500 7-4.500 9-1.500 1 1.500.5 3-.5 4 1.500 4 0 8-3.500 10.500M15.500 6.500c2.500 0 3.700 1.800 3.200 4.300-1.600-.9-2.700-1-4.200-.3M12 7.500v.01M8 13c1.500 2 3.500 2 5.500.5');
const AGE = ['newborn', 'small', 'half grown', 'grown up'], ORDER = { heel: 'Follow', guard: 'Guard' }, NANNIES = ['Heidi', 'Clover', 'Daisy', 'Pebble', 'Nutmeg', 'Dolly', 'Fern', 'Blossom', 'Maple', 'Tansy'], BILLIES = ['Billy', 'Gruff', 'Basil', 'Bramble', 'Flint', 'Sorrel', 'Alder', 'Tuft', 'Barnaby', 'Thorn'];
const s_ = D => D.tl ? Object.values(D.tl).map(v => v.toFixed(1)).join() + (D.ln?.b > 0 ? 1 + (D.ln.b > 60) + (D.ln.b > 200) : 0) : '';
export class Pals {
  constructor(s) { this.s = s; }
  get c() { return this.s.c; }
  /** all small ones of hers: see(kind, animal, where, how close) */
  each(see) {
    const s = this.s, c = this.c; for (const b of s.bird.mine || []) see('parrot', b, b.pos, 2.6); for (const D of s.dogs.mine) if (!D.ride) see('dog', D, D.pos, 2.8); for (const D of s.cats.mine) if (!D.ride) see('cat', D, D.pos, 2.4); for (const g of c.animals().goats) if (g.friend && !g.dead && !g.ride) see('goat', g, g.pos, 2.4); for (const o of s.plains.oxen) if (o.friend && !o.dead) see('ox', o, o.pos, 3.1); for (const q of s.hens.L) if (q.tame && q.k !== 4 && !q.dead && !q.ride && q !== s.hens.held) see('hen', q, q.p, 1.7);
  }
  /** the animal she stands next to and looks at; the one from before keeps the button a little longer. A parrot on her own shoulder comes last */
  near(was) {
    const c = this.c; if (c.mode() !== 'walk') return null; const me = c.me(), y = c.rider.yaw; let b = null, m = 1e9;
    this.each((k, o, p, r) => { const d = hyp(p.x - me.x, p.z - me.z), on = k === 'parrot' && d < .6; if (on && this.s.care.nigh || d > (was?.o === o ? r * 1.6 : r)) return; const e = on ? 9 : d + (d > .5 ? ang(Math.atan2(p.x - me.x, p.z - me.z) - y) * .8 : 0) - (was?.o === o ? .5 : 0); if (e < m) { m = e; b = { k, o, p, pos: p, e }; } }); return b;
  }
  /** everybody within reach of a few steps, the closest first */
  around(R = 6) { const me = this.c.me(), L = []; if (this.c.mode() === 'walk') this.each((k, o, p) => { const d = hyp(p.x - me.x, p.z - me.z); if (d < (k === 'parrot' ? 18 : R) && o.st !== 'none') L.push({ k, o, p, pos: p, e: d, d }); }); return L.sort((a, b) => a.d - b.d); }
  /** ♀ or ♂. A hen's kind says it */
  sign(P) { const D = P.o; return P.k === 'hen' ? D.k === 4 ? '' : sign({ sex: D.k === 3 ? 'm' : 'f' }) : D.sex ? sign(D) : ''; }
  name(P) { return P.k === 'ox' ? this.s.cattle.who(P.o) : P.o.name || (P.k === 'goat' ? P.o.kid ? 'Kid' : P.o.sex === 'm' ? 'Billy goat' : 'Nanny goat' : P.k === 'hen' ? P.o.k === 3 ? 'Cock' : 'Hen' : cap(P.k)); }
  /** would like something from her */
  want(P) { return (P.k === 'dog' || P.k === 'cat') && P.o.fed < .3 ? 'food' : P.k === 'goat' && !P.o.kid && !P.o.brushed ? 'brush' : P.k === 'ox' && !this.s.cattle.tame(P.o) && (!P.o.brushed || !(P.o.ate >= 2) && this.s.cattle.food()) ? 'brush' : ''; }
  /** the page is drawn again when one of these changes */
  sig(P) { const D = P.o; return `${P.k}${D.name}${Math.ceil((D.fed ?? 0) * 6)}${D.mode}${D.sulk > 0}${D.happy > 0}${D.brushed}${D.ate}${D.trust}${D.follow > 60}${!!D.job}${!!D.lead}${this.busy(P)}${!!D.trick}${P.k === 'parrot' ? D.says() + this.s.bird.treat() + (D === this.s.bird.top) : ''}${s_(D)}${D.band}`; }
  busy(P) { const s = this.s, o = P.k === 'dog' ? s.dogs.on : P.k === 'cat' ? s.cats.on : null; return !!o || s.busy > 0; }
  /** what stands on it, top to bottom */
  page(P, C) {
    const s = this.s, D = P.o, E = (...a) => C.E(...a); let seg = null; if (/dog|cat/.test(P.k)) { seg = E('div', 'seg'); for (const t of ['Care', 'Tricks']) { const b = E('button', (this.leaf || 'Care') === t ? 'on' : '', t); b.onclick = () => { this.leaf = t; this.c.sound.tick(); C.draw(); }; seg.append(b); } if (this.leaf === 'Tricks') return [seg, ...this.tricks(P, C)]; } const w = this.want(P), U = E('ul'), li = (a, b) => { if (!b) return; const e = E('li'); e.append(E('b', '', a), E('span', '', b)); U.append(e); }, [mood, tiles, orders, hint] = this[P.k](P, C, w, li);
    const out = [seg, E('p', 'say', `${P.k === 'goat' && !D.name ? D.kid ? 'The kid' : 'The goat' : this.name(P)} ${mood}.`), C.tiles([...tiles, ...orders || []]), hint ? E('p', 'hint', hint) : null, U]; return out.filter(Boolean);
  }
  /** what it can learn, and what it can do already */
  tricks(P, C) {
    const s = this.s, Q = s.tricks, D = P.o, E = (...a) => C.E(...a), T = Q.list(D), ids = Object.keys(T), cat = P.k === 'cat'; if (D.age < 2) return [E('p', 'say', 'Too small. At the moment it learns what feet are.')]; const full = Q.full(D), f = Q.bite(D), all = ids.every(k => sure(D, k)), any = ids.some(k => sure(D, k));
    return [E('p', 'say', all ? cat ? 'Knows everything. Does some of it.' : 'Knows everything I know.' : any ? 'Tap a green one, or teach another.' : 'Tap a trick to teach it.'), all ? null : E('p', 'hint' + (f && !full ? '' : ' bad'), full ? Q.say(D) : f ? `One bite per lesson (${C.name(f).toLowerCase()}). Three lessons, then a break.` : cat ? 'A lesson costs fish, or meat.' : 'A lesson costs a bite of anything.'),
      C.tiles(ids.map(k => { const knows = sure(D, k); return C.tile(ARROW[k], T[k][0], knows ? 'knows it' : Q.dots(D, k, T[k]), () => { if (!this.busy(P)) Q.pal(D, k); }, full && !knows ? 'no' : knows ? 'knows' : ''); }), 1)].filter(Boolean);
  }
  /** an ox wants to be a friend first */
  named(P) { return P.k !== 'ox' || !!P.o.name; }
  rename(P, done) {
    const s = this.s, D = P.o, was = D.name, title = was ? `A new name for ${was}?` : 'A name of its own'; if (P.k === 'ox') return s.cattle.rename(D, title, done);
    const keep = o => Object.defineProperty(o, 'name', { get: () => D.name, set: v => { D.name = v; } }), used = this.c.animals().goats.map(g => g.name), l = (D.sex === 'm' ? BILLIES : NANNIES).filter(n => !used.includes(n));
    const o = P.k === 'horse' ? D : P.k === 'dog' ? s.dogs.card(D) : P.k === 'cat' ? s.cats.card(D) : P.k === 'parrot' ? s.bird.card(D) : P.k === 'goat' ? keep({ dog: 1, sex: D.sex, look: { name: `${goatCoat(D.g).name}, ${D.kid ? 'a kid' : 'a goat'}` }, suggest: () => l[(Math.random() * l.length) | 0] || 'Goat' }) : keep({ dog: 1, sex: D.k === 3 ? 'm' : 'f', look: { name: D.k === 3 ? 'Rooster' : 'Hen' }, suggest: () => s.hens.christen(D.k) });
    s.closePanel(); s.nameHorse(o, title, done);
  }
  /** a line or two for the book of animals */
  about(P) {
    const s = this.s, D = P.o, he = cap(D.sex === 'm' ? 'he' : 'she'); if (P.k === 'parrot') return `${cap(D.says())}.`; if (P.k === 'ox') return [`${he} ${s.cattle.tame(D) ? 'is a friend' : 'puts up with me'}`, s.cattle.family(D)].filter(Boolean).join('. ') + '.';
    return [`${he}’s ${AGE[D.age]}`, cap(this.supper(D)), cap(this.folk(D, s[P.k + 's'].L) || ' ').trim()].filter(Boolean).join('. ') + '.';
  }
  /** once she is busy with one of them, the next thing waits */
  free(P, f) { return () => { if (!this.busy(P)) f(); }; }
  stroke(P, C) { const g = this.s[P.k === 'dog' ? 'dogs' : 'cats']; return C.tile(this.s.ICONPET, 'Stroke', '', this.free(P, () => g.stroke(P.o))); }
  meal(P, C, w) { const s = this.s, g = s[P.k === 'dog' ? 'dogs' : 'cats'], f = g.food(), full = P.o.fed > .9; return C.tile(C.icon(f || 'meat'), 'Feed', full ? 'is full' : f ? C.name(f).toLowerCase() : 'meat or fish', this.free(P, () => f && !full && (P.k === 'dog' ? g.feed(P.o) : g.put(f, P.o))), !f || full ? 'no' : w === 'food' ? 'want' : '', f ? s.items[f] : 0); }
  folk(D, L) { const of = id => L.find(q => q.id === id)?.name, a = of(D.dam), b = of(D.sire), k = L.filter(q => q.tame && (q.dam === D.id || q.sire === D.id)).map(q => q.name); return [a || b ? `child of ${[a, b].filter(Boolean).join(' and ')}` : '', k.length ? `parent of ${k.slice(0, 3).join(', ')}` : ''].filter(Boolean).join(', '); }
  supper(D) { return D.fed > .7 ? 'full' : D.fed > .3 ? 'could eat' : 'hungry'; }
  dog(P, C, w, li) {
    const s = this.s, D = P.o, he = D.sex === 'f' ? 'she' : 'he', go = k => { s.closePanel(); s.call.pick(k, D); }; li('Breed', s.dogs.kind(D)); li('Skill', D.age < 2 ? 'Too small to say' : s.knack?.of(D)); li('Age', cap(D.sex === 'f' ? 'she’s ' : 'he’s ') + AGE[D.age]); li('Family', cap(this.folk(D, s.dogs.L) || ' ').trim()); li('Hunger', cap(this.supper(D)));
    return [D.sulk > 0 ? 'isn’t talking to me' : D.fed < .3 ? 'looks at my bag' : D.job ? 'is working' : D.mode === 'guard' ? 'keeps watch here' : D.happy > 0 ? `is glad ${he} found me` : 'would like to know what’s next', [this.stroke(P, C), this.meal(P, C, w), s.bands?.tile(P, C)].filter(Boolean),
      D.age > 0 ? [...['guard', 'heel'].filter(k => !obeys(D, k)).map(k => C.tile(DO[k][1], ORDERS[k][0], s.tricks.dots(D, k, ORDERS[k]), () => s.tricks.pal(D, k), s.tricks.full(D) ? 'no' : '')), ...[...(D.mode === 'guard' ? ['heel'] : ['guard']).filter(k => obeys(D, k)), ...(s.knack?.calls(D) || [])].map(k => C.tile(DO[k][1], ORDER[k] || DO[k][0], '', () => go(k)))] : null];
  }
  cat(P, C, w, li) {
    const s = this.s, D = P.o, [kind, more] = s.cats.card(D).look.name.split('. '); li('Breed', kind); li('Skill', D.age < 2 ? 'Too small to say' : s.knack?.of(D, 1) || more); li('Age', cap(D.sex === 'f' ? 'she’s ' : 'he’s ') + AGE[D.age]); li('Family', cap(this.folk(D, s.cats.L) || ' ').trim()); li('Hunger', cap(this.supper(D)));
    return [D.fed < .3 ? 'says the bowl is empty' : D.nap > 0 ? 'is asleep, more or less' : D.g.k === 2 ? 'allows me to stand here' : D.love > 8 ? 'closes both eyes, slowly' : 'has seen me', [this.stroke(P, C), this.meal(P, C, w)], null, 'No orders. This is a cat. It does know tricks, when it wants to.'];
  }
  goat(P, C, w, li) {
    const s = this.s, c = this.c, g = P.o, joy = () => { s.hearts({ pos: g.pos, yaw: g.yaw, low: 1 }); c.sound.bleat(g.kid, .6); s.dirty = true; }, pen = s.ranch.pen(g.pos), gf = ['grass', 'berry', 'blueberry', 'tomato'].find(k => s.items[k] > 0); li('Lives', pen ? 'In my pen' : 'Wherever there is grass'); li('Fur', g.kid ? 'Too soft to use' : g.brushed ? 'More tomorrow' : 'Two tufts, for the brushing');
    return [g.lead ? 'is on my rope' : g.follow > 0 ? 'comes along' : 'chews and thinks', [
      C.tile(C.icon(gf || 'grass'), 'Feed', gf ? { berry: 'berries', blueberry: 'berries', tomato: 'a tomato' }[gf] || 'grass' : 'needs grass', this.free(P, () => { if (!(s.items[gf] > 0)) return; s.items[gf]--; s.busy = .5; c.sound.munch(); s.log('fedg'); g.follow = 90; joy(); }), gf ? '' : 'no', s.items[gf]),
      !g.kid && C.tile(C.icon('fur'), 'Brush', g.brushed ? 'done today' : '2 fur', this.free(P, () => { if (g.brushed) return; g.brushed = true; s.busy = .5; s.add('fur', 2); s.log('fur', 2); c.sound.rustle(); joy(); }), g.brushed ? 'no' : 'want'),
      s.items.lasso > 0 && !g.lead ? C.tile(DO.heel[1], 'Lead', 'on the rope', () => { s.closePanel(); if (s.leads.take(g)) c.sound.bleat(g.kid, .5); }) : C.tile(DO.heel[1], 'Follow', '', () => { g.follow = 90; joy(); }, g.follow > 60 ? 'no' : ''), s.bands?.tile(P, C)]];
  }
  parrot(P, C, w, li) {
    const s = this.s, B = s.bird, b = P.o, f = B.treat(), home = b.mode === 'home', go = m => () => { s.closePanel(); B.order(b, m); }; li('Colour', cap(b.colour)); li('Lives', home ? 'In the parrot home' : 'Wherever I go');
    return [b.says(), [C.tile(C.icon(f || 'banana'), 'Feed', f ? C.name(f).toLowerCase() : 'fruit or corn', this.free(P, () => f && B.feed_(b)), f ? '' : 'no', s.items[f]), C.tile(DO.heel[1], home ? 'Come with me' : 'My shoulder', !home && b === B.top ? 'sits there' : '', home || b !== B.top ? go('come') : () => { }, !home && b === B.top ? 'no' : ''), C.tile(DO.guard[1], 'Stay home', home ? 'does already' : B.home ? '' : 'needs a home', B.home && !home ? go('home') : () => { }, B.home && !home ? '' : 'no')], null, B.home || home ? '' : 'A parrot home is in my Make pages, under Ranch.'];
  }
  ox(P, C, w, li) { return this.s.cattle.page(P, C, li, f => this.free(P, f)); }
  hen(P, C, w, li) {
    const s = this.s, b = P.o, cock = b.k === 3, B = s.cats.base(); li('Lives', B && hyp(b.home.x - B.x, b.home.z - B.z) < 45 ? 'Here, with me' : 'Where I found her'.replace('her', cock ? 'him' : 'her')); li(cock ? 'Job' : 'Eggs', cock ? 'Mornings' : 'In the nest, early');
    return [cock ? 'has opinions about me' : 'tilts her head at me', [C.tile(s.ICONPET, 'Pick up', '', () => { s.closePanel(); s.hens.lift(b); }), C.tile(C.icon(s.hens.seed || 'corn'), { berry: 'Berries', blueberry: 'Berries', tomato: 'Tomato' }[s.hens.seed] || 'Corn', s.hens.seed ? 'scatter some' : 'none left', () => { if (s.hens.seed) { s.closePanel(); s.hens.scatter(); } }, s.hens.seed ? '' : 'no', s.items[s.hens.seed])]];
  }
}
