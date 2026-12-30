// How she comes by a royal saddle: now and then in a pirate chest, or by barter. Both share s.pirates.found, so that no colour comes twice.
import { FINERY, has } from './finery.js';
import { SADDLES, SADDLE_ITEMS, hasSaddle } from './saddles.js';
const SETS = { red: ['hf_crimson', 'hf_velvetwraps', 'hf_paradeplume', 'hf_tourney', 'hf_sunmask', 'hf_suns'], blue: ['hf_admiral', 'hf_velvetmask', 'hf_jewelband'], green: ['hf_brocade', 'hf_mermaid', 'hf_pearlveil'], black: ['hf_jolly', 'hf_skullmask', 'hf_moons', 'hf_studmask', 'hf_ravencrest'] };
/** first the colour that goes with what her horses own already, and never one she has had. s.pirates.found: chests and barter share it */
export function nextRoyal(s) {
  const had = id => hasSaddle(s, id) || s.keeps?.(id) || s.pirates?.found?.has(id), fine = id => s.pirates?.found?.has(id) || has(s, FINERY.find(f => f.id === id)); let b = null, m = -1; for (const q of SADDLES) if (q?.royal && !had(q.id)) { const n = SETS[q.royal].filter(fine).length + (q.royal === 'red' ? .5 : 0) - q.k * .001; if (n > m) { m = n; b = q; } } return b;
}
/** one chest in eight holds the first, one in thirty another colour */
export const FIRST = .12, MORE = .035;
export function chestSaddle(s, dice = Math.random) { const had = SADDLES.some(q => q?.royal && (hasSaddle(s, q.id) || s.pirates?.found?.has(q.id))), q = dice() < (had ? MORE : FIRST) && nextRoyal(s); if (!q) return null; s.add(q.id, 1); s.pirates?.found?.add(q.id); return q; }
const WHY = { red: 'It goes with the crimson.', blue: 'It goes with the midnight blue.', green: 'It goes with the emerald silk.', black: 'It goes with the black flag.' };
/** for the barter, in its own shape: { id, step, v, name, line, why, icon, owned(s), give(s) }. Only the next colour is ever on offer */
export const SADDLE_WARES = SADDLES.filter(q => q?.royal).map(q => ({ id: q.id, step: 4, v: 60, name: q.name, line: q.say, why: WHY[q.royal], icon: SADDLE_ITEMS[q.id][1], owned: s => nextRoyal(s) !== q, give: s => { s.add(q.id, 1); s.pirates?.found?.add(q.id); s.dirty = true; } }));
