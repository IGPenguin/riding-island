// Coat colour inheritance. Each animal carries two copies of every gene; a foal gets one from each parent at random.
// Horses use the real loci: Extension, Agouti, Cream, Dun, Grey and Tobiano.
const ORDER = 'EADGCTWBSPZena'.split(''), sortPair = (a, b) => ORDER.indexOf(a) <= ORDER.indexOf(b) && !(a >= 'a' && b < 'a') ? a + b : b + a;
export const cross = (m, f, r = Math.random) => { const g = Object.fromEntries([...new Set([...Object.keys(m), ...Object.keys(f)])].map(k => [k, sortPair((m[k] || 'nn')[r() < .5 ? 0 : 1], (f[k] || 'nn')[r() < .5 ? 0 : 1])])); if (g.Z === 'ZZ' && !(m.Z === 'ZZ' && f.Z === 'ZZ')) g.Z = 'Zn'; /* only two zebras have a zebra */ return g; };
const cnt = (g, k, a) => (g[k]?.[0] === a) + (g[k]?.[1] === a), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), hex = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
/** horse genes + age (0 newborn .. 3 adult) -> name and linear colours */
export function horseCoat(g, age = 3) {
  const red = !cnt(g, 'E', 'E'), ag = cnt(g, 'A', 'A') > 0, cr = cnt(g, 'C', 'C'), dun = cnt(g, 'D', 'D') > 0, grey = cnt(g, 'G', 'G') > 0, tob = cnt(g, 'T', 'T') > 0, base = red ? 'chestnut' : ag ? 'bay' : 'black';
  const zeb = cnt(g, 'Z', 'Z'); if (zeb > 1) return { name: 'Zebra', body: [.62, .59, .53], pts: [.020, .016, .014], hair: [.70, .66, .59], grey: 0, dun: 0, tob: 0, points: 0, zeb: 1 };
  const T = { chestnut: [['Chestnut', '#875638', '#7d4e33', '#a5744c'], ['Palomino', '#cda56c', '#c99f66', '#fff1d2'], ['Cremello', '#f1dfc0', '#f1dfc0', '#fff6e4']], bay: [['Bay', '#7f4a2c', '#1c1411', '#171110'], ['Buckskin', '#c2a070', '#211814', '#1b1412'], ['Perlino', '#ecd8b4', '#e0bd8e', '#e6cba0']], black: [['Black', '#27221f', '#1d1918', '#171413'], ['Smoky black', '#352a22', '#241c18', '#1e1815'], ['Smoky cream', '#e2cfb0', '#d9c09a', '#dcc6a2']] }[base][cr];
  let [name, body, pts, hair] = T; body = hex(body); pts = hex(pts); hair = hex(hair);
  if (dun) { body = mix(body, hex(base === 'black' ? '#a09a92' : '#cdb287'), cr > 1 ? .15 : .52); name = { Chestnut: 'Red dun', Bay: 'Bay dun', Black: 'Grullo', Palomino: 'Dunalino', Buckskin: 'Dunskin' }[name] || name + ' dun'; if (red && !cr) pts = hex('#7e3d1c'); }
  const born = name, k = grey ? Math.min(1, age / 3) : 0; if (tob) name = name + ' pinto'; if (grey) name = k >= 1 ? `White (born ${born.toLowerCase()}${tob ? ' pinto' : ''})` : k > 0 ? `${name}, turning grey` : name;
  if (zeb) name = `Zorse, ${name.toLowerCase()}`; return { name, zeb: zeb * .42, body, pts, hair: mix(hair, [.86, .83, .76], k), grey: k, dun: dun && cr < 2 ? 1 : 0, tob: tob ? 1 : 0, points: red ? .25 : 1 };
}
const MOD = x => x - Math.floor(x);
/** 0..1, drawn from an animal's number: the same for life, and nothing to save. k: which of its traits */
export const own = (id, k) => MOD(Math.sin(id * 127.1 + k * 311.7) * 43758.5453);
/** nobody wears quite the same shade: lighter or darker, redder or greyer; black bleaches brown. Linear colours */
export function tone([r, g, b], id, k = 1) { const m = Math.max(r, g, b), q = k * (1 - .55 * Math.min(1, m)), l = 1 + (own(id, 21) - .5) * .68 * q, w = (own(id, 22) - .5) * .34 * q, up = Math.max(0, .06 - m) * .28 * k * own(id, 23); return [r * l * (1 + w) + up, g * l + up * .62, b * l * (1 - w) + up * .42]; }
/** the same for a THREE.Color */
export const tint = (c, id, k) => c.setRGB(...tone([c.r, c.g, c.b], id, k));
/** stripes along a zebra's neck, one line for coat and mane. v: its own four numbers, .5 is the middle */
export const NECK = 'float zF(vec4 v){return 45.+14.*v.x;}float zNeck(float s,float sd,vec4 v){return -3.08-.76*zF(v)-s*(50.+16.*v.y)+.8*sin(s*17.+sd)+.45*sin(s*39.+sd*2.);}';
/** what a breeder would like to know: recessive or hidden genes */
export function carries(g) { const o = [], red = !cnt(g, 'E', 'E'); if (cnt(g, 'E', 'E') === 1) o.push('red'); if (cnt(g, 'A', 'A') === 1 && !red) o.push('black'); if (red && cnt(g, 'A', 'A')) o.push('hidden bay'); if (!red && !cnt(g, 'A', 'A') && cnt(g, 'C', 'C') === 1) o.push('cream'); if (cnt(g, 'G', 'G') && cnt(g, 'C', 'C')) o.push('cream'); if (cnt(g, 'G', 'G') && cnt(g, 'D', 'D')) o.push('dun'); return o; }
/** goats: White is dominant, then Black over brown; Spotted and Polled (no horns) are dominant too */
export function goatCoat(g) { const w = cnt(g, 'W', 'W') > 0, b = cnt(g, 'B', 'B') > 0, s = cnt(g, 'S', 'S') > 0; return { name: `${s ? 'Spotted ' : ''}${w ? 'white' : b ? 'black' : 'brown'}`.replace(/^./, c => c.toUpperCase()), coat: w ? '#efe6d6' : b ? '#2d2623' : '#8f6038', patch: s ? (w ? '#7a5233' : '#ebe1cf') : null, horns: !cnt(g, 'P', 'P') }; }
export const HORSES = [
  { id: 1, sex: 'f', g: { E: 'Ee', A: 'Aa', C: 'nn', D: 'nn', G: 'Gn', T: 'nn' }, a: .72, inl: 13 }, { id: 2, sex: 'f', g: { E: 'ee', A: 'Aa', C: 'Cn', D: 'nn', G: 'nn', T: 'nn' }, a: 1.22, inl: 105 }, { id: 3, sex: 'm', g: { E: 'Ee', A: 'aa', C: 'nn', D: 'nn', G: 'nn', T: 'nn' }, a: 3.62, inl: 95 },
  { id: 4, sex: 'f', g: { E: 'ee', A: 'AA', C: 'nn', D: 'nn', G: 'nn', T: 'nn' }, a: 1.95, inl: 60 }, { id: 5, sex: 'm', g: { E: 'Ee', A: 'AA', C: 'nn', D: 'Dn', G: 'nn', T: 'nn' }, a: 2.5, inl: 80 }, { id: 6, sex: 'm', g: { E: 'Ee', A: 'Aa', C: 'Cn', D: 'nn', G: 'nn', T: 'Tn' }, a: 5.05, inl: 80 },
];
const NAMES = { f: ['Luna', 'Amber', 'Isla', 'Willow', 'Pearl', 'Ember', 'Clover', 'Maya', 'Stella', 'Daisy', 'Nora', 'Saffron'], m: ['Shadow', 'Dune', 'Orion', 'Rusty', 'Storm', 'Finn', 'Cosmo', 'Jasper', 'Basil', 'Otis', 'Koa', 'Bruno'] };
export const suggest = (sex, used) => { const l = NAMES[sex].filter(n => !used.includes(n)); return l.length ? l[(Math.random() * l.length) | 0] : 'Friend'; };
/** ♀ or ♂, as a letter and never as a coloured picture */
export const sign = q => (q.sex === 'm' ? '♂' : '♀') + '\uFE0E';
/** three of her own still about are enough for one mother. L: all of her kind; who has gone to somebody else makes room again */
export const enough = (m, L) => L.filter(q => q.dam === m.id && !q.dead).length >= 3;
