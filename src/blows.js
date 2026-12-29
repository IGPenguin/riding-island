// How she strikes. A blow is a handful of rows: where the arm points, where the blade points and what hips, back and knees do
// at that moment. The hand hangs on the shoulder by its angles, so it is always in reach, and the blade comes a little after the arm.
import * as THREE from 'three';
import { palm } from './rider.js';
const { sin, cos, min, max, abs, hypot, PI } = Math, V = THREE.Vector3, Q = THREE.Quaternion, { clamp, lerp } = THREE.MathUtils, RAD = PI / 180, N = 14;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/* time: -1 the first moment, 0 wound up, 1 the blade arrives, 2 followed through, 3 done. Angles in degrees, left and up are positive.
   time | arm: yaw pitch reach | blade: yaw pitch, edge (0 left, -90 down, 180 right) | hips: yaw lean | knees | weight forward, left | back: yaw lean roll */
const SLASH = [
  [-1, -48, -22, .70, -22, 48, -50, -8, 1, .02, 0, 0, -8, 0, 0],
  [0, -88, 26, .80, -150, 52, -24, -30, 0, .035, -.045, -.02, -38, -5, 3],
  [.62, -48, 18, .95, -64, 30, -20, 0, 5, .055, .03, 0, -20, 4, 2],
  [1, -4, -2, 1.0, 24, 3, -18, 14, 8, .075, .09, .01, 14, 10, -2],
  [1.5, 38, -26, .90, 78, -22, -18, 22, 9, .080, .10, .02, 32, 12, -4],
  [2, 50, -34, .78, 112, -20, -22, 23, 8, .070, .09, .02, 34, 11, -4],
  [3, -30, -34, .70, -6, 38, -70, 4, 2, .03, .02, 0, 4, 2, 0]];
const BACK = [
  [-1, 26, -24, .74, 70, 10, 200, 12, 4, .05, .04, 0, 20, 5, 0],
  [0, 48, -12, .70, 128, 16, 194, 24, 5, .06, .02, .02, 36, 6, -3],
  [.62, 22, -3, .90, 72, 10, 190, 6, 6, .07, .07, 0, 14, 8, 0],
  [1, -8, 1, 1.0, -4, 4, 188, -6, 7, .075, .10, -.01, -8, 9, 2],
  [1.5, -56, 8, .96, -76, 14, 186, -20, 6, .065, .09, -.03, -26, 6, 4],
  [2, -76, 8, .88, -108, 24, 188, -24, 4, .055, .07, -.03, -30, 4, 4],
  [3, -36, -30, .70, -10, 40, 280, -4, 2, .03, .02, 0, -4, 2, 0]];
const THRUST = [
  [-1, -44, -36, .62, -4, 16, -90, -14, 1, .03, 0, 0, -10, 0, 0],
  [0, -78, -44, .50, 4, 6, -90, -32, 0, .05, -.07, 0, -26, -3, 0],
  [.55, -40, -24, .66, 2, 3, -90, 0, 5, .08, .06, 0, -8, 5, 0],
  [1, -5, -3, 1.01, 0, 1, -90, 18, 10, .115, .19, 0, 16, 12, -2],
  [1.4, -4, -3, 1.01, 0, 0, -90, 20, 11, .125, .20, 0, 18, 13, -2],
  [2.1, -28, -26, .74, 0, 10, -90, 4, 5, .07, .08, 0, 2, 5, 0],
  [3, -34, -34, .68, -4, 32, -90, 0, 2, .03, .02, 0, 0, 2, 0]];
const CHOP = [
  [-1, -26, -18, .74, -4, 66, -90, -8, 0, .01, 0, 0, -8, -2, 0],
  [0, -26, 58, .76, -14, 142, -90, -16, -3, .0, -.05, -.01, -16, -13, 3],
  [.60, -18, 46, .92, -8, 104, -90, -2, 3, .03, .04, 0, -8, 2, 2],
  [1, -6, -6, .98, 0, 18, -90, 8, 12, .105, .11, 0, 8, 22, 0],
  [1.35, -2, -36, .92, 3, -26, -90, 10, 16, .145, .12, 0, 10, 29, -1],
  [2, -2, -40, .88, 4, -30, -90, 9, 15, .135, .11, 0, 9, 27, -1],
  [3, -24, -26, .78, -6, 40, -90, 0, 2, .03, .02, 0, 0, 3, 0]];
/** from the other shoulder, down to the right */
const CHOP2 = [
  [-1, 0, -18, .74, 24, 60, -100, 8, 2, .03, .02, 0, 12, 2, 0],
  [0, 12, 48, .66, 44, 138, -112, 20, -2, .01, -.03, .02, 28, -8, -4],
  [.60, 6, 38, .84, 26, 98, -112, 6, 4, .04, .04, 0, 12, 4, -2],
  [1, -8, -6, .98, 0, 16, -112, -6, 12, .105, .11, -.01, -6, 20, 2],
  [1.35, -20, -36, .92, -22, -28, -114, -10, 15, .14, .11, -.02, -14, 26, 3],
  [2, -22, -40, .88, -26, -32, -114, -10, 14, .13, .10, -.02, -14, 25, 3],
  [3, -24, -26, .78, -6, 40, -90, 0, 2, .03, .02, 0, 0, 3, 0]];
/** the one she takes her time for: the blade hangs down her back, then everything goes into it, right across to the other side */
const CLEAVE = [
  [-1, -58, 6, .72, -50, 78, -60, -18, 0, .03, -.02, 0, -18, -2, 2],
  [0, -72, 54, .78, -70, 152, -56, -36, -2, .03, -.08, -.03, -40, -9, 6],
  [.60, -42, 42, .95, -46, 100, -54, -2, 6, .06, .07, 0, -22, 3, 3],
  [1, -5, 0, 1.01, 0, 10, -46, 20, 12, .12, .17, .02, 16, 16, -2],
  [1.4, 30, -34, .93, 52, -36, -42, 30, 14, .155, .19, .03, 34, 22, -5],
  [2, 40, -40, .82, 84, -40, -42, 31, 13, .145, .18, .03, 36, 21, -5],
  [3, -30, -34, .70, -6, 38, -70, 4, 2, .03, .02, 0, 4, 2, 0]];
/** two hands and a wide flat arc */
const SWEEP = [
  [-1, -30, -22, .76, -22, 46, -30, -14, 1, .03, 0, 0, -12, 0, 0],
  [0, -58, -4, .72, -138, 34, -14, -40, 2, .06, -.07, -.03, -42, -2, 4],
  [.60, -32, -4, .84, -54, 14, -12, -4, 6, .09, .05, 0, -22, 5, 2],
  [1, 4, -6, .94, 30, 0, -8, 18, 9, .115, .12, .02, 12, 11, -2],
  [1.5, 38, -10, .84, 78, -6, -6, 32, 10, .12, .13, .04, 30, 13, -5],
  [2, 48, -12, .72, 112, 2, -4, 34, 9, .11, .11, .04, 32, 12, -5],
  [3, -24, -26, .76, -10, 48, -60, 2, 2, .04, .02, 0, 2, 2, 0]];
/** a long pole: the rear hand drives, the front one guides */
const POKE = [
  [-1, -88, -56, .64, 4, 8, -90, -30, 2, .05, 0, 0, -14, 2, 0],
  [0, -138, -58, .54, 5, 5, -90, -44, 0, .07, -.10, -.01, -20, -2, 0],
  [.58, -72, -58, .64, 3, 2, -90, -34, 6, .10, .06, 0, -12, 6, 0],
  [1, -26, -46, .68, 0, 1, -90, -24, 12, .13, .20, .01, -6, 13, -2],
  [1.35, -24, -45, .70, 0, 1, -90, -22, 13, .14, .21, .01, -5, 14, -2],
  [2.1, -72, -54, .64, 3, 6, -90, -26, 6, .08, .08, 0, -8, 6, 0],
  [3, -80, -54, .62, 2, 16, -90, -22, 2, .04, .02, 0, -8, 2, 0]];
/** from the saddle: up and back, down along the horse's shoulder and out behind */
const OFFSIDE = [
  [-1, -62, 8, .74, -40, 70, -90, 0, 0, 0, 0, 0, -14, 0, 4],
  [0, -72, 62, .80, -52, 138, -90, 0, 0, 0, 0, 0, -30, -6, 0],
  [.60, -56, 36, .95, -44, 78, -90, 0, 0, 0, 0, 0, -18, 6, 9],
  [1, -50, -14, 1.0, -36, -4, -90, 0, 0, 0, 0, 0, -4, 17, 16],
  [1.5, -74, -54, .96, -60, -56, -90, 0, 0, 0, 0, 0, -10, 15, 17],
  [2, -98, -50, .90, -92, -62, -90, 0, 0, 0, 0, 0, -18, 9, 12],
  [3, -56, -26, .66, -34, 52, -90, 0, 0, 0, 0, 0, -6, 2, 3]];
/** boots: [right x, z, turn], [left x, z, turn] when the blow lands, and which one steps (1 the left) */
const FEET = { out: [[-.13, -.26, -.62], [.12, .24, .10], 1], back: [[-.12, .20, -.18], [.13, -.22, .50], 0], long: [[-.13, -.36, -.72], [.10, .40, .06], 1], lunge: [[-.09, .40, -.04], [.13, -.34, .74], 0], pole: [[-.16, -.34, -.80], [.10, .34, .05], 1] };
const MOVES = {
  slash: [[SLASH, 'out'], [BACK, 'back'], [THRUST, 'lunge']], rapier: [[THRUST, 'lunge'], [BACK, 'back'], [THRUST, 'lunge']], club: [[CHOP, 'out'], [CHOP2, 'back']], chop: [[CHOP, 'out'], [CHOP2, 'back']], pick: [[CHOP, 'out'], [CHOP2, 'back']], greatsword: [[SWEEP, 'long'], [CHOP, 'long']], thrust: [[POKE, 'pole'], [POKE, 'pole']],
  heavy: { slash: [CLEAVE, 'long'], rapier: [THRUST, 'lunge'], club: [CLEAVE, 'long'], chop: [CHOP, 'long'], pick: [CHOP, 'long'], greatsword: [SWEEP, 'long'], thrust: [POKE, 'pole'] },
  counter: { slash: [THRUST, 'lunge'], rapier: [THRUST, 'lunge'], club: [CHOP2, 'back'], chop: [CHOP2, 'back'], pick: [CHOP2, 'back'], greatsword: [SWEEP, 'long'], thrust: [POKE, 'pole'] },
};
const K = new Float32Array(N), rowsOf = (A) => A.kind === 'jump' ? A.poke ? [POKE, 'pole'] : [CHOP, 'long'] : A.kind === 'roll' ? A.poke ? [POKE, 'pole'] : [BACK, 'back'] : A.kind === 'mounted' ? [OFFSIDE] : MOVES[A.kind] ? MOVES[A.kind][A.style] : MOVES[A.style][A.step % MOVES[A.style].length];
/** the row for a moment, smooth through every one of them. Nothing is allocated */
function at(R, t) {
  const n = R.length - 1; let i = 0; while (i < n - 1 && t > R[i + 1][0]) i++; const a = R[i], b = R[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h, 0, 1), p = R[i - 1], q = R[i + 2], u2 = u * u, u3 = u2 * u;
  for (let k = 1; k <= N; k++) { const d = (b[k] - a[k]) / h, l = p ? (a[k] - p[k]) / (a[0] - p[0]) : d, r = q ? (q[k] - b[k]) / (q[0] - b[0]) : d, m0 = l * d <= 0 ? 0 : 2 * l * d / (l + d), m1 = r * d <= 0 ? 0 : 2 * r * d / (r + d); K[k - 1] = a[k] * (2 * u3 - 3 * u2 + 1) + m0 * h * (u3 - 2 * u2 + u) + b[k] * (3 * u2 - 2 * u3) + m1 * h * (u3 - u2); }
  return K;
}
const _s = new V(), _d = new V(), _y = new V(), _p = new V(), _e = new V(), _f = new V(), _c = new V(), _q = new Q(), _m = new THREE.Matrix4(), SHOULDER = new V(-.165, .322, -.030), ARM = .565;
const dir = (o, y, p) => { y *= RAD; p *= RAD; return o.set(sin(y) * cos(p), sin(p), cos(y) * cos(p)); };
/** how far into its rows a blow is. u and h: now and the landing, as parts of the whole */
export const phase = (u, h) => { const w = h * .60; return u < w ? -1 + ss(0, 1, u / w * .5 + .0) * 2 : u < h ? ((u - w) / (h - w)) ** 1.15 : u < h + .20 ? 1 + (u - h) / .20 : 2 + clamp((u - h - .20) / max(.05, .80 - h), 0, 1); };
/** hand, blade and edge from the numbers of a row; the body must be bent already */
function arm(R, k, shape = 'sword') {
  R.tor(SHOULDER, _s); _p.copy(_s).addScaledVector(dir(_d, k[0], k[1]), k[2] * ARM); dir(_y, k[3], k[4]);
  const y = k[3] * RAD, p = k[4] * RAD, f = k[5] * RAD; _e.set(cos(y), 0, -sin(y)).multiplyScalar(cos(f)).add(_f.set(-sin(y) * sin(p), cos(p), -cos(y) * sin(p)).multiplyScalar(sin(f))); _e.addScaledVector(_y, -_e.dot(_y)).normalize();
  _c.crossVectors(_y, _e); _q.setFromRotationMatrix(_m.makeBasis(_c, _y, _e)); R.hold(0, _p, _q, shape, null, true); R.cmd[0].pole.set(-.8, -.65, -.45);
}
function body(R, k, a = 1) {
  R.hips.rotation.y += k[6] * RAD * a; R.hips.rotation.x += k[7] * RAD * a; R.hips.position.y -= k[8] * a; R.hips.position.z += k[9] * a; R.hips.position.x += k[10] * a;
  R.torso.rotation.x += k[12] * RAD * a; R.torso.rotation.y += k[11] * RAD * a; R.torso.rotation.z += k[13] * RAD * a;
  R.head.rotation.y -= (k[6] + k[11]) * RAD * .80 * a; R.head.rotation.x -= (k[7] + k[12]) * RAD * .62 * a; R.head.rotation.z -= k[13] * RAD * .5 * a;
}
/** one boot steps, the other pushes. Each stands where it stands in the world while the body goes over it */
function feet(R, A, F, t) {
  const r = R.root.position, a = R.root.rotation.y, c = cos(a), s = sin(a), st = A.st ??= [0, 1].map(i => { const f = R.C['f' + i]?.x, x = f ? f.x : i ? .09 : -.09, z = f ? f.z : 0; return { x: r.x + x * c + z * s, z: r.z - x * s + z * c, y: a + (i ? .1 : -.1), f: null }; });
  for (const i of [0, 1]) {
    const q = st[i], [tx, tz, tw] = F[i], first = F[2] === i, t0 = first ? -.15 : -.95, t1 = first ? .92 : -.10, u = clamp((t - t0) / (t1 - t0), 0, 1); let lift = 0;
    if (u > 0 && u < 1 || !q.done && u >= 1) { q.f ??= { x: q.x, z: q.z, y: q.y }; const k = ss(0, 1, u), wx = r.x + tx * c + tz * s, wz = r.z - tx * s + tz * c; q.x = lerp(q.f.x, wx, k); q.z = lerp(q.f.z, wz, k); q.y = q.f.y + Math.atan2(sin(a + tw - q.f.y), cos(a + tw - q.f.y)) * k; lift = sin(u * PI) * (first ? .075 : .035); if (u >= 1) q.done = 1; }
    const dx = q.x - r.x, dz = q.z - r.z, x = dx * c - dz * s, z = dx * s + dz * c, back = !first && t > .3 ? ss(.3, 1, t) * (1 - ss(2.1, 2.8, t)) : 0;
    R.foot(i, _p.set(x, .0997 + lift + back * .045 + R.lay(x, z), z), _e.set(i ? .16 : -.16, .02, 1), back * .42 + (first ? -lift * 1.6 : lift * 2), clamp(q.y - a, -.62, .62), back * .42);
    if (R.plant) Object.assign(R.plant[i], { x: q.x, z: q.z, y: q.y, t: 1, h: 0 });
  }
}
/** the hand that has nothing to do: ahead of her while she winds up, back by the ribs as the blow goes in */
export function offhand(R, s, shield) { const e = (a, b) => lerp(a, b, s); R.hold(1, shield ? _p.set(e(.10, .20), e(.24, .12), e(.36, .20)) : _p.set(e(.20, .27), e(.28, .02), e(.30, -.01)), palm(1, _e.set(-.55, -.15, .75), _d.set(-.25, .9, .35)), 'fist', _f.set(.85, -.70, -.35)); }
/** A: {kind, style, step, two (how far down the other hand sits), t, dur, hitAt}. legs: 0 while she walks or sits */
export function strike(R, A, { legs = 1, torch = false, shield = false, heavy = 0 } = {}) {
  const [rows, F] = rowsOf(A), u = clamp(A.t / A.dur, 0, 1), t = phase(u, A.hitAt / A.dur), k = at(rows, t), low = A.kind === 'roll' ? .13 * (1 - ss(.2, 1.2, t)) : 0, ride = A.kind === 'mounted';
  body(R, k, legs || ride ? 1 : .45); if (low) { R.hips.position.y -= low; R.torso.rotation.x += low * 1.6; }
  const sh = t > 1 && A.bit ? Math.exp(-(t - 1) * 5) * sin((t - 1) * 24) : 0; R.torso.rotation.y -= sh * .07; R.torso.rotation.x -= sh * .05;
  if (legs && F) feet(R, A, FEET[heavy && F === 'out' ? 'long' : F], t);
  arm(R, k); if (sh) R.cmd[0].p.addScaledVector(_y, -sh * .012);
  if (A.two && !torch && !ride) { R.join(1, _p.set(0, A.two, 0), _q.setFromAxisAngle(_e.set(0, 1, 0), A.two > 0 ? -.35 : -.15), 'axe', _d.set(.75, -.75, A.two > 0 ? -.1 : .35)); } else if (!ride && !torch) offhand(R, ss(-.1, 1, t) * (1 - ss(2.2, 3, t)), shield);
  R.frown = ss(-.6, .8, t) * (1 - ss(1.6, 2.8, t)) * .85; R.smile = -.30 * R.frown; R.squint = t > .85 && t < 1.5 ? .8 : .2; return t;
}
/** held back, ready to go: the first rows of the heavy blow, with a tremble at the end of it */
export function wind(R, A, k, time) { const [rows, F] = rowsOf(A), q = at(rows, lerp(-1, 0, ss(0, 1, k))); body(R, q, A.walk ? 1 : .5); if (A.walk) { R.hips.position.y -= .02 * k; void F; } arm(R, q); R.cmd[0].p.y += sin(time * 31) * .0022 * k; if (A.two) R.join(1, _p.set(0, A.two, 0), _q.setFromAxisAngle(_e.set(0, 1, 0), -.15), 'axe', _d.set(.75, -.75, A.two > 0 ? -.1 : .35)); else offhand(R, 0, A.shield); R.frown = .5 * k; }
/** any single row as a pose, for guards */
export function stance(R, row, a = 1) { K.set(row); body(R, K, a); arm(R, K); }
void hypot; void abs; void min;
