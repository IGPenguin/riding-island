// How a horse moves. The clips in the model give each leg its style; this decides when every hoof lands and leaves,
// keeps it nailed to the ground in between, and bends the leg to reach it. So nothing skates, on slopes and in turns too.
import * as THREE from 'three';
import { height, smooth as ss } from './island.js';
const V = THREE.Vector3, Q = THREE.Quaternion, TAU = Math.PI * 2, { sin, cos, sqrt, abs, min, max, atan2, acos, hypot, floor } = Math, R = Math.random, clamp = (x, a, b) => x < a ? a : x > b ? b : x, fr = x => x - floor(x), damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt), wrap = a => atan2(sin(a), cos(a));
const LEGS = [0, 1, 2, 3].map(i => ['Upper', 'Lower', 'Cannon', 'Hoof'].map(p => `${i < 2 ? 'Front' : 'Hind'}_${p}_${i % 2 ? 'R' : 'L'}`));
const BODY = ['Hips', 'Spine', 'Chest', 'Neck1', 'Neck2', 'Neck3', 'Head', 'Jaw', 'Ear_L', 'Ear_R', 'Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5'], NC = BODY.length * 3 + 3, HIPS = 0, SPINE = 3, CHEST = 6, N1 = 9, N2 = 12, N3 = 15, HEAD = 18, JAW = 21, EL = 24, ER = 27, ROOT = 45, K = 32, KL = 6;
/** where the hoof meets the ground, seen from the fetlock joint: the tip of the toe */
const LIP = [-.553, .389], TOE = [[-.183, .143], [-.196, .142]];
// ---- the four gaits ----
// when each hoof (left fore, right fore, left hind, right hind) lands, as a part of the stride. Canter and gallop come in two leads.
const WALK = [.25, .75, 0, .5], TROT = [.5, 1, 0, .5], LAND = [[WALK, TROT, [.27, 1, 0, .70], [.27, 1.12, -.16, .70]], [WALK, TROT, [.5, .77, .20, .5], [.62, .77, .20, .34]]];
const DUTY = [[.57, .61], [.42, .43], [.37, .39], [.27, .30]], REACH = [.92, 1.12], UP = [2.0, 4.75, 8.0, 99], DOWN = [0, 1.75, 4.35, 7.4], MID = [[.665, -.585], [.69, -.52], [.715, -.42], [.72, -.36]], DROP = [-.012, -.030, -.055, -.075];
const period = (g, v) => g === 0 ? 1.42 / (1 + .30 * v) : g === 1 ? .74 - .025 * (v - 2.2) : g === 2 ? .60 - .012 * (v - 5) : max(.40, .48 - .013 * (v - 8));
/** the part of each clip's cycle where the hoof is on the ground: [lands, leaves] */
const CLIP = { Walk: [[.285, .72], [.785, 1.225], [-.02, .645], [.48, 1.145]], Trot: [[.50, .80], [0, .30], [-.02, .46], [.48, .93]], Gallop: [[.635, .765], [.50, .655], [0, .30], [-.075, .14]] };
/** how far the folded leg trails behind, against the clip */
const TRAIL = { Walk: [.8, 1], Trot: [.6, .9], Gallop: [.42, .8] };
const setQ = (q, x, y, z) => { const a = sin(x / 2), b = cos(x / 2), c = sin(y / 2), d = cos(y / 2), e = sin(z / 2), f = cos(z / 2); q._x = a * d * f + b * c * e; q._y = b * c * f - a * d * e; q._z = b * d * e + a * c * f; q._w = b * d * f - a * c * e; };

let T = null;
/** once: turn the clips into small tables of plain angles */
function tables(gltf) {
  if (T) return T; const rest = {}, q = new Q(), v = new V(), e = new THREE.Euler(); gltf.scene.traverse(b => { if (b.isBone) rest[b.name] = b; }); T = { body: {}, leg: {} };
  const clip = name => { const c = gltf.animations.find(a => a.name === name), tr = {}; for (const t of c.tracks) tr[t.name] = t.createInterpolant(new Float32Array(4)); return { D: c.duration, rot: (n, t, o) => { const r = tr[n + '.quaternion']; return r ? o.fromArray(r.evaluate(t)).normalize() : o.identity(); }, pos: (n, t, o) => { const r = tr[n + '.position']; return r ? o.fromArray(r.evaluate(t)) : o.copy(rest[n].position); } }; };
  const chain = ['Root', 'Hips'], front = [...chain, 'Spine', 'Chest'];
  const fk = (c, t, names) => { const p = new V(), r = new Q(), out = []; for (const n of names) { p.add(c.pos(n, t, v).clone().applyQuaternion(r)); r.multiply(c.rot(n, t, q)); const f = new V(0, 0, 1).applyQuaternion(r); out.push([p.clone(), atan2(-f.y, f.z)]); } return out; };
  for (const g of ['Idle', 'Graze', 'Walk', 'Trot', 'Gallop', 'Rear']) {
    const c = clip(g), B = T.body[g] = new Float32Array((K + 1) * NC); for (let k = 0; k <= K; k++) { const t = min(k / K * c.D, c.D - 1e-4); BODY.forEach((n, i) => { e.setFromQuaternion(c.rot(n, t, q)); B.set([e.x, e.y, e.z], k * NC + i * 3); }); c.pos('Root', t, v); B.set([v.x, v.y - .01, v.z], k * NC + ROOT); }
    if (g === 'Rear') { T.rear = LEGS.map((names, i) => { const o = new Float32Array((K + 1) * 4); for (let k = 0; k <= K; k++) fk(c, min(k / K * c.D, c.D - 1e-4), [...(i < 2 ? front : chain), ...names]).slice(-4).forEach((r, j) => { o[k * 4 + j] = r[1]; }); return o; }); T.rearD = c.D; }
    const W = CLIP[g]; if (!W) continue;
    T.leg[g] = LEGS.map((names, i) => { // rows over the leg's own cycle: first half on the ground, second half in the air. Angles, then the path of the toe
      const o = new Float32Array((K + 1) * KL), [a, b] = W[i], at = u => { const s = fr(u < .5 ? a + (b - a) * u * 2 : b + (a + 1 - b) * (u - .5) * 2) * c.D, r = fk(c, s, [...(i < 2 ? front : chain), ...names]).slice(-4), f = r[3], [ty, tz] = TOE[i >> 1], cs = cos(f[1]), sn = sin(f[1]); return [...r.map(x => x[1]), f[0].y + ty * cs - tz * sn, f[0].z + ty * sn + tz * cs]; };
      const lo = at(.5), td = at(.9999); for (let k = 0; k <= K; k++) { const u = k / K, r = at(min(u, .9999)), s = max(0, (u - .5) * 2), m = ss(0, 1, s); r[4] = s ? max(0, r[4] - lo[4] * (1 - m) - td[4] * m) : 0; r[5] = s ? (r[5] - (lo[5] + (td[5] - lo[5]) * m)) * TRAIL[g][i >> 1] : 0; r[4] += .035 * sin(s * Math.PI) ** .7; o.set(r, k * KL); } return o; });
  }
  T.leg.Canter = T.leg.Trot.map((a, i) => a.map((x, k) => x * .45 + T.leg.Gallop[i][k] * .55)); T.gaits = [T.leg.Walk, T.leg.Trot, T.leg.Canter, T.leg.Gallop]; return T;
}
const add = (tab, u, w, out) => { const x = fr(u) * K, k = floor(x), f = x - k, a = k * NC; for (let i = 0; i < NC; i++) { const p = tab[a + i]; out[i] += (p + (tab[a + NC + i] - p) * f) * w; } };

/** folded away: on the breastbone, elbows drawn back, the forearm on the ground and the cannon bone under it; the hind legs flat beside the belly. And paddling in the air on her back */
const LYING = [[.32, -1.42, 1.37, 2.19], [-.39, .55, -1.42, -.90]], PADDLE = [[-.75, -1.25, .35, 1.4], [-.55, .95, .25, 1.0]];
/** poses in the air, as angles: upper, lower, cannon, hoof. Fore legs then hind legs */
const FOLD = [[-.98, -1.50, 1.10, 2.10], [-.78, .74, .42, 1.5]], PUSH = [[-.55, -.75, .55, 1.2], [.30, .42, .55, 1.15]], REACHOUT = [[-.42, -.52, -.42, -.10], [-.55, .20, -.42, .25]], KICK = [[-.10, -.12, .02, .1], [.75, 1.35, 1.75, 2.3]], SKY = [1.05, 1.45, 1.62, 1.95];
/** flat on its side, as only foals sleep; [upper, lower, cannon, hoof] */
const FLAT = [[-.34, -.42, -.10, .55], [-.12, .52, .05, .62]];
const mixA = (o, a, b, k) => { for (let i = 0; i < 4; i++) o[i] = a[i] + (b[i] - a[i]) * k; return o; };
const B = new Float32Array(NC), G = new Float32Array(KL), tA = [0, 0, 0, 0], qh = new Q(), qs = new Q(), qc = new Q(), qi = new Q(), ql = new Q(), ph = new V(), ps = new V(), pc = new V(), P = new V(), Fv = new V();

export class Motion {
  constructor(bone, gltf) {
    this.T = tables(gltf); this.b = BODY.map(bone); this.root = bone('Root'); this.L = LEGS.map(n => n.map(bone)); this.w = [1, 0, 0, 0]; this.g = 0; this.lead = 0; this.leadT = 0; this.m = 0; this.go = false; this.B = new Float32Array(NC); this.last = -1; this.dip = this.dipV = 0; this.acc = 0; this.v0 = 0; this.air = 0; this.hit = 0;
    this.leg = LEGS.map(() => ({ st: 0, a: new V(), e: new V(), cur: new V(), from: new V(), s0: 0, s: 0, str: 1, pe: 0, p: 0, ang: [0, 0, 0, 0], jx: 0, jz: 0, dur: .4, fk: false, h: 0 }));
    this.flex = [0, 0, 0, 0]; this.shock = [9, 9, 9, 9]; this.tail = Array.from({ length: 5 }, () => [0, 0, 0, 0]); this.life = { look: 0, lookP: 0, lt: 0, wantY: 0, wantP: 0, ear: [0, 0], earW: [0, 0], earT: [0, 0], sw: 9, swT: 3 + R() * 5, swD: 1, rest: 0, restT: 4 + R() * 9, r: 0, snort: 9, snT: 12 + R() * 30, up: 0, upT: 8 + R() * 12, blink: 0, blT: 2 + R() * 4, tw: 9, twT: 5 + R() * 9, breath: R() * 6, ex: 0, chew: R() * 6, act: null, actT: 5 + R() * 12, lie: 0, lieW: 0, over: 0, overV: 0, side: 1, roll: 0, soft: 0, sniff: 0, alert: 0, groom: 0, gs: 1, nap: 0 }; this.measure();
  }
  /** lengths of the bones, again whenever a foal has grown */
  measure(f = 0) { const q = 1 - .10 * f, y = 1 + .17 * f; this.toe = TOE.map(([a, b]) => [a * y, b * q]); this.lip = [LIP[0] * (.886 - .05 * f), LIP[1] * (.886 - .05 * f)]; /* the face is drawn shorter than the bones say */ this.zk = q; this.geo = this.L.map(b => { const [u, l, c, h] = b.map(x => x.position), o = { S: u, u: [l.y, l.z], l: [c.y, c.z], c: [h.y, h.z], cx: l.x + c.x + h.x }; o.ul = hypot(...o.u); o.ll = hypot(...o.l); o.cl = hypot(...o.c); o.uA = atan2(o.u[1], -o.u[0]); o.lA = atan2(o.l[1], -o.l[0]); o.cA = atan2(o.c[1], -o.c[0]); return o; }); this.neckGeo = [3, 4, 5, 6].map(i => this.b[i].position); this.hip = this.b[0].position; this.sp = this.b[1].position; this.ch = this.b[2].position; this.long = (this.geo[2].ul + this.geo[2].ll + this.geo[2].cl) / 1.359; }

  /** H: the horse. Its root must already stand where it stands this frame */
  update(H, dt, t) {
    const s = H.size, rs = sqrt(s), T = this.T, W = this.w, M = H.root.matrix.elements, L = this.life, swim = H.swim || 0; if (this.last < 0 || t - this.last > .5 || t < this.last) this.fresh = true; else dt = min(.1, t - this.last); this.last = t; if (dt < 1e-5) dt = 1e-5;
    if (L.lie > .02 && !H.ridden) { H.speed = 0; H.turn = 0; } const v = H.speed / rs, om = H.turn, sl = (H.sl || 0) / rs, bk = (H.bk || 0) / rs, ob = hypot(sl, bk), pf = H.act?.k === 'trick' && H.pf ? 2.7 : 0 /* trotting on the spot */, u = max(v, ob, abs(om) * .62 * rs, pf), still = H.air || H.rearT >= 0; this.acc = damp(this.acc, clamp((H.speed - this.v0) / dt, -9, 9), 7, dt); this.v0 = H.speed;
    // ---- which gait, which lead ----
    const was = this.go; this.go = swim > .3 || (u > (was ? .06 : .10) && !(H.rearT >= 0)); let g = this.g; while (g < 3 && u > UP[g]) g++; while (g > 0 && u < DOWN[g]) g--; if (swim > .3) g = 1; if (g >= 2 && this.g < 2 && !(this.leadT > 0 && abs(om) < .15)) this.leadW = om > .02 ? 0 : om < -.02 ? 1 : this.leadW ?? 0; this.g = g;
    if (abs(om) > .35 && g > 1 && (om > 0 ? 0 : 1) !== this.leadW) { if ((this.leadT += dt) > .55) { this.leadW = om > 0 ? 0 : 1; this.leadT = 0; } } else this.leadT = 0; this.lead = damp(this.lead, this.leadW || 0, 5, dt); if (g < 2) this.lead = damp(this.lead, this.leadW || 0, 20, dt);
    for (let k = 0; k < 4; k++) W[k] = damp(W[k], k === g ? 1 : 0, 6, dt); if (!this.go && this.m < .05) { W[0] = 1; W[1] = W[2] = W[3] = 0; this.g = 0; } this.m = damp(this.m, this.go ? 1 : 0, this.go ? 6 : 4.5, dt); const m = this.m, ld = this.lead;
    const spin = abs(om) * ss(1.8, .6, v), pv = max(v, spin * 1.3); let per = 0; for (let k = 0; k < 4; k++) per += W[k] * period(k, pv); per *= rs * (1 - .13 * (H.stf || 0)); this.di = damp(this.di || 0, ob > .08 ? 1 : 0, 6, dt); this.hi = damp(this.hi || 0, H.hi || 0, 4, dt); this.lm = damp(this.lm || 0, H.lame ? 1 : 0, 3, dt); if (H.lame) this.li = H.lame - 1; this.hu = damp(this.hu || 0, H.lame ? H.hurt || 0 : 0, 1.6, dt); if (swim > .3) per = 1.05 - .1 * min(1, v / 2);
    if (this.go && !was && !this.fresh && !still) H.phase = fr((om > 0 ? .5 : 0) + .75); // set off with a hind leg
    if (this.landed && !H.air) { this.landed = 0; H.phase = fr(this.phi(H.speed > 6 ? 3 : g, ld > .5 ? 0 : 1) + .02); }
    if (this.go && !H.air) H.phase = fr(H.phase + dt / per); const F = H.phase;

    // ---- the trunk: hips, back, neck ----
    B.fill(0); H.idleT += dt; const rw = H.rearT < 0 ? 0 : ss(0, .25, H.rearT) * ss(T.rearD, T.rearD - .35, H.rearT), run = W[2] + W[3], gz = ss(.02, .97, L.g = damp(L.g || 0, H.graze * ss(1.4, .7, v), 3.2, dt)) * (1 - rw);
    if (m < .999) add(T.body.Idle, H.idleT / 4, 1 - m, B); if (m > .001) { if (W[0] > .01) add(T.body.Walk, F, m * W[0], B); if (W[1] > .01) add(T.body.Trot, F, m * W[1] * (1 - .6 * swim), B); if (run > .01) { if (ld < .99) this.bound(F - .70, m * (1 - ld), W); if (ld > .01) this.bound(F - .20, m * ld, W); } }
    if (gz > .004) this.grazing(gz, H, M, s); if (rw > .001) { for (let i = 0; i < NC; i++) B[i] *= 1 - rw; add(T.body.Rear, clamp(H.rearT / T.rearD, 0, .999), rw, B); B[ROOT + 2] -= .16 * rw * ss(.3, .8, -B[HIPS] / .7); }
    // seen from behind a walking horse sways: the hip sinks on the side whose leg swings
    { const a = sin((F - .06) * TAU), b = sin((F - .06) * TAU * 2), k = m * (1 - rw) * (1 - swim); B[HIPS + 2] += k * (W[0] * .034 * a + W[1] * .014 * a); B[SPINE + 2] -= k * (W[0] * .026 * a + W[1] * .010 * a); B[ROOT] += k * W[0] * .012 * a; B[HIPS + 1] += k * W[0] * .022 * cos((F - .06) * TAU); B[SPINE + 1] -= k * W[0] * .020 * cos((F - .06) * TAU); B[ROOT + 1] += k * W[1] * .010 * b;
      /* walking it nods with every step of a foreleg; trotting it only pulses */ const n = cos((F - .22) * TAU * 2) * k * (1 - gz), w = W[0] * ss(.2, 1.2, v); B[N1] += n * (w * .062 + W[1] * .018); B[N2] += n * (w * .030 + W[1] * .010); B[HEAD] -= n * (w * .062 + W[1] * .020); B[N1 + 1] += w * k * .020 * a; B[HEAD + 1] -= w * k * .024 * a; }
    B[ROOT + 1] += m * (W[0] * DROP[0] + W[1] * DROP[1] + W[2] * DROP[2] + W[3] * DROP[3]);
    { const k = (1 - m + m * (W[0] + W[1] * .5)) * (1 - rw) * (1 - swim); B[ROOT + 1] += .028 * k; B[HIPS] += .025 * k; } // the croup stands high, so the hocks open
    if (this.di > .01) { const k = this.di * m, e = clamp(sl * 1.6, -1, 1) * k; B[N1] += .10 * k; B[N3] += .05 * k; B[HEAD] += .15 * k; B[HIPS] += .05 * k * min(1, bk * 1.5); B[ROOT + 1] -= .018 * k; B[N1 + 1] -= e * .10; B[N3 + 1] -= e * .08; B[ROOT + 2] -= .02 * k; } if (this.hi > .01) { const k = this.hi * m; B[N1] += .16 * k; B[HEAD] += .06 * k; }
    if (H.hup || this.uk > .01) { this.uk = damp(this.uk || 0, H.hup?.k || 0, 6, dt); if (H.hup) this.ui = H.hup.leg; const k = this.uk, sd = this.ui % 2 ? -1 : 1; B[ROOT] -= sd * .040 * k; if (this.ui > 1) { B[HIPS + 2] -= sd * .045 * k; B[SPINE + 2] += sd * .035 * k; } else B[CHEST + 2] -= sd * .03 * k; }
    if (this.lm > .01) this.limp(F, m, W, v); if (H.stf > .05) { const k = H.stf * m; B[N1] -= .06 * k; B[HEAD] += .05 * k; B[SPINE] += .03 * k; B[HIPS + 2] *= 1 - .4 * k; }
    this.alive(H, dt, t, m, gz, rw, v); this.acts(H, dt, t, m, gz, rw, v); this.leap(H, dt, t);
    // braking sits it down on its haunches, setting off leans into it
    const br = clamp(this.acc * (this.acc < 0 ? -.030 * ss(1.2, 4, v) - .008 : -.016), -.06, .17) * m * (H.air ? 0 : 1); B[HIPS] -= br; B[SPINE] += br * .25; B[ROOT + 1] -= max(0, br) * .62; B[N1] -= br * .9; B[N2] -= max(0, br) * .3; B[HEAD] += br * 1.2; if (br > .06) B[JAW] += (br - .06) * .8; this.sit = br;
    const bend = clamp(om * .11, -.17, .17); B[N1 + 1] += bend; B[N2 + 1] += bend; B[N3 + 1] += bend * .8; B[CHEST + 1] += bend * .30; B[SPINE + 1] += bend * .25; B[HIPS + 1] -= bend * .3;
    if (swim > .01) { B[N1] -= .30 * swim; B[N2] -= .06 * swim; B[HEAD] += .26 * swim; B[ROOT + 1] += .02 * sin(F * TAU) * swim; }
    if (L.call > 0) { L.call -= dt; const g = ss(0, .22, L.call) * ss(1.25, 1.05, L.call); B[JAW] += (.105 + .02 * sin(t * 31)) * g; B[HEAD] -= .12 * g; L.lip = max(L.lip, .22 * g); } // what neighs has its mouth open
    L.jaw = B[JAW] = min(B[JAW], .27);
    for (let i = 0; i < 10; i++) setQ(this.b[i].quaternion, B[i * 3], B[i * 3 + 1], B[i * 3 + 2]); this.tails(H, dt, t, m, W, rw, swim); this.root.position.set(B[ROOT], B[ROOT + 1] + .01, B[ROOT + 2]); { const f = L.phi || 0, d = L.down || 0; if (d > .001 || this.wasDown) { const c = cos(f), n = sin(f), fo = H.uFoal.value, yc = 1.27 + .15 * fo, hy = sqrt((.345 * c) ** 2 + (.29 * (1 - .15 * fo) * n) ** 2) + .015, k = d; this.root.position.x += yc * n * k; this.root.position.y += (hy - yc * c) * k; this.root.quaternion.set(0, 0, sin(f / 2), cos(f / 2)); this.wasDown = d > .001; if (!this.wasDown) this.root.quaternion.identity(); } }

    // ---- the legs ----
    qh.copy(this.b[0].quaternion); ph.copy(this.hip).add(this.root.position); qs.multiplyQuaternions(qh, this.b[1].quaternion); ps.copy(this.sp).applyQuaternion(qh).add(ph); qc.multiplyQuaternions(qs, this.b[2].quaternion); pc.copy(this.ch).applyQuaternion(qs).add(ps);
    const vt = max(.05, u * per / rs), moved = this.fresh; this.fresh = false; let stepping = 0; for (const l of this.leg) if (l.st === 2) stepping++; if (this.air > 0 && !H.air) this.air = 0;
    const gH = H.groundAt || height;
    for (let i = 0; i < 4; i++) {
      const l = this.leg[i], hind = i >> 1, sd = i % 2 ? -1 : 1, sore = i === this.li ? this.hu || 0 : 0, geo = this.geo[i], qp = hind ? qh : qc, pp = hind ? ph : pc; let fk = this.pose(H, i, rw, tA);
      P.copy(geo.S).applyQuaternion(qp).add(pp); const Sx = P.x, Sy = P.y, Sz = P.z; if (fk === 9 && L.lie > 0 && L.over < .3 && Sy > (hind ? .55 : .37) + (L.lieW ? .12 : 0)) fk = 0; /* no leg folds before the body is down on it, and on the way up it is the first to move */
      if (fk > 0) { // in the air: a pose, not a place
        for (let j = 0; j < 4; j++) l.ang[j] = damp(l.ang[j], tA[j], fk, dt); l.fk = true; l.st = 1; const lay_ = (hind ? L.lh : L.lf) || 0, sp_ = lay_ * (sd * (hind ? .44 : .20) * (1 - L.roll * .6) * (1 - (L.fl || 0)) - L.phi * (1 - L.roll) * (1 - (L.fl || 0))) - (L.fl && sd === L.side ? sd * .26 * L.fl : 0); if (abs(L.phi) > .3) { l.cur.set(M[12], M[13], M[14]); this.write(i, qp, sp_, l.ang); continue; } const [a, b, c, h] = l.ang, k = this.toe[hind], y = Sy + ry(geo.u, a) + ry(geo.l, b) + ry(geo.c, c) + ry(k, h), z = Sz + rz(geo.u, a) + rz(geo.l, b) + rz(geo.c, c) + rz(k, h); this.world(M, Sx + geo.cx, y, z, l.cur); l.p = h; this.write(i, qp, sp_, l.ang); continue;
      }
      // what the clips say for this moment of the leg's own cycle
      const f = this.phi(-1, i), lam = fr(F - f), b0 = W[0] * DUTY[0][hind] + W[1] * DUTY[1][hind] + W[2] * DUTY[2][hind] + W[3] * DUTY[3][hind], beta = min(b0 * (1 - .07 * min(2, spin)) * (1 - .34 * sore), REACH[hind] * this.long / vt), len = vt * beta * (this.lm > .01 && i === this.li ? 1 - (.30 + .22 * sore) * this.lm : 1), down = !this.go || lam < beta, sw = down ? 0 : (lam - beta) / (1 - beta), q = down ? .5 * lam / beta : .5 + .5 * sw;
      G.fill(0); if (m > .01) for (let k = 0; k < 4; k++) if (W[k] > .01) { const x = q * K, n = min(K - 1, floor(x)), r = x - n, o = n * KL, tb = T.gaits[k][i]; for (let j = 0; j < KL; j++) G[j] += (tb[o + j] + (tb[o + KL + j] - tb[o + j]) * r) * W[k] * (j < 4 ? m : 1); }
      const mz = (W[0] * MID[0][hind] + W[1] * MID[1][hind] + W[2] * MID[2][hind] + W[3] * MID[3][hind]) * this.zk, zi = ((hind ? -.635 : .55) + (hind ? -.15 : .20) * (L.sp || 0) + (L.rise && !hind ? .30 * max(0, L.lh - L.lf) : 0)) * this.zk, slow = min(1, v / .5), z0 = zi + (mz - zi) * m * slow - (hind ? clamp(this.acc * .034, -.20, .03) * m : 0), x0 = (hind ? .171 : .163) * (1 - .28 * run * m) * (1 + .75 * (L.sp || 0)) * sd, dir = v > .02 ? v / u : ob > .02 ? -bk / u : 0, dirx = ob > .02 ? sl / u : 0; if (this.hi > .01) { G[4] *= 1 + this.hi * (hind ? .8 : 1.15); G[3] *= 1 + this.hi * .3; }
      const vx = om * z0 * per * beta + len * dirx, vz = len * dir - om * x0 * per * beta, k = down ? .5 - lam / beta : back(sw, -min(1.5, .62 * (1 - beta) / beta)); l.str = down ? 1 : max(ss(.22, 0, sw), ss(.74, .97, sw));
      if (this.go) { // ---- travelling ----
        if (!down && (l.st === 0 || moved)) l.ad = H.poles ? this.between(H, M, x0 + clamp(vx, -.5, .5) * .5, z0 + vz * .5, (1 - beta) * per) : 0; const nx = x0 + clamp(vx, -.5, .5) * k, nz = z0 + vz * k + G[5] * slow + (l.ad || 0) * (down ? 1 : ss(0, .7, sw)); this.world(M, nx, 0, nz, P); const free = swim > .3; l.h = free ? 0 : gH(P.x, P.z);
        if (free) { this.world(M, nx, G[4] * 1.1 + .05, z0 + k * .75 + G[5] * .7, P); l.st = 1; if (moved) l.e.set(0, 0, 0); else if (!l.free) { l.e.subVectors(l.cur, P); } l.free = 1; l.e.multiplyScalar(Math.exp(-6 * dt)); l.cur.copy(P).add(l.e); l.p = damp(l.p, G[3], 14, dt); }
        else {
          if (l.free) { l.free = 0; l.e.subVectors(l.cur, P); }
          if (moved) { l.st = down ? 0 : 1; P.y = l.h + (down ? 0 : G[4] * s); l.a.copy(P); l.cur.copy(P); l.e.set(0, 0, 0); l.s0 = 0; l.p = l.pe = 0; }
          else if (down && l.st) { // time to be on the ground: come straight down if it is not there yet
            if (l.fk || l.st === 2 || l.late) { if (!l.late) { l.late = 1; l.e.subVectors(l.cur, P); } l.e.multiplyScalar(Math.exp(-9 * dt)); l.e.y = 0; const y = l.cur.y - (l.h); l.cur.set(P.x + l.e.x, 0, P.z + l.e.z); l.cur.y = gH(l.cur.x, l.cur.z) + max(0, y - dt * max(2.2 * s, y * 11)); l.p = damp(l.p, 0, 16, dt); if (y < .03) this.land(H, l, i, max(v, ob)); }
            else { l.cur.set(P.x, l.h, P.z); this.land(H, l, i, max(v, ob)); }
          } else if (!down) {
            if (l.st === 0 || l.fk) { P.y = l.h + G[4] * s; l.e.subVectors(l.cur, P); l.s0 = sw; l.pe = l.p - G[3]; } if (l.st === 2 && !l.fk) { P.y = l.h + G[4] * s; l.e.subVectors(l.cur, P); l.s0 = sw; l.pe = l.p - G[3]; }
            l.st = 1; l.late = 0; P.y = l.h + G[4] * s; const kk = 1 - ss(0, .82, (sw - l.s0) / max(.15, 1 - l.s0)); l.cur.copy(P).addScaledVector(l.e, kk); l.cur.y = max(l.cur.y, l.h); l.p = G[3] * ss(1, .86, sw) + l.pe * (1 - ss(0, .35, (sw - l.s0) / max(.2, 1 - l.s0)));
          }
          if (l.st === 0) { l.cur.copy(l.a); const x = l.a.x - P.x, z = l.a.z - P.z, far = x * x + z * z, lim = .52 * s; if (far > lim * lim) { const q2 = 1 - lim / sqrt(far); l.a.x -= x * q2; l.a.z -= z * q2; l.a.y = gH(l.a.x, l.a.z); l.cur.copy(l.a); } l.p = damp(l.p, down && m > .5 ? ss(.80, 1.02, lam / beta) * (hind ? .50 : .42) + this.lay(H) : this.lay(H), 26, dt); }
        } l.fk = false;
      } else { // ---- standing: every hoof finds a comfortable spot and stays there ----
        const rest = max(L.rest === i ? L.r : 0, sore); if (moved || was) { l.jx = (R() - .5) * .05; l.jz = (R() - .5) * (hind ? .13 : .07); } const N = this.want(M, i, x0, zi + l.jz + (gz > .5 && !hind ? (H.id + (i % 2) & 1 ? .17 : -.11) : 0), l.jx, rest, P); l.h = gH(N.x, N.z); N.y = l.h;
        if (moved || hypot(N.x - l.cur.x, N.z - l.cur.z) > 2.2 * s) /* put somewhere else altogether */ { l.a.copy(N); l.cur.copy(N); l.st = 0; l.p = 0; } if ((l.up > .01 || L.act?.leg === i && L.act.w > .01) && l.st === 0) l.cur.copy(l.a); /* lent to her, or held up on purpose, it hangs elsewhere: no reason to step */ const ex = N.x - l.cur.x, ez = N.z - l.cur.z, off = hypot(ex, ez) / s;
        if (l.st === 1 || l.fk) { l.st = 2; l.from.copy(l.cur); l.s = 0; l.dur = .20 + min(.2, off * .4); l.pe = l.p; l.lift = max(0, .02 + off * .06); }
        else if (l.st === 0 && (off > .10 && stepping < 1 && !still || off > .5)) { l.st = 2; stepping++; l.from.copy(l.cur); l.s = 0; l.dur = .34 + min(.16, off * .3); l.pe = l.p; l.lift = .05 + min(.09, off * .22); }
        if (l.st === 2) { l.s = min(1, l.s + dt / l.dur / rs); const k2 = ss(0, 1, l.s); l.cur.lerpVectors(l.from, N, k2); l.cur.y = max(gH(l.cur.x, l.cur.z), l.from.y + (l.h - l.from.y) * k2 + sin(l.s * Math.PI) * l.lift * s); l.p = l.pe * (1 - k2) + sin(l.s * Math.PI) * .45; l.str = 1 - sin(l.s * Math.PI); if (l.s >= 1) { this.land(H, l, i, 0); } } else { l.str = sore ? 1 - ss(.05, .4, sore) : 1; l.cur.copy(l.a); l.p = damp(l.p, rest * .62 + this.lay(H), 5, dt); if (sore > .7) l.cur.y += ss(.7, 1, sore) * (.030 + .022 * sin(t * .7)) * s; } l.fk = false;
        { const A = L.act; if (A && A.leg === i && A.w > .01) { let y = 0, z = 0, p = 0; const c = A.k === 'paw' ? fr(A.t * 1.05) : clamp(A.t / A.len, 0, 1); if (A.k === 'paw') { const up = ss(0, .22, c) * ss(.46, .34, c); z = c < .40 ? .34 * ss(.02, .32, c) : .34 - .62 * ss(.42, .80, c) * (c < .84 ? 1 : 1) + .28 * ss(.84, 1, c); y = up * .30 + ss(.80, .88, c) * ss(1, .93, c) * .07; p = up * .9 + ss(.44, .78, c) * .55 * ss(.98, .84, c); if (c > .40 && A.c0 <= .40) { A.hits = (A.hits || 0) + 1; H.onPaw?.(l.cur, i); } A.c0 = c; } else if (A.k === 'hand') { const up = ss(0, .24, c) * ss(1, .80, c); z = up * .40; y = up * (.46 + .05 * sin(A.t * 7)); p = up * 1.15; } else { const up = ss(0, .35, c) * ss(.62, .5, c); y = up * .20; p = up * .7; if (c > .6 && !(A.c0 > .6)) { this.shock[i] = 0; H.onPaw?.(l.cur, i); } A.c0 = c; } const w = A.w * s; l.cur.x += sin(H.yaw) * z * w; l.cur.z += cos(H.yaw) * z * w; l.cur.y = gH(l.cur.x, l.cur.z) + y * w; l.p += (p - l.p) * A.w; l.str = 1 - min(1, y * 8) * A.w; } }
      }
      { const U = H.hup, w = l.up = U || l.up > .01 ? damp(l.up || 0, U?.leg === i && !this.go ? U.k : 0, 6, dt) : 0; if (w > .01) { /* lent to her: folded up behind, sole to the sky */ const z = (hind ? -.40 : -.30) * w * s, x = sd * .12 * w * s; l.cur.x += sin(H.yaw) * z + cos(H.yaw) * x; l.cur.z += cos(H.yaw) * z - sin(H.yaw) * x; l.cur.y = gH(l.cur.x, l.cur.z) + (hind ? .56 : .62) * w * s; l.p += ((hind ? 1.7 : 2.2) - l.p) * w; l.str = 1 - w; } }
      // ---- reach for it ----
      const dx = l.cur.x - M[12], dy = l.cur.y - M[13], dz = l.cur.z - M[14], i2 = 1 / (s * s), tx = (dx * M[0] + dy * M[1] + dz * M[2]) * i2, ty = (dx * M[4] + dy * M[5] + dz * M[6]) * i2, tz = (dx * M[8] + dy * M[9] + dz * M[10]) * i2; this.reach(i, hind, geo, Sx, Sy, Sz, tx, ty, tz, l, qp);
      // the muscle pulls hardest just before the hoof leaves, and shivers when it lands
      const pw = this.go ? min(1.15, .22 + v * .085 + max(0, this.acc) * .10) : .18, x = lam / beta; this.shock[i] += dt; this.flex[i] = damp(this.flex[i], (this.go ? down ? ss(0, .2, x) * (.35 + .75 * ss(.15, .75, x)) : .12 + .35 * ss(.05, .3, sw) * ss(.75, .4, sw) : l.st === 0 && L.rest !== i ? 1 : 0) * pw, 16, dt) + (this.shock[i] < .4 ? sin(this.shock[i] * 52) * Math.exp(-this.shock[i] * 11) * min(.05, v * .006) : 0);
    }
  }
  /** when hoof i lands in the stride; g = -1: in the mix of gaits going on now */
  phi(g, i) { const a = LAND[0], b = LAND[1], l = this.lead; if (g >= 0) return a[g][i] + (b[g][i] - a[g][i]) * l; let s = 0; for (let k = 0; k < 4; k++) if (this.w[k] > .001) s += this.w[k] * (a[k][i] + (b[k][i] - a[k][i]) * l); return s + this.w[0] * (this.di || 0) * (TROT[i] - WALK[i]); }
  /** a hoof that would come down on a pole lands beside it: how far to shift it along the horse */
  between(H, M, x, z, T) {
    this.world(M, x, 0, z, P); const fx = sin(H.yaw), fz = cos(H.yaw), X = P.x + fx * H.speed * T, Z = P.z + fz * H.speed * T; for (const q of H.poles) { const dx = X - q.x, dz = Z - q.z, d = dx * q.nx + dz * q.nz, dot = fx * q.nx + fz * q.nz; if (abs(d) > .20 || abs(dot) < .5 || abs(dx * q.nz - dz * q.nx) > q.half) continue; return clamp(((d < 0 ? -.21 : .21) - d) / dot / H.size, -.24, .24); } return 0;
  }
  /** short on one leg: the head goes up as that leg takes the weight and drops on the good one */
  limp(F, m, W, v) { const i = this.li, k = this.lm * m * min(1, v * (1 + this.hu)) * (1 + .75 * this.hu), x = cos((fr(F - this.phi(-1, i)) - .28) * TAU), sd = i % 2 ? -1 : 1; if (i < 2) { B[N1] -= .13 * x * k; B[HEAD] += .05 * x * k; B[ROOT + 1] += .016 * x * k; B[CHEST + 2] += sd * .022 * x * k; } else { B[HIPS + 2] += sd * .055 * x * k; B[SPINE + 2] -= sd * .035 * x * k; B[N1] += .05 * x * k; } }
  lay(H) { return (H.ground || 0) - H.pitch; }
  land(H, l, i, v) { l.late = 0; this.shock[i] = 0; l.fk = false; l.st = 0; l.a.copy(l.cur); if (v > .25) H.onHoof?.(l.cur.clone().add(Fv.set(-sin(H.yaw) * .07 * H.size, 0, -cos(H.yaw) * .07 * H.size)), i, H.speed); }
  world(M, x, y, z, o) { return o.set(M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]); }
  want(M, i, x, z, jx, rest, o) { return this.world(M, x + jx * (i % 2 ? -1 : 1) - rest * .03 * (i % 2 ? -1 : 1), 0, z + rest * .10, o); }
  /** canter and gallop: the back rocks once a stride, a: phase since the trailing hind landed */
  bound(a, w, W) {
    const c = W[2] * w, g = W[3] * w, r = x => cos((a - x) * TAU), rock = c * .080 + g * .066; const p = -r(.10) * rock, f = r(.30) * (c * .062 + g * .105), up = r(.93) * (c * .052 + g * .048), nod = r(.70) * (c * .125 + g * .150);
    B[HIPS] += p + f; B[ROOT + 1] += up + p * .52; B[SPINE] -= f * .75; B[CHEST] -= f * .35; const S = c + g; B[N1] += c * .085 + g * .315 + nod - p * .5; B[N2] += c * .055 + g * .165 + nod * .50; B[N3] += c * .03 + g * .085 + nod * .18; B[HEAD] += -c * .13 - g * .47 - nod * .95 + p * .4; /* a galloping horse makes itself long: neck out and down, nose forward, reaching once with every stride */ B[EL] -= g * .22 + c * .04; B[ER] -= g * .22 + c * .04; const sd = this.lead > .5 ? -1 : 1; B[HIPS + 2] += S * .034 * r(.12) * sd; B[SPINE + 2] -= S * .022 * r(.12) * sd; B[CHEST + 2] += S * .016 * r(.42) * sd; B[HIPS + 1] += S * .022 * r(.0) * sd; B[SPINE + 1] -= S * .020 * r(.0) * sd; B[ROOT] += S * .008 * r(.1) * sd;
  }
  /** what the lips come down to: the ground, or the water that stands on it. They go in, the nostrils don't */
  floor(H, x, z, k) { const g = (H.groundAt || height)(x, z), W = k > .05 && H.constructor.water; if (!W) return g; const w = W(x, z).water - .035; return w > g && w < g + 1.1 ? w : g; }
  /** head down: the whole neck reaches forward and down in one line from the withers and the lips find the real ground, uphill or down.
   * It bites, chews, and looks up now and then */
  grazing(w, H, M, s) {
    const L = this.life, up = 1 - L.up * .86, k = w * up, cp = .13, tp = B[HIPS] + B[SPINE] + (B[CHEST] + cp), [n1, n2, n3, hd] = this.neckGeo, bite = max(0, sin(L.chew * .8)) ** 6;
    const d = L.reach ??= 0, a = 1.58 + d, b = 1.66 + d * .9, c = 1.54 + d * .8, h = .46 + d * .25 + bite * .10, q0 = B[HIPS], q1 = q0 + B[SPINE]; let y = this.hip.y + .01 + B[ROOT + 1] - .035 + ry2(this.sp, q0) + ry2(this.ch, q1) + ry2(n1, tp), z = this.hip.z + B[ROOT + 2] + rz2(this.sp, q0) + rz2(this.ch, q1) + rz2(n1, tp); const y0 = y; z += rz2(n2, a) + rz2(n3, b) + rz2(hd, c); y += ry2(n2, a) + ry2(n3, b) + ry2(hd, c) + ry(this.lip, h) * H.headK; const zl = z + rz(this.lip, h) * H.headK;
    this.world(M, 0, y, zl, P); const gy = (this.floor(H, P.x, P.z, k) + .012 + (L.lapY || 0) + (L.lift || 0) - M[13] - M[9] * zl) / M[5]; L.reach = clamp(d + clamp((y - gy) / max(.45, z - .5), -.12, .12) * .5, -.7, .55);
    const T = [CHEST, B[CHEST] + cp, N1, a - tp, N2, b - a, N3, c - b, HEAD, h - c]; for (let i = 0; i < 10; i += 2) B[T[i]] += (T[i + 1] - B[T[i]]) * k; B[ROOT + 1] -= .035 * k;
    B[N1 + 1] += sin(H.idleT * .5 + H.id) * .07 * k; B[HEAD + 2] += bite * .10 * sin(L.chew * 1.9) * k; B[JAW] += w * (.024 + .028 * sin(L.chew * 2.6)) * (up < .5 ? .8 : 1); B[JAW + 1] += w * .05 * sin(L.chew * 1.3 + 1); if (L.lapY > 0) { /* licking the foal dry: long strokes, from the tail to the ears */ const a = this.last * 4.1; B[HEAD] += .11 * sin(a) * w; B[N3] -= .05 * sin(a) * w; B[N1 + 1] += .13 * sin(a * .13) * w; L.lip = max(L.lip || 0, .16 * max(0, sin(a)) * w); }
  }
  /** the small things a horse does all day */
  alive(H, dt, t, m, gz, rw, v) {
    const L = this.life, me = L.at || (H.ridden ? L.poi : H.constructor.me), quiet = 1 - min(1, v / 1.2), dx = me ? me.x - H.pos.x : 0, dz = me ? me.z - H.pos.z : 9, d = hypot(dx, dz), at = me ? wrap(atan2(dx, dz) - H.yaw) : 0, near = me && d > .9 && d < (L.alertW ? 80 : H.ridden ? 30 : 15) && !(H.ridden && v > 5.5); L.ex = damp(L.ex, v > 6 ? 1 : v > 3 ? .45 : 0, v > 6 ? .12 : .07, dt); L.breath += dt * TAU * (.22 + L.ex * 1.15); L.chew += dt * TAU * .55;
    // eyes and ears for whoever is near
    if ((L.lt -= dt) < 0) { L.lt = 1.5 + R() * 5; const see = near && abs(at) < 2.2 && R() < (L.alertW ? .85 : d < 7 ? .75 : .4); L.wantY = see ? 0 : (R() - .5) * (gz > .5 ? .25 : 1.1) * quiet; L.wantP = (R() - .6) * .18 * quiet; L.see = see; }
    const ly = L.at ? clamp(at, -1.35, 1.35) * 1.15 * quiet : L.see && near ? clamp(at, -1.25, 1.25) * (H.ridden ? .55 : 1) * (gz > .5 ? .18 + .5 * L.up : 1) * quiet : L.wantY * (.4 + .6 * quiet); L.look = damp(L.look, ly, 2.6, dt); L.lookP = damp(L.lookP, L.wantP, 2, dt); const y = L.look * (1 - rw) * (H.air ? .3 : 1) * (1 - (L.fl || 0)); B[N1 + 1] += y * .20; B[N2 + 1] += y * .26; B[N3 + 1] += y * .26; B[HEAD + 1] += y * .24; B[HEAD + 2] -= y * .10; { const p = L.lookP * .5 * (1 - gz * .9 * (1 - L.up)); B[N1] += p; B[HEAD] += p; } /* with its nose in the grass it stays there */
    for (const e of [0, 1]) { const o = e ? -1 : 1; if ((L.earT[e] -= dt) < 0) { L.earT[e] = .6 + R() * 3.4; const r = R(); L.earW[e] = near && r < .55 ? clamp(at * o, -.45, 2.3) * o : r < .8 ? 0 : (R() * 1.9 - .3) * o; } if (H.scare > 0) L.earW[e] = 0; if (H.ridden && L.earT[e] > 3.3) L.earW[e] = R() < .5 ? o * 1.5 : 0; const w = L.hark >= 0 ? e === L.hark ? clamp(at * o, -.2, 1.9) * o : .12 * o * sin(t * .8 + H.id) : H.scare > 0 || L.alert > .4 ? 0 : v > 6 ? o * (.55 + .30 * sin(t * .9 + e * 2 + H.id)) : L.earW[e]; L.ear[e] = damp(L.ear[e], w, 13, dt); B[(e ? ER : EL) + 1] += L.ear[e]; B[e ? ER : EL] -= abs(L.ear[e]) * .10; }
    // it lifts its head from the grass to look around, still chewing
    if (gz > .6) { if ((L.upT -= dt) < 0) { L.upT = L.upG ? 9 + R() * 14 : 2.5 + R() * 3; L.upG = L.upG ? 0 : 1; } } else { L.upG = 0; } L.up = damp(L.up, L.upG ? 1 : 0, 2.2, dt);
    // resting a hind leg
    if (this.go || rw > 0 || H.air) { L.rest = 0; L.r = 0; L.restT = 3 + R() * 7; } else { if ((L.restT -= dt) < 0) { if (L.r > .5 || L.rest) { L.go = 0; if (L.r < .04) { L.rest = 0; L.restT = 3 + R() * 6; } } else { L.rest = R() < .5 ? 2 : 3; L.go = 1; L.restT = 8 + R() * 12; } } L.r = damp(L.r, L.rest && L.go ? 1 : 0, 2.2, dt); }
    if (this.hu > .25) { L.rest = 0; L.r = damp(L.r, 0, 3, dt); L.restT = 5; } if (this.hu > .01) { const k = this.hu * (1 - m), q = this.li % 2 ? -1 : 1; B[ROOT] -= q * .034 * k; B[ROOT + 1] -= .012 * k; if (this.li < 2) { B[CHEST + 2] -= q * .035 * k; B[ROOT + 2] -= .030 * k; B[HIPS] -= .020 * k; } else { B[HIPS + 2] -= q * .06 * k; B[SPINE + 2] += q * .045 * k; } }
    const r = L.r * (1 - m), sd = L.rest === 2 ? 1 : -1; B[ROOT] -= r * sd * .030; B[HIPS + 2] -= r * sd * .062; B[SPINE + 2] += r * sd * .045; B[CHEST + 2] += r * sd * .017; B[ROOT + 1] -= r * .010; const sway = sin(t * .41 + H.id * 3) * .012 * (1 - m); B[ROOT] += sway; B[HIPS + 2] += sway * .5; B[ROOT + 1] += sin(L.breath) * .0016 * (1 + L.ex);
    // a snort: the neck shakes out
    if (v < 2.5 && gz < .4 && (L.snT -= dt) < 0) { L.snT = (gz < .15 ? 18 : 25) + R() * (gz < .15 ? 35 : 45); L.snort = 0; H.snorted = 1; } if (L.snort < 1.1) { L.snort += dt; const k = ss(0, .2, L.snort) * ss(1.1, .6, L.snort), a = sin(L.snort * 21) * k; B[N1 + 2] += a * .07; B[N2 + 2] += a * .12; B[N3 + 2] += a * .16; B[HEAD + 2] += a * .20; B[HEAD] += k * .12; B[N1] += k * .16; B[JAW] += k * .06; B[EL + 2] += a * .3; B[ER + 2] += a * .3; }
    if ((L.blT -= dt) < 0) { L.blT = 1.6 + R() * 5; L.blink = .24; } L.blink = max(0, L.blink - dt); if ((L.twT -= dt) < 0) { L.twT = 4 + R() * 14; L.tw = 0; L.twZ = -.35 + R() * .9; L.twS = R() < .5 ? -1 : 1; } L.tw += dt;
    if (H.happy > 40 && v < .5) B[HEAD] += .10; // enjoying it
  }
  /** nobody looks, so nothing is drawn: it lies down, rolls, rears and gets up again all the same */
  unseen(H, dt) {
    if (H.rearT >= 0 && !(H.hold > 0) && (H.rearT += dt) > 2.6) H.rearT = -1; const L = this.life; if (L.rise || !L.lieW && !(L.lie > 0)) return;
    L.lie = L.lieW ? min(1, L.lie + dt / 2.3) : max(0, L.lie - dt / 2); if (!L.lie) L.over = L.overV = 0; if (L.rollT >= 0 && L.lie >= 1 && (L.rollT += dt) > 7.6) { L.lieW = 0; L.rollT = -1; }
  }
  /** something to do: paw, shake the coat out, look for a fly on its flank, yawn, stamp, lie down, roll. Each comes and goes by itself; do(k) asks for one */
  do(k, o = {}) { const L = this.life; if (k === 'roll' || k === 'lie') { L.lieW = 1; L.rollT = k === 'roll' ? 0 : -1; L.side = R() < .5 ? -1 : 1; L.act = null; return; } const side = R() < .5 ? 0 : 1; L.act = { k, t: 0, w: 0, s: side ? -1 : 1, leg: k === 'paw' || k === 'hand' ? side : k === 'stamp' ? 2 + side : -1, len: { paw: 3.9, shake: 1.9, flank: 2.6, yawn: 3.4, stamp: .55, nod: 1.5, nudge: 1.3, no: 1.6, hand: 2.9, smile: 3.0, rub: 6.5, bliss: 60 }[k], c0: 0, ...o }; }
  acts(H, dt, t, m, gz, rw, v) {
    const L = this.life, free = !this.go && !H.air && rw < .01 && !(H.swim > .1) && !(H.scare > 0) && !(H.depth > .3); L.lip = 0; L.lt2 = (L.lt2 || 0) + dt;
    if (!free) { if (L.act) L.act.end = 1; } else if (!L.act && !L.lieW && L.lie < .01 && !L.groom && (L.actT -= dt) < 0) { const up = gz < .15; L.actT = (up ? 5 : 7) + R() * (up ? 11 : 15); const r = R(), dirty = H.dirt > .6 || L.shakeW; if (H.flyk > .3 && R() < H.flyk * .6) { L.actT *= 1 - .4 * H.flyk; this.do(up ? 'no' : 'stamp'); } else if (dirty && r < .45) this.do('shake'); else if (r < .20) this.do('flank'); else if (r < .36) this.do('stamp'); else if (r < .50) this.do(up && r < .43 ? 'no' : 'nod'); else if (r < .66) this.do(H.first ? 'nod' : 'paw'); else if (r < .80) { H.nibble = 1.6 + R() * .9; } else if (r < .90) this.do('shake'); else this.do('yawn'); L.shakeW = 0; }
    const A = L.act; if (A) { A.t += dt; const on = A.end || A.t > A.len - .35 ? 0 : 1; A.w += (on - A.w) * (1 - Math.exp(-dt * (A.k === 'shake' || A.k === 'stamp' ? 13 : 5.5))); const w = A.w * (1 - gz * .0), s = A.s, q = A.t;
      if (gz > .1 && A.k !== 'stamp') L.up = max(L.up, w); // the head comes out of the grass first
      if (A.k === 'paw') { B[N1] += .30 * w; B[N2] += .10 * w; B[HEAD] += .10 * w; B[ROOT] -= s * .035 * w; B[CHEST + 2] += s * .03 * w; L.sniff = w * .5; }
      else if (A.k === 'shake') { const a = sin(q * 31), b = sin(q * 31 - 1.3), c = sin(q * 31 - 2.4), e = ss(.15, .5, q), f = ss(.35, .7, q); B[N1] += .30 * w; B[HEAD] += .14 * w; B[N1 + 2] += a * .09 * w; B[N2 + 2] += a * .15 * w; B[N3 + 2] += a * .20 * w; B[HEAD + 2] += a * .26 * w; B[CHEST + 2] += b * .035 * w * e; B[SPINE + 2] += b * .040 * w * e; B[HIPS + 2] += c * .040 * w * f; B[EL + 2] += a * .5 * w; B[ER + 2] += a * .5 * w; L.blink = w > .5 ? .12 : L.blink; if (q > .5 && !A.puff) { A.puff = 1; H.shook = 1; H.dirt = max(.1, H.dirt * .6); } }
      else if (A.k === 'flank') { const n = max(0, sin(q * 9)) * ss(.7, 1, q); B[N1 + 1] += s * .46 * w; B[N2 + 1] += s * .52 * w; B[N3 + 1] += s * .52 * w; B[HEAD + 1] += s * .30 * w; B[CHEST + 1] += s * .10 * w; B[N1] += .42 * w; B[N2] += .12 * w; B[HEAD] += (.10 + n * .06) * w; B[HEAD + 2] -= s * .2 * w; B[JAW] += n * .12 * w; }
      else if (A.k === 'yawn') { const g = w * ss(.4, 1.1, q); B[N1] -= .06 * w; B[N3] -= .10 * w; B[HEAD] -= .42 * g; B[JAW] += g * (.215 + .025 * sin(q * 5)); B[JAW + 1] += g * .11 * sin(q * 3.1); L.lip = g * .30; B[HEAD + 2] += g * .16 * sin(q * 1.7); L.soft = max(L.soft, g); }
      else if (A.k === 'nudge') { const p = ss(.30, .52, q) * ss(.95, .62, q); B[N1] += (.40 - .26 * p) * w; B[N2] += (.10 - .10 * p) * w; B[HEAD] -= (.02 + .30 * p) * w; B[ROOT + 2] += .05 * p * w; L.sniff = w; }
      else if (A.k === 'no') { const a = sin(q * 8.5) * ss(1.6, 1.1, q); B[N2 + 1] += a * .12 * w; B[N3 + 1] += a * .18 * w; B[HEAD + 1] += a * .26 * w; }
      else if (A.k === 'hand') { B[ROOT] -= s * .045 * w; B[CHEST + 2] += s * .035 * w; B[N1] += .16 * w; B[HEAD] += .10 * w; }
      else if (A.k === 'smile') { const g = w * ss(.2, .7, q); B[N1] -= .16 * g; B[N3] -= .14 * g; B[HEAD] -= .52 * g; B[JAW] += g * (.045 + .015 * sin(q * 7)); B[JAW + 1] += g * .04 * sin(q * 5); L.lip = g * (1 + .10 * sin(q * 11)); L.soft = max(L.soft, g); }
      else if (A.k === 'rub') { const a = sin(q * 6.6) * w; B[ROOT] += a * .042; B[HIPS + 2] += a * .055; B[SPINE + 2] -= a * .035; B[HIPS + 1] += a * .05; B[N1] += .24 * w; B[HEAD] -= .16 * w; B[HEAD + 2] += a * .10; B[JAW] += .05 * w; }
      else if (A.k === 'bliss') { B[N1] += (.20 + .02 * sin(q * 1.1)) * w; B[N2] += .06 * w; B[HEAD] -= (.36 + .03 * sin(q * 2.3)) * w; B[HEAD + 2] += .12 * sin(q * 1.7) * w; B[JAW] += (.055 + .045 * sin(q * 19)) * w; B[JAW + 1] += .12 * sin(q * 13) * w; B[EL + 1] += .5 * w; B[ER + 1] -= .5 * w; L.soft = 1; }
      else if (A.k === 'nod') { const a = sin(q * 7.5) * ss(1.5, 1, q); B[N1] += a * .10 * w; B[N3] += a * .06 * w; B[HEAD] += a * .16 * w; }
      if (A.w < .02 && (A.end || A.t > A.len)) { L.act = null; L.sniff = 0; } }
    // grooming a friend: neck out to the side, small bites along its withers
    if ((L.groom = damp(L.groom, L.groomW ? 1 : 0, 2.4, dt)) > .01) { const k = L.groom, n = sin(L.lt2 * 11) * .5 + .5, y = sin(L.lt2 * .7); B[N1] += (.40 + .05 * y) * k; B[N2] += .20 * k; B[HEAD] += (-.36 + n * .05) * k; B[N1 + 1] += L.gs * (.16 + .03 * y) * k; B[N2 + 1] += L.gs * .16 * k; B[HEAD + 1] += L.gs * .10 * k; B[HEAD + 2] += sin(L.lt2 * 5.3) * .06 * k; B[JAW] += (.05 + n * .08) * k; B[JAW + 1] += sin(L.lt2 * 8) * .05 * k; }
    // one of them keeps watch: neck high, ears on the same point, nostrils open
    L.alert = damp(L.alert, L.alertW ? 1 : H.nerve > .3 ? min(1, H.nerve * 1.3) : 0, 3, dt); if (L.alert > .01) { const k = L.alert * (1 - gz) * (1 - m * .6); B[N1] -= .20 * k; B[N2] -= .06 * k; B[HEAD] += .10 * k; }
    // head low to somebody small: her shoulder, her pillow. And the front end down for a bow
    if ((L.low = damp(L.low || 0, L.lowW || 0, 2.6, dt)) > .003) { const k = L.low * (1 - m); B[N1] += .46 * k; B[N2] += .10 * k; B[HEAD] -= .10 * k; L.soft = max(L.soft, k * .8); }
    // long and low, letting go of the topline on the move; and licking its lips
    if ((L.long = damp(L.long || 0, L.longW || 0, 1.3, dt)) > .003) { const k = L.long; B[N1] += .50 * k; B[N2] += .12 * k; B[N3] += .02 * k; B[HEAD] -= .20 * k; L.soft = max(L.soft, k * .4); }
    // leaning into the collar: weight over the forehand, neck low and forward, the quarters pushing from behind
    if ((L.tow = damp(L.tow || 0, L.towW || 0, 4, dt)) > .003) { const k = L.tow, b = m * sin(H.phase * TAU * 2 + .6) * k; B[ROOT + 2] += .135 * k + .020 * b; B[ROOT + 1] -= .052 * k; B[HIPS] += .075 * k + .012 * b; B[SPINE] -= .030 * k; B[N1] += .30 * k + .035 * b; B[N2] += .13 * k; B[N3] += .02 * k; B[HEAD] -= .10 * k + .03 * b; }
    // leaning into a hand on its flank: the weight goes over, the hooves stay where they are. +1: to its left
    if (abs(L.lean = damp(L.lean || 0, H.act?.lean || 0, 4.5, dt)) > .003) { const k = L.lean; B[ROOT] += .100 * k; B[HIPS + 2] -= .062 * k; B[ROOT + 1] -= .010 * abs(k); B[N1 + 2] += .035 * k; B[N1 + 1] += .10 * k; B[HEAD + 1] += .08 * k; }
    if ((L.lick = damp(L.lick || 0, L.lickW || (H.nibble > 0 ? 1 : 0), 5, dt)) > .01) { const k = L.lick, a = sin(L.lt2 * 9.5); B[JAW] += (.055 + .050 * a) * k; B[JAW + 1] += .07 * sin(L.lt2 * 4.7) * k; L.lip = max(L.lip, k * (.12 + .16 * max(0, sin(L.lt2 * 4.7 + 1)))); } if (H.nibble > 0) H.nibble -= dt;
    if ((this.pin = damp(this.pin || 0, H.sulk ? 1 : H.pin || 0, 8, dt)) > .01) { const k = this.pin; B[EL] -= .55 * k; B[ER] -= .55 * k; B[EL + 1] += .7 * k; B[ER + 1] -= .7 * k; if (L.swT > 1.6) L.swT = .5 + R() * 1.1; }
    // half closed eyes: dozing, being stroked, lying in the sun
    L.soft = damp(L.soft, max(L.groom * .8, L.r * .55 * (1 - m), L.lie > .9 && !(L.roll > .1) ? .55 + .4 * L.nap : 0, H.happy > 42 && v < .4 ? .85 : 0), 2.2, dt);
    // ---- down, over and up again
    if (L.lieW && (this.go && L.lie < .1 || H.scare > 0 || H.air || H.nerve > .35)) L.lieW = 0;
    const q0 = L.lie; L.lie = L.lieW ? min(1, L.lie + dt / 2.3) : max(0, L.lie - dt / (H.scare > 0 || H.nerve > .35 ? .9 : 2.0) * (abs(L.over) < .25 ? 1 : 0)); const down = L.lie >= q0 && L.lieW; L.lf = down || L.lie >= 1 ? ss(.02, .55, L.lie) : ss(.30, .95, L.lie); L.lh = down || L.lie >= 1 ? ss(.34, .98, L.lie) : ss(.02, .72, L.lie); if (L.rise) { /* family.js moves front and back one by one */ L.lf = L.rise.f; L.lh = L.rise.h; L.lie = max(L.lf, L.lh); L.lieW = L.lie > .002 ? 1 : 0; }
    if (L.lie > .001) {
      if (L.rollT >= 0 && L.lie >= 1) L.rollT += dt; const T_ = L.rollT, W = T_ > .5 && T_ < 7.4 && L.lieW ? (T_ < 1.3 ? 1.35 : 2.15 + .95 * sin((T_ - 1.3) * 2.35)) : L.flatW ? 1.40 : .20; L.overV += ((W * (T_ > 6.6 ? .2 : 1) - L.over) * 16 - L.overV * 6) * dt; L.over = clamp(L.over + L.overV * dt, 0, 3.3); if (T_ > 7.6) { L.lieW = 0; L.rollT = -1; L.shakeW = 1; L.actT = 2.4; H.dirt = H.tk?.rg ? max(H.dirt, .45) : 1; }
      L.down = L.rise ? L.lh : (L.lf + L.lh) / 2; L.phi = L.side * L.over * ss(.75, 1, L.lie); L.roll = damp(L.roll, L.over > .8 && !L.flatW ? 1 : 0, 4, dt); L.fl = L.flatW || L.fl > .01 ? damp(L.fl || 0, L.flatW && L.over > .5 ? 1 : 0, 3, dt) : 0; if (L.fl) { B[N1] += .34 * L.fl; B[N1 + 1] -= L.side * .15 * L.fl; B[N2 + 1] -= L.side * .03 * L.fl; B[N3 + 1] += L.side * .06 * L.fl; B[HEAD] -= .10 * L.fl; } const d = L.down, o = ss(.9, 2.2, L.over), si = ss(.5, 1.3, L.over), up = d * (1 - si), nd = L.nap * up; if (L.over > 1 && !H.dusty) H.rolls = 1;
      B[HIPS] += (L.lf - L.lh) * (L.rise ? .82 : .34); B[SPINE] -= (L.lf - L.lh) * .06; B[N1] += (L.lf - L.lh) * -.25 + d * .10 + o * .85 + nd * .50 + sin(d * Math.PI) * .30; B[N2] += o * .20 + nd * .16; B[N3] += nd * .06; B[HEAD] += d * -.05 - o * .3 - nd * .34; B[HIPS + 2] += L.side * d * .10 * (1 - si); B[N1 + 1] += L.side * -.10 * d + sin(L.lt2 * 4.4) * .16 * L.roll; B[HEAD + 1] += sin(L.lt2 * 4.4 - .8) * .2 * L.roll; B[SPINE + 1] += sin(L.lt2 * 4.4) * .10 * L.roll; B[HIPS + 1] -= sin(L.lt2 * 4.4) * .08 * L.roll;
      if (!L.lieW && L.lie > .3 && L.lie < .75) B[N1] -= .30 * sin((L.lie - .3) / .45 * Math.PI); // the neck throws itself up to help the shoulders
    } else { L.lf = L.lh = L.down = L.phi = L.over = L.overV = L.roll = L.fl = 0; } if (L.nurseW || L.nu > .004 || L.swayW || L.sw_ > .004) this.newborn(H, dt, t); if ((L.bow = damp(L.bow || 0, L.bowW || 0, 3.2, dt)) > .004 && !(L.lie > .001)) { const k = L.lf = L.bow; L.down = k * .46; B[HIPS] += .36 * k; B[SPINE] -= .05 * k; B[N1] += .34 * k; B[N2] += .16 * k; B[HEAD] += .28 * k; }
  }
  /** the first days: neck stretched under the mother's flank, and legs that do not belong to it yet */
  newborn(H, dt, t) {
    const L = this.life, k = L.nu = damp(L.nu || 0, L.nurseW || 0, 3.2, dt), w = L.sw_ = damp(L.sw_ || 0, L.swayW || 0, 3, dt), q = max(0, sin(t * 1.9 + H.id)) ** 10;
    if (k > .004) { B[N1] += (.62 - .10 * q) * k; B[N2] += (.10 - .06 * q) * k; B[HEAD] -= (.62 + .12 * q) * k; B[HEAD + 2] += (L.gs || 1) * .34 * k; B[N3 + 1] += (L.gs || 1) * .10 * k; B[ROOT + 2] += .05 * q * k; B[ROOT + 1] -= .02 * k; B[JAW] += (.035 + .030 * sin(t * 8.5)) * k; L.lip = max(L.lip, .10 * k); L.soft = max(L.soft, .6 * k); }
    if (w > .004) { const a = sin(t * 2.3 + H.id), b = sin(t * 3.7 + 1); B[ROOT] += .050 * a * w; B[ROOT + 2] += .026 * b * w; B[ROOT + 1] -= (.035 + .018 * abs(b)) * w; B[HIPS + 2] += .075 * a * w; B[CHEST + 2] -= .050 * sin(t * 2.3 + H.id - .7) * w; B[N1] += (.16 + .07 * b) * w; B[HEAD] -= .10 * w; B[N1 + 1] -= .08 * a * w; }
  }
  /** jumping and bucking: the trunk */
  leap(H, dt, t) {
    if (H.air) { if (!this.up) { this.up = 1; this.v0y = max(1, H.vy); this.air = 0; } this.air += dt; const u = this.u = clamp((this.v0y - H.vy) / (2 * this.v0y), 0, 1.1), arc = sin(min(1, u) * Math.PI); if (H.buck > .02) { const k = H.buck; B[ROOT + 1] += .42 * max(0, H.pitch); B[N1] += .42 * k; B[N2] += .30 * k; B[N3] += .14 * k; B[HEAD] -= .30 * k; B[HIPS] += .16 * k; B[SPINE] += .10 * k; B[HIPS + 2] += .12 * k * (H.buckS || 1); } else { B[N1] += -.12 * ss(.35, 0, u) + .24 * arc; B[N2] += .10 * arc; B[HEAD] -= .24 * arc; B[HIPS] += -.10 * arc + .16 * ss(.55, .95, u); B[SPINE] += .10 * arc; B[N1] -= .20 * ss(.7, 1, u); if (H.capW > .01) { const k = H.capW; B[HIPS] += .20 * k; B[SPINE] += .07 * k; B[N1] -= .16 * k; B[HEAD] += .10 * k; } } }
    else if (this.up) { this.up = 0; this.landed = 1; this.dipV = -min(1.9, .34 + abs(this.v0y) * .21) * (H.swim > .3 ? .2 : 1); } // the legs take the weight
    this.dipV += (-this.dip * 95 - this.dipV * 13) * dt; this.dip += this.dipV * dt; B[ROOT + 1] += this.dip; B[HIPS] -= this.dip * .85; B[SPINE] += this.dip * .5; B[N1] -= this.dip * 1.9; B[HEAD] += this.dip * .6;
  }
  /** legs that are not on the ground at all; returns how fast to get into the pose, 0: no pose */
  pose(H, i, rw, o) {
    const hind = i >> 1, Y = this.life; { const w = hind ? Y.lh : Y.lf; if (w > (Y.rise ? .80 : .42)) { const p = Y.roll; mixA(o, LYING[hind], PADDLE[hind], p); if (!hind) o[0] -= .25 * H.uFoal.value * (1 - p); if (Y.fl > .01) mixA(o, o, FLAT[hind], Y.fl); if (p > .01) { const a = sin(Y.lt2 * 5.2 + i * 1.7) * p; o[0] += a * .26; o[1] += a * (hind ? .30 : -.34); o[2] += a * .3; o[3] += a * .3; } if (p < .01 && !(Y.fl > .01) && (i % 2 ? Y.side < 0 : Y.side > 0)) { /* the side that lies higher */ if (hind) { o[0] += .28 - .20 * H.uFoal.value; o[1] -= .06; } else { o[0] -= .18; o[1] += .04; o[2] += .07; } } return 9; } } if (H.air) {
      if (H.swim > .3) return 0; if (H.buck > .02 || this.v0y < 3.6) { if (!hind) return 0; mixA(o, FOLD[1], KICK[1], ss(.15, .75, H.buck) * (i % 2 ? .9 : 1)); return 12; }
      const u = this.u, lag = i === (this.lead > .5 ? 1 : 0) ? .06 : 0; if (hind) { if (this.air < .10) return 0; const a = ss(.05, .42, u - lag * .5), b = ss(.62, 1, u); mixA(o, PUSH[1], FOLD[1], a); mixA(o, o, REACHOUT[1], b); if (H.capW > .01) { mixA(o, o, SKY, H.capW * (i % 2 ? 1 : .96)); return 24; } return 13; }
      const a = ss(-.06, .2, u), b = ss(.56 - lag, .92 - lag, u); mixA(o, PUSH[0], FOLD[0], a); mixA(o, o, REACHOUT[0], b); if (lag) o[1] -= .10; if (H.capW > .01) mixA(o, o, FOLD[0], H.capW); return 17;
    }
    if (rw > .25 && !hind) { const x = clamp(H.rearT / this.T.rearD, 0, .999) * K, k = floor(x), f = x - k, tb = this.T.rear[i]; for (let j = 0; j < 4; j++) { const a = tb[k * 4 + j]; o[j] = a + (tb[k * 4 + 4 + j] - a) * f; } const paw = sin(H.rearT * 9 + (i % 2) * 2.4) * rw; o[1] += paw * .20; o[2] += paw * .34; o[3] += paw * .30; return rw > .9 || H.rearT < 1 ? 20 : ss(.25, .6, rw) * 20 + .01; } return 0;
  }
  /** two bones and a shoulder: bend the leg so its toe is at (x, y, z) in the horse's own space */
  reach(i, hind, g, Sx, Sy, Sz, x, y, z, l, qp) {
    const k = this.toe[hind], dx = x - Sx, full = g.ul + g.ll + g.cl; let p = l.p, a = G[0] , b = G[1], c = G[2], Fy = 0, Fz = 0, h = 0, D = 0, tilt = 0;
    for (let n = 0; n < 6; n++) { const fy = y - ry(k, p) - Sy; Fz = z - rz(k, p) - Sz; h = sqrt(max(.01, dx * dx + fy * fy - g.cx * g.cx)); tilt = atan2(dx, -fy) - atan2(g.cx, h); D = hypot(h, Fz); if (D < full * .992 || p > 1.0 || Fz > 0) break; p += .16; } // too far behind: the heel comes up first
    l.pp = p; Fy = -h; if (D > full * .999) { const q = full * .999 / D; Fy *= q; Fz *= q; D = full * .999; }
    const aF = atan2(Fz, -Fy), gy = ry(g.u, a) + ry(g.l, b) + ry(g.c, c), gz = rz(g.u, a) + rz(g.l, b) + rz(g.c, c); let uA = g.uA - a + wrap(aF - atan2(gz, -gy)) * (hind ? .55 : .60); uA = hind ? clamp(uA, .12, 1.75) : clamp(uA, -1.35, .28); const Rm = (g.ll + g.cl) * (hind ? .985 : .9985), Rn = abs(g.ll - g.cl) + .16;
    for (let n = 0; n < 2; n++) { const ez = g.ul * sin(uA), ey = -g.ul * cos(uA), e = hypot(Fz - ez, Fy - ey), lim = e > Rm ? Rm : e < Rn ? Rn : 0; if (!lim) break; const cg = clamp((g.ul * g.ul + D * D - lim * lim) / (2 * g.ul * D), -1, 1); uA = aF + acos(cg) * (hind ? 1 : -1); }
    if (!hind && l.str > 0) { const r = (g.ll + g.cl) * .9975, cg = (g.ul * g.ul + D * D - r * r) / (2 * g.ul * D); if (cg < 1 && cg > 0) uA += (aF - acos(cg) - uA) * l.str * ss(0, .4, cg); } // a fore leg that carries weight is straight at the knee; the shoulder gives instead
    const ez = g.ul * sin(uA), ey = -g.ul * cos(uA), wz = Fz - ez, wy = Fy - ey, e = min(hypot(wz, wy), g.ll + g.cl - 1e-4), an = acos(clamp((g.ll * g.ll + e * e - g.cl * g.cl) / (2 * g.ll * e), -1, 1)), lA = atan2(wz, -wy) + (hind ? -an : an), kz = ez + g.ll * sin(lA), ky = ey - g.ll * cos(lA), cA = atan2(Fz - kz, -(Fy - ky)); l.ang[0] = g.uA - uA; l.ang[1] = g.lA - lA; l.ang[2] = g.cA - cA; l.ang[3] = p; this.write(i, qp, tilt, l.ang);
  }
  write(i, qp, tilt, [a, b, c, h]) {
    const [U, Lo, C, Hf] = this.L[i], sz = sin(tilt / 2), cz = cos(tilt / 2), sx = sin(a / 2), cx = cos(a / 2); ql.set(sx * cz, sx * sz, cx * sz, cx * cz); qi.copy(qp).conjugate().multiply(ql); const q = U.quaternion; q._x = qi._x; q._y = qi._y; q._z = qi._z; q._w = qi._w; const x = (o, r) => { const q = o.quaternion; q._x = sin(r / 2); q._y = q._z = 0; q._w = cos(r / 2); }; x(Lo, b - a); x(C, c - b);
    const s1 = sin(-c / 2), c1 = cos(c / 2), s2 = sin(h / 2), c2 = cos(h / 2), z = Hf.quaternion; z._x = s1 * cz * c2 + c1 * cz * s2; z._y = s1 * sz * c2 - c1 * sz * s2; z._z = -c1 * sz * c2 - s1 * sz * s2; z._w = c1 * cz * c2 - s1 * cz * s2;
  }
  /** five springs in a row: it streams at speed, hangs at rest, swishes at flies */
  tails(H, dt, t, m, W, rw, swim) {
    const L = this.life, S = this.tail, h = min(dt, .033), lift = m * (W[0] * .10 + W[1] * .34 + W[2] * .50 + W[3] * .62) + rw * .40 + (H.air ? .35 : 0) + swim * .60 + (L.muW || 0) * 1.05 + max(0, this.tl = damp(this.tl || 0, L.tlW || 0, 3, dt)) * .62 * (1 - .4 * m), tuck = max(0, -this.tl), sw = H.graze > .5 ? .7 : 1; if ((L.swT -= dt) < 0) { L.swT = (1.4 + R() * 7) * (m > .5 ? 2.5 : sw); L.sw = 0; L.swD = R() < .5 ? -1 : 1; L.swA = .5 + R() * .6; } L.sw += dt;
    for (let j = 0; j < 5; j++) { const q = S[j], a = L.sw - j * .075, k = a > 0 && a < .95 ? sin(a / .95 * Math.PI * 2) * L.swA * L.swD * [.45, .5, .55, .55, .5][j] * (1 - .6 * m) * (1 - (L.muW || 0)) : 0, idle = sin(t * (1.5 + W[1] * 2) + H.id - j * .7) * (.035 + .02 * j) * (1 - .3 * m) * (1 - .8 * tuck), bounce = sin((H.phase - .06 * j) * TAU * (W[0] + W[1] > .5 ? 2 : 1)) * m * (.02 + .035 * (W[1] + W[2] * .6 + W[3] * .25)) * [1, .8, .8, .7, .7][j]; const wp = lift * [1, .30, .24, .10, .06][j] * (1 - .8 * tuck) + bounce - tuck * [.30, .16, .08, 0, 0][j], wy = k + idle + (L.wagW ? sin(t * 15 - j * .8) * [.20, .26, .30, .30, .26][j] * L.wagW : 0) - clamp(H.turn, -1.5, 1.5) * [.10, .12, .13, .12, .10][j], st = 90 - j * 9; q[2] += ((wp - q[0]) * st - q[2] * 9) * h; q[3] += ((wy - q[1]) * st - q[3] * 9) * h; q[0] = clamp(q[0] + q[2] * h, -.12 - .22 * tuck, 1.25); q[1] = clamp(q[1] + q[3] * h, -.9, .9); setQ(this.b[10 + j].quaternion, q[0], q[1], 0); }
  }
}
/** the hoof swings forward past the spot and comes back to meet the ground */
const back = (s, m) => { const a = s * s, b = a * s; return (2 * b - 3 * a + .5) * -1 + m * (2 * b - 3 * a + s); };
const ry2 = (v, a) => v.y * cos(a) - v.z * sin(a), rz2 = (v, a) => v.y * sin(a) + v.z * cos(a);
const ry = (v, a) => v[0] * cos(a) - v[1] * sin(a), rz = (v, a) => v[0] * sin(a) + v[1] * cos(a);
