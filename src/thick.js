// Every layer of fur is the whole animal once more: the nearest keeps its full coat, the others share what a phone can carry.
import { eachView } from './landpack.js';
const phone = navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches;
/** each: how much farther off an animal counts for every one nearer than it; edge: metres over which two change places; last: never thinner than the coat at this distance */
export const THICK = { each: phone ? .7 : .2, most: 3, edge: .6, last: 16 };
/** the small ones cover fewer dots, so a simpler shape will do from nearer by */
export const YOUNG = 1.7;
let now = new Map(), was = new Map();
eachView.push(() => { if (!now.size) return; const t = was; was = now; now = t; now.clear(); });
/** the distance that decides how thick the coat of A is drawn */
export function thick(A, d) {
  if (d > THICK.last) return d; now.set(A, d); let n = 0;
  for (const [o, e] of was) if (o !== A) n += Math.min(1, Math.max(0, (d - e) / THICK.edge + .5));
  return Math.min(d * (1 + THICK.each * Math.min(THICK.most, n)), THICK.last);
}
/** metres up to which a horse keeps its finer shape: the nearest (or ridden) one longer than those around it. From five metres nobody sees a difference on a phone */
export const FINE = phone ? { lead: 7.5, rest: 4.8 } : { lead: 11, rest: 11 };
let lead = null, at = 1e9;
export function finer(H, d) { if (H === lead) at = d; else if (d < at - .5) { lead = H; at = d; } else at += .02; /* she may have left the herd */ return H === lead ? FINE.lead : FINE.rest; }
