// The larger plants: eucalyptus and other big leaves, agave, flowering bushes, sage, ferns and reeds. She cuts some of each,
// the plant is smaller for a while, and what she carries home goes into the pot, onto a horse's leg or into an arrow.
import * as THREE from 'three';
import { PICKABLES } from './flora.js';
import { KIT } from './world.js';
const { hypot } = Math, p = d => `<path d="${d}"/>`, BACK = 300, REACH = 1.9;
/** what comes into the bag for the first time with these plants: name, picture, what it is good for */
const NEW = {
  euca: ['Eucalyptus', p('M12 21.500V5M12 9c-2.500 1.500-6 .8-7-2 2.500-1.800 6-1 7 2zM12 9c2.500 1.500 6 .8 7-2-2.500-1.800-6-1-7 2zM12 15c-2.500 1.500-6 .8-7-2 2.500-1.800 6-1 7 2zM12 15c2.500 1.500 6 .8 7-2-2.500-1.800-6-1-7 2zM12 5c-1.300-1-1.300-2.300 0-3.300 1.300 1 1.300 2.300 0 3.300z'), 'Cools a horse’s hot leg, and heals under a wrap. In the pot with mallow it closes my own wounds.'],
  agave: ['Agave', p('M12 21C10.500 14 10.500 7 12 2.500 13.500 7 13.500 14 12 21zM11 20.500C7.500 16 5.500 11 5.500 6c3 3 5 8 5.500 14.500zM13 20.500C16.500 16 18.500 11 18.500 6c-3 3-5 8-5.500 14.500zM10 21c-3.500-1.500-6.500-4.500-8-8.500 4 1 7 4 8 8.500zM14 21c3.500-1.500 6.500-4.500 8-8.500-4 1-7 4-8 8.500z'), 'Two make a bandage. In the pot with red bugloss it lets me run and run.'],
  mallow: ['Mallow', p('M12 12c-2-1.500-3-5 0-8 3 3 2 6.500 0 8zM12 12c1-2.300 4-4.300 7.600-2.500-1.800 3.800-5.300 4-7.600 2.500zM12 12c2.500.3 5.300 2.800 4.700 6.800-4.200-.7-5.300-4.300-4.700-6.800zM12 12c.6 2.500-.5 6.100-4.700 6.800C6.700 14.800 9.500 12.300 12 12zM12 12c-2.300 1.500-5.800 1.300-7.600-2.500C8 7.700 11 9.700 12 12z'), 'Soft leaves for sore places. In the pot with eucalyptus.'],
  jasmine: ['Jasmine', p('M12 11c-1.500-2.500-1.300-5.500 0-8 1.300 2.500 1.500 5.500 0 8zM12 11c2-2 5-2.800 7.600-2-1.800 2.300-4.800 3-7.600 2zM12 11c2.500 1 4.500 3.500 4.700 6.500-2.700-1-4.600-3.500-4.700-6.500zM12 11c0 3-2 5.500-4.700 6.500C7.500 14.500 9.500 12 12 11zM12 11c-2.800 1-5.800.3-7.600-2 2.600-.8 5.600 0 7.600 2zM12 14v7.500'), 'With sage it makes a quiet tea, with glowcaps a darker one. With roses it is meant for people.'],
  firebush: ['Firebush', p('M12 21.500V13M12 13 6.500 9.500 5 3.500l5 3.500zM12 13l5.500-3.500L19 3.500 14 7zM12 13l-2-6 2-5 2 5zM12 18c-2 0-4-1-5-3M12 18c2 0 4-1 5-3'), 'Hot on the tongue. With red bugloss it goes straight into my arms.'],
  sage: ['Sage', p('M12 21.500V8M12 8c-1.500-1.500-1.500-4.500 0-6 1.500 1.500 1.500 4.500 0 6zM12 12.500C9.500 12.500 7 10.500 6.500 8c2.800 0 5 1.800 5.500 4.500zM12 12.500c2.500 0 5-2 5.500-4.500-2.800 0-5 1.800-5.500 4.500zM12 17.500c-2.500 0-5-2-5.500-4.500 2.800 0 5 1.800 5.500 4.500zM12 17.500c2.500 0 5-2 5.500-4.500-2.800 0-5 1.800-5.500 4.500z'), 'For a roast. With jasmine it settles the nerves, mine and a horse’s.'],
  fern: ['Fern', p('M6 21.500C7 13 11 6 19 3M8 15.500l-4-1.500M8 15.500l4 2.500M9.700 12 5.500 9.500M9.700 12l5 2.500M12 8.700 8.500 5.500M12 8.700l5 2M15 5.800 12.500 3M15 5.800l4 1.200'), 'The curled tips can be eaten. With a water lily they make breath last.'],
  reed: ['Reeds', p('M8 21.500V7M8 7c-1.200 0-1.200-5 0-5s1.200 5 0 5zM14 21.500V10M14 10c-1.200 0-1.200-5 0-5s1.200 5 0 5zM11 21.500c0-5 .5-8 2-11M17 21.500c.2-4 1-7 3-9.500'), 'Straight, light and hollow. Four make three arrows.'],
};
/** the plants: what it gives, how many, what is left standing (across, up), how near, how far behind other things on the button */
const KINDS = {
  euca: { gives: 'euca', n: 2, cut: [.62, .55], label: 'Cut eucalyptus', back: .5, say: 'Eucalyptus. It smells of every sickroom I was ever in. Horses’ legs like it too.' },
  leaf: { gives: 'fronds', n: 1, cut: [.62, .55], label: 'Cut a big leaf', back: .7, say: 'As good as a palm leaf, and no climbing.' },
  agave: { gives: 'agave', n: 1, cut: [.72, .72], label: 'Cut the agave', back: .4, say: 'Agave. There is thread inside, strong enough to tie up a wound.' },
  bush0: { gives: 'flower', n: 3, cut: [.90, .86], label: 'Pick hibiscus', back: .5 },
  bush1: { gives: 'jasmine', n: 2, cut: [.90, .86], label: 'Pick jasmine', back: .5, say: 'Jasmine. Somebody at home drank it to sleep.' },
  bush2: { gives: 'mallow', n: 2, cut: [.90, .86], label: 'Pick mallow', back: .5, say: 'Mallow. Boil it with eucalyptus, the ship’s cook used to say, and stop crying.' },
  bush3: { gives: 'firebush', n: 2, cut: [.90, .86], label: 'Pick firebush', back: .5, say: 'One petal, and my tongue is on fire.' },
  sage: { gives: 'sage', n: 2, cut: [.60, .55], label: 'Pick sage', back: 1.0, say: 'Under the dust it’s sage. Now it only needs a roast.' },
  fern: { gives: 'fern', n: 2, cut: [.55, .50], label: 'Cut ferns', back: 1.2 },
  reed: { gives: 'reed', n: 3, cut: [.80, .34], label: 'Cut reeds', back: .9, say: 'Straight as arrows. Which is a thought.' },
  dune: { gives: 'grass', n: 2, cut: [.60, .40], label: 'Gather grass', back: 1.4 },
};
/** for the bag, the Make page and the notes */
export const GREEN = {
  items: Object.fromEntries(Object.entries(NEW).map(([k, [name, icon]]) => [k, [name, icon]])), notes: Object.fromEntries(Object.entries(NEW).map(([k, e]) => [k, e[2]])),
  make: [{ id: 'bandage3', name: 'Agave bandages', out: 'bandage', g: 'Camp', n: 1, need: { agave: 2 }, when: s => s.got('agave') > 0, note: 'Pounded, combed, and wound tight' }, { id: 'reedarrows', name: 'Reed arrows', out: 'arrows', g: 'Tools', n: 3, need: { reed: 4 }, when: s => s.got('reed') > 0, note: 'Light. They fly as straight as they grew' }],
  from: { euca: 'round blue leaves, in the Deep Green', agave: 'grey rosettes, in the Dunes and under the Lookout', mallow: 'the purple bushes', jasmine: 'the white bushes', firebush: 'the orange bushes', sage: 'dry scrub, in the Dunes', fern: 'in the shade of the trees', reed: 'round the lagoon and the oasis' },
};
const M = new THREE.Matrix4(), key = (x, z) => (x >> 2) + '|' + (z >> 2);
/** what a leg can be wrapped with: something that heals and something to tie it on, or a bandage, which is both */
export function binding(I) { const tie = I.cloth > 0 ? 'cloth' : I.fronds > 0 ? 'fronds' : ''; return I.poultice > 0 && tie ? { stuff: tie, use: { poultice: 1, [tie]: 1 } } : I.euca > 0 && tie ? { stuff: tie, use: { euca: 1, [tie]: 1 } } : I.bandage > 0 ? { stuff: 'cloth', use: { bandage: 1 } } : null; }
export class Greens {
  constructor(s) {
    this.s = s; this.c = s.c; this.cells = new Map(); this.cut = []; this.t = 0;
    const L = { ...Object.fromEntries(Object.keys(KINDS).map(k => [k, PICKABLES[k]])), fern: KIT.ferns, reed: KIT.reeds, dune: KIT.dunes };
    for (const k in L) for (const q of L[k] || []) { const e = { k, x: q.x, z: q.z, m: q.m, i: q.i, matrix: q.matrix, back: 0 }, c = key(q.x, q.z); (this.cells.get(c) || this.cells.set(c, []).get(c)).push(e); }
  }
  /** still there: what stood where she built is gone for good */
  here(q) { const a = q.m.instanceMatrix.array, o = q.i * 16; return !(q.back > 0) && (a[o] !== 0 || a[o + 1] !== 0 || a[o + 2] !== 0); }
  *round(R, r) { const n = Math.ceil(r / 4), X = R.x >> 2, Z = R.z >> 2; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const q of this.cells.get((X + i) + '|' + (Z + j)) || []) if (hypot(q.x - R.x, q.z - R.z) < r) yield q; }
  /** out: the list of everything the big button could do; plants stand behind most of it */
  actions(near, R, out) { let b = null, m = 1e9; for (const q of this.round(R, REACH)) { const d = hypot(q.x - R.x, q.z - R.z) + KINDS[q.k].back; if (d < m && this.here(q)) { m = d; b = q; } } if (!b) return; const K = KINDS[b.k], n = out.length; near(b.x, b.z, REACH, K.label, () => this.pick(b)); if (out.length > n) { out[n].d += K.back; out[n].weak = 1; } }
  pick(q) { if (!this.here(q)) return; const s = this.s, c = this.c, K = KINDS[q.k]; q.back = BACK; this.cut.push(q); q.m.setMatrixAt(q.i, M.copy(q.matrix).multiply(S_.makeScale(K.cut[0], K.cut[1], K.cut[0]))); q.m.instanceMatrix.needsUpdate = true; s.busy = Math.max(s.busy || 0, .35); s.add(K.gives, K.n); s.log(K.gives, K.n); c.sound.rustle(); if (K.say && !s.flags['green_' + q.k]) { s.flag('green_' + q.k); c.toast(K.say, 4200); } }
  update(dt) {
    if ((this.t += dt) < .5) return; const T = this.t, me = this.c.me(); this.t = 0;
    for (let i = this.cut.length - 1; i >= 0; i--) { const q = this.cut[i]; if ((q.back -= T) > 0) continue; if (hypot(q.x - me.x, q.z - me.z) < 25) { q.back = 5; continue; } q.back = 0; this.cut.splice(i, 1); if (this.here(q)) { q.m.setMatrixAt(q.i, q.matrix); q.m.instanceMatrix.needsUpdate = true; } }
  }
}
const S_ = new THREE.Matrix4();
