// The round pen: sixteen metres of sand with a high rail round it and no corner to hide in. She sends a horse out on the rail, reads its ears, its mouth and its
// neck, and once it has asked often enough she lowers the whip, turns her back and waits. What comes then comes by itself. The foals go to school here.
import { ZEBRA, isZebra } from './zebra.js';
import * as THREE from 'three';
import { height, offshore, fresh } from './island.js';
import { uRing } from './shade.js';
import { isFoal } from './ranch.js';
import { level } from './bond.js';
import { board, post, pieces, mats } from './stablework.js';
import { Whip } from './whip.js';
const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), { sin, cos, abs, min, max, atan2, hypot: hyp, PI } = Math, TAU = PI * 2, $ = id => document.getElementById(id), clamp = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep, wrap = a => atan2(sin(a), cos(a)), rr = (a, b) => a + Math.random() * (b - a);
/** how wide it is, how many panels, what they cost in boards, and where the horse goes round */
export const RAD = 8.2, N = 20, COST = 24, TRACK = 6.75;
/** when each sign shows: an ear, the mouth, the neck, the circle */
const SIGN = [.20, .45, .70, .95], PACE = [0, 1.55, 3.5, 5.6];
const who = H => H.wild ? ['It', 'it', 'its', 'it'] : H.sex === 'f' ? ['She', 'she', 'her', 'her'] : ['He', 'he', 'his', 'him'], nm = H => H.tame ? H.name : 'the wild horse', Nm = H => H.tame ? H.name : 'The wild one';
/** the panels of a ring: from post to post, the first one is the gate */
const panels = b => Array.from({ length: N }, (_, i) => { const p = k => { const a = b.yaw + (k - .5) * TAU / N; return { x: b.x + sin(a) * RAD, z: b.z + cos(a) * RAD }; }; return [p(i), p(i + 1), i === 0]; });
const ART = {
  ear: '<path d="M7 21C4.500 13 7.500 5.500 13.500 2.500 17 8 17.500 15 14.500 21M11 18c-.5-4 .4-7.500 2.300-10"/>', lick: '<path d="M3 9.500c5-3 11-2.500 18 .5M3 14c5 2.500 10 2.500 14-.5M13 15.500c.5 4 5.500 4.500 6 .5.200-1.700-.5-3-1.500-3.500"/>', low: '<path d="M3 5.500c6-1 9.500 1.500 11.500 6l3.500 7.500 3-1.500-2.500-6.500-3.500-3M8 10c1.500 2 2 4.500 1.500 8M12 3v0"/>', near: '<path d="M12 12a2.600 2.600 0 1 0-2.600-2.600M9.400 9.400c0-3.900 2.200-5.600 4.700-5.600 4.300 0 7 3.600 7 7.900 0 5.100-4 9-9.100 9-5.200 0-8.800-3.600-8.800-8.500"/>',
};
export class RoundPen {
  constructor(s) { this.s = s; this.L = []; this.on = null; this.v = new V(); this.whip = new Whip(); s.group.add(this.whip.G, this.whip.lash); this.ui(); }
  get herd() { return this.s.c.herd(); }
  inside(b, p, m = .3) { return hyp(p.x - b.x, p.z - b.z) < RAD - m; }
  at(p, m) { return this.L.find(b => this.inside(b, p, m)); }
  /** sand under this spot? Hooves sound and mark differently on it, and there is nothing to graze */
  sand(x, z) { return this.L.some(b => hyp(x - b.x, z - b.z) < RAD); }
  over(x, z, r = 0) { return this.L.some(b => hyp(x - b.x, z - b.z) < RAD + .3 + r); }
  whole(b) { return !b.miss.size; }
  gate(b) { return b.segs.find(q => q.gate); }
  // ---- choosing the place and putting it up ----
  start_() { const c = this.s.c; if (this.L.length > 1) return c.toast('Two round pens are enough for one island.'); this.s.ranch.start('ring'); }
  layout() {
    const s = this.s, c = s.c, R = c.rider, b = { x: R.pos.x + sin(R.yaw) * (RAD + 1.5), z: R.pos.z + cos(R.yaw) * (RAD + 1.5), yaw: R.yaw + PI }; let lo = 1e9, hi = -1e9, why = '', palms = 0; for (let r = 0; r < RAD + 1; r += 2.05) for (let k = 0; k < (r ? 14 : 1); k++) { const a = k / 14 * TAU, x = b.x + sin(a) * r, z = b.z + cos(a) * r, h = height(x, z); lo = min(lo, h); hi = max(hi, h); if (offshore(x, z) > -5 || fresh(x, z) < 1.4) why = 'Too close to the water.'; }
    if (!why && hi - lo > 2.0) why = 'Too steep. It wants flat ground.'; const near = (q, m) => hyp(q.x - b.x, q.z - b.z) < RAD + m; if (!why) for (const o of c.solids) { if (!(o.r > 0) || o.tree?.cut || !near(o, .5 + o.r)) continue; if (o.tree && !o.tree.rope) { palms++; continue; } why = o.fell ? 'A tree is in the way. I have an axe.' : 'Something is in the way.'; break; }
    if (!why && palms && !s.items.axe) why = 'Palms are in the way, and I have no axe.'; if (!why && (s.builds.some(q => near(q, 2)) || s.ranch.posts().some(q => near(q, .7)) || s.farm.P?.some(q => near(q, 1)) || this.L.some(q => hyp(q.x - b.x, q.z - b.z) < RAD * 2 + 2) || s.stable.over(b.x, b.z, RAD + .5))) why = 'Something of mine is in the way.'; return { b, why, l: panels(b), cost: COST };
  }
  /** all of it at once, one panel after the other */
  raise(d) { const s = this.s, c = s.c; s.ranch.pay(COST); s.ranch.stop(); const b = this.add(d); b.pop = { n: 0, t: 0 }; b.M.geometry.setDrawRange(0, 0); s.clearTrees(true); s.dirty = true; c.sound.thud(); s.log('ring'); }
  add(d, miss = []) {
    const s = this.s, b = { x: d.x, z: d.z, yaw: d.yaw, y: height(d.x, d.z), miss: new Set(miss), segs: [], G: new THREE.Group() }; b.G.position.set(b.x, b.y, b.z); s.group.add(b.G); this.L.push(b); panels(b).forEach(([a, e, gate], i) => { if (!b.miss.has(i)) this.seg(b, i, a, e, gate); }); this.build(b); b.wipe = (x, z, r) => hyp(x - b.x, z - b.z) < RAD + .25 + r * .7; for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) if (hyp(x, z) < RAD + .4) s.c.mow?.(b.x + x, b.z + z); s.stable.clear(b); s.ranch.hush = 1; return b;
  }
  seg(b, i, a, e, gate) { const q = this.s.ranch.add(a, e, gate, false, { b, i }); b.segs.push(q); return q; }
  /** what a panel of the ring adds to the fence it belongs to: only the gate moves by itself, the rest is one mesh */
  leaf(q, h, da, db) { const L = new THREE.Group(), w = h * 2 - .24, g = [], y = x => (db - da) * x / (h * 2); L.position.set(-h + .10, da, 0); for (const [k, t] of [[.34, .115], [.70, .115], [1.06, .115], [1.42, .125]]) g.push(board(v(0, k, 0), v(w, k + y(w), 0), t, .034, k * 9)); for (const x of [.05, w - .05]) g.push(board(v(x - .045, .90 + y(x), .032), v(x + .045, .90 + y(x), .032), 1.24, .028, x)); g.push(board(v(.08, .40, -.032), v(w - .08, 1.36 + y(w), -.032), .09, .024, 4)); const m = pieces(g, mats().wood); L.add(m); return L; }
  build(b) {
    if (b.M) { b.M.removeFromParent(); b.M.geometry.dispose(); } const g = [], ends = [], P = panels(b), y = p => height(p.x, p.z) - b.y, at = (p, k, out = 0) => { const l = 1 + out / RAD; return v((p.x - b.x) * l, y(p) + k, (p.z - b.z) * l); }; let n = 0; const add = q => { g.push(q); n += q.index.count; };
    P.forEach(([a, e, gate], i) => { const mine = !b.miss.has(i); if (mine || !b.miss.has((i + N - 1) % N)) { const p = at(a, 0, .035); add(post(p.x, p.z, p.y - .45, p.y + (i < 2 ? 1.86 : 1.62), i < 2 ? .088 : .066, 200 + i)); } if (mine && !gate) for (const [k, t] of [[.40, .130], [.76, .125], [1.12, .125], [1.46, .150]]) { const u = at(a, k, -.055), w = at(e, k, -.055), d = w.clone().sub(u).normalize().multiplyScalar(.05); add(board(u.sub(d), w.add(d), t, .034, i * 3.1 + k * 7)); } ends.push(n); });
    b.M = pieces(g, mats().wood); b.ends = ends; b.G.add(b.M); b.M.computeMatrixWorld?.(); return b.M;
  }
  /** a panel is gone: a tree fell on it, or she took it out */
  gap(q) { const { b, i } = q.ring; if (!this.L.includes(b) || b.gone) return; b.segs.splice(b.segs.indexOf(q), 1); b.miss.add(i); this.build(b); if (this.on?.b === b) this.stop(); }
  mend(b, i) { const s = this.s; if (s.ranch.have() < 1) return s.ranch.short(1); s.ranch.pay(1); const [a, e, gate] = panels(b)[i]; b.miss.delete(i); this.seg(b, i, a, e, gate); this.build(b); s.ranch.hush = 1; s.c.sound.chop(); s.dirty = true; s.c.toast(this.whole(b) ? 'Round again.' : 'One gap less.', 1600); }
  undo(q) { const s = this.s, c = s.c, b = q.ring.b, sure = this.sure === b && this.sureT > c.time(); return { d: 0, label: sure ? 'Yes, take it down' : 'Take the round pen down', run: () => { if (!sure) { this.sure = b; this.sureT = c.time() + 5; return c.toast('All of it? Tap again if I mean it.', 2600); } this.drop(b); } }; }
  drop(b) { const s = this.s, c = s.c; if (this.on?.b === b) this.stop(); b.gone = 1; for (const q of [...b.segs]) s.ranch.drop(q); this.L.splice(this.L.indexOf(b), 1); s.stable.unclear(b); b.G.removeFromParent(); b.M.geometry.dispose(); s.add('boards', Math.round((N - b.miss.size) * .9)); c.sound.creak(); c.sound.thud(); for (let i = 0; i < 40; i++) { const a = rr(0, TAU); c.fx.emit(b.x + sin(a) * RAD, height(b.x + sin(a) * RAD, b.z + cos(a) * RAD) + rr(.2, 1.4), b.z + cos(a) * RAD, rr(-1, 1), rr(0, 1.2), rr(-1, 1), rr(.1, .2), 1.3, [.72, .66, .48], .3, .6, .9); } s.dirty = true; s.save(); }
  popping(b, dt) { const p = b.pop, c = this.s.c; p.t += dt; while (p.t > .11 && p.n < N) { p.t -= .11; b.M.geometry.setDrawRange(0, b.ends[p.n]); const [a] = panels(b)[p.n]; p.n++; p.n % 2 ? c.sound.chop() : c.sound.burst(rr(240, 460), .07, .2, 'bandpass', 2, 150); for (let i = 0; i < 3; i++) c.fx.emit(a.x, height(a.x, a.z) + .1, a.z, rr(-.6, .6), rr(0, .8), rr(-.6, .6), .10, 1, [.70, .60, .44], .35, .6, .8); } if (p.n < N) return; b.M.geometry.setDrawRange(0, Infinity); b.pop = null; c.sound.creak(); const s = this.s; s.deeds.hit?.('ring'); s.flag('ring'); setTimeout(() => c.playing() && c.toast('Round. No corners, for either of us to hide in.', 3400), 500); setTimeout(() => c.playing() && !this.on && c.toast('Now a horse in there, and me in the middle.', 3400), 4600); s.save(); }
  // ---- what the button offers ----
  actions(near, R) {
    const s = this.s, c = s.c; for (const b of this.L) {
      const d = hyp(R.x - b.x, R.z - b.z); if (d > RAD + 2.5 || b.pop) continue; if (b.miss.size) { const P = panels(b); for (const i of b.miss) near((P[i][0].x + P[i][1].x) / 2, (P[i][0].z + P[i][1].z) / 2, 2.5, 'Mend the round pen, 1 board', () => this.mend(b, i)); }
      if (d > RAD) continue; const led = s.leads.active.map(l => l.A).filter(A => A.neck), IN = this.herd.filter(H => this.inside(b, H.pos, -.3)); if (!IN.length) continue; const H = led.find(H => IN.includes(H)) || IN.sort((p, q) => isFoal(q) * this.may(q) - isFoal(p) * this.may(p) || hyp(p.pos.x - R.x, p.pos.z - R.z) - hyp(q.pos.x - R.x, q.pos.z - R.z))[0]; if (isFoal(H) && !this.may(H)) continue;
      const p = b.put || b; near(p.x, p.z, 3.4, isFoal(H) ? `A lesson for ${H.name}` : `Work with ${nm(H)}`, () => this.start(H, b));
    }
  }
  /** a foal learns one thing a day */
  may(H) { return (H.ls?.f || 0) < 3 && H.ls?.d !== this.s.diary.page.n; }
  // ---- the work ----
  start(H, b) {
    const s = this.s, c = s.c, foal = isFoal(H), n = foal ? (H.ls?.f || 0) + 1 : 0, IN = this.herd.filter(o => o !== H && this.inside(b, o.pos, -.3)); s.touchHorse?.(H); if (!this.whole(b)) return c.toast('There is a gap in the rail. That comes first.', 2600);
    if (n === 2 && !s.items.lasso) return c.toast('For this one I need a rope.', 2400); const mum = n === 1 && IN.find(o => o.id === H.dam); if (IN.some(o => o !== mum)) return c.toast('One at a time. The others can watch from outside.', 3000);
    if (H.lead && n !== 2) s.leads.free(H.lead, true); if (H.act) s.nature.end(H); if (H.task) c.life.end(H); const g = this.gate(b); if (g?.open) { g.open = g.auto = false; c.sound.creak(); } if (mum) { if (mum.lead) s.leads.free(mum.lead, true); if (mum.act) s.nature.end(mum); s.nature.give(mum, { k: 'stay', T: 90 }); }
    const a = atan2(H.pos.x - b.x, H.pos.z - b.z), o = this.on = { b, H, m: ['work', 'meet', 'rope', 'work'][n], voice: n === 3 ? 1 : 0, n, q: 0, e: n ? .3 : .22, fear: 0, d: cos(H.yaw - a - PI / 2) >= 0 ? 1 : -1, g: 0, sides: 0, half: 0, seen: 0, t: 0, u: 0, p: 0, mv: 0, cr: 9, last: 0, strike: 0, sum: 0, T: n === 3 ? 26 : H.wild ? isZebra(H) ? 46 * ZEBRA.ring : 46 : [36, 32, 28, 25, 22, 19][level(H)] };
    H.graze = 0; H.arrived = 0; H.comeT = 0; if (n !== 2) { H.act = { k: 'ring', t: 0, p: 0, thru: 1 }; H.calmed = 0; H.scare = 0; H.bolt = 0; H.nerve = 0; H.nosy = 0; H.to = null; H.goal = null; } else { if (!H.lead) s.leads.take(H, true); o.a = a; }
    s.torchOn = false; c.sound.tick(); document.body.classList.add('lunge'); this.whip.cold = 1; s.busy = 0; this.say(o, { work: o.voice ? 'No whip for a small one. Only my tongue' : 'Send it out on the rail', meet: 'I sit down and wait', rope: 'Once round, with the rope hanging loose' }[o.m]);
    if (!s.flags.lunge && o.m === 'work') { s.flag('lunge'); c.toast('The whip only points. It touches nobody.', 3600); }
  }
  stop(word) {
    const o = this.on; if (!o) return; this.on = null; const H = o.H, L = H.motion.life; { const P = this.s.c.rider, a = P.yaw + (this.hand ? .9 : -.9); o.b.put = !o.voice && (o.m === 'work' || o.m === 'quiet') && this.inside(o.b, P.pos, 1.2) ? { x: P.pos.x + sin(a) * .75, z: P.pos.z + cos(a) * .75 } : null; } L.hark = -1; L.longW = L.lickW = 0; L.at = null; L.lowW = 0; L.alertW = 0; H.pivot = 0; H.balk = 0; if (H.act?.k === 'ring') { this.s.nature.end(H); H.arrived = 3; } if (H.wild) { H.scare = 0; H.calmed = max(H.calmed || 0, 20); H.home = H.pos.clone(); } document.body.classList.remove('lunge'); $('signs').hidden = true; this.sg = ''; if (word) this.s.c.toast(word, 2600);
  }
  say(o, m) { o.line = m; }
  /** the big button cracks the whip, or clicks her tongue for a foal */
  crack() { const o = this.on; if (!o || o.cr < .62) return; o.cr = 0; o.heard = 0; }
  heard(o) {
    const s = this.s, c = s.c, H = o.H, L = H.motion.life, W = who(H), me = c.me(), front = abs(this.bear(H, me)) < 1.0; if (o.voice) { c.sound.burst(1900, .03, .20, 'bandpass', 5, 900); setTimeout(() => c.sound.burst(2100, .03, .20, 'bandpass', 5, 1000), 150); } else { c.sound.burst(3400, .045, .55, 'highpass', .5, 1800); c.sound.burst(1300, .10, .30, 'bandpass', .8, 420); setTimeout(() => c.sound.burst(2400, .10, .07, 'bandpass', .6, 900), 190); c.input.rumble(.5, 60); const t = this.whip.p.at(-1); for (let i = 0; i < 5; i++) c.fx.emit(t.x, t.y, t.z, rr(-.8, .8), rr(-.3, .8), rr(-.8, .8), .05, .5, [.86, .82, .72], .35, .5, .6); }
    if (o.m !== 'work') return; const quick = o.t - o.last < 2.2; o.last = o.t; if (front && !(o.turn > 0)) { this.around(o); o.fear = min(1, o.fear + .2); return; }
    if (o.q >= SIGN[3]) { o.q = .62; o.seen = 2; o.fear += .4; this.say(o, `${W[0]} was asking to come in. That was a no`); return; } if ((o.g === 3 || quick) && !o.voice) { o.fear = min(1.2, o.fear + .55); o.q = max(0, o.q - .07); o.e = 1; if (o.fear > .5) { this.say(o, `Too loud. ${W[0]} runs from me now`); c.sound.snort(); L.alertW = 1; } return; }
    const was = o.g; o.e = min(o.voice ? .72 : 1, max(o.e, .16) + .40); if (was < 2 && Math.random() < (H.wild ? .6 : level(H) < 2 ? .35 : .15)) o.kick = .5;
  }
  /** the other way round */
  around(o) { if (!o || o.m !== 'work' || o.turn > 0) return; o.turn = 4; o.mid = 0; o.d = -o.d; o.ah = 0; if (o.q > .22 || o.t > 9) { if (!o.half && o.q > .16) o.half = 1; } o.e = max(o.e, .40); this.say(o, `Round ${who(o.H)[1]} goes`); this.s.c.sound.burst(300, .2, .12, 'lowpass', .8, 120); }
  /** where she stands, seen from the horse: 0 in front of its nose, 1.57 at its ribs, 3.1 behind */
  bear(H, me) { return wrap(atan2(me.x - H.pos.x, me.z - H.pos.z) - H.yaw); }
  /** the whip goes down, she turns away and stands still. Now it is up to the horse */
  quiet() { const o = this.on; if (!o || o.m !== 'work') return; const s = this.s, R = s.c.rider, H = o.H; o.m = 'quiet'; o.u = 0; o.p = 0; o.mv = 0; o.strike = 0; o.back = atan2(R.pos.x - H.pos.x, R.pos.z - H.pos.z); o.ok = o.q >= SIGN[3] - .02 ? 2 : o.q >= SIGN[1] ? 1 : 0; s.c.sound.rustle(); this.say(o, 'Whip down. I turn my back, and breathe'); }
  resume(e, line) { const o = this.on, a = atan2(o.H.pos.x - o.b.x, o.H.pos.z - o.b.z), L = o.H.motion.life; L.at = null; L.lowW = 0; o.m = 'work'; o.d = cos(o.H.yaw - a - PI / 2) >= 0 ? 1 : -1; o.e = e; o.turn = 0; o.ah = 0; if (line) this.say(o, line); }
  // ---- the horse ----
  /** how fast and which way, for a horse in here */
  drive(H, dt) { const A = H.act, o = this.on; if (A.p === 'out') return this.out(H, A, dt); if (!o || o.H !== H) { this.s.nature.end(H); return [0, null]; } A.t = 0; return (o.m === 'work' ? this.work(H, o, dt) : o.m === 'quiet' ? this.wait(H, o, dt) : this.meet(H, o, dt)) || [0, null]; }
  work(H, o, dt) {
    const c = this.s.c, me = c.me(), b = o.b, L = H.motion.life, dx = H.pos.x - b.x, dz = H.pos.z - b.z, r = hyp(dx, dz), th = atan2(dx, dz), br = this.bear(H, me), D = hyp(me.x - H.pos.x, me.z - H.pos.z), W = who(H), S = .55 + .45 * H.size;
    if (o.kick > 0) { if (o.kick === .5) { H.air = true; H.vy = 2.1; H.buckS = o.d; c.sound.snort(); } o.kick -= dt; H.buck = o.kick > 0 ? sin(min(1, o.kick / .5) * PI) * .8 : 0; }
    o.fear = max(0, o.fear - dt * .26); L.alertW = o.fear > .5 ? 1 : 0; L.hark = o.q > SIGN[0] && o.fear < .4 ? br > 0 ? 0 : 1 : -1; L.lickW = o.q > SIGN[1] && o.fear < .3 && (o.t % 5) < 2.6 ? 1 : 0; L.longW = o.fear < .3 ? ss(o.q, SIGN[2] - .06, SIGN[2] + .10) : 0; L.at = null;
    if (o.turn > 0) { o.turn -= dt; H.pivot = 1; const go = th + o.d * PI / 2; if (!o.mid && abs(wrap(th + PI - H.yaw)) < .5) o.mid = 1; if (o.mid && abs(wrap(go - H.yaw)) < .45 || o.turn <= 0) { o.turn = 0; H.pivot = 0; } return [1.0, o.mid ? go : th + PI]; } H.pivot = 0;
    // her place decides, and the way she steps: behind the shoulder she sends it on, in front of it she stops it
    const lean = o.lean || 0, front = abs(br) < 1.05 && D < 9 || lean > .5; if (front) { o.e = max(0, o.e - dt * (.22 + .5 * (1 - ss(D, 3, 8)))); o.ah = (o.ah || 0) + dt * (lean > .5 ? .85 : 1.6 - ss(D, 3, 7)); if (o.ah > .95 && (abs(br) < .85 || lean > .5)) { this.around(o); return [.8, null]; } } else { o.ah = max(0, (o.ah || 0) - dt * 2); o.e = max(0, o.e - dt * (abs(br) > 1.8 ? .016 : .040) * (o.voice ? .8 : 1)); if (D < 4.4 && abs(br) > 1.2 || lean < -.5) o.e = min(.70, o.e + dt * .14); }
    { const u = [.09, .34, .74], d = [.03, .25, .62]; while (o.g < 3 && o.e > u[o.g]) o.g++; while (o.g > 0 && o.e < d[o.g - 1]) o.g--; if (o.voice) o.g = min(2, o.g); } let sp = PACE[o.g] * S; if (o.fear > .5) sp = 7.0 * S;
    // the signs come with time on the rail, not with noise, and they want both sides
    const was = o.q; if (o.g && !front && o.fear < .25) { o.q += dt * (o.g === 1 ? .5 : 1) / o.T; if (!o.half) o.q = min(o.q, .5); o.q = min(1, o.q); } SIGN.forEach((k, i) => { if (was < k && o.q >= k && o.seen <= i) { o.seen = i + 1; this.sign(o, i); } });
    if (o.t > 2 && !(o.fear > .5)) { if (!o.half && o.q >= .5) this.say(o, 'Now the other way round'); else if (o.g === 0) this.say(o, o.q >= SIGN[3] ? `${W[0]} is asking. Let ${W[3]} be` : 'It stands. Send it on'.replace('It', W[0])); else if (o.q >= SIGN[3]) this.say(o, `${W[0]} is asking. Let ${W[3]} be`); else if (front) this.say(o, `In front of ${W[2]} shoulder ${W[1]} slows`); else if (o.g === 1 && o.t - o.last > 5) this.say(o, 'A little more. A trot is right'); else if (o.t - (o.told || 0) > 5) this.say(o, 'That’s it. Keep going round'); }
    const rT = TRACK - 1.7 * ss(o.q, .86, 1) - (1 - H.size) * .5, v0 = max(sp, .8), k = clamp((r - rT) * .34, -.8, .8), a = th + o.d * (PI / 2 + k + min(.42, v0 / max(3, r) / 3.2)); return [o.g ? sp : 0, o.g ? a : null];
  }
  sign(o, i) { const s = this.s, c = s.c, W = who(o.H); c.sound.tone([523, 587, 659, 784][i], [523, 587, 659, 784][i], .5, .045, 'triangle'); o.told = o.t; this.say(o, [`An ear on me. ${W[0]} is listening`, `${W[0]} licks ${W[2]} lips. ${W[0]} is thinking`, `The head comes down. ${W[0]} lets go`, `Smaller circles. ${W[0]} is asking. Let ${W[3]} be`][i]); if (i === 3) c.sound.nicker?.(.5); }
  wait(H, o, dt) {
    const s = this.s, c = s.c, me = c.me(), R = c.rider, L = H.motion.life, W = who(H), th = atan2(H.pos.x - o.b.x, H.pos.z - o.b.z); o.u += dt; L.hark = -1; L.lickW = o.ok > 1 && (o.t % 4) < 2 ? 1 : 0; L.longW = 0; H.pivot = 0; if (R.speed > .5 && o.p > 0 && o.p < 3) o.mv += dt; else o.mv = max(0, o.mv - dt);
    if (o.p === 0) { L.at = o.ok ? { x: me.x, z: me.z } : null; if (o.u > 1.6) { o.p = o.ok > 1 ? 1 : o.ok ? 5 : 7; o.u = 0; } return H.speed > .3 || !o.ok ? [0, null] : s.nature.face(H, me.x, me.z); }
    if (o.p === 1) { // it comes in, stops once to blow at the sand, and comes on
      L.at = { x: me.x, z: me.z }; if (o.mv > .4) { o.mv = 0; o.p = 2; o.u = 0; o.strike++; c.sound.snort(); this.say(o, `I moved, and ${W[1]} stopped. Stand still`); return [0, null]; } const d = hyp(H.pos.x - me.x, H.pos.z - me.z); if (!o.blow && d < 4.4) { o.blow = 1.7; c.sound.snort(); this.say(o, 'Hooves behind me. I don’t look'); } if (o.blow > 0) { o.blow = max(.001, o.blow - dt); L.lowW = o.blow > .3 ? .7 : 0; if (o.blow > .01) return [0, null]; }
      const q = s.nature.behind(H, 1.50, .20); if (q) return [min(q[0], 1.15), q[1]]; o.p = 3; o.u = 0; H.motion.do('nudge'); return [0, null]; }
    if (o.p === 2) { L.at = { x: me.x, z: me.z }; if (o.strike > 2) { o.q = .70; o.seen = 3; this.resume(.3, 'Out again. That one was me'); return [1.5, th]; } if (o.u > 1.5 && R.speed < .3) { o.p = 1; o.u = 0; this.say(o, 'Here it comes again'.replace('it', W[1])); } return [0, null]; }
    if (o.p === 3) { L.at = null; L.lowW = 0; if (!o.nb && o.u > .52) { o.nb = 1; R.lkV = (R.lkV || 0) + 1.6; c.sound.nicker?.(.9); c.input.rumble(.4, 110); this.say(o, 'A nose on my shoulder'); } if (o.u > 1.7) this.joined(H, o); return [0, null]; }
    if (o.p === 5) { L.at = { x: me.x, z: me.z }; if (o.u < 2.2) { this.say(o, `${W[0]} thinks about it`); return [o.u < 1.7 && hyp(me.x - H.pos.x, me.z - H.pos.z) > 2.6 ? .95 : 0, atan2(me.x - H.pos.x, me.z - H.pos.z)]; } if (!o.sh) { o.sh = 1; H.motion.do('shake'); } if (o.u < 4) return [0, null]; o.sh = 0; this.resume(.24, `Not yet. ${W[0]} wanted to. A bit longer on the rail`); return null; }
    if (o.u > 3.4) this.resume(.12, `${W[0]} looks over the rail. Too early`); return [0, o.u > .8 ? th : null];
  }
  /** the moment the whole pen was built for */
  joined(H, o) {
    const s = this.s, c = s.c, wild = H.wild, first = !(H.ls?.j > 0), W = who(H); this.stop(); H.ls = { ...H.ls, j: (H.ls?.j || 0) + 1 }; H.happy = max(H.happy || 0, 150); s.hearts(H); c.sound.chime(); setTimeout(() => c.sound.chime(.25), 380); c.sound.swell?.(1); setTimeout(() => c.sound.swell?.(0), 7000); s.deeds.hit?.('join'); s.flag('join'); s.dirty = true; H.arrived = 4; const T = f => c.playing() && H.tame && !H.ridden && !H.lead && f();
    const heel = () => T(() => { if (!H.act) s.nature.give(H, { k: 'heel', T: 150 }); });
    if (wild) { H.calmed = 60; setTimeout(() => { if (!H.wild) return; c.won(H); H.bond = max(H.bond || 0, 22); s.nameHorse(H, 'No rope. It chose me', () => { s.log('join', H.name); s.hbook.write(H, 'Came to me by HIMSELF_ in the round pen. No rope, no bucking.'.replace('HIMSELF_', who(H)[1] === 'he' ? 'himself' : 'herself'), 1); c.toast(`${H.name} walks behind me. There is nothing between us but air.`, 4600); setTimeout(heel, 300); }); }, 1500); }
    else { if (o.voice) this.learned(H, 3); s.log('join', H.name); s.bond.add(H, first ? 14 : 5, 'ring', 500); setTimeout(() => T(() => { if (!s.petting && hyp(H.pos.x - c.me().x, H.pos.z - c.me().z) < 3) s.pet(H); }), 700); setTimeout(() => T(() => { heel(); if (!o.voice) c.toast(first ? `No rope. ${W[0]} could stand anywhere, and ${W[1]} stands here.` : `${H.name}, right behind me again.`, 4000); }), 3100); }
    s.save();
  }
  // ---- foals ----
  learned(H, n) { const s = this.s, c = s.c; H.ls = { ...H.ls, f: n, d: s.diary.page.n }; s.bond.add(H, 10, 'lesson' + n); s.hearts(H); s.log('lesson', H.name); s.hbook.write(H, ['Met my hat, my sleeve and my ear.', 'Once round the pen with me on a loose rope.', 'Went round by my voice alone. School is over.'][n - 1]); if (n === 3) s.deeds.hit?.('school'); c.toast([`${H.name} smelled my hat, my ear and my sleeve. We have met.`, `Once round without pulling. ${H.name} thinks it was ${H.sex === 'f' ? 'her' : 'his'} idea.`, `${H.name} goes by my voice alone. The rest is growing.`][n - 1], 4400); s.dirty = true; s.save(); }
  /** the first day: she sits in the sand and looks elsewhere, and curiosity does the rest */
  meet(H, o, dt) {
    const s = this.s, c = s.c, me = c.me(), L = H.motion.life, d = hyp(H.pos.x - me.x, H.pos.z - me.z), STOP = [4.6, 2.9, 1.9, 1.02 + .5 * H.size]; o.u += dt; L.at = { x: me.x, z: me.z }; const mag = hyp(c.input.x, c.input.y); if (mag > .35 && o.t > 1.5 && o.p !== 9) { o.p = 9; o.u = 0; o.ha = atan2(H.pos.x - me.x, H.pos.z - me.z); o.i = max(0, (o.i || 0) - 1); this.say(o, 'I moved. Off it goes'.replace('it', who(H)[1])); H.air = true; H.vy = 1.9; }
    if (o.p === 9) { if (o.u > 1.1) { o.p = 0; o.u = 0; } const r = hyp(H.pos.x - o.b.x, H.pos.z - o.b.z); return [r > 6.6 ? 1 : 4, r > 6.6 ? atan2(o.b.x - H.pos.x, o.b.z - H.pos.z) + 1.2 : o.ha]; }
    if (o.p === 0) { L.lowW = 0; if (o.u < 1.4) return s.nature.face(H, me.x, me.z); const q = s.nature.go(H, me.x, me.z, STOP[o.i || 0], (o.i || 0) > 2 ? .8 : 1.5); if (q) return o.u % 2.4 < .5 && (o.i || 0) < 3 ? [0, null] : q; o.p = 1; o.u = 0; H.motion.do(['nod', 'paw', 'shake', 'nudge'][o.i || 0], o.i === 1 ? { len: 1.6 } : {}); this.say(o, ['A few steps, and a good look', 'It stretches its neck as far as it goes', 'Whiskers', 'Breath on my cheek'][o.i || 0].replace(/It stretches its/, `${who(H)[0]} stretches ${who(H)[2]}`)); return [0, null]; }
    L.lowW = o.i ? .95 : .4; if (o.u < [1.8, 2.0, 1.6, 2.6][o.i || 0]) return [0, null]; if ((o.i || 0) === 3) { this.stop(); this.learned(H, 1); H.arrived = 6; setTimeout(() => { if (H.tame && !H.act && !H.lead) s.nature.give(H, { k: 'heel', T: 120 }); }, 900); return [0, null]; }
    if (o.i === 1 && !o.hop) { o.hop = 1; o.p = 9; o.u = .3; o.ha = atan2(H.pos.x - me.x, H.pos.z - me.z) + .4; H.air = true; H.vy = 2; H.buckS = 1; c.sound.whinny(.25); this.say(o, 'Too brave. Back again'); return [3, o.ha]; } o.i = (o.i || 0) + 1; o.p = 0; o.u = .6; return [0, null];
  }
  /** the second day: once round on a loose rope. It stops when it is not sure, and pulling only makes it surer */
  rope(o, dt) {
    const s = this.s, c = s.c, H = o.H, l = H.lead, R = c.rider, W = who(H); if (!l || l.tie) return this.stop('Another time, then.'); const a = atan2(H.pos.x - o.b.x, H.pos.z - o.b.z), r = hyp(H.pos.x - o.b.x, H.pos.z - o.b.z), da = wrap(a - (o.a ?? a)); o.a = a; if (r > 2 && H.speed > .3 && !H.balk) o.sum += abs(da); const gap = l.gap || 0; o.u += dt;
    if (!H.balk && o.p < 3 && o.sum > [1.4, 3.3, 5.0][o.p]) { o.p++; H.balk = 1; o.u = 0; o.calm = 0; c.sound.snort(); H.motion.do('no'); this.say(o, `${W[0]} plants all four feet. I stand still`); }
    if (H.balk) { H.motion.life.at = { x: R.pos.x, z: R.pos.z }; if (gap > 3.4 || gap > 2.1 && R.speed > .25) { o.calm = 0; if (o.u > 1) this.say(o, `The more I pull, the more ${W[1]} leans. Back a step`); } else if (R.speed < .25) o.calm += dt; if (o.calm > 1.5) { H.balk = 0; H.motion.life.at = null; H.motion.life.lickW = 1; setTimeout(() => { H.motion.life.lickW = 0; }, 1800); this.say(o, `Loose rope. And ${W[1]} comes`); o.told = o.t; } } else if (o.t - (o.told || 0) > 4) this.say(o, `Along the rail, ${Math.round(clamp(o.sum / 6.6, 0, 1) * 100)} of a hundred steps`);
    if (o.sum > 6.6) { this.stop(); this.learned(H, 2); }
  }
  /** she is in the saddle of a horse she has raised, for the first time */
  first(H) { if (!H.tame || !H.dam || H.ls?.r) return; const s = this.s, c = s.c, f = H.ls?.f || 0; H.ls = { ...H.ls, r: 1 }; s.dirty = true; s.log('firstride', H.name); s.hbook.write(H, 'Carried me for the first time.'); if (f >= 2) { s.bond.add(H, 24, 'firstride'); s.hearts(H); s.deeds.hit?.('firstride'); c.sound.chime(.12); setTimeout(() => c.toast(`The first time on ${H.name}. An ear comes back to ask, and I say: walk.`, 4800), 700); } else { s.bond.add(H, 6, 'firstride'); setTimeout(() => c.toast(`${H.name} has never carried anybody. We are both holding our breath.`, 4400), 700); } }
  // ---- a horse in the ring that was called: the gate lets it out ----
  free() { const s = this.s; if (this.on) return; for (const b of this.L) for (const H of this.herd) if (H.comeT > 0 && H.tame && !H.act && !H.lead && this.inside(b, H.pos, 0) && !this.inside(b, s.c.me(), 0)) { const g = this.gate(b); if (g) { H.act = { k: 'ring', p: 'out', b, t: 0, i: 0, thru: 1 }; } } }
  out(H, A, dt) { const b = A.b, g = this.gate(b), s = this.s; A.t += dt; if (!g || A.t > 24) { s.nature.end(H); return [0, null]; } b.hold = .8; const p = r => ({ x: b.x + sin(b.yaw) * r, z: b.z + cos(b.yaw) * r }), t = p(A.i ? RAD + 3 : RAD - 2.4), d = hyp(t.x - H.pos.x, t.z - H.pos.z); if (d < 1.1) { if (A.i) { b.hold = 0; const T = H.comeT; s.nature.end(H); H.comeT = max(T, 6); return [2, null]; } A.i = 1; } if (!g.open && d < 5) { g.open = g.auto = true; s.c.sound.creak(); } return [d > 5 ? 3.4 : 1.8, atan2(t.x - H.pos.x, t.z - H.pos.z)]; }
  // ---- every frame ----
  update(dt, t) {
    const s = this.s, c = s.c, o = this.on; this.L.forEach((b, i) => { const q = uRing.value[i]; q?.set(b.x, b.z, RAD + .3, TRACK); if (b.pop) this.popping(b, dt); if (b.hold > 0) b.hold -= dt; }); for (let i = this.L.length; i < 2; i++) uRing.value[i].x = 9999; if (this.L.length) this.free(); if (!o) return;
    const H = o.H, me = c.me(); if (c.mode() !== 'walk' || s.rest || c.combo() || !this.inside(o.b, me, -.6) || !this.inside(o.b, H.pos, -1.4) || H.lead && o.m !== 'rope' || o.m !== 'rope' && H.act?.k !== 'ring' || !this.herd.includes(H)) return this.stop(); o.t += dt; if (H.wild) { H.calmed = 0; H.scare = 0; }
    if (o.cr < 9) { o.cr += dt; if (!o.heard && o.cr > (o.voice ? .12 : .30)) { o.heard = 1; if (!o.voice) { const d = this.v.set(H.pos.x - sin(H.yaw) * 1.6 - me.x, .2, H.pos.z - cos(H.yaw) * 1.6 - me.z).normalize(); this.whip.snap(d); } this.heard(o); } }
    if (this.on !== o) return; if (o.m === 'rope') this.rope(o, dt); this.chip();
  }
  /** her feet: she keeps her face to the horse, or her back */
  steer(R, dt, mag, dir) { const o = this.on; if (!o) return null; if (o.m === 'work') { R.yaw += clamp(wrap(atan2(o.H.pos.x - R.pos.x, o.H.pos.z - R.pos.z) - R.yaw) * 7, -5, 5) * dt; o.lean = mag > .3 ? cos(wrap(dir - o.H.yaw)) * min(1, mag * 1.2) : 0; if (o.turn > 0) o.lk = 1; if (o.lk) { if (abs(o.lean) < .3) o.lk = 0; o.lean = 0; } return mag > .08 ? dir : null; } if (o.m === 'quiet' && mag < .12) { if (o.p < 1) o.back = atan2(R.pos.x - o.H.pos.x, R.pos.z - o.H.pos.z); R.yaw += clamp(wrap(o.back - R.yaw) * 4, -3.4, 3.4) * dt; return null; } if (o.m === 'meet') { return null; } return undefined; }
  /** how fast she may go in here */
  get cap() { const m = this.on?.m; return m === 'work' ? 1.7 : m === 'quiet' ? 1.2 : m === 'meet' ? 0 : 1.9; }
  /** the camera: over her shoulder at the horse on the rail; and when she has turned her back, from the front, so that we see who comes */
  cam() { const o = this.on, R = this.s.c.rider, H = o?.H; if (!o) return null; const tall = innerHeight > innerWidth; if (o.m === 'work') return { y: atan2(H.pos.x - R.pos.x, H.pos.z - R.pos.z) - (tall ? .10 : .20) * 1, p: .15, d: 1.5, k: 2.6 }; if (o.m === 'quiet') return { y: R.yaw + PI + (tall ? .42 : .62), p: .10, d: tall ? 1.1 : .5, k: o.u < 2.5 && !o.p ? 1.5 : 2.2 }; if (o.m === 'meet') { const a = atan2(H.pos.x - R.pos.x, H.pos.z - R.pos.z); return { y: a + (tall ? .5 : .9), p: .12, d: .2, k: 1.4 }; } return null; }
  tap() { const o = this.on; if (!o) return false; if (o.m === 'work') this.quiet(); else this.stop(o.m === 'quiet' ? 'Enough for today.' : null); return true; }
  action() { const o = this.on; if (o.m === 'work') return { d: 0, label: o.voice ? 'Click my tongue' : 'Crack the whip', run: () => this.crack() }; if (o.m === 'quiet') return o.p === 3 ? null : { d: 0, label: 'Send it on', run: () => this.resume(.3, 'Out again') }; return { d: 0, label: o.m === 'meet' ? 'Get up again' : 'Enough for now', run: () => this.stop() }; }
  hud(icon) { const o = this.on, W = o.m === 'work', J = $('bJump'), M = $('bMount'); J.hidden = !W; if (W) icon(J, 'turn', 'Turn'); M.hidden = o.m === 'meet' || o.m === 'rope'; icon(M, W ? 'still' : 'hand', W ? 'Let it be' : 'Enough'); M.classList.toggle('glow', W && o.q >= SIGN[3]); }
  prompts(P, K) { const o = this.on; if (o.m === 'work') P.push(`${K('Space', 'A')}: other way`, `${K('G', 'B')}: let it be`); }
  ui() { const e = document.createElement('div'); e.id = 'signs'; e.hidden = true; e.innerHTML = `<span>${['ear', 'lick', 'low', 'near'].map(k => `<svg viewBox="0 0 24 24">${ART[k]}</svg>`).join('')}</span><small></small>`; $('hud').append(e); }
  chip() { const o = this.on, e = $('signs'); if (!o) return; const k = o.m === 'work' || o.m === 'quiet', g = `${o.m}|${o.seen}|${o.line}`; if (g === this.sg) return; this.sg = g; e.hidden = false; e.firstChild.hidden = !k; [...e.firstChild.children].forEach((q, i) => q.classList.toggle('on', i < o.seen)); e.lastChild.textContent = o.line || ''; }
  // ---- her arms ----
  pose(R, palm, frame) {
    const o = this.on, H = o.H, t = o.t; this.hand = o.d > 0 ? 0 : 1; const i = this.hand, g = i ? 1 : -1, j = 1 - i;
    if (o.m === 'meet') { const k = ss(o.t, 0, 1.1); R.crouch(.52 * k, .30 * k, .10 * k); R.torso.rotation.x += .20 * k; R.head.rotation.x += (o.i > 1 ? .16 : .34) * k; if (o.i > 2 && o.p === 1) R.head.rotation.y += .25 * k; R.root.updateMatrixWorld(true); for (const h of [0, 1]) { const e = h ? 1 : -1; R.hold(h, v(e * .13, .02, .26), palm(h, v(-e * .2, -1, .1), v(-e * .35, -.15, 1)), 'relax', v(e, -.4, -.4)); } R.smile = o.i > 2 ? 1.5 : 1.1; return; }
    if (o.m === 'rope') return; const down = o.m === 'quiet', c = o.cr, bk = ss(c, 0, .22) * (1 - ss(c, .24, .34)), fw = ss(c, .22, .34) * (1 - ss(c, .42, .74)), b = sin(t * 1.7) * .008;
    if (o.voice) { R.hold(i, v(g * (.42 + .06 * fw), .16 + b + .10 * fw, .22), palm(i, v(0, -1, .1), v(g * .75, .05, 1)), 'flat', v(g * .7, -.8, -.4)); R.hold(j, v(-g * .46, .22 + b, .20), palm(j, v(0, -.8, .4), v(-g * 1, .15, .7)), 'flat', v(-g * .7, -.8, -.4)); return; }
    if (down) { R.head.rotation.x += .26; R.torso.rotation.x += .03; R.hold(i, v(g * .245, -.155, .035), frame(v(g * .10, -.42, .90), v(0, -.90, -.42)), 'rod', v(g * .5, -.1, -1)); return; }
    // the hand with the whip points at its quarters, the other one opens the way in front of it
    const P = v(g * .27, .055 + b, .24).addScaledVector(v(g * .05, .36, -.22), bk).addScaledVector(v(g * .02, .14, .17), fw), D = v(g * .55, .34, 1).addScaledVector(v(g * -.10, 1.5, -1.9), bk).addScaledVector(v(g * -.05, -.10, .35), fw), Z = v(-g * .10, -.86, .46).addScaledVector(v(0, 1.3, .3), bk).addScaledVector(v(0, .1, .1), fw); R.torso.rotation.y += g * (.22 * bk - .16 * fw) * -1; R.torso.rotation.x += .07 * fw - .05 * bk; R.hold(i, P, frame(D, Z), 'rod', v(g * .8, -.5, -.6));
    const op = o.turn > 0 ? 1.15 : 1; R.hold(j, v(-g * .40 * op, .17 + b * .6, .26), palm(j, v(0, -.75, .55), v(-g * .9, .10, .8)), 'flat', v(-g * .75, -.75, -.35)); R.settle = c < .8 ? .10 : .24;
  }
  /** after the arms: the whip is where the hand is, or it stands in the sand in the middle and waits */
  place(R, dt, wind) {
    const W = this.whip, o = this.on, held = o && !o.voice && (o.m === 'work' || o.m === 'quiet'); let show = false; if (held) { R.wear(this.hand, W.G, .13); show = true; } else { const cam = this.s.c.camera.position, b = this.L.filter(b => !b.pop).sort((p, q) => hyp(p.x - cam.x, p.z - cam.z) - hyp(q.x - cam.x, q.z - cam.z))[0]; if (b && hyp(b.x - cam.x, b.z - cam.z) < 45) { show = true; const p = o?.b === b ? { x: b.x + sin(b.yaw + .2) * (RAD - .32), z: b.z + cos(b.yaw + .2) * (RAD - .32) } : b.put || b; W.G.position.set(p.x, height(p.x, p.z) - .12, p.z); W.G.rotation.set(.16, b.yaw + 1, .10); } if (b !== this.pb || !!o !== this.po) { this.pb = b; this.po = !!o; W.cold = 1; } }
    W.G.visible = W.lash.visible = show; if (held !== this.hd) { this.hd = held; W.cold = 1; } if (show) W.update(dt, wind);
  }
  data() { return this.L.map(b => [+b.x.toFixed(2), +b.z.toFixed(2), +b.yaw.toFixed(3), [...b.miss]]); }
  load(l) { for (const [x, z, yaw, miss] of l || []) if (isFinite(x + z + yaw)) this.add({ x, z, yaw }, miss || []); if (l?.length) { this.s.clearTrees(); this.s.ranch.survey(); } }
}
