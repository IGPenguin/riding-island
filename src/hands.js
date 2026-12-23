// What her hands do: every tool lies in a palm frame that comes from the skeleton itself, both hands on it where it needs two,
// and every movement winds up, lands on its sound and eases back. pose() asks the body for it, hang() puts the things in the hands.
import * as THREE from 'three';
import { frame, palm, keys } from './rider.js';
const V = THREE.Vector3, Q = THREE.Quaternion, v = (x, y, z) => new V(x, y, z), UP = v(0, 1, 0), X = v(1, 0, 0), Z = v(0, 0, 1), { clamp, lerp } = THREE.MathUtils, hyp = Math.hypot;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), rot = (ax, a) => new Q().setFromAxisAngle(ax, a), ID = new Q();
/** seconds of a swing, and when it lands */
export const CHOP = .76, CHOP_HIT = .30, PUNCH = .50, PUNCH_HIT = .28;
const HEAD = .30, EDGE = .112; // the axe: where its head sits above the chopping grip, and how far the edge stands out
const SHOW = ['axe', 'rod', 'lasso', 'bow', 'coconut', 'stone'];

export class Hands {
  constructor(s) {
    this.s = s; this.R = s.c.rider; this.tool = null; this.sw = 0; this.edge = new V(); this.bowK = 0; this.aimT = 0; this.loose = 0; this.slide = 0; this.wh = 0; this.eatT = 0; this.n = 0; this.reach = null; this.t = 0;
    // a coil of rope with a loose end, for walking about with the lasso
    const pts = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * 6.283 * 4, k = i / 120; pts.push(v(Math.cos(a) * .018 + (k - .5) * .028, -.135 + Math.cos(a) * -.135 * (1 + .10 * Math.sin(k * 9)), Math.sin(a) * (.082 + .012 * Math.sin(k * 14)))); } pts.push(v(.02, -.16, .10), v(.02, -.30, .085), v(.015, -.36, .07));
    this.coil = s.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, .0085, 5), new THREE.MeshStandardMaterial({ color: '#d2b27c', roughness: .9 })); this.paper = s.mesh(new THREE.PlaneGeometry(.21, .28, 4, 4), new THREE.MeshStandardMaterial({ color: '#d8c79c', roughness: .95, side: THREE.DoubleSide })); { const p = this.paper.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .10 * p.getX(i) ** 2 * 4 - .012 * Math.sin(p.getY(i) * 14)); this.paper.geometry.computeVertexNormals(); }
    this.bite = s.mesh(new THREE.SphereGeometry(.034, 12, 9).scale(1, .8, 1.25), new THREE.MeshStandardMaterial({ color: '#f2d06a', roughness: .7 })); this.coil.visible = this.paper.visible = this.bite.visible = false;
  }
  whistle() { this.wh = .92; }
  /** a short bend or stretch to the thing being taken; act() runs when the hand is there */
  take(x, y, z, act, how = 'take') { this.reach = { x, y, z, act, how, t: 0, id: ++this.n }; }
  eat(col) { this.eatT = 1.15; this.bite.material.color.set(col); }
  /** when the movement of the moment is over, or something more urgent begins */
  update(dt) { this.t += dt; const r = this.reach; if (r) { r.t += dt; this.R.yaw += turn(this.R.yaw, this.face ?? this.R.yaw) * Math.min(1, dt * 11); if (r.act && r.t >= .19) { const a = r.act; r.act = null; a(); this.s.busy = Math.min(this.s.busy, r.how === 'open' ? .4 : .20); } if (r.t > .42) this.reach = null; } this.wh = Math.max(0, this.wh - dt); this.eatT = Math.max(0, this.eatT - dt); this.loose = Math.max(0, this.loose - dt); }
  // ---- the body ----
  pose(dt) {
    const s = this.s, c = s.c, R = this.R, mode = c.mode(), walk = mode === 'walk', ride = mode === 'ride', co = c.combo(), rope = co && co.type !== 'break' ? co.type : null, breaking = co?.type === 'break'; this.on = {}; R.load[0] = R.load[1] = 0; R.smile = 1; R.settle = mode === 'trans' ? .22 : .28; if (s.rest) { this.tool = null; return; }
    // which tool is really in her hand: it changes half way through reaching behind her for the next one
    const own = SHOW.includes(s.tool) && s.items[s.tool] > 0 ? s.tool : null, want = walk ? own : ride && (own === 'coconut' || own === 'stone') ? own : null; if (want !== this.tool && !(this.sw > 0)) this.sw = walk ? .30 : .01; if (this.sw > 0) { this.sw -= dt; if (this.sw < .16) this.tool = want; }
    const action = s.swing > 0 || s.aiming || this.loose > 0 || s.toss.on || s.toss.go || s.toss.arm > 0 || s.fish.on || rope || s.petting; if (action && this.tool !== want) { this.tool = want; this.sw = 0; }
    const T = this.tool, lead = s.leads.active.length > 0, torch = s.torchUp = !!s.torchOn && walk + ride > 0 && !s.aiming && !(this.loose > 0) && rope !== 'rope' && !breaking && !(s.fish.on === 'land'), bowL = walk && T === 'bow' && !torch; s.ropeSide = torch && lead ? 0 : 1; this.stow = !walk || torch && (lead || this.wh > 0 || this.reach || this.eatT > 0); const nut = T === 'coconut' || T === 'stone';
    // ---- carrying
    if (walk || ride) {
      if (T === 'axe' && !this.stow) { R.load[0] = 1; R.shape[0] = 'axe'; this.on.axe = 1; } else if (T === 'lasso' && !this.stow) { R.load[0] = .8; R.shape[0] = 'rope'; this.on.coil = 1; }
      else if (T === 'rod' && !this.stow) { const m = Math.min(1, R.speed / 2), b = Math.cos(R.phase * 12.566) * m; R.hold(0, v(-.235, .055 + b * .010, .215), frame(v(-.10, 1, .42 + b * .02), v(.10, -.42, 1)), 'rod', v(-.5, -.5, -1)); this.on.rod = 1; }
      else if (nut && !this.stow) { if (T === 'coconut') { const b = Math.cos(R.phase * 12.566) * Math.min(1, R.speed / 2) * .012; R.hold(0, v(-.225, .165 + b, .235), palm(0, v(.18, 1, -.12), v(.28, .06, 1)), 'nut', v(-.7, -.6, -.6)); } else { R.load[0] = .5; R.shape[0] = 'stone'; } this.on.nut = 1; }
      if (bowL && !s.aiming) { R.load[1] = 1; R.shape[1] = 'bow'; }
      if (torch) { const b = walk ? Math.cos(R.phase * 12.566) * Math.min(1, R.speed / 2) * .008 : 0; R.hold(1, ride ? v(.345, .30, .235) : v(.335, .235 + b, .265), frame(v(.20, 1, .16), v(.18, -.18, 1)), 'torch', v(.75, -.9, -.35)); this.on.torch = 1; }
      if (lead && !rope && !s.aiming) { const i = s.ropeSide, g = i ? 1 : -1, A = s.leads.active[0].A, w = s.leads.neck(A, new V()), d = R.own(w).normalize(), y = d.clone().setY(clamp(d.y, -.5, .3)); if (!(ride && i)) { R.hold(i, R.tor(v(g * .275, .085, .17)).addScaledVector(d, .06), frame(y.lerp(v(g * .3, .2, .6), .35), v(g * .2, -1, .25)), 'rope', v(g * .7, -.5, -.6).applyQuaternion(R.tq), true); this.on.lead = 1; } R.act += '|lead' + i; } }
    if (ride) { const one = torch || nut || rope || lead && s.ropeSide === 0; if (one) R.act += '|one'; if (breaking) { const w = Math.sin(this.t * 9); R.hold(1, v(.40 + co.bal * -.10, .42 + w * .05, .10 + w * .04), palm(1, v(.2, -.8, .5), v(.5, .5, .5)), 'flat', v(.6, -.6, -.6)); this.on.free = 1; } }
    if (this.sw > 0 && walk && !action) { const k = Math.sin(clamp(this.sw / .30, 0, 1) * Math.PI), bow = T === 'bow' || want === 'bow', i = bow && !torch ? 1 : 0, g = i ? 1 : -1, C = R.cmd[i], at = R.tor(bow ? v(.20, .43, -.12) : v(-.225, -.015, -.13)); if (!C.q) { C.p.lerp(at, k * .9); C.pole.lerp(v(g * .8, .1, -.6), k); } }
    R.act += '|' + (T || '') + (torch ? '|t' : '') + (this.stow ? '|s' : '');
    // ---- small things for a free hand
    if (this.wh > 0 && !action && mode !== 'trans') this.lips(torch || bowL || lead && s.ropeSide === 1 && !ride ? 0 : 1);
    else if (this.eatT > 0 && !action && mode !== 'trans' && !this.reach) { const i = torch || bowL || lead && !ride ? 0 : 1, k = Math.sin(clamp((1.15 - this.eatT) * 9 - 2, 0, 99) % 6.283), g = i ? 1 : -1; this.busyHand(i); R.head.rotation.set(.06 + k * .02, 0, 0); const m = R.mouth(v(g * .012, -.004, .040 + (this.eatT > .25 ? 0 : .06))); R.hold(i, m.addScaledVector(v(g * .2, -1, .4), .012 + k * .010), palm(i, v(-g * .35, .2, -1).applyQuaternion(R.tq), v(-g * .75, .7, -.25).applyQuaternion(R.tq)), 'pinch', v(g * .8, -1, .1).applyQuaternion(R.tq), true); this.on.bite = i + 1; R.act += '|eat'; }
    if (this.reach && walk && !action) this.stoop(); if (s.panel === 'page' && walk && !action) this.read(torch || bowL);
    if (s.petting && !s.aiming) this.stroke(ride, torch);
    if (s.swing > 0) s.how === 'axe' ? this.chop(torch) : this.punch(torch); else { if (this.slide > 0) R.settle = .42; this.slide = Math.max(0, this.slide - dt * 2.4); }
    if (s.fish.on) { s.fish.pose(R, torch); this.on.rod = 1; } if (s.toss.on || s.toss.go || s.toss.arm > 0) s.toss.pose(torch); if (rope) this.roping(co, ride, torch); if (s.aiming || this.loose > 0) this.aim(walk, dt); else this.aimT = 0;
    this.bowK = clamp(this.bowK + (bowL || s.aiming || this.loose > 0 ? dt / .16 : -dt / .22), 0, 1);
  }
  /** the tool in this hand goes to her belt for a moment */
  busyHand(i) { const o = this.on; if (i === 0) { if (o.axe || o.coil || o.rod || o.nut) { o.axe = o.coil = o.rod = o.nut = 0; this.stow = true; } } else o.free = 1; }
  /** two fingers at the lips, palm to her face, elbow low */
  lips(i) { const R = this.R, g = i ? 1 : -1, q = R.tq; this.busyHand(i); R.smile = -.25; R.head.rotation.set(-.05, g * -.06, 0); R.hold(i, R.mouth(v(g * .006, -.004, .006)), palm(i, v(-g * .30, .25, -1).applyQuaternion(q), v(-g * .74, .62, -.20).applyQuaternion(q)), 'lips', v(g * .75, -1, .22).applyQuaternion(q), true); R.settle = .20; R.act += '|whistle' + i; }
  read(held) { const R = this.R, i = 1; R.head.rotation.set(.34, .04, 0); if (held) return; R.hold(1, v(.095, .215, .285), palm(1, v(-.55, .55, -.35), v(-.30, .85, .45)), 'pinch', v(.7, -.9, -.2)); if (!this.on.axe && !this.on.rod && !this.on.coil && !this.on.nut) R.hold(0, v(-.095, .200, .285), palm(0, v(.55, .55, -.35), v(.30, .85, .45)), 'pinch', v(-.7, -.9, -.2)); this.on.paper = i; R.act += '|read'; }
  /** bend or stretch to what she takes: knees and back share it, the boots stay */
  stoop() {
    const R = this.R, r = this.reach, i = this.s.torchUp ? 0 : 1, g = i ? 1 : -1, y = r.y - R.root.position.y, k = ss(0, .19, r.t) * (1 - ss(.23, .42, r.t)), low = clamp((.95 - y) / .85, 0, 1); this.busyHand(i); if (r.how === 'open') this.busyHand(0); const p = R.own(v(r.x, r.y, r.z)), d = hyp(p.x, p.z) || 1, m = Math.min(1, (.34 + low * .22) / d); p.x *= m; p.z *= m; p.y = clamp(y + .03, .06, 1.75);
    R.crouch(k * low * .30, k * low * .55, k * low * .10); R.torso.rotation.x += k * (low * .62 + .06); R.torso.rotation.y += k * g * -.18; R.head.rotation.x -= k * low * .35; const D = R.cmd[i].p.clone().lerp(p, k), out = r.how === 'give' ? v(0, 1, .1) : v(-g * .15, -.75, .45 - low * .3); R.hold(i, D, palm(i, out, v(-g * .1, -.35 * low, 1)), k > .75 && !r.act ? 'nut' : 'flat', v(g * .7, .1, -.8), true); if (r.how === 'open') R.hold(0, R.cmd[0].p.clone().lerp(v(-p.x - .12, p.y, p.z), k), palm(0, v(.3, -.9, .3), v(.1, -.3, 1)), 'flat', v(-.7, .1, -.8), true); R.settle = .16; R.act += '|reach' + r.id;
  }
  /** palm flat on the coat, sliding with the hair */
  stroke(ride, torch) {
    const s = this.s, R = this.R, P = s.petting, A = P.A, i = ride ? torch ? 0 : 1 : torch || this.on.nut || s.leads.active.length ? 0 : 1, g = i ? 1 : -1, low = P.goat ? 1 : A.size < .8 ? .5 : 0, end = P.t > 1.75; this.busyHand(i); if (i === 0) this.busyHand(0); R.act += '|pet' + (end ? 'off' : ''); if (end) return;
    if (ride) { R.torso.rotation.x += .34; R.hips.rotation.x += .10; R.head.rotation.x -= .05; } else { R.crouch(low * .24, low * .38, low * .06); R.torso.rotation.x += low * .42 + .05; R.head.rotation.x += low * .05 + .06; } R.root.updateMatrixWorld(true);
    const p = R.own(s.petSpot(new V())), f = v(Math.sin(A.yaw), 0, Math.cos(A.yaw)).applyQuaternion(R.ownQ(ID)), l = v(Math.cos(A.yaw), 0, -Math.sin(A.yaw)).applyQuaternion(R.ownQ(ID)), sd = ride ? 1 : P.side || 1, out = ride ? l.clone().multiplyScalar(-.55 * g).add(v(0, -1, 0)) : P.goat ? v(0, -1, 0).addScaledVector(l, -sd * .25) : l.clone().multiplyScalar(-sd).add(v(0, -.12, 0)), z = ride ? f.clone().add(v(0, .25, 0)) : P.goat ? l.clone().multiplyScalar(-sd).addScaledVector(f, .35) : v(0, .80, 0).addScaledVector(f, .55); R.hold(i, p.addScaledVector(out.clone().normalize(), -.004), palm(i, out, z), 'flat', v(g * .7, -.9, -.4).applyQuaternion(R.tq), true); this.on.pet = i + 1; R.settle = .34;
  }
  // ---- axe ----
  /** where she should stand so that the edge meets the wood: angle off her facing and distance */
  stance(q) { const e = this.impact(q), r = q.r || 0; const x = e.p.x + e.E.x * r, z = e.p.z + (q.low ? 0 : e.E.z * r + 0); return { off: Math.atan2(x, z), d: hyp(x, z) }; }
  /** the moment of contact in her own space: handle direction D, edge direction E, the edge itself p, the grip g */
  impact(q) { const y = clamp(q ? q.y - this.R.root.position.y : 1.0, .04, 1.45), low = !q || q.low, D = low ? v(-.04, -.34 - .10 * ss(.5, .1, y), .92).normalize() : v(.16, -.05, 1).normalize(), E = (low ? v(0, -1, -.4) : v(.86, -.48, 0)); E.addScaledVector(D, -E.dot(D)).normalize(); const p = low ? v(.0, y - .015, .80) : v(.10, y, .86); return { D, E, p, g: p.clone().addScaledVector(D, -HEAD).addScaledVector(E, -EDGE) }; }
  chop(torch) {
    const s = this.s, R = this.R, q = s.target, low = !q || q.low, t = CHOP - s.swing, I = this.impact(q), hit = CHOP - CHOP_HIT, back = .31, y = q ? q.y - R.root.position.y : .9, deep = low ? ss(.75, .15, y) : 0;
    const u = clamp((t - back) / (hit - back), 0, 1), a = t < back ? -2.05 : t < hit ? -2.05 * (1 - u ** 1.7) : -.34 * ss(hit + .10, CHOP, t), D = I.D.clone().multiplyScalar(Math.cos(a)).addScaledVector(I.E, Math.sin(a)), E = I.E.clone().multiplyScalar(Math.cos(a)).addScaledVector(I.D, -Math.sin(a)), W = low ? v(-.30, 1.55, .06) : v(-.30, 1.45, .02), k = t < back ? 0 : t < hit ? u ** 1.35 : 1, g = W.clone().lerp(I.g, k); g.addScaledVector(v(low ? 0 : -.10, .05, .16), Math.sin(k * Math.PI)); g.addScaledVector(I.D, -.05 * ss(hit + .10, CHOP, t)).add(v(0, .03 * ss(hit + .10, CHOP, t), 0));
    const b = t < hit ? k : 1 - .45 * ss(hit + .08, CHOP, t); R.calm = 1; R.crouch(.02 + b * (low ? .10 + deep * .20 : .05), b * (low ? .22 + deep * .34 : .08), b * deep * .08); R.torso.rotation.set(low ? lerp(-.12, .40 + deep * .40, b) : lerp(-.03, .20, b), low ? lerp(-.16, .04, b) : lerp(-.62, .36, b), 0); R.hips.rotation.y += low ? 0 : lerp(-.22, .14, b); R.head.rotation.set(low ? lerp(.05, -.10, b) : .06, low ? 0 : lerp(.62, -.30, b), 0);
    R.hold(0, g, frame(D, E), 'axe', v(lerp(-.9, -.8, k), lerp(-.55, -.7, k), lerp(-1, -.5, k)), true); if (!torch) R.join(1, v(0, -.215, 0), rot(UP, low ? -.15 : -.25), 'axe', v(.8, -.8, -.1)); this.on.axe = 1; this.stow = false; this.slide = Math.min(1, this.slide + .14); R.settle = .30; R.act += '|chop' + this.n;
  }
  /** a straight right, or both palms against a palm trunk */
  punch(torch) {
    const s = this.s, R = this.R, q = s.target, t = PUNCH - s.swing, hit = PUNCH - PUNCH_HIT, back = ss(0, .10, t) * (1 - ss(.11, hit, t)), out = t < hit ? ss(.10, hit, t) : 1 - ss(hit + .06, PUNCH, t); R.calm = 1; this.busyHand(0); R.settle = .2; R.act += '|punch' + this.n;
    if (q) { const y = 1.24, z = .30 + .06 * out, r = q.r || .2; R.hips.position.z += .10 * out - .05 * back; R.crouch(.05, .06 * out); R.torso.rotation.set(-.06 * back + .24 * out, 0, 0); for (const i of torch ? [0] : [0, 1]) { const g = i ? 1 : -1; R.hold(i, v(g * .125, y, (q.d ?? .62) - Math.sqrt(Math.max(0, r * r - .0156)) - .03 * (1 - out) - .10 * back), palm(i, v(-g * .45, 0, 1), v(-g * .1, 1, .12)), 'flat', v(g * .8, -.7, -.2), true); } return; }
    R.torso.rotation.y += -back * .40 + out * .50; R.torso.rotation.x += out * .12; R.head.rotation.y -= -back * .3 + out * .4; R.hold(0, v(lerp(-.17, -.01, out), lerp(.18, .34, out), lerp(.20 - back * .14, .53, out)), frame(v(lerp(.2, .9, out), 1, 0), v(.05, .05, 1)), 'fist', v(-.9, -.7, -.4)); if (!torch) { this.on.free = 1; R.hold(1, v(.10, .30, .24), frame(v(-.3, 1, -.2), v(-.3, .3, 1)), 'fist', v(.8, -.9, -.2)); }
  }
  // ---- bow ----
  /** left arm long, right hand to the jaw, chest turned to the side, eyes along the arrow */
  aim(walk, dt) {
    const s = this.s, c = s.c, R = this.R; this.aimT += dt; const base = R.root.rotation.y, T = clamp(turn(base, c.camYaw()), -1.9, 1.9), el = clamp(Math.asin(clamp(c.camera.getWorldDirection(new V()).y, -1, 1)) + .05, -.75, .85), dr = this.dr = s.aiming ? Math.min(s.draw, 1) * ss(.10, .30, this.aimT) : 0, rel = s.aiming ? 0 : 1; R.calm = 1;
    if (walk) R.hips.rotation.y += -.30; const hy = walk ? -.30 : 0; R.torso.rotation.set(-.02 - el * .12, T - hy - 1.08, el * -.10); R.head.rotation.set(-el * .55 + .04, .98, .10); R.root.updateMatrixWorld(true);
    const a = v(Math.sin(T) * Math.cos(el), Math.sin(el), Math.cos(T) * Math.cos(el)), r = v(-Math.cos(T), 0, Math.sin(T)), up = v().crossVectors(a, r).normalize().multiplyScalar(-1); if (up.y < 0) up.negate(); const S = R.tor(v(0, .36, -.03)), A = S.clone().addScaledVector(v(0, 1, 0), .078).addScaledVector(r, .082).addScaledVector(a, .012), B = A.clone().addScaledVector(a, .625), bu = up.clone().addScaledVector(r, .14).normalize(), N = rel ? A.clone().addScaledVector(a, -.10).addScaledVector(r, .07) : B.clone().addScaledVector(a, -lerp(.21, .625, dr));
    R.hold(1, B.clone().addScaledVector(bu, -.058), frame(bu, a), 'bow', v(.35, -.8, 0).addScaledVector(r, -.6), true); R.hold(0, N, frame(bu.clone().addScaledVector(r, -.55), a.clone().addScaledVector(r, -.12).addScaledVector(up, .06)), rel ? 'relax' : 'string', r.clone().multiplyScalar(.45).add(v(0, -.60, 0)).addScaledVector(a, -1), true); this.on.free = this.on.aim = 1; this.on.axe = this.on.rod = this.on.coil = this.on.nut = 0; R.settle = rel ? .16 : .24; R.act += rel ? '|loose' : '|aim';
  }
  // ---- rope ----
  /** right hand swings and throws, left keeps the coil; then both hands on the rope, one behind the other along its pull */
  roping(co, ride, torch) {
    const s = this.s, c = s.c, R = this.R, q = R.tq; R.calm = 1; this.on.axe = this.on.rod = this.on.nut = this.on.coil = 0;
    if (co.type !== 'rope') { if (!torch && !ride) { R.hold(1, v(.225, .05, .25), frame(v(-.25, .25, 1), v(.15, -1, .2)), 'rope', v(.7, -.6, -.6)); this.on.coilL = 1; } this.on.free = 1; R.torso.rotation.y += co.type === 'swing' ? -.12 : .22 * ss(0, .16, co.t); R.head.rotation.y += co.type === 'swing' ? .10 : -.18;
      if (co.type === 'swing') { const w = co.t * 14, o = v(Math.cos(w), 0, Math.sin(w)).applyQuaternion(R.ownQ(ID)); R.hold(0, R.tor(v(-.235, .775, .035)).addScaledVector(o, .065), frame(v(.10, .15, -1).applyQuaternion(q), v(.12, 1, .15).addScaledVector(o, .25)), 'rope', v(-1, -.1, -.25).applyQuaternion(q), true); R.act += '|swing'; }
      else { const k = co.t, p = keys(k, [[0, -.26, .77, -.06], [.09, -.20, .74, .34], [.22, -.10, .40, .50], [.6, -.13, .26, .44]]); R.torso.rotation.x += .12 * Math.sin(clamp(k / .4, 0, 1) * Math.PI); R.hold(0, v(...p), frame(v(.75, .55 - ss(.05, .22, k) * .5, .1 + .7 * ss(.2, .5, k)), v(0, .15, 1)), k < .24 ? 'flat' : 'rope', v(-.9, -.5, -.5)); R.settle = .12; R.act += '|fling'; } return; }
    const H = co.target, n = H.neck?.[1] ? H.neck[1].getWorldPosition(v()) : v(H.pos.x, H.pos.y + .7, H.pos.z), d = R.own(n), pull = c.input.pull ? 1 : 0; this.pullK = lerp(this.pullK || 0, pull, .22); const k = this.pullK, j = Math.sin(co.t * 9) * .008 * k; if (!ride) { R.crouch(.05 + k * .07, 0, k * .05); R.torso.rotation.x -= .05 + k * .20; } else R.torso.rotation.x -= k * .16;
    const F = R.tor(v(.045, .185 + j, .40 - k * .07)); d.sub(F).normalize(); d.y = clamp(d.y, -.45, .45); d.x = clamp(d.x, -.8, .8); d.z = Math.max(.35, d.z); d.normalize(); const G = F.clone().addScaledVector(d, -.29).add(v(-.015, -.01, 0)); R.hold(1, F, frame(d, v(.25, -1, .1)), 'rope', v(.8, -.6, -.5), true); R.hold(0, G, frame(d, v(-.25, -1, .1)), 'rope', v(-.8, -.35, -.9), true); this.on.pull = this.on.free = 1; R.act += '|pull';
  }
  // ---- the things ----
  /** after the skeleton has moved: everything goes exactly where the palms are */
  hang(dt) {
    const s = this.s, R = this.R, o = this.on || {}, rest = !!s.rest, trans = s.c.mode() === 'trans', at = (m, G, p, e) => { m.position.copy(p); G.localToWorld(m.position); m.quaternion.copy(G.getWorldQuaternion(new Q())).multiply(new Q().setFromEuler(e)); m.updateMatrixWorld(true); }; R.belt.updateWorldMatrix(true, false); R.chest.updateWorldMatrix(true, false);
    // axe: in the hand near its head, further down the handle for a chop, or across the back of her belt
    s.axe.visible = !rest && !!s.items.axe; if (s.axe.visible) { if (o.axe) { const h = lerp(.205, .32 - HEAD, ss(0, 1, this.slide)); R.wear(0, s.axe, h, -Math.PI / 2); this.edge.set(EDGE, .32, 0).applyMatrix4(s.axe.matrixWorld); } else at(s.axe, R.belt, v(-.045, .015, -.158), new THREE.Euler(.10, 0, 1.38)); }
    // bow: on her back, clear of hat and hair, or in the left hand
    const b = s.bow; b.visible = !rest && !!s.items.bow; s.nock.visible = false; if (b.visible) { at(b, R.chest, v(.035, .035, -.215), new THREE.Euler(0, 0, .94)); if (this.bowK > 0) { const p = b.position.clone(), q = b.quaternion.clone(), k = ss(0, 1, this.bowK); R.wear(1, b); b.position.addScaledVector(v(0, 0, 1).applyQuaternion(b.quaternion), -.032); if (!o.aim) b.quaternion.multiply(rot(Z, .0)); b.position.lerpVectors(p, b.position.clone(), k); b.quaternion.copy(q.slerp(b.quaternion, k)); b.updateMatrixWorld(true); }
      const w = s.aiming ? ss(.13, .25, this.aimT) : 0, S = b.string.geometry.attributes.position, h = R.hand(0, new V()), l = b.worldToLocal(h.clone()), dr = w * (this.dr || 0); this.twang = (this.twang || 0) + dt; const hum = this.loose > 0 ? Math.sin(this.twang * 170) * .014 * Math.exp(-this.twang * 12) : 0; s.flex(b, dr); const z = -.16 - .055 * dr; S.setXYZ(0, 0, -.62 + .045 * dr, z); S.setXYZ(2, 0, .62 - .045 * dr, z); S.setXYZ(1, lerp(hum, l.x, w), lerp(0, l.y, w), lerp(-.16, Math.min(l.z, -.14), w)); S.needsUpdate = true;
      if (s.aiming && this.aimT > .09) { const rest_ = b.localToWorld(v(-.012, .058, .032)), d = rest_.clone().sub(h).normalize(), n = s.nock; n.visible = true; n.quaternion.setFromUnitVectors(Z, d); n.position.copy(h).addScaledVector(d, .40); n.updateMatrixWorld(true); } }
    // torch: raised in the left hand, or pushed through the back of her belt while she needs both
    const T = s.torchM; if (T.visible) { if (o.torch) R.wear(1, T, -.10); else at(T, R.belt, v(-.215, -.04, -.10), new THREE.Euler(-.42, 0, .62)); }
    const F = s.fish; F.rod.visible = !!o.rod && !rest; if (F.rod.visible) F.hang(R); this.coil.visible = !rest && !!(o.coil || o.coilL || o.pull); if (this.coil.visible) { const i = o.coilL ? 1 : 0; R.gripAt(i, this.coil.position, this.coil.quaternion); const y = v(0, 1, 0).applyQuaternion(this.coil.quaternion), f = y.setY(0).lengthSq() > .05 ? y.normalize() : v(Math.sin(R.root.rotation.y), 0, Math.cos(R.root.rotation.y)); this.coil.quaternion.copy(frame(UP, f)); this.coil.updateMatrixWorld(true); }
    for (const k in s.toss.hold) s.toss.hold[k].visible = false; if (o.nut && !rest && !trans && !(s.toss.arm > 0) && (s.toss.go || s.toss.kind)) { const m = s.toss.hold[s.toss.go?.k || s.toss.kind]; m.visible = true; R.gripAt(0, m.position, m.quaternion); if (m === s.toss.hold.stone) m.quaternion.multiply(rot(Z, -Math.PI / 2)); m.updateMatrixWorld(true); }
    this.bite.visible = !!o.bite && this.eatT > .22 && this.eatT < 1.0; if (this.bite.visible) { R.gripAt(o.bite - 1, this.bite.position, this.bite.quaternion); this.bite.scale.setScalar(clamp(this.eatT * 1.1 + .1, .3, 1)); this.bite.updateMatrixWorld(true); }
    this.paper.visible = !!o.paper; if (o.paper) { const a = R.hand(1, new V()), b = R.hand(0, new V()), two = a.distanceTo(b) < .30, e = R.crownAt.localToWorld(v(0, .06, .05)), u = v(0, 1, 0).applyQuaternion(R.chest.getWorldQuaternion(new Q())), m = two ? a.clone().add(b).multiplyScalar(.5) : a.clone().add(v(-.09, 0, 0).applyQuaternion(R.root.quaternion)); m.addScaledVector(u, .07); const n = e.sub(m).normalize(); this.paper.position.copy(m); const y = u.addScaledVector(n, -u.dot(n)).normalize(); this.paper.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(v().crossVectors(y, n), y, n)); }
  }
  /** where the coil hangs while the other hand works the loop, or nothing */
  coilAt() { if (!this.on?.coilL) return null; const h = this.R.hand(1, new V()); h.push = v(-.20, 0, .22).applyQuaternion(this.R.root.quaternion); return h; } // the rope swings clear of her face
  /** what the reins do: [left, right] hand positions in the world, or null where they lie on the neck */
  reins() { const s = this.s, R = this.R, o = this.on || {}, L = o.torch || o.lead && s.ropeSide || o.free && !(s.c.combo()?.type === 'swing' || s.c.combo()?.type === 'fly') || o.pet === 2 || o.bite === 2 || this.wh > 0 && !o.torch, r = o.nut || o.pet === 1 || o.bite === 1 || o.lead && !s.ropeSide || s.toss.arm > 0 || s.toss.on || !!s.c.combo() && s.c.combo().type !== 'break' || o.aim || this.wh > 0 && o.torch, l = L ? null : R.hand(1, new V()), h = r ? null : R.hand(0, new V()); return [l || h, h || l]; }
}
