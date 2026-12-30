// What comes out of the pot when only leaves and blossoms went in: a cup of something. Each has its own recipe, found by trying;
// what she has brewed once she remembers. A cup heals, or lends her something for a few minutes, like good clothes do.
import { bodyOf } from './body.js';
const $ = id => document.getElementById(id), { min, max, floor } = Math, svg = d => `<svg viewBox="0 0 24 24">${d}</svg>`;
const FLASK = q => `<path d="M9 2.500h6M10 2.500V8L5.300 16.500c-1.300 2.600.2 5 2.700 5h8c2.500 0 4-2.400 2.700-5L14 8V2.500"/>${q}`, D = d => `<path d="${d}"/>`;
/** t: how long it lasts. k: what it lends, in the words of the wardrobe. for: what the bag says. say: the first cup */
export const POTIONS = {
  po_heal: { name: 'Eucalyptus draught', col: '#8fb8a4', of: ['euca+mallow', 'aloe+euca'], icon: FLASK(D('M12 12.500v5M9.500 15h5')), hp: .65, for: 'Closes wounds, and it’s quicker than a bandage. In the saddle too.', say: 'It tastes of ointment. And it works like one.' },
  herbaltea: { name: 'Wildflower tonic', col: '#e8b8c4', of: ['flower+lily'], hp: .40, stam: 1, buff: ['steady', 180], for: 'Lily and petals. Mends a little, brings my breath back, and my hands stop shaking.', say: 'Warm petals. My hands are my own again.' },
  po_run: { name: 'Runner’s draught', col: '#d98a4a', of: ['agave+bugloss'], icon: FLASK(D('M9 18.500l3-5 .5 2.500h3')), stam: 1, t: 150, k: { foot: .10 }, for: 'I run faster, and my breath lasts twice as long.', say: 'My feet have left already. I’m catching up.' },
  po_bark: { name: 'Golden bitters', col: '#d9a13a', of: ['garlic+turmeric'], icon: FLASK(D('M12 12l3.500 1.300v2c0 1.800-1.500 3-3.500 3.700-2-.7-3.500-1.900-3.500-3.700v-2z')), t: 150, k: { def: .20 }, for: 'Blows hurt less for a while.', say: 'So bitter that nothing else can hurt.' },
  po_ember: { name: 'Ember draught', col: '#d8502a', of: ['bugloss+firebush'], icon: FLASK(D('M12 11.500c2.500 2.500 3 4 3 5a3 3 0 0 1-6 0c0-1.500 1-2 1.500-3 .7.600 1 .8 1.500-2z')), t: 120, k: { hit: .18 }, for: 'My blows land harder for a while.', say: 'It burns all the way down, and stays lit.' },
  po_night: { name: 'Night cup', col: '#4f6f8a', of: ['jasmine+mushroom'], icon: FLASK(D('M14.500 17.500a3.500 3.500 0 1 1-2.300-5 2.800 2.800 0 0 0 2.300 5z')), t: 180, k: { sneak: .26 }, for: 'I hardly make a sound. Good behind pirates and near shy animals.', say: 'Even my own steps have stopped following me.' },
  po_calm: { name: 'Quiet tea', col: '#c9c98a', of: ['jasmine+sage'], icon: FLASK(D('M9 14.500c1-1 2-1 3 0s2 1 3 0M9 18c1-1 2-1 3 0s2 1 3 0')), t: 240, k: { shy: .24, rope: .14, seat: .14, trust: .12 }, for: 'For horses. Wild ones let me nearer, rope and saddle go easier, and trust grows. People don’t notice a thing.', say: 'My heart has slowed to a walk. Horses will hear that.' },
  po_rose: { name: 'Rosewater', col: '#e59ab0', of: ['jasmine+rose'], icon: FLASK(D('M12 19.500c-2.500-.8-3.300-2.800-2.300-4.500.6.600 1.400.8 2.300.8s1.700-.2 2.300-.8c1 1.700.2 3.700-2.300 4.500zM10.500 14c0-1.200.6-1.900 1.500-2.300.9.4 1.500 1.100 1.500 2.300')), t: 180, k: { charm: .14 }, for: 'For people, not for horses. I smell as if I had somewhere to be, and they listen longer.', say: 'Half of it down, half of it behind my ears. Good evening, everybody.' },
  po_dive: { name: 'Diver’s cup', col: '#4aa0a8', of: ['fern+lily'], icon: FLASK('<circle cx="11" cy="17.500" r="1.300"/><circle cx="13.500" cy="13.500" r="1"/>'), t: 240, k: { swim: .30 }, for: 'One breath lasts longer under water, and I swim faster.', say: 'Green, cold, and suddenly there’s more room in my chest.' },
  po_horse: { name: 'Horse cordial', col: '#a8b070', of: ['carrot+euca', 'apple+euca'], icon: FLASK(D('M9.500 13.500v2.500a2.500 2.500 0 0 0 5 0v-2.500')), t: 240, horse: 1, k: { pace: .30, leap: .08 }, for: 'For a horse. Stiff and sore legs ease, and it gallops with a longer breath.' },
  po_tea: { name: 'Herb tea', col: '#b9a860', of: [], icon: D('M5 10h11v5a5 5 0 0 1-11 0zM16 11h2.500a2 2 0 0 1 0 4H16M4 20h13M9 6.500c-.8-1.200.8-1.800 0-3M12.500 6.500c-.8-1.200.8-1.800 0-3'), hp: .15, stam: .4, for: 'Warm, and a little bit of help with everything.', say: 'Not medicine. But warm.' },
};
const LEAF = new Set(['flower', 'rose', 'daisy', 'bluebell', 'lily', 'bugloss', 'fennel', 'turmeric', 'jasmine', 'mallow', 'firebush', 'sage', 'euca', 'aloe']), OF = {};
for (const id in POTIONS) for (const q of POTIONS[id].of) OF[q] = id;
export const POTION = { items: Object.fromEntries(Object.entries(POTIONS).filter(([, p]) => p.icon).map(([k, p]) => [k, [p.name, p.icon]])), notes: Object.fromEntries(Object.entries(POTIONS).map(([k, p]) => [k, p.for])) };
/** what these things make in the pot, if it is a drink: { id, n }. Two of them make a cup; coconut stretches it by one more */
export function brewOf(ing) { const kinds = [...new Set(ing)].sort(), nut = kinds.includes('coconut') && kinds.length > 2, id = OF[(nut ? kinds.filter(k => k !== 'coconut') : kinds).join('+')] || (kinds.length && kinds.every(k => LEAF.has(k)) ? 'po_tea' : null); return id && { id, n: max(1, floor(ing.filter(k => k !== 'coconut').length / 2)) + (nut ? 1 : 0) }; }
export class Potions {
  constructor(s) { this.s = s; this.c = s.c; this.on = {}; this.horse = null; const b = this.el = document.createElement('div'), st = document.createElement('style'); b.id = 'brew'; b.hidden = true; st.textContent = '#brew{display:flex;flex-wrap:wrap;gap:4px;max-width:170px;margin-left:max(0px,calc(var(--l) - var(--el)))}#brew[hidden]{display:none}#brew span{display:flex;align-items:center;gap:6px;background:var(--card);box-shadow:var(--lift);border-radius:14px;padding:3px 11px 4px 8px;font:600 14px/1.3 var(--serif);font-variant-numeric:tabular-nums;white-space:nowrap}#brew svg{width:18px;height:18px}'; document.head.append(st); $('buff').after(b); }
  /** what the cups she has had add to one of her qualities */
  k(does) { let v = 0; for (const id in this.on) { const p = POTIONS[id]; if (p.horse && (this.c.mode() !== 'ride' || this.c.horse()?.id !== this.horse)) continue; v += p.k[does] || 0; } return v; }
  has(id) { return this.on[id] > 0; }
  knows(id) { return !!this.s.flags['brew_' + id]; }
  /** recipes she remembers and has the things for: [id, what goes in] */
  ready() { const I = this.s.items; return Object.keys(POTIONS).filter(id => this.knows(id)).map(id => [id, POTIONS[id].of.map(q => q.split('+')).find(L => L.every(k => I[k] > 0))]).filter(q => q[1]); }
  /** out of the pot */
  made(d) { const s = this.s; s.add(d.potion, d.n); s.flag('brew_' + d.potion); s.log('brew', d.name); s.dirty = true; s.save(); }
  /** the horse a cordial would go to: under her, or beside her */
  patient() { const c = this.c, me = c.me(); if (c.mode() === 'ride') return c.horse(); return c.herd().filter(H => H.tame && !H.ridden && H.pos.distanceTo(me) < 3.6).sort((a, b) => a.pos.distanceTo(me) - b.pos.distanceTo(me))[0] || null; }
  drink(id) {
    const s = this.s, c = this.c, p = POTIONS[id], V = s.vitals; if (!p || !(s.items[id] > 0)) return false; if (p.horse) return this.give(id, p); s.items[id]--; s.sting = 0;
    if (p.hp) V.hp = min(1, V.hp + p.hp); if (p.stam) { V.stam = min(V.maxStam(), V.stam + p.stam); V.exhausted = false; } if (p.buff) s.buff = { e: p.buff[0], t: p.buff[1] }; if (p.t) this.on[id] = p.t; s.food = min(1, s.food + .03);
    s.hands.eat(p.col); c.sound.burst(700, .20, .10, 'bandpass', 1.4, 420); if (!s.flags['drank_' + id]) { s.flag('drank_' + id); c.toast(p.say, 3400); } s.dirty = true; return true;
  }
  give(id, p) {
    const s = this.s, H = this.patient(); if (!H) return this.c.note('That one is for a horse. Beside it, or from the saddle.', 3000), false; if (H.speed > 2.6) return this.c.note('Not at this pace.', 1800), false;
    const b = bodyOf(H), a = s.healer.ails.of(H); s.touchHorse?.(H); s.items[id]--; b.s = 0; b.hot = max(0, b.hot - .4); H.wind = 1; if (a.l) { a.k = min(a.k, .3); s.healer.ails.look(H, a); } this.on[id] = p.t; this.horse = H.id; s.bond.add(H, 3, 'salve', 100); s.nature.kind(H, .4); s.hearts(H); this.c.sound.munch(); s.dirty = true;
    if (!s.flags['drank_' + id]) { s.flag('drank_' + id); this.c.toast(`${H.name} licks the cup, my fingers and my sleeve.`, 3400); } return true;
  }
  /** a line for each cup that still works, below the meters */
  update(dt) { let w = ''; for (const id in this.on) { if ((this.on[id] -= dt) <= 0) { delete this.on[id]; continue; } const t = this.on[id]; w += `<span>${svg(POTIONS[id].icon)}${floor(t / 60)}:${String(floor(t % 60)).padStart(2, '0')}</span>`; } if (w !== this.w) { this.w = w; this.el.innerHTML = w; this.el.hidden = !w; } }
  data() { return { on: Object.fromEntries(Object.entries(this.on).map(([k, t]) => [k, Math.round(t)])), h: this.horse }; }
  load(d) { if (!d || typeof d !== 'object') return; for (const k in d.on || {}) if (POTIONS[k]?.t && +d.on[k] > 0) this.on[k] = min(POTIONS[k].t, +d.on[k]); this.horse = d.h ?? null; }
}
