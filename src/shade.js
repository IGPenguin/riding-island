// One small picture of the whole island from above. Red: how much is overhead (tree crowns, rocks). Green: worn paths.
// The ground and the grass read it, so far trees stand in their own shade and trails show without extra geometry.
import * as THREE from 'three';
import { wide, noise, PLACES, share, onIslet, isletOffshore, isleKind, ISLE_WAY } from './island.js';
/** metres from edge to edge of every picture of the island, and where its middle lies: the cape has to fit */
export const SPAN = 1346, MIDX = -78, N = 1536, onMap = p => `((${p}-vec2(${MIDX}.,0.))/${SPAN}.+.5)`;
const cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d', { willReadFrequently: true }), px = v => ((v - MIDX) / SPAN + .5) * N, pz = v => (v / SPAN + .5) * N, K = N / SPAN;
export const shadeMap = new THREE.CanvasTexture(cv); shadeMap.flipY = false; shadeMap.anisotropy = 2;
export const uShade = { value: shadeMap }, uMid = { value: new THREE.Vector2(9999, 0) };
/** round what she has built nothing grows and nothing lies about: x, z, radius */
/** where somebody small stands in the tall grass: x, z, how wide it parts */
/** round pens: x, z, how far the sand goes, how far out the trodden track lies */
export const uRing = { value: Array.from({ length: 2 }, () => new THREE.Vector4(9999, 0, 1, 1)) };
/** something long that is dragged through the grass: itself, and three stretches of the way it came (from x, z to x, z) */
export const uDrag = { value: Array.from({ length: 4 }, () => new THREE.Vector4(9999, 0, 9999, 0)) };
export const uPaws = { value: Array.from({ length: 4 }, () => new THREE.Vector3(9999, 0, .01)) };
export const uClear = { value: Array.from({ length: 8 }, () => new THREE.Vector3(9999, 0, .01)) };
const P = Object.fromEntries(PLACES.map(p => [p.id, p]));
/** where hooves have worn the grass away: rough lines between the places */
export const TRAILS = [
  [[262, 96], [236, 92], [200, 84], [168, 56], [144, 28]], [[112, 38], [104, 70], [86, 100], [72, 136], [62, 168]],
  [[88, 34], [66, 72], [22, 98], [-30, 98], [-70, 78], [-94, 50], [-118, 72], [-150, 112]], [[-94, 50], [-94, 12], [-100, -40], [-88, -70], [-104, -90], [-118, -76], [-134, -84], [-138, -104]],
  [[106, -31], [84, -66], [50, -104], [18, -140], [12, -168]], [[12, -168], [48, -186], [92, -166], [124, -140], [142, -122]],
  [[214, -96], [232, -62], [226, -20], [240, 24], [236, 62], [252, 92]], [[62, 168], [104, 176], [146, 158], [190, 152], [234, 122]],
  [], // to the mouth of the cave, see below
  [[-150, 112], [-204, 92], [-250, 66], [-300, 54], [-340, 44], [-366, 36]], // out along the cape, to the temple
].map(T => T.map(([x, z]) => wide(x, z)));
TRAILS[8] = [[405, 168], [386, 173], [364, 175], [345, 172], [329, 168]]; // from the wreck up to the cave, as the island is now
/** switchbacks up the sunny side of the volcano, between two gullies: direction, metres from the middle */
TRAILS.push([[.62, 194], [.95, 168], [.25, 138], [1.15, 112], [.30, 88], [1.25, 66], [.30, 46], [1.60, 33.5], [.26, 24.5], [.70, 15.8]].map(([a, r]) => [Math.cos(a) * r, Math.sin(a) * r]));
/** on the islet: from the landing beach to the spring, on to the lagoon, across to the windy side, and up to the shrine and the top */
export const ISLE_TRAILS = [[[-88, 8], [-70, 10], [-52, 4], [-36, 6], [-24, 11], [-9, 9]].map(q => onIslet(...q)), [[-30, -2], [-28, -20], [-18, -34], [-8, -50]].map(q => onIslet(...q)), [[-9, 9], [8, 4], [24, -4], [46, -2], [70, 2]].map(q => onIslet(...q)), ISLE_WAY.map(q => onIslet(q[0], q[1]))];
const discs = []; let data = null;
function trails() {
  c.globalCompositeOperation = 'screen'; c.lineCap = c.lineJoin = 'round';
  for (const T of [...TRAILS, ...ISLE_TRAILS]) { const wob = ISLE_TRAILS.includes(T) ? 1.4 : 7, L = new THREE.CatmullRomCurve3(T.map(q => new THREE.Vector3(q[0], 0, q[1]))), n = Math.ceil(L.getLength() / 2.5); for (const [w, a] of [[5.2, .20], [3.4, .34], [2.0, .55]]) { c.strokeStyle = `rgba(0,255,0,${a})`; c.lineWidth = w * K; c.beginPath(); for (let i = 0; i <= n; i++) { const q = L.getPointAt(i / n), x = q.x + (noise(q.x * .09, q.z * .09) - .5) * wob, z = q.z + (noise(q.x * .09 + 40, q.z * .09) - .5) * wob; c.lineTo(px(x), pz(z)); } c.stroke(); } }
}
function disc(d) { const g = c.createRadialGradient(px(d.x), pz(d.z), 0, px(d.x), pz(d.z), d.r * K); g.addColorStop(0, `rgba(255,0,0,${d.k})`); g.addColorStop(.55, `rgba(255,0,0,${d.k * .72})`); g.addColorStop(1, 'rgba(255,0,0,0)'); c.fillStyle = g; const q = d.r * K; c.fillRect(px(d.x) - q, pz(d.z) - q, q * 2, q * 2); }
c.fillStyle = '#000'; c.fillRect(0, 0, N, N); trails(); data = c.getImageData(0, 0, N, N).data;
/** 0..1: how trodden the ground is here */
export const pathAt = (x, z) => { const X = Math.round(px(x)), Z = Math.round(pz(z)); return X < 0 || Z < 0 || X >= N || Z >= N ? 0 : data[(Z * N + X) * 4 + 1] / 255; };
/** places kept free of plants (landmarks), and floors where no grass grows */
/** the lines of the timed rides: no trunk and no rock may stand there, flowers may */
const LINE = new Map(), lk = (i, j) => i * 4096 + j; export const keepOpen = (x, z) => { const k = lk(Math.floor(x / 8), Math.floor(z / 8)); LINE.has(k) ? LINE.get(k).push([x, z]) : LINE.set(k, [[x, z]]); }, racing = (x, z, r = 0) => { const i = Math.floor(x / 8), j = Math.floor(z / 8), d = (3.4 + r) ** 2; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const p of LINE.get(lk(i + a, j + b)) || []) if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < d) return true; return false; };
const kept = [], bare = []; export const reserve = (x, z, r) => { kept.push([x, z, r]); }, floor = (x, z, r) => { bare.push([x, z, r]); }, reserved = (x, z, r = 0) => kept.some(k => (k[0] - x) ** 2 + (k[1] - z) ** 2 < (k[2] + r) ** 2), isBare = (x, z) => bare.some(k => (k[0] - x) ** 2 + (k[1] - z) ** 2 < k[2] * k[2]);
export const addShade = (x, z, r, k = .6, id) => { const d = { x, z, r, k, id }; discs.push(d); if (live) patch(d); else { disc(d); shadeMap.needsUpdate = true; } return d; };
/** once the game runs, only the few dots that changed are painted and sent to the graphics card: the whole picture (nine megabytes) would stop the game for a moment */
let live = null; const bit = document.createElement('canvas'), bc = bit.getContext('2d'); export const shadeLive = r => { live = r; };
function patch(d) {
  const m = d.r + 1, x0 = Math.max(0, Math.floor(px(d.x - m))), z0 = Math.max(0, Math.floor(pz(d.z - m))), w = Math.min(N, Math.ceil(px(d.x + m))) - x0, h = Math.min(N, Math.ceil(pz(d.z + m))) - z0; if (w < 1 || h < 1) return;
  c.save(); c.beginPath(); c.rect(x0, z0, w, h); c.clip(); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(x0, z0, w, h); trails(); for (const q of discs) if (Math.abs(q.x - d.x) < q.r + m && Math.abs(q.z - d.z) < q.r + m) disc(q); c.restore();
  bit.width = w; bit.height = h; bc.drawImage(cv, x0, z0, w, h, 0, 0, w, h); const t = new THREE.CanvasTexture(bit); t.flipY = false; live.copyTextureToTexture(new THREE.Vector2(x0, z0), t, shadeMap); t.dispose();
}
/** something came down: paint again without it */
export function dropShade(d) { const i = discs.indexOf(d); if (i < 0) return; discs.splice(i, 1); if (live) return patch(d); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, N, N); trails(); discs.forEach(disc); shadeMap.needsUpdate = true; }
export function putShade(d) { if (d && !discs.includes(d)) { discs.push(d); if (live) return patch(d); disc(d); shadeMap.needsUpdate = true; } }
/** crisp grass thatch (red), sand grain (green) and fallen leaves (blue) for the ground underfoot; repeats every couple of metres */
export function groundTile() {
  const S = 512, L = f => { const q = document.createElement('canvas'); q.width = q.height = S; const x = q.getContext('2d', { willReadFrequently: true }); f(x); return x.getImageData(0, 0, S, S).data; }, R = Math.random, wrap = (x, y, r, f) => { for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) if (x + a > -r && x + a < S + r && y + b > -r && y + b < S + r) f(x + a, y + b); };
  const thatch = L(x => { x.fillStyle = '#5c5c5c'; x.fillRect(0, 0, S, S); x.lineCap = 'round'; for (let i = 0; i < 5200; i++) { const a = R() * 6.283, l = 7 + R() * 20, v = 50 + (i / 5200) * 120 + R() * 70 | 0, X = R() * S, Y = R() * S, b = (R() - .5) * 8; x.strokeStyle = `rgba(${v},${v},${v},.8)`; x.lineWidth = .8 + R() * 1.7; wrap(X, Y, 30, (p, q) => { x.beginPath(); x.moveTo(p, q); x.quadraticCurveTo(p + Math.cos(a) * l * .5 - Math.sin(a) * b, q + Math.sin(a) * l * .5 + Math.cos(a) * b, p + Math.cos(a) * l, q + Math.sin(a) * l); x.stroke(); }); } });
  const sand = L(x => { x.fillStyle = '#808080'; x.fillRect(0, 0, S, S); for (let i = 0; i < 26000; i++) { const v = R() < .5 ? 30 : 225; x.fillStyle = `rgba(${v},${v},${v},${.08 + R() * .22})`; const r = .6 + R() * R() * 2.2; x.fillRect(R() * S, R() * S, r, r); } for (let i = 0; i < 70; i++) { const X = R() * S, Y = R() * S, r = 1 + R() * 2.4, v = R() < .6 ? 235 : 40; wrap(X, Y, 8, (p, q) => { x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(p + 1, q + 1.3, r * 1.2, r, 1, 0, 7); x.fill(); x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.ellipse(p, q, r * 1.2, r, X, 0, 7); x.fill(); }); } });
  const leaves = L(x => { x.fillStyle = '#000'; x.fillRect(0, 0, S, S); for (let i = 0; i < 120; i++) { const X = R() * S, Y = R() * S, a = R() * 6.283, l = 9 + R() * 15, v = 110 + R() * 145 | 0; wrap(X, Y, 28, (p, q) => { x.save(); x.translate(p, q); x.rotate(a); x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.moveTo(-l, 0); x.quadraticCurveTo(0, -l * .42, l, 0); x.quadraticCurveTo(0, l * .42, -l, 0); x.fill(); x.restore(); }); } });
  const o = new Uint8Array(S * S * 4); for (let i = 0; i < o.length; i += 4) { o[i] = thatch[i]; o[i + 1] = sand[i]; o[i + 2] = leaves[i]; o[i + 3] = 255; } const t = new THREE.DataTexture(o, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** random numbers in a picture: smooth noise costs one look instead of four hashes, and the ground asks for it dozens of times per pixel */
let noT; export const noiseTex = () => { if (noT) return noT; const n = 256, d = new Uint8Array(n * n); let s = 1234567; for (let i = 0; i < d.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s >> 15) & 255; } noT = new THREE.DataTexture(d, n, n, THREE.RedFormat); noT.wrapS = noT.wrapT = THREE.RepeatWrapping; noT.minFilter = noT.magFilter = THREE.LinearFilter; noT.needsUpdate = true; return noT; };
/** which country a spot belongs to (jungle, meadow, highland, marsh), as a small picture for plants that grow on the graphics card */
let bioT; export const uBio = { get value() { if (bioT) return bioT; const n = 224, d = new Uint8Array(n * n * 4), id = ['jungle', 'meadow', 'high', 'marsh']; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const x = ((i + .5) / n - .5) * SPAN + MIDX, z = ((j + .5) / n - .5) * SPAN; d[(j * n + i) * 4 + k] = 255 * (x > 300 && z < -300 && isletOffshore(x, z) < 6 ? isleKind(x, z)[k] : share(id[k], x, z)); } bioT = new THREE.DataTexture(d, n, n); bioT.minFilter = bioT.magFilter = THREE.LinearFilter; bioT.needsUpdate = true; return bioT; } };
/** smooth noise from that picture, and the colour of the turf: the soil, the blades and the herbs all ask here, so near grass runs into far ground without a line. w: how dry */
export const GLSL_TURF = /* glsl */`uniform sampler2D uNo;
float vn(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(uNo,(i+f*f*(3.-2.*f)+.5)/256.,0.).r;}
vec4 turf(vec2 p,vec4 B,float n1,float n2){float k=n2*.6+n1*.4;vec3 c=mix(vec3(.128,.158,.046),vec3(.300,.300,.104),k);c=mix(c,mix(vec3(.060,.112,.028),vec3(.150,.205,.052),n2),B.x*.85);c=mix(c,mix(vec3(.135,.180,.048),vec3(.320,.335,.112),k),B.y*.75);c=mix(c,mix(vec3(.27,.225,.105),vec3(.48,.385,.20),n2),B.z*.85);c=mix(c,mix(vec3(.105,.148,.045),vec3(.235,.240,.086),n2),B.w*.8);
  c=c*vec3(.97,.915,1.02)+vec3(.004,.002,.014);c*=.80+.40*vn(p*.0135+9.); // broad light and dark sweeps over the hills
  float dry=smoothstep(.46,.82,vn(p*.045+17.)*.60+vn(p*.23+5.)*.40)*(1.-.75*B.x)*(1.-.30*B.y);return vec4(mix(c,c*vec3(1.34,1.08,.72)+vec3(.044,.034,.012),dry*.70),dry);}`;

/** the high water line, metres inland: 1 last night's, 2 the spring tide's. soil.js draws the fine crumbs along the same curve */
export const GLSL_WRACK = /* glsl */`float wrack1(float a){return 10.+.9*abs(sin(29.*a+.7))+.55*sin(83.*a+2.);}float wrack2(float a){return 17.2+1.6*abs(sin(17.*a+2.))+.7*sin(61.*a);}`;
/** shade that crowns throw beyond the reach of the real shadows, along the sun: torn at the edges and full of holes, melting together where trees stand close. s: towards the sun, mid: where the real shadows are */
export const GLSL_SHADE = /* glsl */`
float crownShade(vec2 p,vec3 s,vec2 mid,float k){float far=smoothstep(17.,25.,distance(p,mid))*k;if(far<.01)return 0.;vec2 t=s.xz/max(s.y,.16)*6.5,b=p+t*min(1.,16./length(t));
  float g=textureLod(uShade,${onMap('b')},3.2).r;if(g<.004)return 0.;vec2 q=b+(vec2(vn(p*.23+3.),vn(p*.23+41.))-.5)*6.4+(vec2(vn(p*.85+11.),vn(p*.85+71.))-.5)*2.6;
  float a=textureLod(uShade,${onMap('q')},.8).r,h=vn(p*.62+9.)*.55+vn(p*1.7+5.)*.45;
  return far*min(1.,.80*smoothstep(.10,.80,a*(.55+.90*h))+.55*smoothstep(.08,.75,g));}`;
