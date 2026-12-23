// What the landmarks are good for. Each has something to do there, and gives something that stays with her.
import * as THREE from 'three';
import { height } from './island.js';
import { SYM } from './hud.js';
import { matter } from './matter.js';
import { Puzzles } from './puzzles.js';
import { GIFT } from './sights.js';
import { paint, join } from './props.js';
const hyp = Math.hypot, V = THREE.Vector3;
/** hint: what to do there. name and gain: what she keeps. again: what the place goes on doing */
export const BOONS = {
  home: { hint: 'The wind pump has lost a blade, and it looks the wrong way. Everything else here leans with the wind.', name: 'Ida’s tin flask', gain: 'You get hungry much more slowly.', again: 'The trough is full. Water cures a snake bite, and horses that drink stay happy.' },
  arch: { hint: 'The crag has a horse’s head. From one place on the beach you can see where the rest of it went.', name: 'Wind in the mane', gain: 'Your horses gallop faster from now on.', again: 'Every gallop through the arch gives a burst of speed.' },
  stones: { hint: 'One line, round and round to the middle. It never crosses itself.', name: 'Patience', gain: 'Wild horses and goats calm down sooner on your rope.', again: 'Lie on the flat stone to let the day or the night go by.' },
  bones: { hint: 'Knock on a rib and listen. Then give it the same tune back.', name: 'Whalebone hook', gain: 'Fish tire sooner on your line, and treasure bites more often.', again: 'The tide leaves driftwood here every day.' },
  cave: { hint: 'The old hands have lost fingers, and no two the same number. Bring a light, and begin with the fewest.', name: 'A hand on the wall', gain: 'The cold bothers you much less.', again: 'It is a dry place to camp, even in a storm.' },
  temple: { hint: 'Five old things lie in the sand. The altar has a line for each.', name: 'Poseidon’s favour', gain: 'Fish bite sooner, and your horses swim faster.', again: '' },
};
export class Boons {
  constructor(s) { this.s = s; this.side = 0; this.cool = 0; this.puz = new Puzzles(this); }
  has(id) { return id === 'temple' ? !!this.s.flags.favour : !!this.s.done['boon_' + id]; }
  get count() { return Object.keys(BOONS).filter(k => this.has(k)).length; }
  /** the reward, once */
  give(id, wait = 0) { if (this.has(id)) return false; const s = this.s, B = BOONS[id]; s.done['boon_' + id] = 1; s.dirty = true; s.log('boon', B.name); s.diary.news = true; setTimeout(() => { s.c.sound.tada(true); s.card(`<svg viewBox="0 0 24 24" width="66" style="fill:none;stroke:#3a5a52;stroke-width:1.500;stroke-linecap:round;stroke-linejoin:round"><path d="${SYM[id]}"/></svg>`, B.name, `${B.gain} ${B.again}`, 'Yours to keep', 7600); }, wait); setTimeout(() => this.blanket(id), wait + 8300); this.look(); s.save(); return true; }
  /** and the saddle blanket that goes with it */
  blanket(id, quiet) { const s = this.s; if (GIFT[id] === undefined || s.done['gift_' + id]) return; if (quiet) { s.done['gift_' + id] = 1; s.cloths[GIFT[id]] = 1; } else s.gift(id); }
  /** what changes in the world when a place has been put to use; saves from before the riddles keep what they had, blankets too */
  look() { this.s.c.sights.mend(this.has('home')); }
  old() { for (const id of Object.keys(BOONS)) if (this.has(id)) this.blanket(id, 1); this.look(); }
  day() { return this.s.diary?.page?.n || 1; }
  actions(near, R) {
    const s = this.s, S = s.c.sights, P = S.spots, day = this.day(), at = (id, r) => hyp(R.x - P[id].x, R.z - P[id].z) < r; this.puz.actions(near, R);
    if (at('home', 30) && this.has('home')) { const [x, z] = S.trough, H = s.done.drank !== day ? this.thirsty(x, z) : []; if (s.sting > 0) near(x, z, 2.6, 'Wash the snake bite', () => this.wash()); else if (H.length) near(x, z, 2.6, H.length > 1 ? 'Water the horses' : `Water ${H[0].name}`, () => this.water(H, day)); }
    if (at('stones', 5) && this.has('stones')) near(P.stones.x, P.stones.z, 2.4, s.sleepy() ? 'Sleep on the flat stone' : 'Lie down until evening', () => s.sleep({ ...S.slab }));
    if (at('bones', 18) && this.has('bones')) { const q = this.pile; if (q.visible) near(q.position.x, q.position.z, 2.2, 'Gather the driftwood', () => { s.done.drift = day; q.visible = false; s.busy = .5; s.add('wood', 4); s.c.sound.thud(); s.c.sound.rustle(); s.save(); }); }
  }
  thirsty(x, z) { return this.s.c.herd().filter(h => h.tame && hyp(h.pos.x - x, h.pos.z - z) < 14); }
  water(H, day) { const s = this.s; s.done.drank = day; s.busy = .6; for (const h of H) { h.happy = Math.max(h.happy || 0, 300); h.fed = 1; s.hearts(h); s.bond.add(h, 3, 'water', 60); } s.c.sound.munch(); s.c.toast(H.length > 1 ? 'They drink until their whiskers drip. Everybody is happy.' : `${H[0].name} was thirsty! Look at that. Happy.`, 3200); s.save(); }
  wash() { const s = this.s; s.busy = .6; s.sting = 0; s.c.sound.burst(1200, .25, .14, 'bandpass', .6, 500); s.c.toast('Oh, that is cold. The sting is gone.', 2400); }
  /** her own hand among the old ones */
  touch(h) { const s = this.s; s.busy = 1.0; s.hands.take(h.p.x, h.p.y, h.p.z, () => { for (let i = 0; i < 14; i++) s.c.fx.emit(h.p.x + h.n.x * .1, h.p.y, h.p.z + h.n.z * .1, h.n.x * .3 + (Math.random() - .5) * .8, (Math.random() - .5) * .8, h.n.z * .3 + (Math.random() - .5) * .8, .035, .9, [.62, .28, .16], .5, .3, .4); }, 'open'); s.hands.face = Math.atan2(-h.n.x, -h.n.z); s.c.sound.burst(300, .2, .12); this.give('cave', 1100); }
  /** driftwood by the bones: silver branches the sea has rubbed smooth */
  build() {
    const s = this.s, cyl = s.cyl, P = s.c.sights.spots.bones, l = [], r = i => { const q = Math.sin(i * 91.7) * 43758.5; return q - Math.floor(q); }; for (let i = 0; i < 7; i++) { const a = r(i) * 6.28, L = .5 + r(i + 9) * .7, y = .06 + (i > 3 ? .10 : 0), x = (r(i + 20) - .5) * .5, z = (r(i + 30) - .5) * .5, A = new V(x - Math.cos(a) * L, y, z - Math.sin(a) * L), B = new V(x + Math.cos(a) * L, y + (r(i + 40) - .3) * .25, z + Math.sin(a) * L); l.push(paint(cyl(.05, .025, A, B, 8), () => .8 + .3 * r(i + 50))); if (i % 2) l.push(paint(cyl(.022, .008, A.clone().lerp(B, .6), B.clone().add(new V(.2 * Math.sin(a), .22, -.2 * Math.cos(a))), 6), () => .95)); }
    const m = this.pile = new THREE.Mesh(join(l), matter('drift', { color: '#b8ab98' }, 'q*=.66+.30*e+.18*c+.12*d;', .5, 12)), g = P.gift, a = Math.atan2(P.z, P.x), x = g.x + Math.cos(a) * 1.2 + Math.sin(a) * 3.4, z = g.z + Math.sin(a) * 1.2 - Math.cos(a) * 3.4; m.position.set(x, height(x, z), z); m.castShadow = m.receiveShadow = true; s.group.add(m); this.puz.build(); this.look();
  }
  /** a gallop through Red Arch */
  update(dt, t) {
    this.puz.update(dt, t);
    this.cool -= dt; if ((this.tick = (this.tick || 0) - dt) < 0) { this.tick = 2; this.pile.visible = this.has('bones') && this.s.done.drift !== this.day(); } const s = this.s, c = s.c, P = c.sights.spots.arch, me = c.me(), dx = me.x - P.x, dz = me.z - P.z; if (dx * dx + dz * dz > 900) { this.side = 0; return; } const l = hyp(P.x, P.z), ox = P.x / l, oz = P.z / l, along = dx * ox + dz * oz, side = Math.sign(-dx * oz + dz * ox) || 1; if (this.has('arch') && this.side && side !== this.side && Math.abs(along) < 7.6 && c.mode() === 'ride' && c.horse().speed > 6 && this.cool < 0) { this.cool = 6; s.buff = { e: 'swift', t: 110 }; c.sound.whinny?.(.8); c.fx.burst(me.x, me.y + 1, me.z, 24, true); c.toast('The wind is with us now.', 2200); s.log('arch'); } this.side = side;
  }
}
/** the diary's list of landmarks: what there is to do at each, and what it has given her */
export function boonsPage(s) {
  const L = document.createElement('div'); L.className = 'lm'; for (const id of Object.keys(BOONS)) { const B = BOONS[id], seen = s.seen['s_' + id], on = seen && s.boons.has(id), e = document.createElement('div'), t = (tag, c, x) => { const q = document.createElement(tag); if (c) q.className = c; q.textContent = x; return q; }; e.className = seen ? on ? 'on' : '' : 'un'; e.innerHTML = `<svg viewBox="0 0 24 24"><path d="${SYM[id]}"/></svg>`; const d = document.createElement('div'); d.append(t('span', '', seen ? s.sightName(id) : 'Not found yet')); if (on) d.append(t('b', '', `${B.name}: ${B.gain[0].toLowerCase() + B.gain.slice(1)}`)); if (seen && (on ? B.again : B.hint)) d.append(t('small', '', on ? B.again : B.hint)); e.append(d); L.append(e); } return L;
}
