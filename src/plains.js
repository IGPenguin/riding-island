// Life on the plains: five herds of oxen and nine of goats that belong to nobody. A herd grazes, lies down, and after a while walks on to the next good place,
// so that hardly any stretch of grass stays empty. From some seventy metres on they are drawn all together, as small simple shapes that still walk and graze.
import { topple, limp } from './topple.js';
import * as THREE from 'three';
import { VENOM } from './archery.js';
import { height, offshore, fresh, share, noise, smooth as ss, sky, CONE, TEMPLE, CAVE } from './island.js';
import { grassAt } from './world.js';
import { Ox } from './ox.js';
import { rough } from './see.js';
import { hidden } from './ridge.js';
import { Flock, egret } from './birds.js';
import { steer, flare } from './flocks.js';
import { carrion } from './animals.js';
import { ROPED } from './cattle.js';
const V = THREE.Vector3, { sin, cos, abs, min, max, hypot, atan2, PI } = Math, { damp, clamp, lerp } = THREE.MathUtils, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), wrap = a => atan2(sin(a), cos(a)), pick = l => l[(rnd() * l.length) | 0], fr = x => x - Math.floor(x);
/** how many in each herd of oxen, of goats; metres from which the simple shapes take over, and from which there is nothing; seconds a herd stays in one place */
export const OXEN = [7, 5, 6, 6, 5], GOATS = [5, 4, 5, 4, 5, 4, 4, 5, 4], FAR = { ox: 78, goat: 72 }, END = 400, STAY = [100, 260];
/** wild goats of the plains have numbers from here on. They are not saved unless they become hers */
export const WILD = 5001;
/** arrows until it falls: a cow, a bull; days until its place in the herd is filled again */
const HITS = [3, 5], AGAIN = 3;
const clear = (x, z) => offshore(x, z) < -18 && fresh(x, z) > 4 && hypot(x, z) > CONE.R + 6 && hypot(x - TEMPLE.x, z - TEMPLE.z) > 42 && hypot(x - CAVE.x, z - CAVE.z) > 40;
/** all animals of one kind that are far away, in two drawings: one with the nose in the grass, one with the head up */
class Distant {
  constructor(shapes, n, group) {
    this.M = shapes.map(g => { const m = new THREE.InstancedMesh(g, Distant.mat ??= mat(), n); m.frustumCulled = false; m.receiveShadow = false; m.castShadow = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, new THREE.Color()); m.instanceColor.setUsage(THREE.DynamicDrawUsage); const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('seed', a); m.count = 0; m.userData.asIs = 1; group.add(m); return { m, a, n: 0 }; }); this.max = n; this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ';
  }
  begin() { for (const q of this.M) q.n = 0; }
  put(A, u) { const q = this.M[A.eat > .5 && A.v < .4 ? 0 : 1], i = q.n; if (i >= this.max) return; q.n++; const S = A.root.scale.x, o = this.o; o.position.set(A.pos.x, height(A.pos.x, A.pos.z) - (A.lie > .5 ? A.rig.lie * S : 0), A.pos.z); o.rotation.set((A.gp || 0) * .9, A.yaw, 0); o.scale.setScalar(S); o.updateMatrix(); q.m.setMatrixAt(i, o.matrix); q.m.setColorAt(i, u.uA.value); A.wf = ((A.wf || 0) + min(.05, 1 / 60) * A.v * 5.4 / Math.sqrt(S)) % 6.2832; q.a.setXYZ(i, A.wf, min(.62, A.v * .5), u.uK.value.y > .5 && u.uK.value.y < 2.5 ? .55 : 0); }
  done() { for (const q of this.M) { q.m.count = q.n; q.m.visible = q.n > 0; if (q.n) q.m.instanceMatrix.needsUpdate = q.m.instanceColor.needsUpdate = q.a.needsUpdate = true; } }
}
const mat = () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 seed;attribute vec4 own;varying vec4 vOwn;varying vec3 vPt;varying float vWh;').replace('#include <begin_vertex>', 'vec3 transformed=position;vOwn=own;vPt=position+seed.x*0.;vWh=seed.z;transformed.z+=sin(seed.x+(position.x*position.z>0.?0.:3.1416))*seed.y*max(0.,.42-position.y)*1.1;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vOwn;varying vec3 vPt;varying float vWh;').replace('#include <color_fragment>', '#include <color_fragment>\n{float q=sin(vPt.z*12.+2.)*sin(vPt.y*15.+1.)+.5*sin(vPt.z*27.+vPt.y*19.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.50,.41),step(.01,vWh)*smoothstep(0.,.2,q-.55+vWh));}diffuseColor.rgb=mix(diffuseColor.rgb,vOwn.rgb,vOwn.w);'); }; m.customProgramCacheKey = () => 'distant'; return m; };
/** the simple shape: the real body in this very pose, with few triangles */
function still(A) {
  A.root.updateMatrixWorld(true); A.mesh.skeleton.update(); const g = A.rig.body(A.kind, 0, A.horned), [a, n] = g.userData.dark, I = rough(g, Array.from(g.index.array.slice(a, a + n)), .085), at = new Map(), P = [], C = [], O = [], X = [], p = new V(), pos = g.attributes.position, K = g.attributes.kind;
  for (const i of I) { let k = at.get(i); if (k === undefined) { at.set(i, k = P.length / 3); A.mesh.applyBoneTransform(i, p.fromBufferAttribute(pos, i)); P.push(p.x, p.y, p.z); const y = pos.getY(i), t = K.getX(i), s = t === 1 ? lerp(.55, .95, ss(.12, .42, y)) : t === 0 ? lerp(.62, .98, ss(.34, .50, y)) : .82; C.push(s, s, s); if (t === 5) O.push(.42, .36, .28, 1); else if (t === 6 || t === 8) O.push(.03, .025, .02, 1); else O.push(0, 0, 0, 0); } X.push(k); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); o.setAttribute('own', new THREE.Float32BufferAttribute(O, 4)); o.setIndex(X); o.computeVertexNormals(); return o;
}
export class Plains {
  constructor(s) { this.s = s; this.H = []; this.oxen = []; this.t = 0; this.F = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.sp = new THREE.Sphere(new V(), 1.6); this.v = new V(); this.drove = 0; }
  get c() { return this.s.c; }
  // ---- where there is grass, room and level ground ----
  survey() {
    const L = this.P = [], trees = this.c.solids.filter(o => o.r > 0); for (let x = -760; x <= 760; x += 24) for (let z = -760; z <= 760; z += 24) { const X = x + rr(-7, 7), Z = z + rr(-7, 7); if (offshore(X, Z) > -34 || !clear(X, Z) || fresh(X, Z) < 12 || share('jungle', X, Z) > .35 || share('dune', X, Z) > .75) continue; let lo = 1e9, hi = -1e9, gr = 0; for (let k = 0; k < 8; k++) { const a = k * .785, r = k % 2 ? 7 : 12, px = X + cos(a) * r, pz = Z + sin(a) * r, h = height(px, pz); lo = min(lo, h); hi = max(hi, h); gr += grassAt(px, pz) / 8; } if (hi - lo > 6.5 || gr < .22) continue; const n = trees.filter(o => abs(o.x - X) < 11 && abs(o.z - Z) < 11).length; if (n > 6) continue; L.push({ x: X, z: Z, q: gr - (hi - lo) * .06 - n * .05 }); }
  }
  /** the way there on dry land: no water, no volcano in between */
  way(a, b) { const l = hypot(b.x - a.x, b.z - a.z), n = Math.ceil(l / 9); for (let i = 1; i < n; i++) { const x = lerp(a.x, b.x, i / n), z = lerp(a.z, b.z, i / n); if (!clear(x, z)) return false; } return true; }
  /** metres to whoever else lives near a place */
  room(p, but) { let d = 1e9; for (const h of this.H) if (h !== but) d = min(d, hypot((h.to || h).x - p.x, (h.to || h).z - p.z)); for (const q of this.old) d = min(d, hypot(q.x - p.x, q.z - p.z)); return d; }
  /** not on her doorstep */
  mine(p) { const s = this.s; return s.builds.some(b => hypot(b.x - p.x, b.z - p.z) < 34) || s.ranch.segs.some(q => hypot(q.a.x - p.x, q.a.z - p.z) < 30); }
  build() {
    const own = this.saved?.o || [], gone = this.saved?.d || [], day = this.s.diary?.page.n || 0, away = new Set([...own.map(q => q[0]), ...gone.filter(q => day - q[1] < AGAIN).map(q => q[0])]); this.lost = gone.filter(q => day - q[1] < AGAIN); this.mineH = [];
    const s = this.s, c = this.c, A = c.animals(); this.survey(); this.old = [...A.goats.filter(g => g.id < WILD && !g.friend && !g.pen).map(g => ({ x: g.home.x, z: g.home.z })), ...c.herd().filter(h => h.wild).map(h => ({ x: h.pos.x, z: h.pos.z }))]; const me = c.me(), P = this.P.filter(p => hypot(p.x - me.x, p.z - me.z) > 38 && !this.mine(p)); if (!P.length) return;
    // each new herd goes where the island is emptiest
    const place = (ox) => { let b = P[0], m = -1e9; for (const p of P) { const d = min(230, this.room(p)) + p.q * (ox ? 34 : 16) + rnd() * 14; if (d > m) { m = d; b = p; } } return b; }, n = max(OXEN.length, GOATS.length); let id = WILD; const had = new Set([...A.goats.map(g => g.id), ...(s.standing?.barter.yard.sold || [])]); /* those that went away with a sail do not come back wild */
    for (let i = 0; i < n; i++) {
      if (OXEN[i]) { const p = place(1), h = { k: 'ox', i, x: p.x, z: p.z, L: [], t: rr(...STAY) * .6, run: 0, dir: 0, push: 0 }; this.H.push(h); for (let j = 0; j < OXEN[i]; j++) { const n_ = 101 + i * 20 + j; if (away.has(n_)) continue; const kid = j >= OXEN[i] - (i % 2 ? 1 : 2), o = this.make({ id: n_, g: null, sex: j ? 'f' : 'm', age: kid ? j % 2 : 3 }); o.pos.set(h.x + rr(-8, 8), 0, h.z + rr(-8, 8)); h.L.push(o); } this.spread(h, 1); }
      if (GOATS[i]) { const p = place(0), h = { k: 'goat', i, x: p.x, z: p.z, ids: [], t: rr(...STAY), run: 0 }; this.H.push(h); for (let j = 0; j < GOATS[i]; j++) { const k = id++, r = q => fr(sin(k * 12.9898 + q * 78.233) * 43758.5453), g = (a, q, v) => r(q) < v ? a + 'n' : 'nn'; h.ids.push(k); if (had.has(k)) continue; A.addGoat({ id: k, sex: j === 1 ? 'm' : 'f', g: { W: g('W', 1, .35), B: g('B', 2, .4), S: g('S', 3, .4), P: g('P', 4, .25) }, age: j === GOATS[i] - 1 ? 1 : 3, x: p.x + rr(-7, 7), z: p.z + rr(-7, 7) }); } }
    }
    for (const [k, x, z, sex, age, ...q] of own) { const o = this.make({ id: k, g: q[3] ? { a: q[3], b: q[4] } : null, sex: sex ? 'm' : 'f', age: q[0] ?? (age ? 3 : 0), dam: q[5] | 0, sire: q[6] | 0 }); o.pos.set(x, 0, z); this.s.cattle.unpack(o, q); this.keep(o, 1); } for (const o of this.oxen) if (o.dam) o.mum = this.oxen.find(m => m.id === o.dam);
    A.oxen = this.oxen; this.birds(A.group); this.kin(); this.shapes(A.group);
  }
  make(q) { const o = new Ox(q); o.env = this.s.ranch; o.home = new V(); o.goal = null; this.oxen.push(o); this.c.animals().group.add(o.root); return o; }
  data() { const n = v => +v.toFixed(1); return { o: this.mineH.flatMap(h => h.L).filter(o => !o.dead).map(o => [o.id, n(o.pos.x), n(o.pos.z), o.sex === 'm' ? 1 : 0, o.kid ? 0 : 1, ...this.s.cattle.pack(o)]), d: this.lost }; }
  /** it is behind her fence now: hers. Those that live in one pen are a herd of their own */
  keep(o, quiet) {
    const s = this.s, id = s.ranch.pen(o.pos), at = o.pos; for (const h of this.H) { const i = h.k === 'ox' ? h.L.indexOf(o) : -1; if (i >= 0) h.L.splice(i, 1); } let h = this.mineH.find(h => id ? h.pen === id : !h.pen && hypot(h.x - at.x, h.z - at.z) < 25); if (!h) { h = { k: 'ox', own: 1, i: 9, x: at.x, z: at.z, L: [], t: 1e9, run: 0, dir: 0, pen: id }; this.mineH.push(h); this.H.push(h); } h.L.push(o); o.friend = true; o.mad = null; o.spot.copy(o.pos); if (quiet) return; s.dirty = true; s.log('ox');
    if (!s.flags.oxmine) { s.flag('oxmine'); setTimeout(() => this.c.toast('In, and the gate is shut. I seem to keep cattle now.', 3600), 600); s.deeds.hit('cattle'); } s.save();
  }
  /** the small far shapes are cast from real animals: one grazing, one that looks up */
  shapes(group) {
    const o = this.oxen[1], g = this.c.animals().goats.find(g => !g.kid && g.horned && g.sex === 'f') || this.c.animals().goats.find(g => !g.kid), cast = (A, eat) => { const at = A.pos.clone(), y = A.yaw, p = this.P[0]; A.pos.set(p.x, 0, p.z); A.fresh = true; A.act = null; A.actT = 99; for (let i = 0; i < 70; i++) { A.t += 1 / 30; A.eatW = eat; A.eatT = 9; A.lookW = 0; A.lookT = 9; A.lieW = 0; A.stir(1 / 30, 0, null, false, 99, at, null, true); } const s = still(A); A.pos.copy(at); A.yaw = y; A.fresh = true; return s; }; this.D = { ox: new Distant([cast(o, 1), cast(o, 0)], this.oxen.length + 14, group), goat: new Distant([cast(g, 1), cast(g, 0)], 80, group) };
  }
  /** goats may have been tamed, shot or grown up since: who is still in the herd, and who leads it */
  kin() { const G = this.c.animals().goats, by = new Map(G.map(g => [g.id, g])); for (const h of this.H) if (h.k === 'goat') { const L = h.L = h.ids.map(i => by.get(i)).filter(g => g && !g.friend && !g.pen && !g.lead && !g.dead); h.chief = L.find(g => !g.kid) || null; for (const g of L) { g.chief = g === h.chief ? null : h.chief; if (!h.set && g === h.chief) g.home.set(h.x, 0, h.z); } h.set = 1; } }
  /** everybody gets a place of his own in the herd */
  spread(h, k = 1) { h.L.forEach((o, i) => { const mum = o.kid && h.L.find((q, j) => j > 0 && !q.kid && (j + i) % 3 === 0); const a = i * 2.39996 + h.i + rr(-.4, .4), r = (3.0 + 3.1 * Math.sqrt(i)) * k * rr(.8, 1.3); if (mum) o.spot.set(mum.spot.x + rr(-2, 2), 0, mum.spot.z + rr(-2, 2)); else o.spot.set(h.x + cos(a) * r, 0, h.z + sin(a) * r); }); }
  // ---- once every frame ----
  update(dt, t) {
    const s = this.s, c = this.c, cam = c.camera, e = cam.position, me = c.me(), mv = c.mover(), sp = hypot(mv.x, mv.z), foot = c.mode() === 'walk', on = c.playing() && !s.rest; if (!this.D) return; this.F.setFromProjectionMatrix(this.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); if ((this.t -= dt) < 0) { this.t = 1; this.kin(); this.slow(me); }
    const D = this.D, night = sky.uNight.value > .55, seen = (p, d) => { this.sp.center.set(p.x, p.y + 1, p.z); return this.F.intersectsSphere(this.sp) && !hidden(p.x, p.y + 2.2, p.z, d, 1.4); }; D.ox.begin(); D.goat.begin();
    for (const h of this.H) { if (h.k !== 'ox' || !h.L.length) continue; this.herd(h, dt, me, mv, sp, foot, on);
      for (const o of h.L) {
        const d = hypot(o.pos.x - e.x, o.pos.z - e.z); o.night = night; if (o.dead) { this.lies(o, h, dt, d); continue; } if (d > 150 && (o.skip = (o.skip || 0) + dt) < .16) { if (d < END && seen(o.pos, d)) D.ox.put(o, o.fur); continue; } const T = min(.3, d > 150 ? o.skip : dt); o.skip = 0; const vis = d < FAR.ox && (d < 5 || seen(o.pos, d)); o.step(T, me, sp, foot, h, vis); if (d < 70) this.solid(o, h); if (!vis) { o.root.visible = false; if (d >= FAR.ox && d < END && seen(o.pos, d)) D.ox.put(o, o.fur); } else { o.lod(d); const near = d < 30; if (o.arr) for (const q of o.arr) q.visible = true; if (near !== o.near) { o.near = near; o.mesh.castShadow = near; } } if (d < 4.5 + 2) this.bump(o, me, foot);
      } }
    for (const g of c.animals().goats) { if (g.dead) continue; const d = hypot(g.pos.x - e.x, g.pos.z - e.z); if (d >= FAR.goat && d < END && seen(g.pos, d)) D.goat.put(g, g.fur); } D.ox.done(); D.goat.done(); this.fly(dt, t, e, me, sp);
  }
  /** what the herd does as one: it moves on, it runs, it has had enough of her */
  herd(h, dt, me, mv, sp, foot, on) {
    const s = this.s, c = this.c; let x = 0, z = 0, dm = 1e9, w = null; for (const o of h.L) { x += o.pos.x / h.L.length; z += o.pos.z / h.L.length; const d = hypot(o.pos.x - me.x, o.pos.z - me.z); if (d < dm) { dm = d; w = o; } } const bull = h.L.find(o => o.sex === 'm' && !o.kid && !o.dead), vis = on && w.root.visible;
    if (h.drive > 0) { h.drive -= dt; h.x = x; h.z = z; if (h.drive <= 0) { this.spread(h, 1); h.t = rr(...STAY); h.gate = null; } }
    if (h.run > 0) {
      if (bull?.mad?.hot) this.bull(h, bull, dt, me, mv, sp, foot); h.x = x; h.z = z; h.run -= dt; for (const k of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, PI]) { const a = h.dir + k; if (clear(x + sin(a) * 20, z + cos(a) * 20) && clear(x + sin(a) * 9, z + cos(a) * 9)) { h.dir += clamp(k, -1, 1) * min(1, dt * 3); break; } } if (dm < 60 && (this.rum = (this.rum || 0) - dt) < 0) { this.rum = rr(.045, .10); c.sound.hoof('grass', 5, .7 * (1 - dm / 60) ** 1.5); const o = pick(h.L); if (o.root.visible && rnd() < .5) c.fx.dust(o.pos.x, o.pos.y, o.pos.z, { x: -sin(h.dir), z: -cos(h.dir) }, 3); } if (h.run <= 0) { this.spread(h, 1.1); h.t = rr(...STAY); h.go = 0; h.to = null; for (const o of h.L) { o.eatW = 0; o.eatT = rr(2, 6); } }
    } else {
      // somebody on a horse right behind them, and in no hurry: they walk ahead. Near an open gate they see it too
      if (on && !foot && sp > .4 && sp < 5.2 && dm < 9.5 && h.L.some(o => !o.lead)) { const a = atan2(x - me.x, z - me.z); if (cos(a - atan2(mv.x, mv.z)) > .2 || dm < 5) { if (!(h.drive > 0)) { h.dir = a; if (!s.flags.drove && h.L.length > 2) { s.flag('drove'); c.toast('They walk when I walk. If there were an open gate in front of them…', 4200); } } h.drive = 1.6; h.go = 0; h.to = null; h.dir += wrap(a - h.dir) * min(1, dt * 1.6); h.dv = clamp(sp, .9, 2.5); if ((h.gt = (h.gt || 0) - dt) < 0) { h.gt = .5; const F = s.knack.fold({ x, z }); h.gate = F?.id && hypot(F.x - x, F.z - z) < 17 && cos(atan2(F.x - x, F.z - z) - h.dir) > .1 ? p => s.knack.way(p, F, this.v2 ??= new V()) : null; } } }
      // a horse at a run, somebody who runs at them, thunder
      const st = foot ? (s.agility?.stealth() ?? 1) : 1;
      if (!h.own && on && sp > (foot ? 3.4 : 5.2) && dm < (foot ? 6 * st : 13)) { const ax = x - me.x, az = z - me.z, l = hypot(ax, az) || 1; if ((ax * mv.x + az * mv.z) / l / sp > .3 || dm < 4 * st) this.bolt(h, atan2(ax, az), rr(4.5, 7)); } if (h.fr > 0) h.fr -= dt;
      if (h.go) { const d = hypot(h.to.x - h.x, h.to.z - h.z); if (d < 1.5) { h.go = 0; h.to = null; h.t = rr(...STAY); this.spread(h); } else if (hypot(x - h.x, z - h.z) < 13) { h.x += (h.to.x - h.x) / d * .95 * dt; h.z += (h.to.z - h.z) / d * .95 * dt; const a = atan2(h.to.x - h.x, h.to.z - h.z); h.L.forEach((o, i) => { const b = (i ? 1.5 + i * 1.9 : 7), q = sin(i * 2.4 + 1) * 1.7; /* a cow leads, the bull comes last */ const k = i === 0 ? 1.5 + h.L.length * 1.9 : b; o.spot.set(h.x - sin(a) * k + cos(a) * q, 0, h.z - cos(a) * k - sin(a) * q); }); } }
      if (vis && bull && !h.own && !(h.drive > 0)) this.bull(h, bull, dt, me, mv, sp, foot);
    }
    // they look up, one after the other, when somebody comes
    if (vis && !h.own && dm < 22 && !(h.known > 0)) { h.known = 40; for (const o of h.L) if (!o.lieW) o.up_ = rr(.1, 1.6); if (!s.flags.oxen && dm < 45) { s.flag('oxen'); c.toast('Oxen. The ship must have carried their grandmothers.', 3600); } } h.known = (h.known || 0) - dt; for (const o of h.L) if (o.up_ > 0 && (o.up_ -= dt) <= 0) { o.eatW = 0; o.eatT = rr(3, 7); o.lookW = null; o.lookT = 3.5; }
    if (vis && (h.moo = (h.moo ?? rr(4, 25)) - dt) < 0) { h.moo = rr(18, 55); const o = pick(h.L), [v, p, f] = s.dogs.ear(o.pos); o.bl = .85; c.sound.moo(v, p, f, o.kid ? 1.9 : o.sex === 'm' ? .8 : 1); }
    if (!foot && on && dm < 30) { const n = h.L.filter(o => o.v > 1).length; if (n > 3) { this.drove += hypot(x - (h.cx ?? x), z - (h.cz ?? z)); if (this.drove > 160) s.deeds.hit('drover'); } } h.cx = x; h.cz = z;
  }
  bolt(h, dir, T, now) { const s = this.s, c = this.c; if (h.own || !h.L.length || h.run > 0 || h.fr > 0 && !now) return; h.drive = 0; h.run = T; h.fr = T + 5; h.dir = dir; h.go = 0; h.to = null; for (const o of h.L) { if (!o.hurt || o.sex !== 'm') o.mad = null; o.rest = 0; } const [v, p, f] = s.dogs.ear(h.L[0].pos); c.sound.moo(v, p, f, .9); if (!s.flags.stampede && v > .3) { s.flag('stampede'); c.toast('There they go. I can feel it in my teeth.', 2800); } }
  /** something loud, or a stone */
  scare(p, r = 40) { for (const h of this.H) if (h.k === 'ox' && hypot(h.x - p.x, h.z - p.z) < r) this.bolt(h, atan2(h.x - p.x, h.z - p.z), rr(4, 7)); }
  /** a bull has an opinion about people on foot. First he says so, then he comes, and stops one step short */
  bull(h, o, dt, me, mv, sp, foot) {
    const c = this.c, s = this.s, d = hypot(o.pos.x - me.x, o.pos.z - me.z), m = o.mad, st = foot ? (s.agility?.stealth() ?? 1) : 1, say = (k, a, b) => { if (!s.flags[k]) { s.flag(k); c.toast(a, 3000); } else if (b && rnd() < .5) c.toast(b, 2200); }; h.peace = (h.peace || 0) - dt;
    if (!m) { if (foot && d < 7.5 * st && h.peace < 0 && (o.mt = (o.mt || 0) + dt) > .8) { o.mt = 0; o.mad = { k: 'warn', t: 0, hot: h.bluff > c.time() && rnd() < .65 ? 1 : 0 }; /* he has told her once already */ o.rest = 0; c.sound.snort(); say('bull1', 'The big one has stopped eating. I think that is about me.'); } return; }
    if (m.k === 'warn') { if ((m.d = (m.d || 0) - dt) < 0) { m.d = rr(.7, 1.1); const S = o.root.scale.x; c.fx.dust(o.pos.x + sin(o.yaw) * .35 * S, o.pos.y, o.pos.z + cos(o.yaw) * .35 * S, { x: -sin(o.yaw), z: -cos(o.yaw) }, 2); c.sound.burst(240, .14, .22, 'lowpass', 1, 120); } if (d > 9.5 || !foot) { o.mad = null; h.peace = 8; } else if (m.t > 1.6 && d < 4.2 || m.t > 5 && d < 7 || m.t > 1 && sp > 3 && d < 7) { m.k = 'go'; m.t = 0; c.sound.moo(.9, 0, .2, .72); } }
    else if (m.k === 'go') { if (m.hot && !m.told && d < 11) { m.told = 1; c.sound.moo(1, 0, .2, .66); c.toast('He is not going to stop this time. Aside!', 2000); } if (m.hot && d < 5.5) m.line ??= atan2(me.x - o.pos.x, me.z - o.pos.z); /* too heavy to turn now */ if (m.line !== undefined) { o.yaw = m.line; if (m.hot && (me.x - o.pos.x) * sin(m.line) + (me.z - o.pos.z) * cos(m.line) < -1.5) { m.hot = 0; m.got = 1; m.k = 'stop'; m.t = 0; c.sound.snort(); return; } } if (m.hot && d < 2.1) { /* this time he does not stop */ m.hot = 0; if (s.bonk.floor(o.pos, .24, 7)) { m.got = 1; c.jolt?.(.5); c.input.rumble(1, 300); if (!s.vitals.dying) c.toast('Ow. All right. I had that coming.', 3000); } } if (d < (m.hot ? 0 : 2.5) || m.t > 3.2) { m.k = 'stop'; m.t = 0; o.act = { k: 'shake', t: 0, len: .9, s: 1 }; c.sound.snort(); if (d < 4 && !m.got) { c.jolt?.(.3); c.input.rumble(.7, 180); h.bluff = c.time() + 300; say('bull2', 'One step short. That was a warning, I think.', 'All right. All right. I’m going.'); } } }
    else if (m.t > 1.8) { o.mad = null; h.peace = 45; }
  }
  /** once a second: is it time to move on? */
  slow(me) {
    const day = this.s.diary.page.n; for (const o of [...this.oxen]) if (!o.dead && !o.friend && (o.pen = this.s.ranch.pen(o.pos))) { const q = this.s.ranch.segs.some(q => q.gate && q.open && hypot(q.G.position.x - o.pos.x, q.G.position.z - o.pos.z) < 18); if (!q) this.keep(o); }
    for (const o of this.oxen) if (o.friend && !o.dead && !o.lead) { const id = this.s.ranch.pen(o.pos), h = this.mineH.find(h => h.L.includes(o)); if (!h || (id ? h.pen !== id : h.pen || h.L.length > 1 && hypot(h.x - o.pos.x, h.z - o.pos.z) > 30)) { this.keep(o, 1); this.s.dirty = true; } }
    for (const h of this.mineH) { const P = h.pen && this.s.ranch.penOf(h.pen); if (h.L.length && !(h.drive > 0)) { if (!h.pen && h.L.length === 1 && !h.L[0].lead) { h.x = h.L[0].pos.x; h.z = h.L[0].pos.z; h.size = 5; } if (P) { h.x = P.x; h.z = P.z; h.size = min(9, Math.sqrt(P.area) * .36); } } } this.lost = this.lost.filter(q => day - q[1] < AGAIN);
    for (const h of this.H) { if (h.own || !(h.L?.length) || h.run > 0 || h.drive > 0 || h.go || (h.t -= 1) > 0) continue; const k = h.k === 'ox', L = this.P.map(p => ({ p, d: hypot(p.x - h.x, p.z - h.z) })).filter(q => q.d > 34 && q.d < (k ? 130 : 95) && !this.mine(q.p) && hypot(q.p.x - me.x, q.p.z - me.z) > 14).map(q => ({ ...q, v: min(110, this.room(q.p, h)) * .5 + q.p.q * 20 + rnd() * 26 })).sort((a, b) => b.v - a.v); const to = L.slice(0, 5).find(q => this.way(h, q.p))?.p; h.t = 30; if (!to || k && sky.uNight.value > .55) continue; if (k) { h.to = to; h.go = 1; for (const o of h.L) o.rest = 0; } else { h.x = to.x; h.z = to.z; h.t = rr(...STAY); for (const g of h.L) g.home.set(h.x + rr(-4, 4), 0, h.z + rr(-4, 4)); } }
    for (const h of this.H) if (h.k === 'ox' && h.L.length && !h.go && !(h.run > 0) && !(h.drive > 0) && rnd() < .05) { const o = pick(h.L), a = rr(0, 6.28), r = h.own ? rr(0, h.size || 6) : rr(2, 11); if (o.kid && o.mum && !o.mum.dead && h.L.includes(o.mum)) { o.spot.set(o.mum.pos.x + rr(-1.6, 1.6), 0, o.mum.pos.z + rr(-1.6, 1.6)); continue; } if (!(o.rest > 0)) o.spot.set(h.x + cos(a) * r, 0, h.z + sin(a) * r); }
    for (const h of this.H) if (h.k === 'ox') h.near = hypot(h.x - me.x, h.z - me.z) < 110 ? this.c.solids.filter(o => o.r > 0 && abs(o.x - h.x) < 30 && abs(o.z - h.z) < 30) : null;
  }
  /** trees, rocks, and each other */
  solid(o, h) {
    const p = o.pos, R = .32 * o.root.scale.x; for (const q of h.near || []) { const dx = p.x - q.x, dz = p.z - q.z, r = (q.r0 ?? q.r) + R; if (abs(dx) > r || abs(dz) > r) continue; const d = hypot(dx, dz) || .01; if (d < r) { p.x += dx / d * (r - d); p.z += dz / d * (r - d); } }
    for (const q of h.L) { if (q === o) continue; const dx = p.x - q.pos.x, dz = p.z - q.pos.z, r = (R + .32 * q.root.scale.x) * 1.35; if (abs(dx) > r || abs(dz) > r) continue; const d = hypot(dx, dz) || .01; if (d < r) { const k = (r - d) * (o.v > .05 ? .10 : .03); p.x += dx / d * k; p.z += dz / d * k; } }
  }
  /** nobody walks through an ox */
  bump(o, me, foot) { const S = o.root.scale.x, sx = sin(o.yaw), cz = cos(o.yaw), a = clamp((me.x - o.pos.x) * sx + (me.z - o.pos.z) * cz, -.36 * S, .52 * S), dx = me.x - o.pos.x - sx * a, dz = me.z - o.pos.z - cz * a, d = hypot(dx, dz) || .01, r = .19 * S + (foot ? .26 : .62); if (d < r) { me.x += dx / d * (r - d); me.z += dz / d * (r - d); } }
  /** a stone or a coconut. True when it met somebody */
  struck(p) { for (const h of this.H) if (h.k === 'ox' && hypot(h.x - p.x, h.z - p.z) < 40) for (const o of h.L) { const S = o.root.scale.x; if (hypot(o.pos.x - p.x, o.pos.z - p.z) < .40 * S && p.y - o.pos.y < .72 * S) { this.scare(p); return true; } } return false; }
  /** a rope round one neck: the others do not wait to see how that ends */
  roped(o) { const h = this.H.find(h => h.k === 'ox' && h.L.includes(o)), me = this.c.me(); o.rest = 0; o.mad = null; if (h) this.bolt(h, atan2(h.x - me.x, h.z - me.z), rr(4, 6), 1); }
  /** it walks on her rope now, and that makes it hers */
  led(o) { o.trust = max(o.trust || 0, ROPED); if (!this.mineH.some(h => h.L.includes(o))) this.keep(o, 1); this.s.dirty = true; }
  // ---- the bow. It takes more than one, the others leave, and a bull does not ----
  hit(o, a) {
    const s = this.s, c = this.c, h = this.H.find(h => h.L?.includes(o)); o.hurt = (o.hurt || 0) + (a.venom ? VENOM : 1); if (a.venom) o.venom = 1; o.rest = 0; o.lieW = 0; if (a.m) { o.B.body.attach(a.m); (o.arr ??= []).push(a.m); } c.sound.thud(); const [v, p, f] = s.dogs.ear(o.pos), me = c.me(), bull = o.sex === 'm'; c.sound.moo(max(.4, v), p, f, bull ? .75 : 1.15); if (!h) return;
    if (o.hurt >= HITS[bull ? 1 : 0]) { this.kill(o, a.v); }
    this.bolt(h, atan2(h.x - me.x, h.z - me.z), rr(5, 8), 1); if (!o.dead && bull && c.mode() === 'walk' && o.pos.distanceTo(me) < 45) { o.mad = { k: 'go', t: -4, hot: 1 }; h.run = max(h.run, 5); if (!s.flags.bull3) { s.flag('bull3'); c.toast('Now he knows where that came from.', 2600); } }
  }
  kill(o, vel) {
    const s = this.s, c = this.c; if (o.dead) return;
    if (o.lead) s.leads.free(o.lead, true);
    o.dead = .01; o.v = 0; o.mad = null; o.side = rnd() < .5 ? -1 : 1; this.lost.push([o.id, s.diary.page.n]);
    s.ragdoll?.add(o, vel);
    if (!s.flags.oxshot) { s.flag('oxshot'); setTimeout(() => c.toast('That is a lot of meat. And a lot of quiet.', 3800), 1500); }
    s.dirty = true; s.save();
  }
  /** down on its side, and still there tomorrow if nobody comes */
  lies(o, h, dt, d) {
    const S = o.root.scale.x, k = min(1, (o.dead += dt) * 1.5), q = k * k; o.fur.uFur2.value = 1; o.root.visible = d < 90; if (!o.rag) { o.root.rotation.z = q * 1.42 * o.side; o.root.position.y = height(o.pos.x, o.pos.z) + q * .165 * S; } if (o.dead > 15 && !o.looted) { carrion.p.copy(o.pos); carrion.on = 1; } if (o.looted && (o.fade = (o.fade || 0) + dt * 1.4) > 1 || o.dead > 900 && d > 60) this.drop(o, h);
  }
  /** o is no more; n is what it has grown into */
  gone(o, n) { this.s.ragdoll?.drop(o); this.oxen.splice(this.oxen.indexOf(o), 1); o.root.removeFromParent(); o.mesh.skeleton.dispose(); o.mat.dispose(); for (const b of this.B) if (b.o === o) b.o = n; for (const q of this.oxen) if (q.mum === o) q.mum = n; }
  drop(o, h) { this.s.ragdoll?.drop(o); h.L.splice(h.L.indexOf(o), 1); this.oxen.splice(this.oxen.indexOf(o), 1); o.root.removeFromParent(); o.mesh.skeleton.dispose(); o.mat.dispose(); for (const b of this.B) if (b.o === o) { const L = h.L.filter(q => !q.dead); b.o = L.length ? pick(L) : pick(this.oxen); } }
  actions(near, R) {
    const s = this.s; for (const o of this.oxen) { const d = hypot(o.pos.x - R.x, o.pos.z - R.z); if (d > 3.2) continue; if (o.dead > 1 && !o.looted) near(o.pos.x, o.pos.z, 3, 'Gather meat', () => { o.looted = true; s.bands?.back(o); s.busy = .7; const k = o.sex === 'm' ? 8 : 6; s.add('meat', k); s.add('hide', o.sex === 'm' ? 4 : 3); s.add('bone', 3); if (o.arr) { s.add('arrows', o.arr.length); for (const m of o.arr) m.removeFromParent(); o.arr = null; } s.log('ox'); this.c.sound.rustle(); s.save(); if (o.venom && !s.flags.venommeat) { s.flag('venommeat'); setTimeout(() => this.c.toast('Venom is for the blood, not for the stomach. I read that. I hope he had tried it.', 5000), 900); } }); else if (!o.dead && !o.kid && d < 2.6) { if (s.tool === 'axe' && s.items.axe) near(o.pos.x, o.pos.z, 2.6, o.friend ? `Butcher ${o.name || 'the ox'}` : 'Strike the ox', () => { const go = () => s.chop({ x: o.pos.x, z: o.pos.z, hit: () => { if (!o.dead) { const P = this.c.rider.pos; if (hypot(o.pos.x - P.x, o.pos.z - P.z) < 3.4) { const a = this.c.rider.yaw, h = this.H.find(h => h.L?.includes(o)); this.kill(o, new V(sin(a) * 6, 1, cos(a) * 6)); this.c.sound.moo(.8, 0, 0, o.sex === 'm' ? .75 : 1.15); if (h && !o.friend) this.bolt(h, atan2(h.x - P.x, h.z - P.z), rr(5, 8), 1); } else this.c.toast('It moved. I would, too.', 1500); } } }, o.pos.y + .9); o.friend ? s.smallgame.ask(o, o.name || 'The ox', go) : go(); }); else if (o.friend && d < 2.3) near(o.pos.x, o.pos.z, 2.3, `Stroke ${o.name || 'the ox'}`, () => s.pet(o)); } }
  }
  // ---- cattle egrets: where an ox puts its foot, something jumps up that a bird can eat ----
  birds(group) { const O = this.H.filter(h => h.k === 'ox'); this.E = new Flock(egret(), 12, { bend: .05 }); group.add(this.E.mesh); this.B = Array.from({ length: 11 }, (_, i) => { const h = O.filter(h => h.L.length > 1)[i % O.filter(h => h.L.length > 1).length]; return { h, o: h.L[1 + i % (h.L.length - 1)], ride: i < 3, a: rr(0, 6.28), p: new V(h.x, 0, h.z), v: new V(), yaw: rr(0, 6), ph: rr(0, 6), up: 0, fold: 1, amp: 0, leg: 1, nod: 0, turn: 0, roll: 0, pitch: 0, wk: 0, vv: 0, t: rr(0, 9), s: rr(1.25, 1.45) }; }); }
  fly(dt, t, e, me, sp) {
    const F = this.E, T = this.v; F.begin(); for (const b of this.B) {
      if (b.dead) { b.dead += dt; if (b.dead > 180 && hypot(b.p.x - me.x, b.p.z - me.z) > 50) { b.dead = 0; b.looted = false; continue; } if (!b.looted) { const gy = height(b.p.x, b.p.z) + .06 * b.s; if (b.rv) { b.rv.vy -= 14 * dt; b.p.x += b.rv.vx * dt; b.p.y += b.rv.vy * dt; b.p.z += b.rv.vz * dt; if (b.p.y <= gy) { b.p.y = gy; b.rv.vy = 0; b.rv.vx *= .5; b.rv.vz *= .5; if (hypot(b.rv.vx, b.rv.vz) < .05) b.rv = null; } } b.roll_ = topple(b, gy, dt, .6); if (this.see(b.p)) F.put(b.p, b.yaw, .05, b.roll_, ...limp(b), 0, 0, b.s); } continue; }
      const o = b.o; if (!o || o.dead) { const L = this.oxen.filter(q => !q.dead); if (!L.length) continue; b.o = pick(L); b.up = 1; b.air = 4; continue; } const dc = hypot(b.p.x - e.x, b.p.z - e.z), S = o.root.scale.x; if (dc > 260) { if (hypot(o.pos.x - e.x, o.pos.z - e.z) < 250 || rnd() < .01) { b.p.set(o.pos.x + cos(b.a) * 2, 0, o.pos.z + sin(b.a) * 2); b.p.y = height(b.p.x, b.p.z); b.up = 0; } continue; } b.t -= dt; const ride = b.ride && !o.kid && o.lie < .1 && o.eat < .9 || b.ride && b.on, tx = ride ? o.pos.x - sin(o.yaw) * .10 * S : o.pos.x + cos(b.a) * 1.35, tz = ride ? o.pos.z - cos(o.yaw) * .10 * S : o.pos.z + sin(b.a) * 1.35, ty = ride ? o.root.position.y + .715 * S - o.lie * .285 * S : height(tx, tz), dm = hypot(b.p.x - me.x, b.p.z - me.z), l2 = hypot(tx - b.p.x, tz - b.p.z);
      if (!b.up && (dm < 3.6 + sp * .9 || b.h.run > 0 || l2 > 7 || b.ride && !b.on && b.t < -4)) { b.up = 1; b.on = 0; b.air = rr(2.5, 5); b.v.set(rr(-1, 1), 2.2, rr(-1, 1)); if (dm < 25) this.c.sound.burst(1100, .22, .05, 'bandpass', 1.2, 600); }
      if (b.up) { b.air -= dt; const w = b.t * .9 + b.ph; let l = 9; if (b.air > 0 || b.h.run > 0) steer(b, tx + cos(w) * 7, ty + 5 + sin(w * 1.3) * 1.2, tz + sin(w) * 7, 6.5, 2.4, dt, 13); else { l = steer(b, tx, ty + F.stand * b.s + min(2, l2 * .25), tz, clamp(.7 + l2 * 1.3, .7, 7), 3.6, dt, 13); flare(b, l, dt); } b.amp = max(b.amp, .7); b.leg = damp(b.leg, b.air > 0 ? 0 : 1, 4, dt); if (l < .20) { b.up = 0; b.t = rr(6, 20); if (ride) b.on = 1; b.a = rr(0, 6.28); } b.nod = damp(b.nod, 0, 6, dt); if (this.see(b.p)) F.put(b.p, b.yaw, b.pitch, b.roll, b.ph, b.amp, b.fold, b.leg, 0, 0, 0, 0, b.s); continue; }
      b.fold = damp(b.fold, 1, 8, dt); b.amp = damp(b.amp, 0, 8, dt); b.roll = 0; b.pitch = damp(b.pitch, 0, 6, dt); if (b.on) { b.p.set(tx, ty, tz); b.yaw = o.yaw + .5 * sin(t * .13 + b.ph); b.vv = 0; if (o.lie > .1 || o.v > 2) b.t = -9, b.on = 0; } else { const hunt = sin(t * .7 + b.ph) > .1, v = l2 > .5 && !hunt || l2 > 2.4 ? min(1.3, l2) : 0; b.vv = damp(b.vv, v, 9, dt); if (v) b.yaw += wrap(atan2(tx - b.p.x, tz - b.p.z) - b.yaw) * min(1, dt * 6); b.p.x += sin(b.yaw) * b.vv * dt; b.p.z += cos(b.yaw) * b.vv * dt; b.p.y = height(b.p.x, b.p.z); if (b.t < 0) { b.t = rr(4, 14); b.a += rr(-1.4, 1.4); } b.nod = damp(b.nod, hunt && !v && sin(t * 2.3 + b.ph * 3) > .55 ? 1 : v ? .1 + .1 * sin(b.wk) : 0, 9, dt); b.wk = (b.wk + b.vv * dt * 17) % 6.2832; } T.copy(b.p); T.y += F.stand * b.s; if (this.see(b.p)) F.put(T, b.yaw, b.pitch, 0, b.ph, b.amp, b.fold, 1, b.nod, 0, b.wk, min(1, b.vv * 1.3), b.s);
    } F.done();
  }
  see(p) { this.sp.center.copy(p); return this.F.intersectsSphere(this.sp); }
}
