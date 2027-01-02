// Salt rocks: white lumps the sea leaves behind above the tide line. Put one down near the horses and they come to lick it.
// Nobody needs it. But for a whole day a horse that has had some gallops in longer, faster bursts, and the rock gets smaller until there is none.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore, fresh, shoreR } from './island.js';
import { boulder } from './rock.js';
import { SEAT, WAYS, shore } from './springbed.js';
import { nature } from './nature.js';
const { sin, cos, min, max, abs, hypot, atan2 } = Math, rr = (a, b) => a + Math.random() * (b - a), SPOTS = [2.09, 2.99, 3.94, 4.46, 5.36], R0 = .125, FULL = 9, GO = 1800, BACK = 3; // licks in a rock, seconds of go (a whole day), days until the sea has made a new one
const NOSE = [-.168, 1.530]; // measured on the drawn face, grown and foal
export const salted = (H, t) => H.salted > t;
export class Salt {
  constructor(s) { this.s = s; this.c = s.c; this.gone = {}; this.left = []; this.L = null; this.tk = 0; }
  shape() {
    if (this.geo) return this.geo; const L = []; for (const [seed, r, x, y, z] of [[7, R0, 0, .062, 0], [21, .050, .125, .020, .05], [33, .036, -.10, .012, .10]]) L.push(boulder(seed, { detail: 3, n: 9, flat: .86, rough: .16 }).scale(r, r, r).translate(x, y, z)); const g = mergeGeometries(L), p = g.attributes.position, C = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = sin(x * 47 + z * 31) * cos(y * 53 + x * 19), v = sin(y * 34 + n * 1.4 + x * 9) * .5 + .5, k = .60 + .13 * n + .10 * v, w = min(1, max(0, .7 - y * 10)); C.push(k * (1 - .22 * w), k * (.86 - .16 * (1 - v) - .22 * w), k * (.82 - .20 * (1 - v) - .30 * w)); } /* pink veins, sand at the foot */ g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return this.geo = g;
  }
  get mat() { return this.m ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .36 }); }
  // ---- along the shore ----
  /** once, when everything else has its place */
  lay() { this.L = SPOTS.map((a0, i) => { for (let k = 0; k < 60; k++) { const a = a0 + (k % 9 - 4) * .035, r = shoreR(a) - 6.5 - (k / 9 | 0) * 1.1, x = cos(a) * r, z = sin(a) * r, o = offshore(x, z); if (o > -5 || o < -17 || fresh(x, z) < 4 || this.c.solids.some(q => hypot(q.x - x, q.z - z) < q.r + .9)) continue; const m = this.s.mesh(this.shape(), this.mat); m.position.set(x, height(x, z) - .03, z); m.rotation.y = i * 2.1; m.scale.setScalar(1 + .12 * sin(i * 5)); return { i, x, z, m }; } return null; }).filter(Boolean); if (this.X) this.L.push(...this.X); }
  /** round the warm spring the water leaves some behind as well: clear of where anybody walks, sits or lies. B: springbed.js */
  strew(B) {
    const L = [], off = (a, b) => abs(atan2(sin(a - b), cos(a - b))), C = []; for (let i = 0; i < 180; i++) { const a = i / 90 * Math.PI, e = .42 + .3 * (i % 3) / 2, r = shore(a) + e, u = sin(a) * r, v = cos(a) * r; if (off(a, SEAT) < .5 || off(a, B.out) < .2 || WAYS.some(w => off(a, w) < .22)) continue; C.push({ a, u, v, k: min(1.1, ...B.solid.map(([x, z, s]) => hypot(u - x, v - z) - s), ...B.bowls.map(b => hypot(u - b.u, v - b.v) - b.R), hypot(u - B.seat[0], v - B.seat[1]) - .5, hypot(u - B.warm[0], v - B.warm[1]) - .5) }); }
    for (let n = 0; n < 3; n++) { const q = C.filter(q => q.k > .28).map(q => [min(q.k, .8) + .35 * min(2, ...L.map(l => hypot(l.u - q.u, l.v - q.v))), q]).sort((x, y) => y[0] - x[0])[0]?.[1]; if (!q) break; const [x, z] = B.world(q.u, q.v), g = this.s.mesh(this.shape(), this.mat); g.position.set(x, height(x, z) - .02, z); g.rotation.y = q.a * 3; g.scale.setScalar(1 + .14 * n); L.push({ i: 10 + n, u: q.u, v: q.v, x, z, m: g, warm: 1 }); } this.X = L; if (this.L) this.L.push(...L);
  }
  here(q) { return !(this.gone[q.i] > this.s.diary.page.n); }
  actions(near, R) {
    const s = this.s, c = this.c; for (const q of this.L || []) if (this.here(q)) near(q.x, q.z, 1.8, 'Take the salt rock', () => { s.busy = .5; s.hands.take(q.x, q.m.position.y + .15, q.z, () => { this.gone[q.i] = s.diary.page.n + BACK; s.add('salt', 1); s.log('salt'); c.sound.burst(620, .10, .2, 'bandpass', 1.4, 300); if (q.warm && !s.flags.saltwarm) { s.flag('saltwarm'); s.flag('salted'); c.toast('Salt, just lying here. So that’s what all the hoofprints are about.', 4600); } else if (!s.flags.salted) { s.flag('salted'); c.toast('Salt! The horses would like that. I’ll put it where they graze.', 5200); } }); });
    const b = s.builds.find(b => b.id === 'salt' && hypot(b.x - R.x, b.z - R.z) < 1.8); if (b && !this.busy(b)) { near(b.x, b.z, 1.8, 'Take the salt along', () => { s.busy = .5; s.hands.take(b.x, b.G.position.y + .15, b.z, () => { this.left.push(b.fuel); this.drop(b); s.add('salt', 1); }); }); const e = s.lastNear?.(); if (e?.label === 'Take the salt along') { e.d += .8; e.weak = 1; } return; }
  }
  /** choosing the place, the way fences are built: it shows in front of her until she likes it */
  spot() { const c = this.c, R = c.rider, x = R.pos.x + sin(R.yaw) * 1.25, z = R.pos.z + cos(R.yaw) * 1.25; return { x, z, yaw: R.yaw, why: offshore(x, z) > -5 || fresh(x, z) < 1.2 ? 'Too close to the water.' : c.solids.some(o => o.r > 0 && hypot(o.x - x, o.z - z) < o.r + .4) ? 'Something is in the way.' : this.s.builds.some(b => b.id === 'salt' && hypot(b.x - x, b.z - z) < 12) ? 'There is one here already.' : '' }; }
  action() { const s = this.s, c = this.c; return { d: 0, label: 'Put it here', run: () => { const p = this.spot(), y = height(p.x, p.z); if (p.why) return c.toast(p.why, 2400); s.ranch.stop(); s.busy = .5; s.hands.take(p.x, y + .15, p.z, () => { if (!s.bring('salt', 1)) return; s.items.salt--; s.dirty = true; s.place('salt', p.x, p.z, p.yaw, FULL); c.sound.thud(); this.put(s.builds.at(-1)); s.save(); if (!c.herd().some(H => H.tame && hypot(H.pos.x - p.x, H.pos.z - p.z) < 45)) c.toast('Now a horse would be good.', 2600); }); } }; }
  show() {
    const on = this.s.ranch.mode === 'salt'; if (on && !(this.s.got('salt') > 0)) return this.s.ranch.stop(); if (!on) { if (this.ghost) this.ghost.visible = false; return; }
    if (!this.ghost) { const m = new THREE.MeshBasicMaterial({ transparent: true, opacity: .62, depthWrite: false }), G = this.ghost = new THREE.Group(); G.add(new THREE.Mesh(this.shape(), m), new THREE.Mesh(new THREE.TorusGeometry(.36, .022, 8, 36).rotateX(Math.PI / 2).translate(0, .04, 0), m)); G.m = m; this.s.group.add(G); }
    const p = this.spot(), G = this.ghost; G.visible = true; G.position.set(p.x, height(p.x, p.z), p.z); G.rotation.y = p.yaw; G.m.color.set(p.why ? '#e2573f' : '#f3c75f');
  }
  // ---- where she has put one ----
  busy(b) { return this.c.herd().some(H => H.act?.salt === b); }
  build(b, G, put) { b.fuel = !b.fuel || b.fuel > FULL ? FULL : b.fuel; if (this.left.length) b.fuel = this.left.pop(); b.rock = put(this.shape(), this.mat); this.size(b); this.c.solids.push(b.solid = { x: b.x, z: b.z, r: .16 }); }
  size(b) { const k = .42 + .58 * b.fuel / FULL; b.rock.scale.set(k, k * (.82 + .18 * b.fuel / FULL), k); b.rock.position.y = -.02 - .03 * (1 - k); }
  drop(b) { const s = this.s, S = this.c.solids, i = s.builds.indexOf(b); if (i >= 0) s.builds.splice(i, 1); s.group.remove(b.G); for (const o of b.solids || []) { const k = S.indexOf(o); if (k >= 0) S.splice(k, 1); } s.dirty = true; }
  /** the news gets round: whoever is free and near comes to see */
  put(b) { let n = 0; for (const H of [...this.c.herd()].filter(H => H.tame).sort((p, q) => hypot(p.pos.x - b.x, p.pos.z - b.z) - hypot(q.pos.x - b.x, q.pos.z - b.z))) { if (n > 1) break; if (H.act && !['nap', 'camp', 'stall', 'own'].includes(H.act.k)) this.s.nature.end(H); if (!this.s.nature.free(H)) continue; const A = this.lick(H, b); if (A) { A.wait = .8 + n * 2.2; this.s.nature.give(H, A); this.c.sound.nicker?.(.5); n++; } } }
  /** how far in front of itself a horse puts its nose down */
  reach(H) { return NOSE[0] + NOSE[1] * H.size; }
  /** something for a loose horse to do. b: this one, or the nearest */
  lick(H, b) {
    const s = this.s, c = this.c; b ??= s.builds.find(q => q.id === 'salt' && hypot(q.x - H.pos.x, q.z - H.pos.z) < 45); if (!b || H.age < 1 || H.pen !== s.ranch.pen(b) && (H.pen || s.ranch.pen(b)) || c.herd().filter(o => o !== H && o.act?.salt === b).length > 1) return null; const a = atan2(H.pos.x - b.x, H.pos.z - b.z), d = this.reach(H) + R0 * b.rock.scale.x;
    return { k: 'own', T: 46, salt: b, o: b.solid, x: b.x + sin(a) * d, z: b.z + cos(a) * d, f: (H, A, dt) => {
      const L = H.motion.life; if (!s.builds.includes(b)) { L.lickW = 0; s.nature.end(H); return [0, null]; } A.thru = hypot(b.x - H.pos.x, b.z - H.pos.z) < 4.5; if (A.wait > 0) { A.wait -= dt; return s.nature.face(H, b.x, b.z); } const q = A.p ? null : s.nature.go(H, A.x, A.z, .22, 1.6); if (q) return q; A.p = 1; A.u = (A.u || 0) + dt; const w = s.nature.face(H, b.x, b.z); if (w[1] !== null && A.u < 3) return w; if (!A.set) { /* half a step on or back, until the nose will just touch */ const e = hypot(b.x - H.pos.x, b.z - H.pos.z) - this.reach(H) - R0 * b.rock.scale.x; A.v = (A.v || 0) + dt; if (abs(e) > .015 && A.v < 6) { if (e < 0) H.bk = min(.45, .12 - e * 2); return [e > 0 ? min(.6, .24 + e * 2) : 0, atan2(b.x - H.pos.x, b.z - H.pos.z)]; } A.set = 1; A.u = 3; H.speed = 0; H.bk = 0; } A.gz = 1; L.lickW = A.u > 4 ? 1 : 0; L.upG = 0; L.upT = 2; if ((A.n = (A.n ?? 4) - dt) < 0) { A.n = .9; if (H.pos.distanceTo(c.me()) < 12) c.sound.burst(rr(1500, 2100), .16, .05, 'bandpass', 1.2, 800); }
      if (H.motion.life.act) H.motion.life.act.end = 1; if (A.u < 13) return [0, null]; L.lickW = 0; this.had(H, b); s.nature.end(H); H.motion.do('nod'); return [0, null];
    } };
  }
  had(H, b) {
    const s = this.s, c = this.c, t = c.time(), near = H.pos.distanceTo(c.me()) < 20; H.salted = t + GO; H.wind = 1; H.happy = max(H.happy || 0, 50); s.nature.kind(H, .2); s.bond.add(H, 1.5, 'salt', 300); s.hbook.write(H, 'Licked the salt rock. Full of go for the rest of the day.', 1); b.fuel -= 1; s.dirty = true;
    if (b.fuel <= .01) { if (near) c.toast('That was the last of the salt.', 3600); this.drop(b); } else { this.size(b); if (near && !(this.said > t)) { this.said = t + 200; const n = nature(H).c; c.toast({ proud: `${H.name} licks the salt as if it had been served.`, cheeky: `${H.name} tried to carry the salt away.`, wild: `${H.name} had some salt. Look at those ears. Let’s go somewhere.` }[n] || `${H.name} is full of go now. Salt does that, for a whole day.`, 3200); } }
  }
  /** for the diary on the horse's page: [how it is, how it goes] */
  row(H) { return [H.salted > this.c.time() ? 'Has had some. Full of go for a whole day.' : this.s.items.salt > 0 ? 'I have a rock of it in the bag.' : 'Would love some.', 'White and pink lumps, just above the tide line. Not on Wreck Beach. On the far ones, a long way apart. I put it down a few steps from HIM. After that HIS bursts at a gallop are longer and faster, for a whole day.']; }
  update(dt) {
    this.show(); if (!this.L) { if (this.c.playing()) this.lay(); return; } if ((this.tk -= dt) > 0) return; this.tk = .5; const m = this.c.me(); if (this.s.items.salt > 0 && !this.s.flags.salthint && !this.s.panel && this.c.herd().some(H => H.tame && !H.ridden && hypot(H.pos.x - m.x, H.pos.z - m.z) < 12)) { this.s.flag('salthint'); this.c.toast('There’s salt in my bag. For them, not for me.', 3600); } for (const q of this.L) { const d = hypot(q.x - m.x, q.z - m.z); q.m.visible = d < 75 && this.here(q); if (q.m.visible && d < 13 && !this.s.flags.saltseen && !this.s.flags.salted && this.c.mode() !== 'trans' && !this.s.panel) { this.s.flag('saltseen'); this.c.toast('Something white on the sand. That’s no shell.', 3800); this.s.pointer.at('salt', q.x, q.z, { up: .6, r: 2.5 }); } if (q.m.visible && d < 16 && Math.random() < .4) this.c.fx.emit(q.x + rr(-.15, .15), q.m.position.y + rr(.12, .28), q.z + rr(-.15, .15), 0, .10, 0, .045, .9, [2.6, 2.3, 1.9], .9, -.1); }
  }
  data() { return { g: this.gone, l: this.left.map(v => Math.round(v)) }; }
  load(d) { if (!d || typeof d !== 'object') return; for (const k in d.g || {}) if (Number.isFinite(+d.g[k])) this.gone[k] = +d.g[k]; this.left = (Array.isArray(d.l) ? d.l : []).map(Number).filter(v => v > 0).slice(0, 20); }
}
