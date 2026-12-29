// The island grew. Saves from the small one are moved so that camp, fences and animals keep their place by the shore.
import { shoreWas, shoreR, wide, grow, offshore, fresh, CAVE, anyOffshore, height, ISLET, isletOffshore, onIslet} from './island.js';
import { Seen } from './map.js';
const old = a => [[17, 2, .6], [11, 3, 2.1], [6, 5, 4], [2.5, 9, 1]].reduce((r, [k, n, p]) => r + k * Math.sin(n * a + p), 170);
export const WORLD = 8;
export function migrate(s) { return islet(beacon(moved(grown(volcano(small(s)))))); }
/** Coral Islet grew to three times its size and moved further out: whoever or whatever was on the little one stands on dry, level ground of the new one */
function islet(s) {
  if (!s || s.w >= 8) return s; const X = 380.7, Z = -408, R = 62, on = (x, z) => Math.hypot(x - X, z - Z) < R, flat = (x, z) => isletOffshore(x, z) < -9 && fresh(x, z) > 3 && Math.max(...[0, 1, 2, 3, 4, 5].map(i => Math.abs(height(x + Math.cos(i * 1.05) * 2.5, z + Math.sin(i * 1.05) * 2.5) - height(x, z)))) < .5;
  const [hx, hz] = onIslet(-62, -6), to = (x, z) => { const x0 = hx + (x - X) * .5, z0 = hz + (z - Z) * .5; for (let i = 0; i < 400; i++) { const r = 1.3 * Math.sqrt(i), a = i * 2.4, q = [x0 + Math.cos(a) * r, z0 + Math.sin(a) * r]; if (flat(...q)) return q; } return [hx, hz]; };
  carry(s, g => { const x = g.reduce((a, q) => a + q[0], 0) / g.length, z = g.reduce((a, q) => a + q[1], 0) / g.length; if (!on(x, z)) return [0, 0]; const [a, b] = to(x, z); return [a - x, b - z]; }, (x, z) => on(x, z) ? to(x, z) : [x, z], 14); s.w = 8; return s;
}
/** the cave went to the other side of the volcano and took everything in it along; what stood where its hill rose makes room */
const DEN = [-291, -19], ASH = [-294.2, -20.3], HILL = 60;
function moved(s) {
  if (!s || s.w >= 6) return s; const had = [], far = (g, [x, z]) => Math.min(...g.map(q => Math.hypot(q[0] - x, q[1] - z))), [ax, az] = [CAVE.x + (-2.25 * Math.sin(CAVE.a) - 3.1 * Math.cos(CAVE.a)) * CAVE.s, CAVE.z + (2.25 * Math.cos(CAVE.a) - 3.1 * Math.sin(CAVE.a)) * CAVE.s], ash = b => b[0] === 'fire' && Math.hypot(b[1] - ASH[0], b[2] - ASH[1]) < .9, old = (s.builds || []).map(ash);
  carry(s, g => {
    const X = g.reduce((a, q) => a + q[0], 0) / g.length, Z = g.reduce((a, q) => a + q[1], 0) / g.length; if (far(g, DEN) < 15) { had.push(1); return [CAVE.x - DEN[0], CAVE.z - DEN[1]]; }
    if (far(g, [CAVE.x, CAVE.z]) > HILL) return [0, 0]; had.push(1); const ok = (x, z) => !g.some(q => wet(q[0] + x, q[1] + z) || Math.hypot(q[0] + x - CAVE.x, q[1] + z - CAVE.z) < HILL); const a0 = Math.atan2(Z - CAVE.z, X - CAVE.x); for (let r = 2; r < 160; r += 3) for (let i = 0; i < 24; i++) { const a = a0 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .26, x = Math.cos(a) * r, z = Math.sin(a) * r; if (ok(x, z)) return [x, z]; } return [0, 0];
  }, (x, z) => Math.hypot(x - DEN[0], z - DEN[1]) < 15 ? [x + CAVE.x - DEN[0], z + CAVE.z - DEN[1]] : [x, z], 18);
  (s.builds || []).forEach((b, i) => { if (old[i]) { b[1] = two(ax); b[2] = two(az); } }); if (had.length) s.went = 1; s.w = 6; return s;
}
/** the lighthouse went to the far shore: whatever she had built on that piece of beach stands beside it now */
function beacon(s) {
  if (!s || s.w >= 7) return s; const a = -2.5, r = shoreR(a) - 14, x0 = Math.cos(a) * r, z0 = Math.sin(a) * r, R = 23, off = (g, x, z) => g.every(q => !wet(q[0] + x, q[1] + z) && Math.hypot(q[0] + x - x0, q[1] + z - z0) > R);
  carry(s, g => { if (g.every(q => Math.hypot(q[0] - x0, q[1] - z0) > R)) return [0, 0]; const X = g.reduce((a, q) => a + q[0], 0) / g.length, Z = g.reduce((a, q) => a + q[1], 0) / g.length, w = Math.atan2(Z - z0, X - x0); for (let d = 2; d < 120; d += 3) for (let i = 0; i < 24; i++) { const e = w + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .26, x = Math.cos(e) * d, z = Math.sin(e) * d; if (off(g, x, z)) return [x, z]; } return [0, 0]; },
    (x, z) => { const d = Math.hypot(x - x0, z - z0) || 1; return d > R ? [x, z] : [x0 + (x - x0) / d * R, z0 + (z - z0) / d * R]; }, 14); s.w = 7; return s;
}
const two = v => +v.toFixed(2), wet = (x, z) => anyOffshore(x, z) > -5 || fresh(x, z) < 3;
/** the island grew twice more (`wide` from before the first time, `grow` from before the second): whatever stands close together moves in one piece, animals and people with what is next to them */
function grown(s) {
  if (!s || s.w >= 5) return s; const last = s.w >= 4, to = last ? grow : wide;
  // a camp keeps its distance to the sea or the pond; if the new ground is too wet for a corner of it, it looks for the nearest dry spot
  const shift = g => { const X = g.reduce((a, q) => a + q[0], 0) / g.length, Z = g.reduce((a, q) => a + q[1], 0) / g.length, [x0, z0] = to(X, Z), ok = (x, z) => !g.some(q => wet(q[0] + x - X, q[1] + z - Z)); let [x, z] = [x0, z0]; for (let i = 1; i < 260 && !ok(x, z); i++) { const a = i * 2.4, r = 1.6 * Math.sqrt(i); x = x0 + Math.cos(a) * r * 1.6; z = z0 + Math.sin(a) * r * 1.6; } return [x - X, z - Z]; };
  carry(s, shift, to, 24);
  for (const k in s.rides || {}) if (s.rides[k]?.t) s.rides[k].t = two(s.rides[k].t * (last ? 1 : 1.4) * ({ round: 1.35 }[k] || 1.3)); // the courses are longer too
  if (s.eye) try { const [c, h] = last ? [22, 616] : [20, 560], b = atob(s.eye), e = new Seen(); for (let k = 0; k < 3136; k++) if (b.charCodeAt(k >> 3) & 1 << (k & 7)) e.look(...to((k % 56 + .5) * c - h, ((k / 56 | 0) + .5) * c - h), c * 1.45); s.eye = e.data(); } catch { delete s.eye; }
  s.w = 5; return s;
}
/** moves everything in a save: `shift` says how far a group of things goes that stand close together, `lone` where a single point goes, `reach` how near to a group counts as with it */
function carry(s, shift, lone, reach) {
  const B = s.builds || [], S = s.ranch?.seg || [], F = s.farm?.p || [], D = s.stable || [], O = s.ring || [], H = s.hens?.b || [], pts = [...B.map(b => [b[1], b[2]]), ...S.flatMap(q => [[q[0], q[1]], [q[2], q[3]]]), ...F.map(p => [p[0], p[1]])], groups = [], big = (x, z, r) => { for (let i = 0; i < 8; i++) pts.push([x + Math.cos(i * .785) * r, z + Math.sin(i * .785) * r]); pts.push([x, z]); };
  for (const b of D) big(b.x, b.z, 5); for (const b of O) big(b[0], b[1], 8);
  for (const p of pts) { const near = groups.filter(g => g.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 14)), g = [p, ...near.flat()]; for (const n of near) groups.splice(groups.indexOf(n), 1); groups.push(g); }
  const go = groups.map(g => ({ g, d: shift(g) })), mv = (x, z) => { let b = null, m = reach; for (const { g, d } of go) for (const q of g) { const e = Math.hypot(q[0] - x, q[1] - z); if (e < m) { m = e; b = d; } } if (b) return [two(x + b[0]), two(z + b[1])]; let [X, Z] = lone(x, z); for (let i = 0; i < 40 && wet(X, Z); i++) { X *= .985; Z *= .985; } return [two(X), two(Z)]; }, at = (o, i = 0) => { if (Number.isFinite(o?.[i]) && Number.isFinite(o[i + 1])) [o[i], o[i + 1]] = mv(o[i], o[i + 1]); }, xz = o => { if (Number.isFinite(o?.x) && Number.isFinite(o.z)) [o.x, o.z] = mv(o.x, o.z); };
  s.builds = B.map(([id, x, z, ...r]) => [id, ...mv(x, z), ...r]); if (s.ranch) { s.ranch.seg = S.map(([a, b, c, d, ...r]) => [...mv(a, b), ...mv(c, d), ...r]); for (const g of s.ranch.goats || []) { xz(g); if (g.h) at(g.h); } }
  if (s.farm) { s.farm.p = F.map(([x, z, ...r]) => [...mv(x, z), ...r]); s.farm.d = (s.farm.d || []).map(([x, z]) => mv(x, z)); } for (const h of s.horses || []) xz(h); if (s.me) at(s.me);
  // a stable finds its new floor by itself (y)
  for (const b of D) { xz(b); delete b.y; } for (const b of O) at(b); for (const d of s.dogs?.l || []) { at(d, 8); if (d[11]) at(d[11]); } for (const d of s.cats?.l || []) at(d, 8); for (const b of H) { at(b, 1); at(b, 3); } for (const e of s.hens?.e || []) at(e); for (const m of s.glass?.m || []) at(m, 1); for (const q of s.packed || []) at(q, 1);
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
