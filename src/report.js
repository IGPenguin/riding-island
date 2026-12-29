// "Something is wrong, or I have an idea": one page in the settings. There is no server, so it goes to GitHub in a new tab, or wherever she shares it.
import { errors } from './safe.js';
import { pack } from './savecode.js';
const NEW = 'https://github.com/IGPenguin/riding-island/issues/new', $ = id => document.getElementById(id);
/** id: name, label on GitHub, what the empty field asks */
const KINDS = {
  works: ['Function', 'bug', 'What did I do, and what happened instead?'],
  looks: ['Visual', 'bug', 'What looks wrong, and where?'],
  says: ['Feedback', '', 'What do you like, and what not?'],
  idea: ['Idea', 'enhancement', 'What should be on the island?'],
};
const LONG = 7400; // a longer address is refused by GitHub
export class Report {
  constructor(s) {
    this.s = s; this.kind = 'works'; this.code = ''; const T = $('bugText');
    for (const k in KINDS) $('k_' + k).onclick = () => { s.c.sound.tick?.(); this.kind = k; this.ui(); };
    for (const e of ['keydown', 'keyup']) T.addEventListener(e, q => q.stopPropagation()); T.oninput = () => this.ui();
    $('bugSave').onchange = () => this.ready(); $('bugSend').onclick = () => this.send(); $('bugShare').onclick = () => this.share(); $('bugShare').textContent = navigator.share ? 'Share it' : 'Copy it';
    $('hiccup').onclick = () => { this.kind = 'works'; s.menuPage('bug'); };
  }
  open() { this.say(''); $('bugSave').checked = false; this.code = ''; this.ui(); }
  say(m) { $('bugMsg').textContent = m; }
  ui() { for (const k in KINDS) { const on = k === this.kind; $('k_' + k).classList.toggle('on', on); $('k_' + k).setAttribute('aria-pressed', on); } $('bugText').placeholder = KINDS[this.kind][2]; $('bugSend').disabled = $('bugShare').disabled = !$('bugText').value.trim(); }
  /** the code is made as soon as she ticks the box: a phone only opens a tab or copies right after a tap */
  async ready() {
    this.code = ''; if (!$('bugSave').checked) return this.say(''); const s = this.s; if (s.c.playing()) s.save(); const raw = s.c.store.get('save', 'null');
    if (!raw || raw === 'null') { $('bugSave').checked = false; return this.say('Nothing saved yet.'); } const code = await pack(raw); if ($('bugSave').checked) this.code = code;
  }
  /** what helps to find it. Nothing about who plays */
  about() {
    const s = this.s, c = s.c, L = []; const add = (k, v) => v !== undefined && v !== '' && L.push(`- ${k}: ${v}`);
    add('Version', $('ver').firstChild?.textContent); add('Screen', `${innerWidth}x${innerHeight} @${devicePixelRatio}, ${document.body.dataset.input || ''}`); add('Browser', navigator.userAgent);
    try { if (c.playing()) { const p = c.me(), w = c.weather; add('Day', s.diary.page.n); add('Place', `${p.x.toFixed(0)}, ${p.z.toFixed(0)}`); add('Doing', `${c.mode()}, ${s.tool || 'bare hands'}`); add('Weather', `${w.kind}, ${w.tod.toFixed(2)}`); } } catch { }
    for (const e of errors) add('Fault', '`' + e.replace(/`/g, "'") + '`'); return L.join('\n');
  }
  text(code) { return `${$('bugText').value.trim()}\n\n---\n${this.about()}${code ? `\n\n<details><summary>Save code</summary>\n\n\`\`\`\n${code}\n\`\`\`\n</details>` : ''}`; }
  title() { const t = $('bugText').value.trim().split('\n')[0]; return `[${KINDS[this.kind][0]}] ${t.length > 70 ? t.slice(0, 67) + '...' : t}`; }
  link(body) { const q = new URLSearchParams({ title: this.title(), body }); if (KINDS[this.kind][1]) q.set('labels', KINDS[this.kind][1]); return `${NEW}?${q}`; }
  send() {
    if ($('bugSave').checked && !this.code) return this.say('One moment, the code is not ready.'); let url = this.link(this.text(this.code)), late = false;
    if (url.length > LONG && this.code) { late = true; url = this.link(this.text('PASTE HERE')); } if (url.length > LONG) url = this.link(this.text('').slice(0, 1800));
    if (late) navigator.clipboard?.writeText(this.code).catch(() => this.say('The code could not be copied. Share it instead.'));
    const w = window.open(url, '_blank'); if (w) w.opener = null; this.say(late ? 'The code is copied. Paste it where it says PASTE HERE.' : w === null ? 'The new tab was blocked. Share it instead.' : 'GitHub is open in a new tab.');
  }
  async share() {
    if ($('bugSave').checked && !this.code) return this.say('One moment, the code is not ready.'); const title = 'Riding Island: ' + this.title(), text = `${this.title()}\n\n${this.text(this.code)}`;
    if (navigator.share) { try { await navigator.share({ title, text }); this.say('Sent. Thank you!'); } catch { this.say('Not sent.'); } return; }
    try { await navigator.clipboard.writeText(text); this.say('Copied. Paste it into a message.'); } catch { this.say('This browser does not let me copy.'); }
  }
}
