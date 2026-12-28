// Coral Islet: a small swimmable second island off the northeast coast with a fresh spring pool,
// abundant glowcaps/lilies/bugloss, a Hermit's Sea Chest, and the Tidebell Shrine (which awards the Luminous brush).
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { ISLET, isletOffshore, height, noise, smooth as ss, sky } from './island.js';
import { addLOD, frondTexture, palmGeometry } from './world.js';
import { fieldstone, oldWood } from './matter.js';
import { bellPiece } from './reef.js';
import { LOOKS } from './clothes.js';
import { WEAR } from './wardrobe.js';
import { makeWeaponMesh } from './weapons.js';
const { sin, cos, max, hypot, PI } = Math;

const ISLET_CLOTHES = ['coralbelt', 'seaglass', 'reefsarong'];
const SHRINE_CARD = '<svg viewBox="0 0 24 24" width="54" style="fill:none;stroke:#1e8d84;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"><path d="M4 20l6-6M10 14c1.5-2.5 4-5 8-8 1.2 1.2-1.5 5.5-5 7.5zM16 4l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8zM5 8l.5 1.2 1.2.5-1.2.5L5 11.4l-.5-1.2L3.3 9.7l1.2-.5z"/></svg>';

export class Islet {
  constructor(s) {
    this.s = s; this.c = s.c;
    this.G = new THREE.Group();
    this.bowls = [0, 0, 0];
    this.solved = false;
    this.chestOpen = false;
    this.gotTrident = false;
    this.bellT = 0;
    this.shrine = { x: ISLET.x + ISLET.crag.dx, z: ISLET.z + ISLET.crag.dz };
    this.pool = { x: ISLET.x + ISLET.pool.dx, z: ISLET.z + ISLET.pool.dz, r: ISLET.pool.r, y: ISLET.pool.y };
    this.chest = { x: ISLET.x + 15.5, z: ISLET.z + 16.5 };
    this.tridentAt = { x: this.pool.x - 8.6, z: this.pool.z + 6.8 };
    this.buildTerrain();
    this.buildPool();
    this.buildPalmsAndRocks();
    this.buildShrine();
    this.buildChest();
    this.buildTridentRelic();
    this.buildFlora();
    s.group.add(this.G);
  }
  buildTerrain() {
    const A = 72, R = 30, MAXR = 64;
    const pos = [], col = [], idx = [];
    const cSand = new THREE.Color('#dfc896'), cWet = new THREE.Color('#ab9266'), cGrass = new THREE.Color('#5a8640'), cMoss = new THREE.Color('#3f6b36'), cRock = new THREE.Color('#b7ae9c'), cPool = new THREE.Color('#6fb5a8'), tmp = new THREE.Color();
    for (let j = 0; j <= R; j++) {
      const fr = j / R, rad = fr * fr * MAXR;
      for (let i = 0; i <= A; i++) {
        const a = i / A * PI * 2, x = ISLET.x + cos(a) * rad, z = ISLET.z + sin(a) * rad;
        const y = height(x, z), io = isletOffshore(x, z);
        pos.push(x, y, z);
        const pd = hypot(x - this.pool.x, z - this.pool.z);
        const n = noise(x * .14 + 4, z * .14 + 9) * .16 - .08;
        if (pd < this.pool.r + 1.5 && y < this.pool.y + .22) tmp.copy(cPool).lerp(cSand, ss(this.pool.r - 1.5, this.pool.r + 1.5, pd));
        else if (y < .45 || io > -2) tmp.copy(cWet).lerp(cSand, ss(-.4, .55, y));
        else {
          tmp.copy(cSand).lerp(cGrass, ss(1.05, 2.15, y) * ss(-3, -12, io));
          tmp.lerp(cMoss, ss(2.4, 4.2, y) * .35);
          tmp.lerp(cRock, ss(4.0, 7.2, y));
        }
        tmp.offsetHSL(0, 0, n * .35);
        col.push(tmp.r, tmp.g, tmp.b);
      }
    }
    const stride = A + 1;
    for (let j = 0; j < R; j++) for (let i = 0; i < A; i++) {
      const a = j * stride + i, b = a + 1, c = a + stride, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .94 }));
    m.receiveShadow = true; m.castShadow = true;
    this.G.add(m);
  }
  buildPool() {
    const g = new THREE.CircleGeometry(this.pool.r + .5, 36).rotateX(-PI / 2);
    const mat = new THREE.MeshStandardMaterial({ color: '#2ea8a0', roughness: .14, metalness: .18, transparent: true, opacity: .78 });
    const m = new THREE.Mesh(g, mat);
    m.position.set(this.pool.x, this.pool.y, this.pool.z);
    m.receiveShadow = true;
    this.G.add(m);
  }
  buildPalmsAndRocks() {
    const s = this.s, c = this.c, rocks = [];
    const palmSpots = [
      [18, 8], [24, -4], [19, -20], [3, -25], [-16, -21],
      [-26, -5], [-21, 21], [-3, 27], [9, 24], [25, 13],
    ].map(([dx, dz]) => [ISLET.x + dx, ISLET.z + dz, height(ISLET.x + dx, ISLET.z + dz)]).filter(q => q[2] > .4);
    if (palmSpots.length) {
      const pg = palmGeometry(7.2, 1.8, 20, 7, .70, { dead: 2, fall: 1.75, nut: 1 });
      const tm = oldWood('#8a735a'), fm = new THREE.MeshStandardMaterial({ map: frondTexture(), alphaTest: .38, side: THREE.DoubleSide, roughness: .55, vertexColors: true });
      const tIM = new THREE.InstancedMesh(pg.trunk, tm, palmSpots.length);
      const fIM = new THREE.InstancedMesh(pg.fronds, fm, palmSpots.length);
      tIM.castShadow = tIM.receiveShadow = fIM.castShadow = fIM.receiveShadow = true;
      const O = new THREE.Object3D();
      palmSpots.forEach(([x, z, y], k) => {
        const a = Math.atan2(-(z - ISLET.z), x - ISLET.x) + (k % 2 ? .45 : -.35);
        const sc = .85 + (k % 4) * .11;
        O.position.set(x, y - .12, z); O.rotation.set(0, a, 0); O.scale.set(sc, sc * (.92 + (k % 3) * .08), sc); O.updateMatrix();
        tIM.setMatrixAt(k, O.matrix); fIM.setMatrixAt(k, O.matrix);
        c.solids.push({ x, z, r: .38 });
      });
      tIM.instanceMatrix.needsUpdate = fIM.instanceMatrix.needsUpdate = true;
      this.G.add(tIM, fIM);
    }
    const rockSpots = [
      [-28, 12, 2.2], [-24, 24, 1.7], [-32, -11, 2.1], [-18, -28, 1.8],
      [2, -33, 1.6], [28, -19, 1.9], [31, 4, 1.5], [22, 24, 1.7],
      [-4, 16, 1.2], [-18, 3, 1.3], [6, 12, 1.0], [17, -4, 1.1],
    ];
    for (let i = 0; i < rockSpots.length; i++) {
      const [dx, dz, rad] = rockSpots[i], x = ISLET.x + dx, z = ISLET.z + dz, y = height(x, z);
      const g = new THREE.IcosahedronGeometry(rad, 1), p = g.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const px = p.getX(j), py = p.getY(j), pz = p.getZ(j);
        const w = .78 + .38 * noise(px * 1.4 + i * 5, pz * 1.4 + py);
        p.setXYZ(j, px * w, py * w * .68, pz * w);
      }
      g.translate(x, y + rad * .24, z); g.computeVertexNormals();
      rocks.push(g);
      c.solids.push({ x, z, r: rad * .76, rock: 1, top: y + rad * .75 });
    }
    if (rocks.length) s.mesh(mergeGeometries(rocks), fieldstone(), this.G);
  }
  buildShrine() {
    const s = this.s, c = this.c, sx = this.shrine.x, sz = this.shrine.z, sy = height(sx, sz);
    const G = this.shrineG = new THREE.Group(); G.position.set(sx, sy, sz);
    const stone = fieldstone();
    const parts = [
      new THREE.CylinderGeometry(3.5, 3.85, .36, 20).translate(0, .14, 0),
      new THREE.CylinderGeometry(2.65, 2.9, .24, 18).translate(0, .40, 0),
      new THREE.CylinderGeometry(.38, .48, 1.05, 10).translate(0, .92, 0),
      new THREE.CylinderGeometry(.52, .42, .16, 10).translate(0, 1.48, 0),
    ];
    // 3 weathered coral-stone pillars + curved ring arch overhead
    for (let i = 0; i < 3; i++) {
      const a = i * PI * 2 / 3 + .35, px = cos(a) * 2.55, pz = sin(a) * 2.55;
      parts.push(new THREE.CylinderGeometry(.24, .30, 3.35, 9).translate(px, 2.0, pz));
      parts.push(new THREE.BoxGeometry(.64, .22, .64).rotateY(-a).translate(px, 3.72, pz));
      c.solids.push({ x: sx + px, z: sz + pz, r: .34 });
    }
    parts.push(new THREE.TorusGeometry(2.55, .20, 8, 28).rotateX(PI / 2).translate(0, 3.88, 0));
    // crossbeam for the hanging bronze tide-bell
    parts.push(new THREE.CylinderGeometry(.11, .11, 5.1, 8).rotateZ(PI / 2).translate(0, 3.88, 0));
    s.mesh(mergeGeometries(parts), stone, G);
    c.solids.push({ x: sx, z: sz, r: .54 });

    // hanging tide-bell
    this.bell = bellPiece();
    this.bell.position.set(0, 3.75, 0);
    this.bell.scale.setScalar(1.35);
    G.add(this.bell);

    // floating luminous brush prop above central pedestal (before player claims it)
    const brushG = this.brushProp = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(.024, .016, .42, 7).rotateZ(-.55), oldWood('#4b3a2c'));
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(.065, .16, 8).rotateZ(-.55).translate(.16, .20, 0), new THREE.MeshStandardMaterial({ color: '#78ffe8', emissive: '#22c8b4', emissiveIntensity: 1.4, roughness: .4 }));
    brushG.add(handle, tuft); brushG.position.set(0, 1.88, 0);
    G.add(brushG);

    // sea-fire beacon orb (blooms once all 3 tide-bowls are filled)
    this.beacon = new THREE.Mesh(new THREE.IcosahedronGeometry(.34, 2), new THREE.MeshStandardMaterial({ color: '#a8fff2', emissive: '#2eead0', emissiveIntensity: 2.2, roughness: .25, transparent: true, opacity: .92 }));
    this.beacon.position.set(0, 2.35, 0);
    this.beacon.visible = false;
    G.add(this.beacon);

    // 3 stone tide-bowls around the dais
    this.bowlSpots = [];
    this.bowlGlows = [];
    const capMat = new THREE.MeshStandardMaterial({ color: '#86ffea', emissive: '#1cc8b4', emissiveIntensity: 1.65, roughness: .38 });
    const stemMat = new THREE.MeshStandardMaterial({ color: '#d2f5ee', emissive: '#168074', emissiveIntensity: .6, roughness: .6 });
    for (let i = 0; i < 3; i++) {
      const a = i * PI * 2 / 3 + .35 + PI / 3, bx = cos(a) * 2.25, bz = sin(a) * 2.25;
      const bGeo = mergeGeometries([
        new THREE.CylinderGeometry(.40, .28, .48, 12).translate(0, .62, 0),
        new THREE.TorusGeometry(.36, .06, 6, 14).rotateX(PI / 2).translate(0, .86, 0),
      ]);
      const bm = s.mesh(bGeo, stone, G); bm.position.set(bx, 0, bz);
      const gl = new THREE.Group(); gl.position.set(bx, .88, bz);
      for (let m = 0; m < 4; m++) {
        const ma = m * PI / 2 + .4, mr = m ? .13 : 0, mh = m ? .11 : .16, cr = m ? .08 : .12;
        const st = new THREE.Mesh(new THREE.CylinderGeometry(cr * .25, cr * .32, mh, 6), stemMat); st.position.set(cos(ma) * mr, mh * .5, sin(ma) * mr);
        const cp = new THREE.Mesh(new THREE.SphereGeometry(cr, 8, 6, 0, PI * 2, 0, PI * .58), capMat); cp.position.set(cos(ma) * mr, mh, sin(ma) * mr);
        gl.add(st, cp);
      }
      gl.visible = false; G.add(gl);
      this.bowlGlows.push(gl);
      this.bowlSpots.push({ i, x: sx + bx, z: sz + bz, y: sy + .9 });
      c.solids.push({ x: sx + bx, z: sz + bz, r: .42 });
    }
    this.G.add(G);
    addLOD({ x: sx, z: sz, r: 0, near: [G], d: 210 });
  }
  buildChest() {
    const s = this.s, c = this.c, cx = this.chest.x, cz = this.chest.z, cy = height(cx, cz);
    const G = this.chestG = new THREE.Group(); G.position.set(cx, cy - .04, cz); G.rotation.y = -.7;
    const wood = oldWood('#6b5846'), brass = new THREE.MeshStandardMaterial({ color: '#c9a24b', metalness: .65, roughness: .4 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(.84, .44, .50).translate(0, .22, 0), wood);
    body.castShadow = body.receiveShadow = true; G.add(body);
    this.chestLid = new THREE.Group(); this.chestLid.position.set(0, .44, -.24);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .86, 10, 1, false, 0, PI).rotateZ(PI / 2).translate(0, 0, .24), wood);
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(.10, .12, .05).translate(0, -.04, .49), brass);
    lid.castShadow = true; this.chestLid.add(lid, clasp); G.add(this.chestLid);
    this.G.add(G);
    c.solids.push({ x: cx, z: cz, r: .52 });
    addLOD({ x: cx, z: cz, r: 0, near: [G], d: 120 });
  }
  buildTridentRelic() {
    const s = this.s, c = this.c, tx = this.tridentAt.x, tz = this.tridentAt.z, ty = height(tx, tz);
    const G = this.tridentG = new THREE.Group(); G.position.set(tx, ty, tz);
    const plinth = mergeGeometries([
      new THREE.CylinderGeometry(.68, .82, .38, 10).translate(0, .16, 0),
      new THREE.CylinderGeometry(.42, .56, .28, 9).translate(0, .44, 0),
    ]);
    s.mesh(plinth, fieldstone(), G);
    this.tridentProp = makeWeaponMesh('trident');
    this.tridentProp.position.set(0, .92, 0);
    this.tridentProp.rotation.set(.10, .65, -.06);
    G.add(this.tridentProp);
    this.G.add(G);
    c.solids.push({ x: tx, z: tz, r: .58 });
    addLOD({ x: tx, z: tz, r: 0, near: [G], d: 130 });
  }
  buildFlora() {
    const s = this.s;
    // Pickable glowcap mushrooms, water lilies, and red bugloss on Coral Islet (wired directly into s.forage.spots!)
    const mushPts = [
      [-16, 14], [-6, 16], [-18, 5], [-9, 1],
      [-2, 13], [4, 2], [16, -2], [-12, -10],
    ];
    const capM = new THREE.MeshStandardMaterial({ color: '#78ffe8', emissive: '#1ea898', emissiveIntensity: 1.05, roughness: .45 });
    const mushParts = [];
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * PI * 2, r = k ? .12 + (k % 2) * .06 : 0, h = k ? .10 + (k % 3) * .04 : .18, cr = k ? .065 + (k % 2) * .025 : .10;
      mushParts.push(new THREE.CylinderGeometry(cr * .25, cr * .32, h, 5).translate(cos(a) * r, h * .5, sin(a) * r));
      mushParts.push(new THREE.SphereGeometry(cr, 7, 5, 0, PI * 2, 0, PI * .58).translate(cos(a) * r, h, sin(a) * r));
    }
    const mushGeo = mergeGeometries(mushParts);
    const mIM = new THREE.InstancedMesh(mushGeo, capM, mushPts.length);
    mIM.castShadow = true;
    const O = new THREE.Object3D();
    mushPts.forEach(([dx, dz], i) => {
      const x = ISLET.x + dx, z = ISLET.z + dz, y = height(x, z);
      O.position.set(x, y, z); O.rotation.set(0, i * 1.3, 0); O.scale.setScalar(.95 + (i % 3) * .18); O.updateMatrix();
      mIM.setMatrixAt(i, O.matrix);
      s.forage.spots.push({ id: 'mushroom', label: 'Pick glowing mushrooms', n: 2, x, z, m: mIM, i, matrix: O.matrix.clone(), back: 0 });
    });
    mIM.instanceMatrix.needsUpdate = true; this.G.add(mIM);

    // Floating water lilies in the tidal spring pool
    const lilyPts = [[-3.2, -1.8], [2.8, -2.5], [3.6, 2.2], [-2.1, 3.0], [.4, -.4]];
    const padG = new THREE.CircleGeometry(.34, 12, .25, PI * 1.85).rotateX(-PI / 2);
    const petG = []; for (let p = 0; p < 7; p++) { const a = p / 7 * PI * 2; petG.push(new THREE.ConeGeometry(.065, .17, 4).rotateZ(.9).rotateY(a).translate(cos(a) * .07, .06, sin(a) * .07)); }
    const lPadIM = new THREE.InstancedMesh(padG, new THREE.MeshStandardMaterial({ color: '#3b7b38', roughness: .65, side: THREE.DoubleSide }), lilyPts.length);
    const lFlwIM = new THREE.InstancedMesh(mergeGeometries(petG), new THREE.MeshStandardMaterial({ color: '#f7c5d2', roughness: .5 }), lilyPts.length);
    lilyPts.forEach(([dx, dz], i) => {
      const x = this.pool.x + dx, z = this.pool.z + dz, y = this.pool.y + .025;
      O.position.set(x, y, z); O.rotation.set(0, i * 1.7, 0); O.scale.setScalar(1); O.updateMatrix();
      lPadIM.setMatrixAt(i, O.matrix); lFlwIM.setMatrixAt(i, O.matrix);
      s.forage.spots.push({ id: 'lily', label: 'Pick water lily', n: 1, x, z, m: lFlwIM, i, matrix: O.matrix.clone(), back: 0 });
    });
    lPadIM.instanceMatrix.needsUpdate = true; lFlwIM.instanceMatrix.needsUpdate = true;
    this.G.add(lPadIM, lFlwIM);

    // Crimson red bugloss spikes on the crag slopes
    const bugPts = [[-20, 11], [-14, 19], [-5, 19], [-21, -2], [-2, -2]];
    const bGeo = mergeGeometries([
      new THREE.CylinderGeometry(.03, .06, .95, 6).translate(0, .48, 0),
      new THREE.ConeGeometry(.14, .75, 7).translate(0, .78, 0),
    ]);
    const bIM = new THREE.InstancedMesh(bGeo, new THREE.MeshStandardMaterial({ color: '#c82a38', roughness: .72 }), bugPts.length);
    bIM.castShadow = true;
    bugPts.forEach(([dx, dz], i) => {
      const x = ISLET.x + dx, z = ISLET.z + dz, y = height(x, z);
      O.position.set(x, y, z); O.rotation.set(0, i * 1.1, 0); O.scale.setScalar(.9 + (i % 3) * .18); O.updateMatrix();
      bIM.setMatrixAt(i, O.matrix);
      s.forage.spots.push({ id: 'bugloss', label: 'Pick red bugloss', n: 2, x, z, m: bIM, i, matrix: O.matrix.clone(), back: 0 });
    });
    bIM.instanceMatrix.needsUpdate = true; this.G.add(bIM);
  }
  sync() {
    for (let i = 0; i < 3; i++) this.bowlGlows[i].visible = !!this.bowls[i];
    this.beacon.visible = this.solved;
    this.brushProp.visible = !this.solved;
    this.chestLid.rotation.x = this.chestOpen ? -1.45 : 0;
    if (this.tridentProp) this.tridentProp.visible = !this.gotTrident;
  }
  fillBowl(i) {
    const s = this.s, c = this.c;
    if (this.bowls[i]) return;
    if (!(s.items.mushroom > 0)) return c.toast('Each tide-bowl wants a glowing mushroom. Plenty grow round the crag.', 3400);
    s.items.mushroom--;
    this.bowls[i] = 1;
    this.sync();
    c.sound.chime(.22);
    const b = this.bowlSpots[i];
    for (let k = 0; k < 14; k++) c.fx.emit(b.x + (Math.random() - .5) * .35, b.y + .1, b.z + (Math.random() - .5) * .35, (Math.random() - .5) * .8, .8 + Math.random() * 1.1, (Math.random() - .5) * .8, .045, 1.5, [.4, 2.4, 2.1], 1, -.2);
    const n = this.bowls.filter(Boolean).length;
    if (n < 3) {
      c.toast(`Sea-fire catches in the stone (${n} of 3 bowls lit).`, 2800);
    } else {
      this.awaken();
    }
    s.dirty = true; s.save();
  }
  awaken() {
    const s = this.s, c = this.c;
    this.solved = true;
    this.bellT = 1.4;
    this.sync();
    c.sound.tada(true);
    c.sound.chime(.35);
    c.input.rumble(.55, 320);
    for (let k = 0; k < 36; k++) {
      const a = Math.random() * PI * 2, r = Math.random() * 2.4;
      c.fx.emit(this.shrine.x + cos(a) * r, this.shrineG.position.y + 1.2 + Math.random() * 1.8, this.shrine.z + sin(a) * r, cos(a) * .7, 1.0 + Math.random() * 1.6, sin(a) * .7, .055, 2.4, [.35, 2.6, 2.2], 1, -.25);
    }
    if (!(s.items.glowbrush > 0)) s.add('glowbrush', 1);
    s.flag('islet_shrine');
    s.deeds.hit('islet_shrine');
    s.card(SHRINE_CARD, 'Luminous brush', 'The tide-bell rang across the strait. Glowing dye is now unlocked for clothes, hair, and horse manes.', 'Tidebell Shrine', 7200);
    s.dirty = true; s.save();
  }
  openChest() {
    const s = this.s, c = this.c;
    if (this.chestOpen) return;
    this.chestOpen = true;
    this.sync();
    s.busy = .8;
    c.sound.creak?.(); c.sound.tada(false);
    s.add('gold', 12); s.add('clam', 4);
    const got = [];
    for (const id of ISLET_CLOTHES) if (LOOKS.has(id) && !s.items[id]) { s.items[id] = 1; (s.ward.news ??= new Set()).add(id); got.push(WEAR[id]?.[1] || id); }
    c.toast(got.length ? `A hermit’s sea chest! Found ${got.join(', ')} and twelve gold coins.` : 'A hermit’s sea chest! Twelve gold coins and reef shells.', 4400);
    if (got.length) s.ward.tell();
    s.dirty = true; s.save();
  }
  takeTrident() {
    const s = this.s, c = this.c;
    if (this.gotTrident) return;
    this.gotTrident = true;
    this.sync();
    s.busy = .7;
    s.add('trident', 1);
    if (s.ward && !s.ward.equipped?.('weapon')) s.ward.equip('trident');
    c.sound.chime(.28);
    c.sound.tada(false);
    const tx = this.tridentAt.x, tz = this.tridentAt.z, ty = height(tx, tz) + 1.1;
    for (let k = 0; k < 18; k++) c.fx.emit(tx + (Math.random() - .5) * .5, ty + Math.random() * .8, tz + (Math.random() - .5) * .5, (Math.random() - .5) * 1.1, .8 + Math.random() * 1.2, (Math.random() - .5) * 1.1, .042, 1.4, [.38, 2.3, 1.9], 1, -.2);
    c.toast('A sea-king’s bronze trident! Wide thrust, heavy knockback, and ready to charge from horseback.', 4400);
    s.dirty = true; s.save();
  }
  actions(near, R) {
    if (hypot(R.x - ISLET.x, R.z - ISLET.z) > 65) return;
    if (!this.solved) {
      near(this.shrine.x, this.shrine.z, 2.2, 'Read the shrine stone', () => {
        this.c.toast('Three tide-bowls wait for caps that remember the moon. Fill all three with glowcaps.', 4200);
      });
      for (const b of this.bowlSpots) {
        if (!this.bowls[b.i]) near(b.x, b.z, 1.9, 'Place glowcap in bowl', () => this.fillBowl(b.i));
      }
    } else {
      near(this.shrine.x, this.shrine.z, 2.4, 'Ring the tide-bell', () => {
        this.bellT = 1.1; this.c.sound.chime(.30);
        for (let k = 0; k < 16; k++) this.c.fx.emit(this.shrine.x + (Math.random() - .5) * 1.4, this.shrineG.position.y + 2.2, this.shrine.z + (Math.random() - .5) * 1.4, (Math.random() - .5) * .9, .9 + Math.random(), (Math.random() - .5) * .9, .045, 1.8, [.35, 2.4, 2.1], 1, -.2);
        this.c.toast('Clear bronze over salt water.', 2200);
      });
    }
    if (!this.chestOpen) {
      near(this.chest.x, this.chest.z, 2.1, 'Open the sea chest', () => this.openChest());
    }
    if (!this.gotTrident) {
      near(this.tridentAt.x, this.tridentAt.z, 2.2, 'Pull the sea-trident', () => this.takeTrident());
    }
  }
  marks(add) {
    if (this.s.seen.islet) add('shrine', this.shrine.x, this.shrine.z, 'Tidebell Shrine', this.solved ? '#66f0df' : '#ffd27a', 1);
  }
  mapMarks() {
    return this.s.seen.islet ? [{ x: this.shrine.x, z: this.shrine.z, k: 'shrine', name: 'Tidebell Shrine', col: this.solved ? '#1e8d84' : '#c68d2e' }] : [];
  }
  update(dt, t) {
    const s = this.s, me = this.c.me();
    const d = hypot(me.x - ISLET.x, me.z - ISLET.z);
    if (!s.seen.islet && isletOffshore(me.x, me.z) < 0) {
      s.seen.islet = 1; s.eye.look(ISLET.x, ISLET.z, 68);
      s.deeds.hit('islet'); s.log('place', 'Coral Islet'); s.diary.news = true;
      this.c.sound.chime(.16);
      s.card(SHRINE_CARD, 'Coral Islet', 'A small limestone islet across the turquoise strait. A stone shrine crowns the western crag.', 'Discovered', 5600);
      s.dirty = true; s.save();
    }
    if (this.brushProp.visible) {
      this.brushProp.position.y = 1.88 + sin(t * 2.1) * .08;
      this.brushProp.rotation.y = t * .9;
    }
    if (this.beacon.visible) {
      this.beacon.position.y = 2.35 + sin(t * 1.8) * .09;
      this.beacon.rotation.y = t * .6;
      if (d < 150) s.lights.add(this.shrine.x, this.shrineG.position.y + 2.4, this.shrine.z, .85 + .55 * sky.uNight.value);
      if (d < 45 && Math.random() < dt * 2.5) this.c.fx.emit(this.shrine.x + (Math.random() - .5) * 1.5, this.shrineG.position.y + 2.0, this.shrine.z + (Math.random() - .5) * 1.5, (Math.random() - .5) * .3, .5 + Math.random() * .5, (Math.random() - .5) * .3, .035, 1.5, [.3, 2.3, 2.0], .85, -.15);
    }
    if (this.tridentProp?.visible && d < 32 && Math.random() < dt * 1.8) {
      const tx = this.tridentAt.x, tz = this.tridentAt.z, ty = this.tridentG.position.y + 2.1;
      this.c.fx.emit(tx + (Math.random() - .5) * .35, ty, tz + (Math.random() - .5) * .35, 0, .28, 0, .032, 1.1, [.45, 2.3, 1.9], .85, -.1);
    }
    if (this.bellT > 0) {
      this.bellT = max(0, this.bellT - dt * .35);
      const a = this.bellT * this.bellT;
      this.bell.rotation.z = sin(t * 6.0) * .38 * a;
      if (this.bell.clap) this.bell.clap.rotation.z = sin(t * 6.0 - 1.0) * .28 * a;
    }
  }
  data() { return { b: this.bowls, s: this.solved ? 1 : 0, c: this.chestOpen ? 1 : 0, t: this.gotTrident ? 1 : 0 }; }
  load(d) {
    if (!d) return;
    if (Array.isArray(d.b) && d.b.length === 3) this.bowls = d.b.map(q => q ? 1 : 0);
    this.solved = !!d.s;
    this.chestOpen = !!d.c;
    this.gotTrident = !!d.t;
    this.sync();
  }
}
