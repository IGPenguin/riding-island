// "Something is wrong, or I have an idea": the button under the eye, and a page in the settings. What the island looked like at the tap goes along.
import { pack } from './savecode.js';
import { CHANGES } from './changelog.js';
import { TYPES, MOST, oneLine, wrong, accept } from './reporttext.js';
import { recentEvents, stateOf, nearbyOf, envInfo, glance } from './telemetry.js';
import { encode } from './replay.js';
/** the address of the web app made from tools/report/Code.gs */
export const SEND_TO = 'https://script.google.com/macros/s/AKfycbx0IWoYiz36dtVMKD6n97dwZYOo17GU34wpPhTzkZa9sCixwyZQjIZTXSGvloUD0BbPoQ/exec';
const ISSUE = /^https:\/\/github\.com\/IGPenguin\/riding-island\/issues\/\d+$/, PAUSE = 30000, PATIENCE = 25000, $ = id => document.getElementById(id);
const ASK = { bug: 'What does not work, and what was I doing?', visual: 'What looks wrong, and where?', other: 'What is not so in real life, or makes no sense?', idea: 'What should be on the island?' };
const NO = { words: 'Two words at least, please.', rude: 'Please say it without swear words.', long: 'That is too long. A thousand letters will do.', type: 'Pick what it is about.', busy: 'Too many reports at once.' };
export const build = () => /\.github\.io$/.test(location.hostname) && new URL(import.meta.url).searchParams.get('v') || 'dev';
/** to the script that makes the issue. Gives its answer, or { error } */
export async function deliver(to, p) {
  const stop = new window.AbortController(), clock = setTimeout(() => stop.abort(), PATIENCE); /* plain text needs no question beforehand, which a Google script could not answer */
  try { const r = await fetch(to, { method: 'POST', body: JSON.stringify(p), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', credentials: 'omit', referrerPolicy: 'no-referrer', signal: stop.signal }); return r.ok ? await r.json() : { error: 'server' }; } catch { return { error: navigator.onLine === false ? 'offline' : 'silent' }; } finally { clearTimeout(clock); }
}
export class Report {
  constructor(s) {
    this.s = s; this.to = SEND_TO; this.kind = 'bug'; this.code = ''; this.shot = null; this.failed = this.busy = false; this.sentAt = -PAUSE; const T = $('bugText');
    for (const k in TYPES) $('k_' + k).onclick = () => { s.c.sound.tick?.(); this.kind = k; this.keep(); this.ui(); };
    T.oninput = () => { this.keep(); this.say(''); this.ui(); }; $('bugSave').onchange = () => this.ready(); $('bugMore').ontoggle = () => this.ui(); $('bugSend').onclick = () => this.send();
    $('bBug').onclick = () => { $('bBug').blur(); this.go(); }; $('hiccup').onclick = () => { this.kind = 'bug'; s.menuPage('bug'); };
    addEventListener('keydown', e => { /* while she writes, no key reaches the game */
      if (this.on) { if (e.code === 'Escape') { if (!e.isComposing) $('menuX').click(); e.preventDefault(); } else if (e.code === 'Tab') this.ring(e); e.stopImmediatePropagation(); } else if (e.code === 'KeyO' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && !/INPUT|TEXTAREA/.test(e.target.tagName) && s.c.playing() && s.panel !== 'menu') { e.preventDefault(); this.go(); }
    }, true);
    const V = window.visualViewport; V?.addEventListener('resize', () => this.lift()); V?.addEventListener('scroll', () => this.lift());
  }
  get on() { return this.s.panel === 'menu' && $('menu').dataset.page === 'bug'; }
  /** Tab goes round in the page and never to the buttons behind it */
  ring(e) { const L = [...$('menu').querySelectorAll('button:not(:disabled),summary,textarea,input:not([tabindex])')].filter(q => q.offsetParent), i = L.indexOf(document.activeElement); if (i < 0 || (e.shiftKey ? i === 0 : i === L.length - 1)) { e.preventDefault(); (e.shiftKey ? L.at(-1) : L[0])?.focus(); } }
  /** the sheet stays above the keyboard of a phone */
  lift() { const V = window.visualViewport, M = $('menu'), gap = innerHeight - V.height - V.offsetTop, up = this.on && V.scale < 1.05 && gap > 90; M.style.bottom = up ? `${Math.round(gap)}px` : ''; M.firstElementChild.style.maxHeight = up ? '100%' : ''; }
  /** from the button or the key: the moment first, then the page */
  go() { const s = this.s; if (s.panel === 'end' || s.panel === 'naming' || s.c.input.photo) return; this.shot = this.look(); this.held = true; if (s.open) s.toggle(false); if (s.panel) s.closePanel(); s.menu('bug'); this.held = false; if (this.on && s.c.input.mode === 'keys') $('bugText').focus(); }
  /** the settings open: whatever she came to report is on the screen now */
  before() { if (!this.held) this.shot = this.look(); }
  look() {
    const s = this.s, safe = (f, d) => { try { return f(); } catch { return d; } }, R = safe(() => encode(s), { text: '', cut: true }); safe(() => glance(s));
    return { v: 1, id: Array.from(crypto.getRandomValues(new Uint8Array(9)), b => b.toString(36).padStart(2, '0')).join(''), gameVersion: CHANGES[0][0].replace(/^v/, ''), commit: build(), state: safe(() => stateOf(s), {}), replay: R.text, replayTruncated: R.cut, events: recentEvents(), nearby: safe(() => nearbyOf(s), []), env: safe(() => envInfo(window.__game, s), {}) };
  }
  open() {
    this.say(''); $('bugSave').checked = $('bugMore').open = false; $('bugWeb').value = this.code = ''; this.failed = false; $('bBug').classList.remove('new'); this.shot ??= this.look(); this.old = null; let d = null; try { d = JSON.parse(this.s.c.store.get('report', 'null')); } catch { }
    if (!this.busy) $('bugText').value = typeof d?.t === 'string' ? d.t.slice(0, MOST.note) : ''; if (d?.t && !this.busy) { if (TYPES[d.k]) this.kind = d.k; if (d.p) { this.old = d.p; this.say('This one was not sent yet.'); } } this.ui();
  }
  /** what is written stays, even if the page is closed; p: the moment it belongs to, once sending has failed */
  keep() { const t = $('bugText').value; if (!t.trim()) this.old = null; this.s.c.store.set('report', t.trim() ? JSON.stringify({ t, k: this.kind, p: this.old || undefined }) : 'null'); }
  say(m, url) { const M = $('bugMsg'); M.textContent = m; if (url && ISSUE.test(url)) { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'See it on GitHub'; M.append(' ', a); } if (m) M.scrollIntoView?.({ block: 'nearest' }); }
  ui() {
    for (const k in TYPES) { const on = k === this.kind; $('k_' + k).classList.toggle('on', on); $('k_' + k).setAttribute('aria-pressed', on); } const t = oneLine($('bugText').value); $('bugText').placeholder = ASK[this.kind]; $('bugText').readOnly = this.busy;
    $('bugHint').textContent = t.length > MOST.note - 150 ? `${MOST.note - t.length} letters left` : ''; const S = $('bugSend'); S.disabled = !t || this.busy;
    S.textContent = this.busy ? 'Sending…' : this.failed ? 'Try again' : 'Send'; if ($('bugMore').open) $('bugSee').textContent = JSON.stringify(this.report(), null, 1);
  }
  /** the code is made as soon as she ticks the box: a phone only opens a tab or copies right after a tap */
  async ready() {
    this.code = ''; const box = $('bugSave'); this.ui(); if (!box.checked) return this.say(''); const s = this.s; if (s.c.playing()) s.save(); const raw = s.c.store.get('save', 'null'), no = m => { box.checked = false; this.say(m); this.ui(); };
    if (!raw || raw === 'null') return no('Nothing saved yet.'); const code = await pack(raw); if (code.length > MOST.save) return no('This island is too big for a report. Use Other phone.'); if (box.checked) { this.code = code; this.say(''); this.ui(); }
  }
  /** exactly what goes out */
  report() { const q = { ...(this.old || this.shot), issueType: this.kind, note: $('bugText').value, website: $('bugWeb').value, ...(this.code ? { save: this.code } : {}) }; return { ...(accept({ ...q, website: '', note: wrong(q.issueType, q.note) ? 'not yet' : q.note }).p), note: oneLine(q.note), website: q.website }; }
  /** null, and the reason on the page, if it cannot go yet */
  fit() { const w = wrong(this.kind, $('bugText').value); if (w) { this.say(NO[w]); $('bugText').focus(); return null; } if ($('bugSave').checked && !this.code) { this.say('One moment, the save code is not ready.'); return null; } return this.report(); }
  async send() {
    if (this.busy) return; const p = this.fit(); if (!p) return; const left = Math.ceil((this.sentAt + PAUSE - performance.now()) / 1000); if (left > 0) return this.say(`One at a time. The next in ${left} seconds.`);
    this.busy = true; this.say(''); this.ui(); const a = await deliver(this.to, p); this.busy = false;
    if (a?.ok === true) { this.sentAt = performance.now(); this.done(); return this.say('Sent. Thank you!', a.url); }
    if (['words', 'rude', 'long', 'type'].includes(a?.error)) { this.say(NO[a.error]); return this.ui(); } this.stay(p); this.say(a?.error === 'offline' ? 'No connection. The report is kept here for later.' : a?.error === 'busy' ? `${NO.busy} It is kept here for later.` : 'It did not go through. It is kept here, try again.');
  }
  done() { this.failed = false; this.old = null; this.shot = this.look(); this.code = $('bugText').value = ''; $('bugSave').checked = false; this.keep(); this.ui(); }
  /** not sent: the moment stays with the words. The id stays too, so that a second try cannot make a second issue */
  stay(p) { this.failed = true; this.old = { ...p, save: undefined, note: undefined, website: undefined }; this.keep(); this.ui(); }
}
