import { wish } from './rate.js';
// What a report tells about the moment: the last things that happened, the device, and what stands nearby. Nothing about who plays.
const RING = [], MOST = 25, cut = (v, n = 160) => String(v ?? '').replace(/https?:\/\/[^\s/)]+/g, '').replace(/\?v=\w+/g, '').slice(0, n), r1 = v => Math.round((+v || 0) * 10) / 10;
let last = '';
/** only for turning points, never for every picture */
export function recordGameEvent(type, data = {}) { const e = { t: Math.round(performance.now()), type, ...data }, was = RING.at(-1); if (was?.type === type && type === 'error' && was.message === e.message) { was.n = (was.n || 1) + 1; return was; } RING.push(e); if (RING.length > MOST) RING.shift(); return e; }
export const recentEvents = () => RING.map(e => ({ ...e }));
export function recordError(at, e) { recordGameEvent('error', { at, message: cut(e?.message || e), stack: cut((e?.stack || '').split('\n').filter(l => /\.js/.test(l)).slice(0, 4).map(l => l.trim().replace(/^at /, '')).join(' < '), 280) }); }
{ const say = console.error; console.error = (...a) => { say.apply(console, a); if (!a.some(q => q instanceof Error)) recordGameEvent('error', { at: 'console', message: cut(a.join(' ')) }); }; }
for (const [k, f] of [['pointerdown', e => e.pointerType || 'mouse'], ['keydown', () => 'keyboard'], ['gamepadconnected', () => 'gamepad']]) addEventListener(k, e => { last = f(e); }, { passive: true, capture: true });

const was = {};
/** looks twice a second at what has changed since the last time */
export function glance(s) {
  const c = s.c, m = c.mode(), raid = !!s.pirates?.raid, first = was.day === undefined, turned = (k, v) => { const o = was[k]; was[k] = v; return !first && o !== v; }; if (!c.playing()) return;
  if (m !== 'trans') { const o = was.mode; if (turned('mode', m)) recordGameEvent({ ride: 'mount', dive: 'dive' }[m] || (o === 'ride' ? 'dismount' : m), m === 'ride' ? { horse: c.horse()?.name || 'wild', wild: !!c.horse()?.wild } : {}); }
  if (turned('weather', c.weather.kind)) recordGameEvent('weather', { to: c.weather.kind }); if (turned('raid', raid)) recordGameEvent(raid ? 'raid_start' : 'raid_end'); if (turned('rest', !!s.rest)) recordGameEvent(s.rest ? 'sleep' : 'wake'); if (turned('down', !!s.vitals?.dying)) s.vitals.dying && recordGameEvent('knocked_out');
  const p = s.open ? 'bag' : s.panel || ''; if (turned('panel', p) && p && p !== 'menu') recordGameEvent('open', { what: p }); const n = s.diary?.page?.n || 1; if (turned('day', n)) recordGameEvent('day', { n });
}
const clock = t => `${String(Math.floor(t * 24)).padStart(2, '0')}:${String(Math.floor(t * 1440) % 60).padStart(2, '0')}`;
export function stateOf(s) {
  const c = s.c; if (!c.playing()) return { mode: 'title' }; const p = c.me(), H = c.mode() === 'ride' ? c.horse() : null;
  return { mode: c.mode(), pos: [r1(p.x), r1(p.y), r1(p.z)], day: s.diary?.page?.n || 1, clock: clock(c.weather.tod), weather: c.weather.kind, tool: s.tool || 'hands', panel: s.open ? 'bag' : s.panel || '', ...(H ? { horse: H.name || 'a wild horse', speed: r1(H.speed) } : { speed: r1(c.walker().speed) }), health: r1(s.vitals?.hp ?? 1), food: r1(s.food), ...(s.busy > 0 ? { busy: true } : {}) };
}
/** the nearest things and what each of them is doing */
export function nearbyOf(s, most = 12, far = 80) {
  const c = s.c; if (!c.playing()) return []; const me = c.me(), L = [], own = c.mode() === 'ride' ? c.horse() : null;
  const put = (kind, id, p, act) => { const d = p ? Math.hypot(p.x - me.x, p.z - me.z) : NaN; if (d < (kind === 'landmark' ? 250 : far)) L.push({ kind, id: String(id || kind).slice(0, 24), d: r1(d), pos: [r1(p.x), r1(p.y), r1(p.z)], ...(act ? { act: String(act).slice(0, 24) } : {}) }); }, all = (f, g) => { try { for (const o of f() || []) if (o) g(o); } catch { } }, does = o => o.act?.k || (typeof o.act === 'string' ? o.act : '') || (o.dead ? 'dead' : o.lead ? 'on a rope' : (o.speed ?? (typeof o.v === 'number' ? o.v : 0)) > .3 ? 'moving' : o.mode || '');
  all(() => c.herd(), H => put('horse', H.name || `wild ${H.id}`, H.pos, H === own ? 'ridden' : does(H))); all(() => c.animals().goats, g => put('goat', g.name || g.id, g.pos, does(g))); all(() => s.plains.oxen, o => put('ox', o.name || o.id, o.pos, does(o)));
  for (const [k, l] of [['dog', 'dogs'], ['cat', 'cats'], ['hen', 'hens']]) all(() => s[l].L, o => put(k, o.name || `${k} ${o.id ?? ''}`.trim(), o.pos || o.p || o, does(o))); all(() => s.pirates.all(), p => put('pirate', p.kind, p.pos, p.onBoat ? 'on the boat' : p.state));
  all(() => s.builds, b => put('building', b.id, { x: b.x, y: b.G.position.y, z: b.z }, b.fuel > 0 ? 'burning' : '')); all(() => s.stable.L, b => put('building', 'stable', b, '')); all(() => s.ring.L, b => put('building', 'round pen', b, '')); all(() => Object.entries(c.sights.spots), ([id, q]) => put('landmark', id, q, ''));
  return L.sort((a, b) => a.d - b.d).slice(0, most);
}
let chip; const gpu = gl => { if (chip === undefined) try { const x = /Firefox/.test(navigator.userAgent) ? null : gl.getExtension('WEBGL_debug_renderer_info'); chip = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).replace(/^ANGLE \((.*)\)$/, '$1').replace(/, Unspecified Version|ANGLE Metal Renderer: |Direct3D11.*$/g, '').slice(0, 60); } catch { chip = ''; } return chip; };
/** name and number of the browser, nothing else of what it says about itself */
export function agent(ua = navigator.userAgent, d = navigator.userAgentData, touches = navigator.maxTouchPoints) {
  const B = [['Edge', /Edg(?:e|A|iOS)?\/(\d+)/], ['Samsung', /SamsungBrowser\/(\d+)/], ['Opera', /OPR\/(\d+)/], ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/], ['Chrome', /(?:Chrome|CriOS)\/(\d+)/], ['Safari', /Version\/(\d+(?:\.\d+)?).*Safari/]], b = B.find(q => q[1].test(ua));
  return { platform: /iPhone|iPod/.test(ua) ? 'iOS' : /iPad/.test(ua) || /Macintosh/.test(ua) && touches > 1 ? 'iPadOS' : d?.platform || (/Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : /Linux|CrOS/.test(ua) ? 'Linux' : 'unknown'), browser: b ? `${b[0]} ${b[1].exec(ua)[1]}` : 'other' };
}
export function envInfo(G, s) {
  const E = { ...agent() }, W = innerWidth, H = innerHeight, touch = navigator.maxTouchPoints > 0, coarse = matchMedia('(pointer: coarse)').matches; E.device = touch && coarse ? Math.min(W, H) < 600 ? 'mobile' : 'tablet' : 'desktop'; E.input = G?.input?.mode === 'pad' ? 'gamepad' : last || (coarse ? 'touch' : 'mouse'); E.touch = touch;
  E.css = `${W}x${H}`; E.screen = `${window.screen.width}x${window.screen.height}`; E.dpr = Math.round(devicePixelRatio * 100) / 100; E.orientation = window.screen.orientation?.type || (W >= H ? 'landscape' : 'portrait'); E.app = !!(navigator.standalone || matchMedia('(display-mode: standalone)').matches); E.online = navigator.onLine !== false;
  const R = G?.renderer, o = s?.opts || {}; E.quality = ['auto', 'best', 'fast'][o.q || 0]; E.frames = wish(o); { const L = G?.gfx?.lean; if (o.gx) E.quality += `, ${Object.entries(o.gx).map(q => q.join(' ')).join(', ')}`; if (L?.n) E.quality += `, lighter by ${L.n}`; if (L?.how) E.quality += ', the last visit broke off'; } if (o.eyes) E.eyes = true;
  if (R) try { const gl = R.getContext(), i = R.info; E.gpu = gpu(gl); E.lost = gl.isContextLost(); if (!E.lost && G.render && G.ready) { /* one picture has many passes, and the counter only knows the last one */ const auto = i.autoReset; i.autoReset = false; i.reset(); try { G.render(); } finally { E.calls = i.render.calls; E.triangles = i.render.triangles; i.autoReset = auto; } } E.geometries = i.memory.geometries; E.textures = i.memory.textures; E.sharp = Math.round(R.getPixelRatio() * (G.post?.k || 1) * 100) / 100; } catch { }
  const h = G?.pace?.h; if (h?.length > 7) E.fps = Math.round(h.length / h.reduce((a, b) => a + b, 0)); return E;
}
