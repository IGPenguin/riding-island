// What tells a stallion from a mare at a glance, and a billy goat, bull, dog or tomcat from the others. One small shape for all, sized and placed per kind.
import * as THREE from 'three';
const { min, max, hypot, abs } = Math, smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; }, egg = (x, y, z, a, b, c) => (hypot(x / a, y / b, z / c) - 1) * min(a, b, c);
/* at: where it hangs from the body as it was modelled, in metres. w, h, d: size. neck: how far down it starts. skin: its colour */
const KIND = {
  horse: { at: [0, .985, -.575], w: .056, h: .066, d: .074, neck: .045, skin: '#2b2523', rough: .52 },
  goat: { at: [0, .466, -.268], w: .028, h: .046, d: .031, neck: .046, skin: '#6e5346', rough: .8 },
  ox: { at: [0, .420, -.262], w: .036, h: .058, d: .040, neck: .050, skin: '#7a5a4a', rough: .75 },
  dog: { at: [0, .372, -.300], w: .0175, h: .021, d: .023, neck: .020, skin: '#3b302c', rough: .7 },
  cat: { at: [0, .408, -.345], w: .0110, h: .0115, d: .0115, neck: .004, skin: '#6b5748', rough: .9 },
}, made = {};
function shape(k) {
  if (made[k]) return made[k]; const { w, h, d, neck, skin, rough } = KIND[k], g = new THREE.SphereGeometry(1, 22, 16), p = g.attributes.position, o = w * .80, cy = -neck - h * .45;
  const f = (x, y, z) => smin(smin(egg(x - o, y + neck + h, z, w, h, d), egg(x + o, y + neck + h * 1.08, z, w, h, d), w * .55), egg(x, y + neck * .3, z, w * 1.15, neck + h * .55, d * .8), w * 1.1);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let a = 0, b = (w + h + d) * 2; for (let n = 0; n < 22; n++) { const m = (a + b) / 2; f(x * m, cy + y * m, z * m) < 0 ? a = m : b = m; } p.setXYZ(i, x * a, cy + y * a, z * a); }
  g.computeVertexNormals(); g.computeBoundingSphere(); return made[k] = [g, new THREE.MeshStandardMaterial({ color: skin, roughness: rough, envMapIntensity: .6 })];
}
const M = new THREE.Matrix4();
/** on the bone that carries the hindquarters. inv: from the modelled body to that bone, if it does not lie at 0 */
export function male(A, kind, bone, grown, inv) {
  A.male?.removeFromParent(); A.male = null; if (A.sex !== 'm' || !grown) return; const m = A.male = new THREE.Mesh(...shape(kind)); m.name = 'male'; m.receiveShadow = true; M.makeTranslation(...KIND[kind].at); if (inv) M.premultiply(inv); M.decompose(m.position, m.quaternion, m.scale); bone.add(m);
}
