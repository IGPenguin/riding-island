// A bird that has been hit does not lie down in one blink. It drops, tips over like a stick that nobody holds, bounces once and is still.
const { min, max, sin, abs, exp } = Math;
/** b: { p, rv, dead, fall }. gy: where it lies in the end, tall: how high it stood (long legs fall slowly), end: how far round it goes. Moves b.p.y, returns the roll */
export function topple(b, gy, dt, tall = .4, end = 1.5) {
  let T = b.tp; if (!T || b.dead < T.d) T = b.tp = { a: .05, w: .7, v: 0, y: b.p.y, s: 0, L: [] }; T.d = b.dead; dt = min(dt, .05); T.s += dt; T.up = b.rv && b.p.y - gy > .05; const up = b.rv ? b.p.y - gy : 0;
  if (up > .05) { /* still in the air: it tumbles, limp */ T.a = min(end, T.a + 3.2 * dt); T.w = 1.6; T.y = b.p.y; return T.a * (b.fall || 1); }
  if (T.a < end || T.w) { T.w += 13 / max(.25, tall) * sin(max(.12, min(T.a, 1.5))) * dt; T.a += T.w * dt; if (T.a >= end) { T.a = end; T.w = T.w > 1.2 ? -T.w * .20 : 0; } }
  if (T.y > gy) { T.v -= 9.8 * dt; T.y += T.v * dt; if (T.y <= gy) { T.y = gy; T.v = T.v < -1.4 ? -T.v * .18 : 0; } } else T.y += (gy - T.y) * (1 - exp(-7 * dt)) * min(1, abs(T.a) + .2); if (!b.rv) b.p.y = T.y; return T.a * (b.fall || 1);
}
/** nothing holds the wings and the neck any more: a last flutter, then they lie where they fall. For Flock.put: ph, amp, fold, legs, nod, turn */
export function limp(b) {
  const T = b.tp, L = T.L, e = exp(-3.2 * T.s), k = 1 - e; L[0] = (b.ph || 0) + T.s * 26; L[1] = T.up ? .55 : .75 * e; L[2] = T.up ? .25 : .25 + .47 * k; L[3] = 1 - .35 * k; L[4] = .4 + .75 * k; L[5] = .75 * k * (b.fall || 1); return L;
}
