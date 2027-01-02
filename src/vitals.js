// Health, stamina, stuck arrows, bandaging, and death-bag recovery.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height } from './island.js';
import { BARDING } from './barding.js';
import { WEAR } from './wardrobe.js';
import { cloth } from './matter.js';

const V = THREE.Vector3, UP = new V(0, 1, 0), Z = new V(0, 0, 1);
const { clamp } = THREE.MathUtils;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const $ = id => document.getElementById(id);

const SLOTS = [
  [.11, .24, .09],
  [-.10, .18, .08],
  [.08, .12, -.09],
  [-.12, .28, -.06],
];

function paint(g, fn) {
  g = g.index ? g.toNonIndexed() : g;
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  const p = g.attributes.position, n = p.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const col = fn(p.getX(i), p.getY(i), p.getZ(i), i);
    c[i * 3] = col[0]; c[i * 3 + 1] = col[1]; c[i * 3 + 2] = col[2];
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}

export class Vitals {
  constructor(s) {
    this.s = s;
    this.c = s.c;
    this.hp = 1;
    this.stam = 1;
    this.exhausted = false;
    this.regDelay = 0;
    this.hurtFlash = 0;
    this.hurtT = 0;
    this.invuln = 0;
    this.bleedT = 0;
    this.breathT = 0;
    this.bandaged = 0;
    this.stuck = [];
    this.healing = null;
    this.pulling = null;
    this.dying = null;
    this.deathBag = null;
    this.bandageMesh = null;
    this.arrowWarned = false;
    this.fireToast = false;
    this.emberT = 0;
    this._v = new V();
    this._bMat = null;
    this._sMat = null;
  }

  get posing() { return !!(this.healing || this.pulling); }

  maxStam() { return clamp(.42 + .58 * (this.s.food ?? .85), .42, 1); }

  spend(amt) {
    this.stam = Math.max(0, this.stam - amt);
    this.regDelay = .75;
    const had = !this.exhausted;
    if (this.stam <= .01) this.exhausted = true;
    return had;
  }

  canSprint() { return !this.exhausted && this.stam > .005; }
  canDodge() { return !this.exhausted && this.stam >= .12; }

  ensureBandage() {
    if (this.bandageMesh) return;
    const R = this.c.rider;
    if (!R?.J?.LeftArm?.b || !R.J.LeftForeArm) return;
    const u = R.J.LeftArm, e = R.J.LeftForeArm;
    const dir = e.bp.clone().sub(u.bp).applyQuaternion(u.bq.clone().invert());
    const len = dir.length();
    dir.normalize();
    const parts = [];
    const bands = [
      [-.044, .0485, .0495, .024, .11, -.04],
      [-.022, .0505, .0510, .026, -.09, .05],
      [.000, .0520, .0515, .027, .08, .03],
      [.022, .0510, .0500, .026, -.10, -.04],
      [.044, .0490, .0478, .023, .09, .05],
    ];
    for (let bi = 0; bi < bands.length; bi++) {
      const [y0, r1, r2, h, rx, rz] = bands[bi];
      const g = new THREE.CylinderGeometry(r1, r2, h, 18, 2, true);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const a = Math.atan2(z, x), k = 1 + .028 * Math.sin(a * 3 + bi * 1.7) + .018 * Math.cos(a * 2 - y * 28);
        pos.setXYZ(i, x * k, y, z * k);
      }
      g.rotateX(rx); g.rotateZ(rz); g.translate(0, y0, 0);
      parts.push(paint(g, (x, y, z) => {
        const edge = Math.abs(y - y0) > h * .34 ? .86 : 1;
        const dab = bi === 2 && x > .02 && z > .01 ? .22 : 0;
        return [(.97 - dab * .24) * edge, (.94 - dab * .52) * edge, (.87 - dab * .54) * edge];
      }));
    }
    const knot = new THREE.SphereGeometry(.014, 10, 8).scale(.9, .75, 1.35).translate(.050, .006, .012);
    parts.push(paint(knot, () => [.92, .88, .81]));
    const tail = new THREE.BoxGeometry(.012, .036, .018).rotateZ(-.22).translate(.051, -.016, .016);
    parts.push(paint(tail, () => [.95, .91, .84]));

    this._bMat ??= cloth('#f0eadc');
    const mesh = new THREE.Mesh(mergeGeometries(parts), this._bMat);
    mesh.castShadow = mesh.receiveShadow = true;
    const G = new THREE.Group();
    G.add(mesh);
    G.position.copy(dir).multiplyScalar(len * .46);
    G.quaternion.setFromUnitVectors(UP, dir);
    G.visible = false;
    u.b.add(G);
    this.bandageMesh = G;
  }

  makeSatchel(x, z) {
    const parts = [];
    const body = new THREE.BoxGeometry(1, 1, 1, 8, 8, 8);
    const bp = body.attributes.position;
    for (let i = 0; i < bp.count; i++) {
      const px = bp.getX(i) * 2, py = bp.getY(i) * 2, pz = bp.getZ(i) * 2;
      const l = (Math.abs(px) ** 4 + Math.abs(py) ** 4 + Math.abs(pz) ** 4) ** .25 || 1;
      const m = Math.max(Math.abs(px), Math.abs(py), Math.abs(pz)), k = m / l;
      const low = 1 + .15 * Math.max(0, -py);
      bp.setXYZ(i, px * k * .21 * low, py * k * .13 + .125, pz * k * .15 * low);
    }
    parts.push(paint(body, (px, py, pz) => {
      const flap = py > .15 && pz > -.02;
      const seam = Math.abs(py - .15) < .016 && pz > -.02;
      const v = seam ? .38 : flap ? .86 : 1;
      return [.58 * v, .36 * v, .20 * v];
    }));
    const rollG = new THREE.CylinderGeometry(.058, .058, .36, 12).rotateZ(Math.PI / 2).translate(0, .245, -.045);
    parts.push(paint(rollG, () => [.74, .66, .50]));
    for (const sx of [-.105, .105]) {
      parts.push(paint(new THREE.BoxGeometry(.028, .22, .016).translate(sx, .15, .148), () => [.28, .16, .08]));
      parts.push(paint(new THREE.BoxGeometry(.038, .032, .022).translate(sx, .125, .154), () => [.82, .68, .32]));
    }
    const curve = new THREE.CatmullRomCurve3([
      new V(-.19, .14, .02), new V(-.32, .06, .16), new V(-.12, .025, .30), new V(.18, .03, .26), new V(.22, .12, .06),
    ]);
    parts.push(paint(new THREE.TubeGeometry(curve, 22, .013, 6), () => [.32, .18, .09]));
    // red marker ribbon tied on the satchel handle so it stands out in grass
    parts.push(paint(new THREE.BoxGeometry(.032, .14, .014).rotateZ(.28).translate(.17, .24, .02), () => [.88, .24, .18]));
    parts.push(paint(new THREE.BoxGeometry(.026, .11, .012).rotateZ(-.45).translate(.21, .21, .03), () => [.82, .20, .15]));

    this._sMat ??= cloth('#d8ccb8');
    const G = new THREE.Group();
    const m = new THREE.Mesh(mergeGeometries(parts), this._sMat);
    m.castShadow = m.receiveShadow = true;
    G.add(m);
    G.position.set(x, height(x, z), z);
    G.rotation.y = (x * 1.7 + z * 2.3) % 6.2832;
    this.s.group.add(G);
    return G;
  }

  removeSatchel() {
    const b = this.deathBag;
    if (!b?.G) return;
    b.G.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    b.G.removeFromParent();
    b.G = null;
  }

  clearStuck() {
    for (const a of this.stuck) a.m.removeFromParent();
    this.stuck.length = 0;
  }

  hurt(dmg, from, opt = {}) {
    const s = this.s, c = this.c, K = s.combat;
    if ((opt.arrow || opt.bolt) && K?.blocking && s.ward?.shield && K.faces(from)) { // it sticks in the wood, not in her
      K.shove = 1; this.spend(s.ward.shield !== 'buckler' ? .03 : .06); c.sound.thud?.(); c.sound.burst?.(620, .08, .22, 'bandpass', 1.6, 300); c.jolt?.(.08); c.input.rumble?.(.3, 70); return;
    }
    if (this.dying || this.invuln > 0 || s.combat?.iframes > 0 || s.rest) return;
    if (dmg > 2) dmg /= 100;
    if (!opt.raw) {
      const bardDef = c.mode?.() === 'ride' ? ((BARDING[c.horse?.()?.tk?.ar]?.def || 0) + (c.horse?.()?.tk?.fl ? .06 : 0)) : 0;
      const def = clamp((s.ward?.k?.('def') || 0) + bardDef, 0, .68);
      dmg *= (1 - def);
    }
    if (dmg >= this.hp && this.hp > .02 && s.ward?.trinket === 'doubloon' && s.done.doubloon !== s.diary?.page?.n) { // it was meant for her, and the coin was in the way
      s.done.doubloon = s.diary?.page?.n; dmg = Math.max(0, this.hp - .12); s.dirty = true; c.sound.tone?.(1760, 1740, 1.4, .12, 'triangle'); c.sound.tone?.(2640, 2600, .9, .05, 'sine'); c.toast('Something rang, and it wasn’t me. The coin has a second dent.', 4200); this.invuln = 1.2;
    }
    this.hp = Math.max(0, this.hp - dmg);
    if (!opt.raw) this.invuln = Math.max(this.invuln, opt.blocked ? .15 : .40); // three men may stand round her, they do not land three blows in one
    if (!opt.blocked) { const me = c.me(); c.rider.knock?.(from ? me.x - from.x : 0, from ? me.z - from.z : -1, clamp(.45 + dmg * 3.2, .5, 1.2)); this.healing = this.pulling = null; s.weapons?.uncharge?.(); }
    this.hurtFlash = opt.blocked ? .22 : .6;
    this.hurtT = 5;
    c.jolt?.(opt.blocked ? .08 : .22);
    c.input.rumble?.(opt.blocked ? .3 : .6, opt.blocked ? 80 : 140);
    if (!opt.blocked) c.sound.thud?.();

    if ((opt.arrow || opt.bolt) && this.stuck.length < 4 && c.rider?.chest) {
      const used = new Set(this.stuck.map(a => a.slot));
      let slot = 0;
      while (used.has(slot) && slot < SLOTS.length - 1) slot++;
      const [sx, sy, sz] = SLOTS[slot];
      const p = new V(sx, sy, sz);
      const inDir = new V(-sx, -.04, -sz).normalize();
      const m = new THREE.Mesh(s.arrowGeo(), s.arrowM);
      m.castShadow = true;
      const sc = opt.bolt ? .56 : .78;
      m.scale.set(opt.bolt ? 1.1 : 1, opt.bolt ? 1.1 : 1, sc);
      const off = opt.bolt ? .15 : .23;
      m.position.copy(p).addScaledVector(inDir, -off);
      m.quaternion.setFromUnitVectors(Z, inDir);
      m.rotateZ(slot * 1.45);
      c.rider.chest.add(m);
      this.stuck.push({ m, bolt: !!opt.bolt, slot, base: m.position.clone(), inDir, p });
      if (!this.arrowWarned) {
        this.arrowWarned = true;
        c.toast('That is an arrow. In me. It has to come out.', 3400);
      }
    }

    if (this.hp <= 0) this.die();
  }

  heal() {
    const s = this.s;
    if (this.dying || this.c.mode() !== 'walk' || s.rest) return false;
    if (this.stuck.length > 0) return this.pullArrow();
    if (this.hp < .98 && (s.items.bandage || 0) > 0 && !this.healing && !this.pulling) {
      this.healing = { t: 0, dur: 1.35 };
      s.busy = Math.max(s.busy || 0, 1.35);
      this.c.sound.rustle?.();
      return true;
    }
    return false;
  }

  pullArrow() {
    const s = this.s;
    if (this.dying || this.c.mode() !== 'walk' || s.rest) return false;
    if (this.stuck.length > 0 && !this.pulling && !this.healing) {
      const a = this.stuck[this.stuck.length - 1];
      this.pulling = { t: 0, dur: .85, a, yanked: false };
      s.busy = Math.max(s.busy || 0, .85);
      return true;
    }
    return false;
  }

  die() {
    if (this.dying) return;
    const s = this.s, c = this.c, me = c.me();
    this.healing = null;
    this.pulling = null;
    this.clearStuck();
    s.combat?.unlock?.();
    if (s.open) s.toggle?.(false);
    if (s.panel) s.closePanel?.();
    if (s.fish?.on) s.fish.stop?.();
    if (s.leads?.active?.length) s.leads.freeAll?.();
    const seat = c.mode() === 'ride' || c.mode() === 'drive'; if (seat) { c.rider.limp = true; c.throwOff?.(); }

    const tool = s.tool, items = {};
    if (this.deathBag?.items) {
      for (const k in this.deathBag.items) {
        if (this.deathBag.items[k] > 0) items[k] = (items[k] || 0) + this.deathBag.items[k];
      }
    }
    for (const k in s.items) {
      if (!WEAR[k] && s.items[k] > 0) {
        items[k] = (items[k] || 0) + s.items[k];
        delete s.items[k];
      }
    }
    const meals = [...(this.deathBag?.meals || []), ...(s.meals || [])];
    s.meals = [];
    s.tool = null;

    this.removeSatchel();
    if (Object.keys(items).length > 0 || meals.length > 0) {
      const yw = c.rider.yaw, bx = me.x - Math.sin(yw) * .55 - Math.cos(yw) * .75, bz = me.z - Math.cos(yw) * .55 + Math.sin(yw) * .75; // it has slipped off her shoulder
      this.deathBag = { x: bx, z: bz, items, meals, tool, G: this.makeSatchel(bx, bz) };
    } else {
      this.deathBag = null;
    }

    s.busy = 99;
    s.dirty = true;
    s.weapons?.drop?.(); s.combat?.quit?.();
    this.dying = { t: 0, dur: 3.1, hadBag: !!this.deathBag };
    this.lying = { t: 0, up: 0, seat, side: Math.random() < .5 ? -1 : 1 };
  }

  respawn() {
    const s = this.s, c = this.c, R = c.rider;
    const home = s.camp?.home?.();
    let rx, rz;
    if (home) {
      const yaw = home.b?.yaw || 0;
      rx = home.x + Math.sin(yaw) * 1.8;
      rz = home.z + Math.cos(yaw) * 1.8;
    } else if (s.wake0) {
      [rx, rz] = s.wake0;
    } else {
      rx = R.pos.x; rz = R.pos.z;
    }
    R.pos.set(rx, height(rx, rz), rz);
    R.speed = 0;
    R.vy = 0;
    this.hp = .82;
    s.food = Math.max(.38, s.food);
    this.stam = this.maxStam();
    this.exhausted = false;
    this.bleedT = 0;
    this.hurtFlash = 0;
    this.hurtT = 0;
    this.invuln = 5;
    s.busy = 1.9;
    this.lying = { t: 0, up: 1, side: this.lying?.side || 1 };
    const hadBag = this.dying?.hadBag;
    this.dying = null;
    s.dirty = true;
    s.save?.();
    const f = $('fade');
    if (f) f.classList.remove('on');
    c.toast(hadBag ? 'I left my bag where I fell. Marked it with a red cross.' : 'Back where it is safe.', 4200);
  }

  recoverBag() {
    const b = this.deathBag, s = this.s, c = this.c;
    if (!b) return;
    for (const k in b.items) {
      if (b.items[k] > 0) s.items[k] = (s.items[k] || 0) + b.items[k];
    }
    if (Array.isArray(b.meals) && b.meals.length) s.meals.push(...b.meals);
    if (b.tool && s.items[b.tool] > 0 && (!s.tool || s.tool === 'hands')) s.tool = b.tool;
    this.removeSatchel();
    this.deathBag = null;
    s.busy = Math.max(s.busy || 0, .45);
    c.sound.rustle?.();
    c.sound.chime?.(.1);
    c.toast('My bag, and nobody has touched it.', 2600);
    s.dirty = true;
    s.save?.();
  }

  update(dt, t) {
    const s = this.s, c = this.c, R = c.rider;
    this.ensureBandage();
    if (this.bandageMesh) this.bandageMesh.visible = this.bandaged > 0 && !s.rest;

    if (this.invuln > 0) this.invuln = Math.max(0, this.invuln - dt);
    if (this.hurtFlash > 0) this.hurtFlash = Math.max(0, this.hurtFlash - dt);
    if (this.hurtT > 0) this.hurtT = Math.max(0, this.hurtT - dt);
    if (this.regDelay > 0) this.regDelay = Math.max(0, this.regDelay - dt);
    if (this.bandaged > 0) this.bandaged = Math.max(0, this.bandaged - dt);

    const maxS = this.maxStam();
    this.stam = Math.min(this.stam, maxS);

    if (this.dying) {
      this.dying.t += dt;
      if (this.dying.t > 1.45 && !this.dying.dark) { this.dying.dark = 1; for (const [k, x] of [['fKick', ''], ['fTitle', 'You fell'], ['fNote', 'Waking back where it is safe…']]) { const e = $(k); if (e) e.textContent = x; } $('fade')?.classList.add('on'); }
      if (this.dying.t >= this.dying.dur) this.respawn();
      this.updateHUD(maxS);
      return;
    }

    const activeCombat = !!(s.combat?.locked || s.combat?.inCombat?.());
    const nearFire = !s.rest && !!s.builds?.some(b => b.id === 'fire' && b.fuel > 0 && Math.hypot(b.x - R.pos.x, b.z - R.pos.z) < 4.5);
    const fireWarm = nearFire && !activeCombat;

    const sprint = c.mode() === 'walk' && c.input.gallop && Math.hypot(c.input.x, c.input.y) > .3 && R.speed > 2.5 && !this.exhausted && !s.agility?.active && !s.combat?.dodgeMove && !s.weapons?.atk && !s.rest;
    if (sprint) {
      const drain = (s.has_('swift') ? .10 : .155) * (s.potions?.has('po_run') ? .5 : 1);
      this.stam = Math.max(0, this.stam - drain * dt);
      this.regDelay = .5;
      if (this.stam <= .01) this.exhausted = true;
    } else if (this.regDelay <= 0) {
      let rate = R.speed < .15 ? .34 : .14;
      if (s.food > .7) rate *= 1.25;
      if (s.has_('hearty') || s.has_('swift')) rate *= 1.35;
      if (s.drink?.recent) rate *= 1.2;
      if (fireWarm) rate *= 1.6;
      rate *= s.standing?.barter.yard.grief.breath ?? 1;
      this.stam = Math.min(maxS, this.stam + rate * dt);
    }

    if (this.stam <= .01) this.exhausted = true;
    else if (this.exhausted && this.stam >= maxS * .28) this.exhausted = false;

    if (this.exhausted) {
      R.puff = Math.max(R.puff || 0, 1);
      this.breathT -= dt;
      if (this.breathT <= 0) {
        this.breathT = 1.25;
        c.sound.breath?.(.06, .35);
      }
    } else if (this.breathT > .2) {
      this.breathT = .2;
    }

    if (this.hp < 1 && this.hp > 0 && !this.stuck.length) {
      if (fireWarm) {
        if (this.hp < .98) {
          if (!this.fireToast) {
            this.fireToast = true;
            c.toast?.('Here by the fire, it mends while I sit.', 2800);
          }
          this.emberT -= dt;
          if (this.emberT <= 0) {
            this.emberT = .38 + Math.random() * .35;
            c.fx?.emit(
              R.pos.x + (Math.random() - .5) * .65,
              R.pos.y + .75 + Math.random() * .55,
              R.pos.z + (Math.random() - .5) * .65,
              (Math.random() - .5) * .18, .45 + Math.random() * .35, (Math.random() - .5) * .18,
              .016, .95, [3.6, 1.5, .35], .9, -.18
            );
          }
        }
        this.hp = Math.min(1, this.hp + .09 * dt);
      } else if (s.food > .55 && this.hurtT <= 0) {
        this.hp = Math.min(1, this.hp + (this.bandaged > 0 ? .035 : .012) * dt);
      }
    }

    if (this.stuck.length > 0) {
      this.bleedT += dt;
      if (this.bleedT >= 6) {
        this.bleedT = 0;
        if (this.hp > .18) this.hp = Math.max(.18, this.hp - .015);
        this.hurtFlash = Math.max(this.hurtFlash, .4);
      }
    } else {
      this.bleedT = 0;
    }

    if (this.healing) {
      if (c.mode() !== 'walk' || s.rest) {
        this.healing = null;
      } else {
        this.healing.t += dt;
        if (this.healing.t >= this.healing.dur) {
          if ((s.items.bandage || 0) > 0) s.items.bandage--;
          this.hp = Math.min(1, this.hp + .48);
          this.bandaged = 600;
          this.healing = null;
          s.dirty = true;
          s.save?.();
          c.sound.rustle?.();
          c.toast('Tight. The bleeding has stopped.', 2000);
        }
      }
    }

    if (this.pulling) {
      const p = this.pulling;
      if (c.mode() !== 'walk' || s.rest || !this.stuck.includes(p.a)) {
        this.pulling = null;
      } else {
        p.t += dt;
        const u = clamp(p.t / p.dur, 0, 1);
        const yank = ss(.52, .88, u);
        if (yank > 0) {
          this._v.copy(p.a.base).addScaledVector(p.a.inDir, -.26 * yank);
          p.a.m.position.copy(this._v);
        }
        if (!p.yanked && p.t >= .52) {
          p.yanked = true;
          c.sound.rustle?.();
          c.sound.breath?.(.09, .24);
          c.jolt?.(.14);
          c.input.rumble?.(.35, 90);
          this.hurtFlash = Math.max(this.hurtFlash, .25);
        }
        if (p.t >= p.dur) {
          p.a.m.removeFromParent();
          const idx = this.stuck.indexOf(p.a);
          if (idx >= 0) this.stuck.splice(idx, 1);
          const item = p.a.bolt ? 'bolts' : 'arrows';
          s.add(item, 1);
          this.pulling = null;
          s.dirty = true;
        }
      }
    }

    this.updateHUD(maxS);
  }

  updateHUD(maxS) {
    const s = this.s, c = this.c;
    const inCombat = !!(s.combat?.locked || s.combat?.inCombat?.() || this.hurtT > 0 || this.stuck.length > 0);
    const gHp = $('gHp');
    if (gHp) {
      gHp.style.setProperty('--v', Math.round(this.hp * 100) + '%');
      gHp.hidden = false;
      gHp.classList.toggle('need', this.hp < .35);
    }
    const gStam = $('gStam');
    if (gStam) {
      gStam.style.setProperty('--v', Math.round(this.stam * 100) + '%');
      gStam.hidden = this.stam >= maxS - .005 && !this.exhausted && !inCombat;
      gStam.classList.toggle('need', this.exhausted || this.stam < .2);
      gStam.classList.toggle('exhausted', this.exhausted);
      gStam.style.setProperty('--c', this.exhausted ? '#e06348' : '');
    }
    document.body.classList.toggle('hurt', this.hp < .35 || this.hurtFlash > 0 || (s.sting || 0) > 0);
  }

  /** on the ground after the last blow, and later the way up from it. combat.js calls this in place of her steps */
  lie(dt, t, floor) {
    const L = this.lying, R = this.c.rider; L.t += dt; R.speed = 0; R.vy = 0; R.pos.y = Math.max(R.ground ? R.ground(R.pos.x, R.pos.z) : height(R.pos.x, R.pos.z), floor ?? -9);
    R.root.position.copy(R.pos); R.root.rotation.set(0, R.yaw, 0);
    if (!L.up && L.seat) { R.thrown(1, { side: L.side = R.limpS || 1, at: (this._at ??= new V()).copy(R.pos), yaw: R.yaw, seat: (this._seat ??= new V()).copy(R.pos).setY(R.pos.y + 1) }); return; } // she lies as the horse threw her
    R.limp = false; if (!L.up) { R.fall(clamp(L.t / 1.35, 0, 1), L.side); if (L.t > .55 && !L.thud) { L.thud = 1; this.c.sound.thud?.(); this.c.fx?.dust?.(R.pos.x, R.pos.y + .06, R.pos.z, { x: 0, z: 0 }, 1); } return; }
    R.asleep = 0; const k = clamp((L.t - .35) / 1.5, 0, 1); (this._at ??= new V()).copy(R.pos); (this._seat ??= new V()).copy(R.pos).setY(R.pos.y + 1);
    R.thrown(.70 + .30 * k, { side: L.side, at: this._at, yaw: R.yaw, seat: this._seat }); if (k >= 1) this.lying = null; void t;
  }

  pose(R, v, palm) {
    if (this.healing) {
      const u = clamp(this.healing.t / this.healing.dur, 0, 1);
      const k = ss(0, .16, u) * (1 - ss(.84, 1, u));
      const ang = u * Math.PI * 5;
      R.head.rotation.x += .32 * k;
      R.head.rotation.y += .28 * k;
      R.torso.rotation.x += .08 * k;
      R.frown = Math.max(R.frown || 0, .40 * k);
      R.smile = 0;
      R.hold(1, v(.095, .175, .255), palm(1, v(-.35, .25, -.90), v(-.85, .35, .35)), 'relax', v(.85, -.75, -.15));
      const rx = .145 + Math.cos(ang) * .060;
      const ry = .225 + Math.sin(ang) * .028;
      const rz = .200 + Math.max(-.02, Math.sin(ang) * .065);
      R.hold(0, v(rx, ry, rz), palm(0, v(-.75, -.25, -.60), v(.45, .35, .80)), 'pinch', v(-.85, -.65, .15));
      return;
    }
    if (this.pulling) {
      const p = this.pulling, a = p.a;
      const u = clamp(p.t / p.dur, 0, 1);
      const grip = ss(0, .34, u) * (1 - ss(.85, 1, u));
      const yank = ss(.52, .84, u);
      const strain = ss(.30, .52, u) * (1 - yank);
      const trem = strain * Math.sin(u * 95) * .005;
      R.head.rotation.x += .26 * grip - .22 * yank;
      R.head.rotation.y += clamp(a.p.x * 2.2, -.35, .35) * grip;
      R.torso.rotation.x += .06 * strain - .09 * yank;
      R.frown = Math.max(R.frown || 0, .85 * Math.max(strain, yank));
      R.smile = -.35;
      const gx = clamp(a.p.x - a.inDir.x * (.13 + .24 * yank), -.22, .22) + trem;
      const gy = clamp(a.p.y - a.inDir.y * (.13 + .24 * yank), .08, .38);
      const gz = Math.max(.14, a.p.z - a.inDir.z * (.13 + .24 * yank));
      R.hold(0, v(gx - .025, gy, gz), palm(0, v(.65, -.15, -.75), v(.25, .60, .75)), 'pinch', v(-.85, -.70, -.10));
      R.hold(1, v(gx + .025, gy - .015, gz + .01), palm(1, v(-.65, -.15, -.75), v(-.25, .60, .75)), 'pinch', v(.85, -.70, -.10));
    }
  }

  actions(near, R) {
    if (this.dying) return;
    if (this.deathBag) {
      const b = this.deathBag, p = R?.pos || R || this.c.rider.pos, on = Math.hypot(b.x - p.x, b.z - p.z) < 1.7; // before the flowers it lies in
      near(on ? p.x : b.x, on ? p.z : b.z, 2.3, 'Pick up my gear', () => this.recoverBag());
    }
    if (this.stuck.length > 0 && !this.s.combat?.inCombat?.() && !this.pulling && !this.healing && (this.c.rider?.speed || 0) < .4) {
      const p = R?.pos || R || this.c.rider.pos;
      near(p.x, p.z, 1.5, 'Pull arrow out', () => this.pullArrow());
    }
  }

  marks(add) {
    if (this.deathBag) add('x', this.deathBag.x, this.deathBag.z, 'My dropped gear', '#e04a34', 4);
  }

  mapMark() {
    return this.deathBag ? { x: this.deathBag.x, z: this.deathBag.z } : null;
  }

  night() {
    this.bandaged = 0; this.clearStuck(); this.healing = this.pulling = null;
    this.hp = 1;
    this.stam = this.maxStam();
    this.exhausted = false;
    this.bleedT = 0;
    this.hurtT = 0;
    this.hurtFlash = 0;
  }

  data() {
    const b = this.deathBag;
    return {
      hp: +this.hp.toFixed(3),
      stam: +this.stam.toFixed(3),
      bandaged: Math.round(this.bandaged || 0),
      deathBag: b ? {
        x: +b.x.toFixed(2),
        z: +b.z.toFixed(2),
        items: { ...b.items }, tool: b.tool || undefined,
        meals: (b.meals || []).map(m => ({ ...m })),
      } : null,
    };
  }

  load(d) {
    this.lying = this.dying = this.healing = this.pulling = null; this.clearStuck(); if (this.c.rider) { this.c.rider.asleep = 0; this.c.rider.limp = false; }
    this.removeSatchel();
    this.deathBag = null;
    if (!d || typeof d !== 'object') return;
    this.hp = clamp(Number.isFinite(+d.hp) ? +d.hp : 1, .1, 1);
    this.stam = clamp(Number.isFinite(+d.stam) ? +d.stam : this.maxStam(), 0, this.maxStam());
    this.exhausted = this.stam <= .01;
    this.bandaged = Math.max(0, Number.isFinite(+d.bandaged) ? +d.bandaged : 0);
    const b = d.deathBag;
    if (b && Number.isFinite(+b.x) && Number.isFinite(+b.z)) {
      const items = {};
      if (b.items && typeof b.items === 'object') {
        for (const k in b.items) {
          const n = Math.floor(+b.items[k] || 0);
          if (n > 0) items[k] = n;
        }
      }
      const meals = Array.isArray(b.meals) ? b.meals.filter(m => m && m.name).slice(0, 40) : [];
      if (Object.keys(items).length > 0 || meals.length > 0) {
        this.deathBag = { x: +b.x, z: +b.z, items, meals, tool: typeof b.tool === 'string' ? b.tool : null, G: this.makeSatchel(+b.x, +b.z) };
      }
    }
  }
}
