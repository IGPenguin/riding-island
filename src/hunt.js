// Bottles in the foam. Eva drew six pictures, each from one spot, each with a cross in it, and gave them to the sea.
// Find the view, stand where she stood, and dig where the cross is.
import * as THREE from 'three';
import { grow, height, shoreR, waterY, noise, smooth as ss } from './island.js';
import { matter } from './matter.js';
import { paint } from './props.js';
const V = THREE.Vector3, hyp = Math.hypot, $ = id => document.getElementById(id), rr = (a, b) => a + Math.random() * (b - a), fr = x => x - Math.floor(x);
const I = d => `<svg viewBox="0 0 24 24" width="62" style="fill:none;stroke:#7a5a20;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round">${d}</svg>`;
export const PIC = '<path d="M4 5.500 19 4l1 14.500L5 20zM7 15.500l3.500-4.500 2.500 2.500 2-3 2.500 4M14.500 7.500l2 1.500M16.500 7.200l-2 2"/>', ORGAN = '<path d="M3 9.500c6-1.500 12-1.500 18 0v5c-6 1.500-12 1.500-18 0zM3 12h18M6 10v1.500M9 9.600v1.900M12 9.500V11.500M15 9.600v1.900M18 10v1.500M6 12.500V14M9 12.500v2M12 12.500v2M15 12.500v2M18 12.500V14"/>';
/** where the cross is; what she wrote under the picture; what lies in the box, and what it is good for */
export const HUNTS = [
  { id: 'oasis', x: 138, z: 22, line: 'I have more things than I have use for, so I bury them. It is like a larder. One picture for each. This one is easy: two palms, a pond, and a mountain in the way.', name: 'Eva’s spurs', note: 'No points on them, only two small bells.', gain: 'Your horses get their breath back twice as fast after you spur them on.', d: I('<path d="M4 6c0 7 4 10 9 10M4 6l2-1.500M13 16l2.500 1"/><circle cx="18" cy="18" r="3"/><path d="M18 13.500V15M18 21v1.500M13.500 18H15M21 18h1.500M14.900 14.900l1 1M20.100 20.100l1 1M21.100 14.900l-1 1M15.900 20.100l-1 1"/><circle cx="7" cy="13.500" r="1.300"/>') },
  { id: 'home', x: -84, z: 99, line: 'You can see my house from here. I dug this one up twice, because I thought I needed it, and twice I put it back. You try.', name: 'A whetstone', note: 'Worn hollow in the middle by somebody who was never in a hurry.', gain: 'The axe bites deeper. Everything comes down in one blow fewer.', d: I('<path d="M3 15.500 16 7l5 2.500L8 18.500zM3 15.500v2.500l5 3 13-9V9.500M8 18.500V21M8 14.500c3-.5 6-2.500 8-4.500"/>') },
  { id: 'lagoon', x: 213, z: -133, line: 'Walk until the frogs stop. Then one more step, and say sorry to the frogs.', name: 'A saddle lantern', note: 'The glass is whole. She had wrapped it in three shirts.', gain: 'It hangs from the saddle and lights itself at dusk. Both hands are free.', d: I('<path d="M8 9h8l1 9H7zM9 9c0-4 6-4 6 0M7 18v2.500h10V18M12 5V2.500M12 16.500c-2-1.500-1.500-3 0-5 1.500 2 2 3.500 0 5z"/>'), },
  { id: 'rockhorse', sand: 1, x: -280, z: 170, line: 'A palm that stands in the way, some red rocks, and a horse that never got round to having legs. I ate my lunch here on Sundays. I think they were Sundays.', name: 'A mouth organ', note: 'It has sand in the low notes. So did she, probably.', gain: 'Take it in hand and play. Everything on four legs comes closer to listen.', d: I(ORGAN), item: 'organ' },
  { id: 'bones', sand: 1, x: -421, z: -106, line: 'I sat with the whale a good deal. Giving it a present would have been silly. So I put it down nearby.', name: 'Eva’s garden book', note: 'When to sow, when to wait, and a pressed flower for every year she stayed.', gain: 'Whatever you plant grows half as fast again. And there was seed in the back pocket.', d: I('<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13.500c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13.500M16 14.500V10M16 11.500c-1.500 0-2-1-2-2 1.500 0 2 .8 2 2zM16 10.500c1.300 0 1.800-.8 1.800-1.700-1.300 0-1.800.7-1.800 1.700"/>'), give: { carrot: 5, corn: 5, flower: 5 } },
  { id: 'temple', sand: 1, x: -521, z: 60, line: 'The last one. I took it off up here one evening and my hand felt so light that I laughed out loud. The mare looked at me. Then she laughed too, as far as they can.', name: 'A gold ring', note: 'Something is engraved on the inside, and somebody has scratched it out with great care.', gain: 'It hangs on the bridle now. Every horse you win starts out trusting you.', d: I('<circle cx="12" cy="13.500" r="7"/><circle cx="12" cy="13.500" r="4.800"/><path d="M9.500 4 12 6.500 14.500 4M7.500 10.500c.8-1.300 1.800-2 3-2.300"/>') },
].map(h => { [h.x, h.z] = grow(h.x, h.z); return h; });
export class Hunt {
  constructor(s) { this.s = s; this.got = {}; this.cur = null; this.b = null; this.next = 3; this.hits = 0; this.G = new THREE.Group(); s.group.add(this.G); }
  get c() { return this.s.c; }
  has(id) { return !!this.got[id]; }
  get count() { return HUNTS.filter(h => this.got[h.id]).length; }
  get H() { return HUNTS.find(h => h.id === this.cur); }
  // ---- the bottle ----
  bottle() {
    if (this.B) return this.B; const G = this.B = new THREE.Group(), P = l => l.map(q => new THREE.Vector2(...q)), glass = new THREE.MeshStandardMaterial({ color: '#4f8f62', roughness: .12, metalness: .1, transparent: true, opacity: .62, side: THREE.DoubleSide, depthWrite: false }), add = (g, m, sh = true) => { const q = new THREE.Mesh(g, m); q.castShadow = sh; G.add(q); return q; };
    add(new THREE.LatheGeometry(P([[0, .012], [.034, .004], [.046, .012], [.048, .03], [.048, .165], [.043, .19], [.025, .215], [.0165, .235], [.0155, .285], [.0195, .288], [.0195, .305], [.0155, .306]]), 28), glass).renderOrder = 3; add(new THREE.CylinderGeometry(.0165, .013, .045, 14).translate(0, .312, 0), new THREE.MeshStandardMaterial({ color: '#b08a5a', roughness: 1 }));
    const g = new THREE.CylinderGeometry(.026, .026, .155, 22, 1, true); add(g.translate(.006, .100, 0), new THREE.MeshStandardMaterial({ color: '#e8d6a8', roughness: 1, side: THREE.DoubleSide, emissive: '#6b5a34', emissiveIntensity: .25 }), false); add(new THREE.TorusGeometry(.0275, .0022, 6, 22).rotateX(Math.PI / 2).translate(.006, .10, 0), new THREE.MeshStandardMaterial({ color: '#8e2c20', roughness: .9 }), false);
    { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 30); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.12, 'rgba(235,255,240,.75)'); q.addColorStop(1, 'rgba(200,255,220,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); this.gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); this.gl.position.y = .2; G.add(this.gl); }
    G.scale.setScalar(1.25); this.s.group.add(G); G.visible = false; return G;
  }
  /** the sea brings the next one in, close to wherever she sleeps */
  wash() {
    if (this.b || this.cur || this.count >= HUNTS.length) return; const s = this.s, near = s.builds.find(b => ['tent', 'shelter', 'bed', 'fire'].includes(b.id)) || s.c.me(), A = Math.atan2(near.z, near.x); let a = A + .2; for (let i = 0; i < 24; i++) { const d = (.07 + .012 * i) * (i % 2 ? 1 : -1), r = shoreR(A + d) - 1.4, x = Math.cos(A + d) * r, z = Math.sin(A + d) * r; if (s.tide.room(x, z) > 45 && !s.c.solids.some(o => hyp(o.x - x, o.z - z) < (o.r || .4) + 1.3)) { a = A + d; break; } } this.b = { a, o: 7 }; s.dirty = true;
  }
  drift(dt, t) {
    const G = this.bottle(), b = this.b, me = this.c.me(); if (!b) { G.visible = false; return; } if (b.o > -1.2) b.o -= dt * .14; const r = shoreR(b.a) + b.o, x = b.x = Math.cos(b.a) * r, z = b.z = Math.sin(b.a) * r, d = hyp(x - me.x, z - me.z); G.visible = d < 120; if (!G.visible) return;
    const h = height(x, z), w = waterY(x, z, t), fl = ss(-.03, .10, w - .05 - h); b.y = Math.max(h + .045, w - .02); G.position.set(x, b.y, z); G.rotation.set(1.42 - fl * .5 + Math.sin(t * 1.7) * .16 * fl, b.a * 3 + Math.sin(t * .4) * .3 * fl, Math.sin(t * 1.2) * .14 * fl, 'YXZ'); const k = Math.max(0, Math.sin(t * 1.35)) ** 14; this.gl.material.opacity = k * .9 * ss(1.5, 5, d) * (1 - this.c.weather.night * .7); this.gl.scale.setScalar(.25 + k * .5 + d * .012);
    if (d < 24 && !this.saw && this.c.playing()) { this.saw = 1; this.c.toast('There’s something green in the foam.', 3400); if (this.b?.x !== undefined) this.s.pointer.at('foam', this.b.x, this.b.z, { up: .7, r: 4 }); }
  }
  // ---- the drawing ----
  open(id = this.cur, fresh) {
    const s = this.s, i = HUNTS.findIndex(h => h.id === id), h = HUNTS[i]; if (!h) return; if (s.panel && s.panel !== 'page') s.closePanel(); if (s.open) s.toggle(false); s.panel = 'page'; s.c.input.frozen = true; const im = $('pageI'); im.src = `./assets/ida/${h.id}.webp`; im.hidden = false; $('page').classList.add('pic'); $('pageH').textContent = this.has(id) ? h.name : ''; $('pageT').textContent = h.line; $('pageN').textContent = `Drawing ${i + 1} of ${HUNTS.length}${this.has(id) ? ', found' : ''}`; $('pageOk').textContent = fresh ? 'Keep the drawing' : 'Close'; $('page').hidden = false; s.c.sound.rustle(); $('pageOk').focus({ preventScroll: true }); s.lore.after = () => { $('page').classList.remove('pic'); im.hidden = true; if (fresh) setTimeout(() => s.c.toast(s.items.shovel ? 'A cross! Something is buried there. I have to find this view.' : 'A cross! Something is buried there. I need a spade. That old house had a garden.', 5200), 500); };
  }
  read() { const s = this.s, b = this.b; s.busy = .7; s.hands.take(b.x, b.y, b.z, () => { this.b = null; this.saw = this.heard = 0; this.cur = HUNTS.find(h => !this.got[h.id]).id; this.hits = 0; this.told = 0; this.searchT = 0; this.hinted = 0; s.items.pic = 1; s.c.sound.tone(520, 180, .08, .12, 'triangle'); s.c.sound.burst(1500, .05, .14, 'bandpass', 2, 600); s.log('bottle'); s.dirty = true; s.save(); setTimeout(() => this.open(this.cur, true), 650); }, 'open'); }
  // ---- the digging ----
  /** the spade went in: is it here? returns true when it had to do with the hunt */
  dig(x, z) {
    const h = this.H, s = this.s, c = this.c; if (!h || this.box) return false; const d = hyp(h.x - x, h.z - z); if (d > 17) return false; if (d < 2.9) { this.stroke(); return true; }
    this.searchT = (this.searchT || 0) + (d < 8 ? 8 : 4);
    s.spade(x, z, () => { s.farm.dirt({ x, y: height(x, z), z, s: h.sand }); const w = d < 5 ? 'So close!' : d < 9 ? 'Nothing. But it’s close.' : 'Nothing. I should look at the drawing again.'; c.toast(w, 3000); }); return true;
  }
  stroke() {
    const h = this.H, s = this.s, c = this.c; if (s.busy > .1 || this.box) return; s.pointer.drop('hunt'); s.tool = 'shovel'; s.spade(h.x, h.z, () => {
      this.hits++; this.pit(h, this.hits); s.farm.dirt({ x: h.x, y: height(h.x, h.z), z: h.z, s: h.sand }, 20); s.farm.clear(h); c.input.rumble(.3, 80); if (this.hits === 2) c.toast('Soft. Somebody dug here before me.', 2600);
      if (this.hits > 2) { this.chest(h); c.sound.burst(420, .10, .5, 'bandpass', 2, 200); c.sound.tone(190, 120, .12, .2); c.input.rumble(.7, 160); c.toast('That wasn’t a stone!', 2400); }
    });
  }
  /** a hole with its rim of thrown earth, laid over the ground as it lies here */
  pit(h, n) {
    const k = [0, .55, .82, 1][Math.min(3, n)], P = [], C = [], X = [], R = 14, S = 44; for (let i = 0; i <= R; i++) for (let j = 0; j <= S; j++) { const a = j / S * 6.2832, e = i / R, r = e * 1.02 * k * (1 + .10 * Math.sin(a * 3 + h.x) + .06 * Math.sin(a * 7 + h.z)), x = h.x + Math.cos(a) * r, z = h.z + Math.sin(a) * r, lump = .07 * (noise(x * 7 + 3, z * 7) - .5) + .05 * (noise(x * 17, z * 17 + 5) - .5), y = .012 + ss(.40, .60, e) * ss(1, .68, e) * (.19 * k + lump + .06 * Math.sin(a + h.x)); P.push(x, height(x, z) + y - .02 * ss(.9, 1, e), z); const v = .16 + .84 * ss(.28, .60, e); C.push(v, v, v); }
    for (let i = 0; i < 26 + n * 12; i++) { const u = fr(Math.sin(i * 12.9898 + h.x) * 43758.5), a = i * 2.4 + h.x + u * 2, r = k * (.60 + .75 * fr(u * 97.3) ** 1.6), x = h.x + Math.cos(a) * r, z = h.z + Math.sin(a) * r, e = r / k / 1.02, w = (.018 + .038 * fr(i * .37)) * (h.sand ? .7 : 1), g = new THREE.IcosahedronGeometry(w, 1), p = g.attributes.position, o = P.length / 3, y = height(x, z) + (e < 1 ? ss(.40, .60, e) * ss(1, .68, e) * .19 * k : 0) + w * .35; for (let q = 0; q < p.count; q++) { const m = .74 + .5 * noise(p.getX(q) * 60 + i, p.getY(q) * 60 + p.getZ(q) * 47); P.push(x + p.getX(q) * m * 1.15, y + p.getY(q) * m * .8, z + p.getZ(q) * m); const v = .74 + .3 * fr(i * .77); C.push(v, v, v); X.push(o + q); } }
    for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j; X.push(a, a + 1, a + S + 1, a + 1, a + S + 2, a + S + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(X); g.computeVertexNormals(); if (!this.pm) { const q = h.sand; this.pm = matter('pit' + (q ? 's' : ''), { color: q ? '#b8946a' : '#5f4229', roughness: 1, vertexColors: true }, 'q*=.55+.42*b+.28*c+.2*d;', 1, 9); } if (this.pitM) { this.G.remove(this.pitM); this.pitM.geometry.dispose(); } const m = this.pitM = new THREE.Mesh(g, this.pm); m.receiveShadow = m.castShadow = true; m.frustumCulled = false; this.G.add(m);
  }
  chest(h) { const Q = this.box = this.s.tide.make.chest(); Q.scale.setScalar(.72); Q.position.set(h.x, height(h.x, h.z) - .30, h.z); Q.rotation.set(.10, h.x, .06); Q.up_ = height(h.x, h.z) - .06; this.G.add(Q); this.opened = 0; }
  take() {
    const h = this.H, s = this.s, c = this.c, Q = this.box; s.busy = 1.1; this.opened = .001; s.hands.take(h.x, Q.up_ + .25, h.z, () => { c.sound.creak?.(); }, 'open'); for (let i = 0; i < 18; i++) c.fx.emit(h.x, Q.up_ + .35, h.z, rr(-1, 1), rr(1.2, 2.8), rr(-1, 1), .03, 1, [.95, .78, .36], .9, 6); setTimeout(() => c.fx.burst(h.x, Q.up_ + .5, h.z, 26, true), 300);
    this.got[h.id] = 1; this.cur = null; this.hits = 0; this.searchT = 0; this.hinted = 0; s.pointer.drop('hunt'); delete s.items.pic; this.next = this.day() + 1; if (h.item) s.items[h.item] = 1; for (const k in h.give || {}) s.add(k, h.give[k]); s.log('treasure', h.name); s.flag('hunted'); c.sound.tada(true); setTimeout(() => s.card(h.d, h.name, h.gain, `Eva’s treasure, ${this.count} of ${HUNTS.length}`, 8200), 700); if (this.count === HUNTS.length) setTimeout(() => c.toast('That’s all of them. Thank you, Eva.', 7000), 9600); this.look(); s.dirty = true; s.save();
  }
  // ---- the mouth organ ----
  play() {
    const s = this.s, c = this.c; if (this.tune > 0) return; if (c.mode() !== 'walk') return c.toast('Not from up here.', 2200); this.tune = 7.6; s.busy = 1; const N = { D: 293.66, E: 329.63, G: 392, A: 440, B: 493.88, d: 587.33 }; let t = .25; for (const [n, l] of [['D', .5], ['G', .5], ['A', .5], ['B', 1], ['A', .5], ['G', 1], ['E', .5], ['D', 1.5], ['D', .5], ['G', .5], ['A', .5], ['B', .75], ['d', .25], ['B', .5], ['A', 1], ['G', 2]]) { this.reed(N[n], l * .56, t, .05); if (l >= 1) this.reed(N[n] * .75, l * .56, t + .02, .022); t += l * .56; }
    s.dogs.tune(true); s.log('tune'); const me = c.me(), L = []; for (const H of c.herd()) { const d = hyp(H.pos.x - me.x, H.pos.z - me.z); if (d > 75) continue; if (H.tame) { H.rest = 0; s.bond.add(H, 2.5, 'tune', 420); L.push(H); } else H.nerve = Math.max(0, (H.nerve || 0) - .8); } for (const g of s.ranch.goats()) if (hyp(g.pos.x - me.x, g.pos.z - me.z) < 60 && !g.pen) L.push(g); this.crowd = L.slice(0, 9); const fire = s.builds.find(b => b.id === 'fire' && b.fuel > 0 && hyp(b.x - me.x, b.z - me.z) < 5); if (fire) { s.buff = { e: 'steady', t: 180 }; } this.end = () => { for (const A of this.crowd) s.hearts(A.neck ? A : { pos: A.pos, yaw: A.yaw, low: 1 }); c.toast(this.crowd.length ? this.crowd.length > 1 ? `An audience of ${this.crowd.length}. Nobody clapped, but nobody left.` : 'Somebody came to listen.' : 'I’ll take the silence as applause.', 3600); };
  }
  /** one breath through two reeds that do not quite agree */
  reed(f, d, at, v) { const S = this.c.sound; if (!S.ctx) return; const c = S.ctx, t = c.currentTime + at, g = c.createGain(), b = c.createBiquadFilter(), l = c.createOscillator(), lg = c.createGain(); b.type = 'bandpass'; b.frequency.value = Math.min(2600, f * 3.2); b.Q.value = .6; l.frequency.value = 5.2; lg.gain.value = f * .006; l.connect(lg); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.setTargetAtTime(v * .75, t + .10, .2); g.gain.setTargetAtTime(0, t + d - .05, .035); for (const [k, w] of [[1, 'sawtooth'], [1.004, 'sawtooth'], [2.002, 'square']]) { const o = c.createOscillator(), q = c.createGain(); o.type = w; o.frequency.value = f * k; q.gain.value = k > 2 ? .18 : .5; lg.connect(o.frequency); o.connect(q); q.connect(b); o.start(t); o.stop(t + d + .2); } b.connect(g); S.out(g, 0, .6); l.start(t); l.stop(t + d + .2); }
  // ---- every frame ----
  day() { return this.s.diary?.page?.n || 1; }
  update(dt, t) {
    const s = this.s, c = this.c, me = c.me(), D = this.day(); if (!this.b && !this.cur && D >= this.next && c.playing() && this.day0 !== D) { this.day0 = D; this.wash(); this.hear = 14; } if (this.hear > 0 && c.playing() && !s.rest && !s.panel && (this.hear -= dt) <= 0 && this.b) { this.heard = 1; c.toast(this.count ? 'Clink. Another bottle, down on the beach.' : 'Something clinks, down by the waves. Glass?', 4600); } this.drift(dt, t);
    if (this.box) { const Q = this.box; Q.position.y += (Q.up_ - Q.position.y) * Math.min(1, dt * 5); if (this.opened > 0 && this.opened < 1) { this.opened = Math.min(1, this.opened + dt * 1.6); s.tide.lid({ G: Q, L: { k: 'chest' } }, this.opened); } if (this.opened >= 1 && hyp(Q.position.x - me.x, Q.position.z - me.z) > 60) this.clear(); }
    const h = this.H; if (h && c.playing()) {
      const d = hyp(h.x - me.x, h.z - me.z);
      if (d < 26 && !this.told) { this.told = 1; c.toast('I know this view. It’s the one in the drawing.', 4200); } else if (d > 60) { this.told = 0; this.hinted = 0; this.searchT = Math.max(0, (this.searchT || 0) - dt * .5); }
      if (!this.box && !this.hits && !s.rest && !s.panel && d < 34) {
        this.searchT = (this.searchT || 0) + dt;
        if (!this.hinted && this.searchT > 16) {
          this.hinted = 1;
          c.think(s.items.shovel ? 'Wait—the earth has settled right over there.' : 'Right around here… I need Eva’s spade from the old garden.', 4800);
          s.pointer.at('hunt', h.x, h.z, { up: .36, r: 2.2, T: 120 });
        }
      }
      if (!this.box && d < 24 && (this.hinted || d < 12)) {
        if (!this.spotG) {
          const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 30);
          g.addColorStop(0, 'rgba(255,244,195,.95)'); g.addColorStop(.32, 'rgba(255,220,130,.55)'); g.addColorStop(1, 'rgba(255,205,110,0)');
          x.fillStyle = g; x.fillRect(0, 0, 64, 64);
          this.spotG = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
          this.G.add(this.spotG);
        }
        const pulse = .35 + .65 * (.5 + .5 * Math.sin(t * 2.8));
        this.spotG.visible = true;
        this.spotG.position.set(h.x, height(h.x, h.z) + .22, h.z);
        this.spotG.material.opacity = (this.hinted ? .78 : .32 * ss(12, 5, d)) * pulse;
        this.spotG.scale.setScalar((this.hinted ? .85 : .48) + .18 * pulse);
      } else if (this.spotG) this.spotG.visible = false;
    } else if (this.spotG) this.spotG.visible = false;
    if (this.tune > 0) { this.tune -= dt; s.busy = Math.max(s.busy, .3); for (const A of this.crowd || []) { const d = hyp(A.pos.x - me.x, A.pos.z - me.z), i = this.crowd.indexOf(A); if (d > 3.2 + i * .35 && !A.pen) A.to = { x: me.x + Math.sin(i * 2.4) * 2.6, z: me.z + Math.cos(i * 2.4) * 2.6, v: d > 14 ? 5 : 1.8 }; } if (this.tune <= 0) this.end?.(); }
    const H = c.ridden(); if (this.has('lagoon')) { for (const q of c.herd()) if (q.saddle && !q.lantern) this.hang(q); if (H?.lantern) { const n = ss(.22, .42, c.weather.night); H.lantern.userData.g.emissiveIntensity = n * (3.4 + .4 * Math.sin(t * 13) * Math.sin(t * 7.3)); if (n > 0) { const p = H.lantern.getWorldPosition(this.lp ??= new V()); s.lights.add(p.x + Math.cos(H.yaw) * 1.3 + Math.sin(H.yaw) * .9, p.y + .25, p.z - Math.sin(H.yaw) * 1.3 + Math.cos(H.yaw) * .9, .85 * n); } } }
    for (const q of c.herd()) if (q.lantern && q !== H) q.lantern.userData.g.emissiveIntensity = 0;
  }
  /** glass and brass, behind the rider's left knee */
  hang(H) {
    const G = new THREE.Group(), br = this.br ??= new THREE.MeshStandardMaterial({ color: '#a8803a', metalness: .85, roughness: .34 }), g = new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: '#ff9a3c', emissiveIntensity: 0, roughness: .3, transparent: true, opacity: .85 }), add = (q, m) => { const e = new THREE.Mesh(q, m); e.castShadow = m === br; G.add(e); }; add(new THREE.LatheGeometry([[0, 0], [.050, 0], [.052, .018], [.040, .030], [0, .030]].map(q => new THREE.Vector2(...q)), 20), br); add(new THREE.LatheGeometry([[.034, .030], [.044, .062], [.042, .100], [.032, .128]].map(q => new THREE.Vector2(...q)), 20), g); add(new THREE.LatheGeometry([[.036, .126], [.044, .134], [.026, .158], [.016, .176], [0, .178]].map(q => new THREE.Vector2(...q)), 20), br); for (let i = 0; i < 3; i++) { const a = i * 2.094; add(new THREE.CylinderGeometry(.0025, .0025, .108, 5).translate(Math.cos(a) * .049, .078, Math.sin(a) * .049), br); } add(new THREE.TorusGeometry(.030, .0028, 6, 18, Math.PI).translate(0, .172, 0), br); G.userData.g = g; G.position.set(.335, 1.14, -.27); G.rotation.set(.06, .4, .08); H.saddle.add(G); H.lantern = G;
  }
  /** in the diary: what was found, and the drawing she is working on */
  shelf(h) {
    if (!this.cur && !this.count) return []; const g = document.createElement('div'); g.className = 'ida'; HUNTS.forEach((q, i) => { const on = this.got[q.id], now = this.cur === q.id, b = document.createElement('button'); b.disabled = !on && !now; if (on || now) { const m = document.createElement('img'), t = document.createElement('b'), n = document.createElement('small'); m.src = `./assets/ida/${q.id}.webp`; m.alt = ''; t.textContent = on ? q.name : 'Still buried'; n.textContent = on ? q.gain : 'Where is this?'; b.append(m, t, n); b.onclick = () => { this.s.closePanel(); this.open(q.id); }; } else { b.textContent = '?'; b.setAttribute('aria-label', 'A drawing still out at sea'); } g.append(b); }); return [h(`Eva's drawings: ${this.count} of ${HUNTS.length}`), g];
  }
  /** pinned to the corner of the map while she is looking */
  pin(el) { let b = $('mapPic'); if (!b) { b = document.createElement('button'); b.id = 'mapPic'; b.setAttribute('aria-label', 'Look at the drawing'); b.append(document.createElement('img')); b.firstChild.alt = ''; b.onclick = () => { this.s.closePanel(); this.open(); }; el.append(b); } b.hidden = !this.cur; if (this.cur) b.firstChild.src = `./assets/ida/${this.cur}.webp`; }
  look() { }
  clear() { if (this.box) { this.G.remove(this.box); this.box = null; } if (this.pitM) { this.G.remove(this.pitM); this.pitM = null; } this.pm = null; this.opened = 0; }
  actions(near) {
    const b = this.b, h = this.H, s = this.s; if (b?.x !== undefined) near(b.x, b.z, 1.9, 'Open the bottle', () => this.read()); if (h && this.box && !this.opened) near(h.x, h.z, 2.5, 'Open the box', () => this.take()); else if (h && s.items.shovel && !this.box) near(h.x, h.z, this.hits ? 3.4 : 3.2, this.hits ? 'Dig deeper' : 'Dig here', () => this.stroke());
  }
  data() { return { g: Object.keys(this.got), c: this.cur, b: this.b ? [+this.b.a.toFixed(3), +this.b.o.toFixed(1)] : 0, n: this.next, h: this.hits }; }
  load(d) { if (!d) return; for (const k of d.g || []) if (HUNTS.some(h => h.id === k)) this.got[k] = 1; this.cur = HUNTS.some(h => h.id === d.c) && !this.got[d.c] ? d.c : null; if (d.b) { this.b = { a: +d.b[0] || 0, o: +d.b[1] || 0 }; this.heard = 1; } this.next = d.n || 3; if (this.cur && d.h) { this.hits = d.h; this.pit(this.H, d.h); if (d.h > 2) this.chest(this.H); } if (this.cur) this.s.items.pic = 1; else delete this.s.items.pic; }
}
