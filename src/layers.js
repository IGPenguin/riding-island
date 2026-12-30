// What lies on what, on the back of a horse. Everything soft is cut from the same coat and lifted off it, so two pieces can never cross as long as each has a height of its own:
// skin, leather straps, armour, one cloth (blanket, rug or shabrack), what belongs to the saddle, the saddle, the bags and the ropes of a cart.
// And under the skirts of a saddle nothing else is drawn at all: the lower piece ends a finger's breadth inside the edge of the upper one.
import * as THREE from 'three';
const { min, max, abs, hypot } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** metres above the coat. gap: between a cloth and what lies on it */
export const LIFT = { strap: .0090, chest: .017, croup: .018, plate: .031, blanket: .020, rain: .0205, fur: .0265, shabrack: .0265, gap: .0080, bare: .0130 };
/** how far a lower piece reaches in under the upper one */
const IN = '.014';
/** per horse, shared by everything it wears: uSd which saddle (-1 none, 0 western, else SADDLES[].skirt), uLi how high the straps, the skirts and the strap of the armour lie */
export const layers = uBelly => uBelly.lay ??= { uBreath: { value: 0 }, uSd: { value: -1 }, uLi: { value: new THREE.Vector3(LIFT.strap, .031, .026) } };
/** half as wide as the body is, at its widest, every ten centimetres: below that the cloth hangs straight down */
function widest(P) { const W = new Array(22).fill(0), at = z => min(21, max(0, (z + 1) * 10)); for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 1.02 || y > 1.5) continue; const k = Math.round(at(P.getZ(i))); W[k] = max(W[k], abs(P.getX(i))); } for (let n = 0; n < 2; n++) W.forEach((w, k) => { W[k] = max(w, ((W[k - 1] ?? w) + (W[k + 1] ?? w)) / 2); }); return z => { const q = at(z), k = Math.floor(q), f = q - k; return W[k] * (1 - f) + (W[k + 1] ?? W[k]) * f; }; }
const BODY = [], GET = ['getX', 'getY', 'getZ', 'getW'];
/** The one shape all cloth is cut from: the coat, but it hangs from the widest place and follows the hips and the chest, not the leg underneath, which swings inside it.
    saddled: her legs and the flaps hold it close in front of the loins. p, n, si, sw: as in the coat, dr: how far out it hangs */
export function cloth(G, bones, saddled = 1) {
  if (BODY[saddled]) return BODY[saddled]; const P = G.attributes.position, N = G.attributes.normal, A = G.attributes.skinIndex, W = G.attributes.skinWeight, n = P.count, wide = widest(P), B = { p: new Float32Array(n * 3), n: new Float32Array(n * 3), si: new Uint16Array(n * 4), sw: new Float32Array(n * 4), dr: new Float32Array(n) };
  const id = q => bones.findIndex(b => b.name === q), home = bones.map(b => /^Hind_/.test(b.name) ? id('Hips') : /^Front_/.test(b.name) ? id('Chest') : -1);
  for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), sg = Math.sign(x), kn = ss(-.62, -.48, z) * ss(-.05, -.15, z), w0 = wide(z), w1 = w0 + kn * max(0, .356 - w0); /* room for the knee of the hind leg, which comes far forward in a gallop */
    const dr = B.dr[i] = sg * max(0, w1 - abs(x)) * (ss(1.30, 1.14, y) * (1 - kn) + ss(1.48, 1.32, y) * kn) * ss(.52, .36, z) * ss(-.92, -.76, z) * (1 - .85 * saddled * ss(-.17, -.03, z)), k = min(.85, abs(dr) * 9), v = [N.getX(i) * (1 - k) + sg * k, N.getY(i) * (1 - k) + .06 * k, N.getZ(i) * (1 - k)], l = hypot(...v) || 1;
    B.p.set([x + dr, y, z], i * 3); B.n.set(v.map(q => q / l), i * 3); const M = new Map(), hang = ss(1.42, 1.17, y) * .92, add = (j, w) => w > 0 && M.set(j, (M.get(j) || 0) + w); for (const g of GET) { const j = A[g](i), w = W[g](i), m = home[j] < 0 ? 0 : hang; add(j, w * (1 - m)); if (m) add(home[j], w * m); }
    const L = [...M].sort((a, b) => b[1] - a[1]).slice(0, 4), s = L.reduce((a, q) => a + q[1], 0) || 1; L.forEach((q, k) => { B.si[i * 4 + k] = q[0]; B.sw[i * 4 + k] = q[1] / s; }); }
  return BODY[saddled] = B;
}
/** for the vertex shader: the ribs lift whatever lies on them, as they lift the coat (horse.js) */
export const BREATHE = 'uniform float uBreath;uniform vec3 uLi;vec3 breathe(vec3 b,vec3 n){return n*uBreath*smoothstep(-.62,-.30,b.z)*smoothstep(.35,.05,b.z)*smoothstep(.85,1.05,b.y)*smoothstep(1.50,1.30,b.y);}';
/** the pieces that lie under the saddles from over the sea, each [middle, how much it leans forward on the way down, half as long, how far down, round corners]. 3 vaquera, 4 Moorish, 5 steppe, 6 stockman's, 7 cavalry */
export const CUT = { 3: [[-.034, 0, .306, .395, .03], [.062, .06, .150, .335, .05]], 4: [[-.030, 0, .302, .385, .11], [.055, .05, .165, .300, .10]], 5: [[-.014, 0, .286, .245, .06], [.050, .05, .150, .455, .10]], 6: [[.055, .13, .172, .425, .09], [-.060, 0, .195, .165, .06]], 7: [[-.002, 0, .262, .170, .07], [.085, .04, .075, .400, .05]] };
const RR = (k, i) => `rr(b,${CUT[k][i].map(q => q.toFixed(3)).join(',')})`;
/** in a shader: piece i of saddle k, less than 0 inside */
export const piece = RR;
const round = (h, z, [m, l, w, d, r]) => { const a = abs(z - m - h * l) - w + r, b = h - d + r; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - r; };
/** where the skirts are closed and hide what is below: less than 0 inside. The same twice, for the shaders and for ropes and tests */
export const COVER = `uniform float uSd;float rr(vec3 b,float m,float l,float w,float d,float r){vec2 e=vec2(abs(b.z-m-(1.64-b.y)*l)-w,1.64-b.y-d)+r;return length(max(e,0.))+min(max(e.x,e.y),0.)-r;}
  float cover(vec3 b){if(uSd<-.5)return 1.;float h=1.64-b.y;
  if(uSd<.5){vec2 e=vec2(abs(b.z+.05)-.205,h-.20)+.07;return max(min(max(abs(b.z-.10-h*.10)-.185+.10*smoothstep(.22,.42,h),h-.43),length(max(e,0.))+min(max(e.x,e.y),0.)-.07),.055-abs(b.x));}
  if(uSd<1.5)return max(max(b.z-.258,-.388-b.z),h-.385+.05*smoothstep(.06,.22,b.z));
  if(uSd>2.5){float c=${Object.keys(CUT).map(k => `uSd<${k}.5?min(${RR(k, 0)},${RR(k, 1)}):`).join('')}1.;return uSd>5.5?max(c,.055-abs(b.x)):c;}
  return max(max(b.z-.272,-.300-b.z),h-.300-.075*(1.-smoothstep(-.27,.02,b.z)));}
  /* right under the seat there is nothing to see but trouble: her saddle is stiff, the back is not */
  bool seat(vec3 b){float t=(b.z+.25)/.485;return uSd>-.5&&t>.46&&t<1.&&abs(b.x)<.100-.046*smoothstep(.46,.92,t);}
  bool under(vec3 b){return cover(b)<-${IN}||seat(b);}`;
export function cover(k, x, y, z) {
  if (k < 0) return 1; const h = 1.64 - y; if (k === 0) { const a = abs(z + .05) - .135, b = h - .13; return max(min(max(abs(z - .10 - h * .10) - .185 + .10 * ss(.22, .42, h), h - .43), hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - .07), .055 - abs(x)); }
  if (k > 2) { const c = min(...CUT[k].map(q => round(h, z, q))); return k > 5 ? max(c, .055 - abs(x)) : c; } return k === 1 ? max(z - .258, -.388 - z, h - .385 + .05 * ss(.06, .22, z)) : max(z - .272, -.300 - z, h - .300 - .075 * (1 - ss(-.27, .02, z)));
}
/** the order for what this horse shows. K: H.seen, skirt: 0 for the western saddle, which lies on the blanket like 6 and 7; the others bring a cloth of their own */
export function stack(H, K, skirt) {
  const L = layers(H.uBelly), own = !!K.s && skirt > 0 && skirt < 6, blanket = K.c >= 0 && !K.rg && !K.fs && !own, low = K.rg === 2 ? LIFT.fur : K.rg ? LIFT.rain : K.fs ? LIFT.shabrack : blanket ? LIFT.blanket + .003 : K.ar ? LIFT.croup : 0;
  L.uSd.value = K.s ? skirt : -1; L.uLi.value.set(LIFT.strap, low ? low + LIFT.gap : LIFT.bare, blanket ? .026 : .0190); return H.lay = { own, blanket, low, skirt: L.uLi.value.y, k: L.uSd.value };
}
/** how high the topmost piece lies above this spot of the coat: for ropes and bags that go over it */
export function over(H, P, i) {
  const K = H.seen, L = H.lay; if (!K || !L) return 0; const x = P.getX(i), y = P.getY(i), z = P.getZ(i), o = lies(K, L, x, y, z); return o && o !== LIFT.plate ? o + abs(BODY[K.rg && !K.s ? 0 : 1]?.dr[i] || 0) : o;
}
function lies(K, L, x, y, z) {
  const dn = 1.64 - y; if (K.s && cover(L.k, x, y, z) < .006) return L.skirt;
  if (K.rg) return z < .30 && y > (K.rg === 2 ? .99 : 1.07) || K.rg === 2 && y > 1.10 ? L.low + .006 : 0; if (K.fs) return z < .205 && z > -.68 && dn < .39 + .235 * ss(-.24, -.66, z) ? L.low + (K.fs === 6 ? .022 : 0) : 0;
  if (K.ar && (z < -.35 && dn < .42 || z > .33 && y > 1.05)) return LIFT.plate; return L.blanket && abs(z + .02) < .30 && y > 1.24 ? LIFT.blanket : 0;
}
