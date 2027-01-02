// What horses, dogs and cats can be taught, how fast it sinks in, and what it looks like. Three lessons in a row and a head is full:
// then it wants a ride, a brush, a walk, or simply time. A cat learns too. Whether it feels like it is another matter.
import { smooth as ss } from './island.js';
const { sin, cos, min, max, abs, hypot, atan2, PI } = Math, R = Math.random, wrap = a => atan2(sin(a), cos(a)), P = d => `<path d="${d}"/>`, dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
/** lessons in a row; seconds until a full head is clear again, when nothing else happens; how many lessons a trick takes, by how hard it is */
export const ROW = 3, BREAK = 300, NEED = [0, 3, 4, 6, 8];
/** name, how hard (for a horse: how many hearts it takes), and a line for when it has got it */
/** fuller than this a horse does nothing for a bite */
export const SATED = .92;
export const TRICKS = {
  yes: ['Say yes', 1, 'agrees with everything I say now.'], no: ['Say no', 1, 'has opinions, and a way to say so.'], hand: ['Shake', 1, 'shakes hands like a banker.'], smile: ['Smile', 1, 'smiles. All the teeth.'], spin: ['Spin', 1, 'dances. I hum.'], back: ['Step back', 1, 'steps back. A gentleman, or a lady.'], count: ['Count', 1, 'can count. Not always the same as me.'],
  bow: ['Bow', 2, 'takes a bow. I curtsied back.'], lie: ['Lie down', 2, 'lies down beside me when I ask.'], rear: ['Rear up', 2, 'stands up on two legs, like on a coin.'], side: ['Side step', 2, 'goes sideways, like a crab with manners.'], march: ['High step', 2, 'marches. There should be a band.'], round: ['Circle me', 2, 'trots once round me, and nobody is holding a rope.'],
  sit: ['Sit', 3, 'sits. Like a dog. I had to sit down too.'], dance: ['Dance', 3, 'trots on the spot, for the fun of it.'], tall: ['Stand tall', 4, 'stands up and stays up, and looks at the view.'], dead: ['Play dead', 4, 'drops dead when I say so. Very sad. Very good.'], hug: ['Hug', 3, 'puts that whole heavy head on me, and stays.'],
};
/** the first two things any horse learns, and no hearts are needed for them. They are asked for, not shown off */
export const FIRST = { wait: ['Wait', 1, 'stays where I leave it. For a minute or two. It’s a start.'], heel: ['Follow', 1, 'walks with me now, and nobody holds a rope.'] };
/** what a dog has to be told before it does as it is asked. Those that have been with her for long know it */
export const ORDERS = { guard: ['Stay and guard', 1, 'stays, and looks after everything in sight.'], heel: ['Follow', 1, 'comes along now, however far.'] };
export const DOG = {
  sit: ['Sit', 1, 'sits. On purpose, this time.'], paw: ['Shake', 1, 'shakes hands. Firmly.'], down: ['Lie down', 1, 'lies down when I ask. Mostly.'], speak: ['Speak', 1, 'has a lot to say, and says it.'], spin: ['Spin', 1, 'turns round once and waits for the applause.'],
  roll: ['Roll over', 2, 'rolls right over. Half the grass comes along.'], beg: ['Sit up', 2, 'sits up like a small gentleman.'], dead: ['Play dead', 3, 'drops dead, with one eye open.'], dance: ['Two legs', 3, 'dances on two legs. I lead.'],
};
export const CAT = { sit: ['Sit', 1, 'sat down when I asked. Or just then.'], five: ['High five', 2, 'gave me five. Claws in.'], spin: ['Spin', 1, 'turns round once, for fish.'], flop: ['Flop', 1, 'falls over when I ask. Gracefully.'], up: ['Stand up', 2, 'stands up like a post, to see what I have.'] };
export const ARROW = {
  yes: P('M12 3.500v17M7.500 8 12 3.500 16.500 8M7.500 16l4.500 4.500 4.500-4.500'), no: P('M3.500 12h17M8 7.500 3.500 12 8 16.500M16 7.500l4.500 4.500-4.500 4.500'), hand: P('M4 13l4-4 4 2.500 4-2.500 4 4M8 9 6 7M16 9l2-2M9 16l3 2.500 3-2.500M7 14l3 3M17 14l-3 3'), smile: dot(12, 12, 8.5) + P('M7.500 13c1 4 8 4 9 0zM9 9.500h.01M15 9.500h.01'), spin: P('M19.500 12a7.500 7.500 0 1 1-2.400-5.500M17.500 2.500v4.300h-4.300'), bow: P('M4 6h9l5 7M13 6c3 0 5 2 5 4M18 13l2 4M5 6v13M9 6.500V19M15 12l-3 3 3 3'), lie: P('M3 18h18M5 18c0-4 3-6 7-6h3l3-4 2 2-1 4c0 2-1 4-3 4M6 6h4l-4 4h4'), rear: P('M7 20l1-7 6-6 4-2-1 4-2 3M9 13l5-1M8 13l-3 2M14 7l3 .5M12 20l-2-6M19 20V11M16.500 13.500 19 11l2.500 2.500'), hug: P('M12 20S4 15 4 9.500A4 4 0 0 1 12 8a4 4 0 0 1 8 1.500C20 15 12 20 12 20zM8.500 12.500c1.500 2 5.500 2 7 0'),
  back: P('M20 6v12M16 12H4M9 7l-5 5 5 5'), count: P('M5 5v14M9.500 5v14M14 5v14M18.500 5v14M3 16 20.500 8'), side: P('M9 4l5 15M15 4l-5 15M5.500 9 3 11.500 5.500 14M18.500 9l2.500 2.500-2.500 2.500'), march: P('M4 20V9.500h8L16 5l3.500 1M12 9.500 13 14l5.500-1.500V17M8.500 9.500V20M2.500 20h19'), round: dot(12, 12, 1.7) + P('M20 12a8 8 0 1 1-2.600-5.900M17.700 2v4.400h-4.400'), sit: P('M4 20h16M8.500 20C6 17 7.500 12.500 11 11l1.500-5.500 3 1L18 9l-2.500 1.500V20M8.500 20c-2.500 0-4-1.500-4-3.500'), dance: dot(7, 18, 2.2) + dot(16.5, 16, 2.2) + P('M9.200 18V6.500l9.500-2.300V16M9.200 10l9.500-2.300'), tall: P('M6 21h9M9 21l.5-7L13 8l5-3.500-.5 4.500-3 2.500M9.500 14l-4-1M13 10.500l4.500 3M20.500 21V15M18.500 17l2-2 2 2'), dead: P('M3 18h18M4.500 15.500c3-3.500 8-3.500 11 0l4-1M8 12.500 7 8M12 12.500 13 8M17 6l3 3M20 6l-3 3'),
  paw: P('M12 12.500c-2.800 0-5 2.500-5 4.500 0 3 3 2.500 5 2.500s5 .5 5-2.500c0-2-2.200-4.500-5-4.500z') + dot(5.8, 11, 1.6) + dot(9.7, 7.3, 1.7) + dot(14.3, 7.3, 1.7) + dot(18.2, 11, 1.6), down: P('M3 18.500h18M4.500 18.500c0-4 2.500-6 6.500-6h4l2-4 3.500 2-1 3c0 3-.5 5-2.500 5'), speak: P('M4 5h16v10.500h-8.500L7 19.500v-4H4zM8 9h8M8 12h5'), roll: P('M3.500 20h17M12 16a5 5 0 1 1 5-5M19.800 8.500 17 11.300 14.200 8.500'), beg: P('M7 20.500h9M9.500 20.500C8 16 8.500 12 10.500 9.500l.5-5 3 1.500 2 2.500-2.500 1c.5 4 .5 7.500 1.500 11M12.500 13l4-1.500M12.500 15.500l4-1.500'),
};
ARROW.cap = P('M3 13.500 8 11.500M3 16.500l5.500-2.500M8 11.500c2-2 6-2.500 8.500-1.500L19 5l2 2.500-1.500 4c-.5 2-2 3-4 3H9M16 14.500l1.500 2.500-2.500 1.500M4 21h16');
ARROW.five = ARROW.paw; ARROW.flop = ARROW.roll; ARROW.up = ARROW.beg;
const WORD = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'], TREAT = ['apple', 'berry', 'blueberry', 'carrot', 'corn', 'banana', 'coconut', 'cooked', 'meat', 'fish', 'crab'];
/** has it got this one? lessons are stored in thirds, so that whatever an old save knows stays known */
export const sure = (X, id) => (X?.tl?.[id] || 0) > 2.99;
export const obeys = (D, k) => !D.green || sure(D, k);
export class Tricks {
  constructor(s) { this.s = s; this.live = new Set(); this.t = 0; this.quiet = 0; }
  get c() { return this.s.c; }
  list(X) { return X.B ? this.s.cats.L.includes(X) ? CAT : DOG : TRICKS; }
  // ---- learning ----
  full(X) { return X.ln?.b > 0; }
  /** ●●○○ */
  dots(X, id, T) { const n = NEED[T[1]], k = Math.round((X.tl?.[id] || 0) / 3 * n); return '●'.repeat(k) + '○'.repeat(max(0, n - k)); }
  /** one bite, one lesson. True: that was the last one it needed */
  lesson(X, id, T) {
    const c = this.c, L = X.tl ??= {}, l = X.ln ??= { n: 0, b: 0, t: 0 }, now = c.time(); if (now - l.t > 150) l.n = 0; l.t = now; l.n++; L[id] = min(3, (L[id] || 0) + 3 / NEED[T[1]]); if (L[id] > 2.99) L[id] = 3; if (l.n >= ROW) { l.n = 0; l.b = BREAK; if ((this.s.flags.headfull || 0) < 2) setTimeout(() => { if (!c.playing()) return; this.s.flags.headfull = (this.s.flags.headfull || 0) + 1; this.note(`That’s enough at once. ${X.name}’s head is full.`, 3400); }, L[id] === 3 ? 7200 : 3400); }
    this.s.dirty = true; return L[id] === 3;
  }
  /** something else happened, and that clears a head */
  ease(X, sec) { if (this.full(X)) X.ln.b = max(.5, X.ln.b - sec); }
  /** after a night everybody starts afresh */
  morning() { for (const X of this.all()) if (X.ln) X.ln.b = X.ln.n = 0; }
  all() { return [...this.c.herd(), ...this.s.dogs.mine, ...this.s.cats.mine]; }
  say(X) { return X.ln.b > 200 ? `${X.name}’s head is full. ${X.B ? 'A walk' : 'A ride, or a good brush,'} would help.` : X.ln.b > 60 ? `${X.name} is still thinking about the last one.` : `${X.name} is nearly ready again.`; }
  note(m, ms) { this.s.care.P || this.s.care.H ? this.c.note(m, ms) : this.c.toast(m, ms); }
  /** it is told what to do, or shown how. For a horse */
  horse(H, id) {
    const s = this.s, c = this.c, T = TRICKS[id] || FIRST[id]; s.touchHorse?.(H); if (H.act?.k === 'trick' || H.rearT >= 0) return; if (H.jel > .5) return c.note(`${H.name} pretends not to hear me.`, 2400); const known = sure(H, id); let got = false;
    if (!known) { if (this.full(H)) return c.note(this.say(H), 2800); if (H.fed > SATED) return c.note(`${H.name} has just eaten. No hunger, no lesson.`, 2800); const f = s.care.bait(H); if (!f) return c.note(`Not without something to eat, says ${H.name}.`, 2600); s.items[f]--; H.fed = min(1, H.fed + .02); c.sound.munch(); const first = !H.tl?.[id]; got = this.lesson(H, id, T); if (first && R() < .55) { H.motion.do(['no', 'yawn', 'shake'][(R() * 3) | 0]); return c.note([`Close. That was something else, ${H.name}.`, `${H.name} ate it and thought about it.`, 'Very nice. Not what I asked for.'][(R() * 3) | 0], 2600); } }
    if (FIRST[id]) { if (H.act) s.nature.end(H); s.nature.give(H, id === 'wait' ? { k: 'stay', T: got ? 20 : 3 + 4 * H.tl[id], still: 1 } : { k: 'heel', T: got ? 60 : 6 + 5 * H.tl[id] }); } else s.nature.give(H, { k: 'trick', n: id, T: 30 }); if (!got) return s.nature.kind(H, .2);
    if (id === 'wait') H.wp = 0; setTimeout(() => { s.hearts(H); c.sound.tada(false); c.note(`${H.name} ${T[2]}`, 3600); s.bond.add(H, 4, 'trick'); s.hbook.write(H, `Learned something: ${T[0].toLowerCase()}.`); s.log('trick', H.name); s.deeds.hit('trick'); if (Object.keys(TRICKS).filter(k => sure(H, k)).length > 5) s.deeds.hit('circus'); if (s.care.H) s.care.draw(); if (!s.flags.called && !this.told) { this.told = 1; setTimeout(() => c.note(c.K('Hold H to ask for it from anywhere.', 'Hold D-pad up to ask for it from anywhere.', 'The Tricks button asks for it from anywhere.'), 5200), 3900); } }, 1700);
  }
  /** what a dog or a cat works for: whatever there is most of */
  bite(X) { const s = this.s, L = this.list(X) === CAT ? ['fish', 'meat', 'cooked', 'crab'] : TREAT; return L.filter(k => s.items[k] > 0).sort((a, b) => s.items[b] - s.items[a])[0]; }
  /** the same for a dog or a cat */
  pal(D, id) {
    if (D.ride) return D.ride.of.down(D.ride);
    const s = this.s, c = this.c, L = this.list(D), T = L[id] || L === DOG && ORDERS[id], cat = L === CAT, G = cat ? s.cats : s.dogs; if (!T || D.trick || D.st === 'held' || D.st === 'fight') return; if (D.sulk > 0) return c.note(`${D.name} isn’t listening. Not to me.`, 2400); const known = sure(D, id); let got = false;
    if (!known) { if (this.full(D)) return c.note(this.say(D), 2800); const f = this.bite(D); if (!f) return c.note(cat ? 'Not without fish, or meat.' : `${D.name} looks at my empty hands.`, 2600); s.items[f]--; D.fed = min(1, D.fed + .12); c.sound.munch(); const first = !D.tl?.[id]; got = this.lesson(D, id, T); if (first && R() < (cat ? .7 : .4)) { if (cat) { D.slow = 0; D.lashW = 1; } else { D.tilt_ = 1.6; G.woof(D, 1); } return c.note(cat ? [`${D.name} ate the fish. That was all that happened.`, `${D.name} looked at my finger.`][(R() * 2) | 0] : [`${D.name} did everything else first.`, `Nearly. That was the other one, ${D.name}.`][(R() * 2) | 0], 2600); } }
    else if (cat && R() < [.30, .22, .5, .12][D.g.k | 0]) { D.slow = 0; D.at = null; D.idle = 1.4; return c.note([`${D.name} heard me. That’s all I’ll get.`, 'Not now, apparently.', `${D.name} has decided to look at the sea.`][(R() * 3) | 0], 2400); }
    if (ORDERS[id]) { this.ask(D, 'sit'); if (got && s.care.P) s.care.draw(); } else this.ask(D, id); if (!got) return; setTimeout(() => { G.hearts(D, 8); c.sound.tada(false); this.note(`${D.name} ${T[2]}`, 3600); D.happy = max(D.happy || 0, 90); D.love++; s.log('trick', D.name); s.deeds.hit('paw'); if (s.care.P) s.care.draw(); s.save(); }, 2200);
  }
  ask(D, id) { const s = this.s; if (s.knack.end && D.job) s.knack.end(D); D.trick = { n: id, t: 0, p: 0, w: 0 }; D.st = 'trick'; D.do = {}; D.goal = null; D.nap = 0; D.hunt = null; D.spot = null; D.at = null; }
  // ---- horses ----
  /** things she has taught it. A: { k: 'trick', n: which }. Returns how fast, which way, and what else */
  act(H, A, dt, me, N) {
    const c = this.c, L = H.motion.life, n = A.n, dm = hypot(H.pos.x - me.x, H.pos.z - me.z);
    if (!A.p && dm > (n === 'round' ? 6 : 3.4)) { /* asked from afar: first it turns so that she can see. For a hug, or to go round her, it comes over */ if (n === 'hug' || n === 'round') { const q = N.go(H, me.x, me.z, n === 'hug' ? 2.4 : 5, 4); if (q && A.t < 40) return q; } else { A.f = (A.f || 0) + dt; const w = N.face(H, me.x, me.z); if (w[1] !== null && A.f < 3 || A.f < .7) return w; } }
    if (!A.p) {
      A.t = 0; A.p = 1; A.u = 0; A.sum = 0; A.y = H.yaw; this.live.add(H); const D = { yes: 'nod', no: 'no', hand: 'hand', smile: 'smile' }[n]; if (D) H.motion.do(D); if (n === 'rear' || n === 'tall') { H.rear(); if (n === 'tall') H.hold = 2 * PI / 2.2; c.sound.whinny(.8); } if (n === 'lie' || n === 'dead') H.motion.do('lie'); if (n === 'dead') { L.actT = 20; if (dm < 12) this.note('Bang.', 1100); }
      if (n === 'count') { A.n0 = 2 + (R() * 4 | 0); H.motion.do('paw', { len: A.n0 / 1.05 + .2 }); }
      A.T = { lie: 26, spin: 12, bow: 4.6, rear: 3.2, tall: 6.2, hug: 8, back: 3.6, side: 5.8, march: 8.6, round: 26, dance: 6.6, sit: 8.2, dead: 14, count: 8 }[n] || 3.2; c.sound.snort();
    }
    A.u += dt; const u = A.u, still = [0, null], done = () => { N.end(H); H.arrived = 4; return still; };
    if (n === 'spin') { A.sum += abs(wrap(H.yaw - A.y)); A.y = H.yaw; if (A.sum < 5.9) return [.22, H.yaw + 1.7]; A.e = (A.e || 0) + dt; return A.e > 1.4 ? done() : N.face(H, me.x, me.z); }
    if (n === 'back') return u > 3.4 ? done() : [0, null, u > .3 && u < 2.8 ? { bk: .78 } : undefined];
    if (n === 'side') return u > 5.6 ? done() : [0, null, u < 2.4 ? { sl: .66 } : u > 2.8 && u < 5.2 ? { sl: -.66 } : undefined];
    if (n === 'march') { H.hi = u < 7.4 ? 1 : 0; return u > 8.3 ? done() : u < 7.4 ? [1.0, H.yaw + .42] : still; }
    if (n === 'dance') { H.pf = u > .2 && u < 5.6 ? 1 : 0; H.hi = H.pf * .75; return u > 6.3 ? done() : [0, H.pf ? A.y + .16 * sin(u * 1.7) : null]; }
    if (n === 'sit') { const k = ss(0, 1.5, u) * (1 - ss(6.2, 7.8, u)); L.rise = k > .002 ? { f: 0, h: k } : null; return u > 7.9 ? done() : still; }
    if (n === 'dead') { const f = u > 2.4 && u < 9; L.flatW = f ? 1 : 0; L.nap = f ? 1 : 0; if (u > 7 && !A.h) { A.h = 1; c.sound.breath?.(.12, .5); } return u > 10.4 ? done() : still; }
    if (n === 'count') { const a = L.act; if (a?.k === 'paw' && u < 7.6) return still; if (A.e === undefined) { A.e = 0; const k = A.n0, ok = R() < .7, w = k + (R() < .5 ? 1 : -1); if (dm < 14) this.note(ok ? `${WORD[k]}. Correct.` : `${WORD[k]}. I had ${WORD[w].toLowerCase()}.`, 2400); } return (A.e += dt) > 1 ? done() : still; }
    if (n === 'round') { const s = A.s ??= wrap(H.yaw - atan2(me.x - H.pos.x, me.z - H.pos.z)) > 0 ? -1 : 1, a = atan2(H.pos.x - me.x, H.pos.z - me.z), Q = 4.3; if (A.a !== undefined) A.sum += wrap(a - A.a) * s; A.a = a; if (A.sum < 6.0) return [2.9, a + s * (PI / 2 - max(-.8, min(.9, (Q - dm) * .55)))]; A.e = (A.e || 0) + dt; if (A.e > 1.2 && !A.h) { A.h = 1; H.motion.do('nod'); } return A.e > 2.6 ? done() : N.face(H, me.x, me.z); }
    if (n === 'bow') { L.bowW = u < 3.2 ? 1 : 0; L.lowW = u < 3 ? .5 : 0; } if (n === 'hug') { const q = u < 5 && N.go(H, me.x, me.z, 1.12 * H.size, 1.1); if (q) return q; L.lowW = u < 6.5 ? 1 : 0; if (!A.h && u > 1.6) { A.h = 1; this.s.hearts(H); } }
    if (A.t > A.T) { L.bowW = 0; return done(); } return n === 'hug' ? N.face(H, me.x, me.z) : still;
  }
  /** everything a trick may have left switched on */
  calm(H) { const L = H.motion.life; H.hi = 0; H.pf = 0; H.hold = 0; L.rise = null; L.flatW = 0; L.bowW = 0; if (L.act?.k === 'paw') L.act.end = 1; this.live.delete(H); }
  /** what a horse can show with her in the saddle */
  static SADDLE = ['yes', 'no', 'smile', 'count', 'spin', 'back', 'side', 'march', 'dance', 'bow', 'rear', 'tall'];
  mounted(H, n) { this.s.touchHorse?.(H); this.up = { H, A: { k: 'trick', n, t: 0 }, N: { end: () => this.down(), face: () => [0, null], go: () => null } }; }
  down() { const u = this.up; if (!u) return; this.up = null; this.calm(u.H); }
  /** while it is at it, [how fast, which way, what else]; the reins end it */
  ride(dt, H, mag, input) { const u = this.up; if (!u) return null; if (u.H !== H || mag > .3 || input.jumpNow || this.s.c.combo()) { this.down(); return null; } if (H.speed > .5 && !u.A.p) return [0, null]; u.A.t += dt; return this.act(H, u.A, dt, H.pos, u.N) || [0, null]; }
  // ---- dogs and cats: once every frame while they are at it ----
  dog(D, dt, me, d) {
    const T = D.trick, G = this.s.dogs, n = T.n; D.at = { x: me.x, y: me.y + 1.3, z: me.z }; D.wagW = .9; D.tailW = .7; D.jawW = 0; if (this.come(D, T, dt, me, d, G, 1.9)) return; const u = T.t += dt, end = { sit: 4, paw: 4.2, down: 5, speak: 3.6, spin: 6, roll: 4.4, beg: 4.6, dead: 6.4, dance: 5.4 }[n]; D.do = {};
    if (n === 'sit') D.do = { sit: 1 }; if (n === 'paw') D.do = { sit: 1, beg: u > .6 && u < 3.7 ? 1 : 0 }; if (n === 'down') D.do = { lie: 1 }; if (n === 'speak') { D.do = { sit: 1 }; if (u > .8 && !T.h) { T.h = 1; G.woof(D, 3); } } if (n === 'beg') D.do = u < 4 ? { sit: 1, up: u > .5 ? 1 : 0 } : { sit: 1 };
    if (n === 'spin') { T.sum = (T.sum || 0) + abs(wrap(D.yaw - (T.y ?? D.yaw))); T.y = D.yaw; if (T.sum < 6) { D.dir = D.yaw + .85; D.want = .06; } else { T.e = (T.e || 0) + dt; G.face(D, me.x, me.z); if (T.e > 1.2) return this.stop(D); } }
    if (n === 'dance') { D.do = u < 4.6 ? { two: 1 } : {}; if (u > .8 && u < 4.4) D.dir = D.yaw + .24; } if (n === 'dead') { D.do = u < 5.4 ? { lie: 1, over: u > .7 ? .56 : 0 } : {}; D.tailW = 0; D.wagW = u > 3.6 && u < 4.3 ? 1 : 0; D.at = null; if (!T.h) { T.h = 1; if (d < 9) this.note('Bang.', 1100); } }
    if (n === 'roll') { const k = max(0, min(1, (u - .9) / 1.7)); D.do = u < 3 ? { lie: 1 } : {}; D.tum = k > 0 && k < 1 ? k : 0; D.at = null; if (k > 0 && k < 1) { const v = .34 * D.size / 1.7 * dt * (D.side || 1); D.pos.x -= cos(D.yaw) * v; D.pos.z += sin(D.yaw) * v; } if (u > 3 && !T.h) { T.h = 1; D.shake = 0; } }
    if (u > end) this.stop(D);
  }
  cat(D, dt, me, d) {
    const T = D.trick, G = this.s.cats, n = T.n; D.at = { x: me.x, y: me.y + 1.1, z: me.z }; D.tailW = .7; D.upW = .6; if (this.come(D, T, dt, me, d, G, 1.3)) return; const u = T.t += dt, end = { sit: 4, five: 4.2, spin: 6, flop: 5, up: 4.6 }[n]; D.do = {};
    if (n === 'sit') D.do = { sit: 1 }; if (n === 'five') D.do = { sit: 1, five: u > .7 && u < 3.4 ? 1 : 0 }; if (n === 'up') D.do = { sit: 1, two: u > .6 && u < 3.9 ? 1 : 0 }; if (n === 'flop') { D.do = u < 4.2 ? { over: 1 } : {}; D.at = null; D.purr = .5; }
    if (n === 'spin') { T.sum = (T.sum || 0) + abs(wrap(D.yaw - (T.y ?? D.yaw))); T.y = D.yaw; if (T.sum < 6) { D.dir = D.yaw + .8; D.want = .06; } else { T.e = (T.e || 0) + dt; G.face(D, me.x, me.z); if (T.e > 1) return this.stop(D); } } if (u > end) this.stop(D);
  }
  /** first it comes near and looks at her. True while it does */
  come(D, T, dt, me, d, G, r) { if (T.p) return false; T.w += dt; if (T.w > 14) { this.stop(D); return true; } if (d > r + .5 || D.on) { G.go(D, me.x, me.z, max(1.6, min(8, d)), r); return true; } G.face(D, me.x, me.z); if (D.dir !== null && T.w < 6 || (T.f = (T.f || 0) + dt) < .3) return true; T.p = 1; T.t = 0; return false; }
  stop(D) { D.trick = null; D.tum = 0; D.st = 'idle'; D.wt = 2.5; D.do = {}; D.happy = max(D.happy || 0, 25); }
  // ---- all day ----
  update(dt) {
    for (const H of this.live) if (H.act?.k !== 'trick') this.calm(H); if ((this.t -= dt) > 0) return; this.t = 1; this.quiet--; const s = this.s, c = this.c; if (!c.playing() || s.rest) return; const me = c.me(), walk = c.mode() === 'walk', free = walk && !s.panel && !s.open && !(s.busy > 0) && !c.combo?.();
    for (const X of this.all()) {
      const l = X.ln; if (l?.b > 0) { l.b -= X.B ? (X.v > .8 ? 3 : 1) : X.ridden ? (X.speed > 1.5 ? 3 : 1) : X.graze > .5 || X.fed > .5 && X.speed < .2 ? 1.4 : 1; if (l.b <= 0) { l.b = 0; if (free && this.quiet < 0 && X.pos.distanceTo(me) < 9 && Object.keys(this.list(X)).some(k => !sure(X, k))) { this.quiet = 420; c.toast(X.fed > SATED ? `${X.name} could learn something again. After the next hunger, with this belly.` : `${X.name} looks ready to learn something again.`, 2800); } } }
      if (X.B && free && !s.flags.paltrick && X.age > 1 && X.pos.distanceTo(me) < 2.6 && c.rider.speed < .4 && s.dogs.mine.includes(X) && !(X.sulk > 0) && this.bite(X)) { s.flag('paltrick'); c.toast(`${X.name} is watching my hands. I could teach that dog something.`, 4200); }
    }
  }
  data(X) { return X.ln?.b > 0 ? Math.round(X.ln.b) : 0; }
}
