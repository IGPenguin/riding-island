// Small-game hunting (wild birds, mice, lizards, crabs with bow or axe) and dropped ground feathers
// shed by walking/fleeing chickens, gulls, parrots, sanderlings, flamingos, and egrets.
import * as THREE from 'three';
import { height, offshore, waterY, smooth as ss } from './island.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, atan2, hypot: hyp } = Math, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a);
const MAX_F = 28;

/** a curved vane on a quill, along +Z. uv: across -1..1, along 0..1; the shader draws the barbs and lets them part */
function featherGeo() {
  const P = [], U = [], I = [], n = 11;
  for (let i = 0; i <= n; i++) {
    const t = i / n, z = (t - .42) * .24, w = t < .12 ? .0022 : .0022 + .021 * Math.pow(sin(Math.pow((t - .12) / .88, .62) * Math.PI), .72);
    for (let k = -2; k <= 2; k++) { const u = k / 2; P.push(u * w + .018 * (t - .3) ** 2, .010 + .016 * sin(t * Math.PI) - .006 * u * u * (w / .023), z); U.push(u, t); }
    if (i < n) for (let k = 0; k < 4; k++) { const a = i * 5 + k; I.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function featherMat() {
  const m = new THREE.MeshStandardMaterial({ roughness: .62, side: THREE.DoubleSide }); m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=vec3(uv,fract(instanceMatrix[3].x*3.7+instanceMatrix[3].z*5.1));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vF;').replace('#include <color_fragment>', `#include <color_fragment>
      {float a=abs(vF.x),t=vF.y,d=t*46.-a*7.,k=floor(d),r=fract(sin(k*12.9+sign(vF.x)*4.1+vF.z*31.)*4375.5),fine=smoothstep(1.2,.3,fwidth(d));
      float down=smoothstep(.36,.16,t);if(t>.12&&a>.10&&(r<.10+.55*down&&a>.55-.35*down+.3*r||fract(d)<.34*fine*(.35+down)*a))discard;
      float barb=.5+.5*cos(d*6.2832);diffuseColor.rgb*=mix(1.,.80+.26*barb,fine)*mix(1.,.72,smoothstep(.72,1.,t)*.8)*(.90+.18*fract(vF.z*7.));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.5+.42,down*.75);
      diffuseColor.rgb=mix(vec3(.78,.70,.55),diffuseColor.rgb,smoothstep(.05,.13,a+(t<.12?-1.:0.)));}`);
  }; m.customProgramCacheKey = () => 'feather'; return m;
}
/** how long, against a gull's */
const SIZE = { hen0: .78, hen1: .78, hen2: .78, hen3: .85, gull: .95, sand: .52, egret: .90, flam: .95, vult: 1.35, par0: 1.15, par1: 1.15, par2: 1.0 };

const COLORS = {
  hen0: '#9e4c21', hen1: '#6e6e72', hen2: '#ead6ae', hen3: '#b45820',
  gull: '#f2eee6', sand: '#cfc4b2', egret: '#f7f5ee',
  flam: '#ec7c76', vult: '#423934',
  par0: '#c8281c', par1: '#2366ba', par2: '#3f8a34',
};

export class SmallGame {
  constructor(s) {
    this.s = s; this.c = s.c;
    this.feathers = []; // { x, y, z, vy, vx, vz, yaw, roll, col, s, t, air }
    this.dropT = 3;
    this.o = new THREE.Object3D(); this.col = new THREE.Color(); this.up = new V(0, 1, 0); this.N = new V(); this.Q = new THREE.Quaternion();
    this.mesh = new THREE.InstancedMesh(featherGeo(), featherMat(), MAX_F);
    this.mesh.setColorAt(0, this.col); this.mesh.count = 0; this.mesh.visible = false; this.mesh.frustumCulled = false; this.mesh.receiveShadow = true;
    s.group.add(this.mesh);
  }
  // ---- dropped feathers ----
  shed(x, y, z, colKey = 'gull', burst = 1) {
    if (offshore(x, z) > 0) return;
    for (let k = 0; k < burst; k++) {
      if (this.feathers.length >= MAX_F) this.feathers.shift();
      const gy = height(x, z);
      this.feathers.push({
        x: x + rr(-.25, .25), y: max(gy + .02, y + rr(0, .25)), z: z + rr(-.25, .25),
        vx: rr(-.45, .45), vy: rr(.25, .75), vz: rr(-.45, .45),
        yaw: rr(0, 6.28), roll: rr(-.3, .3), col: COLORS[colKey] || COLORS.gull,
        s: (SIZE[colKey] || .9) * rr(.85, 1.15), t: 0, air: 1,
      });
    }
    this.dirty = true;
  }
  drawFeathers() {
    const M = this.mesh, o = this.o, e = .3;
    let k = 0;
    for (const f of this.feathers) {
      if (k >= MAX_F) break;
      o.position.set(f.x, f.y, f.z);
      if (f.air) {
        o.rotation.set(sin(f.t * 5 + f.yaw) * .45, f.yaw, cos(f.t * 4.2 + f.yaw) * .55);
      } else {
        this.N.set(height(f.x - e, f.z) - height(f.x + e, f.z), 2 * e, height(f.x, f.z - e) - height(f.x, f.z + e)).normalize();
        o.quaternion.setFromUnitVectors(this.up, this.N).multiply(this.Q.setFromAxisAngle(this.up, f.yaw));
      }
      o.scale.setScalar(f.s); o.updateMatrix();
      M.setMatrixAt(k, o.matrix);
      M.setColorAt(k, this.col.set(f.col));
      k++;
    }
    M.count = k; M.visible = k > 0;
    if (k) { M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true; }
    this.dirty = false;
  }
  /** an animal of her own, and an axe: the first press only asks. The second, soon after, does it */
  ask(A, name, run) {
    const t = this.c.time(); if (this.asked === A && t < this.askT) { this.asked = null; return run(); }
    this.asked = A; this.askT = t + 7; this.c.sound.tick?.(); this.c.toast(rnd() < .5 ? `${name} looks up. Do I mean it?` : `${name} thinks I brought corn. Do I really want to?`, 3200);
  }
  // ---- list of all live huntable small game ----
  allBirds() {
    const c = this.c, A = c.animals(), W = c.wild, out = [];
    for (const g of A.gulls) out.push({ o: g, k: 'gull', p: g.p, r: .26 * g.s, meat: 1, fe: 2, col: 'gull', up: g.up || !g.stand });
    for (const b of A.parrots) out.push({ o: b, k: 'parrot', p: b.p, r: .26 * b.s, meat: 1, fe: 3, col: 'par' + b.k, up: !!b.st });
    for (const b of A.birds[2].list) out.push({ o: b, k: 'sanderling', p: b.p, r: .18 * b.s, meat: 1, fe: 2, col: 'sand', up: !!b.up });
    for (const f of W.flams) out.push({ o: f, k: 'flamingo', p: f.fly && f.v3 ? f.v3.p : f.p, r: .38 * f.s, yOff: f.fly ? 0 : .92 * f.s, meat: 2, fe: 3, col: 'flam', up: !!f.fly });
    for (const q of W.vs) if (q.p) out.push({ o: q, k: 'vulture', p: q.p, r: .46, meat: 2, fe: 3, col: 'vult', up: true });
    for (const b of this.s.plains.B) out.push({ o: b, k: 'egret', p: b.p, r: .26 * b.s, meat: 1, fe: 2, col: 'egret', up: !!b.up });
    return out;
  }
  // ---- bow gentle aim-assist ----
  under(cam, dir, best) {
    let hit = null;
    for (const e of this.allBirds()) {
      if (e.o.dead) continue;
      const q = e.p.clone(); q.y += e.yOff ?? (e.up ? 0 : .20);
      const u = q.clone().sub(cam.position), l = u.length();
      if (l > 44 || l < 1.2) continue;
      const an = u.normalize().angleTo(dir);
      if (an < best + e.r / l) { best = an; hit = { p: q, small: e }; }
    }
    for (const m of this.s.mice.L) {
      if (m.st === 'dead' || m.st === 'shot') continue;
      const q = m.p.clone(); q.y += .07;
      const u = q.clone().sub(cam.position), l = u.length();
      if (l > 26 || l < 1) continue;
      const an = u.normalize().angleTo(dir);
      if (an < best + .18 / l) { best = an; hit = { p: q, small: { o: m, k: 'mouse' } }; }
    }
    for (const z of this.c.wild.lizs) {
      if (z.dead || z.held || z.p.x > 9000) continue;
      const q = z.p.clone(); q.y += .05;
      const u = q.clone().sub(cam.position), l = u.length();
      if (l > 22 || l < 1) continue;
      const an = u.normalize().angleTo(dir);
      if (an < best + .16 / l) { best = an; hit = { p: q, small: { o: z, k: 'lizard' } }; }
    }
    return hit;
  }
  // ---- killing ----
  killBird(e, vel) {
    const o = e.o, s = this.s, c = this.c; if (o.dead) return;
    if (e.k === 'flamingo' && o.fly && o.v3) o.p.copy(o.v3.p);
    o.dead = .01; o.looted = false; o.fall = rnd() < .5 ? 1 : -1;
    o.meta = { k: e.k, meat: e.meat, fe: e.fe, col: e.col };
    if (e.k === 'flamingo') o.fly = 0;
    const vx = vel ? vel.x * .22 : rr(-1.5, 1.5), vz = vel ? vel.z * .22 : rr(-1.5, 1.5);
    o.rv = { vx, vy: max(1.2, (vel?.y || 1) * .2 + 1.4), vz };
    c.sound.thud();
    if (e.k === 'gull') c.sound.gull();
    else if (e.k === 'parrot') c.sound.parrot(.8);
    else if (e.k === 'flamingo') c.sound.honk?.(.8);
    const col = this.col.set(COLORS[e.col] || '#eee'), rgb = [col.r, col.g, col.b];
    for (let i = 0; i < 10; i++) c.fx.emit(o.p.x, o.p.y + .2, o.p.z, rr(-1.1, 1.1), rr(.2, 1.6), rr(-1.1, 1.1), .013, rr(1, 2), rgb, .95, .9, 0);
    this.shed(o.p.x, o.p.y + .2, o.p.z, e.col, 2);
    // startle nearby flockmates
    for (const q of this.allBirds()) {
      if (q.o === o || q.o.dead) continue;
      if (hyp(q.p.x - o.p.x, q.p.z - o.p.z) < 16) {
        if (q.k === 'gull' && q.o.stand && !q.o.up) q.o.start = .02;
        if (q.k === 'parrot' && !q.o.st) q.o.t = -1;
        if (q.k === 'flamingo' && !q.o.fly) q.o.off = .05;
        if (q.k === 'egret' && !q.o.up) { q.o.up = 1; q.o.air = 4; }
      }
    }
    s.dirty = true;
  }
  killMouse(m, vel) {
    if (m.st === 'dead' || m.st === 'shot') return;
    const s = this.s, c = this.c;
    m.st = 'shot'; m.dead = .01; m.t = 0; m.looted = false;
    m.rv = { vx: (vel?.x || 0) * .18 + rr(-.6, .6), vy: 1.5, vz: (vel?.z || 0) * .18 + rr(-.6, .6) };
    s.mice.fear = 120;
    for (const q of s.mice.L) if (q !== m && q.st !== 'shot') s.mice.run(q, m.p.x, m.p.z);
    c.sound.burst(4200, .06, .04, 'bandpass', 14, 5200); c.sound.thud();
    c.fx.burst(m.p.x, m.p.y + .06, m.p.z, 5, true);
  }
  killLizard(z, vel) {
    if (z.dead) return;
    const c = this.c;
    z.dead = .01; z.looted = false; z.v = 0; z.run = 0;
    z.rv = { vx: (vel?.x || 0) * .15, vy: 1.2, vz: (vel?.z || 0) * .15 };
    c.sound.thud(); c.fx.burst(z.p.x, z.p.y + .05, z.p.z, 5, true);
  }
  // ---- arrow hit check ----
  hit(miss, p, vel) {
    for (const e of this.allBirds()) {
      if (e.o.dead || abs(e.p.x - p.x) > 4 || abs(e.p.z - p.z) > 4) continue;
      const y = e.p.y + (e.yOff ?? (e.up ? 0 : .20));
      if (miss(e.p.x, y, e.p.z) < e.r + .14) { this.killBird(e, vel); return e.p; }
    }
    for (const m of this.s.mice.L) {
      if (m.st === 'dead' || m.st === 'shot' || abs(m.p.x - p.x) > 3 || abs(m.p.z - p.z) > 3) continue;
      if (miss(m.p.x, m.p.y + .06, m.p.z) < .24) { this.killMouse(m, vel); return m.p; }
    }
    for (const z of this.c.wild.lizs) {
      if (z.dead || z.held || z.p.x > 9000 || abs(z.p.x - p.x) > 3 || abs(z.p.z - p.z) > 3) continue;
      if (miss(z.p.x, z.p.y + .05, z.p.z) < .22) { this.killLizard(z, vel); return z.p; }
    }
    return null;
  }
  // ---- step dead bird / mouse / lizard ballistic fall ----
  stepDead(o, dt) {
    const r = o.rv; if (!r) return;
    const gy = height(o.p.x, o.p.z), wy = waterY(o.p.x, o.p.z, this.c.time()), floor = max(gy, wy - .04);
    if (o.p.y > floor + .02 || r.vy > 0) {
      r.vy -= 14 * dt;
      o.p.x += r.vx * dt; o.p.y += r.vy * dt; o.p.z += r.vz * dt;
      if (o.p.y <= floor + .02) {
        o.p.y = floor + .02;
        if (abs(r.vy) > 1.2) { r.vy = -r.vy * .25; r.vx *= .55; r.vz *= .55; }
        else { r.vy = 0; r.vx *= .5; r.vz *= .5; }
      }
    } else {
      o.p.y = floor + .02;
      r.vx *= max(0, 1 - 9 * dt); r.vz *= max(0, 1 - 9 * dt);
      o.p.x += r.vx * dt; o.p.z += r.vz * dt;
      if (hyp(r.vx, r.vz) < .05) o.rv = null;
    }
  }
  // ---- actions: loot corpses, pick up feathers, axe close small game ----
  actions(near, R) {
    const s = this.s, c = this.c, ax = s.tool === 'axe' && s.items.axe;
    // Dropped ground feathers
    for (const f of this.feathers) {
      if (f.air) continue;
      near(f.x, f.z, 1.65, 'Pick up feather', () => {
        s.busy = .35;
        s.hands.take(f.x, f.y + .05, f.z, () => {
          const i = this.feathers.indexOf(f); if (i >= 0) this.feathers.splice(i, 1);
          s.add('feathers', 1);
          if (!s.keeps('feather')) { s.items.feather = 1; s.ward.news = (s.ward.news || new Set()).add('feather'); }
          if (!s.flags.groundfe) { s.flag('groundfe'); c.toast('A good feather. Somebody grew that. Two of them, and an arrow flies straight.', 3800); }
          this.dirty = true; c.sound.rustle(); s.save();
        });
      });
    }
    // Dead & live wild birds
    for (const e of this.allBirds()) {
      const o = e.o, d = hyp(e.p.x - R.x, e.p.z - R.z);
      if (o.dead) {
        if (!o.looted && o.dead > .45 && d < 2.3) {
          near(o.p.x, o.p.z, 2.2, 'Take the meat', () => {
            s.busy = .45;
            s.hands.take(o.p.x, o.p.y + .1, o.p.z, () => {
              if (o.looted) return;
              o.looted = true;
              const m = o.meta || { meat: 1, fe: 2 };
              s.add('meat', m.meat); s.add('feathers', m.fe);
              if (!s.keeps('feather')) { s.items.feather = 1; s.ward.news = (s.ward.news || new Set()).add('feather'); }
              if (!s.flags.fletched) { s.flag('fletched'); c.toast('Supper, and feathers for my arrows.', 3400); }
              c.sound.rustle(); s.save();
            });
          });
        }
      } else if (ax && !e.up && d < 2.1) {
        near(e.p.x, e.p.z, 2.1, `Strike the ${e.k}`, () => {
          s.chop({ x: e.p.x, z: e.p.z, hit: () => {
            const P = c.rider.pos;
            if (!o.dead && hyp(e.p.x - P.x, e.p.z - P.z) < 2.8) {
              const a = c.rider.yaw; this.killBird(e, new V(sin(a) * 5, 1.5, cos(a) * 5));
            } else c.toast('Gone. It was watching me the whole time.', 1400);
          } }, e.p.y + .2);
        });
      }
    }
    // Mice: loot shot mouse, or axe live mouse
    for (const m of s.mice.L) {
      const d = hyp(m.p.x - R.x, m.p.z - R.z);
      if (m.st === 'shot' && !m.looted && m.dead > .35 && d < 2.0) {
        near(m.p.x, m.p.z, 1.9, 'Take the mouse', () => {
          s.busy = .4;
          s.hands.take(m.p.x, m.p.y + .05, m.p.z, () => {
            if (m.looted) return;
            m.looted = true;
            const i = s.mice.L.indexOf(m); if (i >= 0) s.mice.L.splice(i, 1);
            s.add('meat', 1); s.add('fur', 1);
            if (!s.flags.mousehunt) { s.flag('mousehunt'); c.toast('A small supper. The garden will not miss it.', 3400); }
            c.sound.rustle(); s.save();
          });
        });
      } else if (ax && m.st !== 'dead' && m.st !== 'shot' && d < 1.8) {
        near(m.p.x, m.p.z, 1.8, 'Strike the mouse', () => {
          s.chop({ x: m.p.x, z: m.p.z, hit: () => {
            const P = c.rider.pos;
            if (m.st !== 'shot' && m.st !== 'dead' && hyp(m.p.x - P.x, m.p.z - P.z) < 2.4) {
              const a = c.rider.yaw; this.killMouse(m, new V(sin(a) * 4, 1.2, cos(a) * 4));
            } else c.toast('Too fast for me.', 1300);
          } }, m.p.y + .05);
        });
      }
    }
    // Lizards: loot dead lizard, or axe live lizard
    for (const z of c.wild.lizs) {
      if (z.held || z.p.x > 9000) continue;
      const d = hyp(z.p.x - R.x, z.p.z - R.z);
      if (z.dead && !z.looted && z.dead > .35 && d < 2.0) {
        near(z.p.x, z.p.z, 1.9, 'Take the lizard', () => {
          s.busy = .4;
          s.hands.take(z.p.x, z.p.y + .05, z.p.z, () => {
            if (z.looted) return;
            z.looted = true; z.p.x = 9999; z.dead = 0;
            s.add('tail', 1); s.add('meat', 1);
            c.sound.rustle(); s.save();
          });
        });
      } else if (ax && !z.dead && d < 1.8) {
        near(z.p.x, z.p.z, 1.8, 'Strike the lizard', () => {
          s.chop({ x: z.p.x, z: z.p.z, hit: () => {
            const P = c.rider.pos;
            if (!z.dead && hyp(z.p.x - P.x, z.p.z - P.z) < 2.3) {
              const a = c.rider.yaw; this.killLizard(z, new V(sin(a) * 4, 1, cos(a) * 4));
            } else c.toast('And there goes the lizard, all of it.', 1300);
          } }, z.p.y + .05);
        });
      }
    }
    // Crabs with axe
    if (ax) for (const k of c.wild.crabs) {
      if (k.off || k.dig > .4) continue;
      if (hyp(k.p.x - R.x, k.p.z - R.z) < 1.8) {
        near(k.p.x, k.p.z, 1.8, 'Strike the crab', () => {
          s.chop({ x: k.p.x, z: k.p.z, hit: () => {
            const P = c.rider.pos;
            if (!k.off && hyp(k.p.x - P.x, k.p.z - P.z) < 2.4) {
              k.off = true; c.fx.sand(k.p.x, height(k.p.x, k.p.z), k.p.z, { x: 0, z: 0 }, 5);
              k.p.x = 9999; s.add('crab'); s.log('crab'); c.sound.thud();
            } else c.toast('Sideways is quicker, it turns out.', 1300);
          } }, height(k.p.x, k.p.z) + .05);
        });
      }
    }
  }
  // ---- per-frame update: feather flutter & passive bird shedding ----
  update(dt) {
    const s = this.s, c = this.c, me = c.me();
    if (!s.flags.pinkmeat && s.items.bow > 0 && c.mode() === 'walk' && !s.panel && (this.pk = (this.pk || 0) - dt) < 0) { this.pk = 1.5; if (c.wild.flams.some(f => !f.dead && !f.fly && hyp(f.p.x - me.x, f.p.z - me.z) < 32)) { s.flag('pinkmeat'); c.think('Under all that pink there’s a roast. And good feathers for arrows. From here I could hit one.', 4600); } }
    let moved = false;
    for (let i = this.feathers.length - 1; i >= 0; i--) {
      const f = this.feathers[i]; f.t += dt;
      if (f.t > 240 || hyp(f.x - me.x, f.z - me.z) > 95) { this.feathers.splice(i, 1); moved = true; continue; }
      if (f.air) {
        f.vy = max(-1.1, f.vy - 2.6 * dt);
        f.vx *= max(0, 1 - 1.8 * dt); f.vz *= max(0, 1 - 1.8 * dt);
        f.x += (f.vx + sin(f.t * 4.5 + f.yaw) * .28) * dt;
        f.z += (f.vz + cos(f.t * 3.8 + f.yaw) * .28) * dt;
        f.y += f.vy * dt;
        f.yaw += dt * 1.4;
        const gy = height(f.x, f.z) + .015;
        if (f.y <= gy) { f.y = gy; f.air = 0; }
        moved = true;
      }
    }
    // Occasional feathers left behind by walking/fleeing chickens and wild birds
    if (c.playing() && !s.rest && (this.dropT -= dt) < 0) {
      this.dropT = rr(3.5, 7.5);
      const nearHens = s.hens.L.filter(b => !b.dead && b.k !== 3 && b !== s.hens.held && hyp(b.p.x - me.x, b.p.z - me.z) < 42 && (b.act === 4 || b.act === 1 || b.scared > 0));
      if (nearHens.length && rnd() < .55) {
        const b = nearHens[(rnd() * nearHens.length) | 0];
        this.shed(b.p.x, b.p.y + .18, b.p.z, 'hen' + b.k, 1);
      } else {
        const nearBirds = this.allBirds().filter(e => !e.o.dead && hyp(e.p.x - me.x, e.p.z - me.z) < 46);
        if (nearBirds.length && rnd() < .48) {
          const e = nearBirds[(rnd() * nearBirds.length) | 0];
          this.shed(e.p.x, e.p.y + (e.up ? -.2 : .15), e.p.z, e.col, 1);
        }
      }
    }
    // Also detect newly-flushed birds (fleeing into the air) for immediate shed
    for (const b of s.hens.L) {
      const fl = !b.dead && b.k !== 3 && b.scared > .8;
      if (fl && !b._fl && hyp(b.p.x - me.x, b.p.z - me.z) < 45 && rnd() < .45) this.shed(b.p.x, b.p.y + .22, b.p.z, 'hen' + b.k, 1);
      b._fl = fl;
    }
    for (const g of c.animals().gulls) {
      const fl = !g.dead && g.stand && g.up === 1;
      if (fl && !g._fl && hyp(g.p.x - me.x, g.p.z - me.z) < 45 && rnd() < .35) this.shed(g.p.x, g.p.y + .2, g.p.z, 'gull', 1);
      g._fl = fl;
    }
    for (const b of c.animals().parrots) {
      const fl = !b.dead && b.st === 1;
      if (fl && !b._fl && hyp(b.p.x - me.x, b.p.z - me.z) < 45 && rnd() < .35) this.shed(b.p.x, b.p.y, b.p.z, 'par' + b.k, 1);
      b._fl = fl;
    }
    if (moved || this.dirty) this.drawFeathers();
  }
}
