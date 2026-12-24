// What goes through her head: a small cloud beside it, in her own words. And the pin over whatever the big button would do,
// drawn with the island itself so that it never trails behind.
import * as THREE from 'three';
const $ = id => document.getElementById(id), clamp = THREE.MathUtils.clamp;
export class Think {
  constructor(cam, head) { this.cam = cam; this.head = head; this.e = $('think'); this.t = 0; this.p = new THREE.Vector3(); this.x = this.y = null; this.w = 0; }
  say(m, ms = 2600) {
    if (!m) return; if (this.wait()) { this.next = [m, ms]; return; } // a card is up: let it finish
    const e = this.e, q = e.firstElementChild; e.style.width = ''; e.style.maxWidth = this.far ? this.room() + 'px' : ''; q.textContent = m; const R = document.createRange(); R.selectNodeContents(q); let w = 0; for (const r of R.getClientRects()) w = Math.max(w, r.width); if (w) e.style.width = Math.ceil(w) + 38 + 'px'; this.t = Math.max(1600, ms, 900 + m.length * 52) / 1000; e.classList.add('on'); this.w = 0; const was = this.on; this.on = true; this.ck = 0; if (!was) { this.x = null; this.update(0); }
  }
  /** through the spyglass there is no head to hang a cloud on: the words stand in the dark beside the picture, or below it */
  get far() { return document.body.classList.contains('glass'); }
  room() { return innerWidth > innerHeight ? Math.max(140, (innerWidth - innerHeight * .944) / 2 - 16 - this.notch()) : Math.min(300, innerWidth * .8); }
  notch() { return Math.max(0, (this.lf ??= document.querySelector('#hud .left')).getBoundingClientRect().left - 12); }
  /** below whatever hangs from the top of the screen in the same place */
  under() { const now = performance.now(); if (now > (this.ck || 0)) { this.ck = now + 300; let c = $('card'); if (c.hidden || c.classList.contains('off') || !c.classList.contains('ach')) c = [$('build'), $('meter'), $('ride')].find(q => !q.hidden) || $('compass'); const r = c.getBoundingClientRect(); this.cb = (c.id === 'compass' && document.body.classList.contains('nocompass') ? r.top : r.bottom) + 8; } return this.cb; }
  /** a big card in the middle of the screen goes first */
  wait() { const c = $('card'); return !c.hidden && !c.classList.contains('ach') && !c.classList.contains('off'); }
  update(dt) {
    if (this.next && !this.wait()) { const n = this.next; this.next = null; this.say(...n); } if (!this.on) return; if (this.wait()) this.t = Math.min(this.t, 0); const e = this.e; if ((this.t -= dt) < 0) { this.on = false; e.classList.remove('on'); return; } if (!this.w) { this.w = e.offsetWidth; this.h = e.offsetHeight; } const W = innerWidth, H = innerHeight; if (this.far !== this.was) { this.was = this.far; this.x = null; if (this.was) { this.t = Math.min(this.t, .2); return; } } if (this.was) { this.x = this.y = null; const X = W > H ? 10 + this.notch() : (W - this.w) / 2, Y = W > H ? H * .60 - this.h / 2 : H / 2 + Math.min(W, H) * .5 + 14; e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; return; } const p = this.head(this.p).project(this.cam), seen = p.z < 1 && Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1; let hx = seen ? (p.x * .5 + .5) * W : W * .5, hy = seen ? (-p.y * .5 + .5) * H : H * .42; this.left = this.x === null ? hx > W * .56 : this.left ? hx > W * .5 : hx > W * .62;
    const X = clamp(this.left ? hx - this.w - 26 : hx + 26, 8, W - this.w - 8), top = this.under(), Y = clamp(hy - this.h - 22, top, Math.max(top, H - this.h - 40)), k = this.x === null ? 1 : Math.min(1, dt * 14); this.x = (this.x ?? X) + (X - (this.x ?? X)) * k; this.y = (this.y ?? Y) + (Y - (this.y ?? Y)) * k; if (k < 1) this.x = clamp(this.x, 8, Math.max(8, W - this.w - 8)); /* a longer thought in the same cloud must not hang over the edge */ const d = clamp(hx - this.x + (this.left ? -13 : 13), 16, this.w - 16); e.style.setProperty('--d', d.toFixed(0) + 'px'); e.style.setProperty('--e', (d + clamp(hx - this.x - d, -9, 9)).toFixed(0) + 'px'); e.style.transform = `translate(${this.x.toFixed(1)}px,${this.y.toFixed(1)}px)`;
  }
}
export function makePin() {
  const c = document.createElement('canvas'); c.width = 96; c.height = 120; const x = c.getContext('2d'), drop = r => { x.beginPath(); x.moveTo(48, 112); x.bezierCurveTo(48 - r * .5, 84, 48 - r, 72, 48 - r, 46); x.arc(48, 46, r, Math.PI, 0); x.bezierCurveTo(48 + r, 72, 48 + r * .5, 84, 48, 112); x.closePath(); }; x.shadowColor = 'rgba(20,12,4,.55)'; x.shadowBlur = 8; x.shadowOffsetY = 2; x.fillStyle = '#fff4dc'; drop(36); x.fill(); x.shadowColor = 'transparent'; x.save(); x.translate(48, 46); x.scale(.80, .80); x.translate(-48, -46); x.fillStyle = '#f0573a'; drop(36); x.fill(); x.restore(); x.fillStyle = '#fff4dc'; x.beginPath(); x.arc(48, 45, 11, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false, sizeAttenuation: false, toneMapped: false })); s.center.set(.5, .06); s.renderOrder = 50; s.visible = false; s.k = 0; return s;
}
