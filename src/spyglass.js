// The lookout's spyglass. It came down with the mast and still hangs in the crow's nest, down the beach. Hold the big button and the island comes
// closer: a round picture, a little sway, and whatever she looks at for a moment she names, and sketches into her map.
import { high } from './screen.js';
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { height, offshore, shoreR, fresh, CAVE, TEMPLE, CONE, LAGOON, smooth as ss, sky } from './island.js';
import { SIGHTS } from './sights.js';
import { frame } from './rider.js';
import { hullwood, spar } from './wreckage.js';
import { paint } from './props.js';
import { ICON } from './icons.js';
const V = THREE.Vector3, { sin, cos, min, max, abs, PI, atan2, tan, hypot: hyp } = Math, { damp, clamp, lerp } = THREE.MathUtils, wrap = a => atan2(sin(a), cos(a)), v = (x, y, z) => new V(x, y, z), $ = id => document.getElementById(id), DEG = PI / 180;
/** how wide the picture is, in degrees: held still, and while it is swung about */
const STILL = 8.6, SWING = 15.5;
/** what there is to see. far: what she says when she has never been there, near: when she has */
export const SPY = [
  { id: 's_home', name: 'A roof and half a windmill', un: 'inland, west of the volcano', far: 'A roof! And half a windmill. Somebody lived there.', near: 'The homestead, small as a toy.', d: 'M3 12 12 4l9 8M5.500 10.500V20h13v-9.500M10 20v-5h4v5' },
  { id: 's_arch', name: 'A doorway in the rock', un: 'red rock, on the south coast', far: 'A hole in the red rock, big enough to ride through.', near: 'Red Arch. We fit through that.', d: 'M3 20v-7C3 2 21 2 21 13v7h-5v-7c0-5-8-5-8 0v7z' },
  { id: 's_stones', name: 'A ring of stones', un: 'somewhere in the green north', far: 'Stones, standing in a ring. Nobody does that by accident.', near: 'The old stones. Still standing around.', d: 'M3.500 20V10L7 8l1 12zM10 20V5l4-1 1 16zM17 20l1-9 3.500 1v8z' },
  { id: 's_bones', name: 'White ribs', un: 'white, on a beach in the west', far: 'Ribs, on the beach. Whatever it was, it was bigger than our ship.', near: 'The bones. From here you’d think they were driftwood.', d: 'M2 18c7-2 13-2 20 0M5.500 17C4 11 5 8 7.500 6M10.500 16c-1.500-6 0-9.500 2-12M15.500 16c-.500-5 .500-8 3-10' },
  { id: 's_temple', name: 'Pillars on the cape', un: 'at the far end of everything', far: 'Pillars. At the very end of the cape. Who builds there?', near: 'The temple. He has the best view of all of us.', d: 'M3 20.500h18M5 17.500h14M6.500 17.500V10.500M10.200 17.500v-7M13.800 17.500v-7M17.500 17.500v-7M4 10.500h16L12 4z' },
  { id: 's_light', name: 'A lighthouse', un: 'far north-west, right by the sea', far: 'A lighthouse! Standing in the surf, and all dark.', near: 'The old light. From here it looks as if somebody were home.', d: 'M6 21h12M8 21l1-11h6l1 11M9 10V6h6v4M8 6h8l-4-3.500z' },
  { id: 's_boat', name: 'A boat on dry land', un: 'on the south shore', far: 'A boat. On dry land, with a roof over it. And a horse is looking out of the front.', near: 'Ida’s boat, going nowhere, very elegantly.', d: 'M2.500 13c1 5 4 7 9 7s7-2 8-6.500zM19.500 13.500c.5-3-.5-5 .5-8.500l2 2.500-1 1' },
  { id: 's_cave', name: 'A dark gap', un: 'in the red hill', far: 'A dark gap in the red hill. A cave?', near: 'Our cave. The bats are out.', d: 'M2 20 4.500 10 11 5l7 2 4 13zM7.500 20c0-10 9-10 9 0' },
  { id: 'herd', name: 'Wild horses', un: 'they like open grass', far: 'Wild horses. One of them is looking straight at me.', d: 'M5 21c0-4 1-6 4-8-2 0-3 1-5 1.500L3 12l5-6 2-3 1.500 2.500C17 6 19.500 11 19 21' },
  { id: 'oxen', name: 'Wild oxen', un: 'slowly, somewhere on the grass', far: 'Oxen. Big ones, with birds on them.', d: 'M4 5c0 4 2 5 4 5M20 5c0 4-2 5-4 5M8 10c0-2 8-2 8 0v5l-1.500 5h-5L8 15zM10.500 17.500h3' },
  { id: 'goats', name: 'Goats', un: 'wherever it is hard to stand', far: 'Goats. Discussing something.', d: 'M7 9C4 8 4 4 4 3c3 1 5 3 5 5M17 9c3-1 3-5 3-6-3 1-5 3-5 5M8 9h8v5l-2 5h-4l-2-5zM11 19v2h2v-2' },
  { id: 'dolphins', name: 'Dolphins', un: 'out in the bay', far: 'Dolphins! Out there for the fun of it.', d: 'M3 17c3-9 10-11 17-7l1.500-2.500M20 10c-1 3-3 4.500-5.500 5L13 18l-1.500-2.500C8 15.500 5 15.500 3 17zM11 8.300 13.500 5l1.300 3.700' },
  { id: 'whale', name: 'A whale', un: 'far out, if she breathes', far: 'There she blows. I always wanted to say that.', d: 'M2 13c2 6 14 6 17-1 2 0 3-2 3-4-2 0-3 1-4 1.500C17 7 15 7 14 7M2 13c0-3 3-6 8-6M8 4c0-1.500-2-2-3-1M8 4c0-1.500 2-2 3-1M8 4v2' },
  { id: 'smoke', name: 'Smoke over the crater', un: 'look up', far: 'It smokes the way my uncle does. Slowly, and thinking about something.', d: 'M1.500 20 9 11h6l7.500 9zM12 9c-2-2 2-3 0-5M9 8C7.500 6.500 9.500 5 8 3M15 8c-1.500-1.500.5-3-1-5' },
  { id: 'sea', name: 'Something in the surf', un: 'what the tide brings', far: '', d: 'M4 6h12v9H4zM4 9h12M4 12h12M2 19c2-1.500 4-1.500 6 0s4 1.500 6 0 4-1.500 6 0' },
  { id: 'birds', name: 'Flamingos', un: 'pink, on one leg', far: 'Somebody left the pink ones out in the lagoon.', d: 'M12 21v-7M6 11.500c1.500 5 9.500 4.500 12-.500-3-2-6-1.500-8 0 3-2.500-2-4-1-6.500.700-1.800 3-1.500 3 .500l2.500.800' },
  { id: 'moon', name: 'The moon', un: 'after dark', far: 'It has mountains. Nobody ever told me it has mountains.', d: 'M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z' },
];
const CSS = `#lens{position:fixed;inset:0;z-index:2;pointer-events:none;visibility:hidden;--R:min(47.200vh,47.200vw);background:radial-gradient(ellipse 26vh 15vh at calc(50% - 20vh) calc(50% - 27vh),rgba(255,250,235,.075),transparent),radial-gradient(circle at 50% 50%,transparent calc(var(--R)*.60),rgba(24,14,6,.10) calc(var(--R)*.80),rgba(16,9,4,.40) calc(var(--R)*.925),rgba(120,64,20,.40) calc(var(--R)*.965),rgba(28,40,66,.62) calc(var(--R)*.980),#120a05 calc(var(--R)*.996),#5b4022 calc(var(--R)*1.004),#2a1a0c calc(var(--R)*1.020),#130b05 calc(var(--R)*1.10),#3a2712 calc(var(--R)*1.112),#0d0703 calc(var(--R)*1.135),#060302 calc(var(--R)*1.5));will-change:transform}
#lens svg{position:absolute;left:50%;top:50%;width:calc(var(--R)*2);height:calc(var(--R)*2);transform:translate(-50%,-50%) rotate(-90deg)}#lens circle{fill:none;stroke:#ffe0a0;stroke-width:.9;stroke-linecap:round;stroke-dasharray:0 400;opacity:0;transition:opacity .35s}
#lid{position:fixed;inset:0;z-index:6;background:#070402;opacity:0;pointer-events:none}body.glass #hud>*:not(.pad):not(#think){opacity:0!important;pointer-events:none!important}body.glass #hud>*:not(.pad):not(#think) *{pointer-events:none!important}body.glass .pad>*:not(#bAct){opacity:0!important;pointer-events:none}body.glass #hud{z-index:3}body.glass #hud::before{opacity:0!important}body.glass #think{box-shadow:none}body.glass #think i{display:none}`;
export class Glass {
  constructor(s) {
    this.s = s; this.seen = {}; this.marks = []; this.k = 0; this.on = this.fp = this.latch = false; this.yaw = this.pitch = this.wy = this.wp = 0; this.vy = this.vp = 0; this.fov = SWING; this.pan = 0; this.look = 0; this.eye = new V(); this.dir = new V(); this.focus = new V(); this.t = 0; this.ck = 0; this.calm = 0; this.whaleAt = null;
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); this.lens = document.createElement('div'); this.lens.id = 'lens'; this.lens.innerHTML = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47.400"/></svg>'; this.lid = document.createElement('div'); this.lid.id = 'lid'; document.body.insertBefore(this.lens, $('hud')); document.body.append(this.lid); this.arc = this.lens.querySelector('circle'); this.build(); this.nest();
  }
  get c() { return this.s.c; }
  // ---- what it is made of ----
  /** y runs from the eyepiece end to the big lens; the origin is the middle of the leather tube. Two brass draws slide out of it */
  build() {
    const s = this.s, G = this.mesh = new THREE.Group(), lathe = p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(q[0], q[1])), 22), brass = new THREE.MeshStandardMaterial({ color: '#c0923f', roughness: .36, metalness: .72, envMapIntensity: .8 }), hide = new THREE.MeshStandardMaterial({ color: '#4a2a18', roughness: .78 });
    const main = s.mesh(lathe([[.0215, -.118], [.0222, -.10], [.0235, 0], [.0250, .105], [.0252, .118]]), hide, G), rim = s.mesh(mergeGeometries([lathe([[.0145, -.134], [.0215, -.134], [.0236, -.130], [.0236, -.118], [.0222, -.114]]), lathe([[.0250, .108], [.0272, .114], [.0282, .122], [.0282, .148], [.0262, .152], [.0240, .150], [.0235, .140], [.001, .139]]), new THREE.TorusGeometry(.0246, .0016, 6, 22).rotateX(PI / 2).translate(0, .030, 0)]), brass, G); rim.castShadow = false; main.castShadow = true;
    this.d2 = s.mesh(lathe([[.0100, -.170], [.0172, -.170], [.0186, -.167], [.0186, -.156], [.0164, -.152], [.0164, .012]]), brass, G); this.d1 = s.mesh(lathe([[.004, -.182], [.0100, -.186], [.0162, -.184], [.0172, -.176], [.0160, -.166], [.0122, -.160], [.0122, .012]]), brass, G); this.d1.castShadow = this.d2.castShadow = false; this.draw(0); G.visible = false; s.group.add(G);
  }
  draw(k) { this.ext = k; this.d2.position.y = -.118 + .150 * (1 - k); this.d1.position.y = this.d2.position.y - .165 * k + .003; this.d2.visible = this.d1.visible = true; }
  /** how far the eyepiece lies behind the middle */
  get back() { return -(this.d1.position.y - .186); }
  /** the crow's nest: a barrel cut open on one side, two iron hoops and a snapped piece of the mast, on its side in the sand */
  nest() {
    const s = this.s, [x, z] = s.cast.spot(.62, 10.5, 2.2), a = atan2(z, x), g = this.top = new THREE.Group(), wood = [], q = (i, k) => { const n = sin(i * 12.99 + k * 78.2) * 43758.5; return n - Math.floor(n); }, N = 17;
    for (let i = 0; i < N; i++) { if (i === 4 || i === 5 || i === 12) continue; const w = i / N * 2 * PI, H = 1.02 - (q(i, 1) < .34 ? .16 + .34 * q(i, 2) : 0), b = new THREE.BoxGeometry(.185, H, .030, 4, 12, 1), p = b.attributes.position, u = b.attributes.uv; for (let j = 0; j < p.count; j++) { const Y = p.getY(j) + H / 2, X = p.getX(j), belly = .47 + .055 * sin(min(1, Y / 1.02) * PI), t = H < 1 && Y > H - .14 ? (Y - H + .14) * (.5 + 1.1 * abs(sin(X * 40 + i * 3))) : 0; p.setXYZ(j, X * (belly / .50), Y - t, p.getZ(j) + belly - X * X * .5); u.setXY(j, Y * .5 + i * .31, X * 1.3 + i * .17); } b.computeVertexNormals(); b.rotateY(w + (q(i, 3) - .5) * .05); const k = 1.02 + .40 * q(i, 4), n = b.toNonIndexed(), uv = n.attributes.uv, m = paint(n, (_, y) => k * (y < .1 ? .72 : 1) * (.9 + .14 * sin(y * 31 + i))); m.setAttribute('uv', uv); wood.push(m); }
    { const f = new THREE.CylinderGeometry(.46, .46, .04, 26).translate(0, .06, 0).toNonIndexed(), uv = f.attributes.uv, m = paint(f, (X, y, Z) => .84 + .2 * abs(sin(X * 9)) - (abs(((X + 5) % .17) - .085) > .078 ? .32 : 0)); m.setAttribute('uv', uv); wood.push(m); }
    const mast = spar(3.1, .088, .072, 9).translate(0, -1.05, 0); mast.translate(-.535, 0, .335); wood.push(mast); const fix = l => mergeGeometries(l.map(o => { for (const n of Object.keys(o.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(n)) o.deleteAttribute(n); return o; }));
    s.mesh(fix(wood), hullwood(), g); const iron = new THREE.MeshStandardMaterial({ color: '#5b4335', roughness: .9, metalness: .35 }); s.mesh(mergeGeometries([.17, .80].map(y => new THREE.CylinderGeometry(.535 + (y > .5 ? -.012 : -.018), .535 + (y > .5 ? -.022 : -.010), .045, 34, 1, true).translate(0, y, 0))), iron, g); iron.side = THREE.DoubleSide;
    { const R = [.30, .36, .68, .74].map((y, i) => new THREE.TorusGeometry(.118, .013, 6, 18).rotateX(PI / 2 + (i % 2 ? .12 : -.08)).scale(1.12, 1, 1.12).translate(-.520, y, .325)); R.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(-.44, .30, .40), v(-.18, .06, .44), v(.10, -.34, .40), v(-.10, -.72, .43), v(.30, -1.05, .40)]), 34, .011, 5)); s.mesh(mergeGeometries(R), s.cast.mat('#a48a5c'), g); }
    g.rotation.order = 'YXZ'; const yaw = atan2(s.wake0[0] - x, s.wake0[1] - z) + .55; g.rotation.set(1.36, yaw, .10); { const h = (o) => height(x + sin(yaw) * o, z + cos(yaw) * o); g.rotation.x = PI / 2 - .10 - atan2(h(1) - h(-1), 2); g.position.set(x, h(0) + .37, z); } s.group.add(g); g.updateMatrixWorld(true); this.at = [x + sin(yaw) * .75, z + cos(yaw) * .75]; this.lie = g.localToWorld(v(.02, .93, -.30)); for (const [u, r] of [[.15, .46], [.75, .46], [-.6, .16]]) { const w = g.localToWorld(v(u < 0 ? -.54 : 0, u, 0)); this.c.solids.push({ x: w.x, z: w.z, r }); }
    // in its leather loop, just inside the rim
    this.hang0 = v(.06, .70, .445); this.idle = this.mesh.clone(); this.idle.visible = true; this.idle.traverse(o => { o.castShadow = o.isMesh; }); this.idle.position.copy(this.hang0); this.idle.rotation.set(.06, .4, 1.30); g.add(this.idle); this.tag = v(0, 0, 0); this.idle.getWorldPosition(this.tag);
  }
  get have() { return !!this.s.items.glass; }
  actions(near) { if (!this.have) near(this.at[0], this.at[1], 2.0, 'Take the spyglass', () => { const s = this.s; s.busy = .7; s.hands.face = atan2(this.tag.x - s.c.rider.pos.x, this.tag.z - s.c.rider.pos.z); s.hands.take(this.tag.x, this.tag.y, this.tag.z, () => this.get()); }); }
  get() { const s = this.s, c = this.c; s.items.glass = 1; s.done.got_glass = true; s.tool = 'glass'; this.idle.visible = false; c.sound.tada(false); c.input.rumble(.4, 140); s.card(`<svg viewBox="0 0 24 24" width="60" style="fill:none;stroke:#7a3a20;stroke-width:1.400;stroke-linecap:round;stroke-linejoin:round">${ICON.glass}</svg>`, 'The lookout’s spyglass', 'He had it with him when we hit the rocks. It was dark, to be fair.', '', 4600); setTimeout(() => c.toast(c.K('Hold E to look through it, and drag to look around.', 'Hold X to look through it.', 'Hold the big button to look through it, and slide.'), 4200), 5200); s.log('spyglass'); s.dirty = true; s.save(); }
  data() { return { s: this.seen, m: this.marks.map(m => [m.k, Math.round(m.x), Math.round(m.z), m.n]), h: this.hi || 0 }; }
  load(d) { for (const e of SPY) if (d?.s?.[e.id]) this.seen[e.id] = 1; this.marks = (Array.isArray(d?.m) ? d.m : []).filter(m => Array.isArray(m) && Number.isFinite(m[1] + m[2])).slice(0, 8).map(([k, x, z, n]) => ({ k, x, z, n })); this.hi = d?.h | 0; }
  get count() { return SPY.filter(e => this.seen[e.id]).length; }
  /** a landmark she knows only from afar */
  spied(id) { return !!this.seen['s_' + id] && !this.s.seen['s_' + id]; }
  // ---- the button ----
  get can() { const s = this.s, c = this.c; return s.tool === 'glass' && this.have && c.playing() && !s.rest && !s.panel && !s.open && !s.ranch.mode && !c.combo() && c.mode() !== 'trans' && !(s.busy > 0) && !s.fish.on && !s.petting && !c.input.photo && c.depth() < 1.1 && !(c.mode() === 'ride' && (c.horse().air || c.horse().speed > 3)); }
  /** before anybody moves: hold to look for as long as it is held, tap to keep it up until the next tap */
  step(dt, tap) {
    const c = this.c, I = c.input, can = this.can; if (!I.pull) this.wait = false; if (can && (I.pull || this.tapped) && !this.on && !this.wait) { this.raise(); this.latch = !I.pull; } this.tapped = false; if (this.on) {
      this.t += dt; if (!can) this.lower(); else if (!this.latch) { if (!I.pull) this.t < .28 ? this.latch = true : this.lower(); } else if (tap || I.pull) { this.lower(); this.wait = true; }
      this.px = I.x; this.py = I.y; I.x = I.y = 0; I.gallop = I.toggleGallop = false; if (I.jumpNow) { I.jumpNow = false; this.lower(); }
    } else if (I.pull && this.s.tool === 'glass' && c.mode() === 'ride' && c.playing() && c.horse().speed > 3 && !this.wait) { this.wait = true; c.toast('Not at this pace. Everything jumps about.', 2200); }
    this.k = clamp(this.k + (this.on ? dt / .40 : -dt / .30), 0, 1); const fp = this.k > .5; if (fp !== this.fp) { this.fp = fp; document.body.classList.toggle('glass', fp); this.lens.style.visibility = fp ? 'visible' : 'hidden'; if (fp) this.t0 = 0; else this.away(); }
    const lid = clamp(1.25 - abs(this.k - .5) / (this.on ? .26 : .20), 0, 1); if (lid !== this.lidWas) { this.lid.style.display = lid ? '' : 'none'; this.lid.style.opacity = this.lidWas = lid; } if (this.fp) { const z = 1 + .22 * (1 - ss(.5, 1, this.k)); if (z !== this.zWas) this.lens.style.transform = `scale(${(this.zWas = z).toFixed(3)})`; }
    if (this.have && !this.on) this.high(dt);
  }
  raise() { // it begins with whatever stood in the middle of the picture
    const c = this.c, cam = c.camera, d = cam.getWorldDirection(this.dir), e = this.head(this.eye), p = cam.position.clone().addScaledVector(d, 160).sub(e); this.yaw = this.wy = atan2(p.x, p.z); this.pitch = this.wp = clamp(Math.asin(p.y / p.length()), -.5, .9); if (c.pitch() > .10 && this.pitch < 0 && this.pitch > -.25) this.pitch = this.wp = max(this.pitch, -.03); /* she looks into the distance, not at her boots */
    this.on = true; this.latch = false; this.t = 0; this.look = 0; this.what = null; this.pan = 1; this.fov = SWING + 3; this.vy = this.vp = 0; this.puff = (c.mode() === 'walk' ? c.rider.speed / 6 : 0); c.sound.burst(2100, .10, .10, 'bandpass', 2, 1300); c.sound.swish(); setTimeout(() => c.sound.burst(1500, .07, .12, 'bandpass', 2.5, 2400), 150); this.s.hush(); this.scan(true);
  }
  lower() { if (!this.on) return; this.on = this.latch = false; this.arc.style.opacity = 0; this.c.sound.burst(1700, .08, .10, 'bandpass', 2.5, 900); }
  /** back in her own eyes: nothing hidden, nothing left over */
  away() { const c = this.c; c.rider.root.visible = true; for (const h of this.hid || []) h.visible = true; this.hid = null; this.lens.style.visibility = 'hidden'; }
  head(o) { const c = this.c, H = c.mode() === 'ride' ? c.horse() : null, R = c.rider; return H ? o.set(H.pos.x - sin(H.yaw) * .05, H.pos.y + 1.40 + 1.05 * (H.size || 1), H.pos.z - cos(H.yaw) * .05) : o.set(R.pos.x, R.pos.y + 1.61, R.pos.z); }
  /** the camera while it is up. Returns nothing; yaw and tilt are read afterwards */
  view(dt, cam) {
    const c = this.c, s = this.s, I = c.input, ride = c.mode() === 'ride', W = innerWidth, H = high(), D = min(W, H) * .944, o = s.opts; this.t0 += dt; const rate = hyp(I.lx, I.ly) / max(dt, .008), wide = this.fov / STILL, one = this.fov * DEG / D / .0055; // one: the picture sticks to the thumb
    const near = this.what && this.look < 1 ? .62 : 1, gain = one * lerp(1.25, 5.2, ss(.5, 5.5, rate)) * (o.look || 1) * near, sx = this.px || 0, sy = this.py || 0, sq = q => q * abs(q); let ty = -I.lx * gain, tp = -I.ly * gain * (o.inv ? -1 : 1); I.lx = I.ly = 0; ty -= sq(sx) * this.fov * DEG * 1.5 * dt; tp += sq(sy) * this.fov * DEG * 1.1 * dt;
    if (ty || tp) { this.vy = lerp(this.vy, ty / dt, .35); this.vp = lerp(this.vp, tp / dt, .35); } else { this.vy *= Math.exp(-9 * dt); this.vp *= Math.exp(-9 * dt); ty = this.vy * dt; tp = this.vp * dt; } this.wy += ty; this.wp = clamp(this.wp + tp, -.62, 1.25);
    // the hand helps a little: what is worth looking at draws the glass towards it
    if (this.what && rate < .3 && !sx && !sy) { const a = this.what, k = min(1, dt * 1.5) * ss(a.w * 1.9, a.w * .4, a.off); this.wy += wrap(a.yaw - this.wy) * k; this.wp += (a.pitch - this.wp) * k; }
    const spd = hyp(this.wy - this.yaw, this.wp - this.pitch) * 15; this.yaw += (this.wy - this.yaw) * (1 - Math.exp(-15 * dt)); this.pitch += (this.wp - this.pitch) * (1 - Math.exp(-15 * dt)); this.pan = damp(this.pan, ss(.10, .75, spd), spd > .3 ? 7 : 1.5, dt); if (I.zoom) { this.mag = clamp((this.mag || 1) + I.zoom * .08, .62, 1.7); I.zoom = 0; } this.fov = damp(this.fov, lerp(STILL, SWING, this.pan) * (this.mag || 1), this.pan > .4 ? 4 : 2.2, dt);
    this.puff = max(0, (this.puff || 0) - dt * .12); const t = c.time(), A = DEG * (ride ? .20 : .13) * (1 + this.puff * 2) * (this.what ? .55 : 1) * lerp(1, 1.5, wide - 1), y = this.yaw + A * (sin(t * .83) + .5 * sin(t * 1.93 + 1) + .12 * sin(t * 6.1)), p = this.pitch + A * (.9 * sin(t * 1.17 + 2) + .4 * sin(t * 2.61) + .12 * sin(t * 7.3 + 1)) + (ride ? DEG * .10 * sin(t * 2.1) : 0);
    this.head(this.eye); cam.position.copy(this.eye); this.dir.set(sin(y) * cos(p), sin(p), cos(y) * cos(p)); cam.up.set(0, 1, 0); cam.lookAt(this.eye.x + this.dir.x, this.eye.y + this.dir.y, this.eye.z + this.dir.z); cam.rotateZ(A * .5 * sin(t * .6)); const f = 2 * atan2(tan(this.fov * DEG / 2) * H / D, 1) / DEG; if (abs(cam.fov - f) > .004) { cam.fov = f; cam.updateProjectionMatrix(); }
    // she cannot see herself, nor her horse's ears
    c.rider.root.visible = false; this.hid ??= []; const hide = m => { if (m && m.visible) { m.visible = false; if (!this.hid.includes(m)) this.hid.push(m); } }; if (ride) { hide(c.horse().root); hide(c.horse().reins); } hide(this.mesh); hide(s.bow); hide(s.axe); hide(s.quiver); hide(s.shovel); hide(s.torchM);
    if ((this.ck -= dt) < 0) { this.ck = .12; this.scan(); } this.dwell(dt); this.dim = damp(this.dim ?? 1, this.what?.id === 'moon' ? .34 : 1, 2.5, dt); if (this.dim < .99) c.weather.renderer.toneMappingExposure *= this.dim; // the eye gets used to the bright disc, and then there are mountains on it
  }
  /** where the middle of the picture lies on the island. Trees and animals there are drawn as if she stood beside them */
  aimAt() { const e = this.eye, d = this.dir; let r = 1.6, l = r; for (; r < 900; l = r, r *= r < 12 ? 1.35 : 1.055) { const x = e.x + d.x * r, y = e.y + d.y * r, z = e.z + d.z * r; if (y > 170) { r = 420; break; } if (y < (offshore(x, z) > 0 ? 0 : height(x, z))) { r = (l + r) / 2; break; } } this.range = min(r, 620); return this.focus.copy(e).addScaledVector(d, this.range); }
  /** can she see that far, over the hills in between? */
  clear(x, y, z) { const e = this.eye, D = hyp(x - e.x, z - e.z), n = min(60, Math.ceil(D / 9)); for (let i = -2; i < n; i++) { const u = i < 1 ? (i * 2 + 6) / D : i / n; /* the rock right in front of her counts too */ if (D * (1 - u) < 9) break; const X = lerp(e.x, x, u), Z = lerp(e.z, z, u); if (height(X, Z) > lerp(e.y, y, u)) return false; } return true; }
  /** everything worth naming right now: id, place, how big it is in metres */
  things() {
    const s = this.s, c = this.c, L = [], P = c.sights.spots, add = (id, x, y, z, r, o) => L.push({ id, x, y, z, r, ...o }), G = (x, z) => max(0, height(x, z)); for (const S of SIGHTS) { const q = P[S.id]; if (!q) continue; let x = q.x, z = q.z, h = { home: 3.5, arch: 6, stones: 2, bones: 2.5, temple: 4.5, cave: 3, light: 6.5, boat: 1.8 }[S.id]; if (S.id === 'cave') { x += cos(CAVE.a) * 17; z += sin(CAVE.a) * 17; } add('s_' + S.id, x, G(x, z) + h, z, { home: 8, arch: 11, stones: 9, bones: 10, temple: 13, cave: 6, light: 7, boat: 6 }[S.id], { place: S.id }); }
    const herd = c.herd().filter(h => h.wild); for (const h of herd) add('herd', h.pos.x, h.pos.y + 1.4, h.pos.z, 3, { mark: 'herd' }); for (const h of s.plains.H) if (h.k === 'ox') add('oxen', h.L[0].pos.x, G(h.L[0].pos.x, h.L[0].pos.z) + 1.1, h.L[0].pos.z, 3.4, { mark: 'oxen' }); for (const g of c.animals().goats) if (!g.dead && !g.pen && !g.friend) add('goats', g.pos.x, G(g.pos.x, g.pos.z) + .5, g.pos.z, 2, { mark: 'goats' });
    const W = c.wild, inst = (m, id, r) => { if (!m?.visible) return; const a = m.instanceMatrix.array; for (let i = 0; i < m.count; i++) add(id, a[i * 16 + 12], a[i * 16 + 13], a[i * 16 + 14], r); }; inst(W.dolM?.mesh, 'dolphins', 5); if (W.whaM?.mesh.visible) { const a = W.whaM.mesh.instanceMatrix.array; if (a[13] > -2.2) add('whale', a[12], max(1, a[13] + 1), a[14], 10); } inst(W.flamM?.mesh, 'birds', 1.6);
    if (c.volcano.mood > .10) add('smoke', 0, CONE.H + 8, 0, 14); if (sky.uNight.value > .5 && c.weather.cloud < .75) { const u = sky.uSun.value; add('moon', this.eye.x + u.x * 900, this.eye.y + u.y * 900, this.eye.z + u.z * 900, 24, { sky: 1 }); }
    for (const q of s.tide.list) if (!q.open) { const r = shoreR(q.a) + q.o, x = cos(q.a) * r, z = sin(q.a) * r; add('sea', x, G(x, z) + .4, z, 1.6, { mark: 'crate', say: { crate: 'A crate, over on that beach.', barrel: 'A barrel, rolling in the surf.', chest: 'That is no crate. That’s a chest!' }[q.L.k] }); if (!q.G.visible) { q.G.visible = true; q.G.position.set(x, G(x, z) - .04, z); } }
    for (const q of s.salt.L || []) if (s.salt.here(q)) add('sea', q.x, q.m.position.y + .1, q.z, 1.2, { mark: 'crate', say: 'A pink lump above the tide line. Salt!' });
    for (const b of s.cast.boxes) add('sea', b.x, b.y + .4, b.z, 1.6, { mark: 'crate', say: 'One of our crates!' }); const B = s.hunt.b; if (B) { const r = shoreR(B.a) + B.o, x = cos(B.a) * r, z = sin(B.a) * r; add('sea', x, G(x, z) + .2, z, 1.3, { mark: 'bottle', say: 'Something glitters in the wet sand. Glass?' }); } return L;
  }
  /** what is in the middle of the picture, if anything */
  scan(first) {
    this.aimAt(); if (first) return; const e = this.eye; let best = null, bk = 1; for (const q of this.things()) { const x = q.x - e.x, y = q.y - e.y, z = q.z - e.z, d = hyp(x, y, z); if (d < 32) continue; const yaw = atan2(x, z), pitch = Math.asin(y / d), off = hyp(wrap(yaw - this.yaw) * cos(pitch), pitch - this.pitch), w = Math.atan(q.r / d) + 1.05 * DEG, k = off / w; if (k > 1.9 || k > bk * 1.9) continue; const done = this.known(q); if (k * (done ? 2.2 : 1) >= bk * 1.9) continue; if (!q.sky && !this.clear(q.x, q.y + q.r * .3, q.z)) continue; bk = k * (done ? 2.2 : 1) / 1.9; best = { ...q, yaw, pitch, off, w, d, done, in: k < 1 }; }
    if (best && this.what && best.id === this.what.id) best.held = this.what.held; else this.look = 0; this.what = best;
  }
  /** has she named this one before? Crates and bottles are each a find of their own */
  known(q) { if (q.id === 'sea') return this.marks.some(m => m.k === q.mark && hyp(m.x - q.x, m.z - q.z) < 14) || q.told; return !!this.seen[q.id] && (this.said ??= {})[q.id] === this.s.diary.page.n; }
  dwell(dt) {
    const q = this.what, on = q && q.in && !q.done && this.pan < .55 && this.t0 > .5; if (on) this.look = min(1, this.look + dt / 1.15); else if (this.look < 1) this.look = max(0, this.look - dt * 1.6); const a = this.look > .06 && this.look < 1 ? 1 : 0; if (a !== this.arcWas) this.arc.style.opacity = (this.arcWas = a) ? .85 : 0; if (a) this.arc.style.strokeDasharray = `${(this.look * 297.8).toFixed(1)} 400`; if (on && this.look >= 1) { q.done = true; this.name(q); }
  }
  /** she says what it is, and the pencil comes out */
  name(q) {
    const s = this.s, c = this.c, E = SPY.find(e => e.id === q.id), fresh = !this.seen[q.id], D = s.diary.page.n; this.seen[q.id] = 1; (this.said ??= {})[q.id] = D; const been = q.place && s.seen['s_' + q.place]; this.look = 0; this.arc.style.opacity = this.arcWas = 0;
    c.toast(q.say || (fresh || !been ? (been ? E.near : E.far) : E.near) || E.far, 3400); c.sound.scratch(.7); c.input.rumble(.25, 60); if (fresh) { setTimeout(() => c.sound.chime(.10), 420); s.log('spied', E.name.toLowerCase()); s.diary.news = true; }
    if (q.place) { s.eye.look(q.x, q.z, 46); if (!been) setTimeout(() => c.toast('That goes on my map. In pencil.', 2600), 3900); } if (q.mark) { this.marks = this.marks.filter(m => !(m.k === q.mark && (hyp(m.x - q.x, m.z - q.z) < 40 || ['herd', 'goats', 'oxen'].includes(m.k)))); this.marks.push({ k: q.mark, x: q.x, z: q.z, n: D }); if (this.marks.length > 8) this.marks.shift(); s.eye.look(q.x, q.z, 30); } if (this.count >= 10) s.deeds.hit('spy'); s.dirty = true; s.save();
  }
  /** marks fade out: beasts move on by the next day, a crate is off the map once she has been there */
  tidy(me) { const D = this.s.diary.page.n; this.marks = this.marks.filter(m => !(hyp(m.x - me.x, m.z - me.z) < 9 || D - m.n > (/herd|goats|oxen/.test(m.k) ? 0 : 2))); }
  /** high up, with the glass on her belt: worth a thought, twice at the most */
  high(dt) { if ((this.ht = (this.ht || 3) - dt) > 0) return; this.ht = 2; const s = this.s, me = this.c.me(); this.tidy(me); if (this.hi > 1 || s.rest || s.panel || s.diary.page.n < 2 && this.hi || height(me.x, me.z) < 27 || this.c.weather.fog > .5) return; if ((this.lastHigh ??= -999) > this.c.time() - 240) return; this.lastHigh = this.c.time(); this.hi++; this.c.toast(this.hi === 1 ? 'You can see half the world from up here. Where’s that spyglass?' : 'A good place for the spyglass.', 3600); }
  /** somebody who has none yet, on top of something high: a word about where it might be */
  wish(me) { const s = this.s; if (this.have || s.flags.wishglass || s.diary.page.n < 3 || height(me.x, me.z) < 30) return; s.flag('wishglass'); this.c.toast('Our lookout had a spyglass. South of the wreck, maybe?', 5200); }
  update(dt) { const me = this.c.me(); if ((this.ut = (this.ut || 0) - dt) < 0) { this.ut = 1.3; if (!this.have && this.s.cast.up) { if (hyp(this.at[0] - me.x, this.at[1] - me.z) < 34) this.s.cast.say('nest', 'The crow’s nest. It came down with the mast.'); this.wish(me); } this.idle.visible = !this.have; } this.top.visible = this.fp || hyp(this.at[0] - me.x, this.at[1] - me.z) < 170; }
  // ---- her hands ----
  /** after the rest of her has its pose: the glass goes to her eye */
  pose() {
    const s = this.s, c = this.c, R = c.rider, h = s.hands, walk = c.mode() === 'walk', ride = c.mode() === 'ride', on = h.on || {}; this.carry = null; if (!this.have || s.rest || !(walk || ride)) return; const u = ss(0, .46, this.k), torch = s.torchUp;
    if (u <= 0) { if (walk && s.tool === 'glass' && !h.stow && !h.reach && !(h.eatT > 0) && !(h.wh > 0 && torch) && !(s.swing > 0) && !s.petting && !c.combo() && !(s.hunt.tune > 0) && s.panel !== 'page' && !(s.leads.active.length && torch)) { R.load[0] = 1; R.shape[0] = 'axe'; this.carry = 'hand'; } else this.carry = 'belt'; return; }
    const T = clamp(wrap(this.yaw - R.root.rotation.y), -1.5, 1.5), el = this.pitch; R.calm = 1; h.busyHand(0); if (!torch) h.busyHand(1); R.torso.rotation.y += T * (ride ? .62 : .5) * u; R.torso.rotation.x -= el * .25 * u; R.head.rotation.set((-el * .6 + .02) * u, T * .4 * u, .05 * u); R.root.updateMatrixWorld(true);
    const d = v(sin(T) * cos(el), sin(el), cos(T) * cos(el)), e = R.mouth(v(-.031, .066, -.030)), side = v(cos(T), 0, -sin(T)), up = v(0, 1, 0), P = q => e.clone().addScaledVector(d, q); this.at0 = { e, d }; const g = (i, q, sh, z, pole) => { const to = P(q), p = R.cmd[i].p.clone().lerp(to, u); p.y += .06 * sin(u * PI); R.hold(i, p, frame(d.clone().negate(), z), sh, pole, true); };
    g(0, .115, 'torch', up.clone().multiplyScalar(.75).addScaledVector(side, .75), side.clone().multiplyScalar(-.8).add(v(0, -.85, 0)).addScaledVector(d, -.1)); if (!torch) g(1, .385, 'torch', up.clone().multiplyScalar(.8).addScaledVector(side, -.7), side.clone().multiplyScalar(.45).add(v(0, -1, 0)).addScaledVector(d, .1)); R.settle = .16; R.act += '|glass'; this.carry = 'eye'; if (walk) R.yaw += wrap(this.yaw - R.yaw) * .22;
  }
  /** after the skeleton has moved */
  hang() {
    const s = this.s, R = this.c.rider, m = this.mesh, at = this.carry; m.visible = !!at && !this.fp && !s.rest; if (!m.visible) { if (this.have && !s.rest && this.c.mode() === 'trans') this.belt(R, m); return; }
    if (at === 'hand') { this.draw(0); R.wear(0, m, .01, 0); } else if (at === 'belt') this.belt(R, m); else { const { e, d } = this.at0, u = ss(.05, .46, this.k), q = this.hq ??= new THREE.Quaternion(), w = this.hw ??= new V(); this.draw(u); R.root.getWorldQuaternion(q); m.quaternion.setFromUnitVectors(w.set(0, 1, 0), d).premultiply(q); const a = R.hand(0, this.ha ??= new V()), D = d.clone().applyQuaternion(q), E = e.clone().addScaledVector(d, .030 + this.back).applyMatrix4(R.root.matrixWorld), F = a.addScaledVector(D, this.back - .085); m.position.lerpVectors(F, E, ss(.6, 1, u)); m.updateMatrixWorld(true); }
  }
  belt(R, m) { m.visible = true; this.draw(0); this.d1.visible = this.d2.visible = false; m.position.set(.168, -.075, -.055).applyMatrix4(R.belt.matrixWorld); R.belt.getWorldQuaternion(this.bq ??= new THREE.Quaternion()); m.quaternion.setFromEuler(this.be ??= new THREE.Euler(.30, 0, .07)).premultiply(this.bq); m.updateMatrixWorld(true); }
  /** the page in the diary */
  page(h, box, grid) { if (!this.have && !this.count) return []; return [h(`Through the glass: ${this.count} of ${SPY.length}`), grid(SPY.map(e => box(`<svg viewBox="0 0 24 24" width="50" style="fill:none;stroke:currentColor;stroke-width:1.400;stroke-linecap:round;stroke-linejoin:round"><path d="${e.d}"/></svg>`, this.seen[e.id] ? e.name : 'not seen yet', this.seen[e.id] ? '' : e.un, !this.seen[e.id])))]; }
}
