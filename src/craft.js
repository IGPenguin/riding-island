// What some things cannot be made without. The axe comes first, for wood. A needle, found, for whatever is sewn; a rack, for leather;
// a bench, for what has to fit. Things she owns already stay hers, and nothing the story asks for waits behind one of them.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { rope, lashing } from './landcamp.js';
import { noise } from './island.js';
const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), { sin, cos, hypot, max } = Math, P = d => `<path d="${d}"/>`, NEAR = 9;
const SEWN = ['blouse', 'tank', 'overall', 'coat', 'capebrown', 'furvest', 'denimshorts', 'skirt', 'wovenshawl', 'rashguard', 'retrobikini', 'satinheels', 'saddlebag'];
const LEATHER = ['ridinggloves', 'breeches', 'boots', 'hidehelm', 'gorget', 'brigandine', 'boneguards', 'spikecollar', 'spikeband', 'warbelt', 'hidegreaves', 'ironboots', 'pouchbelt', 'silverbelt', 'furboots', 'pirateboots', 'archerguard', 'saddle', 'saddlebag', 'hbard_leather'];
const FITTED = ['buckler', 'hornbow', 'bamboovest', 'hbard_coral', 'barrel', 'coinneck', 'coinbelt', 'earring'];
export const CRAFT = {
  items: { needle: ['Sewing needle', P('M20.500 3.500 6 18M20.500 3.500c-1.800-.6-3.300.9-2.700 2.700M6 18l-2.500 2.500M18.300 5.700C14 4 10 5.500 9 8.500s2.500 4.500 0 7-6 .5-5.500-2')], rack: ['Tanning rack', P('M10.500 2 19 21M13.500 2 5 21M12 4.500v3M6.300 18.500h11.400M12 7.500c.8 1 1.200 2 1.800 3.500.8 1 1.200 2.500 1.200 4.500-1.800.8-4.200.8-6 0 0-2 .4-3.500 1.200-4.500C10.800 9.500 11.200 8.500 12 7.500z')], bench: ['Workbench', P('M2.500 9.500h19v3h-19zM5 12.500V21M19 12.500V21M5 17.500h14M7 9.500V6.500h3.500v3M13 9.500l4.500-5M16 3.500l3 2.500')] },
  make: [{ id: 'rack', name: 'Tanning rack', need: { wood: 3, hair: 4 }, build: 1, g: 'Camp', note: 'Turns raw hide into leather' }, { id: 'bench', name: 'Workbench', need: { boards: 4, stone: 2 }, build: 1, g: 'Camp', note: 'For everything that has to fit' }],
  notes: { needle: 'Bone, older than I am, and still sharp. With it, cloth becomes clothes: Make, Wear.' },
  from: { needle: 'an old shack, up the coast north of the wreck' },
};
const LACK = {
  needle: { who: SEWN, no: 'Needs a sewing needle', say: 'Cloth, and nothing to sew it with. Somebody up the coast, north of the wreck, must have owned a needle.' },
  rack: { who: LEATHER, no: 'Needs a tanning rack', far: 'At the tanning rack', say: 'Raw hide goes stiff as a board. First a tanning rack: wood and horsehair.', off: 'The leather is on the rack, and I’m not.' },
  bench: { who: FITTED, no: 'Needs a workbench', far: 'At the workbench', say: 'That has to fit, and my knee is no table. First a workbench: boards and stones.', off: 'I need both hands and the workbench.' },
};
export class Craft {
  constructor(s) { this.s = s; this.c = s.c; this.t = 0; }
  stand(id) { return this.s.builds.filter(b => b.id === id); }
  by(id) { const p = this.c.me(); return this.stand(id).some(b => hypot(b.x - p.x, b.z - p.z) < NEAR); }
  /** what is missing for a recipe, besides the materials: { k, no, say }, or nothing */
  lack(r) { for (const k in LACK) { const L = LACK[k]; if (!L.who.includes(r.id)) continue; if (k === 'needle') { if (!(this.s.items.needle > 0)) return { k, no: L.no, say: L.say }; } else if (!this.by(k)) return this.stand(k).length ? { k, no: L.far, say: L.off } : { k, no: L.no, say: L.say }; } return null; }
  /** which of them a recipe asks for, for the small pictures under it */
  asks(r) { return Object.keys(LACK).filter(k => LACK[k].who.includes(r.id)).map(k => [k, k === 'needle' ? this.s.items.needle > 0 : this.by(k)]); }
  open(tab) { const s = this.s; s.toggle(true); s.page('Make'); s.mk = tab; s.part = ''; s.sig = ''; s.ui(true); }
  actions(near) { for (const b of this.s.builds) if (b.id === 'rack') near(b.x, b.z, 1.9, 'Work leather', () => this.open('Wear')); else if (b.id === 'bench') near(b.x, b.z, 1.9, 'Use the workbench', () => this.open('Tools')); }
  /** the first time she carries what she cannot use yet */
  update(dt) { if ((this.t -= dt) > 0) return; this.t = 2; const s = this.s, I = s.items, D = s.diary; if (!D || D.page.n < 3 || s.panel || s.open || s.rest || s.busy > 0 || !this.c.playing() || s.combat?.inCombat?.()) return; const say = (k, ok) => { if (!ok || s.flags['lack_' + k]) return false; s.flag('lack_' + k); this.c.toast(LACK[k].say, 5200); return true; }; say('rack', I.hide > 1 && !this.stand('rack').length) || say('needle', I.cloth > 1 && s.taken('cloth') && !(I.needle > 0) && s.done.tent); }
  build(b, G, put, K, wood, cyl, box) { const S = (b.id === 'rack' ? RACK : BENCH) || (b.id === 'rack' ? RACK = rack(cyl) : BENCH = bench(cyl, box)); put(S.wood, wood); if (S.rope) put(S.rope, K.rope); if (S.hide) put(S.hide, K.hideM ??= new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .82 })); if (S.iron) put(S.iron, K.ironM ??= new THREE.MeshStandardMaterial({ color: '#6f7476', metalness: .6, roughness: .5 })); const c = cos(b.yaw), q = sin(b.yaw); for (const e of b.id === 'rack' ? [0] : [-.6, 0, .6]) this.c.solids.push({ x: b.x + c * e, z: b.z - q * e, r: .32 }); }
}
let RACK = null, BENCH = null;
/** every piece a little lighter or darker than the next */
const worn = l => mergeGeometries(l.map((g, i) => { const n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(.72 + .34 * noise(i * 3.7, 6)), 3)); return g; }));
/** three poles tied together at the top, a stick across two of them, and in that triangle a hide, laced to the wood all round */
function rack(cyl) {
  const TOP = 1.30, FX = .44, FZ = .26, w = [], r = [], zAt = y => FZ + (-.04 - FZ) * y / TOP, half = y => FX * (1 - y / TOP), foot = (x, z, k) => { const a = v(x, 0, z), b = v(0, TOP, -.04), d = b.clone().sub(a); w.push(cyl(.027, .019, a.clone().addScaledVector(d, -.09), b.clone().addScaledVector(d, .13 + k * .03).add(v(k * .012, 0, k * .010)), 8)); }; foot(-FX, FZ, 0); foot(FX, FZ, 1); foot(.02, -.50, 2);
  const B = .25; w.push(cyl(.019, .016, v(-half(B) - .12, B, zAt(B) + .035), v(half(B) + .13, B + .015, zAt(B) + .035), 8)); r.push(lashing(0, TOP + .005, -.04, .050, 'y', 5, 4), lashing(-half(B), B, zAt(B) + .01, .034, 'y', 3, 7), lashing(half(B), B + .01, zAt(B) + .01, .034, 'y', 3, 9));
  /* neck above, the belly wide below, four legs pulled towards the wood */
  const cy = .64, hy = .325, R = 16, N = 14, Pn = [], C = [], I = [], wide = k => { const y = cy + hy * k, e = Math.exp(-(((Math.abs(k) - .80) / .17) ** 2)); return half(y) * (.60 + .20 * e + .012 * sin(k * 21)) * Math.sqrt(max(0, 1 - Math.abs(k) ** 9)) + .010; }, at = (u, k) => { const y = cy + hy * k + .030 * Math.abs(u) ** 3 * Math.sign(k) * k * k; return v(u * wide(k), y, zAt(y) + .020 - .028 * (1 - u * u) * (1 - k * k)); };
  for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, k = j / R * 2 - 1, p = at(u, k), n = noise(p.x * 14 + 3, p.y * 14), rim = max(Math.abs(u), Math.abs(k)), d = .80 + .36 * n - .34 * max(0, rim - .80) / .20 - .14 * Math.exp(-((p.x / .022) ** 2)); Pn.push(p.x, p.y, p.z); C.push(.35 * d, .195 * d, .095 * d); if (i < N && j < R) { const o = j * (N + 1) + i; I.push(o, o + 1, o + N + 1, o + 1, o + N + 2, o + N + 1); } }
  const hide = new THREE.BufferGeometry(); hide.setAttribute('position', new THREE.Float32BufferAttribute(Pn, 3)); hide.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); hide.setIndex(I); hide.computeVertexNormals();
  const lace = (p, q) => r.push(rope([p, p.clone().lerp(q, .5).add(v(0, -.004, .005)), q], .0036, 5, 4)); for (const s of [-1, 1]) for (const k of [-.78, -.42, -.05, .32, .66]) { const p = at(s * .96, k), y = p.y + .035; lace(p, v(s * (half(y) - .004), y, zAt(y) + .024)); } for (const u of [-.75, -.25, .25, .75]) { const p = at(u, -.97); lace(p, v(p.x * 1.15, B + .012, zAt(B) + .052)); } lace(at(0, .97), v(0, TOP - .10, zAt(TOP - .10) + .03));
  return { wood: worn(w), hide, rope: mergeGeometries(r) };
}
/** thick planks on four legs, a block to hold things, a mallet, a chisel, and a stone to keep it sharp */
function bench(cyl, box) {
  const w = []; for (let i = 0; i < 3; i++) w.push(box(1.62 + .05 * noise(i, 3), .065, .195, (noise(i, 7) - .5) * .04, .815 + .004 * i, (i - 1) * .205)); for (const x of [-.66, .66]) { for (const z of [-.23, .23]) w.push(box(.085, 1.0, .085, x, .30, z, z * .12, 0, x * -.06)); w.push(box(.07, .09, .46, x, .30, 0), box(.09, .07, .60, x, .755, 0)); } w.push(box(1.30, .085, .05, 0, .31, -.02));
  w.push(box(.16, .10, .30, -.62, .90, .10), box(.06, .12, .30, -.46, .91, .10), cyl(.016, .016, v(-.72, .90, .10), v(-.36, .91, .10), 8), cyl(.014, .012, v(.20, .872, .12), v(.42, .872, -.04), 8), cyl(.046, .046, v(.37, .895, -.09), v(.47, .895, .02), 12), cyl(.014, .017, v(.02, .866, -.18), v(.13, .866, -.15), 8), box(.42, .03, .14, .02, .863, .06, 0, .35));
  const iron = mergeGeometries([new THREE.BoxGeometry(.13, .006, .018).rotateY(-.27).translate(-.055, .866, -.20), new THREE.SphereGeometry(.05, 12, 8).scale(1.5, .45, .9).translate(.62, .868, -.14)].map(g => g.toNonIndexed())); return { wood: worn(w), iron };
}
