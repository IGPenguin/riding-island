// What grows over things nobody looks after. Creepers feel their way up walls, posts and columns, thin at the top, thick at the foot.
import * as THREE from 'three';
import { windy } from './world.js';
const { sin, cos, max, min, PI, hypot } = Math, dice = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
let M = null; const mat = () => M ??= windy(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .72 }), 'transformed+=normal*sin(uTime*2.1+position.x*6.+position.y*4.+position.z*5.)*.016*g*step(.001,uv.x);', { see: 95 });
/** spots: { at: [x, y, z] the foot, h: how high, w: how wide it spreads. Either n: [x, z], the way a wall looks, or r: the radius of something round, with lean: [x, z] a metre up }. off: how far a leaning wall comes out per metre. k: how thick */
export function creeper(spots, seed = 3) {
  const q = dice(seed), P = [], N = [], C = [], U = [], I = []; const vert = (p, n, c, u) => { P.push(...p); N.push(...n); C.push(...c); U.push(u, 0); return P.length / 3 - 1; };
  for (const s of spots) {
    const [X, Y, Z] = s.at, place = (u, y, out) => { if (s.n) { const [a, b] = s.n; const e = out + (s.off || 0) * y; return [[X + b * u + a * e, Y + y, Z - a * u + b * e], [a, 0, b]]; } const t = u / s.r, R = s.r * (s.taper ? 1 - s.taper * y / s.h : 1) + out, l = s.lean || [0, 0]; return [[X + cos(t) * R + l[0] * y, Y + y, Z + sin(t) * R + l[1] * y], [cos(t), 0, sin(t)]]; };
    const wide = s.n ? s.w : s.w || s.r * 5, stems = Math.round((s.k ?? 1) * (3 + wide * 5.5));
    for (let i = 0; i < stems; i++) {
      let u = (q() - .5) * wide * (.45 + .55 * q()), y = -.05, d = (q() - .5) * .5; const top = s.h * (.25 + .75 * q() ** .8) * (1 - .55 * (Math.abs(u) / wide * 2) ** 2), young = q() < .25; let last = null;
      while (y < top) {
        d += (q() - .5) * .55 - d * .12; const st = .085 + .05 * q(), pu = u; u += sin(d) * st; y += cos(d) * st; if (s.n && Math.abs(u) > wide * .62) break; const [p, n] = place(u, y, .014), w = .007 * (1 - .6 * y / s.h), t = s.n ? [s.n[1], 0, -s.n[0]] : [-n[2], 0, n[0]], bark = [.12, .085, .05]; const a = vert([p[0] + t[0] * w, p[1], p[2] + t[2] * w], n, bark, 0), b = vert([p[0] - t[0] * w, p[1], p[2] - t[2] * w], n, bark, 0); if (last) I.push(last[0], last[1], a, last[1], b, a); last = [a, b];
        const thick = 1 - .55 * y / top, many = q() < thick * .9 ? (q() < .45 * thick ? 3 : 2) : 1; for (let m = 0; m < many; m++) { const [c, nn] = place(u + (q() - .5) * .17, y + (q() - .5) * .09, .02 + .05 * q() * thick), sz = (.040 + .045 * q()) * (young ? .7 : 1) * (1 - .25 * y / s.h), a0 = (q() - .5) * 2.4 + PI, tilt = .35 + .5 * q(), T = s.n ? [s.n[1], 0, -s.n[0]] : [-nn[2], 0, nn[0]]; // hangs, points down and outwards
          const dx = sin(a0), dy = cos(a0), D = [T[0] * dx + nn[0] * tilt * .6, dy * .9, T[2] * dx + nn[2] * tilt * .6], S = [T[0] * dy, -dx, T[2] * dy], g = q(), old = q() < .05, col = old ? [.36, .20, .05] : [.055 + .075 * g, .125 + .105 * g, .025 + .025 * g], dark = col.map(v => v * .62), F = [nn[0], .75, nn[2]], L = hypot(...F), f = F.map(v => v / L), at = (k, o, h) => [c[0] + D[0] * sz * k + S[0] * sz * o + nn[0] * h * sz, c[1] + D[1] * sz * k + S[1] * sz * o, c[2] + D[2] * sz * k + S[2] * sz * o + nn[2] * h * sz];
          const v0 = vert(at(0, 0, 0), f, dark, .1), v1 = vert(at(.45, .62, .16), f, col, 1), v2 = vert(at(.45, -.62, .16), f, col, 1), v3 = vert(at(1.45, 0, .05), f, col, 1), v4 = vert(at(.55, 0, -.02), f, dark, 1); I.push(v0, v1, v4, v0, v4, v2, v4, v1, v3, v4, v3, v2); }
      }
    }
  }
  const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', U, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(I); const m = new THREE.Mesh(g, mat()); m.castShadow = m.receiveShadow = true; return m;
}
