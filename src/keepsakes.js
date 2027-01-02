// What five of the landmarks leave her with, each out of its own story: a stone, paints, a comb, a bead and four shoes. What they do is asked for here.
import { level } from './bond.js';
const { hypot, sin, cos, max, min, random } = Math, P = d => `<path d="${d}"/>`;
/** landmark: what it gives */
export const LEFT = { stones: 'spiralstone', cave: 'ochre', bones: 'bonecomb', arch: 'redbead', temple: 'seashoes' };
const ALL = {
  spiralstone: ['Spiral stone', P('M12 3c5 0 8.500 3.500 8.500 9s-3.500 9-8.500 9-8.500-4-8.500-9S7 3 12 3zM12 12c0-1.500 2.500-1 2.500 1s-3.500 3-5 .5 .5-6 4-5.500 5 4 3.500 7'), 'It lay on the flat stone, and it is warm. Once a day, if I hold it, everybody stops being angry.'],
  ochre: ['Shell of paints', P('M4 13h16c0 4-3 7-8 7s-8-3-8-7zM7 13c0-3 2-4 5-4s5 1 5 4M15 9l4-6') + '<circle cx="10" cy="15.500" r=".8"/>', 'A big shell with six hollows, and fat to stir the colours in. My horses can wear what the ones on the wall wear, if they like: their own page, Mane.'],
  bonecomb: ['Whalebone comb', P('M4 5c5-2 11-2 16 0v6H4zM5.500 11v8M8.700 11v9M12 11v9M15.300 11v9M18.500 11v8'), 'It goes through a mane like water. When I brush a horse, it trusts me sooner.'],
  redbead: ['Red stone bead', P('M12 2v5M12 17v5') + '<circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.500"/>', 'A piece of the red rock with a hole in it. Plaited into a mane, it makes a horse brave: its own page, Mane flowers.'],
  pocketwatch: ['Pocket watch', '<circle cx="12" cy="14" r="7.500"/>' + P('M12 6.500V3.500M10 3.500h4M12 10v4l2.500 1.500'), 'It ticks. I had forgotten that time does that.'],
  musicbox: ['Her music box', P('M4 11h16v8H4zM4 11l2-6h12l2 6M8 15h.01M11 15h.01M14 15h.01M17 15h.01') + '<circle cx="12" cy="8" r="1"/>', 'She traded it for linen, and then she hummed the tune for the rest of her life. The horses know it.'],
  ledgerpage: ['A page of the ledger', P('M6 3h9l3 3v15H6zM15 3v3h3M9 10h6M9 13h6M9 16h4'), '“Came in by the light that was not lit. She was on the beach with a white mare, and the mare had no rope on. Linen, six yards. She asked what news. I said none. She said good.”'],
  seashoes: ['Shoes of sea silver', P('M6 20c-2.500-3-3-7-2.500-10C4.300 5.500 8 3 12 3s7.700 2.500 8.500 7c.5 3 0 7-2.500 10l-3-1.500c1.800-2.500 2.300-5 2-7.500-.4-3-2.500-4.500-5-4.500S7.400 8 7 11c-.3 2.500.2 5 2 7.500zM5.800 11h.01M7.500 7.300h.01M16.500 7.300h.01M18.200 11h.01'), 'Four of them, and they weigh nothing. At a gallop the sea holds whoever wears them: a horse’s own page, Treasures.'],
};
export const KEPT = { items: Object.fromEntries(Object.entries(ALL).map(([k, q]) => [k, q.slice(0, 2)])), notes: Object.fromEntries(Object.entries(ALL).map(([k, q]) => [k, q[2]])) };
/** signs on a horse, as on the wall: the coat's shader counts from 1 */
export const SIGNS = [['None', 'Washed off.'], ['Hand', 'My own, on both shoulders.'], ['Sun', 'A ring with rays. Somebody here liked mornings.'], ['Three lines', 'One for each thing it is not afraid of.']];
/** what the signs are painted with: name, as light in the coat's shader, for the page, what it takes */
export const PAINTS = [['Red', [.30, .050, .026], '#9c2f22', { rose: 2 }], ['White', [.74, .71, .64], '#e6dfcf', { ash: 1 }], ['Black', [.016, .014, .013], '#2a2522', { coal: 1 }], ['Yellow', [.62, .36, .035], '#d9a52e', { sunflower: 1 }], ['Blue', [.045, .105, .30], '#3b5f9e', { blueberry: 3 }], ['Glowing', [.10, .80, .70], '#58dcc6', { mushroom: 2 }]];
export const showSign = H => { const [r, g, b] = PAINTS[H.signC || 0][1]; H.uSign.value.set(r, g, b, H.sign ? H.sign + (H.signC === 5 ? 4 : 0) : 0); };
const HUSH = 20;
export class Keepsakes {
  constructor(s) { this.s = s; this.hushT = 0; }
  get c() { return this.s.c; } get day() { return this.s.diary?.page?.n || 1; }
  has(id) { return this.s.items[id] > 0; }
  /** how much more a brushing is worth */
  get comb() { return this.has('bonecomb') ? 1.5 : 1; }
  /** for a while nobody is looking for her */
  get hush() { return this.hushT > 0; }
  /** a place has been solved. quiet: in a save that did so before there was anything to take */
  give(mark, quiet) { const s = this.s, id = LEFT[mark], k = 'left_' + mark; if (!id || s.done[k]) return; s.done[k] = 1; s.dirty = true; if (quiet) { s.items[id] = 1; return; } s.add(id, 1); this.c.sound.tada(false); s.card(`<svg viewBox="0 0 24 24" width="62" style="fill:none;stroke:#3a5a52;stroke-width:1.500;stroke-linecap:round;stroke-linejoin:round">${ALL[id][1]}</svg>`, ALL[id][0], ALL[id][2], 'Found', 6400); s.save(); }
  /** what can be done with it out of the bag */
  acts(id) {
    const s = this.s, go = f => () => { s.toggle(false); f(); };
    if (id === 'spiralstone') return [[s.done.hush === this.day ? 'Tomorrow again' : 'Hold it', s.done.hush === this.day ? null : go(() => this.calm())]];
    if (id === 'pocketwatch') return [['Look at it', go(() => this.c.toast(`${this.clock()}. ${this.c.weather.tod > .25 && this.c.weather.tod < .75 ? 'Dark by six' : 'Light by six'}.`, 3000))]];
    if (id === 'musicbox') return [['Open it', go(() => this.play())]]; return [];
  }
  /** six in the morning is sunrise, and a day has twenty-four of them */
  clock() { const m = Math.floor(this.c.weather.tod * 1440 / 5) * 5; return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; }
  /** her tune. Whoever is hers comes to listen, whoever is wild stands still for it */
  play() {
    const s = this.s, c = this.c, me = c.me(), t = c.time(); if (this.tuneT > t) return; this.tuneT = t + 16; const N = [784, 659, 587, 659, 784, 988, 880, 784, 659, 587, 523, 587, 659, 784, 659, 523]; N.forEach((f, i) => setTimeout(() => { c.sound.tone?.(f, f * .999, 1.5, .045, 'sine'); c.sound.tone?.(f * 2, f * 2, .7, .014, 'triangle'); if (i % 4 === 0) c.sound.tone?.(f / 2, f / 2, 1.8, .022, 'sine'); }, i * 560)); let n = 0;
    for (const H of c.herd()) { const d = hypot(H.pos.x - me.x, H.pos.z - me.z); if (d > 70 || H.ridden) continue; if (H.wild) { if (d < 32) { H.scare = H.nerve = 0; H.calmed = max(H.calmed || 0, 14); } continue; } if (!H.tame) continue; n++; s.nature.kind(H, .2); s.bond.add(H, 2, 'tune', 400); H.motion.life.alertW = 1; if (!H.pen && !H.lead && !s.stable.of(H) && d > 6) { s.nature.end(H); H.comeT = 40; H.arrived = 0; H.to = null; H.bell = { x: me.x, z: me.z, r: 3.4 + n * .8 }; } }
    c.toast(n ? 'They know it. I don’t know how, but they know it.' : 'It is still in tune. Somebody kept it dry.', 3400);
  }
  calm() {
    const s = this.s, c = this.c, me = c.me(); s.done.hush = this.day; s.dirty = true; this.hushT = HUSH; c.sound.chime(.1); c.sound.tone(262, 262, 2.4, .05, 'sine'); c.sound.tone(393, 393, 2.8, .03, 'sine', .3);
    for (let i = 0; i < 48; i++) { const a = i * .42, r = .5 + i * .16; c.fx.emit(me.x + cos(a) * r, me.y + .3, me.z + sin(a) * r, 0, .5, 0, .025, 2.2, [.6, 2.4, 1.9], 1, -.12); }
    for (const H of c.herd()) { if (hypot(H.pos.x - me.x, H.pos.z - me.z) > 24) continue; H.scare = H.bolt = H.nerve = H.flee = 0; if (H.wild) H.calmed = max(H.calmed || 0, HUSH); else if (H.huff > 0) H.huff = 0; }
    for (const D of s.dogs.raid?.L || []) if (!D.tame && hypot(D.pos.x - me.x, D.pos.z - me.z) < 34) s.dogs.fright(D, me.x, me.z, 12, 2);
    for (const p of s.pirates?.raid?.crew || []) if (p.state === 'alive' && hypot(p.pos.x - me.x, p.pos.z - me.z) < 34) { p.alerted = false; p.sus = 0; p.windup = p.swingT = p.aimT = 0; } if (s.pirates?.raid) { s.pirates.raid.alarm = 0; s.pirates.raid.wary = 0; } s.combat?.unlock?.();
    c.toast('Everything breathes out. Even me.', 3000);
  }
  // ---- on the horse ----
  /** the one horse that has the bead. A brave one looks, and walks on */
  brave(H) { return !!H.bead && random() < .65; }
  bead(H) { const s = this.s, on = !H.bead; for (const o of this.c.herd()) if (o.bead) { o.bead = 0; o.wearBead(0); } if (on) { H.bead = 1; H.wearBead(1); this.c.toast(level(H) > 2 ? `${H.name} holds still for it.` : `${H.name} shakes its head. It holds.`, 2400); } this.c.sound.rustle(); s.dirty = true; }
  /** the one set there is */
  shoe(H) { const s = this.s, on = !H.shoes; for (const o of this.c.herd()) o.shoes = 0; H.shoes = on ? 1 : 0; this.c.sound.tone(1900, 1400, .18, .05, 'sine'); H.motion?.do?.('shake'); if (on && !s.flags.shod) { s.flag('shod'); this.c.toast(`${H.name} lifts one hoof after the other, and looks at the sea.`, 3400); } s.dirty = true; }
  /** 0 in the water, 1 on top of it: it has to come fast, and it has to stay fast */
  skim(H, dt, deep, water) {
    const was = H.skim || 0, go = H.shoes && H.ridden && !(H.swim > .5) && (deep > .12 || H.air) && H.speed > (was > .5 ? 5.6 : 7), k = H.skim = go ? min(1, was + dt * 5) : max(0, was - dt * 1.6); if (k < .02 && !go) return H.skim = 0; if (H.air || deep < .12) return k;
    const s = this.s, c = this.c; if (k > .5 && !s.flags.skimmed) { s.flag('skimmed'); c.sound.tada(false); c.toast('We are not swimming. We are not swimming at all!', 3600); } if (was > .5 && !go && !H.sank) { H.sank = 1; c.fx.burst(H.pos.x, water, H.pos.z, 26); } else if (go) H.sank = 0;
    if (go) for (let i = 0; i < 3; i++) { const u = random() < .5 ? .6 : -.6, v = (random() - .5) * .5, a = sin(H.yaw), b = cos(H.yaw); c.fx.emit(H.pos.x + a * u + b * v, water + .05, H.pos.z + b * u - a * v, -a * 1.6 + (random() - .5) * 1.6, 1.1 + random() * 1.7, -b * 1.6 + (random() - .5) * 1.6, .05, .7, [1.5, 1.9, 1.9], .8, 5); } return k;
  }
  /** n: which sign, k: which colour. Washing it off costs nothing. False: something is missing */
  sign(H, n, k = H.signC || 0) {
    const s = this.s, need = PAINTS[k][3], all = s.ward?.all; if (n && !(H.sign === n && (H.signC || 0) === k)) { if (k === 5 && !all && !(s.items.glowbrush > 0)) { this.c.note('That takes a brush that glows.', 2400); return false; } if (!all && !s.has(need)) { const q = Object.keys(need)[0]; this.c.note(`${PAINTS[k][0]} takes ${need[q]} ${(need[q] > 1 ? s.ICONS?.[q]?.[0] + 's' : s.ICONS?.[q]?.[0] || q).toLowerCase().replace(/ss$/, 's').replace(/rys$/, 'ries')}.`, 2600); return false; } if (!all) s.pay(need); }
    H.sign = n; H.signC = k; this.show(H); this.c.sound.rustle(); if (n) { H.motion?.do?.('shake'); s.nature.kind(H, .2); } s.dirty = true; return true;
  }
  show(H) { showSign(H); }
  update(dt) {
    if (this.hushT > 0) this.hushT -= dt; if ((this.ct = (this.ct || 0) - dt) < 0) { this.ct = .5; const on = this.has('pocketwatch') && this.s.opts.comp !== 0; if (on && !this.el) { const e = this.el = document.createElement('div'); e.id = 'clock'; e.style.cssText = 'position:absolute;left:50%;top:var(--ck);transform:translateX(-50%);font:700 12px/1 var(--serif);font-variant-numeric:tabular-nums;color:#fff3dc;text-shadow:0 0 3px #1e1309,0 1px 2px #1e1309;pointer-events:none'; document.getElementById('compass').after(e); } if (this.el) { this.el.hidden = !on; if (on) this.el.textContent = this.clock(); } }
  }
  /** saves from before: whoever solved a place gets what lies there now */
  old() { for (const k in LEFT) if (this.s.boons.has(k)) this.give(k, 1); }
}
