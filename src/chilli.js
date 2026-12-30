// Chillies, the one plant here that nobody but her can have brought: small dark bushes full of red horns. Grown from the seeds in a dried pod.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { strap, stem, made } from './wildfood.js';
import { dice } from './rock.js';
const V = THREE.Vector3, { sin, cos, PI } = Math;
/** how far round a chilli bush a goat remembers the last time */
export const HOT = 3.4;
/** a horn that hangs from its green cap and curls a little. L: how long, a: which way it curls */
function pod(L, r, a, col, x, y, z) {
  const N = 5, S = 6, P = [], C = [], I = []; for (let i = 0; i <= N; i++) { const t = i / N, w = r * (i === N ? .04 : Math.min(1, .62 + t * 1.9) * (1 - t ** 1.7 * .92)), b = L * .30 * t * t; for (let s = 0; s < S; s++) { const f = s / S * 2 * PI, k = (i ? 1 : .5) * (.86 + .26 * cos(f - 1)), g = i ? col : [.10, .17, .035]; P.push(x + cos(a) * b + cos(f) * w, y - L * t, z + sin(a) * b + sin(f) * w); C.push(g[0] * k, g[1] * k, g[2] * k); if (i < N) { const n = (s + 1) % S, q = i * S; I.push(q + s, q + n, q + S + s, q + n, q + S + n, q + S + s); } } } return made(P, C, I);
}
let G = null;
/** leaves and wood, and the pods by themselves: those come last */
export function chilli() {
  if (G) return G; const q = dice(77), P = [], C = [], I = [], F = [], green = [.045, .105, .028], wood = [.13, .15, .05], up = new V(0, 0, 0), top = stem(P, C, I, up, .17, .012, .4, 1.5, .1, wood, 2, .8);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4 + q.r(-.2, .2); let at = top.clone(), el = i < 2 ? 1.45 : q.r(.75, 1.1); for (let k = 0; k < 4; k++) { const b = a + q.r(-.45, .45), to = stem(P, C, I, at, q.r(.085, .115), .0058 - k * .0010, b, el, .1, wood, 1, .8); el = Math.min(1.45, el + .13);
      for (let m = 0; m < 4; m++) { const c = b + m * 1.9 + q.r(-.3, .3), g = green.map(v => v * q.r(.8, 1.35)); strap(P, C, I, to, q.r(.075, .115), q.r(.017, .024), c, q.r(.15, .75), 1.35, g, 3); }
      if (k > 0) { if (q() < .8) { const u = q(), L = q.r(.062, .092), c = u < .10 ? [.10, .22, .03] : u < .22 ? [.75, .24, .02] : [.66, .018, .012]; F.push(pod(L, q.r(.0085, .0115), q.r(0, 6.28), c, to.x + q.r(-.018, .018), to.y - .006, to.z + q.r(-.018, .018))); } if (k === 3 && q() < .5) for (let m = 0; m < 5; m++) strap(P, C, I, to, .014, .005, m * 1.257, .5, .5, [.86, .86, .80], 1); } at = to; }
  } return G = [made(P, C, I), mergeGeometries(F)];
}
/** a stiff horse: one pod, a little fat, and a good quarter of an hour. Her hands remember it longer than its back does */
export function rub(s, H, stiff) {
  const c = s.c, m = c.me(), sd = (m.x - H.pos.x) * cos(H.yaw) - (m.z - H.pos.z) * sin(H.yaw) > 0 ? 1 : -1; if (!(s.items.chilli > 0)) return; if (H.act) s.nature.end(H); s.nature.give(H, { k: 'stay', T: 5, still: 1 }); s.busy = 1.4;
  s.hands.take(H.pos.x + cos(H.yaw) * sd * .3, H.pos.y + 1.45 * H.size, H.pos.z - sin(H.yaw) * sd * .3, () => { s.items.chilli--; stiff.s = 0; H.motion.do('shake'); c.sound.snort(); s.bond.add(H, 3, 'salve', 300); s.nature.show(H, 'heart', 2); s.log('rub', H.name); s.dirty = true; c.toast(s.flags.rubbed ? `${H.name} leans into it.` : 'Warm down to the tail. I must not touch my eyes today.', 3800); s.flag('rubbed'); s.save(); }, 'open');
}
