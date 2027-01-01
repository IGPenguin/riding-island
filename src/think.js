// What goes through her head: a small cloud beside it, in her own words. And the pin over whatever the big button would do,
// drawn with the island itself so that it never trails behind.
import { high } from './screen.js';
import * as THREE from 'three';
import { Mutter } from './mutter.js';
const $ = id => document.getElementById(id), clamp = THREE.MathUtils.clamp;
/** what cannot wait until the last thought has been read */
const NOW = /^(A snake|It bit|It’s got|That wasn|Not one step|Hot|Here it goes|Dropped|Its ears|Too fast|Good night|My hat! )/;
export class Think {
  constructor(cam, head) { this.cam = cam; this.head = head; this.e = $('think'); this.t = 0; this.p = new THREE.Vector3(); this.x = this.y = null; this.w = 0; this.q = []; this.up = this.read = 0; this.mutter = new Mutter(); }
  /** level: how talkative she is, 0 to 2, from the Me page */
  level() { return 1; }
  say(m, ms = 2600, now) {
    if (NOW.test(m)) this.loot()?.click(); if (!m || !now && !NOW.test(m) && this.mutter.keep(m, ms, this.level(), performance.now() - (this.asked || -1e9) < 1600)) return; if (this.wait()) { this.next = [m, ms, true]; return; } // a card is up: let it finish
    // two thoughts at once: the second waits until the first can have been read. Short answers to something she does come at once
    if (this.on && !now && ms > 2600 && m !== this.m && this.up < this.read && !NOW.test(m)) { if (this.q.length < 3 && !this.q.some(e => e[0] === m)) this.q.push([m, ms, 11]); return; } this.m = m; this.up = 0; this.read = .8 + m.length * .042;
    const e = this.e, q = e.firstElementChild; e.style.width = ''; e.style.maxWidth = this.far ? this.room() + 'px' : this.eyes?.() ? 'min(280px,62vw)' : ''; q.textContent = m; q.style.transition = 'none'; q.style.scale = 1; const R = document.createRange(); R.selectNodeContents(q); let w = 0; for (const r of R.getClientRects()) w = Math.max(w, r.width); q.style.scale = ''; void q.offsetWidth; q.style.transition = ''; if (w) e.style.width = Math.ceil(w) + 30 + 'px'; this.t = Math.max(1600, ms, 900 + m.length * 52) / 1000; e.classList.add('on'); this.w = 0; const was = this.on; this.on = true; this.ck = 0; if (!was) { this.x = null; this.update(0); }
  }
  /** through the spyglass there is no head to hang a cloud on: the words stand in the dark beside the picture, or below it */
  get far() { return document.body.classList.contains('glass'); }
  room() { return innerWidth > high() ? Math.max(140, (innerWidth - high() * .944) / 2 - 16 - this.notch()) : Math.min(300, innerWidth * .8); }
  notch() { return Math.max(0, (this.lf ??= document.querySelector('#hud .left')).getBoundingClientRect().left - 12); }
  /** below whatever hangs from the top of the screen in the same place */
  under() { const now = performance.now(); if (now > (this.ck || 0)) { this.ck = now + 300; let c = $('card'); if (c.hidden || c.classList.contains('off') || !c.classList.contains('ach')) c = [$('build'), $('meter'), $('ride')].find(q => !q.hidden) || $('compass'); const r = c.getBoundingClientRect(); this.cb = (c.id === 'compass' && document.body.classList.contains('nocompass') ? r.top : r.bottom) + 8; const g = $('goal'), b = document.body.classList; const R = b.contains('side-open') || b.contains('racing') ? null : (g.classList.contains('dimmed') || !g.textContent ? [$('bDiary'), $('bMenu')].find(q => q.offsetParent) : g)?.getBoundingClientRect(); const M = R && $('bMenu').getBoundingClientRect(), B = $('bars').getBoundingClientRect(); this.gb = R ? (this.gl = R.left, this.br = Math.max(B.right, ...['gains', 'buff', 'loot'].map(k => $(k)?.firstElementChild ? $(k).getBoundingClientRect().right : 0)), R.bottom) : 0; const U = M && $('bBug').getBoundingClientRect(); this.cb2 = M ? (this.cl = Math.min(M.left, U.left), Math.max(M.bottom, U.bottom)) : 0; this.bb = R ? B.bottom : 0; } return this.cb; }
  /** how high the cloud may stand at this place, without covering the task, the settings or the meters */
  clear(X, fit) { const r = X + this.w, on = (l, q, b) => b && r > l - 4 && X < q + 4 ? b + 8 : 0; return Math.max(this.under(), fit > 8 ? 0 : on(this.gl, 1e4, this.gb), on(this.cl, 1e4, this.cb2), on(0, this.br, this.bb)); }
  /** what she has just found, when it reaches down to where she thinks */
  loot() { const e = $('loot'); return e && !e.classList.contains('off') && innerHeight > innerWidth && e.getBoundingClientRect().bottom > innerHeight * .34 ? e : null; }
  /** a big card in the middle of the screen goes first */
  wait() { const c = $('card'); return !!this.loot() || !c.hidden && !c.classList.contains('ach') && !c.classList.contains('off'); }
  update(dt) {
    this.up += dt; if (this.q.length) { for (const e of this.q) e[2] -= dt; if (!this.on || this.up > this.read) { let n; while ((n = this.q.shift()) && n[2] < 0); if (n) this.say(n[0], n[1], true); } }
    if (this.next && !this.wait()) { const n = this.next; this.next = null; this.say(...n); } if (!this.on) return; if (this.wait()) this.t = Math.min(this.t, 0); const e = this.e; if ((this.t -= dt) < 0) { this.on = false; e.classList.remove('on'); return; } if (!this.w) { this.w = e.offsetWidth; this.h = e.offsetHeight; } const W = innerWidth, H = high(); if (this.far !== this.was) { this.was = this.far; this.x = null; if (this.was) { this.t = Math.min(this.t, .2); return; } } if (this.was) { this.x = this.y = null; const X = W > H ? 10 + this.notch() : (W - this.w) / 2, Y = W > H ? H * .60 - this.h / 2 : H / 2 + Math.min(W, H) * .5 + 14; e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; return; } const p = this.head(this.p).project(this.cam), seen = p.z < 1 && Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1; let hx = seen ? (p.x * .5 + .5) * W : W * .5, hy = seen ? (-p.y * .5 + .5) * H : H * .42; const bag = this.eyes?.() && $('bBag'), B = bag?.offsetParent && bag.getBoundingClientRect(); if (B) { const E = $('bEye').getBoundingClientRect(); hx = E.left + E.width / 2; hy = E.top - 4; } /* through her own eyes there is no head to be seen: her thoughts rise from the bag and the eye above it */ this.left = this.x === null ? hx > W * .56 : this.left ? hx > W * .5 : hx > W * .62; this.under(); const fit = !B && this.gb && hy - this.h - 22 < this.gb ? Math.min(this.br + 8, this.gl - this.w - 8) : 0; if (fit > 8) this.left = true; /* the next task hangs on the right, the gauges on the left: the cloud goes between them */
    const X = clamp(B ? hx - 26 : this.left ? Math.max(fit, hx - this.w - 26) : hx + 26, 8, W - this.w - 8), top = this.clear(X, fit), Y = clamp(hy - this.h - 22, top, Math.max(top, H - this.h - 40)), k = this.x === null ? 1 : Math.min(1, dt * 14); this.x = (this.x ?? X) + (X - (this.x ?? X)) * k; this.y = (this.y ?? Y) + (Y - (this.y ?? Y)) * k; if (k < 1) this.x = clamp(this.x, 8, Math.max(8, W - this.w - 8)); /* a longer thought in the same cloud must not hang over the edge */ const d = clamp(hx - this.x + (B ? 5 : this.left ? -13 : 13), 16, this.w - 16); e.style.setProperty('--d', d.toFixed(1) + 'px'); e.style.setProperty('--e', (d + clamp(hx - this.x - d, -9, 9)).toFixed(1) + 'px'); e.style.transform = `translate(${this.x.toFixed(1)}px,${this.y.toFixed(1)}px)`;
  }
}
/** a grounded parchment-and-ink marker over whatever the big button would act on (matches HUD style, no magical glow) */
export function makePin() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.shadowColor = 'rgba(20,12,4,.52)'; x.shadowBlur = 5; x.shadowOffsetY = 2;
  x.beginPath(); x.moveTo(32, 11); x.lineTo(49, 28); x.lineTo(32, 47); x.lineTo(15, 28); x.closePath();
  const g = x.createLinearGradient(16, 12, 48, 46); g.addColorStop(0, '#fbf2de'); g.addColorStop(1, '#e6cfa1'); x.fillStyle = g; x.fill();
  x.shadowColor = 'transparent'; x.lineWidth = 3.2; x.strokeStyle = '#3a2918'; x.stroke();
  x.beginPath(); x.arc(32, 28, 5.2, 0, 7); x.fillStyle = '#d4553a'; x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, sizeAttenuation: false, toneMapped: false })); s.renderOrder = 50; s.visible = false; s.k = 0; return s;
}
/** a hand-drawn red X for pointed-out spots, matching the map and notebook aesthetic */
export function makeCross() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.lineCap = 'round';
  const stroke = () => { x.beginPath(); x.moveTo(16, 17); x.lineTo(48, 47); x.moveTo(47, 16); x.lineTo(17, 48); x.stroke(); };
  x.shadowColor = 'rgba(20,12,4,.62)'; x.shadowBlur = 5; x.shadowOffsetY = 2; x.strokeStyle = '#fcf6e7'; x.lineWidth = 11.5; stroke();
  x.shadowColor = 'transparent'; x.strokeStyle = '#d4553a'; x.lineWidth = 6.5; stroke();
  x.strokeStyle = '#8f2918'; x.lineWidth = 1.6; stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, fog: false, sizeAttenuation: false, toneMapped: false })); s.renderOrder = 49; s.visible = false; s.k = 0; return s;
}
/** a hand-drawn red flag for a player map waypoint */
export function makeFlag() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round';
  x.shadowColor = 'rgba(20,12,4,.58)'; x.shadowBlur = 5; x.shadowOffsetY = 2;
  x.beginPath(); x.moveTo(22, 54); x.lineTo(22, 12); x.strokeStyle = '#fcf6e7'; x.lineWidth = 7.5; x.stroke();
  x.beginPath(); x.moveTo(22, 13); x.lineTo(50, 22); x.lineTo(22, 33); x.closePath(); x.fillStyle = '#fcf6e7'; x.fill(); x.lineWidth = 4; x.stroke();
  x.shadowColor = 'transparent';
  x.beginPath(); x.moveTo(22, 54); x.lineTo(22, 12); x.strokeStyle = '#3a2918'; x.lineWidth = 3.6; x.stroke();
  x.beginPath(); x.moveTo(23, 14); x.lineTo(48, 22); x.lineTo(23, 32); x.closePath(); x.fillStyle = '#d4553a'; x.fill(); x.strokeStyle = '#8a2f1c'; x.lineWidth = 2; x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, fog: false, sizeAttenuation: false, toneMapped: false })); s.center.set(.35, .14); s.renderOrder = 49; s.visible = false; s.k = 0; return s;
}
