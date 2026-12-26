// Three plants worth knowing: aloe in the dry country, turmeric in the wet shade, fennel on the slopes above the sea.
// There are few of them, only where they would really grow, and what she takes grows back in a few days.
import * as THREE from 'three';
import { height, offshore, fresh, share, PLACES } from './island.js';
import { pathAt, reserved, racing } from './shade.js';
import { addLOD } from './world.js';
import { dice } from './rock.js';
import { wipe } from './landpack.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, hypot, sqrt, atan2, PI } = Math, v = (x, y, z) => new V(x, y, z), UP = v(0, 1, 0);
export const HERB = {
  aloe: { name: 'Aloe', label: 'Pick some aloe', n: 2, back: 2, of: 9, note: 'For a scrape. With coconut it makes salve.', icon: '<path d="M12 21C10 15 10 8 12 2.500c2 5.500 2 12.500 0 18.500zM11 20C6.500 17 4 12.500 3.500 7.500 7.500 10 10 14 11 20zM13 20c4.500-3 7-7.500 7.500-12.500-4 2.500-6.500 6.500-7.500 12.500zM10.500 21C7 21 4 19.500 2 17c3.500-.3 6.500 1 8.500 4zM13.500 21c3.500 0 6.500-1.500 8.500-4-3.500-.3-6.500 1-8.500 4z"/>' },
  turmeric: { name: 'Turmeric', label: 'Dig up turmeric', n: 2, back: 4, of: 8, note: 'Mashed with grass: a poultice for a sore leg.', icon: '<path d="M7 12c-2.500 0-4 1.500-4 3.500S5 19 7.500 19c.5 2 3 2.800 5 1.500 2.500.8 5-.2 5.500-2.500 2.200-.3 3.500-2 3-4-.4-1.700-2-2.500-3.500-2.200C16.800 10 14.500 9.300 12.800 10.300 11 9 7.700 9.800 7 12zM9 13l.8 3M12.500 12.500l.8 4M16.300 13.500l.4 2.500M12 10c-.5-3 .5-5.500 3-7.500"/>' },
  fennel: { name: 'Fennel', label: 'Pick some fennel', n: 2, back: 2, of: 9, note: 'Tea for a sour stomach. Horses have those too.', icon: '<path d="M12 21.500V9M12 9 5 5M12 9l-3.500-5M12 9V3M12 9l3.500-5M12 9l7-4M12 17c-2-.5-4-2-5-4M12 14.500c2-.5 4-2 5-4M3.700 4.200h2M7.500 3h2M11 2h2M14.500 3h2M18.300 4.200h2"/>' },
};
/** what it all adds to the bag, the Make page and the notes */
export const PLANT = {
  items: { ...Object.fromEntries(Object.entries(HERB).map(([k, h]) => [k, [h.name, h.icon]])), poultice: ['Poultice', '<path d="M3.500 10.500h17c0 5.500-3.500 9-8.500 9s-8.500-3.500-8.500-9zM6 10.500c1-3 3.500-3 4.500-1 1-2.500 4-2.500 5 0 1.200-1.200 2.500-.5 2.800 1M13.500 7 17 2.500"/>'], rasp: ['Lava rasp', '<path d="M4 15.500 14.500 5l4.500 4.500L8.500 20zM15.500 8.500l5-5M7.500 14.500h.01M10 12h.01M12.500 9.500h.01M10 15.500h.01M12.500 13h.01M15 10.500h.01M8.500 17.500h.01"/>'] },
  make: [{ id: 'poultice', g: 'Horse', n: 1, need: { turmeric: 1, grass: 2 }, note: 'For a sore or a stiff leg' }, { id: 'salve', name: 'Aloe salve', g: 'Horse', n: 3, need: { coconut: 1, aloe: 1 }, when: s => s.items.aloe > 0, note: 'Good for scrapes' }, { id: 'rasp', g: 'Horse', n: 1, need: { stone: 1, wood: 1 }, once: 1, when: s => s.healer.wants('rasp'), note: 'For hooves that have grown long' }],
  from: { aloe: 'in the Dunes, between the agaves', turmeric: 'in the Deep Green, in the shade', fennel: 'on the slopes above the sea', stone: 'on any path or beach' },
  notes: { ...Object.fromEntries(Object.entries(HERB).map(([k, h]) => [k, h.note])), poultice: 'For a leg that hurts: beside the horse.', rasp: 'Rough black lava. On the horse’s own page, Hooves.' },
};
/** what she thinks when she comes across one for the first time */
const MEET = { aloe: 'Aloe. Cold and slimy, and good for every scratch.', turmeric: 'Turmeric. Yellow hands for a week, and a friend to sore legs.', fennel: 'Fennel. My grandmother’s answer to every stomach.' };
/** points, colours and corners of one plant, put together leaf by leaf */
class Leafy {
  constructor() { this.P = []; this.C = []; this.I = []; }
  dot(p, c, k = 1) { this.P.push(p.x, p.y, p.z); this.C.push(c[0] * k, c[1] * k, c[2] * k); return this.P.length / 3 - 1; }
  /** rings of the same number of points, one after the other; shut: the last point joins the first */
  skin(rows, shut) { for (let i = 1; i < rows.length; i++) for (let j = 0; j < rows[i].length - (shut ? 0 : 1); j++) { const a = rows[i - 1], b = rows[i], k = (j + 1) % a.length; this.I.push(a[j], b[j], a[k], a[k], b[j], b[k]); } }
  tube(pts, r, c, n = 4) { const C = new THREE.CatmullRomCurve3(pts), m = max(2, pts.length * 2), rows = []; for (let i = 0; i <= m; i++) { const t = i / m, p = C.getPoint(t), d = C.getTangent(t), x = v(0, 0, 1).cross(d).normalize(), y = d.cross(x), q = typeof r === 'function' ? r(t) : r; rows.push(Array.from({ length: n }, (_, j) => { const a = j / n * 2 * PI; return this.dot(p.clone().addScaledVector(x, cos(a) * q).addScaledVector(y, sin(a) * q), c, .82 + .18 * cos(a)); })); } this.skin(rows, true); }
  get length() { return this.I.length; }
}
/** thick leaves full of water, hollow above and round below, small teeth along the edge; one candle of yellow bells */
function aloe() {
  const L = new Leafy(), q = dice(311), n = 15, order = Array.from({ length: n }, (_, i) => i).reverse(); let cut = 0;
  for (const i of order) { // the outermost three come last: they are the ones she cuts off
    if (i === 3) cut = L.length; const a = i * 2.39996, lay = (n - 1 - i) / (n - 1), inner = 1 - lay; let el = 1.46 - (1 - inner) * .78 + q.r(-.05, .05); const len = .30 + .20 * (1 - (inner - .25) ** 2) + q.r(-.02, .03), w = .036 + .010 * (1 - inner), out = v(cos(a), 0, sin(a)), side = v(-sin(a), 0, cos(a)), p = v(cos(a) * .022, .0, sin(a) * .022), rows = [], N = 7;
    for (let k = 0; k <= N; k++) { const t = k / N, d = out.clone().multiplyScalar(cos(el)).addScaledVector(UP, sin(el)), up = side.clone().cross(d).negate(), W = w * (1 - t) ** .62 * (1 + .25 * sin(t * PI)) + .0012, th = .0145 * (1 - t) ** .5 + .001, hol = -.35 + .5 * t, tip = max(0, t - .82) / .18, base = max(0, 1 - t * 4), col = [.235 + .20 * base + .16 * tip, .315 + .13 * base - .10 * tip, .135 + .12 * base - .04 * tip], sp = i > n - 7 ? 1 : .6, F = (k * 7 + i * 3) % 3 ? 1 : 1 + .16 * sp;
      rows.push([[-1, .15, 1.25], [-.5, hol * .5, F], [0, hol, .92], [.5, hol * .5, F], [1, .15, 1.25], [.55, -1.15, .72], [-.55, -1.15, .72]].map(([x, y, s]) => L.dot(p.clone().addScaledVector(side, x * W).addScaledVector(up, y * th), col, s))); if (k && k < N) for (const e of [-1, 1]) { const A = p.clone().addScaledVector(side, e * W * .98), b = [L.dot(A.clone().addScaledVector(d, -.006), [.50, .50, .30]), L.dot(A.clone().addScaledVector(d, .006), [.50, .50, .30]), L.dot(A.clone().addScaledVector(side, e * .008).addScaledVector(d, .005), [.62, .46, .30])]; L.I.push(...b); }
      p.addScaledVector(d, len / N); el += (inner > .55 ? .02 : .055) * (1 - t); } L.skin(rows, true); }
  const all = L.length, A = L.I.slice(0, cut), O = L.I.slice(cut, all); L.I = [];
  const S = [v(.01, .05, 0), v(.03, .34, .01), v(.02, .60, .02), v(.035, .84, .02)]; L.tube(S, t => .0085 - .0045 * t, [.30, .36, .17], 5); const C = new THREE.CatmullRomCurve3(S);
  for (let i = 0; i < 46; i++) { const t = .60 + .40 * i / 45, p = C.getPoint(t), a = i * 2.39996, open = 1 - i / 45, e = -.95 + (1 - open) * 2.2, d = v(cos(a) * cos(e), sin(e), sin(a) * cos(e)), x = v(-sin(a), 0, cos(a)), y = d.clone().cross(x), l = .016 + .017 * sqrt(open), r = .0032 + .0022 * open, c0 = [.60 + .20 * open, .22 + .30 * open, .035], c1 = [.72, .50 + .1 * open, .06]; const ring = (o, q2, c) => [0, 1, 2, 3].map(j => L.dot(p.clone().addScaledVector(d, o).addScaledVector(x, cos(j * PI / 2) * q2).addScaledVector(y, sin(j * PI / 2) * q2), c)); L.skin([ring(.004, .0012, [.35, .36, .12]), ring(.010, r * .8, c0), ring(l, r, c0), ring(l + .006, r * (.4 + .5 * open), c1)], true); }
  return [L, [...A, ...L.I], O];
}
/** big ribbed leaves on long stalks, and between them a cone of pale scales that ends in pink */
function turmeric() {
  const L = new Leafy(), q = dice(77), n = 7, N = 10;
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + .4, lay = i / (n - 1), out = v(cos(a), 0, sin(a)), side = v(-sin(a), 0, cos(a)), stalk = .24 + .20 * (1 - lay) + q.r(-.02, .03), len = .52 + .16 * sin(lay * PI) + q.r(-.04, .04), wide = .072 + .016 * sin(lay * PI); let el = 1.42 - lay * .34; const p = v(cos(a) * .02, 0, sin(a) * .02), foot = p.clone(), d = v(0, 0, 0), dir = () => d.copy(out).multiplyScalar(cos(el)).addScaledVector(UP, sin(el)); p.addScaledVector(dir(), stalk); L.tube([foot, foot.clone().lerp(p, .5), p.clone()], t => .0095 - .0045 * t, [.27, .36, .12], 5); const rows = [];
    for (let k = 0; k <= N * 2; k++) { const t = k / (N * 2), up = side.clone().cross(dir()).negate(), W = wide * sin(min(1, t * 1.06 + .035) * PI) ** .72 * (1 - .20 * t) + .0015, rib = k % 2 ? 1.13 : .90, wave = .007 * sin(t * 17 + i * 2); rows.push([-1, -.62, -.10, 0, .10, .62, 1].map(x => { const ax = Math.abs(x), y = ax * W * .42 - ax * ax * W * .16 + (ax > .9 ? wave : 0) + (k % 2 && ax > .3 && ax < .9 ? .0022 : 0); return L.dot(p.clone().addScaledVector(side, x * W).addScaledVector(up, y).addScaledVector(d, ax * W * .32), ax < .05 ? [.34, .42, .13] : ax < .2 ? [.21, .33, .08] : [.105, .255, .048], (ax < .2 ? 1 : rib) * (.86 + .28 * t)); })); p.addScaledVector(d, len / (N * 2)); el -= (.045 + .055 * lay) * (.35 + 1.5 * t); } L.skin(rows); }
  const leaves = L.I; L.I = []; L.tube([v(0, 0, 0), v(.01, .16, .01), v(.012, .22, .012)], .008, [.36, .44, .18], 5);
  for (let i = 0; i < 24; i++) { const t = i / 23, a = i * 2.39996, y = .20 + t * .15, e = .55 + t * .75, out = v(cos(a), 0, sin(a)), side = v(-sin(a), 0, cos(a)), c = t < .55 ? [.42 + t * .3, .52 + t * .2, .28 + t * .4] : [.72, .60 - (t - .55) * .55, .58 - (t - .55) * .18], l = .050 - .012 * t, w = .021 - .005 * t, p = v(.012 + cos(a) * .010, y, .012 + sin(a) * .010), rows = []; for (let k = 0; k < 4; k++) { const u = k / 3, f = e - u * (t < .7 ? .75 : .35), W = w * sin(min(1, u * .8 + .28) * PI) ** .8 * (u > .99 ? .35 : 1); rows.push([-1, 0, 1].map(x => L.dot(p.clone().addScaledVector(side, x * W).addScaledVector(out, (x ? -.007 : 0)), c, x ? .92 : 1.05))); p.addScaledVector(out, cos(f) * l / 3).addScaledVector(UP, sin(f) * l / 3); } L.skin(rows); }
  return [L, [...leaves, ...L.I], []];
}
/** as tall as her shoulder: smooth stalks, leaves like green hair, flat umbrellas of tiny yellow flowers */
function fennel() {
  const L = new Leafy(), q = dice(19), G = [.25, .355, .055], half = []; let I0 = [];
  const thread = (p, d, l, k) => { const s = d.clone().cross(UP).normalize().multiplyScalar(.0036), e = p.clone().addScaledVector(d, l).add(v(0, -l * .22, 0)); L.I.push(L.dot(p.clone().add(s), G, k), L.dot(e, G, k * 1.25), L.dot(p.clone().sub(s), G, k)); };
  /* a plume, not a comb: from every joint of the rib threads go out all round it */
  const frond = (p, a, l) => { const d = v(cos(a), .62, sin(a)).normalize(), k = .72 + q() * .45, o = v(0, 0, 0), b = v(0, 0, 0); for (let i = 1; i < 9; i++) { const t = i / 8.5; b.copy(p).addScaledVector(d, l * t); b.y -= l * t * t * .42; for (let j = 0; j < 5; j++) { o.set(q.r(-1, 1), q.r(-.7, 1), q.r(-1, 1)).normalize().multiplyScalar(1.05).add(d).normalize(); thread(b, o, l * (.36 - t * .20) * q.r(.75, 1.2), k * (.85 + t * .3)); } } thread(p, d, l * .8, k); };
  const umbel = (p, r) => { for (let i = 0; i < 15; i++) { const a = i * 2.39996, u = sqrt((i + .4) / 15) * r, e = p.clone().add(v(cos(a) * u, r * .62 - u * u / r * .22, sin(a) * u)), c = [.66 + q() * .12, .52 + q() * .08, .045]; const s = v(-sin(a), 0, cos(a)).multiplyScalar(.0014); L.I.push(L.dot(p.clone().add(s), G), L.dot(e, G, 1.1), L.dot(p.clone().sub(s), G)); const m = L.dot(e.clone().add(v(0, .006, 0)), c, 1.15), R = r * .175, o = Array.from({ length: 6 }, (_, j) => L.dot(e.clone().add(v(cos(j * 1.047) * R, -.001 + (j % 2) * .004, sin(j * 1.047) * R)), c, j % 2 ? .75 : 1)); for (let j = 0; j < 6; j++) L.I.push(m, o[j], o[(j + 1) % 6]); } };
  for (let i = 0; i < 6; i++) { const a = i * 2.39996, h = [1.28, 1.10, 1.02, .92, 1.16, .84][i], lean = .10 + .05 * i, at = t => v(cos(a) * (.02 + lean * t * t * 1.5), h * t, sin(a) * (.02 + lean * t * t * 1.5)); if (i === 3) { I0 = L.I; L.I = half; } L.tube([at(0), at(.35), at(.7), at(1)], t => .0095 - .0055 * t, [.25, .37, .13], 5); umbel(at(1), .098 - .007 * i); for (const t of [.10, .20, .30, .40, .50, .60, .72]) frond(at(t), a + t * 19, .29 - t * .20); const b = at(.74), f = a + 1.9, e = b.clone().add(v(cos(f) * .10, .17, sin(f) * .10)); L.tube([b, b.clone().lerp(e, .5).add(v(cos(f) * .02, -.01, sin(f) * .02)), e], .0036, [.25, .37, .13], 3); umbel(e, .062); }
  for (let i = 0; i < 9; i++) frond(v(0, .01, 0), i * 2.4, .30 - i * .008); return [L, [...I0], half];
}
const SHAPE = { aloe, turmeric, fennel };
/** [whole, after she has been there] of one kind: the same points twice, with a shorter list the second time */
function shapes([L, keep, off]) { const a = new THREE.BufferGeometry(); a.setAttribute('position', new THREE.Float32BufferAttribute(L.P, 3)); a.setAttribute('color', new THREE.Float32BufferAttribute(L.C, 3)); a.setIndex([...keep, ...off]); a.computeVertexNormals(); const b = new THREE.BufferGeometry(); b.attributes = a.attributes; b.setIndex(keep); return [a, b]; }
export class Herbs {
  constructor(s) { this.s = s; this.c = s.c; this.gone = {}; this.L = []; this.t = 0; this.m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .62 }); this.lay(); }
  /** where each of them likes it, the same places in every game */
  lay() {
    const s = this.s, at = Object.fromEntries(PLACES.map(p => [p.id, p])), q = dice(4711), slope = (x, z) => hypot(height(x + 1, z) - height(x - 1, z), height(x, z + 1) - height(x, z - 1)) / 2, in_ = (id, f = 1) => { const p = at[id], a = q() * 2 * PI, r = sqrt(q()) * p.r * f; return [p.x + cos(a) * r, p.z + sin(a) * r]; };
    const PICK = {
      aloe: () => { const id = q() < .75 ? 'dune' : 'high', [x, z] = in_(id, 1.0); return share(id, x, z) > (id === 'dune' ? .55 : .3) && slope(x, z) < .5 && [x, z]; },
      turmeric: () => { const [x, z] = in_('jungle', 1.05); return share('jungle', x, z) > .4 && slope(x, z) < .35 && [x, z]; },
      fennel: () => { const a = q() * 2 * PI, r = q.r(230, 470), x = cos(a) * r, z = sin(a) * r, o = offshore(x, z); return o < -20 && o > -52 && height(x, z) > 1.6 && share('dune', x, z) < .2 && share('jungle', x, z) < .3 && slope(x, z) < .45 && [x, z]; },
    };
    for (const k in HERB) { const G = shapes(SHAPE[k]()); let n = 0; for (let i = 0; i < 2600 && n < HERB[k].of; i++) { const p = PICK[k](); if (!p) continue; const [x, z] = p; if (offshore(x, z) > -12 || fresh(x, z) < 3 || pathAt(x, z) > .10 || reserved(x, z, 1.5) || racing(x, z, 1) || this.L.some(o => hypot(o.x - x, o.z - z) < (o.k === k ? 46 : 8)) || this.c.solids.some(o => Math.abs(o.x - x) < 6 && hypot(o.x - x, o.z - z) < o.r + (k === 'turmeric' ? .7 : 1.1))) continue;
      const m = new THREE.Mesh(G[0], this.m), sc = q.r(.92, 1.16); m.castShadow = m.receiveShadow = true; m.position.set(x, height(x, z) - (k === 'aloe' ? .045 : .02), z); m.rotation.y = q() * 6.28; m.scale.setScalar(sc); m.userData.asIs = 1; s.group.add(m); addLOD({ x, z, r: 0, near: [m], d: k === 'fennel' ? 85 : 62 }); this.L.push({ k, i: this.L.length, x, z, m, G, sc }); n++; } }
    for (const o of this.L) if (o.k !== 'turmeric') this.c.mow?.(o.x, o.z); wipe((x, z, r) => this.L.some(o => abs(o.x - x) < 1.2 && hypot(o.x - x, o.z - z) < .4 + r * .4));
  }
  here(q) { return !(this.gone[q.i] > this.s.diary.page.n); }
  /** as it is today: whole, cut, or dug up; and nothing grows through a floor */
  look() { const s = this.s; for (const q of this.L) { const on = this.here(q); q.off = s.builds.some(b => hypot(b.x - q.x, b.z - q.z) < 2.4); q.m.geometry = q.G[on ? 0 : 1]; q.m.scale.setScalar(q.off || !on && q.k === 'turmeric' ? 0 : q.sc); q.m.updateMatrix(); } this.day = s.diary.page.n; }
  actions(near, R) { for (const q of this.L) { if (q.off || abs(q.x - R.x) > 2 || abs(q.z - R.z) > 2 || !this.here(q)) continue; near(q.x, q.z, 1.9, HERB[q.k].label, () => this.pick(q)); } }
  /** she stoops for it; reachFor has already brought her hand there */
  pick(q) { const s = this.s, c = this.c, H = HERB[q.k]; if (!this.here(q)) return; this.gone[q.i] = s.diary.page.n + H.back; s.add(q.k, H.n); s.log('herb', q.k); this.look(); c.sound.rustle(); if (q.k === 'turmeric') { c.sound.burst(420, .16, .14, 'bandpass', .8, 220); for (let i = 0; i < 9; i++) c.fx.emit(q.x, height(q.x, q.z) + .05, q.z, (Math.random() - .5) * 1.4, .8 + Math.random(), (Math.random() - .5) * 1.4, .02, .6, [.16, .10, .06], .9, 7); } s.dirty = true; }
  /** the nearest one that is still there, for somebody who needs it */
  near(k, p) { let b = null, m = 1e9; for (const q of this.L) { if (q.k !== k || q.off || !this.here(q)) continue; const d = hypot(q.x - p.x, q.z - p.z); if (d < m) { m = d; b = q; } } return b && { ...b, d: m }; }
  update(dt) {
    if ((this.t -= dt) > 0) return; this.t = .5; const s = this.s, c = this.c; if (this.day !== s.diary.page.n || this.nb !== s.builds.length) { this.nb = s.builds.length; this.look(); } if (s.panel || s.open || s.rest || s.busy > 0 || s.diary.page.n < 2) return; const me = c.me();
    for (const q of this.L) { if (s.flags['herb_' + q.k] || q.off || hypot(q.x - me.x, q.z - me.z) > 6.5) continue; const a = atan2(q.x - me.x, q.z - me.z) - c.camYaw(); if (cos(a) < .4) continue; s.flag('herb_' + q.k); c.toast(MEET[q.k], 4200); break; }
  }
  data() { const d = this.s.diary?.page.n || 0; return Object.fromEntries(Object.entries(this.gone).filter(([, t]) => t > d)); }
  load(d) { if (d && typeof d === 'object') for (const k in d) if (+d[k] > 0) this.gone[k] = +d[k]; }
}
