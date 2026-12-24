// Who a horse is. Six wild ones with characters made by hand, and foals that take after somebody. It shows in what they do when nobody asks:
// one steals hats, one sulks, one follows her and pretends to graze. She finds out by living with them; nothing here is a number she has to look at.
import * as THREE from 'three';
import { height, offshore, fresh } from './island.js';
import { level } from './bond.js';
const { sin, cos, hypot, atan2, abs, min, max, PI } = Math, R = Math.random, wrap = a => atan2(sin(a), cos(a)), pick = l => l[(R() * l.length) | 0];
/** what it is called, what she writes about it, how it goes under her (quicker off the mark, longer breath), what it likes to do with its day */
export const CHAR = {
  sweet: ['A gentle soul', 'leans on people. Thinks everybody is lovely and nobody is ever sitting in the wrong place.', { acc: 1, wind: 1 }, { pillow: 5, nudge: 2, rub: 1, drink: 1, nap: 1 }],
  proud: ['A lady of standing', 'expects to be brushed, admired and consulted, in that order.', { acc: 1, wind: 1.05 }, { rub: 1, drink: 1, pillow: 1, nap: 1 }],
  shy: ['A quiet one', 'watches from a distance and hopes I don’t notice. One person is plenty.', { acc: 1.05, wind: 1.1 }, { follow: 6, drink: 1, rub: 1 }],
  wild: ['All spark', 'would rather run. Standing still is something that happens to other horses.', { acc: 1.22, wind: .95 }, { zoom: 5, ball: 2, nudge: 1, rub: 1 }],
  dreamy: ['An old soul', 'sighs, yawns, lies down. Has seen it all before and slept through most of it.', { acc: .86, wind: 1.45 }, { nap: 6, rub: 2, drink: 1, pillow: 1 }],
  cheeky: ['A thief and a clown', 'opens knots, bags and gates. Is never sorry.', { acc: 1.08, wind: 1 }, { hat: 4, thief: 3, ball: 4, nudge: 2, rub: 1 }],
};
const KEYS = Object.keys(CHAR), ONE = [0, 'sweet', 'proud', 'shy', 'wild', 'dreamy', 'cheeky'], PAL = [0, 6, 4, 5, 2, 3, 1];
export const FOOD = { carrot: 'carrots', banana: 'bananas', corn: 'corn', coconut: 'coconut', grass: 'plain grass', flower: 'flowers' };
/** where it itches: a name, and the place on the flat of the horse (along the body, height) */
export const SPOT = { withers: ['on the withers', .34, 1.62], neck: ['halfway up the neck', .74, 1.66], chest: ['on the shoulder', .46, 1.22], back: ['in the small of the back', -.22, 1.56], rump: ['on the rump', -.62, 1.48], belly: ['under the belly', .0, 1.02] };
export const FEAR = { crab: ['crabs', 'It’s a crab.'], bird: ['gulls', 'It’s a gull.'], goat: ['goats', 'It’s a goat.'], tent: ['flapping canvas', 'It’s a tent.'], fire: ['sparks', 'It’s only the fire.'], puddle: ['puddles', 'It’s a puddle. It’s this deep.'] };
const FIX = { 1: ['banana', 'withers', 'puddle'], 2: ['flower', 'neck', 'crab'], 3: ['corn', 'chest', 'bird'], 4: ['carrot', 'rump', 'tent'], 5: ['grass', 'back', 'goat'], 6: ['coconut', 'belly', 'fire'] };
/** likes, itches and fears; the same every time for the same horse */
export function nature(H) {
  if (H.nat) return H.nat; const h = k => { const x = sin(H.id * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }, of = (o, k) => { const l = Object.keys(o); return l[(h(k) * l.length) | 0]; }, F = FIX[H.id] || [of(FOOD, 1), of(SPOT, 2), of(FEAR, 3)];
  let hate = of(FOOD, 4); if (hate === F[0] || hate === 'grass') hate = F[0] === 'corn' ? 'coconut' : 'corn'; return H.nat = { c: CHAR[H.ch] ? H.ch : ONE[H.id] || KEYS[(h(5) * 6) | 0], like: F[0], spot: F[1], fear: F[2], hate, pal: PAL[H.id] || H.dam || 0 };
}
/** a foal takes after its mother, its father, or an aunt nobody talks about */
export const takesAfter = (m, f) => { const u = R(); return u < .44 ? nature(m).c : u < .88 ? nature(f).c : pick(KEYS); };
export const he = H => H.sex === 'm' ? 'he' : 'she', him = H => H.sex === 'm' ? 'him' : 'her', his = H => H.sex === 'm' ? 'his' : 'her';
const SAY = {
  greet: { sweet: ['NAME came all this way to say hello.', 'There you are, says NAME. With HIS whole head.'], proud: ['NAME has noticed me. I may approach.', 'NAME permits me to come closer.'], shy: ['NAME looked up first. That’s new.', 'NAME came closer than yesterday.'], wild: ['NAME is here! NAME is here!', 'NAME is ready. For what? For anything.'], dreamy: ['NAME opened one eye for me. I’m honoured.', 'NAME sighed. In a friendly way.'], cheeky: ['NAME looks innocent. I’d better check my pockets.', 'Hello, NAME. What did you do?'] },
  nudge: ['Hey! I was standing there.', 'All right, NAME. All right!', 'NAME thinks I should be scratching something.'], hungry: ['NAME is asking about breakfast.', 'NAME looked in my pocket. Then at me.'],
  pillow: ['NAME put HIS head on my shoulder. I’m not going to move. Ever.', 'You’re heavy, NAME. Stay.', 'Warm breath down my neck. Good.'],
  hat: ['My hat! NAME!', 'NAME has my hat. NAME is very pleased.'], thief: ['There was one more of those a minute ago. NAME?', 'NAME is chewing. I didn’t give HIM anything.'],
  ball: ['NAME has found a toy.', 'Good shot, NAME.', 'Is this football? I think it’s football.'], zoom: ['There goes NAME!', 'NAME has remembered that HE has legs.'], rub: ['NAME has found a tree that understands HIM.', 'Poor tree.'],
  follow: ['Somebody is following me. Somebody who thinks I can’t see HIM.', 'Every time I turn round, NAME is eating grass.'], nap: ['NAME is asleep. In the middle of the day. With dignity.', 'NAME snores.'], camp: ['NAME is staying the night.', 'NAME lay down by the fire. I’m not alone tonight.'],
  sulk: ['NAME isn’t talking to me.', 'I went off with OTHER, and NAME saw it.', 'I’m looking at the back of NAME. On purpose, I think.'], sorry: ['NAME has decided to forgive me.', 'All right, says NAME. This once.'], guard: ['NAME stepped in front of me. The snake thought it over.', 'NAME put HIS foot down.'],
  tag: ['OTHER won’t be left behind.', 'OTHER is coming too, apparently.'], roll: ['The saddle is off, and NAME is having a very good roll.'], knot: ['I tied that knot properly. NAME untied it properly.'], mud: ['NAME found mud. NAME IS mud.'],
};
/** a small cloud over a horse: a heart, a carrot, sleep */
const ART = { heart: '#d9573f', zzz: '#5b6b8c', q: '#5b6b8c', note: '#c98a2a' }, TEX = {};
function sign(k) { if (TEX[k]) return TEX[k]; const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.fillStyle = 'rgba(253,246,230,.95)'; x.beginPath(); x.arc(48, 42, 32, 0, 7); x.fill(); x.beginPath(); x.arc(30, 80, 6, 0, 7); x.fill(); x.fillStyle = ART[k] || '#6b4524'; if (k === 'heart') { x.beginPath(); x.moveTo(48, 62); x.bezierCurveTo(16, 42, 28, 20, 48, 34); x.bezierCurveTo(68, 20, 80, 42, 48, 62); x.fill(); } else { x.font = `700 ${k === 'zzz' ? 30 : 42}px Georgia,serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText({ zzz: 'Zzz', q: '?', note: '♪' }[k] || k, 48, 44); } const t = TEX[k] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export class Nature {
  constructor(s) { this.s = s; this.cool = 14; this.t = 0; this.still = 0; this.signs = []; this.last = {}; }
  get herd() { return this.s.c.herd().filter(H => H.tame); }
  // ---- words ----
  say(k, H, o = {}) { const L = SAY[k], l = Array.isArray(L) ? L : L[nature(H).c]; let i = (R() * l.length) | 0; if (l.length > 1 && this.last[k + H.id] === i) i = (i + 1) % l.length; this.last[k + H.id] = i; this.s.c.toast(this.fill(l[i], H, o.other), o.ms || 3000); }
  fill(t, H, other) { return t.replace(/NAME/g, H.name).replace(/OTHER/g, other?.name || 'somebody else').replace(/\bHIS\b/g, his(H)).replace(/\bHIM\b/g, him(H)).replace(/\bHE\b/g, he(H)); }
  show(H, k, T = 2.2) { const q = this.signs.find(q => q.H === H) || (() => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: sign(k), transparent: true, depthWrite: false, fog: false })); m.layers.set(0); this.s.group.add(m); const q = { H, m }; this.signs.push(q); return q; })(); q.m.material.map = sign(k); q.t = 0; q.T = T; q.m.visible = true; }
  /** something she has found out about this horse, for good */
  learn(H, k) { if (!H?.tame || (H.kn ??= {})[k]) return false; H.kn[k] = 1; this.s.dirty = true; this.s.care.found(H, k); return true; }
  // ---- how it feels just now ----
  mood(H) {
    const n = nature(H), D = H.dirt || 0, w = this.s.c.weather; if (H.jel > .5) return ['sulk', `is not talking to me${H.jelBy ? `. I was out with ${H.jelBy}` : ''}`]; if (H.fed < .25) return ['food', 'is hungry']; if (H.itch > 0) return ['itch', H.kn?.spot ? `itches ${SPOT[n.spot][0]}` : 'itches somewhere']; if (D > .72) return ['dirt', n.c === 'proud' ? `is muddy, and mortified` : 'is muddy, and thinks it suits ' + him(H)];
    if ((H.miss || 0) > 900) return ['miss', 'missed me']; if (H.shine > .3) return ['shine', n.c === 'proud' ? 'is gleaming, and knows it' : 'is gleaming']; if (H.fed < .5) return ['food', 'could eat']; if (w.night > .6) return ['calm', 'is sleepy']; const P = this.pal(H); if (P && P.pos.distanceTo(H.pos) > 90) return ['pal', `is looking round for ${P.name}`]; return ['calm', { sweet: 'is happy that I’m here', proud: 'is satisfied, for now', shy: 'is glad it’s only me', wild: 'wants to run', dreamy: 'is thinking about something slow', cheeky: 'is planning something' }[n.c]];
  }
  pal(H) { const p = nature(H).pal; return p ? this.s.c.herd().find(q => q.id === p && q.tame) : null; }
  /** any kindness counts: it forgets that it was cross */
  kind(H, k = .5) { if (!H?.tame) return; H.miss = 0; if (H.jel > 0) { const was = H.jel; H.jel = max(0, H.jel - k); if (was > .5 && H.jel <= .5) { H.act?.k === 'sulk' && this.end(H); this.say('sorry', H); this.show(H, 'heart'); H.motion.do('nod'); } } }
  /** its favourite, or just food */
  fed(H, f) { this.kind(H, .6); if (f !== nature(H).like) return; this.learn(H, 'like'); this.s.bond.add(H, 5, 'fav', 90); this.show(H, 'heart'); this.s.c.sound.nicker(.8); }
  /** she rode or fussed over this one; whoever is close to her and could see it draws conclusions */
  chose(H) { for (const o of this.herd) if (o !== H && !o.ridden && (o.age ?? 3) >= 3 && level(o) > 0 && o.pos.distanceTo(H.pos) < 26) { const c = nature(o).c; o.jel = min(1, (o.jel || 0) + ({ proud: .8, sweet: .35, shy: .3, wild: .25, cheeky: .3, dreamy: .1 }[c])); o.jelBy = H.name; } }
  /** the tack came off: a horse rolls */
  bare(H) { if (H.act) this.end(H); H.miss = 0; setTimeout(() => { if (!H.ridden && !H.lead && !H.act && !H.saddle && this.s.c.life.flat(H)) this.give(H, { k: 'roll' }); }, 5200); }
  // ---- doing things ----
  free(H) { return H.tame && !H.wild && !H.ridden && !H.lead && !(H.flee > 0) && !H.with && !(H.away > 0) && !(H.comeT > 0) && !H.air && !(H.swim > .1) && !(H.depth > .6) && !H.act && H.rearT < 0; }
  give(H, A) { const L = this.s.c.life; if (H.task) L.end(H); A.t = 0; A.p = 0; H.act = A; H.to = null; H.arrived = 0; return A; }
  end(H) { const A = H.act; if (!A) return; H.act = null; const L = H.motion.life; L.lowW = 0; L.lieW = 0; L.nap = 0; H.sulk = 0; H.rest = 5 + R() * 8; H.spot = H.pos.clone(); if (A.hat) this.hatBack(H, A.hat); }
  go(H, x, z, stop, v = 1.6) { const dx = x - H.pos.x, dz = z - H.pos.z, d = hypot(dx, dz); return d <= stop ? null : [d > 14 ? max(v, 5) : d > 7 ? max(v, 2.9) : min(v, .4 + d * .75), atan2(dx, dz)]; }
  face(H, x, z) { const a = atan2(x - H.pos.x, z - H.pos.z); return abs(wrap(a - H.yaw)) > .10 ? [0, a] : [0, null]; }
  /** down it goes, as soon as it stands still */
  down(H) { const L = H.motion.life; if (H.speed < .04 && !H.motion.go && !L.lieW && L.lie < .02) H.motion.do('lie'); }
  near(H, d) { const m = this.s.c.me(); return hypot(H.pos.x - m.x, H.pos.z - m.z) < d; }
  /** round her and not through her, until the nose is where it wants to be: behind her, looking the way she looks */
  behind(H, back, side) {
    const M = this.s.c.rider, f = [sin(M.yaw), cos(M.yaw)], X = M.pos.x - f[0] * back * H.size + f[1] * side, Z = M.pos.z - f[1] * back * H.size - f[0] * side, ax = H.pos.x - M.pos.x, az = H.pos.z - M.pos.z, front = ax * f[0] + az * f[1], lat = ax * f[1] - az * f[0], d = hypot(X - H.pos.x, Z - H.pos.z);
    if (front > -.6 && d > 1.4) { const s = lat >= 0 ? 1 : -1, wx = M.pos.x + f[1] * s * 2.9 - f[0] * (front > .8 ? -.4 : 1.6), wz = M.pos.z - f[0] * s * 2.9 - f[1] * (front > .8 ? -.4 : 1.6); return this.go(H, wx, wz, .5, 1.7) || this.go(H, M.pos.x - f[0] * 3.6 + f[1] * s, M.pos.z - f[1] * 3.6 - f[0] * s, .3, 1.5); }
    if (d > 1.3) { const wx = X - f[0] * 1.5, wz = Z - f[1] * 1.5; if (hypot(wx - H.pos.x, wz - H.pos.z) > .7 && abs(wrap(M.yaw - H.yaw)) > .5) return this.go(H, wx, wz, .6, 1.5); } const w = this.go(H, X, Z, .16, 1.1); if (w) return d < 1 ? [w[0], M.yaw + wrap(w[1] - M.yaw) * .6] : w; return abs(wrap(M.yaw - H.yaw)) > .14 ? [0, M.yaw] : null;
  }
  /** speed and direction for a horse with something in mind; null when it is done with it */
  drive(H, dt) {
    const A = H.act; if (!A) return null; const s = this.s, c = s.c, me = c.me(), M = c.rider, L = H.motion.life, walk = c.mode() === 'walk', dm = hypot(H.pos.x - me.x, H.pos.z - me.z); A.t += dt; A.gz = 0; let q = null;
    if (A.t > (A.T || 60) || A.k !== 'tag' && A.k !== 'camp' && A.k !== 'zoom' && dm > 60) { this.end(H); return [0, null]; }
    switch (A.k) {
      case 'greet': if (!A.p) { if (!A.n) { A.n = 1; c.sound.nicker?.(max(.25, 1 - dm / 34)); this.show(H, 'heart'); } if (A.t < .9) return this.face(H, me.x, me.z); q = this.go(H, me.x, me.z, 2.3 * H.size, 2.2); if (q) return M.speed > 3 && walk ? [min(q[0], 1.4), q[1]] : q; A.p = 1; A.u = 0; H.motion.do('nod'); this.say('greet', H); s.bond.add(H, 1, 'greet', 120); } A.u += dt; if (A.u > 3.4) break; return this.face(H, me.x, me.z);
      case 'nudge': case 'thief': case 'hat': return this.push(H, A, dt, M, dm, walk);
      case 'pillow': { if (!walk || s.busy > 2) break; if (!A.p) { if (M.speed > .6) { if ((A.go = (A.go || 0) + dt) > 1.2) break; } q = this.behind(H, 1.16, .30); if (q) return q; A.p = 1; A.u = 0; this.say('pillow', H, { ms: 3600 }); } A.u += dt; if (M.speed > .4 || A.u > 13) break; L.lowW = 1; H.happy = max(H.happy || 0, 44); if (A.u > 1.6 && !A.h) { A.h = 1; s.hearts(H); s.bond.add(H, 2.5, 'pillow', 90); c.sound.breath?.(.10, .5); } return [0, null]; }
      case 'follow': { if (!walk) break; const f = c.camera.getWorldDirection(this.v ??= new THREE.Vector3()), look = ((H.pos.x - c.camera.position.x) * f.x + (H.pos.z - c.camera.position.z) * f.z) / (hypot(H.pos.x - c.camera.position.x, H.pos.z - c.camera.position.z) || 1); if (look > .72 && dm < 24) { A.gz = 1; if (dm < 15 && (A.u = (A.u || 0) + dt) > 1.6 && !A.s) { A.s = 1; this.say('follow', H, { ms: 3800 }); s.bond.add(H, 1.5, 'follow', 200); } return [0, null]; } return this.go(H, me.x, me.z, 6.2, 1.5) || (A.gz = 1, [0, null]); }
      case 'ball': return this.ball(H, A, dt);
      case 'zoom': { if (!A.p) { A.p = 1; A.x = H.pos.x; A.z = H.pos.z; A.s = R() < .5 ? -1 : 1; A.n = .8; A.T = 9 + R() * 5; if (dm < 30) this.say('zoom', H); c.sound.whinny(.5 * max(0, 1 - dm / 60)); } const out = offshore(H.pos.x, H.pos.z), far = hypot(H.pos.x - A.x, H.pos.z - A.z); let d = H.yaw + A.s * .8 + .5 * sin(A.t * 1.6); if (out > -10 || fresh(H.pos.x, H.pos.z) < 4 || far > 24) d = atan2(A.x - H.pos.x, A.z - H.pos.z); if (H.speed > 4.4 && (A.n -= dt) < 0) { A.n = 1.5 + R() * 2; H.air = true; H.vy = 2.2; H.buckS = R() < .5 ? 1 : -1; A.b = .5; } H.buck = A.b > 0 ? sin(min(1, (A.b -= dt) / .5) * PI) * .8 : 0; if (A.t > A.T - .1) { H.buck = 0; c.sound.snort(); } return [8.8, d]; }
      case 'rub': return this.rub(H, A, dt, dm);
      case 'drink': { q = !A.p && this.go(H, A.x, A.z, .5, 1.6); if (q) return q; if (!A.p) { A.p = 1; A.u = 0; } A.u += dt; const w = this.face(H, A.wx, A.wz); if (w[1] !== null && A.u < 4) return w; A.gz = 1; if (A.u > 2.5 && (A.n = (A.n || 0) - dt) < 0) { A.n = 1.3; const n = H.head.getWorldPosition(this.v ??= new THREE.Vector3()), S = c.surface(A.wx, A.wz); if (S.water > -9) { c.rings?.add(H.pos.x + sin(H.yaw) * 1.75, H.pos.z + cos(H.yaw) * 1.75, .25, .8, 1.2); if (dm < 14) c.sound.burst(700, .12, .05, 'bandpass', 2, 420); } void n; } if (A.u > 13) break; return [0, null]; }
      case 'nap': if (!A.p) { A.p = 1; A.n = 5; } this.down(H); L.nap = A.t > 6 ? 1 : 0; if (A.t > 5 && !A.s && dm < 12) { A.s = 1; this.say('nap', H); } if ((A.n -= dt) < 0 && dm < 26) { A.n = 6; this.show(H, 'zzz', 2.6); if (dm < 10) c.sound.breath?.(.10, .9); } if (A.t > A.T - .2) break; return [0, null];
      case 'camp': { if (!A.p) { q = this.go(H, A.x, A.z, .55, 1.6); if (q) return q; if (abs(wrap(A.y - H.yaw)) > .16 && (A.u = (A.u || 0) + dt) < 5) return [0, A.y]; A.p = 1; if (dm < 16) this.say('camp', H, { ms: 3800 }); s.bond.add(H, 3, 'camp', 400); this.learn(H, 'camp'); } this.down(H); L.nap = A.t > 20 ? 1 : 0; if (c.weather.night < .25 && !s.rest) break; return [0, null]; }
      case 'roll': if (!A.p) { A.p = 1; H.motion.do('paw', { len: 2.6 }); } if (A.t < 2.8) return [0, null]; if (A.p < 2) { A.p = 2; H.motion.do('roll'); if (dm < 22) this.say('roll', H, { ms: 3600 }); } if (A.t > 5 && !L.lieW && L.lie < .02) break; return [0, null];
      case 'sulk': { if (!(H.jel > .5) || dm > 11) break; H.sulk = 1; if (!A.s && A.t > .8) { A.s = 1; this.say('sulk', H, { other: { name: H.jelBy }, ms: 3400 }); this.learn(H, 'char'); } return [0, dm < 7 ? atan2(H.pos.x - me.x, H.pos.z - me.z) : null]; }
      case 'guard': { const k = A.snake; if (k.dead || k.gone || A.p && A.t > A.p + 2) break; const mx = k.p.x + (me.x - k.p.x) * .45, mz = k.p.z + (me.z - k.p.z) * .45; q = !A.p && this.go(H, mx, mz, 1.3, 5); if (q) return [max(q[0], 3), q[1]]; if (!A.p) { A.p = A.t; H.motion.do('stamp'); c.sound.thud(); c.sound.snort(); k.want = 0; k.coil = min(k.coil || 0, .3); k.hit = 9; k.dir = atan2(k.p.x - me.x, k.p.z - me.z); k.t = 12; k.v = 1.6; this.say('guard', H, { ms: 3600 }); s.bond.add(H, 3, 'guard', 120); } return this.face(H, k.p.x, k.p.z); }
      case 'tag': { const o = c.ridden(); if (!o) { if ((A.u = (A.u || 0) + dt) > 6 || dm < 5) break; return this.go(H, me.x, me.z, 5, 3) || [0, null]; } A.u = 0; const e = A.s * 3.2, x = o.pos.x + cos(o.yaw) * e - sin(o.yaw) * 4.5, z = o.pos.z - sin(o.yaw) * e - cos(o.yaw) * 4.5, d = hypot(x - H.pos.x, z - H.pos.z); if (d < 2) return [o.speed * .98, o.yaw]; return [min(11, o.speed + (d - 1.5) * .7 + .4), atan2(x - H.pos.x, z - H.pos.z)]; }
      case 'shy': H.sulk = 0; if (A.t < .9) return [3.4, A.d]; if (A.t < 3) return this.face(H, A.x, A.z); break;
      case 'trick': return this.trick(H, A, dt, me);
      case 'wake': { if (!A.p) { A.p = 1; } L.lowW = s.rest ? 1 : A.t < 3 ? 1 : 0; if (!s.rest && A.t > 5) break; return this.face(H, me.x, me.z); }
      default:
    } this.end(H); return [0, null];
  }
  /** a nose between the shoulder blades. Some only want attention, some want what is in the bag, and one wants the hat */
  push(H, A, dt, M, dm, walk) {
    const s = this.s, c = s.c; if (A.hat) return this.withHat(H, A, dt, M, dm, walk); if (!walk || s.busy > 2 || s.aiming || s.fish.on) { this.end(H); return [0, null]; }
    if (!A.p) { if (M.speed > 1 && (A.go = (A.go || 0) + dt) > 1.4) { this.end(H); return [0, null]; } const q = this.behind(H, 1.62, A.k === 'thief' ? .26 : 0); if (q) return q; A.p = 1; A.u = 0; H.motion.do('nudge'); } const was = A.u; A.u += dt;
    if (was < .52 && A.u >= .52) { const f = [sin(M.yaw), cos(M.yaw)]; M.lkV = (M.lkV || 0) + (A.k === 'nudge' ? 2.6 : .7); this.shove = A.k === 'nudge' ? .30 : 0; this.sx = f[0]; this.sz = f[1]; c.sound.burst(300, .07, .12, 'lowpass', 1, 140);
      if (A.k === 'nudge') { c.sound.snort(); c.input.rumble(.4, 110); this.say(H.fed < .35 ? 'hungry' : 'nudge', H); s.bond.add(H, 1, 'nudge', 60); }
      else if (A.k === 'thief') { const k = ['carrot', 'banana', 'corn'].filter(k => s.items[k] > 1).sort((a, b) => (b === nature(H).like) - (a === nature(H).like))[0]; if (k) { s.items[k]--; s.dirty = true; H.fed = min(1, H.fed + .2); c.sound.munch(); this.say('thief', H, { ms: 3600 }); this.learn(H, 'char'); s.deeds.hit('thief'); } }
      else if (s.hatted && M.hat.visible && !s.rest) { this.takeHat(H, A); return [0, null]; } }
    if (A.u > 1.7) { this.end(H); H.arrived = 3; } return [0, null];
  }
  takeHat(H, A) { const s = this.s, M = s.c.rider, h = A.hat = M.hat.clone(); h.visible = true; h.matrixAutoUpdate = false; h.traverse(o => { o.visible = true; }); this.s.group.add(h); M.hat.visible = false; A.u = 0; A.q = 0; A.T = 90; const a = M.yaw + PI + (R() < .5 ? -1 : 1) * .9; A.x = M.pos.x + sin(a) * 9; A.z = M.pos.z + cos(a) * 9; A.dodge = 2; s.c.sound.rustle(); this.say('hat', H, { ms: 3400 }); this.learn(H, 'char'); }
  /** the hat hangs from its teeth */
  carry(H, h) { const m = (this.hm ??= new THREE.Matrix4()).multiplyMatrices(H.head.matrixWorld, H.headInv); h.matrix.copy(m).multiply(this.hb ??= new THREE.Matrix4().compose(new THREE.Vector3(.02, 1.47, 1.60), new THREE.Quaternion().setFromEuler(new THREE.Euler(1.75, .2, .35)), new THREE.Vector3(1, 1, 1))); h.matrixWorldNeedsUpdate = true; }
  withHat(H, A, dt, M, dm, walk) {
    const c = this.s.c; A.u += dt; if (!walk || this.s.rest) { this.end(H); return [0, null]; } if (A.p === 1) { const q = this.go(H, A.x, A.z, 1, 4.6); if (q && A.u < 7) return [4.6, q[1]]; A.p = 2; A.u = 0; } if (A.p === 2) { if (A.u > .8 && !A.n) { A.n = 1; H.motion.do('shake'); } if (dm < 3.4 && M.speed > 2 && A.dodge-- > 0) { const a = atan2(H.pos.x - M.pos.x, H.pos.z - M.pos.z) + (R() - .5) * 1.4; A.x = H.pos.x + sin(a) * 7; A.z = H.pos.z + cos(a) * 7; A.p = 1; A.u = 0; A.n = 0; c.sound.whinny(.4); return [4.6, a]; } if (dm < 2.1 * H.size) { this.end(H); H.arrived = 5; return [0, null]; } if (A.u > 14) A.p = 3; return this.face(H, M.pos.x, M.pos.z); }
    const q = this.go(H, M.pos.x, M.pos.z, 1.9, 1.7); if (q) return q; this.end(H); H.arrived = 5; return [0, null];
  }
  hatBack(H, h) { const s = this.s, c = s.c; h.removeFromParent(); c.rider.hat.visible = !s.rest; c.sound.rustle(); c.toast(`Thank you, ${H.name}. It’s a bit wet now.`, 3000); s.deeds.hit('thief'); s.bond.add(H, 2, 'hat', 60); }
  /** a coconut is also a ball */
  ball(H, A, dt) {
    const s = this.s, c = s.c; if (A.m) { const q = (s.nuts || []).find(n => n.m === A.m), l = s.toss.live.find(n => n.m === A.m); if (!q && !l) { this.end(H); return [0, null]; } const x = q ? q.x : l.p.x, z = q ? q.z : l.p.z; if (offshore(x, z) > -2) { this.end(H); return [0, null]; } if (A.w) { A.w -= dt; if (A.w > 0) return this.face(H, x, z); A.w = 0; }
      const w = this.go(H, x, z, 1.62 * H.size, A.n ? 4.2 : 1.8); if (w && A.t < 40) return l && w[0] < 2 ? [1.2, w[1]] : w; const f = this.face(H, x, z); if (f[1] !== null && abs(wrap(f[1] - H.yaw)) > .3) return f; if (!q) return [0, null]; if (!A.g) { A.g = .001; H.motion.do('nudge', { len: 1.1 }); } A.g += dt; if (A.g < .5) return [0, null];
      A.g = 0; A.n = (A.n || 0) + 1; const a = H.yaw + (R() - .5) * .5, v = 3.4 + R() * 1.8; s.nuts.splice(s.nuts.indexOf(q), 1); s.toss.kick(q, new THREE.Vector3(sin(a) * v, 1.8 + R(), cos(a) * v)); A.w = .7; if (A.n === 1) { if (this.near(H, 24)) this.say('ball', H); this.learn(H, 'ball'); } if (A.n > 3 + R() * 3) { this.end(H); H.arrived = 2; if (R() < .5) H.motion.do('nod'); } return [0, null]; } this.end(H); return [0, null];
  }
  /** a palm is a very big brush */
  rub(H, A, dt, dm) { const s = this.s, o = A.o; if (!o.tree || o.tree.cut) { this.end(H); return [0, null]; } A.thru = hypot(A.x - H.pos.x, A.z - H.pos.z) < 1.5 ? 1 : 0; const q = !A.p && this.go(H, A.x, A.z, .32, 1.6); if (q) return hypot(A.x - H.pos.x, A.z - H.pos.z) < 1.2 ? [q[0], A.y + wrap(q[1] - A.y) * .5] : q; if (!A.p) { if (abs(wrap(A.y - H.yaw)) > .16 && (A.u = (A.u || 0) + dt) < 4) return [0, A.y]; A.p = 1; A.u = 0; H.motion.do('rub', { len: 6.5 }); if (dm < 20) this.say('rub', H); this.learn(H, 'rub'); } A.u += dt; if ((A.n = (A.n || 0) - dt) < 0 && A.u < 6) { A.n = 1.25; if (dm < 40) { s.shiver(o, o.tree); s.c.sound.rustle(); } H.dirt = max(.1, H.dirt - .05); if (R() < .16) s.nutsDown(o, 1); } if (A.u > 7) { this.end(H); return [0, null]; } H.happy = max(H.happy || 0, 44); return [0, null]; }
  /** things she has taught it. A: { k: 'trick', n: which } */
  trick(H, A, dt, me) {
    const c = this.s.c, L = H.motion.life; if (!A.p) { A.p = 1; A.u = 0; const D = { yes: 'nod', no: 'no', hand: 'hand', smile: 'smile' }[A.n]; if (D) H.motion.do(D); if (A.n === 'rear') { H.rear(); c.sound.whinny(.8); } if (A.n === 'lie') H.motion.do('lie'); A.T = { lie: 26, spin: 4.2, bow: 4.6, rear: 3.2, hug: 8 }[A.n] || 3.2; A.y = H.yaw; c.sound.snort(); }
    A.u += dt; if (A.n === 'spin') { if (A.u > 3.6) { this.end(H); return [0, null]; } return [.32, H.yaw + 1.3]; } if (A.n === 'bow') { L.bowW = A.u < 3.2 ? 1 : 0; L.lowW = A.u < 3 ? .5 : 0; } if (A.n === 'hug') { const q = A.u < 5 && this.go(H, me.x, me.z, 1.12 * H.size, 1.1); if (q) return q; L.lowW = A.u < 6.5 ? 1 : 0; if (!A.h && A.u > 1.6) { A.h = 1; this.s.hearts(H); } } if (A.t > A.T) { L.bowW = 0; this.end(H); H.arrived = 4; } return A.n === 'hug' ? this.face(H, me.x, me.z) : [0, null];
  }
  // ---- what comes into its head ----
  /** somewhere to drink within a short walk */
  water(H) { const x0 = H.pos.x, z0 = H.pos.z; if (fresh(x0, z0) > 55) return null; const a0 = R() * 6.283; for (let r = 2; r < 44; r += 1.5) for (let i = 0; i < 18; i++) { const a = a0 + i * .349, x = x0 + cos(a) * r, z = z0 + sin(a) * r; if (fresh(x, z) < .15) { const b = max(0, r - 1.9); return { x: x0 + cos(a) * b, z: z0 + sin(a) * b, wx: x0 + cos(a) * (r + 1), wz: z0 + sin(a) * (r + 1) }; } } return null; }
  tree(H) { let b = null, bd = 15; for (const o of this.s.c.solids) { if (!o.tree || o.tree.cut || o.tree.rope || o.tree.kit) continue; const d = hypot(o.x - H.pos.x, o.z - H.pos.z); if (d < bd && offshore(o.x, o.z) < -8) { bd = d; b = o; } } if (!b) return null; const y = R() * 6.283, sd = R() < .5 ? -1 : 1, t = this.s.stemAt(b, height(b.x, b.z) + 1.15) || b, k = .36 * H.size + (t.r || .12), bk = -.52 * H.size; return { o: b, y, x: t.x - (cos(y) * sd * k + sin(y) * bk), z: t.z - (-sin(y) * sd * k + cos(y) * bk) }; }
  think(H) {
    const s = this.s, c = s.c, n = nature(H), W = CHAR[n.c][3], M = c.rider, me = c.me(), d = hypot(H.pos.x - me.x, H.pos.z - me.z), walk = c.mode() === 'walk', night = c.weather.night, calm = walk && this.still > 5 && !s.busy && !s.aiming && !s.fish.on && !s.ranch.mode && !s.leads.active.length, reach = !H.pen || H.pen === s.ranch.pen(me), foal = (H.age ?? 3) < 3, L = [], add = (k, w, f = () => ({ k })) => w > 0 && L.push([w, f]);
    if (H.jel > .5 && d < 8 && walk) return this.give(H, { k: 'sulk', T: 16 });
    if (night > .55) { const b = !H.pen && level(H) > 0 && s.builds.find(b => ['fire', 'bed', 'tent', 'shelter'].includes(b.id) && hypot(b.x - H.pos.x, b.z - H.pos.z) < 55 && hypot(b.x - me.x, b.z - me.z) < 30); if (b && this.herd.filter(o => o.act?.k === 'camp').length < 4) { const p = this.bedSpot(b, H); if (p) return this.give(H, { k: 'camp', T: 900, ...p }); } }
    if (calm && reach && d < 18 && level(H) > 0) { add('pillow', (W.pillow || 0) * (level(H) > 1 ? 1 : .4) + (level(H) > 2 ? 1 : 0)); add('nudge', (W.nudge || 0) + (H.fed < .35 ? 5 : 0) + ((H.miss || 0) > 200 ? 1 : 0)); if (s.hatted && M.hat.visible && this.still > 7 && !(this.hatT > c.time())) add('hat', W.hat || 0, () => { this.hatT = c.time() + 420; return { k: 'hat' }; }); if (['carrot', 'banana', 'corn'].some(k => s.items[k] > 1) && !(this.thT > c.time())) add('thief', W.thief || 0, () => { this.thT = c.time() + 300; return { k: 'thief' }; }); }
    if (walk && !H.pen && d > 9 && d < 30 && M.speed > .5) add('follow', (W.follow || 0) * 1.6, () => ({ k: 'follow', T: 44 }));
    if (d < 40 && !foal) { const q = this.s.nuts?.find(n => n.k !== 'stone' && hypot(n.x - H.pos.x, n.z - H.pos.z) < 15 && offshore(n.x, n.z) < -5); if (q && !H.pen) add('ball', W.ball || (n.c === 'sweet' ? .3 : 0), () => ({ k: 'ball', m: q.m, T: 50 })); } if (foal || W.zoom || c.weather.tod < .36) add('zoom', !H.pen && night < .4 && !(H.zoomT > c.time()) ? (foal ? 5 : W.zoom || .4) : 0, () => { H.zoomT = c.time() + 160; return { k: 'zoom', T: 13 }; });
    if (d < 45 && !(H.rubT > c.time()) && !H.saddle) { const T = this.tree(H); if (T && !H.pen) add('rub', (W.rub || .5) + (H.dirt > .6 ? 1 : 0), () => { H.rubT = c.time() + 240; return { k: 'rub', T: 34, ...T }; }); }
    if (!H.pen && !(H.drT > c.time())) { const w = this.water(H); if (w) add('drink', (W.drink || .5) + (c.weather.rain < .3 ? .5 : 0), () => { H.drT = c.time() + 220; return { k: 'drink', T: 50, ...w }; }); } if (c.life.flat(H) && !H.saddle && c.weather.rain < .5) add('nap', (W.nap || .15) * (night > .5 ? 2 : 1), () => ({ k: 'nap', T: 26 + R() * 20 }));
    add('none', 2.2, () => null); let u = R() * L.reduce((a, q) => a + q[0], 0); for (const [w, f] of L) if ((u -= w) <= 0) { const A = f(); return A ? this.give(H, { T: 40, ...A }) : null; } return null;
  }
  /** a place by the fire, or by her bed, where nobody lies yet */
  bedSpot(b, H) { const c = this.s.c, base = b.yaw || 0; for (let i = 0; i < 14; i++) { const a = base + 1.9 + i * .62, r = (b.id === 'tent' || b.id === 'shelter' ? 4.3 : 3.5) + (i > 9 ? 1.4 : 0), x = b.x + sin(a) * r, z = b.z + cos(a) * r; if (offshore(x, z) > -5 || abs(height(x, z) - height(b.x, b.z)) > .7 || c.solids.some(o => hypot(o.x - x, o.z - z) < o.r + 1.2) || this.s.builds.some(q => q !== b && hypot(q.x - x, q.z - z) < 2.4) || this.herd.some(o => o !== H && hypot((o.act?.k === 'camp' ? o.act.x : o.pos.x) - x, (o.act?.k === 'camp' ? o.act.z : o.pos.z) - z) < 2.8)) continue; return { x, z, y: a + PI / 2 + (R() - .5) * .5 }; } return null; }
  /** what it cannot stand, and whether it is right there */
  scare(H, dt) {
    if ((H.fearT = (H.fearT ?? 20 + R() * 40) - dt) > 0 || level(H) > 2 || H.air || H.swim > .1 || H.act && !['follow', 'rub', 'drink'].includes(H.act.k)) return; H.fearT = 1; const s = this.s, c = s.c, f = nature(H).fear, x = H.pos.x + sin(H.yaw) * 1.4, z = H.pos.z + cos(H.yaw) * 1.4; let q = null; const nr = (l, r, at) => { for (const o of l) { const p = at(o); if (p && hypot(p.x - x, p.z - z) < r) { q = p; return; } } };
    if (f === 'crab') nr(c.wild.crabs, 3, o => o.off ? null : o.p); else if (f === 'bird') nr(c.animals().gulls, 6, o => o.stand && !o.up ? o.p : null); else if (f === 'goat') nr(c.animals().goats, 3.4, o => o.dead ? null : o.pos); else if (f === 'tent') nr(s.builds, 4.5, o => o.id === 'tent' ? o : null); else if (f === 'fire') nr(s.builds, 4, o => o.id === 'fire' && o.fuel > 0 ? o : null); else if (c.weather.wet > .5 && offshore(x, z) < -30 && R() < .06) q = { x, z };
    if (!q) return; H.fearT = 75 + R() * 60; const away = atan2(H.pos.x - q.x, H.pos.z - q.z), d = hypot(H.pos.x - c.me().x, H.pos.z - c.me().z); c.sound.snort(); this.show(H, '!', 1.4);
    if (H.ridden) { H.speed *= .55; H.yaw += wrap(away - H.yaw) * .22; c.input.rumble(.4, 160); c.jolt(.25); } else this.give(H, { k: 'shy', T: 4, d: away, x: q.x, z: q.z }); H.motion.life.alert = 1; if (d < 16) { if (this.learn(H, 'fear')) s.c.toast(`${FEAR[f][1]} ${H.name} doesn’t trust it.`, 3200); else if (R() < .4) s.c.toast(FEAR[f][1], 1800); }
  }
  update(dt, t) {
    const s = this.s, c = s.c, me = c.me(), M = c.rider, walk = c.mode() === 'walk', rid = c.ridden(), on = c.playing() && !s.rest; this.still = walk && on && M.speed < .25 && !(s.busy > .6) ? this.still + dt : 0; if (this.shove > 0) { const k = min(this.shove, dt * 1.1); this.shove -= k; M.pos.x += this.sx * k; M.pos.z += this.sz * k; }
    for (const H of this.herd) { const d = hypot(H.pos.x - me.x, H.pos.z - me.z); H.miss = d < 7 ? max(0, (H.miss || 0) - dt * 4) : (H.miss || 0) + dt; H.jel = max(0, (H.jel || 0) - dt / 420); if (H.ridden) { H.miss = 0; H.jel = 0; } H.shine = max(0, (H.shine || 0) - dt / 1500 - (H.dirt > .5 ? dt / 60 : 0)); if (H.itch > 0) H.itch -= dt; else if ((H.itT = (H.itT ?? 120 + R() * 200) - dt) < 0) { H.itT = 300 + R() * 300; H.itch = 160; } if (H.act?.hat) this.carry(H, H.act.hat); if (on) this.scare(H, dt); }
    if (rid !== this.rid) { if (rid && rid.tame) { this.chose(rid); const P = this.pal(rid); this.tagW = P && level(P) > 1 && level(rid) > 0 ? 3 + R() * 4 : 0; } this.rid = rid; }
    if (on && rid && this.tagW > 0) { const P = this.pal(rid); if (P && this.free(P) && !P.pen && P.pos.distanceTo(rid.pos) < 60 && rid.speed > 1.5 && (this.tagW -= dt) <= 0 && !s.rides.run) { this.give(P, { k: 'tag', T: 240, s: R() < .5 ? -1 : 1 }); c.sound.whinny(.7); setTimeout(() => c.sound.whinny(.45), 900); this.say('tag', rid, { other: P, ms: 3000 }); this.learn(rid, 'pal'); this.learn(P, 'pal'); } }
    // a horse that knows her stands between her and a snake
    if (on && walk && (this.sn = (this.sn || 0) - dt) < 0) { this.sn = .4; const k = c.wild.snakes.find(k => !k.dead && !k.gone && !(k.hit > 0) && hypot(k.p.x - me.x, k.p.z - me.z) < 5.5); if (k) { const H = this.herd.filter(H => this.free(H) && !H.pen && level(H) > 1 && nature(H).c !== 'shy' && H.pos.distanceTo(me) < 16).sort((a, b) => a.pos.distanceTo(me) - b.pos.distanceTo(me))[0]; if (H) this.give(H, { k: 'guard', snake: k, T: 12 }); } }
    if (on) { for (const H of this.herd) if (H.miss > 100 && walk && this.free(H) && level(H) > 0 && H.pos.distanceTo(me) < 24 && !(H.jel > .5) && (!H.pen || H.pen === s.ranch.pen(me)) && !s.leads.active.length && !this.herd.some(o => o.act?.k === 'greet')) { this.give(H, { k: 'greet', T: 22 }); H.miss = 40; break; }
      if ((this.cool -= dt) < 0) { this.cool = 5 + R() * 7; const L = this.herd.filter(H => this.free(H) && !(H.arrived > 0) && H.speed < .7 && H.pos.distanceTo(me) < 70); if (L.length) { const near = L.filter(H => H.pos.distanceTo(me) < 20), H = near.length && R() < .7 ? pick(near) : pick(L); this.think(H); } } }
    // the thief also undoes knots
    for (const l of s.leads.list || []) { const H = l.A; if (!H.neck || !l.tie) continue; if (H.tame && nature(H).c === 'cheeky') { l.kt = (l.kt || 0) + dt; if (l.kt > 55) { l.kt = 0; s.leads.free(l, true); this.say('knot', H, { ms: 3800 }); this.learn(H, 'char'); break; } } }
    const cam = c.camera.position; for (const q of this.signs) { if (!q.m.visible) continue; q.t += dt; if (q.t > q.T || !q.H.root.visible) { q.m.visible = false; continue; } const k = min(1, q.t * 5) * min(1, (q.T - q.t) * 4), H = q.H, h = H.head.getWorldPosition(this.hv ??= new THREE.Vector3()), z = clampS(h.distanceTo(cam) * .055); q.m.position.set(h.x + .2, h.y + .55 + .06 * sin(q.t * 3), h.z); q.m.scale.setScalar(z * (.6 + .4 * k)); q.m.material.opacity = k; }
  }
  // ---- the night, and the morning after ----
  /** who lies by her when she wakes, and who stands over her */
  morning(b) {
    const c = this.s.c, L = this.herd.filter(H => !H.pen && !H.lead && level(H) > 0 && (H.act?.k === 'camp' || H.pos.distanceTo(new THREE.Vector3(b.x, H.pos.y, b.z)) < 70)).sort((x, y) => (y.bond || 0) - (x.bond || 0)).slice(0, 3); let first = null; for (const H of L) { const p = c.sights.cave.inside(b.x, b.z) ? null : this.bedSpot(b, H); if (H.act) this.end(H); if (!p) continue; H.pos.set(p.x, height(p.x, p.z), p.z); H.yaw = p.y; H.speed = 0; H.graze = 0; H.motion.life.lie = 0; if (!first) { first = H; const a = b.yaw + .5, x = b.x + sin(a) * 1.75, z = b.z + cos(a) * 1.75; if (abs(height(x, z) - height(b.x, b.z)) < .5 && ['bed', 'rock'].includes(b.id)) { H.pos.set(x, height(x, z), z); H.yaw = atan2(b.x - x, b.z - z); this.give(H, { k: 'wake', T: 40 }); } } else { const A = this.give(H, { k: 'nap', T: 30 }); A.p = 1; A.n = 5; H.motion.life.lieW = 1; H.motion.life.lie = 1; } } return first;
  }
  /** once she has her eyes open */
  woke(H) { if (!H) return; const c = this.s.c; c.sound.nicker?.(.9); this.s.hearts(H); this.s.bond.add(H, 3, 'morning', 300); c.toast(this.fill(pick({ sweet: ['Warm breath on my face. Good morning, NAME.'], proud: ['NAME has been waiting. NAME would like that noted.'], shy: ['NAME stood here all night. HE jumped when I looked.'], wild: ['Up! Up! says NAME. It’s light!'], dreamy: ['NAME yawned at me. I yawned back.'], cheeky: ['NAME ate part of my pillow.'] }[nature(H).c]), H), 4200); }
}
const clampS = x => min(1.1, max(.34, x));
