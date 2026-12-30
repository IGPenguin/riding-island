// What she has built away from home, so that a goat pen in the hills can be found again: small and quiet on the map, the nearest one on the compass.
const hyp = Math.hypot, NEAR = 24;
const KIND = [['stable', 'home', 'My stable'], ['coop', 'coop', 'My chicken coop'], ['tent', 'tent', 'My tent'], ['shelter', 'tent', 'My shelter'], ['bed', 'tent', 'My sleeping bag'], ['pen', 'fence', 'My pen'], ['fence', 'fence', 'My fence'], ['bench', 'shack', 'My workbench'], ['rack', 'shack', 'My tanning rack'], ['chest', 'chest', 'My chest'], ['trough', 'trough', 'My water trough'], ['hayrack', 'trough', 'My hay rack'], ['fire', 'fire', 'My campfire'], ['pyre', 'fire', 'My signal fire'], ['rail', 'fence', 'My hitching rail'], ['jump', 'fence', 'My horse jump']], RANK = Object.fromEntries(KIND.map((q, i) => [q[0], i]));
const penName = (s, p) => { const r = s.ranch, n = l => l.filter(o => o.pen === p.id).length, g = n(r.goats()), h = n(r.horses()); return g && h ? 'My pen, goats and horses' : g ? 'My goat pen' : h ? 'My horse pen' : 'My pen'; };
/** one mark for everything that stands together, named after the most important thing in it. Camp and ranch have their own marks */
export function built(s) {
  const L = [], { camp, ranch } = s.camp.places(), add = (id, x, z, name) => { if (RANK[id] !== undefined && Number.isFinite(x + z)) L.push({ id, x, z, name }); };
  for (const b of s.builds) add(b.id, b.x, b.z); for (const b of s.stable?.L || []) add('stable', b.x, b.z); for (const p of s.ranch?.pens || []) add('pen', p.x, p.z, penName(s, p)); for (const q of s.ranch?.segs || []) if (q.b) add('fence', (q.a.x + q.b.x) / 2, (q.a.z + q.b.z) / 2);
  L.sort((a, b) => RANK[a.id] - RANK[b.id]); const out = []; for (const q of L) { if ([camp, ranch].some(h => h && hyp(h.x - q.x, h.z - q.z) < NEAR) || out.some(o => hyp(o.x - q.x, o.z - q.z) < NEAR)) continue; const k = KIND[RANK[q.id]]; out.push({ k: k[1], x: q.x, z: q.z, name: q.name || k[2] }); } return out;
}
export function nearest(s, me) { let b = null, d = 1e9; for (const q of built(s)) { const e = hyp(q.x - me.x, q.z - me.z); if (e < d) { d = e; b = q; } } return b; }
