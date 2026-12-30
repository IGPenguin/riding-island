// What ties a horse to a log: two traces along its sides, a strap over the loins that carries them, a stick behind the hocks that keeps them apart, and one rope to the load.
// And what the load leaves behind in the ground.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { ropeMat } from './tack.js';
import { timber } from './landwood.js';
import { over } from './layers.js';
import { campWood, lashing } from './landcamp.js';
import { height, sky } from './island.js';
import { PREMUL } from './fxparts.js';
const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), { sin, cos, min, max, abs, hypot, atan2, PI } = Math, W = 7;
let ROPE = null; const rope = () => ROPE ??= ropeMat();
/** a torus seen by the rope's own shader: round it, and metres along it */
const turn = (r, thick = .0095, arc = 6.2832) => { const g = new THREE.TorusGeometry(r, thick, 6, 26, arc), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i), u.getX(i) * r * arc); return g; };

/** several ropes in one drawing. sizes: how many pieces each of them has */
export class Strands {
  constructor(sizes) {
    let n = 0; this.S = sizes.map(k => { const o = { at: n, k }; n += (k + 1) * W; return o; }); const g = this.g = new THREE.BufferGeometry(), I = []; for (const [k, c] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * c), c).setUsage(THREE.DynamicDrawUsage));
    for (const { at, k } of this.S) for (let i = 0; i < k; i++) for (let c = 0; c < W - 1; c++) { const a = at + i * W + c, b = a + 1; I.push(a, a + W, b, b, a + W, b + W); } g.setIndex(I);
    this.mesh = new THREE.Mesh(g, rope()); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.visible = false; this.p = new V(); this.q = new V(); this.d = new V(); this.s = new V(); this.u = new V();
  }
  /** a smooth line through the first m points of L */
  at(L, m, t, o) { const x = min(m - 1.0001, max(0, t * (m - 1))), i = Math.floor(x), f = x - i, a = L[max(0, i - 1)], b = L[i], c = L[min(m - 1, i + 1)], d = L[min(m - 1, i + 2)], f2 = f * f, f3 = f2 * f, A = -.5 * f3 + f2 - .5 * f, B = 1.5 * f3 - 2.5 * f2 + 1, C = -1.5 * f3 + 2 * f2 + .5 * f, D = .5 * f3 - .5 * f2; return o.set(a.x * A + b.x * B + c.x * C + d.x * D, a.y * A + b.y * B + c.y * C + d.y * D, a.z * A + b.z * B + c.z * C + d.z * D); }
  put(j, L, m, r = .0105) {
    const { at, k } = this.S[j], { position: P, normal: N, uv: U } = this.g.attributes, { p, q, d, s, u } = this; let len = 0, i = at, ox = 0, oy = 0, oz = 0;
    for (let a = 0; a <= k; a++) { const t = a / k; this.at(L, m, t, p); this.at(L, m, t + (a < k ? .012 : -.012), q); d.copy(q).sub(p); if (a === k) d.negate(); d.normalize(); if (a) len += hypot(p.x - ox, p.y - oy, p.z - oz); ox = p.x; oy = p.y; oz = p.z; s.set(-d.z, 0, d.x); if (s.lengthSq() < .001) s.set(1, 0, 0); s.normalize(); u.crossVectors(d, s);
      for (let c = 0; c < W; c++, i++) { const w = c / (W - 1) * 6.2832, x = cos(w), y = sin(w), X = s.x * x + u.x * y, Y = s.y * x + u.y * y, Z = s.z * x + u.z * y; N.setXYZ(i, X, Y, Z); P.setXYZ(i, p.x + X * r, p.y + Y * r, p.z + Z * r); U.setXY(i, c / (W - 1), len); } }
  }
  done() { const A = this.g.attributes; A.position.needsUpdate = A.normal.needsUpdate = A.uv.needsUpdate = true; this.mesh.visible = true; }
}

/** [height, along] of the places on the coat a trace lies on, from the ring of the collar to the loins; and the places of the strap over the back, as angles */
const SIDE = [[1.25, .72], [1.205, .50], [1.155, .26], [1.105, .0], [1.060, -.22], [1.020, -.43]], OVER = [-1.45, -1.0, -.5, 0, .5, 1.0, 1.45], NECK = [1.37, .74], HANG = -.43;
/** once for each horse: which points of its skin those are. Afterwards the rope moves with the breath and the shoulders under it */
function spots(H) {
  if (H.trace) return H.trace; const P = H.lods[0][1].attributes.position, N = H.lods[0][1].attributes.normal, find = f => { let b = 0, m = 1e9; for (let i = 0; i < P.count; i++) { const e = f(P.getX(i), P.getY(i), P.getZ(i)); if (e < m) { m = e; b = i; } } return b; };
  const at = s => ([y, z]) => find((x, Y, Z) => x * s < .06 ? 1e9 : (Y - y) ** 2 + (Z - z) ** 2 - x * s * .012);
  return H.trace = { P, N, side: [1, -1].map(s => SIDE.map(at(s))), neck: [1, -1].map(s => at(s)(NECK)), over: OVER.map(a => find((x, y, z) => { const dy = y - 1.24; if (y < .9) return 1e9; const e = atan2(Math.sin(atan2(x, dy) - a), cos(atan2(x, dy) - a)); return (e * .34) ** 2 + (z - HANG) ** 2 * 2; })) };
}
export class Hitch {
  constructor(group) {
    this.ropes = new Strands([26, 26, 18, 16, 30, 30]); this.group = new THREE.Group(); this.group.visible = false; group.add(this.group); this.group.add(this.ropes.mesh); this.L = Array.from({ length: 12 }, () => new V()); this.a = new V(); this.b = new V(); this.f = new V(); this.r = new V();
    // the stick: a straight piece of branch with the bark worn off where the ropes go round it
    const bar = this.bar = new THREE.Group(), wood = new THREE.Mesh(timber([v(-.36, .004, 0), v(-.12, -.006, .008), v(.13, .004, -.006), v(.36, -.004, .004)], t => .0215 + .004 * sin(t * PI), { seg: 9, rings: 12, seed: 71, cap: [1, 1] }), campWood()), k = mergeGeometries([[-.325, 0], [-.304, .1], [.325, 0], [.304, -.1], [-.022, .08], [0, 0], [.022, -.08]].map(([x, t]) => turn(.0265).rotateY(PI / 2 + t).translate(x, 0, 0))), ties = new THREE.Mesh(k, rope()); wood.castShadow = ties.castShadow = true; wood.receiveShadow = true; bar.add(wood, ties); this.group.add(bar);
  }
  /** three turns and a knot, r metres round, drawn tight. Lies in the frame of the log (x along it) */
  knot(r) { const g = new THREE.TorusKnotGeometry(.026, .0105, 40, 7, 2, 3), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i), u.getX(i) * .4); const m = new THREE.Mesh(mergeGeometries([turn(r + .006).rotateY(PI / 2 + .05).translate(-.022, 0, 0), turn(r + .009).rotateY(PI / 2 - .04), turn(r + .006).rotateY(PI / 2 + .03).translate(.022, 0, 0), g.rotateY(.7).translate(.004, r + .022, 0)]), rope()); m.castShadow = true; return m; }
  hide() { this.group.visible = false; }
  /** a point of the coat as it is now, o off the skin, and a little more while it breathes in */
  skin(H, i, o, out) { const m = H.coat, T = H.trace, sx = cos(H.yaw), sz = -sin(H.yaw), k = o + over(H, T.P, i) + H.uBreath.value * 1.1, nx = T.N.getX(i) * k, ny = T.N.getY(i) * k, nz = T.N.getZ(i) * k; out.fromBufferAttribute(T.P, i); m.applyBoneTransform(i, out); out.applyMatrix4(m.matrixWorld); out.x += sx * nx - sz * nz; out.y += ny; out.z += sz * nx + sx * nz; return out; }
  /** H: the horse. S: where the stick is. T: 0 slack .. 1 tight. A: the knot on the load, E: the edge of the load the rope runs over, or null. collar: from the chest, or else from the girth. her: who holds the long lines, on which side (hs) */
  draw(H, S, dir, T, A, E, collar, her, hs) {
    this.group.visible = true; const R = this.ropes, L = this.L, sp = spots(H), z = H.size, sx = cos(H.yaw), sz = -sin(H.yaw), fx = sin(H.yaw), fz = cos(H.yaw), bx = cos(dir), bz = -sin(dir), from = collar ? 0 : 2, at = (o, x, y, f) => o.set(H.pos.x + (sx * x + fx * f) * z, H.pos.y + y * z, H.pos.z + (sz * x + fz * f) * z);
    for (const k of [0, 1]) { const s = k ? -1 : 1, G = sp.side[k]; let m = 0; for (let i = from; i < G.length; i++) { this.skin(H, G[i], .013, L[m]); m++; }
      // behind the loins it runs free, outside the thigh, to the end of the stick
      const e = L[m + 1].set(S.x + bx * .315 * s, S.y, S.z + bz * .315 * s), a = L[m - 1], w = L[m].lerpVectors(a, e, .45); w.y -= (1 - T) * .16; const lat = ((w.x - H.pos.x) * sx + (w.z - H.pos.z) * sz) * s, need = (H.seen?.rg ? .405 : .335) * z; if (lat < need) { w.x += sx * s * (need - lat); w.z += sz * s * (need - lat); } R.put(k, L, m + 2); }
    { let m = 0; this.skin(H, sp.side[1][5], .020, L[m++]); for (const i of sp.over) this.skin(H, i, .011, L[m++]); this.skin(H, sp.side[0][5], .020, L[m++]); R.put(2, L, m, .0095); }
    { let m = 0; L[m++].copy(A); if (E) L[m++].copy(E); const a = L[m - 1], n = 3; for (let i = 1; i <= n; i++) { const t = i / (n + 1), p = L[m++].lerpVectors(a, S, t); p.y -= sin(t * PI) * (1 - T) * .10; p.y = max(p.y, height(p.x, p.z) + .012); } L[m++].copy(S); R.put(3, L, m); }
    // the long lines: from the bit past the shoulder, through the stirrup, and back to her hands. The one on the far side goes round behind the quarters
    for (const k of [0, 1]) { const M = R.S[4 + k]; if (!her || !H.stirrups) { if (M.on !== 0) { M.on = 0; for (let i = 0; i < L.length; i++) L[i].set(0, -90, 0); R.put(4 + k, L, 3, 0); } continue; } M.on = 1; const s = k ? -1 : 1, far = s !== hs; let m = 0; H.bit(s, L[m++]); this.skin(H, sp.neck[k], .02, L[m++]); H.stirrups[k ? 0 : 1].getWorldPosition(L[m]); L[m].x += sx * s * .012; L[m].z += sz * s * .012; L[m++].y += .02; if (far) { at(L[m++], s * .36, 1.12, -.52); at(L[m++], s * .24, 1.08, -1.02); at(L[m++], hs * .10, 1.05, -1.16); } else at(L[m++], s * .40, 1.02, -.60); const h = her.hand(k ? 0 : 1, this.a), a = L[m - 1]; L[m].lerpVectors(a, h, .5); L[m++].y -= .05; L[m++].copy(h); R.put(4 + k, L, m, .0075); }
    R.done(); this.bar.position.copy(S); this.bar.rotation.set(0, dir, 0);
  }
}

/** The furrow. Every piece knows when it was made, in what kind of ground, and lets the wind and the grass have it back after a while */
const LIFE = 150;
export class Furrow {
  constructor(n = 340) {
    this.n = n; this.i = 0; const g = this.g = new THREE.BufferGeometry(), I = []; this.P = new THREE.BufferAttribute(new Float32Array(n * 30), 3).setUsage(THREE.DynamicDrawUsage); this.K = new THREE.BufferAttribute(new Float32Array(n * 40).fill(-1e4), 4).setUsage(THREE.DynamicDrawUsage); this.D = new THREE.BufferAttribute(new Float32Array(n * 30), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.P); g.setAttribute('k', this.K); g.setAttribute('side', this.D);
    for (let q = 0; q < n; q++) for (let c = 0; c < 4; c++) { const a = q * 10 + c; I.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); } g.setIndex(I);
    const m = new THREE.ShaderMaterial({ ...PREMUL, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12, uniforms: sky, vertexShader: 'attribute vec4 k;attribute vec3 side;uniform float uTime;varying vec4 vK;varying vec3 vS;varying vec3 vP;void main(){vK=k;vS=side;vP=position;float a=uTime-k.y;gl_Position=a>' + LIFE.toFixed(1) + '||a<0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 uSun,uSunC,uHor;uniform float uTime,uAmb;varying vec4 vK;varying vec3 vS;varying vec3 vP;
      float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
      void main(){float u=vK.x,e=abs(u),earth=vK.w,age=(uTime-vK.y)/${LIFE.toFixed(1)},on=vK.z*(1.-smoothstep(.55,1.,age));float rag=n2(vP.xz*9.)*.5+n2(vP.xz*23.)*.5,edge=1.-smoothstep(.62,.98,e+(rag-.5)*.55);
        // a trough: the wall away from the sun lies in the shade, the one towards it is bright, and a low bank on either side
        float wall=u*(1.-smoothstep(.50,.80,e))*1.7,bank=smoothstep(.50,.74,e+(rag-.5)*.18)*edge,l=dot(normalize(vS.xy),uSun.xz),low=1.-.60*smoothstep(.15,.8,uSun.y),line=smoothstep(.35,.75,n2(vec2(u*6.+3.,vS.z*.35))*.55+n2(vec2(u*17.,vS.z*.9))*.45);
        float in_=(1.-smoothstep(.40,.66,e+(rag-.5)*.16)),da=(.30*in_+.26*line*in_+.60*max(0.,wall*l)*low)*edge,li=(max(0.,-wall*l)*.60*low+bank*.42*(.35+.65*rag))*edge;vec3 lit=uHor*.55*uAmb+uSunC*.50;
        vec3 sand=vec3(.86,.72,.50)*lit,soil=mix(vec3(.095,.060,.033),vec3(.21,.142,.080),rag*.7+.3*line)*lit;vec3 c=mix(sand*li,soil*edge*(.66+.28*line),earth);float a=mix(max(da,li),edge*(.66+.28*line),earth);c+=mix(vec3(0.),vec3(.11,.075,.045)*lit*da,1.-earth);a*=on;if(a<.004)discard;gl_FragColor=vec4(c*on,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 0; this.mesh.visible = false; this.end = 0; this.len = 0;
  }
  /** from (x0, z0) to (x1, z1), w: half its width, k: how deep 0..1, earth: 1 where there is soil under it. a0: which way the piece before went */
  add(x0, z0, x1, z1, w, k0, k1, earth, wet) {
    const dx = x1 - x0, dz = z1 - z0, l = hypot(dx, dz); if (l < .02) return; const nx = -dz / l, nz = dx / l, o = this.last, join = o && hypot(o.x - x0, o.z - z0) < .02, ax = join ? o.nx : nx, az = join ? o.nz : nz, i = this.i = (this.i + 1) % this.n, t = sky.uTime.value - (wet ? LIFE - 14 : 0); let b = i * 10;
    for (const [x, z, X, Z, k, s] of [[x0, z0, ax, az, k0, 0], [x1, z1, nx, nz, k1, l]]) for (let c = 0; c < 5; c++, b++) { const u = c / 2 - 1, px = x + X * u * w, pz = z + Z * u * w; this.P.setXYZ(b, px, height(px, pz) + .022, pz); this.K.setXYZW(b, u, t, k, earth); this.D.setXYZ(b, X, Z, this.len + s); }
    this.len += l; this.last = { x: x1, z: z1, nx, nz }; for (const [A, n] of [[this.P, 30], [this.K, 40], [this.D, 30]]) { if (A.updateRanges.length > 12) A.clearUpdateRanges(), A.addUpdateRange(0, A.array.length); else A.addUpdateRange(i * n, n); A.needsUpdate = true; } this.end = sky.uTime.value + LIFE; this.mesh.visible = true;
  }
  update() { if (this.mesh.visible && sky.uTime.value > this.end) this.mesh.visible = false; }
}

/** Eva's plough: a crooked branch that somebody has given a sole, a stilt to hold on to and an iron nose. x is forward, y = 0 the ground */
export function ploughShape() {
  const T = (P, r, seed, o = {}) => timber(P.map(p => v(...p)), r, { seg: 9, rings: 14, seed, cap: [1, 1], ...o }), wood = mergeGeometries([
    T([[-.46, .055, .0], [-.15, .050, .006], [.12, .045, .0], [.34, .030, .0]], t => .058 - .016 * t, 81), // the sole
    T([[-.33, .06, .0], [-.27, .22, .012], [-.06, .40, .024], [.32, .50, .010], [.80, .49, -.022], [1.28, .41, .0], [1.52, .385, .014]], t => .056 - .020 * t + .004 * sin(t * 19), 82, { rings: 26 }), // the beam, as it grew
    T([[-.30, .08, .0], [-.41, .36, -.010], [-.60, .68, .006], [-.72, .93, .0]], t => .036 - .010 * t, 83), T([[-.715, .905, -.15], [-.722, .92, .0], [-.712, .905, .15]], () => .0185, 84, { rings: 6 }),
    T([[.13, .055, .0], [.155, .27, .012], [.17, .49, .016]], () => .021, 85, { rings: 7 }) ]);
  const nose = new THREE.ConeGeometry(.062, .36, 12, 5).rotateZ(-PI / 2 - .16).scale(1, .62, 1.12).translate(.36, .012, 0), p = nose.attributes.position, C = []; for (let i = 0; i < p.count; i++) { const k = .55 + .5 * abs(sin(p.getX(i) * 47 + p.getZ(i) * 90)), w = p.getX(i) > .42 ? 1.45 : 1; C.push(.36 * k * w, .22 * k * w, .14 * k * w * w); } nose.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); nose.computeVertexNormals();
  const ties = mergeGeometries([lashing(-.315, .115, .005, .068, 'y', 4, 91), lashing(.165, .455, .016, .048, 'y', 3, 92), lashing(-.715, .905, 0, .030, 'y', 2, 93), lashing(1.40, .392, .006, .042, 'x', 3, 94)]); return { wood, nose, ties };
}
