// Saddles from elsewhere: the knight's from beside the Fallen Knight, the royal one from pirates. Each does what it would do in real life, the bad side too.
// All sit on the back where the first one sits: the same seat for her, another shape in front, behind and below. tk.sk says which (0: the western one).
import { Sheets, seatOf } from './tack.js';
import { piece } from './layers.js';
import { hood } from './stirrups.js';
const { sin, cos, min, max, abs, PI, exp, hypot, floor } = Math, TAU = PI * 2, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, P = d => `<path d="${d}"/>`;
const sh = (c, k, s = 1) => [c[0] * k, c[1] * k, c[2] * k, s], rnd = (a, b = 0) => { const x = sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - floor(x); }, spots = (x, y) => { const i = floor(x), j = floor(y), f = ss(0, 1, x - i), g = ss(0, 1, y - j), m = (a, b, t) => a + (b - a) * t; return m(m(rnd(i, j), rnd(i + 1, j), f), m(rnd(i, j + 1), rnd(i + 1, j + 1), f), g); };
const LEA = [.115, .048, .021], DARK = [.055, .026, .013], OLD = [.105, .058, .034], IRON = [.30, .27, .24], RUST = [.150, .062, .026], RED = [.215, .050, .034], CREAM = [.50, .43, .31], GOLD = [.66, .42, .10], SILVER = [.62, .63, .64];
/** the royal one: colours of the velvet as on the shabracks and masks it belongs to (finery.js) */
const VELVET = { red: [.230, .010, .022], blue: [.014, .034, .150], green: [.007, .105, .052], black: [.017, .016, .018] };
const ICO = {
  knight: P('M5 4c-.5 4 .5 8 3 9.500h8c2-1.500 3-4 3-7.500M8 13.500c-1 3-1 5-.5 7M16 13.500l.5 4M5 4l2-1.500M19 6l-1.500-2M9.500 17v4.500h4V17zM11.500 17v-3.500') + P('M11 6.500h2M12 5v5'),
  royal: P('M4 6.500c1 4 2.500 6.500 4.500 7.500h7c2.500-1 4-3.500 4.500-7.500M8.500 14l-2 6.500M15.500 14l2 6.500M6.500 20.500h11M8 5l1.500 2L12 3.500 14.500 7 16 5l-.5 4.500h-7z') + '<circle cx="12" cy="17.200" r="1.200"/>',
  vaquera: P('M4 7v4.500c1.500 1.500 3.500 2 8 2s6.500-.500 8-2V8.500M4 7h3v3.500c3 1 7 1 10 0v-2h3M7 13.300 6 20h12l-1-6.700M8.500 20v1.500M12 20v1.500M15.500 20v1.500M9 5l-.5 2M12 5v2.500M15 5l.5 2'),
  barb: P('M5 12c-1.500-3.500-1-7 1-9.500 1.500 3 1.500 5.500 1 7.500 2.500 1.500 7 1.500 9.500 0V5.500M16.500 5.500V10l1.500 2c-3.500 2.200-9.500 2.200-13 0M8 13.500 7 20h10l-1-6.500') + '<circle cx="16.500" cy="4" r="1.500"/><circle cx="12" cy="17" r="1.300"/>',
  steppe: P('M5 12C4 9 4.500 5.500 6.500 3.500c1.500 2 1.500 4.500 1 6.500 2.500 1.300 6.500 1.300 9 0-.5-2.500-.5-5 1-7 2 2.500 2.500 5.500 1.500 9-4 2-10 2-14 0zM9 13.500l-1.500 7.500h9L15 13.500') + '<circle cx="10.500" cy="16" r=".8"/><circle cx="13.500" cy="16" r=".8"/><circle cx="12" cy="18.800" r=".8"/>',
  stock: P('M4 5.500c0 4 2 6.500 4.500 7h7c1.500-.500 3-2 3.500-4M8.500 12.500c-2 3-1.500 6 .5 8h5c3-1.500 4-4.500 3.500-8.500M14 6.500c1.500-1.500 3.500-1.500 4.500 0s0 3-1.500 3-3-1.500-3-3z'),
  cavalry: P('M4.500 6c.5 4 2 6 4 6.500h7c2-.500 3.500-2.500 4-6M8.500 12.500 8 16h8l-.5-3.500M12 7.500v5M10 9.500v3M14 9.500v3M12 16v2M8.500 18h7l1 3.500h-9z') + '<circle cx="6.500" cy="15" r="1.500"/><circle cx="17.500" cy="15" r="1.500"/>',
};
const ROYAL = { seat: .04, charm: .16, awe: .06, leap: -.10, pace: -.06, sneak: -.10 }, ROYAL_SAY = 'Velvet and gold. It makes an entrance. Rain, mud and jumps are for somebody else.';
/** id, name, line; fx: as with what she wears; hang: how much higher, further forward and further out the stirrups are; skirt: which cloth and how it is cut; hue, metal: of the royal one */
export const SADDLES = [null,
  { id: 'sd_knight', name: 'Knight’s saddle', say: 'Built for holding on: high in front, high behind. Heavy for the horse, no friend of jumps.', ico: 'knight', fx: { seat: .14, def: .08, awe: .04, leap: -.14, pace: -.10 }, hang: [-.030, .035], skirt: 1, a: RED, b: CREAM, make: knight, tread: iron },
  ...[['red', 'Red', GOLD], ['blue', 'Blue', GOLD], ['green', 'Green', GOLD], ['black', 'Black', SILVER]].map(([k, n, m]) => ({ id: 'sd_royal' + k, name: `${n} royal saddle`, say: ROYAL_SAY.replace('gold', m === SILVER ? 'silver' : 'gold'), ico: 'royal', fx: ROYAL, hang: [0, 0], skirt: 2, a: VELVET[k], b: m, royal: k, make: royal, tread: gilt })),
  { id: 'sd_vaquera', name: 'Vaquera saddle', say: 'Sheepskin and a square back, from people who work bulls for a living. No horn for the rope, and no jumping.', ico: 'vaquera', fx: { seat: .10, hit: .05, leap: -.10, rope: -.06 }, hang: [-.012, .015], skirt: 3, a: [.36, .31, .23], b: [.045, .035, .035], make: vaquera, tread: box },
  { id: 'sd_barb', name: 'Moorish saddle', say: 'Short stirrups, brass, and a back like a throne. I stand up to shoot. Everybody hears us coming.', ico: 'barb', fx: { bow: .08, charm: .08, seat: -.04, sneak: -.08 }, hang: [.060, .010, .016], skirt: 4, a: [.40, .165, .030], b: [.60, .56, .46], make: barb, tread: shovel },
  { id: 'sd_steppe', name: 'Steppe saddle', say: 'Painted wood, small and light. Made for standing up with a bow, all day long. Sitting down was not discussed.', ico: 'steppe', fx: { bow: .10, pace: .08, seat: -.10, leap: -.06 }, hang: [.050, .005, .012], skirt: 5, a: [.055, .024, .013], b: SILVER, make: steppe, tread: disc },
  { id: 'sd_stock', name: 'Stockman’s saddle', say: 'Two pads that keep my knees where they belong, uphill, downhill and over a log. No horn, so a rope is my own problem.', ico: 'stock', fx: { seat: .08, leap: .06, rope: -.12 }, hang: [0, .030], skirt: 6, a: [.190, .088, .036], b: SILVER, make: stock, tread: steel },
  { id: 'sd_cavalry', name: 'Cavalry saddle', say: 'Open down the middle, so the back stays cool. The army thought of the horse. Nobody thought of me.', ico: 'cavalry', fx: { pace: .14, seat: -.08, charm: -.04 }, hang: [-.010, 0], skirt: 7, a: [.040, .024, .018], b: [.58, .44, .16], make: cavalry, tread: boxed },
];
SADDLES.forEach((q, k) => { if (q) q.k = k; });
export const SADDLE_ID = Object.fromEntries(SADDLES.filter(Boolean).map(q => [q.id, q])), SADDLE_ITEMS = Object.fromEntries(SADDLES.filter(Boolean).map(q => [q.id, [q.name, ICO[q.ico]]])), SADDLE_NOTES = Object.fromEntries(SADDLES.filter(Boolean).map(q => [q.id, q.say + ' It goes on from the horse’s own page.']));
/** the item behind the saddle a horse wears */
export const saddleItem = H => SADDLES[H.tk?.sk || 0]?.id || 'saddle';
/** in the bag or on a horse */
export const hasSaddle = (s, id) => s.items[id] > 0 || s.c.herd().some(H => H.tk?.s && SADDLES[H.tk.sk]?.id === id);
/** what the saddle on this horse gives her while she sits in it. Wet velvet impresses nobody */
export const saddleFx = (H, does, wet = 0) => { const q = H?.tk?.s && SADDLES[H.tk.sk]; return !q || q.royal && does === 'charm' && wet > .5 ? 0 : q.fx[does] || 0; };
/** another saddle under everything that hangs on this one, or off with it (id '') */
export function putSaddle(s, H, id) {
  const all = s.ward?.all, q = SADDLE_ID[id], k = q ? q.k : 0; if (!id || H.age < 3) { if (H.tk?.s) s.horseMenu.putPiece(H, 's', 'saddle', false); return true; } if (!all && !(s.items[id] > 0)) return false;
  if (!H.tk?.s) { if (all) { H.tk.sk = k; s.horseMenu.putPiece(H, 's', id, true); } else s.care.wear(H, 's', id); return true; }
  if (saddleItem(H) === id) return true; if (!all) { const old = saddleItem(H); s.items[old] = (s.items[old] || 0) + 1; s.items[id]--; } H.tack({ sk: k }); s.c.sound.burst(420, .10, .20, 'lowpass', 1, 170); s.c.sound.creak(); s.camp.saddle(); s.dirty = true; s.save(); return true;
}
// ---- shapes ----
const half = t => .150 - .072 * ss(.38, .92, t) - .012 * ss(.12, 0, t), top = t => 1.672 + .040 * ss(.26, .02, t) + .062 * ss(.66, .95, t);
/** what she sits on: the same for every saddle. col(across -1..1, along 0..1), lift: quilting */
function pan(S, col, lift = () => 0) { S.add(26, 30, (u, v) => { const a = (u * 2 - 1) * 1.38, w = half(v), y = top(v) - (1 - cos(a)) * (.105 + .02 * v) - .010 * exp(-(((u - .5) / .10) ** 2)) * ss(.15, .4, v) * ss(.95, .7, v); return [sin(a) * w * 1.06, y + lift(u * 2 - 1, v), -.250 + v * .485]; }, (u, v) => col(u * 2 - 1, v)); }
/** the wall behind her (s 1) or before her (s -1): h high, w wide, p: how square, lean: away from her, wrap: how far the ends come round her. Faces: near, rim, far (a -1..1, b 0..1) */
function wall(S, { s, z, h, w, p = 2.6, lean, wrap, y, r = .0125, near, rim, far, peak = () => 1, bump = () => 0 }) {
  const H = a => h * (1 - abs(a) ** p) * peak(a) + .004, Z = (a, b) => z + s * (-lean * b * (1 - .4 * a * a) + wrap * a * a);
  S.add(56, 32, (u, v) => { const a = u * 2 - 1, x = sin(a * 1.32) * .172 * w, e = H(a), y0 = y(a); if (v < .25) { const b = v / .25; return [x, y0 + e * b * .93, Z(a, b) + s * .008]; } if (v < .5) { const q = (v - .25) / .25 * PI * 1.25 - .5; return [x * (1 + .02 * sin(q)), y0 + e * .97 + sin(q + .3) * r + .002, Z(a, 1) + s * (cos(q + .3) * r - .006)]; } const b = 1 - (v - .5) / .5; return [x * (1 + .06 * (1 - b)), y0 - .020 * (1 - b) + e * b * .93, Z(a, b) + s * (-.019 - .030 * (1 - b) ** 2 - bump(a, b))]; },
    (u, v) => { const a = u * 2 - 1; return v < .25 ? near(a, v / .25) : v < .5 ? rim(a, (v - .25) / .25) : far(a, 1 - (v - .5) / .5); });
}
const knob = (S, x, y, z, r, col, sy = 1) => S.add(10, 6, (u, v) => { const a = u * TAU, b = v * PI; return [x + sin(b) * cos(a) * r, y + cos(b) * r * sy, z + sin(b) * sin(a) * r]; }, col, true);
/** iron that has lain in salt air: metal here, brown there */
const rusty = (x, y, k = 1) => spots(x, y) > .52 ? sh(RUST, .7 + .8 * rnd(x, y), 0) : sh(IRON, k * (.7 + .5 * rnd(y, x)), 2);
/** boards, painted red with a cream cross, and what weather left of it */
const painted = (cx, cy) => (a, b) => { const c = spots(a * 8 + cx, b * 5 + 3) * .75 + .25 * spots(a * 19, b * 11 + cx), x = abs(a) < .11 + .10 * (b - cy) ** 2 && b < .93 || abs(b - cy) < .10 + .12 * a * a && abs(a) < .50; return c > .74 ? sh([.17, .115, .075], .9, 0) : sh(x ? CREAM : RED, .70 + .45 * c, 0); };
function knight() {
  const S = new Sheets(), worn = (a, b) => { const e = spots(a * 5 + 9, b * 4), k = ss(.45, .85, e); return [0, 1, 2].map(i => (OLD[i] + ([.19, .115, .070][i] - OLD[i]) * k) * (.85 + .3 * spots(a * 14, b * 11))).concat(1); };
  pan(S, (a, t) => { const e = abs(a); return e < .74 ? worn(a, t * 3) : sh(DARK, e < .80 ? .6 : 1.3 + .5 * spots(a * 9, t * 20)); });
  wall(S, { s: 1, z: -.244, h: .180, w: 1.22, p: 3.4, lean: .085, wrap: .150, r: .0100, y: a => 1.690 - (1 - cos(a * 1.32)) * .118, near: (a, b) => worn(a * 2, b * 2 + 4), rim: (a, q) => rusty(a * 14, q * 3), far: painted(0, .55) });
  wall(S, { s: -1, z: .222, h: .118, w: .70, p: 3.0, lean: .040, wrap: .030, r: .0095, y: a => 1.738 - (1 - cos(a * 1.32)) * .150, near: (a, b) => worn(a * 2 + 5, b * 2), rim: (a, q) => rusty(a * 9 + 20, q * 3), far: painted(5, .50) });
  for (const [n, W, Y, Z] of [[9, 1.22, a => 1.690 - (1 - cos(a * 1.32)) * .118 + .180 * (1 - abs(a) ** 3.4) * .82, a => -.244 - .085 * .82 * (1 - .4 * a * a) + .150 * a * a - .0265], [5, .70, a => 1.738 - (1 - cos(a * 1.32)) * .150 + .118 * (1 - abs(a) ** 3) * .80, a => .222 + .040 * .8 * (1 - .4 * a * a) - .030 * a * a + .0265]]) for (let i = 0; i < n; i++) { const a = (i / (n - 1) * 2 - 1) * .80; knob(S, sin(a * 1.32) * .172 * W * 1.01, Y(a), Z(a), .0065, rusty(i * 3.1 + n, 2)); }
  for (const e of [-1, 1]) S.add(3, 8, (u, v) => { const x = e * (.108 + (u - .5) * .004 + .060 * v), y = 1.660 - v * .17; return [x + (u - .5) * .010, y, -.292 - .012 * sin(v * 4) + (u - .5) * .016]; }, (u, v) => sh(OLD, 1.1 - .4 * v)); // what tied his bundle
  return S.geo();
}
function royal(q) {
  const S = new Sheets(), M = (k = 1) => sh(q.b, k, 2), vel = (a, t, k = 1) => sh(q.a, k * (.75 + .45 * spots(a * 22, t * 30)), 0), dia = (a, t) => { const x = a * 3.2, y = t * 8, f = abs((x + y) % 1 + ((x + y) % 1 < 0 ? 1 : 0) - .5) * 2, g = abs((x - y) % 1 + ((x - y) % 1 < 0 ? 1 : 0) - .5) * 2; return min(1 - f, 1 - g); }, in_ = (a, t) => abs(a) < .72 && t > .10 && t < .90;
  pan(S, (a, t) => { const e = abs(a); return e > .72 && e < .80 ? M(.95) : in_(a, t) ? vel(a, t, .62 + .75 * ss(0, .35, dia(a, t))) : vel(a, t, .95); }, (a, t) => (in_(a, t) ? .0055 * ss(0, .4, dia(a, t)) : 0) + (abs(abs(a) - .76) < .05 ? .0030 : 0));
  const scroll = (n, m) => (a, b) => { const r = hypot(a * 1.15, b - .10), f = abs(cos(Math.atan2(a, b - .10) * n)), g = b > .80 ? 1 : r < .30 ? .5 + .5 * cos(r * 9) : f; return M(.50 + .72 * g * m); }, relief = n => (a, b) => b > .12 && b < .86 ? .0060 * abs(cos(Math.atan2(a, b - .10) * n)) * ss(.12, .3, b) : 0;
  wall(S, { s: 1, z: -.246, h: .118, w: 1.08, p: 2.2, lean: .058, wrap: .090, r: .0115, y: a => 1.688 - (1 - cos(a * 1.32)) * .112, peak: a => 1 + .22 * exp(-((a / .20) ** 2)), near: (a, b) => vel(a, b, 1 - .3 * b), rim: (a, t) => M(.75 + .45 * abs(sin(a * 60 + t * 6))), far: scroll(7, 1), bump: relief(7) });
  wall(S, { s: -1, z: .222, h: .076, w: .68, p: 2.2, lean: .040, wrap: .022, r: .0100, y: a => 1.738 - (1 - cos(a * 1.32)) * .150, peak: a => 1 + .25 * exp(-((a / .22) ** 2)), near: (a, b) => vel(a, b + 2), rim: (a, t) => M(.75 + .45 * abs(sin(a * 42 + t * 6))), far: scroll(5, 1), bump: relief(5) });
  const cy = 1.738 + .076 * 1.25 + .020; knob(S, 0, cy, .258, .0125, M(1.05)); knob(S, 0, 1.688 + .118 * 1.22 + .020, -.314, .0125, M(1.05)); for (const e of [-1, 1]) knob(S, e * .052, 1.688 + .118 * .93 + .014, -.302, .0080, M(1));
  for (const e of [-1, 1]) { // a tassel on each side behind
    const x = e * .128, z = -.300; S.add(8, 6, (u, v) => { const a = u * TAU, r = .0030; return [x + e * v * .012 + cos(a) * r, 1.650 - v * .045, z + sin(a) * r]; }, M(.8), true); knob(S, x + e * .013, 1.600, z, .0100, M(1)); S.add(18, 5, (u, v) => { const a = u * TAU, r = .0075 + .0060 * v + .0014 * (floor(u * 18) % 2); return [x + e * (.014 + v * .010) + cos(a) * r, 1.596 - v * .058, z + sin(a) * r]; }, (u, v) => M(floor(u * 18) % 2 ? 1 : .55), true);
  } return S.geo();
}
// ---- the five from the barter ----
const Y1 = (h = 1.690, k = .112) => a => h - (1 - cos(a * 1.32)) * k, flat = c => (a, b) => sh(c, .85 + .3 * spots(a * 9, b * 7)), rim_ = (c, n, s = 1) => a => sh(c, .8 + .35 * abs(sin(a * n)), s);
const leatherPan = (S, c, seam = .74) => pan(S, (a, t) => { const e = abs(a); return sh(c, (abs(e - seam) < .05 ? .5 : e < seam ? 1.15 : .85) * (.86 + .28 * spots(a * 7, t * 9)) * (1 + .22 * exp(-(((t - .42) / .22) ** 2)))); });
/** a sheepskin over all of it, a square box of a back, a low square front */
function vaquera() {
  const S = new Sheets(), wool = (a, b) => sh([.50, .42, .31], (.52 + .62 * spots(a * 26, b * 22)) * (.85 + .25 * spots(a * 5, b * 4)), 0), tuft = (a, b) => .012 * spots(a * 26, b * 22) + .008 * spots(a * 11, b * 9);
  pan(S, (a, t) => wool(a, t * 1.6), (a, t) => tuft(a, t * 1.6) * ss(1, .86, abs(a)));
  wall(S, { s: 1, z: -.250, h: .108, w: 1.16, p: 7, lean: .030, wrap: .105, r: .0190, y: Y1(1.688, .114), near: (a, b) => wool(a, b * .5 + 3), rim: (a, q) => wool(a * 1.2, q * .4 + 6), far: (a, b) => b > .86 || abs(a) > .90 ? sh(LEA, .7) : sh(LEA, 1.5 * (.8 + .4 * spots(a * 6, b * 6))) });
  wall(S, { s: -1, z: .214, h: .054, w: .82, p: 6, lean: .012, wrap: .022, r: .0170, y: Y1(1.738, .150), near: (a, b) => wool(a, b * .4 + 9), rim: (a, q) => wool(a, q * .4 + 12), far: (a, b) => b > .80 ? sh(LEA, .7) : sh(LEA, 1.5 * (.8 + .4 * spots(a * 6, b * 6 + 5))) });
  for (const e of [-1, 1]) for (let k = 0; k < 7; k++) S.add(1, 5, (u, v) => [e * (.118 + .026 * v), 1.640 - v * (.078 + .012 * sin(k * 2.3)), -.296 + (k - 3) * .0040 + (u - .5) * .0032 - .010 * v], (u, v) => sh(LEA, 1.9 - .5 * v)); // thongs that keep the flies off
  return S.geo();
}
/** a leaf of a back, a post with a knob in front: saffron leather under thread */
function barb(q) {
  const S = new Sheets(), T = [.020, .150, .140], sew = (a, b, c) => { const x = a * 3.2, y = b * 3, f = hypot(((x % 1) + 1.5) % 1 - .5, ((y % 1) + 1.5) % 1 - .5), g = abs(f - .27) < .06 || f < .09; return g ? sh(q.b, .9, 0) : sh(c, .85 + .3 * spots(a * 14, b * 14), 1); };
  pan(S, (a, t) => { const e = abs(a); return e > .70 && e < .78 ? sh(T, 1.1, 0) : sh(e < .70 && abs(((a * 13 + 26.5) % 2) - 1) < .34 ? q.b : q.a, .85 + .2 * spots(a * 9, t * 9), e < .70 && abs(((a * 13 + 26.5) % 2) - 1) < .34 ? 0 : 1); }, (a, t) => abs(abs(a) - .74) < .05 ? .0025 : 0);
  wall(S, { s: 1, z: -.244, h: .150, w: .96, p: 1.7, lean: .052, wrap: .070, r: .0095, y: Y1(), peak: a => 1 + .30 * exp(-((a / .22) ** 2)), near: (a, b) => sew(a, b * 1.1, q.a), rim: () => sh([.58, .44, .16], .95, 2), far: (a, b) => { const r = hypot(a * 1.5, b - .42); return abs(r - .30) < .035 || abs(r - .17) < .03 || abs(cos(Math.atan2(a * 1.5, b - .42) * 4)) > .93 && r > .32 && r < .62 ? sh(q.b, .95, 0) : r < .13 ? sh([.58, .44, .16], 1, 2) : sh(T, .7 + .4 * spots(a * 12, b * 12), 0); } });
  S.add(22, 9, (u, v) => { const a = (u * 2 - 1) * 1.45, k = sin(v * PI), w = .100 + .024 * k * (1 - abs(u * 2 - 1) ** 4), y = 1.742 - (1 - cos(a)) * .150 + .016 * k; return [sin(a) * w, y, .205 + v * .080 + .010 * k * cos(a)]; }, (u, v) => abs(v - .5) > .36 ? sh(T, 1, 0) : sew(u * 3, v, q.a));
  S.add(14, 14, (u, v) => { const a = u * TAU, r = .0200 - .0080 * ss(0, .55, v) + .0035 * exp(-(((v - .62) / .07) ** 2)); return [cos(a) * r, 1.742 + v * .066, .246 + sin(a) * r * .9 + v * .022]; }, (u, v) => abs(v - .62) < .07 ? sh([.58, .44, .16], 1, 2) : sh(q.a, .8, 1), true); knob(S, 0, 1.822, .272, .0195, sh([.58, .44, .16], 1.05, 2), .92); return S.geo();
}
/** two painted boards with silver along the edge, a small pad between them, a boss in each corner */
function steppe(q) {
  const S = new Sheets(), R = [.300, .040, .018], G = [.62, .40, .11], B = [.018, .070, .190], board = (n, o) => (a, b) => { const e = min(1 - abs(a), .97 - b, b - .02), r = hypot(a * n * .5, b - .48), k = Math.atan2(a * n * .5, b - .48), c = abs(cos(k * 2)); return e < .10 ? sh(B, .9 + .2 * sin(a * 40), 0) : e < .14 || abs(r - .23 - .08 * c) < .030 || r < .06 ? sh(G, 1, 0) : sh(R, .80 + .35 * spots(a * 8 + o, b * 8), 1); };
  pan(S, (a, t) => { const e = abs(a), row = Math.round(t * 30); return e > .76 ? sh(q.a, 1.3) : e > .68 || row > 3 && row < 27 && row % 5 === 0 ? sh(G, .85, 0) : sh(B, .8 + .35 * spots(a * 9, t * 12), 0); }, (a, t) => abs(a) < .68 ? .003 + .004 * abs(sin(t * 30 * PI / 5)) : 0);
  wall(S, { s: 1, z: -.240, h: .118, w: .98, p: 2.1, lean: .030, wrap: .050, r: .0075, y: Y1(), near: board(2.6, 1), rim: rim_(SILVER, 70, 2), far: board(2.6, 4) });
  wall(S, { s: -1, z: .224, h: .112, w: .66, p: 2.0, lean: .016, wrap: .012, r: .0072, y: Y1(1.738, .150), peak: a => 1 + .10 * exp(-((a / .25) ** 2)), near: board(2, 2), rim: rim_(SILVER, 60, 2), far: board(2, 7) });
  for (const e of [-1, 1]) for (const z of [-.150, .085]) { const t = (z + .25) / .485, w = half(t) * 1.06, a = .80, y = top(t) - (1 - cos(a)) * (.105 + .02 * t); knob(S, e * sin(a) * w * 1.02, y + .004, z, .0170, sh(SILVER, 1, 2), .55); knob(S, e * sin(a) * w * 1.07, y + .010, z, .0070, sh([.32, .030, .020], 1.2, 1)); }
  return S.geo();
}
/** no horn, a deep seat, and two pads in front of her knees */
function stock(q) {
  const S = new Sheets(), L = (k = 1) => sh(q.a, k); leatherPan(S, q.a);
  wall(S, { s: 1, z: -.246, h: .104, w: 1.02, p: 2.4, lean: .066, wrap: .088, r: .0115, y: Y1(1.688, .112), near: flat(q.a), rim: rim_(q.a, 0), far: (a, b) => abs(b - .80) < .025 && abs(a) < .9 ? sh(CREAM, .9, 0) : sh(q.a, .95 + .2 * spots(a * 7, b * 7)) });
  S.add(24, 10, (u, v) => { const a = (u * 2 - 1) * 1.45, k = sin(v * PI), w = .098 + .020 * k, y = 1.738 - (1 - cos(a)) * .150 + .020 * k; return [sin(a) * w, y, .196 + v * .088 + .012 * k * cos(a)]; }, (u, v) => sh(q.a, .70 + .45 * sin(v * PI)));
  for (const e of [-1, 1]) S.add(20, 12, (u, v) => { const a = u * TAU, b = v * PI, k = sin(b), up = cos(a) * k, along = cos(b), th = sin(a) * k; const q = .5 - along * .5; return [e * (.068 + .084 * q + .012 * up), 1.744 - .082 * q + up * .040, .214 - .030 * q + th * .021 + .016 * up]; }, (u, v) => sh(q.a, .82 + .5 * max(0, cos(u * TAU)) + .1 * sin(v * 9)), true);
  for (const e of [-1, 1]) { S.add(14, 3, (u, v) => { const a = u * TAU, r = .0125 * v; return [e * (.108 + sin(a) * r * .5), 1.662 + cos(a) * r, -.2945 - (1 - v * v) * .004]; }, () => sh(SILVER, .85, 2), true); } return S.geo();
}
/** two boards of black leather with daylight between them, brass, and nothing that is not needed */
function cavalry(q) {
  const S = new Sheets(), slot = (a, t) => ss(.17, .12, abs(a)) * ss(.05, .13, t) * ss(.90, .80, t);
  pan(S, (a, t) => { const k = slot(a, t); return k > .5 ? [.006, .005, .005, 0] : sh(q.a, (abs(abs(a) - .19) < .035 && t > .06 && t < .89 || abs(abs(a) - .80) < .03 ? 2.1 : 1.5) * (.8 + .35 * spots(a * 7, t * 9))); }, (a, t) => -.020 * slot(a, t));
  wall(S, { s: 1, z: -.244, h: .088, w: .94, p: 2.0, lean: .040, wrap: .066, r: .0085, y: Y1(1.688, .112), near: (a, b) => sh(q.a, 1.5), rim: () => sh(q.b, .85, 2), far: (a, b) => sh(q.a, 1.3 + .4 * spots(a * 6, b * 6)) });
  wall(S, { s: -1, z: .216, h: .070, w: .64, p: 2.0, lean: .022, wrap: .014, r: .0080, y: Y1(1.738, .150), near: () => sh(q.a, 1.5), rim: () => sh(q.b, .85, 2), far: (a, b) => hypot(a * 1.1, b - .5) < .26 ? sh(q.b, .8 + .3 * cos(a * 18), 2) : sh(q.a, 1.4) });
  for (const e of [-1, 1]) for (const [x, y, z] of [[.078, 1.684, -.288], [.066, 1.716, .262]]) { S.add(16, 6, (u, v) => { const a = u * TAU, b = v * TAU, R = .0165, r = .0026; return [e * (x + .004 + (R + cos(b) * r) * sin(a)), y - .016 + (R + cos(b) * r) * cos(a), z + (z < 0 ? -1 : 1) * (.004 + sin(b) * r)]; }, sh(q.b, 1, 2), true); knob(S, e * (x + .004), y + .002, z, .0062, sh(q.b, 1.05, 2)); }
  return S.geo();
}
/** a leather of its own length, folded */
const leather = (S, w, y1, c) => { for (const [o, k] of [[1, 1.25], [-1, .8]]) S.add(4, 16, (u, v) => { const x = (u * 2 - 1) * o; return [(o > 0 ? .006 : -.001) + .008 * sin(v * PI) - .003 * x * x, -.02 - v * (y1 - .02), x * w]; }, u => sh(c, abs(u * 2 - 1) > .7 ? k * .6 : k, c === LEA || c === OLD ? 1 : 0)); };
/** an arch from the leather down to a flat tread at y = -.50; the side towards the horse is slimmer */
const arch = (S, { h, w, r, z, col, foot }) => { S.add(8, 40, (u, v) => { const a = v * TAU, c = cos(a), s = sin(a), low = c < -.35, y = -.506 + h * .5 + c * h * .5, x = s * w * (s < 0 ? .80 : 1) * (c > 0 ? 1 - .22 * c * c : (1 + .10 * -c)), q = u * TAU, fl = ss(-.45, -.80, c), k = r * (1 + fl * .1), nx = s * (1 - fl), ny = c * (1 - fl) - fl; return [.004 + x + nx * cos(q) * k, (low ? max(y, -.506) : y) + ny * cos(q) * k * -(fl ? 1 : -1), sin(q) * (r + (z - r) * fl + foot * (1 - fl))]; }, (u, v) => col(v, u), true); };
function iron() { const S = new Sheets(); leather(S, .0125, .365, OLD); arch(S, { h: .142, w: .060, r: .0052, z: .021, foot: .003, col: (v, u) => rusty(v * 26, u * 3 + 7, 1.1) }); return S.geo(); }
function gilt(q) {
  const S = new Sheets(); leather(S, .0150, .368, q.a); arch(S, { h: .140, w: .062, r: .0068, z: .027, foot: .006, col: v => sh(q.b, .6 + .5 * abs(sin(v * TAU * 11)), 2) }); knob(S, .004, -.366, 0, .0110, sh(q.b, 1.05, 2)); for (const y of [-.415, -.455]) knob(S, .068 - (y > -.43 ? .008 : 0), y, 0, .0085, sh(q.b, 1.1, 2), .9); return S.geo();
}
/** her toes point out a little: what is closed at the sides has to turn with them, but not into the horse. n: first number of the part that turns */
const toed = (S, n, a = .32) => { for (let i = n; i < S.p.length; i += 3) { const x = S.p[i], z = S.p[i + 2]; S.p[i] = max(-.050, x * cos(a) + z * sin(a)); S.p[i + 2] = z * cos(a) - x * sin(a); } return S; };
/** a box of iron, closed on both sides: a boot rests in it like in a drawer */
function box() {
  const S = new Sheets(); leather(S, .0150, .345, LEA); const n0 = S.p.length, X = b => .024 + .054 * b, I = (y, z) => { const e = spots(y * 60, z * 60); return sh(IRON, .55 + .5 * e, 2); };
  for (const e of [-1, 1]) for (const o of [0, 1]) S.add(8, 10, (u, v) => { const z = (u * 2 - 1) * (.012 + .050 * v), x = e * (X(v) - o * .0030) * (e < 0 ? .80 : 1); return [.004 + x, -.352 - v * .154, o ? -z : z]; }, (u, v) => abs(u * 2 - 1) > .84 || v > .93 ? sh(SILVER, .55, 2) : hypot(u - .5, v - .62) < .13 ? sh([.58, .44, .16], .9, 2) : I(u, v));
  for (const o of [0, 1]) S.add(10, 8, (u, v) => { const x = -.0624 + u * .1404; return [.004 + x, -.502 - o * .005, (o ? -1 : 1) * (v * 2 - 1) * .062]; }, (u, v) => sh(IRON, .5 + .3 * spots(u * 9, v * 9), 2)); for (const z of [-1, 1]) S.add(10, 1, (u, v) => [.004 - .0624 + u * .1404, -.502 - v * .005, z * .062], sh(SILVER, .5, 2));
  knob(S, .004, -.352, 0, .0145, sh(IRON, .9, 2)); return toed(S, n0).geo();
}
/** a brass shovel: a floor as long as her foot, and two cheeks beside it */
function shovel() {
  const S = new Sheets(), BR = [.58, .44, .16], eng = (u, v) => sh(BR, abs(abs(u * 2 - 1) - .82) < .05 ? .45 : .72 + .38 * abs(sin(u * 22) * cos(v * 17)), 2); leather(S, .0140, .372, [.40, .165, .030]); const n0 = S.p.length;
  for (const o of [0, 1]) S.add(10, 18, (u, v) => { const q = v * 2 - 1, w = 1 - .16 * q * q; return [.004 + (-.050 + u * .112) * w, -.502 - o * .0045 + .010 * max(0, abs(q) - .55) ** 2 * 5, (o ? -1 : 1) * q * .098]; }, eng); for (const e of [-1, 1]) for (const o of [0, 1]) S.add(14, 12, (u, v) => { const q = u * 2 - 1, y = -.502 + v * .112 * (1 - .92 * abs(q) ** 2.2), W = 1 - .16 * q * q; return [.004 + (e > 0 ? .062 : -.050) * W * (1 - .10 * v) - e * o * .0030, y, (o ? -1 : 1) * q * .098 * (1 - .10 * v)]; }, eng);
  arch(S, { h: .148, w: .053, r: .0050, z: .012, foot: .004, col: () => sh(BR, .9, 2) }); knob(S, .004, -.370, 0, .0105, sh(BR, 1, 2)); return toed(S, n0).geo();
}
/** a round plate to stand on, under a thin arch */
function disc() {
  const S = new Sheets(); leather(S, .0125, .366, [.055, .024, .013]); arch(S, { h: .142, w: .060, r: .0054, z: .012, foot: .003, col: v => sh(SILVER, .55 + .35 * abs(sin(v * TAU * 6)), 2) });
  for (const o of [0, 1]) S.add(26, 5, (u, v) => { const a = u * TAU * (o ? -1 : 1), r = .060 * v; return [.006 + cos(a) * r * (cos(a) < 0 ? .84 : 1), -.501 - o * .0055, sin(a) * r]; }, (u, v) => sh(SILVER, v > .85 ? .75 : .42 + .22 * abs(cos(u * TAU * 4)) * v, 2), true); S.add(26, 1, (u, v) => { const a = u * TAU; return [.006 + cos(a) * .060 * (cos(a) < 0 ? .84 : 1), -.501 - v * .0055, sin(a) * .060]; }, sh(SILVER, .8, 2), true); return S.geo();
}
/** the hood she can sew herself, in black */
function boxed() { const g = hood(), c = g.attributes.color; for (let i = 0; i < c.count; i++) if (c.getW(i) < 1.5) c.setXYZ(i, c.getX(i) * .42, c.getY(i) * .58, c.getZ(i) * .85); return g; }
function steel(q) { const S = new Sheets(); leather(S, .0135, .365, q.a); arch(S, { h: .142, w: .061, r: .0054, z: .022, foot: .003, col: () => sh(SILVER, .85, 2) }); return S.geo(); }
const MADE = {}, HUNG = {};
export const saddleShape = q => MADE[q.k] ??= q.make(q), saddleTread = q => HUNG[q.k] ??= q.tread(q);
/** which cloth of its own a saddle brings, 0: none, it lies on the blanket */
export const skirtOf = K => K.s ? SADDLES[K.sk || 0]?.skirt || 0 : 0;
/** what a horse shows: the saddle itself, how its stirrups hang, and the cloth under it, which is painted onto the skirts (FLAPS) */
export function fitSaddle(H, K) {
  if (!H.saddleG) return; const q = K.s ? SADDLES[K.sk || 0] : null, m = H.saddleG.children[0]; m.geometry = q ? saddleShape(q) : seatOf(); H.hangG.forEach((p, i) => { p.position.set((i ? 1 : -1) * (.268 + (q?.hang[2] || 0)), 1.548 + (q ? q.hang[0] : 0), .095 + (q ? q.hang[1] : 0)); p.tread(K.st || 0, q); });
  const U = H.skins.sd; if (q) { U.uSa.value.set(...q.a); U.uSb.value.set(...q.b); }
}
/** a piece of leather, stitched along its edge. d: less than 0 inside */
export const HIDE = `void hide(float d,vec3 col,vec4 n,vec4 n2,vec3 b,vec3 thread,inout vec3 c,inout float ro,inout float hH){ro=.44+.24*n.g;c=col*(.72+.62*n.r);c*=1.-.50*smoothstep(-.009,0.,d);c=mix(c,thread*.75,smoothstep(.0016,.0006,abs(d+.013))*step(0.,sin((b.y+b.z)*700.))*.8);hH=(n2.r-.5)*.0009+n.r*.0014-smoothstep(-.005,0.,d)*.0020;}`;
/** the skirts of these saddles, drawn where those of the western one would be. dn: down from the spine, metres; uSa: cloth, uSb: braid, or what is painted on it */
export const FLAPS = `
        float dn=1.64-b.y;vec4 n=cn(b*vec3(26.)),n2=cn(b*90.),n3=cn(b*9.);float sgn=step(0.,b.x);
        if(uSd<1.5){ /* a knight's cloth in rags, and over it a flap of old leather */
          float rag=.022*(n3.r-.5)+.018*(n.g-.5),low=.465-.085*smoothstep(.06,.22,b.z)+.030*sin(b.z*23.+sgn*2.)+rag*2.2,sd=max(max(b.z-.272,-.400-b.z)+rag*(1.-smoothstep(-.15,.10,b.z)),dn-low),f1=max(max(abs(b.z-.045)-.150+.05*smoothstep(.12,.30,dn),dn-.315),.0);f1=max(abs(b.z-.045)-.150+.05*smoothstep(.12,.30,dn),dn-.315);
          if(f1<0.&&ax>.035){on=true;ro=.62;c=vec3(.105,.058,.034)*(.70+.95*n.r);c=mix(c,vec3(.21,.130,.080),.7*smoothstep(.45,.80,n3.g*.7+n.g*.3));c*=1.-.45*smoothstep(-.012,0.,f1);float se=smoothstep(.0016,.0006,abs(f1+.013))*step(.2,sin((b.y+b.z)*700.))*step(.35,n3.b);c=mix(c,cream*.55,se*.8);hH=(n.r-.5)*.0030+(n2.r-.5)*.0010;}
          else if(sd<0.&&!(n3.b*.6+n.b*.4>.60&&dn>.385)){on=true;ro=.96;float we=sin(b.y*1100.)*sin(b.z*1100.),old=smoothstep(.40,.72,n3.r*.6+n.r*.4),flake=smoothstep(.38,.50,n.g*.55+n2.g*.45);vec2 q=vec2(b.z+.262,dn-.262);bool arm=abs(q.x)<.019+1.1*q.y*q.y&&abs(q.y)<.125||abs(q.y)<.019+1.1*q.x*q.x&&abs(q.x)<.098;
            c=mix(uSa,uSa*.55+vec3(.09,.075,.055),old);if(arm)c=mix(c,uSb*(.80+.25*n2.r),.25+.75*flake);c*=(.62+.5*n.b)*(1.+.12*we);c*=mix(.45,1.,smoothstep(0.,.030,-sd+.012*n2.r));c=mix(c,vec3(.12,.090,.060),.55*smoothstep(.30,.50,dn)*n3.g);hH=(n.r-.5)*.0032+we*.0003;}
        }else if(uSd>2.5&&uSd<3.5){ /* a wool blanket in stripes, tassels below, a plain flap over it */
          float sd=${piece(3, 0)},f1=${piece(3, 1)},we=sin(b.y*1000.)*sin(b.z*1000.);
          if(f1<0.&&ax>.035){on=true;hide(f1,vec3(.150,.066,.028),n,n2,b,cream,c,ro,hH);float t2=abs(f1+.034);if(t2<.0030){c*=.55;hH-=.0012;}}
          else if(sd<0.){on=true;ro=.97;float u=fract((b.z+.340)/.0765),st=step(abs(u-.5),.10)+step(abs(abs(u-.5)-.17),.022);c=mix(uSa,uSb,min(st,1.));if(abs(u)<.045||abs(u-1.)<.045)c=vec3(.23,.035,.022);c*=(.66+.34*n.r+.22*n2.g)*(1.+.14*we);hH=(n.r-.5)*.0020+we*.0003;if(sd>-.010){c=uSb*(.8+.6*n2.r);hH+=.0016;}}
          else if(dn>.385&&dn<.395+.034+.006*n.r&&abs(b.z+.034)<.296){float f=fract((b.z+dn*.03*sin(b.z*70.))*72.);if(f<.60){on=true;ro=.97;c=(fract(floor(b.z*72.)*.5)<.25?uSa:uSb)*(.6+.7*sin(f/.60*3.14));hH=.002;}}
        }else if(uSd>2.5&&uSd<4.5){ /* felts on top of one another, each a little smaller, then saffron leather with white thread */
          float sd=${piece(4, 0)},f1=${piece(4, 1)},e=-sd;
          if(sd<0.){on=true;ro=.95;float we=sin(b.y*900.)*sin(b.z*900.);
            if(e<.036){float r=floor(e/.012),z=fract(e/.012);c=(r<.5?vec3(.250,.025,.018):r<1.5?vec3(.020,.060,.170):vec3(.020,.130,.110))*(.62+.55*n2.r)*(1.-.45*smoothstep(.25,0.,z));hH=z*.0022;}
            else{ro=.55;c=uSa*(.70+.55*n.r)*(1.+.05*we);hH=(n2.r-.5)*.0009;float th=0.,g=e-.036;if(g<.0032)th=1.;
              vec2 q=vec2(b.z,dn)/.066;vec2 i=floor(q),f=fract(q)-.5;float a=atan(f.y,f.x),l=length(f),star=.30+.07*cos(a*8.);if(abs(l-star)<.045||l<.075||abs(l-.17)<.028)th=1.;if(min(abs(f.x),abs(f.y))<.030&&l>.36)th=1.;
              if(ax>.035&&abs(f1)<.0060){th=0.;c=vec3(.020,.130,.110)*(.7+.6*n2.r);ro=.9;hH=.0026;}
              if(th>.5&&g>=0.){c=uSb*(.55+.55*abs(sin((b.z+b.y)*1400.)));ro=.85;hH=.0022;}}}
        }else if(uSd>2.5&&uSd<5.5){ /* white felt with a blue edge, and a long flap of dark leather with silver on it */
          float sd=${piece(5, 0)},f1=${piece(5, 1)};
          if(f1<0.&&ax>.035){on=true;hide(f1,uSa,n,n2,b,cream,c,ro,hH);float t2=abs(f1+.030);if(t2<.0036){c=vec3(.30,.040,.018)*(.8+.5*n2.r);ro=.7;hH+=.0010;}
            vec2 q=vec2(b.z-.050-dn*.05,dn);for(int i=0;i<3;i++){vec2 g=q-(i==0?vec2(-.070,.250):i==1?vec2(.070,.250):vec2(0.,.372));float l=length(g)/.0235;if(l<1.){float a=atan(g.x,g.y);c=uSb*(.50+.40*abs(cos(a*4.))*step(.35,l)+.35*step(.84,l));ro=.28;hH=l>.84?.0050:.0026+.0040*(1.-l);if(l<.30){c=vec3(.30,.020,.016);ro=.4;hH=.0075;}}}}
          else if(sd<0.){on=true;ro=.98;c=vec3(.50,.46,.38)*(.66+.36*n.r+.20*n2.g);hH=(n.r-.5)*.0034+n2.r*.0010;float e=-sd;if(e<.020){c=vec3(.018,.070,.190)*(.75+.6*n2.r);hH+=.0016;}else if(e>.027&&e<.034&&fract((b.z*.9-b.y)*46.)<.62){c=vec3(.018,.070,.190)*(.8+.5*n2.r);hH+=.0010;}}
        }else if(uSd>2.5){ /* leather and nothing else; the blanket of the horse lies under it. 6 tan, 7 black */
          float s1=uSd<6.5?${piece(6, 0)}:${piece(7, 0)},s2=uSd<6.5?${piece(6, 1)}:${piece(7, 1)},sd=min(s1,s2);
          if(sd<0.&&ax>.035){on=true;float f=s1<0.?s1:s2;if(uSd>6.5)f=s2<0.?s2:s1;hide(f,uSa*(uSd<6.5?1.:1.5),n,n2,b,cream,c,ro,hH);if(uSd<6.5&&s1<0.){float k=length(vec2(b.z-.195-dn*.06,(dn-.190)*.55));if(k<.046){hH+=.0060*(1.-k*k/.0021);c*=1.08;if(abs(k-.043)<.0012)c*=.5;}}
            if(uSd>6.5){float r=length(vec2(b.z+.190,dn-.112));if(r<.0165){c=uSb*(.55+.45*step(.0125,r)+.30*step(r,.006));ro=.28;hH=.0045;}}}
        }else{ /* velvet with a braid, a vine beside it and a crown in the corner behind; a fringe all along */
          float low=.300+.075*smoothstep(.02,-.27,b.z),sd=max(max(b.z-.272,-.300-b.z),dn-low),e=-sd,nap=n2.r*.5+n.g*.5;
          if(sd<0.){on=true;c=uSa*(.60+.85*nap)+uSa*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.5)*2.2;ro=.90;hH=(nap-.5)*.0018;float al=b.z*.9-b.y,gold=0.;
            if(e<.0125){float z=e/.0125*2.-1.,tw=.5+.5*sin(al*560.+e*420.);c=uSb*(.45+.75*tw*(1.-z*z*.6));ro=.30;hH=.0040*sqrt(max(0.,1.-z*z))+tw*.0014;}
            else if(e>.020&&e<.046){float y=(e-.033)/.013,x=al/.040,zz=abs(fract(x)-.5)*2.,d2=length(vec2((fract(x+.5)-.5)*2.8,y+.30))-.34,d3=length(vec2((fract(x)-.5)*2.8,y-.30))-.34;gold=step(min(min(.74-0.+0.*y,abs(y-(zz*1.3-.65))-.22),min(d2,d3)),0.);}
            else{vec2 p=(vec2(b.z+.205,dn-.255))/.040;if(abs(p.x)<1.05&&abs(p.y)<1.05){float ar=.34*abs(cos(p.x*4.712));if(abs(p.y-.42)<.13&&abs(p.x)<.68||p.y<.24&&p.y>.04-ar*1.55&&abs(p.x)<.68+max(0.,.2-p.y)*.22)gold=1.;for(float i=-1.;i<=1.;i++)if(length(p-vec2(i*.667,-.58))<.13)gold=1.;}}
            if(gold>.5){c=uSb*(.55+.55*abs(sin((b.z+b.y)*1500.)));ro=.30;hH=.0030;}
          }else if(dn>low&&dn<low+.030&&b.z<.269&&b.z>-.297&&fract((b.z+dn*.04*sin(b.z*90.))*150.)<.62){on=true;c=uSb*(.40+.75*sin(fract(b.z*150.)*4.));ro=.30;hH=.002;}
        }`;
