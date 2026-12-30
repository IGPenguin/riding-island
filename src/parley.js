// A word with a crew. With empty hands she is let near, one of them comes a step forward, and then it depends on what she says, to whom, and in what clothes.
// What they say is in parleytext.js, how they stand while they say it in parleymove.js.
import * as THREE from 'three';
import { height } from './island.js';
import { MIND, TELL, BEATS, ANY, PAST, BACK, AGAIN, RUDE, GIFTS, THANKS, WITH, END, HELLO, NAMES, TALES, SCENT } from './parleytext.js';
import { gesture, seated, LONG, TELLS } from './parleymove.js';
const { hypot, atan2, sin, cos, min, max, random } = Math, $ = id => document.getElementById(id), wrap = a => atan2(sin(a), cos(a)), pick = L => L[(random() * L.length) | 0], clamp = (x, a, b) => max(a, min(b, x)), TEMPERS = Object.keys(MIND);
/** answers it takes, and how well it has to go */
const TURNS = 4, GOOD = 2.2, SO_SO = .5, WARN = -1.3, FIGHT = -3;
export class Parley {
  constructor(s, st) { this.s = s; this.c = s.c; this.st = st; this.on = null; this.sit = null; this.pal = null; this.heard = []; this.came = false; this.far = new THREE.Vector3(); this.ui(); }
  // ---- who, and may she ----
  may(r) { const q = r.par; return /march|bury|camp/.test(r.phase) && !q.talked && !q.warned && !q.mate && (this.st.step > -2 || q.truce) && this.st.ashore(r).some(p => !p.ranged); }
  /** the one who was friendly before, or whoever is nearest and has a hand free */
  mouth(r, me) { const D = p => hypot(p.pos.x - me.x, p.pos.z - me.z) + (p.lug ? 9 : 0) + (p.digging ? 2 : 0) + (p.torch?.on ? 3 : 0), L = this.st.ashore(r).filter(p => !p.alerted), pal = r.crew[r.par.pal ?? -1]; if (L.includes(pal) && D(pal) < 16) return pal; return L.filter(p => !p.ranged).sort((a, b) => D(a) - D(b))[0] || null; }
  /** clothes give it away more often than not */
  temper(p) {
    if (p.temper) return p.temper; const w = JSON.stringify(p.look?.w || {}), hint = /plume|corsair|"ring"/.test(w) ? 'vain' : /skull/.test(w) ? 'superstitious' : /silver|bandolier/.test(w) ? 'greedy' : /striped/.test(w) ? 'homesick' : 'bored', q = this.s.pirates.raid?.par, last = this.heard.at(-1)?.split(':')[0], L = TEMPERS.filter(k => k !== last);
    return p.temper = q?.tp || (random() < .5 && hint !== last ? hint : pick(L));
  }
  /** him, her: whatever stands in curly brackets */
  say(x, p, pet = '') { const f = p?.look?.man === false; return x.replace(/\{(\w+)\}/g, (_, k) => k === 'pet' ? pet : f ? { he: 'she', He: 'She', his: 'her', His: 'Her', him: 'her', himself: 'herself' }[k] : k); }
  known() { if (!this.pal || this.st.step < 1 || random() > .85) return undefined; this.came = true; return { crew: [this.pal] }; }
  // ---- on the beach ----
  /** where he stands and looks while it is about her. True: that is all he does now */
  guide(p, r, dt, t, me, d) {
    const q = r.par, P = this.s.pirates, O = this.on; p.par = 0; if (!q) return false; const at = atan2(me.x - p.pos.x, me.z - p.pos.z), near = d < 16;
    if (O && O.r === r || this.hail && this.hail.r === r) {
      const H = O || this.hail; if (!near && p !== H.p) return false; p.par = 1; p.do = 'par'; p.digging = false; if (p === H.p) { H.from ??= { x: p.pos.x, z: p.pos.z }; const a = atan2(p.pos.x - me.x, p.pos.z - me.z), x = me.x + sin(a) * 2.05, z = me.z + cos(a) * 2.05, far = hypot(x - H.from.x, z - H.from.z); if (d > 2.5 && (O || far < 8)) { P.go(p, x, z, 1.25, .3, dt, at); return true; } }
      p.has = p.lug && p.has; P.halt(p, dt, at); return true;
    }
    if (q.mate && d < .95 && !(p.deep > .2)) P.shove(p, -sin(at) * dt * 1.6, -cos(at) * dt * 1.6); /* room for her too */
    if (q.mate && d < 13 && !p.lug && !p.digging) { if (p.gest) { p.par = 1; p.do = 'par'; P.halt(p, dt, at); return true; } }
    return false;
  }
  /** nothing else goes on while they talk */
  holds(r, dt) { if (this.on?.r === r || this.hail?.r === r && this.hail.t < 40) { r.t -= dt; return true; } if (this.sit && r.phase === 'camp') r.t -= dt * .8; return false; }
  pose(p, M, dt, t, d, at) {
    const O = this.on, H = O || this.hail, q = p.par ? O ? O.mood : this.s.pirates.raid?.par?.mate ? 2 : -.75 + .25 * this.st.step : 0, own = p === H?.p, want = clamp(own ? q : q * .8 - .1, -3, 3); p.mo = (p.mo ?? -.8) + (want - (p.mo ?? -.8)) * min(1, dt * 2.2);
    const alarm = clamp((-p.mo - .25) / 1.5, 0, 1); M.frown = .1 + .8 * alarm; M.carryWeapon(p, alarm); const G = p.gest; if (p.kind === 'brute' && alarm > 0 && G?.k !== 'point') gesture(M, 'hip', .5, t, p.n); /* too broad to reach across for the haft */ if (G && (G.t += dt) > LONG[G.k]) p.gest = null; const away = G?.k === 'sea' && G.t > .5 && G.t < 3; if (away) { const r = this.s.pirates.raid; M.lookTo(this.far.set(p.pos.x + cos(r.a) * 60, p.pos.y + 1, p.pos.z + sin(r.a) * 60), .8); } else M.lookTo(at, 1);
    if (G && !(p.ranged && !/nod|no/.test(G.k)) && (alarm < .5 || G.k === 'point' || G.k === 'no')) gesture(M, G.k, G.t / LONG[G.k], t, p.n); else if (alarm < .3) { M.hips.position.x += .014 * sin(t * .5 + p.n); M.hips.rotation.z -= .02 * sin(t * .5 + p.n); M.head.rotation.z += .05 * sin(t * .8 + p.n * 2); }
  }
  act(p, k) { if (p) p.gest = { k, t: 0 }; }
  update(dt, t) {
    const s = this.s, c = this.c, P = s.pirates, r = P.raid, q = r?.par, me = c.me(), walk = c.mode() === 'walk'; if (q && q.pal === undefined) { q.pal = this.came ? 0 : -1; this.came = false; } this.seat(dt, r);
    if (this.on) return this.talk(dt, r); this.hail && (this.hail.t += dt); const H = this.hail; if (!r || !q || !c.playing() || s.rest) { this.hail = null; return; }
    if (H) { const d = hypot(H.p.pos.x - me.x, H.p.pos.z - me.z); if (H.r !== r || H.p.state !== 'alive' || r.alarm) this.hail = null; else if (this.st.armed && d < 6) { this.hail = null; if (H.t > .6) this.spoil(H.p, r); } else if (d > 14 || H.t > 45 || !this.may(r)) { this.hail = null; if (H.t > 45) q.talked = 1; } else if (!H.p.gest && (H.g = (H.g ?? 2.5) - dt) < 0) { H.g = 5; this.act(H.p, TELLS[this.temper(H.p)]); } }
    if ((this.lt = (this.lt || 0) - dt) > 0) return; this.lt = .25; const L = this.st.ashore(r); if (!L.length || r.alarm) return; const d = min(...L.map(p => hypot(p.pos.x - me.x, p.pos.z - me.z)));
    if (!this.hail && r.wary && !this.st.armed && this.may(r) && d < 10) { const p = this.mouth(r, me); if (p) { this.hail = { r, p, t: 0 }; r.press = 0; P.voice(p, .3); this.act(p, TELLS[this.temper(p)]); P.once('empty', 'My hands are empty, and they can see it. One of them is coming over. Now I have to say something.', 4600); } }
    if (q.mate && !q.hi && d < 13 && walk) { q.hi = 1; const p = this.mouth(r, me); if (p) { this.act(p, 'wave'); P.voice(p, .5); const n = p === r.crew[q.pal] && this.pal?.n; c.toast(n ? `${n} lifts a hand.` : 'One of them lifts a hand. The one without the blade.', 2600); } }
    if (!r.wary && !q.mate && !q.talked && r.phase === 'camp' && d < 34 && d > 13 && !this.st.armed && this.st.step > -2 && !r.fought) P.once('fireside', 'They sit round that fire like anybody else. With empty hands one could almost walk up and say good evening.', 5200);
  }
  /** she drew while they were waiting for a word */
  spoil(p, r) { const q = r.par; q.warned = q.talked = 1; this.stop(); this.st.add(-10, 'drawn'); this.c.toast(this.say(pick(END.drawn), p), 3200); this.s.pirates.alertCrew(this.c.me(), 40); this.s.log('parley', 'bad'); }
  list(R) {
    const s = this.s, r = s.pirates.raid, q = r?.par, out = []; if (this.sit) return [{ d: -9, label: 'Get up again', run: () => { this.sit = null; } }]; if (!q || r.alarm) return out; const to = (p, m, run) => { const d = hypot(p.pos.x - R.x, p.pos.z - R.z); if (d < m) out.push({ d, label: `Talk to ${p.look?.man === false ? 'her' : 'him'}`, run, x: p.pos.x, z: p.pos.z }); };
    if (this.hail && !this.st.armed) to(this.hail.p, 4.2, () => this.open(this.hail.p, r)); else if (q.mate && !q.talked) { const p = this.mouth(r, R); if (p && !p.lug) to(p, 2.6, () => this.open(p, r)); }
    if (q.mate && r.fire && r.phase === 'camp') { const d = hypot(r.fire.x - R.x, r.fire.z - R.z); if (d < 2.7) out.push({ d: d + .4, label: 'Sit down at their fire', run: () => this.down(r), x: r.fire.x, z: r.fire.z }); }
    if (q.mate && !out.length && (!s.tool || s.tool === 'hands')) { const p = this.st.ashore(r).find(p => hypot(p.pos.x - R.x, p.pos.z - R.z) < 2.2); if (p) out.push({ d: 9, label: 'Nod', x: p.pos.x, z: p.pos.z, run: () => { this.act(p, 'nod'); s.pirates.voice(p, .3); } }); } /* or the big button would hit a friend */
    return out;
  }
  // ---- the talk ----
  open(p, r) {
    const s = this.s, c = this.c, q = r.par, k = this.temper(p), I = s.items; q.talked = 1; q.tp = k; this.hail = null; const ch = this.st.charm, O = this.on = { p, r, k, n: 0, mood: clamp(this.st.step * .35 + ch * (k === 'vain' ? 7 : 4) + .5 * (s.ward.k('awe') > .1 ? 1 : 0) * (k === 'bored' ? 1 : 0) - (q.truce ? .4 : 0), -1.6, 1.8), used: {}, seen: [], t: 0, cam: 1.5, mate: !!q.mate, tool: s.tool };
    O.turns = O.mate ? 1 : TURNS; if (s.potions?.has('po_rose') && SCENT[k]) { O.scent = SCENT[k]; O.mood += k === 'vain' ? .5 : -.5; } s.panel = 'parley'; c.input.frozen = c.input.free = true; document.body.classList.add('parleying'); c.rider.speed = 0; this.act(p, TELLS[k]); s.pirates.voice(p, .5);
    const hi = O.mate ? this.say(pick(HELLO), p) : this.say(O.scent || pick(TELL[k]), p); this.next(hi); void I;
  }
  /** what he says next: something she has not heard for as long as possible */
  beat(O) {
    const s = this.s, past = []; if (O.n === 1 && !O.mate) { if (s.pirates.missed > 0) past.push(['missing', PAST.missing]); else if (['empty', 'dug', 'chest', 'robbed'].includes(this.st.last)) past.push(['thief', PAST.thief]); } if (O.n === 2 && !O.mate && O.mood > .8 && !s.flags.passage) { s.flag('passage'); past.push(['passage', PAST.passage]); }
    if (past.length) return past[0][1]; const L = [...BEATS[O.k].map((b, i) => [`${O.k}:${i}`, b]), ...(O.n && !O.any ? ANY.map((b, i) => [`any:${i}`, b]) : [])].filter(([k]) => !O.seen.includes(k)), age = k => { const i = this.heard.lastIndexOf(k); return i < 0 ? -1 : i; }, old = min(...L.map(q => age(q[0]))), F = L.filter(q => age(q[0]) <= max(old, -1)), [k, b] = pick(F); if (k.startsWith('any')) O.any = 1; O.seen.push(k); this.heard.push(k); if (this.heard.length > 30) this.heard.shift(); return b;
  }
  /** two or three answers. One of them may be a present, or somebody who came along */
  next(before = '') {
    const O = this.on, s = this.s, b = this.beat(O), A = b.slice(1).map(a => ({ say: a[0], kind: a[1], k: a[2] || 1, back: a[3] })); for (let i = A.length - 1; i > 0; i--) { const j = (random() * (i + 1)) | 0; [A[i], A[j]] = [A[j], A[i]]; }
    const add = a => { if (A.length > 2) { const i = A.findIndex(q => q.kind !== 'rude' && MIND[O.k][q.kind] < 1.2); A.splice(i < 0 ? 2 : i, 1); } A.push(a); };
    if (O.n && !O.gave && (O.n > 1 || random() < .5)) { const G = GIFTS.map(g => ({ g, k: g.k.find(k => (s.items[k] || 0) >= (g.n || 1)) })).filter(q => q.k); if (G.length) { G.sort((x, y) => y.g.to[O.k] - x.g.to[O.k]); const { g, k } = random() < .6 ? G[0] : pick(G); add({ say: g.say, gift: k, n: g.n || 1, v: g.to[O.k], ic: s.ICONS[k][1] }); } }
    else if (O.n && !O.pet) { const w = this.withHer(); if (w) { const [who, name] = w, W = WITH[who]; add({ say: this.say(W[0], O.p, name), v: W[1][O.k], back: this.say(W[1][O.k] > 0 ? W[2] : W[3], O.p, name), pet: who }); } }
    O.text = [before, this.say(b[0], O.p)].filter(Boolean); O.A = A; O.st = 'ask'; O.t = 0; this.draw();
  }
  withHer() { const s = this.s, me = this.c.me(), near = L => L.filter(q => q.name && hypot(q.pos.x - me.x, q.pos.z - me.z) < 7)[0], B = s.bird, o = []; if (B?.friend && /hers|dock/.test(B.st)) o.push(['bird', B.name]); const D = near(s.dogs.mine.filter(d => d.age > 1)), H = near(this.c.herd().filter(h => h.tame && !h.ridden)); if (D) o.push(['dog', D.name]); if (H) o.push(['horse', H.name]); return o.length ? pick(o) : null; }
  answer(i) {
    const O = this.on, a = O?.A?.[i]; if (!a || O.st !== 'ask' || O.t < .25) return; const s = this.s, P = s.pirates, p = O.p, ch = this.st.charm; let v, back; this.c.sound.tick(); O.n++;
    if (a.gift) { O.gave = 1; s.items[a.gift] -= a.n; s.dirty = true; v = a.v; back = this.say(pick(v > .45 ? THANKS.good : THANKS.bad), p); s.hands.take(p.pos.x, p.pos.y + 1, p.pos.z, () => { }, 'give'); if (v > .3) this.st.add(1.5, 'gift', 60); }
    else if (a.pet) { O.pet = 1; v = a.v; back = a.back; if (a.pet === 'bird') s.bird.sound(1, 2); }
    else {
      const m = MIND[O.k][a.kind], used = O.used[a.kind] = (O.used[a.kind] || 0) + 1; v = m * a.k; if (a.kind === 'praise' && v > 0) v *= clamp(.70 + 2.2 * ch, .4, 1.36); /* a compliment is worth what the coat it comes out of is worth */ if (a.kind === 'bold' && s.ward.k('awe') > 0) v = v > 0 ? v * (1 + 2 * s.ward.k('awe')) : v * (1 - 2 * s.ward.k('awe')); if (v > 0) v *= [1, .75, .35][used - 1] ?? 0; if (used > 3) v -= .4;
      back = a.kind === 'rude' && v < 0 ? this.say(a.back || pick(RUDE), p) : used > 2 && v < .75 ? this.say(pick(AGAIN), p) : this.say(a.back || pick(BACK[O.k][v > .75 ? 0 : v > -.35 ? 1 : 2]), p); O.rude = a.kind === 'rude' && v < -1;
    }
    O.mood = clamp(O.mood + v, -4, 5); P.voice(p, v < -.5 ? .9 : .45); this.act(p, v < -1.5 ? 'point' : v < -.35 ? 'no' : a.gift ? 'take' : v > .9 ? O.k === 'homesick' || O.k === 'superstitious' ? 'nod' : 'laugh' : v > .2 ? 'nod' : 'shrug'); const L = this.st.ashore(O.r).filter(q => q !== p && !q.lug); if (v > .9) for (const q of L.slice(0, 2)) this.act(q, random() < .6 ? 'laugh' : 'nod'); else if (v < -.8 && L[0]) this.act(L[0], 'no');
    if (O.rude && O.mood <= FIGHT || O.rude && O.was) return this.end('fight', back); O.was ||= O.rude; if (O.mood <= FIGHT) return this.end('warn', back); if (O.n >= O.turns || O.n > 2 && O.mood > 4) return this.end(O.mate ? O.mood > .2 ? 'good' : 'ok' : O.mood >= GOOD ? 'good' : O.mood >= SO_SO ? 'ok' : O.mood > WARN ? 'cold' : 'warn', back); this.next(back);
  }
  end(k, before) {
    const O = this.on, { p, r } = O, q = r.par, s = this.s, S = this.st, f = 1 + 1.2 * S.charm; let name = ''; O.st = 'end'; O.t = 0; O.end = k; O.A = [];
    if (k === 'good') { if (O.mate) S.add(3 * f, 'good', 70); else { S.add((12 + min(10, 2.2 * O.mood)) * f, 'good', max(30, S.v + 14)); q.mate = 1; if (!this.pal) { name = pick(NAMES); this.pal = { k: p.kind, q: p.look, w: p.wep, l: p.lootWeapon, n: name }; q.pal = r.crew.indexOf(p); } } r.wary = 0; this.act(p, 'laugh'); }
    else if (k === 'ok') { S.add(5 * f, 'ok', 20); q.truce = 1; this.act(p, 'nod'); } else if (k === 'cold') { S.add(-1, 'cold'); q.cold = 1; r.press = -3.9; this.act(p, 'shrug'); } else if (k === 'warn') { S.add(-5, 'warned'); q.warned = 1; q.truce = 0; r.wary = 1; r.press = -3.9; /* time enough to go */ this.act(p, 'point'); } else if (k === 'fight') { S.add(-10, 'insult'); q.warned = 1; q.truce = 0; }
    O.text = [before, O.mate && k === 'good' ? '' : this.say(pick(END[k === 'good' && O.mate ? 'ok' : k]), p), name ? `“They call me ${name},” ${this.say('{he}', p)} says. “Don’t ask.”` : ''].filter(Boolean); s.log('parley', { good: 'good', ok: 'ok', cold: 'cold' }[k] || 'bad'); this.draw(); s.dirty = true; s.save();
    if (/cold|warn/.test(k) && S.charm < .06) s.pirates.once('sleeves', this.say('{He} looked at my clothes the whole time. I own better ones. People notice.', p), 4800);
  }
  /** every frame of it */
  talk(dt, r) {
    const O = this.on, s = this.s, c = this.c, p = O.p, R = c.rider, me = c.me(); O.t += dt; if (O.r !== r || p.state !== 'alive' || r.alarm || c.mode() !== 'walk' || s.rest || s.vitals?.dying) return this.stop(); if (s.panel !== 'parley') return this.leave();
    if (this.st.armed) { this.stop(); return this.spoil(p, r); } const a = atan2(p.pos.x - me.x, p.pos.z - me.z); R.yaw += wrap(a - R.yaw) * min(1, dt * 6); if (O.cam > 0 && !(Math.abs(c.input.lx) > .01)) { O.cam -= dt; const y = c.camYaw(); c.look(y + wrap(a - (innerWidth > innerHeight ? .50 : .34) - y) * min(1, dt * 3.4)); }
    if (O.st === 'ask' && !p.gest && O.t > 4 && (O.g = (O.g ?? 0) - dt) < 0) { O.g = 6; this.act(p, TELLS[O.k]); }
    if (O.st === 'end' && O.t > (O.end === 'fight' ? 1.6 : 7)) this.done();
  }
  /** over, one way or another */
  done() { const O = this.on; if (!O) return; const f = O.end === 'fight', r = O.r; this.stop(); if (f) this.s.pirates.alertCrew(this.c.me(), 40); else if (O.end === 'warn') for (const p of r.crew) p.sus = min(p.sus, .9); }
  /** she turns round in the middle of it */
  leave() { const O = this.on; if (O && O.st === 'ask') { this.st.add(-1, 'cold'); O.r.par.cold = 1; O.r.press = -3.9; this.c.toast(this.say(pick(END.left), O.p), 2600); this.s.log('parley', 'cold'); } O?.st === 'end' ? this.done() : this.stop(); }
  shut() { this.leave(); }
  stop() { this.hail = null; if (!this.on) return; this.on = null; this.el.hidden = true; this.el.replaceChildren(); document.body.classList.remove('parleying'); if (this.s.panel === 'parley') this.s.panel = null; this.c.input.frozen = this.c.input.free = false; }
  // ---- at their fire ----
  down(r) { const R = this.c.rider, f = r.fire, a = atan2(R.pos.x - f.x, R.pos.z - f.z); this.sit = { t: 0, k: 0, r, x: f.x + sin(a) * 1.62, z: f.z + cos(a) * 1.62, yaw: a + Math.PI, tale: 6 }; R.speed = 0; this.c.sound.rustle(); }
  seat(dt, r) {
    const S = this.sit, s = this.s, c = this.c, R = c.rider; if (!S) return; S.t += dt; S.k = min(1, S.k + dt * 1.5); s.hands.ge = null; s.hands.geT = 4; if (S.r !== r || !r?.fire || r.alarm || !r.par.mate || c.mode() !== 'walk' || S.t > .8 && hypot(c.input.x, c.input.y) > .4 || s.panel && s.panel !== 'diary') { this.sit = null; return; }
    const k = min(1, dt * 4); R.pos.x += (S.x - R.pos.x) * k; R.pos.z += (S.z - R.pos.z) * k; R.pos.y = height(R.pos.x, R.pos.z); R.yaw += wrap(S.yaw - R.yaw) * k; R.speed = 0; if (s.vitals) s.vitals.hp = min(1, s.vitals.hp + dt * .010);
    if (S.t > 5 && !r.par.sat) { r.par.sat = 1; this.st.add(3, 'fire', 60); s.log('parley', 'fire'); } if ((S.tale -= dt) < 0) { S.tale = 15; const n = (this.tale = ((this.tale ?? (random() * 9 | 0)) + 1) % TALES.length); c.toast(TALES[n], 4600); const L = this.st.ashore(r); if (L.length) this.act(pick(L), random() < .5 ? 'laugh' : 'nod'); }
  }
  posing(R, V, palm) { seated(R, this.sit, V, palm); }
  over(r) { const p = r.crew[r.par?.pal ?? -1]; if (p && (p.state !== 'alive' || r.par.broken)) this.pal = null; this.stop(); this.sit = null; }
  // ---- the page ----
  ui() {
    const st = document.createElement('style'); st.textContent = `#parley{position:absolute;z-index:3;right:var(--er);bottom:var(--eb);width:min(400px,calc(47vw - var(--er)));box-sizing:border-box;max-height:calc(100% - var(--eb) - var(--et) - 8px);overflow-y:auto;padding:12px 11px 11px;border-radius:20px;background:rgba(34,22,12,.80);color:#fdf6e6;animation:pop2 .16s ease-out;pointer-events:auto}#parley[hidden]{display:none}#parley p{margin:0 5px 7px;font:500 16px/1.32 var(--serif);text-wrap:pretty}#parley p.bf{font-size:15px;color:#e2d2b2}#parley button{position:relative;display:grid;grid-template-columns:auto 1fr;gap:9px;align-items:center;width:100%;min-height:44px;margin-top:6px;padding:7px 14px 8px;border-radius:14px;background:var(--card);color:var(--ink);font:600 15.500px/1.22 var(--serif);text-align:left;box-shadow:0 1px 4px rgba(20,12,4,.5);touch-action:manipulation;text-wrap:pretty}#parley button>span{grid-column:2}#parley button svg{width:24px;height:24px;grid-column:1;stroke-width:1.5}#parley button b{grid-column:1;font:700 13px/1 var(--serif);opacity:.6}#parley button:focus-visible{outline:3px solid var(--gold);outline-offset:1px}
@media(max-aspect-ratio:1/1){#parley{left:var(--el);right:var(--er);width:auto}}body.parleying :is(.pad,.right,.low,#bMenu,#prompt,#goal,#gains,#buff,#brew,#bEye,#bBug){visibility:hidden}body.parleying #think{opacity:0!important}`; document.head.append(st);
    const e = this.el = document.createElement('div'); e.id = 'parley'; e.hidden = true; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'A talk'); $('card').parentElement.append(e); addEventListener('keydown', q => { const n = /^Digit([1-3])$/.exec(q.code)?.[1]; if (e.hidden || !n) return; q.preventDefault(); q.stopImmediatePropagation(); e.querySelectorAll('button')[n - 1]?.click(); }, true);
  }
  draw() {
    const O = this.on, e = this.el, keys = this.c.input.mode === 'keys', E = (t, c, x) => { const q = document.createElement(t); if (c) q.className = c; if (x !== undefined) q.textContent = x; return q; }, P = O.text.map((x, i) => E('p', i < O.text.length - 1 ? 'bf' : '', x)), B = O.st === 'end' ? O.end === 'fight' ? [] : [E('button', '', '')] : O.A.map(() => E('button', '', ''));
    B.forEach((b, i) => { const a = O.A[i]; if (a?.ic) { b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${a.ic}</svg>`; } else if (keys && a) b.append(E('b', '', String(i + 1))); b.append(E('span', '', a ? a.say : 'All right')); b.onclick = () => a ? this.answer(i) : this.done(); }); e.replaceChildren(...P, ...B); e.hidden = false; e.scrollTop = 0; if (this.c.input.mode !== 'touch') B[0]?.focus({ preventScroll: true });
  }
  data() { return { h: this.heard, p: this.pal, tl: this.tale }; }
  load(d) { if (!d || typeof d !== 'object') return; this.heard = Array.isArray(d.h) ? d.h.filter(q => typeof q === 'string').slice(-30) : []; this.pal = d.p?.q && d.p.n && d.p.k ? d.p : null; if (Number.isFinite(d.tl)) this.tale = d.tl; }
}
