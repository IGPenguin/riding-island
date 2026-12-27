// What a horse knows better than she does: the way home in the dark, where water is, and that something is over there.
import { find, survey } from './way.js';
import { level } from './bond.js';
import { fresh, height, LAGOON, OASIS } from './island.js';
const $ = id => document.getElementById(id), hyp = Math.hypot, { sin, cos, atan2, min, max } = Math, ang = a => atan2(sin(a), cos(a)), P = d => `<path d="${d}"/>`;
const ICON = { home: P('M3.500 11.500 12 4.500l8.500 7M6 10v9h12v-9M10 19v-5h4v5'), water: P('M12 3.500c4 5 6 7.700 6 10.500a6 6 0 0 1-12 0c0-2.800 2-5.500 6-10.500zM9.200 14.500c.3 1.500 1.300 2.400 2.800 2.600') }, FAR = 110;
export class Sense {
  constructor(s) { this.s = s; this.on = null; this.t = 0; this.earT = 8; this.k = ''; this.told = new Set(); }
  get c() { return this.s.c; }
  /** the bank of the nearer pond, on the side she comes from */
  water(p) { let b = null, m = 1e9; for (const O of [LAGOON, OASIS]) { const d = hyp(p.x - O.x, p.z - O.z), dx = (p.x - O.x) / d, dz = (p.z - O.z) / d; let r = 20; while (fresh(O.x + dx * r, O.z + dz * r) < 1.6 && r < d) r += 1; if (d - r < m) { m = d - r; b = { x: O.x + dx * r, z: O.z + dz * r, d: m }; } } return b; }
  /** what the horse under her would do if nobody told it anything */
  knows() {
    const s = this.s, c = this.c; if (c.mode() !== 'ride' || c.combo() || document.body.classList.contains('racing') || s.leads.active.length) return ''; const H = c.horse(); if (!H.tame || level(H) < 1 || H.swim > .3) return ''; if (s.body.state(H, 'dry') && this.water(H.pos).d > 14) return 'water'; if (level(H) < 5) return ''; const b = s.cats.base(); return b && hyp(b.x - H.pos.x, b.z - H.pos.z) > FAR ? 'home' : '';
  }
  take() {
    const c = this.c, H = c.horse(), s = this.s; if (this.on) return this.let('I’ll take the reins again.'); const k = this.knows(); if (!k) return; const T = k === 'water' ? this.water(H.pos) : s.cats.base(), L = find(H.pos.x, H.pos.z, T.x, T.z); if (!L) return c.toast(`${H.name} doesn’t know a way from here either.`, 2600);
    this.on = { k, H, L, i: 0, t: 0, slow: 0, y: null, own: 0 }; c.sound.snort(); s.log('trust', H.name); c.toast(s.flags.trust1 ? k === 'home' ? `Home, ${H.name}.` : `You find it, ${H.name}.` : k === 'home' ? `I let the reins go. ${H.name} knows the way.` : `I let the reins go. ${H.name} can smell water.`, 3200); s.flag('trust1');
  }
  let(m) { if (!this.on) return; this.on = null; if (m) this.c.toast(m, 1800); }
  /** instead of the stick: how fast and where to, or null. Any touch of the reins ends it */
  ride(dt, H, mag, input) {
    const o = this.on; if (!o) return null; const c = this.c; if (mag > .12 || input.jumpNow || o.H !== H || c.combo() || this.s.panel === 'choice') { this.let(); return null; } o.t += dt; const L = o.L, p = H.pos, end = L[L.length - 1], left = hyp(end[0] - p.x, end[1] - p.z), stop = o.k === 'home' ? 6.5 : 2.2;
    if (left < stop) { this.let(o.k === 'home' ? c.weather.night > .5 ? 'Home. I could have slept all the way.' : `Home. ${H.name} never even hesitated.` : 'There. Water. I only sat on top.'); this.s.bond.add(H, 3, 'look', 600); H.happy = max(H.happy || 0, 60); return null; }
    let m = 1e9; for (let i = o.i; i < min(L.length, o.i + 14); i++) { const d = hyp(L[i][0] - p.x, L[i][1] - p.z); if (d < m) { m = d; o.i = i; } } let j = o.i, l = 0; while (j < L.length - 1 && l < 9 + H.speed) { l += hyp(L[j + 1][0] - L[j][0], L[j + 1][1] - L[j][1]); j++; }
    if (H.speed < .35 && o.t > 3) { if ((o.slow += dt) > 5) { this.let(`${H.name} stops. The rest is up to me.`); return null; } } else o.slow = max(0, o.slow - dt * 2); const dir = atan2(L[j][0] - p.x, L[j][1] - p.z), h = (height(p.x + sin(H.yaw) * 5, p.z + cos(H.yaw) * 5) - height(p.x, p.z)) / 5;
    const want = input.gallop ? 7 : left < 40 || Math.abs(h) > .30 || c.weather.fog > .5 && c.weather.night > .5 ? 1.6 : H.stiff > .6 ? 1.6 : 4.2; this.gaze(dt, H, o, input); const life = H.motion.life; life.lowW = .28; life.longW = .5; return { want, dir };
  }
  /** she may look round as she likes; after a while the camera goes back behind the horse */
  gaze(dt, H, o) { const c = this.c, y = c.camYaw(); if (o.y !== null && Math.abs(ang(y - o.y)) > .006) o.own = 4; o.own -= dt; if (o.own < 0) { o.y = y + ang(H.yaw - y) * min(1, dt * .9); c.look(o.y); } else o.y = y; }
  /** something is over there: an ear first, then the head. Lost things, a pack in the dark, or simply a friend */
  hear() {
    const c = this.c, s = this.s, H = c.horse(), p = H.pos, L = H.motion.life; let b = null, m = 1e9; const see = (x, z, r, k, o) => { const d = hyp(x - p.x, z - p.z); if (d > 4 && d < r && d < m) { m = d; b = { x, y: height(x, z) + .8, z, k, o }; } };
    if (s.dogs.raid) for (const D of s.dogs.raid.L) if (!(D.nerve > 1)) see(D.pos.x, D.pos.z, 90, 'dogs'); if (!b) for (const q of c.sights.remains?.L || []) if (q.say && !s.flags['rm_' + q.id]) see(q.x, q.z, 48, 'lost', q); if (!b) for (const h of c.herd()) if (h !== H) see(h.pos.x, h.pos.z, 34, 'horse');
    if (!b) { const q = s.healer?.ears(); if (q) see(q.x, q.z, 150, 'call'); }
    if (!b) { this.earT = 5; return; } this.earT = b.k === 'horse' ? 26 : 12; L.at = { x: b.x, y: b.y, z: b.z }; this.at = L; this.atT = b.k === 'horse' ? 1.6 : 3.2; if (b.k === 'dogs') { c.sound.snort(); s.knack.once('eardogs', `${H.name} stares into the dark. I’d rather not know at what.`, 3600); } else if (b.k === 'lost') { if (!this.told.has(b.o.id)) { this.told.add(b.o.id); s.pointer.at('ears', b.o.x, b.o.z, { up: 1.3, r: b.o.r + 3 }); c.toast(s.flags.earlost ? `${H.name}’s ears are pointing at something.` : `${H.name}’s ears point at something over there. I see nothing.`, 3400); s.flag('earlost'); } }
  }
  update(dt) {
    const c = this.c, B = $('bHead'); if (c.mode() === 'ride') survey(1); if (c.input.take?.('head')) this.take(); if (this.at && (this.atT -= dt) < 0) { this.at.at = null; this.at = null; }
    if ((this.t -= dt) > 0) return; this.t = .3; const k = c.playing() && !this.s.panel && !this.s.open ? this.on ? this.on.k : this.knows() : ''; if (this.on && c.mode() !== 'ride') this.let(); if (k !== this.k) { this.k = k; B.hidden = !k; if (k) { B.querySelector('svg').innerHTML = ICON[k]; B.querySelector('.cap').textContent = k === 'home' ? 'Home' : 'Water'; } } B.classList.toggle('on', !!this.on);
    if (c.mode() === 'ride' && c.playing() && (this.earT -= .3) < 0) { const H = c.horse(); if (H.speed < 5 && H.tame && !c.combo() && !(H.graze > .5) && !(H.sour > .4)) this.hear(); else this.earT = 3; }
  }
}
