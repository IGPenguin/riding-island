// The merchant. He comes when the Old Light has burned through a night, ties up below it in the morning and is gone by dusk. Nobody lights it, nobody comes.
// His great-grandmother traded with the woman on the island and wrote everything down. He carries no weapon and sells none.
import * as THREE from 'three';
import { height, offshore, shoreR, waterY, smooth as ss } from './island.js';
import { longboat, chest, LONG, FLOOR, THWART, RIG } from './sloop.js';
import { anybody } from './crew.js';
import { LOOKS } from './clothes.js';
import { level } from './bond.js';
const V = THREE.Vector3, { sin, cos, min, max, hypot, atan2, random, PI } = Math, wrap = a => atan2(sin(a), cos(a)), pick = L => L[(random() * L.length) | 0];
/** where the tower stands, and where along the beach he may land, the nearest first */
const TOWER = -2.5, ALONG = [.055, -.055, .08, -.08, .11, -.11, .14, -.14, .19, -.19];
/** always aboard: what, how many, coins, what for */
const DAILY = [['cloth', 4, 5, 'For sewing, and for everything else'], ['salt', 3, 4, 'Horses, goats, and the pot'], ['bandage', 3, 4, 'Clean ones'], ['salve', 2, 4, 'For a horse with a scrape']], SADDLES_ = [['sd_stock', 26], ['sd_cavalry', 24], ['sd_steppe', 34]];
const WORN = ['ridingcoat', 'ridinggloves', 'fingergloves', 'leathertrousers', 'jeans', 'jumper', 'woolcap', 'woolgloves', 'moccasins', 'spurboots', 'denimjacket', 'longskirt', 'wovenshawl', 'cowhat', 'leathervest'];
/** one a visit, in this order, and only from him: what, coins, what he says about it */
const RARE = [['pocketwatch', 16, 'Tells me how late it is', '“It was my father’s. He was never late, and look where it got him.”'], ['musicbox', 20, 'Horses come to listen', '“Page ninety. She gave it for six yards of linen and wrote that she would want it back. Well.”'], ['ledgerpage', 6, 'Somebody wrote about her', '“I copied it out for you. My great-grandmother could not spell, but she could look.”']];
/** what he was asked to bring home, one thing a visit: what kind, and who is waiting for it */
const ASKS = [['hen', '“If you have a hen to spare: my sister’s has stopped laying. Out of principle, she says. I pay well over the price.”'], ['goat', '“There is a school at home with eleven children and no milk. A goat would change that. I pay well over the price.”'], ['horse', '“I am looking for a horse. Grown, kind, used to people. There is a girl at home who stopped talking, but not to horses. I pay what you ask, nearly.”'], ['ox', '“My neighbour ploughs with his sons, and they are tired of it. A patient ox would be worth a lot to five people.”']];
const HELLO = ['“Light on means somebody is home. That is the first line in the book. We have been sailing past a dark tower ever since.”', '“The book says: wool, eggs, horsehair, and she argues. Do you argue?”', '“I saw it from thirty miles out. I had forgotten how good that looks.”', '“Same terms as my great-grandmother. I have tried to find better ones. There are none.”'];
/** the good trunk: two pieces a visit. Crowns, jewels and royal things have another owner, and he would know whose */
const FINE = { eveninggown: 24, redgown: 24, blackgown: 24, dress: 14, silkset: 19, satinheels: 18, greenheels: 18, blackheels: 18, heelboots: 13 }, GOWN = /gown|dress/, SPOKEN = { gown: '“Made for a lady who changed her mind about the ball. Paid for, and never worn.”', heels: '“Not for sand. I say that to everybody, and everybody buys them.”', silkset: '“My grandmother sold these from under the counter. I have no counter.”' };
const fine = id => ({ id, v: FINE[id], line: SPOKEN[GOWN.test(id) ? 'gown' : id === 'silkset' ? id : 'heels'] });
const POTS = [{ id: 'tyrian', v: 13, lot: 1, n: 1, why: 'A dye. One pot, the colour of emperors', line: '“The receipt is in the jar, if anybody asks. Nobody ever has.”' }, { id: 'spice', v: 9, lot: 1, n: 3, why: 'In the pot: better, and for longer', line: '“My mother counts these. I told her it was for a good cause.”' }];
let SAIL = null;
export class Trader {
  constructor(s) { this.s = s; this.st = ''; this.burn = 0; this.dark = 0; this.visits = 0; this.t = 0; this.G = new THREE.Group(); s.group.add(this.G); this.was = null; }
  get c() { return this.s.c; }
  /** is the lamp on */
  get burning() { return !!this.burn; }
  light() { this.burn = 1; this.dark = this.night ? 1 : 0; this.s.dirty = true; }
  get yard() { return this.s.standing?.barter.yard; }
  get night() { const t = this.c.weather.tod; return t > .78 || t < .25; }
  out() { const D = this.s.done; this.burn = this.dark = 0; D.pz_lamp = D.pz_oil = 0; this.s.dirty = true; }
  /** saves from when the lamp burned for good: it has burned dry since */
  old() { const D = this.s.done; if (!this.read && (this.s.boons.has('light') || D.pz_lamp)) { D.pz_lamp = D.pz_oil = 0; this.s.dirty = true; } }

  // ---- where he lands ----
  berth() { if (this.at) return this.at; const P = this.s.pirates; for (const d of ALONG) { const a = TOWER + d, r = P?.berth(a); if (r) return this.at = { a, r }; } const a = TOWER + .055; return this.at = { a, r: shoreR(a) + 5 }; }
  spot(d, side = 0) { const { a, r } = this.berth(), x = cos(a) * (r - d) - sin(a) * side, z = sin(a) * (r - d) + cos(a) * side; return { x, z }; }
  build() {
    if (this.B) return; const B = this.B = longboat(); B.group.rotation.order = 'YXZ'; if (!SAIL) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#e8dec3'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#3c6482'; for (const k of [22, 52, 82]) x.fillRect(k, 0, 13, 128); x.globalAlpha = .07; x.fillStyle = '#3a2a18'; for (let i = 0; i < 260; i++) x.fillRect(random() * 128, random() * 128, 1 + random() * 9, 1); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    SAIL = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 1 }); }
    B.sail.material = SAIL; this.C = chest(false); this.C.visible = false; this.G.add(B.group, this.C); const root = this.root = new THREE.Group(); this.G.add(root);
    const w = { top: 'long', over: 'ridingcoat', legs: 'trousers', feet: 'shoes', waist: 'belt', neck: 'neckbandana', head: null }, q = { ...anybody('crossbow'), man: true, face: 'marcus', beard: 'full', hair: '#8f8b84', tone: [.90, .87, .82], w, ...w, eye: undefined, ring: undefined, scar: undefined, headCol: undefined, col: { top: 'chalk', over: 'moss', legs: 'slate' }, bulk: .25, belly: .7, tall: 1.03, burn: .7, dirt: .5, seed: 4.2 };
    this.tall = q.tall; this.order = this.s.pirates.crew.order(q, null, root, M => { this.order = null; if (!this.B) return M.dispose(); this.M = M; M.ranged = null; });
  }
  drop() { if (this.order) this.s.pirates.crew.drop(this.order); this.order = null; this.M?.dispose(); this.M = null; this.G.clear(); this.B = this.C = this.root = null; const S = this.c.solids; for (const o of this.hard || []) { const i = S.indexOf(o); if (i >= 0) S.splice(i, 1); } this.hard = null; this.st = ''; if (this.guest) { this.s.standing?.barter.leave(this.guest); for (const T of [...this.yard?.L || []]) if (T.r === this.guest) this.yard.clear(T); } this.guest = this.man = null; }

  // ---- he comes, he stays, he goes ----
  /** k: 1 when he has long been in, quiet: when nobody needs to be told */
  come(k = 0, quiet = 0) {
    this.build(); this.st = 'in'; this.k = k; this.v = 7; this.t = 0; this.visits++; this.stock(); this.out(); this.hi = 0; const c = this.c; if (!quiet) { const ring = (n = 3) => { for (const [f, a, d] of [[523, .07, 2.6], [1045, .035, 1.8], [1410, .02, 1.1]]) c.sound.tone?.(f, f * .998, d, a, 'sine'); if (n > 1) setTimeout(() => ring(n - 1), 900); }; ring(); c.toast(this.visits === 1 ? 'A bell, out at sea. Below the lighthouse, a striped sail. Somebody did watch for it.' : pick(['A bell off the lighthouse. Stripes on the sail. He saw it.', 'The bell. He’s coming in below the light.']), 5000); } this.s.log?.('trader'); this.s.dirty = true; this.place(0);
  }
  /** the keel is on the sand. quick: he has long been up there with his chest */
  land(quick) {
    this.st = 'here'; this.k = 1; const p = this.top; this.stand = this.spot(this.up, 0); this.hard = [-2, 0, 2].map(d => ({ ...this.spot(-d), r: 1.05, h: 1.1 })); this.c.solids.push(...this.hard); this.C.visible = true;
    const o = this.man = { pos: new V(), yaw: 0, v: 0, mate: null, root: this.root, state: 'alive', alerted: false, onBoat: false, hop: null, seatIdx: 0, tall: this.tall }, q = this.spot(quick ? this.up : LONG + .9, 0); o.pos.set(q.x, height(q.x, q.z), q.z); this.face = this.inland;
    this.guest = { guest: 1, phase: 'camp', alarm: 0, chest: this.C, digX: p.x, digZ: p.z, landX: q.x, landZ: q.z, a: this.at.a, t: 0, t0: 0, v: 0, boat: this.B, boatYaw: this.yaw, crew: [o], par: { mate: 1, open: 0, tp: 'ledger', stock: this.goods, ate: this.ate } }; this.lug = quick ? 0 : 1; if (quick) this.open();
  }
  /** dry sand, above what the waves reach: metres from the keel inland, and where the chest stands beside him */
  get up() { if (this.up_) return this.up_; this.berth(); let d = LONG + 4; for (; d < 30; d += .5) { const q = this.spot(d); if (height(q.x, q.z) > .85 && offshore(q.x, q.z) < -13.5) break; } return this.up_ = d; }
  /** the way up the beach, as somebody's yaw */
  get inland() { return atan2(-cos(this.at.a), -sin(this.at.a)); }
  get top() { return this.spot(this.up + .15, 1.25); }
  open() { const p = this.top, C = this.C; C.position.set(p.x, height(p.x, p.z), p.z); C.rotation.set(0, PI / 2 - this.at.a + .2, 0); const h = { ...p, r: .46, h: .6 }; this.hard.push(h); this.c.solids.push(h); this.lug = 0; this.guest.par.open = 1; this.c.sound.thud?.(); }
  /** up the beach with the chest in his arms, or down again. True: there */
  haul(d, dt) { const o = this.man, q = this.spot(d, 0), dx = q.x - o.pos.x, dz = q.z - o.pos.z, e = hypot(dx, dz); o.v += (min(1.25, .3 + e) - o.v) * min(1, dt * 3); const n = min(e, o.v * dt); if (e > .01) { o.pos.x += dx / e * n; o.pos.z += dz / e * n; this.face += wrap(atan2(dx, dz) - this.face) * min(1, dt * 5); } o.pos.y = height(o.pos.x, o.pos.z); this.C.position.set(o.pos.x + sin(this.face) * .47, o.pos.y + .74, o.pos.z + cos(this.face) * .47); this.C.rotation.set(0, this.face, 0); if (e > .12) return false; o.v = 0; return true; }
  leave() {
    const S = this.c.solids; for (const o of this.hard || []) { const i = S.indexOf(o); if (i >= 0) S.splice(i, 1); } this.hard = null; this.s.standing?.barter.leave(this.guest); this.guest.par.open = 0; this.st = 'board'; this.t = 0; this.v = 0; this.lug = 1; if (this.near(70)) this.c.toast(pick(['“Light it when you need me.”', '“Until the next light, then.”']), 3200); this.s.dirty = true;
  }
  near(r) { const me = this.c.me(), q = this.spot(0); return hypot(me.x - q.x, me.z - q.z) < r; }
  stock() {
    { const q = ASKS[this.visits <= ASKS.length ? this.visits - 1 : (random() * ASKS.length) | 0] || ASKS[0]; this.ask = { k: q[0], say: q[1] }; } const s = this.s, have = id => s.keeps(id) || s.taken_?.(id), L = this.goods = []; this.ate = {}; const rare = RARE.find(q => !(s.done['rare_' + q[0]] || have(q[0]))); if (rare) L.push({ id: rare[0], v: rare[1], why: rare[2], only: 1, line: rare[3] });
    { const F = Object.keys(FINE).filter(id => LOOKS.has(id) && !have(id)), g = F.filter(id => GOWN.test(id)), h = F.filter(id => !GOWN.test(id)); for (const l of [g, h]) if (l.length) L.push(fine(l[(random() * l.length) | 0])); L.push({ ...POTS[this.visits % 2] }); }
    const S = SADDLES_.filter(q => !have(q[0])); if (S.length) { const q = S[this.visits % S.length]; L.push({ id: q[0], v: q[1], line: '“The leather is honest. I have sat on it myself.”' }); } const W = WORN.filter(id => LOOKS.has(id) && !s.items[id]); for (let i = 0; i < 2 && W.length; i++) L.push({ id: W.splice((random() * W.length) | 0, 1)[0], v: 9, line: '“Good seams. Somebody in the family always sews.”' });
    for (const [id, n, v, why] of DAILY) L.push({ id, n, v, why, lot: 1, line: '“That, I always have.”' });
  }
  /** is this what he was asked for? A horse for a child has to be grown and know people */
  fits(o) { return !!this.ask && o.k === this.ask.k && (o.k !== 'horse' || o.A.age >= 3 && level(o.A) >= 3 && !(o.A.hurt > 0)) && !(o.k !== 'horse' && o.A.kid); }
  /** it is his now. For a large one, and for the one he was hoping for, he goes and looks what else there is */
  took(o, n, fit) {
    const L = this.goods, s = this.s; this.says = 3; if (fit) this.ask = null; if (fit || n >= 40) { const more = []; if (!L.some(q => q.only)) { const r = RARE.find(q => !(s.done['rare_' + q[0]] || s.keeps(q[0]))); if (r) more.push({ id: r[0], v: r[1], why: r[2], only: 1, line: r[3] }); } if (n >= 20) { const S = SADDLES_.find(q => !s.keeps(q[0]) && !s.taken_?.(q[0]) && !L.some(e => e.id === q[0])); if (S) more.push({ id: S[0], v: S[1], line: '“This one I was going to keep.”' }); } for (const id of [...Object.keys(FINE), ...WORN]) if (more.length < (n >= 40 ? 4 : 2) && LOOKS.has(id) && !s.keeps(id) && !L.some(e => e.id === id)) more.push(FINE[id] ? fine(id) : { id, v: 9, line: '“From the good trunk.”' }); L.unshift(...more); }
    return fit ? { hen: '“My sister will pretend not to be pleased.”', goat: '“Eleven glasses a day. I’ll tell them where she comes from.”', horse: 'He holds out his hand and waits until he is sniffed. “She’ll have a name for you by evening,” he tells the horse.', ox: '“Two boys will carry you through the village,” he says. To the ox.' }[o.k] : o.k === 'horse' ? 'He takes the rope slack, the way one should.' : '“I’ll find it a good place.”';
  }
  place(dt) {
    const { a, r } = this.berth(), B = this.B, t = this.c.time(), far = 165 * (1 - this.k) ** 1, R = r + far, b = a + .30 * (far / 165) ** 2, x = cos(b) * R, z = sin(b) * R, ahead = a + .30 * max(0, (far - 2) / 165) ** 2, yaw = atan2(cos(ahead) * (R - 2) - x, sin(ahead) * (R - 2) - z), g = height(x, z) + .30, w = waterY(x, z, t), y = max(w + .08, g), dry = ss(.05, .25, g - w); this.x = x; this.z = z;
    this.yaw = yaw + (this.turn || 0); const fx = sin(this.yaw), fz = cos(this.yaw), pit = (waterY(x - fx * 2, z - fz * 2, t) - waterY(x + fx * 2, z + fz * 2, t)) * .2 * (1 - dry) - .05 * dry, rol = (waterY(x + fz, z - fx, t) - waterY(x - fz, z + fx, t)) * .25 * (1 - dry), up = this.st === 'in' && this.k < .9 || this.st === 'out' && this.v > 2.5 ? 1 : 0; B.up += max(-dt * .45, min(dt * .45, up - B.up)); const u = ss(0, 1, B.up); B.rig.position.y = 1.55 + (RIG - 1.55) * u; B.sail.scale.set(.35 + .65 * u, .10 + .90 * u, 1); B.rig.rotation.y = .30 * u + sin(t * .7) * .03; B.group.position.set(x, y, z); B.group.rotation.set(pit, this.yaw, rol - .05 * u); B.group.updateMatrixWorld(true);
    const q = this.guest, o = this.man, aboard = !o || o.onBoat; if (q) { q.boatYaw = this.yaw; q.v = this.st === 'out' ? this.v : 0; q.t += dt; } if (aboard && this.root) { const p = this.v3 ??= new V(); p.set(0, FLOOR, -1.7).applyMatrix4(B.group.matrixWorld); this.root.position.copy(p); this.root.rotation.set(pit, this.yaw, rol); this.face = this.yaw; if (o) { o.pos.copy(p); o.yaw = this.face; } } if (o) o.mate = this.M;
  }
  pose(dt) {
    const M = this.M, me = this.c.me(), t = this.c.time(); if (!M) return; const d = hypot(me.x - this.x, me.z - this.z); this.root.visible = d < 260; if (d > 120 && (this.sk = (this.sk || 0) + 1) % 5) return; M.detail(d); Object.assign(M.shown, { wep: 0, spade: 0, arrow: 0 }); M.draw = M.shut = 0; M.frown = 0; M.eyeAt = null; M.speed = 0;
    if (!this.man || this.man.onBoat) { M.seat(THWART / this.tall, t, null, 3); if (this.man) this.yard?.pose(this.man, M); return M.follow(dt); } const o = this.man; if (this.lug) { this.root.position.copy(o.pos); this.root.rotation.set(0, this.face, 0); o.yaw = this.face; o.mate = M; M.dir = 0; M.deep = max(0, waterY(o.pos.x, o.pos.z, t) - o.pos.y) / this.tall; M.walk(dt, o.v / this.tall, t); M.lug(t); return M.follow(dt); } this.root.position.copy(o.pos); const dm = hypot(me.x - this.stand.x, me.z - this.stand.z), want = dm < 16 ? atan2(me.x - this.stand.x, me.z - this.stand.z) : this.inland + .25; this.face += wrap(want - this.face) * min(1, dt * 2.2); this.root.rotation.set(0, this.face, 0); M.dir = 0; M.deep = 0; M.walk(dt, 0, t); M.free(0); if (dm < 16) M.lookTo((this.v4 ??= new V()).set(me.x, me.y + 1.5, me.z), .9); if (this.says > 0) { this.says -= dt; M.talk(t, 3); } if (this.man) { this.man.yaw = this.face; this.man.mate = M; this.yard?.pose(this.man, M); } M.follow(dt);
  }
  actions(near, R) { if (this.st !== 'here' || !this.guest?.par.open) return; const C = this.C.position; if (hypot(C.x - R.x, C.z - R.z) < 3.4) near(C.x, C.z, 2.7, 'Trade', () => this.s.standing?.barter.open(this.guest)); }
  /** compass and map */
  marks(add) { if (this.st && !/out|board/.test(this.st)) add('boat', this.x, this.z, 'The merchant', '#8fd0ea', 2); }
  mapMarks() { return this.st && !/out|board/.test(this.st) ? [{ k: 'boat', x: this.x, z: this.z, name: 'The merchant', col: '#2f6f93' }] : []; }
  update(dt) {
    const s = this.s, c = this.c, tod = c.weather.tod, was = this.was ?? tod; this.was = tod; if (!c.playing()) return; const slept = tod < was - .15 || tod > was + .05;
    if (this.burn && (this.night || tod < was - .15)) this.dark = 1;
    if (this.burn && this.dark && !this.st && tod > .285 && tod < .60 && !s.rest && !s.pirates?.raid && (this.wait = (this.wait ?? 6) - dt) < 0) { this.wait = undefined; this.come(tod > .36 && !this.near(260) ? 1 : 0); }
    if (!this.burn && !this.st && !s.flags.lampdry && s.boons.has('light') && this.near(75)) { s.flag('lampdry'); c.toast('The lamp is dark again. It burns as long as its oil does: one night. Two coconuts.', 4800); }
    if (!this.st) return; this.t += dt; if (!/out|board/.test(this.st) && (tod > .745 || tod < .25) && (slept || !this.near(220))) return this.drop();
    if (this.st === 'in') { const left = 165 * (1 - this.k); this.v += ((left > 40 ? 7 : max(.9, left * .16)) - this.v) * min(1, dt); this.k = min(1, this.k + this.v * dt / 165); this.place(dt); if (this.k >= 1) this.land(); }
    else if (this.st === 'here') { if (this.near(200)) this.place(dt); const me = c.me(); if (this.lug && this.haul(this.up, dt)) this.open(); if (!this.lug && this.hi < 1 && hypot(me.x - this.stand.x, me.z - this.stand.z) < 7 && !s.panel) { this.hi = 1; this.says = 4; c.toast(HELLO[min(this.visits, HELLO.length) - 1] ?? pick(HELLO), 5600); } if (tod > .735) this.leave(); }
    else if (this.st === 'board') { this.place(dt); if (this.lug) { if (this.haul(LONG + .9, dt)) { this.lug = 0; this.man.onBoat = true; this.C.visible = false; this.guest.phase = 'board'; this.guest.t = this.t = 0; } } else if (!(this.yard?.waits(this.guest)) && this.t > 1.5) { this.st = 'out'; this.t = 0; this.v = .6; this.guest.phase = 'out'; this.guest.t = 0; } }
    else { this.v = min(this.yard?.swimmers(this.guest) ? 2.5 : 7, this.v + dt * .5); this.k -= this.v * dt / 165; this.turn = PI * ss(0, .12, 1 - this.k); this.place(dt); if (this.k < 0 || slept) { this.turn = 0; return this.drop(); } }
    this.pose(dt);
  }
  data() { return { b: this.burn, d: this.dark, v: this.visits, ...(this.st === 'in' || this.st === 'here' ? { g: this.goods, e: this.ate, hi: this.hi, a: this.ask ? this.ask.k : 0 } : {}) }; }
  load(d) { if (!d || typeof d !== 'object') return; this.read = 1; this.burn = d.b ? 1 : 0; this.dark = d.d ? 1 : 0; this.visits = max(0, d.v | 0); if (Array.isArray(d.g)) this.back = { g: d.g.filter(q => typeof q?.id === 'string' && q.v > 0), e: d.e && typeof d.e === 'object' ? d.e : {}, hi: d.hi ? 1 : 0, a: d.a }; }
  /** he was here when she stopped playing */
  resume() { const q = this.back; this.back = null; if (!q || this.c.weather.tod > .735 || this.c.weather.tod < .25) return; const v = this.visits, b = this.burn; this.come(1, 1); this.visits = v; this.burn = b; this.goods = q.g; this.ate = q.e; { const k = ASKS.find(e => e[0] === q.a); this.ask = k ? { k: k[0], say: k[1] } : null; } this.place(0); this.land(1); this.hi = q.hi; }
}
