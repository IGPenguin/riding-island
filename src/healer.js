// Somebody who needs her. A wild horse nobody has met yet, on three legs in a lonely place. It cannot run away, so everything has to be its own idea:
// food and three steps back, sitting about, a hand, a wet cloth, a bandage, a hoof, a short walk. After five days it runs, and decides by itself where to.
import * as THREE from 'three';
import { height, offshore, fresh, share, CONE } from './island.js';
import { pathAt, reserved, racing } from './shade.js';
import { Prints } from './effects.js';
import { he, him, his } from './nature.js';
import { Herbs } from './herbs.js';
import { LegWork } from './legwork.js';
import { Ails } from './ails.js';
import { binding } from './greens.js';
import { NIGHT, SAIL } from './story.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, sqrt, PI } = Math, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), clamp = (x, a, b) => x < a ? a : x > b ? b : x, wrap = a => atan2(sin(a), cos(a)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
/** seconds of doing nothing beside it that make a day; how near it lets her come, by day; how lame it is and how thick the leg, by day, before and after */
const QUIET = 22, RING = [7, 4.6, 3.0, 1.2, 1.0, .9], LAME = [1, .90, .72, .55, .40, .06], THICK = [1, 1, .85, .55, .25, .05];
/** from which day of the game on; how far from home; how much care brings it home by itself */
const FROM = 5, FAR = [105, 235], HOME = .92;
const FOOD = ['grass', 'carrot', 'banana'], WORD = { grass: 'grass', carrot: 'a carrot', banana: 'a banana' }, GENES = ['EeAannnnnnnn', 'EeaannDnnnnn', 'EeAACnnnnnnn', 'eeAannnnnnTn'].map(q => Object.fromEntries([...'EACDGT'].map((k, i) => [k, q.slice(i * 2, i * 2 + 2)])));
/** what she only has to find out once in her life, not with every patient */
const LEARN = ['slow', 'back', 'sit', 'walk', 'call2', 'nofood', 'nohand', 'quick'];
export class Healer {
  constructor(s) {
    this.s = s; this.c = s.c; this.P = null; this.H = null; this.A = { m: 'stand', t: 0 }; this.sit = null; this.hand = null; this.next = FROM; this.no = 0; this.told = {}; this.v = new V(); this.v2 = new V(); this.tk = 0; this.d = 1e9; this.herbs = new Herbs(s); this.legs = new LegWork(s, this); this.ails = new Ails(s, this); this.heap = this.bundle(); this.fist = this.bundle(.5); this.heap.visible = this.fist.visible = false; s.group.add(this.heap, this.fist);
    this.tr = new Prints(64); this.tr.mesh.visible = false; s.group.add(this.tr.mesh);
  }
  // ---- words ----
  /** a late line may come when the horse has already gone */
  fill(t, H = this.H) { H ??= {}; return t.replace(/NAME/g, H.name || 'It').replace(/\bHIM\b/g, him(H)).replace(/\bHIS\b/g, his(H)).replace(/\bHE\b/g, he(H)); }
  say(t, ms = 3600) { this.c.toast(this.fill(t), ms); }
  /** a thought about it that comes once, for this animal */
  once(k, t, ms = 3800, wait = 0) { const P = this.P, d = P?.said ?? this.told; if (d[k] || this.no > 0 && LEARN.includes(k)) return false; d[k] = 1; this.s.dirty = true; wait ? setTimeout(() => this.c.playing() && !this.s.panel && this.say(t, ms), wait) : this.say(t, ms); return true; }
  // ---- when, and where ----
  get day() { return this.s.diary?.page.n || 1; }
  /** not on the night of the volcano, and not while there is a ship in the bay */
  get hush() { const ch = this.s.diary?.ch; return ch === NIGHT || ch === SAIL; }
  /** a lonely place: flat, open to look at, not near anything she has built */
  site() {
    const s = this.s, c = this.c, B = s.cats.base?.() || c.me(), flat = (x, z, r) => { const h = height(x, z); let m = 0; for (let i = 0; i < 8; i++) m = max(m, abs(height(x + cos(i * .785) * r, z + sin(i * .785) * r) - h)); return m; }; let best = null, m = -1e9;
    for (let i = 0; i < 420; i++) { const a = i * 2.39996 + this.day, r = FAR[0] + (FAR[1] - FAR[0]) * sqrt((i % 97) / 97), x = B.x + cos(a) * r, z = B.z + sin(a) * r, o = offshore(x, z); if (o > -26 || hypot(x, z) < CONE.R + 12 || fresh(x, z) < 9 || share('jungle', x, z) > .35 || reserved(x, z, 4) || racing(x, z, 5) || pathAt(x, z) > .10 || c.solids.some(q => abs(q.x - x) < 6 && hypot(q.x - x, q.z - z) < q.r + 3.4) || s.builds.some(b => hypot(b.x - x, b.z - z) < 70) || s.ranch.segs.some(q => abs(q.a.x - x) + abs(q.a.z - z) < 60)) continue;
      const f = flat(x, z, 2.2); if (f > .34) continue; const k = -f * 3 - flat(x, z, 7) * .35 + ss(60, 14, fresh(x, z)) * .5 + rnd() * .5; if (k > m) { m = k; best = { x, z }; } } return best;
  }
  /** it is there in the morning, as if it had always been. Built behind the black picture of the night, because a horse takes a moment */
  arrive() {
    const c = this.c, s = this.s; if (this.P || this.hush || this.day < this.next || s.diary.ch < 2 || !c.herd().some(h => h.tame && h.age >= 3) || c.herd().length > 12) return false; const p = this.site(); if (!p) return false; const L = c.herd().filter(h => h.tame && h.age >= 3), sex = L.filter(h => h.sex === 'm').length < L.length / 2 ? 'm' : 'f';
    const H = c.newHorse({ sex, g: GENES[this.no % 4], age: this.no % 2 ? 2 : 3, tame: false, x: p.x, z: p.z, ch: 'shy' }); this.P = { id: H.id, st: 0, x: p.x, z: p.z, leg: rnd() < .5 ? 1 : 2, tr: 0, d: 0, said: {}, D: { n: this.day } }; this.take(H); H.fed = .12; H.yaw = rnd() * 6; H.motion.life.lieW = 1; H.motion.life.lie = 1; H.motion.life.side = this.P.leg === 1 ? -1 : 1; this.A = { m: 'lie', t: 0 }; this.flatten(); this.tracks(); this.birds(1); s.dirty = true; return true;
  }
  take(H) { this.H = H; H.ward = 1; H.dirt = .75; H.bond = 0; H.shine = 0; this.show(); }
  /** how it looks today: the limp, the thick leg, the scratch on the shoulder, the bandage */
  show() { const P = this.P, H = this.H; if (!P || !H) return; const i = clamp(P.st, 0, 5), k = P.ok ? 1 : 0, n = min(5, i + 1), after = (l) => l[i] + (l[n] - l[i]) * k * .6; H.lame = P.st > 5 ? 0 : P.leg; H.hurt = P.st > 5 ? 0 : after(LAME); H.uSore.value.set(P.leg === 1 ? 1 : -1, .31, 1, P.st > 5 ? 0 : after(THICK)); H.scr = (P.leg === 1 ? 1 : -1) * max(0, .95 - i * .2); if (P.st > 5 || H.hurt < .1) H.lame = P.st > 5 ? 0 : H.lame; this.legs.dress(H, P.st > 5 ? 0 : P.wr || 0, P.leg - 1); }
  /** where it has lain the grass is flat */
  flatten() { const P = this.P; for (let i = 0; i < 4; i++) { const a = i * 2.4 + P.leg, r = i ? .75 : 0; this.c.mow?.(P.x + cos(a) * r, P.z + sin(a) * r); } }
  /** three hooves, and a line where the fourth one was dragged */
  tracks() {
    const P = this.P, T = this.tr, B = this.s.cats.base?.() || this.c.me(); let x = P.x, z = P.z, a = atan2(B.x - x, B.z - z) + .4; const o = T.o; T.mesh.position.set(0, 0, 0); for (let i = 0; i < 64; i += 4) { a += sin(i * .7) * .16; const f = [sin(a), cos(a)], put = (l, k, sx, sz) => { const X = x + f[1] * l + f[0] * k, Z = z - f[0] * l + f[1] * k, n = i / 4 * 4; o.position.set(X, height(X, Z) + .012, Z); o.rotation.set(0, a + PI, 0); o.scale.set(sx, 1, sz); o.updateMatrix(); return [n, o.matrix.clone()]; }; const e = P.leg === 1 ? 1 : -1; [put(-.13 * e, 0, 1.1, 1.1), put(.12, .42, 1.1, 1.1), put(-.12, .95, 1.1, 1.1), put(.15 * e, .7, .34, 5.2)].forEach(([, m], j) => { T.mesh.setMatrixAt(i + j, m); T.life.array[i + j] = 1e6; }); if (i > 4) this.c.mow?.(x, z); x += f[0] * 1.35; z += f[1] * 1.35; } T.mesh.instanceMatrix.needsUpdate = T.life.needsUpdate = true;
  }
  /** a few gulls that have nothing better to do than turn above it: seen from far away */
  birds(on) { const G = this.c.animals().birds?.[0]; if (G) { if (on && this.P) G.over = { x: this.P.x, z: this.P.z, k: 1, go: 0 }; else if (G.over) G.over.go = 1; } }
  // ---- once a frame ----
  /** patients are driven from here; a friend that stayed wild only while it cares to be near her */
  takes(H) { return H === this.H && (H.ward === 1 || this.pal(H)); }
  drive(H, dt) {
    const A = this.A, L = H.motion.life, c = this.c, me = c.me(), P = this.P; A.t += dt; H.scare = 0; H.nerve = 0; H.bolt = 0; H.goal = null; H.arrived = .5; H.nosy = 0; H.watch = 0; let gz = 0, q = null; const D = this.d = hypot(H.pos.x - me.x, H.pos.z - me.z); L.at = D < 40 && A.m !== 'heap' && A.m !== 'lie' && A.m !== 'run' ? { x: me.x, z: me.z } : null;
    if (P.st < 2 && D < 14 && !P.D.calm) { L.alertW = 1; L.ex = max(L.ex, .55); } else if (A.m !== 'look') L.alertW = 0; if (this.s.body.g?.H === H) { A.m = 'held'; A.t = 0; } else if (A.m === 'held') this.mode('stand');
    switch (A.m) {
      case 'lie': L.lift = 0; if (!L.lieW && L.lie < .02) H.motion.do('lie'); L.nap = D > 60 ? 1 : 0; if (D < 13 && c.playing()) { L.lieW = 0; L.nap = 0; this.mode('stand'); this.found(); } return [0, null, gz];
      case 'heap': [q, gz] = this.eat(H, dt, D); return [...q, gz];
      case 'away': { if (A.t > 1.9 || D > 8.5) this.mode('stand'); const home = hypot(H.pos.x - P.x, H.pos.z - P.z), a = home > 5 ? atan2(P.x - H.pos.x, P.z - H.pos.z) : atan2(H.pos.x - me.x, H.pos.z - me.z); return [abs(wrap(a - H.yaw)) < 1.2 ? .8 : .25, a, 0]; }
      case 'come': return [...this.closer(H, dt, D), 0];
      case 'hand': return [...this.taking(H, dt, D), 0];
      case 'follow': return this.behind(H, dt, D);
      case 'run': case 'look': case 'back': case 'off': return this.free(H, dt, D);
      case 'held': L.lowW = this.s.body.g?.own ? .72 : 0; return [0, null, 0];
      default:
    }
    return this.stand(H, dt, D);
  }
  mode(m) { const L = this.H?.motion.life; this.A = { m, t: 0 }; if (L) { L.lowW = 0; L.lickW = 0; L.longW = 0; L.lift = 0; L.hark = -1; } }
  /** on three legs, with both eyes on her. Grass, when nobody is near; a few painful steps back when somebody is too near */
  stand(H, dt, D) {
    const c = this.c, P = this.P, R = c.rider, L = H.motion.life, me = c.me(), foot = c.mode() === 'walk', lim = this.ring(), a = atan2(me.x - H.pos.x, me.z - H.pos.z), off = wrap(a - H.yaw); if (D > 26 && P.st < 2 && this.A.t > 25 && c.weather.night > .4) { this.mode('lie'); return [0, null, 0]; } if (D < 40) L.hark = -1;
    if (this.heapFor(D)) { this.mode('heap'); return [0, null, 0]; } if (H.ward === 1 && c.playing() && D < lim && !this.sit && !this.s.petting && this.A.t > (foot && R.speed > 3 ? .1 : .7)) return this.shrink(H, D); if (this.sit && this.sat(H, dt, D)) return [0, null, 0];
    // it does not turn its back on her, and turning hurts: small steps
    if (D < 16 && abs(off) > 1.25) this.tn = 1; else if (abs(off) < .5) this.tn = 0; if (this.tn) return [.16, H.yaw + clamp(off, -.16, .16), 0]; const calm = P.st > 1 && D < 12 || D > 24; return [0, null, calm && (this.A.t % 26) > 9 && !this.hand ? .9 : 0];
  }
  ring() { const P = this.P; return P.st > 5 ? 0 : RING[clamp(P.st, 0, 5)] * (P.D.calm ? .62 : 1) * (this.s.hatted ? .94 : 1); }
  shrink(H, D) { const P = this.P, c = this.c; this.mode('away'); P.tr = max(0, P.tr - .01); c.sound.snort(); c.sound.breath?.(.16, .4); this.once('ring', 'It hobbles away from me, and that hurts. So I stay over here.', 4200); return [.7, atan2(H.pos.x - c.me().x, H.pos.z - c.me().z), 0]; }
  // ---- the first time ----
  found() {
    const P = this.P, s = this.s; if (P.st) return; s.touchHorse?.(this.H); P.st = 1; P.D = { n: this.day }; this.birds(0); this.show(); this.c.sound.snort(); s.log('patient'); s.dirty = true; s.save(); this.say(this.H.age < 3 ? 'Not grown up yet, and all alone. And that foot won’t carry it.' : this.no ? 'Another one. On three legs, like the last.' : 'A horse I have never seen. It can’t put that foot down.', 4600); setTimeout(() => this.c.playing() && this.once('slow', 'It would run if it could. Grass, then. And then I go away again a bit.', 4800), 5200);
  }
  /** a neigh from far away that does not stop */
  calls(dt) {
    const P = this.P, c = this.c, s = this.s; if (P.st || this.hush) return; const me = c.me(), d = hypot(P.x - me.x, P.z - me.z); if (d > 300 || c.weather.night > .8) return; if ((this.nT = (this.nT ?? 9) - dt) > 0) return; this.nT = 13 + rnd() * 12 + d * .03; if (s.panel || s.open || s.rest || s.rides.run || c.combo()) return; const v = clamp(.50 - d / 560, .10, .44); c.sound.whinny(v); setTimeout(() => c.playing() && c.sound.whinny(v * .6), 1500); if (d < 90) this.H.motion.life.call = 1.25; P.heard = (P.heard || 0) + 1; if (P.heard === 1) s.dirty = true;
    if (!this.once('call1', 'Somebody is calling. None of mine sounds like that.', 4200, 1700) && P.heard > 2) this.once('call2', 'There it is again. And gulls, going round and round over one spot.', 4600, 1700);
  }
  // ---- food on the ground ----
  /** a bundle of grass, or what else there is; k: how big */
  bundle(k = 1) {
    const G = new THREE.Group(), P = [], C = [], I = [], R = (() => { let q = 7; return () => (q = (q * 16807) % 2147483647) / 2147483647; })(); for (let i = 0; i < 120; i++) { const a = R() * 6.28, r = R() ** .6 * .17 * k, l = (.10 + R() * .10) * k, y = (.02 + R() * .075 * (1 - r / (.2 * k))) * k, b = a + (R() - .5) * 2, x = cos(a) * r, z = sin(a) * r, w = .0032, dx = cos(b), dz = sin(b), o = P.length / 3, c = .7 + R() * .6; P.push(x - dx * l - dz * w, max(.004, y - .02), z - dz * l + dx * w, x - dx * l + dz * w, max(.004, y - .02), z - dz * l - dx * w, x, y + .018 * k, z, x + dx * l, max(.003, y - .012 * R()), z + dz * l); C.push(...[0, 1, 2, 3].flatMap(j => [.16 * c * (j === 3 ? 1.5 : 1), .26 * c * (j === 3 ? 1.2 : 1), .055 * c])); I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const M = this.herbs.m, m = new THREE.Mesh(g, M); m.castShadow = k === 1; m.receiveShadow = true; G.add(m);
    const cone = (n, c0, c1, w) => { const q = [], T = new THREE.ConeGeometry(.016, .15, 7).rotateZ(PI / 2 + .06), p = T.attributes.position, K = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) K.set(p.getX(i) > .055 ? c1 : c0, i * 3); T.setAttribute('color', new THREE.BufferAttribute(K, 3)); T.deleteAttribute('uv'); for (let i = 0; i < n; i++) { const o = new THREE.Mesh(T, M); o.position.set((i % 2) * .03 - .015, .017 + (i > 1 ? .025 : 0), i * w - .03); o.rotation.y = i * .5; o.castShadow = true; q.push(o); } const K2 = new THREE.Group(); K2.add(...q); return K2; }; G.carrot = cone(k === 1 ? 3 : 1, [.62, .19, .025], [.13, .26, .04], .03); G.banana = cone(k === 1 ? 3 : 2, [.74, .50, .045], [.30, .22, .05], .024); G.grass = m; G.add(G.carrot, G.banana); G.is = f => { for (const q of FOOD) G[q].visible = q === f; }; G.is('grass'); return G;
  }
  get food() { return FOOD.find(f => this.s.items[f] > 0); }
  /** it goes there once she has gone away from it far enough */
  heapFor(D) { const h = this.P?.hp || this.pail, H = this.H; if (!h || H.motion.life.lie > .02 || this.hand) return null; const me = this.c.me(), e = hypot(h.x - me.x, h.z - me.z), need = [0, 3.6, 2.4, 1.4, 1, .8, 2.5][clamp(this.P.st, 0, 6)]; return hypot(h.x - H.pos.x, h.z - H.pos.z) < 16 && (e > need || this.sit && e > 1) ? h : null; }
  get pail() { const q = this.P?.pail; return q && q.l > .06 ? q : null; }
  put(f) {
    const s = this.s, c = this.c, R = c.rider, H = this.H, P = this.P, a = atan2(H.pos.x - R.pos.x, H.pos.z - R.pos.z), d = min(1.0, max(.55, this.d - 2.2)), x = R.pos.x + sin(a) * d, z = R.pos.z + cos(a) * d; R.yaw = a; s.busy = .5; s.hands.take(x, height(x, z) + .1, z, () => { if (f === 'pail') { P.pail = { x, z, l: s.bucket.level }; s.items.bucket--; s.bucket.level = 0; if (s.tool === 'bucket') s.tool = null; c.sound.thud(); this.setPail(); } else { s.items[f]--; P.hp = { x, z, f, k: 1 }; c.sound.rustle(); } s.dirty = true; this.setHeap(); s.save(); }); this.once('back', 'Now three steps back. Four.', 3000, 900);
  }
  setHeap() { const h = this.P?.hp, G = this.heap; G.visible = !!h; if (h) { G.position.set(h.x, height(h.x, h.z), h.z); G.is(h.f); G.scale.setScalar(.35 + .65 * h.k); } }
  setPail(q = this.P?.pail) {
    if (!q) { if (this.pm) this.pm.visible = false; return; } if (!this.pm) { const B = this.s.bucket.M, G = this.pm = new THREE.Group(); for (const m of B.children) { const o = new THREE.Mesh(m.geometry, m.material); o.castShadow = m !== this.s.bucket.W; o.receiveShadow = true; G.add(o); if (m === this.s.bucket.W) G.W = o; } this.s.group.add(G); }
    const G = this.pm; G.visible = true; G.position.set(q.x, height(q.x, q.z) + .425, q.z); G.W.visible = q.l > .05; G.W.position.y = -.39 + .175 * q.l; G.W.scale.setScalar(.93 + .1 * q.l);
  }
  /** nose down into it, bite by bite */
  eat(H, dt, D) {
    const A = this.A, P = this.P, c = this.c, s = this.s, L = H.motion.life, w = !P.hp, h = P.hp || this.pail, me = c.me(); if (!h || hypot(h.x - me.x, h.z - me.z) < (P.st < 3 ? 1.7 : .5) && !this.sit) { this.mode('stand'); return [[0, null], 0]; } const d = hypot(h.x - H.pos.x, h.z - H.pos.z), a = atan2(h.x - H.pos.x, h.z - H.pos.z), far = s.salt.reach(H) + (w ? .03 : .06); L.at = null;
    if (!A.p) { if (A.t < 1.6) return [[0, null], 0]; /* first it looks, for a while */ if (d > far + .10) { const go = (A.t * .55) % 1 < .24 && P.st < 2 && d > far + .6 ? 0 : 1; return [[go * min(.75, .22 + (d - far) * .8), a], 0]; } if (d < far - .10) { H.bk = .3; return [[0, a], 0]; } A.p = 1; A.u = 0; if (!P.D.met) { P.D.met = 1; } }
    A.u += dt; if (abs(wrap(a - H.yaw)) > .12 && A.u < 2) return [[.05, a], 0]; L.lift = w ? .16 : 0; if (H.graze > .75) { if (w) { h.l = max(0, h.l - dt / 11); this.setPail(); if ((A.n = (A.n || 0) - dt) < 0) { A.n = .62; if (D < 14) c.sound.burst(620, .12, .07, 'bandpass', 2, 380); } if (!this.pail) this.ate(H, 'water'); } else { h.k -= dt / 8.5; this.setHeap(); if ((A.n = (A.n || 0) - dt) < 0) { A.n = 1.1; if (D < 14) c.sound.munch(); } if (h.k <= 0) { P.hp = null; this.setHeap(); this.ate(H, 'food', h.f); } } } if (H.motion.life.act) H.motion.life.act.end = 1; L.upG = 0; L.upT = 2; return [[0, null], 1];
  }
  ate(H, k, f) {
    const P = this.P, D = P.D, s = this.s; this.mode('stand'); H.fed = min(1, H.fed + (k === 'water' ? .05 : f === 'grass' ? .24 : .35)); H.motion.do(k === 'water' ? 'nod' : 'shake'); if (!D[k]) { D[k] = 1; P.tr += .07; } s.dirty = true; if (P.st === 6) return this.gift(); s.log('fedpatient');
    if (k === 'water') this.once('drank', 'It drank until the bucket rang.', 3400); else this.once('ate', 'It ate, and looked at me the whole time. Then it looked at my bag.', 4200); if (P.st === 1 && !P.ok) this.once('sit', 'I could just sit here a while. Doing nothing, where it can see me.', 4400, 5200);
  }
  // ---- sitting in the grass ----
  down() { const s = this.s, R = this.c.rider, a = atan2(this.H.pos.x - R.pos.x, this.H.pos.z - R.pos.z); this.sit = { t: 0, k: 0, e: 0, yaw: a + (this.P.leg === 1 ? .5 : -.5) }; s.tool0_ = s.tool; s.tool = null; R.speed = 0; this.c.sound.rustle(); }
  up() { if (!this.sit) return; const s = this.s; this.sit = null; if (s.tool0_ && !s.tool) s.tool = s.tool0_; this.c.sound.rustle(); if (this.A.m === 'come') this.mode('stand'); }
  action() { return { d: 0, label: 'Get up again', run: () => this.up() }; }
  /** while she looks at the grass instead of at it, it can afford to be curious. True: it has something to do */
  sat(H, dt, D) {
    const P = this.P, T = P.D, L = H.motion.life, c = this.c, S = this.sit; if (P.st !== 1 || D > 13) { if (P.st > 1 && !T.sat) { T.q = (T.q || 0) + dt; if (T.q > 6 && D > 2.6) { this.mode('come'); return true; } if (T.q > 15) { T.sat = 1; P.tr += .08; this.once('doze', 'It stands there and dozes. I keep watch. That seems to be the arrangement.', 4400); L.lickW = 0; } } return false; }
    const was = T.q || 0, u = T.q = was + dt, at = x => was < x && u >= x; L.hark = u > 3 && u < 15 ? P.leg - 1 : -1; if (at(3)) this.say('I’m only sitting here. I’m not even looking.', 3400); if (at(8)) { T.calm = 1; c.sound.breath?.(.12, .7); } L.lowW = u > 9 ? .5 * ss(9, 12, u) : 0; if (at(12)) { this.say('It licks its lips. That’s a horse making up its mind.', 3800); } L.lickW = u > 12 && u < 16 ? 1 : 0; if (at(16.5) && D > 3.2) { this.mode('come'); return true; }
    if (u > QUIET && !P.ok) { L.lowW = 0; this.done('That sigh was the first today. Its, and mine. Tomorrow I’ll come back.', () => c.sound.breath?.(.2, 1)); P.tr += .10; } return true;
  }
  /** two or three steps nearer, and a long neck */
  closer(H, dt, D) {
    const A = this.A, L = H.motion.life, me = this.c.me(), T = this.P.D, stop = this.P.st < 2 ? 3.1 : 2.2 * H.size, a = atan2(me.x - H.pos.x, me.z - H.pos.z); if (this.sit) T.q = (T.q || 0) + dt; if (!this.sit && !this.hand && !(this.P.st === 6)) { this.mode('stand'); return [0, null]; } if (!A.p) { if (D > stop && (A.t < 14 || A.pal && A.t < 40)) return [A.pal ? D > 15 ? 3.6 : D > 6 ? 1.7 : .8 : (A.t * .5) % 1 < .3 ? 0 : .6, a]; A.p = 1; A.u = 0; } A.u += dt; L.lowW = A.u < 3.4 ? 1 : 0; L.sniff = 1; if (A.u > .9 && !A.b) { A.b = 1; this.c.sound.breath?.(.18, .8); if (this.P.st === 1) this.say('Three steps. On its own, towards me.', 3400); } if (A.u > 4.6) this.mode('stand'); return [0, null];
  }
  /** where its lips are */
  lips(H) { const m = H.motion, b = H.bone('Head'); b.updateWorldMatrix(true, false); return this.v.set(0, m.lip[0], m.lip[1]).applyMatrix4(b.matrixWorld); }
  // ---- grass out of her hand ----
  offer(f) { const R = this.c.rider, s = this.s; this.hand = { t: 0, k: 0, f, yaw: atan2(this.H.pos.x - R.pos.x, this.H.pos.z - R.pos.z), x: R.pos.x, z: R.pos.z }; s.tool0_ = s.tool; s.tool = null; this.fist.is(f); this.fist.scale.setScalar(1); this.mode('hand'); }
  drop() { const s = this.s; if (!this.hand) return; this.hand = null; this.fist.visible = false; if (s.tool0_ && !s.tool) s.tool = s.tool0_; }
  taking(H, dt, D) {
    const h = this.hand, A = this.A, c = this.c, P = this.P, L = H.motion.life, s = this.s; if (!h) { this.mode('stand'); return [0, null]; } const d = 1.46 * H.size + .56, a = h.yaw + PI, tx = h.x + sin(h.yaw) * d, tz = h.z + cos(h.yaw) * d, e = hypot(tx - H.pos.x, tz - H.pos.z), face = abs(wrap(a - H.yaw)), first = !P.D.hand && P.st === 2;
    if (!A.p) { if (A.t < (first ? 2.6 : 1)) return [0, null]; if (first) L.longW = e < 1.2 && e > .35 ? .7 : 0; if ((e > .16 || face > .2) && A.t < 24) { const wait = first && (A.t * .42) % 1 < .34 && e > .5; return [wait ? 0 : e > .16 ? min(P.st > 5 ? 1.6 : .7, .18 + e * .6) : .06, e > .45 ? atan2(tx - H.pos.x, tz - H.pos.z) : H.yaw + clamp(wrap(a - H.yaw), -.2, .2)]; } if (e > .6) { this.drop(); this.mode('stand'); return [0, null]; } A.p = 1; A.u = 0; }
    L.at = null; L.longW = 0; L.lowW = A.u < 4.4 ? max(.1, (1.56 - 1.01 / H.size) / .53) : 0; /* the last hand's breadth: until the lips are over her palm */ const f0 = this.lips(H).sub(this.v2.set(h.x + sin(h.yaw) * .60, 0, h.z + cos(h.yaw) * .60)), gap = -(f0.x * sin(H.yaw) + f0.z * cos(H.yaw)); A.v = (A.v || 0) + dt; if (A.u < .1 && A.v < 5 && (A.v < 1 || abs(gap) > .05)) { if (gap < -.04) { H.bk = min(.4, .1 - gap); return [0, null]; } return [gap > .04 ? min(.5, .14 + gap) : 0, null]; } A.u += dt; if (A.u > 1.5) { L.lickW = A.u < 4.6 ? 1 : 0; this.fist.scale.setScalar(max(.05, 1 - (A.u - 1.5) / 2.4)); if (!A.m1) { A.m1 = 1; c.sound.munch(); c.input.rumble(.25, 90); } if (A.u > 3 && !A.m2) { A.m2 = 1; c.sound.munch(); } } if (A.u < 5) return [0, null];
    const f = h.f; s.items[f]--; H.fed = min(1, H.fed + .2); s.dirty = true; this.drop(); this.mode('stand'); if (!P.D.hand) { P.D.hand = 1; P.tr += .12; } if (P.st === 6) this.gift(); else { P.D.calm = 1; c.sound.nicker?.(.5); this.once('hand', 'Whiskers, and then lips, very carefully. It took it out of my hand.', 4400); } s.log('fed'); return [0, null];
  }
  // ---- the leg ----
  /** a day's work is done: it needs the night now */
  done(t, f) { const P = this.P, s = this.s; if (P.ok) return; P.ok = 1; P.d = this.day; f?.(); this.show(); s.hearts({ pos: this.H.pos, yaw: this.H.yaw, size: .9 }); s.log('healed'); s.dirty = true; this.c.sound.scratch?.(); if (t) this.say(t, 4400); s.save(); }
  /** what the work on the leg has come to. k: which */
  worked(H, k) {
    const P = this.P, s = this.s; if (H !== this.H || !P || P.st > 5) return this.ails.worked(H, k); if (k === 'cool') { P.tr += .1; H.motion.do('nod'); this.done('It puts the toe down, and leaves it there. Tomorrow a wrap. A bandage, or eucalyptus tied on.'); }
    else if (k === 'wrap') { P.tr += .1; this.done('It looks at its white leg as if I had painted it. Now it has to rest.'); } else if (k === 'off') { P.wr = 0; this.show(); P.tr += .1; this.mode('run'); P.ok = 1; s.dirty = true; }
  }
  /** the hoof is up, and there it is. Called from the picking (body.js) */
  splinter(H, g) { g.out = 1; const P = this.P; H.hurt = .3; P.tr += .1; this.c.sound.burst(1900, .05, .25, 'bandpass', 5, 1200); this.say('There. A splinter of black lava, as long as my thumb nail. No wonder.', 4600); this.s.dirty = true; }
  hoofed(g) { const P = this.P; if (!g.out) return; P.D.hoof = 1; this.H.motion.do('stamp'); this.H.hurt = .3; this.s.save(); setTimeout(() => this.c.playing() && this.once('walk', 'It puts the foot down. All of it. If I walk a bit, slowly, will it come?', 4600), 4200); this.mode('follow'); }
  // ---- the first walk ----
  behind(H, dt, D) {
    const c = this.c, P = this.P, me = c.me(), R = c.rider, a = atan2(me.x - H.pos.x, me.z - H.pos.z), A = this.A; if (c.mode() !== 'walk' || D > 26) return [0, null, .9]; if (D > 2.5 * H.size && (R.speed > .25 || D > 4.2)) { P.D.way = (P.D.way || 0) + H.speed * dt; P.x = H.pos.x; P.z = H.pos.z; if (P.D.way > 3) this.once('comes', 'It’s coming. One, two, three, and a bit.', 3600); if (P.D.way > 24 && !P.ok) { this.done(`Twenty steps, and HE never once looked at that leg.`); this.mode('stand'); } return [min(1.35, .35 + (D - 2.3) * .5), a, 0]; } return [0, abs(wrap(a - H.yaw)) > .5 ? H.yaw + clamp(wrap(a - H.yaw), -.2, .2) : null, A.t > 6 && R.speed < .1 ? .8 : 0];
  }
  // ---- and then it runs ----
  /** first it does not believe it. Then a trot, a canter, once round and round, and a long look back */
  free(H, dt, D) {
    const A = this.A, c = this.c, s = this.s, P = this.P, L = H.motion.life, me = c.me(); H.lame = 0; H.hurt = 0; L.at = null;
    if (A.m === 'run') {
      if (!A.p) { A.p = 1; A.x = H.pos.x; A.z = H.pos.z; A.s = rnd() < .5 ? 1 : -1; H.motion.do('stamp'); } if (A.t < 1.2) return [0, null, 0]; if (A.p === 1) { A.p = 2; H.motion.do('shake'); this.say('Four legs. It counts them.', 3000); } if (A.t < 3.6) return [0, null, 0]; if (A.t < 5.4) return [1.4, H.yaw, 0];
      const far = hypot(H.pos.x - A.x, H.pos.z - A.z), out = offshore(H.pos.x, H.pos.z) > -12 || fresh(H.pos.x, H.pos.z) < 5 || abs(height(H.pos.x + sin(H.yaw) * 5, H.pos.z + cos(H.yaw) * 5) - H.pos.y) > 2.6, v = A.t < 8 ? 3.4 : 8.2; if (A.t > 8 && H.speed > 5 && (A.n = (A.n ?? .6) - dt) < 0) { A.n = 2.4; H.air = true; H.vy = 2.2; H.buckS = rnd() < .5 ? 1 : -1; A.b = .5; c.sound.thud(); } H.buck = A.b > 0 ? sin(min(1, (A.b -= dt) / .5) * PI) * .8 : 0; if (A.p === 2 && A.t > 8.4) { A.p = 3; c.sound.whinny(.9); c.sound.swell?.(1); }
      if (A.t > 21 && D > 13 || A.t > 32) { H.buck = 0; c.sound.swell?.(0); this.mode('look'); return [2, null, 0]; } return [v, out || far > 27 ? atan2(A.x - H.pos.x, A.z - H.pos.z) + A.s * .5 : H.yaw + A.s * .55 + .4 * sin(A.t * 1.3), 0];
    }
    if (A.m === 'look') { // it stands over there and could go anywhere
      L.at = { x: me.x, z: me.z }; const a = atan2(me.x - H.pos.x, me.z - H.pos.z); if (!A.p) { if (A.t < 2.2) return [0, a, 0]; A.p = 1; L.alertW = 1; c.sound.whinny(.8); L.call = 1.25; A.x = me.x; A.z = me.z; this.say('It could go now. So I turn round and walk home, and don’t look back.', 5200); } L.alertW = 1; const gone = hypot(me.x - A.x, me.z - A.z) > 11 && D > 8 || A.t > 40; if (c.rider.speed > 3 && D < 10) { this.mode('off'); return [4, null, 0]; } if (gone) { L.alertW = 0; this.mode(P.tr >= HOME ? 'back' : 'off'); } return [0, abs(wrap(a - H.yaw)) > .3 ? a : null, 0];
    }
    if (A.m === 'back') { if (!A.p) { A.p = 1; c.sound.nicker?.(.8); } const a = atan2(me.x - H.pos.x, me.z - H.pos.z); if (c.mode() === 'walk' && D < 2.6 * H.size) { if (!A.u) { A.u = .01; H.motion.do('nudge'); c.rider.lkV = (c.rider.lkV || 0) + 1.4; c.sound.nicker?.(1); this.say('Hooves behind me. Then a nose between my shoulders.', 4200); } A.u += dt; if (A.u > 2.6 && !s.panel && !s.open && !(s.busy > 0)) this.stays(H); return [0, a, 0]; } return [D > 14 ? 5 : D > 6 ? 3 : 1.6, a, 0]; }
    // off: into the hills, but not without a word
    L.at = null; if (!A.p) { A.p = 1; H.rear(); c.sound.whinny(1); A.a = atan2(H.pos.x - me.x, H.pos.z - me.z); this.say('It thanked me in Horse, very loudly, and went.', 4600); } if (A.t < 2.8) return [0, null, 0]; H.rearT = -1; /* its own clock stands still while nobody sees it */ if (A.t > 13 || D > 90) { this.parted(H); return [3, null, 0]; } const s_ = offshore(H.pos.x, H.pos.z); return [9, s_ > -14 ? atan2(-H.pos.x, -H.pos.z) + .8 : A.a, 0];
  }
  /** it is hers, or she is its */
  stays(H) {
    const s = this.s, c = this.c, P = this.P; this.mode('stand'); this.close(); H.ward = 0; P.st = 7; H.motion.life.alertW = 0; c.won(H); H.bond = max(H.bond || 0, 36); s.hearts(H); s.log('stayed'); s.nameHorse(H, H.sex === 'f' ? 'She came after me' : 'He came after me', () => { s.log('tame', H.name); s.hbook.write(H, 'I found HIM on three legs. Five days later HE could have gone anywhere, and came home with me.', 1); c.toast(`${H.name}. You could have run. You did run. And then you came back.`, 5200); s.deeds.hit('healer'); if (!H.act) s.nature.give(H, { k: 'heel', T: 200 }); s.save(); }); this.end();
  }
  parted(H) { const P = this.P, s = this.s; P.st = 6; P.g = 0; H.ward = 2; this.mode('stand'); H.home = H.pos.clone(); H.scare = 0; P.d = this.day; this.close(); this.show(); s.deeds.hit('healer'); s.dirty = true; s.save(); }
  /** what she has left lying about there goes back into the bag */
  close() { const P = this.P, s = this.s; if (P.pail) { s.items.bucket = 1; P.pail = null; this.setPail(); } P.hp = null; this.setHeap(); this.up(); this.drop(); this.tr.mesh.visible = false; s.dirty = true; }
  end() { this.next = this.day + 9; this.no++; if (this.H) this.H.ward = 0; this.H = null; this.P = null; this.s.dirty = true; }
  // ---- the friend that stayed wild ----
  /** near enough and slow enough, it walks up to say hello */
  pal(H) { const c = this.c, me = c.me(); if (H.ward !== 2 || H.lead || H.calmed > 0 || H.with || H.flee > 0) return false; const d = hypot(H.pos.x - me.x, H.pos.z - me.z); if (['off', 'back'].includes(this.A.m)) return true; const on = c.mode() === 'walk' && d < (this.pn ? 46 : 38) && !(c.rider.speed > 3.4 && d < 12); if (on && !this.pn) { this.mode('come'); this.A.pal = 1; const t = c.time(); if (!(this.hello > t)) { this.hello = t + 240; c.sound.nicker?.(max(.3, 1 - d / 40)); c.sound.whinny(.4); H.motion.life.call = 1.25; this.say(this.P.g ? 'I know that voice.' : 'There, on the ridge. It’s the one with my bandage. It knows me.', 4200); } } else if (!on && this.pn) this.mode('stand'); this.pn = on; if (on) H.home.copy(H.pos); return on; }
  gift() { const P = this.P, H = this.H; if (P.gd === this.day) return; P.gd = this.day; P.g = (P.g || 0) + 1; this.s.dirty = true; if (P.g > 2) { this.mode('back'); return; } this.say(P.g > 1 ? 'Twice now. It walked with me for a while, and thought about it.' : 'It took it, and stayed. It could have gone, but it stayed a bit.', 4200); H.motion.do('nod'); }
  // ---- what the big button may offer here ----
  actions(near, R) {
    this.herbs.actions(near, R); this.ails.actions(near, R); const H = this.H, P = this.P, s = this.s; if (!H || !P || this.hand || s.body.g || H.lead) return; const d = hypot(H.pos.x - R.x, H.pos.z - R.z), D = P.D, q = P.pail, at = (label, run, r = 1, feed) => near(R.x + (H.pos.x - R.x) / (d || 1) * .5 * r, R.z + (H.pos.z - R.z) / (d || 1) * .5 * r, 3, label, run, 0, feed); if (q && hypot(q.x - R.x, q.z - R.z) < 1.8 && !(this.A.m === 'heap' && !P.hp)) near(R.x + (q.x - R.x) * (D.water ? .25 : 1), R.z + (q.z - R.z) * (D.water ? .25 : 1), 1.8, 'Take the bucket', () => { s.busy = .4; s.hands.take(q.x, height(q.x, q.z) + .4, q.z, () => { P.pail = null; this.setPail(); s.items.bucket = 1; s.bucket.level = q.l; s.dirty = true; }); });
    if (P.st < 1 || d > 13 || this.A.m === 'run' || this.A.m === 'look' || this.A.m === 'back' || this.A.m === 'off' || H.motion.life.lie > .3) return; const f = this.food; if (P.st === 6) { if (d < 7 && f && P.gd !== this.day) at(`Hold out ${WORD[f]}`, () => this.offer(f), 1, f); return; }
    if (this.A.m === 'heap' && P.st < 2) return; const S = this.step(); if (S === 'food') { if (f && !P.hp) at(`Put down ${WORD[f]}`, () => this.put(f), 1, f); else if (!P.hp && d < 9) this.once('nofood', 'Grass. An armful, from anywhere. Or a carrot.', 3600); return; }
    const pail = s.bucket.up && s.bucket.level > .3 && !D.water && !P.pail, down = () => at('Put down the bucket', () => this.put('pail')); if (pail && P.st < 2) return down(); if (S === 'sit') return at('Sit down here', () => this.down());
    if (S === 'hand') { if (d < 6.5) f && !(pail && d > 4) ? at(`Hold out ${WORD[f]}`, () => this.offer(f), 1, f) : pail ? down() : this.once('nohand', 'With something in my hand it would be easier. Grass will do.', 3600); return; } if (d > 3.4) { if (pail) return down(); if (P.ok && !D.sat && P.st > 1 && d < 7 && P.st < 6) at('Sit down here', () => this.down()); return; }
    if (S === 'touch') at('Stroke it', () => this.touch()); else if (S === 'cool') at('Cool the leg', () => this.cool()); else if (S === 'wrap') at('Wrap the leg', () => this.wrap()); else if (S === 'hoof') at('Lift the hoof', () => this.lift()); else if (S === 'off') at('Take off the bandage', () => this.legs.start(H, 'off', P.leg - 1)); else if (P.ok && P.st < 6 && !D.pet) near(H.pos.x, H.pos.z, 2.8, 'Stroke it', () => this.touch());
  }
  /** the next thing it is ready for */
  step() { const P = this.P, D = P.D; if (!P) return ''; if (P.st === 0) return 'call'; if (P.ok) return ''; if (P.st === 1) return !D.food ? 'food' : 'sit'; if (P.st === 2) return !D.hand ? 'hand' : !D.pet ? 'touch' : 'cool'; if (P.st === 3) return !D.hand && !D.pet ? 'touch' : 'wrap'; if (P.st === 4) return D.hoof ? 'walk' : 'hoof'; return P.st === 5 ? 'off' : ''; }
  touch() { const P = this.P, H = this.H; this.s.pet(H); H.motion.life.lowW = .4; if (!P.D.pet) { P.D.pet = 1; P.tr += .08; } this.once('touch', 'Warm. And trembling, a little. Then not.', 3800, 1400); this.s.dirty = true; }
  cool() { const s = this.s, w = s.bucket.level > .15 || s.wetT > this.c.time(), k = s.items.aloe > 0 ? 'aloe' : s.items.euca > 0 ? 'euca' : ''; if (k && !w) { s.items[k]--; s.dirty = true; return this.legs.start(this.H, 'cool', this.P.leg - 1, 'aloe'); } if (!w) return this.c.note(s.items.bucket > 0 ? 'Something cold for that leg. Any pond will fill the bucket.' : 'Something cold for that leg. A bucket of water, aloe from the dunes, or eucalyptus.', 3800); s.bucket.level = max(0, s.bucket.level - .3); this.legs.start(this.H, 'cool', this.P.leg - 1); }
  wrap() { const s = this.s, I = s.items; const B = binding(I); if (!B) return I.turmeric > 0 && !(I.poultice > 0) ? s.care.make('poultice') : this.c.note(I.poultice > 0 || I.euca > 0 ? 'Something to tie it on with. Sailcloth, or palm leaves.' : 'A bandage for that leg. Or eucalyptus, or mashed turmeric, tied on. Both grow where it’s damp.', 4400); this.P.wr = 0; this.legs.start(this.H, 'wrap', this.P.leg - 1, B.stuff, () => { this.P.wr = B.stuff === 'cloth' ? 1 : 2; }, B.use); }
  /** with the picking of hooves she knows from her own horses, one foot only */
  lift() { const s = this.s, B = s.body, H = this.H, i = this.P.leg - 1; if (s.panel) s.closePanel(); if (B.g || s.care.g || s.busy > 3) return; H.bo = { d: 0, m: .3, st: i + 1, x: 0, s: 0, hot: 0 }; B.g = { H, o: [i, i, i, i], n: 3, p: 'walk', t: 0, k: 0, pr: 0, m0: .55, got: 0, sx: 0, sy: 0, mv: 0, way: null, lone: this }; this.mode('held'); B.next(); document.body.classList.add('grooming'); s.tool0 = s.tool; s.tool = null; s.care.bar.hidden = false; this.c.sound.rustle(); }
  // ---- for the diary, the task and the compass ----
  /** today's line, or nothing. pin: it is more urgent than the list */
  line() {
    const P = this.P; if (!P || P.st > 5 || !P.heard && !P.st || this.hush) return null; const I = this.s.items, S = this.step(), k = `h${P.id}:${P.st}`, T = { call: ['Find who is calling', this.way()], food: ['Help the lame horse', this.food ? 'put it down, step back' : 'an armful of grass'], sit: ['Keep it company', 'sit down near it. that’s all'], hand: ['Back to the lame horse', 'grass, from my hand'], touch: ['Back to the lame horse', 'a hand on its neck'], cool: ['Cool its leg', this.ails.coldWith(this.s.wetT > this.c.time())], wrap: binding(I) ? ['Bandage its leg', `with ${Object.keys(binding(I).use).map(k => ({ poultice: 'the poultice', euca: 'eucalyptus', bandage: 'a bandage' }[k])).find(Boolean)}`] : I.poultice > 0 || I.euca > 0 ? ['Bandage its leg', 'tied on with cloth or palm leaves'] : I.turmeric > 0 ? ['Mash a poultice', 'bag, Make'] : ['Something for its leg', 'a bandage, or eucalyptus'], hoof: ['Look at that hoof', 'something is in there'], walk: ['Walk a little', 'slowly. it comes along'], off: ['Take off its bandage', 'and stand back'] }[S] || ['The lame horse', 'it has to rest now']; return { k, id: k, S, text: T[0], side: T[1], opt: 1, ok: () => this.P !== P || P.st > +k.split(':')[1] || !!P.ok };
  }
  /** which way, how far, and what to look for once she is near */
  way() { const P = this.P, me = this.c.me(), x = P.x - me.x, z = P.z - me.z, d = hypot(x, z), to = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'][(Math.round(atan2(x, z) / (PI / 4)) + 8) % 8]; return d < 45 ? 'very near. it lies in the grass' : d < 110 ? `${to}, close by. under the gulls` : `${to}, about ${Math.round(d / 50) * 50} steps. under circling gulls`; }
  lines() { const l = this.line(); return l ? [{ k: l.k, q: l }] : []; }
  /** for the paper under the compass: this one first while she is near it, or when nothing else is left */
  first(L) { const l = this.line(); if (!l || this.s.diary.did[l.k] || l.ok()) return null; const P = this.P, me = this.c.me(), d = hypot(P.x - me.x, P.z - me.z); return this.s.diary.track === l.k || !L.length || d < (P.st ? 60 : 150) ? { k: l.k, q: l } : null; }
  marks(add) {
    const P = this.P, me = this.c.me(); if (P && !this.hush) { if (!P.st && P.heard) add('goal', P.x, P.z, 'Somebody is calling', '#ff9a78', 4); else if (P.st > 0 && P.st < 6) add('goal', this.H.pos.x, this.H.pos.z, 'The lame horse', '#ff9a78', P.ok ? 1 : 3); if (this.step() === 'wrap' && !(this.s.items.turmeric > 0 || binding(this.s.items))) { const q = this.herbs.near('turmeric', me); if (q && q.d < 140) add('ask', q.x, q.z, 'Big leaves', '#ffd27a', 2); } } this.ails.marks(add);
  }
  /** where a horse under her would prick its ears: at somebody who calls */
  ears() { const P = this.P; return P && !P.st && !this.hush ? P : null; }
  /** things that are only offered once somebody needs them */
  wants(k) { return this.ails.wants(k); }
  // ---- time ----
  night() { const P = this.P; if (P?.st > 0 && P.st < 6) { if (!P.ok && P.D.n === this.day && !P.D.food) P.tr = max(0, P.tr - .03); this.H.fed = max(.05, this.H.fed - .3); this.up(); this.drop(); } this.ails.night(); this.slept = 1; }
  /** in the dark between two days: who is better, and who turns up. Called when the page has turned */
  dawn() {
    this.slept = 0; const P = this.P, H = this.H; if (P?.st === 6 && this.day - P.d > 12) return this.end(); if (P && H && P.st === 5 && P.ok) this.parted(H); else if (P && H) { if (P.ok && P.st < 6) { P.st++; P.ok = 0; } const D0 = P.D || {}; P.D = { n: this.day }; if (P.st > 0 && P.st < 6) { P.x = H.pos.x; P.z = H.pos.z; this.mode('stand'); H.motion.life.lieW = 0; H.motion.life.lie = 0; P.alone = D0.hi || D0.food || D0.hand || D0.sat || D0.q ? 0 : (P.alone || 0) + 1; } this.show(); } else this.arrive(); this.ails.dawn(); this.s.dirty = true;
  }
  morning() { this.ails.morning(); }
  update(dt, t) {
    const s = this.s, c = this.c; this.d0 ??= this.day; if (this.later) this.wake(); if (this.d0 !== this.day) { this.d0 = this.day; if (this.slept) this.dawn(); } this.herbs.update(dt); this.ails.update(dt, t); const P = this.P, H = this.H, R = c.rider; this.legs.update(dt); if (!P || !H) return; if (!c.herd().includes(H) || H.tame && P.st !== 7) { /* roped after all, and tamed the old way */ H.ward = 0; H.lame = 0; H.hurt = 0; H.uSore.value.w = 0; this.legs.dress(H, 0); this.close(); return this.end(); }
    if (P.D.n !== this.day) { P.D = { n: this.day }; } if (!c.playing()) return; this.calls(dt); const I = c.input, S = this.sit, h = this.hand, mag = hypot(I.x, I.y);
    if (S) { S.t += dt; S.k = min(1, S.k + dt / .9); R.speed = 0; R.yaw += clamp(wrap(S.yaw - R.yaw) * 3, -2, 2) * dt; if (mag > .45 && S.t > .8 || c.mode() !== 'walk' || I.jumpNow) this.up(); } if (h) { h.t += dt; h.k = min(1, h.k + dt / .5); R.speed = 0; R.yaw += clamp(wrap(h.yaw - R.yaw) * 5, -3, 3) * dt; if (mag > .45 && h.t > .5 || c.mode() !== 'walk' || h.t > 34) { this.drop(); this.mode('stand'); if (this.d < 3) { this.mode('away'); this.say('Too quick. My fault.', 2400); } } }
    if ((this.tk -= dt) > 0) return; this.tk = .5; const me = c.me(), d = hypot(P.x - me.x, P.z - me.z); this.tr.mesh.visible = P.st < 2 && d < 80; if (!P.st && P.heard && d < 60 && d > 14 && !this.hush) s.pointer.at('patient', P.x, P.z, { up: 1.5, r: 13, T: 5 }); if (P.st < 2 && P.st === 0 && d < 70 && !s.panel) { const m = this.tr.mesh, a = m.instanceMatrix.array; for (let i = 24; i < 60; i += 8) if (hypot(a[i * 16 + 12] - me.x, a[i * 16 + 14] - me.z) < 3.5) this.once('track', 'Three hooves, and a line in the ground where the fourth should be.', 4400); }
    if (P.st > 1 && P.st < 6 && d < 30 && this.d < 30 && !P.D.hi && !s.panel && !s.rest && !s.body.g && !this.hand && !this.sit) { P.D.hi = 1; c.sound.nicker?.(.7); H.motion.life.call = .9; if (P.alone) { this.say(P.alone > 1 ? 'Still here. It has eaten everything it could reach.' : 'I didn’t come yesterday. It noticed.', 3800); P.alone = 0; } else this.once('hi' + P.st, ['', '', 'It heard me from over there. I think that was a hello.', 'It’s waiting. For me, or for the grass. I’ll take either.', 'It stands on four feet today, when it forgets.', 'Look at that. It walked up to meet me.'][P.st], 3800); }
    if (P.st > 1 && P.st < 6 && !P.D.food && this.A.m === 'stand' && H.fed < .5) { /* hungry: it looks for what there is */ H.fed = min(.5, H.fed + .002); }
  }
  // ---- her body, while she sits or holds something out ----
  get posing() { return !!(this.sit || this.hand); }
  pose(R, v, palm) {
    const S = this.sit, h = this.hand; if (S) { const k = ss(0, 1, S.k), b = sin(S.t * 1.5) * .006; R.crouch(.835 * k, -.16 * k, .10 * k); R.torso.rotation.x += .34 * k + b; R.head.rotation.x += .02 * k; R.head.rotation.y += (this.P.leg === 1 ? -.35 : .35) * k * (.6 + .4 * sin(S.t * .37)); if (k > .45) for (const i of [0, 1]) { const e = i ? 1 : -1; R.foot(i, v(e * .105, .0997 + R.lay(e * .1, .40), .40 + (i ? .04 : 0)), v(e * .30, 1, .12), -.05, e * .12); } R.root.updateMatrixWorld(true); for (const i of [0, 1]) { const e = i ? 1 : -1, p = v(e * .045, .36 + (i ? .02 : 0), .435); R.hold(i, R.own(R.hand(i, v(0, 0, 0))).lerp(p, ss(.4, 1, S.k)), palm(i, v(0, -.45, -1), v(-e, .25, .1)), 'relax', v(e, -.2, -.3), true); } R.smile = 1.1; R.settle = .55; R.act += '|sit' + (k > .45 ? 1 : 0); return; }
    if (h) { const k = ss(0, 1, h.k); R.crouch(.09 * k, .16 * k, .02); R.torso.rotation.x += .18 * k; R.head.rotation.x += .10 * k; R.root.updateMatrixWorld(true); const p = v(-.075, 1.0 + .006 * sin(h.t * 2), .60); R.hold(0, R.own(R.hand(0, v(0, 0, 0))).lerp(p, k), palm(0, v(.05, 1, .12), v(.10, -.12, 1)), 'flat', v(-.5, -.9, -.2), true); R.smile = 1.2; R.settle = .45; R.act += '|give'; }
  }
  place(R) { const h = this.hand, F = this.fist; F.visible = !!h && h.k > .3 && F.scale.x > .06; if (F.visible) { R.gripAt(0, F.position); F.position.y += .018; F.rotation.y = R.root.rotation.y; F.updateMatrixWorld(true); } this.legs.place(R); this.ails.place(R); }
  /** low beside her while she sits, with the horse in the picture */
  cam() { const S = this.sit || this.hand, H = this.H, R = this.c.rider; if (!S || !H) return null; const tall = innerHeight > innerWidth; if (S === this.hand) return { y: S.yaw + (tall ? .42 : .62), p: .08, d: tall ? -.4 : -.9, k: 1.6 }; return { y: atan2(H.pos.x - R.pos.x, H.pos.z - R.pos.z) + (this.P.leg === 1 ? -1 : 1) * (tall ? .30 : .52), p: .05, d: tall ? -.3 : -.9, k: 1.2 }; }
  // ---- saving ----
  data() { const P = this.P, { said, D, ...q } = P || {}; return { v: 1, n: this.next, c: this.no, h: this.herbs.data(), a: this.ails.data(), t: this.told, P: P ? { ...q, x: +P.x.toFixed(1), z: +P.z.toFixed(1), tr: +P.tr.toFixed(3), said, D } : undefined }; }
  load(d) {
    if (!d || typeof d !== 'object') return; if (Number.isFinite(+d.n)) this.next = +d.n; this.no = d.c | 0; this.told = d.t && typeof d.t === 'object' ? d.t : {}; this.herbs.load(d.h); this.ails.load(d.a); const p = d.P; if (!p || !Number.isFinite(+p.id) || !Number.isFinite(p.x + p.z)) return; const H = this.c.herd().find(h => h.id === +p.id); if (!H || H.tame) { this.next = 0; if (p.pail) this.s.items.bucket = 1; return; }
    this.P = { st: 0, leg: 1, tr: 0, d: 0, ...p, said: p.said || {}, D: p.D && typeof p.D === 'object' ? p.D : { n: 0 } }; this.P.st = clamp(this.P.st | 0, 0, 6); this.H = H; H.ward = this.P.st === 6 ? 2 : 1; this.later = 1;
  }
  /** what needs the rest of the world to be there: called from the first frame on */
  wake() { this.later = 0; const P = this.P, H = this.H; if (!P || !H) return; if (P.st < 6) { H.dirt = max(H.dirt, .5); if (P.st < 2) { this.flatten(); this.tracks(); } if (!P.st) { this.birds(1); H.motion.life.lieW = 1; H.motion.life.lie = 1; this.A = { m: 'lie', t: 0 }; } if (P.st === 4 && P.D.hoof && !P.ok) this.A = { m: 'follow', t: 0 }; } this.setHeap(); this.setPail(); this.show(); }
}
