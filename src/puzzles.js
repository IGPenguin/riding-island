// Eight small riddles, one at every landmark. None of them asks for anything but looking, listening, walking or remembering,
// and none can be failed for good. What they give is in boons.js; the clues are on the discovery cards, in the diary and in Eva's pages.
import * as THREE from 'three';
import { height, noise, shoreR } from './island.js';
import { matter } from './matter.js';
import { boulder } from './rock.js';
import { wind } from './world.js';
import { Courier } from './courier.js';
import { RELICS } from './temple.js';
import { rib as ribBone, paint } from './props.js';
const V = THREE.Vector3, hyp = Math.hypot, $ = id => document.getElementById(id), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp;
/** what is cut into the altar, and what it asks for */
const LINES = [['jar', 'I carried ships, and ships carried me.'], ['tile', 'I leapt out of the floor and left my shape behind.'], ['coin', 'I have two faces, and neither has ever said a word.'], ['lamp', 'I am small, I drink oil, and I bring the big ones home.'], ['horse', 'He struck the rock, and out I ran.']];
const NOTE = [523.25, 440, 392, 329.63, 261.63]; // short ribs sing high, long ones low
export class Puzzles {
  constructor(b) { this.b = b; this.s = b.s; }
  get c() { return this.s.c; } get P() { return this.c.sights.spots; }
  far(id, r) { const m = this.c.me(), p = this.P[id]; return hyp(m.x - p.x, m.z - p.z) > r; }
  say(k, t, ms = 3600) { if (this['said_' + k]) return; this['said_' + k] = 1; this.c.toast(t, ms); }
  build() { this.mail = new Courier(this.s, this.c.sights.boat); this.pump(); this.trail(); this.ribs(); this.stones2(); }
  actions(near, R) { const h = id => this.b.has(id); if (!this.far('home', 32) && !h('home')) this.pumpDo(near); if (!this.far('bones', 24)) this.ribsDo(near); if (!this.far('cave', 20) && !h('cave')) this.wallDo(near); if (!this.far('light', 9)) this.lampDo(near); if (!this.far('boat', 24) && !h('boat')) this.boatDo(near); this.digDo(near); }
  update(dt, t) { this.pumpGo(dt, t); this.archGo(dt); this.trailGo(dt, t); this.ribsGo(dt, t); this.wallGo(dt, t); this.shoreGo(); this.mailGo(dt); }

  // ---- the wind pump: a blade is missing, and it looks the wrong way ----
  pump() {
    const S = this.c.sights, G = S.homeG, g = new THREE.BoxGeometry(.26, .92, .012), at = G.localToWorld(new V(-10.9, 0, -14.3)), m = this.blade = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#a79c90', roughness: .4, metalness: .6 })); at.y = height(at.x, at.z); m.position.copy(at).y += .07; m.rotation.set(-1.32, .7, .16); m.castShadow = true; this.s.group.add(m); this.bladeAt = at;
    // a red rag on the ridge of the house: it knows where the wind comes from
    const p = G.localToWorld(new V(-2.72, 3.9, 0)), pole = new THREE.Mesh(paint(this.s.cyl(.022, .016, new V(0, -.3, 0), new V(.03, 1.45, 0), 7), () => .8), new THREE.MeshStandardMaterial({ color: '#7a6650', vertexColors: true, roughness: 1 })); pole.position.copy(p); pole.castShadow = true; this.s.group.add(pole);
    const n = 14, r = new THREE.PlaneGeometry(1, 1, n, 2); this.rag = new THREE.Mesh(r, new THREE.MeshStandardMaterial({ color: '#b8321f', roughness: .95, side: THREE.DoubleSide })); this.rag.frustumCulled = false; this.rag.castShadow = true; this.ragUV = r.attributes.uv.array.slice(); this.rag.position.copy(p).y += 1.40; this.s.group.add(this.rag);
  }
  head() { return .9 + (this.s.done.pz_head || 0) * Math.PI / 4; }
  pumpDo(near) {
    const s = this.s, S = this.c.sights, p = S.head.parent.position, D = s.done; if (!D.pz_blade) near(this.bladeAt.x, this.bladeAt.z, 2.0, 'Pick up the blade', () => { D.pz_blade = 1; s.busy = .5; s.hands.take(this.bladeAt.x, this.bladeAt.y, this.bladeAt.z, () => { this.blade.visible = false; }); s.c.sound.tone(1900, 1500, .5, .05, 'triangle'); s.c.toast('A blade. This is from the wind pump!'); s.save(); });
    if (!D.pz_fit) near(p.x, p.z, 3.0, D.pz_blade ? 'Fit the blade' : 'Look at the pump', () => { if (!D.pz_blade) return s.c.toast('One blade is missing. It can’t have blown far.', 3800); D.pz_fit = 1; s.busy = 1; S.blade5.visible = true; s.c.sound.chop(); setTimeout(() => s.c.sound.chop(), 320); s.c.fx.burst(p.x, p.y + 1.2, p.z, 8, true); setTimeout(() => s.c.toast('It fits. But the wheel looks the wrong way.', 4600), 900); s.save(); });
    else near(p.x, p.z, 3.0, 'Turn it a little', () => { D.pz_head = ((D.pz_head || 0) + 1) % 8; s.busy = .62; this.c.rider.yaw = Math.atan2(p.x - this.c.rider.pos.x, p.z - this.c.rider.pos.z); s.hands.take(p.x, p.y + 1.1, p.z, () => {}, 'open'); s.c.sound.creak(); s.c.input.rumble(.3, 160); this.turns = (this.turns || 0) + 1; if (this.turns === 5) s.c.toast('The rag shows the wind. The wheel must face it.', 4600); s.save(); });
  }
  pumpGo(dt, t) {
    const S = this.c.sights, D = this.s.done, w = wind.uWind.value, up = Math.atan2(-w.x, -w.z), on = this.b.has('home'), far = this.far('home', 90); S.blade5.visible = on || !!D.pz_fit; this.blade.visible = !D.pz_blade && !on && !far; if (!on) { const q = this.head(); S.headYaw = S.headYaw === undefined ? q : S.headYaw + clamp(wrap(q - S.headYaw), -dt * 1.5, dt * 1.5); const off = Math.abs(wrap(S.headYaw - up)), k = D.pz_fit ? Math.max(0, Math.cos(off)) ** 3 : 0; S.spin = damp(S.spin || 0, .05 + .95 * k, .8, dt); if (D.pz_fit && off < .44 && !far) { if ((this.catch_ = (this.catch_ || 0) + dt) > 1.3) this.b.give('home', 900); } else this.catch_ = 0; }
    if (far) { this.rag.visible = false; return; } this.rag.visible = true; const P = this.rag.geometry.attributes.position, l = hyp(w.x, w.z), dx = w.x / l, dz = w.z / l, f = clamp(l, .5, 1.6); for (let i = 0; i < P.count; i++) { const u = this.ragUV[i * 2], q = this.ragUV[i * 2 + 1] - .5, sw = Math.sin(t * (6 + f * 3) - u * 7) * .13 * u + Math.sin(t * 3.1 - u * 3) * .06 * u; P.setXYZ(i, dx * u * 1.55 - dz * sw, q * .30 * (1 - u * .35) - u * u * .30 / f + Math.sin(t * 7 - u * 8 + q) * .04 * u, dz * u * 1.55 + dx * sw); } P.needsUpdate = true; this.rag.geometry.computeVertexNormals();
    if (this.blade.visible && Math.random() < dt * .55) this.c.fx.emit(this.bladeAt.x, this.bladeAt.y + .16, this.bladeAt.z, 0, .05, 0, .05, .5, [5, 5, 4.6], 1, 0, .22);
  }

  // ---- the Old Light: coconut oil in the bowl, two stones, and somebody is home again ----
  lampDo(near) {
    const s = this.s, S = this.c.sights.light, D = s.done, y = S.y + S.top + 1.1; if (s.trader?.burning || this.c.me().y < S.y + S.top - .7) return; const face = () => { this.c.rider.yaw = Math.atan2(S.x - this.c.rider.pos.x, S.z - this.c.rider.pos.z); };
    if (!D.pz_oil) near(S.x, S.z, 2.1, s.items.coconut > 1 ? 'Fill the lamp' : 'Look at the lamp', () => { face(); if (!(s.items.coconut > 1)) return s.c.toast('Dry. It smells of something, very faintly. Coconut?', 4200); s.items.coconut -= 2; D.pz_oil = 1; s.busy = 1.4; s.hands.take(S.x, y, S.z, () => { s.c.sound.burst(620, .5, .08, 'bandpass', 2, 380); }, 'open'); setTimeout(() => s.c.toast('Coconut oil. He must have smelled like a cake.', 4200), 1000); s.save(); });
    else near(S.x, S.z, 2.1, 'Light the lamp', () => { face(); s.flint.strike(() => { D.pz_lamp = 1; s.trader?.light(); S.lit(true); s.c.sound.burst(420, .9, .16, 'lowpass', .7, 160); s.c.sound.chime(.2); s.hands.take(S.x, y, S.z, () => {}, 'open'); this.b.give('light', 2600); }, S.x, S.z, 0); });
  }
  // ---- Eva's boat: a rib is missing, and somebody has been sitting on it ----
  boatDo(near) {
    const s = this.s, B = this.c.sights.boat, D = s.done; if (!D.pz_rib) near(B.seat.x, B.seat.z, 1.9, 'Take the crooked timber', () => { D.pz_rib = 1; s.busy = .7; s.hands.take(B.seat.x, height(B.seat.x, B.seat.z) + .4, B.seat.z, () => { s.c.sound.thud(); this.shore = -1; }); s.c.toast(this.counted ? 'That bend. So this is where the eleventh one went.' : 'A bench, with peg holes in it. Nobody makes a bench like that.', 4400); s.save(); });
    if (D.pz_boat) { const M = this.mail; if (M.st === 'lie') near(M.x, M.z, 2.0, 'Take the blanket', () => { M.take(); s.c.sound.rustle(); this.b.blanket('boat'); setTimeout(() => s.c.toast('Something hard is folded into it.', 3000), 5400); this.b.give('boat', 7600); }); return; }
    near(B.gap.x, B.gap.z, 1.9, D.pz_rib ? 'Fit the rib' : 'Count the ribs', () => { this.c.rider.yaw = Math.atan2(B.x - this.c.rider.pos.x, B.z - this.c.rider.pos.z); if (!D.pz_rib) { this.counted = 1; return s.c.toast('Eleven over there, ten here. Somebody borrowed one.', 4200); } D.pz_boat = 1; s.busy = 2.2; const y = B.y + 1.2; let i = 0; const hit = () => { s.hands.take(B.gap.x + (B.x - B.gap.x) * .3, y, B.gap.z + (B.z - B.gap.z) * .3, () => { s.c.sound.chop(); s.c.fx.burst(B.gap.x, y, B.gap.z, 6, true); }); if (!i) this.shore = -1; if (++i < 4) setTimeout(hit, 480); }; hit(); setTimeout(() => { s.c.sound.creak(); s.c.toast('It fits. Eleven, and eleven.', 3000); }, 2200); this.mailT = 3.0; s.save(); });
  }
  /** the ribs are complete: what belongs to it comes through the air, and where nobody watched it lies there already */
  mailGo(dt) { const M = this.mail; if (this.s.done.pz_boat && !this.b.has('boat') && !M.st) { if (this.mailT > 0) { if ((this.mailT -= dt) <= 0) M.back(); } else if (this.mailT === undefined && !this.far('boat', 60)) M.wait(); } M.update(dt); }
  /** what both of them look like, by what has been done */
  shoreGo() { const D = this.s.done, S = this.c.sights; if (!S.boat.horse && this.c.herd()[0]) S.boat.carve(this.c.herd()[0]); const k = (this.s.trader?.burning ? 4 : 0) + (this.b.has('boat') || D.pz_boat ? 2 : D.pz_rib ? 1 : 0); if (k !== this.shore) { this.shore = k; S.light.lit(k > 3); S.boat.state(k & 3); } if (k > 3 && !this.far('light', 70)) this.s.lights.add(S.light.x, S.light.y + S.light.top + 1.5, S.light.z, 1.3); }

  // ---- Red Arch: from one place the rocks are a horse ----
  archGo(dt) {
    const K = this.c.sights.colt, cam = this.c.camera; if (this.far('arch', 75)) { K.paint.material.emissiveIntensity = 0; return; } const d = hyp(cam.position.x - K.eye.x, cam.position.z - K.eye.z), ax = K.look.x - cam.position.x, az = K.look.z - cam.position.z, y = this.c.camYaw(), face = (Math.sin(y) * ax + Math.cos(y) * az) / hyp(ax, az), won = this.b.has('arch'), hot = clamp(1 - (d - 1.9) / 9, 0, 1) * clamp((face - .75) / .2, 0, 1), ok = d < 1.9 && face > .9;
    this.hold = ok ? (this.hold || 0) + dt : 0; K.glow = damp(K.glow, won && this.hold < .6 ? 0 : hot * hot * (ok ? 1 : .35), 3, dt); K.paint.material.emissiveIntensity = K.glow * (.55 + .15 * Math.sin(this.c.time() * 5)); if (won) return;
    if (hot > .15 && (this.warmT = (this.warmT || 0) - dt) < 0) { this.warmT = 1.5 - hot; this.c.sound.tone(300 + hot * 330, 300 + hot * 330, .5, .012 + .03 * hot, 'sine'); if (hot > .6) this.c.input.rumble(.15, 60); } if (d < 12) this.say('arch', 'The paint on the rocks almost lines up from here.', 3000);
    if (this.hold > .75) { const h = K.head; this.c.lookAt(K.look.x, K.look.z, 6, -.24, 58); this.c.sound.whinny(1); setTimeout(() => this.c.sound.whinny(.35), 1100); for (let i = 0; i < 40; i++) this.c.fx.emit(h.x + (Math.random() - .5) * 5, h.y + 2 + Math.random() * 9, h.z + (Math.random() - .5) * 5, 0, -.4, 0, .10, 2.4, [.86, .62, .40], .35, .8, .5); this.c.input.rumble(.8, 500); this.b.give('arch', 2600); }
  }

  // ---- the Old Stones: one line, round and round to the middle, and it never crosses itself ----
  trail() {
    const n = this.tn = 300, g = new THREE.BufferGeometry(), P = new Float32Array(n * 6), U = new Float32Array(n * 4), I = []; for (let i = 0; i < n; i++) { U.set([i, -1, i, 1], i * 4); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('k', new THREE.BufferAttribute(U, 2)); g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: 0 }, bad: { value: 0 }, n: { value: 0 } }, vertexShader: 'attribute vec2 k;varying vec2 q;void main(){q=k;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 q;uniform float t,a,bad,n;void main(){float e=max(0.,1.-abs(q.y)),c=pow(e,1.5)*.35+pow(e,9.)*1.6,w=.72+.28*sin(q.x*.55-t*5.);vec3 g=mix(vec3(.16,.95,.80),vec3(1.,.80,.35),smoothstep(0.,150.,q.x));g=mix(g,vec3(1.,.16,.06),bad);gl_FragColor=vec4(g*c*w*a*smoothstep(0.,3.,q.x)*(1.+1.5*smoothstep(5.,0.,n-q.x)),1.);}' });
    this.tm = new THREE.Mesh(g, m); this.tm.frustumCulled = false; this.tm.visible = false; this.tm.renderOrder = 5; this.s.group.add(this.tm); this.tp = []; this.ts = 'wait'; this.free = true;
  }
  trailGo(dt, t) {
    const U = this.tm.material.uniforms, C = this.P.stones, me = this.c.me(); U.t.value = t; if (this.ts !== 'on') { U.a.value = Math.max(0, U.a.value - dt * (this.ts === 'won' ? .22 : .9)); this.tm.visible = U.a.value > .01; } if (this.b.has('stones') || !this.c.playing() || this.s.rest || this.far('stones', 14)) { if (this.ts === 'on') this.ts = 'wait'; return; }
    const dx = me.x - C.x, dz = me.z - C.z, r = hyp(dx, dz), p = this.tp; if (r > (this.ts === 'on' ? 7.2 : 6.1)) { if (this.ts === 'on') { this.ts = 'wait'; if (p.length > 24) this.say('left', 'The light went out when I left the ring.', 3000); } this.free = true; return; }
    if (this.ts !== 'on') { if (!this.free || r < 4.6) return; this.free = false; this.ts = 'on'; p.length = 0; this.turn = 0; this.mark = 1; this.ta = Math.atan2(dz, dx); U.bad.value = 0; U.a.value = 0; this.c.sound.tone(262, 262, 1.2, .03, 'sine'); this.say('line', 'The grass lights up behind me!', 3200); }
    U.a.value = Math.min(1, U.a.value + dt * 2); this.tm.visible = true; const a = Math.atan2(dz, dx); this.turn += wrap(a - this.ta); this.ta = a; const q = p.at(-1); if (!q || hyp(me.x - q[0], me.z - q[1]) > .26) {
      const b = [me.x, me.z]; if (q) for (let i = 1; i < p.length - 4; i++) if (cross(p[i - 1], p[i], q, b)) { this.ts = 'bad'; U.bad.value = 1; this.c.sound.tone(150, 62, .9, .14, 'triangle'); this.c.input.rumble(.5, 180); this.miss = (this.miss || 0) + 1; if (this.miss < 3) this.c.toast('I crossed my own line. Back to the edge of the ring.', 3200); else if (this.miss === 4) this.c.toast('Round along the stones, then further in each time.', 4600); return; }
      if (p.length < this.tn) { p.push(b); this.lay(); } this.c.fx.emit(me.x + (Math.random() - .5) * .3, height(me.x, me.z) + .3, me.z + (Math.random() - .5) * .3, 0, .35, 0, .025, 1.4, [.5, 2.4, 2], 1, -.1); }
    if (Math.abs(this.turn) > this.mark * Math.PI / 2) { const f = 262 * [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5, 3][Math.min(8, this.mark)]; this.mark++; this.c.sound.tone(f, f, .9, .035, 'triangle'); this.c.sound.tone(f * 2, f * 2, .7, .012, 'sine', .05); }
    if (r < 1.9) { if (Math.abs(this.turn) > 8.2) { this.ts = 'won'; U.a.value = 1.8; for (let i = 0; i < 70; i++) { const k = p[(Math.random() * p.length) | 0]; this.c.fx.emit(k[0], height(k[0], k[1]) + .3, k[1], (Math.random() - .5) * .3, .8 + Math.random() * 1.6, (Math.random() - .5) * .3, .03, 2.6, [.6, 2.4, 1.9], 1, -.15); } this.c.input.rumble(.6, 400); this.b.give('stones', 1300); } else this.say('soon', 'Too soon. Round, round again, then the middle.', 3800); }
  }
  lay() { const p = this.tp, n = p.length, A = this.tm.geometry.attributes.position, set = i => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * .24, nz = (b[0] - a[0]) / l * .24, y = height(p[i][0], p[i][1]) + .24; A.setXYZ(i * 2, p[i][0] - nx, y, p[i][1] - nz); A.setXYZ(i * 2 + 1, p[i][0] + nx, y, p[i][1] + nz); }; if (n > 1) set(n - 2); set(n - 1); A.needsUpdate = true; this.tm.geometry.setDrawRange(0, Math.max(0, n - 1) * 6); this.tm.material.uniforms.n.value = n; }

  // ---- the Bones: five ribs that ring. They hum a tune; she gives it back ----
  ribs() {
    const S = this.c.sights, G = S.bonesG; this.rb = S.ribsAt.map(([P, sd, foot], i) => { const m = new THREE.Mesh(ribBone(P, 1, sd), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.05, .50), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.visible = false; m.renderOrder = 2; G.add(m); const w = G.localToWorld(foot.clone()); w.y = height(w.x, w.z); return { m, at: w, k: 0, i, P: P.map(q => G.localToWorld(q.clone())) }; }); G.updateMatrixWorld(true); this.st = 'idle'; this.tune = []; while (this.tune.length < 4) { const q = (Math.random() * 5) | 0; if (q !== this.tune.at(-1)) this.tune.push(q); }
  }
  ring(i, v = 1) { const R = this.rb[i], f = NOTE[i], S = this.c.sound; R.k = v; S.tone(f, f * .997, 1.5, .10 * v, 'triangle'); S.tone(f * 2.76, f * 2.7, .35, .030 * v, 'sine'); S.tone(f / 2, f / 2, 1.8, .05 * v, 'sine'); S.burst(f * 3, .05, .10 * v, 'bandpass', 2); for (let k = 0; k < 9; k++) { const u = Math.random(), a = R.P[1], b = R.P[2]; this.c.fx.emit(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, a.z + (b.z - a.z) * u, (Math.random() - .5) * .5, -.2, (Math.random() - .5) * .5, .022, .9, [.92, .84, .66], .7, 1.4, .3); } }
  ribsDo(near) {
    if (this.st === 'play') return; for (const R of this.rb) near(R.at.x, R.at.z, 1.75, 'Knock on the rib', () => this.knock(R.i));
  }
  knock(i) {
    const s = this.s, R = this.rb[i], me = this.c.rider.pos; s.busy = .34; this.c.rider.yaw = Math.atan2(R.at.x - me.x, R.at.z - me.z); s.hands.take(R.at.x, R.at.y + 1.15, R.at.z, () => {}, 'open'); this.c.input.rumble(.3, 60); if (this.b.has('bones')) return this.ring(i);
    if (this.st === 'idle') { this.ring(i); this.st = 'play'; this.pt = -1.3; this.pn = 0; return this.say('hum', 'The skeleton hums. And something hums back.', 3800); }
    if (i === this.tune[this.pos]) { this.ring(i); if (++this.pos === 4) { this.st = 'won'; this.wonT = 0; } } else { this.ring(i, .35); this.c.sound.thud(); this.c.sound.tone(110, 70, .6, .10, 'sawtooth'); this.slip = (this.slip || 0) + 1; this.st = 'play'; this.pt = -1.5; this.pn = 0; if (this.slip === 1) this.c.toast('Not quite. I’ll listen again.', 2000); if (this.slip === 4) this.c.toast('Which ribs shiver? I knock in that order.', 4200); }
  }
  ribsGo(dt) {
    for (const R of this.rb) if (R.k > 0 || R.m.visible) { R.k = Math.max(0, R.k - dt * .95); R.m.visible = R.k > .01; R.m.material.opacity = R.k * (.7 + .3 * Math.sin(R.k * 70)); } if (this.st !== 'idle' && this.st !== 'won' && this.far('bones', 26)) this.st = 'idle';
    if (this.st === 'play') { this.pt += dt; const gap = this.slip > 2 ? .95 : .70; if (this.pt > this.pn * gap) { if (this.pn < 4) this.ring(this.tune[this.pn++], .85); else { this.st = 'listen'; this.pos = 0; this.idle = 0; } } }
    if (this.st === 'listen' && this.slip > 3 && (this.idle += dt) > 1.6) { this.idle = 0; this.rb[this.tune[this.pos]].k = .28; }
    if (this.st === 'won') { const a = this.wonT; this.wonT += dt; for (let k = 0; k < 5; k++) if (a < .9 + k * .13 && this.wonT >= .9 + k * .13) this.ring(4 - k, .8); if (a < 2.0 && this.wonT >= 2.0) { const P = this.P.bones, A = Math.atan2(P.z, P.x), W = this.c.wild.wh, r = hyp(P.x, P.z) + 66; Object.assign(W, { k: 35.6, dir: 1, a: A - .235, o: 58, n: 1, breach: true, blew: {}, hit: {} }); this.c.lookAt(Math.cos(A + .03) * r, Math.sin(A + .03) * r, 6.5); this.c.sound.tone(190, 92, 3.4, .10); this.c.sound.tone(285, 140, 2.8, .04, 'sine', .4); } if (a < 7.4 && this.wonT >= 7.4) { this.st = 'free'; this.b.give('bones', 200); } }
  }

  // ---- the painted wall: a herd on its way somewhere, and one horse missing. Put it in, and the picture turns out to be directions ----
  lit() { const s = this.s, p = this.P.cave; return !!(s.torchOn && s.items.torch) || s.builds.some(b => b.id === 'fire' && b.fuel > 0 && hyp(b.x - p.x, b.z - p.z) < 13) || this.c.weather.night < .3 && this.c.weather.rain < .5; }
  /** a fire in here leaves charcoal */
  coal() { const p = this.P.cave; return this.s.builds.some(b => b.id === 'fire' && hyp(b.x - p.x, b.z - p.z) < 13); }
  wall() { const C = this.c.sights.cave, G = C.gap; this.gapAt = C.onWall(G[0], G[1]); this.dr = this.s.done.pz_wall ? 1 : 0; C.art.show(this.dr, 0); if (this.gapAt) { const h = this.gapAt; this.stand = [h.p.x + h.n.x * .85, h.p.z + h.n.z * .85]; } this.walled = 1; }
  wallDo(near) {
    if (!this.walled || !this.stand || this.s.done.pz_wall || this.dr) return; if (!this.lit()) return; const [x, z] = this.stand;
    if (!this.coal()) return near(x, z, 2.0, 'Look at the painting', () => this.c.toast('One horse is missing. Charcoal from a fire could draw it.', 5200)); near(x, z, 2.0, 'Draw the missing horse', () => this.draw());
  }
  draw() {
    const s = this.s, C = this.c.sights.cave, [gx, gy, gs] = C.gap, P = [[-1, -.1], [-.3, -.25], [.5, -.35], [1.2, -.9], [.7, .1], [-.6, .3]].map(q => C.onWall(gx + q[0] * gs, gy + q[1] * gs)).filter(Boolean); this.dr = .001; s.busy = 3.4; let i = 0; const next = () => { const h = P[i++]; if (!h) return; s.hands.take(h.p.x, h.p.y, h.p.z, () => {}, 'open'); s.hands.face = Math.atan2(-h.n.x, -h.n.z); this.c.sound.scratch(1.6); this.c.input.rumble(.12, 60); setTimeout(next, 520); }; next();
  }
  wallGo(dt, t) {
    if (!this.walled && !this.far('cave', 60)) this.wall(); if (!this.walled) return; const C = this.c.sights.cave, me = this.c.me(), s = this.s; if (!this.far('cave', 14) && C.inside(me.x, me.z) && !s.done.pz_wall && !this.dr) this.say('gap', this.lit() ? 'A painted herd, all going one way. And a gap, one horse wide.' : 'There’s something on the wall. Too dark to see.', 4600);
    if (this.dr > 0 && this.dr < 1) { this.dr = Math.min(1, this.dr + dt / 3.2); this.k0 = (this.k0 || 0) - dt; if (this.k0 < 0 || this.dr === 1) { this.k0 = .10; C.art.show(this.dr, 0); if (this.gapAt) for (let i = 0; i < 2; i++) { const h = C.onWall(C.gap[0] + (this.dr * 3.4 - 1.75) * C.gap[2], C.gap[1] + (Math.random() - .5) * 60); if (h) this.c.fx.emit(h.p.x, h.p.y, h.p.z, h.n.x * .1, -.3, h.n.z * .1, .014, .9, [.08, .07, .06], .8, 1.5); } } if (this.dr === 1) this.wy = .001; }
    if (this.wy > 0) { const o = this.wy; this.wy += dt / 3.0; const k = Math.min(1, this.wy); if (this.wy < 1.05) { const n = Math.floor(k * 9); if (n !== Math.floor(o * 9)) this.c.sound.chime(-.5 + n * .06); if ((this.k0 = (this.k0 || 0) - dt) < 0) { this.k0 = .08; C.art.show(1, k); const u = k * (C.way.length - 1), j = Math.min(C.way.length - 2, Math.floor(u)), f = u - j, h = C.onWall(C.way[j][0] + (C.way[j + 1][0] - C.way[j][0]) * f, C.way[j][1] + (C.way[j + 1][1] - C.way[j][1]) * f); if (h) for (let i = 0; i < 2; i++) this.c.fx.emit(h.p.x + h.n.x * .05, h.p.y, h.p.z + h.n.z * .05, h.n.x * .2 + (Math.random() - .5) * .3, .2 + Math.random() * .3, h.n.z * .2 + (Math.random() - .5) * .3, .011, .55, [2.2, 1.5, .6], .9, .2); } } else if (this.wy > 1.6) { this.wy = 0; s.done.pz_wall = 1; s.dirty = true; C.art.show(1, 0); this.c.sound.tada(false); this.c.toast('That’s no herd, that’s a map! Volcano, arch, two pale stones.', 7600); s.diary.news = true; s.save(); } }
  }
  // two pale stones on the shore beyond Red Arch, one of them with a red hand on it
  stones2() {
    const A = this.P.arch, a0 = Math.atan2(A.z, A.x); let at = null; for (let i = 0; i < 60 && !at; i++) { const a = a0 - .46 - i * .01, r = shoreR(a) - 17, x = Math.cos(a) * r, z = Math.sin(a) * r; if (this.c.solids.some(o => hyp(o.x - x, o.z - z) < o.r + 2.6) || Math.abs(height(x + 1.5, z) - height(x - 1.5, z)) > .7 || height(x, z) < .7) continue; at = [x, z, a]; }
    if (!at) return; const [x, z, a] = at, m = matter('pale', { color: '#d8ceb8', roughness: .95 }, 'q*=.62+.34*b+.20*c+.14*d;', .9, 5), ax = -Math.sin(a), az = Math.cos(a), M = []; for (const [k, h, w, l] of [[-1, 1.75, .40, .07], [1, 1.42, .36, -.10]]) { const g = boulder(k + 3, { detail: 4, n: 14, flat: 1, rough: .045 }), o = new THREE.Mesh(paint(g, (X, Y) => .74 + .34 * Math.min(1, Math.max(0, (Y + 1) / 1.6))), m), X = x + ax * .72 * k, Z = z + az * .72 * k; o.scale.set(w, h * .62, w * .72); o.position.set(X, height(X, Z) + h * .40, Z); o.rotation.set(l * .6, -a + Math.PI / 2, l); o.castShadow = o.receiveShadow = true; this.s.group.add(o); o.updateMatrixWorld(); this.c.solids.push({ x: X, z: Z, r: w * .8 }); M.push(o); }
    this.digAt = [x + Math.cos(a) * -.75, z + Math.sin(a) * -.75]; const R = new THREE.Raycaster(new V(M[0].position.x - Math.cos(a) * 2, M[0].position.y + .28, M[0].position.z - Math.sin(a) * 2), new V(Math.cos(a), 0, Math.sin(a))), h = R.intersectObject(M[0], false)[0]; if (h) { const n = h.face.normal.clone().transformDirection(M[0].matrixWorld); n.y = 0; n.normalize(); this.hs = [{ n: 5, h: { p: h.point, n, mesh: M[0] } }]; stamps(this.hs, this.s.group); this.hs[0].a.visible = false; }
    { const g = new THREE.CircleGeometry(.62, 40).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .10 * (1 - Math.min(1, hyp(p.getX(i), p.getZ(i)) / .62))); g.computeVertexNormals(); this.mound = new THREE.Mesh(paint(g, (X, Y) => Y > .001 ? .62 + 3 * Y : .9), matter('mound', { color: '#b18a5c', roughness: 1 }, 'q*=.7+.3*b+.2*d;', .8, 14)); this.mound.position.set(this.digAt[0], height(...this.digAt) - .015, this.digAt[1]); this.mound.receiveShadow = true; this.s.group.add(this.mound); this.mound.visible = false; }
  }
  digDo(near) {
    if (!this.digAt || this.b.has('cave')) return; const s = this.s, [x, z] = this.digAt; if (!s.done.pz_wall) return near(x, z, 2.2, 'Look at the stone', () => this.c.toast('A red hand on the stone. It means something.', 4600)); if (this.dg) return; near(x, z, 2.2, 'Dig under the hand', () => { this.dg = 1; s.busy = 3.0; const y = height(x, z); let i = 0; const go = () => { if (i++ > 4) { this.b.give('cave', 300); return; } s.hands.take(x + (i % 2 ? .12 : -.12), y + .05, z, () => { this.mound.visible = true; this.mound.scale.setScalar(.4 + i * .13); this.c.sound.burst(900, .16, .20, 'bandpass', .8, 300); this.c.input.rumble(.25, 70); for (let k = 0; k < 12; k++) this.c.fx.emit(x, y + .08, z, (Math.random() - .5) * 2, 1 + Math.random() * 1.6, (Math.random() - .5) * 2, .03, .7, [.70, .54, .35], .9, 8); }); setTimeout(go, 560); }; go(); });
  }

  // ---- the altar: five lines in the marble, five things out of the sand ----
  altar() {
    const s = this.s, have = RELICS.filter(q => s.done['rel_' + q.id]).length; if (have < RELICS.length) return s.c.toast(`Five lines in the marble, and each asks for something. I have ${['nothing', 'one thing', 'two things', 'three things', 'four things'][have]} to answer with.`, 5200); this.li ??= 0; s.panel = 'riddle'; s.c.input.frozen = true; $('riddle').hidden = false; $('rdX').onclick = () => this.shut(); this.ask();
  }
  ask(msg = '') {
    const s = this.s, left = RELICS.filter(q => LINES.findIndex(l => l[0] === q.id) >= this.li).sort((a, b) => a.name.localeCompare(b.name)); $('rdQ').textContent = LINES[this.li][1]; $('rdN').textContent = msg || `Line ${this.li + 1} of ${LINES.length}`; $('rdA').replaceChildren(...left.map(q => { const b = document.createElement('button'), n = document.createElement('span'); b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${q.d}"/></svg>`; n.textContent = q.name; b.append(n); b.onclick = () => this.answer(q.id, b); return b; })); $('rdA').firstElementChild?.focus({ preventScroll: true });
  }
  answer(id, b) {
    const S = this.c.sound; if (id !== LINES[this.li][0]) { S.boom_(.18); this.c.input.rumble(.6, 260); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); $('rdN').textContent = 'The ground growls. Not that one.'; return; } S.chime(-.2 + this.li * .1); this.c.sights.temple.lay(id); if (++this.li < LINES.length) return this.ask('The stone is warm where you put it'); this.shut(); const [x, z] = this.c.sights.temple.altarAt; this.s.giveBack(x, z);
  }
  shut() { $('riddle').hidden = true; this.s.panel = null; this.s.c.input.frozen = false; }
}
/** do two short stretches of the line meet */
function cross(a, b, c, d) { const f = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return f(a, b, c) * f(a, b, d) < 0 && f(c, d, a) * f(c, d, b) < 0; }

/** a hand blown round with earth: n fingers still whole, the rest worn to stubs; 0 is hers, with all of them */
function handArt(n, seed) {
  const c = document.createElement('canvas'); c.width = c.height = 192; const x = c.getContext('2d'), r = i => { const q = Math.sin((i + seed * 31.7) * 127.1) * 43758.5; return q - Math.floor(q); }, T = [[150, 58, 34], [172, 92, 40], [120, 46, 34], [160, 70, 30], [104, 40, 30], [168, 82, 44]][seed % 6]; x.fillStyle = '#fff'; x.fillRect(0, 0, 192, 192);
  for (let i = 0; i < 5200; i++) { const a = r(i) * 6.283, d = 66 * Math.sqrt(r(i + .3)) * (.80 + .5 * r(i + .13) ** 2), k = Math.max(0, 1 - d / 84); x.fillStyle = `rgba(${T[0] + 30 * r(i + .7)},${T[1] + 20 * r(i + .9)},${T[2]},${.05 + .30 * k})`; x.beginPath(); x.arc(96 + Math.cos(a) * d * .96, 98 + Math.sin(a) * d * 1.08, .8 + 2.4 * r(i + .5), 0, 7); x.fill(); }
  const whole = n || 5; x.fillStyle = x.strokeStyle = '#f6ece0'; x.lineCap = 'round'; x.beginPath(); x.ellipse(96, 116, 20, 23, 0, 0, 7); x.fill(); [[-.30, 44, 10.5, -13, 104], [-.08, 53, 11, -4, 100], [.12, 50, 11, 6, 101], [.36, 39, 9, 14, 106], [-1.02, 36, 11.5, -11, 122]].forEach(([a, b, w, bx, by], i) => { const l = i < whole ? b : 8; x.lineWidth = w; x.beginPath(); x.moveTo(96 + bx, by); x.lineTo(96 + bx + Math.sin(a) * l, by - Math.cos(a) * l); x.stroke(); }); return c;
}
/** pictures laid on the rock itself: every triangle near a hit is copied and gets its place on the picture */
function stamps(L, group) {
  const S = .275, mesh = L[0]?.h.mesh; if (!mesh) return; const g = mesh.geometry, p = g.attributes.position, N = g.attributes.normal, I = g.index, M = mesh.matrixWorld, A = [0, 1, 2].map(() => new V()), nn = new V(), n = I ? I.count : p.count, at = k => I ? I.getX(k) : k, Y = new V(0, 1, 0); for (const q of L) { q.P = []; q.U = []; q.X = new V().crossVectors(Y, q.h.n).normalize(); }
  for (let i = 0; i < n; i += 3) { A[0].fromBufferAttribute(p, at(i)).applyMatrix4(M); let near = null; for (const q of L) if (A[0].distanceToSquared(q.h.p) < 1) { near = q; break; } if (!near) continue; for (let k = 1; k < 3; k++) A[k].fromBufferAttribute(p, at(i + k)).applyMatrix4(M); nn.fromBufferAttribute(N, at(i)).transformDirection(M); for (const q of L) { if (nn.dot(q.h.n) < .2 || !A.some(a => a.distanceToSquared(q.h.p) < .5)) continue; for (const a of A) { q.U.push(((a.x - q.h.p.x) * q.X.x + (a.z - q.h.p.z) * q.X.z) / S / 2 + .5, (a.y - q.h.p.y) / S / 2 + .5); q.P.push(a.x + q.h.n.x * .004, a.y, a.z + q.h.n.z * .004); } } }
  L.forEach((q, i) => { const t = new THREE.CanvasTexture(handArt(q.n, i)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(q.P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(q.U, 2)); const mat = (f, o) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { t: { value: t }, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float k;void main(){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)discard;vec3 c=texture2D(t,u).rgb;' + f + '}', ...o });
    q.m = new THREE.Mesh(G, mat('gl_FragColor=vec4(mix(vec3(1.),c,k),1.);', { blending: THREE.MultiplyBlending })); q.a = new THREE.Mesh(G, mat('gl_FragColor=vec4((1.-dot(c,vec3(.33)))*vec3(1.9,.92,.26)*k,1.);', { blending: THREE.AdditiveBlending })); q.a.visible = false; q.a.renderOrder = 1; group.add(q.m, q.a); });
}
void noise;
