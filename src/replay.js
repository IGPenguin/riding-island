// One moment as a short line of text (#replay=...), and the way back into it. A visitor stands in that moment with a store of its own: the real save is never read or written.
// Whatever comes out of a link is a stranger's: only known names and numbers within bounds get through, the rest falls back to something ordinary.
import { ITEMS, TOOLS } from './survival.js';
import { WEAR, SLOTS } from './wardrobe.js';
import { DYES, MANES, TAILS } from './mane.js';
import { CLOTHS } from './sights.js';
import { HORSES } from './genes.js';
import { TRAIT } from './bond.js';
import { WORLD } from './migrate.js';
import { shoreR } from './island.js';
export const LONGEST = 1600; const KEY = '#replay=', $ = id => document.getElementById(id), MODES = ['walk', 'ride', 'dive'], SKY = ['sun', 'grey', 'fog', 'mist', 'drizzle', 'rain', 'shower', 'wind', 'haze', 'dust', 'dry', 'storm'], AIR = ['cloud', 'fall', 'fog', 'wet', 'gale'], PANELS = ['bag', 'diary', 'menu'], STANDS = ['fire', 'post', 'bed', 'tent', 'shelter', 'jump', 'rail', 'poles', 'barrel', 'target', 'salt', 'bell', 'coop', 'rack', 'bench', 'chest', 'trough', 'hayrack', 'doghouse', 'parrothome', 'goatshed'], GENES = { E: 'Ee', A: 'Aa', C: 'Cn', D: 'Dn', G: 'Gn', T: 'Tn', Z: 'Zn' };
const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), num = (v, lo, hi, d = 0) => typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d, r = (v, n = 1) => { const k = 10 ** n; return Math.round((+v || 0) * k) / k; }, list = v => Array.isArray(v) ? v : [], one = (l, v) => l.includes(v) ? v : l[0];
const to64 = t => { let s = ''; for (const b of new TextEncoder().encode(t)) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, from64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));

/** the moment, the important things first: what does not fit any more is left out */
export function encode(s) {
  const c = s.c; if (!c.playing()) return { text: '', cut: false }; const w = c.weather, me = c.me(), m = one(MODES, c.mode()), rid = m === 'ride' ? c.horse() : null, W = s.ward?.w || {}, C = s.ward?.col || {}, near = (l, p, d) => l.map(o => [o, Math.hypot(p(o).x - me.x, p(o).z - me.z)]).filter(q => q[1] < d).sort((a, b) => a[1] - b[1]).map(q => q[0]);
  const mare = H => [H.id, H.name || '', H.sex, H.age, r(H.pos.x), r(H.pos.z), r(H.yaw, 2), Object.entries(H.g || {}).map(([k, v]) => k + v).join(''), H.tame ? 1 : 0, H.tk ? [H.tk.c, H.tk.b, H.tk.s, H.tk.k, H.tk.ar || 0, H.tk.sb || 0] : 0, r(H.bond), H.hr ? [H.hr.m, H.hr.t, H.hr.d || '', r(H.hr.ml, 2), r(H.hr.tl, 2)] : 0, H.tr || ''];
  const out = { v: 1, m, p: [r(me.x), r(me.y, 2), r(me.z), r(rid ? rid.yaw : c.rider.yaw, 2)], c: [r(c.camYaw(), 2), r(c.pitch(), 2), r(c.zoom(), 2), s.opts.eyes ? 1 : 0], d: [r(w.tod, 4), w.kind, s.diary?.page?.n || 1, ...AIR.map(k => r(w[k], 2))], t: s.tool || '', u: s.open ? 'bag' : s.panel || '', f: [r(s.food, 2), r(s.vitals?.hp ?? 1, 2)] };
  const horses = [...new Set([...(rid ? [rid] : []), ...near(c.herd(), H => H.pos, 60)])].slice(0, 4), code = o => to64(JSON.stringify(o)), more = [['o', Object.fromEntries(Object.entries(W).map(([k, id]) => [k, id || 0]))], ['k', Object.fromEntries(Object.values(W).concat('hair').filter(id => id && C[id]).map(id => [id, C[id]]))], ...horses.map(H => ['h', mare(H)]), ...near(s.builds, b => b, 60).slice(0, 8).map(b => ['b', [b.id, r(b.x), r(b.z), r(b.yaw, 2), Math.round(b.fuel || 0)]]), ['i', Object.fromEntries(Object.entries(s.items).filter(([, n]) => n > 0))]];
  let cut = false; for (const [k, v] of more) { const t = { ...out }; if (k === 'h' || k === 'b') t[k] = [...(out[k] || []), v]; else if (Object.keys(v).length) t[k] = v; if (code(t).length > LONGEST) cut = true; else Object.assign(out, t); }
  return { text: code(out), cut };
}
/** null, or a moment in which everything has been looked at */
export function decode(text) {
  let q; try { if (typeof text !== 'string' || text.length > 2000 || !/^[\w-]+$/.test(text)) return null; q = JSON.parse(from64(text)); } catch { return null; } if (!q || typeof q !== 'object' || q.v !== 1 || !Array.isArray(q.p)) return null;
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, a = (v, i, lo, hi, d) => num(list(v)[i], lo, hi, d), name = v => typeof v === 'string' ? v.normalize('NFC').replace(/[^\p{L}\p{N} '’-]/gu, '').trim().slice(0, 18) : '', bit = v => v ? 1 : 0;
  const gene = v => { const g = { E: 'Ee', A: 'Aa', C: 'nn', D: 'nn', G: 'nn', T: 'nn' }; for (const [, k, two] of String(v).slice(0, 40).matchAll(/([EACDGTZ])([A-Za-z]{2})/g)) if ([...two].every(l => GENES[k].includes(l))) g[k] = two; return g; };
  const seen = new Set(), R = { mode: one(MODES, q.m), x: a(q.p, 0, -1400, 1400, 0), y: a(q.p, 1, -40, 200, 0), z: a(q.p, 2, -1400, 1400, 0), yaw: a(q.p, 3, -1e3, 1e3, 0), cam: [a(q.c, 0, -1e3, 1e3, 0), a(q.c, 1, -1.2, 1.4, .16), a(q.c, 2, .5, 2.2, 1), bit(list(q.c)[3])], tod: a(q.d, 0, 0, 1, .4) % 1, sky: one(SKY, list(q.d)[1]), day: Math.floor(a(q.d, 2, 1, 9999, 1)), air: AIR.map((_, i) => a(q.d, i + 3, 0, 1, 0)), tool: TOOLS.includes(q.t) ? q.t : null, panel: PANELS.includes(q.u) ? q.u : '', food: a(q.f, 0, 0, 1, .8), hp: a(q.f, 1, .1, 1, 1) };
  R.wear = {}; for (const [k] of SLOTS) { const id = obj(q.o)[k]; if (has(WEAR, id) && WEAR[id][0] === k) R.wear[k] = id; else if (id === 0) R.wear[k] = null; } R.dye = {}; for (const [k, v] of Object.entries(obj(q.k)).slice(0, 14)) if ((k === 'hair' || has(WEAR, k)) && has(DYES, v)) R.dye[k] = v;
  R.horses = list(q.h).slice(0, 4).map(h => { const id = Math.floor(a(h, 0, 1, 1e6, 0)), T = list(h)[9], K = list(h)[11], tame = bit(list(h)[8]); if (!id || seen.has(id)) return null; seen.add(id); return { id, name: tame ? name(h[1]) || 'Somebody' : '', sex: h[2] === 'm' ? 'm' : 'f', age: a(h, 3, 0, 40, 3), x: a(h, 4, -1400, 1400, R.x), z: a(h, 5, -1400, 1400, R.z), yaw: a(h, 6, -1e3, 1e3, 0), g: gene(h[7]), tame: !!tame, tk: tame ? [Math.floor(a(T, 0, -1, CLOTHS.length - 1, -1)), bit(list(T)[1]), bit(list(T)[2]), bit(list(T)[3]), Math.floor(a(T, 4, 0, 3, 0)), bit(list(T)[5])] : 0, bd: a(h, 10, 0, 999, 12), hr: Array.isArray(K) ? [Math.floor(a(K, 0, 0, MANES.length - 1, 0)), Math.floor(a(K, 1, 0, TAILS.length - 1, 0)), has(DYES, K[2]) ? K[2] : '', 0, a(K, 3, 0, 1.3, 1), a(K, 4, 0, 1.3, 1)] : undefined, tr: has(TRAIT, h[12]) ? h[12] : undefined }; }).filter(Boolean);
  R.builds = list(q.b).slice(0, 8).filter(b => STANDS.includes(list(b)[0])).map(b => [b[0], a(b, 1, -1400, 1400, 0), a(b, 2, -1400, 1400, 0), a(b, 3, -1e3, 1e3, 0), a(b, 4, 0, 9999, 0)]);
  R.items = {}; for (const [k, n] of Object.entries(obj(q.i)).slice(0, 160)) if (has(ITEMS, k) && num(n, 0, 999) >= 1) R.items[k] = Math.floor(num(n, 0, 999)); if (R.tool) R.items[R.tool] ||= 1; return R;
}
/** a save like any other, made of the moment and an ordinary island around it */
export function islandOf(R) {
  const ids = R.horses.map(h => h.id), rest = HORSES.filter(h => !ids.includes(h.id)).map(h => { const d = shoreR(h.a) - h.inl; return { id: h.id, sex: h.sex, g: h.g, tame: false, name: '', x: Math.cos(h.a) * d, z: Math.sin(h.a) * d }; }), first = R.horses[0], riding = R.mode === 'ride' && !!first?.tame, mine = riding ? first : R.horses.find(h => h.tame);
  return { w: WORLD, kit: 1, me: [R.x, R.z], riding, horses: [...R.horses, ...rest], friend: mine?.id, curH: mine?.id, items: R.items, tool: R.tool, food: R.food, tod: R.tod, builds: R.builds, vitals: { hp: R.hp, stam: 1 }, ward: { w: R.wear, col: R.dye }, seen: { camp: 1 }, flags: { mapped: 1 }, done: Object.fromEntries(['journal', 'hat', 'compass', 'stores', 'axe', 'lasso', 'bow', 'cloth', 'pot'].map(k => ['got_' + k, true])), diary: { ch: 3, did: {}, pages: [{ n: R.day, ch: 3, log: {}, done: [] }] } };
}
/** the visit, if the page was opened through such a link; a damaged link is just the title screen */
export let visit = null;
/** for a visitor: settings and measurements can be read, everything written stays in this tab */
export function borrowed(store) {
  const h = location.hash; if (h.startsWith(KEY)) visit = decode(h.slice(KEY.length)) || { lost: true };
  if (!visit || visit.lost) return store; const M = new Map([['save', JSON.stringify(islandOf(visit))]]); return { get: (k, d) => M.has(k) ? M.get(k) : ['opts', 'pace', 'bootMs', 'boot'].includes(k) ? store.get(k, d) : d, set: (k, v) => { M.set(k, String(v)); } };
}
const leave = () => { history.replaceState(null, '', location.pathname + location.search); location.reload(); };
/** once everything is loaded: the title says where one is, and after the start everybody stands where they stood */
export function arrive(G) {
  const s = G.surv; addEventListener('hashchange', () => { if (location.hash.startsWith(KEY)) location.reload(); }); if (!visit) return; if (visit.lost) { s.c.note('That link is damaged. This is my own island.', 5000); return history.replaceState(null, '', location.pathname + location.search); }
  const b = document.createElement('button'); b.id = 'bHome'; b.textContent = 'My island'; b.onclick = leave; $('goSub').prepend(b); document.body.classList.add('visit'); $('go').textContent = 'Look at it'; $('tag').textContent = 'A moment from a report. Nothing here is saved.';
  const wait = () => s.c.playing() ? stand(G) : requestAnimationFrame(wait); wait();
}
function stand(G) {
  const R = visit, s = G.surv, c = s.c, w = c.weather, me = c.rider; for (const h of R.horses) { const H = c.herd().find(q => q.id === h.id); if (H) H.yaw = h.yaw; }
  me.pos.set(R.x, R.y, R.z); me.yaw = R.yaw; if (c.mode() === 'ride') { c.horse().pos.set(R.x, R.y, R.z); c.horse().yaw = R.yaw; } w.set(R.sky); AIR.forEach((k, i) => { w[k] = R.air[i]; }); w.base = w.cloud; w.rain = w.fall * .9; w.bake?.(); s.opts.eyes = R.cam[3]; c.zoom(R.cam[2]);
  if (R.mode === 'dive') s.reef?.dive(); c.look(R.cam[0]); s.reef?.c.look(R.cam[0], R.cam[1]); if (R.panel === 'bag') s.toggle(true); else if (R.panel === 'diary') s.toggleDiary(); else if (R.panel === 'menu') s.menu(); c.note('A moment from a report. Nothing here is saved.', 5200);
}
