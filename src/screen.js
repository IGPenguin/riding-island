// The edges of the screen: notches, browser bars and full screen.
const $ = id => document.getElementById(id), root = document.documentElement.style;
/* without a listener for touches Safari never shows a button as pressed */ document.addEventListener('touchstart', () => { }, { passive: true });
/* The second of two quick taps makes iOS open its magnifying glass (and zoom), whatever the styles say. So over the game every touch is taken from it, and a tap on a button is passed on by hand
 * (the pointer events that the joystick and the big buttons listen to still come). On pages, where one scrolls, only the second quick tap is taken */
{
  let last = 0, down = null; const text = e => /^(INPUT|TEXTAREA)$/.test(e.target?.tagName || ''), page = e => !!e.target?.closest?.('.modal,.side,#start,#end'), O = { passive: false };
  document.addEventListener('touchstart', e => { const q = e.changedTouches[0]; down = e.touches.length === 1 ? { x: q.clientX, y: q.clientY, id: q.identifier, t: e.timeStamp } : down; if (!text(e) && !page(e) && e.cancelable) e.preventDefault(); }, O);
  document.addEventListener('touchend', e => { const q = e.changedTouches[0], n = e.timeStamp, quick = n - last < 420, still = Math.hypot(q.clientX - (down?.x ?? 1e4), q.clientY - (down?.y ?? 1e4)) < 14; last = n; if (text(e) || !e.cancelable) return; const P = page(e), b = e.target.closest?.('button,summary,a,label'); if (P && !quick) return; e.preventDefault(); if (!b || b.disabled || b.dataset.now) return; /* data-now: acted when the finger came down, a click would press it twice */ const r = b.getBoundingClientRect(), on = q.clientX > r.left - 14 && q.clientX < r.right + 14 && q.clientY > r.top - 14 && q.clientY < r.bottom + 14; if (P ? still : on) b.click(); }, O);
  for (const k of ['gesturestart', 'dblclick', 'selectstart']) document.addEventListener(k, e => { if (!text(e)) e.preventDefault(); }, O);
}
export const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
/** Chrome, Firefox and Edge on the iPhone already keep the page clear of the notch, but still report it: without this, everything moves in twice */
export function edges() {
  const app = /CriOS|FxiOS|EdgiOS|GSA\/|DuckDuckGo/.test(navigator.userAgent) && !standalone(), side = app && innerWidth > innerHeight; for (const k of ['--l', '--r']) side ? root.setProperty(k, '0px') : root.removeProperty(k); side ? root.setProperty('--b', 'min(8px, env(safe-area-inset-bottom, 0px))') : root.removeProperty('--b');
}
/** the button in the settings: a real switch where the browser has one, a short explanation on the iPhone */
export function fullButton(toast) {
  const can = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), b = $('oFull'), on = () => !!(document.fullscreenElement || document.webkitFullscreenElement); if (standalone() && !can) { $('rFull').hidden = $('lFull').hidden = true; return; }
  if (!can) { b.textContent = 'How to'; b.onclick = () => { const n = $('fullNote'); n.hidden = !n.hidden; if (!n.hidden) n.scrollIntoView({ block: 'nearest' }); }; return; }
  const show = () => { b.textContent = on() ? 'Turn off' : 'Turn on'; b.classList.toggle('on', on()); }; document.addEventListener('fullscreenchange', show); document.addEventListener('webkitfullscreenchange', show); show();
  b.onclick = async () => { try { if (on()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const e = document.documentElement; await (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: 'hide' }); await window.screen.orientation?.lock?.('landscape').catch(() => { }); } } catch { toast('This browser doesn’t allow full screen'); } };
}
