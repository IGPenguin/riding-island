// The cart by the trail, once it has two wheels again. A horse stands between its shafts, led or driven from the seat, and it comes along behind:
// it cannot slide sideways, it cannot turn on the spot, it has a weight, and it says so with every stone in the way.
import * as THREE from 'three';
import { height, offshore, fresh } from './island.js';
import { pathAt, dropShade } from './shade.js';
import { Furrow } from './hitch.js';
import { skill } from './school.js';
import { level } from './bond.js';
import { bodyOf } from './body.js';
import { nature } from './nature.js';
import { CartShape, heapUp, R, W, BED, FRONT, BACK, L, UP, TIP, X, STEP } from './cartshape.js';
import { Aboard } from './aboard.js';
import { Driver } from './driver.js';
import { SYM } from './hud.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, asin, tan, exp, sign, PI } = Math, R_ = Math.random, rr = (a, b) => a + R_() * (b - a), { clamp, lerp } = THREE.MathUtils, damp = (a, b, k, dt) => b + (a - b) * exp(-k * dt), wrap = a => atan2(sin(a), cos(a)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/** where in the horse the shafts hang, how far it may stand askew between them, and how far it steps sideways to bring the cart round */
const ZT = -.12, ASKEW = .055, CROSS = .60;
/** so steep that no horse takes the cart up there, whatever is on it */
const WALL = .48;
/** kilos: the empty cart, and one of each thing. PIECES: how much of the heavy sort goes on it, a whole log counts as the four pieces it gives */
const EMPTY = 105, KG = { log: 29, wood: 3.2, boards: 2.8, stone: 3.6, grass: 1, fronds: 1 }, PIECES = 120, AS = { log: 4, wood: 1, boards: 1, stone: 1 }, ROOM = { log: 12, wood: PIECES, boards: PIECES, stone: PIECES, grass: 60, fronds: 40 };
/** how near it has to stand for what she chops to go straight onto it, and what she takes from a pile in one go */
const REACH = 14, ARMFUL = 30;
const GOODS = Object.keys(KG), WORD = { wood: 'the wood', boards: 'the boards', stone: 'the stones', grass: 'the grass', fronds: 'the leaves' }, JUMPY = { sweet: .7, proud: 1, shy: 1.35, wild: 1.3, dreamy: .5, cheeky: .8 };
/** what it costs to mend it, and what more if she has had boards out of it before */
const NEED = { boards: 5, wood: 2, fronds: 4 }, MORE = 3, NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'], low = w => w.toLowerCase();
/** how hard the ground holds a wheel */
const HOLD = { path: .035, grass: .065, sand: .13, wet: .075, water: .20 };
/** the bed and the wheels, seen from above: half as wide, from, to. And where it meets a fence */
const PLAN = [[.58, BACK - .03, FRONT + .03], [W + .11, -R + .04, R - .04]], RAIL = [[W + .06, .45, .10], [-W - .06, .45, .10], [W + .06, -.45, .10], [-W - .06, -.45, .10], [.46, FRONT, .13], [-.46, FRONT, .13], [0, FRONT, .13], [.46, BACK, .13], [-.46, BACK, .13], [0, BACK, .13]];

export class Cart {
  constructor(s) {
    this.s = s; this.c = s.c; this.is = 0; this.on = null; this.G = {}; this.x = this.z = this.a = 0; this.v = 0; this.y = 0; this.pitch = this.roll = 0; this.lift = 0; this.liftV = 0; this.wh = [0, 0]; this.hw = [0, 0]; this.fly = []; this.piles = []; this.quiet = 0; this.t = 0; this.km = 0; this.aboard = new Aboard(this); this.driver = new Driver(this);
    this.solid = [[.46, .55], [-.55, .55], [1.55, .16, X], [1.55, .16, -X], [2.4, .16, X], [2.4, .16, -X]].map(([z, r, x = 0]) => ({ x: 1e6, z: 1e6, r, cart: 1, at: [x, z] })); this.p = Array.from({ length: 5 }, () => new V()); this.near = []; this.nx = 1e9; this.lay = null; this.last = [null, null];
  }
  get haul() { return this.s.haul; }
  say(t, H, ms) { this.haul.say(t, H, ms); }
  now(k, t, H, wait, ms) { return this.haul.now('cart_' + k, t, H, wait, ms); }
  once(k, t, H, ms) { return this.haul.once('cart_' + k, t, H, ms); }
  /** a place on the cart as it stands on the ground: x beside, z before the axle */
  at(x, z, o) { const s = sin(this.a), c = cos(this.a); return o.set(this.x + c * x + s * z, 0, this.z - s * x + c * z); }
  get kilos() { let k = EMPTY; for (const g of GOODS) k += (this.G[g] || 0) * KG[g]; return k + this.aboard.kilos + this.driver.kilos; }
  get goods() { let n = 0; for (const g of GOODS) n += this.G[g] || 0; return n; }
  get pieces() { let n = 0; for (const k in AS) n += (this.G[k] || 0) * AS[k]; return n; }
  /** the animals it carries, for whoever trades in them: [{ k, A, name }] */
  passengers() { return this.aboard.list(); }
  fits(k) { if (k !== 'grass' && this.aboard.L.length) return 0; return max(0, min((ROOM[k] || 0) - (this.G[k] || 0), AS[k] ? Math.floor((PIECES - this.pieces) / AS[k]) : 1e9)); }
  // ---- a store like the chest ----
  holds(k) { return this.is ? this.G[k] || 0 : 0; }
  /** puts goods on it, { wood: 3 }, and gives back what did not fit */
  stow(goods) { const back = {}; let m = 0; for (const k in goods) { const n = max(0, Math.floor(goods[k]) || 0), q = this.is ? min(n, this.fits(k)) : 0; if (q) { this.G[k] = (this.G[k] || 0) + q; m += q; } if (n > q) back[k] = n - q; } if (m) { this.jolt = .6; this.changed(); } return back; }
  /** takes n of a thing off it: how many there were */
  fetch(k, n = 1) { const m = min(Math.floor(n), this.holds(k)); if (!(m > 0)) return 0; this.G[k] -= m; if (!this.G[k]) delete this.G[k]; this.changed(); return m; }
  changed() { this.load_(); this.s.dirty = true; }
  /** it stands within reach of her, so what comes off her axe can fall onto it */
  get close() { const m = this.c.me(); return this.is && abs(this.v) < .1 && hypot(this.x - m.x, this.z - m.z) < REACH; }
  /** what she has just chopped or broken goes onto it. How much is left for the bag */
  takes(k, n) { if (this.quiet || !AS[k] || !this.c.playing() || !(this.s.swing > 0 || k === 'stone' && n > 2) || !this.close) return n; const m = n - (this.stow({ [k]: n })[k] || 0); if (!m) return n; this.s.gain(k, m); this.c.sound.thud(); this.once('takes', 'Straight onto the cart. My back sends its regards.', this.c.friend() || this.c.horse(), 3600); return n - m; }

  // ---- the wreck ----
  get wreck() { return this.is ? null : this.old ??= this.c.sights.remains?.L.find(P => P.id === 'cart') || null; }
  get cost() { return this.s.done.cart ? { ...NEED, boards: NEED.boards + MORE } : NEED; }
  list() { const n = this.cost, w = (k, one, many) => `${low(NUM[n[k]])} ${n[k] > 1 ? many : one}`; return `${w('boards', 'board', 'boards')}, ${w('wood', 'log', 'logs')} and ${w('fronds', 'palm leaf', 'palm leaves')} to twist into rope`.replace(/^./, m => m.toUpperCase()); }
  mend() {
    const s = this.s, c = this.c, P = this.wreck, n = this.cost; if (!P) return; if (!s.has(n)) { s.flag('cartlist'); return c.toast(`${this.list()}. Then it would roll again.`, 5200); }
    s.busy = 3.2; c.rider.yaw = atan2(P.x - c.rider.pos.x, P.z - c.rider.pos.z); s.tool = null; for (const [t, f] of [[0, 'rustle'], [500, 'chop'], [1000, 'chop'], [1600, 'creak'], [2200, 'chop']]) setTimeout(() => c.sound[f]?.(), t); for (let i = 0; i < 3; i++) setTimeout(() => s.hands.take(P.x, height(P.x, P.z) + .45 + i * .15, P.z, () => c.fx.dust?.(P.x, height(P.x, P.z) + .3, P.z, { x: 0, z: 0 }, 3)), i * 850);
    setTimeout(() => { if (this.is || !s.has(n)) return; s.pay(n); const g = P.G.rotation.y; this.build(P.x, P.z, atan2(cos(g), -sin(g))); s.log('cartmended'); s.flag('cartmended'); c.sound.tada?.(false); s.busy = min(s.busy, .3); c.toast('Two wheels. That makes it a cart again. Now somebody stronger than me.', 5000); this.clear(); s.save(); }, 2700);
  }
  /** the mended one stands where the old one lay, with all that belonged to that taken away */
  build(x, z, a) {
    const P = this.wreck, c = this.c; if (P) { P.G.removeFromParent(); if (P.shade) dropShade(P.shade); const l = this.c.sights.remains.L; l.splice(l.indexOf(P), 1); for (const [u, w] of [[-.7, 0], [.2, 0], [1.1, 0], [-.75, -1.75]]) { const [X_, Z_] = P.w(u, w), i = c.solids.findIndex(o => !o.tree && !o.rock && hypot(o.x - X_, o.z - Z_) < 1e-4); if (i >= 0) c.solids.splice(i, 1); } }
    this.is = 1; this.old = null; this.x = x; this.z = z; this.a = a; this.v = 0; this.S = new CartShape(this.s.group, c.sights.remains); this.S.group.visible = true; this.lay = new Furrow(300); this.s.group.add(this.lay.mesh); c.solids.push(...this.solid); this.load_(); this.lift = 0; this.place(0, 1); this.block(1);
  }
  /** what lies on it, and how that looks */
  load_() { if (this.S) this.S.load(this.G, this.aboard.L.length > 0); }

  // ---- what there is to do ----
  actions(near, R0) {
    if (this.wreck) this.pileActions(near, R0);
    const s = this.s, P = this.wreck, T = this.on, c = this.c; if (P) { near(P.x, P.z, P.r + .6, 'Mend the cart', () => this.mend()); return; } this.pileActions(near, R0); if (!this.is || abs(R0.x - this.x) > 14 || abs(R0.z - this.z) > 14) return; const p = this.p[0];
    if (T) { if (T.p === 'go' && abs(this.v) < .12) for (const e of [1, -1]) { this.at(e * .95, 1.25, p); near(p.x, p.z, 1.25, 'Unhitch the cart', () => this.off()); } }
    else if (!this.haul.on) { this.at(0, 1.9, p); const H = this.mate(); if (H) near(p.x, p.z, 2.3, 'Hitch the cart', () => this.hitch(H)); }
    if (abs(this.v) > .1 || T && T.p !== 'go') return; if (this.aboard.actions(near)) return; this.at(0, BACK - .45, p); const k = this.most(); if (k) near(p.x, p.z, 1.45, `Load ${WORD[k]}`, () => { this.loadT = c.time(); this.put(k); }, 0, k); if (this.goods && !(c.time() - this.loadT < 1.6)) /* one tap too many must not throw it all off again */ near(p.x, p.z, 1.25, this.box ? 'Unload into the chest' : 'Unload the cart', () => this.unload(), k ? 1 : 0);
    if (this.fits('log') > this.fly.length && this.close) { const l = this.loose_(); if (l.length) for (const q of l) { const g = q.G.position; near(lerp(g.x, R0.x, .35), lerp(g.z, R0.z, .35), 1.6, l.length > 1 ? 'Load the logs' : 'Load the log', () => this.logs(q)); } }
  }
  /** the big button in the saddle, when the two of them stand in front of it: she gets down for that */
  ride() { const H = this.c.ridden(); if (!this.is || this.on || this.haul.on || !H?.tame || H.age < 3 || H.speed > .1 || abs(this.v) > .1) return null; const p = this.at(0, 2.6, this.p[1]); return hypot(H.pos.x - p.x, H.pos.z - p.z) < 2.6 ? this.ra ??= { label: 'Hitch the cart', run: () => { this.then = this.c.ridden(); this.c.getOff(); } } : null; }
  /** who would pull it: a grown horse of hers that stands about, best the one on the rope */
  mate() { let b = null, m = 10; const p = this.at(0, 2.4, this.p[1]); for (const H of this.c.herd()) { if (!H.tame || H.age < 3 || H.ridden || H.huff > 0 || H.act?.k === 'stall' || H.air || H.swim > .3) continue; const d = hypot(H.pos.x - p.x, H.pos.z - p.z) - (H.lead && !H.lead.tie ? 4 : 0) - (H.tk?.k ? 1 : 0); if (d < m) { m = d; b = H; } } return b; }
  /** of the things in the bag the one that weighs most, all of it together */
  most() { let b = null, m = 5; for (const k in WORD) { const n = this.s.items[k] | 0; if (n * KG[k] > m && n > 2 && this.fits(k) > 0) { m = n * KG[k]; b = k; } } return b; }
  put(k) { const s = this.s, p = this.at(0, BACK + .3, this.p[0]); s.busy = .5; s.hands.take(p.x, this.y + BED + .1, p.z, () => { const n = s.items[k] | 0, left = this.stow({ [k]: n })[k] || 0; s.items[k] = left; this.c.sound[AS[k] ? 'thud' : 'rustle'](); s.dirty = true; s.save(); }, 'give'); }
  /** the pieces of felled trunks that lie about within reach */
  loose_() { const l = []; for (const L_ of this.s.down || []) for (const q of L_.parts) if (q.kind === 'log' && q.free && !q.got && q.t > .3 && hypot(q.G.position.x - this.x, q.G.position.z - this.z) < REACH) l.push(q); return l; }
  /** whole logs, over the tailboard with them: this one, and then the others */
  logs(first) {
    const s = this.s, l = [first, ...this.loose_().filter(q => q !== first)].slice(0, this.fits('log') - this.fly.length); s.busy = .7; l.forEach((q, i) => { q.got = true; const G = q.G, p = G.position; this.fly.push({ G, t: -i * .45, x: p.x, y: p.y, z: p.z, a: G.rotation.y }); }); const p = first.G.position; s.hands.take(p.x, p.y + .1, p.z, () => this.c.sound.creak?.());
    this.once('log', 'As it is, onto the cart. At home that’s three boards. Out here it’s firewood.', this.haul.last || this.c.friend() || this.c.horse(), 4600);
  }
  get box() { const p = this.at(0, BACK - .5, this.p[1]); return this.s.chest?.near?.(p.x, p.z, 8) || null; }
  /** everything off in one go: into a chest close by, else on a tidy pile beside it. At home logs become boards at last */
  unload() {
    const s = this.s, p = this.at(0, BACK + .3, this.p[0]); s.busy = .7; s.hands.take(p.x, this.y + BED + .1, p.z, () => {
      const G = this.G, n = G.log | 0, home = this.haul.home(this.x, this.z), box = this.box; this.G = {}; this.load_(); this.c.sound.thud(); this.jolt = .7; let H = {}, heavy = 0; this.quiet = 1; for (const k in WORD) if (G[k]) { if (AS[k]) H[k] = G[k]; else s.add(k, G[k]); } if (n) { H.wood = (H.wood || 0) + n; if (home) { H.boards = (H.boards || 0) + n * 3; this.c.sound.chop(); } } if (box) H = s.chest.stow(box, H) || {}; for (const k in H) heavy += H[k];
      if (heavy > 0) { if (heavy <= 8) for (const k in H) s.add(k, H[k]); else this.pile(H); } this.quiet = 0; if (n && home) { s.log('cartload', n); this.once('home', `${NUM[min(8, n)]} logs in one go, and I walked beside them with my hands in my pockets.`, this.c.friend() || this.c.horse(), 4400); } else if (n) this.now('field', 'Firewood, then. At home I’d have got boards out of it.', this.c.horse(), 200, 3600); s.dirty = true; s.save();
    });
  }

  // ---- what has been unloaded ----
  /** on the ground beside the cart, or on the pile that is there already */
  pile(goods) {
    let q = this.piles.find(q => hypot(q.x - this.x, q.z - this.z) < 5); if (!q) { let x = 0, z = 0; for (const [u, w] of [[2.0, -.6], [-2.0, -.6], [2.0, -2.8], [-2.0, -2.8], [0, -3.4], [3.2, 1]]) { const p = this.at(u, w, this.p[2]); x = p.x; z = p.z; if (offshore(x, z) < -2 && fresh(x, z) > .6 && !this.c.solids.some(o => o.r > 0 && !o.cart && hypot(o.x - x, o.z - z) < o.r + 1.1) && !this.s.ranch.segs.some(g => this.s.ranch.dist(g, { x, z }) < 1)) break; } q = this.heap(x, z, this.a, {}); } for (const k in goods) q.stow({ [k]: goods[k] }); return q;
  }
  heap(x, z, a, G) {
    const s = this.s, O = new THREE.Group(), e = .8, h = (u, w) => height(x + cos(a) * u + sin(a) * w, z - sin(a) * u + cos(a) * w), T = this; O.position.set(x, height(x, z) + .015, z); O.rotation.set(-atan2(h(0, e) - h(0, -e), 2 * e), a, atan2(h(e, 0) - h(-e, 0), 2 * e), 'YXZ'); s.group.add(O); const solid = { x, z, r: .55, pile: 1 }; this.c.solids.push(solid);
    const q = { x, z, a, G, O, holds: k => G[k] || 0, stow(g) { for (const k in g) if (g[k] > 0) G[k] = (G[k] || 0) + g[k]; q.show(); return {}; }, fetch(k, n = 1) { const m = min(Math.floor(n), G[k] || 0); if (!(m > 0)) return 0; G[k] -= m; if (!G[k]) delete G[k]; q.show(); return m; }, show() { s.dirty = true; if (Object.keys(G).length) return heapUp(O, G, 1); heapUp(O, {}); O.removeFromParent(); const i = T.c.solids.indexOf(solid), j = T.piles.indexOf(q); if (i >= 0) T.c.solids.splice(i, 1); if (j >= 0) T.piles.splice(j, 1); } }; this.piles.push(q); if (Object.keys(G).length) q.show(); return q;
  }
  /** what lies here for whatever is built close by: the chest asks for it */
  get stores() { const m = this.c.me(); return [...(this.is && !(abs(this.v) > .1) && hypot(this.x - m.x, this.z - m.z) < 12 ? [this] : []), ...this.piles.filter(q => hypot(q.x - m.x, q.z - m.z) < 12)]; }
  pileActions(near, R0) { for (const q of this.piles) { if (abs(q.x - R0.x) > 3 || abs(q.z - R0.z) > 3) continue; let b = null; for (const k in q.G) if (!b || q.G[k] > q.G[b]) b = k; if (b) near(q.x, q.z, 1.9, `Take ${WORD[b]}`, () => { const s = this.s; if (s.carry.full(b, 1)) return; s.busy = .5; s.hands.take(q.x, height(q.x, q.z) + .3, q.z, () => { const n = q.fetch(b, min(ARMFUL, s.carry.room(b))); this.quiet = 1; if (n) s.add(b, n); this.quiet = 0; this.c.sound.thud(); s.save(); }); }); } }

  // ---- hitching up ----
  /** room for a horse in front of it, if it stood that way */
  free(a) { const s = sin(a), c = cos(a), y = height(this.x, this.z); for (const d of [2.4, 4.0, 5.4]) { const x = this.x + s * d, z = this.z + c * d; if (abs(height(x, z) - y) > d * .42 || this.c.surface(x, z).water - height(x, z) > .5 || this.c.solids.some(o => o.r > 0 && !o.cart && hypot(o.x - x, o.z - z) < min(o.r, o.tree ? .5 : o.r) + .72) || this.s.ranch.segs.some(q => this.s.ranch.dist(q, { x, z }) < .8)) return false; } return true; }
  hitch(H) {
    const s = this.s, b = bodyOf(H); if (this.on || this.haul.on) return; s.touchHorse?.(H); const no = b.st ? 'Not on three legs. First the hoof.' : H.fed < .08 ? 'NAME is too hungry for that.' : b.hot > .85 ? 'NAME is still steaming. First a walk.' : H.uBelly?.value > .30 ? 'Not with that belly between the poles. After the foal.' : ''; if (no) return this.say(no, H);
    let a = null; for (const d of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, PI]) if (this.free(this.a + d)) { a = this.a + d; break; } if (a === null) return this.say('No room for NAME anywhere round it.', H);
    this.on = { H, p: 'come', t: 0, w: 0, led: !!H.lead, to: a, turn: abs(wrap(a - this.a)) > .01, air: 1, fret: 0, rest: 0, run: 0, met: 0, q: 0, up: 0, no: 0, rv: 0, st: 0, keep: 0 }; if (H.lead) s.leads.free(H.lead, true); if (H.act) s.nature.end(H); H.comeT = 0; H.arrived = 0; H.graze = 0; this.give(H); this.c.sound.rustle(); this.haul.last = H; if (this.on.turn) this.now('turn', 'I’ll turn it round first. Empty, it’s only a wheelbarrow with ideas.', H, 300, 3800); else if (!s.flags.cart_h1) { s.flag('cart_h1'); this.say('Backwards, NAME. Between the poles. I know. I know.', H, 3600); }
  }
  give(H) { this.s.nature.give(H, { k: 'own', cart: 1, T: 1e9, far: 2, thru: 1, f: (h, A, dt) => this.stand(h, A, dt) }); }
  /** what the horse does between the shafts, or on its way there, while nobody leads or rides it */
  stand(H, A, dt) {
    const T = this.on, N = this.s.nature; if (!T || T.H !== H) { N.end(H); return [0, null]; } if (T.p === 'go') { A.gz = T.rest > 9 && T.fret < .1 && H.turf && (H.fed ?? 1) < .7 ? 1 : 0; return [0, null]; } if (T.p !== 'come' || T.turn) return [0, null];
    // round it, never through it, then turned about and back between the poles
    const fx = sin(this.a), fz = cos(this.a), dx = H.pos.x - this.x, dz = H.pos.z - this.z, al = dx * fx + dz * fz, la = dx * fz - dz * fx, G = L - ZT, F = G + 2.7; A.thru = al > 3.4 || T.w > 1 ? 1 : 0;
    if (!T.w) { T.w = al < 3.6 && abs(la) < 2.2 || al < F - 1 ? 1 : 2; T.sd = la > 0 ? 1 : -1; } if (T.w === 1) { const n = al < F - 1.2 && (abs(la) < 1.6 || al < 0) ? al < -1.6 && abs(la) < 1.8 ? [-1.2, 2.3] : [F - .6, 2.3] : null, q = n && N.go(H, this.x + fx * n[0] + fz * T.sd * n[1], this.z + fz * n[0] - fx * T.sd * n[1], .8, 1.9); if (q && al < F - 1.1) return q; T.w = 2; }
    if (T.w === 2) { const q = N.go(H, this.x + fx * F, this.z + fz * F, .16, 1.5); if (q && T.t < 34) return [max(.35, q[0]), q[1]]; T.w = 3; T.u = 0; } T.u += dt; const o = wrap(this.a - H.yaw); if (T.w === 3) { H.pivot = 1; if (abs(o) > .05 && T.u < 6) return [0, this.a]; T.w = 4; T.u = 0; H.pivot = 0; H.motion.life.hark = -1; }
    if (al > G + .02 && T.u < 12) { H.bk = al - G > .3 ? .62 : .30; H.sl = clamp(-la * 1.6, -.25, .25); return [0, this.a + clamp(la * .3, -.05, .05)]; } H.sl = 0; T.p = 'tie'; T.t = 0; T.hx = H.pos.x; T.hz = H.pos.z; T.hy = H.yaw; return [0, null];
  }
  /** she lifts the shafts, and ties what has to be tied */
  tie(dt) {
    const T = this.on, s = this.s, c = this.c, M = c.rider, H = T.H; if (c.mode() !== 'walk') return this.cancel(); T.sd2 ??= wrap(atan2(M.pos.x - this.x, M.pos.z - this.z) - this.a) > 0 ? 1 : -1; const p = this.at(T.sd2 * 1.02, L - .25, this.p[0]), x = p.x - M.pos.x, z = p.z - M.pos.z, d = hypot(x, z); H.speed = 0;
    { const G = this.at(0, L - ZT, this.p[1]), k = min(1, dt * 3); H.pos.x += (G.x - H.pos.x) * k; H.pos.z += (G.z - H.pos.z) * k; H.yaw += wrap(this.a - H.yaw) * k; } s.busy = max(s.busy, .3); if (!T.go) { if (d > 6 || T.t > 9) return this.cancel('NAME waits between the poles, and I am somewhere else.'); if (d > .25 && T.t < 8) { M.yaw += wrap(atan2(x, z) - M.yaw) * min(1, dt * 9); M.speed = min(1.7, .5 + d * 2); return; } T.go = 1; T.t = 0; M.speed = 0; }
    M.pos.x += x * min(1, dt * 6); M.pos.z += z * min(1, dt * 6); M.yaw += wrap(this.a - T.sd2 * PI / 2 - M.yaw) * min(1, dt * 9); M.speed = 0; const q = this.at(T.sd2 * X, L, this.p[1]); if (!T.n) { T.n = 1; s.hands.take(q.x, this.y + .15, q.z, () => c.sound.creak?.()); } if (T.t > .25) this.lift = min(1, this.lift + dt * 1.5); if (T.t > 1.0 && T.n < 2) { T.n = 2; T.k = 1; s.hands.take(q.x, this.y + UP, q.z, () => c.sound.leather?.(3)); } if (T.t > 1.7 && T.n < 3) { T.n = 3; s.hands.take(q.x, this.y + UP + .15, q.z, () => c.sound.leather?.(2)); }
    if (T.t < 2.3) return; T.p = 'go'; T.t = 0; T.rest = 0; this.lift = 1; this.block(); if (H.act?.cart) H.act.t = 0; if (T.led || s.items.lasso) s.leads.take(H, true); s.log('carthitch', H.name); s.dirty = true; if (this.haul.tow(H) < .35) this.once('first', 'Slowly now, NAME. It rattles. It means nothing by it.', H, 4200); else if (!s.flags.cart_how) { s.flag('cart_how'); this.say('I walk ahead, NAME brings the cart. Or I climb on the front board, and only NAME walks.', H, 4400); } s.save();
  }
  cancel(t) { const T = this.on; if (!T) return; this.on = null; const H = T.H; H.pivot = 0; H.sl = H.bk = 0; if (H.act?.cart) this.s.nature.end(H); this.S.kit.hide(); this.block(1); if (t) this.say(t, H); if (T.led && this.c.mode() === 'walk' && !H.lead) this.s.leads.take(H, true); }
  /** why: nothing: she undid it; 'slip': the pin let go by itself; 1: nobody saw it */
  off(why) {
    const T = this.on; if (!T) return; const { H } = T, s = this.s, c = this.c, l = H.motion.life; this.on = null; this.haul.last = H; this.driver.lose(why !== 'slip'); H.board = 0; this.S.kit.hide(); l.towW = 0; l.at = null; l.alertW = 0; l.hark = -1; H.pin = 0; H.sl = 0; H.bk = 0; if (H.act?.cart) s.nature.end(H); s.dirty = true; this.hush(); this.block(1); if (why === 1) { this.lift = 0; this.v = 0; return; } if (why === 'slip') { H.pos.x += sin(H.yaw) * .1; return; } c.sound.leather?.(3); c.sound.creak?.();
    if (c.mode() === 'walk') { const p = this.at(sign(cos(this.a) * (c.rider.pos.x - this.x) - sin(this.a) * (c.rider.pos.z - this.z)) * X, L, this.p[0]); s.busy = .4; s.hands.take(p.x, this.y + UP, p.z, null); }
    // and it walks out from between the poles
    if (H.lead) H.lead.cart = 0; if (!H.ridden) { if (H.lead) s.leads.free(H.lead, true); const x = H.pos.x + sin(this.a) * 3, z = H.pos.z + cos(this.a) * 3; if (this.free(this.a)) s.nature.give(H, { k: 'own', T: 7, thru: 1, f: h => s.nature.go(h, x, z, .3, 1.3) || (s.nature.end(h), h.arrived = 8, [0, null]) }); }
    if (T.met > 12) { l.lickW = 1; setTimeout(() => { l.lickW = 0; }, 2400); H.motion.do('shake'); s.nature.kind(H, .5); s.bond.add(H, 2, 'schoolpull', 60); if (T.met > 60) s.hbook.write(H, 'Brought the cart along, and never once kicked it.'); } s.save();
  }

  // ---- how the horse goes in front of it ----
  /** asked before the horse takes a step, whoever told it to: how fast, which way, how much of it sideways or backwards */
  steer(H, want, dir, dt, opt) {
    const T = this.on; if (!T || T.H !== H || T.p !== 'go') return [want, dir, opt]; const a = this.a, mine = H.ridden; if (!mine && dir !== null && want > .25) dir = this.round(T, H, dir, dt); const e = dir === null ? 0 : wrap(dir - a), v = H.speed; T.want = want; if (T.no > 0) { T.no -= dt; T.rv = 0; return [max(0, v - 3 * dt), a, { brake: 3 }]; }
    // she stands still, or walks along the cart: it need not turn round after her
    if (H.lead && !H.lead.tie && this.c.mode() === 'walk') { const M = this.c.rider.pos, al = (M.x - H.pos.x) * sin(a) + (M.z - H.pos.z) * cos(a), d = hypot(M.x - H.pos.x, M.z - H.pos.z); if (al < .55 && d < (T.behind ? 5.1 : 4.7)) { want = 0; T.behind = 1; } else T.behind = 0; }
    if (H.lead?.tie) want = 0; const go = want > .25;
    // backwards: she pulls back and holds it, or nothing goes forward any more
    if (mine ? go && abs(e) > 2.15 : T.rv > 0 && go) { if (!mine) T.rv -= dt; if (v > .25) return [max(0, v - this.brake(T) * dt), a, { brake: 6 }]; T.bt = (T.bt || 0) + dt; if (T.bt < .22) return [0, a, {}]; const g = mine ? wrap(dir - a - PI) : clamp(e, -.6, .6); T.back = 1; if (T.jam > 0) T.jam -= dt; return [0, a, { bk: .68, sl: T.jam > 0 ? 0 : clamp(g * 1.2, -.58, .58) }]; } T.bt = 0; T.back = 0;
    if (!go) { T.st = 0; return [want < .05 ? max(0, v - this.brake(T) * dt) : want, a, { brake: 6 }]; }
    let top = this.top(T); top = min(top, lerp(4.4, 1.35, ss(.22, .95, abs(e)))); if (T.stop > 0) { T.stop -= dt; top = 0; } if (T.shy > 0) top = min(top, 2.6); if (T.jam > 0) { T.jam -= dt; top = min(top, .45); } if (this.barred(H)) top = 0; const to = min(want, top);
    if (!mine) { if (abs(this.v) < .08 && T.q < 1.02) { if ((T.st += dt) > 1.3) { T.st = 0; T.rv = 2.4 + .5 * min(3, T.n_ = (T.keep > -5 ? T.n_ || 0 : 0) + 1); if (abs(e) > .3) { T.sg = sign(e); T.keep = T.rv + 4; } } } else T.st = max(0, T.st - dt); }
    const d = clamp(e * 1.15, -CROSS, CROSS) * (T.jam > 0 ? mine ? .3 : 0 : 1), sl = clamp(v * tan(d), -min(1.05, 3.4 / max(v, .8)), min(1.05, 3.4 / max(v, .8))) * ss(.08, .5, v), q = min(T.q, 1), up = (1.75 - 1.25 * q) / (1 + this.kilos / 900), w = to > v ? min(to, v + up * dt) : max(to, v - this.brake(T) * dt);
    return [to > 0 && v < .15 ? max(w, .16) : w, a + clamp(e, -ASKEW, ASKEW) + sl / L / 3.2, { sl, boost: 1.5 }];
  }
  /** nobody on its back to steer: it looks where the wheels will have to pass, and once it has chosen a side of a palm it stays with it */
  round(T, H, to, dt) {
    const e = wrap(to - this.a), big = abs(e) > (T.sg ? .9 : 1.25) || T.keep > 0 && abs(e) > .3; T.keep -= dt; if (!big) T.sg = 0; if ((T.lk = (T.lk || 0) - dt) > 0) return big && T.sg ? this.a + T.sg * 1.2 : to + (T.dg || 0); T.lk = .2; const x = H.pos.x, z = H.pos.z, N = T.N ??= []; N.length = 0; for (const o of this.c.solids) if (o.r > 0 && !o.cart && !(o.hTop < .2) && abs(o.x - x) < 7 + o.r && abs(o.z - z) < 7 + o.r) N.push(o); let b = 0, m = 1e9;
    const cost = (a, far) => { const s = sin(a), c = cos(a); let k = 0; for (const o of N) { const f = (o.x - x) * s + (o.z - z) * c, l = abs((o.x - x) * c - (o.z - z) * s), w = (o.tree ? min(o.r, .32) : o.r) + 1.05; if (f > -.8 && f < far && l < w) k += (1.8 - max(0, f) * .2) * (l < w - .3 ? 1.5 : .6); } return k; };
    // turning right about takes a while: one side, the emptier one, and no second thoughts
    if (big) { T.dg = 0; if (!T.sg) T.sg = abs(e) < 2 ? sign(e) : cost(this.a + .7, 5) + cost(this.a + 1.4, 5) + (PI - e) * .2 < cost(this.a - .7, 5) + cost(this.a - 1.4, 5) + (PI + e) * .2 ? 1 : -1; return this.a + T.sg * 1.2; }
    for (let i = 0; i < 13; i++) { const d = (i % 2 ? 1 : -1) * ((i + 1) >> 1) * .22, k = cost(to + d, 6.5) + abs(d) * .55 + ((T.dg || 0) * d < -.01 ? .7 : 0); if (k < m - 1e-6) { m = k; b = d; } } T.dg = b; return to + b;
  }
  nojump() { return false; }
  /** a load wants to go on, and downhill more so */
  brake(T) { return max(.75, (3.4 + 3 * T.up) / (1 + (this.kilos - EMPTY) / 420)); }
  /** what this horse can do with this load, here */
  top(T) { return T.q > 1.02 ? T.cant ? 0 : clamp(.60 - .15 * T.q, .26, .45) /* one step at a time, but it goes */ : clamp(4.7 - 4.4 * T.q, .6, 4.4) * (T.up < -.16 ? .62 : 1) * lerp(.55, 1, ss(0, .3, T.air)) * (this.c.surface(this.x, this.z).water > height(this.x, this.z) + .25 ? .6 : 1); }
  /** a log or a fence across the way, and water that is too deep for it */
  barred(H) {
    const T = this.on; if ((T.bT = (T.bT || 0) - 1) > 0) return T.bar; T.bT = 4; T.bar = 0; const fx = sin(H.yaw), fz = cos(H.yaw), p = this.p[2], q = this.p[3], far = 1.25 + H.speed * .45; for (const G of this.c.logs()) { const u = G.userData, h = (u.half || 1) + .5; if (u.fence?.open || abs(G.position.x - H.pos.x) > h + 3 || abs(G.position.z - H.pos.z) > h + 3) continue; G.worldToLocal(p.set(H.pos.x, G.position.y, H.pos.z)); G.worldToLocal(q.set(H.pos.x + fx * far, G.position.y, H.pos.z + fz * far)); if (p.z * q.z < 0 && abs(p.x + (q.x - p.x) * p.z / (p.z - q.z)) < h) { T.bar = 1; this.now('bar', 'Not over that, with a cart behind us. Back a bit, and round.', H, 40, 3400); return 1; } }
    const x = H.pos.x + fx * 1.7, z = H.pos.z + fz * 1.7, S = this.c.surface(x, z), d = S.water - S.h; if (d > .62 && d > (H.depth || 0) + .02) { T.bar = 1; this.now('deep', 'NAME stops. Any deeper and the cart is a boat, and it isn’t one.', H, 30, 3600); }
    const g = (S.h - height(H.pos.x, H.pos.z)) / 1.7; if (abs(g) > .66) { T.bar = 1; this.now('cliff', g > 0 ? 'That’s a wall, says NAME, not a way.' : 'Not down there, with that behind us.', H, 30, 3200); } return T.bar;
  }

  // ---- every frame ----
  update(dt) {
    if (!this.is) this.s.carry.piles();
    this.t += dt; if (!this.late) { this.late = 1; this.settle(); this.s.chest?.more?.push(() => this.stores); } this.hint(dt); if (!this.is) return; this.aboard.update(dt); const c = this.c, s = this.s, me = c.me(), d = hypot(this.x - me.x, this.z - me.z), S = this.S; if (this.lay) this.lay.update(); for (const q of this.piles) q.O.visible = hypot(q.x - me.x, q.z - me.z) < 120; if (!this.on && d > 170) { S.group.visible = false; return; } S.group.visible = true; const T = this.on;
    if (T) { T.t += dt; const H = T.H; if (!c.herd().includes(H) || s.rest) return void this.off(1);
      if (T.p === 'come') { if (T.turn) { const o = wrap(T.to - this.a); this.a += clamp(o, -dt * .9, dt * .9); this.lift = damp(this.lift, .55, 4, dt); this.wh[0] += dt * W / R * sign(o); this.wh[1] -= dt * W / R * sign(o); if (abs(o) < .02) { T.turn = false; T.t = 0; } } else this.lift = max(0, this.lift - dt * 1.4); if (c.mode() !== 'walk' || !H.act?.cart || T.t > 40 || hypot(H.pos.x - this.x, H.pos.z - this.z) > 26) this.cancel(T.t > 40 ? 'NAME would rather stand somewhere else.' : ''); else this.block(1); }
      else if (T.p === 'tie') this.tie(dt); else this.pull(T, dt); } else this.loose(dt);
    if (this.fly.length) this.land(dt); this.place(dt); this.aboard.frame(); this.driver.sit(dt); if (this.then && c.mode() === 'walk') { const H = this.then; this.then = null; this.hitch(H); } if (this.on?.p === 'go' || this.on?.k) { if (this.on.H.root.visible) S.kit.draw(this.on.H, S.body); else S.kit.hide(); } this.noise(dt, d); this.feed(dt);
  }
  pull(T, dt) {
    const { H } = T, s = this.s, c = this.c; H.board = (STEP[1] + .10 - L + ZT) / H.size; H.boardUp = this.driver.on ? 0 : .25; if (!H.ridden && !H.lead && !H.act?.cart && !(H.flee > 0)) { if (H.act) s.nature.end(H); this.give(H); } if (H.lead) { H.lead.cart = 1; if (H.act?.cart) H.act.t = 0; }
    if (H.flee > 0 || H.scare > 1 || s.body.toss?.H === H || H.swim > .45 || H.air && H.vy > 1) { const w = H.swim > .45; this.off('slip'); s.nature.show(H, '!'); return this.say(w ? 'Too deep. I pulled the pin before it pulled us under.' : 'The pin let go, as it should. Somebody was in a hurry.', H); }
    if (H.comeT > 0) { H.comeT = 0; H.bell = null; c.sound.nicker?.(.7); H.motion.do('nod'); this.now('tied', 'NAME would love to. There is a cart behind HIM.', H, 20); }
    // the shafts go where the horse goes; the axle follows them and never slides
    let px = H.pos.x + sin(H.yaw) * ZT, pz = H.pos.z + cos(H.yaw) * ZT, dx = px - this.x, dz = pz - this.z, l = hypot(dx, dz); if (abs(l - L) > 1.2) return this.off(1); const a0 = this.a, x0 = this.x, z0 = this.z; let a = atan2(dx, dz); { const m = 1.1 * dt; a = a0 + clamp(wrap(a - a0), -m, m); } this.a = a; this.x = px - sin(a) * L; this.z = pz - cos(a) * L; { const o = wrap(H.yaw - a); if (abs(o) > ASKEW) H.yaw = a + sign(o) * ASKEW; }
    this.bump(T, dt); const f = (this.x - x0) * sin(a) + (this.z - z0) * cos(a); this.roll_(f, wrap(this.a - a0), dt); this.v = damp(this.v, f / max(dt, 1e-4), 14, dt); this.km += abs(f); this.feel(T, dt); if (this.on !== T) return; if (abs(f) > 1e-4) this.gates(H); this.block();
  }
  /** each wheel turns as far as it has come: the outer one more, the inner one less */
  roll_(f, w, dt) { for (const i of [0, 1]) { const m = f - (i ? -1 : 1) * W * w; this.wh[i] += m / R; if (dt) this.track(i, abs(m)); } }
  /** trunks, rocks, posts, logs. It is pushed aside with the horse, and what it meets head on stops it */
  bump(T, dt) {
    const c = this.c, H = T?.H, N = this.near; if (hypot(this.x - this.nx, this.z - this.nz) > .7 || (this.nt = (this.nt || 0) - dt) < 0) { this.nx = this.x; this.nz = this.z; this.nt = 1.5; N.length = 0; for (const o of c.solids) if (o.r > 0 && !o.cart && abs(o.x - this.x) < o.r + 3 && abs(o.z - this.z) < o.r + 3 && !(o.hTop < .2)) N.push(o); this.L_ = c.logs().filter(G => !G.userData.fence && abs(G.position.x - this.x) < G.userData.half + 4 && abs(G.position.z - this.z) < G.userData.half + 4); }
    let X_ = 0, Z_ = 0, hard = 0; const p = this.p[2], q = this.p[3], fx = sin(this.a), fz = cos(this.a), hit = (nx, nz, d) => { if (d > hypot(X_, Z_)) { X_ = nx * d; Z_ = nz * d; } hard = max(hard, abs(nx * fx + nz * fz)); };
    for (const o of N) { const m = o.tree ? min(o.r, .32) : o.r, ex = o.x - this.x, ez = o.z - this.z, lx = ex * fz - ez * fx, lz = ex * fx + ez * fz; for (const [w, z0, z1] of PLAN) { const cx = clamp(lx, -w, w), cz = clamp(lz, z0, z1); let ux = cx - lx, uz = cz - lz, d = hypot(ux, uz), e = m - d; if (e <= 0) continue; if (d < 1e-4) { const a = w - abs(lx), b = lz - z0, c_ = z1 - lz, k = min(a, b, c_); ux = k === a ? -sign(lx || 1) : 0; uz = k === a ? 0 : k === b ? 1 : -1; e = m + k; d = 1; } ux /= d; uz /= d; hit(ux * fz + uz * fx, -ux * fx + uz * fz, e); T && (T.hit = o); } }
    for (const [x, z, r] of RAIL) { this.at(x, z, p); const x0 = p.x, z0 = p.z; if (this.s.ranch.segs.length + this.s.stable.L.length && this.s.ranch.block(p, r + .02)) { const ex = p.x - x0, ez = p.z - z0, d = hypot(ex, ez); if (d > 1e-4) hit(ex / d, ez / d, d); } if (!this.L_.length) continue; this.at(x, z, p); for (const G of this.L_) { p.y = G.position.y; G.worldToLocal(q.copy(p)); if (abs(q.x) < G.userData.half && abs(q.z) < r + .16) { const e = (r + .16 - abs(q.z)) * (q.z < 0 ? -1 : 1), n = this.p[4].set(0, 0, 1).transformDirection(G.matrixWorld); hit(n.x * sign(e), n.z * sign(e), abs(e)); } } }
    const d = hypot(X_, Z_); if (d < 1e-4) return; const k = min(1, .06 / d + .35); this.x += X_ * k; this.z += Z_ * k; if (!H) { this.v = 0; return; } H.pos.x += X_ * k; H.pos.z += Z_ * k; if (hard > .55) { if (H.speed > 1) { c.sound.thud(); c.input.rumble(.3, 90); this.jolt = .6; } H.speed *= exp(-9 * dt); T.jam = .5; T.jt = (T.jt || 0) + dt; if (T.jt > .7 && H.ridden) this.now('jam', T.hit?.tree ? 'A wheel is caught on a palm. Back a bit, and round it.' : 'Caught on something. Back a bit, and round it.', H, 25, 3400); } else T.jt = 0;
  }
  /** a gate stays open until the cart is through as well */
  gates(H) { for (const q of this.s.ranch.segs) if (q.gate && (q.auto || H.ridden) && !q.ring && abs(q.G.position.x - this.x) < 6 && abs(q.G.position.z - this.z) < 6) { const d = this.s.ranch.dist(q, this); if (H.ridden && !q.open && this.s.ranch.dist(q, H.pos) < 3.4) { q.open = q.auto = true; this.c.sound.creak(); } if (d < 3.4 && (q.open || q.auto || d < 2.6)) q.open = q.auto = true; } }
  /** nobody in front of it: it rolls out, comes down on its shafts, and stays where it is */
  loose(dt) {
    if (abs(this.v) > .02) { const f = this.v * dt; this.x += sin(this.a) * f; this.z += cos(this.a) * f; this.roll_(f, 0, dt); this.v -= sign(this.v) * min(abs(this.v), (this.lift > .02 ? 1.4 : 5) * dt); this.bump(null, dt); this.block(1); } else this.v = 0;
    if (!this.dn && (this.bt_ = (this.bt_ || 0) - dt) < 0) { this.bt_ = .5; this.block(1); }
    if (this.lift > 0) { this.liftV += 6.5 * dt; this.lift -= this.liftV * dt; if (this.lift <= 0) { this.lift = 0; const p = this.at(0, TIP - .2, this.p[0]); this.c.sound.thud(); this.jolt = .6; this.c.fx.dust?.(p.x, height(p.x, p.z), p.z, { x: 0, z: 0 }, 3); this.block(1); } } else this.liftV = 0;
  }
  /** where nobody walks through it. The poles count only while they lie on the ground */
  block(down) { const p = this.p[4]; if (down) { this.at(0, 2.2, p); down = !this.on && !this.c.herd().some(H => abs(H.pos.x - p.x) + abs(H.pos.z - p.z) < 5 && hypot(H.pos.x - p.x, H.pos.z - p.z) < 2.6); } this.dn = down; this.solid.forEach((o, i) => { if (i > 1 && !down) { o.x = o.z = 1e6; return; } this.at(o.at[0], o.at[1], p); o.x = p.x; o.z = p.z; }); }
  /** how high the ground is under a wheel, with the small stones that no map knows of */
  under(i) { const p = this.at((i ? -1 : 1) * W, 0, this.p[4]), y = height(p.x, p.z), d = this.wh[i] * R, k = pathAt(p.x, p.z) > .5 ? .35 : 1; return y - .014 + k * (.011 * sin(d * 3.1 + i * 2) * sin(d * 1.3) + .007 * sin(d * 7.7 + i)); }
  place(dt, now) {
    const S = this.S, T = this.on, h0 = this.under(0), h1 = this.under(1), y = (h0 + h1) / 2 + R; let p0; { const g = this.at(0, TIP - .1, this.p[0]), t = height(g.x, g.z) + .035; p0 = asin(clamp((t - y - UP + .03) / (TIP - .1), -.75, .6)); }
    let p1 = p0; if (this.lift > 0) { const g = this.at(0, L, this.p[0]); let t = height(g.x, g.z) + .95; if (T && T.p !== 'come') { const H = T.H, b = H.spine.getWorldPosition(this.p[1]); H.sy0 ??= H.bind[H.sk.bones.indexOf(H.spine)].y; t = b.y - (H.sy0 - .95) * H.size; } this.ty = this.ty === undefined || abs(this.ty - t) > .6 || !dt ? t : damp(this.ty, t, 16, dt); p1 = atan2(this.ty - y, L) - atan2(UP, L); }
    const to = lerp(p0, p1, ss(0, 1, this.lift)), r = atan2(h0 - h1, W * 2), v = abs(this.v); this.rat = min(1, v / 2.6); this.jolt = max(0, (this.jolt || 0) - (dt || 0) * 2.2); this.pitch = now || !dt ? to : damp(this.pitch, to, 24, dt); this.roll = now || !dt ? r : damp(this.roll, r, 26, dt); const j = this.jolt * sin(this.t * 34) * .010; this.y = y + j;
    S.group.position.set(0, 0, 0); S.body.position.set(this.x, y + j, this.z); S.body.rotation.set(-this.pitch, this.a, this.roll + j * .8); S.wheels[0].rotation.x = this.wh[0]; S.wheels[1].rotation.x = this.wh[1]; S.body.updateMatrixWorld(true);
  }
  /** two lines in the ground. The grass has them back after a while */
  track(i, m) {
    if (m > .4) { this.last[i] = null; return; } const p = this.at((i ? -1 : 1) * W, 0, this.p[4]), Q = this.last[i]; if (!Q) { this.last[i] = { x: p.x, z: p.z, j: null }; return; } if (hypot(p.x - Q.x, p.z - Q.z) < .42) return; const g = this.g || 'grass', k = g === 'water' ? 0 : g === 'path' ? .20 : g === 'grass' ? .26 : .55; if (k) { this.lay.last = Q.j; this.lay.add(Q.x, Q.z, p.x, p.z, .052, k, k, g === 'grass' ? 1 : 0, g === 'wet'); Q.j = this.lay.last; } else Q.j = null; Q.x = p.x; Q.z = p.z;
    const v = abs(this.v), fx = this.c.fx; if (v > 1.6 && this.c.weather.wet < .3 && (g === 'path' || g === 'sand') && R_() < .5) fx.emit(p.x, height(p.x, p.z) + .08, p.z, rr(-.3, .3), rr(.1, .35), rr(-.3, .3), rr(.10, .18), rr(.9, 1.6), [.80, .68, .50], .14, .05, .6, 2); else if (g === 'water' && v > .4) { const y = this.c.surface(p.x, p.z).water; fx.splash(p.x, y, p.z, this.p[1].set(sin(this.a), 0, cos(this.a)), v, .3); }
  }
  /** how hard it is just now, and what that does to the two of them */
  feel(T, dt) {
    const { H } = T, s = this.s, c = this.c, h = this.haul, l = H.motion.life, v = abs(this.v), mv = v > .08, S = this.c.surface(this.x, this.z), k = (T.gt = (T.gt || 0) - dt) < 0; if (k) { T.gt = .25; const g = h.ground(this.x, this.z); this.g = g !== 'water' && pathAt(this.x, this.z) > .5 ? 'path' : g; }
    { const y1 = height(H.pos.x + sin(this.a) * .8, H.pos.z + cos(this.a) * .8), y0 = height(this.x, this.z), u = (y1 - y0) / (L + .9) * (T.back ? -1 : 1); T.up = damp(T.up, u, 5, dt); } const hold = HOLD[this.g || 'grass'] + (c.weather.wet > .5 && this.g === 'grass' ? .03 : 0) + max(0, S.water - S.h) * .25, F = this.kilos * 9.8 * (hold + max(-.4, T.up)); T.q = max(.03, F / (980 * h.strength(H, T.air)));
    const go = T.want > .25 && !T.back; T.cant = T.q > 1.02 && T.up > (T.cant ? WALL - .04 : WALL) ? 1 : 0; if (T.cant && go && v < .25 && !(T.no > 0)) { if ((T.lean = (T.lean || 0) + dt) > 1.7) { T.lean = 0; T.no = 2.2; H.motion.do('no'); c.sound.snort(); this.now('heavy', this.goods > 0 ? 'NAME leans, and the cart doesn’t. That isn’t a hill, that’s a wall. Round it.' : 'Too steep, says NAME. Round the hill.', H, 14, 4600); } } else T.lean = 0;
    if (!T.cant && mv && T.q > 1.02) { if ((T.slog = (T.slog || 0) + dt) > 1.7) { T.slog = -60; this.now('slog', T.up > .1 ? 'NAME leans into it, one step at a time. Half the load would be kinder.' : 'NAME leans into it, one step at a time. That is a lot of cart.', H, 60, 4200); } } else if (T.slog > 0) T.slog = 0;
    // breath, legs, and what it learns by it
    const sk = skill(H, 'pull'), q = min(1.2, T.q); if (mv) { T.rest = 0; T.run += v * dt; T.met += v * dt; T.air = max(0, T.air - dt * q * (.25 + v * .42) * q / (34 + 60 * sk + 20 * skill(H, 'wind'))); s.school.learn(H, 'pull', v * dt * (.25 + .75 * q) / 520); const d = s.diary.page.n, D = h.day[H.id]?.n === d ? h.day[H.id] : h.day[H.id] = { n: d, w: 0 }; D.w += v * dt * q * .45; const b = bodyOf(H); b.hot = min(.9, b.hot + dt * q * v / 260); if (h.tired(H)) { b.s = min(1, b.s + dt * q / 90); this.now('enough', 'NAME has done enough for one day. HIS legs say so.', H, 240, 3800); } } else { T.rest += dt; T.air = min(1, T.air + dt / (s.petting?.A === H ? 8 : 13)); if (T.run > 5) { h.trust(H, .04 + min(.05, T.run * .0015)); if (T.fret < .5) { l.lickW = 1; setTimeout(() => { l.lickW = 0; }, 2200); } T.run = 0; } }
    if (T.air < .06 && mv && !(T.no > 0)) { T.no = 7; this.now('puff', 'NAME stops, and blows. The hill can wait.', H, 40); } l.ex = max(l.ex, (1 - T.air) * .8);
    // it rattles, and it follows. At first every horse has an opinion about that
    const tr = h.tow(H), petted = s.petting?.A === H; if (tr < .8 && mv) { const f = (1 - tr) * (JUMPY[nature(H).c] || 1) * (1 - .55 * skill(H, 'nerve')) * (1 - .08 * level(H)) * (.18 + v * .34) / 7.5; T.fret += dt * f; h.trust(H, v * dt * (T.fret < .6 ? .0035 : .001)); } else T.fret = max(0, T.fret - dt * (petted ? .34 : .13));
    if (T.fret > .30 && !T.f1) { T.f1 = 1; T.see = 1.8; c.sound.snort(); this.once('fear', 'It rattles, and it comes along wherever NAME goes. NAME has noticed.', H, 3800); } if (T.fret > .62 && !T.f2) { T.f2 = 1; T.no = 2.6; T.see = 3; c.sound.snort(); s.nature.show(H, '!', 1.4); this.now('halt', 'We stop, and let NAME look at it. It’s only wood that talks.', H, 60, 3800); } if (T.fret < .2) T.f1 = T.f2 = 0;
    if (T.fret > 1.05) { h.trust(H, .03); const p = { x: this.x, z: this.z }; this.off('slip'); H.from = p; H.flee = 1.3; c.sound.whinny(.6); s.nature.show(H, '!'); return this.say('The pin let go before NAME did. Next time we stop sooner.', H, 3800); }
    if (T.rest > .6 && T.fret > .12 && T.rest < 6) T.see = max(T.see || 0, .3); if (T.see > 0) { T.see -= dt; l.at = this.look_ ??= {}; l.at.x = this.x; l.at.z = this.z; } else if (l.at && l.at === this.look_) l.at = null; if (petted && !T.pt && T.met > 2) { T.pt = 1; h.trust(H, .04); T.fret *= .5; s.bond.add(H, 1.5, 'schoolpraise', 60); } else if (!petted && mv) T.pt = 0;
    l.towW = T.no > 0 ? 0 : T.lean > 0 ? min(1.2, .5 + T.lean * .5) : mv && !T.back ? clamp(T.q * 1.15 - .08, 0, 1.05) : 0; H.pin = max(H.sour > .3 ? H.pin || 0 : 0, T.fret > .5 ? .35 : 0); l.alertW = T.fret > .45 && !mv ? 1 : 0;
  }
  /** wood on wood, iron on stones: the faster and the rougher, the more of it */
  noise(dt, d) {
    const S = this.c.sound, x = S.ctx, v = abs(this.v); if (!x) return; if (!this.bed) { if (v < .05) return; const s = x.createBufferSource(), l = x.createBiquadFilter(), g = x.createGain(); s.buffer = S.noise; s.loop = true; l.type = 'lowpass'; l.frequency.value = 170; l.Q.value = .9; g.gain.value = 0; s.connect(l).connect(g).connect(S.master); s.start(0, R_() * 2); this.bed = { l, g }; }
    const far = clamp(1.15 - d / 45, 0, 1), k = min(1, v / 3) * far, hard = this.g === 'path' ? 1.3 : this.g === 'sand' || this.g === 'water' ? .5 : .85, full = 1 - .4 * min(1, this.goods / 25), t = x.currentTime; this.bed.g.gain.setTargetAtTime(k * .30 * hard, t, .06); this.bed.l.frequency.setTargetAtTime(110 + 90 * k + (this.g === 'path' ? 60 : 0), t, .1); if (v < .12) return;
    if ((this.ck = (this.ck ?? .2) - dt * (.4 + v) * hard) < 0) { this.ck = rr(.12, .75); const b = rr(.3, 1) * k * full; S.burst(rr(260, 520), .05, .16 * b, 'bandpass', 3.5, 190); if (R_() < .3) S.burst(rr(1900, 2700), .03, .035 * b, 'bandpass', 6, 1500); } if ((this.cr = (this.cr ?? 1) - dt * min(1, v)) < 0) { this.cr = rr(1.4, 3.4); if (far > .2) { S.tone?.(rr(310, 380), rr(240, 290), .30, .007 * far, 'sawtooth'); S.leather?.(1.4 * far); } }
  }
  hush() { const x = this.c.sound.ctx; if (this.bed && x) this.bed.g.gain.setTargetAtTime(0, x.currentTime, .25); }
  /** logs on their way over the tailboard */
  land(dt) { this.fly = this.fly.filter(f => { f.t += dt / .75; if (f.t < 0) return true; const k = ss(0, 1, f.t), p = this.at(0, -.1, this.p[0]); f.G.position.set(lerp(f.x, p.x, k), lerp(f.y, this.y + BED + .25, k) + sin(k * PI) * .55, lerp(f.z, p.z, k)); f.G.rotation.y = f.a + wrap(this.a - f.a) * k; if (f.t < 1) return true; f.G.removeFromParent(); this.G.log = (this.G.log || 0) + 1; this.load_(); this.jolt = 1; this.c.sound.thud(); this.s.dirty = true; this.s.save(); return false; }); }
  /** a cart full of grass is a manger on wheels: whoever is hungry nearby helps himself over the side */
  feed(dt) {
    if ((this.ft = (this.ft || 0) - dt) > 0) return; this.ft = 2.5; const s = this.s; if (!(this.G.grass > 0) || this.on || abs(this.v) > 0) return; const n = s.nature; for (const H of this.c.herd()) { if (!H.tame || H.age < 2 || H.ridden || H.lead || H.act || H.comeT > 0 || H.arrived > 0 || H.flee > 0 || (H.fed ?? 1) > .55 || hypot(H.pos.x - this.x, H.pos.z - this.z) > 16) continue; const sd = wrap(atan2(H.pos.x - this.x, H.pos.z - this.z) - this.a) > 0 ? 1 : -1; if (this.c.herd().some(o => o !== H && o.act?.hay === sd)) continue;
      n.give(H, { k: 'own', hay: sd, T: 45, far: 1, f: (h, A, dt) => { const p = this.at(sd * 1.95 * h.size, -.35, this.p[0]), l = h.motion.life, q = !A.p && n.go(h, p.x, p.z, .35, 1.6); if (!(this.G.grass > 0) || h.fed > .92 || this.on) { l.lowW = 0; n.end(h); return [0, null]; } if (q) return q; A.p = 1; const w = n.face(h, this.x, this.z); if (w[1] !== null && (A.u = (A.u || 0) + dt) < 4) return w; l.lowW = .55 + .15 * sin(this.t * 1.1 + h.id); if ((A.b = (A.b ?? 1.2) - dt) < 0) { A.b = 4.5; this.G.grass--; this.load_(); h.fed = min(1, h.fed + .22); s.dirty = true; if (hypot(this.c.me().x - this.x, this.c.me().z - this.z) < 16) this.c.sound.munch(); this.once('hay', 'NAME has found the cart. It’s a manger with wheels now, apparently.', h, 4000); } return [0, null]; } }); return; }
  }

  // ---- finding out ----
  /** things she notices, once, when they make sense */
  hint(dt) {
    if ((this.ht = (this.ht ?? 9) - dt) > 0) return; this.ht = 2.5; const s = this.s, c = this.c; if (!c.playing() || s.rest || s.panel || s.open || s.busy > 0 || c.combo()) return; if (this.on) { const T = this.on; if (T.p === 'go' && c.mode() === 'walk' && T.met > 3 && hypot(T.H.pos.x - c.me().x, T.H.pos.z - c.me().z) < 2 && !s.flags.cart_noride) return void this.once('noride', 'Not with a cart behind HIM. I walk, or I sit on the cart.', T.H, 4200); return this.aboard.hint(); } const me = c.me(), day = s.diary.page.n;
    if (!this.is) { const P = this.wreck; if (!P || day < 3) return; if (s.flags.rm_cart && !s.flags.cartready && s.has(this.cost) && hypot(P.x - me.x, P.z - me.z) > 25) { s.flag('cartready'); c.toast('Boards, logs, leaves for rope. That’s everything the old cart by the trail is short of.', 5200); s.pointer?.at?.('cart', P.x, P.z, { up: 1.2, r: 4, T: 240 }); } else if (!s.flags.rm_cart && !s.flags.cartwish && day > 4 && (s.items.wood | 0) > 9) { s.flag('cartwish'); c.toast('All this wood, one log at a time. Somebody must have had a cart once.', 4800); } return; }
    if (s.flags.cart_h1 || s.flags.cart_look || hypot(me.x - this.x, me.z - this.z) > 6) return; const H = this.mate(); if (H) this.once('look', 'NAME looks at the poles. NAME has understood before I have.', H, 4000);
  }
  clear() { this.ht = 6; }
  /** a page of the horse's book */
  rows(H, dots) {
    const s = this.s, tr = this.haul.tow(H); if (!this.is) return s.flags.rm_cart || s.flags.cartlist ? [['cart', 0, 'There is one by the trail. It is a wheel short.', `${this.list()}. Then it rolls again, and NAME has something to pull.`]] : []; const T = this.on;
    return [['cart', dots((tr + skill(H, 'pull')) / 2), T?.H === H && T.p === 'go' ? 'Stands in front of it right now.' : tr > .75 ? 'Walks in front of it as if it weren’t there.' : tr > .3 ? 'Puts up with it, one ear back.' : 'Does not trust anything that rattles and follows HIM.', 'I stand by the poles with NAME near, and HE backs in between them. Then I lead HIM, or climb up by the wheel and drive from the front board. Slowly at first, with pauses and a hand on the neck. It turns wide, and it can go backwards. Goats, dogs, cats and hens ride along if nothing else lies on it. A breast collar makes it easier, a hill makes it heavier.']];
  }
  /** on the map, so that it can be found again */
  get mark() { return this.is ? { k: 'cart', x: this.x, z: this.z, name: this.on ? 'My cart, and somebody in front of it' : 'My cart' } : null; }
  /** the dark place under it. By then everybody is where he will be drawn, so the long reins come last */
  shade(contact) { this.driver.reins(this.s.fr); if (!this.is || !this.S.group.visible) return; contact.put(this.x, this.z, height, this.a, 1.75, 2.5, .004); }

  // ---- saves ----
  data() { if (!this.is) return undefined; const f = v => +v.toFixed(3), G = {}; for (const k of GOODS) if (this.G[k] > 0) G[k] = this.G[k]; if (this.fly.length) G.log = (G.log || 0) + this.fly.length; return { x: f(this.x), z: f(this.z), a: f(this.a), g: G, h: this.on?.p === 'go' ? this.on.H.id : undefined, s: this.driver.on ? 1 : undefined, k: Math.round(this.km), p: this.piles.length ? this.piles.map(q => [f(q.x), f(q.z), f(q.a), q.G]) : undefined, b: this.aboard.data() }; }
  load(d) { this.saved = d && typeof d === 'object' && Number.isFinite(+d.x + +d.z + +d.a) ? d : null; }
  /** once everybody is there */
  settle() {
    const d = this.saved; this.saved = null; if (!d) return; for (const k of GOODS) { const n = d.g?.[k]; if (n > 0) this.G[k] = min(ROOM[k], Math.floor(n)); } this.km = +d.k || 0; this.build(+d.x, +d.z, +d.a); for (const q of Array.isArray(d.p) ? d.p.slice(0, 200) : []) { const G = {}; for (const k in WORD) if (q?.[3]?.[k] > 0) G[k] = Math.floor(q[3][k]); if (Number.isFinite(q?.[0] + q?.[1] + q?.[2]) && Object.keys(G).length) this.heap(q[0], q[1], q[2], G); } if (offshore(this.x, this.z) > -3 || fresh(this.x, this.z) < .4) { const P = this.c.sights.spots?.home; if (P) { this.x = P.x - 9; this.z = P.z + 6; } }
    this.place(0, 1); this.aboard.load(d.b); this.load_();
    const H = d.h !== undefined && this.c.herd().find(q => q.id === d.h && q.tame && q.age >= 3); if (!H) return; const p = this.at(0, L - ZT, this.p[0]), rid = this.c.ridden() === H; /* old saves have her in the saddle */ H.pos.set(p.x, height(p.x, p.z), p.z); H.yaw = this.a; H.speed = 0; this.on = { H, p: 'go', t: 0, led: false, air: 1, fret: 0, rest: 2, run: 0, met: 0, q: 0, up: 0, no: 0, rv: 0, st: 0, keep: 0 }; this.lift = 1; this.place(0, 1); this.block(); this.give(H); if (rid || d.s) { const M = this.c.rider, q = this.at(1.35, 1.1, this.p[1]); M.pos.set(q.x, height(q.x, q.z), q.z); M.yaw = this.a - PI / 2; if (rid) this.c.drives(null); }
  }
}
SYM.cart = 'M2 8h13l-1.500 6H4zM15 11.500l7-2.500M9 11.500a4 4 0 1 0 .01 0M9 12v7.500M5 15.500h8';
