// Behind the loading bar the graphics card gets everything it will need: shaders, pictures, shapes, shadows. Whatever is still missing once the game runs shows as a
// hitch, because a phone needs 20 to 100 ms for one new shader. Shaders are built for the very target they are drawn into (three makes a second set for any other one).
import * as THREE from 'three';
const rest = (ms = 0) => new Promise(r => setTimeout(r, ms)), LAYER = 30;
/** Plain casters share one depth material per way of being placed (alone, by the hundred, on bones). With three's single one the shadow pass switches it back and forth
 * between those ways, and every switch looks the program up again by a long text */
const DEPTH = {}, plain = o => { const k = [o.isInstancedMesh, !!o.instanceColor, o.isSkinnedMesh, !!o.geometry.morphAttributes.position].map(Number).join(''); if (DEPTH[k]) return DEPTH[k]; const m = DEPTH[k] = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); Object.defineProperty(m, 'map', { get: () => null, set() { } }); return m; }; // a picture on something solid says nothing about its shadow
export function casters(root) { root.traverse(o => { const m = o.material; if (o.isMesh && o.castShadow && !o.customDepthMaterial && m && !Array.isArray(m) && !m.alphaTest && !m.displacementMap) o.customDepthMaterial = plain(o); }); }

/** scene as it stands, plus `more`: things that will join it later. say(0..1) moves the bar */
export async function warm(r, scene, cam, post, more, say) {
  const T = globalThis.__warm = [], tick = n => T.push([n, Math.round(performance.now())]); tick('start');
  for (const o of more) scene.add(o); casters(scene); scene.updateMatrixWorld(true);
  const all = [], off = [], cull = [], few = [], ponds = [], lights = []; scene.traverse(o => { if (!o.visible) off.push(o); if (o.isLight) lights.push(o); if (o.userData.paint) ponds.push(o); if (o.material && o.geometry) all.push(o); });
  // ---- shaders: one of each kind is asked for; the phone works on several side by side while the bar moves
  const seen = new Set(), kinds = all.filter(o => { const ms = Array.isArray(o.material) ? o.material : [o.material], g = o.geometry.attributes, k = ms.map(m => m.uuid) + [o.isInstancedMesh, !!o.instanceColor, o.isSkinnedMesh, o.receiveShadow, g.color?.itemSize, !!g.tangent, !!o.geometry.morphAttributes.position]; return !seen.has(k) && seen.add(k); }), into = post.on ? post.main : null;
  let left = []; const ready = () => { left = left.filter(p => !p.isReady()); };
  for (let i = 0; i < kinds.length; i += 8) { const part = kinds.slice(i, i + 8); r.setRenderTarget(into); const ms = r.compile({ traverse: f => part.forEach(f), traverseVisible() { } }, cam, scene); r.setRenderTarget(null); for (const m of ms) { const p = r.properties.get(m).currentProgram; if (p && !left.includes(p)) left.push(p); } await rest(); ready(); say((i / kinds.length) * .35); }
  for (const t = performance.now(), n = left.length; left.length && performance.now() - t < 9000;) { await rest(16); ready(); say(.35 + .15 * (1 - left.length / n)); }
  tick('shaders');
  // ---- everything is drawn once, a handful at a time, into a target of the same make but only a few dots wide; shadows too. One triangle of each will do: what takes time is handing things over
  const rt = post.on ? new THREE.WebGLRenderTarget(32, 32, { type: post.main.texture.type, samples: post.main.samples }) : null, eye = cam.clone(), auto = r.shadowMap.autoUpdate; eye.position.set(0, 900, 0); eye.layers.set(LAYER); eye.updateMatrixWorld();
  for (const o of off) o.visible = true; for (const o of lights) o.layers.enable(LAYER); r.shadowMap.autoUpdate = true; scene.matrixWorldAutoUpdate = false;
  for (let i = 0; i < all.length; i += 60) { const part = all.slice(i, i + 60); for (const o of part) { const g = o.geometry, d = g.drawRange; o.layers.enable(LAYER); if (o.frustumCulled) { cull.push(o); o.frustumCulled = false; } if (o.isInstancedMesh && o.instanceMatrix.count) { few.push([o, 'count', o.count]); o.count = 1; } if (g.instanceCount > 1) { few.push([g, 'instanceCount', g.instanceCount]); g.instanceCount = 1; } if (d.count > 3) { few.push([d, 'count', d.count]); d.count = 3; } } r.setRenderTarget(rt); r.render(scene, eye); r.setRenderTarget(null); for (const o of part) o.layers.disable(LAYER); await rest(); say(.5 + .4 * i / all.length); }
  for (const o of cull) o.frustumCulled = true; for (const [o, k, v] of few.reverse()) o[k] = v; for (const o of off) o.visible = false; for (const o of lights) o.layers.disable(LAYER); r.shadowMap.autoUpdate = auto; scene.matrixWorldAutoUpdate = true; rt?.dispose(); for (const o of more) scene.remove(o);
  tick('drawn');
  // ---- what stands around the ponds, for their mirrors
  for (const o of ponds) for (let i = 0; i < 5; i++) { o.userData.paint(r, scene, cam); await rest(); } tick('ponds'); say(.97); post.render(scene, cam); await rest(); tick('frame');
}
