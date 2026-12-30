// What the hands and heads of a crew say while somebody talks to them. The right hand keeps the blade, so it is the left one that has opinions.
import * as THREE from 'three';
import { palm } from './rider.js';
const { sin, cos, abs, max, min, PI } = Math, v = (x, y, z) => new THREE.Vector3(x, y, z), ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** how long each takes */
export const LONG = { collar: 2.6, sea: 3.6, count: 2.8, charm: 2.8, yawn: 2.6, laugh: 2.0, nod: 1.2, no: 1.4, point: 2.0, wave: 2.0, shrug: 1.6, take: 1.6, hip: 5 };
export const TELLS = { vain: 'collar', homesick: 'sea', greedy: 'count', superstitious: 'charm', bored: 'yawn' };
/** M: his body, already standing, k: which gesture, u: 0..1 of it, t: seconds, n: no two alike */
export function gesture(M, k, u, t, n) {
  const e = ss(0, .18, u) * ss(1, .82, u), H = M.head.rotation, T = M.torso.rotation, left = (p, a, b, shape, pole) => { M.hold(1, p, palm(1, a, b), shape, pole); M.act += '|' + k; };
  if (k === 'collar') { H.x -= .10 * e; H.z += .06 * sin(t * 1.7); H.y += .16 * sin(t * 1.1 + n) * e; left(v(.070 + .012 * sin(t * 5), .375 + .010 * sin(t * 5), .165), v(-.25, -.2, -1), v(-.75, .65, .15), 'loose', v(.9, -.6, -.15)); }
  else if (k === 'sea') { M.hips.rotation.z -= .03; T.z += .04; H.z -= .05; left(v(.205, .000, .030), v(-1, -.10, -.15), v(-.25, -.55, 1), 'relax', v(1, .05, -.55)); }
  else if (k === 'count') { H.x += .10 * e; H.z += .08 * sin(t * .9); left(v(.175, .185 + .010 * sin(t * 3), .315), v(-.35, .85, -.25), v(-.35, .35, .9), (t * 2.6 | 0) % 2 ? 'loose' : 'relax', v(.85, -.75, -.3)); }
  else if (k === 'charm') { H.x -= .30 * ss(.40, .55, u) * ss(.85, .72, u); left(v(.030 + .010 * sin(t * 4), .335, .170), v(-.1, -.1, -1), v(-.95, .3, .1), 'fist', v(.9, -.65, -.1)); }
  else if (k === 'yawn') { const y = ss(.10, .35, u) * ss(.95, .70, u); H.x -= .26 * y; T.x -= .07 * y; M.shut = y; if (y > .15) left(v(.040, .505 + .02 * y, .165), v(-.05, -.15, -1), v(-1, .35, .05), 'flat', v(.95, -.45, .1)); }
  else if (k === 'laugh') { const b = abs(sin(t * 10.5)) * e; T.x += -.10 * e + .035 * b; H.x -= .20 * e - .05 * b; M.hips.position.y -= .010 * b; left(v(.055, .070, .255), v(0, .05, -1), v(-1, -.1, .2), 'relax', v(.9, -.55, -.3)); }
  else if (k === 'nod') H.x += .15 * max(0, sin(u * PI * 4)) * e;
  else if (k === 'no') { H.y += .28 * sin(u * PI * 5) * e; H.x += .06 * e; }
  else if (k === 'point') { T.y -= .14 * e; T.x += .06 * e; left(v(.13, .315, .16 + .36 * e), v(0, -1, .1), v(-.10, .02, 1), 'point', v(.8, -.75, -.2)); }
  else if (k === 'wave') left(v(.345 + .050 * sin(t * 8), .600, .110), v(0, -.05, 1), v(.12 * sin(t * 8), 1, .05), 'flat', v(.95, -.5, -.2));
  else if (k === 'shrug') { H.z += .13 * e; T.y += .05 * e; left(v(.300, .130 + .03 * e, .245), v(-.1, 1, .1), v(.45, .15, .85), 'relax', v(.8, -.8, -.3)); }
  else if (k === 'take') { T.x += .14 * e; H.x += .10 * e; left(v(.10, .115, .20 + .25 * e), v(0, 1, .15), v(-.10, .05, 1), 'relax', v(.8, -.8, -.2)); }
  else if (k === 'hip') { M.hips.position.x += .018 * e; M.hips.rotation.z -= .045 * e; T.z += .05 * e; H.y += .20 * sin(t * .7 + n); left(v(.205, .005, .015), v(-1, -.10, -.15), v(-.25, -.55, 1), 'relax', v(1, .05, -.55)); }
}
/** she at their fire: knees up, arms round them, now and then her hands to the warmth. S: { k 0..1 how far down, t } */
export function seated(R, S, V, palm_) {
  const k = ss(0, 1, S.k), b = sin(S.t * 1.5) * .006, warm = ss(.25, .6, sin(S.t * .33)) * k; R.crouch(.835 * k, -.16 * k, .10 * k); R.torso.rotation.x += .34 * k + b; R.head.rotation.x += .02 * k; R.head.rotation.y += .30 * k * sin(S.t * .37);
  if (k > .45) for (const i of [0, 1]) { const e = i ? 1 : -1; R.foot(i, V(e * .105, .0997 + R.lay(e * .1, .40), .40 + (i ? .04 : 0)), V(e * .30, 1, .12), -.05, e * .12); }
  R.root.updateMatrixWorld(true); for (const i of [0, 1]) { const e = i ? 1 : -1, p = V(e * .045, .36 + (i ? .02 : 0), .435).lerp(V(e * .13, .47 + .01 * sin(S.t * 1.3 + i), .60), warm); R.hold(i, R.own(R.hand(i, V(0, 0, 0))).lerp(p, ss(.4, 1, S.k)), palm_(i, V(0, -.45 * (1 - warm), warm > .5 ? 1 : -1), V(-e * (1 - warm), .25 + warm, .1 + warm * .3)), 'relax', V(e, -.2, -.3), true); }
  R.smile = .9; R.settle = .55; R.act += '|sit' + (k > .45 ? 1 : 0) + (warm > .5 ? 'w' : '');
}
