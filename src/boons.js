// What the landmarks are good for. Each has something to do there, and gives something that stays with her.
import * as THREE from 'three';
import { height } from './island.js';
import { SYM } from './hud.js';
import { matter } from './matter.js';
import { paint, join } from './props.js';
const hyp = Math.hypot, V = THREE.Vector3;
/** hint: what to do there. name and gain: what she keeps. again: what the place goes on doing */
export const BOONS = {
  home: { hint: 'The wind pump could be mended. It takes four boards and a log.', name: 'Ida’s tin flask', gain: 'You get hungry much more slowly.', again: 'The trough is full. Water cures a snake bite, and horses that drink stay happy.' },
  arch: { hint: 'Go through it at a gallop.', name: 'Wind in the mane', gain: 'Your horses gallop faster from now on.', again: 'Every gallop through the arch gives a burst of speed.' },
  stones: { hint: 'The flat stone in the middle is just long enough to lie on.', name: 'Patience', gain: 'Wild horses and goats calm down sooner on your rope.', again: 'Lie down here to let the day or the night go by.' },
  bones: { hint: 'With an axe you could carve a hook from the old bones.', name: 'Whalebone hook', gain: 'Fish tire sooner on your line, and treasure bites more often.', again: 'The tide leaves driftwood here every day.' },
  cave: { hint: 'There are hand prints beside the painted horses. Yours would fit.', name: 'A hand on the wall', gain: 'The cold bothers you much less.', again: 'It is a dry place to camp, even in a storm.' },
  temple: { hint: 'Five old things lie in the sand. They belong on the altar.', name: 'Poseidon’s favour', gain: 'Fish bite sooner, and your horses swim faster.', again: '' },
};
export class Boons {
  constructor(s) { this.s = s; this.side = 0; this.cool = 0; }
  has(id) { return id === 'temple' ? !!this.s.flags.favour : !!this.s.done['boon_' + id]; }
  get count() { return Object.keys(BOONS).filter(k => this.has(k)).length; }
  /** the reward, once */
  give(id, wait = 0) { if (this.has(id)) return false; const s = this.s, B = BOONS[id]; s.done['boon_' + id] = 1; s.dirty = true; s.log('boon', B.name); s.diary.news = true; setTimeout(() => { s.c.sound.tada(true); s.card(`<svg viewBox="0 0 24 24" width="66" style="fill:none;stroke:#3a5a52;stroke-width:1.500;stroke-linecap:round;stroke-linejoin:round"><path d="${SYM[id]}"/></svg>`, B.name, `${B.gain} ${B.again}`, 'Yours to keep', 7600); }, wait); this.look(); s.save(); return true; }
  /** what changes in the world when a place has been put to use */
  look() { this.s.c.sights.mend(this.has('home')); if (this.has('cave')) this.print(); }
  day() { return this.s.diary?.page?.n || 1; }
  actions(near, R) {
    const s = this.s, S = s.c.sights, P = S.spots, day = this.day(), at = (id, r) => hyp(R.x - P[id].x, R.z - P[id].z) < r;
    if (at('home', 30)) { const p = S.head.parent.position, [x, z] = S.trough; if (!this.has('home')) near(p.x, p.z, 3.0, 'Mend the wind pump', () => this.mend()); else { const H = s.done.drank !== day ? this.thirsty(x, z) : []; if (s.sting > 0) near(x, z, 2.6, 'Wash the snake bite', () => this.wash()); else if (H.length) near(x, z, 2.6, H.length > 1 ? 'Water the horses' : `Water ${H[0].name}`, () => this.water(H, day)); } }
    if (at('stones', 5) && !P.stones.gift.G.visible) near(P.stones.x, P.stones.z, 2.4, s.sleepy() ? 'Sleep on the flat stone' : 'Lie down until evening', () => s.sleep({ ...S.slab, then: () => this.give('stones', 1500) }));
    if (at('bones', 18)) { const g = P.bones.gift; if (!this.has('bones') && !g.G.visible) near(g.x, g.z, 2.4, 'Carve a hook', () => this.carve()); const q = this.pile; if (q.visible) near(q.position.x, q.position.z, 2.2, 'Gather the driftwood', () => { s.done.drift = day; q.visible = false; s.busy = .5; s.add('wood', 4); s.c.sound.thud(); s.c.sound.rustle(); s.save(); }); }
    if (at('cave', 16) && !this.has('cave') && S.cave.wallSpot) { const [x, z] = S.cave.wallSpot; near(x, z, 1.7, 'Put your hand on the wall', () => this.touch()); }
  }
  thirsty(x, z) { return this.s.c.herd().filter(h => h.tame && hyp(h.pos.x - x, h.pos.z - z) < 14); }
  short(need) { const s = this.s, w = { boards: 'boards', wood: 'wood' }; return Object.keys(need).filter(k => (s.items[k] || 0) < need[k]).map(k => `${need[k] - (s.items[k] || 0)} more ${w[k]}`).join(' and '); }
  mend() { const s = this.s, need = { boards: 4, wood: 1 }, m = this.short(need); if (m) return s.c.toast(`The pump needs four boards and a log. You need ${m}`, 3600); s.pay(need); s.busy = 1.3; s.c.sound.chop(); setTimeout(() => s.c.sound.chop(), 350); setTimeout(() => s.c.sound.creak(), 800); this.give('home', 1300); }
  water(H, day) { const s = this.s; s.done.drank = day; s.busy = .6; for (const h of H) { h.happy = Math.max(h.happy || 0, 300); h.fed = 1; s.hearts(h); } s.c.sound.munch(); s.c.toast(H.length > 1 ? 'They drink until their whiskers drip. Everybody is happy' : `${H[0].name} drinks for a long time, and is happy`, 3200); s.save(); }
  wash() { const s = this.s; s.busy = .6; s.sting = 0; s.c.sound.burst(1200, .25, .14, 'bandpass', .6, 500); s.c.toast('Cold water. The sting is gone', 2400); }
  carve() { const s = this.s; if (!s.items.axe) return s.c.toast('You need the axe for that', 2400); s.busy = 1.1; s.c.sound.chop(); setTimeout(() => s.c.sound.chop(), 380); this.give('bones', 900); }
  touch() { const s = this.s, h = s.c.sights.cave.wallSpot[2]; s.busy = 1.0; s.hands.take(h.p.x, h.p.y, h.p.z, () => { for (let i = 0; i < 14; i++) s.c.fx.emit(h.p.x + h.n.x * .1, h.p.y, h.p.z + h.n.z * .1, h.n.x * .3 + (Math.random() - .5) * .8, (Math.random() - .5) * .8, h.n.z * .3 + (Math.random() - .5) * .8, .035, .9, [.62, .28, .16], .5, .3, .4); }, 'open'); s.hands.face = Math.atan2(-h.n.x, -h.n.z); s.c.sound.burst(300, .2, .12); this.give('cave', 1100); }
  /** her own hand among the old ones: red earth blown round it, laid over the stone itself, bump for bump */
  print() {
    if (this.hand) return; const h = this.s.c.sights.cave.wallSpot?.[2]; if (!h) return; const c = document.createElement('canvas'); c.width = c.height = 192; const x = c.getContext('2d'), r = i => { const q = Math.sin(i * 127.1) * 43758.5; return q - Math.floor(q); }; x.fillStyle = '#fff'; x.fillRect(0, 0, 192, 192);
    for (let i = 0; i < 5200; i++) { const a = r(i) * 6.283, d = 66 * Math.sqrt(r(i + .3)) * (.80 + .5 * r(i + .13) ** 2), k = Math.max(0, 1 - d / 84); x.fillStyle = `rgba(${150 + 30 * r(i + .7)},${58 + 20 * r(i + .9)},34,${.05 + .30 * k})`; x.beginPath(); x.arc(96 + Math.cos(a) * d * .96, 98 + Math.sin(a) * d * 1.08, .8 + 2.4 * r(i + .5), 0, 7); x.fill(); }
    x.fillStyle = x.strokeStyle = '#f6ece0'; x.lineCap = 'round'; x.beginPath(); x.ellipse(96, 116, 20, 23, 0, 0, 7); x.fill(); for (const [a, b, w, bx, by] of [[-.30, 44, 10.5, -13, 104], [-.08, 53, 11, -4, 100], [.12, 50, 11, 6, 101], [.36, 39, 9, 14, 106], [-1.02, 36, 11.5, -11, 122]]) { x.lineWidth = w; x.beginPath(); x.moveTo(96 + bx, by); x.lineTo(96 + bx + Math.sin(a) * b, by - Math.cos(a) * b); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const g = h.mesh.geometry, p = g.attributes.position, N = g.attributes.normal, I = g.index, M = h.mesh.matrixWorld, U = new V(0, 1, 0), X = new V().crossVectors(U, h.n).normalize(), n = I ? I.count : p.count, A = [0, 1, 2].map(() => new V()), nn = new V(), P = [], T = [], S = .21, at = k => I ? I.getX(k) : k;
    for (let i = 0; i < n; i += 3) { let hit = 0; for (let k = 0; k < 3; k++) { A[k].fromBufferAttribute(p, at(i + k)).applyMatrix4(M); if (A[k].distanceToSquared(h.p) < .36) hit = 1; } if (!hit) continue; nn.fromBufferAttribute(N, at(i)).transformDirection(M); if (nn.dot(h.n) < .2) continue; for (const q of A) { T.push((q.clone().sub(h.p).dot(X)) / S / 2 + .5, (q.y - h.p.y) / S / 2 + .5); P.push(q.x + h.n.x * .004, q.y, q.z + h.n.z * .004); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); const m = this.hand = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ map: t, blending: THREE.MultiplyBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.s.group.add(m);
  }
  /** driftwood by the bones: silver branches the sea has rubbed smooth */
  build() {
    const s = this.s, cyl = s.cyl, P = s.c.sights.spots.bones, l = [], r = i => { const q = Math.sin(i * 91.7) * 43758.5; return q - Math.floor(q); }; for (let i = 0; i < 7; i++) { const a = r(i) * 6.28, L = .5 + r(i + 9) * .7, y = .06 + (i > 3 ? .10 : 0), x = (r(i + 20) - .5) * .5, z = (r(i + 30) - .5) * .5, A = new V(x - Math.cos(a) * L, y, z - Math.sin(a) * L), B = new V(x + Math.cos(a) * L, y + (r(i + 40) - .3) * .25, z + Math.sin(a) * L); l.push(paint(cyl(.05, .025, A, B, 8), () => .8 + .3 * r(i + 50))); if (i % 2) l.push(paint(cyl(.022, .008, A.clone().lerp(B, .6), B.clone().add(new V(.2 * Math.sin(a), .22, -.2 * Math.cos(a))), 6), () => .95)); }
    const m = this.pile = new THREE.Mesh(join(l), matter('drift', { color: '#b8ab98' }, 'q*=.66+.30*e+.18*c+.12*d;', .5, 12)), g = P.gift, a = Math.atan2(P.z, P.x), x = g.x + Math.cos(a) * 1.2 + Math.sin(a) * 3.4, z = g.z + Math.sin(a) * 1.2 - Math.cos(a) * 3.4; m.position.set(x, height(x, z), z); m.castShadow = m.receiveShadow = true; s.group.add(m); this.look();
  }
  /** a gallop through Red Arch */
  update(dt) {
    this.cool -= dt; if ((this.tick = (this.tick || 0) - dt) < 0) { this.tick = 2; this.pile.visible = this.s.done.drift !== this.day(); } const s = this.s, c = s.c, P = c.sights.spots.arch, me = c.me(), dx = me.x - P.x, dz = me.z - P.z; if (dx * dx + dz * dz > 900) { this.side = 0; return; } const l = hyp(P.x, P.z), ox = P.x / l, oz = P.z / l, along = dx * ox + dz * oz, side = Math.sign(-dx * oz + dz * ox) || 1; if (this.side && side !== this.side && Math.abs(along) < 7.6 && c.mode() === 'ride' && c.horse().speed > 6 && this.cool < 0) { this.cool = 6; s.buff = { e: 'swift', t: 110 }; c.sound.whinny?.(.8); c.fx.burst(me.x, me.y + 1, me.z, 24, true); if (!this.give('arch', 500)) c.toast('The wind comes with you', 2200); s.log('arch'); } this.side = side;
  }
}
/** the diary's list of landmarks: what there is to do at each, and what it has given her */
export function boonsPage(s) {
  const L = document.createElement('div'); L.className = 'lm'; for (const id of Object.keys(BOONS)) { const B = BOONS[id], seen = s.seen['s_' + id], on = seen && s.boons.has(id), e = document.createElement('div'), t = (tag, c, x) => { const q = document.createElement(tag); if (c) q.className = c; q.textContent = x; return q; }; e.className = seen ? on ? 'on' : '' : 'un'; e.innerHTML = `<svg viewBox="0 0 24 24"><path d="${SYM[id]}"/></svg>`; const d = document.createElement('div'); d.append(t('span', '', seen ? s.sightName(id) : 'Not found yet')); if (on) d.append(t('b', '', `${B.name}: ${B.gain[0].toLowerCase() + B.gain.slice(1)}`)); if (seen && (on ? B.again : B.hint)) d.append(t('small', '', on ? B.again : B.hint)); e.append(d); L.append(e); } return L;
}
