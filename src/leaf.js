// Leaf textures that keep their shape in the distance, and soft leaf edges.
import * as THREE from 'three';

const canvasOf = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };
/**
 * Draws a cut-out once and builds its smaller copies by hand. Ordinary mipmaps blur the holes shut (ferns turn into
 * green squares) or away (palms go bald); here every level is scaled so the same share of it stays leaf.
 */
export function leafTex(W, H, draw, cut = .4) {
  const src = canvasOf(W, H, draw).getContext('2d').getImageData(0, 0, W, H).data; let r = 0, g = 0, b = 0, n = 0, on = 0;
  for (let i = 0; i < src.length; i += 4) { const a = src[i + 3]; if (a > 128) { r += src[i]; g += src[i + 1]; b += src[i + 2]; n++; } if (a / 255 > cut) on++; }
  r /= n; g /= n; b /= n; const want = on / (W * H); let cur = new Float32Array(W * H * 4), w = W, h = H;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, o = ((H - 1 - y) * W + x) * 4, a = src[i + 3] / 255, k = Math.min(1, a * 1.5); cur[o] = src[i] * k + r * (1 - k); cur[o + 1] = src[i + 1] * k + g * (1 - k); cur[o + 2] = src[i + 2] * k + b * (1 - k); cur[o + 3] = a; }
  const levels = [], pack = (d, w, h, s) => { const u = new Uint8Array(w * h * 4); for (let i = 0; i < u.length; i += 4) { u[i] = d[i]; u[i + 1] = d[i + 1]; u[i + 2] = d[i + 2]; u[i + 3] = Math.min(255, d[i + 3] * s * 255); } return { data: u, width: w, height: h }; }; levels.push(pack(cur, w, h, 1));
  while (w > 1 || h > 1) {
    const w2 = Math.max(1, w >> 1), h2 = Math.max(1, h >> 1), d = new Float32Array(w2 * h2 * 4), sx = w > 1 ? 1 : 0, sy = h > 1 ? 1 : 0;
    for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { const o = (y * w2 + x) * 4; let A = 0, R = 0, G = 0, B = 0; for (const [i, j] of [[0, 0], [sx, 0], [0, sy], [sx, sy]]) { const q = (((y << sy) + j) * w + (x << sx) + i) * 4, a = cur[q + 3] + .02; A += a; R += cur[q] * a; G += cur[q + 1] * a; B += cur[q + 2] * a; } d[o] = R / A; d[o + 1] = G / A; d[o + 2] = B / A; d[o + 3] = Math.max(0, A / 4 - .02); }
    cur = d; w = w2; h = h2; let lo = .2, hi = 8; if (w * h > 16) for (let it = 0; it < 12; it++) { const m = (lo + hi) / 2; let c = 0; for (let i = 3; i < d.length; i += 4) if (d[i] * m > cut) c++; c / (w * h) > want ? hi = m : lo = m; } levels.push(pack(d, w, h, w * h > 16 ? (lo + hi) / 2 : 1));
  }
  const t = new THREE.DataTexture(levels[0].data, W, H); t.mipmaps = levels; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** leaf edges use the screen's own smoothing instead of a hard cut */
export function soft(mat) {
  const base = mat.onBeforeCompile, key = mat.customProgramCacheKey(); mat.alphaToCoverage = true;
  mat.onBeforeCompile = (s, r) => { base.call(mat, s, r); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'if(vMapUv.x>-.5){\n#include <map_fragment>\n}').replace('#include <alphatest_fragment>', 'float nd=length(vViewPosition);if(nd<1.8&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(.55,1.8,nd))discard;diffuseColor.a=clamp((diffuseColor.a-alphaTest)/max(fwidth(diffuseColor.a),1e-4)+.5,0.,1.);if(diffuseColor.a<.02)discard;float leafA=diffuseColor.a;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=leafA;'); };
  mat.customProgramCacheKey = () => key + 'soft'; return mat;
}
/** depth pass for the shadows of anything cut out of a leaf texture */
export const leafDepth = (map, cut = .4) => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: cut });

/** a green leaf that has dried: the drawing stays, the green goes. What is left of it takes its colour from the shape */
export function dried(mat, k = .92) {
  const base = mat.onBeforeCompile, key = mat.customProgramCacheKey(); mat.onBeforeCompile = (s, r) => { base.call(mat, s, r); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `if(vMapUv.x>-.5){float l=sqrt(max(dot(diffuseColor.rgb,vec3(.30,.62,.08)),0.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.77,.52)*l*(.30+.75*l),${k.toFixed(2)});}\n#include <color_fragment>`); }; mat.customProgramCacheKey = () => key + 'dried' + k; return mat;
}
