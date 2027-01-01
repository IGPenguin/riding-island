// Memory. Once the graphics card has a shape, the copy in the page's own memory is only in the way: a hundred megabytes, and a phone throws a page away for less.
import * as THREE from 'three';
const LEAST = 16384; let gl = null, last = null;
/** before anything is sent: remembers which buffer on the card belongs to which list */
export function watch(renderer) {
  gl = renderer.getContext(); const make = gl.createBuffer; gl.createBuffer = function () { return last = make.call(gl); };
  for (const C of [THREE.BufferAttribute, THREE.InterleavedBuffer]) C.prototype.onUploadCallback = function () { this.held = last; };
}
/** for tests: how many were let go, how many came back, and how many bytes each */
export const SPARED = { n: 0, bytes: 0, back: 0, backBytes: 0 };
/** Lets go of one list. Whoever asks for it again gets it: the very same one while anybody still holds it, or else read back from the card */
function letGo(a) {
  const was = a.array, Kind = was.constructor, n = was.length, ref = new WeakRef(was), buf = a.held, put = v => Object.defineProperty(a, 'array', { value: v, writable: true, configurable: true, enumerable: true }); SPARED.n++; SPARED.bytes += was.byteLength;
  Object.defineProperty(a, 'array', { configurable: true, enumerable: true, set: put, get() { let v = ref.deref(); if (!v) { v = new Kind(n); const had = gl.getParameter(gl.COPY_READ_BUFFER_BINDING); gl.bindBuffer(gl.COPY_READ_BUFFER, buf); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, v); gl.bindBuffer(gl.COPY_READ_BUFFER, had); SPARED.back++; SPARED.backBytes += v.byteLength; } put(v); return v; } });
}
/** after the loading screen. Lists that change (places of plants, skins in motion) stay */
export function spare(root) {
  if (!gl || typeof WeakRef === 'undefined') return; const met = new Set();
  root.traverse(o => { const g = o.geometry; if (!g) return; for (const q of [...Object.values(g.attributes), g.index]) { const a = q?.data || q; if (!a?.held || met.has(a) || a.isInstancedBufferAttribute || a.isInstancedInterleavedBuffer || a.usage !== THREE.StaticDrawUsage || a.version > 1 || !(a.array.byteLength >= LEAST)) continue; met.add(a); letGo(a); } });
}
/** a picture drawn once: the canvas goes as soon as the card has it. Not for one that is drawn on again, or cloned */
export const spent = t => { t.onUpdate = () => { const c = t.image; t.onUpdate = null; if (c?.getContext) c.width = c.height = 1; }; return t; };
/** light textures: the large pictures of a model with half as many dots each way, before the card gets them */
export async function halve(root) {
  const L = new Set(); root.traverse(o => { for (const m of [].concat(o.material || [])) for (const v of Object.values(m)) if (v?.isTexture && v.image?.width >= 1024 && v.image.close) L.add(v.source); });
  for (const s of L) try { const b = s.data; s.data = await createImageBitmap(b, { resizeWidth: b.width >> 1, resizeHeight: b.height >> 1, resizeQuality: 'high' }); b.close(); } catch { /* then it stays as it is */ }
}
/** Before the card gets them: which way a surface looks needs four bytes a point, not twelve. Only large shapes that never change; skins and the ground, which others read point by point, keep theirs */
export function slimmer(roots) {
  const made = new Map(), skip = new Set(['ground', 'ocean', 'ponds']);
  const walk = o => { if (skip.has(o.name)) return; const g = o.geometry, n = g?.attributes.normal; if (n && !o.isSkinnedMesh && !g.morphAttributes.normal && !g.attributes.tangent && n.isBufferAttribute && n.array instanceof Float32Array && n.itemSize === 3 && n.count >= 1500 && n.usage === THREE.StaticDrawUsage && !n.held && n.version === 0) {
      let q = made.get(n); if (!q) { const a = n.array, b = new Int8Array(n.count * 4); for (let i = 0, k = 0; k < b.length; i += 3, k += 4) { const s = 127 / (Math.hypot(a[i], a[i + 1], a[i + 2]) || 1); b[k] = Math.round(a[i] * s); b[k + 1] = Math.round(a[i + 1] * s); b[k + 2] = Math.round(a[i + 2] * s); } made.set(n, q = new THREE.BufferAttribute(b, 4, true)); } g.attributes.normal = q; }
    for (const c of o.children) walk(c); };
  roots.forEach(walk); return made.size;
}
