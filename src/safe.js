// One broken thing must not stop the island. Every part of the game runs inside safely(): if it fails, the rest carries on, and a part
// that keeps failing is left alone. What went wrong is kept for the settings page, so that a screenshot is enough to find it.
import { recordError } from './telemetry.js';
export const errors = []; const count = {};
export function safely(k, f, other) {
  if (count[k] > 60) return other; try { return f(); } catch (e) { count[k] = (count[k] || 0) + 1; if (count[k] < 3) { console.error(k, e); remember(k, e); } return other; }
}
export function remember(k, e) { recordError(k, e); document.getElementById('bBug')?.classList.add('new'); const at = (e?.stack || '').split('\n').find(l => /src\//.test(l)) || ''; errors.push(`${k}: ${e?.message || e} ${at.trim().replace(/^at /, '').replace(/https?:\/\/[^ )]*\/src\//, '').replace(/\?v=[^:]*/, '').replace(/[()]/g, '')}`.trim().slice(0, 180)); if (errors.length > 8) errors.shift(); const n = document.getElementById('hiccup'); if (n) { n.hidden = false; n.lastElementChild.textContent = errors.at(-1); } }
addEventListener('unhandledrejection', e => remember('later', e.reason)); addEventListener('error', e => { if (e.error) remember('page', e.error); });
let bad = 0;
/** the whole frame failed. Now and then is forgiven; again and again means: save, and start afresh, but not in a circle */
export function crashed(e, save) {
  if (++bad === 1 || bad === 30) remember('frame', e); if (bad < 45) return; bad = -1e9; try { save?.(); } catch { } let n = 0; try { const t = +sessionStorage.getItem('ri.again') || 0; n = Date.now() - t < 120000 ? 1 : 0; sessionStorage.setItem('ri.again', Date.now()); } catch { } if (!n) location.reload();
}
export const fine = () => { if (bad > 0) bad--; };
