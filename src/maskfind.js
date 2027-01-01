// Somebody old sits on a stone and looks at the sea, a wooden face over his own and a pike in his hand. She may have both; he has stopped arguing.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height } from './island.js';
import { addShade, reserve } from './shade.js';
import { addLOD } from './world.js';
import { bone, cloth, straw } from './matter.js';
import { boulder, stoneMat } from './rock.js';
import { bake } from './bake.js';
import { Kit, kitMat } from './dress.js';
import { tube } from './trim.js';
import { carve } from './mask.js';
import { level } from './bond.js';
import { makeWeaponMesh } from './weapons.js';
import { plain, hue, longBone, skull, plate } from './finds_rpg.js';
const V = THREE.Vector3, v = (x = 0, y = 0, z = 0) => new V(x, y, z), { sin, cos, min, max, hypot, PI } = Math;
/** the mask as a thing by itself, in her head's frame */
export function maskMesh() { const K = new Kit({ J: {}, N: [] }); carve(K, () => [], tube); const m = new THREE.Mesh(K.shape(), kitMat(true)); m.castShadow = m.receiveShadow = true; return m; }

export class MaskFind {
  constructor(F) { this.F = F; this.s = F.s; this.c = F.c; this.got = { mask: false, pike: false }; this.seen = false; this.build(F.findSpot(120, 330, 70, { size: 2.2, minInland: -22, minY: 4 })); }
  build({ x, y, z }) {
    const F = this.F, c = this.c, yaw = Math.atan2(x, z) + .35; this.at = F.spots.elder = { x, y, z, yaw }; reserve(x, z, 4.4); addShade(x, z, 2.6, .45); c.solids.push({ x, z, r: .80 });
    const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = yaw; F.group.add(G); const g0 = (a, b) => height(x + a * cos(yaw) + b * sin(yaw), z - a * sin(yaw) + b * cos(yaw)) - y;
    const rock = (seed, w, h, d, px, py, pz) => boulder(seed, { detail: 4, n: 14, flat: .78 }).scale(w, h, d).translate(px, py, pz); F.addMesh(mergeGeometries([rock(311, .56, .52, .44, 0, .13, -.18), rock(327, .50, .74, .28, .04, .46, -.53), rock(341, .30, .20, .26, -.82, g0(-.82, .1) + .04, .10), rock(355, .22, .15, .20, .74, g0(.74, -.4) + .03, -.40)].map(plain)), stoneMat(bake(), 'any', { color: '#a99c88' }), G);
    // ---- his bones: upright, as if somebody were about to speak ----
    const B = [], hip = v(0, .565, -.10), neck = v(.008, 1.085, -.165), spine = new THREE.CatmullRomCurve3([hip.clone().add(v(0, .04, -.03)), v(0, .73, -.185), v(.008, .91, -.205), neck]);
    for (let i = 0; i < 17; i++) { const p = spine.getPoint(i / 16), k = 1.25 - i * .035; B.push(new THREE.CylinderGeometry(.017 * k, .019 * k, .024, 9).translate(p.x, p.y, p.z), new THREE.ConeGeometry(.008, .035, 5).rotateX(-2.0).translate(p.x, p.y - .004, p.z - .028 * k)); }
    for (let i = 0; i < 10; i++) { const p = spine.getPoint(.97 - i * .058), w = [.055, .082, .102, .116, .124, .128, .126, .118, .104, .086][i], d = [.07, .10, .125, .14, .148, .15, .145, .12, .09, .06][i], dr = .02 + i * .010, end = i > 7 ? .62 : 1; for (const e of [-1, 1]) B.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 8 }, (_, k) => { const a = k / 7 * PI * .92 * end; return v(p.x + e * sin(a) * w, p.y - dr * (1 - cos(a)) * 1.3, p.z + (1 - cos(a)) * d * .62 - .012); })), 14, .0062, 6)); }
    B.push(plate([[.24, .014, .008], [.18, .021, .010], [.04, .015, .009], [0, .006, .006]], -PI, PI, 10, 2).translate(.006, .795, -.012));
    for (const e of [-1, 1]) { const w = new THREE.SphereGeometry(1, 18, 12, 0, PI * 2, 0, PI * .6), p = w.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * .072, p.getY(i) * .095, p.getZ(i) * .030); w.computeVertexNormals(); B.push(w.rotateX(.25).rotateY(e * .75).rotateZ(-e * .35).translate(e * .068, hip.y + .015, hip.z - .01)); } B.push(new THREE.TorusGeometry(.040, .011, 6, 14, PI).rotateZ(PI).rotateX(.5).translate(0, hip.y - .02, hip.z + .05), new THREE.ConeGeometry(.042, .10, 9).rotateX(PI + .25).translate(0, hip.y + .03, hip.z - .07));
    const PX = .355, PZ = .235, arm = (e, el, wr) => { const sh = v(e * .165 + .008, 1.050, -.150); B.push(longBone(v(.008 + e * .02, 1.060, -.090), sh, .0075), longBone(sh, el, .0145), longBone(el, wr, .0095, 1), plate([[0, .058, .012], [-.07, .046, .010], [-.13, .010, .006]], -PI, PI, 10, 2).rotateX(-.1).translate(e * .10 + .008, 1.050, -.225)); };
    arm(-1, v(-.262, .795, -.085), v(-.150, .655, .125)); arm(1, v(.330, .830, -.050), v(PX - .010, .930, PZ - .085));
    for (let f = 0; f < 5; f++) { let a = v(-.150 + (f - 2) * .013, .652, .138); const d = v((f - 2) * .10, -.16, 1).normalize(); for (const l of [.055, .034, .024, .017]) { const b = a.clone().addScaledVector(d, l); B.push(longBone(a, b, .0036)); a = b; d.y -= .34; d.normalize(); } }
    /* the right hand is closed round the shaft */ for (let f = 0; f < 5; f++) { const thumb = f === 4, yy = thumb ? .972 : .965 - f * .017, r = .0245, dir = thumb ? 1 : -1; let a = v(PX - .010, .934 - (thumb ? 0 : f * .006), PZ - .075); for (const g of thumb ? [.4, 1.4, 2.2] : [.5, 1.5, 2.4, 3.2]) { const q = PI + dir * g, b = v(PX + sin(q) * r, yy, PZ + cos(q) * r); B.push(longBone(a, b, .0036)); a = b; } }
    for (const [e, kn, an] of [[-1, v(-.150, .600, .330), v(-.165, 0, .335)], [1, v(.140, .605, .325), v(.190, 0, .440)]]) { an.y = g0(an.x, an.z) + .055; B.push(longBone(v(e * .10, .565, -.08), kn, .019), longBone(kn, an, .0155, 1), new THREE.SphereGeometry(.024, 10, 8).scale(1, 1.1, .7).translate(kn.x, kn.y + .008, kn.z + .026), new THREE.SphereGeometry(.028, 9, 7).scale(.8, .8, 1.3).translate(an.x, an.y - .020, an.z - .015)); for (let f = 0; f < 5; f++) { const a = an.clone().add(v((f - 2) * .012, -.012, .02)), b = a.clone().add(v(e * .018 + (f - 2) * .008, -.018, .095)); B.push(longBone(a, b, .0045), longBone(b, b.clone().add(v((f - 2) * .003, -.008, .042)), .0036)); } }
    const headAt = g => g.rotateX(.17).rotateZ(.07).rotateY(-.10).translate(.010, 1.215, -.105); B.push(headAt(skull().scale(1.08, 1.08, 1.08))); F.addMesh(mergeGeometries(B.map(plain)), bone(), G);
    // ---- what the wind has left: a skirt of raffia, a rag round the neck, half a coconut he drank from ----
    { const L = [], q = (() => { let k = 71; return () => (k = k * 48271 % 2147483647) / 2147483647; })(); for (let i = 0; i < 120; i++) { const a = (i + q()) / 120 * 2 * PI, lap = cos(a) > .1, top = v(sin(a) * .135, .640 - .02 * q(), hip.z + cos(a) * .105), len = (.24 + .16 * q()) * (q() < .15 ? .5 : 1), w = .0035 + .003 * q(), g = new THREE.PlaneGeometry(w * 2, 1, 1, 6), p = g.attributes.position, out = .10 + .10 * q(); for (let k = 0; k < p.count; k++) { const t = .5 - p.getY(k), s = p.getX(k), f = lap ? sin(a) * .20 * t : 0; const X = top.x + sin(a) * out * t * (lap ? .6 : 1) + f * .3, Y = lap ? top.y - .02 * t - len * .75 * max(0, t - .72) * 2.2 : top.y - len * t * .52, Z = top.z + (lap ? cos(a) * len * min(t, .82) * 1.15 : cos(a) * out * t); p.setXYZ(k, X + s * cos(a), Y + .012 * sin(i * 3 + t * 5), Z - s * sin(a)); } g.computeVertexNormals(); L.push(hue(g, ['#b79a5c', '#96793f', '#cbb27a', '#7f6638'][i % 4], (X, Y) => .55 + .55 * min(1, max(0, (Y - .35) / .3)))); }
      const m = straw(); F.addMesh(mergeGeometries(L), m.vertexColors ? m : Object.assign(m, { vertexColors: true }), G); }
    F.addMesh(new THREE.SphereGeometry(.062, 18, 9, 0, PI * 2, PI * .5, PI * .5).translate(-.46, g0(-.46, .44) + .055, .44), cloth('#5a3c24'), G);
    // ---- what she can take ----
    const M = this.maskM = maskMesh(); M.geometry.translate(0, -1.622 - .008, .036); headAt(M.geometry); G.add(M);
    const P = this.pikeM = new THREE.Group(), w = makeWeaponMesh('pike'); P.add(w); P.position.set(PX, g0(PX, PZ) + .868, PZ); P.rotation.set(.01, .4, .012); G.add(P); addLOD({ x, z, r: 0, near: [G], d: 200 });
  }
  sync() { this.maskM.visible = !this.got.mask; this.pikeM.visible = !this.got.pike; }
  take(k) {
    if (this.got[k]) return; const s = this.s, c = this.c, p = this.at; this.got[k] = this.seen = true; s.busy = .7; c.sound.rustle?.();
    s.hands?.take?.(p.x, p.y + (k === 'mask' ? 1.2 : .95), p.z, () => { }, 'open'); this.sync();
    if (k === 'mask') { s.ward?.got('woodmask', true); s.lootcard.show([{ id: 'woodmask' }]); c.sound.chime?.(.08); c.toast('Under the grin he is grinning too. I take only the wooden one.', 4200); }
    else if (s.keeps('pike')) { s.lootcard.take(() => { s.add('wood', 2); s.add('cloth', 2); }); c.toast('I have a pike. This one is firewood, and its rag.', 3400); }
    else { s.lootcard.take(() => s.add('pike')); if (s.ward && !s.ward.w.weapon) s.ward.equip('pike'); c.toast('He lets go of the pike, one finger after the other.', 4000); }
    s.save();
  }
  actions(near, R) { const p = this.at; if (hypot(p.x - R.x, p.z - R.z) > 4) return; if (!this.got.mask) near(p.x, p.z, 2.5, 'Take the mask', () => this.take('mask')); if (!this.got.pike) near(p.x, p.z, 2.4, 'Take the pike', () => this.take('pike')); }
  update(me) { const p = this.at; if (!this.seen && hypot(p.x - me.x, p.z - me.z) < 44) { this.seen = true; if (this.c.playing()) this.c.toast('Somebody is sitting there with a pike. He has a very wide smile.', 4200); } }
  /** a horse that sees that face come nearer does not stay. One that trusts her snorts, and the third time it knows who is behind it */
  scare(me, dt) {
    if ((this.st = (this.st || 0) - dt) > 0) return; this.st = .25; const s = this.s, c = this.c, R = c.rider; if (s.ward?.w.head !== 'woodmask' || c.mode() !== 'walk' || !c.playing() || s.rest || s.panel) return;
    for (const H of c.herd()) { if (!H.tame || H.ridden || H.act?.k === 'own' || H.lieW || H.age < 1 || (H.maskN || 0) > 2 || c.time() < (H.maskT || 0)) continue; const dx = H.pos.x - me.x, dz = H.pos.z - me.z, d = hypot(dx, dz), n = level(H); if (d > (n > 3 ? 5 : 11) || (dx * Math.sin(R.yaw) + dz * Math.cos(R.yaw)) / (d || 1) < .4) continue;
      H.maskT = c.time() + 45; H.maskN = (H.maskN || 0) + 1; c.sound.snort(); if (n < 4) { H.rear(); c.sound.whinny(.8); s.buckoff.bolt(H, 34 - n * 7, { x: me.x, z: me.z }); } if (!s.flags.maskhorse) { s.flag('maskhorse'); setTimeout(() => c.toast(n < 4 ? `${H.name} left, and quickly. I should take this off among horses.` : `${H.name} knows my boots, and not that face.`, 4200), 900); } break; }
  }
  get left() { return this.seen && !(this.got.mask && this.got.pike); }
  marks(add) { if (this.left) add('bones', this.at.x, this.at.z, 'The one with the smile', '#e6cf9c', 2); }
  mapMarks() { return this.seen ? [{ k: 'bones', x: this.at.x, z: this.at.z, name: 'The one with the smile', col: '#8a5f3a' }] : []; }
  data() { return { m: +this.got.mask, p: +this.got.pike, s: +this.seen }; }
  load(d) { this.got.mask = !!d?.m; this.got.pike = !!d?.p; this.seen = !!d?.s; this.sync(); }
}
