// The small buildings round the house: where they go up, what they cost, what is saved of them. The chest, and the trough with the hay rack,
// have files of their own; here is only what they share.
import { height } from './island.js';
import { wipe } from './landpack.js';
import { Chest } from './chest.js';
import { Feeders } from './trough.js';
import { Kennel } from './kennel.js';
import { Shed } from './shed.js';
import { Aviary } from './aviary.js';
import { Bowls } from './bowls.js';
import { Well } from './well.js';
const { sin, cos, min, max, hypot } = Math, P = d => `<path d="${d}"/>`;
const FROM = { wood: 'chop down a tree', boards: 'split wood', fronds: 'cut them off a palm', stone: 'pick them up, or break a rock', coconut: 'shake a palm' };
/** after: the older thing it stands behind on the Make page. back: what is left of it after it is taken down. bare: no plants within this many metres */
export const YARD = [
  { id: 'chest', name: 'Chest', need: { boards: 6 }, g: 'Camp', note: 'Near it, I build and cook from it', after: 'bench', back: { boards: 4 }, most: 4, bare: .75, log: 'a chest', no: 'Four chests. I would only forget what is where.' },
  { id: 'trough', name: 'Water trough', need: { boards: 5, wood: 2 }, g: 'Ranch', note: 'Rain fills it, my bucket, or a well with a wheel', after: 'rail', back: { boards: 3, wood: 1 }, most: 12, bare: 1.3, slope: .30, long: 1.2, log: 'a water trough', steep: 'Too steep. The water would sit in one end.', no: 'Twelve troughs. That’s a canal.' },
  { id: 'hayrack', name: 'Hay rack', need: { wood: 5 }, g: 'Ranch', note: 'Grass for four, off the ground', after: 'trough', back: { wood: 3 }, most: 12, bare: 1.3, slope: .40, long: 1.1, log: 'a hay rack', steep: 'Too steep for something on four legs.', no: 'Twelve racks. They can share.' },
  { id: 'doghouse', name: 'Dog house', need: { boards: 6, fronds: 3 }, g: 'Ranch', note: 'A name over the door, and a guard inside', after: 'coop', back: { boards: 4 }, most: 4, bare: 1.0, mow: [.2, .3], slope: .30, long: .60, deep: .65, log: 'a dog house', steep: 'Too steep. He would roll out of bed.', no: 'Four dog houses. That’s a village.' },
  { id: 'goatshed', name: 'Goat shed', need: { boards: 10, wood: 4, fronds: 6 }, g: 'Ranch', note: 'Dry at night and in the rain, with a gate', after: 'doghouse', back: { boards: 7, wood: 2 }, most: 3, bare: 2.2, mow: [1.4, .8], slope: .45, long: 1.75, deep: 1.15, log: 'a goat shed', steep: 'Too steep, even for goats.', no: 'Three goat sheds. Enough opinions under one roof.' },
  { id: 'parrothome', name: 'Parrot home', need: { wood: 5, boards: 2, fronds: 4 }, g: 'Ranch', note: 'Perches, swings and a bowl for days, for five', after: 'goatshed', back: { wood: 3, boards: 1 }, most: 1, bare: 1.0, mow: [.5, .5], slope: .45, long: .70, deep: .70, log: 'a parrot home', steep: 'Too steep. Everything would roll out of the bowl.', no: 'One is enough. They are loud enough in one place.' },
  { id: 'well', name: 'Well', need: { stone: 12, wood: 4, boards: 3 }, g: 'Ranch', note: 'Fills my bucket. A wind wheel on top fills the rest', after: 'hayrack', back: { stone: 8, wood: 2, boards: 1 }, most: 3, bare: 1.5, mow: [1.0, 1.0], slope: .55, long: 1.0, deep: 1.1, log: 'a well', steep: 'Too steep. The ring would slide off its own hole.', no: 'Three wells. The island has only so much underneath.' },
  { id: 'bowls', name: 'Coconut bowls', need: { coconut: 1, boards: 1 }, g: 'Ranch', note: 'Supper and water for dogs and cats, for days', after: 'doghouse', back: { boards: 1 }, most: 8, bare: .4, slope: .20, long: .3, log: 'two bowls out of one coconut', steep: 'Too steep. Supper would roll away.', no: 'Eight pairs of bowls. Who is going to wash them?' },
  { id: 'henfeeder', name: 'Corn box', need: { boards: 5, wood: 2 }, g: 'Ranch', note: 'Corn for days. Hens with enough of it lay more', after: 'coop', back: { boards: 3, wood: 1 }, most: 4, bare: .8, mow: [.5, .3], slope: .28, long: .5, log: 'a corn box', steep: 'Too steep. The corn would all end up in one corner.', no: 'Four boxes. They have only one beak each.' },
].map(r => ({ ...r, build: 1, yard: 1 }));
const BY = Object.fromEntries(YARD.map(r => [r.id, r]));
export const YARD_ICONS = {
  chest: P('M3.500 11h17v9h-17zM3.500 11c0-6 1.500-7 3-7h11c1.500 0 3 1 3 7M10 9.500h4v4h-4zM7 4v5.500M17 4v5.500'),
  trough: P('M2.500 8h19l-2 8h-15zM6 16l-1.500 5M18 16l1.500 5M5 11.500c1.500-1.200 3-1.200 4.500 0s3 1.200 4.500 0 3-1.200 4.500 0'),
  doghouse: P('M4 20.500v-9L12 4l8 7.500v9zM2.500 13 12 4l9.500 9M9 20.500v-5c0-4 6-4 6 0v5M9 10h6'),
  goatshed: P('M2 11.500 12 5l10 6.500M4 10.500v9.500M20 10.500v9.500M4 15.500h5M15 15.500h5M9 13v7M15 13v7M9 16h6M9 18.500h6'),
  parrothome: P('M12 6v15.500M9 21.500h6M3 7.500 12 2.500l9 5M5 13h14M15.500 17.500H12M8 7v3.500M16 7v3.500M6.500 10.500h3M14.500 10.500h3'),
  well: P('M5 13.500h14v7H5zM5 17h14M9.500 13.500V17M14.500 13.500V17M12 17v3.500M7 13.500V6M17 13.500V6M3.500 7.500 12 2.500l8.500 5M7 9h10M12 9v2.500M10.500 11.500h3'),
  bowls: P('M2.500 12h9c0 7-9 7-9 0zM12.500 12h9c0 7-9 7-9 0zM4 12c.500-2.500 2.500-1.500 3-2.500 1 1 2.500 0 3 2.500M14.500 14c1-.8 2-.8 2.500 0s1.500.8 2.500 0M17 4.500c1.500 2 2 2.800 2 3.600a2 2 0 0 1-4 0c0-.8.500-1.600 2-3.600z'),
  henfeeder: P('M4 7.500 12 4l8 3.500M6 8l2.500 9h7L18 8M2.500 17h19v3h-19zM9.500 11v.1M12 10v.1M14.500 11v.1M11 13.500v.1M13.500 14v.1'),
  hayrack: P('M4 7l6.500 9L7 21M20 7l-6.500 9L17 21M10.500 16h3M6 7c1-3 3-1.500 3.500-3 1 1 2-1 3 .3 1.500-1 2 .7 3 .2.500 1.500 2 .5 2.500 2.500M7.500 12h9'),
};
/** puts them among the recipes, each behind its older relative */
export function arrange(L) { for (const r of YARD) L.splice(L.findIndex(q => q.id === r.after) + 1 || L.length, 0, r); }
/** where a point of a building lies on the island, and the way back */
export const at = (b, x, z, o = {}) => { const c = cos(b.yaw), s = sin(b.yaw); o.x = b.x + x * c + z * s; o.z = b.z - x * s + z * c; return o; };
export const to = (b, p, o = {}) => { const c = cos(b.yaw), s = sin(b.yaw), X = p.x - b.x, Z = p.z - b.z; o.x = X * c - Z * s; o.z = X * s + Z * c; return o; };
export class Yards {
  constructor(s) { this.s = s; this.c = s.c; this.chest = s.chest = new Chest(this); this.feed = new Feeders(this); this.kennel = new Kennel(this); this.shed = new Shed(this); this.aviary = new Aviary(this); this.bowls = new Bowls(this); this.well = new Well(this); this.own = { well: this.well, bowls: this.bowls, henfeeder: this.bowls, chest: this.chest, trough: this.feed, hayrack: this.feed, doghouse: this.kennel, goatshed: this.shed, parrothome: this.aviary }; this.tk = 0; this.said = -1e9; this.day = 0; this.rain = 0; }
  recipe(id) { return BY[id]; }
  /** all of one kind that stand */
  of(id) { return this.s.builds.filter(b => b.id === id && b.yd); }
  // ---- putting one up ----
  /** why it cannot stand here; beside what plan.js looks at anyway */
  why(id, x, z, yaw) { const r = BY[id], no = this.own[id]?.why?.(x, z); if (no) return no; if (!r?.slope) return ''; const b = { x, z, yaw }; let lo = 1e9, hi = -1e9; for (const e of [-1, 0, 1]) for (const f of r.deep ? [-r.deep, r.deep] : [-.4, .4]) { const p = at(b, e * r.long, f), h = height(p.x, p.z); lo = min(lo, h); hi = max(hi, h); } return hi - lo > r.slope ? r.steep : ''; }
  craft(r, p) {
    const s = this.s, c = this.c; if (c.mode() !== 'walk') return c.toast('I have to dismount to build.'); if (this.of(r.id).length >= r.most) return c.toast(r.no, 2800);
    const k = Object.keys(r.need).find(k => s.got(k) < r.need[k]); if (k) return c.toast(`I need ${r.need[k] - s.got(k)} more ${s.ICONS[k][0].toLowerCase()}: ${FROM[k]}.`); if (!p) return s.plan.start(r);
    s.pay(r.need); s.busy = .8; const b = s.place(r.id, p.x, p.z, p.yaw, 0); s.finish(r.id); s.log('built', r.log); s.toggle(false); c.sound.chop(); c.sound.thud(); c.fx.burst(p.x, height(p.x, p.z) + .2, p.z, 12, true); const say = this.own[r.id].up(b); s.dirty = true; s.save(); c.toast(say, 3600);
  }
  /** called by Survival.place: true if it is one of these */
  build(b, G, pale) {
    const r = BY[b.id]; if (!r) return false; b.yd = 1; const y = height(b.x, b.z), g = (x, z) => { const p = at(b, x, z); return height(p.x, p.z) - y; }; this.own[b.id].build(b, G, g, pale); if (!pale) wipe(b.bare = (X, Z, q) => hypot(X - b.x, Z - b.z) < r.bare + q * .5); if (r.mow && !pale) for (let i = -2; i < 3; i++) for (const f of [-1, 0, 1]) { const p = at(b, i / 2 * r.mow[0], f * r.mow[1]); this.c.mow?.(p.x, p.z); } return true;
  }
  solid(b, x, z, r) { const o = at(b, x, z); o.r = r; o.yard = b; this.c.solids.push(o); return o; }
  // ---- what can be done here ----
  actions(near, R) {
    const s = this.s; this.well.ruins(near, R); if (this.well.old && hypot(this.well.old.x - R.x, this.well.old.z - R.z) < 5) this.well.actions(this.well.old, near); for (const b of s.builds) {
      if (!b.yd || Math.abs(b.x - R.x) > 5 || Math.abs(b.z - R.z) > 5) continue; this.own[b.id].actions(b, near, R); if (s.tool !== 'axe') continue; const L = `Take the ${BY[b.id].name.toLowerCase()} down`; near(b.x, b.z, 2.2, L, () => this.down(b)); const e = s.lastNear?.(); if (e?.label === L) e.d += 1.2;
    }
  }
  down(b) { const s = this.s, c = this.c; s.busy = .7; this.own[b.id].gone?.(b); s.camp.remove(b); for (const [k, n] of Object.entries(BY[b.id].back)) s.add(k, n); c.sound.chop(); c.sound.thud(); s.dirty = true; s.save(); }
  // ---- every frame ----
  update(dt) {
    const s = this.s, n = s.diary?.page.n; if (!s.rest) this.rain = this.c.weather.rain; if (this.day && n > this.day) { this.feed.night(this.rain); this.kennel.night(); this.shed.night(); this.aviary.night(); this.bowls.night(); this.well.night(); } this.day = n;
    this.chest.update(dt); this.feed.update(dt); this.kennel.update(dt); this.shed.update(dt); this.aviary.update(dt); this.bowls.update(dt); this.well.update(dt); if ((this.tk -= dt) > 0) return; this.tk = 1.1; const m = this.c.me(); for (const b of s.builds) if (b.yd) b.G.visible = hypot(b.x - m.x, b.z - m.z) < 240; this.idea(m);
  }
  /** one thought about what is missing here, long apart, and only when nothing else is going on */
  idea(m) {
    const s = this.s, c = this.c, T = c.time(); if (T < this.said || !c.playing() || s.rest || s.panel || s.open || s.busy > 0 || s.ranch.mode || c.mode() !== 'walk' || s.diary.page.n < 2 || s.dogs.raid || s.pirates?.raid || s.combat?.inCombat?.()) return;
    for (const k of [this.feed, this.bowls, this.well, this.kennel, this.shed, this.aviary, this.chest]) { const q = k.idea(m); if (!q || s.flags['yard_' + q[0]]) continue; s.flag('yard_' + q[0]); this.said = T + 240; c.toast(q[1], 4400); return; }
  }
  /** somewhere she lives: her camp or her ranch is near */
  home(p, r = 30) { const { camp, ranch } = this.s.camp.places(); return [camp, ranch].some(h => h && hypot(h.x - p.x, h.z - p.z) < r); }
  // ---- save ----
  data() { this.chest.sweep(); const L = []; for (const b of this.s.builds) if (b.yd) L.push([b.id, this.own[b.id].data(b)]); return L; }
  /** the buildings themselves are in `builds`; the first chest there belongs to the first one here, and so on */
  load(d) { const L = {}; for (const b of this.s.builds) if (b.yd) (L[b.id] ??= []).push(b); for (const q of Array.isArray(d) ? d : []) { const [id, v] = Array.isArray(q) ? q : [], b = L[id]?.shift(); if (b) this.own[id].load(b, v); else if (id === 'chest') this.chest.spill(v); } }
}
