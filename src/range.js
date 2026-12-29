// Behind the beach where she washed up somebody practised with a bow: a rail to hang it on, three straw targets, a line of advice.
// The bow is still there. The targets are real ones: arrows stay in them until she pulls them out, and every one steadies her hand (archery.js).
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, noise } from './island.js';
import { addLOD } from './world.js';
import { wipe } from './landpack.js';
import { paint } from './props.js';
import { straw } from './matter.js';
import { campWood, ropeMat, lashing } from './landcamp.js';
import { targetShape } from './archery.js';
import { box, cyl, woodMat } from './survival.js';
const V = THREE.Vector3, v = (x, y, z) => new V(x, y, z), { hypot, sin, cos, PI, max } = Math;
/** where she stands, and which way she shoots. The first on which nothing of her own is in the way. Targets: how far, how much to the side, how crooked */
const AT = [[452, 216, 11 * PI / 6], [410, 216, 0], [440, 276, 11 * PI / 6], [524, 126, 5 * PI / 6]], FAR = [[9, 0, .03], [15.5, 2.5, -.12], [23, -2.7, .10]], HIGH = 1.12, LEAN = .15;
export class Range {
  constructor(s) { this.s = s; this.c = s.c; this.T = []; this.run = 0; }
  own(x, z, a) { const s = this.s; for (let t = -3; t < 26; t += 3) { const X = x + sin(a) * t, Z = z + cos(a) * t; if (s.builds.some(b => hypot(b.x - X, b.z - Z) < 5) || (s.stable?.L || []).some(b => hypot(b.x - X, b.z - Z) < 11) || s.farm.P.some(p => hypot(p.x - X, p.z - Z) < 4) || s.ranch.segs.some(q => s.ranch.dist(q, { x: X, z: Z }) < 5)) return true; } return false; }
  build() {
    const s = this.s, c = this.c, i = s.flags.range ? s.flags.range - 1 : max(0, AT.findIndex(q => !this.own(...q))), [x, z, yaw] = AT[i]; if (!s.flags.range) s.flags.range = i + 1; Object.assign(this, { x, z, yaw }); const at = (a, b) => [x + cos(yaw) * a + sin(yaw) * b, z - sin(yaw) * a + cos(yaw) * b], spots = [[0, .75, 1.5], ...FAR.map(([d, e]) => [e, d, 1.1])].map(([a, b, r]) => [...at(a, b), r]); c.sights.spots.range = { x: at(0, 6)[0], z: at(0, 6)[1], r: 16 };
    wipe((a, b, r) => spots.some(q => hypot(q[0] - a, q[1] - b) < q[2] + .5 * r)); for (let t = -1; t < 23; t += 1.1) for (const e of [-.7, .7]) c.mow?.(...at(e * (1 + t * .03), t));
    const put = (G, g, m, y = 0) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.position.y = y; G.add(o); return o; }, group = (X, Z, r) => { const G = new THREE.Group(); G.position.set(X, height(X, Z), Z); G.rotation.set(0, yaw + r, 0); s.group.add(G); return G; }, [boss, wood, rope] = targetShape(), old = woodMat('#8b7a62', 0), hay = straw(), ropes = ropeMat(), camp = campWood();
    /* the targets look back at whoever shoots */
    for (const [d, e, k] of FAR) { const [X, Z] = at(e, d), G = group(X, Z, k); G.rotation.z = k * .8; const w = put(G, wood, camp), r = put(G, rope, ropes), b = { id: 'target', x: X, z: Z, yaw: yaw + k, G, range: 1 }, m = b.boss = put(G, boss, hay, HIGH); m.rotation.x = LEAN; m.userData.aim = b; G.updateMatrixWorld(true); this.T.push(b); c.solids.push({ x: X, z: Z, r: .42 }); addLOD({ x: X, z: Z, r: 0, near: [m, w, r], d: 150 }); }
    // the rail with its peg, a tub for arrows, the board
    const G = this.G = group(...at(0, .75), 0), y0 = G.position.y, low = (a, b) => { const [X, Z] = at(a, b + .75); return height(X, Z) - y0; }, W = [cyl(.055, .045, v(-.95, low(-.95, 0) - .4, 0), v(-.97, 1.32, .02), 9), cyl(.055, .042, v(.95, low(.95, 0) - .4, 0), v(.93, 1.52, -.02), 9), cyl(.036, .032, v(-1.12, 1.02, .01), v(1.10, 1.06, -.01), 9), cyl(.013, .010, v(-.42, 1.045, -.02), v(-.43, 1.10, -.13), 6), cyl(.013, .010, v(-.16, 1.05, -.02), v(-.15, 1.10, -.13), 6)]; put(G, mergeGeometries(W), old); put(G, mergeGeometries([lashing(-.96, 1.02, .01, .064, 'y', 4, 5), lashing(.94, 1.055, 0, .062, 'y', 4, 8)]), ropes);
    { const y = low(.42, -.10), B = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; B.push(box(.092, .40 - .05 * (noise(i * 3, 4) > .7 ? 1 : 0), .016, .42 + sin(a) * .165, y + .19, -.12 + cos(a) * .165, 0, a, 0)); } put(G, mergeGeometries(B), old); }
    { const g = paint(new THREE.PlaneGeometry(.27, .34, 8, 8), (X, Y) => .86 + .16 * noise(X * 22 + 4, Y * 22) - (Y < -.13 ? .12 : 0)), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i); P.setZ(i, .012 + (Y < 0 ? .05 * (Y / .17) ** 2 * (.6 + X * 2) : 0)); } g.computeVertexNormals(); put(G, box(.40, .46, .022, .93, 1.24, -.062), old); const n = this.note = put(G, g.rotateY(PI).translate(.93, 1.24, -.076), new THREE.MeshStandardMaterial({ color: '#d9c9a0', vertexColors: true, roughness: .95, side: THREE.DoubleSide })); n.castShadow = false; put(G, mergeGeometries([[-.10, .14], [.11, .13]].map(([a, b]) => new THREE.SphereGeometry(.008, 8, 6).translate(.93 + a, 1.24 + b, -.092))), new THREE.MeshStandardMaterial({ color: '#4a4038', roughness: .6, metalness: .4 })); }
    // what she comes for
    const Q = this.kit = new THREE.Group(); G.add(Q); const bow = s.bowMesh(); bow.position.set(-.29, .62, -.13); bow.rotation.set(.06, -PI / 2 + .1, 0); Q.add(bow); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .025 + .03 * (i % 4), m = new THREE.Mesh(s.arrowGeo(), s.arrowM), d = v(sin(a) * .16, -1, cos(a) * .14).normalize(); m.castShadow = true; m.quaternion.setFromUnitVectors(v(0, 0, 1), d); m.position.set(.42 + sin(a) * r, low(.42, -.1) + .44 + .02 * (i % 3), -.12 + cos(a) * r); Q.add(m); }
    G.updateMatrixWorld(true); addLOD({ x, z, r: 0, near: [...G.children], d: 130 }); for (const e of [-.9, -.3, .3, .9]) { const [X, Z] = at(e, .75); c.solids.push({ x: X, z: Z, r: .16, h: 1.1 }); }
    this.bowAt = at(-.29, .55); this.noteAt = at(.93, .55); this.look();
  }
  /** the group itself comes and goes with the distance, so what is taken is hidden one by one */
  look() { this.kit?.children.forEach(m => { m.visible = !this.s.cast.has('bow'); }); }
  actions(near, R) { if (!this.G || hypot(R.x - this.x, R.z - this.z) > 5) return; const s = this.s; if (!s.cast.has('bow')) near(...this.bowAt, 1.9, 'Take the bow', () => { s.busy = .5; s.hands.take(this.bowAt[0], this.G.position.y + .95, this.bowAt[1], () => { s.cast.get('bow'); this.look(); }); }); near(...this.noteAt, 1.3, 'Read the note', () => this.read()); }
  read() { this.s.flag('rangenote'); this.s.lore.letter('Rules of the range', 'Nearest one first. Breathe out, then let go. Not the other way round.\n\nWhoever puts three running into the red need not cook that evening. I live alone, so I have cooked every evening since.', 'Nailed to a post, behind the beach'); document.querySelector('#page .sig').textContent = 'E.'; }
  /** an arrow in one of these: three in the red, one after the other, and her hands stay calm for a while */
  hit(ring) { this.run = ring === 10 ? this.run + 1 : 0; if (this.run < 3) return; this.run = 0; const s = this.s, day = s.diary.page.n; if (s.flags.rangeday === day) return; s.flags.rangeday = day; s.buff = { e: 'steady', t: 480 }; s.dirty = true; setTimeout(() => this.c.toast('Three running, all red. By the rules somebody else cooks tonight.', 4200), 1500); }
}
