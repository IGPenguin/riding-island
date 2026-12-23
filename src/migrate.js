// The island grew. Saves from the small one are moved so that camp, fences and animals keep their place by the shore.
import { shoreR, offshore, fresh } from './island.js';
const old = a => [[17, 2, .6], [11, 3, 2.1], [6, 5, 4], [2.5, 9, 1]].reduce((r, [k, n, p]) => r + k * Math.sin(n * a + p), 170);
export const WORLD = 3;
export function migrate(s) { return volcano(small(s)); }
/** the volcano rose where the oasis was: what stood round the oasis goes along with it, what stood a little further out makes room */
function volcano(s) {
  if (!s || s.w >= 3) return s; const mv = (x, z) => { const r = Math.hypot(x, z); if (r < 58) return [x + 108, z + 4]; if (r > 104) return [x, z]; const k = (104 + (r - 58) * .25) / r; return [x * k, z * k]; }, two = q => q.map(v => +v.toFixed(2));
  // a pen moves in one piece
  const S = s.ranch?.seg || [], groups = []; for (const q of S) { const near = groups.filter(g => g.some(e => [[0, 1], [2, 3]].some(([i, j]) => [[0, 1], [2, 3]].some(([k, l]) => Math.hypot(e[i] - q[k], e[j] - q[l]) < .6)))), g = [q, ...near.flat()]; for (const n of near) groups.splice(groups.indexOf(n), 1); groups.push(g); } const by = new Map(), boxes = []; for (const g of groups) { const X = g.reduce((a, q) => a + (q[0] + q[2]) / 2, 0) / g.length, Z = g.reduce((a, q) => a + (q[1] + q[3]) / 2, 0) / g.length, [x, z] = mv(X, Z); g.forEach(q => by.set(q, [x - X, z - Z])); boxes.push({ X, Z, r: Math.max(...g.map(q => Math.hypot(q[0] - X, q[1] - Z))), d: [x - X, z - Z] }); }
  const go = (x, z) => { const b = boxes.find(b => Math.hypot(b.X - x, b.Z - z) < b.r); return two(b ? [x + b.d[0], z + b.d[1]] : mv(x, z)); }; if (s.ranch) { s.ranch.seg = S.map(q => { const [dx, dz] = by.get(q); return [...two([q[0] + dx, q[1] + dz, q[2] + dx, q[3] + dz]), ...q.slice(4)]; }); for (const g of s.ranch.goats || []) { [g.x, g.z] = go(g.x, g.z); if (g.h) g.h = go(...g.h); } }
  s.builds = (s.builds || []).map(([id, x, z, ...r]) => [id, ...go(x, z), ...r]); for (const h of s.horses || []) [h.x, h.z] = go(h.x, h.z); if (s.me) s.me = go(...s.me); s.w = 3; return s;
}
function small(s) {
  if (!s || s.w >= 2) return s; const out = (x, z) => { const a = Math.atan2(z, x), d = shoreR(a) - old(a), k = Math.min(1, Math.hypot(x, z) / 60); return [Math.cos(a) * d * k, Math.sin(a) * d * k]; };
  const B = s.builds || [], S = s.ranch?.seg || [], mean = l => l.length ? [l.reduce((a, p) => a + p[0], 0) / l.length, l.reduce((a, p) => a + p[1], 0) / l.length] : null;
  // things built close together travel together, so a pen stays a pen
  const pts = [...B.map(b => [b[1], b[2]]), ...S.map(q => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2])], groups = []; for (const p of pts) { const near = groups.filter(g => g.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 14)); const g = [p, ...near.flat()]; for (const n of near) groups.splice(groups.indexOf(n), 1); groups.push(g); }
  const shifts = groups.map(g => { const c = mean(g); return { g, d: out(...c) }; }), move = (x, z) => { let b = null, m = 22; for (const { g, d } of shifts) for (const q of g) { const e = Math.hypot(q[0] - x, q[1] - z); if (e < m) { m = e; b = d; } } const [dx, dz] = b || out(x, z); let X = x + dx, Z = z + dz; for (let i = 0; i < 40 && !b && (offshore(X, Z) > -5 || fresh(X, Z) < 3); i++) { X *= .985; Z *= .985; } return [+X.toFixed(2), +Z.toFixed(2)]; };
  s.builds = B.map(([id, x, z, ...r]) => [id, ...move(x, z), ...r]); if (s.ranch) { s.ranch.seg = S.map(([a, b, c, d, ...r]) => { const [dx, dz] = (([X, Z]) => [X - (a + c) / 2, Z - (b + d) / 2])(move((a + c) / 2, (b + d) / 2)); return [a + dx, b + dz, c + dx, d + dz, ...r]; }); for (const g of s.ranch.goats || []) { [g.x, g.z] = move(g.x, g.z); if (g.h) g.h = move(...g.h); } }
  for (const h of s.horses || []) [h.x, h.z] = move(h.x, h.z); if (s.me) s.me = move(...s.me); s.w = 2; return s;
}
