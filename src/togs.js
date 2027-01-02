// Everyday things for a horse that she makes herself: a fly mask, a rain rug, a blanket from the ears to the tail, a lantern for the saddle, a bridle without a bit.
// Each does what it would do for a real horse, the bad side too. How it looks: rugs.js.
import * as THREE from 'three';
import { fresh } from './island.js';
import { TREADS } from './stirrups.js';
import { saddleFx, SADDLES } from './saddles.js';
import { bodyOf } from './body.js';
import { FINERY, put as fine } from './finery.js';
import { saddleLamp } from './rugs.js';
const { sin, cos, min, max, hypot, PI } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, P = d => `<path d="${d}"/>`;
/** at, n: the place in H.tk and what stands there. say: what it does. from: what it is made of */
export const TOGS = {
  flymask: { at: 'fy', n: 1, name: 'Fly mask', say: 'Flies stay out, and the head stays quiet. Not at night: it sees badly.', from: 'I have none. Sailcloth and horsehair.', need: { cloth: 1, hair: 3 }, note: 'Woven hair over eyes and ears. By day' },
  rainrug: { at: 'rg', n: 1, name: 'Rain rug', say: 'Dry, clean and in a good mood in the rain. Too warm in the sun.', from: 'I have none. Sailcloth, coconut fat, horsehair.', need: { cloth: 3, coconut: 2, hair: 2 }, note: 'Waxed sailcloth. Rain runs off' },
  furrug: { at: 'rg', n: 2, name: 'Fur blanket', say: 'From the ears to the tail. Warm nights, a good rest. Much too warm for the sun or a gallop.', from: 'I have none. A lot of fur, and sailcloth.', need: { fur: 8, cloth: 2, hair: 2 }, note: 'Ears to tail, for cold nights' },
  hlantern: { at: 'ln', n: 1, name: 'Saddle lantern', say: 'Light for a night ride, and both hands free.', from: 'I have none. Thin hide, wood, coconut fat.', need: { hide: 1, wood: 1, coconut: 1 }, note: 'Hangs from the saddle. Both hands free' },
  pegs: { at: 'st', n: 1, name: 'Foot pegs', say: 'My boots are out at once, so a fall hurts less. Not much to hold on to in a buck.', from: 'I have none. A log and horsehair.', need: { wood: 1, hair: 2 }, note: 'Two ropes and a peg, to stand on' },
  hoods: { at: 'st', n: 2, name: 'Hooded stirrups', say: 'Boots sit firm and safe under thick hide. Heavy, though, and it shows over a jump.', from: 'I have none. Hide, a good piece of it.', need: { hide: 2, hair: 1 }, note: 'Hide over the toes. A firm seat' },
  blocks: { at: 'st', n: 3, name: 'Carved stirrups', say: 'Broad enough to stand on for a steady shot, and pretty. As heavy as they look.', from: 'I have none. Two logs, hide, patience.', need: { wood: 2, hide: 1 }, note: 'Broad wood with a rose. Steady for the bow' },
  sidepull: { at: 'b', n: 2, name: 'Side-pull bridle', say: 'No bit, so trust grows faster. Turns and stops a little softer.', from: 'I have none. Hide and horsehair.', need: { hide: 1, hair: 3 }, note: 'A bridle without a bit. Kinder, less sharp' },
  leatherbridle: { at: 'b', n: 3, name: 'Leather bridle', say: 'It feels the smallest move of my hand. Turns tighter, stops shorter, slides too.', from: 'I have none. Hide, horsehair, and a bit of gold for the buckles.', need: { hide: 3, hair: 2, gold: 2 }, note: 'Turns and stops better than horsehair' },
};
const ICO = {
  flymask: P('M7 8 5.500 2.500 10 6h4l4.500-3.500L17 8l-2 11c-1.500 2-4.500 2-6 0zM9 6.500l6 8M15 6.500l-6 8M7.500 10.500l6 7M16.500 10.500l-6 7') + '<circle cx="8.500" cy="10.500" r="1.300"/><circle cx="15.500" cy="10.500" r="1.300"/>',
  rainrug: P('M4 10c5-2.500 11-2.500 16 0l1 8.500c-2.500 1-4.700 1.300-6.700 1.400L12 17l-2.300 2.900c-2-.1-4.200-.4-6.700-1.400zM12 8.200V17M8.500 2 7 5.200M13 1.800l-1.500 3.200M17.500 2 16 5.200'), furrug: P('M3 21v-9c3-3 8-2 11-4l3.500-5L21 6l-3 8v7zM14 8l4 6M6 12.500l1 2M10 11.500l1 2M6 17l1 2M10.500 16l1 2M15 16l1 2M17 6l1.500 1.500'),
  hlantern: P('M9 7.500h6l1.500 3v8.500l-1.500 2H9l-1.500-2v-8.500zM7.500 10.500h9M7.500 19h9M12 7.500V4M12 4a1.800 1.800 0 1 1 1.700-1.200M12 12.500c1.500 1.800 1.800 2.600 1.800 3.300a1.800 1.800 0 0 1-3.600 0c0-.7.300-1.500 1.800-3.300z'),
  pegs: P('M12 2v5M12 7c-4 1-6 3-6 6v5M12 7c4 1 6 3 6 6v5') + '<rect x="3" y="17.500" width="18" height="3.500" rx="1.700"/>',
  leatherbridle: P('M7 3c4-1.500 7 0 8 3l3 9c.600 2-1 4-3 3.500L8 16M7 3 5.500 9 8 16M6 8l9-1.500M7.600 14.500l9.600-3.200') + '<circle cx="8" cy="16" r="1.800"/><rect x="9.500" y="4.800" width="3" height="2.600" rx=".5"/>' + P('M8 17.800c1.500 2.700 5 3.700 10 2.700'),
  hoods: P('M12 2v5M7 9c3-2.500 7-2.500 10 0l3.500 8c.5 2.500-1.500 4-4 4h-9c-2.500 0-4.500-1.500-4-4zM7 9l-2.700 6M17 9l2.700 6M5.500 14.500c4 1.500 9 1.500 13 0') + '<circle cx="12" cy="18" r="1.200"/>',
  blocks: P('M12 2v3.500M5 20.500V13c0-9 14-9 14 0v7.500zM8.500 17v-4c0-4 7-4 7 0v4zM5 17h14') + '<circle cx="12" cy="18.800" r=".8"/><circle cx="6.700" cy="13" r=".7"/><circle cx="17.300" cy="13" r=".7"/>',
  sidepull: P('M7 3c4-1.500 7 0 8 3l3 9c.6 2-1 4-3 3.500L8 16M7 3 5.500 9 8 16M6 8l9-1.500M7.300 13.700l9-3M7.700 15.200l9.200-3.100') + '<circle cx="12.500" cy="13" r="1.700"/>' + P('M12 14.700c-1.500 4-4 5.500-7.500 5.500'),
};
const IDS = Object.keys(TOGS);
/** these hang from the saddle and come off with it */
export const HANGS = new Set(['ln', 'st']);
export const TOG_ITEMS = Object.fromEntries(IDS.map(k => [k, [TOGS[k].name, ICO[k]]]));
export const TOG_NOTES = Object.fromEntries(IDS.map(k => [k, TOGS[k].say + ' It goes on from the horse’s own page.']));
export const TOG_MAKE = IDS.map(id => ({ id, g: 'Horse', n: 1, need: TOGS[id].need, note: TOGS[id].note, ...(HANGS.has(TOGS[id].at) ? { when: s => !!s.done.mended } : {}) }));
/** how the side-pull compares: with a bit 1.06 and 1.10, with the halter .90 and .74 (main.js) */
export const LEATHER = { turn: 1.12, brake: 1.20 }, SOFT = { turn: .98, brake: .92, trust: 1.3, sour: .8 };
export const NIGHT = .5;
const wears = (H, id) => H?.tk?.[TOGS[id].at] === TOGS[id].n;

/** how warm it is out there, seen by a horse: about .4 at noon, -.45 at night, down to -1 in a storm. inside: under a roof */
export function air(w, inside) { const sun = max(0, sin((w.tod - .25) * 2 * PI)), out = inside ? 0 : 1; return .45 * sun * (1 - .6 * (w.cloud || 0)) + .35 * (w.calm || 0) - .45 * w.night - out * (.7 * w.rain + .25 * (w.gale || 0)); }
/** the same for this horse with what it wears. hot, cold: 0..1 */
export function feel(H, w) {
  const inside = H.act?.k === 'stall' || H.shed_, rg = H.tk?.rg || 0, out = inside ? 0 : 1, T = air(w, inside) + (rg === 1 ? .35 + out * (.85 * w.rain + .15 * (w.gale || 0)) : rg === 2 ? .75 - out * .25 * w.rain : 0);
  return { T, hot: rg ? clamp((T - .62) / .5, 0, 1) : 0, cold: clamp((-T - .35) / .6, 0, 1) };
}
/** 0..1: how many flies there are for this horse. Warm, still days, and the edge of any pond; never in rain, wind or at a trot */
export const buzzing = w => clamp(1 - 2 * w.night, 0, 1) * clamp(1 - 1.6 * w.rain, 0, 1) * (1 - (w.gale || 0));
const STRIPES = [1, .5, .08];
export function flies(H, w, muck = 0) { const stripes = STRIPES[(H.g?.Z || '').split('Z').length - 1] ?? 1, sun = max(0, sin((w.tod - .25) * 2 * PI)), pond = fresh(H.pos.x, H.pos.z) < 14 ? .35 : 0; return clamp((.20 + .55 * (w.calm || 0) + .25 * sun + pond + .09 * min(5, muck)) * buzzing(w), 0, 1) * stripes; }

/** seconds beside her before a horse that has nothing to do gets its head free */
const IDLE = 25, /* metres round the stable that are home */ HOME = 45;
export class Togs {
  constructor(s) { this.s = s; this.c = s.c; this.tk = 0; this.p = new THREE.Vector3(); this.m4 = new THREE.Matrix4(); }
  get herd() { return this.c.herd().filter(H => H.tame); }
  has(id) { return !!this.s.ward?.all || this.s.items[id] > 0; }
  worn(H) { return IDS.filter(id => wears(H, id)); }
  lack(id) { this.c.note(TOGS[id].from.replace(/\.$/, '') + ' would do: bag, Make.', 3600); }
  back(id) { if (!this.s.ward?.all) this.s.items[id] = (this.s.items[id] || 0) + 1; }
  /** one piece on or off. What cannot be worn with it comes off first, back into the bag */
  put(H, id, on) {
    const s = this.s, c = this.c, q = TOGS[id], T = H.tk; if (H.age < 3 || !T || wears(H, id) === !!on) return false;
    if (!on) { this.back(id); H.tack({ [q.at]: 0 }); c.sound.rustle(); return this.done(H); }
    if (HANGS.has(q.at) && !T.s) { c.note(q.at === 'st' ? 'They hang from the saddle. That comes first.' : 'It hangs from the saddle. That comes first.', 2600); return false; } if (!this.has(id)) { this.lack(id); return false; }
    for (const o of IDS) if (o !== id && TOGS[o].at === q.at && wears(H, o)) this.put(H, o, false); if (q.at === 'b' && H.tk.b === 1) s.horseMenu.putPiece(H, 'b', 'bridle', false);
    if ((q.at === 'rg' || q.at === 'fy') && H.tk.ar) s.horseMenu.putBarding(H, 0); for (const f of FINERY) if (H.tk[f.at] === f.n && this.clash(q, f)) fine(s, H, f, false);
    if (!s.ward?.all) s.items[id]--; H.tack({ [q.at]: q.n }); c.sound.burst(420, .10, .18, 'lowpass', 1, 170); c.sound.rustle(); if (!HANGS.has(q.at)) H.motion?.do?.('shake'); return this.done(H);
  }
  /** masks, veil and visor lie where the net would; plumes and the browband sit above it. A shabrack lies where the rug would, a breast piece under the fur */
  clash(q, f) { return q.at === 'fy' ? f.at === 'fm' && f.ic !== 'plume' && f.id !== 'hf_jewelband' : q.at === 'rg' && (f.at === 'fs' || q.n === 2 && f.at === 'fb'); }
  done(H) { const s = this.s; H.togT = 0; s.camp.saddle(); s.dirty = true; s.save(); return true; }
  /** does somebody need its head: rider, rope, cart, round pen, or she is choosing a bridle */
  holds(H) { const s = this.s; return !!(H.ridden || H.lead || s.cart?.on?.H === H || s.haul.on?.H === H || s.ring.on?.H === H || s.horseMenu.H === H); }
  /** is this horse where it lives: in its pen, at a stable, or round the camp of somebody who has none. Everywhere else is a trip */
  home(H) { const s = this.s, near = b => Math.hypot(b.x - H.pos.x, b.z - H.pos.z) < HOME, L = s.stable.L.filter(b => b.stage > 3); if (H.pen || L.some(near)) return true; if (L.length) return false; const p = s.camp.places(), h = p.ranch || p.camp; return !!h && near(h); }
  /** on when she needs it, and on for the whole trip, however far she walks off. At home off when somebody would really do it: she stands beside a horse that is done for now, it goes into its box, or nobody is looking */
  dress(H, dt, seen) {
    if (!H.tk) return false; const s = this.s, c = this.c, was = !H.off, first = H.held === undefined, on = this.holds(H); H.held = on ? IDLE : Math.max(0, (H.held || 0) - dt); if (on ? was : !was) return was;
    const me = c.me(), d = Math.hypot(H.pos.x - me.x, H.pos.z - me.z), box = H.act?.k === 'stall', by = d < 2.2 && c.mode() === 'walk' && !s.panel && !s.hands.reach && !(s.busy > 0);
    if (!on && first && (H.hg === 1 || H.hg !== 0 && !this.home(H))) return true;
    if (!on && !first) { if (box ? !by && !(H.act.p > 0) : !(!H.held && by) && !(d > 12 && (!seen || d > 45))) return true; if (!box && !this.home(H)) return true; }
    if (by && !first) { const p = H.bit(Math.cos(H.yaw) * (me.x - H.pos.x) - Math.sin(H.yaw) * (me.z - H.pos.z) > 0 ? 1 : -1, new THREE.Vector3()); s.hands.take(p.x, p.y, p.z, null, 'give'); } if (d < 5 && !first) c.sound.rustle(); H.inHand(on); return on;
  }
  /** halter 0, horsehair 1, side-pull 2, leather 3 */
  head(H, n) {
    const s = this.s, now = H.tk.b | 0; if (n === now) return; if (n === 1 && !this.has('bridle')) return s.care.lack('bridle'); if (n > 1) return this.put(H, n === 2 ? 'sidepull' : 'leatherbridle', true);
    if (now > 1) this.put(H, now === 2 ? 'sidepull' : 'leatherbridle', false); if (now === 1 || n === 1) s.horseMenu.putPiece(H, 'b', 'bridle', n === 1);
  }
  /** back to the rings the saddle came with */
  ring(H) { for (const id of IDS) if (TOGS[id].at === 'st') this.put(H, id, false); }
  strip(H) { const L = this.worn(H); for (const id of L) this.put(H, id, false); return L; }
  /** something else was put on over it, or the saddle is gone: then this comes off */
  settle(H) { const T = H.tk; if (!T) return; for (const id of IDS) { if (!wears(H, id)) continue; const q = TOGS[id]; if (HANGS.has(q.at) ? !T.s : (q.at === 'rg' || q.at === 'fy') && (T.ar || (T.fm || T.fs || T.fb) && FINERY.some(f => T[f.at] === f.n && this.clash(q, f)))) this.put(H, id, false); } }
  // ---- what it does ----
  /** in the saddle the stirrups count like something she wears */
  tread(does) { const H = this.c.ridden?.(); return (H?.tk?.s && TREADS[H.tk.st]?.[does] || 0) + saddleFx(H, does, this.c.weather.wet); }
  /** once for each kind, at the moment it proves itself */
  once(k, H, t, ms = 3800) { const s = this.s, f = 'tog_' + k; if (s.flags[f] || !this.c.playing() || s.rest || this.quiet > 0) return; s.flag(f); this.quiet = 25; s.body.say(t, H, ms); }
  update(dt, t) {
    const s = this.s, w = this.c.weather, me = this.c.me(), on = this.c.playing() && !s.rest; this.quiet = max(0, (this.quiet || 0) - dt); this.t = t;
    for (const H of this.c.herd()) {
      if (!H.tame) { if (H.flyk) H.flyk = 0; continue; } this.settle(H); const T = H.tk, d = hypot(H.pos.x - me.x, H.pos.z - me.z);
      if ((H.togT = (H.togT || 0) - dt) <= 0) { H.togT = 2; H.shed_ = s.stable.L.some(b => s.stable.inside(b, H.pos, .3)); H.fly_ = flies(H, w, s.buzz?.muck(H) || 0) * (s.flyguard?.left(H.pos) ?? 1); } H.flyk = H.fly_ * (T?.fy ? .15 : 1) * (H.speed > 3 ? 0 : 1); if (on) this.live(H, w, dt, d); if (T?.rg && H.rugM) this.wind(H, w, dt); if (T?.ln) this.lamp(H, w, dt, t, d);
    }
  }
  live(H, w, dt, d) {
    const s = this.s, b = bodyOf(H), T = H.tk, rg = T?.rg || 0, { hot, cold } = feel(H, w), near = d < 9, L = H.motion.life; H.hot_ = hot; H.cold_ = cold; if (L && H.flyk > 0) L.swT -= dt * 1.2 * H.flyk;
    if (hot > 0) { if (b.hot < .40 + .40 * hot) b.hot = min(1, b.hot + dt * (hot / 85 + 1 / 170)); if ((H.heat || 0) < .30 + .55 * hot) H.heat = (H.heat || 0) + dt * .05; }
    if (rg && H.speed > 6.5 && H.heat > .6) b.hot = min(1, b.hot + dt * (rg === 2 ? 1 : .25 + .6 * hot) / 110);
    if (cold > 0 && H.speed < 1 && s.body.on && b.s < .4) b.s = min(.4, b.s + dt * cold / 260); else if (rg === 2 && w.night > NIGHT && !cold) b.s = max(0, b.s - dt / 200);
    if (T?.fy && w.night > NIGHT) H.fearT = (H.fearT ?? 40) - dt; if (!near) return;
    if (H.foul_ > 0) s.body.hint('foul', H, 'NAME looks at the floor, then at me. The flies like it here. NAME doesn’t.'); else if (H.g?.Z && H.fly_ < .12 && buzzing(w) > .7 && flies({ pos: H.pos }, w) > .5) this.once('stripes', H, 'Flies on everybody, and not one on NAME. So that’s what the stripes are for.');
    if (T?.fy && w.night > NIGHT && H.speed > 1) s.body.hint('mask', H, 'NAME trips over nothing at all. The fly mask, in the dark. That was me.'); else if (T?.fy && H.fly_ > .35) this.once('fly', H, 'The flies have given up on NAME. Now they are trying me.');
    if (rg && hot > .45 && b.hot > .5) s.body.hint('rug', H, rg === 1 ? 'NAME is cooking under that rug. The rain is over.' : 'NAME is wearing somebody’s winter. It should come off.'); else if (rg === 1 && w.rain > .35 && !H.shed_) this.once('rain', H, 'The rain runs off NAME. It has to go somewhere, so it goes down my neck.'); else if (rg === 2 && w.night > NIGHT && !hot) this.once('fur', H, 'Warm from the ears to the tail. NAME looks like a sofa, and does not mind.');
    if (T?.s && T.sk && H.ridden) { if (SADDLES[T.sk]?.royal && w.wet > .5) this.once('velvet', H, 'Velvet and rain. One of them wins, and it isn’t the velvet.'); else if (T.sk === 1 && H.speed > 7) this.once('knight', H, 'I couldn’t fall out of this if I tried. NAME would like me to be lighter, though.'); }
    if (T?.st > 1 && T.s && H.ridden && H.speed > 5) this.once('st' + T.st, H, T.st === 2 ? 'NAME turned very suddenly there. My boots, for once, stayed where they were.' : 'I can stand up in these, like in a doorway. The bow will like that.');
    if (T?.b === 2 && H.ridden && H.speed > 1.5) this.once('pull', H, 'No iron in the mouth. NAME chews on nothing, and thinks well of me.');
  }
  /** the free edge of the cloth moves with the wind and with the gallop, and lies close beside a saddle */
  wind(H, w, dt) { const r = H.rugM.rug, k = clamp(H.speed / 11, 0, 1) * .75 + .35 * (w.gale || 0) * (H.shed_ ? 0 : 1); r.y += (k * (H.tk.rg === 2 ? .45 : 1) - r.y) * min(1, dt * 3); }
  /** does this horse carry a light that burns right now? */
  lit(H) { const w = this.c.weather; return !!(H?.tk?.ln && H.tk.s && (w.night > .25 || w.rain > .75)); }
  lamp(H, w, dt, t, d) {
    const G = H.lampG; if (!G) return; const on = this.lit(H) && d < 60 && (d < 14 || H.ridden || !!H.lead), S = G.swing, h = min(dt, .033), v = G.v, a = sin(H.phase * 12.566) * clamp(H.speed / 8, 0, 1); /* it hangs plumb, and only ever swings away from the horse */
    v[1] += ((max(0, a) * .34 + .05 * clamp(H.speed / 8, 0, 1) - v[0]) * 90 - v[1] * 7) * h; v[0] = max(-.02, v[0] + v[1] * h); S.rotation.set(-H.pitch + .10 * a, 0, -v[0] - H.roll * .5); const f = .9 + .1 * sin(t * 11) * sin(t * 4.3); G.panes.emissiveIntensity = on ? 1.15 * f : 0; if (!on) return;
    const p = H.backMatrix(this.m4), q = this.p.set(G.children[1].position.x - .05, G.children[1].position.y + G.flameY, G.children[1].position.z).applyMatrix4(p); this.s.lights.add(q.x, q.y - .30, q.z, 1.0); if (H.ridden) this.once('lamp', H, 'Light, and both hands free. The moths ride along for nothing.');
  }
  /** how fast it can go: by night the net is a blindfold */
  cap(H, want) { return H.tk?.fy && this.c.weather.night > NIGHT && want > 3.6 ? max(3.6, want * .72) : want; }
  breath(H) { return H.tk?.rg === 2 ? H.speed > 5 || H.hot_ > .3 ? .75 : 1 : H.tk?.rg && H.hot_ > .3 ? .85 : 1; }
  /** how quickly it forgives, while flies, cold or heat are at it */
  mind(H) { return 1 - .55 * max(H.fly_ * (H.tk?.fy ? .15 : 1) || 0, H.cold_ || 0, H.hot_ || 0); }
  /** after a night's sleep */
  night() { for (const H of this.herd) if (H.tk?.rg === 2) { const b = bodyOf(H); b.s = 0; b.x *= .4; H.wind = 1; H.happy = max(H.happy || 0, 240); const a = this.s.healer?.ails.A.get(H.id); if (a?.l) a.k = max(0, a.k - .15); this.s.bond.add(H, 1.5, 'blanket', 300); } }
  mood(H) {
    const w = this.c.weather, T = H.tk; if (!T) return null; if (T.fy && w.night > NIGHT) return ['mask', 'can hardly see in that mask']; if (T.rg && H.hot_ > .25) return ['rug', T.rg === 1 ? 'is too warm under that rug' : 'is much too warm in all that fur'];
    if (T.rg && w.rain > .35) return ['calm', 'is dry, and knows it']; if (H.cold_ > .4) return ['cold', w.rain > .3 ? 'is wet through' : 'is cold']; if (T.rg === 2 && w.night > NIGHT) return ['calm', 'is warm down to the tail']; return T.fy && H.fly_ > .35 ? ['calm', 'has not seen a fly all day'] : H.foul_ > 0 ? ['foul', 'would like a cleaner floor'] : H.flyk > .6 ? ['flies', 'is busy with the flies'] : null;
  }
  tip(H) { const k = this.mood(H)?.[0], F = t => this.s.body.fill(t, H); return k === 'mask' ? F('It’s dark. Off with the mask, until morning.') : k === 'rug' ? F('Off with it, until it rains or gets dark.') : k === 'cold' ? F(this.has('rainrug') ? 'The rain rug would help. HIS own page, Blanket.' : 'A rain rug would help: sailcloth, waxed with coconut fat. Or a roof.') : k === 'foul' ? F('Too many heaps in one place bring the flies. A shovel, and it’s better at once.') : k === 'flies' ? F(this.has('flymask') ? 'The fly mask would help. HIS own page, Head.' : 'A fly mask would help: sailcloth and horsehair.') : ''; }
}
