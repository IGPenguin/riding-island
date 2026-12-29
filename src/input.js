// Keyboard + mouse, touch and gamepad all feed the same small state object.
/** how far out the stick has to be for a run: closer in she walks, a horse walks and trots */
export const EDGE = .80;
export class Input {
  constructor(el, stickEl) {
    this.x = this.y = 0; this.lx = this.ly = 0; this.gallop = false; this.pull = false; this.tap = {}; this.zoom = 0; this.mode = matchMedia('(pointer:coarse)').matches ? 'touch' : 'keys';
    this.keys = new Set(); this.toggleGallop = false; this.lasso = false; this.cruise = false; this.stick = null; this.lookId = null; this.pad = {}; this.onMode = null; this.legs = false; this.legB = false; this.crouchB = false; this.crouchPad = false; this.blockB = false; this.blockPad = false; this.blockMouse = false; this.tapAt = null; this.guard = false; this.lbT = 0; this.down = false;
    const K = { Space: 'jump', KeyE: 'act', KeyG: 'mount', KeyH: 'pet', KeyT: 'light', KeyR: 'cruise', KeyZ: 'slow', Digit2: 'swap', KeyQ: 'whistle', KeyF: 'act', KeyC: 'camera', KeyV: 'eyes', KeyN: 'lure', KeyM: 'menu', KeyX: 'swap', Digit1: 'swap', KeyP: 'pack', KeyB: 'care', KeyL: 'head', KeyK: 'heal', KeyU: 'lock', KeyI: 'bag', KeyJ: 'diary', Tab: 'bag', Escape: 'close' };
    addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (!(this.mode === 'touch' && /^(Shift|Caps|Control|Alt|Meta|$)/.test(e.code))) this.set('keys'); /* an iPhone sends a Shift of its own when its keyboard closes */ if (!e.repeat && K[e.code]) this.tap[K[e.code]] = 1; if (e.repeat && e.code === 'KeyJ') this.tap.map = 1; this.keys.add(e.code); if (/^(Arrow|Space|Tab)/.test(e.code) && !(this.frozen && e.code !== 'Tab')) e.preventDefault(); });
    addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => { this.keys.clear(); this.tap.ease = 1; this.lasso = this.legB = this.crouchB = this.crouchPad = this.blockB = this.blockPad = this.blockMouse = this.over = false; this.stick = this.lookId = null; stickEl.classList.remove('on'); });
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') this.set('touch'); el.setPointerCapture?.(e.pointerId);
      if (e.pointerType === 'touch' && e.clientX < innerWidth * .46 && !this.stick && !this.photo) { this.cruise = false; this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; stickEl.classList.add('on'); this.drawStick(stickEl); }
      else if (this.lookId === null) { this.lookId = e.pointerId; this.px = e.clientX; this.py = e.clientY; }
    });
    el.addEventListener('pointermove', e => {
      if (this.stick?.id === e.pointerId) { const s = this.stick, dx = e.clientX - s.x, dy = e.clientY - s.y, l = Math.hypot(dx, dy), m = 58; s.dx = dx / Math.max(l, m); s.dy = dy / Math.max(l, m); this.drawStick(stickEl); }
      else if (this.lookId === e.pointerId) { const k = e.pointerType === 'touch' ? .0062 : .0045; this.lx += (e.clientX - this.px) * k; this.ly += (e.clientY - this.py) * k; this.px = e.clientX; this.py = e.clientY; }
    });
    let dn = null; el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button === 1) { e.preventDefault(); this.tap.lock = 1; return; }
      if (e.pointerType === 'mouse' && e.button === 2) { e.preventDefault(); this.blockMouse = true; return; }
      dn = (e.pointerType === 'mouse' && e.button === 0) || (e.pointerType === 'touch' && e.clientX >= innerWidth * .46) ? [e.clientX, e.clientY, performance.now(), e.pointerType] : null;
    });
    el.addEventListener('pointerup', e => {
      if (e.pointerType === 'mouse' && e.button === 2) { this.blockMouse = false; return; }
      if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 8 && performance.now() - dn[2] < 280) {
        this.tapAt = { x: e.clientX, y: e.clientY, mouse: dn[3] === 'mouse' };
      }
      dn = null;
    }); // a click/tap checks target lock first, then mouse click acts; a drag looks around
    this.stickEl = stickEl; const up = e => { if (e.pointerType === 'mouse' && e.button === 2) this.blockMouse = false; if (this.stick?.id === e.pointerId) { stickEl.classList.remove('on'); this.stick = null; } if (this.lookId === e.pointerId) this.lookId = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { this.zoom += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false }); el.addEventListener('contextmenu', e => e.preventDefault());
    for (const ev of ['gesturestart', 'dblclick']) document.addEventListener(ev, e => e.preventDefault());
  }
  /** the end of going by itself */
  stop() { this.cruise = false; this.stickEl.classList.remove('on'); }
  set(m) { if (m !== this.mode) { this.mode = m; this.onMode?.(m); } }
  drawStick(el) { const s = this.stick; el.style.left = s.x + 'px'; el.style.top = s.y + 'px'; el.firstElementChild.style.transform = `translate(${s.dx * 46}px,${s.dy * 46}px)`; el.classList.toggle('edge', Math.hypot(s.dx, s.dy) > EDGE); }
  button(el, name) { // on-screen buttons
    const dn = e => { e.preventDefault(); e.stopPropagation(); el.classList.add('hit'); if (name === 'gallop') { this.toggleGallop = !this.toggleGallop; } else if (name === 'crouch') { this.crouchB = true; } else if (name === 'block') { this.blockB = true; } else if (name === 'diary') { clearTimeout(this.book); this.book = setTimeout(() => { this.book = 0; this.tap.map = 1; el.classList.remove('hit'); }, 400); } else this.tap[name] = 1; if (name === 'jump') this.legB = true; if (name === 'act') { this.lasso = true; try { el.setPointerCapture(e.pointerId); } catch { } this.bx = e.clientX; this.by = e.clientY; } };
    if (name === 'act') el.addEventListener('pointermove', e => { if (!this.lasso || !(e.clientX || e.clientY)) return; this.lx += (e.clientX - this.bx) * .0048; this.ly += (e.clientY - this.by) * .0048; this.bx = e.clientX; this.by = e.clientY; const B = this.easeEl ??= document.getElementById('bEase'), r = B?.getBoundingClientRect(); this.over = !!r?.width && Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) < r.width / 2 + 5; }); // hold the tool button and slide to aim; on the small one above it the string goes back
    const up = e => { el.classList.remove('hit'); if (name === 'jump') this.legB = false; if (name === 'crouch') this.crouchB = false; if (name === 'block') this.blockB = false; if (name === 'diary' && this.book) { clearTimeout(this.book); this.book = 0; if (!e || e.type === 'pointerup') this.tap.diary = 1; } if (name === 'act') { if (this.over || e?.type === 'pointercancel') this.tap.ease = 1; this.lasso = this.over = false; } };
    el.dataset.now = 1; el.addEventListener('pointerdown', dn); for (const e of name === 'act' ? ['pointerup', 'pointercancel', 'lostpointercapture'] : ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(e, up);
    el.addEventListener('click', e => { if (e.detail === 0) { dn(e); up(); } }); // keyboard / switch control
  }
  poll(dt) {
    this.now = (this.now || 1) + dt;
    const k = (...c) => c.some(q => this.keys.has(q)) ? 1 : 0; let x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), y = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown'); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (this.take('slow')) this.slow = !this.slow; if (this.slow) { x *= .6; y *= .6; } // keys know no halfway: Z switches between walking and running
    let gal = !!k('ShiftLeft', 'ShiftRight'), pull = !!k('KeyF', 'KeyE') || this.lasso, legs = !!k('Space') || this.legB, crouchPad = false, blockPad = false;
    if (this.take('cruise')) { this.cruise = !this.cruise; this.onCruise?.(this.cruise); } if (this.cruise && (x || y)) this.stop(); if (this.cruise) { x = 0; y = .7; } if (this.stick) { x = this.stick.dx; y = -this.stick.dy; } if (this.mode === 'touch') gal ||= this.toggleGallop; // stays on until it is tapped again
    let gps = []; try { gps = navigator.getGamepads?.() || []; } catch { }
    for (const g of gps) {
      if (!g || !g.connected) continue; const dz = v => Math.abs(v) < .16 ? 0 : (v - Math.sign(v) * .16) / .84, b = i => g.buttons[i]?.pressed || g.buttons[i]?.value > .4;
      const gx = dz(g.axes[0] || 0), gy = dz(g.axes[1] || 0), rx = dz(g.axes[2] || 0), ry = dz(g.axes[3] || 0);
      if (gx || gy) { if (this.cruise) this.stop(); x = gx; y = -gy; this.set('pad'); } if (rx || ry) { this.lx += rx * Math.abs(rx) * 2.9 * dt; this.ly += ry * Math.abs(ry) * 2 * dt; this.set('pad'); }
      const M = { 0: 'jump', 2: 'act', 3: 'whistle', 1: 'mount', 5: 'act', 11: 'camera', 9: 'start', 8: 'menu', 12: 'pet', 13: 'bag', 14: 'diary', 4: 'swap', 10: 'light', 15: 'lure' };
      if (this.frozen) { for (const [i, d] of [[12, -1], [13, 1], [14, -1], [15, 1], [0, 0]]) { const p = b(i); if (p && !this.pad[i]) this.onNav?.(d); this.pad[i] = p; } for (const i of [1, 9, 8]) { const p = b(i); if (p && !this.pad[i]) this.tap.close = 1; this.pad[i] = p; } break; }
      for (const i in M) { const p = b(i); if (i === '4' && (this.guard || this.lbT)) { /* in a fight LB is her guard; a short press still changes what she holds */ if (p && !this.pad[i]) { this.lbT = this.now; this.set('pad'); } else if (!p && this.pad[i]) { if (this.now - this.lbT < .18) this.tap.swap = 1; this.lbT = 0; } } else if (p && !this.pad[i]) { this.tap[M[i]] = 1; this.set('pad'); } this.pad[i] = p; }
      if (b(7) || b(6)) { gal = true; this.set('pad'); } if (b(2) || b(5)) pull = true; if (b(0)) legs = true; if (b(1)) crouchPad = true; if (b(4)) blockPad = true; this.gp = g; break;
    }
    if (this.photo) { x = y = 0; gal = pull = crouchPad = blockPad = false; const c = this.tap.close; this.tap = {}; if (c) document.getElementById('pX').click(); }
    if (this.frozen) { if (this.cruise) this.stop(); x = y = 0; gal = pull = crouchPad = blockPad = false; if (!this.free) this.lx = this.ly = 0; for (const n of ['jump', 'mount', 'whistle', 'act', 'swap', 'pet', 'lure']) this.tap[n] = 0; } this.x = x; this.y = y; this.gallop = gal; this.pull = this.down = pull; this.legs = legs && !this.frozen; this.crouchPad = crouchPad && !this.frozen; this.blockPad = blockPad && !this.frozen;
  }
  rumble(s, ms) { if (this.mode === 'pad') try { this.gp?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: s * .6 })?.catch?.(() => { }); } catch { } else if (this.mode === 'touch') try { navigator.vibrate?.(ms / 3); } catch { } }
  take(n) { const v = this.tap[n]; this.tap[n] = 0; return !!v; }
}
