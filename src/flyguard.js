// What keeps the flies down: herbs over the stable doors that smell of everything a fly cannot stand, and everybody who eats them.
// A bunch is good for six days, going from green to straw. Hens wait under a horse's belly and jump, lizards sit by a heap with their mouths ready.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { FRONT, roofY } from './stablework.js';
const V = THREE.Vector3, { sin, cos, min, max, hypot, atan2, random } = Math, rr = (a, b) => a + random() * (b - a), v = (x, y, z) => new V(x, y, z);
/** what a fly hates: colour of the leaves, how wide and long they are */
const HERBS = { euca: [[.088, .150, .066], .021, .125], sage: [[.155, .190, .115], .016, .080], fennel: [[.105, .180, .028], .004, .17], garlic: [[.150, .205, .062], .009, .22] }, NEED = 3, DAYS = 6, AT = [-2.02, .90, 3.12], ROUND = 11, CHICK = 4, SEEN = 14;
let S_ = null;
/** three of what she has most of, garlic last, because that is also supper; what is missing shows as missing */
const mix = s => { const n = Object.fromEntries(Object.keys(HERBS).map(k => [k, s?.got(k) || 0])), L = {}, late = k => (k === 'garlic' ? 50 : 0) + (n[k] > 0 ? 0 : 99); for (let i = 0; i < NEED; i++) { const k = Object.keys(n).sort((a, b) => late(a) - late(b) || n[b] - n[a] || (L[a] || 0) - (L[b] || 0))[0]; L[k] = (L[k] || 0) + 1; n[k]--; } return L; };
export const HERBSET = {
  items: { flyherbs: ['Fly herbs', '<path d="M3 4h18M7 4v3M17 4v3M12 4v4M7 7c-2.500 2-3 5-2 8 1 1 3 1 4 0 1-3 .5-6-2-8zM17 7c-2.500 2-3 5-2 8 1 1 3 1 4 0 1-3 .5-6-2-8zM12 8c-2.500 2.500-3 6-2 10 1 1.300 3 1.300 4 0 1-4 .5-7.500-2-10zM12 12v5M7 10.500v4M17 10.500v4"/>'] },
  make: [{ id: 'flyherbs', g: 'Ranch', n: 1, get need() { return mix(S_); }, when: s => s.stable.L.some(b => b.stage > 3) || s.items.flyherbs > 0, note: 'Over the stable doors. Flies can’t stand it' }],
  notes: { flyherbs: 'They go up in the stable, over the doors. Good for six days, then they’re straw.' },
};
export class FlyGuard {
  constructor(s) { this.s = S_ = s; this.tk = 0; this.G = {}; }
  get c() { return this.s.c; }
  get day() { return this.s.diary.page.n; }
  // ---- herbs ----
  /** 1 just hung .. 0 straw */
  fresh(b) { return b.hb ? min(1, max(0, 1 - (this.day - b.hb.d) / DAYS)) : 0; }
  /** the bother there is: a horse that lives here, and the flies with it. Long enough, and it goes on her list */
  pester(dt) {
    const s = this.s; let n = null; for (const H of this.c.herd()) { if (!H.tame || !(H.fly_ > .28) || H.tk?.fy) continue; const q = s.stable.of(H); if (q && this.fresh(q.b) < .35 && (H.act?.k === 'stall' || hypot(q.b.x - H.pos.x, q.b.z - H.pos.z) < ROUND)) n = H; } this.bad = n ? (this.bad || 0) + dt : max(0, (this.bad || 0) - dt);
    const me = this.c.me(); if (!(this.bad > 25) || s.diary.page.also?.includes('flyherbs') || !this.c.playing() || s.panel || !n || hypot(n.pos.x - me.x, n.pos.z - me.z) > 40) return; this.bad = 0; { const b = s.stable.of(n).b; s.flags.flypest = [+b.x.toFixed(1), +b.z.toFixed(1)]; } s.wishes.task('flyherbs'); s.dirty = true; this.c.toast(s.nature.fill(s.flags.herbs1 ? 'The flies are back in the stable. NAME stamps, and looks at the straw over the door.' : 'NAME stamps and shakes HIS head, all day. The flies love my stable. Something that smells would help.', n), 4600);
  }
  actions(near, R) {
    const s = this.s, T = s.stable; if (!(s.items.flyherbs > 0)) return; for (const b of T.L) { if (b.stage < 4 || b.work !== undefined || this.fresh(b) > .35) continue; const [x, z] = T.to(b, R); if (Math.abs(x) > 6 || z < FRONT - 1 || z > FRONT + 2.4) continue; const p = T.at(b, .55, FRONT + .35); near(p.x, p.z, 2.0, 'Hang up the herbs', () => this.hang(b)); const q = s.lastNear?.(); if (q?.label === 'Hang up the herbs') q.d += .4; }
  }
  /** tie three of whatever she has into a set for one stable */
  make() { const s = this.s, n = mix(s), L = Object.entries(n).flatMap(([k, c]) => Array(c).fill(k)); s.pay(n); s.add('flyherbs', 1); (s.flags.herbset = Array.isArray(s.flags.herbset) ? s.flags.herbset : []).push(L); this.c.sound.rustle(); this.c.toast(s.stable.L.some(b => b.stage > 3) ? 'Three bunches on a string. They go up in the stable, over the doors.' : 'Three bunches on a string. Now I need a stable to hang them in.', 3800); }
  hang(b) {
    const s = this.s, c = this.c, p = s.stable.at(b, .55, FRONT), me = c.me(); s.busy = .7; s.hands.take(p.x, me.y + 1.9, p.z, () => { if (!(s.items.flyherbs > 0)) return; s.items.flyherbs--; b.hb = { d: this.day, k: s.flags.herbset?.shift?.() || ['euca', 'sage', 'fennel'] }; const w = s.flags.flypest; if (w && hypot(w[0] - b.x, w[1] - b.z) < 3) s.flags.flypest = 0; this.show(b); c.sound.rustle(); s.dirty = true; s.log('herbs'); s.save(); if (!s.flags.herbs1) { s.flag('herbs1'); c.toast('It smells like a sickroom in here. The flies are already leaving.', 4200); } }, 'give');
  }
  bunch(k) {
    if (this.G[k]) return this.G[k]; const [col, w, l] = HERBS[k], P = [], C = [], I = [], put = (p, q) => { P.push(p.x, p.y, p.z); C.push(...col.map(c => c * q)); return P.length / 3 - 1; }; let u = 41 + k.length * 7; const rnd = () => (u = u * 16807 % 2147483647) / 2147483647;
    const leaf = (o, d, side, L, W, q) => { const m = o.clone().addScaledVector(d, L * .45), n = side.clone().cross(d).multiplyScalar(W * .5), a = put(o, q * .8), b = put(m.clone().addScaledVector(side, W).add(n), q), e = put(m, q * .86), f = put(m.clone().addScaledVector(side, -W).add(n), q), t = put(o.clone().addScaledVector(d, L), q * 1.12); I.push(a, b, e, e, b, t, a, e, f, e, t, f); };
    for (let i = 0; i < 19; i++) { const a = i * 2.4, r = .010 + .010 * (i % 3), e = .035 + .035 * (i % 4), L = .34 + .08 * rnd(), A = v(cos(a) * r, .07, sin(a) * r), B = v(cos(a) * (r + e), -L, sin(a) * (r + e)), D = B.clone().sub(A).normalize(), S = v(-sin(a), 0, cos(a)); leaf(A.clone().setY(.09), D, S, L + .09, .0035, .7); for (let j = 0; j < (k === 'fennel' ? 11 : 8); j++) { const t = .22 + .78 * (j + rnd() * .6) / 9, o = A.clone().lerp(B, min(1, t)), y = a + j * 2.1 + rnd(), d = v(cos(y) * .75, -.55 - .5 * rnd(), sin(y) * .75).normalize(); leaf(o, d, v(-sin(y), 0, cos(y)), l * (.75 + .5 * rnd()), w, .8 + .35 * rnd()); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const G = [g.toNonIndexed()], solid = (q, c) => { q = q.toNonIndexed(); q.deleteAttribute('uv'); q.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: q.attributes.position.count }, () => c).flat(), 3)); G.push(q); };
    solid(new THREE.CylinderGeometry(.027, .030, .045, 9).translate(0, .035, 0), [.26, .18, .09]); solid(new THREE.CylinderGeometry(.005, .005, .20, 5).translate(0, .15, 0), [.26, .18, .09]); if (k === 'garlic') for (let i = 0; i < 5; i++) solid(new THREE.SphereGeometry(.030, 9, 7).scale(1, 1.08, 1).translate(cos(i * 2.1) * .036, -.03 - i * .045, sin(i * 2.1) * .036), [.80, .76, .68]); return this.G[k] = mergeGeometries(G);
  }
  show(b) {
    b.hbG?.removeFromParent(); b.hbG?.geometry.dispose(); b.hbG = null; if (!b.hb || b.stage < 4) return; const L = AT.map((x, i) => this.bunch(b.hb.k[i % b.hb.k.length]).clone().rotateY(i * 1.7).translate(x, roofY(FRONT) - .44, FRONT)); this.mat ??= new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .9 }); b.hbM ??= this.mat.clone(); const m = b.hbG = new THREE.Mesh(mergeGeometries(L), b.hbM); m.castShadow = true; b.G.add(m); this.tint(b);
  }
  /** green goes out of it day by day */
  tint(b) { const k = 1 - this.fresh(b); b.hbM?.color.setRGB(1 + 1.5 * k, 1 + .35 * k, 1 - .1 * k); b.hbDay = this.day; }
  // ---- how many are left ----
  /** 0..1 of the flies that would be there without all this */
  left(p) {
    const s = this.s; let k = 1; for (const b of s.stable.L) if (b.hb && hypot(b.x - p.x, b.z - p.z) < ROUND) { k *= 1 - .7 * Math.sqrt(this.fresh(b)); break; } let n = 0; for (const b of s.hens.L) if (b.tame && !b.dead && !b.inn && b.k < CHICK && hypot(b.p.x - p.x, b.p.z - p.z) < 8) n += .11; n = min(.45, n); for (const q of this.c.wild?.lizs || []) if (!q.dead && !q.held && hypot(q.p.x - p.x, q.p.z - p.z) < 6) n += .12; return k * (1 - min(.6, n));
  }
  // ---- and who eats them ----
  eat(f, k) { f.h = null; f.out = 0; f.sit = 0; f.p.y = -99; const s = this.s, me = this.c.me(); if (!s.flags['flyeat' + k] && hypot(f.p.x - me.x, f.p.z - me.z) < 9 && this.c.playing() && !s.panel) { s.flag('flyeat' + k); this.c.toast(k === 'hen' ? 'A hen picks the flies out of the air, right under the horse. Nobody taught her that.' : 'Snap. The lizard by the heap has just had a fly. It may stay.', 4000); } }
  /** flies.js calls this while there are any */
  hunt(dt) {
    const s = this.s, B = s.buzz, H = s.hens; for (const b of this.near || []) {
      if (b.dead || b.act === 8 || b === H.held) continue; b.flyT = (b.flyT || 0) - dt; if (b.flyT > 0) continue; const f = B.L.find(f => f.h && f.p.y - b.p.y < .62 && hypot(f.p.x - b.p.x, f.p.z - b.p.z) < .5); if (!f) continue; b.flyT = rr(1.2, 3.5); b.yaw = atan2(f.p.x - b.p.x, f.p.z - b.p.z); if (f.p.y - b.p.y > .3 && !(b.hop > 0)) { b.hop = .01; b.v.y = 1.7; } else b.act = 2, b.at = .6; b.fed = min(1, (b.fed || 0) + .01); this.eat(f, 'hen');
    }
    for (const q of this.liz || []) { if (q.dead || q.held) continue; q.flyT = (q.flyT || 0) - dt; if (q.flyT > 0) continue; const f = B.L.find(f => f.h?.k === 'heap' && hypot(f.h.x - q.p.x, f.h.z - q.p.z) < 4); if (!f) continue; const d = hypot(f.h.x - q.p.x, f.h.z - q.p.z); if (d > .42) { if (!(q.run > 0)) { q.wy = atan2(f.h.x - q.p.x, f.h.z - q.p.z); q.run = min(.3, d / 5); q.flyT = rr(.4, .9); } } else { q.flyT = rr(1.5, 4); q.wy = atan2(f.p.x - q.p.x, f.p.z - q.p.z); this.eat(f, 'liz'); } }
  }
  /** hens find out where the horses stand */
  send() {
    const s = this.s, H = s.hens, cam = this.c.camera.position, d = (p, q) => hypot(p.x - q.x, p.z - q.z); this.near = H.L.filter(b => b.tame && !b.dead && !b.inn && b.k < CHICK && d(b.p, cam) < SEEN); this.liz = (this.c.wild?.lizs || []).filter(q => !q.dead && d(q.p, cam) < SEEN);
    if (!s.buzz?.any) return; const hosts = [...new Set(s.buzz.L.filter(f => f.h?.k === 'horse').map(f => f.h.o))].filter(o => o.speed < .3 && !o.ridden); for (const b of this.near) { if (b.heap || b === H.held || b.act > 3 || b.lead || b.ride || b.cp) { b.flyH = null; continue; } if (b.flyH && (!hosts.includes(b.flyH) || (b.flyN -= .5) < 0)) b.flyH = null; if (!b.flyH && random() < .10) { const o = hosts.filter(o => d(o.pos, b.p) < 9 && d(o.pos, b.home) < 14 && !s.buzz.L.some(f => f.hen === o)).sort((p, q) => d(p.pos, b.p) - d(q.pos, b.p))[0]; if (o) { b.flyH = o; b.flyN = 14; b.flyA = rr(-.5, .5); b.flyS = random() < .5 ? .42 : -.42; } } const o = b.flyH; if (!o) continue; const x = o.pos.x + cos(o.yaw) * b.flyS + sin(o.yaw) * b.flyA, z = o.pos.z - sin(o.yaw) * b.flyS + cos(o.yaw) * b.flyA; if (hypot(x - b.p.x, z - b.p.z) > .25) H.led(b, x, z, .7); }
  }
  update(dt) {
    if ((this.tk -= dt) > 0) return; this.tk = .5; this.send(); this.pester(.5); for (const b of this.s.stable.L) if (b.hb) { if (!b.hbG && b.stage > 3) this.show(b); if (b.hbDay !== this.day) { this.tint(b); if (this.fresh(b) <= 0 && !b.hb.o) { b.hb.o = 1; if (hypot(b.x - this.c.me().x, b.z - this.c.me().z) < 25 && this.c.playing()) this.c.toast('The herbs over the doors are straw by now. The flies have noticed.', 3600); } } }
  }
}
