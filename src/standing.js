// What the people with the black sail think of her: one number for all of them, kept over the raids. Everything they do or let her do hangs on its step.
// Read it with step and at(), move it with add(points, why). The talk is in parley.js, the trade in barter.js.
import { WEAPONS, isBow, isCrossbow } from './weapons.js';
import { Parley } from './parley.js';
import { Barter } from './barter.js';
const { min, max, abs, hypot, sign } = Math, $ = id => document.getElementById(id), clamp = (x, a, b) => max(a, min(b, x));
/** from where on, its number, and what she writes about it */
export const STEPS = [
  [-100, -3, 'They would sail a long way round to find me. I sleep lightly.'],
  [-60, -2, 'They draw as soon as they see me.'],
  [-10, -1, 'They have heard of me, and nothing nice.'],
  [0, 0, 'We don’t know each other. Hands on hilts, all round.'],
  [8, 1, 'They put up with me. I may walk past their fire.'],
  [20, 2, 'We are on good terms. They open the chest for me.'],
  [45, 3, 'Friends, more or less. They wave before they land.'],
  [75, 4, 'I’m one of theirs. Nobody asked me to swear anything.'],
];
/** the same, going down: the lower edge of each hostile step */
const LOW = [[-60, -3], [-30, -2], [-10, -1]], UP = STEPS.filter(q => q[1] > 0).reverse();
export const stepOf = v => LOW.find(q => v <= q[0])?.[1] ?? UP.find(q => v >= q[0])?.[1] ?? 0;
/** what is remembered of the last thing that moved it */
const WHY = {
  blow: 'I hit one of them.', down: 'I knocked one of them out.', dead: 'One of them didn’t get up again.', tied: 'I tied one of them up.', rope: 'I threw a rope round one of them.', loot: 'I went through their pockets.', chest: 'I emptied their chest, and they saw it.', dug: 'They watched me dig.', empty: 'They found a hole where their chest had been.', robbed: 'I robbed people who had shared their fire.', betrayed: 'I turned on friends.',
  drawn: 'I drew a blade in the middle of a sentence.', insult: 'I said one word too many.', warned: 'We talked, badly.', cold: 'We talked. It didn’t take.', ok: 'We talked, and nobody shouted.', good: 'We had a good talk.', gift: 'I gave them something.', trade: 'We traded, fairly.', fire: 'I sat at their fire.', spared: 'I let one of them run.', freed: 'I cut one of them loose.', returned: 'They found their chest full again.', peace: 'I paid for some peace.',
};
/** said once, the first time a step is reached */
const SAY = { '-1': 'They will talk about me now, out there. Not kindly.', '-2': 'Next time they won’t look first. They’ll draw.', '-3': 'Every one of them knows my face now. I could still make up for it. It would cost me.', 1: 'They nod at me now. That’s nearly a conversation.', 2: 'They’d open that chest for me, if I asked. For a price.', 3: 'I have friends with a boat. I don’t want to go anywhere. It’s nice all the same.', 4: 'They keep a place at the fire for me. The good stone, out of the smoke.' };
const PEACE = [['gold', 8, 'eight coins'], ['hide', 4, 'four hides'], ['cooked', 4, 'four roasts'], ['fish', 6, 'six fish']], REFILL = 12;
/** in her hand and meant for somebody. A stick is for dogs, a rope is for horses */
export const armed = s => { const t = s.tool; return t !== 'stick' && (!!WEAPONS[t] || isBow(t) || isCrossbow(t) || t === 'stone'); };
export class Standing {
  constructor(s) {
    this.s = s; this.c = s.c; this.v = 0; this.last = ''; this.day = 0; this.t = 0; this.listen = [];
    this.owed = []; this.marks = []; this.back = []; this.paid = []; this.caught = []; this.dug = new WeakMap(); this.kept = null;
    this.parley = new Parley(s, this); this.barter = new Barter(s, this);
  }
  // ---- the number ----
  get step() { return stepOf(this.v); }
  at(k) { return k < 0 ? this.step <= k : this.step >= k; }
  get word() { const k = this.step; return STEPS.find(q => q[1] === k)[2]; }
  /** fine clothes and a cup of rosewater, and an end to it */
  get charm() { return clamp(this.s.ward?.k('charm') || 0, -.20, .30); }
  /** f(step, before, why) is called when a step is left or reached */
  on(f) { this.listen.push(f); }
  /** cap: this cause alone never lifts it above, or pushes it below, that */
  add(n, why, cap) {
    if (!n) return this.v; const a = this.step, was = this.v; let v = clamp(was + n, -100, 100); if (cap !== undefined) v = n > 0 ? max(was, min(v, cap)) : min(was, max(v, cap)); this.v = v; if (why) this.last = why; this.s.dirty = true;
    const b = this.step; if (a !== b) { const k = 'std' + b; if (sign(n) === sign(b) && !this.s.flags[k] && SAY[b]) { this.s.flag(k); setTimeout(() => this.c.playing() && this.c.toast(SAY[b], 4600), 5200); } for (const f of this.listen) f(b, a, why); if (b === 4) this.s.deeds.hit('crew'); } return v;
  }
  /** slowly back to strangers. What was grave takes months */
  drift() { const g = abs(this.v), n = this.v > 0 ? .5 : g > 30 ? .4 : 1; this.v = g <= n ? 0 : this.v - sign(this.v) * n; }
  // ---- this crew ----
  /** what is between her and the people on the beach now. mate: friendly, truce: they leave her be, warned: better not */
  meet(r) { if (r.par) return r.par; const k = this.kept; this.kept = null; return r.par = { mate: 0, truce: 0, warned: 0, talked: 0, broken: 0, saw: 0, sat: 0, ...(k || {}) }; }
  get crew() { const r = this.s.pirates?.raid; return r ? this.meet(r) : null; }
  /** friends are ashore: no choking anybody from behind by accident */
  get calm() { return !!this.crew?.mate; }
  get armed() { return armed(this.s); }
  ashore(r) { return r.crew.filter(p => p.state === 'alive' && !p.onBoat && !p.hop && !p.flee); }
  // ---- asked by pirates.js ----
  /** true: they mind neither her nor what she does */
  sees(r, me, dt) {
    const q = this.meet(r), P = this.s.pirates; if (q.mate || q.truce && !this.armed && hypot(r.chest.position.x - me.x, r.chest.position.z - me.z) > 3.2) { for (const p of r.crew) p.sus = max(0, p.sus - dt); r.wary = 0; r.press = 0; return true; }
    const k = this.step; if (k > -1) return false; for (const p of r.crew) if (p.sees && p.sus > .05 && p.sus < 1) p.sus = min(1, p.sus - .7 * k * dt); if (r.wary && k < -1) { P.alertCrew(me, 40); r.wary = 0; } return false;
  }
  /** true: she stands there with empty hands, and they wait for a word */
  waits(r, me, dt, near) { const q = this.meet(r); if (this.parley.on || this.parley.hail) return true; if (this.armed || q.warned || r.fought || near > 13 || !this.parley.may(r) && !(q.cold && near > 3.4)) return false; r.press = min(0, r.press || 0); return true; }
  /** friends don’t draw because of a whistle or a noise */
  spares(r) { return !!r?.par?.mate; }
  guide(p, r, dt, t, me, d) { return this.parley.guide(p, r, dt, t, me, d) || this.barter.guide(p, r, dt, t, me, d); }
  plan(r, dt) { return this.parley.holds(r, dt) || this.barter.plan(r, dt); }
  // ---- what she did ----
  update(dt, t) {
    const s = this.s, P = s.pirates, D = s.diary?.page.n || 1; if (!P) return; if (!this.day || this.day > D) this.day = D; while (this.day < D) { this.day++; this.drift(); }
    if ((this.t -= dt) <= 0) { this.t = .2; this.watch(P); } this.parley.update(dt, t); this.barter.update(dt, t);
  }
  watch(P) {
    const s = this.s, r = P.raid, me = this.c.me(), q = r && this.meet(r), eyes = r ? this.ashore(r).length : 0;
    if (r !== this.r) { if (this.r) this.over(this.r); this.r = r; this.landed = 0; }
    for (const p of P.all()) {
      const o = p.std, near = hypot(p.pos.x - me.x, p.pos.z - me.z) < 45; if (!o) { p.std = { hp: p.hp, st: p.state, l: p.looted, r: 0 }; continue; } const k = eyes - (p.state === 'alive' ? 1 : 0) > 0 ? 1 : .4, add = (n, w) => near && this.hurt(q, n * k, w, p); // nobody left to tell: they can only wonder
      if (p.lassoed > 0 && !o.r) { o.r = 1; add(-2, 'rope'); } if (p.hp < o.hp - .5) { if (!o.b) { o.b = 1; if (p.state === 'alive') add(-2, 'blow'); } o.hp = p.hp; }
      if (p.state !== o.st) { if (p.state === 'dead') add(-10, 'dead'); else if (p.state === 'tied') add(-4, 'tied'); else if (p.state === 'ko') add(-3, 'down'); o.st = p.state; } if (p.looted && !o.l) { o.l = 1; add(-1, 'loot'); }
    }
    if (r) {
      if (r.wary || r.alarm) q.saw = 1; if (r.chestLooted && !q.took) { q.took = 1; if (!q.traded) q.mate ? this.hurt(q, -25, 'robbed') : this.add(eyes ? -14 : -5, 'chest'); } if (!eyes || r.phase === 'sail' || r.phase === 'out') this.landed = 0; else if ((this.landed += .2) > 40 && !q.told) { q.told = 1; this.found(P, r); }
      if (this.v >= 8 && !q.mate && !q.broken && !r.fought && r.phase !== 'sail') q.mate = 1;
    }
    for (const m of P.treasures) {
      const was = this.dug.get(m), k = key(m), now = m.dug ? m.full ? 1 : 2 : 0; if (was === undefined) { this.dug.set(m, now); continue; } if (q?.saw && r.mound === m && !this.marks.includes(k)) this.marks.push(k); if (now === was) continue; this.dug.set(m, now); if (!now || this.paid.includes(k) || this.caught.includes(k)) continue;
      const B = this.back.find(b => b[0] === k); if (B?.[1]) { if (now === 2) { this.back = this.back.filter(b => b !== B); this.add(-4, 'dug'); } continue; }
      /* digging before their eyes is settled there and then, a theft nobody sees once the chest is empty */ if (r && eyes && this.ashore(r).some(p => hypot(p.pos.x - m.x, p.pos.z - m.z) < 60)) { this.caught.push(k); q.mate ? this.hurt(q, -25, 'robbed') : this.add(-14, now === 1 || !was ? 'dug' : 'chest'); } else if (now === 2) { this.back = this.back.filter(b => b !== B); this.owed.push(this.marks.includes(k) ? 10 : 4); }
    }
    if (this.marks.length > 40) this.marks.splice(0, 20);
  }
  /** harm. Done to friends it weighs three times, and ends it */
  hurt(q, n, why, p) { if (q?.mate) { q.mate = 0; q.broken = 1; this.parley.stop(); this.barter.stop(); this.add(n - 25, why === 'robbed' ? why : 'betrayed'); const o = p?.pos || this.c.me(); this.s.pirates.alertCrew(o, 45); this.c.toast(why === 'robbed' ? 'They shared their fire with me, and I took their chest.' : 'That was a friend. It was.', 3800); return; } this.add(n, why); }
  /** they look where the old chests were */
  found(P, r) {
    const n = this.owed.reduce((a, b) => a + b, 0); this.owed = []; if (n) { this.add(-n, 'empty', this.v > -45 ? -45 : -100); const p = this.ashore(r)[0]; if (p && hypot(p.pos.x - this.c.me().x, p.pos.z - this.c.me().z) < 60) this.c.toast('They have looked where the last chest was. Now they are looking at the footprints.', 4200); }
    if (this.back.length) { const full = P.treasures.filter(m => !m.dug && this.back.some(b => b[0] === key(m))); if (full.length) { this.add(16 * full.length, 'returned', 20); this.c.toast('They have found their chest where they left it, and full. One of them scratches his head.', 4200); } this.back = this.back.filter(b => b[1] && P.treasures.some(m => m.full && b[0] === key(m))); }
  }
  /** a boat has gone: who ran, and got away with it */
  over(r) { const L = r.crew.filter(p => p.flee && p.state === 'alive').length; if (r.fought && L) this.add(min(4, 2 * L), 'spared', 0); this.parley.over(r); this.barter.over(r); }
  // ---- how to make up for it ----
  pay() { const I = this.s.items; return PEACE.find(([k, n]) => (I[k] || 0) >= n); }
  peace(r) {
    const s = this.s, q = this.meet(r), [k, n, w] = this.pay(), me = this.c.me(); s.pay({ [k]: n }); s.combat?.unlock?.(); s.busy = .8; s.hands.take(me.x + Math.sin(this.c.rider.yaw) * .6, me.y + .05, me.z + Math.cos(this.c.rider.yaw) * .6, () => this.c.sound.rustle(), 'give');
    for (const p of r.crew) { p.alerted = false; p.windup = p.swingT = p.aimT = 0; p.sus = .3; p.calmT = 0; } r.wary = 0; r.press = 0; r.fought = 0; q.truce = 1; q.warned = 0; this.add(14, 'peace', -4); s.pirates.voice(this.ashore(r)[0] || r.crew[0], .5); this.c.toast(`${w[0].toUpperCase()}${w.slice(1)}, in the sand between us. They look at it, then at me. The blades go down.`, 4600); s.save();
  }
  free(p) { const s = this.s; s.busy = .9; s.hands.take(p.pos.x, p.pos.y + .2, p.pos.z, () => { if (p.state !== 'tied') return; p.state = 'alive'; for (const o of p.ropes || []) { o.geometry.dispose(); p.root.remove(o); } p.ropes = null; p.std.st = 'alive'; p.flee = 1; p.daze = 0; p.fallT = 0; p.staggerT = 1.2; p.thud = 0; p.droppedWep = true; p.hp = max(p.hp, p.maxHp * .4); this.c.sound.rustle(); this.add(6, 'freed', 6); this.c.toast(p.look?.man === false ? 'She rubs her wrists, looks at me for a long moment, and runs.' : 'He rubs his wrists, looks at me for a long moment, and runs.', 3800); s.save(); }); }
  /** empty: coins go in. Never opened: everything is still there, and counts as returned only if they had seen her dig */
  refill(m) {
    const s = this.s, full = m.full; if (!full) s.pay({ gold: REFILL }); s.spade(m.x, m.z, () => {
      const k = key(m), saw = this.caught.includes(k); m.dug = m.full = false; m.seen = true; m.chestM.visible = false; s.pirates.shut(m.chestM); m.moundM.scale.y = 1; m.sticksM.visible = true; this.dug.set(m, 0); this.caught = this.caught.filter(q => q !== k); this.back = this.back.filter(b => b[0] !== k); if (!full) this.back.push([k, REFILL]); else if (saw) this.back.push([k, 0]);
      this.c.toast(full ? 'Sand on top, and their pole back up. I never even looked inside.' : 'A dozen coins, sand on top, and their pole back up. Let them wonder.', 4200); s.save();
    });
  }
  /** the coins she put back herself come out again, and nothing else */
  returned(x, y, z) { const k = key({ x, z }), b = this.back.find(q => q[0] === k); if (!b?.[1]) return false; this.s.add('gold', b[1]); this.c.fx.burst(x, y + .5, z, 10, true); this.c.toast('My own coins. I had given them away, and I have changed my mind.', 3400); return true; }
  actions(near, R) {
    const s = this.s, P = s.pirates, r = P?.raid, I = s.items; if (!P) return; const q = r && this.meet(r), L = r && !/sail|out/.test(r.phase) ? this.ashore(r) : [];
    if (L.length && !q.truce && !q.mate && !this.armed && (this.step < 0 || r.fought || q.warned) && this.pay()) { const d = min(...L.map(p => hypot(p.pos.x - R.x, p.pos.z - R.z))); if (d > 2 && d < 26) near(R.x, R.z, 1, 'Offer peace', () => this.peace(r), 1); }
    if (r && !/sail|out/.test(r.phase)) for (const p of r.crew) if (p.state === 'tied' && !p.carried && !p.stowedOn && !p.thrown) near(p.pos.x, p.pos.z, 1.9, 'Cut loose', () => this.free(p), 1);
    if (this.v < 0 && I.shovel > 0 && I.gold >= REFILL) for (const m of P.treasures) if (m.dug && !L.length) near(m.x, m.z, 2.4, 'Refill it', () => this.refill(m), m.full ? 1 : 2);
  }
  /** what the big button does among people one can talk to */
  action(R) { return [...this.parley.list(R), ...this.barter.list(R)].sort((a, b) => a.d - b.d)[0] || null; }
  // ---- in the diary ----
  /** one row, once she has met them */
  row(box) {
    let e = $('dCrew'); if (!e) { e = document.createElement('div'); e.id = 'dCrew'; const st = document.createElement('style'); st.textContent = '#dCrew{margin:16px 0 20px;padding:0 0 0 14px;border-left:2px solid currentColor;line-height:24px;text-wrap:pretty}#dCrew[hidden]{display:none}#dCrew small{display:block;font-size:15px;line-height:20px;opacity:.72}'; document.head.append(st); box.append(e); }
    e.hidden = !this.s.done.raided || !(this.last || this.s.flags.pir_sail || this.s.flags.pir_seen); if (e.hidden) return; const l = document.createElement('small'); l.textContent = WHY[this.last] ? `Last of all: ${WHY[this.last]}` : ''; e.replaceChildren(`The black sail. ${this.word}`, l);
  }
  // ---- kept ----
  data() {
    const r = this.s.pirates?.raid, q = r && r.phase !== 'out' ? r.par : null, n = a => +a.toFixed(1), o = { v: n(this.v), d: this.day, w: this.last, o: this.owed, m: this.marks, b: this.back, p: this.paid, c: this.caught, t: this.parley.data(), u: this.barter.data() }; if (q) o.r = JSON.parse(JSON.stringify({ ...q, sp: undefined })); return o;
  }
  load(d) {
    if (!d || typeof d !== 'object') return; const L = (a, f) => Array.isArray(a) ? a.filter(f).slice(-60) : []; this.v = Number.isFinite(+d.v) ? clamp(+d.v, -100, 100) : 0; this.day = +d.d || 0; this.last = WHY[d.w] ? d.w : ''; this.owed = L(d.o, Number.isFinite); this.marks = L(d.m, q => typeof q === 'string'); this.paid = L(d.p, q => typeof q === 'string'); this.caught = L(d.c, q => typeof q === 'string'); this.back = L(d.b, q => typeof q?.[0] === 'string' && Number.isFinite(q[1]));
    this.kept = d.r && typeof d.r === 'object' ? d.r : null; this.parley.load(d.t); this.barter.load(d.u);
  }
}
/** a treasure is known by where it lies */
export const key = m => `${Math.round(+m.x.toFixed(1))},${Math.round(+m.z.toFixed(1))}`;
