// The riding whip: a tap behind the saddle when she asks for a gallop, and again while it lasts. It buys a moment of speed and costs patience.
// The patience is the horse's own (sour in body.js): flat ears, a buck, a full stop, the grass. Time, food and the brush bring it back.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { ICON } from './icons.js';
import { STEPS, level } from './bond.js';
import { nature } from './nature.js';
import { isZebra } from './zebra.js';
import { frame } from './rider.js';
const V = THREE.Vector3, { sin, min, max, hypot, PI } = Math, v = (x, y, z) => new V(x, y, z), ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const ID = 'ridingwhip', ICO = '<path d="M4 20.500 15.500 7.500M3 18.800l2.800 2.600M7 15.500l2.200 2M15.500 7.500c-.4-2.400 1.200-4.600 4.300-5 .5 3-1.200 5.200-4.300 5z"/>';
ICON[ID] = ICO;
/** EVERY: seconds from tap to tap. PUSH: how much faster, for LAST seconds. COST: patience, before temper and hearts (body.js) */
export const EVERY = 5, PUSH = .10, LAST = 1.8, COST = .13;
/** on top of its temper: who minds this most. The nervous ones, and above all the zebra */
const MINDS = { shy: 1.4, proud: 1.1, dreamy: .85 }, LEN = .60, SWING = .62, HIT = .30;

function mesh() {
  const L = [], put = (g, c, wrap) => { g = g.toNonIndexed(); g.deleteAttribute('uv'); const P = g.attributes.position, C = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const k = wrap ? .82 + .30 * (sin(P.getY(i) * 420 + Math.atan2(P.getZ(i), P.getX(i))) > 0 ? 1 : 0) : 1; C.set(c.map(q => q * k), i * 3); } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); L.push(g); };
  put(new THREE.CylinderGeometry(.0100, .0088, .165, 10, 40).translate(0, -.012, 0), [.115, .050, .024], 1); put(new THREE.SphereGeometry(.0150, 12, 8).scale(1, .75, 1).translate(0, .074, 0), [.20, .095, .042]); put(new THREE.CylinderGeometry(.0112, .0112, .010, 10).translate(0, -.096, 0), [.20, .095, .042]);
  put(new THREE.CylinderGeometry(.0072, .0036, LEN - .10, 8, 30).translate(0, -.10 - (LEN - .10) / 2, 0), [.082, .036, .018], 1); put(new THREE.CylinderGeometry(.0062, .0062, .022, 8).translate(0, -LEN, 0), [.20, .095, .042]);
  for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(.028, .062, .0024, 4, 5, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const t = .5 - P.getY(i) / .062; P.setX(i, P.getX(i) * (.55 + .75 * sin(min(1, t * 1.1) * PI * .62))); P.setZ(i, P.getZ(i) + s * (.0016 + .0030 * t * t)); } g.computeVertexNormals(); put(g.translate(0, -LEN - .034, 0), s > 0 ? [.17, .075, .034] : [.14, .060, .028]); }
  const m = new THREE.Mesh(mergeGeometries(L), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 })); m.castShadow = m.receiveShadow = true; m.visible = false; return m;
}
export class RidingWhip {
  constructor(s) { this.s = s; this.c = s.c; this.M = mesh(); s.group.add(this.M); this.sw = 0; this.next = 0; this.since = 99; this.run = false; this.ears = 0; this.hit = 0; }
  get has() { const s = this.s; return s.tool === ID && s.items[ID] > 0 && !s.rest; }
  /** the horse under her, when a tap could be meant for it */
  mount() { const s = this.s, c = this.c, H = this.has && c.mode() === 'ride' ? c.ridden() : null; return H?.tame && !c.combo() && !s.petting && !s.leads.active.length ? H : null; }
  update(dt) {
    const s = this.s, c = this.c, H = this.mount(), I = c.input; this.since += dt; if (this.ears > 0) { this.ears -= dt; if (this.on?.ridden) this.on.pin = max(this.on.pin || 0, .75); }
    for (const h of c.herd()) if (h.whipped && (h.sour || 0) < .2 && !(h.huff > 0)) h.whipped = 0;
    if (this.sw > 0) { this.sw = max(0, this.sw - dt); if (!this.hit && this.sw <= SWING - HIT) { this.hit = 1; if (this.on && this.on === H) this.tap(H); else c.sound.swish(); } return; }
    const run = !!H && I.gallop && hypot(I.x, I.y) > .3 && !s.trust.no && !s.body.toss && !(s.body.halt > 0) && !(s.body.drop > 0); if (run && !this.run) this.next = max(.15, 2.5 - this.since); this.run = run; if (!run) return;
    if ((this.next -= dt) > 0 || H.speed < 3.2 || H.air || H.swim > .3 || H.spurt > 0) return; this.next = EVERY; this.on = H; this.swing();
  }
  swing() { this.sw = SWING; this.hit = 0; }
  /** on foot it only cuts the air */
  swish() { if (this.sw > 0) return; this.on = null; this.swing(); }
  tap(H) {
    const s = this.s, c = this.c, B = s.body, L = H.motion.life, W = H.warn || 0, k = nature(H).c; this.since = 0; c.sound.burst(2900, .035, .26, 'highpass', .6, 1700); c.sound.burst(760, .06, .20, 'bandpass', 1.2, 420); c.input.rumble(.25, 50); L.sw = 0; L.swA = 1; this.ears = 1.3;
    const n = COST * (MINDS[k] || 1) * (isZebra(H) ? 1.6 : 1), full = (H.sour || 0) >= .56; if (B.on) B.cross(H, n); else H.sour = max(H.sour || 0, min(.6, (H.sour || 0) + n)); if (H.sour >= .35) { H.whipped = 1; this.lose(H, .6); } s.dirty = true;
    const enough = (H.warn || 0) > max(1, W); if (enough) { this.lose(H, 2.5); s.hbook.write(H, 'I kept on with the whip until HE had enough. HE has a point, and two hind legs to make it with.'); if (!s.flags.whip2) { s.flag('whip2'); setTimeout(() => c.playing() && B.say('NAME has heard enough from that stick. I’ll put it away for a while.', H, 3800), 3400); } }
    if (enough || full && !B.on) { H.motion.do('no', { len: .9 }); return; } H.whipT = LAST; if (!s.flags.whip1) { s.flag('whip1'); B.say('One tap, and NAME flies. The ears have written it down, though.', H, 3800); }
  }
  /** a little trust, but never a whole heart */
  lose(H, n) { H.bond = max(STEPS[level(H)][0], (H.bond || 0) - n); }
  /** how much faster it goes just now; called once a step for the horse under her */
  push(H, dt) { if (!(H.whipT > 0)) return 1; H.whipT -= dt; return H.spurt > 0 ? 1 : 1 + PUSH * ss(0, .5, H.whipT); }
  // ---- in her hand ----
  pose(R, torch) {
    this.show = false; const s = this.s, m = this.c.mode(), ride = m === 'ride', walk = m === 'walk'; if (!this.has || !ride && (!walk || s.hands.tool !== ID || s.hands.stow) || ride && !this.free()) return; this.show = true; s.hands.on.whip = 1; R.act += '|one|whip';
    const t = this.sw > 0 ? SWING - this.sw : -1, up = ss(0, .17, t) * ss(HIT, .20, t), hit = ss(.18, HIT, t) * ss(SWING, .40, t), mix = (a, b, c) => { const k = max(0, 1 - up - hit); return v(...a.map((q, i) => q * k + b[i] * up + c[i] * hit)); };
    if (walk) { if (t < 0) { R.load[0] = .5; R.shape[0] = 'axe'; return; } R.hold(0, mix([-.25, .02, .12], [-.33, .30, .10], [-.22, .10, .34]), frame(mix([.05, .8, .5], [.3, -.5, .8], [.2, .55, -.8]), mix([.1, -.4, 1], [.2, -.9, .3], [.1, -.8, .5])), 'axe', v(-.8, -.6, -.6)); R.settle = .08; return; }
    R.hold(0, mix([-.250, .045, .205], [-.365, .150, .045], [-.335, .020, -.020]), frame(mix([.30, .80, .50], [.30, -.30, .90], [-.09, .39, .91]), mix([.05, -.45, 1], [.10, -.95, -.10], [.05, -.93, .30])), 'axe', v(-.85, -.55, -.60)); if (t >= 0) { R.settle = .07; R.torso.rotation.y -= .16 * hit + .08 * up; }
  }
  /** nothing else for this hand to do */
  free() { const s = this.s; return !this.c.combo() && !s.petting && !(s.hands.eatT > 0 && s.torchUp) && !(s.toss.arm > 0) && !(s.leads.active.length && s.ropeSide === 0); }
  place(R) { this.M.visible = !!this.show && this.has && this.c.mode() !== 'trans'; if (this.M.visible) R.wear(0, this.M); }
}
