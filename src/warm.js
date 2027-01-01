// Behind the loading bar the graphics card gets everything it will need: shaders, pictures, shapes, shadows. Whatever is still missing once the game runs shows as a
// hitch, because a phone needs 20 to 100 ms for one new shader. Shaders are built for the very target they are drawn into (three makes a second set for any other one).
import * as THREE from 'three';
import { cloth, wool } from './matter.js';
import { tentCloth, tentDepth, tentShape } from './tent.js';
import { hearth } from './props.js';
import { flame, embers } from './lights.js';
import { saddle, saddleBags, skins } from './tack.js';
import { barding } from './barding.js';
import { rugs, flyMask, saddleLamp } from './rugs.js';
import { noiseTex } from './shade.js';
import { sample } from './trim.js';
import { sample as cape } from './cape.js';
import { sample as skirt } from './skirt.js';
import { campWood, thatchMat, underLeaves, firewood } from './landcamp.js';
import { cartMats } from './cartshape.js';
const rest = (ms = 0) => new Promise(r => setTimeout(r, ms)), LAYER = 30;
/** Plain casters share one depth material per way of being placed (alone, by the hundred, on bones). With three's single one the shadow pass switches it back and forth
 * between those ways, and every switch looks the program up again by a long text */
const DEPTH = {}, plain = o => { const k = [o.isInstancedMesh, !!o.instanceColor, o.isSkinnedMesh, !!o.geometry.morphAttributes.position].map(Number).join(''); if (DEPTH[k]) return DEPTH[k]; const m = DEPTH[k] = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); Object.defineProperty(m, 'map', { get: () => null, set() { } }); return m; }; // a picture on something solid says nothing about its shadow
export function casters(root) { root.traverse(o => { const m = o.material; if (o.isMesh && !o.customDepthMaterial && !o.userData.asIs && m && !Array.isArray(m) && !m.alphaTest && !m.displacementMap) o.customDepthMaterial = plain(o); }); }

/** Three keeps one ready-made set of vertex links per shape and shader. Groves of the same bush share the shape but not the places, so that set was laid out again for every single one of them,
 * every frame. A shape of its own over the same data (nothing is copied) keeps each set as it is: 5495 calls to the graphics card per frame at the oasis became 2465. On the test machine that
 * saved no measurable time; whether it does on a phone is still to be seen */
export function twins(root) { const met = new Set(); root.traverse(o => { if (!o.isInstancedMesh) return; const g = o.geometry; if (!met.has(g)) { met.add(g); return; } const t = o.geometry = new THREE.BufferGeometry(); t.attributes = g.attributes; t.index = g.index; t.groups = g.groups; t.morphAttributes = g.morphAttributes; t.drawRange = { ...g.drawRange }; t.boundingBox = g.boundingBox; t.boundingSphere = g.boundingSphere; t.userData = g.userData; }); }

/** samples of what is only made later: saddle and bridle for the first tame horse, fire, bed, tent. H: any horse */
export function kit(H) {
  const G = new THREE.Group(), S = THREE.MeshStandardMaterial, ball = new THREE.SphereGeometry(.1, 4, 3), n = ball.attributes.position.count; ball.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); const put = (m, inst) => { const o = inst ? new THREE.InstancedMesh(ball, m, 1) : new THREE.Mesh(ball, m); o.castShadow = o.receiveShadow = true; o.userData.asIs = 1; G.add(o); return o; };
  for (const m of cartMats()) put(m);
  for (const m of [cloth('#fff'), wool(), new S({ vertexColors: true }), new S({ vertexColors: true, side: 2 }), new S({ vertexColors: true, transparent: true, alphaMap: noiseTex() }), new S({ side: 2 }), new S({ map: noiseTex() })]) put(m); put(new S({ vertexColors: true }), 1);
  tentShape(); hearth(); firewood(); /* sculpted now, not when she puts them up */
  { const r = new THREE.PlaneGeometry(.1, .1); r.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(16).fill(1), 4)); const o = new THREE.Mesh(r, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: 2, forceSinglePass: true, depthWrite: false, fog: false })); o.userData.asIs = 1; G.add(o); } /* the ring that shows where a bed would go */
  put(campWood()); put(thatchMat()); put(underLeaves()); put(tentCloth()).customDepthMaterial = tentDepth(); /* what she builds with */
  for (const o of [sample(), cape(), skirt()]) { o.userData.asIs = 1; G.add(o); } /* her hats, capes and skirts */ G.add(flame(.3, .5, 1), embers(.4)); if (H) { const b = barding(H.coat, H.lods[0][1], H.uWet, H.uBelly); const r = rugs(H.coat, H.lods[0][1], H.uWet, { value: new THREE.Vector4(1, 1, 2, 1) }, H.uBelly), f = flyMask(H.coat, H.lods[0][1], H.uWet); b.visible = r.visible = f.visible = true; G.add(b, r, f, saddleLamp(), saddleBags()); } if (H) G.add(saddle().group, skins(H.coat, H.lods[0][1], H.uCa, H.uCb, H.uWet, { value: new THREE.Vector4(1, 1, 2, 1) })); return G;
}
/** scene as it stands, plus `more`: things that will join it later. say(step, 0..1) moves the bar */
export async function warm(r, scene, cam, post, more, say) {
  const T = globalThis.__warm = [], tick = n => T.push([n, Math.round(performance.now())]); tick('start');
  /* what one can see through from both sides three draws twice, and puts its shader together anew each time, in every picture. Once is enough for leaves of light, rain and glass */ for (const g of [scene, ...more]) g.traverse(o => { for (const m of [].concat(o.material || [])) if (m.transparent && m.side === THREE.DoubleSide) m.forceSinglePass = true; });
  for (const o of more) scene.add(o); casters(scene); twins(scene); scene.updateMatrixWorld(true);
  const all = [], off = [], cull = [], few = [], ponds = [], lights = []; scene.traverse(o => { if (!o.visible) off.push(o); if (o.isLight) lights.push(o); if (o.userData.paint) ponds.push(o); if (o.material && o.geometry) all.push(o); });
  // ---- shaders: one of each kind is asked for; the phone works on several side by side while the bar moves
  const seen = new Set(), kinds = all.filter(o => { const ms = Array.isArray(o.material) ? o.material : [o.material], g = o.geometry.attributes, k = ms.map(m => m.uuid) + [o.isInstancedMesh, !!o.instanceColor, o.isSkinnedMesh, o.receiveShadow, g.color?.itemSize, !!g.tangent, !!o.geometry.morphAttributes.position]; return !seen.has(k) && seen.add(k); }), into = post.on ? post.main : null;
  let left = []; const ready = () => { left = left.filter(p => !p.isReady()); };
  for (let i = 0; i < kinds.length; i += 8) { const part = kinds.slice(i, i + 8); r.setRenderTarget(into); const ms = r.compile({ traverse: f => part.forEach(f), traverseVisible() { } }, cam, scene); r.setRenderTarget(null); for (const m of ms) { const p = r.properties.get(m).currentProgram; if (p && !left.includes(p)) left.push(p); } await rest(); ready(); say('colours', (i + 8) / kinds.length); }
  for (const t = performance.now(), n = left.length; left.length && performance.now() - t < 9000;) { await rest(16); ready(); say('paint', 1 - left.length / n); }
  tick('shaders');
  // ---- everything is drawn once, a handful at a time, into a target of the same make but only a few dots wide; shadows too. One triangle of each will do: what takes time is handing things over
  const rt = post.on ? new THREE.WebGLRenderTarget(32, 32, { type: post.main.texture.type, samples: post.main.samples, ...post.slim }) : null, eye = cam.clone(), auto = r.shadowMap.autoUpdate; eye.position.set(0, 900, 0); eye.layers.set(LAYER); eye.updateMatrixWorld();
  try {
  for (const o of off) o.visible = true; for (const o of lights) o.layers.enable(LAYER); r.shadowMap.autoUpdate = true; scene.matrixWorldAutoUpdate = false;
  for (let i = 0; i < all.length; i += 60) { const part = all.slice(i, i + 60); for (const o of part) { const g = o.geometry, d = g.drawRange; o.layers.enable(LAYER); if (o.frustumCulled) { cull.push(o); o.frustumCulled = false; } if (o.isSkinnedMesh && o.customDepthMaterial && !o.castShadow) /* horses pass their shadow on to a simpler shape when they are near */ { few.push([o, 'castShadow', false]); o.castShadow = true; } if (o.isInstancedMesh && o.instanceMatrix.count) { few.push([o, 'count', o.count]); o.count = 1; } if (g.instanceCount > 1) { few.push([g, 'instanceCount', g.instanceCount]); g.instanceCount = 1; } if (d.count > 3) { few.push([d, 'count', d.count]); d.count = 3; } } r.setRenderTarget(rt); r.render(scene, eye); r.setRenderTarget(null); for (const o of part) o.layers.disable(LAYER); await rest(); say('light', (i + part.length) / Math.max(1, all.length)); }
  } finally { // whatever happens, the scene goes back to how it was
  for (const o of cull) o.frustumCulled = true; for (const [o, k, v] of few.reverse()) o[k] = v; for (const o of off) o.visible = false; for (const o of lights) o.layers.disable(LAYER); r.shadowMap.autoUpdate = auto; scene.matrixWorldAutoUpdate = true; rt?.dispose(); for (const o of more) scene.remove(o); r.setRenderTarget(null);
  }
  tick('drawn');
  // ---- what stands around the ponds, for their mirrors (update after each face so the bar keeps moving)
  const faces = Math.max(1, ponds.length * 5); let done = 0;
  for (const o of ponds) for (let i = 0; i < 5; i++) { o.userData.paint(r, scene, cam); done++; say('ponds', done / faces); await rest(); } tick('ponds'); say('eyes', 0); await rest(); post.render(scene, cam); await rest(); tick('frame');
}
