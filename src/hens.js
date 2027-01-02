// Hens. Eva kept a few; nobody ever told them that she had left. A small flock scratches about behind her house: a rooster who minds everybody's business,
// hens, and chicks that run after one of them. Corn makes friends of them. A friend can be picked up, carried home (in the arms or behind the saddle) and put
// down where she is to live. She lays an egg there in the morning, and an egg that is left alone long enough does not stay an egg.
import * as THREE from 'three';
import { Flock } from './birds.js';
import { hen, chick, BREEDS, ROOSTER } from './henbody.js';
import { height, offshore, fresh, smooth as ss } from './island.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, PI, atan2, hypot: hyp, floor } = Math, { damp, clamp } = THREE.MathUtils, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), wrap = a => atan2(sin(a), cos(a));
/** head down: how far the body tips from the hips, how much more the neck, and how far ahead the bill then meets the ground; for a hen, a rooster, a chick */
const DOWN = [[.62, 1.185, .249], [.62, 1.185, .249], [.62, 1.185, .249], [.62, 1.13, .290], [.80, .805, .0745]];
/** shades of the same breed: which one is hers for life (b.hue) */
const HUES = Array.from({ length: 12 }, (_, i) => { const l = .74 + .042 * (i * 5 % 12), w = (i % 3 - 1) * .05; return new THREE.Color(l * (1 + w), l, l * (1 - w)); });
const COCK = 3, CHICK = 4, MAX = 18, GROW = 2.2, HATCH = .9, LAY = 2;
const NAMES = ['Henrietta', 'Dotty', 'Marmalade', 'Mrs Feathers', 'Pip', 'Ginger', 'Clementine', 'Duchess', 'Peaches', 'Nugget', 'Hazel', 'Butterscotch', 'Olive', 'Penny', 'Tilly', 'Waffles', 'Mabel', 'Ruby'], BOYS = ['The Colonel', 'Reginald', 'Hercules', 'Big Red', 'Admiral Crow', 'Monsieur'];
/** what a bird is doing */
const LOOK = 0, WALK = 1, PECK = 2, SCRATCH = 3, PREEN = 4, BATH = 5, SIT = 6, EAT = 7, FLEE = 8, HELD = 9, CROW = 10;
export class Hens {
  constructor(s) {
    this.s = s; this.L = []; this.eggs = []; this.grain = []; this.held = null; this.t = 0; this.near = []; this.nearT = 0; this.was = null; this.crowT = 20; this.pt = new V(); this.m4 = new THREE.Matrix4();
    this.F = [...BREEDS.map(b => new Flock(hen(b[1]), MAX, { bend: .05, rough: .82, tint: HUES })), new Flock(hen(ROOSTER, 1), 4, { bend: .05, rough: .66, tint: HUES }), new Flock(chick(), MAX, { bend: .02, rough: .95, tint: HUES })]; for (const f of this.F) { s.group.add(f.mesh); f.mesh.receiveShadow = true; f.begin(); f.done(); }
    const inst = (g, m, n) => { const q = new THREE.InstancedMesh(g, m, n); q.count = 0; q.frustumCulled = false; q.castShadow = q.receiveShadow = true; s.group.add(q); return q; }, M = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
    { const g = new THREE.SphereGeometry(.024, 14, 11), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .024; p.setXYZ(i, p.getX(i) * (1 - y * .13), p.getY(i) * 1.30, p.getZ(i) * (1 - y * .13)); } g.computeVertexNormals(); g.rotateZ(1.25); this.eggG = g; this.eggM = inst(g, M('#e9d2b4', .55), 24); }
    { const L = [], col = [], q = new V(); for (let i = 0; i < 150; i++) { const a = i * 2.39996, r = .085 + .050 * ((i * .618) % 1), y = .012 + .040 * ((i * .37) % 1), l = .055 + .03 * ((i * .73) % 1), w = .0022, t = a + PI / 2 + (((i * .29) % 1) - .5) * 1.1, dx = cos(t) * l, dz = sin(t) * l, k = .62 + .5 * ((i * .47) % 1); q.set(cos(a) * r, y, sin(a) * r); for (const [e, h] of [[-1, -w], [1, -w], [1, w], [-1, -w], [1, w], [-1, w]]) { L.push(q.x + dx * e, q.y + h + .010 * ((i * .83) % 1) * e, q.z + dz * e); col.push(.60 * k, .46 * k, .24 * k); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); this.nestM = inst(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), 24); }
    this.cornM = inst(new THREE.SphereGeometry(.0075, 6, 5).scale(1, .7, 1.2), M('#f2c33c', .5), 64); this.o = new THREE.Object3D();
  }
  get c() { return this.s.c; }
  get mine() { return this.L.filter(b => b.tame && !b.dead); }
  // ---- who lives here ----
  make(k, x, z, o = {}) { const b = { k, p: new V(x, height(x, z), z), v: new V(), yaw: rr(-3, 3), roll: 0, pitch: 0, nod: 0, turn: 0, fold: 1, amp: 0, leg: 1, ph: 0, wk: 0, st: 0, vv: 0, low: 0, t: rr(0, 9), at: rr(0, 4), act: LOOK, home: { x, z }, tame: 0, trust: 0, name: '', age: k === CHICK ? 0 : 9, s: k === COCK ? rr(1.16, 1.22) : k === CHICK ? rr(.94, 1.06) : rr(.94, 1.04), id: rnd() * 99, breed: k < 3 ? k : (rnd() * 3) | 0, mum: null, ate: 0, look: 0, hue: (rnd() * HUES.length) | 0, ...o }; this.L.push(b); return b; }
  /** behind Eva's house, next to the garden */
  build() {
    if (this.L.length || !this.s.farm.home) return; const at = this.s.farm.home, spot = (x, z) => { for (let i = 0; i < 20; i++) { const [X, Z] = at(x + rr(-2.6, 2.6), z + rr(-2.4, 2.4)); if (this.ok(X, Z)) return [X, Z]; } return at(x, z); }, h = { x: at(2.2, 13.2)[0], z: at(2.2, 13.2)[1] };
    const f = [COCK, 0, 0, 1, 1, 2].map(k => this.make(k, ...spot(2.2, 13.2), { home: h })); for (let i = 0; i < 4; i++) this.make(CHICK, ...spot(2.2, 13.2), { home: h, mum: f[2], breed: i % 3 }); this.lay(f[1]); this.lay(f[3]);
  }
  data() { const n = v => +v.toFixed(1), L = this.L.filter(b => !b.dead && b.wn === undefined); return { b: L.map(b => [b.k, n(b.p.x), n(b.p.z), n(b.home.x), n(b.home.z), b.tame, b.trust, b.name, +b.age.toFixed(2), b.breed, b.mum ? L.indexOf(b.mum) : -1, b.hue]), e: this.eggs.filter(e => e.wild === undefined).map(e => [e.box === undefined ? n(e.x) : +e.x.toFixed(2), e.box === undefined ? n(e.z) : +e.z.toFixed(2), +e.t.toFixed(2), e.n, e.box ?? -1]) }; }
  load(d) { if (!Array.isArray(d?.b)) return; for (const q of d.b.slice(0, MAX)) { const [k, x, z, hx, hz, tame, trust, name, age, breed, , hue] = q; if (![x, z, hx, hz].every(Number.isFinite)) continue; this.make(clamp(k | 0, 0, 4), x, z, { home: { x: hx, z: hz }, tame: tame ? 1 : 0, trust: trust | 0, name: typeof name === 'string' ? name.slice(0, 18) : '', age: +age || 0, breed: clamp(breed | 0, 0, 2), ...(hue >= 0 ? { hue: hue % HUES.length | 0 } : {}) }); } d.b.slice(0, MAX).forEach((q, i) => { if (this.L[i] && q[10] >= 0) this.L[i].mum = this.L[q[10]] || null; }); for (const [x, z, t, n, box] of (d.e || []).slice(0, 24)) if (Number.isFinite(x + z)) this.eggs.push({ x, z, y: height(x, z), t: +t || 0, n: clamp(n | 0, 1, 3), ...(box >= 0 && box < 3 ? { box } : {}) }); }
  /** a place a hen would stand on */
  ok(x, z) { return offshore(x, z) < -4 && fresh(x, z) > .7 && !this.near.some(o => hyp(o.x - x, o.z - z) < o.r + .22); }
  // ---- a night goes by, or simply another morning ----
  dawn() {
    const c = this.c, s = this.s, me = c.me(); this.crowT = rr(1, 3); this.crows = 3; for (const e of this.eggs) e.t++;
    const full = new Set(this.L.filter(b => !b.dead && b.wn === undefined && s.yards?.bowls.fed(b))); for (const b of this.L) b.age += b.k === CHICK ? rr(.55, 1.25) + (full.has(b) ? .5 : 0) : 1; /* no two of them are ready on the same day */
    // an egg nobody took, with a rooster about: something is knocking from the inside
    for (const e of [...this.eggs]) if (e.wild === undefined && e.t >= HATCH * 2 && this.L.length < MAX && rnd() < .75 && this.L.some(q => q.k === COCK && hyp(q.p.x - e.x, q.p.z - e.z) < 60)) { const mum = this.L.filter(b => b.k < 3).sort((a, b) => hyp(a.home.x - e.x, a.home.z - e.z) - hyp(b.home.x - e.x, b.home.z - e.z))[0], m = mum && hyp(mum.home.x - e.x, mum.home.z - e.z) < 12 ? mum : null; this.eggs.splice(this.eggs.indexOf(e), 1); for (let i = 0; i < e.n && this.L.length < MAX; i++) this.make(CHICK, (e.box === undefined || !m ? e.x : m.home.x) + rr(-.2, .2), (e.box === undefined || !m ? e.z : m.home.z) + rr(-.2, .2), { home: m ? m.home : { x: e.x, z: e.z }, mum: m, tame: m?.tame || 0, breed: (rnd() * 3) | 0 }); if (hyp(e.x - me.x, e.z - me.z) < 45 || m?.tame) { s.log('chicks', e.n); s.flag('hatched'); this.say(e.n > 1 ? 'Something in the nest is peeping. Several somethings!' : 'Something in the nest is peeping!', 4); } }
    for (const b of this.L) if (b.k < 3 && !b.dead && b.wn === undefined && !(b === this.held) && (b.tame || rnd() < .4)) { this.lay(b); if (b.tame && full.has(b) && rnd() < .5) this.lay(b); } s.dirty = true;
    // there are always a few more in the bushes behind the house
    if (s.farm.home) { const [x, z] = s.farm.home(2.2, 13.2), wild = this.L.filter(b => !b.tame && !b.dead && hyp(b.home.x - x, b.home.z - z) < 30), home = { x, z }; if (hyp(me.x - x, me.z - z) > 40 && this.L.length < MAX) { if (wild.filter(b => b.k < 3).length < 3) this.make((rnd() * 3) | 0, x + rr(-2, 2), z + rr(-2, 2), { home }); if (!this.L.some(b => b.k === COCK && !b.dead)) this.make(COCK, x + rr(-2, 2), z + rr(-2, 2), { home }); } }

  }
  say(t, w = 1) { setTimeout(() => this.c.playing() && this.c.toast(t, 4200), w * 1000); }
  /** one nest a hen, with room for a few */
  lay(b) { if (this.s.coop?.lay(b)) return; let e = this.eggs.find(e => hyp(e.x - b.home.x, e.z - b.home.z) < 9 && e.of === b) || (b.nest && this.eggs.find(e => e.x === b.nest.x)); if (e) { if (e.n < LAY) e.n++; return; } if (this.eggs.length > 22) return; for (let i = 0; i < 16; i++) { const a = rr(0, 6.28), r = rr(1.2, 3.6), x = b.home.x + cos(a) * r, z = b.home.z + sin(a) * r; if (!this.ok(x, z) || this.eggs.some(q => hyp(q.x - x, q.z - z) < .7) || this.s.builds.some(q => hyp(q.x - x, q.z - z) < 1.3) || this.s.farm.P.some(q => hyp(q.x - x, q.z - z) < .9)) continue; b.nest = { x, z }; this.eggs.push({ x, z, y: height(x, z), t: 0, n: 1, of: b }); return; } }
  christen(k) { const used = this.L.map(b => b.name), l = (k === COCK ? BOYS : NAMES).filter(n => !used.includes(n)); return l[(rnd() * l.length) | 0] || 'Chicken'; }
  // ---- corn, or whatever else a hen would run for ----
  get seed() { return ['corn', 'sunflower', 'berry', 'blueberry', 'tomato'].find(k => this.s.items[k] > 0) || null; }
  /** wild hens in front of her, and nothing in her pockets for them: what they like, and where some of it grows, if she has come past any */
  bare(me) {
    const s = this.s, c = this.c, T = c.time(); if (this.seed || this.close > 8 || T < (this.bareT || 0) || !s.flags.hens || this.held || c.mode() !== 'walk' || !c.playing() || s.panel || s.busy > 0 || !this.L.some(b => !b.tame && !b.dead && b.k !== CHICK && hyp(b.p.x - me.x, b.p.z - me.z) < 8)) return; this.bareT = T + 420; const q = s.wildfood.known(['corn', 'sunflower', 'berry', 'blueberry', 'tomato'], me);
    c.think('Nothing in my pockets for a hen. Corn, sunflower seeds, berries, a tomato: they aren’t picky.', 4600); if (q) s.pointer.at('wf', q.x, q.z, { up: .9, r: 3, T: 90 });
  }
  scatter() {
    const s = this.s, c = this.c, R = c.rider, y = R.yaw, h = R.pos; const k_ = this.seed; if (!k_) return; s.items[k_]--; this.cornM.material.color.set({ corn: '#f2c33c', sunflower: '#e8b020', berry: '#3a1030', blueberry: '#2c3870', tomato: '#d8321c' }[k_]); s.dirty = true; s.busy = .55; c.sound.rustle(); const g = height(h.x, h.z), n = 32; s.hands.take(h.x + sin(y) * .8, g + 1.0, h.z + cos(y) * .8, () => { for (let i = 0; i < n && this.grain.length < 60; i++) { const a = y + rr(-.62, .62), r = rr(1.1, 2.9), x = h.x + sin(a) * r, z = h.z + cos(a) * r; this.grain.push({ x, z, y: height(x, z) + .008, x0: h.x + sin(y) * .5, y0: g + 1.05, z0: h.z + cos(y) * .5, t: -rr(0, .12) }); } }, 'give');
    this.feast = 26; this.sown = c.time(); for (const b of this.L) if (hyp(b.p.x - h.x, b.p.z - h.z) < 26) { b.ate = 0; b.fed = 0; b.hear = rr(.25, .9) + hyp(b.p.x - h.x, b.p.z - h.z) * .03; } if (!s.flags.corned) s.flag('corned');
  }
  /** it has had enough of this corn to remember who threw it */
  fed(b) {
    b.fed = 1; if (b.tame || b.k === CHICK) return; b.trust++; const need = b.k === COCK ? 3 : 2, s = this.s, c = this.c; s.dirty = true; if (b.trust < need) { if (!s.flags.hentrust) { s.flag('hentrust'); this.say('They came! Once more, and I may pick one up.', 2.2); } return; }
    b.tame = 1; b.name = this.christen(b.k); for (const q of this.L) if (q.mum === b) q.tame = 1; s.log('hen', b.name); c.sound.chime(); this.love(b); this.say(b.k === COCK ? `He has decided I’m not a hawk. ${b.name}, then.` : [`She eats round my boots. I’ll call her ${b.name}.`, `${b.name}. She looks like a ${b.name}.`, `This one isn’t afraid of me at all. ${b.name}!`][(rnd() * 3) | 0], .4); if (this.mine.filter(q => q.k < 4).length >= 5) s.flag('coop'); s.save();
  }
  love(b) { for (let i = 0; i < 6; i++) this.c.fx.emit(b.p.x + rr(-.1, .1), b.p.y + .45, b.p.z + rr(-.1, .1), rr(-.3, .3), rr(.5, .9), rr(-.3, .3), .035, 1.3, [1.9, .35, .45], 1, -.1); }
  // ---- hunted ----
  /** an arrow on its way: miss(x, y, z) says how far it passes from a point. Adult hens (wild or owned) can be hunted; chicks stay safe */
  hit(miss, p, vel) {
    const b = this.L.find(b => b !== this.held && !b.dead && b.k !== CHICK && abs(b.p.x - p.x) < 3 && abs(b.p.z - p.z) < 3 && miss(b.p.x, b.p.y + (b.hop || 0) + (b.low > .5 ? .13 : .21) * b.s, b.p.z) < .21 * b.s); if (!b) return null;
    this.kill(b, vel); return b;
  }
  kill(b, vel) {
    const c = this.c, s = this.s; if (b.dead) return;
    b.dead = .01; b.fall = rnd() < .5 ? 1 : -1; b.amp = 1; b.fold = 0; s.ragdoll?.henHit(b, vel); s.log('henmeat'); s.dirty = true; c.sound.cluck(1, 4); c.sound.thud(); const C = [[.62, .30, .13], [.42, .42, .44], [.92, .84, .68], [.70, .34, .12]][b.k]; for (let i = 0; i < 16; i++) c.fx.emit(b.p.x, b.p.y + .3, b.p.z, rr(-1.3, 1.3), rr(.4, 2), rr(-1.3, 1.3), .026, rr(1.0, 2.0), C, .95, .9, 0);
    for (const q of this.L) { if (q.mum === b) q.mum = this.L.find(m => m.k < 3 && !m.dead && hyp(m.p.x - q.p.x, m.p.z - q.p.z) < 40) || null; if (!q.tame && q !== b && hyp(q.p.x - b.p.x, q.p.z - b.p.z) < 25) { if (q.trust > 0) this.lost = 1; q.trust = 0; } } this.panic(b.p.x, b.p.z, 20);
    if (b.tame) { if (!s.flags.culled) { s.flag('culled'); c.toast(`Hard, when they have names. Still, supper has to come from somewhere.`, 3600); } s.save(); }
    else if (this.lost && !s.flags.hensaw) { s.flag('hensaw'); this.say('The others saw that. They’ll keep away.', 3); }
  }
  /** everyone within r is off */
  panic(x, z, r) { for (const q of this.L) { const d = hyp(q.p.x - x, q.p.z - z); if (d < r && q !== this.held && !q.dead) { q.act = FLEE; q.at = rr(1.6, 3); q.dir = atan2(q.p.x - x, q.p.z - z) + rr(-.6, .6); q.v.y = q.k === CHICK ? 0 : rr(1, 2.2); q.scared = 1.5; } } }
  /** on her side in the grass until somebody takes her */
  lie(b, dt) { b.dead += dt; const k = ss(0, .35, b.dead), e = Math.exp(-b.dead * 3.2); if (b.rv) this.s.ragdoll?.henStep(b, dt); else { b.hop = max(0, (b.hop || 0) - dt * 2.5); b.p.y = height(b.p.x, b.p.z); } b.amp = .9 * e; b.ph = (b.ph + dt * 30) % 6.2832; b.fold = min(1, .1 + b.dead * 1.4); b.nod = damp(b.nod, .45, 6, dt); b.turn = damp(b.turn, .5, 6, dt); const F = this.F[b.k], T = this.pt.copy(b.p); T.y += (F.stand * (1 - k) + .080 * k) * b.s + (b.hop || 0); F.put(T, b.yaw, .06 * k, 1.50 * k * b.fall, b.ph, b.amp, b.fold, 1, b.nod, b.turn, 0, 0, b.s, b.hue); if (b.dead > 170) this.L.splice(this.L.indexOf(b), 1); }
  // ---- what she can do ----
  actions(near, R) {
    const s = this.s, c = this.c, axOn = s.tool === 'axe' && s.items.axe; if (this.held) return; let b = null, d = 1.45, ax = null, ad = 1.9, any = 0; for (const q of this.L) { const e = hyp(q.p.x - R.x, q.p.z - R.z); if (q.dead) { if (q.dead > .5) near(q.p.x, q.p.z, 1.9, 'Take the meat', () => { s.busy = .45; s.hands.take(q.p.x, q.p.y + .1, q.p.z, () => { const i = this.L.indexOf(q); if (i < 0) return; this.L.splice(i, 1); s.add('meat', q.k === COCK ? 2 : 1); s.add('feathers', q.k === COCK ? 3 : 2); const egg = q.k < COCK && rnd() < .45; if (egg) s.add('egg', 1); if (!s.keeps('feather')) { s.items.feather = 1; s.ward.news = (s.ward.news || new Set()).add('feather'); } if (!s.flags.fletched) { s.flag('fletched'); c.toast(egg ? 'Meat, feathers for arrows, and an egg.' : 'Meat, and feathers for better arrows.', 3600); } c.sound.rustle(); s.save(); }); }); continue; } if (e < 7 && q.act !== FLEE && !(q.tame && c.time() - this.sown < 120)) any++; if (q.k !== CHICK && !q.up && !q.cp) { if (q.tame && e < d) { d = e; b = q; } if (axOn && e < ad) { ad = e; ax = q; } } }
    if (ax) near(ax.p.x, ax.p.z, 1.9, ax.tame ? `Butcher ${ax.name}` : ax.k === COCK ? 'Strike the rooster' : 'Strike the hen', () => { const go = () => s.chop({ x: ax.p.x, z: ax.p.z, hit: () => { if (!ax.dead) { const P = c.rider.pos; if (hyp(ax.p.x - P.x, ax.p.z - P.z) < 2.6) { const a = c.rider.yaw; this.kill(ax, new V(sin(a) * 5, 1.2, cos(a) * 5)); } else c.toast('Too quick for me.', 1400); } } }, ax.p.y + .18); ax.tame ? s.smallgame.ask(ax, ax.name, go) : go(); });
    else if (b) near(b.p.x, b.p.z, 1.45, `Pick up ${b.name}`, () => this.lift(b));
    if (any && this.seed && !(this.feast > 14)) near(R.x + sin(c.rider.yaw) * 1.4, R.z + cos(c.rider.yaw) * 1.4, 3, `Offer ${{ corn: 'some corn', sunflower: 'some seeds', tomato: 'a tomato' }[this.seed] || 'some berries'}`, () => this.scatter(), 2, this.seed);
    for (const e of this.eggs) if (e.wild !== undefined) s.nests.offer(near, e); else near(e.x, e.z, e.box === undefined ? 1.5 : 1.12, e.n > 1 ? 'Take the eggs' : 'Take the egg', () => { s.busy = .4; s.hands.take(e.x, e.y + .05, e.z, () => { const i = this.eggs.indexOf(e); if (i < 0) return; this.eggs.splice(i, 1); s.add('egg', e.n); s.log('egg', e.n); c.sound.rustle(); if (!s.flags.egg) { s.flag('egg'); this.say('Still warm. Oh, breakfast!', .6); } else if (!s.flags.eggleft && this.L.some(q => q.k === COCK)) { s.flag('eggleft'); this.say('If I left one in the nest, I wonder…', .8); } }); });
  }
  lift(b) { const s = this.s, c = this.c; s.busy = .45; s.hands.take(b.p.x, b.p.y + .22, b.p.z, () => { this.held = b; b.act = HELD; b.k0 = 0; c.sound.cluck(1, 2); if (!s.flags.henheld) { s.flag('henheld'); this.say(`Come here, ${b.name}. Where would you like to live?`, .5); } }); }
  /** the button while she has one under her arm */
  drop() {
    const up = this.s.cart?.aboard.perch(this.held); if (up) return up;
    const s = this.s, c = this.c, R = c.rider, b = this.held; return { d: 0, label: `Put ${b.name} down`, x: R.pos.x, z: R.pos.z, run: () => { const x = R.pos.x + sin(R.yaw) * .62, z = R.pos.z + cos(R.yaw) * .62; if (offshore(x, z) > -3 || fresh(x, z) < .6) return c.toast('She’d get her feet wet here.'); s.busy = .4; s.hands.take(x, height(x, z) + .22, z, () => this.free(x, z)); } }; }
  free(x, z) { const s = this.s, b = this.held; if (!b) return; this.held = null; b.p.set(x, height(x, z), z); const far = hyp(x - b.home.x, z - b.home.z); b.home = { x, z }; b.nest = null; s.coop?.settle(b); b.act = LOOK; b.at = 1.5; b.up = 0; b.fold = .3; b.amp = .6; this.c.sound.cluck(1, 1); for (const q of this.L) if (q.mum === b) { q.home = b.home; if (hyp(q.p.x - x, q.p.z - z) > 14) q.p.set(x + rr(-.6, .6), 0, z + rr(-.6, .6)); } if (far > 25) { s.log('henhome', b.name); if (!s.flags.henhome) { s.flag('henhome'); this.say(`Then this is home. If ${b.name} likes it, there’ll be an egg in the morning.`, 1); } } s.dirty = true; s.save(); }
  /** seated behind the saddle or held against her chest */
  carry(dt) {
    const c = this.c, b = this.held, R = c.rider, ride = c.mode() === 'ride', F = this.F[b.k]; if (this.s.rest) return this.free(R.pos.x + .7, R.pos.z + .3);
    if (ride) { const H = c.horse(); H.backMatrix(this.m4); b.p.set(0, H.saddle ? 1.70 : 1.655, H.saddle ? -.46 : -.40).applyMatrix4(this.m4); const v = abs(H.speed); b.yaw += wrap(H.yaw - b.yaw) * min(1, dt * 12); b.low = 1; b.fold = damp(b.fold, H.air ? .2 : v > 8 ? .72 : 1, 8, dt); b.amp = damp(b.amp, H.air ? .9 : v > 8 ? .22 : 0, 8, dt); b.ph = (b.ph + dt * 24) % 6.2832; }
    else { R.root.localToWorld(R.tor(b.p.set(.010, .222 + cos(R.phase * 12.566) * min(1, R.speed / 2) * .006, .272), b.p)); b.yaw = R.yaw + 1.30; b.low = 0; b.fold = damp(b.fold, 1, 5, dt); b.amp = damp(b.amp, 0, 6, dt); }
    { const still = !ride && R.speed < .1 && !(this.s.busy > 0); this.calm = still ? (this.calm || 0) + dt : 0; this.fond = damp(this.fond || 0, this.calm > 1.6 ? 1 : 0, still ? 3 : 9, dt); if (this.calm > 3.4) { this.calm = 1.7 - rr(0, 2); this.love(b); c.sound.cluck(.4, 2); this.s.log('pet'); if (!this.s.flags.hencuddle) { this.s.flag('hencuddle'); c.toast('She’s asleep, I think. Nobody move.', 3800); } } }
    b.t += dt; if ((b.at -= dt) < 0) { b.at = this.fond > .5 ? rr(2, 5) : rr(.7, 2.4); b.look = this.fond > .5 ? rr(-.3, .3) : rr(-1.2, 1.2); if (rnd() < .22) c.sound.cluck(.5, 1); } b.turn = damp(b.turn, b.look, 9, dt); b.nod = damp(b.nod, .05 + .05 * sin(b.t * 1.7) + .30 * (this.fond || 0), 6, dt); F.put(b.p, b.yaw, ride ? -.04 : .02, ride ? 0 : .06, b.ph, b.amp, b.fold, .22, b.nod, b.turn, 0, 0, b.s, b.hue);
  }
  // ---- all day long ----
  /** some time in the day, each on its own. She hears of it when she sees it */
  growing(dt) {
    const me = this.c.me(); if (this.toldT > 0) this.toldT -= dt; for (const b of this.L) {
      if (b.dead) continue; if (b.k === CHICK && b.age >= GROW && b !== this.held && !b.ride && !b.snatch && (b.due = (b.due ?? rr(20, 1500)) - dt) < 0) { b.k = this.L.some(q => q.k === COCK && hyp(q.home.x - b.home.x, q.home.z - b.home.z) < 45) || rnd() < .6 ? b.breed : COCK; b.s = b.k === COCK ? 1.18 : rr(.94, 1.04); b.mum = null; b.age = 9; this.s.dirty = true; if (b.tame) { b.name = this.christen(b.k); b.news = 1; } }
      if (b.news && !(this.toldT > 0) && hyp(b.p.x - me.x, b.p.z - me.z) < 9 && this.c.playing() && !this.s.panel) { b.news = 0; this.toldT = 25; this.say(`${b.name} isn’t a chick any more.`, .4); }
    }
  }
  update(dt, t) {
    this.growing(dt);
    const yard = this.s.standing?.barter.yard; if (!this.L.length && yard) { for (const f of this.F) f.begin(); yard.hens(this, dt); for (const f of this.F) f.done(); }
    const s = this.s, c = this.c, W = c.weather; if (!this.L.length) return; const tod = W.tod, was = this.was; this.was = tod; if (was !== null && (was < .27 || was > .72) && tod >= .27 && tod < .5) this.dawn(); if (this.feast > 0) this.feast -= dt;
    const me = c.me(), cam = c.camera.position, mover = c.mode() === 'ride' ? c.horse() : c.rider, sp = abs(mover.speed || 0), ride = c.mode() === 'ride', night = W.night > .62, F = this.F; for (const f of F) f.begin();
    if ((this.nearT -= dt) < 0) { this.nearT = 1.1; const a = this.L.reduce((q, b) => hyp(b.p.x - me.x, b.p.z - me.z) < hyp(q.p.x - me.x, q.p.z - me.z) ? b : q), r = this.L.filter(b => hyp(b.p.x - me.x, b.p.z - me.z) < 90); this.near = r.length ? c.solids.filter(o => r.some(b => abs(o.x - b.p.x) < 9 && abs(o.z - b.p.z) < 9)) : []; this.close = hyp(a.p.x - me.x, a.p.z - me.z);
      if (this.close < 15 && !s.flags.hens && c.playing() && !s.panel) { s.flag('hens'); s.log('hens'); this.say('Chickens! Eva’s, or their great-great-grandchildren.', .2); if (this.seed) this.say(`I wonder what they’d do for ${{ corn: 'a little corn', berry: 'a few berries', blueberry: 'a few berries', tomato: 'a tomato' }[this.seed]}.`, 6); } }
    this.bare(me);
    for (const b of [...this.L]) {
      if (b.ride?.of.hen(b.ride, dt)) { this.show(b); continue; }
      if (b === this.held) { this.carry(dt); continue; } if (b.snatch) { b.t += dt; b.amp = .9; b.fold = .25; b.ph = (b.ph + dt * 26) % 6.2832; b.roll = .35 * sin(b.t * 9); b.act = LOOK; this.show(b); if (!b.snatch) b.roll = 0; continue; } if (b.roll && b.act !== BATH) b.roll = 0; if (b.dead) { this.lie(b, dt); continue; } const d = hyp(b.p.x - me.x, b.p.z - me.z), dc = hyp(b.p.x - cam.x, b.p.z - cam.z); if (d > 95 && dc > 95) { if (b.up) { b.up = 0; b.act = LOOK; } continue; } if (b.wn !== undefined && !b.tame) s.nests.sit(b, dt, d); if (s.coop?.mind(b, dt)) { if (dc < 80 && !b.inn) this.show(b); continue; } this.live(b, dt, t, d, me, sp, ride, night); if (dc < 80) this.show(b); }
    yard?.hens(this, dt);
    for (const f of F) f.done(); this.crow(dt, me, night, tod); this.things(dt, cam);
  }
  show(b) { const F = this.F[b.k], T = this.pt.copy(b.p); const lean = max(0, b.pitch) * (1 - min(1, b.low * 1.5)), hip = (b.k === CHICK ? .024 : .062) * b.s, f = hip * sin(lean); /* she tips over her hips, the feet stay where they are */ T.x += sin(b.yaw) * f; T.z += cos(b.yaw) * f; T.y += F.stand * b.s * (1 - b.low * .52) - hip * (1 - cos(lean)) + (b.hop || 0); F.put(T, b.yaw, b.pitch, b.roll, b.ph, b.amp, b.fold, b.low > .05 ? 1 - b.low * .92 : 1 + lean, b.nod, b.turn, b.wk, b.st, b.s, b.hue); }
  live(b, dt, t, d, me, sp, ride, night) {
    const s = this.s, c = this.c, kid = b.k === CHICK, away = atan2(b.p.x - me.x, b.p.z - me.z); b.t += dt; b.at -= dt; if ((b.sac = (b.sac ?? rnd()) - dt) < 0) { b.sac = rr(.30, 1.5); b.look = clamp(b.look * .3 + rr(-1.25, 1.25), -1.4, 1.4); b.peer = rnd() < .35 ? rr(-.22, .26) : 0; } let want = 0, dir = null, nod = 0, turnW = b.look, pitch = 0, low = 0, fold = 1, amp = 0, agile = 7;
    // ---- somebody is coming
    const st = ride ? 1 : (s.agility?.stealth() ?? 1), scare = (ride ? (b.tame ? 1.6 : 3.4) + sp * (b.tame ? .28 : .62) : b.tame ? (sp > 4.2 ? 1.6 : 0) : 1.4 + max(0, sp - 1.6) * 1.05) * st;
    if (b.act !== FLEE && d < scare && sp > (ride ? 1.2 : 1.9)) { b.act = FLEE; b.at = rr(1.3, 2.4); b.dir = away + rr(-.7, .7); b.v.y = b.tame ? 0 : rr(1.2, 2.2); c.sound.cluck(clamp(1.3 - d / 14, .2, 1), kid ? 0 : rnd() < .5 ? 3 : 4); if (!b.tame && !kid) for (let i = 0; i < 3; i++) c.fx.emit(b.p.x, b.p.y + .3, b.p.z, rr(-1, 1), rr(.6, 1.6), rr(-1, 1), .024, 1.5, [.62, .50, .36], .9, .8, 0); }
    const act = b.act, G = this.grain;
    if (act === FLEE) { b.scared = max(0, (b.scared || 0) - dt); if (b.at < 0 && (d > scare * 1.5 || b.at < -3)) { b.act = LOOK; b.at = rr(.8, 1.8); b.look = rr(-1, 1); } dir = b.dir; if ((b.jink = (b.jink || .4) - dt) < 0) { b.jink = rr(.3, .8); b.dir = (b.scared > 0 ? b.dir : away) + rr(-.9, .9); } want = kid ? 2.2 : 3.5; fold = b.v.y > .2 || (b.hop || 0) > .03 ? 0 : .45; amp = .95; pitch = .10; nod = .10; agile = 11; turnW = 0; }
    else if ((b.hear = (b.hear ?? 0) - dt) < 0 && G.length && this.feast > 0 && !night && act !== EAT && b.ate < (kid ? 3 : 7)) { if (G.some(g => hyp(g.x - b.p.x, g.z - b.p.z) < 26)) { b.act = EAT; b.g = null; if (!kid && rnd() < .5) c.sound.cluck(.6, 2); } else b.hear = 1; }
    else if (act === EAT) {
      if (!G.length || this.feast <= 0) { b.act = LOOK; b.at = rr(1, 3); } else {
        if (!b.g || b.g.got) { let m = 1e9; b.g = null; for (const g of G) if (g.t >= .45) { const e = hyp(g.x - b.p.x, g.z - b.p.z) + ((g.x * 71 + b.id * 13) % 1) * .4; if (e < m) { m = e; b.g = g; } } b.pk = 0; }
        if (b.g) { const x = b.g.x - b.p.x, z = b.g.z - b.p.z, l = hyp(x, z), reach = DOWN[b.k][2] * b.s; dir = atan2(x, z); if (l > reach + .035) { want = l > 1.2 ? (kid ? 1.5 : 2.3) : .55; if (l > 2) { fold = .75; amp = .25; } nod = .05; } else { b.pk = (b.pk || 0) + dt; const k = b.pk / .30; const on = max(.45, sin(min(1, k) * PI) ** .6); nod = DOWN[b.k][1] * on; pitch = DOWN[b.k][0] * on; if (l < reach - .05) { want = -.2; } if (k >= .5 && !b.g.got) { b.g.got = 1; b.ate++; if (rnd() < .4 && d < 9) c.sound.tick(); if (b.ate === 2 && !b.fed) this.fed(b); if (b.ate > (kid ? 2 : 6)) { b.act = LOOK; b.at = 2; } } } turnW = 0; } }
    } else if (night && !((b.ledT = (b.ledT || 0) - dt) > 0)) { // everyone to bed, unless a dog is bringing them in: near home, close together, heads down
      const hx = b.home.x + sin(b.id * 3) * .55, hz = b.home.z + cos(b.id * 5) * .55, x = hx - b.p.x, z = hz - b.p.z, l = hyp(x, z); if (l > .35 && !(b.act === SIT && l < 1.2)) { dir = atan2(x, z); want = l > 6 ? 1.3 : .5; b.act = WALK; } else { b.act = SIT; low = 1; nod = .35; turnW = b.id % 1 > .5 ? 2.1 : -.4; b.at = 3; }
    } else {
      if (act === SIT && b.at > 0) { low = 1; nod = .08 + .05 * sin(b.t * 1.3); }
      // a chick is never far from its mother
      if (kid && b.mum && this.L.includes(b.mum) && b.mum !== this.held) { const m = b.mum, x = m.p.x - b.p.x + sin(b.id * 7) * .4, z = m.p.z - b.p.z + cos(b.id * 7) * .4, l = hyp(x, z); if (l > .75) { dir = atan2(x, z); want = min(1.9, .4 + l * .7); b.at = max(b.at, .3); b.act = LOOK; if (l > 2.5 && rnd() < dt * 1.2 && d < 12) c.sound.peep(.7); } }
      if (dir === null && b.at < 0) this.choose(b, d);
      if (dir === null && b.act === WALK && b.to) { const x = b.to.x - b.p.x, z = b.to.z - b.p.z, l = hyp(x, z); if (l < .12) { b.act = rnd() < .7 ? PECK : SCRATCH; b.at = rr(1.6, 4.5); } else { dir = atan2(x, z); want = b.fast || (kid ? .30 : .36); } }
      else if (b.act === PECK) { const k = (b.t * 1.45 + b.id) % 3.2; const on = k < 2.1 ? max(0, sin(k * 2.99)) ** .7 : 0; { const e = k < 2.1 ? max(.40, on) : 0; nod = DOWN[b.k][1] * e; pitch = DOWN[b.k][0] * e; } if (k < 2.1) turnW = 0; if (on > .97 && !b.tk) { b.tk = 1; if (d < 6 && rnd() < .3) c.sound.burst(2600, .02, .02, 'bandpass', 3); } else if (on < .5) b.tk = 0; }
      else if (b.act === SCRATCH) { const k = (b.t * .9 + b.id) % 2.4; if (k < 1.1) { pitch = .34; nod = .40; b.scr = 1; if (floor(k * 7) !== b.sk && d < 24) { b.sk = floor(k * 7); const q = b.yaw + PI; c.fx.emit(b.p.x + sin(q) * .1, b.p.y + .02, b.p.z + cos(q) * .1, sin(q) * rr(.4, 1), rr(.4, .9), cos(q) * rr(.4, 1), .022, .5, [.40, .31, .20], .8, 1.4); if (d < 7) c.sound.scratch(.18); } } else { b.scr = 0; const e = max(.40, max(0, sin((k - 1.1) * 7.2)) ** .7); nod = DOWN[b.k][1] * e; pitch = DOWN[b.k][0] * e; } turnW = 0; }
      else if (b.act === PREEN) { nod = .55 + .14 * sin(b.t * 13); turnW = b.look > 0 ? 2.5 : -2.5; }
      else if (b.act === BATH) { low = 1.15; fold = .55; amp = .30 * max(0, sin(b.t * 2.1)); b.roll = damp(b.roll, .5 * sin(b.t * 1.3), 4, dt); nod = .5; if (rnd() < dt * 9 && d < 26 && sin(b.t * 2.1) > 0) c.fx.emit(b.p.x + rr(-.15, .15), b.p.y + .05, b.p.z + rr(-.15, .15), rr(-.6, .6), rr(.3, .9), rr(-.6, .6), .10, 1.1, [.72, .62, .48], .28, .1, .3); }
      else if (b.act === LOOK) { nod = b.peer || 0; /* now and then she shakes her feathers into place, or stands tall and beats her wings */ if (b.fuss > 0) { b.fuss -= dt; const k = 1.3 - b.fuss, w = ss(0, .2, k) * ss(1.3, 1.0, k); if (b.flap) { pitch = -.34 * w; nod = -.16 * w; fold = 1 - w; amp = .95 * w; if (!kid && d < 14 && !b.fw) { b.fw = 1; for (let i = 0; i < 2; i++) c.fx.emit(b.p.x, b.p.y + .25, b.p.z, rr(-.6, .6), rr(.3, .9), rr(-.6, .6), .018, 1.4, [.62, .50, .36], .8, .7, 0); } } else { b.roll = .16 * sin(b.fuss * 46) * w; fold = 1 - .22 * w; amp = .10 * w; pitch = .12 * w; } } else if ((b.fz = (b.fz ?? rr(3, 14)) - dt) < 0) { b.fz = rr(9, 26); b.fuss = 1.3; b.fw = 0; b.flap = rnd() < .5; b.at = max(b.at, 1.4); } const curious = !b.tame && this.seed && !ride && sp < .4 && d < 9 && d > 2.2; if (curious && rnd() < dt * .5) { b.act = WALK; const k = (d - 1.9) / d; b.to = { x: b.p.x + (me.x - b.p.x) * k, z: b.p.z + (me.z - b.p.z) * k }; b.at = 8; } if (d < 7) turnW = clamp(wrap(atan2(me.x - b.p.x, me.z - b.p.z) - b.yaw), -1.5, 1.5); }
      else if (b.act === CROW) { const k = 1.9 - b.at; pitch = -.42 * ss(0, .3, k) * ss(1.9, 1.5, k); nod = -.35 * ss(.1, .4, k) * ss(1.9, 1.5, k); turnW = 0; if (k > .35 && !b.cr) { b.cr = 1; fold = .5; amp = .5; } }
      // strangers step aside when she comes slowly
      if (!b.tame && dir === null && !ride && d < 1.35 && b.act !== EAT) { dir = away; want = .7; }
    }
    // horses do not look where they put their feet
    if ((b.hz = (b.hz ?? rnd()) - dt) < 0) { b.hz = .35; b.dodge = null; for (const H of c.herd()) { const e = hyp(H.pos.x - b.p.x, H.pos.z - b.p.z); if (e < 1.5 && !(ride && H === mover_(c)) && !(H === b.flyH && H.speed < .3)) b.dodge = atan2(b.p.x - H.pos.x, b.p.z - H.pos.z); } } if (b.dodge != null && b.act !== FLEE) { dir = b.dodge; want = max(want, 1.2); low = 0; }
    // ---- moving
    if (dir !== null) b.yaw += wrap(dir - b.yaw) * min(1, dt * agile); b.vv = damp(b.vv, dir !== null && abs(wrap(dir - b.yaw)) > 1.2 ? want * .2 : want, 9, dt); const v = b.vv; if (abs(v) > .02) { const x = b.p.x + sin(b.yaw) * v * dt, z = b.p.z + cos(b.yaw) * v * dt; if (offshore(x, z) < -2 && fresh(x, z) > .35) { b.p.x = x; b.p.z = z; } else { b.dir = b.yaw + 2.2; b.at = min(b.at, 0); if (b.act === WALK) b.act = LOOK; } for (const o of this.near) { const ex = b.p.x - o.x, ez = b.p.z - o.z, e = hyp(ex, ez), r = o.r + .13; if (e < r && e > .001) { b.p.x += ex / e * (r - e); b.p.z += ez / e * (r - e); if (b.act === WALK && rnd() < .05) b.at = -1; } } if (s.ranch.segs.length) s.ranch.block(b.p, .14); }
    b.p.y = height(b.p.x, b.p.z); if (b.act === FLEE && !kid) { b.hop = max(0, (b.hop || 0) + b.v.y * dt); b.v.y -= 5.5 * dt; if (b.hop <= 0) { b.hop = 0; b.v.y = b.tame ? 0 : rnd() < .5 ? rr(.5, 1.3) : 0; } } else if (b.hop > 0) { b.v.y -= 6 * dt; b.hop = max(0, b.hop + b.v.y * dt); amp = .7; fold = .2; }
    const leg = this.F[b.k].stand * b.s, step = kid ? 95 : 22 / b.s, m = min(1, abs(v) * (kid ? 5 : 2.8)); b.wk = (b.wk + v * dt * step) % 6.2832; b.st = damp(b.st, b.act === SCRATCH && b.scr ? .85 : m * (abs(v) > 1.5 ? 1.25 : .85), 12, dt); if (b.act === SCRATCH && b.scr) b.wk = (b.wk + dt * 22) % 6.2832; void leg;
    const walks = m > .1 && nod < .3 && b.act !== SCRATCH; if (walks) { const h = (b.wk / PI) % 1, x = h < .68 ? 1 - 2 * h / .68 : -1 + 2 * ss(0, 1, (h - .68) / .32); nod += (.19 * x - .05) * min(1, m * 1.4) * (abs(v) > 1.6 ? .45 : 1); } // the head stays behind, then catches up
    const q = nod > .4 || b.act === EAT ? 20 : walks ? 30 : 11; b.nod = damp(b.nod, nod, q, dt); b.pitch = damp(b.pitch, pitch, q * .8, dt); b.turn = damp(b.turn, turnW, b.act === LOOK || b.act === WALK || b.act === SIT && !night ? 26 : 12, dt); b.low = damp(b.low, low, 4, dt); b.fold = damp(b.fold, fold, fold < b.fold ? 16 : 6, dt); b.amp = damp(b.amp, amp, 12, dt); b.ph = (b.ph + dt * 34) % 6.2832; if (b.act !== BATH && !(b.fuss > 0 && !b.flap)) b.roll = damp(b.roll, v > .1 ? .075 * sin(b.wk) : 0, 10, dt);
    if (d < 11 && !night && b.act !== FLEE && rnd() < dt * (kid ? .10 : .045)) kid ? c.sound.peep(.5 * (1 - d / 14)) : c.sound.cluck(.55 * (1 - d / 14), rnd() < .7 ? 1 : 2);
  }
  /** a dog has it on its way: to there, at that pace */
  led(b, x, z, v) { if (b.act === FLEE && b.scared > 0) return; b.act = WALK; b.to = { x, z }; b.fast = v; b.at = 3; b.ledT = 1; }
  /** something to do next */
  choose(b, d) {
    { const h = b.tame && b.k < CHICK && rnd() < .45 && this.s.henwork?.find(b); if (h) { b.act = WALK; b.at = 14; b.to = { x: h.x + rr(-.15, .15), z: h.z + rr(-.15, .15) }; b.fast = 0; b.heap = h; return; } } const q = rnd(); b.look = rr(-1.3, 1.3); b.fast = 0; const far = hyp(b.p.x - b.home.x, b.p.z - b.home.z), R = b.tame ? 6.5 : 8.5; if (far > R || q < .38) { b.act = WALK; b.at = 14; b.to = null; for (let i = 0; i < 8; i++) { const a = far > R ? atan2(b.home.x - b.p.x, b.home.z - b.p.z) + rr(-.5, .5) : rr(0, 6.28), r = far > R ? min(far, rr(3, 7)) : rr(.5, 2.6), x = b.p.x + sin(a) * r, z = b.p.z + cos(a) * r; if (this.ok(x, z)) { b.to = { x, z }; break; } } if (far > 16) b.fast = 1.2; if (!b.to) { b.act = LOOK; b.at = 1.5; } return; }
    if (q < .62) { b.act = PECK; b.at = rr(2.5, 6); } else if (q < .76 && b.k !== CHICK) { b.act = SCRATCH; b.at = rr(2.5, 7); } else if (q < .84) { b.act = PREEN; b.at = rr(2, 4); } else if (q < .87 && b.k < 3 && this.c.weather.wet < .3) { b.act = BATH; b.at = rr(6, 12); } else if (q < .91) { b.act = SIT; b.at = rr(6, 16); } else { b.act = LOOK; b.at = rr(.8, 2.6); }
    if (b.k === COCK && rnd() < .06) this.call(b);
  }
  call(b) { b.act = CROW; b.at = 1.9; b.cr = 0; const me = this.c.me(), d = hyp(b.p.x - me.x, b.p.z - me.z); setTimeout(() => this.c.sound.crow(max(0, 1 - d / 150) ** 1.6), 320); }
  /** he has been looking forward to this all night */
  crow(dt, me, night, tod) { if (!(this.crows > 0) || night && tod > .5) return; if ((this.crowT -= dt) > 0) return; this.crowT = rr(5, 9); this.crows--; const b = this.L.filter(q => q.k === COCK && !q.dead && q !== this.held && q.act !== FLEE).sort((a, q) => hyp(a.p.x - me.x, a.p.z - me.z) - hyp(q.p.x - me.x, q.p.z - me.z))[0]; if (b && hyp(b.p.x - me.x, b.p.z - me.z) < 150) this.call(b); }
  // ---- eggs, nests and corn on the ground ----
  things(dt, cam) {
    const o = this.o; let i = 0, n = 0; for (const e of this.eggs) { if (hyp(e.x - cam.x, e.z - cam.z) > 45) continue; if (e.box !== undefined && !e.hi) { const y = this.s.coop.high(e); if (y !== null) { e.y = y; e.hi = 1; } } o.position.set(e.x, e.y + .004, e.z); o.rotation.set(0, e.x * 9, 0); o.scale.setScalar(1); o.updateMatrix(); if (e.box === undefined) this.nestM.setMatrixAt(n++, o.matrix); for (let k = 0; k < e.n && i < 24; k++) { const a = e.x * 7 + k * 2.2; o.position.set(e.x + (e.n > 1 ? cos(a) * .028 : 0), e.y + .030, e.z + (e.n > 1 ? sin(a) * .028 : 0)); o.rotation.set(0, a * 1.7, .1); o.updateMatrix(); this.eggM.setMatrixAt(i++, o.matrix); } }
    this.eggM.count = i; this.nestM.count = n; this.eggM.visible = i > 0; this.nestM.visible = n > 0; if (n || i) this.eggM.instanceMatrix.needsUpdate = this.nestM.instanceMatrix.needsUpdate = true;
    if (this.grain.length) { this.grain = this.feast > 0 ? this.grain.filter(g => !g.got) : []; let k = 0; for (const g of this.grain) { g.t += dt; const u = clamp(g.t / .45, 0, 1); if (g.t < 0) continue; o.position.set(g.x0 + (g.x - g.x0) * u, g.y0 + (g.y - g.y0) * u + .30 * sin(u * PI) * (1 - u * .3), g.z0 + (g.z - g.z0) * u); o.rotation.set(g.x * 9, g.z * 7, 0); o.scale.setScalar(1.15); o.updateMatrix(); this.cornM.setMatrixAt(k++, o.matrix); } this.cornM.count = k; this.cornM.visible = k > 0; this.cornM.instanceMatrix.needsUpdate = true; } else this.cornM.visible = false;
  }
  /** the line in the book of animals */
  row() { const m = this.mine.filter(b => b.k !== CHICK), y = this.L.filter(b => b.k === CHICK && b.tame).length; return m.length ? [m.length === 1 ? m[0].name : `${m.length} chickens`, [m.length > 1 ? m.map(b => b.name).join(', ') : m[0].k === COCK ? 'a rooster with opinions' : 'lays an egg where she lives', y ? `${y} chick${y > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ')] : null; }
}
const mover_ = c => c.horse();
