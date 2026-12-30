// The edges of the screen: notches, browser bars and full screen.
const $ = id => document.getElementById(id), root = document.documentElement.style;
/* without a listener for touches Safari never shows a button as pressed */ document.addEventListener('touchstart', () => { }, { passive: true });
/* The second of two quick taps makes iOS open its magnifying glass (and zoom), whatever the styles say. So over the game every touch is taken from it, and a tap on a button is passed on by hand
 * (the pointer events that the joystick and the big buttons listen to still come). On pages, where one scrolls, only the second quick tap is taken */
{
  let last = 0, down = null; const text = e => /^(INPUT|TEXTAREA)$/.test(e.target?.tagName || ''), page = e => !!e.target?.closest?.('.modal,.side,#start,#end,#me .pick,#horseMenu .pick,#horseMenu .who'), O = { passive: false };
  document.addEventListener('touchstart', e => { const q = e.changedTouches[0]; down = e.touches.length === 1 ? { x: q.clientX, y: q.clientY, id: q.identifier, t: e.timeStamp } : down; if (!text(e) && !page(e) && e.cancelable) e.preventDefault(); }, O);
  document.addEventListener('touchend', e => { const q = e.changedTouches[0], n = e.timeStamp, quick = n - last < 420, still = Math.hypot(q.clientX - (down?.x ?? 1e4), q.clientY - (down?.y ?? 1e4)) < 14; last = n; if (text(e) || !e.cancelable) return; const P = page(e), b = e.target.closest?.('button,summary,a,label'); if (P && !quick) return; e.preventDefault(); if (!b || b.disabled || b.dataset.now) return; /* data-now: acted when the finger came down, a click would press it twice */ const r = b.getBoundingClientRect(), on = q.clientX > r.left - 14 && q.clientX < r.right + 14 && q.clientY > r.top - 14 && q.clientY < r.bottom + 14; if (P ? still : on) b.click(); }, O);
  for (const k of ['gesturestart', 'dblclick', 'selectstart']) document.addEventListener(k, e => { if (!text(e)) e.preventDefault(); }, O);
}
export const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
export const high = () => innerHeight;
/* as an app the iPhone starts with too little height, corrects it a moment later and tells nobody: a size seen twice is passed on as a resize. The keyboard also makes the page small, that does not count */
{
  const size = () => `${innerWidth} ${innerHeight}`; let was = size(), last = was; addEventListener('resize', () => { was = size(); });
  setInterval(() => { const n = size(); if (n !== was && n === last && !/^text/.test(document.activeElement?.type)) window.dispatchEvent(new Event('resize')); last = n; }, 350);
}
/** for the speed test: every height the browser knows, and the one that is really drawn */
export const sizes = () => { const q = getComputedStyle(document.documentElement), n = k => parseInt(q.getPropertyValue(k)) || 0; return `${standalone() ? 'app' : 'browser'} · high: screen ${screen.height}, inner ${innerHeight}, visual ${Math.round(visualViewport?.height || 0)}, client ${document.documentElement.clientHeight}, used ${$('view').clientHeight} · safe ${n('--t')}/${n('--b')}`; };
/** since iOS 26 an app on the home screen is blurred under the status bar, some 15 px further down than a notch (44 to 50 px) says, and no page can switch
 * that off: everything moves below it. With a Dynamic Island (59 px, .15 of the width at any zoom) it is clear already: hands off */
export const below = (inset, upright, app, wide) => app && upright && inset >= 40 && inset <= 54 && inset / wide < .137 ? 24 : 0;
/** Chrome, Firefox and Edge on the iPhone already keep the page clear of the notch, but still report it: without this, everything moves in twice */
export function edges() {
  document.documentElement.dataset.notch = (window.orientation ?? window.screen.orientation?.angle) === -90 || window.screen.orientation?.angle === 270 ? 'r' : 'l';
  const app = /CriOS|FxiOS|EdgiOS|GSA\/|DuckDuckGo/.test(navigator.userAgent) && !standalone(), side = app && innerWidth > innerHeight; for (const k of ['--l', '--r']) side ? root.setProperty(k, '0px') : root.removeProperty(k); side ? root.setProperty('--b', 'min(8px, env(safe-area-inset-bottom, 0px))') : root.removeProperty('--b');
  const e = document.createElement('i'); e.style.cssText = 'position:fixed;visibility:hidden;height:env(safe-area-inset-top,0px)'; document.body.append(e); const t = below(e.offsetHeight, innerHeight > innerWidth, standalone(), innerWidth); e.remove(); t ? root.setProperty('--t', `calc(env(safe-area-inset-top, 0px) + ${t}px)`) : root.removeProperty('--t');
}
/** the button in the settings: a real switch where the browser has one, a short explanation on the iPhone */
export function fullButton(toast) {
  const can = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), b = $('oFull'), on = () => !!(document.fullscreenElement || document.webkitFullscreenElement); if (standalone() && !can) { $('rFull').hidden = $('lFull').hidden = true; return; }
  if (!can) { b.textContent = 'How to fill it'; b.onclick = () => { const n = $('fullNote'); n.hidden = !n.hidden; if (!n.hidden) n.scrollIntoView({ block: 'nearest' }); }; return; }
  const show = () => { b.textContent = 'Full'; b.classList.toggle('on', on()); }; document.addEventListener('fullscreenchange', show); document.addEventListener('webkitfullscreenchange', show); show();
  b.onclick = async () => { try { if (on()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const e = document.documentElement; await (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: 'hide' }); await window.screen.orientation?.lock?.('landscape').catch(() => { }); } } catch { toast('This browser doesn’t allow full screen'); } };
}
