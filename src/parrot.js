// Macaws that have made up their minds about her. One watches from a distance for a while, takes something out of her hand one day, and after that it lives on
// her shoulder: it flies ahead when it has seen something shiny, screams at snakes, minds the volcano, and repeats the wrong words. Word gets round: more of them come,
// one after the other, each in its own colours. One has the shoulder; the others fly along, or keep house (aviary.js). How a single one moves is in macaw.js.
import { high } from './screen.js';
import * as THREE from 'three';
import { Flock, macaw, plumage } from './birds.js';
import { Macaw, PLUMES, NEAR, rr, pick, wrap } from './macaw.js';
import { Lookout } from './lookout.js';
import { height, CAVE, smooth as ss, sky } from './island.js';
const V = THREE.Vector3, { max, abs, atan2, hypot: hyp } = Math, { clamp, lerp } = THREE.MathUtils, $ = id => document.getElementById(id);
const FOOD = [['banana', 'banana'], ['corn', 'corn'], ['coconut', 'coconut'], ['carrot', 'carrot'], ['berry', 'berry'], ['tomato', 'tomato'], ['chilli', 'chilli']];
export const TINT = { banana: '#f2d06a', corn: '#f0c13c', coconut: '#f6f2e6', carrot: '#e8792a', berry: '#4a1430', tomato: '#d8321c', chilli: '#b0180c' };
const NAMES = ['Captain', 'Pepper', 'Mango', 'Biscuit', 'Admiral', 'Figaro', 'Rum', 'Clementine', 'Bosun', 'Paprika', 'Lord Byron', 'Kiwi', 'Chilli', 'Commodore', 'Saffron', 'Doubloon', 'Parsley', 'Madam', 'Ginger', 'Echo'], TAKEN = new Set();
/** how many may be hers, and how many days go by before the next one dares */
const MOST = 5, DAYS = 2;
const DULL = new Set('about after again almost another around because before behind being belong between could does doing down enough even every from goes going good have here into it’ll it’s just know leave like little long made make maybe might more most much must need never next nobody none nothing only other over quite rather really shall should some something somewhere still such than that that’s their them then there there’s these they thing think this those through under until very want well were what what’s when where which while whole will with without would your you’re i’ll i’m don’t can’t won’t couldn’t doesn’t'.split(' '));
export const birdName = used => { const l = NAMES.filter(n => !used.includes(n) && !TAKEN.has(n)); return pick(l) || 'Captain'; };
export class Parrot {
  constructor(s) {
    this.s = s; this.mine = []; this.guest = new Macaw(this, 0); this.due = 0; this.first = 0; this.told = {}; this.quiet = 60; this.hush = 0; this.warned = 0; this.lt = 0; this.sayT = 0; this.still = 0; this.was = new V(); this.E = { me: null, M: null, v: 0, vx: 0, vz: 0, up: 0, night: 0, cave: false }; this.airy = this.arm_ = false; this.off = 0; this.A = []; this.lookout = new Lookout(this);
    this.F = new Flock(plumage(PLUMES.map(p => macaw(p.look))), MOST + 1, { bend: .04 }); s.group.add(this.F.mesh); this.F.begin(); this.F.done(); const m = this.bit = s.mesh(new THREE.SphereGeometry(.028, 9, 7).scale(1, .7, 1.3), new THREE.MeshStandardMaterial({ color: '#f2d06a', roughness: .7 })); m.visible = false;
    const e = this.say_ = document.createElement('div'); e.id = 'squawk'; $('hud').append(e); const st = document.createElement('style'); st.textContent = '#squawk{position:absolute;left:0;top:0;padding:4px 11px 5px;border-radius:14px;background:var(--paper,rgba(253,248,236,.95));color:var(--bad,#8a2f16);font:600 italic 14px/1.1 var(--serif);white-space:nowrap;box-shadow:0 0 0 1px var(--line,rgba(60,48,30,.14)),0 3px 9px rgba(16,20,16,.34);opacity:0;pointer-events:none;transition:opacity .16s;z-index:3}#squawk.on{opacity:1}#squawk::after{content:"";position:absolute;left:12px;bottom:-5px;width:7px;height:7px;border-radius:50%;background:inherit}body.side-open #squawk,body.glass #squawk,body.shooting #squawk{opacity:0}'; document.head.append(st);
  }
  get c() { return this.s.c; }
  // ---- who is who. For everybody else `s.bird` is the one on her shoulder, or the one that leads her, or the first stranger ----
  get friend() { return this.mine.length > 0; }
  get top() { return this.mine.find(p => p.id === this.first && p.mode === 'come') || this.mine.find(p => p.mode === 'come') || null; }
  get lead() { return this.mine.find(p => p.goal) || this.top || this.mine[0] || this.guest; }
  /** whose the shoulder is: a new one that is about to be named goes first */
  get claim() { return this.guest?.f > 3 ? this.guest : this.top; }
  /** the house, or null */
  get home() { return this.house?.all[0] || null; }
  get house() { return this.s.yards?.aviary; }
  get dark() { return this.E.night > .6; }
  data() { const one = p => [p.k, p.name, p.sex, p.mode === 'home' ? 1 : 0, p.id, p.fed], a = this.mine[0]; return { f: a ? 4 : this.guest?.f || 0, n: a?.name || '', s: a?.sex || this.guest?.sex || 0, t: Object.keys(this.told).slice(-24), l: this.mine.map(one), g: a && this.guest ? [this.guest.k, this.guest.f] : 0, d: this.due, o: this.first, w: this.lookout.done }; }
  load(d) {
    if (!d || typeof d !== 'object') return; const old = !Array.isArray(d.l), L = old ? typeof d.n === 'string' && d.n ? [[0, d.n, d.s, 0, 1, 0]] : [] : d.l, f = clamp(d.f | 0, 0, 3); this.mine = []; this.guest = null; this.lookout.on = null; if (this.offer) this.done(); for (const k of Array.isArray(d.t) ? d.t : []) this.told[k] = 1;
    for (const q of L) { if (!Array.isArray(q) || typeof q[1] !== 'string' || !q[1] || this.mine.length >= MOST) continue; const k = PLUMES[q[0]] ? q[0] | 0 : 0, id = q[4] > 0 && !this.mine.some(p => p.id === q[4]) ? q[4] | 0 : this.id(); this.mine.push(new Macaw(this, k, { id, f: 4, n: q[1].slice(0, 18), s: q[2] === 'f' ? 'f' : 'm', mode: q[3] ? 'home' : 'come', e: +q[5] || 0 })); }
    if (!this.mine.length) { this.guest = new Macaw(this, 0, { f }); this.guest.wait = 30; } else if (Array.isArray(d.g) && PLUMES[d.g[0]] && this.mine.length < MOST) { this.guest = new Macaw(this, d.g[0], { id: this.id(), f: clamp(d.g[1] | 0, 0, 3) }); this.guest.wait = 60; } this.due = +d.d || 0; this.first = d.o | 0; this.lookout.done = +d.w || 0; this.names();
  }
  id() { let i = 1; while (this.mine.some(p => p.id === i) || this.guest?.id === i) i++; return i; }
  names() { TAKEN.clear(); for (const p of this.mine) TAKEN.add(p.name); }
  /** a stranger again, in colours she hasn't got. The rare one likes company */
  another() { const L = PLUMES.map((_, k) => k).filter(k => !this.mine.some(p => p.k === k)), c = L.filter(k => k < 4), k = L.includes(4) && (!c.length || Math.random() < .10 * (this.mine.length - 1)) ? 4 : pick(c); if (k === undefined) return; this.guest = new Macaw(this, k, { id: this.id(), f: 1 }); /* it has watched how the others do it */ this.guest.wait = rr(40, 90); }
  // ---- for the page about each animal ----
  order(p, mode) {
    const s = this.s, c = this.c; if (!this.mine.includes(p)) return false; if (mode === 'home') { if (!this.home) { c.toast('It would need a house to stay in. A pillar with a few sticks would do.', 3200); return false; } if (p.mode === 'home') return true; if (this.lookout.on?.p === p) this.lookout.on = null; if (this.offer?.p === p) this.done(); p.mode = 'home'; p.goal = null; p.nest(); this.call(p, 1, 2); c.toast(pick([`${p.name} stays here. It has inspected the roof.`, `${p.name} picks a stick and stays.`]), 2600); }
    else { const was = p.mode === 'come', t = this.top; if (!t || was) this.first = p.id; if (was && t && t !== p && /hers|dock|home/.test(t.st)) t.up(); if (!was) { if (this.offer?.p === p) this.done(); p.mode = 'come'; p.follow(); } c.toast(was ? `The shoulder is ${p.name}’s now.` : `${p.name} comes along.`, 2400); } s.dirty = true; s.save(); return true;
  }
  /** what the window that asks for a name wants to know */
  card(p) { const own = this; return { bird: 1, sex: p.sex, age: 9, look: { name: PLUMES[p.k].name }, get name() { return p.name; }, set name(v) { p.name = v; own.names(); } }; }
  /** what she would give it: the first thing in her bag that it likes */
  treat() { return this.food()?.[0] || null; }
  /** one piece for one that is hers already. False if there is nothing, or if it's too far away. own: out of its bowl, without her */
  feed_(p, own) {
    const s = this.s, c = this.c, R = c.rider, F = own ? [own] : this.food(), b = p.b, me = c.me(), h = this.home, far = () => { c.toast(`${p.name} is too far away for that.`, 2200); return false; }; if (!F || !this.mine.includes(p)) return false; const on = p.st === 'hers', bowl = p.mode === 'home' && !!h; if (p.st === 'none' || p.st === 'lead' || (own ? false : bowl ? hyp(h.x - me.x, h.z - me.z) > 14 : hyp(b.p.x - me.x, b.p.z - me.z) > 40)) return far();
    if (this.offer) { if (!this.offer.pal) return false; const q = this.offer.p; this.done(); if (q !== p && q.st === 'eat') q.up(); } if (!own) s.items[F[0]]--; p.fed = s.diary.page.n; p.next = Math.min(p.next, rr(20, 50)); /* who has eaten looks about */ s.dirty = true; this.bit.material.color.set(TINT[F[0]]); this.bit.scale.setScalar(1); if (!own) c.sound.rustle(); this.offer = { p, pal: 1, t: 0, c: TINT[F[0]], at: on ? 'her' : bowl ? 'bowl' : 'ground' };
    if (bowl) { if (!own && c.mode() === 'walk' && !s.panel && !s.open) { const q = this.house.bowl(h, new V()); R.yaw = atan2(q.x - R.pos.x, q.z - R.pos.z); s.hands.take(q.x, q.y, q.z, () => { }, 'open'); s.busy = max(s.busy, .5); } } else if (!on) { const a = c.camYaw(); p.ground(this.bit.position, me, a); this.offer.from = new V(me.x, me.y + (c.mode() === 'ride' ? 1.9 : 1.1), me.z); } return true;
  }
  /** who at home has had nothing today */
  hungry() { const n = this.s.diary.page.n; return this.mine.find(p => p.mode === 'home' && p.st === 'roost' && p.fed !== n && !this.dark) || null; }
  /** the offer is over, one way or the other */
  done() { if (this.offer?.at === 'bowl' && this.home) this.house.fill(this.home, 0); this.offer = null; this.bit.visible = false; this.bit.scale.setScalar(1); for (const p of this.all()) p.peck = 0; }
  // ---- the house ----
  /** a free stick, the one it had if nobody took it */
  place(p) { const free = i => !this.mine.some(q => q !== p && q.mode === 'home' && q.seat_ === i); if (p.seat_ >= 0 && free(p.seat_)) return p.seat_; for (let i = 0; i < MOST; i++) if (free(i)) return i; return 0; }
  homeless() { if (this.home) return; let n = 0; for (const p of this.mine) if (p.mode === 'home') { p.mode = 'come'; p.seat_ = -1; if (/roost|round|away|fly|eat/.test(p.st)) { p.st = 'flank'; p.T = 0; p.goal = p.fix = null; p.b.v.set(0, 2.5, 0); } n++; } if (this.offer?.at === 'bowl') this.done(); if (n) { this.s.dirty = true; if (this.c.playing()) this.c.toast(n > 1 ? 'No house, no perch. Then they all come with me.' : 'No house, no perch. Then it comes with me.', 2800); } }
  night() { if (this.home) for (const p of this.mine) if (p.mode === 'home') { p.goal = null; p.seat_ = this.place(p); p.roost(); } }
  /** who lives there says hello when she has been away */
  welcome(dt, me) { const h = this.home; if (!h) return; const d = hyp(h.x - me.x, h.z - me.z); if (d > 55) { this.off += dt; return; } if (d > 15 || this.off < 40 || this.dark || this.c.weather.rain > .3) return; const p = this.mine.find(p => p.st === 'roost'); this.off = 0; if (!p) return; p.round(1); this.squawk(pick(['You! You!', 'Home! Home!', 'Late! Late!']), p); }
  // ---- places ----
  all() { return this.guest ? [...this.mine, this.guest] : this.mine; }
  /** nobody else sits there, or is about to */
  free(x, z, p) { return !this.all().some(q => { if (q === p || q.st === 'none') return false; const o = q.st === 'fly' ? q.to : q.sits ? q.b.p : null; return o && hyp(o.x - x, o.z - z) < .8; }); }
  cave(me, r) { return hyp(me.x - CAVE.x, me.z - CAVE.z) < r; }
  /** is there room on her shoulder right now? */
  shoulder() { const s = this.s, c = this.c, m = c.mode(), H = m === 'ride' ? c.horse() : null; return (m === 'walk' || m === 'ride') && !s.rest && !c.combo() && !(s.swing > 0) && !s.aiming && !s.toss.on && !s.fish.on && !(s.hands.wh > 0) && c.depth() < .85 && !(H && (H.swim > .1 || H.rearT >= 0)) && c.weather.rain < .62 && !this.cave(c.me(), 17) && !s.ranch.mode; }
  // ---- food ----
  food() { const I = this.s.items; return FOOD.find(([k]) => I[k] > 0); }
  actions(near) { const p = this.guest, R = this.c.rider; if (!p || p.st !== 'sit' || this.offer || R.speed > .5) return; const b = p.b, F = this.food(); if (!F) return; const d = hyp(b.p.x - R.pos.x, b.p.z - R.pos.z); if (d > NEAR[p.f] + 2.6 || abs(wrap(atan2(b.p.x - R.pos.x, b.p.z - R.pos.z) - R.yaw)) > 1.2) return; // she has to look at it, and whatever lies right at her feet still goes first
    near(R.pos.x + (b.p.x - R.pos.x) / d * 2.6, R.pos.z + (b.p.z - R.pos.z) / d * 2.6, 3, `Offer some ${F[1]}`, () => this.feed(F[0]), 0, F[0]); }
  feed(id) {
    const s = this.s, c = this.c, R = c.rider, p = this.guest, b = p.b; s.items[id]--; s.dirty = true; this.bit.material.color.set(TINT[id]); this.bit.scale.setScalar(1); this.offer = { p, t: 0, by: p.f, hand: p.f > 1 }; R.yaw = atan2(b.p.x - R.pos.x, b.p.z - R.pos.z); s.busy = p.f > 1 ? 1.2 : .6; c.sound.rustle(); if (!this.offer.hand) { const k = [.42, .62][p.f], x = lerp(b.p.x, R.pos.x, k), z = lerp(b.p.z, R.pos.z, k); this.bit.position.set(x, height(x, z) + .02, z); this.offer.from = R.pos.clone().setY(R.pos.y + 1.1); }
  }
  /** her arm stays out for as long as it is being thought about */
  pose() { const T = this.claim; if (T && (T.st === 'hers' || T.st === 'dock')) { const R = this.c.rider, t = R.idle % 24; if (t > 8.8 && t < 12.7) R.idle += 12.7 - t; else if (t > 19.3 && t < 21.5) R.idle += 21.5 - t; } /* no shading her eyes or settling her hat with the arm it sits on */ const O = this.offer, her = O?.at === 'her'; if (!O?.hand && !her || this.c.mode() !== 'walk') { this.arm = 0; return; } const R = this.c.rider, h = this.s.hands, i = this.s.torchUp ? 0 : 1, g = i ? 1 : -1; if (this.s.swing > 0 || h.reach || her && !i) { this.arm = 0; return; } h.busyHand(i); const u = (i ? 1 : -1) * (her ? -1 : 1) /* one sits on the back of it, or eats out of it */, p = R.cmd[i].p.clone().lerp(R.tor(her ? new V(.20, .46, .21) : new V(g * .20, .30, .46)), ss(0, .4, O.t)), q = this.q0 ??= new THREE.Quaternion(); q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V(0, u, 0), new V(0, 0, 0).crossVectors(new V(0, 0, 1), new V(0, u, 0)), new V(0, 0, 1))); R.hold(i, p, q, 'flat', new V(g * .6, -.9, -.3), true); R.settle = .3; R.act += '|perch'; this.arm = i + 1; }
  // ---- noise ----
  /** one at a time: whoever isn't in front waits until it is quiet */
  call(p, k = 1, n = 1) { if (p !== this.lead && p !== this.guest) { if (this.hush > 0) return false; this.hush = rr(3, 8); } else this.hush = max(this.hush, 2); const d = p.b.p.distanceTo(this.c.camera.position); for (let i = 0; i < n; i++) setTimeout(() => this.c.sound.parrot(k * max(.12, 1 - d / 60) * 1.5), i * 210); return true; }
  sound(k = 1, n = 1) { this.call(this.lead, k, n); }
  startle(m) { if (m < .14) return; let said = false; for (const p of this.all()) { if (p.st === 'none') continue; p.fright = 7 + m * 9; if (!said && (p.st === 'hers' || p.st === 'dock')) { said = true; p.sound(1, 3); if (p.tame && Math.random() < .5) this.squawk(pick(['Out! Out!', 'Not me!', 'Bad hill!']), p); } if (p.tame && /hers|dock|perch/.test(p.st)) p.up(); else if (p.st === 'roost') p.round(); } }
  // ---- what it has seen ----
  /** hidden things near her that she has not found: nearest first, the good ones count as nearer */
  hidden(me) {
    const s = this.s, c = this.c; let b = null, m = 1e9; const T = (k, x, z, R, w) => { const d = hyp(x - me.x, z - me.z), id = `${k}${Math.round(x / 4)},${Math.round(z / 4)}`; if (d > R || d < 16 || d * w > m || this.told[id]) return; if (hyp(x - CAVE.x, z - CAVE.z) < 15) return; m = d * w; b = { k, x, z, id }; };
    for (const q of s.tide.list) if (!q.open && q.x !== undefined) T('c', q.x, q.z, 150, .5); for (const q of s.cast.boxes) T('c', q.x, q.z, 130, .5); if (s.hunt.b?.x !== undefined) T('b', s.hunt.b.x, s.hunt.b.z, 150, .4); if (!s.glass.have) T('g', s.glass.at[0], s.glass.at[1], 120, .5); for (const q of s.lore.spots) if (!s.lore.read[q.id]) T('p', q.x, q.z, 90, .8); if (s.seen.s_temple && !s.flags.favour) for (const q of c.sights.temple.rel) if (!s.done['rel_' + q.id]) T('r', q.x, q.z, 90, .8); for (const q of c.shells()) if (!q.userData.taken) T('s', q.position.x, q.position.z, 70, 1.6); { const q = s.forage.near(['clam'], me); if (q) T('m', q.x, q.z, 55, 2.4); } return b;
  }
  scout(g, p = this.lead) { const b = p.b, s = this.s; p.goal = g; this.told[g.id] = 1; p.next = rr(95, 160) * (p.fed === s.diary.page.n ? .6 : 1); p.st = 'scout'; p.T = 0; b.v.set(Math.sin(b.yaw) * 2, 2.8, Math.cos(b.yaw) * 2); p.sound(1, 2); if (!s.flags.scout) { s.flag('scout'); this.c.toast(`${p.name} has seen something.`, 3000); } s.dirty = true; }
  snake(p, me, v) { const s = this.s, c = this.c, q = this.warned <= 0 && c.wild.near(me, 10)?.snake; if (!q || this.told['z' + Math.round(q.p.x / 6)] || v <= .4) return; this.told['z' + Math.round(q.p.x / 6)] = 1; this.warned = 9; p.sound(1, 4); p.act = 2; p.pt = 2; p.b.fold = .4; this.squawk('Snake! Snake!', p); if (!s.flags.parsnake) { s.flag('parsnake'); setTimeout(() => c.toast(`A snake, ahead. Thank you, ${p.name}.`, 3000), 900); } }
  // ---- words ----
  squawk(w, p = this.lead) { if (p.b.p.distanceTo(this.c.me()) > 70) return; this.who = p; this.say_.textContent = w; this.sayT = 1.9; this.quiet = rr(80, 170); p.sound(.8); this.c.sound.tone(1500, 900, .10, .02, 'sawtooth', .16); }
  /** a word or two of what she has just thought, the end of it for preference */
  echo(m, me) { const l = m.replace(/[.,!?:;“”"…]/g, ' ').split(/\s+/).filter(Boolean); for (let i = l.length - 1; i >= 0; i--) { const w = l[i], q = w.toLowerCase(); if (w.length < 4 || DULL.has(q) || w === me) continue; const p = l[i - 1], two = p && p.length > 2 && p.length + w.length < 15 && !/^(the|and|for|its|but|are|was|not|one)$/i.test(p) && Math.random() < .45 ? `${p} ${w}` : w, t = two[0].toUpperCase() + two.slice(1); return two === w && w.length < 8 && Math.random() < .4 ? `${t}! ${t}!` : `${t}!`; } return ''; }
  listen() { const e = $('think'), on = e.classList.contains('on'), T = this.top; if (this.heard && !on) { const w = T?.st === 'hers' && this.quiet < 0 && Math.random() < .42 ? this.echo(this.heard, T.name) : ''; this.heard = ''; if (w) { this.later = w; this.laterT = .55; this.by = T; } } if (on) this.heard = e.firstElementChild.textContent; if (this.later && (this.laterT -= .3) < 0) { const w = this.later, p = this.by; this.later = ''; if (/hers|perch/.test(p.st) && !on) { this.squawk(w, p); const q = p === T && Math.random() < .3 && this.mine.find(q => q.st === 'perch' && q.b.p.distanceTo(p.b.p) < 9); if (q) { this.later = w; this.laterT = 2.2; this.by = q; } /* and the next one says it again */ } } }
  // ---- every frame, after she and her horse stand where they stand ----
  update(dt, t) {
    const s = this.s, c = this.c, me = c.me(), F = this.F, E = this.E; if (!c.playing()) return; this.quiet -= dt; this.hush -= dt; this.warned = max(0, this.warned - dt); if ((this.lt -= dt) < 0) { this.lt = .3; this.listen(); this.days(); }
    E.me = me; E.M = c.mode() === 'ride' ? c.horse() : c.rider; E.up = c.mode() === 'ride' ? .9 : 0; E.night = sky.uNight.value; { const x = (me.x - this.was.x) / max(dt, .004), z = (me.z - this.was.z) / max(dt, .004), q = hyp(x, z) > 40; /* she was put somewhere else */ E.vx = q ? 0 : x; E.vz = q ? 0 : z; this.was.copy(me); } E.v = c.mode() === 'walk' || c.mode() === 'ride' ? E.M.speed || 0 : hyp(E.vx, E.vz); E.cave = this.cave(me, 17); this.still = E.v < .8 ? this.still + dt : 0;
    this.arm_ = this.shoulder(); this.airy = c.weather.rain < .62 && !E.cave && !/trans|dive/.test(c.mode()) && !(c.depth() > 1.2 && E.v < 1); let j = 0; const T = this.claim; for (const p of this.mine) p.slot = p === T ? 0 : p.mode === 'come' ? j++ : 0;
    this.lookout.update(dt, E); this.welcome(dt, me); F.begin(); const A = this.A; A.length = 0; for (const p of this.mine) A.push(p); if (this.guest) A.push(this.guest); for (const p of A) { p.seen_ = p.update(dt, t, E); } this.apart(A, dt); for (const p of A) if (p.seen_ && p.st !== 'none' && !(s.glass.fp && (p.st === 'hers' || p.st === 'dock')) && p.b.p.distanceTo(c.camera.position) < 170) p.put(F, dt); F.done(); this.bubble(dt);
  }
  /** now and then: has the house gone, is it time for the next one */
  days() { const n = this.s.diary?.page.n || 0; if (!this.home && this.mine.some(p => p.mode === 'home')) this.homeless(); if (this.mine.length && !this.guest && this.mine.length < MOST) { if (!this.due) this.due = n + 1; else if (n >= this.due) this.another(); } }
  /** two in the air give each other room */
  apart(A, dt) { for (let i = 0; i < A.length; i++) for (let k = i + 1; k < A.length; k++) { const a = A[i], b = A[k], fa = !a.sits && a.st !== 'none', fb = !b.sits && b.st !== 'none'; if (!fa && !fb) continue; const p = a.b.p, q = b.b.p, x = p.x - q.x, y = p.y - q.y, z = p.z - q.z, d = Math.sqrt(x * x + y * y + z * z); if (d > 1.1 || d < 1e-4) continue; const f = (1.1 - d) / d * dt * 4; if (fa) { p.x += x * f; p.y += y * f; p.z += z * f; } if (fb) { q.x -= x * f; q.y -= y * f; q.z -= z * f; } } }
  /** what she makes of it, once per stage */
  seen(p) { const a = !this.mine.length, k = a ? 'par' + p.f : 'pal' + p.k, F = this.food(); if (this.told[k]) return; this.told[k] = 1; const w = a ? [F ? 'That parrot has been watching me. If I stand quite still and hold something out…' : 'That parrot has been watching me. I think it means my pockets. They’re empty.', 'It’s back. The same one, I’d know that look anywhere.', 'Three steps away. It has decided I’m furniture.', 'It keeps looking at my shoulder.'][p.f] : p.k === 4 ? 'That blue. I thought a piece of the evening had sat down.' : pick([`A ${PLUMES[p.k].word} one. Word has got round about my pockets.`, `A ${PLUMES[p.k].word} one, and it has watched how this is done.`]); if (w) setTimeout(() => p.st === 'sit' && this.c.toast(w, 4200), 900); }
  christen(p) {
    const s = this.s, c = this.c; if (s.panel || s.open || s.rest || c.combo() || c.mode() !== 'walk') { p.asks = 1.5; return; } p.sex = Math.random() < .5 ? 'f' : 'm'; const H = { sex: p.sex, age: 9, bird: 1, look: { name: PLUMES[p.k].coat }, name: '' }, n = this.mine.length;
    s.nameHorse(H, n ? 'Another one, then' : 'My shoulder it is, then', () => {
      p.name = H.name; p.next = 45; p.f = 4; this.guest = null; this.mine.push(p); this.names(); this.due = s.diary.page.n + DAYS; if (!n) this.first = p.id; this.quiet = 20; s.log('parrotname', H.name); s.deeds.hit('bird'); s.diary.news = true; s.dirty = true; s.save(); p.sound(1, 2);
      c.toast(n ? [`${H.name}. That makes two, and I have one shoulder.`, `${H.name}. Three of them. Nobody will ever finish a sentence again.`, `${H.name}. Four. I should write down who is who.`, `${H.name}. Five. That’s not a shoulder any more, that’s a harbour.`][n - 1] : `${H.name}. If you see anything shiny, shout.`, 3800); setTimeout(() => this.mine.includes(p) && this.squawk(n ? 'Mine! Mine!' : 'Shiny!', p), 5200);
    });
  }
  bubble(dt) { const e = this.say_, q = this.who; if (!(this.sayT > 0) || !q) return; this.sayT -= dt; const on = this.sayT > 0 && q.st !== 'none' && !this.s.panel; e.classList.toggle('on', on); if (!on) return; const p = (this.sp ??= new V()).copy(q.b.p); p.y += .42; p.project(this.c.camera); if (p.z > 1) { this.sayT = 0; e.classList.remove('on'); return; } const W = innerWidth, H = high(); e.style.transform = `translate(${clamp((p.x * .5 + .5) * W - 8, 6, W - 120).toFixed(0)}px,${clamp((-p.y * .5 + .5) * H - 34, 50, H - 40).toFixed(0)}px)`; }
  /** her line in the book of animals */
  row() { const n = this.mine.length, f = this.guest?.f; return n ? [this.mine.map(p => p.name).join(', '), [n > 1 ? `${n} macaws` : 'macaw', n > 1 ? 'fly ahead when there is something to find' : 'flies ahead when there is something to find', n > 1 ? 'shout at snakes and sails' : 'shouts at snakes and sails', n > 1 ? 'repeat the wrong words' : 'repeats the wrong words'].join(' · ')] : f ? ['A macaw without a name', `took something from me ${['', 'once', 'twice', 'three times'][f]}`] : null; }
}
/* what used to belong to the only one there was */
for (const k of ['st', 'b', 'f', 'sex', 'goal', 'wait', 'next', 'wing', 'T', 'name', 'fright']) Object.defineProperty(Parrot.prototype, k, { get() { return this.lead[k]; }, set(v) { this.lead[k] = v; }, configurable: true });
