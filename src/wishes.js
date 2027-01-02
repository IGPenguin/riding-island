// What the mountain wants. When it has had enough it asks for one thing, and only the colour of its smoke says what. Eva drew that on the back of her page.
// The right thing over the edge, and it sleeps again, rains warm and black on every garden, and leaves something on the rim. The last wish is an apple.
import * as THREE from 'three';
import { height } from './island.js';
const { sin, cos, min, hypot, atan2, random } = Math, rr = (a, b) => a + random() * (b - a), RIM = .83, QUIET = [6, 7, 8], NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
/** in this order the first time. tint: the smoke, and how strong; give: any one of these will do */
export const WANTS = {
  flower: { tint: [.84, .64, .65, .46], word: 'pink', see: 'The smoke is pink at the edges. It wasn’t yesterday.', key: 'Pink, and a flower next to it. That’s what she drew.', give: [['flower', 3]], label: 'Give it flowers', fx: [[2.4, .5, .6], [2.2, 1.7, .5], [2, 1.4, 1.8], [1.9, .6, 1.6]], cry: 'Pink! Pink!' },
  sweet: { tint: [.84, .74, .50, .46], word: 'yellow', see: 'Yellow smoke today. Like custard.', key: 'Yellow, and berries next to it. Something sweet, then.', give: [['banana', 2], ['berry', 5], ['blueberry', 5], ['pear', 2]], label: 'Give it something sweet', fx: [[2.4, 1.9, .4], [1.2, .2, .7]], cry: 'Yellow! Yellow!' },
  shine: { tint: [.13, .12, .13, .62], word: 'black, with sparks in it', see: 'Black smoke, and sparks in it.', key: 'Black with sparks, and a coin next to it. Expensive taste.', give: [['gold', 3]], label: 'Give it gold', fx: [[3.4, 2.5, .6], [2.8, 1.8, .3]], cry: 'Sparks! Sparks!' },
  apple: { tint: [.56, .73, .50, .50], word: 'pale green', see: 'The smoke is green. Thin, and green, and a bit ashamed of itself.', key: 'Green. That’s the corner that burnt. Forbidden fruit, then.', give: [['apple', 1]], label: 'Give it an apple', fx: [[2.6, .3, .2], [.7, 1.6, .4]], cry: 'Green! Green!' },
};
/** it would not want these, and says so */
const NO = [['fish', 1, 'Give it a fish'], ['meat', 1, 'Give it some meat'], ['carrot', 1, 'Give it a carrot']];
export class Wishes {
  constructor(s) { this.s = s; this.want = null; this.got = {}; this.gift = 0; this.rich = 0; this.last = 0; this.ash = 0; this.pick = 0; this.tk = 0; this.was = 0; this.day_ = 0; }
  get c() { return this.s.c; }
  get V() { return this.c.volcano; }
  get day() { return this.s.diary.page.n; }
  get on() { const n = this.s.diary.ch; return n >= 5 && !QUIET.includes(n); }
  get rim() { return [cos(RIM) * 14.6, sin(RIM) * 14.6, 7]; }
  get gifted() { const a = RIM + .16; return [cos(a) * 14.9, sin(a) * 14.9]; }
  get read() { return !!this.s.lore.read.rim; }
  /** how much faster things grow in black earth */
  get growth() { return this.rich >= this.day ? 2 : 1; }
  // ---- it wants something ----
  next() { const L = Object.keys(WANTS), n = L.find(k => !this.got[k]); if (n) return n; const o = L.filter(k => k !== this.prev); return o[random() * o.length | 0]; }
  start(k = this.next()) {
    const s = this.s, W = WANTS[k]; this.want = this.prev = k; this.last = this.day; this.day_ = this.day; this.pick = 0; s.dirty = true; this.task(this.read ? 'vol_' + k : 'vol_look'); this.stir();
    this.c.toast(W.see, 4200); this.hint = { k, t: 5.2, say: (this.read ? s.flags.wish1 ? W.key : 'Eva’s page from the rim has drawings on the back. His smoke, in colours. I never turned it over.' : 'It wants something. I’d ask, if I knew how. Up there, perhaps.') }; s.flag('wish1'); s.save();
  }
  /** onto today's list, also the second time round */
  task(id) { const D = this.s.diary, L = D.page.also ??= []; delete D.did['n:' + id]; if (!L.includes(id)) L.unshift(id); D.news = true; }
  /** the animals have noticed before she did */
  stir() { const s = this.s, c = this.c, me = c.me(); for (const H of c.herd()) if (H.tame && !H.ridden && hypot(H.pos.x - me.x, H.pos.z - me.z) < 50) { const L = H.motion.life; L.alert = Math.max(L.alert || 0, .9); L.at = { x: 0, y: 130, z: 0 }; setTimeout(() => { if (L.at?.y === 130) L.at = null; }, 6000); } if (s.bird.top) setTimeout(() => this.want && s.bird.squawk(WANTS[this.want].cry), 2600); }
  /** days until it boils over, or null if it will not */
  left() { return this.V.due(this.day); }
  side() { const W = WANTS[this.want], n = this.left(); return W ? `${W.word} smoke. ${n === null ? 'It holds, for now' : n < 1 ? 'Today, or never' : `${NUM[n] || 'many'} day${n > 1 ? 's' : ''}, if it holds`}`.replace(/\. ([a-z])/, (_, a) => '. ' + a.toUpperCase()) : ''; }
  // ---- at the rim ----
  /** true: the big button is taken */
  actions(near, R, l) {
    const s = this.s, [gx, gz] = this.gifted; if (this.gift && hypot(R.x - gx, R.z - gz) < 2.6) { near(gx, gz, 2.6, 'Take the gift', () => this.take()); return true; } if (!this.want || l > 21 || l < 8) return false;
    const L = []; for (const k in WANTS) for (const [i, n] of WANTS[k].give) if ((s.items[i] || 0) >= n) { L.push([k, i, n, WANTS[k].label]); break; } for (const [i, n, t] of NO) if (s.items[i] >= n) L.push(['', i, n, t]);
    if (!L.length) { near(R.x, R.z, 3, 'Look over the edge', () => { s.busy = .6; this.c.toast('It looks back, as far as I can tell. I’ve nothing on me it would want.', 3600); }); return true; }
    const [k, i, n, t] = L[this.pick % L.length]; near(R.x, R.z, 3, t, () => this.give(k, i, n), 0, i); if (L.length > 1) near(R.x, R.z, 3, 'Other gift', () => { this.pick++; this.c.sound.tick(); }, 1, L[(this.pick + 1) % L.length][1]); return true;
  }
  give(k, i, n) {
    const s = this.s, c = this.c, R = c.rider, V = this.V, ok = k === this.want; s.busy = 1.2; R.yaw = atan2(-R.pos.x, -R.pos.z); c.sound.swish(); this.throw_(WANTS[k]?.fx || [[.7, .6, .5]]);
    if (!ok) { setTimeout(() => { V.burp(c.fx, c.sound); this.c.toast(['That wasn’t it. At least it was polite.', 'Back it comes. Not that, then.', 'A smoke ring, and my present with it. No.'][this.nope = ((this.nope ?? -1) + 1) % 3], 3400); }, 1300); return; }
    s.items[i] -= n; this.got[k] = (this.got[k] || 0) + 1; this.want = null; this.gift = k; this.rich = this.day + 3; V.calm(this.day); s.flag('offer'); s.log('offer'); s.dirty = true;
    setTimeout(() => { c.sound.rumble_(2.4, .45); c.toast(k === 'apple' ? 'It went quiet. All of it. Even the birds.' : 'It rumbles, low and long. If it were a horse, I’d say it sighed.', 4200); }, 1500);
    this.soon = { k, t: 7.5 }; s.save();
  }
  /** the answer comes a little later, in the time she plays: a pause does not lose it */
  answer(k) {
    const s = this.s, c = this.c; if (c.weather.auto) c.weather.set('rain'); c.toast(k === 'apple' ? 'And now there’s steam, down at the foot of the mountain. There was never steam there.' : 'Warm rain, and black. My garden will be out of its mind.', 4600); if (k === 'apple') s.spring.open(); else this.task('vol_gift'); s.save();
  }
  throw_(C) { const R = this.c.rider.pos, l = hypot(R.x, R.z) || 1; for (let i = 0; i < 34; i++) this.c.fx.emit(R.x, R.y + 1.3, R.z, -R.x / l * rr(3, 7) + rr(-1, 1), rr(2.5, 5), -R.z / l * rr(3, 7) + rr(-1, 1), .05, 2.6, C[i % C.length], 1, 2.4); }
  take() {
    const s = this.s, k = this.gift, [x, z] = this.gifted; s.busy = .7; s.hands.take(x, height(x, z) + .1, z, () => { if (!this.gift) return; this.gift = 0; s.flag('volgift'); s.lootcard.take(() => { s.add('gold', { flower: 5, sweet: 7, shine: 14, apple: 10 }[k] || 5); s.add('salt', 2); s.add('coal', 2); }, { title: 'What the mountain left' }); this.c.sound.chime(); s.dirty = true; s.save(); });
  }
  stone() { const G = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#15121a', roughness: .12, metalness: .25, emissive: '#ff5a1e', emissiveIntensity: .25, flatShading: true }), [x, z] = this.gifted; for (let i = 0; i < 5; i++) { const a = i * 1.3, e = new THREE.Mesh(new THREE.IcosahedronGeometry(.11 - i * .012, 0).scale(1, .7, 1.2), m); e.position.set(cos(a) * .13 * (i > 0), .06 + (i ? 0 : .05), sin(a) * .13 * (i > 0)); e.rotation.set(i, a, i * .7); e.castShadow = true; G.add(e); } G.position.set(x, height(x, z), z); G.m = m; this.s.group.add(G); return G; }
  // ---- every frame ----
  update(dt, t) {
    const s = this.s, c = this.c, V = this.V; if (!V || !s.diary?.page) return; const W = this.want && WANTS[this.want]; V.wish(W?.tint, this.want === 'shine', dt); if (this.gift || this.G) { const G = this.G ??= this.stone(), me = c.me(); G.visible = !!this.gift && hypot(me.x, me.z) < 90; G.m.emissiveIntensity = .22 + .14 * sin((t || 0) * 1.7); }
    if (this.hint && c.playing() && (this.hint.t -= dt) < 0) { const h = this.hint; this.hint = null; if (this.want === h.k) c.toast(h.say, 5200); } if (this.soon && c.playing() && (this.soon.t -= dt) < 0) { const k = this.soon.k; this.soon = null; this.answer(k); } if ((this.tk -= dt) > 0 || !c.playing() || s.rest) return; this.tk = 1; if (this.got.apple && !s.spring.opened && !this.soon) this.soon = { k: 'apple', t: 4 }; /* an older save, closed too early */ if (V.spent && !this.was && V.spent !== this.was) { this.rich = this.day + 1; this.ash = 1; this.task('vol_ash'); s.dirty = true; } this.was = V.spent || 0; if (this.want && (V.blow || V.spent)) { this.want = null; s.dirty = true; }
    if (this.ash) { const me = c.me(); if (s.farm.P.some(p => hypot(p.x - me.x, p.z - me.z) < 6)) { this.ash = 0; s.flag('ashseen'); c.toast('Ash on every bed, and everything under it has grown. It means well, in its way.', 4400); } }
    if (!this.on) { if (this.want && QUIET.includes(s.diary.ch)) this.want = null; return; } if (this.want) { if (this.read && s.diary.page.also?.includes('vol_look') && !s.diary.page.also.includes('vol_' + this.want)) this.task('vol_' + this.want); if (this.day_ !== this.day) { this.day_ = this.day; const n = this.left(); if (n !== null && n < 3) c.toast(n < 1 ? `Still ${W.word}. I don’t think it will hold another night.` : `The smoke is still ${W.word}. It’s not getting more patient.`, 4200); } return; }
    if (!this.gift && !V.blow && !V.spent && V.mood > .5 && this.day > this.last && !s.panel && !s.open && !s.busy && !s.dogs.raid && !s.pirates?.raid && c.mode() !== 'dive' && !s.rides.run) this.start();
  }
  data() { return { w: this.want || 0, p: this.prev || 0, g: this.got, t: this.gift || 0, r: this.rich, l: this.last, a: this.ash }; }
  load(d) { if (!d || typeof d !== 'object') return; const K = k => WANTS[k] ? k : null; this.want = K(d.w); this.prev = K(d.p); this.gift = K(d.t) || 0; for (const k in WANTS) if (d.g?.[k] > 0) this.got[k] = min(99, d.g[k] | 0); this.rich = +d.r || 0; this.last = +d.l || 0; this.ash = d.a ? 1 : 0; this.day_ = this.last; }
}
