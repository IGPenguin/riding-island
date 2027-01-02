// Choosing where a thing goes: it stands in front of her, pale, goes and turns with her, and only a tap makes it real.
import * as THREE from 'three';
import { height } from './island.js';
const $ = id => document.getElementById(id), { sin, cos, min, exp, hypot, PI } = Math;
/** how far in front of her, and how much room it wants */
const AWAY = { tent: 3.3, shelter: 3.2, jump: 2.8, poles: 4.2, pyre: 3.2, rail: 2.4 }, ROOM = { tent: 1.5, shelter: 1.5, jump: 1.2, rail: 1.2, pyre: 1.3, bench: 1.1, bed: .8, fire: .8, post: .4, bell: .5 };
Object.assign(AWAY, { chest: 1.9, well: 2.8, bowls: 1.3, henfeeder: 1.9, trough: 2.6, hayrack: 2.6, doghouse: 2.3, goatshed: 3.6 }); Object.assign(ROOM, { chest: .7, well: 1.2, bowls: .35, henfeeder: .65, trough: 1.1, hayrack: 1.1, doghouse: .9, goatshed: 2.0 });
/** small things stand a little to the side, or she would hide them */
const ASIDE = { fire: 1, bed: 1.1, post: .8, barrel: .9, target: .9, rack: .9, bell: .8, salt: .8 };
/** what looks at her when it is put down, instead of away from her */
const FACES = { tent: PI, chest: PI, well: PI, bowls: PI, doghouse: PI, goatshed: PI };
const OK = '#f3c75f', NO = '#e2573f';
export class Plan {
  constructor(s) { this.s = s; this.r = null; this.turn = this.to = 0; this.G = {}; this.m = new THREE.MeshStandardMaterial({ color: OK, transparent: true, opacity: .55, depthWrite: false }); this.leaves = new Map(); }
  get on() { return this.s.ranch.mode === 'plan' && !!this.r; }
  start(r) {
    const s = this.s, b = $('bEase'); s.toggle(false); s.ranch.stop(); this.r = r; this.turn = this.to = 0; s.ranch.mode = 'plan'; document.body.classList.add('placing'); this.was ??= [b.querySelector('svg').innerHTML, b.lastElementChild.textContent]; this.label('<path d="M6 6l12 12M18 6 6 18"/>', 'Cancel');
    if (!s.flags.planned) { s.flag('planned'); s.c.toast('It goes where I go, and turns when I turn. When it’s right, I put it down.', 4600); }
  }
  /** the round button that lets the string down says Cancel for as long as this takes */
  label(svg, t) { const b = $('bEase'); b.querySelector('svg').innerHTML = svg; b.lastElementChild.textContent = t; }
  stop() { this.r = null; if (this.s.ranch.mode === 'plan') this.s.ranch.stop(); document.body.classList.remove('placing'); if (this.was) this.label(...this.was); }
  /** the jump button turns it a notch, for whoever does not want to walk round it */
  step() { this.to += PI / 8; this.s.c.sound.tick(); }
  spot() {
    const s = this.s, c = s.c, R = c.rider, id = this.r.id, d = AWAY[id] || 2.2, a = ASIDE[id] || 0, ring = id === 'fire' && c.sights.cave?.ring; let x = R.pos.x + sin(R.yaw) * d - cos(R.yaw) * a, z = R.pos.z + cos(R.yaw) * d + sin(R.yaw) * a; if (ring && hypot(ring[0] - x, ring[1] - z) < 1) [x, z] = ring;
    const why = id === 'pyre' && !s.story.nearTop() ? 'On top of the Lookout, or nobody sees it.' : s.noRoom(x, z, ROOM[id] || .9) || (s.builds.some(b => hypot(b.x - x, b.z - z) < min(ROOM[id] || .9, ROOM[b.id] || .9) + .5) ? 'Something is in the way here.' : '') || s.yards.why(id, x, z, R.yaw + (FACES[id] || 0) + this.to); return { x, z, yaw: R.yaw + (FACES[id] || 0) + this.turn, why };
  }
  action() { return { d: 0, label: 'Put it here', run: () => { const p = this.spot(), r = this.r; if (p.why) return this.s.c.toast(p.why, 2400); p.yaw += this.to - this.turn; this.stop(); this.s.craft(r, p); } }; }
  /** the real thing, built once out of sight, in one pale colour */
  shape(id, p) {
    if (this.G[id]) return this.G[id]; const s = this.s, S = s.c.solids, L = s.c.logs(), n = S.length, l = L.length, b = s.place(id, p.x, p.z, p.yaw, 0, true), G = b.G; S.length = n; L.length = l; s.builds.splice(s.builds.indexOf(b), 1);
    G.traverse(o => { if (!o.isMesh && !o.isSprite) return; const m = o.material; o.castShadow = o.receiveShadow = false; if (o.isSprite || m.isShaderMaterial || m.type === 'MeshBasicMaterial') { o.visible = false; return; } const T = m.alphaMap || m.map; if (!T || !(m.alphaTest > 0)) { o.material = this.m; return; } let q = this.leaves.get(T); if (!q) this.leaves.set(T, q = new THREE.MeshStandardMaterial({ color: OK, map: m.map, alphaMap: m.alphaMap, alphaTest: m.alphaTest, side: THREE.DoubleSide, transparent: true, opacity: .75 })); o.material = q; }); return this.G[id] = G;
  }
  update(dt) {
    if (this.r && (!this.on || this.s.c.input.take('ease'))) this.stop(); if (!this.r) { if (this.shown) { this.shown.visible = false; this.shown = null; } return; }
    this.turn += (this.to - this.turn) * (1 - exp(-dt * 12)); const p = this.spot(), G = this.shape(this.r.id, p); if (this.shown !== G) { if (this.shown) this.shown.visible = false; this.shown = G; G.visible = true; } G.position.set(p.x, height(p.x, p.z), p.z); G.rotation.y = p.yaw; for (const m of [this.m, ...this.leaves.values()]) m.color.set(p.why ? NO : OK);
  }
}
