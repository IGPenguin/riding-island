// How a horse wears its hair: loose, in plaits, cut short, standing up, with flowers, and in colours the island has to offer.
import * as THREE from 'three';
import { horsePlaits, hairDepth } from './hair.js';
/** name, root and tip colour (as light, not as paint), what it is made of, how much of it, where to find it */
export const DYES = {
  coal: ['Black', [.010, .0095, .011], [.026, .024, .028], 'coal', 2, 'Black takes two pieces of charcoal. A campfire leaves some.'], ash: ['Silver', [.50, .51, .54], [.80, .82, .87], 'ash', 2, 'Silver takes two handfuls of ash. A campfire leaves some.'], white: ['White', [.74, .72, .66], [.97, .96, .92], 'daisy', 5, 'White takes five daisies. They grow in open grass.'], copper: ['Copper', [.27, .060, .012], [.52, .165, .040], 'carrot', 3, 'Copper takes three carrots, grated.'],
  red: ['Red', [.25, .008, .012], [.58, .030, .034], 'rose', 3, 'Red takes three roses. They grow wild, most of them round the old house.'], yellow: ['Yellow', [.60, .38, .012], [.98, .76, .070], 'sunflower', 2, 'Yellow takes two sunflowers. They stand in the meadows round the old house.'], gold: ['Gold', [.46, .25, .050], [.86, .60, .190], 'corn', 3, 'Gold takes the silk of three corn cobs.'], pink: ['Pink', [.56, .12, .23], [.92, .40, .53], 'flower', 5, 'Pink takes five flowers, crushed.'], blue: ['Blue', [.010, .040, .19], [.060, .20, .54], 'blueberry', 5, 'Blue takes five blueberries. And blue fingers.'], violet: ['Violet', [.110, .028, .21], [.33, .125, .50], 'bluebell', 4, 'Violet takes four purple bells. They like the shade of the trees.'], green: ['Green', [.045, .15, .035], [.20, .42, .11], 'grass', 8, 'Green takes eight handfuls of grass. Of course it does.'], tyrian: ['Snail purple', [.075, .003, .046], [.185, .014, .105], 'tyrian', 1, 'That one comes out of snails, far away. Only people with a boat have it.'],
  glow: ['Glowing', [.07, .66, .62], [.28, 1.0, .88], 'mushroom', 4, 'Four glowcaps, and a brush that glows itself.'], zebra: ['Zebra', [.66, .63, .56], [.80, .77, .70], 'coal', 3, 'Zebra takes three pieces of charcoal and a steady hand.'], rainbow: ['Rainbow', null, null, 'flower', 6, 'First every other colour once.'],
};
/** the last colour: open once all others have been used. Whoever had it before there was red keeps it */
export const allDyes = s => !!s.ward?.all || !!s.flags.dye_rainbow || Object.keys(DYES).every(k => k === 'rainbow' || k === 'glow' || k === 'zebra' || k === 'tyrian' || s.flags['dye_' + k]);
/** stripes: open once the zebra is of one mind with her (zebra.js) */
export const zebraDye = s => !!s.ward?.all || !!s.flags.zebradye;
export const ZEBRA_POT = 'repeating-linear-gradient(112deg,#f1ecdf 0 5px,#1b1816 5px 9px)', ZEBRA_NO = 'I’d have to see those stripes from very close. Somebody would have to like me first.';
export const MANES = [['Loose', 'as it grew'], ['Plaits', 'a row'], ['Short', 'tidy'], ['Mohawk', 'not tidy']], TAILS = [['Normal', 'as it grew'], ['Plait', 'just one'], ['Short', 'cut'], ['Long', 'let it grow']];
/** how long a tail gets, for each of TAILS: a horse, the zebra. 1 is what a horse grows by itself, and as long as the strands are; beyond that the strings are longer */
const TAIL = [[1, 1, .56, 1.26], [.74, .74, .60, 1]];
export const tailEnd = (H, t = H.hr?.t || 0) => TAIL[H.g?.Z === 'ZZ' ? 1 : 0][t] ?? 1;
const _c = new THREE.Color(), _o = new THREE.Vector4();
export const plain = () => ({ m: 0, t: 0, d: '', e: 0, ml: 1, tl: 1 });
/** make what is seen fit what is written in H.hr */
export function wearHair(H) {
  const o = H.hr ??= plain(), U = H.uH, pm = o.m === 1, pt = o.t === 1 && H.g?.Z !== 'ZZ'; /* a zebra has only a tassel */ H.tailK = pt ? Math.max(.6, o.tl) : Math.max(1, o.tl); U.uCut.value.set(o.ml, Math.min(1, o.tl), o.m === 3 ? 1 : 0, (pm || H.hood ? 1 : 0) + (pt ? 2 : 0)); /* a blanket up to the ears hides the mane */
  H.uMnK.value = o.m ? 0 : 1; H.plaits ??= [null, null]; [pm && !H.hood, pt].forEach((on, i) => { let m = H.plaits[i]; if (on && !m) { const g = horsePlaits(H.coat.geometry); m = H.plaits[i] = new THREE.SkinnedMesh(i ? g.tail : g.mane, H.hair.material); m.bind(H.sk, H.hair.bindMatrix); m.customDepthMaterial = H.hair.customDepthMaterial || hairDepth(U); m.castShadow = m.receiveShadow = true; m.userData.ball = H.ball; H.hair.parent.add(m); } if (m) m.visible = on; });
  const D = DYES[o.d], c = H.look, k = o.k ?? .7; U.uBow.value = o.d === 'rainbow' ? k : o.d === 'zebra' ? -k : 0; /* below 0: stripes */ if (U.uGlow) U.uGlow.value = o.d === 'glow' ? k : 0; H.hairColour(c, 1); if (D?.[1]) { const [, r, t] = D; if (!o.e) { U.uRoot.value.lerp(_c.setRGB(...r), k); U.uOdd.value.lerp(_o.set(r[0] * .6, r[1] * .6, r[2] * .6, .16), k); } U.uTip.value.lerp(_c.setRGB(...t), k); }
  tailFlowers(H);
}
/** four blooms down the plait of the tail, when there are flowers in the mane as well */
export function tailFlowers(H, bloom) {
  if (bloom) H.bloomG = bloom; const on = H.mf && H.hr?.t === 1 && H.bloomG; if (!on) { H.tailF?.removeFromParent(); H.tailF = null; return; } if (H.tailF) return; const G = H.tailF = new THREE.Group(), col = ['#fff3d0', '#ff8fa8', '#ffb25a', '#ffd7e2']; col.forEach((k, i) => { const m = new THREE.Mesh(H.bloomG, new THREE.MeshStandardMaterial({ color: k, side: THREE.DoubleSide, roughness: .85 })); m.castShadow = true; m.scale.setScalar(.44 - i * .03); m.userData.s = 1.2 + i * 1.45; G.add(m); }); H.hair.add(G);
}
const a = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), back = new THREE.Vector3(0, .25, -1).normalize();
/** they go where the tail goes */
export function hangFlowers(H, inv) { for (const m of H.tailF.children) { const s = m.userData.s, i = Math.floor(s), P = H.strings.p; a.copy(P[i]).lerp(P[i + 1], s - i).applyMatrix4(inv); m.position.copy(a).addScaledVector(back, .034); m.quaternion.setFromUnitVectors(Y, back); } }
