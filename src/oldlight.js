// The Old Light. Somebody built it long before Ida, burned coconut oil in it, and stopped writing one day.
// Half of it has come down. The steps wind up the outside, and the lamp still stands on top, because it was too heavy for the storms.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore, noise, shoreR } from './island.js';
import { floor, addShade } from './shade.js';
import { addLOD } from './world.js';
import { matter, fieldstone } from './matter.js';
import { boulder, dice } from './rock.js';
import { creeper } from './overgrown.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, sqrt, PI } = Math, TAU = PI * 2, v = (x, y, z) => new V(x, y, z), wrap = a => atan2(sin(a), cos(a)), ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** radius of the tower and of the stairs round it; how high the top is; where the stairs begin, and how far round they go */
const R1 = 2.45, R2 = 3.62, TOP = 6.2, A0 = .25, TURN = 5.75, N = 31, BEARING = -1.93;
export class OldLight {
  constructor(S) {
    this.S = S; let r = shoreR(BEARING) - 34, x = cos(BEARING) * r, z = sin(BEARING) * r; [x, z] = S.flat(x, z, 16, 4.5); this.x = x; this.z = z; let y = -9; for (let i = 0; i < 16; i++) y = max(y, height(x + cos(i * .393) * 3.6, z + sin(i * .393) * 3.6)); this.y = y;
    const G = this.G = new THREE.Group(); G.position.set(x, y, z); S.group.add(G); /* the foot of the stairs looks inland */ this.yaw = atan2(-z, -x) - A0; G.rotation.y = -this.yaw; G.updateMatrixWorld(true);
    const stone = fieldstone(); stone.shadowSide = THREE.DoubleSide; /* thin steps would let the sun through */ const M = (g, m, live) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; G.add(o); if (live) o.userData.live = true; return o; }, near = [M(this.walls(), stone), M(this.steps(), stone), M(this.hut(), stone), M(this.iron(), this.rust = matter('rust', { color: '#6a4a38', roughness: .8, metalness: .25, side: THREE.DoubleSide }, 'q*=.55+.5*b+.3*c;q=mix(q,vec3(.34,.14,.06)*(.6+.8*d),smoothstep(.42,.72,b*.5+c*.5)*.8);', .6, 12))];
    near.push(G.add(creeper([{ at: [0, .2, 0], r: R1 + .05, w: 3.2, h: 5.4, k: 1.6 }, { at: [0, -.1, 0], r: R2 + .02, w: 5.0, h: 1.7, k: 1.1 }, { at: [-5.45, 0, 3.1], n: [-1, 0], w: 2.4, h: 1.2, k: 1.4 }], 31)).children.at(-1));
    this.glass = M(this.lens(), new THREE.MeshPhysicalMaterial({ color: '#a9c4ba', roughness: .12, metalness: 0, vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: .42, depthWrite: false }), 1); this.glass.castShadow = false; near.push(this.glass);
    this.flame = M(new THREE.SphereGeometry(.085, 10, 8).scale(1, 1.9, 1).translate(0, TOP + 1.42, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 3.6, 1.1) }), 1); this.flame.castShadow = false; this.glow = this.shine(); G.add(this.glow); this.lit(false);
    const far = [M(this.plain(), stone)]; addLOD({ x, z, r: 0, near, far, d: 80 }); far[0].visible = false; this.solid(S);
    S.clear(x, z, 9); S.clear(...this.out(-4, 4), 5); S.clear(...this.out(5.5, 1.4), 4); floor(x, z, R2 + .1); floor(...this.out(-3.7, 3.6), 2.1); addShade(x, z, 5.5, .6); S.spot('light', x, z, 24); S.gift('light', 1.35, TOP, -.9, 0, G);
  }
  /** a point of the tower on the map */
  out(x, z) { const c = cos(this.yaw), s = sin(this.yaw); return [this.x + x * c - z * s, this.z + x * s + z * c]; }
  /** how high the stairs are at this angle, nothing where there are none */
  stair(a) { let u = a - A0; u -= Math.floor(u / TAU) * TAU; return u > TURN ? -1 : TOP * min(1, Math.floor(u / TURN * N + 1) / N); }
  /** the wall that is left round the lamp: high towards the sea, broken off everywhere else, open where the stairs arrive */
  rim(a) { const e = wrap(a - A0 - TURN + .24); if (abs(e) < .32) return 0; const d = wrap(a - PI - .5); return .42 + 2.3 * Math.exp(-((d / .72) ** 2)) + .5 * noise(a * 3.1 + 9, 4) - .16; }
  /** rings of stones, each one its own. f(a): how high the wall goes there; side 1 looks out, -1 in */
  ring(R, y0, f, seed, side = 1, lean = .035) {
    const P = [], C = [], q = dice(seed), put = (r, a, y, k) => { P.push(cos(a) * r, y, sin(a) * r); C.push(k[0], k[1], k[2]); }, tri = (l, i, j, k) => { for (const n of side > 0 ? [i, k, j] : [i, j, k]) put(...l[n]); }; let y = y0, row = 0;
    while (y < TOP + 3.4) { const h = q.r(.24, .36), n = Math.round(TAU * R / q.r(.46, .60)), o = q(); for (let i = 0; i < n; i++) { const a0 = (i + o + (q() - .5) * .22) / n * TAU, a1 = a0 + TAU / n * .985, m = (a0 + a1) / 2, t = f(m); if (y > t - .07 || q() < (y > 1 ? .022 : 0)) continue; const Y1 = min(y + h, t), r = R - lean * max(0, y), b = .016 + .062 * q() ** 1.6, g = .012 + .016 * q(), k = .58 + .50 * q(), w = q(), W = side > 0 ? ss(.50, .62, noise(cos(m) * 2.1 + 9, sin(m) * 2.1 + y * .42) * .72 + .28 * noise(m * 9, y * 3)) * ss(.6, 1.8, y) * (.65 + .35 * q()) : 0, /* whitewash, where the rain has left some */ c = [k * (.95 + .13 * w), k * .96, k * (.98 - .15 * w)].map((v, j) => v + ([1.28, 1.26, 1.24][j] - v) * W), d = c.map(v => v * .52), e = side * b, da = .030 / R * 1.3, tw = (q() - .5) * .025;
        const l = [[r - side * .03, a0, y, d], [r - side * .03, a1, y, d], [r - side * .03, a1, Y1, d], [r - side * .03, a0, Y1, d], [r + e + tw, a0 + da, y + g, c], [r + e - tw, a1 - da, y + g, c], [r + e - tw, a1 - da, Y1 - g, c], [r + e + tw, a0 + da, Y1 - g, c]];
        tri(l, 4, 5, 6); tri(l, 4, 6, 7); for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { tri(l, i, j, j + 4); tri(l, i, j + 4, i + 4); } } y += h; row++; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
  }
  /** flat pieces: corners in order, seen from above */
  slabs(L) { const P = [], C = []; for (const [q, k] of L) for (let i = 1; i < q.length - 1; i++) for (const p of [q[0], q[i + 1], q[i]]) { P.push(...p); C.push(...k); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; }
  walls() {
    const low = -1.6, core = this.plain(.075, .42), L = [], q = dice(77), r1 = R1 - .035 * TOP; for (let k = 0; k < 5; k++) { const a = k / 5 * r1, b = (k + 1) / 5 * r1 + .04, n = max(1, k * 6); for (let i = 0; i < n; i++) { const o = q() * .1, a0 = (i + o) / n * TAU + .012 / max(.2, a), a1 = (i + 1 + o) / n * TAU - .012 / max(.2, a), y = TOP + (q() - .5) * .02, m = .62 + .4 * q(), pts = k ? [[a + .012, a0], [a + .012, a1], [b, a1], [b, (a0 + a1) / 2], [b, a0]] : Array.from({ length: 8 }, (_, j) => [b, j / 8 * TAU]); L.push([pts.map(([r, t]) => [cos(t) * r, y, sin(t) * r]).reverse(), [m, m * .97, m * .92]]); } }
    return mergeGeometries([core, this.ring(R1, low, a => TOP + this.rim(a), 5), this.ring(r1 - .50, TOP - .02, a => TOP + this.rim(a), 9, -1, 0), this.ring(R2, low, a => this.stair(a) - .04, 21, 1, 0), this.slabs(L)]);
  }
  /** thirty-one steps, worn in the middle, and the two ends of the ramp */
  steps() {
    const L = [], q = dice(41); for (let i = 0; i < N; i++) { const a = A0 + i / N * TURN, b = A0 + (i + 1) / N * TURN, y = TOP * (i + 1) / N, k = .72 + .34 * q(), c = [k, k * .97, k * .91], d = c.map(v => v * .60), n = 5, r = j => R1 - .10 + (R2 + .07 - R1 + .10) * j / n, dip = j => -.030 * sin(j / n * PI) * (.6 + .8 * q()), top = [], P = (t, R, Y) => [cos(t) * R, Y, sin(t) * R]; const D = Array.from({ length: n + 1 }, (_, j) => dip(j)), lip = a - .022;
      for (let j = 0; j < n; j++) { L.push([[P(lip, r(j + 1), y + D[j + 1]), P(b, r(j + 1), y + D[j + 1] * .4), P(b, r(j), y + D[j] * .4), P(lip, r(j), y + D[j])], c]); L.push([[P(lip + .012, r(j), y - .24), P(lip + .012, r(j + 1), y - .24), P(lip, r(j + 1), y + D[j + 1]), P(lip, r(j), y + D[j])], d]); }
      L.push([[P(lip, r(n), y + D[n]), P(b, r(n), y), P(b, r(n), y - .14), P(lip, r(n), y - .14)], d], [[P(lip, r(n), y - .14), P(b, r(n), y - .14), P(b, r(n), y), P(lip, r(n), y + D[n])], d]); }
    // where the stairs end, high up, the wall shows how thick it was
    const e = A0 + TURN, P = (R, Y) => [cos(e) * R, Y, sin(e) * R]; for (let i = 0; i < 24; i++) for (const j of [0, 1]) { const y = -1.2 + i * .31, m = R1 - .1 + (R2 + .08 - R1) * (.5 + (i % 2 ? .16 : -.16)), r0 = j ? m + .014 : R1 - .1, r1 = j ? R2 + .03 * q() : m - .014, k = .46 + .42 * q(), o = .02 + .05 * q(), D = (R, Y) => { const p = P(R, min(Y, TOP - .03)); return [p[0] - sin(e) * o, p[1], p[2] + cos(e) * o]; }; if (y > TOP - .1) continue; L.push([[D(r0, y + .014), D(r0, y + .296), D(r1, y + .296), D(r1, y + .014)], [k, k * .96, k * .9]]); }
    L.push([[P(R1 - .2, -1.5), P(R1 - .2, TOP - .05), P(R2 - .06, TOP - .05), P(R2 - .06, -1.5)], [.24, .23, .21]]);
    return this.slabs(L);
  }
  /** what is left of the keeper's house: two and a half walls, a hearth, a doorstep; and what fell off the tower */
  hut() {
    const l = [], q = dice(13), st = (x, y, z, w, h, d, ry) => { const k = .60 + .5 * q(), g = boulder(400 + l.length, { detail: 1, n: 8, flat: 1, rough: .03, lo: .80 }).scale(w * .62, h * .62, d * .62).rotateY(ry + (q() - .5) * .10).translate(x, y, z), n = g.index ? g.toNonIndexed() : g; const c = new Float32Array(n.attributes.position.count * 3); for (let i = 0; i < c.length; i += 3) c.set([k, k * .97, k * .91], i); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); l.push(n); }, gy = (x, z) => { const [X, Z] = this.out(x, z); return height(X, Z) - this.y; };
    const wall = (x0, z0, x1, z1, H) => { const L = hypot(x1 - x0, z1 - z0), ry = -atan2(z1 - z0, x1 - x0); for (let r = 0; r < 5; r++) { const n = Math.round(L / .52); for (let i = 0; i < n; i++) { const t = (i + .5 + (r % 2) * .5) / n; if (t > 1.02 || r * .25 > H(t)) continue; const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; st(x, gy(x, z) + .06 + r * .25, z, .56, .30, .42, ry); } } };
    wall(-5.4, 1.7, -5.4, 5.5, t => .55 + .75 * t); wall(-5.4, 5.5, -2.0, 5.5, t => 1.25 - .95 * t); wall(-2.0, 5.5, -2.0, 4.1, t => .30 + .2 * t); wall(-5.4, 1.7, -4.3, 1.7, () => .4); st(-2.9, gy(-2.9, 1.75) + .02, 1.75, 1.2, .22, .5, 0);
    for (let i = 0; i < 26; i++) { const a = PI + .5 + (q() - .5) * 2.4, r = q.r(4.0, 7.4), x = cos(a) * r, z = sin(a) * r, s = q.r(.22, .52) * (1.2 - (r - 4) * .14); st(x, gy(x, z) + s * .16, z, s * 1.2, s * .8, s, q() * 6); } return mergeGeometries(l);
  }
  /** the lamp: a foot of iron, a bowl, eight ribs, half of the little roof */
  iron() {
    const l = [], white = (g, k = 1) => { const n = g.index ? g.toNonIndexed() : g; for (const a of ['uv']) n.deleteAttribute(a); const c = new Float32Array(n.attributes.position.count * 3).fill(k); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); l.push(n); }, bar = (a, b, r, k) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), d.clone().normalize())).translate(...a.clone().add(b).multiplyScalar(.5).toArray()); white(g, k); }, Y = TOP;
    white(new THREE.LatheGeometry([[.46, 0], [.46, .06], [.30, .12], [.16, .26], [.13, .72], [.20, .86], [.52, .93], [.55, .98], [.55, 1.02], [.50, 1.02]].map(p => new THREE.Vector2(...p)), 24).translate(0, Y, 0)); white(new THREE.LatheGeometry([[.02, 1.10], [.16, 1.11], [.23, 1.17], [.25, 1.25], [.22, 1.25], [.15, 1.16], [.02, 1.14]].map(p => new THREE.Vector2(...p)), 20).translate(0, Y, 0), 1.25);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, c = cos(a) * .52, s = sin(a) * .52; if (i !== 5) bar(v(c, Y + 1.0, s), v(c, Y + 2.12, s), .017); else bar(v(c, Y + 1.0, s), v(c * 1.25, Y + 1.45, s * 1.22), .017); } for (const y of [1.0, 2.12]) white(new THREE.TorusGeometry(.52, .022, 6, 30).rotateX(PI / 2).translate(0, Y + y, 0));
    white(new THREE.ConeGeometry(.64, .46, 22, 3, true, .9, TAU * .74).translate(0, Y + 2.36, 0)); white(new THREE.SphereGeometry(.07, 10, 8).translate(0, Y + 2.64, 0)); bar(v(0, Y + 2.6, 0), v(.05, Y + 3.25, .02), .013); bar(v(-.24, Y + 3.02, .02), v(.34, Y + 3.03, .02), .010);
    white(new THREE.PlaneGeometry(.17, .15).translate(-.30, Y + 3.02, .02)); return mergeGeometries(l);
  }
  /** rings of thick glass, as they were ground for lighthouses; two panes are gone */
  lens() { const l = [], paint = (g, k) => { const n = g.toNonIndexed(); n.deleteAttribute('uv'); const c = new Float32Array(n.attributes.position.count * 3).fill(k); n.setAttribute('color', new THREE.BufferAttribute(c, 3)); return n; }; for (let i = 0; i < 9; i++) { const y = 1.12 + i * .11, u = (i - 4) / 4.4, r = .40 * sqrt(1 - u * u * .42); l.push(paint(new THREE.CylinderGeometry(r - .045, r, .095, 26, 1, true, .3, TAU * (i > 5 ? .70 : .92)).translate(0, TOP + y, 0), .7 + .06 * i)); } return mergeGeometries(l); }
  /** the tower from far away: the same outline in a few pieces */
  plain(e = 0, dark = 1) { const P = [], C = [], n = e ? 64 : 30, q = dice(3), quad = (a, b, c, d, k) => { for (const p of [a, c, b, a, d, c]) { P.push(...p); C.push(k, k * .97, k * .91); } }, at = (a, r, y) => [cos(a) * r, y, sin(a) * r]; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, s = max(-1.5, this.stair((a + b) / 2) - e * .7), t = TOP + max(0, this.rim((a + b) / 2) - e * .4), t2 = TOP + max(0, this.rim((a + b) / 2 + TAU / n) - e * .4), k = (.62 + .12 * q()) * dark, R1_ = R1 - e, R2_ = R2 - e; quad(at(a, R2_, -1.5), at(b, R2_, -1.5), at(b, R2_, s), at(a, R2_, s), k); quad(at(a, R1_, s), at(b, R1_, s), at(b, R1_ - .035 * t, t), at(a, R1_ - .035 * t, t), k * .95); quad(at(a, R1_, s), at(a, R2_, s), at(b, R2_, s), at(b, R1_, s), k * 1.15); quad(at(a, R1 - .7 + e, t), at(a, R1_ - .3, t), at(b, R1_ - .3, t), at(b, R1 - .7 + e, t), k * 1.15); if (e && abs(t - t2) > .01) for (const w of [0, 1]) { const l = [at(b, R1 - .70 + e, min(t, t2)), at(b, R1 - .27 - e, min(t, t2)), at(b, R1 - .27 - e, max(t, t2)), at(b, R1 - .70 + e, max(t, t2))]; w ? quad(l[0], l[1], l[2], l[3], k * 1.5) : quad(l[3], l[2], l[1], l[0], k * 1.5); } quad(at(b, R1 - .7 + e, TOP), at(a, R1 - .7 + e, TOP), at(a, R1 - .7 + e, t), at(b, R1 - .7 + e, t), k * .7); }
    if (!e) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = (i + 1) / 6 * TAU; quad(at(a, .5, TOP), at(b, .5, TOP), at(b, .5, TOP + 2.2), at(a, .5, TOP + 2.2), .32); quad(at(a, .6, TOP + 2.2), at(b, .6, TOP + 2.2), at(b, .02, TOP + 2.7), at(a, .02, TOP + 2.7), .3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; }
  /** a light that is seen from the other end of the island */
  shine() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [t, a] of [[0, 1], [.06, .85], [.16, .30], [.42, .08], [1, 0]]) g.addColorStop(t, `rgba(255,214,140,${a})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: new THREE.Color(3.4, 1.75, .6), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); m.position.set(0, TOP + 1.46, 0); m.userData.live = true; m.frustumCulled = false; m.renderOrder = 6; /* after the sea */ return m; }
  lit(on) { this.on = !!on; this.flame.visible = this.glow.visible = this.on; }
  // ---- to walk on, and not through ----
  solid(S) {
    const put = (a, r, k) => { const [x, z] = this.out(cos(a) * r, sin(a) * r); S.solids.push({ x, z, r: k, h: 3 }); }; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; let u = a - A0; u -= Math.floor(u / TAU) * TAU; if (u > .12 && u < TURN + .06) put(a, R2 + .10, .20); if (abs(wrap(a - A0 - TURN + .24)) > .24) put(a, R1 - .34, .24); } for (const r of [2.75, 3.1, 3.45]) put(A0 + TURN + .02 + .10, r, .10);
    for (const [x, z] of [[-5.4, 1.9], [-5.4, 2.5], [-5.4, 3.1], [-5.4, 3.7], [-5.4, 4.3], [-5.4, 4.9], [-5.4, 5.5], [-4.8, 5.5], [-4.2, 5.5], [-3.6, 5.5], [-3.0, 5.5], [-2.4, 5.5], [-2, 5.5], [-2, 4.9], [-2, 4.3], [-4.8, 1.7], [0, 0]]) { const [X, Z] = this.out(x, z); S.solids.push({ x: X, z: Z, r: x || z ? .30 : .48, h: 2 }); }
  }
  step(x, z, h) { const dx = x - this.x, dz = z - this.z, r = hypot(dx, dz); if (r > R2 + .12) return h; if (r < R1 - .12) return this.y + TOP; let a = atan2(dz, dx) - this.yaw, s = this.stair(a); if (s < 0) return h; let u = a - A0; u -= Math.floor(u / TAU) * TAU; /* a slope for her feet: no jolt at every step */ return max(h, this.y + TOP * min(1, (u / TURN * N + .75) / N)); }
  update(dt, t, me, night) {
    if (!this.on) return; const f = 1 + .06 * sin(t * 9.1) + .05 * sin(t * 23.7), k = .25 + .75 * night, d = hypot(me.x - this.x, me.z - this.z); this.flame.scale.set(f, 1 / f + .1 * sin(t * 13), f); this.glow.scale.setScalar((2.6 + d * .07) * f * (.30 + .70 * night)); this.glow.material.opacity = k; this.glow.updateMatrix(); this.flame.updateMatrix();
  }
}
