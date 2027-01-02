// Food that waits for them: two halves of a coconut for dogs and cats, one with something in it and one with water, and a corn box for the hens.
// Filled once, it lasts for days. They come by themselves when they are hungry. So does a stray, and a wild pack would rather have a bowl than a hen.
import * as THREE from 'three';
import { height } from './island.js';
import { board, post, mats } from './stablework.js';
import { rope } from './landcamp.js';
import { stick, mesh } from './yardwood.js';
import { dice } from './rock.js';
import { at, to } from './yards.js';
const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), { sin, cos, min, max, PI, hypot, floor } = Math, rr = (a, b) => a + Math.random() * (b - a);
/** pieces a bowl holds, what one meal is, how far somebody walks for it, and when it is time */
export const CAP = 8, MEAL = .5, REACH = 30, HUNGRY = .55;
/** cobs the box holds, what a hen eats of them in a day, how far from it she still belongs to it */
export const COBS = 12, HEN = .3, YARD = 16;
/** her own roast does not go in there */
const MEAT = ['fish', 'crab', 'meat'], SEED = ['corn', 'sunflower'], COL = { fish: '#74868c', crab: '#b8482a', meat: '#a53a34', corn: '#f2c33c', sunflower: '#4a4238' }, FOOD = -.15, WATER = .15;
const tint = (g, f) => { const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position, c = []; for (let i = 0; i < p.count; i++) c.push(...f(p.getX(i), p.getY(i), p.getZ(i), i)); n.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); n.deleteAttribute('uv'); n.computeVertexNormals(); return n; };

/** half a coconut, a bit larger than life: hair outside, white inside, and a ring of rope so that it stays where it is */
function shell(x, seed) {
  const P = [], r = .118; for (let i = 0; i <= 7; i++) { const a = i / 7 * PI / 2; P.push(new THREE.Vector2(max(.001, sin(a) * r), r - cos(a) * r * .94)); } P.push(new THREE.Vector2(r * .90, r + .001)); for (let i = 7; i >= 0; i--) { const a = i / 7 * PI / 2; P.push(new THREE.Vector2(max(.001, sin(a) * r * .84), r + .002 - cos(a) * r * .78)); }
  const g = tint(new THREE.LatheGeometry(P, 20), (X, Y, Z) => { const d = hypot(X, Z), in_ = d < .84 * r * Math.sqrt(max(0, 1 - ((r + .002 - Y) / (r * .78)) ** 2)) + .003, k = .75 + .25 * sin(Math.atan2(Z, X) * 23 + Y * 90 + seed); return in_ ? [.80, .76, .66] : [.25 * k, .145 * k, .075 * k]; });
  return [g.translate(x, .030, 0), rope(Array.from({ length: 11 }, (_, i) => v(x + cos(i / 10 * 2 * PI) * .078, .030, sin(i / 10 * 2 * PI) * .078)), .015, 20, 30)];
}
const bits = (n, r, R, seed, f, long = 1.3) => { const q = dice(seed), L = []; for (let i = 0; i < n; i++) { const a = i * 2.4, d = R * Math.sqrt((i + .3) / n), k = q.r(.75, 1.1); L.push(tint(new THREE.IcosahedronGeometry(r * q.r(.8, 1.2), 1).scale(long, .75, long > 1.5 ? .62 : 1).rotateY(q() * 6).translate(...f(cos(a) * d, sin(a) * d, d / R, q)), () => [k, k, k])); } return L; };
/** a box that is narrow at the bottom, a lid in two halves, and a tray that catches what runs out */
export const BOX = { L: .46, TRAY: .34, TOP: .66 };
function box(g) {
  const { L, TRAY, TOP } = BOX, w = []; let k = 3; const lo = min(0, g(-L, 0), g(L, 0), g(0, TRAY), g(0, -TRAY));
  for (let i = 0; i < 4; i++) w.push(board(v(-L - .05, .030, (i - 1.5) * TRAY / 2), v(L + .05, .030, (i - 1.5) * TRAY / 2), .024, TRAY / 2 - .004, ++k)); for (const s of [-1, 1]) { w.push(board(v(-L - .05, .060, s * TRAY), v(L + .05, .060, s * TRAY), .075, .02, ++k)); w.push(board(v(s * (L + .05), .060, -TRAY), v(s * (L + .05), .060, TRAY), .075, .02, ++k)); for (const z of [-.24, .24]) w.push(post(s * L, z, lo - .25, .06, .030, ++k)); }
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const y = .16 + i * .165, z = .05 + (y - .10) * .30; w.push(board(v(-L, 0, 0), v(L, 0, 0), .172, .02, ++k).rotateX(s * .29).translate(0, y + .03, s * z)); } for (let i = 0; i < 3; i++) { const g = board(v(s * (L - .004), .165 + i * .165, -.3), v(s * (L - .004), .165 + i * .165, .3), .163, .02, ++k), p = g.attributes.position; /* cut along the slope */ for (let j = 0; j < p.count; j++) { const h = .062 + (p.getY(j) - .10) * .30; p.setZ(j, max(-h, min(h, p.getZ(j)))); } g.computeVertexNormals(); w.push(g); } w.push(stick(v(s * (L - .03), .03, 0), v(s * (L - .03), TOP + .02, 0), .022, ++k)); }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) w.push(board(v(-L - .09, 0, 0), v(L + .09, 0, 0), .022, .175, ++k).rotateX(s * .48).translate(0, TOP + .115 - .078 * i, s * (.075 + .150 * i))); w.push(stick(v(-L - .12, TOP + .155, 0), v(L + .12, TOP + .157, 0), .020, ++k)); return mesh(w, mats().wood);
}

export class Bowls {
  constructor(y) { this.y = y; this.s = y.s; this.c = y.c; this.tk = 0; this.gk = 0; this.o = {}; }
  // ---- the two of them ----
  build(b, G, g, pale) {
    b.n = 0; b.k = null; if (b.id === 'bowls') {
      b.w = 0; const S = [...shell(FOOD, 1), ...shell(WATER, 4)].map(q => q.index ? q.toNonIndexed() : q); for (const q of S) q.deleteAttribute('uv'); G.add(mesh([board(v(-.31, .014, -.075), v(.31, .014, -.075), .026, .145, 3), board(v(-.30, .014, .075), v(.32, .014, .075), .026, .145, 8)], mats().wood), mesh(S, mats().rope));
      b.F = mesh(bits(12, .025, .060, 31, (x, z, d, q) => [x, .020 * (1 - d) + q.r(0, .010), z], 1.75), this.fm ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 })); b.F.material = b.F.material.clone(); b.F.position.set(FOOD, .08, 0); b.W = new THREE.Mesh(this.wg ??= new THREE.CircleGeometry(.094, 20).rotateX(-PI / 2), this.wm ??= new THREE.MeshStandardMaterial({ color: '#3b5358', roughness: .06, metalness: .1, transparent: true, opacity: .88 })); b.W.position.set(WATER, .1, 0); G.add(b.F, b.W);
    } else { G.add(box(g)); b.F = mesh([1, -1].flatMap(s => bits(70, .0125, 1, 40 + s, (x, z, d, q) => [q.r(-.43, .43), q.r(0, .016), s * q.r(.10, .31)])), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 })); b.F.castShadow = false; b.F.position.y = .046; G.add(b.F); if (!pale) for (const x of [-.34, 0, .34]) this.y.solid(b, x, 0, .17); }
    this.show(b);
  }
  show(b) { b.F.visible = b.n > .05; if (b.k) b.F.material.color.set(COL[b.k] || COL.meat); if (b.id === 'bowls') { const f = min(1, b.n / CAP); b.F.scale.set(.72 + .28 * f, .7 + .9 * f, .72 + .28 * f); b.F.position.y = .062 + .038 * f; b.W.visible = b.w > .04; const u = min(1, b.w); b.W.position.y = .066 + .066 * u; b.W.scale.setScalar(.66 + .34 * Math.sqrt(u)); } b.sn = b.n; b.sw = b.w; }
  up(b) { const s = this.s, d = s.dogs.mine.length + s.cats.mine.length; return b.id === 'bowls' ? d ? 'One coconut, two bowls. Now something to put in them.' : 'One coconut, two bowls. Somebody will smell it sooner or later.' : s.hens.mine.length ? 'A roof over the corn, and a tray for the manners they haven’t got.' : 'A box for corn. Now for somebody who eats it.'; }
  data(b) { return [+b.n.toFixed(2), b.k || 0, b.id === 'bowls' ? +b.w.toFixed(2) : 0]; }
  load(b, d) { if (!Array.isArray(d)) return; b.n = min(b.id === 'bowls' ? CAP : COBS, max(0, +d[0] || 0)); b.k = COL[d[1]] ? d[1] : null; if (b.id === 'bowls') b.w = min(1, max(0, +d[2] || 0)); this.show(b); }
  gone(b) { const s = this.s; for (const o of [b.meal, b.free]) if (o) { o.q.eaten = 1; } if (b.n >= 1 && b.k) s.add(b.k, floor(b.n)); }
  // ---- what she puts in ----
  all(id) { return this.y.of(id); }
  take(k, w) { const s = this.s; s.bring(k, w); const n = min(s.items[k] || 0, w); s.items[k] = (s.items[k] || 0) - n; return n; }
  actions(b, near) {
    const s = this.s, c = this.c, pet = b.id === 'bowls', top = pet ? CAP : COBS, k = b.n <= top - 1 && (pet ? MEAT : SEED).find(q => s.got(q) > 0), p = at(b, pet ? FOOD : 0, pet ? 0 : .3, {});
    if (k) near(p.x, p.z, 1.8, pet ? 'Fill the bowl' : 'Fill the corn box', () => { s.busy = .6; s.hands.take(p.x, b.G.position.y + (pet ? .15 : .6), p.z, () => { let n = 0; for (const q of pet ? MEAT : SEED) { const w = floor(top - b.n + 1e-6); if (w < 1 || !(s.got(q) > 0)) continue; const e = this.take(q, w); if (e > 0) { b.n += e; b.k = n ? b.k : q; n += e; } } if (!n) return; s.dirty = true; c.sound.rustle(); this.show(b); this.tk = .5; this.gk = 2; s.log('bowl'); this.say(pet ? 'pet' : 'corn', pet ? 'That’s days of supper. They’ll still look at me as if it weren’t.' : 'That’s corn for days. They’ll be round as pumpkins.'); s.save(); }, 'give'); }, 0, k);
    if (pet && b.w < .75 && s.bucket.cups > 0 && s.bucket.up && !s.bucket.on) { const q = at(b, WATER, 0, {}); near(q.x, q.z, 1.8, 'Fill the water bowl', () => s.bucket.pour({ ...q, h: .14 }, () => { b.w = 1; s.dirty = true; c.sound.burst(900, .2, .06, 'bandpass', 1.6, 500); })); }
  }
  say(k, t, ms = 3600) { if (this.s.flags['bowl_' + k]) return; this.s.flag('bowl_' + k); this.c.toast(t, ms); }
  // ---- who comes ----
  /** something to eat that the dogs and cats already know how to walk up to and eat (Dogs.nibble, Cats.eat) */
  serve(b, pack, D) { const p = at(b, FOOD, 0, {}), q = { m: new THREE.Object3D(), x: p.x, z: p.z, y: b.G.position.y + .10, k: b.k, t: 0, land: 1, by: D || null, bowl: b }; if (D) { const o = to(b, D.pos, this.o), e = o.z < 0 ? -1 : 1; if (Math.abs(o.z) < .5 || o.x > .1) q.via = at(b, FOOD - .05, e * .95, {}); /* from the front, not across the water */ } this.s[pack].bait.push(q); return { q, pack, D, t: 0 }; }
  /** still on its way, or done: the bowl is half a piece lighter then. True as long as somebody is at it */
  busy(b, key, dt) {
    const o = b[key]; if (!o) return false; o.t += dt; if (o.q.eaten) { b[key] = null; b.n = max(0, b.n - MEAL); this.s.dirty = true; const D = o.D || o.q.by; if (D?.tame) this.fine(b, D); else if (D) this.say('stray', 'Somebody who doesn’t live here has been at the bowl. I saw nothing.', 3800); return false; }
    if (o.t > (key === 'meal' ? 30 : 60) || !this.s[o.pack].bait.includes(o.q)) { o.q.eaten = 1; const D = o.D; if (D) { D.bowlT = this.c.time() + 40; D.eatW = 0; } b[key] = null; return false; } return true;
  }
  /** water beside it makes a meal of it */
  fine(b, D) { const n = this.s.diary.page.n; if (b.w > .1) { b.w = max(0, b.w - .09); if (D.bowlD !== n) { D.bowlD = n; D.love = (D.love || 0) + 1; D.happy = max(D.happy || 0, 120); } } if (D.pos.distanceTo(this.c.me()) < 14) this.say('ate', `${D.name} eats without me. I’m almost insulted.`); }
  hungry(D) { return D.tame && D.age > 0 && D.fed < HUNGRY && !D.ride && !D.trick && !D.job && !(D.flee > 0) && !(D.sulk > 0) && D.st !== 'held' && !(D.bowlT > this.c.time()); }
  call(b) {
    if (b.n < MEAL) return; const s = this.s, N = (D, r) => hypot(D.pos.x - b.x, D.pos.z - b.z) < r;
    if (!b.meal) { let w = null, pack = '', f = 9; for (const k of ['dogs', 'cats']) if (!(k === 'dogs' && s.dogs.raid)) for (const D of s[k].mine) if (this.hungry(D) && N(D, REACH) && D.fed < f && !this.all('bowls').some(q => q.meal?.D === D)) { f = D.fed; w = D; pack = k; } if (w) { b.meal = this.serve(b, pack, w); if (pack === 'cats') { w.nap = 0; w.goal = null; } } }
    if (!b.free) { if (s.dogs.raid?.L.some(D => !D.full && !(D.nerve > 1) && N(D, 15))) b.free = this.serve(b, 'dogs'); else if (s.cats.visit && !s.cats.visit.tame && !(s.cats.visit.chew > 0) && N(s.cats.visit, 15)) b.free = this.serve(b, 'cats'); }
  }
  // ---- corn ----
  /** the box a hen belongs to, if there is anything in it */
  box(h, n = .1) { return this.all('henfeeder').find(b => b.n >= n && (hypot(b.x - h.home.x, b.z - h.home.z) < YARD || hypot(b.x - h.p.x, b.z - h.p.z) < YARD)) || null; }
  /** a morning goes by: has this one had enough? Hens that have lay more, chicks grow faster (Hens.dawn) */
  fed(h) { const b = this.box(h, .2); if (!b) return false; b.n = max(0, b.n - (h.k === 4 ? .4 : 1) * HEN * .6); this.s.dirty = true; return true; }
  /** some of it runs out into the tray, and whoever is near comes running */
  spill(b) {
    const s = this.s, H = s.hens, w = this.c.weather; if (b.n < .1 || w.night > .5 || w.rain > .5 || H.grain.length > 18 || H.feast > 0) return false; const L = H.L.filter(h => !h.dead && h !== H.held && !h.inn && !h.cp && !h.ride && !h.snatch && h.act !== 8 && hypot(h.p.x - b.x, h.p.z - b.z) < YARD); if (!L.length) return false;
    for (let i = 0; i < min(44, 10 + L.length * 6); i++) { const p = at(b, rr(-.42, .42), (i % 2 ? 1 : -1) * rr(.20, .31), {}), y = b.G.position.y + .050; H.grain.push({ x: p.x, z: p.z, y, x0: p.x, y0: y + .05, z0: p.z, t: .4 }); } H.cornM.material.color.set(COL[b.k] || COL.corn); H.feast = 16; for (const h of L) { h.ate = 0; h.hear = rr(.2, 2.4); if (!h.tame) h.fed = 1; /* a box makes no friends */ } b.n = max(0, b.n - HEN * .014 * L.length); s.dirty = true; return true;
  }
  // ---- every frame ----
  update(dt) {
    const s = this.s, c = this.c, w = c.weather; for (const b of this.all('bowls')) { this.busy(b, 'meal', dt); this.busy(b, 'free', dt); if (w.rain > .1 && b.w < 1) b.w = min(1, b.w + dt * w.rain / 120); if (b.n !== b.sn || Math.abs(b.w - b.sw) > .02) this.show(b); } for (const b of this.all('henfeeder')) if (b.n !== b.sn) this.show(b);
    if (!c.playing() || s.rest) return; if ((this.tk -= dt) < 0) { this.tk = 1.6; for (const b of this.all('bowls')) this.call(b); } if ((this.gk -= dt) < 0) { this.gk = 9; let any = false; for (const b of this.all('henfeeder')) any = this.spill(b) || any; if (any) this.gk = rr(45, 80); }
  }
  /** after the night has made them hungry */
  night() { const s = this.s; for (const k of ['dogs', 'cats']) for (const D of s[k].mine) { if (D.fed > .7) continue; const b = this.all('bowls').find(b => b.n >= MEAL && hypot(D.pos.x - b.x, D.pos.z - b.z) < REACH + 15); if (!b) continue; b.n -= MEAL; D.fed = 1; this.fine(b, D); } }
  idea(m) { const s = this.s, N = o => hypot(o.x - m.x, o.z - m.z) < 14; if (!this.y.home(m)) return null; const D = !this.all('bowls').length && [...s.dogs.mine, ...s.cats.mine].find(D => D.fed < .4 && N(D.pos)); if (D) return ['bowls', `${D.name} looks at my hands, then at my bag. Half a coconut would make a bowl.`]; return !this.all('henfeeder').length && s.got('corn') > 2 && s.hens.mine.filter(h => N(h.p)).length > 2 ? ['henfeeder', 'All these beaks, and one pocketful of corn a day. A box with a tray would feed them without me.'] : null; }
  // ---- what there is, for the page with the animals ----
  /** [what, how long it lasts, is it enough] for everything at home that wants filling */
  larder() {
    const s = this.s, O = [], days = (n, a) => a > 0 ? n / a : 99, say = d => d > 20 ? 'nobody to eat it yet' : d < .34 ? 'as good as empty' : d < 1.5 ? 'enough for today' : `enough for ${floor(d)} days`, sum = (L, k) => L.reduce((a, b) => a + (b[k] || 0), 0), some = (L, f) => L.filter(f).length, put = (t, d) => O.push([t, say(d), d >= 1]);
    const B = this.all('bowls'), H = this.all('henfeeder'), T = this.all('trough'), R = this.all('hayrack'), A = this.all('parrothome'), S = s.stable.L.filter(b => b.stage > 3).flatMap(b => b.st).filter(q => q.h);
    if (B.length) put('Bowls', sum(B, 'n') < .01 ? 0 : days(sum(B, 'n'), (s.dogs.mine.length + s.cats.mine.length) * MEAL * 1.4)); if (H.length) put('Corn box', sum(H, 'n') < .01 ? 0 : days(sum(H, 'n'), s.hens.mine.length * HEN)); if (A.length) put('Parrots’ bowl', sum(A, 'n') < .01 ? 0 : days(sum(A, 'n'), some(s.bird.mine, p => p.mode === 'home') * .5));
    const low = (L, n) => some(L, b => b.fill < n), of = (L, n, a, b) => { const k = low(L, n); return [k ? k < L.length ? `${k} of ${L.length} ${b}` : b : a, !k]; }; if (T.length) O.push(['Water troughs', ...of(T, .3, 'water enough', 'nearly dry')]); if (R.length) O.push(['Hay racks', ...of(R, .25, 'hay enough', 'nearly empty')]); if (S.length) { const k = some(S, q => q.hay < .3 || q.water < .3 || q.dung > 1); O.push(['Stalls', k ? `${k} of ${S.length} want hay, water or the spade` : 'hay, water and clean straw', !k]); } return O;
  }
}
