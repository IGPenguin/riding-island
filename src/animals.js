// Goats that graze, hop and bleat; gulls that circle and stand on the beach; parrots that live in the palms.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { loft } from './rider.js';
import { windAt } from './world.js';
import { Goat } from './goat.js';
import { height, shoreR, waterY, smooth as ss } from './island.js';
const V = THREE.Vector3, rnd = Math.random, damp = THREE.MathUtils.damp;
const Zed = g => g.rotateX(Math.PI / 2); // loft axis Y -> Z, ring z -> -y

function paint(g, f) { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { f(k, p.getX(i), p.getY(i), p.getZ(i)); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }

const WING = `attribute float wing;attribute vec4 fly;` , FLAP = `float fl=sin(fly.x)*fly.y;float aw=abs(position.x);if(wing>.5){transformed.y+=aw*fl*.75+max(0.,aw-.42*fly.z)*fl*.55;transformed.x*=1.-abs(fl)*.18-fly.w*.86;transformed.z-=fly.w*aw*.30;}`;
export function birdGeo(sz, cols, tailL) {
  const [body, wing, tip, beak] = cols.map(c => new THREE.Color(c)); const parts = [];
  parts.push(paint(Zed(loft([[-.20, .012, .008], [-.12, .040, .036], [.0, .060, .058], [.10, .046, .046, -.012], [.155, .038, .040, -.030], [.19, .024, .026, -.032], [.20, .008, .008, -.030]], 10, 3)), k => k.copy(body))); parts.push(paint(Zed(loft([[.185, .014, .014, -.028], [.235, .008, .008, -.024], [.262, .002, .003, -.012]], 6, 2)), k => k.copy(beak)));
  parts.push(paint(Zed(loft([[-.16 - tailL, .040, .003], [-.16 - tailL * .5, .038, .004], [-.12, .018, .008]], 6, 2)), k => k.copy(tailL > .1 ? wing : body))); if (tailL < .1) for (const x of [-.022, .022]) { const l = new THREE.CylinderGeometry(.0045, .0045, .12, 5).translate(x, -.105, -.01); l.deleteAttribute('uv'); parts.push(paint(l, k => k.copy(beak))); } for (const p of parts) p.setAttribute('wing', new THREE.BufferAttribute(new Float32Array(p.attributes.position.count), 1));
  for (const s of [-1, 1]) { const P = [], I = [], S = 7; for (let i = 0; i <= S; i++) { const t = i / S, x = s * (.03 + t * .56), le = .075 + .06 * Math.sin(t * 2.2) - t * t * .17, ch = .15 * (1 - t * t * .82); P.push(x, .02, le, x, .024, le - ch * .5, x, .015, le - ch); } for (let i = 0; i < S; i++) for (const c of [0, 1]) { const a = i * 3 + c; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); paint(g, (k, x) => k.copy(wing).lerp(tip, ss(.40, .48, Math.abs(x)))); g.setAttribute('wing', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); parts.push(g); }
  return mergeGeometries(parts).scale(sz, sz, sz);
}
export class Flock {
  constructor(geo, n, span) { this.n = n; this.fly = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); geo.setAttribute('fly', this.fly); const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .8 }); const hook = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + WING).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + FLAP); }; m.onBeforeCompile = hook; m.customProgramCacheKey = () => 'bird'; this.mesh = new THREE.InstancedMesh(geo, m, n); this.mesh.frustumCulled = false; this.mesh.castShadow = true; const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.onBeforeCompile = hook; this.mesh.customDepthMaterial = d; this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ'; this.span = span; }
  put(i, p, yaw, pitch, roll, ph, amp, fold) { const o = this.o; o.position.copy(p); o.rotation.set(pitch, yaw, roll); o.updateMatrix(); this.mesh.setMatrixAt(i, o.matrix); this.fly.setXYZW(i, ph, amp, this.span, fold); }
  done() { this.mesh.instanceMatrix.needsUpdate = this.fly.needsUpdate = true; }
}

export class Animals {
  constructor(crowns) {
    this.group = new THREE.Group(); this.goats = [];
    const herds = this.herds = [[.72, 60], [1.45, 95], [3.55, 120], [5.95, 62]], pool = [['f', { W: 'Wn', B: 'Bn', S: 'nn', P: 'nn' }], ['m', { W: 'nn', B: 'Bn', S: 'Sn', P: 'nn' }], ['f', { W: 'nn', B: 'nn', S: 'Sn', P: 'Pn' }], ['f', { W: 'nn', B: 'Bn', S: 'nn', P: 'nn' }]]; this.nextId = 1; this.env = null;
    herds.forEach(([a, inl], h) => { const r = shoreR(a) - inl; let lead = null; for (let i = 0; i < 4; i++) { const [sex, g] = pool[(i + h * (i > 1 ? 1 : 0)) % 4]; const q = this.addGoat({ sex: i === 1 ? 'm' : sex === 'm' ? 'f' : sex, g: i === 1 ? pool[1][1] : g, age: i === 3 ? 1 : 3, x: Math.cos(a) * r + (rnd() - .5) * 9, z: Math.sin(a) * r + (rnd() - .5) * 9, h: [Math.cos(a) * r, Math.sin(a) * r] }); q.lead = lead; lead ??= q; } });
    // gulls: some circle over the surf, some stand on the wet sand until you ride up
    this.gulls = []; this.gf = new Flock(birdGeo(1.15, ['#f7f6f2', '#b9c1c8', '#2b2d31', '#e8a02c'], .05), 26, 1.15); this.group.add(this.gf.mesh);
    for (let i = 0; i < 26; i++) { const stand = i >= 11, g = { stand, ph: rnd() * 6, t: rnd() * 50, v: new V() }; if (stand) { const k = Math.floor((i - 11) / 5), a = [.52, 2.0, 4.6][k] + (rnd() - .5) * .05, r = shoreR(a) - 5 - rnd() * 5; g.home = new V(Math.cos(a) * r, 0, Math.sin(a) * r); g.home.y = height(g.home.x, g.home.z) + .185; g.p = g.home.clone(); g.yaw = rnd() * 6; g.up = 0; } else { g.c = rnd() * 6.28; g.r = 14 + rnd() * 26; g.h = 9 + rnd() * 14; g.s = (.16 + rnd() * .12) * (rnd() < .5 ? -1 : 1); g.p = new V(); } this.gulls.push(g); }
    // parrots: perch on palm crowns, burst out when disturbed, settle on another palm
    this.crowns = crowns; const kinds = [['#d3261f', '#e9b429', '#1f5fb8', '#e8dcc4'], ['#2060c4', '#2a78d6', '#efb52a', '#23201d'], ['#2e9b3a', '#37b04a', '#d8412f', '#e6c36a']]; this.parrots = []; this.pf = kinds.map(k => { const f = new Flock(birdGeo(.95, k, .30), 10, .95); this.group.add(f.mesh); return f; });
    for (let i = 0; i < 30; i++) { const c = crowns[(rnd() * crowns.length) | 0]; this.parrots.push({ k: i % 3, c, p: c.clone(), v: new V(), st: 0, yaw: rnd() * 6, ph: rnd() * 6, t: rnd() * 40 + 5 }); }
  }
  addGoat(d) { const g = new Goat({ ...d, id: d.id || this.nextId, age: Math.max(0, d.age) }); this.nextId = Math.max(this.nextId, g.id) + 1; g.age = d.age; g.env = this.env; g.pos.set(d.x, 0, d.z); g.home = new V(...(d.h ? [d.h[0], 0, d.h[1]] : [d.x, 0, d.z])); this.goats.push(g); this.group.add(g.root); return g; }
  /** a night passes: kids grow up. Their bodies are rebuilt because the horns come in. */
  age() { for (const g of [...this.goats]) if (g.kid) { const i = this.goats.indexOf(g); this.group.remove(g.root); g.root.traverse(m => { m.geometry?.dispose(); m.skeleton?.dispose(); }); this.goats.splice(i, 1); this.addGoat({ id: g.id, sex: g.sex, g: g.g, age: g.age + 1, friend: g.friend, dam: g.dam, sire: g.sire, resting: g.resting, x: g.pos.x, z: g.pos.z, h: [g.home.x, g.home.z] }); } }
  restore(l) { for (const g of this.goats) this.group.remove(g.root); this.goats = []; for (const d of l) { const g = this.addGoat({ id: d.id, sex: d.s, g: d.g, age: d.a, friend: !!d.f, dam: d.d, sire: d.r, resting: d.w, x: d.x, z: d.z, h: d.h }); if (d.k) { g.pos.copy(g.home); } } }
  /** a palm was felled: its birds leave and nobody lands there again */
  cut(x, z) { this.crowns = this.crowns.filter(c => c.bx !== x || c.bz !== z); for (const b of this.parrots) if (b.c.bx === x && b.c.bz === z) b.t = -1; }
  update(dt, t, me, speed, cam, inView, wind, sound) {
    if ((this.quarrel = (this.quarrel ?? 6) - dt) < 0) { this.quarrel = 5 + rnd() * 9; const ok = g => !g.dead && !g.kid && !g.hand && !g.follow && !g.sc && !g.butt && g.v < .3, l = this.goats.filter(g => ok(g) && Math.hypot(g.pos.x - me.x, g.pos.z - me.z) < 45), a = l[(rnd() * l.length) | 0], b = a && l.find(o => o !== a && Math.hypot(o.pos.x - a.pos.x, o.pos.z - a.pos.z) < 5); if (b) { a.butt = { o: b, t: 0, first: 1 }; b.butt = { o: a, t: 0 }; a.goal = b.goal = null; } }
    for (const g of this.goats) { if (g.dead) { g.dead += dt; g.back -= dt; const k = Math.min(1, g.dead * 2.2); g.root.rotation.z = k * k * 1.45; g.root.position.y = g.pos.y + k * .12; if (g.looted) { g.fade = (g.fade || 0) + dt * 1.6; g.root.visible = g.fade < 1; } if (g.back < 0 && Math.hypot(g.pos.x - me.x, g.pos.z - me.z) > 35) { g.dead = 0; g.looted = false; g.friend = false; g.pen = 0; g.fade = 0; g.pos.set(g.home.x + (rnd() - .5) * 8, 0, g.home.z + (rnd() - .5) * 8); g.goal = null; g.root.rotation.z = 0; } continue; } const d = Math.hypot(g.pos.x - cam.x, g.pos.z - cam.z); g.update(dt, me, speed, g.lead?.pos, sound, d < 72 && (d < 5 || inView(g.pos))); const near = d < 20; if (near !== g.near) { g.near = near; g.root.traverse(m => { if (m.isMesh) m.castShadow = near; }); } }
    const a0 = Math.atan2(me.z, me.x), r0 = shoreR(a0) + 14, cx = Math.cos(a0) * r0, cz = Math.sin(a0) * r0; this.cx = damp(this.cx ?? cx, cx, .15, dt); this.cz = damp(this.cz ?? cz, cz, .15, dt);
    this.gulls.forEach((g, i) => {
      g.t += dt; if (!g.stand) { g.c += g.s * dt; const f = Math.sin(g.t * .4) > .1 ? 0 : 1; g.p.set(this.cx + Math.cos(g.c) * g.r, g.h + Math.sin(g.t * .5) * 2, this.cz + Math.sin(g.c) * g.r); g.ph += dt * 8.5; g.f = damp(g.f || 0, f, 3, dt); this.gf.put(i, g.p, -g.c + (g.s > 0 ? 0 : Math.PI), 0, g.s > 0 ? -.35 : .35, g.ph, .12 + g.f * .55, 0); if (rnd() < .0005 && g.p.distanceTo(cam) < 45) sound.gull(); return; }
      const d = Math.hypot(g.home.x - me.x, g.home.z - me.z); if (!g.up && d < 7 + speed) { g.up = 7 + rnd() * 5; g.v.set((g.p.x - me.x) * .3 + (rnd() - .5) * 3, 4.2 + rnd() * 1.5, (g.p.z - me.z) * .3 + (rnd() - .5) * 3); if (rnd() < .4) sound.gull(); }
      if (g.up) { g.up -= dt; if (g.up <= 0 && d < 16) g.up = .5; g.ph += dt * 15; const land = g.up < 3.5; if (land) { const q = g.home.clone().sub(g.p); g.v.lerp(q.clone().clampLength(0, 7), Math.min(1, dt * 2)); if (q.length() < .4) { g.up = 0; g.p.copy(g.home); } else g.up = Math.max(g.up, .2); } else { const r = Math.hypot(g.p.x, g.p.z); g.v.y = damp(g.v.y, g.p.y < 7 ? 2.6 : 0, 1.5, dt); g.v.x += (g.p.x / r * 5 - g.v.x + Math.sin(g.t) * 3) * dt * .8; g.v.z += (g.p.z / r * 5 - g.v.z + Math.cos(g.t * .8) * 3) * dt * .8; } g.p.addScaledVector(g.v, dt); g.yaw = Math.atan2(g.v.x, g.v.z); this.gf.put(i, g.p, g.yaw, -g.v.y * .06, 0, g.ph, .7, 0); }
      else { if (rnd() < .01) g.yaw += (rnd() - .5) * 1.6; this.gf.put(i, g.p, g.yaw, -.30 + Math.max(0, Math.sin(g.t * 1.3) - .9) * 6, 0, 0, 0, 1); }
    }); this.gf.done();
    const cnt = [0, 0, 0]; for (const b of this.parrots) {
      b.t -= dt; const d = Math.hypot(b.p.x - me.x, b.p.z - me.z);
      if (b.st === 0 && (b.t < 0 || (d < 9 && speed > 2.6 && rnd() < dt * 3))) { let best = null; for (let k = 0; k < 14; k++) { const c = this.crowns[(rnd() * this.crowns.length) | 0], q = c.distanceTo(b.p); if (q > 12 && q < 70 && Math.hypot(c.x - me.x, c.z - me.z) > 14) { best = c; break; } } if (best) { b.st = 1; b.c = best; b.g = best.clone(); b.v.set(0, 3, 0); if (d < 26) sound.parrot(1 - d / 30); } b.t = 12 + rnd() * 45; }
      const l0 = Math.hypot(wind.x, wind.z), sw = windAt(b.c.bx, b.c.bz, t) / l0 * b.c.k; if (b.st) { const q = b.g.clone().sub(b.p), l = q.length(); q.setLength(Math.min(8.5, 1.4 + l * 1.1)); q.y += Math.min(3, l * .12); b.v.lerp(q, Math.min(1, dt * 2.2)); b.p.addScaledVector(b.v, dt); b.ph += dt * 17; b.yaw = Math.atan2(b.v.x, b.v.z); if (l < .35) { b.st = 0; b.p.copy(b.g); } this.pf[b.k].put(cnt[b.k]++, b.p, b.yaw, -b.v.y * .05, 0, b.ph, .8, 0); }
      else { if (rnd() < .008) b.yaw += (rnd() - .5) * 2; b.q ??= new V(); b.q.copy(b.p); b.q.x += wind.x * sw; b.q.z += wind.z * sw; this.pf[b.k].put(cnt[b.k]++, b.q, b.yaw, -.85, Math.sin(t * 2 + b.ph) * .06, 0, 0, 1); }
    } this.pf.forEach(f => f.done());
  }
}
