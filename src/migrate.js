// The island grew. Saves from the small one are moved so that camp, fences and animals keep their place by the shore.
import { shoreWas, wide, offshore, fresh } from './island.js';
import { Seen } from './map.js';
const old = a => [[17, 2, .6], [11, 3, 2.1], [6, 5, 4], [2.5, 9, 1]].reduce((r, [k, n, p]) => r + k * Math.sin(n * a + p), 170);
export const WORLD = 4;
export function migrate(s) { return grown(volcano(small(s))); }
/** the island grew by almost half once more: every camp, pen and garden goes along in one piece, animals and people with whatever stood next to them */
function grown(s) {
  if (!s || s.w >= 4) return s; const two = v => +v.toFixed(2), B = s.builds || [], S = s.ranch?.seg || [], F = s.farm?.p || [], pts = [...B.map(b => [b[1], b[2]]), ...S.flatMap(q => [[q[0], q[1]], [q[2], q[3]]]), ...F.map(p => [p[0], p[1]])], groups = [];
  for (const p of pts) { const near = groups.filter(g => g.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 14)), g = [p, ...near.flat()]; for (const n of near) groups.splice(groups.indexOf(n), 1); groups.push(g); }
  const wet = (x, z) => offshore(x, z) > -5 || fresh(x, z) < 3, go = groups.map(g => { const X = g.reduce((a, q) => a + q[0], 0) / g.length, Z = g.reduce((a, q) => a + q[1], 0) / g.length; let [x, z] = wide(X, Z); for (let i = 0; i < 40 && g.some(q => wet(q[0] + x - X, q[1] + z - Z)); i++) { const w = offshore(x, z) > -40 ? .985 : 1.015; x *= w; z *= w; } return { g, d: [x - X, z - Z] }; });
  const mv = (x, z) => { let b = null, m = 24; for (const { g, d } of go) for (const q of g) { const e = Math.hypot(q[0] - x, q[1] - z); if (e < m) { m = e; b = d; } } if (b) return [two(x + b[0]), two(z + b[1])]; let [X, Z] = wide(x, z); for (let i = 0; i < 40 && wet(X, Z); i++) { X *= .985; Z *= .985; } return [two(X), two(Z)]; };
  s.builds = B.map(([id, x, z, ...r]) => [id, ...mv(x, z), ...r]); if (s.ranch) { s.ranch.seg = S.map(([a, b, c, d, ...r]) => [...mv(a, b), ...mv(c, d), ...r]); for (const g of s.ranch.goats || []) { [g.x, g.z] = mv(g.x, g.z); if (g.h) g.h = mv(...g.h); } }
  if (s.farm) { s.farm.p = F.map(([x, z, ...r]) => [...mv(x, z), ...r]); s.farm.d = (s.farm.d || []).map(([x, z]) => mv(x, z)); } for (const h of s.horses || []) [h.x, h.z] = mv(h.x, h.z); if (s.me) s.me = mv(...s.me);
  for (const k in s.rides || {}) if (s.rides[k]?.t) s.rides[k].t = +(s.rides[k].t * 1.4).toFixed(2); // the courses are longer too
  if (s.eye) try { const b = atob(s.eye), e = new Seen(); for (let k = 0; k < 3136; k++) if (b.charCodeAt(k >> 3) & 1 << (k & 7)) e.look(...wide((k % 56 + .5) * 20 - 560, ((k / 56 | 0) + .5) * 20 - 560), 24); s.eye = e.data(); } catch { delete s.eye; }
  s.w = 4; return s;
}
/** the volcano rose where the oasis was: what stood round the oasis goes along with it, what stood a little further out makes room */
function volcano(s) {
  if (!s || s.w >= 3) return s; const mv = (x, z) => { const r = Math.hypot(x, z); if (r < 58) return [x + 108, z + 4]; if (r > 104) return [x, z]; const k = (104 + (r - 58) * .25) / r; return [x * k, z * k]; }, two = q => q.map(v => +v.toFixed(2));
  // a pen moves in one piece
  const S = s.ranch?.seg || [], groups = []; for (const q of S) { const near = groups.filter(g => g.some(e => [[0, 1], [2, 3]].some(([i, j]) => [[0, 1], [2, 3]].some(([k, l]) => Math.hypot(e[i] - q[k], e[j] - q[l]) < .6)))), g = [q, ...near.flat()]; for (const n of near) groups.splice(groups.indexOf(n), 1); groups.push(g); } const by = new Map(), boxes = []; for (const g of groups) { const X = g.reduce((a, q) => a + (q[0] + q[2]) / 2, 0) / g.length, Z = g.reduce((a, q) => a + (q[1] + q[3]) / 2, 0) / g.length, [x, z] = mv(X, Z); g.forEach(q => by.set(q, [x - X, z - Z])); boxes.push({ X, Z, r: Math.max(...g.map(q => Math.hypot(q[0] - X, q[1] - Z))), d: [x - X, z - Z] }); }
  const go = (x, z) => { const b = boxes.find(b => Math.hypot(b.X - x, b.Z - z) < b.r); return two(b ? [x + b.d[0], z + b.d[1]] : mv(x, z)); }; if (s.ranch) { s.ranch.seg = S.map(q => { const [dx, dz] = by.get(q); return [...two([q[0] + dx, q[1] + dz, q[2] + dx, q[3] + dz]), ...q.slice(4)]; }); for (const g of s.ranch.goats || []) { [g.x, g.z] = go(g.x, g.z); if (g.h) g.h = go(...g.h); } }
  s.builds = (s.builds || []).map(([id, x, z, ...r]) => [id, ...go(x, z), ...r]); for (const h of s.horses || []) [h.x, h.z] = go(h.x, h.z); if (s.me) s.me = go(...s.me); s.w = 3; return s;
}
function small(s) {
  if (!s || s.w >= 2) return s; const out = (x, z) => { const a = Math.atan2(z, x), d = shoreWas(a) - old(a), k = Math.min(1, Math.hypot(x, z) / 60); return [Math.cos(a) * d * k, Math.sin(a) * d * k]; };
  const B = s.builds || [], S = s.ranch?.seg || [], mean = l => l.length ? [l.reduce((a, p) => a + p[0], 0) / l.length, l.reduce((a, p) => a + p[1], 0) / l.length] : null;
  // things built close together travel together, so a pen stays a pen
  const pts = [...B.map(b => [b[1], b[2]]), ...S.map(q => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2])], groups = []; for (const p of pts) { const near = groups.filter(g => g.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 14)); const g = [p, ...near.flat()]; for (const n of near) groups.splice(groups.indexOf(n), 1); groups.push(g); }
  const shifts = groups.map(g => { const c = mean(g); return { g, d: out(...c) }; }), move = (x, z) => { let b = null, m = 22; for (const { g, d } of shifts) for (const q of g) { const e = Math.hypot(q[0] - x, q[1] - z); if (e < m) { m = e; b = d; } } const [dx, dz] = b || out(x, z); let X = x + dx, Z = z + dz; for (let i = 0; i < 40 && !b && Math.hypot(X, Z) - shoreWas(Math.atan2(Z, X)) > -5; i++) { X *= .985; Z *= .985; } return [+X.toFixed(2), +Z.toFixed(2)]; };
  s.builds = B.map(([id, x, z, ...r]) => [id, ...move(x, z), ...r]); if (s.ranch) { s.ranch.seg = S.map(([a, b, c, d, ...r]) => { const [dx, dz] = (([X, Z]) => [X - (a + c) / 2, Z - (b + d) / 2])(move((a + c) / 2, (b + d) / 2)); return [a + dx, b + dz, c + dx, d + dz, ...r]; }); for (const g of s.ranch.goats || []) { [g.x, g.z] = move(g.x, g.z); if (g.h) g.h = move(...g.h); } }
  for (const h of s.horses || []) [h.x, h.z] = move(h.x, h.z); if (s.me) s.me = move(...s.me); s.w = 2; return s;
}
/** the save as it should be read: a torn one is put aside and the copy from ten minutes earlier takes its place; pieces that make no sense are dropped, the rest stays */
export function mend(store) {
  const read = k => { try { const s = JSON.parse(store.get(k, 'null')); return s && typeof s === 'object' && !Array.isArray(s) ? s : null; } catch { return undefined; } }, num = (...v) => v.every(x => Number.isFinite(x)); let s = read('save');
  if (s === undefined) { store.set('save.broken', store.get('save', '')); s = read('save.prev') || null; } if (!s) { if (store.get('save', 'null') !== 'null') store.set('save', 'null'); return null; }
  const L = v => Array.isArray(v) ? v.filter(Boolean) : []; if (s.diary) s.diary.pages = L(s.diary.pages).filter(p => typeof p === 'object').map(p => ({ ...p, n: p.n || 1, ch: p.ch | 0, log: p.log || {}, done: L(p.done) })); if (s.horses) s.horses = L(s.horses).filter(h => h.g && num(h.x, h.z)); if (s.horses && !s.horses.length) delete s.horses;
  s.builds = L(s.builds).filter(b => typeof b[0] === 'string' && num(b[1], b[2])); if (s.ranch) s.ranch.seg = L(s.ranch.seg).filter(q => num(q[0], q[1], q[2], q[3])); if (s.me && !num(...s.me)) delete s.me; for (const k of ['items', 'done', 'seen', 'flags']) if (!s[k] || typeof s[k] !== 'object') s[k] = {}; store.set('save', JSON.stringify(s)); return s;
}
