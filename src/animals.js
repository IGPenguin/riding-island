// Goats that graze, hop and bleat; gulls that circle and stand on the beach; parrots that live in the palms.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { loft } from './rider.js';
import { windAt } from './world.js';
import { height, offshore, shoreR, pondEdge, noise, waterY, smooth as ss } from './island.js';
const V = THREE.Vector3, rnd = Math.random, angle = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), damp = THREE.MathUtils.damp;
const Zed = g => g.rotateX(Math.PI / 2); // loft axis Y -> Z, ring z -> -y

function paint(g, f) { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { f(k, p.getX(i), p.getY(i), p.getZ(i)); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }

class Goat {
  constructor(coat, patch, kid) {
    this.kid = kid; this.root = new THREE.Group(); this.root.scale.setScalar(kid ? .55 : 1); const sd = rnd() * 50, A = new THREE.Color(coat), B = new THREE.Color(patch), horn = new THREE.Color('#5d5044'), dark = new THREE.Color('#1d1714');
    const fur = (k, x, y, z) => { k.copy(A).lerp(B, ss(.50, .58, noise(x * 5 + sd, z * 4 + y * 3 + sd))).multiplyScalar(.85 + .25 * noise(x * 60, y * 60 + z * 60)); };
    this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }); const mesh = (g, p) => { const m = new THREE.Mesh(g, this.mat); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
    this.body = new THREE.Group(); this.root.add(this.body);
    const trunk = Zed(loft([[-.40, .02, .03, -.60], [-.38, .085, .10, -.59], [-.28, .125, .155, -.575], [-.10, .150, .180, -.545], [.08, .145, .180, -.545], [.24, .115, .165, -.560], [.34, .085, .135, -.600], [.40, .03, .06, -.63]], 16));
    const neck = loft([[.55, .075, .11, .28], [.66, .064, .085, .35], [.78, .052, .062, .43], [.86, .046, .052, .475]], 12); const tail = loft([[.62, .02, .015, -.38], [.68, .034, .016, -.42], [.76, .012, .010, -.44]], 8);
    const body = mergeGeometries([trunk, neck, tail]); if (rnd() < .5) { /* shaggy belly line */ const p = body.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < .44) p.setY(i, p.getY(i) - .03 * noise(p.getX(i) * 40, p.getZ(i) * 30)); body.computeVertexNormals(); } mesh(paint(body, fur), this.body);
    this.head = new THREE.Group(); this.head.position.set(0, .855, .47); this.body.add(this.head); const parts = [paint(Zed(loft([[-.05, .035, .04, -.01], [0, .052, .058, -.015], [.07, .045, .052, .005], [.14, .032, .038, .028], [.19, .026, .027, .040], [.205, .006, .008, .040]], 12)), (k, x, y, z) => { fur(k, x, y, z); if (z > .165) k.lerp(dark, .6); })];
    for (const s of [-1, 1]) {
      const h = [], L = kid ? .05 : .20; for (let i = 0; i <= 7; i++) { const t = i / 7, a = t * 1.5; h.push(new V(s * (.022 + t * .035), .045 + Math.sin(a) * L * .85, -.015 - (1 - Math.cos(a)) * L * .95)); } const c = new THREE.CatmullRomCurve3(h), T = new THREE.TubeGeometry(c, 9, 1, 7), p = T.attributes.position; for (let i = 0; i < p.count; i++) { const t = T.attributes.uv.getX(i), o = c.getPoint(t), r = .017 * (1 - t * .85); p.setXYZ(i, o.x + (p.getX(i) - o.x) * r, o.y + (p.getY(i) - o.y) * r, o.z + (p.getZ(i) - o.z) * r); } T.deleteAttribute('uv'); T.computeVertexNormals(); parts.push(paint(T, k => k.copy(horn)));
      parts.push(paint(loft([[0, .012, .008], [.05, .030, .008], [.10, .024, .006], [.135, .003, .003]], 8, 3).rotateZ(-s * 1.85).translate(s * .045, .025, -.01), fur)); const e = new THREE.SphereGeometry(.0105, 8, 6).translate(s * .043, .022, .055); e.deleteAttribute('uv'); parts.push(paint(e, k => k.copy(dark)));
    }
    if (!kid) parts.push(paint(loft([[-.13, .004, .004, .125], [-.09, .013, .012, .125], [-.045, .020, .018, .12], [-.02, .012, .012, .115]], 8), fur)); mesh(mergeGeometries(parts), this.head);
    this.legs = [[-1, .24], [1, .24], [-1, -.27], [1, -.27]].map(([s, z]) => { const g = new THREE.Group(), k = new THREE.Group(); g.position.set(s * .082, .47, z); k.position.y = -.21; g.add(k); this.body.add(g); const hind = z < 0; mesh(paint(loft([[.08, .03, .05], [.02, .046, hind ? .080 : .058], [-.10, .034, hind ? .048 : .038], [-.21, .023, .026], [-.235, .012, .012]], 10), fur), g); mesh(paint(loft([[.02, .015, .016], [0, .022, .024], [-.10, .016, .018], [-.19, .017, .018], [-.215, .021, .024, .004], [-.262, .025, .030, .008]], 10), (c, x, y, zz) => { fur(c, x, y, zz); if (y < -.205) c.copy(dark); }), k); return { g, k, hind }; });
    this.pos = new V(); this.yaw = rnd() * 6; this.v = 0; this.ph = rnd(); this.head_ = 0; this.t = rnd() * 9; this.y = 0; this.vy = 0; this.wait = rnd() * 8; this.goal = null; this.hop = rnd() * 6; this.root.rotation.order = 'YXZ';
  }
  update(dt, threat, speed, leader, sound, cam) {
    this.t += dt; const dx = this.pos.x - threat.x, dz = this.pos.z - threat.z, d = Math.hypot(dx, dz); let want = 0, dir = null; const scare = d < 3 + speed * 1.1;
    if (scare) { want = 4.4; dir = Math.atan2(dx, dz) + Math.sin(this.t * 3) * .4; if (!this.sc && d < 14) sound.bleat(this.kid, 1 - d / 16); this.wait = 1 + rnd() * 2; this.goal = null; } this.sc = scare;
    if (!scare) { this.wait -= dt; if (this.wait <= 0 && !this.goal) { const c = leader || this.home, r = leader ? 5 : 14; this.goal = new V(c.x + (rnd() - .5) * 2 * r, 0, c.z + (rnd() - .5) * 2 * r); } if (this.goal) { const gx = this.goal.x - this.pos.x, gz = this.goal.z - this.pos.z, g = Math.hypot(gx, gz); if (g < .7 || (this.gt = (this.gt || 0) + dt) > 20) { this.goal = null; this.gt = 0; this.wait = 3 + rnd() * 9; if (rnd() < .3 && d < 26) sound.bleat(this.kid, .5 * (1 - d / 28)); } else { want = g > 9 ? 2.3 : .8; dir = Math.atan2(gx, gz); } } }
    if (dir !== null) this.yaw += THREE.MathUtils.clamp(angle(this.yaw, dir) * 5, -4, 4) * dt; this.v = damp(this.v, want, 4, dt); const nx = this.pos.x + Math.sin(this.yaw) * this.v * dt, nz = this.pos.z + Math.cos(this.yaw) * this.v * dt; if (offshore(nx, nz) < -3 && Math.hypot(nx, nz) > pondEdge(Math.atan2(nz, nx)) + .5) { this.pos.x = nx; this.pos.z = nz; } else { this.yaw += 2.5 * dt; this.goal = null; }
    if ((this.hop -= dt) < 0 && this.y === 0 && (this.kid || this.v > 2)) { this.hop = this.kid ? 1 + rnd() * 5 : 1.5 + rnd() * 5; this.vy = 1.9; } this.vy -= 9.8 * dt; this.y = Math.max(0, this.y + this.vy * dt); if (!this.y) this.vy = 0;
    const h = height(this.pos.x, this.pos.z), hf = height(this.pos.x + Math.sin(this.yaw) * .35, this.pos.z + Math.cos(this.yaw) * .35); this.pos.y = h; this.root.position.set(this.pos.x, h + this.y, this.pos.z); this.root.visible = cam; if (!cam) return; this.root.rotation.set(-Math.atan2(hf - h, .35) * .8 - this.vy * .08, this.yaw, 0);
    this.ph = (this.ph + this.v * dt / (.62 * (this.kid ? .6 : 1) + this.v * .14)) % 1; const run = ss(1.6, 3, this.v), amp = Math.min(1, this.v / .6) * (.42 + run * .28);
    this.legs.forEach((l, i) => { const o = run > .5 ? [0, .1, .5, .6][i] : [0, .5, .75, .25][i], a = (this.ph + o) * 6.283, sw = Math.sin(a) * amp, lift = Math.max(0, Math.cos(a)) * amp; l.g.rotation.x = -sw + (l.hind ? .06 : 0); l.k.rotation.x = l.hind ? lift * 1.1 : lift * 1.25; if (this.y > 0) { l.g.rotation.x = l.hind ? .5 : -.5; l.k.rotation.x = .7; } });
    this.body.position.y = Math.abs(Math.sin(this.ph * 6.283)) * .035 * amp; const eat = this.v < .15 && !scare && Math.sin(this.t * .35 + this.home.x) > -.35 ? 1 : 0; this.head_ = damp(this.head_, eat, 2.5, dt);
    this.head.rotation.x = this.head_ * (.75 + Math.sin(this.t * 9) * .05) + .22 + Math.sin(this.ph * 12.57) * .06 * amp; this.head.rotation.y = (1 - this.head_) * Math.sin(this.t * .7) * .45 * (1 - amp); this.body.rotation.x = this.head_ * .16; this.head.position.y = .855 - this.head_ * .20; this.head.position.z = .47 + this.head_ * .03;
  }
}

const WING = `attribute float wing;attribute vec4 fly;` , FLAP = `float fl=sin(fly.x)*fly.y;float aw=abs(position.x);if(wing>.5){transformed.y+=aw*fl*.75+max(0.,aw-.42*fly.z)*fl*.55;transformed.x*=1.-abs(fl)*.18-fly.w*.86;transformed.z-=fly.w*aw*.30;}`;
function birdGeo(sz, cols, tailL) {
  const [body, wing, tip, beak] = cols.map(c => new THREE.Color(c)); const parts = [];
  parts.push(paint(Zed(loft([[-.20, .012, .008], [-.12, .040, .036], [.0, .060, .058], [.10, .046, .046, -.012], [.155, .038, .040, -.030], [.19, .024, .026, -.032], [.20, .008, .008, -.030]], 10, 3)), k => k.copy(body))); parts.push(paint(Zed(loft([[.185, .014, .014, -.028], [.235, .008, .008, -.024], [.262, .002, .003, -.012]], 6, 2)), k => k.copy(beak)));
  parts.push(paint(Zed(loft([[-.16 - tailL, .040, .003], [-.16 - tailL * .5, .038, .004], [-.12, .018, .008]], 6, 2)), k => k.copy(tailL > .1 ? wing : body))); if (tailL < .1) for (const x of [-.022, .022]) { const l = new THREE.CylinderGeometry(.0045, .0045, .12, 5).translate(x, -.105, -.01); l.deleteAttribute('uv'); parts.push(paint(l, k => k.copy(beak))); } for (const p of parts) p.setAttribute('wing', new THREE.BufferAttribute(new Float32Array(p.attributes.position.count), 1));
  for (const s of [-1, 1]) { const P = [], I = [], S = 7; for (let i = 0; i <= S; i++) { const t = i / S, x = s * (.03 + t * .56), le = .075 + .06 * Math.sin(t * 2.2) - t * t * .17, ch = .15 * (1 - t * t * .82); P.push(x, .02, le, x, .024, le - ch * .5, x, .015, le - ch); } for (let i = 0; i < S; i++) for (const c of [0, 1]) { const a = i * 3 + c; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); paint(g, (k, x) => k.copy(wing).lerp(tip, ss(.40, .48, Math.abs(x)))); g.setAttribute('wing', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); parts.push(g); }
  return mergeGeometries(parts).scale(sz, sz, sz);
}
class Flock {
  constructor(geo, n, span) { this.n = n; this.fly = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); geo.setAttribute('fly', this.fly); const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .8 }); const hook = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + WING).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + FLAP); }; m.onBeforeCompile = hook; m.customProgramCacheKey = () => 'bird'; this.mesh = new THREE.InstancedMesh(geo, m, n); this.mesh.frustumCulled = false; this.mesh.castShadow = true; const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.onBeforeCompile = hook; this.mesh.customDepthMaterial = d; this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ'; this.span = span; }
  put(i, p, yaw, pitch, roll, ph, amp, fold) { const o = this.o; o.position.copy(p); o.rotation.set(pitch, yaw, roll); o.updateMatrix(); this.mesh.setMatrixAt(i, o.matrix); this.fly.setXYZW(i, ph, amp, this.span, fold); }
  done() { this.mesh.instanceMatrix.needsUpdate = this.fly.needsUpdate = true; }
}

export class Animals {
  constructor(crowns) {
    this.group = new THREE.Group(); this.goats = [];
    const coats = [['#efe6d6', '#6d4a30'], ['#8a5f3c', '#e9dcc6'], ['#2f2824', '#e8e0d2'], ['#c9b291', '#5b3f2a']]; const herds = this.herds = [[2.95, 58], [5.75, 52], [.92, 52]];
    herds.forEach(([a, inl], h) => { let lead = null; for (let i = 0; i < 4; i++) { const g = new Goat(...coats[(h + i) % 4], i > 2 || (h === 0 && i === 2)), r = shoreR(a) - inl; g.home = new V(Math.cos(a) * r, 0, Math.sin(a) * r); g.pos.set(g.home.x + (rnd() - .5) * 9, 0, g.home.z + (rnd() - .5) * 9); g.lead = lead; lead ??= g; this.goats.push(g); this.group.add(g.root); } });
    // gulls: some circle over the surf, some stand on the wet sand until you ride up
    this.gulls = []; this.gf = new Flock(birdGeo(1.15, ['#f7f6f2', '#b9c1c8', '#2b2d31', '#e8a02c'], .05), 26, 1.15); this.group.add(this.gf.mesh);
    for (let i = 0; i < 26; i++) { const stand = i >= 11, g = { stand, ph: rnd() * 6, t: rnd() * 50, v: new V() }; if (stand) { const k = Math.floor((i - 11) / 5), a = [.52, 2.0, 4.6][k] + (rnd() - .5) * .05, r = shoreR(a) - 5 - rnd() * 5; g.home = new V(Math.cos(a) * r, 0, Math.sin(a) * r); g.home.y = height(g.home.x, g.home.z) + .185; g.p = g.home.clone(); g.yaw = rnd() * 6; g.up = 0; } else { g.c = rnd() * 6.28; g.r = 14 + rnd() * 26; g.h = 9 + rnd() * 14; g.s = (.16 + rnd() * .12) * (rnd() < .5 ? -1 : 1); g.p = new V(); } this.gulls.push(g); }
    // parrots: perch on palm crowns, burst out when disturbed, settle on another palm
    this.crowns = crowns; const kinds = [['#d3261f', '#e9b429', '#1f5fb8', '#e8dcc4'], ['#2060c4', '#2a78d6', '#efb52a', '#23201d'], ['#2e9b3a', '#37b04a', '#d8412f', '#e6c36a']]; this.parrots = []; this.pf = kinds.map(k => { const f = new Flock(birdGeo(.95, k, .30), 10, .95); this.group.add(f.mesh); return f; });
    for (let i = 0; i < 30; i++) { const c = crowns[(rnd() * crowns.length) | 0]; this.parrots.push({ k: i % 3, c, p: c.clone(), v: new V(), st: 0, yaw: rnd() * 6, ph: rnd() * 6, t: rnd() * 40 + 5 }); }
  }
  /** a palm was felled: its birds leave and nobody lands there again */
  cut(x, z) { this.crowns = this.crowns.filter(c => c.bx !== x || c.bz !== z); for (const b of this.parrots) if (b.c.bx === x && b.c.bz === z) b.t = -1; }
  update(dt, t, me, speed, cam, inView, wind, sound) {
    for (const g of this.goats) { if (g.dead) { g.dead += dt; g.back -= dt; const k = Math.min(1, g.dead * 2.2); g.root.rotation.z = k * k * 1.45; g.root.position.y = g.pos.y + k * .12; if (g.looted) { g.fade = (g.fade || 0) + dt * 1.6; g.root.visible = g.fade < 1; } if (g.back < 0 && Math.hypot(g.pos.x - me.x, g.pos.z - me.z) > 35) { g.dead = 0; g.looted = false; g.fade = 0; g.pos.set(g.home.x + (rnd() - .5) * 8, 0, g.home.z + (rnd() - .5) * 8); g.goal = null; g.root.rotation.z = 0; } continue; } const d = Math.hypot(g.pos.x - cam.x, g.pos.z - cam.z); g.update(dt, me, speed, g.lead?.pos, sound, d < 95 && (d < 5 || inView(g.pos))); }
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
