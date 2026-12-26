// A bare hoof, as on a horse that never met a smith: a wall of horn that grows down from the coronet, an edge rounded by walking, heels with two soft bulbs,
// and below a hollow sole with its white line, the bars and the wedge of the frog between two furrows. One shape for all four feet, one drawing for a whole horse.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { furNoise, lamp } from './hair.js';
const { sin, cos, abs, min, max, exp, PI, sign } = Math, mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** the skin at the coronet as it was modelled: height, half its width, half its length, its middle (metres from the middle of the ground edge) */
const SKIN = [[.052, .0235, .0265, -.0380], [.060, .041, .0483, -.0424], [.068, .0515, .0587, -.0418], [.074, .0565, .0631, -.0410], [.080, .0595, .0656, -.0406], [.088, .0602, .0667, -.0404], [.096, .0590, .0655, -.0411]];
const skin = y => { let i = 0; while (i < SKIN.length - 2 && SKIN[i + 1][0] < y) i++; const k = min(1, max(0, (y - SKIN[i][0]) / (SKIN[i + 1][0] - SKIN[i][0]))); return SKIN[i].map((q, n) => mix(q, SKIN[i + 1][n], k)); };
const HEEL = 2.24, N = 13, ZC = -.002, TOE = .073; // the angle from the toe to a heel, steps between them
const ground = (a, k = 1) => [sin(a) * .0745 * k * (abs(a) > PI / 2 ? 1 - .06 * ss(PI / 2, HEEL, abs(a)) : 1), 0, ZC + cos(a) * (cos(a) > 0 ? TOE - ZC : .094) * k];
const rim = (a, out = .0024, up = 0) => { const y = mix(.0625, .0845, .5 + .5 * cos(a)) + up, [, w, l, m] = skin(y); return [sin(a) * (w + out), y, m + cos(a) * (l + out)]; };
/** heights in the wall: how far up, how far out */
const WALL = [[.055, 0], [.30, .0004], [.55, 0], [.76, -.0003], [.90, .0002], [.965, .0014], [1, .0002]];
/** columns below, from one side to the other: edge of the sole, bar, furrow, frog, its shoulder, the cleft in the middle */
const frog = z => z > .020 ? .0015 : .0015 + .0245 * ((.020 - z) / .072) ** .8;
function below(a, c) { // c: -5..5
  const e = ground(a, .80), W = abs(e[0]), k = abs(c), z = e[2], f = frog(z), back = ss(-.018, -.034, z), on = ss(.021, .010, z), at = [0, min(f * .36, W * .18), min(f * .90, W * .38), min(f + .0062, W * .55), min(f + .0150, W * .78), W][k], x = at * sign(c), r = Math.hypot(x, z - ZC) / .06, hollow = .0022 + .0088 * max(0, 1 - r * r);
  const y = k === 5 ? .0022 : k === 4 ? mix(hollow, .0016, back) : k === 3 ? mix(hollow, .0145, on) : k === 2 ? mix(hollow, .0052, on) : k === 1 ? mix(hollow, .0036, on) : mix(hollow, mix(.0042, .0105, ss(-.012, -.032, z)), on);
  const col = k === 5 ? [.23, .19, .14] : k === 4 ? mix3([.20, .165, .12], [.17, .14, .105], back) : k === 3 ? mix3([.20, .165, .12], [.040, .031, .024], on) : mix3([.20, .165, .12], k === 0 ? [.060, .049, .042] : [.150, .126, .108], on);
  return { p: [x, y, z - (k < 3 ? .017 : k === 3 ? .010 : k === 4 ? .003 : 0) * ss(.6, 1, abs(a) / HEEL)], col };
}
const mix3 = (a, b, k) => a.map((q, i) => mix(q, b[i], k));
/** V: place, colour, and for the horn: metres round the foot, how far up, 1 on the wall */
function shape() {
  const out = [], part = () => { const P = [], C = [], A = [], I = [], M = new Map(); return { v(p, c, a) { const k = p.map(q => q.toFixed(5)).join(); if (!M.has(k)) { M.set(k, P.length / 3); P.push(...p); C.push(...c); A.push(...a); } return M.get(k); }, quad(a, b, c, d) { if (a !== b && b !== c && a !== c) I.push(a, b, c); if (a !== c && c !== d && a !== d) I.push(a, c, d); }, done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('horn', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(I); g.computeVertexNormals(); out.push(g); } }; };
  { // the wall from heel to heel, and behind it the bulbs, in one skin
    const S = part(), wall = (a, r) => { const g = ground(a), t = r < 0 ? 0 : WALL[r]?.[0] ?? 1, o = WALL[r]?.[1] ?? 0, T = r > 6 ? rim(a, -.0075, .010) : rim(a, .0024), w = 1 + .006 * sin(a * 3 + 1) * (1 - t); if (r < 0) return ground(a, .955); const p = [mix(g[0] * w, T[0], t), mix(0, T[1], t), mix(g[2] * w, T[2], t)]; p[0] += sin(a) * o; p[2] += cos(a) * o; return p; };
    const white = [.15, .125, .105], id = []; for (let i = -N; i <= N; i++) { const a = HEEL * i / N; id.push([-1, 0, 1, 2, 3, 4, 5, 6, 7].map(r => S.v(wall(a, r), white, [a * .068, r < 0 ? 0 : r > 6 ? 1.08 : WALL[r][0], 1]))); } for (let i = 0; i < id.length - 1; i++) for (let r = 0; r < 8; r++) S.quad(id[i][r], id[i + 1][r], id[i + 1][r + 1], id[i][r + 1]);
    const bk = []; for (let c = -5; c <= 5; c++) { const u = c / 5, a = PI - (PI - HEEL) * u, B = abs(c) === 5 ? null : below(HEEL * (sign(c) || 1), c).p; bk.push([-1, 0, 1, 2, 3, 4, 5, 6, 7].map(r => { if (!B) return S.v(wall(HEEL * u, r), white, [HEEL * u * .068, r < 0 ? 0 : r > 6 ? 1.08 : WALL[r][0], 1]); const t = r < 0 ? 0 : r > 6 ? 1 : WALL[r][0], T = rim(a, r > 6 ? -.0075 : .0024, r > 6 ? .010 : 0), lobe = exp(-(((abs(u) - .46) / .26) ** 2)), q = sin(PI * min(1, t)) ** .7, p = [mix(B[0], T[0], t ** .8), mix(B[1], T[1], t), mix(B[2], T[2], t ** .75)]; p[2] += -.0105 * lobe * q + .0075 * exp(-((u / .16) ** 2)) * q * (1 - t * .6); const k = ss(.0, .5, t); return S.v(p, mix3(mix3([.10, .085, .075], [.050, .041, .036], exp(-((u / .15) ** 2))), [.16, .135, .115], k), [0, t, 0]); })); } for (let i = 0; i < bk.length - 1; i++) for (let r = 0; r < 8; r++) S.quad(bk[i + 1][r], bk[i][r], bk[i][r + 1], bk[i + 1][r + 1]);
    S.done();
  }
  { // from below: the worn edge, the white line, the hollow of the sole
    const S = part(), EDGE = [[.955, 0, [.30, .25, .19]], [.885, .0004, [.27, .22, .165]], [.865, .0010, [.46, .38, .26]], [.840, .0016, [.40, .33, .22]], [.80, .0022, [.23, .19, .14]]], id = []; for (let i = -N; i <= N; i++) { const a = HEEL * i / N; id.push(EDGE.map(([k, y, c]) => { const p = ground(a, k); p[1] = y; return S.v(p, c, [0, 0, 0]); })); } for (let i = 0; i < id.length - 1; i++) for (let r = 0; r < 4; r++) S.quad(id[i][r + 1], id[i + 1][r + 1], id[i + 1][r], id[i][r]);
    const R = []; for (let k = 0; k <= N; k++) { const a = HEEL * (N - k) / N, L = []; for (let c = -5; c <= 5; c++) { const q = below(a, c); if (abs(c) === 5) { q.p = ground(a * sign(c), .80); q.p[1] = .0022; } L.push(S.v(q.p, q.col, [0, 0, 0])); } R.push(L); } for (const [i, c, n] of [[0, 1, 1], [2 * N, 9, 0]]) for (let r = 0; r < 4; r++) n ? S.quad(id[i][r], R[0][c], id[i][r + 1], id[i][r + 1]) : S.quad(id[i][r + 1], R[0][c], id[i][r], id[i][r]); for (let k = 0; k < N; k++) for (let c = 0; c < 10; c++) S.quad(R[k][c + 1], R[k + 1][c + 1], R[k + 1][c], R[k][c]);
    S.done();
  }
  return mergeGeometries(out);
}
/** the model wears iron: hooves, soles and shoes of the file make place for this one, once */
export function bareHooves(gltf) {
  if (gltf.bare) return; gltf.bare = 1; const old = []; gltf.scene.traverse(m => { if (m.isMesh && /^(Hoof|Hoof_Light|Sole|Shoe)$/.test(m.material.name)) old.push(m); }); if (!old.length) return; const m = old[0], id = n => m.skeleton.bones.findIndex(b => b.name === n), one = shape(), L = [];
  for (const [n, x, z] of [['Front_Hoof_L', .163, .4839], ['Front_Hoof_R', -.163, .4839], ['Hind_Hoof_L', .1711, -.6408], ['Hind_Hoof_R', -.1711, -.6408]]) { const g = one.clone().translate(x, 0, z), k = g.attributes.position.count, J = new Uint16Array(k * 4), W = new Float32Array(k * 4); for (let i = 0; i < k; i++) { J[i * 4] = id(n); W[i * 4] = 1; } g.setAttribute('skinIndex', new THREE.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); L.push(g); }
  const h = new THREE.SkinnedMesh(mergeGeometries(L), new THREE.MeshStandardMaterial({ name: 'Horn', vertexColors: true, roughness: .62, envMapIntensity: .7 })); h.name = 'Horn'; m.parent.add(h); h.bind(m.skeleton, m.bindMatrix); for (const o of old) o.removeFromParent();
}
/** dark horn, and pale horn where the leg above it is white: the same socks as in the coat (horse.js). U: seed, genes, zebra */
export function hornShader(mat, U) {
  mat.onBeforeCompile = s => {
    lamp(s); Object.assign(s.uniforms, { uSeed: U.seed, uK: U.k, uZ: U.zeb, uWet: U.wet, uFur: { value: furNoise() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 horn;varying vec3 vHorn,vBind;varying float vPale;uniform float uSeed,uZ;uniform vec4 uK;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vHorn=horn;vBind=position;{float sk=fract(uSeed*.3710+.17)*4.,hi=step(position.z,0.),lf=step(0.,position.x),on=0.;if(sk>1.)on=hi*lf;if(sk>2.)on=max(on,hi*(1.-lf));if(sk>3.4)on=max(on,(1.-hi)*lf);vPale=max(on*(1.-uK.w),uK.z)*step(uZ,.9);}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vHorn,vBind;varying float vPale;uniform float uSeed;uniform vec4 uWet;uniform highp sampler3D uFur;float hornH;vec4 fur(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture(uFur,(i+f+.5)/32.);}`).replace('#include <color_fragment>', `#include <color_fragment>
      {float w=vHorn.z,u=vHorn.x,v=vHorn.y;vec4 a=fur(vec3(u*51.+uSeed,v*3.2,9.)),b=fur(vBind*vec3(150.,120.,150.)+uSeed),e=fur(vBind*vec3(420.,300.,420.));
        /* grass that grew in one season and hay in another: rings round the foot, and the fine tubes of the horn running down */
        float y=v+(a.r-.5)*.035,rg=sin(y*33.+sin(y*13.+uSeed)*2.2)*(.35+1.3*a.b),fw=fwidth(u)*620.,near=1.-smoothstep(.5,1.6,fw),st=(texture(uFur,vec3(u*21.,v*.35+uSeed,.7)).r-.5);
        vec3 dark=vec3(.082,.066,.053),pale=vec3(.36,.275,.175),h=mix(dark,pale,vPale);h*=1.+.09*rg*smoothstep(.02,.2,v)+(a.g-.5)*.7+st*.75*near;h=mix(h,h*1.5+.02,smoothstep(.93,.97,v)*.55);h=mix(h,vec3(.27,.215,.15),smoothstep(.16,.0,v)*(.25+.5*b.g));
        diffuseColor.rgb=mix(diffuseColor.rgb*(.66+.68*b.g)*(.75+.5*e.b),h,w);diffuseColor.rgb*=mix(1.,.62,uWet.x);hornH=(rg*.00022*smoothstep(1.,.9,v)+st*.0004*near)*w+(1.-w)*((b.r-.5)*.0014+(e.r-.5)*.0005);}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.86,.56,vHorn.z),.30,uWet.x*.8);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition),p=cross(Y,normal),q=cross(normal,X);float d=dot(X,p);normal=normalize(max(abs(d),1e-12)*normal-sign(d)*(dFdx(hornH)*p+dFdy(hornH)*q));}`);
  }; mat.customProgramCacheKey = () => 'horn1';
}
